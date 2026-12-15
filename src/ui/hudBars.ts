// HUD status bars, restyled from the vault note "UI Bars - Reference Study": an icon cap drawn from a
// period object (our own pixel maps, never the stock references), segmented fills (5 blocks for
// Health and Stamina, chevrons for Insight), a 1px outline in the place's darkest colour with cut
// corners, a 3-shade fill, an always-visible empty part, a warning colour and pulse when Health is
// low, and a "ghost" that shows what was just lost. Number and label for screen readers and on focus.
import { paletteFor } from '../gfx/palettes';

/** How full each segment is (0..1), left to right. Pure; tested in v08.test.ts. */
export function segmentFills(value: number, max: number, segs: number): number[] {
  const filled = (Math.max(0, Math.min(max, value)) / max) * segs;
  return Array.from({ length: segs }, (_, i) => Math.max(0, Math.min(1, filled - i)));
}

/** Below this share of the bar, Health turns warm red and its icon pulses. */
export const LOW = 0.3;

// 12x12 pixel maps. Letters are colours (see ICON_PAL); '.' is clear.
const ICONS: Record<'health' | 'stamina' | 'insight' | 'coin', string[]> = {
  // A heart.
  health: ['............', '..kk....kk..', '.krrk..krrk.', 'krhrrkkrrrrk', 'krhrrrrrrrrk', 'krrrrrrrrrdk', '.krrrrrrrdk.', '..krrrrrdk..', '...krrrdk...', '....krdk....', '.....kk.....', '............'],
  // A leather water skin with a cord.
  stamina: ['....kkk.....', '....kck.....', '...kllk.....', '..kllllk....', '.klhllllk...', '.klhlllllk..', '.kllllllldk.', '.kllllllldk.', '..klllllldk.', '...kllllddk.', '....kkkkkk..', '............'],
  // A clay oil lamp with a small flame.
  insight: ['.......y....', '......yoy...', '......yoy...', '.......w....', '...kkkkkkk..', '..khhcccccck', '.kcccccccck.', 'kccccccccdk.', '.kdddddddk..', '..kkkkkkk...', '............', '............'],
  // A silver coin with a stamped inscription band.
  coin: ['............', '...kkkkkk...', '..khhssssk..', '.khsssssssk.', '.ksskkkkssk.', '.ksk....ksk.', '.ksk....ksk.', '.ksskkkkssk.', '.kssssssddk.', '..ksssssdk..', '...kkkkkk...', '............'],
};
/** Colours per icon; 'k' is always the place's outline colour. */
const ICON_PAL: Record<keyof typeof ICONS, Record<string, string>> = {
  health: { r: '#c8423c', h: '#f0b0a0', d: '#7a2a2a' },
  stamina: { l: '#9a6a3a', h: '#c89a5a', d: '#6a4426', c: '#3a2a22' },
  insight: { c: '#c98a4b', h: '#e8b878', d: '#7a4a2a', y: '#f6d55c', o: '#e8873a', w: '#3a2a22' },
  coin: { s: '#c9c9d4', h: '#ffffff', d: '#8a8a98' },
};

const iconCache: Record<string, string> = {};
/** The icon as a data URL, outlined in the place's darkest colour. */
export function barIcon(kind: keyof typeof ICONS, outline: string): string {
  const key = kind + outline;
  if (iconCache[key] || typeof document === 'undefined') return iconCache[key] ?? '';
  const c = document.createElement('canvas'); c.width = c.height = 12;
  const g = c.getContext('2d')!;
  ICONS[kind].forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = ch === 'k' ? outline : ICON_PAL[kind][ch];
    g.fillRect(x, y, 1, 1);
  }));
  return (iconCache[key] = c.toDataURL());
}

const BAR_COLOURS = {
  health: ['#e86a5a', '#c8423c', '#8a2622'],
  stamina: ['#8fd77a', '#4fa648', '#2f6e2f'],
  insight: ['#c9a4f0', '#8a5ad0', '#5a3496'],
} as const;
export type BarKey = keyof typeof BAR_COLOURS;
export const BAR_LABEL: Record<BarKey, string> = { health: 'Health', stamina: 'Stamina', insight: 'Insight' };

/** Builds one bar. `update(value)` keeps it current without rebuilding. */
export function makeBar(key: BarKey, value: number, region: string, calm: boolean): { el: HTMLElement; update: (v: number) => void } {
  const pal = paletteFor(region);
  const row = document.createElement('div');
  row.className = `hbar ${key}`; row.tabIndex = 0;
  row.setAttribute('role', 'meter'); row.setAttribute('aria-label', BAR_LABEL[key]);
  row.setAttribute('aria-valuemin', '0'); row.setAttribute('aria-valuemax', '100');
  row.style.setProperty('--ol', pal.outline);
  const [hi, mid, lo] = BAR_COLOURS[key];
  row.style.setProperty('--hi', hi); row.style.setProperty('--mid', mid); row.style.setProperty('--lo', lo);
  const icon = document.createElement('img');
  icon.src = barIcon(key, pal.outline); icon.alt = ''; icon.className = 'cap';
  const track = document.createElement('div'); track.className = 'track';
  const segs = key === 'insight' ? 6 : 5;
  const cells = Array.from({ length: segs }, () => {
    const s = document.createElement('span'); s.className = 'seg';
    const ghost = document.createElement('b'); ghost.className = 'ghost';
    const fill = document.createElement('i');
    s.append(ghost, fill); track.append(s); return { fill, ghost };
  });
  const num = document.createElement('em'); num.className = 'num';
  row.append(icon, track, num);
  let last = -1;
  const update = (v: number) => {
    const n = Math.round(v);
    if (n === last) return;
    const lost = n < last;
    last = n;
    const fills = segmentFills(v, 100, segs);
    cells.forEach((c, i) => {
      const w = `${Math.round(fills[i] * 100)}%`;
      c.fill.style.width = w;
      // The ghost stays at the old value for a moment, then shrinks: you see what was lost.
      if (lost && !calm) setTimeout(() => { c.ghost.style.width = w; }, 300);
      else c.ghost.style.width = w;
    });
    num.textContent = String(n);
    row.setAttribute('aria-valuenow', String(n));
    row.title = `${BAR_LABEL[key]} ${n} of 100`;
    row.classList.toggle('low', key === 'health' && v / 100 < LOW);
  };
  update(value);
  return { el: row, update };
}

/** The money line: a coin icon cap and the place's coin name. */
export function coinLine(text: string, region: string): HTMLElement {
  const d = document.createElement('div'); d.className = 'sub coins';
  const img = document.createElement('img'); img.src = barIcon('coin', paletteFor(region).outline); img.alt = ''; img.className = 'cap';
  d.append(img, document.createTextNode(' ' + text));
  return d;
}
