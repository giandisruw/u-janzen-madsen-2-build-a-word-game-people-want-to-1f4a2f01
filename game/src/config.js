// LETTERFALL tuning: canvas size, basket, rain, scoring and the round shape.
// One job only — every number the game balances on lives here.
export const VIEW = { width: 960, height: 600 };
export const GROUND_Y = 548;
export const BASKET = { width: 110, height: 46, speed: 460, y: 512 };
export const LETTER = { size: 44, fallBase: 78, fallStep: 14, spawnEvery: 0.85 };
export const ROUND = {
  wordsPerGame: 5,
  lives: 3,
  secondsPerWord: 45,
  muddlesToScatter: 3,
  letterPoints: 10,
  comboBonus: 2,
  wordBonus: 50,
  goldenPoints: 50,
  goldenChance: 0.08,
};
export const BEST_KEY = 'letterfall-best';
export const STORAGE_SEED_KEY = 'letterfall-seed';
