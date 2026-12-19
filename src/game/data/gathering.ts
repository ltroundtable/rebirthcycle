import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import type { GatheringSkillId } from './skills';
import { STONE_ID } from './construction';
import { FIBRE_CHANCE, FLORA, TOXIC_CHANCE } from './alchemy';
import { SEED_CHANCE, seedIdForTier } from './growing';
import { ANIMALS, furId, hideId, MEAT_CHUNK_ID } from './hunting';
import { ESSENCES, essenceId, nexusId } from './jewelry';
import { THIEVING_NODES, type MarkInfo } from './thieving';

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
  /** Extra items some actions also give: Mining's stone, Foraging's toxic plants, fibres and seeds, Hunting's fur and meat. */
  bonuses?: { itemId: string; chance: number }[];
  /** Thieving (v0.20.0): who or what it is, the gold it gives and what else it may carry. */
  mark?: MarkInfo;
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

// Tiers every 10 levels (shared by every skill): see tiers.ts.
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
    // Every swing also knocks loose a Stone, for Construction's bricks (v0.18.0).
    nodes: tiers([
      { id: 'copper', name: 'Copper', itemId: 'copper_ore', sprite: 'rock_copper' },
      { id: 'iron', name: 'Iron', itemId: 'iron_ore', sprite: 'rock_iron' },
      { id: 'cobalt', name: 'Cobalt', itemId: 'cobalt_ore', sprite: 'rock_cobalt' },
      { id: 'moonsilver', name: 'Moonsilver', itemId: 'moonsilver_ore', sprite: 'rock_moonsilver' },
      { id: 'emberite', name: 'Emberite', itemId: 'emberite_ore', sprite: 'rock_emberite' },
    ].map((n) => ({ ...n, sprite: n.sprite as SpriteId, bonuses: [{ itemId: STONE_ID, chance: 1 }] }))),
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
    rareHint: 'Every swing also gives a Stone, for bricks (Construction). About 1 in 100 turns up a gem, for rings (Jewelcrafting).',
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
    rareHint: 'About 1 in 100 casts hooks a piece of treasure. Pearls go into rings (Jewelcrafting).',
  },
  // Foraging (Milestone 9): flora off the ground and out of bushes, for Alchemy, and seeds for Farming.
  foraging: {
    skill: 'foraging',
    noun: 'forage spots',
    nodes: tiers(
      FLORA.map((f) => ({
        id: f.herb,
        name: f.herbName,
        itemId: f.herb,
        sprite: `spot_${f.herb}` as SpriteId,
        bonuses: [
          { itemId: f.toxic, chance: TOXIC_CHANCE },
          { itemId: f.fibre, chance: FIBRE_CHANCE },
          // Seeds only for the tiers Farming has so far.
          ...[seedIdForTier(f.tier)].flatMap((itemId) => (itemId ? [{ itemId, chance: SEED_CHANCE }] : [])),
        ],
      })),
    ),
    trains: { main: 'wis', minor: 'dex' },
    rareFinds: null,
    rareHint: 'Some finds also turn up a toxic plant (for poisons), a fibre (for Tailoring) or a seed (for Farming).',
  },
  // Hunting (Milestone 10): small animals. Every hunt gives a hide, a fur and a Meat Chunk.
  hunting: {
    skill: 'hunting',
    noun: 'animals',
    nodes: tiers(
      ANIMALS.map((a) => ({
        id: a.id,
        name: a.name,
        itemId: hideId(a.tier),
        sprite: `animal_${a.short.toLowerCase()}` as SpriteId,
        bonuses: [
          { itemId: furId(a.tier), chance: 1 },
          { itemId: MEAT_CHUNK_ID, chance: 1 },
        ],
      })),
    ),
    trains: { main: 'dex', minor: 'str' },
    rareFinds: null,
    rareHint: 'Every hunt gives a hide (Leatherworking), a fur (Tailoring) and a Meat Chunk (Cooking).',
  },
  // Extracting (Milestone 12): draws essence from naturally occurring nexuses of magic.
  extracting: {
    skill: 'extracting',
    noun: 'nexuses',
    nodes: tiers(
      ESSENCES.map((e) => ({
        id: nexusId(e.tier),
        name: `${e.word} Nexus`,
        itemId: essenceId(e.tier),
        sprite: `nexus_${e.word.toLowerCase()}` as SpriteId,
      })),
    ),
    trains: { main: 'int', minor: 'wis' },
    rareFinds: null,
    rareHint: 'Essence enchants gear (on the Enchanting page) and goes into amulets (Jewelcrafting).',
  },
  // Thieving (Milestone 15): people in the areas, shops and important people in towns, and the bosses' hideouts.
  thieving: {
    skill: 'thieving',
    noun: 'marks',
    nodes: THIEVING_NODES,
    trains: { main: 'dex', minor: 'int' },
    rareFinds: null,
    rareHint: null,
  },
};

export function findNode(skill: GatheringSkillId, nodeId: string): GatherNode | undefined {
  return GATHERING[skill].nodes.find((n) => n.id === nodeId);
}

/**
 * Every action has this chance to drop a Lucky Coin, times its tier (v0.24.0: 1 in 2,500 at tier 1 up to 1 in 250 at
 * tier 10; 1 in 5,000 everywhere before). Pure chance; Luck doesn't change it.
 */
export const LUCKY_COIN_CHANCE = 1 / 2500;
