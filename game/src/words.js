// WordForge word data: every compound the game can ask for, and the
// decoy pairs that are real words but never the answer to a clue.
// Each entry: the clue the player reads, and the two parts that forge it.

const COMPOUNDS = [
  { clue: 'A flower that turns to face the sun', parts: ['SUN', 'FLOWER'] },
  { clue: 'A fly that glows in the dark', parts: ['FIRE', 'FLY'] },
  { clue: 'An insect that was once a caterpillar', parts: ['BUTTER', 'FLY'] },
  { clue: 'The wax home where bees store honey', parts: ['HONEY', 'COMB'] },
  { clue: 'A storm that throws down balls of ice', parts: ['HAIL', 'STORM'] },
  { clue: 'A board you stand on to ride the waves', parts: ['SURF', 'BOARD'] },
  { clue: 'A light you carry into the dark', parts: ['FLASH', 'LIGHT'] },
  { clue: 'A sweet cake baked with ginger', parts: ['GINGER', 'BREAD'] },
  { clue: 'The first meal of the day', parts: ['BREAK', 'FAST'] },
  { clue: 'A cake with a sweet cheese topping', parts: ['CHEESE', 'CAKE'] },
  { clue: 'A person who fights fires', parts: ['FIRE', 'MAN'] },
  { clue: 'A board with wheels that you ride standing up', parts: ['SKATE', 'BOARD'] },
  { clue: 'The room where you sleep', parts: ['BED', 'ROOM'] },
  { clue: 'A brush for cleaning your teeth', parts: ['TOOTH', 'BRUSH'] },
  { clue: 'A river that falls over a cliff', parts: ['WATER', 'FALL'] },
  { clue: 'A coloured bow that appears after rain', parts: ['RAIN', 'BOW'] },
  { clue: 'A tiny horse that swims in the sea', parts: ['SEA', 'HORSE'] },
  { clue: 'A little cake baked in a cup', parts: ['CUP', 'CAKE'] },
  { clue: 'The soft light of the moon', parts: ['MOON', 'LIGHT'] },
  { clue: 'The ball kicked in a football match', parts: ['FOOT', 'BALL'] },
  { clue: 'The mark your finger leaves behind', parts: ['FINGER', 'PRINT'] },
  { clue: 'A jolly figure built from packed snow', parts: ['SNOW', 'MAN'] },
  { clue: 'A common fly that lives in houses', parts: ['HOUSE', 'FLY'] },
  { clue: 'Paper that tells the day’s news', parts: ['NEWS', 'PAPER'] },
  { clue: 'A worm that glows in the grass', parts: ['GLOW', 'WORM'] },
  { clue: 'A rich cake full of dried fruit', parts: ['FRUIT', 'CAKE'] },
  { clue: 'A storm that fills the air with sand', parts: ['SAND', 'STORM'] },
  { clue: 'A fish shaped like a star', parts: ['STAR', 'FISH'] },
  { clue: 'A book you write notes in', parts: ['NOTE', 'BOOK'] },
  { clue: 'A tower whose light guides ships home', parts: ['LIGHT', 'HOUSE'] },
];

// Real compound words built from these parts that are NEVER an answer
// here. Picking one earns the "real word, wrong clue" message.
const DECOYS = [
  ['SUN', 'SHINE'],
  ['FIRE', 'WORK'],
  ['SEA', 'SHORE'],
  ['MOON', 'SHINE'],
  ['STAR', 'LIGHT'],
  ['WATER', 'PROOF'],
  ['BED', 'TIME'],
  ['RAIN', 'COAT'],
  ['SNOW', 'FLAKE'],
  ['CUP', 'BOARD'],
  ['FOOT', 'PRINT'],
  ['HAND', 'SHAKE'],
  ['NOTE', 'PAD'],
  ['SAND', 'BOX'],
  ['TOOTH', 'PASTE'],
  ['FIRE', 'PLACE'],
  ['BOOK', 'MARK'],
  ['SEA', 'WEED'],
  ['STAR', 'BOARD'],
  ['MOON', 'WALK'],
];

// Every distinct part, for filling the tile bank.
const ALL_PARTS = (() => {
  const seen = new Set();
  for (const c of COMPOUNDS) for (const p of c.parts) seen.add(p);
  for (const d of DECOYS) for (const p of d) seen.add(p);
  return [...seen].sort();
})();

// True when the two picked parts, in either order, forge a decoy word.
function isDecoyPair(first, second) {
  return DECOYS.some(
    ([a, b]) => (a === first && b === second) || (a === second && b === first),
  );
}

// The answer word for a compound, parts joined in clue order.
function answerWord(compound) {
  return compound.parts.join('');
}
