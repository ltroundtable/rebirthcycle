// What the rebirth shop's upgrades do during a life. Kept free of game logic so anything can use it.

import {
  BASE_OFFLINE_HOURS,
  BORN_STRONG_LEVELS_PER_RANK,
  HEAD_START_LEVELS_PER_RANK,
  LONG_REST_HOURS_PER_RANK,
  OLD_TRAILS_PER_RANK,
  QUICK_HANDS_PER_RANK,
  QUICK_STUDY_PER_RANK,
  REBIRTH_BOSS_ID,
  UPGRADE_BY_ID,
  type UpgradeId,
} from './data/rebirth';
import type { GameState } from './state';

export function upgradeRank(state: GameState, id: UpgradeId): number {
  return Math.min(UPGRADE_BY_ID[id].costs.length, state.rebirth.upgrades[id] ?? 0);
}

/** Multiply gathering and crafting action times by this (Quick Hands). */
export function quickHandsMultiplier(state: GameState): number {
  return 1 - QUICK_HANDS_PER_RANK * upgradeRank(state, 'quick_hands');
}

/** Multiply skill and attribute XP by this (Quick Study). */
export function quickStudyMultiplier(state: GameState): number {
  return 1 + QUICK_STUDY_PER_RANK * upgradeRank(state, 'quick_study');
}

/** The level STR, DEX, CON, INT and WIS start at in a new life (Born Strong). */
export function bornStrongLevel(state: GameState): number {
  return Math.max(1, BORN_STRONG_LEVELS_PER_RANK * upgradeRank(state, 'born_strong'));
}

/** The level every skill, Exploration too, starts at in a new life (Head Start, v0.24.0). */
export function headStartLevel(state: GameState): number {
  return Math.max(1, HEAD_START_LEVELS_PER_RANK * upgradeRank(state, 'head_start'));
}

/** Hours of offline progress (Long Rest). */
export function offlineCapHours(state: GameState): number {
  return BASE_OFFLINE_HOURS + LONG_REST_HOURS_PER_RANK * upgradeRank(state, 'long_rest');
}

/** Fewer finds needed per spot or enemy (Old Trails). */
export function findsReduction(state: GameState): number {
  return OLD_TRAILS_PER_RANK * upgradeRank(state, 'old_trails');
}

/** Rebirth unlocks for good with the first Cinder Drake win. */
export function rebirthUnlocked(state: GameState): boolean {
  return state.stats.bossCoinsClaimed.includes(REBIRTH_BOSS_ID);
}
