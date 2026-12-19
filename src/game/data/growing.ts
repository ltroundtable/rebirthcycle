// Farming and Husbandry (Milestone 14): crops in the Garden's plots, herds in the Pasture's pens, and the
// meals they make together. Both grow by themselves while the hero does anything else.
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import { FLORA } from './alchemy';
import type { TrainedAttributeId } from './attributes';
import type { Recipe } from './crafting';
import { WOODS } from './equipment';
import type { ItemDef } from './items';
import { MEAT_ID, THICK_MEAT_ID } from './hunting';
import type { GrowingSkillId } from './skills';
import { craftMs, craftXp, TIER_STATS } from './tiers';

/**
 * How fast one plot trains, compared with a skill the hero works on (7.5%). A pen with a full herd counts
 * double, so the six plots and three pens of a finished camp each come to about 45%.
 * Mastery XP uses it too; the harvest XP below follows it, rounded.
 */
export const PLOT_SHARE = 0.075;
export const PEN_SHARE = PLOT_SHARE * 2;

/** Every harvest gives this many of whatever was sown. */
export const HARVEST_QTY = 10;
/** Foraging: share of finds that also give a seed: half the time the herb's, half the time the tier's vegetable's (v0.25.0). */
export const SEED_CHANCE = 0.25;
/** Woodcutting: share of chops that give the tree's seed (v0.25.0). */
export const TREE_SEED_CHANCE = 0.05;
/** Each harvest gives its seed back with this chance per mastery level of the crop: always at mastery 100 (v0.25.0). */
export const SEED_BACK_PER_MASTERY = 0.01;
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
    oldSeed: 'meadow_seeds', treeSeed: 'pine_cone', treeSeedName: 'Pine Cone',
    veg: 'turnip', vegName: 'Turnip', vegBlurb: 'Plain, crunchy and very filling.',
    animal: 'meadow_hen', animalName: 'Meadow Hen', animals: 'hens',
    meat: MEAT_ID, meatQty: 1, mealMeat: 1, oldCut: 'raw_hen_leg',
    goods: 'hen_egg', goodsName: 'Hen Egg', goodsBlurb: 'Still warm. Every household in town wants a few.',
    meal: 'turnip_stew', mealName: 'Turnip Stew', mealBlurb: 'Meat and turnip, simmered until it falls apart.', mealLevel: 3, heals: 40,
    growMs: 20 * MINUTE, xp: 300,
  },
  {
    oldSeed: 'marsh_seeds', treeSeed: 'birch_seeds', treeSeedName: 'Birch Seeds',
    veg: 'leek', vegName: 'Leek', vegBlurb: 'Tall, mild and happy in boggy ground.',
    animal: 'marsh_goat', animalName: 'Marsh Goat', animals: 'goats',
    meat: MEAT_ID, meatQty: 2, mealMeat: 2, oldCut: 'raw_goat_chop',
    goods: 'goat_milk', goodsName: 'Goat Milk', goodsBlurb: 'Rich, creamy and only a little grassy.',
    meal: 'leek_hotpot', mealName: 'Leek Hotpot', mealBlurb: 'Meat and leeks, baked in one pot.', mealLevel: 13, heals: 90,
    growMs: 30 * MINUTE, xp: 680,
  },
  {
    oldSeed: 'ember_seeds', treeSeed: 'acorn', treeSeedName: 'Acorn',
    veg: 'fire_pepper', vegName: 'Fire Pepper', vegBlurb: 'Hot enough to light a campfire. Nearly.',
    animal: 'ember_ox', animalName: 'Ember Ox', animals: 'oxen',
    meat: THICK_MEAT_ID, meatQty: 2, mealMeat: 1, oldCut: 'raw_ox_steak',
    goods: 'ox_wool', goodsName: 'Ox Wool', goodsBlurb: 'Combed from a shaggy winter coat. It holds its warmth for days.',
    meal: 'pepper_steak', mealName: 'Pepper Steak', mealBlurb: 'Seared thick meat under a heap of fire peppers.', mealLevel: 23, heals: 160,
    growMs: 40 * MINUTE, xp: 1360,
  },
] as const;

export const HEN_EGG_ID = 'hen_egg';
export const OMELETTE_ID = 'omelette';
export const WILD_EGG_ID = 'wild_egg';
export const BIRDS_NEST_ID = 'birds_nest';

/** Tiers of crops and animals in the game so far. */
export const GROWING_TIERS = TIERS.length;

/** A vegetable's or herb's seed (v0.25.0: a seed for every crop). */
export const seedOf = (cropItem: string) => `${cropItem}_seeds`;

/** The seeds a tier's forage spot can turn up (the herb's and the vegetable's), or none if nothing of that tier grows yet. */
export function forageSeedsForTier(tier: number): string[] {
  const t = TIERS[tier - 1];
  return t ? [seedOf(FLORA[tier - 1].herb), seedOf(t.veg)] : [];
}

/** The seed a tier's tree drops when chopped, or null if that tree can't be grown yet. */
export function treeSeedForTier(tier: number): string | null {
  return TIERS[tier - 1]?.treeSeed ?? null;
}

/** Old saves: each tier's mixed seed (before v0.25.0) and the three seeds it splits into (vegetable, herb, tree). */
export const OLD_SEEDS: Record<string, string[]> = Object.fromEntries(
  TIERS.map((t, i) => [t.oldSeed, [seedOf(t.veg), seedOf(FLORA[i].herb), t.treeSeed]]),
);

/** Old saves: each animal's cut of meat (before v0.25.0) and what it became. */
export const OLD_CUTS: Record<string, { itemId: string; qty: number }> = Object.fromEntries(
  TIERS.map((t) => [t.oldCut, { itemId: t.meat, qty: t.meatQty }]),
);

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

/** Each crop grows from its own seed (v0.25.0; one mixed seed per tier before). */
export const CROPS: CropDef[] = TIERS.flatMap((t, i): CropDef[] => {
  const flora = FLORA[i];
  const wood = WOODS[i];
  const shared = { tier: i + 1, level: TIER_STATS[i].level, growMs: t.growMs, xp: t.xp };
  return [
    { ...shared, id: t.veg, kind: 'vegetable', name: t.vegName, seedId: seedOf(t.veg), itemId: t.veg, sprite: `crop_${t.veg}` as SpriteId },
    { ...shared, id: flora.herb, kind: 'herb', name: `${flora.herbName} Bed`, seedId: seedOf(flora.herb), itemId: flora.herb, sprite: `spot_${flora.herb}` as SpriteId },
    { ...shared, id: wood.id, kind: 'tree', name: `${wood.name} Sapling`, seedId: t.treeSeed, itemId: wood.logId, sprite: `tree_${wood.id}` as SpriteId },
  ];
});

/** Every seed in the game, in tier order (bird's nests pick from these). */
export const ALL_SEEDS: string[] = CROPS.map((c) => c.seedId);

export const CROP_BY_ID: Record<string, CropDef> = Object.fromEntries(CROPS.map((c) => [c.id, c]));

/** The names of what vegetables and herbs harvest, for their seeds' names. */
const ITEM_NAME: Record<string, string> = Object.fromEntries([
  ...TIERS.map((t) => [t.veg, t.vegName]),
  ...FLORA.map((f) => [f.herb, f.herbName]),
]);

// ---- Animals ----

/** Something to raise in a pen. Each animal eats one vegetable and gives meat (v0.25.0: by its size) and goods. */
export interface AnimalDef {
  id: string;
  tier: number;
  name: string;
  /** e.g. "hens", for "7 hens". */
  plural: string;
  /** Husbandry level needed. */
  level: number;
  feedId: string;
  /** The meat each animal fed gives, and how many (v0.25.0: Meat, Thick Meat or Prime Meat, by the animal's size). */
  meatId: string;
  meatQty: number;
  /** Eggs, milk or wool (v0.20.0). Hen Eggs make Omelettes (v0.25.0); the rest only sell so far. */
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
  meatId: t.meat,
  meatQty: t.meatQty,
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
  ...CROPS.map((c) => ({
    id: c.seedId,
    name: c.kind === 'tree' ? TIERS[c.tier - 1].treeSeedName : `${ITEM_NAME[c.itemId] ?? c.name} Seeds`,
    description: `Sow it in your Garden for ${c.kind === 'tree' ? `a ${c.name}` : `${HARVEST_QTY} ${ITEM_NAME[c.itemId] ?? c.name}`} (Farming, level ${c.level}).`,
    sprite: `seed_${c.id}` as SpriteId,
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
    id: t.goods,
    name: t.goodsName,
    description: `${t.goodsBlurb} ${t.goods === HEN_EGG_ID ? 'Cooking makes two into an Omelette, or sell them from your Bank.' : 'Sell it from your Bank.'}`,
    sprite: t.goods as SpriteId,
    category: 'goods' as const,
  })),
  { id: OMELETTE_ID, name: 'Omelette', description: 'Two eggs, a hot pan and a pinch of salt.', sprite: 'omelette', category: 'food', food: { recipeId: OMELETTE_ID, heals: 30 } },
  { id: WILD_EGG_ID, name: 'Wild Egg', description: 'A speckled egg from a bird\'s nest. Enchanters will want these one day; for now it sells.', sprite: 'wild_egg', category: 'goods' },
  { id: BIRDS_NEST_ID, name: "Bird's Nest", description: 'Knocked out of a tree. Open it from your Bank: there are seeds inside, any kind at all, and now and then an egg.', sprite: 'birds_nest', category: 'special' },
];

/** One vegetable and the meat its animal gives (v0.25.0: CR0's rule, materials × their worth at the meal's level). */
export const MEAL_RECIPES: Recipe[] = [
  ...TIERS.map((t) => ({
    id: t.meal,
    name: t.mealName,
    level: t.mealLevel,
    durationMs: craftMs(t.mealLevel, 1 + t.mealMeat),
    xp: craftXp(t.mealLevel, 1 + t.mealMeat),
    inputs: [
      { itemId: t.veg, qty: 1 },
      { itemId: t.meat, qty: t.mealMeat },
    ],
    outputId: t.meal,
    sprite: t.meal as SpriteId,
    group: null,
  })),
  // Hen Eggs (v0.25.0): tier 1's time and XP, like a fish.
  { id: OMELETTE_ID, name: 'Omelette', level: 1, durationMs: TIER_STATS[0].durationMs, xp: TIER_STATS[0].xp, inputs: [{ itemId: HEN_EGG_ID, qty: 2 }], outputId: OMELETTE_ID, sprite: 'omelette', group: null },
];
