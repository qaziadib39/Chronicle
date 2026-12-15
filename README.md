# Chronicle: educational RPG (prototype)

A 2D top-down browser RPG for AP World History: Modern, built by MORE students with **Phaser 3 + TypeScript + Vite**.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # scoring, systems, content, cloud-save and help tests
npm run build      # type-check + tests + production build into dist/
```
Deploy `dist/` to GitHub Pages, Netlify, or Vercel (`base: './'` is already set).

Reset progress: run `localStorage.removeItem('chronicle-save-v1')` in the browser console, or use **New game** on the title screen.

## What's in the game
Three places, each with an expanded district and interiors: a Silk Road crossroads near Tabriz (1290s), a Swahili coast port (c. 1450), and Istanbul's imperial bazaar (c. 1590; re-dated from 1550 so Akbar's court fits the period). 32 fictional NPCs with occupations and progress-aware dialogue, 51 background people (31 you can chat with), 28 quests (13 main, 9 side, 6 secret), 17 collectible artifacts, 52 encyclopedia entries, 17 achievements, 11 titles, 5 unlockable robes and 12 pieces of clothing, 14 sources (3 real cited excerpts, 9 illustrative, a historian's argument in paraphrase and a map), and 8 challenges:

| # | Challenge | Who | Skill |
|---|---|---|---|
| c1 | Evidence challenge (multiple-choice set) | Omar | Corroborating sources |
| c8 | Continuity and change on the Silk Roads (SAQ, real source) | Batu | Continuity and change |
| c2 | Evidence tagging | Captain Ismail | Supports / contradicts / not relevant |
| c6 | Reading the port account (multiple-choice set) | Mwana Zena | Reading a primary source |
| c3 | Short-answer exam: secondary, primary and map (SAQ) | Yusuf | Identify / describe / explain |
| c7 | Reading the envoy's report (multiple-choice set) | Marco | Point of view, causation |
| c5 | Comparison essay (LEQ) | Rahim | Comparison, own-knowledge evidence |
| c4 | The Great Essay (DBQ) | Selim | Full 7-point DBQ |

Controls: WASD/arrows to move, **Shift** (or the touch Run button) to sprint, E or Space to interact, J or Q journal and quests, **H** folds the top-left panel, **I** spends Insight, M mutes all sound, Esc closes panels (and brings a boat back to the dock). On tablets and phones an on-screen pad appears automatically. A **Full screen** button sits in the bottom-right corner of the page. Settings (on the title screen and in the journal's **Settings** tab, saved on this device only): text size, reduced motion, the day and night cycle, music, ambience and effects volumes, **text speed** and **letter-blip volume** for dialogue, **exam mode** with extra time, and whether to go full screen when you choose a subject.

## A living world (v0.6)
- **Time of day.** A day lasts about 13 real minutes and passes only while you are in the world (not while reading or writing). The HUD shows the time and weather in words. Switch the cycle off in Settings to keep it midday.
- **People keep schedules.** Some NPCs move during the day (Layla trades in the caravanserai in the evening; the warehouse locks at night and its keeper waits by the door). People in a main quest are never out of reach for more than one part of the day, and the journal and objective arrow always say where they are now.
- **Crowds and overheard talk.** Up to 13 background people in each outdoor place (who is out depends on the time and weather) walk their routes and step aside for you. They say short lines in speech bubbles (also read out to screen readers), and some pairs talk to each other when you stand near: a few of these conversations are clues to secrets.
- **Weather** fits each place's climate (wind and dust near Tabriz, downpours on the Swahili coast, drizzle and fog in Istanbul) and sometimes matters (sailors shelter in the warehouse when it rains).
- **Sound.** Ambience is synthesized and positional (louder near its source, muffled indoors); music is generated live for each region and time of day, and swells when you finish a quest. Footsteps change with the ground. There are no audio files.
- **Light and life.** Lanterns and windows glow at night, shadows follow the sun, water sparkles, banners and sails move with the wind, chimneys smoke, birds scatter, cats and goats wander. The first time you reach a place, a title card and a slow camera pan introduce it (any key or tap skips it).
- **Reduced motion** turns off the moving effects, crowds walking, animals and the arrival pan.

## Feel, money and travel (v0.7)
- **Start:** choose a subject first (AP World History: Modern is ready; the others say "coming soon"). Choosing it asks to go full screen; browsers that refuse (iPhone Safari) get a tip instead, and nothing breaks.
- **The page behind the game** is drawn in code for the place you're in and the time of day: the dry plateau with a caravan, the Swahili coast with a sail, the Istanbul skyline; stars and a moon at night. It stays still under Reduce motion.
- **Dialogue** is typed out letter by letter with a soft blip (a different pitch for each speaker), with the speaker's portrait, and yours beside your own lines. A tap or E shows the whole line at once; screen readers get the whole line straight away.
- **Ordinary people:** about 30 background people can be chatted with. Their lines change with the time of day and your progress. You can reply with a greeting, "How are you?" or "What do you do here?", or say goodbye. They give no quest items and no XP after the first chat.
- **Bars:** red Health, green Stamina, purple Insight. Sprinting uses stamina; it comes back when you walk or stand. Staying up all night slowly drains health, and at zero you faint and wake at dawn at a free place to sleep (nothing is lost). Insight grows when you read new sources, find artifacts and pass challenges, and pays for hints (I reveals hidden things nearby; the Insight button in a multiple-choice set gives a hint).
- **Money** has each place's coin name (silver dirhams, Kilwa coins, akçe); a money changer in each place explains the (simplified) exchange. Quests pay coins. Spend them on lodging, food, fast travel, clothes and boat hire; never on XP, ranks or scores.
- **Lodging:** sleep from evening to dawn in a caravanserai, an inn or a hostel; every place also has a free bed (the Sufi lodge, a mosque porch).
- **Fast travel** to places you have already visited (rebuilt in v0.8 as a journey on a map; see below).
- **The tailor** in each place sells clothes based on what people there wore, each with a short note on what it is based on. Clothes only change how you look.
- **Sailing:** at the port, hire a small boat at the dock. Steer with the same keys; sailing with the day's wind is faster. Visit a sandbar with a fisherman and a cowrie shell to find. Esc, the on-screen "Back to the dock" button or the dock itself brings you back at any time.
- **More to do:** sit in the shade, drink at wells and fountains, look over stalls, read an inscription. Doors knock and creak.
- **Animals** (horses, donkeys, sheep, goats, chickens, dogs, cats, crabs, pigeons, gulls) wander on walkable ground, react to you, and some can be petted. **Fireflies** come out on warm, clear nights at the port and in Istanbul (not on the dry plateau).
- **The top-left panel folds** to one line with H or its arrow; the bars and money stay visible. Folded or open is remembered on this device.
- **The ending:** passing the Great Essay ends Chapter 1 with a screen of your journey, best scores per rubric row, AP topics practised, artifacts found, what's next and credits. The progress report can show it again.

## Look, sound, travel and learning (v0.8)
- **A palette per place** (`src/gfx/palettes.ts`): hue-shifted ramps for Ilkhanid glazed tile at the Crossroads, coral stone and sea at Kilwa, Iznik-style tile and lead domes in Istanbul; a 1-pixel outline in each place's darkest colour on people and things you can touch; stepped warm light round lamps; wind streaks that follow the wind.
- **HUD bars** with period icons drawn in code (a heart, a water skin, an oil lamp, a coin), 5 blocks for Health and Stamina, chevrons for Insight, a red low-health warning (the pulse stops under Reduce motion; the colour stays), and the number for screen readers.
- **Characters** redrawn in code: every named person has their own silhouette, headwear and held item (reed pen, scales, a bolt of cloth, a purse, a kavuk or turban), blinks every few seconds, and has three portrait expressions (neutral, pleased, worried) that follow the conversation.
- **Recorded sound:** three ambience beds (Crossroads wind, Istanbul street, Kilwa surf) from SFXMint, loaded after the first click, crossfaded at the loop seam, with the code-made sound as the fallback. Adding the next file is a data change in `src/data/sounds.ts` (see `SOUNDS.md`).
- **Fast travel map:** the caravan master, captain or courier opens a pixel-art map of the three places and the routes between them. Each place is a button with its cost and game time; each route says how long the real journey took, with a source. Pay for a passage, or **work your passage** for free (twice as long), so nobody is stranded. A short travel card (skip with any key; instant under Reduce motion) can offer one optional stop on the way. You arrive at the gate or dock for that route.
- **Before each challenge:** a one-word verb (Identify, Compare, Source, Explain), "How this is scored", and your last attempt's score and rubric rows. While writing a DBQ or LEQ, a "Draft check" lists the rows your draft is likely to earn so far.
- **Pacing and help:** multiple-choice sets go easy, harder, a breather, then the hardest. After two misses in a row one wrong answer is crossed out (after one miss with **Assist: stronger hints** in Settings).
- **End-of-day ledger:** at dawn after sleeping, a short page of coins in and out, sources read, what you learned and who is waiting on you. Esc skips it.
- **Knowledge (save version 5):** reading sources and listening to people teaches you things ("Kilwa's gold came from Sofala"). Two new port quests open only when you know something: *Gold from Sofala* (after Ibn Battuta's account) and *Along the Coast* (after learning how the monsoon works, using the sailing trip). Several people now remember your choices.
- **Journal search:** a Search tab finds sources, encyclopedia entries, knowledge and quests by keyword ("silver", "monsoon").
- **Trade goods:** cotton, mangrove poles, coffee and more lie about in each place; a merchant (⚖) buys them at small fixed prices. Sources, artifacts and quest items are never for sale.
- **First minute:** new players get four tutorial steps (move, talk, journal, the quest arrow), learned by doing, with a Skip button. It never comes back once finished or skipped.
- **Animals** find their way round walls and stalls (A* pathfinding, at most one search per frame).

## Art, buildings and a bigger question library (v0.9)
- **House art style everywhere:** flat shapes, then a lighting pass (lit upper-left edges, shadowed lower-right edges from each colour's hue-shifted ramp), then an outline outside the figure only. Ground is textured per place in palette colours; lamplight falls off in stepped 4-pixel cells; the time-of-day grade uses each place's own warm and deep colours. Walks have four different frames.
- **A building for every service:** lodging houses, cook-stalls, tailors, merchants, a harbour office and a boat-hire jetty, in each place's materials, with a picture sign and a keeper.
- **Animals:** camels (with saddle cloth, bags and a rope lead), fat-tailed sheep that graze, and dogs that sit and sleep at night, redrawn from the vault's animal study. Gulls, pigeons and camels now have recorded calls.
- **Question library:** 64 new multiple-choice questions in 18 stimulus sets on 16 new and 7 replaced real sources from the vault, 8 short-answer sets, 4 LEQ prompts and a second seven-document DBQ. A retry of a multiple-choice challenge draws a new set. **Journal → Practice** has everything, filterable by AP unit.
- **Answer choices audited:** one right answer, feedback on every choice, no give-away length; now and then one choice is plainly absurd, as on the real exam.
- **Help on SAQ, DBQ and LEQ:** hints get more specific over three attempts; strong and weak sample answers open after three attempts or a perfect score.
- **Speech bubbles** no longer overlap. **Save version 6** keeps the day's ledger.
- See `docs/v0.9-handback.md` for checks, the historical review list and what's unfinished.

## Money changers, solid buildings and more questions (v0.10)
- **Money changers:** a changer's table at the Crossroads and a changer's shop (sarraf) in Istanbul, each with a sign of coin stacks and a keeper (none at Kilwa). Foreign coins found lying about (a silver asper of Trebizond, a Venetian ducat, a Spanish silver coin) can't be sold to merchants; a changer takes them for local money and keeps one coin in ten, and every button shows the worth, the fee and what you get before you agree. Each changer's board gives one real rate with its source (six aspers of Tauris to the bezant, from Pegolotti; 60 then 120 akçe to the gold piece after the 1584–86 debasement). Your own purse is still one sum with each place's coin name, so nobody is stranded.
- **Buildings are solid:** you, the crowd and the animals walk round the service buildings; the counter or door in front can always be reached (checked for every service, person, document, find and exit).
- **Props on the place palettes:** trees, stalls, boats and the rest now take their colours from the place they stand in (lead-grey domes and red tile in Istanbul, coral and teal at Kilwa, brick and turquoise at the Crossroads). Camels keep their own coats.
- **16 new multiple-choice questions** in four sets: Ghazan's coin, Montecorvino's letter, the Tabriz routes map (all drawn by c1 retries) and the akçe chart (c7). Coverage: `docs/coverage-v0.10.md`.
- **Browser check for written-answer help:** `node scripts/browser-check-help.mjs http://localhost:5173` (with `npm run dev` running and Playwright installed) shows the hints change over attempts 1–3 and the samples open only after 3 attempts or a perfect score.
- See `docs/v0.10-handback.md` for checks, the historical review list and what's unfinished.

## Night light, review and Unit 4 (v0.11)
- **No more page scrolling:** arrows and space move you, not the page, in and out of full screen (Safari and Chrome). The game fits the window height instead.
- **Brighter nights:** lamps, torches and windows now glow through the evening colour instead of being dimmed by it.
- **Review what you missed:** a question you get wrong comes back a day later, then after 3 and 7 days if you keep getting it right. The Practice tab shows how many are due; "Review them" runs up to five, with no XP and no pass mark.
- **44 new questions and 3 new short-answer sets** from 8 new sources: Acosta on Potosí silver, Gerard on maize, Sandys on tobacco, Rycaut on the janissaries, a casta painting, Chardin on Tabriz, Barros on Kilwa in 1505 and the sultan's 1580 privileges to English merchants. Topics 4.3, 4.7 and 4.8 now have questions. Coverage: `docs/coverage-v0.11.md`.
- **"A Coin's Worth"** now asks you to change the gold ducat and read the rate on the changer's board. The boards date their rates correctly and give a short source line you can open.
- **Sounds:** a fountain in the Istanbul bazaar, a fire in the caravanserai and khanqah, a quiet hall in the divan.
- **Animals and plants:** horses, donkeys, goats, cats, chickens, crabs, pigeons, small birds and gulls redrawn, with grazing, sitting, pecking and flying poses; camels have one hump. Cypress, palm, baobab, plane tree and bushes redrawn, with a lusher bush for Kilwa.
- See `docs/v0.11-handback.md` for checks, the historical review list and what's unfinished.

## Three places of their own, real shops, living animals (v0.12)
- **Arrow keys work again:** the v0.11 scroll fix had stopped the arrows and Space reaching the game. They move and act again, and the page still doesn't scroll.
- **Three different places:** the caravan stop near Tabriz is open and dusty, with four roads meeting on a square, a row of shops, camel lines and one old oak. Istanbul is dense stone: a covered bazaar street, alleys between blocks of houses, a fountain square, shops on the quay and the mosque precinct. Kilwa follows its shore: a mangrove creek, a harbour with two jetties, a beach, coral houses stepping up the slope.
- **Every shop is a real building** in the style of its place (brick and tile at Tabriz, stone and timber at Istanbul, coral and thatch at Kilwa), with room to walk round it.
- **Animals:** camels walk the right way, tied in a caravan of three; tethered camels chew, look round and breathe; horses, cats, goats, hens and dogs come in several coats; a curled sleeping dog and a gull with black wing tips.
- **Greenery:** green leaves (no more teal), an old oak at the Crossroads, scrub and grass on the plateau, flower beds by the Istanbul mosque, mangroves at Kilwa.
- **Developer mode:** a Question tester to browse, filter, read and try every multiple-choice question and free-response task, with a report of problems in the bank. It never saves anything.
- See `docs/v0.12-handback.md` for checks, the historical review list and what's unfinished.

## Levels, softer nights, calmer places (v0.13)
- **Choose your level:** a new game asks whether you are a **Beginner** (new to the course), **Intermediate** (taking it) or **Expert** (reviewing for the exam). Beginners get a short "key idea" card before each Crossroads quest's questions (who, where, when, why it matters) and a **Key terms** tab in the journal. Change it any time in journal → Settings. Older saves are Intermediate, so nothing changes for them.
- **Night:** lamps and fires glow softer and smaller, and night is a little darker.
- **Plants that belong:** every tree, bush and flower is listed for its place with a source. Kilwa lost its baobab and mangroves and the palms that grew out of roofs; its pavilion is a coral-stone hall now.
- **Animals:** the tied horses at the Crossroads graze, look up, rest a leg and swish their tails; sitting cats and dogs get up now and then; sheep and goats move as a flock.
- **Less clutter:** at most five things glow on the ground at once; what your quest needs always shows, and sources you have read go to the journal.
- **More room:** every building, stall and tent stands apart.
- **Sound:** footsteps on sand, stone and wood, and the creak of rigging at the Kilwa jetties.
- **Developer mode:** tools in six categories, and three views: fold, side panel, or wide like the journal. An animal check lists any animal that never moves.
- See `docs/v0.13-handback.md` for checks, the historical review list and what's unfinished.

## AP exam practice (v0.7)
- Every quest, challenge and source is tagged with the official AP course topics, skills, reasoning process and themes (`src/data/apwh-framework.ts`, `src/data/apTags.ts`). The progress report lists the topics a student has practised; developer mode shows a coverage map.
- **Multiple choice** comes in sets of 3–4 questions on one source, scored by first-try answers, with no penalty for guessing. Each answer explains why it is right or wrong.
- **Short answer:** the SAQ section follows the May 2027 format: a historian's argument, a primary source and a map. The new continuity-and-change task (c8) uses a real excerpt from Marco Polo.
- **Exam mode** (Settings) shows real AP timers, with 1.5× or 2× extra time.
- The LEQ opens with a 2027-style introductory statement. Rubric rows a keyword check can't truly judge (thesis line of reasoning, complexity) are marked "likely": the teacher decides.
- Writing help now opens with "Where most points are lost": contextualization, evidence beyond the documents, sourcing and complexity, with examples on other topics.
- The progress report lists original practice prompts (unscored) for each place.

## Quests, journal and rewards
- **Main quests** drive the story and open new paths (the coast road, the warehouse, the palace courts). **Side quests** start when you talk to their giver. **Secret quests** stay hidden until you notice a clue: a character's hint, then a faint glint in the world.
- The HUD follows the quest for the place you're in (or the one you choose to track in the journal) and shows the next objective; an arrow points to it.
- The journal (J) has tabs for quests (main, side, secret, completed, with locked quests saying what opens them), the artifact collection, the encyclopedia (searchable), achievements, sources, character (ranks, titles, wardrobe) and the progress report.
- Every artifact says whether it is a real type of object, a reconstruction, or invented for the game. Every NPC is fictional; the events and institutions they discuss are historical.

## AP writing help
Each SAQ, LEQ and DBQ screen has a **? Help** button. The panel opens beside the essay (it never touches the draft), follows you to the advice for the step you're on, and closes with Esc. "Official" sections summarise the College Board rubric in our own words, with the official point values; "Tip" sections are Chronicle's advice. Worked examples use other topics so help never answers the assignment. Content is in `src/data/help.ts`; it reflects the May 2027 exam updates (one required LEQ; rubrics unchanged).

## Developer mode
Developer mode is built into the game and hidden. There is no button for it.

**To unlock it:** open the journal (J), hold **Shift** and type **chronicle**. On a touchscreen, tap the journal's title 7 times within 4 seconds. A small "Team access" prompt opens.
- **`npm run dev`:** enter the local password. It is `chronicle-dev` unless you set `VITE_DEV_PASSWORD_SHA256` in `.env` (a SHA-256 digest, never the password; see `.env.example`).
- **Production builds:** sign in with your own Supabase account email and password. The account must have the developer role (below). No password is stored in the game's code. If Supabase isn't configured, developer mode is unavailable in production.
- Five wrong attempts lock the prompt for 30 seconds.

Then choose how to treat the save:
- **Test on a copy (recommended):** you play on a separate copy (`chronicle-dev-save`). Exiting developer mode puts the real save back exactly as it was (a test checks this).
- **Edit this save:** type `EDIT` to confirm. Use it to fix a team member's own save. When you leave, choose **Exit and keep my edits** or **Exit and undo my edits** (the save goes back exactly as it was when you entered).

**Panel layout (v0.13):** the buttons at the top switch between **Fold** (only the DEV tab), **Side panel** and **Wide** (categories on the left, tools on the right, like the journal; the game waits). Esc folds the panel. Tools are grouped into Getting around, Player and progress, People animals and places, Questions and essays, Art and sound, and Debugging. The layout is remembered on this device, apart from any save.

**Animal check (v0.13):** People, animals and places → *Animal check*. Walk past the animals, then press *Check every animal here*.

**Question tester (v0.12):** in the developer panel, open *Question tester (all MCQs and FRQs)*. Filter by unit, topic, type, place, source and teacher-review status; read the answer and feedback; answer as a student or score an SAQ part, DBQ or LEQ (with the strong and weak samples); run the bank report. Nothing you do there is saved.

In both cases a developer session **never sends anything to Supabase** (no cloud saves, no essay submissions). The HUD shows `DEV • testing a copy` or `DEV • editing this save`. **F8** or **`** (backquote) hides and shows the tools. The tools themselves are a separate download, loaded only after the password is accepted.

Tools: teleport to any place or coordinates (ignoring locks), whole-map view, collision off, fast movement, set XP/level/rank, start/complete/reset quests and objectives, open any challenge with strong or weak sample answers, reset attempts, reveal hidden objects, show interaction ranges and collision boxes, test any NPC's dialogue, reset an area, check content, and (new in v0.6):
- **Inspector:** pick anything in the world (or click it) to see its id, every rule attached to it and whether each holds now, and which dialogue line an NPC will use and why.
- **Condition tester:** type a rule as JSON and test it against the current save.
- **Time and weather:** jump to morning, midday, evening or night; set any weather.
- **Jump to an objective:** go straight to the next objective of any active quest.
- **Event log:** the last 50 things that happened (flags, quests, rewards, conversations, travel), with times.
- **Performance:** frames per second, frame time, objects and tweens.
- **Save tools:** download the save as JSON, load a save file into the test copy, and run the save migration on a pasted old save to see what it becomes.

New in v0.8: **Sound board** (every listed sound, file or code fallback, with a Play button), **Look checks** (character sheet at 1× and 4× with silhouettes, greyscale and the three expressions; a look-alike check; greyscale and colour-blind screenshots, saved as PNGs), and **Fast travel** (each route's plan from here, unlock all places, force route events on or off, reset them, open the map).

New in v0.7, under **Play systems**: give or take money; fill, halve or empty each bar; sleep now; go sailing (free); replay the arrival card; spawn any animal beside you or remove them all; try on every piece of clothing without buying it (not saved); switch text speed. Under **Time and weather**: a 10-second sound test of each region's music and ambience. **AP coverage map:** every course topic in units 1–4 and the content that practises it.

**Setting up the developer role in Supabase (production).** Developer status is stored in `app_metadata`, which players cannot change. After running `supabase/schema.sql` (it creates the `is_developer()` check), give a teammate the role in the SQL Editor:
```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"developer"}'
where email = 'teammate@example.org';
```
Remove it with `update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = '...';`. The game checks the role on a separate, non-persistent sign-in (it does not replace the student signed in on that device) and signs that check out again straight away.

**What this does and doesn't protect.** Everything runs in the browser, so this is a lock for the team, not a security boundary: a determined student can still change their *own* save on their own device, as they could before. What it guarantees is that developer tools never reach the cloud or another student's data (row-level security protects every other row), and that "test on a copy" never changes the real save.

## Project structure
- `src/data/`: all content, as data. `areas/` (one file per place, plus `interiors.ts`), `quests.ts`, `artifacts.ts`, `codex.ts`, `progression.ts` (ranks, titles, robes, achievements), `sources.ts`, `challenges.ts`, `help.ts`, `props.ts` (prop sizes). `types.ts` defines the content types, including `Condition` (rules written as data). `validate.ts` checks that every id, flag and object in the content fits together and can be reached. `content.ts` re-exports everything.
- `src/data/life/`: v0.6 living-world content, one file per place: crowds, overheard lines and conversations, animals, sounds, washing lines, arrival text and NPC schedules. `validateLife.ts` checks it (schedules stay in their region and on reachable ground, quest people are never shut away for more than one part of the day, crowd routes don't walk through walls, speakers exist).
- `src/systems/`: the rules, as pure functions with tests: `conditions.ts`, `quests.ts`, `rewards.ts`, `progress.ts` (crediting passes, ranks, achievements), `dialogue.ts`, `merge.ts` (cloud/device save merge), `navigation.ts`, and in v0.6 `world.ts` (clock, parts of the day, weather, ground type), `schedule.ts` (where people are now), `barks.ts` (overheard talk), `inspect.ts` (the developer inspector) and `devlog.ts` (the event log). Tests: `systems.test.ts`, `world.test.ts`.
- To add content: add an NPC or find to an area file, a quest to `quests.ts`, an artifact or encyclopedia entry, then run `npm test`; the content-integrity test catches unknown ids, flags that are never set, and anything placed where the player can't reach it.
- `src/scoring/`: **pure scoring functions** for SAQ, LEQ and DBQ (no game or DOM code), with tests in `scoring.test.ts`.
- `src/ui/`: the HUD and dialogue (`ui.ts`), challenge screens (`challenges.ts`, `dbq.ts`, `leq.ts`), shared essay widgets (`essay.ts`), journal and progress report (`journal.ts`), title screen (`title.ts`).
- `src/state.ts`: save data (version 4), migration of old saves, attempt records (with best points per rubric row), essay drafts.
- v0.7 rules, each pure and tested in `src/systems/v07.test.ts`: `body.ts` (sprint and stamina), `economy.ts` (coin names, spending), `services.ts` (sleep, food, fainting, travel, benches and wells), `smalltalk.ts` (ordinary people's replies), `sailing.ts` (boat speed and where a boat can go), `outfit.ts` (what the player wears). Data: `clothes.ts`, `practice.ts`, `apwh-framework.ts`, `apTags.ts`, and in `life/` each place's services, sitting and drinking spots, fireflies and sailing.
- v0.7 scene and UI files: `scenes/services.ts` (beds, food, travel, fainting), `scenes/sailing.ts`, `scenes/animals.ts`, `scenes/movement.ts`; `ui/wardrobe.ts` (tailor), `ui/backdrop.ts` (page background), `ui/fullscreen.ts`, `ui/ending.ts`, `ui/dev/devPlay.ts` (play-system developer tools).
- `src/cloud.ts`: Supabase sign-in, cloud saves, and essay submissions. Tests in `cloud.test.ts`.
- `src/scenes/`: `GameScene.ts` connects everything; `build.ts` builds a place from data; `interact.ts` handles talking, reading, finding, challenges and travel; `feedback.ts` turns results into notices and the HUD; `life.ts` (crowds, speech bubbles, animals); `atmosphere.ts` (light, night, shadows, weather, water, smoke); `arrival.ts` (first-visit title card); `devApi.ts` (what developer mode can do); `fx.ts` (visual feedback). `src/touch.ts`: touch controls.
- `src/sound/`: `engine.ts` (one audio graph with music, ambience and effects volumes), `ambience.ts`, `music.ts`. `src/audio.ts`: sound effects.
- `src/gfx/`: all art is generated in code (no asset files): `art.ts` (ground, walls, props), `props2.ts` (v0.5 props), `icons.ts`, `chars.ts` (characters with headwear and held items).
- Developer mode: `src/dev.ts` (password and developer-account check), `src/ui/devUnlock.ts` (the hidden unlock and prompt), `src/ui/dev/devPanel.ts` and `devTools.ts` (the overlay, a separate chunk). `src/ui/help.ts`: writing help. `src/ui/settings.ts`: device settings.

## How scoring works
Scoring follows the current College Board rubrics. It is automatic and approximate: it checks for the moves the rubric rewards, and students are told to share their essay with a teacher. Every scorecard row explains what was missing, links back to the step to revise, and has a model answer.

**SAQ (1 point per part).** The task verb sets the bar. *Identify* needs a correct specific idea; *describe* needs more detail; *explain* also needs a causal link ("because", "so", "led to"). Answers must read as sentences (keyword lists fail), add ideas beyond the question, and meet a minimum length. A retry draws new versions of the questions, so copying the model answers from a failed attempt doesn't work.

**DBQ (7 points, pass at 4).**
- *Thesis (1):* the stance and both reasons must agree. For example, "to a great extent" can't rest on "monsoon winds mattered more than rulers"; "moderate" needs one reason on each side. The written thesis must make a judgment of extent, set up reasoning, and go beyond restating the prompt.
- *Context (1):* 25+ words, at least one specific development, placed in time.
- *Document evidence (2):* 1 point for accurately describing 3 documents; 2 points for using 4 to support the argument. Each description must use the document's actual content, in the student's own words (copying 7+ words in a row from the document doesn't count), and be tied to a reason it really supports, or used as a counterpoint that cuts against the stance.
- *Outside evidence (1):* a specific item not in the documents, explained. Items that are really document content (Zheng He, Swahili, Akbar, jizya) get a specific explanation of why they don't count.
- *Sourcing (1):* HIPP explained for **two** different documents, naming the element and its effect on reliability or usefulness.
- *Complexity (1):* a document that genuinely points the other way, with a 2+ sentence explanation of how it qualifies the thesis.

**LEQ (6 points, pass at 3).** The thesis must name both empires, make a comparative claim and name methods. Context works as in the DBQ. Evidence: 1 point for two specific examples; 2 points for two examples correctly attributed and explained, covering both empires. Vague terms like "religious tolerance" or "the army" are flagged with a suggestion of what specific means. Reasoning: 1 point for one fully explained similarity or difference; complexity for both, each with a reason why.

To add or change content, edit the word lists in `content.ts` (`facts`, `who`, `concepts`, `context`, `outside`, `evidence`). A term ending in `*` is a prefix (`tax*` matches taxes, taxed); everything else must match as a whole word or phrase. Add a test in `scoring.test.ts` for any new essay so a strong answer still earns full credit.

**DBQ complexity (v0.7)** can also be earned by using all seven documents to support the argument. Outside evidence must be different from the evidence used for context. Thesis and complexity rows are marked "likely".

**Multiple choice (v0.7).** Sets of 3–4 questions on one source; the score is the number right on the first try; there is no XP penalty for guessing (as on the exam).

**XP and ranks.** Multiple choice and SAQ XP scale with the score, tagging gives flat XP, and essays earn XP per rubric point. Nothing costs XP. Ranks (Curious Visitor through Master Historian) are earned by passing challenges, so the top rank marks the end of the chapter.

## Cloud saves and teacher review (optional)
1. In Supabase > SQL Editor, run `supabase/schema.sql` (safe to re-run when upgrading).
2. Copy `.env.example` to `.env`, fill in the two values from Project Settings > API, restart `npm run dev`.

Without these values the game runs in guest mode (saves in the browser only).

Built for shared classroom computers:
- **Sign out** saves, then clears the device for the next student.
- A save that belongs to another student is never merged into a new account. If a session expired without signing out, the device is cleared on the next visit.
- If a student signs in on a device with guest progress, they're asked whether it's theirs.
- If the same student has newer progress on the device than in the cloud (they played offline), the newer copy wins.

Every SAQ, LEQ and DBQ submission is stored with the full answer text in the `submissions` table. Teachers can read it in the Supabase Table Editor, or through the `teacher.recent_submissions` view (it includes student emails and is not exposed to students). Scores are computed in the browser, so treat them as practice data and use the essay text for grading. Students can also copy their essay text from any scorecard, and the journal's **Progress report** tab lists attempts and best scores.

## Content notes
**Real excerpts (v0.7).** Three sources are exact public-domain text with full citations in their notes: Marco Polo on Tabriz (Yule–Cordier translation, 1903), Ibn Battuta on Kilwa (Gibb translation, 1929; public domain in the United States) and Busbecq on the Ottoman court (Forster and Daniell translation, 1881). "…" marks a cut.

The other nine primary sources are still **illustrative**, written for gameplay and modeled on real records, and say so in their titles. Each has a history note naming the real record it imitates (Ibn Battuta on Kilwa, the 1431 Zheng He inscriptions, the Akbarnama, Venetian relazioni, the Ilkhanate's 1294 paper-money failure). Replace them with real, cited excerpts before graded classroom use. The historian's argument is a labelled paraphrase of Janet Abu-Lughod (1989), and the wind map is drawn for the game.

See `docs/v0.7-handback.md` for every historical claim added in v0.7, its source, and the teacher-review list.

Background people and their lines (v0.6) are fictional; no line is a quotation of a real person. Details they mention are historical unless the teacher-review list below says otherwise:
- Janissaries complaining about being paid in lighter coin (c. 1590): the akçe was debased in the 1580s, and in 1589 janissaries paid in debased coin rioted in Istanbul (the Beylerbeyi event).
- Coffee houses in Istanbul, and preachers who disapproved of them: the first opened in Tahtakale in 1554–55; religious authorities issued rulings against coffee.
- Raw silk from Gilan sold near Tabriz (1290s): Marco Polo describes Genoese merchants buying Gilan silk; Italian sources of the 13th–14th centuries name it.
- Every Divan order copied into a register: the mühimme registers hold copies of the council's orders.
- Weather: dust and wind near Tabriz, long seasonal rains on the Swahili coast (March–May), frequent winter fog and drizzle in Istanbul.

**For teacher review (simplified or uncertain):** whether a merchant could really travel from Tabriz to Khanbaliq (Beijing) in 1294 (the Ilkhanate and Yuan were allied, but wars in Central Asia often cut the land routes); "two months from Samarkand" (a rough caravan estimate); night watchmen calling out about fires in 1590s Istanbul (watchmen existed; the exact calls are invented); the Uyghur merchant's paper and brushes from Turfan (plausible, not documented for this scene); fish names and goods in the port's street calls; the music, which is *inspired by* each region with simplified 12-tone scales and is not a reconstruction (little is known about how 15th-century Swahili coast music sounded).

## Changelog
### v0.13
- **Bugs (testers):** night lights too bright (`src/data/lighting.ts`); plants out of place, most at Kilwa (`src/data/plants.ts`, `src/systems/plants.ts`, `src/gfx/plants13.ts`; baobab and mangroves removed); Crossroads horses never moved (`src/gfx/animals13.ts`, `idleHorse` in `src/scenes/camels.ts`; animal check in `src/systems/animalWatch.ts`); too many things on the ground (`src/data/ground.ts`, `src/systems/ground.ts`); buildings too close (`crowdedBuildings` in `src/data/buildings.ts`).
- **Levels, phase 1:** `src/data/levels.ts`, `src/systems/levels.ts`, `src/ui/learn.ts`, `src/scenes/learnFirst.ts`. **Save version 8** (adds `level`; older saves become Intermediate).
- **Developer mode:** categories and three views (`src/data/devPanel.ts`, `src/systems/devPrefs.ts`, `src/ui/dev/devCore.ts`), animal check (`src/ui/dev/devAnimals.ts`).
- **Other:** footsteps and rigging sounds (4 files, `cues` in `src/data/sounds.ts`); essays under every unit in the Question tester; never spawn inside a wall (`src/systems/spawn.ts`); flocks; `package-lock.json` from the Mac and `npm ci` in CI. Tests: `src/systems/v13.test.ts`; 252 in all. Screenshots in `docs/screenshots-v0.13/`.
### v0.12
- **Bugs (testers):** arrow keys (`src/ui/scrollGuard.ts`: `GAME_KEYS`, `letGameHandleKeys`); camels walking backwards (`src/data/facing.ts`, `src/systems/facing.ts`); animals that never moved (`src/systems/animalIdle.ts`, `src/scenes/camels.ts`, caravan `train`); animals not matching the vault studies (`src/gfx/animalArt*.ts`, `src/data/coats.ts`); shops crowded or without a building (`src/gfx/buildings.ts` `shopHouse`, `src/data/buildings.ts` `crowdedShops`); greenery (`src/gfx/props3.ts`, `leaf` ramp in `src/gfx/palettes.ts`); places too similar (new layouts in `src/data/areas/*.ts` and `src/data/life/*.ts`; Istanbul roofs, `roofscape` in `src/gfx/art.ts`).
- **Developer mode:** Question tester (`src/systems/qtester.ts`, `src/data/teacherReview.ts`, `src/ui/dev/devQuestions.ts`).
- **Other:** `.env` files ignored by Git; CI comment; an Istanbul street-dog feeder (teacher-review item 11). Tests: `src/systems/v12.test.ts`; 216 in all. Save version unchanged (7). Screenshots in `docs/screenshots-v0.12/`.
### v0.11
- **Bugs:** page scroll during play (`index.html`, `src/ui/scrollGuard.ts`); muffled night light (grade moved into Phaser, `LIGHT_DEPTH` in `src/systems/world.ts`); pure black in palettes (luminance floor in `ramp`); changer keepers solid (`keeperBox`); teacher-review wording (changer boards with a short source line, Bernier date, goods note, ledger note); one-hump camels.
- **Quest:** "A Coin's Worth" gains a ducat step (`changed_ducat` flag); saves that already sold the ducat get the step for free.
- **Spaced repetition:** `src/data/review.ts`, `src/systems/review.ts`; save version 7 with a tested migration; review round from the Practice tab.
- **Questions:** `src/data/sourcesV11.ts` (8 sources), `src/data/questionSets/v11.ts` (11 sets, 44 questions), 3 SAQ sets; bank 124 questions in 33 sets.
- **Sounds:** fountain, fire and stone hall flipped to ready (`SOUNDS.md` with hashes and loudness).
- **Art:** `src/gfx/animalArt2.ts` (nine small animals with poses); plants redrawn with clump crowns; new `bush_coast` prop; sheets in `docs/screenshots-v0.11/`.
### v0.10
- **Questions:** four new stimulus sets (16 questions) for the coin, the letter, the Tabriz map and the akçe chart, in the c1 and c7 retry pools; the bank is split by place into `src/data/questionSets/`; coverage map regenerated (`docs/coverage-v0.10.md`).
- **Solid buildings:** service-building footprints are in the walk grid and the colliders (`src/data/buildings.ts`); five crowd routes moved round them; tests for every footprint and the counter in front.
- **Money changers:** changer's table (Crossroads) and shop (Istanbul) drawn in code with sign and keeper; rules as data (`src/data/changers.ts`) and a pure function with tests (`src/systems/changer.ts`); three foreign coins as trade goods that merchants refuse.
- **Props on the palettes:** a `wood` ramp per place; every prop drawn per place and moved onto that place's palette (`propCanvas`, `nearestInPalette`); prop look sheets (colour, greyscale, silhouette) in the developer tools and `docs/screenshots-v0.10/`.
- **Browser check:** `scripts/browser-check-help.mjs` (63 steps); `loadSample` moved to `src/ui/dev/loadSample.ts` and added to the dev-only test hook.
- No save format change (still version 6).
### v0.9
- **Bugs:** 7 of 9 illustrative sources replaced with real ones (#4); boat can pass under the bridge (v0.8-a); 4-frame walks (v0.8-c); ledger kept in the save (version 6).
- **Art:** lighting pass and outside-only outlines on characters, portraits, buildings and animals; robe folds; textured ground and paths per place from the palettes; stepped lamplight; time-of-day grade from each place's palette; before/after look sheets.
- **Buildings** for every outdoor paid service, with signs and keepers; four services moved so nothing is hidden; services added to the reachability check.
- **Animals** redrawn (camels, sheep, dogs) with 4-frame walks and idle poses; gull, camel and pigeon sounds added (`SOUNDS.md`).
- **Questions:** 64-question bank in 18 sets, pools for retries, Practice tab by unit, 8 SAQ sets, 4 LEQ prompts, a practice DBQ with samples, MC audit (dev tool), coverage map (`docs/coverage-v0.9.md`).
- **FRQ help:** three hint tiers; samples after 3 attempts or a perfect score; dev tool to set attempts.
- **Juice:** a short pause and pulse on a right answer; a calm beat before feedback on long tasks (off under Reduce motion).
- **Code:** NPC movement split out of `GameScene.ts` into `src/scenes/npcs.ts`.

### v0.8
- **Bugs and checks:** the dev panel no longer re-renders while you type; Esc while sailing no longer closes a panel and leaves the boat at once; topic 7.9's title confirmed; two cited sources added for illustrative ones (a Tabriz trade-routes map and an akçe silver chart); stricter TypeScript (`noUnusedLocals`, `noUnusedParameters`) and a GitHub Action (type check, tests, sound-file check, build).
- **Look (06 Art notes):** palettes per place, automatic outlines, stepped light, sky bands, wind streaks, new HUD bars, coin pop-ups and a soft flash on ranks, readability checks as a developer tool.
- **Characters:** redrawn named people with distinct silhouettes, held items and headwear (kavuk, turban, kofia); blinking; three portrait moods used by the dialogue.
- **Sound (05 References/Media):** three SFXMint ambience beds in game, a sound list as data with code fallbacks, coins, door, page, oar and animal sounds routed through the same list, `SOUNDS.md`, and a decision note on recorded sound.
- **Fast travel:** a map, routes with real journey times and sources, a free way to travel, a skippable travel card, optional route stops, arrival at the right gate or dock.
- **Design ideas (video notes):** task verbs and "how this is scored", last attempts, a live draft check, paced multiple-choice sets with quiet help, an end-of-day ledger, journal search, and a knowledge set (save version 5, tested migration) with two knowledge-gated port quests and NPCs who remember.
- **Finishing:** selling found goods, A* pathfinding for animals, a first-minute tutorial, and a plan for the teacher view (`docs/teacher-view-plan.md`).

### v0.7
- **Feel:** sprint (Shift), typed dialogue with portraits, blips and text-speed settings, sounds and music that differ by place, objects and people that sit on the ground with soft shadows, sliding round corners, a folding HUD (H).
- **People and world:** about 30 ordinary people to chat with (greetings and short replies), animals that wander on walkable ground and react to you, fireflies on warm nights, talkable night workers with torches. Fixed: wandering NPCs walked into walls (Bugs #3).
- **Economy and travel:** save version 4 (money, bars, wardrobe, weather per region; tested migration from v1–v3). Coins by region, Health/Stamina/Insight bars, lodging and free beds, food, fainting, fast travel, a tailor with 12 noted pieces of clothing.
- **New activity:** sailing at the port (a sandbar, a fisherman, a cowrie shell); benches, wells, fountains, stalls and inscriptions as data; door sounds.
- **Front door and ending:** a subject screen first, full screen on choosing AP World (with a button to leave or re-enter), a page background per place and time of day, and an ending screen after the DBQ (Bugs #1).
- **Exam accuracy:** AP framework tags on all content; multiple-choice sets with no guessing penalty (Bugs #8); the SAQ section in the 2027 format with a secondary source and a map (Bugs #6); the LEQ introductory statement; exam mode with extended time; scorer fixes (outside evidence must differ from context; the all-documents complexity route; "likely" rows) (Bugs #10); two new multiple-choice sets.
- **Sources:** three real, cited, public-domain excerpts; a continuity-and-change task (c8); original practice prompts; writing help aimed at the rows students lose most (Bugs #4 and #9 in part).
- **Developer mode:** edit mode can exit keeping or undoing edits; new tools for money, bars, sleep, sailing, animals, clothing, the arrival card, text speed, region sound tests and an AP coverage map. Still never reaches Supabase.

### v0.6
- **Developer mode is now inside the game,** hidden behind a team password (Shift + "chronicle" in the journal, or 7 taps on its title). Choose to test on a copy (the real save comes back exactly) or edit the save. Developer sessions never reach Supabase. In production the password is checked by signing in with a Supabase account that has the developer role; no password is in the code. The ⚙ button on the title screen is gone. New tools: inspector, condition tester, time and weather, jump to objectives, event log, performance, save tools. F8 or ` toggles the overlay.
- **Living world:** a day and night cycle with schedules, crowds that step aside, overheard lines and conversations (some are clues to secrets), climate-checked weather that can matter, animals, smoke and washing lines. New rule conditions: `{ time }` and `{ weather }`; doors can close at certain times (`closed`).
- **Sound and atmosphere:** synthesized positional ambience (muffled indoors), procedural regional music that follows the time of day and swells on quest completion, footsteps by ground type, a page turn when a document opens, a chime for objectives; separate music, ambience and effects volumes and M to mute all. Shadows follow the sun, night light pools, water sparkle and foam, boat reflections, banners and sails in the wind, warm dim caravanserai and cool bright palace light, and a first-arrival title card with a camera pan.
- **Saves:** version 3 (adds the time of day), with tested migration from v1 and v2; settings, weather and sound stay on the device and are not saved.
- **Code:** the scene is split into smaller files (`build.ts`, `interact.ts`, `feedback.ts`, `life.ts`, `atmosphere.ts`, `devApi.ts`); new pure systems with tests (`world.ts`, `schedule.ts`, `barks.ts`, `inspect.ts`, `devlog.ts`); the content validator also checks schedules, crowd routes and speakers.
- **Supabase:** re-run `supabase/schema.sql` to add `is_developer()`.

### v0.5
- **Expanded places:** a new district in each area, with interiors (caravanserai, a hidden Sufi lodge, a port warehouse, the palace courts of the Divan) and 23 new NPCs who move, react to your progress and remember your decisions.
- **Quest system:** 28 data-driven quests in three categories, with prerequisites, sticky objectives, rewards, an objective arrow, and a full quest journal. The 10 original quests keep their rules.
- **New systems:** artifacts, encyclopedia, achievements, titles, robes, optional knowledge questions inside conversations (wrong answers still finish the quest).
- **Developer mode** and **AP writing help** (see above).
- **Fixed:** a passed challenge is credited the moment it is scored (v0.4 lost the pass if you left the scorecard); the quest tracker no longer freezes when you skip a greeting; leaving a challenge no longer resets the wrong-try penalty; Esc now closes every panel; the DBQ evidence step keeps keyboard focus; dialogs are announced to screen readers and keep focus inside; reduced motion also calms the game world; NPCs are solid.
- **Saves:** version 2 with tested migration from v0.3/v0.4 (passes v0.4 recorded but never credited are credited on load); the device and cloud copies of a student's save are merged instead of one overwriting the other; a failed sign-in check no longer clears the device; signing out stops if the last save failed; a second open tab stops saving instead of overwriting; an unknown area in a save falls back safely.
- **History fixes:** the bazaar is re-dated to c. 1590 (Akbar reigned from 1556); the Kilwa account now matches Ibn Battuta (wooden buildings), with a note on the coral-stone ruins.
- **Supabase:** the XP ceiling in `schema.sql` is raised from 2,000 to 10,000; re-run the schema after upgrading.

### v0.4
- **Fixed:** students couldn't type W, A, S, D, E, J, M or space into answers (Phaser was capturing those keys globally). Keys are now released whenever a panel is open.
- **Fixed:** the quest tracker froze after the first area (`visited_port` and `visited_bazaar` were never set). Old saves are repaired on load.
- **Fixed:** shared-computer save mixing (see above).
- Rebuilt SAQ and DBQ scoring to the current rubrics; added the LEQ (Rahim, Ottoman vs. Mughal comparison).
- Essay drafts save as you type and survive leaving. Step tabs, live word counts, Revise buttons, model answers, copy-essay button. Essays open full-window.
- Tagging gives hints instead of answers on a wrong try and keeps correct tags on retry.
- History fixes: Tabriz paper money (1294) now matches the record; the Mughal chronicle is set in Lahore with the debates at Fatehpur Sikri; the port's Chinese captain (an anachronism after 1433) is now Captain Ismail, a Gujarati shipmaster; every source has a history note.
- Ranks by milestone, progress report in the journal, touch controls, larger text, Esc and J close panels, reduced-motion support, focus outlines.
- The game engine loads after the title screen (first download about 8 KB instead of 1.5 MB).
- Supabase: `submissions` table, teacher view, server-side timestamp and size and XP limits.
- 27 unit tests (scoring and cloud saves); `npm run build` runs them.

### v0.3
Generated graphics, third unit (imperial bazaar), DBQ challenge, typewriter dialogue, sound effects.

### v0.2
Title screen, second area, tagging and SAQ challenges, journal, Supabase cloud saves.
