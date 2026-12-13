// Resting at camp: HP and mana refill while the hero isn't fighting or exploring.
// With Wanderlust's Auto-explore on, a hero who fell heads back out once HP is full.

import { manaRegen, maxHp, maxMana } from './combat';
import { REGEN_PER_SECOND } from './data/combat';
import { exploreArea } from './data/exploration';
import { areaUnlocked, newTrip } from './explore';
import type { GameState } from './state';
import type { Summary } from './summary';
import { upgradeRank } from './upgrades';

/** Refills HP and mana for `ms` of rest. */
export function restFor(state: GameState, ms: number): void {
  const seconds = ms / 1000;
  const fullHp = maxHp(state);
  state.hero.hp = Math.min(fullHp, state.hero.hp + fullHp * REGEN_PER_SECOND * seconds);
  state.hero.mana = Math.min(maxMana(state), state.hero.mana + manaRegen(state) * seconds);
}

/** Whether the Explore page's Auto-explore switch can be used (Wanderlust bought). */
export function hasAutoExplore(state: GameState): boolean {
  return upgradeRank(state, 'wanderlust') > 0;
}

/** True while a fallen hero rests at camp, waiting to head back out (Auto-explore). */
export function autoExploreWaiting(state: GameState): boolean {
  return (
    state.autoExplore.returnTo !== null &&
    state.autoExplore.on &&
    hasAutoExplore(state) &&
    !state.explore &&
    !state.combat &&
    !state.action
  );
}

/**
 * Rests for up to `ms`. Once HP is full, the hero sets out for the area again.
 * Returns the time left over after setting out (0 if still resting).
 */
export function restThenSetOut(state: GameState, ms: number, summary: Summary): number {
  const areaId = state.autoExplore.returnTo;
  const area = areaId ? exploreArea(areaId) : undefined;
  if (!area || !areaUnlocked(state, area)) {
    state.autoExplore.returnTo = null;
    restFor(state, ms);
    return 0;
  }
  const fullHp = maxHp(state);
  const missing = Math.max(0, fullHp - state.hero.hp);
  const needMs = (missing / (fullHp * REGEN_PER_SECOND)) * 1000;
  if (needMs > ms) {
    restFor(state, ms);
    return 0;
  }
  restFor(state, needMs);
  state.hero.hp = fullHp;
  state.autoExplore.returnTo = null;
  state.explore = newTrip(state, area);
  summary.exploreLog.push(`Fully rested, your hero sets out for ${area.name} again.`);
  return ms - needMs;
}
