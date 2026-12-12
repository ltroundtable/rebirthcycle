import { sprite } from '../../art/sprites';
import { CATEGORY_NAMES, CATEGORY_ORDER, ITEM_ORDER, ITEMS } from '../../game/data/items';
import { h } from '../dom';
import { fmt } from '../format';
import type { AppContext, View } from '../types';

/** The Bank: everything you own, grouped by category. Unlimited space. */
export function bankView(ctx: AppContext): View {
  const { game } = ctx;
  let selected: string | null = null;
  const detail = h('div', { class: 'bank-detail-slot' });
  const sections = h('div', { class: 'bank-sections' });

  function render() {
    const inv = game.state.inventory;
    const owned = ITEM_ORDER.filter((id) => (inv[id] ?? 0) > 0);
    sections.replaceChildren();
    detail.replaceChildren();
    if (owned.length === 0) {
      sections.append(h('p', { class: 'empty' }, 'Your bank is empty. Go gather something!'));
      return;
    }
    if (!selected || !owned.includes(selected)) selected = owned[0];

    for (const category of CATEGORY_ORDER) {
      const items = owned.filter((id) => ITEMS[id].category === category);
      if (items.length === 0) continue;
      const grid = h('div', { class: 'inv-grid' });
      for (const id of items) {
        const item = ITEMS[id];
        grid.append(
          h(
            'button',
            {
              type: 'button',
              class: `inv-slot${id === selected ? ' selected' : ''}${category === 'special' ? ' special' : ''}`,
              'aria-label': `${item.name}, ${fmt(inv[id])}`,
              onClick: () => {
                selected = id;
                render();
              },
            },
            sprite(item.sprite, 32),
            h('span', { class: 'inv-count' }, fmt(inv[id])),
          ),
        );
      }
      sections.append(h('h2', { class: 'bank-heading' }, CATEGORY_NAMES[category]), grid);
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
          h('p', { class: 'inv-owned' }, `You have ${fmt(inv[selected])}`),
          h('p', null, item.description),
        ),
      ),
    );
  }

  render();

  return {
    el: h('section', { class: 'page' }, h('h1', { class: 'page-title' }, 'Bank'), detail, sections),
    update() {},
    onSummary(summary) {
      if (Object.keys(summary.items).length > 0) render();
    },
  };
}
