// Procedural 4-direction walking sprites and dialogue portraits, drawn as pixel art in code.
// Readable by silhouette first (vault 06 Art): headwear, then a held item, then a signature colour.
// A janissary's tall felt börk, an official's large kavuk turban, a money changer's scales or
// purse, a scribe's reed pen and ink case, a navigator's kamal, a Swahili kofia.
// Sheet: 6 columns x 4 rows of 24x32 frames. Rows are directions (down, left, right, up); columns are
// stand, contact A, contact B, blink (stand with eyes shut), passing A, passing B. The walk plays four
// different frames: contact A, passing, contact B, passing (v0.9). Frame numbers: d*3 + (0 stand,
// 1 A, 2 B); blinks 12-15; passing frames 16 + 2d and 17 + 2d.
// Style (v0.9): flat shapes, then the lighting pass (paint.ts shadeRegions: lit upper-left edges and
// shadowed lower-right edges from each colour's hue-shifted ramp), then an outline outside the figure
// only, in the place's darkest palette colour (setCharOutline).
import Phaser from 'phaser';
import { mk, R, adj, outline, shadeRegions, type G } from './paint';
import { ramp } from './palettes';
import type { Look, Mood } from '../data/types';

export type { Look, Mood };
export const MOODS: Mood[] = ['neutral', 'pleased', 'worried'];
export const DIRS = ['down', 'left', 'right', 'up'] as const;
/** Portrait data URLs: `key` is neutral, `key:pleased` and `key:worried` the other moods. */
export const portraits: Record<string, string> = {};
export const PLAYER_LOOK: Look = { skin: '#e0b88a', hair: '#3a2418', robe: '#2f9e8f', trim: '#e8c46a', hat: 'scarf', hatColor: '#e8c46a' };
/** The frame showing a blink for direction d. */
export const blinkFrame = (d: number): number => 12 + d;
/** The two passing frames for direction d (legs under the body, one foot lifted). */
export const passFrames = (d: number): [number, number] => [16 + 2 * d, 17 + 2 * d];
/** Colours the lighting pass never touches (eyes and their catch-lights). */
const KEEP = ['#1d1420', '#f2ead7', '#ffffff'];

let outlineCol = '#24171f';
/** Outlines drawn from now on use this colour (GameScene sets it from the place's palette). */
export function setCharOutline(col: string): void { outlineCol = col; }

type X = (c: string, x: number, y: number, w: number, h: number) => void;

function held(X: X, item: Look['held'], dir: number, step: number): void {
  if (!item || dir === 3) return;
  const hx = dir === 1 ? 3 : dir === 2 ? 17 : 19, bob = step === 1 ? -1 : step === 2 ? 1 : 0;
  switch (item) {
    case 'staff': X('#6b4426', hx + 1, 4 + bob, 2, 25); X('#8a5a34', hx + 1, 4 + bob, 2, 3); break;
    case 'spear': X('#5b3a22', hx + 1, 2 + bob, 2, 27); X('#c9c9d4', hx, 0 + bob, 4, 4); break;
    case 'scroll': X('#f1e3bd', hx - 1, 19 + bob, 6, 3); X('#b3302e', hx + 1, 19 + bob, 2, 3); break;
    case 'book': X('#8f2d2a', hx - 1, 18 + bob, 5, 6); X('#f1e3bd', hx, 19 + bob, 3, 4); break;
    case 'basket': X('#a8844e', hx - 2, 20 + bob, 7, 5); X('#c9a46a', hx - 2, 20 + bob, 7, 1); X('#e8c46a', hx - 1, 19 + bob, 2, 2); break;
    case 'scales': X('#b8872a', hx - 3, 17 + bob, 9, 1); X('#e8c46a', hx - 3, 20 + bob, 3, 1); X('#e8c46a', hx + 3, 20 + bob, 3, 1); X('#8a6a3a', hx + 1, 15 + bob, 1, 6); break;
    case 'rope': X('#a8844e', hx - 1, 19 + bob, 5, 5); X('#6b4426', hx, 20 + bob, 3, 3); break;
    // A long reed pen held up, with the ink case hanging at the belt.
    case 'reedpen': X('#d9c08a', hx + 1, 10 + bob, 1, 10); X('#2a1a10', hx + 1, 10 + bob, 1, 2); X('#6b4426', hx - 1, 21 + bob, 4, 3); X('#b8872a', hx - 1, 21 + bob, 4, 1); break;
    // A kamal: a small wooden board on a knotted cord, held out to measure the height of a star.
    case 'kamal': X('#8a5a34', hx - 1, 9 + bob, 5, 4); X('#c9a46a', hx, 10 + bob, 3, 2); X('#e9e1c8', hx + 1, 13 + bob, 1, 8); break;
    // A money pouch with a drawstring.
    case 'purse': X('#6a3a5a', hx - 1, 19 + bob, 5, 5); X('#8a5a7a', hx - 1, 19 + bob, 5, 1); X('#e8c46a', hx + 1, 18 + bob, 1, 2); break;
    // A bolt of cloth over the arm.
    case 'bolt': X('#c43d3d', hx - 2, 14 + bob, 6, 11); X('#e8c46a', hx - 2, 17 + bob, 6, 1); X('#e8c46a', hx - 2, 21 + bob, 6, 1); X('#8a2a2a', hx + 3, 14 + bob, 1, 11); break;
  }
}

function hat(X: X, L: Look, dir: number): void {
  const hc = L.hatColor ?? '#e8c46a';
  switch (L.hat) {
    case 'turban': X(hc, 6, 0, 12, 6); X(adj(hc, -25), 6, 4, 12, 2); X(adj(hc, 20), 8, 1, 6, 2); break;
    // The large Ottoman kavuk of officials and scholars: a tall cap wrapped in a wide turban.
    case 'kavuk': X(adj(hc, -30), 9, 0, 6, 2); X(hc, 5, 1, 14, 6); X(adj(hc, -22), 5, 3, 14, 1); X(adj(hc, -22), 5, 5, 14, 1); X(adj(hc, 18), 7, 2, 4, 1); break;
    case 'cap': X(hc, 7, 1, 10, 4); X(adj(hc, -25), 7, 4, 10, 1); break;
    case 'hood': X(L.robe, 6, 1, 12, 7); X(adj(L.robe, -20), 6, 1, 12, 1); break;
    case 'conical': for (let r = 0; r < 7; r++) { const w = 4 + r * 2.4; X(r % 2 ? hc : adj(hc, -18), 12 - w / 2, r, w, 1); } break;
    case 'scarf': X(hc, 6, 1, 12, 5); X(hc, 6, 5, 3, 7); X(adj(hc, -25), 6, 5, 1, 7); break;
    case 'bork': X(hc, 7, 0, 10, 5); X(adj(hc, -30), 7, 4, 10, 1); X('#c9a24d', 10, 1, 4, 2);
      if (dir !== 0) X(adj(hc, -12), dir === 1 ? 14 : dir === 2 ? 5 : 8, 4, dir === 3 ? 8 : 5, 8); break;
    case 'kufi': X(hc, 7, 1, 10, 3); X(adj(hc, -20), 7, 3, 10, 1); X(adj(hc, -35), 9, 2, 1, 1); X(adj(hc, -35), 12, 2, 1, 1); X(adj(hc, -35), 15, 2, 1, 1); break;
    case 'mongol': X(adj(hc, -20), 5, 4, 14, 2); X(hc, 8, 0, 8, 5); X('#e8c46a', 11, 0, 2, 1); break;
    case 'headwrap': X(hc, 6, 1, 12, 5); X(hc, 5, 5, 3, 8); X(hc, 16, 5, 3, 8); X(adj(hc, -25), 6, 5, 12, 1); break;
    default: break;
  }
}

function frame(g: G, ox: number, oy: number, dir: number, step: number, L: Look, blink = false): void {
  const F: X = (c, x, y, w, h) => R(g, c, ox + x, oy + y, w, h);
  // step: 0 stand, 1 contact A, 2 contact B, 3 passing after A, 4 passing after B. The body is lowest
  // at contact and rises 1px as the legs pass under it, so walking bobs.
  const pass = step >= 3, up = pass ? 1 : 0, lift = pass ? (step === 3 ? 1 : 2) : 0;
  if (pass) step = 0;
  const X: X = (c, x, y, w, h) => R(g, c, ox + x, oy + y - up, w, h);
  const shoe = '#3a2a22', skinD = adj(L.skin, -25);
  if (dir === 1 || dir === 2) {
    const sw = step === 0 ? 0 : step === 1 ? 3 : -3, back = dir === 1 ? 1 : -1;
    if (lift) { F(shoe, 10, 26, 4, 4); F(shoe, 10 + back * 2, 25, 4, 3); }
    else { F(shoe, 10 + sw, 26, 4, 4); F(shoe, 10 - sw, 26, 4, 4); }
  } else { F(shoe, 8, step === 1 || lift === 1 ? 25 : 26, 4, lift === 1 ? 3 : 4); F(shoe, 13, step === 2 || lift === 2 ? 25 : 26, 4, lift === 2 ? 3 : 4); }
  // Robe; the hem swings 1px with each step.
  const sway = step === 1 ? -1 : step === 2 ? 1 : 0;
  X(L.robe, 6, 12, 12, 13); X(L.robe, 6 + sway, 24, 12, 2); X(adj(L.robe, -22), 6 + sway, 25, 12, 1); X(adj(L.robe, -18), 15, 12, 3, 13);
  // Folds: a shadow line and a lit line down the skirt, from the robe's own ramp.
  const rr = ramp(L.robe.startsWith('#') ? L.robe : '#808080');
  X(rr[1], 10, 20, 1, 5); X(rr[3], 11, 21, 1, 4); if (dir === 0 || dir === 3) { X(rr[1], 14, 20, 1, 5); X(rr[3], 15, 21, 1, 4); }
  if (dir !== 3) X(L.trim, 6, 12, 12, 2);
  X(L.trim, 6, 19, 12, 1); X(L.trim, 6 + sway, 25, 12, 1);
  const a1 = step === 1 ? -1 : step === 2 ? 1 : 0;
  if (dir === 0 || dir === 3) {
    X(adj(L.robe, -10), 3, 13 + a1, 3, 9); X(adj(L.robe, -10), 18, 13 - a1, 3, 9); X(L.skin, 3, 22 + a1, 3, 2); X(L.skin, 18, 22 - a1, 3, 2);
  } else {
    const ax = (dir === 1 ? 9 : 11) + (step === 1 ? -2 : step === 2 ? 2 : 0);
    X(adj(L.robe, -14), ax, 13, 4, 9); X(L.skin, ax, 22, 4, 2);
  }
  const hair = L.hat === 'shaved' ? skinD : L.hair;
  // Eyes: 1 pixel wide, 2 tall, with a gap; shut (a skin-shade line) when blinking. No mouth at this size.
  const eye = blink ? skinD : '#1d1420', eh = blink ? 1 : 2, ey = blink ? 8 : 7;
  if (dir === 0) {
    X(L.skin, 7, 3, 10, 9); X(skinD, 7, 11, 10, 1); X(hair, 7, 2, 10, 3); X(hair, 6, 3, 1, 5); X(hair, 17, 3, 1, 5);
    X(eye, 9, ey, 2, eh); X(eye, 13, ey, 2, eh); if (L.beard) X(L.hair, 8, 10, 8, 3);
  } else if (dir === 3) { X(L.skin, 7, 3, 10, 9); X(hair, 6, 2, 12, 10); }
  else {
    X(L.skin, 7, 3, 10, 9); X(hair, dir === 1 ? 12 : 6, 2, 6, 10); X(hair, 7, 2, 10, 3);
    X(eye, dir === 1 ? 8 : 15, ey, 1, eh); if (L.beard) X(L.hair, dir === 1 ? 7 : 12, 10, 5, 3);
  }
  hat(X, L, dir);
  held(X, L.held, dir, step);
}

/** The whole walking sheet (144 x 128): lit and outlined. */
export function charSheet(look: Look, col = outlineCol): HTMLCanvasElement {
  const [c, g] = mk(144, 128);
  for (let d = 0; d < 4; d++) {
    for (let s = 0; s < 3; s++) frame(g, s * 24, d * 32, d, s, look);
    frame(g, 72, d * 32, d, 0, look, true);
    frame(g, 96, d * 32, d, 3, look); frame(g, 120, d * 32, d, 4, look);
  }
  shadeRegions(g, 144, 128, KEEP, 24 * 8);
  outline(g, 144, 128, col);
  return c;
}

/**
 * A 32 x 48 head-and-shoulders portrait with an expression: brows and mouth change with the mood
 * (pleased: corners up; worried: inner brows raised, corners down). Transparent, outlined.
 */
export function portraitCanvas(L: Look, mood: Mood, col = outlineCol): HTMLCanvasElement {
  const [c, g] = mk(32, 48);
  const X: X = (cl, x, y, w, h) => R(g, cl, x, y, w, h);
  const skinD = adj(L.skin, -28), hc = L.hatColor ?? '#e8c46a', hair = L.hat === 'shaved' ? skinD : L.hair;
  // Shoulders and robe, with the trim at the neck.
  X(L.robe, 2, 36, 28, 12); X(adj(L.robe, -20), 2, 44, 28, 4); X(adj(L.robe, -14), 24, 36, 6, 12);
  X(L.trim, 12, 35, 8, 2); X(L.trim, 14, 37, 4, 4);
  if (L.hat === 'hood') X(L.robe, 6, 6, 20, 32);
  // Neck, head, ears.
  X(skinD, 13, 29, 6, 7);
  X(L.skin, 9, 11, 14, 19); X(skinD, 21, 13, 2, 16); X(L.skin, 8, 19, 1, 4); X(L.skin, 23, 19, 1, 4);
  // Hair behind and above the face.
  if (L.hat !== 'shaved' && L.hat !== 'hood') { X(hair, 9, 9, 14, 4); X(hair, 8, 11, 2, 8); X(hair, 22, 11, 2, 8); }
  // Brows.
  const bc = L.hat === 'shaved' ? skinD : adj(L.hair, -10);
  if (mood === 'worried') { X(bc, 11, 17, 2, 1); X(bc, 13, 16, 2, 1); X(bc, 17, 16, 2, 1); X(bc, 19, 17, 2, 1); }
  else if (mood === 'pleased') { X(bc, 11, 16, 4, 1); X(bc, 17, 16, 4, 1); }
  else { X(bc, 11, 17, 4, 1); X(bc, 17, 17, 4, 1); }
  // Eyes: a dark pupil with a 1px light catch.
  X('#f2ead7', 11, 19, 4, 2); X('#f2ead7', 17, 19, 4, 2);
  X('#1d1420', 12, 19, 2, 2); X('#1d1420', 18, 19, 2, 2); X('#ffffff', 13, 19, 1, 1); X('#ffffff', 19, 19, 1, 1);
  // Nose.
  X(skinD, 15, 21, 2, 3); X(adj(L.skin, -45), 15, 23, 2, 1);
  // Mouth.
  const lip = adj(L.skin, -60);
  X(lip, 14, 26, 4, 1);
  if (mood === 'pleased') { X(lip, 13, 25, 1, 1); X(lip, 18, 25, 1, 1); }
  if (mood === 'worried') { X(lip, 13, 27, 1, 1); X(lip, 18, 27, 1, 1); }
  // Beard below the mouth.
  if (L.beard) { X(L.hair, 10, 27, 12, 5); X(L.hair, 9, 24, 2, 4); X(L.hair, 21, 24, 2, 4); X(lip, 14, 26, 4, 1); }
  // Headwear at portrait scale.
  switch (L.hat) {
    case 'turban': X(hc, 7, 5, 18, 8); X(adj(hc, -25), 7, 9, 18, 1); X(adj(hc, -25), 7, 12, 18, 1); X(adj(hc, 20), 10, 6, 7, 2); break;
    case 'kavuk': X(adj(hc, -30), 11, 0, 10, 3); X(hc, 6, 2, 20, 11); X(adj(hc, -22), 6, 5, 20, 1); X(adj(hc, -22), 6, 8, 20, 1); X(adj(hc, -22), 6, 11, 20, 1); X(adj(hc, 18), 9, 3, 6, 1); break;
    case 'cap': X(hc, 9, 7, 14, 5); X(adj(hc, -25), 9, 11, 14, 1); break;
    case 'kufi': X(hc, 9, 8, 14, 4); X(adj(hc, -20), 9, 11, 14, 1); for (let x = 10; x < 22; x += 3) X(adj(hc, -35), x, 9, 1, 1); break;
    case 'conical': for (let r = 0; r < 11; r++) { const w = 4 + r * 1.7; X(r % 2 ? hc : adj(hc, -18), 16 - w / 2, r + 1, w, 1); } break;
    case 'scarf': X(hc, 8, 7, 16, 6); X(hc, 7, 12, 3, 20); X(adj(hc, -25), 7, 12, 1, 20); break;
    case 'bork': X(hc, 10, 0, 12, 12); X(adj(hc, -30), 10, 10, 12, 2); X('#c9a24d', 14, 2, 4, 3); X(adj(hc, -12), 22, 10, 4, 14); break;
    case 'mongol': X(adj(hc, -20), 5, 10, 22, 3); X(hc, 10, 4, 12, 7); X('#e8c46a', 15, 3, 2, 1); break;
    case 'headwrap': X(hc, 8, 6, 16, 7); X(hc, 6, 12, 3, 16); X(hc, 23, 12, 3, 16); X(adj(hc, -25), 8, 11, 16, 1); break;
    case 'hood': X(adj(L.robe, -20), 6, 6, 20, 1); X(L.robe, 6, 7, 3, 24); X(L.robe, 23, 7, 3, 24); break;
    default: break;
  }
  shadeRegions(g, 32, 48, KEEP, 14);
  outline(g, 32, 48, col);
  return c;
}

/** A portrait on its dark plate, scaled 2x with square pixels, as a data URL (64 x 96). */
function portraitURL(L: Look, mood: Mood): string {
  const [pc, pg] = mk(64, 96);
  pg.fillStyle = '#3a2f4a'; pg.fillRect(0, 0, 64, 96);
  pg.fillStyle = '#463a58'; pg.fillRect(0, 0, 64, 48);
  pg.imageSmoothingEnabled = false;
  pg.drawImage(portraitCanvas(L, mood), 0, 0, 32, 48, 0, 0, 64, 96);
  return pc.toDataURL();
}

export function registerChar(scene: Phaser.Scene, key: string, look: Look): void {
  if (scene.textures.exists(key)) return;
  const c = charSheet(look);
  const tex = scene.textures.addCanvas(key, c)!;
  for (let i = 0; i < 12; i++) tex.add(i, 0, (i % 3) * 24, Math.floor(i / 3) * 32, 24, 32);
  for (let d = 0; d < 4; d++) {
    tex.add(blinkFrame(d), 0, 72, d * 32, 24, 32);
    const [pa, pb] = passFrames(d);
    tex.add(pa, 0, 96, d * 32, 24, 32); tex.add(pb, 0, 120, d * 32, 24, 32);
  }
  DIRS.forEach((name, d) => {
    const ak = `${key}-${name}`, [pa, pb] = passFrames(d);
    if (!scene.anims.exists(ak)) scene.anims.create({ key: ak, frames: [d * 3 + 1, pa, d * 3 + 2, pb].map((frame) => ({ key, frame })), frameRate: 10, repeat: -1 });
  });
  portraits[key] = portraitURL(look, 'neutral');
  portraits[key + ':pleased'] = portraitURL(look, 'pleased');
  portraits[key + ':worried'] = portraitURL(look, 'worried');
}

/** The portrait for a mood, falling back to the neutral one. */
export const portraitOf = (key: string, mood?: Mood): string | undefined => (mood && portraits[key + ':' + mood]) || portraits[key];
