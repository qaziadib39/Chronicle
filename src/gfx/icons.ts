// 24 x 24 item icons, used both as game textures and as images in the journal.
import { type G, R, O, mk, outline } from './paint';
import { MORE_ICONS } from './props2';

export const ICONS: Record<string, (g: G) => void> = {
  scroll: (g) => {
    R(g, '#f1e3bd', 5, 5, 14, 14); R(g, '#d9c493', 5, 16, 14, 3); O(g, '#e8d4a2', 5, 12, 3, 7); O(g, '#e8d4a2', 19, 12, 3, 7);
    [8, 11, 14].forEach((y) => R(g, '#8a5a34', 8, y, y === 14 ? 6 : 8, 1)); R(g, '#b3302e', 10, 18, 4, 4);
  },
  book: (g) => { R(g, '#8f2d2a', 4, 4, 16, 17); R(g, '#b3402e', 4, 4, 16, 3); R(g, '#f1e3bd', 6, 7, 12, 12); R(g, '#e8c46a', 9, 10, 6, 1); R(g, '#e8c46a', 9, 13, 6, 1); R(g, '#5a1a18', 4, 4, 3, 17); },
  coin: (g) => { O(g, '#b8872a', 12, 12, 8, 8); O(g, '#e8c46a', 12, 12, 7, 7); O(g, '#f6e08f', 10, 10, 3, 3); R(g, '#b8872a', 11, 9, 2, 6); },
  ...MORE_ICONS,
};

const cache: Record<string, string> = {};
/** A data URL of an icon, scaled up crisply, for use in HTML. */
export function iconURL(key: string, size = 48): string {
  const k = `${key}@${size}`;
  if (cache[k]) return cache[k];
  const draw = ICONS[key] ?? ICONS.sparkle;
  const [c, g] = mk(24, 24); draw(g); outline(g, 24, 24);
  const [big, bg] = mk(size, size); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, size, size);
  return (cache[k] = big.toDataURL());
}
