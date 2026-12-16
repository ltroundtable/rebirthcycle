// Equipping from the Bank or the Hero page: the same message, naming whatever went back to the Bank.

import type { GearSlot } from '../../game/data/items';
import { itemView } from '../../game/itemInfo';
import { GEAR_SLOTS } from '../../game/state';
import type { AppContext } from '../types';

/** Equips an item in its own slot, or in `slot` (daggers also fit the off hand). Returns whether it worked. */
export function equipWithToast(ctx: AppContext, key: string, slot?: GearSlot): boolean {
  const { game } = ctx;
  const view = itemView(key);
  const target = slot ?? view?.def.gear?.slot;
  const before = { ...game.state.equipment };
  const error = game.equip(key, slot);
  if (error) {
    ctx.toast(error, 'warn');
    return false;
  }
  // A two-handed weapon also sends the off hand's item back.
  const back = GEAR_SLOTS.filter((s) => before[s] && (s === target || game.state.equipment[s] !== before[s])).map((s) => itemView(before[s]!)?.name ?? 'the old item');
  const where = target === 'offhand' ? ' in your off hand' : '';
  ctx.toast(`Equipped ${view?.name ?? 'it'}${where}${back.length ? ` (${back.join(' and ')} went back to the Bank)` : ''}.`, 'good');
  return true;
}

/** The name of the worn weapon if it needs both hands, or null. */
export function twoHandedWeaponName(ctx: Pick<AppContext, 'game'>): string | null {
  const key = ctx.game.state.equipment.weapon;
  const view = key ? itemView(key) : null;
  return view?.def.gear?.twoHanded ? view.name : null;
}
