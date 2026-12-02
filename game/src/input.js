// Keyboard and mouse: arrows / A D steer the basket, the mouse glides it,
// Enter starts, P pauses, M mutes, R restarts. Clicking also starts the game
// from the title and resumes it from pause.
import { BASKET, VIEW } from './config.js';
import { PHASE_PAUSED, PHASE_PLAY, PHASE_TITLE } from './game.js';

export const ACTION_START = 'start';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

export function createInput(canvas, onAction) {
  const keys = new Set();
  const input = {
    /** -1 left, +1 right, 0 still — from whatever keys are held now. */
    moveDir() {
      const left = keys.has('ArrowLeft') || keys.has('a') || keys.has('A');
      const right = keys.has('ArrowRight') || keys.has('d') || keys.has('D');
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
  };

  function canvasX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * VIEW.width;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
      event.preventDefault();
    }
    const key = event.key;
    if (key === 'Enter' || key === ' ') onAction(ACTION_START);
    else if (key === 'p' || key === 'P' || key === 'Escape') onAction(ACTION_PAUSE);
    else if (key === 'm' || key === 'M') onAction(ACTION_MUTE);
    else if (key === 'r' || key === 'R') onAction(ACTION_RESTART);
    else keys.add(key.length === 1 ? key.toLowerCase() : key);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
  });
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('mousemove', (event) => {
    const target = canvasX(event.clientX);
    if (Number.isFinite(target)) input.mouseTarget = target;
  });
  canvas.addEventListener('click', () => onAction(ACTION_START));

  return input;
}

/** Wire the input's direction into the game each frame. */
export function applyInput(game, input) {
  game.moveDir = input.moveDir();
  if (input.mouseTarget !== undefined && game.phase === PHASE_PLAY) {
    game.basketTarget = Math.max(BASKET.width / 2, Math.min(VIEW.width - BASKET.width / 2, input.mouseTarget));
  }
  if (game.phase !== PHASE_PLAY) game.basketTarget = null;
}

export function phaseForAction(game, action) {
  if (action === ACTION_START && game.phase === PHASE_TITLE) return 'start';
  if (action === ACTION_START && game.phase === PHASE_PAUSED) return 'resume';
  if (action === ACTION_PAUSE && game.phase === PHASE_PLAY) return 'pause';
  if (action === ACTION_PAUSE && game.phase === PHASE_PAUSED) return 'resume';
  return null;
}
