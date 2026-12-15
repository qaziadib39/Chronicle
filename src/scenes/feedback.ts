// Turns rule-system notices into toasts, banners, sounds and world effects, and builds the HUD.
import type { GameScene } from './GameScene';
import type { HudView } from '../ui/ui';
import type { Notice } from '../systems/rewards';
import { describeRewards } from '../systems/rewards';
import { rankTitle } from '../systems/progress';
import { trackedQuest, nextObjective } from '../systems/quests';
import { partOf, clockText, PART_LABEL, currentWeather } from '../systems/world';
import { logEvent } from '../systems/devlog';
import { state, level, XP_PER_LEVEL, devModeOf } from '../state';
import { AREAS } from '../data/content';
import { REG } from '../data/registry';
import type { Weather } from '../data/types';
import { sfx } from '../audio';
import { music } from '../sound/music';
import { coinText } from '../systems/economy';
import { loadSettings } from '../ui/settings';

export const WEATHER_LABEL: Record<Weather, string> = { clear: 'Clear', wind: 'Windy', dust: 'Dusty wind', rain: 'Heavy rain', drizzle: 'Drizzle', fog: 'Fog' };
const PART_ICON = { morning: '\u{1F305}', midday: '☀️', evening: '\u{1F307}', night: '\u{1F319}' } as const;

export function showNotices(g: GameScene, notes: Notice[], x: number, y: number, silent = false): void {
  for (const n of notes) logEvent(n.kind, n.text);
  if (silent) return;
  let xp = 0;
  for (const n of notes) {
    switch (n.kind) {
      case 'xp': xp += n.xp ?? 0; g.ui.toast(n.text); break;
      case 'quest-start': {
        const q = n.id ? REG.questById[n.id] : undefined;
        if (q?.category === 'secret') { g.ui.banner(q.title, 'A secret quest has been added to your journal.', 'secret'); sfx.level(); }
        else g.ui.toast(n.text);
        break;
      }
      case 'objective': g.ui.toast(n.text); sfx.chime(); break;
      case 'quest-done': {
        const q = n.id ? REG.questById[n.id] : undefined;
        g.ui.banner(q?.title ?? n.text, q ? describeRewards(q.rewards).join(' • ') : '', 'quest'); sfx.good(); g.fx.flash(); music.swell();
        break;
      }
      case 'artifact': g.ui.toast(n.text); g.fx.collect(x, y, '✦ Artifact', '#ffd08a'); break;
      case 'codex': g.ui.toast(`\u{1F4D6} ${n.text}`); break;
      case 'title': g.ui.toast(`\u{1F3C5} ${n.text}`); break;
      case 'achievement': {
        const a = n.id ? REG.achievements.find((x) => x.id === n.id) : undefined;
        g.ui.banner(a?.title ?? n.text, a?.desc ?? '', 'achievement'); sfx.level();
        break;
      }
      case 'level': g.ui.banner(n.text, 'Keep exploring to learn more.', 'level'); sfx.level(); g.fx.ring(g.player.x, g.player.y - 16); break;
      case 'rank': g.ui.banner(n.text, 'Your rank grows with every academic challenge.', 'level'); sfx.level(); g.fx.flash(); g.fx.collect(g.player.x, g.player.y - 20, n.text, '#f2c14e'); break;
      case 'unlock': case 'info': g.ui.toast(n.text); break;
    }
  }
  if (xp) g.fx.collect(x, y, `+${xp} XP`);
  // Coins earned rise as a pop-up beside the XP (rewards.ts reports them as "+N coins").
  const coins = notes.find((n) => n.kind === 'info' && /^\+\d+ coins$/.test(n.text));
  if (coins) { g.fx.float(x + 28, y - 6, coins.text, '#e8e8f0'); sfx.coins(); }
}

/** Time of day and weather, in words (never colour alone). */
export function timeText(interior: boolean): string {
  const part = partOf(state.clock);
  return `${PART_ICON[part]} ${PART_LABEL[part]} ${clockText(state.clock)}${interior ? '' : ` • ${WEATHER_LABEL[currentWeather()]}`}`;
}

export function hudView(g: GameScene): HudView {
  const a = g.area;
  const q = trackedQuest(state, a.id);
  const parent = a.parent ? AREAS[a.parent] : undefined;
  const quest = q && (() => {
    const o = nextObjective(q, state);
    const done = state.quests[q.id]?.obj.length ?? 0;
    return { title: q.title, category: q.category, objective: o?.text ?? 'Return to the quest giver', done, total: q.objectives.length, rewards: describeRewards(q.rewards).slice(0, 2).join(', ') };
  })();
  const mode = devModeOf();
  return {
    rank: rankTitle(state), level: level(), xp: state.xp, into: state.xp % XP_PER_LEVEL, perLevel: XP_PER_LEVEL,
    place: parent ? `${a.name}, ${parent.name}` : a.name,
    title: state.title ? REG.titleById[state.title]?.name ?? null : null,
    quest, questsDone: REG.quests.filter((x) => state.quests[x.id]?.status === 'done').length,
    questsTotal: REG.quests.filter((x) => x.category !== 'secret' || state.quests[x.id]).length,
    dev: mode === 'off' ? '' : mode,
    time: timeText(!!a.interior),
    bars: { health: state.health, stamina: state.stamina, insight: state.insight },
    coins: coinText(state.coins, a.parent ?? a.id),
    folded: loadSettings().hudFolded,
    region: a.parent ?? a.id,
  };
}
