// Clothing sold by tailors in each place. Looks only, no stats. Each piece is simplified and drawn
// in the game's own pixel style; notes say what it is based on. #needs-review for dress history.
import type { HatKind } from './types';

export type Slot = 'head' | 'robe' | 'sash';
export interface ClothDef {
  id: string; slot: Slot; name: string; region: string; cost: number;
  /** What the piece changes on the character. */
  hat?: HatKind; hatColor?: string; robe?: string; trim?: string;
  note: string;
}

export const CLOTHES: ClothDef[] = [
  // Ilkhanate Persia, 1290s
  { id: 'cr_felt_cap', slot: 'head', name: 'Mongol felt hat', region: 'crossroads', cost: 6, hat: 'mongol', hatColor: '#3a4a6a',
    note: 'Mongol riders and officials wore brimmed felt hats; Persian paintings of the Ilkhanate period show them. Simplified.' },
  { id: 'cr_turban', slot: 'head', name: 'White turban', region: 'crossroads', cost: 5, hat: 'turban', hatColor: '#efe8d8',
    note: 'Turbans were common among Persian men, especially scholars and merchants.' },
  { id: 'cr_silk_robe', slot: 'robe', name: 'Patterned silk robe', region: 'crossroads', cost: 12, robe: '#7a2f5a',
    note: 'Silks traded along the Silk Roads; robes of honor were a famous gift at Mongol courts. Colour simplified.' },
  { id: 'cr_sash_gold', slot: 'sash', name: 'Gold-thread sash', region: 'crossroads', cost: 4, trim: '#e8c46a',
    note: 'Belts and sashes held robes closed; gold thread marked wealth. Simplified.' },
  // Swahili coast, c. 1450
  { id: 'po_kofia', slot: 'head', name: 'Embroidered cap', region: 'port', cost: 4, hat: 'kufi', hatColor: '#f3e9cf',
    note: 'A close-fitting cap like the later Swahili kofia. How such caps looked in 1450 is uncertain; simplified.' },
  { id: 'po_white_robe', slot: 'robe', name: 'Long white cotton robe', region: 'port', cost: 8, robe: '#efe8d8',
    note: 'Cotton cloth from Gujarat was one of the main imports of the coast. The cut is simplified.' },
  { id: 'po_indigo', slot: 'robe', name: 'Indigo cloth', region: 'port', cost: 10, robe: '#2a3a7a',
    note: 'Indigo-dyed cotton from India was a valued trade good across the Indian Ocean.' },
  { id: 'po_sash_red', slot: 'sash', name: 'Red cotton sash', region: 'port', cost: 3, trim: '#c43d3d',
    note: 'Simplified; coloured cloth was among the imports traded for gold and ivory.' },
  // Ottoman Istanbul, c. 1590
  { id: 'ba_sarik', slot: 'head', name: 'Wrapped turban (sarık)', region: 'bazaar', cost: 6, hat: 'turban', hatColor: '#f3e9cf',
    note: 'Ottoman men wore turbans wrapped around a cap; shape and size showed rank. Simplified.' },
  { id: 'ba_kaftan', slot: 'robe', name: 'Kaftan', region: 'bazaar', cost: 14, robe: '#2a5a4a',
    note: 'The kaftan was the standard Ottoman robe, from plain wool to the sultan\'s silk brocades.' },
  { id: 'ba_kaftan_red', slot: 'robe', name: 'Crimson kaftan', region: 'bazaar', cost: 16, robe: '#8a1f2a',
    note: 'Simplified; rich reds came from dyes such as madder and kermes.' },
  { id: 'ba_kusak', slot: 'sash', name: 'Striped sash (kuşak)', region: 'bazaar', cost: 4, trim: '#e8c46a',
    note: 'A long cloth sash wound around the waist over the kaftan.' },
];

export const CLOTH: Record<string, ClothDef> = Object.fromEntries(CLOTHES.map((c) => [c.id, c]));
