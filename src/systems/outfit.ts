// The player's look: the chosen robe colour, then clothes worn from the wardrobe, then (developer
// mode only) a piece being tried on. Pure, tested in v07.test.ts.
import type { Look } from '../data/types';
import { COSMETICS } from '../data/content';
import { CLOTH } from '../data/clothes';
import { evaluate } from './conditions';
import type { State } from '../state';

/** `base` is the default player figure (gfx/chars PLAYER_LOOK). */
export function playerLook(s: State, base: Look, preview = ''): Look {
  const c = COSMETICS.find((x) => x.id === s.cosmetic && evaluate(x.unlock, s)) ?? COSMETICS[0];
  const look: Look = { ...base, robe: c.robe, trim: c.trim, hatColor: c.hatColor };
  const worn = Object.values(s.outfit).filter((id) => s.wardrobe.includes(id));
  for (const id of [...worn, preview]) {
    const p = CLOTH[id];
    if (!p) continue;
    if (p.hat) look.hat = p.hat;
    if (p.hatColor) look.hatColor = p.hatColor;
    if (p.robe) look.robe = p.robe;
    if (p.trim) look.trim = p.trim;
  }
  return look;
}
