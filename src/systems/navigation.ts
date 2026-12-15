// Where is an objective, and which way should the player go? Pure.
import { REG } from '../data/registry';
import { REGIONS } from '../data/areas';
import type { State } from '../state';
import { locate } from './schedule';

/** The area where an NPC, object, find or exit is now (NPCs follow their schedules). */
export function areaOfThing(id: string, s?: State): string | undefined {
  if (s) return locate(id, s)?.area;
  for (const a of REG.areas) {
    if (a.npcs.some((n) => n.id === id) || a.objects.some((o) => o.id === id) || a.finds.some((f) => f.id === id) || a.exits.some((e) => e.id === id)) return a.id;
  }
  return undefined;
}

/**
 * The exit in `here` that leads towards `target`: the door of an interior, the road towards
 * another region, or out of an interior first.
 */
export function exitToward(here: string, target: string): string | undefined {
  if (here === target) return undefined;
  const area = REG.areaById[here], goal = REG.areaById[target];
  if (!area || !goal) return undefined;
  const direct = area.exits.find((e) => e.to === target);
  if (direct) return direct.id;
  if (area.parent) return area.exits.find((e) => e.to === area.parent)?.id;
  const goalRegion = goal.parent ?? goal.id;
  if (goalRegion === here) return area.exits.find((e) => e.to === goal.id)?.id;
  const i = REGIONS.indexOf(here as never), j = REGIONS.indexOf(goalRegion as never);
  const next = REGIONS[i + Math.sign(j - i)];
  return area.exits.find((e) => e.to === next)?.id;
}
