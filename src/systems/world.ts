// Time of day and weather. Pure, apart from the current weather, which is device-local ambience
// (not saved) and set by the scene.
import type { Area, TimePart, Weather } from '../data/types';
import type { State } from '../state';
import { NIGHT_LIGHT } from '../data/lighting';

/** One game day lasts 13 real minutes. */
export const REAL_SECONDS_PER_DAY = 13 * 60;
export const MINUTES_PER_SECOND = 1440 / REAL_SECONDS_PER_DAY;

export const PARTS: TimePart[] = ['morning', 'midday', 'evening', 'night'];
/** Start minute of each part. */
export const PART_START: Record<TimePart, number> = { morning: 360, midday: 660, evening: 1020, night: 1200 };

export function partOf(clock: number): TimePart {
  const m = ((clock % 1440) + 1440) % 1440;
  if (m >= 360 && m < 660) return 'morning';
  if (m >= 660 && m < 1020) return 'midday';
  if (m >= 1020 && m < 1200) return 'evening';
  return 'night';
}

export const clockText = (clock: number): string => {
  const m = Math.floor(((clock % 1440) + 1440) % 1440);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};

export const PART_LABEL: Record<TimePart, string> = { morning: 'Morning', midday: 'Midday', evening: 'Evening', night: 'Night' };

/**
 * Moves the clock on by `ms` of real time. With the day cycle switched off, time stays at midday
 * (11:00 to 17:00) so schedules stay at their daytime places.
 */
export function advanceClock(s: State, ms: number, cycleOn: boolean): void {
  if (!cycleOn) { s.clock = 720; return; }
  s.clock = (s.clock + (ms / 1000) * MINUTES_PER_SECOND) % 1440;
}

/** How dark the outdoors is, 0 (noon) to 1 (deep night). Smooth, for lighting. */
/** Draw order of the light layers (v0.11): the night darkness, then the time-of-day colour grade,
 * then the lights. The grade used to be an HTML layer over the whole game, and because it multiplies
 * (it can only darken) it dimmed the lamps too, which made night light look muffled. */
export const LIGHT_DEPTH = { dark: 9500, grade: 9550, light: 9600 } as const;

/** How strongly lights show at a given darkness (0 day .. 1 night). */
export const lightAlpha = (dark: number): number => Math.min(NIGHT_LIGHT.maxAlpha, Math.max(0, dark) * NIGHT_LIGHT.maxAlpha);

export function darkness(clock: number): number {
  const h = (((clock % 1440) + 1440) % 1440) / 60;
  if (h >= 7 && h <= 17) return 0;
  if (h > 17 && h < 21) return (h - 17) / 4;
  if (h >= 21 || h < 5) return 1;
  return 1 - (h - 5) / 2; // 5:00-7:00 dawn
}

/** Sun direction for shadows: -1 morning (shadows fall west) to +1 evening (shadows fall east). */
export const sunSide = (clock: number): number => Math.max(-1, Math.min(1, (clock / 60 - 12) / 6));

// ---- weather (ambience; not saved)
let weather: Weather = 'clear';
export const currentWeather = (): Weather => weather;
export function setWeather(w: Weather): void { weather = w; }

/**
 * Possible weather per place, with weights. Checked against each place's climate:
 * - Tabriz sits on a dry, windy plateau; dust-laden wind is common.
 * - The Swahili coast has heavy seasonal rains that arrive as tropical downpours.
 * - Istanbul gets winter drizzle, and fog is frequent over the Bosphorus.
 */
export const WEATHER: Record<string, [Weather, number][]> = {
  crossroads: [['clear', 6], ['wind', 3], ['dust', 1]],
  port: [['clear', 7], ['rain', 2]],
  bazaar: [['clear', 6], ['drizzle', 2], ['fog', 2]],
};

export function rollWeather(region: string, rand: () => number = Math.random): Weather {
  const opts = WEATHER[region] ?? [['clear', 1]];
  let r = rand() * opts.reduce((n, [, w]) => n + w, 0);
  for (const [w, n] of opts) { r -= n; if (r <= 0) return w; }
  return 'clear';
}

/** Wind strength 0..1 and direction (+1 east, -1 west) for banners and sails. */
export const windOf = (w: Weather): { strength: number; dir: number } =>
  w === 'dust' ? { strength: 1, dir: 1 } : w === 'wind' ? { strength: 0.7, dir: 1 } : w === 'rain' ? { strength: 0.6, dir: -1 } : w === 'drizzle' ? { strength: 0.3, dir: -1 } : { strength: 0.15, dir: 1 };

/** What the ground is made of at a point, for footstep sounds. */
export function surfaceAt(a: Pick<Area, 'paths' | 'ground'>, x: number, y: number): 'soft' | 'stone' | 'wood' | 'sand' | 'carpet' {
  for (let i = a.paths.length - 1; i >= 0; i--) {
    const [px, py, pw, ph, k = 'dirt'] = a.paths[i];
    if (x >= px && x < px + pw && y >= py && y < py + ph) return k === 'cobble' ? 'stone' : k === 'plank' ? 'wood' : k === 'rug' ? 'carpet' : 'soft';
  }
  return a.ground === 'sand' ? 'sand' : a.ground === 'grass' ? 'soft' : a.ground === 'floor_wood' ? 'wood' : a.ground === 'carpet' ? 'carpet' : 'stone';
}
