// The end-of-day ledger (E3, after Papers, Please): at dawn after sleeping, a short page of what
// the day held. Coins in and out are counted as they change; the rest is compared with the morning.
import type { State } from '../state';
import { REG } from '../data/registry';
import { SOURCES } from '../data/content';
import { KNOWLEDGE } from '../data/knowledge';
import { trackedQuest, nextObjective } from './quests';

export interface DayMark { examined: string[]; codex: string[]; knowledge: string[] }
export interface CoinFlow { earned: number; spent: number; last: number | null }

export const markDay = (s: State): DayMark => ({ examined: [...s.examined], codex: [...s.codex], knowledge: [...s.knowledge] });
export const newFlow = (): CoinFlow => ({ earned: 0, spent: 0, last: null });

/** Call with the current coins whenever convenient (every frame is fine). */
export function noteCoins(f: CoinFlow, coins: number): void {
  if (f.last !== null && coins > f.last) f.earned += coins - f.last;
  if (f.last !== null && coins < f.last) f.spent += f.last - coins;
  f.last = coins;
}

/** The ledger's lines. Plain and kind: it lists, it never judges. */
export function dayLedger(start: DayMark, s: State, flow: CoinFlow): string[] {
  const read = s.examined.filter((id) => !start.examined.includes(id) && SOURCES[id]).map((id) => SOURCES[id].title);
  const learned = [
    ...s.knowledge.filter((k) => !start.knowledge.includes(k)).map((k) => KNOWLEDGE[k]),
    ...s.codex.filter((c) => !start.codex.includes(c)).map((c) => `Encyclopedia: ${REG.codexById[c]?.title ?? c}`),
  ];
  const lines = [
    `Coins: ${flow.earned} earned, ${flow.spent} spent. You have ${s.coins}.`,
    read.length ? `Sources read: ${read.join('; ')}.` : 'Sources read: none today.',
    learned.length ? `Learned: ${learned.join(' ')}` : 'Learned: nothing new written down today.',
  ];
  const q = trackedQuest(s, s.area), o = q && nextObjective(q, s);
  const who = o?.at && REG.areas.flatMap((a) => a.npcs).find((n) => n.id === o.at);
  if (q && who) lines.push(`${who.name} is waiting on you (${q.title}).`);
  else if (q && o) lines.push(`Still to do: ${o.text} (${q.title}).`);
  return lines;
}
