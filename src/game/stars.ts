// What the stars do during a life (Milestone 16): the planets' upgrades for skills, the hero's class and its
// constellation, and attuning to another one. Kept free of game logic so combat, crafting, gathering,
// growing and exploring can all use it.

import {
  ENCHANT_COST_CUT,
  HARVEST_EXTRA,
  HERD_GROWTH,
  LIE_LOW_SHARE,
  MOON_CHANCE_MULTIPLIER,
  PLANET_FOR_SKILL,
  PLANET_MASTERY,
  PLANET_SPEED,
  PLANET_UPGRADE_BY_KEY,
  PLANET_UPGRADES,
  PLANET_XP,
  QUALITY_MASTERY_BONUS,
  type LightPrice,
  type PlanetDef,
  type PlanetSlot,
} from './data/astrology';
import { CLASS_BY_ID, CLASS_IDS, MINOR_STARS, NO_STARS, STAR_BY_KEY, type ClassDef, type ClassId, type StarEffects } from './data/classes';
import { ENCHANT_ESSENCE_COST } from './data/enchantments';
import { HARVEST_QTY } from './data/growing';
import { ITEMS } from './data/items';
import { SKILLS, type SkillId } from './data/skills';
import { masteryKey, masteryLevel } from './mastery';
import { baseIdOf } from './quality';
import type { GameState } from './state';
import { levelForXp } from './xp';

// ---- Planet upgrades ----

/** Whether a skill's planet upgrade was bought in this life. */
export function hasPlanet(state: GameState, skill: SkillId, slot: PlanetSlot): boolean {
  return state.planets[`${skill}:${slot}`] === true;
}

/** Multiply a skill's action times by this. */
export function planetSpeed(state: GameState, skill: SkillId): number {
  return hasPlanet(state, skill, 'speed') ? 1 - PLANET_SPEED : 1;
}

/** Multiply a skill's XP by this (attributes don't get it). */
export function planetXp(state: GameState, skill: SkillId): number {
  return hasPlanet(state, skill, 'xp') ? 1 + PLANET_XP : 1;
}

/** Multiply the mastery XP of an action by this, by its key ("mining:copper"). Kills, spells and classes have no planet. */
export function planetMastery(state: GameState, key: string): number {
  return state.planets[`${key.slice(0, key.indexOf(':'))}:mastery`] === true ? 1 + PLANET_MASTERY : 1;
}

/** The mastery level a gear recipe's quality is rolled at. */
export function qualityMastery(state: GameState, skill: SkillId, mastery: number): number {
  return mastery + (hasPlanet(state, skill, 'major1') ? QUALITY_MASTERY_BONUS : 0);
}

/** Essence one enchantment costs. */
export function enchantCost(state: GameState): number {
  return ENCHANT_ESSENCE_COST - (hasPlanet(state, 'enchanting', 'major2') ? ENCHANT_COST_CUT : 0);
}

export function harvestQty(state: GameState): number {
  return HARVEST_QTY + (hasPlanet(state, 'farming', 'major1') ? HARVEST_EXTRA : 0);
}

/** Animals a herd gains each time it's fed. */
export function herdGrowth(state: GameState): number {
  return hasPlanet(state, 'husbandry', 'major1') ? HERD_GROWTH : 1;
}

/** Share of an attempt's time that a caught thief lies low for. */
export function lieLowShare(state: GameState): number {
  return hasPlanet(state, 'thieving', 'major2') ? LIE_LOW_SHARE : 1;
}

/** Chance that studying a planet gives a Moonlight. */
export function moonChance(state: GameState, planet: PlanetDef): number {
  return planet.moonChance * (hasPlanet(state, 'astrology', 'major2') ? MOON_CHANCE_MULTIPLIER : 1);
}

/** Upgrades bought on a planet, out of all it has. */
export function planetProgress(state: GameState, planet: PlanetDef): { have: number; need: number } {
  const keys = planet.skills.flatMap((s) => PLANET_UPGRADES[s].map((u) => u.key));
  return { have: keys.filter((k) => state.planets[k] === true).length, need: keys.length };
}

// ---- Classes and constellations ----

/** Class levels are mastery (0-100, never reset), kept with all the other masteries. */
export function classKey(id: ClassId): string {
  return masteryKey('class', id);
}

export function classLevel(state: GameState, id: ClassId): number {
  return masteryLevel(state.mastery[classKey(id)] ?? 0);
}

/** Whether the hero holds the gear that trains a class. */
export function holdsClassGear(state: GameState, def: ClassDef): boolean {
  const key = state.equipment[def.slot];
  return !!key && def.kinds.includes(baseIdOf(key).split('_').pop() ?? '');
}

/** Upgrades bought in a class's constellation, out of five. */
export function starCount(state: GameState, id: ClassId): number {
  return CLASS_BY_ID[id].stars.filter((s) => state.constellations[s.key] === true).length;
}

/** The constellations shining on the hero: their own class's, and the one they're attuned to. */
export function activeClasses(state: GameState): ClassId[] {
  return [state.heroClass, state.attuned].filter((id): id is ClassId => id !== null);
}

/** Everything the hero's constellations give right now, added up. */
export function starEffects(state: GameState): StarEffects {
  let sum: StarEffects | null = null;
  for (const id of activeClasses(state)) {
    for (const star of CLASS_BY_ID[id].stars) {
      if (state.constellations[star.key] !== true) continue;
      sum ??= { ...NO_STARS };
      for (const k in star.effect) sum[k as keyof StarEffects] += star.effect[k as keyof StarEffects]!;
    }
  }
  return sum ?? NO_STARS;
}

/** The constellations the hero could attune to: any but their own that has an upgrade. */
export function attuneChoices(state: GameState): ClassId[] {
  return CLASS_IDS.filter((id) => id !== state.heroClass && starCount(state, id) > 0);
}

/** True while an enemy is there. Between fights, and anywhere else, the hero can attune. */
function inFight(state: GameState): boolean {
  return !!state.combat?.enemyId && state.combat.respawnMs <= 0 || state.explore?.phase === 'fight';
}

/** Picks this life's class. It stays until the next life. Returns what stopped it, or null. */
export function pickClass(state: GameState, id: ClassId): string | null {
  if (!CLASS_BY_ID[id]) return "That class doesn't exist.";
  if (state.heroClass) return `You're a ${CLASS_BY_ID[state.heroClass].name} in this life. You can pick another class when you're reborn.`;
  state.heroClass = id;
  if (state.attuned === id) state.attuned = null;
  return null;
}

/** Attunes to another constellation (null: none). Returns what stopped it, or null. */
export function attune(state: GameState, id: ClassId | null): string | null {
  if (id === state.attuned) return null;
  if (id !== null) {
    const def = CLASS_BY_ID[id];
    if (!def) return "That constellation doesn't exist.";
    if (id === state.heroClass) return `The ${def.constellation} is your own constellation. It always shines on you.`;
    if (starCount(state, id) < 1) return `The ${def.constellation} has no upgrades yet. Only a ${def.name} can buy them.`;
  }
  if (inFight(state)) return "You can't do that in the middle of a fight.";
  state.attuned = id;
  return null;
}

// ---- Buying with light ----

export function canAfford(state: GameState, price: LightPrice): boolean {
  return (state.inventory[price.itemId] ?? 0) >= price.qty;
}

const shortText = (state: GameState, price: LightPrice) =>
  `That takes ${price.qty.toLocaleString('en-US')} ${ITEMS[price.itemId].name}, and you have ${(state.inventory[price.itemId] ?? 0).toLocaleString('en-US')}.`;

function pay(state: GameState, price: LightPrice): void {
  const left = (state.inventory[price.itemId] ?? 0) - price.qty;
  if (left > 0) state.inventory[price.itemId] = left;
  else delete state.inventory[price.itemId];
}

/** Why a planet upgrade can't be bought yet, whatever the hero can afford, or null if it can. */
export function planetLock(state: GameState, key: string): string | null {
  const def = PLANET_UPGRADE_BY_KEY[key];
  if (!def) return "That upgrade doesn't exist.";
  const planet = PLANET_FOR_SKILL[def.skill];
  if (levelForXp(state.skills.astrology.xp) < planet.level) return `${planet.name} opens at Astrology level ${planet.level}.`;
  if (def.major && PLANET_UPGRADES[def.skill].some((u) => !u.major && !state.planets[u.key])) return `Buy the three minor ${SKILLS[def.skill].name} upgrades first.`;
  return null;
}

/** Buys a planet upgrade for the rest of this life. Returns what stopped it, or null. */
export function buyPlanet(state: GameState, key: string): string | null {
  const problem = planetLock(state, key);
  if (problem) return problem;
  if (state.planets[key]) return 'You already have that.';
  const { price } = PLANET_UPGRADE_BY_KEY[key];
  if (!canAfford(state, price)) return shortText(state, price);
  pay(state, price);
  state.planets[key] = true;
  return null;
}

/** Why a constellation upgrade can't be bought yet, whatever the hero can afford, or null if it can. */
export function starLock(state: GameState, key: string): string | null {
  const star = STAR_BY_KEY[key];
  if (!star) return "That upgrade doesn't exist.";
  const def = CLASS_BY_ID[star.classId];
  if (state.heroClass !== star.classId) return `Only a ${def.name} can upgrade the ${def.constellation}.`;
  if (classLevel(state, star.classId) < star.level) return `Opens at ${def.name} level ${star.level}.`;
  if (star.major && def.stars.slice(0, MINOR_STARS).some((s) => !state.constellations[s.key])) return `Buy the ${def.constellation}'s three minor upgrades first.`;
  return null;
}

/** Buys an upgrade of the hero's own constellation, for good. Returns what stopped it, or null. */
export function buyStar(state: GameState, key: string): string | null {
  const problem = starLock(state, key);
  if (problem) return problem;
  if (state.constellations[key]) return 'You already have that.';
  const { price } = STAR_BY_KEY[key];
  if (!canAfford(state, price)) return shortText(state, price);
  pay(state, price);
  state.constellations[key] = true;
  return null;
}
