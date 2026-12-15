// Procedural background music, different for each region and time of day.
//
// The music is INSPIRED BY the broad sound of each region's traditions; it is not a reproduction
// of any real piece, and it is not an authentic performance practice. Real Persian, Swahili-coast
// and Ottoman music uses intervals smaller than a semitone; here the scales are simplified to
// ordinary 12-tone notes so they can be synthesized simply. Instruments are only suggested:
//   - crossroads (Ilkhanate Persia): a drone, a plucked long-necked lute (like the tanbur) and
//     a frame drum (daf), in a scale close to the Persian dastgah of Shur, simplified.
//   - port (Swahili coast): bright plucked notes and a hand drum, in a five-note scale. Little is
//     known about how 15th-century Swahili coast music sounded, so this is a game choice, not a
//     reconstruction.
//   - bazaar (Ottoman Istanbul): a breathy end-blown flute (like the ney) over a drone, in a scale
//     close to makam Hijaz, simplified, with a small kettle-drum pattern (like the kudum).
// Generated live a few notes at a time, so there are no music files to download.
import type { TimePart } from '../data/types';
import { audio, tone, burst } from './engine';

interface Style { root: number; scale: number[]; beat: number; voice: 'pluck' | 'flute' | 'marimba'; drum: number[]; drone: boolean }
const STYLES: Record<string, Style> = {
  crossroads: { root: 146.83, scale: [0, 1, 3, 5, 7, 8, 10, 12], beat: 0.42, voice: 'pluck', drum: [1, 0, 0, 1, 0, 1], drone: true },
  port: { root: 196, scale: [0, 2, 4, 7, 9, 12, 14], beat: 0.3, voice: 'marimba', drum: [1, 0, 1, 1, 0, 1, 0, 0], drone: false },
  bazaar: { root: 164.81, scale: [0, 1, 4, 5, 7, 8, 10, 12], beat: 0.5, voice: 'flute', drum: [1, 0, 0, 0, 1, 0, 1, 0], drone: true },
};

export class Music {
  private style?: Style;
  private next = 0;
  private step = 0;
  private pos = 3;
  private part: TimePart = 'morning';
  private quiet = false;
  private drone?: { oscs: OscillatorNode[]; gain: GainNode };
  private level?: GainNode;

  setRegion(region: string, interior: boolean): void {
    const b = audio();
    if (!b) return;
    const st = STYLES[region];
    if (st === this.style && interior === this.quiet) return;
    this.stopDrone();
    this.style = st; this.quiet = interior;
    if (!st) return;
    this.level?.disconnect();
    this.level = b.ctx.createGain(); this.level.gain.value = interior ? 0.6 : 1; this.level.connect(b.music);
    if (st.drone) {
      const c = b.ctx, gain = c.createGain(), f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 600; gain.gain.value = 0;
      const oscs = [st.root / 2, (st.root * 3) / 4].map((fr) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); return o; });
      f.connect(gain); gain.connect(this.level);
      gain.gain.setTargetAtTime(0.018, c.currentTime, 2);
      this.drone = { oscs, gain };
    }
    this.next = b.ctx.currentTime + 0.5;
  }

  setPart(p: TimePart): void { this.part = p; }

  /** Schedules the next few notes. Called every frame; cheap when nothing is due. */
  tick(): void {
    const b = audio();
    const st = this.style;
    if (!b || !st || !this.level) return;
    const c = b.ctx;
    const slow = this.part === 'night' ? 1.6 : this.part === 'evening' ? 1.25 : 1;
    while (this.next < c.currentTime + 0.25) {
      const at = this.next - c.currentTime;
      const beat = this.step % st.drum.length;
      // Fewer notes at night; a phrase rests every few bars.
      const rest = (Math.floor(this.step / 16) % 4 === 3) || Math.random() < (this.part === 'night' ? 0.6 : 0.3);
      if (!rest) {
        this.pos = Math.max(0, Math.min(st.scale.length - 1, this.pos + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        const lift = this.part === 'morning' ? 2 : this.part === 'night' ? 0.5 : 1;
        const f = st.root * lift * 2 ** (st.scale[this.pos] / 12);
        this.note(st.voice, f, Math.max(0, at), st.beat * slow);
      }
      if (st.drum[beat] && this.part !== 'night' && !this.quiet) burst('music', Math.max(0, at), 0.12, beat === 0 ? 120 : 240, 1.5, beat === 0 ? 0.09 : 0.05, 'lowpass');
      this.step++;
      this.next += st.beat * slow;
    }
  }

  private note(voice: Style['voice'], f: number, at: number, len: number): void {
    if (voice === 'pluck') { tone('music', f, at, 0.5, 'triangle', 0.045); tone('music', f * 2, at, 0.18, 'square', 0.008); }
    else if (voice === 'marimba') { tone('music', f, at, 0.35, 'sine', 0.06); tone('music', f * 4, at, 0.06, 'sine', 0.012); }
    else {
      // Flute: slow attack and a little vibrato.
      const b = audio()!, c = b.ctx, o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain();
      const s = c.currentTime + at, d = len * 1.8;
      o.type = 'sine'; o.frequency.value = f; v.frequency.value = 5; vg.gain.value = f * 0.008;
      v.connect(vg); vg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.04, s + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(g); g.connect(this.level!);
      o.start(s); v.start(s); o.stop(s + d + 0.05); v.stop(s + d + 0.05);
      burst('music', at, d * 0.5, 1800, 0.5, 0.006, 'bandpass');
    }
  }

  /** A short rising phrase and a louder swell, when a quest is completed. */
  swell(): void {
    const b = audio(), st = this.style;
    if (!b || !st || !this.level) return;
    const t = b.ctx.currentTime;
    this.level.gain.cancelScheduledValues(t);
    this.level.gain.setTargetAtTime(1.8, t, 0.2);
    this.level.gain.setTargetAtTime(this.quiet ? 0.6 : 1, t + 2.5, 1);
    st.scale.slice(0, 5).forEach((s, i) => this.note(st.voice, st.root * 2 * 2 ** (s / 12), i * 0.14, 0.4));
  }

  private stopDrone(): void {
    if (!this.drone) return;
    const b = audio();
    const d = this.drone; this.drone = undefined;
    if (b) d.gain.gain.setTargetAtTime(0, b.ctx.currentTime, 0.4);
    window.setTimeout(() => { d.oscs.forEach((o) => { try { o.stop(); } catch { /* ignore */ } }); d.gain.disconnect(); }, 1500);
  }
}

export const music = new Music();
