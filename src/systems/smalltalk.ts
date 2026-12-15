// The player's basic replies (Hello, How are you?, What do you do here?) and what people answer.
// Data per NPC can override the answers; everyone else uses these defaults.
import type { Condition, CrowdDef, Npc } from '../data/types';
import type { State } from '../state';
import { evaluate } from './conditions';
import { partOf, currentWeather } from './world';

export type Reply = 'hello' | 'how' | 'work';
export const REPLIES: [Reply | 'bye', string][] = [['hello', 'Hello.'], ['how', 'How are you?'], ['work', 'What do you do here?'], ['bye', 'Goodbye.']];

/** Greetings in each place's main language, as a visitor would hear them. */
const GREET: Record<string, string> = { crossroads: 'Salam, traveler.', port: 'Karibu, welcome.', bazaar: 'Selam, traveler.' };

const PEOPLES = new Set(['Arab', 'Swahili', 'Gujarati', 'Venetian', 'Genoese', 'Mughal', 'Ottoman', 'Persian', 'Armenian', 'Uyghur', 'Mongol', 'Greek', 'Buddhist', 'Nestorian', 'Sufi', 'Jewish', 'Christian', 'Chinese', 'Indian', 'Turkish']);
const article = (role: string) => (/^[aeiou]/i.test(role) ? 'an' : 'a');

export function smalltalkAnswer(r: Reply, who: { name?: string; role: string; smalltalk?: Npc['smalltalk'] }, region: string, s: State): string {
  const custom = r !== 'hello' ? who.smalltalk?.[r] : undefined;
  if (custom) return custom;
  if (r === 'hello') return `${GREET[region] ?? GREET.crossroads}${who.name ? ` I am ${who.name}.` : ''}`;
  if (r === 'how') {
    const w = currentWeather(), part = partOf(s.clock);
    if (w === 'rain' || w === 'drizzle') return 'Damp. This rain gets into everything.';
    if (w === 'dust') return 'The dust is in my teeth. Otherwise, well enough.';
    if (part === 'night') return 'Tired. It is late, and I should be asleep.';
    if (part === 'morning') return 'Well, thank God. The day is young.';
    return 'Well enough, thank God. Busy.';
  }
  const role = who.role.split(/[,(]/)[0].trim();
  // Lower-case the role ("Harbormaster" -> "harbormaster") but not a people's name ("Arab navigator").
  const first = role.split(' ')[0];
  const r2 = PEOPLES.has(first) ? role : first.charAt(0).toLowerCase() + role.slice(1);
  return `I am ${article(r2)} ${r2}. It keeps me busy.`;
}

/** What a background person says first: their first chat entry whose rule holds. */
export function chatLines(c: CrowdDef, s: State): string[] {
  const hit = (c.chat ?? []).find((x) => evaluate(x.when as Condition | undefined, s));
  return hit?.lines ?? ['Hm? Oh, good day to you.'];
}
