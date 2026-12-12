import type { SpriteId } from '../art/spriteData';
import type { TrainedAttributeId } from './data/attributes';
import { ENEMIES } from './data/combat';
import { BURNT_FISH_ID, burnChance, CRAFTING, findRecipe } from './data/crafting';
import { findNode, GATHERING, LUCKY_COIN_CHANCE, type RareFindTable } from './data/gathering';
import { ITEMS, LUCKY_COIN_ID } from './data/items';
import { SPELL_BY_ID } from './data/spells';
import {
  isGatheringSkill,
  SKILL_IDS,
  SKILLS,
  type CraftingSkillId,
  type GatheringSkillId,
  type SkillId,
} from './data/skills';
import { LUCK_MASTERY_BONUS_PER_COIN, masteryKey, masteryLevel, masterySpeedMultiplier } from './mastery';
import { itemKey, rollQuality } from './quality';
import { addAttributeXp, addItem, addMasteryXp, addXp, removeItem } from './rewards';
import type { ActiveAction, GameState } from './state';
import type { Summary } from './summary';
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
const MINOR_ATTRIBUTE_SHARE = 0.5;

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
 * Mastery and attribute XP are per second of BASE time, so slow and fast actions train at the same pace.
 */
function finishAction(
  st: GameState,
  summary: Summary,
  key: string,
  baseSeconds: number,
  trains: { main: TrainedAttributeId; minor: TrainedAttributeId },
): void {
  addMasteryXp(st, key, baseSeconds, summary);
  addAttributeXp(st, trains.main, baseSeconds, summary);
  addAttributeXp(st, trains.minor, baseSeconds * MINOR_ATTRIBUTE_SHARE, summary);
  if (Math.random() < luckyCoinChance(st)) {
    addItem(st, LUCKY_COIN_ID, 1, summary);
    st.stats.luckyCoinsFound++;
    summary.luckyCoins++;
  }
}

function describeGathering(state: GameState, skillId: GatheringSkillId, target: string): ActionInfo | null {
  const def = GATHERING[skillId];
  const node = findNode(skillId, target);
  if (!node) return null;
  const skill = SKILLS[skillId];
  const key = masteryKey(skillId, node.id);
  const level = levelForXp(state.skills[skillId].xp);

  return {
    durationMs: node.durationMs * masterySpeedMultiplier(masteryLevel(state.mastery[key] ?? 0)),
    label: `${skill.verb} ${node.name}`,
    sprite: node.sprite,
    masteryKey: key,
    blockedReason: level < node.level ? `You need ${skill.name} level ${node.level} for ${node.name}.` : null,
    complete(st, summary) {
      addItem(st, node.itemId, 1, summary);
      addXp(st, skillId, node.xp, summary);
      if (def.rareFinds) {
        const found = rollRareFind(def.rareFinds);
        if (found) {
          addItem(st, found, 1, summary);
          summary.rareFinds.push(found);
        }
      }
      finishAction(st, summary, key, node.durationMs / 1000, def.trains);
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
    // Crafting mastery improves quality or healing instead of speed.
    durationMs: recipe.durationMs,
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
      }
      finishAction(st, summary, key, recipe.durationMs / 1000, def.trains);
    },
  };
}

export function describeAction(state: GameState, action: ActiveAction): ActionInfo | null {
  if (!(SKILL_IDS as string[]).includes(action.skill)) return null;
  return isGatheringSkill(action.skill)
    ? describeGathering(state, action.skill, action.target)
    : describeCrafting(state, action.skill, action.target);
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
  if (!target || !(SKILL_IDS as string[]).includes(skill)) return null;
  const id = skill as SkillId;
  if (isGatheringSkill(id)) {
    const node = findNode(id, target);
    return node ? { name: node.name, sprite: node.sprite } : null;
  }
  const recipe = findRecipe(id, target);
  if (!recipe) return null;
  return { name: ITEMS[recipe.outputId]?.name ?? recipe.name, sprite: recipe.sprite };
}
