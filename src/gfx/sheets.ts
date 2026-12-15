// Character sheets for the developer readability tools (vault 06 Art): every character of a place at
// 1x and 4x, as a black silhouette, in greyscale and with each portrait expression, plus a list of
// characters whose silhouettes look alike. Canvas only (no Phaser).
import { mk } from './paint';
import { charSheet, portraitCanvas, MOODS, type Look } from './chars';
import { greyPixels, mask, alikePairs } from './readability';
import { PROPS, propCanvas } from './art';
import type { Place } from './palettes';

export interface Person { name: string; look: Look; /** A named character (quests, dialogue): must not look like anyone else named. */ named?: boolean }

/** The front (down) and side (left) standing frames, each 24 x 32. */
function frames(look: Look): HTMLCanvasElement[] {
  const sheet = charSheet(look);
  return [0, 1].map((d) => { const [c, g] = mk(24, 32); g.drawImage(sheet, 0, d * 32, 24, 32, 0, 0, 24, 32); return c; });
}

/** Named characters (by name pairs) that look alike filled black, front or side. The background
 * crowd may share shapes with each other; named people must each be recognisable. */
export function alikeIn(people: Person[]): [string, string, number][] {
  return alikePairs(people.filter((p) => p.named).map((p) => ({ name: p.name, masks: frames(p.look).map((c) => mask(c.getContext('2d')!.getImageData(0, 0, 24, 32).data)) })));
}

/** One row per character: 1x, 4x, silhouette 4x, greyscale 4x, three portraits 2x. */
export function characterSheet(people: Person[]): HTMLCanvasElement {
  const rowH = 140, w = 24 + 8 + 96 + 8 + 96 + 8 + 96 + 8 + 3 * 72 + 200;
  const [c, g] = mk(w, rowH * people.length + 20);
  g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingEnabled = false;
  people.forEach((p, i) => {
    const y = 10 + i * rowH, [front] = frames(p.look);
    let x = 8;
    g.drawImage(front, x, y + 100); x += 32;
    g.drawImage(front, 0, 0, 24, 32, x, y, 96, 128); x += 104;
    // Silhouette: every solid pixel black.
    const [s, sg] = mk(24, 32); const sd = front.getContext('2d')!.getImageData(0, 0, 24, 32);
    for (let k = 0; k < sd.data.length; k += 4) if (sd.data[k + 3] > 100) { sd.data[k] = sd.data[k + 1] = sd.data[k + 2] = 0; sd.data[k + 3] = 255; }
    sg.putImageData(sd, 0, 0); g.drawImage(s, 0, 0, 24, 32, x, y, 96, 128); x += 104;
    const [gr, gg] = mk(24, 32); const gd = front.getContext('2d')!.getImageData(0, 0, 24, 32); greyPixels(gd.data);
    gg.putImageData(gd, 0, 0); g.drawImage(gr, 0, 0, 24, 32, x, y, 96, 128); x += 104;
    for (const mood of MOODS) { g.fillStyle = '#3a2f4a'; g.fillRect(x, y, 64, 96); g.drawImage(portraitCanvas(p.look, mood), 0, 0, 32, 48, x, y, 64, 96); x += 72; }
    g.fillStyle = '#2a1a10'; g.font = '14px serif'; g.fillText(p.name, x + 4, y + 20);
  });
  return c;
}

/** Props of a place (v0.10): each one as drawn before (own colours), on the place palette, in greyscale and as a silhouette. */
export function propSheet(place: Place, keys: string[] = Object.keys(PROPS)): HTMLCanvasElement {
  const cell = 270, rowH = 190, cols = 4;
  const [c, g] = mk(cell * cols + 160, rowH * keys.length + 30);
  g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
  g.fillStyle = '#2a1a10'; g.font = '14px serif';
  ['before', `on the ${place} palette`, 'greyscale', 'silhouette'].forEach((t, i) => g.fillText(t, 160 + i * cell, 18));
  keys.forEach((k, j) => {
    const p = PROPS[k], y = 26 + j * rowH;
    const [b, bg] = mk(p.w, p.h); p.draw(bg);
    const after = propCanvas(k, place);
    const grey = (src: HTMLCanvasElement) => { const [o, og] = mk(p.w, p.h); og.drawImage(src, 0, 0); const d = og.getImageData(0, 0, p.w, p.h); greyPixels(d.data); og.putImageData(d, 0, 0); return o; };
    const sil = (src: HTMLCanvasElement) => { const [o, og] = mk(p.w, p.h); og.drawImage(src, 0, 0); const d = og.getImageData(0, 0, p.w, p.h); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] > 100) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; d.data[i + 3] = 255; } og.putImageData(d, 0, 0); return o; };
    const s = Math.min(1, (rowH - 10) / p.h, (cell - 10) / p.w) * (p.h < 60 ? 2 : 1);
    [b, after, grey(after), sil(after)].forEach((cv, i) => g.drawImage(cv, 160 + i * cell, y, p.w * s, p.h * s));
    g.fillStyle = '#2a1a10'; g.fillText(k + (p.keep ? ' (kept)' : ''), 8, y + 20);
  });
  return c;
}
