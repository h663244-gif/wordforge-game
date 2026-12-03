// WordForge input: mouse clicks are bound in render.js; this file owns
// the keyboard. One handler, three screens, no hidden keys.

const TILE_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];

function handleKeyDown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key;
  if (gameState.screen === 'title') {
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      startGame();
      renderAll();
    }
    return;
  }
  if (gameState.screen === 'end') {
    if (key === 'r' || key === 'R' || key === 'Enter') {
      event.preventDefault();
      startGame();
      renderAll();
    }
    return;
  }
  // Play screen.
  const tileIndex = TILE_KEYS.indexOf(key);
  if (tileIndex >= 0 && tileIndex < gameState.bank.length) {
    event.preventDefault();
    if (pickTile(tileIndex)) renderAll();
    return;
  }
  if (key === 'Enter') {
    event.preventDefault();
    forgeAttempt();
    renderAll();
    return;
  }
  if (key === 'Backspace') {
    event.preventDefault();
    clearPicks();
    gameState.feedback = 'Pick two parts, then press FORGE.';
    gameState.feedbackKind = 'info';
    renderAll();
  }
}

// Install the keyboard handler once, at boot.
function installKeyboard() {
  window.addEventListener('keydown', handleKeyDown);
}
