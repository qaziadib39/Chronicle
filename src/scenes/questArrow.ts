// The gold arrow beside the player and the ring on the next objective (moved out of GameScene).
import Phaser from 'phaser';
import type { GameScene } from './GameScene';
import { state } from '../state';
import { trackedQuest, nextObjective } from '../systems/quests';
import { exitToward, areaOfThing } from '../systems/navigation';

export class QuestArrow {
  private arrow: Phaser.GameObjects.Image;
  private ring: Phaser.GameObjects.Image;

  constructor(private g: GameScene, calm: boolean) {
    this.arrow = g.add.image(0, 0, 'arrow').setDepth(10003).setVisible(false).setScale(1.2);
    this.ring = g.add.image(0, 0, 'ring').setDepth(9998).setVisible(false).setScale(0.6).setAlpha(0.6).setBlendMode(Phaser.BlendModes.ADD);
    if (!calm) g.tweens.add({ targets: this.ring, scale: 0.8, alpha: 0.3, yoyo: true, repeat: -1, duration: 700 });
  }

  update(): void {
    const g = this.g, q = trackedQuest(state, g.area.id);
    const o = q && nextObjective(q, state);
    let target: { x: number; y: number } | undefined;
    if (o?.at) {
      const home = areaOfThing(o.at, state);
      const id = home && home !== g.area.id ? exitToward(g.area.id, home) : o.at;
      target = g.things.find((t) => t.id === id && g.isActive(t));
    }
    if (!target) { this.arrow.setVisible(false); this.ring.setVisible(false); return; }
    this.ring.setVisible(true).setPosition(target.x, target.y);
    const dx = target.x - g.player.x, dy = target.y - (g.player.y - 16), dist = Math.hypot(dx, dy);
    if (dist < 90) { this.arrow.setVisible(false); return; }
    const a = Math.atan2(dy, dx);
    this.arrow.setVisible(true).setRotation(a).setPosition(g.player.x + Math.cos(a) * 30, g.player.y - 16 + Math.sin(a) * 30);
  }
}
