// The rain: letters fall from the sky and the basket catches them. This file
// only knows about falling tiles — what a caught letter means is the game's job.
import { BASKET, GROUND_Y, LETTER, VIEW } from './config.js';

const DECOYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** A falling tile: one letter, its position, speed and whether it is golden. */
export function makeLetter(letter, x, speed, golden = false) {
  return { letter, x, y: -LETTER.size, vy: speed, golden, wobble: 0, caught: false };
}

/**
 * Choose the next letter to rain down. The letter the player needs right now
 * is the most likely to fall, the word's other letters come next, and a random
 * decoy keeps the sky honest. A golden letter sometimes falls instead — it is
 * worth points whatever the word needs.
 */
export function nextRainLetter(random, needed, wordLetters) {
  if (random.chance(0.08)) return { letter: random.pick(wordLetters), golden: true };
  const roll = random.next();
  if (roll < 0.45) return { letter: needed, golden: false };
  if (roll < 0.75) return { letter: random.pick(wordLetters), golden: false };
  return { letter: DECOYS[random.int(0, DECOYS.length - 1)], golden: false };
}

export function createRain(random) {
  return {
    letters: [],
    spawnIn: 0.4,
    /** Drop a tile of `letter` at a random column, at the rain's current speed. */
    spawn(letter, speed, golden) {
      const margin = LETTER.size;
      const x = margin + random.next() * (VIEW.width - margin * 2);
      this.letters.push(makeLetter(letter, x, speed, golden));
    },
    /** Advance every tile; tiles that reach the ground are gone. Returns them. */
    update(dt, needed, wordLetters, speed, spawnEvery) {
      this.spawnIn -= dt;
      if (this.spawnIn <= 0) {
        const pick = nextRainLetter(random, needed, wordLetters);
        this.spawn(pick.letter, speed, pick.golden);
        this.spawnIn = spawnEvery * (0.7 + random.next() * 0.6);
      }
      const landed = [];
      for (const tile of this.letters) {
        tile.y += tile.vy * dt;
        tile.wobble += dt * 3;
        tile.x += Math.sin(tile.wobble) * 12 * dt;
        if (tile.y >= GROUND_Y) landed.push(tile);
      }
      this.letters = this.letters.filter((tile) => tile.y < GROUND_Y);
      return landed;
    },
    /**
     * The first tile touching the basket, if any. A tile counts when its bottom
     * edge reaches the basket's rim and its centre is over the basket.
     */
    caughtBy(basketX) {
      for (const tile of this.letters) {
        const over = Math.abs(tile.x - basketX) < BASKET.width / 2;
        const low = tile.y + LETTER.size / 2 >= BASKET.y - 6 && tile.y < BASKET.y + BASKET.height;
        if (over && low) return tile;
      }
      return null;
    },
    remove(tile) {
      this.letters = this.letters.filter((t) => t !== tile);
    },
    clear() {
      this.letters = [];
      this.spawnIn = 0.4;
    },
  };
}
