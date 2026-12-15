// Which plants belong in which place (v0.13, tester bug: trees that did not fit their place, most of all
// at the Kilwa port). Every plant prop used outdoors must be listed for its place, with where the idea
// comes from. A test (v13.test.ts) fails if a place uses a plant that is not on its list, if a tree
// stands on a road, or if a tree is drawn over a building. To add a plant: draw it (src/gfx/), give it a
// size (props.ts), add it to PLANT_KINDS and to its place below with a source or a teacher-review note.

export const PLANT_KINDS = [
  'oak', 'oak_old', 'olive', 'cypress', 'palm', 'baobab', 'plane_tree', 'mangrove',
  'bush', 'bush_s', 'bush_l', 'bush_coast', 'bush_coast_l', 'scrub_dry', 'grass', 'flowers',
] as const;
export type PlantKind = (typeof PLANT_KINDS)[number];

/** Trees (as opposed to bushes and ground cover): these must not stand on a road or over a building. */
export const TREES: ReadonlySet<string> = new Set(['oak', 'oak_old', 'olive', 'cypress', 'palm', 'baobab', 'plane_tree', 'mangrove']);

export interface PlantNote {
  /** Where the idea comes from (a vault note), or why it is on the teacher-review list. */
  source: string;
  /** True when no vault source dates it to the game's period: listed in the teacher review. */
  review?: boolean;
}

export const PLACE_PLANTS: Record<'crossroads' | 'bazaar' | 'port', Partial<Record<PlantKind, PlantNote>>> = {
  // Outside Tabriz, 1290s: a dry caravan stop on the plain. Few trees.
  crossroads: {
    scrub_dry: { source: 'Greenery study: dry thorn and twig bushes on the dry hills; Place Layouts (v0.12): "dust and dry tufts, not grass".', review: true },
    grass: { source: 'Greenery study: grass clumps on the dry hills.', review: true },
    oak_old: { source: 'The quest landmark ("Pages under the Oak"). Oaks grow in the hills of Azerbaijan; no vault source puts one at a Tabriz caravan stop.', review: true },
    oak: { source: 'One shade tree by the west road (a sit spot). Same note as the old oak.', review: true },
    cypress: { source: 'Greenery study: cypress "possible in gardens" in Tabriz; planted by the Sufi lodge.', review: true },
    bush: { source: 'A dry-country bush (dull olive leaves over twigs), as in the greenery study.', review: true },
  },
  // Istanbul, c. 1590: stone streets; trees in the mosque precinct and gardens.
  bazaar: {
    cypress: { source: 'Greenery study: cypress "likely, especially in cemeteries"; Matrakci Nasuh (1537) paints gardens among the mosques.', review: true },
    plane_tree: { source: 'Greenery study: "big old plane trees by mosques and squares".', review: true },
    flowers: { source: 'Busbecq, Turkish Letters I (1550s): tulips in Turkish gardens. Colours ours.', review: true },
    bush_l: { source: 'A clipped garden bush in the mosque precinct (greenery study: hedges read as a garden someone looks after).', review: true },
  },
  // Kilwa, c. 1450: a coral-stone town on an island; orchards and gardens around it (Barbosa).
  // v0.13: no baobab or mangroves (the team asked for both to go; the drawings did not read well).
  port: {
    palm: { source: "Vasco da Gama's Roteiro (Ravenstein 1898): Swahili sails \"made of palm-matting\"; coconuts and coir in goods.ts; Braun and Hogenberg (1572) show palms." },
    bush_coast: { source: 'Low coastal scrub above the beach (greenery study: "some" thorn bushes at Kilwa).', review: true },
    bush_coast_l: { source: 'As bush_coast, larger.', review: true },
    grass: { source: 'Grass clumps on the gardens above the town (Barbosa: "orchards and fruit-gardens").', review: true },
  },
};

/** Plants never to use in any of the three places (from the greenery study). */
export const NEVER_PLANTS = ['cactus', 'prickly_pear', 'spruce', 'fir', 'birch', 'maple', 'pine_snow'] as const;
