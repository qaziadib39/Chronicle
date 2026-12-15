// The page background behind the game frame: the dry plateau for the crossroads, the coast for
// the port, the city skyline for Istanbul, tinted for the time of day. Drawn in code (SVG).
// Stars twinkle and the caravan walks only when motion is allowed (CSS turns both off otherwise).
import type { TimePart } from '../data/types';

export type Scenery = 'crossroads' | 'port' | 'bazaar';

const SKY: Record<TimePart, [string, string, string]> = {
  morning: ['#7fb0d8', '#f2c9a0', '#f7e2b8'],
  midday: ['#4f8fd0', '#9cc6e8', '#e4eef2'],
  evening: ['#2a1a44', '#b4466a', '#f2a65a'],
  night: ['#05040f', '#151338', '#2b2450'],
};
// Land colours from far to near; darker at night.
const LAND: Record<Scenery, string[]> = {
  crossroads: ['#b98a5e', '#9a6b47', '#6e4a33'],
  port: ['#3f7f86', '#d9c08a', '#6d8a4a'],
  bazaar: ['#6f6a86', '#4d4864', '#2e2a40'],
};

const shade = (hex: string, k: number): string => {
  const n = parseInt(hex.slice(1), 16), c = (s: number) => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, '0');
  return `#${c(16)}${c(8)}${c(0)}`;
};

function scenery(place: Scenery, part: TimePart): string {
  const k = part === 'night' ? 0.35 : part === 'evening' ? 0.7 : 1;
  const [far, mid, near] = LAND[place].map((c) => shade(c, k));
  const sil = shade('#1a1022', part === 'night' ? 0.6 : 1);
  if (place === 'crossroads') return `
<polygon points="0,400 120,330 230,380 360,300 470,370 600,320 760,385 880,335 960,360 960,600 0,600" fill="${far}"/>
<polygon points="0,450 200,425 420,455 640,420 960,450 960,600 0,600" fill="${mid}"/>
<g class="caravan" fill="${sil}">${[0, 70, 140].map((x) => `<ellipse cx="${x + 28}" cy="432" rx="18" ry="8"/><ellipse cx="${x + 22}" cy="423" rx="5" ry="6"/><path d="M${x + 44} 432 L${x + 53} 417 L${x + 60} 419 L${x + 57} 425 L${x + 51} 427 L${x + 49} 436Z"/>${[12, 20, 34, 42].map((l) => `<rect x="${x + l}" y="436" width="3" height="18"/>`).join('')}`).join('')}</g>
<g fill="${sil}"><path d="M780 470 q30 -40 60 0z"/><rect x="806" y="452" width="8" height="10"/></g>
<polygon points="0,520 260,495 520,525 760,500 960,520 960,600 0,600" fill="${near}"/>`;
  if (place === 'port') return `
<rect x="0" y="380" width="960" height="120" fill="${far}"/>
<g stroke="${shade('#ffffff', k)}" stroke-opacity=".35" stroke-width="2">${[400, 425, 455, 480].map((y, i) => `<line x1="${i * 60}" y1="${y}" x2="${900 - i * 40}" y2="${y}"/>`).join('')}</g>
<g fill="${sil}"><path d="M620 430 h90 l-12 16 h-66z"/><path d="M660 428 L660 352 L712 420z" fill="${shade('#efe3c4', k)}"/><rect x="658" y="350" width="3" height="80"/></g>
<polygon points="0,470 180,455 420,480 960,470 960,600 0,600" fill="${mid}"/>
<g fill="${sil}">${[90, 230, 860].map((x) => `<rect x="${x}" y="380" width="6" height="96"/><path d="M${x + 3} 380 q-40 0 -56 22 M${x + 3} 380 q40 0 56 22 M${x + 3} 380 q-20 -20 -46 -16 M${x + 3} 380 q20 -20 46 -16" stroke="${sil}" stroke-width="7" fill="none"/>`).join('')}
<rect x="300" y="440" width="70" height="34"/><rect x="380" y="432" width="56" height="42"/><path d="M470 474 v-34 a26 26 0 0 1 52 0 v34z"/></g>
<polygon points="0,540 300,520 640,545 960,525 960,600 0,600" fill="${near}"/>`;
  return `
<polygon points="0,430 960,410 960,600 0,600" fill="${far}"/>
<g fill="${sil}">
<rect x="120" y="360" width="200" height="70"/><path d="M150 360 a70 70 0 0 1 140 0z"/><path d="M130 380 a24 24 0 0 1 48 0z M262 380 a24 24 0 0 1 48 0z"/>
<rect x="104" y="250" width="10" height="180"/><path d="M109 230 l7 22 h-14z"/><rect x="326" y="250" width="10" height="180"/><path d="M331 230 l7 22 h-14z"/>
<rect x="520" y="370" width="240" height="60"/><path d="M560 370 a80 80 0 0 1 160 0z"/><path d="M536 388 a26 26 0 0 1 52 0z M692 388 a26 26 0 0 1 52 0z"/>
${[500, 780].map((x) => `<rect x="${x}" y="240" width="11" height="190"/><path d="M${x + 5.5} 216 l8 26 h-16z"/>`).join('')}
<rect x="400" y="400" width="80" height="30"/><rect x="820" y="395" width="110" height="35"/><rect x="0" y="405" width="100" height="25"/></g>
<rect x="0" y="470" width="960" height="70" fill="${mid}"/>
<g stroke="${shade('#ffffff', k)}" stroke-opacity=".25" stroke-width="2"><line x1="40" y1="490" x2="400" y2="490"/><line x1="500" y1="510" x2="900" y2="510"/></g>
<polygon points="0,540 300,528 640,548 960,532 960,600 0,600" fill="${near}"/>`;
}

/** The sky as 6 flat bands (pixel-art style, vault 06 Art) from the top colour down to the horizon. */
function skyBands(top: string, mid: string, low: string): string {
  const mix = (a: string, b: string, t: number) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - t) + parseInt(b.slice(1 + i, 3 + i), 16) * t).toString(16).padStart(2, '0')).join('');
  const cols = [top, mix(top, mid, 0.5), mid, mix(mid, low, 0.35), mix(mid, low, 0.7), low];
  return cols.map((c, i) => `<rect y="${i * 72}" width="960" height="${i === 5 ? 240 : 72}" fill="${c}"/>`).join('');
}

export function backdropSvg(place: Scenery, part: TimePart): string {
  const [top, mid, low] = SKY[part];
  const night = part === 'night';
  const stars = night || part === 'evening'
    ? `<g fill="#fff">${Array.from({ length: night ? 60 : 18 }, (_, i) => `<circle class="star" style="animation-delay:${(i % 7) * 0.4}s" cx="${(i * 97) % 960}" cy="${(i * 53) % 300}" r="${i % 3 ? 1 : 1.6}"/>`).join('')}</g>` : '';
  const sun = night
    ? '<circle cx="760" cy="110" r="30" fill="#f4efd8"/><circle cx="772" cy="102" r="28" fill="' + top + '"/>'
    : part === 'midday' ? '<circle cx="620" cy="90" r="40" fill="#fff6c8" opacity=".9"/>'
      : `<circle cx="${part === 'morning' ? 200 : 720}" cy="330" r="64" fill="#ffd98a" opacity=".9"/><circle cx="${part === 'morning' ? 200 : 720}" cy="330" r="92" fill="#ffd98a" opacity=".15"/>`;
  return `<svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
${skyBands(top, mid, low)}${stars}${sun}${scenery(place, part)}
<rect width="960" height="600" fill="#0a0612" opacity=".35"/></svg>`;
}

let shown = '';
/** Puts the backdrop behind the page; does nothing if it is already showing. */
export function setBackdrop(place: string, part: TimePart): void {
  const p: Scenery = place === 'port' || place === 'bazaar' ? place : 'crossroads';
  const key = p + part;
  if (key === shown) return;
  let el = document.getElementById('backdrop');
  if (!el) { el = document.createElement('div'); el.id = 'backdrop'; document.body.prepend(el); }
  el.innerHTML = backdropSvg(p, part);
  shown = key;
}
