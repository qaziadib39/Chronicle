// Course levels (v0.13, phase 1; plan in the vault: 02 Design, "Levels - Beginner, Intermediate, Expert").
// Before v0.13 the game assumed the player already knew AP World History. A new game now asks who the
// player is; Settings can change it later. Saved with the progress (save version 8).
// Phase 1 only: Beginners get a short "key idea" card before a quest's first question (who, where, when,
// why it matters) and a Key terms list in the journal. Intermediate is the game as it was. Expert skips
// the cards. Content starts with the first place (the Crossroads); later phases are on the Roadmap.
// Every card is written from the vault's source notes and the game's own cited sources; all of it is on
// the teacher-review list (vault: 08 Questions, Teacher Review, "v0.13 list").

export type Level = 'beginner' | 'intermediate' | 'expert';

export const LEVELS: { id: Level; name: string; who: string }[] = [
  { id: 'beginner', name: 'Beginner', who: 'New to the course: the game explains the big idea before it asks you anything.' },
  { id: 'intermediate', name: 'Intermediate', who: 'Taking the course now: the game as it is, with help when you ask for it.' },
  { id: 'expert', name: 'Expert', who: 'Reviewing for the exam: no explanations first, straight to the evidence and the questions.' },
];

/** Players from before v0.13, and anyone who has not chosen, are Intermediate: nothing changes for them. */
export const DEFAULT_LEVEL: Level = 'intermediate';

export interface LearnCard {
  /** Shown as "Key idea: <title>". */
  title: string;
  who: string; where: string; when: string;
  /** Why it matters, in the course's terms. */
  why: string;
  /** Key terms (ids in GLOSSARY) to look up in the journal. */
  terms: string[];
  /** Vault notes this card is written from. */
  sources: string[];
}

/** Key-idea cards, by quest id (shown when the quest starts) and by challenge id (shown at the top of the challenge). */
export const LEARN_FIRST: Record<string, LearnCard> = {
  q1: {
    title: 'A crossroads of the Silk Roads',
    who: 'You are a traveller. Layla the silk merchant and the other people you meet are made up; the rulers, sources and events they talk about are real.',
    where: 'A caravan stop just outside Tabriz, a city in what is now north-west Iran.',
    when: 'The year 1294, about 730 years ago. AP World History: Modern starts around 1200, so this is the very start of the course (Units 1 and 2, c. 1200 to c. 1450).',
    why: 'Tabriz was a capital of the Ilkhanate, the part of the Mongol Empire that ruled Persia, and one of the busiest markets on the Silk Roads, the trade routes that linked China, Central Asia, Persia and the Mediterranean. Unit 2 of the course is about networks of exchange like this one.',
    terms: ['apwh', 'silk_roads', 'mongol_empire', 'ilkhanate', 'tabriz'],
    sources: ['Marco Polo - Of the Noble City of Tauris (Yule-Cordier 1903)', 'Ibn Battuta - Tabriz Bazaar (Gibb 1929)', 'AP Framework - Overview'],
  },
  q2: {
    title: 'History is built from sources',
    who: 'Three people from the time, through what they left behind: Pegolotti, an Italian merchant who wrote a handbook of tolls; the Ilkhan Ghazan, whose silver coin you will find; and John of Montecorvino, a friar who wrote home from China.',
    where: 'The three sources lie around the crossroads.',
    when: 'Between 1300 and about 1340, a little after the game\'s 1294.',
    why: 'Historians do not take anyone\'s word for it: they argue from evidence. A primary source is something made at the time. As you read each one, ask: who made it, when, and why? The questions will ask what each source shows and how the three agree.',
    terms: ['primary_source', 'sourcing', 'dirham'],
    sources: ['Pegolotti - Costs from Ayas to Tabriz (Yule-Cordier 1914)', 'Coin - Silver Dirham of Ghazan, Maragha 1300 (British Museum)', 'John of Montecorvino - Letter from Khanbaliq 1305 (Yule-Cordier 1914)'],
  },
  q3: {
    title: 'Making an argument from evidence',
    who: 'Omar the scribe (made up) will ask four multiple-choice questions about the three sources.',
    where: 'North of the market.',
    when: 'Right after you have read all three sources.',
    why: 'The three sources come from different people with different reasons for writing, yet they point the same way: under Mongol rule, merchants, coins and travellers could cross Eurasia more safely than before. Historians call this the Pax Mongolica ("Mongol peace"). Checking sources against each other is called corroboration.',
    terms: ['argument', 'corroboration', 'pax_mongolica'],
    sources: ['AP Framework - Skills and Reasoning', 'Pegolotti - Costs from Ayas to Tabriz (Yule-Cordier 1914)'],
  },
  cr_paper: {
    title: 'Paper money comes west, and fails',
    who: 'Gaykhatu, the Ilkhan (the Mongol ruler of Persia), and the merchants of Tabriz. Davud the money changer is made up.',
    where: 'The markets of Tabriz.',
    when: '1294. The notes lasted only about two months.',
    why: 'Paper money was a Chinese idea: the Yuan dynasty, the Mongol rulers of China, already used it. Gaykhatu copied it, but merchants would not accept it, trade stopped and the notes were withdrawn. It shows ideas travelling along trade networks, and that a new idea needs people to trust it.',
    terms: ['paper_money', 'yuan', 'ilkhanate'],
    sources: ['Bar Hebraeus Continuator - Paper Money at Tabriz 1294 (Budge 1932, summary only)'],
  },
  cr_horses: {
    title: 'Messages across an empire',
    who: 'Mongol couriers and the keepers of relay stations. Batu and the courier are made up.',
    where: 'A relay station by the crossroads.',
    when: 'The 1200s and 1300s.',
    why: 'The Mongols ran the yam, a chain of stations where official riders changed horses, so news and orders crossed thousands of miles quickly. Riders carried a paiza, a metal or wooden tablet showing they rode for the khan. Fast communication is one way a vast empire held together.',
    terms: ['yam', 'paiza', 'mongol_empire'],
    sources: ["Heimler's History - Unit 2 Networks of Exchange (claim checked against the game's codex)"],
  },
  cr_faiths: {
    title: 'Many religions on one road',
    who: 'A Christian priest of the Church of the East, a Buddhist monk and a Sufi (all made up).',
    where: 'The crossroads, where travellers of many faiths met.',
    when: 'The 1290s. In 1295 the new Ilkhan, Ghazan, became a Muslim, and Buddhists and Christians lost the protection they had had.',
    why: 'Early Mongol rulers generally protected many religions. Religions spread along trade routes with merchants and travellers. Watch how a ruler\'s choice can change life for believers: that is continuity and change.',
    terms: ['church_east', 'buddhism', 'sufism'],
    sources: ['Monks of Kublai Khan - Persecution at Maragha and Tabriz 1295 (Budge 1928)', 'William of Rubruck - Karakorum (Rockhill 1900)'],
  },
  cr_goods: {
    title: 'Goods from three worlds',
    who: 'A Genoese merchant (made up) and the goods he trades.',
    where: 'Inside the caravanserai.',
    when: 'The 1290s.',
    why: 'Chinese ceramics, Persian cloth and Indian pepper met in the same markets because Mongol rule linked the routes. Where a good comes from, and who wants it, tells you how the network worked.',
    terms: ['silk_roads', 'caravanserai'],
    sources: ['Pegolotti - Costs from Ayas to Tabriz (Yule-Cordier 1914)'],
  },
  cr_count: {
    title: 'How a few ruled many',
    who: 'Temür, a darughachi (made up), the official the khan put in charge here.',
    where: 'The overseer\'s tents at the east edge.',
    when: 'The 1290s.',
    why: 'The Mongols were few compared with the people they ruled. They counted people and goods (a census), taxed trade at toll posts, and often left local officials in place under a Mongol overseer. Unit 1 and 2 questions often ask how empires governed.',
    terms: ['darughachi', 'census'],
    sources: ['Pegolotti - Costs from Ayas to Tabriz (Yule-Cordier 1914)'],
  },
  cr_lodge: {
    title: 'A Sufi lodge',
    who: 'Sufis: Muslims who seek a personal, inward closeness to God, often in brotherhoods led by a teacher.',
    where: 'A lodge (khanqah) hidden behind the mud house.',
    when: 'The 1290s.',
    why: 'Sufi lodges sheltered travellers and helped spread Islam along trade routes, one way religions moved across Afro-Eurasia.',
    terms: ['sufism'],
    sources: ['Ibn Battuta - Tabriz Bazaar (Gibb 1929)'],
  },
  cr_sutra: {
    title: 'Buddhism at the Ilkhans\' court',
    who: 'Sengge, a Buddhist monk (made up), and the Uyghurs, whose script many Mongol officials wrote in.',
    where: 'Hidden by the old oak.',
    when: 'Up to 1295.',
    why: 'Buddhism had a short golden age at the early Ilkhans\' court and vanished from Persia after Ghazan became Muslim in 1295. A change of ruler could change a whole region\'s religion.',
    terms: ['buddhism', 'ilkhanate'],
    sources: ['Monks of Kublai Khan - Persecution at Maragha and Tabriz 1295 (Budge 1928)'],
  },
  c8: {
    title: 'Continuity and change over time',
    who: 'Marco Polo, a Venetian who described Tabriz in his book of travels (around 1298).',
    where: 'Tabriz.',
    when: 'Around 1298, compared with what came before and after.',
    why: 'One of the course\'s main skills is spotting what stayed the same (continuity) and what changed over time, and explaining why. Read what Polo says about trade in Tabriz, then ask: was this new, or had it long been so?',
    terms: ['ccot', 'tabriz'],
    sources: ['Marco Polo - Of the Noble City of Tauris (Yule-Cordier 1903)', 'AP Framework - Skills and Reasoning'],
  },
};

/** Which key-idea card goes at the top of each challenge (the quest it belongs to, or its own card). */
export const CHALLENGE_CARD: Record<string, string> = { c1: 'q3', c8: 'c8' };

export interface Term { term: string; plain: string }

/** Key terms in plain words for someone new to the course (journal, Beginner level). */
export const GLOSSARY: Record<string, Term> = {
  apwh: { term: 'AP World History: Modern', plain: 'A course on world history from about 1200 to today, in 9 units. The exam asks multiple-choice questions and written answers built on sources.' },
  primary_source: { term: 'Primary source', plain: 'Something made at the time you are studying: a letter, a coin, a handbook, a picture. A secondary source is written later by someone studying the past.' },
  sourcing: { term: 'Sourcing', plain: 'Asking who made a source, when, for whom and why, because that shapes what it says.' },
  argument: { term: 'Argument (claim)', plain: 'A statement you can defend with evidence, such as "Mongol rule made trade across Eurasia easier".' },
  corroboration: { term: 'Corroboration', plain: 'Checking sources against each other. When different people with different reasons agree, the claim is stronger.' },
  ccot: { term: 'Continuity and change over time', plain: 'What stayed the same and what changed across a period, and why.' },
  silk_roads: { term: 'Silk Roads', plain: 'Overland trade routes linking China, Central Asia, Persia and the Mediterranean. Silk was only one of many goods; ideas, religions and diseases travelled too.' },
  mongol_empire: { term: 'Mongol Empire', plain: 'The largest land empire in history, built by Chinggis (Genghis) Khan and his heirs in the 1200s. It later split into several khanates.' },
  ilkhanate: { term: 'Ilkhanate', plain: 'The Mongol khanate that ruled Persia (Iran) and nearby lands from about 1256 to 1335. Its ruler was the Ilkhan; Tabriz was a capital.' },
  pax_mongolica: { term: 'Pax Mongolica', plain: '"The Mongol peace": the period when Mongol rule made long-distance travel and trade across Eurasia safer.' },
  tabriz: { term: 'Tabriz', plain: 'A great trading city in north-west Iran, capital of the Ilkhans in the 1290s.' },
  dirham: { term: 'Dirham', plain: 'A silver coin used across the Islamic world. Rulers put their names on coins to show their power.' },
  paper_money: { term: 'Paper money', plain: 'Notes that stand for value instead of being valuable metal. It works only if people trust the ruler who issues it.' },
  yuan: { term: 'Yuan dynasty', plain: 'The Mongol rulers of China (1271 to 1368), founded by Kublai Khan.' },
  yam: { term: 'Yam', plain: 'The Mongol relay system: stations with fresh horses so official riders could carry messages fast.' },
  paiza: { term: 'Paiza', plain: 'A metal or wooden tablet carried by people on the khan\'s business, like a passport.' },
  darughachi: { term: 'Darughachi', plain: 'A Mongol overseer put in charge of a town or region, often above local officials.' },
  census: { term: 'Census', plain: 'An official count of people or households, used for taxes and soldiers.' },
  caravanserai: { term: 'Caravanserai', plain: 'A walled inn on a trade route where merchants, animals and goods could rest safely overnight.' },
  church_east: { term: 'Church of the East', plain: 'Christians whose church spread from Mesopotamia across Asia as far as China.' },
  buddhism: { term: 'Buddhism', plain: 'A religion founded in India that spread across Asia along trade routes. Some early Ilkhans favoured it.' },
  sufism: { term: 'Sufism', plain: 'Mystical Islam: seeking a personal closeness to God, often in brotherhoods with lodges that welcomed travellers.' },
};
