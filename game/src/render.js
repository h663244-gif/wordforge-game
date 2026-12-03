// WordForge rendering: three screens drawn from gameState into the page.
// Every screen keeps its rules, score and next step in large type, so a
// screenshot stays readable when it is shrunk to a small tile.

const KEY_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];

// Rebuild the whole page for the current screen.
function renderAll() {
  const app = document.getElementById('app');
  if (gameState.screen === 'title') app.innerHTML = titleScreenHtml();
  else if (gameState.screen === 'play') app.innerHTML = playScreenHtml();
  else app.innerHTML = endScreenHtml();
  bindScreenButtons();
  renderTimer();
}

// --- Title / how-to-play screen ------------------------------------------

function titleScreenHtml() {
  return `
  <main class="screen title-screen">
    <p class="eyebrow">A WORD GAME WITH A TWIST</p>
    <h1 class="game-title">WORD<span class="forge-flame">FORGE</span></h1>
    <p class="tagline">Two word-parts. One clue. Forge the compound word.</p>
    <section class="howto" aria-label="How to play">
      <h2>HOW TO PLAY</h2>
      <ol>
        <li><strong>Read the clue.</strong> It describes one compound word.</li>
        <li><strong>Pick TWO parts</strong> from the tile bank that join into that word.</li>
        <li><strong>Press FORGE.</strong> Right word: points, streaks, glory. Wrong pair: you lose points — and some wrong pairs are real words, just not this clue!</li>
      </ol>
      <p class="twist"><strong>The twist:</strong> every clue hides a real compound word among decoys that are real words too. The clue — not the dictionary — decides.</p>
      <p class="controls"><strong>Controls:</strong> click tiles or press keys 1–9, 0, -, = · Enter = FORGE · Backspace = clear picks · 10 clues · 30 seconds each</p>
    </section>
    <button id="start-button" class="big-button" type="button">▶ &nbsp;START FORGING</button>
    <p class="hint">Keyboard: press Enter to start. Mouse: click START.</p>
  </main>`;
}

// --- Play screen -----------------------------------------------------------

function playScreenHtml() {
  const compound = currentCompound();
  const tiles = gameState.bank
    .map((part, i) => tileHtml(part, i))
    .join('');
  const slots = [0, 1]
    .map((n) => {
      const picked = gameState.picked[n];
      return `<div class="slot${picked === undefined ? ' empty' : ' filled'}">${picked === undefined ? '?' : gameState.bank[picked]}</div>`;
    })
    .join('<div class="slot-plus">+</div>');
  return `
  <main class="screen play-screen">
    <header class="scorebar">
      <div class="score-box"><span class="label">SCORE</span><span id="score-value" class="score-value">${gameState.score}</span></div>
      <div class="score-box"><span class="label">CLUE</span><span class="score-value">${gameState.roundIndex + 1} / ${gameState.rounds.length}</span></div>
      <div class="score-box"><span class="label">STREAK</span><span class="score-value">🔥 ${gameState.streak}</span></div>
      <div class="score-box timer-box"><span class="label">TIME</span><span id="time-value" class="score-value">${Math.ceil(gameState.timeLeft)}s</span></div>
    </header>
    <div class="timer-track"><div id="timer-bar" class="timer-bar"></div></div>
    <section class="clue-panel">
      <p class="eyebrow">FORGE THE WORD THAT MEANS…</p>
      <h2 class="clue-text">${compound.clue}</h2>
    </section>
    <section class="forge-row" aria-label="Your forge">
      ${slots}
      <button id="forge-button" class="forge-button" type="button" ${gameState.picked.length === 2 ? '' : 'disabled'}>FORGE</button>
    </section>
    <p id="feedback-line" class="feedback ${gameState.feedbackKind}">${gameState.feedback}</p>
    <section class="tile-bank" aria-label="Word parts">${tiles}</section>
    <p class="hint">Click two tiles, or press their number keys — then FORGE (Enter).</p>
  </main>`;
}

function tileHtml(part, index) {
  const picked = gameState.picked.includes(index);
  const order = gameState.picked.indexOf(index);
  return `<button class="tile${picked ? ' picked' : ''}" type="button" data-tile="${index}" aria-label="Part ${part}">
    <span class="tile-key">${KEY_LABELS[index]}</span>
    <span class="tile-part">${part}</span>
    ${picked ? `<span class="tile-order">${order + 1}</span>` : ''}
  </button>`;
}

// --- End screen ------------------------------------------------------------

function endScreenHtml() {
  const accuracy =
    gameState.attempts === 0
      ? 0
      : Math.round((gameState.forged / gameState.attempts) * 100);
  const words = gameState.forgedWords
    .map((w) => `<li class="forged-word">${w}</li>`)
    .join('');
  const verdict =
    gameState.forged === gameState.rounds.length
      ? 'PERFECT FORGE — every clue solved!'
      : gameState.forged >= 7
        ? 'MASTER SMITH — fine forging!'
        : gameState.forged >= 4
          ? 'APPRENTICE SMITH — keep practising!'
          : 'THE FORGE IS COLD — try again!';
  return `
  <main class="screen end-screen">
    <p class="eyebrow">ROUND OVER</p>
    <h1 class="end-title">${verdict}</h1>
    <section class="results">
      <div class="result-box"><span class="label">FINAL SCORE</span><span class="result-value">${gameState.score}</span></div>
      <div class="result-box"><span class="label">WORDS FORGED</span><span class="result-value">${gameState.forged} / ${gameState.rounds.length}</span></div>
      <div class="result-box"><span class="label">BEST STREAK</span><span class="result-value">🔥 ${gameState.bestStreak}</span></div>
      <div class="result-box"><span class="label">ACCURACY</span><span class="result-value">${accuracy}%</span></div>
    </section>
    <h2 class="forged-heading">WORDS YOU FORGED</h2>
    <ul class="forged-list">${words || '<li class="forged-word none">None this time — the forge waits.</li>'}</ul>
    <button id="again-button" class="big-button" type="button">↻ &nbsp;FORGE AGAIN</button>
    <p class="hint">Keyboard: press R to play again. Mouse: click FORGE AGAIN.</p>
  </main>`;
}

// --- Small live updates ----------------------------------------------------

function renderTimer() {
  const bar = document.getElementById('timer-bar');
  if (bar) {
    const pct = (gameState.timeLeft / SECONDS_PER_CLUE) * 100;
    bar.style.width = `${pct}%`;
    bar.classList.toggle('low', gameState.timeLeft <= 8);
  }
  const timeValue = document.getElementById('time-value');
  if (timeValue) timeValue.textContent = `${Math.ceil(gameState.timeLeft)}s`;
}

// Wire the buttons of whichever screen is showing.
function bindScreenButtons() {
  const start = document.getElementById('start-button');
  if (start) start.addEventListener('click', () => { startGame(); renderAll(); });
  const again = document.getElementById('again-button');
  if (again) again.addEventListener('click', () => { startGame(); renderAll(); });
  const forge = document.getElementById('forge-button');
  if (forge) forge.addEventListener('click', () => { forgeAttempt(); renderAll(); });
  document.querySelectorAll('[data-tile]').forEach((el) => {
    el.addEventListener('click', () => {
      if (pickTile(Number(el.dataset.tile))) renderAll();
    });
  });
}
