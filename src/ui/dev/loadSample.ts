// Puts a strong or weak sample draft into a challenge (developer panel, and the browser checks via the
// `__chronicle` test hook, which only exists in `npm run dev` and developer mode).
import { state, save } from '../../state';
import { CHALLENGES } from '../../data/content';
import { saqParts } from '../../scoring/saq';
import { strongDbq, weakDbq, strongLeq, weakLeq, saqSample } from '../../data/devSamples';

export function loadSample(id: string, kind: 'strong' | 'weak'): void {
  const c = CHALLENGES[id];
  if (c.kind === 'dbq') state.drafts[id] = kind === 'strong' ? strongDbq() : weakDbq();
  else if (c.kind === 'leq') state.drafts[id] = kind === 'strong' ? strongLeq() : weakLeq();
  else if (c.kind === 'saq') {
    const attempt = state.records[id]?.attempts ?? 0;
    state.drafts[id] = { attempt, answers: saqSample(saqParts(c.sets, attempt).map((p) => p.model), kind) };
  }
  save();
}
