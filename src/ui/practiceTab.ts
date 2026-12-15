// The journal's Practice tab (v0.9): every bank set, by AP unit. Multiple-choice sets, short-answer
// sets and the practice DBQ run as challenges with no rewards; LEQ prompts are for writing with a teacher.
import type { UI } from './ui';
import type { Challenge } from '../data/types';
import { el } from './essay';
import { state } from '../state';
import { SOURCES } from '../data/content';
import { QUESTION_SETS } from '../data/questionBank';
import { SAQ_PRACTICE, PRACTICE_DBQ, LEQ_PRACTICE, type Unit } from '../data/practiceBank';
import { PRACTICE } from '../data/practice';
import { AREAS } from '../data/areas';
import { practiceChallenge } from '../systems/mcPool';
import { dueKeys, reviewChallenge } from '../systems/review';
import { runChallenge } from './challenges';

const UNIT_NAME: Record<Unit, string> = { 1: 'Unit 1: The Global Tapestry', 2: 'Unit 2: Networks of Exchange', 3: 'Unit 3: Land-Based Empires', 4: 'Unit 4: Transoceanic Interconnections' };
let unit: Unit | 0 = 0;

export function practiceTab(ui: UI, body: HTMLElement, again: () => void): void {
  body.append(el('p', 'Extra practice from the whole question bank. Practice earns no XP and does not change quests; your best scores show in the progress report.', 'meta'));
  const row = el('div', undefined, 'tabs sub');
  ([0, 1, 2, 3, 4] as const).forEach((u) => {
    const b = ui.button(u ? `Unit ${u}` : 'All units', () => { unit = u; again(); }, u === unit ? 'mini on' : 'mini');
    b.setAttribute('aria-pressed', String(u === unit));
    row.append(b);
  });
  body.append(row);
  // v0.11: missed questions come back (systems/review.ts).
  const due = dueKeys(state.review, Date.now());
  const waiting = Object.keys(state.review).length;
  const rev = el('p', due.length ? `${due.length} missed ${due.length === 1 ? 'question is' : 'questions are'} due for review.`
    : waiting ? `${waiting} missed ${waiting === 1 ? 'question comes' : 'questions come'} back for review on a later day.` : 'Questions you miss on the first try come back here for review a day later.', 'meta');
  if (due.length) rev.append(' ', ui.button('Review them', () => { const c = reviewChallenge(due); if (c) run(c); }, 'mini'));
  body.append(rev);
  const show = (u: Unit) => !unit || unit === u;
  const run = (c: Challenge) => runChallenge(ui, c, c.sourceIds.map((i) => SOURCES[i]), { onPass: () => {}, onClose: () => again() });
  const best = (id: string) => { const r = state.records[id]; return r ? ` Best ${r.best}/${r.max} (${r.attempts} ${r.attempts === 1 ? 'try' : 'tries'}).` : ''; };
  const list = (title: string, items: HTMLElement[]) => {
    if (!items.length) return;
    body.append(el('h4', title));
    const ul = el('ul', undefined, 'practice');
    items.forEach((i) => ul.append(i));
    body.append(ul);
  };
  const item = (label: string, meta: string, start?: () => void) => {
    const li = el('li');
    li.append(el('b', label), el('span', ` ${meta}`, 'meta small'));
    if (start) li.append(ui.button('Start', start, 'mini'));
    return li;
  };
  list('Multiple choice', QUESTION_SETS.filter((s) => show(s.unit)).map((s) =>
    item(s.title, `${UNIT_NAME[s.unit]}. ${s.questions.length} questions.${best(`practice:${s.id}`)}`,
      () => run(practiceChallenge(s, state.records[`practice:${s.id}`]?.attempts ?? 0)))));
  list('Short answer', SAQ_PRACTICE.filter((p) => show(p.unit)).map((p) =>
    item(p.challenge.title.replace('Practice: ', ''), `${UNIT_NAME[p.unit]}. 3 parts.${best(p.challenge.id)}`, () => run(p.challenge))));
  if (show(3)) list('Document-based question', [item(PRACTICE_DBQ.title.replace('Practice DBQ: ', ''), `${UNIT_NAME[3]}. 7 documents, scored like the Great Essay.${best(PRACTICE_DBQ.id)}`, () => run(PRACTICE_DBQ))]);
  list('Long essay prompts (write them with your teacher)', LEQ_PRACTICE.filter((p) => show(p.unit)).map((p) =>
    item(`${UNIT_NAME[p.unit]}, ${p.reasoning}:`, `${p.prompt} Aim at: ${p.aim}.`)));
  if (!unit) list('More prompts by place (unscored)', PRACTICE.map((p) =>
    item(`${AREAS[p.place].name}, ${p.type}${p.reasoning ? ` (${p.reasoning})` : ''}:`, `${p.prompt} Aim at: ${p.aim}.`)));
}
