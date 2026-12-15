// Camels, sheep and dogs, redrawn for v0.9 from the principles in the vault note "Animals - Reference
// Study (Camels, Sheep, Dogs)" (never from the reference images themselves): silhouette first, three
// shades with darker far legs, a dark warm-brown outline, a load that makes a camel a caravan camel,
// a heavy tail on the sheep (fat-tailed sheep, #needs-review), pointed ears and a curled tail on the
// dog, a 4-frame walk with legs in pairs, and idle poses (sheep graze; dogs sit and sleep).
import { R, shadeRegions, outline, type G } from './paint';

export const ANIMAL_OUTLINE = '#3a2414';

/**
 * Legs in pairs for a 4-frame walk: frame 0 and 2 are contact poses (pairs apart, mirrored), 1 and 3
 * passing poses (legs under the body, one pair lifted 1px). xs = [near front, far front, near back, far back].
 */
export function legs4(g: G, xs: [number, number, number, number], y: number, h: number, near: string, far: string, f: number): void {
  const off = f === 0 ? [1, -1, -1, 1] : f === 2 ? [-1, 1, 1, -1] : [0, 0, 0, 0];
  const lift = f === 1 ? [1, 0, 0, 1] : f === 3 ? [0, 1, 1, 0] : [0, 0, 0, 0];
  [1, 3, 0, 2].forEach((i) => R(g, i % 2 ? far : near, xs[i] + off[i], y, 1, h - lift[i]));
}

export const finish = (g: G): void => { const { width: w, height: h } = g.canvas; shadeRegions(g, w, h, ['#1d1420'], 3); outline(g, w, h, ANIMAL_OUTLINE); };

export type SheepPose = 0 | 1 | 2 | 3 | 'graze';
/** A fat-tailed sheep, 18 x 13, facing right. */
export function drawSheep(g: G, pose: SheepPose): void {
  const wool = '#efe8d6', fleck = '#d6cdb6', head = '#4a3a34', leg = '#3a2c28', farLeg = '#2a201c';
  legs4(g, [12, 11, 4, 3], 9, 4, leg, farLeg, typeof pose === 'number' ? pose : 1);
  R(g, wool, 3, 3, 10, 6); R(g, wool, 2, 4, 12, 4); R(g, wool, 4, 2, 7, 1);
  R(g, '#e3dac4', 0, 5, 3, 4); // the heavy tail
  [[5, 4], [8, 6], [10, 3], [4, 7]].forEach(([x, y]) => R(g, fleck, x, y, 1, 1));
  if (pose === 'graze') { R(g, head, 13, 6, 3, 4); R(g, head, 15, 8, 2, 2); R(g, '#1d1420', 14, 7, 1, 1); }
  else { R(g, head, 13, 2, 3, 4); R(g, head, 15, 3, 2, 2); R(g, head, 12, 2, 1, 1); R(g, '#1d1420', 14, 3, 1, 1); }
  finish(g);
}

export type DogPose = 0 | 1 | 2 | 3 | 'sit' | 'sleep';
/** A street or herding dog, 17 x 13, facing right: pointed ears, curled tail. */
export function drawDog(g: G, pose: DogPose): void {
  const coat = '#a07a4a', dark = '#6e4e2c', far = '#5a3e22';
  if (pose === 'sleep') {
    // v0.12: curled up nose to tail (the old pose read as a loaf): a round back, the head tucked
    // in at the front with one ear up, the tail wrapped along the bottom, eyes shut.
    R(g, coat, 4, 6, 8, 5); R(g, coat, 3, 7, 10, 3); R(g, coat, 5, 5, 6, 1); R(g, far, 4, 10, 8, 1); // round back, shadowed belly
    R(g, coat, 11, 7, 4, 3); R(g, coat, 12, 6, 2, 1); R(g, dark, 12, 5, 1, 1); R(g, dark, 14, 9, 1, 1); // tucked head, ear, nose
    R(g, dark, 12, 8, 2, 1); // closed eye
    R(g, dark, 3, 10, 2, 1); R(g, dark, 5, 11, 6, 1); R(g, dark, 11, 10, 1, 1); // tail wrapped round the front
  } else if (pose === 'sit') {
    R(g, coat, 6, 4, 5, 8); R(g, coat, 5, 9, 7, 3); R(g, coat, 9, 1, 4, 4); R(g, coat, 13, 3, 2, 1);
    R(g, dark, 10, 0, 1, 1); R(g, dark, 12, 0, 1, 1); R(g, dark, 3, 10, 3, 1); R(g, far, 10, 8, 1, 4); R(g, coat, 11, 8, 1, 4); R(g, '#1d1420', 11, 2, 1, 1);
  } else {
    legs4(g, [12, 11, 5, 4], 8, 4, dark, far, pose);
    R(g, coat, 3, 5, 10, 3); R(g, coat, 4, 4, 8, 1);
    R(g, coat, 11, 2, 4, 4); R(g, coat, 15, 4, 2, 1); R(g, dark, 11, 1, 1, 1); R(g, dark, 13, 1, 1, 1); R(g, '#1d1420', 13, 3, 1, 1);
    R(g, coat, 2, 3, 1, 2); R(g, coat, 1, 2, 2, 1); R(g, dark, 2, 1, 1, 1); // the curled tail
  }
  finish(g);
}

/**
 * A caravan camel prop, 72 x 52, facing right: one hump (v0.11: most caravan camels in Iran were
 * dromedaries or one-humped hybrids; Bulliet, Encyclopaedia Iranica, "Camel ii", 1990; Potts 2005),
 * a striped saddle cloth of our own design over and behind the hump, saddlebags and a rope lead.
 * Variant 'rest' lowers the head to graze; 'chew' and 'look' are small idle changes for a tethered
 * camel (v0.12: jaw down a pixel, head turned up and back); 0-3 are a 4-frame walk for caravan camels.
 */
export type CamelPose = 'stand' | 'rest' | 'chew' | 'look' | 0 | 1 | 2 | 3;
export const CAMEL_POSES: CamelPose[] = ['stand', 'rest', 'chew', 'look', 0, 1, 2, 3];

export function drawCamel(g: G, cloth: string, variant: CamelPose): void {
  const body = '#c08a50', far = '#7a5230', hoof = '#4a3020';
  // Walk: legs move in diagonal pairs (near front with far back), 2 px each way; passing frames lift a pair.
  const f = typeof variant === 'number' ? variant : -1;
  const sw = f === 0 ? 2 : f === 2 ? -2 : 0;
  const lift = (i: number) => (f === 1 && i % 2 === 0) || (f === 3 && i % 2 === 1) ? 2 : 0;
  const bob = f === 1 || f === 3 ? 1 : 0;
  // Far legs first (darker), then the near ones, each with a knobbly knee.
  ([[27, far, -sw], [51, far, sw], [22, body, sw], [46, body, -sw]] as [number, string, number][]).forEach(([x0, c, dx], i) => {
    const x = x0 + dx, l = lift(i);
    // v0.12: long thin legs (2 px) with a knobbly knee, broad soft feet (vault camel study).
    R(g, c, x, 30, 3, 6); R(g, c, x + 1 - (i % 2), 36, 2, 12 - l); R(g, c, x - 1, 37 - l, 4, 2); R(g, hoof, x - 1, 47 - l, 5, 2);
  });
  const B = (x: number, y: number, w: number, h: number) => R(g, body, x, y + bob, w, h);
  B(17, 22, 38, 10); B(15, 24, 42, 6); B(20, 31, 32, 2);
  B(27, 14, 16, 9); B(30, 11, 10, 3); B(32, 10, 6, 1); // the single hump
  B(13, 24, 2, 8); // tail
  // Saddle cloth over the hump: our own two-colour stripes, and a bag hanging on each side.
  R(g, cloth, 24, 17 + bob, 8, 13); for (let y = 19; y < 30; y += 4) R(g, '#f1e3bd', 24, y + bob, 8, 1);
  R(g, '#a8844e', 19, 25 + bob, 9, 8); R(g, '#8a6a3a', 19, 25 + bob, 9, 1); R(g, '#a8844e', 44, 25 + bob, 9, 8); R(g, '#8a6a3a', 44, 25 + bob, 9, 1);
  if (variant === 'rest') {
    R(g, body, 54, 23, 5, 7); R(g, body, 57, 28, 5, 7); R(g, body, 60, 33, 4, 6); R(g, body, 61, 38, 9, 5); R(g, '#9a6a3a', 68, 40, 3, 3); R(g, '#1d1420', 65, 39, 1, 1);
  } else if (variant === 'look') {
    // Head up and turned a little toward the viewer: shorter muzzle, both ears.
    R(g, body, 54, 21, 5, 7); R(g, body, 56, 15, 5, 7); R(g, body, 57, 9, 4, 7); R(g, body, 57, 5, 8, 5); R(g, '#9a6a3a', 63, 7, 3, 3); R(g, body, 57, 3, 2, 2); R(g, body, 61, 3, 2, 2); R(g, '#1d1420', 60, 6, 1, 1);
    for (let i = 0; i < 9; i++) R(g, '#d9c08a', 65 - (i > 5 ? 1 : 0), 10 + i * 2, 1, 2);
  } else {
    const jaw = variant === 'chew' ? 1 : 0, y = bob;
    R(g, body, 54, 21 + y, 5, 7); R(g, body, 56, 16 + y, 5, 7); R(g, body, 58, 11 + y, 4, 7); R(g, body, 59, 7 + y, 10, 5); R(g, '#9a6a3a', 67, 9 + y + jaw, 3, 3); R(g, body, 60, 5 + y, 2, 2); R(g, '#1d1420', 64, 8 + y, 1, 1);
    if (jaw) R(g, body, 64, 12 + y, 4, 1); // the lower lip working
    // The rope lead hangs from the muzzle (a caravan camel's swings with the step).
    for (let i = 0; i < 9; i++) R(g, '#d9c08a', 69 - (i > 5 ? 1 : 0) + (f >= 0 && i > 4 ? (f % 2 ? 1 : -1) : 0), 12 + y + i * 2, 1, 2);
  }
  finish(g);
  // A soft pixel shadow under the feet, drawn behind the camel.
  g.globalCompositeOperation = 'destination-over';
  R(g, 'rgba(0,0,0,.25)', 16, 48, 42, 3); R(g, 'rgba(0,0,0,.25)', 20, 51, 34, 1);
  g.globalCompositeOperation = 'source-over';
}
