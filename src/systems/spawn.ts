// Where the player appears (v0.13, from the v0.12 review: buildings moved, so a spot that was open in an
// old version may now be inside a wall). Positions are not saved (a save keeps only the place), so a
// player arrives at the place's spawn or an exit's spawn; this makes any of those safe anyway, including
// a developer rebuild at the player's own position: if the spot is not walkable, the nearest walkable
// spot is used instead, searching outwards ring by ring.

/** The nearest point to (x, y) where `walkable` holds, within `maxR` px; (x, y) itself if nothing is found. */
export function freeSpot(walkable: (x: number, y: number) => boolean, x: number, y: number, maxR = 240, step = 4): [number, number] {
  if (walkable(x, y)) return [x, y];
  for (let r = step; r <= maxR; r += step) {
    let best: [number, number] | null = null, bd = Infinity;
    for (let dx = -r; dx <= r; dx += step) for (const dy of [-r, r]) for (const [px, py] of [[x + dx, y + dy], [x + dy, y + dx]]) {
      const d = Math.hypot(px - x, py - y);
      if (d < bd && walkable(px, py)) { bd = d; best = [px, py]; }
    }
    if (best) return best;
  }
  return [x, y];
}
