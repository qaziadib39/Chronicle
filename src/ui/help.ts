// The writing-help drawer. It sits beside the essay (outside the essay card), so opening, reading
// and closing it never re-renders or touches the student's draft.
import { HELP, AP_LINKS, type HelpBlock, type HelpKind } from '../data/help';
import { el } from './essay';

function block(b: HelpBlock): HTMLElement {
  if (typeof b === 'string') return el('p', b);
  if ('list' in b) { const ul = el('ul'); b.list.forEach((x) => ul.append(el('li', x))); return ul; }
  const box = el('div', undefined, 'example');
  box.append(el('div', b.label, 'exlabel'), el('div', b.example, 'extext'));
  return box;
}

/** Opens (or refocuses) the help drawer for this kind of question, expanded at the current step. */
export function openHelp(kind: HelpKind, step: number | null, opener?: HTMLElement): void {
  const modal = document.getElementById('modal')!;
  modal.querySelector('.side-panel')?.remove();
  const h = HELP[kind];
  const panel = el('aside', undefined, 'side-panel');
  panel.setAttribute('role', 'complementary');
  panel.setAttribute('aria-label', `${h.title}: writing help`);
  const head = el('div', undefined, 'sp-head');
  const close = el('button', 'Close help ✕', 'ghost mini'); close.type = 'button';
  const shut = () => { panel.remove(); modal.classList.remove('with-help'); opener?.setAttribute('aria-expanded', 'false'); opener?.focus({ preventScroll: true }); };
  close.onclick = shut;
  head.append(el('h3', h.title), close);
  panel.append(head, el('p', h.intro, 'meta'));
  const legend = el('div', undefined, 'legend');
  legend.append(el('span', 'Official rubric', 'badge official'), el('span', 'Chronicle tip', 'badge tip'));
  panel.append(legend);
  const forStep = step === null ? undefined : h.sections.find((s) => s.steps?.includes(step));
  for (const s of h.sections) {
    const d = el('details', undefined, s.official ? 'official' : 'tipsec');
    d.open = s === forStep || (!forStep && s.official === true);
    const sum = el('summary');
    sum.append(el('span', s.official ? 'Official' : 'Tip', `badge ${s.official ? 'official' : 'tip'}`), document.createTextNode(` ${s.title}`));
    d.append(sum);
    s.body.forEach((b) => d.append(block(b)));
    panel.append(d);
  }
  const links = el('p', 'Read the official documents on AP Central: ', 'meta small');
  ([['Exam and scoring', AP_LINKS.exam], ['2027 exam updates', AP_LINKS.updates], ['Course and Exam Description', AP_LINKS.ced]] as [string, string][]).forEach(([t, u], i) => {
    const a = el('a', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; links.append(a); if (i < 2) links.append(document.createTextNode(' • '));
  });
  panel.append(links);
  // Escape closes the help panel wherever focus is (it never closes the essay itself).
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && panel.isConnected) { e.stopImmediatePropagation(); e.preventDefault(); shut(); } };
  document.addEventListener('keydown', onKey, true);
  new MutationObserver((_, obs) => { if (!panel.isConnected) { document.removeEventListener('keydown', onKey, true); obs.disconnect(); } }).observe(modal, { childList: true });
  modal.append(panel);
  modal.classList.add('with-help');
  opener?.setAttribute('aria-expanded', 'true');
  (forStep ? panel.querySelector('details[open] summary') as HTMLElement : close).focus({ preventScroll: true });
}

/** When the student moves to another essay step with help open, show that step's advice. */
function followStep(kind: HelpKind, step: number | null): void {
  const panel = document.querySelector('#modal .side-panel');
  if (!panel || step === null) return;
  const s = HELP[kind].sections.find((x) => x.steps?.includes(step));
  if (!s) return;
  const i = HELP[kind].sections.indexOf(s);
  const d = panel.querySelectorAll('details')[i];
  if (d && !d.open) { d.open = true; d.scrollIntoView({ block: 'nearest' }); }
}

/** The small "? Help" button placed in each writing screen. */
export function helpButton(kind: HelpKind, step: () => number | null): HTMLButtonElement {
  const b = el('button', '? Help', 'help-btn'); b.type = 'button';
  b.setAttribute('aria-label', 'Writing help: how to approach this question, and the scoring rubric');
  b.setAttribute('aria-expanded', String(!!document.querySelector('#modal .side-panel')));
  followStep(kind, step());
  // The button toggles: a second press closes the panel.
  b.onclick = () => {
    const open = document.querySelector('#modal .side-panel');
    if (open) { open.remove(); document.getElementById('modal')!.classList.remove('with-help'); b.setAttribute('aria-expanded', 'false'); }
    else openHelp(kind, step(), b);
  };
  return b;
}
