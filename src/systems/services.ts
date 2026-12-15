// Sleeping, eating and fast travel: pure rules on the save. The scene shows the results.
import type { ServiceDef, SpotDef } from '../data/types';
import { BAR_MAX, type State } from '../state';
import { partOf } from './world';
import { spend } from './economy';

/** Beds can be used from evening on; sleeping ends at 7:00 the next morning. */
export const WAKE_AT = 7 * 60;
/** Health starts to drop after this many game minutes awake (an all-nighter), at HEALTH_DRAIN per minute. */
export const AWAKE_LIMIT = 20 * 60, HEALTH_DRAIN = 0.1;
/** Game hours that pass on a fast-travel journey (the real journey took weeks; the game shortens it). */
export const canSleep = (clock: number): boolean => partOf(clock) === 'evening' || partOf(clock) === 'night';

/** Sleeps in a bed. Returns why not, or null when done (the clock is then next morning). */
export function sleep(s: State, bed: ServiceDef): string | null {
  if (!canSleep(s.clock)) return 'It is too early to sleep. Beds are for the evening and night.';
  if (!spend(s, bed.cost)) return `You need ${bed.cost} coins for this. There is always a free place to sleep nearby.`;
  s.clock = WAKE_AT; s.awake = 0;
  s.health = Math.min(BAR_MAX, s.health + (bed.rest ?? 1) * BAR_MAX);
  s.stamina = BAR_MAX;
  return null;
}

export function eat(s: State, food: ServiceDef): string | null {
  if (s.health >= BAR_MAX) return 'You are not hungry.';
  if (!spend(s, food.cost)) return `You need ${food.cost} coins for this.`;
  s.health = Math.min(BAR_MAX, s.health + (food.health ?? 25));
  return null;
}

/**
 * Time awake makes the player tired. Returns true when they faint (health reached 0); the scene
 * then wakes them at a free place to sleep. Nothing is ever lost.
 */
export function stepAwake(s: State, minutes: number): boolean {
  if (minutes <= 0) return false;
  s.awake += minutes;
  if (s.awake > AWAKE_LIMIT) s.health = Math.max(0, s.health - minutes * HEALTH_DRAIN);
  return s.health <= 0;
}

/** After fainting: wake the next morning, half rested, with everything still in the bag. */
export function wakeFromFaint(s: State): void {
  s.clock = WAKE_AT; s.awake = 0; s.health = BAR_MAX / 2; s.stamina = BAR_MAX;
}

/** Fast travel to a place already visited. Returns why not, or null when done. */
/** Benches, wells and things to read. Resting refills stamina; reading or looking closely gives a little Insight the first time. */
export function useSpot(s: State, sp: Pick<SpotDef, 'id' | 'kind'>): number {
  if (sp.kind === 'sit') { s.stamina = BAR_MAX; return 0; }
  if (sp.kind === 'drink') { s.stamina = Math.min(BAR_MAX, s.stamina + 30); s.health = Math.min(BAR_MAX, s.health + 5); return 0; }
  const flag = 'spot_' + sp.id;
  if (s.flags[flag]) return 0;
  s.flags[flag] = true;
  s.insight = Math.min(BAR_MAX, s.insight + 3);
  return 3;
}
