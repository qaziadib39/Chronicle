// Feeds the animal check (systems/animalWatch.ts) from the running scene: every critter, tethered prop
// and caravan camel registers here when the place is built. Ticks four times a second (cheap).
import type Phaser from 'phaser';
import { observe, sigOf, SEEN_RANGE, type Watched } from '../systems/animalWatch';

interface Entry { w: Watched; obj: Phaser.GameObjects.Image }
const BY_SCENE = new WeakMap<Phaser.Scene, { list: Entry[]; acc: number }>();

const of = (scene: Phaser.Scene) => { let v = BY_SCENE.get(scene); if (!v) { v = { list: [], acc: 0 }; BY_SCENE.set(scene, v); } return v; };

/** Forgets the last place's animals (call when a place is built). */
export function resetWatch(scene: Phaser.Scene): void { BY_SCENE.set(scene, { list: [], acc: 0 }); }

export function watchAnimal(scene: Phaser.Scene, kind: string, obj: Phaser.GameObjects.Image): void {
  const v = of(scene), key = obj.texture?.key ?? '';
  v.list.push({ obj, w: { id: `${kind}#${v.list.length + 1}`, kind, sig: sigOf(obj.x, obj.y, key, obj.flipX), seenMs: 0, changes: 0, x: obj.x, y: obj.y } });
}

export function tickWatch(scene: Phaser.Scene, delta: number, player: { x: number; y: number }): void {
  const v = of(scene);
  v.acc += delta;
  if (v.acc < 250) return;
  for (const { w, obj } of v.list) {
    if (!obj.active) continue;
    const near = obj.visible && Math.hypot(obj.x - player.x, obj.y - player.y) < SEEN_RANGE;
    observe(w, sigOf(obj.x, obj.y, obj.texture.key, obj.flipX), obj.x, obj.y, near, v.acc);
  }
  v.acc = 0;
}

/** The check's current state, one row per animal. */
export const watchReport = (scene: Phaser.Scene): Watched[] => of(scene).list.filter((e) => e.obj.active).map((e) => ({ ...e.w }));
