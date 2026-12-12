import { sprite } from '../../art/sprites';
import { foodHeal } from '../../game/combat';
import { ATTRIBUTES } from '../../game/data/attributes';
import { CATEGORY_NAMES, CATEGORY_ORDER, ITEM_ORDER } from '../../game/data/items';
import type { Game } from '../../game/game';
import { foodHealBonus, gearStats, itemView, type ItemView } from '../../game/itemInfo';
import { itemKey, QUALITIES } from '../../game/quality';
import { h, type Child } from '../dom';
import { fmt, fmtSeconds } from '../format';
import type { AppContext, View } from '../types';

/** Stat lines for a piece of gear, shared with the Hero screen. */
/** Stat lines for a piece of gear (and its requirement, if a game is given), shared with the Hero screen. */
export function gearLines(key: string, game?: Game): Child[] {
  const view = itemView(key);
  const stats = gearStats(key);
  if (!view?.def.gear || !stats) return [];
  const lines: Child[] = [];
  if (stats.damage !== null) lines.push(h('p', { class: 'stat-line' }, `Damage ${stats.damage}`));
  if (stats.speedMs !== null) lines.push(h('p', { class: 'stat-line' }, `Attacks every ${fmtSeconds(stats.speedMs)}`));
  if (stats.armor !== null) lines.push(h('p', { class: 'stat-line' }, `Armor ${stats.armor}`));
  if (stats.spellBonus) lines.push(h('p', { class: 'stat-line' }, `Attack spells +${Math.round(stats.spellBonus * 1000) / 10}% damage`));
  if (stats.magic) lines.push(h('p', { class: 'stat-line muted' }, 'Magic damage: enemy magic resistance applies instead of armor'));
  if (view.def.gear.scales) {
    const both = (view.def.gear.scaleAttrs?.length ?? 1) > 1;
    lines.push(h('p', { class: 'stat-line muted' }, `Damage grows with ${view.def.gear.scales}, and its hits train ${both ? 'both' : 'it'}`));
  }
  const req = view.def.gear.requires;
  if (req && req.level > 1) {
    const name = ATTRIBUTES.find((a) => a.id === req.attribute)?.name ?? req.attribute;
    const met = game ? game.meetsRequirement(key) : true;
    lines.push(h('p', { class: `stat-line ${met ? 'muted' : 'unmet'}` }, `Requires ${name} ${req.level}`));
  }
  return lines;
}

/** Every inventory key you own, in display order (each quality is its own stack). */
function ownedKeys(inventory: Record<string, number>): ItemView[] {
  const out: ItemView[] = [];
  for (const baseId of ITEM_ORDER) {
    for (const q of QUALITIES) {
      const key = itemKey(baseId, q);
      if ((inventory[key] ?? 0) > 0) {
        const view = itemView(key);
        if (view) out.push(view);
      }
    }
  }
  return out;
}

/** The Bank: everything you own, grouped by category. Unlimited space. */
export function bankView(ctx: AppContext): View {
  const { game } = ctx;
  let selected: string | null = null;
  const detail = h('div', { class: 'bank-detail-slot' });
  const sections = h('div', { class: 'bank-sections' });

  function render() {
    const inv = game.state.inventory;
    const owned = ownedKeys(inv);
    sections.replaceChildren();
    detail.replaceChildren();
    if (owned.length === 0) {
      sections.append(h('p', { class: 'empty' }, 'Your bank is empty. Go gather something!'));
      return;
    }
    if (!selected || !owned.some((v) => v.key === selected)) selected = owned[0].key;

    for (const category of CATEGORY_ORDER) {
      const items = owned.filter((v) => v.def.category === category);
      if (items.length === 0) continue;
      const grid = h('div', { class: 'inv-grid' });
      for (const v of items) {
        grid.append(
          h(
            'button',
            {
              type: 'button',
              class: `inv-slot${v.key === selected ? ' selected' : ''}${category === 'special' ? ' special' : ''}${v.def.gear ? ` q-border-${v.quality}` : ''}`,
              'aria-label': `${v.name}, ${fmt(inv[v.key])}`,
              title: v.name,
              onClick: () => {
                selected = v.key;
                render();
              },
            },
            sprite(v.sprite, 32),
            h('span', { class: 'inv-count' }, fmt(inv[v.key])),
          ),
        );
      }
      sections.append(h('h2', { class: 'bank-heading' }, CATEGORY_NAMES[category]), grid);
    }

    const v = itemView(selected);
    if (!v) return;
    const extra: Child[] = [];
    if (v.def.gear) {
      extra.push(...gearLines(v.key, game));
      const slot = v.def.gear.slot;
      const current = game.state.equipment[slot];
      const currentName = current ? itemView(current)?.name : null;
      extra.push(
        h(
          'div',
          { class: 'btn-row detail-actions' },
          h(
            'button',
            {
              type: 'button',
              class: 'btn primary',
              onClick: () => {
                const error = game.equip(v.key);
                if (error) ctx.toast(error, 'warn');
                else ctx.toast(`Equipped ${v.name}${currentName ? ` (${currentName} went back to the Bank)` : ''}.`, 'good');
                render();
              },
            },
            'Equip',
          ),
        ),
      );
    } else if (v.def.food) {
      extra.push(
        h(
          'p',
          { class: 'stat-line' },
          `Heals ${Math.round(foodHeal(game.state, v.key) * 10) / 10} HP (${v.def.food.heals} base, +${Math.round(foodHealBonus(game.state, v.def) * 1000) / 10}% from Cooking mastery). Choose it as food in the Fight tab.`,
        ),
      );
    }

    detail.append(
      h(
        'div',
        { class: 'inv-detail' },
        sprite(v.sprite, 48),
        h(
          'div',
          null,
          h('h2', { class: v.def.gear ? `q-text-${v.quality}` : '' }, v.name),
          h('p', { class: 'inv-owned' }, `You have ${fmt(inv[v.key])}`),
          h('p', null, v.def.description),
          ...extra,
        ),
      ),
    );
  }

  render();

  return {
    el: h('section', { class: 'page' }, h('h1', { class: 'page-title' }, 'Bank'), detail, sections),
    update() {},
    onSummary(summary) {
      if (Object.keys(summary.items).length > 0 || Object.keys(summary.consumed).length > 0) render();
    },
  };
}
