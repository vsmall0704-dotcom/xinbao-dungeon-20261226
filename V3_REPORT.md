# Sunderbell V3

## Entry status

The [screenshots/](screenshots/) folder holds the four original JPEG captures from the V3 playthrough. [main.ts](main.ts) copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (default `/output`) and calls `buildDossier` to generate `dossier.json` there.

The full input replay passed during capture. A separate build in a temporary directory reproduced all seven game files and four JPEGs byte for byte.

## Gameplay

- The Ashen Cloister opens at three connected passages. The wider, higher camera keeps the knight about 147 pixels tall in the 800-pixel opening view. The camera lifts in corridors and gives the boss more room during the fight. Emissive light blends into the available brightness of each color channel.
- The compass labels the current room, unexplored rooms, cleared rooms and stairs. It shows the boss on floor III. The rim marks connected doors. A gold pointer uses the connected floor graph to guide the player once the stairs open or the hunt begins.
- Life, mana, controls and cooldowns have labels. The inventory shows the sword and amulet ranks and potion count. Pickup feedback uses the actual rank difference, gold, potion or healing amount. A successful dodge through a hit resets Q and shows the mana restored, capped at 80.
- The first ten seconds include movement, aiming, combo and dodge hints. The HUD tracks consecutive hits. Bell Slam and Bolt Fan have separate warnings, with a phase II label below half life. New synthesized effects distinguish equipment, chests, perfect dodges, charges, slams, fortification and descent.
- Three-way carpeted passages, sapphire inlays with an optional chest and an extra charging enemy on the furnace floor distinguish the three openings. Defeating the Cantor turns the camera toward the surviving knight and shows the run totals.
- Removed the staged photo function, its URL switch and state-changing screenshot modes in the test harness. The shipped game has no screenshot controls.

## Capture evidence

`node tests/chrome.mjs shots --full` ran one continuous game from the title screen on seed 6198. The replay sends Chrome DevTools Protocol keyboard, pointer and wheel input. It reads the dungeon graph, positions and combat state to steer. The test supplies frame timestamps to the ordinary animation callback. It never calls the combat simulation directly or assigns positions, resources, poses or HUD values.

Chrome captured the full page as a JPEG at 1280 × 800 and device scale 1. The test tried lower JPEG quality on the same rendered frame until the result fit 262,144 bytes. The test generates 320 × 200 previews in memory for review. A repeat run can vary slightly in encoded size.

| Original JPEG | Bytes | Frame | How it was earned |
| --- | ---: | ---: | --- |
| 01-ashen-cloister.jpg | 240,680 | 3 | Walked north with W, aimed at the right reaper and held the left mouse button. The first strike connects between the east and west exits with the northern hall in view. |
| 02-sapphire-reliquary.jpg | 251,206 | 309 | Cleared three rooms going north, used E at the first portal and won the next opening fight. Zoomed in with the wheel, walked to the chest, collected its amulet and stepped right. Amulet +2 became +3, reducing damage by one per hit. |
| 03-last-cantor.jpg | 242,646 | 982 | Cleared the north, north, west route on floor II and descended. Followed three northern corridors to the boss. Pressed Space with lateral movement during Bell Slam. The dash and red warning were both active with 817 of 960 boss life left. |
| 04-throne-of-cinders.jpg | 236,692 | 1,203 | Continued through phase II and defeated the Cantor. The live summary records 56 kills, 10 bells, seven perfect dodges, a 22-hit combo, two chests and 1m 09s of simulation time. |

At 320 × 200, the passages, glowing chest and upgrade, red attack radius with cyan dash trail, and victory portrait each read distinctly. The fine control labels are intended for full size.

## Verification

| Check | Result |
| --- | --- |
| `node tests/rooms.mjs` | Passed 450 plans and 3,490 corridors sampled at 101 points each. Verified all three starting exits on floor I and a route to the destination from every room. |
| `node tests/chrome.mjs` | Passed unseeded local launch, click, aim, movement, mute, pause, resume, sword, pulse, dodge, potion, defeat and retry. The seeded replay then cleared both portals and both boss phases, reached victory and restarted. |
| Combat totals | 20 pulses, 13 dodges, seven perfect dodges, five bolts dispelled, five fortifications and 132 of 170 life remaining. The separate potion check increased life from 106 to 120 and consumed one potion. |
| Offline and rendering | Only local file URLs loaded. No external game requests, console errors, uncaught exceptions or WebGL errors were observed on the passing runs. The four views used 27 draw calls each and 129,418 to 290,894 triangles including shadows. |
| `node tests/entry.mjs` | Passed. The in-memory copy check counted seven game files and verified all four JPEGs against the size limit and the original SHA-256 hashes. |
| `node tests/chrome.mjs verify` | Passed. Chrome decoded all four files from `screenshots/` at 1280 × 800 with no external requests or errors. |
| `node main.ts` | Passed with `MAKEFUN_OUTPUT_DIR` set to a temporary directory outside the repository. All 11 copied files matched the source SHA-256 hashes. The 1,388,032-byte `dossier.json` parsed successfully and listed the four matching JPEG names and hashes with `01-ashen-cloister.jpg` as the cover. |

Tested on Windows with Node 24.24.0 and headless Chrome 159, using ANGLE D3D11 on an NVIDIA RTX 3060. The default headless compositor lost the WebGL context in both V2 and V3. The test disables GPU compositing while keeping hardware WebGL and fails on context loss. Audio initialization and mute were exercised. Sound quality was not assessed by ear.

## Scope and cleanup

All listed P1 and P2 gameplay items were included. The fourth image uses the victory option. The music, engine and vendor code were left alone. No packages were installed and no contest, payment or wallet actions were taken.

Both archives have been removed from the repository root.
