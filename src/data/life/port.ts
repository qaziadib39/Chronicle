// Life in a Swahili coast port, c. 1450. Everyone here is fictional.
import type { Life } from './common';
import { L, DAY } from './common';

export const portLife: Life = {
  arrival: 'The Swahili coast, c. 1450. Dhows from Arabia and Gujarat ride at anchor, waiting for the monsoon to turn.',
  schedules: {
    hassan: { evening: { x: 1600, y: 380 } }, // sits outside the mosque after evening prayer
    abdullah: { night: { x: 560, y: 620 } }, // reads the stars from the dock
    fatuma: { night: { area: 'port', x: 1480, y: 380 } }, // locks the warehouse and sits by its door
    kamau: { evening: { x: 345, y: 420 } },
  },
  crowd: [
    { id: 'pc_changer', role: 'money changer', chat: [{ lines: ['Here we count in the copper coins of the Sultan of Kilwa. Bring me silver or cloth and I will give you coins, at a rough rate; big traders still pay in gold and cloth.'] }], look: L('#6a3e26', '#e9e1c8', '#2a6a6a', 'kufi', '#e9e1c8', 'purse'), path: [[900, 470]], when: DAY },
    { id: 'pc_porter', role: 'porter carrying a bale of cloth', chat: [{ lines: ['Cloth in, gold out. My shoulders feel every bale.'] }, { lines: ['When the rain comes, we stop. Wet cotton is worth nothing.'] }], look: L('#6a3e26', '#e9e1c8', '#2f9e5a', 'kufi', '#f3e9cf', 'basket'), path: [[350, 634], [1300, 634]], speed: 24, pause: 2, when: DAY },
    { id: 'pc_porter2', role: 'porter carrying a jar', look: L('#7a4a30', '#c9b27c', '#3a3a3a', 'kufi', '#e9e1c8', 'basket'), path: [[1320, 634], [440, 634]], speed: 26, pause: 2, when: DAY },
    { id: 'pc_sailor', role: 'sailor', chat: [{ lines: ['We wait for the wind. In the meantime I mend rope and lose at dice.'] }], look: L('#8a5a38', '#3a6a8a', '#e9e1c8', 'scarf', '#c43d3d'), path: [[880, 400], [1300, 400]], speed: 30, when: { not: { weather: 'rain' } } },
    { id: 'pc_sailor2', role: 'Gujarati sailor', chat: [{ lines: ['Two months in this port already. My wife in Cambay will think I married here.'] }], look: L('#9a6a44', '#f3e9cf', '#c43d3d', 'turban', '#c43d3d', undefined, true), path: [[200, 438], [560, 438]], speed: 28, when: { not: { weather: 'rain' } } },
    { id: 'pc_fisher', role: 'fisherman mending a net', chat: [{ lines: ['The net tore on the reef again. It always tears where the best fish are.'] }], look: L('#6a3e26', '#8a7a5a', '#e9e1c8', 'kufi', '#e9e1c8', 'rope'), path: [[1700, 610]], when: DAY },
    { id: 'pc_woman', role: 'woman selling fish', chat: [{ lines: ['Fresh this morning. By the afternoon heat, nobody wants it.'] }], look: L('#7a4a30', '#c43d3d', '#f5d76e', 'headwrap', '#2f9e5a', 'basket'), path: [[960, 500], [960, 440], [1040, 440], [960, 440]], speed: 20, when: { time: ['morning', 'midday'] } },
    { id: 'pc_child', role: 'child chasing gulls', chat: [{ lines: ['I can swim out to the reef and back! My mother says I may not.'] }], look: L('#6a3e26', '#f3e9cf', '#2f9e5a'), path: [[260, 560], [500, 560], [500, 500], [260, 500]], speed: 50, pause: 0.5, when: DAY },
    { id: 'pc_clerk', role: 'customs clerk', chat: [{ lines: ['Every bale counted twice. Once by me, once by the merchant, and we never agree.'] }], look: L('#8a5a38', '#f3e9cf', '#6a4aa8', 'kufi', '#f3e9cf', 'scroll'), path: [[1150, 480], [1310, 480]], speed: 18, when: DAY },
    { id: 'pc_talk_a', role: 'sailor resting', chat: [{ lines: ['The heat is easier here by the water.'] }], look: L('#8a5a38', '#3a6a8a', '#e9e1c8', 'scarf', '#e8c46a', undefined, true), path: [[1340, 560]], when: { not: { weather: 'rain' } } },
    { id: 'pc_talk_b', role: 'sailor resting', look: L('#9a6a44', '#e9e1c8', '#1f5fa8', 'cap', '#1f5fa8'), path: [[1372, 562]], when: { not: { weather: 'rain' } } },
    { id: 'pc_mkt_a', role: 'buyer at the stall', look: L('#7a4a30', '#2f5aa8', '#f5d76e', 'headwrap', '#f5d76e'), path: [[345, 470]], when: DAY },
    { id: 'pc_mkt_b', role: 'cloth seller', chat: [{ lines: ['Good cloth from Gujarat. Feel it: fine and even. No other cloth sells like it.'] }], look: L('#6a3e26', '#f5d76e', '#c43d3d', 'kufi', '#f3e9cf', undefined, true), path: [[378, 472]], when: DAY },
    { id: 'pc_nightfisher', role: 'night fisherman with a torch', torch: true, chat: [{ lines: ['The fish come up to the light. Hold still, and do not splash.'] }], look: L('#6a3e26', '#8a7a5a', '#e9e1c8', 'kufi', '#e9e1c8', 'rope'), path: [[900, 634], [1300, 634]], speed: 10, pause: 6, when: { time: 'night' } },
    { id: 'pc_lamp', role: 'man lighting lamps', chat: [{ lines: ['Every evening, every lamp. The oil is dear, but the night is long.'] }], torch: true, look: L('#7a4a30', '#e9e1c8', '#c9a24d', 'kufi', '#e9e1c8', 'staff'), path: [[300, 486], [1320, 486]], speed: 16, pause: 3, when: { time: ['evening', 'night'] } },
  ],
  barks: [
    { id: 'pb_porter', by: 'pc_porter', lines: ['Cloth from Cambay, mind the way!', 'This bale goes to the warehouse, then inland for gold.'] },
    { id: 'pb_porter_rain', by: 'pc_porter2', lines: ['Cover the jars, the rain is coming in hard!'], when: { weather: 'rain' } },
    { id: 'pb_porter2', by: 'pc_porter2', lines: ['Rosewater from the Gulf. Careful with it!'], when: { not: { weather: 'rain' } } },
    { id: 'pb_sailor', by: 'pc_sailor', lines: ['Two more months until the wind turns.', 'Aden, Hormuz, Calicut... I have seen them all.'] },
    { id: 'pb_woman', by: 'pc_woman', lines: ['Fresh fish, caught this morning!', 'Kingfish and snapper!'] },
    { id: 'pb_kamau', by: 'kamau', lines: ['Karibu! Cloth, beads, everything from across the sea!'] },
    { id: 'pb_ismail', by: 'ismail', lines: ['The monsoon decides when we sail, not the captain.'] },
    { id: 'pb_salim', by: 'salim', lines: ['Every bale is weighed. The sultan takes his share.'] },
    { id: 'pb_clerk', by: 'pc_clerk', lines: ['Twelve bales of cotton, three of silk... write it down.'] },
    { id: 'pb_lamp', by: 'pc_lamp', lines: ['Lamps lit, lamps lit!'] },
    { id: 'pb_juma', by: 'juma', lines: ['Not a single iron nail in her. Coir and wood, that is all.'] },
  ],
  talks: [
    { id: 'pt_bowl', a: 'pc_talk_a', b: 'pc_talk_b', when: { not: { artifact: 'art_porcelain' } },
      lines: [[0, 'Have you seen the old mosque? Someone set a Chinese bowl right into the wall.'], [1, 'On the east side, yes. Green and white, like the sea in shallow water.'], [0, 'Old Hassan says he knows where it came from. He never stops talking about giant ships.']] },
    { id: 'pt_kamal', a: 'pc_mkt_a', b: 'pc_mkt_b', when: { all: [{ not: { artifact: 'art_kamal' } }, { quest: 'po_wind', is: 'done' }] },
      lines: [[0, 'Abdullah the navigator is in a black mood. He lost his star board.'], [1, 'His kamal? The last time he had it he was counting cotton in the warehouse.'], [0, 'Then it is behind the bales somewhere. Nobody ever moves those bales.']] },
  ],
  washing: [[220, 330, 60], [470, 320, 50]],
  spots: [
    { id: 'po_stall_goods', kind: 'look', x: 345, y: 370, label: 'Look over the stall',
      text: 'Blue-and-white bowls from China, strings of glass beads from India, and bolts of cotton cloth. Archaeologists have found all three at Kilwa.' },
    { id: 'po_mosque_wall', kind: 'read', x: 1640, y: 320, label: 'Look at the mosque wall',
      text: 'The walls are built of coral stone cut from the reef and set in lime mortar, the same way the Great Mosque at Kilwa was built.' },
    { id: 'po_palm_shade', kind: 'sit', x: 400, y: 560, label: 'Sit in the shade of the palm',
      text: 'You sit and rest in the shade, listening to the water.' },
  ],
  services: [
    { kind: 'bed', x: 700, y: 400, label: 'Rent a room in a lodging house', cost: 8, rest: 1 },
    { kind: 'bed', x: 1650, y: 570, label: 'Sleep on the beach under the stars (free)', cost: 0, rest: 0.6 },
    { kind: 'food', x: 820, y: 460, label: 'Buy rice and grilled fish', cost: 2, health: 30 },
    { kind: 'travel', x: 1020, y: 620, label: "Book passage with a ship's captain (fast travel)", cost: 5 },
    { kind: 'tailor', x: 380, y: 440, label: 'Visit the tailor', cost: 0 },
    { kind: 'sell', x: 900, y: 560, label: 'Sell goods to a merchant', cost: 0 },
    { kind: 'boat', x: 470, y: 616, label: 'Hire a small boat and sail along the coast', cost: 3 },
  ],
  sail: {
    start: [440, 684],
    island: [530, 716, 170, 52],
    fisher: { id: 'pc_reef_fisher', role: 'fisherman on the sandbar', look: L('#6a3e26', '#8a7a5a', '#e9e1c8', 'kufi', '#e9e1c8', 'rope'), path: [[650, 748]],
      chat: [{ lines: ['Few people come out here. At low tide the whole bar is dry, and the fish wait in the pools.', 'Look back at the harbor from here: you can count the ships waiting for the wind.'] }] },
    find: { id: 'cowrie', label: 'a cowrie shell', x: 572, y: 752, icon: 'beads', title: 'A cowrie shell',
      text: 'A small, glossy shell, washed up on the sandbar. Shells like this, mostly gathered in the Maldives, were used as money in many lands around the Indian Ocean.',
      effects: [{ codex: 'cowrie' }, { xp: 15, why: 'Found a cowrie shell on the sandbar' }] },
  },
  goods: [{ id: 'po_boriti', good: 'boriti', x: 1530, y: 640 }, { id: 'po_coconuts', good: 'coconuts', x: 300, y: 480 }],
  critters: [{ kind: 'gull', x: 500, y: 600, n: 4 }, { kind: 'gull', x: 1100, y: 610, n: 3 }, { kind: 'cat', x: 1110, y: 640 }, { kind: 'goat', x: 150, y: 300, n: 2 },
    { kind: 'chicken', x: 300, y: 480, n: 3 }, { kind: 'crab', x: 1700, y: 590, n: 3 }, { kind: 'dog', x: 760, y: 420 }],
  fireflies: [[150, 330], [1650, 360]],
  sounds: [{ kind: 'waves', vol: 0.7 }, { kind: 'gulls', x: 800, y: 620, r: 600, vol: 0.5 }, { kind: 'rigging', x: 900, y: 760, r: 420, vol: 0.5 }, { kind: 'street', x: 600, y: 420, r: 400, vol: 0.4 }],
};
