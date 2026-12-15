// Sample answers after the third attempt or a perfect score (v0.9, Part G): a strong sample,
// annotated row by row, and a button for a weak sample with why it falls short.
import type { UI } from './ui';
import type { Scorecard } from '../scoring/rubric';
import { ROW_WHY, SAMPLE_LABEL } from '../data/frqHelp';
import { el, collapsible } from './essay';

export interface Sample { text: string; card: Scorecard }

function sampleView(title: string, s: Sample, strong: boolean): HTMLElement {
  const box = el('div', undefined, 'sample');
  box.append(el('h4', `${title}: ${s.card.total}/${s.card.max}`), el('p', SAMPLE_LABEL, 'meta small'));
  s.text.split('\n\n').forEach((p) => box.append(el('p', p, 'sampletext')));
  const ul = el('ul');
  for (const r of s.card.rows) {
    const why = r.got === r.max && strong ? ROW_WHY[r.key] ?? 'Meets the rubric.' : r.notes[0] ?? (r.got === r.max ? 'Meets the rubric.' : '');
    ul.append(el('li', `${r.got === r.max ? '✔' : r.got ? '◐' : '✘'} ${r.label} ${r.got}/${r.max}: ${why}`));
  }
  box.append(ul);
  return box;
}

/** The strong sample (collapsed) and a button that adds the weak one. */
export function samplesBox(ui: UI, strong: Sample, weak: Sample): HTMLElement {
  const box = el('div', undefined, 'samples');
  box.append(collapsible('See a strong sample answer', sampleView('Strong sample', strong, true)));
  const show = ui.button('See a weak sample answer', () => { show.replaceWith(collapsible('Weak sample answer', sampleView('Weak sample', weak, false), true)); }, 'ghost');
  box.append(show);
  return box;
}
