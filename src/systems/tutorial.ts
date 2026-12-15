// The first-minute tutorial (Roadmap M1): move, talk, journal, the quest arrow, one step at a time,
// learned by doing. Skippable, and never shown again once finished or skipped. Pure.
export interface TutorialSeen { moved: number; talked: boolean; journal: boolean; msInStep: number }

export const TUTORIAL = [
  { id: 'move', text: 'Move with WASD or the arrow keys (on a touch screen, use the pad).' },
  { id: 'talk', text: 'Walk up to someone with a ! over their head and press E or Space to talk.' },
  { id: 'journal', text: 'Press J (or the Journal button) to open your journal and see your quests.' },
  { id: 'arrow', text: 'The gold arrow beside you points to your next objective. Follow it when you are ready.' },
] as const;

/** Whether the current step is done, given what the player has done since it began. */
export function stepDone(step: number, seen: TutorialSeen): boolean {
  switch (TUTORIAL[step]?.id) {
    case 'move': return seen.moved >= 48;
    case 'talk': return seen.talked;
    case 'journal': return seen.journal;
    case 'arrow': return seen.msInStep >= 7000;
    default: return true;
  }
}

/** Only brand-new players get the tutorial; anyone who has played already is past it. */
export const wantsTutorial = (s: { flags: Record<string, boolean>; xp: number }): boolean =>
  !s.flags.tutorial_done && s.xp === 0 && !Object.keys(s.flags).some((k) => k.startsWith('talked_'));
