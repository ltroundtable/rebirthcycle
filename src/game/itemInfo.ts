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
  };
}

/** Extra healing for a cooked food from its Cooking recipe's mastery (0 to 0.2). */
export function foodHealBonus(state: GameState, def: ItemDef): number {
  if (!def.food) return 0;
  return masteryLevel(state.mastery[masteryKey('cooking', def.food.recipeId)] ?? 0) * COOKING_HEAL_BONUS_PER_LEVEL;
}
