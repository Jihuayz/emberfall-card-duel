# Emberfall Card Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Jihuayz/emberfall-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Jihuayz/emberfall-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original card duel that plays offline in a desktop browser from static files — no network, no dependencies. You are the Ember Adept (30 life) duelling Maren, the Tide Warden (34 life), card for card across four suits: Ember strikes and burns, Tide blocks and draws, Grove mends and grows energy, Gale flurries and cycles your hand.

Every round you draw to five cards and spend ember energy (it grows as the duel heats up); playing two cards of the same suit sparks a combo bonus. The Warden telegraphs her intent a turn ahead — a crashing wave, drowned chains that drain your energy, still water that mends her, a tidal slam — so stacking block is a real decision. Title screen, a table with both hands and readable card costs/values, visible life totals and duel score, and victory and defeat screens are all in.

## Play

```sh
node serve.ts            # then open http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome. Click a card (or press 1–5) to play it; Space or the button ends your turn. Add `?seed=42` for a different shuffle.

## Hand in

Requires Node 22+ (standard library only):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # copies game/ + screenshots/, writes dossier.json
```

## License

MIT — see [LICENSE](LICENSE).
