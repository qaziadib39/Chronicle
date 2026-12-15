// Checks that all content fits together: every id a rule mentions exists, every flag a rule
// reads is set somewhere, and everything in the world can be reached. Used by the tests and by
// developer mode. Returns a list of problems (empty = fine).
import { GOODS } from './goods';
import { KNOWLEDGE } from './knowledge';
import type { Area, Condition, Effect } from './types';
import { AREA_LIST, AREAS } from './areas';
import { QUEST_LIST } from './quests';
import { ARTIFACTS, ARTIFACT_LIST } from './artifacts';
import { CODEX, CODEX_LIST, SOURCE_CODEX, CHALLENGE_CODEX } from './codex';
import { ACHIEVEMENT_LIST, COSMETICS, RANKS, TITLES } from './progression';
import { CHALLENGES } from './challenges';
import { SOURCES } from './sources';
import { PROP_SIZES } from './props';
import { validateLife } from './validateLife';
import { AP_TAGS } from './apTags';
import { checkTags } from './apwh-framework';
import { buildingBoxes } from './buildings';

function walkCondition(c: Condition | undefined, visit: (c: Condition) => void): void {
  if (!c) return;
  visit(c);
  if ('all' in c) c.all.forEach((x) => walkCondition(x, visit));
  else if ('any' in c) c.any.forEach((x) => walkCondition(x, visit));
  else if ('not' in c) walkCondition(c.not, visit);
}

export function validateContent(): string[] {
  const problems: string[] = [];
  const quests = Object.fromEntries(QUEST_LIST.map((q) => [q.id, q]));
  const conditions: [string, Condition | undefined][] = [];
  const effects: [string, Effect[] | undefined][] = [];
  const flagsSet = new Set<string>(), choicesSet = new Set<string>();
  const ids = new Set<string>();
  const dup = (id: string, where: string) => { if (ids.has(id)) problems.push(`Duplicate id ${id} (${where})`); ids.add(id); };

  for (const g of Object.values(GOODS)) if (g.coin) flagsSet.add(`changed_${g.id}`); // set by systems/changer.ts
  for (const a of AREA_LIST) {
    flagsSet.add(`visited_${a.id}`);
    for (const n of a.npcs) {
      dup(n.id, a.id);
      flagsSet.add(n.talkFlag ?? `talked_${n.id}`);
      if (n.offers) { conditions.push([`${n.id} offer`, n.offers.ready]); if (!CHALLENGES[n.offers.challengeId]) problems.push(`${n.id} offers unknown challenge`); }
      conditions.push([`${n.id} present`, n.present]);
      n.dialogue.forEach((d, i) => {
        conditions.push([`${n.id} node ${i}`, d.when]);
        effects.push([`${n.id} node ${i}`, d.effects]);
        if (d.once) flagsSet.add(d.once);
        d.choices?.forEach((ch, j) => effects.push([`${n.id} node ${i} choice ${j}`, ch.effects]));
      });
      if (!n.dialogue.some((d) => !d.when && !d.once)) problems.push(`${n.id} has no fallback dialogue node`);
    }
    for (const o of a.objects) { dup(o.id, a.id); if (!SOURCES[o.sourceId]) problems.push(`${o.id}: unknown source ${o.sourceId}`); }
    for (const f of a.finds) { dup(f.id, a.id); effects.push([f.id, f.effects]); conditions.push([`${f.id} visible`, f.visible]); }
    for (const e of a.exits) {
      dup(e.id, a.id);
      const to = AREAS[e.to];
      if (!to) problems.push(`${e.id}: unknown area ${e.to}`);
      else if (e.spawn[0] < 0 || e.spawn[1] < 0 || e.spawn[0] > to.w || e.spawn[1] > to.h) problems.push(`${e.id}: spawn outside ${e.to}`);
      conditions.push([`${e.id} requires`, e.requires]); conditions.push([`${e.id} visible`, e.visible]);
    }
    for (const p of a.props) if (!PROP_SIZES[p.t]) problems.push(`${a.id}: unknown prop ${p.t}`);
    problems.push(...reachability(a));
  }
  for (const q of QUEST_LIST) {
    conditions.push([`${q.id} prereq`, q.prereq]); conditions.push([`${q.id} start`, q.start]);
    q.objectives.forEach((o) => {
      conditions.push([`${q.id}.${o.id}`, o.done]);
      if (o.at && !ids.has(o.at)) problems.push(`${q.id}.${o.id}: 'at' points to unknown ${o.at}`);
    });
    q.rewards.flags?.forEach((f) => flagsSet.add(f));
    q.rewards.artifacts?.forEach((x) => { if (!ARTIFACTS[x]) problems.push(`${q.id}: unknown artifact ${x}`); });
    q.rewards.codex?.forEach((x) => { if (!CODEX[x]) problems.push(`${q.id}: unknown codex ${x}`); });
    if (q.rewards.title && !TITLES[q.rewards.title]) problems.push(`${q.id}: unknown title`);
    if (q.giver && !ids.has(q.giver)) problems.push(`${q.id}: unknown giver ${q.giver}`);
  }
  // Every quest, challenge and source carries AP framework tags with real codes.
  for (const id of [...QUEST_LIST.map((q) => q.id), ...Object.keys(CHALLENGES), ...Object.keys(SOURCES)]) {
    if (!AP_TAGS[id]?.apTopics?.length) problems.push(`${id}: no AP topic tags`);
    else problems.push(...checkTags(id, AP_TAGS[id]));
  }
  for (const id of Object.keys(AP_TAGS)) if (!quests[id] && !CHALLENGES[id] && !SOURCES[id]) problems.push(`AP tags for unknown id ${id}`);
  for (const c of Object.values(CHALLENGES)) {
    if (c.kind === 'mc') c.questions.forEach((q, i) => { if (q.options.length !== 4 || q.feedback.length !== 4 || q.correct < 0 || q.correct > 3) problems.push(`${c.id} question ${i + 1}: needs 4 options, 4 explanations and a correct answer`); });
    if (c.kind === 'saq') c.sets.forEach((set) => set.sourceIds.forEach((sid) => { if (!SOURCES[sid]) problems.push(`${c.id}: unknown source ${sid}`); }));
  }
  const life = validateLife();
  problems.push(...life.problems);
  conditions.push(...life.conditions); effects.push(...life.effects);
  life.flags.forEach((f) => flagsSet.add(f));
  // Secret quests must be started by something the player finds or hears.
  const started = new Set<string>();
  for (const [, fx] of effects) fx?.forEach((e) => { if ('startQuest' in e) started.add(e.startQuest); });
  QUEST_LIST.filter((q) => q.category === 'secret' && !started.has(q.id) && !q.start).forEach((q) => problems.push(`${q.id}: secret quest is never discovered`));

  flagsSet.add('sailed_coast'); // set in code when the player starts sailing (scenes/sailing.ts)
  for (const [where, fx] of effects) fx?.forEach((e) => {
    if ('learn' in e && !KNOWLEDGE[e.learn]) problems.push(`${where}: unknown knowledge ${e.learn}`);
    if ('flag' in e) flagsSet.add(e.flag);
    else if ('choice' in e) choicesSet.add(e.choice);
    else if ('artifact' in e && !ARTIFACTS[e.artifact]) problems.push(`${where}: unknown artifact ${e.artifact}`);
    else if ('codex' in e && !CODEX[e.codex]) problems.push(`${where}: unknown codex ${e.codex}`);
    else if ('startQuest' in e && !quests[e.startQuest]) problems.push(`${where}: unknown quest ${e.startQuest}`);
    else if ('title' in e && !TITLES[e.title]) problems.push(`${where}: unknown title ${e.title}`);
  });
  ACHIEVEMENT_LIST.forEach((a) => conditions.push([a.id, a.when]));
  RANKS.forEach((r) => conditions.push([r.title, r.earned]));
  COSMETICS.forEach((c) => conditions.push([c.id, c.unlock]));
  for (const [where, c] of conditions) walkCondition(c, (x) => {
    if ('seen' in x && !SOURCES[x.seen]) problems.push(`${where}: unknown source ${x.seen}`);
    if ('seenAll' in x) x.seenAll.forEach((s) => { if (!SOURCES[s]) problems.push(`${where}: unknown source ${s}`); });
    if ('passed' in x && !CHALLENGES[x.passed]) problems.push(`${where}: unknown challenge ${x.passed}`);
    if ('flag' in x && !flagsSet.has(x.flag)) problems.push(`${where}: flag ${x.flag} is never set`);
    if ('knows' in x && !KNOWLEDGE[x.knows]) problems.push(`${where}: unknown knowledge ${x.knows}`);
    if ('quest' in x && !quests[x.quest]) problems.push(`${where}: unknown quest ${x.quest}`);
    if ('objective' in x && !quests[x.of]?.objectives.some((o) => o.id === x.objective)) problems.push(`${where}: unknown objective ${x.of}.${x.objective}`);
    if ('artifact' in x && !ARTIFACTS[x.artifact]) problems.push(`${where}: unknown artifact ${x.artifact}`);
    if ('codex' in x && !CODEX[x.codex]) problems.push(`${where}: unknown codex ${x.codex}`);
    if ('choice' in x && !choicesSet.has(x.choice)) problems.push(`${where}: choice ${x.choice} is never made`);
    if ('allQuests' in x && !AREAS[x.allQuests]) problems.push(`${where}: unknown area ${x.allQuests}`);
    if ('best' in x && !CHALLENGES[x.best]) problems.push(`${where}: unknown challenge ${x.best}`);
  });
  ARTIFACT_LIST.forEach((a) => { if (a.codex && !CODEX[a.codex]) problems.push(`${a.id}: unknown codex ${a.codex}`); });
  CODEX_LIST.forEach((e) => e.related?.forEach((r) => { if (!CODEX[r]) problems.push(`codex ${e.id}: unknown related ${r}`); }));
  Object.values(SOURCE_CODEX).concat(Object.values(CHALLENGE_CODEX)).forEach((c) => { if (!CODEX[c]) problems.push(`unknown codex ${c}`); });
  return problems.filter(Boolean);
}

type Box = [number, number, number, number];
/** Solid rectangles in an area: prop footprints, service buildings (v0.10), water and walls. */
export function solids(a: Area): Box[] {
  const out: Box[] = [];
  for (const p of a.props) {
    const s = PROP_SIZES[p.t];
    if (s?.fw) out.push([p.x - s.fw / 2, p.y - s.fh, p.x + s.fw / 2, p.y]);
  }
  out.push(...buildingBoxes(a));
  for (const [x, y, w, h] of [...(a.water ?? []), ...(a.walls ?? [])]) out.push([x, y, x + w, y + h]);
  return out;
}

/**
 * Flood-fills the walkable ground from the spawn point on an 4 px grid (the player's feet box is
 * 12 x 8 px), then checks that every NPC, object, find and exit has a walkable cell within
 * interaction range (41 px of the point 10 px above the feet).
 */
export interface WalkGrid {
  /** True when a cell near (x, y) is walkable and reachable from the spawn point. */
  at(x: number, y: number): boolean;
  /** True when (x, y) is within interaction range of reachable ground. */
  near(x: number, y: number): boolean;
  spawnOk: boolean;
}

/** Flood-fills the walkable ground of an area from its spawn point. */
export function walkGrid(a: Area): WalkGrid {
  const boxes = solids(a);
  const G = 4, cols = Math.floor(a.w / G), rows = Math.floor(a.h / G);
  const free = (fx: number, fy: number) => {
    if (fx < 6 || fx > a.w - 6 || fy < 8 || fy > a.h) return false;
    const [x0, y0, x1, y1] = [fx - 6, fy - 8, fx + 6, fy];
    return !boxes.some(([bx0, by0, bx1, by1]) => x1 > bx0 && x0 < bx1 && y1 > by0 && y0 < by1);
  };
  const seen = new Uint8Array(cols * rows);
  const [sx, sy] = a.spawn;
  const spawnOk = free(sx, sy);
  if (spawnOk) {
    const q: number[] = [Math.floor(sx / G) + Math.floor(sy / G) * cols];
    seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop()!, cx = i % cols, cy = (i - cx) / cols;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const j = nx + ny * cols;
        if (seen[j] || !free(nx * G, ny * G)) continue;
        seen[j] = 1; q.push(j);
      }
    }
  }
  const cell = (x: number, y: number) => {
    const fx = Math.round(x / G), fy = Math.round(y / G);
    return fx >= 0 && fy >= 0 && fx < cols && fy < rows && seen[fx + fy * cols] === 1;
  };
  const near = (tx: number, ty: number) => {
    for (let dx = -40; dx <= 40; dx += G) for (let dy = -40; dy <= 40; dy += G) {
      if (Math.hypot(dx, dy) >= 41) continue;
      if (cell(tx + dx, ty + dy + 10)) return true;
    }
    return false;
  };
  const at = (x: number, y: number) => {
    for (let dx = -G; dx <= G; dx += G) for (let dy = -G; dy <= G; dy += G) if (cell(x + dx, y + dy)) return true;
    return false;
  };
  return { at, near, spawnOk };
}

/**
 * Flood-fills the walkable ground from the spawn point on an 4 px grid (the player's feet box is
 * 12 x 8 px), then checks that every NPC, object, find and exit has a walkable cell within
 * interaction range (41 px of the point 10 px above the feet).
 */
export function reachability(a: Area): string[] {
  const g = walkGrid(a);
  if (!g.spawnOk) return [`${a.id}: spawn is inside a solid`];
  const out: string[] = [];
  const pts: [string, number, number][] = [
    ...a.npcs.map((n) => [n.id, n.x, n.y - 12] as [string, number, number]),
    ...a.objects.map((o) => [o.id, o.x, o.y] as [string, number, number]),
    ...a.finds.map((f) => [f.id, f.x, f.y] as [string, number, number]),
    ...a.exits.map((e) => [e.id, e.x, e.y] as [string, number, number]),
    ...(a.services ?? []).map((sv) => [`service ${sv.kind} ${sv.label}`, sv.x, sv.y - 10] as [string, number, number]),
  ];
  for (const [id, x, y] of pts) if (!g.near(x, y)) out.push(`${a.id}: ${id} cannot be reached from the spawn point`);
  // Every arrival point must also be on reachable ground.
  for (const other of AREA_LIST) for (const e of other.exits) {
    if (e.to !== a.id) continue;
    const [ex, ey] = e.spawn;
    if (!g.at(ex, ey)) out.push(`${a.id}: arrival point from ${e.id} is not on reachable ground`);
  }
  return out;
}
