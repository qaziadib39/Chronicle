// AP framework tags for every quest, challenge and source, by id. Started from the vault note
// "AP Framework - Chronicles Coverage Map". #needs-review: these are judgement calls, not yet checked
// by a teacher. validate.ts checks every code exists and every piece of content is tagged.
import type { ApTags } from './apwh-framework';

export const AP_TAGS: Record<string, ApTags> = {
  // Challenges
  c1: { apTopics: ['2.1', '2.2'], apSkills: ['3.A', '3.B', '3.D', '2.B'], apThemes: ['ECN', 'GOV'] },
  c2: { apTopics: ['2.3'], apSkills: ['3.D', '2.A'], apThemes: ['ECN', 'GOV'] },
  c3: { apTopics: ['2.2', '2.3', '2.5', '2.6'], apSkills: ['1.A', '1.B', '2.C', '3.A'], apReasoning: 'causation', apThemes: ['ENV', 'CDI', 'GOV'] },
  c4: { apTopics: ['2.1', '2.2', '2.3', '2.7', '3.1', '3.2'], apSkills: ['2.B', '4.B', '6.A', '6.B', '6.C', '6.D'], apReasoning: 'causation', apThemes: ['GOV', 'ECN'] },
  c5: { apTopics: ['3.2', '3.3', '3.4'], apSkills: ['6.A', '6.B', '6.C', '6.D'], apReasoning: 'comparison', apThemes: ['GOV', 'CDI'] },
  c6: { apTopics: ['2.3', '1.5'], apSkills: ['3.A', '2.C', '5.A'], apThemes: ['ECN', 'CDI'] },
  c7: { apTopics: ['3.1', '3.2'], apSkills: ['2.B', '4.A', '5.B'], apThemes: ['GOV', 'TEC'] },
  c8: { apTopics: ['2.1', '2.2'], apSkills: ['3.A', '5.A', '5.B'], apReasoning: 'ccot', apThemes: ['ECN', 'GOV'] },
  // Main quests
  q1: { apTopics: ['1.2', '2.2'], apThemes: ['GOV'] },
  q2: { apTopics: ['2.1', '2.2'], apThemes: ['ECN'] },
  q3: { apTopics: ['2.2'], apSkills: ['3.D'], apThemes: ['ECN', 'GOV'] },
  cr_paper: { apTopics: ['2.1', '2.2', '1.1'], apThemes: ['ECN', 'GOV'] },
  q4: { apTopics: ['2.3', '1.5'], apThemes: ['ENV', 'ECN'] },
  q5: { apTopics: ['2.3'], apThemes: ['ECN', 'GOV'] },
  q6: { apTopics: ['2.3', '2.5'], apThemes: ['ECN', 'CDI'] },
  po_wind: { apTopics: ['2.3', '2.6'], apThemes: ['ENV', 'TEC'] },
  q7: { apTopics: ['3.1'], apThemes: ['GOV', 'TEC'] },
  q8: { apTopics: ['3.2', '3.3'], apThemes: ['GOV'] },
  q9: { apTopics: ['3.4'], apReasoning: 'comparison', apThemes: ['GOV'] },
  q10: { apTopics: ['2.7', '3.2'], apThemes: ['GOV', 'ECN'] },
  ba_coin: { apTopics: ['3.2', '4.6'], apThemes: ['ECN', 'GOV'] },
  // Side and secret quests
  cr_horses: { apTopics: ['2.2'], apThemes: ['GOV', 'TEC'] },
  cr_faiths: { apTopics: ['2.5', '1.2'], apThemes: ['CDI'] },
  cr_goods: { apTopics: ['2.1', '2.5'], apThemes: ['ECN'] },
  cr_count: { apTopics: ['2.2'], apThemes: ['GOV'] },
  po_share: { apTopics: ['2.3', '1.5'], apThemes: ['GOV', 'ECN'] },
  po_sewn: { apTopics: ['2.3'], apThemes: ['TEC', 'ENV'] },
  po_gold: { apTopics: ['2.3', '2.5'], apThemes: ['ECN', 'GOV'] },
  po_coast: { apTopics: ['2.3'], apThemes: ['ENV', 'TEC'] },
  ba_legit: { apTopics: ['3.3'], apThemes: ['GOV', 'CDI'] },
  ba_law: { apTopics: ['3.2'], apThemes: ['GOV', 'SIO'] },
  ba_silk: { apTopics: ['3.1', '3.3'], apThemes: ['ECN', 'CDI'] },
  cr_lodge: { apTopics: ['1.2', '2.5'], apThemes: ['CDI'] },
  cr_sutra: { apTopics: ['2.5'], apThemes: ['CDI'] },
  po_bowl: { apTopics: ['2.3', '2.5'], apThemes: ['CDI', 'ECN'] },
  po_kamal: { apTopics: ['2.3'], apThemes: ['TEC'] },
  ba_mohur: { apTopics: ['3.1'], apSkills: ['5.A'], apThemes: ['ECN'] },
  ba_mark: { apTopics: ['3.3'], apThemes: ['CDI', 'GOV'] },
  // Sources
  ledger: { apTopics: ['2.1', '2.2'], apThemes: ['ECN'] },
  coin: { apTopics: ['1.2', '2.2'], apThemes: ['ECN', 'GOV', 'CDI'] },
  letter: { apTopics: ['2.1', '2.2', '2.7'], apThemes: ['CDI', 'GOV'] },
  monsoon: { apTopics: ['2.3', '4.1'], apThemes: ['TEC', 'ECN'] },
  kilwa: { apTopics: ['1.5', '2.3', '4.4'], apThemes: ['ECN', 'GOV'] },
  stele: { apTopics: ['2.3', '1.1'], apThemes: ['GOV'] },
  millet: { apTopics: ['3.2'], apThemes: ['GOV', 'SIO'] },
  army: { apTopics: ['3.1', '3.2'], apThemes: ['GOV', 'TEC'] },
  mughal: { apTopics: ['3.2', '3.3'], apThemes: ['GOV', 'CDI'] },
  // v0.9 real sources from the vault
  pegolotti: { apTopics: ['2.1', '2.2'], apThemes: ['ECN', 'GOV'] },
  kilwa_chronicle: { apTopics: ['1.5', '2.3'], apThemes: ['CDI', 'GOV'] },
  battuta_tabriz: { apTopics: ['2.1', '2.2', '1.7'], apThemes: ['ECN', 'CDI'] },
  rubruck: { apTopics: ['2.2', '2.7'], apThemes: ['CDI', 'GOV'] },
  monks: { apTopics: ['1.2', '2.2'], apThemes: ['CDI', 'GOV'] },
  coin_kilwa: { apTopics: ['1.5', '2.3'], apThemes: ['GOV', 'ECN', 'CDI'] },
  coin_song: { apTopics: ['2.3', '2.7'], apThemes: ['ECN', 'CDI'] },
  zurara: { apTopics: ['4.4', '4.5'], apThemes: ['SIO', 'ECN'] },
  evliya: { apTopics: ['3.2'], apThemes: ['ECN', 'GOV', 'SIO'] },
  montagu: { apTopics: ['3.3', '3.4'], apThemes: ['SIO', 'CDI'] },
  bernier: { apTopics: ['3.2', '3.4'], apThemes: ['GOV', 'ECN', 'SIO'] },
  gulbadan: { apTopics: ['3.1', '3.2'], apThemes: ['GOV', 'SIO'] },
  catalan: { apTopics: ['1.5', '2.4'], apThemes: ['ECN', 'CDI'] },
  pirireis: { apTopics: ['4.1', '4.2'], apThemes: ['TEC', 'CDI'] },
  matrakci: { apTopics: ['3.1', '3.3'], apThemes: ['GOV', 'CDI'] },
  braun_kilwa: { apTopics: ['1.5', '4.4'], apThemes: ['ECN', 'GOV'] },
  abulughod: { apTopics: ['2.1', '2.3', '2.7'], apThemes: ['ECN'] },
  windmap: { apTopics: ['2.3', '2.6'], apThemes: ['ENV'] },
  polo_tauris: { apTopics: ['2.1', '2.2'], apThemes: ['ECN', 'CDI'] },
  battuta_kilwa: { apTopics: ['2.3', '2.5', '1.7'], apThemes: ['ECN', 'CDI'] },
  busbecq_merit: { apTopics: ['3.2'], apThemes: ['GOV', 'SIO'] },
  tabrizmap: { apTopics: ['2.1', '2.2'], apThemes: ['ECN', 'GOV'] },
  akcechart: { apTopics: ['3.2', '4.6'], apThemes: ['ECN', 'GOV'] },
  // v0.11 sources (data/sourcesV11.ts)
  acosta: { apTopics: ['4.3', '4.4', '4.6'], apThemes: ['ECN', 'ENV'] },
  gerard: { apTopics: ['4.3'], apThemes: ['ENV', 'ECN'] },
  sandys: { apTopics: ['4.3', '4.8'], apThemes: ['ECN', 'CDI'] },
  rycaut: { apTopics: ['3.2', '4.7', '4.8'], apThemes: ['GOV', 'SIO'] },
  casta: { apTopics: ['4.7'], apThemes: ['SIO', 'CDI'] },
  chardin: { apTopics: ['4.3', '4.8'], apThemes: ['ECN', 'CDI'] },
  barros: { apTopics: ['4.4', '4.8'], apThemes: ['GOV', 'ECN'] },
  hakluyt: { apTopics: ['3.2', '4.8'], apThemes: ['GOV', 'ECN'] },
};

/** AP topics a save has practised: passed challenges, finished quests and sources read. */
export function topicsPractised(s: { passed: string[]; examined: string[]; quests: Record<string, { status: string }> }): string[] {
  const ids = [...s.passed, ...s.examined, ...Object.keys(s.quests).filter((q) => s.quests[q].status === 'done')];
  return [...new Set(ids.flatMap((id) => AP_TAGS[id]?.apTopics ?? []))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}
