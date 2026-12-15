// Using a service (bed, food, travel, tailor, boat), fainting from tiredness, and the travel map.
// Rules are in systems/services.ts; this file shows them in the scene.
import type { GameScene } from './GameScene';
import type { ServiceDef } from '../data/types';
import { state, save } from '../state';
import { AREAS, AREA_LIST, REGIONS } from '../data/content';
import { sleep, eat, wakeFromFaint } from '../systems/services';
import { planJourney, takeJourney, acceptEvent, routeBetween } from '../systems/travel';
import { PLACES } from '../data/travel';
import { showTravelMap, playJourneyCard, type PlaceInfo } from '../ui/travelMap';
import { clockText } from '../systems/world';
import { offers, sell } from '../systems/trade';
import { changeOffers, changeCoins } from '../systems/changer';
import { CHANGERS, FEE_ONE_IN } from '../data/changers';
import { collapsible } from '../ui/essay';
import { GOODS } from '../data/goods';
import { markDay, newFlow, noteCoins, dayLedger } from '../systems/ledger';
import { coinText } from '../systems/economy';
import { logEvent } from '../systems/devlog';
import { showTailor } from '../ui/wardrobe';
import { sfx } from '../audio';

/** The day so far lives in the save (state.day, v6), for the ledger shown after sleeping. */
export function tickLedger(): void {
  if (!state.day.mark) state.day.mark = markDay(state);
  noteCoins(state.day, state.coins);
}

/** Fades out, then restarts the scene at a spot (used after sleeping, fainting and travel). */
function fadeTo(g: GameScene, area: string, spawn: [number, number], msg: string): void {
  g.busy = true;
  state.area = area; save();
  const cam = g.cameras.main;
  cam.fadeOut(600, 0, 0, 0);
  cam.once('camerafadeoutcomplete', () => { g.scene.restart({ spawn }); g.ui.toast(msg); });
}

export function useService(g: GameScene, sv: ServiceDef): void {
  const region = g.area.parent ?? g.area.id;
  if (sv.kind === 'bed') {
    const why = sleep(state, sv);
    if (why) { g.ui.toast(why, true); return; }
    logEvent('sleep', sv.label);
    if (sv.cost) sfx.coins();
    tickLedger();
    const lines = state.day.mark ? dayLedger(state.day.mark, state, state.day) : null;
    state.day = { mark: null, ...newFlow() };
    fadeTo(g, g.area.id, [Math.round(g.player.x), Math.round(g.player.y)], sv.cost ? 'You sleep well and wake at dawn, rested.' : 'You sleep, a little stiff, and wake at dawn.');
    // At dawn, a short page of the day behind you (skippable with Esc, Enter or OK).
    if (lines) window.setTimeout(() => { if (!g.ui.isOpen()) g.ui.showMessage('The day behind you', lines); }, 1400);
  } else if (sv.kind === 'food') {
    const why = eat(state, sv);
    if (why) { g.ui.toast(why, true); return; }
    if (sv.cost) sfx.coins(); else sfx.pickup();
    save(); g.refresh(true);
    g.ui.toast(`You eat. Health ${Math.round(state.health)}.`);
  } else if (sv.kind === 'travel') travelMenu(g, sv);
  else if (sv.kind === 'tailor') showTailor(g.ui, region, { portrait: () => g.playerPortrait(), changed: () => { g.updatePlayerLook(); g.refresh(true); } });
  else if (sv.kind === 'boat') g.startSailing(sv);
  else if (sv.kind === 'sell') sellMenu(g, region);
  else if (sv.kind === 'change') changeMenu(g, region);
}

/** Developer tool: a fixed event roll for the next journeys (0 = always an event), or null for random. */
let devRoll: number | null = null;
export const setDevRoll = (r: number | null): void => { devRoll = r; };

export function travelMenu(g: GameScene, sv: ServiceDef): void {
  const here = g.area.parent ?? g.area.id;
  const lit = Object.fromEntries(REGIONS.map((r) => [r, r === here || !!state.flags['visited_' + r]]));
  const places: PlaceInfo[] = REGIONS.map((r) => {
    const route = routeBetween(here, r);
    const paid = planJourney(state, here, r, true, 1), free = planJourney(state, here, r, false, 1);
    return {
      id: r, town: PLACES[r].town, lit: lit[r], here: r === here, route,
      costText: coinText(route?.cost ?? 0, here),
      why: 'why' in free ? free.why : undefined,
      plan: 'why' in free ? undefined : { hours: free.hours / 2, freeHours: free.hours, canPay: !('why' in paid) },
    };
  });
  showTravelMap(g.ui, sv.label.replace(/ \(fast travel\)$/, ''), places, ({ to, paid }) => {
    const j = planJourney(state, here, to, paid, devRoll ?? Math.random());
    if ('why' in j) { g.ui.toast(j.why, true); return; }
    takeJourney(state, j); save();
    if (j.cost) sfx.coins();
    sfx.travel(); logEvent('travel', `${here} to ${to}${paid ? '' : ' (worked passage)'}${j.event ? `, event ${j.event.id}` : ''}`);
    playJourneyCard(g.ui, j, lit, clockText, (ev) => {
      if (ev) { acceptEvent(state, ev).forEach((n) => g.ui.toast(n.text)); if (ev.effects.some((e) => 'insight' in e)) g.ui.toast('Insight gained.'); }
      g.ui.close();
      fadeTo(g, to, j.arrive, `You arrive at ${AREAS[to].name}.`);
    });
  });
}

function sellMenu(g: GameScene, region: string): void {
  const list = offers(state);
  g.ui.showMenu('Sell goods', list.length ? 'The merchant pays a small, fixed price for trade goods. Sources, artifacts and things a quest needs are never for sale.'
    : 'You have no trade goods to sell. Look for goods lying about in each place: cotton, poles, coffee and more.',
  list.map((o) => ({
    label: `Sell ${GOODS[o.id].name}${o.n > 1 ? ` (×${o.n})` : ''} for ${coinText(o.n * o.each, region)}`,
    act: () => { const got = sell(state, o.id); if (got) { sfx.coins(); save(); g.refresh(true); g.ui.toast(`Sold for ${coinText(got, region)}.`); } sellMenu(g, region); },
  })));
}

/** The money changer (v0.10): foreign coins for local money, the fee shown on every button before you agree. */
function changeMenu(g: GameScene, region: string): void {
  const ch = CHANGERS[region], list = changeOffers(state);
  const intro = `${ch?.board ?? ''} ${list.length ? `The changer weighs each coin and keeps one coin in ${FEE_ONE_IN} as a fee.`
    : 'You carry no foreign coins. Merchants will not take them, but a changer will: look for coins dropped by travellers.'}`;
  g.ui.showMenu(ch?.title ?? 'Money changer', intro.trim(), list.map((o) => ({
    label: `Change ${GOODS[o.id].name}${o.n > 1 ? ` (×${o.n})` : ''}: worth ${coinText(o.value, region)}, fee ${coinText(o.fee, region)}, you get ${coinText(o.get, region)}`,
    act: () => { const got = changeCoins(state, o.id); if (got) { sfx.coins(); save(); g.refresh(true); g.ui.toast(`You receive ${coinText(got, region)}.`); } changeMenu(g, region); },
  })), ch ? collapsible(`Source: ${ch.short}`, ch.source) : undefined);
}

/** Exhausted: the player wakes the next morning at a free place to sleep in this region. Nothing is lost. */
export function faint(g: GameScene): void {
  const region = g.area.parent ?? g.area.id;
  const spot = AREA_LIST.filter((a) => (a.parent ?? a.id) === region)
    .flatMap((a) => (a.services ?? []).filter((x) => x.kind === 'bed' && x.cost === 0).map((x) => ({ a, x })))[0];
  wakeFromFaint(state);
  logEvent('faint', region);
  if (!spot) { g.ui.toast('You fainted from exhaustion and woke at dawn.', true); g.refresh(true); return; }
  fadeTo(g, spot.a.id, [spot.x.x, spot.x.y + 20], `You fainted from exhaustion and woke at ${spot.a.name}. Sleep at night to stay well.`);
}
