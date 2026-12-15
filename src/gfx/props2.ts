// Props and icons added in v0.5: Silk Road, Swahili coast, Ottoman Istanbul, and interiors.
// Same procedural pixel-art style as art.ts. Each draw fills a canvas of the size in data/props.ts,
// with the prop's base along the bottom edge.
import { type G, R, O, adj, shade, rng } from './paint';

const poly = (g: G, c: string, pts: number[]) => {
  g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath(); g.fill();
};
const arch = (g: G, c: string, x: number, yb: number, w: number, h: number) => {
  g.fillStyle = c; g.beginPath(); g.moveTo(x, yb); g.lineTo(x, yb - h + w / 2); g.arc(x + w / 2, yb - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, yb); g.closePath(); g.fill();
};
const dome = (g: G, c: string, cx: number, yb: number, rx: number, ry: number) => {
  g.save(); g.beginPath(); g.rect(cx - rx - 1, yb - ry - 1, rx * 2 + 2, ry + 1); g.clip();
  O(g, adj(c, -28), cx + 2, yb, rx, ry); O(g, c, cx, yb, rx, ry); O(g, adj(c, 30), cx - rx * 0.35, yb - ry * 0.55, rx * 0.3, ry * 0.25); g.restore();
};
const brick = (g: G, base: string, x: number, y: number, w: number, h: number, seed: number) => {
  R(g, base, x, y, w, h); const r = rng(seed);
  for (let yy = y + 3; yy < y + h; yy += 6) for (let xx = x + ((yy / 6) % 2 ? 0 : 5); xx < x + w - 2; xx += 10) R(g, adj(base, r() < 0.5 ? -16 : 10), xx, yy, 8, 1);
};

// ---- Silk Road
const caravanserai = (g: G) => {
  shade(g, 120, 150, 112, 7);
  brick(g, '#c9a46a', 12, 56, 216, 96, 21); R(g, '#a8844e', 12, 56, 216, 6); R(g, '#8a6a3a', 12, 146, 216, 6);
  for (let x = 12; x < 228; x += 12) R(g, '#c9a46a', x, 48, 7, 8);
  [[20, 0], [220, 1]].forEach(([cx]) => { R(g, '#b8925a', cx - 12, 36, 24, 116); R(g, '#d4b47a', cx - 12, 36, 6, 116); dome(g, '#a8844e', cx, 38, 13, 10); });
  R(g, '#d4b47a', 84, 14, 72, 138); R(g, '#b8925a', 84, 14, 6, 138);
  R(g, '#2f6a98', 84, 14, 72, 8); for (let x = 86; x < 154; x += 8) R(g, '#e8dcc0', x, 17, 4, 2);
  arch(g, '#3f86bd', 94, 150, 52, 112); arch(g, '#2a1a24', 100, 150, 40, 98);
  for (let i = 0; i < 6; i++) R(g, '#7cc2ea', 98 + i * 7, 46, 3, 3);
  [[34, 92], [58, 92], [182, 92], [206, 92]].forEach(([x, y]) => arch(g, '#5a3a22', x - 7, y + 26, 14, 26));
};
const ger = (g: G) => {
  shade(g, 40, 60, 34, 4);
  R(g, '#efe6d2', 10, 30, 60, 30); R(g, '#d9ccb0', 10, 30, 8, 30); R(g, '#c9b48a', 10, 44, 60, 3);
  poly(g, '#e2d6bc', [6, 32, 40, 8, 74, 32]); poly(g, '#c9b890', [40, 8, 74, 32, 56, 32]);
  O(g, '#8a2a2a', 40, 10, 6, 3);
  R(g, '#b3302e', 33, 40, 14, 20); R(g, '#e8c46a', 33, 40, 14, 2); R(g, '#e8c46a', 39, 42, 2, 18);
};
const chapel = (g: G) => {
  shade(g, 48, 120, 42, 5);
  brick(g, '#d9ccb0', 14, 44, 68, 76, 31); R(g, '#b8ab8b', 14, 44, 6, 76);
  dome(g, '#8a7a5a', 48, 46, 26, 20); R(g, '#c9a24d', 47, 6, 3, 22); R(g, '#c9a24d', 41, 12, 15, 3);
  arch(g, '#3a2418', 38, 120, 20, 36); R(g, '#c9a24d', 47, 90, 2, 30);
  arch(g, '#2a2230', 22, 80, 10, 18); arch(g, '#2a2230', 64, 80, 10, 18); R(g, '#ffd77a', 24, 66, 6, 4); R(g, '#ffd77a', 66, 66, 6, 4);
};
const stable = (g: G) => {
  shade(g, 64, 76, 60, 4);
  [8, 44, 84, 118].forEach((x) => R(g, '#5b3a22', x, 30, 5, 46));
  R(g, '#8a6038', 4, 54, 120, 4); O(g, '#d9b45a', 34, 70, 18, 7); O(g, '#e8c870', 92, 70, 20, 7);
  poly(g, '#7a5030', [0, 34, 20, 8, 108, 8, 128, 34]); poly(g, '#9a6a40', [0, 34, 20, 8, 30, 8, 12, 34]);
  for (let x = 24; x < 110; x += 12) R(g, '#5b3a22', x, 10, 2, 22);
};
const horse = (g: G) => {
  shade(g, 26, 41, 20, 3); const b = '#7a4a2a', d = '#5a3418';
  [[12, 26], [18, 27], [32, 26], [38, 27]].forEach(([x, y], i) => R(g, i % 2 ? d : b, x, y, 4, 14));
  O(g, b, 26, 22, 16, 8); O(g, d, 26, 27, 14, 3);
  poly(g, b, [36, 20, 44, 6, 50, 8, 44, 22]); O(g, b, 48, 9, 4, 3); R(g, '#1d1420', 47, 7, 2, 2);
  R(g, '#2a1a10', 38, 6, 3, 12); R(g, '#2a1a10', 9, 18, 3, 12); R(g, '#b3302e', 20, 16, 12, 5);
};
const notice = (g: G) => {
  shade(g, 20, 50, 14, 2); R(g, '#5b3a22', 8, 14, 4, 38); R(g, '#5b3a22', 28, 14, 4, 38);
  R(g, '#8a6038', 4, 10, 32, 24); R(g, '#f1e3bd', 8, 13, 24, 18);
  [17, 21, 25].forEach((y) => R(g, '#8a5a34', 11, y, 18, 1)); R(g, '#b3302e', 24, 26, 5, 4);
};

// ---- Swahili coast
const warehouse = (g: G) => {
  shade(g, 80, 120, 74, 6);
  brick(g, '#e8dfca', 10, 40, 140, 80, 41); R(g, '#c9bea6', 10, 40, 8, 80);
  R(g, '#b8ab8b', 6, 34, 148, 8); R(g, '#9c8f70', 6, 40, 148, 2);
  for (let x = 14; x < 150; x += 16) R(g, '#6a4a2a', x, 42, 6, 4);
  R(g, '#6a3a22', 58, 66, 44, 54); R(g, '#8a5232', 58, 66, 44, 4);
  for (let y = 74; y < 118; y += 10) R(g, '#4a2616', 58, y, 44, 1);
  [[26, 70], [122, 70]].forEach(([x, y]) => { R(g, '#2a2230', x, y, 12, 14); R(g, '#2a8a9a', x - 2, y, 2, 14); R(g, '#2a8a9a', x + 12, y, 2, 14); });
};
const mosqueCoral = (g: G) => {
  shade(g, 80, 124, 74, 6);
  brick(g, '#e8dcc0', 10, 52, 140, 72, 51); R(g, '#cfc2a2', 10, 52, 8, 72);
  [32, 64, 96, 128].forEach((cx) => dome(g, '#e0d4b4', cx, 54, 15, 14));
  R(g, '#d4c8a8', 4, 50, 152, 5);
  [[20], [48], [104], [132]].forEach(([x]) => arch(g, '#3a2a22', x, 104, 12, 26));
  arch(g, '#2a1a14', 68, 124, 24, 44);
  O(g, '#f3f3ff', 32, 84, 4, 3); O(g, '#3f86bd', 32, 84, 2, 2); O(g, '#f3f3ff', 128, 84, 4, 3); O(g, '#3f86bd', 128, 84, 2, 2);
};
const mtepe = (g: G) => {
  O(g, 'rgba(0,10,30,.35)', 80, 88, 70, 7);
  g.fillStyle = '#5b3a22'; g.beginPath(); g.moveTo(8, 66); g.quadraticCurveTo(80, 92, 154, 60); g.lineTo(150, 76); g.quadraticCurveTo(80, 100, 16, 82); g.closePath(); g.fill();
  for (let x = 24; x < 146; x += 8) R(g, '#c9b27c', x, 70 + Math.sin(x / 20) * 2, 2, 2);
  R(g, '#3a2418', 78, 8, 4, 62); R(g, '#3a2418', 50, 12, 60, 3);
  R(g, '#d9c690', 52, 15, 56, 44); for (let y = 19; y < 58; y += 6) R(g, '#b8a470', 52, y, 56, 1); for (let x = 58; x < 108; x += 10) R(g, '#b8a470', x, 15, 1, 44);
  poly(g, '#3a2418', [150, 60, 160, 50, 156, 64]);
};
const scale = (g: G) => {
  shade(g, 20, 50, 14, 2); R(g, '#5b3a22', 18, 10, 4, 40); R(g, '#7a5030', 10, 46, 20, 4);
  R(g, '#b8872a', 4, 10, 32, 3); O(g, '#e8c46a', 20, 11, 3, 3);
  [[6], [30]].forEach(([x]) => { R(g, '#8a6a3a', x, 12, 1, 12); O(g, '#c9a24d', x, 26, 6, 2); O(g, '#e8c46a', x, 25, 5, 1.5); });
};
/** A baobab of the Swahili coast (v0.11): a fat bottle-shaped trunk, short thick branches like roots in the air, sparse leaves. */
const baobab = (g: G) => {
  shade(g, 48, 104, 32, 5);
  for (let y = 30; y < 104; y++) { // the bottle: narrow neck, swelling to a wide belly, a little flare at the foot
    const t = (y - 30) / 74, half = 9 + 17 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.1)) + (t > 0.92 ? (t - 0.92) * 60 : 0);
    R(g, '#8a7a6a', 48 - half, y, half * 2, 1); R(g, '#a89888', 48 - half, y, half * 0.55, 1); R(g, '#6a5c4e', 48 + half * 0.55, y, half * 0.45, 1);
  }
  const r = rng(4); for (let i = 0; i < 14; i++) R(g, '#6a5c4e', 34 + r() * 28, 48 + r() * 50, 1, 4 + r() * 6); // folds in the bark
  ([[40, 30, 22, 20], [56, 30, 74, 18], [48, 30, 46, 12], [44, 30, 30, 26], [52, 30, 66, 26]] as number[][]).forEach(([x0, y0, x1, y1]) => {
    for (let s = 0; s <= 1; s += 0.08) R(g, '#7a6a5a', x0 + (x1 - x0) * s - 2, y0 + (y1 - y0) * s - 2, 4 - s * 2, 4 - s * 2);
  });
  [[22, 16, 11], [74, 14, 12], [46, 8, 10], [32, 22, 8], [62, 22, 8]].forEach(([x, y, rr]) => { O(g, '#4f7a3a', x, y, rr, rr * 0.6); O(g, '#6a9a4a', x - 2, y - 2, rr * 0.5, rr * 0.3); });
};
const nets = (g: G) => {
  shade(g, 26, 38, 22, 2); R(g, '#5b3a22', 4, 6, 3, 32); R(g, '#5b3a22', 45, 6, 3, 32); R(g, '#7a5030', 2, 6, 48, 3);
  g.strokeStyle = '#c9b27c'; g.lineWidth = 1;
  for (let x = 8; x < 46; x += 5) { g.beginPath(); g.moveTo(x, 9); g.lineTo(x + 3, 30); g.stroke(); }
  for (let y = 12; y < 30; y += 5) { g.beginPath(); g.moveTo(7, y); g.lineTo(45, y + 1); g.stroke(); }
};

// ---- Ottoman Istanbul
const pencilMinaret = (g: G, x: number, yb: number, h: number) => {
  R(g, '#e8e0cc', x - 4, yb - h, 8, h); R(g, '#c9bfa6', x - 4, yb - h, 3, h);
  R(g, '#d4c8aa', x - 7, yb - h * 0.6, 14, 3); R(g, '#d4c8aa', x - 7, yb - h * 0.85, 14, 3);
  poly(g, '#6f7f9a', [x - 5, yb - h, x, yb - h - 26, x + 5, yb - h]); R(g, '#e8c46a', x - 1, yb - h - 32, 2, 7);
};
const mosqueBig = (g: G) => {
  shade(g, 128, 178, 118, 7);
  brick(g, '#e6dcc4', 28, 112, 200, 66, 61); R(g, '#c9bfa6', 28, 112, 8, 66);
  R(g, '#e0d6bc', 64, 86, 128, 28);
  dome(g, '#7a8a9a', 128, 88, 46, 44); dome(g, '#8a9aaa', 82, 112, 24, 18); dome(g, '#8a9aaa', 174, 112, 24, 18);
  dome(g, '#8a9aaa', 44, 114, 12, 9); dome(g, '#8a9aaa', 212, 114, 12, 9);
  R(g, '#e8c46a', 127, 30, 2, 16); O(g, '#e8c46a', 128, 30, 3, 3);
  for (let x = 70; x < 190; x += 14) R(g, '#3a3040', x, 92, 4, 6);
  arch(g, '#2a2230', 112, 178, 32, 50); R(g, '#3f86bd', 112, 124, 32, 4);
  [44, 72, 184, 212].forEach((x) => arch(g, '#3a3040', x - 6, 160, 12, 22));
  pencilMinaret(g, 14, 178, 136); pencilMinaret(g, 242, 178, 136);
};
const palaceGate = (g: G) => {
  shade(g, 100, 152, 94, 6);
  brick(g, '#e8e0cc', 10, 60, 180, 92, 71); R(g, '#cfc5ac', 10, 60, 8, 92);
  for (let x = 10; x < 190; x += 12) R(g, '#e8e0cc', x, 52, 8, 8);
  [[26], [174]].forEach(([cx]) => { R(g, '#ddd3ba', cx - 16, 30, 32, 122); poly(g, '#6f7f9a', [cx - 18, 30, cx, 4, cx + 18, 30]); R(g, '#e8c46a', cx - 1, 0, 2, 6); });
  arch(g, '#c9bfa6', 66, 152, 68, 92); arch(g, '#2a1a24', 74, 152, 52, 80);
  R(g, '#2a5a8a', 70, 54, 60, 10); for (let x = 74; x < 126; x += 8) R(g, '#e8c46a', x, 57, 4, 3);
  R(g, '#b3302e', 92, 30, 16, 20); O(g, '#e8c46a', 100, 40, 4, 4);
};
const barracks = (g: G) => {
  shade(g, 80, 100, 74, 5);
  brick(g, '#d9ccb0', 10, 44, 140, 56, 81); R(g, '#b8ab8b', 10, 44, 8, 56);
  poly(g, '#a8442e', [2, 46, 20, 18, 140, 18, 158, 46]); for (let x = 22; x < 140; x += 8) R(g, '#7a2a1a', x, 20, 2, 26);
  for (let x = 24; x < 140; x += 22) { R(g, '#2a2230', x, 58, 10, 12); R(g, '#7a1f2a', x - 1, 56, 12, 2); }
  arch(g, '#3a2418', 70, 100, 20, 30);
};
const kiosk = (g: G) => {
  shade(g, 48, 96, 42, 5);
  R(g, '#2f86a8', 16, 46, 64, 50); for (let y = 50; y < 94; y += 8) for (let x = 18; x < 78; x += 8) { R(g, '#e8f0f2', x + 3, y + 3, 2, 2); R(g, '#c43d3d', x, y, 2, 2); }
  arch(g, '#2a1a24', 38, 96, 20, 32);
  poly(g, '#8a5a34', [4, 48, 20, 28, 76, 28, 92, 48]); R(g, '#5b3a22', 4, 46, 88, 3); dome(g, '#7a8a9a', 48, 30, 16, 14); R(g, '#e8c46a', 47, 8, 2, 8);
};
/** An Oriental plane (v0.11): a thick trunk with a flared root and patchy, peeling bark, branches, and a broad crown of leaf clumps wider than tall. */
const planeTree = (g: G) => {
  shade(g, 44, 96, 30, 5);
  R(g, '#8a7e66', 37, 52, 14, 44); R(g, '#8a7e66', 33, 90, 22, 6); R(g, '#8a7e66', 35, 86, 18, 4);
  const r = rng(13), patch = ['#d9ccb0', '#b8ab8b', '#a2b08a', '#6e6450'];
  for (let i = 0; i < 26; i++) R(g, patch[Math.floor(r() * 4)], 37 + r() * 12, 54 + r() * 40, 2 + r() * 3, 2 + r() * 3);
  R(g, '#6e6450', 48, 52, 3, 44); // shade side of the trunk
  for (const [x0, x1, y1] of [[40, 22, 42], [48, 68, 40], [44, 40, 26]]) for (let s = 0; s <= 1; s += 0.1) R(g, '#7a6e58', 40 + (x1 - x0) * s + (x0 - 40), 56 + (y1 - 56) * s, 3, 3);
  const leaf = '#5a8a3a', clumps = [[44, 40, 24], [20, 50, 15], [68, 50, 15], [28, 26, 14], [60, 26, 14], [44, 18, 12], [12, 42, 9], [76, 42, 9]];
  const dark = adj(leaf, -30), lite = adj(leaf, 28), tuft = rng(21);
  clumps.forEach(([x, y, rr]) => O(g, dark, x + 2, y + 4, rr, rr * 0.8));
  clumps.forEach(([x, y, rr]) => O(g, leaf, x, y, rr, rr * 0.8));
  clumps.forEach(([x, y, rr]) => { for (let k = 0; k < rr; k++) { const a = tuft() * Math.PI * 2; R(g, Math.sin(a) > 0.3 ? dark : leaf, x + Math.cos(a) * (rr + 0.5) - 1, y + Math.sin(a) * rr * 0.8 - 1, 2, 2); } });
  clumps.forEach(([x, y, rr]) => O(g, lite, x - rr * 0.3, y - rr * 0.35, rr * 0.45, rr * 0.3));
};
const rack = (g: G) => {
  shade(g, 20, 42, 16, 2); R(g, '#5b3a22', 4, 12, 3, 30); R(g, '#5b3a22', 33, 12, 3, 30); R(g, '#7a5030', 2, 14, 36, 3); R(g, '#7a5030', 2, 34, 36, 3);
  [9, 16, 23, 30].forEach((x) => { R(g, '#3a2a22', x, 4, 2, 34); R(g, '#8a8a98', x, 2, 2, 6); });
};

// ---- Interiors
const shelf = (g: G) => {
  shade(g, 32, 58, 30, 2); R(g, '#6b4426', 2, 2, 60, 56); R(g, '#4a2e1a', 6, 6, 52, 48);
  [6, 22, 38].forEach((y, i) => {
    R(g, '#8a5a34', 4, y + 14, 56, 3);
    for (let x = 8; x < 56; x += 7) { const c = ['#8f2d2a', '#2a5a8a', '#f1e3bd', '#3a6a3a'][(x + i) % 4]; R(g, c, x, y + 2, 5, 12); }
  });
};
const chest = (g: G) => { shade(g, 16, 26, 14, 2); R(g, '#7a4a26', 3, 10, 26, 16); R(g, '#9a6a3a', 3, 6, 26, 6); R(g, '#c9a24d', 3, 12, 26, 2); R(g, '#c9a24d', 14, 14, 4, 5); };
const lowTable = (g: G) => {
  shade(g, 28, 30, 26, 3); R(g, '#6b4426', 4, 10, 48, 6); R(g, '#8a5a34', 4, 8, 48, 3); R(g, '#4a2e1a', 8, 16, 4, 12); R(g, '#4a2e1a', 44, 16, 4, 12);
  R(g, '#f1e3bd', 14, 4, 14, 6); R(g, '#8a5a34', 34, 3, 6, 6);
};
const cushion = (g: G) => { O(g, '#7a2522', 16, 9, 15, 6); O(g, '#a83a2e', 16, 8, 13, 5); R(g, '#e8c46a', 10, 7, 12, 1); };
const bales = (g: G) => {
  shade(g, 22, 36, 20, 3); R(g, '#efe6d2', 4, 10, 36, 26); R(g, '#d9ccb0', 4, 10, 6, 26);
  R(g, '#8a6a3a', 4, 18, 36, 2); R(g, '#8a6a3a', 4, 28, 36, 2); R(g, '#8a6a3a', 20, 10, 2, 26);
};
const jars = (g: G) => {
  shade(g, 18, 36, 16, 2);
  [[10, 0], [26, 1]].forEach(([x, i]) => { O(g, i ? '#a8582e' : '#c06a3a', x, 24, 9, 12); R(g, '#7a3a1e', x - 4, 8, 8, 4); O(g, '#e8b080', x - 3, 20, 2, 4); });
};
const brazier = (g: G) => {
  shade(g, 14, 28, 12, 2); R(g, '#3a3a44', 6, 16, 16, 10); R(g, '#5a5a68', 4, 14, 20, 3); R(g, '#3a3a44', 7, 26, 3, 4); R(g, '#3a3a44', 18, 26, 3, 4);
  O(g, '#ff8a2a', 14, 12, 6, 5); O(g, '#ffd04a', 14, 11, 3, 3);
};

export const MORE_PROPS: Record<string, { draw: (g: G) => void; ol?: boolean }> = {
  caravanserai: { draw: caravanserai }, ger: { draw: ger }, chapel: { draw: chapel }, stable: { draw: stable }, horse: { draw: horse }, notice: { draw: notice },
  warehouse: { draw: warehouse }, mosque_coral: { draw: mosqueCoral }, mtepe: { draw: mtepe, ol: false }, scale: { draw: scale }, baobab: { draw: baobab }, nets: { draw: nets },
  mosque_big: { draw: mosqueBig }, palace_gate: { draw: palaceGate }, barracks: { draw: barracks }, kiosk: { draw: kiosk }, plane_tree: { draw: planeTree }, rack: { draw: rack },
  shelf: { draw: shelf }, chest: { draw: chest }, low_table: { draw: lowTable }, cushion: { draw: cushion, ol: false }, bales: { draw: bales }, jars: { draw: jars }, brazier: { draw: brazier },
};

// ---- Icons (24 x 24)
export const MORE_ICONS: Record<string, (g: G) => void> = {
  tablet: (g) => { R(g, '#9a9aa8', 6, 3, 12, 18); R(g, '#c9c9d4', 7, 4, 10, 16); O(g, '#3a3a44', 12, 6, 2, 2); [9, 12, 15].forEach((y) => R(g, '#6a6a78', 9, y, 6, 1)); },
  note: (g) => { R(g, '#c9b890', 3, 4, 18, 16); R(g, '#e8dcc0', 4, 5, 16, 14); R(g, '#8a5a34', 6, 7, 12, 1); R(g, '#b3302e', 6, 11, 5, 5); R(g, '#b3302e', 14, 12, 4, 4); },
  tile: (g) => { g.fillStyle = '#2f86a8'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 6 : 11; g.lineTo(12 + Math.cos(a) * r, 12 + Math.sin(a) * r); } g.closePath(); g.fill(); O(g, '#e8c46a', 12, 12, 4, 4); O(g, '#c43d3d', 12, 12, 2, 2); },
  bowl: (g) => { O(g, '#4a8a6a', 12, 13, 10, 6); O(g, '#7ab89a', 12, 11, 9, 4); O(g, '#3a6a52', 12, 11, 6, 2); },
  cloth: (g) => { R(g, '#b8872a', 4, 5, 16, 14); for (let x = 5; x < 20; x += 4) R(g, '#f6e08f', x, 6, 2, 12); R(g, '#8a2a2a', 4, 11, 16, 2); },
  kamal: (g) => { R(g, '#8a5a34', 4, 4, 10, 8); R(g, '#a06e42', 4, 4, 10, 2); g.strokeStyle = '#d9c690'; g.lineWidth = 1; g.beginPath(); g.moveTo(9, 12); g.lineTo(19, 21); g.stroke(); [14, 17].forEach((x) => O(g, '#d9c690', x, x - 1 + 2, 1.5, 1.5)); },
  beads: (g) => { for (let i = 0; i < 7; i++) { const a = Math.PI * 0.15 + (i * Math.PI * 0.7) / 6; O(g, '#d9622a', 12 + Math.cos(a) * 8, 6 + Math.sin(a) * 12, 2.5, 2.5); } },
  rope: (g) => { g.strokeStyle = '#a8844e'; g.lineWidth = 3; g.beginPath(); g.arc(12, 12, 7, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#c9a46a'; g.lineWidth = 1; g.beginPath(); g.arc(12, 12, 4, 0, Math.PI * 2); g.stroke(); },
  shard: (g) => { poly(g, '#f3f3ff', [3, 8, 14, 3, 21, 10, 16, 20, 6, 18]); O(g, '#2a5aa8', 12, 10, 3, 2); O(g, '#2a5aa8', 9, 15, 2, 2); R(g, '#2a5aa8', 15, 13, 3, 1); },
  seal: (g) => { R(g, '#f1e3bd', 4, 5, 16, 15); g.strokeStyle = '#2a5aa8'; g.lineWidth = 1.5; g.beginPath(); g.arc(12, 10, 4, Math.PI, 0); g.stroke(); g.strokeStyle = '#c9a24d'; g.beginPath(); g.moveTo(7, 12); g.lineTo(18, 9); g.stroke(); R(g, '#8a5a34', 7, 16, 10, 1); },
  scales: (g) => { R(g, '#5b3a22', 11, 6, 2, 14); R(g, '#b8872a', 4, 6, 16, 2); O(g, '#e8c46a', 5, 14, 4, 2); O(g, '#e8c46a', 19, 14, 4, 2); R(g, '#7a5030', 7, 20, 10, 2); },
  sparkle: (g) => { poly(g, '#fff6c0', [12, 1, 14, 10, 23, 12, 14, 14, 12, 23, 10, 14, 1, 12, 10, 10]); O(g, '#ffffff', 12, 12, 2, 2); },
  herb: (g) => { O(g, '#d9c690', 12, 15, 8, 6); for (let i = 0; i < 9; i++) O(g, '#2a1a14', 7 + (i % 3) * 5, 12 + Math.floor(i / 3) * 3, 1.5, 1.5); R(g, '#8a6a3a', 9, 7, 6, 3); },
  feather: (g) => { g.strokeStyle = '#3a2a22'; g.lineWidth = 1; g.beginPath(); g.moveTo(5, 20); g.lineTo(18, 4); g.stroke(); poly(g, '#e8dcc0', [18, 4, 20, 10, 10, 17, 9, 13]); },
  map: (g) => { R(g, '#e8d4a2', 3, 5, 18, 14); R(g, '#5a8a3a', 6, 8, 6, 5); R(g, '#3f86bd', 13, 10, 6, 6); R(g, '#b3302e', 10, 12, 2, 2); R(g, '#8a5a34', 3, 5, 18, 1); },
  lamp: (g) => { O(g, '#c9a24d', 12, 15, 8, 4); R(g, '#c9a24d', 18, 12, 4, 2); O(g, '#ff8a2a', 7, 11, 2, 3); },
};
