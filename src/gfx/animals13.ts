// Idle poses for tethered animals drawn as props (v0.13, tester bug: the horses at the Crossroads never
// moved; they were props drawn once). The same horse as v0.7's prop (bay coat, dark mane and tail, red
// saddle cloth), in four poses from the vault's animal study: standing, grazing with the head down,
// head up and alert, and resting a hind leg. The tail swish is a separate pose so it can play now and then.
import { type G, R, O, shade } from './paint';

const poly = (g: G, c: string, pts: number[]) => {
  g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath(); g.fill();
};

export type HorsePose = 'stand' | 'graze' | 'look' | 'rest' | 'swish';

export function drawHorse(g: G, pose: HorsePose): void {
  shade(g, 26, 41, 20, 3);
  const b = '#7a4a2a', d = '#5a3418', mane = '#2a1a10';
  // Legs: the near hind leg is cocked (shorter, hoof tipped) when resting.
  ([[12, 26, 14], [18, 27, 14], [32, 26, 14], [38, 27, 14]] as number[][]).forEach(([x, y, h], i) => {
    if (pose === 'rest' && i === 1) { R(g, d, x, y, 4, 10); R(g, d, x + 1, y + 10, 3, 2); return; }
    R(g, i % 2 ? d : b, x, y, 4, h);
  });
  O(g, b, 26, 22, 16, 8); O(g, d, 26, 27, 14, 3);
  // Neck and head.
  if (pose === 'graze') {
    poly(g, b, [36, 20, 46, 26, 50, 36, 44, 38, 40, 28]); O(g, b, 47, 37, 4, 3); R(g, '#1d1420', 47, 34, 2, 2);
    R(g, mane, 38, 18, 9, 3); R(g, '#5a8a3a', 44, 40, 8, 2); // a tuft of grass at the mouth
  } else if (pose === 'look') {
    poly(g, b, [36, 20, 42, 2, 48, 3, 44, 22]); O(g, b, 46, 4, 4, 3); R(g, '#1d1420', 45, 2, 2, 2);
    R(g, b, 44, -1, 2, 3); R(g, mane, 37, 3, 3, 15);
  } else {
    poly(g, b, [36, 20, 44, 6, 50, 8, 44, 22]); O(g, b, 48, 9, 4, 3); R(g, '#1d1420', 47, 7, 2, 2);
    R(g, mane, 38, 6, 3, 12);
  }
  // Tail: hanging, or swished out to the side.
  if (pose === 'swish') { poly(g, mane, [10, 18, 4, 22, 0, 30, 4, 30, 9, 24]); }
  else R(g, mane, 9, 18, 3, 12);
  R(g, '#b3302e', 20, 16, 12, 5); // saddle cloth
}
