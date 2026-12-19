// Looks up anything in the inventory/equipment by its key, including quality ("copper_sword@fine").

import type { SpriteId } from '../art/spriteData';
import { FOOD_HEAL_BONUS } from './data/astrology';
import { COOKING_HEAL_BONUS_PER_LEVEL } from './data/crafting';
import { ENCHANT_BY_ID, enchantName, enchantValue, type Enchant, type EnchantId } from './data/enchantments';
import { ITEMS, type ItemDef } from './data/items';
import { masteryKey, masteryLevel } from './mastery';
import { parseItemKey, QUALITY_INFO, type Quality } from './quality';
import { hasPlanet } from './stars';
import type { GameState } from './state';

export interface ItemView {
  key: string;
  def: ItemDef;
  quality: Quality;
  enchant: Enchant | null;
  /** e.g. "Fine Copper Sword", or "Fine Copper Sword (Sharpness II)" */
  name: string;
  sprite: SpriteId;
}

export function itemView(key: string): ItemView | null {
  const { baseId, quality, enchant, valid } = parseItemKey(key);
  const def = ITEMS[baseId];
  if (!def || !valid) return null;
  if (quality !== 'common' && !def.gear) return null;
  if (enchant && !(def.gear && ENCHANT_BY_ID[enchant.id].fits(def.gear))) return null;
  const plain = quality === 'common' ? def.name : `${QUALITY_INFO[quality].name} ${def.name}`;
  return { key, def, quality, enchant, name: enchant ? `${plain} (${enchantName(enchant)})` : plain, sprite: def.sprite };
}

export interface GearStats {
  damage: number | null;
  speedMs: number | null;
  armor: number | null;
  /** Extra attack spell damage from a magic weapon (0.2 = +20%), after quality. */
  spellBonus: number | null;
  /** Hits deal magic damage (wands, staves). */
  magic: boolean;
  /** Armor extras (v0.14.0), after quality: dodge (0.01 = 1 point off enemy hit chance), magic resist, and
   * spell damage, healing and mana refill bonuses (0.02 = +2%). */
  dodge: number | null;
  /** Shields: chance to halve a physical hit. */
  block: number | null;
  magicResist: number | null;
  spellPower: number | null;
  healPower: number | null;
  manaRegen: number | null;
  /** Rings and amulets (v0.16.0), after quality. See GearInfo for what each one does. */
  extraAttack: number | null;
  accuracy: number | null;
  hpRegen: number | null;
  freeSpell: number | null;
  crit: number | null;
  hpBonus: number | null;
  manaBonus: number | null;
  /** The thief's outfit: taken off the chance of being caught stealing. */
  stealth: number | null;
  /** Enchantments (quality doesn't change them). Sharpness and Insight are already in `damage` and `dodge`. */
  leech: number | null;
  /** An elemental enchantment (v0.26.0): its element and the share of each hit dealt as it. */
  element: { type: import('./data/damage').DamageType; share: number } | null;
  protection: number | null;
  /** Boss uniques (v0.23.0), after quality. See GearInfo. */
  lifesteal: number | null;
  lifestealPerMissing: number | null;
  riposte: number | null;
  burn: number | null;
  burnMin: number | null;
}

/** Gear stats after quality. */
export function gearStats(key: string): GearStats | null {
  const view = itemView(key);
  const gear = view?.def.gear;
  if (!view || !gear) return null;
  const mult = QUALITY_INFO[view.quality].multiplier;
  const r = (n: number) => Math.round(n * mult * 10) / 10;
  const share = (n: number | undefined, digits = 1000) => (n !== undefined ? Math.round(n * mult * digits) / digits : null);
  const enchanted = (id: EnchantId) => (view.enchant?.id === id ? enchantValue(view.enchant) : 0);
  const insight = enchanted('insight');
  return {
    damage: gear.damage !== undefined ? r(gear.damage * (1 + enchanted('sharp'))) : null,
    speedMs: gear.speedMs ?? null,
    armor: gear.armor !== undefined ? r(gear.armor) : null,
    spellBonus: gear.spellBonus !== undefined ? Math.round(gear.spellBonus * mult * 1000) / 1000 : null,
    magic: !!gear.magic,
    dodge: gear.dodge !== undefined || insight ? Math.round(((gear.dodge ?? 0) * mult + insight) * 1000) / 1000 : null,
    block: gear.block !== undefined ? Math.round(gear.block * mult * 1000) / 1000 : null,
    magicResist: gear.magicResist !== undefined ? r(gear.magicResist) : null,
    spellPower: gear.spellPower !== undefined ? Math.round(gear.spellPower * mult * 1000) / 1000 : null,
    healPower: gear.healPower !== undefined ? Math.round(gear.healPower * mult * 1000) / 1000 : null,
    manaRegen: gear.manaRegen !== undefined ? Math.round(gear.manaRegen * mult * 1000) / 1000 : null,
    extraAttack: share(gear.extraAttack),
    accuracy: share(gear.accuracy),
    hpRegen: share(gear.hpRegen, 10_000),
    freeSpell: share(gear.freeSpell),
    crit: share(gear.crit),
    hpBonus: share(gear.hpBonus),
    manaBonus: share(gear.manaBonus),
    stealth: gear.stealth ?? null,
    leech: enchanted('leech') || null,
    // An elemental enchantment (v0.26.0): the element, and the share of each hit dealt as it.
    element: view.enchant && ENCHANT_BY_ID[view.enchant.id]?.element ? { type: ENCHANT_BY_ID[view.enchant.id].element!, share: enchantValue(view.enchant) } : null,
    protection: enchanted('protect') || null,
    lifesteal: share(gear.lifesteal, 10_000),
    lifestealPerMissing: share(gear.lifestealPerMissing, 10_000),
    riposte: share(gear.riposte),
    burn: share(gear.burn),
    burnMin: gear.burnMin !== undefined ? r(gear.burnMin) : null,
  };
}

/** Extra healing for a cooked food from its Cooking recipe's mastery (0 to 0.2) and Cooking's planet. */
export function foodHealBonus(state: GameState, def: ItemDef): number {
  if (!def.food) return 0;
  const mastery = masteryLevel(state.mastery[masteryKey('cooking', def.food.recipeId)] ?? 0) * COOKING_HEAL_BONUS_PER_LEVEL;
  return mastery + (hasPlanet(state, 'cooking', 'major2') ? FOOD_HEAL_BONUS : 0);
}
