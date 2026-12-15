// Background life in a place: crowds walking their loops, overheard lines as speech bubbles,
// two-person exchanges the player can listen to, and animals. Rules (who may speak, what has been
// heard) are in src/systems/barks.ts; this file only draws and moves things.
import { LIGHT_DEPTH, lightAlpha } from '../systems/world';
import { placeBubbles } from '../systems/bubbles';
import { blinkIdle } from './blink';
import Phaser from 'phaser';
import { flipFor } from '../systems/facing';
import { camelWalkFrame } from '../systems/animalIdle';
import type { Area, CrowdDef, TalkDef, CritterDef, CritterKind } from '../data/types';
import type { Thing } from './GameScene';
import { Animals } from './animals';
import { tickWatch, watchAnimal } from './animalWatch';
import { state } from '../state';
import { evaluate } from '../systems/conditions';
import { availableBarks, pickBark, availableTalks } from '../systems/barks';
import { registerChar, DIRS } from '../gfx/chars';
import { loadSettings } from '../ui/settings';
import { sfx } from '../audio';
import { NIGHT_LIGHT } from '../data/lighting';

export interface LifeHost {
  scene: Phaser.Scene;
  area: Area;
  player(): { x: number; y: number };
  /** True while a dialogue, document or menu is open. */
  paused(): boolean;
  /** The HUD's area in world coordinates, for bubbles to avoid. */
  hudBox?(): { x: number; y: number; w: number; h: number };
  calm(): boolean;
  /** Visible NPC sprites in this place, by id. */
  npcSprite(id: string): Phaser.GameObjects.Sprite | undefined;
  /** The player listened to a whole exchange. */
  heard(t: TalkDef): void;
  /** Text for screen readers (an aria-live region). */
  announce(text: string): void;
  /** True when a point is on walkable ground. */
  walkable(x: number, y: number): boolean;
  /** Registers something the player can interact with. */
  addThing(t: Thing): void;
  /** The player talks to an ordinary person in the crowd. */
  chat(c: CrowdDef): void;
  playerMoving(): boolean;
  /** 0 by day, 1 at night. */
  darkness(): number;
}

interface Walker {
  def: CrowdDef; sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image; anim: boolean;
  i: number; x: number; y: number; wait: number; side: number; dir: number; visible: boolean;
  torch?: Phaser.GameObjects.Image;
  /** Camels tied behind a lead camel (v0.12). */
  train?: Phaser.GameObjects.Image[];
}
interface Bubble { text: Phaser.GameObjects.Text; who: string; until: number }

const BUBBLE_MS = 3600;

export class LifeLayer {
  private walkers: Walker[] = [];
  private animals?: Animals;
  private bubbles: Bubble[] = [];
  private recent = new Map<string, number>();
  private nextBark = 0;
  private talk?: { t: TalkDef; line: number; until: number };
  private aborted = new Map<string, number>();

  constructor(private host: LifeHost) {
    const { scene, area } = host;
    for (const def of area.crowd ?? []) this.addWalker(def);
    const camels = area.props.filter((p) => p.t.startsWith('camel_'));
    if (!host.calm() && (area.critters?.length || camels.length)) {
      const an = this.makeAnimals(area.critters ?? []);
      // Tethered camels (props) grumble now and then (v0.9 recorded sound).
      for (const c of camels) an.addCaller('camel', c.x, c.y);
    }
    this.refresh();
    this.nextBark = scene.time.now + 3000;
  }

  /** Developer tools: spawn one animal next to the player, or remove every animal here. */
  spawnAnimal(kind: CritterKind, x: number, y: number): void { (this.animals ?? this.makeAnimals([])).spawn(kind, x, y); }
  clearAnimals(): void { this.animals?.clear(); }

  private makeAnimals(defs: CritterDef[]): Animals {
    const host = this.host, scene = host.scene;
    return (this.animals = new Animals({
        scene, player: host.player, playerMoving: host.playerMoving, walkable: host.walkable, addThing: host.addThing,
        react: (text, x, y) => {
          const t = scene.add.text(x, y, '♥', { fontSize: '14px', color: '#ff8fb0', stroke: '#1d1420', strokeThickness: 3 }).setOrigin(0.5).setDepth(10001);
          scene.tweens.add({ targets: t, y: y - 24, alpha: 0, duration: 1200, onComplete: () => t.destroy() });
          host.announce(text);
          sfx.pet();
        },
      }, defs));
  }

  private addWalker(def: CrowdDef): void {
    const { scene } = this.host;
    const [x, y] = def.path[0];
    let sprite: Walker['sprite'], anim = false;
    if (def.camel) sprite = scene.add.image(x, y, 'camel_a_stand').setOrigin(0.5, 1).setDepth(y);
    else {
      registerChar(scene, 'crowd_' + def.id, def.look);
      sprite = scene.add.sprite(x, y, 'crowd_' + def.id, 0).setOrigin(0.5, 1).setDepth(y);
      anim = true;
    }
    const w: Walker = { def, sprite, anim, i: 0, x, y, wait: 0, side: 0, dir: 0, visible: true };
    if (def.camel && def.train) w.train = Array.from({ length: def.train }, (_, k) => scene.add.image(x, y, `camel_${k % 2 ? 'a' : 'b'}_stand`).setOrigin(0.5, 1).setDepth(y));
    if (def.camel) [sprite as Phaser.GameObjects.Image, ...(w.train ?? [])].forEach((c) => watchAnimal(scene, 'camel (caravan)', c));
    if (def.torch) w.torch = scene.add.image(x, y - 26, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(LIGHT_DEPTH.light).setScale(NIGHT_LIGHT.torchScale).setAlpha(0);
    if (def.chat?.length) this.host.addThing({ id: def.id, label: `Talk to the ${def.role}`, x, y: y - 12, act: () => this.host.chat(def), active: () => w.visible, follow: sprite });
    this.walkers.push(w);
  }

  /** Re-checks who is around (rules may change after any action, or with the time of day). */
  refresh(): void {
    for (const w of this.walkers) { w.visible = evaluate(w.def.when, state); w.sprite.setVisible(w.visible); w.train?.forEach((t) => t.setVisible(w.visible)); }
    this.animals?.refresh();
  }

  /** Background people and NPCs that could say something right now, near the player. */
  private speakers(range: number): Map<string, Phaser.GameObjects.Components.Transform> {
    const p = this.host.player(), out = new Map<string, Phaser.GameObjects.Components.Transform>();
    for (const w of this.walkers) if (w.visible && Math.hypot(w.sprite.x - p.x, w.sprite.y - p.y) < range) out.set(w.def.id, w.sprite);
    for (const id of new Set([...(this.host.area.barks ?? []).map((b) => b.by), ...(this.host.area.talks ?? []).flatMap((t) => [t.a, t.b])])) {
      const s = this.host.npcSprite(id);
      if (s?.visible && Math.hypot(s.x - p.x, s.y - p.y) < range) out.set(id, s);
    }
    return out;
  }

  update(time: number, delta: number): void {
    const calm = this.host.calm(), p = this.host.player(), paused = this.host.paused();
    if (!paused) tickWatch(this.host.scene, delta, p);
    const glow = lightAlpha(this.host.darkness());
    if (!paused) blinkIdle(this.walkers.filter((w) => w.anim).map((w) => w.sprite as Phaser.GameObjects.Sprite), time, calm);
    for (const w of this.walkers) {
      if (w.visible && !paused) this.moveWalker(w, time, delta, calm, p);
      w.torch?.setPosition(w.sprite.x, w.sprite.y - 26).setAlpha(w.visible ? glow : 0);
    }
    if (!paused) this.animals?.update(time, delta);
    // Speech bubbles follow their speaker and fade out; none show while a panel is open.
    const sp = this.speakers(10_000);
    this.bubbles = this.bubbles.filter((b) => {
      if (time > b.until || !sp.get(b.who)) { b.text.destroy(); return false; }
      return true;
    });
    // Above the name label and quest mark of named people; laid out so no two overlap, nor the HUD.
    const placed = placeBubbles(this.bubbles.map((b) => {
      const s = sp.get(b.who)!;
      return { id: b.who, x: s.x, y: s.y - (this.host.npcSprite(b.who) ? 74 : 40), w: b.text.width, h: b.text.height };
    }), this.host.hudBox ? [this.host.hudBox()] : []);
    this.bubbles.forEach((b, k) => b.text.setPosition(placed[k].x, placed[k].y).setVisible(!paused && !placed[k].hidden));
    if (this.host.paused()) return;
    this.updateTalk(time, p);
    if (!this.talk && time > this.nextBark) {
      this.nextBark = time + 5000 + Math.random() * 4000;
      const near = this.speakers(260);
      const pick = pickBark(availableBarks(this.host.area, state, new Set(near.keys())), this.recent, time);
      if (pick) this.say(pick.bark.by, pick.line, time);
    }
  }

  private name(id: string): string {
    const w = this.walkers.find((x) => x.def.id === id);
    if (w) return w.def.role.charAt(0).toUpperCase() + w.def.role.slice(1);
    return this.host.area.npcs.find((n) => n.id === id)?.name ?? id;
  }

  private say(who: string, line: string, time: number): void {
    const s = this.speakers(10_000).get(who);
    if (!s) return;
    this.bubbles.filter((b) => b.who === who).forEach((b) => (b.until = 0));
    const size = { normal: 11, large: 13, larger: 15 }[loadSettings().text];
    const text = this.host.scene.add.text(s.x, s.y - (this.host.npcSprite(who) ? 74 : 40), line, {
      fontFamily: 'Georgia, serif', fontSize: `${size}px`, color: '#1d1420', backgroundColor: '#fff6d8',
      padding: { x: 6, y: 4 }, wordWrap: { width: 170 }, align: 'center',
    }).setOrigin(0.5, 1).setDepth(10001).setResolution(2);
    this.bubbles.push({ text, who, until: time + BUBBLE_MS + line.length * 25 });
    this.host.announce(`${this.name(who)}: ${line}`);
  }

  /** Two characters talk when the player stands near both; walking away stops the exchange. */
  private updateTalk(time: number, p: { x: number; y: number }): void {
    if (this.talk) {
      const { t } = this.talk;
      const sp = this.speakers(10_000), a = sp.get(t.a), b = sp.get(t.b);
      if (!a || !b || Math.hypot((a.x + b.x) / 2 - p.x, (a.y + b.y) / 2 - p.y) > 190) {
        this.aborted.set(t.id, time); this.talk = undefined; return;
      }
      if (time < this.talk.until) return;
      if (this.talk.line >= t.lines.length) { this.talk = undefined; this.host.heard(t); return; }
      const [who, line] = t.lines[this.talk.line];
      this.say(who === 0 ? t.a : t.b, line, time);
      this.talk.line++;
      this.talk.until = time + 2600 + line.length * 35;
      return;
    }
    const sp = this.speakers(10_000);
    for (const t of availableTalks(this.host.area, state)) {
      if (time - (this.aborted.get(t.id) ?? -Infinity) < 15_000) continue;
      const a = sp.get(t.a), b = sp.get(t.b);
      if (!a || !b) continue;
      if (Math.hypot((a.x + b.x) / 2 - p.x, (a.y + b.y) / 2 - p.y) < 110) { this.talk = { t, line: 0, until: time }; break; }
    }
  }

  private moveWalker(w: Walker, time: number, delta: number, calm: boolean, p: { x: number; y: number }): void {
    const s = w.sprite, path = w.def.path;
    const close = Math.hypot(p.x - s.x, p.y - s.y) < 30;
    if (path.length < 2 || calm) {
      // People standing still face the player when they come close.
      if (w.anim && close) { const dx = p.x - s.x, dy = p.y - s.y; (s as Phaser.GameObjects.Sprite).setFrame((Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0)) * 3); }
      return;
    }
    const [tx, ty] = path[(w.i + 1) % path.length];
    const dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy);
    const nx = dist ? dx / dist : 0, ny = dist ? dy / dist : 0;
    // Step aside: drift sideways, away from the player, and wait a moment.
    const px = -ny, py = nx, toward = (p.x - s.x) * px + (p.y - s.y) * py;
    const ahead = (p.x - s.x) * nx + (p.y - s.y) * ny;
    const blocking = close && ahead > -6;
    let want = blocking ? (toward > 0 ? -16 : 16) : 0;
    // Step aside only onto open ground, never into a wall or a stall.
    if (want && !this.host.walkable(w.x + px * want, w.y + py * want)) want = this.host.walkable(w.x - px * want, w.y - py * want) ? -want : 0;
    w.side += (want - w.side) * Math.min(1, delta / 250);
    if (time < w.wait || blocking) {
      if (w.anim) { (s as Phaser.GameObjects.Sprite).anims.stop(); (s as Phaser.GameObjects.Sprite).setFrame(w.dir * 3); }
      else (s as Phaser.GameObjects.Image).setTexture('camel_a_stand');
    } else if (dist < 1) {
      w.i = (w.i + 1) % path.length; w.x = tx; w.y = ty;
      w.wait = time + (w.def.pause ?? 1.5) * 1000 * (0.6 + Math.random() * 0.8);
    } else {
      const step = Math.min(dist, ((w.def.speed ?? 30) * delta) / 1000);
      w.x += nx * step; w.y += ny * step;
      w.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
      if (w.anim) (s as Phaser.GameObjects.Sprite).anims.play(`crowd_${w.def.id}-${DIRS[w.dir]}`, true);
      else (s as Phaser.GameObjects.Image).setFlipX(flipFor('camel', dx, s.flipX)).setTexture(`camel_a_${camelWalkFrame(time)}`);
    }
    s.setPosition(w.x + px * w.side, w.y + py * w.side).setDepth(s.y);
    // The string of camels follows the lead on its rope, a camel-length apart, stepping out of time with it.
    w.train?.forEach((t, k) => {
      const back = (k + 1) * 46 * (s.flipX ? -1 : 1);
      t.setPosition(s.x - back, s.y).setDepth(s.y - k - 1).setFlipX(s.flipX).setVisible(s.visible);
      const key = (s as Phaser.GameObjects.Image).texture.key;
      t.setTexture(key.endsWith('stand') ? `camel_${k % 2 ? 'a' : 'b'}_stand` : `camel_${k % 2 ? 'a' : 'b'}_${camelWalkFrame(time + (k + 1) * 330)}`);
    });
  }
}
