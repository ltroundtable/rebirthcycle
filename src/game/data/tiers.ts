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

/** Share of the gathering spots met while exploring that are rich (the Lookout adds to it). */
export const RICH_CHANCE = 0.1;

/** Damage and armor multiplier per gear tier (Copper, Pine and Hare ×1 up to Emberite, Ironbark and Bear ×8, and on). */
export const TIER_POWER = [1, 2, 3.5, 5.5, 8, 11, 14.5, 18.5, 23, 28];
