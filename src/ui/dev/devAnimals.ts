// The animal check in the developer panel (v0.13, tester bug: some animals never moved). Lists every
// animal in this place with how long it has been in view and how often it changed; walk past them,
// then press Check. Logic in systems/animalWatch.ts.
import type { DevApi } from '../../scenes/GameScene';
import { stillAnimals, notYetSeen, STILL_AFTER_MS } from '../../systems/animalWatch';
import { el } from '../essay';

const mem = { out: '' };

export function animalSection(api: DevApi): HTMLElement {
  const d = el('details'); d.append(el('summary', 'Animal check (does every animal move?)'));
  d.append(el('p', `Every animal here is watched one by one while it is within about half a screen of you. One that has been in view for ${STILL_AFTER_MS / 1000} s without moving or changing pose is listed as still. Walk past them all, then press Check. Asleep at night is allowed. Nothing moves under Reduce motion.`, 'meta small'));
  const out = el('pre', mem.out, 'devout');
  const b = el('button', 'Check every animal here', 'mini'); b.type = 'button';
  b.onclick = () => {
    const all = api.animalReport(), still = stillAnimals(all), wait = notYetSeen(all);
    const line = (w: { id: string; x: number; y: number }) => `  ${w.id} at ${Math.round(w.x)}, ${Math.round(w.y)}`;
    mem.out = [`${all.length} animals here. ${all.length - still.length - wait.length} seen moving.`,
      still.length ? `STILL (${still.length}):\n${still.map(line).join('\n')}` : 'None seen standing still.',
      wait.length ? `Not seen long enough yet (${wait.length}), walk closer:\n${wait.map(line).join('\n')}` : 'All seen.'].join('\n');
    out.textContent = mem.out;
  };
  d.append(b, out);
  return d;
}
