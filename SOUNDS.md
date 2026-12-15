# Sounds

Chronicle's sound is made in code (`src/sound/`, `src/audio.ts`), with one exception: the recorded
sounds below, from [SFXMint](https://sfxmint.com). They are **AI-generated** and released under
**CC0** (public domain), so no credit is required. If the game is published on Steam or itch.io,
disclose them as "AI-generated sound effects (SFXMint, CC0)". See `docs/decision-recorded-sound.md`.

Every sound the game can use is listed in `src/data/sounds.ts`. A sound plays from its file only
when it is marked `ready: true` and the file loads; otherwise the code-made sound plays. To add one:
put the MP3 in `public/sounds/`, set `ready: true`, and add a row here with its SHA-256.

| File | SFXMint page | Used for | Length | Licence | SHA-256 |
| --- | --- | --- | --- | --- | --- |
| `crossroads-wind-loop.mp3` | [desert-wind-03](https://sfxmint.com/sounds/desert-wind-03) | Crossroads outdoor bed (wind) | 20.3 s | CC0, AI-generated | `d40d0de047931d4f1fda39794e7f4f08f0b18b6a1c0b8ae893c93c361a268c16` |
| `istanbul-street-murmur-loop.mp3` | [busy-market-crowd-murmur-walla-01](https://sfxmint.com/sounds/busy-market-crowd-murmur-walla-01) | Istanbul outdoor bed (street) | 12.0 s | CC0, AI-generated | `0999bb827c76fb0ea6b8f26a9d6ff3edaa9cd769dbfd52c29760018545e6572b` |
| `port-surf-loop.mp3` | [ambience-ocean-54](https://sfxmint.com/sounds/ambience-ocean-54) | Port outdoor bed (waves) | 18.4 s | CC0, AI-generated | `174d7dde2ee1c8f6a20dbad12cd009f6c4dd428958b2c110d97f890ee2ebaf76` |
| `crossroads-camel.mp3` | [camel-grumble-01](https://sfxmint.com/sounds/camel-grumble-01) | Crossroads: tethered camels grumble now and then (a stand-in; SFXMint has no camel bells) | 4.2 s | CC0, AI-generated | `a3647cc58d55b21bb00236635f320495e7318037dc3d5ba49ec6ae3f959958ff` |
| `istanbul-pigeons.mp3` | [pigeon-coo-01](https://sfxmint.com/sounds/pigeon-coo-01) | Istanbul: pigeons coo when near, and when they fly up | 2.1 s | CC0, AI-generated | `a3f92e55f39d94209e134f67f32e12304f3612c439cc7d30579e42caada120bb` |
| `port-gull.mp3` | [seagull-call-04](https://sfxmint.com/sounds/seagull-call-04) | Port: circling gulls call now and then | 1.8 s | CC0, AI-generated | `a198df5acf5ac33f4cf1a53031674bb3c31d060b6e88cda0467b57b8a04d0251` |
| `istanbul-fountain-loop.mp3` | [fountain-water-splash](https://sfxmint.com/sounds/fountain-water-splash) | Istanbul: the fountain in the square, louder as you come close (v0.11) | 8.0 s | CC0, AI-generated | `2c9176c8b2dc37d3cafb7c2958cef4035c8ae78149f271494730db411f5545a9` |
| `indoor-fire-loop.mp3` | [short-fireplace-crackle](https://sfxmint.com/sounds/short-fireplace-crackle) | Interiors with a fire: the caravanserai hearth and the khanqah, louder near the fire (v0.11) | 4.8 s | CC0, AI-generated | `81d013de823cc7dc29b9b5533c6c7568cf059dc73e01f3f57309a71dd41de2f6` |
| `indoor-stone-hall-loop.mp3` | [ambience-room-tone-53](https://sfxmint.com/sounds/ambience-room-tone-53) | Large stone interiors (the Divan hall), with the room echo (v0.11). An "empty hall" tone, the closest match | 11.0 s | CC0, AI-generated | `661bd4b5e647cd9266b3c09f5e4b1ac3ce4c9107f1e1eaf414aa7bd28e7bea7b` |

| `footsteps-sand.mp3` | [footsteps-sand-01](https://sfxmint.com/sounds/footsteps-sand-01) | Player footsteps on sand and dirt (Crossroads, port beach), a 0.3 s cut at one of the steps (v0.13) | 2.8 s | CC0, AI-generated | `678ef985a71ce57b113f02fde9ee9ac14f55b7cb9cbf14bbcd66146b76ed0031` |
| `footsteps-stone.mp3` | [footsteps-stone-01](https://sfxmint.com/sounds/footsteps-stone-01) | Player footsteps on stone (Istanbul streets, stone interiors), cut at one of the steps (v0.13) | 3.3 s | CC0, AI-generated | `d50a715392556e3e20ad72cd11064a23395f93589ffb4c7237fdcf0e8fcc4d4f` |
| `footsteps-wood.mp3` | [Footsteps Across a Wooden Bridge](https://sfxmint.com/sounds/footsteps-across-a-wooden-bridge) | Player footsteps on planks (jetties, quays, decks), cut at one of the steps (v0.13) | 4.0 s | CC0, AI-generated | `287ea40f7dbb4f3e12458deb88a78995f792b3bc9a47db64dbeb861a22f62fa5` |
| `port-rigging-creak.mp3` | [ship-creak-03](https://sfxmint.com/sounds/ship-creak-03) | Port: masts and ropes creak now and then near the jetties (v0.13) | 4.0 s | CC0, AI-generated | `6065d0d33d530a0b9163f8ff751bdcad21c52bc35c7f17cab8fc70ebb1427c6c` |

The other 13 picks (door, coins and so on) are listed in
`src/data/sounds.ts` with `ready: false` and in the vault's "Sound Library" note. SFXMint has no
camel bells, so the bells stay code-made; the camel grumble is a stand-in.

Added in v0.9 (gull, camel, pigeons): checked that each file decodes and measured its loudness with ffmpeg. Nobody has listened to them in the game yet; please do, at your normal volume.

## Loudness (v0.11, measured with ffmpeg ebur128, integrated)
wind loop -18.3 LUFS · surf loop -21.2 · street murmur -29.1 · fire loop -22.8 · stone hall -32.7 · fountain -33.2.
The quiet files get a higher `vol` in `src/data/sounds.ts` (fountain 0.9, hall 0.55) rather than being re-encoded, so the files stay byte-for-byte as downloaded.

## v0.13: footsteps and rigging
Four files added from the vault (`05 References/Media/Sounds/`): footsteps on sand, stone and wood, and the port's rigging creak.
Loudness (ebur128, integrated): sand -18.1 LUFS · stone -21.3 · wood -33.5 · rigging -18.4. The wood file is quiet, so its `vol` is 0.9.
The stone and wood recordings are mostly silence between steps, so each footstep is a 0.3 s cut that starts at a measured step
(`cues` in `src/data/sounds.ts`), not at a random point. Each file decodes (checked with ffprobe); nobody has listened to them in the game yet.
