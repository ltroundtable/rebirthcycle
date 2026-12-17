// The Towns page (v0.20.0): one town per area, each with its street, its shop and the people worth robbing there.

import { sprite } from '../../art/sprites';
import { GATHERING } from '../../game/data/gathering';
import { ITEMS } from '../../game/data/items';
import { GATHERING_SKILL_IDS, SKILLS } from '../../game/data/skills';
import { TOOL_PRICES, TOOL_SPEED_PER_TIER, toolName, toolSprite, TOWN_BY_ID, TOWNS, type TownDef } from '../../game/data/towns';
import { goldHeld, townClosedText, townOpen } from '../../game/town';
import { h, setText } from '../dom';
import { fmt } from '../format';
import { pageIntro } from '../intro';
import type { AppContext, View } from '../types';
import { gatherCards } from './gathering';

/** The town that's open on the page. Null picks the best one the hero has reached. */
let selectedTownId: string | null = null;

/** Opens a town's tab the next time the page is shown (the Explore page links here). */
export function selectTown(id: string): void {
  selectedTownId = id;
}

function bestTown(ctx: AppContext): TownDef {
  return [...TOWNS].reverse().find((t) => townOpen(ctx.game.state, t)) ?? TOWNS[0];
}

const listText = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

export function townsView(ctx: AppContext): View {
  const { game } = ctx;
  const gold = h('span', null);
  const tabs = h('div', { class: 'tier-tabs' });
  const panel = h('div', { class: 'town-panel' });
  let updaters: (() => void)[] = [];

  /** A shop card: what it is, what it does, and buttons with the price on them. */
  function shopCard(opts: { art: HTMLElement; name: string; about: () => string; offers: { label: string; price: number; buy: () => string | null; bought: string }[]; owned?: () => string | null }) {
    const about = h('div', { class: 'card-meta' });
    const owned = h('div', { class: 'card-meta shop-owned' });
    const buttons = opts.offers.map((o) => {
      const btn = h('button', { type: 'button', class: 'btn small shop-buy' }, o.label ? `${o.label} · ` : '', sprite('gold', 16), fmt(o.price));
      btn.setAttribute('aria-label', `Buy ${o.label ? `${o.label.replace(/\D/g, '')} ` : ''}${opts.name} for ${fmt(o.price)} gold`);
      btn.addEventListener('click', () => {
        const error = o.buy();
        ctx.toast(error ?? o.bought, error ? 'warn' : 'good');
        update();
      });
      return { btn, price: o.price };
    });
    updaters.push(() => {
      setText(about, opts.about());
      const have = opts.owned?.() ?? null;
      setText(owned, have ?? '');
      owned.hidden = have === null;
      for (const b of buttons) {
        b.btn.hidden = have !== null;
        // Too dear for now: the button dims, and tapping it says how much is missing.
        b.btn.classList.toggle('short', goldHeld(game.state) < b.price);
      }
    });
    return h(
      'div',
      { class: 'card shop-card' },
      h('div', { class: 'card-art' }, opts.art),
      h('div', { class: 'card-title' }, opts.name),
      about,
      h('div', { class: 'shop-actions' }, owned, ...buttons.map((b) => b.btn)),
    );
  }

  function renderTabs(current: TownDef) {
    tabs.replaceChildren(
      ...TOWNS.map((t) => {
        const open = townOpen(game.state, t);
        return h(
          'button',
          {
            type: 'button',
            class: `tier-tab${t === current ? ' active' : ''}${open ? '' : ' locked'}`,
            onClick: () => {
              selectedTownId = t.id;
              render();
            },
          },
          sprite(t.art, 18),
          t.name,
          open ? null : h('span', { class: 'tier-tab-level' }, `Level ${t.unlockLevel}`),
        );
      }),
    );
  }

  function render() {
    const town = (selectedTownId ? TOWN_BY_ID[selectedTownId] : undefined) ?? bestTown(ctx);
    const open = townOpen(game.state, town);
    updaters = [];
    renderTabs(town);

    const marks = GATHERING.thieving.nodes.filter((n) => n.mark?.townId === town.id);
    // The hero stands in the street while robbing someone here.
    const hero = h('div', { class: 'camp-thing street-hero', hidden: true }, sprite('hero_walk_a', 48));
    const street = h(
      'div',
      { class: `explore-scene street-scene scene-${town.areaId}${open ? '' : ' far'}` },
      h('div', { class: 'camp-row', 'aria-hidden': 'true', style: `--camp-things: ${town.street.length + 1}` }, ...town.street.map((id) => h('div', { class: 'camp-thing' }, sprite(id, 48))), hero),
    );
    const goodsNames = [`${toolName('woodcutting', town.tier).split(' ')[0]} tools`, ...town.goods.map((g) => ITEMS[g.itemId].name)];
    const about = h('p', { class: 'hint' }, `${town.name} is ${town.what}. ${town.blurb}`);

    if (!open) {
      panel.replaceChildren(
        street,
        about,
        h('p', { class: 'town-closed' }, `${townClosedText(town)} You're level ${game.level('exploration')}. Its shop sells ${listText(goodsNames)}.`),
      );
      return;
    }

    const tier = town.tier;
    const percent = Math.round(tier * TOOL_SPEED_PER_TIER * 100);
    const tools = GATHERING_SKILL_IDS.map((skill) =>
      shopCard({
        art: sprite(toolSprite(skill, tier), 64),
        name: toolName(skill, tier),
        about: () => `${SKILLS[skill].name} ${percent}% faster`,
        owned: () => {
          const have = game.state.tools[skill];
          return have === tier ? 'Yours' : have > tier ? `You have the ${toolName(skill, have)}` : null;
        },
        offers: [{ label: '', price: TOOL_PRICES[tier - 1], buy: () => game.buyTool(skill, tier), bought: `${toolName(skill, tier)} bought: ${SKILLS[skill].name} is ${percent}% faster.` }],
      }),
    );
    const goods = town.goods.map(({ itemId, price }) => {
      const item = ITEMS[itemId];
      const counts = item.category === 'crops' ? [1, 10] : [1];
      return shopCard({
        art: sprite(item.sprite, 64),
        name: item.name,
        about: () => `You have ${fmt(game.state.inventory[itemId] ?? 0)}`,
        offers: counts.map((n) => ({ label: counts.length > 1 ? `${n}×` : '', price: price * n, buy: () => game.buyGoods(town.id, itemId, n), bought: `Bought ${n > 1 ? `${n} ` : ''}${item.name} for ${fmt(price * n)} gold.` })),
      });
    });
    const people = gatherCards(ctx, 'thieving', marks);
    updaters.push(people.update, () => {
      hero.hidden = !(game.state.action?.skill === 'thieving' && marks.some((m) => m.id === game.state.action?.target));
    });

    panel.replaceChildren(
      street,
      about,
      h('h2', { class: 'section-title' }, 'Tools'),
      h('p', { class: 'hint' }, 'A tool works as soon as you buy it, for that whole skill and for spots you find while exploring. A better one replaces it.'),
      h('div', { class: 'card-grid shop-grid' }, ...tools),
      h('h2', { class: 'section-title' }, 'Seeds and gems'),
      h('div', { class: 'card-grid shop-grid' }, ...goods),
      h('h2', { class: 'section-title' }, 'Worth robbing'),
      people.el,
      h(
        'div',
        { class: 'btn-row town-links' },
        h('button', { type: 'button', class: 'btn', onClick: () => ctx.navigate('bank') }, 'Sell from your Bank'),
        h('button', { type: 'button', class: 'btn', onClick: () => ctx.navigate('thieving') }, 'Everyone you can rob'),
      ),
    );
    update();
  }

  function update() {
    setText(gold, fmt(goldHeld(game.state)));
    for (const u of updaters) u();
  }

  render();
  update();
  return {
    el: h(
      'section',
      { class: 'page' },
      h('div', { class: 'town-head' }, h('h1', { class: 'page-title' }, 'Towns'), h('span', { class: 'grow-chip gold-chip', title: 'Gold' }, sprite('gold', 24), gold)),
      pageIntro(
        'towns',
        'Spend gold on tools, seeds and gems, or help yourself to someone else\'s.',
        'Each area has a town, and you reach it at an Exploration level. Gold comes from selling things in your Bank, from enemies who carry money and from stealing. Shopping and selling happen at once and never interrupt your hero. Gold and tools stay behind at rebirth, and Lucky Coins can\'t be bought or sold.',
      ),
      tabs,
      panel,
    ),
    update,
  };
}
