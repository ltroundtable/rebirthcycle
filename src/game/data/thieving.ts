// Thieving (Milestone 15): who and what can be robbed, what they carry, and the items only theft turns up.
// Every mark gives gold. On top of that, each has finds of its own (decided 2026-12-16).
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import type { GatherNode } from './gathering';
import type { ItemDef } from './items';
import { TIER_POWER, TIER_STATS } from './tiers';

export const GOLD_ID = 'gold';
export const CANDLE_ID = 'pilgrims_candle';
export const SCALES_ID = 'weighted_scales';

/** Weighted Scales: everything sold fetches this much more while they're in the Bank. */
export const SCALES_BONUS = 0.1;
/** A Pilgrim's Candle gives the wayside shrine's bonus for this long. Lighting another adds to the time left. */
export const CANDLE_MS = 60 * 60 * 1000;
/** The most shrine time that candles can build up. */
export const MAX_BLESSING_MS = 24 * 60 * 60 * 1000;

/** Chance of being caught at the mark's own level; 2 points less per level above it, like burning food. */
export const CAUGHT_BASE = 0.4;
export const CAUGHT_PER_LEVEL = 0.04;
/** Each piece of the thief's outfit takes this much off the chance of being caught. */
export const OUTFIT_STEALTH = 0.05;

/** Something a mark can carry besides gold. One of the options is taken. */
export interface StealFind {
  chance: number;
  /** For the mark's card, e.g. "A pawned Iron ring". */
  text: string;
  sprite: SpriteId;
  options: { itemId: string; qty: number; weight?: number }[];
  /** Gear only: an ordinary roll at this mastery, or always Superior or Masterwork. */
  quality?: number | 'high';
  /** Gear only: comes with an enchantment of this tier. */
  enchantTier?: number;
  /** Only once per life, and never while the hero already has one. */
  once?: boolean;
}

export type MarkKind = 'person' | 'shop' | 'notable' | 'hideout';

export interface MarkInfo {
  tier: number;
  kind: MarkKind;
  /** With its article: "a Traveller", "the Reeve". */
  the: string;
  gold: readonly [number, number];
  /** How hard the mark hits a thief it catches, before armor (v0.22.0). */
  hits: number;
  finds: StealFind[];
  /** Shops and notables: the town they live in. */
  townId?: string;
  /** Hideouts: the boss to beat first, in this life. */
  bossId?: string;
}

const one = (...itemIds: string[]) => itemIds.map((itemId) => ({ itemId, qty: 1 }));

/** Gems in the same proportions as Mining's. */
const GEMS = { quartz: 40, garnet: 25, topaz: 18, sapphire: 12, starstone: 5, pearl: 15 } as const;
const gems = (...ids: (keyof typeof GEMS)[]) => ids.map((itemId) => ({ itemId, qty: 1, weight: GEMS[itemId] }));

const COBALT_GEAR = one('cobalt_dagger', 'cobalt_sword', 'cobalt_rapier', 'cobalt_mace', 'cobalt_helmet', 'cobalt_chestplate', 'cobalt_boots');

interface MarkDef extends Omit<MarkInfo, 'gold' | 'hits'> {
  id: string;
  name: string;
  sprite: SpriteId;
}

const MARKS: MarkDef[] = [
  // Greenmeadow Road and Willowford
  {
    id: 'traveller', name: 'Traveller', the: 'a Traveller', tier: 1, kind: 'person', sprite: 'mark_traveller',
    finds: [{ chance: 1 / 10, text: 'Turnip Stew', sprite: 'turnip_stew', options: one('turnip_stew') }],
  },
  {
    id: 'market_stall', name: 'Market Stall', the: 'a Market Stall', tier: 1, kind: 'shop', townId: 'willowford', sprite: 'mark_market_stall',
    finds: [{ chance: 1 / 6, text: '3 Turnips or 2 Turnip Seeds', sprite: 'turnip', options: [{ itemId: 'turnip', qty: 3 }, { itemId: 'turnip_seeds', qty: 2 }] }],
  },
  {
    id: 'reeve', name: 'Reeve', the: 'the Reeve', tier: 1, kind: 'notable', townId: 'willowford', sprite: 'mark_reeve',
    finds: [{ chance: 1 / 8, text: '2 Planks or 2 Bricks', sprite: 'plank_pine', options: [{ itemId: 'plank', qty: 2 }, { itemId: 'brick', qty: 2 }] }],
  },
  {
    // v0.23.0: the bandits moved to Mirewood, so Greenmeadow's hideout is the Goblin King's (the id stays, and with it the mastery).
    id: 'bandit_camp', name: "Goblin King's Stash", the: "the Goblin King's Stash", tier: 1, kind: 'hideout', bossId: 'goblin_king', sprite: 'mark_goblin_stash',
    finds: [
      { chance: 1 / 100, text: 'An Iron weapon', sprite: 'sword_iron', options: one('iron_dagger', 'iron_sword', 'iron_rapier', 'iron_mace'), quality: 0 },
      { chance: 1 / 250, text: "Sneak's Mask", sprite: 'bandits_mask', options: one('bandits_mask'), once: true },
    ],
  },

  // Mirewood Marsh and Stiltmarket
  {
    id: 'marsh_pilgrim', name: 'Marsh Pilgrim', the: 'a Marsh Pilgrim', tier: 2, kind: 'person', sprite: 'mark_marsh_pilgrim',
    finds: [
      { chance: 1 / 100, text: 'Pearl', sprite: 'treasure_pearl', options: gems('pearl') },
      { chance: 1 / 500, text: "Pilgrim's Candle", sprite: 'pilgrims_candle', options: one(CANDLE_ID) },
    ],
  },
  {
    id: 'apothecary', name: 'Apothecary', the: 'the Apothecary', tier: 2, kind: 'shop', townId: 'stiltmarket', sprite: 'mark_apothecary',
    finds: [{ chance: 1 / 10, text: 'A Flask of Might, Warding or Poison', sprite: 'flask_might', options: one('flask_of_might', 'flask_of_ward', 'flask_of_poison') }],
  },
  {
    id: 'moneylender', name: 'Moneylender', the: 'the Moneylender', tier: 2, kind: 'notable', townId: 'stiltmarket', sprite: 'mark_moneylender',
    finds: [
      { chance: 1 / 50, text: 'A pawned Iron ring', sprite: 'ring_garnet_iron', options: gems('quartz', 'garnet', 'topaz', 'pearl', 'sapphire', 'starstone').map((g) => ({ ...g, itemId: `iron_${g.itemId}_ring` })), quality: 0 },
      { chance: 1 / 400, text: 'Weighted Scales', sprite: 'weighted_scales', options: one(SCALES_ID), once: true },
    ],
  },
  {
    // v0.23.0: the Mire King is an elite now, and Mirewood's boss is the Bandit Captain: this is their camp (the id stays).
    id: 'sunken_court', name: 'Bandit Camp', the: 'the Bandit Camp', tier: 2, kind: 'hideout', bossId: 'bandit_captain', sprite: 'mark_bandit_camp',
    finds: [
      {
        chance: 1 / 20, text: 'Old treasure', sprite: 'treasure_compass',
        options: [{ itemId: 'sea_glass', qty: 1, weight: 25 }, { itemId: 'sealed_bottle', qty: 1, weight: 18 }, { itemId: 'barnacled_ring', qty: 1, weight: 12 }, { itemId: 'old_compass', qty: 1, weight: 5 }],
      },
      { chance: 1 / 250, text: 'Mirewalker Boots', sprite: 'mirewalker_boots', options: one('mirewalker_boots'), once: true },
    ],
  },

  // Cinder Caves and Cindergate
  {
    id: 'ash_prospector', name: 'Ash Prospector', the: 'an Ash Prospector', tier: 3, kind: 'person', sprite: 'mark_ash_prospector',
    finds: [{ chance: 1 / 40, text: 'Quartz, Garnet or Topaz', sprite: 'gem_topaz', options: gems('quartz', 'garnet', 'topaz') }],
  },
  {
    id: 'jeweller', name: 'Jeweller', the: 'the Jeweller', tier: 3, kind: 'shop', townId: 'cindergate', sprite: 'mark_jeweller',
    finds: [{ chance: 1 / 100, text: 'Sapphire or Starstone', sprite: 'gem_sapphire', options: gems('sapphire', 'starstone') }],
  },
  {
    id: 'guildmaster', name: 'Guildmaster', the: 'the Guildmaster', tier: 3, kind: 'notable', townId: 'cindergate', sprite: 'mark_guildmaster',
    finds: [{ chance: 1 / 100, text: 'Superior or Masterwork Cobalt gear', sprite: 'chestplate_cobalt', options: COBALT_GEAR, quality: 'high' }],
  },
  {
    id: 'drakes_hoard', name: "Drake's Hoard", the: "the Drake's Hoard", tier: 3, kind: 'hideout', bossId: 'cinder_drake', sprite: 'mark_drakes_hoard',
    finds: [
      { chance: 1 / 100, text: 'Enchanted Cobalt gear', sprite: 'sword_cobalt', options: COBALT_GEAR, quality: 50, enchantTier: 3 },
      { chance: 1 / 250, text: 'Ashen Cloak', sprite: 'ashen_cloak', options: one('ashen_cloak'), once: true },
    ],
  },
];

/**
 * Levels after the tier starts, and gold compared with the area's person. Since v0.22.0 the best mark pays at most
 * half as much again as the person, and stealing pays about one and a half to two times what selling that area's
 * gathering does (it was two to seven times).
 */
const KINDS: Record<MarkKind, { levelOffset: number; gold: number }> = {
  person: { levelOffset: 0, gold: 1 },
  shop: { levelOffset: 3, gold: 1.1 },
  notable: { levelOffset: 6, gold: 1.25 },
  hideout: { levelOffset: 9, gold: 1.5 },
};
/** A person's gold in the first area, and how much richer each tier is. */
const PERSON_GOLD = [4, 12] as const;
const TIER_GOLD = [1, 2.5, 4];
/** A mark that catches you hits for this much per level of the mark (at least MIN_HIT), before armor (v0.22.0; doubled in v0.24.0). */
const HIT_PER_LEVEL = 1.6;
const MIN_HIT = 3;
/** A steal gives this much of the tier's usual XP, since a caught hero gets none. */
const XP_SHARE = 1.25;

/** Every mark, in level order: four for each area. */
export const THIEVING_NODES: GatherNode[] = MARKS.map(({ id, name, sprite, ...mark }) => {
  const stats = TIER_STATS[mark.tier - 1];
  const kind = KINDS[mark.kind];
  // 1, 3, 6 and 9, then 10, 13, 16 and 19, and so on (v0.24.0).
  const level = Math.max(1, TIER_STATS[mark.tier - 1].level + kind.levelOffset);
  const rich = TIER_GOLD[mark.tier - 1] * kind.gold;
  return {
    id,
    name,
    level,
    tier: mark.tier,
    durationMs: stats.durationMs,
    xp: stats.xp * XP_SHARE,
    itemId: GOLD_ID,
    sprite,
    mark: { ...mark, gold: [Math.round(PERSON_GOLD[0] * rich), Math.round(PERSON_GOLD[1] * rich)], hits: Math.max(MIN_HIT, Math.round(HIT_PER_LEVEL * level)) },
  };
});

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A piece of the thief's outfit: the same stats as its area's leather, and harder to catch. */
const outfit = (id: string, name: string, description: string, tier: number, slot: 'helmet' | 'boots' | 'body', armor: number, dodge: number): ItemDef => ({
  id,
  name,
  description: `${description} Found by stealing.`,
  sprite: id as SpriteId,
  category: 'armor',
  gear: {
    slot,
    armor: r1(armor * TIER_POWER[tier - 1]),
    dodge: Math.round(dodge * tier * 1000) / 1000,
    stealth: OUTFIT_STEALTH,
    requires: { attribute: 'dex', level: TIER_STATS[tier - 1].level },
  },
});

export const THIEVING_ITEMS: ItemDef[] = [
  outfit('bandits_mask', "Sneak's Mask", 'Two eyeholes and a bad reputation.', 1, 'helmet', 1.2, 0.01),
  outfit('mirewalker_boots', 'Mirewalker Boots', 'They never squelch, even in the bog.', 2, 'boots', 1.2, 0.01),
  outfit('ashen_cloak', 'Ashen Cloak', 'Grey as cold ash, and about as easy to notice.', 3, 'body', 3, 0.02),
];

/** Gold and the other things Thieving brings in that aren't gear. They sit with the Lucky Coins in the Bank. */
export const THIEVING_SPECIALS: ItemDef[] = [
  { id: GOLD_ID, name: 'Gold', description: 'Coins for the shops in towns. Enemies carry some, people can be robbed of it, and your Bank can sell things for it. It stays behind at rebirth.', sprite: 'gold', category: 'special' },
  { id: SCALES_ID, name: 'Weighted Scales', description: `A thumb on the scales, built in. While these are in your Bank, everything you sell fetches ${SCALES_BONUS * 100}% more.`, sprite: 'weighted_scales', category: 'special' },
  { id: CANDLE_ID, name: "Pilgrim's Candle", description: "Light it for a shrine's blessing: +25% skill and attribute XP for an hour.", sprite: 'pilgrims_candle', category: 'special' },
];
