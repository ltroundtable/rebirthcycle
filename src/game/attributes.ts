// Attribute levels (1-100). Everything feeds them (each action gives a share of its skill XP, and so do
// fights), so they need more XP than a skill. v0.24.0: the same shape as the skill curve's ten tiers, a little
// steeper (10% a level against 9%).

import type { TrainedAttributeId } from './data/attributes';
import { LUCKY_COIN_ID } from './data/items';
import type { GameState } from './state';

export const MAX_ATTRIBUTE_LEVEL = 100;

const BASE_XP = 150;
const GROWTH = 1.1;

const TOTAL_XP: number[] = [0, 0];
for (let level = 1; level < MAX_ATTRIBUTE_LEVEL; level++) {
  TOTAL_XP[level + 1] = TOTAL_XP[level] + Math.round(BASE_XP * GROWTH ** (level - 1));
}

export function attributeLevel(xp: number): number {
  let level = 1;
  while (level < MAX_ATTRIBUTE_LEVEL && xp >= TOTAL_XP[level + 1]) level++;
  return level;
}

/** Attribute XP at the start of a level. */
export function attributeXpForLevel(level: number): number {
  return TOTAL_XP[Math.max(1, Math.min(MAX_ATTRIBUTE_LEVEL, Math.floor(level)))];
}

export function attributeProgress(xp: number): { level: number; into: number; needed: number; fraction: number } {
  const level = attributeLevel(xp);
  if (level >= MAX_ATTRIBUTE_LEVEL) return { level, into: 0, needed: 0, fraction: 1 };
  const start = TOTAL_XP[level];
  const needed = TOTAL_XP[level + 1] - start;
  return { level, into: xp - start, needed, fraction: (xp - start) / needed };
}

export function trainedLevel(state: GameState, id: TrainedAttributeId): number {
  return attributeLevel(state.attributes[id].xp);
}

/** Luck = 1 + Lucky Coins currently held. */
export function luck(state: GameState): number {
  return 1 + (state.inventory[LUCKY_COIN_ID] ?? 0);
}
