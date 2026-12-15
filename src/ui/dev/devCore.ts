// The developer panel's own sections (moved out of devPanel.ts in v0.13 when the panel got categories):
// world navigation, player, quests, academic testing and environment. Part of the developer chunk.
import { state, save, replaceState, XP_PER_LEVEL, levelOf } from '../../state';
import { AREAS, AREA_LIST, CHALLENGES, CHALLENGE_ORDER, RANKS } from '../../data/content';
import type { QuestDef } from '../../data/types';
import { REG } from '../../data/registry';
import { validateContent } from '../../data/validate';
import { questStatus, forceStart, forceObjective, forceComplete, resetQuest } from '../../systems/quests';
import { loadSample } from './loadSample';
import type { DevApi } from '../../scenes/GameScene';
import { el } from '../essay';

const btn = (label: string, fn: () => void, cls = 'mini'): HTMLButtonElement => { const b = el('button', label, cls); b.type = 'button'; b.onclick = fn; return b; };
const check = (label: string, fn: (on: boolean) => void, on = false): HTMLLabelElement => {
  const l = el('label', undefined, 'chk'); const c = el('input'); c.type = 'checkbox'; c.checked = on;
  c.onchange = () => fn(c.checked); l.append(c, document.createTextNode(' ' + label)); return l;
};
const section = (title: string, open = false): HTMLDetailsElement => { const d = el('details'); d.open = open; d.append(el('summary', title)); return d; };

/** Toggles that survive the panel redrawing itself. */
export const opts = { noclip: false, speed: false, reveal: false, ranges: false, map: false };

/** The five built-in sections, by tool id (see data/devPanel.ts for the categories). */
export type CoreToolId = 'world' | 'player' | 'quests' | 'academic' | 'environment';
export function coreSections(api: DevApi, after: () => void, render: () => void): Record<CoreToolId, HTMLElement> {
    // ---- World
    const w = section('World navigation', true);
    const pos = api.where();
    w.append(el('div', `Now: ${pos.area} (${pos.x}, ${pos.y})`, 'meta small'));
    const sel = el('select'); sel.setAttribute('aria-label', 'Area');
    AREA_LIST.forEach((a) => { const o = el('option', `${a.name}${a.interior ? ' (interior)' : ''}`); o.value = a.id; sel.append(o); });
    sel.value = pos.area;
    const xIn = el('input'), yIn = el('input'); xIn.type = yIn.type = 'number'; xIn.placeholder = 'x'; yIn.placeholder = 'y'; xIn.className = yIn.className = 'num';
    xIn.setAttribute('aria-label', 'x'); yIn.setAttribute('aria-label', 'y');
    w.append(sel, btn('Go to area (ignores locks)', () => api.teleport(sel.value)), el('br'), xIn, yIn,
      btn('Teleport to x, y', () => { const x = Number(xIn.value), y = Number(yIn.value); const a = AREAS[sel.value]; if (Number.isFinite(x) && Number.isFinite(y)) api.teleport(a.id, [Math.max(8, Math.min(a.w - 8, x)), Math.max(8, Math.min(a.h, y))]); }));
    w.append(check('View the whole map', (on) => { opts.map = on; api.setMapView(on); }, opts.map));

    // ---- Player
    const p = section('Player');
    p.append(el('div', `XP ${state.xp} • Level ${levelOf(state.xp)} • passed: ${state.passed.join(', ') || 'none'}`, 'meta small'));
    const xp = el('input'); xp.type = 'number'; xp.value = String(state.xp); xp.className = 'num'; xp.setAttribute('aria-label', 'XP');
    p.append(xp, btn('Set XP', () => { state.xp = Math.max(0, Math.round(Number(xp.value) || 0)); after(); }));
    const lv = el('input'); lv.type = 'number'; lv.value = String(levelOf(state.xp)); lv.className = 'num'; lv.setAttribute('aria-label', 'Level');
    p.append(el('br'), lv, btn('Set level', () => { state.xp = Math.max(0, (Math.round(Number(lv.value) || 1) - 1) * XP_PER_LEVEL); after(); }));
    const rk = el('select'); rk.setAttribute('aria-label', 'Rank');
    RANKS.forEach((r, i) => { const o = el('option', r.title); o.value = String(i); rk.append(o); });
    p.append(el('br'), rk, btn('Set rank', () => {
      // Each rank after the first is earned by passing one challenge.
      const i = Number(rk.value); const ids = RANKS.slice(1, i + 1).map((r) => ('passed' in r.earned ? r.earned.passed : '')).filter(Boolean);
      state.passed = ids;
      for (const id of CHALLENGE_ORDER) if (!ids.includes(id)) delete state.records[id];
      after();
    }));
    p.append(check('Collision off', (on) => { opts.noclip = on; api.setNoclip(on); }, opts.noclip), check('Fast movement (x3)', (on) => { opts.speed = on; api.setSpeed(on ? 3 : 1); }, opts.speed));
    p.append(el('p', 'Chronicle has no health or stamina, so there is nothing to restore.', 'meta small'));
    if (api.mode() === 'copy') p.append(btn('Reset the copy to a new game', () => { if (confirm('Reset the test copy to a new game? (The real save is not affected.)')) { replaceState(null); save(); api.teleport('crossroads'); render(); } }, 'mini danger'));

    // ---- Quests
    const q = section('Quests');
    q.append(el('p', 'Reset clears the quest record. Objectives already met by your progress will tick again; reset the area to undo that progress too.', 'meta small'));
    for (const cat of ['main', 'side', 'secret'] as const) {
      q.append(el('div', cat.toUpperCase(), 'step'));
      REG.quests.filter((x) => x.category === cat).forEach((x) => q.append(questRow(x)));
    }

    // ---- Academic
    const ac = section('Academic testing');
    ac.append(el('p', 'Opens any challenge, ignoring prerequisites. Samples replace the test draft.', 'meta small'));
    for (const id of CHALLENGE_ORDER) {
      const c = CHALLENGES[id]; const r = state.records[id];
      const row = el('div', undefined, 'devrow');
      row.append(el('b', `${id} ${c.title}`), el('span', ` ${state.passed.includes(id) ? '✔' : ''} ${r ? `${r.attempts} tries, best ${r.best}/${r.max}` : ''}`, 'meta small'), el('br'));
      row.append(btn('Open', () => api.openChallenge(id)));
      if (c.kind === 'saq' || c.kind === 'leq' || c.kind === 'dbq') {
        row.append(btn('Strong sample', () => { loadSample(id, 'strong'); api.openChallenge(id); }), btn('Weak sample', () => { loadSample(id, 'weak'); api.openChallenge(id); }), btn('Clear draft', () => { delete state.drafts[id]; after(); }));
      }
      row.append(btn('Reset attempts', () => { delete state.records[id]; state.passed = state.passed.filter((x) => x !== id); delete state.drafts[id]; after(); }));
      ac.append(row);
    }

    // ---- Environment
    const en = section('Environment');
    en.append(check('Reveal hidden objects', (on) => { opts.reveal = on; api.setRevealAll(on); }, opts.reveal),
      check('Highlight interactables, ranges and collision', (on) => { opts.ranges = on; api.setShowRanges(on); }, opts.ranges));
    en.append(el('div', 'Test NPC dialogue (current area)', 'step'));
    api.npcs().forEach((n) => en.append(btn(n.name, () => api.talkTo(n.id))));
    en.append(el('div', 'Secret quests and where they start', 'step'));
    REG.quests.filter((x) => x.category === 'secret').forEach((x) => en.append(el('div', `${x.title}: ${AREAS[x.area].name}, ${x.location ?? ''}`, 'meta small')));
    en.append(el('br'), btn('Reset this area', () => { resetArea(api.where().area); api.rebuild(); render(); }, 'mini danger'));
    const out = el('pre', '', 'devout');
    en.append(btn('Check content', () => { const pr = validateContent(); out.textContent = pr.length ? pr.join('\n') : 'No problems found.'; }), out);

    return { world: w, player: p, quests: q, academic: ac, environment: en };

  function questRow(x: QuestDef): HTMLElement {
    const st = questStatus(x, state);
    const row = el('div', undefined, 'devrow');
    const d = el('details'); const s = el('summary', `${x.title} — ${st}`); d.append(s);
    d.append(btn('Start', () => { forceStart(x.id, state); after(); }), btn('Complete', () => { forceComplete(x.id, state); after(); }), btn('Reset', () => { resetQuest(x.id, state); after(); }));
    x.objectives.forEach((o) => {
      const done = !!state.quests[x.id]?.obj.includes(o.id);
      d.append(el('div', undefined, 'meta small'), btn(`${done ? '☑' : '☐'} ${o.text}`, () => { forceObjective(x.id, o.id, state); after(); }, 'mini ghost'));
    });
    row.append(d);
    return row;
  }

  function resetArea(areaId: string): void {
    const outdoor = AREAS[areaId].parent ?? areaId;
    const areas = AREA_LIST.filter((a) => (a.parent ?? a.id) === outdoor);
    for (const a of areas) {
      a.finds.forEach((f) => { delete state.flags['found_' + f.id]; f.effects.forEach((e) => { if ('flag' in e) delete state.flags[e.flag]; if ('artifact' in e) state.artifacts = state.artifacts.filter((x) => x !== e.artifact); }); });
      a.npcs.forEach((n) => {
        delete state.flags[n.talkFlag ?? `talked_${n.id}`];
        n.dialogue.forEach((d) => {
          if (d.once) delete state.flags[d.once];
          [...(d.effects ?? []), ...(d.choices ?? []).flatMap((ch) => ch.effects ?? [])].forEach((e) => {
            if ('flag' in e) delete state.flags[e.flag];
            if ('choice' in e) delete state.choices[e.choice];
            if ('artifact' in e) state.artifacts = state.artifacts.filter((x) => x !== e.artifact);
          });
        });
      });
      state.examined = state.examined.filter((id) => !a.objects.some((o) => o.sourceId === id));
      delete state.flags['visited_' + a.id];
    }
    REG.quests.filter((x) => x.area === outdoor).forEach((x) => resetQuest(x.id, state));
    save();
  }
}
