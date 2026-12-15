// Overheard talk: short lines said in passing, and two-person exchanges the player can listen to.
import type { Area, BarkDef, TalkDef } from '../data/types';
import type { State } from '../state';
import { evaluate } from './conditions';

/** Lines that could be said now by any of the given speakers (NPC or crowd ids). */
export const availableBarks = (a: Area, s: State, speakers: Set<string>): BarkDef[] =>
  (a.barks ?? []).filter((b) => speakers.has(b.by) && evaluate(b.when, s));

/**
 * Picks a line to say, avoiding any bark used in the last 40 seconds, so the world doesn't repeat
 * itself. Returns null when nothing fresh is available.
 */
export function pickBark(list: BarkDef[], recent: Map<string, number>, now: number, rand: () => number = Math.random): { bark: BarkDef; line: string } | null {
  const fresh = list.filter((b) => now - (recent.get(b.id) ?? -Infinity) > 40_000);
  if (!fresh.length) return null;
  const bark = fresh[Math.floor(rand() * fresh.length)];
  recent.set(bark.id, now);
  return { bark, line: bark.lines[Math.floor(rand() * bark.lines.length)] };
}

export const heardFlag = (t: TalkDef): string => `heard_${t.id}`;

/** Exchanges whose rule holds and that the player has not yet heard to the end. */
export const availableTalks = (a: Area, s: State): TalkDef[] =>
  (a.talks ?? []).filter((t) => !s.flags[heardFlag(t)] && evaluate(t.when, s));
