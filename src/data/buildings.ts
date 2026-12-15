// Where the service buildings stand and how much ground they take (v0.10: buildings are solid).
// Pure data rules shared by the walk grid (data/validate.ts), the colliders (scenes/build.ts) and
// the tests. A building is drawn 88 x 84 (v0.12; was 56 x 64) with its bottom centre 8 px above the
// service point (gfx/buildings.ts); the solid footprint is the lower part of its walls, and stops short
// of the service point so the counter or door in front can always be reached.
import type { Area, ServiceDef } from './types';

export type Box = [x0: number, y0: number, x1: number, y1: number];

/**
 * Props that already are the building for a service standing beside them. v0.12: market stalls no
 * longer count (tester bug: a shop that was only a stall read as "no building").
 */
export const OWN_BUILDING = new Set(['stable', 'caravanserai', 'warehouse']);

/** Does this service get a building drawn behind it? Not indoors, not a free place to sleep, not where one stands already. */
export function wantsBuilding(a: Pick<Area, 'interior' | 'props'>, sv: Pick<ServiceDef, 'kind' | 'cost' | 'x' | 'y'>): boolean {
  if (a.interior || (sv.kind === 'bed' && !sv.cost)) return false;
  return !a.props.some((p) => OWN_BUILDING.has(p.t) && Math.abs(p.x - sv.x) < 50 && Math.abs(p.y - sv.y) < 50);
}

/** Gap between the bottom of the footprint and the service point: the player's feet box (8 px) plus room to stand. */
export const COUNTER_GAP = 14;

/** The solid part of a service building: walls only (the boat-hire jetty itself stays walkable; only its hut is solid). */
export function buildingBox(sv: Pick<ServiceDef, 'kind' | 'x' | 'y' | 'table'>): Box {
  const { x, y } = sv;
  if (sv.kind === 'boat') return [x - 18, y - 56, x + 4, y - 36];
  if (sv.table) return [x - 20, y - 34, x + 20, y - COUNTER_GAP];
  const top = sv.kind === 'bed' ? 72 : 68;
  return [x - 38, y - top, x + 38, y - COUNTER_GAP];
}

/** Where the keeper stands (feet): beside the counter, or on the jetty for boat hire. */
export const keeperPos = (sv: Pick<ServiceDef, 'kind' | 'x' | 'y' | 'table'>): [number, number] => [sv.kind === 'boat' ? sv.x - 22 : sv.table ? sv.x + 32 : sv.x + 26, sv.y - 4];

/** The keeper is solid too (v0.11): a small box round the feet, like a person standing still. */
export const keeperBox = (sv: Pick<ServiceDef, 'kind' | 'x' | 'y'>): Box => { const [x, y] = keeperPos(sv); return [x - 6, y - 8, x + 6, y]; };

/** Every solid building footprint in an area, with its keeper. */
export const buildingBoxes = (a: Pick<Area, 'interior' | 'props' | 'services'>): Box[] =>
  (a.services ?? []).filter((sv) => wantsBuilding(a, sv)).flatMap((sv) => [buildingBox(sv), keeperBox(sv)]);

/** Least clear ground between two service buildings (v0.12, tester bug: shops crowded together). */
export const SHOP_GAP = 24;

/** Pairs of service buildings in an area that stand closer than SHOP_GAP (none in good data). */
export function crowdedShops(a: Pick<Area, 'interior' | 'props' | 'services'>): [string, string][] {
  const list = (a.services ?? []).filter((sv) => wantsBuilding(a, sv)).map((sv) => ({ id: `${sv.kind}@${sv.x},${sv.y}`, b: buildingBox(sv) }));
  const out: [string, string][] = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const [p, q] = [list[i].b, list[j].b];
    const gx = Math.max(p[0] - q[2], q[0] - p[2]), gy = Math.max(p[1] - q[3], q[1] - p[3]);
    if (Math.max(gx, gy) < SHOP_GAP) out.push([list[i].id, list[j].id]);
  }
  return out;
}

/**
 * Props that are buildings (v0.13, tester bug: some buildings too close together). Stalls and tents
 * count too: a stall pushed against a house reads as one squashed building.
 */
export const BUILDING_PROPS: ReadonlySet<string> = new Set([
  'house_mud', 'house_dome', 'house_coral', 'pavilion', 'caravanserai', 'warehouse', 'mosque_coral', 'mosque_big',
  'barracks', 'kiosk', 'palace_gate', 'chapel', 'stable', 'ger', 'tent_a', 'tent_b', 'stall_red', 'stall_blue', 'stall_green',
]);

/** Least clear ground between any two buildings in a place (v0.13; v0.12 checked shops only). */
export const BUILDING_GAP = 24;

/**
 * The ground a building takes up as the player sees it: its full width, and the lower 55% of its height
 * (the roof above may overlap what stands behind it, as in any top-down town).
 */
export function drawnBox(x: number, y: number, size: { w: number; h: number }): Box {
  return [x - size.w / 2, y - size.h * 0.55, x + size.w / 2, y];
}

/** Every building's drawn ground box in a place: building props and service buildings (or tables). */
export function allBuildingBoxes(a: Pick<Area, 'interior' | 'props' | 'services'>, sizes: Record<string, { w: number; h: number }>): { id: string; box: Box }[] {
  const out = a.props.filter((p) => BUILDING_PROPS.has(p.t) && sizes[p.t]).map((p) => ({ id: `${p.t}@${p.x},${p.y}`, box: drawnBox(p.x, p.y, sizes[p.t]) }));
  for (const sv of a.services ?? []) {
    if (!wantsBuilding(a, sv)) continue;
    out.push({ id: `${sv.kind}@${sv.x},${sv.y}`, box: sv.table || sv.kind === 'boat' ? buildingBox(sv) : [sv.x - 44, sv.y - 8 - 84 * 0.55, sv.x + 44, sv.y - 8] });
  }
  return out;
}

/** Pairs of buildings that stand closer than BUILDING_GAP, with the gap (negative when they overlap). */
export function crowdedBuildings(a: Pick<Area, 'interior' | 'props' | 'services'>, sizes: Record<string, { w: number; h: number }>): [string, string, number][] {
  if (a.interior) return [];
  const list = allBuildingBoxes(a, sizes), out: [string, string, number][] = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const [p, q] = [list[i].box, list[j].box];
    const gap = Math.max(p[0] - q[2], q[0] - p[2], p[1] - q[3], q[1] - p[3]);
    if (gap < BUILDING_GAP) out.push([list[i].id, list[j].id, Math.round(gap)]);
  }
  return out;
}
