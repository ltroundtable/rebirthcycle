// Small screen effects (v0.12.0): floating fight numbers, hit flashes, lunges and level-up glows.
// All of them are skipped when the device asks for reduced motion.

import type { FightFx } from '../game/summary';
import { h } from './dom';

export function reduceMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Restarts a one-shot CSS animation class on an element. */
export function replayClass(el: Element, cls: string): void {
  if (reduceMotion()) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth; // forces a reflow so the animation starts again
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

/** An empty layer that floating numbers rise from. Place it over a fighter (see .fx-layer in style.css). */
export function fxLayer(extraClass = ''): HTMLElement {
  return h('div', { class: `fx-layer ${extraClass}`.trim(), 'aria-hidden': 'true' });
}

const MAX_FLOATS = 4;

function floatText(layer: HTMLElement, text: string, kind: string): void {
  while (layer.childElementCount >= MAX_FLOATS) layer.firstElementChild?.remove();
  const el = h('span', { class: `fx-float fx-${kind}` }, text);
  el.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 28)}px`);
  layer.append(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
  setTimeout(() => el.remove(), 2000); // in case the animation never runs
}

const amount = (n: number) => (n >= 10 ? String(Math.round(n)) : String(Math.round(n * 10) / 10));

/** One side of a fight on screen: where numbers float up, and what flashes or lunges. */
export interface FxFighter {
  layer: HTMLElement;
  art: HTMLElement;
  /** Which side of the screen it stands on (it lunges toward the other side). */
  side: 'left' | 'right';
}

/** Shows the newest few fight effects from a tick over the two fighters. */
export function playFightFx(list: FightFx[], hero: FxFighter, enemy: FxFighter): void {
  if (!list.length || reduceMotion()) return;
  for (const fx of list.slice(-3)) {
    const target = fx.on === 'hero' ? hero : enemy;
    const attacker = fx.on === 'hero' ? enemy : hero;
    const lunge = () => replayClass(attacker.art, `fx-lunge-${attacker.side}`);
    switch (fx.kind) {
      case 'hit':
        floatText(target.layer, `−${amount(fx.amount)}`, fx.on === 'hero' ? 'hurt' : 'dmg');
        replayClass(target.art, 'fx-hit');
        lunge();
        break;
      case 'crit':
        floatText(target.layer, `${amount(fx.amount)}!`, 'crit');
        replayClass(target.art, 'fx-hit');
        lunge();
        break;
      case 'miss':
        floatText(target.layer, 'Miss', 'miss');
        lunge();
        break;
      case 'dodge':
        floatText(target.layer, 'Dodge', 'miss');
        lunge();
        break;
      case 'block':
        floatText(target.layer, `Block −${amount(fx.amount)}`, 'miss');
        lunge();
        break;
      case 'heal':
        floatText(target.layer, `+${amount(fx.amount)}`, 'heal');
        break;
    }
  }
}
