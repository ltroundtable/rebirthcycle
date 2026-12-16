// Mastery: every individual action (each tree, later each ore, recipe, ...) has its own
// mastery level from 0 to 100. It is earned by repeating that action and is NEVER reset
// by rebirth. Each level makes that action 0.25% faster.


export const MAX_MASTERY = 100;
export const MASTERY_SPEED_PER_LEVEL = 0.0025;

/**
 * Attribute mastery (STR/DEX/CON/INT/WIS): same 0-100 curve as action mastery, earned from
 * the attribute's own XP. Each level: +0.1% XP for that attribute. Never reset by rebirth.
 */
export const ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL = 0.001;

/**
 * Luck mastery = total Lucky Coins ever found on this save (no cap, never lowered).
 * Each one makes coins 0.001% more likely (relative), so 10,000 coins found = +10% odds.
 */
export const LUCK_MASTERY_BONUS_PER_COIN = 0.00001;

/**
 * Mastery XP an action gives per second of its base time, so slow and fast actions (and every tier)
 * master at the same pace. Kills, casts and encounters give fixed amounts on the same scale.
 */
export const MASTERY_XP_PER_SECOND = 5;

/**
 * TOTAL_MASTERY_XP[level] = mastery XP needed to reach that level. Mastery is gathered over many lives,
 * so it takes the longest of all: about 5 million XP (v0.17.0). Up to about level 40 it goes as fast as
 * it did before (3.4 hours on one action); level 60 takes about 15 hours, 80 about 65 and 100 about 276.
 */
const MASTERY_BASE_XP = 270;
const MASTERY_GROWTH = 1.075;
const TOTAL_MASTERY_XP: number[] = [0];
for (let level = 0; level < MAX_MASTERY; level++) {
  TOTAL_MASTERY_XP[level + 1] = TOTAL_MASTERY_XP[level] + Math.round(MASTERY_BASE_XP * MASTERY_GROWTH ** level);
}

/** Key for an action's mastery: a skill id (or "combat") plus the target, e.g. "woodcutting:pine". */
export function masteryKey(skill: string, target: string): string {
  return `${skill}:${target}`;
}

export function masteryLevel(xp: number): number {
  let level = 0;
  while (level < MAX_MASTERY && xp >= TOTAL_MASTERY_XP[level + 1]) level++;
  return level;
}

export function masteryXpForLevel(level: number): number {
  return TOTAL_MASTERY_XP[Math.max(0, Math.min(MAX_MASTERY, level))];
}

export function masteryProgress(xp: number): { level: number; fraction: number } {
  const level = masteryLevel(xp);
  if (level >= MAX_MASTERY) return { level, fraction: 1 };
  const start = TOTAL_MASTERY_XP[level];
  return { level, fraction: (xp - start) / (TOTAL_MASTERY_XP[level + 1] - start) };
}

/** Multiply an action's base time by this. Level 100 → 0.75 (25% faster). */
export function masterySpeedMultiplier(level: number): number {
  return 1 - level * MASTERY_SPEED_PER_LEVEL;
}
