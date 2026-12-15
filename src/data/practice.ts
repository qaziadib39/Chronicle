// Original practice prompts on the themes the past-FRQ library links to each place (vault:
// "AP Past FRQ Library"). Written for Chronicle; never College Board wording. Unscored: for
// writing practice with a teacher. Each names the rubric rows to aim at.
export interface PracticePrompt { place: 'crossroads' | 'port' | 'bazaar'; type: 'SAQ' | 'LEQ' | 'DBQ'; reasoning?: string; prompt: string; aim: string }

export const PRACTICE: PracticePrompt[] = [
  { place: 'crossroads', type: 'LEQ', reasoning: 'causation', aim: 'contextualization, complexity',
    prompt: 'Evaluate the extent to which Mongol rule changed how goods and ideas moved across Eurasia between 1250 and 1350.' },
  { place: 'crossroads', type: 'SAQ', aim: 'task verbs, specific evidence',
    prompt: 'a) Identify ONE way the Mongol khans encouraged long-distance merchants. b) Describe ONE way travel under Mongol rule spread a technology or an idea. c) Explain ONE limit of Mongol support for trade.' },
  { place: 'port', type: 'LEQ', reasoning: 'continuity and change', aim: 'contextualization, evidence, complexity',
    prompt: 'Evaluate the extent to which trade in the Indian Ocean changed, and the extent to which it stayed the same, between 1200 and 1450.' },
  { place: 'port', type: 'SAQ', aim: 'task verbs, sourcing',
    prompt: "a) Identify ONE environmental factor that shaped sailing in the Indian Ocean. b) Describe ONE way the rulers of Swahili city-states profited from trade. c) Explain ONE reason Ibn Battuta's account of Kilwa may not be fully reliable." },
  { place: 'bazaar', type: 'LEQ', reasoning: 'comparison', aim: 'contextualization, complexity',
    prompt: 'Compare the ways TWO land-based empires of 1450 to 1750 recruited and controlled the officials who ran them.' },
  { place: 'bazaar', type: 'SAQ', aim: 'sourcing, outside evidence',
    prompt: "a) Identify ONE claim Busbecq makes about how men rose in Ottoman service. b) Describe ONE piece of evidence that supports or complicates his claim. c) Explain ONE way his position as a Habsburg ambassador may have shaped his claim." },
  { place: 'bazaar', type: 'DBQ', reasoning: 'causation', aim: 'sourcing, outside evidence, complexity',
    prompt: 'Using the documents you have collected, evaluate the extent to which religion helped the rulers of land-based empires keep power from 1450 to 1750.' },
];
