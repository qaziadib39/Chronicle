import { cloudEnabled, restoreSession, signIn, signUp, signOut, onGuestProgress } from '../cloud';
import { state, resetProgress, hasProgress } from '../state';
import { applySettings, loadSettings, settingsForm } from './settings';
import { backdropSvg } from './backdrop';
import { canFullscreen, enterFullscreen, mountFullscreenButton } from './fullscreen';
import { AREAS } from '../data/content';
import { partOf } from '../systems/world';
import { levelPicker } from './learn';
import type { Level } from '../data/levels';
import { AP_TRADEMARK } from '../data/legal';

const SUBJECTS = [
  { id: 'apwh', name: 'AP World History: Modern', on: true },
  { id: 'apush', name: 'AP U.S. History' }, { id: 'apeuro', name: 'AP European History' },
  { id: 'apgov', name: 'AP U.S. Government' }, { id: 'apbio', name: 'AP Biology' },
  { id: 'apcalc', name: 'AP Calculus AB' }, { id: 'appsych', name: 'AP Psychology' },
];


/** `onPlay()` starts the game. Developer mode is unlocked from inside the game (see ui/devUnlock.ts). */
export async function showTitle(onPlay: () => Promise<void> | void): Promise<void> {
  const root = document.getElementById('title') as HTMLElement;
  root.style.display = 'flex';
  applySettings(loadSettings());
  let panel: HTMLElement;
  let auth: HTMLElement;
  let starting = false;

  const add = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', parent: HTMLElement = panel) => {
    const e = document.createElement(tag); e.textContent = text; parent.append(e); return e;
  };

  // Signing in on a device that has someone's guest progress: let the student decide.
  onGuestProgress((xp) => new Promise<boolean>((resolve) => {
    auth.replaceChildren();
    panel.querySelectorAll<HTMLButtonElement>('.play button').forEach((b) => (b.disabled = true));
    add('p', `This device has guest progress (${xp} XP) that isn't saved to any account. Is it yours?`, auth).className = 'fb';
    const yes = add('button', "Yes, it's mine: add it to my account", auth);
    const no = add('button', 'No, start my account fresh', auth);
    yes.onclick = () => resolve(true);
    no.onclick = () => resolve(false);
  }));

  const start = async (fresh: boolean, btn: HTMLButtonElement) => {
    if (starting) return;
    // v0.13: a new game first asks the player's level (Settings can change it later).
    if (fresh || !hasProgress()) {
      const play = panel.querySelector<HTMLElement>('.play');
      if (play && !play.querySelector('.levels')) {
        play.replaceChildren(levelPicker((l, b) => { void begin(fresh, l, b); }));
        play.querySelector<HTMLButtonElement>('.levels button')?.focus();
        return;
      }
    }
    await begin(fresh, null, btn);
  };
  const begin = async (fresh: boolean, level: Level | null, btn: HTMLButtonElement) => {
    if (starting) return;
    starting = true;
    if (fresh) resetProgress();
    if (level) state.level = level;
    state.subject = 'apwh';
    btn.disabled = true; btn.textContent = 'Loading…';
    await onPlay();
    root.style.display = 'none';
  };

  const settingsBox = (): HTMLElement => {
    const d = document.createElement('details'); d.className = 'settings';
    add('summary', 'Settings: text size, motion, sound', d);
    d.append(settingsForm());
    return d;
  };

  // Required wording for using "AP" in the title (v0.14).
  const trademark = () => { add('p', AP_TRADEMARK).className = 'meta small legal'; };

  const render = (msg = '') => {
    root.innerHTML = '';
    // The background shows the place (and time of day) of the saved game, or the crossroads for a new one.
    const place = hasProgress() ? (AREAS[state.area]?.parent ?? state.area) : 'crossroads';
    const bg = document.createElement('div'); bg.className = 'bg'; bg.innerHTML = backdropSvg(place === 'port' || place === 'bazaar' ? place : 'crossroads', partOf(state.clock)); root.append(bg);
    panel = document.createElement('div'); panel.className = 'panel'; root.append(panel);
    add('h1', 'Chronicle');
    add('p', 'Learn history by investigating it.').className = 'tag';
    if (!chosen) {
      // Step 1: choose a subject. Only AP World History is ready.
      add('h3', 'Choose a subject');
      const subj = add('div'); subj.setAttribute('role', 'group'); subj.setAttribute('aria-label', 'Subjects');
      SUBJECTS.forEach((sj) => {
        const b = add('button', sj.on ? sj.name : `${sj.name} (coming soon)`, subj);
        b.className = 'subj' + (sj.on ? ' on' : ''); b.disabled = !sj.on;
        if (sj.on) b.onclick = () => {
          chosen = true;
          // Full screen must be asked for inside the click itself.
          if (loadSettings().fullscreen && canFullscreen()) void enterFullscreen();
          render(msg);
          panel.querySelector<HTMLButtonElement>('.play button')?.focus();
        };
      });
      auth = add('div'); auth.className = 'auth';
      if (!canFullscreen()) add('p', 'Tip: on an iPhone or iPad, choose Share, then Add to Home Screen, to play without the browser bars.', auth).className = 'meta';
      panel.append(settingsBox());
      trademark();
      return;
    }
    const picked = add('p'); picked.className = 'meta';
    picked.append(`Subject: ${SUBJECTS[0].name} `);
    const change = add('button', 'Change', picked); change.className = 'subj'; change.onclick = () => { chosen = false; render(); };

    auth = add('div'); auth.className = 'auth';
    if (!cloudEnabled) {
      add('p', 'Cloud save is not set up. Progress is saved in this browser only.', auth).className = 'meta';
    } else if (email) {
      add('p', `Signed in as ${email}. Progress syncs to the cloud.`, auth).className = 'meta';
      add('button', 'Sign out', auth).onclick = async () => {
        let r = await signOut();
        if (r === 'unsaved' && confirm('Your latest progress could not be saved to the cloud. Sign out anyway? Progress since the last save will be lost on this device.')) r = await signOut(true);
        if (r === 'ok') { email = null; render('Signed out. This device is ready for the next student.'); }
        else render('Still signed in. Check your connection and try signing out again.');
      };
    } else {
      const form = add('form', '', auth);
      form.onsubmit = (e) => e.preventDefault();
      const em = add('input', '', form); em.type = 'email'; em.placeholder = 'Email'; em.autocomplete = 'username'; em.setAttribute('aria-label', 'Email');
      const pw = add('input', '', form); pw.type = 'password'; pw.placeholder = 'Password (6+ characters)'; pw.autocomplete = 'current-password'; pw.setAttribute('aria-label', 'Password');
      const go = (fn: typeof signIn, b: HTMLButtonElement) => async () => {
        b.disabled = true;
        const err = await fn(em.value.trim(), pw.value);
        if (err) { render(err); return; }
        email = await restoreSession(); render();
      };
      const si = add('button', 'Sign in', form); si.type = 'submit'; si.onclick = go(signIn, si);
      const su = add('button', 'Create account', form); su.type = 'button'; su.onclick = go(signUp, su);
      add('p', 'Or just play as a guest below. On a shared computer, sign out when you finish.', auth).className = 'meta';
    }
    if (msg) add('p', msg, auth).className = 'fb';

    const play = add('div'); play.className = 'play';
    if (hasProgress()) {
      const cont = add('button', 'Continue', play); cont.onclick = () => start(false, cont);
      const ng = add('button', 'New game', play);
      ng.onclick = () => { if (confirm('Erase your progress and start over?')) void start(true, ng); };
    } else {
      const st = add('button', 'Start', play); st.onclick = () => start(false, st);
    }
    panel.append(settingsBox());
    trademark();
  };

  let email: string | null = null;
  let chosen = false;
  mountFullscreenButton();
  render('Checking for a saved game…');
  email = await restoreSession();
  render();
}
