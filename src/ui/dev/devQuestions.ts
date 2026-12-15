// Developer tool (v0.12): the Question tester. Browse every multiple-choice question and free-response task,
// filter them, read everything a teacher needs (answer, feedback, tags, sources, review status), answer
// them as a student would and see the full scoring. Nothing here touches any save, XP, rank, review
// schedule or Supabase: answers and drafts live only in this panel. Logic: systems/qtester.ts.
import type { DevApi } from '../../scenes/GameScene';
import type { DbqChallenge, LeqChallenge } from '../../data/types';
import { el } from '../essay';
import { SOURCES } from '../../data/content';
import { TOPICS, SKILLS } from '../../data/apwh-framework';
import { DBQ_SAMPLES, LEQ_SAMPLES, saqSample } from '../../data/devSamples';
import { emptyDbqDraft, scoreDbq } from '../../scoring/dbq';
import { emptyLeqDraft, scoreLeq } from '../../scoring/leq';
import { scoreSaqPart } from '../../scoring/saq';
import type { Scorecard } from '../../scoring/rubric';
import { allQuestions, filterQuestions, countBy, bankReport, answerMcq, type QItem, type QFilter, type QKind } from '../../systems/qtester';

const KIND_LABEL: Record<QKind, string> = { mcq: 'Multiple choice', saq: 'Short answer (SAQ part)', dbq: 'Document-based essay (DBQ)', leq: 'Long essay (LEQ)' };
const LIST_MAX = 250;

/** The section in the developer panel: a button that opens the tester over the game. */
export function questionTesterSection(api: DevApi): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Question tester (all MCQs and FRQs)'));
  d.append(el('p', 'Browse, filter, read and try every question. Answers here are never saved.', 'meta small'));
  const b = el('button', 'Open the question tester', 'mini'); b.type = 'button';
  b.onclick = () => openTester(api, b);
  d.append(b);
  return d;
}

function openTester(api: DevApi, opener: HTMLElement): void {
  document.getElementById('qtester')?.remove();
  api.holdInput(true);
  const all = allQuestions();
  const box = el('div'); box.id = 'qtester';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'qt-title');
  box.style.cssText = 'position:fixed;top:8px;left:8px;bottom:8px;right:350px;z-index:60;display:flex;flex-direction:column;gap:6px;background:#1d1626f8;border:2px solid #ff9ad9;border-radius:8px;padding:10px;color:#efe6d2;font-size:13px';
  const close = () => { box.remove(); api.holdInput(false); if (opener.isConnected) opener.focus({ preventScroll: true }); };
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });

  // Header
  const head = el('div'); head.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap';
  const h = el('h2', 'Question tester'); h.id = 'qt-title'; h.style.cssText = 'margin:0;font-size:18px;color:#ff9ad9';
  const k = countBy(all, (q) => q.kind);
  head.append(h, el('span', `${all.length} items: ${k.mcq ?? 0} multiple choice, ${k.saq ?? 0} SAQ parts, ${k.dbq ?? 0} DBQs, ${k.leq ?? 0} LEQs. Never saved.`, 'meta small'));
  const reportBtn = el('button', 'Run the bank report', 'mini'); reportBtn.type = 'button';
  const closeBtn = el('button', 'Close (Esc)', 'mini'); closeBtn.type = 'button'; closeBtn.onclick = close;
  head.append(reportBtn, closeBtn);

  // Filters: each option shows how many items it has.
  const f: QFilter = {};
  const bar = el('div'); bar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:end';
  const select = (label: string, opts: [string, string][], set: (v: string) => void) => {
    const w = el('label'); w.style.cssText = 'display:flex;flex-direction:column;font-size:12px';
    w.append(label);
    const s = el('select'); s.append(new Option('All', ''));
    for (const [v, t] of opts) s.append(new Option(t, v));
    s.onchange = () => { set(s.value); render(); };
    w.append(s); bar.append(w);
  };
  const cnt = (m: Record<string, number>, v: string) => ` (${m[v] ?? 0})`;
  const byUnit = countBy(all, (q) => q.units), byKind = countBy(all, (q) => q.kind), byPlace = countBy(all, (q) => q.place);
  const byTopic = countBy(all, (q) => q.topics), bySource = countBy(all, (q) => q.sourceIds);
  select('Unit', ['1', '2', '3', '4'].map((u) => [u, `Unit ${u}${cnt(byUnit, u)}`]), (v) => { f.unit = v ? Number(v) : undefined; });
  select('Topic', Object.keys(TOPICS).filter((t) => Number(t.split('.')[0]) <= 4).map((t) => [t, `${t} ${TOPICS[t].slice(0, 34)}${cnt(byTopic, t)}`]), (v) => { f.topic = v || undefined; });
  select('Type', (['mcq', 'saq', 'dbq', 'leq'] as QKind[]).map((t) => [t, `${KIND_LABEL[t]}${cnt(byKind, t)}`]), (v) => { f.kind = (v || undefined) as QKind | undefined; });
  select('Place', [['crossroads', `Crossroads${cnt(byPlace, 'crossroads')}`], ['port', `Kilwa${cnt(byPlace, 'port')}`], ['bazaar', `Istanbul${cnt(byPlace, 'bazaar')}`], ['none', `Practice only${cnt(byPlace, '-')}`]], (v) => { f.place = (v || undefined) as QFilter['place']; });
  select('Source', Object.keys(bySource).sort().map((s) => [s, `${SOURCES[s]?.title.slice(0, 30) ?? s}${cnt(bySource, s)}`]), (v) => { f.source = v || undefined; });
  const pend = all.filter((q) => q.review.length).length;
  select('Teacher review', [['pending', `Awaiting review (${pend})`], ['clear', `Nothing pending (${all.length - pend})`]], (v) => { f.review = (v || undefined) as QFilter['review']; });
  const sw = el('label'); sw.style.cssText = 'display:flex;flex-direction:column;font-size:12px;flex:1;min-width:160px'; sw.append('Search the text');
  const search = el('input'); search.type = 'search'; search.oninput = () => { f.text = search.value; render(); }; sw.append(search); bar.append(sw);

  const status = el('p', '', 'meta small'); status.setAttribute('aria-live', 'polite'); status.style.margin = '0';
  const main = el('div'); main.style.cssText = 'display:flex;gap:10px;flex:1;min-height:0';
  const list = el('ul'); list.setAttribute('aria-label', 'Matching questions'); list.style.cssText = 'list-style:none;margin:0;padding:0;overflow:auto;width:38%;border-right:1px solid #ff9ad955';
  const detail = el('div'); detail.style.cssText = 'overflow:auto;flex:1;padding-right:4px'; detail.setAttribute('aria-live', 'polite');
  main.append(list, detail);
  box.append(head, bar, status, main);
  document.body.append(box);

  function render(): void {
    const hits = filterQuestions(all, f);
    status.textContent = `${hits.length} of ${all.length} match.${hits.length > LIST_MAX ? ` Showing the first ${LIST_MAX}; narrow the filters to see the rest.` : ''}`;
    list.replaceChildren(...hits.slice(0, LIST_MAX).map((q) => {
      const li = el('li');
      const b = el('button', `${q.id} · ${q.kind.toUpperCase()}${q.review.length ? ' · review' : ''} · ${q.text.slice(0, 70)}`, 'mini');
      b.type = 'button'; b.style.cssText = 'display:block;width:100%;text-align:left;margin:2px 0;white-space:normal';
      b.onclick = () => { show(q); detail.focus(); };
      li.append(b); return li;
    }));
  }

  reportBtn.onclick = () => {
    const r = bankReport(all);
    detail.replaceChildren(el('h3', 'Bank report'),
      el('p', r.problems.length ? `${r.problems.length} problems found:` : 'No problems found: every question has tags, sources, one correct answer among its choices, feedback for every choice and no duplicate.', 'meta'));
    const ul = el('ul'); for (const p of r.problems) ul.append(el('li', `${p.id}: ${p.problem}`)); detail.append(ul);
    detail.append(el('p', r.emptyTopics.length ? `Topics in units 1-4 with no questions: ${r.emptyTopics.map((t) => `${t} (${TOPICS[t]})`).join('; ')}.` : 'Every topic in units 1-4 has at least one question.', 'meta'));
  };

  function show(q: QItem): void {
    detail.tabIndex = -1;
    const parts: HTMLElement[] = [el('h3', `${q.id}: ${KIND_LABEL[q.kind]}`)];
    parts.push(el('p', `In: ${q.title} (${q.where})${q.units.length ? ` · Unit ${q.units.join(', ')}` : ''}${q.place ? ` · ${q.place}` : ' · practice only'}${q.mcq?.level ? ` · level ${q.mcq.level}` : ''}`, 'meta small'));
    parts.push(el('p', `Topics: ${q.topics.map((t) => `${t} ${TOPICS[t] ?? '?'}`).join('; ') || 'none'}`, 'meta small'));
    if (q.skills.length) parts.push(el('p', `Skills: ${q.skills.map((s) => `${s} ${SKILLS[s] ?? ''}`).join('; ')}`, 'meta small'));
    parts.push(el('p', q.review.length ? `Awaiting teacher review: ${q.review.join('; ')}` : 'Teacher review: nothing pending.', 'meta small'));
    for (const s of q.sourceIds) { const src = SOURCES[s]; parts.push(el('p', src ? `Source: ${src.title}, ${src.author}, ${src.date}.` : `Source: ${s} (unknown)`, 'meta small')); }
    parts.push(el('p', q.text));
    if (q.mcq) parts.push(...mcqView(q));
    else if (q.saq) parts.push(...saqView(q));
    else if (q.essay) parts.push(...essayView(q));
    else parts.push(el('p', 'A practice prompt with no rubric in the game: students write it for their teacher. Nothing to score here.', 'meta'));
    detail.replaceChildren(...parts);
  }

  function mcqView(q: QItem): HTMLElement[] {
    const m = q.mcq!;
    const ans = el('ol'); ans.type = 'A';
    m.options.forEach((o, i) => {
      const li = el('li', `${o}${i === m.correct ? '  [CORRECT ANSWER]' : ''}${i === m.absurd ? '  [obviously wrong on purpose]' : ''}`);
      li.append(el('div', `Feedback: ${m.feedback[i] || '(none)'}`, 'meta small')); ans.append(li);
    });
    const answers = el('details'); answers.append(el('summary', 'Show the answer and all feedback'), ans);
    const fs = el('fieldset'); fs.append(el('legend', 'Try it as a student'));
    const name = `qt-${q.id}`;
    m.options.forEach((o, i) => { const l = el('label'); l.style.display = 'block'; const r = el('input'); r.type = 'radio'; r.name = name; r.value = String(i); l.append(r, ` ${'ABCD'[i] ?? i + 1}. ${o}`); fs.append(l); });
    const out = el('p', '', 'meta'); out.setAttribute('aria-live', 'assertive');
    const check = el('button', 'Check my answer', 'mini'); check.type = 'button';
    check.onclick = () => {
      const pick = fs.querySelector<HTMLInputElement>(`input[name="${CSS.escape(name)}"]:checked`);
      if (!pick) { out.textContent = 'Choose an answer first.'; return; }
      const r = answerMcq(m, Number(pick.value));
      // The same line a student sees (ui/challenges.ts), plus the right answer for the developer.
      out.textContent = `${r.right ? '✔' : '✘'} ${r.feedback}${r.right ? '' : ` (Developer note: the answer is ${'ABCD'[r.correct]}, "${m.options[r.correct]}".)`}`;
    };
    fs.append(check, out);
    return [fs, answers];
  }

  function saqView(q: QItem): HTMLElement[] {
    const p = q.saq!;
    const info = el('details'); info.append(el('summary', 'Show the model answer and what the scorer looks for'),
      el('p', `Task verb: ${p.verb}. Model: ${p.model}`, 'meta small'), el('p', `Words that count: ${p.concepts.join(', ')}`, 'meta small'));
    const lab = el('label', 'Your answer'); lab.style.display = 'block';
    const ta = el('textarea'); ta.rows = 4; ta.style.width = '100%'; lab.append(ta);
    const out = el('div', '', 'meta'); out.setAttribute('aria-live', 'assertive');
    const score = el('button', 'Score this part', 'mini'); score.type = 'button';
    score.onclick = () => {
      const r = scoreSaqPart(p, ta.value);
      out.replaceChildren(el('p', r.ok ? 'Point earned (1/1).' : 'No point yet (0/1).'));
      const ul = el('ul'); for (const n of r.notes) ul.append(el('li', n)); out.append(ul);
    };
    const strong = el('button', 'Load strong sample', 'mini'); strong.type = 'button'; strong.onclick = () => { ta.value = saqSample([p.model], 'strong')[0]; };
    const weak = el('button', 'Load weak sample', 'mini'); weak.type = 'button'; weak.onclick = () => { ta.value = saqSample([p.model], 'weak')[0]; };
    return [info, lab, strong, weak, score, out];
  }

  function essayView(q: QItem): HTMLElement[] {
    const c = q.essay as DbqChallenge | LeqChallenge;
    const samples = c.kind === 'dbq' ? DBQ_SAMPLES[c.id] : LEQ_SAMPLES[c.id];
    let draft: Record<string, unknown> = c.kind === 'dbq' ? { ...emptyDbqDraft() } : { ...emptyLeqDraft() };
    const form = el('div'), out = el('div'); out.setAttribute('aria-live', 'polite');
    // Every field of the draft as a labelled box (thesis, context, each document use, each piece of evidence...).
    const fields = () => {
      form.replaceChildren();
      const walk = (obj: Record<string, unknown> | unknown[], path: string) => {
        for (const [key, v] of Object.entries(obj)) {
          const p = path ? `${path}.${key}` : key;
          if (v && typeof v === 'object') { walk(v as Record<string, unknown>, p); continue; }
          const lab = el('label', p); lab.style.cssText = 'display:block;font-size:12px;margin-top:4px';
          const long = typeof v === 'string' && /thesis|context|outside|desc|text|explain|similarity|difference/i.test(key);
          const input = long ? el('textarea') : el('input');
          if (input instanceof HTMLTextAreaElement) input.rows = 2;
          input.value = String(v ?? ''); input.style.width = '100%';
          input.oninput = () => {
            const keys = p.split('.'); let o = draft as Record<string, unknown>;
            for (const kk of keys.slice(0, -1)) o = o[kk] as Record<string, unknown>;
            o[keys[keys.length - 1]] = typeof v === 'number' ? Number(input.value) : input.value;
          };
          lab.append(input); form.append(lab);
        }
      };
      walk(draft, '');
    };
    const load = (kind: 'strong' | 'weak') => { if (!samples) return; draft = JSON.parse(JSON.stringify(samples[kind]())); fields(); };
    const card = (sc: Scorecard) => {
      out.replaceChildren(el('p', `Score: ${sc.total}/${sc.max}${sc.pass ? ' (passes)' : ''}`));
      for (const r of sc.rows) {
        const d = el('div'); d.append(el('strong', `${r.label}: ${r.got}/${r.max}${r.likely ? ' (likely: the teacher decides)' : ''}`));
        const ul = el('ul'); for (const n of r.notes) ul.append(el('li', n)); d.append(ul);
        if (r.model) d.append(el('p', `Model: ${r.model}`, 'meta small'));
        out.append(d);
      }
    };
    const score = el('button', 'Score this essay', 'mini'); score.type = 'button';
    score.onclick = () => card(c.kind === 'dbq'
      ? scoreDbq(c, c.sourceIds.map((i) => SOURCES[i]), draft as unknown as ReturnType<typeof emptyDbqDraft>)
      : scoreLeq(c, draft as unknown as ReturnType<typeof emptyLeqDraft>));
    const btns = el('div');
    if (samples) for (const kind of ['strong', 'weak'] as const) { const b = el('button', `Load ${kind} sample`, 'mini'); b.type = 'button'; b.onclick = () => load(kind); btns.append(b); }
    else btns.append(el('p', 'No sample essays for this task yet; write one in the boxes.', 'meta small'));
    btns.append(score);
    fields();
    return [btns, form, out];
  }

  render();
  search.focus();
}
