# MUTANT RELAY

![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aldi235/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/aldi235/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)

Entry for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

The word chain where the relay letter **mutates every turn** — you cannot
plan a normal chain, you adapt. Play 8 words (3–7 letters, no repeats)
and reach 60 points in 90 seconds. Each word must start with the mutated
relay letter shown big on screen: TIGER ends in R, but R mutates to S, so
the next word starts with S. Points are letter values, plus a +4 echo
bonus if the relay letter appears again inside your word. A wrong word
costs 5 seconds and the game says exactly why it was rejected. A hint
shows a playable word for −3 points.

## Play locally

```sh
node serve.ts
```

Then open the printed address in desktop Chrome. No install, no network:
the game is plain static files under `game/`.

## Layout

- `game/index.html`, `game/style.css` — screens and look
- `game/src/main.js` — round flow, typing, timer, hints
- `game/src/rules.js` — mutation, scoring, validation
- `game/src/words.js` — the built-in word list
- `game/src/render.js` — chain tiles, HUD, screens
- `game/src/shots.js` — deterministic screenshot states
- `main.ts` — hands `game/` and `screenshots/` in with the dossier
- `shots.json` — the four screenshot states
