// Sailing rules (pure, tested in v07.test.ts). The scene side is scenes/sailing.ts.
import type { Area } from '../data/types';

export const BOAT_SPEED = 80;

/** Sailing with the wind is quicker than sailing against it. windDir: 1 blows east, -1 blows west. */
export function boatSpeed(dx: number, windDir: number, strength: number): number {
  const along = Math.sign(dx) * windDir; // 1 with the wind, -1 against, 0 across
  return Math.round(BOAT_SPEED * (1 + along * strength * 0.6));
}

/** The boat can be here: in open water (a little in from the edges) and not on the sandbar. */
export function canSail(a: Pick<Area, 'water' | 'sail'>, x: number, y: number): boolean {
  // Every edge of the hull must be over water. Checking the points against all water rects (not one
  // rect at a time) lets the boat pass from one rect into the next, e.g. under the bridge (v0.9 fix).
  const wet = (px: number, py: number) => (a.water ?? []).some(([wx, wy, ww, wh]) => px >= wx && px <= wx + ww && py >= wy && py <= wy + wh);
  const water = wet(x, y) && wet(x - 8, y) && wet(x + 8, y) && wet(x, y - 24) && wet(x, y + 4);
  if (!water || !a.sail) return water;
  const [ix, iy, iw, ih] = a.sail.island;
  return !(x > ix - 10 && x < ix + iw + 10 && y > iy - 4 && y < iy + ih + 14);
}
