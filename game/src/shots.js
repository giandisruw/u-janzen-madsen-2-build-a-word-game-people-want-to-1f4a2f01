// The screenshot scenes behind ?shot=cover|play|word|end. Each one sets a fresh
// game to a fixed, believable state through the real rules (start a game, catch
// letters, fill the word) and then fixes the falling tiles' positions directly,
// so the frame is what a real game looks like at that moment and the same seed
// always gives the same frame. The renderer draws it; nothing here is a picture.
import { LETTER, VIEW } from './config.js';
import { PHASE_OVER, PHASE_PLAY, PHASE_WIN } from './game.js';

function placeTiles(game, specs) {
  game.rain.clear();
  for (const [letter, x, y, golden] of specs) {
    game.rain.letters.push({ letter, x, y, vy: 90, golden: !!golden, wobble: 0, caught: false });
  }
}

const SCENES = {
  /** The title screen over a spring sky, with sample tiles drifting. */
  cover(game) {
    game.toTitle();
    game.best = 128;
    return { screen: 'title', best: 128 };
  },
  /** Mid-word: ORCHARD half spelled, letters raining, basket hunting the R. */
  play(game) {
    game.start();
    game.words[0] = { word: 'ORCHARD', clue: 'Where apple trees grow in rows' };
    game.wordIndex = 0;
    game.filled = 3;
    game.score = 86;
    game.best = 128;
    game.combo = 3;
    game.lives = 3;
    game.timeLeft = 31;
    game.basketX = 480;
    game.message = 'Nice catch! R is next.';
    game.messageTime = 3;
    placeTiles(game, [
      ['R', 480, 300, false],
      ['C', 250, 180, false],
      ['A', 640, 120, false],
      ['O', 120, 240, false],
      ['D', 820, 200, false],
      ['X', 720, 330, false],
      ['H', 140, 100, true],
    ]);
    game.popups = [{ x: 380, y: 290, text: '+14', kind: 'good', life: 1 }];
    return { screen: PHASE_PLAY, best: 128 };
  },
  /** The word just completed: HARVEST spelled, the fanfare popup up. */
  word(game) {
    game.start();
    game.words[0] = { word: 'HARVEST', clue: 'Gathering the crops in autumn' };
    game.wordIndex = 0;
    game.filled = 7;
    game.score = 214;
    game.best = 214;
    game.combo = 7;
    game.lives = 3;
    game.timeLeft = 22;
    game.basketX = 300;
    game.message = '';
    game.messageTime = 0;
    placeTiles(game, [
      ['A', 200, 150, false],
      ['R', 700, 220, false],
      ['S', 860, 140, true],
    ]);
    game.popups = [{ x: VIEW.width / 2, y: 300, text: 'HARVEST! +118', kind: 'word', life: 1 }];
    return { screen: PHASE_PLAY, best: 214 };
  },
  /** The win screen after all five words are spelled. */
  end(game) {
    game.start();
    game.spelled = ['ORCHARD', 'LANTERN', 'MEADOW', 'COMET', 'TIDE'];
    game.wordIndex = 5;
    game.score = 642;
    game.best = 642;
    game.stats = { caught: 31, golden: 3, muddles: 2, words: 5 };
    game.phase = PHASE_WIN;
    return { screen: PHASE_WIN, best: 642 };
  },
  /** The game-over screen, kept for completeness. */
  over(game) {
    game.start();
    game.spelled = ['ORCHARD', 'LANTERN'];
    game.score = 173;
    game.best = 214;
    game.lives = 0;
    game.stats = { caught: 14, golden: 1, muddles: 7, words: 2 };
    game.phase = PHASE_OVER;
    return { screen: PHASE_OVER, best: 214 };
  },
};

/**
 * Set `game` to the named scene (cover, play, word, end or over; any other name
 * is the title) and return the screen to draw and the best score to show.
 */
export function stageShot(name, game) {
  const scene = SCENES[name];
  if (scene) return scene(game);
  game.toTitle();
  return { screen: 'title', best: 0 };
}

export function shotNames() {
  return Object.keys(SCENES);
}

export { LETTER };
