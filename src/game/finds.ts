// Finds: gathering spots and enemies unlock for idle play once exploring has turned them up
// enough times. Finds belong to this life (rebirth resets them).

import { enemyFindKey, EXPLORE_AREAS, findsNeeded, type ExploreAreaDef } from './data/exploration';
import type { GameState } from './state';
import { findsReduction } from './upgrades';

export function foundCount(state: GameState, key: string): number {
  return state.found[key] ?? 0;
}

/** Finds an area's spots and enemies need, after Old Trails (never below 1). */
export function areaFindsNeeded(state: GameState, area: ExploreAreaDef): number {
  return Math.max(1, area.findsNeeded - findsReduction(state));
}

/** Finds needed to unlock a spot or enemy for idle play, after Old Trails, or null if it can't be. */
export function findsNeededFor(state: GameState, key: string): number | null {
  const needed = findsNeeded(key);
  return needed === null ? null : Math.max(1, needed - findsReduction(state));
}

/** An area's spots and regular enemies (not its elite or boss), as find keys. */
export function areaFindKeys(area: ExploreAreaDef): string[] {
  // Stone and sand spots share one find each (v0.25.0), so an area counts each find once.
  return [...new Set(area.spots.map((spot) => spot.findKey)), ...area.enemyIds.map(enemyFindKey)];
}

/** How many of an area's spots and regular enemies are unlocked for idle play. */
export function areaChartProgress(state: GameState, area: ExploreAreaDef): { have: number; need: number } {
  const keys = areaFindKeys(area);
  return { have: keys.filter((key) => isFound(state, key)).length, need: keys.length };
}

/** An area is charted once every spot and regular enemy there is unlocked for idle play. */
export function areaCharted(state: GameState, area: ExploreAreaDef): boolean {
  const p = areaChartProgress(state, area);
  return p.have >= p.need;
}

/** Records every area that is charted now in the lifetime list (the Completion Log). */
export function noteCharted(state: GameState): void {
  for (const a of EXPLORE_AREAS) if (!state.stats.areasCharted.includes(a.id) && areaCharted(state, a)) state.stats.areasCharted.push(a.id);
}

/** Whether a gathering spot or enemy ("woodcutting:pine", "combat:field_rat") is unlocked for idle play. */
export function isFound(state: GameState, key: string): boolean {
  const needed = findsNeededFor(state, key);
  return needed !== null && foundCount(state, key) >= needed;
}
