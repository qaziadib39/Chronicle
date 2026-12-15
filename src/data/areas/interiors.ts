// Interiors: small rooms entered through doors in the outdoor areas. All NPCs are fictional.
import type { Area, PropSpec, Rect } from '../types';

const P = (t: string, x: number, y: number): PropSpec => ({ t, x, y });
/** Walls around a room, leaving a door gap in the bottom wall centred on `door`. */
const room = (w: number, h: number, door: number): Rect[] => [
  [0, 0, w, 96], [0, 0, 24, h], [w - 24, 0, 24, h], [0, h - 24, door - 40, 24], [door + 40, h - 24, w - door - 40, 24],
];

export const caravanserai: Area = {
  id: 'caravanserai', parent: 'crossroads', interior: true, name: 'Caravanserai courtyard',
  blurb: 'A walled inn for caravans. Merchants from China to Genoa sleep, trade and argue here.',
  w: 640, h: 480, ground: 'floor_stone', seed: 11, spawn: [320, 410],
  grade: '#ffe6c4', mote: 0xffe9a8,
  paths: [[260, 96, 120, 360, 'rug']], walls: room(640, 480, 320),
  props: [P('bales', 80, 160), P('bales', 120, 168), P('jars', 560, 160), P('jars', 590, 172), P('chest', 70, 400), P('low_table', 200, 260), P('cushion', 170, 280),
    P('cushion', 230, 284), P('crates', 520, 400), P('sacks', 556, 404), P('brazier', 440, 260), P('camel_b', 560, 300)],
  exits: [{ id: 'cv_out', label: 'the crossroads', x: 320, y: 456, to: 'crossroads', spawn: [1560, 352], kind: 'door' }],
  npcs: [
    { id: 'liwen', name: 'Li Wen', role: 'Chinese physician', fictional: true, x: 200, y: 220,
      look: { skin: '#e6c39a', hair: '#1d1420', robe: '#3a6a5a', trim: '#e8c46a', hat: 'cap', hatColor: '#1d1420', beard: true, held: 'basket' },
      dialogue: [
        { when: { all: [{ quest: 'cr_paper', is: 'active' }, { not: { flag: 'liwen_paper' } }] },
          lines: ['Paper money? In China it is old. The Song used it, and the Yuan print notes that people use every day. Here, keep this one.',
            'People accept them because the state has issued notes for generations and takes them back as taxes. Even so, when the government prints too many, prices rise; a new issue came out a few years ago because of that.',
            'Here in Persia, merchants have never trusted paper. A decree cannot create trust overnight.'],
          effects: [{ flag: 'liwen_paper' }, { artifact: 'art_chao' }] },
        { when: { flag: 'talked_liwen' }, lines: ['Scholars at the khan\'s court ask me to explain Chinese medicine so it can be written down in Persian. Knowledge travels with the caravans as surely as silk.'] },
        { lines: ['Greetings. I came west with a Mongol prince\'s household, to treat the sick. Now I treat merchants with fevers.', 'The khans move doctors, astronomers and craftsmen across their empire, from China to Persia and back.'] },
      ] },
    { id: 'benedetto', name: 'Benedetto', role: 'Genoese merchant', fictional: true, x: 470, y: 330,
      look: { skin: '#e8bf9a', hair: '#6b4a2a', robe: '#8a2a2a', trim: '#e8c46a', hat: 'cap', hatColor: '#3a1d1d', beard: true, held: 'scroll' },
      dialogue: [
        { when: { quest: 'cr_goods', is: 'done' }, lines: ['Genoa sends ships to the Black Sea; from there our merchants come overland to Tabriz. Everything you saw here will be sold in Italy at three times the price.'] },
        { when: { all: [{ flag: 'goods_celadon' }, { flag: 'goods_brocade' }, { flag: 'goods_pepper' }, { quest: 'cr_goods', is: 'active' }] },
          lines: ['So, where did my three treasures come from?'],
          choices: [
            { text: 'Celadon from China, cloth of gold from Persian or Central Asian workshops, pepper from India.', good: true,
              reply: ['Bravo! Three regions, one courtyard. The Mongol peace lets all of it meet here.'],
              effects: [{ flag: 'goods_done' }, { flag: 'quiz_goods' }, { artifact: 'art_nasij' }] },
            { text: 'All three were made right here in Tabriz.', good: false,
              reply: ['Tabriz sells them, it does not make them all! The green bowl is Chinese, the gold cloth from Persian and Central Asian looms, the pepper from India. Take a scrap of the cloth to remember.'],
              effects: [{ flag: 'goods_done' }, { artifact: 'art_nasij' }] },
          ] },
        { when: { flag: 'talked_benedetto' }, lines: ['Look at the green bowl, the gold cloth and the pepper sack, here in the courtyard. Then tell me where each comes from.'] },
        { lines: ['Buongiorno! Benedetto, of Genoa. We Genoese trade at Tabriz now, the best market between China and the sea.', 'I have three treasures here. If you can tell me where each comes from, I will give you a gift.'] },
      ] },
  ],
  objects: [],
  finds: [
    { id: 'f_celadon', label: 'a green-glazed bowl', x: 300, y: 160, icon: 'bowl', title: 'Celadon bowl', text: 'A heavy bowl with a sea-green glaze, packed in straw. Bowls like this came from kilns in southern China.', effects: [{ flag: 'goods_celadon' }, { codex: 'porcelain' }] },
    { id: 'f_brocade', label: 'a bolt of shining cloth', x: 110, y: 200, icon: 'cloth', title: 'Cloth of gold', text: 'Silk woven with gold thread, in a pattern of paired griffins. The Mongols prize it above all other cloth.', effects: [{ flag: 'goods_brocade' }, { codex: 'cloth_of_gold' }] },
    { id: 'f_pepper', label: 'a sack of pepper', x: 520, y: 430, icon: 'herb', title: 'Pepper', text: 'Black peppercorns from the Malabar coast of India, carried by sea to the Persian Gulf and then overland.', effects: [{ flag: 'goods_pepper' }] },
  ],
};

export const khanqah: Area = {
  id: 'khanqah', parent: 'crossroads', interior: true, name: 'Hidden Sufi lodge',
  blurb: 'A Sufi lodge (khanqah) where travelers of any faith can rest, eat and listen.',
  w: 480, h: 400, ground: 'carpet', seed: 12, spawn: [240, 330],
  grade: '#ffe0c0', mote: 0xffe9a8,
  paths: [[200, 96, 80, 280, 'rug']], walls: room(480, 400, 240),
  props: [P('cushion', 120, 200), P('cushion', 160, 200), P('cushion', 320, 200), P('cushion', 360, 200), P('lantern', 60, 150), P('lantern', 420, 150), P('chest', 400, 330), P('brazier', 240, 150)],
  exits: [{ id: 'kh_out', label: 'the crossroads', x: 240, y: 376, to: 'crossroads', spawn: [150, 240], kind: 'door' }],
  npcs: [
    { id: 'nur', name: 'Sheikh Nur', role: 'Head of the Sufi lodge', fictional: true, x: 240, y: 200,
      look: { skin: '#b07850', hair: '#e8e8e8', robe: '#4a6a4a', trim: '#e8c46a', hat: 'turban', hatColor: '#2f6f4a', beard: true, held: 'book' },
      dialogue: [
        { when: { flag: 'talked_nur' }, lines: ['Take the prayer beads by the cushion, if you have not. Count God\'s names on them, or simply remember this place.'] },
        { lines: ['You found us. Few do, though our door is always open.', 'Merchants, soldiers, even Mongol nobles have sat on these cushions. Many have asked about Islam here, and some have embraced it.', 'Mongol rulers have favored many faiths. One day a khan may choose ours, and then everything in Persia will change.'] },
      ] },
  ],
  objects: [],
  finds: [
    { id: 'f_tasbih', label: 'prayer beads on a cushion', x: 320, y: 230, icon: 'beads', title: 'Prayer beads', text: 'A string of polished wooden beads, used to count repeated prayers in dhikr, the remembrance of God.', effects: [{ artifact: 'art_tasbih' }] },
  ],
};

export const warehouse: Area = {
  id: 'warehouse', parent: 'port', interior: true, name: 'Warehouse (godown)',
  blurb: 'Goods wait here for months until the monsoon turns and ships can sail.',
  w: 640, h: 480, ground: 'floor_wood', seed: 13, spawn: [320, 410],
  grade: '#d8f0f2', mote: 0xfff3c4,
  paths: [], walls: room(640, 480, 320),
  props: [P('bales', 80, 160), P('bales', 120, 162), P('bales', 160, 164), P('bales', 90, 210), P('bales', 140, 214), P('jars', 480, 160), P('jars', 520, 162), P('jars', 560, 164),
    P('shelf', 340, 140), P('crates', 470, 330), P('crates', 500, 334), P('sacks', 560, 330), P('chest', 80, 400), P('sacks', 560, 410)],
  exits: [{ id: 'wh_out', label: 'the harbor', x: 320, y: 456, to: 'port', spawn: [1480, 604], kind: 'door' }],
  npcs: [
    { id: 'fatuma', name: 'Fatuma', role: 'Warehouse keeper', fictional: true, x: 300, y: 260,
      look: { skin: '#6b4026', hair: '#1d1420', robe: '#2a8a9a', trim: '#f5d76e', hat: 'headwrap', hatColor: '#c43d3d', held: 'book' },
      dialogue: [
        { when: { flag: 'talked_fatuma' }, lines: ['Cotton from Gujarat, porcelain from China, gold and ivory from the interior. All of it waits here for the right wind.'] },
        { lines: ['Devji sent you? Then come in. I keep goods for merchants who must wait months for the monsoon.', 'A merchant who waits needs a place to store his goods, a broker who speaks Swahili, and credit. That is how a harbor town grows rich.'] },
      ] },
  ],
  objects: [],
  finds: [
    { id: 'f_coir', label: 'coils of coir rope', x: 560, y: 360, icon: 'rope', title: 'Coir rope', text: 'Coils of rope twisted from coconut husk fibre, strong and resistant to seawater.', effects: [{ flag: 'got_coir' }, { artifact: 'art_coir' }], visible: { quest: 'po_sewn', is: 'active' } },
    { id: 'f_beads', label: 'a string of orange beads', x: 520, y: 200, icon: 'beads', title: 'Carnelian beads', text: 'Polished carnelian beads from Cambay in Gujarat, strung for sale. They will be traded inland for gold.', effects: [{ artifact: 'art_beads' }, { xp: 10, why: 'Found an artifact' }] },
    { id: 'f_kamal', label: 'a small board on a string', x: 60, y: 186, icon: 'sparkle', hidden: true, title: 'Behind the cotton bales', text: 'Wedged behind the cotton bales: a small wooden board on a knotted string. A navigator\'s kamal.', effects: [{ artifact: 'art_kamal' }, { startQuest: 'po_kamal' }] },
  ],
};

export const divan: Area = {
  id: 'divan', parent: 'bazaar', interior: true, name: 'Palace courts (Divan)',
  blurb: 'Clerks, judges and petitioners in the outer courts of the palace, where the empire is administered.',
  w: 720, h: 480, ground: 'floor_tile', seed: 14, spawn: [360, 410],
  grade: '#ffd9d0', mote: 0xffd9a0,
  paths: [[300, 96, 120, 360, 'rug']], walls: room(720, 480, 360),
  props: [P('shelf', 120, 140), P('shelf', 200, 140), P('low_table', 160, 250), P('cushion', 130, 270), P('cushion', 190, 270), P('shelf', 560, 140),
    P('low_table', 560, 250), P('cushion', 530, 272), P('cushion', 590, 272), P('brazier', 360, 170), P('chest', 660, 400), P('jars', 60, 400)],
  exits: [{ id: 'dv_out', label: 'the bazaar', x: 360, y: 456, to: 'bazaar', spawn: [1652, 352], kind: 'door' }],
  npcs: [
    { id: 'ali', name: 'Ali Efendi', role: 'Clerk of the tax registers', fictional: true, x: 160, y: 220,
      look: { skin: '#c9935f', hair: '#3a2418', robe: '#2a4a6a', trim: '#e8c46a', hat: 'kavuk', hatColor: '#f3e9cf', beard: true, held: 'reedpen' },
      dialogue: [
        { when: { all: [{ quest: 'ba_coin', is: 'active' }, { flag: 'saw_register' }, { not: { flag: 'ali_register' } }] },
          lines: ['You saw the registers: every village, its households, its fields, and what it owes. Some revenue goes to the treasury, some to timar holders who serve as cavalry.',
            'The war with the shah cost more than the registers bring in. So the treasury struck more coins from the same silver. That is why the janissaries\' pay buys less.'],
          effects: [{ flag: 'ali_register' }] },
        { when: { flag: 'talked_ali' }, lines: ['The registers are on the shelf behind me. Read, but do not smudge the ink.'] },
        { lines: ['I keep the tahrir registers. The sultan cannot tax what he has not counted.', 'If you have business here, be quick: petitioners have waited since dawn.'] },
      ] },
    { id: 'kadi', name: 'Kadi Mehmed Efendi', role: 'Judge (kadi)', fictional: true, x: 560, y: 220,
      look: { skin: '#c08a5a', hair: '#e8e8e8', robe: '#3a2a4a', trim: '#e8c46a', hat: 'turban', hatColor: '#f3e9cf', beard: true, held: 'book' },
      dialogue: [
        { when: { quest: 'ba_law', is: 'done' }, lines: ['Sharia for what God commands, kanun for what the sultan decrees, and community courts for those of other faiths. Many laws, one empire.'] },
        { when: { all: [{ flag: 'found_kanun' }, { flag: 'rafael_court' }, { quest: 'ba_law', is: 'active' }] },
          lines: ['You found the law code and heard the physician. Two Jewish merchants dispute a debt. Whose court should judge it?'],
          choices: [
            { text: 'Their own community court may judge it, but either merchant may bring it to the kadi instead.', good: true,
              reply: ['Correct. Non-Muslim communities ran their own courts, and many of their members still came to mine when it suited them.'],
              effects: [{ flag: 'law_done' }, { flag: 'quiz_law' }] },
            { text: 'Only the sultan himself can judge a debt.', good: false,
              reply: ['The sultan does not hear every quarrel over money! Their community court can judge it, or either may come to me.'],
              effects: [{ flag: 'law_done' }] },
          ] },
        { when: { flag: 'talked_kadi' }, lines: ['A copy of the sultan\'s law code is on the shelf to my right. And the physician waiting by the door has a petition.'] },
        { lines: ['I am a kadi. I judge by sharia, the law of God, and I apply the kanun, the laws the sultans have issued on taxes, land and order.', 'If you want to understand how this empire governs so many peoples, help me with today\'s cases.'] },
      ] },
    { id: 'rafael', name: 'Rafael', role: 'Sephardic physician', fictional: true, x: 470, y: 380,
      look: { skin: '#e0b88a', hair: '#2b1a12', robe: '#2a2a3a', trim: '#c9b27c', hat: 'cap', hatColor: '#c43d3d', beard: true, held: 'staff' },
      dialogue: [
        { when: { all: [{ quest: 'ba_law', is: 'active' }, { not: { flag: 'rafael_court' } }] },
          lines: ['My petition? Two merchants of our community dispute a debt. Our own court can judge them; we keep our own courts and schools, and pay the special tax.', 'But one of them wants to bring it to the kadi. Can he? Ask the judge.'],
          effects: [{ flag: 'rafael_court' }, { codex: 'sephardic' }] },
        { lines: ['My grandparents came from Spain when the kings there expelled the Jews. The sultan took them in.', 'Now I treat patients in Istanbul. Some even at the palace.'] },
      ] },
  ],
  objects: [],
  finds: [
    { id: 'f_register', label: 'the tax registers', x: 160, y: 162, icon: 'book', title: 'A tax register (tahrir defter)', text: 'Page after page: villages, households, fields, and the taxes each owes, some assigned to the treasury and some to timar holders.', effects: [{ flag: 'saw_register' }, { codex: 'timar' }] },
    { id: 'f_ferman', label: 'a decree with a gold monogram', x: 300, y: 300, icon: 'seal', title: 'An imperial decree', text: "An order headed by the sultan's tughra in gold and blue. Copies go to every province.", effects: [{ artifact: 'art_tughra' }] },
    { id: 'f_kanun', label: 'a copy of the law code', x: 600, y: 162, icon: 'book', title: 'A law code (kanunname)', text: 'A volume of the sultan\'s laws on land, taxes and crimes, applied alongside sharia.', effects: [{ flag: 'found_kanun' }, { codex: 'kanun' }], visible: { quest: 'ba_law', is: 'active' } },
  ],
};
