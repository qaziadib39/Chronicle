// Rule systems: save migration, merging, conditions, quests, achievements, dialogue, progress.
import { describe, expect, it } from 'vitest';
import { migrate, fresh, SAVE_VERSION, type State } from '../state';
import { mergeSaves } from './merge';
import { evaluate } from './conditions';
import { updateQuests, questStatus, trackedQuest, forceComplete, nextObjective } from './quests';
import { creditChallenge, rankIndex, settle, updateAchievements } from './progress';
import { applyEffects } from './rewards';
import { pickNode, formatLine, npcMarker } from './dialogue';
import { REG } from '../data/registry';

const v04Save = () => ({
  xp: 260, area: 'port', subject: 'apwh', owner: null, updatedAt: 1000,
  flags: { talked_merchant: true, done_q1: true }, examined: ['ledger', 'coin', 'letter', 'monsoon'], passed: ['c1'],
  records: { c1: { attempts: 2, best: 1, max: 1, passed: true }, c2: { attempts: 1, best: 3, max: 3, passed: true } },
  drafts: { c4: { thesis: 'My draft' } }, someFutureField: { keep: true },
});

describe('save migration', () => {
  it('upgrades a v0.4 save without losing anything', () => {
    const s = migrate(v04Save());
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.clock).toBe(8 * 60); // older saves start in the morning
    expect(s.xp).toBe(260);
    expect(s.examined).toEqual(['ledger', 'coin', 'letter', 'monsoon']);
    expect((s.drafts.c4 as { thesis: string }).thesis).toBe('My draft');
    expect(s.records.c1.attempts).toBe(2);
    expect((s as unknown as Record<string, unknown>).someFutureField).toEqual({ keep: true });
    expect(s.flags.visited_port).toBe(true);
  });
  it('credits a pass that v0.4 recorded but never credited', () => {
    expect(migrate(v04Save()).passed).toEqual(['c1', 'c2']);
  });
  it('repairs malformed fields instead of crashing', () => {
    const s = migrate({ xp: 'lots', examined: 'ledger', flags: [1, 2], quests: null, area: 42 });
    expect(s.xp).toBe(0);
    expect(s.examined).toEqual([]);
    expect(s.flags).toEqual({});
    expect(s.quests).toEqual({});
    expect(s.area).toBe('crossroads');
  });
  it('falls back to a safe area when the save names an unknown one', () => {
    expect(migrate({ area: 'atlantis' }, ['crossroads', 'port']).area).toBe('crossroads');
    expect(migrate({ area: 'port' }, ['crossroads', 'port']).area).toBe('port');
  });
});

describe('merging device and cloud saves', () => {
  it('keeps progress from both copies', () => {
    const a = { ...fresh(), xp: 200, examined: ['ledger'], passed: ['c1'], updatedAt: 50, artifacts: ['art_paiza'], drafts: { c4: 'new' } };
    const b = { ...fresh(), xp: 150, examined: ['coin'], passed: [], updatedAt: 10, artifacts: ['art_chao'], drafts: { c4: 'old' },
      records: { c1: { attempts: 3, best: 1, max: 1, passed: true } } };
    const m = mergeSaves(a, b);
    expect(m.xp).toBe(200);
    expect(m.examined.sort()).toEqual(['coin', 'ledger']);
    expect(m.artifacts.sort()).toEqual(['art_chao', 'art_paiza']);
    expect(m.records.c1.attempts).toBe(3);
    expect(m.drafts.c4).toBe('new');
  });
  it('a finished quest stays finished whichever copy has it', () => {
    const a = { ...fresh(), quests: { q1: { status: 'active' as const, obj: [], startedAt: 5 } } };
    const b = { ...fresh(), quests: { q1: { status: 'done' as const, obj: ['layla'], startedAt: 3, doneAt: 9 } } };
    expect(mergeSaves(a, b).quests.q1.status).toBe('done');
    expect(mergeSaves(b, a).quests.q1.obj).toEqual(['layla']);
  });
});

describe('conditions', () => {
  const s = (): State => ({ ...fresh(), examined: ['ledger', 'coin'], passed: ['c1'], flags: { a: true, quiz_x: true, quiz_y: true }, xp: 120 });
  it('evaluates combinations', () => {
    expect(evaluate({ all: [{ seen: 'ledger' }, { passed: 'c1' }] }, s())).toBe(true);
    expect(evaluate({ any: [{ seen: 'stele' }, { flag: 'a' }] }, s())).toBe(true);
    expect(evaluate({ not: { seenAll: ['ledger', 'coin', 'letter'] } }, s())).toBe(true);
    expect(evaluate({ flagsWith: 'quiz_', atLeast: 2 }, s())).toBe(true);
    expect(evaluate({ xp: 121 }, s())).toBe(false);
    expect(evaluate({ count: 'sources', area: 'crossroads', atLeast: 2 }, s())).toBe(true);
    expect(evaluate({ count: 'sources', area: 'port', atLeast: 1 }, s())).toBe(false);
  });
});

describe('quests', () => {
  it('main quests start on their own; side quests wait for their giver', () => {
    const s = fresh();
    updateQuests(s);
    expect(s.quests.q1?.status).toBe('active');
    expect(s.quests.q2?.status).toBe('active');
    expect(s.quests.cr_horses).toBeUndefined();
    s.flags.talked_batu = true;
    updateQuests(s);
    expect(s.quests.cr_horses?.status).toBe('active');
  });
  it('secret quests stay hidden until discovered', () => {
    const s = fresh();
    updateQuests(s);
    expect(questStatus(REG.questById.cr_lodge, s)).toBe('hidden');
    applyEffects([{ flag: 'found_lodge' }, { startQuest: 'cr_lodge' }], s);
    expect(questStatus(REG.questById.cr_lodge, s)).toBe('active');
  });
  it('locked quests say what unlocks them', () => {
    const s = fresh();
    expect(questStatus(REG.questById.q3, s)).toBe('locked');
    expect(REG.questById.q3.lockedHint).toBeTruthy();
  });
  it('objectives are sticky and rewards are granted exactly once', () => {
    const s = fresh();
    s.flags.talked_batu = true;
    updateQuests(s);
    applyEffects([{ artifact: 'art_paiza' }, { flag: 'batu_returned' }], s);
    const xp = s.xp;
    const n = updateQuests(s);
    expect(s.quests.cr_horses.status).toBe('done');
    expect(s.xp).toBe(xp + 40);
    expect(s.titles).toContain('t_rider');
    expect(n.some((x) => x.kind === 'quest-done')).toBe(true);
    delete s.flags.batu_returned;
    updateQuests(s);
    expect(s.xp).toBe(xp + 40);
    expect(s.quests.cr_horses.obj).toContain('return');
  });
  it('the tracker follows a main quest in the current area, so skipping a greeting never freezes it', () => {
    const s = fresh();
    s.examined = ['ledger', 'coin', 'letter']; s.passed = ['c1']; s.flags.visited_port = true;
    updateQuests(s);
    expect(s.quests.q1.status).toBe('active'); // never spoke with Layla
    expect(trackedQuest(s, 'port')?.area).toBe('port');
    expect(trackedQuest(s, 'warehouse')?.area).toBe('port');
    s.tracked = 'q1';
    expect(trackedQuest(s, 'port')?.id).toBe('q1');
  });
  it('a quest completed in developer mode grants its rewards on the next update', () => {
    const s = fresh();
    forceComplete('po_wind', s);
    updateQuests(s);
    expect(s.quests.po_wind.status).toBe('done');
    expect(s.titles).toContain('t_monsoon');
  });
  it('reports the next open objective', () => {
    const s = fresh(); updateQuests(s);
    expect(nextObjective(REG.questById.q2, s)?.id).toBe('ledger');
  });
});

describe('progress', () => {
  it('credits a pass once, with XP and rank', () => {
    const s = fresh();
    const n = creditChallenge('c1', 50, s);
    expect(s.passed).toEqual(['c1']);
    expect(s.xp).toBe(50);
    expect(n.some((x) => x.kind === 'rank')).toBe(true);
    expect(creditChallenge('c1', 50, s)).toEqual([]);
    expect(s.xp).toBe(50);
    expect(rankIndex(s)).toBe(1);
  });
  it('unlocks achievements once', () => {
    const s = fresh(); s.examined = ['ledger'];
    expect(updateAchievements(s, 5).map((a) => a.id)).toContain('a_first_source');
    expect(updateAchievements(s, 6)).toEqual([]);
    expect(s.achievements.a_first_source).toBe(5);
  });
  it('settle runs quests and achievements together', () => {
    const s = fresh(); s.flags.talked_merchant = true;
    const n = settle(s);
    expect(s.quests.q1.status).toBe('done');
    expect(n.some((x) => x.kind === 'quest-done')).toBe(true);
  });
  it('artifacts unlock their encyclopedia entry', () => {
    const s = fresh();
    applyEffects([{ artifact: 'art_kamal' }], s);
    expect(s.codex).toContain('kamal');
    expect(applyEffects([{ artifact: 'art_kamal' }], s)).toEqual([]);
  });
});

describe('dialogue', () => {
  const layla = REG.areaById.crossroads.npcs.find((n) => n.id === 'merchant')!;
  it('picks lines from progress', () => {
    const s = fresh();
    expect(pickNode(layla, s).lines[0]).toMatch(/Welcome/);
    s.flags.talked_merchant = true;
    expect(pickNode(layla, s).lines[0]).toMatch(/handbook/);
    s.passed = ['c1'];
    expect(pickNode(layla, s).lines[0]).toMatch(/Davud/);
  });
  it('fills counts in lines', () => {
    const s = fresh(); s.examined = ['ledger', 'letter'];
    expect(formatLine('You have {count:ledger,coin,letter}/3', s)).toBe('You have 2/3');
  });
  it('marks NPCs that have something new', () => {
    const s = fresh();
    expect(npcMarker(layla, s)).toBe('!');
    s.flags.talked_merchant = true;
    expect(npcMarker(layla, s)).toBe(null);
  });
});
