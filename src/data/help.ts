// Writing help for the SAQ, LEQ and DBQ screens.
//
// "Official" sections summarise the College Board AP World History: Modern scoring rubrics in our own
// words, with the same point values; they are not quotations, and students should check the
// current documents on AP Central. "Tip" sections are Chronicle's own advice. Worked examples
// use topics other than Chronicle's prompts, so help never answers the assignment.
//
// Checked against: AP World History: Modern Course and Exam Description (effective Fall 2023),
// the 2024-2025 scoring guidelines on AP Central, and the AP history exam updates for May 2027
// (which change the SAQ and LEQ formats but state that the rubrics are unchanged).

export type HelpKind = 'saq' | 'leq' | 'dbq';
export type HelpBlock = string | { list: string[] } | { example: string; label: string };
export interface HelpSection { id: string; title: string; official?: boolean; steps?: number[]; body: HelpBlock[] }

export const AP_LINKS = {
  exam: 'https://apcentral.collegeboard.org/courses/ap-world-history/exam',
  updates: 'https://apcentral.collegeboard.org/courses/ap-history-exam-updates',
  ced: 'https://apcentral.collegeboard.org/pdf/ap-world-history-modern-course-and-exam-description.pdf',
};

const PRACTICE_NOTE = "Chronicle's score is automatic practice feedback. It is not an AP score and cannot judge accuracy the way a teacher or an AP Reader can.";

export const HELP: Record<HelpKind, { title: string; intro: string; sections: HelpSection[] }> = {
  saq: {
    title: 'Short-answer questions (SAQ)',
    intro: 'Three short parts, each worth a point. Answer exactly what each part asks, with specific evidence.',
    sections: [
      { id: 'rubric', title: 'Official scoring criteria (College Board)', official: true, body: [
        { list: [
          'Each SAQ has three parts (A, B, C). Each part is worth 1 point, so a question is worth 3 points.',
          'Each point is earned on its own: a weak part A does not cost you part B.',
          'A part earns its point when it does what its task verb asks (identify, describe or explain) and is historically defensible (accurate).',
          'On the exam you answer 3 SAQs in 40 minutes (20% of your score). From May 2027, question 1 uses a secondary text source, question 2 a primary text source, and question 3 a non-text source such as an image, map or chart.',
        ] },
        PRACTICE_NOTE,
      ] },
      { id: 'verbs', title: 'Identify, describe, explain', body: [
        { list: [
          'Identify: name one correct, specific thing. One accurate sentence is enough.',
          'Describe: give the relevant details of it: what it was, who, where, what it involved. More than naming.',
          'Explain: say how or why. Connect your evidence to the question with words like "because", "so", "which led to".',
        ] },
        'Read the verb before you write. A beautiful description does not earn an "explain" point.',
      ] },
      { id: 'structure', title: 'A structure that works (Chronicle tip)', body: [
        { list: [
          'Answer: respond to the question directly in your first sentence.',
          'Cite: add one specific piece of evidence (a name, place, policy, date, or what the source shows).',
          'Explain: for "explain" parts, add a sentence that says how or why the evidence answers the question.',
        ] },
        'Write in complete sentences. Two or three sentences per part is usually right.',
      ] },
      { id: 'evidence', title: 'Using specific evidence', body: [
        'Specific means a reader could look it up: "the Ottoman devshirme", "Champa rice", "the 1453 conquest of Constantinople". Vague means it could describe almost anything: "religion", "trade", "the government".',
        'When a source is given, use it: say what in the source supports your answer, in your own words.',
      ] },
      { id: 'examples', title: 'Examples of strong answers (other topics)', body: [
        { label: 'Identify one way the Columbian Exchange affected the Americas.', example: 'The Columbian Exchange brought smallpox to the Americas, which killed a very large share of the Indigenous population.' },
        { label: 'Describe one change in Song China\'s economy.', example: 'Song China\'s economy became more commercial: fast-ripening Champa rice let farmers grow more food, and growing market towns used coins and paper money to trade.' },
        { label: 'Explain one reason the Atlantic slave trade grew from 1450 to 1750.', example: 'The slave trade grew because plantation owners in the Americas needed large numbers of workers to grow sugar, and disease had killed much of the Indigenous population, so planters bought enslaved Africans instead.' },
      ] },
      { id: 'mistakes', title: 'Common mistakes', body: [{ list: [
        'Answering a different verb than the one asked (identifying when you must explain).',
        'Repeating the question back without adding anything new.',
        'A list of keywords instead of sentences.',
        'Using evidence from the wrong time period. Check the dates in the question.',
        'Writing three answers for one part. Give one, well.',
      ] }] },
    ],
  },
  leq: {
    title: 'Long essay question (LEQ)',
    intro: 'An argument from your own knowledge. Make a claim, set it in context, support it with specific evidence, and use historical reasoning.',
    sections: [
      { id: 'rubric', title: 'Official scoring criteria (College Board, 6 points)', official: true, body: [
        { list: [
          'Thesis or claim (1 point): a claim that responds to the prompt, can be defended with evidence, and sets up a line of reasoning. It must be in the introduction or conclusion.',
          'Contextualization (1 point): describes the broader historical context relevant to the prompt: events, developments or processes before, during or continuing after the period. More than a passing phrase.',
          'Evidence (2 points): 1 point for giving at least two specific examples relevant to the topic; 2 points for using at least two specific, relevant examples to support an argument that responds to the prompt.',
          'Analysis and reasoning (2 points): 1 point for using historical reasoning (comparison, causation, or continuity and change) to frame or structure the argument; 1 point for showing a complex understanding of the topic, using evidence to corroborate, qualify or modify the argument.',
          'From May 2027 there is one required LEQ with a broad prompt (no choice between questions). The rubric and the evidence needed stay the same.',
        ] },
        'In Chronicle\'s comparison LEQ, the practice scorer gives the complexity point for explaining both a similarity and a difference and why each existed. That is one accepted way to show complexity, not the only one.',
        PRACTICE_NOTE,
      ] },
      { id: 'focus', title: 'Where most points are lost (Chronicle tip)', body: [
        'Students most often miss contextualization and complexity. Write context about the time before or around your topic and link it to the prompt. For complexity, explain both a similarity and a difference (comparison), several causes (causation), or both what changed and what stayed the same (continuity and change).',
      ] },
      { id: 'thesis', title: 'A defensible thesis', steps: [0], body: [
        'A thesis answers the question and gives reasons. Ask yourself: could a reasonable person argue the opposite? If not, it is not a claim yet.',
        { label: 'Weak (restates the prompt), on a different topic', example: 'Spain and Portugal built their overseas empires in different ways.' },
        { label: 'Strong (claim + line of reasoning), on a different topic', example: 'Although both Spain and Portugal built empires through sea power, Spain relied on large land conquests in the Americas while Portugal built a network of fortified trading posts, because Portugal had too few people to rule large territories.' },
      ] },
      { id: 'context', title: 'Contextualization', steps: [1], body: [
        'Zoom out. What was happening before or around the topic that helps explain it? Write 2 or 3 sentences, and tie the last one to your argument.',
        { list: ['Name a specific development (an empire, a war, a technology, a trade network).', 'Place it in time: "before 1450", "by the 1500s", "after the Mongol conquests".', 'Connect it: "This set the stage for..."'] },
      ] },
      { id: 'evidence', title: 'Choosing and explaining evidence', steps: [2], body: [
        'Pick evidence you can explain, not just name. Two well-explained, specific examples beat six names.',
        'For each one: what it was, and how it supports your claim ("This shows... because...").',
        'In a comparison, include evidence for both sides you compare.',
      ] },
      { id: 'reasoning', title: 'Historical reasoning', steps: [3], body: [
        { list: [
          'Comparison: explain how and why two things were similar or different.',
          'Causation: explain how and why one thing led to another; distinguish main causes from minor ones.',
          'Continuity and change: explain what changed and what stayed the same over time, and why.',
        ] },
        'Let the reasoning organize the essay: for a comparison, each body paragraph can take one similarity or one difference.',
      ] },
      { id: 'complexity', title: 'Showing complexity', steps: [3], body: [
        'Complexity means your argument shows nuance throughout, not a single sentence tacked on. Ways to do it:',
        { list: [
          'Explain both similarities and differences (or both causes and effects, or both continuity and change).',
          'Explain several causes and weigh which mattered more.',
          'Explain how the topic looked from more than one perspective.',
          'Make a connection to another region or period, and explain it.',
          'Use evidence that cuts against your claim, and show how it qualifies it.',
        ] },
      ] },
      { id: 'outline', title: 'Recommended outline (Chronicle tip)', body: [{ list: [
        'Introduction: 2–3 sentences of context, then your thesis.',
        'Body paragraph 1: first reason, with at least one specific example, explained.',
        'Body paragraph 2: second reason (for a comparison: a similarity or difference), with evidence, explained.',
        'Body paragraph 3 (if time): a complication or contrast that qualifies your argument.',
        'Conclusion: restate the thesis with a new insight.',
      ] }] },
      { id: 'mistakes', title: 'Common mistakes and fixes', body: [{ list: [
        'A thesis that only restates the prompt. Fix: add "because..." and two reasons.',
        'Context that is one phrase. Fix: 2–3 sentences on what came before.',
        'Vague evidence ("religion", "the army"). Fix: name the policy or institution.',
        'Describing without explaining. Fix: after each example, say how it supports the claim.',
        'Evidence outside the time period. Check the dates.',
      ] }] },
    ],
  },
  dbq: {
    title: 'Document-based question (DBQ)',
    intro: 'An argument built on seven documents plus your own knowledge, with attention to who wrote each document and why.',
    sections: [
      { id: 'rubric', title: 'Official scoring criteria (College Board, 7 points)', official: true, body: [
        { list: [
          'Thesis or claim (1 point): a claim that responds to the prompt, can be defended with evidence, and sets up a line of reasoning.',
          'Contextualization (1 point): describes a broader historical context relevant to the prompt. More than a phrase.',
          'Evidence from the documents (2 points): 1 point for accurately describing (not just quoting) the content of at least three documents relevant to the topic; 2 points for using the content of at least four documents to support an argument.',
          'Evidence beyond the documents (1 point): at least one additional piece of specific historical evidence, not found in the documents, that is relevant to an argument.',
          'Sourcing (1 point): for at least two documents, explain how or why the document\'s point of view, purpose, historical situation and/or audience is relevant to an argument.',
          'Complexity (1 point): shows a complex understanding of the topic through sophisticated argument and/or effective use of evidence.',
          'From May 2027 the DBQ\'s documents can come from anywhere in 1200–2001; the rubric stays the same. On the exam you have about 60 minutes, including a 15-minute reading period, and the DBQ is 25% of your score.',
        ] },
        'Chronicle\'s practice scorer checks complexity one way (a document that qualifies your thesis, explained). The official point can be earned in other ways too; see "Showing complexity".',
        PRACTICE_NOTE,
      ] },
      { id: 'focus', title: 'Where most points are lost (Chronicle tip)', body: [
        'In scored student essays from 2025, the rows students missed most were contextualization, evidence beyond the documents, sourcing and complexity. A few habits earn most of them:',
        { list: [
          'Contextualization: describe what was happening before or around the topic in 2 or 3 sentences, then say how it leads to the prompt. A one-line "throughout history" opener does not count.',
          'Evidence beyond the documents: name one specific thing no document mentions, and explain how it supports your claim. It must be different from what you used for context.',
          'Sourcing: for two documents, explain HOW the author, audience, purpose or situation shapes what the document says. "The author is a merchant" is a label; "as a merchant, he cared about tolls, so..." is sourcing.',
          'Complexity: build it in, not bolt it on. Explain more than one cause, or both change and continuity, or source most of the documents.',
        ] },
        { label: 'Context that earns the point (a different topic)', example: 'In the late 1700s, Enlightenment writers argued that rulers should be judged by whether they protected natural rights, and the American Revolution had just shown that colonists could break from an empire. These ideas spread to Haiti, where enslaved people heard the language of liberty while sugar plantations made huge profits.' },
        { label: 'Outside evidence that earns the point (a different topic)', example: 'The 1791 uprising in Saint-Domingue, led at first by Boukman, shows that enslaved people acted on revolutionary ideas themselves, which supports the claim that the revolution was driven from below.' },
      ] },
      { id: 'prompt', title: 'Understanding the prompt', steps: [0], body: [
        { list: [
          'Find the task: "evaluate the extent", "compare", "explain the causes". "Extent" needs a judgment: greatly, partly, very little.',
          'Find the limits: which region, which years. Evidence outside them does not count.',
          'Find the categories: political, economic, social, cultural. They help you group documents.',
        ] },
      ] },
      { id: 'thesis', title: 'A defensible thesis', steps: [0], body: [
        'Answer the question, take a position, and give two reasons that fit your position. Make sure your reasons actually support the stance you chose.',
        { label: 'Strong, on a different topic', example: 'The Industrial Revolution changed women\'s lives to a great extent, because factory work moved many young women out of the home for wages, and because middle-class families built a new ideal of women as homemakers.' },
      ] },
      { id: 'context', title: 'Contextualization', steps: [1], body: [
        'Describe the bigger picture: what came before or around the topic. Write 2 or 3 sentences that end by connecting to the prompt.',
      ] },
      { id: 'docs', title: 'Organizing and using documents', steps: [2], body: [
        { list: [
          'Group the documents by what they show (by reason, not in number order).',
          'Describe each one in your own words. Copying the document\'s sentences is quoting, not describing.',
          'Then use it: "This shows that... because...". Tie each document to a reason in your thesis.',
          'A document that disagrees with you is useful: use it as a counterpoint and explain why it does not overturn your claim.',
        ] },
      ] },
      { id: 'hipp', title: 'Sourcing with HIPP', steps: [3], body: [
        'Pick one element and explain how it affects what the document says, or how reliable or useful it is. Naming the author is not enough.',
        { list: [
          'Historical situation: what was happening when it was written, and how that shaped it.',
          'Intended audience: who it was for, and how that changed what was said.',
          'Purpose: why it was written (to persuade, praise, record, warn).',
          'Point of view: who the author was, and how their position shaped the account.',
        ] },
        { label: 'Example (a different document)', example: 'Because the Spanish friar wrote his account to persuade the king to protect Indigenous people, he may have emphasized the colonists\' cruelty, so it is strong evidence of the debate in Spain but must be weighed against other sources.' },
      ] },
      { id: 'outside', title: 'Evidence beyond the documents', steps: [2], body: [
        'Bring in one specific thing the documents do not mention: a person, event, policy or place. Then explain how it supports your argument. Naming it is not enough.',
      ] },
      { id: 'complexity', title: 'Showing complexity', steps: [4], body: [
        'Ways students earn this point:',
        { list: [
          'Explaining nuance: several causes, or both similarity and difference, or both change and continuity.',
          'Explaining multiple perspectives, using sourcing to show why the documents disagree.',
          'Qualifying your argument with documents that point the other way, explained.',
          'Making connections across regions or periods, explained.',
          'Using the documents very effectively, for example sourcing more of them than the rubric requires.',
        ] },
        'Complexity should run through the argument. One "however" sentence at the end rarely earns it.',
      ] },
      { id: 'outline', title: 'Recommended outline (Chronicle tip)', body: [{ list: [
        'Introduction: context (2–3 sentences), then thesis with two reasons.',
        'Body 1: reason 1, with 2–3 documents described and used, one sourced.',
        'Body 2: reason 2, with 2–3 documents, one sourced, plus your outside evidence.',
        'Body 3: the counterpoint documents, and how they qualify your thesis (complexity).',
        'Conclusion: restate your judgment of the extent.',
      ] }] },
      { id: 'mistakes', title: 'Common mistakes', body: [{ list: [
        'Summarizing documents one by one with no argument.',
        'Quoting instead of describing.',
        'Sourcing that only names the author ("Doc 3 is by a merchant") without explaining the effect.',
        'Outside evidence that is really in a document.',
        'A thesis whose reasons argue against its own stance.',
      ] }] },
    ],
  },
};
