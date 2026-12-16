// Looks up anything in the inventory/equipment by its key, including quality ("copper_sword@fine").

import type { SpriteId } from '../art/spriteData';
import { COOKING_HEAL_BONUS_PER_LEVEL } from './data/crafting';
import { ITEMS, type ItemDef } from './data/items';
import { masteryKey, masteryLevel } from './mastery';
import { parseItemKey, QUALITY_INFO, type Quality } from './quality';
import type { GameState } from './state';

export interface ItemView {
  key: string;
  def: ItemDef;
  quality: Quality;
  /** e.g. "Fine Copper Sword" */
  name: string;
  sprite: SpriteId;
}

export function itemView(key: string): ItemView | null {
  const { baseId, quality, valid } = parseItemKey(key);
  const def = ITEMS[baseId];
  if (!def || !valid) return null;
  if (quality !== 'common' && !def.gear) return null;
  const name = quality === 'common' ? def.name : `${QUALITY_INFO[quality].name} ${def.name}`;
  return { key, def, quality, name, sprite: def.sprite };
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
}

/** Gear stats after quality. */
export function gearStats(key: string): GearStats | null {
  const view = itemView(key);
  const gear = view?.def.gear;
  if (!view || !gear) return null;
  const mult = QUALITY_INFO[view.quality].multiplier;
  const r = (n: number) => Math.round(n * mult * 10) / 10;
  return {
    damage: gear.damage !== undefined ? r(gear.damage) : null,
    speedMs: gear.speedMs ?? null,
    armor: gear.armor !== undefined ? r(gear.armor) : null,
    spellBonus: gear.spellBonus !== undefined ? Math.round(gear.spellBonus * mult * 1000) / 1000 : null,
    magic: !!gear.magic,
    dodge: gear.dodge !== undefined ? Math.round(gear.dodge * mult * 1000) / 1000 : null,
    block: gear.block !== undefined ? Math.round(gear.block * mult * 1000) / 1000 : null,
    magicResist: gear.magicResist !== undefined ? r(gear.magicResist) : null,
    spellPower: gear.spellPower !== undefined ? Math.round(gear.spellPower * mult * 1000) / 1000 : null,
    healPower: gear.healPower !== undefined ? Math.round(gear.healPower * mult * 1000) / 1000 : null,
    manaRegen: gear.manaRegen !== undefined ? Math.round(gear.manaRegen * mult * 1000) / 1000 : null,
  };
}

/** Extra healing for a cooked food from its Cooking recipe's mastery (0 to 0.2). */
export function foodHealBonus(state: GameState, def: ItemDef): number {
  if (!def.food) return 0;
  return masteryLevel(state.mastery[masteryKey('cooking', def.food.recipeId)] ?? 0) * COOKING_HEAL_BONUS_PER_LEVEL;
}
