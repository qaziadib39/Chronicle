// Turns an animal to face the way it is going, from the way its drawing faces (data/facing.ts).
import { DRAWN_FACING } from '../data/facing';
import type { CritterKind } from '../data/types';

/** The flipX an animal should have when moving by dx; small or zero moves keep the current one. */
export function flipFor(kind: CritterKind | 'camel', dx: number, current: boolean): boolean {
  const f = DRAWN_FACING[kind];
  if (f === 'none') return false;
  if (Math.abs(dx) <= 0.5) return current;
  return f === 'right' ? dx < 0 : dx > 0;
}
