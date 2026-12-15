// Shared helpers for the living-world content (crowds, schedules, overheard talk).
import type { Area, HatKind, HeldItem, Look, Npc } from '../types';

export interface Life extends Pick<Area, 'arrival' | 'crowd' | 'barks' | 'talks' | 'critters' | 'sounds' | 'light' | 'washing' | 'fireflies' | 'services' | 'sail' | 'spots' | 'goods'> {
  /** NPC schedules, by NPC id (merged into the NPC definitions). */
  schedules?: Record<string, NonNullable<Npc['schedule']>>;
}

/** A background person's look. */
export const L = (skin: string, robe: string, trim: string, hat?: HatKind, hatColor?: string, held?: HeldItem, beard = false): Look =>
  ({ skin, hair: '#2b1a12', robe, trim, hat, hatColor, held, beard });

export const DAY = { not: { time: 'night' } } as const;
