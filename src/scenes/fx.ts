// Visual feedback in the game world: bursts, floating text, rings. Respects reduced motion.
import Phaser from 'phaser';
import { reducedMotion } from '../ui/ui';

export class Fx {
  private burst: Phaser.GameObjects.Particles.ParticleEmitter;
  constructor(private scene: Phaser.Scene) {
    this.burst = scene.add.particles(0, 0, 'mote', {
      lifespan: 700, speed: { min: 40, max: 120 }, scale: { start: 1.4, end: 0 }, alpha: { start: 1, end: 0 },
      tint: [0xffe08a, 0xfff6c0, 0xe8c46a], blendMode: 'ADD', emitting: false,
    }).setDepth(10001);
  }

  /** Sparkles and a floating line of text, e.g. when a document or artifact is collected. */
  collect(x: number, y: number, text: string, color = '#ffe08a'): void {
    if (!reducedMotion()) this.burst.explode(18, x, y);
    this.float(x, y - 18, text, color);
  }

  float(x: number, y: number, text: string, color = '#ffe08a'): void {
    const t = this.scene.add.text(x, y, text, { fontFamily: 'Georgia, serif', fontSize: '13px', fontStyle: 'bold', color, stroke: '#1d1420', strokeThickness: 4 })
      .setOrigin(0.5, 1).setDepth(10002).setResolution(2);
    this.scene.tweens.add({ targets: t, y: y - (reducedMotion() ? 0 : 26), alpha: 0, duration: 1400, delay: 400, ease: 'Sine.easeIn', onComplete: () => t.destroy() });
  }

  /** An expanding ring, for level-ups and unlocks. */
  ring(x: number, y: number, tint = 0xffe08a): void {
    if (reducedMotion()) return;
    const r = this.scene.add.image(x, y, 'ring').setTint(tint).setDepth(10001).setScale(0.3).setBlendMode(Phaser.BlendModes.ADD);
    this.scene.tweens.add({ targets: r, scale: 2.4, alpha: 0, duration: 900, ease: 'Cubic.easeOut', onComplete: () => r.destroy() });
  }

  flash(): void {
    if (!reducedMotion()) this.scene.cameras.main.flash(250, 255, 236, 180);
  }
}
