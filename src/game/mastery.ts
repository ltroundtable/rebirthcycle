// Mastery: every individual action (each tree, ore, recipe, enemy, area, spell, ...) has its own mastery level
// from 0 to 100. It is earned by repeating that action and is NEVER reset by rebirth. v0.24.0: mastery is the main
// source of rebirth power. Each level makes that action 0.5% faster (twice as fast at 100), and more besides.

import type { GameState } from './state';

export const MAX_MASTERY = 100;
export const MASTERY_SPEED_PER_LEVEL = 0.005;
/** Gathering spots (and hunting, extracting and thieving): each level adds a 1% chance that the haul is doubled. */
export const DOUBLE_HAUL_PER_LEVEL = 0.01;
/** Recipes: each level adds a 0.5% chance that the materials are kept. */
export const KEEP_MATERIALS_PER_LEVEL = 0.005;
/** Crops and animals: each level adds a 1% chance that the harvest is doubled. */
export const DOUBLE_HARVEST_PER_LEVEL = 0.01;
/** An area with this much mastery starts every new life charted (v0.24.0). */
export const REMEMBERED_AREA_MASTERY = 25;

/**
 * Attribute mastery (STR/DEX/CON/INT/WIS): same 0-100 curve as action mastery, earned from
 * the attribute's own XP. Each level: +1% XP for that attribute (v0.24.0; 0.1% before). Never reset by rebirth.
 */
export const ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL = 0.01;

/** Mastery total: every 100 mastery levels held (class levels aside) add this to all skill and attribute XP. */
export const MASTERY_TOTAL_XP_PER_100 = 0.01;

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

/** Multiply an action's base time by this. Level 100 → 0.5 (twice as fast). */
export function masterySpeedMultiplier(level: number): number {
  return 1 - level * MASTERY_SPEED_PER_LEVEL;
}

/** Each save's mastery total, kept until a mastery level changes (addMasteryXp and addAttributeXp clear it). */
const totals = new WeakMap<GameState, number>();

/**
 * Every mastery level held, of every kind together: actions, enemies, areas, spells, planets, crops and herds,
 * and the five attributes. Class levels don't count (they have their own constellations).
 */
export function masteryTotal(state: GameState): number {
  const cached = totals.get(state);
  if (cached !== undefined) return cached;
  let total = 0;
  for (const [key, xp] of Object.entries(state.mastery)) if (!key.startsWith('class:')) total += masteryLevel(xp);
  for (const xp of Object.values(state.attributeMastery)) total += masteryLevel(xp);
  totals.set(state, total);
  return total;
}

/** Call when a mastery level changes. */
export function masteryTotalChanged(state: GameState): void {
  totals.delete(state);
}

/** The mastery total's bonus to skill and attribute XP: +1% per 100 levels (multiply by this). */
export function masteryTotalXp(state: GameState): number {
  return 1 + Math.floor(masteryTotal(state) / 100) * MASTERY_TOTAL_XP_PER_100;
}
