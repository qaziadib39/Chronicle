// Trade goods lying about in the world (v0.8): the player can pick them up and sell them to a
// merchant in each place at small, fixed prices. Goods are never sources, artifacts or quest items.
import type { IconKey } from './types';

/** A `coin` good is foreign money: merchants won't buy it, a money changer will (systems/changer.ts). */
export interface Good { id: string; name: string; price: number; icon: IconKey; note: string; coin?: boolean }

export const GOODS: Record<string, Good> = {
  cotton: { id: 'cotton', name: 'a bundle of raw cotton', price: 2, icon: 'cloth', note: 'Cotton was grown and traded across Persia and Central Asia.' },
  apricots: { id: 'apricots', name: 'a sack of dried apricots', price: 1, icon: 'herb', note: 'Dried fruit kept well on long caravan journeys.' },
  boriti: { id: 'boriti', name: 'a bundle of mangrove poles', price: 2, icon: 'rope', note: 'Straight mangrove poles from the East African coast were shipped north as building timber for Arabia and the Gulf.' },
  coconuts: { id: 'coconuts', name: 'a net of coconuts', price: 1, icon: 'bowl', note: 'Coconut palms gave food, oil and the fibre for coir rope.' },
  coffee: { id: 'coffee', name: 'a bag of coffee beans', price: 2, icon: 'bowl', note: 'Coffee came to Istanbul from Yemen through Egypt; the first coffeehouses opened there in the 1550s.' },
  // Foreign coins (v0.10): only a money changer takes them. Prices are game values; the real rates are on each changer's board (data/changers.ts).
  asper_trebizond: { id: 'asper_trebizond', name: 'a silver asper of Trebizond', price: 2, icon: 'coin', coin: true, note: 'Trebizond, on the Black Sea, was one of Tabriz\'s outlets to the west, and its rulers struck small silver coins called aspers.' },
  ducat: { id: 'ducat', name: 'a Venetian gold ducat', price: 8, icon: 'coin', coin: true, note: 'Venice\'s gold ducat was trusted across the Mediterranean; Ottoman changers valued it in akçe.' },
  real: { id: 'real', name: 'a Spanish silver coin', price: 4, icon: 'coin', coin: true, note: 'Silver from Spain\'s American mines, minted as pieces of eight, circulated widely in Ottoman markets after 1550 (Pamuk 1997).' },
  mohair: { id: 'mohair', name: 'a skein of mohair yarn', price: 2, icon: 'cloth', note: 'Mohair from Angora goats of central Anatolia was woven and sold abroad.' },
};
