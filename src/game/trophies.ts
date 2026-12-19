// The Trophy Hall (v0.26.0, rework point EX5): a camp building whose shelves hold the elites' and bosses' trophies.
// Each level opens a region's shelf (Greenmeadow, then Mirewood, then Cinder). A trophy on its shelf makes the hero
// hit harder and take less damage in its own area: an elite's trophy in the elite's area, a boss's in its boss area.
// With all four of a region's trophies up, every bonus doubles and covers the whole region. The hall starts over
// with the rest of the camp at rebirth.

import { REGIONS, type EnemyDef } from './data/combat';
import { EXPLORE_AREAS, exploreArea, regionAreas } from './data/exploration';
import { campBonus } from './buildings';
import { removeItem } from './rewards';
import type { GameState } from './state';
import type { Summary } from './summary';

/** Each displayed trophy: this much more damage and this much less damage taken in its area... */
export const TROPHY_BONUS = 0.03;
/** ...and with a region's set complete, this much everywhere in the region. */
export const TROPHY_SET_BONUS = 0.06;

/** The trophy each elite and boss drops. */
export const TROPHY_OF: Record<string, string> = {
  mother_gnaw: 'mother_gnaws_tail',
  old_tusk: 'old_tusks_tusk',
  cairn_warden: 'wardens_seal',
  goblin_king: 'goblin_kings_tooth',
  gulper: 'gulpers_stone',
  lanternjaw: 'lanternjaws_lure',
  mire_king: 'mire_crown',
  bandit_captain: 'captains_badge',
  scorchback: 'scorchback_plate',
  kiln_golem: 'kiln_heart',
  magmaw: 'magma_core',
  cinder_drake: 'drake_scale',
};

/** An area's trophy: its elite's, or (a boss area) its boss's. */
export function areaTrophy(areaId: string): string | null {
  const area = exploreArea(areaId);
  const foe = area?.eliteId ?? area?.bossId;
  return foe ? (TROPHY_OF[foe] ?? null) : null;
}

/** A region's trophies, in area order: three elites' and its boss's. */
export function regionTrophies(regionId: string): string[] {
  return regionAreas(regionId).flatMap((a) => {
    const t = areaTrophy(a.id);
    return t ? [t] : [];
  });
}

/** Regions whose shelves the hall has (its level: 1 Greenmeadow, 2 Mirewood, 3 Cinder). */
export function hallShelves(state: GameState): number {
  return campBonus(state, 'trophy_hall');
}

export function trophyDisplayed(state: GameState, trophyId: string): boolean {
  return state.trophyHall.includes(trophyId);
}

/** Why a trophy can't go up now, or null. */
export function displayProblem(state: GameState, trophyId: string): string | null {
  const area = EXPLORE_AREAS.find((a) => areaTrophy(a.id) === trophyId);
  const region = REGIONS.find((r) => r.id === area?.regionId);
  if (!area || !region) return "That isn't a trophy.";
  if (trophyDisplayed(state, trophyId)) return "It's already on its shelf.";
  if (hallShelves(state) < region.tier) return `Build the Trophy Hall to level ${region.tier} for ${region.name}'s shelf.`;
  if ((state.inventory[trophyId] ?? 0) < 1) return "You don't have one.";
  return null;
}

/** Puts a trophy on its shelf, using it up. Check `displayProblem` first. */
export function displayTrophy(state: GameState, trophyId: string, summary: Summary): void {
  if (displayProblem(state, trophyId)) return;
  removeItem(state, trophyId, 1, summary);
  state.trophyHall.push(trophyId);
}

/** Whether all of a region's trophies are on their shelf. */
export function regionSetComplete(state: GameState, regionId: string): boolean {
  const all = regionTrophies(regionId);
  return all.length > 0 && all.every((t) => trophyDisplayed(state, t));
}

/** More damage dealt (and less taken) fighting an enemy, from the hall: its area's trophy, or its region's full set. */
export function trophyBonus(state: GameState, enemy: EnemyDef): number {
  if (!state.trophyHall.length) return 0;
  const area = exploreArea(enemy.areaId);
  if (!area) return 0;
  if (regionSetComplete(state, area.regionId)) return TROPHY_SET_BONUS;
  const trophy = areaTrophy(area.id);
  return trophy && trophyDisplayed(state, trophy) ? TROPHY_BONUS : 0;
}
