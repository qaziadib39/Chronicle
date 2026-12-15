// v0.13 redraws (tester bug: plants that did not fit their place, most of all at the Kilwa port).
// Shape and shading rules from the vault's greenery study (crowns made of lit clumps, silhouette tells
// the kind, same plant in two sizes); nothing copied or traced. Sources for each plant: src/data/plants.ts.
// Each draw fills a canvas of the size in data/props.ts, base along the bottom edge.
import { type G, R, shade, rng, foliage } from './paint';
import { drawHorse } from './animals13';

/**
 * Coastal scrub: low, spreading, grey-green, with twigs showing at the base. Not a round garden hedge.
 * Drawn in two sizes from one recipe.
 */
const coastScrub = (w: number, h: number) => (g: G) => {
  shade(g, w / 2, h - 2, w * 0.45, 2);
  const r = rng(w + h), twig = '#6a5a44';
  for (let i = 0; i < Math.round(w / 3); i++) {
    let x = w / 2 + (r() - 0.5) * w * 0.3, y = h - 2; const dx = (r() - 0.5) * 2.4;
    for (let s = 0; s < h * 0.45; s++) { R(g, twig, x, y, 1, 1); x += dx; y -= 0.8; }
  }
  const k = w / 36, blobs: number[][] = [];
  for (let i = 0; i < 7; i++) blobs.push([w * (0.12 + i * 0.127), h * (0.55 - Math.sin((i / 6) * Math.PI) * 0.22) + (r() - 0.5) * 3, (3.5 + r() * 2.5) * k]);
  foliage(g, '#5f7f4a', blobs, 0.6);
};

/**
 * The town's open meeting hall by the market (a stone baraza under a flat roof), drawn like Kilwa's other
 * buildings: white coral stone, a flat roof with a parapet, pointed arches, a carved wooden door at the back.
 * v0.5–v0.12 drew it with a two-tier green tile roof and red posts, which read as a Chinese temple.
 * Sources for the style: Barbosa ("houses of stone and mortar … flat roofs … doors of wood, well carved").
 */
const pavilionCoral = (g: G) => {
  shade(g, 72, 122, 66, 6);
  const wall = '#efe6d2', wallD = '#c9bb9c', wallL = '#fbf6ea', wood = '#6b4426', inner = '#3a2a20';
  R(g, '#b8a888', 8, 108, 128, 12); R(g, '#d9ccb0', 8, 108, 128, 3); // stone platform (baraza bench)
  R(g, wall, 14, 40, 116, 70); R(g, wallD, 122, 40, 8, 70); R(g, wallL, 14, 40, 116, 3);
  const r = rng(12); for (let i = 0; i < 50; i++) R(g, r() < 0.5 ? wallD : wallL, 16 + r() * 104, 46 + r() * 60, 3, 1);
  // Flat roof edge with a stepped parapet, and roof poles (boriti) showing under the eaves.
  R(g, '#f6f1e4', 10, 30, 124, 10); R(g, wallD, 10, 38, 124, 2);
  for (let x = 12; x < 130; x += 10) R(g, '#f6f1e4', x, 24, 6, 6);
  for (let x = 18; x < 126; x += 9) R(g, wood, x, 41, 3, 2);
  // Three pointed arches open onto a shaded hall.
  for (const cx of [38, 72, 106]) {
    R(g, inner, cx - 13, 62, 26, 46);
    for (let y = 0; y < 12; y++) { const hw = 13 * Math.sqrt(1 - (y / 12) ** 2) * (1 - y / 30); R(g, inner, cx - hw, 62 - y, hw * 2, 1); }
    R(g, wallD, cx - 13, 106, 26, 2);
  }
  // The carved door at the back of the middle bay.
  R(g, wood, 64, 78, 16, 28); for (let y = 80; y < 104; y += 4) { R(g, '#8a5a34', 66, y, 12, 1); R(g, '#8a5a34', 71, y - 1, 2, 3); }
  // A small niche with a lamp beside each outer arch.
  for (const x of [20, 120]) { R(g, wallD, x - 2, 56, 4, 6); R(g, '#e8c46a', x - 1, 58, 2, 2); }
};

export const V13_PROPS: Record<string, { draw: (g: G) => void; ol?: boolean }> = {
  bush_coast: { draw: coastScrub(36, 28) },
  bush_coast_l: { draw: coastScrub(52, 38) },
  pavilion: { draw: pavilionCoral },
  horse: { draw: (g) => drawHorse(g, 'stand') },
};


