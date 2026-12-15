// Fast travel as data: the routes between the three places, their cost, game time, the real
// journey time with its source, where you arrive, and the small optional events on the way.
// The rules that use this are in systems/travel.ts; the map screen is ui/travelMap.ts.
import type { Effect } from './types';

/** Longitude and latitude, used only to place things on the code-drawn map. */
export type LonLat = [number, number];

export interface RouteEvent {
  id: string;
  text: string;
  /** The one optional choice; "Keep going" is always offered beside it. */
  choice: string;
  effects: Effect[];
}

export interface Leg { kind: 'land' | 'sea'; path: LonLat[] }

export interface Route {
  id: string;
  /** The two places this route joins (region ids). */
  ends: [string, string];
  name: string;
  legs: Leg[];
  /** Coins for a paid passage. Working your passage is always free. */
  cost: number;
  /** Game hours for a paid passage (simplified; doubled when working your passage). */
  hours: number;
  /** How long the real journey took, in words, and where that comes from. */
  realTime: string;
  source: { cite: string; url: string };
  /** Where you arrive in each place: the gate or dock for this route. */
  arrive: Record<string, [number, number]>;
  /** One line from the guide, shown on the travel card. */
  guide: string;
  events: RouteEvent[];
}

export const PLACES: Record<string, { town: string; at: LonLat; onFoot: string }> = {
  crossroads: { town: 'Tabriz', at: [46.3, 38.1], onFoot: 'This is where the journey starts.' },
  port: { town: 'Kilwa', at: [39.5, -8.9], onFoot: 'Walk the Coast Road east from the Crossroads.' },
  bazaar: { town: 'Istanbul', at: [29.0, 41.0], onFoot: 'Take the sea road east from the port.' },
};

const TABRIZ = PLACES.crossroads.at, KILWA = PLACES.port.at, ISTANBUL = PLACES.bazaar.at;

export const ROUTES: Route[] = [
  {
    id: 'tabriz_istanbul', ends: ['crossroads', 'bazaar'], name: 'Caravan road to Trebizond, then the Black Sea',
    legs: [
      { kind: 'land', path: [TABRIZ, [45.0, 38.5], [41.3, 39.9], [40.2, 40.3], [39.7, 41.0]] },
      { kind: 'sea', path: [[39.7, 41.0], [37.0, 41.4], [34.0, 42.1], [31.0, 41.5], ISTANBUL] },
    ],
    cost: 5, hours: 5,
    realTime: 'About two months. In 1405 the Castilian envoy Clavijo left Tabriz on 22 August, reached Trebizond on 17 September and Constantinople on 22 October.',
    source: { cite: 'Encyclopaedia Iranica, "Clavijo, Ruy González de"', url: 'https://www.iranicaonline.org/?p=7662' },
    arrive: { crossroads: [1260, 680], bazaar: [480, 700] },
    guide: 'Stay with the camels. We sleep behind caravanserai walls, and at Trebizond we take ship.',
    events: [
      { id: 'erzurum_inn', text: 'The caravan stops for the night at a caravanserai on the road to Erzurum. Merchants, animals and goods all fit inside one walled courtyard.',
        choice: 'Ask the keeper how the caravanserai works', effects: [{ codex: 'caravanserai' }, { insight: 3 }] },
      { id: 'trebizond_bales', text: 'At Trebizond, a sailor is short of hands to carry bales onto the ship for the Imperial City.',
        choice: 'Help load the ship', effects: [{ coins: 2 }] },
    ],
  },
  {
    id: 'tabriz_kilwa', ends: ['crossroads', 'port'], name: 'Caravan south to Hormuz, then the monsoon sea lane',
    legs: [
      { kind: 'land', path: [TABRIZ, [48.8, 36.4], [51.7, 32.7], [52.5, 29.6], [56.4, 27.1]] },
      { kind: 'sea', path: [[56.4, 27.1], [57.5, 25.6], [59.5, 23.0], [59.0, 19.0], [55.0, 15.0], [52.6, 11.0], [50.0, 6.0], [47.0, 1.0], [43.0, -2.6], [41.0, -5.0], [40.2, -7.5], KILWA] },
    ],
    cost: 5, hours: 6,
    realTime: 'Weeks by caravan to Hormuz, then a sea passage timed by the monsoon: the north-east winds of December and January carried ships south to the Swahili coast, and the south-west winds of July carried them back.',
    source: { cite: 'Smithsonian National Museum of African Art, "Monsoon Dhows"', url: 'https://indian-ocean.africa.si.edu/monsoon-dhows/' },
    arrive: { crossroads: [1260, 680], port: [1000, 640] },
    guide: 'Past Shiraz we go down to Hormuz. From there, the ships go only when the wind says so.',
    events: [
      { id: 'hormuz_wind', text: 'At Hormuz the captain will not sail yet. "We wait for the winter wind from the north-east," he says. "It takes us south. In summer it turns and brings us home."',
        choice: 'Ask about the winds', effects: [{ codex: 'monsoon' }, { insight: 3 }] },
      { id: 'kamal_lesson', text: 'At night the pilot holds a small wooden board on a knotted string at arm\'s length, lining it up between the horizon and the Pole Star.',
        choice: 'Ask him what he is measuring', effects: [{ codex: 'kamal' }, { insight: 3 }] },
    ],
  },
  {
    id: 'kilwa_istanbul', ends: ['port', 'bazaar'], name: 'Monsoon to Aden, the Red Sea, then the Mediterranean',
    legs: [
      { kind: 'sea', path: [KILWA, [41.0, -5.0], [44.0, -1.0], [49.0, 5.0], [52.0, 11.6], [47.0, 12.6], [45.0, 12.6], [43.3, 13.0], [40.5, 17.0], [37.5, 22.0], [34.6, 27.4], [32.6, 29.9]] },
      { kind: 'land', path: [[32.6, 29.9], [31.2, 30.0], [29.9, 31.2]] },
      { kind: 'sea', path: [[29.9, 31.2], [28.0, 34.0], [26.4, 37.0], [26.0, 39.5], [26.4, 40.2], [28.0, 40.7], ISTANBUL] },
    ],
    cost: 5, hours: 6,
    realTime: 'Several months. Ships between Aden and the Swahili coast sailed with the season (Ibn Battuta went south from Aden to Kilwa in 1331); cargo then went up the Red Sea, overland to the Nile and on by sea.',
    source: { cite: 'ORIAS, UC Berkeley, "The Travels of Ibn Battuta: The Red Sea to East Africa and the Arabian Sea, 1328–1330"', url: 'https://orias.berkeley.edu/node/168' },
    arrive: { port: [1000, 640], bazaar: [480, 700] },
    guide: 'North with the wind to Aden, up the Red Sea, a camel road to the Nile, then the sea to the Imperial City.',
    events: [
      { id: 'aden_market', text: 'At Aden, cargo from India, Africa and Egypt is unloaded and loaded again. Your captain trades cloth for a different cargo before going on.',
        choice: 'Watch how the cargo changes hands', effects: [{ insight: 3 }] },
      { id: 'suez_camels', text: 'At the head of the Red Sea the cargo leaves the ship. Camel drivers take it overland toward the Nile.',
        choice: 'Lend a hand with the loading', effects: [{ coins: 2 }] },
    ],
  },
];

/** Chance that a journey offers one of its route's events (each event happens once). */
export const EVENT_CHANCE = 0.5;
