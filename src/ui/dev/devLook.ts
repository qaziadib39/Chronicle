// Developer readability tools (vault 06 Art): a character sheet of this place (1x, 4x, silhouette,
// greyscale, the three portrait expressions), a list of characters that look alike filled black, and
// greyscale and colour-blind versions of the current screen. Each saves a PNG.
import { characterSheet, alikeIn, propSheet, type Person } from '../../gfx/sheets';
import type { Place } from '../../gfx/palettes';
import { greyPixels, cvdPixels, type CvdKind } from '../../gfx/readability';
import { npcsFor } from '../../systems/schedule';
import { AREA_LIST } from '../../data/content';
import type { DevApi } from '../../scenes/GameScene';
import { el } from '../essay';

/** Everyone who appears in a region: named people indoors and out, and the walking crowd. */
export function peopleOf(region: string): Person[] {
  const areas = AREA_LIST.filter((a) => (a.parent ?? a.id) === region);
  const named = areas.flatMap((a) => npcsFor(a.id)).filter((n, i, all) => all.findIndex((m) => m.id === n.id) === i).map((n) => ({ name: n.name, look: n.look, named: true }));
  const crowd = areas.flatMap((a) => a.crowd ?? []).filter((c) => !c.camel).map((c) => ({ name: c.role, look: c.look }));
  return [...named, ...crowd];
}

const save = (c: HTMLCanvasElement, name: string) => { const a = document.createElement('a'); a.download = name; a.href = c.toDataURL(); a.click(); };

export function lookSection(api: DevApi): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Readability checks (silhouettes, greyscale, colour blindness)'));
  const out = el('div', undefined, 'meta small');
  const region = () => { const a = AREA_LIST.find((x) => x.id === api.where().area)!; return a.parent ?? a.id; };
  const b = (label: string, fn: () => void) => { const x = el('button', label, 'mini'); x.type = 'button'; x.onclick = fn; return x; };
  d.append(
    b('Character sheet of this place (PNG)', () => save(characterSheet(peopleOf(region())), `characters-${region()}.png`)),
    b('Prop sheet of this place (PNG)', () => save(propSheet(region() as Place, [...new Set(AREA_LIST.filter((a) => (a.parent ?? a.id) === region()).flatMap((a) => a.props.map((p) => p.t)))]), `props-${region()}.png`)),
    b('Check for look-alike silhouettes', () => {
      const named = peopleOf(region());
      const pairs = alikeIn(named);
      out.textContent = pairs.length ? `Look alike: ${pairs.map(([a, c]) => `${a} / ${c}`).join('; ')}` : `No two named people here look alike filled black (${named.filter((p) => p.named).length} checked).`;
    }),
    b('Screen in greyscale (PNG)', () => api.snapshot((c) => { filter(c, (px) => greyPixels(px)); save(c, 'screen-greyscale.png'); })),
    ...(['deuteranopia', 'protanopia', 'tritanopia'] as CvdKind[]).map((k) => b(`Screen as ${k} (PNG)`, () => api.snapshot((c) => { filter(c, (px) => cvdPixels(px, k)); save(c, `screen-${k}.png`); }))),
    out,
  );
  return d;
}

function filter(c: HTMLCanvasElement, fn: (d: Uint8ClampedArray) => void): void {
  const g = c.getContext('2d')!, img = g.getImageData(0, 0, c.width, c.height);
  fn(img.data); g.putImageData(img, 0, 0);
}
