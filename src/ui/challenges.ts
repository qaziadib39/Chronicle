import { helpLevel, saqHints, SAMPLE_AFTER } from '../systems/frqHelp';
import { SAMPLE_LABEL, SAQ_WEAK, SAQ_WEAK_WHY } from '../data/frqHelp';
import type { UI } from './ui';
import type { Challenge, Source, McChallenge, TagChallenge, SaqChallenge } from '../data/content';
import { SOURCES } from '../data/content';
import { state, recordAttempt, saveSoon } from '../state';
import { submitAttempt } from '../cloud';
import { scoreSaqPart, saqParts, MIN_WORDS } from '../scoring/saq';
import { dbq } from './dbq';
import { leq } from './leq';
import { el, textArea, collapsible, examTimer, startExamClock } from './essay';
import { helpButton } from './help';
import { sfx } from '../audio';
import { taskIntro } from './taskIntro';
import { challengeCard } from '../systems/levels';
import { learnBox } from './learn';
import { paceOrder, missesBeforeHelp } from '../systems/taskinfo';
import { loadSettings } from './settings';
import { mcForAttempt } from '../systems/mcPool';
import { recordReview, reviewKey } from '../systems/review';
import { reducedMotion } from './ui';

/** Outcome of a challenge session. `tries` counts graded attempts (wrong picks + 1 for multiple choice). */
export interface Result { passed: boolean; score: number; max: number; tries: number }
export type Done = (r: Result) => void;
/**
 * `onPass` runs the moment a challenge is passed (so the pass is credited even if the student
 * never presses Continue); `onClose` runs when the screen closes, passed or not.
 */
export interface Hooks { onPass: Done; onClose: Done }

/** XP for a first-time pass. Like the real exam, a wrong answer costs nothing; points earned pay. */
export function xpFor(c: Challenge, r: Result): number {
  switch (c.kind) {
    case 'mc': case 'saq': return Math.max(20, Math.round((c.xp * r.score) / r.max));
    case 'tag': return c.xp;
    case 'leq': return c.xp + 12 * r.score;
    case 'dbq': return c.xp + 15 * r.score;
  }
}

/** Real AP timings in minutes, used by exam mode (Settings). The tagging drill is not an exam task. */
export function examMinutes(c: Challenge): number {
  switch (c.kind) {
    case 'mc': return c.questions.length; // about 1 minute per question
    case 'saq': return Math.round(c.sets.length * 13.3);
    case 'dbq': return 60;
    case 'leq': return 40;
    case 'tag': return 0;
  }
}

/** One source as the student sees it: text, or a drawn map/chart with its description. */
export function sourceLine(s: Source, label: string): HTMLElement {
  const d = el('div', undefined, 'srcline');
  d.append(el('b', `${label}: ${s.title}`), el('span', ` (${s.author}, ${s.date}). `));
  if (s.svg) {
    const fig = el('figure', undefined, 'stimulus');
    fig.innerHTML = s.svg; // trusted: drawn in our own source data, never user input
    fig.append(el('figcaption', s.text));
    d.append(fig);
  } else d.append(el('span', `"${s.text}"`));
  if (s.note && s.stimulusType === 'secondary_text') d.append(el('div', s.note, 'meta small'));
  return d;
}

export function runChallenge(ui: UI, c: Challenge, sources: Source[], hooks: Hooks): void {
  // A retry of a multiple-choice challenge draws the next set from its pool (systems/mcPool.ts).
  if (c.kind === 'mc' && !c.id.startsWith('practice:')) {
    c = mcForAttempt(c, state.records[c.id]?.attempts ?? 0);
    sources = c.sourceIds.map((i) => SOURCES[i]);
  }
  ui.clearKeys();
  ui.card.className = '';
  startExamClock(c.id);
  if (c.kind === 'dbq') { dbq(ui, c, sources, hooks); return; }
  if (c.kind === 'leq') { leq(ui, c, hooks); return; }
  const card = ui.card;
  card.innerHTML = '';
  const head = el('div', undefined, 'chead');
  head.append(el('h3', c.title));
  if (c.kind === 'saq') head.append(helpButton('saq', () => null));
  const timer = examTimer(c.id, examMinutes(c));
  const learn = challengeCard(state, c.id); // v0.13: Beginners see the key idea first
  card.append(head, ...(learn ? [learnBox(learn)] : []), taskIntro(c), ...(timer ? [timer] : []), el('p', c.prompt));
  if (c.kind !== 'saq') {
    const bank = el('div', undefined, 'bank');
    sources.forEach((s, i) => bank.append(sourceLine(s, `Source ${i + 1}`)));
    card.append(bank);
  }
  const leave = () => { ui.close(); hooks.onClose({ passed: state.passed.includes(c.id), score: 0, max: 1, tries: 0 }); };
  if (c.kind === 'mc') mc(ui, c, hooks);
  else if (c.kind === 'tag') tag(ui, c, sources, hooks);
  else saq(ui, c, sources, hooks);
  card.append(ui.button('Leave', leave, 'ghost'));
  ui.open(c.title);
  ui.onKeys(['Escape'], leave);
  card.scrollTop = 0;
}

/**
 * A multiple-choice set. A wrong pick shows why and lets the student try again, but only answers
 * right on the first try count toward the score, as on the exam (no penalty for guessing).
 */
function mc(ui: UI, c: McChallenge, hooks: Hooks): void {
  const firstTry: (boolean | null)[] = c.questions.map(() => null);
  const solved = c.questions.map(() => false);
  const out = el('div');
  out.setAttribute('aria-live', 'polite');
  const finish = () => {
    const score = firstTry.filter(Boolean).length, max = c.questions.length;
    const pass = score >= c.passMark;
    const rec = recordAttempt(c.id, score, max, pass);
    const r = { passed: true, score, max, tries: rec.attempts };
    out.append(el('p', `Score: ${score}/${max} right on the first try. ${pass ? 'Passed.' : `You need ${c.passMark} to pass. Read the explanations, then try the set again.`}`, 'total'));
    if (pass) { sfx.good(); hooks.onPass(r); }
    out.append(pass
      ? ui.button('Continue', () => { ui.close(); hooks.onClose(r); })
      : ui.button('Try the set again', () => runChallenge(ui, c, c.sourceIds.map((i) => SOURCES[i]), hooks)));
  };
  // Paced order (easy, harder, a breather, hardest); after misses in a row a wrong option is quietly ruled out.
  const helpAfter = missesBeforeHelp(loadSettings().strongHints);
  let misses = 0;
  paceOrder(c.questions.map((x) => x.level)).forEach((qi, pos) => {
    const q = c.questions[qi];
    const box = el('div', undefined, 'mcq');
    box.append(el('p', `${pos + 1}. ${q.prompt}`, 'qpart'));
    const fb = el('div');
    const btns: HTMLButtonElement[] = [];
    q.options.forEach((o, idx) => {
      const b = ui.button(`${'ABCD'[idx]}) ${o}`, () => {
        const ok = idx === q.correct;
        if (firstTry[qi] === null) { firstTry[qi] = ok; state.review = recordReview(state.review, reviewKey(q.prompt), ok, Date.now()); saveSoon(); }
        b.classList.add(ok ? 'good' : 'bad');
        fb.className = 'fb'; fb.textContent = `${ok ? '✔' : '✘'} ${q.feedback[idx]}`;
        b.disabled = true;
        if (!ok) {
          if (++misses >= helpAfter) {
            const left = btns.filter((x, k) => k !== q.correct && !x.disabled);
            if (left.length > 1) { const x = left[0]; x.disabled = true; x.classList.add('ruled'); x.setAttribute('aria-label', `${x.textContent} (ruled out)`); }
          }
          return;
        }
        misses = 0;
        btns.forEach((x) => (x.disabled = true));
        solved[qi] = true;
        // Juice (v0.9): a short pause on a right answer, with a soft pulse, before anything moves on.
        box.classList.add('right');
        sfx.tick();
        if (solved.every(Boolean)) window.setTimeout(finish, reducedMotion() ? 0 : 450);
      }, 'opt');
      btns.push(b); box.append(b);
    });
    // Insight (the purple bar) can rule out one wrong answer; the question then no longer counts
    // as right on the first try, so Insight helps you learn but never raises a score.
    const hint = ui.button(`Use ${INSIGHT_COST} Insight: rule out a wrong answer`, () => {
      const wrong = btns.filter((x, k) => k !== q.correct && !x.disabled);
      if (state.insight < INSIGHT_COST || !wrong.length) return;
      state.insight -= INSIGHT_COST; saveSoon();
      if (firstTry[qi] === null) firstTry[qi] = false;
      const out1 = wrong[Math.floor(Math.random() * wrong.length)];
      out1.disabled = true; out1.classList.add('ruled');
      hint.disabled = true;
    }, 'mini ghost');
    hint.disabled = state.insight < INSIGHT_COST;
    box.append(hint, fb);
    ui.card.append(box);
  });
  ui.card.append(out);
}

const INSIGHT_COST = 20;

function tag(ui: UI, c: TagChallenge, sources: Source[], hooks: Hooks): void {
  const holder = el('div');
  ui.card.append(holder);
  const opts: [string, string][] = [['S', 'Supports'], ['C', 'Contradicts'], ['N', 'Not relevant']];
  const render = (keep: (string | null)[]) => {
    holder.replaceChildren();
    const picks = c.answers.map((_, i) => keep[i] ?? null);
    const rows: { fb: HTMLElement; btns: HTMLButtonElement[] }[] = [];
    const check = ui.button('Check answers', () => {
      let right = 0;
      picks.forEach((p, i) => {
        const ok = p === c.answers[i];
        if (ok) right++;
        rows[i].btns.forEach((b) => { b.disabled = true; });
        rows[i].fb.className = 'fb';
        rows[i].fb.textContent = ok ? `✔ ${c.feedback[i]}` : `✘ Not yet. Hint: ${c.hints[i]}`;
      });
      const passed = right === c.answers.length;
      const rec = recordAttempt(c.id, right, c.answers.length, passed);
      check.remove();
      const r = { passed: true, score: right, max: c.answers.length, tries: rec.attempts };
      if (passed) { sfx.good(); hooks.onPass(r); }
      holder.append(passed
        ? ui.button('Continue', () => { ui.close(); hooks.onClose(r); })
        : ui.button('Try again (correct tags are kept)', () => render(picks.map((p, i) => (p === c.answers[i] ? p : null)))));
    });
    sources.forEach((s, i) => {
      const row = el('div', undefined, 'row');
      row.append(el('b', `Source ${i + 1}: ${s.title}`));
      const btns: HTMLButtonElement[] = [];
      const wrap = el('div');
      opts.forEach(([v, label]) => {
        const b = ui.button(label, () => {
          picks[i] = v;
          btns.forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
          b.classList.add('sel'); b.setAttribute('aria-pressed', 'true');
          check.disabled = picks.some((p) => p === null);
        }, 'tg' + (picks[i] === v ? ' sel' : ''));
        btns.push(b); wrap.append(b);
      });
      const fb = el('div');
      if (keep[i]) { btns.forEach((b) => (b.disabled = true)); fb.className = 'fb'; fb.textContent = `✔ ${c.feedback[i]}`; }
      row.append(wrap, fb); rows.push({ fb, btns }); holder.append(row);
    });
    check.disabled = picks.some((p) => p === null);
    holder.append(check);
  };
  render([]);
}

interface SaqDraft { attempt: number; answers: string[] }

/** The short-answer section: three questions (secondary text, primary text, non-text), 3 parts each. */
function saq(ui: UI, c: SaqChallenge, _sources: Source[], hooks: Hooks): void {
  const attempt = state.records[c.id]?.attempts ?? 0;
  const parts = saqParts(c.sets, attempt);
  const saved = state.drafts[c.id] as SaqDraft | undefined;
  const draft: SaqDraft = saved && saved.attempt === attempt && saved.answers.length === parts.length ? saved : { attempt, answers: parts.map(() => '') };
  state.drafts[c.id] = draft;
  const holder = el('div');
  if (attempt > 0) holder.append(el('p', `Attempt ${attempt + 1}: some parts have new versions.`, 'tip'));
  let n = 0;
  for (const set of c.sets) {
    const q = el('section', undefined, 'saqset');
    q.append(el('h4', set.label));
    set.sourceIds.forEach((id) => q.append(sourceLine(SOURCES[id], 'Source')));
    for (let k = 0; k < set.parts.length; k++, n++) {
      const p = parts[n], i = n;
      q.append(el('p', p.q, 'qpart'), el('div', `Task verb: ${p.verb.toUpperCase()}. ${verbHelp[p.verb]}`, 'meta'));
      q.append(textArea(draft.answers[i], 'Your answer, in complete sentences…', (v) => { draft.answers[i] = v; saveSoon(); }, MIN_WORDS[p.verb], 3));
    }
    holder.append(q);
  }
  const out = el('div');
  out.setAttribute('aria-live', 'polite');
  const submit = ui.button('Submit answers', () => {
    const results = parts.map((p, i) => scoreSaqPart(p, draft.answers[i]));
    const score = results.filter((r) => r.ok).length;
    const pass = score >= c.passMark;
    const rec = recordAttempt(c.id, score, parts.length, pass);
    void submitAttempt(c.id, score, parts.length, { questions: parts.map((p) => p.q), answers: draft.answers });
    delete state.drafts[c.id]; saveSoon();
    holder.querySelectorAll('textarea').forEach((t) => (t.disabled = true));
    submit.remove();
    out.innerHTML = '';
    out.className = 'calm-in';
    out.append(el('p', 'Done. Take a breath; here is how each part went.', 'calm-beat'));
    const lvl = helpLevel(rec);
    if (!lvl.samples) out.append(el('p', `Sample answers open after ${SAMPLE_AFTER} attempts or a perfect score (attempts so far: ${rec.attempts}).`, 'meta small'));
    let i = 0;
    for (const set of c.sets) {
      const got = results.slice(i, i + set.parts.length).filter((r) => r.ok).length;
      out.append(el('h4', `${set.label}: ${got}/${set.parts.length}`));
      for (let k = 0; k < set.parts.length; k++, i++) {
        const r = results[i];
        const box = el('div', undefined, 'fb rowcard ' + (r.ok ? 'full' : 'none'));
        box.append(el('b', `${r.ok ? '✔ Point earned' : '✘ No point yet'}: part ${'abc'[k] ?? k + 1}`));
        if (r.notes.length) { const ul = el('ul'); r.notes.forEach((x) => ul.append(el('li', x))); box.append(ul); }
        if (!r.ok) {
          const hints = saqHints(parts[i], lvl.tier);
          if (hints.length) { const ul = el('ul', undefined, 'hints'); hints.forEach((h) => ul.append(el('li', h))); box.append(el('div', `Hints for your next try (${lvl.tier} of 3):`, 'meta'), ul); }
        }
        if (lvl.samples) {
          box.append(collapsible('See a strong sample answer', `${parts[i].model}\n\n${SAMPLE_LABEL}`));
          box.append(collapsible('See a weak sample answer', `${SAQ_WEAK}\n\nWhy it falls short: ${SAQ_WEAK_WHY}`));
        }
        out.append(box);
      }
    }
    out.append(el('p', `Score: ${score}/${parts.length}. ${pass ? 'Passed.' : `You need ${c.passMark} to pass.`}`, 'total'));
    const r = { passed: true, score, max: parts.length, tries: rec.attempts };
    if (pass) { sfx.good(); hooks.onPass(r); }
    out.append(pass
      ? ui.button('Continue', () => { ui.close(); hooks.onClose(r); })
      : ui.button('Try again (new versions where there are any)', () => runChallenge(ui, c, [], hooks)));
  });
  ui.card.append(holder, submit, out);
}

const verbHelp = {
  identify: 'Name one correct, specific example.',
  describe: 'Give the relevant details of what happened; more than just naming it.',
  explain: 'Say how or why, using "because" or "so" to connect your evidence to the question.',
};
