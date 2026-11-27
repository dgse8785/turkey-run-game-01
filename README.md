# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/dgse8785/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/dgse8785/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — Not Tonight, Farmer!

This is my entry for the make.fun competition
**turkey-run-game-01**, "Make the best turkey escape game".
The bounty page is here:
https://make.fun/bounty/turkey-run-game-01

## The game

You are Biscuit the turkey, and dinner is at six. In this side-scrolling
runner you sprint 1,500 metres from the sunflower farmyard, through the
big red barn, and across Grandma's kitchen to the Freedom Gate — with
the farmer right behind you the whole way, carving knife in hand.

- **Jump** (Space / W / ↑ / click) over hot ovens, fences and pumpkins
- **Duck & slide** (S / ↓) under flying carving knives — pressing it mid-air
  dives back to the ground, and jumps forgive a press a fraction early
  (jump buffering) or late (coyote time), so near-misses stay fair
- **Sprint** (Shift) to open the gap on the farmer, at the cost of stamina
- Grab **corn** for points and stamina; every hit costs a life and lets
  the farmer close in — lose all 3 lives, or let him catch you, and it is
  "CAUGHT!"; reach 1,500m and it is "YOU ESCAPED!", with a restart either way

The HUD shows score, distance, lives, the farmer-gap meter, stamina and
a Freedom Gate progress ribbon. All art is drawn procedurally on Canvas
and all sound is synthesised with WebAudio — the game is static files
under `game/`, plays offline in desktop Chrome, and makes no network
requests.

## Running it

Play it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

Hand it in (copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the page
- `game/src/config.js` — tuning, zones, palette
- `game/src/world.js` — physics, the chase, spawning, collisions
- `game/src/sprites.js` — procedural art for turkey, farmer and hazards
- `game/src/render.js` — scenery, HUD, title and end screens
- `game/src/audio.js` — WebAudio sound effects
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — deterministic scenes used for the screenshots
- `game/src/main.js` — screen state machine and game loop
- `screenshots/` — real renders of the game (title, mid-run, caught, escaped)

## License

MIT — see the `LICENSE` file.
