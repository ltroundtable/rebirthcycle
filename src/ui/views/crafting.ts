import { sprite } from '../../art/sprites';
import { ATTRIBUTES } from '../../game/data/attributes';
import { burnChanceNow, craftDurationMs } from '../../game/actions';
import { campBonus } from '../../game/buildings';
import { SECOND_CHANCE } from '../../game/data/astrology';
import { EXTRA_CHANCE_PER_LEVEL } from '../../game/data/construction';
import { CRAFTING, type Recipe } from '../../game/data/crafting';
import { alchemyDurationBonus, poisonHits, potionFights } from '../../game/potions';
import { brewEffectText, skillPotionRow } from './supplies';
import { skillPotionActions } from '../../game/skillPotions';
import { ITEMS } from '../../game/data/items';
import type { CraftingSkillId } from '../../game/data/skills';
import { KEEP_MATERIALS_PER_LEVEL, MAX_MASTERY, masteryKey, masteryProgress, masterySpeedMultiplier } from '../../game/mastery';
import { baseIdOf, QUALITIES, QUALITY_INFO, qualityOdds } from '../../game/quality';
import { bar, h, setText } from '../dom';
import { fmt, fmtSeconds } from '../format';
import type { AppContext, View } from '../types';
import { foodHealBonus, gearStats } from '../../game/itemInfo';
import { foodHeal } from '../../game/combat';
import { hasPlanet, qualityMastery } from '../../game/stars';
import { planetHint, POTION_SKILLS } from './gathering';
import { armorExtras } from './bank';
import { CAMP_HINT, campPanel } from './campPanel';
import { enchantGearPanel } from './enchantGear';
import { skillHeader } from './skillHeader';

/** The Enchanting page's extra tab (v0.16.0): enchanting gear instead of crafting. */
const ENCHANT_TAB = 'Enchant gear';
/** The Construction page's extra tab (v0.18.0), which comes first: the camp and its buildings. */
const CAMP_TAB = 'Camp';

/** A tab that shows its own panel instead of recipe cards. */
interface ExtraTab {
  name: string;
  /** Goes before the recipe tabs, and opens first. */
  first: boolean;
  /** Replaces the page's hint while the tab is open (none hides it). */
  hint?: string;
  panel: { el: HTMLElement; render: () => void; update?: () => void };
}

/** Remembers which metal tab was open per skill while the page is rebuilt. */
const selectedGroup: Partial<Record<CraftingSkillId, string>> = {};

function attributeName(id: string): string {
  return ATTRIBUTES.find((a) => a.id === id)?.name ?? id;
}

const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

/** A crafting skill page (Smithing, Cooking): one card per recipe, optionally split into tabs. */
export function craftingView(ctx: AppContext, skill: CraftingSkillId): View {
  const { game } = ctx;
  const def = CRAFTING[skill];
  const header = skillHeader(game, skill);
  const level = game.level(skill);

  const extra: ExtraTab | null =
    skill === 'enchanting'
      ? { name: ENCHANT_TAB, first: false, panel: enchantGearPanel(ctx) }
      : skill === 'construction'
        ? { name: CAMP_TAB, first: true, hint: CAMP_HINT, panel: campPanel(ctx) }
        : null;
  const showingExtra = () => extra !== null && selectedGroup[skill] === extra.name;

  // Tabs (e.g. metals for Smithing). Default to the highest tab you can use.
  const groups = [...new Set(def.recipes.map((r) => r.group).filter((g): g is string => g !== null))];
  if (groups.length && !selectedGroup[skill]) {
    selectedGroup[skill] = extra?.first ? extra.name : [...groups].reverse().find((g) => def.recipes.some((r) => r.group === g && r.level <= level)) ?? groups[0];
  }

  const tabs = h('div', { class: 'tier-tabs' });
  const grid = h('div', { class: 'card-grid' });
  let cards: { recipe: Recipe; update: (active: number | null) => void }[] = [];

  function renderTabs() {
    const extraTab = extra
      ? h(
          'button',
          {
            type: 'button',
            class: `tier-tab${showingExtra() ? ' active' : ''}`,
            onClick: () => {
              selectedGroup[skill] = extra.name;
              renderTabs();
              renderCards();
            },
          },
          extra.name,
        )
      : null;
    tabs.replaceChildren(
      ...(extraTab && extra?.first ? [extraTab] : []),
      ...groups.map((g) => {
        const first = def.recipes.find((r) => r.group === g);
        const locked = first ? first.level > level : false;
        return h(
          'button',
          {
            type: 'button',
            class: `tier-tab${g === selectedGroup[skill] ? ' active' : ''}${locked ? ' locked' : ''}`,
            onClick: () => {
              selectedGroup[skill] = g;
              renderTabs();
              renderCards();
            },
          },
          g,
          first && groups.length > 1 ? h('span', { class: 'tier-tab-level' }, `Lv ${first.level}`) : null,
        );
      }),
      ...(extraTab && !extra?.first ? [extraTab] : []),
    );
  }

  function makeCard(recipe: Recipe) {
    const unlocked = level >= recipe.level;
    const key = masteryKey(skill, recipe.id);
    const output = ITEMS[recipe.outputId];
    const meta = unlocked
      ? h('div', { class: 'card-meta' }, `${fmtSeconds(craftDurationMs(game.state, skill, recipe))} · ${recipe.xp} XP`)
      : h('div', { class: 'card-meta lock' }, `Requires level ${recipe.level}`);

    const inputRows = recipe.inputs.map((input) => {
      const item = ITEMS[input.itemId];
      const have = h('span', { class: 'have' });
      const row = h('div', { class: 'recipe-input' }, sprite(item.sprite, 16), `${input.qty}× ${item.name}`, have);
      return { input, row, have };
    });

    const effect = h('div', { class: 'recipe-effect' });
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
    const progress = bar('action');

    const card = h(
      'button',
      {
        type: 'button',
        class: `card${unlocked ? '' : ' locked'}`,
        'aria-label': unlocked ? output.name : `${output.name}, requires level ${recipe.level}`,
        onClick: () => {
          if (!unlocked) {
            ctx.toast(`Reach level ${recipe.level} to unlock ${output.name}.`, 'warn');
            return;
          }
          const current = game.state.action;
          if (current?.skill === skill && current.target === recipe.id) {
            game.stopAction();
            return;
          }
          const error = game.startAction(skill, recipe.id);
          if (error) ctx.toast(error, 'warn');
        },
      },
      h('div', { class: 'card-art' }, sprite(recipe.sprite, 64)),
      // Recipes that make several (v0.25.0), or one of several kinds of the same thing (Planks), say so.
      h('div', { class: 'card-title' }, (recipe.outputQty ?? 1) > 1 || recipe.id !== recipe.outputId ? `${recipe.name}${(recipe.outputQty ?? 1) > 1 ? ` ×${recipe.outputQty}` : ''}` : output.name),
      meta,
      h('div', { class: 'recipe-inputs' }, ...inputRows.map((r) => r.row)),
      effect,
      h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
      progress.el,
    );

    let shownMastery = -1;
    function update(active: number | null) {
      for (const { input, row, have } of inputRows) {
        const owned = game.state.inventory[input.itemId] ?? 0;
        setText(have, `(${fmt(owned)})`);
        row.classList.toggle('short', owned < input.qty);
      }
      const mastery = masteryProgress(game.state.mastery[key] ?? 0);
      masteryBar.set(mastery.fraction);
      if (mastery.level !== shownMastery) {
        shownMastery = mastery.level;
        setText(masteryText, `Mastery ${mastery.level} / ${MAX_MASTERY}`);
        card.title = `Mastery ${mastery.level}: ${Math.round((1 - masterySpeedMultiplier(mastery.level)) * 1000) / 10}% faster, ${Math.round(mastery.level * KEEP_MATERIALS_PER_LEVEL * 1000) / 10}% chance to keep the materials`;
        if (def.masteryEffect === 'quality' && !output.gear) {
          // A material step (tanning, curing, studs): no quality.
          effect.replaceChildren(h('span', { class: 'brew-effect' }, 'A material for the next step'));
        } else if (def.masteryEffect === 'quality') {
          const odds = qualityOdds(qualityMastery(game.state, skill, mastery.level));
          // Rings and amulets say what they do (at Common quality) before you spend a gem on one.
          const stats = output.category === 'jewelry' ? gearStats(output.id) : null;
          effect.replaceChildren(
            ...(stats ? armorExtras(stats).map((text) => h('span', { class: 'brew-effect jewel-effect' }, text)) : []),
            ...QUALITIES.map((q) => h('span', { class: `q-chip q-${q}`, title: QUALITY_INFO[q].name }, pct(odds[q]))),
          );
        } else if (def.masteryEffect === 'duration') {
          // Alchemy: what it does, and how long it lasts with this recipe's mastery.
          const bonus = alchemyDurationBonus(game.state, recipe.id);
          const lasts = output.potion
            ? `${potionFights(game.state, output.id)} fights`
            : output.poison
              ? `${poisonHits(game.state, output.id)} hits`
              : output.skillPotion
                ? `${skillPotionActions(game.state, output.id)} actions`
                : '';
          effect.replaceChildren(
            ...(lasts
              ? [h('span', { class: 'brew-effect' }, brewEffectText(output.id).split(' for ')[0]), h('span', { class: 'heal' }, `Lasts ${lasts} (+${pct(bonus)})`)]
              : [h('span', { class: 'brew-effect' }, 'An empty bottle, for potions')]),
          );
        } else if (def.masteryEffect === 'extra') {
          effect.replaceChildren(h('span', { class: 'heal' }, `${pct(mastery.level * EXTRA_CHANCE_PER_LEVEL + (hasPlanet(game.state, skill, 'major1') ? SECOND_CHANCE : 0))} chance of a free extra one`));
        } else {
          const burn = burnChanceNow(game.state, recipe.level);
          const bonus = foodHealBonus(game.state, output);
          const heals = Math.round(foodHeal(game.state, output.id) * 10) / 10;
          effect.replaceChildren(
            h('span', { class: 'burn' }, `Burn ${pct(burn)}`),
            h('span', { class: 'heal' }, `Heals ${heals} (+${pct(bonus)})`),
          );
        }
      }
      card.classList.toggle('active', active !== null);
      progress.set(active ?? 0);
    }
    return { recipe, card, update };
  }

  function renderCards() {
    grid.hidden = showingExtra();
    hintEl.hidden = showingExtra() && !extra?.hint;
    setText(hintEl, showingExtra() && extra?.hint ? extra.hint : hint + campHints);
    if (extra) {
      extra.panel.el.hidden = !showingExtra();
      if (showingExtra()) extra.panel.render();
    }
    const list = groups.length ? def.recipes.filter((r) => r.group === selectedGroup[skill]) : def.recipes;
    const made = list.map(makeCard);
    cards = made;
    grid.replaceChildren(...made.map((c) => c.card));
    update();
  }

  const hint =
    def.masteryEffect === 'extra'
      ? `Tap a recipe to start, and tap it again to stop. Logs become Planks (better wood gives more), stone becomes bricks and sand becomes glass, for the camp's buildings and Alchemy's bottles. A recipe's mastery adds a chance of a free extra one (up to 20%), makes it faster and sometimes keeps the materials. Trains ${attributeName(def.trains.main)} and some ${attributeName(def.trains.minor)}.`
      : def.masteryEffect === 'duration'
      ? `Tap a recipe to start, and tap it again to stop. Blow glass into bottles first, then fill them: each plant makes one potion, and the bigger the bottle, the stronger it is. Combat potions (the Poison among them) go in the Combat potion slot next to Food on the Fight or Explore page; skill potions go in the Skill potion slot on the pages of the skills they help. A recipe's mastery makes what it brews last longer (up to +50%), makes it faster and sometimes keeps the materials. Trains ${attributeName(def.trains.main)} and some ${attributeName(def.trains.minor)}.`
      : def.masteryEffect === 'quality'
      ? `Tap a recipe to start, and tap it again to stop. It uses materials from your Bank and stops when you run out. Each item rolls a quality: ${QUALITIES.map((q) => QUALITY_INFO[q].name).join(', ')}. A recipe's mastery raises the odds of better quality, makes it faster and sometimes keeps the materials. Trains ${attributeName(def.trains.main)} and some ${attributeName(def.trains.minor)}.`
      : `Tap a recipe to start, and tap it again to stop. It uses fish, meat and vegetables from your Bank and stops when you run out. A fresh recipe sometimes burns, less as you out-level it. A recipe's mastery makes that food heal more (up to +20%), makes it faster and sometimes keeps the materials. Trains ${attributeName(def.trains.main)} and some ${attributeName(def.trains.minor)}.`;

  // What the camp adds to this skill, once it's built.
  const workbench = campBonus(game.state, 'workbench');
  const cookfire = skill === 'cooking' ? campBonus(game.state, 'cookfire') : 0;
  const campHints = [
    workbench ? ` Your Workbench gives a ${pct(workbench)} chance to use up no materials.` : '',
    cookfire ? ` Your Cookfire gives a ${pct(cookfire)} chance of an extra portion.` : '',
    ` ${planetHint(ctx, skill) ?? ''}`,
  ].join('');

  const hintEl = h('p', { class: 'hint' });
  // The skill potion picker (v0.25.0), on the pages of skills a skill potion helps.
  const potions = POTION_SKILLS.has(skill) ? skillPotionRow(game) : null;
  let potionCount = -1;
  const el = h(
    'section',
    { class: 'page' },
    h('button', { type: 'button', class: 'back-link phone-only', onClick: () => ctx.navigate('skills') }, '← All skills'),
    header.el,
    hintEl,
    potions?.el ?? null,
    groups.length ? tabs : null,
    extra?.panel.el ?? null,
    grid,
  );

  function update() {
    header.update();
    if (potions) {
      const count = Object.keys(game.state.inventory).filter((k) => ITEMS[k]?.skillPotion).reduce((sum, k) => sum + (game.state.inventory[k] ?? 0), 0);
      if (count !== potionCount) {
        potionCount = count;
        potions.refresh();
      }
      potions.update();
    }
    if (showingExtra()) {
      extra?.panel.update?.();
      return;
    }
    const current = game.currentAction();
    for (const c of cards) {
      const active = current?.action.skill === skill && current.action.target === c.recipe.id;
      c.update(active ? current.action.progressMs / current.info.durationMs : null);
    }
  }

  renderTabs();
  renderCards();
  return {
    el,
    update,
    onSummary(summary) {
      if (skill !== 'enchanting' || !showingExtra()) return;
      // Only when essence, gear or the Enchanting level changed, so other work doesn't redraw it under your finger.
      const matters = (key: string) => {
        const def = ITEMS[baseIdOf(key)];
        return !!def && (def.category === 'essence' || !!def.gear);
      };
      const changed = [...Object.keys(summary.items), ...Object.keys(summary.consumed)].some(matters);
      if (changed || summary.levelUps.some((l) => l.skill === skill)) extra?.panel.render();
    },
  };
}
