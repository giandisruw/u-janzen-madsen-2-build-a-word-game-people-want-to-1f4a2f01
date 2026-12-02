[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/giandisruw/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/giandisruw/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# LETTERFALL

A complete, original word game that runs offline in a desktop browser from
its own files — no network, no libraries, no build step.

Letters rain from the sky and you catch them in your basket — but only the
NEXT letter of the word counts. A clue tells you which word to spell, the
word's slots fill in as you catch its letters in order, and a wrong letter is
a muddle: three muddles scatter the word and cost a life. Golden letters are
worth +50 whatever the word needs, and the rain falls faster with every word.
Spell all five words before your three lives run out — and before each word's
timer runs out.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Keyboard and mouse both work:

| Action | Keys / mouse |
|---|---|
| Move the basket | ← → or A / D, or steer with the mouse |
| Start the game | Enter, Space, or click |
| Pause / resume | P or Esc |
| Mute / unmute | M |
| Restart | R |

Catch the letter shown above the basket — that is the next letter the word
needs. Each catch scores 10 points plus a combo bonus for catching letters
in a row without a muddle. Finishing a word pays 50 points plus 2 per second
left on its timer. A golden letter pays 50 points any time you catch it.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` (run with `MAKEFUN_OUTPUT_DIR=out`
  outside the grader)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config.js` (tuning), `words.js` (the word bank and clues), `random.js`
  (seeded random), `rain.js` (falling letters), `game.js` (the rules),
  `render.js` (all drawing), `audio.js` (synthesized sound), `input.js`
  (keyboard and mouse), `shots.js` (staged screenshot scenes), `main.js`
  (the frame loop and wiring)
- `screenshots/` — real renders of the game's own code in a headless browser
- `?shot=cover|play|word|end|over` stages a fixed scene for screenshots

## Sound

All sound is synthesized live with WebAudio — catch blips, muddle buzzes, a
word arpeggio and a win fanfare. No audio files. Press M to mute.

## License

MIT — see `LICENSE`.

---

Built for the make.fun bounty "Build a Word Game People Want to Play".
https://make.fun/?ref=0txwmf1m
