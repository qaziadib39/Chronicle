// Procedural pixel-art: terrain, props, icons. Everything is drawn on canvases at runtime.
import Phaser from 'phaser';

export * from './paint';
import { type G, rng, mk, R, O, adj, outline, shade, remapToPalette, foliage } from './paint';
import type { Area, Ground, PathKind } from '../data/types';
import { PROP_SIZES } from '../data/props';
import { MORE_PROPS } from './props2';
import { V12_PROPS } from './props3';
import { V13_PROPS } from './plants13';
import { drawHorse, type HorsePose } from './animals13';
import { PALETTES, nearestInPalette, type Place , ramp } from './palettes';
import { drawCamel, CAMEL_POSES } from './animalArt';
import { ICONS } from './icons';

// ---------- Ground ----------
const GPAL: Record<Ground, { base: string; a: string; b: string }> = {
  grass: { base: '#4f8a4a', a: '#62a058', b: '#3f7a3f' },
  sand: { base: '#dcc58e', a: '#e9d7a8', b: '#cdb27a' },
  cobble: { base: '#b9a98c', a: '#cbbc9f', b: '#a69673' },
  floor_wood: { base: '#8a5a34', a: '#a06e42', b: '#6f4526' },
  floor_tile: { base: '#3f7aa8', a: '#e8dcc0', b: '#2a5a8a' },
  floor_stone: { base: '#b8ab8b', a: '#cbbf9f', b: '#9c8f70' },
  carpet: { base: '#8f2d2a', a: '#c9a24d', b: '#5a1a18' },
};
const PPAL: Record<PathKind, [string, string, string]> = {
  dirt: ['#c4a56c', '#d6bb85', '#9c7e4c'],
  plank: ['#8a5a34', '#a06e42', '#5f3b20'],
  cobble: ['#a39784', '#b8ad9a', '#7f7464'],
  rug: ['#8f2d2a', '#e8c46a', '#5a1a18'],
};
const WALL: Partial<Record<Ground, [string, string]>> = {
  floor_wood: ['#6b4426', '#4a2e1a'], floor_tile: ['#e8dcc0', '#b8ab8b'], floor_stone: ['#c9b48a', '#9c8a62'], carpet: ['#d9c08a', '#a8905a'],
};

function interiorFloor(g: G, ground: Ground, w: number, h: number, r: () => number): void {
  const p = GPAL[ground];
  R(g, p.base, 0, 0, w, h);
  if (ground === 'floor_wood') {
    for (let y = 0; y < h; y += 12) { R(g, p.b, 0, y, w, 1); for (let x = (y / 12) % 2 ? 20 : 50; x < w; x += 70) R(g, p.b, x, y, 1, 12); }
    for (let i = 0; i < w * h / 300; i++) R(g, r() < 0.5 ? p.a : p.b, r() * w, r() * h, 3, 1);
  } else if (ground === 'floor_tile') {
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) {
      R(g, (x / 16 + y / 16) % 2 ? '#2f6a98' : '#3f86bd', x, y, 16, 16);
      R(g, '#e8dcc0', x + 7, y + 7, 2, 2); R(g, '#1f4a78', x, y, 16, 1); R(g, '#1f4a78', x, y, 1, 16);
    }
  } else if (ground === 'floor_stone') {
    for (let y = 0; y < h; y += 20) for (let x = (y / 20) % 2 ? -14 : 0; x < w; x += 28) { R(g, r() < 0.5 ? p.a : p.base, x + 1, y + 1, 26, 18); R(g, p.b, x, y, 28, 1); }
  } else {
    for (let y = 0; y < h; y += 24) for (let x = 0; x < w; x += 24) { R(g, '#7a2522', x + 2, y + 2, 20, 20); O(g, '#c9a24d', x + 12, y + 12, 5, 5); O(g, '#2a4a6a', x + 12, y + 12, 2, 2); }
  }
}

/** Paints an area's whole floor (ground, paths, walls) into one texture. */
/** Outdoor ground and path colours from the place's palette ramps (v0.9 palette migration). */
function placeColours(place: Place, ground: Ground): { p: { base: string; a: string; b: string }; dirt: [string, string, string]; cobble: [string, string, string] } {
  const R4 = PALETTES[place].ramps;
  const m = ground === 'grass' ? R4.plant : ground === 'cobble' ? R4.stone : R4.ground;
  const gr = R4.ground, st = R4.stone;
  return { p: { base: m[2], a: m[3], b: m[1] }, dirt: ground === 'grass' ? [gr[2], gr[3], gr[1]] : [gr[1], gr[2], gr[0]], cobble: [st[1], st[2], st[0]] };
}

/** Small details that make each place's open ground its own (v0.9 textured tiles), in palette shades. */
function placeTexture(g: G, place: Place, w: number, h: number, r: () => number, skip: (x: number, y: number) => boolean): void {
  const P4 = PALETTES[place].ramps;
  for (let i = 0; i < (w * h) / 450; i++) {
    const x = Math.floor(r() * w), y = Math.floor(r() * h);
    if (skip(x, y)) continue;
    const k = r();
    if (place === 'crossroads') {
      // Dry tufts and fragments of fired brick from the plateau's ruined walls.
      if (k < 0.55) { R(g, P4.plant[0], x, y, 1, 3); R(g, P4.plant[3], x + 1, y - 1, 1, 3); R(g, P4.plant[1], x + 2, y, 1, 2); }
      else if (k < 0.8) { R(g, P4.warm[1], x, y, 4, 2); R(g, P4.warm[3], x, y, 3, 1); R(g, P4.warm[0], x + 1, y + 2, 4, 1); }
      else { R(g, P4.stone[1], x, y, 3, 2); R(g, P4.stone[3], x, y, 2, 1); }
    } else if (place === 'port') {
      // Shells, porous coral rubble and dried seaweed on the sand.
      if (k < 0.4) { R(g, P4.stone[3], x, y, 2, 1); R(g, P4.stone[2], x, y + 1, 3, 1); R(g, P4.ground[0], x + 1, y + 2, 2, 1); }
      else if (k < 0.75) { R(g, P4.stone[1], x, y, 4, 3); R(g, P4.stone[2], x, y, 3, 2); R(g, P4.stone[0], x + 1, y + 1, 1, 1); R(g, P4.stone[0], x + 3, y + 2, 1, 1); }
      else { R(g, P4.plant[1], x, y, 5, 1); R(g, P4.plant[0], x + 3, y + 1, 4, 1); }
    } else {
      // Loose paving setts with lit top-left edges, and fallen cypress needles.
      if (k < 0.6) { R(g, P4.stone[1], x, y, 5, 4); R(g, P4.stone[2], x, y, 4, 3); R(g, P4.stone[3], x, y, 4, 1); R(g, P4.stone[3], x, y, 1, 3); R(g, P4.stone[0], x + 1, y + 4, 5, 1); }
      else { R(g, P4.plant[1], x, y, 3, 1); R(g, P4.plant[0], x + 2, y + 1, 3, 1); }
    }
  }
}

export function buildGround(scene: Phaser.Scene, key: string, a: Area, place?: Place): void {
  if (scene.textures.exists(key)) return;
  const { w, h, ground, paths } = a;
  if (place && !PALETTES[place]) place = undefined;
  const pc = place && !a.interior ? placeColours(place, ground) : null;
  const [c, g] = mk(w, h), r = rng(a.seed), p = pc?.p ?? GPAL[ground];
  const PP: Record<PathKind, [string, string, string]> = pc ? { ...PPAL, dirt: pc.dirt, cobble: pc.cobble } : PPAL;
  if (a.interior) interiorFloor(g, ground, w, h, r);
  else {
    R(g, p.base, 0, 0, w, h);
    g.globalAlpha = 0.35;
    for (let i = 0; i < (w * h) / 5000; i++) O(g, r() < 0.5 ? p.a : p.b, r() * w, r() * h, 30 + r() * 60, 20 + r() * 40);
    g.globalAlpha = 1;
    for (let i = 0; i < (w * h) / 70; i++) {
      const x = r() * w, y = r() * h;
      R(g, r() < 0.5 ? p.a : p.b, x, y, 2, 2);
      if (ground === 'grass' && r() < 0.4) { R(g, pc ? adj(p.b, -20) : '#2f6a33', x, y - 3, 1, 3); R(g, pc ? p.a : '#7ab85e', x + 2, y - 4, 1, 3); }
    }
    const inPath = (x: number, y: number) => paths.some(([px, py, pw, ph]) => x > px - 12 && x < px + pw + 12 && y > py - 12 && y < py + ph + 12);
    for (let i = 0; i < w * h / 4500; i++) {
      const x = r() * w, y = r() * h; if (inPath(x, y)) continue;
      if (ground === 'grass') {
        const col = ['#f4e36b', '#f2f2f2', '#e86a8a', '#9a7ae0'][Math.floor(r() * 4)];
        R(g, pc ? adj(p.b, -20) : '#2f6a33', x + 1, y + 2, 1, 3); R(g, col, x, y, 3, 3); R(g, '#fff6b0', x + 1, y + 1, 1, 1);
      } else {
        // Pebbles, dry tufts and cracks, so open ground isn't flat colour.
        const kind = r();
        if (kind < 0.5) { O(g, adj(p.b, -20), x, y, 3, 2); R(g, p.a, x - 1, y - 2, 2, 1); O(g, adj(p.b, -12), x + 4, y + 1, 2, 1.5); }
        else if (kind < 0.8) { R(g, '#8a7a3a', x, y - 3, 1, 3); R(g, '#a89548', x + 2, y - 4, 1, 4); R(g, '#7a6a30', x + 4, y - 2, 1, 2); }
        else { R(g, adj(p.base, -26), x, y, 5, 1); R(g, adj(p.base, -26), x + 4, y + 1, 4, 1); R(g, adj(p.base, -26), x + 7, y - 1, 1, 2); }
      }
    }
    if (place) placeTexture(g, place, w, h, r, inPath);
  }
  // Path edges: a ragged, blended border instead of a hard rectangle.
  if (!a.interior) paths.forEach(([x, y, pw, ph, k = 'dirt']) => {
    if (k === 'plank' || k === 'rug') { R(g, PP[k][2], x - 2, y - 2, pw + 4, ph + 4); return; }
    const edge = PP[k][2];
    g.globalAlpha = 0.55;
    for (let xx = x; xx < x + pw; xx += 5) { O(g, edge, xx, y - 1, 3 + r() * 4, 2 + r() * 3); O(g, edge, xx, y + ph + 1, 3 + r() * 4, 2 + r() * 3); }
    for (let yy = y; yy < y + ph; yy += 5) { O(g, edge, x - 1, yy, 2 + r() * 3, 3 + r() * 4); O(g, edge, x + pw + 1, yy, 2 + r() * 3, 3 + r() * 4); }
    g.globalAlpha = 1;
  });
  paths.forEach(([x, y, pw, ph, k = 'dirt']) => {
    const [base, hi, lo] = PP[k];
    if (k === 'cobble') {
      R(g, lo, x, y, pw, ph);
      for (let yy = y; yy < y + ph; yy += 16) for (let xx = x - ((yy - y) / 16 % 2 ? 8 : 0); xx < x + pw; xx += 16) {
        const cx = Math.max(x, xx), cw = Math.min(x + pw, xx + 16) - cx;
        if (cw > 2) { R(g, r() < 0.5 ? hi : base, cx + 1, yy + 1, cw - 2, 14); R(g, place ? PALETTES[place].ramps.stone[3] : adj('#a39784', 28), cx + 1, yy + 1, cw - 2, 2); R(g, lo, cx + 1, yy + 14, cw - 2, 1); }
      }
    } else if (k === 'plank') {
      R(g, base, x, y, pw, ph);
      for (let yy = y; yy < y + ph; yy += 8) { R(g, lo, x, yy, pw, 1); R(g, hi, x, yy + 1, pw, 1); }
      for (let xx = x + 16 + r() * 20; xx < x + pw; xx += 24 + r() * 40) R(g, lo, xx, y, 1, ph);
    } else if (k === 'rug') {
      R(g, lo, x, y, pw, ph); R(g, base, x + 4, y + 4, pw - 8, ph - 8); R(g, hi, x + 8, y + 8, pw - 16, 2); R(g, hi, x + 8, y + ph - 10, pw - 16, 2);
      for (let yy = y + 24; yy < y + ph - 16; yy += 32) { O(g, hi, x + pw / 2, yy, pw / 4, 8); O(g, base, x + pw / 2, yy, pw / 4 - 4, 5); }
    } else {
      R(g, base, x, y, pw, ph);
      for (let i = 0; i < pw * ph / 40; i++) R(g, r() < 0.5 ? hi : lo, x + r() * pw, y + r() * ph, 2, 1);
      for (let i = 0; i < pw * ph / 700; i++) O(g, lo, x + r() * pw, y + r() * ph, 2, 1.5);
    }
  });
  const wall = WALL[ground] ?? ['#c9b48a', '#9c8a62'];
  // v0.12: outdoors in Istanbul a block of buildings is seen from above as a roofscape (red tile, lead domes).
  if (place === 'bazaar' && !a.interior) { (a.walls ?? []).forEach((b) => roofscape(g, place!, b, r)); scene.textures.addCanvas(key, c); return; }
  (a.walls ?? []).forEach(([x, y, ww, hh]) => {
    R(g, wall[1], x, y, ww, hh); R(g, wall[0], x + 2, y + 2, ww - 4, hh - 8);
    for (let yy = y + 8; yy < y + hh - 8; yy += 10) for (let xx = x + ((yy / 10) % 2 ? 4 : 10); xx < x + ww - 4; xx += 14) R(g, adj(wall[1].startsWith('#') ? wall[1] : '#9c8a62', 10), xx, yy, 10, 1);
    R(g, 'rgba(0,0,0,.35)', x, y + hh - 6, ww, 6);
  });
  scene.textures.addCanvas(key, c);
}

/** A city block from above (v0.12): rows of terracotta roofs with ridges, a chimney now and then, a shaded south edge. */
function roofscape(g: G, place: Place, [x, y, ww, hh]: [number, number, number, number], r: () => number): void {
  const P4 = PALETTES[place].ramps, tile = ramp('#a85a40', 0.03); // weathered terracotta, quieter than the tile red
  R(g, tile[0], x, y, ww, hh);
  for (let yy = y; yy < y + hh - 6; yy += 22) for (let xx = x + ((yy - y) / 22 % 2 ? -18 : 0); xx < x + ww; xx += 36 + Math.round(r() * 10)) {
    const x0 = Math.max(x, xx), x1 = Math.min(x + ww, xx + 34);
    if (x1 - x0 < 6) continue;
    R(g, tile[0], x0, yy, x1 - x0, 20); R(g, tile[1], x0, yy, x1 - x0, 12); R(g, tile[2], x0, yy, x1 - x0, 3); R(g, tile[3], x0 + 1, yy, x1 - x0 - 2, 1);
    for (let k = x0 + 2; k < x1 - 1; k += 3) R(g, tile[0], k, yy + 3, 1, 8);
    if (r() < 0.15) { R(g, P4.stone[1], x0 + 6, yy + 2, 4, 6); R(g, P4.stone[3], x0 + 6, yy + 2, 4, 1); } // a chimney
  }
  R(g, 'rgba(29,20,32,.45)', x, y + hh - 6, ww, 6); R(g, P4.stone[1], x, y + hh - 8, ww, 2);
}

// ---------- Props ----------

const tree = (leaf: string) => (g: G) => {
  shade(g, 32, 76, 22, 6); R(g, '#5b3a22', 28, 48, 8, 28); R(g, '#7e5532', 28, 48, 3, 28); R(g, '#4a2e1a', 33, 52, 3, 24);
  foliage(g, leaf, [[32, 34, 22], [18, 44, 14], [46, 44, 14], [32, 20, 14], [20, 28, 12], [44, 28, 12]]);
};
/** A Mediterranean cypress (v0.11): a tall flame, widest a third of the way up, lit on the left, with vertical leaf strokes. */
const cypress = (g: G) => {
  shade(g, 20, 84, 12, 4); R(g, '#4a2e1a', 18, 75, 4, 9); R(g, '#6a4428', 18, 75, 1, 9);
  const r = rng(5), top = 3, base = 78;
  for (let y = top; y < base; y++) {
    const t = (y - top) / (base - top), half = Math.max(1, 11 * Math.sin(Math.PI * Math.min(1, t * 0.78 + 0.02)) * (t < 0.15 ? t / 0.15 : 1) * (0.85 + 0.15 * Math.sin(y * 0.9)));
    const x0 = Math.round(20 - half), w = Math.round(half * 2);
    R(g, '#2f7a46', x0, y, w, 1); R(g, '#4a9a5c', x0, y, Math.max(1, Math.round(w * 0.3)), 1); R(g, '#1f5a34', x0 + Math.round(w * 0.72), y, Math.max(1, w - Math.round(w * 0.72)), 1);
  }
  for (let i = 0; i < 46; i++) { const y = top + 6 + r() * 66, x = 14 + r() * 12; R(g, r() < 0.6 ? '#1f5a34' : '#5aaa6a', x, y, 1, 3); }
};
/** A coconut palm of the East African coast (v0.11): a curved, ringed trunk with a flared foot, drooping fronds made of leaflets, and coconuts. */
const palm = (g: G) => {
  shade(g, 38, 100, 18, 5);
  R(g, '#8a6a3e', 31, 96, 12, 4); // flared foot
  for (let i = 0; i < 38; i++) {
    const t = i / 38, x = 34 + Math.sin(t * 2.2) * 8 + t * 2, y = 97 - i * 2;
    R(g, i % 3 === 0 ? '#6e5230' : '#a07c48', x, y, 6, 2); R(g, '#c49a5c', x, y, 2, 2); R(g, '#6e5230', x + 5, y, 1, 2);
  }
  const tx = 44, ty = 22;
  [-2.9, -2.5, -2.0, -1.45, -0.95, -0.4, 0.05, 0.4].forEach((a0, i) => {
    // Each frond arcs out and droops at the tip; short leaflets on both sides of the midrib make it a feather.
    const len = 26 + (i % 3) * 3, side = Math.cos(a0) >= 0 ? 1 : -1, c = i % 2 ? '#2f7a3a' : '#40984a';
    for (let s = 2; s < len; s += 1) {
      const u = s / len, ang = a0 + side * u * u * 0.7, x = tx + Math.cos(ang) * s, y = ty + Math.sin(ang) * s + u * u * 6;
      const l = Math.max(1, 4.5 * Math.sin(Math.PI * Math.min(1, u * 1.1)));
      R(g, c, x, y - l * 0.6, 1, l * 0.6); R(g, c, x, y + 1, 1, l); R(g, '#5ab05a', x, y - l * 0.6, 1, 1);
      R(g, '#235f2c', x, y, 1, 1);
    }
  });
  O(g, '#6b4a2a', tx - 3, ty + 4, 3.5, 3.5); O(g, '#5a3a20', tx + 2, ty + 6, 3.5, 3.5); O(g, '#7a5632', tx + 4, ty + 2, 3, 3); R(g, '#9a7244', tx - 4, ty + 2, 1, 1);
};
/** Dry scrub of the Iranian plateau (v0.11): a low tangle of dark twigs with small olive leaf clumps. */
const bush = (g: G) => {
  shade(g, 18, 25, 15, 3);
  const r = rng(9), twig = '#5a4030';
  for (let i = 0; i < 9; i++) { let x = 18 + (r() - 0.5) * 6, y = 24; const dx = (r() - 0.5) * 1.6; for (let s = 0; s < 14 + r() * 6; s++) { R(g, twig, x, y, 1, 1); x += dx + (r() - 0.5) * 0.8; y -= 0.9; if (s > 6 && r() < 0.25) R(g, twig, x + (dx > 0 ? 1 : -1), y, 1, 1); } }
  foliage(g, '#7a8a48', [[12, 12, 5], [22, 10, 6], [28, 16, 4], [8, 18, 4], [18, 17, 5]]);
};
/** A lush coastal bush for Kilwa (v0.11): round, dense, darker green. */
const bushCoast = (g: G) => { shade(g, 18, 25, 15, 3); foliage(g, '#3f8a46', [[18, 15, 10], [8, 19, 7], [28, 19, 7], [13, 10, 6], [24, 10, 6]]); };
const rock = (g: G) => { shade(g, 14, 17, 12, 3); O(g, '#6f6a62', 14, 11, 11, 7); O(g, '#8a847a', 12, 9, 8, 5); O(g, '#a39d92', 10, 7, 4, 2.5); };

interface HouseOpt { wall: string; trim: string; roof: string; door: string; dome?: string; shutters?: string }
const house = (o: HouseOpt) => (g: G) => {
  shade(g, 64, 110, 58, 6);
  R(g, o.wall, 12, 40, 104, 68); R(g, adj(o.wall, -24), 12, 40, 10, 68); R(g, adj(o.wall, 20), 22, 40, 94, 3);
  const r = rng(11); for (let i = 0; i < 80; i++) R(g, adj(o.wall, r() < 0.5 ? -14 : 12), 14 + r() * 98, 46 + r() * 58, 3, 2);
  R(g, o.roof, 8, 32, 112, 12); R(g, adj(o.roof, -34), 8, 42, 112, 3); R(g, adj(o.roof, 26), 8, 32, 112, 2);
  for (let x = 14; x < 116; x += 14) R(g, '#5b3a22', x, 44, 6, 4);
  if (o.dome) {
    g.save(); g.beginPath(); g.rect(0, 0, 128, 33); g.clip();
    O(g, adj(o.dome, -30), 66, 34, 31, 29); O(g, o.dome, 64, 32, 30, 28); O(g, adj(o.dome, 30), 54, 22, 11, 9); g.restore();
    R(g, '#e8c46a', 63, 0, 2, 7); O(g, '#e8c46a', 64, 3, 3, 3);
  }
  g.fillStyle = o.door; g.beginPath(); g.moveTo(51, 108); g.lineTo(51, 84); g.arc(64, 84, 13, Math.PI, 0); g.lineTo(77, 108); g.fill();
  R(g, adj(o.door, -34), 63, 76, 2, 32); R(g, '#e8c46a', 70, 94, 2, 2);
  [[24, 60], [92, 60]].forEach(([x, y]) => {
    R(g, '#2a2230', x, y, 12, 16); R(g, o.shutters ?? o.trim, x - 3, y, 3, 16); R(g, o.shutters ?? o.trim, x + 12, y, 3, 16); R(g, '#ffd77a', x + 2, y + 2, 8, 5);
  });
  R(g, o.trim, 12, 104, 104, 4);
};
const roofTier = (g: G, x0: number, x1: number, yb: number, h: number, col: string) => {
  g.fillStyle = col; g.beginPath(); g.moveTo(x0 - 8, yb - 8); g.lineTo(x0, yb); g.lineTo(x1, yb); g.lineTo(x1 + 8, yb - 8); g.lineTo(x1 - 14, yb - h); g.lineTo(x0 + 14, yb - h); g.fill();
  g.strokeStyle = adj(col, -30); g.lineWidth = 1;
  for (let x = x0 + 6; x < x1; x += 8) { g.beginPath(); g.moveTo(x, yb - 1); g.lineTo(x + (x - (x0 + x1) / 2) * 0.12, yb - h + 2); g.stroke(); }
  R(g, adj(col, -50), x0, yb, x1 - x0, 3); R(g, '#e8c46a', x0 + 12, yb - h - 1, x1 - x0 - 24, 2);
};
const pavilion = (g: G) => {
  shade(g, 72, 122, 66, 6); R(g, '#8f8a80', 8, 108, 128, 10); R(g, '#b0aaa0', 8, 108, 128, 2);
  R(g, '#efe2c0', 20, 70, 104, 38);
  [22, 52, 86, 116].forEach((x) => { R(g, '#b3302e', x, 66, 6, 42); R(g, '#7a1f1f', x + 4, 66, 2, 42); });
  R(g, '#3a1d1d', 60, 82, 24, 26); R(g, '#e8c46a', 59, 80, 26, 2); R(g, '#e8c46a', 71, 90, 2, 18);
  roofTier(g, 10, 134, 70, 22, '#2f6f5a'); roofTier(g, 36, 108, 46, 22, '#38806a');
  R(g, '#e8c46a', 70, 12, 4, 12); O(g, '#e8c46a', 72, 11, 3, 3);
};
const stall = (c1: string, c2: string, goods: string[]) => (g: G) => {
  shade(g, 36, 61, 33, 4); R(g, '#5b3a22', 6, 18, 4, 42); R(g, '#5b3a22', 62, 18, 4, 42);
  R(g, '#7a5030', 4, 40, 64, 18); R(g, '#9a6a40', 4, 40, 64, 3); R(g, '#5b3a22', 4, 55, 64, 3);
  goods.forEach((c, i) => { O(g, adj(c, -30), 15 + i * 12, 39, 5, 4); O(g, c, 14 + i * 12, 38, 5, 4); });
  for (let i = 0; i < 8; i++) { const c = i % 2 ? c1 : c2; R(g, c, 4 + i * 8, 8, 8, 18); O(g, c, 8 + i * 8, 26, 4, 3); }
  R(g, 'rgba(0,0,0,.18)', 4, 24, 64, 2);
};
const tent = (c1: string, c2: string) => (g: G) => {
  shade(g, 44, 70, 40, 4);
  g.save(); g.beginPath(); g.moveTo(4, 68); g.lineTo(44, 6); g.lineTo(84, 68); g.closePath(); g.clip();
  for (let i = 0; i < 12; i++) R(g, i % 2 ? c1 : c2, 4 + i * 7, 0, 7, 70);
  R(g, 'rgba(0,0,0,.22)', 44, 0, 44, 70); g.restore();
  g.fillStyle = '#2a1a24'; g.beginPath(); g.moveTo(34, 68); g.lineTo(44, 36); g.lineTo(54, 68); g.fill();
  R(g, '#5b3a22', 43, 0, 2, 8);
};
const well = (g: G) => {
  shade(g, 24, 48, 22, 4); R(g, '#8a8378', 6, 30, 36, 16); O(g, '#9a9488', 24, 30, 18, 8); O(g, '#1c2a3a', 24, 30, 13, 5); O(g, '#3a6a8a', 24, 31, 10, 3);
  R(g, '#a39d92', 6, 30, 36, 3); R(g, '#5b3a22', 7, 8, 3, 26); R(g, '#5b3a22', 38, 8, 3, 26); R(g, '#7a5030', 4, 6, 40, 4);
  g.fillStyle = '#9a3a2a'; g.beginPath(); g.moveTo(2, 8); g.lineTo(24, -0); g.lineTo(46, 8); g.fill(); R(g, '#c5c0b4', 23, 10, 2, 12); R(g, '#7a5030', 20, 22, 8, 5);
};
const fountain = (g: G) => {
  shade(g, 40, 66, 34, 5); O(g, '#8a8378', 40, 54, 34, 14); O(g, '#aaa498', 40, 51, 34, 13); O(g, '#3f86bd', 40, 50, 29, 10); O(g, '#7cc2ea', 40, 49, 22, 6);
  R(g, '#aaa498', 36, 22, 8, 28); R(g, '#c8c2b6', 36, 22, 3, 28); O(g, '#aaa498', 40, 24, 14, 5); O(g, '#7cc2ea', 40, 23, 11, 3);
  [[40, 6], [34, 12], [46, 12]].forEach(([x, y]) => R(g, '#cdeffd', x, y, 2, 12));
};
const minaret = (g: G) => {
  shade(g, 20, 134, 16, 4); R(g, '#e8dcc0', 12, 40, 16, 94); R(g, '#c9bd9f', 12, 40, 5, 94);
  for (let y = 54; y < 130; y += 14) R(g, '#b8ab8b', 12, y, 16, 2);
  R(g, '#d4c8aa', 7, 54, 26, 5); R(g, '#a99d80', 7, 58, 26, 2); R(g, '#7a6f58', 15, 100, 10, 18);
  g.fillStyle = '#6f7f9a'; g.beginPath(); g.moveTo(10, 40); g.lineTo(30, 40); g.lineTo(20, 8); g.fill();
  g.fillStyle = '#8a9ab4'; g.beginPath(); g.moveTo(10, 40); g.lineTo(18, 40); g.lineTo(20, 8); g.fill();
  R(g, '#e8c46a', 19, 0, 2, 9); O(g, '#e8c46a', 20, 3, 3, 3);
};
const barrel = (g: G) => { shade(g, 12, 25, 10, 3); R(g, '#7a5030', 3, 6, 18, 18); O(g, '#8a6038', 12, 6, 9, 3); O(g, '#5b3a22', 12, 24, 9, 3); R(g, '#3a3a44', 3, 10, 18, 2); R(g, '#3a3a44', 3, 18, 18, 2); R(g, '#a07040', 6, 8, 3, 15); };
const crates = (g: G) => { shade(g, 16, 27, 14, 3); R(g, '#9a6a40', 3, 8, 24, 18); R(g, '#7a5030', 3, 8, 24, 3); R(g, '#7a5030', 3, 22, 24, 3); R(g, '#7a5030', 13, 8, 3, 18); R(g, '#b88650', 5, 12, 6, 2); };
const sacks = (g: G) => { shade(g, 16, 22, 14, 3); [[10, 14], [22, 14], [16, 8]].forEach(([x, y]) => { O(g, '#c9b27c', x, y + 3, 8, 8); O(g, '#dcc690', x - 2, y, 4, 4); R(g, '#8a6a3a', x - 2, y - 5, 4, 2); }); };
const dhow = (g: G) => {
  O(g, 'rgba(0,10,30,.35)', 96, 114, 82, 9);
  g.fillStyle = '#6b4426'; g.beginPath(); g.moveTo(14, 86); g.quadraticCurveTo(96, 112, 182, 78); g.lineTo(176, 98); g.quadraticCurveTo(96, 126, 24, 104); g.closePath(); g.fill();
  R(g, '#8a5a34', 22, 84, 150, 6); R(g, '#e8c46a', 20, 82, 6, 5); R(g, '#4a2e1a', 92, 10, 4, 76);
  g.fillStyle = '#f3e9cf'; g.beginPath(); g.moveTo(96, 12); g.lineTo(170, 76); g.lineTo(96, 80); g.closePath(); g.fill();
  g.fillStyle = '#e0d3b0'; g.beginPath(); g.moveTo(96, 12); g.lineTo(96, 80); g.lineTo(120, 78); g.closePath(); g.fill();
  g.strokeStyle = '#c8ba94'; g.lineWidth = 1; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(96, 14 + i * 13); g.lineTo(96 + 66 - i * 8, 76 - (4 - i) * 0 ); g.stroke(); }
  g.strokeStyle = '#3a2418'; g.beginPath(); g.moveTo(96, 12); g.lineTo(16, 84); g.stroke();
};
const banner = (c: string) => (g: G) => {
  shade(g, 16, 76, 8, 2); R(g, '#5b3a22', 14, 6, 4, 70); O(g, '#e8c46a', 16, 5, 3, 3);
  R(g, c, 18, 10, 12, 30); R(g, adj(c, -30), 18, 10, 3, 30); R(g, '#e8c46a', 18, 14, 12, 2); R(g, '#e8c46a', 18, 34, 12, 2);
  g.fillStyle = c; g.beginPath(); g.moveTo(18, 40); g.lineTo(24, 46); g.lineTo(30, 40); g.fill();
};
const lantern = (g: G) => {
  shade(g, 10, 52, 6, 2); R(g, '#3a2a22', 8, 14, 4, 38); R(g, '#3a2a22', 4, 10, 12, 3);
  R(g, '#e8c46a', 5, 13, 10, 12); R(g, '#fff0a0', 7, 15, 6, 8); R(g, '#3a2a22', 4, 25, 12, 2); R(g, '#3a2a22', 6, 8, 8, 3);
};
const cannon = (g: G) => {
  shade(g, 28, 32, 24, 3); R(g, '#5b3a22', 8, 20, 36, 6);
  g.save(); g.translate(14, 18); g.rotate(-0.15); R(g, '#2e2e38', 0, -6, 38, 12); R(g, '#4a4a58', 0, -6, 38, 3); R(g, '#1d1d24', 36, -7, 5, 14); g.restore();
  O(g, '#6b4426', 18, 28, 8, 8); O(g, '#3a2418', 18, 28, 3, 3); O(g, '#6b4426', 38, 28, 6, 6); O(g, '#3a2418', 38, 28, 2, 2);
  [[50, 30], [54, 28]].forEach(([x, y]) => O(g, '#2e2e38', x, y, 3, 3));
};

const DRAW: Record<string, { draw: (g: G) => void; ol?: boolean; keep?: boolean }> = {
  oak: { draw: tree('#3f8a46') }, olive: { draw: tree('#6f9a5a') }, cypress: { draw: cypress }, palm: { draw: palm },
  bush: { draw: bush }, bush_coast: { draw: bushCoast }, rock: { draw: rock },
  house_mud: { draw: house({ wall: '#c99b62', trim: '#8a5a34', roof: '#a8793e', door: '#5b3a22' }) },
  house_dome: { draw: house({ wall: '#e0cfa6', trim: '#3f7aa8', roof: '#c8b484', door: '#3f2a1e', dome: '#4a8a9a', shutters: '#3f7aa8' }) },
  house_coral: { draw: house({ wall: '#efe6d2', trim: '#2a8a9a', roof: '#d9ccb0', door: '#6a3a22', shutters: '#2a8a9a' }) },
  pavilion: { draw: pavilion },
  stall_red: { draw: stall('#b3302e', '#f3e9cf', ['#e8c46a', '#c43d3d', '#6a9a3a']) },
  stall_blue: { draw: stall('#2f5aa8', '#f3e9cf', ['#d9822b', '#e8c46a', '#8a5ad9']) },
  stall_green: { draw: stall('#2f7a4a', '#f3e9cf', ['#c9c9c9', '#e8c46a', '#b8872a']) },
  tent_a: { draw: tent('#b3302e', '#e8d9b0') }, tent_b: { draw: tent('#2f7a6a', '#e8d9b0') },
  well: { draw: well }, fountain: { draw: fountain }, minaret: { draw: minaret },
  barrel: { draw: barrel }, crates: { draw: crates }, sacks: { draw: sacks },
  // Camels are animals: they keep the coat colours of the v0.9 animal study and are not remapped.
  camel_a: { draw: (g: G) => drawCamel(g, '#b3302e', 'stand'), ol: false, keep: true }, camel_b: { draw: (g: G) => drawCamel(g, '#2f5aa8', 'rest'), ol: false, keep: true },
  dhow: { draw: dhow, ol: false },
  banner_red: { draw: banner('#b3302e') }, banner_blue: { draw: banner('#2f5aa8') },
  lantern: { draw: lantern }, cannon: { draw: cannon },
  ...MORE_PROPS,
  ...V12_PROPS,
  ...V13_PROPS,
};

export interface PropDef { w: number; h: number; fw: number; fh: number; draw: (g: G) => void; ol?: boolean; keep?: boolean }
/** Every prop: its size and footprint (data/props.ts) and how to draw it. */
export const PROPS: Record<string, PropDef> = Object.fromEntries(
  Object.entries(PROP_SIZES).map(([k, size]) => [k, { ...size, ...(DRAW[k] ?? { draw: rock }) }]),
);

/** A prop drawn in a place's colours (v0.10): its own drawing, every pixel moved to the nearest palette colour, then the place's outline. */
export function propCanvas(k: string, place: Place): HTMLCanvasElement {
  const p = PROPS[k];
  const [c, g] = mk(p.w, p.h);
  p.draw(g);
  if (!p.keep) remapToPalette(g, p.w, p.h, (r, gg, b) => nearestInPalette(place, r, gg, b));
  if (p.ol !== false) outline(g, p.w, p.h, PALETTES[place].outline);
  return c;
}

/** Idle poses of tethered-animal props (v0.13), drawn and coloured like the prop itself. */
const PROP_POSES: Record<string, (g: G, pose: string) => void> = { horse: (g, pose) => drawHorse(g, pose as HorsePose) };

/** The texture key of one idle pose of a tethered-animal prop in a place's colours (made the first time). */
export function poseTexture(scene: Phaser.Scene, k: string, pose: string, region: string): string {
  const place = (region in PALETTES ? region : 'crossroads') as Place, key = `prop_${k}_${pose}_${place}`, p = PROPS[k];
  if (!scene.textures.exists(key) && PROP_POSES[k] && p) {
    const [c, g] = mk(p.w, p.h);
    PROP_POSES[k](g, pose);
    remapToPalette(g, p.w, p.h, (r, gg, b) => nearestInPalette(place, r, gg, b));
    if (p.ol !== false) outline(g, p.w, p.h, PALETTES[place].outline);
    scene.textures.addCanvas(key, c);
  }
  return key;
}

/** The texture key of a prop in a place's colours, made the first time it is needed. Outside the three places, the plain prop. */
export function propTexture(scene: Phaser.Scene, k: string, region: string): string {
  if (!(region in PALETTES) || !PROPS[k]) return 'prop_' + k;
  const key = `prop_${k}_${region}`;
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, propCanvas(k, region as Place));
  return key;
}

export function buildAssets(scene: Phaser.Scene): void {
  if (scene.textures.exists('wave')) return;
  const add = (key: string, w: number, h: number, draw: (g: G) => void, ol = false) => {
    const [c, g] = mk(w, h); draw(g); if (ol) outline(g, w, h); scene.textures.addCanvas(key, c);
  };
  Object.entries(PROPS).forEach(([k, p]) => add('prop_' + k, p.w, p.h, p.draw, p.ol !== false));
  Object.entries(ICONS).forEach(([k, draw]) => add('ico_' + k, 24, 24, draw, true));
  // v0.12: camel idle poses and walk frames (tethered camels in scenes/camels.ts, caravans in life.ts).
  for (const [id, cloth] of [['a', '#b3302e'], ['b', '#2f5aa8']]) for (const v of CAMEL_POSES) add(`camel_${id}_${v}`, 72, 52, (g) => drawCamel(g, cloth, v));
  add('ico_gate', 28, 40, (g) => {
    g.fillStyle = '#e8c46a'; g.beginPath(); g.moveTo(4, 4); g.lineTo(24, 20); g.lineTo(4, 36); g.lineTo(10, 20); g.fill();
    g.fillStyle = '#8a5ad9'; g.beginPath(); g.moveTo(8, 10); g.lineTo(19, 20); g.lineTo(8, 30); g.lineTo(11, 20); g.fill();
  }, true);
  add('ring', 64, 64, (g) => { g.strokeStyle = 'rgba(255,240,180,.95)'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.stroke(); });
  add('arrow', 24, 24, (g) => { g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(22, 12); g.lineTo(4, 3); g.lineTo(9, 12); g.lineTo(4, 21); g.closePath(); g.fill(); }, true);
  // Lamplight as a stepped light map (v0.9): brightness is worked out per 4-pixel cell from the cell's
  // distance to the flame and rounded to one of six bands, so light falls off in visible steps, warm
  // near the flame and cooler at the edge, as in the house style test.
  add('glow', 64, 64, (g) => {
    for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) {
      const band = Math.max(0, 6 - Math.floor(Math.hypot(x + 2 - 32, y + 2 - 32) / 5.2));
      if (!band) continue;
      const warm = band / 6;
      // v0.11: about twice as strong (core 0.70, was 0.38), so a lamp reads as a light at night.
      R(g, `rgba(255,${Math.round(170 + 60 * warm)},${Math.round(150 - 60 * warm)},${(0.04 + band * 0.11).toFixed(3)})`, x, y, 4, 4);
    }
  });
  add('streak', 14, 1, (g) => { R(g, 'rgba(255,255,255,.9)', 0, 0, 14, 1); });
  add('mote', 8, 8, (g) => {
    const gr = g.createRadialGradient(4, 4, 0, 4, 4, 4); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 8);
  });
  add('wave', 64, 64, (g) => {
    const r = rng(3); R(g, '#2f78b5', 0, 0, 64, 64);
    for (let i = 0; i < 26; i++) { const x = r() * 54, y = r() * 62 + 1; R(g, '#4e9ad0', x, y, 6 + r() * 10, 2); R(g, '#8ec9ea', x + 2, y - 1, 4 + r() * 5, 1); }
    for (let i = 0; i < 10; i++) R(g, '#1f5f98', r() * 56, r() * 64, 8, 1);
  });
}
