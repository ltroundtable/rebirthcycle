// Foraging flora and Alchemy (Milestone 9): herbs, toxic plants, potions and weapon poisons.
// Builds both the items and the Alchemy recipes. Numbers are first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import type { Recipe } from './crafting';
import { TIER_STATS } from './tiers';
import type { ItemDef } from './items';

/** One tier of flora: the herb a forage spot gives, and the toxic plant it sometimes turns up. */
export const FLORA = [
  { tier: 1, herb: 'sunpetal', herbName: 'Sunpetal', toxic: 'bitterweed', toxicName: 'Bitterweed', fibre: 'nettle_fibre', fibreName: 'Nettle Fibre', fibreWord: 'Nettle', logId: 'pine_log', oreId: 'copper_ore' },
  { tier: 2, herb: 'marshmint', herbName: 'Marshmint', toxic: 'bogshade', toxicName: 'Bogshade', fibre: 'reed_fibre', fibreName: 'Reed Fibre', fibreWord: 'Reed', logId: 'birch_log', oreId: 'iron_ore' },
  { tier: 3, herb: 'emberleaf', herbName: 'Emberleaf', toxic: 'ashcap', toxicName: 'Ashcap', fibre: 'ashweb_silk', fibreName: 'Ashweb Silk', fibreWord: 'Ashweb', logId: 'oak_log', oreId: 'cobalt_ore' },
  { tier: 4, herb: 'frostleaf', herbName: 'Frostleaf', toxic: 'moonshade', toxicName: 'Moonshade', fibre: 'frostcotton', fibreName: 'Frostcotton', fibreWord: 'Frostcotton', logId: 'ashwood_log', oreId: 'moonsilver_ore' },
  { tier: 5, herb: 'starbloom', herbName: 'Starbloom', toxic: 'dreadroot', toxicName: 'Dreadroot', fibre: 'starsilk', fibreName: 'Starsilk', fibreWord: 'Starsilk', logId: 'ironbark_log', oreId: 'emberite_ore' },
] as const;

/** Share of foraging actions that also turn up the tier's fibre, for Tailoring (v0.14.0). */
export const FIBRE_CHANCE = 1 / 3;

/** Share of foraging actions that also turn up the tier's toxic plant. */
export const TOXIC_CHANCE = 0.25;

const TIER_WORDS = ['Minor ', '', 'Greater ', 'Superior ', 'Grand '];

export type PotionKind = 'might' | 'ward';

export interface PotionInfo {
  kind: PotionKind;
  /** Might: +damage (0.1 = +10%). Warding: −damage taken (0.1 = −10%). */
  power: number;
  /** Fights it lasts, before Alchemy mastery. */
  fights: number;
  /** The Alchemy recipe whose mastery makes it last longer. */
  recipeId: string;
}

export interface PoisonInfo {
  /** Poison damage per second on the enemy, after each weapon hit that lands. */
  dps: number;
  /** How long one hit's poison lasts (a new hit restarts it; it doesn't stack). */
  durationMs: number;
  /** Weapon hits one coating lasts, before Alchemy mastery. */
  hits: number;
  recipeId: string;
}

const POTION_POWER = [0.1, 0.15, 0.2, 0.25, 0.3];
// Halved in v0.22.0: poison added 55-70% more kills an hour, far more than anything else.
const POISON_DPS = [1, 2.5, 4.5, 7, 10];
export const POTION_FIGHTS = 10;
export const POISON_HITS = 30;
export const POISON_DURATION_MS = 5000;
/** Alchemy mastery: each level makes what that recipe brews last 0.5% longer (+50% at 100). */
export const ALCHEMY_DURATION_BONUS_PER_LEVEL = 0.005;

export const FLORA_ITEMS: ItemDef[] = FLORA.flatMap((f) => [
  {
    id: f.herb,
    name: f.herbName,
    description: ['A bright yellow wildflower. The base of most simple brews.', 'A cool, sharp-smelling herb from the fens.', 'Warm to the touch, with leaves like embers.', 'Frost clings to it even in summer.', 'Its petals glow faintly at night.'][f.tier - 1],
    sprite: `herb_${f.herb}` as SpriteId,
    category: 'flora',
  },
  {
    id: f.toxic,
    name: f.toxicName,
    description: ['A bitter, scraggly weed. Don\'t eat it.', 'A dark marsh plant that numbs the fingers.', 'A grey cave fungus that stings to touch.', 'Pale and beautiful, and deadly.', 'A black, twisted root. Even animals avoid it.'][f.tier - 1],
    sprite: `toxic_${f.toxic}` as SpriteId,
    category: 'flora',
  },
  {
    id: f.fibre,
    name: f.fibreName,
    description: ['Tough stalks of nettle, stripped into thread.', 'Long marsh reeds, split and dried.', 'Fine grey silk from cave webs. It never burns.', 'Fluffy white bolls that never melt.', 'Thread that glitters like the night sky.'][f.tier - 1] + ' Tailoring weaves it into clothes for healers.',
    sprite: `fibre_${f.fibre}` as SpriteId,
    category: 'flora',
  },
]);

export const ALCHEMY_ITEMS: ItemDef[] = [];
export const ALCHEMY_RECIPES: Recipe[] = [];

FLORA.forEach((f, i) => {
  const stats = TIER_STATS[i];
  const word = TIER_WORDS[i];
  // Bigger brews take a bit longer; XP is about 3/4 of what gathering the materials gave (like Smithing).
  const timing = (materials: number) => ({ durationMs: Math.round(stats.durationMs * (0.5 + 0.25 * materials)), xp: Math.round(stats.xp * materials * 0.75) });

  const might = `potion_might_${f.tier}`;
  ALCHEMY_ITEMS.push({
    id: might,
    name: `${word}Potion of Might`,
    description: 'Drink it before a fight to hit harder.',
    sprite: `potion_might_${f.tier}` as SpriteId,
    category: 'potions',
    potion: { kind: 'might', power: POTION_POWER[i], fights: POTION_FIGHTS, recipeId: might },
  });
  ALCHEMY_RECIPES.push({
    id: might,
    name: `${word}Potion of Might`,
    level: stats.level,
    ...timing(3),
    inputs: [{ itemId: f.herb, qty: 2 }, { itemId: f.logId, qty: 1 }],
    outputId: might,
    sprite: might as SpriteId,
    group: f.herbName,
  });

  const ward = `potion_ward_${f.tier}`;
  ALCHEMY_ITEMS.push({
    id: ward,
    name: `${word}Potion of Warding`,
    description: 'Drink it before a fight to take less damage.',
    sprite: `potion_ward_${f.tier}` as SpriteId,
    category: 'potions',
    potion: { kind: 'ward', power: POTION_POWER[i], fights: POTION_FIGHTS, recipeId: ward },
  });
  ALCHEMY_RECIPES.push({
    id: ward,
    name: `${word}Potion of Warding`,
    level: stats.level + 5,
    ...timing(3),
    inputs: [{ itemId: f.herb, qty: 2 }, { itemId: f.oreId, qty: 1 }],
    outputId: ward,
    sprite: ward as SpriteId,
    group: f.herbName,
  });

  const poison = `poison_${f.toxic}`;
  ALCHEMY_ITEMS.push({
    id: poison,
    name: `${f.toxicName} Poison`,
    description: 'Coat your weapon with it: hits poison the enemy, and poison ignores armor and magic resistance.',
    sprite: `poison_${f.toxic}` as SpriteId,
    category: 'potions',
    poison: { dps: POISON_DPS[i], durationMs: POISON_DURATION_MS, hits: POISON_HITS, recipeId: poison },
  });
  ALCHEMY_RECIPES.push({
    id: poison,
    name: `${f.toxicName} Poison`,
    level: stats.level + 10,
    ...timing(3),
    inputs: [{ itemId: f.toxic, qty: 2 }, { itemId: f.herb, qty: 1 }],
    outputId: poison,
    sprite: poison as SpriteId,
    group: f.herbName,
  });
});
