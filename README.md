# GHOSTWING FORMATION: draft your wingman to weave the wake braid, or split through twin gates to bank it - 48 gates, 8 regions, 16 split calls, 96 medals, 1,152 sorties, 12 cargo drops, 10 upgrades

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/xiaoxiao87ns/makefun-ghostwing-formation/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/xiaoxiao87ns/makefun-ghostwing-formation/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

You lead a crimson biplane. Pip, your teal wingman, flies real formation ahead-right of you - a simulated aircraft with her own position, bank and prop. Draft inside her slipstream and two things happen at once: your fuel burn drops **38%**, and a thick three-strand **wake braid** - gold, teal and cream, woven behind both aircraft with chevrons marching from Pip to you - climbs one level every 6 seconds of draft up to **x5**. The braid never decays - it holds until you choose to bank it. At **16 split calls** the next gate forks into twin gates, gold and teal, and the screen focuses on that one corridor: gauges, bars, compass and route strip dim and shrink, the top plates drop their detail lines, and a compact numbered choice card prices both options with one big headline total each:

- **1 FORM UP +100** - keep draft, braid x4 to x5, burn 2.1 L/min, braid keeps weaving
- **2 SPLIT +450** - twin gates +250, bank braid +200 (**+50 per woven level**), Pip rejoins 340 m on

Storm cells and crosswind gusts push both aircraft; Pip can be buffeted wide and you shepherd the formation back. The braid meter (`BRAID x4 - BANK ON SPLIT +200`) sits in the formation plate with five level pips, and a value pill rides the ribbon itself.

## How to play

Fly the tour: **8 regions**, each with **6 gates** in order (48 total), two twin-gate split calls per region, cargo drops onto ground target rings on designated legs (12 total), then land on the region runway - sequenced approach lights, threshold bars, touchdown grading by sink, alignment and speed - to refuel, repair, and fit 1 of 3 part upgrades from a pool of **10** named parts (slipstream fins, wide-chord prop, light spars, cargo winch, storm glass, reserve bladder tank, gate magnet coil, canvas patch kit, formation trim tabs, brass score ledger), every one a real effect. Missing a gate scores 0 for it and the tour flies on; the braid still holds. Crash or run the tanks dry and the flight-recorder ledger shows exactly where the score went. Finish all 8 regions to land at the Lantern Night festival strip.

Every region carries **12 medal checks** - each of the 6 gates, both split calls, a cargo ring hit, a smooth landing (200+), a banked braid, a centre bonus of 25+ - for **96 medals** across the tour, dotted on the route chart and tallied in the ledger. And every flight is one of **1,152 sorties**: 8 regions x 6 winds (glass calm to squall line, scaling gusts and drift) x 4 cargo loads (letters to heavy freight, trading tank litres against burn) x 6 gate layouts (which two gates fork into the split call). The tour rotates through the axes region by region; the sortie code (e.g. `R1-W1-L1-G1`) shows in the formation plate.

The 8 regions each have their own palette, terrain silhouette, weather and landmark: Harbor Dawn (lighthouse, boats), Red Canyon (mesas, river bend, thermals), Dune Sea (dunes, oasis, heat-shimmer wind), Pine Highlands (forest ridges, mist), Volcano Ash (cone, lava seam), Storm Coast (dark sea, rain cells, gusts), Aurora Ice (snowfield, aurora sky, ice lake), Lantern Night (village lanterns, fireworks).

## Controls

- **W/S** pitch (arrows work too), **A/D** roll, **Q/E** rudder
- **R/V** throttle (Shift/Ctrl too), hold the **mouse** to steer
- **Space** drop cargo (a forecast marker shows where it will land)
- **F** toggle the split call FORM/SPLIT and raise the forecast card - the choice is flown through your gate
- **C** camera (chase / layered cockpit with Pip through the windscreen)
- **M** route chart, **P** pause, **Enter** start/restart, **1-3** fit a part

Flight model: pitch/roll/yaw, throttle, stall at low speed (nose drops, dive to recover), banked turns, ground effect. Score arithmetic is visible throughout: gate 100, split double plus bonus, braid banked at +50 a level, centre bonus, cargo accuracy, landing grade, minus fuel burned.

## Content counts

**48 gates · 8 regions · 16 split calls · 96 medals · 1,152 sorties · 12 cargo drops · 10 upgrades** - exact in the course, medal and sortie data and checked by `test-drive.mjs` (75 checks), which also verifies the -38% draft arithmetic, braid weaving/holding/banking, the numbered forecast chains, the split-call focus presentation and compact card totals, camera projection handedness, medal tallies from real region records, all 1,152 unique sortie variants, split double scoring, the wingman split/rejoin state machine, stall recovery, cargo drift and forecast, landing grading, determinism, the loss path, and a full autopilot win across all 8 regions.

## Tech notes

Static files, no build step, no network: open `game/index.html` in a desktop browser (works from `file://`). Custom canvas 3D-ish renderer with one honest projection shared by terrain, gates, both aircraft and the slipstream cone; 31 single-job classic scripts under `game/src/` (config, regions, braid, medals, sorties, gates, split-calls, wingman-ai, slipstream, storm, flight-model, cargo, landing, upgrades, score, state, input, camera, terrain, landmarks, sky, aircraft-art, cockpit, hud, gauges, route-chart, ledger, audio, shots, main). WebAudio twin-engine hum (two detuned oscillators), gate chime with a two-note harmony on a split, cargo whistle, touchdown thud. Screenshots are deterministic real renders via `?shot=cover|cockpit|route|ledger`. `node main.ts` copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `./output`) and writes `dossier.json` with the kit's `buildDossier`. MIT licensed.
