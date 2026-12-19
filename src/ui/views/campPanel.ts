// The Construction page's Camp tab (v0.18.0): the camp, how fast it heals, and a card per building.

import { sprite } from '../../art/sprites';
import { buildingCost, buildingLevel, buildProblem } from '../../game/buildings';
import { restHpPerSecond } from '../../game/camp';
import { heroStats } from '../../game/combat';
import {
  BUILDING_LEVELS,
  BUILDINGS,
  buildingDurationMs,
  buildingSkillLevel,
  buildingSprite,
  buildingXp,
  type BuildingDef,
} from '../../game/data/construction';
import { EXPLORE_AREAS } from '../../game/data/exploration';
import { ITEMS } from '../../game/data/items';
import { bar, h, setText } from '../dom';
import { fmt, fmtCountdown, fmtDuration } from '../format';
import type { AppContext } from '../types';
import { campScene } from './campScene';
import { REGIONS } from '../../game/data/combat';
import { displayProblem, hallShelves, regionSetComplete, regionTrophies, TROPHY_BONUS, TROPHY_SET_BONUS, trophyDisplayed } from '../../game/trophies';

/** Shown above the tabs, where the other tab's hint goes. */
export const CAMP_HINT =
  'Tap a building to start on its next level, and tap it again to stop. It takes planks, bricks and other materials from your Bank, used up when the work is done. Each life starts with a bare camp. Trains Constitution and some Strength.';

export function campPanel(ctx: AppContext): { el: HTMLElement; render: () => void; update: () => void } {
  const { game } = ctx;
  const scene = campScene();
  const healing = h('p', { class: 'camp-healing' });
  const grid = h('div', { class: 'card-grid camp-grid' });
  // The Trophy Hall's shelves (v0.26.0).
  const hall = h('div', { class: 'trophy-hall' });
  const el = h(
    'div',
    { class: 'camp-panel' },
    scene.el,
    healing,
    grid,
    hall,
  );
  let cards: { update: () => void }[] = [];

  function makeCard(def: BuildingDef) {
    const level = buildingLevel(game.state, def.id);
    const next = level + 1;
    const maxed = level >= BUILDING_LEVELS;
    const need = maxed ? 0 : buildingSkillLevel(def, next);
    const locked = !maxed && game.level('construction') < need;
    const inputs = maxed
      ? []
      : buildingCost(game.state, def, next).map((input) => {
          const item = ITEMS[input.itemId];
          const have = h('span', { class: 'have' });
          const row = h('div', { class: 'recipe-input' }, sprite(item.sprite, 16), `${fmt(input.qty)}× ${item.name}`, have);
          return { input, row, have };
        });
    const progress = bar('action');
    const status = level ? `Level ${level} / ${BUILDING_LEVELS}` : 'Not built';

    const card = h(
      'button',
      {
        type: 'button',
        class: `card building${locked && !level ? ' locked' : ''}${level ? ' built' : ''}`,
        title: def.blurb,
        'aria-label': `${def.name}, ${status}${locked ? `, level ${next} requires Construction ${need}` : ''}`,
        onClick: () => {
          const current = game.state.action;
          if (current?.skill === 'construction' && current.target === def.id) {
            game.stopAction();
            return;
          }
          const problem = buildProblem(game.state, def.id) ?? game.startAction('construction', def.id);
          if (problem) ctx.toast(problem, 'warn');
        },
      },
      h('div', { class: 'card-art' }, sprite(buildingSprite(def.id, level), 64)),
      h('div', { class: 'card-title' }, def.name),
      h('div', { class: `card-meta building-level${level ? ' built' : ''}` }, status),
      level ? h('div', { class: 'building-effect now' }, def.effect(def.values[level - 1])) : null,
      maxed
        ? h('div', { class: 'card-meta' }, 'As good as it gets for now')
        : h(
            'div',
            { class: 'building-next' },
            h('div', { class: 'building-effect' }, h('strong', null, `Level ${next}: `), def.effect(def.values[next - 1])),
            locked
              ? h('div', { class: 'card-meta lock' }, `Requires level ${need}`)
              : h('div', { class: 'card-meta' }, `${fmtCountdown(buildingDurationMs(def, next))} · ${fmt(buildingXp(def, next))} XP`),
            h('div', { class: 'recipe-inputs' }, ...inputs.map((i) => i.row)),
          ),
      progress.el,
    );

    function update() {
      for (const { input, row, have } of inputs) {
        const owned = game.state.inventory[input.itemId] ?? 0;
        setText(have, `(${fmt(owned)})`);
        row.classList.toggle('short', owned < input.qty);
      }
      const current = game.currentAction();
      const active = current?.action.skill === 'construction' && current.action.target === def.id;
      card.classList.toggle('active', active);
      progress.set(active ? current.action.progressMs / current.info.durationMs : 0);
    }
    return { card, update };
  }

  function update() {
    const hero = heroStats(game.state);
    const perSecond = restHpPerSecond(hero);
    scene.render(game.state, EXPLORE_AREAS[0]);
    setText(
      healing,
      `At camp your hero heals ${Math.round((perSecond / hero.maxHp) * 100_000) / 1000}% of max HP a second: empty to full in ${fmtDuration(Math.round(hero.maxHp / perSecond) * 1000)}. That counts whenever they aren’t fighting or exploring.`,
    );
    for (const c of cards) c.update();
  }

  /** One shelf per region: its trophies, whether each is up, and a button to put it up. */
  function renderHall() {
    const s = game.state;
    const shelves = hallShelves(s);
    const pct = (n: number) => `${Math.round(n * 100)}%`;
    hall.replaceChildren(
      h('h2', { class: 'section-title' }, 'Trophy Hall'),
      h(
        'p',
        { class: 'hint' },
        shelves
          ? `Each trophy on its shelf gives +${pct(TROPHY_BONUS)} damage and −${pct(TROPHY_BONUS)} damage taken in its own area. With all four of a region's up, that's +${pct(TROPHY_SET_BONUS)} and −${pct(TROPHY_SET_BONUS)} everywhere in the region. Putting one up uses it, and the hall starts over with the camp each life.`
          : 'Build the Trophy Hall to put up elites\' and bosses\' trophies: each one makes you hit harder and take less damage in its area.',
      ),
      ...REGIONS.filter((r) => r.tier <= Math.max(1, shelves)).map((region) => {
        const open = shelves >= region.tier;
        const set = regionSetComplete(s, region.id);
        return h(
          'div',
          { class: `trophy-shelf${set ? ' complete' : ''}` },
          h('h3', { class: 'area-enemies-title' }, region.name, set ? h('span', { class: 'tier-tab-level' }, 'Set complete') : null),
          h(
            'div',
            { class: 'trophy-row' },
            ...regionTrophies(region.id).map((id) => {
              const item = ITEMS[id];
              const up = trophyDisplayed(s, id);
              const have = s.inventory[id] ?? 0;
              const problem = displayProblem(s, id);
              return h(
                'div',
                { class: `trophy-slot${up ? ' up' : ''}` },
                sprite(item.sprite, 32),
                h('div', { class: 'trophy-name' }, item.name),
                up
                  ? h('div', { class: 'card-meta' }, 'On its shelf')
                  : h(
                      'button',
                      {
                        type: 'button',
                        class: `btn small${problem ? '' : ' primary'}`,
                        disabled: !open || have < 1,
                        onClick: () => {
                          const error = game.displayTrophy(id);
                          ctx.toast(error ?? `${item.name} is up on its shelf.`, error ? 'warn' : 'good');
                          renderHall();
                        },
                      },
                      open ? `Put it up (${fmt(have)})` : `Hall level ${region.tier}`,
                    ),
              );
            }),
          ),
        );
      }),
    );
  }

  function render() {
    const made = BUILDINGS.map(makeCard);
    cards = made;
    grid.replaceChildren(...made.map((c) => c.card));
    renderHall();
    update();
  }

  return { el, render, update };
}
