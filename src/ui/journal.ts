// The Historian's Journal: quests, collection, encyclopedia, achievements, evidence, character
// and progress report. Reads the save; changes only player choices (tracked quest, title, robe).
import { state, level, save } from '../state';
import { SOURCES, CHALLENGES, CHALLENGE_ORDER, COSMETICS, TITLE_LIST, CODEX_LIST, ARTIFACT_LIST, ACHIEVEMENT_LIST, REGIONS, AREAS, RANKS } from '../data/content';
import type { QuestCategory, QuestDef } from '../data/types';
import { REG } from '../data/registry';
import { questStatus, type QuestStatus } from '../systems/quests';
import { rankIndex } from '../systems/progress';
import { evaluate } from '../systems/conditions';
import { describeRewards } from '../systems/rewards';
import { whereabouts } from '../systems/schedule';
import { wardrobeSection, type WardrobeHooks } from './wardrobe';
import { topicsPractised } from '../data/apTags';
import { TOPICS } from '../data/apwh-framework';
import { iconURL } from '../gfx/icons';
import type { UI } from './ui';
import { artifactDetails } from './ui';
import { el } from './essay';
import { showEnding, FINAL_CHALLENGE } from './ending';
import { practiceTab } from './practiceTab';
import { archiveTab } from './archive';
import { explains, questCard } from '../systems/levels';
import { keyTermsTab, learnBox, levelSetting } from './learn';

export type Tab = 'quests' | 'search' | 'collection' | 'codex' | 'terms' | 'achievements' | 'evidence' | 'character' | 'practice' | 'report' | 'settings';
type QuestFilter = QuestCategory | 'completed';
export interface JournalHooks { onChange: () => void; /** Builds the settings form (text size, motion, day cycle, sound). */ settings?: () => HTMLElement; wardrobe?: WardrobeHooks }

const TABS: [Tab, string][] = [['quests', 'Quests'], ['search', 'Search'], ['collection', 'Collection'], ['codex', 'Encyclopedia'], ['terms', 'Key terms'], ['achievements', 'Achievements'],
  ['evidence', 'Sources'], ['character', 'Character'], ['practice', 'Practice'], ['report', 'Progress report'], ['settings', 'Settings']];
const STATUS_ICON: Record<QuestStatus, string> = { active: '◆', done: '✔', locked: '\u{1F512}', available: '○', hidden: '?' };
const STATUS_TEXT: Record<QuestStatus, string> = { active: 'Active', done: 'Completed', locked: 'Locked', available: 'Available: talk to the giver to begin', hidden: 'Undiscovered' };
const regionName = (id: string) => AREAS[id]?.name.replace(/\s*\(.*\)$/, '') ?? id;

let lastQuestFilter: QuestFilter = 'main';

export function showJournal(ui: UI, tab: Tab = 'quests', hooks: JournalHooks = { onChange: () => {} }, focusId?: string): void {
  ui.clearKeys();
  const card = ui.card;
  card.innerHTML = ''; card.className = 'journal';
  const tabs = el('div', undefined, 'tabs'); tabs.setAttribute('role', 'tablist');
  TABS.filter(([t]) => (t !== 'settings' || hooks.settings) && (t !== 'terms' || explains(state))).forEach(([t, label]) => {
    const b = ui.button(label, () => showJournal(ui, t, hooks), 'tab' + (t === tab ? ' on' : ''));
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(t === tab));
    tabs.append(b);
  });
  card.append(el('h3', "Historian's Journal"), tabs);
  const body = el('div', undefined, 'jbody');
  const again = (t: Tab, id?: string) => showJournal(ui, t, hooks, id);

  if (tab === 'quests') questsTab(ui, body, again, hooks, focusId);
  else if (tab === 'collection') collectionTab(ui, body, again, focusId);
  else if (tab === 'codex') codexTab(ui, body, again, focusId);
  else if (tab === 'terms') keyTermsTab(body);
  else if (tab === 'search') archiveTab(ui, body, again);
  else if (tab === 'achievements') achievementsTab(body);
  else if (tab === 'evidence') evidenceTab(ui, body, hooks);
  else if (tab === 'character') characterTab(ui, body, again, hooks);
  else if (tab === 'practice') practiceTab(ui, body, () => again('practice'));
  else if (tab === 'settings' && hooks.settings) body.append(el('h4', 'Your level'), levelSetting(), el('h4', 'Settings (this device)'), hooks.settings());
  else reportTab(ui, body);

  const close = ui.button('Close (J)', () => ui.close());
  card.append(body, close);
  ui.open("Historian's Journal");
  ui.onKeys(['j', 'J', 'Escape'], () => ui.close(), ['Escape']);
  (tabs.querySelector('.on') as HTMLElement | null)?.focus({ preventScroll: true });
}

function questsTab(ui: UI, body: HTMLElement, again: (t: Tab, id?: string) => void, hooks: JournalHooks, focusId?: string): void {
  const filters: [QuestFilter, string][] = [['main', 'Main'], ['side', 'Side'], ['secret', 'Secret'], ['completed', 'Completed']];
  const row = el('div', undefined, 'tabs sub');
  filters.forEach(([f, label]) => {
    const n = f === 'completed' ? REG.quests.filter((q) => questStatus(q, state) === 'done').length
      : REG.quests.filter((q) => q.category === f && questStatus(q, state) !== 'done' && questStatus(q, state) !== 'hidden').length;
    row.append(ui.button(`${label} (${n})`, () => { lastQuestFilter = f; again('quests'); }, 'tab' + (f === lastQuestFilter ? ' on' : '')));
  });
  body.append(row);
  const f = lastQuestFilter;
  const list = REG.quests.filter((q) => {
    const st = questStatus(q, state);
    if (f === 'completed') return st === 'done';
    return q.category === f && st !== 'done' && st !== 'hidden';
  });
  const order: Record<QuestStatus, number> = { active: 0, available: 1, locked: 2, done: 3, hidden: 4 };
  list.sort((a, b) => order[questStatus(a, state)] - order[questStatus(b, state)] || REGIONS.indexOf(a.area as never) - REGIONS.indexOf(b.area as never));
  const wrap = el('div', undefined, 'qsplit');
  const listBox = el('div', undefined, 'qlist');
  const detail = el('div', undefined, 'qdetail');
  const pick = (q: QuestDef) => { detail.replaceChildren(questDetail(ui, q, hooks, () => again('quests', q.id))); };
  for (const q of list) {
    const st = questStatus(q, state);
    const b = ui.button(`${STATUS_ICON[st]} ${q.title}`, () => pick(q), `opt qitem ${st}${state.tracked === q.id ? ' tracked' : ''}`);
    b.append(el('span', ` — ${regionName(q.area)}`, 'meta small'));
    listBox.append(b);
  }
  if (f === 'secret') {
    const hidden = REG.quests.filter((q) => q.category === 'secret' && questStatus(q, state) === 'hidden').length;
    listBox.append(el('p', hidden ? `${hidden} secret quest${hidden === 1 ? '' : 's'} not yet discovered. Listen to what people hint at, and look closely at the world.` : 'You have discovered every secret quest.', 'meta'));
  }
  if (!list.length && f !== 'secret') listBox.append(el('p', f === 'completed' ? 'Nothing completed yet.' : 'None right now.', 'meta'));
  wrap.append(listBox, detail);
  body.append(wrap);
  const first = list.find((q) => q.id === focusId) ?? list.find((q) => q.id === state.tracked) ?? list[0];
  if (first) pick(first);
}

function questDetail(ui: UI, q: QuestDef, hooks: JournalHooks, refresh: () => void): HTMLElement {
  const st = questStatus(q, state);
  const box = el('div');
  box.append(el('h4', q.title), el('div', `${q.category === 'main' ? 'Main quest' : q.category === 'side' ? 'Side quest' : 'Secret quest'} • ${STATUS_TEXT[st]}`, `qstatus ${st}`));
  const where = [q.giver ? `From: ${REG.areas.flatMap((a) => a.npcs).find((n) => n.id === q.giver)?.name ?? q.giver}` : '', q.location ? `Where: ${q.location}` : '', `Place: ${regionName(q.area)}`].filter(Boolean).join(' • ');
  box.append(el('div', where, 'meta small'));
  // People keep schedules: say where the giver or the next person to see is right now.
  const people = [...new Set([q.giver, ...q.objectives.filter((o) => !state.quests[q.id]?.obj.includes(o.id)).map((o) => o.at)].filter((x): x is string => !!x))];
  const now = people.map((id) => whereabouts(id, state)).filter(Boolean);
  if (now.length && st !== 'done') box.append(el('div', `\u{1F552} ${now.join(' ')}`, 'meta small'));
  box.append(el('p', q.summary));
  if (st === 'locked' && q.lockedHint) box.append(el('p', `\u{1F512} ${q.lockedHint}`, 'tip'));
  if (st === 'active' || st === 'done') {
    const ul = el('ul', undefined, 'objs');
    for (const o of q.objectives) {
      const d = !!state.quests[q.id]?.obj.includes(o.id);
      ul.append(el('li', `${d ? '☑' : '☐'} ${o.text}${o.optional ? ' (optional)' : ''}`, d ? 'done' : ''));
    }
    box.append(ul);
    const ctx = el('p', undefined, 'context'); ctx.append(el('b', 'Historical context: '), document.createTextNode(q.context)); box.append(ctx);
    const card = questCard(state, q.id); if (card) box.append(learnBox(card, false)); // v0.13: Beginners can reread the key idea
  }
  const rw = describeRewards(q.rewards);
  if (rw.length) box.append(el('div', `Rewards: ${rw.join(', ')}`, 'meta'));
  if (st === 'done' && q.outro) box.append(el('p', q.outro, 'tip'));
  if (st === 'active') {
    const tracked = state.tracked === q.id;
    box.append(ui.button(tracked ? 'Stop tracking' : 'Track this quest', () => { state.tracked = tracked ? null : q.id; save(); hooks.onChange(); refresh(); }, tracked ? 'ghost' : ''));
  }
  return box;
}

function collectionTab(ui: UI, body: HTMLElement, again: (t: Tab, id?: string) => void, focusId?: string): void {
  body.append(el('p', `Artifacts found: ${state.artifacts.length}/${ARTIFACT_LIST.length}. Every artifact says whether it is a real type of object, a reconstruction, or invented for the game.`, 'meta'));
  const detail = el('div', undefined, 'adetail');
  for (const region of REGIONS) {
    body.append(el('div', regionName(region), 'step'));
    const grid = el('div', undefined, 'grid');
    for (const a of ARTIFACT_LIST.filter((x) => x.area === region)) {
      const got = state.artifacts.includes(a.id);
      const b = ui.button('', () => { if (got) { detail.replaceChildren(el('h4', a.name), artifactDetails(a)); } }, 'cell' + (got ? '' : ' missing'));
      const img = document.createElement('img'); img.src = iconURL(a.icon); img.alt = '';
      b.append(img, el('span', got ? a.name : 'Not yet found'));
      b.setAttribute('aria-label', got ? a.name : 'Artifact not yet found');
      if (!got) b.disabled = true;
      grid.append(b);
    }
    body.append(grid);
  }
  body.append(detail);
  const first = ARTIFACT_LIST.find((a) => a.id === focusId && state.artifacts.includes(a.id));
  if (first) detail.replaceChildren(el('h4', first.name), artifactDetails(first));
  void again;
}

function codexTab(ui: UI, body: HTMLElement, again: (t: Tab, id?: string) => void, focusId?: string): void {
  const have = CODEX_LIST.filter((e) => state.codex.includes(e.id));
  body.append(el('p', `Entries unlocked: ${have.length}/${CODEX_LIST.length}. Entries unlock as you meet people, read sources, find artifacts and finish quests.`, 'meta'));
  const search = el('input'); search.type = 'text'; search.placeholder = 'Search the encyclopedia'; search.setAttribute('aria-label', 'Search the encyclopedia');
  const wrap = el('div', undefined, 'qsplit');
  const listBox = el('div', undefined, 'qlist');
  const detail = el('div', undefined, 'qdetail');
  const show = (id: string) => {
    const e = REG.codexById[id]; if (!e) return;
    detail.replaceChildren(el('h4', e.title), el('div', `${e.category} • ${e.era}`, 'meta small'), el('p', e.text));
    const rel = (e.related ?? []).filter((r) => state.codex.includes(r));
    if (rel.length) { const r = el('div', 'See also: ', 'meta'); rel.forEach((x) => r.append(ui.button(REG.codexById[x].title, () => show(x), 'mini ghost'))); detail.append(r); }
  };
  const render = () => {
    listBox.replaceChildren();
    const q = search.value.trim().toLowerCase();
    const cats = [...new Set(CODEX_LIST.map((e) => e.category))];
    for (const c of cats) {
      const entries = have.filter((e) => e.category === c && (!q || `${e.title} ${e.text}`.toLowerCase().includes(q)));
      const total = CODEX_LIST.filter((e) => e.category === c).length;
      if (!entries.length && q) continue;
      listBox.append(el('div', `${c} (${have.filter((e) => e.category === c).length}/${total})`, 'step'));
      entries.forEach((e) => listBox.append(ui.button(e.title, () => show(e.id), 'opt qitem')));
    }
    if (!have.length) listBox.append(el('p', 'Nothing yet. Talk to people and examine sources.', 'meta'));
  };
  search.oninput = render;
  render();
  wrap.append(listBox, detail);
  body.append(search, wrap);
  const first = (focusId && state.codex.includes(focusId) ? focusId : have[0]?.id);
  if (first) show(first);
  void again;
}

function achievementsTab(body: HTMLElement): void {
  const got = ACHIEVEMENT_LIST.filter((a) => state.achievements[a.id]).length;
  body.append(el('p', `Achievements: ${got}/${ACHIEVEMENT_LIST.length}`, 'meta'));
  const grid = el('div', undefined, 'achs');
  for (const a of ACHIEVEMENT_LIST) {
    const when = state.achievements[a.id];
    const row = el('div', undefined, 'ach' + (when ? ' got' : ''));
    const img = document.createElement('img'); img.src = iconURL(a.icon, 40); img.alt = '';
    const txt = el('div'); txt.append(el('b', a.title), el('div', a.desc, 'meta small'));
    if (when) txt.append(el('div', `Unlocked ${new Date(when).toLocaleDateString()}`, 'meta small'));
    row.append(img, txt); grid.append(row);
  }
  body.append(grid);
}

function evidenceTab(ui: UI, body: HTMLElement, hooks: JournalHooks): void {
  const total = Object.keys(SOURCES).length;
  body.append(el('p', `Sources collected: ${state.examined.filter((i) => SOURCES[i]).length}/${total}`));
  state.examined.forEach((id) => {
    const s = SOURCES[id]; if (!s) return;
    body.append(ui.button(`${s.title} (${s.date})`, () => ui.showSource(s, () => showJournal(ui, 'evidence', hooks)), 'opt'));
  });
  if (!state.examined.length) body.append(el('p', 'Nothing yet. Examine documents in the world to collect evidence.', 'meta'));
}

function characterTab(ui: UI, body: HTMLElement, again: (t: Tab, id?: string) => void, hooks: JournalHooks): void {
  const cur = rankIndex(state);
  body.append(el('p', `Level ${level()} • ${state.xp} XP. Your level grows with every discovery; your rank grows with each academic challenge you pass.`, 'meta'));
  body.append(el('div', 'Ranks', 'step'));
  RANKS.forEach((r, i) => body.append(el('div', `${i <= cur ? '★' : '☆'} ${r.title}: ${r.how}${i === cur ? ' (current)' : ''}`, 'meta')));
  body.append(el('div', 'Titles', 'step'));
  body.append(el('p', 'Earn titles by finishing quests. Your chosen title appears on the HUD and in conversation.', 'meta small'));
  const tl = el('div', undefined, 'chips');
  tl.append(ui.button('No title', () => { state.title = null; save(); hooks.onChange(); again('character'); }, 'tg' + (state.title ? '' : ' sel')));
  TITLE_LIST.forEach((t) => {
    const has = state.titles.includes(t.id);
    const b = ui.button(has ? t.name : '???', () => { state.title = t.id; save(); hooks.onChange(); again('character'); }, 'tg' + (state.title === t.id ? ' sel' : ''));
    b.disabled = !has; b.title = has ? t.desc : 'Not yet earned';
    tl.append(b);
  });
  body.append(tl);
  body.append(el('div', 'Wardrobe', 'step'));
  const wl = el('div', undefined, 'chips');
  COSMETICS.forEach((c) => {
    const ok = evaluate(c.unlock, state);
    const b = ui.button(ok ? c.name : `\u{1F512} ${c.name}`, () => { state.cosmetic = c.id; delete state.outfit.robe; save(); hooks.onChange(); again('character'); }, 'tg' + (state.cosmetic === c.id ? ' sel' : ''));
    const sw = el('span', undefined, 'swatch'); sw.style.background = c.robe; b.prepend(sw);
    b.disabled = !ok; b.title = ok ? c.name : c.hint;
    wl.append(b);
    if (!ok) wl.append(el('span', c.hint, 'meta small hint'));
  });
  body.append(wl);
  if (hooks.wardrobe) body.append(el('div', 'Clothes from the tailors', 'step'), wardrobeSection(ui, () => again('character'), hooks.wardrobe));
}

function reportTab(ui: UI, body: HTMLElement): void {
  body.append(el('p', 'Your attempts and best scores. Show this to your teacher or mentor.', 'meta'));
  const table = el('table', undefined, 'report');
  const head = el('tr');
  ['Challenge', 'Status', 'Attempts', 'Best'].forEach((h) => head.append(el('th', h)));
  table.append(head);
  for (const id of CHALLENGE_ORDER) {
    const c = CHALLENGES[id], r = state.records[id];
    const tr = el('tr');
    const status = state.passed.includes(id) ? 'Passed' : r ? 'In progress' : state.drafts[id] ? 'Draft saved' : 'Not started';
    [c.title, status, String(r?.attempts ?? 0), r ? `${r.best}/${r.max}` : '–'].forEach((v) => tr.append(el('td', v)));
    table.append(tr);
  }
  body.append(table);
  const done = REG.quests.filter((q) => state.quests[q.id]?.status === 'done').length;
  body.append(el('p', `Quests completed: ${done}/${REG.quests.length} • Artifacts: ${state.artifacts.length}/${ARTIFACT_LIST.length} • Encyclopedia: ${state.codex.length}/${CODEX_LIST.length}`, 'meta'));
  // Which official AP course topics this student has practised so far.
  const topics = topicsPractised(state);
  body.append(el('h4', `AP World History topics practised: ${topics.length}`));
  if (!topics.length) body.append(el('p', 'None yet. Read sources, finish quests and pass challenges to practise course topics.', 'meta small'));
  else { const ul = el('ul', undefined, 'topics'); topics.forEach((t) => ul.append(el('li', `${t} ${TOPICS[t]}`))); body.append(ul); }
  // Practice runs (journal, Practice tab): sets tried so far.
  const prac = Object.entries(state.records).filter(([id]) => id.startsWith('practice:'));
  if (prac.length) {
    body.append(el('h4', `Practice sets tried: ${prac.length}`));
    const ul = el('ul', undefined, 'topics');
    prac.forEach(([id, r]) => ul.append(el('li', `${id.slice(9).replace(/_/g, ' ')}: best ${r.best}/${r.max}, ${r.attempts} ${r.attempts === 1 ? 'try' : 'tries'}`)));
    body.append(ul);
  }
  if (state.passed.includes(FINAL_CHALLENGE)) body.append(ui.button('See the chapter ending again', () => showEnding(ui)));
}
