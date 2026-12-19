import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import { ALCHEMY_RECIPES } from './alchemy';
import { CONSTRUCTION_RECIPES } from './construction';
import { MEAL_RECIPES } from './growing';
import { LEATHERWORKING_RECIPES, MEAT_RECIPES, STUD_RECIPES, TAILORING_RECIPES } from './hunting';
import { ENCHANTING_RECIPES, SMITHING_RECIPES } from './equipment';
import { JEWELCRAFTING_RECIPES } from './jewelry';
import { WOODWORKING_RECIPES } from './woodworking';
import { TIER_STATS } from './gathering';
import type { CraftingSkillId } from './skills';

export interface RecipeInput {
  itemId: string;
  qty: number;
}

/** Something a crafting skill makes from materials. */
export interface Recipe {
  id: string;
  /** Used in "Smithing Copper Sword" / "Cooking Shiner". */
  name: string;
  level: number;
  durationMs: number;
  xp: number;
  inputs: RecipeInput[];
  /** Base item id made (smithed gear also rolls a quality). */
  outputId: string;
  /** How many one craft makes (v0.25.0: planks by the wood's tier, studs, vials and flasks). 1 if unset. */
  outputQty?: number;
  sprite: SpriteId;
  /** Tab the recipe is listed under, e.g. the metal for Smithing. */
  group: string | null;
}

export interface CraftingDef {
  skill: CraftingSkillId;
  recipes: Recipe[];
  /** Attributes trained: main gets 1 XP per base second, minor gets half. */
  trains: { main: TrainedAttributeId; minor: TrainedAttributeId };
  /**
   * What recipe mastery does here (instead of speed):
   * - quality: better odds of Fine/Superior/Masterwork (Smithing)
   * - healing: the food heals more, up to +20% at mastery 100 (Cooking)
   * - duration: potions and poisons last longer, up to +50% at mastery 100 (Alchemy)
   * - extra: up to a 20% chance of a free extra one at mastery 100 (planks and bricks, Construction)
   */
  masteryEffect: 'quality' | 'healing' | 'duration' | 'extra';
  /** Whether a recipe can fail into Burnt Food (Cooking). */
  burns: boolean;
}

const FISH: [string, string][] = [
  ['shiner', 'Shiner'],
  ['trout', 'Trout'],
  ['pike', 'Pike'],
  ['glass_eel', 'Glass Eel'],
  ['ember_koi', 'Ember Koi'],
];

/** The three meats, fish, meals (v0.19.0) and the Omelette (v0.25.0), in level order. */
const COOKING_RECIPES: Recipe[] = [...MEAT_RECIPES, ...FISH.map(([id, name], tier) => ({
  id,
  name,
  level: TIER_STATS[tier].level,
  durationMs: TIER_STATS[tier].durationMs,
  xp: TIER_STATS[tier].xp,
  inputs: [{ itemId: `raw_${id}`, qty: 1 }],
  outputId: `cooked_${id}`,
  sprite: `cooked_${id}` as SpriteId,
  group: null,
})), ...MEAL_RECIPES].sort((a, b) => a.level - b.level);

export const CRAFTING: Record<CraftingSkillId, CraftingDef> = {
  smithing: {
    skill: 'smithing',
    // Studs (v0.25.0) sit in their metal's tab, before its gear.
    recipes: [...STUD_RECIPES, ...SMITHING_RECIPES].sort((a, b) => a.level - b.level),
    trains: { main: 'str', minor: 'int' },
    masteryEffect: 'quality',
    burns: false,
  },
  cooking: {
    skill: 'cooking',
    recipes: COOKING_RECIPES,
    trains: { main: 'con', minor: 'dex' },
    masteryEffect: 'healing',
    burns: true,
  },
  enchanting: {
    skill: 'enchanting',
    recipes: ENCHANTING_RECIPES,
    trains: { main: 'int', minor: 'wis' },
    masteryEffect: 'quality',
    burns: false,
  },
  jewelcrafting: {
    skill: 'jewelcrafting',
    recipes: JEWELCRAFTING_RECIPES,
    trains: { main: 'dex', minor: 'wis' },
    masteryEffect: 'quality',
    burns: false,
  },
  woodworking: {
    skill: 'woodworking',
    recipes: WOODWORKING_RECIPES,
    trains: { main: 'str', minor: 'dex' },
    masteryEffect: 'quality',
    burns: false,
  },
  leatherworking: {
    skill: 'leatherworking',
    recipes: LEATHERWORKING_RECIPES,
    trains: { main: 'dex', minor: 'con' },
    masteryEffect: 'quality',
    burns: false,
  },
  tailoring: {
    skill: 'tailoring',
    recipes: TAILORING_RECIPES,
    trains: { main: 'int', minor: 'dex' },
    masteryEffect: 'quality',
    burns: false,
  },
  // Construction (Milestone 13): only its planks and bricks are recipes. The buildings are in construction.ts.
  construction: {
    skill: 'construction',
    recipes: CONSTRUCTION_RECIPES,
    trains: { main: 'con', minor: 'str' },
    masteryEffect: 'extra',
    burns: false,
  },
  alchemy: {
    skill: 'alchemy',
    recipes: ALCHEMY_RECIPES,
    trains: { main: 'int', minor: 'wis' },
    masteryEffect: 'duration',
    burns: false,
  },
};

export function findRecipe(skill: CraftingSkillId, recipeId: string): Recipe | undefined {
  return CRAFTING[skill].recipes.find((r) => r.id === recipeId);
}

export const BURNT_FISH_ID = 'burnt_fish';

/** 40% at (or below) the recipe's level, 4% less per level above it, gone 10 levels later (a tier). */
export function burnChance(cookingLevel: number, recipeLevel: number): number {
  const above = Math.max(0, cookingLevel - recipeLevel);
  return Math.max(0, 0.4 - 0.04 * above);
}

/** Cooking mastery: each level makes that food heal 0.2% more (+20% at mastery 100). */
export const COOKING_HEAL_BONUS_PER_LEVEL = 0.002;
