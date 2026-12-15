// The tailor's shop and the wardrobe: buy clothes from the region's tailor, and mix what you own.
// Looks only, no stats. A live portrait shows the result.
import { sfx } from '../audio';
import type { UI } from './ui';
import { el } from './essay';
import { state, save } from '../state';
import { CLOTHES, CLOTH, type ClothDef, type Slot } from '../data/clothes';
import { coinText, spend } from '../systems/economy';

const SLOT_NAME: Record<Slot, string> = { head: 'Head', robe: 'Robe', sash: 'Sash' };

export interface WardrobeHooks {
  /** A portrait (data URL) of the player as they look now. */
  portrait: () => string | undefined;
  /** Called after anything changes, so the player sprite and HUD update. */
  changed: () => void;
}

const wear = (c: ClothDef) => { state.outfit[c.slot] = c.id; };

export function showTailor(ui: UI, region: string, hooks: WardrobeHooks): void {
  const render = () => {
    ui.card.innerHTML = ''; ui.card.className = '';
    ui.card.append(el('h3', 'The tailor'), el('p', `You have ${coinText(state.coins, region)}. Clothes change how you look, nothing else. Each piece is simplified; read its note for what it is based on.`, 'meta'));
    const pic = hooks.portrait();
    if (pic) { const img = document.createElement('img'); img.src = pic; img.alt = 'How you look now'; img.className = 'wardpic'; ui.card.append(img); }
    for (const c of CLOTHES.filter((x) => x.region === region)) {
      const owned = state.wardrobe.includes(c.id), worn = state.outfit[c.slot] === c.id;
      const row = el('div', undefined, 'devrow');
      row.append(el('b', `${SLOT_NAME[c.slot]}: ${c.name}`), el('div', c.note, 'meta small'));
      if (!owned) {
        const b = ui.button(`Buy for ${coinText(c.cost, region)}`, () => {
          if (!spend(state, c.cost)) return;
          sfx.coins();
          state.wardrobe.push(c.id); wear(c); save(); hooks.changed(); render();
        }, 'mini');
        b.disabled = state.coins < c.cost;
        row.append(b);
      } else row.append(ui.button(worn ? 'Wearing it' : 'Wear', () => { wear(c); save(); hooks.changed(); render(); }, 'mini'));
      ui.card.append(row);
    }
    ui.card.append(ui.button('Close', () => ui.close(), 'ghost'));
    ui.open('The tailor'); ui.onKeys(['Escape'], () => ui.close());
  };
  render();
}

/** The wardrobe section of the Character tab: what you own, by slot. */
export function wardrobeSection(ui: UI, again: () => void, hooks: WardrobeHooks): HTMLElement {
  const box = el('div');
  if (!state.wardrobe.length) { box.append(el('p', 'Tailors in each place sell clothes from that region and time.', 'meta small')); return box; }
  for (const slot of ['head', 'robe', 'sash'] as Slot[]) {
    const mine = state.wardrobe.map((id) => CLOTH[id]).filter((c) => c?.slot === slot);
    if (!mine.length) continue;
    const row = el('div', undefined, 'chips');
    row.append(el('span', `${SLOT_NAME[slot]}: `, 'meta small'));
    row.append(ui.button('Default', () => { delete state.outfit[slot]; save(); hooks.changed(); again(); }, 'tg' + (state.outfit[slot] ? '' : ' sel')));
    for (const c of mine) row.append(ui.button(c.name, () => { wear(c); save(); hooks.changed(); again(); }, 'tg' + (state.outfit[slot] === c.id ? ' sel' : '')));
    box.append(row);
  }
  return box;
}
