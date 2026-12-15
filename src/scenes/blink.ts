// Idle life: now and then a standing character blinks (vault 06 Art, "Art Techniques" §9).
// Each character blinks every 3 to 6 seconds; off under Reduce motion.
import Phaser from 'phaser';
import { blinkFrame } from '../gfx/chars';

const next = new WeakMap<Phaser.GameObjects.Sprite, number>();

export function blinkIdle(sprites: Iterable<Phaser.GameObjects.Sprite>, time: number, calm: boolean): void {
  if (calm) return;
  for (const s of sprites) {
    if (!s.visible || s.anims?.isPlaying) continue;
    const at = next.get(s);
    if (at === undefined) { next.set(s, time + 3000 + Math.random() * 3000); continue; }
    if (time < at) continue;
    next.set(s, time + 3000 + Math.random() * 3000);
    const f = Number(s.frame?.name);
    if (!Number.isInteger(f) || f % 3 !== 0 || f >= 12) continue; // only standing frames
    s.setFrame(blinkFrame(f / 3));
    s.scene.time.delayedCall(130, () => { if (Number(s.frame?.name) === blinkFrame(f / 3)) s.setFrame(f); });
  }
}
