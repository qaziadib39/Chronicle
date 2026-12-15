// Checks that every sound marked ready in src/data/sounds.ts is in public/sounds/ and listed in
// SOUNDS.md with a matching SHA-256, and that no other file sits in public/sounds/. Run: node scripts/check-sounds.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const data = readFileSync('src/data/sounds.ts', 'utf8');
const doc = readFileSync('SOUNDS.md', 'utf8');
const ready = [...data.matchAll(/file: '([^']+)'[^}]*ready: true/g)].map((m) => m[1]);
const present = readdirSync('public/sounds').filter((f) => f.endsWith('.mp3'));
const problems = [];
for (const f of ready) {
  if (!present.includes(f)) { problems.push(`${f} is marked ready but is not in public/sounds/`); continue; }
  const hash = createHash('sha256').update(readFileSync('public/sounds/' + f)).digest('hex');
  if (!doc.includes(f) || !doc.includes(hash)) problems.push(`${f}: missing from SOUNDS.md or its SHA-256 differs (${hash})`);
}
for (const f of present) if (!ready.includes(f)) problems.push(`${f} is in public/sounds/ but not marked ready in src/data/sounds.ts`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Sounds OK: ${ready.length} files ready, all listed in SOUNDS.md with matching hashes.`);
