import { attributeLevel } from './attributes';
import type { TrainedAttributeId } from './data/attributes';
import { SHRINE_XP_BONUS } from './data/exploration';
import type { SkillId } from './data/skills';
import { ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL, masteryLevel, masteryTotalChanged, masteryTotalXp } from './mastery';
import { baseIdOf } from './quality';
import { planetMastery, planetXp } from './stars';
import { quickStudyMultiplier } from './upgrades';
import type { GameState } from './state';
import type { AttributeUp, Summary } from './summary';
import { levelForXp } from './xp';

export function addItem(state: GameState, itemId: string, qty: number, summary: Summary): void {
  state.inventory[itemId] = (state.inventory[itemId] ?? 0) + qty;
  markSeen(state, itemId);
  summary.items[itemId] = (summary.items[itemId] ?? 0) + qty;
}

/** Records an item (any quality) in the Completion Log. */
export function markSeen(state: GameState, itemKey: string): void {
  const baseId = baseIdOf(itemKey);
  if (!state.itemsSeen.includes(baseId)) state.itemsSeen.push(baseId);
}

export function removeItem(state: GameState, itemKey: string, qty: number, summary: Summary): void {
  const left = (state.inventory[itemKey] ?? 0) - qty;
  if (left > 0) state.inventory[itemKey] = left;
  else delete state.inventory[itemKey];
  summary.consumed[itemKey] = (summary.consumed[itemKey] ?? 0) + qty;
}

/** The XP bonus from a wayside shrine or a Pilgrim's Candle while it lasts (skill and attribute XP, not mastery). */
export function xpBoost(state: GameState): number {
  return state.buffs.shrineMs > 0 ? 1 + SHRINE_XP_BONUS : 1;
}

/** Uses up buff time (the shrine). */
export function tickBuffs(state: GameState, ms: number): void {
  if (state.buffs.shrineMs > 0) state.buffs.shrineMs = Math.max(0, state.buffs.shrineMs - ms);
}

export function addXp(state: GameState, skill: SkillId, baseAmount: number, summary: Summary): void {
  const amount = baseAmount * xpBoost(state) * quickStudyMultiplier(state) * masteryTotalXp(state) * planetXp(state, skill);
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

export function addMasteryXp(state: GameState, key: string, baseAmount: number, summary: Summary): void {
  const before = masteryLevel(state.mastery[key] ?? 0);
  state.mastery[key] = (state.mastery[key] ?? 0) + baseAmount * planetMastery(state, key);
  const after = masteryLevel(state.mastery[key]);
  if (after > before) {
    masteryTotalChanged(state);
    const existing = summary.masteryUps.find((m) => m.key === key);
    if (existing) existing.to = after;
    else summary.masteryUps.push({ key, from: before, to: after });
  }
}

function recordUp(list: AttributeUp[], attribute: TrainedAttributeId, from: number, to: number): void {
  const existing = list.find((a) => a.attribute === attribute);
  if (existing) existing.to = to;
  else list.push({ attribute, from, to });
}

/**
 * Trains an attribute. `baseAmount` also counts as mastery XP for that attribute, and the attribute's mastery
 * level adds +1% per level on top of the XP gained. The shrine adds 25% more, and since v0.24.0 Quick Study and the
 * mastery total count too.
 */
export function addAttributeXp(
  state: GameState,
  attribute: TrainedAttributeId,
  baseAmount: number,
  summary: Summary,
): void {
  const masteryBefore = masteryLevel(state.attributeMastery[attribute]);
  const gained =
    baseAmount * (1 + ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL * masteryBefore) * xpBoost(state) * quickStudyMultiplier(state) * masteryTotalXp(state);

  const before = attributeLevel(state.attributes[attribute].xp);
  state.attributes[attribute].xp += gained;
  const after = attributeLevel(state.attributes[attribute].xp);
  if (after > before) recordUp(summary.attributeUps, attribute, before, after);

  state.attributeMastery[attribute] += baseAmount;
  const masteryAfter = masteryLevel(state.attributeMastery[attribute]);
  if (masteryAfter > masteryBefore) {
    masteryTotalChanged(state);
    recordUp(summary.attributeMasteryUps, attribute, masteryBefore, masteryAfter);
  }
}
