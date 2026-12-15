// Readability checks from the vault's art notes: greyscale and colour-blind versions of an image, and
// silhouette masks to make sure no two characters in a place look alike filled solid black.
// The pixel maths is pure (works on RGBA arrays) and tested; the canvas helpers wrap it.

/** Greyscale by luminance, in place. */
export function greyPixels(d: Uint8ClampedArray): void {
  for (let i = 0; i < d.length; i += 4) {
    const y = Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
    d[i] = d[i + 1] = d[i + 2] = y;
  }
}

/** Colour-vision simulation matrices (Machado et al. 2009, severity 1.0), applied in linear-ish RGB. */
export const CVD = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
} as const;
export type CvdKind = keyof typeof CVD;

export function cvdPixels(d: Uint8ClampedArray, kind: CvdKind): void {
  const m = CVD[kind];
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    d[i] = m[0] * r + m[1] * g + m[2] * b;
    d[i + 1] = m[3] * r + m[4] * g + m[5] * b;
    d[i + 2] = m[6] * r + m[7] * g + m[8] * b;
  }
}

/** Opaque-pixel mask (1 = solid). */
export function mask(d: Uint8ClampedArray): Uint8Array {
  const out = new Uint8Array(d.length / 4);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] > 100 ? 1 : 0;
  return out;
}

/** Share of pixels that differ between two masks of the same size (0 = identical silhouettes). */
export function maskDiff(a: Uint8Array, b: Uint8Array): number {
  let diff = 0, solid = 0;
  for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) diff++; if (a[i] || b[i]) solid++; }
  return solid ? diff / solid : 0;
}

/** Below this share of differing pixels, two silhouettes count as "look alike". */
export const ALIKE = 0.03;

/** Pairs of names whose silhouettes (any of the given masks per person) are too alike. */
export function alikePairs(people: { name: string; masks: Uint8Array[] }[]): [string, string, number][] {
  const out: [string, string, number][] = [];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const a = people[i], b = people[j];
    const d = Math.max(...a.masks.map((m, k) => maskDiff(m, b.masks[k])));
    if (d < ALIKE) out.push([a.name, b.name, Math.round(d * 1000) / 1000]);
  }
  return out;
}
