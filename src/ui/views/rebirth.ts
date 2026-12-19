import { sprite } from '../../art/sprites';
import { luck } from '../../game/attributes';
import { GRAVE_SHARE, UPGRADES, type UpgradeId } from '../../game/data/rebirth';
import { itemView } from '../../game/itemInfo';
import { coinsHeld, heirloomChoices, planCost, ranksCost, rememberedAreas, type RebirthPlan } from '../../game/rebirth';
import { upgradeRank } from '../../game/upgrades';
import { h, setText } from '../dom';
import { fmt } from '../format';
import { openModal } from '../modal';
import type { AppContext } from '../types';
import { CLASS_BY_ID, type ClassId } from '../../game/data/classes';
import { classChooser } from './classes';
import { clearExploreJournal } from './explore';

const LOSE = [
  'Skill levels, Exploration too',
  'STR, DEX, CON, INT and WIS levels',
  'The Bank, gold, tools and worn gear (but not your Lucky Coins or heirlooms)',
  'Finds: spots and enemies lock again',
  'The camp’s buildings, crops and herds',
  'Planet upgrades, unspent Starlight and Moonlight, and your class for this life',
];
const KEEP = [
  'Lucky Coins you don’t spend, and the Luck they give',
  'Everything bought in the rebirth shop',
  'Achievements',
  'All mastery: actions, enemies, spells, areas, attributes and Luck. Areas at mastery 25 or more start the next life charted',
  'Class levels and constellation upgrades',
];

const coinWord = (n: number) => `${fmt(n)} Lucky Coin${n === 1 ? '' : 's'}`;

function loseKeepTable(): HTMLElement {
  return h(
    'div',
    { class: 'lose-keep' },
    h('div', { class: 'lose-keep-col lose' }, h('h3', null, 'You lose'), h('ul', null, ...LOSE.map((t) => h('li', null, t)))),
    h('div', { class: 'lose-keep-col keep' }, h('h3', null, 'You keep'), h('ul', null, ...KEEP.map((t) => h('li', null, t)))),
  );
}

/** The Hero page's Rebirth tab (shown once the Cinder Drake has fallen). */
export function rebirthSection(ctx: AppContext): { el: HTMLElement; update: () => void } {
  const { game } = ctx;
  const lifeTitle = h('h2', { class: 'section-title' });
  const lifeLine = h('p', { class: 'muted' });
  const coins = h('p', { class: 'rebirth-coins' });
  const owned = h('ul', { class: 'owned-upgrades' });
  const grave = h('p', { class: 'hint grave-note' });
  let shownKey = '';

  const el = h(
    'div',
    { class: 'rebirth' },
    lifeTitle,
    lifeLine,
    h('div', { class: 'rebirth-coin-row' }, sprite('lucky_coin', 24), coins),
    h('h3', { class: 'rebirth-sub' }, 'Your upgrades'),
    owned,
    grave,
    h('h3', { class: 'rebirth-sub' }, 'When you’re reborn'),
    loseKeepTable(),
    h(
      'button',
      { type: 'button', class: 'btn primary rebirth-go', onClick: () => openRebirthScreen(ctx) },
      'Begin rebirth…',
    ),
    h(
      'p',
      { class: 'hint' },
      'The rebirth shop only opens here. You can try things out freely: nothing is final until you confirm.',
    ),
  );

  function update() {
    const s = game.state;
    const life = s.rebirth.life;
    setText(lifeTitle, `Life ${life}`);
    setText(lifeLine, life === 1 ? 'This is your first life.' : `You have been reborn ${life - 1} time${life === 2 ? '' : 's'}.`);
    setText(coins, `You hold ${coinWord(coinsHeld(s))} · Luck ${luck(s)}`);
    // Rebuild the lists only when they change.
    const key = JSON.stringify([s.rebirth.upgrades, !!s.rebirth.grave]);
    if (key === shownKey) return;
    shownKey = key;
    const rows = UPGRADES.filter((u) => upgradeRank(s, u.id) > 0).map((u) => {
      const rank = upgradeRank(s, u.id);
      return h(
        'li',
        null,
        sprite(u.icon, 24),
        h('span', null, h('strong', null, `${u.name} ${rank}/${u.costs.length}`), ` · ${u.effect(rank)}`),
      );
    });
    owned.replaceChildren(...(rows.length ? rows : [h('li', { class: 'muted' }, 'None yet. The rebirth shop opens when you begin a rebirth.')]));
    grave.hidden = !s.rebirth.grave;
    if (s.rebirth.grave) {
      setText(
        grave,
        `Your Life ${s.rebirth.grave.life} grave is out there: about 1 in 1,000 exploring encounters can turn it up, once this life. It holds ${Math.round(GRAVE_SHARE * 100)}% of what that life left behind.`,
      );
    }
  }
  update();
  return { el, update };
}

/** The rebirth screen: the shop, the heirlooms, then "Be reborn". Nothing is final until confirmed. */
function openRebirthScreen(ctx: AppContext): void {
  const { game } = ctx;
  const s = game.state;
  const buys: Partial<Record<UpgradeId, number>> = {};
  /** One pick per Heirloom rank ('' for nothing). */
  const heirlooms: string[] = [];
  let heroClass: ClassId | null = null;
  const nextLife = s.rebirth.life + 1;
  const held = coinsHeld(s);

  const totals = h('p', { class: 'shop-totals' });
  const rowsEl = h('div', { class: 'shop-list' });
  const choices = heirloomChoices(s);
  const heirloomSelects = h('div', { class: 'heirloom-selects' });
  const heirloomBox = h(
    'div',
    { class: 'heirloom-box' },
    h('span', null, sprite('icon_chest', 24), 'Heirloom: the items to keep'),
    heirloomSelects,
  );
  /** A picker for one heirloom: every Bank stack and worn item. */
  const heirloomSelect = (i: number) => {
    const select = h('select', { class: 'heirloom-select', 'aria-label': `Item to keep (${i + 1})` }) as HTMLSelectElement;
    select.append(
      h('option', { value: '' }, 'Nothing'),
      ...choices.map((c) => {
        const view = itemView(c.key);
        const qty = s.inventory[c.key] ?? 0;
        const label = `${view?.name ?? c.key}${c.worn ? ' (worn)' : qty > 1 ? ` (${fmt(qty)} in Bank)` : ''}`;
        return h('option', { value: c.key }, label);
      }),
    );
    select.value = heirlooms[i] ?? '';
    select.addEventListener('change', () => {
      heirlooms[i] = select.value;
    });
    return select;
  };
  const kept = () => heirlooms.filter((k) => k);
  const remembered = rememberedAreas(s);

  const spent = () => planCost(s, buys);

  function render() {
    const cost = spent();
    setText(totals, `Spending ${coinWord(cost)} of ${fmt(held)} · Luck after rebirth: ${1 + held - cost}`);
    rowsEl.replaceChildren(
      ...UPGRADES.map((u) => {
        const owned = upgradeRank(s, u.id);
        const cart = buys[u.id] ?? 0;
        const rank = owned + cart;
        const top = rank >= u.costs.length;
        const nextCost = top ? 0 : ranksCost(s, u.id, cart + 1) - ranksCost(s, u.id, cart);
        const canBuy = !top && cost + nextCost <= held;
        const pips = h(
          'span',
          { class: 'shop-pips', 'aria-label': `Rank ${rank} of ${u.costs.length}` },
          ...u.costs.map((_, i) => h('span', { class: `pip${i < owned ? ' owned' : i < rank ? ' cart' : ''}` })),
        );
        return h(
          'div',
          { class: `shop-row${cart ? ' in-cart' : ''}` },
          h('div', { class: 'shop-art' }, sprite(u.icon, 32)),
          h(
            'div',
            { class: 'shop-main' },
            h('div', { class: 'shop-top' }, h('span', { class: 'shop-name' }, u.name), pips),
            h('p', { class: 'shop-line' }, rank > 0 ? `Now: ${u.effect(rank)}` : 'Not owned yet'),
            h('p', { class: 'shop-line muted' }, top ? 'Top rank' : `Next: ${u.effect(rank + 1)} · ${coinWord(nextCost)}`),
          ),
          h(
            'div',
            { class: 'shop-buttons' },
            h(
              'button',
              {
                type: 'button',
                class: 'btn small primary',
                disabled: !canBuy,
                onClick: () => {
                  buys[u.id] = cart + 1;
                  render();
                },
              },
              top ? 'Max' : 'Buy',
            ),
            cart
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: 'btn small',
                    onClick: () => {
                      buys[u.id] = cart - 1;
                      render();
                    },
                  },
                  'Undo',
                )
              : null,
          ),
        );
      }),
    );
    const ranks = upgradeRank(s, 'heirloom') + (buys.heirloom ?? 0);
    heirloomBox.hidden = ranks < 1;
    heirlooms.length = Math.min(heirlooms.length, ranks);
    heirloomSelects.replaceChildren(...Array.from({ length: ranks }, (_, i) => heirloomSelect(i)));
  }
  render();

  const closeShop = openModal(
    `Rebirth: start Life ${nextLife}`,
    [
      h('div', { class: 'rebirth-coin-row' }, sprite('lucky_coin', 24), totals),
      h(
        'p',
        { class: 'hint' },
        'Spend Lucky Coins on permanent upgrades, or hold them: every coin you hold is +1 Luck. Coins left over come with you.',
      ),
      rowsEl,
      heirloomBox,
      remembered.length
        ? h('p', { class: 'hint' }, `Remembered: ${remembered.join(', ')} will start Life ${nextLife} charted (area mastery 25 or more).`)
        : null,
      h('h3', { class: 'rebirth-sub' }, `Your class in Life ${nextLife}`),
      h('p', { class: 'hint' }, 'It lasts the whole life. You can also leave it and pick one on the Hero page later. Whatever you pick, you can attune to a constellation you upgraded in an earlier life.'),
      classChooser(s, null, (id) => {
        heroClass = id;
      }),
      h(
        'p',
        { class: 'hint' },
        `Lost on rebirth: skill and attribute levels, the Bank, gold, tools, worn gear, finds, planet upgrades, and everything at camp. Kept: coins, upgrades, achievements, all mastery, class levels and constellations. Your Life ${s.rebirth.life} grave will hold ${Math.round(GRAVE_SHARE * 100)}% of each Bank stack you leave behind.`,
      ),
    ],
    [
      { label: 'Not yet', kind: 'plain' },
      {
        label: 'Be reborn',
        kind: 'primary',
        action: () => {
          confirmRebirth();
          return false;
        },
      },
    ],
    'rebirth-modal',
  );
  // Start at the top (the dialog focuses its last button, which scrolls a long list to the bottom).
  document.querySelector('.rebirth-modal')?.scrollTo(0, 0);

  function confirmRebirth() {
    const plan: RebirthPlan = { buys: { ...buys }, heirlooms: kept(), heroClass };
    const cost = spent();
    const bought = UPGRADES.filter((u) => (buys[u.id] ?? 0) > 0).map((u) => `${u.name} ${upgradeRank(s, u.id) + (buys[u.id] ?? 0)}`);
    openModal(
      `Start Life ${nextLife}?`,
      [
        h('p', null, 'This can’t be undone.'),
        h(
          'ul',
          { class: 'confirm-list' },
          h('li', null, bought.length ? `Buying: ${bought.join(', ')} (${coinWord(cost)})` : 'Buying nothing'),
          h('li', null, `Luck after rebirth: ${1 + held - cost}`),
          kept().length ? h('li', null, `Keeping: ${kept().map((k) => itemView(k)?.name ?? k).join(', ')}`) : null,
          h('li', null, heroClass ? `Class: ${CLASS_BY_ID[heroClass].name}` : 'Class: picked later'),
        ),
      ],
      [
        { label: 'Cancel', kind: 'plain' },
        {
          label: 'Be reborn',
          kind: 'danger',
          action: () => {
            const error = game.rebirth(plan);
            if (error) {
              ctx.toast(error, 'warn');
              return false;
            }
            closeShop();
            clearExploreJournal();
            ctx.navigate('skills');
            openModal(
              `Life ${game.state.rebirth.life} begins`,
              [
                h('div', { class: 'coin-hero' }, sprite('tree_ashwood', 96)),
                h('p', null, 'Your hero starts over at level 1.'),
                h(
                  'p',
                  { class: 'muted' },
                  'Your Lucky Coins, mastery, constellations, achievements and upgrades came with you. Somewhere out there, your past life’s grave waits to be found while exploring.',
                ),
              ],
              [{ label: 'Begin', kind: 'primary' }],
            );
            return undefined;
          },
        },
      ],
    );
  }
}
