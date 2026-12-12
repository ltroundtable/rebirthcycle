import { TRAINED_ATTRIBUTE_IDS, type TrainedAttributeId } from './data/attributes';
import { HP_BASE, HP_PER_CON, MANA_BASE, MANA_PER_INT } from './data/combat';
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
 * v8: magic: `hero.mana`, spell slots and "heal below" in `combatSettings`, spell timer and
 *     heal-over-time in `combat`; Enchanting skill.
 * v9: one action bar: `combat.heroAction` (weapon attack or spell cast) and `combat.cooldowns`
 *     replace the separate weapon and spell timers.
 */
export const SAVE_VERSION = 9;

/** What the hero's action bar is doing: a weapon attack or a spell cast. */
export interface HeroAction {
  kind: 'weapon' | 'spell';
  /** The spell being cast (kind 'spell'). Its mana is paid when the cast starts. */
  spellId?: string;
  /** Set when the action starts: the weapon's attack time or the spell's cast time. */
  durationMs: number;
  progressMs: number;
}

/** A fight in progress. While fighting, `action` is null (one thing at a time). */
export interface CombatState {
  enemyId: string;
  enemyHp: number;
  /** The hero's current action, or null when idle (between enemies with nothing to cast). */
  heroAction: HeroAction | null;
  enemyTimerMs: number;
  /** Counting down to the next enemy after a kill; 0 while fighting. */
  respawnMs: number;
  /** Time left on each spell's cooldown, by spell id. Spells not listed are ready. */
  cooldowns: Record<string, number>;
  /** A heal-over-time spell in progress (Renewal, Verdant Tide). */
  healOverTime: { perMs: number; msLeft: number } | null;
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
  hero: { hp: number; mana: number };
  combatSettings: {
    /** Cooked food the hero eats automatically (item key), or null. */
    foodKey: string | null;
    /** Eat when HP falls below this share of max HP. */
    eatBelow: number;
    /** Spell ids in the two spell slots, or null for none. */
    attackSpell: string | null;
    supportSpell: string | null;
    /** Cast the support spell when HP falls below this share of max HP. */
    healBelow: number;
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
    hero: { hp: HP_BASE + HP_PER_CON, mana: MANA_BASE + MANA_PER_INT },
    // Magic is available from the start, so the first spells start in their slots.
    combatSettings: { foodKey: null, eatBelow: 0.4, attackSpell: 'ember_dart', supportSpell: 'mend', healBelow: 0.6 },
    stats: { actionsCompleted: 0, luckyCoinsFound: 0, kills: {}, bossCoinsClaimed: [] },
  };
}
