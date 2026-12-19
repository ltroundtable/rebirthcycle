// Foraging flora and Alchemy (Milestone 9; reworked in v0.25.0): herbs, toxic plants, bottles, potions and poisons.
// Builds both the items and the Alchemy recipes.

import type { SpriteId } from '../../art/spriteData';
import type { Recipe } from './crafting';
import { craftMs, craftXp, TIER_STATS } from './tiers';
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

// ---- Alchemy (v0.25.0, rework point CR4) ----
// Two kinds of potion. Skill potions help two partnered skills with a small buff each (never just "faster" or
// "more"); combat potions help in fights, the Poison among them. Each plant makes one potion, and the bottle it's
// poured into sets the strength: Vial, Flask, Bottle, Decanter, Jug. The hero carries one of each kind.

export type CombatPotionKind = 'might' | 'ward' | 'poison';
export type SkillPotionKind = 'angler' | 'forgefire' | 'gatherer';
/** Kept for older code. */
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

export interface SkillPotionInfo {
  kind: SkillPotionKind;
  /** The two skills it helps. */
  skills: readonly [string, string];
  /** 1 (Vial) to 5 (Jug): each size adds one step of its buffs. */
  size: number;
  /** Actions of its skills it lasts, before Alchemy mastery. */
  actions: number;
  recipeId: string;
}

/** Alchemy mastery: each level makes what that recipe brews last 0.5% longer (+50% at 100). */
export const ALCHEMY_DURATION_BONUS_PER_LEVEL = 0.005;
export const POTION_FIGHTS = 10;
export const POISON_HITS = 30;
export const POISON_DURATION_MS = 5000;
export const SKILL_POTION_ACTIONS = 100;

/** The five bottles: the Alchemy level to blow them, how many one Glass makes (or how much Glass one takes), and the plants to fill them. */
export const BOTTLES = [
  { size: 1, id: 'vial', name: 'Vial', level: 1, glass: 1, makes: 5, plants: 2 },
  { size: 2, id: 'flask', name: 'Flask', level: 20, glass: 1, makes: 2, plants: 3 },
  { size: 3, id: 'bottle', name: 'Bottle', level: 40, glass: 1, makes: 1, plants: 4 },
  { size: 4, id: 'decanter', name: 'Decanter', level: 60, glass: 2, makes: 1, plants: 5 },
  { size: 5, id: 'jug', name: 'Jug', level: 80, glass: 3, makes: 1, plants: 6 },
] as const;
export const bottleId = (size: number) => `glass_${BOTTLES[size - 1].id}`;

/** Combat potions' strength by bottle size: Might and Warding's share, the Poison's damage a second. */
const POTION_POWER = [0.1, 0.2, 0.3, 0.4, 0.5];
// Poison follows the enemies' strength at each bottle's level (tiers 1, 3, 5, 7 and 9).
const POISON_DPS = [1, 4.5, 10, 18, 29];

/** Skill potions: each size adds this much to each buff. */
export const SKILL_POTION = {
  /** Fishing's treasure, Mining's gems, Foraging's seeds and toxic plants: +25% of their chance per size. */
  findShare: 0.25,
  /** Cooking: burn chance this many points lower per size. */
  burnPoints: 0.05,
  /** Smithing: quality rolls as if mastery were this many levels higher per size. */
  qualityLevels: 5,
  /** Alchemy: brews made while it's active last this much longer per size. */
  brewShare: 0.1,
};

interface PotionLine {
  effect: CombatPotionKind | SkillPotionKind;
  /** The plant it's brewed from. */
  plant: string;
  plantTier: number;
  name: string;
  /** "Might", for "Vial of Might". */
  word: string;
  skills?: readonly [string, string];
  blurb: string;
}

/** The potions the plants in the game make so far (tiers 1–3). Later plants bring the rest (see DESIGN.md). */
const LINES: PotionLine[] = [
  { effect: 'might', plant: 'sunpetal', plantTier: 1, name: 'Might', word: 'Might', blurb: 'Drink it before a fight to hit harder (weapons and spells).' },
  { effect: 'poison', plant: 'bitterweed', plantTier: 1, name: 'Poison', word: 'Poison', blurb: 'Coat your weapon with it: hits poison the enemy, and poison ignores armor and magic resistance.' },
  { effect: 'ward', plant: 'bogshade', plantTier: 2, name: 'Warding', word: 'Warding', blurb: 'Drink it before a fight to take less damage.' },
  { effect: 'angler', plant: 'marshmint', plantTier: 2, name: "Angler's Brew", word: "Angler's Brew", skills: ['fishing', 'cooking'], blurb: 'A skill potion for Fishing (more treasure) and Cooking (less burning).' },
  { effect: 'forgefire', plant: 'emberleaf', plantTier: 3, name: 'Forgefire Tonic', word: 'Forgefire Tonic', skills: ['mining', 'smithing'], blurb: 'A skill potion for Mining (more gems) and Smithing (better quality).' },
  { effect: 'gatherer', plant: 'ashcap', plantTier: 3, name: "Gatherer's Draught", word: "Gatherer's Draught", skills: ['foraging', 'alchemy'], blurb: 'A skill potion for Foraging (more seeds and toxic plants) and Alchemy (brews that last longer).' },
];

/** A potion's item id, e.g. "vial_of_might". */
export const potionId = (size: number, effect: string) => `${BOTTLES[size - 1].id}_of_${effect}`;

export const ALCHEMY_ITEMS: ItemDef[] = [];
export const ALCHEMY_RECIPES: Recipe[] = [];

// The bottles, blown from Glass (CA1).
for (const b of BOTTLES) {
  ALCHEMY_ITEMS.push({
    id: bottleId(b.size),
    name: `Glass ${b.name}`,
    description: `An empty ${b.name.toLowerCase()}, for ${b.plants} plants' worth of potion. The bigger the bottle, the stronger the brew.`,
    sprite: `bottle_${b.id}` as SpriteId,
    category: 'building',
  });
  ALCHEMY_RECIPES.push({
    id: bottleId(b.size),
    name: `Glass ${b.name}${b.makes > 1 ? 's' : ''}`,
    level: b.level,
    durationMs: craftMs(b.level, b.glass),
    xp: craftXp(b.level, b.glass),
    inputs: [{ itemId: 'glass', qty: b.glass }],
    outputId: bottleId(b.size),
    outputQty: b.makes,
    sprite: `bottle_${b.id}` as SpriteId,
    group: 'Bottles',
  });
}

for (const line of LINES) {
  for (const b of BOTTLES) {
    const id = potionId(b.size, line.effect);
    const level = Math.max(b.level, TIER_STATS[line.plantTier - 1].level);
    const item: ItemDef = { id, name: `${b.name} of ${line.word}`, description: line.blurb, sprite: `${b.id}_${line.effect}` as SpriteId, category: 'potions' };
    if (line.effect === 'might' || line.effect === 'ward') item.potion = { kind: line.effect, power: POTION_POWER[b.size - 1], fights: POTION_FIGHTS, recipeId: id };
    else if (line.effect === 'poison') item.poison = { dps: POISON_DPS[b.size - 1], durationMs: POISON_DURATION_MS, hits: POISON_HITS, recipeId: id };
    else item.skillPotion = { kind: line.effect, skills: line.skills!, size: b.size, actions: SKILL_POTION_ACTIONS, recipeId: id };
    ALCHEMY_ITEMS.push(item);
    ALCHEMY_RECIPES.push({
      id,
      name: item.name,
      level,
      durationMs: craftMs(level, b.plants + 1),
      xp: craftXp(level, b.plants + 1),
      inputs: [{ itemId: line.plant, qty: b.plants }, { itemId: bottleId(b.size), qty: 1 }],
      outputId: id,
      sprite: item.sprite,
      group: b.name,
    });
  }
}

ALCHEMY_RECIPES.sort((a, b) => a.level - b.level);

/** Old saves: the potions and poisons before v0.25.0 and what they became, by strength rounded up (tier 1 → Vial, 2–3 → Flask, 4–5 → Bottle). */
export const OLD_BREWS: Record<string, string> = (() => {
  const sizeFor = (tier: number) => (tier === 1 ? 1 : tier <= 3 ? 2 : 3);
  const map: Record<string, string> = {};
  FLORA.forEach((f) => {
    map[`potion_might_${f.tier}`] = potionId(sizeFor(f.tier), 'might');
    map[`potion_ward_${f.tier}`] = potionId(sizeFor(f.tier), 'ward');
    map[`poison_${f.toxic}`] = potionId(sizeFor(f.tier), 'poison');
  });
  return map;
})();
