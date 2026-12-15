// Recorded sounds (SFXMint, CC0, AI-generated). The vault's "Sound Library" note lists 23 picks
// downloaded a few a day; this table lists all of them. Set `ready: true` once the file is in
// public/sounds/. A sound that isn't ready, or fails to load, falls back to the code-made sound,
// so adding the next file is a data change only. Sources and hashes: SOUNDS.md.
import type { SoundKind } from './types';

export type SoundEvent =
  | 'bed_wind' | 'bed_waves' | 'bed_street' | 'bed_fountain' | 'bed_fire' | 'bed_hall' | 'bed_boat'
  | 'gull' | 'camel' | 'pigeons' | 'rigging' | 'horse' | 'chicken' | 'dog' | 'cat' | 'sheep'
  | 'step_sand' | 'step_stone' | 'step_wood' | 'door' | 'coins' | 'oar' | 'page';

export interface SoundFile {
  file: string; page: string; ready: boolean;
  /** Level relative to the bus (0..1). */
  vol?: number;
  /** Loops: seconds of crossfade at the seam (the file plays again before it ends). */
  loop?: number;
  /** Short cuts from a longer recording (footsteps): play this many seconds from a random point. */
  slice?: number;
  /**
   * v0.13: where each step starts (s), measured with ffmpeg. Slices start at one of these, so a cut never
   * lands in the silence between steps (the stone and wood files are mostly silence).
   */
  cues?: number[];
}

const P = 'https://sfxmint.com/sounds/';
export const SOUND_FILES: Record<SoundEvent, SoundFile> = {
  bed_waves: { file: 'port-surf-loop.mp3', page: P + 'ambience-ocean-54', ready: true, vol: 0.7, loop: 1.5 },
  bed_wind: { file: 'crossroads-wind-loop.mp3', page: P + 'desert-wind-03', ready: true, vol: 0.6, loop: 1.5 },
  bed_street: { file: 'istanbul-street-murmur-loop.mp3', page: P + 'busy-market-crowd-murmur-walla-01', ready: true, vol: 0.45, loop: 2 },
  gull: { file: 'port-gull.mp3', page: P + 'seagull-call-04', ready: true, vol: 0.35 },
  camel: { file: 'crossroads-camel.mp3', page: P + 'camel-grumble-01', ready: true, vol: 0.35 },
  pigeons: { file: 'istanbul-pigeons.mp3', page: P + 'pigeon-coo-01', ready: true, vol: 0.4 },
  // v0.11: -33.2 LUFS, quiet, so louder here; it is placed at the fountain and swells as you come close.
  bed_fountain: { file: 'istanbul-fountain-loop.mp3', page: P + 'fountain-water-splash', ready: true, vol: 0.9, loop: 1 },
  bed_fire: { file: 'indoor-fire-loop.mp3', page: P + 'short-fireplace-crackle', ready: true, vol: 0.5, loop: 0.8 }, // -22.8 LUFS, like the surf
  bed_hall: { file: 'indoor-stone-hall-loop.mp3', page: P + 'ambience-room-tone-53', ready: true, vol: 0.55, loop: 1.5 }, // -32.7 LUFS room tone, kept faint
  // v0.13: the footsteps and rigging are in. Loudness (ebur128): sand -18.1, stone -21.3, wood -33.5 (quiet, so louder here), rigging -18.4 LUFS.
  step_sand: { file: 'footsteps-sand.mp3', page: P + 'footsteps-sand-01', ready: true, vol: 0.3, slice: 0.3, cues: [0.14, 0.35, 0.66, 0.89, 1.2, 1.4, 1.62, 1.85, 2.04, 2.24] },
  step_stone: { file: 'footsteps-stone.mp3', page: P + 'footsteps-stone-01', ready: true, vol: 0.35, slice: 0.3, cues: [0, 0.45, 0.67, 1.19] },
  step_wood: { file: 'footsteps-wood.mp3', page: P + 'footsteps-across-a-wooden-bridge', ready: true, vol: 0.9, slice: 0.3, cues: [0.66, 1.35, 1.92, 2.34] },
  rigging: { file: 'port-rigging-creak.mp3', page: P + 'ship-creak-03', ready: true, vol: 0.3 },
  door: { file: 'door-creak.mp3', page: P + 'door-creak-63', ready: false, vol: 0.5 },
  coins: { file: 'coins-clink.mp3', page: P + 'coins-clinking-01', ready: false, vol: 0.5, slice: 1.2 },
  oar: { file: 'oar-splash.mp3', page: P + 'rowing-oar-stroke-01', ready: false, vol: 0.45, slice: 1.5 },
  horse: { file: 'horse-whinny.mp3', page: P + 'horse-neigh-03', ready: false, vol: 0.3 },
  page: { file: 'page-turn.mp3', page: P + 'paper-fabric-page-turn-03', ready: false, vol: 0.4, slice: 0.8 },
  chicken: { file: 'chicken.mp3', page: P + 'hen-cluck-02', ready: false, vol: 0.3 },
  dog: { file: 'dog-bark-distant.mp3', page: P + 'animal-dog-bark-25', ready: false, vol: 0.15 },
  cat: { file: 'cat-meow.mp3', page: P + 'animal-cat-meow-34', ready: false, vol: 0.3 },
  sheep: { file: 'sheep-bleat.mp3', page: P + 'sheep-bleat-02', ready: false, vol: 0.3 },
  bed_boat: { file: 'boat-water-loop.mp3', page: P + 'water-lapping-04', ready: false, vol: 0.5, loop: 1 },
};

/** Which recorded bed, if any, plays for an ambience kind. Bells stay code-made (no file has them). */
export const BED_FOR: Partial<Record<SoundKind, SoundEvent>> = {
  wind: 'bed_wind', waves: 'bed_waves', street: 'bed_street', fountain: 'bed_fountain', fire: 'bed_fire', hall: 'bed_hall',
};

/** The file sound for an event when it is ready, else null (play the code-made sound). */
export const fileFor = (e: SoundEvent): SoundFile | null => (SOUND_FILES[e].ready ? SOUND_FILES[e] : null);
