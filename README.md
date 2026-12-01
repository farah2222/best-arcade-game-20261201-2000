# VOID SALVAGE

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/farah2222/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/farah2222/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A neon-vector arcade game. You pilot a salvage skiff through an asteroid
field: collect the glowing salvage cores, dodge the rocks, don't get hit.
One rule learned in ten seconds — collect, dodge, survive — and a hundred
rounds to master: combos multiply every core, near-misses during a dash pay
bonus points, waves escalate with streams, spirals and comet storms, and
power-ups (shield, magnet, overdrive) drift in to save a run. Three lives,
instant restarts, synthesized sound, no files but its own.

## How to play

- **WASD / arrow keys** — fly (answers in the same frame)
- **SPACE** — dash: a speed burst with brief invulnerability. Dashing through
  cores collects them; a near-miss past an asteroid during a dash pays bonus
  points
- **P** — pause, **M** — mute, **R** — restart instantly
- Mouse clicks work on the menu buttons

## How to run

No build step, no network, no libraries. Serve the `game/` folder with any
static server and open `index.html` in a desktop browser, for example:

```sh
cd game
python3 -m http.server 8000
```

then open http://localhost:8000/ — or open `game/index.html` directly from
any static host. All sound is synthesized in code (WebAudio); there are no
audio files.

## Built for

[make.fun — Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000) (ref 03swhpzc)
