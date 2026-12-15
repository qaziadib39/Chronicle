import { describe, expect, it } from 'vitest';
import { fresh } from '../state';
import { QUESTION_SETS } from '../data/questionBank';
import { CHALLENGES } from '../data/content';
import { auditQuestion } from './mcaudit';
import { mcForAttempt, poolFor } from './mcPool';
import type { McChallenge } from '../data/types';

describe('v0.10 question sets for the four sources that had none', () => {
  const NEW: [string, 'crossroads' | 'bazaar', string][] = [['coin', 'crossroads', 'c1'], ['letter', 'crossroads', 'c1'], ['tabrizmap', 'crossroads', 'c1'], ['akcechart', 'bazaar', 'c7']];
  it('each source has its own set of 3-4 audited questions with levels, in its place', () => {
    for (const [src, place] of NEW) {
      const own = QUESTION_SETS.filter((s) => s.sourceIds.length === 1 && s.sourceIds[0] === src);
      expect([src, own.length]).toEqual([src, 1]);
      expect(own[0].place).toBe(place);
      expect([3, 4]).toContain(own[0].questions.length);
      for (const q of own[0].questions) { expect(auditQuestion(q)).toEqual([]); expect([1, 2, 3]).toContain(q.level); }
    }
  });
  it('a c1 or c7 retry reaches every new set', () => {
    for (const [src, , cid] of NEW) {
      const c = CHALLENGES[cid] as McChallenge;
      const n = poolFor(cid).length;
      const seen = Array.from({ length: n }, (_, i) => mcForAttempt(c, i + 1).sourceIds.join());
      expect([src, seen.includes(src)]).toEqual([src, true]);
    }
  });
  it('set ids are unique and the bank grew to at least 79 questions', () => {
    expect(new Set(QUESTION_SETS.map((s) => s.id)).size).toBe(QUESTION_SETS.length);
    expect(QUESTION_SETS.flatMap((s) => s.questions).length).toBeGreaterThanOrEqual(79);
  });
});

import { AREA_LIST } from '../data/areas';
import { buildingBox, buildingBoxes, wantsBuilding } from '../data/buildings';
import { reachability, solids, walkGrid } from '../data/validate';
describe('service buildings are solid (v0.10)', () => {
  const inside = (b: number[], x: number, y: number) => x > b[0] && x < b[2] && y > b[1] && y < b[3];
  it('every building footprint is part of the walk grid\'s solids', () => {
    for (const a of AREA_LIST) for (const b of buildingBoxes(a)) expect(solids(a)).toContainEqual(b);
  });
  it('the ground in the middle of each building cannot be walked on, the counter in front can', () => {
    for (const a of AREA_LIST) {
      const g = walkGrid(a);
      for (const sv of (a.services ?? []).filter((s) => wantsBuilding(a, s))) {
        const [x0, y0, x1, y1] = buildingBox(sv);
        expect([a.id, sv.label, g.at((x0 + x1) / 2, (y0 + y1) / 2 + 4)]).toEqual([a.id, sv.label, false]);
        expect([a.id, sv.label, g.near(sv.x, sv.y - 10)]).toEqual([a.id, sv.label, true]);
      }
    }
  });
  it('no named person, document, find or exit stands inside a building, and everything is still reachable', () => {
    for (const a of AREA_LIST) {
      const pts = [...a.npcs, ...a.objects, ...a.finds, ...a.exits].map((p) => [p.id, p.x, p.y] as const);
      for (const b of buildingBoxes(a)) for (const [id, x, y] of pts) expect([a.id, id, inside(b, x, y)]).toEqual([a.id, id, false]);
      expect(reachability(a)).toEqual([]);
    }
  });
});

import { changeFee, changeOffers, changeCoins } from './changer';
import { CHANGERS, FEE_ONE_IN } from '../data/changers';
import { GOODS } from '../data/goods';
import { offers, sell } from './trade';
describe('money changer (v0.10)', () => {
  it('the fee is one coin in ten, rounded up, at least one, and never more than the coins are worth', () => {
    expect(FEE_ONE_IN).toBe(10);
    expect([0, 1, 2, 8, 10, 11, 25].map(changeFee)).toEqual([0, 1, 1, 1, 1, 2, 3]);
    for (let v = 1; v < 60; v++) expect(changeFee(v)).toBeLessThanOrEqual(v);
  });
  it('quotes worth, fee and what you get before you agree, and changes only foreign coins', () => {
    const s = { coins: 5, goods: { ducat: 2, coffee: 1 } as Record<string, number> };
    const [o] = changeOffers(s);
    expect(changeOffers(s).length).toBe(1);
    expect(o).toEqual({ id: 'ducat', n: 2, value: 2 * GOODS.ducat.price, fee: changeFee(2 * GOODS.ducat.price), get: 2 * GOODS.ducat.price - changeFee(2 * GOODS.ducat.price) });
    expect(changeCoins(s, 'coffee')).toBe(0);
    expect(changeCoins(s, 'ducat')).toBe(o.get);
    expect([s.coins, s.goods.ducat, s.goods.coffee]).toEqual([5 + o.get, undefined, 1]);
    expect(changeCoins(s, 'ducat')).toBe(0);
  });
  it('merchants refuse foreign coins, so they never vanish into a sale', () => {
    const s = { ...fresh(), goods: { real: 1, cotton: 1 } };
    expect(offers(s).map((o) => o.id)).toEqual(['cotton']);
    expect(sell(s, 'real')).toBe(0);
    expect(s.goods.real).toBe(1);
  });
  it('a table at the Crossroads and a shop in Istanbul, none at Kilwa; each board cites a source', () => {
    const changeAt = (id: string) => (AREA_LIST.find((a) => a.id === id)!.services ?? []).filter((s) => s.kind === 'change');
    expect(changeAt('crossroads').map((s) => !!s.table)).toEqual([true]);
    expect(changeAt('bazaar').map((s) => !!s.table)).toEqual([false]);
    expect(changeAt('port')).toEqual([]);
    expect(Object.keys(CHANGERS).sort()).toEqual(['bazaar', 'crossroads']);
    for (const c of Object.values(CHANGERS)) expect(c.source.length).toBeGreaterThan(40);
  });
  it('every foreign coin lies somewhere a changer can be reached from, and can be picked up', () => {
    for (const a of AREA_LIST) {
      const g = walkGrid(a);
      for (const gs of a.goods ?? []) expect([a.id, gs.id, g.near(gs.x, gs.y)]).toEqual([a.id, gs.id, true]);
    }
    const coinsIn = (r: string) => AREA_LIST.filter((a) => (a.parent ?? a.id) === r).flatMap((a) => a.goods ?? []).filter((gs) => GOODS[gs.good].coin);
    expect(coinsIn('crossroads').length).toBeGreaterThan(0);
    expect(coinsIn('bazaar').length).toBeGreaterThan(0);
  });
});

import { PALETTES, propSwatch, nearestInPalette, rgb2lab, type Place } from '../gfx/palettes';
describe('props take their colours from the place palettes (v0.10)', () => {
  const places = Object.keys(PALETTES) as Place[];
  const hex = ([r, g, b]: number[]) => '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  it('every snapped colour is one of the place\'s palette colours (ramps incl. wood, outline, accent)', () => {
    for (const p of places) {
      const sw = propSwatch(p);
      expect(sw).toContain(PALETTES[p].ramps.wood[2]);
      for (let i = 0; i < 300; i++) { const c = [(i * 97) % 256, (i * 57) % 256, (i * 31) % 256]; expect(sw).toContain(hex(nearestInPalette(p, c[0], c[1], c[2]))); }
    }
  });
  it('keeps props recognisable: leaves stay green, timber stays brown, and light stays lighter than dark', () => {
    for (const p of places) {
      // v0.12: the leaf ramp (sunlit greens) counts too; leaves must still land on a green ramp.
      expect([...PALETTES[p].ramps.plant, ...PALETTES[p].ramps.leaf]).toContain(hex(nearestInPalette(p, ...rgb('#3f8a46'))));
      const wood = hex(nearestInPalette(p, ...rgb('#7a5030')));
      const r = PALETTES[p].ramps;
      expect([p, [...r.wood, ...r.warm, ...r.ground].includes(wood)]).toEqual([p, true]);
      expect(propSwatch(p)).not.toContain('#000000');
      const L = (h: string) => rgb2lab(...rgb(h))[0];
      expect(L(hex(nearestInPalette(p, ...rgb('#f3e9cf'))))).toBeGreaterThan(L(hex(nearestInPalette(p, ...rgb('#3a2418')))));
    }
  });
});
