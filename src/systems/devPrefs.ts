// The developer panel's remembered layout (v0.13): which view, which categories are open, which
// category the wide view shows. Kept in its own localStorage key, never in the student's save.
import { DEV_CATEGORIES, DEV_VIEWS, type DevView } from '../data/devPanel';

export interface DevPrefs { view: DevView; open: string[]; tab: string }

export const DEFAULT_PREFS: DevPrefs = { view: 'unfolded', open: ['move'], tab: 'move' };

/** Reads stored prefs, dropping anything unknown (a renamed category, a broken value). */
export function parsePrefs(raw: string | null): DevPrefs {
  let d: Record<string, unknown> = {};
  try { d = raw ? JSON.parse(raw) : {}; } catch { d = {}; }
  const cats = new Set(DEV_CATEGORIES.map((c) => c.id));
  const view = DEV_VIEWS.some((v) => v.id === d.view) ? (d.view as DevView) : DEFAULT_PREFS.view;
  const open = Array.isArray(d.open) ? d.open.filter((x): x is string => typeof x === 'string' && cats.has(x)) : DEFAULT_PREFS.open;
  const tab = typeof d.tab === 'string' && cats.has(d.tab) ? d.tab : DEFAULT_PREFS.tab;
  return { view, open, tab };
}

/** Groups built tools into the categories, in category order; tools no category lists go to "Other". */
export function groupTools<T>(tools: Record<string, T>): { id: string; title: string; items: [string, T][] }[] {
  const out = DEV_CATEGORIES.map((c) => ({ id: c.id, title: c.title, items: c.tools.filter((t) => t in tools).map((t) => [t, tools[t]] as [string, T]) }));
  const listed = new Set<string>(DEV_CATEGORIES.flatMap((c) => c.tools));
  const other = Object.entries(tools).filter(([t]) => !listed.has(t));
  if (other.length) out.push({ id: 'other', title: 'Other', items: other });
  return out.filter((c) => c.items.length);
}
