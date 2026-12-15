// What a challenge asks for and how it is scored, shown before the task (E1), the last attempt
// (E2), and the pacing of multiple-choice sets (E4). Pure.
import type { Challenge } from '../data/types';
import type { AttemptRecord } from '../state';

export type Verb = 'Identify' | 'Compare' | 'Source' | 'Explain';

/** One verb for the task, so the student knows what kind of thinking it wants. */
export function verbOf(c: Challenge): Verb {
  switch (c.kind) {
    case 'mc': return 'Identify';
    case 'tag': return 'Source';
    case 'saq': return 'Explain';
    case 'dbq': return 'Source';
    case 'leq': return 'Compare';
  }
}

/** The rubric rows, in plain words, before the student starts. */
export function howScored(c: Challenge): string[] {
  switch (c.kind) {
    case 'mc': return [`1 point for each question right on the first try (${c.questions.length} questions).`, `Pass with ${c.passMark}.`, 'A wrong pick costs nothing: read why, then pick again.'];
    case 'tag': return [`1 point for each source tagged correctly: supports, contradicts, or not relevant (${c.answers.length} sources).`, 'Read the claim first, then ask what each source shows about it.'];
    case 'saq': return [`1 point for each part (a, b, c) that answers its task: ${c.sets.length * 3} points in all.`, `Pass with ${c.passMark}.`, 'Each answer needs a specific piece of evidence, in a full sentence.'];
    case 'dbq': return ['Thesis / claim: 1 point.', 'Contextualization: 1 point.', 'Evidence from the documents: up to 2 points.', 'Evidence beyond the documents: 1 point.', 'Sourcing (HIPP): 1 point.', 'Complexity: 1 point.', `7 points in all; pass with ${c.passMark}.`];
    case 'leq': return ['Thesis / claim: 1 point.', 'Contextualization: 1 point.', 'Evidence: up to 2 points.', 'Historical reasoning (comparison): 1 point.', 'Complexity: 1 point.', `6 points in all; pass with ${c.passMark}.`];
  }
}

/** "Last time: 3/7. Thesis 1/1, …" or null before any attempt. */
export function lastAttempt(r: AttemptRecord | undefined): string | null {
  if (!r?.last) return r && r.attempts ? `Best so far: ${r.best}/${r.max}.` : null;
  const rows = Object.entries(r.last.rows ?? {}).map(([k, [got, max]]) => `${k} ${got}/${max}`);
  return `Last time: ${r.last.score}/${r.last.max}.${rows.length ? ' ' + rows.join('; ') + '.' : ''}`;
}

/**
 * Question order for a set: easy, then harder, then a breather, then the hardest. Levels are 1-3
 * (missing = 2). Sorted by level, the second-easiest question moves to just before the hardest.
 */
export function paceOrder(levels: (number | undefined)[]): number[] {
  const s = levels.map((l, i) => [l ?? 2, i] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, i]) => i);
  if (s.length < 4) return s;
  return [s[0], ...s.slice(2, -1), s[1], s[s.length - 1]];
}

/** After this many wrong picks in a row, one wrong option is quietly ruled out (1 with the assist). */
export const missesBeforeHelp = (strongHints: boolean): number => (strongHints ? 1 : 2);
