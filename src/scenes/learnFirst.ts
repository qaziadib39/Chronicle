// Shows a Beginner the key-idea card of a quest that has just become active (v0.13, phase 1), once,
// when nothing else is on screen, and at least CARD_GAP_MS of play after the last one (two quests start
// together at the beginning, and two cards back to back is too much). Each card can be read again in the journal.
import type { GameScene } from './GameScene';
import { state, save } from '../state';
import { nextLearnCard, learnedFlag, cardLines } from '../systems/levels';

const CARD_GAP_MS = 20000;
let checkAt = 0;
export function tickLearnFirst(g: GameScene, time: number): void {
  if (time < checkAt) return;
  checkAt = time + 800;
  if (g.ui.isOpen() || g.busy) return;
  const next = nextLearnCard(state);
  if (!next) return;
  state.flags[learnedFlag(next.id)] = true; save();
  checkAt = time + CARD_GAP_MS;
  g.ui.showMessage(`Key idea: ${next.card.title}`, cardLines(next.card));
}
