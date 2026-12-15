// Where people are right now. NPC schedules move them between spots and interiors by time of day.
import type { Npc, TimePart } from '../data/types';
import type { State } from '../state';
import { REG } from '../data/registry';
import { partOf } from './world';

export interface Place { area: string; x: number; y: number }

/** The area each NPC is defined in (their home). */
export const homeOf: Record<string, string> = Object.fromEntries(REG.areas.flatMap((a) => a.npcs.map((n) => [n.id, a.id])));
export const npcById: Record<string, Npc> = Object.fromEntries(REG.areas.flatMap((a) => a.npcs.map((n) => [n.id, n])));

export function npcPlace(n: Npc, part: TimePart): Place {
  const home = homeOf[n.id];
  const s = n.schedule?.[part];
  return s ? { area: s.area ?? home, x: s.x, y: s.y } : { area: home, x: n.x, y: n.y };
}

/** Where any NPC, object, find or exit is now (NPCs follow their schedule). */
export function locate(id: string, s: State): Place | undefined {
  const n = npcById[id];
  if (n) return npcPlace(n, partOf(s.clock));
  for (const a of REG.areas) {
    const t = a.objects.find((o) => o.id === id) ?? a.finds.find((f) => f.id === id) ?? a.exits.find((e) => e.id === id);
    if (t) return { area: a.id, x: t.x, y: t.y };
  }
  return undefined;
}

/** NPCs that can ever be in this area, with their spot right now (area may differ). */
export function npcsFor(areaId: string): Npc[] {
  return REG.areas.flatMap((a) => a.npcs).filter((n) =>
    homeOf[n.id] === areaId || Object.values(n.schedule ?? {}).some((p) => (p.area ?? homeOf[n.id]) === areaId));
}

/** "In the caravanserai until evening", for the journal. Empty when the NPC is at home. */
export function whereabouts(id: string, s: State): string {
  const n = npcById[id];
  if (!n?.schedule) return '';
  const part = partOf(s.clock);
  const p = npcPlace(n, part);
  const home = homeOf[id];
  if (p.area === home) return '';
  const order: TimePart[] = ['morning', 'midday', 'evening', 'night'];
  const i = order.indexOf(part);
  let back: TimePart | undefined;
  for (let k = 1; k <= 4; k++) { const q = order[(i + k) % 4]; if (npcPlace(n, q).area === home) { back = q; break; } }
  return `${n.name} is in the ${REG.areaById[p.area]?.name ?? p.area} now${back ? `, back in the ${back}` : ''}.`;
}
