// Item quality for smithed gear. Better quality multiplies the item's damage or armor.
// The odds improve with the recipe's mastery (0-100): mastery raises quality, not speed.

import { ENCHANT_BY_ID, MAX_ENCHANT_TIER, type Enchant, type EnchantId } from './data/enchantments';

export type Quality = 'common' | 'fine' | 'superior' | 'masterwork';

export const QUALITIES: Quality[] = ['common', 'fine', 'superior', 'masterwork'];

export const QUALITY_INFO: Record<Quality, { name: string; multiplier: number }> = {
  common: { name: 'Common', multiplier: 1 },
  fine: { name: 'Fine', multiplier: 1.15 },
  superior: { name: 'Superior', multiplier: 1.3 },
  masterwork: { name: 'Masterwork', multiplier: 1.5 },
};

/**
 * Inventory/equipment key for an item: the plain id, then its quality unless it's common, then its
 * enchantment if it has one: "copper_sword", "copper_sword@fine", "copper_sword@fine~sharp2".
 */
export function itemKey(baseId: string, quality: Quality, enchant: Enchant | null = null): string {
  return `${baseId}${quality === 'common' ? '' : `@${quality}`}${enchant ? `~${enchant.id}${enchant.tier}` : ''}`;
}

/** The item id in a key, without quality or enchantment. */
export function baseIdOf(key: string): string {
  return key.split(/[@~]/, 1)[0];
}

export function parseItemKey(key: string): { baseId: string; quality: Quality; enchant: Enchant | null; valid: boolean } {
  const bad = { baseId: baseIdOf(key), quality: 'common' as Quality, enchant: null, valid: false };
  const [item, mark, ...more] = key.split('~');
  if (more.length) return bad;
  let enchant: Enchant | null = null;
  if (mark !== undefined) {
    const m = /^([a-z]+)([1-9])$/.exec(mark);
    if (!m || !ENCHANT_BY_ID[m[1]] || Number(m[2]) > MAX_ENCHANT_TIER) return bad;
    enchant = { id: m[1] as EnchantId, tier: Number(m[2]) };
  }
  const [baseId, suffix] = item.split('@');
  if (suffix === undefined) return { baseId, quality: 'common', enchant, valid: true };
  if (!(QUALITIES as string[]).includes(suffix) || suffix === 'common') return bad;
  return { baseId, quality: suffix as Quality, enchant, valid: true };
}

/**
 * Quality odds at a recipe mastery level (first guess; tune after play).
 * Mastery 0: 90% Common, 9% Fine, 1% Superior, 0% Masterwork.
 * Mastery 100: 30% Common, 40% Fine, 20% Superior, 10% Masterwork.
 * A planet upgrade adds 10 levels, so it goes on to 110 (v0.21.0).
 */
export function qualityOdds(masteryLevel: number): Record<Quality, number> {
  const m = Math.max(0, Math.min(110, masteryLevel));
  const masterwork = 0.001 * m;
  const superior = 0.01 + 0.0019 * m;
  const fine = 0.09 + 0.0031 * m;
  return { common: 1 - fine - superior - masterwork, fine, superior, masterwork };
}

export function rollQuality(masteryLevel: number): Quality {
  const odds = qualityOdds(masteryLevel);
  let roll = Math.random();
  for (const q of ['masterwork', 'superior', 'fine'] as Quality[]) {
    if (roll < odds[q]) return q;
    roll -= odds[q];
  }
  return 'common';
}
