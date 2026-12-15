// Picking up and selling trade goods (data/goods.ts). Only goods can be sold: never sources,
// artifacts or quest items. Pure apart from mutating the given state.
import type { GoodSpot } from '../data/types';
import { GOODS } from '../data/goods';
import type { State } from '../state';

export const pickedFlag = (g: GoodSpot): string => 'good_' + g.id;

/** Picks up a good once. Returns its name, or null if already taken. */
export function pickUp(s: State, spot: GoodSpot): string | null {
  const good = GOODS[spot.good];
  if (!good || s.flags[pickedFlag(spot)]) return null;
  s.flags[pickedFlag(spot)] = true;
  s.goods[good.id] = (s.goods[good.id] ?? 0) + 1;
  return good.name;
}

/** What the player can sell: each good carried, how many, and what it fetches. */
export const offers = (s: State): { id: string; n: number; each: number }[] =>
  Object.entries(s.goods).filter(([id, n]) => GOODS[id] && !GOODS[id].coin && n > 0).map(([id, n]) => ({ id, n, each: GOODS[id].price }));

/** Sells all of one good. Returns the coins received (0 if none). */
export function sell(s: State, id: string): number {
  const n = s.goods[id] ?? 0, good = GOODS[id];
  if (!good || good.coin || n <= 0) return 0; // foreign coins go to a money changer (systems/changer.ts)
  delete s.goods[id];
  s.coins += n * good.price;
  return n * good.price;
}
