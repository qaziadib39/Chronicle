// Explains any NPC, object, find or exit for the developer inspector: its rules, whether each holds
// right now, and which dialogue node an NPC will use and why. Pure.
import type { Condition } from '../data/types';
import type { State } from '../state';
import { REG } from '../data/registry';
import { evaluate } from './conditions';
import { npcPlace } from './schedule';
import { partOf } from './world';

export interface InspectRow { label: string; rule?: string; holds?: boolean; note?: string }
export interface Inspection { id: string; kind: string; title: string; rows: InspectRow[] }

const rule = (label: string, c: Condition | undefined, s: State): InspectRow =>
  c === undefined ? { label, note: 'always' } : { label, rule: JSON.stringify(c), holds: evaluate(c, s) };

export function inspectThing(id: string, s: State): Inspection | null {
  for (const a of REG.areas) {
    const n = a.npcs.find((x) => x.id === id);
    if (n) {
      const rows: InspectRow[] = [
        { label: 'Defined in', note: a.id },
        { label: 'Now at', note: (() => { const p = npcPlace(n, partOf(s.clock)); return `${p.area} (${p.x}, ${p.y}) in the ${partOf(s.clock)}`; })() },
        { label: 'Talk flag', note: `${n.talkFlag ?? `talked_${n.id}`} = ${!!s.flags[n.talkFlag ?? `talked_${n.id}`]}` },
        rule('Present', n.present, s),
      ];
      if (n.offers) rows.push(rule(`Offers ${n.offers.challengeId} when`, n.offers.ready, s), { label: 'Challenge passed', note: String(s.passed.includes(n.offers.challengeId)) });
      let chosen = -1;
      n.dialogue.forEach((d, i) => {
        const used = !!(d.once && s.flags[d.once]);
        const holds = evaluate(d.when, s);
        if (chosen < 0 && holds && !used) chosen = i;
        rows.push({
          label: `Node ${i}${chosen === i ? ' (spoken now)' : ''}`, rule: d.when ? JSON.stringify(d.when) : 'no rule (fallback)', holds,
          note: `${used ? 'used up (once flag set). ' : ''}"${d.lines[0].slice(0, 60)}${d.lines[0].length > 60 ? '…' : ''}"`,
        });
      });
      return { id, kind: 'NPC', title: `${n.name}, ${n.role}`, rows };
    }
    const o = a.objects.find((x) => x.id === id);
    if (o) return { id, kind: 'Source', title: o.label, rows: [{ label: 'Area', note: a.id }, { label: 'Source', note: o.sourceId }, { label: 'Examined', note: String(s.examined.includes(o.sourceId)) }] };
    const f = a.finds.find((x) => x.id === id);
    if (f) return { id, kind: f.hidden ? 'Hidden find' : 'Find', title: f.title, rows: [{ label: 'Area', note: a.id }, rule('Visible', f.visible, s), { label: 'Found', note: String(!!s.flags['found_' + f.id]) }, { label: 'Effects', note: JSON.stringify(f.effects) }] };
    const e = a.exits.find((x) => x.id === id);
    if (e) return { id, kind: 'Exit', title: e.label, rows: [{ label: 'From / to', note: `${a.id} → ${e.to}` }, rule('Visible', e.visible, s), rule('Requires', e.requires, s), ...(e.closed ? [rule('Closed when', e.closed.when, s)] : [])] };
  }
  return null;
}
