# Sunderbell

[![make.fun bounty](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)
[![live rank](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/vsmall0704-dotcom/xinbao-dungeon-20261226/rank.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)
[![live reward](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/vsmall0704-dotcom/xinbao-dungeon-20261226/reward.svg)](https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200)

Entered in the make.fun bounty: https://make.fun/bounty/best-dungeon-crawler-game-20261226-1200

**Knight of Last Light** is an offline 3D dungeon crawler. You carry the last working handbell into an abbey whose choir has fallen silent. Defeat the Last Cantor and bring back the dawn.

![A blade strike in the Ashen Cloister](screenshots/01-ashen-cloister.jpg)

## Play

Open [game/index.html](game/index.html) in desktop Chrome with WebGL 2 enabled. Click or press Enter. The same directory can be served by any static file server. No build, account or internet connection is needed.

Clear a chamber to ring its bell and recover 12 life. Ring two bells in the Ashen Cloister and three in the Sapphire Reliquary. You can choose which chambers to clear. Look for the stair symbol on the compass and step into the blue portal. Descending restores 30 life and refills mana. On the third floor, the skull marks the Last Cantor's chamber. Killing him ends the run.

| Input | Action |
| --- | --- |
| W A S D | Move north, west, south and east |
| Mouse | Aim in the direction of the pointer |
| Left mouse | Swing the sword. Hold to chain three cuts |
| Q or right mouse | Ring the handbell to repel enemies and dispel nearby bolts |
| Space | Dash along your movement direction or toward your aim when stationary |
| F | Drink a tonic to restore up to 52 life |
| B | Spend 60 gold to gain 10 maximum life and heal up to 28, until the 180 life cap |
| E | Descend at an open stair portal |
| Wheel | Zoom the follow camera |
| Escape | Pause or resume |
| M | Toggle sound |
| Click or Enter | Start, resume or play again. R also restarts after death or victory |

## Reading the fight

- The third sword cut hits all around you and interrupts ordinary foes. Land cuts to restore mana between pulses. A pulse costs 30 mana and recharges in 3.9 seconds.
- Vesper Reapers attack inside red circles. Iron Tusks commit to straight charges along marked lanes. Winged Eyes launch bolts from the edges of the fight. Dodge through danger with a brief window of invulnerability. The dash recharges in 1.56 seconds.
- A hit that passes through you during the moving part of a dash earns a perfect dodge. This instantly refreshes your handbell and returns 30 mana. Spend your pulse first to make the most of it.
- The Last Cantor alternates bell slams and fans of bolts. Below half health his slams reach farther and he attacks faster. Save the handbell for a volley or time a dash for the expanding red ring.
- Walk over coins, red tonics, blades and violet wards. Approach a chest to open it. The belt shows the equipped ranks, skill cooldowns and remaining tonics. You can carry five tonics. Stronger gear equips automatically. Spare gear becomes 14 gold. Each blade rank adds five damage to cuts. Each ward rank absorbs one point per hit.
- The compass points north. The cyan arrow is you, red dots are nearby enemies and cyan diamonds mark cleared chambers. Corridors and adjoining rooms appear as you explore. The destination is marked even before the path to it is known.

## Replaying a layout

Each floor grows from a connected room graph with optional loops. Add `?seed=6179` to the URL for a repeatable run. Omit the seed to generate a fresh plan on restart. The title screen waits for input before enemies engage.

The four photo URLs freeze deterministic encounters. They use the gameplay renderer and HUD. Open the base page without a photo parameter to play.

| URL suffix | Capture |
| --- | --- |
| `?shot=1` | [Ashen Cloister](screenshots/01-ashen-cloister.jpg) · the opening sword encounter |
| `?shot=2` | [Sapphire Reliquary](screenshots/02-sapphire-reliquary.jpg) · treasure under guard |
| `?shot=3` | [The Last Cantor](screenshots/03-last-cantor.jpg) · a royal bell slam |
| `?shot=4` | [Throne of Cinders](screenshots/04-throne-of-cinders.jpg) · pulse above the furnace |

## Implementation

| File | Responsibility |
| --- | --- |
| [renderer.js](game/src/renderer.js) | WebGL 2 perspective camera, instanced meshes, basalt texture, 2048² shadow map, point lights and material shaders |
| [belfry.js](game/src/belfry.js) | Seeded floor plans, masonry, arches, tracery, torches, animated grates and portals |
| [knight.js](game/src/knight.js) | Articulated characters, fluttering pennons, blade trail, equipment and treasure |
| [descent.js](game/src/descent.js) | Fixed 90 Hz simulation, enemy behavior, collisions, combat, drops and staged encounters |
| [insignia.js](game/src/insignia.js) | Canvas portrait, status meters, equipment belt, exploration map and menus |
| [game.js](game/src/game.js) | Keyboard and pointer input, animation scheduling and synthesized Web Audio effects |

## Build the entry

Run `node main.ts` in a Node runtime with native TypeScript stripping enabled. Use Node 22.18+ or a newer major version. Set `MAKEFUN_OUTPUT_DIR` to a fresh destination to override the default `/output`. The packager copies only the game and screenshots, then writes the kit's canonical `dossier.json`. The output can be inspected locally.

Run `node tests/rooms.mjs` to check floor connectivity and corridor collision. On Windows, `node tests/chrome.mjs run` exercises controls and a simulated expedition in headless Chrome. Set `CHROME` to the browser executable when using another installation. The harness also accepts `shots`, `motion`, `survey`, `bench` and `http`. The HTTP check expects a static server at the repository root on loopback port 8786.

MIT © 2026 vsmall0704-dotcom
