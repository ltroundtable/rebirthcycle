// Exploration (Milestone 6; regions in v0.23.0). Each gear tier is a region of three areas and a boss area.
// Every encounter is found there, and finding a gathering spot or enemy enough times unlocks it for idle
// Skills and Fight. All numbers are first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import { ENEMIES, REGIONS, type EnemyDef, type RegionDef } from './combat';
import { GATHERING } from './gathering';
import type { GatheringSkillId } from './skills';
import { TIER_STATS } from './tiers';

export interface ExploreSpot {
  skill: GatheringSkillId;
  nodeId: string;
  /** The find it counts toward: its own, or the idle spot it unlocks (v0.25.0: stone and sand spots share one each). */
  findKey: string;
  /** How likely it is to turn up, next to the area's other spots (1 for most). */
  weight: number;
}

/** How likely each kind of encounter is (weights out of 100). */
export interface EncounterWeights {
  enemy: number;
  gather: number;
  cache: number;
  trap: number;
  shrine: number;
}
export type EncounterKind = keyof EncounterWeights;

export interface ExploreAreaDef {
  id: string;
  name: string;
  regionId: string;
  /** 1 for Greenmeadow, 2 for Mirewood, 3 for Cinder. */
  tier: number;
  /** A normal area opens with Exploration; the boss area once the region's elites are beaten (v0.23.0). */
  kind: 'normal' | 'boss';
  /** Normal areas: the Exploration level needed to explore it. */
  unlockLevel: number;
  /** Normal areas: the elite, and the Exploration level from which it roams (once the area is charted too). */
  eliteId: string | null;
  eliteLevel: number;
  /** Boss areas: the region's boss. */
  bossId: string | null;
  /** Exploration XP for exploring itself, per encounter here. What turns up adds more (findXp and killXp). */
  xpPerEncounter: number;
  /** Area mastery XP per encounter here. */
  masteryPerEncounter: number;
  /** Times each spot and enemy must be found (and each elite beaten) before it unlocks for idle play. */
  findsNeeded: number;
  spots: ExploreSpot[];
  /** The regular enemies (not the elite or boss). */
  enemyIds: string[];
  weights: EncounterWeights;
  /** Share of gathering spots that are rich here (before the Lookout). */
  richChance: number;
  /** How hard traps here are to dodge (like an enemy of this level). */
  trapLevel: number;
  /** Scenery the hero walks past. */
  scenery: SpriteId[];
  /** Shown on the area's tab. */
  art: SpriteId;
  /** One line about what the area offers. */
  blurb: string;
}

/** Each tier after the first needs this many more finds (v0.23.0: 8 / 12 / 16, from 10 / 15 / 20). */
const FINDS_BASE = 4;
const FINDS_PER_TIER = 1;

/** Normal areas have three spots; boss areas one, and more fights. */
const NORMAL_WEIGHTS: EncounterWeights = { enemy: 31, gather: 64, cache: 2, trap: 2, shrine: 1 };
const BOSS_AREA_WEIGHTS: EncounterWeights = { enemy: 70, gather: 24, cache: 3, trap: 2, shrine: 1 };
/** Share of rich spots: 1 in 10 in normal areas, 1 in 4 in boss areas. */
export const RICH_CHANCE = 0.1;
const BOSS_AREA_RICH_CHANCE = 0.25;

/** Exploration XP and area mastery per encounter, by tier (the same as before regions). */
const TIER_EXPLORE = [
  { xp: 7, mastery: 75 },
  { xp: 18, mastery: 150 },
  { xp: 70, mastery: 250 },
];

type SpotWord = 'wood' | 'ore' | 'stone' | 'sand' | 'fish' | 'herb' | 'hunt' | 'nexus' | 'person';
const SPOT_SKILL: Record<SpotWord, GatheringSkillId> = {
  wood: 'woodcutting',
  ore: 'mining',
  stone: 'mining',
  sand: 'mining',
  fish: 'fishing',
  herb: 'foraging',
  hunt: 'hunting',
  nexus: 'extracting',
  person: 'thieving',
};

/**
 * Stone and sand spots (v0.25.0) turn up half as often as an area's other spots: once their idle spot is unlocked
 * they're never needed again. (Pace bot, 120 runs of five lives with the camp left out: lives 2–5 take about the same
 * at half and at a tenth as often; a tenth leaves the Stone vein locked so long that the camp often waits.)
 */
export const STONE_SPOT_WEIGHT = 0.5;

/** A tier's spot of one kind: its tree, vein, stone or sand, fishing spot, patch, hunting ground, nexus or person to rob. */
function spot(tier: number, word: SpotWord): ExploreSpot {
  const skill = SPOT_SKILL[word];
  const nodes = GATHERING[skill].nodes;
  const node =
    skill === 'thieving'
      ? nodes.find((n) => n.mark?.tier === tier && n.mark.kind === 'person')
      : word === 'stone' || word === 'sand'
        ? nodes.find((n) => n.tier === tier && n.exploreOnly?.unlocks === (word === 'stone' ? 'stone' : 'sand'))
        : nodes.find((n) => n.tier === tier && !n.exploreOnly && !n.noRareFinds) ?? nodes.find((n) => n.tier === tier && !n.exploreOnly);
  if (!node) throw new Error(`No ${word} spot in tier ${tier}`);
  return { skill, nodeId: node.id, findKey: gatherFindKey(skill, node.exploreOnly?.unlocks ?? node.id), weight: word === 'stone' || word === 'sand' ? STONE_SPOT_WEIGHT : 1 };
}

function area(
  id: string,
  name: string,
  regionId: string,
  o: {
    kind?: 'normal' | 'boss';
    unlockLevel?: number;
    eliteId?: string;
    eliteLevel?: number;
    bossId?: string;
    spots: SpotWord[];
    enemyIds: string[];
    trapLevel: number;
    scenery: SpriteId[];
    art: SpriteId;
    blurb: string;
  },
): ExploreAreaDef {
  const region = REGIONS.find((r) => r.id === regionId);
  if (!region) throw new Error(`Unknown region ${regionId}`);
  const boss = o.kind === 'boss';
  return {
    id,
    name,
    regionId,
    tier: region.tier,
    kind: boss ? 'boss' : 'normal',
    unlockLevel: o.unlockLevel ?? 0,
    eliteId: o.eliteId ?? null,
    eliteLevel: o.eliteLevel ?? 0,
    bossId: o.bossId ?? null,
    xpPerEncounter: TIER_EXPLORE[region.tier - 1].xp,
    masteryPerEncounter: TIER_EXPLORE[region.tier - 1].mastery,
    findsNeeded: FINDS_BASE + FINDS_PER_TIER * (region.tier - 1),
    spots: o.spots.map((w) => spot(region.tier, w)),
    enemyIds: o.enemyIds,
    weights: boss ? BOSS_AREA_WEIGHTS : NORMAL_WEIGHTS,
    richChance: boss ? BOSS_AREA_RICH_CHANCE : RICH_CHANCE,
    trapLevel: o.trapLevel,
    scenery: o.scenery,
    art: o.art,
    blurb: o.blurb,
  };
}

// v0.23.0: each region's spots are mixed across its areas, so no area has wood, ore and fish together. Normal areas
// open at Exploration +0 / +3 / +6 from the region's level (as the old areas' enemies did), and their elites roam
// from +3 / +6 / +9 once the area is charted (v0.24.0: regions every 10 levels, from 20).
export const EXPLORE_AREAS: ExploreAreaDef[] = [
  // Greenmeadow
  area('brookside', 'Brookside', 'greenmeadow', {
    unlockLevel: 1, eliteId: 'mother_gnaw', eliteLevel: 4, spots: ['wood', 'fish', 'herb', 'stone', 'sand'], enemyIds: ['field_rat', 'brook_crab', 'brookside_scrapper'], trapLevel: 2,
    scenery: ['tree_pine', 'scenery_reeds', 'tree_pine'], art: 'fish_shiner', blurb: 'A clear brook under the pines.',
  }),
  area('meadow_hills', 'Meadow Hills', 'greenmeadow', {
    unlockLevel: 4, eliteId: 'old_tusk', eliteLevel: 7, spots: ['ore', 'hunt', 'herb', 'stone'], enemyIds: ['wild_boar', 'hill_wolf', 'hills_scout'], trapLevel: 4,
    scenery: ['tree_oak', 'rock_copper', 'tree_oak'], art: 'animal_hare', blurb: 'Rolling hills, wildflowers and a copper seam.',
  }),
  area('old_cairns', 'Old Cairns', 'greenmeadow', {
    unlockLevel: 7, eliteId: 'cairn_warden', eliteLevel: 10, spots: ['nexus', 'person', 'wood', 'stone'], enemyIds: ['restless_bones', 'cairn_spider', 'cairns_hexer'], trapLevel: 6,
    scenery: ['scenery_cairn', 'tree_pine', 'scenery_cairn'], art: 'scenery_cairn', blurb: 'Old burial stones by the road, humming with magic.',
  }),
  area('goblin_warren', 'Goblin Warren', 'greenmeadow', {
    kind: 'boss', bossId: 'goblin_king', spots: ['ore', 'stone'], enemyIds: ['goblin_scrapper', 'goblin_scout', 'goblin_hexer', 'goblin_brute'], trapLevel: 8,
    scenery: ['scenery_hut', 'rock_copper', 'scenery_hut'], art: 'scenery_hut', blurb: 'Tunnels full of goblins, and their king.',
  }),
  // Mirewood
  area('birchwater', 'Birchwater', 'mirewood', {
    unlockLevel: 10, eliteId: 'gulper', eliteLevel: 13, spots: ['wood', 'hunt', 'person', 'stone', 'sand'], enemyIds: ['bog_toad', 'mire_leech', 'cutpurse'], trapLevel: 12,
    scenery: ['tree_birch', 'scenery_reeds', 'tree_birch'], art: 'tree_birch', blurb: 'Birch groves along the causeways into the marsh.',
  }),
  area('deep_fen', 'The Deep Fen', 'mirewood', {
    unlockLevel: 13, eliteId: 'lanternjaw', eliteLevel: 16, spots: ['ore', 'fish', 'herb', 'stone'], enemyIds: ['marsh_lurker', 'will_o_wisp', 'sniper'], trapLevel: 15,
    scenery: ['scenery_reeds', 'rock_iron', 'scenery_reeds'], art: 'scenery_reeds', blurb: 'Dark water, bog iron and things with glowing eyes.',
  }),
  area('sunken_court', 'The Sunken Court', 'mirewood', {
    unlockLevel: 16, eliteId: 'mire_king', eliteLevel: 19, spots: ['nexus', 'wood', 'herb', 'stone'], enemyIds: ['fen_witch', 'drowned_knight', 'trickster'], trapLevel: 18,
    scenery: ['scenery_ruin', 'scenery_reeds', 'scenery_ruin'], art: 'scenery_ruin', blurb: 'A drowned palace, where the Mire King still holds court.',
  }),
  area('bandit_stronghold', 'Bandit Stronghold', 'mirewood', {
    kind: 'boss', bossId: 'bandit_captain', spots: ['ore', 'stone'], enemyIds: ['road_bandit', 'bandit_archer', 'stronghold_trickster', 'guard_dog'], trapLevel: 21,
    scenery: ['scenery_palisade', 'tree_birch', 'scenery_palisade'], art: 'scenery_palisade', blurb: 'A palisade on stilts, where the bandits keep their loot.',
  }),
  // Cinder
  area('scorched_slopes', 'Scorched Slopes', 'cinder', {
    unlockLevel: 20, eliteId: 'scorchback', eliteLevel: 23, spots: ['ore', 'hunt', 'person', 'stone'], enemyIds: ['cave_bat', 'ash_lizard'], trapLevel: 22,
    scenery: ['rock_cobalt', 'scenery_stalagmite', 'rock_cobalt'], art: 'rock_cobalt', blurb: 'Hot, bare slopes where prospectors dig for cobalt.',
  }),
  area('smoulderwood', 'Smoulderwood', 'cinder', {
    unlockLevel: 23, eliteId: 'kiln_golem', eliteLevel: 26, spots: ['wood', 'herb', 'hunt', 'stone'], enemyIds: ['charred_husk', 'rock_golem'], trapLevel: 25,
    scenery: ['scenery_burnt_tree', 'tree_oak', 'scenery_burnt_tree'], art: 'scenery_burnt_tree', blurb: 'A forest that never quite stopped burning.',
  }),
  area('cinder_caves', 'Cinder Caves', 'cinder', {
    unlockLevel: 26, eliteId: 'magmaw', eliteLevel: 29, spots: ['fish', 'nexus', 'ore', 'stone', 'sand'], enemyIds: ['magma_slug', 'ember_imp'], trapLevel: 28,
    scenery: ['scenery_stalagmite', 'rock_cobalt', 'scenery_stalagmite'], art: 'scenery_stalagmite', blurb: 'Glowing caves with a lake of warm water deep inside.',
  }),
  area('drakes_roost', "Drake's Roost", 'cinder', {
    kind: 'boss', bossId: 'cinder_drake', spots: ['nexus', 'stone'], enemyIds: ['cinder_wyrmling', 'ash_cultist'], trapLevel: 30,
    scenery: ['scenery_stalagmite', 'scenery_coals', 'scenery_stalagmite'], art: 'scenery_coals', blurb: 'The Cinder Drake sleeps here, on a bed of coals.',
  }),
];

/** The region every enemy, elite and boss lives in. */
export const REGION_OF_ENEMY: Record<string, string> = Object.fromEntries(
  EXPLORE_AREAS.flatMap((a) => [...a.enemyIds, ...(a.eliteId ? [a.eliteId] : []), ...(a.bossId ? [a.bossId] : [])].map((id) => [id, a.regionId])),
);

/** A region's areas in order: the three normal areas, then the boss area. */
export function regionAreas(regionId: string): ExploreAreaDef[] {
  return EXPLORE_AREAS.filter((a) => a.regionId === regionId);
}

export function regionOf(area: ExploreAreaDef): RegionDef {
  return REGIONS.find((r) => r.id === area.regionId) ?? REGIONS[0];
}

export function bossAreaOf(regionId: string): ExploreAreaDef | undefined {
  return EXPLORE_AREAS.find((a) => a.regionId === regionId && a.kind === 'boss');
}

/** The region's three elites. */
export function regionElites(regionId: string): string[] {
  return regionAreas(regionId).flatMap((a) => (a.eliteId ? [a.eliteId] : []));
}

/** Wins over each of a region's elites, in this life, that open its boss area (v0.23.0). */
export const ELITE_WINS_FOR_BOSS_AREA = 3;
/** Once an elite roams, this share of enemy encounters in its area is the elite (1 in 4: elites are needed 3 times each for the boss area). */
export const ELITE_SHARE = 0.25;
/** The boss comes around after this many kills in its boss area, 10 more after each win (v0.23.0)... */
export const BOSS_KILLS_FIRST = 10;
export const BOSS_KILLS_STEP = 10;
/** ...and then each enemy met there has this chance to be the boss. */
export const BOSS_CHANCE = 0.25;
/** Away from a boss area for this long in a row, and its count starts over at 10. */
export const BOSS_RESET_MS = 30 * 60 * 1000;

// Everything found while exploring gives some Exploration XP too (v0.17.0).
/** A gathering spot gives this share of its own skill XP as Exploration XP (a rich spot gives triple). */
const FIND_XP_SHARE = 1 / 3;
/** A defeated enemy gives this much Exploration XP per point of its max HP. */
const KILL_XP_PER_HP = 0.08;

/** Exploration XP for a gathering spot found in an area. Caches, traps and shrines give the same. */
export function findXp(area: ExploreAreaDef): number {
  return TIER_STATS[area.tier - 1].xp * FIND_XP_SHARE;
}

/** Exploration XP for defeating an enemy while exploring. */
export function killXp(enemy: EnemyDef): number {
  return enemy.maxHp * KILL_XP_PER_HP;
}

export function exploreArea(id: string): ExploreAreaDef | undefined {
  return EXPLORE_AREAS.find((a) => a.id === id);
}

/** Base walk between encounters, before area mastery. */
export const WALK_MS = 5000;

/** Every encounter rolls the Lucky Coin chance, times this. */
export const EXPLORE_COIN_MULTIPLIER = 2;
export const RICH_MULTIPLIER = 3;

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

/** Every area where a gathering spot or enemy is found (a spot can be in two areas of its region). */
export function areasForFind(key: string): ExploreAreaDef[] {
  return EXPLORE_AREAS.filter(
    (a) =>
      a.spots.some((s) => s.findKey === key) ||
      a.enemyIds.some((id) => enemyFindKey(id) === key) ||
      (a.eliteId !== null && enemyFindKey(a.eliteId) === key) ||
      (a.bossId !== null && enemyFindKey(a.bossId) === key),
  );
}

/** The first area where a gathering spot or enemy is found, or undefined if no area has it yet. */
export function areaForFind(key: string): ExploreAreaDef | undefined {
  return areasForFind(key)[0];
}

/** "Brookside" or "Brookside or Old Cairns". */
export function areaNamesForFind(key: string): string {
  return areasForFind(key)
    .map((a) => a.name)
    .join(' or ');
}

/**
 * Finds needed to unlock a gathering spot, regular enemy or elite for idle play, or null if it can't be
 * found yet. An elite's finds are wins over it (v0.23.0). Bosses never unlock for idle play.
 */
export function findsNeeded(key: string): number | null {
  const area = areaForFind(key);
  if (!area || (area.bossId !== null && key === enemyFindKey(area.bossId))) return null;
  return area.findsNeeded;
}

/** Whether a find key names something exploring can turn up. */
export function isFindKey(key: string): boolean {
  if (!areaForFind(key)) return false;
  const [kind, id] = key.split(':');
  return kind !== 'combat' || !!ENEMIES[id];
}

/** Whether an enemy is an elite (its finds are wins, counted when it's beaten). */
export function isEliteKey(key: string): boolean {
  const [kind, id] = key.split(':');
  return kind === 'combat' && !!ENEMIES[id]?.elite;
}
