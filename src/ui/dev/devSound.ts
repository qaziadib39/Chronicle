// Developer sound board: every listed sound, whether it plays from a file or the code-made fallback.
import { SOUND_FILES, type SoundEvent } from '../../data/sounds';
import { playFile, load, loaded } from '../../sound/files';
import { sfx } from '../../audio';
import { el } from '../essay';

/** Code-made versions that can be played on their own (beds are only heard in their place). */
const CODE: Partial<Record<SoundEvent, () => void>> = {
  door: sfx.door, page: sfx.page, coins: sfx.coins, oar: sfx.splash,
  step_sand: () => sfx.step('sand'), step_stone: () => sfx.step('stone'), step_wood: () => sfx.step('wood'),
};

export function soundBoard(): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Sound board (files and code fallbacks)'));
  const list = el('div');
  const render = () => {
    list.replaceChildren();
    for (const e of Object.keys(SOUND_FILES) as SoundEvent[]) {
      const f = SOUND_FILES[e], buf = loaded(e);
      const status = !f.ready ? (CODE[e] ? 'not in game yet: code-made' : e.startsWith('bed_') ? 'not in game yet: code-made bed' : 'not in game yet: silent')
        : buf ? 'file loaded' : buf === null ? 'file FAILED to load: code-made' : 'file (not loaded yet)';
      const row = el('div', undefined, 'devrow');
      const b = el('button', 'Play', 'mini'); b.type = 'button';
      b.onclick = async () => {
        if (f.ready) { await load(e); if (playFile(e, e.startsWith('bed_') ? 'amb' : 'fx')) { render(); return; } }
        CODE[e]?.(); render();
      };
      b.disabled = !f.ready && !CODE[e];
      row.append(b, el('span', ` ${e} (${f.file}): ${status}`, 'meta small'));
      list.append(row);
    }
  };
  d.addEventListener('toggle', () => { if (d.open) render(); });
  d.append(list);
  return d;
}
