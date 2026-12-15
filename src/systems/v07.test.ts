// v0.7 rules: sprinting and stamina, money, the framework tags.
import { describe, expect, it } from 'vitest';
import { fresh } from '../state';
import { stepStamina, STAMINA_RESUME } from './body';
import { sleep, eat, stepAwake, wakeFromFaint, useSpot, AWAKE_LIMIT, WAKE_AT } from './services';
import { QUEST_LIST } from '../data/quests';
import { CLOTHES } from '../data/clothes';
import { coinText, spend } from './economy';
import { topicsPractised } from '../data/apTags';
import { checkTags } from '../data/apwh-framework';
import { smalltalkAnswer, chatLines } from './smalltalk';
import { setWeather } from './world';
import { AREAS } from '../data/content';
import { boatSpeed, canSail, BOAT_SPEED } from './sailing';
import { mergeSaves } from './merge';
import { playerLook } from './outfit';

describe('sprinting', () => {
  it('uses stamina, stops when it runs out, and waits for a refill before sprinting again', () => {
    const s = fresh(), tired = { now: false };
    let t = 0, sprinting = true;
    while (sprinting && t < 60) { sprinting = stepStamina(s, 0.1, true, tired); t += 0.1; }
    expect(t).toBeGreaterThan(5); // several seconds of sprint from full
    expect(t).toBeLessThan(15);
    expect(stepStamina(s, 0.1, true, tired)).toBe(false); // still tired
    while (s.stamina < STAMINA_RESUME) stepStamina(s, 0.1, false, tired);
    expect(stepStamina(s, 0.1, true, tired)).toBe(true);
    for (let i = 0; i < 200; i++) stepStamina(s, 0.1, false, tired);
    expect(s.stamina).toBe(100);
  });
});

describe('money', () => {
  it('shows each region\'s coin name and never spends what you do not have', () => {
    expect(coinText(1, 'crossroads')).toBe('1 silver dirham');
    expect(coinText(5, 'port')).toBe('5 Kilwa coins');
    expect(coinText(3, 'bazaar')).toBe('3 akçe');
    const s = { coins: 10 };
    expect(spend(s, 12)).toBe(false);
    expect(s.coins).toBe(10);
    expect(spend(s, 4)).toBe(true);
    expect(s.coins).toBe(6);
    expect(spend(s, -5)).toBe(false);
  });
});

describe('AP framework tags', () => {
  it('rejects unknown codes and lists the topics a save has practised', () => {
    expect(checkTags('x', { apTopics: ['2.3', '9.99'], apSkills: ['7.A'], apThemes: ['ECN'] })).toEqual(['x: unknown AP topic 9.99', 'x: unknown AP skill 7.A']);
    const s = fresh();
    expect(topicsPractised(s)).toEqual([]);
    s.passed = ['c1']; s.examined = ['kilwa'];
    expect(topicsPractised(s)).toEqual(['1.5', '2.1', '2.2', '2.3', '4.4']);
  });
});

describe('ordinary people and basic replies', () => {
  it('everyone answers the four basic replies, with a greeting in the local language', () => {
    const s = fresh();
    setWeather('clear');
    expect(smalltalkAnswer('hello', { name: 'Layla', role: 'Silk merchant' }, 'crossroads', s)).toBe('Salam, traveler. I am Layla.');
    expect(smalltalkAnswer('hello', { role: 'porter' }, 'port', s)).toMatch(/^Karibu/);
    expect(smalltalkAnswer('work', { role: 'Arab navigator (mu\'allim)' }, 'port', s)).toBe('I am an Arab navigator. It keeps me busy.');
    expect(smalltalkAnswer('work', { role: 'Harbormaster' }, 'port', s)).toBe('I am a harbormaster. It keeps me busy.');
    expect(smalltalkAnswer('work', { role: 'x', smalltalk: { work: 'I count bales.' } }, 'port', s)).toBe('I count bales.');
    s.clock = 1380;
    expect(smalltalkAnswer('how', { role: 'x' }, 'bazaar', s)).toMatch(/late/);
    setWeather('rain');
    expect(smalltalkAnswer('how', { role: 'x' }, 'port', s)).toMatch(/rain/);
    setWeather('clear');
  });
  it('at least ten ordinary people per place have everyday lines', () => {
    for (const id of ['crossroads', 'port', 'bazaar']) {
      const talkers = (AREAS[id].crowd ?? []).filter((c) => c.chat?.length);
      expect(talkers.length).toBeGreaterThanOrEqual(10);
      talkers.forEach((c) => expect(chatLines(c, fresh()).length).toBeGreaterThan(0));
    }
  });
});

describe('sleep, food and fast travel', () => {
  const room = { kind: 'bed' as const, x: 0, y: 0, label: 'Room', cost: 6, rest: 1 };
  const free = { kind: 'bed' as const, x: 0, y: 0, label: 'Lodge', cost: 0, rest: 0.6 };
  it('sleeps only from evening, charges for a room, and wakes the next morning rested', () => {
    const s = fresh();
    s.clock = 600;
    expect(sleep(s, free)).toMatch(/too early/);
    s.clock = 1300; s.health = 30; s.awake = 900;
    expect(sleep(s, room)).toMatch(/need 6 coins/);
    expect(sleep(s, free)).toBe(null);
    expect([s.clock, s.health, s.awake]).toEqual([WAKE_AT, 90, 0]);
    s.coins = 10; s.clock = 1300;
    expect(sleep(s, room)).toBe(null);
    expect([s.coins, s.health]).toEqual([4, 100]);
  });
  it('an all-nighter costs health, and fainting only wakes you at a free bed', () => {
    const s = fresh();
    expect(stepAwake(s, AWAKE_LIMIT)).toBe(false);
    expect(s.health).toBe(100);
    let fainted = false;
    for (let i = 0; i < 2000 && !fainted; i++) fainted = stepAwake(s, 1);
    expect(fainted).toBe(true);
    const xp = s.xp;
    wakeFromFaint(s);
    expect([s.health, s.clock, s.xp]).toEqual([50, WAKE_AT, xp]);
  });
  it('food restores health for a price', () => {
    const s = fresh();
    const food = { kind: 'food' as const, x: 0, y: 0, label: 'Bread', cost: 2, health: 30 };
    expect(eat(s, food)).toMatch(/not hungry/);
    s.health = 50;
    expect(eat(s, food)).toMatch(/need 2/);
    s.coins = 3;
    expect(eat(s, food)).toBe(null);
    expect([s.health, s.coins]).toEqual([80, 1]);
  });
  it('every quest pays coins, and every piece of clothing has a source note', () => {
    expect(QUEST_LIST.every((q) => (q.rewards.coins ?? 0) > 0)).toBe(true);
    expect(CLOTHES.every((c) => c.note.length > 20 && c.cost > 0)).toBe(true);
  });
  it('sailing: faster with the wind, only on open water, never onto the sandbar', () => {
    expect(boatSpeed(1, 1, 0.7)).toBeGreaterThan(BOAT_SPEED);
    expect(boatSpeed(-1, 1, 0.7)).toBeLessThan(BOAT_SPEED);
    expect(boatSpeed(0, 1, 0.7)).toBe(BOAT_SPEED);
    const port = AREAS.port, [sx, sy] = port.sail!.start, [ix, iy, iw, ih] = port.sail!.island;
    expect(canSail(port, sx, sy)).toBe(true);
    expect(canSail(port, ix + iw / 2, iy + ih / 2)).toBe(false);
    expect(canSail(port, sx, 600)).toBe(false); // the dock
  });
  it('benches rest you, wells refresh you, and reading gives Insight only the first time', () => {
    const s = fresh();
    s.stamina = 10; useSpot(s, { id: 'b', kind: 'sit' });
    expect(s.stamina).toBe(100);
    s.stamina = 10; s.health = 50; useSpot(s, { id: 'w', kind: 'drink' });
    expect([s.stamina, s.health]).toEqual([40, 55]);
    expect(useSpot(s, { id: 'r', kind: 'read' })).toBe(3);
    expect(useSpot(s, { id: 'r', kind: 'read' })).toBe(0);
    expect(s.insight).toBe(3);
  });
  it('the ending keeps the best points per rubric row, on every device', () => {
    const a = fresh(), b = fresh();
    a.records.c4 = { attempts: 1, best: 4, max: 7, passed: false, rows: { Thesis: [1, 1], Sourcing: [0, 1] } };
    b.records.c4 = { attempts: 2, best: 5, max: 7, passed: true, rows: { Thesis: [0, 1], Sourcing: [1, 1], Complexity: [1, 1] } };
    b.updatedAt = 2;
    const m = mergeSaves(a, b).records.c4;
    expect(m.rows).toEqual({ Thesis: [1, 1], Sourcing: [1, 1], Complexity: [1, 1] });
    expect([m.best, m.passed]).toEqual([5, true]);
  });
  it('clothes change the look only when owned; a developer preview needs no ownership', () => {
    const s = fresh(), base = { skin: '#000', hair: '#000', robe: '#111111', trim: '#222222', hat: 'scarf' as const, hatColor: '#333333' };
    s.outfit.robe = 'po_indigo';
    const notOwned = playerLook(s, base);
    s.wardrobe.push('po_indigo');
    expect(playerLook(s, base).robe).not.toBe(notOwned.robe);
    expect(playerLook(fresh(), base, 'ba_kaftan_red').robe).not.toBe(playerLook(fresh(), base).robe);
  });
});
