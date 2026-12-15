// Chooses what an NPC says, from data. Pure.
import type { Condition, DialogueNode, Mood, Npc } from '../data/types';
import type { State } from '../state';
import { evaluate } from './conditions';
import { REG } from '../data/registry';

export const talkFlagOf = (n: Npc): string => n.talkFlag ?? `talked_${n.id}`;

/** The first node whose rule holds and that has not been used up. */
export function pickNode(n: Npc, s: State): DialogueNode {
  return n.dialogue.find((d) => evaluate(d.when, s) && !(d.once && s.flags[d.once])) ?? { lines: ['...'] };
}

/**
 * Fills simple tokens in a line: `{count:a,b,c}` becomes how many of those sources have been
 * examined, and `{player}` the player's chosen title or "traveler".
 */
export function formatLine(line: string, s: State): string {
  return line
    .replace(/\{count:([a-z0-9_,]+)\}/g, (_, ids: string) => String(ids.split(',').filter((i) => s.examined.includes(i)).length))
    .replace(/\{player\}/g, () => (s.title ? REG.titleById[s.title]?.name ?? 'traveler' : 'traveler'));
}

/** Does this NPC have something new for the player? Drives the marker over their head. */
export function npcMarker(n: Npc, s: State): '!' | '?' | null {
  if (n.offers && evaluate(n.offers.ready, s) && !s.passed.includes(n.offers.challengeId)) return '!';
  if (!s.flags[talkFlagOf(n)]) return '!';
  // An active quest objective points at this NPC.
  for (const q of REG.quests) {
    const qs = s.quests[q.id];
    if (qs?.status !== 'active') continue;
    if (q.objectives.some((o) => o.at === n.id && !qs.obj.includes(o.id))) return '?';
  }
  // A side quest from this NPC is available but not started.
  if (REG.quests.some((q) => q.giver === n.id && q.category === 'side' && !s.quests[q.id] && evaluate(q.prereq, s))) return '?';
  const node = pickNode(n, s);
  if (node.once && !s.flags[node.once]) return '?';
  return null;
}

/** The speaker's expression: the node's own mood, else pleased when the node thanks you for a finished quest. */
export function moodOf(node: DialogueNode): Mood {
  if (node.mood) return node.mood;
  const done = (c: Condition | undefined): boolean => !!c && (('quest' in c && c.is === 'done') || ('all' in c && c.all.some(done)));
  return done(node.when) ? 'pleased' : 'neutral';
}
