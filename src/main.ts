import './style.css';
import { Game } from './game/game';
import { App } from './ui/app';

const AUTOSAVE_MS = 5000;

const { game, warning } = Game.load(Date.now());
const app = new App(document.getElementById('app')!, game);
app.mount();
if (warning) app.toast(warning, 'warn');

let lastAutosave = Date.now();

function frame() {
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
  if (document.hidden) {
    game.save();
  } else {
    app.handleTick(game.tick(Date.now()));
  }
});
window.addEventListener('pagehide', () => game.save());
