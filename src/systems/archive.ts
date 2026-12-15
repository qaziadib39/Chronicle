// Archive search (E7, after Her Story): one keyword search across the sources you have read, the
// encyclopedia entries you have unlocked, what you know and the quests you have started. Pure.
import type { State } from '../state';
import { SOURCES } from '../data/content';
import { REG } from '../data/registry';
import { KNOWLEDGE } from '../data/knowledge';

export interface Hit { kind: 'source' | 'codex' | 'knowledge' | 'quest'; id: string; title: string; snippet: string }

/** A short piece of text around the first match. */
function snip(text: string, q: string): string {
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return text.slice(0, 90) + (text.length > 90 ? '…' : '');
  const a = Math.max(0, i - 40), b = Math.min(text.length, i + q.length + 50);
  return (a ? '…' : '') + text.slice(a, b) + (b < text.length ? '…' : '');
}

export function searchArchive(query: string, s: State): Hit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const out: Hit[] = [];
  const test = (kind: Hit['kind'], id: string, title: string, text: string) => {
    const all = `${title} ${text}`;
    if (all.toLowerCase().includes(q)) out.push({ kind, id, title, snippet: snip(text, q) });
  };
  for (const id of s.examined) { const src = SOURCES[id]; if (src) test('source', id, src.title, `${src.author}, ${src.date}. ${src.text}`); }
  for (const id of s.codex) { const e = REG.codexById[id]; if (e) test('codex', id, e.title, e.text); }
  for (const id of s.knowledge) if (KNOWLEDGE[id]) test('knowledge', id, 'What you know', KNOWLEDGE[id]);
  for (const id of Object.keys(s.quests)) { const qd = REG.questById[id]; if (qd) test('quest', id, qd.title, `${qd.summary} ${qd.context ?? ''}`); }
  return out;
}
