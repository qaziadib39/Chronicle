// v0.6 living world: save v3, time of day, weather, schedules, overheard talk, the inspector.
import { describe, expect, it } from 'vitest';
import { migrate, fresh, SAVE_VERSION, START_CLOCK } from '../state';
import { mergeSaves } from './merge';
import { evaluate } from './conditions';
import { partOf, advanceClock, clockText, darkness, rollWeather, setWeather, WEATHER, surfaceAt, REAL_SECONDS_PER_DAY } from './world';
import { npcPlace, locate, npcsFor, whereabouts, homeOf, npcById } from './schedule';
import { availableBarks, pickBark, availableTalks, heardFlag } from './barks';
import { inspectThing } from './inspect';
import { areaOfThing } from './navigation';
import { REG } from '../data/registry';
import { AREAS } from '../data/content';
import { partsWhere } from '../data/validateLife';
import type { TimePart } from '../data/types';

const PARTS: TimePart[] = ['morning', 'midday', 'evening', 'night'];
const at = (part: TimePart) => ({ morning: 480, midday: 780, evening: 1110, night: 1380 })[part];

describe('save versions 3 and 4', () => {
  const v1 = { xp: 120, area: 'crossroads', examined: ['ledger'], passed: ['c1'], flags: { talked_merchant: true }, updatedAt: 9 };
  const v2 = { ...v1, version: 2, quests: { cr_paper: { status: 'active', obj: ['read'], startedAt: 1 } }, artifacts: ['art_paiza'], cosmetic: 'traveler', choices: { paper_advice: 'refuse' } };
  it('upgrades v1 and v2 saves without losing anything, starting the clock in the morning', () => {
    for (const old of [v1, v2]) {
      const s = migrate(old);
      expect(s.version).toBe(SAVE_VERSION);
      expect(SAVE_VERSION).toBe(8); // v0.13: course level
      expect(s.clock).toBe(START_CLOCK);
      expect(s.xp).toBe(120);
      expect(s.examined).toEqual(['ledger']);
      expect(s.flags.talked_merchant).toBe(true);
    }
    const s2 = migrate(v2);
    expect(s2.quests.cr_paper.obj).toEqual(['read']);
    expect(s2.artifacts).toEqual(['art_paiza']);
    expect(s2.choices.paper_advice).toBe('refuse');
  });
  it('keeps a v3 clock and repairs a broken one', () => {
    expect(migrate({ version: 3, clock: 1000 }).clock).toBe(1000);
    expect(migrate({ version: 3, clock: 1500 }).clock).toBe(60);
    expect(migrate({ version: 3, clock: -30 }).clock).toBe(1410);
    expect(migrate({ version: 3, clock: 'noon' }).clock).toBe(START_CLOCK);
  });
  it('upgrades a v3 save to v4 with full bars, no coins and no clothes', () => {
    const s = migrate({ version: 3, xp: 80, clock: 1000, flags: { visited_port: true } });
    expect(s.version).toBe(SAVE_VERSION);
    expect([s.health, s.stamina, s.insight, s.coins]).toEqual([100, 100, 0, 0]);
    expect(s.wardrobe).toEqual([]);
    expect(s.weather).toEqual({});
    expect(s.xp).toBe(80);
    expect(migrate({ version: 4, health: 250, stamina: -5, coins: -3 }).health).toBe(100);
    expect(migrate({ version: 4, stamina: -5 }).stamina).toBe(0);
    expect(migrate({ version: 4, coins: -3 }).coins).toBe(0);
  });
  it('merging keeps the clock of the newer copy', () => {
    const a = { ...fresh(), clock: 100, updatedAt: 5 }, b = { ...fresh(), clock: 900, updatedAt: 50 };
    expect(mergeSaves(a, b).clock).toBe(900);
    // Coins and bars can go down, so the newer copy wins; clothing owned only ever grows.
    const c = { ...fresh(), coins: 50, wardrobe: ['hat_a'], weather: { port: 'clear' as const }, updatedAt: 5 };
    const d = { ...fresh(), coins: 20, wardrobe: ['robe_b'], weather: { port: 'rain' as const }, updatedAt: 50 };
    const m = mergeSaves(c, d);
    expect(m.coins).toBe(20);
    expect(m.wardrobe.sort()).toEqual(['hat_a', 'robe_b']);
    expect(m.weather.port).toBe('rain');
  });
});

describe('time of day', () => {
  it('splits the day into four parts', () => {
    expect(partOf(360)).toBe('morning');
    expect(partOf(659)).toBe('morning');
    expect(partOf(660)).toBe('midday');
    expect(partOf(1020)).toBe('evening');
    expect(partOf(1200)).toBe('night');
    expect(partOf(100)).toBe('night');
    expect(clockText(485)).toBe('8:05');
  });
  it('a day lasts 12 to 15 real minutes, and switching the cycle off holds midday', () => {
    expect(REAL_SECONDS_PER_DAY).toBeGreaterThanOrEqual(12 * 60);
    expect(REAL_SECONDS_PER_DAY).toBeLessThanOrEqual(15 * 60);
    const s = fresh();
    advanceClock(s, REAL_SECONDS_PER_DAY * 1000 / 4, true);
    expect(Math.round(s.clock)).toBe(START_CLOCK + 360);
    advanceClock(s, 5000, false);
    expect(s.clock).toBe(720);
    expect(partOf(s.clock)).toBe('midday');
  });
  it('is dark at night and light at noon', () => {
    expect(darkness(720)).toBe(0);
    expect(darkness(1380)).toBe(1);
    expect(darkness(1140)).toBeGreaterThan(0);
  });
  it('rules can test the time and the weather', () => {
    const s = fresh();
    s.clock = at('night');
    expect(evaluate({ time: 'night' }, s)).toBe(true);
    expect(evaluate({ time: ['morning', 'midday'] }, s)).toBe(false);
    setWeather('rain');
    expect(evaluate({ weather: 'rain' }, s)).toBe(true);
    expect(evaluate({ weather: ['fog', 'drizzle'] }, s)).toBe(false);
    setWeather('clear');
  });
  it('the validator can tell which parts of the day a time rule covers', () => {
    expect([...partsWhere({ time: 'night' })]).toEqual(['night']);
    expect([...partsWhere({ not: { time: 'night' } })]).toEqual(['morning', 'midday', 'evening']);
    expect(partsWhere({ flag: 'x' }).size).toBe(4);
  });
});

describe('weather', () => {
  it('only rolls weather that fits each place\'s climate', () => {
    let r = 0;
    const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const seen: Record<string, Set<string>> = {};
    for (const region of Object.keys(WEATHER)) {
      seen[region] = new Set();
      for (let i = 0; i < 400; i++) seen[region].add(rollWeather(region, rand));
    }
    expect([...seen.crossroads].sort()).toEqual(['clear', 'dust', 'wind']);
    expect([...seen.port].sort()).toEqual(['clear', 'rain']);
    expect([...seen.bazaar].sort()).toEqual(['clear', 'drizzle', 'fog']);
  });
});

describe('schedules', () => {
  const important = new Set<string>();
  REG.quests.forEach((q) => { if (q.giver) important.add(q.giver); q.objectives.forEach((o) => o.at && important.add(o.at)); });
  REG.areas.forEach((a) => a.npcs.forEach((n) => n.offers && important.add(n.id)));

  it('people who matter to a quest can always be found, in their own region', () => {
    for (const id of important) {
      const n = npcById[id];
      if (!n) continue; // objectives can point at objects too
      for (const part of PARTS) {
        const p = npcPlace(n, part);
        expect(REG.areaById[p.area]).toBeTruthy();
        const region = (x: string) => REG.areaById[x].parent ?? x;
        expect(region(p.area)).toBe(region(homeOf[id]));
      }
    }
  });
  it('a main-quest person is never behind a door that is closed at that time', () => {
    const s = fresh();
    for (const part of PARTS) {
      s.clock = at(part);
      for (const q of REG.quests.filter((x) => x.category === 'main')) {
        for (const id of [q.giver, ...q.objectives.map((o) => o.at)].filter((x): x is string => !!x && !!npcById[x])) {
          const area = npcPlace(npcById[id], part).area;
          const doors = REG.areas.flatMap((a) => a.exits).filter((e) => e.to === area && e.closed);
          for (const d of doors) expect(evaluate(d.closed!.when, s)).toBe(false);
        }
      }
    }
  });
  it('Layla spends the evening in the caravanserai; the journal and arrow know', () => {
    const s = fresh();
    s.clock = at('evening');
    expect(locate('merchant', s)?.area).toBe('caravanserai');
    expect(areaOfThing('merchant', s)).toBe('caravanserai');
    expect(whereabouts('merchant', s)).toMatch(/Layla is in the Caravanserai courtyard now, back in the morning/);
    s.clock = at('midday');
    expect(locate('merchant', s)?.area).toBe('crossroads');
    expect(whereabouts('merchant', s)).toBe('');
    expect(npcsFor('caravanserai').map((n) => n.id)).toContain('merchant');
  });
  it('the warehouse is locked at night, and Fatuma waits outside its door', () => {
    const s = fresh();
    s.clock = at('night');
    const door = AREAS.port.exits.find((e) => e.id === 'po_warehouse')!;
    expect(evaluate(door.closed!.when, s)).toBe(true);
    expect(locate('fatuma', s)?.area).toBe('port');
    s.clock = at('morning');
    expect(evaluate(door.closed!.when, s)).toBe(false);
    expect(locate('fatuma', s)?.area).toBe('warehouse');
  });
});

describe('overheard talk', () => {
  it('only lets people who are nearby speak, and does not repeat a line within 40 seconds', () => {
    const s = fresh();
    const a = AREAS.crossroads;
    const list = availableBarks(a, s, new Set(['cr_porter']));
    expect(list.every((b) => b.by === 'cr_porter')).toBe(true);
    const recent = new Map<string, number>();
    const first = pickBark(list, recent, 1000, () => 0)!;
    expect(first).toBeTruthy();
    const again = pickBark(list.filter((b) => b.id === first.bark.id), recent, 20_000, () => 0);
    expect(again).toBe(null);
    expect(pickBark(list.filter((b) => b.id === first.bark.id), recent, 42_000, () => 0)).toBeTruthy();
  });
  it('lines can depend on progress and on the weather', () => {
    const s = fresh();
    const ids = () => availableBarks(AREAS.crossroads, s, new Set(['davud'])).map((b) => b.id);
    expect(ids()).toEqual(['cb_davud']);
    s.quests.cr_paper = { status: 'done', obj: [], startedAt: 0 };
    expect(ids()).toEqual(['cb_davud2']);
    setWeather('rain');
    expect(availableBarks(AREAS.port, s, new Set(['pc_porter2'])).map((b) => b.id)).toEqual(['pb_porter_rain']);
    setWeather('clear');
  });
  it('an exchange is heard once, and the secret clues stop once the secret is found', () => {
    const s = fresh();
    const talks = () => availableTalks(AREAS.crossroads, s).map((t) => t.id);
    expect(talks()).toContain('ct_oak');
    s.flags[heardFlag(AREAS.crossroads.talks!.find((t) => t.id === 'ct_paper')!)] = true;
    expect(talks()).not.toContain('ct_paper');
    s.artifacts.push('art_sutra');
    expect(talks()).not.toContain('ct_oak');
  });
  it('every outdoor place has 8 to 15 background people, and overheard clues to its secrets', () => {
    for (const id of ['crossroads', 'port', 'bazaar']) {
      const a = AREAS[id];
      expect(a.crowd!.length).toBeGreaterThanOrEqual(8);
      expect(a.crowd!.length).toBeLessThanOrEqual(15);
      expect(a.talks!.length).toBeGreaterThanOrEqual(2);
      expect(a.barks!.length).toBeGreaterThanOrEqual(8);
    }
  });
});

describe('developer inspector', () => {
  it('explains which dialogue node an NPC will use and why', () => {
    const s = fresh();
    const r = inspectThing('merchant', s)!;
    expect(r.kind).toBe('NPC');
    const spoken = r.rows.filter((x) => /spoken now/.test(x.label));
    expect(spoken.length).toBe(1);
    expect(inspectThing('po_warehouse', s)!.rows.some((x) => x.label.startsWith('Closed'))).toBe(true);
    expect(inspectThing('nothing_here', s)).toBe(null);
  });
});

describe('footsteps', () => {
  it('know what the ground is made of', () => {
    // v0.12 layouts: the Crossroads square is beaten earth, its open ground dust; the forecourt is cobbled.
    expect(surfaceAt(AREAS.crossroads, 600, 400)).toBe('soft');
    expect(surfaceAt(AREAS.crossroads, 1560, 340)).toBe('stone');
    expect(surfaceAt(AREAS.crossroads, 100, 600)).toBe('sand');
    expect(surfaceAt(AREAS.bazaar, 900, 400)).toBe('stone'); // the covered street
    expect(surfaceAt(AREAS.port, 300, 610)).toBe('wood');
    expect(surfaceAt(AREAS.port, 300, 500)).toBe('sand');
    expect(surfaceAt(AREAS.caravanserai, 300, 200)).toBe('carpet');
  });
});
