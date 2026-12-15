import { strongDbq } from '../data/devSamples';
import { describe, expect, it } from 'vitest';
import { CHALLENGES, SOURCES } from '../data/content';
import type { DbqChallenge, LeqChallenge, SaqChallenge } from '../data/types';
import { scoreSaqPart } from './saq';
import { emptyDbqDraft, scoreDbq, type DbqDraft } from './dbq';
import { emptyLeqDraft, scoreLeq, type LeqDraft } from './leq';
import { copiesRun, has, isSentenceLike } from './text';

const saq = CHALLENGES.c3 as SaqChallenge;
const dbq = CHALLENGES.c4 as DbqChallenge;
const leq = CHALLENGES.c5 as LeqChallenge;
const docs = dbq.sourceIds.map((id) => SOURCES[id]);
const row = (rows: { key: string; got: number }[], key: string) => rows.find((r) => r.key === key)!.got;

describe('text helpers', () => {
  it('matches whole words and prefixes', () => {
    expect(has('They paid taxes', 'tax*')).toBe(true);
    expect(has('syntax error', 'tax*')).toBe(false);
    expect(has('the Silk Road network', 'silk road')).toBe(true);
    expect(has('Süleyman ruled', 'süleyman')).toBe(true);
  });
  it('tells sentences from keyword lists', () => {
    expect(isSentenceLike('Ships had to wait in port until the summer winds turned.')).toBe(true);
    expect(isSentenceLike('season tax tribute fleet stamp wait winter summer')).toBe(false);
  });
  it('detects copied runs', () => {
    expect(copiesRun('Barbosa says every ship bound for Sofala had to stop at Kilwa first', SOURCES.kilwa.text)).toBe(false);
    expect(copiesRun('No ships passed towards Cofala without first coming to this island', SOURCES.kilwa.text)).toBe(true);
  });
});

describe('SAQ', () => {
  // Q3 a (map: timing), Q2 a (Kilwa's wealth), Q2 b (rulers).
  const a = saq.sets[2].parts[0][0], b = saq.sets[1].parts[0][0], c = saq.sets[1].parts[1][0];
  it('credits genuine answers', () => {
    expect(scoreSaqPart(a, 'Ships could only sail out in winter and had to wait in port for the summer winds to bring them home.').ok).toBe(true);
    expect(scoreSaqPart(b, 'Barbosa says Kilwa was full of fine stone houses and had great plenty of gold.').ok).toBe(true);
    expect(scoreSaqPart(c, "Kilwa's king ruled the other towns, and every ship going to Sofala had to stop at his island, so he controlled the gold trade.").ok).toBe(true);
  });
  it('has the 2027 shape: three questions on a secondary text, a primary text and a non-text source', () => {
    expect(saq.sets.length).toBe(3);
    expect(saq.sets.map((x) => SOURCES[x.sourceIds[0]].stimulusType ?? 'primary_text')).toEqual(['secondary_text', 'primary_text', 'map']);
    saq.sets.forEach((x) => expect(x.parts.length).toBe(3));
  });
  it('credits answers to the secondary-source question', () => {
    const [qa, qb, qc] = saq.sets[0].parts.map((v) => v[0]);
    expect(scoreSaqPart(qa, 'The historian claims that trade linked Europe and China through several overlapping circuits with no single power in control.').ok).toBe(true);
    expect(scoreSaqPart(qb, 'Under Mongol rule merchants like Marco Polo crossed the Silk Roads with passes from the khan, which shows how connected the regions were.').ok).toBe(true);
    expect(scoreSaqPart(qc, 'The Black Death killed many merchants and workers in the 1340s, so trade along the routes shrank because there were fewer people to buy and sell.').ok).toBe(true);
  });
  it('rejects keyword stuffing', () => {
    expect(scoreSaqPart(a, 'season wait winter summer direction timing schedule').ok).toBe(false);
    expect(scoreSaqPart(c, 'tax toll tribute fleet sultan officials stamp tablet passage protect envoy').ok).toBe(false);
  });
  it('requires a causal link for "explain"', () => {
    const r = scoreSaqPart(c, "The sultan's officials weighed every cargo in the harbor and took a share of the goods.");
    expect(r.ok).toBe(false);
    expect(r.notes.join(' ')).toMatch(/how or why/);
  });
  it('rejects answers that only repeat the question', () => {
    expect(scoreSaqPart(a, 'One way the monsoon winds shaped Indian Ocean trade according to the notes.').ok).toBe(false);
  });
});

// The strong sample essay is the same one students see after three attempts (data/devSamples.ts).


describe('DBQ', () => {
  it('awards 7/7 to a strong essay', () => {
    const s = scoreDbq(dbq, docs, strongDbq());
    expect(s.rows.filter((r) => r.got < r.max).map((r) => [r.key, r.notes])).toEqual([]);
    expect(s.total).toBe(7);
  });

  it('closes the v0.3 shortcut (generic filler no longer passes)', () => {
    const d: DbqDraft = { ...emptyDbqDraft(), stance: 0, r1: 'protect', r2: 'nature',
      thesis: 'To a great extent rulers shaped trade because of reasons.',
      context: 'there was a lot of trade before this time period.',
      uses: Object.fromEntries(dbq.sourceIds.map((id) => [id, { use: 'r1' as const, desc: 'this document is about trade' }])),
      outside: 'trade was important',
      sourcing: [{ doc: 'pegolotti', hipp: 'pov', text: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' }, { doc: '', hipp: 'pov', text: '' }],
      counterDoc: 'stele', counterText: 'however this is complicated by other things in trade' };
    const s = scoreDbq(dbq, docs, d);
    expect(s.total).toBe(0);
    expect(s.pass).toBe(false);
  });

  it('flags a stance that contradicts its own reasons', () => {
    const d = { ...strongDbq(), r2: 'nature' };
    const s = scoreDbq(dbq, docs, d);
    expect(row(s.rows, 'thesis')).toBe(0);
    expect(s.rows[0].notes.join(' ')).toMatch(/pulls against/);
  });

  it('accepts a coherent "limited extent" argument using counterpoints', () => {
    const d: DbqDraft = { ...strongDbq(), stance: 2, r1: 'nature', r2: 'merchants',
      thesis: 'Rulers shaped trade only to a limited extent, because sailors carried exchange with their own ships and instruments, and merchants paid heavy costs to rulers and kept trading in spite of them.',
      uses: {
        monsoon: { use: 'r1', desc: 'The Portuguese log says Swahili ships were sewn with cords and their sailors steered with compasses and charts.' },
        pegolotti: { use: 'r2', desc: 'Pegolotti adds up the fees and the exactions of Mongol troopers, about 209 aspers for every load of goods.' },
        kilwa: { use: 'counter', desc: 'Barbosa says the king of Kilwa controlled the route to the gold of Sofala and ruled the other towns.' },
        stele: { use: 'counter', desc: 'The Ming envoys say their fleet of over a hundred ships visited thirty countries and destroyed pirates.' },
      },
      counterDoc: 'stele',
      counterText: 'However, Doc 4 complicates this argument. The Ming state sent huge fleets that destroyed pirates and collected tribute, which shows that some states could reshape exchange across the Indian Ocean when they chose to.' };
    const s = scoreDbq(dbq, docs, d);
    expect(row(s.rows, 'thesis')).toBe(1);
    expect(row(s.rows, 'docs')).toBe(2);
    expect(row(s.rows, 'complexity')).toBe(1);
  });

  it('does not credit quoting a document instead of describing it', () => {
    const d = strongDbq();
    d.uses.kilwa.desc = 'No ships passed towards Cofala without first coming to this island.';
    const s = scoreDbq(dbq, docs, d);
    expect(s.verdicts.find((v) => v.id === 'kilwa')!.described).toBe(false);
  });

  it('needs four supporting documents for the second evidence point', () => {
    const d = strongDbq();
    delete d.uses.stele; delete d.uses.monsoon;
    expect(row(scoreDbq(dbq, docs, d).rows, 'docs')).toBe(1);
  });

  it('rejects outside evidence that is really a document', () => {
    const d = { ...strongDbq(), outside: 'Zheng He led huge treasure fleets for the Ming emperor, which shows rulers shaped trade across the ocean.' };
    const r = scoreDbq(dbq, docs, d).rows.find((x) => x.key === 'outside')!;
    expect(r.got).toBe(0);
    expect(r.notes.join(' ')).toMatch(/Doc 4/);
  });

  it('requires sourcing for two different documents', () => {
    const d = strongDbq();
    d.sourcing[1] = { ...d.sourcing[0] };
    expect(row(scoreDbq(dbq, docs, d).rows, 'sourcing')).toBe(0);
  });

  it('rejects a counterpoint document that agrees with the thesis', () => {
    const d = { ...strongDbq(), counterDoc: 'stele' };
    delete d.uses.monsoon; // so the all-documents route does not apply
    expect(row(scoreDbq(dbq, docs, d).rows, 'complexity')).toBe(0);
  });

  it('does not credit outside evidence already used as context', () => {
    const d = { ...strongDbq(), context: strongDbq().context + ' The Pax Mongolica made travel across Eurasia safer for merchants.' };
    const r = scoreDbq(dbq, docs, d).rows.find((x) => x.key === 'outside')!;
    expect(r.got).toBe(0);
    expect(r.notes.join(' ')).toMatch(/already used/);
  });

  it('gives complexity for using all seven documents to support the argument', () => {
    const d = { ...strongDbq(), counterDoc: '', counterText: '' };
    expect(row(scoreDbq(dbq, docs, d).rows, 'complexity')).toBe(0);
    // A challenge where the first reason is backed by every document, and a draft that uses them all.
    const wide = { ...dbq, reasons: dbq.reasons.map((r) => (r.id === d.r1 ? { ...r, docs: dbq.sourceIds } : r)) };
    d.uses = {
      ...Object.fromEntries(Object.entries(d.uses).map(([k, u]) => [k, { ...u, use: 'r1' as const }])),
      millet: { use: 'r1', desc: 'The registry says Greek, Armenian and Jewish communities kept their own courts and schools and paid a special tax.' },
      mughal: { use: 'r1', desc: "Abu'l Fazl writes that royal power is a light from God and that the king's love keeps sectarian quarrels from breaking out." },
    };
    expect(row(scoreDbq(wide, docs, d).rows, 'complexity')).toBe(1);
  });

  it('marks keyword-judged rows as likely', () => {
    const rows = scoreDbq(dbq, docs, strongDbq()).rows;
    expect(rows.filter((r) => r.likely).map((r) => r.key)).toEqual(['thesis', 'complexity']);
  });
});

const strongLeq = (): LeqDraft => ({
  ...emptyLeqDraft(),
  thesis: 'Both the Ottoman and Mughal empires used gunpowder armies and loyal officials to consolidate power, but the Ottomans legitimized rule through Sunni Islam while the Mughals relied on religious tolerance.',
  context: 'Both empires grew out of Turkic and Mongol traditions in Central Asia. By the 1400s, gunpowder weapons let land-based empires conquer huge territories, as when the Ottomans took Constantinople in 1453.',
  evidence: [
    { empire: 'a', name: 'Devshirme', explain: 'Christian boys were converted and trained as officials loyal only to the sultan, which helped consolidate power.' },
    { empire: 'b', name: 'Mansabdari system', explain: 'Akbar ranked nobles by the troops they kept and ranks were not hereditary, so nobles depended on the emperor.' },
    { empire: '', name: '', explain: '' }, { empire: '', name: '', explain: '' },
  ],
  similarity: 'Both the Ottomans and the Mughals relied on officials whose rank depended on the ruler, because rulers of huge and diverse lands needed administrators who could not build their own power.',
  difference: 'While Ottoman sultans presented themselves as defenders of Sunni Islam, Akbar abolished the jizya and promoted tolerance, because the Mughals ruled a mostly Hindu population.',
});

describe('LEQ', () => {
  it('awards 6/6 to a strong essay', () => {
    const s = scoreLeq(leq, strongLeq());
    expect(s.rows.filter((r) => r.got < r.max).map((r) => [r.key, r.notes])).toEqual([]);
    expect(s.total).toBe(6);
  });
  it('treats general terms as not specific', () => {
    const d = strongLeq();
    d.evidence[0] = { empire: 'a', name: 'religious tolerance', explain: 'They were tolerant of other religions, which helped them keep control of the empire.' };
    const s = scoreLeq(leq, d);
    expect(s.verdicts[0].specific).toBe(false);
    expect(s.verdicts[0].note).toMatch(/millet/);
  });
  it('catches evidence credited to the wrong empire', () => {
    const d = strongLeq();
    d.evidence[0].empire = 'b';
    const s = scoreLeq(leq, d);
    expect(s.verdicts[0].attributed).toBe(false);
    expect(row(s.rows, 'evidence')).toBe(1);
  });
  it('gives the reasoning point for one comparison but complexity only for both', () => {
    const d = { ...strongLeq(), difference: '' };
    const s = scoreLeq(leq, d);
    expect(row(s.rows, 'reasoning')).toBe(1);
    expect(row(s.rows, 'complexity')).toBe(0);
  });
  it('requires both empires in the thesis', () => {
    const d = { ...strongLeq(), thesis: 'The Ottoman Empire used gunpowder armies and the devshirme to consolidate power over a huge and diverse territory.' };
    expect(row(scoreLeq(leq, d).rows, 'thesis')).toBe(0);
  });
});

describe('v0.7: continuity-and-change task on a real source', () => {
  const c = CHALLENGES.c8 as SaqChallenge;
  it('every model answer earns its point, and a vague answer does not', () => {
    for (const set of c.sets) for (const versions of set.parts) for (const p of versions) {
      expect(scoreSaqPart(p, p.model).ok).toBe(true);
      expect(scoreSaqPart(p, 'Things were different and some things were the same.').ok).toBe(false);
    }
  });
  it('a bulleted fragment earns nothing; complete sentences are required', () => {
    const p = c.sets[0].parts[2][0];
    expect(scoreSaqPart(p, '- paiza').ok).toBe(false);
  });
  it('the real excerpts carry a citation and are not labelled illustrative', () => {
    for (const id of ['polo_tauris', 'battuta_kilwa', 'busbecq_merit']) {
      const s = SOURCES[id];
      expect(s.title).not.toMatch(/illustrative/i);
      expect(s.note).toMatch(/Source: .*\(\w.*\d{4}\)/);
      expect(s.note).toMatch(/public domain/i);
    }
  });
});

