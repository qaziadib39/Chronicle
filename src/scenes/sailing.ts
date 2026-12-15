// Sailing a small hired boat at the port: the player rides in it, steers with the same keys,
// can visit the sandbar (a fisherman to talk to, a cowrie shell to find) and returns to the dock.
// While sailing, the things the player can reach are the sailing things only.
import Phaser from 'phaser';
import type { GameScene, Thing } from './GameScene';
import type { ServiceDef } from '../data/types';
import { state, save } from '../state';
import { spend, coinText } from '../systems/economy';
import { boatSpeed, canSail } from '../systems/sailing';
import { currentWeather, windOf } from '../systems/world';
import { registerChar } from '../gfx/chars';
import { propTexture } from '../gfx/art';
import { chatWith } from './interact';
import { logEvent } from '../systems/devlog';
import { sfx } from '../audio';
import { audio } from '../sound/engine';
import { FileLoop } from '../sound/files';

export class Sailing {
  private boat: Phaser.GameObjects.Image;
  private extras: Phaser.GameObjects.GameObject[] = [];
  private saved: Thing[];
  private splashAt = 0;
  /** Water lapping at the hull (a recorded loop, once that file is in the game). */
  private lap?: FileLoop;

  constructor(private g: GameScene, private sv: ServiceDef) {
    const a = g.area, sail = a.sail!, [sx, sy] = sail.start;
    this.saved = g.things;
    this.boat = g.add.image(sx, sy, propTexture(g, 'mtepe', a.parent ?? a.id)).setOrigin(0.5, 0.6).setScale(0.5);
    const f = sail.fisher, [fx, fy] = f.path[0];
    registerChar(g, 'crowd_' + f.id, f.look);
    this.extras.push(g.add.sprite(fx, fy, 'crowd_' + f.id, 0).setOrigin(0.5, 1).setDepth(fy));
    const things: Thing[] = [
      { id: 'sail_fisher', label: `Talk to the ${f.role}`, x: fx, y: fy - 12, reach: 30, act: () => chatWith(g, f) },
      { id: 'sail_dock', label: 'Sail back to the dock', x: sx, y: sy - 10, reach: 20, act: () => this.end('You tie up the boat and step back onto the dock.') },
    ];
    const find = sail.find;
    if (!state.flags['found_' + find.id]) {
      const icon = g.add.image(find.x, find.y, 'ico_' + find.icon).setDepth(find.y);
      this.extras.push(icon);
      things.push({ id: 'sail_find', label: `Pick up ${find.label}`, x: find.x, y: find.y, reach: 30,
        active: () => !state.flags['found_' + find.id], act: () => { g.discover(find); icon.setAlpha(0.45); } });
    }
    g.things = things;
    g.colliders.forEach((c) => (c.active = false));
    g.player.setPosition(sx, sy - 4);
    const bus = audio();
    if (bus) this.lap = new FileLoop('bed_boat', bus.amb);
    // Sailing can be left at any moment, with Esc or this button (touch and mouse).
    document.getElementById('sailback')?.remove();
    const b = document.createElement('button');
    b.id = 'sailback'; b.type = 'button'; b.textContent = '⚓ Back to the dock (Esc)';
    b.onclick = () => { b.blur(); this.end('You sail back and tie up at the dock.'); };
    document.getElementById('wrap')?.append(b);
  }

  /** Moves the boat with the player in it. Returns nothing; the scene's usual prompt logic does the rest. */
  move(delta: number, dx: number, dy: number): void {
    const g = this.g, w = windOf(currentWeather());
    this.lap?.tick();
    const speed = boatSpeed(dx, w.dir, w.strength) * delta / 1000;
    const len = Math.hypot(dx, dy) || 1;
    const nx = this.boat.x + (dx / len) * speed, ny = this.boat.y + (dy / len) * speed;
    // Slide along edges: try both axes, then each one alone.
    if (canSail(g.area, nx, ny)) this.boat.setPosition(nx, ny);
    else if (canSail(g.area, nx, this.boat.y)) this.boat.x = nx;
    else if (canSail(g.area, this.boat.x, ny)) this.boat.y = ny;
    if (dx) this.boat.setFlipX(dx < 0);
    this.boat.setDepth(this.boat.y + 12);
    g.player.anims.stop();
    g.player.setPosition(Math.round(this.boat.x), Math.round(this.boat.y) - 4).setFrame(dx < 0 ? 3 : dx > 0 ? 6 : 0).setDepth(this.boat.y + 11);
    (g.player.body as Phaser.Physics.Arcade.Body).setVelocity(0);
    if ((dx || dy) && g.time.now > this.splashAt) { this.splashAt = g.time.now + 700; sfx.splash(); }
  }

  end(msg: string): void {
    const g = this.g;
    g.things = this.saved;
    g.colliders.forEach((c) => (c.active = !g.dev.noclip));
    this.lap?.stop();
    this.boat.destroy(); this.extras.forEach((o) => o.destroy());
    g.player.setPosition(this.sv.x, this.sv.y).setDepth(this.sv.y);
    g.sailing = undefined;
    document.getElementById('sailback')?.remove();
    save(); g.refresh(true);
    g.ui.toast(msg);
  }
}

export function startSailing(g: GameScene, sv: ServiceDef): void {
  if (!g.area.sail || g.sailing) return;
  if (!spend(state, sv.cost)) { g.ui.toast(`A boat costs ${coinText(sv.cost, g.area.parent ?? g.area.id)}. You do not have enough.`, true); return; }
  if (sv.cost) sfx.coins(); else sfx.click();
  logEvent('sail', g.area.id);
  state.flags.sailed_coast = true;
  g.sailing = new Sailing(g, sv);
  const w = windOf(currentWeather());
  // The monsoon quest taught the lesson; the weather decides today's wind.
  const lesson = state.quests.po_wind?.status === 'done' ? 'As the pilot taught you, sail with the wind, not against it. ' : '';
  g.ui.toast(`You push off. The wind blows ${w.dir > 0 ? 'east' : 'west'} today, so that way is faster. ${lesson}Esc or the dock to return.`);
}
