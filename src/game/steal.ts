// What happens when the hero steals (Milestone 15): the chance of being caught, and what a mark was carrying.

import { CAUGHT_REDUCTION } from './data/astrology';
import { ENCHANTMENTS } from './data/enchantments';
import type { GatherNode } from './data/gathering';
import { CAUGHT_BASE, CAUGHT_PER_LEVEL, type StealFind } from './data/thieving';
import { autoEat, heroStats, pushLine } from './combat';
import { XP_PER_DAMAGE_TAKEN } from './data/combat';
import { gearStats, itemView } from './itemInfo';
import { addAttributeXp } from './rewards';
import type { Summary } from './summary';
import { baseIdOf, itemKey, rollQuality, type Quality } from './quality';
import { hasPlanet } from './stars';
import { GEAR_SLOTS, type GameState } from './state';
import { levelForXp } from './xp';

/** What the hero's clothes take off the chance of being caught (0.05 = 5 points). */
export function heroStealth(state: GameState): number {
  return GEAR_SLOTS.reduce((sum, slot) => sum + ((state.equipment[slot] ? gearStats(state.equipment[slot]!)?.stealth : null) ?? 0), 0);
}

/** Chance of being caught robbing a mark: 40% at its level, 2 points less per level above it, and less in a thief's outfit or with Magpie's help. */
export function caughtChance(state: GameState, node: GatherNode): number {
  const above = Math.max(0, levelForXp(state.skills.thieving.xp) - node.level);
  const planet = hasPlanet(state, 'thieving', 'major1') ? CAUGHT_REDUCTION : 0;
  return Math.max(0, Math.round((CAUGHT_BASE - CAUGHT_PER_LEVEL * above - heroStealth(state) - planet) * 1000) / 1000);
}

/** What a mark's hit does to the hero right now: armor and Protection reduce it, like any physical hit. */
export function stealHitDamage(state: GameState, node: GatherNode): number {
  const hero = heroStats(state);
  return Math.round((node.mark?.hits ?? 0) * (1 - hero.damageReduction) * (1 - hero.protection) * 10) / 10;
}

/**
 * A thief who gets caught takes the mark's hit (v0.22.0). It trains Constitution like any hit, and the hero eats
 * the food picked on the Fight page when HP drops below "Eat below". Returns true if it knocks the hero out.
 */
export function takeStealHit(state: GameState, node: GatherNode, summary: Summary, lines: string[]): boolean {
  const dmg = stealHitDamage(state, node);
  if (dmg <= 0) return false;
  state.hero.hp = Math.max(0, state.hero.hp - dmg);
  addAttributeXp(state, 'con', (node.mark?.hits ?? 0) * XP_PER_DAMAGE_TAKEN, summary);
  summary.hurt += dmg;
  const who = node.mark?.the ?? 'they';
  pushLine(lines, `${who.charAt(0).toUpperCase()}${who.slice(1)} hits you for ${dmg}.`);
  if (state.hero.hp <= 0) return true;
  autoEat(state, heroStats(state), summary, lines);
  return false;
}

/** Whether a once-per-life find was already made, or the hero already has one (like an heirloom). */
function alreadyHas(state: GameState, itemId: string): boolean {
  return (
    state.uniquesFound.includes(itemId) ||
    Object.keys(state.inventory).some((key) => baseIdOf(key) === itemId) ||
    GEAR_SLOTS.some((slot) => state.equipment[slot] && baseIdOf(state.equipment[slot]!) === itemId)
  );
}

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** Rolls one of a mark's finds: the item key and how many, or null for nothing this time. */
export function rollFind(state: GameState, find: StealFind): { key: string; qty: number } | null {
  if (Math.random() >= find.chance) return null;
  const total = find.options.reduce((sum, o) => sum + (o.weight ?? 1), 0);
  let roll = Math.random() * total;
  const got = find.options.find((o) => (roll -= o.weight ?? 1) < 0) ?? find.options[find.options.length - 1];
  if (find.once) {
    if (alreadyHas(state, got.itemId)) return null;
    state.uniquesFound.push(got.itemId);
  }
  const gear = itemView(got.itemId)?.def.gear;
  if (!gear) return { key: got.itemId, qty: got.qty };
  const quality: Quality = find.quality === undefined ? 'common' : find.quality === 'high' ? (Math.random() < 0.25 ? 'masterwork' : 'superior') : rollQuality(find.quality);
  const enchant = find.enchantTier ? { id: pick(ENCHANTMENTS.filter((e) => e.fits(gear))).id, tier: find.enchantTier } : null;
  return { key: itemKey(got.itemId, quality, enchant), qty: got.qty };
}
