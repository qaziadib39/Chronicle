// The journal's Search tab (E7): one box that searches sources, encyclopedia, knowledge and quests.
import type { UI } from './ui';
import { state } from '../state';
import { searchArchive, type Hit } from '../systems/archive';
import { KNOWLEDGE } from '../data/knowledge';
import { el } from './essay';

const KIND: Record<Hit['kind'], string> = { source: 'Source', codex: 'Encyclopedia', knowledge: 'Knowledge', quest: 'Quest' };
let lastQuery = '';

export function archiveTab(ui: UI, body: HTMLElement, open: (tab: 'codex' | 'quests' | 'evidence', id?: string) => void): void {
  const box = el('input'); box.type = 'search'; box.value = lastQuery;
  box.placeholder = 'Search everything: try "paper", "silver" or "monsoon"'; box.setAttribute('aria-label', 'Search sources, encyclopedia, knowledge and quests');
  const count = el('p', '', 'meta'); count.setAttribute('aria-live', 'polite');
  const list = el('div', undefined, 'qlist archive');
  const render = () => {
    lastQuery = box.value;
    const hits = searchArchive(box.value, state);
    list.replaceChildren();
    if (box.value.trim().length < 2) {
      count.textContent = 'Type at least two letters. Only things you have read, unlocked or started are searched.';
      const known = state.knowledge.filter((k) => KNOWLEDGE[k]);
      list.append(el('h4', `What you know (${known.length})`));
      known.forEach((k) => list.append(el('p', KNOWLEDGE[k], 'small')));
      if (!known.length) list.append(el('p', 'Nothing yet. Read sources and listen to people.', 'meta'));
      return;
    }
    count.textContent = `${hits.length} ${hits.length === 1 ? 'result' : 'results'}.`;
    for (const h of hits) {
      const row = el('div', undefined, 'hit');
      const target = h.kind === 'codex' ? () => open('codex', h.id) : h.kind === 'quest' ? () => open('quests', h.id) : h.kind === 'source' ? () => open('evidence') : null;
      row.append(target ? ui.button(`${KIND[h.kind]}: ${h.title}`, target, 'opt qitem') : el('b', `${KIND[h.kind]}: ${h.title}`), el('div', h.snippet, 'meta small'));
      list.append(row);
    }
  };
  box.oninput = render;
  body.append(box, count, list);
  render();
  window.setTimeout(() => box.focus({ preventScroll: true }), 0);
}
