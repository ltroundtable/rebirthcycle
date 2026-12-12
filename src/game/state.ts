import { TRAINED_ATTRIBUTE_IDS, type TrainedAttributeId } from './data/attributes';
import { HP_BASE, HP_PER_CON } from './data/combat';
import type { GearSlot } from './data/items';
import { SKILL_IDS, type SkillId } from './data/skills';

/**
 * Bump when the save format changes, and handle older versions in save.ts.
 * v2: added `mastery`.
 * v3: skills go to level 100 on a new XP curve (old skill XP is converted).
 * v4: added `attributes`; Mining and Fishing.
 * v5: added `attributeMastery` and `stats.luckyCoinsFound`.
 * v6: added `equipment`; inventory keys can carry a quality ("copper_sword@fine").
 * v7: combat: `hero`, `combat`, `combatSettings`, `stats.kills`, `stats.bossCoinsClaimed`.
 */
export const SAVE_VERSION = 7;

/** A fight in progress. While fighting, `action` is null (one thing at a time). */
export interface CombatState {
  enemyId: string;
  enemyHp: number;
  heroTimerMs: number;
  enemyTimerMs: number;
  /** Counting down to the next enemy after a kill; 0 while fighting. */
  respawnMs: number;
}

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
  combat: CombatState | null;
  hero: { hp: number };
  combatSettings: {
    /** Cooked food the hero eats automatically (item key), or null. */
    foodKey: string | null;
    /** Eat when HP falls below this share of max HP. */
    eatBelow: number;
  };
  stats: {
    actionsCompleted: number;
    /** Every Lucky Coin ever found on this save. This is Luck mastery; never lowered, survives rebirth. */
    luckyCoinsFound: number;
    /** Kills per enemy id. */
    kills: Record<string, number>;
    /** Bosses whose one-time guaranteed Lucky Coin was already given (first win ever). */
    bossCoinsClaimed: string[];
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
    combat: null,
    hero: { hp: HP_BASE + HP_PER_CON },
    combatSettings: { foodKey: null, eatBelow: 0.5 },
    stats: { actionsCompleted: 0, luckyCoinsFound: 0, kills: {}, bossCoinsClaimed: [] },
  };
}
