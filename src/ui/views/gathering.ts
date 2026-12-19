import { sprite } from '../../art/sprites';
import { bonusChance, gatherBlockedReason, gatherDurationMs, planetFinds, rareFindChance, spotLock } from '../../game/actions';
import { PLANET_FOR_SKILL, PLANET_UPGRADES } from '../../game/data/astrology';
import { campBonus } from '../../game/buildings';
import { ATTRIBUTES } from '../../game/data/attributes';
import { REGIONS } from '../../game/data/combat';
import { GATHERING, type GatherNode } from '../../game/data/gathering';
import { ITEMS } from '../../game/data/items';
import type { GatheringSkillId, SkillId } from '../../game/data/skills';
import { TOOL_SPEED_PER_TIER, toolName, TOWNS } from '../../game/data/towns';
import { caughtChance, stealHitDamage } from '../../game/steal';
import { canSell } from '../../game/town';
import { offlineCapHours } from '../../game/upgrades';
import { DOUBLE_HAUL_PER_LEVEL, MAX_MASTERY, masteryKey, masteryProgress, masterySpeedMultiplier } from '../../game/mastery';
import { bar, h, setText } from '../dom';
import { chance, fmtSeconds, lowerFirst } from '../format';
import { skillPotionRow } from './supplies';
import { ALCHEMY_ITEMS } from '../../game/data/alchemy';
import type { AppContext, View } from '../types';
import { skillHeader } from './skillHeader';

function attributeName(id: string): string {
  return ATTRIBUTES.find((a) => a.id === id)?.name ?? id;
}

/** Skills some skill potion in the game helps (v0.25.0): their pages show the skill potion picker. */
export const POTION_SKILLS = new Set(ALCHEMY_ITEMS.flatMap((i) => i.skillPotion?.skills ?? []));

/** What a spot gives, one line each: its item and any extras, or a mark's gold and finds. */
function yieldLines(ctx: AppContext, skill: GatheringSkillId, node: GatherNode): HTMLElement[] {
  const line = (art: HTMLElement, text: string, bonus = false) => h('div', { class: `card-yield${bonus ? ' bonus-yield' : ''}` }, art, text);
  if (node.mark) {
    const [min, max] = node.mark.gold;
    return [
      line(sprite('gold', 20), `${min}–${max} Gold`),
      ...node.mark.finds.map((f) => {
        // The thief's outfit and the Weighted Scales turn up once per life.
        const found = f.once && ctx.game.state.uniquesFound.includes(f.options[0].itemId);
        return line(sprite(f.sprite, 20), `${f.text} (${found ? 'found' : chance(f.chance)})`, true);
      }),
    ];
  }
  const item = ITEMS[node.itemId];
  return [
    line(sprite(item.sprite, 20), item.name),
    ...[...(node.bonuses ?? []).map((b) => ({ itemId: b.itemId, chance: bonusChance(ctx.game.state, skill, b), qty: node.qty ?? 1 })), ...planetFinds(ctx.game.state, skill, node)]
      .filter((b) => ITEMS[b.itemId])
      .map((b) => {
        const qty = b.qty > 1 ? `${b.qty}× ` : '';
        return line(sprite(ITEMS[b.itemId].sprite, 20), b.chance >= 1 ? `${qty}${ITEMS[b.itemId].name}` : `${qty}${ITEMS[b.itemId].name} (${chance(b.chance)})`, true);
      }),
  ];
}

/** What a skill's planet adds right now, for its page's hint, or null if nothing is bought. */
export function planetHint(ctx: AppContext, skill: SkillId): string | null {
  const bought = PLANET_UPGRADES[skill].filter((u) => ctx.game.state.planets[u.key]);
  const short: Record<string, string> = { speed: '5% faster', xp: '+5% XP', mastery: '+5% mastery XP' };
  return bought.length ? `${PLANET_FOR_SKILL[skill].name} gives: ${bought.map((u) => short[u.slot] ?? lowerFirst(u.text)).join('; ')}.` : null;
}

/** One card per tree, rock or mark. Tapping an unlocked one starts it, and tapping it again stops. Towns use these too. */
export function gatherCards(ctx: AppContext, skill: GatheringSkillId, nodes: GatherNode[]): { el: HTMLElement; update(): void } {
  const { game } = ctx;
  const level = game.level(skill);

  const cards = nodes.map((node) => {
    // A spot unlocks once it has been found (or its town or hideout is open), and the skill level is high enough.
    const unlocked = !spotLock(game.state, skill, node) && level >= node.level;
    const key = masteryKey(skill, node.id);
    const lockText = () => [spotLock(game.state, skill, node)?.short, level < node.level ? `Requires level ${node.level}` : ''].filter(Boolean).join(' · ');
    const meta = h('div', { class: `card-meta${unlocked ? '' : ' lock'}` }, unlocked ? '' : lockText());
    const risk = node.mark && unlocked ? h('div', { class: 'card-meta' }) : null;
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
    const progress = bar('action');

    const card = h(
      'button',
      {
        type: 'button',
        class: `card${node.mark ? ' mark-card' : ''}${unlocked ? '' : ' locked'}`,
        'aria-label': unlocked ? node.name : `${node.name}, locked: ${lockText()}`,
        onClick: () => {
          if (!unlocked) {
            ctx.toast(gatherBlockedReason(game.state, skill, node) ?? `${node.name} is locked.`, 'warn');
            return;
          }
          const current = game.state.action;
          if (current?.skill === skill && current.target === node.id) {
            game.stopAction();
            return;
          }
          const error = game.startAction(skill, node.id);
          if (error) ctx.toast(error, 'warn');
        },
      },
      h('div', { class: 'card-art' }, sprite(node.sprite, 64)),
      h('div', { class: 'card-title' }, node.name),
      meta,
      risk,
      ...yieldLines(ctx, skill, node),
      h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
      progress.el,
    );

    let shownLevel = -1;
    function update(activeFraction: number | null) {
      const mastery = masteryProgress(game.state.mastery[key] ?? 0);
      masteryBar.set(mastery.fraction);
      if (mastery.level !== shownLevel) {
        shownLevel = mastery.level;
        setText(masteryText, `Mastery ${mastery.level} / ${MAX_MASTERY}`);
        card.title = `Mastery ${mastery.level}: ${Math.round((1 - masterySpeedMultiplier(mastery.level)) * 1000) / 10}% faster, ${Math.round(mastery.level * DOUBLE_HAUL_PER_LEVEL * 100)}% chance of a double haul`;
      }
      setText(meta, unlocked ? `${fmtSeconds(gatherDurationMs(game.state, skill, node))} · ${node.xp} XP` : lockText());
      if (risk) {
        const caught = caughtChance(game.state, node);
        setText(risk, caught > 0 ? `Caught ${Math.round(caught * 1000) / 10}% of the time · hits for ${stealHitDamage(game.state, node)}` : 'Never caught');
      }
      card.classList.toggle('active', activeFraction !== null);
      progress.set(activeFraction ?? 0);
    }

    return { node, card, update };
  });

  function update() {
    const current = game.currentAction();
    for (const c of cards) {
      const active = current?.action.skill === skill && current.action.target === c.node.id;
      c.update(active ? current.action.progressMs / current.info.durationMs : null);
    }
  }
  update();
  return { el: h('div', { class: 'card-grid' }, ...cards.map((c) => c.card)), update };
}

/** A gathering skill page (Woodcutting, Mining, Fishing): one card per tree/rock/spot. Thieving's are grouped by area. */
export function gatheringView(ctx: AppContext, skill: GatheringSkillId): View {
  const { game } = ctx;
  const def = GATHERING[skill];
  const header = skillHeader(game, skill);
  const stealing = skill === 'thieving';

  const groups = stealing
    ? REGIONS.map((region) => ({
        title: `${region.name} and ${TOWNS.find((t) => t.areaId === region.id)?.name ?? 'its town'}`,
        cards: gatherCards(ctx, skill, def.nodes.filter((n) => n.mark?.tier === region.tier)),
      }))
    : [{ title: null, cards: gatherCards(ctx, skill, def.nodes.filter((n) => !n.exploreOnly)) }];
  // The skill potion picker (v0.25.0), on the pages of skills a skill potion helps.
  const potions = POTION_SKILLS.has(skill) ? skillPotionRow(game) : null;

  const storehouse = stealing ? 0 : campBonus(game.state, 'storehouse');
  const tool = game.state.tools[skill];
  const hint = [
    stealing
      ? 'Meet people while exploring to unlock them here. Towns open with Exploration levels, and a boss\'s hideout opens once you beat that boss in this life.'
      : 'Find a spot enough times while exploring to unlock it here.',
    'Tap a card to start, and tap it again to stop.',
    `Keeps going while the game is closed (up to ${offlineCapHours(game.state)} hours).`,
    stealing
      ? 'A caught hero gets nothing, takes a hit (harder from higher marks, less with armor) and lies low for as long as the try took. Every level above a mark makes that 2% less likely. Your hero eats the food picked on the Fight page when HP drops below "Eat below". Stealing isn\'t resting, so the Shelter doesn\'t heal you meanwhile, and a beaten thief goes back to camp.'
      : null,
    `Trains ${attributeName(def.trains.main)} and some ${attributeName(def.trains.minor)}.`,
    def.rareHint && def.rareFinds ? def.rareHint.replace('{rare}', chance(rareFindChance(game.state, skill))) : def.rareHint,
    storehouse ? `Your Storehouse gives a ${Math.round(storehouse * 100)}% chance of double materials.` : null,
    tool
      ? `${toolName(skill, tool)}: ${Math.round(tool * TOOL_SPEED_PER_TIER * 100)}% faster.`
      : canSell(game.state)
        ? 'Towns sell a tool that makes this faster.'
        : null,
    planetHint(ctx, skill),
  ]
    .filter(Boolean)
    .join(' ');

  const el = h(
    'section',
    { class: 'page' },
    h('button', { type: 'button', class: 'back-link phone-only', onClick: () => ctx.navigate('skills') }, '← All skills'),
    header.el,
    h('p', { class: 'hint' }, hint),
    potions?.el ?? null,
    ...groups.flatMap((g) => [g.title ? h('h2', { class: 'section-title' }, g.title) : null, g.cards.el]),
  );

  let potionCount = -1;
  function update() {
    header.update();
    for (const g of groups) g.cards.update();
    if (potions) {
      // Refresh the picker's counts when potions are made or drunk.
      const count = Object.keys(game.state.inventory).filter((k) => ITEMS[k]?.skillPotion).reduce((sum, k) => sum + (game.state.inventory[k] ?? 0), 0);
      if (count !== potionCount) {
        potionCount = count;
        potions.refresh();
      }
      potions.update();
    }
  }
  update();

  return { el, update };
}
