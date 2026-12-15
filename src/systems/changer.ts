// Changing foreign coins with a money changer (data/changers.ts). Pure apart from mutating the given state.
import { GOODS } from '../data/goods';
import { FEE_ONE_IN } from '../data/changers';

/** The changer's fee on a sum: one coin in FEE_ONE_IN, rounded up, at least one. */
export const changeFee = (value: number): number => (value > 0 ? Math.max(1, Math.ceil(value / FEE_ONE_IN)) : 0);

export interface ChangeOffer { id: string; n: number; value: number; fee: number; get: number }

/** What the changer will give for each kind of foreign coin carried: shown before the player agrees. */
export const changeOffers = (s: { goods: Record<string, number> }): ChangeOffer[] =>
  Object.entries(s.goods).filter(([id, n]) => GOODS[id]?.coin && n > 0).map(([id, n]) => {
    const value = n * GOODS[id].price, fee = changeFee(value);
    return { id, n, value, fee, get: value - fee };
  });

/** Changes all of one foreign coin into local money. Returns the coins received (0 if none or not a coin). */
export function changeCoins(s: { goods: Record<string, number>; coins: number; flags?: Record<string, boolean> }, id: string): number {
  const o = changeOffers(s).find((x) => x.id === id);
  if (!o) return 0;
  delete s.goods[id];
  s.coins += o.get;
  if (s.flags) s.flags[`changed_${id}`] = true; // quest steps can ask for this (v0.11: ba_coin)
  return o.get;
}
