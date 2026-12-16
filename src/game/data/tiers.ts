// Tiers every 20 levels. All three skills share the same times and XP so they level
// at the same pace. First-guess numbers for playtesting; tune after play.
export const TIER_STATS = [
  { level: 1, durationMs: 3000, xp: 10 },
  { level: 20, durationMs: 4000, xp: 25 },
  { level: 40, durationMs: 5000, xp: 60 },
  { level: 60, durationMs: 6000, xp: 140 },
  { level: 80, durationMs: 8000, xp: 280 },
];

/** Share of the gathering spots met while exploring that are rich (the Lookout adds to it). */
export const RICH_CHANCE = 0.1;

/** Damage and armor multiplier per gear tier (Copper, Pine and Hare ×1 up to Emberite, Ironbark and Bear ×8). */
export const TIER_POWER = [1, 2, 3.5, 5.5, 8];
