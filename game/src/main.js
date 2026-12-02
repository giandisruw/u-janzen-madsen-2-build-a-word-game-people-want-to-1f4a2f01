// Boot and the one loop: input is read every frame, the game advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// five screens: title, play, paused, win and game over. A mouse glide steers
// the basket; arrow keys and A/D do the same.
//
// ?seed=N fixes the random pattern. ?shot=cover|play|word|end|over (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGame, PHASE_OVER, PHASE_PAUSED, PHASE_PLAY, PHASE_TITLE, PHASE_WIN } from './game.js';
import { ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_START, applyInput, createInput, phaseForAction } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, playEvent, toggleMute } from './audio.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.best = readBest();

function screenFor(phase) {
  if (phase === PHASE_TITLE) return PHASE_TITLE;
  if (phase === PHASE_PAUSED) return PHASE_PAUSED;
  if (phase === PHASE_WIN) return PHASE_WIN;
  if (phase === PHASE_OVER) return PHASE_OVER;
  return PHASE_PLAY;
}

function runShot(name) {
  status.textContent = 'LETTERFALL — catch the rain, spell the word.';
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (action) => {
    if (action === ACTION_MUTE) {
      toggleMute();
      status.textContent = isMuted() ? 'Muted — press M to unmute' : 'Sound on';
      return;
    }
    if (action === ACTION_RESTART) {
      game.start();
      status.textContent = 'A fresh rain — good luck!';
      return;
    }
    const step = phaseForAction(game, action);
    if (step === 'start') {
      game.start();
      status.textContent = 'Catch the next letter, in order!';
    } else if (step === 'pause') {
      game.pause();
      status.textContent = 'Paused';
    } else if (step === 'resume') {
      game.resume();
      status.textContent = 'Back to the rain!';
    }
  });

  let last = performance.now();
  let shownBest = game.best;
  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    applyInput(game, input);
    const event = game.update(dt);
    game.tickFx(dt);
    if (event) playEvent(event);
    if (game.phase === PHASE_WIN || game.phase === PHASE_OVER) {
      if (game.score > shownBest) {
        shownBest = game.score;
        saveBest(shownBest);
        game.best = shownBest;
      }
    }
    renderer.draw(game, screenFor(game.phase), game.best);
    requestAnimationFrame(frame);
  }
  status.textContent = 'Press ENTER or click to play — catch the letters in order!';
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
