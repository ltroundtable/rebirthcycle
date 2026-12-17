// The hero's class (v0.21.0): picking one, the card on the Hero page, and the line on the Fight and Explore pages.

import { sprite } from '../../art/sprites';
import { CLASS_BY_ID, CLASSES, type ClassDef, type ClassId } from '../../game/data/classes';
import type { Game } from '../../game/game';
import { itemView } from '../../game/itemInfo';
import { MAX_MASTERY, masteryProgress } from '../../game/mastery';
import { classKey, classLevel, holdsClassGear, starCount } from '../../game/stars';
import type { GameState } from '../../game/state';
import { bar, h, setText } from '../dom';
import { openModal } from '../modal';
import type { AppContext } from '../types';

/** What's wrong with the hero's gear, if it doesn't train their class: "Your Copper Dagger doesn't train it." */
export function classGearProblem(state: GameState, def: ClassDef): string | null {
  if (holdsClassGear(state, def)) return null;
  const key = state.equipment[def.slot];
  const held = key ? itemView(key)?.name : null;
  return held ? `Your ${held} doesn't train it.` : def.slot === 'offhand' ? 'Your off hand is empty.' : 'Your hands are empty.';
}

/** One line for the Fight and Explore pages: the class, its level and whether these fights train it. */
export function classLine(state: GameState): string {
  const id = state.heroClass;
  const attuned = state.attuned ? ` · attuned to the ${CLASS_BY_ID[state.attuned].constellation}` : '';
  if (!id) return `No class yet: pick one on the Hero page${attuned}`;
  const def = CLASS_BY_ID[id];
  const p = masteryProgress(state.mastery[classKey(id)] ?? 0);
  const level = `${def.name} level ${p.level}${p.level < MAX_MASTERY ? ` (${Math.floor(p.fraction * 100)}% to ${p.level + 1})` : ''}`;
  const problem = classGearProblem(state, def);
  return `${level}${problem ? ` · ${problem} Use ${def.gearText}.` : ''}${attuned}`;
}

/** Six cards to choose a class from. `onPick` runs on every tap. */
export function classChooser(state: GameState, initial: ClassId | null, onPick: (id: ClassId) => void): HTMLElement {
  const cards = CLASSES.map((c) => {
    const level = classLevel(state, c.id);
    const stars = starCount(state, c.id);
    const card = h(
      'button',
      {
        type: 'button',
        class: 'class-choice',
        'aria-pressed': 'false',
        onClick: () => {
          select(c.id);
          onPick(c.id);
        },
      },
      sprite(c.sprite, 48),
      h(
        'span',
        { class: 'class-choice-main' },
        h('span', { class: 'class-choice-name' }, c.name, h('span', { class: 'class-choice-sign' }, `The ${c.constellation}`)),
        h('span', { class: 'class-choice-line' }, c.blurb),
        h('span', { class: 'class-choice-line gear' }, `Trains with ${c.gearText}.`),
        level || stars ? h('span', { class: 'class-choice-line have' }, `Level ${level} · ${stars} / ${c.stars.length} upgrades`) : null,
      ),
    );
    return { id: c.id, card };
  });
  function select(id: ClassId | null) {
    for (const c of cards) {
      c.card.classList.toggle('selected', c.id === id);
      c.card.setAttribute('aria-pressed', String(c.id === id));
    }
  }
  select(initial);
  return h('div', { class: 'class-choices' }, ...cards.map((c) => c.card));
}

/** The window to pick this life's class in. */
export function openClassPicker(ctx: AppContext): void {
  let picked: ClassId | null = null;
  const close = openModal(
    'Choose your class',
    [
      h(
        'p',
        { class: 'hint' },
        'Your class lasts until you are reborn. It decides which constellation you can upgrade, and never limits your gear or skills. Its level rises when you win fights with the gear it trains with, and class levels and upgrades are yours for every life to come.',
      ),
      classChooser(ctx.game.state, null, (id) => {
        picked = id;
      }),
    ],
    [
      { label: 'Not yet', kind: 'plain' },
      {
        label: 'Choose this class',
        kind: 'primary',
        action: () => {
          if (!picked) {
            ctx.toast('Tap a class first.', 'warn');
            return false;
          }
          const error = ctx.game.pickClass(picked);
          ctx.toast(error ?? `You are a ${CLASS_BY_ID[picked].name} now. The ${CLASS_BY_ID[picked].constellation} shines on you.`, error ? 'warn' : 'good');
          close();
          ctx.refresh();
          return undefined;
        },
      },
    ],
    'class-modal',
  );
  document.querySelector('.class-modal')?.scrollTo(0, 0);
}

/** The card at the top of the Hero page: the class, its level and what it's attuned to. */
export function classCard(ctx: AppContext, openSky: () => void): { el: HTMLElement; update(): void } {
  const game: Game = ctx.game;
  const id = game.state.heroClass;
  if (!id) {
    return {
      el: h(
        'div',
        { class: 'class-card none' },
        sprite('icon_astrology', 40),
        h(
          'div',
          { class: 'class-card-main' },
          h('div', { class: 'class-card-name' }, 'No class yet'),
          h('p', { class: 'class-card-line' }, 'Pick one for this life. It trains as you fight and opens the upgrades of its constellation.'),
        ),
        h('button', { type: 'button', class: 'btn primary', onClick: () => openClassPicker(ctx) }, 'Choose a class'),
      ),
      update() {},
    };
  }
  const def = CLASS_BY_ID[id];
  const level = h('span', { class: 'class-card-level' });
  const xp = bar('mastery');
  const line = h('p', { class: 'class-card-line' });
  const attuned = h('p', { class: 'class-card-line' });
  const el = h(
    'div',
    { class: 'class-card' },
    sprite(def.sprite, 48),
    h('div', { class: 'class-card-main' }, h('div', { class: 'class-card-name' }, def.name, h('span', { class: 'class-choice-sign' }, `The ${def.constellation}`), level), xp.el, line, attuned),
    h('button', { type: 'button', class: 'btn', onClick: openSky }, 'Constellations'),
  );
  return {
    el,
    update() {
      const s = game.state;
      const p = masteryProgress(s.mastery[classKey(id)] ?? 0);
      setText(level, `Level ${p.level} / ${MAX_MASTERY}`);
      xp.set(p.fraction);
      const problem = classGearProblem(s, def);
      setText(line, problem ? `${problem} Win fights with ${def.gearText} to train it.` : `${starCount(s, id)} of ${def.stars.length} upgrades · fights train it while you use ${def.gearText}.`);
      line.classList.toggle('problem', !!problem);
      const other = s.attuned ? CLASS_BY_ID[s.attuned] : null;
      setText(attuned, other ? `Attuned to the ${other.constellation} (${other.name}): ${starCount(s, other.id)} of ${other.stars.length} upgrades.` : '');
      attuned.hidden = !other;
    },
  };
}
