// The game world: draws an area from data, moves the player, and turns interactions into calls to
// the rule systems (src/systems/). Rules and content live elsewhere; this file only connects them.
// Background life is in life.ts, light and weather in atmosphere.ts, notices in feedback.ts and
// developer tools in devApi.ts.
import Phaser from 'phaser';
import { UI } from '../ui/ui';
import { showJournal, type Tab } from '../ui/journal';
import { state, save, level, isDevSession, setKnownAreas, watchOtherTabs, hasProgress } from '../state';
import { AREAS } from '../data/content';
import type { Area, Exit, FindDef, Npc, ServiceDef, TalkDef } from '../data/types';
import { stepAwake } from '../systems/services';
import { useService, faint, tickLedger } from './services';
import { startSailing, type Sailing } from './sailing';
import { cornerAssist, announce } from './movement';
import { playerLook } from '../systems/outfit';
import { setBackdrop } from '../ui/backdrop';
import { letGameHandleKeys } from '../ui/scrollGuard';
import { placeNpcs, updateNpcs } from './npcs';
import { Tutorial } from './tutorial';
import { QuestArrow } from './questArrow';
import { paletteFor, type Place } from '../gfx/palettes';
import { REG } from '../data/registry';
import { buildAssets, buildGround } from '../gfx/art';
import { registerChar, setCharOutline, DIRS, PLAYER_LOOK, portraits } from '../gfx/chars';
import { sfx } from '../audio';
import { ambience } from '../sound/ambience';
import { music } from '../sound/music';
import { touch, mountTouchControls } from '../touch';
import { evaluate } from '../systems/conditions';
import type { Notice } from '../systems/rewards';
import { settle, lockedExits } from '../systems/progress';
import { npcMarker } from '../systems/dialogue';
import { advanceClock, partOf, darkness, currentWeather, setWeather, rollWeather, windOf, surfaceAt } from '../systems/world';
import { npcsFor } from '../systems/schedule';
import { logEvent } from '../systems/devlog';
import { stepStamina, SPRINT_SPEED } from '../systems/body';
import { Fx } from './fx';
import { buildWorld, applyGround } from './build';
import { loadSample } from '../ui/dev/loadSample';
import { talkTo, heardTalk, examineSource, discoverFind, openChallenge, travelThrough, chatWith } from './interact';
import { walkGrid, type WalkGrid } from '../data/validate';
import { freeSpot } from '../systems/spawn';
import { tickLearnFirst } from './learnFirst';
import { LifeLayer } from './life';
import { Atmosphere } from './atmosphere';
import { playArrival } from './arrival';
import { showNotices, hudView, timeText } from './feedback';
import { createDevApi, drawRanges, applyMapView, type DevApi } from './devApi';
import { reducedMotion } from '../ui/ui';
import { loadSettings, onSettings, settingsForm, updateSettings, type Settings } from '../ui/settings';
import { installDevUnlock } from '../ui/devUnlock';

export type { DevApi } from './devApi';

setKnownAreas(Object.keys(AREAS));

export interface Thing {
  id: string; label: string; x: number; y: number; act: () => void; hidden?: boolean;
  /** For things that come and go (crowd, animals): can the player use it now? */
  active?: () => boolean;
  /** Moves with this object (people and animals that walk). */
  follow?: { x: number; y: number };
  /** Extra reach in pixels (things out on the water are reached from a boat). */
  reach?: number;
}
export interface NpcView {
  npc: Npc; sprite: Phaser.GameObjects.Sprite; label: Phaser.GameObjects.Text; mark: Phaser.GameObjects.Text; thing: Thing;
  home: [number, number]; target?: [number, number]; waitUntil: number; dir: number; here: boolean; zone?: Phaser.GameObjects.Zone;
}
export interface FindView { def: FindDef; sprite: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image; thing: Thing }
export interface ObjView { id: string; sourceId: string; sprite: Phaser.GameObjects.Image; glow?: Phaser.GameObjects.Image }
export interface ExitView { exit: Exit; glow: Phaser.GameObjects.Image; icon: Phaser.GameObjects.Image; lock: Phaser.GameObjects.Text; thing: Thing }

export class GameScene extends Phaser.Scene {
  ui!: UI;
  fx!: Fx;
  player!: Phaser.Physics.Arcade.Sprite;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  things: Thing[] = [];
  objs: ObjView[] = [];
  /** Loose things shown on the ground now (systems/ground.ts); set by applyGround. */
  ground?: Set<string>;
  finds: FindView[] = [];
  exits: ExitView[] = [];
  npcViews: NpcView[] = [];
  /** Service keepers standing by their buildings (they only blink). */
  keepers: Phaser.GameObjects.Sprite[] = [];
  waters: Phaser.GameObjects.TileSprite[] = [];
  windTweens: Phaser.Tweens.Tween[] = [];
  colliders: Phaser.Physics.Arcade.Collider[] = [];
  area: Area = AREAS.crossroads;
  private spawn?: [number, number];
  private dir = 0;
  private dustAt = 0;
  private stepAt = 0;
  private soundAt = 0;
  private hudAt = 0;
  private barsAt = 0;
  private revealUntil = 0;
  busy = false;
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private questArrow!: QuestArrow;
  private tutorial: Tutorial | null = null;
  ranges?: Phaser.GameObjects.Graphics;
  private locked: string[] = [];
  private flagsSeen = new Set<string>();
  part = partOf(state.clock);
  playerKey = '';
  life!: LifeLayer;
  private atmo!: Atmosphere;
  private settings: Settings = loadSettings();
  dev = { noclip: false, speed: 1, reveal: false, ranges: false, map: false, preview: '' };
  /** Set when stamina ran out; sprinting waits until it refills a little. */
  private tired = { now: false };
  /** Walkable ground of this place (the validator's flood fill), for animals and wandering people. */
  walk!: WalkGrid;
  devApi?: DevApi;
  /** Set while sailing a hired boat (see sailing.ts). */
  sailing?: Sailing;

  constructor() { super('Game'); }

  init(data: { spawn?: [number, number] }): void {
    this.area = AREAS[state.area] ?? AREAS.crossroads;
    state.area = this.area.id;
    this.spawn = data?.spawn;
    this.things = []; this.objs = []; this.finds = []; this.exits = []; this.npcViews = []; this.keepers = []; this.waters = []; this.colliders = []; this.windTweens = [];
    this.busy = false; this.ranges = undefined; this.sailing = undefined;
    document.getElementById('sailback')?.remove();
  }

  create(): void {
    if (!this.ui) {
      this.ui = new UI();
      // While a panel is open, Phaser must not swallow keystrokes (it calls preventDefault on
      // WASD/E/Space/etc.), or students cannot type those letters into their answers.
      this.ui.onOpen = () => { const kb = this.input.keyboard!; kb.disableGlobalCapture(); kb.enabled = false; };
      this.ui.onClose = () => { const kb = this.input.keyboard!; kb.enableGlobalCapture(); kb.enabled = true; kb.resetKeys(); };
      mountTouchControls();
      watchOtherTabs(() => this.ui.showMessage('Chronicle is open in another tab', [
        'Your progress was saved in another tab or window, so this one has stopped saving to protect it.', 'Close this tab, or reload the page to continue from the latest save.']));
      this.devApi = createDevApi(this);
      installDevUnlock(() => this.devApi!);
      onSettings((s) => {
        const fold = s.hudFolded !== this.settings.hudFolded;
        this.settings = s;
        if (fold) this.ui.renderHud(hudView(this));
      });
      this.ui.onFold = () => updateSettings({ hudFolded: !this.settings.hudFolded });
    }
    buildAssets(this);
    this.walk = walkGrid(this.area);
    const a = this.area, region = a.parent ?? a.id, calm = reducedMotion();
    state.flags['visited_' + a.id] = true;
    // Weather is kept per region in the save, so it doesn't change just by walking through a door.
    setWeather(state.weather[region] ??= rollWeather(region));
    this.part = partOf(state.clock);
    setBackdrop(region, this.part);
    // Characters drawn from here on are outlined in this place's darkest palette colour.
    setCharOutline(paletteFor(region).outline);
    this.registerPlayer();
    const people = npcsFor(a.id);
    people.forEach((n) => registerChar(this, 'npc_' + n.id, n.look));
    this.physics.world.setBounds(0, 0, a.w, a.h);

    buildGround(this, 'ground_' + a.id, a, region as Place);
    this.add.image(0, 0, 'ground_' + a.id).setOrigin(0).setDepth(-1000);

    const zones = buildWorld(this, people, calm);

    if (!a.interior && !calm) {
      this.add.particles(0, 0, 'mote', {
        x: { min: 0, max: a.w }, y: { min: 0, max: a.h }, lifespan: 5000,
        speedX: { min: -12, max: 12 }, speedY: { min: -10, max: -2 },
        scale: { start: 0.8, end: 0 }, alpha: { start: 0.55, end: 0 }, frequency: 90, blendMode: 'ADD', tint: a.mote,
      }).setDepth(10000);
    }
    this.dust = this.add.particles(0, 0, 'mote', {
      lifespan: 380, speed: { min: 6, max: 22 }, scale: { start: 1.1, end: 0 }, alpha: { start: 0.5, end: 0 }, tint: 0xd9c6a0, emitting: false,
    }).setDepth(9000);
    this.fx = new Fx(this);

    const [sx, sy] = freeSpot(this.walk.at, ...(this.spawn ?? a.spawn)); // v0.13: never inside a wall
    this.player = this.physics.add.sprite(sx, sy, this.playerKey, 0).setOrigin(0.5, 1);
    this.player.setCollideWorldBounds(true);
    (this.player.body as Phaser.Physics.Arcade.Body).setSize(12, 8).setOffset(6, 24);
    zones.forEach((z) => this.colliders.push(this.physics.add.collider(this.player, z)));
    // NPCs are solid too, so the player walks around people instead of through them.
    this.npcViews.forEach((v) => {
      const z = this.add.zone(v.sprite.x, v.sprite.y - 4, 14, 8); this.physics.add.existing(z, true);
      this.colliders.push(this.physics.add.collider(this.player, z));
      v.zone = z;
    });
    this.colliders.forEach((c) => (c.active = !this.dev.noclip));

    this.atmo = new Atmosphere(this, a, calm);
    this.life = new LifeLayer({
      scene: this, area: a, calm: reducedMotion,
      player: () => this.player,
      paused: () => this.ui.isOpen() || this.busy,
      hudBox: () => {
        // The DOM HUD in world pixels: screen rect scaled by the canvas size, plus the camera scroll.
        const r = document.getElementById('hud')?.getBoundingClientRect(), c = this.game.canvas?.getBoundingClientRect(), cam = this.cameras.main;
        if (!r || !c?.width || !cam?.worldView) return { x: 0, y: 0, w: 0, h: 0 };
        const k = cam.width / c.width / cam.zoom;
        return { x: cam.worldView.x + (r.left - c.left) * k, y: cam.worldView.y + (r.top - c.top) * k, w: r.width * k, h: r.height * k };
      },
      npcSprite: (id) => this.npcViews.find((v) => v.npc.id === id && v.sprite.visible)?.sprite,
      heard: (t) => this.heard(t),
      announce: (text) => announce(text),
      walkable: (x, y) => this.walk.at(x, y),
      addThing: (t) => this.things.push(t),
      chat: (c) => chatWith(this, c),
      playerMoving: () => (this.player.body as Phaser.Physics.Arcade.Body).velocity.lengthSq() > 1,
      darkness: () => (this.area.interior ? 0 : darkness(state.clock)),
    });
    this.onWeather();

    this.questArrow = new QuestArrow(this, calm);
    this.tutorial = new Tutorial(this);

    const cam = this.cameras.main;
    cam.setZoom(a.interior ? 1.6 : 1.5); cam.setBounds(0, 0, a.w, a.h); cam.startFollow(this.player, true, 0.1, 0.1); cam.setRoundPixels(true);
    cam.fadeIn(450, 0, 0, 0);
    if (this.dev.map) applyMapView(this);

    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE,J,M,Q,SHIFT,H,I,ESC') as Record<string, Phaser.Input.Keyboard.Key>;
    letGameHandleKeys(() => !!this.input.keyboard?.enabled);
    this.locked = lockedExits(state);
    this.flagsSeen = new Set(Object.keys(state.flags));
    placeNpcs(this);
    // A save from v0.4 completes its old quests silently on the first load.
    this.refresh(!state.flags.quests_v2 && hasProgress());
    state.flags.quests_v2 = true;

    ambience.setArea(a, a.parent ? AREAS[a.parent] : undefined, currentWeather());
    music.setRegion(region, !!a.interior); music.setPart(this.part);

    const first = !a.interior && !state.flags['arrived_' + a.id];
    state.flags['arrived_' + a.id] = true;
    if (first && !this.dev.map && !isDevSession() && playArrival(this, a, this.player, calm, () => { this.busy = false; this.ui.toast(`${a.name}: ${a.blurb}`); })) this.busy = true;
    else this.ui.toast(`${a.name}: ${a.blurb}`);
    if (this.dev.ranges) drawRanges(this);
    // Test hook for automated play-throughs. Only exists in `npm run dev` and developer mode.
    if (import.meta.env.DEV || isDevSession()) (window as unknown as Record<string, unknown>).__chronicle = { scene: this, state, dev: this.devApi, loadSample };
  }

  // ------------------------------------------------------------------ building the world

  private registerPlayer(): void {
    const look = playerLook(state, PLAYER_LOOK, this.dev.preview);
    // The place is part of the key: the outline colour comes from its palette.
    this.playerKey = 'player_' + [this.area.parent ?? this.area.id, look.robe, look.trim, look.hat, look.hatColor, look.held].join('_').replace(/#/g, '');
    registerChar(this, this.playerKey, look);
  }

  /** A portrait of the player as they look now (for the tailor). */
  playerPortrait(): string | undefined { this.registerPlayer(); return portraits[this.playerKey]; }

  useService(sv: ServiceDef): void { useService(this, sv); }
  /** Sailing at the port (see sailing.ts). */
  startSailing(sv: ServiceDef): void { startSailing(this, sv); }

  // ------------------------------------------------------------------ time and weather

  /** The clock moved (normally, or by developer mode): move people and relight the world. */
  onClockJump(): void {
    const part = partOf(state.clock);
    if (part !== this.part) {
      this.part = part;
      logEvent('time', `It is now ${part}`);
      // The weather may change with the time of day.
      if (Math.random() < 0.5) { const r = this.area.parent ?? this.area.id; setWeather(state.weather[r] = rollWeather(r)); this.onWeather(); }
      music.setPart(part);
      setBackdrop(this.area.parent ?? this.area.id, part);
      placeNpcs(this);
      this.refresh(true);
    }
    this.ui.setTime(timeText(!!this.area.interior));
  }

  onWeather(): void {
    const w = currentWeather(), wind = windOf(w);
    this.atmo.setWeather(w);
    ambience.setWeather(w);
    this.windTweens.forEach((t) => (t.timeScale = 0.6 + wind.strength * 1.4));
    this.life?.refresh();
    if (this.ui) this.ui.setTime(timeText(!!this.area.interior));
  }

  // ------------------------------------------------------------------ frame loop

  update(time: number, delta: number): void {
    const w = windOf(currentWeather()), rough = 1 + (currentWeather() === 'rain' ? w.strength * 2 : w.strength * 0.5);
    this.waters.forEach((t, i) => { t.tilePositionX += (i % 2 ? -0.35 : 0.2) * rough * delta / 16; t.tilePositionY += 0.08 * rough * delta / 16; });
    this.atmo.update(time, state.clock, this.area.grade, this.area.parent ?? this.area.id);
    this.life.update(time, delta);
    tickLearnFirst(this, time);
    tickLedger();
    this.tutorial?.tick(time);
    music.tick();
    if (time > this.soundAt) { this.soundAt = time + 100; ambience.update(this.player.x, this.player.y, this.area.interior ? 0 : darkness(state.clock)); }
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (this.ui.isOpen() || this.busy) {
      body.setVelocity(0); this.player.anims.stop(); this.player.setFrame(this.dir * 3); this.ui.prompt(null);
      touch.act = false; touch.journal = false;
      return;
    }
    // Time passes only while the player is in the world, not while reading or writing.
    const before = state.clock;
    advanceClock(state, delta, this.settings.dayCycle);
    if (stepAwake(state, ((state.clock - before) + 1440) % 1440)) { faint(this); return; }
    if (time > this.hudAt) { this.hudAt = time + 1000; this.onClockJump(); }

    const k = this.keys;
    const dx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0) || touch.dx;
    const dy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0) || touch.dy;
    if (this.sailing) {
      stepStamina(state, delta / 1000, false, this.tired);
      this.sailing.move(delta, dx, dy);
      // Esc that just closed a panel (the journal, a chat) must not also end the trip.
      if (Phaser.Input.Keyboard.JustDown(k.ESC) && performance.now() - this.ui.closedAt > 250) { this.sailing.end('You sail back and tie up at the dock.'); return; }
    } else this.walkStep(time, delta, body, dx, dy);

    updateNpcs(this, time, delta);
    this.updateFinds();

    for (const t of this.things) if (t.follow) { t.x = t.follow.x; t.y = t.follow.y - 12; }
    let near: Thing | null = null, best = 42;
    const py = this.player.y - 10;
    for (const t of this.things) {
      if (!this.isActive(t)) continue;
      // Passers-by and animals count as a little further away, so doors and story people win ties.
      const d = Phaser.Math.Distance.Between(this.player.x, py, t.x, t.y) + (t.follow ? 16 : 0) - (t.reach ?? 0);
      if (d < best) { best = d; near = t; }
    }
    this.ui.prompt(near ? `[E] ${near.label}` : null);
    this.questArrow.update();

    if (Phaser.Input.Keyboard.JustDown(k.M)) this.ui.toast(sfx.toggleMute() ? 'All sound off (M)' : 'Sound on (M)');
    if (Phaser.Input.Keyboard.JustDown(k.H)) this.ui.onFold?.();
    if (Phaser.Input.Keyboard.JustDown(k.I) || touch.insight) { touch.insight = false; this.useInsight(); }
    if (time > this.barsAt) { this.barsAt = time + 150; this.ui.setBars(state); }
    const ready = performance.now() - this.ui.closedAt > 250;
    const journal = Phaser.Input.Keyboard.JustDown(k.J) || touch.journal;
    const quests = Phaser.Input.Keyboard.JustDown(k.Q);
    const pressed = Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.SPACE) || touch.act;
    touch.act = false; touch.journal = false;
    if (!ready) return;
    if (journal || quests) { this.openJournal('quests'); return; }
    if (pressed && near) near.act();
  }

  /** Walking (and sprinting) on foot. */
  private walkStep(time: number, delta: number, body: Phaser.Physics.Arcade.Body, dx: number, dy: number): void {
    const k = this.keys;
    body.setVelocity(dx, dy);
    // Sprint: Shift or the touch Run button; not indoors, where rooms are small.
    const sprint = stepStamina(state, delta / 1000, (k.SHIFT.isDown || touch.run) && !!(dx || dy) && !this.area.interior, this.tired);
    const pace = this.dev.speed * (sprint ? SPRINT_SPEED : 1);
    if (dx || dy) {
      body.velocity.normalize().scale(135 * pace);
      cornerAssist(this, body, dx, dy);
      this.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
      this.player.anims.play(`${this.playerKey}-${DIRS[this.dir]}`, true);
      this.player.anims.timeScale = sprint ? 1.5 : 1;
      if (this.time.now - this.dustAt > 160 / pace) { this.dustAt = this.time.now; this.dust.emitParticleAt(this.player.x, this.player.y - 2, 1); }
      if (time > this.stepAt) { this.stepAt = time + 300 / pace; sfx.step(surfaceAt(this.area, this.player.x, this.player.y)); }
    } else { this.player.anims.stop(); this.player.setFrame(this.dir * 3); }
    this.player.setDepth(this.player.y);
  }

  isActive(t: Thing): boolean {
    const f = this.finds.find((x) => x.thing === t);
    if (f) return evaluate(f.def.visible, state) && f.sprite.visible;
    const e = this.exits.find((x) => x.thing === t);
    if (e) return evaluate(e.exit.visible, state);
    const v = this.npcViews.find((x) => x.thing === t);
    if (v) return v.sprite.visible;
    return t.active?.() ?? true;
  }

  private updateFinds(): void {
    for (const f of this.finds) {
      const done = !!state.flags['found_' + f.def.id];
      const vis = evaluate(f.def.visible, state) && (this.dev.reveal || (f.def.hidden ? !done : !!this.ground?.has(f.def.id)));
      f.sprite.setVisible(vis); f.glow.setVisible(vis && !done);
      if (!vis || !f.def.hidden || done) continue;
      // Hidden finds are a faint glint until the player is close, then easy to see.
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, f.def.x, f.def.y);
      const a = this.dev.reveal || this.time.now < this.revealUntil ? 1 : Phaser.Math.Clamp(1.2 - d / 110, 0.12, 1);
      f.sprite.setAlpha(a);
    }
  }

  /** Points the player toward the next objective of the tracked quest, wherever that is now. */
  // ------------------------------------------------------------------ interactions (interact.ts)

  talk(n: Npc): void { talkTo(this, n); }
  heard(t: TalkDef): void { heardTalk(this, t); }
  examine(sourceId: string, x: number, y: number): void { examineSource(this, sourceId, x, y); }
  discover(f: FindDef): void { discoverFind(this, f); }
  challenge(id: string): void { openChallenge(this, id); }
  travel(e: Exit): void { travelThrough(this, e); }

  // ------------------------------------------------------------------ feedback

  show(notes: Notice[], x: number, y: number, silent = false): void {
    showNotices(this, notes, x, y, silent);
  }

  /** Re-runs every rule system, updates what the world shows, saves, and redraws the HUD. */
  refresh(silent = false): void {
    const levelBefore = level();
    const notes = settle(state);
    if (level() > levelBefore && !notes.some((n) => n.kind === 'level')) notes.push({ kind: 'level', text: `Level ${level()}!` });
    const now = lockedExits(state);
    for (const id of this.locked.filter((x) => !now.includes(x))) {
      const ex = REG.areas.flatMap((a) => a.exits).find((e) => e.id === id);
      if (ex) {
        notes.push({ kind: 'info', text: `\u{1F513} Open: ${ex.label}` });
        if (!silent) { this.ui.banner(ex.label.replace(/^the /, ''), 'A new path is open.', 'unlock'); const v = this.exits.find((x) => x.exit.id === id); if (v) this.fx.ring(v.exit.x, v.exit.y, 0xb48cff); }
      }
    }
    this.locked = now;
    for (const f of Object.keys(state.flags)) if (!this.flagsSeen.has(f)) { this.flagsSeen.add(f); logEvent('flag', f); }
    this.show(notes, this.player?.x ?? 0, (this.player?.y ?? 0) - 40, silent);
    for (const v of this.npcViews) {
      const m = npcMarker(v.npc, state);
      const present = v.here && evaluate(v.npc.present, state);
      v.mark.setVisible(present && !!m).setText(m ?? '').setColor(m === '!' ? '#ffd34d' : '#9fe0ff');
      v.sprite.setVisible(present); v.label.setVisible(present);
      if (v.zone?.body) (v.zone.body as Phaser.Physics.Arcade.StaticBody).enable = present;
    }
    applyGround(this);
    this.exits.forEach((e) => {
      const vis = evaluate(e.exit.visible, state), open = evaluate(e.exit.requires, state) && !(e.exit.closed && evaluate(e.exit.closed.when, state));
      e.glow.setVisible(vis && open); e.icon.setVisible(vis).setAlpha(open ? 1 : 0.5); e.lock.setVisible(vis && !open);
    });
    this.life?.refresh();
    save();
    this.ui.renderHud(hudView(this));
  }

  openJournal(tab: Tab = 'quests'): void {
    const onChange = () => { this.updatePlayerLook(); this.refresh(true); };
    showJournal(this.ui, tab, { onChange, settings: settingsForm, wardrobe: { portrait: () => this.playerPortrait(), changed: onChange } });
  }

  updatePlayerLook(): void {
    const before = this.playerKey;
    this.registerPlayer();
    if (before !== this.playerKey) this.player.setTexture(this.playerKey, this.dir * 3);
  }

  /** Spend Insight (I) to make hidden things nearby easy to see for half a minute. */
  private useInsight(): void {
    const cost = 15;
    if (state.insight < cost) { this.ui.toast(`Insight ${Math.round(state.insight)}/${cost}: read sources and pass challenges to gain more.`, true); return; }
    state.insight -= cost; this.revealUntil = this.time.now + 30_000;
    this.ui.toast('Your eye for detail sharpens: hidden things nearby stand out for a while.');
    sfx.chime(); save();
  }

  /** Stops the game reading keys (a form outside the game panels is open). */
  holdInput(on: boolean): void {
    if (on && this.ui.isOpen()) this.ui.close();
    const kb = this.input.keyboard!;
    if (on) { kb.disableGlobalCapture(); kb.enabled = false; } else { kb.enableGlobalCapture(); kb.enabled = true; kb.resetKeys(); }
    this.busy = on;
  }

  drawRanges(): void { drawRanges(this); }
  applyMapView(): void { applyMapView(this); }
}
