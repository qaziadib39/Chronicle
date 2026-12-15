// What happens when the player talks, reads, finds, takes a challenge, listens or travels.
// Each turns an interaction into rule-system calls, then asks the scene to show the results.
import Phaser from 'phaser';
import type { GameScene } from './GameScene';
import type { CrowdDef, Exit, FindDef, Npc, TalkDef } from '../data/types';
import { state, save } from '../state';
import { SOURCES, CHALLENGES, SOURCE_CODEX, CHALLENGE_CODEX, AREAS } from '../data/content';
import { REG } from '../data/registry';
import { runChallenge, xpFor, type Result } from '../ui/challenges';
import { iconURL } from '../gfx/icons';
import { portraits, portraitOf } from '../gfx/chars';
import { sfx } from '../audio';
import { evaluate } from '../systems/conditions';
import { applyEffects, type Notice } from '../systems/rewards';
import { SOURCE_KNOWLEDGE } from '../data/knowledge';
import { creditChallenge } from '../systems/progress';
import { pickNode, formatLine, talkFlagOf, moodOf } from '../systems/dialogue';
import { heardFlag } from '../systems/barks';
import { logEvent } from '../systems/devlog';
import { REPLIES, smalltalkAnswer, chatLines, type Reply } from '../systems/smalltalk';
import type { DialogueSpec } from '../ui/ui';
import { showEnding, FINAL_CHALLENGE } from '../ui/ending';

export function talkTo(g: GameScene, n: Npc): void {
  const node = pickNode(n, state);
  const fmt = (ls: string[]) => ls.map((l) => formatLine(l, state));
  sfx.click();
  logEvent('talk', `${n.name}: node ${n.dialogue.indexOf(node)}`);
  let picked: number | null = null;
  g.ui.showDialogue({
    name: n.name, role: n.role, portrait: portraitOf('npc_' + n.id, moodOf(node)), lines: fmt(node.lines),
    player: { name: 'You', portrait: portraits[g.playerKey] }, pitch: voicePitch(n.id),
    choices: node.choices?.map((c) => c.text),
    onChoice: (i) => { picked = i; return fmt(node.choices![i].reply); },
    smalltalk: smalltalkFor(g, { name: n.name, role: n.role, smalltalk: n.smalltalk }),
  }, () => {
    const notes: Notice[] = [];
    const flag = talkFlagOf(n);
    if (!state.flags[flag]) {
      state.flags[flag] = true;
      const xp = n.meetXp ?? 10;
      if (xp) { state.xp += xp; notes.push({ kind: 'xp', text: `+${xp} XP: Met ${n.name}`, xp }); }
    }
    if (node.once) state.flags[node.once] = true;
    notes.push(...applyEffects(node.effects, state));
    if (picked !== null) {
      const c = node.choices![picked];
      logEvent('choice', `${n.name}: ${c.text}`);
      notes.push(...applyEffects(c.effects, state));
      if (c.good !== undefined) notes.push({ kind: 'info', text: c.good ? 'A well-supported answer.' : 'Not the best-supported answer, but you learned why.' });
    }
    const view = g.npcViews.find((v) => v.npc === n);
    g.show(notes, view?.sprite.x ?? n.x, (view?.sprite.y ?? n.y) - 40);
    const o = n.offers;
    if (o && evaluate(o.ready, state) && !state.passed.includes(o.challengeId)) g.challenge(o.challengeId);
    else g.refresh();
  });
}

/** The player listened to a whole overheard exchange. */
export function heardTalk(g: GameScene, t: TalkDef): void {
  state.flags[heardFlag(t)] = true;
  logEvent('heard', t.id);
  g.show(applyEffects(t.effects, state), g.player.x, g.player.y - 40);
  g.refresh();
}

export function examineSource(g: GameScene, sourceId: string, x: number, y: number): void {
  const s = SOURCES[sourceId];
  const isNew = !state.examined.includes(sourceId);
  sfx.page();
  g.ui.showSource(s, () => {
    if (isNew) {
      state.examined.push(sourceId); state.xp += 10;
      logEvent('source', sourceId);
      const notes: Notice[] = [{ kind: 'xp', text: `+10 XP: Collected ${s.title}`, xp: 10 }, ...applyEffects([{ codex: SOURCE_CODEX[sourceId] }, { insight: 10 }, ...(SOURCE_KNOWLEDGE[sourceId] ? [{ learn: SOURCE_KNOWLEDGE[sourceId] }] : [])], state)];
      g.show(notes, x, y);
    }
    g.refresh();
  }, isNew);
}

export function discoverFind(g: GameScene, f: FindDef): void {
  const first = !state.flags['found_' + f.id];
  const art = f.effects.map((e) => ('artifact' in e ? REG.artifactById[e.artifact] : undefined)).find(Boolean);
  sfx.pickup();
  g.ui.showFind(f.title, f.text, art, iconURL(art?.icon ?? f.icon), () => {
    if (first) {
      state.flags['found_' + f.id] = true;
      const notes = applyEffects([...f.effects, ...(art ? [{ insight: 8 }] : [])], state);
      if (f.hidden) notes.unshift({ kind: 'info', text: 'You found something hidden!' });
      g.show(notes, f.x, f.y);
      const v = g.finds.find((x) => x.def === f);
      v?.glow.setVisible(false); v?.sprite.setAlpha(0.45);
    }
    g.refresh();
  });
}

export function openChallenge(g: GameScene, id: string): void {
  const c = CHALLENGES[id];
  runChallenge(g.ui, c, c.sourceIds.map((i) => SOURCES[i]), {
    onPass: (r: Result) => {
      const notes = creditChallenge(id, xpFor(c, r), state);
      if (!notes.length) return;
      logEvent('challenge', `${id} passed`);
      notes.push(...applyEffects([{ codex: CHALLENGE_CODEX[id] }, { insight: 15 }], state));
      g.ui.banner(c.title, `+${xpFor(c, r)} XP`, 'challenge');
      save();
      g.show(notes.filter((n) => n.kind !== 'xp'), g.player.x, g.player.y - 40);
      g.refresh();
    },
    onClose: () => {
      // Passing the final DBQ ends the chapter: show the ending once (it can be seen again from the journal).
      if (id === FINAL_CHALLENGE && state.passed.includes(id) && !state.flags.ending_seen) {
        state.flags.ending_seen = true; save();
        showEnding(g.ui, () => g.refresh());
      } else g.refresh();
    },
  });
}

export function travelThrough(g: GameScene, e: Exit): void {
  if (!evaluate(e.requires, state)) { sfx.bad(); g.ui.toast(`\u{1F512} ${e.locked ?? 'This way is closed for now.'}`, true); return; }
  if (e.closed && evaluate(e.closed.when, state)) { sfx.bad(); g.ui.toast(`\u{1F319} ${e.closed.msg}`, true); return; }
  // A door into or out of a building knocks and creaks; a road out of town has the travel notes.
  g.busy = true; if (g.area.interior || AREAS[e.to]?.interior) sfx.door(); else sfx.travel();
  logEvent('travel', `${g.area.id} → ${e.to}`);
  state.area = e.to; save();
  const cam = g.cameras.main;
  cam.fadeOut(350, 0, 0, 0);
  cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => g.scene.restart({ spawn: e.spawn }));
}

/** The four basic replies, answered for this person in this place. */
function smalltalkFor(g: GameScene, who: Parameters<typeof smalltalkAnswer>[1]): NonNullable<DialogueSpec['smalltalk']> {
  return { options: REPLIES, answer: (k) => smalltalkAnswer(k as Reply, who, g.area.parent ?? g.area.id, state) };
}

/**
 * Talking to an ordinary person in the crowd: everyday talk, no quest information. The first chat
 * with each person is worth a little XP; after that, none.
 */
export function chatWith(g: GameScene, c: CrowdDef): void {
  const role = c.role.charAt(0).toUpperCase() + c.role.slice(1);
  sfx.click();
  logEvent('talk', `${c.id} (crowd)`);
  g.ui.showDialogue({
    name: role, portrait: portraits['crowd_' + c.id], lines: chatLines(c, state),
    player: { name: 'You', portrait: portraits[g.playerKey] }, pitch: voicePitch(c.id),
    smalltalk: smalltalkFor(g, { role: c.role }),
  }, () => {
    const flag = `chat_${c.id}`;
    if (!state.flags[flag]) {
      state.flags[flag] = true; state.xp += 2;
      g.show([{ kind: 'xp', text: '+2 XP: Met someone new', xp: 2 }], g.player.x, g.player.y - 40);
    }
    g.refresh();
  });
}

/** A steady voice pitch per character, between 0.8 and 1.25, from their id. */
export function voicePitch(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 0.8 + (h % 46) / 100;
}
