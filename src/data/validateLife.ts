// Checks the living-world data: schedules, crowds, overheard talk, critters and sounds.
// Rules checked:
// - an NPC's scheduled spots stay in its home region and are on reachable ground;
// - an NPC that gives a quest, offers a challenge or is a quest objective is never behind a
//   time-closed door for more than one part of the day;
// - crowd paths run over reachable ground, and outdoor places have 8 to 15 background people;
// - every bark and talk is spoken by someone who can be in that place.
import { GOODS } from './goods';
import type { Area, Condition, Effect, TimePart } from './types';
import { AREA_LIST, AREAS } from './areas';
import { QUEST_LIST } from './quests';
import { walkGrid, type WalkGrid } from './validate';

const PARTS: TimePart[] = ['morning', 'midday', 'evening', 'night'];
const CRITTERS = new Set(['bird', 'gull', 'cat', 'goat', 'horse', 'donkey', 'sheep', 'chicken', 'dog', 'crab', 'pigeon']);
const SOUNDS = new Set(['wind', 'bells', 'waves', 'gulls', 'rigging', 'fountain', 'street', 'fire', 'horses', 'pigeons', 'hall']);

/** Parts of the day for which a condition that only tests the time could be true. */
export function partsWhere(c: Condition | undefined): Set<TimePart> {
  if (!c) return new Set(PARTS);
  if ('time' in c) return new Set(Array.isArray(c.time) ? c.time : [c.time]);
  if ('not' in c) { const inner = partsWhere(c.not); return new Set(PARTS.filter((p) => !inner.has(p) || !onlyTime(c.not))); }
  if ('all' in c) return c.all.reduce((acc, x) => new Set([...acc].filter((p) => partsWhere(x).has(p))), new Set(PARTS));
  if ('any' in c) return c.any.reduce((acc, x) => new Set([...acc, ...partsWhere(x)]), new Set<TimePart>());
  return new Set(PARTS); // other conditions may hold at any time
}
const onlyTime = (c: Condition): boolean => 'time' in c || ('all' in c && c.all.every(onlyTime)) || ('any' in c && c.any.every(onlyTime)) || ('not' in c && onlyTime(c.not));

export function validateLife(): { problems: string[]; conditions: [string, Condition | undefined][]; effects: [string, Effect[] | undefined][]; flags: string[] } {
  const problems: string[] = [], conditions: [string, Condition | undefined][] = [], effects: [string, Effect[] | undefined][] = [], flags: string[] = [];
  const grids: Record<string, WalkGrid> = {};
  const grid = (a: Area) => (grids[a.id] ??= walkGrid(a));
  const region = (id: string) => AREAS[id]?.parent ?? id;
  const homeOf: Record<string, string> = {};
  for (const a of AREA_LIST) for (const n of a.npcs) homeOf[n.id] = a.id;
  const important = new Set<string>();
  for (const q of QUEST_LIST) { if (q.giver) important.add(q.giver); q.objectives.forEach((o) => o.at && important.add(o.at)); }
  for (const a of AREA_LIST) for (const n of a.npcs) if (n.offers) important.add(n.id);
  const ids = new Set<string>();

  // Where each area can be entered from, and when its door is shut.
  const closedParts: Record<string, Set<TimePart>> = {};
  for (const a of AREA_LIST) for (const e of a.exits) {
    if (!e.closed) continue;
    conditions.push([`${e.id} closed`, e.closed.when]);
    const shut = partsWhere(e.closed.when);
    if (shut.size === 4) problems.push(`${e.id}: closed at every time of day`);
    closedParts[e.to] = shut;
  }

  for (const a of AREA_LIST) {
    // Schedules
    for (const n of a.npcs) {
      for (const [part, spot] of Object.entries(n.schedule ?? {})) {
        if (!PARTS.includes(part as TimePart)) { problems.push(`${n.id}: unknown time ${part}`); continue; }
        const area = AREAS[spot.area ?? a.id];
        if (!area) { problems.push(`${n.id}: schedule goes to unknown area ${spot.area}`); continue; }
        if (region(area.id) !== region(a.id)) problems.push(`${n.id}: schedule leaves its region (${area.id})`);
        if (!grid(area).near(spot.x, spot.y - 12)) problems.push(`${n.id}: ${part} spot in ${area.id} cannot be reached`);
      }
      if (important.has(n.id)) {
        let blocked = 0;
        for (const p of PARTS) {
          const at = n.schedule?.[p]?.area ?? (n.schedule?.[p] ? a.id : a.id);
          if (closedParts[at]?.has(p)) blocked++;
        }
        if (blocked > 1) problems.push(`${n.id}: behind a closed door for ${blocked} parts of the day`);
      }
    }
    // Crowds
    const speakers = new Set<string>();
    for (const n of AREA_LIST.flatMap((x) => x.npcs)) {
      const places = [homeOf[n.id], ...Object.values(n.schedule ?? {}).map((s) => s.area ?? homeOf[n.id])];
      if (places.includes(a.id)) speakers.add(n.id);
    }
    const crowd = a.crowd ?? [];
    if (!a.interior && (crowd.length < 8 || crowd.length > 15)) problems.push(`${a.id}: ${crowd.length} background people (want 8 to 15)`);
    if (!a.interior && crowd.filter((c) => c.chat?.length).length < 10) problems.push(`${a.id}: fewer than 10 ordinary people to chat with`);
    for (const c of crowd) {
      if (ids.has(c.id) || homeOf[c.id]) problems.push(`Duplicate id ${c.id}`);
      ids.add(c.id); speakers.add(c.id);
      if (!c.role.trim()) problems.push(`${c.id}: missing role`);
      if (!c.path.length) problems.push(`${c.id}: empty path`);
      conditions.push([`${c.id} when`, c.when]);
      (c.chat ?? []).forEach((x, i) => { conditions.push([`${c.id} chat ${i}`, x.when]); if (!x.lines.length) problems.push(`${c.id}: empty chat`); });
      const pts = [...c.path, ...(c.path.length > 2 ? [c.path[0]] : [])];
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i];
        if (!grid(a).at(x, y)) { problems.push(`${a.id}: ${c.id} stands or walks on blocked ground at ${x},${y}`); break; }
        if (i === 0) continue;
        const [px, py] = pts[i - 1], steps = Math.ceil(Math.hypot(x - px, y - py) / 8);
        let bad = false;
        for (let k = 1; k < steps && !bad; k++) {
          const sx = px + ((x - px) * k) / steps, sy = py + ((y - py) * k) / steps;
          if (!grid(a).at(sx, sy)) { problems.push(`${a.id}: ${c.id} walks through something near ${Math.round(sx)},${Math.round(sy)}`); bad = true; }
        }
        if (bad) break;
      }
    }
    // Barks and talks
    for (const b of a.barks ?? []) {
      if (ids.has(b.id)) problems.push(`Duplicate id ${b.id}`);
      ids.add(b.id);
      if (!speakers.has(b.by)) problems.push(`${b.id}: ${b.by} is never in ${a.id}`);
      if (!b.lines.length) problems.push(`${b.id}: no lines`);
      conditions.push([`${b.id} when`, b.when]);
    }
    for (const t of a.talks ?? []) {
      if (ids.has(t.id)) problems.push(`Duplicate id ${t.id}`);
      ids.add(t.id);
      if (!speakers.has(t.a) || !speakers.has(t.b)) problems.push(`${t.id}: a speaker is never in ${a.id}`);
      if (t.lines.length < 2) problems.push(`${t.id}: a talk needs at least two lines`);
      conditions.push([`${t.id} when`, t.when]);
      effects.push([t.id, t.effects]);
      flags.push(`heard_${t.id}`);
    }
    for (const c of a.critters ?? []) {
      if (!CRITTERS.has(c.kind)) problems.push(`${a.id}: unknown critter ${c.kind}`);
      if (c.x < 0 || c.y < 0 || c.x > a.w || c.y > a.h) problems.push(`${a.id}: ${c.kind} outside the map`);
      else if (!['bird', 'gull', 'pigeon'].includes(c.kind) && !grid(a).at(c.x, c.y)) problems.push(`${a.id}: ${c.kind} at ${c.x},${c.y} is not on walkable ground`);
      conditions.push([`${a.id} ${c.kind}`, c.when]);
    }
    if (a.sail) {
      const [ix, iy, iw, ih] = a.sail.island;
      const inWater = (x: number, y: number) => (a.water ?? []).some(([wx, wy, ww, wh]) => x >= wx && x <= wx + ww && y >= wy && y <= wy + wh);
      if (![[ix, iy], [ix + iw, iy + ih]].every(([x, y]) => inWater(x, y))) problems.push(`${a.id}: the sailing sandbar is not out in the water`);
      if (!inWater(...a.sail.start)) problems.push(`${a.id}: the boat does not start on water`);
      if (!(a.services ?? []).some((x) => x.kind === 'boat')) problems.push(`${a.id}: sailing data but no boat to hire`);
      conditions.push([`${a.id} sail fisher`, a.sail.fisher.when]);
      effects.push([`${a.id} sail find`, a.sail.find.effects]);
    }
    for (const sv of a.services ?? []) {
      if (!grid(a).near(sv.x, sv.y)) problems.push(`${a.id}: service "${sv.label}" cannot be reached`);
      if (sv.cost < 0) problems.push(`${a.id}: service "${sv.label}" has a negative cost`);
    }
    for (const sp of a.spots ?? []) {
      if (!grid(a).near(sp.x, sp.y)) problems.push(`${a.id}: "${sp.label}" cannot be reached`);
      if (sp.text.length < 20) problems.push(`${a.id}: "${sp.label}" needs a description`);
    }
    for (const gs of a.goods ?? []) {
      if (!GOODS[gs.good]) problems.push(`${a.id}: unknown good ${gs.good}`);
      if (!grid(a).near(gs.x, gs.y)) problems.push(`${a.id}: good ${gs.id} cannot be reached`);
    }
    for (const s of a.sounds ?? []) {
      if (!SOUNDS.has(s.kind)) problems.push(`${a.id}: unknown sound ${s.kind}`);
      if (s.x !== undefined && (s.x < 0 || s.x > a.w || (s.y ?? 0) < 0 || (s.y ?? 0) > a.h)) problems.push(`${a.id}: sound ${s.kind} outside the map`);
    }
  }
  // Nobody can get stuck for lack of money: every region has a free place to sleep.
  for (const r of new Set(AREA_LIST.map((a) => region(a.id)))) {
    if (!AREA_LIST.some((a) => region(a.id) === r && (a.services ?? []).some((x) => x.kind === 'bed' && x.cost === 0))) problems.push(`${r}: no free place to sleep`);
  }
  return { problems, conditions, effects, flags };
}
