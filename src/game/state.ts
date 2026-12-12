import { TRAINED_ATTRIBUTE_IDS, type TrainedAttributeId } from './data/attributes';
import { SKILL_IDS, type SkillId } from './data/skills';

/**
 * Bump when the save format changes, and handle older versions in save.ts.
 * v2: added `mastery`.
 * v3: skills go to level 100 on a new XP curve (old skill XP is converted).
 * v4: added `attributes`; Mining and Fishing.
 */
export const SAVE_VERSION = 4;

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
  /** Mastery XP per action, keyed "skill:target" (e.g. "woodcutting:pine"). Survives rebirth. */
  mastery: Record<string, number>;
  inventory: Record<string, number>;
  action: ActiveAction | null;
  stats: { actionsCompleted: number };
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
    mastery: {},
    inventory: {},
    action: null,
    stats: { actionsCompleted: 0 },
  };
}
