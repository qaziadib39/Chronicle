// Props added in v0.12. Greenery from the vault's greenery study (shape and shading rules only, nothing
// copied): one landmark tree per place, bushes in several sizes, dry scrub, grass, a flower bed and the
// mangrove. Plus the pieces that give each place its own layout: covered-street vaults (Istanbul), a
// hitching line and water trough (the caravan stop), and coral terrace walls (Kilwa).
// Each draw fills a canvas of the size in data/props.ts, base along the bottom edge.
import { type G, R, O, adj, shade, rng, foliage } from './paint';

/** The crossroads' oldest oak (v0.12 landmark): a broad gnarled trunk with roots, a wide clump crown. */
const oakOld = (g: G) => {
  shade(g, 48, 100, 34, 7);
  const bark = '#5b3a22', lit = '#7e5532', dark = '#3e2616';
  R(g, bark, 38, 58, 20, 42); R(g, lit, 38, 58, 5, 42); R(g, dark, 52, 62, 4, 38);
  R(g, bark, 30, 94, 10, 6); R(g, bark, 56, 92, 12, 8); R(g, lit, 30, 94, 3, 3); // roots
  R(g, bark, 26, 52, 16, 6); R(g, bark, 54, 48, 18, 6); R(g, dark, 44, 70, 6, 6); // limbs, a hollow
  foliage(g, '#3f8a46', [[48, 40, 28], [22, 50, 17], [74, 50, 17], [30, 24, 16], [66, 24, 16], [48, 14, 14], [12, 40, 10], [84, 40, 10]]);
};

/** A round leafy bush in three sizes (the study's "same plant, several sizes"). */
const bushRound = (w: number, h: number, leaf: string) => (g: G) => {
  const cx = w / 2, r = Math.min(w, h * 1.6) / 4;
  shade(g, cx, h - 2, w * 0.4, 3);
  foliage(g, leaf, [[cx, h - r * 1.2, r * 1.15], [cx - r * 1.1, h - r * 0.9, r * 0.8], [cx + r * 1.1, h - r * 0.9, r * 0.8], [cx - r * 0.5, h - r * 1.8, r * 0.7], [cx + r * 0.5, h - r * 1.8, r * 0.7]]);
};

/** Dry twig scrub of the dry hills (Tabriz): pale grey-brown twigs, a few dusty leaves. */
const scrubDry = (g: G) => {
  shade(g, 15, 19, 12, 2);
  const r = rng(13), twig = '#8a7458', dk = '#5a4a38';
  for (let i = 0; i < 11; i++) { let x = 15 + (r() - 0.5) * 5, y = 19; const dx = (r() - 0.5) * 2; for (let s = 0; s < 8 + r() * 7; s++) { R(g, s % 3 ? twig : dk, x, y, 1, 1); x += dx + (r() - 0.5); y -= 1; } }
  for (let i = 0; i < 6; i++) R(g, '#9a9a5a', 6 + r() * 18, 6 + r() * 8, 2, 1);
};

/** A grass clump: blades in three greens, walk-through. */
const grass = (g: G) => {
  const r = rng(3);
  for (let i = 0; i < 9; i++) { const x = 3 + i * 1.6, h = 4 + r() * 7; R(g, i % 3 === 0 ? '#3f6a2a' : i % 3 === 1 ? '#5a8a3a' : '#7aa04a', x, 12 - h, 1, h); }
};

/**
 * A flower bed for an Istanbul garden: tulips and roses in a low clipped border. Busbecq saw Turkish
 * gardens full of tulips in the 1550s (Turkish Letters I; vault note, Busbecq); colours are ours. #needs-review
 */
const flowers = (g: G) => {
  shade(g, 20, 19, 18, 2);
  R(g, '#3f6a2a', 1, 12, 38, 7); R(g, '#5a8a3a', 1, 12, 38, 2);
  const r = rng(21);
  for (let i = 0; i < 9; i++) {
    const x = 3 + i * 4 + r() * 2, c = ['#c43d3d', '#e8c46a', '#d9622a', '#f1e3bd'][i % 4];
    R(g, '#3f6a2a', x + 1, 6, 1, 6); R(g, c, x, 3, 3, 3); R(g, adj(c, -30), x + 1, 5, 1, 1);
  }
};

/**
 * A mangrove at the water's edge (Kilwa): arching stilt roots, a dense dark crown. Mangrove creeks
 * fringe the Kilwa islands (Patel, "Stone Towns of the Swahili Coast", Archaeology, 2014; the game's
 * boriti poles are mangrove timber). Present-day landscape; #needs-review for c. 1450.
 */
const mangrove = (g: G) => {
  shade(g, 40, 70, 30, 4);
  const root = '#6a5038', dk = '#4a3626';
  for (const [x0, x1] of [[20, 34], [28, 38], [60, 46], [52, 42], [14, 30], [66, 50]] as [number, number][]) {
    for (let t = 0; t <= 1; t += 0.05) { const x = x0 + (x1 - x0) * t, y = 70 - Math.sin(t * Math.PI * 0.5) * 22; R(g, t < 0.5 ? dk : root, x, y, 2, 2); }
  }
  R(g, root, 37, 34, 7, 16); R(g, '#8a6a48', 37, 34, 2, 16);
  foliage(g, '#2f6a3a', [[40, 28, 18], [22, 32, 12], [58, 32, 12], [32, 16, 11], [50, 16, 11]], 0.8);
};

/**
 * One bay of a covered bazaar street (Istanbul), 64 wide, as tall as the street: shade over the whole
 * bay, a transverse stone arch at its west end, and a pool of light under the skylight in the vault.
 * It draws over people walking under it (its base is the street's south edge), so the street reads as
 * roofed while everyone stays visible. Lay bays side by side along the street.
 */
const vault = (g: G) => {
  const W = 64, H = 112, st = '#c9bfa8', lo = '#9a907c', hi = '#e3dccb';
  R(g, 'rgba(29,20,32,0.26)', 0, 8, W, H - 8); // shade under the roof
  g.globalCompositeOperation = 'destination-out'; O(g, '#000', W / 2 + 4, H / 2 + 10, 12, 18); g.globalCompositeOperation = 'source-over';
  R(g, 'rgba(255,246,216,0.10)', W / 2 - 6, H / 2 - 6, 20, 34); // light from the skylight falling on the paving
  R(g, st, 0, 0, 7, H); R(g, hi, 0, 0, 2, H); R(g, lo, 6, 0, 1, H); // the transverse arch, seen edge-on
  R(g, st, 0, 0, W, 8); R(g, hi, 0, 0, W, 2); R(g, lo, 0, 7, W, 1); // cornice along the north side
  R(g, lo, 0, H - 4, W, 4); R(g, st, 0, H - 4, 7, 4); // springing line along the south side
};

/** A caravan hitching line: posts with a rope where camels are tied (the camel lines at the caravan stop). */
const hitch = (g: G) => {
  shade(g, 60, 22, 56, 2);
  for (const x of [4, 42, 80, 116]) { R(g, '#5b3a22', x, 6, 3, 16); R(g, '#7e5532', x, 6, 1, 16); }
  for (let x = 5; x < 117; x++) R(g, '#d9c08a', x, 8 + Math.round(Math.sin(((x - 5) % 38) / 38 * Math.PI) * 3), 1, 1);
};

/** A stone water trough for animals at the caravan stop. */
const trough = (g: G) => {
  shade(g, 26, 22, 24, 3);
  R(g, '#a8957a', 2, 8, 48, 12); R(g, '#c9b89a', 2, 8, 48, 2); R(g, '#7a6a52', 2, 18, 48, 2);
  R(g, '#3f7aa8', 5, 10, 42, 4); R(g, '#7ab8d8', 8, 10, 14, 1);
};

/** A coral-stone terrace wall: the town steps up from the shore (Kilwa: "houses of stone and mortar", Barbosa). */
const terrace = (g: G) => {
  R(g, '#d9ccb0', 0, 4, 160, 18); R(g, '#efe6d2', 0, 4, 160, 3); R(g, '#b8a888', 0, 19, 160, 3);
  const r = rng(5);
  for (let y = 9; y < 19; y += 5) for (let x = (y % 2) * 6; x < 156; x += 12 + Math.round(r() * 4)) R(g, '#c2b496', x, y, 9, 1);
  R(g, 'rgba(29,20,32,0.25)', 0, 22, 160, 2);
};

export const V12_PROPS: Record<string, { draw: (g: G) => void; ol?: boolean }> = {
  oak_old: { draw: oakOld },
  bush_s: { draw: bushRound(24, 18, '#3f8a46') }, bush_l: { draw: bushRound(52, 38, '#3f8a46') },
  bush_coast_l: { draw: bushRound(52, 38, '#2f7a3a') },
  scrub_dry: { draw: scrubDry }, grass: { draw: grass, ol: false }, flowers: { draw: flowers },
  mangrove: { draw: mangrove },
  vault: { draw: vault, ol: false }, hitch: { draw: hitch }, trough: { draw: trough }, terrace: { draw: terrace },
};
