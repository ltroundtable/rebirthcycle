// Towns (Milestone 15): one per area, opened by Exploration level. Each has a shop with tools, seeds and gems,
// and people to steal from (thieving.ts). Numbers are first guesses.

import type { SpriteId } from '../../art/spriteData';
import { METALS } from './equipment';
import { GATHERING_SKILL_IDS, type GatheringSkillId } from './skills';

export interface TownDef {
  id: string;
  name: string;
  /** "a village" */
  what: string;
  /** The region it's in (v0.23.0; the old areas' ids are the regions' now). */
  areaId: string;
  tier: number;
  /** Exploration level that opens it. */
  unlockLevel: number;
  blurb: string;
  /** Goods besides the tier's tools. */
  goods: { itemId: string; price: number }[];
  /** The street, left to right. */
  street: SpriteId[];
  /** Shown on the town's tab. */
  art: SpriteId;
}

export const TOWNS: TownDef[] = [
  {
    id: 'willowford', name: 'Willowford', what: 'a village', areaId: 'greenmeadow', tier: 1, unlockLevel: 5,
    blurb: 'Thatched roofs, one good well and nobody who locks a door.',
    goods: [{ itemId: 'turnip_seeds', price: 10 }, { itemId: 'quartz', price: 100 }, { itemId: 'garnet', price: 200 }],
    street: ['town_cottage', 'mark_market_stall', 'town_well', 'mark_reeve', 'town_cottage'],
    art: 'town_cottage',
  },
  {
    id: 'stiltmarket', name: 'Stiltmarket', what: 'a market town', areaId: 'mirewood', tier: 2, unlockLevel: 15,
    blurb: 'A whole market on stilts. Mind the gaps, and the prices.',
    goods: [{ itemId: 'leek_seeds', price: 25 }, { itemId: 'topaz', price: 500 }, { itemId: 'pearl', price: 500 }],
    street: ['town_stilt_house', 'mark_apothecary', 'town_stilt_lamp', 'mark_moneylender', 'town_stilt_house'],
    art: 'town_stilt_house',
  },
  {
    id: 'cindergate', name: 'Cindergate', what: 'a city', areaId: 'cinder', tier: 3, unlockLevel: 25,
    blurb: 'A walled city at the mouth of the caves, lit by forges day and night.',
    goods: [{ itemId: 'fire_pepper_seeds', price: 60 }, { itemId: 'sapphire', price: 2000 }, { itemId: 'starstone', price: 5000 }],
    street: ['town_tower', 'mark_jeweller', 'town_brazier', 'mark_guildmaster', 'town_tower'],
    art: 'town_tower',
  },
];

export const TOWN_BY_ID: Record<string, TownDef> = Object.fromEntries(TOWNS.map((t) => [t.id, t]));

/** Selling from the Bank starts with the first town. */
export const FIRST_TOWN = TOWNS[0];

// ---- Tools ----

/** Each town sells one tier of tools: Copper, Iron, then Cobalt. */
export const TOOL_TIERS = TOWNS.length;
/** Gathering is this much faster per tool tier (5%, 10%, 15%). */
export const TOOL_SPEED_PER_TIER = 0.05;
export const TOOL_PRICES = [500, 2500, 12_000];

const TOOL_NAMES: Record<GatheringSkillId, { id: string; name: string }> = {
  woodcutting: { id: 'axe', name: 'Axe' },
  mining: { id: 'pickaxe', name: 'Pickaxe' },
  fishing: { id: 'rod', name: 'Fishing Rod' },
  foraging: { id: 'sickle', name: 'Sickle' },
  hunting: { id: 'snare', name: 'Snare' },
  extracting: { id: 'siphon', name: 'Siphon' },
  thieving: { id: 'lockpicks', name: 'Lockpicks' },
};

/** "Copper Axe" */
export function toolName(skill: GatheringSkillId, tier: number): string {
  return `${METALS[tier - 1].name} ${TOOL_NAMES[skill].name}`;
}

export function toolSprite(skill: GatheringSkillId, tier: number): SpriteId {
  return `tool_${TOOL_NAMES[skill].id}_${METALS[tier - 1].id}` as SpriteId;
}

/** A tool tier for every gathering skill, 0 for none. */
export function noTools(): Record<GatheringSkillId, number> {
  return Object.fromEntries(GATHERING_SKILL_IDS.map((id) => [id, 0])) as Record<GatheringSkillId, number>;
}
