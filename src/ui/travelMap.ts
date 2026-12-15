// The travel map and the journey card. The map is pixel art drawn in code: a simplified
// Afro-Eurasia from the Black Sea to the Swahili coast, the three places and the routes
// between them. Each place is a focusable button with its name, cost and time.
import { ROUTES, PLACES, type LonLat, type Route, type RouteEvent } from '../data/travel';
import type { Journey } from '../systems/travel';
import { MAP } from '../gfx/palettes';
import { el } from './essay';
import { reducedMotion, type UI } from './ui';

// Map window: longitude 22–62° E, latitude 46° N – 12° S, 3 pixels a degree.
const LON0 = 22, LAT0 = 46, PX = 3;
export const MAP_W = 40 * PX, MAP_H = 58 * PX;
const toPx = ([lon, lat]: LonLat): [number, number] => [Math.round((lon - LON0) * PX), Math.round((LAT0 - lat) * PX)];

// Seas as simplified coastlines (lon, lat). Everything else is land.
const SEAS: LonLat[][] = [
  // Indian Ocean, Arabian Sea, Persian Gulf, Gulf of Aden and the Red Sea.
  [[62, -12], [62, 25.2], [59, 25.4], [57.3, 25.8], [56.6, 27], [54, 26.6], [52.5, 27.4], [50.8, 28.9], [50, 30], [48.6, 30], [48, 29.4], [48.8, 27.6],
    [50, 26.6], [50.5, 25.5], [51, 26.1], [51.6, 25.3], [51.6, 24.6], [53, 24.2], [54.6, 24.3], [55.6, 25.4], [56.1, 26.3], [56.4, 26.3], [56.3, 24.9],
    [57.2, 23.9], [58.6, 23.6], [59.8, 22.5], [58.6, 20.5], [57.8, 19], [56, 17.9], [55, 17], [52.2, 15.6], [49, 14.4], [46, 13.3], [45, 12.8], [43.6, 12.7],
    [42.6, 15.2], [42, 16.8], [40.5, 19.5], [39.1, 21.5], [38.4, 23.7], [36.6, 25.8], [35.2, 28], [34.9, 29.5], [34.3, 28], [32.6, 29.9], [32.6, 29.3],
    [33.5, 27.6], [34.3, 26], [35.5, 23.9], [36.9, 21.8], [37.3, 19], [38.6, 17.9], [39.7, 15.6], [41, 14.2], [42.4, 12.9], [43.3, 11.9], [44.5, 10.4],
    [46, 10.7], [48, 11.2], [50.5, 11.7], [51.3, 11.9], [51.1, 10.4], [50.5, 8.5], [48.9, 5.5], [47.3, 3], [45.3, 2], [43.5, 0.6], [42, -0.8], [40.5, -2.3],
    [39.7, -4], [39.2, -5.5], [38.9, -6.6], [39.3, -8], [39.6, -9.6], [40.1, -10.5], [40.5, -12]],
  // Eastern Mediterranean and the Aegean.
  [[22, 32.9], [25, 31.7], [29, 30.9], [30.5, 31.5], [32.3, 31.3], [34.3, 31.4], [35, 33], [35.9, 35.4], [36, 36.8], [34.6, 36.8], [32.5, 36.1], [30.5, 36.5],
    [28, 36.7], [27.3, 37], [27, 38.5], [26.5, 39.5], [26.2, 40.1], [26, 40.7], [24, 40.8], [23, 40.4], [22.8, 39.5], [23, 38.5], [23.2, 37.5], [22.5, 36.5], [22, 36.5]],
  // Sea of Marmara and the Bosphorus.
  [[26.2, 40.1], [26.7, 40.5], [27.6, 40.95], [28.9, 41.05], [28.95, 41.3], [29.25, 41.3], [29.1, 40.9], [28.7, 40.4], [27.5, 40.3], [26.6, 40]],
  // Black Sea.
  [[29, 41.2], [28.2, 41.6], [27.9, 42.7], [28.6, 44], [29.7, 45.3], [31, 46], [33.5, 46], [32.5, 45.4], [33.4, 44.5], [34.5, 44.5], [36.5, 45.2], [38.3, 44.6],
    [39.8, 43.6], [41.5, 42], [41.6, 41.5], [40.5, 41], [39.7, 40.95], [38.2, 40.95], [36.6, 41.3], [35.1, 42], [33.3, 42], [31.4, 41.2], [29.9, 41.1]],
  // Caspian Sea.
  [[47, 46], [49.5, 46], [51.5, 45.3], [53, 45], [52.6, 42.6], [53, 41], [54, 38], [53.9, 37.2], [51.8, 36.7], [50.3, 37.2], [49.1, 38.2], [49, 39.7],
    [49.5, 40.4], [48.6, 41.8], [47.6, 43], [47.5, 43.9], [46.8, 44.6]],
];

function inside(px: number, py: number, poly: [number, number][]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

let seaMask: Uint8Array | null = null;
/** 1 for sea, 0 for land, one entry a map pixel. Built once. */
export function sea(): Uint8Array {
  if (seaMask) return seaMask;
  const polys = SEAS.map((p) => p.map((ll) => toPx(ll)));
  seaMask = new Uint8Array(MAP_W * MAP_H);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++)
    seaMask[x + y * MAP_W] = polys.some((p) => inside(x + 0.5, y + 0.5, p)) ? 1 : 0;
  return seaMask;
}

/** A sparse, irregular texture speck (about 1 pixel in n). */
const speck = (x: number, y: number, n: number): boolean => (((x * 73856093) ^ (y * 19349663)) >>> 0) % n === 0;

const rgb = (hex: string): [number, number, number] => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

/** Straight pixel line (Bresenham), calling `put` for each pixel. */
function line([x0, y0]: [number, number], [x1, y1]: [number, number], put: (x: number, y: number, i: number) => void): void {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, i = 0;
  for (;;) {
    put(x0, y0, i++);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

/** Every pixel of a route in travel order, with the kind of leg it is on. */
export function routePixels(r: Route, from: string): { x: number; y: number; sea: boolean }[] {
  const out: { x: number; y: number; sea: boolean }[] = [];
  for (const leg of r.legs) for (let i = 1; i < leg.path.length; i++)
    line(toPx(leg.path[i - 1]), toPx(leg.path[i]), (x, y) => out.push({ x, y, sea: leg.kind === 'sea' }));
  return r.ends[0] === from ? out : out.reverse();
}

/**
 * Draws the map. Routes are dashed (land brown, sea pale); the `focus` route is solid. Places are
 * small diamonds: lit gold when visited, grey when not. `upto` draws a travel dot that far along.
 */
export function drawMap(c: HTMLCanvasElement, opts: { lit: Record<string, boolean>; focus?: Route; from?: string; upto?: number }): void {
  c.width = MAP_W; c.height = MAP_H;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(MAP_W, MAP_H), d = img.data, m = sea();
  const set = (x: number, y: number, hex: string) => {
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return;
    const [r, g, b] = rgb(hex), k = (x + y * MAP_W) * 4;
    d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
  };
  const isSea = (x: number, y: number) => x < 0 || y < 0 || x >= MAP_W || y >= MAP_H ? -1 : m[x + y * MAP_W];
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const s = isSea(x, y);
    const near = (v: number, r: number) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (isSea(x + dx, y + dy) === v) return true; return false; };
    if (s) set(x, y, near(0, 2) ? MAP.sea[2] : speck(x, y, 31) ? MAP.sea[2] : MAP.sea[1]);
    // Land: dark edge where it meets the sea, a light edge on the sunlit (upper-left) side.
    else if (near(1, 1)) set(x, y, isSea(x - 1, y) === 1 || isSea(x, y - 1) === 1 ? MAP.land[3] : MAP.land[0]);
    else set(x, y, speck(x, y, 19) ? MAP.land[1] : MAP.land[2]);
  }
  for (const r of ROUTES) {
    const on = r === opts.focus;
    for (const leg of r.legs) for (let i = 1; i < leg.path.length; i++)
      line(toPx(leg.path[i - 1]), toPx(leg.path[i]), (x, y, k) => { if (on || k % 3 !== 2) set(x, y, on ? MAP.accent : leg.kind === 'sea' ? MAP.seaRoute : MAP.landRoute); });
  }
  if (opts.focus && opts.from && opts.upto !== undefined) {
    const px = routePixels(opts.focus, opts.from), p = px[Math.max(0, Math.min(px.length - 1, Math.floor(opts.upto * (px.length - 1))))];
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(p.x + dx, p.y + dy, MAP.outline);
    set(p.x, p.y, MAP.seaRoute);
  }
  for (const [id, pl] of Object.entries(PLACES)) {
    const [x, y] = toPx(pl.at), col = opts.lit[id] ? MAP.accent : MAP.locked;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const r = Math.abs(dx) + Math.abs(dy);
      if (r <= 3) set(x + dx, y + dy, r === 3 ? MAP.outline : col);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export interface MapChoice { to: string; paid: boolean }
export interface PlaceInfo { id: string; town: string; lit: boolean; here: boolean; route?: Route; costText: string; why?: string; plan?: { hours: number; freeHours: number; canPay: boolean } }

/**
 * The map screen. `places` says, for each place, whether it is lit, the route and what a passage
 * costs. Picking a lit place offers a paid passage and a free one (working your passage).
 */
export function showTravelMap(ui: UI, guideTitle: string, places: PlaceInfo[], go: (c: MapChoice) => void): void {
  ui.card.innerHTML = ''; ui.card.className = 'travel';
  const here = places.find((p) => p.here)!;
  ui.card.append(el('h3', guideTitle), el('p', 'Pick a place on the map. Game time is simplified; each route also says how long the real journey took.', 'meta'));
  const wrap = el('div', undefined, 'tmap'), c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  wrap.append(c);
  const side = el('div', undefined, 'tside');
  side.setAttribute('aria-live', 'polite');
  const lit = Object.fromEntries(places.map((p) => [p.id, p.lit]));
  const show = (p: PlaceInfo) => {
    drawMap(c, { lit, focus: p.route, from: here.id });
    side.innerHTML = '';
    side.append(el('h4', p.here ? `${p.town} (you are here)` : p.town));
    if (p.here) { side.append(el('p', 'Choose another place.', 'meta')); return; }
    if (p.route) side.append(el('p', p.route.name), el('p', `Real journey: ${p.route.realTime}`, 'small'));
    if (p.route) { const a = el('a', `Source: ${p.route.source.cite}`, 'small'); a.href = p.route.source.url; a.target = '_blank'; a.rel = 'noopener'; side.append(a); }
    if (!p.plan) { side.append(el('p', p.why ?? '', 'meta')); return; }
    const pay = ui.button(`Pay for a passage: ${p.costText}, about ${p.plan.hours} game hours`, () => go({ to: p.id, paid: true }), 'opt');
    pay.disabled = !p.plan.canPay;
    const work = ui.button(`Work your passage: free, about ${p.plan.freeHours} game hours`, () => go({ to: p.id, paid: false }), 'opt');
    side.append(pay);
    if (!p.plan.canPay) side.append(el('div', 'Not enough money for a passage.', 'meta small'));
    side.append(work);
  };
  for (const p of places) {
    const [x, y] = toPx(PLACES[p.id].at);
    const b = ui.button(p.town, () => { show(p); (side.querySelector('button:not([disabled])') as HTMLElement | null)?.focus({ preventScroll: true }); }, 'tplace' + (p.lit ? ' lit' : ' locked') + (p.here ? ' here' : ''));
    b.style.left = `${(x / MAP_W) * 100}%`; b.style.top = `${(y / MAP_H) * 100}%`;
    b.setAttribute('aria-label', p.here ? `${p.town}, you are here` : p.plan ? `${p.town}: ${p.costText} or work your passage, about ${p.plan.hours} game hours` : `${p.town}, locked. ${p.why ?? ''}`);
    if (p.here) b.setAttribute('aria-current', 'location');
    b.addEventListener('focus', () => show(p));
    b.addEventListener('mouseenter', () => show(p));
    wrap.append(b);
  }
  const row = el('div', undefined, 'trow');
  row.append(wrap, side);
  ui.card.append(row, ui.button('Close', () => ui.close(), 'ghost'));
  show(places.find((p) => !p.here && p.lit) ?? here);
  ui.open('Travel map'); ui.onKeys(['Escape'], () => ui.close());
  (wrap.querySelector('.tplace.lit:not(.here)') as HTMLElement | null ?? wrap.querySelector('.tplace') as HTMLElement).focus({ preventScroll: true });
}

/** How long the travel card plays, in ms (skippable; instant under Reduce motion). */
export const CARD_MS = 3800;

/**
 * The journey card: the route drawn across the map, the guide's line and the day passing. Any key
 * or a tap skips it. Then, if the route offers an event, its one choice beside "Keep going".
 */
export function playJourneyCard(ui: UI, j: Journey, lit: Record<string, boolean>, clockText: (min: number) => string, done: (accepted: RouteEvent | null) => void): void {
  ui.card.innerHTML = ''; ui.card.className = 'travel';
  const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
  const wrap = el('div', undefined, 'tmap'); wrap.append(c);
  const clock = el('p', '', 'meta'), skip = el('p', 'Press any key or tap to skip.', 'meta small');
  ui.card.append(el('h3', `To ${PLACES[j.to].town}`), wrap, el('p', `"${j.route.guide}"`), clock, skip);
  ui.open(`Travelling to ${PLACES[j.to].town}`);
  const start = performance.now(), from = (j.clock - j.hours * 60 + 1440 * 2) % 1440;
  let raf = 0, over = false;
  const frame = (t: number) => {
    // rAF's timestamp can be a little earlier than `start`, so clamp at 0.
    const k = reducedMotion() ? 1 : Math.max(0, Math.min(1, (t - start) / CARD_MS));
    drawMap(c, { lit, focus: j.route, from: j.from, upto: k });
    clock.textContent = `${clockText(Math.round(from + k * j.hours * 60) % 1440)}. ${j.paid ? '' : 'Working your passage. '}Game time is simplified.`;
    if (k >= 1) end(); else raf = requestAnimationFrame(frame);
  };
  const end = () => {
    if (over) return; over = true;
    cancelAnimationFrame(raf);
    drawMap(c, { lit, focus: j.route, from: j.from, upto: 1 });
    clock.textContent = `${clockText(j.clock)}. ${j.paid ? '' : 'Working your passage. '}Game time is simplified.`;
    skip.remove(); wrap.onclick = null;
    if (!j.event) { done(null); return; }
    const ev = j.event;
    ui.card.append(el('p', ev.text));
    const yes = ui.button(ev.choice, () => done(ev), 'opt'), no = ui.button('Keep going', () => done(null), 'opt');
    ui.card.append(yes, no);
    ui.onKeys(['Escape'], () => done(null));
    yes.focus({ preventScroll: true });
  };
  ui.onKeys(['Escape', 'Enter', ' ', 'e', 'E', 'ArrowRight'], end);
  wrap.onclick = end;
  raf = requestAnimationFrame(frame);
}
