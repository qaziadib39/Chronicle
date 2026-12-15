// Plays recorded sounds listed in data/sounds.ts through the existing buses. Files load lazily
// (after the first click unlocks audio) and are cached; a file that is not ready or fails to load
// returns false, so the caller plays its code-made sound instead.
import { audio } from './engine';
import { SOUND_FILES, fileFor, type SoundEvent } from '../data/sounds';

const BASE = (import.meta.env?.BASE_URL ?? '/') + 'sounds/';
const buffers: Partial<Record<SoundEvent, AudioBuffer | null>> = {};
const loading: Partial<Record<SoundEvent, Promise<AudioBuffer | null>>> = {};

/** Starts loading a file (once). Resolves to null when it is not ready or cannot load. */
export function load(e: SoundEvent): Promise<AudioBuffer | null> {
  const b = audio(), f = fileFor(e);
  if (!b || !f || typeof fetch !== 'function') return Promise.resolve(null);
  return (loading[e] ??= fetch(BASE + f.file)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((data) => b.ctx.decodeAudioData(data))
    .then((buf) => (buffers[e] = buf), () => (buffers[e] = null)));
}

/** The loaded buffer, or undefined while loading / null when it failed or isn't ready. */
export const loaded = (e: SoundEvent): AudioBuffer | null | undefined => (fileFor(e) ? buffers[e] : null);

/**
 * Plays a one-shot file now if it is loaded (and starts loading it if not). Returns false when the
 * caller should play its code-made sound instead.
 */
export function playFile(e: SoundEvent, bus: 'fx' | 'amb' = 'fx', opts: { vol?: number; rate?: number; pan?: number } = {}): boolean {
  const b = audio(), f = fileFor(e), buf = buffers[e];
  if (!b || !f) return false;
  if (!buf) { void load(e); return false; }
  const c = b.ctx, src = c.createBufferSource(), g = c.createGain(), vol = (f.vol ?? 0.5) * (opts.vol ?? 1);
  src.buffer = buf; src.playbackRate.value = opts.rate ?? 1;
  g.gain.value = vol;
  let out: AudioNode = g;
  if (opts.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = opts.pan; g.connect(p); out = p; }
  src.connect(g); out.connect(bus === 'fx' ? b.fx : b.amb);
  const t = c.currentTime;
  if (f.slice && buf.duration > f.slice) {
    // A short cut from a random point of a longer recording, faded in and out so it doesn't click.
    const at = f.cues?.length ? f.cues[Math.floor(Math.random() * f.cues.length)] : Math.random() * (buf.duration - f.slice);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.setTargetAtTime(0, t + f.slice - 0.06, 0.02);
    src.start(t, at, f.slice);
  } else src.start(t);
  return true;
}

/**
 * A looping bed made of overlapping copies, each faded in and out over the event's `loop` seconds,
 * so the seam never clicks. Call tick() every frame; stop() fades it out.
 */
export class FileLoop {
  private next = 0;
  private live: { src: AudioBufferSourceNode; g: GainNode }[] = [];
  constructor(private e: SoundEvent, private out: AudioNode) {}

  tick(): void {
    const b = audio(), buf = buffers[this.e], f = SOUND_FILES[this.e];
    if (!b || !buf) { if (buf === undefined) void load(this.e); return; }
    const c = b.ctx, t = c.currentTime, fade = Math.min(f.loop ?? 1, buf.duration / 3);
    if (t < this.next - 0.5) return;
    const start = Math.max(t, this.next), src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(f.vol ?? 0.5, start + fade);
    g.gain.setValueAtTime(f.vol ?? 0.5, start + buf.duration - fade);
    g.gain.linearRampToValueAtTime(0, start + buf.duration);
    src.connect(g); g.connect(this.out); src.start(start);
    this.live = [...this.live.filter((x) => x.src !== src).slice(-1), { src, g }];
    this.next = start + buf.duration - fade;
  }

  stop(): void {
    const b = audio();
    for (const { src, g } of this.live) {
      if (b) g.gain.setTargetAtTime(0, b.ctx.currentTime, 0.25);
      try { src.stop((b?.ctx.currentTime ?? 0) + 1.2); } catch { /* already stopped */ }
    }
    this.live = [];
  }
}
