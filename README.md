[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kahao84/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kahao84/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — A Thanksgiving Escape

A turkey escape game for make.fun's `turkey-run-game-01` bounty. You are
Giblet the turkey, and Thanksgiving is coming. Run from the farmyard, through
the barn, into the kitchen — and reach the Freedom Forest 1500 m away before
the farmer catches you.

## How to play

- **↑ / Space / click** — jump; press again mid-air for a double flap
- **↓ / S** — duck; duck behind a hay bale and the farmer loses you while he searches
- **Shift / X** — dash; costs stamina, buys distance from the farmer
- **← → / A D** — ease off or hurry along
- **P** pause · **M** mute · **R** restart

Eat corn for points (combos multiply), dodge fences, pumpkins, crates, ovens,
rolling pins and falling carving knives. Every hit costs a life and lets the
farmer close in — the danger meter at the top right shows how close he is.
Three lives. Get caught and it's Thanksgiving dinner; escape and you're free.

## Run it

```sh
node serve.ts        # game/ on http://localhost:8080
```

Open the page in desktop Chrome and play. No network, no build step, no
assets: all art is drawn on canvas and all sound is synthesized with WebAudio.

## Layout

- `game/index.html` — the page
- `game/src/main.js` — game loop and state machine (title / playing / paused / caught / escaped)
- `game/src/config.js` — tuning, palettes and zones
- `game/src/random.js` — seeded RNG (`?seed=N` makes a run reproducible)
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — synthesized sound effects
- `game/src/world.js` — turkey, farmer, obstacles, zones, scoring
- `game/src/render.js` — all drawing
- `game/src/particles.js` — feathers, dust, leaves, confetti
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 1-title, 2-play, 3-kitchen, 4-end (the first by name is the cover)

Screenshot staging: `?shot=title|play|kitchen|end&seed=1` puts the game in a
fixed, readable state for its screenshot. `node shot.mjs` retakes all four
with local Chromium; `node playtest.mjs` / `node endtest.mjs` /
`node soaktest.mjs` drive the game in a headless browser to check the states,
the controls and the difficulty.
