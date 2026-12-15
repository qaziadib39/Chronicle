// What lies on the ground right now (v0.13, tester bug: so many things to pick up that it felt
// overwhelming). Nothing is removed from the game; things just come out a few at a time:
// - Sources already read leave the ground (they stay in the journal's Sources tab), and so do finds
//   already examined (their artifact or entry stays in the journal).
// - Of the rest, at most LOOSE_MAX glow on the ground at once, in this order: what an active quest
//   points at now (always shown, even past the limit), sources someone here needs for a challenge,
//   other sources, other finds, then trade goods.
// - Hidden finds (secrets) are never held back: they are only a faint glint until you are close.
import type { Area } from '../data/types';
import type { State } from '../state';
import { LOOSE_MAX } from '../data/ground';
import { REG } from '../data/registry';
import { evaluate } from './conditions';
import { objectiveDone, questStatus } from './quests';
import { pickedFlag } from './trade';

export interface GroundItem { id: string; kind: 'source' | 'find' | 'good'; priority: number }

/** Source ids named by a condition (seen / seenAll), anywhere inside it. */
function sourcesIn(c: unknown, out: Set<string>): Set<string> {
  if (!c || typeof c !== 'object') return out;
  const o = c as Record<string, unknown>;
  if (typeof o.seen === 'string') out.add(o.seen);
  if (Array.isArray(o.seenAll)) o.seenAll.forEach((x) => out.add(String(x)));
  for (const v of Object.values(o)) if (typeof v === 'object') Array.isArray(v) ? v.forEach((x) => sourcesIn(x, out)) : sourcesIn(v, out);
  return out;
}

/** Ids (objects, finds) that an active quest's next objectives point at. */
export function questTargets(s: State): Set<string> {
  const out = new Set<string>();
  for (const q of REG.quests) {
    if (questStatus(q, s) !== 'active') continue;
    for (const o of q.objectives) if (o.at && !objectiveDone(q, o, s)) out.add(o.at);
  }
  return out;
}

/** Everything loose in a place that is still waiting to be read, examined or picked up, with its priority (0 = first). */
export function groundItems(a: Area, s: State): GroundItem[] {
  const targets = questTargets(s);
  const needed = new Set<string>();
  for (const n of a.npcs) if (n.offers) sourcesIn(n.offers.ready, needed);
  const items: GroundItem[] = [];
  for (const o of a.objects) {
    if (s.examined.includes(o.sourceId)) continue;
    items.push({ id: o.id, kind: 'source', priority: targets.has(o.id) ? 0 : needed.has(o.sourceId) ? 1 : 2 });
  }
  for (const f of a.finds) {
    if (f.hidden || s.flags['found_' + f.id] || !evaluate(f.visible, s)) continue;
    // A find that appears only for a quest (it has a `visible` rule) is that quest's: show it with the quest's targets.
    items.push({ id: f.id, kind: 'find', priority: targets.has(f.id) || f.visible ? 0 : 3 });
  }
  for (const g of a.goods ?? []) if (!s.flags[pickedFlag(g)]) items.push({ id: g.id, kind: 'good', priority: 4 });
  return items;
}

/** Ids of the loose things to show on the ground now. */
export function groundShown(a: Area, s: State, max = LOOSE_MAX): Set<string> {
  const items = groundItems(a, s);
  const sorted = items.map((it, i) => ({ it, i })).sort((p, q) => p.it.priority - q.it.priority || p.i - q.i).map((x) => x.it);
  const out = new Set<string>();
  for (const it of sorted) if (it.priority === 0 || out.size < max) out.add(it.id);
  return out;
}
