// Farming and Husbandry (Milestone 14): crops in the Garden's plots, herds in the Pasture's pens, and the
// meals they make together. Both grow by themselves while the hero does anything else.
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import { FLORA } from './alchemy';
import type { TrainedAttributeId } from './attributes';
import type { Recipe } from './crafting';
import { WOODS } from './equipment';
import type { ItemDef } from './items';
import type { GrowingSkillId } from './skills';
import { TIER_STATS } from './tiers';

/**
 * How fast one plot trains, compared with a skill the hero works on (7.5%). A pen with a full herd counts
 * double, so the six plots and three pens of a finished camp each come to about 45%.
 * Mastery XP uses it too; the harvest XP below follows it, rounded.
 */
export const PLOT_SHARE = 0.075;
export const PEN_SHARE = PLOT_SHARE * 2;

/** Every harvest gives this many of whatever was sown. */
export const HARVEST_QTY = 10;
/** Foraging: share of finds that also give a seed of that tier. */
export const SEED_CHANCE = 0.25;
/** A new herd starts with this many animals, and each meal adds one more up to the full herd. */
export const HERD_START = 3;
export const HERD_FULL = 10;

/** The most plots and pens a camp can have (Garden and Pasture level 3). */
export const MAX_PLOTS = 6;
export const MAX_PENS = 3;

const MINUTE = 60_000;

/** One tier of growing. Later tiers come with their areas. */
const TIERS = [
  {
    seed: 'meadow_seeds', seedName: 'Meadow Seeds', seedBlurb: 'A handful of mixed seeds from the meadow.',
    veg: 'turnip', vegName: 'Turnip', vegBlurb: 'Plain, crunchy and very filling.',
    animal: 'meadow_hen', animalName: 'Meadow Hen', animals: 'hens',
    cut: 'raw_hen_leg', cutName: 'Raw Hen Leg', cutBlurb: 'A plump leg from a well-fed hen. Needs cooking.',
    goods: 'hen_egg', goodsName: 'Hen Egg', goodsBlurb: 'Still warm. Every household in town wants a few.',
    meal: 'turnip_stew', mealName: 'Turnip Stew', mealBlurb: 'Hen and turnip, simmered until it falls apart.', mealLevel: 3, heals: 40,
    growMs: 20 * MINUTE, xp: 300,
  },
  {
    seed: 'marsh_seeds', seedName: 'Marsh Seeds', seedBlurb: 'Mixed seeds that like their feet wet.',
    veg: 'leek', vegName: 'Leek', vegBlurb: 'Tall, mild and happy in boggy ground.',
    animal: 'marsh_goat', animalName: 'Marsh Goat', animals: 'goats',
    cut: 'raw_goat_chop', cutName: 'Raw Goat Chop', cutBlurb: 'Lean meat on the bone. Needs cooking.',
    goods: 'goat_milk', goodsName: 'Goat Milk', goodsBlurb: 'Rich, creamy and only a little grassy.',
    meal: 'leek_hotpot', mealName: 'Leek Hotpot', mealBlurb: 'Goat chops and leeks, baked in one pot.', mealLevel: 13, heals: 90,
    growMs: 30 * MINUTE, xp: 680,
  },
  {
    seed: 'ember_seeds', seedName: 'Ember Seeds', seedBlurb: 'Mixed seeds, warm to the touch.',
    veg: 'fire_pepper', vegName: 'Fire Pepper', vegBlurb: 'Hot enough to light a campfire. Nearly.',
    animal: 'ember_ox', animalName: 'Ember Ox', animals: 'oxen',
    cut: 'raw_ox_steak', cutName: 'Raw Ox Steak', cutBlurb: 'A thick, heavy steak. Needs cooking.',
    goods: 'ox_wool', goodsName: 'Ox Wool', goodsBlurb: 'Combed from a shaggy winter coat. It holds its warmth for days.',
    meal: 'pepper_steak', mealName: 'Pepper Steak', mealBlurb: 'Seared ox under a heap of fire peppers.', mealLevel: 23, heals: 160,
    growMs: 40 * MINUTE, xp: 1360,
  },
] as const;

/** Tiers of crops and animals in the game so far. */
export const GROWING_TIERS = TIERS.length;

/** The seed a tier's forage spot can turn up, or null if nothing of that tier can be grown yet. */
export function seedIdForTier(tier: number): string | null {
  return TIERS[tier - 1]?.seed ?? null;
}

// ---- Crops ----

/** Something to sow in a plot. */
export interface CropDef {
  id: string;
  tier: number;
  kind: 'vegetable' | 'herb' | 'tree';
  name: string;
  /** Farming level needed. */
  level: number;
  seedId: string;
  /** What a harvest gives (HARVEST_QTY of it). */
  itemId: string;
  growMs: number;
  xp: number;
  /** The plot when it's nearly ready. */
  sprite: SpriteId;
}

/** One kind of seed per tier grows that tier's vegetable, herb or tree (decided 2026-12-16). */
export const CROPS: CropDef[] = TIERS.flatMap((t, i): CropDef[] => {
  const flora = FLORA[i];
  const wood = WOODS[i];
  const shared = { tier: i + 1, level: TIER_STATS[i].level, seedId: t.seed, growMs: t.growMs, xp: t.xp };
  return [
    { ...shared, id: t.veg, kind: 'vegetable', name: t.vegName, itemId: t.veg, sprite: `crop_${t.veg}` as SpriteId },
    { ...shared, id: flora.herb, kind: 'herb', name: `${flora.herbName} Bed`, itemId: flora.herb, sprite: `spot_${flora.herb}` as SpriteId },
    { ...shared, id: wood.id, kind: 'tree', name: `${wood.name} Sapling`, itemId: wood.logId, sprite: `tree_${wood.id}` as SpriteId },
  ];
});

export const CROP_BY_ID: Record<string, CropDef> = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// ---- Animals ----

/** Something to raise in a pen. Each animal eats one vegetable and gives one cut of meat and something to sell in town. */
export interface AnimalDef {
  id: string;
  tier: number;
  name: string;
  /** e.g. "hens", for "7 hens". */
  plural: string;
  /** Husbandry level needed. */
  level: number;
  feedId: string;
  cutId: string;
  /** Eggs, milk or wool (v0.20.0): only good for selling so far. */
  goodsId: string;
  growMs: number;
  /** Husbandry XP for each animal fed. A full herd gives twice what a harvest gives. */
  xpEach: number;
  sprite: SpriteId;
}

export const ANIMALS_RAISED: AnimalDef[] = TIERS.map((t, i) => ({
  id: t.animal,
  tier: i + 1,
  name: t.animalName,
  plural: t.animals,
  level: TIER_STATS[i].level,
  feedId: t.veg,
  cutId: t.cut,
  goodsId: t.goods,
  growMs: t.growMs,
  xpEach: (t.xp * 2) / HERD_FULL,
  sprite: `${t.animal.replace(/^\w+?_/, 'animal_')}` as SpriteId,
}));

export const RAISED_BY_ID: Record<string, AnimalDef> = Object.fromEntries(ANIMALS_RAISED.map((a) => [a.id, a]));

/** Attributes trained, like any other skill: main gets a third of the skill XP, minor a sixth. */
export const GROWING_TRAINS: Record<GrowingSkillId, { main: TrainedAttributeId; minor: TrainedAttributeId }> = {
  farming: { main: 'con', minor: 'wis' },
  husbandry: { main: 'wis', minor: 'con' },
};

// ---- Items and meals ----

export const GROWING_ITEMS: ItemDef[] = [
  ...TIERS.map((t) => ({
    id: t.meal,
    name: t.mealName,
    description: t.mealBlurb,
    sprite: t.meal as SpriteId,
    category: 'food' as const,
    food: { recipeId: t.meal, heals: t.heals },
  })),
  ...TIERS.map((t) => ({
    id: t.seed,
    name: t.seedName,
    description: `${t.seedBlurb} Sow them in your Garden for vegetables, herbs or trees (Farming).`,
    sprite: t.seed as SpriteId,
    category: 'crops' as const,
  })),
  ...TIERS.map((t) => ({
    id: t.veg,
    name: t.vegName,
    description: `${t.vegBlurb} Feeds ${t.animals} (Husbandry) and goes into meals (Cooking).`,
    sprite: t.veg as SpriteId,
    category: 'crops' as const,
  })),
  ...TIERS.map((t) => ({
    id: t.cut,
    name: t.cutName,
    description: t.cutBlurb,
    sprite: t.cut as SpriteId,
    category: 'meat' as const,
  })),
  ...TIERS.map((t) => ({
    id: t.goods,
    name: t.goodsName,
    description: `${t.goodsBlurb} Sell it from your Bank.`,
    sprite: t.goods as SpriteId,
    category: 'goods' as const,
  })),
];

/** One vegetable and one cut of meat. Like the other two-material crafts, they pay 1.5 times a fish's XP. */
export const MEAL_RECIPES: Recipe[] = TIERS.map((t, i) => ({
  id: t.meal,
  name: t.mealName,
  level: t.mealLevel,
  durationMs: TIER_STATS[i].durationMs,
  xp: Math.round(TIER_STATS[i].xp * 1.5),
  inputs: [
    { itemId: t.veg, qty: 1 },
    { itemId: t.cut, qty: 1 },
  ],
  outputId: t.meal,
  sprite: t.meal as SpriteId,
  group: null,
}));
