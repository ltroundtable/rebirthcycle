// At camp (whenever the hero isn't fighting or exploring): mana refills, and the Shelter adds to HP regen.
// With Wanderlust's Auto-explore on, a hero who fell heads back out once HP is full.

import { heroStats, type HeroStats } from './combat';
import { exploreArea } from './data/exploration';
import { areaUnlocked, newTrip } from './explore';
import type { GameState } from './state';
import type { Summary } from './summary';
import { upgradeRank } from './upgrades';

/** HP healed per second at camp: the hero's own regen (with any Quartz Ring) plus what the Shelter adds. */
export function restHpPerSecond(hero: HeroStats): number {
  return hero.maxHp * (hero.hpRegen + hero.campRegen);
}

/**
 * Refills HP and mana for `ms` at camp. Away from camp (`atCamp` false: stealing in town, v0.22.0) only the hero's
 * own regen works, not the Shelter.
 */
export function restFor(state: GameState, ms: number, atCamp = true): void {
  const seconds = ms / 1000;
  const hero = heroStats(state);
  state.hero.hp = Math.min(hero.maxHp, state.hero.hp + (atCamp ? restHpPerSecond(hero) : hero.maxHp * hero.hpRegen) * seconds);
  state.hero.mana = Math.min(hero.maxMana, state.hero.mana + hero.manaRegen * seconds);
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
  const hero = heroStats(state);
  const fullHp = hero.maxHp;
  const missing = Math.max(0, fullHp - state.hero.hp);
  const needMs = (missing / restHpPerSecond(hero)) * 1000;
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
