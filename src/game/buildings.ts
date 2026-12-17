// The camp's buildings during a life (Milestone 13): what they give, and what stops the next level.
// Kept free of game logic so combat, crafting, gathering and exploring can all use it.

import {
  BUILDING_BY_ID,
  BUILDING_IDS,
  BUILDING_LEVELS,
  buildingInputs,
  buildingSkillLevel,
  type BuildingDef,
  type BuildingId,
} from './data/construction';
import { BUILDING_COST_SHARE } from './data/astrology';
import type { RecipeInput } from './data/crafting';
import { ITEMS } from './data/items';
import { hasPlanet } from './stars';
import type { GameState } from './state';
import { levelForXp } from './xp';

/** A building's level in this life, 0 if it isn't built. */
export function buildingLevel(state: GameState, id: BuildingId): number {
  return state.camp[id];
}

/** What a building gives right now (a share, a chance, or a number of plots or pens), 0 if it isn't built. */
export function campBonus(state: GameState, id: BuildingId): number {
  const level = state.camp[id];
  return level > 0 ? BUILDING_BY_ID[id].values[level - 1] : 0;
}

/** How many of the camp's buildings are standing. */
export function buildingsStanding(state: GameState): number {
  return BUILDING_IDS.filter((id) => state.camp[id] > 0).length;
}

/** Materials a building's level takes right now (Rafter can make it cheaper). */
export function buildingCost(state: GameState, def: BuildingDef, level: number): RecipeInput[] {
  const share = hasPlanet(state, 'construction', 'major2') ? BUILDING_COST_SHARE : 1;
  return buildingInputs(def, level).map((i) => ({ ...i, qty: Math.ceil(i.qty * share - 1e-6) }));
}

/** Why a building's next level can't go up yet, or null if it can. */
export function buildProblem(state: GameState, id: BuildingId): string | null {
  const def = BUILDING_BY_ID[id];
  const next = state.camp[id] + 1;
  if (next > BUILDING_LEVELS) return `Your ${def.name} is as good as it gets for now.`;
  const need = buildingSkillLevel(def, next);
  if (levelForXp(state.skills.construction.xp) < need) return `You need Construction level ${need} for a level ${next} ${def.name}.`;
  const missing = buildingCost(state, def, next).find((i) => (state.inventory[i.itemId] ?? 0) < i.qty);
  return missing ? `Not enough ${ITEMS[missing.itemId].name}: a level ${next} ${def.name} needs ${missing.qty}.` : null;
}
