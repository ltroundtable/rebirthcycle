import { foodHeal } from '../../game/combat';
import { poisonHits, poisonInfo, potionFights, potionInfo } from '../../game/potions';
import { skillPotionActions, skillPotionInfo } from '../../game/skillPotions';
import { SKILL_POTION, type SkillPotionInfo } from '../../game/data/alchemy';
import { ITEM_ORDER, ITEMS } from '../../game/data/items';
import type { Game } from '../../game/game';
import { h, setText } from '../dom';
import { fmt } from '../format';

const r1 = (n: number) => Math.round(n * 10) / 10;

/** "+10% damage" / "−10% damage taken" for a potion, "2 damage a second" for a poison, a skill potion's buffs. */
export function brewEffectText(itemId: string): string {
  const potion = potionInfo(itemId);
  if (potion) return potion.kind === 'might' ? `+${Math.round(potion.power * 100)}% damage` : `−${Math.round(potion.power * 100)}% damage taken`;
  const poison = poisonInfo(itemId);
  if (poison) return `${poison.dps} poison damage a second for ${poison.durationMs / 1000}s after each hit`;
  const skill = skillPotionInfo(itemId);
  if (skill) return skillPotionText(skill);
  return '';
}

/** What a skill potion does at its size (v0.25.0). */
export function skillPotionText(p: SkillPotionInfo): string {
  const find = `+${Math.round(SKILL_POTION.findShare * p.size * 100)}%`;
  if (p.kind === 'angler') return `Fishing: ${find} treasure chance · Cooking: burn chance ${Math.round(SKILL_POTION.burnPoints * p.size * 100)} points lower`;
  if (p.kind === 'forgefire') return `Mining: ${find} gem chance · Smithing: quality as if mastery were ${SKILL_POTION.qualityLevels * p.size} levels higher`;
  return `Foraging: ${find} seed and toxic plant chance · Alchemy: brews made last ${Math.round(SKILL_POTION.brewShare * p.size * 100)}% longer`;
}

/**
 * The skill potion picker (v0.25.0): one for the whole game, shown on the skill pages. A potion is drunk when none is
 * active and the hero works one of its skills.
 */
export function skillPotionRow(game: Game): { el: HTMLElement; refresh(): void; update(): void } {
  const select = h('select', { class: 'food-select', 'aria-label': 'Skill potion' });
  const active = h('p', { class: 'brew-active' });
  function refresh() {
    const s = game.state;
    const current = s.skillPotionKey;
    const ids = ITEM_ORDER.filter((id) => !!skillPotionInfo(id) && ((s.inventory[id] ?? 0) > 0 || id === current));
    select.replaceChildren(
      h('option', { value: '' }, ids.length ? 'No skill potion' : 'No skill potions (Alchemy)'),
      ...ids.map((id) => h('option', { value: id, selected: id === current }, `${ITEMS[id].name} ×${fmt(s.inventory[id] ?? 0)} (${skillPotionActions(s, id)} actions)`)),
    );
    select.value = current ?? '';
  }
  function update() {
    const b = game.state.buffs.skillPotion;
    const info = skillPotionInfo(b?.itemId);
    setText(active, b && info ? `Active: ${ITEMS[b.itemId]?.name}: ${skillPotionText(info)} · ${b.actionsLeft} ${b.actionsLeft === 1 ? 'action' : 'actions'} left` : '');
    active.hidden = !b;
  }
  select.addEventListener('change', () => {
    game.setSkillPotion(select.value || null);
    refresh();
  });
  refresh();
  update();
  const el = h('div', { class: 'food-row skill-potion-row' }, h('label', { class: 'food-label brew-label' }, 'Skill potion', select), active);
  return { el, refresh, update };
}

/**
 * Food, potion, poison, "Eat below" and "Heal below": the same settings for fighting and exploring.
 * Call `refresh()` when supplies are gained or used so the counts stay right, and `update()` every
 * frame for the active potion and coating.
 */
export function suppliesRow(game: Game): { el: HTMLElement; refresh(): void; update(): void } {
  const foodSelect = h('select', { class: 'food-select', 'aria-label': 'Food to eat' });
  const potionSelect = h('select', { class: 'food-select', 'aria-label': 'Combat potion: one to drink before fights, or the Poison' });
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
    // One combat potion slot (v0.25.0): a potion or the Poison.
    brewOptions(potionSelect, 'No combat potion', s.combatSettings.potionKey, (id) => !!potionInfo(id) || !!poisonInfo(id), (id) => (potionInfo(id) ? `${potionFights(s, id)} fights` : `${poisonHits(s, id)} hits`));
  }
  potionSelect.addEventListener('change', () => {
    game.setPotion(potionSelect.value || null);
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
    h('label', { class: 'food-label brew-label' }, 'Combat potion', potionSelect),
    activeLine,
  );
  return { el, refresh, update };
}
