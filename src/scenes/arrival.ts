// The first time the player reaches a place: a title card and a slow camera pan across it.
// Any key, click or tap skips it. With reduced motion there is no card or pan, only the usual
// notice, so nothing moves on its own.
import Phaser from 'phaser';
import type { Area } from '../data/types';

export function playArrival(scene: Phaser.Scene, a: Area, target: Phaser.GameObjects.Components.Transform, calm: boolean, done: () => void): boolean {
  if (calm || !a.arrival) return false;
  const card = document.createElement('div');
  card.id = 'arrival'; card.setAttribute('role', 'status');
  const h = document.createElement('h2'); h.textContent = a.name;
  const p = document.createElement('p'); p.textContent = a.arrival;
  const hint = document.createElement('small'); hint.textContent = 'Press any key or tap to continue';
  card.append(h, p, hint);
  document.body.append(card);

  const cam = scene.cameras.main;
  cam.stopFollow();
  const startX = target.x < a.w / 2 ? a.w - 300 : 300;
  cam.centerOn(startX, a.h / 2);
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    document.removeEventListener('keydown', skip, true);
    document.removeEventListener('pointerdown', skip, true);
    cam.panEffect.reset();
    cam.startFollow(target, true, 0.1, 0.1);
    card.classList.add('out');
    window.setTimeout(() => card.remove(), 400);
    done();
  };
  const skip = (e: Event) => { e.preventDefault(); e.stopPropagation(); finish(); };
  document.addEventListener('keydown', skip, true);
  document.addEventListener('pointerdown', skip, true);
  cam.pan(target.x, target.y, 3200, 'Sine.easeInOut', false, (_c: unknown, progress: number) => { if (progress >= 1) window.setTimeout(finish, 900); });
  return true;
}
