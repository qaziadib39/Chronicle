// Money changers (v0.10): a changer's table at the Crossroads and a changer's shop (sarraf) in Istanbul.
// None at Kilwa: there the background changer says big traders still paid in gold and cloth.
// What they do: take the foreign coins you pick up (data/goods.ts, `coin: true`), which merchants
// refuse, and pay you local money for them, less a fee shown before you agree (systems/changer.ts).
// The game still counts your own money as one purse with each place's coin name (systems/economy.ts),
// so nobody is ever stranded by a missing changer. Each board line cites a source in the game.
export interface Changer {
  /** What the menu is called. */
  title: string;
  /** One short line about the real money of the place, with where it comes from. */
  board: string;
  /** The short source line shown in the menu (v0.11); the full citation opens under it. */
  short: string;
  source: string;
}

/** The changer keeps one coin in this many (rounded up, at least one): a game rule, not a historical rate. */
export const FEE_ONE_IN = 10;

export const CHANGERS: Record<string, Changer> = {
  crossroads: {
    title: 'The changer\'s table',
    // v0.11: corrected after the teacher-review check (vault note "Teacher Review - v0.9 and v0.10 Claims").
    board: 'Here money is counted in silver aspers (dirhams). After Ghazan\'s coin reform of 1296-97, six aspers of Tauris made one bezant (dinar) of Tauris, as a Florentine merchant\'s handbook later records.',
    short: 'Pegolotti, c. 1340; Bates, Encyclopaedia Iranica',
    source: 'Pegolotti, Pratica della mercatura (c. 1340), trans. Yule, Cathay and the Way Thither, rev. Cordier, vol. 3 (1914), p. 159: "6 aspers of Tauris are equal to one Tauris bezant". The game\'s own source "pegolotti" quotes it. Bates, "Dirham ii", Encyclopaedia Iranica (1995): the reform of 1296-97 defined the dinar as six silver dirhams.',
  },
  bazaar: {
    title: 'The changer\'s shop',
    board: 'A gold piece that changed for 60 to 70 akçe before 1584 changed for 120 new akçe after the debasement: the new coin held a little over half the silver.',
    short: 'Tóth 1988; İnalcık 1951',
    source: 'S. L. Tóth, "The \'price revolution\' in the Ottoman Empire at the end of the sixteenth century", Acta Historica (Szeged) 87 (1988), pp. 35-36: about 60 akçe to the gold piece by 1550-66 and 70 by 1574; after the 1584-86 decree "120 new akçe". H. İnalcık, Belleten 15 (1951), p. 689: "One ducat rose from 60 akças to 120 and even more."',
  },
};
