// All educational content, re-exported from one place. Content files hold data only;
// rules are `Condition` values evaluated in src/systems/.
export type * from './types';
export { SOURCES } from './sources';
export { CHALLENGES } from './challenges';
export { AREAS, AREA_LIST, REGIONS } from './areas';
export { QUEST_LIST } from './quests';
export { ARTIFACTS, ARTIFACT_LIST } from './artifacts';
export { CODEX, CODEX_LIST, SOURCE_CODEX, CHALLENGE_CODEX } from './codex';
export { RANKS, TITLES, TITLE_LIST, COSMETICS, ACHIEVEMENT_LIST } from './progression';

export const CHALLENGE_ORDER = ['c1', 'c8', 'c2', 'c6', 'c3', 'c7', 'c5', 'c4'];
