# best-gardening-game-20261201-2200-bot

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Akd170396/best-gardening-game-20261201-2200-bot/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Akd170396/best-gardening-game-20261201-2200-bot/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Kebun Ceria** — an original four-season gardening game. You tend 20 garden beds through spring, summer, autumn and winter: plant six crops (tomato, carrot, corn, strawberry, pumpkin, sunflower), water the soil, and harvest when the crops are ripe. Each crop has a favourite season and grows 1.5× faster in it; winter slows almost everything down. Rain waters every bed for free, weeds sprout on empty beds, and pests nibble growing plants — clear both with the shovel. Earn coins toward each season's target, level up every five harvests, and finish the 40-day year with the fullest basket.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests: the game is plain static files under `game/`. Click a bed with the active tool, or use the keyboard: 1-6 pick a seed, W water, H harvest, C shovel, N end the day, B buy a seed, M mute. `MAKEFUN_OUTPUT_DIR=out node main.ts` hands the game in (copies `game/` and `screenshots/` to the output directory and writes `dossier.json`).

## How to play

- **Plant:** pick a seed in the seed shop (left panel) and click an empty bed. Seeds cost coins; a crop in its favourite season is marked ★.
- **Water:** dry soil grows crops 4× slower — keep the blue moisture bar above the line. Rain does the watering for you.
- **Harvest:** pick crops marked "SIAP PANEN" for coins. Senior gardeners (level 3+) earn +2 coins per harvest.
- **Clean:** weeds and pests block a bed until you clear them with the shovel.
- **Seasons:** a 40-day calendar across the top shows the year. Each season has a coin target; hit it before the season turns.

---

<sub>Entered on [make.fun](https://make.fun/?ref=s3svssng&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
