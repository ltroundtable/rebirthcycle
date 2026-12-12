import { sprite } from '../../art/sprites';
import { ITEM_ORDER, ITEMS } from '../../game/data/items';
import { h } from '../dom';
import { fmt } from '../format';
import type { AppContext, View } from '../types';

export function inventoryView(ctx: AppContext): View {
  const { game } = ctx;
  let selected: string | null = null;
  const grid = h('div', { class: 'inv-grid' });
  const detail = h('div', { class: 'inv-detail-slot' });

  function render() {
    const owned = ITEM_ORDER.filter((id) => (game.state.inventory[id] ?? 0) > 0);
    grid.replaceChildren();
    detail.replaceChildren();
    if (owned.length === 0) {
      grid.append(h('p', { class: 'empty' }, 'Your bag is empty. Head to Woodcutting and chop some trees!'));
      return;
    }
    if (!selected || !owned.includes(selected)) selected = owned[0];

    for (const id of owned) {
      const item = ITEMS[id];
      grid.append(
        h(
          'button',
          {
            type: 'button',
            class: `inv-slot${id === selected ? ' selected' : ''}`,
            'aria-label': `${item.name}, ${fmt(game.state.inventory[id])}`,
            onClick: () => {
              selected = id;
              render();
            },
          },
          sprite(item.sprite, 32),
          h('span', { class: 'inv-count' }, fmt(game.state.inventory[id])),
        ),
      );
    }

    const item = ITEMS[selected];
    detail.append(
      h(
        'div',
        { class: 'inv-detail' },
        sprite(item.sprite, 48),
        h(
          'div',
          null,
          h('h2', null, item.name),
          h('p', { class: 'inv-owned' }, `You have ${fmt(game.state.inventory[selected])}`),
          h('p', null, item.description),
        ),
      ),
    );
  }

  render();

  return {
    el: h('section', { class: 'page' }, h('h1', { class: 'page-title' }, 'Inventory'), grid, detail),
    update() {},
    onSummary(summary) {
      if (Object.keys(summary.items).length > 0) render();
    },
  };
}
