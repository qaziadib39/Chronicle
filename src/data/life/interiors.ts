// Life inside the four interiors. Warm and dim at the caravanserai, cool and bright in the palace.
import type { Life } from './common';
import { L } from './common';

export const caravanseraiLife: Life = {
  light: { color: '#ffb060', alpha: 0.16 },
  crowd: [
    { id: 'cv_groom', role: 'groom watering a camel', look: L('#b07850', '#7a5a3a', '#c9b27c', 'cap', '#d9cfb0', 'basket'), path: [[520, 300], [520, 360]], speed: 14, pause: 3 },
    { id: 'cv_trader_a', role: 'Persian trader', look: L('#c9935f', '#2f5aa8', '#e8c46a', 'turban', '#e9e1c8', undefined, true), path: [[400, 160]] },
    { id: 'cv_trader_b', role: 'Armenian trader', look: L('#d6a878', '#5a2a2a', '#e8c46a', 'hood', undefined, 'scroll', true), path: [[432, 162]] },
    { id: 'cv_cook', role: 'cook', look: L('#c08a5a', '#e9e1c8', '#a83a2e', 'cap', '#e9e1c8'), path: [[460, 290], [400, 290]], speed: 12, pause: 4 },
  ],
  barks: [
    { id: 'cvb_cook', by: 'cv_cook', lines: ['Bread and stew for anyone with a copper.', 'Mind the brazier!'] },
    { id: 'cvb_groom', by: 'cv_groom', lines: ['Easy, easy. You will drink soon enough.'] },
  ],
  talks: [
    { id: 'cvt_road', a: 'cv_trader_a', b: 'cv_trader_b',
      lines: [[0, 'Under the khans, a merchant with the right pass can ride from here to Khanbaliq.'], [1, 'And pay at every post along the way. Safety is never free.']] },
  ],
  sounds: [{ kind: 'fire', x: 440, y: 260, r: 260, vol: 0.5 }, { kind: 'bells', vol: 0.25 }],
  services: [{ kind: 'bed', x: 300, y: 220, label: 'Rent a room for the night', cost: 6, rest: 1 }],
};

export const khanqahLife: Life = {
  light: { color: '#ffa850', alpha: 0.2 },
  crowd: [{ id: 'kh_guest', role: 'traveler resting', look: L('#b9835a', '#6a6a4a', '#c9b27c', 'hood', undefined, 'staff', true), path: [[140, 230]] }],
  // Sufi lodges took in travelers for free (Ibn Battuta describes staying in many).
  services: [{ kind: 'bed', x: 220, y: 240, label: 'Rest at the lodge (free)', cost: 0, rest: 0.6 }],
  sounds: [{ kind: 'fire', x: 240, y: 150, r: 220, vol: 0.4 }],
};

export const warehouseLife: Life = {
  light: { color: '#ffd090', alpha: 0.1 },
  crowd: [
    { id: 'wh_sailor_a', role: 'sailor sheltering from the rain', look: L('#8a5a38', '#3a6a8a', '#e9e1c8', 'scarf', '#e8c46a', undefined, true), path: [[380, 260]], when: { weather: 'rain' } },
    { id: 'wh_sailor_b', role: 'sailor sheltering from the rain', look: L('#9a6a44', '#e9e1c8', '#1f5fa8', 'cap', '#1f5fa8'), path: [[412, 262]], when: { weather: 'rain' } },
    { id: 'wh_tally', role: 'tally clerk', look: L('#7a4a30', '#f3e9cf', '#6a4aa8', 'kufi', '#f3e9cf', 'scroll'), path: [[200, 300], [260, 300]], speed: 12, pause: 3, when: { not: { time: 'night' } } },
  ],
  talks: [
    { id: 'wht_rain', a: 'wh_sailor_a', b: 'wh_sailor_b', when: { weather: 'rain' },
      lines: [[0, 'Rain like this, nobody loads a ship. Might as well wait among the bales.'], [1, 'At least it is dry in here. The cotton smells better than the bilge.']] },
  ],
  sounds: [{ kind: 'waves', vol: 0.2 }],
};

export const divanLife: Life = {
  light: { color: '#d8ecff', alpha: 0.08 },
  crowd: [
    { id: 'dv_petitioner', role: 'petitioner waiting with a complaint', look: L('#c08a5a', '#6a5a3a', '#c9b27c', 'cap', '#8a7a5a', 'scroll', true), path: [[300, 360], [420, 360]], speed: 10, pause: 4 },
    { id: 'dv_clerk', role: 'junior clerk', look: L('#c9935f', '#2a2a4a', '#e8c46a', 'turban', '#f3e9cf', 'book'), path: [[240, 200], [480, 200]], speed: 16, pause: 3 },
    { id: 'dv_guard', role: 'palace guard', look: L('#d0a070', '#7a1f2a', '#e8c46a', 'bork', '#f3e9cf', 'spear', true), path: [[660, 330]] },
  ],
  barks: [
    { id: 'dvb_pet', by: 'dv_petitioner', lines: ['Three days I have waited to be heard.', 'The kadi is fair, they say. We shall see.'] },
    { id: 'dvb_clerk', by: 'dv_clerk', lines: ['Every order the council sends out is copied into the register first.'] },
  ],
  sounds: [{ kind: 'fountain', vol: 0.15 }, { kind: 'hall', vol: 0.5 }],
};
