import { SKILL_IDS, type SkillId } from './data/skills';

/** Bump when the save format changes, and add a migration in save.ts. */
export const SAVE_VERSION = 1;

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
    inventory: {},
    action: null,
    stats: { actionsCompleted: 0 },
  };
}
