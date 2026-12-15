// Ranks, titles, cosmetics and achievements. Rules are data (Condition), evaluated in systems/.
import type { Achievement, Cosmetic, Rank, TitleDef } from './types';

/** Ranks are earned by milestones, so the top title marks the end of the chapter. */
export const RANKS: Rank[] = [
  { title: 'Curious Visitor', how: 'Begin your journey', earned: { all: [] } },
  { title: 'Apprentice Historian', how: "Pass Scribe Omar's evidence challenge", earned: { passed: 'c1' } },
  { title: 'Source Analyst', how: "Pass Captain Ismail's evidence tagging", earned: { passed: 'c2' } },
  { title: 'Trade Route Scholar', how: "Pass Harbormaster Yusuf's short-answer exam", earned: { passed: 'c3' } },
  { title: 'Empire Analyst', how: "Pass Rahim's comparison essay (LEQ)", earned: { passed: 'c5' } },
  { title: 'Master Historian', how: "Pass Selim's Great Essay (DBQ)", earned: { passed: 'c4' } },
];

export const TITLE_LIST: TitleDef[] = [
  { id: 't_coinreader', name: 'Reader of Coins', desc: 'Saw why the khan\'s paper money failed in Tabriz.' },
  { id: 't_rider', name: 'Rider of the Yam', desc: 'Helped a courier of the relay stations.' },
  { id: 't_faiths', name: 'Friend of Many Faiths', desc: 'Listened to Christians, Buddhists and Sufis on the same road.' },
  { id: 't_counter', name: "Overseer's Clerk", desc: 'Helped the darughachi count the crossroads.' },
  { id: 't_monsoon', name: 'Monsoon Reckoner', desc: 'Read the winds before setting sail.' },
  { id: 't_mediator', name: 'Harbor Mediator', desc: 'Settled a dispute at the customs scale.' },
  { id: 't_fleet', name: 'Keeper of Old Stories', desc: "Heard a dockworker's memory of the treasure fleet." },
  { id: 't_divan', name: 'Student of the Divan', desc: 'Followed the debased coin from the barracks to the tax registers.' },
  { id: 't_lawgiver', name: 'Scholar of Kanun', desc: 'Learned how sharia and the sultan\'s law worked together.' },
  { id: 't_marks', name: 'Seeker of Hidden Marks', desc: "Found a stonemason's mark no one was meant to see." },
  { id: 't_chronicler', name: 'Chronicler', desc: 'Completed every main quest in all three places.' },
];
export const TITLES: Record<string, TitleDef> = Object.fromEntries(TITLE_LIST.map((t) => [t.id, t]));

export const COSMETICS: Cosmetic[] = [
  { id: 'traveler', name: "Traveler's teal", robe: '#2f9e8f', trim: '#e8c46a', hatColor: '#e8c46a', hint: 'Your first robe.' },
  { id: 'merchant', name: 'Merchant crimson', robe: '#a83a2e', trim: '#f3e9cf', hatColor: '#f3e9cf', unlock: { count: 'artifacts', atLeast: 3 }, hint: 'Find 3 artifacts.' },
  { id: 'sailor', name: 'Monsoon blue', robe: '#1f5fa8', trim: '#f5d76e', hatColor: '#f3e9cf', unlock: { quest: 'po_wind', is: 'done' }, hint: 'Complete "Wait for the Wind".' },
  { id: 'scholar', name: 'Scholar indigo', robe: '#3b3b8a', trim: '#e8c46a', hatColor: '#f0d78a', unlock: { count: 'codex', atLeast: 20 }, hint: 'Unlock 20 encyclopedia entries.' },
  { id: 'courtier', name: 'Court green', robe: '#2f6f4a', trim: '#e8c46a', hatColor: '#b3302e', unlock: { count: 'secrets', atLeast: 3 }, hint: 'Discover 3 secrets.' },
];

export const ACHIEVEMENT_LIST: Achievement[] = [
  { id: 'a_first_source', title: 'First Evidence', desc: 'Examine your first primary source.', icon: 'scroll', when: { count: 'sources', atLeast: 1 } },
  { id: 'a_all_sources', title: 'Every Document', desc: 'Examine all nine primary sources.', icon: 'book', when: { count: 'sources', atLeast: 9 } },
  { id: 'a_main_crossroads', title: 'Road Opened', desc: 'Complete every main quest at the Silk Road crossroads.', icon: 'tablet', when: { allQuests: 'crossroads', category: 'main' } },
  { id: 'a_main_port', title: 'Fair Winds', desc: 'Complete every main quest at the Indian Ocean port.', icon: 'kamal', when: { allQuests: 'port', category: 'main' } },
  { id: 'a_main_bazaar', title: 'Voice in the Divan', desc: 'Complete every main quest in the imperial city.', icon: 'seal', when: { allQuests: 'bazaar', category: 'main' } },
  { id: 'a_all_crossroads', title: 'Crossroads Complete', desc: 'Complete every quest at the crossroads, including secrets.', icon: 'map', when: { allQuests: 'crossroads' } },
  { id: 'a_all_port', title: 'Port Complete', desc: 'Complete every quest at the port, including secrets.', icon: 'map', when: { allQuests: 'port' } },
  { id: 'a_all_bazaar', title: 'City Complete', desc: 'Complete every quest in the imperial city, including secrets.', icon: 'map', when: { allQuests: 'bazaar' } },
  { id: 'a_secret', title: 'Curious Mind', desc: 'Discover and finish a secret quest.', icon: 'sparkle', when: { count: 'secrets', atLeast: 1 } },
  { id: 'a_secrets_all', title: 'Nothing Stays Hidden', desc: 'Finish all six secret quests.', icon: 'sparkle', when: { count: 'secrets', atLeast: 6 } },
  { id: 'a_collector', title: 'Collector', desc: 'Find 6 artifacts.', icon: 'shard', when: { count: 'artifacts', atLeast: 6 } },
  { id: 'a_curator', title: 'Curator', desc: 'Find every artifact in one place.', icon: 'tile', when: { any: [{ allArtifacts: 'crossroads' }, { allArtifacts: 'port' }, { allArtifacts: 'bazaar' }] } },
  { id: 'a_scholar', title: 'Walking Encyclopedia', desc: 'Unlock 30 encyclopedia entries.', icon: 'book', when: { count: 'codex', atLeast: 30 } },
  { id: 'a_questions', title: 'Sharp Eye', desc: 'Answer 4 optional questions from the people you meet with a well-supported answer.', icon: 'feather', when: { flagsWith: 'quiz_', atLeast: 4 } },
  { id: 'a_saq', title: 'Every Point', desc: 'Earn 3/3 on the short-answer exam.', icon: 'feather', when: { best: 'c3', atLeast: 3 } },
  { id: 'a_leq', title: 'Strong Comparison', desc: 'Earn 5 or more points on the comparison essay (LEQ).', icon: 'feather', when: { best: 'c5', atLeast: 5 } },
  { id: 'a_dbq', title: 'Strong Argument', desc: 'Earn 6 or more points on the Great Essay (DBQ).', icon: 'feather', when: { best: 'c4', atLeast: 6 } },
];
