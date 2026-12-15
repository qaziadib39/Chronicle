// Practice writing for the journal's Practice tab (v0.9): eight short-answer sets on the new vault
// sources, a second scored DBQ, and four LEQ prompts. Original wording, never College Board text.
// Practice earns no XP and does not move quests; scores are kept in the progress report.
import type { DbqChallenge, SaqChallenge, SaqPart } from './types';

export type Unit = 1 | 2 | 3 | 4;
export interface PracticeSaq { unit: Unit; challenge: SaqChallenge }

const P = (q: string, verb: SaqPart['verb'], concepts: string[], model: string): SaqPart[] => [{ q, verb, concepts, model }];
const saq = (unit: Unit, id: string, title: string, label: string, src: string, parts: SaqPart[][]): PracticeSaq => ({
  unit,
  challenge: {
    kind: 'saq', id: `practice:${id}`, title: `Practice: ${title}`, xp: 0, passMark: 2, sourceIds: [src],
    prompt: `One short-answer question, Unit ${unit}. Answer each part in complete sentences and mind the task verb. Practice earns no rewards.`,
    sets: [{ label, sourceIds: [src], parts }],
  },
});

export const SAQ_PRACTICE: PracticeSaq[] = [
  saq(2, 'saq_rubruck', 'Karakorum', 'A primary source: Rubruck on Karakorum', 'rubruck', [
    P('a) Identify ONE piece of evidence in the source that the Mongol capital was religiously diverse.', 'identify',
      ['temple*', 'idol*', 'mosque*', 'mahummer*', 'church*', 'christian*', 'muslim*', 'machomet', 'saracen*', 'religio*', 'faith*'],
      'Rubruck counts twelve temples of different nations, two mosques and a Christian church in Karakorum.'),
    P('b) Describe ONE way the source shows that the Mongols relied on peoples they had conquered or allied with.', 'describe',
      ['saracen*', 'muslim*', 'market*', 'merchant*', 'cathay*', 'chinese', 'artisan*', 'craft*', 'quarter*', 'skill*'],
      'Muslim merchants ran the markets in one quarter, and northern Chinese artisans lived in the other, so the khans used the trading and craft skills of other peoples.'),
    P("c) Explain ONE way Rubruck's background may have shaped his description of Karakorum.", 'explain',
      ['friar', 'franciscan', 'christian*', 'europe*', 'french', 'france', 'louis', 'saint denis', 'convert*', 'missionar*', 'compar*', 'outsider', 'bias*'],
      'Rubruck was a French friar sent to convert the Mongols, so he compared Karakorum with a French village and noticed the churches, because he judged the city by European and Christian standards.'),
  ]),
  saq(2, 'saq_tabriz', 'The Tabriz bazaar', 'A primary source: Ibn Battuta in Tabriz', 'battuta_tabriz', [
    P('a) Identify ONE piece of evidence in the source that Tabriz was a centre of long-distance trade.', 'identify',
      ['bazaar*', 'jewel*', 'precious stone*', 'ambergris', 'musk', 'trade*', 'market*', 'finest'],
      'Ibn Battuta saw jewels, ambergris and musk in the Ghazan bazaar, one of the finest bazaars he had seen.'),
    P('b) Describe ONE institution in the source that made long-distance travel easier.', 'describe',
      ['hospice', 'caravanserai*', 'food', 'travel*', 'bread', 'lodging', 'shelter*', 'charit*', 'waqf'],
      'Outside the city a hospice fed travellers with bread, meat and rice, so a traveller arriving after a long journey had food and shelter.'),
    P('c) Explain ONE reason the Ilkhans supported trade in cities such as Tabriz.', 'explain',
      ['tax*', 'revenue*', 'wealth*', 'rich*', 'profit*', 'customs', 'prestige', 'legitim*', 'mongol*', 'ilkhan*', 'ghazan', 'islam*', 'convert*'],
      'The Ilkhans taxed the goods that passed through Tabriz, so a busy bazaar brought revenue to the state, which is why Ghazan built a great bazaar in his capital.'),
  ]),
  saq(1, 'saq_kilwa_chronicle', 'The founding of Kilwa', "A primary source: Kilwa's own chronicle", 'kilwa_chronicle', [
    P('a) Identify ONE claim the chronicle makes about where Kilwa\'s ruling family came from.', 'identify',
      ['shiraz', 'persia*', 'iran', 'sultan*', 'father', 'sons', 'noble*', 'flee*', 'fled'],
      'The chronicle says the founder was a son of a sultan of Shiraz in Persia who sailed to the coast.'),
    P('b) Describe ONE piece of evidence in the source that Islam had reached the coast before the founder arrived.', 'describe',
      ['mosque*', 'muslim*', 'already', 'before', 'settler*', 'islam*'],
      'When the newcomers arrived they found a Muslim already living on the island with a mosque, so Islam had come to the coast earlier.'),
    P('c) Explain ONE reason historians question the chronicle\'s account of Kilwa\'s origins.', 'explain',
      ['later', 'centuries', 'legend*', 'prestige', 'noble*', 'archaeolog*', 'local', 'african', 'bantu', 'swahili', 'ruling family', 'purpose', 'legitim*', 'justify*'],
      'It was written down centuries later by the ruling family, so it gave them a noble Persian origin for prestige, while archaeology shows Kilwa grew from a local African town.'),
  ]),
  saq(2, 'saq_catalan', 'Mansa Musa on the Catalan Atlas', 'A non-text source: the Catalan Atlas (1375)', 'catalan', [
    P('a) Identify ONE thing the map shows about how Europeans saw Mali.', 'identify',
      ['gold', 'rich*', 'wealth*', 'king', 'ruler', 'crown*', 'throne', 'sceptre', 'scepter', 'power*'],
      'The map shows the ruler of Mali crowned on a throne holding a large piece of gold, so Europeans saw Mali as very rich.'),
    P('b) Describe ONE event that made Mali\'s wealth famous outside West Africa.', 'describe',
      ['mansa musa', 'hajj', 'pilgrim*', 'mecca', 'cairo', '1324', 'gold'],
      'In 1324 Mansa Musa went on hajj to Mecca through Cairo and gave away so much gold that his wealth became famous across the Mediterranean.'),
    P('c) Explain ONE way trans-Saharan trade carried knowledge as well as goods, using the map as evidence.', 'explain',
      ['merchant*', 'camel*', 'caravan*', 'report*', 'news', 'knowledge', 'information', 'route*', 'sahara*', 'majorca', 'mapmaker*', 'jewish'],
      'Merchants who crossed the Sahara by camel brought reports of Mali to Mediterranean ports, so mapmakers in Majorca could paint its king and towns, which shows that knowledge travelled with the gold.'),
  ]),
  saq(4, 'saq_zurara', 'Captives at Lagos, 1444', 'A primary source: Zurara (1444)', 'zurara', [
    P('a) Identify ONE way the source shows that the captives were treated as property.', 'identify',
      ['divid*', 'division', 'share*', 'fifth*', 'partition', 'separat*', 'part*', 'sold', 'property'],
      'The captives were divided into equal shares, the "fifths", like goods.'),
    P('b) Describe ONE effect of the division on the captives\' families.', 'describe',
      ['father*', 'son*', 'husband*', 'wife', 'wives', 'brother*', 'famil*', 'separat*', 'part*', 'tears', 'split'],
      'Fathers were parted from sons and husbands from wives, so families were split up and the captives wept.'),
    P('c) Explain ONE way this event connects to a larger development after 1450.', 'explain',
      ['atlantic slave trade', 'slave trade', 'plantation*', 'americas', 'sugar', 'brazil', 'caribbean', 'portug*', 'middle passage', 'enslav*'],
      'The Portuguese raids and sales of 1444 were an early stage of the Atlantic slave trade, which grew after 1500 because plantations in the Americas demanded enslaved labour.'),
  ]),
  saq(3, 'saq_montagu', 'Turkish women, 1717', 'A primary source: Lady Mary Wortley Montagu', 'montagu', [
    P('a) Identify ONE claim Montagu makes about Ottoman women.', 'identify',
      ['liberty', 'free*', 'veil*', 'murlin*', 'money', 'disguis*', 'street*'],
      'Montagu claims Turkish women have more liberty than English women, because the veil lets them go about unrecognised.'),
    P('b) Describe ONE piece of evidence from the period that supports or complicates her claim.', 'describe',
      ['property', 'inherit*', 'court*', 'waqf', 'endow*', 'harem', 'sultanate of women', 'hurrem', 'kösem', 'kosem', 'seclu*', 'law', 'sharia', 'islamic law'],
      'Ottoman court records show women owning property and suing in court, which supports her claim that rich women held their own money.'),
    P('c) Explain ONE way Montagu\'s purpose or audience may have shaped her claim.', 'explain',
      ['english', 'england', 'britain', 'british', 'compar*', 'critici*', 'own society', 'women in england', 'elite', 'rich', 'purpose', 'audience', 'letter*', 'enlightenment'],
      'Montagu was writing letters home to English readers and wanted to criticise the limits on English women, so she may have stressed Ottoman women\'s freedom to make that point.'),
  ]),
  saq(3, 'saq_bernier', 'Mughal revenue', 'A primary source: Bernier on Mughal India (1660s, published 1670)', 'bernier', [
    P('a) Identify ONE problem Bernier describes in Mughal provinces.', 'identify',
      ['tyran*', 'peasant*', 'toil', 'land', 'neglect*', 'gold', 'silver', 'timariot*', 'governor*', 'farmer*', 'rapacious', 'tax*'],
      'Bernier says revenue holders and governors acted like tyrants, so peasants would not work the land.'),
    P('b) Describe ONE way the Mughal revenue system worked.', 'describe',
      ['jagir*', 'mansab*', 'zamindar*', 'revenue', 'land', 'grant*', 'officer*', 'noble*', 'transfer*', 'tax*', 'collect*'],
      'Nobles of the mansabdari system were paid with jagirs, the right to collect land revenue in a district, and were moved often from one jagir to another.'),
    P("c) Explain ONE reason a historian should be careful with Bernier's account.", 'explain',
      ['french', 'france', 'louis', 'colbert', 'minister', 'purpose', 'argu*', 'european', 'outsider', 'private property', 'warn*', 'exaggerat*', 'bias*'],
      'Bernier wrote to a minister of Louis XIV to argue for private property in France, so he painted Mughal officials as tyrants and may have exaggerated the ruin.'),
  ]),
  saq(4, 'saq_pirireis', 'The Piri Reis map', 'A non-text source: the Piri Reis map (1513)', 'pirireis', [
    P('a) Identify ONE thing the map shows that Ottoman mapmakers knew by 1513.', 'identify',
      ['america*', 'south america', 'atlantic', 'coast*', 'new world', 'brazil', 'africa*'],
      'The map shows the Atlantic coast of South America, so Ottoman mapmakers knew of the new lands by 1513.'),
    P('b) Describe ONE way Piri Reis made the map.', 'describe',
      ['combin*', 'compil*', 'earlier maps', 'portug*', 'arab*', 'columbus', 'copy*', 'copied', 'sources', 'gazelle'],
      'Piri Reis combined many earlier maps, including Portuguese and Arab charts, into one map on gazelle skin.'),
    P('c) Explain ONE reason the Ottomans wanted up-to-date maps of the world in the early 1500s.', 'explain',
      ['portug*', 'spain', 'spanish', 'rival*', 'compet*', 'navy', 'naval', 'red sea', 'indian ocean', 'trade', 'spice*', 'mediterranean', 'war*'],
      'The Portuguese were sailing into the Indian Ocean and Red Sea and threatening the spice trade, so the Ottoman navy needed to know the seas its rivals were using.'),
  ]),
  // v0.11: the new topics 4.3, 4.7 and 4.8 (sources in data/sourcesV11.ts).
  saq(4, 'saq_acosta', 'The silver of Potosí', 'A primary source: Acosta on the silver fleets (1590)', 'acosta', [
    P('a) Identify ONE way the Spanish crown gained from the silver of Potosí.', 'identify',
      ['fift*', 'fifth', 'king', 'crown', 'half', 'share', 'tax*', 'million*', 'revenue', 'income'],
      'The king took a fifth of the silver of Potosí every year and almost half of the silver in the 1587 fleets.'),
    P('b) Describe ONE way American silver affected trade in Afro-Eurasia.', 'describe',
      ['china', 'ming', 'ottoman*', 'price*', 'inflation', 'coin*', 'real*', 'piece* of eight', 'trade', 'asia*', 'europe*', 'circulat*'],
      'Spanish silver coins, the pieces of eight, circulated widely in Ottoman markets after 1550 and were carried on to China, where silver was in demand.'),
    P("c) Explain ONE limitation of Acosta's account as evidence about the mines.", 'explain',
      ['labou*r', 'mita', 'indigenous', 'forced', 'miner*', 'worker*', 'smuggl*', 'jesuit', 'spanish', 'loyal', 'king', 'leave* out', 'silent'],
      'Acosta reports the crown\'s income as a loyal Spanish subject but says nothing of the forced Indigenous labour (the mita) that worked the mines, so he leaves out how the silver was produced.'),
  ]),
  saq(4, 'saq_casta', 'A casta painting', 'A non-text source: "From Spanish and Indian, Mestizo" (early 1700s)', 'casta', [
    P('a) Identify ONE way the painting shows a social hierarchy.', 'identify',
      ['label*', 'rank*', 'mestizo', 'ancestry', 'spaniard*', 'spanish', 'top', 'categor*', 'mix*', 'name*'],
      'The painting labels the child "mestizo", one of many named categories that ranked people by their ancestry, with Spaniards at the top.'),
    P('b) Describe ONE cause of the mixed population that casta paintings labelled.', 'describe',
      ['conquest', 'conquer*', 'settl*', 'migrat*', 'african*', 'enslav*', 'slave*', 'indigenous', 'marri*', 'spanish', 'spaniard*'],
      'Spanish conquest and settlement brought Spaniards, Indigenous peoples and enslaved Africans together, and their children formed new mixed groups.'),
    P('c) Explain ONE reason a historian should be careful using casta paintings as evidence.', 'explain',
      ['idealis*', 'idealiz*', 'sale', 'sell', 'buyer*', 'order*', 'categor*', 'practice', 'loose*', 'not a record', 'purpose', 'audience'],
      'The paintings were made for sale, so they show an ideal, orderly system; in practice people moved between categories more than the labels suggest.'),
  ]),
  saq(4, 'saq_chardin', 'Tabriz, 1290s and 1670s', 'A primary source: Chardin on Tabriz (1673)', 'chardin', [
    P('a) Identify ONE continuity in Tabriz between the 1290s and the 1670s.', 'identify',
      ['bazaar*', 'basar*', 'trade', 'trading', 'rich*', 'caravanserai*', 'camel*', 'market*', 'merchant*'],
      'Tabriz remained a great trading city: Marco Polo praised its trade in the 1290s, and in 1673 Chardin still called its bazaars the finest in Asia.'),
    P('b) Identify ONE change in Tabriz between the 1290s and the 1670s.', 'identify',
      ['ruin*', 'mosque', 'ghazan', 'safavid', 'persia*', 'coffee', 'tobacco', 'second', 'capital', 'mongol*'],
      'Ghazan\'s great mosque was almost totally ruined, and the city now had cabarets selling coffee and tobacco, goods unknown in the 1290s.'),
    P("c) Explain ONE reason Chardin's numbers (15,000 houses, 300 caravanserais) may not be exact.", 'explain',
      ['estimat*', 'guess*', 'inflat*', 'exaggerat*', 'foreign*', 'visitor', 'merchant', 'jewel*', 'count*', 'census', 'impress*'],
      'Chardin was a foreign jeweller passing through, so he estimated the numbers rather than taking a census, and travellers often inflated figures to impress readers.'),
  ]),
];

/** A second scored DBQ (practice): seven documents on how land-based empires kept power. */
export const PRACTICE_DBQ: DbqChallenge = {
  kind: 'dbq', id: 'practice:dbq_power', title: 'Practice DBQ: Keeping power, 1450 to 1750', xp: 0, passMark: 4,
  sourceIds: ['army', 'matrakci', 'evliya', 'mughal', 'busbecq_merit', 'gulbadan', 'bernier'],
  prompt: 'Evaluate the extent to which land-based empires relied on military force to consolidate and keep their power in the period 1450 to 1750.',
  stances: ['To a great extent', 'To a moderate extent', 'To a limited extent'],
  reasons: [
    { id: 'armies', side: 'for', text: 'disciplined, well-paid armies won the wars that built and defended the empires', docs: ['army', 'matrakci'] },
    { id: 'mobilise', side: 'for', text: 'rulers organised the whole society, even city trades, to support military campaigns', docs: ['evliya', 'army'] },
    { id: 'legitimacy', side: 'against', text: 'rulers claimed divine authority and tolerated many faiths, so subjects accepted their rule', docs: ['mughal'] },
    { id: 'officials', side: 'against', text: 'loyal officials, chosen by merit or tied to the ruler, ran the empire day to day', docs: ['busbecq_merit', 'bernier'] },
    { id: 'family', side: 'against', text: 'royal families, including women, used diplomacy to settle disputes without war', docs: ['gulbadan'] },
  ],
  context: {
    specific: ['gunpowder', 'cannon*', 'musket*', 'janissar*', 'constantinople', '1453', 'mongol*', 'timur*', 'tamerlane', 'safavid*', 'ottoman*', 'mughal*', 'babur', 'panipat', 'qing', 'manchu*', 'chaldiran', 'sunni', 'shi\'a', 'shia', 'delhi sultanate', 'byzantine'],
    general: ['empire*', 'conquer*', 'conquest*', 'expan*', 'century', 'centuries', '1400s', '1500s', 'war*', 'army', 'armies'],
    model: 'After 1450, gunpowder weapons let a few land-based empires conquer huge territories: the Ottomans took Constantinople in 1453 with great cannon, Babur used guns to found the Mughal Empire at Panipat in 1526, and the Safavids united Persia. These empires had to rule large, diverse populations of many faiths.',
  },
  outside: [
    { label: 'Fall of Constantinople', aliases: ['constantinople', '1453', 'mehmed*'], note: 'Ottoman cannon broke the walls of Constantinople in 1453.' },
    { label: 'Battle of Panipat', aliases: ['panipat', '1526'], note: 'Babur\'s guns and cavalry defeated the Delhi Sultanate and founded the Mughal Empire.' },
    { label: 'Battle of Chaldiran', aliases: ['chaldiran', '1514'], note: 'Ottoman guns defeated the Safavids in 1514, fixing the border between the empires for a time.' },
    { label: 'Devshirme', aliases: ['devshirme', 'devsirme', 'boy levy'], note: 'Christian boys from the Balkans were trained as soldiers and officials loyal to the sultan.' },
    { label: 'Mansabdari system', aliases: ['mansab*', 'jagir*'], note: 'Mughal nobles held ranks and land revenue grants from the emperor, which were not hereditary.' },
    { label: 'Jizya abolished by Akbar', aliases: ['jizya', 'din-i ilahi', 'din-i-ilahi', 'sulh-i kul', 'sulh-i-kul'], note: 'Akbar ended the tax on non-Muslims in 1564 and promoted harmony among faiths.' },
    { label: 'Aurangzeb', aliases: ['aurangzeb', 'alamgir'], note: 'Aurangzeb restored the jizya in 1679 and fought long wars in the Deccan.' },
    { label: 'Shah Abbas and the qizilbash', aliases: ['shah abbas', 'qizilbash', 'ghulam*'], note: 'Shah Abbas built a slave army of ghulams to reduce his dependence on the qizilbash.' },
    { label: 'Qing banners', aliases: ['qing', 'banner*', 'manchu*'], note: 'The Manchu banner armies conquered Ming China after 1644.' },
    { label: 'Taj Mahal / Süleymaniye', aliases: ['taj mahal', 'suleymaniye', 'süleymaniye', 'sinan'], note: 'Monumental buildings displayed the rulers\' power and piety.' },
    { label: 'Tax farming', aliases: ['tax farm*', 'iltizam'], note: 'Empires sold the right to collect taxes to private contractors for cash.' },
  ],
  notOutside: [
    { aliases: ['busbecq'], why: 'Busbecq wrote Docs 1 and 5, so a reader would count this as document evidence.' },
    { aliases: ['abu\'l fazl', 'abul fazl', 'ain-i-akbari', 'ain-i akbari'], why: 'Doc 4 is by Abu\'l Fazl. Choose evidence from beyond the documents.' },
    { aliases: ['murad iv', 'guild*'], why: 'Doc 3 describes Murad IV and the guilds of Istanbul. Choose evidence from beyond the documents.' },
    { aliases: ['tabriz'], why: 'Doc 2 shows the capture of Tabriz. Choose evidence from beyond the documents.' },
  ],
  claim: 'land-based empires relied on military force to consolidate and keep their power from 1450 to 1750', forWhat: 'military force',
  models: {
    thesis: 'To a moderate extent, land-based empires relied on military force, because disciplined armies conquered and defended their lands, but rulers kept power day to day through claims of divine authority and loyal officials.',
    outside: 'The Battle of Panipat in 1526, where Babur\'s guns defeated the Delhi Sultanate, shows that military force founded the Mughal Empire.',
    complexity: 'However, Doc 7 complicates the picture: Bernier shows that Mughal revenue holders, not the emperor\'s armies, decided how peasants lived, and that the emperor could not control them in distant provinces, so the empire\'s power had real limits.',
  },
};

/** Four new LEQ prompts for writing with a teacher (unscored; the game's LEQ scorer is comparison-only). */
export const LEQ_PRACTICE: { unit: Unit; reasoning: string; prompt: string; aim: string }[] = [
  { unit: 2, reasoning: 'causation', aim: 'contextualization, evidence, complexity',
    prompt: 'Evaluate the extent to which the Mongol Empire caused an increase in cultural exchange across Eurasia in the period 1200 to 1450.' },
  { unit: 2, reasoning: 'comparison', aim: 'similarity and difference, explained',
    prompt: 'Evaluate the extent to which trade in the Indian Ocean and trade across the Sahara were similar in the period 1200 to 1450.' },
  { unit: 3, reasoning: 'causation', aim: 'contextualization, complexity',
    prompt: 'Evaluate the extent to which religion helped rulers of land-based empires legitimise their power in the period 1450 to 1750.' },
  { unit: 4, reasoning: 'continuity and change', aim: 'evidence, complexity',
    prompt: 'Evaluate the extent to which European arrival in the Indian Ocean changed trade there in the period 1450 to 1750.' },
];
