// Checks multiple-choice questions for what a script can see (tester report, v0.9): one correct
// answer, feedback for every choice, no duplicates, and no choice that stands out by its length.
// Whether a wrong choice is believable needs a human read: the developer tool lists them all.
import type { McQuestion } from '../data/types';

/** A choice longer than this many times the average of the others gives itself away. */
export const LENGTH_TELL = 1.6;

export function auditQuestion(q: McQuestion): string[] {
  const out: string[] = [];
  const n = q.options.length;
  if (n !== 4) out.push(`has ${n} choices, not 4`);
  if (!(q.correct >= 0 && q.correct < n)) out.push('correct index out of range');
  if (q.feedback.length !== n || q.feedback.some((f) => !f.trim())) out.push('feedback missing for a choice');
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== n) out.push('duplicate choices');
  if (q.absurd !== undefined && (q.absurd === q.correct || q.absurd < 0 || q.absurd >= n)) out.push('absurd index must point at a wrong choice');
  q.options.forEach((o, k) => {
    if (k === q.absurd) return;
    const rest = q.options.filter((_, j) => j !== k && j !== q.absurd);
    const avg = rest.reduce((t, x) => t + x.length, 0) / rest.length;
    if (o.length > avg * LENGTH_TELL) out.push(`choice ${k + 1} is much longer than the others`);
  });
  return out;
}
