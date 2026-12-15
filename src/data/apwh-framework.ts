// The AP World History: Modern course framework (CED effective Fall 2026), as tags for game data.
// Topic numbers, titles, skill codes and theme codes are official labels; no CED prose is copied.
// Source: vault notes "AP Framework - Units and Topics", "Skills and Reasoning" and "Themes".

export const UNITS: Record<number, { title: string; dates: string }> = {
  1: { title: 'The Global Tapestry', dates: 'c. 1200–c. 1450' },
  2: { title: 'Networks of Exchange', dates: 'c. 1200–c. 1450' },
  3: { title: 'Land-Based Empires', dates: 'c. 1450–c. 1750' },
  4: { title: 'Transoceanic Interconnections', dates: 'c. 1450–c. 1750' },
  5: { title: 'Revolutions', dates: 'c. 1750–c. 1900' },
  6: { title: 'Consequences of Industrialization', dates: 'c. 1750–c. 1900' },
  7: { title: 'Global Conflict', dates: 'c. 1900–present' },
  8: { title: 'Cold War and Decolonization', dates: 'c. 1900–present' },
  9: { title: 'Globalization', dates: 'c. 1900–present' },
};

export const TOPICS: Record<string, string> = {
  '1.1': 'Developments in East Asia from c. 1200 to c. 1450',
  '1.2': 'Developments in Dar al-Islam from c. 1200 to c. 1450',
  '1.3': 'Developments in South and Southeast Asia from c. 1200 to c. 1450',
  '1.4': 'State Building in the Americas',
  '1.5': 'State Building in Africa',
  '1.6': 'Developments in Europe from c. 1200 to c. 1450',
  '1.7': 'Comparison in the Period from c. 1200 to c. 1450',
  '2.1': 'The Silk Roads',
  '2.2': 'The Mongol Empire and the Making of the Modern World',
  '2.3': 'Exchange in the Indian Ocean',
  '2.4': 'Trans-Saharan Trade Routes',
  '2.5': 'Cultural Consequences of Connectivity',
  '2.6': 'Environmental Consequences of Connectivity',
  '2.7': 'Comparison of Economic Exchange',
  '3.1': 'Empires Expand',
  '3.2': 'Empires: Administration',
  '3.3': 'Empires: Belief Systems',
  '3.4': 'Comparison in Land-Based Empires',
  '4.1': 'Technological Innovations from 1450 to 1750',
  '4.2': 'Exploration: Causes and Events from 1450 to 1750',
  '4.3': 'Columbian Exchange',
  '4.4': 'Maritime Empires Established',
  '4.5': 'Maritime Empires Maintained and Developed',
  '4.6': 'Internal and External Challenges to State Power from 1450 to 1750',
  '4.7': 'Changing Social Hierarchies from 1450 to 1750',
  '4.8': 'Continuity and Change from 1450 to 1750',
  '5.1': 'The Enlightenment',
  '5.2': 'Nationalism and Revolutions in the Period from 1750 to 1900',
  '5.3': 'Industrial Revolution Begins',
  '5.4': 'Industrialization Spreads in the Period from 1750 to 1900',
  '5.5': 'Technology of the Industrial Age',
  '5.6': "Industrialization: Government's Role from 1750 to 1900",
  '5.7': 'Economic Developments and Innovations in the Industrial Age',
  '5.8': 'Reactions to the Industrial Economy from 1750 to 1900',
  '5.9': 'Society and the Industrial Age',
  '5.10': 'Continuity and Change in the Industrial Age',
  '6.1': 'Rationales for Imperialism from 1750 to 1900',
  '6.2': 'State Expansion from 1750 to 1900',
  '6.3': 'Indigenous Responses from 1750 to 1900',
  '6.4': 'Global Economic Development from 1750 to 1900',
  '6.5': 'Economic Imperialism from 1750 to 1900',
  '6.6': 'Causes of Migration in an Interconnected World',
  '6.7': 'Effects of Migration',
  '6.8': 'Causation in the Imperial Age',
  '7.1': 'Shifting Power After 1900',
  '7.2': 'Causes of World War I',
  '7.3': 'Conducting World War I',
  '7.4': 'The Economy in the Interwar Period',
  '7.5': 'Unresolved Tensions After World War I',
  '7.6': 'Causes of World War II',
  '7.7': 'Conducting World War II',
  '7.8': 'Mass Atrocities After 1900',
  '7.9': 'Causation in Global Conflict', // confirmed 2026-12-10 against current AP review guides (Albert, Fiveable)
  '8.1': 'Setting the Stage for the Cold War and Decolonization',
  '8.2': 'The Cold War',
  '8.3': 'Effects of the Cold War',
  '8.4': 'Spread of Communism After 1900',
  '8.5': 'Decolonization',
  '8.6': 'Newly Independent States',
  '8.7': 'Global Resistance to Established Order After 1900',
  '8.8': 'End of the Cold War',
  '8.9': 'Causation in the Age of the Cold War and Decolonization',
  '9.1': 'Advances in Technology and Exchange After 1900',
  '9.2': 'Technological Advances and Limitations After 1900: Disease',
  '9.3': 'Technological Advances: Debates About the Environment After 1900',
  '9.4': 'Economics in the Global Age',
  '9.5': 'Calls for Reform and Responses After 1900',
  '9.6': 'Globalized Culture After 1900',
  '9.7': 'Resistance to Globalization After 1900',
  '9.8': 'Institutions Developing in a Globalized World',
  '9.9': 'Continuity and Change in a Globalized World',
};

export const SKILLS: Record<string, string> = {
  '1.A': 'Identify a development or process', '1.B': 'Explain a development or process',
  '2.A': "Identify a source's point of view, purpose, situation or audience", '2.B': "Explain a source's point of view, purpose, situation or audience", '2.C': 'Explain the limits of a source',
  '3.A': 'Identify a claim', '3.B': 'Identify the evidence for a claim', '3.C': "Compare two sources' arguments", '3.D': 'Explain how evidence supports, modifies or refutes a claim',
  '4.A': 'Identify the context of a development', '4.B': 'Explain how a development fits a broader context',
  '5.A': 'Identify patterns among developments', '5.B': 'Explain how one development relates to another',
  '6.A': 'Make a defensible claim', '6.B': 'Support a claim with specific evidence', '6.C': 'Use reasoning to connect evidence and claim', '6.D': 'Corroborate, qualify or modify an argument',
};

export type Reasoning = 'comparison' | 'causation' | 'ccot';
export const REASONING: Record<Reasoning, string> = { comparison: 'Comparison', causation: 'Causation', ccot: 'Continuity and change' };

export type ThemeCode = 'ENV' | 'CDI' | 'GOV' | 'ECN' | 'SIO' | 'TEC';
export const THEMES: Record<ThemeCode, string> = {
  ENV: 'Humans and the Environment', CDI: 'Cultural Developments and Interactions', GOV: 'Governance',
  ECN: 'Economic Systems', SIO: 'Social Interactions and Organization', TEC: 'Technology and Innovation',
};

export type StimulusType = 'primary_text' | 'secondary_text' | 'image' | 'map' | 'chart';

/** Framework tags any piece of content can carry. Tags are from the coverage map and still #needs-review. */
export interface ApTags {
  apTopics?: string[];
  apSkills?: string[];
  apReasoning?: Reasoning;
  apThemes?: ThemeCode[];
}

/** Problems with a set of tags (unknown codes). Empty when all codes exist. */
export function checkTags(where: string, t: ApTags): string[] {
  const out: string[] = [];
  for (const x of t.apTopics ?? []) if (!TOPICS[x]) out.push(`${where}: unknown AP topic ${x}`);
  for (const x of t.apSkills ?? []) if (!SKILLS[x]) out.push(`${where}: unknown AP skill ${x}`);
  for (const x of t.apThemes ?? []) if (!THEMES[x]) out.push(`${where}: unknown AP theme ${x}`);
  if (t.apReasoning && !REASONING[t.apReasoning]) out.push(`${where}: unknown reasoning ${t.apReasoning}`);
  return out;
}
