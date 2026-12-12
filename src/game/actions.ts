import type { SpriteId } from '../art/spriteData';
import { findNode, GATHERING, LUCKY_COIN_CHANCE, type RareFindTable } from './data/gathering';
import { LUCKY_COIN_ID } from './data/items';
import { SKILL_IDS, SKILLS, type SkillId } from './data/skills';
import { LUCK_MASTERY_BONUS_PER_COIN, masteryKey, masteryLevel, masterySpeedMultiplier } from './mastery';
import { addAttributeXp, addItem, addMasteryXp, addXp } from './rewards';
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

/** Minor attribute gets this share of the main attribute's XP. */
const MINOR_ATTRIBUTE_SHARE = 0.5;

function rollRareFind(table: RareFindTable): string | null {
  if (Math.random() >= table.chance) return null;
  const total = table.entries.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * total;
  for (const entry of table.entries) {
    roll -= entry.weight;
    if (roll < 0) return entry.itemId;
  }
  return table.entries[table.entries.length - 1].itemId;
}

/** Chance per action of a Lucky Coin: the base 1 in 5,000, improved by Luck mastery (coins ever found). */
export function luckyCoinChance(state: GameState): number {
  return LUCKY_COIN_CHANCE * (1 + LUCK_MASTERY_BONUS_PER_COIN * state.stats.luckyCoinsFound);
}

export function describeAction(state: GameState, action: ActiveAction): ActionInfo | null {
  const def = GATHERING[action.skill];
  const node = def ? findNode(action.skill, action.target) : undefined;
  if (!def || !node) return null;

  const skill = SKILLS[action.skill];
  const key = masteryKey(action.skill, node.id);
  const level = levelForXp(state.skills[action.skill].xp);
  // Mastery XP and attribute XP are per second of BASE time, so slow and fast actions train at the same pace.
  const baseSeconds = node.durationMs / 1000;

  return {
    durationMs: node.durationMs * masterySpeedMultiplier(masteryLevel(state.mastery[key] ?? 0)),
    label: `${skill.verb} ${node.name}`,
    sprite: node.sprite,
    masteryKey: key,
    blockedReason:
      level < node.level ? `You need ${skill.name} level ${node.level} for ${node.name}.` : null,
    complete(st, summary) {
      addItem(st, node.itemId, 1, summary);
      addXp(st, action.skill, node.xp, summary);
      addMasteryXp(st, key, baseSeconds, summary);
      addAttributeXp(st, def.trains.main, baseSeconds, summary);
      addAttributeXp(st, def.trains.minor, baseSeconds * MINOR_ATTRIBUTE_SHARE, summary);

      if (def.rareFinds) {
        const found = rollRareFind(def.rareFinds);
        if (found) {
          addItem(st, found, 1, summary);
          summary.rareFinds.push(found);
        }
      }
      if (Math.random() < luckyCoinChance(st)) {
        addItem(st, LUCKY_COIN_ID, 1, summary);
        st.stats.luckyCoinsFound++;
        summary.luckyCoins++;
      }
    },
  };
}

/** Display name and sprite for a mastery key, or null if the key is unknown. */
export function describeMasteryKey(key: string): { name: string; sprite: SpriteId } | null {
  const [skill, target] = key.split(':');
  if (!target || !(SKILL_IDS as string[]).includes(skill)) return null;
  const node = findNode(skill as SkillId, target);
  return node ? { name: node.name, sprite: node.sprite } : null;
}
