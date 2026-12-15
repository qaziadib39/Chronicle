// Life at the Silk Road crossroads near Tabriz, 1294. Everyone here is fictional.
import type { Life } from './common';
import { L, DAY } from './common';

export const crossroadsLife: Life = {
  arrival: 'Near Tabriz, 1294. Caravans from China, Persia and the Mediterranean meet at this crossroads, and the khan\'s officers have posted a new order about money.',
  schedules: {
    // Layla sleeps and trades at the caravanserai in the evening; always reachable through its open door.
    merchant: { evening: { area: 'caravanserai', x: 430, y: 240 }, night: { area: 'caravanserai', x: 430, y: 240 } },
    batu: { morning: { x: 1408, y: 450 } }, // meets the dawn riders at the road
    sengge: { morning: { x: 150, y: 220 } }, // prays by the old oaks in the morning (a clue)
    yohannan: { evening: { x: 1580, y: 690 } }, // evening prayer at the chapel door
    davud: { night: { x: 960, y: 640 } }, // closes his stall
  },
  crowd: [
    { id: 'cr_changer', role: 'money changer (sarraf)', chat: [{ lines: ['Venetian ducats, Yuan paper notes, old dirhams: I weigh them all and give you silver dirhams of the khan. The rate is rough, mind; every coin holds a different amount of silver.'] }], look: L('#c9935f', '#3a4a2a', '#e8c46a', 'turban', '#efe6d2', 'purse', true), path: [[1150, 628]], when: DAY },
    { id: 'cr_porter', role: 'porter carrying bales', chat: [{ lines: ['My back says it is time to rest. The bales say otherwise.'] }, { lines: ['Bread with cheese and a few onions. That is my midday meal, every day.'] }], look: L('#b07850', '#7a5a3a', '#c9b27c', 'cap', '#d9cfb0', 'basket'), path: [[120, 410], [540, 410]], when: DAY },
    { id: 'cr_camel', role: 'camel in a caravan', look: L('#000', '#000', '#000'), camel: true, train: 2, path: [[40, 410], [470, 410], [540, 500], [1000, 500], [1060, 410], [1300, 410], [1060, 410], [1000, 500], [540, 500], [470, 410]], speed: 20, pause: 3, when: DAY },
    { id: 'cr_driver', role: 'camel driver', chat: [{ lines: ['A camel will carry a heavy load for weeks, if you let it drink when it wants.', 'Mine is grumpy today. So am I.'] }], look: L('#c9935f', '#6b4426', '#c43d3d', 'turban', '#e9e1c8', 'staff', true), path: [[80, 410], [470, 410], [540, 500], [1000, 500], [1060, 410], [1300, 410], [1060, 410], [1000, 500], [540, 500], [470, 410]], speed: 20, pause: 3, when: DAY },
    { id: 'cr_child', role: 'child running errands', chat: [{ lines: ['My uncle sells felt. I carry his messages. I am faster than any rider!'] }], look: L('#d6a878', '#3f7aa8', '#f3e9cf', 'cap', '#c43d3d'), path: [[540, 350], [760, 350], [760, 480], [540, 480]], speed: 55, pause: 0.5, when: DAY },
    { id: 'cr_water', role: 'woman carrying a water jar', chat: [{ lines: ['The well is deep and the rope is long. Mind you do not drink from the trough; that is for the animals.'] }], look: L('#c58b5b', '#5a2a6a', '#e8c46a', 'headwrap', '#d9cfb0', 'basket'), path: [[690, 470], [690, 560], [560, 560]], speed: 22, when: { time: ['morning', 'evening'] } },
    { id: 'cr_rider', role: 'Mongol rider leading his horse', chat: [{ lines: ['My horse needs new shoes before the next post. The smith takes his time.'] }], look: L('#d0a070', '#2a4a7a', '#e8c46a', 'mongol', '#1d3b66', 'staff'), path: [[1408, 470], [1408, 770]], speed: 26, when: DAY },
    { id: 'cr_pilgrim', role: 'traveler with a staff', chat: [{ lines: ['I am walking home after a long journey. My feet know every stone of this road.'] }], look: L('#b9835a', '#8a7a5a', '#c9b27c', 'hood', undefined, 'staff', true), path: [[1180, 400], [1680, 400]], speed: 24, when: DAY },
    { id: 'cr_uyghur', role: 'Uyghur merchant', chat: [{ lines: ['Paper, ink, a good brush. A merchant who cannot write his accounts is a merchant who gets cheated.'] }], look: L('#d6a878', '#3a6a5a', '#e8c46a', 'cap', '#2a4a3a', 'scroll'), path: [[1490, 340], [1640, 340]], speed: 20 },
    { id: 'cr_trader_a', role: 'trader resting', chat: [{ lines: ['Prices go up when the roads are unsafe and down when they are quiet. This year, they are quiet.'] }], look: L('#b07850', '#a83a2e', '#f3e9cf', 'turban', '#f3e9cf', undefined, true), path: [[470, 524]], when: DAY },
    { id: 'cr_trader_b', role: 'trader resting', look: L('#c9935f', '#2f5aa8', '#e8c46a', 'cap', '#3a2418'), path: [[502, 528]], when: DAY },
    { id: 'cr_pilgrim_a', role: 'pilgrim', look: L('#c08a5a', '#6a6a4a', '#c9b27c', 'hood'), path: [[196, 468]], when: DAY },
    { id: 'cr_pilgrim_b', role: 'pilgrim', chat: [{ lines: ['We rest here tonight, then we go on with the next caravan.'] }], look: L('#d0a070', '#4a4a6a', '#c9b27c', 'turban', '#e9e1c8', 'staff', true), path: [[226, 472]], when: DAY },
    { id: 'cr_watch', role: 'night watchman with a lantern', chat: [{ lines: ['A quiet night. The cold keeps the thieves at home.'] }], torch: true, look: L('#b9835a', '#3a3a4a', '#c9a24d', 'cap', '#2a2a3a', 'staff', true), path: [[300, 406], [600, 406], [600, 380], [1100, 380]], speed: 18, pause: 4, when: { time: 'night' } },
  ],
  barks: [
    { id: 'cb_layla', by: 'merchant', lines: ['Raw silk from Gilan, by the Caspian! Feel the weight of it.', 'Tolls at three posts, and still cheaper than the sea road.'] },
    { id: 'cb_davud', by: 'davud', lines: ['Silver weighed honestly!', 'Coin from Cairo to Samarkand, all welcome here.'], when: { not: { quest: 'cr_paper', is: 'done' } } },
    { id: 'cb_davud2', by: 'davud', lines: ['The khan\'s paper is gone. Silver again, thank God.'], when: { quest: 'cr_paper', is: 'done' } },
    { id: 'cb_porter', by: 'cr_porter', lines: ['Mind your back!', 'Three more loads before noon.'] },
    { id: 'cb_porter2', by: 'cr_porter', lines: ['They say the whole bazaar of Tabriz shut its doors rather than take the khan\'s paper.'], when: { quest: 'cr_paper', is: 'done' } },
    { id: 'cb_driver', by: 'cr_driver', lines: ['Hut, hut! Keep moving.', 'Two months on the road from Samarkand, and the camels still complain.'] },
    { id: 'cb_child', by: 'cr_child', lines: ['The Genoese gave me a copper for carrying his bag!', 'Race you to the well!'] },
    { id: 'cb_batu', by: 'batu', lines: ['Fresh horses only for riders with a paiza!', 'A rider came in from the east at dawn. News travels fast on the yam.'] },
    { id: 'cb_temur', by: 'temur', lines: ['Every bale counted, every household counted.'] },
    { id: 'cb_watch', by: 'cr_watch', lines: ['Keep to the lantern light, traveler.', 'All quiet at the crossroads.'] },
    { id: 'cb_uyghur', by: 'cr_uyghur', lines: ['Paper, ink and brushes from Turfan!'] },
  ],
  talks: [
    { id: 'ct_paper', a: 'cr_trader_a', b: 'cr_trader_b', when: { not: { quest: 'cr_paper', is: 'done' } },
      lines: [[0, 'Did you hear? The khan wants us to take paper instead of silver.'], [1, 'Paper! In China, maybe. Here a piece of paper is worth what a fool will give for it.'], [0, 'Davud the money changer is asking everyone what to do. Better ask him.']] },
    { id: 'ct_oak', a: 'cr_pilgrim_a', b: 'cr_pilgrim_b', when: { not: { artifact: 'art_sutra' } },
      lines: [[0, 'That Buddhist monk prays by the old oaks every morning, up in the north-west corner.'], [1, 'I saw him kneel at the roots of the oldest one, as if he were hiding something.'], [0, 'Leave him be. These are uneasy times for his people.']] },
  ],
  spots: [
    { id: 'cr_well', kind: 'drink', x: 640, y: 440, label: 'Drink from the well',
      text: 'You draw a bucket of cold water. Caravans could only cross dry country from one well to the next, so towns, rulers and religious foundations paid to dig and keep them.' },
    { id: 'cr_stall_spice', kind: 'look', x: 430, y: 368, label: 'Look over the stall',
      text: 'Pepper, dried apricots, raisins and saffron, sold by weight on a hanging scale. Small, valuable goods like these were worth carrying a long way.' },
    { id: 'cr_oak_shade', kind: 'sit', x: 146, y: 520, label: 'Sit in the shade of the oak',
      text: 'You sit and rest in the shade for a while.' },
  ],
  services: [
    { kind: 'food', x: 560, y: 330, label: 'Buy bread and stew', cost: 2, health: 30 },
    { kind: 'travel', x: 1260, y: 640, label: 'Join a caravan (fast travel)', cost: 5 },
    { kind: 'tailor', x: 680, y: 330, label: 'Visit the tailor', cost: 0 },
    { kind: 'sell', x: 800, y: 330, label: 'Sell goods to a merchant', cost: 0 },
    { kind: 'change', x: 1080, y: 616, label: 'Change foreign coins at the changer\'s table', cost: 0, table: true },
  ],
  goods: [{ id: 'cr_cotton', good: 'cotton', x: 1180, y: 620 }, { id: 'cr_apricots', good: 'apricots', x: 360, y: 470 }, { id: 'cr_asper', good: 'asper_trebizond', x: 1340, y: 700 }],
  critters: [{ kind: 'bird', x: 560, y: 250, n: 5 }, { kind: 'bird', x: 1300, y: 520, n: 4 }, { kind: 'goat', x: 330, y: 620, n: 2 }, { kind: 'goat', x: 1300, y: 720, n: 2 },
    { kind: 'horse', x: 1440, y: 640 }, { kind: 'donkey', x: 300, y: 440 }, { kind: 'sheep', x: 420, y: 650, n: 3 }, { kind: 'chicken', x: 800, y: 520, n: 3 }, { kind: 'dog', x: 640, y: 470 }],
  sounds: [{ kind: 'wind', vol: 0.5 }, { kind: 'bells', vol: 0.5 }, { kind: 'street', x: 640, y: 400, r: 380, vol: 0.5 }, { kind: 'horses', x: 1260, y: 690, r: 280 }],
};
