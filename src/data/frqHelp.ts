// Help for free-response tasks (v0.9, Part G): hints that get stronger over three attempts, then
// sample answers. Hints say what a rubric row asks, where to look, then how to start; they never
// give a full answer. Samples are written for Chronicle, not taken from the College Board.

/** Tier 1: what each rubric row asks for. Keys match the scorers' row keys. */
export const ROW_ASKS: Record<string, string> = {
  thesis: 'Thesis: one or two sentences that answer the prompt with a claim and a line of reasoning (your main reasons).',
  context: 'Contextualization: describe broader developments before or during the period that help explain the prompt, in a few sentences.',
  docs: 'Evidence from the documents: describe what at least four documents say and use them to support your argument.',
  evidence: 'Evidence: name at least two specific, relevant examples and explain how they support your argument.',
  outside: 'Evidence beyond the documents: one specific example the documents do not mention, explained.',
  sourcing: 'Sourcing: for at least two documents, explain how the author\'s point of view, purpose, audience or situation matters for the argument.',
  reasoning: 'Historical reasoning: use the reasoning the prompt asks for (comparison, causation, or continuity and change) to frame your argument.',
  complexity: 'Complexity: show a complex understanding, for example by explaining evidence that complicates or limits your argument.',
};

/** Tier 3: sentence starters per row (how to begin, never the content). */
export const STARTERS: Record<string, string> = {
  thesis: 'Try: "To a [great / limited] extent, ___, because ___ and because ___."',
  context: 'Try: "Before ___, ___ had already ___. This set the stage for ___ because ___."',
  docs: 'Try: "Document ___ shows ___, which supports the claim that ___ because ___." Do this for four documents.',
  evidence: 'Try: "One example is ___, which shows ___ because ___." Then a second example the same way.',
  outside: 'Try: "Another example not in the documents is ___, which shows ___ because ___."',
  sourcing: 'Try: "Because the author of Document ___ was a ___ writing to ___, he may have ___, which means ___."',
  reasoning: 'Try: "Both ___ and ___ ___; however, ___ differed from ___ in that ___." (or "This led to ___ because ___.")',
  complexity: 'Try: "However, Document ___ complicates this argument, because ___. This suggests ___."',
};

/** Tier 1-3 for short-answer parts, by task verb. Tier 2 comes from the part's own concepts. */
export const SAQ_ASKS: Record<string, string> = {
  identify: 'Identify: name one specific, correct example. One accurate sentence is enough.',
  describe: 'Describe: give the relevant details of what happened, more than just naming it.',
  explain: 'Explain: say how or why, connecting your evidence to the question with "because" or "so".',
};
export const SAQ_STARTERS: Record<string, string> = {
  identify: 'Try: "One ___ was ___, which ___."',
  describe: 'Try: "___ changed when ___; for example, ___."',
  explain: 'Try: "___ happened because ___, which led to ___."',
};

/** Why a row in a strong sample earns its point (shown beside the strong sample). */
export const ROW_WHY: Record<string, string> = {
  thesis: 'It takes a clear position and gives two reasons, so it is a claim with a line of reasoning, not a restatement.',
  context: 'It describes developments before the period and links them to the prompt, in more than a phrase.',
  docs: 'It describes what each document says and uses it to support a reason, rather than only quoting it.',
  evidence: 'It names specific examples and explains how each supports the argument.',
  outside: 'It brings in a specific example the documents never mention, and explains it.',
  sourcing: 'It explains why the author\'s purpose or point of view matters for how far the document can be trusted.',
  reasoning: 'It frames the argument with the reasoning the prompt asks for.',
  complexity: 'It explains evidence that limits the argument, so the essay shows a complex understanding.',
};

export const SAMPLE_LABEL = 'Sample answer written for Chronicle, not from the College Board.';
/** A weak short answer of the kind readers see often: it restates the question without evidence. */
export const SAQ_WEAK = 'It was important and it changed a lot of things for many people at the time.';
export const SAQ_WEAK_WHY = 'No specific evidence and no explanation: it could answer almost any question, so it earns no point.';
