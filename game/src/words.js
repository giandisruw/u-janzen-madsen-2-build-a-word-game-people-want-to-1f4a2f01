// The word bank: original words with a short clue each. The clue is the only
// hint the player gets, so every clue names the thing plainly without giving
// the word away letter by letter.
export const WORDS = [
  { word: 'ORCHARD', clue: 'Where apple trees grow in rows' },
  { word: 'LANTERN', clue: 'A light you carry into the dark' },
  { word: 'PUZZLE', clue: 'A riddle you solve piece by piece' },
  { word: 'MEADOW', clue: 'A field of grass and wildflowers' },
  { word: 'COMET', clue: 'A star with a tail that visits rarely' },
  { word: 'HARBOR', clue: 'Where ships rest safe from the storm' },
  { word: 'BREEZE', clue: 'A gentle wind on a warm day' },
  { word: 'GARDEN', clue: 'Where seeds become supper' },
  { word: 'RIDDLE', clue: 'A question that hides its own answer' },
  { word: 'VOYAGE', clue: 'A long journey over the sea' },
  { word: 'EMBER', clue: 'A coal still glowing after the fire' },
  { word: 'FROST', clue: "Winter's white paint on the grass" },
  { word: 'GLOW', clue: 'Soft light in the dark' },
  { word: 'TIDE', clue: 'The sea breathing in and out' },
  { word: 'QUILT', clue: 'A blanket stitched from scraps' },
  { word: 'MAPLE', clue: 'The tree that sweetens pancakes' },
  { word: 'PEARL', clue: 'A gem grown inside a shell' },
  { word: 'STORM', clue: 'Thunder, lightning and hard rain' },
  { word: 'BEACON', clue: 'A light that guides ships home' },
  { word: 'CANDLE', clue: 'Wax and a wick, a small flame' },
  { word: 'DESERT', clue: 'Sand as far as your eyes can reach' },
  { word: 'FALCON', clue: 'A hunter bird, swift as an arrow' },
  { word: 'GALLOP', clue: 'A horse at full speed' },
  { word: 'HARVEST', clue: 'Gathering the crops in autumn' },
  { word: 'ISLAND', clue: 'Land ringed all round by sea' },
  { word: 'JUNGLE', clue: 'A forest thick with green' },
  { word: 'KOALA', clue: 'A sleepy climber from far away' },
  { word: 'LAGOON', clue: 'A calm pool beside the sea' },
  { word: 'MAGNET', clue: 'It pulls iron without touching it' },
  { word: 'NECTAR', clue: 'Sweet juice that bees turn to honey' },
  { word: 'OCTAVE', clue: 'Eight notes up the scale' },
  { word: 'PEBBLE', clue: 'A small stone, smooth from the sea' },
  { word: 'QUIVER', clue: 'A case that holds arrows' },
  { word: 'ROCKET', clue: 'It carries dreams into the sky' },
  { word: 'SADDLE', clue: 'A seat for riding a horse' },
  { word: 'TUNNEL', clue: 'A road that dives underground' },
  { word: 'UMBER', clue: 'A deep brown earth painters love' },
  { word: 'VELVET', clue: 'Cloth soft as a kitten’s ear' },
  { word: 'WALNUT', clue: 'A nut with a hard wrinkled shell' },
  { word: 'YONDER', clue: 'Over there, far away' },
];

/** Pick `count` different words, in a shuffled order, from the bank. */
export function dealWords(random, count) {
  const bag = [...WORDS];
  const dealt = [];
  while (dealt.length < count && bag.length > 0) {
    dealt.push(bag.splice(Math.floor(random.next() * bag.length), 1)[0]);
  }
  return dealt;
}
