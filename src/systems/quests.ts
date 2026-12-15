// Quest engine: main, side and secret quests defined as data in data/quests/.
// Objective progress is sticky (once met it stays met) and stored in the save.
import type { QuestDef, Objective } from '../data/types';
import type { State } from '../state';
import { REG } from '../data/registry';
import { evaluate } from './conditions';
import { applyEffects, rewardEffects, type Notice } from './rewards';

export type QuestStatus = 'hidden' | 'locked' | 'available' | 'active' | 'done';

export function questStatus(q: QuestDef, s: State): QuestStatus {
  const st = s.quests[q.id]?.status;
  if (st) return st;
  if (q.category === 'secret') return 'hidden';
  return evaluate(q.prereq, s) ? 'available' : 'locked';
}

/** A quest starts on its own when unlocked (main quests) or when its `start` rule holds. */
function shouldStart(q: QuestDef, s: State): boolean {
  if (!evaluate(q.prereq, s)) return false;
  if (q.start) return evaluate(q.start, s);
  return q.category === 'main';
}

export const objectiveDone = (q: QuestDef, o: Objective, s: State): boolean => !!s.quests[q.id]?.obj.includes(o.id);

/**
 * Starts quests whose rules now hold, ticks objectives, completes quests and grants rewards.
 * Repeats until nothing changes, since one reward can satisfy another quest.
 */
export function updateQuests(s: State, now = Date.now()): Notice[] {
  const out: Notice[] = [];
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    for (const q of REG.quests) {
      let qs = s.quests[q.id];
      if (!qs) {
        if (!shouldStart(q, s)) continue;
        qs = s.quests[q.id] = { status: 'active', obj: [], startedAt: now };
        out.push({ kind: 'quest-start', text: `${q.category === 'secret' ? 'Secret discovered' : 'New quest'}: ${q.title}`, id: q.id });
        changed = true;
      }
      if (qs.status === 'done') continue;
      for (const o of q.objectives) {
        if (qs.obj.includes(o.id) || !evaluate(o.done, s)) continue;
        qs.obj.push(o.id);
        out.push({ kind: 'objective', text: `${o.text} ✓`, id: q.id });
        changed = true;
      }
      if (q.objectives.every((o) => o.optional || qs.obj.includes(o.id))) {
        qs.status = 'done'; qs.doneAt = now;
        out.push({ kind: 'quest-done', text: `Quest complete: ${q.title}`, id: q.id });
        out.push(...applyEffects(rewardEffects(q.rewards, q.title), s));
        if (s.tracked === q.id) s.tracked = null;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return out;
}

/** The quest the HUD follows: the player's choice, else the best active quest for this area. */
export function trackedQuest(s: State, areaId: string): QuestDef | undefined {
  const outdoor = REG.areaById[areaId]?.parent ?? areaId;
  const active = REG.quests.filter((q) => s.quests[q.id]?.status === 'active');
  const chosen = s.tracked ? active.find((q) => q.id === s.tracked) : undefined;
  const rank = (q: QuestDef) => (q.area === outdoor ? 0 : 10) + (q.category === 'main' ? 0 : q.category === 'side' ? 1 : 2);
  return chosen ?? [...active].sort((a, b) => rank(a) - rank(b))[0];
}

/** First objective of a quest that is still open. */
export const nextObjective = (q: QuestDef, s: State): Objective | undefined =>
  q.objectives.find((o) => !objectiveDone(q, o, s) && !o.optional) ?? q.objectives.find((o) => !objectiveDone(q, o, s));

/** Starts a quest directly (developer mode, or an effect). */
export function forceStart(id: string, s: State): void {
  if (!s.quests[id]) s.quests[id] = { status: 'active', obj: [], startedAt: Date.now() };
}

/** Developer mode: tick one objective. */
export function forceObjective(qid: string, oid: string, s: State): void {
  forceStart(qid, s);
  const q = s.quests[qid];
  if (!q.obj.includes(oid)) q.obj.push(oid);
}

/** Developer mode: complete a quest (rewards are granted by the next update). */
export function forceComplete(qid: string, s: State): void {
  const def = REG.questById[qid];
  if (!def) return;
  forceStart(qid, s);
  def.objectives.forEach((o) => forceObjective(qid, o.id, s));
}

/** Developer mode: forget a quest entirely. */
export function resetQuest(qid: string, s: State): void { delete s.quests[qid]; if (s.tracked === qid) s.tracked = null; }
