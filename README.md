# Sunderbell

[![make.fun bounty](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)
[![live rank](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/vsmall0704-dotcom/xinbao-dungeon-20261226/rank.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)
[![live reward](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/vsmall0704-dotcom/xinbao-dungeon-20261226/reward.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)

Entered in the make.fun bounty: https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200

Carry the last handbell through three floors of a ruined abbey. Ring the chamber bells, gather better equipment and defeat the Last Cantor in the Throne of Cinders.

The [screenshots/](screenshots/) folder holds four original JPEG captures from one continuous V3 playthrough.

## Build the entry

Run `node main.ts` with Node 24. The script copies `game/` and `screenshots/` into `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json` there. Use a separate, empty output directory.

## Play offline

Open [game/index.html](game/index.html) directly in desktop Chrome with WebGL 2 enabled. Click or press Enter to begin. The game loads its scripts from the same folder and needs no build or internet connection.

| Input | Action |
| --- | --- |
| W A S D | Move north, west, south and east |
| Mouse | Aim |
| Hold left mouse | Chain three sword cuts |
| Q | Ring the bell to strike nearby enemies and clear nearby bolts |
| Space | Dodge in the direction of movement |
| F | Drink a healing potion |
| B | Spend 60 gold to increase maximum life by 10 |
| E | Descend at the open stair portal |
| Wheel | Zoom |
| Escape | Pause or resume |
| M | Toggle sound |
| R or Enter | Start a fresh run after defeat or victory |

## Find the stairs

The Ashen Cloister starts at a three-way junction. Clear a room to ring its bell. Two bells unlock the first portal and three unlock the second. Follow the gold compass marker after the stairs open. On the final floor it points along the route to the boss.

The compass shows the current room, nearby unexplored rooms, cleared chambers and the stairs or boss. The blue arrow tracks the knight. Floor markings lead to open doorways. Approach a chest to open it and walk over its contents to collect them. A stronger sword or amulet equips automatically. The comparison shows the change in damage dealt or taken.

## Survive the Cantor

Your third cut sweeps around you. The bell costs 30 mana and has a 3.9 second cooldown. Dodge through a hit to refresh the bell and recover up to 30 mana. The Cantor alternates a circular slam and a fan of bolts. Below half life, watch for a wider slam and a shorter warning. Victory shows your kills, bells, perfect dodges, best combo and equipment from that run.

## Replay and tests

Add `?seed=6198` to the file URL to replay the tested layout. The seed determines the floor plans. Your actions determine the fights, loot and final statistics.

Run these commands from the project root using Node 24 and desktop Chrome. The browser test defaults to the standard Windows Chrome location. Set `CHROME` to select another executable.

| Command | Coverage |
| --- | --- |
| `node tests/rooms.mjs` | Connectivity, corridor collision and compass routes on 450 floor plans |
| `node tests/chrome.mjs` | Local startup, controls, defeat, retry, both descents, boss victory and restart |
| `node tests/chrome.mjs shots` | Same seeded clear with four JPEG captures, byte checks and 320 × 200 previews on stdout |
| `node tests/chrome.mjs shots --full` | Also print the full JPEGs as base64 on stdout |
| `node tests/entry.mjs` | Check the entry's directory copies in memory, including seven game files and the sizes and SHA-256 hashes of the four V3 JPEGs |
| `node tests/chrome.mjs verify` | Run the entry check and decode the four JPEGs in `screenshots/` at 1280 × 800 |

The replay in [tests/crawl.mjs](tests/crawl.mjs) reads the map and enemy positions to choose actions. [tests/chrome.mjs](tests/chrome.mjs) sends keyboard, pointer and wheel events through the Chrome DevTools Protocol. Its test clock delivers repeatable timestamps to the game's animation callback. Each frame runs the same simulation, WebGL renderer and HUD as a manual run.

## Game files

| Source | Responsibility |
| --- | --- |
| [renderer.js](game/src/renderer.js) | WebGL 2 camera, lighting, material shaders, instanced geometry and shadows |
| [belfry.js](game/src/belfry.js) | Floor generation, route guidance, arches, corridors and portals |
| [knight.js](game/src/knight.js) | Characters, weapons, treasure and the chest reveal |
| [descent.js](game/src/descent.js) | Movement, combat, enemy behavior, boss warnings, rewards and run statistics |
| [insignia.js](game/src/insignia.js) | Compass, controls, inventory, upgrade comparisons and victory summary |
| [game.js](game/src/game.js) | Input, animation loop and synthesized sound effects |

MIT © 2026 vsmall0704-dotcom
