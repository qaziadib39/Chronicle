// Content integrity and a scripted play-through of every quest, run on the pure systems.
import { SOURCE_KNOWLEDGE } from './knowledge';
import { describe, expect, it } from 'vitest';
import { validateContent } from './validate';
import { AREAS, AREA_LIST } from './areas';
import { QUEST_LIST } from './quests';
import { ARTIFACT_LIST } from './artifacts';
import { ACHIEVEMENT_LIST } from './progression';
import { SOURCE_CODEX } from './codex';
import { fresh, type State } from '../state';
import { pickNode, talkFlagOf } from '../systems/dialogue';
import { applyEffects } from '../systems/rewards';
import { evaluate } from '../systems/conditions';
import { settle, creditChallenge } from '../systems/progress';
import { questStatus } from '../systems/quests';
import { pickUp } from '../systems/trade';
import { changeCoins } from '../systems/changer';

describe('content integrity', () => {
  it('every id, flag and choice a rule mentions exists, and everything is reachable', () => {
    expect(validateContent()).toEqual([]);
  });
  it('every NPC is labeled fictional and has an occupation', () => {
    for (const a of AREA_LIST) for (const n of a.npcs) { expect(n.fictional).toBe(true); expect(n.role.length > 3).toBe(true); }
  });
  it('every artifact says whether it is real-type, reconstruction or illustrative', () => {
    for (const a of ARTIFACT_LIST) expect(['real-type', 'reconstruction', 'illustrative'].includes(a.authenticity)).toBe(true);
  });
  it('has the three quest categories in every outdoor area', () => {
    for (const area of ['crossroads', 'port', 'bazaar']) for (const cat of ['main', 'side', 'secret'])
      expect(QUEST_LIST.some((q) => q.area === area && q.category === cat)).toBe(true);
  });
});

/** A tiny player that acts on the pure state the way GameScene does. */
function player() {
  const s: State = fresh();
  const step = () => settle(s);
  const npc = (id: string) => AREA_LIST.flatMap((a) => a.npcs).find((n) => n.id === id)!;
  const findDef = (id: string) => AREA_LIST.flatMap((a) => a.finds).find((f) => f.id === id)!;
  return {
    s,
    visit(area: string) { s.area = area; s.flags[`visited_${area}`] = true; step(); },
    talk(id: string, pick: 'good' | 'bad' = 'good') {
      const n = npc(id);
      expect(evaluate(n.present, s)).toBe(true);
      const node = pickNode(n, s);
      s.flags[talkFlagOf(n)] = true;
      applyEffects(node.effects, s);
      if (node.once) s.flags[node.once] = true;
      if (node.choices) {
        const c = node.choices.find((x) => (pick === 'good' ? x.good : !x.good)) ?? node.choices[0];
        applyEffects(c.effects, s);
      }
      step();
      return node;
    },
    examine(sourceId: string) { if (!s.examined.includes(sourceId)) s.examined.push(sourceId); applyEffects([{ codex: SOURCE_CODEX[sourceId] }, ...(SOURCE_KNOWLEDGE[sourceId] ? [{ learn: SOURCE_KNOWLEDGE[sourceId] }] : [])], s); step(); },
    sail() { s.flags.sailed_coast = true; step(); },
    find(id: string) {
      const f = findDef(id);
      expect(evaluate(f.visible, s)).toBe(true);
      applyEffects(f.effects, s); step();
    },
    canUse(exitId: string) { const e = AREA_LIST.flatMap((a) => a.exits).find((x) => x.id === exitId)!; return evaluate(e.requires, s) && evaluate(e.visible, s); },
    pass(id: string) { creditChallenge(id, 50, s); s.records[id] = { attempts: 1, best: 7, max: 7, passed: true }; step(); },
  };
}

describe('a full play-through', () => {
  it('can finish every quest, find every artifact, and unlock every achievement', () => {
    const p = player();
    const { s } = p;
    // ---- Crossroads
    p.visit('crossroads');
    p.talk('merchant');
    expect(p.canUse('cr_to_port')).toBe(false);
    ['pegolotti', 'coin', 'letter', 'ledger'].forEach((x) => p.examine(x));
    p.talk('davud'); p.find('f_decree');
    expect(p.canUse('cr_caravanserai')).toBe(true);
    p.visit('caravanserai'); p.talk('liwen'); p.talk('liwen');
    p.talk('benedetto'); p.find('f_celadon'); p.find('f_brocade'); p.find('f_pepper'); p.talk('benedetto');
    p.visit('crossroads');
    p.talk('davud'); p.talk('davud');
    expect(s.quests.cr_paper.status).toBe('done');
    p.talk('batu'); p.find('f_paiza'); p.talk('batu');
    p.talk('temur'); p.talk('merchant'); p.find('f_tollpost'); p.talk('temur');
    p.talk('yohannan'); p.talk('sengge'); p.talk('kamal'); p.talk('yohannan');
    p.talk('kamal'); expect(p.canUse('cr_lodge')).toBe(false);
    p.find('f_lodge_sign'); expect(p.canUse('cr_lodge')).toBe(true);
    p.visit('khanqah'); p.talk('nur'); p.find('f_tasbih');
    p.visit('crossroads');
    p.talk('sengge'); p.find('f_sutra'); p.talk('sengge');
    p.find('f_lustre');
    p.talk('scribe'); p.pass('c1');
    expect(p.canUse('cr_to_port')).toBe(true);
    // ---- Port
    p.visit('port'); p.talk('kamau');
    ['monsoon', 'kilwa', 'stele', 'coin_song', 'windmap'].forEach((x) => p.examine(x));
    p.talk('ismail'); p.pass('c2'); p.talk('yusuf'); p.pass('c3');
    expect(p.canUse('po_warehouse')).toBe(false);
    p.talk('devji'); p.talk('abdullah'); p.talk('abdullah'); p.talk('devji');
    expect(s.quests.po_wind.status).toBe('done');
    expect(p.canUse('po_warehouse')).toBe(true);
    p.talk('salim'); p.talk('zena'); p.talk('devji'); p.find('f_scale'); p.talk('salim');
    p.talk('juma');
    p.visit('warehouse'); p.talk('fatuma'); p.find('f_coir'); p.find('f_beads'); p.find('f_kamal');
    p.visit('port'); p.talk('juma'); p.talk('abdullah');
    p.talk('hassan'); p.find('f_shard'); p.talk('hassan');
    // v0.8 knowledge-gated quests: Ibn Battuta opens 'Gold from Sofala'; knowing the monsoon opens 'Along the Coast'.
    p.examine('battuta_kilwa'); if (!p.s.passed.includes('c6')) p.pass('c6');
    p.talk('zena'); p.talk('salim'); p.talk('zena');
    p.talk('juma'); p.sail(); p.talk('juma');
    // ---- Imperial city
    p.visit('bazaar'); p.talk('emre');
    ['millet', 'army', 'mughal'].forEach((x) => p.examine(x));
    expect(p.canUse('ba_divan')).toBe(false);
    p.talk('ahmed'); p.talk('yakub');
    expect(p.canUse('ba_divan')).toBe(true);
    p.talk('huseyin'); p.talk('khachatur');
    p.visit('divan'); p.find('f_register'); p.talk('ali'); p.talk('ali'); p.find('f_ferman');
    p.talk('kadi'); p.find('f_kanun'); p.talk('rafael'); p.talk('kadi');
    p.visit('bazaar');
    // v0.11: pick up the ducat and change it at the changer's shop (Coin of the Realm).
    pickUp(s, AREAS.bazaar.goods!.find((g) => g.good === 'ducat')!); expect(changeCoins(s, 'ducat')).toBeGreaterThan(0); settle(s);
    p.talk('ahmed'); p.talk('ahmed'); p.talk('ahmed');
    p.find('f_inscription'); p.talk('huseyin');
    p.talk('rahim'); p.talk('khachatur');
    p.talk('huseyin'); p.find('f_mark'); p.talk('huseyin');
    p.find('f_mohur'); p.talk('rahim');
    p.find('f_iznik');
    p.talk('rahim'); p.pass('c5'); p.talk('selim'); p.pass('c4');

    const unfinished = QUEST_LIST.filter((q) => questStatus(q, s) !== 'done').map((q) => `${q.id}: ${q.objectives.filter((o) => !s.quests[q.id]?.obj.includes(o.id)).map((o) => o.id)}`);
    expect(unfinished).toEqual([]);
    expect(ARTIFACT_LIST.filter((a) => !s.artifacts.includes(a.id)).map((a) => a.id)).toEqual([]);
    expect(ACHIEVEMENT_LIST.filter((a) => !s.achievements[a.id]).map((a) => a.id)).toEqual([]);
    expect(s.titles.length).toBe(11);
    // The Supabase schema caps saved XP at 10,000 (supabase/schema.sql). Stay well under it.
    expect(s.xp < 5000).toBe(true);
  });

  it('wrong answers still finish quests (choices teach, they never lock content)', () => {
    const p = player();
    p.visit('crossroads'); p.talk('merchant'); p.examine('ledger'); p.talk('davud'); p.find('f_decree');
    p.visit('caravanserai'); p.talk('liwen'); p.talk('liwen');
    p.visit('crossroads'); p.talk('davud', 'bad');
    expect(p.s.quests.cr_paper.status).toBe('done');
    expect(p.s.flags.quiz_paper).toBeUndefined();
  });
});

describe('areas', () => {
  it('outdoor areas fit in one texture on low-end GPUs (max 2048 px)', () => {
    for (const a of AREA_LIST) { expect(a.w <= 2048).toBe(true); expect(a.h <= 2048).toBe(true); }
  });
  it('interiors know their outdoor area', () => {
    for (const a of AREA_LIST.filter((x) => x.interior)) expect(!!AREAS[a.parent!]).toBe(true);
  });
});

describe('legal lines (v0.14)', () => {
  it('the AP trademark line names College Board and says it does not endorse the game', async () => {
    const { AP_TRADEMARK } = await import('./legal');
    expect(AP_TRADEMARK).toMatch(/^AP is a registered trademark of College Board/);
    expect(AP_TRADEMARK).toContain('does not endorse');
  });
});
