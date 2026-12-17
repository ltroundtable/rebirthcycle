// Exploration (Milestone 6). You explore the three Fight areas. Every encounter is found there,
// and finding a gathering spot or enemy enough times unlocks it for idle Skills and Fight.
// All numbers are first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import { AREAS, ENEMIES, type EnemyDef } from './combat';
import { GATHERING } from './gathering';
import type { GatheringSkillId } from './skills';
import { TIER_STATS } from './tiers';

export interface ExploreSpot {
  skill: GatheringSkillId;
  nodeId: string;
}

export interface ExploreAreaDef {
  /** Same id as the Fight area. */
  id: string;
  name: string;
  /** 1 for Greenmeadow Road, 2 for Mirewood Marsh, 3 for Cinder Caves. */
  tier: number;
  /** Exploration level needed to explore it. */
  unlockLevel: number;
  /** Exploration level at which the area's boss starts to appear. */
  bossLevel: number;
  /** Exploration XP for exploring itself, per encounter here. What turns up adds more (findXp and killXp). */
  xpPerEncounter: number;
  /** Area mastery XP per encounter here. */
  masteryPerEncounter: number;
  /** Times each spot and enemy must be found here before it unlocks for idle play. */
  findsNeeded: number;
  spots: ExploreSpot[];
  enemyIds: string[];
  /**
   * Exploration level at which each regular enemy starts to turn up, in the same order as enemyIds
   * (v0.12.1: they appear gradually through the area's levels instead of all at once).
   */
  enemyLevels: number[];
  bossId: string;
  /** How hard traps here are to dodge (like an enemy of this level). */
  trapLevel: number;
  /** Scenery the hero walks past. */
  scenery: SpriteId[];
  /** Shown on the area's tab. */
  art: SpriteId;
}

/** Each tier after the first needs this many more finds. */
const FINDS_BASE = 10;
const FINDS_PER_TIER = 5;

function area(
  id: string,
  tier: number,
  numbers: { unlockLevel: number; bossLevel: number; xpPerEncounter: number; masteryPerEncounter: number; trapLevel: number; enemyLevels: number[] },
  scenery: SpriteId[],
  art: SpriteId,
): ExploreAreaDef {
  const fight = AREAS.find((a) => a.id === id);
  if (!fight) throw new Error(`Unknown area ${id}`);
  // Thieving has four marks per tier. The one out in the area is its person (the rest are in towns and hideouts).
  const node = (skill: GatheringSkillId) =>
    (skill === 'thieving' ? GATHERING.thieving.nodes.find((n) => n.mark?.tier === tier && n.mark.kind === 'person')! : GATHERING[skill].nodes[tier - 1]).id;
  return {
    id,
    name: fight.name,
    tier,
    ...numbers,
    findsNeeded: FINDS_BASE + FINDS_PER_TIER * (tier - 1),
    spots: [
      { skill: 'woodcutting', nodeId: node('woodcutting') },
      { skill: 'mining', nodeId: node('mining') },
      { skill: 'fishing', nodeId: node('fishing') },
      { skill: 'foraging', nodeId: node('foraging') },
      { skill: 'hunting', nodeId: node('hunting') },
      { skill: 'extracting', nodeId: node('extracting') },
      { skill: 'thieving', nodeId: node('thieving') },
    ],
    enemyIds: fight.enemyIds,
    bossId: fight.bossId,
    scenery,
    art,
  };
}

export const EXPLORE_AREAS: ExploreAreaDef[] = [
  area('greenmeadow', 1, { unlockLevel: 1, bossLevel: 10, xpPerEncounter: 2, masteryPerEncounter: 75, trapLevel: 6, enemyLevels: [1, 4, 7] }, ['tree_pine', 'tree_oak', 'tree_pine'], 'tree_pine'),
  area('mirewood', 2, { unlockLevel: 20, bossLevel: 30, xpPerEncounter: 20, masteryPerEncounter: 150, trapLevel: 28, enemyLevels: [20, 23, 26] }, ['scenery_reeds', 'tree_birch', 'scenery_reeds'], 'scenery_reeds'),
  area('cinder', 3, { unlockLevel: 40, bossLevel: 50, xpPerEncounter: 100, masteryPerEncounter: 250, trapLevel: 49, enemyLevels: [40, 43, 46] }, ['scenery_stalagmite', 'rock_cobalt', 'scenery_stalagmite'], 'scenery_stalagmite'),
];

// Everything found while exploring gives some Exploration XP too (v0.17.0).
/** A gathering spot gives this share of its own skill XP as Exploration XP (a rich spot gives triple). */
const FIND_XP_SHARE = 1 / 3;
/** A defeated enemy gives this much Exploration XP per point of its max HP. */
const KILL_XP_PER_HP = 0.1;

/** Exploration XP for a gathering spot found in an area. Caches, traps and shrines give the same. */
export function findXp(area: ExploreAreaDef): number {
  return TIER_STATS[area.tier - 1].xp * FIND_XP_SHARE;
}

/** Exploration XP for defeating an enemy while exploring. */
export function killXp(enemy: EnemyDef): number {
  return enemy.maxHp * KILL_XP_PER_HP;
}

/** The Exploration level at which a regular enemy starts to turn up in its area (1 if it isn't one of the area's). */
export function enemyAppearLevel(area: ExploreAreaDef, enemyId: string): number {
  const i = area.enemyIds.indexOf(enemyId);
  return i >= 0 ? (area.enemyLevels[i] ?? area.unlockLevel) : 1;
}

export function exploreArea(id: string): ExploreAreaDef | undefined {
  return EXPLORE_AREAS.find((a) => a.id === id);
}

/** Base walk between encounters, before area mastery. */
export const WALK_MS = 5000;

/** What a step can turn up (weights out of 100). */
// v0.13.0: four spots per area (Foraging joined), so spots turn up more often and caches and traps a
// little less, keeping each spot and enemy about as easy to find as before (charting takes about as long).
// v0.14.0: five spots per area (Hunting joined): spots up again, so each is about as easy to find.
// A balance pass comes once every planned skill has its first three tiers (decided 2026-12-13).
// v0.16.0: six spots per area (Extracting joined). Charting takes about 10% longer than with five; a
// bigger spot share wouldn't help, since enemies then become the slow part (decided 2026-12-16).
// v0.20.0: seven spots per area (someone to rob joined), so spots turn up a little more and the rest a little less.
export const ENCOUNTER_WEIGHTS = { enemy: 31, gather: 64, cache: 2, trap: 2, shrine: 1 } as const;
export type EncounterKind = keyof typeof ENCOUNTER_WEIGHTS;

/** Once the boss appears, this share of enemy encounters is the boss. */
export const BOSS_SHARE = 0.1;
/** Share of gathering spots that are rich: 3× materials and 3× skill and attribute XP. */
export { RICH_CHANCE } from './tiers';
export const RICH_MULTIPLIER = 3;
/** Every encounter rolls the Lucky Coin chance, times this. */
export const EXPLORE_COIN_MULTIPLIER = 2;

/** Wayside shrine: +25% skill and attribute XP for 10 minutes (a new shrine restarts the timer). */
export const SHRINE_XP_BONUS = 0.25;
export const SHRINE_MS = 10 * 60 * 1000;

/** Traps take 10% of max HP unless dodged. A trap alone never knocks the hero out. */
export const TRAP_DAMAGE_SHARE = 0.1;

/** Treasure caches: two handfuls of the area's materials, and maybe a gem or treasure. */
export const CACHE_ROLLS = 2;
export const CACHE_QTY = [1, 3] as const;
export const CACHE_RARE_BASE = 0.1;
/** Luck adds this to the gem-or-treasure chance per point. */
export const CACHE_RARE_PER_LUCK = 0.01;

/**
 * Find keys are the same as mastery keys: "woodcutting:pine" for a gathering spot,
 * "combat:field_rat" for an enemy.
 */
export function gatherFindKey(skill: GatheringSkillId, nodeId: string): string {
  return `${skill}:${nodeId}`;
}

export function enemyFindKey(enemyId: string): string {
  return `combat:${enemyId}`;
}

/** The area where a gathering spot or enemy is found, or undefined if no area has it yet. */
export function areaForFind(key: string): ExploreAreaDef | undefined {
  return EXPLORE_AREAS.find(
    (a) =>
      a.spots.some((s) => gatherFindKey(s.skill, s.nodeId) === key) ||
      a.enemyIds.some((id) => enemyFindKey(id) === key) ||
      enemyFindKey(a.bossId) === key,
  );
}

/**
 * Finds needed to unlock a gathering spot or regular enemy for idle play, or null if it can't be
 * found yet. Bosses never unlock for idle play: they're only fought while exploring.
 */
export function findsNeeded(key: string): number | null {
  const area = areaForFind(key);
  if (!area || key === enemyFindKey(area.bossId)) return null;
  return area.findsNeeded;
}

/** Whether a find key names something exploring can turn up. */
export function isFindKey(key: string): boolean {
  if (!areaForFind(key)) return false;
  const [kind, id] = key.split(':');
  return kind !== 'combat' || !!ENEMIES[id];
}
