// Canvas drawing helpers shared by every procedural texture.
export type G = CanvasRenderingContext2D;
import { ramp } from './palettes';

export const rng = (seed: number) => {
  let s = (seed >>> 0) || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
};
export const mk = (w: number, h: number): [HTMLCanvasElement, G] => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; return [c, g];
};
export const R = (g: G, c: string, x: number, y: number, w: number, h: number): void => {
  g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(0, Math.round(w)), Math.max(0, Math.round(h)));
};
export const O = (g: G, c: string, cx: number, cy: number, rx: number, ry: number): void => {
  g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill();
};
export const adj = (c: string, d: number): string => {
  const n = parseInt(c.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, v + d));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
export const shade = (g: G, cx: number, cy: number, rx: number, ry: number) => O(g, 'rgba(0,0,0,.28)', cx, cy, rx, ry);

/** Dark 1px outline around opaque pixels (gives the sprites a crisp pixel-art look). */
export function outline(g: G, w: number, h: number, col = '#24171f'): void {
  const d = g.getImageData(0, 0, w, h), src = d.data, out = new Uint8ClampedArray(src);
  const rgb = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (src[i + 3] > 40) continue;
    const hit = dirs.some(([dx, dy]) => {
      const xx = x + dx, yy = y + dy;
      return xx >= 0 && yy >= 0 && xx < w && yy < h && src[(yy * w + xx) * 4 + 3] > 200;
    });
    if (hit) { out[i] = rgb[0]; out[i + 1] = rgb[1]; out[i + 2] = rgb[2]; out[i + 3] = 255; }
  }
  g.putImageData(new ImageData(out, w, h), 0, 0);
}


const rampCache = new Map<number, number[]>();
const toHex = (n: number) => '#' + n.toString(16).padStart(6, '0');
/** The 4-shade hue-shifted ramp of a colour, as packed RGB numbers (darkest first). */
function rampOf(c: number): number[] {
  let r = rampCache.get(c);
  if (!r) { r = ramp(toHex(c)).map((h) => parseInt(h.slice(1), 16)); rampCache.set(c, r); }
  return r;
}

/**
 * The house style's lighting pass (vault 06 Art, v0.9): every flat colour region gets a lit edge
 * on its upper-left side and a shadow edge on its lower-right side, using that colour's own
 * hue-shifted ramp (lighter steps lean yellow, darker lean blue-purple). Light comes from the upper
 * left. Regions 1px thick stay flat, and `keep` colours (eyes, catch-lights) are never changed.
 */
export function shadeRegions(g: G, w: number, h: number, keep: string[] = [], minArea = 0): void {
  const d = g.getImageData(0, 0, w, h), p = d.data, out = new Uint8ClampedArray(p);
  const kept = new Set(keep.map((k) => parseInt(k.slice(1), 16)));
  const at = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return -1;
    const i = (y * w + x) * 4;
    return p[i + 3] < 200 ? -1 : (p[i] << 16) | (p[i + 1] << 8) | p[i + 2];
  };
  // Small details (colours covering less than minArea pixels: eyes, brows, buttons) stay flat and
  // do not cast edges on what is around them, so faces don't get rings.
  const count = new Map<number, number>();
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] >= 200) { const c = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2]; count.set(c, (count.get(c) ?? 0) + 1); }
  for (const [c, n] of count) if (n < minArea) kept.add(c);
  // A neighbour is an edge if it is empty or a different material: not a detail and not a shade
  // from this colour's own ramp (painted folds).
  const edge = (c: number, n: number) => n !== c && (n < 0 || (!kept.has(n) && !rampOf(c).includes(n)));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y);
    if (c < 0 || kept.has(c)) continue;
    const L = edge(c, at(x - 1, y)), U = edge(c, at(x, y - 1)), Rt = edge(c, at(x + 1, y)), D = edge(c, at(x, y + 1));
    let s = 2;
    if ((L && !Rt) || (U && !D)) s = 3;
    if ((Rt && !L) || (D && !U)) s = 1;
    if (s === 2) continue;
    const v = rampOf(c)[s], i = (y * w + x) * 4;
    out[i] = v >> 16; out[i + 1] = (v >> 8) & 255; out[i + 2] = v & 255;
  }
  g.putImageData(new ImageData(out, w, h), 0, 0);
}

/** Moves every visible pixel to the nearest colour of the place's palette (v0.10, props); alpha is kept. */
export function remapToPalette(g: G, w: number, h: number, near: (r: number, gg: number, b: number) => [number, number, number]): void {
  const img = g.getImageData(0, 0, w, h), d = img.data, memo = new Map<number, [number, number, number]>();
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let c = memo.get(key);
    if (!c) { c = near(d[i], d[i + 1], d[i + 2]); memo.set(key, c); }
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  g.putImageData(img, 0, 0);
}

/** Runs a drawing with some fill colours swapped (animal coats, v0.12). Keys are lower-case #rrggbb. */
export function withColours(g: G, swap: Record<string, string>, draw: () => void): void {
  const proto = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle')!;
  Object.defineProperty(g, 'fillStyle', {
    configurable: true,
    get: () => proto.get!.call(g),
    set: (v: string | CanvasGradient | CanvasPattern) => proto.set!.call(g, typeof v === 'string' ? swap[v.toLowerCase()] ?? v : v),
  });
  try { draw(); } finally { delete (g as unknown as Record<string, unknown>).fillStyle; }
}

/**
 * A crown of leaf clumps (v0.11, from the greenery study): each clump dark underneath, mid in the
 * middle and lit on its top-left, with small leaf tufts round the edge so it reads as leaves, not a ball.
 */
export function foliage(g: G, leaf: string, blobs: number[][], squash = 0.92): void {
  const dark = adj(leaf, -36), lite = adj(leaf, 28), r0 = rng(blobs.length * 7 + Math.round(blobs[0][2]));
  blobs.forEach(([x, y, r]) => O(g, dark, x + 2, y + 4, r, r * squash));
  blobs.forEach(([x, y, r]) => O(g, leaf, x, y, r, r * squash));
  blobs.forEach(([x, y, r]) => {
    for (let k = 0; k < Math.round(r * 1.1); k++) {
      const a = r0() * Math.PI * 2, px = x + Math.cos(a) * (r + 0.5), py = y + Math.sin(a) * r * squash;
      R(g, Math.sin(a) > 0.3 ? dark : leaf, px - 1, py - 1, 2, 2);
    }
  });
  blobs.forEach(([x, y, r]) => O(g, lite, x - r * 0.3, y - r * 0.38, r * 0.5, r * 0.38));
  blobs.forEach(([x, y, r]) => { for (let k = 0; k < r / 3; k++) R(g, adj(lite, 18), x - r * 0.5 + r0() * r * 0.6, y - r * 0.6 + r0() * r * 0.4, 1, 1); });
}
