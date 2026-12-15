// Light and air: the time-of-day colour grade, night darkness with lit lanterns and windows,
// shadows that follow the sun, weather (rain, drizzle, fog, wind, dust), water sparkle and foam,
// boat reflections, chimney smoke and washing lines. All cheap: a few overlays, one shadow
// drawing redrawn rarely, and small particle emitters. Moving effects are off under reduced motion.
import Phaser from 'phaser';
import type { Area, Weather } from '../data/types';
import { PROP_SIZES } from '../data/props';
import { darkness, sunSide, windOf, LIGHT_DEPTH, lightAlpha } from '../systems/world';
import { mk } from '../gfx/paint';
import { gradeFor } from '../gfx/palettes';
import { propTexture } from '../gfx/art';
import { NIGHT_LIGHT } from '../data/lighting';

const LIT_BUILDINGS = new Set(['house_mud', 'house_dome', 'house_coral', 'pavilion', 'caravanserai', 'warehouse', 'mosque_coral', 'mosque_big', 'barracks', 'kiosk', 'palace_gate', 'chapel', 'stable', 'ger']);
const TALL = new Set(['oak', 'olive', 'cypress', 'palm', 'baobab', 'plane_tree', 'house_mud', 'house_dome', 'house_coral', 'pavilion', 'caravanserai', 'warehouse', 'mosque_coral', 'mosque_big', 'minaret', 'barracks', 'kiosk', 'palace_gate', 'chapel', 'stable', 'ger', 'tent_a', 'tent_b']);
const SMOKY = new Set(['house_mud', 'house_dome', 'house_coral', 'ger']);
const BOATS = new Set(['dhow', 'mtepe']);

const hex = (c: string): number => parseInt(c.slice(1), 16);

export class Atmosphere {
  private dark?: Phaser.GameObjects.Rectangle;
  private grade!: Phaser.GameObjects.Rectangle;
  private gradeCol = '';
  private lights: Phaser.GameObjects.Image[] = [];
  private windows: Phaser.GameObjects.Rectangle[] = [];
  private shadows?: Phaser.GameObjects.Graphics;
  private shadowAt = { side: 99, dark: 99 };
  private weatherFx: Phaser.GameObjects.GameObject[] = [];
  private sparkle?: Phaser.GameObjects.Particles.ParticleEmitter;
  private smoke: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private gradeAt = 0;
  private lastDark = -1;
  private sparkleZones: [number, number, number, number][] = [];
  private fireflies: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private weather: Weather = 'clear';

  constructor(private scene: Phaser.Scene, private area: Area, private calm: boolean) {
    this.textures();
    const BIG = 8000;
    if (!area.interior) {
      this.dark = scene.add.rectangle(-BIG / 2, -BIG / 2, BIG, BIG, 0x0a1236, 0).setOrigin(0).setScrollFactor(0).setDepth(LIGHT_DEPTH.dark);
      this.shadows = scene.add.graphics().setDepth(-890);
    } else if (area.light) {
      const bright = hex(area.light.color) > 0xd0d0d0;
      scene.add.rectangle(-BIG / 2, -BIG / 2, BIG, BIG, hex(area.light.color), area.light.alpha).setOrigin(0).setScrollFactor(0).setDepth(9500)
        .setBlendMode(bright ? Phaser.BlendModes.SCREEN : Phaser.BlendModes.MULTIPLY);
    }
    // The colour grade sits under the lights, inside the game (it was an HTML layer over everything).
    this.grade = scene.add.rectangle(-BIG / 2, -BIG / 2, BIG, BIG, 0xffffff, 1).setOrigin(0).setScrollFactor(0).setDepth(LIGHT_DEPTH.grade).setBlendMode(Phaser.BlendModes.MULTIPLY);
    const old = document.getElementById('grade'); if (old) old.style.background = '';
    for (const p of area.props) {
      const size = PROP_SIZES[p.t];
      if (!size) continue;
      if (p.t === 'lantern' || p.t === 'brazier') {
        // A pool of light that shows through the night overlay.
        const g = scene.add.image(p.x, p.y - (p.t === 'lantern' ? 30 : 14), 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(LIGHT_DEPTH.light).setScale(p.t === 'lantern' ? NIGHT_LIGHT.lanternScale : NIGHT_LIGHT.brazierScale).setAlpha(area.interior ? NIGHT_LIGHT.indoorAlpha : 0);
        this.lights.push(g);
      }
      if (!area.interior && LIT_BUILDINGS.has(p.t)) {
        for (const dx of [-0.2, 0.18]) {
          const w = scene.add.rectangle(p.x + size.w * dx, p.y - size.h * 0.42, 5, 6, 0xffc25a, 0).setDepth(LIGHT_DEPTH.light);
          this.windows.push(w);
          const g = scene.add.image(w.x, w.y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(LIGHT_DEPTH.light).setScale(NIGHT_LIGHT.windowScale).setAlpha(0);
          this.lights.push(g);
        }
      }
      if (!calm && !area.interior && SMOKY.has(p.t) && (p.x + p.y) % 3 === 0) {
        this.smoke.push(scene.add.particles(p.x + size.w * 0.25, p.y - size.h + 10, 'puff', {
          lifespan: 4200, speedY: { min: -14, max: -8 }, speedX: { min: 2, max: 8 }, scale: { start: 0.4, end: 1.4 }, alpha: { start: 0.35, end: 0 },
          frequency: 700, tint: 0xd8d0c8,
        }).setDepth(p.y + 2));
      }
      if (BOATS.has(p.t) && (area.water ?? []).some(([x, y, w, h]) => p.x > x && p.x < x + w && p.y > y && p.y < y + h)) {
        scene.add.image(p.x, p.y - 2, propTexture(scene, p.t, area.parent ?? area.id)).setOrigin(0.5, 0).setFlipY(true).setAlpha(0.18).setTint(0x9fc8ff).setDepth(-897).setScale(1, 0.6);
      }
    }
    // Water: sparkles in daylight and foam along the shore.
    for (const [x, y, w, h] of area.water ?? []) {
      if (calm) break;
      if (!this.sparkle) this.sparkle = scene.add.particles(0, 0, 'mote', { lifespan: 700, scale: { start: 0.6, end: 0 }, alpha: { start: 0.8, end: 0 }, blendMode: 'ADD', emitting: false }).setDepth(-896);
      scene.add.particles(0, 0, 'mote', {
        x: { min: x, max: x + w }, y: { min: y + 1, max: y + 5 }, lifespan: 1400, speedY: { min: 1, max: 5 },
        scale: { start: 0.9, end: 0.2 }, alpha: { start: 0.55, end: 0 }, frequency: Math.max(40, 60000 / w),
      }).setDepth(-897);
      this.sparkleZones.push([x, y, w, h]);
    }
    for (const [x, y, w] of area.washing ?? []) this.washing(x, y, w);
    // Fireflies on warm, dry nights, only where the place's data says they lived.
    if (!calm) for (const [x, y] of area.fireflies ?? []) {
      this.fireflies.push(scene.add.particles(0, 0, 'mote', {
        x: { min: x - 70, max: x + 70 }, y: { min: y - 40, max: y + 30 }, lifespan: { min: 1800, max: 3200 },
        speedX: { min: -8, max: 8 }, speedY: { min: -6, max: 4 }, scale: { start: 0.5, end: 0.3 },
        alpha: { start: 1, end: 0 }, tint: 0xd8ff6a, blendMode: 'ADD', frequency: 260, emitting: false,
      }).setDepth(9650));
    }
  }

  private textures(): void {
    const s = this.scene;
    if (s.textures.exists('puff')) return;
    const add = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const [c, g] = mk(w, h); draw(g); s.textures.addCanvas(key, c); };
    add('puff', 16, 16, (g) => { const gr = g.createRadialGradient(8, 8, 1, 8, 8, 8); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 16, 16); });
    add('drop', 2, 10, (g) => { g.fillStyle = 'rgba(200,220,255,.75)'; g.fillRect(0, 0, 1, 10); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(1, 0, 1, 4); });
    add('fogblob', 128, 64, (g) => { const gr = g.createRadialGradient(64, 32, 4, 64, 32, 62); gr.addColorStop(0, 'rgba(235,240,245,.55)'); gr.addColorStop(1, 'rgba(235,240,245,0)'); g.fillStyle = gr; g.scale(1, 0.5); g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill(); });
  }

  private washing(x: number, y: number, w: number): void {
    const s = this.scene, g = s.add.graphics().setDepth(y);
    g.lineStyle(1, 0x5a4030, 1).lineBetween(x, y - 22, x + w, y - 22);
    g.fillStyle(0x5a4030).fillRect(x - 1, y - 26, 2, 26).fillRect(x + w - 1, y - 26, 2, 26);
    const colours = [0xc43d3d, 0xf3e9cf, 0x2f9e5a, 0x3f7aa8, 0xe8c46a];
    for (let i = 0; i < Math.floor(w / 12); i++) {
      const c = s.add.rectangle(x + 6 + i * 12, y - 22, 8, 9 + (i % 2) * 3, colours[(i + x) % colours.length]).setOrigin(0.5, 0).setDepth(y);
      if (!this.calm) s.tweens.add({ targets: c, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 900 + i * 130, ease: 'Sine.easeInOut' });
    }
  }

  setWeather(w: Weather): void {
    this.weather = w;
    this.weatherFx.forEach((o) => o.destroy());
    this.weatherFx = [];
    if (this.area.interior) return;
    const s = this.scene, BIG = 8000, wind = windOf(w);
    const veil = (col: number, a: number) => this.weatherFx.push(s.add.rectangle(-BIG / 2, -BIG / 2, BIG, BIG, col, a).setOrigin(0).setScrollFactor(0).setDepth(9450));
    if (w === 'fog') veil(0xdfe6ea, 0.22);
    if (w === 'dust') veil(0xc49a5a, 0.16);
    if (w === 'rain') veil(0x2a3a50, 0.18);
    if (w === 'drizzle') veil(0x8090a0, 0.1);
    if (this.calm) return;
    const cam = s.cameras.main, vw = cam.width, vh = cam.height;
    if (w === 'rain' || w === 'drizzle') {
      this.weatherFx.push(s.add.particles(0, 0, 'drop', {
        x: { min: -100, max: vw + 100 }, y: -20, lifespan: 1400, speedY: { min: 520, max: 640 }, speedX: wind.dir * 120 * wind.strength,
        rotate: -wind.dir * 10 * wind.strength, alpha: { start: w === 'rain' ? 0.7 : 0.4, end: 0.2 }, frequency: w === 'rain' ? 6 : 40, quantity: 1,
      }).setScrollFactor(0).setDepth(9460));
    }
    if (w === 'fog') {
      this.weatherFx.push(s.add.particles(0, 0, 'fogblob', {
        x: -140, y: { min: 0, max: vh }, lifespan: 30000, speedX: { min: 18, max: 34 }, scale: { min: 2, max: 4 }, alpha: { start: 0.55, end: 0 }, frequency: 1400,
      }).setScrollFactor(0).setDepth(9455));
    }
    if (w === 'dust' || w === 'wind') {
      // Blow the same way as the day's wind (the way a boat sails fastest).
      const d = wind.dir || 1, from = d > 0 ? -30 : vw + 30;
      if (w === 'wind') this.weatherFx.push(s.add.particles(0, 0, 'streak', {
        x: from, y: { min: 0, max: vh }, lifespan: 2600, speedX: { min: 420 * d, max: 620 * d }, alpha: { start: 0.45, end: 0 }, frequency: 90,
      }).setScrollFactor(0).setDepth(9456));
      this.weatherFx.push(s.add.particles(0, 0, w === 'dust' ? 'puff' : 'mote', {
        x: from, y: { min: 0, max: vh }, lifespan: 3800, speedX: { min: 220 * d, max: 360 * d }, speedY: { min: -20, max: 20 },
        scale: w === 'dust' ? { start: 0.5, end: 1.2 } : { start: 0.5, end: 0.2 }, alpha: { start: w === 'dust' ? 0.35 : 0.4, end: 0 },
        tint: w === 'dust' ? 0xc49a5a : 0xffffff, frequency: w === 'dust' ? 30 : 140,
      }).setScrollFactor(0).setDepth(9455));
    }
  }

  /** Called every frame; does real work only when the light has changed. */
  update(time: number, clock: number, grade: string, region = 'crossroads'): void {
    const d = this.area.interior ? 0 : darkness(clock);
    if (Math.abs(d - this.lastDark) > 0.01) {
      this.lastDark = d;
      this.dark?.setFillStyle(0x0a1236, d * NIGHT_LIGHT.darkAlpha);
      for (const l of this.lights) if (!this.area.interior) l.setAlpha(lightAlpha(d));
      for (const w of this.windows) w.setFillStyle(0xffc25a, d * 0.8);
      this.smoke.forEach((e) => e.setAlpha(1 - d * 0.6));
      const flies = d > 0.5 && (this.weather === 'clear' || this.weather === 'wind');
      this.fireflies.forEach((e) => { e.emitting = flies; });
    }
    if (time > this.gradeAt) {
      this.gradeAt = time + 500;
      const h = (((clock % 1440) + 1440) % 1440) / 60;
      // Warm light in early morning and evening, cool at night, from the place's palette.
      const col = gradeFor(region, h, d, grade, !!this.area.interior);
      if (col !== this.gradeCol) { this.gradeCol = col; this.grade.setFillStyle(hex(col), 1); }
    }
    if (this.shadows) {
      const side = sunSide(clock);
      if (Math.abs(side - this.shadowAt.side) > 0.04 || Math.abs(d - this.shadowAt.dark) > 0.04) { this.shadowAt = { side, dark: d }; this.drawShadows(side, d); }
    }
    if (this.sparkle && d < 0.5 && Math.random() < 0.5) {
      const z = this.sparkleZones[Math.floor(Math.random() * this.sparkleZones.length)];
      if (z) this.sparkle.emitParticleAt(z[0] + Math.random() * z[2], z[1] + 6 + Math.random() * (z[3] - 6), 1);
    }
  }

  private drawShadows(side: number, d: number): void {
    const g = this.shadows!;
    g.clear();
    const a = (1 - d) * 0.16;
    if (a < 0.01) return;
    g.fillStyle(0x1d1420, a);
    for (const p of this.area.props) {
      if (!TALL.has(p.t)) continue;
      const s = PROP_SIZES[p.t];
      if (!s) continue;
      const len = s.h * (0.25 + Math.abs(side) * 0.45);
      g.fillEllipse(p.x - side * len * 0.5, p.y - 2, s.w * 0.55 + len * 0.6, Math.max(6, s.fh * 0.9));
    }
  }
}
