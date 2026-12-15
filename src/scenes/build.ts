// Builds a place from its data: water, walls, props, people, documents, finds and exits.
// Called once per scene start by GameScene.create.
import Phaser from 'phaser';
import { idleCamel, idleHorse } from './camels';
import { resetWatch, watchAnimal } from './animalWatch';
import { NIGHT_LIGHT } from '../data/lighting';
import type { Exit, FindDef, GoodSpot, Npc, ServiceDef, SpotDef } from '../data/types';
import { useSpot } from '../systems/services';
import { pickUp, pickedFlag } from '../systems/trade';
import { groundShown } from '../systems/ground';
import { GOODS } from '../data/goods';
import { sfx } from '../audio';
import { coinText } from '../systems/economy';
import { state, save } from '../state';
import { PROPS, propTexture } from '../gfx/art';
import { buildingCanvas, KEEPER } from '../gfx/buildings';
import { buildingBox, keeperBox, keeperPos, wantsBuilding } from '../data/buildings';
import { PALETTES, type Place } from '../gfx/palettes';
import { registerChar } from '../gfx/chars';
import type { GameScene, Thing } from './GameScene';

/** Returns the solid zones the player collides with. */
export function buildWorld(g: GameScene, people: Npc[], calm: boolean): Phaser.GameObjects.Zone[] {
  const a = g.area;
  resetWatch(g);
  const zones: Phaser.GameObjects.Zone[] = [];
  const solid = (x: number, y: number, w: number, h: number) => {
    const z = g.add.zone(x, y, w, h); g.physics.add.existing(z, true); zones.push(z);
  };
  (a.water ?? []).forEach(([x, y, w, h]) => {
    g.waters.push(g.add.tileSprite(x, y, w, h, 'wave').setOrigin(0).setDepth(-900));
    g.waters.push(g.add.tileSprite(x, y, w, h, 'wave').setOrigin(0).setDepth(-899).setAlpha(0.28).setBlendMode(Phaser.BlendModes.ADD));
    const f = g.add.graphics().setDepth(-898); f.lineStyle(4, 0xffffff, 0.5); f.lineBetween(x, y + 1, x + w, y + 1);
    if (!calm) g.tweens.add({ targets: f, alpha: 0.3, yoyo: true, repeat: -1, duration: 1300 });
    solid(x + w / 2, y + h / 2, w, h);
  });
  if (a.sail) {
    // The sandbar out in the water, reached only by boat.
    const [x, y, w, h] = a.sail.island, s = g.add.graphics().setDepth(-897);
    s.fillStyle(0xf3e6bf, 0.55).fillEllipse(x + w / 2, y + h / 2, w + 14, h + 10);
    s.fillStyle(0xe2cc92, 1).fillEllipse(x + w / 2, y + h / 2, w, h);
    s.fillStyle(0x7fb7b0, 0.8).fillEllipse(x + w * 0.3, y + h * 0.55, 22, 8).fillEllipse(x + w * 0.7, y + h * 0.4, 16, 6);
  }
  (a.walls ?? []).forEach(([x, y, w, h]) => solid(x + w / 2, y + h / 2, w, h));

  // Contact shadows: everything standing on the ground sits on a soft dark patch (one drawing).
  const shade = g.add.graphics().setDepth(-885);
  const contact = (x: number, y: number, w: number) => { shade.fillStyle(0x1d1420, 0.18).fillEllipse(x, y, w, Math.max(4, w / 5)); shade.fillStyle(0x1d1420, 0.12).fillEllipse(x, y, w * 0.7, Math.max(3, w / 7)); };
  a.props.forEach((p) => {
    const def = PROPS[p.t];
    if (!def) return;
    if (def.fw && !(p.t === 'dhow' || p.t === 'mtepe')) contact(p.x, p.y - 1, def.fw * 1.15);
    const img = g.add.image(p.x, p.y, propTexture(g, p.t, g.area.parent ?? g.area.id)).setOrigin(0.5, 1).setDepth(p.y);
    if (def.fw) solid(p.x, p.y - def.fh / 2, def.fw, def.fh);
    // Banners and sails move with the wind (see onWeather).
    if (!calm && (p.t === 'banner_red' || p.t === 'banner_blue')) g.windTweens.push(g.tweens.add({ targets: img, scaleX: 0.9, yoyo: true, repeat: -1, duration: 1200 + Math.random() * 600, ease: 'Sine.easeInOut' }));
    if (!calm && (p.t === 'dhow' || p.t === 'mtepe')) g.windTweens.push(g.tweens.add({ targets: img, y: p.y + 3, angle: 1, yoyo: true, repeat: -1, duration: 1800 + Math.random() * 700, ease: 'Sine.easeInOut' }));
    if (!calm && (p.t === 'camel_a' || p.t === 'camel_b')) idleCamel(g, img, p.t === 'camel_a' ? 'a' : 'b');
    if (!calm && p.t === 'horse') idleHorse(g, img, g.area.parent ?? g.area.id);
    if (p.t === 'camel_a' || p.t === 'camel_b' || p.t === 'horse') watchAnimal(g, p.t.replace(/_[ab]$/, '') + ' (tied)', img);
    if (p.t === 'lantern' || p.t === 'brazier') {
      const gl = g.add.image(p.x, p.y - (p.t === 'lantern' ? 36 : 18), 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(p.y + 1).setAlpha(NIGHT_LIGHT.flameAlpha).setScale(p.t === 'lantern' ? NIGHT_LIGHT.flameScale.lantern : NIGHT_LIGHT.flameScale.brazier);
      if (!calm) g.tweens.add({ targets: gl, alpha: NIGHT_LIGHT.flameAlpha * 0.6, scale: gl.scale * 0.88, yoyo: true, repeat: -1, duration: 900 + Math.random() * 400 });
    }
  });

  for (const n of people) addNpc(g, n, calm);
  for (const o of a.objects) {
    const glow = g.add.image(o.x, o.y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(o.y - 1).setScale(0.8);
    // Documents rest on the ground (no floating); only their glow shimmers. Whole-pixel scale only.
    const sprite = g.add.image(o.x, o.y, 'ico_' + o.icon).setDepth(o.y);
    contact(o.x, o.y + 7, 16);
    if (!calm) g.tweens.add({ targets: glow, alpha: 0.35, scale: 1.1, yoyo: true, repeat: -1, duration: 900 });
    g.objs.push({ id: o.id, sourceId: o.sourceId, sprite, glow });
    g.things.push({ id: o.id, label: `Examine ${o.label}`, x: o.x, y: o.y, act: () => g.examine(o.sourceId, o.x, o.y), active: () => sprite.visible });
  }
  for (const f of a.finds) addFind(g, f, calm);
  for (const e of a.exits) addExit(g, e, calm);
  for (const sv of a.services ?? []) addService(g, sv, solid);
  for (const sp of a.spots ?? []) g.things.push({ id: sp.id, label: sp.label, x: sp.x, y: sp.y, act: () => useSpotHere(g, sp) });
  for (const gs of a.goods ?? []) addGood(g, gs);
  return zones;
}

const SIGN: Record<ServiceDef['kind'], string> = { bed: '☾', food: '♨', travel: '⇄', tailor: '✂', boat: '⚓', sell: '⚖', change: '¤' };

/** A place to sleep, eat, travel, buy clothes or hire a boat: a building (or a small sign), and something to use. */
function addService(g: GameScene, sv: ServiceDef, solid: (x: number, y: number, w: number, h: number) => void): void {
  const region = g.area.parent ?? g.area.id;
  if (wantsBuilding(g.area, sv) && region in PALETTES) {
    const key = `bld_${sv.kind}${sv.table ? '_table' : ''}_${region}`;
    if (!g.textures.exists(key)) g.textures.addCanvas(key, buildingCanvas(sv.kind, region as Place, sv.table));
    g.add.image(sv.x, sv.y - 8, key).setOrigin(0.5, 1).setDepth(sv.y - 8);
    // Solid walls (v0.10), the same footprint the walk grid uses; the counter or door stays reachable.
    const [x0, y0, x1, y1] = buildingBox(sv);
    solid((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0);
    const kk = `keeper_${sv.kind}_${region}`, k = KEEPER[sv.kind];
    registerChar(g, kk, { skin: region === 'port' ? '#7a4a2e' : '#c99a6e', hair: '#2a1a12', robe: k.robe, trim: PALETTES[region as Place].accent, hat: k.hat, hatColor: '#efe6d2', held: k.held });
    const [kx, ky] = keeperPos(sv), [q0, r0, q1, r1] = keeperBox(sv);
    solid((q0 + q1) / 2, (r0 + r1) / 2, q1 - q0, r1 - r0);
    const keeper = g.add.sprite(kx, ky, kk, 0).setOrigin(0.5, 1).setDepth(ky);
    g.keepers.push(keeper);
  } else {
    g.add.text(sv.x, sv.y - 18, SIGN[sv.kind], { fontFamily: 'Georgia, serif', fontSize: '14px', color: '#fff6d8', backgroundColor: '#3a2a1aee', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1).setDepth(sv.y).setResolution(2);
  }
  const price = sv.cost ? ` (${coinText(sv.cost, region)})` : '';
  g.things.push({ id: `svc_${sv.kind}_${sv.x}_${sv.y}`, label: `${sv.label}${price}`, x: sv.x, y: sv.y, act: () => g.useService(sv) });
}

function addNpc(g: GameScene, n: Npc, calm: boolean): void {
  const s = g.add.sprite(n.x, n.y, 'npc_' + n.id, 0).setOrigin(0.5, 1).setDepth(n.y);
  const label = g.add.text(n.x, n.y - 36, n.name, { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#fff6d8', stroke: '#1d1420', strokeThickness: 3 })
    .setOrigin(0.5, 1).setDepth(9999).setResolution(2);
  const mark = g.add.text(n.x, n.y - 52, '!', { fontFamily: 'Georgia, serif', fontSize: '20px', fontStyle: 'bold', color: '#ffd34d', stroke: '#1d1420', strokeThickness: 4 })
    .setOrigin(0.5, 1).setDepth(9999).setResolution(2);
  if (!calm) g.tweens.add({ targets: mark, scale: 1.15, yoyo: true, repeat: -1, duration: 600, ease: 'Sine.easeInOut' });
  const thing: Thing = { id: n.id, label: `Talk to ${n.name}`, x: n.x, y: n.y - 12, act: () => g.talk(n) };
  g.npcViews.push({ npc: n, sprite: s, label, mark, thing, home: [n.x, n.y], waitUntil: 0, dir: 0, here: true });
  g.things.push(thing);
}

function addFind(g: GameScene, f: FindDef, calm: boolean): void {
  const done = !!state.flags['found_' + f.id];
  const glow = g.add.image(f.x, f.y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(f.y - 1).setScale(f.hidden ? 0.35 : 0.8);
  const sprite = g.add.image(f.x, f.y, 'ico_' + f.icon).setDepth(f.y);
  if (!calm) g.tweens.add({ targets: glow, alpha: f.hidden ? 0.15 : 0.35, yoyo: true, repeat: -1, duration: f.hidden ? 1600 : 900 });
  const thing: Thing = { id: f.id, label: `Examine ${f.label}`, x: f.x, y: f.y, act: () => g.discover(f), hidden: f.hidden };
  g.finds.push({ def: f, sprite, glow, thing });
  g.things.push(thing);
  if (done) { glow.setVisible(false); sprite.setAlpha(0.45); }
}

function addExit(g: GameScene, e: Exit, calm: boolean): void {
  const a = g.area;
  const glow = g.add.image(e.x, e.y, 'glow').setTint(e.kind === 'door' ? 0xffd08a : 0xb48cff).setBlendMode(Phaser.BlendModes.ADD).setDepth(e.y - 1).setScale(e.kind === 'door' ? 0.8 : 1.2);
  if (!calm) g.tweens.add({ targets: glow, alpha: 0.4, yoyo: true, repeat: -1, duration: 800 });
  const flip = e.kind !== 'door' && e.x < a.w / 2;
  const icon = g.add.image(e.x, e.y, 'ico_gate').setDepth(e.y).setFlipX(flip).setAngle(e.kind === 'door' ? 90 : 0);
  if (!calm && e.kind !== 'door') g.tweens.add({ targets: icon, x: e.x + (flip ? -5 : 5), yoyo: true, repeat: -1, duration: 700 });
  const lock = g.add.text(e.x, e.y - 22, '\u{1F512}', { fontSize: '14px' }).setOrigin(0.5, 1).setDepth(9999).setResolution(2);
  const verb = e.kind === 'door' ? 'Enter' : 'Travel to';
  const thing: Thing = { id: e.id, label: `${verb} ${e.label}`, x: e.x, y: e.y, act: () => g.travel(e) };
  g.exits.push({ exit: e, glow, icon, lock, thing });
  g.things.push(thing);
}

/** A trade good on the ground: picked up once, then sold to a merchant (systems/trade.ts). */
function addGood(g: GameScene, gs: GoodSpot): void {
  const good = GOODS[gs.good];
  if (!good || state.flags[pickedFlag(gs)]) return;
  const sprite = g.add.image(gs.x, gs.y, 'ico_' + good.icon).setDepth(gs.y);
  g.objs.push({ id: gs.id, sourceId: '', sprite });
  g.things.push({ id: gs.id, label: `Pick up ${good.name}`, x: gs.x, y: gs.y, active: () => sprite.active && sprite.visible && !state.flags[pickedFlag(gs)], act: () => {
    const name = pickUp(state, gs);
    if (!name) return;
    sprite.destroy(); sfx.pickup(); save();
    g.ui.toast(`You pick up ${name}. ${good.note} A merchant (⚖) will buy it.`);
  } });
}

/** Sitting, drinking, reading or looking closely (rules in systems/services.ts). */
function useSpotHere(g: GameScene, sp: SpotDef): void {
  const gain = useSpot(state, sp);
  sfx.click();
  if (sp.kind === 'sit' || sp.kind === 'drink') { g.ui.toast(sp.text); return; }
  g.ui.showMessage(sp.label, [sp.text]);
  if (gain) g.show([{ kind: 'info', text: `+${gain} Insight` }], sp.x, sp.y - 30, true);
}

/**
 * Shows only the loose things that should lie on the ground now (v0.13; rules in systems/ground.ts):
 * sources already read leave the ground (they are in the journal), and at most a few unread things glow
 * at once. Developer "reveal all" shows everything.
 */
export function applyGround(g: GameScene): void {
  g.ground = groundShown(g.area, state);
  for (const o of g.objs) {
    if (!o.sprite.active) continue;
    const show = o.sourceId ? !state.examined.includes(o.sourceId) && (g.dev.reveal || g.ground.has(o.id)) : g.dev.reveal || g.ground.has(o.id);
    o.sprite.setVisible(show); o.glow?.setVisible(show);
  }
}
