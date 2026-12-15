// How the developer panel is organised (v0.13: it had grown into one long list). Each tool has an id;
// each category lists its tools in order. A test checks that every tool the panel builds is in exactly
// one category. To add a tool: build it in src/ui/dev/, give it an id in its builder, list the id here.

export type DevView = 'folded' | 'unfolded' | 'landscape';
export const DEV_VIEWS: { id: DevView; label: string; hint: string }[] = [
  { id: 'folded', label: 'Fold', hint: 'Only the DEV tab shows.' },
  { id: 'unfolded', label: 'Side panel', hint: 'A narrow panel on the right, the game still playable beside it.' },
  { id: 'landscape', label: 'Wide', hint: 'A wide window like the journal (J): categories on the left, tools on the right. The game waits while it is open.' },
];

/** Every tool the panel builds. The builders are typed with these ids, so the compiler catches a tool left out. */
export const DEV_TOOLS = ['world', 'travel', 'jump', 'time', 'player', 'quests', 'play', 'saves', 'environment', 'animals',
  'academic', 'qtester', 'frq', 'mcaudit', 'coverage', 'look', 'sound', 'inspector', 'conditions', 'events', 'perf'] as const;
export type DevToolId = (typeof DEV_TOOLS)[number];

export interface DevCategory { id: string; title: string; tools: DevToolId[] }

export const DEV_CATEGORIES: DevCategory[] = [
  { id: 'move', title: 'Getting around', tools: ['world', 'travel', 'jump', 'time'] },
  { id: 'progress', title: 'Player and progress', tools: ['player', 'quests', 'play', 'saves'] },
  { id: 'world', title: 'People, animals and places', tools: ['environment', 'animals'] },
  { id: 'questions', title: 'Questions and essays', tools: ['academic', 'qtester', 'frq', 'mcaudit', 'coverage'] },
  { id: 'art', title: 'Art and sound', tools: ['look', 'sound'] },
  { id: 'debug', title: 'Debugging', tools: ['inspector', 'conditions', 'events', 'perf'] },
];

/** Where the panel remembers its view and open categories: developer storage only, never the save. */
export const DEV_UI_KEY = 'chronicle-dev-ui';
