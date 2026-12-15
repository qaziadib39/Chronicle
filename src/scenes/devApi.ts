// What developer mode can do to the running game. The overlay (src/ui/dev/) calls only these.
// Entering developer mode is recorded in the save layer (state.enterDevMode), which keeps
// developer sessions off the cloud and, in "copy" mode, away from the real save entirely.
import type { GameScene } from './GameScene';
import type { Weather, CritterKind } from '../data/types';
import { BAR_MAX } from '../state';
import { canSleep } from '../systems/services';
import { playArrival } from './arrival';
import { reducedMotion } from '../ui/ui';
import { AREAS } from '../data/content';
import { REG } from '../data/registry';
import { state, save, enterDevMode, exitDevMode, devModeOf, type DevMode } from '../state';
import { setWeather as setWeatherNow, currentWeather } from '../systems/world';
import { locate } from '../systems/schedule';
import { inspectThing, type Inspection } from '../systems/inspect';
import { logEvent } from '../systems/devlog';
import { music } from '../sound/music';
import { ambience } from '../sound/ambience';
import { solids } from '../data/validate';
import { travelMenu } from './services';
import { watchReport } from './animalWatch';
import type { Watched } from '../systems/animalWatch';

export interface DevStats { fps: number; frameMs: number; objects: number; tweens: number }

export interface DevApi {
  teleport(area: string, at?: [number, number]): void;
  where(): { area: string; x: number; y: number };
  setNoclip(on: boolean): void; setSpeed(mult: number): void;
  setRevealAll(on: boolean): void; setShowRanges(on: boolean): void; setMapView(on: boolean): void;
  talkTo(npcId: string): void; openChallenge(id: string): void;
  refresh(): void; rebuild(): void;
  npcs(): { id: string; name: string }[];
  // v0.6
  enterDev(mode: 'copy' | 'edit'): void;
  /** Leaves developer mode. `undo` (edit mode only) restores the save as it was on entry. */
  exitDev(undo?: boolean): void;
  mode(): DevMode;
  inspect(id: string): Inspection | null;
  /** The next click or tap in the world picks the nearest thing and passes its id (or null). */
  pickToInspect(cb: (id: string | null) => void): void;
  things(): { id: string; label: string }[];
  clock(): number; setClock(minute: number): void;
  weather(): Weather; setWeather(w: Weather): void;
  stats(): DevStats;
  /** Teleports next to anything (NPC, object, find, exit), wherever it is now. */
  jumpTo(id: string): void;
  /** Closes any open journal or dialogue and stops the game reading keys (while a form is open). */
  holdInput(on: boolean): void;
  /** Plays one region's music and ambience for 10 seconds, then puts this place's sound back. */
  soundTest(region: string): void;
  // v0.7
  setCoins(n: number): void;
  setBar(bar: 'health' | 'stamina' | 'insight', value: number): void;
  /** Evening, then straight to sleep (free) in this place. */
  sleepNow(): void;
  /** Goes to the port's boat, or starts sailing if already there (free). */
  sail(): void;
  spawnAnimal(kind: CritterKind): void; clearAnimals(): void;
  /** Tries on a piece of clothing without owning it ('' to stop). Not saved. */
  previewCloth(id: string): void;
  replayArrival(): void;
  /** The current game screen as a canvas (for the readability checks). */
  snapshot(done: (c: HTMLCanvasElement) => void): void;
  // v0.8
  /** Opens this place's travel map, as if talking to its guide. */
  openTravel(): void;
  // v0.13
  /** The animal check: every animal here, how long it has been in view and how often it changed. */
  animalReport(): Watched[];
  /** Turns the game's keys off while a developer-panel field has focus (unlike holdInput, closes nothing). */
  gameKeys(on: boolean): void;
}

export function createDevApi(g: GameScene): DevApi {
  let entry: { area: string; x: number; y: number } | null = null;
  const restart = (spawn: [number, number]) => g.scene.restart({ spawn });
  const api: DevApi = {
    teleport: (area, at) => {
      if (!AREAS[area]) return;
      state.area = area; save();
      if (area === g.area.id && at) { g.player.setPosition(at[0], at[1]); return; }
      restart(at ?? AREAS[area].spawn);
    },
    where: () => ({ area: g.area.id, x: Math.round(g.player.x), y: Math.round(g.player.y) }),
    setNoclip: (on) => { g.dev.noclip = on; g.colliders.forEach((c) => (c.active = !on)); },
    setSpeed: (m) => { g.dev.speed = m; },
    setRevealAll: (on) => { g.dev.reveal = on; },
    setShowRanges: (on) => { g.dev.ranges = on; g.drawRanges(); },
    setMapView: (on) => { g.dev.map = on; g.applyMapView(); },
    talkTo: (id) => { const v = g.npcViews.find((x) => x.npc.id === id); if (v) g.talk(v.npc); },
    openChallenge: (id) => g.challenge(id),
    refresh: () => g.refresh(),
    rebuild: () => restart([Math.round(g.player.x), Math.round(g.player.y)]),
    npcs: () => g.npcViews.filter((v) => v.sprite.visible).map((v) => ({ id: v.npc.id, name: v.npc.name })),

    enterDev: (mode) => {
      entry = { area: g.area.id, x: Math.round(g.player.x), y: Math.round(g.player.y) };
      enterDevMode(mode);
      logEvent('dev', mode === 'copy' ? 'Developer mode on: testing a copy of the save' : 'Developer mode on: editing this save');
      (window as unknown as Record<string, unknown>).__chronicle = { scene: g, state, dev: api };
      g.refresh(true);
    },
    exitDev: (undo = false) => {
      const mode = devModeOf();
      exitDevMode(undo);
      Object.assign(g.dev, { noclip: false, speed: 1, reveal: false, ranges: false, map: false });
      if (!import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).__chronicle;
      logEvent('dev', 'Developer mode off');
      // A copy is thrown away: go back to exactly where the real save was.
      const restored = mode === 'copy' || undo;
      if (restored && entry && entry.area === state.area) restart([entry.x, entry.y]);
      else if (restored) restart(AREAS[state.area]?.spawn ?? AREAS.crossroads.spawn);
      else restart([Math.round(g.player.x), Math.round(g.player.y)]);
      entry = null;
    },
    mode: () => devModeOf(),
    inspect: (id) => inspectThing(id, state),
    pickToInspect: (cb) => {
      g.input.once('pointerdown', (p: { worldX: number; worldY: number }) => {
        let best: string | null = null, d = 48;
        for (const t of g.things) {
          const dd = Math.hypot(t.x - p.worldX, t.y - p.worldY);
          if (dd < d) { d = dd; best = t.id; }
        }
        cb(best);
      });
    },
    things: () => g.things.map((t) => ({ id: t.id, label: t.label })),
    clock: () => state.clock,
    setClock: (m) => { state.clock = ((Math.round(m) % 1440) + 1440) % 1440; g.onClockJump(); },
    weather: () => currentWeather(),
    setWeather: (w) => { setWeatherNow(w); state.weather[g.area.parent ?? g.area.id] = w; g.onWeather(); },
    stats: () => {
      const loop = g.game.loop;
      return { fps: Math.round(loop.actualFps), frameMs: Math.round(loop.delta * 10) / 10, objects: g.children.length, tweens: g.tweens.getTweens().length };
    },
    holdInput: (on) => g.holdInput(on),
    soundTest: (region) => {
      music.setRegion(region, false); ambience.setArea(AREAS[region], undefined, currentWeather());
      window.setTimeout(() => {
        if (!g.scene.isActive()) return;
        const a = g.area;
        music.setRegion(a.parent ?? a.id, !!a.interior); ambience.setArea(a, a.parent ? AREAS[a.parent] : undefined, currentWeather());
      }, 10_000);
    },
    setCoins: (n) => { state.coins = Math.max(0, Math.round(n)); g.refresh(true); },
    setBar: (bar, v) => { state[bar] = Math.max(0, Math.min(BAR_MAX, v)); g.ui.setBars(state); },
    sleepNow: () => {
      if (!canSleep(state.clock)) state.clock = 1290;
      g.useService({ kind: 'bed', x: Math.round(g.player.x), y: Math.round(g.player.y), label: 'Developer bed', cost: 0 });
    },
    sail: () => {
      const boat = AREAS.port.services?.find((s) => s.kind === 'boat');
      if (!boat) return;
      if (g.area.id !== 'port') { api.teleport('port', [boat.x, boat.y]); return; }
      if (!g.sailing) g.startSailing({ ...boat, cost: 0 });
    },
    spawnAnimal: (kind) => g.life.spawnAnimal(kind, Math.round(g.player.x) + 30, Math.round(g.player.y)),
    clearAnimals: () => g.life.clearAnimals(),
    previewCloth: (id) => { g.dev.preview = id; g.updatePlayerLook(); },
    animalReport: () => watchReport(g),
    gameKeys: (on) => {
      const kb = g.input.keyboard!;
      if (on && !g.busy) { kb.enableGlobalCapture(); kb.enabled = true; kb.resetKeys(); }
      if (!on) { kb.disableGlobalCapture(); kb.enabled = false; }
    },
    openTravel: () => {
      const region = g.area.parent ?? g.area.id;
      const sv = Object.values(AREAS).filter((a) => (a.parent ?? a.id) === region).flatMap((a) => a.services ?? []).find((x) => x.kind === 'travel');
      if (sv) travelMenu(g, sv);
    },
    snapshot: (done) => {
      g.game.renderer.snapshot((img: unknown) => {
        const el = img as HTMLImageElement, c = document.createElement('canvas');
        c.width = el.width; c.height = el.height; c.getContext('2d')!.drawImage(el, 0, 0); done(c);
      });
    },
    replayArrival: () => {
      if (g.area.interior) { g.ui.toast('Arrival cards are only for outdoor places.'); return; }
      g.busy = true;
      if (!playArrival(g, g.area, g.player, reducedMotion(), () => { g.busy = false; })) g.busy = false;
    },
    jumpTo: (id) => {
      const p = locate(id, state);
      if (!p) return;
      const a = REG.areaById[p.area];
      api.teleport(p.area, [Math.max(10, Math.min(a.w - 10, p.x)), Math.max(10, Math.min(a.h - 4, p.y + 26))]);
    },
  };
  return api;
}

/** Outlines every interactable's range and every solid footprint. */
export function drawRanges(g: GameScene): void {
  g.ranges?.destroy();
  g.ranges = undefined;
  if (!g.dev.ranges) return;
  const gr = g.add.graphics().setDepth(10004);
  for (const t of g.things) {
    const npc = g.npcViews.some((v) => v.thing === t), hidden = !!t.hidden;
    gr.lineStyle(1, npc ? 0x7fd48a : hidden ? 0xff7ad9 : 0xffe08a, 0.9).strokeCircle(t.x, t.y, 42);
    gr.fillStyle(0xffffff, 0.9).fillCircle(t.x, t.y, 2);
  }
  for (const [x0, y0, x1, y1] of solids(g.area)) gr.lineStyle(1, 0xff5a5a, 0.6).strokeRect(x0, y0, x1 - x0, y1 - y0);
  g.ranges = gr;
}

export function applyMapView(g: GameScene): void {
  const cam = g.cameras.main;
  if (g.dev.map) { cam.stopFollow(); cam.setZoom(Math.min(960 / g.area.w, 600 / g.area.h)); cam.centerOn(g.area.w / 2, g.area.h / 2); }
  else { cam.setZoom(g.area.interior ? 1.6 : 1.5); cam.startFollow(g.player, true, 0.1, 0.1); }
}
