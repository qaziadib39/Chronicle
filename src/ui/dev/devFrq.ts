// Developer tool (v0.9): set the attempt count for any free-response task, to check each hint tier
// and the sample answers without writing three essays. Works on the developer save only.
import { CHALLENGES } from '../../data/content';
import { state, save } from '../../state';
import { helpLevel } from '../../systems/frqHelp';
import { el } from '../essay';
import { QUESTION_SETS } from '../../data/questionBank';
import { auditQuestion } from '../../systems/mcaudit';

export function frqSection(): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Free-response help (hint tiers, samples)'));
  const list = el('div');
  const render = () => {
    list.replaceChildren(el('p', 'Sets attempts for a task. Open the task and submit once to see the next tier.', 'meta small'));
    for (const c of Object.values(CHALLENGES)) {
      if (c.kind !== 'saq' && c.kind !== 'dbq' && c.kind !== 'leq') continue;
      const r = state.records[c.id], lvl = helpLevel(r);
      const row = el('div', `${c.id} ${c.title}: ${r?.attempts ?? 0} attempts, hint tier ${lvl.tier}, samples ${lvl.samples ? 'open' : 'locked'} `, 'meta small');
      for (const n of [0, 1, 2, 3]) {
        const b = el('button', String(n), 'mini'); b.type = 'button';
        b.onclick = () => { state.records[c.id] = { ...(r ?? { best: 0, max: 0, passed: false }), attempts: n }; if (!n) delete state.records[c.id]; save(); render(); };
        row.append(b);
      }
      list.append(row);
    }
  };
  d.addEventListener('toggle', () => { if (d.open) render(); });
  d.append(list);
  return d;
}

/** Developer tool (v0.9): the multiple-choice audit (one right answer, feedback per choice, no length tell, absurd count). */
export function mcAuditSection(): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Multiple-choice audit'));
  d.addEventListener('toggle', () => {
    if (!d.open || d.childElementCount > 1) return;
    const all = [
      ...Object.values(CHALLENGES).flatMap((c) => (c.kind === 'mc' ? c.questions.map((q) => ({ where: c.id, q })) : [])),
      ...QUESTION_SETS.flatMap((s) => s.questions.map((q) => ({ where: s.id, q }))),
    ];
    const bad = all.map((x) => ({ ...x, issues: auditQuestion(x.q) })).filter((x) => x.issues.length);
    const absurd = all.filter((x) => x.q.absurd !== undefined).length;
    d.append(el('p', `${all.length} questions in ${QUESTION_SETS.length} bank sets and the challenges; ${absurd} with an absurd choice; ${bad.length} with problems.`, 'meta small'));
    for (const b of bad) d.append(el('div', `${b.where}: ${b.q.prompt.slice(0, 60)}… ${b.issues.join('; ')}`, 'meta small'));
  });
  return d;
}
