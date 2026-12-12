import { attributeLevel } from './attributes';
import type { TrainedAttributeId } from './data/attributes';
import type { SkillId } from './data/skills';
import { masteryLevel } from './mastery';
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

export function addMasteryXp(state: GameState, key: string, amount: number, summary: Summary): void {
  const before = masteryLevel(state.mastery[key] ?? 0);
  state.mastery[key] = (state.mastery[key] ?? 0) + amount;
  const after = masteryLevel(state.mastery[key]);
  if (after > before) {
    const existing = summary.masteryUps.find((m) => m.key === key);
    if (existing) existing.to = after;
    else summary.masteryUps.push({ key, from: before, to: after });
  }
}

export function addAttributeXp(
  state: GameState,
  attribute: TrainedAttributeId,
  amount: number,
  summary: Summary,
): void {
  const before = attributeLevel(state.attributes[attribute].xp);
  state.attributes[attribute].xp += amount;
  const after = attributeLevel(state.attributes[attribute].xp);
  if (after > before) {
    const existing = summary.attributeUps.find((a) => a.attribute === attribute);
    if (existing) existing.to = after;
    else summary.attributeUps.push({ attribute, from: before, to: after });
  }
}
