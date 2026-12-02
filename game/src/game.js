// LETTERFALL rules: the state machine. No drawing and no DOM here — the
// renderer paints whatever state this holds, and main.js drives the loop.
//
// The twist: letters rain from the sky and you catch them in your basket —
// but only the NEXT letter of the word counts. Catch the right letter and it
// locks into the word; catch a wrong one and it muddles the word. Three
// muddles scatter the word and cost a life. Golden letters are worth points
// whatever the word needs. Spell all five words before your lives run out.
import { BASKET, LETTER, ROUND, VIEW } from './config.js';
import { createRain } from './rain.js';
import { dealWords } from './words.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_PAUSED = 'paused';
export const PHASE_WIN = 'win';
export const PHASE_OVER = 'over';

export const EVENT_CATCH = 'catch';
export const EVENT_GOLDEN = 'golden';
export const EVENT_MUDDLE = 'muddle';
export const EVENT_WORD = 'word';
export const EVENT_SCATTER = 'scatter';
export const EVENT_TIMEOUT = 'timeout';
export const EVENT_WIN = 'win';
export const EVENT_OVER = 'over';

/** A floating score popup the renderer draws, then forgets. */
function popup(x, y, text, kind) {
  return { x, y, text, kind, life: 1.1 };
}

export function createGame(random) {
  const rain = createRain(random);
  const game = {
    phase: PHASE_TITLE,
    random,
    rain,
    basketX: VIEW.width / 2,
    basketTarget: null,
    moveDir: 0,
    words: [],
    wordIndex: 0,
    filled: 0,
    muddles: 0,
    combo: 0,
    lives: ROUND.lives,
    score: 0,
    best: 0,
    timeLeft: ROUND.secondsPerWord,
    popups: [],
    message: '',
    messageTime: 0,
    flash: 0,
    rainSpeed: LETTER.fallBase,
    spelled: [],
    stats: { caught: 0, golden: 0, muddles: 0, words: 0 },
  };

  function currentWord() {
    return game.words[game.wordIndex] ?? null;
  }

  function neededLetter() {
    const entry = currentWord();
    return entry ? entry.word[game.filled] : null;
  }

  function showMessage(text, seconds = 2.2) {
    game.message = text;
    game.messageTime = seconds;
  }

  function startWord() {
    const entry = currentWord();
    if (!entry) return;
    game.filled = 0;
    game.muddles = 0;
    game.combo = 0;
    game.timeLeft = ROUND.secondsPerWord;
    game.rainSpeed = LETTER.fallBase + LETTER.fallStep * game.wordIndex;
    rain.clear();
    showMessage(`Spell it: ${entry.word.length} letters — ${entry.clue}`, 3);
  }

  /** Begin a fresh game: deal five words, reset score and lives. */
  function start() {
    game.words = dealWords(random, ROUND.wordsPerGame);
    game.wordIndex = 0;
    game.lives = ROUND.lives;
    game.score = 0;
    game.combo = 0;
    game.popups = [];
    game.spelled = [];
    game.stats = { caught: 0, golden: 0, muddles: 0, words: 0 };
    game.flash = 0;
    game.phase = PHASE_PLAY;
    startWord();
  }

  function loseLife(reason) {
    game.lives -= 1;
    game.combo = 0;
    if (game.lives <= 0) {
      game.phase = PHASE_OVER;
      return EVENT_OVER;
    }
    return reason;
  }

  /** The caught tile's verdict: golden, the needed letter, or a muddle. */
  function catchTile(tile) {
    rain.remove(tile);
    game.stats.caught += 1;
    const need = neededLetter();
    if (tile.golden) {
      game.score += ROUND.goldenPoints;
      game.stats.golden += 1;
      game.popups.push(popup(tile.x, tile.y, `+${ROUND.goldenPoints} golden!`, 'gold'));
      return EVENT_GOLDEN;
    }
    if (tile.letter === need) {
      game.combo += 1;
      const points = ROUND.letterPoints + (game.combo - 1) * ROUND.comboBonus;
      game.score += points;
      game.filled += 1;
      game.popups.push(popup(tile.x, tile.y, `+${points}`, 'good'));
      if (game.filled >= currentWord().word.length) return completeWord();
      return EVENT_CATCH;
    }
    game.muddles += 1;
    game.stats.muddles += 1;
    game.combo = 0;
    game.flash = 0.35;
    game.popups.push(popup(tile.x, tile.y, 'Muddle!', 'bad'));
    if (game.muddles >= ROUND.muddlesToScatter) {
      game.filled = 0;
      game.muddles = 0;
      showMessage('The word scattered! Catch its letters again.', 2.5);
      return loseLife(EVENT_SCATTER);
    }
    showMessage(`Wrong letter — ${ROUND.muddlesToScatter - game.muddles} muddle(s) left before it scatters.`, 1.6);
    return EVENT_MUDDLE;
  }

  function completeWord() {
    const entry = currentWord();
    const timeBonus = Math.round(game.timeLeft) * 2;
    game.score += ROUND.wordBonus + timeBonus;
    game.stats.words += 1;
    game.spelled.push(entry.word);
    game.popups.push(popup(VIEW.width / 2, 180, `${entry.word}! +${ROUND.wordBonus + timeBonus}`, 'word'));
    game.wordIndex += 1;
    if (game.wordIndex >= game.words.length) {
      game.phase = PHASE_WIN;
      if (game.score > game.best) game.best = game.score;
      return EVENT_WIN;
    }
    startWord();
    return EVENT_WORD;
  }

  /** One fixed step of play: move the basket, rain the letters, catch, tick. */
  function update(dt) {
    if (game.phase !== PHASE_PLAY) return null;
    // Basket: keyboard steers, the mouse sets a target to glide to.
    if (game.basketTarget !== null) {
      const dx = game.basketTarget - game.basketX;
      const step = BASKET.speed * dt;
      game.basketX += Math.abs(dx) <= step ? dx : Math.sign(dx) * step;
      if (Math.abs(dx) <= step) game.basketTarget = null;
    } else if (game.moveDir !== 0) {
      game.basketX += game.moveDir * BASKET.speed * dt;
    }
    game.basketX = Math.max(BASKET.width / 2, Math.min(VIEW.width - BASKET.width / 2, game.basketX));

    const entry = currentWord();
    const wordLetters = entry ? [...new Set(entry.word.split(''))] : [];
    rain.update(dt, neededLetter(), wordLetters, game.rainSpeed, 0.85);

    const caught = rain.caughtBy(game.basketX);
    let event = null;
    if (caught) event = catchTile(caught);
    if (game.phase !== PHASE_PLAY) return event;

    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      showMessage(`Out of time for ${entry.word}!`, 2.5);
      const lost = loseLife(EVENT_TIMEOUT);
      if (game.phase === PHASE_PLAY) {
        game.wordIndex += 1;
        if (game.wordIndex >= game.words.length) {
          game.phase = PHASE_WIN;
          if (game.score > game.best) game.best = game.score;
          return EVENT_WIN;
        }
        startWord();
      }
      return lost;
    }
    return event;
  }

  /** Cosmetic clocks: popups rise and fade, messages and flashes expire. */
  function tickFx(dt) {
    for (const p of game.popups) {
      p.y -= 34 * dt;
      p.life -= dt;
    }
    game.popups = game.popups.filter((p) => p.life > 0);
    if (game.messageTime > 0) game.messageTime -= dt;
    if (game.flash > 0) game.flash -= dt;
  }

  function pause() {
    if (game.phase === PHASE_PLAY) game.phase = PHASE_PAUSED;
  }

  function resume() {
    if (game.phase === PHASE_PAUSED) game.phase = PHASE_PLAY;
  }

  function toTitle() {
    game.phase = PHASE_TITLE;
    rain.clear();
    game.popups = [];
  }

  // Return the live state object itself (not a spread copy): the closures
  // above mutate `game`, so the renderer must read this same object.
  Object.assign(game, {
    currentWord,
    neededLetter,
    start,
    update,
    tickFx,
    pause,
    resume,
    toTitle,
    startWord,
  });
  return game;
}
