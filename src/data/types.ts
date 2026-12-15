// Shared content types. Kept free of game/DOM imports so scoring and systems can be unit-tested.
// Content files hold DATA only: rules are written as `Condition` values and evaluated by
// `systems/conditions.ts`, never as closures inside content.
import type { StimulusType } from './apwh-framework';

export interface Source {
  id: string; title: string; author: string; date: string; place: string;
  kind: string; text: string; pov: string;
  /** Specific content words a student would use when accurately describing this source. */
  facts: string[];
  /** Words that identify the author's position (used when checking point-of-view sourcing). */
  who: string[];
  /** Model sourcing sentence shown after scoring. */
  sourcing: string;
  /** Short historical note shown under the source. */
  note?: string;
  /** What kind of exam stimulus this is (default primary_text). */
  stimulusType?: StimulusType;
  /** A non-text source drawn in code (SVG markup). `text` then describes it for screen readers. */
  svg?: string;
}

interface Base {
  id: string; title: string; prompt: string; sourceIds: string[]; xp: number;
  /** 2027-style introductory statement shown before the prompt (LEQ). */
  intro?: string;
}

/** One multiple-choice question. Exam sets have 3 to 4 questions on one stimulus. */
/** `level` 1 (easier) to 3 (harder) sets the order of a set (systems/taskinfo.ts paceOrder). */
export interface McQuestion {
  prompt: string; options: string[]; correct: number; feedback: string[]; level?: 1 | 2 | 3;
  /** Index of a choice that is wrong on purpose and obviously so (the exam has these now and then). */
  absurd?: number;
}
/** A set of questions on the same sources. Score = questions right on the first try; no penalty for guessing. */
export interface McChallenge extends Base { kind: 'mc'; passMark: number; questions: McQuestion[] }

/** S = supports, C = contradicts, N = not relevant. One answer per source, in sourceIds order. */
export interface TagChallenge extends Base {
  kind: 'tag'; answers: ('S' | 'C' | 'N')[];
  /** Full explanation, shown once a row is answered correctly. */
  feedback: string[];
  /** Nudge shown on a wrong row, without giving the answer away. */
  hints: string[];
}

export type Verb = 'identify' | 'describe' | 'explain';
export interface SaqPart { q: string; verb: Verb; concepts: string[]; model: string }
/** One short-answer question: a stimulus and three parts (a, b, c), 1 point each. */
export interface SaqSet {
  label: string; sourceIds: string[];
  /** parts[i] holds interchangeable versions of part i; a retry draws the next version. */
  parts: SaqPart[][];
}
/** The 2027 SAQ section: a secondary text, a primary text and a non-text source. */
export interface SaqChallenge extends Base { kind: 'saq'; passMark: number; sets: SaqSet[] }

export type Side = 'for' | 'against';
export interface DbqReason { id: string; text: string; side: Side; docs: string[] }
export interface BankItem { label: string; aliases: string[]; note: string }
export interface Excluded { aliases: string[]; why: string }
export interface ContextSpec { specific: string[]; general: string[]; model: string }

export interface DbqChallenge extends Base {
  kind: 'dbq'; passMark: number;
  stances: [string, string, string];
  reasons: DbqReason[];
  context: ContextSpec;
  outside: BankItem[];
  /** Things that look like outside evidence but are really the content of a document. */
  notOutside: Excluded[];
  models: { thesis: string; outside: string; complexity: string };
  /** Thesis wording for this prompt: the claim after the stance, and what the "for" side says matters (default: c4's rulers). */
  claim?: string; forWhat?: string;
}

export interface LeqEvidence extends BankItem { empire: 'a' | 'b' | 'both' }
export interface LeqChallenge extends Base {
  kind: 'leq'; passMark: number;
  subjects: { a: { label: string; aliases: string[] }; b: { label: string; aliases: string[] } };
  context: ContextSpec;
  evidence: LeqEvidence[];
  /** General words that are not specific enough to count as evidence. */
  vague: Excluded[];
  methods: string[];
  models: { thesis: string; similarity: string; difference: string; evidence: string };
}

export type Challenge = McChallenge | TagChallenge | SaqChallenge | DbqChallenge | LeqChallenge;

// ---------------------------------------------------------------------------------------------
// Rules and effects (data, evaluated by systems/)
// ---------------------------------------------------------------------------------------------

export type QuestCategory = 'main' | 'side' | 'secret';
/** Parts of the game day: morning 6:00-11:00, midday 11:00-17:00, evening 17:00-20:00, night 20:00-6:00. */
export type TimePart = 'morning' | 'midday' | 'evening' | 'night';
export type Weather = 'clear' | 'wind' | 'dust' | 'rain' | 'drizzle' | 'fog';

/** A rule about the save, written as plain data. */
export type Condition =
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { seen: string }
  /** The player has learned this piece of knowledge (data/knowledge.ts). */
  | { knows: string }
  | { seenAll: string[] }
  | { passed: string }
  | { flag: string }
  | { quest: string; is: 'active' | 'done' | 'started' }
  | { objective: string; of: string }
  | { artifact: string }
  | { codex: string }
  | { choice: string; is?: string }
  | { count: 'artifacts' | 'codex' | 'quests' | 'secrets' | 'achievements' | 'sources'; area?: string; atLeast: number }
  | { allQuests: string; category?: QuestCategory }
  | { allSources: string }
  | { allArtifacts: string }
  | { best: string; atLeast: number }
  | { flagsWith: string; atLeast: number }
  | { time: TimePart | TimePart[] }
  | { weather: Weather | Weather[] }
  | { xp: number };

/** Something that happens: after a conversation, a choice, a discovery or a quest. */
export type Effect =
  | { flag: string }
  | { xp: number; why: string }
  | { artifact: string }
  | { codex: string }
  | { startQuest: string }
  | { title: string }
  | { choice: string; value: string }
  | { coins: number }
  | { insight: number }
  /** Adds a piece of knowledge (data/knowledge.ts) to the save (v0.8). */
  | { learn: string };

// ---------------------------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------------------------

export type HatKind = 'turban' | 'kavuk' | 'cap' | 'hood' | 'conical' | 'scarf' | 'bork' | 'kufi' | 'mongol' | 'shaved' | 'headwrap';
export type HeldItem = 'staff' | 'scroll' | 'basket' | 'spear' | 'scales' | 'book' | 'rope' | 'reedpen' | 'kamal' | 'purse' | 'bolt';
export interface Look {
  skin: string; hair: string; robe: string; trim: string;
  hat?: HatKind; hatColor?: string; beard?: boolean; held?: HeldItem;
}

export interface DialogueChoice {
  text: string;
  /** What the NPC answers when this choice is picked. */
  reply: string[];
  effects?: Effect[];
  /** Marks an informed choice; used only for feedback wording, never to lock content. */
  good?: boolean;
}
/** The first node whose `when` holds (and whose `once` flag is unset) is spoken. */
export interface DialogueNode {
  when?: Condition;
  /** Flag set after this node has been heard; the node is then skipped. */
  once?: string;
  lines: string[];
  choices?: DialogueChoice[];
  effects?: Effect[];
  /** The speaker's expression for these lines (portrait). Default: pleased when it thanks you for a
   * finished quest, otherwise neutral. */
  mood?: Mood;
}

export type Mood = 'neutral' | 'pleased' | 'worried';

export interface Npc {
  id: string; name: string;
  /** Occupation and background, shown under the name in dialogue. */
  role: string;
  x: number; y: number; look: Look;
  /** Wander this many pixels around the home position (0 or absent = stands still). */
  wander?: number;
  /** Real historical person? Always false for Chronicle's NPCs; kept explicit for reviewers. */
  fictional: true;
  dialogue: DialogueNode[];
  /** Set after the first conversation; the default is `talked_<id>`. */
  talkFlag?: string;
  /** XP for meeting this NPC the first time (default 10). */
  meetXp?: number;
  offers?: { challengeId: string; ready: Condition };
  /** Answers to the player's basic replies; missing ones fall back to a shared default. */
  smalltalk?: Partial<Record<'how' | 'work', string>>;
  /** Only present in the world while this holds. */
  present?: Condition;
  /**
   * Where the NPC is at each part of the day (missing parts: the home spot). `area` may name an
   * interior of the same place. NPCs needed for main quests or challenges are never sent behind a
   * door that closes at that time (checked by validate.ts).
   */
  schedule?: Partial<Record<TimePart, { area?: string; x: number; y: number }>>;
}

export type IconKey =
  | 'scroll' | 'book' | 'coin' | 'tablet' | 'note' | 'tile' | 'bowl' | 'cloth' | 'kamal' | 'beads'
  | 'rope' | 'shard' | 'seal' | 'scales' | 'sparkle' | 'herb' | 'feather' | 'map' | 'lamp';

export interface ObjectDef { id: string; label: string; x: number; y: number; sourceId: string; icon: 'scroll' | 'book' | 'coin' }

/** Anything else the player can examine: clues, artifacts, notices. */
export interface FindDef {
  id: string; label: string; x: number; y: number; icon: IconKey;
  /** Card shown when examined. */
  title: string; text: string;
  effects: Effect[];
  /** Only in the world while this holds. */
  visible?: Condition;
  /** Hidden finds show only a faint glint until the player is close. */
  hidden?: boolean;
  /** After examining, the find stays but no longer glows. Default true for clues. */
  once?: boolean;
}

export interface Exit {
  id: string; label: string; x: number; y: number; to: string; spawn: [number, number];
  requires?: Condition;
  /** Shown when the exit is locked; says why and what to do. */
  locked?: string;
  /** Exit exists only while this holds (secret doors). */
  visible?: Condition;
  /** Temporarily shut (e.g. at night) while `when` holds, with a message saying when it opens. */
  closed?: { when: Condition; msg: string };
  kind?: 'road' | 'door' | 'sea';
}

export interface PropSpec { t: string; x: number; y: number }
export type Ground = 'grass' | 'sand' | 'cobble' | 'floor_wood' | 'floor_tile' | 'floor_stone' | 'carpet';
export type PathKind = 'dirt' | 'plank' | 'cobble' | 'rug';
export type PathSpec = [number, number, number, number, PathKind?];
export type Rect = [number, number, number, number];

export interface Area {
  id: string; name: string;
  /** One line: where the player is and when. Shown on arrival and in the journal. */
  blurb: string;
  /** For interiors: the outdoor area they belong to. */
  parent?: string;
  w: number; h: number; ground: Ground; seed: number;
  paths: PathSpec[]; water?: Rect[]; walls?: Rect[]; props: PropSpec[];
  npcs: Npc[]; objects: ObjectDef[]; finds: FindDef[]; exits: Exit[]; spawn: [number, number];
  grade: string; mote: number;
  /** Interiors use a closer camera and no wind motes. */
  interior?: boolean;
  /** Shown on a title card the first time the player arrives. */
  arrival?: string;
  /** Background people: not NPCs, just life. */
  crowd?: CrowdDef[];
  /** Short lines said in passing, as speech bubbles. */
  barks?: BarkDef[];
  /** Short exchanges between two characters that the player can stop and listen to. */
  talks?: TalkDef[];
  /** Animals and other small life. */
  critters?: CritterDef[];
  /** Sounds placed in the world (louder nearby) or across the whole area (no x, y). */
  sounds?: SoundDef[];
  /** Interior light: a tint over the room. */
  light?: { color: string; alpha: number };
  /** Places to sleep, eat, travel, buy clothes or hire a boat. */
  services?: ServiceDef[];
  /** Small things to use: a bench to sit on, a well to drink from, an inscription to read, a stall to look at. */
  spots?: SpotDef[];
  /** Trade goods lying about (data/goods.ts), each picked up once. */
  goods?: GoodSpot[];
  /** Sailing (port): a sandbar out in the water with someone to talk to and something to find. */
  sail?: { island: [number, number, number, number]; fisher: CrowdDef; find: FindDef; start: [number, number] };
  /** Where fireflies gather on warm nights (only where they plausibly lived). */
  fireflies?: [number, number][];
  /** Washing lines: [x, y, width]. */
  washing?: [number, number, number][];
}

export interface SpotDef { id: string; kind: 'sit' | 'drink' | 'read' | 'look'; x: number; y: number; label: string; text: string }

export interface CrowdDef {
  id: string;
  /** Plain description, e.g. "porter carrying bales". */
  role: string;
  look: Look;
  /** Walking loop. The last point leads back to the first. */
  path: [number, number][];
  /** Pixels per second (default 30). */
  speed?: number;
  /** Seconds to wait at each point (default 1.5). */
  pause?: number;
  when?: Condition;
  /** Everyday things this person says when you talk to them (first matching entry). No quest information. */
  chat?: { lines: string[]; when?: Condition }[];
  /** Carries a torch or lantern that glows at night. */
  torch?: boolean;
  /** Draw as a camel instead of a person. */
  camel?: boolean;
  /** v0.12: more camels tied in a line behind this one (a caravan string). */
  train?: number;
}
export interface BarkDef { id: string; by: string; lines: string[]; when?: Condition }
export interface TalkDef {
  id: string; a: string; b: string;
  /** Who says each line: 0 = a, 1 = b. */
  lines: [0 | 1, string][];
  when?: Condition;
  /** Applied once, after the player has heard the whole exchange. */
  effects?: Effect[];
}
/**
 * Something to pay for (or use free). bed: sleep until morning, restoring `rest` (0-1) of health;
 * food: restores `health`; travel: fast travel to visited places; tailor: buy clothes; boat: sail.
 */
export interface GoodSpot { id: string; good: string; x: number; y: number }
/** `change` (v0.10) is a money changer; `table` draws a changer's table instead of a shop (and a smaller footprint). */
export interface ServiceDef { kind: 'bed' | 'food' | 'travel' | 'tailor' | 'boat' | 'sell' | 'change'; x: number; y: number; label: string; cost: number; rest?: number; health?: number; table?: boolean }
export type CritterKind = 'bird' | 'gull' | 'cat' | 'goat' | 'horse' | 'donkey' | 'sheep' | 'chicken' | 'dog' | 'crab' | 'pigeon';
export interface CritterDef { kind: CritterKind; x: number; y: number; n?: number; when?: Condition }
/** `hall` is the quiet, echoing room tone of a large stone hall (adds an echo to the room). */
export type SoundKind = 'wind' | 'bells' | 'waves' | 'gulls' | 'rigging' | 'fountain' | 'street' | 'fire' | 'horses' | 'pigeons' | 'hall';
export interface SoundDef { kind: SoundKind; x?: number; y?: number; r?: number; vol?: number }

// ---------------------------------------------------------------------------------------------
// Progress content
// ---------------------------------------------------------------------------------------------

export interface Objective {
  id: string; text: string; done: Condition;
  optional?: boolean;
  /** Id of an NPC, object, find or exit to point the objective arrow at. */
  at?: string;
}

export interface Rewards { xp?: number; artifacts?: string[]; codex?: string[]; title?: string; flags?: string[]; coins?: number }

export interface QuestDef {
  id: string; category: QuestCategory;
  /** Area id the quest belongs to (outdoor area). */
  area: string;
  title: string;
  /** What the player is doing and why. */
  summary: string;
  /** Historical context, unlocked into the journal. */
  context: string;
  giver?: string;
  location?: string;
  /** Locked until this holds. `lockedHint` says what opens it. */
  prereq?: Condition;
  lockedHint?: string;
  /** Becomes active when this holds (default: as soon as it is unlocked, for main quests). */
  start?: Condition;
  objectives: Objective[];
  rewards: Rewards;
  /** Short line shown when the quest completes. */
  outro?: string;
}

export type Authenticity = 'real-type' | 'reconstruction' | 'illustrative';
export interface Artifact {
  id: string; name: string; icon: IconKey; area: string;
  date: string; origin: string;
  description: string; significance: string;
  /** real-type: modeled on a kind of object that survives in museums; reconstruction: rebuilt from records;
   *  illustrative: invented for the game. Always shown to the player. */
  authenticity: Authenticity;
  codex?: string;
}

export type CodexCategory = 'Empires and states' | 'People and groups' | 'Places' | 'Trade and economy' | 'Belief and culture' | 'Technology' | 'Events' | 'Historian skills';
export interface CodexEntry { id: string; title: string; category: CodexCategory; era: string; text: string; related?: string[] }

export interface Achievement { id: string; title: string; desc: string; when: Condition; icon: IconKey }
export interface TitleDef { id: string; name: string; desc: string }
export interface Cosmetic { id: string; name: string; robe: string; trim: string; hatColor: string; unlock?: Condition; hint: string }
export interface Rank { title: string; how: string; earned: Condition }
