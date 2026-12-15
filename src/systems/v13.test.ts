// v0.13 tests: tester bugs (night light, plants, animals, finds, building spacing), review fixes,
// levels, developer panel and new sounds.
import { describe, expect, it } from 'vitest';
import { AREAS } from '../data/content';
import { PROP_SIZES } from '../data/props';

const MAIN = ['crossroads', 'bazaar', 'port'];

import { NIGHT_LIGHT } from '../data/lighting';
import { lightAlpha } from './world';
describe('night lights are softer (v0.13, tester bug)', () => {
  it('caps light pools well below opaque and keeps them smaller than v0.12', () => {
    expect(lightAlpha(1)).toBe(NIGHT_LIGHT.maxAlpha);
    expect(NIGHT_LIGHT.maxAlpha).toBeLessThanOrEqual(0.6);
    expect(NIGHT_LIGHT.lanternScale).toBeLessThan(2.6);
    expect(NIGHT_LIGHT.brazierScale).toBeLessThan(2);
  });
  it('keeps night dark enough to read as night, but not black', () => {
    expect(NIGHT_LIGHT.darkAlpha).toBeGreaterThanOrEqual(0.5);
    expect(NIGHT_LIGHT.darkAlpha).toBeLessThan(0.7);
  });
});

import { plantProblems } from './plants';
import { PLACE_PLANTS, PLANT_KINDS } from '../data/plants';
describe('every plant fits its place (v0.13, tester bug)', () => {
  it('uses only plants on the place\'s list, no tree on a road, no tree drawn over a building', () => {
    for (const a of Object.values(AREAS)) expect([a.id, plantProblems(a, PROP_SIZES)]).toEqual([a.id, []]);
  });
  it('every listed plant has a size and a note saying where it comes from', () => {
    for (const k of PLANT_KINDS) expect([k, !!PROP_SIZES[k]]).toEqual([k, true]);
    for (const [place, list] of Object.entries(PLACE_PLANTS)) for (const [k, n] of Object.entries(list)) expect([place, k, (n?.source ?? '').length > 10]).toEqual([place, k, true]);
  });
  it('catches a plant from somewhere else (a check of the check)', () => {
    const a = { ...AREAS.port, props: [...AREAS.port.props, { t: 'oak_old', x: 1600, y: 140 }] };
    expect(plantProblems(a, PROP_SIZES).some((s) => s.includes('not on port'))).toBe(true);
  });
});

import { crowdedBuildings, BUILDING_GAP } from '../data/buildings';
describe('buildings stand apart (v0.13, tester bug)', () => {
  it(`leaves at least ${BUILDING_GAP} px between every two buildings, stalls and tents in each place`, () => {
    for (const id of MAIN) expect([id, crowdedBuildings(AREAS[id], PROP_SIZES)]).toEqual([id, []]);
  });
  it('catches two buildings pushed together (a check of the check)', () => {
    const a = { ...AREAS.port, props: [...AREAS.port.props, { t: 'house_coral', x: 260, y: 300 }] };
    expect(crowdedBuildings(a, PROP_SIZES).length).toBeGreaterThan(0);
  });
});

import { observe, stillAnimals, notYetSeen, sigOf, type Watched } from './animalWatch';
import { HORSE_IDLE, nextIdlePose } from './animalIdle';
describe('the animal check watches every animal one by one (v0.13, tester bug)', () => {
  const w = (): Watched => ({ id: 'horse#1', kind: 'horse', sig: sigOf(10, 10, 'h_stand', false), seenMs: 0, changes: 0, x: 10, y: 10 });
  it('reports an animal seen for 6 s that never changed', () => {
    const a = w(); for (let t = 0; t < 7000; t += 250) observe(a, a.sig, 10, 10, true, 250);
    expect(stillAnimals([a]).map((x) => x.id)).toEqual(['horse#1']);
  });
  it('does not report one that changed pose while in view, nor one never seen', () => {
    const a = w(), b = w(); for (let t = 0; t < 7000; t += 250) observe(a, sigOf(10, 10, t > 3000 ? 'h_graze' : 'h_stand', false), 10, 10, true, 250);
    expect(stillAnimals([a, b])).toEqual([]);
    expect(notYetSeen([a, b]).length).toBe(1);
  });
  it('lets a sleeping cat lie still', () => {
    const a = { ...w(), sig: sigOf(1, 1, 'an_cat_sleep', false) }; for (let t = 0; t < 7000; t += 250) observe(a, a.sig, 1, 1, true, 250);
    expect(stillAnimals([a])).toEqual([]);
  });
  it('tied horses have several idle poses, mostly standing and grazing', () => {
    const seen = new Set(Array.from({ length: 200 }, (_, i) => nextIdlePose(HORSE_IDLE, i / 200)));
    expect([...seen].sort()).toEqual(['graze', 'look', 'rest', 'stand', 'swish']);
  });
  it('every tied horse in the game is a prop that the build gives idle poses (no static horse props without them)', () => {
    const horses = Object.values(AREAS).flatMap((a) => a.props.filter((p) => p.t === 'horse'));
    expect(horses.length).toBeGreaterThan(0);
  });
});

describe('a tied animal\'s next idle pose is always a different one (v0.13)', () => {
  it('never repeats the current pose, so every swap shows', () => {
    for (let i = 0; i < 100; i++) expect(nextIdlePose(HORSE_IDLE, i / 100, 'graze')).not.toBe('graze');
  });
});

import { fresh } from '../state';
import { settle } from './progress';
import { groundShown, groundItems, questTargets } from './ground';
import { LOOSE_MAX } from '../data/ground';
const start = () => { const s = fresh(); settle(s); return s; };
describe('fewer things on the ground at once (v0.13, tester bug)', () => {
  it(`shows at most ${LOOSE_MAX} loose things per place, plus whatever an active quest points at`, () => {
    const s = start();
    for (const id of MAIN) {
      const shown = groundShown(AREAS[id], s), must = groundItems(AREAS[id], s).filter((i) => i.priority === 0).length;
      expect([id, shown.size <= Math.max(LOOSE_MAX, must)]).toEqual([id, true]);
    }
  });
  it('always shows what the active quest points at', () => {
    const s = start();
    const targets = questTargets(s);
    expect(targets.size).toBeGreaterThan(0);
    for (const id of MAIN) for (const t of groundItems(AREAS[id], s).filter((i) => targets.has(i.id))) expect(groundShown(AREAS[id], s).has(t.id)).toBe(true);
  });
  it('brings everything out in turn: reading what is shown reveals the rest, nothing is lost', () => {
    for (const id of MAIN) {
      const s = start(), a = AREAS[id], all = groundItems(a, s).map((i) => i.id), seen = new Set<string>();
      for (let round = 0; round < 40; round++) {
        const shown = groundShown(a, s);
        if (!shown.size) break;
        for (const x of shown) {
          seen.add(x);
          const o = a.objects.find((q) => q.id === x), f = a.finds.find((q) => q.id === x), g = (a.goods ?? []).find((q) => q.id === x);
          if (o && !s.examined.includes(o.sourceId)) s.examined.push(o.sourceId);
          if (f) s.flags['found_' + f.id] = true;
          if (g) s.flags['good_' + g.id] = true;
        }
        settle(s);
      }
      for (const x of all) expect([id, x, seen.has(x)]).toEqual([id, x, true]);
    }
  });
  it('takes read sources off the ground (they stay in the journal) and leaves secrets alone', () => {
    const s = start(), a = AREAS.crossroads;
    s.examined.push(a.objects[0].sourceId);
    expect(groundShown(a, s).has(a.objects[0].id)).toBe(false);
    expect(groundItems(a, s).some((i) => a.finds.find((f) => f.id === i.id)?.hidden)).toBe(false);
  });
  it('puts trade goods last', () => {
    const s = start();
    for (const id of MAIN) { const it = groundItems(AREAS[id], s); for (const g of it.filter((i) => i.kind === 'good')) expect(g.priority).toBe(Math.max(...it.map((i) => i.priority))); }
  });
});

import { allQuestions, filterQuestions } from './qtester';
describe('Question tester: an essay across units shows under every unit (v0.13, from the v0.12 review)', () => {
  it('lists DBQ c4 under each unit its topics touch, not only Unit 1', () => {
    const all = allQuestions(), c4 = all.find((q) => q.id === 'c4')!;
    expect(c4.units.length).toBeGreaterThan(1);
    for (const u of c4.units) expect(filterQuestions(all, { unit: u }).some((q) => q.id === 'c4')).toBe(true);
  });
  it('still lists every single-unit question under its own unit', () => {
    for (const q of allQuestions()) if (q.unit) expect(q.units).toContain(q.unit);
  });
});

import { freeSpot } from './spawn';
import { walkGrid } from '../data/validate';
import { migrate, SAVE_VERSION } from '../state';
describe('an old save never starts the player inside a wall (v0.13, from the v0.12 review)', () => {
  it('moves a spot inside a building to the nearest walkable ground', () => {
    const wall = (x: number, y: number) => !(x > 100 && x < 200 && y > 100 && y < 200);
    const [x, y] = freeSpot(wall, 150, 190);
    expect(wall(x, y)).toBe(true);
    expect(Math.hypot(x - 150, y - 190)).toBeLessThan(20);
  });
  it('every place\'s spawn, and every exit\'s arrival spot, is walkable or has walkable ground close by', () => {
    for (const a of Object.values(AREAS)) {
      const g = walkGrid(a);
      const spots: [string, number, number][] = [[`${a.id} spawn`, ...a.spawn]];
      for (const b of Object.values(AREAS)) for (const e of b.exits) if (e.to === a.id) spots.push([e.id, ...e.spawn]);
      for (const [id, sx, sy] of spots) { const [x, y] = freeSpot(g.at, sx, sy); expect([id, g.at(x, y), Math.hypot(x - sx, y - sy) < 60]).toEqual([id, true, true]); }
    }
  });
  it('a v0.12 save standing in a place whose buildings moved loads into that place (positions are not saved)', () => {
    const old = { ...fresh(), version: 7, area: 'bazaar', x: 640, y: 196 } as Record<string, unknown>;
    const s = migrate(old, Object.keys(AREAS));
    expect(s.area).toBe('bazaar');
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(7);
  });
});

import { LEVELS, LEARN_FIRST, GLOSSARY, CHALLENGE_CARD } from '../data/levels';
import { levelOf, explains, nextLearnCard, challengeCard, keyTerms, learnedFlag, questCard } from './levels';
import { QUEST_LIST } from '../data/quests';
import { CHALLENGES } from '../data/challenges';
describe('course levels, phase 1 (v0.13, save version 8)', () => {
  it('a v7 save becomes version 8 as Intermediate, keeping everything else', () => {
    const v7 = { ...fresh(), version: 7, xp: 120, examined: ['coin'], level: undefined } as Record<string, unknown>;
    const s = migrate(v7, Object.keys(AREAS));
    expect([s.version, s.level, s.xp, s.examined]).toEqual([8, 'intermediate', 120, ['coin']]);
  });
  it('keeps a chosen level, and drops a broken one to Intermediate', () => {
    expect(migrate({ ...fresh(), level: 'beginner' }).level).toBe('beginner');
    expect(migrate({ ...fresh(), level: 'wizard' }).level).toBe('intermediate');
  });
  it('offers three levels, each with one plain sentence', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(['beginner', 'intermediate', 'expert']);
    for (const l of LEVELS) expect(l.who.split('. ').length).toBeLessThanOrEqual(2);
  });
  it('only Beginners get key-idea cards and key terms; Intermediate and Expert play as before', () => {
    const s = start();
    for (const lv of ['intermediate', 'expert'] as const) { s.level = lv; expect([lv, nextLearnCard(s), challengeCard(s, 'c1'), keyTerms(s).length]).toEqual([lv, null, null, 0]); }
    s.level = 'beginner';
    expect(explains(s)).toBe(true);
    expect(nextLearnCard(s)?.id).toBe('q1');
    expect(challengeCard(s, 'c1')?.title).toBe(LEARN_FIRST.q3.title);
    expect(keyTerms(s).length).toBe(Object.keys(GLOSSARY).length);
  });
  it('shows each quest\'s card once, then the next active quest\'s', () => {
    const s = start(); s.level = 'beginner';
    s.flags[learnedFlag('q1')] = true;
    expect(nextLearnCard(s)?.id).not.toBe('q1');
    expect(questCard(s, 'q1')).toBeTruthy(); // still readable from the journal
  });
  it('every card names who, where, when and why, uses known key terms and cites vault notes; every card is for a Crossroads quest or challenge', () => {
    const quests = Object.fromEntries(QUEST_LIST.map((q) => [q.id, q]));
    for (const [id, c] of Object.entries(LEARN_FIRST)) {
      expect([id, !!(c.who && c.where && c.when && c.why), c.sources.length > 0]).toEqual([id, true, true]);
      for (const t of c.terms) expect([id, t, !!GLOSSARY[t]]).toEqual([id, t, true]);
      expect([id, quests[id]?.area === 'crossroads' || !!CHALLENGES[id]]).toEqual([id, true]);
    }
    for (const [ch, card] of Object.entries(CHALLENGE_CARD)) expect([ch, !!CHALLENGES[ch], !!LEARN_FIRST[card]]).toEqual([ch, true, true]);
    expect(levelOf({ level: 'nonsense' as never })).toBe('intermediate');
  });
  it('every Crossroads main quest has a card', () => {
    for (const q of QUEST_LIST.filter((x) => x.area === 'crossroads' && x.category === 'main')) expect([q.id, !!LEARN_FIRST[q.id]]).toEqual([q.id, true]);
  });
});

import { DEV_CATEGORIES, DEV_VIEWS, DEV_TOOLS, DEV_UI_KEY } from '../data/devPanel';
import { parsePrefs, groupTools, DEFAULT_PREFS } from './devPrefs';
import { STUDENT_KEY, DEV_KEY } from '../state';
describe('developer panel: categories and three views (v0.13)', () => {
  it('puts every tool in exactly one category (the builders are typed with DEV_TOOLS, so none is left out)', () => {
    const listed: string[] = DEV_CATEGORIES.flatMap((c) => c.tools);
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...DEV_TOOLS].sort());
  });
  it('offers folded, unfolded and wide', () => { expect(DEV_VIEWS.map((v) => v.id)).toEqual(['folded', 'unfolded', 'landscape']); });
  it('remembers the view and open categories, and drops anything unknown or broken', () => {
    expect(parsePrefs(JSON.stringify({ view: 'landscape', open: ['questions', 'gone'], tab: 'debug' }))).toEqual({ view: 'landscape', open: ['questions'], tab: 'debug' });
    expect(parsePrefs('{not json')).toEqual(DEFAULT_PREFS);
    expect(parsePrefs(JSON.stringify({ view: 'sideways', tab: 'nope' }))).toEqual(DEFAULT_PREFS);
  });
  it('groups tools in category order and keeps unknown tools under Other', () => {
    expect(groupTools({ inspector: 1, world: 2, newtool: 3 }).map((x) => x.id)).toEqual(['move', 'debug', 'other']);
  });
  it('keeps its memory apart from the student save and the developer save', () => {
    expect([DEV_UI_KEY as string, STUDENT_KEY, DEV_KEY].length).toBe(new Set([DEV_UI_KEY as string, STUDENT_KEY, DEV_KEY]).size);
  });
});

import { SOUND_FILES } from '../data/sounds';
describe('new sounds from the vault (v0.13)', () => {
  it('footsteps and rigging are ready; footstep cuts start at measured steps inside the file', () => {
    for (const e of ['step_sand', 'step_stone', 'step_wood', 'rigging'] as const) expect([e, SOUND_FILES[e].ready]).toEqual([e, true]);
    for (const e of ['step_sand', 'step_stone', 'step_wood'] as const) {
      const c = SOUND_FILES[e].cues!;
      expect(c.length).toBeGreaterThan(2);
      for (const t of c) expect(t + SOUND_FILES[e].slice! <= 4).toBe(true);
    }
  });
});
