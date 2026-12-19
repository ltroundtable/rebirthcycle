// Potions and poisons in fights (Milestone 9). Since v0.25.0 the Fight and Explore pages pick one combat potion:
// a potion is drunk at the start of a fight when none is active and lasts a number of fights; the Poison coats the
// weapon and lasts a number of weapon hits that land.

import { ALCHEMY_DURATION_BONUS_PER_LEVEL, type PoisonInfo, type PotionInfo } from './data/alchemy';
import { BREW_DURATION_BONUS } from './data/astrology';
import { ITEMS } from './data/items';
import { masteryKey, masteryLevel } from './mastery';
import { removeItem } from './rewards';
import { hasPlanet } from './stars';
import type { GameState } from './state';
import type { Summary } from './summary';
import { takeLongBrew } from './skillPotions';

/** How much longer a brew lasts from its Alchemy recipe's mastery (0 to 0.5) and its planet. */
export function alchemyDurationBonus(state: GameState, recipeId: string): number {
  const mastery = masteryLevel(state.mastery[masteryKey('alchemy', recipeId)] ?? 0) * ALCHEMY_DURATION_BONUS_PER_LEVEL;
  return mastery + (hasPlanet(state, 'alchemy', 'major2') ? BREW_DURATION_BONUS : 0);
}

export function potionInfo(itemId: string | null | undefined): PotionInfo | null {
  return (itemId && ITEMS[itemId]?.potion) || null;
}

export function poisonInfo(itemId: string | null | undefined): PoisonInfo | null {
  return (itemId && ITEMS[itemId]?.poison) || null;
}

/** Fights one of this potion lasts, with Alchemy mastery. */
export function potionFights(state: GameState, itemId: string): number {
  const p = potionInfo(itemId);
  return p ? Math.round(p.fights * (1 + alchemyDurationBonus(state, p.recipeId))) : 0;
}

/** Weapon hits one coating of this poison lasts, with Alchemy mastery. */
export function poisonHits(state: GameState, itemId: string): number {
  const p = poisonInfo(itemId);
  return p ? Math.round(p.hits * (1 + alchemyDurationBonus(state, p.recipeId))) : 0;
}

/** The active Potion of Might's bonus (0.1 = +10% damage), or 0. */
export function mightBonus(state: GameState): number {
  const active = state.buffs.potion;
  const p = potionInfo(active?.itemId);
  return active && p?.kind === 'might' && active.fightsLeft > 0 ? p.power : 0;
}

/** The active Potion of Warding's cut to damage taken (0.1 = −10%), or 0. */
export function wardBonus(state: GameState): number {
  const active = state.buffs.potion;
  const p = potionInfo(active?.itemId);
  return active && p?.kind === 'ward' && active.fightsLeft > 0 ? p.power : 0;
}

/** A fight starts: if no potion is active, drink the chosen one (if there's one in the Bank). */
export function beginFight(state: GameState, summary: Summary, log: (line: string) => void): void {
  const active = state.buffs.potion;
  if (active && active.fightsLeft > 0) return;
  state.buffs.potion = null;
  const key = state.combatSettings.potionKey;
  if (!key || !potionInfo(key) || (state.inventory[key] ?? 0) < 1) return;
  removeItem(state, key, 1, summary);
  // A brew made under a Gatherer's Draught lasts longer (v0.25.0).
  const fights = Math.round(potionFights(state, key) * (1 + takeLongBrew(state, key)));
  state.buffs.potion = { itemId: key, fightsLeft: fights };
  log(`You drink a ${ITEMS[key].name} (${fights} fights).`);
}

/** A fight ended, won or lost: the active potion has one fight fewer left. */
export function endFight(state: GameState): void {
  const active = state.buffs.potion;
  if (!active) return;
  active.fightsLeft -= 1;
  if (active.fightsLeft <= 0) state.buffs.potion = null;
}

/**
 * A weapon hit lands: re-coat the weapon if the coating ran out (and there's poison in the Bank),
 * then use one hit of it. Returns the poison to put on the enemy, or null.
 */
export function usePoisonHit(state: GameState, summary: Summary, log: (line: string) => void): PoisonInfo | null {
  let coat = state.buffs.poison;
  if (!coat || coat.hitsLeft <= 0 || !poisonInfo(coat.itemId)) {
    state.buffs.poison = null;
    // The Poison shares the combat potion's slot (v0.25.0).
    const key = state.combatSettings.potionKey;
    if (!key || !poisonInfo(key) || (state.inventory[key] ?? 0) < 1) return null;
    removeItem(state, key, 1, summary);
    const hits = Math.round(poisonHits(state, key) * (1 + takeLongBrew(state, key)));
    coat = { itemId: key, hitsLeft: hits };
    state.buffs.poison = coat;
    log(`You coat your weapon with ${ITEMS[key].name} (${hits} hits).`);
  }
  const info = poisonInfo(coat.itemId);
  coat.hitsLeft -= 1;
  if (coat.hitsLeft <= 0) state.buffs.poison = null;
  return info;
}
