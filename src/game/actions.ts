import type { SpriteId } from '../art/spriteData';
import type { TrainedAttributeId } from './data/attributes';
import { ENEMIES } from './data/combat';
import { BURNT_FISH_ID, burnChance, CRAFTING, findRecipe } from './data/crafting';
import { areaForFind, exploreArea, gatherFindKey } from './data/exploration';
import { findNode, GATHERING, LUCKY_COIN_CHANCE, type GatherNode, type RareFindTable } from './data/gathering';
import { ITEMS, LUCKY_COIN_ID } from './data/items';
import { SPELL_BY_ID } from './data/spells';
import { areaFindsNeeded, foundCount, isFound } from './finds';
import {
  ACTION_SKILL_IDS,
  isCraftingSkill,
  isGatheringSkill,
  SKILLS,
  type CraftingSkillId,
  type GatheringSkillId,
} from './data/skills';
import { MASTERY_XP_PER_SECOND, LUCK_MASTERY_BONUS_PER_COIN, masteryKey, masteryLevel, masterySpeedMultiplier } from './mastery';
import { itemKey, rollQuality } from './quality';
import { addAttributeXp, addItem, addMasteryXp, addXp, removeItem } from './rewards';
import type { ActiveAction, GameState } from './state';
import type { Summary } from './summary';
import { quickHandsMultiplier } from './upgrades';
import { levelForXp } from './xp';

/** Everything the engine and UI need to know about a repeatable action. */
export interface ActionInfo {
  /** Time for one repetition (gathering: after mastery speed-ups). */
  durationMs: number;
  /** e.g. "Chopping Pine" */
  label: string;
  sprite: SpriteId;
  masteryKey: string;
  /** Why the action can't run right now, or null if it can. */
  blockedReason: string | null;
  /** Grants the rewards for one finished repetition. */
  complete(state: GameState, summary: Summary): void;
}

/** Minor attribute gets this share of the main attribute's XP. */
/**
 * Attribute XP is a share of the skill XP an action gives (v0.17.0), so attributes keep their distance
 * behind skills in every tier. The main attribute gets a third, the second one half of that.
 */
const MAIN_ATTRIBUTE_SHARE = 1 / 3;
const MINOR_ATTRIBUTE_SHARE = MAIN_ATTRIBUTE_SHARE / 2;

export function rollRareFind(table: RareFindTable): string | null {
  if (Math.random() >= table.chance) return null;
  const total = table.entries.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * total;
  for (const entry of table.entries) {
    roll -= entry.weight;
    if (roll < 0) return entry.itemId;
  }
  return table.entries[table.entries.length - 1].itemId;
}

/** Chance per action of a Lucky Coin: the base 1 in 5,000, improved by Luck mastery (coins ever found). */
export function luckyCoinChance(state: GameState): number {
  return LUCKY_COIN_CHANCE * (1 + LUCK_MASTERY_BONUS_PER_COIN * state.stats.luckyCoinsFound);
}

/**
 * The part every action shares: mastery, attributes and the Lucky Coin roll.
 * Mastery XP is per second of BASE time, so slow and fast actions master at the same pace. Attribute XP
 * is a share of the action's skill XP.
 */
function finishAction(
  st: GameState,
  summary: Summary,
  key: string,
  baseSeconds: number,
  skillXp: number,
  trains: { main: TrainedAttributeId; minor: TrainedAttributeId },
  options: { attributeMultiplier?: number; rollCoin?: boolean } = {},
): void {
  const m = options.attributeMultiplier ?? 1;
  addMasteryXp(st, key, baseSeconds * MASTERY_XP_PER_SECOND, summary);
  addAttributeXp(st, trains.main, skillXp * MAIN_ATTRIBUTE_SHARE * m, summary);
  addAttributeXp(st, trains.minor, skillXp * MINOR_ATTRIBUTE_SHARE * m, summary);
  if (options.rollCoin !== false) rollLuckyCoin(st, summary);
}

/** Rolls for a Lucky Coin (`multiplier` × the usual chance). Returns true if one was found. */
export function rollLuckyCoin(st: GameState, summary: Summary, multiplier = 1): boolean {
  if (Math.random() >= luckyCoinChance(st) * multiplier) return false;
  addItem(st, LUCKY_COIN_ID, 1, summary);
  st.stats.luckyCoinsFound++;
  summary.luckyCoins++;
  return true;
}

/**
 * One gathering action's rewards. While exploring, a rich spot multiplies the materials, skill XP
 * and attribute XP (mastery stays normal), and the encounter rolls the Lucky Coin instead.
 */
export function gatherRewards(
  st: GameState,
  skillId: GatheringSkillId,
  node: GatherNode,
  summary: Summary,
  options: { multiplier?: number; rollCoin?: boolean } = {},
): void {
  const def = GATHERING[skillId];
  const m = options.multiplier ?? 1;
  addItem(st, node.itemId, m, summary);
  // Some spots sometimes give a second item too (Foraging's toxic plants).
  for (const b of node.bonuses ?? []) if (Math.random() < b.chance) addItem(st, b.itemId, m, summary);
  addXp(st, skillId, node.xp * m, summary);
  if (def.rareFinds) {
    const found = rollRareFind(def.rareFinds);
    if (found) {
      addItem(st, found, 1, summary);
      summary.rareFinds.push(found);
    }
  }
  finishAction(st, summary, masteryKey(skillId, node.id), node.durationMs / 1000, node.xp, def.trains, {
    attributeMultiplier: m,
    rollCoin: options.rollCoin,
  });
}

/** Why a gathering spot can't be worked idly yet (not found enough, or level too low), or null. */
export function gatherBlockedReason(state: GameState, skillId: GatheringSkillId, node: GatherNode): string | null {
  const key = gatherFindKey(skillId, node.id);
  if (!isFound(state, key)) {
    const area = areaForFind(key);
    return area
      ? `Find ${node.name} while exploring ${area.name} to gather it here (${foundCount(state, key)}/${areaFindsNeeded(state, area)}).`
      : `${node.name} is found in a later area.`;
  }
  const level = levelForXp(state.skills[skillId].xp);
  if (level < node.level) return `You need ${SKILLS[skillId].name} level ${node.level} for ${node.name}.`;
  return null;
}

/** One gathering action's time, after that spot's mastery speed-up and Quick Hands. */
export function gatherDurationMs(state: GameState, skillId: GatheringSkillId, node: GatherNode): number {
  const mastery = masterySpeedMultiplier(masteryLevel(state.mastery[masteryKey(skillId, node.id)] ?? 0));
  return node.durationMs * mastery * quickHandsMultiplier(state);
}

function describeGathering(state: GameState, skillId: GatheringSkillId, target: string): ActionInfo | null {
  const node = findNode(skillId, target);
  if (!node) return null;
  const skill = SKILLS[skillId];
  const key = masteryKey(skillId, node.id);

  return {
    durationMs: gatherDurationMs(state, skillId, node),
    label: `${skill.verb} ${node.name}`,
    sprite: node.sprite,
    masteryKey: key,
    blockedReason: gatherBlockedReason(state, skillId, node),
    complete(st, summary) {
      gatherRewards(st, skillId, node, summary);
    },
  };
}

function describeCrafting(state: GameState, skillId: CraftingSkillId, target: string): ActionInfo | null {
  const def = CRAFTING[skillId];
  const recipe = findRecipe(skillId, target);
  if (!recipe) return null;
  const skill = SKILLS[skillId];
  const key = masteryKey(skillId, recipe.id);
  const level = levelForXp(state.skills[skillId].xp);
  const missing = recipe.inputs.find((input) => (state.inventory[input.itemId] ?? 0) < input.qty);

  let blockedReason: string | null = null;
  if (level < recipe.level) blockedReason = `You need ${skill.name} level ${recipe.level} for ${recipe.name}.`;
  else if (missing) {
    blockedReason = `Out of ${ITEMS[missing.itemId]?.name ?? missing.itemId}: ${recipe.name} needs ${missing.qty}.`;
  }

  return {
    // Crafting mastery improves quality or healing instead of speed (Quick Hands still speeds it up).
    durationMs: recipe.durationMs * quickHandsMultiplier(state),
    label: `${skill.verb} ${recipe.name}`,
    sprite: recipe.sprite,
    masteryKey: key,
    blockedReason,
    complete(st, summary) {
      const masteryNow = masteryLevel(st.mastery[key] ?? 0);
      const levelNow = levelForXp(st.skills[skillId].xp);
      for (const input of recipe.inputs) removeItem(st, input.itemId, input.qty, summary);

      if (def.burns && Math.random() < burnChance(levelNow, recipe.level)) {
        addItem(st, BURNT_FISH_ID, 1, summary);
        summary.burnt++;
      } else {
        const quality = def.masteryEffect === 'quality' ? rollQuality(masteryNow) : 'common';
        const made = itemKey(recipe.outputId, quality);
        addItem(st, made, 1, summary);
        addXp(st, skillId, recipe.xp, summary);
        if (quality === 'superior' || quality === 'masterwork') summary.notableCrafts.push(made);
        if (quality === 'masterwork') st.stats.masterworks++;
      }
      finishAction(st, summary, key, recipe.durationMs / 1000, recipe.xp, def.trains);
    },
  };
}

export function describeAction(state: GameState, action: ActiveAction): ActionInfo | null {
  if (isGatheringSkill(action.skill)) return describeGathering(state, action.skill, action.target);
  if (isCraftingSkill(action.skill)) return describeCrafting(state, action.skill, action.target);
  return null;
}

/** Display name and sprite for a mastery key, or null if the key is unknown. */
export function describeMasteryKey(key: string): { name: string; sprite: SpriteId } | null {
  const [skill, target] = key.split(':');
  if (skill === 'combat' && target) {
    const enemy = ENEMIES[target];
    return enemy ? { name: enemy.name, sprite: enemy.sprite } : null;
  }
  if (skill === 'spell' && target) {
    const spell = SPELL_BY_ID[target];
    return spell ? { name: spell.name, sprite: spell.sprite } : null;
  }
  if (skill === 'exploration' && target) {
    const area = exploreArea(target);
    return area ? { name: area.name, sprite: area.art } : null;
  }
  if (!target || !(ACTION_SKILL_IDS as string[]).includes(skill)) return null;
  const id = skill as GatheringSkillId | CraftingSkillId;
  if (isGatheringSkill(id)) {
    const node = findNode(id, target);
    return node ? { name: node.name, sprite: node.sprite } : null;
  }
  if (!isCraftingSkill(id)) return null;
  const recipe = findRecipe(id, target);
  if (!recipe) return null;
  return { name: ITEMS[recipe.outputId]?.name ?? recipe.name, sprite: recipe.sprite };
}
