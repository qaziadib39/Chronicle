// The hidden way into developer mode during play. Nothing on screen hints that it exists:
//   - keyboard: with the journal open, hold Shift and type the word "chronicle";
//   - touch or mouse: with the journal open, tap its title 7 times within 4 seconds.
// Either opens a password prompt; the developer tools themselves are a separate download.
import { devAvailable, devNeedsEmail, checkDevPassword } from '../dev';
import { isDevSession } from '../state';
import type { DevApi } from '../scenes/GameScene';
import { el } from './essay';

const WORD = 'chronicle';
const journalOpen = () => !!document.querySelector('#card.journal');

export function installDevUnlock(getApi: () => DevApi): void {
  if (!devAvailable()) return;
  let typed = '';
  document.addEventListener('keydown', (e) => {
    if (!journalOpen() || isDevSession() || !e.shiftKey || e.key.length !== 1) { if (!e.shiftKey) typed = ''; return; }
    typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
    if (typed === WORD) { typed = ''; e.preventDefault(); openPrompt(getApi); }
  }, true);
  let taps: number[] = [];
  document.addEventListener('pointerdown', (e) => {
    const t = e.target as HTMLElement | null;
    if (!journalOpen() || isDevSession() || !t?.matches('#card.journal > h3')) return;
    const now = performance.now();
    taps = [...taps.filter((x) => now - x < 4000), now];
    if (taps.length >= 7) { taps = []; openPrompt(getApi); }
  }, true);
}

function openPrompt(getApi: () => DevApi): void {
  if (document.getElementById('devunlock')) return;
  const returnFocus = document.activeElement as HTMLElement | null;
  getApi().holdInput(true);
  const box = el('div'); box.id = 'devunlock';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Team access');
  const card = el('div', undefined, 'du-card');
  box.append(card);
  document.body.append(box);
  const close = () => { box.remove(); getApi().holdInput(false); returnFocus?.isConnected && returnFocus.focus({ preventScroll: true }); };
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });

  const step1 = () => {
    card.replaceChildren(el('h3', 'Team access'));
    const form = el('form');
    let email: HTMLInputElement | null = null;
    if (devNeedsEmail()) {
      email = el('input'); email.type = 'email'; email.placeholder = 'Team account email'; email.autocomplete = 'off'; email.setAttribute('aria-label', 'Team account email');
      form.append(email);
    }
    const pw = el('input'); pw.type = 'password'; pw.placeholder = 'Password'; pw.autocomplete = 'off'; pw.setAttribute('aria-label', 'Password');
    const msg = el('p', '', 'fb'); msg.hidden = true; msg.setAttribute('role', 'alert');
    const go = el('button', 'Unlock'); go.type = 'submit';
    const cancel = el('button', 'Cancel', 'ghost'); cancel.type = 'button'; cancel.onclick = close;
    form.append(pw, go, cancel);
    form.onsubmit = async (e) => {
      e.preventDefault(); go.disabled = true;
      const err = await checkDevPassword(pw.value, Date.now(), email?.value ?? '');
      pw.value = '';
      if (err) { msg.hidden = false; msg.textContent = err; go.disabled = false; pw.focus(); return; }
      step2();
    };
    card.append(form, msg);
    (email ?? pw).focus();
  };

  const step2 = () => {
    card.replaceChildren(el('h3', 'Developer mode'), el('p', 'How should developer mode treat this save?', 'meta'));
    const copy = el('button', 'Test on a copy (recommended)'); copy.type = 'button';
    copy.append(el('span', 'Your changes go to a separate copy. When you leave developer mode, this save comes back exactly as it is now.', 'du-sub'));
    const edit = el('button', 'Edit this save', 'ghost'); edit.type = 'button';
    edit.append(el('span', 'Changes stay in this save. For fixing a team member\'s own save.', 'du-sub'));
    const confirmBox = el('div'); confirmBox.hidden = true;
    const word = el('input'); word.type = 'text'; word.placeholder = 'Type EDIT to confirm'; word.setAttribute('aria-label', 'Type EDIT to confirm');
    const ok = el('button', 'Edit this save'); ok.type = 'button'; ok.disabled = true;
    word.oninput = () => { ok.disabled = word.value.trim() !== 'EDIT'; };
    confirmBox.append(word, ok);
    card.append(copy, edit, confirmBox, el('p', 'Developer mode never saves to the cloud or sends essays, in either case.', 'meta small'));
    const start = async (mode: 'copy' | 'edit') => {
      close();
      const api = getApi();
      api.enterDev(mode);
      const { mountDevPanel } = await import('./dev/devPanel');
      mountDevPanel(api);
    };
    copy.onclick = () => void start('copy');
    edit.onclick = () => { confirmBox.hidden = false; word.focus(); };
    ok.onclick = () => void start('edit');
    copy.focus();
  };
  step1();
}
