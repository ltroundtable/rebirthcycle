// The Farming and Husbandry pages (v0.19.0): the Garden's plots and the Pasture's pens, each with a picker,
// and below them everything that can be grown or raised.

import { sprite } from '../../art/sprites';
import type { SpriteId } from '../../art/spriteData';
import { campBonus } from '../../game/buildings';
import { ATTRIBUTES } from '../../game/data/attributes';
import { BUILDING_BY_ID, buildingSkillLevel, type BuildingId } from '../../game/data/construction';
import {
  ANIMALS_RAISED,
  CROP_BY_ID,
  CROPS,
  GROWING_TRAINS,
  HERD_FULL,
  HERD_START,
  RAISED_BY_ID,
  type AnimalDef,
  type CropDef,
} from '../../game/data/growing';
import { ITEMS } from '../../game/data/items';
import { SKILLS, type GrowingSkillId } from '../../game/data/skills';
import { animalMs, cropMs, penCount, plotCount } from '../../game/growing';
import { DOUBLE_HARVEST_PER_LEVEL, MAX_MASTERY, masteryKey, masteryProgress, masterySpeedMultiplier } from '../../game/mastery';
import { harvestQty, hasPlanet, herdGrowth } from '../../game/stars';
import { offlineCapHours } from '../../game/upgrades';
import { bar, h, setText } from '../dom';
import { fmt, fmtCountdown } from '../format';
import { openModal } from '../modal';
import type { AppContext, View } from '../types';
import { planetHint } from './gathering';
import { skillHeader } from './skillHeader';

const attributeName = (id: string) => ATTRIBUTES.find((a) => a.id === id)?.name ?? id;
const minutes = (ms: number) => `${Math.round(ms / 6000) / 10} min`;

export function growingView(ctx: AppContext, skill: GrowingSkillId): View {
  return skill === 'farming' ? farmingView(ctx) : husbandryView(ctx);
}

/** The parts both pages share: the header, the hint, the building notice and the list at the bottom. */
function page(ctx: AppContext, skill: GrowingSkillId, building: BuildingId, intro: string, middle: HTMLElement[], list: { title: string; cards: { el: HTMLElement; update: () => void }[] }) {
  const { game } = ctx;
  const header = skillHeader(game, skill);
  const { main, minor } = GROWING_TRAINS[skill];
  const storehouse = campBonus(game.state, 'storehouse');
  const hint = [
    intro,
    `Trains ${attributeName(main)} and some ${attributeName(minor)}.`,
    storehouse ? `Your Storehouse gives a ${Math.round(storehouse * 100)}% chance of twice as much.` : null,
    planetHint(ctx, skill),
  ]
    .filter(Boolean)
    .join(' ');

  // Nothing can grow without the building; after that, say what its next level adds.
  const def = BUILDING_BY_ID[building];
  const level = game.state.camp[building];
  const next = level < def.values.length ? level + 1 : null;
  const note = next
    ? h(
        'div',
        { class: `grow-note${level ? '' : ' missing'}` },
        h(
          'span',
          null,
          level
            ? `A level ${next} ${def.name} has ${def.effect(def.values[next - 1]).toLowerCase().replace(/ \(.*\)/, '')} (Construction level ${buildingSkillLevel(def, next)}).`
            : `You need a ${def.name} first. Build one at your camp: Construction level ${buildingSkillLevel(def, 1)}.`,
        ),
        h('button', { type: 'button', class: `btn small${level ? '' : ' primary'}`, onClick: () => ctx.navigate('construction') }, 'Go to Construction'),
      )
    : null;

  const el = h(
    'section',
    { class: 'page' },
    h('button', { type: 'button', class: 'back-link phone-only', onClick: () => ctx.navigate('skills') }, '← All skills'),
    header.el,
    h('p', { class: 'hint' }, hint),
    level ? null : note,
    ...(level ? middle : []),
    level ? note : null,
    h('h2', { class: 'section-title' }, list.title),
    h('div', { class: 'card-grid grow-list' }, ...list.cards.map((c) => c.el)),
  );
  return {
    el,
    update() {
      header.update();
      for (const c of list.cards) c.update();
    },
  };
}

/** A strip of what's in the Bank for this page, e.g. each kind of seed. */
function stockRow(ctx: AppContext, itemIds: string[]) {
  const chips = itemIds.map((id) => {
    const count = h('strong', null);
    const el = h('span', { class: 'grow-chip', title: ITEMS[id].description }, sprite(ITEMS[id].sprite, 24), ITEMS[id].name, count);
    return { id, el, count };
  });
  return {
    el: h('div', { class: 'grow-stock', 'aria-label': 'In your Bank' }, ...chips.map((c) => c.el)),
    update() {
      for (const c of chips) {
        const n = ctx.game.state.inventory[c.id] ?? 0;
        setText(c.count, fmt(n));
        c.el.classList.toggle('none', n === 0);
      }
    },
  };
}

/** A card about a crop or animal: what it takes and gives, and its mastery. It isn't a button. */
function infoCard(
  ctx: AppContext,
  skill: GrowingSkillId,
  def: CropDef | AnimalDef,
  xp: string,
  rows: { itemId: string; text: string }[],
): { el: HTMLElement; update: () => void } {
  const { game } = ctx;
  const unlocked = game.level(skill) >= def.level;
  const meta = h('div', { class: `card-meta${unlocked ? '' : ' lock'}` }, unlocked ? '' : `Requires level ${def.level}`);
  const masteryText = h('span', { class: 'card-mastery-text' });
  const masteryBar = bar('mastery');
  const el = h(
    'div',
    { class: `card grow-info${unlocked ? '' : ' locked'}` },
    h('div', { class: 'card-art' }, sprite(def.sprite, 64)),
    h('div', { class: 'card-title' }, def.name),
    meta,
    ...rows.map((r) => h('div', { class: 'card-yield' }, sprite(ITEMS[r.itemId].sprite, 20), r.text)),
    h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
  );
  let shown = -1;
  return {
    el,
    update() {
      const mastery = masteryProgress(game.state.mastery[masteryKey(skill, def.id)] ?? 0);
      masteryBar.set(mastery.fraction);
      if (mastery.level === shown) return;
      shown = mastery.level;
      setText(masteryText, `Mastery ${mastery.level} / ${MAX_MASTERY}`);
      el.title = `Mastery ${mastery.level}: ${Math.round((1 - masterySpeedMultiplier(mastery.level)) * 1000) / 10}% faster, ${Math.round(mastery.level * DOUBLE_HARVEST_PER_LEVEL * 100)}% chance of a double harvest`;
      if (unlocked) setText(meta, `${minutes('seedId' in def ? cropMs(game.state, def) : animalMs(game.state, def))} · ${xp}`);
    },
  };
}

// ---- Farming ----

function cropOptions(level: number): HTMLElement[] {
  const seeds = [...new Set(CROPS.map((c) => c.seedId))];
  return seeds.map((seedId) => {
    const crops = CROPS.filter((c) => c.seedId === seedId);
    const locked = level < crops[0].level;
    return h(
      'optgroup',
      { label: `${ITEMS[seedId].name}${locked ? ` (level ${crops[0].level})` : ''}` },
      ...crops.map((c) => h('option', { value: c.id, disabled: locked }, c.name)),
    );
  });
}

function farmingView(ctx: AppContext): View {
  const { game } = ctx;
  const level = game.level('farming');
  const seeds = stockRow(ctx, [...new Set(CROPS.map((c) => c.seedId))]);

  const all = h(
    'select',
    { class: 'food-select', 'aria-label': 'Sow every plot' },
    h('option', { value: '' }, 'Pick a crop for every plot…'),
    ...cropOptions(level),
  );
  all.addEventListener('change', () => {
    const error = all.value ? game.sow('all', all.value) : null;
    if (error) ctx.toast(error, 'warn');
    all.value = '';
    update();
  });

  const plots = Array.from({ length: plotCount(game.state) }, (_, i) => {
    const art = h('div', { class: 'card-art' });
    const status = h('div', { class: 'card-meta grow-status' });
    const progress = bar('action');
    const select = h('select', { class: 'food-select', 'aria-label': `Crop for plot ${i + 1}` }, h('option', { value: '' }, 'Leave empty'), ...cropOptions(level));
    select.addEventListener('change', () => {
      const error = game.sow(i, select.value || null);
      if (error) ctx.toast(error, 'warn');
      updatePlot();
    });
    const el = h('div', { class: 'card grow-card' }, h('div', { class: 'card-title' }, `Plot ${i + 1}`), art, select, status, progress.el);

    let shownArt: SpriteId | null = null;
    function updatePlot() {
      const plot = game.state.farm.plots[i];
      const crop = plot.cropId ? CROP_BY_ID[plot.cropId] : undefined;
      const duration = crop ? cropMs(game.state, crop) : 1;
      const grown = crop && plot.growing ? Math.min(1, plot.progressMs / duration) : 0;
      const stage: SpriteId = !crop || !plot.growing ? 'plot_empty' : grown < 0.3 ? 'plot_sown' : grown < 0.65 ? 'plot_sprout' : crop.sprite;
      if (stage !== shownArt) {
        shownArt = stage;
        art.replaceChildren(sprite(stage, 64));
      }
      if (select.value !== (plot.cropId ?? '')) select.value = plot.cropId ?? '';
      setText(status, !crop ? 'Nothing sown' : plot.growing ? `${fmtCountdown(duration - plot.progressMs)} left` : `Waiting for ${ITEMS[crop.seedId].name}`);
      status.classList.toggle('lock', !!crop && !plot.growing);
      el.classList.toggle('active', plot.growing);
      progress.set(grown);
    }
    return { el, update: updatePlot };
  });

  const cards = CROPS.map((c) =>
    infoCard(ctx, 'farming', c, `${fmt(c.xp)} XP`, [
      { itemId: c.seedId, text: `1× ${ITEMS[c.seedId].name}` },
      { itemId: c.itemId, text: `Gives ${harvestQty(game.state)}× ${ITEMS[c.itemId].name}` },
    ]),
  );

  const shell = page(
    ctx,
    'farming',
    'garden',
    `Pick a crop for each plot. It grows by itself while your hero does anything else (up to ${offlineCapHours(game.state)} hours while the game is closed), then harvests and sows itself again as long as you have seeds. Foraging turns up seeds. Vegetables feed your animals and go into meals.`,
    [seeds.el, h('label', { class: 'food-label grow-all' }, 'All plots', all), h('div', { class: 'card-grid grow-grid' }, ...plots.map((p) => p.el))],
    { title: 'Crops', cards },
  );

  function update() {
    shell.update();
    seeds.update();
    for (const p of plots) p.update();
  }
  update();
  return { el: shell.el, update };
}

// ---- Husbandry ----

function husbandryView(ctx: AppContext): View {
  const { game } = ctx;
  const level = game.level('husbandry');
  const feed = stockRow(ctx, ANIMALS_RAISED.map((a) => a.feedId));

  const pens = Array.from({ length: penCount(game.state) }, (_, i) => {
    const field = h('div', { class: 'pen-field', 'aria-hidden': 'true' });
    const herdLine = h('div', { class: 'grow-herd' });
    const trade = h('div', { class: 'card-meta' });
    const status = h('div', { class: 'card-meta grow-status' });
    const progress = bar('action');
    const select = h(
      'select',
      { class: 'food-select', 'aria-label': `Animals for pen ${i + 1}` },
      h('option', { value: '' }, 'Leave empty'),
      ...ANIMALS_RAISED.map((a) => h('option', { value: a.id, disabled: level < a.level }, `${a.name}${level < a.level ? ` (level ${a.level})` : ''}`)),
    );
    const pick = (id: string | null) => {
      const error = game.raise(i, id);
      if (error) ctx.toast(error, 'warn');
      updatePen();
    };
    select.addEventListener('change', () => {
      const pen = game.state.farm.pens[i];
      const old = pen.animalId ? RAISED_BY_ID[pen.animalId] : undefined;
      const id = select.value || null;
      // A grown herd takes hours to raise, so ask before letting it go.
      if (!old || pen.herd <= HERD_START || id === pen.animalId) {
        pick(id);
        return;
      }
      select.value = pen.animalId ?? '';
      openModal(
        `Let your ${pen.herd} ${old.plural} go?`,
        [h('p', null, id ? `The new herd starts with ${HERD_START} ${RAISED_BY_ID[id].plural} and has to grow again.` : 'The pen will be empty. A new herd has to grow again from the start.')],
        [
          { label: `Keep the ${old.plural}`, kind: 'plain' },
          { label: 'Let them go', kind: 'danger', action: () => pick(id) },
        ],
      );
    });
    const el = h('div', { class: 'card grow-card pen-card' }, h('div', { class: 'card-title' }, `Pen ${i + 1}`), field, select, herdLine, trade, status, progress.el);

    let shownHerd = '';
    function updatePen() {
      const pen = game.state.farm.pens[i];
      const animal = pen.animalId ? RAISED_BY_ID[pen.animalId] : undefined;
      const key = `${pen.animalId}:${pen.herd}`;
      if (key !== shownHerd) {
        shownHerd = key;
        field.replaceChildren(...(animal ? Array.from({ length: pen.herd }, () => sprite(animal.sprite, 32)) : []));
      }
      if (select.value !== (pen.animalId ?? '')) select.value = pen.animalId ?? '';
      const duration = animal ? animalMs(game.state, animal) : 1;
      setText(herdLine, animal ? `${pen.herd} ${animal.plural}${pen.herd >= HERD_FULL ? ' · full herd' : ''}` : '');
      setText(trade, animal ? `${pen.herd}× ${ITEMS[animal.feedId].name} → ${pen.herd * animal.meatQty}× ${ITEMS[animal.meatId].name} and ${ITEMS[animal.goodsId].name}` : '');
      setText(
        status,
        !animal
          ? 'No animals'
          : pen.fed
            ? `${fmtCountdown(duration - pen.progressMs)} left`
            : `Hungry: needs ${pen.herd} ${ITEMS[animal.feedId].name} (you have ${fmt(game.state.inventory[animal.feedId] ?? 0)})`,
      );
      status.classList.toggle('lock', !!animal && !pen.fed);
      el.classList.toggle('active', pen.fed);
      progress.set(animal && pen.fed ? pen.progressMs / duration : 0);
    }
    return { el, update: updatePen };
  });

  const cards = ANIMALS_RAISED.map((a) =>
    infoCard(ctx, 'husbandry', a, `${fmt(a.xpEach)} XP each`, [
      { itemId: a.feedId, text: `Eats 1× ${ITEMS[a.feedId].name}` },
      { itemId: a.meatId, text: `Gives ${a.meatQty}× ${ITEMS[a.meatId].name}` },
      { itemId: a.goodsId, text: `Gives ${hasPlanet(game.state, 'husbandry', 'major2') ? 2 : 1}× ${ITEMS[a.goodsId].name}` },
    ]),
  );

  const shell = page(
    ctx,
    'husbandry',
    'pasture',
    `Pick an animal for each pen. They eat vegetables from your Bank and give cuts of meat and something to sell in town, by themselves while your hero does anything else (up to ${offlineCapHours(game.state)} hours while the game is closed). A herd starts at ${HERD_START} and grows by ${herdGrowth(game.state)} each time it's fed, up to ${HERD_FULL}. Hungry animals just wait. A vegetable and a cut of meat cook into a meal.`,
    [feed.el, h('div', { class: 'card-grid grow-grid' }, ...pens.map((p) => p.el))],
    { title: 'Animals', cards },
  );

  function update() {
    shell.update();
    feed.update();
    for (const p of pens) p.update();
  }
  update();
  return { el: shell.el, update };
}

/** One line for the menus, e.g. "3 plots growing, 1 waiting for seeds" ('' when nothing is planted). */
export function growingLine(skill: GrowingSkillId, status: { growing: number; waiting: number }): string {
  const { growing, waiting } = status;
  const what = skill === 'farming' ? (n: number) => (n === 1 ? 'plot' : 'plots') : (n: number) => (n === 1 ? 'herd' : 'herds');
  const parts = [
    growing ? `${growing} ${what(growing)} ${skill === 'farming' ? 'growing' : 'fed'}` : '',
    waiting ? `${waiting} ${growing ? '' : `${what(waiting)} `}${skill === 'farming' ? 'waiting for seeds' : 'hungry'}` : '',
  ].filter(Boolean);
  return parts.join(', ');
}

/** The message when seeds or feed run out. */
export function ranOutText(itemId: string): string {
  const name = ITEMS[itemId]?.name ?? itemId;
  const animal = ANIMALS_RAISED.find((a) => a.feedId === itemId);
  return animal ? `Not enough ${name} to feed your ${animal.plural}. They're waiting (${SKILLS.husbandry.name}).` : `Out of ${name}. Your plots are waiting for more (${SKILLS.farming.name}).`;
}
