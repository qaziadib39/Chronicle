// Course levels on screen (v0.13, phase 1): the level picker for a new game and in Settings, the
// key-idea box (before a challenge and in the journal) and the Key terms list. Rules in systems/levels.ts.
import { LEVELS, GLOSSARY, type Level, type LearnCard } from '../data/levels';
import { state, save } from '../state';
import { levelOf, keyTerms } from '../systems/levels';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e;
};

/** Three buttons, each with its one-sentence description; `pick` gets the chosen level. Keyboard and screen-reader friendly. */
export function levelPicker(pick: (l: Level, b: HTMLButtonElement) => void): HTMLElement {
  const box = make('div', '', 'levels');
  box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Choose your level');
  box.append(make('h3', 'How much do you know already?'), make('p', 'You can change this any time in Settings.', 'meta'));
  for (const l of LEVELS) {
    const b = make('button', '', 'level');
    b.append(make('b', l.name), make('span', l.who, 'meta'));
    b.setAttribute('aria-label', `${l.name}: ${l.who}`);
    b.onclick = () => pick(l.id, b);
    box.append(b);
  }
  return box;
}

/** A labelled select for Settings: changes the level of the current save. */
export function levelSetting(): HTMLElement {
  const l = make('label', '', 'setrow');
  const sel = make('select');
  for (const v of LEVELS) { const o = make('option', v.name); o.value = v.id; sel.append(o); }
  sel.value = levelOf(state);
  const note = make('span', LEVELS.find((v) => v.id === sel.value)?.who ?? '', 'meta small');
  sel.onchange = () => { state.level = sel.value as Level; save(); note.textContent = LEVELS.find((v) => v.id === sel.value)?.who ?? ''; };
  l.append(make('span', 'Course level (this save)'), sel);
  const wrap = make('div'); wrap.append(l, note);
  return wrap;
}

/** The key-idea box: who, where, when, why it matters, key terms. `open` for the top of a challenge. */
export function learnBox(c: LearnCard, open = true): HTMLElement {
  const d = make('details', '', 'learn'); d.open = open;
  d.append(make('summary', `Key idea: ${c.title}`));
  const dl = make('dl');
  for (const [k, v] of [['Who', c.who], ['Where', c.where], ['When', c.when], ['Why it matters', c.why]] as const) dl.append(make('dt', k), make('dd', v));
  d.append(dl, make('p', `Key terms: ${c.terms.map((t) => GLOSSARY[t]?.term ?? t).join(', ')} (journal, Key terms).`, 'meta small'));
  return d;
}

/** The journal's Key terms tab (Beginner level). */
export function keyTermsTab(body: HTMLElement): void {
  const terms = keyTerms(state);
  body.append(make('p', 'Words the course uses a lot, in plain language. They come up in the sources, the questions and the essays.', 'meta'));
  const search = make('input'); search.type = 'text'; search.placeholder = 'Search key terms'; search.setAttribute('aria-label', 'Search key terms');
  const list = make('dl', '', 'terms');
  const render = () => {
    const q = search.value.trim().toLowerCase();
    list.replaceChildren();
    for (const t of terms) if (!q || `${t.term} ${t.plain}`.toLowerCase().includes(q)) list.append(make('dt', t.term), make('dd', t.plain));
  };
  search.oninput = render; render();
  body.append(search, list);
}
