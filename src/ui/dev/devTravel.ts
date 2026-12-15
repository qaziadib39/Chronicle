// Developer travel tool: every route from here, what planJourney says about it, its events, and
// buttons to open the map, unlock places and force route events (developer saves only).
import type { DevApi } from '../../scenes/devApi';
import { ROUTES, PLACES } from '../../data/travel';
import { REGIONS, AREAS } from '../../data/content';
import { planJourney } from '../../systems/travel';
import { setDevRoll } from '../../scenes/services';
import { state, save } from '../../state';
import { el } from '../essay';

export function travelSection(api: DevApi): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Fast travel (routes, plans, events)'));
  const list = el('div');
  const btn = (label: string, fn: () => void) => { const b = el('button', label, 'mini'); b.type = 'button'; b.onclick = () => { fn(); render(); }; return b; };
  const render = () => {
    const here = api.where().area, region = AREAS[here]?.parent ?? here;
    list.replaceChildren(
      btn('Open the travel map here', () => api.openTravel()),
      btn('Unlock all places', () => { REGIONS.forEach((r) => (state.flags['visited_' + r] = true)); save(); }),
      btn('Next journeys: always an event', () => setDevRoll(0)),
      btn('Next journeys: random events', () => setDevRoll(null)),
      btn('Reset route events', () => { ROUTES.forEach((r) => r.events.forEach((e) => delete state.flags['tev_' + e.id])); save(); }),
    );
    for (const r of ROUTES) {
      const to = r.ends.find((e) => e !== region);
      const plan = to && r.ends.includes(region) ? planJourney(state, region, to, true, 1) : null;
      const status = !plan ? 'not from here' : 'why' in plan ? plan.why : `ok: ${plan.cost} coins, ${plan.hours} h, arrive ${plan.arrive.join(',')}`;
      list.append(el('div', `${PLACES[r.ends[0]].town}–${PLACES[r.ends[1]].town}: ${status}. Events: ${r.events.map((e) => `${e.id}${state.flags['tev_' + e.id] ? ' (seen)' : ''}`).join(', ')}`, 'meta small'));
    }
  };
  d.addEventListener('toggle', () => { if (d.open) render(); });
  d.append(list);
  return d;
}
