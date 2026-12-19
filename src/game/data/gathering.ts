import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import type { GatheringSkillId } from './skills';
import { SAND_ID, STONE_ID } from './construction';
import { FIBRE_CHANCE, FLORA, TOXIC_CHANCE } from './alchemy';
import { BIRDS_NEST_ID, forageSeedsForTier, SEED_CHANCE, TREE_SEED_CHANCE, treeSeedForTier } from './growing';
import { ANIMALS, furOfWeight, hideOfWeight } from './hunting';
import { ESSENCES, essenceId, nexusId } from './jewelry';
import { THIEVING_NODES, type MarkInfo } from './thieving';

/** One thing you can gather: a tree, a rock, a fishing spot. */
export interface GatherNode {
  id: string;
  name: string;
  /** Skill level needed. */
  level: number;
  /** Its tier (1–10): what it pays like, and the Lucky Coin roll's multiplier. */
  tier: number;
  /** Base time for one action (before mastery). */
  durationMs: number;
  xp: number;
  /** Item you get each time. */
  itemId: string;
  /** How many of it (and of each bonus item) one action gives: an animal's size (v0.25.0). 1 if unset. */
  qty?: number;
  /** Sprite shown on the card. */
  sprite: SpriteId;
  /** Extra items some actions also give: Mining's stone, Foraging's toxic plants, fibres and seeds, Hunting's fur and meat. */
  bonuses?: { itemId: string; chance: number }[];
  /** Thieving (v0.20.0): who or what it is, the gold it gives and what else it may carry. */
  mark?: MarkInfo;
  /**
   * Only met while exploring (v0.25.0): the regions' stone and sand spots. Finding one counts toward the idle spot
   * named here (the Stone vein or the Sand Pit), and it never shows on the skill's page.
   */
  exploreOnly?: { unlocks: string };
  /** Mining's Stone vein, Sand Pit and sand spots turn up no gems (v0.25.0). */
  noRareFinds?: boolean;
  /** One roll per action for one of these (v0.25.0: the ore in a region's stone spots). */
  finds?: RareFindTable;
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

function tiers(defs: Omit<GatherNode, 'level' | 'durationMs' | 'xp' | 'tier'>[]): GatherNode[] {
  // (Foraging's toxic plants ride along as each node's bonus item.)
  return defs.map((d, i) => ({ ...d, ...TIER_STATS[i], tier: i + 1 }));
}

/** A spot of a set tier, wherever it sits in its skill's list. */
function atTier(tier: number, d: Omit<GatherNode, 'level' | 'durationMs' | 'xp' | 'tier'>): GatherNode {
  return { ...d, ...TIER_STATS[tier - 1], tier };
}

/** Ore veins give a Stone now and then (v0.25.0; every swing before). */
export const VEIN_STONE_CHANCE = 0.1;
/** A region's stone spots turn up an ore this often (v0.25.0). */
export const STONE_ORE_CHANCE = 0.05;
const ORES = ['copper_ore', 'iron_ore', 'cobalt_ore', 'moonsilver_ore', 'emberite_ore'];

/**
 * The ore a region's stone turns up: half the time its own, and the rest shared by the lower ores, rarer as the tier
 * drops (tier 2: iron 60%, copper 40%; tier 3: cobalt 50%, iron 30%, copper 20%).
 */
export function stoneOres(tier: number): { itemId: string; weight: number }[] {
  if (tier === 1) return [{ itemId: ORES[0], weight: 1 }];
  if (tier === 2) return [{ itemId: ORES[1], weight: 60 }, { itemId: ORES[0], weight: 40 }];
  // Each lower ore weighs its tier + 1, so tier 3's iron and copper split the other half 3 : 2.
  const lower = Array.from({ length: tier - 1 }, (_, i) => tier - 1 - i); // tier-1 … 1
  const total = lower.reduce((sum, t) => sum + t + 1, 0);
  return [{ itemId: ORES[tier - 1], weight: 50 }, ...lower.map((t) => ({ itemId: ORES[t - 1], weight: Math.round((50 * (t + 1)) / total) }))];
}

/** The regions' stone and sand spots, only met while exploring (v0.25.0). They pay like their region's tier. */
const STONE_SPOTS = [
  { tier: 1, id: 'fieldstones', name: 'Fieldstones', sprite: 'spot_fieldstones' },
  { tier: 2, id: 'mossy_boulders', name: 'Mossy Boulders', sprite: 'spot_mossy_boulders' },
  { tier: 3, id: 'scree', name: 'Scree', sprite: 'spot_scree' },
];
const SAND_SPOTS = [
  { tier: 1, id: 'brook_sand', name: 'Brook Sand', sprite: 'spot_brook_sand' },
  { tier: 2, id: 'silt_bank', name: 'Silt Bank', sprite: 'spot_silt_bank' },
  { tier: 3, id: 'black_sand', name: 'Black Sand', sprite: 'spot_black_sand' },
];
export const STONE_VEIN_ID = 'stone';
export const SAND_PIT_ID = 'sand';

/** The gem table every ore vein and stone spot rolls (1 in 100). */
const GEMS: RareFindTable = {
  chance: 1 / 100,
  entries: [
    { itemId: 'quartz', weight: 40 },
    { itemId: 'garnet', weight: 25 },
    { itemId: 'topaz', weight: 18 },
    { itemId: 'sapphire', weight: 12 },
    { itemId: 'starstone', weight: 5 },
  ],
};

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
    ].map((n, i) => {
      // Each tree drops its own seed now and then (v0.25.0), for the ones Farming can grow.
      const seed = treeSeedForTier(i + 1);
      return { ...n, sprite: n.sprite as SpriteId, bonuses: seed ? [{ itemId: seed, chance: TREE_SEED_CHANCE }] : undefined };
    })),
    trains: { main: 'str', minor: 'con' },
    // Bird's Nests (v0.25.0, GA1): opened from the Bank for random seeds and now and then an egg.
    rareFinds: { chance: 1 / 100, entries: [{ itemId: BIRDS_NEST_ID, weight: 1 }] },
    rareHint: 'Now and then a chop drops the tree\'s seed, for Farming. {rare} of chops knock down a Bird\'s Nest: open it from your Bank for seeds of any kind, and sometimes an egg.',
  },
  mining: {
    skill: 'mining',
    noun: 'rocks',
    // v0.25.0 (GA2, CA1): the Stone vein and Sand Pit (tier 1, nothing else in them), the ore veins (now and then a
    // Stone), and each region's stone and sand spots, met only while exploring.
    nodes: [
      atTier(1, { id: STONE_VEIN_ID, name: 'Stone', itemId: STONE_ID, sprite: 'rock_stone', noRareFinds: true }),
      atTier(1, { id: SAND_PIT_ID, name: 'Sand Pit', itemId: SAND_ID, sprite: 'spot_sand_pit', noRareFinds: true }),
      ...tiers([
        { id: 'copper', name: 'Copper', itemId: 'copper_ore', sprite: 'rock_copper' },
        { id: 'iron', name: 'Iron', itemId: 'iron_ore', sprite: 'rock_iron' },
        { id: 'cobalt', name: 'Cobalt', itemId: 'cobalt_ore', sprite: 'rock_cobalt' },
        { id: 'moonsilver', name: 'Moonsilver', itemId: 'moonsilver_ore', sprite: 'rock_moonsilver' },
        { id: 'emberite', name: 'Emberite', itemId: 'emberite_ore', sprite: 'rock_emberite' },
      ].map((n) => ({ ...n, sprite: n.sprite as SpriteId, bonuses: [{ itemId: STONE_ID, chance: VEIN_STONE_CHANCE }] }))),
      ...STONE_SPOTS.map((s) =>
        atTier(s.tier, { id: s.id, name: s.name, itemId: STONE_ID, sprite: s.sprite as SpriteId, exploreOnly: { unlocks: STONE_VEIN_ID }, finds: { chance: STONE_ORE_CHANCE, entries: stoneOres(s.tier) } }),
      ),
      ...SAND_SPOTS.map((s) => atTier(s.tier, { id: s.id, name: s.name, itemId: SAND_ID, sprite: s.sprite as SpriteId, exploreOnly: { unlocks: SAND_PIT_ID }, noRareFinds: true })),
    ],
    trains: { main: 'str', minor: 'con' },
    rareFinds: GEMS,
    rareHint: 'Ore veins give a Stone 10% of the time, and {rare} of their swings turn up a gem (Jewelcrafting). Stone and sand spots found while exploring unlock the Stone vein and Sand Pit; the stone spots there also turn up ore (5%) and gems.',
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
    rareHint: 'About {rare} of casts hook a piece of treasure. Pearls go into rings (Jewelcrafting).',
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
          // v0.25.0: a seed 25% of the time, half the herb's and half the tier's vegetable's (tiers Farming has so far).
          ...forageSeedsForTier(f.tier).map((itemId) => ({ itemId, chance: SEED_CHANCE / 2 })),
        ],
      })),
    ),
    trains: { main: 'wis', minor: 'dex' },
    rareFinds: null,
    rareHint: 'Some finds also turn up a toxic plant (for potions), a fibre (for Tailoring) or a seed (for Farming): the herb\'s or the vegetable\'s.',
  },
  // Hunting (Milestone 10; v0.25.0): every hunt gives the animal's hide and fur, by weight, and its meat, by size.
  hunting: {
    skill: 'hunting',
    noun: 'animals',
    nodes: tiers(
      ANIMALS.map((a) => ({
        id: a.id,
        name: a.name,
        itemId: hideOfWeight(a.weight),
        qty: a.size,
        sprite: `animal_${a.short.toLowerCase()}` as SpriteId,
        bonuses: [
          { itemId: furOfWeight(a.weight), chance: 1 },
          { itemId: a.meat, chance: 1 },
        ],
      })),
    ),
    trains: { main: 'dex', minor: 'str' },
    rareFinds: null,
    rareHint: 'Every hunt gives a hide (Leatherworking), a fur (Tailoring) and meat (Cooking). Bigger animals give heavier hides and fur, and more of everything.',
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

/**
 * The spot whose mastery a spot trains and uses: its own, or (v0.26.0 hotfix) for a region's stone or sand spot the
 * Stone vein's or the Sand Pit's, the way every other spot shares its mastery with its idle twin.
 */
export function masteryNodeId(node: GatherNode): string {
  return node.exploreOnly?.unlocks ?? node.id;
}

export function findNode(skill: GatheringSkillId, nodeId: string): GatherNode | undefined {
  return GATHERING[skill].nodes.find((n) => n.id === nodeId);
}

/**
 * Every action has this chance to drop a Lucky Coin, times its tier (v0.24.0: 1 in 2,500 at tier 1 up to 1 in 250 at
 * tier 10; 1 in 5,000 everywhere before). Pure chance; Luck doesn't change it.
 */
export const LUCKY_COIN_CHANCE = 1 / 2500;
