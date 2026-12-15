// The shared Web Audio graph: one context and three buses (effects, ambience, music), each with
// its own volume from the device settings. Everything is synthesized; there are no audio files.
// In environments without Web Audio (tests, very old browsers) every call quietly does nothing.
import { loadSettings, onSettings, type Settings } from '../ui/settings';

export interface Buses { ctx: AudioContext; master: GainNode; fx: GainNode; amb: GainNode; music: GainNode }
let buses: Buses | null = null;
let tried = false;

export function audio(): Buses | null {
  if (buses || tried) return buses;
  tried = true;
  const A = (globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext });
  const C = A.AudioContext ?? A.webkitAudioContext;
  if (!C) return null;
  try {
    const ctx = new C();
    const master = ctx.createGain(), fx = ctx.createGain(), amb = ctx.createGain(), music = ctx.createGain();
    fx.connect(master); amb.connect(master); music.connect(master); master.connect(ctx.destination);
    buses = { ctx, master, fx, amb, music };
    applyVolumes(loadSettings());
    onSettings(applyVolumes);
  } catch { buses = null; }
  return buses;
}

function applyVolumes(s: Settings): void {
  if (!buses) return;
  const t = buses.ctx.currentTime;
  buses.master.gain.setTargetAtTime(s.muted ? 0 : 1, t, 0.05);
  buses.fx.gain.setTargetAtTime(s.effects, t, 0.05);
  buses.amb.gain.setTargetAtTime(s.ambience * 0.8, t, 0.1);
  buses.music.gain.setTargetAtTime(s.music * 0.5, t, 0.1);
}

const noiseCache: Record<string, AudioBuffer> = {};
/** A 2-second looping noise buffer: white, pink-ish or brown (deep rumble). */
export function noise(kind: 'white' | 'pink' | 'brown'): AudioBuffer | null {
  const b = audio();
  if (!b) return null;
  if (noiseCache[kind]) return noiseCache[kind];
  const len = b.ctx.sampleRate * 2, buf = b.ctx.createBuffer(1, len, b.ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0, p0 = 0, p1 = 0, p2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w * 0.5;
    else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    else { p0 = 0.997 * p0 + 0.03 * w; p1 = 0.985 * p1 + 0.06 * w; p2 = 0.95 * p2 + 0.17 * w; d[i] = (p0 + p1 + p2 + w * 0.05) * 0.35; }
  }
  return (noiseCache[kind] = buf);
}

/** A short enveloped tone on a bus. */
export function tone(bus: 'fx' | 'music' | 'amb', f: number, at: number, dur: number, type: OscillatorType = 'triangle', vol = 0.07, glideTo?: number, pan = 0): void {
  const b = audio();
  if (!b) return;
  const c = b.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type;
  const s = Math.max(c.currentTime, c.currentTime + at);
  o.frequency.setValueAtTime(f, s);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, s + dur);
  g.gain.setValueAtTime(0.0001, s);
  g.gain.linearRampToValueAtTime(vol, s + Math.min(0.02, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  let out: AudioNode = g;
  if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); out = p; }
  o.connect(g); out.connect(b[bus]);
  o.start(s); o.stop(s + dur + 0.05);
}

/** A short burst of filtered noise (footsteps, hoof clops, crackles, drum hits). */
export function burst(bus: 'fx' | 'music' | 'amb', at: number, dur: number, freq: number, q = 1, vol = 0.1, type: BiquadFilterType = 'bandpass', pan = 0): void {
  const b = audio(), buf = noise('white');
  if (!b || !buf) return;
  const c = b.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  const s = c.currentTime + at;
  g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  src.connect(f); f.connect(g);
  let out: AudioNode = g;
  if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); out = p; }
  out.connect(b[bus]);
  src.start(s, Math.random() * 1.5); src.stop(s + dur + 0.02);
}
