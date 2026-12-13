import { foodHeal } from '../../game/combat';
import { poisonHits, poisonInfo, potionFights, potionInfo } from '../../game/potions';
import { ITEM_ORDER, ITEMS } from '../../game/data/items';
import type { Game } from '../../game/game';
import { h, setText } from '../dom';
import { fmt } from '../format';

const r1 = (n: number) => Math.round(n * 10) / 10;

/** "+10% damage" / "−10% damage taken" for a potion, "2 damage a second" for a poison. */
export function brewEffectText(itemId: string): string {
  const potion = potionInfo(itemId);
  if (potion) return potion.kind === 'might' ? `+${Math.round(potion.power * 100)}% damage` : `−${Math.round(potion.power * 100)}% damage taken`;
  const poison = poisonInfo(itemId);
  if (poison) return `${poison.dps} poison damage a second for ${poison.durationMs / 1000}s after each hit`;
  return '';
}

/**
 * Food, potion, poison, "Eat below" and "Heal below": the same settings for fighting and exploring.
 * Call `refresh()` when supplies are gained or used so the counts stay right, and `update()` every
 * frame for the active potion and coating.
 */
export function suppliesRow(game: Game): { el: HTMLElement; refresh(): void; update(): void } {
  const foodSelect = h('select', { class: 'food-select', 'aria-label': 'Food to eat' });
  const potionSelect = h('select', { class: 'food-select', 'aria-label': 'Potion to drink before fights' });
  const poisonSelect = h('select', { class: 'food-select', 'aria-label': 'Poison to coat your weapon with' });
  const activeLine = h('p', { class: 'brew-active' });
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

    // Potions and poisons (Milestone 9): what's in the Bank, plus the one chosen.
    const s = game.state;
    const brewOptions = (select: HTMLSelectElement, none: string, current: string | null, isKind: (id: string) => boolean, lasts: (id: string) => string) => {
      const ids = ITEM_ORDER.filter((id) => isKind(id) && ((s.inventory[id] ?? 0) > 0 || id === current));
      select.replaceChildren(
        h('option', { value: '' }, none),
        ...ids.map((id) => h('option', { value: id, selected: id === current }, `${ITEMS[id].name} ×${fmt(s.inventory[id] ?? 0)} (${brewEffectText(id).split(' for ')[0]}, ${lasts(id)})`)),
      );
      select.value = current ?? '';
    };
    brewOptions(potionSelect, 'No potion', s.combatSettings.potionKey, (id) => !!potionInfo(id), (id) => `${potionFights(s, id)} fights`);
    brewOptions(poisonSelect, 'No poison', s.combatSettings.poisonKey, (id) => !!poisonInfo(id), (id) => `${poisonHits(s, id)} hits`);
  }
  potionSelect.addEventListener('change', () => {
    game.setPotion(potionSelect.value || null);
    refresh();
  });
  poisonSelect.addEventListener('change', () => {
    game.setPoison(poisonSelect.value || null);
    refresh();
  });

  function update() {
    const b = game.state.buffs;
    const parts: string[] = [];
    if (b.potion) parts.push(`${ITEMS[b.potion.itemId]?.name ?? 'Potion'}: ${brewEffectText(b.potion.itemId)}, ${b.potion.fightsLeft} ${b.potion.fightsLeft === 1 ? 'fight' : 'fights'} left`);
    if (b.poison) parts.push(`${ITEMS[b.poison.itemId]?.name ?? 'Poison'} on your weapon: ${b.poison.hitsLeft} ${b.poison.hitsLeft === 1 ? 'hit' : 'hits'} left`);
    setText(activeLine, parts.length ? `Active: ${parts.join(' · ')}` : '');
    activeLine.hidden = !parts.length;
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
  update();

  const el = h(
    'div',
    { class: 'food-row' },
    h('label', { class: 'food-label' }, 'Food', foodSelect),
    h('label', { class: 'food-label' }, eatLabel, eatSlider),
    h('label', { class: 'food-label' }, healLabel, healSlider),
    h('label', { class: 'food-label brew-label' }, 'Potion', potionSelect),
    h('label', { class: 'food-label brew-label' }, 'Poison', poisonSelect),
    activeLine,
  );
  return { el, refresh, update };
}
