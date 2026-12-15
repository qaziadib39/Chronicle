// One palette per place (vault: 06 Art, "Art Direction - Reference Study"). Each material has a
// 4-shade ramp, hue-shifted: darker steps lean toward blue-purple, lighter steps toward yellow.
// One accent hue per place is kept for the player, quest markers and things you can use.
// Pure (no canvas, no Phaser) so it can be tested. One source per theme:
// - Crossroads: Ilkhanid tiles with turquoise and cobalt blue (Carboni and Adamjee, "Takht-i Sulaiman and
//   Tilework in the Ilkhanid Period", The Met, 2003, https://www.metmuseum.org/essays/takht-i-sulayman-and-tile-work-in-the-ilkhanid-period).
// - Port: Kilwa's Great Mosque built of local coral (UNESCO Silk Roads, https://es.unesco.org/silkroad/node/11106).
// - Istanbul: Iznik tile c. 1578 in white, blue, green and red (The Met, 02.5.91,
//   https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-five/chapter-two/featured-works-of-art/image-26).

export type Place = 'crossroads' | 'port' | 'bazaar';
/** `wood` (v0.10) is for timber props: posts, stalls, boats, barrels. */
/** `leaf` (v0.12) is a lighter, yellower green for sunlit leaves, so tree highlights stay green (bug v0.11-c). */
export type Material = 'tile' | 'deep' | 'warm' | 'ground' | 'stone' | 'plant' | 'wood' | 'leaf';

export interface Palette {
  /** Darkest colour: outlines and bar frames (never pure black). */
  outline: string;
  accent: string;
  /** Four shades per material, darkest first. */
  ramps: Record<Material, [string, string, string, string]>;
}

export const hex2hsv = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let hue = 0;
  if (d) hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [((hue * 60) + 360) % 360, max ? d / max : 0, max];
};
const hsv2hex = (h: number, s: number, v: number): string => {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map((k) => Math.round((k + m) * 255).toString(16).padStart(2, '0')).join('');
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Shortest turn from hue a toward hue b, at most `deg` degrees. */
const toward = (a: number, b: number, deg: number): number => {
  const diff = ((b - a + 540) % 360) - 180;
  return (a + Math.sign(diff) * Math.min(Math.abs(diff), deg) + 360) % 360;
};

/**
 * A 4-step ramp from one base colour (the base is step 2 of 4): each darker step turns the hue up to
 * 14° toward blue-purple (250°), each lighter step toward yellow (55°), and value moves 15% a step.
 * `minLum` (v0.11): the darker steps are lifted until they are at least this light (the -1 step a
 * little more), so a dark base (Istanbul's cypress green, a deep blue, the wood) no longer ramps down
 * to black, darker than the place's outline.
 */
export function ramp(base: string, minLum = 0): [string, string, string, string] {
  const [h, s, v] = hex2hsv(base);
  const step = (t: number, floor: number) => {
    const hue = t < 0 ? toward(h, 250, -t * 14) : toward(h, 55, t * 14), sat = clamp(s + (t < 0 ? 0.06 : -0.08) * Math.abs(t));
    let val = clamp(v + t * 0.15), c = hsv2hex(hue, sat, val);
    while (luminance(c) < floor && val < 1) { val = clamp(val + 0.01); c = hsv2hex(hue, sat, val); }
    return c;
  };
  const m1 = step(-1, minLum * 1.5);
  return [step(-2, Math.min(minLum, luminance(m1) * 0.8)), m1, base, step(1, 0)];
}

/** Dark steps stop a little above the outline's value, so the outline stays the darkest colour in a place. */
const P = (outline: string, accent: string, m: Record<Material, string>): Palette =>
  ({ outline, accent, ramps: Object.fromEntries(Object.entries(m).map(([k, c]) => [k, ramp(c, luminance(outline) * 1.15)])) as Palette['ramps'] });

export const PALETTES: Record<Place, Palette> = {
  // Turquoise and cobalt glazed tile, sun-baked brick, dusty road (Tabriz, 1290s).
  crossroads: P('#24171f', '#f2c14e', { tile: '#2a9d9a', deep: '#1f3f8a', warm: '#c98a4b', ground: '#e8d3a3', stone: '#a8957a', plant: '#6f7f3a', wood: '#7a5030', leaf: '#6f9a42' }),
  // White coral stone, sea teal, mangrove green, sunset (Kilwa, c. 1450).
  port: P('#1b1f26', '#f6d55c', { tile: '#1f8a8c', deep: '#1f4f6a', warm: '#d9734a', ground: '#e3d2a8', stone: '#efe6d2', plant: '#3f6b3a', wood: '#6b4426', leaf: '#4f9446' }),
  // Lead-grey domes, blue and red tile, cypress (Istanbul, c. 1590).
  bazaar: P('#1d1a24', '#e8b64a', { tile: '#2c5fa8', deep: '#7d8794', warm: '#c2372f', ground: '#c9b99a', stone: '#d8cdb8', plant: '#2f4a35', wood: '#5a3a24', leaf: '#5a8a42' }),
};

export const paletteFor = (region: string): Palette => PALETTES[(region in PALETTES ? region : 'crossroads') as Place];

/** Relative luminance (0..1), for contrast checks. */
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = (k: number) => { const c = k / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * ch(n >> 16) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
}

/** The travel map: sea, land and route colours (period map colours: sea green-blue, parchment land). */
export const MAP = {
  sea: ramp('#2f6f86'), land: ramp('#d9c08c'), outline: '#24171f',
  landRoute: '#8a3f22', seaRoute: '#f4efe0', accent: '#f2c14e', locked: '#8b8794', plate: '#2b2236',
};

const mixHex = (a: string, b: string, t: number): string => {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return '#' + [f(16), f(8), f(0)].map((n) => n.toString(16).padStart(2, '0')).join('');
};

/**
 * The colour grade over the world at a time of day (v0.9: drawn from the place's own palette). Dawn
 * and dusk lean toward the lightest step of the place's warm ramp, night toward the lightest step of
 * its deep ramp (blue-purple, from the hue shift), so each place keeps its own colours at every hour.
 */
export function gradeFor(region: string, hour: number, dark: number, base: string, interior = false): string {
  const pal = paletteFor(region);
  const warm = interior ? 0 : hour >= 5 && hour < 8 ? 1 - Math.abs(hour - 6.5) / 1.5 : hour >= 16 && hour < 20 ? 1 - Math.abs(hour - 18) / 2 : 0;
  let col = mixHex(base, pal.ramps.warm[3], Math.max(0, warm) * 0.6);
  if (dark > 0) col = mixHex(col, mixHex(pal.ramps.deep[3], '#7080c0', 0.5), dark * 0.55);
  return col;
}

// ---------- Props on the place palettes (v0.10)
// Props are drawn by their own code, then every pixel is moved to the nearest colour in the place's
// palette (all ramps, the outline and the accent), measured in CIELAB so light and dark stay light
// and dark. Shapes and shading structure are kept; only the colours become the place's own.

type Lab = [number, number, number];
const lin = (c: number) => { const k = c / 255; return k <= 0.04045 ? k / 12.92 : ((k + 0.055) / 1.055) ** 2.4; };
export function rgb2lab(r: number, g: number, b: number): Lab {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const rgbOf = (hex: string): [number, number, number] => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

/** Every colour a prop may use in a place: all ramp shades, the outline and the accent. Shades darker
 * than the outline (a dark base can ramp down to black) are left out, so props never turn pure black. */
export const propSwatch = (place: Place): string[] => {
  const p = PALETTES[place], floor = luminance(p.outline);
  return [...new Set([p.outline, p.accent, ...Object.values(p.ramps).flat().filter((c) => luminance(c) >= floor)])];
};

const swatchLab: Partial<Record<Place, { hex: string; rgb: [number, number, number]; lab: Lab }[]>> = {};
/** The palette colour nearest to (r, g, b) in a place, as [r, g, b]. */
export function nearestInPalette(place: Place, r: number, g: number, b: number): [number, number, number] {
  const sw = (swatchLab[place] ??= propSwatch(place).map((hex) => { const rgb = rgbOf(hex); return { hex, rgb, lab: rgb2lab(...rgb) }; }));
  const [L, A, B] = rgb2lab(r, g, b);
  let best = sw[0], bd = Infinity;
  // Lightness counts double, so neighbouring shades of one prop stay apart and its shading survives.
  for (const s of sw) { const d = 4 * (s.lab[0] - L) ** 2 + (s.lab[1] - A) ** 2 + (s.lab[2] - B) ** 2; if (d < bd) { bd = d; best = s; } }
  return best.rgb;
}
