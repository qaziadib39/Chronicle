// Course level rules (v0.13, phase 1). Content in data/levels.ts.
import type { State } from '../state';
import { LEARN_FIRST, CHALLENGE_CARD, GLOSSARY, DEFAULT_LEVEL, LEVELS, type Level, type LearnCard, type Term } from '../data/levels';
import { REG } from '../data/registry';
import { questStatus } from './quests';

export const isLevel = (v: unknown): v is Level => LEVELS.some((l) => l.id === v);
export const levelOf = (s: Pick<State, 'level'>): Level => (isLevel(s.level) ? s.level : DEFAULT_LEVEL);

/** Beginners get key-idea cards and the Key terms list; the other levels play as before (Expert skips them). */
export const explains = (s: Pick<State, 'level'>): boolean => levelOf(s) === 'beginner';

/** The flag set once a key-idea card has been shown (cards can still be read again from the journal). */
export const learnedFlag = (id: string): string => `learned_${id}`;

/** The next key-idea card to show on its own: an active quest with a card the player has not seen yet. */
export function nextLearnCard(s: State): { id: string; card: LearnCard } | null {
  if (!explains(s)) return null;
  for (const q of REG.quests) {
    const card = LEARN_FIRST[q.id];
    if (card && questStatus(q, s) === 'active' && !s.flags[learnedFlag(q.id)]) return { id: q.id, card };
  }
  return null;
}

/** The key-idea card to put at the top of a challenge, for Beginners. */
export function challengeCard(s: State, challengeId: string): LearnCard | null {
  if (!explains(s)) return null;
  return LEARN_FIRST[CHALLENGE_CARD[challengeId] ?? ''] ?? null;
}

/** A quest's key-idea card, for Beginners (in the journal). */
export const questCard = (s: State, questId: string): LearnCard | null => (explains(s) ? LEARN_FIRST[questId] ?? null : null);

/** The Key terms list for the journal: empty unless the player is a Beginner. */
export const keyTerms = (s: State): (Term & { id: string })[] =>
  explains(s) ? Object.entries(GLOSSARY).map(([id, t]) => ({ id, ...t })).sort((a, b) => a.term.localeCompare(b.term)) : [];

/** Plain-text version of a card, for the dialog body and screen readers. */
export const cardLines = (c: LearnCard): string[] => [`Who: ${c.who}`, `Where: ${c.where}`, `When: ${c.when}`, `Why it matters: ${c.why}`, `Key terms: ${c.terms.map((t) => GLOSSARY[t]?.term ?? t).join(', ')} (in your journal, Key terms).`];
