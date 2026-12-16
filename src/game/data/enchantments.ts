// Gear enchantments (Milestone 12): essence puts one enchantment on a weapon, shield or piece of armor.
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import { EXPLORE_AREAS } from './exploration';
import type { GearInfo } from './items';

export type EnchantId = 'sharp' | 'leech' | 'protect' | 'insight';

export interface EnchantDef {
  id: EnchantId;
  name: string;
  /** Levels after each tier's level (1, 20, 40…) that it unlocks, by Enchanting level. */
  levelOffset: number;
  /** The effect at each tier. */
  values: readonly [number, number, number, number, number];
  /** Where it can go, in words. */
  goesOn: string;
  fits(gear: GearInfo): boolean;
  /** What a value does, e.g. "+10% weapon damage". */
  text(value: number): string;
}

const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
const isWeapon = (g: GearInfo) => g.slot === 'weapon';
const isArmor = (g: GearInfo) => g.slot === 'helmet' || g.slot === 'body' || g.slot === 'boots';
const isShield = (g: GearInfo) => g.slot === 'offhand';

export const ENCHANTMENTS: EnchantDef[] = [
  { id: 'sharp', name: 'Sharpness', levelOffset: 2, values: [0.1, 0.15, 0.2, 0.25, 0.3], goesOn: 'weapons', fits: isWeapon, text: (v) => `+${pct(v)} weapon damage` },
  { id: 'protect', name: 'Protection', levelOffset: 5, values: [0.02, 0.03, 0.04, 0.05, 0.06], goesOn: 'armor and shields', fits: (g) => isArmor(g) || isShield(g), text: (v) => `−${pct(v)} damage taken` },
  { id: 'insight', name: 'Insight', levelOffset: 9, values: [0.01, 0.02, 0.03, 0.04, 0.05], goesOn: 'armor', fits: isArmor, text: (v) => `+${pct(v)} dodge` },
  { id: 'leech', name: 'Leeching', levelOffset: 13, values: [0.03, 0.04, 0.05, 0.06, 0.07], goesOn: 'weapons', fits: isWeapon, text: (v) => `heals ${pct(v)} of weapon damage dealt` },
];

export const ENCHANT_BY_ID: Record<string, EnchantDef> = Object.fromEntries(ENCHANTMENTS.map((e) => [e.id, e]));

/** Essence one enchantment costs, of its tier. */
export const ENCHANT_ESSENCE_COST = 20;
export const MAX_ENCHANT_TIER = 5;
/** Tiers whose essence the game's areas can give. */
export const ENCHANT_TIERS_IN_GAME = EXPLORE_AREAS.length;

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
