// Construction (Milestone 13): planks and bricks, and the camp buildings they raise. The Garden and the
// Pasture joined in Milestone 14, for Farming and Husbandry.
// The camp starts over with each life (decided 2026-12-16). Numbers are first guesses; a balance
// pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import { FLORA } from './alchemy';
import type { Recipe, RecipeInput } from './crafting';
import { WOODS } from './equipment';
import { hideForTier } from './hunting';
import type { ItemDef } from './items';
import { craftMs, craftXp, RICH_CHANCE, TIER_STATS } from './tiers';

/** Stone and Sand (v0.25.0): tier 1 items from Mining's Stone vein and Sand Pit, and from stone and sand spots while exploring. */
export const STONE_ID = 'stone';
export const SAND_ID = 'sand';
export const BRICK_ID = 'brick';
export const GLASS_ID = 'glass';
/** One Plank for every wood (v0.25.0; a plank per wood before). Better wood gives more: a log saws into its tier in planks. */
export const PLANK_ID = 'plank';
/** Kept for older code: every wood's planks are the one Plank now. */
export const plankId = (_tier: number) => PLANK_ID;
/** Planks one log of a tier's wood saws into. */
export const planksPerLog = (tier: number) => tier;
/** Old saves: each wood's own plank (before v0.25.0) and how many Planks it's worth (the 2 logs that went into it). */
export const OLD_PLANKS: Record<string, number> = Object.fromEntries(WOODS.map((w, i) => [`${w.id}_plank`, 2 * planksPerLog(i + 1)]));

const STONE_PER_BRICK = 2;
const SAND_PER_GLASS = 2;

export const CONSTRUCTION_ITEMS: ItemDef[] = [
  { id: PLANK_ID, name: 'Plank', description: 'A sawn board. Better wood saws into more of them. Builds up the camp (Construction).', sprite: 'plank_pine', category: 'building' },
  { id: STONE_ID, name: 'Stone', description: 'Rubble from the mine. Construction turns it into bricks.', sprite: 'stone', category: 'building' },
  { id: BRICK_ID, name: 'Brick', description: 'Squared, stacked and ready to build with (Construction).', sprite: 'brick', category: 'building' },
  { id: SAND_ID, name: 'Sand', description: 'Fine sand from the water\'s edge. Construction melts it into glass.', sprite: 'sand', category: 'building' },
  { id: GLASS_ID, name: 'Glass', description: 'Clear, if a little bubbly. Alchemy blows it into bottles.', sprite: 'glass', category: 'building' },
];

// v0.25.0 (CR0): every recipe's XP is its materials × what one is worth at its level (tiers.ts).

/** Sawing: 1 log into as many Planks as the wood's tier, at the wood's level. Each wood keeps its own mastery. */
const PLANK_RECIPES: Recipe[] = WOODS.map((w, i) => ({
  id: `${w.id}_plank`,
  name: `${w.name} Planks`,
  level: TIER_STATS[i].level,
  durationMs: craftMs(TIER_STATS[i].level, 1),
  xp: craftXp(TIER_STATS[i].level, 1),
  inputs: [{ itemId: w.logId, qty: 1 }],
  outputId: PLANK_ID,
  outputQty: planksPerLog(i + 1),
  sprite: `plank_${w.id}` as SpriteId,
  group: 'Materials',
}));

const BRICK_RECIPE: Recipe = {
  id: BRICK_ID,
  name: 'Brick',
  level: 1,
  durationMs: craftMs(1, STONE_PER_BRICK),
  xp: craftXp(1, STONE_PER_BRICK),
  inputs: [{ itemId: STONE_ID, qty: STONE_PER_BRICK }],
  outputId: BRICK_ID,
  sprite: 'brick',
  group: 'Materials',
};

const GLASS_RECIPE: Recipe = {
  id: GLASS_ID,
  name: 'Glass',
  level: 1,
  durationMs: craftMs(1, SAND_PER_GLASS),
  xp: craftXp(1, SAND_PER_GLASS),
  inputs: [{ itemId: SAND_ID, qty: SAND_PER_GLASS }],
  outputId: GLASS_ID,
  sprite: 'glass',
  group: 'Materials',
};

/** Pine Planks, Brick and Glass first (all level 1), then the other woods. */
export const CONSTRUCTION_RECIPES: Recipe[] = [PLANK_RECIPES[0], BRICK_RECIPE, GLASS_RECIPE, ...PLANK_RECIPES.slice(1)];

/** Building time and XP: the old crafting rule by the building's tier, so they're unchanged by v0.25.0. */
const workMs = (tier: number, materials: number) => Math.round(TIER_STATS[tier - 1].durationMs * (0.5 + 0.25 * materials));
const workXp = (tier: number, materials: number) => Math.round(TIER_STATS[tier - 1].xp * materials * 0.75);

/** Plank and brick mastery: each level adds this chance of a free extra one (+20% at mastery 100). */
export const EXTRA_CHANCE_PER_LEVEL = 0.002;

// ---- Buildings ----

export type BuildingId = 'shelter' | 'garden' | 'cookfire' | 'workbench' | 'pasture' | 'storehouse' | 'lookout' | 'trophy_hall';

/** Each building has a level per tier of areas in the game. Later areas bring more. */
export const BUILDING_LEVELS = 3;

export interface BuildingDef {
  id: BuildingId;
  name: string;
  /** Construction levels after the tier's own level. */
  levelOffset: number;
  /** Planks for level 1 before v0.25.0. Level 2 took half as much again, level 3 twice as much (see buildingInputs). */
  planks: number;
  bricks: number;
  other: { kind: 'hide' | 'ore' | 'fibre'; qty: number; use: string } | null;
  /** What each level gives (see `effect`): a share, a chance, or a number of plots or pens. */
  values: number[];
  effect(value: number): string;
  blurb: string;
}

const pct = (n: number) => `${Math.round(n * 10_000) / 100}%`;

export const BUILDINGS: BuildingDef[] = [
  {
    id: 'shelter',
    name: 'Shelter',
    levelOffset: 0,
    planks: 30,
    bricks: 10,
    other: { kind: 'hide', qty: 20, use: 'for the roof' },
    values: [0.005, 0.0075, 0.01],
    effect: (v) => `Heals an extra ${pct(v)} of max HP a second at camp`,
    blurb: 'Somewhere dry to rest.',
  },
  {
    id: 'garden',
    name: 'Garden',
    levelOffset: 1,
    planks: 20,
    bricks: 0,
    other: { kind: 'fibre', qty: 10, use: 'for netting and string' },
    values: [2, 4, 6],
    effect: (v) => `Room for ${v} plots of crops (Farming)`,
    blurb: 'Raised beds, good soil and something to keep the birds off.',
  },
  {
    id: 'cookfire',
    name: 'Cookfire',
    levelOffset: 2,
    planks: 0,
    bricks: 40,
    other: { kind: 'ore', qty: 20, use: 'for the grate and pot' },
    values: [0.05, 0.1, 0.15],
    effect: (v) => `${pct(v)} chance to cook an extra portion`,
    blurb: 'A proper hearth with a pot over it.',
  },
  {
    id: 'workbench',
    name: 'Workbench',
    levelOffset: 4,
    planks: 40,
    bricks: 0,
    other: { kind: 'ore', qty: 20, use: 'for nails and a vise' },
    values: [0.03, 0.06, 0.09],
    effect: (v) => `${pct(v)} chance that crafting uses up no materials`,
    blurb: 'Measure twice, waste nothing.',
  },
  {
    id: 'pasture',
    name: 'Pasture',
    levelOffset: 5,
    planks: 20,
    bricks: 10,
    other: null,
    values: [1, 2, 3],
    effect: (v) => `Room for ${v} ${v === 1 ? 'pen' : 'pens'} of animals (Husbandry)`,
    blurb: 'A fence, a trough and some very patient animals.',
  },
  {
    id: 'storehouse',
    name: 'Storehouse',
    levelOffset: 6,
    planks: 20,
    bricks: 20,
    other: { kind: 'fibre', qty: 20, use: 'for rope and sacks' },
    values: [0.03, 0.06, 0.09],
    effect: (v) => `${pct(v)} chance of double materials when gathering`,
    blurb: 'Nothing gets left behind for want of a shelf.',
  },
  {
    id: 'lookout',
    name: 'Lookout',
    levelOffset: 9,
    planks: 40,
    bricks: 0,
    other: { kind: 'fibre', qty: 20, use: 'for a rope ladder' },
    values: [0.02, 0.04, 0.06],
    effect: (v) => `${pct(RICH_CHANCE + v)} of the spots you find are rich (${pct(RICH_CHANCE)} without it)`,
    blurb: 'From up here you can see where the good spots are.',
  },
  // v0.26.0 (EX5): each level opens a region's shelf for its elites' and boss's trophies (see trophies.ts).
  {
    id: 'trophy_hall',
    name: 'Trophy Hall',
    levelOffset: 8,
    planks: 30,
    bricks: 20,
    other: null,
    values: [1, 2, 3],
    effect: (v) => `Shelves for ${['Greenmeadow', 'Greenmeadow and Mirewood', 'Greenmeadow, Mirewood and Cinder'][v - 1]}'s trophies`,
    blurb: 'Somewhere to put the things you took off the things you beat.',
  },
];

export const BUILDING_IDS: BuildingId[] = BUILDINGS.map((b) => b.id);
export const BUILDING_BY_ID = Object.fromEntries(BUILDINGS.map((b) => [b.id, b])) as Record<BuildingId, BuildingDef>;

export function isBuildingId(id: string): id is BuildingId {
  return id in BUILDING_BY_ID;
}

const COST_MULTIPLIER = [1, 1.5, 2];

/** Construction level needed to raise a building to `level`. */
export function buildingSkillLevel(def: BuildingDef, level: number): number {
  return TIER_STATS[level - 1].level + def.levelOffset;
}

/**
 * Materials to raise a building to `level`, from the matching tier. Since v0.25.0 every level takes Planks: as many
 * as its tier's wood would saw into from the logs it took before (2 logs a plank), so 2 × the tier per old plank.
 */
export function buildingInputs(def: BuildingDef, level: number): RecipeInput[] {
  const m = COST_MULTIPLIER[level - 1];
  const tier = FLORA[level - 1];
  const ids = { hide: hideForTier(level), ore: tier.oreId, fibre: tier.fibre };
  return [
    { itemId: PLANK_ID, qty: def.planks * m * 2 * planksPerLog(level) },
    { itemId: BRICK_ID, qty: def.bricks * m },
    ...(def.other ? [{ itemId: ids[def.other.kind], qty: def.other.qty * m }] : []),
  ].filter((i) => i.qty > 0);
}

/** Time and XP count the old plank numbers, so buildings take as long and pay as much as before v0.25.0. */
const buildingMaterials = (def: BuildingDef, level: number) => {
  const m = COST_MULTIPLIER[level - 1];
  return (def.planks + def.bricks + (def.other?.qty ?? 0)) * m;
};
export const buildingDurationMs = (def: BuildingDef, level: number) => workMs(level, buildingMaterials(def, level));
export const buildingXp = (def: BuildingDef, level: number) => workXp(level, buildingMaterials(def, level));

export function buildingSprite(id: BuildingId, level: number): SpriteId {
  return `camp_${id}_${Math.max(1, Math.min(BUILDING_LEVELS, level))}` as SpriteId;
}
