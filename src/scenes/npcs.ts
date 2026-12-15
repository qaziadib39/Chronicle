// NPCs in the scene: placing them for the time of day, wandering near their spot, turning to face
// the player, and blinking. Split out of GameScene.ts in v0.9 (it had grown past 500 lines).
import Phaser from 'phaser';
import type { GameScene, NpcView } from './GameScene';
import { npcPlace } from '../systems/schedule';
import { clearPath } from './movement';
import { DIRS } from '../gfx/chars';
import { reducedMotion } from '../ui/ui';
import { blinkIdle } from './blink';

/** Puts every NPC at their spot for this time of day (or hides them if they are elsewhere). */
export function placeNpcs(g: GameScene): void {
  for (const v of g.npcViews) {
    const p = npcPlace(v.npc, g.part);
    v.here = p.area === g.area.id;
    if (!v.here || (v.home[0] === p.x && v.home[1] === p.y)) continue;
    v.home = [p.x, p.y]; v.target = undefined;
    moveNpc(v, p.x, p.y);
  }
}

export function moveNpc(v: NpcView, x: number, y: number): void {
  const s = v.sprite;
  s.setPosition(x, y).setDepth(y);
  v.label.setPosition(x, y - 36); v.mark.setPosition(x, y - 52);
  v.thing.x = x; v.thing.y = y - 12;
  if (v.zone) { v.zone.setPosition(x, y - 4); (v.zone.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject(); }
}

export function updateNpcs(g: GameScene, time: number, delta: number): void {
  const calm = reducedMotion();
  blinkIdle([...g.npcViews.map((v) => v.sprite), ...g.keepers], time, calm);
  for (const v of g.npcViews) {
    if (!v.sprite.visible) continue;
    const s = v.sprite;
    const ddx = g.player.x - s.x, ddy = g.player.y - s.y;
    const close = Math.abs(ddx) < 70 && Math.abs(ddy) < 70;
    // Wandering NPCs stroll near their spot, and stop to face a player who comes close.
    if (v.npc.wander && !calm && !close) {
      if (!v.target && time > v.waitUntil) {
        const r = v.npc.wander;
        const t: [number, number] = [v.home[0] + (Math.random() * 2 - 1) * r, v.home[1] + (Math.random() * 2 - 1) * r * 0.5];
        // Only walk where the way is clear (Bugs #3): otherwise try again later.
        if (clearPath(g.walk, s.x, s.y, t[0], t[1])) v.target = t; else v.waitUntil = time + 1000;
      }
      if (v.target) {
        const tx = v.target[0] - s.x, ty = v.target[1] - s.y, dist = Math.hypot(tx, ty);
        if (dist < 1.5) { v.target = undefined; v.waitUntil = time + 1500 + Math.random() * 2500; s.anims.stop(); s.setFrame(v.dir * 3); }
        else {
          const step = Math.min(dist, (28 * delta) / 1000);
          v.dir = Math.abs(tx) > Math.abs(ty) ? (tx < 0 ? 1 : 2) : (ty < 0 ? 3 : 0);
          s.anims.play(`npc_${v.npc.id}-${DIRS[v.dir]}`, true);
          moveNpc(v, s.x + (tx / dist) * step, s.y + (ty / dist) * step);
        }
      }
    } else if (close) {
      if (v.target) { v.target = undefined; s.anims.stop(); }
      const d = Math.abs(ddx) > Math.abs(ddy) ? (ddx < 0 ? 1 : 2) : (ddy < 0 ? 3 : 0);
      v.dir = d; s.setFrame(d * 3);
    }
  }
}
