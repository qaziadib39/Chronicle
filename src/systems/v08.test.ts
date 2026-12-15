// v0.8 rules: recorded sounds with code fallback, and the other v0.8 systems as they are added.
import { describe, it, expect } from 'vitest';
import { SOUND_FILES, BED_FOR, fileFor, type SoundEvent } from '../data/sounds';

describe('v0.8 sounds', () => {
  it('a sound plays from its file only when marked ready; the rest fall back (files: scripts/check-sounds.mjs)', () => {
    for (const [e, f] of Object.entries(SOUND_FILES) as [SoundEvent, (typeof SOUND_FILES)[SoundEvent]][]) {
      expect(fileFor(e)).toBe(f.ready ? f : null);
      expect(f.page).toMatch(/^https:\/\/sfxmint\.com\/sounds\//);
    }
  });
  it('file names are unique, beds loop with a crossfade, and one-shots do not', () => {
    const files = Object.values(SOUND_FILES).map((f) => f.file);
    expect(new Set(files).size).toBe(files.length);
    for (const [e, f] of Object.entries(SOUND_FILES)) expect(!!f.loop, e).toBe(e.startsWith('bed_'));
    for (const e of Object.values(BED_FOR)) expect(e!.startsWith('bed_')).toBe(true);
  });
  it('the three places have their recorded beds', () => {
    expect(['bed_wind', 'bed_waves', 'bed_street'].every((e) => SOUND_FILES[e as SoundEvent].ready)).toBe(true);
  });
});

import { ramp, PALETTES, luminance, hex2hsv } from '../gfx/palettes';

describe('v0.8 palettes', () => {
  it('ramps go from dark to light, with shadows leaning cool and highlights leaning warm', () => {
    for (const p of Object.values(PALETTES)) for (const r of Object.values(p.ramps)) {
      const L = r.map(luminance);
      expect(L[0] < L[1] && L[1] < L[2] && L[2] <= L[3] + 1e-9).toBe(true);
    }
    // Brick and sea: shadows turn toward blue-purple (250°), highlights toward yellow (55°).
    const dist = (h: number, to: number) => Math.abs(((h - to + 540) % 360) - 180);
    for (const c of ['#c98a4b', '#1f8a8c']) {
      const [d, , base, hi] = ramp(c), hue = (x: string) => hex2hsv(x)[0];
      expect(dist(hue(d), 250)).toBeLessThan(dist(hue(base), 250));
      expect(dist(hue(hi), 55)).toBeLessThan(dist(hue(base), 55));
    }
  });
  it('each place has a dark, non-black outline and an accent that stands out from its ground', () => {
    for (const p of Object.values(PALETTES)) {
      expect(p.outline).not.toBe('#000000');
      expect(luminance(p.outline)).toBeLessThan(0.03);
      expect(Math.abs(luminance(p.accent) - luminance(p.ramps.plant[1]))).toBeGreaterThan(0.25);
    }
  });
});

import { segmentFills } from '../ui/hudBars';

describe('v0.8 HUD bars', () => {
  it('splits a value across segments, never past full or below empty', () => {
    expect(segmentFills(100, 100, 5)).toEqual([1, 1, 1, 1, 1]);
    expect(segmentFills(0, 100, 5)).toEqual([0, 0, 0, 0, 0]);
    expect(segmentFills(50, 100, 5).map((x) => +x.toFixed(2))).toEqual([1, 1, 0.5, 0, 0]);
    expect(segmentFills(150, 100, 5)).toEqual([1, 1, 1, 1, 1]);
    expect(segmentFills(-5, 100, 6).every((x) => x === 0)).toBe(true);
  });
});

import { greyPixels, cvdPixels, maskDiff, alikePairs } from '../gfx/readability';

describe('v0.8 readability checks', () => {
  it('greyscale keeps brightness; colour-blind simulation keeps grey as grey', () => {
    const px = new Uint8ClampedArray([255, 0, 0, 255, 128, 128, 128, 255]);
    greyPixels(px);
    expect(px[0]).toBe(px[1]); expect(px[4]).toBe(128);
    const grey = new Uint8ClampedArray([100, 100, 100, 255]);
    cvdPixels(grey, 'deuteranopia');
    expect(Math.abs(grey[0] - 100) + Math.abs(grey[1] - 100) + Math.abs(grey[2] - 100)).toBeLessThan(4);
  });
  it('finds look-alike silhouettes and passes different ones', () => {
    const a = new Uint8Array([1, 1, 1, 1, 0, 0, 0, 0]), b = new Uint8Array([1, 1, 1, 1, 0, 0, 0, 0]), c = new Uint8Array([1, 1, 0, 0, 1, 1, 0, 0]);
    expect(maskDiff(a, b)).toBe(0);
    expect(maskDiff(a, c)).toBeGreaterThan(0.5);
    expect(alikePairs([{ name: 'A', masks: [a] }, { name: 'B', masks: [b] }, { name: 'C', masks: [c] }])).toEqual([['A', 'B', 0]]);
  });
});

import { moodOf } from './dialogue';
import { bazaar } from '../data/areas/bazaar';
describe('portrait moods', () => {
  it('uses the node mood, else pleased after a done quest, else neutral', () => {
    expect(moodOf({ lines: ['x'] })).toBe('neutral');
    expect(moodOf({ when: { quest: 'q', is: 'done' }, lines: ['x'] })).toBe('pleased');
    expect(moodOf({ when: { quest: 'q', is: 'done' }, mood: 'worried', lines: ['x'] })).toBe('worried');
    const ahmed = bazaar.npcs.find((n) => n.id === 'ahmed')!;
    expect(ahmed.dialogue.filter((d) => d.mood === 'worried').length).toBe(2);
  });
});

import { fresh } from '../state';
import { planJourney, takeJourney, acceptEvent, routeBetween } from './travel';
import { ROUTES, PLACES } from '../data/travel';
import { AREAS, REGIONS } from '../data/content';
import { walkGrid } from '../data/validate';
import { REG } from '../data/registry';
describe('fast travel', () => {
  const ready = () => { const s = fresh(); s.coins = 20; s.clock = 1300; REGIONS.forEach((r) => (s.flags['visited_' + r] = true)); return s; };
  it('joins every pair of places with one route that has a source, events and arrival points', () => {
    for (const a of REGIONS) for (const b of REGIONS) if (a !== b) expect(routeBetween(a, b)).toBeTruthy();
    for (const r of ROUTES) {
      expect(r.source.url).toMatch(/^https:\/\//);
      expect(r.events.length).toBeGreaterThan(0);
      for (const end of r.ends) {
        const [x, y] = r.arrive[end];
        expect(walkGrid(AREAS[end]).at(x, y)).toBe(true);
      }
      for (const e of r.events) for (const fx of e.effects) if ('codex' in fx) expect(REG.codexById[fx.codex]).toBeTruthy();
    }
  });
  it('refuses places not yet reached on foot, and says how to get there', () => {
    const s = fresh(); s.coins = 20;
    const j = planJourney(s, 'crossroads', 'bazaar', true, 0.9);
    expect('why' in j && j.why).toContain(PLACES.bazaar.onFoot);
    expect('why' in planJourney(ready(), 'port', 'port', true, 0.9)).toBe(true);
  });
  it('charges the route cost, moves the clock and arrives at the route gate', () => {
    const s = ready();
    const j = planJourney(s, 'crossroads', 'port', true, 0.9);
    if ('why' in j) throw new Error(j.why);
    expect([j.cost, j.hours, j.event]).toEqual([5, 6, null]);
    takeJourney(s, j);
    expect([s.coins, s.clock, s.area]).toEqual([15, (1300 + 360) % 1440, 'port']);
    expect(j.arrive).toEqual(routeBetween('crossroads', 'port')!.arrive.port);
  });
  it('lets anyone without money work their passage: free and twice as long', () => {
    const s = ready(); s.coins = 0;
    expect('why' in planJourney(s, 'port', 'bazaar', true, 0.9)).toBe(true);
    const j = planJourney(s, 'port', 'bazaar', false, 0.9);
    if ('why' in j) throw new Error(j.why);
    expect([j.cost, j.hours]).toEqual([0, 12]);
  });
  it('offers each route event once, and accepting it gives its reward', () => {
    const s = ready();
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const j = planJourney(s, 'crossroads', 'bazaar', false, 0.1);
      if ('why' in j) throw new Error(j.why);
      if (j.event) { seen.add(j.event.id); acceptEvent(s, j.event); }
      takeJourney(s, j); s.area = 'crossroads';
    }
    expect([...seen].sort()).toEqual(['erzurum_inn', 'trebizond_bales']);
    expect(s.codex).toContain('caravanserai');
    expect(s.coins).toBe(22);
  });
});

import { migrate, SAVE_VERSION } from '../state';
import { evaluate } from './conditions';
import { applyEffects } from './rewards';
describe('save version 5: the knowledge set', () => {
  it('upgrades a v4 save, keeping everything and crediting what the player already learned', () => {
    const v4 = { version: 4, xp: 120, coins: 9, examined: ['battuta_kilwa'], flags: { yakub_akce: true, talked_yakub: true }, choices: { wind_advice: 'now' },
      quests: { po_wind: { status: 'done', obj: [], startedAt: 1 } }, records: { c1: { attempts: 2, best: 3, max: 4, passed: false } }, future: 'kept' };
    const s = migrate(v4);
    expect(s.version).toBe(SAVE_VERSION);
    expect([s.xp, s.coins, s.records.c1.best, (s as unknown as { future: string }).future]).toEqual([120, 9, 3, 'kept']);
    expect([...s.knowledge].sort()).toEqual(['akce_debased', 'exchange', 'kilwa_gold', 'monsoon_winds']);
  });
  it('does not re-derive knowledge for a v5 save, and drops non-strings', () => {
    expect(migrate({ version: 5, examined: ['battuta_kilwa'], knowledge: ['exchange', 7] }).knowledge).toEqual(['exchange']);
  });
  it('learning is a condition, happens once, and says what was learned', () => {
    const s = fresh();
    expect(evaluate({ knows: 'kilwa_gold' }, s)).toBe(false);
    expect(applyEffects([{ learn: 'kilwa_gold' }], s)[0].text).toMatch(/You now know: .*Sofala/);
    expect(applyEffects([{ learn: 'kilwa_gold' }], s)).toEqual([]);
    expect(evaluate({ knows: 'kilwa_gold' }, s)).toBe(true);
  });
});

import { mergeSaves } from './merge';
describe('merging v5 saves', () => {
  it('unions knowledge and keeps the newer copy\'s last attempt', () => {
    const a = { version: 5, updatedAt: 2, knowledge: ['exchange'], records: { c1: { attempts: 2, best: 3, max: 4, passed: false, last: { score: 1, max: 4 } } } };
    const b = { version: 5, updatedAt: 1, knowledge: ['kilwa_gold'], records: { c1: { attempts: 1, best: 2, max: 4, passed: false, last: { score: 2, max: 4 } } } };
    const m = mergeSaves(a, b);
    expect([...m.knowledge].sort()).toEqual(['exchange', 'kilwa_gold']);
    expect(m.records.c1.last).toEqual({ score: 1, max: 4 });
  });
});

import { paceOrder, howScored, verbOf, lastAttempt } from './taskinfo';
import { CHALLENGES } from '../data/content';
describe('show the rules first, the last attempt, and pacing', () => {
  it('orders a set easy, harder, a breather, then the hardest', () => {
    expect(paceOrder([3, 1, 2, 1])).toEqual([1, 2, 3, 0]);
    expect(paceOrder([2, 2, 2])).toEqual([0, 1, 2]);
    expect(paceOrder([3, 3, 2, 2]).length).toBe(4);
  });
  it('every challenge has a verb and scoring rows; every MC question has a level', () => {
    for (const c of Object.values(CHALLENGES)) {
      expect(['Identify', 'Compare', 'Source', 'Explain']).toContain(verbOf(c));
      expect(howScored(c).length).toBeGreaterThan(1);
      if (c.kind === 'mc') expect(c.questions.every((q) => q.level)).toBe(true);
    }
  });
  it('describes the last attempt with its rubric rows', () => {
    expect(lastAttempt(undefined)).toBe(null);
    expect(lastAttempt({ attempts: 1, best: 3, max: 7, passed: false, last: { score: 3, max: 7, rows: { 'Thesis / claim': [1, 1] } } })).toBe('Last time: 3/7. Thesis / claim 1/1.');
  });
});

import { markDay, newFlow, noteCoins, dayLedger } from './ledger';
describe('end-of-day ledger', () => {
  it('counts coins in and out, sources read, knowledge learned and who is waiting', () => {
    const s = fresh(); s.coins = 10;
    const start = markDay(s), flow = newFlow();
    noteCoins(flow, 10); noteCoins(flow, 4); noteCoins(flow, 9);
    s.coins = 9; s.examined.push('battuta_kilwa'); s.knowledge.push('kilwa_gold'); s.codex.push('kilwa');
    s.quests.po_share = { status: 'active', obj: [], startedAt: 1 }; s.area = 'port';
    const lines = dayLedger(start, s, flow);
    expect(lines[0]).toBe('Coins: 5 earned, 6 spent. You have 9.');
    expect(lines[1]).toMatch(/Ibn Battuta on Kilwa/);
    expect(lines[2]).toMatch(/Sofala.*Encyclopedia: Kilwa/);
    expect(lines[3]).toMatch(/Mwana Zena is waiting on you \(The Sultan's Share\)/);
    expect(lines.join(' ')).not.toMatch(/!|only|failed|lazy/i);
  });
});

import { searchArchive } from './archive';
describe('archive search', () => {
  it('finds read sources, unlocked entries, knowledge and started quests, and nothing unread', () => {
    const s = fresh();
    expect(searchArchive('gold', s)).toEqual([]);
    s.examined.push('battuta_kilwa'); s.codex.push('kilwa'); s.knowledge.push('kilwa_gold');
    s.quests.po_gold = { status: 'active', obj: [], startedAt: 1 };
    const kinds = searchArchive('GOLD', s).map((h) => h.kind).sort();
    expect(kinds).toEqual(['codex', 'knowledge', 'quest', 'source']);
    expect(searchArchive('g', s)).toEqual([]);
  });
});

import { pickUp, offers, sell } from './trade';
import { GOODS } from '../data/goods';
import { SOURCES } from '../data/content';
import { ARTIFACTS } from '../data/artifacts';
describe('selling found goods', () => {
  it('picks each good up once and sells it at its fixed price', () => {
    const s = fresh();
    const spot = { id: 'x', good: 'coffee', x: 0, y: 0 };
    expect(pickUp(s, spot)).toMatch(/coffee/);
    expect(pickUp(s, spot)).toBe(null);
    pickUp(s, { id: 'y', good: 'coffee', x: 0, y: 0 });
    expect(offers(s)).toEqual([{ id: 'coffee', n: 2, each: GOODS.coffee.price }]);
    expect(sell(s, 'coffee')).toBe(2 * GOODS.coffee.price);
    expect([s.coins, offers(s)]).toEqual([4, []]);
    expect(sell(s, 'coffee')).toBe(0);
  });
  it('only goods can be sold: none is a source, artifact or quest item, and every place has goods and a merchant', () => {
    for (const id of Object.keys(GOODS)) { expect(SOURCES[id]).toBeUndefined(); expect(ARTIFACTS[id]).toBeUndefined(); }
    const s = fresh(); s.artifacts.push('art_akce'); s.goods = { art_akce: 1 } as Record<string, number>;
    expect(offers(s)).toEqual([]);
    for (const r of REGIONS) {
      expect((AREAS[r].goods ?? []).length).toBeGreaterThan(1);
      expect((AREAS[r].services ?? []).some((x) => x.kind === 'sell')).toBe(true);
    }
  });
});

import { findPath } from './pathfind';
describe('animal pathfinding (A*)', () => {
  // A wall at x 40-48 from y 0 to 72, with a gap below it.
  const free = (x: number, y: number) => !(x >= 40 && x < 48 && y < 72) && x >= 0 && y >= 0 && x < 120 && y < 120;
  it('goes round a wall and every step is on free ground', () => {
    const p = findPath(free, [10, 10], [100, 10])!;
    expect(p).not.toBe(null);
    expect(p[p.length - 1]).toEqual([100, 10]);
    expect(p.every(([x, y]) => free(x, y))).toBe(true);
    expect(Math.max(...p.map(([, y]) => y))).toBeGreaterThanOrEqual(72);
  });
  it('gives up on unreachable or blocked goals, and within its cap', () => {
    expect(findPath(free, [10, 10], [44, 10])).toBe(null);
    const boxed = (x: number, y: number) => (x < 30 || x >= 60) && x >= 0 && y >= 0 && x < 120 && y < 120;
    expect(findPath(boxed, [10, 10], [100, 10])).toBe(null);
    expect(findPath(free, [10, 10], [100, 10], 8, 5)).toBe(null);
  });
});

import { stepDone, wantsTutorial, TUTORIAL } from './tutorial';
describe('first-minute tutorial', () => {
  const seen = { moved: 0, talked: false, journal: false, msInStep: 0 };
  it('teaches move, talk, journal and the arrow, each done by doing it', () => {
    expect(TUTORIAL.map((t) => t.id)).toEqual(['move', 'talk', 'journal', 'arrow']);
    expect([stepDone(0, seen), stepDone(0, { ...seen, moved: 60 })]).toEqual([false, true]);
    expect([stepDone(1, seen), stepDone(1, { ...seen, talked: true })]).toEqual([false, true]);
    expect([stepDone(2, seen), stepDone(2, { ...seen, journal: true })]).toEqual([false, true]);
    expect([stepDone(3, seen), stepDone(3, { ...seen, msInStep: 8000 })]).toEqual([false, true]);
  });
  it('shows only to brand-new players and never again once done or skipped', () => {
    const s = fresh();
    expect(wantsTutorial(s)).toBe(true);
    expect(wantsTutorial({ ...s, flags: { tutorial_done: true } })).toBe(false);
    expect(wantsTutorial({ ...s, xp: 10 })).toBe(false);
    expect(wantsTutorial({ ...s, flags: { talked_layla: true } })).toBe(false);
  });
});
