import type { SkillId } from './data/skills';
import type { GameState } from './state';
import type { Summary } from './summary';
import { levelForXp } from './xp';

export function addItem(state: GameState, itemId: string, qty: number, summary: Summary): void {
  state.inventory[itemId] = (state.inventory[itemId] ?? 0) + qty;
  summary.items[itemId] = (summary.items[itemId] ?? 0) + qty;
}

export function addXp(state: GameState, skill: SkillId, amount: number, summary: Summary): void {
  const before = levelForXp(state.skills[skill].xp);
  state.skills[skill].xp += amount;
  summary.xp[skill] = (summary.xp[skill] ?? 0) + amount;
  const after = levelForXp(state.skills[skill].xp);
  if (after > before) {
    const existing = summary.levelUps.find((l) => l.skill === skill);
    if (existing) existing.to = after;
    else summary.levelUps.push({ skill, from: before, to: after });
  }
}
