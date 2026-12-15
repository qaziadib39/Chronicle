// What help to show after a free-response attempt (v0.9, Part G). Pure.
import type { AttemptRecord } from '../state';
import type { SaqPart } from '../data/types';
import { ROW_ASKS, STARTERS, SAQ_ASKS, SAQ_STARTERS } from '../data/frqHelp';

/** Attempts before sample answers unlock (a perfect score unlocks them too). */
export const SAMPLE_AFTER = 3;

export interface HelpLevel { tier: 0 | 1 | 2 | 3; samples: boolean }

/** From the record after this attempt was counted. */
export function helpLevel(r: AttemptRecord | undefined): HelpLevel {
  const n = r?.attempts ?? 0;
  return { tier: Math.min(SAMPLE_AFTER, n) as HelpLevel['tier'], samples: n >= SAMPLE_AFTER || (!!r && r.max > 0 && r.best >= r.max) };
}

/** Hints for a missed essay row, cumulative by tier. `pointer` is the task's tier-2 hint for this row. */
export function rowHints(key: string, tier: number, pointer?: string): string[] {
  const out: string[] = [];
  if (tier >= 1 && ROW_ASKS[key]) out.push(ROW_ASKS[key]);
  if (tier >= 2 && pointer) out.push(pointer);
  if (tier >= 3 && STARTERS[key]) out.push(STARTERS[key]);
  return out;
}

/** Hints for a missed short-answer part: what the verb asks, then what to write about, then a starter. */
export function saqHints(p: SaqPart, tier: number): string[] {
  const out: string[] = [];
  if (tier >= 1) out.push(SAQ_ASKS[p.verb]);
  if (tier >= 2 && p.concepts.length) out.push(`Think about: ${p.concepts.slice(0, 3).map((c) => c.replace(/\*/g, '')).join(', ')}.`);
  if (tier >= 3) out.push(SAQ_STARTERS[p.verb]);
  return out;
}

import type { DbqChallenge, LeqChallenge, Source } from '../data/types';
const strip = (s: string) => s.replace(/\*/g, '');
const few = (xs: string[], n = 3) => xs.slice(0, n).map(strip).join(', ');

/** Tier 2 for an essay row: where in this task to look. Built from the task's own data. */
export function essayPointer(c: DbqChallenge | LeqChallenge, key: string, sources: Source[] = []): string | undefined {
  const doc = (id: string) => { const i = sources.findIndex((s) => s.id === id); return i < 0 ? id : `Doc ${i + 1}`; };
  if (key === 'context') return `Look before the period: think about ${few(c.context.specific)}.`;
  if (c.kind === 'dbq') {
    if (key === 'thesis') return `Pick a stance, then two reasons: for example "${c.reasons[0].text}" and "${c.reasons[1].text}".`;
    if (key === 'docs') return c.reasons.filter((r) => r.side === 'for').map((r) => `${r.docs.map(doc).join(' and ')} fit "${r.text}"`).join('; ') + '.';
    if (key === 'outside') return `Kinds of evidence the documents leave out: ${few(c.outside.map((b) => b.label))}.`;
    if (key === 'sourcing') return `Choose documents whose author had a clear purpose or audience: ${sources.slice(0, 3).map((s, i) => `Doc ${i + 1} (${s.author})`).join('; ')}.`;
    if (key === 'complexity') { const r = c.reasons.find((x) => x.side === 'against'); return r ? `${r.docs.map(doc).join(' and ')} point the other way: "${r.text}".` : undefined; }
  } else {
    const { a, b } = c.subjects;
    const ex = (who: 'a' | 'b') => few(c.evidence.filter((e) => e.empire === who || e.empire === 'both').map((e) => e.label), 2);
    if (key === 'thesis') return `Name one similarity and one difference between ${a.label} and ${b.label}.`;
    if (key === 'evidence') return `Examples to use: for ${a.label}, ${ex('a')}; for ${b.label}, ${ex('b')}.`;
    if (key === 'reasoning') return `Compare how they did it: ${few(c.methods)}.`;
    if (key === 'complexity') return `Explain a similarity AND a difference, and why they differed.`;
  }
  return undefined;
}
