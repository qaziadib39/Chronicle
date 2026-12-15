// v0.12 tests: tester bugs (arrow keys, animal facing and movement), layouts, question tester.
import { describe, expect, it } from 'vitest';
import { shouldBlockScroll, installScrollGuard, letGameHandleKeys } from '../ui/scrollGuard';

const play = { tag: 'BODY', editable: false, inPanel: false };

describe('arrow keys reach the game (v0.12, tester bug)', () => {
  it('leaves arrows and space for the game while its keyboard is on, and still blocks other scroll keys', () => {
    for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ']) expect([k, shouldBlockScroll(k, play, true)]).toEqual([k, false]);
    for (const k of ['PageUp', 'PageDown', 'Home', 'End']) expect([k, shouldBlockScroll(k, play, true)]).toEqual([k, true]);
  });

  it('still blocks arrows on the title screen or while a card has switched the game keyboard off', () => {
    for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ']) expect(shouldBlockScroll(k, play, false)).toBe(true);
  });

  it('the installed guard does not default-prevent a game key (Phaser ignores prevented key events)', () => {
    let listener: ((e: unknown) => void) | undefined;
    const g = globalThis as Record<string, unknown>;
    const had = { document: g.document, HTMLElement: g.HTMLElement };
    class FakeEl { tagName = 'BODY'; isContentEditable = false; closest() { return null; } }
    g.HTMLElement = FakeEl;
    g.document = { addEventListener: (_t: string, f: (e: unknown) => void) => { listener = f; }, getElementById: () => null, body: new FakeEl() };
    try {
      installScrollGuard();
      const press = (key: string) => { const e = { key, target: new FakeEl(), defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } }; listener!(e); return e.defaultPrevented; };
      letGameHandleKeys(() => true);
      expect(press('ArrowRight')).toBe(false);
      expect(press(' ')).toBe(false);
      expect(press('PageDown')).toBe(true);
      letGameHandleKeys(() => false);
      expect(press('ArrowRight')).toBe(true);
    } finally { g.document = had.document; g.HTMLElement = had.HTMLElement; letGameHandleKeys(() => false); }
  });
});

import { flipFor } from './facing';
import { DRAWN_FACING } from '../data/facing';
import { CAMEL_IDLE, nextIdlePose, camelWalkFrame } from './animalIdle';
import { AREA_LIST } from '../data/areas';

describe('animals face the way they walk (v0.12, tester bug: camels walking backwards)', () => {
  it('a right-facing drawing is flipped only when moving left', () => {
    expect(flipFor('camel', 4, false)).toBe(false);
    expect(flipFor('camel', 4, true)).toBe(false);
    expect(flipFor('camel', -4, false)).toBe(true);
    expect(flipFor('camel', 0.2, true)).toBe(true); // tiny moves keep the facing
    expect(flipFor('crab', -5, false)).toBe(false); // crabs walk sideways
  });
  it('every animal in every place has a facing', () => {
    for (const a of AREA_LIST) for (const c of a.critters ?? []) expect([c.kind, DRAWN_FACING[c.kind] !== undefined]).toEqual([c.kind, true]);
  });
});

describe('animals that stay put still show life (v0.12, tester bug)', () => {
  it('tethered camels move between several idle poses', () => {
    for (const which of ['a', 'b'] as const) {
      const poses = new Set(Array.from({ length: 50 }, (_, i) => nextIdlePose(CAMEL_IDLE[which], i / 50)));
      expect(poses.size).toBeGreaterThan(2);
    }
  });
  it('caravan camels cycle through four walk frames', () => {
    expect(new Set([0, 220, 440, 660].map(camelWalkFrame)).size).toBe(4);
  });
});

import { PALETTES as PAL, nearestInPalette, hex2hsv } from '../gfx/palettes';
describe('leaf highlights stay green on every palette (v0.12, bug v0.11-c)', () => {
  const lighten = (hex: string, d: number) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) + d, ((n >> 8) & 255) + d, (n & 255) + d].map((v) => Math.max(0, Math.min(255, v))) as [number, number, number]; };
  it('the lit side of each tree crown snaps to a green, not teal or cream', () => {
    for (const place of Object.keys(PAL) as (keyof typeof PAL)[])
      for (const leaf of ['#3f8a46', '#6f9a5a', '#5a8a3a', '#7a8a48']) {
        const [r, g, b] = nearestInPalette(place, ...lighten(leaf, 28));
        const [h, s] = hex2hsv('#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''));
        expect([place, leaf, h >= 60 && h <= 140 && s > 0.2]).toEqual([place, leaf, true]);
      }
  });
});

import { AREAS } from '../data/content';
import { crowdedShops, wantsBuilding } from '../data/buildings';
const MAIN = ['crossroads', 'bazaar', 'port'] as const;

describe('the three places have their own layouts (v0.12, tester bug: "too similar")', () => {
  it('none keeps the old skeleton: one road across the whole width crossed by one road down the whole height', () => {
    for (const id of MAIN) {
      const a = AREAS[id];
      const across = a.paths.some(([x, , w]) => x <= 0 && x + w >= a.w), down = a.paths.some(([, y, , h]) => y <= 0 && y + h >= a.h - 100);
      expect([id, across && down]).toEqual([id, false]);
    }
  });
  it('no street of one place is copied into another', () => {
    const key = (p: readonly unknown[]) => p.slice(0, 4).join(',');
    for (const a of MAIN) for (const b of MAIN) if (a < b) {
      const shared = AREAS[a].paths.map(key).filter((k) => AREAS[b].paths.map(key).includes(k));
      expect([a, b, shared]).toEqual([a, b, []]);
    }
  });
  it('each place has its own shape: open dust (Crossroads), stone blocks (Istanbul), a shaped shore (Kilwa)', () => {
    expect(AREAS.crossroads.ground).toBe('sand');
    expect(AREAS.crossroads.walls ?? []).toEqual([]);
    expect(AREAS.bazaar.ground).toBe('cobble');
    expect((AREAS.bazaar.walls ?? []).length).toBeGreaterThan(5);
    expect(new Set((AREAS.port.water ?? []).map(([, y]) => y)).size).toBeGreaterThan(2); // the shore is not one straight line
  });
});

describe('every shop has a proper building, with room round it (v0.12, tester bug)', () => {
  it('every paid service outdoors gets a building (a market stall no longer counts as one)', () => {
    for (const id of MAIN) for (const sv of AREAS[id].services ?? [])
      if (sv.kind !== 'bed' || sv.cost) expect([id, sv.kind, sv.label, wantsBuilding(AREAS[id], sv) || AREAS[id].props.some((p) => ['stable', 'caravanserai', 'warehouse'].includes(p.t) && Math.abs(p.x - sv.x) < 50 && Math.abs(p.y - sv.y) < 50)]).toEqual([id, sv.kind, sv.label, true]);
  });
  it('no two shop buildings stand closer than the gap', () => {
    for (const id of MAIN) expect([id, crowdedShops(AREAS[id])]).toEqual([id, []]);
  });
});

describe('greenery from the vault study (v0.12)', () => {
  it('each place has a landmark tree of its own kind', () => {
    const has = (id: string, t: string) => AREAS[id].props.some((p) => p.t === t);
    expect(has('crossroads', 'oak_old')).toBe(true);
    expect(has('bazaar', 'plane_tree')).toBe(true);
    // v0.13: the team asked for the baobab and mangroves to go; the port's trees are its palms now.
    expect(has('port', 'palm') && !has('port', 'baobab') && !has('port', 'mangrove')).toBe(true);
  });
  it('few trees at the caravan stop (open plateau), none of them palms', () => {
    const trees = AREAS.crossroads.props.filter((p) => ['oak', 'oak_old', 'olive', 'plane_tree', 'palm', 'cypress'].includes(p.t));
    expect(trees.length).toBeLessThan(6);
    expect(trees.some((p) => p.t === 'palm')).toBe(false);
  });
});

import { allQuestions, filterQuestions, countBy, bankReport, answerMcq, type QItem } from './qtester';
describe('developer Question tester (v0.12)', () => {
  const all = allQuestions();
  it('lists every multiple-choice question and every free-response task in the game', () => {
    const k = countBy(all, (q) => q.kind);
    expect(k.mcq).toBeGreaterThanOrEqual(136);
    expect(k.saq).toBeGreaterThan(30);
    expect(k.dbq).toBe(2);
    expect(k.leq).toBeGreaterThanOrEqual(1);
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
  });
  it('filters by unit, topic, type, place, source, review status and text, and the counts add up', () => {
    const u4 = filterQuestions(all, { unit: 4 });
    expect(u4.length).toBe(countBy(all, (q) => q.units)['4']);
    expect(filterQuestions(all, { kind: 'mcq', place: 'port' }).every((q) => q.kind === 'mcq' && q.place === 'port')).toBe(true);
    expect(filterQuestions(all, { topic: '4.3' }).every((q) => q.topics.includes('4.3'))).toBe(true);
    expect(filterQuestions(all, { source: 'chardin' }).length).toBeGreaterThan(0);
    expect(filterQuestions(all, { review: 'pending' }).every((q) => q.review.length > 0)).toBe(true);
    expect(filterQuestions(all, { text: 'potosí' }).length).toBeGreaterThan(0);
  });
  it('answers a question the way a student sees it', () => {
    const q = all.find((x) => x.mcq)!.mcq!;
    expect(answerMcq(q, q.correct)).toEqual({ right: true, feedback: q.feedback[q.correct], correct: q.correct });
    expect(answerMcq(q, (q.correct + 1) % 4).right).toBe(false);
  });
  it('the report finds no problems in the real bank, and names the empty topics', () => {
    const r = bankReport(all);
    expect(r.problems).toEqual([]);
    expect(r.emptyTopics).toEqual(['1.3', '1.4', '1.6']);
  });
  it('the report catches each kind of problem', () => {
    const good = all.find((x) => x.mcq)!;
    const bad: QItem[] = [
      good,
      { ...good, id: 'dup', mcq: { ...good.mcq! } },
      { ...good, id: 'out', mcq: { ...good.mcq!, prompt: 'x?', correct: 7 } },
      { ...good, id: 'nofb', mcq: { ...good.mcq!, prompt: 'y?', feedback: ['a', '', 'c', 'd'] } },
      { ...good, id: 'notags', topics: [], mcq: { ...good.mcq!, prompt: 'z?' } },
      { ...good, id: 'nosrc', sourceIds: ['no_such_source'], mcq: { ...good.mcq!, prompt: 'w?' } },
    ];
    const p = bankReport(bad).problems.map((x) => `${x.id}: ${x.problem}`).join('\n');
    expect(p).toMatch(/dup: duplicate of/);
    expect(p).toMatch(/out: the correct answer is not one of the choices/);
    expect(p).toMatch(/nofb: feedback missing/);
    expect(p).toMatch(/notags: no AP topic tags/);
    expect(p).toMatch(/nosrc: unknown source/);
  });
});
