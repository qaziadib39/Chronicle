// Device settings (not synced, not part of the save): text size, reduced motion, the day cycle and
// sound volumes. Used by the title screen and by the in-game settings panel (journal tab).
export interface Settings {
  text: 'normal' | 'large' | 'larger'; calm: boolean;
  /** Time of day passes (about 13 real minutes per game day). Off = always midday. */
  dayCycle: boolean;
  music: number; ambience: number; effects: number; muted: boolean;
  /** Exam mode: real AP timers on challenges (off by default), with extended time. */
  examMode: boolean; extraTime: 1 | 1.5 | 2;
  /** Assist: rule out a wrong multiple-choice option after one miss instead of two in a row. */
  strongHints: boolean;
  /** How fast dialogue text appears, and how loud the letter blips are (part of effects). */
  textSpeed: 'slow' | 'normal' | 'fast' | 'instant'; blip: number;
  /** The HUD panel folded to one line (H). */
  hudFolded: boolean;
  /** Ask to go full screen when the player chooses a subject. */
  fullscreen: boolean;
}
const KEY = 'chronicle-settings';
export const DEFAULT_SETTINGS: Settings = { text: 'normal', calm: false, dayCycle: true, music: 0.5, ambience: 0.6, effects: 0.8, muted: false, examMode: false, extraTime: 1, textSpeed: 'normal', blip: 0.5, hudFolded: false, fullscreen: true, strongHints: false };

const vol = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : d);

export function loadSettings(): Settings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    return {
      text: s.text === 'large' || s.text === 'larger' ? s.text : 'normal', calm: !!s.calm,
      dayCycle: s.dayCycle !== false,
      music: vol(s.music, DEFAULT_SETTINGS.music), ambience: vol(s.ambience, DEFAULT_SETTINGS.ambience), effects: vol(s.effects, DEFAULT_SETTINGS.effects),
      muted: !!s.muted,
      examMode: !!s.examMode, strongHints: !!s.strongHints, extraTime: s.extraTime === 1.5 || s.extraTime === 2 ? s.extraTime : 1,
      textSpeed: s.textSpeed === 'slow' || s.textSpeed === 'fast' || s.textSpeed === 'instant' ? s.textSpeed : 'normal',
      blip: vol(s.blip, DEFAULT_SETTINGS.blip), hudFolded: !!s.hudFolded, fullscreen: s.fullscreen !== false,
    };
  } catch { return { ...DEFAULT_SETTINGS }; }
}
export function saveSettings(s: Settings): void { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }

const listeners: ((s: Settings) => void)[] = [];
/** Called whenever settings change (the audio engine and the scene listen). */
export function onSettings(fn: (s: Settings) => void): void { listeners.push(fn); }

export function applySettings(s: Settings): void {
  document.body.classList.toggle('text-large', s.text === 'large');
  document.body.classList.toggle('text-larger', s.text === 'larger');
  document.body.classList.toggle('calm', s.calm);
  listeners.forEach((f) => f(s));
}

/** Changes one setting, saves and applies it. */
export function updateSettings(patch: Partial<Settings>): Settings {
  const s = { ...loadSettings(), ...patch };
  saveSettings(s); applySettings(s);
  return s;
}

/** The settings controls, as a form. Every control has a visible label. */
export function settingsForm(): HTMLElement {
  const s = loadSettings();
  const box = document.createElement('div'); box.className = 'setform';
  const row = (label: string, control: HTMLElement) => {
    const l = document.createElement('label'); l.className = 'setrow';
    const t = document.createElement('span'); t.textContent = label;
    l.append(t, control); box.append(l);
  };
  const size = document.createElement('select');
  ([['normal', 'Normal'], ['large', 'Large'], ['larger', 'Larger']] as const).forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; size.append(o); });
  size.value = s.text;
  size.onchange = () => updateSettings({ text: size.value as Settings['text'] });
  row('Text size', size);
  const check = (label: string, key: 'calm' | 'dayCycle' | 'muted' | 'examMode' | 'fullscreen' | 'strongHints') => {
    const c = document.createElement('input'); c.type = 'checkbox'; c.checked = s[key];
    c.onchange = () => updateSettings({ [key]: c.checked });
    row(label, c);
  };
  check('Reduce motion', 'calm');
  check('Day and night cycle', 'dayCycle');
  check('Go full screen when I choose a subject', 'fullscreen');
  const speed = document.createElement('select');
  ([['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']] as const).forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; speed.append(o); });
  speed.value = s.textSpeed;
  speed.onchange = () => updateSettings({ textSpeed: speed.value as Settings['textSpeed'] });
  row('Dialogue text speed', speed);
  const slider = (label: string, key: 'music' | 'ambience' | 'effects' | 'blip') => {
    const r = document.createElement('input'); r.type = 'range'; r.min = '0'; r.max = '100'; r.step = '5';
    r.value = String(Math.round(s[key] * 100));
    r.setAttribute('aria-valuetext', `${r.value} percent`);
    r.oninput = () => { r.setAttribute('aria-valuetext', `${r.value} percent`); updateSettings({ [key]: Number(r.value) / 100 }); };
    row(label, r);
  };
  slider('Music volume', 'music');
  slider('Ambience volume', 'ambience');
  slider('Effects volume', 'effects');
  slider('Dialogue blip volume', 'blip');
  check('Mute all sound (M)', 'muted');
  check('Exam mode: real AP timers on challenges', 'examMode');
  const extra = document.createElement('select');
  ([['1', 'Standard time'], ['1.5', 'Time and a half'], ['2', 'Double time']] as const).forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; extra.append(o); });
  extra.value = String(s.extraTime);
  extra.onchange = () => updateSettings({ extraTime: Number(extra.value) as Settings['extraTime'] });
  row('Exam mode time', extra);
  check('Assist: stronger hints', 'strongHints');
  const assist = document.createElement('p'); assist.className = 'meta small';
  assist.textContent = 'Assists, in plain words: in a multiple-choice question, one wrong answer is crossed out after two misses in a row; with stronger hints it is crossed out after your first miss. Exam mode time gives longer timers. Assists never lower your score or what you earn.';
  box.append(assist);
  const note = document.createElement('p'); note.className = 'meta small';
  note.textContent = "Your system's reduced-motion setting is also respected. Settings stay on this device.";
  box.append(note);
  return box;
}
