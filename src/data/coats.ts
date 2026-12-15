// Coat colours for animals that come in several (v0.12, from the vault animal studies: "colour variety
// by palette swap on one shape" for horses, cats, goats; hens and dogs too). Each swap maps a colour
// used in the drawing (gfx/animalArt.ts, gfx/animalArt2.ts) to the variant's colour. The first coat
// of each kind is the drawing as it is. Colours only; which animals live where is in data/life/.
import type { CritterKind } from './types';

export interface Coat { name: string; swap: Record<string, string> }

export const COATS: Partial<Record<CritterKind, Coat[]>> = {
  horse: [
    { name: 'bay', swap: {} },
    { name: 'black', swap: { '#8a5232': '#3a3034', '#5e3520': '#241c20', '#a8683e': '#4e4248', '#6a3c26': '#2e2428', '#2a1a14': '#141012' } },
    { name: 'grey', swap: { '#8a5232': '#a8a4a0', '#5e3520': '#76726e', '#a8683e': '#c8c4bc', '#6a3c26': '#8a8682', '#2a1a14': '#4a4644' } },
    { name: 'chestnut', swap: { '#8a5232': '#a2582a', '#5e3520': '#74381a', '#a8683e': '#c07440', '#6a3c26': '#844422', '#2a1a14': '#8a4a22' } },
  ],
  cat: [
    { name: 'ginger tabby', swap: {} },
    { name: 'grey tabby', swap: { '#c47a3e': '#8e8a84', '#8a4e22': '#5a5652', '#ecc89a': '#d8d4cc' } },
    { name: 'black', swap: { '#c47a3e': '#2e2a2e', '#8a4e22': '#1e1a1e', '#ecc89a': '#5a5458' } },
    { name: 'cream', swap: { '#c47a3e': '#e2d4b8', '#8a4e22': '#b8a88c', '#ecc89a': '#f6efe2' } },
  ],
  goat: [
    { name: 'brown', swap: {} },
    { name: 'black', swap: { '#5e4a3c': '#2e2a2a', '#3e3028': '#1e1a1a', '#8a725e': '#4a4444' } },
    { name: 'pale', swap: { '#5e4a3c': '#d8ccb4', '#3e3028': '#9a8a72', '#8a725e': '#efe6d4' } },
  ],
  chicken: [
    { name: 'brown hen', swap: {} },
    { name: 'white hen', swap: { '#b8743a': '#ece6da', '#8a4e26': '#c8c0b0', '#5a3018': '#8a8274' } },
  ],
  dog: [
    { name: 'tan', swap: {} },
    { name: 'dark', swap: { '#a07a4a': '#5a4634', '#6e4e2c': '#3a2c20', '#5a3e22': '#30241a' } },
    { name: 'pale', swap: { '#a07a4a': '#d0bc94', '#6e4e2c': '#a08a64', '#5a3e22': '#8a7454' } },
  ],
};

/** Which coat the i-th animal of a group at x gets (spread so neighbours differ). */
export const coatIndex = (kind: CritterKind, i: number, x: number): number => {
  const n = COATS[kind]?.length ?? 1;
  return (i + Math.floor(x / 97)) % n;
};
