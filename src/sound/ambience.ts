// Ambient sound for each place, synthesized from filtered noise and short tones.
// Sources placed at a point (x, y, r) get louder as the player approaches and pan left/right;
// sources without a position fill the whole place. Indoors, the outdoor sounds of the region keep
// playing quietly through a low-pass filter, so they sound muffled behind the walls.
import type { Area, SoundDef, SoundKind, Weather } from '../data/types';
import { audio, noise, tone, burst } from './engine';
import { windOf } from '../systems/world';
import { BED_FOR, fileFor } from '../data/sounds';
import { FileLoop, load, loaded, playFile } from './files';

interface Bed {
  def: SoundDef; gain: GainNode; pan?: StereoPannerNode; base: number; src?: AudioBufferSourceNode; lfo?: OscillatorNode; muffled: boolean; next: number;
  /** A recorded bed (data/sounds.ts) with the code-made noise as its fallback until it loads or if it fails. */
  file?: { loop: FileLoop; lvl: GainNode; depth?: GainNode; level: number; event: Parameters<typeof loaded>[0] };
}

/** Continuous noise beds: [noise colour, filter type, frequency, Q, level]. Event sounds have none. */
const BEDS: Partial<Record<SoundKind, ['white' | 'pink' | 'brown', BiquadFilterType, number, number, number]>> = {
  wind: ['brown', 'bandpass', 420, 0.6, 0.5],
  waves: ['brown', 'lowpass', 520, 0.5, 0.65],
  street: ['pink', 'bandpass', 700, 0.5, 0.18],
  fountain: ['white', 'bandpass', 2600, 0.8, 0.12],
  fire: ['brown', 'lowpass', 320, 0.7, 0.35],
  hall: ['pink', 'bandpass', 300, 0.4, 0.06],
};

export class Ambience {
  private beds: Bed[] = [];
  private filter?: BiquadFilterNode;
  private echo?: DelayNode;
  private rain?: { gain: GainNode; src: AudioBufferSourceNode };
  private weather: Weather = 'clear';
  private crickets = 0;
  private region = '';
  private outdoors = true;

  /** Builds the sounds for an area (stops the previous ones). */
  setArea(a: Area, parent: Area | undefined, weather: Weather): void {
    this.stop();
    const b = audio();
    if (!b) return;
    const c = b.ctx;
    this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass';
    this.filter.frequency.value = a.interior ? 650 : 20000;
    this.filter.connect(b.amb);
    // A large stone hall: the room tone and everything else in it comes back as a soft echo.
    if ((a.sounds ?? []).some((x) => x.kind === 'hall')) {
      const d = c.createDelay(1), fb = c.createGain();
      d.delayTime.value = 0.21; fb.gain.value = 0.38;
      this.filter.connect(d); d.connect(fb); fb.connect(d); fb.connect(b.amb);
      this.echo = d;
    }
    this.outdoors = !a.interior;
    this.region = parent?.id ?? a.id;
    const own = a.sounds ?? [];
    const outside = a.interior ? (parent?.sounds ?? []).filter((s) => s.x === undefined).map((s) => ({ ...s, vol: (s.vol ?? 1) * 0.45 })) : [];
    for (const def of own) this.add(def, false);
    for (const def of outside) this.add(def, true);
    this.weather = weather;
    this.setWeather(weather);
  }

  private add(def: SoundDef, muffled: boolean): void {
    const b = audio()!, c = b.ctx;
    const gain = c.createGain(); gain.gain.value = 0;
    let pan: StereoPannerNode | undefined;
    if (def.x !== undefined && c.createStereoPanner) { pan = c.createStereoPanner(); gain.connect(pan); pan.connect(this.filter!); }
    else gain.connect(this.filter!);
    const bed: Bed = { def, gain, pan, base: def.vol ?? 1, muffled, next: c.currentTime + 1 + Math.random() * 3 };
    const spec = BEDS[def.kind];
    const buf = spec && noise(spec[0]);
    if (spec && buf) {
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = spec[1]; f.frequency.value = spec[2]; f.Q.value = spec[3];
      const lvl = c.createGain(); lvl.gain.value = spec[4];
      src.connect(f); f.connect(lvl); lvl.connect(gain);
      // Slow swells: surf for waves, gusts for wind.
      let depth: GainNode | undefined;
      if (def.kind === 'waves' || def.kind === 'wind') {
        const lfo = c.createOscillator();
        depth = c.createGain();
        lfo.frequency.value = def.kind === 'waves' ? 0.13 : 0.07; depth.gain.value = spec[4] * 0.6;
        lfo.connect(depth); depth.connect(lvl.gain); lfo.start(); bed.lfo = lfo;
      }
      src.start(0, Math.random() * 1.9); bed.src = src;
      const ev = BED_FOR[def.kind];
      if (ev && fileFor(ev)) {
        void load(ev);
        bed.file = { loop: new FileLoop(ev, gain), lvl, depth, level: spec[4], event: ev };
      }
    }
    this.beds.push(bed);
  }

  setWeather(w: Weather): void {
    this.weather = w;
    const b = audio();
    if (!b) return;
    const wet = w === 'rain' ? 0.55 : w === 'drizzle' ? 0.2 : 0;
    if (wet && !this.rain) {
      const buf = noise('white'); if (!buf) return;
      const c = b.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), gain = c.createGain();
      src.buffer = buf; src.loop = true; f.type = 'highpass'; f.frequency.value = 1400; gain.gain.value = 0;
      src.connect(f); f.connect(gain); gain.connect(this.filter ?? b.amb); src.start();
      this.rain = { gain, src };
    }
    if (this.rain) this.rain.gain.gain.setTargetAtTime(this.outdoors ? wet : wet * 0.6, b.ctx.currentTime, 1.5);
  }

  /** Called every frame with the player's position and how dark it is (0 day to 1 night). */
  update(px: number, py: number, darkness: number): void {
    const b = audio();
    if (!b || !this.beds.length) return;
    const t = b.ctx.currentTime;
    const wind = windOf(this.weather).strength;
    for (const bed of this.beds) {
      const d = bed.def;
      let v = bed.base;
      if (d.x !== undefined) {
        const r = d.r ?? 300, dist = Math.hypot(px - d.x, py - (d.y ?? 0));
        v *= Math.max(0, 1 - dist / r) ** 1.4;
        bed.pan?.pan.setTargetAtTime(Math.max(-0.8, Math.min(0.8, (d.x - px) / r)), t, 0.2);
      }
      if (d.kind === 'wind') v *= 0.4 + wind;
      if (d.kind === 'street' || d.kind === 'bells' || d.kind === 'horses') v *= 1 - 0.75 * darkness;
      bed.gain.gain.setTargetAtTime(v, t, 0.3);
      if (bed.file) {
        // Recorded bed once loaded; the code-made noise keeps playing only while it loads or if it failed.
        const have = !!loaded(bed.file.event);
        if (loaded(bed.file.event) !== null) bed.file.loop.tick();
        bed.file.lvl.gain.setTargetAtTime(have ? 0 : bed.file.level, t, 0.6);
        bed.file.depth?.gain.setTargetAtTime(have ? 0 : bed.file.level * 0.6, t, 0.6);
      }
      if (!BEDS[d.kind] && v > 0.02 && t > bed.next) this.event(bed, v, t);
    }
    // Crickets on the dry plateau at night.
    if (this.region === 'crossroads' && this.outdoors && darkness > 0.6 && t > this.crickets) {
      this.crickets = t + 0.6 + Math.random() * 1.4;
      const f = 4200 + Math.random() * 600;
      for (let i = 0; i < 3; i++) tone('amb', f, i * 0.07, 0.04, 'sine', 0.012 * darkness, undefined, Math.random() - 0.5);
    }
  }

  /** Occasional sounds: camel bells, gull cries, creaking rigging, horses. */
  private event(bed: Bed, v: number, t: number): void {
    const pan = bed.pan?.pan.value ?? (Math.random() - 0.5) * 0.6;
    switch (bed.def.kind) {
      case 'bells': {
        const f = 1300 + Math.random() * 700;
        for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) tone('amb', f * (i % 2 ? 1.06 : 1), i * 0.32, 0.5, 'sine', 0.03 * v, undefined, pan);
        bed.next = t + 3 + Math.random() * 6; break;
      }
      case 'gulls':
        tone('amb', 1500 + Math.random() * 400, 0, 0.35, 'triangle', 0.025 * v, 1000, pan);
        tone('amb', 1600 + Math.random() * 300, 0.4, 0.3, 'triangle', 0.02 * v, 1100, pan);
        bed.next = t + 4 + Math.random() * 7; break;
      case 'rigging':
        // v0.13: the recorded creak when it has loaded (4 s long, so spaced further apart); else the code-made one.
        if (playFile('rigging', 'amb', { vol: v, pan, rate: 0.9 + Math.random() * 0.2 })) { bed.next = t + 7 + Math.random() * 8; break; }
        tone('amb', 90 + Math.random() * 50, 0, 0.6, 'sawtooth', 0.012 * v, 70 + Math.random() * 40, pan);
        bed.next = t + 3 + Math.random() * 5; break;
      case 'pigeons':
        // Two soft falling coos.
        tone('amb', 520 + Math.random() * 60, 0, 0.32, 'sine', 0.03 * v, 430, pan);
        tone('amb', 500 + Math.random() * 60, 0.38, 0.45, 'sine', 0.025 * v, 400, pan);
        bed.next = t + 3 + Math.random() * 5; break;
      case 'horses':
        for (let i = 0; i < 4; i++) burst('amb', i * 0.18 + (i % 2) * 0.05, 0.06, 600, 2, 0.06 * v, 'bandpass', pan);
        bed.next = t + 5 + Math.random() * 8; break;
      default: bed.next = t + 10;
    }
  }

  /** Fades the place's sounds out over about a second (so moving between places crossfades). */
  stop(): void {
    const b = audio(), t = b?.ctx.currentTime ?? 0;
    const old = { beds: this.beds, rain: this.rain, filter: this.filter, echo: this.echo };
    for (const bed of old.beds) {
      bed.gain.gain.setTargetAtTime(0, t, 0.25);
      bed.file?.loop.stop();
      try { bed.src?.stop(t + 1.2); bed.lfo?.stop(t + 1.2); } catch { /* already stopped */ }
    }
    if (old.rain) { old.rain.gain.gain.setTargetAtTime(0, t, 0.25); try { old.rain.src.stop(t + 1.2); } catch { /* ignore */ } }
    setTimeout(() => {
      for (const bed of old.beds) bed.gain.disconnect();
      old.rain?.gain.disconnect(); old.filter?.disconnect(); old.echo?.disconnect();
    }, 1300);
    this.rain = undefined; this.echo = undefined; this.beds = [];
  }
}

export const ambience = new Ambience();
