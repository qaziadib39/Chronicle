// The HTML layer over the game: HUD, dialogue, document and artifact cards, toasts and banners.
// Contains no game rules; the scene passes in what to show.
import { sfx } from '../audio';
import type { Artifact, Source } from '../data/types';
import { el } from './essay';
import { loadSettings } from './settings';
import { makeBar, coinLine } from './hudBars';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
export const reducedMotion = (): boolean => document.body.classList.contains('calm') || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

export interface HudView {
  rank: string; level: number; xp: number; into: number; perLevel: number;
  place: string; title: string | null;
  quest?: { title: string; category: string; objective: string; done: number; total: number; rewards: string };
  questsDone: number; questsTotal: number;
  /** '' normally; 'copy' or 'edit' in developer mode. */
  dev: '' | 'copy' | 'edit';
  /** Time of day and weather, in words. */
  time: string;
  bars: { health: number; stamina: number; insight: number };
  /** Money, with the region's coin name. */
  coins: string;
  /** Folded to one line (H). */
  folded: boolean;
  /** The region (crossroads, port, bazaar): the bars take its palette. */
  region: string;
}


export interface DialogueSpec {
  name: string; role?: string; portrait?: string; lines: string[];
  choices?: string[];
  /** Called with the chosen option; returns the lines spoken in reply. */
  onChoice?: (i: number) => string[];
  /** The player's portrait: shown when the player's own choice is read out before the reply. */
  player?: { name: string; portrait?: string };
  /** Voice pitch for the letter blips (varies per speaker, so voices differ). */
  pitch?: number;
  /**
   * Basic replies offered at the end of the conversation (when there is no quest choice):
   * the labels to show, and the answer to each.
   */
  smalltalk?: { options: [string, string][]; answer: (key: string) => string };
}

/** Characters per second for each text speed setting (0 = show at once). */
const CPS = { slow: 25, normal: 40, fast: 80, instant: 0 } as const;

export const AUTH_LABEL: Record<Artifact['authenticity'], string> = {
  'real-type': 'Real type of object (this one is a game replica)',
  reconstruction: 'Reconstruction from historical records',
  illustrative: 'Illustrative: invented for the game',
};

export class UI {
  modal = $('modal');
  card = $('card');
  closedAt = 0;
  keyHandler: ((e: KeyboardEvent) => void) | null = null;
  typer: number | undefined;
  /** Set by the game scene: pause movement and stop it from swallowing keystrokes while a panel is open. */
  onOpen: (() => void) | null = null;
  onClose: (() => void) | null = null;
  private returnFocus: HTMLElement | null = null;
  private toasts: string[] = [];
  private toastBusy = false;
  private toastTimer: number | undefined;

  constructor() {
    window.addEventListener('chronicle:notice', (e) => this.toast((e as CustomEvent<string>).detail));
    this.modal.setAttribute('role', 'dialog');
    this.modal.setAttribute('aria-modal', 'true');
    // Keep keyboard focus inside the open panel.
    this.modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [...this.modal.querySelectorAll<HTMLElement>('button:not([disabled]),textarea,select,input,summary,[tabindex="0"]')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  isOpen(): boolean { return this.modal.style.display === 'flex'; }
  open(label = 'Panel'): void {
    const was = this.isOpen();
    if (!was) this.returnFocus = document.activeElement as HTMLElement | null;
    this.modal.setAttribute('aria-label', label);
    this.modal.style.display = 'flex';
    if (!was) this.onOpen?.();
  }

  close(): void {
    window.clearInterval(this.typer);
    this.modal.style.display = 'none';
    this.card.innerHTML = ''; this.card.className = '';
    this.modal.querySelectorAll('.side-panel').forEach((p) => p.remove());
    this.modal.classList.remove('with-help');
    this.closedAt = performance.now();
    this.clearKeys();
    this.onClose?.();
    this.returnFocus?.focus?.({ preventScroll: true });
  }

  clearKeys(): void {
    if (this.keyHandler) { document.removeEventListener('keydown', this.keyHandler); this.keyHandler = null; }
  }

  /**
   * Keyboard shortcut for the current panel. Ignored while typing in a text field, except for
   * keys listed in `inFields` (e.g. Escape in the journal's search box).
   */
  onKeys(keys: string[], fn: (key: string) => void, inFields: string[] = []): void {
    this.clearKeys();
    this.keyHandler = (e) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !inFields.includes(e.key)) return;
      // A focused button already clicks itself on Space/Enter; don't fire twice.
      if (t?.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      if (keys.includes(e.key)) { e.preventDefault(); fn(e.key); }
    };
    document.addEventListener('keydown', this.keyHandler);
  }
  onAdvance(fn: () => void): void { this.onKeys(['e', 'E', ' ', 'Enter'], fn); }

  button(label: string, fn: () => void, cls = ''): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label; b.className = cls; b.onclick = () => { sfx.click(); fn(); };
    return b;
  }

  /**
   * Plays a conversation line by line, then offers choices if there are any. Esc closes at once.
   * `done` receives the index of the chosen option (or null).
   */
  /**
   * A conversation: the speaker's portrait beside text typed letter by letter with a soft blip per
   * letter. E, Space, Enter or a tap shows the whole line; pressing again goes on. Screen readers and
   * Reduce motion get each line whole, at once.
   */
  showDialogue(spec: DialogueSpec, done: (choice: number | null) => void): void {
    let lines = spec.lines, who: ('npc' | 'player')[] = lines.map(() => 'npc');
    let i = 0, chosen: number | null = null, finished = false;
    const finish = () => { if (finished) return; finished = true; window.clearInterval(this.typer); this.close(); done(chosen); };
    const render = () => {
      window.clearInterval(this.typer);
      this.card.innerHTML = ''; this.card.className = 'dlgcard';
      const mine = who[i] === 'player' && spec.player;
      const wrap = el('div', undefined, 'dlg' + (mine ? ' me' : ''));
      const portrait = mine ? spec.player!.portrait : spec.portrait;
      if (portrait) { const img = document.createElement('img'); img.src = portrait; img.alt = ''; wrap.append(img); }
      const box = el('div'); box.style.flex = '1';
      box.append(el('h3', mine ? spec.player!.name : spec.name));
      if (!mine && spec.role) box.append(el('div', spec.role, 'role'));
      const full = lines[i], last = i === lines.length - 1;
      const p = el('p'); p.setAttribute('aria-hidden', 'true');
      const said = el('span', full, 'sr-only'); said.setAttribute('aria-live', 'polite');
      box.append(p, said);
      wrap.append(box);
      const asking = last && chosen === null && !!spec.choices?.length;
      const chatting = last && !asking && !!spec.smalltalk;
      const cps = reducedMotion() ? 0 : CPS[loadSettings().textSpeed];
      let n = 0, typing = cps > 0;
      const next = () => {
        if (typing) { window.clearInterval(this.typer); p.textContent = full; typing = false; showChoices(); return; }
        if (asking) return;
        if (last) finish(); else { i++; render(); }
      };
      const choiceBox = el('div', undefined, 'choices');
      const showChoices = () => {
        if (chatting && !choiceBox.childElementCount) {
          // Small talk: the player's line, then the answer, then back to these replies.
          for (const [key, label] of spec.smalltalk!.options) choiceBox.append(this.button(label, () => {
            if (key === 'bye') { finish(); return; }
            lines = spec.player ? [label, spec.smalltalk!.answer(key)] : [spec.smalltalk!.answer(key)];
            who = spec.player ? ['player', 'npc'] : ['npc'];
            i = 0; render();
          }, 'opt small'));
          return;
        }
        if (!asking || choiceBox.childElementCount) return;
        spec.choices!.forEach((c, k) => choiceBox.append(this.button(c, () => {
          chosen = k;
          const reply = spec.onChoice?.(k) ?? [];
          // The player's own words first (with their portrait), then the reply.
          lines = spec.player ? [c, ...reply] : reply; who = spec.player ? ['player', ...reply.map(() => 'npc' as const)] : reply.map(() => 'npc' as const);
          i = 0;
          if (lines.length) render(); else finish();
        }, 'opt')));
        (choiceBox.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true });
      };
      if (typing) {
        const started = performance.now();
        this.typer = window.setInterval(() => {
          const want = Math.min(full.length, Math.floor(((performance.now() - started) / 1000) * cps));
          for (; n < want; n++) if (/[A-Za-z0-9\u00C0-\u024F]/.test(full[n]) && n % 2 === 0) sfx.blip(mine ? 1.15 : spec.pitch ?? 1);
          p.textContent = full.slice(0, n);
          if (n >= full.length) { window.clearInterval(this.typer); typing = false; showChoices(); }
        }, 30);
      } else p.textContent = full;
      const step = el('div', `${i + 1} / ${lines.length}`, 'meta small');
      this.card.append(wrap, choiceBox);
      const row = el('div', undefined, 'nav');
      const btn = this.button(asking ? 'Skip' : last ? (chatting ? 'Goodbye' : 'Close') : 'Next ▸', asking ? () => { if (typing) next(); } : next);
      if (asking) btn.hidden = true;
      row.append(btn, step);
      this.card.append(row);
      // A tap anywhere on the text does the same as E.
      wrap.addEventListener('click', next);
      if (!typing) showChoices();
      this.onKeys(['e', 'E', ' ', 'Enter', 'Escape'], (k) => { if (k === 'Escape') finish(); else next(); });
      if (!asking) btn.focus({ preventScroll: true });
    };
    this.open(`Conversation with ${spec.name}`); render();
  }

  showSource(s: Source, done: () => void, isNew = false): void {
    this.card.innerHTML = ''; this.card.className = 'parch';
    const tag = el('div', isNew ? 'PRIMARY SOURCE • NEW' : 'PRIMARY SOURCE', 'stamp');
    const h = el('h3', s.title);
    const meta = el('div', `${s.kind} • ${s.author} • ${s.place}, ${s.date}`, 'meta');
    const q = el('blockquote', s.text);
    const pov = el('p', undefined, 'pov');
    pov.append(el('b', 'Point of view: '), document.createTextNode(s.pov));
    const close = () => { this.close(); done(); };
    this.card.append(tag, h, meta, q, pov);
    if (s.note) {
      const note = el('p', undefined, 'note');
      note.append(el('b', 'History note: '), document.createTextNode(s.note));
      this.card.append(note);
    }
    const btn = this.button('Close', close);
    this.card.append(btn);
    this.open(s.title); this.onKeys(['e', 'E', ' ', 'Enter', 'Escape'], close);
    btn.focus({ preventScroll: true });
  }

  /** A discovery in the world: a clue, a notice, or an artifact. */
  showFind(title: string, text: string, artifact: Artifact | undefined, icon: string | undefined, done: () => void): void {
    this.card.innerHTML = ''; this.card.className = 'parch';
    if (artifact) this.card.append(el('div', 'ARTIFACT FOUND', 'stamp'));
    const h = el('div', undefined, 'findhead');
    if (icon) { const img = document.createElement('img'); img.src = icon; img.alt = ''; img.className = 'icon'; h.append(img); }
    h.append(el('h3', artifact?.name ?? title));
    this.card.append(h);
    text.split('\n\n').forEach((t) => this.card.append(el('p', t)));
    if (artifact) this.card.append(artifactDetails(artifact));
    const close = () => { this.close(); done(); };
    const btn = this.button('Close', close);
    this.card.append(btn);
    this.open(artifact?.name ?? title); this.onKeys(['e', 'E', ' ', 'Enter', 'Escape'], close);
    btn.focus({ preventScroll: true });
  }

  /** Simple message with one button. */
  showMessage(title: string, body: string[], done: () => void = () => {}): void {
    this.card.innerHTML = ''; this.card.className = '';
    this.card.append(el('h3', title));
    body.forEach((b) => this.card.append(el('p', b)));
    const close = () => { this.close(); done(); };
    const btn = this.button('OK', close); this.card.append(btn);
    this.open(title); this.onKeys(['Escape', 'Enter', ' ', 'e', 'E'], close); btn.focus({ preventScroll: true });
  }

  /** A short list of choices (travel, shops). Disabled options say why in their note. */
  showMenu(title: string, intro: string, options: { label: string; note?: string; disabled?: boolean; act: () => void }[], extra?: HTMLElement): void {
    this.card.innerHTML = ''; this.card.className = '';
    this.card.append(el('h3', title), el('p', intro, 'meta'));
    if (extra) this.card.append(extra);
    for (const o of options) {
      const b = this.button(o.label, () => o.act(), 'opt');
      b.disabled = !!o.disabled;
      this.card.append(b);
      if (o.note) this.card.append(el('div', o.note, 'meta small'));
    }
    const close = this.button('Close', () => this.close(), 'ghost');
    this.card.append(close);
    this.open(title); this.onKeys(['Escape'], () => this.close());
    (this.card.querySelector('button:not([disabled])') as HTMLElement | null)?.focus({ preventScroll: true });
  }

  /** Called when the player folds or unfolds the HUD with its button. */
  onFold?: () => void;

  renderHud(v: HudView): void {
    const hud = $('hud');
    hud.replaceChildren();
    hud.classList.toggle('folded', v.folded);
    const fold = this.button(v.folded ? '▸' : '▾', () => this.onFold?.(), 'fold');
    fold.setAttribute('aria-label', v.folded ? 'Show the full panel (H)' : 'Fold the panel (H)');
    fold.setAttribute('aria-expanded', String(!v.folded));
    // Bars: icon, colour, segments and a number, so colour is never the only cue (hudBars.ts).
    const bars = el('div', undefined, 'bars');
    this.barUpdaters = (['health', 'stamina', 'insight'] as const).map((key) => {
      const b = makeBar(key, v.bars[key], v.region, reducedMotion());
      bars.append(b.el);
      return [key, b.update] as const;
    });
    const coins = coinLine(v.coins, v.region);
    if (v.folded) {
      const line = el('div', `\u{1F4CD} ${v.place}`, 'where');
      line.prepend(fold);
      const time = el('div', v.time, 'sub'); time.id = 'hudtime';
      hud.append(line, time, bars, coins);
      if (v.dev) hud.append(el('div', 'DEV', 'devtag'));
      return;
    }
    const h = el('h4', v.rank);
    h.prepend(fold);
    h.append(el('span', `Lv ${v.level} • ${v.xp} XP`));
    const bar = el('div'); bar.id = 'xpbar';
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Progress to next level');
    bar.setAttribute('aria-valuenow', String(v.into)); bar.setAttribute('aria-valuemax', String(v.perLevel));
    const fill = el('div'); fill.id = 'xpfill'; fill.style.width = `${(v.into / v.perLevel) * 100}%`; bar.append(fill);
    const where = el('div', `\u{1F4CD} ${v.place}`, 'where');
    const time = el('div', v.time, 'sub'); time.id = 'hudtime';
    hud.append(h);
    if (v.title) hud.append(el('div', `“${v.title}”`, 'ttl'));
    hud.append(bar, where, time, bars, coins);
    if (v.quest) {
      const q = el('div', `${v.quest.category === 'main' ? '◆' : v.quest.category === 'side' ? '◇' : '✦'} ${v.quest.title}`, 'q');
      const obj = el('div', `▸ ${v.quest.objective}`, 'obj');
      const meta = el('div', `${v.quest.done}/${v.quest.total} done${v.quest.rewards ? ` • Reward: ${v.quest.rewards}` : ''}`, 'sub');
      hud.append(q, obj, meta);
    } else hud.append(el('div', 'No active quest. Explore, or open the journal (J).', 'sub'));
    hud.append(el('div', `Quests ${v.questsDone}/${v.questsTotal} • J Journal • H Fold • M Mute`, 'sub'));
    if (v.dev) hud.append(el('div', v.dev === 'copy' ? 'DEV • testing a copy (F8 tools)' : 'DEV • editing this save (F8 tools)', 'devtag'));
  }

  /** Updates the bars without redrawing the HUD (stamina changes every frame while sprinting). */
  setBars(b: HudView['bars']): void {
    for (const [key, update] of this.barUpdaters) update(b[key]);
  }
  private barUpdaters: (readonly ['health' | 'stamina' | 'insight', (v: number) => void])[] = [];

  /** Updates the time-of-day line without redrawing the HUD. */
  setTime(text: string): void {
    const t = document.getElementById('hudtime');
    if (t && t.textContent !== text) t.textContent = text;
  }

  prompt(text: string | null): void {
    const p = $('prompt');
    p.style.display = text ? 'block' : 'none';
    if (text && p.textContent !== text) p.textContent = text;
  }

  /**
   * Queued notifications, so several rewards at once are all seen. `urgent` messages (a locked
   * road, a warning) replace whatever is showing instead of waiting in line.
   */
  toast(msg: string, urgent = false): void {
    if (urgent) { this.toasts.unshift(msg); window.clearTimeout(this.toastTimer); this.nextToast(); return; }
    if (this.toasts.length > 6) this.toasts.shift();
    this.toasts.push(msg);
    if (!this.toastBusy) this.nextToast();
  }
  private nextToast(): void {
    const t = $('toast');
    const msg = this.toasts.shift();
    if (msg === undefined) { this.toastBusy = false; t.style.display = 'none'; return; }
    this.toastBusy = true;
    t.textContent = msg; t.style.display = 'block';
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    this.toastTimer = window.setTimeout(() => this.nextToast(), this.toasts.length ? 1700 : 2800);
  }

  /** Large celebration banner for quests, level-ups, achievements and unlocks. */
  banner(title: string, sub: string, kind: 'quest' | 'level' | 'achievement' | 'unlock' | 'secret' | 'challenge'): void {
    let b = document.getElementById('banner');
    if (!b) { b = el('div'); b.id = 'banner'; b.setAttribute('role', 'status'); $('wrap').append(b); }
    const item = el('div', undefined, `bn ${kind}`);
    item.append(el('div', { quest: 'QUEST COMPLETE', level: 'LEVEL UP', achievement: 'ACHIEVEMENT', unlock: 'NEW PATH OPEN', secret: 'SECRET DISCOVERED', challenge: 'CHALLENGE PASSED' }[kind], 'bk'), el('div', title, 'bt'));
    if (sub) item.append(el('div', sub, 'bs'));
    b.append(item);
    window.setTimeout(() => item.classList.add('out'), 3200);
    window.setTimeout(() => item.remove(), 3800);
  }
}

export function artifactDetails(a: Artifact): HTMLElement {
  const box = el('div', undefined, 'artifact');
  const rows: [string, string][] = [['Date', a.date], ['Origin', a.origin], ['What it is', a.description], ['Why it matters', a.significance]];
  for (const [k, v] of rows) { const p = el('p'); p.append(el('b', `${k}: `), document.createTextNode(v)); box.append(p); }
  box.append(el('p', AUTH_LABEL[a.authenticity], `auth ${a.authenticity}`));
  return box;
}
