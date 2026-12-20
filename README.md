# GHOSTWING FORMATION: draft your wingman to save fuel, or split through twin gates to score double - 48 gates, 8 regions, 16 split calls, 12 cargo drops, 10 upgrades

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/xiaoxiao87ns/makefun-ghostwing-formation/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/xiaoxiao87ns/makefun-ghostwing-formation/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

You lead a crimson biplane. Pip, your teal wingman, flies real formation ahead-right of you - a simulated aircraft with her own position, bank and prop. Her slipstream is a visible translucent cone trailing behind her: fly inside it and your fuel burn drops **38%**, shown live on the HUD. At **16 split calls** the next gate forks into twin gates, gold and teal, with a choice card pricing both options in the open:

- **FORM UP** - both aircraft thread one gate together, keep drafting, **+100**
- **SPLIT** - you take one gate, Pip takes the other, **+250** with the cargo bonus, but no draft until you rejoin

Storm cells and crosswind gusts push both aircraft; Pip can be buffeted wide and you shepherd the formation back. The forecast arithmetic is always on screen: `DRAFT -38% BURN 2.0 L/min vs 3.1 · SPLIT +250 PTS · REJOIN 340 m · FUEL 41 L = 21 min drafting`.

## How to play

Fly the tour: **8 regions**, each with **6 gates** in order (48 total), split calls at gates 2 and 5, cargo drops onto ground target rings on designated legs (12 total), then land on the region runway - approach lights, touchdown grading by sink, alignment and speed - to refuel, repair, and fit 1 of 3 part upgrades from a pool of **10** named parts (slipstream fins, wide-chord prop, light spars, cargo winch, storm glass, reserve bladder tank, gate magnet coil, canvas patch kit, formation trim tabs, brass score ledger), every one a real effect. Missing a gate scores 0 for it and the tour flies on. Crash or run the tanks dry and the flight-recorder ledger shows exactly where the score went. Finish all 8 regions to land at the Lantern Night festival strip.

The 8 regions each have their own palette, terrain silhouette, weather and landmark: Harbor Dawn (lighthouse, boats), Red Canyon (mesas, river bend, thermals), Dune Sea (dunes, oasis, heat-shimmer wind), Pine Highlands (forest ridges, mist), Volcano Ash (cone, lava seam), Storm Coast (dark sea, rain cells, gusts), Aurora Ice (snowfield, aurora sky, ice lake), Lantern Night (village lanterns, fireworks).

## Controls

- **W/S** pitch (arrows work too), **A/D** roll, **Q/E** rudder
- **R/V** throttle (Shift/Ctrl too), hold the **mouse** to steer
- **Space** drop cargo (a forecast marker shows where it will land)
- **F** toggle the split call FORM/SPLIT and raise the forecast card - the choice is flown through your gate
- **C** camera (chase / layered cockpit with Pip through the windscreen)
- **M** route chart, **P** pause, **Enter** start/restart, **1-3** fit a part

Flight model: pitch/roll/yaw, throttle, stall at low speed (nose drops, dive to recover), banked turns, ground effect. Score arithmetic is visible throughout: gate 100, split double plus bonus, centre bonus, cargo accuracy, landing grade, minus fuel burned.

## Content counts

**48 gates · 8 regions · 16 split calls · 12 cargo drops · 10 upgrades** - exact in the course data and checked by `test-drive.mjs`, which also verifies the -38% draft arithmetic, split double scoring, the wingman split/rejoin state machine, stall recovery, cargo drift and forecast, landing grading, determinism, the loss path, and a full autopilot win across all 8 regions.

## Tech notes

Static files, no build step, no network: open `game/index.html` in a desktop browser (works from `file://`). Custom canvas 3D-ish renderer with one honest projection shared by terrain, gates, both aircraft and the slipstream cone; 28 single-job classic scripts under `game/src/` (config, regions, gates, split-calls, wingman-ai, slipstream, storm, flight-model, cargo, landing, upgrades, score, state, input, camera, terrain, landmarks, sky, aircraft-art, cockpit, hud, gauges, route-chart, ledger, audio, shots, main). WebAudio twin-engine hum (two detuned oscillators), gate chime with a two-note harmony on a split, cargo whistle, touchdown thud. Screenshots are deterministic real renders via `?shot=cover|cockpit|route|ledger`. `node main.ts` copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `./output`) and writes `dossier.json` with the kit's `buildDossier`. MIT licensed.
