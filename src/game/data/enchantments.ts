// Gear enchantments (Milestone 12): essence puts one enchantment on a weapon, shield or piece of armor.
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import { REGIONS } from './combat';
import type { DamageType } from './damage';
import type { GearInfo } from './items';

export type EnchantId = 'sharp' | 'leech' | 'protect' | 'insight' | 'flame' | 'tide' | 'stone' | 'gale' | 'radiance' | 'shadow';

export interface EnchantDef {
  id: EnchantId;
  name: string;
  /** Levels after each tier's level (1, 10, 20…) that it unlocks, by Enchanting level. */
  levelOffset: number;
  /** The effect at each tier. */
  values: readonly [number, number, number, number, number];
  /** Where it can go, in words. */
  goesOn: string;
  fits(gear: GearInfo): boolean;
  /** What a value does, e.g. "+10% weapon damage". */
  text(value: number): string;
  /** Elemental enchantments (v0.26.0, CR3): the element each hit also deals... */
  element?: DamageType;
  /** ...and the magical parts it takes on top of the essence: this many of any one of these items. */
  parts?: { itemIds: string[]; qty: number };
}

const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

/** Elemental enchantments (v0.26.0): as strong as Sharpness, by essence tier, unlocking at each tier's level +5. */
const ELEMENTAL_VALUES = [0.1, 0.15, 0.2, 0.25, 0.3] as const;
const ELEMENTAL_OFFSET = 5;
/** Parts each one takes. Gale takes a single Wild Egg, since nests are rare. */
const PARTS_PER_ENCHANT = 5;
const ELEMENTAL: [EnchantId, string, DamageType, string[], number][] = [
  ['flame', 'Flame', 'fire', ['cinder_ash', 'imp_horn'], PARTS_PER_ENCHANT],
  ['tide', 'Tide', 'water', ['witchs_knot'], PARTS_PER_ENCHANT],
  ['stone', 'Stone', 'earth', ['golem_core'], PARTS_PER_ENCHANT],
  ['gale', 'Gale', 'air', ['wild_egg'], 1],
  ['radiance', 'Radiance', 'light', ['wisp_glow'], PARTS_PER_ENCHANT],
  ['shadow', 'Shadow', 'dark', ['grave_dust', 'hex_charm'], PARTS_PER_ENCHANT],
];
const isWeapon = (g: GearInfo) => g.slot === 'weapon';
const isArmor = (g: GearInfo) => g.slot === 'helmet' || g.slot === 'body' || g.slot === 'boots';
const isShield = (g: GearInfo) => g.slot === 'offhand';

export const ENCHANTMENTS: EnchantDef[] = [
  { id: 'sharp', name: 'Sharpness', levelOffset: 1, values: [0.1, 0.15, 0.2, 0.25, 0.3], goesOn: 'weapons', fits: isWeapon, text: (v) => `+${pct(v)} weapon damage` },
  { id: 'protect', name: 'Protection', levelOffset: 3, values: [0.02, 0.03, 0.04, 0.05, 0.06], goesOn: 'armor and shields', fits: (g) => isArmor(g) || isShield(g), text: (v) => `−${pct(v)} damage taken` },
  { id: 'insight', name: 'Insight', levelOffset: 6, values: [0.01, 0.02, 0.03, 0.04, 0.05], goesOn: 'armor', fits: isArmor, text: (v) => `+${pct(v)} dodge` },
  { id: 'leech', name: 'Leeching', levelOffset: 8, values: [0.03, 0.04, 0.05, 0.06, 0.07], goesOn: 'weapons', fits: isWeapon, text: (v) => `heals ${pct(v)} of weapon damage dealt` },
  // v0.26.0 (CR3): each element's magical parts make an enchantment that adds that element to every weapon hit.
  ...ELEMENTAL.map(([id, name, element, itemIds, qty]) => ({
    id, name, levelOffset: ELEMENTAL_OFFSET, values: ELEMENTAL_VALUES, goesOn: 'weapons', fits: isWeapon, element, parts: { itemIds, qty },
    text: (v: number) => `+${pct(v)} of each hit as ${element[0].toUpperCase()}${element.slice(1)} damage`,
  })),
];

export const ENCHANT_BY_ID: Record<string, EnchantDef> = Object.fromEntries(ENCHANTMENTS.map((e) => [e.id, e]));

/** Essence one enchantment costs, of its tier. */
export const ENCHANT_ESSENCE_COST = 20;
export const MAX_ENCHANT_TIER = 5;
/** Tiers whose essence the game's areas can give. */
export const ENCHANT_TIERS_IN_GAME = REGIONS.length;

export const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/** An enchantment on an item: which one, and its tier (1-5). */
export interface Enchant {
  id: EnchantId;
  tier: number;
}

/** "Sharpness II" */
export function enchantName(e: Enchant): string {
  return `${ENCHANT_BY_ID[e.id]?.name ?? e.id} ${ROMAN[e.tier - 1] ?? e.tier}`;
}

export function enchantValue(e: Enchant): number {
  return ENCHANT_BY_ID[e.id]?.values[e.tier - 1] ?? 0;
}
