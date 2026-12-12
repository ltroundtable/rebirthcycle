import type { SpriteId } from '../art/spriteData';
import { TREE_BY_ID } from './data/woodcutting';
import { addItem, addXp } from './rewards';
import type { ActiveAction, GameState } from './state';
import type { Summary } from './summary';
import { levelForXp } from './xp';

/** Everything the engine and UI need to know about a repeatable action. */
export interface ActionInfo {
  durationMs: number;
  /** e.g. "Chopping Pine" */
  label: string;
  sprite: SpriteId;
  /** Why the action can't run right now, or null if it can. */
  blockedReason: string | null;
  /** Grants the rewards for one finished repetition. */
  complete(state: GameState, summary: Summary): void;
}

export function describeAction(state: GameState, action: ActiveAction): ActionInfo | null {
  switch (action.skill) {
    case 'woodcutting': {
      const tree = TREE_BY_ID[action.target];
      if (!tree) return null;
      const level = levelForXp(state.skills.woodcutting.xp);
      return {
        durationMs: tree.durationMs,
        label: `Chopping ${tree.name}`,
        sprite: tree.sprite,
        blockedReason: level < tree.level ? `You need Woodcutting level ${tree.level} to chop ${tree.name}.` : null,
        complete(st, summary) {
          addItem(st, tree.logId, 1, summary);
          addXp(st, 'woodcutting', tree.xp, summary);
        },
      };
    }
    default:
      return null;
  }
}
