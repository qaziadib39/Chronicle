// Developer mode gate.
//
// Developer tools live inside the game and are unlocked mid-play. This is a lock for the team, not
// a security boundary: everything runs in the browser, so a determined student could still edit
// their OWN local save. What the design guarantees is that developer tools can never touch another
// student's data or the cloud: developer sessions never push to Supabase or store submissions, and
// row-level security protects everyone else's rows.
//
// How the password is checked:
//   - `npm run dev`: against VITE_DEV_PASSWORD_SHA256 (a SHA-256 hex digest in .env) if set,
//     otherwise the local default "chronicle-dev". The default never works in a production build.
//   - Production: the developer signs in with their own Supabase account, which must have
//     app_metadata.role = "developer" (see supabase/schema.sql). No password is in the client code.
//   - Production without Supabase configured: developer mode is unavailable.
import { cloudEnabled, verifyDeveloper } from './cloud';

const env = import.meta.env;
const LOCAL = !!env.DEV;
const HASH = (env.VITE_DEV_PASSWORD_SHA256 as string | undefined)?.trim().toLowerCase();
const LOCAL_DEFAULT = 'chronicle-dev';

/** Can developer mode be unlocked in this build at all? */
export const devAvailable = (): boolean => LOCAL || cloudEnabled;
/** Production asks for the developer's account email as well as the password. */
export const devNeedsEmail = (): boolean => !LOCAL;

let failures = 0, lockedUntil = 0;

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Returns null on success, or a short neutral message. Five failures lock the prompt for 30 s. */
export async function checkDevPassword(pw: string, now = Date.now(), email = ''): Promise<string | null> {
  if (!devAvailable()) return 'Not available.';
  if (now < lockedUntil) return `Try again in ${Math.ceil((lockedUntil - now) / 1000)} s.`;
  let err: string | null;
  if (LOCAL) err = (HASH ? (await sha256(pw)) === HASH : pw === LOCAL_DEFAULT) ? null : 'Incorrect password.';
  else err = await verifyDeveloper(email.trim(), pw);
  if (!err) { failures = 0; return null; }
  failures++;
  if (failures >= 5) { lockedUntil = now + 30_000; failures = 0; }
  return err;
}
