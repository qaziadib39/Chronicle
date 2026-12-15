// Money. One currency, earned only by playing, shown with each region's coin name. The names are
// real coins of each place and time; treating them as one currency is a game simplification.
// Sources: Ilkhanid silver dirhams; copper coins minted at Kilwa; the Ottoman silver akce.
export const COIN: Record<string, [one: string, many: string]> = {
  crossroads: ['silver dirham', 'silver dirhams'],
  port: ['Kilwa coin', 'Kilwa coins'],
  bazaar: ['akçe', 'akçe'],
};

export const coinText = (n: number, region: string): string => {
  const [one, many] = COIN[region] ?? COIN.crossroads;
  return `${n} ${n === 1 ? one : many}`;
};

/** Takes money if there is enough. Returns false (and changes nothing) otherwise. */
export function spend(s: { coins: number }, n: number): boolean {
  if (n < 0 || s.coins < n) return false;
  s.coins -= n;
  return true;
}
