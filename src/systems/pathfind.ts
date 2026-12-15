// A* on a grid of walkable cells, for animals going round walls and stalls. Pure. The search is
// capped (maxNodes) so one call stays cheap; the caller also limits calls per frame.
export type Pt = [number, number];

/**
 * Path from `from` to `to` (pixel points) over cells of `cell` px where `free(x, y)` is true at the
 * cell centre. Returns waypoints (cell centres, ending at `to`), or null if none within the cap.
 */
export function findPath(free: (x: number, y: number) => boolean, from: Pt, to: Pt, cell = 8, maxNodes = 400): Pt[] | null {
  const c = (v: number) => Math.floor(v / cell), centre = (k: number) => k * cell + cell / 2;
  const sx = c(from[0]), sy = c(from[1]), gx = c(to[0]), gy = c(to[1]);
  if (!free(centre(gx), centre(gy))) return null;
  const key = (x: number, y: number) => `${x},${y}`;
  const h = (x: number, y: number) => Math.abs(x - gx) + Math.abs(y - gy);
  const open: { x: number; y: number; g: number; f: number }[] = [{ x: sx, y: sy, g: 0, f: h(sx, sy) }];
  const came = new Map<string, string>(), best = new Map<string, number>([[key(sx, sy), 0]]);
  let seen = 0;
  while (open.length && seen++ < maxNodes) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const n = open.splice(bi, 1)[0];
    if (n.x === gx && n.y === gy) {
      const out: Pt[] = [to];
      for (let k = came.get(key(n.x, n.y)); k && k !== key(sx, sy); k = came.get(k)) {
        const [x, y] = k.split(',').map(Number);
        out.unshift([centre(x), centre(y)]);
      }
      return out;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = n.x + dx, y = n.y + dy, k = key(x, y), g = n.g + 1;
      if (g >= (best.get(k) ?? Infinity) || !free(centre(x), centre(y))) continue;
      best.set(k, g); came.set(k, key(n.x, n.y));
      open.push({ x, y, g, f: g + h(x, y) });
    }
  }
  return null;
}
