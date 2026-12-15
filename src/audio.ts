// Sound effects. Recorded files (data/sounds.ts) play where they are ready; otherwise, and while a
// file loads or if it fails, the code-made sound plays instead. Volumes come from the device settings.
import { audio, tone, burst } from './sound/engine';
import { playFile, load } from './sound/files';
import { SOUND_FILES, type SoundEvent } from './data/sounds';
import { loadSettings, onSettings, updateSettings } from './ui/settings';

let blipVolume = loadSettings().blip;
onSettings((s) => { blipVolume = s.blip; });

export type Surface = 'soft' | 'stone' | 'wood' | 'sand' | 'carpet';

export const sfx = {
  /** First click: unlock audio and start loading the short effect files. */
  resume: () => { void audio()?.ctx.resume(); (Object.keys(SOUND_FILES) as SoundEvent[]).filter((e) => !e.startsWith('bed_')).forEach((e) => void load(e)); },
  click: () => tone('fx', 520, 0, 0.06, 'square', 0.025),
  pickup: () => [660, 880, 1320].forEach((f, i) => tone('fx', f, i * 0.07, 0.2)),
  good: () => [523, 659, 784, 1047].forEach((f, i) => tone('fx', f, i * 0.09, 0.28)),
  /** A soft click for a right answer (the short pause on a correct pick). */
  tick: () => tone('fx', 880, 0, 0.12),
  bad: () => { tone('fx', 200, 0, 0.22, 'sawtooth', 0.04); tone('fx', 150, 0.12, 0.28, 'sawtooth', 0.04); },
  level: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone('fx', f, i * 0.08, 0.35)),
  travel: () => [330, 262, 196].forEach((f, i) => tone('fx', f, i * 0.1, 0.3)),
  /** A wooden door: a low knock of the latch, then a short creak. */
  door: () => { if (playFile('door')) return; burst('fx', 0, 0.08, 180, 1.5, 0.08, 'lowpass'); tone('fx', 140, 0.06, 0.35, 'sawtooth', 0.012); tone('fx', 190, 0.12, 0.25, 'triangle', 0.015); },
  /** A splash of an oar or the bow in the water. */
  splash: () => { if (!playFile('oar', 'fx', { rate: 0.95 + Math.random() * 0.1 })) burst('fx', 0, 0.25, 900, 0.6, 0.04, 'bandpass', (Math.random() - 0.5) * 0.3); },
  /** Coins counted out: every purchase. */
  coins: () => { if (!playFile('coins')) [2600, 3100, 2800].forEach((f, i) => tone('fx', f, i * 0.07, 0.08, 'triangle', 0.02)); },
  /** An animal's call (gull, camel, hen...), quiet and from the side it is on. File only; no code fallback. */
  animal: (e: SoundEvent, pan = 0) => { playFile(e, 'amb', { pan, rate: 0.95 + Math.random() * 0.1 }); },
  /** Turning a page, when a document opens. */
  page: () => { if (playFile('page')) return; burst('fx', 0, 0.18, 3200, 0.7, 0.05, 'highpass'); burst('fx', 0.09, 0.12, 2400, 0.8, 0.035, 'highpass'); },
  /** A soft chime when an objective is done. */
  chime: () => { tone('fx', 1175, 0, 0.6, 'sine', 0.05); tone('fx', 1568, 0.08, 0.7, 'sine', 0.035); },
  /** One footstep; the sound depends on what the player walks on. */
  step: (s: Surface) => {
    const file = ({ sand: 'step_sand', stone: 'step_stone', wood: 'step_wood' } as const)[s as 'sand' | 'stone' | 'wood'];
    if (file && playFile(file, 'fx', { rate: 0.92 + Math.random() * 0.16, pan: (Math.random() - 0.5) * 0.2 })) return;
    const p = { soft: [500, 0.06, 0.05], stone: [1800, 0.05, 0.05], wood: [320, 0.07, 0.07], sand: [1100, 0.09, 0.035], carpet: [260, 0.05, 0.03] }[s];
    burst('fx', 0, p[1], p[0], 1.2, p[2], 'bandpass', (Math.random() - 0.5) * 0.2);
  },
  /** A soft blip for one typed letter of dialogue; `pitch` varies per speaker. */
  blip: (pitch = 1) => {
    const v = blipVolume;
    if (v > 0) tone('fx', 420 * pitch * (0.97 + Math.random() * 0.06), 0, 0.045, 'square', 0.018 * v);
  },
  /** A soft, happy two-note sound when petting or feeding an animal. */
  pet: () => { tone('fx', 660, 0, 0.12, 'sine', 0.03); tone('fx', 880, 0.1, 0.16, 'sine', 0.025); },
  /** Mute or unmute everything (M). Returns true when now muted. */
  toggleMute: (): boolean => updateSettings({ muted: !loadSettings().muted }).muted,
};
