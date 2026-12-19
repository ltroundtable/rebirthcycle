// Astrology (Milestone 16): the planets the hero studies for Starlight and Moonlight, and the upgrades
// that light buys for the skills each planet watches over. Planet upgrades last for one life.
// The classes' constellations are in classes.ts. Numbers are first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import type { ItemDef } from './items';
import { SKILLS, type SkillId } from './skills';
import { TIER_STATS } from './tiers';

/** A lookup table without the names every object has ("constructor"), so a junk id from a bad save is never found in it. */
export function lookup<T>(entries: [string, T][]): Record<string, T> {
  return Object.assign(Object.create(null) as Record<string, T>, Object.fromEntries(entries));
}

export const STARLIGHT_ID = 'starlight';
export const MOONLIGHT_ID = 'moonlight';

export const LIGHT_ITEMS: ItemDef[] = [
  {
    id: STARLIGHT_ID,
    name: 'Starlight',
    description: 'A pinch of cold, silver light, caught while studying the planets. It buys upgrades for planets and constellations (Astrology).',
    sprite: 'starlight',
    category: 'light',
  },
  {
    id: MOONLIGHT_ID,
    name: 'Moonlight',
    description: 'Rare. It only settles on a patient stargazer. It buys the major upgrades of planets and constellations (Astrology).',
    sprite: 'moonlight',
    category: 'light',
  },
];

/** What an upgrade costs. Minor ones take Starlight, major ones Moonlight. */
export interface LightPrice {
  itemId: typeof STARLIGHT_ID | typeof MOONLIGHT_ID;
  qty: number;
}

/** Attributes studying trains, like any other skill: main gets a third of the skill XP, minor a sixth. */
export const STUDY_TRAINS: { main: TrainedAttributeId; minor: TrainedAttributeId } = { main: 'wis', minor: 'int' };

// ---- Planets ----

export type PlanetId = 'rove' | 'bramble' | 'kettle' | 'lode' | 'thimble' | 'rafter' | 'furrow' | 'magpie' | 'wisp' | 'zenith';

export interface PlanetDef {
  id: PlanetId;
  name: string;
  /** Astrology level needed to study it and buy its upgrades. */
  level: number;
  skills: SkillId[];
  durationMs: number;
  xp: number;
  /** Starlight every time, and the chance of a Moonlight. */
  starlight: number;
  moonChance: number;
  sprite: SpriteId;
  blurb: string;
}

/** What one look at the sky gives, by tier. */
const STUDY_STARLIGHT = [1, 2, 3];
const STUDY_MOON_CHANCE = [0.01, 0.02, 0.03];

const PLANET_LIST: [PlanetId, string, number, SkillId[], string][] = [
  ['rove', 'Rove', 1, ['exploration'], 'Never in the same place twice. Travelers swear by it.'],
  ['bramble', 'Bramble', 5, ['foraging', 'fishing', 'hunting'], 'Green and tangled, with a ring of thorns.'],
  ['kettle', 'Kettle', 8, ['alchemy', 'cooking'], 'Its clouds boil over every few nights.'],
  ['lode', 'Lode', 10, ['woodcutting', 'mining'], 'Heavy, brown and slow. It looks solid all the way through.'],
  ['thimble', 'Thimble', 13, ['tailoring', 'leatherworking', 'smithing'], 'Small, silver and dented all over.'],
  ['rafter', 'Rafter', 15, ['woodworking', 'construction'], 'Straight bands, as if someone planed it.'],
  ['furrow', 'Furrow', 18, ['farming', 'husbandry'], 'Ploughed from pole to pole, or so farmers say.'],
  ['magpie', 'Magpie', 20, ['thieving', 'jewelcrafting'], 'Black and white, and it glitters when no one is looking.'],
  ['wisp', 'Wisp', 23, ['extracting', 'enchanting'], 'More of a glow than a planet.'],
  ['zenith', 'Zenith', 25, ['astrology'], 'The highest of them all. It seems to be looking back.'],
];

export const PLANETS: PlanetDef[] = PLANET_LIST.map(([id, name, level, skills, blurb]) => {
  const tier = Math.max(...[0, 1, 2].filter((i) => level >= TIER_STATS[i].level));
  return {
    id,
    name,
    level,
    skills,
    durationMs: TIER_STATS[tier].durationMs,
    xp: TIER_STATS[tier].xp,
    starlight: STUDY_STARLIGHT[tier],
    moonChance: STUDY_MOON_CHANCE[tier],
    sprite: `planet_${id}` as SpriteId,
    blurb,
  };
});

export const PLANET_BY_ID = lookup(PLANETS.map((p) => [p.id, p]));

/** The planet that watches over a skill. Every skill has exactly one. */
export const PLANET_FOR_SKILL = Object.fromEntries(PLANETS.flatMap((p) => p.skills.map((s) => [s, p]))) as Record<SkillId, PlanetDef>;

// ---- Planet upgrades ----

/** Every skill gets the same three minor upgrades, and two major ones of its own. */
export type PlanetSlot = 'speed' | 'xp' | 'mastery' | 'major1' | 'major2';
export const MINOR_SLOTS: PlanetSlot[] = ['speed', 'xp', 'mastery'];
export const PLANET_SLOTS: PlanetSlot[] = [...MINOR_SLOTS, 'major1', 'major2'];

// What they give.
export const PLANET_SPEED = 0.05;
export const PLANET_XP = 0.05;
export const PLANET_MASTERY = 0.05;
/** Chance of a second one: a find, a log, a potion, a plank and so on. */
export const SECOND_CHANCE = 0.1;
/** Exploring: caches and shrines turn up this many times as often. */
export const EVENT_MULTIPLIER = 2;
/** Foraging: toxic plants and seeds (normally 1 in 4). */
export const FORAGE_EXTRA_CHANCE = 1 / 3;
/** Fishing and Mining: treasure and gems (normally 1 in 100). */
export const RARE_FIND_CHANCE = 1 / 75;
export const HUNT_CUT_CHANCE = 1 / 5;
export const CHOP_PLANK_CHANCE = 1 / 10;
export const NEXUS_MOON_CHANCE = 1 / 100;
/** Alchemy: added to how long potions and poisons last. */
export const BREW_DURATION_BONUS = 0.2;
/** Cooking: the burn chance is multiplied by this, and food heals this much more. */
export const BURN_MULTIPLIER = 0.5;
export const FOOD_HEAL_BONUS = 0.1;
/** Gear crafts: quality is rolled as if the recipe's mastery were this many levels higher. */
export const QUALITY_MASTERY_BONUS = 10;
export const SAVE_CHANCE = 0.05;
/** Construction: share of a building's materials it still takes. */
export const BUILDING_COST_SHARE = 0.9;
export const HARVEST_EXTRA = 2;
export const SEED_BACK_CHANCE = 1 / 5;
export const HERD_GROWTH = 2;
/** Thieving: points off the chance of being caught, and the share of the lying-low time that's left. */
export const CAUGHT_REDUCTION = 0.05;
export const LIE_LOW_SHARE = 0.5;
export const ENCHANT_COST_CUT = 4;
export const MOON_CHANCE_MULTIPLIER = 1.25;

const FINER = `Better quality odds, as if the recipe's mastery were ${QUALITY_MASTERY_BONUS} levels higher`;
const THRIFT = '5% chance that a craft uses up no materials';

const MAJORS: Record<SkillId, [string, string]> = {
  exploration: ['10% chance that a find counts twice', 'Treasure caches and shrines turn up twice as often'],
  foraging: ['10% chance of a second herb', 'Toxic plants and seeds in 1 of 3 finds, instead of 1 of 4'],
  fishing: ['10% chance of a second fish', 'Treasure 1.3% of the time, instead of 1%'],
  hunting: ['10% chance of a second hide and fur', '20% of hunts also give the meat of a farm animal of their tier'],
  alchemy: ['10% chance of a second potion or poison', 'Potions and poisons last 20% longer'],
  cooking: ['Food burns half as often', 'All food heals 10% more'],
  woodcutting: ['10% chance of a second log', '10% of chops also give a log\'s worth of Planks'],
  mining: ['10% chance of a second ore', 'Gems 1.3% of the time, instead of 1%'],
  tailoring: [FINER, THRIFT],
  leatherworking: [FINER, THRIFT],
  smithing: [FINER, THRIFT],
  woodworking: [FINER, THRIFT],
  construction: ['10% chance of an extra plank or brick', 'Camp buildings take 10% fewer materials'],
  farming: ['Harvests give 12, instead of 10', '20% of harvests give their seed back'],
  husbandry: ['Herds grow by 2 at a time, instead of 1', 'Twice the eggs, milk and wool'],
  thieving: ['5 points less chance of being caught', 'After being caught, lie low half as long'],
  jewelcrafting: [FINER, '10% chance to get the gem or essence back'],
  extracting: ['10% chance of a second essence', '1% also give a Moonlight'],
  enchanting: [FINER, 'Enchanting gear costs 16 essence, instead of 20'],
  astrology: ['10% chance of twice the Starlight', 'Moonlight turns up 25% more often'],
};

const MINOR_PRICE: Record<'speed' | 'xp' | 'mastery', number> = { speed: 100, xp: 200, mastery: 300 };
const MAJOR_PRICE = { major1: 3, major2: 6 };

export interface PlanetUpgradeDef {
  /** "mining:speed" */
  key: string;
  skill: SkillId;
  slot: PlanetSlot;
  major: boolean;
  price: LightPrice;
  text: string;
}

/** Things that happen by themselves aren't "actions", so their speed reads differently. */
function speedText(skill: SkillId): string {
  if (skill === 'exploration') return 'Walks between encounters are 5% shorter';
  if (skill === 'farming') return 'Crops grow 5% faster';
  if (skill === 'husbandry') return 'Animals are ready 5% faster';
  return `${SKILLS[skill].name} is 5% faster`;
}

function upgrade(skill: SkillId, slot: PlanetSlot): PlanetUpgradeDef {
  const shared = { key: `${skill}:${slot}`, skill, slot };
  if (slot === 'major1' || slot === 'major2') {
    return { ...shared, major: true, price: { itemId: MOONLIGHT_ID, qty: MAJOR_PRICE[slot] }, text: MAJORS[skill][slot === 'major1' ? 0 : 1] };
  }
  const name = SKILLS[skill].name;
  const text = slot === 'speed' ? speedText(skill) : slot === 'xp' ? `+5% ${name} XP` : `+5% ${name} mastery XP`;
  return { ...shared, major: false, price: { itemId: STARLIGHT_ID, qty: MINOR_PRICE[slot] }, text };
}

/** Each skill's five upgrades, in order: three minor, then two major. */
export const PLANET_UPGRADES = Object.fromEntries(
  PLANETS.flatMap((p) => p.skills.map((skill) => [skill, PLANET_SLOTS.map((slot) => upgrade(skill, slot))])),
) as Record<SkillId, PlanetUpgradeDef[]>;

export const PLANET_UPGRADE_BY_KEY = lookup(Object.values(PLANET_UPGRADES).flat().map((u) => [u.key, u]));
