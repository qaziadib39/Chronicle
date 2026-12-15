// Applies effects (from dialogue, discoveries and quest rewards) to the save, and reports what
// happened as notices for the interface to show. Pure apart from mutating the given state.
import type { Effect, Rewards } from '../data/types';
import { BAR_MAX, type State } from '../state';
import { REG } from '../data/registry';
import { KNOWLEDGE } from '../data/knowledge';

export type NoticeKind = 'xp' | 'quest-start' | 'objective' | 'quest-done' | 'artifact' | 'codex' | 'title' | 'achievement' | 'level' | 'rank' | 'unlock' | 'info';
export interface Notice { kind: NoticeKind; text: string; id?: string; xp?: number }

export function applyEffects(effects: readonly Effect[] | undefined, s: State): Notice[] {
  const out: Notice[] = [];
  for (const e of effects ?? []) {
    if ('flag' in e) s.flags[e.flag] = true;
    else if ('xp' in e) { s.xp = Math.max(0, s.xp + e.xp); out.push({ kind: 'xp', text: `+${e.xp} XP: ${e.why}`, xp: e.xp }); }
    else if ('artifact' in e) {
      if (s.artifacts.includes(e.artifact)) continue;
      const a = REG.artifactById[e.artifact];
      if (!a) continue;
      s.artifacts.push(e.artifact);
      out.push({ kind: 'artifact', text: `Artifact found: ${a.name}`, id: a.id });
      if (a.codex) out.push(...applyEffects([{ codex: a.codex }], s));
    } else if ('codex' in e) {
      if (s.codex.includes(e.codex) || !REG.codexById[e.codex]) continue;
      s.codex.push(e.codex);
      out.push({ kind: 'codex', text: `Encyclopedia: ${REG.codexById[e.codex].title}`, id: e.codex });
    } else if ('startQuest' in e) {
      if (s.quests[e.startQuest] || !REG.questById[e.startQuest]) continue;
      s.quests[e.startQuest] = { status: 'active', obj: [], startedAt: Date.now() };
      const q = REG.questById[e.startQuest];
      out.push({ kind: 'quest-start', text: `${q.category === 'secret' ? 'Secret discovered' : 'New quest'}: ${q.title}`, id: q.id });
    } else if ('title' in e) {
      if (s.titles.includes(e.title) || !REG.titleById[e.title]) continue;
      s.titles.push(e.title);
      out.push({ kind: 'title', text: `Title earned: ${REG.titleById[e.title].name}`, id: e.title });
    } else if ('choice' in e) s.choices[e.choice] = e.value;
    else if ('coins' in e) { s.coins = Math.max(0, s.coins + e.coins); out.push({ kind: 'info', text: `+${e.coins} coins` }); }
    else if ('insight' in e) s.insight = Math.min(BAR_MAX, Math.max(0, s.insight + e.insight));
    else if ('learn' in e) {
      if (s.knowledge.includes(e.learn) || !KNOWLEDGE[e.learn]) continue;
      s.knowledge.push(e.learn);
      out.push({ kind: 'info', text: `You now know: ${KNOWLEDGE[e.learn]}` });
    }
  }
  return out;
}

export function rewardEffects(r: Rewards, why: string): Effect[] {
  const fx: Effect[] = [];
  if (r.xp) fx.push({ xp: r.xp, why });
  r.artifacts?.forEach((a) => fx.push({ artifact: a }));
  r.codex?.forEach((c) => fx.push({ codex: c }));
  if (r.title) fx.push({ title: r.title });
  if (r.coins) fx.push({ coins: r.coins });
  r.flags?.forEach((f) => fx.push({ flag: f }));
  return fx;
}

/** Short plain-language list of a quest's rewards, for the journal. */
export function describeRewards(r: Rewards): string[] {
  const out: string[] = [];
  if (r.xp) out.push(`${r.xp} XP`);
  r.artifacts?.forEach((a) => out.push(`Artifact: ${REG.artifactById[a]?.name ?? a}`));
  if (r.codex?.length) out.push(`${r.codex.length} encyclopedia ${r.codex.length === 1 ? 'entry' : 'entries'}`);
  if (r.title) out.push(`Title: ${REG.titleById[r.title]?.name ?? r.title}`);
  if (r.coins) out.push(`${r.coins} coins`);
  return out;
}
