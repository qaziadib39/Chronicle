// The end of Chapter 1, shown after the final DBQ is passed (and from the progress report later):
// the journey, ranks, best scores per rubric row, AP topics practised, artifacts, what's next, credits.
import type { UI } from './ui';
import { el } from './essay';
import { state, levelOf } from '../state';
import { REG } from '../data/registry';
import { CHALLENGES, CHALLENGE_ORDER, ARTIFACT_LIST, CODEX_LIST, AREAS, REGIONS } from '../data/content';
import { TOPICS } from '../data/apwh-framework';
import { topicsPractised } from '../data/apTags';
import { rankTitle } from '../systems/progress';

/** The challenge whose pass ends the chapter. */
export const FINAL_CHALLENGE = 'c4';

export function showEnding(ui: UI, done: () => void = () => {}): void {
  const c = ui.card;
  c.innerHTML = ''; c.className = 'ending';
  const section = (title: string) => { const s = el('section'); s.append(el('h4', title)); c.append(s); return s; };

  c.append(el('h3', 'The end of Chapter 1'));
  c.append(el('p', 'From a caravan crossroads under the Mongols, to a Swahili port on the monsoon routes, to Ottoman Istanbul: you read the sources, asked the questions and wrote the arguments.', 'intro'));

  const done_ = REG.quests.filter((q) => state.quests[q.id]?.status === 'done').length;
  const j = section('Your journey');
  const ul = el('ul');
  ul.append(el('li', `Places visited: ${REGIONS.filter((r) => state.flags['visited_' + r]).map((r) => AREAS[r].name).join(', ') || 'none'}`));
  ul.append(el('li', `Quests completed: ${done_} of ${REG.quests.length}`));
  ul.append(el('li', `Sources read: ${state.examined.length} • Encyclopedia entries: ${state.codex.length} of ${CODEX_LIST.length}`));
  ul.append(el('li', `Rank: ${rankTitle(state)} • Level ${levelOf(state.xp)} (${state.xp} XP)`));
  j.append(ul);

  const b = section('Best scores');
  const table = el('table', undefined, 'report');
  for (const id of CHALLENGE_ORDER) {
    const r = state.records[id];
    const tr = el('tr');
    tr.append(el('td', CHALLENGES[id].title), el('td', r ? `${r.best}/${r.max}` : 'not tried'));
    table.append(tr);
    const rows = r?.rows && typeof r.rows === 'object' ? Object.entries(r.rows).filter(([, v]) => Array.isArray(v)) : [];
    for (const [label, [got, max]] of rows) {
      const sub = el('tr', undefined, 'sub');
      sub.append(el('td', label), el('td', `${got}/${max}`));
      table.append(sub);
    }
  }
  b.append(table);
  b.append(el('p', 'Rows marked "likely" in your scorecards are a computer\'s guess; your teacher makes the final call.', 'meta small'));

  const topics = topicsPractised(state);
  const t = section(`AP topics practised: ${topics.length}`);
  const tl = el('ul', undefined, 'topics');
  topics.forEach((id) => tl.append(el('li', `${id} ${TOPICS[id]}`)));
  t.append(tl);

  const found = ARTIFACT_LIST.filter((a) => state.artifacts.includes(a.id));
  const a = section(`Artifacts found: ${found.length} of ${ARTIFACT_LIST.length}`);
  a.append(el('p', found.map((x) => x.name).join(' • ') || 'None yet.', 'small'));

  const n = section("What's next");
  const nl = el('ul');
  [
    'Every place still has secrets, people to meet and artifacts to find. Your save keeps going.',
    'Try the challenges again with Exam mode on (Settings) to practise with real AP timing.',
    'The rows students lose most often are contextualization, outside evidence, sourcing and complexity. Aim your next essay at those.',
    'Later chapters will cover more of the course. AP World History: Modern is the first subject; more are coming.',
  ].forEach((x) => nl.append(el('li', x)));
  n.append(nl);

  const cr = section('Credits');
  cr.append(el('p', 'Made by the Chronicle team, with thanks to our playtesters. Art, music and sound are made in code. Built with Phaser 3, TypeScript and Vite.', 'small'));
  cr.append(el('p', 'The people you met are fictional. The places, goods and events are based on the historical sources listed in your journal; simplified details are marked for teacher review.', 'meta small'));

  const row = el('div', undefined, 'row');
  const keep = ui.button('Keep exploring', () => { ui.close(); done(); });
  row.append(keep); c.append(row);
  ui.open('The end of Chapter 1');
  ui.onKeys(['Escape'], () => { ui.close(); done(); });
  c.scrollTop = 0;
  keep.focus({ preventScroll: true });
}
