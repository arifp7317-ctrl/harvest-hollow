# 🌻 Harvest Hollow

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/arifp7317-ctrl/harvest-hollow/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/arifp7317-ctrl/harvest-hollow/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

A complete little farming game for the [make.fun "Make the best farming game" bounty](https://make.fun/bounty/best-farming-game-20261210-0800): one year on your own farm, four seasons, four crops, and a 500-coin goal before Winter ends.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with `node serve.ts` and open http://localhost:8080). No build step, no network requests, no external assets — everything is drawn on canvas in code.

- **Till** the grass with a click, **plant** a seed on tilled soil, **water** it, and **harvest** when it is ripe.
- **WASD / arrow keys** or click — walk the farmer around. **Click a plot** to work it, **Space** to work the plot under your feet.
- **1–4** pick a seed (wheat, carrot, tomato, pumpkin). **E** ends the day — watered crops grow overnight. **P** pauses.
- Buy seeds in the **Seed Shop**, sell the harvest with the **Sell harvest** button, and earn **500 coins** before the year ends.
- Each season lasts 7 days: Spring, Summer, Autumn, Winter. The farm repaints with every season, and a season summary shows your earnings.

## The crops

| Crop | Grows in | Seed | Sells for |
|------|----------|------|-----------|
| Wheat | 2 days | 5 coins | 12 coins |
| Carrot | 3 days | 8 coins | 20 coins |
| Tomato | 4 days | 12 coins | 32 coins |
| Pumpkin | 5 days | 20 coins | 55 coins |

Fast crops pay little, slow crops pay well — plan the season around what is worth the wait.

## Layout

- `game/index.html` — the page; loads the modules below
- `game/src/config.js` — tuning numbers, crops, seasons, palettes, layout
- `game/src/random.js` — seeded random numbers (weather, repeatable scenes)
- `game/src/world.js` — the farm: plots, crops, farmer, inventory, coins, calendar, rules
- `game/src/input.js` — keyboard and mouse, in logical canvas coordinates
- `game/src/render.js` — all canvas drawing: sky, farm, crops, farmer, HUD, shop, screens
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|harvest|season`)
- `game/src/main.js` — boot and the game loop
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the game running in a desktop browser

## Screenshots

1. `1-start.jpg` — the title screen over a fresh Spring farm
2. `2-play.jpg` — Day 3 of Summer: crops at every growth stage, the farmer watering, inventory and day counter in view
3. `3-harvest.jpg` — Day 6 of Autumn: a field of ripe crops, a full basket, 486 coins
4. `4-season.jpg` — the Summer season summary over a lush farm

## License

MIT — see [LICENSE](LICENSE).
