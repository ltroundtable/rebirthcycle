// Skill levels and XP. First-guess curve for playtesting; tune after play.

export const MAX_LEVEL = 100;

/**
 * XP to go from level 1 to 2. Each later level needs GROWTH times more (v0.24.0: 9%, from 6.5%, with ten tiers
 * one every 10 levels). Level 100 takes about 11.3 million XP (1.2 million before); working only on a tier's own
 * action, each tier's 10 levels take about 1.6 times as long as the last: about 13 minutes for levels 1–10,
 * 35 for 20–30 and 14 hours for 90–100.
 */
const BASE_XP = 200;
const GROWTH = 1.09;

/** TOTAL_XP[level] = total XP needed to reach that level (index 0 unused). */
const TOTAL_XP: number[] = [0, 0];
for (let level = 1; level < MAX_LEVEL; level++) {
  TOTAL_XP[level + 1] = TOTAL_XP[level] + Math.round(BASE_XP * GROWTH ** (level - 1));
}

export function xpForLevel(level: number): number {
  return TOTAL_XP[Math.max(1, Math.min(MAX_LEVEL, level))];
}

export function levelForXp(xp: number): number {
  let level = 1;
  while (level < MAX_LEVEL && xp >= TOTAL_XP[level + 1]) level++;
  return level;
}

export interface LevelProgress {
  level: number;
  /** XP earned since the start of this level. */
  into: number;
  /** XP this level takes in total (0 at max level). */
  needed: number;
  /** 0..1 progress toward the next level (1 at max level). */
  fraction: number;
}

export function levelProgress(xp: number): LevelProgress {
  const level = levelForXp(xp);
  if (level >= MAX_LEVEL) return { level, into: xp - TOTAL_XP[MAX_LEVEL], needed: 0, fraction: 1 };
  const start = TOTAL_XP[level];
  const needed = TOTAL_XP[level + 1] - start;
  const into = xp - start;
  return { level, into, needed, fraction: into / needed };
}
