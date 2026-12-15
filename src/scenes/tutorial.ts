// Shows the tutorial steps (systems/tutorial.ts) in a small box above the game, watching what the
// player does. Finishing or skipping sets tutorial_done in the save.
import type { GameScene } from './GameScene';
import { TUTORIAL, stepDone, wantsTutorial } from '../systems/tutorial';
import { state, save } from '../state';

export class Tutorial {
  private box: HTMLElement | null = null;
  private step = 0;
  private since = 0;
  private moved = 0;
  private last: [number, number] | null = null;
  private talkedAt = 0;
  private journal = false;

  constructor(private g: GameScene) {
    if (!wantsTutorial(state)) return;
    document.getElementById('tutorial')?.remove();
    const box = document.createElement('div');
    box.id = 'tutorial'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    document.getElementById('wrap')?.append(box);
    this.box = box;
    this.show(0, performance.now());
  }

  private talkedCount = () => Object.keys(state.flags).filter((k) => k.startsWith('talked_')).length;

  private show(step: number, now: number): void {
    if (!this.box) return;
    this.step = step; this.since = now; this.moved = 0; this.talkedAt = this.talkedCount(); this.journal = false;
    const t = document.createElement('span');
    t.textContent = `Step ${step + 1} of ${TUTORIAL.length}: ${TUTORIAL[step].text}`;
    const skip = document.createElement('button');
    skip.type = 'button'; skip.className = 'mini ghost'; skip.textContent = 'Skip tutorial';
    skip.onclick = () => this.end();
    this.box.replaceChildren(t, skip);
  }

  end(): void {
    state.flags.tutorial_done = true; save();
    this.box?.remove(); this.box = null;
  }

  /** Called every frame. */
  tick(now: number): void {
    if (!this.box) return;
    const p = this.g.player;
    if (this.last) this.moved += Math.hypot(p.x - this.last[0], p.y - this.last[1]);
    this.last = [p.x, p.y];
    if (this.g.ui.isOpen() && this.g.ui.card.className === 'journal') this.journal = true;
    this.box.hidden = this.g.ui.isOpen(); // never cover a panel
    const seen = { moved: this.moved, talked: this.talkedCount() > this.talkedAt, journal: this.journal, msInStep: now - this.since };
    if (!stepDone(this.step, seen)) return;
    if (this.step + 1 < TUTORIAL.length) this.show(this.step + 1, now); else this.end();
  }
}
