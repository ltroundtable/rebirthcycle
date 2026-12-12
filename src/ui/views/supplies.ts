import { foodHeal } from '../../game/combat';
import { ITEM_ORDER, ITEMS } from '../../game/data/items';
import type { Game } from '../../game/game';
import { h, setText } from '../dom';
import { fmt } from '../format';

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Food, "Eat below" and "Heal below": the same settings for fighting and exploring.
 * Call `refresh()` when food is gained or eaten so the counts stay right.
 */
export function suppliesRow(game: Game): { el: HTMLElement; refresh(): void } {
  const foodSelect = h('select', { class: 'food-select', 'aria-label': 'Food to eat' });
  const eatSlider = h('input', { type: 'range', min: '10', max: '90', step: '5', 'aria-label': 'Eat below this HP' });
  const eatLabel = h('span', { class: 'eat-label' });
  const healSlider = h('input', { type: 'range', min: '10', max: '90', step: '5', 'aria-label': 'Cast the support spell below this HP' });
  const healLabel = h('span', { class: 'eat-label' });

  function refresh() {
    const current = game.state.combatSettings.foodKey;
    const foods = ITEM_ORDER.filter((id) => ITEMS[id].food && ((game.state.inventory[id] ?? 0) > 0 || id === current));
    foodSelect.replaceChildren(
      h('option', { value: '' }, 'No food'),
      ...foods.map((id) =>
        h(
          'option',
          { value: id, selected: id === current },
          `${ITEMS[id].name} ×${fmt(game.state.inventory[id] ?? 0)} (heals ${r1(foodHeal(game.state, id))})`,
        ),
      ),
    );
    foodSelect.value = current ?? '';
  }
  foodSelect.addEventListener('change', () => {
    game.setFood(foodSelect.value || null);
    refresh();
  });

  eatSlider.value = String(Math.round(game.state.combatSettings.eatBelow * 100));
  const showEat = () => setText(eatLabel, `Eat below ${eatSlider.value}% HP`);
  eatSlider.addEventListener('input', () => {
    game.setEatBelow(Number(eatSlider.value) / 100);
    showEat();
  });

  healSlider.value = String(Math.round(game.state.combatSettings.healBelow * 100));
  const showHeal = () => setText(healLabel, `Heal below ${healSlider.value}% HP`);
  healSlider.addEventListener('input', () => {
    game.setHealBelow(Number(healSlider.value) / 100);
    showHeal();
  });

  showEat();
  showHeal();
  refresh();

  const el = h(
    'div',
    { class: 'food-row' },
    h('label', { class: 'food-label' }, 'Food', foodSelect),
    h('label', { class: 'food-label' }, eatLabel, eatSlider),
    h('label', { class: 'food-label' }, healLabel, healSlider),
  );
  return { el, refresh };
}
