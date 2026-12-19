// Ten tiers, one every 10 levels (v0.24.0; five tiers every 20 levels before). All skills share the same times and
// XP so they level at the same pace. Each tier's actions pay about 1.5 times the XP per second of the tier before,
// and with the steeper level curve (xp.ts) each tier takes about 1.6 times as long as the last.
export const TIER_STATS = [
  { level: 1, durationMs: 3000, xp: 10 },
  { level: 10, durationMs: 4000, xp: 20 },
  { level: 20, durationMs: 5000, xp: 38 },
  { level: 30, durationMs: 6000, xp: 68 },
  { level: 40, durationMs: 7000, xp: 118 },
  { level: 50, durationMs: 8000, xp: 200 },
  { level: 60, durationMs: 9000, xp: 340 },
  { level: 70, durationMs: 10000, xp: 570 },
  { level: 80, durationMs: 11000, xp: 940 },
  { level: 90, durationMs: 12000, xp: 1540 },
];

export const TIER_COUNT = TIER_STATS.length;

/** The tier a level belongs to: 1 for levels 1–9, 2 for 10–19, and so on up to 10. */
export function tierForLevel(level: number): number {
  return Math.max(1, Math.min(TIER_COUNT, Math.floor(level / 10) + 1));
}

// ---- Crafting time and XP (v0.25.0, rework point CR0) ----
// A recipe's XP is its materials × what one material is worth at the recipe's level. That worth is 3/4 of a gather's
// XP at each tier's first level, and rises smoothly (geometrically) from one tier's first level to the next, so a
// recipe unlocked later in a tier always pays more per material than one before it. Time rises the same way
// (linearly), and bigger recipes take longer: 0.5 + 0.25 per material of the level's base time.

/** The tier a level sits in for the curve, and how far it is toward the next tier's first level (0–1). */
function tierSpan(level: number): { t: number; next: number; f: number } {
  let t = 0;
  while (t < TIER_COUNT - 1 && level >= TIER_STATS[t + 1].level) t++;
  const next = Math.min(t + 1, TIER_COUNT - 1);
  const span = next === t ? 10 : TIER_STATS[next].level - TIER_STATS[t].level;
  return { t, next, f: (level - TIER_STATS[t].level) / span };
}

/** XP one material is worth at a recipe level. */
export function xpPerMaterial(level: number): number {
  const { t, next, f } = tierSpan(level);
  const a = TIER_STATS[t].xp;
  // Past the last tier the curve keeps the last tier's rate of growth.
  const b = next === t ? (a * a) / TIER_STATS[t - 1].xp : TIER_STATS[next].xp;
  return 0.75 * a * Math.pow(b / a, f);
}

/** A recipe's XP for its level and how many materials it takes. */
export function craftXp(level: number, materials: number): number {
  return Math.round(xpPerMaterial(level) * materials);
}

/** A recipe's base time for its level and how many materials it takes. */
export function craftMs(level: number, materials: number): number {
  const { t, next, f } = tierSpan(level);
  const a = TIER_STATS[t].durationMs;
  const b = next === t ? a + 1000 : TIER_STATS[next].durationMs;
  return Math.round((a + (b - a) * f) * (0.5 + 0.25 * materials));
}

/** Share of the gathering spots met while exploring that are rich (the Lookout adds to it). */
export const RICH_CHANCE = 0.1;

/** Damage and armor multiplier per gear tier (Copper, Pine and Hare ×1 up to Emberite, Ironbark and Bear ×8, and on). */
export const TIER_POWER = [1, 2, 3.5, 5.5, 8, 11, 14.5, 18.5, 23, 28];
