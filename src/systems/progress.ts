// Progression: crediting challenges, ranks, levels, achievements and gate unlocks. Pure.
import type { State } from '../state';
import { levelOf } from '../state';
import { REG } from '../data/registry';
import { evaluate } from './conditions';
import type { Notice } from './rewards';
import { updateQuests } from './quests';

export const rankIndex = (s: State): number => REG.ranks.reduce((best, r, i) => (evaluate(r.earned, s) ? i : best), 0);
export const rankTitle = (s: State): string => REG.ranks[rankIndex(s)].title;

/**
 * Credits a passed challenge the moment it is scored (not when the student presses Continue),
 * so a pass is never lost by leaving the scorecard. Returns notices; does nothing if already credited.
 */
export function creditChallenge(id: string, xp: number, s: State): Notice[] {
  if (s.passed.includes(id)) return [];
  const rankBefore = rankIndex(s), levelBefore = levelOf(s.xp);
  s.passed.push(id);
  s.xp += xp;
  const c = REG.challengeById[id];
  const out: Notice[] = [{ kind: 'xp', text: `+${xp} XP: ${c?.title ?? id} passed!`, xp }];
  if (levelOf(s.xp) > levelBefore) out.push({ kind: 'level', text: `Level ${levelOf(s.xp)}!` });
  const rankAfter = rankIndex(s);
  if (rankAfter > rankBefore) out.push({ kind: 'rank', text: `New rank: ${REG.ranks[rankAfter].title}` });
  return out;
}

/** Unlocks every achievement whose rule now holds. */
export function updateAchievements(s: State, now = Date.now()): Notice[] {
  const out: Notice[] = [];
  for (const a of REG.achievements) {
    if (s.achievements[a.id] || !evaluate(a.when, s)) continue;
    s.achievements[a.id] = now;
    out.push({ kind: 'achievement', text: `Achievement: ${a.title}`, id: a.id });
  }
  return out;
}

/**
 * Runs every rule-driven system until the save settles: quests, then achievements (which
 * can count quests), then quests again. `levelBefore` lets callers report level-ups.
 */
export function settle(s: State, now = Date.now()): Notice[] {
  const levelBefore = levelOf(s.xp), rankBefore = rankIndex(s);
  const out = [...updateQuests(s, now), ...updateAchievements(s, now)];
  out.push(...updateQuests(s, now));
  if (levelOf(s.xp) > levelBefore) out.push({ kind: 'level', text: `Level ${levelOf(s.xp)}!` });
  const r = rankIndex(s);
  if (r > rankBefore) out.push({ kind: 'rank', text: `New rank: ${REG.ranks[r].title}` });
  return out;
}

/** Exits that are locked now. Used to announce when a road opens. */
export const lockedExits = (s: State): string[] =>
  REG.areas.flatMap((a) => a.exits.filter((e) => e.requires && !evaluate(e.requires, s)).map((e) => e.id));
