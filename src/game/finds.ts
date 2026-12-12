// Finds: gathering spots and enemies unlock for idle play once exploring has turned them up
// enough times. Finds belong to this life (rebirth will reset them).

import { findsNeeded } from './data/exploration';
import type { GameState } from './state';

export function foundCount(state: GameState, key: string): number {
  return state.found[key] ?? 0;
}

/** Whether a gathering spot or enemy ("woodcutting:pine", "combat:field_rat") is unlocked for idle play. */
export function isFound(state: GameState, key: string): boolean {
  const needed = findsNeeded(key);
  return needed !== null && foundCount(state, key) >= needed;
}
