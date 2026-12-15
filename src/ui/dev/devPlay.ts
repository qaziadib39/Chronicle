// v0.7 developer tools for the play systems: money, bars, sleep, sailing, animals, clothing,
// the arrival card and text speed. Part of the developer chunk.
import { state, BAR_MAX } from '../../state';
import { CLOTHES } from '../../data/clothes';
import type { CritterKind } from '../../data/types';
import type { DevApi } from '../../scenes/GameScene';
import { updateSettings, loadSettings, type Settings } from '../settings';
import { el } from '../essay';

const btn = (label: string, fn: () => void): HTMLButtonElement => { const b = el('button', label, 'mini'); b.type = 'button'; b.onclick = fn; return b; };

export function playSection(api: DevApi, after: () => void): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Play systems (money, bars, sleep, sailing, animals, clothes)'));
  const line = (label: string, ...b: HTMLElement[]) => { const r = el('div', undefined, 'devrow'); r.append(el('span', label, 'meta small'), ...b); d.append(r); };

  line(`Money: ${state.coins}`, btn('+10', () => { api.setCoins(state.coins + 10); after(); }), btn('+100', () => { api.setCoins(state.coins + 100); after(); }),
    btn('−10', () => { api.setCoins(state.coins - 10); after(); }), btn('Set to 0', () => { api.setCoins(0); after(); }));
  for (const bar of ['health', 'stamina', 'insight'] as const) {
    line(`${bar[0].toUpperCase() + bar.slice(1)}: ${Math.round(state[bar])}`, btn('Fill', () => { api.setBar(bar, BAR_MAX); after(); }),
      btn('Half', () => { api.setBar(bar, BAR_MAX / 2); after(); }), btn('Empty', () => { api.setBar(bar, 0); after(); }));
  }
  line('Sleep and travel', btn('Sleep now (free)', () => api.sleepNow()), btn('Go sailing (free)', () => api.sail()), btn('Replay arrival card', () => api.replayArrival()));
  const kinds: CritterKind[] = ['cat', 'dog', 'chicken', 'goat', 'sheep', 'horse', 'donkey', 'crab', 'pigeon', 'bird'];
  const animals = el('div', undefined, 'devrow');
  animals.append(el('span', 'Spawn an animal by you:', 'meta small'), ...kinds.map((k) => btn(k, () => api.spawnAnimal(k))), btn('Remove all animals here', () => api.clearAnimals()));
  d.append(animals);
  const clothes = el('div', undefined, 'devrow');
  clothes.append(el('span', 'Try on (not saved):', 'meta small'), ...CLOTHES.map((c) => btn(c.name, () => api.previewCloth(c.id))), btn('Stop trying on', () => api.previewCloth('')));
  d.append(clothes);
  const speeds: Settings['textSpeed'][] = ['slow', 'normal', 'fast', 'instant'];
  line(`Text speed: ${loadSettings().textSpeed}`, ...speeds.map((s) => btn(s, () => { updateSettings({ textSpeed: s }); after(); })));
  return d;
}
