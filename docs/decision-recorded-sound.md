# Decision: recorded sound effects are allowed (art stays in code)

**Date:** 2026-12-10 · **Status:** accepted (v0.8)

## Context
All art and sound were generated in code ("Decision - Art Generated in Code"): a tiny download and no
licensing risk. Code-made surf, wind and crowds are thin, and the goal is that a tester can name the
place from 10 seconds of sound. The user picked CC0 sounds from SFXMint (vault: 05 References/Sound Library)
and the v0.8 prompt asks for them in the game.

## Decision
Recorded **sound** is the one exception to "everything in code". Art stays pixel art drawn in code.

## Rules
- Only CC0 (or equally free) files, listed in `SOUNDS.md` with page link, licence, SHA-256 and "AI-generated".
- Every file is listed in `src/data/sounds.ts`; the code-made sound stays as the fallback when a file is
  not ready, still loading, or fails, so the game works offline and with files missing.
- Files load per place after the first click, are short MP3s, and go through the existing volume sliders.
- Listen to every file before marking it ready: no modern sounds, no cheering or harsh wrong-answer sounds.

## Consequences
- The download grows by about 0.3 MB per loop. Watch the total for school Chromebooks.
- A game published on Steam or itch.io must disclose AI-generated sound.
