// Finds: gathering spots and enemies unlock for idle play once exploring has turned them up
// enough times. Finds belong to this life (rebirth resets them).

import { findsNeeded, type ExploreAreaDef } from './data/exploration';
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

/** Whether a gathering spot or enemy ("woodcutting:pine", "combat:field_rat") is unlocked for idle play. */
export function isFound(state: GameState, key: string): boolean {
  const needed = findsNeededFor(state, key);
  return needed !== null && foundCount(state, key) >= needed;
}
