// Merges two copies of the SAME student's save (this device and the cloud). Progress only ever
// grows, so sets are unioned and scores take the maximum; drafts and position come from the
// copy saved most recently. This replaces "whichever copy is newer wins", which could lose
// progress when two devices disagreed about the time.
import { migrate, type State, type AttemptRecord, type QuestState } from '../state';

const union = (a: string[], b: string[]): string[] => [...new Set([...a, ...b])];

export function mergeSaves(localRaw: unknown, remoteRaw: unknown): State {
  const a = migrate(localRaw), b = migrate(remoteRaw);
  const newer = a.updatedAt >= b.updatedAt ? a : b;
  const records: Record<string, AttemptRecord> = { ...b.records };
  for (const [id, r] of Object.entries(a.records)) {
    const o = records[id];
    if (!o) { records[id] = r; continue; }
    const rows: Record<string, [number, number]> = { ...o.rows };
    for (const [k, [got, max]] of Object.entries(r.rows ?? {})) rows[k] = [Math.max(rows[k]?.[0] ?? 0, got), max];
    records[id] = { attempts: Math.max(o.attempts, r.attempts), best: Math.max(o.best, r.best), max: Math.max(o.max, r.max), passed: o.passed || r.passed, ...(Object.keys(rows).length ? { rows } : {}),
      ...((newer === a ? r.last : o.last) ?? r.last ?? o.last ? { last: (newer === a ? r.last : o.last) ?? r.last ?? o.last } : {}) };
  }
  const quests: Record<string, QuestState> = { ...b.quests };
  for (const [id, q] of Object.entries(a.quests)) {
    const o = quests[id];
    if (!o) { quests[id] = q; continue; }
    quests[id] = {
      status: o.status === 'done' || q.status === 'done' ? 'done' : 'active',
      obj: union(o.obj, q.obj), startedAt: Math.min(o.startedAt, q.startedAt),
      ...(o.doneAt || q.doneAt ? { doneAt: Math.min(o.doneAt ?? Infinity, q.doneAt ?? Infinity) } : {}),
    };
  }
  const achievements: Record<string, number> = { ...b.achievements };
  for (const [id, t] of Object.entries(a.achievements)) achievements[id] = Math.min(t, achievements[id] ?? t);
  const flags: Record<string, boolean> = { ...b.flags };
  for (const [k, v] of Object.entries(a.flags)) flags[k] = flags[k] || v;
  return {
    ...b, ...a,
    xp: Math.max(a.xp, b.xp),
    flags, records, quests, achievements,
    examined: union(a.examined, b.examined),
    passed: union(a.passed, b.passed),
    artifacts: union(a.artifacts, b.artifacts),
    codex: union(a.codex, b.codex),
    titles: union(a.titles, b.titles),
    wardrobe: union(a.wardrobe, b.wardrobe),
    knowledge: union(a.knowledge, b.knowledge),
    choices: { ...b.choices, ...a.choices, ...newer.choices },
    drafts: newer.drafts,
    area: newer.area, clock: newer.clock, weather: newer.weather,
    // Coins and bars go down as well as up, so they come from the copy saved last.
    coins: newer.coins, health: newer.health, stamina: newer.stamina, insight: newer.insight, awake: newer.awake, outfit: newer.outfit, goods: newer.goods, day: newer.day, review: newer.review,
    title: newer.title, cosmetic: newer.cosmetic, tracked: newer.tracked,
    owner: a.owner ?? b.owner,
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}
