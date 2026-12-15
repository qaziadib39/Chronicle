// Browser check (v0.10): help on written answers (SAQ c3, DBQ c4, LEQ c5).
// Shows in a real browser that the hints change over attempts 1-3, and that sample answers appear
// only after 3 attempts or a perfect score.
//
// Run against the dev server (the `__chronicle` test hook only exists in `npm run dev`):
//   npm run dev                      (in one terminal)
//   npx playwright install chromium  (once)
//   node scripts/browser-check-help.mjs http://localhost:5173
// Exits 1 if any step fails. `helpSteps` is exported so another harness can run the same steps.

const SUBMIT = { saq: 'Submit answers', dbq: 'Score my essay', leq: 'Score my essay' };
export const TASKS = [['c3', 'saq'], ['c4', 'dbq'], ['c5', 'leq']];

/** Runs inside the page: one attempt at a challenge with a strong or weak sample, then reads the feedback. */
async function attempt(page, id, kind, sample) {
  return page.evaluate(async ([id, kind, sample, label]) => {
    const h = window.__chronicle;
    h.loadSample(id, sample);
    h.dev.openChallenge(id);
    const card = document.getElementById('card');
    const btn = [...card.querySelectorAll('button')].find((b) => b.textContent.trim() === label);
    if (!btn) return { error: `no "${label}" button` };
    btn.click();
    await new Promise((r) => setTimeout(r, 50));
    const text = card.innerText;
    const tiers = [...text.matchAll(/Hints for your next try \((\d) of 3\)/g)].map((m) => Number(m[1]));
    const hintLists = [...card.querySelectorAll('ul.hints')].map((ul) => [...ul.querySelectorAll('li')].map((li) => li.textContent));
    const score = /Score: (\d+)\/(\d+)/.exec(text);
    const summaries = [...card.querySelectorAll('summary')].map((s) => s.textContent);
    return {
      attempts: h.state.records[id]?.attempts ?? 0,
      tiers, hintLists,
      score: score ? [Number(score[1]), Number(score[2])] : null,
      samples: !!card.querySelector('.samples') || summaries.some((s) => /strong sample/i.test(s)),
      models: summaries.filter((s) => /See a model/.test(s)).length,
      lockedNote: /Sample answers open after 3 attempts or a perfect score/.test(text),
    };
  }, [id, kind, sample, SUBMIT[kind]]);
}

const reset = (page, id) => page.evaluate((id) => {
  const s = window.__chronicle.state;
  delete s.records[id]; delete s.drafts[id]; s.passed = s.passed.filter((x) => x !== id);
  document.getElementById('modal').style.display = 'none';
}, id);

/** The steps. Returns [ok, description] pairs. */
export async function helpSteps(page) {
  const out = [];
  const check = (ok, what) => out.push([!!ok, what]);
  for (const [id, kind] of TASKS) {
    await reset(page, id);
    let before = null;
    for (const n of [1, 2, 3]) {
      const r = await attempt(page, id, kind, 'weak');
      if (r.error) { check(false, `${id} attempt ${n}: ${r.error}`); break; }
      const flat = r.hintLists.flat();
      check(r.attempts === n, `${id} attempt ${n}: the attempt is counted (${r.attempts})`);
      check(r.tiers.length > 0 && r.tiers.every((t) => t === n), `${id} attempt ${n}: every missed row shows hints at tier ${n} of 3 (${[...new Set(r.tiers)].join(',') || 'none'})`);
      check(r.hintLists.length > 0 && Math.max(...r.hintLists.map((l) => l.length)) === n, `${id} attempt ${n}: ${n} hint(s) per missed row`);
      if (before) check(flat.some((x) => !before.includes(x)), `${id} attempt ${n}: the hints say something new`);
      check(r.samples === (n >= 3), `${id} attempt ${n}: sample answers ${n >= 3 ? 'shown' : 'hidden'}`);
      check(r.lockedNote === (n < 3), `${id} attempt ${n}: the "open after 3 attempts" note ${n < 3 ? 'shown' : 'gone'}`);
      if (kind !== 'saq') check((r.models > 0) === (n >= 3), `${id} attempt ${n}: row models ${n >= 3 ? 'shown' : 'hidden'}`);
      before = flat;
    }
    await reset(page, id);
    const p = await attempt(page, id, kind, 'strong');
    const perfect = p.score && p.score[0] === p.score[1];
    check(p.attempts === 1, `${id} strong sample: first attempt`);
    if (perfect) check(p.samples && !p.lockedNote, `${id} perfect score (${p.score.join('/')}) on attempt 1: sample answers shown`);
    else check(!p.samples, `${id} strong sample scored ${p.score?.join('/')} (not perfect) on attempt 1: samples stay hidden`);
    await reset(page, id);
  }
  return out;
}

// Run against a dev server when called directly.
if (import.meta.url === `file://${process.argv[1]}`) {
  const url = process.argv[2] ?? 'http://localhost:5173';
  let chromium;
  try { ({ chromium } = await import('playwright')); } catch { console.error('Needs Playwright: npx playwright install chromium (and npm i -D playwright, or run with npx)'); process.exit(2); }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: /AP World History/ }).click();
  await page.getByRole('button', { name: /^(Start|New game)$/ }).first().click();
  await page.getByRole('button', { name: /^Intermediate/ }).click(); // v0.13: a new game asks the player's level
  await page.waitForFunction(() => !!window.__chronicle, null, { timeout: 30000 });
  const steps = await helpSteps(page);
  for (const [ok, what] of steps) console.log(`${ok ? 'PASS' : 'FAIL'} ${what}`);
  const bad = steps.filter(([ok]) => !ok).length;
  console.log(`\n${steps.length - bad} of ${steps.length} help checks pass`);
  await browser.close();
  process.exit(bad ? 1 : 0);
}
