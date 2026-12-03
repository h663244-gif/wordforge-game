// WordForge boot: paint the title screen, install the keyboard, and
// expose a small read-only handle the screenshot driver uses to play
// the game with real mouse and keyboard events.

function bootWordForge() {
  installKeyboard();
  renderAll();
  // Read-only state for automated play-testing: the driver reads the
  // current answer and clicks the matching tiles with real input
  // events; it never calls the game's own functions.
  window.WordForge = {
    state: gameState,
    currentAnswer() {
      const c = currentCompound();
      return c ? c.parts : [];
    },
  };
}

document.addEventListener('DOMContentLoaded', bootWordForge);
