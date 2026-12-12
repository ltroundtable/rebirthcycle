// Item quality for smithed gear. Better quality multiplies the item's damage or armor.
// The odds improve with the recipe's mastery (0-100): mastery raises quality, not speed.

export type Quality = 'common' | 'fine' | 'superior' | 'masterwork';

export const QUALITIES: Quality[] = ['common', 'fine', 'superior', 'masterwork'];

export const QUALITY_INFO: Record<Quality, { name: string; multiplier: number }> = {
  common: { name: 'Common', multiplier: 1 },
  fine: { name: 'Fine', multiplier: 1.15 },
  superior: { name: 'Superior', multiplier: 1.3 },
  masterwork: { name: 'Masterwork', multiplier: 1.5 },
};

/** Inventory/equipment key for an item at a quality. Common items use the plain id. */
export function itemKey(baseId: string, quality: Quality): string {
  return quality === 'common' ? baseId : `${baseId}@${quality}`;
}

export function parseItemKey(key: string): { baseId: string; quality: Quality; valid: boolean } {
  const [baseId, suffix] = key.split('@');
  if (suffix === undefined) return { baseId, quality: 'common', valid: true };
  const valid = (QUALITIES as string[]).includes(suffix) && suffix !== 'common';
  return { baseId, quality: valid ? (suffix as Quality) : 'common', valid };
}

/**
 * Quality odds at a recipe mastery level (first guess; tune after play).
 * Mastery 0: 90% Common, 9% Fine, 1% Superior, 0% Masterwork.
 * Mastery 100: 30% Common, 40% Fine, 20% Superior, 10% Masterwork.
 */
export function qualityOdds(masteryLevel: number): Record<Quality, number> {
  const m = Math.max(0, Math.min(100, masteryLevel));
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
