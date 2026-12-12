import { TRAINED_ATTRIBUTE_IDS, type TrainedAttributeId } from './data/attributes';
import type { GearSlot } from './data/items';
import { SKILL_IDS, type SkillId } from './data/skills';

/**
 * Bump when the save format changes, and handle older versions in save.ts.
 * v2: added `mastery`.
 * v3: skills go to level 100 on a new XP curve (old skill XP is converted).
 * v4: added `attributes`; Mining and Fishing.
 * v5: added `attributeMastery` and `stats.luckyCoinsFound`.
 * v6: added `equipment`; inventory keys can carry a quality ("copper_sword@fine").
 */
export const SAVE_VERSION = 6;

export const GEAR_SLOTS: GearSlot[] = ['weapon', 'helmet', 'body', 'boots'];

export interface ActiveAction {
  skill: SkillId;
  /** What the action is on, e.g. a tree id for Woodcutting. */
  target: string;
  /** Time already spent on the current repetition. */
  progressMs: number;
}

export interface GameState {
  version: number;
  createdAt: number;
  /** The moment the game was last simulated up to (epoch ms). */
  lastTick: number;
  lastSaved: number;
  skills: Record<SkillId, { xp: number }>;
  /** Attribute XP. Reset by rebirth. Luck isn't stored: it's 1 + Lucky Coins held. */
  attributes: Record<TrainedAttributeId, { xp: number }>;
  /** Attribute mastery XP. Survives rebirth. (Luck mastery is stats.luckyCoinsFound.) */
  attributeMastery: Record<TrainedAttributeId, number>;
  /** Mastery XP per action, keyed "skill:target" (e.g. "woodcutting:pine"). Survives rebirth. */
  mastery: Record<string, number>;
  /** Keyed by item key, which may include a quality ("copper_sword@fine"). */
  inventory: Record<string, number>;
  /** Equipped item key per slot (the item is taken out of the inventory while equipped). */
  equipment: Record<GearSlot, string | null>;
  action: ActiveAction | null;
  stats: {
    actionsCompleted: number;
    /** Every Lucky Coin ever found on this save. This is Luck mastery; never lowered, survives rebirth. */
    luckyCoinsFound: number;
  };
}

export function newGame(now: number): GameState {
  return {
    version: SAVE_VERSION,
    createdAt: now,
    lastTick: now,
    lastSaved: now,
    skills: Object.fromEntries(SKILL_IDS.map((id) => [id, { xp: 0 }])) as Record<SkillId, { xp: number }>,
    attributes: Object.fromEntries(TRAINED_ATTRIBUTE_IDS.map((id) => [id, { xp: 0 }])) as Record<
      TrainedAttributeId,
      { xp: number }
    >,
    attributeMastery: Object.fromEntries(TRAINED_ATTRIBUTE_IDS.map((id) => [id, 0])) as Record<TrainedAttributeId, number>,
    mastery: {},
    inventory: {},
    equipment: { weapon: null, helmet: null, body: null, boots: null },
    action: null,
    stats: { actionsCompleted: 0, luckyCoinsFound: 0 },
  };
}
