// Multiple-choice sets for each attempt (v0.9): the first try uses the challenge's own set; each retry
// draws the next set for that place from the question bank, so a retry brings new questions. Choices
// are shuffled (stable within an attempt) so the right answer is never always in the same place. Pure.
import type { McChallenge, McQuestion } from '../data/types';
import { QUESTION_SETS, type QuestionSet } from '../data/questionBank';

/** Which place's bank sets a challenge draws on its retries. */
export const POOL_PLACE: Record<string, QuestionSet['place']> = { c1: 'crossroads', c6: 'port', c7: 'bazaar' };

export const poolFor = (id: string): QuestionSet[] => QUESTION_SETS.filter((s) => s.place && s.place === POOL_PLACE[id]);

/** A small deterministic hash, so a shuffle is the same every time for the same seed. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Shuffles a question's choices (and their feedback), keeping track of the correct and absurd ones. */
export function shuffleQuestion(q: McQuestion, seed: number): McQuestion {
  const order = q.options.map((_, i) => i);
  let h = hash(q.prompt) ^ seed;
  for (let i = order.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    feedback: order.map((i) => q.feedback[i]),
    correct: order.indexOf(q.correct),
    ...(q.absurd === undefined ? {} : { absurd: order.indexOf(q.absurd) }),
  };
}

/** Three right in four, at least one. */
export const passMarkFor = (n: number): number => Math.max(1, Math.ceil(n * 0.75));

/** The set a student sees on this attempt (attempts = tries already made). */
export function mcForAttempt(c: McChallenge, attempts: number): McChallenge {
  const pool = poolFor(c.id);
  const set = attempts > 0 && pool.length ? pool[(attempts - 1) % pool.length] : null;
  const base: McChallenge = set
    ? { ...c, sourceIds: set.sourceIds, questions: set.questions, passMark: passMarkFor(set.questions.length),
        prompt: `A new set for your retry: ${set.title}. ${set.questions.length} questions on ${set.sourceIds.length === 1 ? 'one source' : `${set.sourceIds.length} sources`}. Your score is the number right on the first try; there is no penalty for a wrong guess.` }
    : c;
  return { ...base, questions: base.questions.map((q) => shuffleQuestion(q, attempts * 7919 + 1)) };
}

/** A practice run of any bank set (journal, Practice tab): no rewards, its own record. */
export function practiceChallenge(set: QuestionSet, attempts: number): McChallenge {
  return {
    kind: 'mc', id: `practice:${set.id}`, title: `Practice: ${set.title}`, xp: 0, sourceIds: set.sourceIds,
    passMark: passMarkFor(set.questions.length),
    prompt: `Practice set, Unit ${set.unit}. Score is the number right on the first try; practice earns no rewards.`,
    questions: set.questions.map((q) => shuffleQuestion(q, attempts * 7919 + 1)),
  };
}
