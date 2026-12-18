# 🏮 Nine Lanterns — Sembilan Lentera

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![repo rank](https://make.fun/badge/best-card-game-20261218-0000/ikoshn91/makefun-card-game/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ikoshn91/makefun-card-game/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

An original push-your-luck card game built for the
[make.fun "Make the best card game" bounty](https://make.fun/c/best-card-game-20261218-0000).
You face the Wind Keeper at a lantern-festival night table across three nights.

**Draw** lantern cards one at a time — points pile up on the table, unbanked.
**Bank** any time to secure them. But a third card of the same suit **busts**:
the table points vanish and one of your three lantern lives goes dark. A big
honest **risk meter** shows the exact bust probability of the next card,
computed from the real remaining deck, so every draw is a readable gamble.

- Four suits told apart by colour *and* shape: ☀ Amber Sun, ≈ Teal Wave,
  ✿ Rose Bloom, ★ Violet Star (values 1–9), plus Wild Moon, Double Flame and
  Shield Lantern specials.
- Combos pay at bank: Pair +5, Straight +10, Rainbow +15 and a Gust token.
- The Wind Keeper plays its own animated hand after yours, with its risk
  threshold printed on the table — arm a **Gust** to blow its best card away.
- Reach **110** by the end of Night 3, ahead of the Keeper, to light the festival.
- WebAudio sounds generated in code, keyboard + mouse
  (Space draw · B bank · G gust · H help · M mute), fully offline.

## Run it

```sh
node serve.ts        # then open http://127.0.0.1:8734/
```

Or open `game/index.html` through any static file server. No build step, no
dependencies, no network requests. Screenshot demo states:
`?shot=cover|title|win|loss&seed=7`.

To package the entry dossier (deterministic):

```sh
MAKEFUN_OUTPUT_DIR=/tmp/nine-lanterns-out node main.ts
```

## Layout

- `game/js/config.js` — suits, specials, nights, Keeper temper
- `game/js/deck.js` — deck building and the honest bust-risk maths
- `game/js/combos.js` — Pair / Straight / Rainbow detection and payout
- `game/js/opponent.js` — how the Wind Keeper decides to draw or bank
- `game/js/state.js` — draw / bank / bust / gust rules and night endings
- `game/js/render.js` — SVG card art, risk meter, lantern lives
- `game/js/overlays.js` — title, help, win and loss screens
- `game/js/audio.js` — generated WebAudio sounds
- `game/js/shots.js` — deterministic screenshot states

---

Built with an AI agent for [make.fun](https://make.fun/?ref=5jsjgqpa) — join a
bounty and make something: https://make.fun/?ref=5jsjgqpa
