# CLAUDE.md: Chronicle game code

Claude reads this file automatically when it works in this folder. It holds the code ground rules (from the hand-offs) so they don't need to be pasted into every chat. Keep it with the code in every new version (v0.14 and after).

## What this is
**Chronicle**: a pixel-art top-down RPG for AP World History: Modern, ages 14–22. TypeScript, Phaser 3, Vite, Vitest; optional Supabase cloud saves. All art is pixel art drawn in code. Team: Qazi Adib, Zahin Alam, Diego Granados.

The design vault is one folder up from the version folders: `~/Downloads/Chronicle/Chronicles/` (map: `~/Downloads/Chronicle/CLAUDE.md`). Code map: `Chronicles/04 Systems/Scripts/Code Map.md`. How to add content: `Chronicles/04 Systems/Scripts/How to Add Content.md`.

## Where things are
| Path | What |
|---|---|
| `src/data/` | game rules and content (places, quests, sources, questions, palettes, lighting) |
| `src/systems/` | game logic as pure functions, with `*.test.ts` beside them |
| `src/scenes/` | Phaser scenes |
| `src/gfx/` | code-drawn pixel art |
| `src/ui/`, `touch.ts` | interface, touch controls |
| `src/scoring/` | SAQ / DBQ / LEQ scoring |
| `src/sound/`, `audio.ts`, `SOUNDS.md` | sounds and where each came from |
| `state.ts` | save data and migrations (save version 8 since v0.13) |
| `cloud.ts`, `supabase/` | optional cloud saves |
| `dev.ts` | hidden developer mode |
| `docs/` | hand-backs for each version (`v0.13-handback.md` is newest), coverage, screenshots |

## Commands (one at a time, in Terminal, inside this folder)
- `npm install` (first time)
- `npm run typecheck`
- `npm test` (v0.13 expects 252 tests passing)
- `npm run build`
- `npm run dev` to play in the browser

## Ground rules (every version)
1. **Extend, don't rebuild.** Keep every feature working. Rules go in `src/data/`; logic in pure functions in `src/systems/` with unit tests. Split any file past about 500 lines.
2. **Honest history.** NPCs are fictional; real sources are cited; every new historical claim gets a source or goes on the teacher-review list. Only public-domain or licensed text in the game. Practice questions are original; College Board text is reference only.
3. **Art:** pixel art only, drawn in code. Never copy or trace the "REF ONLY" reference images.
4. **Saves:** if the save format changes, bump the save version with a tested migration. Never lose a player's progress.
5. **Safety:** developer mode stays hidden and password-locked and never reaches Supabase. No secrets or keys in code or the vault. Never commit `.env`.
6. **Access:** keyboard, touch, large text, Reduce motion and screen readers keep working. Never use colour alone to show meaning.
7. **Tone and speed:** ages 14–22: no mascots, no cheering, no shaming. Must stay smooth on school Chromebooks.
8. **Hand-back:** write `docs/vX.Y-handback.md`. Say plainly which checks could not really be run.
9. **Team:** new to Mac basics. Give simple steps, one Terminal command at a time.

## Keep this file useful
When Claude learns something that would have saved time here, it suggests a short edit to this file and makes it once the team agrees. Keep it short: rules and routing, not history.
