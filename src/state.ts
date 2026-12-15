// The player's save. One object, saved to localStorage and (optionally) synced to Supabase.
// Version 2 added quests, artifacts, encyclopedia, achievements, titles and cosmetics; version 3 the
// time of day; version 4 weather per region, coins, health/stamina/insight and clothing; version 5
// the knowledge set (things the player has learned, which open quests and change what people say);
// version 6 the day so far, for the end-of-day ledger (so a reload no longer resets it).
// Older saves load unchanged and are upgraded in `migrate`.
import { cleanReview, type ReviewList } from './systems/review';
import type { DayMark } from './systems/ledger';
import type { Weather } from './data/types';
import { DEFAULT_LEVEL, LEVELS, type Level } from './data/levels';

/** Students' saves. The key name is kept from v1 so existing progress is found. */
export const STUDENT_KEY = 'chronicle-save-v1';
/** Developer mode never touches the student key. */
export const DEV_KEY = 'chronicle-dev-save';
/** Reads the saved day (v6); anything malformed starts a fresh day. */
function dayOf(v: unknown): State['day'] {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const m = (o.mark && typeof o.mark === 'object' ? o.mark : null) as Record<string, unknown> | null;
  const arr = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);
  const n = (x: unknown) => (typeof x === 'number' && isFinite(x) ? x : 0);
  return {
    mark: m ? { examined: arr(m.examined), codex: arr(m.codex), knowledge: arr(m.knowledge) } : null,
    earned: n(o.earned), spent: n(o.spent), last: typeof o.last === 'number' ? o.last : null,
  };
}

export const SAVE_VERSION = 8;
/** Minutes into the game day when a new save starts (8:00, morning). */
export const START_CLOCK = 8 * 60;

/** One row per challenge in the Progress Report (journal). */
export interface AttemptRecord {
  attempts: number; best: number; max: number; passed: boolean;
  /** Essays: best points per rubric row, label -> [best, max] (for the ending screen). */
  rows?: Record<string, [number, number]>;
  /** The most recent attempt: its score and rubric rows, label -> [got, max] (v0.8). */
  last?: { score: number; max: number; rows?: Record<string, [number, number]> };
}
export interface QuestState { status: 'active' | 'done'; obj: string[]; startedAt: number; doneAt?: number }

export interface State {
  version: number;
  xp: number;
  flags: Record<string, boolean>;
  examined: string[];
  /** Challenges credited as passed (XP and rank already granted). */
  passed: string[];
  area: string;
  subject: string;
  /** Supabase user id this save belongs to, or null for a guest save. */
  owner: string | null;
  /** ms timestamp of the last local save. */
  updatedAt: number;
  records: Record<string, AttemptRecord>;
  /** Work-in-progress answers, so leaving an essay never loses it. */
  drafts: Record<string, unknown>;
  quests: Record<string, QuestState>;
  /** Quest the player chose to follow in the HUD, or null for automatic. */
  tracked: string | null;
  artifacts: string[];
  codex: string[];
  /** Achievement id -> time unlocked. */
  achievements: Record<string, number>;
  titles: string[];
  title: string | null;
  cosmetic: string;
  /** Decisions made in conversations: choice id -> option. */
  choices: Record<string, string>;
  /** Time of day in game minutes (0-1439). Kept in the save so people are where you left them. */
  clock: number;
  /** Current weather per region (v4). */
  weather: Record<string, Weather>;
  /** Money, earned only by playing (v4). Shown with each region's coin name. */
  coins: number;
  /** Bars, 0-100 (v4). Insight is the "magic" bar: earned by learning, spent on hints. */
  health: number; stamina: number; insight: number;
  /** Game minutes since the player last slept (health drains after a sleepless night). */
  awake: number;
  /** Clothing owned, and what is worn in each slot (v4). */
  wardrobe: string[];
  outfit: Record<string, string>;
  /** Pieces of knowledge learned (v5): ids from data/knowledge.ts. */
  knowledge: string[];
  /** Trade goods carried, good id -> how many (v5). */
  goods: Record<string, number>;
  /** Missed multiple-choice questions waiting for review (v0.11, save version 7). */
  review: ReviewList;
  /** The day so far, for the ledger after sleeping (v6): what the morning looked like and coins in and out. */
  day: { mark: DayMark | null; earned: number; spent: number; last: number | null };
  /** Course level (v0.13, save version 8): how much the game explains. Saves from before are Intermediate. */
  level: Level;
}

export const BAR_MAX = 100;

export const fresh = (): State => ({
  version: SAVE_VERSION,
  xp: 0, flags: {}, examined: [], passed: [], area: 'crossroads', subject: 'apwh',
  owner: null, updatedAt: 0, records: {}, drafts: {},
  quests: {}, tracked: null, artifacts: [], codex: [], achievements: {}, titles: [], title: null, cosmetic: 'traveler', choices: {}, clock: START_CLOCK,
  weather: {}, coins: 0, health: BAR_MAX, stamina: BAR_MAX, insight: 0, awake: 0, wardrobe: [], outfit: {}, knowledge: [], goods: {}, review: {}, day: { mark: null, earned: 0, spent: 0, last: null },
  level: DEFAULT_LEVEL,
});

const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const obj = <T>(v: unknown): Record<string, T> => (v && typeof v === 'object' && !Array.isArray(v) ? { ...(v as Record<string, T>) } : {});
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const bar = (v: unknown, d: number): number => Math.max(0, Math.min(BAR_MAX, num(v, d)));

/**
 * Brings any stored save up to the current version. Unknown fields are kept (so an older
 * client never deletes what a newer one wrote); known fields are type-checked.
 */
export function migrate(raw: unknown, knownAreas?: readonly string[]): State {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const base = fresh();
  const s: State = {
    ...(d as Partial<State>), ...base,
    version: SAVE_VERSION,
    xp: Math.max(0, Math.round(num(d.xp))),
    flags: obj<boolean>(d.flags),
    examined: strArr(d.examined),
    passed: strArr(d.passed),
    area: typeof d.area === 'string' ? d.area : base.area,
    subject: typeof d.subject === 'string' ? d.subject : base.subject,
    owner: typeof d.owner === 'string' ? d.owner : null,
    updatedAt: num(d.updatedAt),
    records: obj<AttemptRecord>(d.records),
    drafts: obj<unknown>(d.drafts),
    quests: obj<QuestState>(d.quests),
    tracked: typeof d.tracked === 'string' ? d.tracked : null,
    artifacts: strArr(d.artifacts),
    codex: strArr(d.codex),
    achievements: obj<number>(d.achievements),
    titles: strArr(d.titles),
    title: typeof d.title === 'string' ? d.title : null,
    cosmetic: typeof d.cosmetic === 'string' ? d.cosmetic : base.cosmetic,
    choices: obj<string>(d.choices),
    clock: ((Math.round(num(d.clock, START_CLOCK)) % 1440) + 1440) % 1440,
    weather: obj<Weather>(d.weather),
    coins: Math.max(0, Math.round(num(d.coins))),
    health: bar(d.health, BAR_MAX), stamina: bar(d.stamina, BAR_MAX), insight: bar(d.insight, 0),
    awake: Math.max(0, num(d.awake)),
    wardrobe: strArr(d.wardrobe),
    outfit: obj<string>(d.outfit),
    knowledge: strArr(d.knowledge),
    day: dayOf(d.day),
    review: cleanReview(d.review),
    // v7 -> v8: the course level. Anyone who has not chosen is Intermediate, so nothing changes for them.
    level: LEVELS.some((l) => l.id === d.level) ? (d.level as Level) : DEFAULT_LEVEL,
    goods: Object.fromEntries(Object.entries(obj<unknown>(d.goods)).filter(([, n]) => typeof n === 'number' && n > 0).map(([k, n]) => [k, Math.floor(n as number)])),
  };
  // v4 -> v5: give credit for knowledge the player already showed before the knowledge set existed.
  if (num(d.version) < 5) {
    const learn = (id: string, had: boolean) => { if (had && !s.knowledge.includes(id)) s.knowledge.push(id); };
    learn('kilwa_gold', s.examined.includes('battuta_kilwa'));
    learn('monsoon_winds', s.choices.wind_advice === 'wait' || s.quests.po_wind?.status === 'done');
    learn('akce_debased', !!s.flags.yakub_akce);
    learn('exchange', !!s.flags.talked_yakub);
  }
  // v6 -> v7: "Coin of the Realm" gained a step (change a ducat). A player who already found and
  // changed the ducat in v0.10 gets credit, so the quest can't get stuck.
  if (num(d.version) < 7 && s.flags.good_ba_ducat && !s.goods.ducat) s.flags.changed_ducat = true;
  const seen = (...ids: string[]) => ids.some((i) => s.examined.includes(i));
  // v0.3 never set these flags, which froze the quest tracker after the first area.
  if (s.area === 'port' || s.area === 'bazaar' || seen('monsoon', 'kilwa', 'stele') || s.passed.includes('c2')) s.flags.visited_port = true;
  if (s.area === 'bazaar' || seen('millet', 'army', 'mughal')) s.flags.visited_bazaar = true;
  // v0.4 recorded a pass in `records` but only credited it when the student pressed Continue.
  for (const [id, r] of Object.entries(s.records)) if (r && r.passed && !s.passed.includes(id)) s.passed.push(id);
  // A save from a newer version may name an area this build doesn't have.
  if (knownAreas && !knownAreas.includes(s.area)) s.area = base.area;
  if (s.title && !s.titles.includes(s.title)) s.title = null;
  return s;
}

let key = STUDENT_KEY;
/** off: normal play; copy: testing on a copy of the save; edit: changing this save on purpose. */
export type DevMode = 'off' | 'copy' | 'edit';
let devMode: DevMode = 'off';
/** The exact save as it was when developer mode started, restored on exit from a copy. */
let devSnapshot: string | null = null;
let knownAreas: readonly string[] | undefined;
/** Set when another tab saved after this one loaded: this tab then stops writing. */
let stale = false;

function load(): State {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return migrate(JSON.parse(raw), knownAreas);
  } catch { /* ignore */ }
  return fresh();
}

export const state: State = load();

/** Lets the game tell the save which areas exist, so an unknown area falls back safely. */
export function setKnownAreas(ids: readonly string[]): void {
  knownAreas = ids;
  if (!ids.includes(state.area)) state.area = fresh().area;
}

let saveHook: (() => void) | null = null;
export function setSaveHook(fn: (() => void) | null): void { saveHook = fn; }

/** True in either developer mode: nothing is pushed to the cloud or stored as a submission. */
export const isDevSession = (): boolean => devMode !== 'off';
export const devModeOf = (): DevMode => devMode;
export const isStale = (): boolean => stale;

/** Writes to this browser only (no cloud push). */
export function saveLocal(): void {
  if (stale) return;
  try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}

export function save(): void {
  if (stale) return;
  state.updatedAt = Date.now();
  saveLocal();
  if (devMode === 'off') saveHook?.();
}

let soon: number | undefined;
/** Debounced save for things that change on every keystroke (essay drafts). */
export function saveSoon(): void {
  window.clearTimeout(soon);
  soon = window.setTimeout(save, 600);
}

/** Replaces the whole save, e.g. when a different student signs in. */
export function replaceState(data: unknown | null): void {
  const next = data ? migrate(data, knownAreas) : fresh();
  for (const k of Object.keys(state)) delete (state as unknown as Record<string, unknown>)[k];
  Object.assign(state, next);
}

export const hasProgress = (s: Pick<State, 'xp' | 'examined'> = state): boolean => s.xp > 0 || s.examined.length > 0;

export function resetProgress(): void {
  const owner = state.owner;
  replaceState(null);
  state.owner = owner;
  save();
}

/**
 * Turns developer mode on in the middle of play.
 * - 'copy' (the default): the current save is copied into the developer slot and play continues on the
 *   copy. The student slot is never written while the copy is in use, and `exitDevMode` puts the
 *   original back exactly as it was.
 * - 'edit': play continues on the real save (for fixing a team member's own save).
 * In both modes nothing is pushed to Supabase or stored as a submission.
 */
export function enterDevMode(mode: 'copy' | 'edit'): void {
  if (devMode !== 'off') return;
  window.clearTimeout(soon);
  saveLocal(); // the student's own latest progress, written to their own slot before switching
  devSnapshot = JSON.stringify(state);
  devMode = mode;
  if (mode === 'copy') { key = DEV_KEY; saveLocal(); }
}

/**
 * Leaves developer mode. After a copy, the save is restored exactly as it was on entry. After an
 * edit, `undo` restores it the same way; otherwise the edits stay and sync with the next save.
 */
export function exitDevMode(undo = false): void {
  if (devMode === 'off') return;
  window.clearTimeout(soon);
  if ((devMode === 'copy' || undo) && devSnapshot) {
    const original = JSON.parse(devSnapshot) as Record<string, unknown>;
    for (const k of Object.keys(state)) delete (state as unknown as Record<string, unknown>)[k];
    Object.assign(state, original);
    key = STUDENT_KEY;
    if (devMode === 'edit') saveLocal(); // put the untouched save back in the student slot
  } else saveLocal();
  devMode = 'off'; devSnapshot = null;
}

/** Developer tools only: replace the developer copy with another save (e.g. a file a teacher sent). */
export function loadIntoDevCopy(data: unknown): boolean {
  if (devMode !== 'copy') return false;
  replaceState(data); saveLocal();
  return true;
}

export function recordAttempt(id: string, score: number, max: number, passed: boolean, rows?: { label: string; got: number; max: number }[]): AttemptRecord {
  const r = state.records[id] ?? { attempts: 0, best: 0, max, passed: false };
  r.attempts += 1; r.best = Math.max(r.best, score); r.max = max; r.passed ||= passed;
  r.last = { score, max, ...(rows ? { rows: Object.fromEntries(rows.map((x) => [x.label, [x.got, x.max] as [number, number]])) } : {}) };
  for (const row of rows ?? []) {
    r.rows ??= {};
    r.rows[row.label] = [Math.max(r.rows[row.label]?.[0] ?? 0, row.got), row.max];
  }
  state.records[id] = r;
  save();
  return r;
}

export const XP_PER_LEVEL = 50;
export const levelOf = (xp: number): number => Math.floor(xp / XP_PER_LEVEL) + 1;
export const level = (): number => levelOf(state.xp);
export function addXp(n: number): void { state.xp = Math.max(0, state.xp + n); save(); }

/**
 * Two tabs of the game would overwrite each other's progress. When another tab saves, this
 * tab stops writing and asks the player to reload.
 */
export function watchOtherTabs(onStale: () => void): void {
  window.addEventListener('storage', (e) => {
    if (e.key !== key || stale || !e.newValue) return;
    try {
      const other = JSON.parse(e.newValue) as { updatedAt?: number };
      if ((other.updatedAt ?? 0) >= state.updatedAt) { stale = true; onStale(); }
    } catch { /* ignore */ }
  });
}
