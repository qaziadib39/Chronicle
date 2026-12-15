// Istanbul, c. 1590, under Sultan Murad III. Dated c. 1590 (not 1550) so that Akbar's court
// chronicle and the Mughal envoy fit the period: Akbar reigned from 1556. All NPCs are fictional.
import type { Area, PropSpec } from '../types';

const P = (t: string, x: number, y: number): PropSpec => ({ t, x, y });

export const bazaar: Area = {
  id: 'bazaar', name: 'Imperial Bazaar, Istanbul (c. 1590)',
  blurb: 'Istanbul under Sultan Murad III. The war with Safavid Iran has just ended, prices are rising, and envoys from as far as Mughal India visit the court.',
  w: 1760, h: 800, ground: 'cobble', seed: 3, spawn: [90, 390],
  grade: '#ffd9d0', mote: 0xffd9a0,
  // v0.12 layout (vault: 02 Design, "Place Layouts (v0.12)"): a dense stone city. A covered main bazaar
  // street runs east-west between solid blocks of buildings cut by narrow alleys; it opens into a small
  // fountain square. Shops face the quay on the Golden Horn; the mosque and palace gate stand in their own
  // paved precinct to the east. Stone paving everywhere.
  paths: [[0, 336, 1340, 104, 'cobble'], [528, 200, 224, 400, 'cobble'], [0, 596, 1340, 108, 'plank'], [1240, 96, 520, 608, 'cobble']],
  walls: [
    // North blocks, cut by alleys at x 240-288 and 960-1004.
    [0, 0, 240, 328], [288, 0, 240, 328], [528, 0, 224, 196], [752, 0, 208, 328], [1004, 0, 236, 328],
    // South blocks between the main street and the quay, cut by alleys at x 344-396 and 1052-1104.
    [0, 444, 344, 150], [396, 444, 132, 150], [752, 444, 300, 150], [1104, 444, 136, 150],
  ],
  water: [[0, 704, 1760, 96]],
  props: [
    // The covered street: vault bays side by side, broken by the fountain square.
    ...[0, 64, 128, 192, 256, 320, 384, 448, 768, 832, 896, 960, 1024, 1088, 1152, 1216].map((x) => P('vault', x + 32, 444)),
    // House fronts along the blocks: domes and timber, a minaret over each quarter.
    P('house_dome', 120, 328), P('house_dome', 376, 328), P('house_dome', 860, 328), P('minaret', 200, 180), P('minaret', 1090, 180),
    // v0.13: one house on the north side of the fountain square (two were pushed together).
    P('house_dome', 640, 196),
    P('house_mud', 160, 594), P('house_dome', 1180, 594),
    // The fountain square.
    P('fountain', 640, 420), P('lantern', 548, 460), P('lantern', 732, 460), P('banner_red', 548, 236), P('plane_tree', 1330, 300),
    // Stalls in the covered street.
    P('stall_red', 500, 360), P('stall_blue', 900, 436), P('stall_green', 1260, 360),
    // The quay: cargo, boats, a cannon foundry yard by the barracks.
    P('barrel', 560, 640), P('barrel', 584, 642), P('crates', 720, 680), P('sacks', 1140, 648), P('dhow', 600, 790), P('dhow', 1450, 790),
    P('cannon', 1560, 560), P('cannon', 1630, 572),
    // The east precinct: the great mosque, the palace gate, the janissary barracks, a tiled kiosk in a garden.
    P('mosque_big', 1488, 190), P('kiosk', 1286, 150), P('plane_tree', 1720, 180), P('plane_tree', 1380, 530),
    P('palace_gate', 1652, 300), P('barracks', 1420, 640), P('rack', 1530, 640),
    P('cypress', 1270, 300), P('cypress', 1730, 470), P('cypress', 1740, 640), P('cypress', 1360, 420), P('cypress', 1530, 330),
    P('flowers', 1300, 470), P('flowers', 1300, 520), P('flowers', 1700, 520), P('bush_l', 1720, 560),
    P('lantern', 1600, 460), P('banner_red', 1560, 330),
  ],
  exits: [
    { id: 'ba_to_po', label: 'the sea road back to the port', x: 40, y: 400, to: 'port', spawn: [1660, 400], kind: 'sea' },
    { id: 'ba_divan', label: 'the palace gate (the Divan courts)', x: 1652, y: 318, to: 'divan', spawn: [360, 410], kind: 'door',
      requires: { objective: 'yakub', of: 'ba_coin' }, locked: 'The gatekeepers turn you away. Someone with business at the palace would have to vouch for you; the janissary Ahmed by the barracks has a grievance to take there.' },
  ],
  npcs: [
    { id: 'emre', name: 'Emre', role: 'Spice seller', fictional: true, x: 200, y: 410, talkFlag: 'talked_emre', wander: 16,
      look: { skin: '#c08a5a', hair: '#2b1a12', robe: '#a83a2e', trim: '#e8c46a', hat: 'cap', hatColor: '#b3302e', held: 'basket' },
      dialogue: [
        { when: { flag: 'talked_emre' }, lines: ["A registry entry, an ambassador's letter on the army, and a Mughal court history are all about town.", 'Prices go up every month. Ask the money changer Yakub why, if you dare.', 'And that Mughal envoy keeps staring into the fountain. Lost something, I think.'] },
        { lines: ['Welcome to the Imperial Bazaar! Gunpowder, bureaucrats, and spice: this city has all three.', "A registry entry, an ambassador's letter on the army, and a Mughal court history are all about town.", 'Study them. Rahim, the Mughal envoy, wants to test whether you can compare empires.'] },
      ] },
    { id: 'marco', name: 'Marco', role: 'Venetian envoy', fictional: true, x: 880, y: 412,
      look: { skin: '#e8bf9a', hair: '#6b4a2a', robe: '#2e5a8a', trim: '#e8c46a', hat: 'cap', hatColor: '#1d3b66', held: 'scroll' },
      offers: { challengeId: 'c7', ready: { seen: 'army' } },
      dialogue: [
        { when: { all: [{ seen: 'army' }, { not: { passed: 'c7' } }] }, lines: ['You read my report. Remember, I write to the Senate in Venice, and Venice fears this sultan.', 'Let us see how carefully you read it. Four questions.'] },
        { when: { seen: 'army' }, lines: ['You read my report. Remember, I write to the Senate in Venice, and Venice fears this sultan.', 'A source can be honest and still be shaped by its purpose.'] },
        { lines: ["I write home about the sultan's army. Do read my report, but remember who I am writing to.", 'Every source has a point of view, even honest ones.'] },
      ] },
    { id: 'rahim', name: 'Rahim', role: 'Mughal envoy (fictional visitor from Akbar\'s court)', fictional: true, x: 1170, y: 410,
      look: { skin: '#b57b4e', hair: '#1d1420', robe: '#1f7a6a', trim: '#e8c46a', hat: 'turban', hatColor: '#f0d78a', beard: true },
      offers: { challengeId: 'c5', ready: { seenAll: ['millet', 'army', 'mughal'] } },
      dialogue: [
        { when: { all: [{ artifact: 'art_mohur' }, { not: { flag: 'rahim_mohur' } }] },
          lines: ['My mohur! I dropped it at the fountain for luck. See the Persian words? Every coin carries the emperor\'s name to every market in Hindustan.', 'Keep it. A coin is a small way an emperor shows he rules.'],
          effects: [{ flag: 'rahim_mohur' }] },
        { when: { all: [{ quest: 'ba_silk', is: 'active' }, { not: { flag: 'rahim_safavid' } }] },
          lines: ['The Safavids? Our emperors have sometimes been friends of the shah, sometimes rivals over Kandahar. They are Shi\'a; the Ottomans are Sunni; we Mughals rule a land where most people are Hindu.', 'Each empire uses religion differently to hold power. That is worth comparing.'],
          effects: [{ flag: 'rahim_safavid' }] },
        { when: { passed: 'c5' }, lines: ['A fine comparison! You saw what our empires shared and where they parted ways.', 'Selim waits by the fountain with the Great Essay.'] },
        { when: { not: { seenAll: ['millet', 'army', 'mughal'] } }, lines: ["My emperor's court chronicle praises his tolerance. A chronicle is written to flatter, my friend.", 'Read the three sources in this bazaar ({count:millet,army,mughal}/3), then come back. I will ask you to compare my empire with the Ottomans.'] },
        { lines: ['The long essay asks you to argue from your own knowledge, not from documents.', 'Compare how the Ottomans and we Mughals held power: what was alike, what was different, and why?'] },
      ] },
    { id: 'selim', name: 'Selim', role: "Vizier's secretary", fictional: true, x: 600, y: 300,
      look: { skin: '#c58b5b', hair: '#2b1a12', robe: '#2a2a4a', trim: '#e8c46a', hat: 'kavuk', hatColor: '#efe6d2', beard: true, held: 'book' },
      offers: { challengeId: 'c4', ready: { all: [{ passed: 'c5' }, { seenAll: ['pegolotti', 'monsoon', 'kilwa', 'stele', 'millet', 'army', 'mughal'] }] } },
      dialogue: [
        { when: { passed: 'c4' }, lines: ['A fine essay! You argued with evidence, sourced it, and acknowledged complexity.', 'You have completed this chapter of Chronicle. Your journal\'s progress report can show the ending again. There is still more to discover in every place you have visited.'] },
        { when: { not: { passed: 'c5' } }, lines: ["Rahim the Mughal envoy has a comparison essay for you first. Show me you can argue without documents, then we will argue with them."] },
        { when: { not: { seenAll: ['pegolotti', 'monsoon', 'kilwa', 'stele', 'millet', 'army', 'mughal'] } },
          lines: ["The Great Essay needs all seven documents from your journey: the merchant's handbook, the Portuguese ship's log, Barbosa's account of Kilwa, the fleet inscription, the registry, Busbecq's letter, and Abu'l Fazl.", 'You hold {count:pegolotti,monsoon,kilwa,stele,millet,army,mughal}/7. Check your journal (J) and gather the rest.'] },
        { lines: ['You have all seven documents. Build a thesis, context, evidence, sourcing, and complexity: write the Great Essay. Your draft is saved as you go.'] },
      ] },
    { id: 'ahmed', name: 'Ahmed', role: 'Janissary', fictional: true, x: 1420, y: 676,
      look: { skin: '#c9935f', hair: '#2b1a12', robe: '#7a1f2a', trim: '#e8c46a', hat: 'bork', hatColor: '#f3e9cf', beard: true, held: 'spear' },
      dialogue: [
        { when: { all: [{ quest: 'ba_legit', is: 'active' }, { not: { flag: 'ahmed_devshirme' } }] },
          lines: ['How did I become a janissary? I was taken as a boy from a village in the Balkans, in the levy they call the devshirme. I was taught Turkish, raised a Muslim, trained with the musket.', 'I owe everything to the sultan, and nothing to any noble family. That is the point of us.'],
          effects: [{ flag: 'ahmed_devshirme' }, { codex: 'devshirme' }] },
        { when: { all: [{ quest: 'ba_silk', is: 'active' }, { not: { flag: 'ahmed_peace' } }] },
          lines: ['The war with the shah? Twelve years of it, ended this year. We hold Tabriz now, and the Caucasus. The treaty gives the sultan more land than any before him.', 'But wars are paid for in silver, and now the silver is thin.'],
          effects: [{ flag: 'ahmed_peace' }, { codex: 'ottoman_safavid' }] },
        { when: { quest: 'ba_coin', is: 'done' }, mood: 'worried', lines: ['The officials we blamed are gone, but prices still climb. A soldier cannot eat a decree.'] },
        { when: { all: [{ flag: 'yakub_akce' }, { flag: 'ali_register' }, { quest: 'ba_coin', is: 'active' }] },
          lines: ['You followed the coin from my pay to the tax registers. So tell me: why is my pay worth less?'],
          choices: [
            { text: 'The treasury cut the silver in each akçe to pay for the war, while prices were already rising.', good: true,
              reply: ['That is it. Thinner coins, higher prices. Some say all the silver from the New World across the ocean makes everything dearer too.', 'Last year we did not wait for answers: the janissaries rose and the sultan gave up the officials we blamed. Remember that rulers need their soldiers as much as soldiers need pay.'],
              effects: [{ choice: 'coin_advice', value: 'debasement' }, { flag: 'quiz_coin' }] },
            { text: 'The money changers are cheating soldiers.', good: false,
              reply: ['Yakub only weighs what the mint strikes. The coin itself is thin; the treasury made it so.', 'Last year we rose anyway, and the sultan gave up the officials we blamed.'],
              effects: [{ choice: 'coin_advice', value: 'changers' }] },
          ] },
        { when: { flag: 'talked_ahmed' }, lines: ['Ask Yakub the money changer about these coins; his stall is by the fountain. Then, if they let you into the Divan, look at the tax registers.'] },
        { mood: 'worried', lines: ['Look at this coin! Paid from the treasury, they say, as always. But the akçe is thinner every year and bread costs twice what it did.', 'Last year, in 1589, my brothers marched on the palace over coins like this. Find out what has happened to our silver, and I will vouch for you at the palace gate.'] },
      ] },
    { id: 'yakub', name: 'Yakub', role: 'Money changer (sarraf)', fictional: true, x: 720, y: 360,
      look: { skin: '#d0a070', hair: '#3a2418', robe: '#3a3a5a', trim: '#e8c46a', hat: 'cap', hatColor: '#2a2a3a', beard: true, held: 'scales' },
      dialogue: [
        { when: { all: [{ quest: 'ba_coin', is: 'active' }, { not: { flag: 'yakub_akce' } }] },
          lines: ['Weigh this akçe against one from Sultan Süleyman\'s time. Lighter, and greyer: less silver.', 'The treasury reduced the silver a few years ago to stretch its money for the war. Merchants noticed at once, so prices went up.', 'Keep that coin. Show it to the clerks of the Divan; I will send word that you may enter.'],
          effects: [{ flag: 'yakub_akce' }, { artifact: 'art_akce' }, { learn: 'akce_debased' }] },
        { when: { choice: 'coin_advice', is: 'debasement' }, once: 'yakub_coin_react',
          lines: ['Ahmed came by. He says you explained his thin pay to him: less silver in each coin, so higher prices. He no longer shouts at me, which I appreciate.'] },
        { when: { choice: 'coin_advice', is: 'changers' }, once: 'yakub_coin_react',
          lines: ['Ahmed came by and blamed money changers for his thin pay. He says you agreed with him.', 'We weigh coins; we do not strike them. The treasury decides how much silver goes in.'] },
        { when: { flag: 'talked_yakub' }, lines: ['Gold from Egypt, silver from Europe and the New World, Persian coin, Venetian ducats: they all pass across my table. Every coin tells you who rules where it was struck.'], effects: [{ learn: 'exchange' }] },
        { lines: ['Welcome. I am Yakub; my family came to Istanbul from Spain a century ago, when the sultan welcomed the Jews that Spain expelled.', 'I change money for merchants from three continents.'] },
      ] },
    { id: 'khachatur', name: 'Khachatur', role: 'Armenian silk merchant from Julfa', fictional: true, x: 1200, y: 420,
      look: { skin: '#d8b08a', hair: '#1d1420', robe: '#4a2a5a', trim: '#e8c46a', hat: 'cap', hatColor: '#3a1d3a', beard: true, held: 'bolt' },
      dialogue: [
        { when: { quest: 'ba_silk', is: 'done' }, lines: ['Silk crosses borders that armies cannot. That is the merchant\'s secret.'] },
        { when: { all: [{ flag: 'rahim_safavid' }, { flag: 'ahmed_peace' }, { quest: 'ba_silk', is: 'active' }] },
          lines: ['You heard the soldier and the Mughal envoy. Now you see why I trade between enemies.'],
          choices: [
            { text: 'Even rival empires need trade: Iranian silk kept flowing west through Ottoman lands.', good: true,
              reply: ['Yes. The shah needs silver, the sultan needs customs duties, and Europe wants silk. War closes roads; peace reopens them.'],
              effects: [{ flag: 'khach_done' }, { flag: 'quiz_silk' }, { artifact: 'art_silk' }] },
            { text: 'Rival empires never trade.', good: false,
              reply: ['Then how is my silk here? Rulers fight, but merchants find a way, and rulers tax them when they do.'],
              effects: [{ flag: 'khach_done' }, { artifact: 'art_silk' }] },
          ] },
        { when: { flag: 'talked_khachatur' }, lines: ['Ask the janissary about the peace, and the Mughal envoy how his emperor sees the shah.'] },
        { lines: ['Barev! I am Khachatur, from Julfa on the Aras River. I carry the shah\'s silk from Iran to Istanbul, and on to Venice.', 'For twelve years the sultan and the shah were at war. This year they made peace. Help me understand what that means for my trade.'] },
      ] },
    { id: 'huseyin', name: 'Hüseyin', role: 'Stonemason', fictional: true, x: 1620, y: 450,
      look: { skin: '#c08a5a', hair: '#cfcfcf', robe: '#6a5a4a', trim: '#c9b27c', hat: 'turban', hatColor: '#d9cfb0', beard: true, held: 'staff' },
      dialogue: [
        { when: { all: [{ flag: 'found_mark' }, { not: { flag: 'huseyin_mark' } }] },
          lines: ['You found it! My master\'s mark. Every mason cuts his sign into the stones he dresses, so the overseers can count his work and pay him.', 'Great buildings carry a famous architect\'s name. But thousands of hands built them.'],
          effects: [{ flag: 'huseyin_mark' }] },
        { when: { all: [{ flag: 'read_inscription' }, { flag: 'ahmed_devshirme' }, { artifact: 'art_tughra' }, { quest: 'ba_legit', is: 'active' }] },
          lines: ['You saw the mosque, the sultan\'s tughra, and heard the janissary. Which shows best how a sultan made his rule seem right?'],
          choices: [
            { text: 'All three together: piety in stone, authority on paper, and soldiers loyal only to him.', good: true,
              reply: ['A builder\'s answer! No single wall holds up a dome. Legitimacy rested on religion, law and force together.'],
              effects: [{ flag: 'legit_done' }, { flag: 'quiz_legit' }] },
            { text: 'Only the army. The rest is decoration.', good: false,
              reply: ['Cannon win cities; they do not make people believe a ruler has the right to rule. Why else build a mosque like that?'],
              effects: [{ flag: 'legit_done' }] },
          ] },
        { when: { flag: 'talked_huseyin' }, lines: ['Every mason cuts his mark on a stone no one will see. Look where the great mosque\'s shadow falls at evening, on its east side.'] },
        { lines: ['I worked under the great architect Sinan, God rest him; he died two years ago.', 'A mosque like this one tells everyone the sultan is a pious Muslim ruler, as a decree tells them he commands. Go and see the signs of the sultan\'s power for yourself: the mosque, a decree, a soldier.'] },
      ] },
  ],
  objects: [
    { id: 'o_millet', label: 'Registry entry', x: 330, y: 398, sourceId: 'millet', icon: 'book' },
    { id: 'o_army', label: "Busbecq on the army (real excerpt)", x: 1040, y: 398, sourceId: 'army', icon: 'scroll' },
    { id: 'o_mughal', label: "Abu'l Fazl on kingship (real excerpt)", x: 1150, y: 350, sourceId: 'mughal', icon: 'book' },
    { id: 'o_evliya', label: 'Evliya Çelebi on the guilds (real excerpt)', x: 460, y: 400, sourceId: 'evliya', icon: 'book' },
    { id: 'o_matrakci', label: 'Painted city views (described)', x: 880, y: 350, sourceId: 'matrakci', icon: 'scroll' },
    { id: 'o_pirireis', label: "An admiral's world map (described)", x: 1290, y: 392, sourceId: 'pirireis', icon: 'scroll' },
    { id: 'o_gulbadan', label: "A princess's memoir (real excerpt)", x: 1240, y: 350, sourceId: 'gulbadan', icon: 'book' },
    { id: 'o_bernier', label: "A French doctor's letter (real excerpt)", x: 1420, y: 520, sourceId: 'bernier', icon: 'scroll' },
    { id: 'o_akcechart', label: 'A mint chart (non-text source)', x: 580, y: 480, sourceId: 'akcechart', icon: 'scroll' },
    { id: 'o_busbecq', label: "An ambassador's letter (real excerpt)", x: 700, y: 480, sourceId: 'busbecq_merit', icon: 'scroll' },
  ],
  finds: [
    { id: 'f_inscription', label: "the mosque's foundation inscription", x: 1488, y: 270, icon: 'seal', title: 'Foundation inscription (paraphrased)',
      text: 'Above the gate, a calligraphic panel praises God and names the sultan who founded the mosque as a defender of the faith and of Islamic law.\n\nImperial mosques in Istanbul carry foundation inscriptions like this; the wording here is a paraphrase written for the game.',
      effects: [{ flag: 'read_inscription' }, { codex: 'sinan' }] },
    { id: 'f_iznik', label: 'a loose tile at the kiosk', x: 1300, y: 216, icon: 'tile', title: 'A tile from the kiosk',
      text: 'A tile with tulips and carnations, its red glaze bright as new, has come loose from the kiosk wall. The workmen say you may keep it.',
      effects: [{ artifact: 'art_iznik' }, { xp: 10, why: 'Found an artifact' }] },
    { id: 'f_mark', label: 'a small sign cut into a stone', x: 1622, y: 214, icon: 'sparkle', hidden: true, title: "A mason's mark",
      text: "On the east face of the mosque's foundation, a small sign is cut into a block: a mason's personal mark.",
      effects: [{ flag: 'found_mark' }, { artifact: 'art_mason_mark' }, { startQuest: 'ba_mark' }] },
    { id: 'f_mohur', label: 'a gold glint at the fountain', x: 690, y: 446, icon: 'sparkle', hidden: true, title: 'A coin in the fountain',
      text: 'At the bottom of the fountain basin: a heavy gold coin with Persian inscriptions, not Ottoman. A Mughal coin, far from home.',
      effects: [{ artifact: 'art_mohur' }, { startQuest: 'ba_mohur' }] },
  ],
};
