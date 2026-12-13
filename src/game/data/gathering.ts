import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import type { GatheringSkillId } from './skills';
import { FLORA, TOXIC_CHANCE } from './alchemy';

/** One thing you can gather: a tree, a rock, a fishing spot. */
export interface GatherNode {
  id: string;
  name: string;
  /** Skill level needed. */
  level: number;
  /** Base time for one action (before mastery). */
  durationMs: number;
  xp: number;
  /** Item you get each time. */
  itemId: string;
  /** Sprite shown on the card. */
  sprite: SpriteId;
  /** A second item some actions also give (Foraging's toxic plants). */
  bonus?: { itemId: string; chance: number };
}

/** A small chance per action to find one collectible from a weighted list. */
export interface RareFindTable {
  chance: number;
  entries: { itemId: string; weight: number }[];
}

export interface GatheringDef {
  skill: GatheringSkillId;
  /** Plural noun for the cards, e.g. "trees". */
  noun: string;
  nodes: GatherNode[];
  /** Attributes trained: main gets 1 XP per base second, minor gets half. */
  trains: { main: TrainedAttributeId; minor: TrainedAttributeId };
  rareFinds: RareFindTable | null;
  /** One-line description of the rare finds for the skill page. */
  rareHint: string | null;
}

// Tiers every 20 levels (shared by every skill): see tiers.ts.
export { TIER_STATS } from './tiers';
import { TIER_STATS } from './tiers';

function tiers(defs: Omit<GatherNode, 'level' | 'durationMs' | 'xp'>[]): GatherNode[] {
  // (Foraging's toxic plants ride along as each node's bonus item.)
  return defs.map((d, i) => ({ ...d, ...TIER_STATS[i] }));
}

export const GATHERING: Record<GatheringSkillId, GatheringDef> = {
  woodcutting: {
    skill: 'woodcutting',
    noun: 'trees',
    nodes: tiers([
      { id: 'pine', name: 'Pine', itemId: 'pine_log', sprite: 'tree_pine' },
      { id: 'birch', name: 'Birch', itemId: 'birch_log', sprite: 'tree_birch' },
      { id: 'oak', name: 'Oak', itemId: 'oak_log', sprite: 'tree_oak' },
      { id: 'ashwood', name: 'Ashwood', itemId: 'ashwood_log', sprite: 'tree_ashwood' },
      { id: 'ironbark', name: 'Ironbark', itemId: 'ironbark_log', sprite: 'tree_ironbark' },
    ]),
    trains: { main: 'str', minor: 'con' },
    rareFinds: null,
    rareHint: null,
  },
  mining: {
    skill: 'mining',
    noun: 'rocks',
    nodes: tiers([
      { id: 'copper', name: 'Copper', itemId: 'copper_ore', sprite: 'rock_copper' },
      { id: 'iron', name: 'Iron', itemId: 'iron_ore', sprite: 'rock_iron' },
      { id: 'cobalt', name: 'Cobalt', itemId: 'cobalt_ore', sprite: 'rock_cobalt' },
      { id: 'moonsilver', name: 'Moonsilver', itemId: 'moonsilver_ore', sprite: 'rock_moonsilver' },
      { id: 'emberite', name: 'Emberite', itemId: 'emberite_ore', sprite: 'rock_emberite' },
    ]),
    trains: { main: 'str', minor: 'con' },
    rareFinds: {
      chance: 1 / 100,
      entries: [
        { itemId: 'quartz', weight: 40 },
        { itemId: 'garnet', weight: 25 },
        { itemId: 'topaz', weight: 18 },
        { itemId: 'sapphire', weight: 12 },
        { itemId: 'starstone', weight: 5 },
      ],
    },
    rareHint: 'About 1 in 100 swings turns up a gem.',
  },
  fishing: {
    skill: 'fishing',
    noun: 'fishing spots',
    nodes: tiers([
      { id: 'shiner', name: 'Shiner', itemId: 'raw_shiner', sprite: 'fish_shiner' },
      { id: 'trout', name: 'Trout', itemId: 'raw_trout', sprite: 'fish_trout' },
      { id: 'pike', name: 'Pike', itemId: 'raw_pike', sprite: 'fish_pike' },
      { id: 'glass_eel', name: 'Glass Eel', itemId: 'raw_glass_eel', sprite: 'fish_glass_eel' },
      { id: 'ember_koi', name: 'Ember Koi', itemId: 'raw_ember_koi', sprite: 'fish_ember_koi' },
    ]),
    trains: { main: 'dex', minor: 'wis' },
    rareFinds: {
      chance: 1 / 100,
      entries: [
        { itemId: 'pearl', weight: 40 },
        { itemId: 'sea_glass', weight: 25 },
        { itemId: 'sealed_bottle', weight: 18 },
        { itemId: 'barnacled_ring', weight: 12 },
        { itemId: 'old_compass', weight: 5 },
      ],
    },
    rareHint: 'About 1 in 100 casts hooks a piece of treasure.',
  },
  // Foraging (Milestone 9): flora off the ground and out of bushes, for Alchemy. Seeds come with Farming.
  foraging: {
    skill: 'foraging',
    noun: 'forage spots',
    nodes: tiers(
      FLORA.map((f) => ({
        id: f.herb,
        name: f.herbName,
        itemId: f.herb,
        sprite: `spot_${f.herb}` as SpriteId,
        bonus: { itemId: f.toxic, chance: TOXIC_CHANCE },
      })),
    ),
    trains: { main: 'wis', minor: 'dex' },
    rareFinds: null,
    rareHint: 'About 1 in 4 finds also turns up a toxic plant, for poisons.',
  },
};

export function findNode(skill: GatheringSkillId, nodeId: string): GatherNode | undefined {
  return GATHERING[skill].nodes.find((n) => n.id === nodeId);
}

/** Every gathering action has this chance to drop a Lucky Coin. Pure chance; Luck doesn't change it. */
export const LUCKY_COIN_CHANCE = 1 / 5000;
