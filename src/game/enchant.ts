// Enchanting gear (Milestone 12): 20 essence puts one enchantment on a weapon, shield or piece of armor.
// It happens at once, gives Enchanting XP, and replaces whatever enchantment the item had.

import { ENCHANT_BY_ID, ENCHANT_ESSENCE_COST, ENCHANT_TIERS_IN_GAME, type EnchantDef, type EnchantId } from './data/enchantments';
import type { GearSlot } from './data/items';
import { ITEMS } from './data/items';
import { essenceId } from './data/jewelry';
import { TIER_STATS } from './data/tiers';
import { itemView } from './itemInfo';
import { itemKey, parseItemKey } from './quality';
import { addXp, removeItem } from './rewards';
import { enchantCost } from './stars';
import type { GameState } from './state';
import type { Summary } from './summary';
import { levelForXp } from './xp';

/** The gear to enchant: the item worn in a slot, or one item from a Bank stack. */
export type EnchantTarget = { worn: GearSlot } | { bank: string };

/** XP share per essence. Lower than a recipe's 3/4, since enchanting takes no time. */
const XP_SHARE = 0.5;

/** The Enchanting level a tier of an enchantment needs. */
export function enchantLevel(def: EnchantDef, tier: number): number {
  return TIER_STATS[tier - 1].level + def.levelOffset;
}

export function enchantXp(tier: number): number {
  return Math.round(TIER_STATS[tier - 1].xp * ENCHANT_ESSENCE_COST * XP_SHARE);
}

export function enchantTargetKey(state: GameState, target: EnchantTarget): string | null {
  if ('worn' in target) return state.equipment[target.worn];
  return (state.inventory[target.bank] ?? 0) > 0 ? target.bank : null;
}

/** The item's key once it carries the enchantment. */
export function enchantedKey(key: string, id: EnchantId, tier: number): string {
  const { baseId, quality } = parseItemKey(key);
  return itemKey(baseId, quality, { id, tier });
}

/** The magical parts an elemental enchantment would use (v0.26.0): 5 of whichever kind the Bank has most of, or null. */
export function enchantParts(state: GameState, def: EnchantDef): { itemId: string; qty: number } | null {
  if (!def.parts) return null;
  const best = [...def.parts.itemIds].sort((a, b) => (state.inventory[b] ?? 0) - (state.inventory[a] ?? 0))[0];
  return { itemId: best, qty: def.parts.qty };
}

/** Why this can't be done right now, or null. */
export function enchantProblem(state: GameState, target: EnchantTarget, id: EnchantId, tier: number): string | null {
  const key = enchantTargetKey(state, target);
  const gear = key ? itemView(key)?.def.gear : undefined;
  if (!key || !gear) return "You don't have that item.";
  const def = ENCHANT_BY_ID[id];
  if (!def || !Number.isInteger(tier) || tier < 1 || tier > ENCHANT_TIERS_IN_GAME) return "That enchantment doesn't exist.";
  if (!def.fits(gear)) return `${def.name} only goes on ${def.goesOn}.`;
  if (enchantedKey(key, id, tier) === key) return 'It already has that enchantment.';
  const need = enchantLevel(def, tier);
  if (levelForXp(state.skills.enchanting.xp) < need) return `You need Enchanting level ${need} for that.`;
  const essence = essenceId(tier);
  const cost = enchantCost(state);
  if ((state.inventory[essence] ?? 0) < cost) return `You need ${cost} ${ITEMS[essence].name}.`;
  const parts = enchantParts(state, def);
  if (parts && (state.inventory[parts.itemId] ?? 0) < parts.qty) {
    const names = def.parts!.itemIds.map((id) => ITEMS[id]?.name ?? id).join(' or ');
    return `You need ${parts.qty} ${names}.`;
  }
  return null;
}

/** Enchants the item. Check `enchantProblem` first. */
export function applyEnchant(state: GameState, target: EnchantTarget, id: EnchantId, tier: number, summary: Summary): void {
  const key = enchantTargetKey(state, target);
  if (!key) return;
  const made = enchantedKey(key, id, tier);
  removeItem(state, essenceId(tier), enchantCost(state), summary);
  const parts = enchantParts(state, ENCHANT_BY_ID[id]);
  if (parts) removeItem(state, parts.itemId, parts.qty, summary);
  if ('worn' in target) {
    state.equipment[target.worn] = made;
  } else {
    // Straight in the Bank, not through addItem: it's the same item, so it isn't reported as a new one.
    const left = state.inventory[key] - 1;
    if (left > 0) state.inventory[key] = left;
    else delete state.inventory[key];
    state.inventory[made] = (state.inventory[made] ?? 0) + 1;
  }
  addXp(state, 'enchanting', enchantXp(tier), summary);
}
