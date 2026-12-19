// Rebirth (Milestone 7): the rebirth shop's upgrades and the past life's grave. All numbers are first guesses.

import type { SpriteId } from '../../art/spriteData';

export type UpgradeId =
  | 'quick_hands'
  | 'quick_study'
  | 'born_strong'
  | 'head_start'
  | 'toolbelt'
  | 'old_camp'
  | 'long_rest'
  | 'old_trails'
  | 'heirloom'
  | 'wanderlust'
  | 'packed_lunch';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  icon: SpriteId;
  /** Lucky Coin price of each rank, in order. The number of ranks is costs.length. */
  costs: number[];
  /** What the upgrade does at a rank (1 = the first rank). */
  effect(rank: number): string;
}

/** Gathering, crafting and studying get this much faster per rank. */
export const QUICK_HANDS_PER_RANK = 0.05;
/** Skill XP (including Exploration) and, since v0.24.0, attribute XP per rank. */
export const QUICK_STUDY_PER_RANK = 0.1;
/** Each rank starts STR, DEX, CON, INT and WIS this many levels higher in a new life (3, 6, 9; 5, 10, 15 before v0.24.0). */
export const BORN_STRONG_LEVELS_PER_RANK = 3;
/** Head Start (v0.24.0): each rank starts every skill, Exploration too, this many levels higher (3, 6, 9). */
export const HEAD_START_LEVELS_PER_RANK = 3;
/** v0.24.0: price of each rank of Quick Hands and Quick Study (2, 4, 6 … 20). */
const TEN_RANKS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
/** Base offline time, and extra hours per rank. */
export const BASE_OFFLINE_HOURS = 12;
export const LONG_REST_HOURS_PER_RANK = 4;
/** Fewer finds needed per spot or enemy, per rank. */
export const OLD_TRAILS_PER_RANK = 2;

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'quick_hands',
    name: 'Quick Hands',
    icon: 'icon_pickaxe',
    costs: TEN_RANKS,
    effect: (r) => `Gathering, crafting and studying ${Math.round(r * QUICK_HANDS_PER_RANK * 100)}% faster`,
  },
  {
    id: 'quick_study',
    name: 'Quick Study',
    icon: 'icon_book',
    costs: TEN_RANKS,
    effect: (r) => `+${Math.round(r * QUICK_STUDY_PER_RANK * 100)}% skill and attribute XP (including Exploration)`,
  },
  {
    id: 'born_strong',
    name: 'Born Strong',
    icon: 'icon_helmet',
    costs: [3, 6, 9],
    effect: (r) => `STR, DEX, CON, INT and WIS start each life at level ${r * BORN_STRONG_LEVELS_PER_RANK}`,
  },
  {
    id: 'head_start',
    name: 'Head Start',
    icon: 'icon_axe',
    costs: [3, 6, 9],
    effect: (r) => `Every skill, Exploration too, starts each life at level ${r * HEAD_START_LEVELS_PER_RANK}`,
  },
  {
    id: 'toolbelt',
    name: 'Toolbelt',
    icon: 'tool_pickaxe_copper',
    costs: [6],
    effect: () => 'Your tools come with you into each new life',
  },
  {
    id: 'old_camp',
    name: 'Old Camp',
    icon: 'camp_shelter_1',
    costs: [8],
    effect: () => 'Every camp building starts each life at level 1',
  },
  {
    id: 'long_rest',
    name: 'Long Rest',
    icon: 'event_shrine',
    costs: [1, 2, 3],
    effect: (r) => `Offline progress up to ${BASE_OFFLINE_HOURS + r * LONG_REST_HOURS_PER_RANK} hours`,
  },
  {
    id: 'old_trails',
    name: 'Old Trails',
    icon: 'icon_map',
    costs: [3, 6],
    effect: (r) => `${r * OLD_TRAILS_PER_RANK} fewer finds needed per spot or enemy`,
  },
  {
    id: 'heirloom',
    name: 'Heirloom',
    icon: 'icon_chest',
    costs: [5, 10, 15],
    effect: (r) => `Keep ${r === 1 ? 'one item' : `${r} items`} through each rebirth (picked on the rebirth screen)`,
  },
  {
    id: 'wanderlust',
    name: 'Wanderlust',
    icon: 'hero_walk_a',
    costs: [4],
    effect: () => 'Unlocks Auto-explore: after a fall, your hero rests until healed, then sets out again',
  },
  {
    id: 'packed_lunch',
    name: 'Packed Lunch',
    icon: 'turnip_stew',
    costs: [3],
    effect: () => 'When the food you picked runs out, your hero switches to the food that heals the most',
  },
];

export const UPGRADE_BY_ID: Record<UpgradeId, UpgradeDef> = Object.fromEntries(UPGRADES.map((u) => [u.id, u])) as Record<
  UpgradeId,
  UpgradeDef
>;

export function isUpgradeId(id: string): id is UpgradeId {
  return id in UPGRADE_BY_ID;
}

/** The boss whose first win unlocks rebirth. */
export const REBIRTH_BOSS_ID = 'cinder_drake';

/** The grave keeps this share of each Bank stack left behind (rounded down). */
export const GRAVE_SHARE = 0.1;
/** Chance per exploring encounter of finding your past life's grave (once per life). */
export const GRAVE_CHANCE = 1 / 1000;
