// All drawing: the sky, the rain, the basket, the word slots and every screen
// (title, play, paused, win, game over). The renderer never changes state —
// it paints whatever the game holds, so a staged screenshot is a real frame.
import { BASKET, GROUND_Y, LETTER, ROUND, VIEW } from './config.js';
import { PHASE_OVER, PHASE_PAUSED, PHASE_PLAY, PHASE_TITLE, PHASE_WIN } from './game.js';

export const SCREEN_TITLE = PHASE_TITLE;
export const SCREEN_PLAY = PHASE_PLAY;
export const SCREEN_PAUSED = PHASE_PAUSED;
export const SCREEN_WIN = PHASE_WIN;
export const SCREEN_OVER = PHASE_OVER;

const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";
const INK = '#21344a';
const ACCENT = '#ff8c42';
const GOLD = '#ffc93c';
const GOOD = '#2e9e5b';
const BAD = '#d64545';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#8ec9f0');
  g.addColorStop(0.55, '#cfeaff');
  g.addColorStop(1, '#fdf3d0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(830, 78, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
  ctx.beginPath();
  ctx.arc(830, 78, 58, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 260 + t * 12) % (VIEW.width + 240)) - 120;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 36, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34, cy + 6, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hills and ground.
  ctx.fillStyle = '#8fbf7f';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 46);
  ctx.quadraticCurveTo(240, GROUND_Y - 96, 480, GROUND_Y - 52);
  ctx.quadraticCurveTo(720, GROUND_Y - 12, VIEW.width, GROUND_Y - 58);
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6da85e';
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = '#5d9a50';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,255,255,0.92)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(33,52,74,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function letterTile(ctx, x, y, letter, golden, size = LETTER.size) {
  const half = size / 2;
  ctx.save();
  ctx.translate(x, y + Math.sin(0) * 0);
  ctx.fillStyle = golden ? GOLD : '#ffffff';
  roundRect(ctx, -half, -half, size, size, 10);
  ctx.fill();
  ctx.strokeStyle = golden ? '#b8860b' : '#5b7a99';
  ctx.lineWidth = golden ? 3 : 2;
  ctx.stroke();
  text(ctx, letter, 0, 2, size * 0.62, golden ? '#7a5200' : INK);
  ctx.restore();
}

function wordSlots(ctx, game) {
  const entry = game.currentWord();
  if (!entry) return;
  const word = entry.word;
  const size = 52;
  const gap = 10;
  const total = word.length * size + (word.length - 1) * gap;
  const startX = (VIEW.width - total) / 2;
  const y = 118;
  for (let i = 0; i < word.length; i += 1) {
    const cx = startX + i * (size + gap) + size / 2;
    const filled = i < game.filled;
    const isNext = i === game.filled;
    ctx.fillStyle = filled ? '#c9f2d4' : 'rgba(255,255,255,0.85)';
    roundRect(ctx, cx - size / 2, y - size / 2, size, size, 10);
    ctx.fill();
    ctx.strokeStyle = filled ? GOOD : isNext ? ACCENT : '#5b7a99';
    ctx.lineWidth = isNext ? 4 : 2;
    ctx.stroke();
    if (filled) text(ctx, word[i], cx, y + 2, 34, GOOD);
    else if (isNext) text(ctx, '?', cx, y + 2, 30, ACCENT);
  }
  // The clue under the slots, and the muddle dots beside it.
  text(ctx, `“${entry.clue}”`, VIEW.width / 2, y + 48, 19, '#33475e', 'italic 600');
  for (let i = 0; i < ROUND.muddlesToScatter; i += 1) {
    ctx.beginPath();
    ctx.arc(VIEW.width / 2 - 30 + i * 30, y + 76, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < game.muddles ? BAD : 'rgba(255,255,255,0.7)';
    ctx.fill();
    ctx.strokeStyle = BAD;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  text(ctx, 'muddles', VIEW.width / 2 + 62, y + 76, 13, '#33475e', '600', 'left');
}

function hud(ctx, game) {
  panel(ctx, 14, 12, 250, 52, 'rgba(255,255,255,0.88)');
  text(ctx, `SCORE  ${game.score}`, 28, 30, 21, INK, 'bold', 'left');
  text(ctx, `BEST  ${game.best}`, 28, 52, 13, '#5b7a99', '600', 'left');
  panel(ctx, VIEW.width - 264, 12, 250, 52, 'rgba(255,255,255,0.88)');
  const hearts = '♥'.repeat(Math.max(0, game.lives)) + '♡'.repeat(Math.max(0, ROUND.lives - game.lives));
  text(ctx, hearts, VIEW.width - 250, 30, 20, BAD, 'bold', 'left');
  text(ctx, `WORD ${Math.min(game.wordIndex + 1, ROUND.wordsPerGame)} / ${ROUND.wordsPerGame}`, VIEW.width - 250, 52, 13, '#5b7a99', '600', 'left');
  // Timer bar.
  const frac = Math.max(0, game.timeLeft / ROUND.secondsPerWord);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  roundRect(ctx, 280, 26, VIEW.width - 560, 16, 8);
  ctx.fill();
  ctx.fillStyle = frac > 0.3 ? '#3aa655' : BAD;
  if (frac > 0) {
    roundRect(ctx, 280, 26, (VIEW.width - 560) * frac, 16, 8);
    ctx.fill();
  }
  text(ctx, `${Math.ceil(game.timeLeft)}s`, VIEW.width / 2, 34, 13, INK, 'bold');
  if (game.combo >= 2) {
    text(ctx, `COMBO ×${game.combo}`, VIEW.width / 2, 62, 16, ACCENT);
  }
}

function basket(ctx, game, t) {
  const x = game.basketX;
  const y = BASKET.y;
  const w = BASKET.width;
  const h = BASKET.height;
  ctx.save();
  ctx.translate(x, y);
  // Rim.
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, -w / 2 - 6, -8, w + 12, 14, 7);
  ctx.fill();
  // Body: woven trapezoid.
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(w / 2, 0);
  ctx.lineTo(w / 2 - 12, h - 6);
  ctx.lineTo(-w / 2 + 12, h - 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, (h / 4) * i);
    ctx.lineTo(w / 2 - 6, (h / 4) * i);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-w / 4, 0);
  ctx.lineTo(-w / 4 + 6, h - 6);
  ctx.moveTo(w / 4, 0);
  ctx.lineTo(w / 4 - 6, h - 6);
  ctx.stroke();
  // The next letter the basket is hunting, floating above it.
  const need = game.phase === PHASE_PLAY ? game.neededLetter() : null;
  if (need) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    roundRect(ctx, -16, -46, 32, 32, 8);
    ctx.fill();
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, need, 0, -29, 20, ACCENT);
  }
  ctx.restore();
}

function rainTiles(ctx, game) {
  for (const tile of game.rain.letters) {
    letterTile(ctx, tile.x, tile.y, tile.letter, tile.golden);
  }
}

function popups(ctx, game) {
  for (const p of game.popups) {
    const color = p.kind === 'gold' ? '#b8860b' : p.kind === 'bad' ? BAD : p.kind === 'word' ? GOOD : INK;
    const size = p.kind === 'word' ? 30 : 20;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    text(ctx, p.text, p.x, p.y, size, color);
    ctx.globalAlpha = 1;
  }
}

function messageBanner(ctx, game) {
  if (game.messageTime <= 0 || !game.message) return;
  const w = Math.min(760, 40 + game.message.length * 9);
  panel(ctx, (VIEW.width - w) / 2, 216, w, 40, 'rgba(33,52,74,0.88)');
  text(ctx, game.message, VIEW.width / 2, 237, 16, '#ffffff', '600');
}

function titleScreen(ctx, game) {
  panel(ctx, 130, 84, 700, 432, 'rgba(255,255,255,0.94)');
  text(ctx, 'LETTERFALL', VIEW.width / 2, 132, 58, INK);
  text(ctx, 'Catch the rain. Spell the word.', VIEW.width / 2, 172, 20, ACCENT, '600');
  const rules = [
    'Letters rain from the sky — catch them in your basket.',
    'Catch the NEXT letter of the word, in order, to lock it in.',
    'A wrong letter is a muddle: 3 muddles scatter the word.',
    'Golden letters are worth +50 any time. Finish the word',
    'before its timer runs out. Spell all 5 words to win!',
  ];
  rules.forEach((line, i) => text(ctx, line, VIEW.width / 2, 214 + i * 26, 17, '#33475e', '600'));
  text(ctx, 'MOVE  ← →  or  A / D  —  or steer with the mouse', VIEW.width / 2, 366, 17, INK);
  text(ctx, 'ENTER start   •   P pause   •   M mute   •   R restart', VIEW.width / 2, 394, 15, '#5b7a99', '600');
  text(ctx, '▶  Press ENTER or click to play', VIEW.width / 2, 446, 22, GOOD);
  if (game.best > 0) text(ctx, `Best score: ${game.best}`, VIEW.width / 2, 482, 16, '#5b7a99', '600');
}

function endScreen(ctx, game, won) {
  panel(ctx, 180, 110, 600, 380, 'rgba(255,255,255,0.95)');
  text(ctx, won ? 'YOU SPELLED THEM ALL!' : 'THE RAIN WON THIS TIME', VIEW.width / 2, 160, 34, won ? GOOD : BAD);
  text(ctx, won ? 'Five words, caught letter by letter. Lovely catching!' : 'The words scattered — but the rain will fall again.', VIEW.width / 2, 200, 17, '#33475e', '600');
  text(ctx, `SCORE  ${game.score}`, VIEW.width / 2, 252, 30, INK);
  if (game.score >= game.best && game.score > 0) text(ctx, '★ New best score! ★', VIEW.width / 2, 288, 18, '#b8860b');
  else text(ctx, `Best score: ${game.best}`, VIEW.width / 2, 288, 16, '#5b7a99', '600');
  const spelled = game.spelled.length > 0 ? game.spelled.join('  •  ') : '—';
  text(ctx, 'Words spelled:', VIEW.width / 2, 330, 15, '#5b7a99', '600');
  text(ctx, spelled, VIEW.width / 2, 356, 18, INK, '600');
  text(ctx, `Caught ${game.stats.caught} letters  •  ${game.stats.golden} golden  •  ${game.stats.muddles} muddles`, VIEW.width / 2, 396, 15, '#33475e', '600');
  text(ctx, 'Press R to play again', VIEW.width / 2, 448, 18, GOOD);
}

function pausedScreen(ctx) {
  ctx.fillStyle = 'rgba(33,52,74,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 330, 220, 300, 160, 'rgba(255,255,255,0.96)');
  text(ctx, 'PAUSED', VIEW.width / 2, 268, 36, INK);
  text(ctx, 'P or click to carry on', VIEW.width / 2, 316, 16, '#5b7a99', '600');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  let time = 0;
  return {
    draw(game, screen, best) {
      time += 1 / 60;
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      sky(ctx, time);
      if (screen === SCREEN_TITLE) {
        // A few sample tiles drift behind the title panel.
        letterTile(ctx, 150, 420 + Math.sin(time) * 8, 'L', false);
        letterTile(ctx, 812, 440 + Math.cos(time) * 8, 'F', true);
        letterTile(ctx, 90, 300, 'A', false);
        letterTile(ctx, 880, 300, 'L', false);
        titleScreen(ctx, { ...game, best });
        return;
      }
      if (screen === SCREEN_WIN || screen === SCREEN_OVER) {
        // The end panel stands alone: no HUD, slots or banner behind it.
        basket(ctx, game, time);
        endScreen(ctx, game, screen === SCREEN_WIN);
        return;
      }
      wordSlots(ctx, game);
      rainTiles(ctx, game);
      basket(ctx, game, time);
      hud(ctx, game);
      popups(ctx, game);
      messageBanner(ctx, game);
      if (game.flash > 0) {
        ctx.fillStyle = `rgba(214,69,69,${Math.min(0.25, game.flash)})`;
        ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      }
      if (screen === SCREEN_PAUSED) pausedScreen(ctx);
    },
  };
}
