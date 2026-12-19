// Skill potions (v0.25.0, rework point CR4). The hero carries one: it's drunk when none is active and the hero works
// one of its two skills (idle, or at a spot found while exploring), and it lasts a number of actions of those skills.
// Its buffs are small and particular, never just "faster" or "more". The bottle it came in sets how strong they are.

import { SKILL_POTION, type SkillPotionInfo, type SkillPotionKind } from './data/alchemy';
import { ITEMS } from './data/items';
import { alchemyDurationBonus } from './potions';
import { removeItem } from './rewards';
import type { GameState } from './state';
import type { Summary } from './summary';

export function skillPotionInfo(itemId: string | null | undefined): SkillPotionInfo | null {
  return (itemId && ITEMS[itemId]?.skillPotion) || null;
}

/** Actions one of this potion lasts, with Alchemy mastery and Gatherer's Draught brews. */
export function skillPotionActions(state: GameState, itemId: string): number {
  const p = skillPotionInfo(itemId);
  return p ? Math.round(p.actions * (1 + alchemyDurationBonus(state, p.recipeId))) : 0;
}

/** The active skill potion if it helps this skill, or null. */
export function activeSkillPotion(state: GameState, skill: string): SkillPotionInfo | null {
  const active = state.buffs.skillPotion;
  const info = skillPotionInfo(active?.itemId);
  return active && info && active.actionsLeft > 0 && info.skills.includes(skill) ? info : null;
}

/**
 * One action of a skill is starting to pay out: if no potion is active, drink the chosen one when it helps this skill
 * (and there's one in the Bank), then use one action of the active potion if it helps. Returns the potion that helps
 * this action, or null.
 */
export function useSkillPotion(state: GameState, skill: string, summary: Summary): SkillPotionInfo | null {
  let active = state.buffs.skillPotion;
  if (!active || active.actionsLeft <= 0 || !skillPotionInfo(active.itemId)) {
    state.buffs.skillPotion = null;
    const key = state.skillPotionKey;
    const chosen = skillPotionInfo(key);
    if (!key || !chosen || !chosen.skills.includes(skill) || (state.inventory[key] ?? 0) < 1) return null;
    removeItem(state, key, 1, summary);
    active = { itemId: key, actionsLeft: skillPotionActions(state, key) };
    state.buffs.skillPotion = active;
    summary.skillPotions++;
  }
  const info = skillPotionInfo(active.itemId);
  if (!info || !info.skills.includes(skill)) return null;
  active.actionsLeft -= 1;
  if (active.actionsLeft <= 0) state.buffs.skillPotion = null;
  return info;
}

/** How many steps of a buff a potion gives this action: its size if it's that kind of potion, else 0. */
export function potionSteps(potion: SkillPotionInfo | null, kind: SkillPotionKind): number {
  return potion?.kind === kind ? potion.size : 0;
}

/** A find's chance with a potion's help: +25% of it per step (Fishing's treasure, Mining's gems, Foraging's extras). */
export function boostedFindChance(chance: number, steps: number): number {
  return chance * (1 + SKILL_POTION.findShare * steps);
}

/** Gatherer's Draught: brews made while it helps Alchemy last longer. Records them so the bonus applies when they're used. */
export function noteLongBrews(state: GameState, itemId: string, count: number, steps: number): void {
  if (steps <= 0 || count <= 0) return;
  const bonus = SKILL_POTION.brewShare * steps;
  const now = state.longBrews[itemId] ?? { count: 0, bonus: 0 };
  // Brews of different strengths share one record: it keeps the bigger bonus.
  state.longBrews[itemId] = { count: now.count + count, bonus: Math.max(now.bonus, bonus) };
}

/** A brew is drunk or coated: the extra share it lasts if it was one of the long brews (and uses one of them up). */
export function takeLongBrew(state: GameState, itemId: string): number {
  const rec = state.longBrews[itemId];
  if (!rec || rec.count <= 0) return 0;
  rec.count -= 1;
  const bonus = rec.bonus;
  if (rec.count <= 0) delete state.longBrews[itemId];
  return bonus;
}
