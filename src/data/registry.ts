// One place that indexes all content for the systems (quests, conditions, rewards).
// Content modules import only types, so this file has no cycles.
import type { Achievement, Area, Artifact, Challenge, CodexEntry, QuestDef, Rank, TitleDef } from './types';
import { AREA_LIST, AREAS } from './areas';
import { QUEST_LIST } from './quests';
import { ARTIFACT_LIST, ARTIFACTS } from './artifacts';
import { CODEX } from './codex';
import { ACHIEVEMENT_LIST, RANKS, TITLES } from './progression';
import { CHALLENGES } from './challenges';

const byOutdoorArea = (): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  for (const a of AREA_LIST) {
    const k = a.parent ?? a.id;
    (out[k] ??= []).push(...a.objects.map((o) => o.sourceId));
  }
  return out;
};

export const REG: {
  areas: Area[]; areaById: Record<string, Area>;
  quests: QuestDef[]; questById: Record<string, QuestDef>;
  artifacts: Artifact[]; artifactById: Record<string, Artifact>;
  codexById: Record<string, CodexEntry>; titleById: Record<string, TitleDef>;
  achievements: Achievement[]; ranks: Rank[];
  challengeById: Record<string, Challenge>;
  sourcesByArea: Record<string, string[]>;
} = {
  areas: AREA_LIST, areaById: AREAS,
  quests: QUEST_LIST, questById: Object.fromEntries(QUEST_LIST.map((q) => [q.id, q])),
  artifacts: ARTIFACT_LIST, artifactById: ARTIFACTS,
  codexById: CODEX, titleById: TITLES,
  achievements: ACHIEVEMENT_LIST, ranks: RANKS,
  challengeById: CHALLENGES,
  sourcesByArea: byOutdoorArea(),
};
