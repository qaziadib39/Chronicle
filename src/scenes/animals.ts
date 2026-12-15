// Animals: they wander on walkable ground, react to the player, and some can be petted or fed.
// Birds, pigeons and gulls fly; everything else walks with a two-frame step. Animals far from the
// player pause, and none are created under Reduce motion.
import Phaser from 'phaser';
import { findPath, type Pt } from '../systems/pathfind';
import type { CritterDef, CritterKind } from '../data/types';
import { state } from '../state';
import { evaluate } from '../systems/conditions';
import { mk, withColours } from '../gfx/paint';
import { COATS, coatIndex } from '../data/coats';
import { drawSheep, drawDog } from '../gfx/animalArt';
import { drawSmall, SMALL_SIZE, SMALL_POSES, type SmallAnimal } from '../gfx/animalArt2';
import { partOf } from '../systems/world';
import type { Thing } from './GameScene';
import { sfx } from '../audio';
import type { SoundEvent } from '../data/sounds';
import { flipFor } from '../systems/facing';
import { watchAnimal } from './animalWatch';

/** Each kind's call (a recorded file; silent until that file is in the game). */
const CALL: Partial<Record<CritterKind, SoundEvent>> = {
  gull: 'gull', pigeon: 'pigeons', chicken: 'chicken', dog: 'dog', cat: 'cat', sheep: 'sheep', goat: 'sheep', horse: 'horse',
};

export interface AnimalHost {
  scene: Phaser.Scene;
  player(): { x: number; y: number };
  /** True while the player is moving (cats only come close to someone standing still). */
  playerMoving(): boolean;
  walkable(x: number, y: number): boolean;
  addThing(t: Thing): void;
  /** A small reaction when the player pets or feeds an animal. */
  react(text: string, x: number, y: number): void;
}

interface Animal {
  def: CritterDef; img: Phaser.GameObjects.Image; hx: number; hy: number;
  tx: number; ty: number; path: Pt[]; next: number; gone: number; a: number; frame: number; stepAt: number; pose?: string;
  /** Texture key prefix: `an_<kind>` or `an_<kind><coat>` (v0.12 coat colours). */
  key: string;
  /** v0.13: in a flock, the leader this one follows, and where it keeps beside it. */
  lead?: Animal; slot?: [number, number];
}

const FLYERS = new Set<CritterKind>(['bird', 'gull', 'pigeon']);
/** Kinds that move as a flock (v0.13, from the v0.12 review: flocks did not move together). */
const FLOCKS = new Set<CritterKind>(['sheep', 'goat']);
/** Walking speed (px/s), wander radius, and what petting or feeding does. */
const WALK: Partial<Record<CritterKind, { speed: number; range: number; pet?: [verb: string, reaction: string] }>> = {
  cat: { speed: 30, range: 40, pet: ['Pet the cat', 'The cat leans into your hand and purrs.'] },
  dog: { speed: 40, range: 60, pet: ['Pet the dog', 'The dog wags its tail and sniffs your bag.'] },
  goat: { speed: 14, range: 55, pet: ['Feed the goat', 'The goat chews the scrap of bread thoughtfully.'] },
  sheep: { speed: 12, range: 60 },
  horse: { speed: 16, range: 60, pet: ['Pat the horse', 'The horse snorts and nudges your shoulder.'] },
  donkey: { speed: 12, range: 50, pet: ['Pat the donkey', 'The donkey flicks an ear and goes back to dozing.'] },
  chicken: { speed: 26, range: 50 },
  crab: { speed: 24, range: 40 },
};

function textures(scene: Phaser.Scene): void {
  if (scene.textures.exists('an_cat_0')) return;
  // Every coat of every kind (v0.12): coat 0 is the drawing as it is; others swap its colours (data/coats.ts).
  const add = (key: string, w: number, h: number, kind: CritterKind, paint: (g: CanvasRenderingContext2D) => void) => {
    (COATS[kind] ?? [{ name: '', swap: {} }]).forEach((coat, i) => {
      const [c, g] = mk(w + 2, h + 2); g.translate(1, 1);
      withColours(g, coat.swap, () => paint(g));
      scene.textures.addCanvas(i ? key.replace(/^an_(\w+?)_/, `an_$1${i}_`) : key, c);
    });
  };
  // v0.11: the nine small animals in the house style, with 4-frame walks (or flaps) and idle poses (gfx/animalArt2.ts).
  for (const k of Object.keys(SMALL_SIZE) as SmallAnimal[]) {
    const [w, h] = SMALL_SIZE[k];
    for (const f of [0, 1, 2, 3] as const) add(`an_${k}_${f}`, w, h, k, (g) => drawSmall(k, g, f));
    for (const pose of SMALL_POSES[k]) add(`an_${k}_${pose}`, w, h, k, (g) => drawSmall(k, g, pose));
  }
  // v0.9: sheep and dogs in the house style, with 4-frame walks and idle poses (gfx/animalArt.ts).
  for (const f of [0, 1, 2, 3] as const) { add(`an_sheep_${f}`, 18, 13, 'sheep', (g) => drawSheep(g, f)); add(`an_dog_${f}`, 17, 13, 'dog', (g) => drawDog(g, f)); }
  add('an_sheep_graze', 18, 13, 'sheep', (g) => drawSheep(g, 'graze'));
  add('an_dog_sit', 17, 13, 'dog', (g) => drawDog(g, 'sit'));
  add('an_dog_sleep', 17, 13, 'dog', (g) => drawDog(g, 'sleep'));
}

export class Animals {
  private list: Animal[] = [];

  constructor(private host: AnimalHost, defs: CritterDef[]) {
    textures(host.scene);
    for (const def of defs) for (let i = 0; i < (def.n ?? 1); i++) this.add(def, i);
    this.refresh();
  }

  private add(def: CritterDef, i: number): void {
    const { scene } = this.host;
    let hx = def.x + (i - ((def.n ?? 1) - 1) / 2) * 16, hy = def.y + (i % 2) * 6;
    if (!FLYERS.has(def.kind) && !this.host.walkable(hx, hy)) { hx = def.x; hy = def.y; }
    const coat = coatIndex(def.kind, i, def.x), key = coat ? `an_${def.kind}${coat}` : `an_${def.kind}`;
    const img = scene.add.image(hx, hy, `${key}_0`).setOrigin(0.5, 1).setDepth(def.kind === 'gull' ? 9000 : hy);
    const a: Animal = { def, img, hx, hy, tx: hx, ty: hy, path: [], next: Math.random() * 3000, gone: 0, a: Math.random() * Math.PI * 2, frame: 0, stepAt: 0, key };
    if (FLOCKS.has(def.kind) && i > 0) {
      // Followers keep a loose place beside the first of their flock and follow when it moves.
      a.lead = this.list[this.list.length - i]; a.slot = [hx - a.lead.hx, hy - a.lead.hy];
    }
    this.list.push(a);
    watchAnimal(scene, def.kind, img);
    const pet = WALK[def.kind]?.pet;
    if (pet) this.host.addThing({ id: `animal_${def.kind}_${this.list.length}`, label: pet[0], x: hx, y: hy - 6, act: () => this.host.react(pet[1], img.x, img.y - 20), active: () => img.visible && !a.gone, follow: img });
  }

  private callers: { e: SoundEvent; x: number; y: number }[] = [];
  /** Something that only calls (a tethered camel prop): it never moves. */
  addCaller(e: SoundEvent, x: number, y: number): void { this.callers.push({ e, x, y }); }

  /** Developer tools: add one animal, or remove them all (until the place is rebuilt). */
  spawn(kind: CritterKind, x: number, y: number): void { this.add({ kind, x, y }, 0); }
  clear(): void { for (const a of this.list) { a.img.setVisible(false).destroy(); a.gone = Number.MAX_VALUE; } this.list = []; }

  refresh(): void { for (const a of this.list) a.img.setVisible(evaluate(a.def.when, state) && !a.gone); }

  private callAt = 0;
  private frameNo = 0;
  private searchedAt = -1;

  update(time: number, delta: number): void {
    this.frameNo++;
    const p = this.host.player();
    for (const c of this.callers) {
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < 320 && time > this.callAt && Math.random() < delta / 40_000) {
        this.callAt = time + 6000;
        sfx.animal(c.e, Math.max(-0.8, Math.min(0.8, (c.x - p.x) / 300)));
      }
    }
    for (const a of this.list) {
      if (!a.img.visible && !a.gone) continue;
      const d = Math.hypot(p.x - a.img.x, p.y - a.img.y);
      if (d > 700 && a.def.kind !== 'gull') continue; // far away: pause
      // Now and then one animal nearby calls, quietly, from its side of the screen; never more than one every few seconds.
      if (d < 320 && time > this.callAt && Math.random() < delta / 30_000) this.call(a, p, time);
      if (a.def.kind === 'gull') { this.circle(a, delta); continue; }
      if (FLYERS.has(a.def.kind)) { this.flyer(a, time, d, p); continue; }
      this.walker(a, time, delta, d, p);
    }
  }

  private circle(a: Animal, delta: number): void {
    a.a += delta / 2400;
    a.img.setPosition(a.hx + Math.cos(a.a) * 70, a.hy - 90 + Math.sin(a.a * 2) * 16).setFlipX(flipFor('gull', -Math.sin(a.a), a.img.flipX));
    if (Math.floor(a.a * 4) % 2 !== a.frame) { a.frame ^= 1; a.img.setTexture(`${a.key}_${a.frame}`); }
  }

  /** Birds and pigeons hop about, fly up when the player comes close, and come back later. */
  private flyer(a: Animal, time: number, d: number, p: { x: number; y: number }): void {
    const img = a.img;
    if (a.gone) {
      if (time > a.gone) { a.gone = 0; img.setTexture(`${a.key}_0`).setPosition(a.hx, a.hy).setAlpha(0).setVisible(evaluate(a.def.when, state)); this.host.scene.tweens.add({ targets: img, alpha: 1, duration: 800 }); }
      return;
    }
    if (d < 70) {
      a.gone = time + 12_000 + Math.random() * 8000;
      this.call(a, p, time);
      const dir = img.x < p.x ? -1 : 1;
      img.setTexture(`${a.key}_fly`);
      this.host.scene.tweens.add({ targets: img, x: img.x + dir * (200 + Math.random() * 120), y: img.y - 220, alpha: 0, duration: 1300, ease: 'Quad.easeIn', onComplete: () => img.setVisible(false) });
      return;
    }
    if (time > a.next) {
      a.next = time + 700 + Math.random() * 1600;
      img.setTexture(Math.random() < 0.4 ? `${a.key}_peck` : `${a.key}_0`);
      img.setPosition(a.hx + (Math.random() - 0.5) * 24, a.hy + (Math.random() - 0.5) * 8).setFlipX(Math.random() < 0.5); img.setDepth(img.y);
    }
  }

  /** Walking animals wander to free spots in reach, and react to the player in their own way. */
  private walker(a: Animal, time: number, delta: number, d: number, p: { x: number; y: number }): void {
    const spec = WALK[a.def.kind]!, img = a.img, k = a.def.kind;
    let speed = spec.speed;
    const away = (dist: number) => { const ux = (img.x - p.x) / (d || 1), uy = (img.y - p.y) / (d || 1); this.target(a, img.x + ux * dist, img.y + uy * dist, true); };
    if ((k === 'chicken' || k === 'crab') && d < 50) { if (time > a.next) { a.next = time + 3000; this.call(a, p, time); } away(60); speed *= 3; }
    else if (k === 'cat' && d < 34 && this.host.playerMoving()) { away(50); speed *= 2.5; }
    else if (k === 'cat' && d < 90 && d > 22 && !this.host.playerMoving()) this.target(a, p.x + 18, p.y, true);
    else if (k === 'dog' && d < 130 && d > 30) this.target(a, p.x - 24, p.y + 4, true);
    else if (a.lead && !a.lead.gone && time > a.next) {
      // A flock follower: when the leader has moved off, drift after it to its place in the flock.
      a.next = time + 600 + Math.random() * 900;
      const [sx, sy] = a.slot!, l = a.lead.img, jx = (Math.random() - 0.5) * 8;
      if (Math.hypot(l.x + sx - img.x, l.y + sy - img.y) > 14) this.target(a, l.x + sx + jx, l.y + sy, false);
    }
    else if (!a.lead && time > a.next) {
      a.next = time + 2500 + Math.random() * 5000;
      this.target(a, a.hx + (Math.random() - 0.5) * spec.range * 2, a.hy + (Math.random() - 0.5) * spec.range, false);
    }
    if (Math.hypot(a.tx - img.x, a.ty - img.y) < 1 && a.path.length) [a.tx, a.ty] = a.path.shift()!;
    const dx = a.tx - img.x, dy = a.ty - img.y, dist = Math.hypot(dx, dy);
    if (dist < 1) { this.idle(a, time, d); return; }
    const step = Math.min(dist, (speed * delta) / 1000);
    img.setPosition(img.x + (dx / dist) * step, img.y + (dy / dist) * step).setDepth(img.y);
    img.setFlipX(flipFor(k, dx, img.flipX));
    if (time > a.stepAt) { a.stepAt = time + 150 * (spec.speed / speed); a.frame = (a.frame + 1) % 4; img.setTexture(`${a.key}_${a.frame}`); }
    a.pose = '';
  }

  /** Standing still: sheep dip their heads to graze, dogs sit near people and sleep at night. */
  private idle(a: Animal, time: number, d: number): void {
    const k = a.def.kind, img = a.img;
    let pose = '';
    if (k === 'sheep') pose = Math.floor((time + a.hx * 37) / 2600) % 3 === 0 ? '' : 'graze';
    else if (k === 'dog' || k === 'cat') {
      // v0.13: a sitting cat or dog gets up and looks about now and then (it read as frozen); asleep, it stays put.
      pose = partOf(state.clock) === 'night' && d > 90 ? 'sleep' : Math.floor((time + a.hx * 41) / 3400) % 3 === 0 ? '' : 'sit';
    }
    else if (k === 'crab' && Math.floor((time + a.hx * 29) / 1500) % 2 !== Number(img.flipX)) img.setFlipX(!img.flipX); // sidles in place
    else if (k === 'horse' || k === 'donkey' || k === 'goat') pose = Math.floor((time + a.hx * 37) / 3100) % 3 === 0 ? '' : 'graze';
    else if (k === 'chicken') pose = Math.floor((time + a.hx * 53) / 900) % 2 ? 'peck' : '';
    if (pose === a.pose && a.frame === 0) return;
    a.pose = pose; a.frame = 0;
    img.setTexture(pose ? `${a.key}_${pose}` : `${a.key}_0`);
  }

  private call(a: Animal, p: { x: number; y: number }, time: number): void {
    const e = CALL[a.def.kind];
    if (!e || time < this.callAt) return;
    this.callAt = time + 4000;
    sfx.animal(e, Math.max(-0.8, Math.min(0.8, (a.img.x - p.x) / 300)));
  }

  /** Sets a new destination if the straight way there is walkable; otherwise keeps the old one. */
  private target(a: Animal, x: number, y: number, urgent: boolean): void {
    const { img } = a;
    const steps = Math.ceil(Math.hypot(x - img.x, y - img.y) / 6);
    for (let i = 1; i <= steps; i++) if (!this.host.walkable(img.x + ((x - img.x) * i) / steps, img.y + ((y - img.y) * i) / steps)) {
      if (urgent && i > 2) { x = img.x + ((x - img.x) * (i - 1)) / steps; y = img.y + ((y - img.y) * (i - 1)) / steps; break; }
      // Blocked: find a way round (A*), at most one search a frame across all animals.
      if (urgent || this.searchedAt === this.frameNo) return;
      this.searchedAt = this.frameNo;
      const p = findPath((px, py) => this.host.walkable(px, py), [img.x, img.y], [x, y], 8, 300);
      if (p) { a.path = p; [a.tx, a.ty] = a.path.shift()!; }
      return;
    }
    a.path = [];
    a.tx = x; a.ty = y;
  }
}
