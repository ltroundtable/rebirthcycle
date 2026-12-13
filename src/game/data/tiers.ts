// Tiers every 20 levels. All three skills share the same times and XP so they level
// at the same pace. First-guess numbers for playtesting; tune after play.
export const TIER_STATS = [
  { level: 1, durationMs: 3000, xp: 10 },
  { level: 20, durationMs: 4000, xp: 25 },
  { level: 40, durationMs: 5000, xp: 60 },
  { level: 60, durationMs: 6000, xp: 140 },
  { level: 80, durationMs: 8000, xp: 280 },
];
