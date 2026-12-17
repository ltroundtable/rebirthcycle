// Construction (Milestone 13): planks and bricks, and the camp buildings they raise. The Garden and the
// Pasture joined in Milestone 14, for Farming and Husbandry.
// The camp starts over with each life (decided 2026-12-16). Numbers are first guesses; a balance
// pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import { FLORA } from './alchemy';
import type { Recipe, RecipeInput } from './crafting';
import { WOODS } from './equipment';
import { hideId } from './hunting';
import type { ItemDef } from './items';
import { RICH_CHANCE, TIER_STATS } from './tiers';

/** Every mining action also gives one. There is a single kind for all tiers, like Meat Chunks. */
export const STONE_ID = 'stone';
export const BRICK_ID = 'brick';
export const plankId = (tier: number) => `${WOODS[tier - 1].id}_plank`;

const LOGS_PER_PLANK = 2;
const STONE_PER_BRICK = 2;

const PLANK_BLURBS = [
  'Sawn pine. It creaks, but it holds.',
  'Pale, straight boards with a smooth face.',
  'Heavy boards that will outlast whoever nails them down.',
  'Grey boards with a faint glow along the grain.',
  'Boards hard enough to bend nails.',
];

export const CONSTRUCTION_ITEMS: ItemDef[] = [
  ...WOODS.map((w, i) => ({
    id: plankId(i + 1),
    name: `${w.name} Plank`,
    description: `${PLANK_BLURBS[i]} Builds up the camp (Construction).`,
    sprite: `plank_${w.id}` as SpriteId,
    category: 'building' as const,
  })),
  { id: STONE_ID, name: 'Stone', description: 'Rubble from the mine. Construction turns it into bricks.', sprite: 'stone', category: 'building' },
  { id: BRICK_ID, name: 'Brick', description: 'Squared, stacked and ready to build with (Construction).', sprite: 'brick', category: 'building' },
];

/** Like the other crafts: bigger jobs take longer, and XP is about 3/4 of what gathering the materials gave. */
const workMs = (tier: number, materials: number) => Math.round(TIER_STATS[tier - 1].durationMs * (0.5 + 0.25 * materials));
const workXp = (tier: number, materials: number) => Math.round(TIER_STATS[tier - 1].xp * materials * 0.75);

const PLANK_RECIPES: Recipe[] = WOODS.map((w, i) => ({
  id: plankId(i + 1),
  name: `${w.name} Plank`,
  level: TIER_STATS[i].level,
  durationMs: workMs(i + 1, LOGS_PER_PLANK),
  xp: workXp(i + 1, LOGS_PER_PLANK),
  inputs: [{ itemId: w.logId, qty: LOGS_PER_PLANK }],
  outputId: plankId(i + 1),
  sprite: `plank_${w.id}` as SpriteId,
  group: 'Materials',
}));

const BRICK_RECIPE: Recipe = {
  id: BRICK_ID,
  name: 'Brick',
  level: 1,
  durationMs: workMs(1, STONE_PER_BRICK),
  xp: workXp(1, STONE_PER_BRICK),
  inputs: [{ itemId: STONE_ID, qty: STONE_PER_BRICK }],
  outputId: BRICK_ID,
  sprite: 'brick',
  group: 'Materials',
};

/** Pine Plank and Brick first (both level 1), then the other planks. */
export const CONSTRUCTION_RECIPES: Recipe[] = [PLANK_RECIPES[0], BRICK_RECIPE, ...PLANK_RECIPES.slice(1)];

/** Plank and brick mastery: each level adds this chance of a free extra one (+20% at mastery 100). */
export const EXTRA_CHANCE_PER_LEVEL = 0.002;

// ---- Buildings ----

export type BuildingId = 'shelter' | 'garden' | 'cookfire' | 'workbench' | 'pasture' | 'storehouse' | 'lookout';

/** Each building has a level per tier of areas in the game. Later areas bring more. */
export const BUILDING_LEVELS = 3;

export interface BuildingDef {
  id: BuildingId;
  name: string;
  /** Construction levels after the tier's own level. */
  levelOffset: number;
  /** Materials for level 1. Level 2 takes half as much again, level 3 twice as much. */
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
    levelOffset: 2,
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
    levelOffset: 3,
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
    levelOffset: 6,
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
    levelOffset: 8,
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
    levelOffset: 10,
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
    levelOffset: 14,
    planks: 40,
    bricks: 0,
    other: { kind: 'fibre', qty: 20, use: 'for a rope ladder' },
    values: [0.02, 0.04, 0.06],
    effect: (v) => `${pct(RICH_CHANCE + v)} of the spots you find are rich (${pct(RICH_CHANCE)} without it)`,
    blurb: 'From up here you can see where the good spots are.',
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

/** Materials to raise a building to `level`, from the matching tier. */
export function buildingInputs(def: BuildingDef, level: number): RecipeInput[] {
  const m = COST_MULTIPLIER[level - 1];
  const tier = FLORA[level - 1];
  const ids = { hide: hideId(level), ore: tier.oreId, fibre: tier.fibre };
  return [
    { itemId: plankId(level), qty: def.planks * m },
    { itemId: BRICK_ID, qty: def.bricks * m },
    ...(def.other ? [{ itemId: ids[def.other.kind], qty: def.other.qty * m }] : []),
  ].filter((i) => i.qty > 0);
}

const buildingMaterials = (def: BuildingDef, level: number) => buildingInputs(def, level).reduce((sum, i) => sum + i.qty, 0);
export const buildingDurationMs = (def: BuildingDef, level: number) => workMs(level, buildingMaterials(def, level));
export const buildingXp = (def: BuildingDef, level: number) => workXp(level, buildingMaterials(def, level));

export function buildingSprite(id: BuildingId, level: number): SpriteId {
  return `camp_${id}_${Math.max(1, Math.min(BUILDING_LEVELS, level))}` as SpriteId;
}
