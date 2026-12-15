// Tethered camels (props) shift between idle poses and breathe, so they read as alive (v0.12).
// Nothing moves under Reduce motion: the caller only calls this when the place is not calm.
import Phaser from 'phaser';
import { CAMEL_IDLE, HORSE_IDLE, nextIdlePose } from '../systems/animalIdle';
import { poseTexture } from '../gfx/art';

export function idleCamel(scene: Phaser.Scene, img: Phaser.GameObjects.Image, which: 'a' | 'b'): void {
  let pose = CAMEL_IDLE[which][0][0];
  const swap = () => {
    if (!img.active) return;
    pose = nextIdlePose(CAMEL_IDLE[which], Math.random(), pose);
    img.setTexture(`camel_${which}_${pose}`);
    scene.time.delayedCall(1800 + Math.random() * 3200, swap);
  };
  scene.time.delayedCall(Math.random() * 2500, swap);
  // Breathing: the body swells by a pixel and settles.
  scene.tweens.add({ targets: img, scaleY: 1.02, yoyo: true, repeat: -1, duration: 1600 + Math.random() * 600, ease: 'Sine.easeInOut' });
}

/** Tethered horses (props, v0.13) change pose every 1.5–4 s and breathe, like the camels. */
export function idleHorse(scene: Phaser.Scene, img: Phaser.GameObjects.Image, region: string): void {
  let pose = HORSE_IDLE[0][0];
  const swap = () => {
    if (!img.active) return;
    pose = nextIdlePose(HORSE_IDLE, Math.random(), pose);
    img.setTexture(poseTexture(scene, 'horse', pose, region));
    scene.time.delayedCall(1500 + Math.random() * 2500, swap);
  };
  scene.time.delayedCall(Math.random() * 1500, swap);
  scene.tweens.add({ targets: img, scaleY: 1.02, yoyo: true, repeat: -1, duration: 1500 + Math.random() * 600, ease: 'Sine.easeInOut' });
}
