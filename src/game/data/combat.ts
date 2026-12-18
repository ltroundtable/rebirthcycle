// Combat areas, enemies and the numbers behind fights. All first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import type { DamageType } from './damage';

/** A possible drop. `gem` rolls one gem from the Mining gem table. */
export interface DropDef {
  itemId: string | 'gem';
  chance: number;
  min: number;
  max: number;
}

/**
 * How an enemy attacks. Physical attacks are reduced by the hero's armor; magic attacks by the
 * hero's magic resistance. Both can be dodged. The Fen Witch and Ember Imp attack with magic (v0.9.0).
 */
export type AttackType = 'physical' | 'magic';

export interface EnemyDef {
  id: string;
  name: string;
  areaId: string;
  level: number;
  /** Enemy mastery XP per kill (decided 2026-12-13: a fixed amount, not per second of fighting). */
  masteryPerKill: number;
  maxHp: number;
  damage: number;
  attackMs: number;
  armor: number;
  /** Reduces spell and magic weapon damage the way armor reduces weapon damage. */
  magicResist: number;
  attackType: AttackType;
  sprite: SpriteId;
  drops: DropDef[];
  boss: boolean;
  description: string;
  /** Damage types (v0.22.0): what its attacks are, and what it's weak to and resists. */
  hits: DamageType;
  weak: DamageType[];
  resists: DamageType[];
}

export interface AreaDef {
  id: string;
  name: string;
  /** Which smithed gear the area is balanced around. */
  gearHint: string;
  enemyIds: string[];
  bossId: string;
}

// Gold (v0.20.0) comes from enemies who'd carry it. Animals have none, and the Cinder Drake's is in its hoard (Thieving).
const drop = (itemId: string, chance: number, min = 1, max = min): DropDef => ({ itemId, chance, min, max });

const ENEMY_LIST: Omit<EnemyDef, 'hits' | 'weak' | 'resists'>[] = [
  // Greenmeadow Road (Copper gear)
  {
    id: 'field_rat', name: 'Field Rat', areaId: 'greenmeadow', level: 2, masteryPerKill: 25, maxHp: 20, damage: 2, attackMs: 2000, armor: 0, magicResist: 0, attackType: 'physical',
    sprite: 'enemy_field_rat', boss: false, description: 'Bold, hungry and everywhere.',
    drops: [drop('raw_shiner', 0.3, 1, 2), drop('pine_log', 0.3, 1, 2), drop('gem', 0.02)],
  },
  {
    id: 'wild_boar', name: 'Wild Boar', areaId: 'greenmeadow', level: 6, masteryPerKill: 75, maxHp: 45, damage: 5, attackMs: 2600, armor: 2, magicResist: 0, attackType: 'physical',
    sprite: 'enemy_wild_boar', boss: false, description: 'All tusks and temper.',
    drops: [drop('raw_shiner', 0.4, 1, 3), drop('pine_log', 0.3, 2, 3), drop('copper_ore', 0.3, 1, 2), drop('gem', 0.02)],
  },
  {
    id: 'road_bandit', name: 'Road Bandit', areaId: 'greenmeadow', level: 10, masteryPerKill: 125, maxHp: 80, damage: 8, attackMs: 2400, armor: 4, magicResist: 2, attackType: 'physical',
    sprite: 'enemy_road_bandit', boss: false, description: 'Waits behind the hedges for easy marks.',
    drops: [drop('gold', 1, 5, 15), drop('copper_ore', 0.5, 2, 4), drop('pine_log', 0.4, 1, 3), drop('gem', 0.03)],
  },
  {
    id: 'bandit_captain', name: 'Bandit Captain', areaId: 'greenmeadow', level: 15, masteryPerKill: 500, maxHp: 250, damage: 10, attackMs: 2400, armor: 8, magicResist: 6, attackType: 'physical',
    sprite: 'enemy_bandit_captain', boss: true, description: 'Runs the road. Wants a word about your toll.',
    drops: [drop('captains_badge', 1), drop('gold', 1, 80, 120), drop('copper_ore', 1, 5, 10), drop('gem', 0.1)],
  },

  // Mirewood Marsh (Iron gear). v0.12.1: enemies hit 30% harder and the Mire King much harder, so Iron gear and Trout matter.
  {
    id: 'bog_toad', name: 'Bog Toad', areaId: 'mirewood', level: 22, masteryPerKill: 125, maxHp: 150, damage: 16, attackMs: 2500, armor: 6, magicResist: 8, attackType: 'physical',
    sprite: 'enemy_bog_toad', boss: false, description: 'Big enough to swallow a goose. Has tried.',
    drops: [drop('raw_trout', 0.4, 1, 3), drop('birch_log', 0.3, 1, 3), drop('gem', 0.03)],
  },
  {
    id: 'marsh_lurker', name: 'Marsh Lurker', areaId: 'mirewood', level: 28, masteryPerKill: 225, maxHp: 240, damage: 23, attackMs: 2800, armor: 12, magicResist: 4, attackType: 'physical',
    sprite: 'enemy_marsh_lurker', boss: false, description: 'You only ever see the eyes.',
    drops: [drop('raw_trout', 0.4, 2, 4), drop('iron_ore', 0.3, 1, 3), drop('gem', 0.03)],
  },
  {
    id: 'fen_witch', name: 'Fen Witch', areaId: 'mirewood', level: 34, masteryPerKill: 325, maxHp: 320, damage: 31, attackMs: 2200, armor: 8, magicResist: 25, attackType: 'magic',
    sprite: 'enemy_fen_witch', boss: false, description: 'Brews things in the mist that should stay in the mist.',
    drops: [drop('gold', 1, 15, 45), drop('iron_ore', 0.5, 2, 4), drop('birch_log', 0.4, 2, 4), drop('gem', 0.04)],
  },
  {
    id: 'mire_king', name: 'The Mire King', areaId: 'mirewood', level: 40, masteryPerKill: 1250, maxHp: 1170, damage: 56, attackMs: 2600, armor: 20, magicResist: 18, attackType: 'physical',
    sprite: 'enemy_mire_king', boss: true, description: 'Ancient, enormous, and wearing a crown it definitely stole.',
    drops: [drop('mire_crown', 1), drop('gold', 1, 300, 500), drop('iron_ore', 1, 8, 15), drop('gem', 0.15)],
  },

  // Cinder Caves (Cobalt gear). v0.12.1: enemies hit 30% harder and the Drake much harder, so Cobalt gear and Pike matter.
  {
    id: 'cave_bat', name: 'Cave Bat', areaId: 'cinder', level: 42, masteryPerKill: 200, maxHp: 350, damage: 34, attackMs: 1600, armor: 6, magicResist: 6, attackType: 'physical',
    sprite: 'enemy_cave_bat', boss: false, description: 'Quick, shrill and impossible to hit twice in the same place.',
    drops: [drop('raw_pike', 0.4, 1, 3), drop('oak_log', 0.3, 1, 3), drop('gem', 0.04)],
  },
  {
    id: 'rock_golem', name: 'Rock Golem', areaId: 'cinder', level: 50, masteryPerKill: 600, maxHp: 800, damage: 52, attackMs: 3200, armor: 40, magicResist: 5, attackType: 'physical',
    sprite: 'enemy_rock_golem', boss: false, description: 'Slow. Very, very hard to dent.',
    drops: [drop('cobalt_ore', 0.6, 2, 5), drop('gem', 0.06)],
  },
  {
    id: 'ember_imp', name: 'Ember Imp', areaId: 'cinder', level: 56, masteryPerKill: 450, maxHp: 650, damage: 59, attackMs: 2000, armor: 15, magicResist: 35, attackType: 'magic',
    sprite: 'enemy_ember_imp', boss: false, description: 'Giggles. Sets things on fire. Giggles more.',
    drops: [drop('gold', 1, 40, 120), drop('cobalt_ore', 0.4, 2, 4), drop('oak_log', 0.4, 2, 4), drop('raw_pike', 0.3, 1, 3), drop('gem', 0.05)],
  },
  {
    id: 'cinder_drake', name: 'Cinder Drake', areaId: 'cinder', level: 65, masteryPerKill: 2500, maxHp: 3120, damage: 96, attackMs: 2800, armor: 40, magicResist: 30, attackType: 'physical',
    sprite: 'enemy_cinder_drake', boss: true, description: 'Sleeps on a bed of coals. Hates being woken.',
    drops: [drop('drake_scale', 1), drop('cobalt_ore', 1, 10, 20), drop('gem', 0.25)],
  },
];

/**
 * Damage types (v0.22.0): what each enemy's attacks are, what it's weak to and what it resists. In each area, every
 * kind of physical damage and every attack spell the area's heroes have is weak on one enemy and resisted by
 * another, so no type comes out ahead overall (the oldest spell may be resisted more). Light, which only Wisdom
 * heroes have, is never resisted yet.
 */
const TYPES: Record<string, Pick<EnemyDef, 'hits' | 'weak' | 'resists'>> = {
  field_rat: { hits: 'piercing', weak: ['slashing'], resists: ['bludgeoning'] },
  wild_boar: { hits: 'piercing', weak: ['piercing'], resists: ['slashing'] },
  road_bandit: { hits: 'slashing', weak: ['bludgeoning'], resists: ['piercing'] },
  bandit_captain: { hits: 'slashing', weak: ['fire'], resists: [] },
  bog_toad: { hits: 'bludgeoning', weak: ['slashing'], resists: ['water'] },
  marsh_lurker: { hits: 'piercing', weak: ['piercing', 'fire'], resists: ['bludgeoning'] },
  fen_witch: { hits: 'dark', weak: ['bludgeoning', 'light'], resists: ['fire', 'slashing'] },
  mire_king: { hits: 'bludgeoning', weak: ['water'], resists: ['piercing'] },
  cave_bat: { hits: 'piercing', weak: ['piercing', 'light'], resists: ['earth'] },
  rock_golem: { hits: 'bludgeoning', weak: ['bludgeoning'], resists: ['slashing', 'piercing', 'water'] },
  ember_imp: { hits: 'fire', weak: ['water', 'slashing'], resists: ['fire'] },
  cinder_drake: { hits: 'slashing', weak: ['earth'], resists: ['fire', 'bludgeoning'] },
};

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(ENEMY_LIST.map((e) => [e.id, { ...e, ...TYPES[e.id] }]));

export const AREAS: AreaDef[] = [
  { id: 'greenmeadow', name: 'Greenmeadow Road', gearHint: 'Copper', enemyIds: ['field_rat', 'wild_boar', 'road_bandit'], bossId: 'bandit_captain' },
  { id: 'mirewood', name: 'Mirewood Marsh', gearHint: 'Iron', enemyIds: ['bog_toad', 'marsh_lurker', 'fen_witch'], bossId: 'mire_king' },
  { id: 'cinder', name: 'Cinder Caves', gearHint: 'Cobalt', enemyIds: ['cave_bat', 'rock_golem', 'ember_imp'], bossId: 'cinder_drake' },
];

/** Pause after a kill before the next enemy shows up. */
export const RESPAWN_MS = 3000;

// Hero formulas
export const HP_BASE = 50;
export const HP_PER_CON = 5;
/** Weapon damage +2% per level of its attribute. */
export const DAMAGE_PER_ATTRIBUTE_LEVEL = 0.02;
/** Attacks 0.2% faster per Dexterity level (20% at 100). */
export const SPEED_PER_DEX = 0.002;
/** Armor reduces damage by armor / (armor + this). */
export const ARMOR_CONSTANT = 40;
export const CRIT_CHANCE_PER_LUCK = 0.01;
export const CRIT_CHANCE_CAP = 0.5;
export const CRIT_BASE_MULTIPLIER = 1.5;
export const CRIT_MULTIPLIER_PER_STR = 0.005;
/** Enemy mastery: +0.1% damage against that enemy per level (+10% at 100). */
export const ENEMY_MASTERY_DAMAGE_PER_LEVEL = 0.001;
/** Every hero heals this share of max HP every 5 seconds, always: fighting, exploring, working or resting (v0.18.0). */
export const HP_REGEN_PER_5S = 0.0025;
export const UNARMED = { damage: 1, speedMs: 2400 };
/** An off-hand dagger adds a strike to every weapon attack, at this share of its damage (v0.15.0). */
export const OFFHAND_DAMAGE_SHARE = 0.5;
/** Bows: enemies have to close the distance, so their first attack comes this much later (v0.15.0). */
export const BOW_OPENING_MS = 2000;
/** A blocked hit (shields, physical attacks only) does this share of its damage: half until v0.22.0, none since. */
export const BLOCKED_DAMAGE_SHARE = 0;
/** Each hit rolls between these multipliers. */
export const DAMAGE_VARIANCE = [0.85, 1.15] as const;

// Attribute training comes from what happens in a fight, not from time spent.
// v0.12.1 (Milestone 8 tuning): all five rates cut to 60% so attributes keep pace with the gear tiers
// (Iron for Mirewood Marsh, Cobalt for Cinder Caves) and level 100 is a long goal.
// v0.17.0: doubled again, for the longer attribute curve (level 100 takes 2.7 million XP, not 319,000).
/** XP per point of damage dealt, split evenly between the weapon's attributes. Overkill doesn't count. */
export const XP_PER_DAMAGE_DEALT = 0.6;
/** Constitution XP per point of damage taken, counted before armor so armor doesn't slow it down. */
export const XP_PER_DAMAGE_TAKEN = 0.3;
/** Dexterity XP per point of damage in an attack you dodged. */
export const XP_PER_DAMAGE_DODGED = 0.6;
/** Extra Dexterity XP per point of damage from a critical hit (on top of the weapon XP). */
export const XP_PER_CRIT_DAMAGE = 0.6;

// ---- Magic (Milestone 5) ----
/** Max mana = MANA_BASE + MANA_PER_INT × Intelligence. */
export const MANA_BASE = 20;
export const MANA_PER_INT = 2;
/** Mana refill per second = MANA_REGEN_BASE + MANA_REGEN_PER_WIS × Wisdom, in and out of combat. */
export const MANA_REGEN_BASE = 0.3;
export const MANA_REGEN_PER_WIS = 0.01;
/** Attack spells: +2% damage per Intelligence level. */
export const SPELL_DAMAGE_PER_INT = 0.02;
/** Support spells: +1% healing per Wisdom level. */
export const HEAL_PER_WIS = 0.01;
/** Wisdom XP per HP a spell actually restores (healing past full HP doesn't count). */
export const XP_PER_HEALING = 0.6;
/** Spell mastery: +0.1% damage or healing per level (+10% at 100). */
export const SPELL_MASTERY_POWER_PER_LEVEL = 0.001;
/** Spell mastery XP per point of mana spent casting it. */
export const SPELL_MASTERY_XP_PER_MANA = 10;
/** Magic resistance reduces magic damage by resist / (resist + this). Armor does not apply to magic. */
export const MAGIC_RESIST_CONSTANT = 40;
/** The hero's magic resistance: this much per Wisdom level (50 at 100, so 56% less magic damage). */
export const MAGIC_RESIST_PER_WIS = 0.5;

/** `accuracy` is a Topaz Ring's bonus (0.05 = 5 points). */
export function heroHitChance(dex: number, enemyLevel: number, accuracy = 0): number {
  return Math.max(0.3, Math.min(0.98, 0.8 + 0.004 * (dex - enemyLevel) + accuracy));
}

export function enemyHitChance(enemyLevel: number, dex: number): number {
  return Math.max(0.2, Math.min(0.95, 0.8 + 0.004 * (enemyLevel - dex)));
}

export function armorReduction(armor: number): number {
  return armor > 0 ? armor / (armor + ARMOR_CONSTANT) : 0;
}

export function magicReduction(resist: number): number {
  return resist > 0 ? resist / (resist + MAGIC_RESIST_CONSTANT) : 0;
}
