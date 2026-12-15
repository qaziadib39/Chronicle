// The developer Question tester (v0.12): every multiple-choice and free-response question in the game in
// one list, with filters, counts and an automatic report of problems in the bank. Pure (no DOM), so the
// rules are tested; the panel is src/ui/dev/devQuestions.ts. Nothing here reads or writes a save.
import type { McQuestion, SaqPart, Challenge } from '../data/types';
import { CHALLENGES, SOURCES } from '../data/content';
import { QUESTION_SETS } from '../data/questionBank';
import { SAQ_PRACTICE, PRACTICE_DBQ, LEQ_PRACTICE } from '../data/practiceBank';
import { AP_TAGS } from '../data/apTags';
import { TOPICS } from '../data/apwh-framework';
import { PENDING_REVIEW } from '../data/teacherReview';
import { auditQuestion } from './mcaudit';

export type QKind = 'mcq' | 'saq' | 'dbq' | 'leq';
export type Place = 'crossroads' | 'port' | 'bazaar';

export interface QItem {
  /** Unique: `<where>#<n>` for questions and SAQ parts, the challenge id for essays. */
  id: string; kind: QKind;
  /** The set or challenge it belongs to, and that container's title. */
  where: string; title: string;
  unit?: 1 | 2 | 3 | 4; place?: Place;
  /** Every AP unit (1-4) it touches (v0.13: an essay across units shows under each, not only its lowest). */
  units: number[];
  topics: string[]; skills: string[]; sourceIds: string[];
  /** What the student reads first: the question, the SAQ part or the essay prompt. */
  text: string;
  mcq?: McQuestion; saq?: SaqPart;
  /** The essay challenge, when it can be scored here (DBQ and LEQ with a rubric). */
  essay?: Challenge;
  /** Practice prompts with no rubric in the game: listed, not scored. */
  scored: boolean;
  review: string[];
}

const uniq = <T,>(a: T[]): T[] => [...new Set(a)];
const tagsOf = (ids: string[]) => ({
  topics: uniq(ids.flatMap((id) => AP_TAGS[id]?.apTopics ?? [])).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
  skills: uniq(ids.flatMap((id) => AP_TAGS[id]?.apSkills ?? [])).sort(),
});
const reviewOf = (ids: string[]) => ids.filter((id) => id in PENDING_REVIEW).map((id) => `${id}: ${PENDING_REVIEW[id]}`);
const unitsOf = (topics: string[]): number[] => uniq(topics.map((t) => Number(t.split('.')[0])).filter((n) => n >= 1 && n <= 4)).sort();
const unitOf = (topics: string[]): 1 | 2 | 3 | 4 | undefined => unitsOf(topics)[0] as 1 | 2 | 3 | 4 | undefined;
/** A question's units: its set's unit, plus any unit its topics reach. */
const withUnits = (q: Omit<QItem, 'units'>): QItem => ({ ...q, units: uniq([...(q.unit ? [q.unit] : []), ...unitsOf(q.topics)]).sort() });
const placeOfChallenge = (id: string): Place | undefined =>
  ({ c1: 'crossroads', c8: 'crossroads', c2: 'port', c3: 'port', c6: 'port', c4: 'bazaar', c5: 'bazaar', c7: 'bazaar' } as Record<string, Place>)[id];

/** Every question in the game: bank sets, the challenges, and the Practice tab. */
export function allQuestions(): QItem[] {
  const out: Omit<QItem, 'units'>[] = [];
  for (const s of QUESTION_SETS) {
    const t = tagsOf([s.id, ...s.sourceIds]);
    s.questions.forEach((q, i) => out.push({ id: `${s.id}#${i + 1}`, kind: 'mcq', where: s.id, title: s.title, unit: s.unit, place: s.place, ...t, sourceIds: s.sourceIds, text: q.prompt, mcq: q, scored: true, review: reviewOf([s.id, ...s.sourceIds]) }));
  }
  for (const c of Object.values(CHALLENGES)) {
    const t = tagsOf([c.id, ...c.sourceIds]), base = { where: c.id, title: c.title, unit: unitOf(t.topics), place: placeOfChallenge(c.id), ...t, sourceIds: c.sourceIds, review: reviewOf([c.id, ...c.sourceIds]) };
    if (c.kind === 'mc') c.questions.forEach((q, i) => out.push({ ...base, id: `${c.id}#${i + 1}`, kind: 'mcq', text: q.prompt, mcq: q, scored: true }));
    if (c.kind === 'saq') c.sets.forEach((set, si) => set.parts.forEach((versions, pi) => versions.forEach((p, vi) =>
      out.push({ ...base, id: `${c.id}#${si + 1}${'abc'[pi]}${versions.length > 1 ? vi + 1 : ''}`, kind: 'saq', sourceIds: set.sourceIds, text: p.q, saq: p, scored: true }))));
    if (c.kind === 'dbq' || c.kind === 'leq') out.push({ ...base, id: c.id, kind: c.kind, text: c.prompt, essay: c, scored: true });
  }
  for (const ps of SAQ_PRACTICE) {
    const c = ps.challenge, t = tagsOf(c.sourceIds);
    c.sets.forEach((set) => set.parts.forEach((versions, pi) => versions.forEach((p) =>
      out.push({ id: `${c.id}#${'abc'[pi]}`, kind: 'saq', where: c.id, title: c.title, unit: ps.unit, ...t, sourceIds: set.sourceIds, text: p.q, saq: p, scored: true, review: reviewOf(c.sourceIds) }))));
  }
  { const c = PRACTICE_DBQ, t = tagsOf(c.sourceIds); out.push({ id: c.id, kind: 'dbq', where: c.id, title: c.title, unit: unitOf(t.topics), ...t, sourceIds: c.sourceIds, text: c.prompt, essay: c, scored: true, review: reviewOf(c.sourceIds) }); }
  LEQ_PRACTICE.forEach((l, i) => out.push({ id: `practice:leq#${i + 1}`, kind: 'leq', where: 'practice:leq', title: `Practice LEQ (${l.reasoning})`, unit: l.unit, topics: [], skills: [], sourceIds: [], text: l.prompt, scored: false, review: [] }));
  return out.map(withUnits);
}

export interface QFilter { unit?: number; topic?: string; kind?: QKind; place?: Place | 'none'; source?: string; review?: 'pending' | 'clear'; text?: string }

export function filterQuestions(items: QItem[], f: QFilter): QItem[] {
  const words = (f.text ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((q) =>
    (!f.unit || q.units.includes(f.unit)) && (!f.topic || q.topics.includes(f.topic)) && (!f.kind || q.kind === f.kind) &&
    (!f.place || (f.place === 'none' ? !q.place : q.place === f.place)) && (!f.source || q.sourceIds.includes(f.source)) &&
    (!f.review || (f.review === 'pending') === q.review.length > 0) &&
    words.every((w) => `${q.id} ${q.title} ${q.text} ${q.mcq?.options.join(' ') ?? ''}`.toLowerCase().includes(w)));
}

/** How many items each value of a field has, for the counts beside each filter. */
export function countBy(items: QItem[], key: (q: QItem) => (string | number | undefined)[] | string | number | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (const q of items) { const v = key(q); for (const k of Array.isArray(v) ? v : [v]) { const s = k === undefined ? '-' : String(k); out[s] = (out[s] ?? 0) + 1; } }
  return out;
}

/** What a student sees after choosing an answer. */
export function answerMcq(q: McQuestion, choice: number): { right: boolean; feedback: string; correct: number } {
  return { right: choice === q.correct, feedback: q.feedback[choice] ?? '', correct: q.correct };
}

export interface BankProblem { id: string; problem: string }

/**
 * Problems a script can find: missing AP tags, duplicate questions, a correct answer that is not one of
 * the choices, missing feedback (and the rest of the MC audit), missing or unknown sources, and AP topics
 * in units 1-4 that no question touches.
 */
export function bankReport(items: QItem[]): { problems: BankProblem[]; emptyTopics: string[] } {
  const problems: BankProblem[] = [];
  const seen = new Map<string, string>();
  for (const q of items) {
    if (q.scored && !q.topics.length) problems.push({ id: q.id, problem: 'no AP topic tags' });
    if (q.kind !== 'leq' && !q.sourceIds.length && q.scored) problems.push({ id: q.id, problem: 'no source' });
    for (const s of q.sourceIds) if (!SOURCES[s]) problems.push({ id: q.id, problem: `unknown source "${s}"` });
    if (q.mcq) {
      for (const issue of auditQuestion(q.mcq)) problems.push({ id: q.id, problem: issue === 'correct index out of range' ? 'the correct answer is not one of the choices' : issue });
      const key = q.mcq.prompt.trim().toLowerCase().replace(/\s+/g, ' ');
      if (seen.has(key)) problems.push({ id: q.id, problem: `duplicate of ${seen.get(key)}` }); else seen.set(key, q.id);
    }
    if (q.saq && !q.saq.model.trim()) problems.push({ id: q.id, problem: 'no model answer' });
  }
  const touched = new Set(items.flatMap((q) => q.topics));
  const emptyTopics = Object.keys(TOPICS).filter((t) => Number(t.split('.')[0]) <= 4 && !touched.has(t));
  return { problems, emptyTopics };
}
