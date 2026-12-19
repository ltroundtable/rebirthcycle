// The Enchanting page's "Enchant gear" tab (v0.16.0): pick gear you wear or own, then an enchantment.

import { sprite } from '../../art/sprites';
import {
  ENCHANT_TIERS_IN_GAME,
  ENCHANTMENTS,
  enchantName,
  enchantValue,
  type EnchantDef,
} from '../../game/data/enchantments';
import { ITEMS } from '../../game/data/items';
import { essenceId } from '../../game/data/jewelry';
import { enchantedKey, enchantLevel, enchantParts, enchantProblem, enchantTargetKey, enchantXp, type EnchantTarget } from '../../game/enchant';
import { itemView, type ItemView } from '../../game/itemInfo';
import { enchantCost } from '../../game/stars';
import { GEAR_SLOTS } from '../../game/state';
import { h } from '../dom';
import { fmt } from '../format';
import type { AppContext } from '../types';
import { gearLines, ownedKeys } from './bank';

/** The chosen item, kept while the page is rebuilt. */
let picked: EnchantTarget | null = null;

const TIERS = Array.from({ length: ENCHANT_TIERS_IN_GAME }, (_, i) => i + 1);
const same = (a: EnchantTarget | null, b: EnchantTarget) => JSON.stringify(a) === JSON.stringify(b);

export function enchantGearPanel(ctx: AppContext): { el: HTMLElement; render: () => void } {
  const { game } = ctx;
  const el = h('div', { class: 'enchant-gear' });

  function slotButton(target: EnchantTarget, view: ItemView, tag: string, worn: boolean): HTMLElement {
    return h(
      'button',
      {
        type: 'button',
        class: `inv-slot q-border-${view.quality}${same(picked, target) ? ' selected' : ''}${view.enchant ? ' enchanted' : ''}`,
        title: view.name,
        'aria-label': `${view.name}, ${worn ? 'worn' : tag}`,
        onClick: () => {
          picked = target;
          render();
        },
      },
      sprite(view.sprite, 32),
      h('span', { class: worn ? 'worn-tag' : 'inv-count' }, tag),
    );
  }

  function tierRow(target: EnchantTarget, view: ItemView, def: EnchantDef, tier: number): HTMLElement {
    const essence = ITEMS[essenceId(tier)];
    const have = game.state.inventory[essence.id] ?? 0;
    const cost = enchantCost(game.state);
    const locked = game.level('enchanting') < enchantLevel(def, tier);
    const current = enchantedKey(view.key, def.id, tier) === view.key;
    const name = enchantName({ id: def.id, tier });
    const problem = enchantProblem(game.state, target, def.id, tier);
    const parts = enchantParts(game.state, def);
    return h(
      'div',
      { class: 'enchant-tier' },
      h(
        'div',
        { class: 'enchant-info' },
        h('div', null, h('strong', null, name), ` ${def.text(enchantValue({ id: def.id, tier }))}`),
        locked
          ? h('div', { class: 'enchant-cost' }, `Requires Enchanting ${enchantLevel(def, tier)}`)
          : h(
              'div',
              { class: `enchant-cost${have < cost ? ' short' : ''}` },
              sprite(essence.sprite, 16),
              `${cost}× ${essence.name} (${fmt(have)}) · ${fmt(enchantXp(tier))} XP`,
            ),
        // Elemental enchantments (v0.26.0) take magical parts too.
        !locked && parts
          ? h(
              'div',
              { class: `enchant-cost${(game.state.inventory[parts.itemId] ?? 0) < parts.qty ? ' short' : ''}` },
              sprite(ITEMS[parts.itemId].sprite, 16),
              `${parts.qty}× ${def.parts!.itemIds.map((id) => ITEMS[id].name).join(' or ')} (${fmt(def.parts!.itemIds.reduce((sum, id) => sum + (game.state.inventory[id] ?? 0), 0))})`,
            )
          : null,
      ),
      h(
        'button',
        {
          type: 'button',
          class: `btn small${problem ? '' : ' primary'}`,
          disabled: problem !== null,
          'aria-label': `${view.enchant ? 'Replace with' : 'Enchant with'} ${name}`,
          onClick: () => {
            const error = game.enchantGear(target, def.id, tier);
            if (error) {
              ctx.toast(error, 'warn');
              return;
            }
            // Keep the same item picked: a Bank item has a new key now.
            if ('bank' in target) picked = { bank: enchantedKey(view.key, def.id, tier) };
            const plain = itemView(view.key.split('~')[0])?.name ?? view.name;
            ctx.toast(`${plain} now has ${name}.`, 'good');
            render();
          },
        },
        current ? 'On it' : locked ? 'Locked' : view.enchant ? 'Replace' : 'Enchant',
      ),
    );
  }

  function render() {
    const s = game.state;
    const canEnchant = (v: ItemView | null): v is ItemView => !!v?.def.gear && ENCHANTMENTS.some((e) => e.fits(v.def.gear!));
    const worn = GEAR_SLOTS.map((slot) => ({ target: { worn: slot } as EnchantTarget, view: s.equipment[slot] ? itemView(s.equipment[slot]!) : null }));
    const owned = ownedKeys(s.inventory).map((view) => ({ target: { bank: view.key } as EnchantTarget, view }));
    const wornGear = worn.filter((w): w is { target: EnchantTarget; view: ItemView } => canEnchant(w.view));
    const bankGear = owned.filter((o) => canEnchant(o.view));
    const all = [...wornGear, ...bankGear];
    if (!all.some((o) => same(picked, o.target))) picked = all[0]?.target ?? null;

    const key = picked ? enchantTargetKey(s, picked) : null;
    const view = key ? itemView(key) : null;
    el.replaceChildren(
      h(
        'p',
        { class: 'hint' },
        `Spend ${enchantCost(s)} essence to put an enchantment on a weapon, a shield or a piece of armor. Each item holds one, and a new one replaces the old. It happens at once, and your hero can keep doing something else. Essence comes from Extracting. The elemental enchantments (Flame, Tide, Stone, Gale, Radiance and Shadow) also take magical parts from magical enemies, or a Wild Egg for Gale, and add their element to every hit.`,
      ),
      h(
        'div',
        { class: 'essence-row' },
        ...TIERS.map((tier) => {
          const item = ITEMS[essenceId(tier)];
          return h('span', null, sprite(item.sprite, 24), `${item.name}: ${fmt(s.inventory[item.id] ?? 0)}`);
        }),
      ),
      ...(all.length
        ? [
            h(
              'div',
              { class: 'inv-grid' },
              ...wornGear.map((w) => slotButton(w.target, w.view, 'Worn', true)),
              ...bankGear.map((b) => slotButton(b.target, b.view, fmt(s.inventory[b.view.key]), false)),
            ),
          ]
        : [h('p', { class: 'empty' }, 'No weapons, shields or armor to enchant yet. Craft some first.')]),
      ...(picked && view
        ? [
            h(
              'div',
              { class: 'inv-detail' },
              sprite(view.sprite, 48),
              h('div', null, h('h2', { class: `q-text-${view.quality}` }, view.name), ...gearLines(view.key, game, 'worn' in picked ? picked.worn : undefined)),
            ),
            h(
              'div',
              { class: 'enchant-list' },
              ...ENCHANTMENTS.filter((e) => e.fits(view.def.gear!)).map((e) =>
                h('div', { class: 'enchant-card' }, h('h3', null, e.name), ...TIERS.map((tier) => tierRow(picked!, view, e, tier))),
              ),
            ),
          ]
        : []),
    );
  }

  return { el, render };
}
