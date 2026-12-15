// The multiple-choice bank (v0.9, split by place in v0.10): stimulus-based sets of 3-4 original
// questions on the real sources from the vault, as the exam does it. Each MC challenge draws a
// different set on a retry (its pool, systems/mcPool.ts); the journal's Practice tab draws from the
// whole bank, by unit. Rules: one correct answer, feedback on every choice, believable wrong choices
// (an obviously absurd one is allowed now and then, marked `absurd`), and no choice that gives itself
// away by its length (systems/mcaudit.ts checks).
import type { QuestionSet } from './questionSets/q';
import { CROSSROADS_SETS } from './questionSets/crossroads';
import { PORT_SETS } from './questionSets/port';
import { BAZAAR_SETS } from './questionSets/bazaar';
import { PRACTICE_SETS } from './questionSets/practice';
import { V10_CROSSROADS_SETS, V10_BAZAAR_SETS } from './questionSets/v10';
import { V11_SETS } from './questionSets/v11';

export type { QuestionSet } from './questionSets/q';

export const QUESTION_SETS: QuestionSet[] = [...CROSSROADS_SETS, ...V10_CROSSROADS_SETS, ...PORT_SETS, ...BAZAAR_SETS, ...V10_BAZAAR_SETS, ...PRACTICE_SETS, ...V11_SETS];

export const SET_BY_ID: Record<string, QuestionSet> = Object.fromEntries(QUESTION_SETS.map((s) => [s.id, s]));
