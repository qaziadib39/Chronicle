// Before a task: its verb, how it is scored, and the last attempt (E1, E2). While writing an
// essay: which rubric rows the draft is likely to earn so far (E1).
import type { Challenge } from '../data/types';
import type { Scorecard } from '../scoring/rubric';
import { state } from '../state';
import { verbOf, howScored, lastAttempt } from '../systems/taskinfo';
import { el } from './essay';

export function taskIntro(c: Challenge, open = !state.records[c.id]?.attempts): HTMLElement {
  const box = el('div', undefined, 'taskintro');
  const verb = el('span', verbOf(c), 'verb');
  verb.setAttribute('aria-label', `Task: ${verbOf(c)}`);
  const d = el('details'); d.open = open;
  const list = el('ul');
  howScored(c).forEach((r) => list.append(el('li', r)));
  d.append(el('summary', 'How this is scored'), list);
  box.append(verb, d);
  const last = lastAttempt(state.records[c.id]);
  if (last) box.append(el('p', last, 'meta small last'));
  return box;
}

/** A small "likely so far" panel that re-scores the draft a moment after typing stops. */
export function liveRubric(score: () => Scorecard): { el: HTMLElement; update: () => void } {
  const box = el('div', undefined, 'liverubric');
  box.setAttribute('aria-live', 'polite');
  let t: number | undefined;
  const paint = () => {
    const sc = score();
    box.replaceChildren(el('b', `Draft check, likely so far: ${sc.total}/${sc.max}`));
    const ul = el('ul');
    sc.rows.forEach((r) => ul.append(el('li', `${r.got === r.max ? '✔' : r.got ? '◐' : '○'} ${r.label}: ${r.got === r.max ? 'likely earned' : r.got ? `${r.got} of ${r.max} so far` : 'not yet'}`)));
    box.append(ul, el('div', 'A keyword check, not a grade. Your teacher decides.', 'meta small'));
  };
  paint();
  return { el: box, update: () => { window.clearTimeout(t); t = window.setTimeout(paint, 400); } };
}
