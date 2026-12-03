// WordForge game state: one machine, three screens (title, play, end),
// ten clues a game, two picked parts per forge attempt.

const CLUES_PER_GAME = 10;
const BANK_SIZE = 12;
const SECONDS_PER_CLUE = 30;
const BASE_POINTS = 100;
const TIME_BONUS_PER_SECOND = 2;
const STREAK_BONUS = 25;
const WRONG_PENALTY = 10;

// The whole state of one game. render.js reads it; input.js changes it
// only through the functions below.
const gameState = {
  screen: 'title', // 'title' | 'play' | 'end'
  rounds: [], // compounds dealt for this game, in order
  roundIndex: 0,
  bank: [], // tile parts on the table for the current clue
  picked: [], // 0-2 picked bank positions
  score: 0,
  streak: 0,
  bestStreak: 0,
  forged: 0, // clues solved
  attempts: 0, // forge attempts made
  forgedWords: [], // answer words solved, in order
  feedback: '', // message line under the tiles
  feedbackKind: '', // '' | 'good' | 'decoy' | 'bad' | 'info'
  lastForged: '', // answer word of the most recent success
  timeLeft: SECONDS_PER_CLUE,
  timerId: 0,
  random: null,
  revealing: false, // true while a forged word is celebrated, input paused
};

// Deal a fresh game: shuffle the compounds, take ten, build the first bank.
function startGame() {
  gameState.random = makeRandom();
  gameState.rounds = shuffled(COMPOUNDS, gameState.random).slice(0, CLUES_PER_GAME);
  gameState.roundIndex = 0;
  gameState.score = 0;
  gameState.streak = 0;
  gameState.bestStreak = 0;
  gameState.forged = 0;
  gameState.attempts = 0;
  gameState.forgedWords = [];
  gameState.lastForged = '';
  dealRound();
  gameState.screen = 'play';
}

// Build the tile bank for the current clue: both answer parts, one part
// that can pair into a decoy when one exists, then random fillers.
function dealRound() {
  const compound = gameState.rounds[gameState.roundIndex];
  const random = gameState.random;
  const bank = new Set(compound.parts);
  const partner = decoyPartner(compound, random);
  if (partner) bank.add(partner);
  const fillers = shuffled(
    ALL_PARTS.filter((p) => !bank.has(p)),
    random,
  );
  for (const part of fillers) {
    if (bank.size >= BANK_SIZE) break;
    bank.add(part);
  }
  gameState.bank = shuffled([...bank], random);
  gameState.picked = [];
  gameState.revealing = false;
  gameState.feedback = 'Pick two parts, then press FORGE.';
  gameState.feedbackKind = 'info';
  gameState.timeLeft = SECONDS_PER_CLUE;
  restartTimer();
}

// A bank part that pairs with one answer part into a decoy word, if any.
function decoyPartner(compound, random) {
  const options = [];
  for (const [a, b] of DECOYS) {
    if (compound.parts.includes(a) && !compound.parts.includes(b)) options.push(b);
    if (compound.parts.includes(b) && !compound.parts.includes(a)) options.push(a);
  }
  if (options.length === 0) return null;
  return options[Math.floor(random() * options.length)];
}

// The compound the player is solving right now.
function currentCompound() {
  return gameState.rounds[gameState.roundIndex];
}

// Toggle a tile in the picked pair. Returns true when the pick changed.
function pickTile(position) {
  if (gameState.screen !== 'play' || gameState.revealing) return false;
  const at = gameState.picked.indexOf(position);
  if (at >= 0) {
    gameState.picked.splice(at, 1);
    gameState.feedback = 'Pick two parts, then press FORGE.';
    gameState.feedbackKind = 'info';
    return true;
  }
  if (gameState.picked.length >= 2) return false;
  gameState.picked.push(position);
  if (gameState.picked.length === 2) {
    gameState.feedback = 'Ready — press FORGE (or Enter).';
    gameState.feedbackKind = 'info';
  }
  return true;
}

// Clear the picked pair.
function clearPicks() {
  gameState.picked = [];
}

// Judge the picked pair: correct forge, decoy word, or no word at all.
function forgeAttempt() {
  if (gameState.screen !== 'play' || gameState.revealing || gameState.picked.length !== 2) return;
  const [first, second] = gameState.picked.map((i) => gameState.bank[i]);
  const compound = currentCompound();
  gameState.attempts += 1;
  const correct =
    (compound.parts[0] === first && compound.parts[1] === second) ||
    (compound.parts[0] === second && compound.parts[1] === first);
  if (correct) {
    const gained =
      BASE_POINTS +
      Math.ceil(gameState.timeLeft) * TIME_BONUS_PER_SECOND +
      gameState.streak * STREAK_BONUS;
    gameState.score += gained;
    gameState.streak += 1;
    gameState.bestStreak = Math.max(gameState.bestStreak, gameState.streak);
    gameState.forged += 1;
    gameState.lastForged = answerWord(compound);
    gameState.forgedWords.push(gameState.lastForged);
    gameState.feedback = `FORGED! ${gameState.lastForged} — +${gained} points.`;
    gameState.feedbackKind = 'good';
    // Celebrate the forged word where the player can read it, then move on.
    gameState.revealing = true;
    stopTimer();
    window.setTimeout(() => {
      gameState.revealing = false;
      if (gameState.screen === 'play') advanceRound();
      renderAll();
    }, 1400);
    return;
  }
  gameState.streak = 0;
  gameState.score = Math.max(0, gameState.score - WRONG_PENALTY);
  if (isDecoyPair(first, second)) {
    gameState.feedback = `${first}${second} is a real word — but not this clue! −${WRONG_PENALTY} points.`;
    gameState.feedbackKind = 'decoy';
  } else {
    gameState.feedback = `${first}${second} forges nothing. Try two other parts. −${WRONG_PENALTY} points.`;
    gameState.feedbackKind = 'bad';
  }
  clearPicks();
}

// Move to the next clue, or to the end screen when the clues run out.
function advanceRound() {
  stopTimer();
  gameState.roundIndex += 1;
  if (gameState.roundIndex >= gameState.rounds.length) {
    gameState.screen = 'end';
    return;
  }
  dealRound();
}

// The clue timer: one tick a tenth of a second, time-out reveals the word.
function restartTimer() {
  stopTimer();
  gameState.timerId = window.setInterval(() => {
    gameState.timeLeft = Math.max(0, gameState.timeLeft - 0.1);
    renderTimer();
    if (gameState.timeLeft <= 0) {
      stopTimer();
      const timedOutRound = gameState.roundIndex;
      gameState.streak = 0;
      gameState.feedback = `Time up! The word was ${answerWord(currentCompound())}.`;
      gameState.feedbackKind = 'bad';
      renderAll();
      window.setTimeout(() => {
        // Only advance if the player has not already moved on.
        if (gameState.screen === 'play' && gameState.roundIndex === timedOutRound) advanceRound();
        renderAll();
      }, 1600);
    }
  }, 100);
}

function stopTimer() {
  if (gameState.timerId) window.clearInterval(gameState.timerId);
  gameState.timerId = 0;
}
