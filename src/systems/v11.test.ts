import { describe, expect, it } from 'vitest';
import { shouldBlockScroll } from '../ui/scrollGuard';

describe('the page does not scroll during play (v0.11)', () => {
  const play = { tag: 'BODY', editable: false, inPanel: false };
  it('blocks the arrow keys, Space and paging keys while playing', () => {
    for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'PageDown', 'End']) expect([k, shouldBlockScroll(k, play)]).toEqual([k, true]);
    expect(shouldBlockScroll(' ', { ...play, tag: 'BUTTON' })).toBe(true);
  });
  it('leaves letters alone, and every key alone while typing or in a panel', () => {
    expect(shouldBlockScroll('w', play)).toBe(false);
    expect(shouldBlockScroll(' ', { tag: 'TEXTAREA', editable: false, inPanel: false })).toBe(false);
    expect(shouldBlockScroll('ArrowDown', { tag: 'INPUT', editable: false, inPanel: false })).toBe(false);
    expect(shouldBlockScroll('ArrowDown', { tag: 'DIV', editable: true, inPanel: false })).toBe(false);
    expect(shouldBlockScroll('ArrowDown', { tag: 'BUTTON', editable: false, inPanel: true })).toBe(false);
  });
});

import { LIGHT_DEPTH, lightAlpha } from './world';
describe('night lights are not dimmed by the colour grade (v0.11)', () => {
  it('draws darkness, then the grade, then the lights', () => {
    expect(LIGHT_DEPTH.dark).toBeLessThan(LIGHT_DEPTH.grade);
    expect(LIGHT_DEPTH.grade).toBeLessThan(LIGHT_DEPTH.light);
  });
  // v0.13: testers found night lights too bright, so the cap came down (see src/data/lighting.ts).
  it('lights are off by day and on at night, never past the night cap', () => {
    expect(lightAlpha(0)).toBe(0);
    expect(lightAlpha(1)).toBeGreaterThan(0.4);
    expect(lightAlpha(5)).toBeLessThanOrEqual(0.6);
  });
});

import { PALETTES, luminance } from '../gfx/palettes';
describe('no colour is darker than a place\'s outline (v0.11)', () => {
  it('every ramp shade in every place is at least as light as its outline', () => {
    for (const [place, p] of Object.entries(PALETTES))
      for (const [m, r] of Object.entries(p.ramps)) for (const c of r)
        expect([place, m, c, luminance(c) >= luminance(p.outline)]).toEqual([place, m, c, true]);
  });
  it('no pure black anywhere', () => {
    for (const p of Object.values(PALETTES)) expect(Object.values(p.ramps).flat()).not.toContain('#000000');
  });
});

import { recordReview, dueKeys, reviewKey, reviewQuestion, reviewChallenge, cleanReview } from './review';
import { REVIEW_DAYS, DAY_MS } from '../data/review';
import { QUESTION_SETS } from '../data/questionBank';
import { migrate, fresh, SAVE_VERSION } from '../state';
import { mergeSaves } from './merge';
describe('missed questions come back (v0.11)', () => {
  const t0 = 1_800_000_000_000;
  it('a miss is due a day later; right answers move it to 3 and 7 days, then off the list', () => {
    let r = recordReview({}, 'q1', false, t0);
    expect(r.q1).toEqual({ step: 0, due: t0 + DAY_MS });
    expect(dueKeys(r, t0)).toEqual([]);
    expect(dueKeys(r, t0 + DAY_MS)).toEqual(['q1']);
    r = recordReview(r, 'q1', true, t0 + DAY_MS);
    expect(r.q1).toEqual({ step: 1, due: t0 + DAY_MS + REVIEW_DAYS[1] * DAY_MS });
    r = recordReview(r, 'q1', true, t0 + 5 * DAY_MS);
    expect(r.q1.step).toBe(2);
    r = recordReview(r, 'q1', true, t0 + 12 * DAY_MS);
    expect(r.q1).toBeUndefined();
  });
  it('a wrong answer sends it back to the start; a right answer on an unlisted question adds nothing', () => {
    let r = recordReview({ q1: { step: 2, due: 0 } }, 'q1', false, t0);
    expect(r.q1.step).toBe(0);
    r = recordReview(r, 'q2', true, t0);
    expect(r.q2).toBeUndefined();
  });
  it('a round is at most five, most overdue first', () => {
    const r = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`k${i}`, { step: 0, due: t0 - i }]));
    expect(dueKeys(r, t0)).toEqual(['k7', 'k6', 'k5', 'k4', 'k3']);
  });
  it('every bank question can be found again by its key, and a round is a playable practice set', () => {
    for (const s of QUESTION_SETS) for (const q of s.questions) expect(reviewQuestion(reviewKey(q.prompt))?.q.prompt).toBe(q.prompt);
    const keys = QUESTION_SETS[0].questions.slice(0, 2).map((q) => reviewKey(q.prompt));
    const c = reviewChallenge(keys)!;
    expect([c.id, c.questions.length, c.xp, c.sourceIds.length > 0]).toEqual(['practice:review', 2, 0, true]);
    expect(reviewChallenge(['nope'])).toBeNull();
  });
  it('save version 7 keeps a v6 save, starts an empty review list, and drops broken entries', () => {
    const v6 = { version: 6, xp: 80, coins: 9, flags: { visited_bazaar: true }, goods: { coffee: 1 } };
    const s = migrate(v6);
    expect([s.version, s.xp, s.coins, s.flags.visited_bazaar, s.goods, s.review]).toEqual([SAVE_VERSION, 80, 9, true, { coffee: 1 }, {}]); // v0.13: the current version (8)
    expect(cleanReview({ a: { step: 1, due: 5 }, b: { step: 9, due: 5 }, c: 'x', d: { step: 0, due: 'soon' } })).toEqual({ a: { step: 1, due: 5 } });
    expect(migrate(JSON.parse(JSON.stringify({ ...fresh(), review: { a: { step: 0, due: 1 } } }))).review).toEqual({ a: { step: 0, due: 1 } });
  });
  it('a player who changed the ducat in v0.10 gets the new quest step', () => {
    expect(migrate({ version: 6, flags: { good_ba_ducat: true }, goods: {} }).flags.changed_ducat).toBe(true);
    expect(migrate({ version: 6, flags: { good_ba_ducat: true }, goods: { ducat: 1 } }).flags.changed_ducat).toBeUndefined();
  });
  it('merging two saves keeps the review list of the copy saved last', () => {
    const a = { ...fresh(), updatedAt: 2, review: { x: { step: 1, due: 9 } } }, b = { ...fresh(), updatedAt: 1, review: { y: { step: 0, due: 3 } } };
    expect(mergeSaves(a, b).review).toEqual({ x: { step: 1, due: 9 } });
  });
});

import { AREA_LIST } from '../data/areas';
import { keeperBox, keeperPos, wantsBuilding } from '../data/buildings';
import { solids, reachability } from '../data/validate';
describe('building keepers are solid (v0.11)', () => {
  it('every keeper is a solid, and everything is still reachable', () => {
    for (const a of AREA_LIST) {
      for (const sv of (a.services ?? []).filter((x) => wantsBuilding(a, x))) expect(solids(a)).toContainEqual(keeperBox(sv));
      expect(reachability(a)).toEqual([]);
    }
  });
  it('the Crossroads changer keeper stands clear of the background changer', () => {
    const cr = AREA_LIST.find((a) => a.id === 'crossroads')!;
    const [kx, ky] = keeperPos(cr.services!.find((s) => s.kind === 'change')!);
    expect(Math.hypot(kx - 1150, ky - 628)).toBeGreaterThan(30);
  });
});

describe('a review round shuffles the choices', () => {
  it('the right answer is not always first', () => {
    const keys = QUESTION_SETS.slice(0, 3).flatMap((s) => s.questions).slice(0, 5).map((q) => reviewKey(q.prompt));
    const firsts = [1, 2, 3, 4, 5, 6].flatMap((seed) => reviewChallenge(keys, seed)!.questions.map((q) => q.correct));
    expect(new Set(firsts).size).toBeGreaterThan(1);
    for (const q of reviewChallenge(keys, 3)!.questions) expect(q.feedback.length).toBe(4);
  });
});

import { V11_SETS } from '../data/questionSets/v11';
import { auditQuestion } from './mcaudit';
import { SOURCES } from '../data/content';
import { AP_TAGS } from '../data/apTags';
import { poolFor } from './mcPool';
describe('a bigger question bank (v0.11)', () => {
  it('at least 120 bank questions, 40 of them new, each set 3-4 audited questions with a mix of levels', () => {
    expect(QUESTION_SETS.flatMap((s) => s.questions).length).toBeGreaterThanOrEqual(120);
    expect(V11_SETS.flatMap((s) => s.questions).length).toBeGreaterThanOrEqual(40);
    for (const s of V11_SETS) {
      expect([s.id, [3, 4].includes(s.questions.length)]).toEqual([s.id, true]);
      expect([s.id, new Set(s.questions.map((q) => q.level)).size > 1]).toEqual([s.id, true]);
      for (const q of s.questions) expect(auditQuestion(q)).toEqual([]);
      for (const id of s.sourceIds) expect([id, !!SOURCES[id]]).toEqual([id, true]);
    }
  });
  it('the empty topics 4.3, 4.7 and 4.8 now each have a question set', () => {
    for (const t of ['4.3', '4.7', '4.8'])
      expect([t, QUESTION_SETS.some((s) => s.sourceIds.some((id) => AP_TAGS[id]?.apTopics?.includes(t)))]).toEqual([t, true]);
  });
  it('sets with a place can be drawn by that place\'s challenge; the others are practice only', () => {
    const pools: Record<string, string> = { crossroads: 'c1', port: 'c6', bazaar: 'c7' };
    for (const s of V11_SETS) if (s.place) expect([s.id, poolFor(pools[s.place]).some((p) => p.id === s.id)]).toEqual([s.id, true]);
    expect(V11_SETS.filter((s) => !s.place).map((s) => s.id).sort()).toEqual(['qs_casta', 'qs_hierarchies']);
  });
});

import { SMALL_SIZE, SMALL_POSES } from '../gfx/animalArt2';
describe('the nine small animals (v0.11)', () => {
  it('every animal has a size, and the poses the movement code asks for', () => {
    expect(Object.keys(SMALL_SIZE).sort()).toEqual(['bird', 'cat', 'chicken', 'crab', 'donkey', 'gull', 'horse', 'pigeon', 'goat'].sort());
    for (const k of ['bird', 'pigeon'] as const) expect(SMALL_POSES[k]).toEqual(['peck', 'fly']);
    for (const k of ['horse', 'donkey', 'goat'] as const) expect(SMALL_POSES[k]).toContain('graze');
    expect(SMALL_POSES.cat).toEqual(['sit', 'sleep']);
    expect(SMALL_POSES.chicken).toContain('peck');
  });
});
