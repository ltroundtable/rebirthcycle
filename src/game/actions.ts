import type { SpriteId } from '../art/spriteData';
import type { SkillId } from './data/skills';
import { TREE_BY_ID } from './data/woodcutting';
import { masteryKey, masteryLevel, masterySpeedMultiplier } from './mastery';
import { addItem, addMasteryXp, addXp } from './rewards';
import type { ActiveAction, GameState } from './state';
import type { Summary } from './summary';
import { levelForXp } from './xp';

/** Everything the engine and UI need to know about a repeatable action. */
export interface ActionInfo {
  /** Time for one repetition, after mastery speed-ups. */
  durationMs: number;
  /** e.g. "Chopping Pine" */
  label: string;
  sprite: SpriteId;
  masteryKey: string;
  /** Why the action can't run right now, or null if it can. */
  blockedReason: string | null;
  /** Grants the rewards for one finished repetition. */
  complete(state: GameState, summary: Summary): void;
}

/**
 * Mastery XP is 1 per second of the action's BASE time, so every action
 * takes the same amount of time to master no matter how long one repetition is.
 */
function masteryXpFor(baseDurationMs: number): number {
  return baseDurationMs / 1000;
}

export function describeAction(state: GameState, action: ActiveAction): ActionInfo | null {
  switch (action.skill) {
    case 'woodcutting': {
      const tree = TREE_BY_ID[action.target];
      if (!tree) return null;
      const key = masteryKey('woodcutting', tree.id);
      const level = levelForXp(state.skills.woodcutting.xp);
      return {
        durationMs: tree.durationMs * masterySpeedMultiplier(masteryLevel(state.mastery[key] ?? 0)),
        label: `Chopping ${tree.name}`,
        sprite: tree.sprite,
        masteryKey: key,
        blockedReason: level < tree.level ? `You need Woodcutting level ${tree.level} to chop ${tree.name}.` : null,
        complete(st, summary) {
          addItem(st, tree.logId, 1, summary);
          addXp(st, 'woodcutting', tree.xp, summary);
          addMasteryXp(st, key, masteryXpFor(tree.durationMs), summary);
        },
      };
    }
    default:
      return null;
  }
}

/** Display name and sprite for a mastery key, or null if the key is unknown. */
export function describeMasteryKey(key: string): { name: string; sprite: SpriteId } | null {
  const [skill, target] = key.split(':') as [SkillId | string, string | undefined];
  if (skill === 'woodcutting' && target) {
    const tree = TREE_BY_ID[target];
    if (tree) return { name: tree.name, sprite: tree.sprite };
  }
  return null;
}
