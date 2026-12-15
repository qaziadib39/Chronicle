import { describe, it, expect } from 'vitest';
import { placeBubbles } from './bubbles';

describe('speech bubbles never overlap (tester report)', () => {
  const box = (p: { x: number; y: number }, w = 100, h = 30) => ({ x: p.x - w / 2, y: p.y - h, w, h });
  const apart = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
  it('keeps the first bubble in place and lifts a second one that would overlap it', () => {
    const [a, b] = placeBubbles([{ id: 'a', x: 100, y: 100, w: 100, h: 30 }, { id: 'b', x: 120, y: 100, w: 100, h: 30 }]);
    expect([a.x, a.y, a.hidden, b.hidden]).toEqual([100, 100, false, false]);
    expect(apart(box(a), box(b))).toBe(true);
  });
  it('steps sideways when lifting is not enough, and waits when nothing is free', () => {
    const wants = [0, 1, 2, 3, 4, 5].map((i) => ({ id: 'w' + i, x: 200, y: 200, w: 100, h: 30 }));
    const out = placeBubbles(wants, [], 30);
    const shown = out.filter((p) => !p.hidden);
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) expect(apart(box(shown[i]), box(shown[j]))).toBe(true);
    expect(out.some((p) => p.hidden)).toBe(true);
  });
  it('keeps clear of the HUD', () => {
    const hud = { x: 0, y: 0, w: 300, h: 120 };
    const [p] = placeBubbles([{ id: 'a', x: 150, y: 140, w: 100, h: 30 }], [hud]);
    expect(p.hidden || apart(box(p), hud)).toBe(true);
  });
});

import { auditQuestion } from './mcaudit';
import { CHALLENGES } from '../data/content';
describe('multiple-choice audit (tester report)', () => {
  const all = Object.values(CHALLENGES).flatMap((c) => (c.kind === 'mc' ? c.questions.map((q) => ({ id: c.id, q })) : []));
  it('every question has one correct answer, feedback for every choice, and no giveaway lengths', () => {
    for (const { id, q } of all) expect([id, q.prompt.slice(0, 40), auditQuestion(q)]).toEqual([id, q.prompt.slice(0, 40), []]);
  });
  it('absurd choices are allowed but rare (at most one question in four)', () => {
    expect(all.filter(({ q }) => q.absurd !== undefined).length).toBeLessThanOrEqual(Math.ceil(all.length / 4));
  });
  it('catches a choice that gives itself away', () => {
    expect(auditQuestion({ prompt: 'x', options: ['a', 'b', 'c', 'a much, much longer correct answer'], correct: 3, feedback: ['1', '2', '3', '4'] }).length).toBe(1);
  });
});

import { canSail } from './sailing';
import { AREAS } from '../data/content';
describe('sailing edge cases (v0.8-a)', () => {
  it('the boat starts in open water and can reach every sailable spot, so it cannot get stuck', () => {
    const a = AREAS.port, [sx, sy] = a.sail!.start;
    expect(canSail(a, sx, sy)).toBe(true);
    // Flood fill on an 8-pixel grid from the start: every sailable cell is reachable.
    const cell = 8, key = (x: number, y: number) => `${x},${y}`;
    const all = new Set<string>(), seen = new Set<string>([key(Math.round(sx / cell), Math.round(sy / cell))]);
    for (let x = 0; x < a.w / cell; x++) for (let y = 0; y < a.h / cell; y++) if (canSail(a, x * cell, y * cell)) all.add(key(x, y));
    const q = [...seen].map((k) => k.split(',').map(Number));
    while (q.length) {
      const [x, y] = q.pop()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = key(x + dx, y + dy);
        if (all.has(k) && !seen.has(k)) { seen.add(k); q.push([x + dx, y + dy]); }
      }
    }
    expect([...all].filter((k) => !seen.has(k))).toEqual([]);
  });
});

import { helpLevel, rowHints, saqHints, SAMPLE_AFTER } from './frqHelp';
describe('free-response help: hints first, samples after three attempts or a perfect score', () => {
  const rec = (attempts: number, best = 3, max = 7) => ({ attempts, best, max, passed: false });
  it('never shows samples in attempts 1-2, shows them from attempt 3', () => {
    expect([0, 1, 2, 3, 4].map((n) => helpLevel(rec(n)).samples)).toEqual([false, false, false, true, true]);
    expect([0, 1, 2, 3, 4].map((n) => helpLevel(rec(n)).tier)).toEqual([0, 1, 2, 3, 3]);
    expect(SAMPLE_AFTER).toBe(3);
  });
  it('a perfect score unlocks the samples at once', () => {
    expect(helpLevel(rec(1, 7, 7)).samples).toBe(true);
    expect(helpLevel(undefined)).toEqual({ tier: 0, samples: false });
  });
  it('hints grow stronger: what the row asks, then where to look, then a starter', () => {
    expect(rowHints('thesis', 1, 'Look at Doc 2.').length).toBe(1);
    expect(rowHints('thesis', 2, 'Look at Doc 2.')[1]).toBe('Look at Doc 2.');
    expect(rowHints('thesis', 3, 'Look at Doc 2.')[2]).toMatch(/^Try:/);
    const p = { q: 'q', verb: 'explain' as const, concepts: ['silk*', 'paper', 'gunpowder', 'compass'], model: 'm' };
    expect(saqHints(p, 2)[1]).toBe('Think about: silk, paper, gunpowder.');
    expect(saqHints(p, 3).length).toBe(3);
  });
});

import { migrate, SAVE_VERSION, fresh } from '../state';
describe('save version 6: the day for the ledger', () => {
  it('upgrades a v5 save with a fresh day and keeps everything else', () => {
    const s = migrate({ version: 5, xp: 40, coins: 3, knowledge: ['exchange'], goods: { coffee: 2 } });
    expect([s.version, SAVE_VERSION, s.xp, s.coins, s.knowledge, s.goods]).toEqual([SAVE_VERSION, 8, 40, 3, ['exchange'], { coffee: 2 }]); // v0.13: save version 8
    expect(s.day).toEqual({ mark: null, earned: 0, spent: 0, last: null });
  });
  it('keeps the day through a save and reload, and repairs a broken one', () => {
    const a = fresh(); a.day = { mark: { examined: ['ledger'], codex: [], knowledge: [] }, earned: 5, spent: 2, last: 9 };
    expect(migrate(JSON.parse(JSON.stringify(a))).day).toEqual(a.day);
    expect(migrate({ version: 6, day: { mark: 7, earned: 'x' } }).day).toEqual({ mark: null, earned: 0, spent: 0, last: null });
  });
});

import { QUESTION_SETS } from '../data/questionBank';
import { SOURCES as ALL_SOURCES } from '../data/content';
import { shuffleQuestion, mcForAttempt, poolFor, practiceChallenge } from './mcPool';
import type { McChallenge } from '../data/types';
describe('question bank and pools (Part F)', () => {
  const qs = QUESTION_SETS.flatMap((s) => s.questions.map((q) => ({ s, q })));
  it('has at least 60 new questions in sets of 3-4, each on sources that exist, covering units 1-4', () => {
    expect(qs.length).toBeGreaterThanOrEqual(60);
    for (const s of QUESTION_SETS) {
      expect([3, 4]).toContain(s.questions.length);
      for (const id of s.sourceIds) expect(ALL_SOURCES[id]).toBeTruthy();
    }
    expect([...new Set(QUESTION_SETS.map((s) => s.unit))].sort()).toEqual([1, 2, 3, 4]);
  });
  it('every question passes the audit and has a level; absurd choices stay rare', () => {
    for (const { s, q } of qs) {
      expect([s.id, q.prompt.slice(0, 30), auditQuestion(q)]).toEqual([s.id, q.prompt.slice(0, 30), []]);
      expect(q.level).toBeTruthy();
    }
    expect(qs.filter(({ q }) => q.absurd !== undefined).length).toBeLessThanOrEqual(Math.ceil(qs.length / 4));
  });
  it('shuffling keeps the right answer right and spreads it across positions', () => {
    for (const { q } of qs) {
      const sh = shuffleQuestion(q, 42);
      expect(sh.options[sh.correct]).toBe(q.options[q.correct]);
      expect(sh.feedback[sh.correct]).toBe(q.feedback[q.correct]);
      if (q.absurd !== undefined) expect(sh.options[sh.absurd!]).toBe(q.options[q.absurd]);
    }
    const spots = new Set(qs.map(({ q }) => shuffleQuestion(q, 42).correct));
    expect(spots.size).toBe(4);
  });
  it('a retry draws a different set from the place\'s pool', () => {
    const c1 = CHALLENGES.c1 as McChallenge;
    expect(poolFor('c1').length).toBeGreaterThanOrEqual(3);
    const a0 = mcForAttempt(c1, 0), a1 = mcForAttempt(c1, 1), a2 = mcForAttempt(c1, 2);
    expect(a0.sourceIds).toEqual(c1.sourceIds);
    expect(a1.sourceIds).not.toEqual(a0.sourceIds);
    expect(a2.questions[0].prompt).not.toBe(a1.questions[0].prompt);
    expect(practiceChallenge(QUESTION_SETS[0], 0).xp).toBe(0);
  });
});

import { SAQ_PRACTICE, PRACTICE_DBQ, LEQ_PRACTICE } from '../data/practiceBank';
import { DBQ_SAMPLES } from '../data/devSamples';
import { scoreDbq } from '../scoring/dbq';
import { scoreSaqPart, saqParts } from '../scoring/saq';
describe('practice writing (Part F)', () => {
  it('has 11 SAQ sets (8 + 3 in v0.11) whose model answers earn every point', () => {
    expect(SAQ_PRACTICE.length).toBe(11);
    for (const { challenge: c } of SAQ_PRACTICE) {
      for (const id of c.sourceIds) expect(ALL_SOURCES[id]).toBeTruthy();
      for (const p of saqParts(c.sets, 0)) expect([c.id, p.q.slice(0, 20), scoreSaqPart(p, p.model).notes]).toEqual([c.id, p.q.slice(0, 20), []]);
    }
  });
  it('the practice DBQ has 7 documents; the strong sample scores 7/7 and the weak one fails', () => {
    const src = PRACTICE_DBQ.sourceIds.map((i) => ALL_SOURCES[i]);
    expect(src.every(Boolean)).toBe(true);
    expect(src.length).toBe(7);
    const strong = scoreDbq(PRACTICE_DBQ, src, DBQ_SAMPLES[PRACTICE_DBQ.id].strong());
    expect(strong.rows.filter((r) => r.got < r.max).map((r) => [r.label, r.notes])).toEqual([]);
    expect(scoreDbq(PRACTICE_DBQ, src, DBQ_SAMPLES[PRACTICE_DBQ.id].weak()).pass).toBe(false);
  });
  it('has 4 new LEQ prompts', () => { expect(LEQ_PRACTICE.length).toBe(4); });
});

import { gradeFor, PALETTES, ramp } from '../gfx/palettes';
describe('art style (Part B)', () => {
  it('the grade keeps each place\'s colours: dusk leans to its warm ramp, night to its deep ramp', () => {
    const noon = gradeFor('port', 12, 0, '#ffffff'), dusk = gradeFor('port', 18, 0, '#ffffff'), night = gradeFor('port', 23, 1, '#ffffff');
    expect(noon).toBe('#ffffff');
    expect(dusk).not.toBe(noon);
    expect(night).not.toBe(gradeFor('bazaar', 23, 1, '#ffffff'));
    expect(gradeFor('port', 18, 0, '#ffffff', true)).toBe('#ffffff');
  });
  it('every palette ramp runs dark to light', () => {
    const v = (h: string) => { const n = parseInt(h.slice(1), 16); return (n >> 16) + ((n >> 8) & 255) + (n & 255); };
    for (const p of Object.values(PALETTES)) for (const r of Object.values(p.ramps)) for (let i = 1; i < 4; i++) expect(v(r[i])).toBeGreaterThan(v(r[i - 1]));
    expect(ramp('#808080').length).toBe(4);
  });
});
