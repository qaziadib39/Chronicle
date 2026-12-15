// Content that carries historical claims a teacher has not read yet (vault: 08 Questions, "Teacher Review"
// notes, and each hand-back's "For teacher review" list). Keyed by question set, challenge or source id.
// The developer Question tester shows these as "awaiting teacher review" and can filter on them.
// When a teacher has checked an item, delete its line here and note it in the vault.

export const PENDING_REVIEW: Record<string, string> = {
  // v0.11 hand-back, "For teacher review"
  qs_acosta: 'Mita labour and mercury refining at Potosí (Q3 feedback)',
  qs_chardin: 'Coffee spread from Arabia in the 1500s-1600s and was unknown in Ghazan\'s Tabriz',
  qs_barros: 'Kilwa stayed a Muslim city after 1505; the Portuguese wanted its share of the Sofala gold',
  qs_silver_akce: 'Spanish silver reals circulated in Ottoman markets (Pamuk 1997)',
  qs_hierarchies: 'Wording of wrong choices such as "Indigenous nobles"',
  battuta_tabriz: 'Topic 1.7 tag (a judgement call)',
  battuta_kilwa: 'Topic 1.7 tag (a judgement call)',
  qs_battuta_two_cities: 'Uses both Ibn Battuta sources and their topic 1.7 tags',
};

export const awaitingReview = (ids: string[]): string[] => ids.filter((id) => id in PENDING_REVIEW).map((id) => `${id}: ${PENDING_REVIEW[id]}`);
