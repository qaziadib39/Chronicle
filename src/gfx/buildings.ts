// A building for every service (v0.9, tester request): a lodging house, a cook-stall, a tailor's
// shop, a merchant's booth, a harbour office, a boat-hire jetty. Drawn in code in the house style:
// flat shapes in the place's palette, then the lighting pass and an outside-only outline. Each has
// a hanging sign with a painted picture of the service, so it reads without words.
import { mk, R, shadeRegions, outline, type G } from './paint';
import { PALETTES, type Place } from './palettes';
import type { ServiceDef } from '../data/types';

/** v0.12: shops are proper buildings, 88 x 84 (were 56 x 64 kiosks); the changer's table and the jetty keep their 56 x 64 drawings, centred. */
export const BUILDING_W = 88, BUILDING_H = 84;
const OLD_W = 56, OLD_H = 64;

/** 8x8 sign pictures: '#' dark, 'o' light, '.' empty. */
const SIGNS: Record<ServiceDef['kind'], string[]> = {
  bed: ['........', '.#......', '.#..ooo.', '.#ooooo#', '.######.', '.#....#.', '........', '........'],
  food: ['..o.o...', '...o.o..', '........', '########', '.######.', '..####..', '........', '........'],
  tailor: ['.#...#..', '.#...#..', '..#.#...', '...#....', '..#.#...', '.oo.oo..', '.oo.oo..', '........'],
  sell: ['...#....', '########', '.#....#.', '#.#..#.#', 'ooo..ooo', '...#....', '..###...', '........'],
  travel: ['...#....', '...##...', '...#o#..', '...#oo#.', '...#ooo#', '########', '.######.', '........'],
  boat: ['...o....', '..ooo...', '...o....', '...o....', 'o..o..o.', '.o.o.o..', '..ooo...', '........'],
  // Three stacks of coins, short to tall (not the merchant's scales).
  change: ['......##', '......oo', '...##.##', '...oo.oo', '##.##.##', 'oo.oo.oo', '##.##.##', '........'],
};

/** Walls, roof and trim by place: Tabriz brick and turquoise tile, Kilwa coral and thatch, Istanbul stone, timber and red tile. */
function materials(place: Place) {
  const P = PALETTES[place].ramps, acc = PALETTES[place].accent;
  if (place === 'port') return { wall: P.stone[2], wallD: P.stone[1], roof: '#a8844e', roofD: '#7a5a34', trim: P.tile[2], wood: '#6b4426', accent: acc, awn: P.warm[2] };
  if (place === 'bazaar') return { wall: P.stone[2], wallD: P.stone[1], roof: P.warm[1], roofD: P.warm[0], trim: P.tile[2], wood: '#5a3a24', accent: acc, awn: P.tile[2] };
  return { wall: P.warm[2], wallD: P.warm[1], roof: P.tile[2], roofD: P.tile[1], trim: P.deep[2], wood: '#6b4426', accent: acc, awn: P.tile[3] };
}

function sign(g: G, kind: ServiceDef['kind'], x: number, y: number, board: string, ink: string, light: string): void {
  R(g, '#4a2e1a', x + 4, y - 3, 1, 3); R(g, '#4a2e1a', x + 9, y - 3, 1, 3);
  R(g, board, x, y, 14, 12);
  SIGNS[kind].forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') R(g, ch === '#' ? ink : light, x + 3 + i, y + 2 + j, 1, 1); }));
}

/** The building behind a service point, 56 x 64, origin bottom centre (the counter or door is at the bottom). */
export function buildingCanvas(kind: ServiceDef['kind'], place: Place, table = false): HTMLCanvasElement {
  const [c, g] = mk(BUILDING_W, BUILDING_H);
  const m = materials(place);
  const ink = PALETTES[place].outline;
  if ((kind === 'change' && table) || kind === 'boat') { g.save(); g.translate((BUILDING_W - OLD_W) / 2, BUILDING_H - OLD_H); }
  if (kind === 'change' && table) {
    // A changer's table (v0.10): a low cloth-covered table under an awning on two poles, with a balance
    // for weighing coin, piles of silver and a strongbox. Smaller than a shop; the keeper sits behind it.
    R(g, '#4a2e1a', 8, 18, 2, 32); R(g, '#4a2e1a', 46, 18, 2, 32);
    for (let x = 4; x < 52; x += 6) { R(g, m.awn, x, 14, 3, 7); R(g, m.accent, x + 3, 14, 3, 7); }
    R(g, m.roofD, 4, 21, 48, 1);
    R(g, m.trim, 10, 40, 36, 10); R(g, m.wallD, 10, 48, 36, 2); for (let x = 12; x < 44; x += 6) R(g, m.accent, x, 42, 2, 2);
    R(g, m.wood, 12, 50, 3, 10); R(g, m.wood, 41, 50, 3, 10);
    R(g, '#e3dccb', 14, 37, 3, 3); R(g, '#c9c9d4', 15, 36, 2, 1); R(g, '#e3dccb', 19, 38, 3, 2);
    R(g, '#8a8a98', 27, 28, 1, 10); R(g, '#8a8a98', 22, 28, 11, 1); R(g, '#c9a46a', 21, 33, 4, 1); R(g, '#c9a46a', 31, 33, 4, 1);
    R(g, m.wood, 36, 34, 8, 6); R(g, '#c9a46a', 39, 36, 2, 1);
    sign(g, kind, 21, 2, m.accent, ink, '#f4efe0');
  } else if (kind === 'boat') {
    // A jetty on posts with a small hire hut, coiled rope and oars.
    R(g, m.wood, 4, 44, 48, 6); for (let x = 6; x < 52; x += 8) R(g, '#8a5a34', x, 44, 6, 1);
    for (const x of [6, 22, 38, 48]) R(g, '#4a2e1a', x, 50, 3, 12);
    R(g, m.wall, 10, 22, 22, 22); R(g, m.roof, 7, 16, 28, 7); R(g, m.roofD, 7, 22, 28, 2);
    R(g, '#2a1a12', 18, 32, 7, 12);
    R(g, '#c9a46a', 36, 38, 9, 5); R(g, '#a8844e', 38, 39, 5, 3);
    R(g, '#8a5a34', 42, 18, 2, 26); R(g, '#8a5a34', 46, 20, 2, 24);
    sign(g, kind, 34, 6, m.accent, ink, '#f4efe0');
  } else {
    shopHouse(g, kind, place, m, ink);
  }
  if ((kind === 'change' && table) || kind === 'boat') g.restore();
  shadeRegions(g, BUILDING_W, BUILDING_H, [], 6);
  outline(g, BUILDING_W, BUILDING_H, ink);
  return c;
}

type Mat = ReturnType<typeof materials>;

/**
 * A shop or lodging house (v0.12, tester bug: shops had no proper building). Each place has its own
 * architecture, from the vault's source notes and the palette sources:
 * - Tabriz: sun-dried brick, a flat roof behind a parapet, a turquoise tile band, a pointed-arch shop front (iwan).
 * - Istanbul: a stone ground floor, a timber-framed upper storey that juts out over the street, a red tile roof.
 * - Kilwa: white coral stone, a flat roof with a palm-thatch awning, a carved wooden door (Barbosa: "doors of wood, well carved").
 * The shop front (awning, counter, goods) and the sign come after, the same in every place.
 */
function shopHouse(g: G, kind: ServiceDef['kind'], place: Place, m: Mat, ink: string): void {
  const W = BUILDING_W, H = BUILDING_H, bed = kind === 'bed';
  const x0 = 6, x1 = W - 6, top = 18;
  // Walls with coursing (brick, ashlar or coral blocks), darker plinth.
  R(g, m.wall, x0, top, x1 - x0, H - top - 2); R(g, m.wallD, x0, H - 7, x1 - x0, 5);
  for (let y = top + 6; y < H - 8; y += 7) for (let x = x0 + ((y / 7) % 2 ? 0 : 6); x < x1 - 4; x += 13) R(g, m.wallD, x, y, 9, 1);
  R(g, m.wallD, x1 - 4, top, 4, H - top - 2); // the shaded side wall gives the box depth
  if (place === 'bazaar') {
    // Timber upper storey jutting out on brackets, red tile roof with a ridge.
    R(g, m.roofD, 1, 10, W - 2, 10); R(g, m.roof, 3, 4, W - 6, 8); for (let x = 3; x < W - 3; x += 5) R(g, m.roofD, x, 4, 2, 8);
    R(g, '#e3dccb', 3, 20, W - 6, 18); for (let x = 3; x < W - 3; x += 12) R(g, m.wood, x, 20, 2, 18); R(g, m.wood, 3, 28, W - 6, 1); R(g, m.wood, 3, 37, W - 6, 2);
    for (const x of [14, 38, 62]) { R(g, '#2a1a12', x, 23, 9, 8); for (let y = 24; y < 31; y += 2) R(g, m.wood, x, y, 9, 1); }
    for (const x of [8, W - 12]) R(g, m.wood, x, 39, 3, 4); // brackets under the overhang
  } else if (place === 'port') {
    // Flat coral roof edge, a palm-thatch awning (makuti) on poles over the front.
    R(g, '#f4efe0', x0 - 2, top - 4, x1 - x0 + 4, 5); R(g, m.wallD, x0 - 2, top, x1 - x0 + 4, 2);
    for (const x of [18, 60]) { R(g, '#2a1a12', x, top + 6, 8, 7); R(g, m.wood, x - 1, top + 5, 10, 1); }
  } else {
    // Parapet with merlons, turquoise tile band (Ilkhanid tile, palettes.ts source).
    R(g, m.wall, x0 - 2, top - 8, x1 - x0 + 4, 9); for (let x = x0 - 2; x < x1; x += 8) R(g, m.wall, x, top - 12, 5, 4);
    R(g, m.roof, x0, top + 2, x1 - x0, 4); for (let x = x0 + 2; x < x1 - 2; x += 6) R(g, m.trim, x, top + 3, 3, 2);
  }
  const fy = bed ? 46 : 44; // where the ground floor front starts
  if (bed) {
    // A lodging: a tall door (carved at Kilwa, arched at Tabriz) and two screened windows.
    const dx = W / 2 - 7;
    R(g, m.wood, dx - 2, fy - 4, 18, H - fy + 2); R(g, '#3a2418', dx, fy - 2, 14, H - fy - 2);
    if (place === 'port') for (let y = fy; y < H - 6; y += 4) { R(g, '#8a5a34', dx + 2, y, 10, 1); R(g, '#8a5a34', dx + 6, y - 1, 2, 3); }
    if (place === 'crossroads') { R(g, m.wall, dx - 2, fy - 6, 3, 3); R(g, m.wall, dx + 13, fy - 6, 3, 3); }
    R(g, m.accent, dx + 11, fy + 14, 1, 2);
    for (const x of [12, W - 24]) { R(g, '#2a1a12', x, fy - 2, 12, 12); for (let y = fy - 1; y < fy + 10; y += 3) R(g, m.wood, x, y, 12, 1); }
    sign(g, kind, W - 26, fy - 18, m.accent, ink, '#f4efe0');
    return;
  }
  // The shop front: a deep opening (pointed at Tabriz), a striped awning (thatch at Kilwa), a counter, goods.
  R(g, '#2a1a12', 14, fy, W - 28, 24);
  if (place === 'crossroads') { R(g, m.wall, 14, fy, 6, 6); R(g, m.wall, W - 20, fy, 6, 6); R(g, m.wall, 20, fy, 4, 2); R(g, m.wall, W - 24, fy, 4, 2); }
  if (place === 'port') { R(g, '#a8844e', 6, fy - 6, W - 12, 6); for (let x = 6; x < W - 6; x += 3) R(g, '#7a5a34', x, fy - 6, 1, 6); R(g, '#7a5a34', 6, fy, W - 12, 1); for (const x of [8, W - 10]) R(g, '#5b3a22', x, fy, 2, 24); }
  else for (let x = 8; x < W - 8; x += 8) { R(g, m.awn, x, fy - 5, 4, 7); R(g, m.accent, x + 4, fy - 5, 4, 7); }
  R(g, m.wood, 10, H - 18, W - 20, 12); R(g, '#8a5a34', 10, H - 18, W - 20, 2); R(g, '#4a2e1a', 10, H - 7, W - 20, 1);
  const cy = H - 18, gy = fy + 3;
  if (kind === 'food') { R(g, '#d9d0c0', 18, cy - 4, 10, 4); R(g, '#c95a2a', 20, cy - 5, 6, 1); R(g, '#e8c46a', 44, cy - 4, 12, 4); R(g, '#8a5a34', 62, cy - 6, 8, 6); R(g, '#e3dccb', 63, cy - 7, 6, 1); R(g, '#c9a46a', 26, gy + 2, 6, 10); }
  if (kind === 'tailor') { ['#c43d3d', '#2c5fa8', '#e8c46a', '#2f9e5a', '#8a5ad9'].forEach((c, i) => R(g, c, 18 + i * 9, gy, 6, 18)); R(g, '#f1e3bd', 22, cy - 3, 18, 3); }
  if (kind === 'sell') { R(g, '#a8844e', 18, cy - 8, 12, 8); R(g, '#8a5a34', 50, cy - 8, 14, 8); R(g, '#e8c46a', 38, cy - 4, 4, 4); for (let i = 0; i < 4; i++) R(g, '#c9a46a', 20 + i * 12, gy + 2, 8, 6); }
  if (kind === 'travel') { R(g, '#f4efe0', 20, gy + 1, 34, 16); R(g, m.trim, 23, gy + 4, 28, 1); R(g, m.trim, 23, gy + 8, 18, 1); R(g, '#c43d3d', 46, gy + 10, 4, 4); }
  if (kind === 'change') {
    for (let x = 16; x < W - 16; x += 5) R(g, m.wood, x, fy, 1, 24); R(g, m.wood, 14, fy + 9, W - 28, 1);
    R(g, '#8a8a98', 43, cy - 12, 1, 10); R(g, '#8a8a98', 37, cy - 12, 13, 1); R(g, '#c9a46a', 36, cy - 7, 5, 1); R(g, '#c9a46a', 47, cy - 7, 5, 1);
    R(g, '#e8c46a', 18, cy - 4, 4, 4); R(g, '#e3dccb', 62, cy - 4, 5, 4);
  }
  sign(g, kind, W - 22, fy - 20, m.accent, ink, '#f4efe0');
}

/** Who keeps each service: a simple look in the place's colours (non-interactive figures). */
export const KEEPER: Record<ServiceDef['kind'], { robe: string; hat: 'turban' | 'cap' | 'kufi' | 'scarf' | 'headwrap'; held?: 'scales' | 'bolt' | 'basket' | 'rope' | 'scroll' }> = {
  bed: { robe: '#6a3e98', hat: 'turban' },
  food: { robe: '#c95a2a', hat: 'headwrap', held: 'basket' },
  tailor: { robe: '#2c5fa8', hat: 'cap', held: 'bolt' },
  sell: { robe: '#2f6a4a', hat: 'turban', held: 'scales' },
  travel: { robe: '#8a5a34', hat: 'kufi', held: 'scroll' },
  boat: { robe: '#1f6a8a', hat: 'kufi', held: 'rope' },
  change: { robe: '#4a2a4a', hat: 'turban', held: 'scales' },
};
