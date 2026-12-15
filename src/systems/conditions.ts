// Evaluates content rules (`Condition`) against a save. Pure: no DOM, no Phaser.
import type { Condition } from '../data/types';
import type { State } from '../state';
import { REG } from '../data/registry';
import { partOf, currentWeather } from './world';

export function evaluate(c: Condition | undefined, s: State): boolean {
  if (c === undefined) return true;
  if ('all' in c) return c.all.every((x) => evaluate(x, s));
  if ('any' in c) return c.any.some((x) => evaluate(x, s));
  if ('not' in c) return !evaluate(c.not, s);
  if ('seen' in c) return s.examined.includes(c.seen);
  if ('knows' in c) return s.knowledge.includes(c.knows);
  if ('seenAll' in c) return c.seenAll.every((id) => s.examined.includes(id));
  if ('passed' in c) return s.passed.includes(c.passed);
  if ('flag' in c) return !!s.flags[c.flag];
  if ('quest' in c) {
    const q = s.quests[c.quest];
    if (c.is === 'done') return q?.status === 'done';
    if (c.is === 'active') return q?.status === 'active';
    return !!q;
  }
  if ('objective' in c) return !!s.quests[c.of]?.obj.includes(c.objective);
  if ('artifact' in c) return s.artifacts.includes(c.artifact);
  if ('codex' in c) return s.codex.includes(c.codex);
  if ('choice' in c) return c.is === undefined ? c.choice in s.choices : s.choices[c.choice] === c.is;
  if ('count' in c) return countOf(c.count, s, c.area) >= c.atLeast;
  if ('allQuests' in c) {
    const qs = REG.quests.filter((q) => q.area === c.allQuests && (!c.category || q.category === c.category));
    return qs.length > 0 && qs.every((q) => s.quests[q.id]?.status === 'done');
  }
  if ('allSources' in c) {
    const ids = REG.sourcesByArea[c.allSources] ?? [];
    return ids.length > 0 && ids.every((id) => s.examined.includes(id));
  }
  if ('allArtifacts' in c) {
    const ids = REG.artifacts.filter((a) => a.area === c.allArtifacts).map((a) => a.id);
    return ids.length > 0 && ids.every((id) => s.artifacts.includes(id));
  }
  if ('best' in c) return (s.records[c.best]?.best ?? 0) >= c.atLeast;
  if ('flagsWith' in c) return Object.keys(s.flags).filter((k) => s.flags[k] && k.startsWith(c.flagsWith)).length >= c.atLeast;
  if ('time' in c) { const p = partOf(s.clock); return Array.isArray(c.time) ? c.time.includes(p) : c.time === p; }
  if ('weather' in c) { const w = currentWeather(); return Array.isArray(c.weather) ? c.weather.includes(w) : c.weather === w; }
  if ('xp' in c) return s.xp >= c.xp;
  return false;
}

export function countOf(kind: 'artifacts' | 'codex' | 'quests' | 'secrets' | 'achievements' | 'sources', s: State, area?: string): number {
  switch (kind) {
    case 'artifacts': return s.artifacts.filter((id) => !area || REG.artifactById[id]?.area === area).length;
    case 'codex': return s.codex.length;
    case 'achievements': return Object.keys(s.achievements).length;
    case 'sources': return s.examined.filter((id) => !area || (REG.sourcesByArea[area] ?? []).includes(id)).length;
    case 'quests':
    case 'secrets':
      return Object.entries(s.quests).filter(([id, q]) => {
        const def = REG.questById[id];
        return q.status === 'done' && def && (!area || def.area === area) && (kind === 'quests' || def.category === 'secret');
      }).length;
  }
}
