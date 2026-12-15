// The v0.6 developer tools: live inspector, condition tester, time and weather, jump to an
// objective, event log, performance readout and save tools. Part of the developer chunk.
import { state, save, migrate, loadIntoDevCopy } from '../../state';
import { AREAS } from '../../data/content';
import { REG } from '../../data/registry';
import type { Condition, Weather } from '../../data/types';
import { evaluate } from '../../systems/conditions';
import { nextObjective } from '../../systems/quests';
import { recentEvents, clearEvents } from '../../systems/devlog';
import { clockText, partOf } from '../../systems/world';
import type { DevApi } from '../../scenes/GameScene';
import { el } from '../essay';
import { AP_TAGS } from '../../data/apTags';
import { TOPICS } from '../../data/apwh-framework';
import { playSection } from './devPlay';
import { soundBoard } from './devSound';
import { lookSection } from './devLook';
import { travelSection } from './devTravel';
import { frqSection, mcAuditSection } from './devFrq';
import { questionTesterSection } from './devQuestions';
import { animalSection } from './devAnimals';
import type { DevToolId } from '../../data/devPanel';
import type { CoreToolId } from './devCore';

// What the developer typed survives the panel redrawing itself.
const mem = { inspect: '', inspected: '', cond: '{ "flag": "talked_merchant" }', condOut: '', migrateIn: '', migrateOut: '' };

const btn = (label: string, fn: () => void, cls = 'mini'): HTMLButtonElement => { const b = el('button', label, cls); b.type = 'button'; b.onclick = fn; return b; };
const section = (title: string): HTMLDetailsElement => { const d = el('details'); d.append(el('summary', title)); return d; };
const area = (value: string, label: string, onInput: (v: string) => void, rows = 3): HTMLTextAreaElement => {
  const t = el('textarea'); t.value = value; t.rows = rows; t.setAttribute('aria-label', label); t.className = 'devcode';
  t.oninput = () => onInput(t.value);
  return t;
};

/** The v0.6+ tools by id (v0.13: the panel groups them into categories, data/devPanel.ts). */
export function toolSections(api: DevApi, after: () => void): Record<Exclude<DevToolId, CoreToolId>, HTMLElement> {
  return {
    inspector: inspector(api), play: playSection(api, after), sound: soundBoard(), look: lookSection(api), travel: travelSection(api),
    qtester: questionTesterSection(api), frq: frqSection(), mcaudit: mcAuditSection(), conditions: conditions(), time: timeWeather(api),
    jump: jumpTo(api), events: events(), perf: perf(api), saves: saves(api, after), coverage: coverage(), animals: animalSection(api),
  };
}

/** The AP coverage map, generated from the content tags (data/apTags.ts). */
function coverage(): HTMLElement {
  const d = section('AP coverage map');
  d.append(el('p', 'Built from the tags in data/apTags.ts (#needs-review). Units 1 to 4 shown; later units have no content yet.', 'meta small'));
  for (const [code, title] of Object.entries(TOPICS)) {
    if (Number(code.split('.')[0]) > 4) continue;
    const ids = Object.entries(AP_TAGS).filter(([, t]) => t.apTopics?.includes(code)).map(([id]) => id);
    d.append(el('div', `${code} ${title}: ${ids.length ? ids.join(', ') : '(none)'}`, ids.length ? 'meta small' : 'meta small gap'));
  }
  return d;
}

function inspector(api: DevApi): HTMLElement {
  const d = section('Inspector');
  d.append(el('p', 'Choose a thing, or press "Pick in the world" and click it. Shows each rule and whether it holds now.', 'meta small'));
  const sel = el('select'); sel.setAttribute('aria-label', 'Thing to inspect');
  sel.append(el('option', '(choose)'));
  api.things().forEach((t) => { const o = el('option', `${t.id}: ${t.label}`); o.value = t.id; sel.append(o); });
  sel.value = mem.inspect;
  const out = el('div', undefined, 'devinspect');
  const show = (id: string | null) => {
    mem.inspect = id ?? '';
    out.replaceChildren();
    const r = id ? api.inspect(id) : null;
    if (!r) { out.append(el('p', id ? `Nothing called ${id}.` : 'Nothing there.', 'meta small')); return; }
    out.append(el('b', `${r.title} (${r.kind})`));
    const ul = el('ul');
    for (const row of r.rows) {
      const li = el('li');
      li.append(el('span', `${row.label}: `));
      if (row.holds !== undefined) li.append(el('b', row.holds ? 'HOLDS ✔ ' : 'does not hold ✘ '));
      if (row.note) li.append(document.createTextNode(row.note + ' '));
      if (row.rule) li.append(el('code', row.rule));
      ul.append(li);
    }
    out.append(ul);
  };
  sel.onchange = () => show(sel.value);
  d.append(sel, btn('Pick in the world', () => { out.replaceChildren(el('p', 'Click or tap something in the world…', 'meta small')); api.pickToInspect((id) => { show(id); d.open = true; }); }), out);
  if (mem.inspect) show(mem.inspect);
  return d;
}

function conditions(): HTMLElement {
  const d = section('Condition tester');
  d.append(el('p', 'Type a rule as JSON, e.g. {"all":[{"time":"night"},{"quest":"cr_paper","is":"done"}]}', 'meta small'));
  const out = el('pre', mem.condOut, 'devout');
  const t = area(mem.cond, 'Condition JSON', (v) => { mem.cond = v; });
  d.append(t, btn('Test against the current save', () => {
    try { mem.condOut = evaluate(JSON.parse(mem.cond) as Condition, state) ? 'HOLDS ✔' : 'Does not hold ✘'; }
    catch (e) { mem.condOut = `Not a valid rule: ${(e as Error).message}`; }
    out.textContent = mem.condOut;
  }), out);
  return d;
}

function timeWeather(api: DevApi): HTMLElement {
  const d = section('Time and weather');
  d.append(el('div', `Now ${clockText(api.clock())} (${partOf(api.clock())}), weather: ${api.weather()}`, 'meta small'));
  for (const [label, m] of [['Morning 8:00', 480], ['Midday 13:00', 780], ['Evening 18:30', 1110], ['Night 23:00', 1380]] as const) d.append(btn(label, () => api.setClock(m)));
  d.append(el('br'));
  for (const w of ['clear', 'wind', 'dust', 'rain', 'drizzle', 'fog'] as Weather[]) d.append(btn(w, () => api.setWeather(w)));
  d.append(el('p', 'Weather is kept per region in the save. The day cycle can be switched off in Settings.', 'meta small'));
  d.append(el('div', 'Sound test (10 seconds of each region\'s music and ambience):', 'step'));
  for (const r of ['crossroads', 'port', 'bazaar']) d.append(btn(r, () => api.soundTest(r)));
  return d;
}

function jumpTo(api: DevApi): HTMLElement {
  const d = section('Jump to an objective');
  const active = REG.quests.filter((q) => state.quests[q.id]?.status === 'active');
  if (!active.length) d.append(el('p', 'No active quests.', 'meta small'));
  for (const q of active) {
    const o = nextObjective(q, state);
    const row = el('div', undefined, 'devrow');
    row.append(el('span', `${q.title}: ${o?.text ?? 'return to the giver'}`, 'meta small'));
    const target = o?.at ?? q.giver;
    if (target) row.append(btn(`Go to ${target}`, () => api.jumpTo(target)));
    d.append(row);
  }
  return d;
}

function events(): HTMLElement {
  const d = section('Event log (last 50)');
  const list = el('pre', recentEvents().slice().reverse().map((e) => `${new Date(e.at).toLocaleTimeString()}  ${e.kind.padEnd(10)} ${e.text}`).join('\n') || 'Nothing yet.', 'devout');
  d.append(btn('Clear', () => { clearEvents(); list.textContent = 'Nothing yet.'; }), list);
  return d;
}

function perf(api: DevApi): HTMLElement {
  const d = section('Performance');
  const s = api.stats();
  d.append(el('div', `${s.fps} fps • last frame ${s.frameMs} ms • ${s.objects} objects • ${s.tweens} tweens`, 'meta small'),
    el('p', 'Target: 60 fps on a low-end Chromebook. Reduce motion removes most moving effects.', 'meta small'));
  return d;
}

function saves(api: DevApi, after: () => void): HTMLElement {
  const d = section('Save tools');
  d.append(btn('Download this save as JSON', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = `chronicle-save-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
    document.body.append(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }));
  if (api.mode() === 'copy') {
    const file = el('input'); file.type = 'file'; file.accept = 'application/json,.json'; file.setAttribute('aria-label', 'Save file to load into the test copy');
    file.onchange = async () => {
      const f = file.files?.[0]; if (!f) return;
      try { if (loadIntoDevCopy(JSON.parse(await f.text()))) { save(); api.teleport(state.area in AREAS ? state.area : 'crossroads'); after(); } }
      catch { alert('That file is not a Chronicle save.'); }
    };
    d.append(el('div', 'Load a save file into the test copy:', 'meta small'), file);
  } else d.append(el('p', 'Loading a file is only allowed when testing a copy.', 'meta small'));
  d.append(el('div', 'Migration tester: paste any old save (v1, v2 or v3) to see what it becomes.', 'step'));
  const out = el('pre', mem.migrateOut, 'devout');
  d.append(area(mem.migrateIn, 'Old save JSON', (v) => { mem.migrateIn = v; }, 4), btn('Run migration', () => {
    try {
      const m = migrate(JSON.parse(mem.migrateIn), Object.keys(AREAS));
      mem.migrateOut = JSON.stringify({ version: m.version, xp: m.xp, area: m.area, clock: m.clock, examined: m.examined.length, quests: Object.keys(m.quests).length, flags: Object.keys(m.flags).length, passed: m.passed }, null, 1);
    } catch (e) { mem.migrateOut = `Could not read it: ${(e as Error).message}`; }
    out.textContent = mem.migrateOut;
  }), out);
  return d;
}
