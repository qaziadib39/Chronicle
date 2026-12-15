// Lays out speech bubbles so they never overlap each other or the HUD (tester report, v0.9).
// Each bubble wants to sit above its speaker; later bubbles move up, then sideways, else wait. Pure.
export interface Box { x: number; y: number; w: number; h: number }
export interface Want { id: string; x: number; y: number; w: number; h: number }
/** Where a bubble goes (centre-bottom anchor, like the speaker's head), or hidden = wait its turn. */
export interface Placed { id: string; x: number; y: number; hidden: boolean }

const GAP = 4;
/** Bubbles are anchored at their centre-bottom; this is the box they cover. */
const boxOf = (x: number, y: number, w: number, h: number): Box => ({ x: x - w / 2, y: y - h, w, h });
const hit = (a: Box, b: Box) => a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;

/**
 * Places bubbles in order (earlier ones keep their spot). Each later bubble tries its own spot,
 * then steps up to `lift` pixels, then the same heights shifted left and right; if nothing is free
 * it is hidden until a spot clears.
 */
export function placeBubbles(wants: Want[], avoid: Box[] = [], lift = 60): Placed[] {
  const taken: Box[] = [...avoid], out: Placed[] = [];
  for (const b of wants) {
    let spot: { x: number; y: number } | null = null;
    search: for (const dx of [0, -(b.w / 2 + GAP), b.w / 2 + GAP]) {
      for (let dy = 0; dy <= lift; dy += 6) {
        const x = b.x + dx, y = b.y - dy;
        if (!taken.some((t) => hit(t, boxOf(x, y, b.w, b.h)))) { spot = { x, y }; break search; }
      }
    }
    if (spot) taken.push(boxOf(spot.x, spot.y, b.w, b.h));
    out.push({ id: b.id, x: spot?.x ?? b.x, y: spot?.y ?? b.y, hidden: !spot });
  }
  return out;
}
