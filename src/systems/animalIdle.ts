// Small idle life for animals that stay in one place (v0.12 tester bug: tethered camels never moved).
import type { CamelPose } from '../gfx/animalArt';
import type { HorsePose } from '../gfx/animals13';

/** Idle poses a tethered camel moves between, with weights; 'b' is the camel lying down to rest. */
export const CAMEL_IDLE: Record<'a' | 'b', [CamelPose, number][]> = {
  a: [['stand', 5], ['chew', 3], ['look', 2], ['rest', 1]],
  b: [['rest', 6], ['stand', 2], ['look', 2]],
};

/**
 * Idle poses a tethered horse moves between (v0.13, tester bug: the Crossroads horses never moved).
 * Mostly standing and grazing, now and then alert, resting a hind leg or swishing its tail.
 */
export const HORSE_IDLE: [HorsePose, number][] = [['stand', 4], ['graze', 4], ['look', 2], ['rest', 2], ['swish', 2]];

/**
 * Picks the next idle pose from a random number in [0, 1). v0.13: never the pose it is in now (`not`),
 * so every swap is a visible change (a camel could "change" from resting to resting and look frozen).
 */
export function nextIdlePose<T>(table: [T, number][], r: number, not?: T): T {
  if (not !== undefined && table.some(([p]) => p !== not)) table = table.filter(([p]) => p !== not);
  const total = table.reduce((n, [, w]) => n + w, 0);
  let x = r * total;
  for (const [p, w] of table) { if (x < w) return p; x -= w; }
  return table[table.length - 1][0];
}

/** Caravan camel walk frame for a time in ms (4 frames, slower than people). */
export const camelWalkFrame = (timeMs: number): 0 | 1 | 2 | 3 => (Math.floor(timeMs / 220) % 4) as 0 | 1 | 2 | 3;
