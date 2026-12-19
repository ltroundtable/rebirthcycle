// Bird's Nests (v0.25.0, rework point GA1): 1% of chops knock one down. Opened from the Bank, each holds 2–4 seeds
// picked at random from every seed in the game, whatever the tier (a higher-tier seed still needs the Farming level to
// plant), and now and then a Wild Egg.

import { ALL_SEEDS, BIRDS_NEST_ID, WILD_EGG_ID } from './data/growing';
import { addItem, removeItem } from './rewards';
import type { GameState } from './state';
import type { Summary } from './summary';

export const NEST_SEEDS = [2, 4] as const;
export const NEST_EGG_CHANCE = 0.1;

/** Opens up to `count` Bird's Nests from the Bank. Returns what came out, or null if there were none. */
export function openNests(state: GameState, count: number, summary: Summary): Record<string, number> | null {
  const n = Math.min(Math.floor(count), state.inventory[BIRDS_NEST_ID] ?? 0);
  if (n <= 0) return null;
  removeItem(state, BIRDS_NEST_ID, n, summary);
  const got: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const seeds = NEST_SEEDS[0] + Math.floor(Math.random() * (NEST_SEEDS[1] - NEST_SEEDS[0] + 1));
    for (let j = 0; j < seeds; j++) {
      const seed = ALL_SEEDS[Math.floor(Math.random() * ALL_SEEDS.length)];
      got[seed] = (got[seed] ?? 0) + 1;
    }
    if (Math.random() < NEST_EGG_CHANCE) got[WILD_EGG_ID] = (got[WILD_EGG_ID] ?? 0) + 1;
  }
  for (const [id, qty] of Object.entries(got)) addItem(state, id, qty, summary);
  summary.nestsOpened += n;
  return got;
}
