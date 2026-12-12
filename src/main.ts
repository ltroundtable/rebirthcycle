import './style.css';
import { Game } from './game/game';
import { App } from './ui/app';
import { applyTheme, currentThemeId } from './ui/theme';
import { showUpdateNeeded } from './ui/updateNeeded';

const AUTOSAVE_MS = 5000;

applyTheme(currentThemeId());

const root = document.getElementById('app')!;
const { game, warning, newerVersion } = Game.load(Date.now());

if (newerVersion) {
  // This page is older than the save on this device: don't run, don't save.
  showUpdateNeeded(root);
} else {
  start();
}

function start() {
  const app = new App(root, game);
  app.mount();
  if (warning) app.toast(warning, 'warn');

  let running = true;
  // If a newer version of the game saves while this page is open, stop and ask for a refresh.
  game.onLocked = () => {
    running = false;
    showUpdateNeeded(root);
  };

  let lastAutosave = Date.now();

  function frame() {
    if (!running) return;
    const now = Date.now();
    app.handleTick(game.tick(now));
    app.frame(now);
    if (now - lastAutosave >= AUTOSAVE_MS) {
      game.save(now);
      lastAutosave = now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Phones pause pages in the background: save on the way out, catch up on the way back.
  document.addEventListener('visibilitychange', () => {
    if (!running) return;
    if (document.hidden) {
      game.save();
    } else {
      app.handleTick(game.tick(Date.now()));
    }
  });
  window.addEventListener('pagehide', () => {
    if (running) game.save();
  });
}
