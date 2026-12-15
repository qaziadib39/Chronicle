import type { Area } from '../types';
import { crossroads } from './crossroads';
import { port } from './port';
import { bazaar } from './bazaar';
import { caravanserai, khanqah, warehouse, divan } from './interiors';
import type { Life } from '../life/common';
import { crossroadsLife } from '../life/crossroads';
import { portLife } from '../life/port';
import { bazaarLife } from '../life/bazaar';
import { caravanseraiLife, khanqahLife, warehouseLife, divanLife } from '../life/interiors';

const BASE: Area[] = [crossroads, port, bazaar, caravanserai, khanqah, warehouse, divan];
const LIFE: Record<string, Life> = {
  crossroads: crossroadsLife, port: portLife, bazaar: bazaarLife,
  caravanserai: caravanseraiLife, khanqah: khanqahLife, warehouse: warehouseLife, divan: divanLife,
};

/** Adds the living-world data (crowds, overheard talk, schedules...) to each place. */
function withLife(a: Area): Area {
  const { schedules, ...rest } = LIFE[a.id] ?? {};
  const out: Area = { ...a, ...rest };
  out.npcs = a.npcs.map((n) => (schedules?.[n.id] ? { ...n, schedule: schedules[n.id] } : n));
  return out;
}

export const AREA_LIST: Area[] = BASE.map(withLife);
// Schedules written in one place for an NPC living in another (e.g. Fatuma, defined in the
// warehouse, with her night spot in the port's life file) are merged here too.
for (const life of Object.values(LIFE)) for (const [id, sch] of Object.entries(life.schedules ?? {})) {
  for (const a of AREA_LIST) a.npcs = a.npcs.map((n) => (n.id === id && !n.schedule ? { ...n, schedule: sch } : n));
}
export const AREAS: Record<string, Area> = Object.fromEntries(AREA_LIST.map((a) => [a.id, a]));
/** The three outdoor places, in story order. */
export const REGIONS = ['crossroads', 'port', 'bazaar'] as const;
