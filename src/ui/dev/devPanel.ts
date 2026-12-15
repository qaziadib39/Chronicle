// Developer overlay. Downloaded only after the team password is accepted (see ui/devUnlock.ts).
// In "copy" mode it acts on a throwaway copy of the save; in "edit" mode on the save itself. In
// both modes nothing is sent to Supabase (state.save skips the cloud during developer sessions).
// F8 or ` (backquote) shows and hides the overlay.
// v0.13: the tools are grouped into categories (data/devPanel.ts), and the panel has three views:
// folded (only the DEV tab), unfolded (a side panel) and wide (laid out like the journal, categories on
// the left). The view and the open categories are remembered in developer storage, never in the save.
import { save } from '../../state';
import type { DevApi } from '../../scenes/GameScene';
import { el } from '../essay';
import { toolSections } from './devTools';
import { coreSections } from './devCore';
import { DEV_VIEWS, DEV_UI_KEY, type DevView, type DevToolId } from '../../data/devPanel';
import { parsePrefs, groupTools, type DevPrefs } from '../../systems/devPrefs';

const btn = (label: string, fn: () => void, cls = 'mini'): HTMLButtonElement => { const b = el('button', label, cls); b.type = 'button'; b.onclick = fn; return b; };
const EDITABLE = 'input, textarea, select, [contenteditable]';

let unmount: (() => void) | null = null;

const loadPrefs = (): DevPrefs => { try { return parsePrefs(localStorage.getItem(DEV_UI_KEY)); } catch { return parsePrefs(null); } };
const storePrefs = (p: DevPrefs): void => { try { localStorage.setItem(DEV_UI_KEY, JSON.stringify(p)); } catch { /* private mode: not remembered */ } };

export function mountDevPanel(api: DevApi): void {
  unmount?.();
  const prefs = loadPrefs();
  const root = el('aside'); root.id = 'devpanel'; root.setAttribute('aria-label', 'Developer tools');
  const toggle = btn('DEV ◂', () => setView(prefs.view === 'folded' ? 'unfolded' : 'folded'), 'devtoggle');
  toggle.setAttribute('aria-label', 'Show or fold the developer tools');
  const body = el('div', undefined, 'devbody');
  root.append(toggle, body);
  document.body.append(root);
  const after = () => { save(); api.refresh(); render(); };
  let held = false;

  /** The wide view covers the game, so the game stops reading keys while it is open. */
  function setView(v: DevView): void {
    prefs.view = v; storePrefs(prefs);
    root.classList.toggle('collapsed', v === 'folded');
    root.classList.toggle('wide', v === 'landscape');
    toggle.textContent = v === 'folded' ? 'DEV ▸' : 'DEV ◂';
    toggle.setAttribute('aria-expanded', String(v !== 'folded'));
    if ((v === 'landscape') !== held) { held = v === 'landscape'; api.holdInput(held); }
    render();
    (body.querySelector('.devviews button[aria-pressed="true"]') as HTMLElement | null)?.focus({ preventScroll: true });
  }

  let shownArea = '';
  function render(): void {
    shownArea = api.where().area;
    const scroll = body.scrollTop;
    const openTools = [...body.querySelectorAll<HTMLDetailsElement>('.devtools > details')].filter((d) => d.open).map((d) => d.dataset.tool);
    body.replaceChildren();
    body.append(el('h3', 'Developer mode'), el('p', api.mode() === 'copy'
      ? 'Testing a copy. When you exit, the save returns exactly as it was. Nothing is sent to the cloud.'
      : 'Editing this save. Changes stay on this device; nothing is sent to the cloud during developer mode.', 'meta small'));

    // The view switcher.
    const views = el('div', undefined, 'devviews'); views.setAttribute('role', 'group'); views.setAttribute('aria-label', 'Panel view');
    for (const v of DEV_VIEWS) {
      const b = btn(v.label, () => setView(v.id), 'mini' + (prefs.view === v.id ? ' on' : ''));
      b.setAttribute('aria-pressed', String(prefs.view === v.id)); b.title = v.hint;
      views.append(b);
    }
    body.append(views, el('p', 'F8 or ` hides and shows this panel. Esc folds it.', 'meta small'));

    const all: Record<DevToolId, HTMLElement> = { ...toolSections(api, after), ...coreSections(api, after, render) };
    const groups = groupTools(all);
    const fill = (box: HTMLElement, items: [string, HTMLElement][]) => {
      const tools = el('div', undefined, 'devtools');
      for (const [id, t] of items) { t.dataset.tool = id; if (openTools.includes(id)) (t as HTMLDetailsElement).open = true; tools.append(t); }
      box.append(tools);
    };
    if (prefs.view === 'landscape') {
      // Wide: categories as a side list (tabs), the chosen category's tools beside them, like the journal.
      const wrap = el('div', undefined, 'devwide');
      const list = el('div', undefined, 'devcats'); list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Tool categories');
      const pane = el('div', undefined, 'devpane'); pane.setAttribute('role', 'tabpanel');
      const cur = groups.find((g) => g.id === prefs.tab) ?? groups[0];
      for (const g of groups) {
        const b = btn(`${g.title} (${g.items.length})`, () => { prefs.tab = g.id; storePrefs(prefs); render(); (body.querySelector('.devcats [aria-selected="true"]') as HTMLElement | null)?.focus(); }, 'tab' + (g === cur ? ' on' : ''));
        b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(g === cur));
        list.append(b);
      }
      list.addEventListener('keydown', (e) => {
        // Up and down move between categories, as in a tab list.
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const i = groups.indexOf(cur), n = groups[(i + (e.key === 'ArrowDown' ? 1 : groups.length - 1)) % groups.length];
        prefs.tab = n.id; storePrefs(prefs); render(); (body.querySelector('.devcats [aria-selected="true"]') as HTMLElement | null)?.focus();
      });
      pane.append(el('h4', cur.title));
      fill(pane, cur.items);
      wrap.append(list, pane);
      body.append(wrap);
    } else {
      // Side panel: each category is a heading that opens and closes, with its tools inside.
      for (const g of groups) {
        const d = el('details', undefined, 'devcat'); d.open = prefs.open.includes(g.id);
        d.append(el('summary', `${g.title} (${g.items.length})`));
        d.ontoggle = () => { prefs.open = d.open ? [...new Set([...prefs.open, g.id])] : prefs.open.filter((x) => x !== g.id); storePrefs(prefs); };
        fill(d, g.items);
        body.append(d);
      }
    }

    if (api.mode() === 'copy') body.append(btn('Exit developer mode (restore the save)', () => { unmount?.(); api.exitDev(); }, 'exit'));
    else body.append(
      el('p', 'Edits stay in this save and sync to the cloud the next time it saves. Undo puts the save back exactly as it was before developer mode.', 'meta small'),
      btn('Exit and keep my edits', () => { unmount?.(); api.exitDev(false); }, 'exit'),
      btn('Exit and undo my edits', () => { unmount?.(); api.exitDev(true); }, 'exit'));
    body.scrollTop = scroll;
  }

  setView(prefs.view);
  // Refresh every 1.5 s while nothing in the panel has focus, and at once when a new place has loaded
  // (the inspector and other lists belong to the place), even if a panel button still has focus.
  const timer = window.setInterval(() => {
    if (root.classList.contains('collapsed')) return;
    if (api.where().area !== shownArea || !root.matches(':focus-within')) render();
  }, 1500);
  const keys = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (e.key === 'Escape' && (root.contains(t) || held) && prefs.view !== 'folded' && !document.getElementById('qtester')) { e.preventDefault(); e.stopPropagation(); setView('folded'); toggle.focus(); return; }
    if (t?.matches(EDITABLE)) return;
    if (e.key === 'F8' || e.key === '`') { e.preventDefault(); root.classList.toggle('hidden'); }
  };
  // Typing in a panel field never moves the player: the game stops reading keys while a field has focus.
  const focusIn = (e: FocusEvent) => { if (!held && (e.target as HTMLElement | null)?.matches(EDITABLE)) api.gameKeys(false); };
  const focusOut = (e: FocusEvent) => { if (!held && (e.target as HTMLElement | null)?.matches(EDITABLE)) api.gameKeys(true); };
  document.addEventListener('keydown', keys, true);
  root.addEventListener('focusin', focusIn); root.addEventListener('focusout', focusOut);
  unmount = () => {
    window.clearInterval(timer); document.removeEventListener('keydown', keys, true);
    if (held) api.holdInput(false);
    api.gameKeys(true);
    root.remove(); unmount = null;
  };
}
