import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { state, saveLocal, setSaveHook, replaceState, hasProgress, isDevSession, type State } from './state';
import { mergeSaves } from './systems/merge';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const cloudEnabled = !!(url && key);
const sb: SupabaseClient | null = cloudEnabled ? createClient(url!, key!) : null;
let uid: string | null = null;
let timer: number | undefined;
let pending = false;

/** Shows a message in the game (the HUD listens for this event). */
export function notify(msg: string): void {
  window.dispatchEvent(new CustomEvent('chronicle:notice', { detail: msg }));
}

/** Asked when a student signs in on a device that holds guest progress. */
let askKeepGuest: (xp: number) => Promise<boolean> = async () => false;
export function onGuestProgress(fn: (xp: number) => Promise<boolean>): void { askKeepGuest = fn; }

/** Pushes the save. Returns false if it could not be stored. Developer sessions never push. */
async function push(): Promise<boolean> {
  pending = false;
  if (!sb || !uid || isDevSession()) return true;
  const { error } = await sb.from('progress').upsert({ user_id: uid, data: state, updated_at: new Date().toISOString() });
  if (error) { notify('Cloud save failed. Your progress is still saved on this device.'); return false; }
  return true;
}

function attach(): void {
  setSaveHook(() => { pending = true; window.clearTimeout(timer); timer = window.setTimeout(() => void push(), 1500); });
}

// Don't lose the last 1.5 s of progress when the tab is closed or hidden.
const flush = () => { if (pending) { window.clearTimeout(timer); void push(); } };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
window.addEventListener?.('pagehide', flush);

/**
 * Makes the local save belong to this user. Rules:
 * - A save owned by someone else is never merged into this account (shared classroom computers).
 * - The same student's device and cloud copies are merged, so neither loses progress.
 * - If the cloud is empty and this device has guest progress, the student chooses.
 * - If the cloud can't be read, nothing is overwritten and guest progress is kept aside.
 */
async function adopt(id: string): Promise<void> {
  if (!sb) return;
  const { data, error } = await sb.from('progress').select('data').eq('user_id', id).maybeSingle();
  if (error) {
    // Can't see the cloud copy, so don't risk overwriting it. Keep playing locally, and keep a
    // guest's progress in a backup slot instead of deleting it.
    if (state.owner !== id) {
      if (!state.owner && hasProgress()) {
        try { localStorage.setItem('chronicle-guest-backup', JSON.stringify(state)); } catch { /* ignore */ }
      }
      replaceState(null);
    }
    state.owner = id; saveLocal(); uid = null;
    notify('Could not reach cloud save. Playing on this device for now.');
    return;
  }
  uid = id;
  const remote = data?.data as Partial<State> | undefined;
  if (state.owner && state.owner !== id) replaceState(null);
  if (remote) {
    if (state.owner === id) replaceState(mergeSaves(state, remote));
    else replaceState(remote);
  } else if (state.owner !== id && hasProgress()) {
    if (!(await askKeepGuest(state.xp))) replaceState(null);
  }
  state.owner = id;
  saveLocal(); attach(); await push();
}

export async function restoreSession(): Promise<string | null> {
  if (!sb) {
    // A save made while cloud was configured belongs to a student, not this guest.
    if (state.owner) { replaceState(null); saveLocal(); }
    return null;
  }
  const { data, error } = await sb.auth.getSession();
  if (error) {
    // The session could not be checked (offline, filtered network, refresh failed). Keep the
    // local save as it is and play on this device; nothing is deleted on an error.
    notify('Could not check your sign-in. Playing on this device for now.');
    return null;
  }
  const user = data.session?.user;
  if (!user) {
    if (state.owner) { replaceState(null); saveLocal(); }
    return null;
  }
  if (uid !== user.id) await adopt(user.id);
  return user.email ?? null;
}

/** Returns an error/info message, or null on success. */
export async function signIn(email: string, password: string): Promise<string | null> {
  if (!sb) return 'Cloud save is not configured.';
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return error.message;
  await adopt(data.user.id); return null;
}

export async function signUp(email: string, password: string): Promise<string | null> {
  if (!sb) return 'Cloud save is not configured.';
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) return error.message;
  if (!data.session) return 'Account created. Check your email to confirm it, then sign in.';
  await adopt(data.user!.id); return null;
}

/**
 * Saves, signs out, and clears this device so the next student starts clean. If the final save
 * fails, nothing is cleared and `'unsaved'` is returned so the student can retry; pass
 * `force` to sign out anyway.
 */
export async function signOut(force = false): Promise<'ok' | 'unsaved'> {
  if (!sb) return 'ok';
  window.clearTimeout(timer);
  if (uid && !(await push()) && !force) return 'unsaved';
  await sb.auth.signOut();
  uid = null; setSaveHook(null);
  replaceState(null); saveLocal();
  return 'ok';
}

/** Stores the full text of an essay/SAQ attempt so a teacher can review it. Never in developer mode. */
export async function submitAttempt(challengeId: string, score: number, max: number, answer: unknown): Promise<void> {
  if (!sb || !uid || isDevSession()) return;
  const { error } = await sb.from('submissions').insert({ user_id: uid, challenge_id: challengeId, score, max_score: max, answer });
  if (error) console.warn('submission not stored', error.message);
}

export const signedIn = (): boolean => !!uid;

/**
 * Production developer check. Signs in the developer's own Supabase account on a separate,
 * throwaway client (nothing stored, the student's session untouched), and accepts only accounts
 * whose app_metadata.role is "developer" and for which the database's is_developer() agrees.
 * app_metadata can only be set by an admin (Supabase dashboard or service role), never by a user.
 */
export async function verifyDeveloper(email: string, password: string): Promise<string | null> {
  if (!url || !key) return 'Developer sign-in needs Supabase to be configured.';
  const c = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'chronicle-dev-check' } });
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (error || !data.user) return 'Incorrect email or password.';
  const role = (data.user.app_metadata as Record<string, unknown> | undefined)?.role;
  const { data: ok, error: rpcError } = await c.rpc('is_developer');
  await c.auth.signOut({ scope: 'local' });
  if (role !== 'developer' || rpcError || ok !== true) return 'This account does not have developer access.';
  return null;
}

