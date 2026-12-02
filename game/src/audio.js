// Sound, synthesized live with WebAudio — no audio files. A blip for a caught
// letter, a low buzz for a muddle, an arpeggio when a word is spelled, and a
// little fanfare for the win. Mute is sticky for the visit.
import { EVENT_CATCH, EVENT_GOLDEN, EVENT_MUDDLE, EVENT_OVER, EVENT_WIN, EVENT_WORD } from './game.js';

let ctx = null;
let muted = false;
try {
  muted = window.localStorage.getItem('letterfall-muted') === '1';
} catch {
  muted = false;
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', vol = 0.12) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function playEvent(event) {
  if (muted) return;
  if (event === EVENT_CATCH) tone(660, 0, 0.12, 'sine', 0.1);
  else if (event === EVENT_GOLDEN) { tone(880, 0, 0.1, 'triangle', 0.12); tone(1320, 0.08, 0.16, 'triangle', 0.12); }
  else if (event === EVENT_MUDDLE) tone(140, 0, 0.25, 'sawtooth', 0.08);
  else if (event === EVENT_WORD) [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.18, 'triangle', 0.12));
  else if (event === EVENT_WIN) [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.25, 'triangle', 0.13));
  else if (event === EVENT_OVER) [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.22, 'sine', 0.1));
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  try {
    window.localStorage.setItem('letterfall-muted', muted ? '1' : '0');
  } catch {
    // Storage can be off: the mute then lasts this visit only.
  }
  return muted;
}
