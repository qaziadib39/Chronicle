// Spaced review of missed multiple-choice questions (rules in data/review.ts). Pure functions.
import { REVIEW_DAYS, REVIEW_ROUND, DAY_MS } from '../data/review';
import { QUESTION_SETS } from '../data/questionBank';
import { CHALLENGES } from '../data/content';
import type { McChallenge, McQuestion } from '../data/types';
import { shuffleQuestion } from './mcPool';

export interface ReviewItem { step: number; due: number }
export type ReviewList = Record<string, ReviewItem>;

/** A short, stable key for a question: a hash of its prompt (options get shuffled; the prompt doesn't). */
export function reviewKey(prompt: string): string {
  let h = 5381;
  for (let i = 0; i < prompt.length; i++) h = ((h << 5) + h + prompt.charCodeAt(i)) | 0;
  return 'q' + (h >>> 0).toString(36);
}

/** Records a first-try answer. Wrong: back to the start, due in a day. Right on a listed question: next step, or off the list. */
export function recordReview(list: ReviewList, key: string, right: boolean, now: number): ReviewList {
  const out = { ...list };
  if (!right) out[key] = { step: 0, due: now + REVIEW_DAYS[0] * DAY_MS };
  else if (out[key]) {
    const step = out[key].step + 1;
    if (step >= REVIEW_DAYS.length) delete out[key];
    else out[key] = { step, due: now + REVIEW_DAYS[step] * DAY_MS };
  }
  return out;
}

/** Keys due now, most overdue first, at most one round. */
export const dueKeys = (list: ReviewList, now: number, max = REVIEW_ROUND): string[] =>
  Object.entries(list).filter(([, r]) => r.due <= now).sort((a, b) => a[1].due - b[1].due).slice(0, max).map(([k]) => k);

/** Every multiple-choice question in the game (bank sets and challenge sets), by review key, with its sources. */
let index: Map<string, { q: McQuestion; sourceIds: string[] }> | null = null;
export function reviewQuestion(key: string): { q: McQuestion; sourceIds: string[] } | undefined {
  if (!index) {
    index = new Map();
    for (const s of QUESTION_SETS) for (const q of s.questions) index.set(reviewKey(q.prompt), { q, sourceIds: s.sourceIds });
    for (const c of Object.values(CHALLENGES)) if (c.kind === 'mc') for (const q of c.questions) index.set(reviewKey(q.prompt), { q, sourceIds: c.sourceIds });
  }
  return index.get(key);
}

/** Keeps only well-formed entries (for loading saves). */
export function cleanReview(v: unknown): ReviewList {
  const out: ReviewList = {};
  if (v && typeof v === 'object' && !Array.isArray(v))
    for (const [k, r] of Object.entries(v as Record<string, unknown>)) {
      const x = r as Partial<ReviewItem> | null;
      if (x && Number.isInteger(x.step) && (x.step as number) >= 0 && (x.step as number) < REVIEW_DAYS.length && Number.isFinite(x.due)) out[k] = { step: x.step as number, due: x.due as number };
    }
  return out;
}

/** A review round of the due questions, run like a practice set (no rewards). */
export function reviewChallenge(keys: string[], seed = Date.now()): McChallenge | null {
  const items = keys.map(reviewQuestion).filter((x): x is NonNullable<typeof x> => !!x);
  if (!items.length) return null;
  return {
    id: 'practice:review', kind: 'mc', title: 'Review: questions you missed', xp: 0,
    prompt: `${items.length} ${items.length === 1 ? 'question' : 'questions'} you missed before. Get one right on the first try and it comes back later; get it right three times and it leaves the list.`,
    sourceIds: [...new Set(items.flatMap((x) => x.sourceIds))], questions: items.map((x, i) => shuffleQuestion(x.q, seed + i * 7919)), passMark: 0, // the bank stores the right answer first
  };
}
