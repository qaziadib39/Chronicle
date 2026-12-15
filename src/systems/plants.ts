// Checks that each place's plants belong there and stand where a plant could grow (v0.13).
import type { Area } from '../data/types';
import { PLANT_KINDS, PLACE_PLANTS, TREES } from '../data/plants';
import { allBuildingBoxes } from '../data/buildings';

const KINDS: ReadonlySet<string> = new Set(PLANT_KINDS);
/** Roads a tree trunk may not stand on. Paved precincts and squares ('cobble') may have trees planted in them. */
const ROADS = new Set(['dirt', 'plank', 'sand']);

/** Problems with the plants in one outdoor place; empty when all is well. */
export function plantProblems(a: Area, sizes: Record<string, { w: number; h: number }>): string[] {
  if (a.interior) return a.props.filter((p) => KINDS.has(p.t)).map((p) => `${p.t}@${p.x},${p.y}: plants are for outdoor places`);
  const allowed = PLACE_PLANTS[(a.parent ?? a.id) as keyof typeof PLACE_PLANTS];
  const out: string[] = [];
  const buildings = allBuildingBoxes(a, sizes);
  for (const p of a.props) {
    if (!KINDS.has(p.t)) continue;
    const at = `${p.t}@${p.x},${p.y}`;
    if (!allowed?.[p.t as keyof typeof allowed]) out.push(`${at}: not on ${a.id}'s plant list`);
    if (!TREES.has(p.t)) continue;
    for (const [x, y, w, h, kind] of a.paths) if (ROADS.has(kind ?? '') && p.x > x - 4 && p.x < x + w + 4 && p.y > y && p.y < y + h + 6) out.push(`${at}: stands on a ${kind} road`);
    // A tree's crown must not cover a building: compare the lower two thirds of the tree with each building.
    const s = sizes[p.t], tx0 = p.x - s.w / 2 + 6, tx1 = p.x + s.w / 2 - 6, ty0 = p.y - s.h * 0.66, ty1 = p.y;
    for (const b of buildings) {
      const ox = Math.min(tx1, b.box[2]) - Math.max(tx0, b.box[0]), oy = Math.min(ty1, b.box[3]) - Math.max(ty0, b.box[1]);
      if (ox > 8 && oy > 8) out.push(`${at}: drawn over ${b.id}`);
    }
  }
  return out;
}
