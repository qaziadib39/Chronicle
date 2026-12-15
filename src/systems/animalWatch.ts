// The animal check (v0.13, tester bug: some animals still never moved, and the v0.12 check only sampled
// six spots per place). Every animal in a place is watched one by one: what it looks like (texture,
// position, facing) while the player is near enough to see it. An animal that has been in view for a
// while without changing once is reported. Pure logic; the scene feeds it (scenes/animalWatch.ts).

export interface Watched {
  id: string; kind: string;
  /** What the animal looked like at the last tick: position, texture and facing. */
  sig: string;
  /** How long it has been near the player, and how many times it changed while near. */
  seenMs: number; changes: number;
  x: number; y: number;
}

/** How near the player an animal must be to count as seen (about half a screen). */
export const SEEN_RANGE = 420;
/** An animal in view this long without one change is reported as still. */
export const STILL_AFTER_MS = 6000;

export const sigOf = (x: number, y: number, tex: string, flip: boolean): string => `${Math.round(x)},${Math.round(y)},${tex},${flip ? 1 : 0}`;

/** One tick for one animal. */
export function observe(w: Watched, sig: string, x: number, y: number, near: boolean, dtMs: number): void {
  if (near) w.seenMs += dtMs;
  if (sig !== w.sig) { w.sig = sig; if (near) w.changes++; }
  w.x = x; w.y = y;
}

/** Animals seen for at least `minSeenMs` that never changed: these read as broken to a player. */
export const stillAnimals = (list: Watched[], minSeenMs = STILL_AFTER_MS): Watched[] =>
  list.filter((w) => w.seenMs >= minSeenMs && w.changes === 0 && !asleep(w));

/** A cat or dog asleep at night is allowed to lie still. */
const asleep = (w: Watched): boolean => /_sleep,/.test(w.sig);

/** Animals not yet seen long enough to judge (walk closer to them). */
export const notYetSeen = (list: Watched[], minSeenMs = STILL_AFTER_MS): Watched[] => list.filter((w) => w.seenMs < minSeenMs);
