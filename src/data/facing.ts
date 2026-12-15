// Which way each animal drawing faces as drawn (gfx/animalArt.ts, gfx/animalArt2.ts). One table, used
// by every walker, so a redraw that turns an animal round is fixed in one place (v0.12 tester bug:
// the one-hump camel was redrawn facing right in v0.11 but the caravan code still assumed left).
import type { CritterKind } from './types';

export type Facing = 'right' | 'left' | 'none';

export const DRAWN_FACING: Record<CritterKind | 'camel', Facing> = {
  camel: 'right', sheep: 'right', dog: 'right', horse: 'right', donkey: 'right', goat: 'right', cat: 'right',
  chicken: 'right', pigeon: 'right', bird: 'right', gull: 'right',
  crab: 'none', // crabs walk sideways: never flipped
};
