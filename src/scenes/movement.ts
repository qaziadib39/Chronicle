// Small movement helpers for the scene: line-of-walk checks, sliding round corners, and the
// screen-reader line for overheard speech.
import Phaser from 'phaser';
import type { GameScene } from './GameScene';
import type { WalkGrid } from '../data/validate';

/** True when every point along the straight line is walkable ground. */
export function clearPath(walk: WalkGrid, x0: number, y0: number, x1: number, y1: number): boolean {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6);
  for (let i = 1; i <= steps; i++) if (!walk.at(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps)) return false;
  return true;
}

/**
 * Walking straight into the edge of a corner slides the player around it instead of sticking:
 * if a few pixels to one side is free, add a sideways push.
 */
export function cornerAssist(g: GameScene, body: Phaser.Physics.Arcade.Body, dx: number, dy: number): void {
  if (g.dev.noclip || (dx !== 0) === (dy !== 0) || !body.blocked) return;
  const blocked = dx > 0 ? body.blocked.right : dx < 0 ? body.blocked.left : dy > 0 ? body.blocked.down : body.blocked.up;
  if (!blocked) return;
  for (const side of [-1, 1]) {
    const ox = dy ? side * 7 : dx * 2, oy = dx ? side * 7 : dy * 2;
    if (!g.physics.overlapRect(body.x + ox, body.y + oy, body.width, body.height, false, true).length) {
      body.setVelocity(dy ? side * 90 : body.velocity.x, dx ? side * 90 : body.velocity.y);
      return;
    }
  }
}

/** Overheard speech for screen readers. */
export function announce(text: string): void {
  let live = document.getElementById('overheard');
  if (!live) {
    live = document.createElement('div'); live.id = 'overheard'; live.className = 'sr-only';
    live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-label', 'Overheard nearby');
    document.body.append(live);
  }
  live.textContent = text;
}
