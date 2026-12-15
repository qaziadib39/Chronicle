// The player's bars: stamina (sprinting), health (sleep and food) and insight (learning).
// Pure rules on the save, so they can be tested without the game running.
import { BAR_MAX, type State } from '../state';

export const SPRINT_SPEED = 1.6;
/** Stamina per real second while sprinting, and refilled per second otherwise. */
export const STAMINA_DRAIN = 12, STAMINA_REGEN = 15;
/** After running out, sprinting is allowed again only once stamina is back to this. */
export const STAMINA_RESUME = 25;

/**
 * Advances stamina by `dt` seconds. Returns whether the player is actually sprinting this frame
 * (they want to, are moving, and have stamina; once empty, not until it is back to STAMINA_RESUME).
 */
export function stepStamina(s: State, dt: number, wants: boolean, tired: { now: boolean }): boolean {
  if (s.stamina <= 0) tired.now = true;
  if (tired.now && s.stamina >= STAMINA_RESUME) tired.now = false;
  const sprint = wants && !tired.now;
  s.stamina = Math.max(0, Math.min(BAR_MAX, s.stamina + (sprint ? -STAMINA_DRAIN : STAMINA_REGEN) * dt));
  return sprint;
}
