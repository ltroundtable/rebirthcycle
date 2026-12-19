// Combat areas, enemies and the numbers behind fights. All first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import type { DamageType } from './damage';

/**
 * A possible drop. `gem` rolls one gem from the Mining gem table. With `options` (v0.26.0), one of them at random:
 * the piece of gear an armed enemy carries, which rolls a quality like a crafted one.
 */
export interface DropDef {
  itemId: string | 'gem';
  chance: number;
  min: number;
  max: number;
  options?: string[];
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
  /** A region's boss (v0.23.0: only met in its boss area, while exploring). */
  boss: boolean;
  /** An area's elite (v0.23.0): met while exploring, and on the Fight page once beaten enough. */
  elite: boolean;
  /** Shoots from a distance (the Cinder Crown only burns enemies that attack up close). */
  ranged?: boolean;
  /** A name of its own ("Mother Gnaw"), so no "the" before it (v0.23.0). */
  named?: boolean;
  /** A boss's own piece of gear (v0.23.0): a chance with every win, in a quality its mastery helps. */
  unique?: { itemId: string; chance: number };
  description: string;
  /** Damage types (v0.22.0): what its attacks are, and what it's weak to and resists. */
  hits: DamageType;
  weak: DamageType[];
  resists: DamageType[];
}


// Gold (v0.20.0) comes from enemies who'd carry it. Animals have none, and the Cinder Drake's is in its hoard (Thieving).
const drop = (itemId: string, chance: number, min = 1, max = min): DropDef => ({ itemId, chance, min, max });

/** A boss's unique drops with 1 in 25 wins (v0.23.0), in a quality its mastery raises the odds of. */
export const UNIQUE_CHANCE = 1 / 25;

const ENEMY_LIST: Omit<EnemyDef, 'hits' | 'weak' | 'resists' | 'elite'>[] = [
  // ======== Greenmeadow (Copper gear) ========
  // Brookside
  {
    id: 'field_rat', name: 'Field Rat', areaId: 'brookside', level: 1, masteryPerKill: 25, maxHp: 20, damage: 2, attackMs: 2000, armor: 0, magicResist: 0, attackType: 'physical',
    sprite: 'enemy_field_rat', boss: false, description: 'Bold, hungry and everywhere.',
    drops: [drop('raw_shiner', 0.3, 1, 2), drop('pine_log', 0.3, 1, 2), drop('gem', 0.02)],
  },
  {
    id: 'brook_crab', name: 'Brook Crab', areaId: 'brookside', level: 2, masteryPerKill: 50, maxHp: 32, damage: 3, attackMs: 2400, armor: 5, magicResist: 0, attackType: 'physical',
    sprite: 'enemy_brook_crab', boss: false, description: 'Walks sideways. Pinches straight ahead.',
    drops: [drop('raw_shiner', 0.4, 1, 2), drop('sunpetal', 0.3, 1, 2), drop('gem', 0.02)],
  },
  {
    id: 'mother_gnaw', name: 'Mother Gnaw', areaId: 'brookside', level: 4, masteryPerKill: 300, maxHp: 110, damage: 5, attackMs: 2000, armor: 2, magicResist: 1, attackType: 'physical',
    sprite: 'enemy_mother_gnaw', boss: false, description: 'A rat the size of a dog, with a family the size of a village.',
    drops: [drop('mother_gnaws_tail', 1), drop('pine_log', 1, 3, 6), drop('raw_shiner', 1, 2, 4), drop('gem', 0.06)],
  },
  // Meadow Hills
  {
    id: 'wild_boar', name: 'Wild Boar', areaId: 'meadow_hills', level: 3, masteryPerKill: 75, maxHp: 45, damage: 5, attackMs: 2600, armor: 2, magicResist: 0, attackType: 'physical',
    sprite: 'enemy_wild_boar', boss: false, description: 'All tusks and temper.',
    drops: [drop('raw_shiner', 0.4, 1, 3), drop('pine_log', 0.3, 2, 3), drop('copper_ore', 0.3, 1, 2), drop('gem', 0.02)],
  },
  {
    id: 'hill_wolf', name: 'Hill Wolf', areaId: 'meadow_hills', level: 4, masteryPerKill: 100, maxHp: 60, damage: 6, attackMs: 2000, armor: 2, magicResist: 0, attackType: 'physical',
    sprite: 'enemy_hill_wolf', boss: false, description: 'Hunts the hares, and anyone slower than them.',
    drops: [drop('light_hide', 0.4, 1, 2), drop('copper_ore', 0.3, 1, 2), drop('gem', 0.02)],
  },
  {
    id: 'old_tusk', name: 'Old Tusk', areaId: 'meadow_hills', level: 6, masteryPerKill: 450, maxHp: 190, damage: 9, attackMs: 2600, armor: 5, magicResist: 1, attackType: 'physical',
    sprite: 'enemy_old_tusk', boss: false, description: 'The oldest boar on the hills. Its scars have scars.',
    drops: [drop('old_tusks_tusk', 1), drop('light_hide', 1, 2, 4), drop('copper_ore', 1, 3, 6), drop('gem', 0.08)],
  },
  // Old Cairns
  {
    id: 'restless_bones', name: 'Restless Bones', areaId: 'old_cairns', level: 5, masteryPerKill: 125, maxHp: 75, damage: 8, attackMs: 2400, armor: 3, magicResist: 3, attackType: 'physical',
    sprite: 'enemy_restless_bones', boss: false, description: 'A skeleton that never got the hang of lying still.',
    drops: [drop('lesser_essence', 0.3, 1, 2), drop('pine_log', 0.3, 1, 3), drop('gem', 0.03)],
  },
  {
    id: 'cairn_spider', name: 'Cairn Spider', areaId: 'old_cairns', level: 6, masteryPerKill: 150, maxHp: 90, damage: 8, attackMs: 1800, armor: 3, magicResist: 2, attackType: 'physical',
    sprite: 'enemy_cairn_spider', boss: false, description: 'Spins its webs between the old stones.',
    drops: [drop('nettle_fibre', 0.4, 1, 3), drop('lesser_essence', 0.3, 1, 2), drop('gem', 0.03)],
  },
  {
    id: 'cairn_warden', name: 'Cairn Warden', areaId: 'old_cairns', level: 8, masteryPerKill: 600, maxHp: 260, damage: 11, attackMs: 2600, armor: 9, magicResist: 6, attackType: 'physical',
    sprite: 'enemy_cairn_warden', boss: false, description: 'Still guarding a king nobody remembers.',
    drops: [drop('wardens_seal', 1), drop('lesser_essence', 1, 3, 6), drop('gold', 1, 15, 35), drop('gem', 0.1)],
  },
  // Goblin Warren (the boss area)
  {
    id: 'goblin_scrapper', name: 'Goblin Scrapper', areaId: 'goblin_warren', level: 6, masteryPerKill: 150, maxHp: 95, damage: 9, attackMs: 2200, armor: 5, magicResist: 2, attackType: 'physical',
    sprite: 'enemy_goblin_scrapper', boss: false, description: 'Small, mean and armed with whatever it found.',
    drops: [drop('gold', 1, 8, 20), drop('copper_ore', 0.6, 2, 5), drop('pine_log', 0.4, 2, 4), drop('gem', 0.05)],
  },
  {
    id: 'goblin_hexer', name: 'Goblin Hexer', areaId: 'goblin_warren', level: 6, masteryPerKill: 150, maxHp: 100, damage: 10, attackMs: 2400, armor: 3, magicResist: 10, attackType: 'magic',
    sprite: 'enemy_goblin_hexer', boss: false, description: 'Mutters curses. Some of them work.',
    drops: [drop('gold', 1, 10, 25), drop('lesser_essence', 0.5, 2, 4), drop('sunpetal', 0.4, 2, 4), drop('gem', 0.06)],
  },
  {
    id: 'goblin_king', name: 'The Goblin King', areaId: 'goblin_warren', level: 9, masteryPerKill: 800, maxHp: 420, damage: 13, attackMs: 2400, armor: 10, magicResist: 8, attackType: 'physical',
    sprite: 'enemy_goblin_king', boss: true, description: 'Grizzletooth rules the warren from a throne of stolen pots.',
    drops: [drop('goblin_kings_tooth', 1), drop('gold', 1, 120, 180), drop('copper_ore', 1, 8, 15), drop('gem', 0.15)],
    unique: { itemId: 'grasping_gloves', chance: UNIQUE_CHANCE },
  },

  // ======== Mirewood (Iron gear). v0.12.1: enemies hit 30% harder, so Iron gear and Trout matter. ========
  // Birchwater
  {
    id: 'bog_toad', name: 'Bog Toad', areaId: 'birchwater', level: 11, masteryPerKill: 125, maxHp: 150, damage: 16, attackMs: 2500, armor: 6, magicResist: 8, attackType: 'physical',
    sprite: 'enemy_bog_toad', boss: false, description: 'Big enough to swallow a goose. Has tried.',
    drops: [drop('raw_trout', 0.4, 1, 3), drop('birch_log', 0.3, 1, 3), drop('gem', 0.03)],
  },
  {
    id: 'mire_leech', name: 'Mire Leech', areaId: 'birchwater', level: 13, masteryPerKill: 175, maxHp: 180, damage: 18, attackMs: 2200, armor: 4, magicResist: 6, attackType: 'physical',
    sprite: 'enemy_mire_leech', boss: false, description: 'Long as your arm, and always hungry.',
    drops: [drop('light_hide', 0.4, 1, 2), drop('birch_log', 0.3, 1, 3), drop('gem', 0.03)],
  },
  {
    id: 'gulper', name: 'Gulper', areaId: 'birchwater', level: 15, masteryPerKill: 900, maxHp: 560, damage: 28, attackMs: 2800, armor: 10, magicResist: 10, attackType: 'physical',
    sprite: 'enemy_gulper', boss: false, description: 'A toad big enough to swallow a cart. It has.',
    drops: [drop('gulpers_stone', 1), drop('birch_log', 1, 4, 8), drop('light_hide', 1, 2, 4), drop('gem', 0.1)],
  },
  // The Deep Fen
  {
    id: 'marsh_lurker', name: 'Marsh Lurker', areaId: 'deep_fen', level: 14, masteryPerKill: 225, maxHp: 240, damage: 23, attackMs: 2800, armor: 12, magicResist: 4, attackType: 'physical',
    sprite: 'enemy_marsh_lurker', boss: false, description: 'You only ever see the eyes.',
    drops: [drop('raw_trout', 0.4, 2, 4), drop('iron_ore', 0.3, 1, 3), drop('gem', 0.03)],
  },
  {
    id: 'will_o_wisp', name: "Will-o'-Wisp", areaId: 'deep_fen', level: 16, masteryPerKill: 275, maxHp: 220, damage: 26, attackMs: 2000, armor: 2, magicResist: 30, attackType: 'magic',
    sprite: 'enemy_will_o_wisp', boss: false, description: "A little light that wants you to follow it. Don't.",
    drops: [drop('marshmint', 0.4, 1, 3), drop('raw_trout', 0.3, 1, 3), drop('gem', 0.04)],
  },
  {
    id: 'lanternjaw', name: 'Lanternjaw', areaId: 'deep_fen', level: 18, masteryPerKill: 1100, maxHp: 700, damage: 36, attackMs: 2800, armor: 14, magicResist: 12, attackType: 'physical',
    sprite: 'enemy_lanternjaw', boss: false, description: 'Dangles a glowing lure in the dark water, and waits.',
    drops: [drop('lanternjaws_lure', 1), drop('iron_ore', 1, 4, 8), drop('marshmint', 1, 3, 6), drop('gem', 0.12)],
  },
  // The Sunken Court
  {
    id: 'fen_witch', name: 'Fen Witch', areaId: 'sunken_court', level: 17, masteryPerKill: 325, maxHp: 320, damage: 31, attackMs: 2200, armor: 8, magicResist: 25, attackType: 'magic',
    sprite: 'enemy_fen_witch', boss: false, description: 'Brews things in the mist that should stay in the mist.',
    drops: [drop('gold', 1, 15, 45), drop('iron_ore', 0.5, 2, 4), drop('birch_log', 0.4, 2, 4), drop('gem', 0.04)],
  },
  {
    id: 'drowned_knight', name: 'Drowned Knight', areaId: 'sunken_court', level: 19, masteryPerKill: 400, maxHp: 400, damage: 36, attackMs: 2600, armor: 22, magicResist: 8, attackType: 'physical',
    sprite: 'enemy_drowned_knight', boss: false, description: 'Swore to guard the court forever, and meant it.',
    drops: [drop('greater_essence', 0.4, 1, 2), drop('birch_log', 0.3, 2, 3), drop('gold', 1, 15, 35), drop('gem', 0.04)],
  },
  {
    id: 'mire_king', name: 'The Mire King', areaId: 'sunken_court', level: 20, masteryPerKill: 1250, maxHp: 1170, damage: 56, attackMs: 2600, armor: 20, magicResist: 18, attackType: 'physical',
    sprite: 'enemy_mire_king', boss: false, description: 'Ancient, enormous, and wearing a crown it definitely stole.',
    drops: [drop('mire_crown', 1), drop('gold', 1, 50, 130), drop('greater_essence', 1, 3, 6), drop('iron_ore', 1, 4, 8), drop('gem', 0.12)],
  },
  // Bandit Stronghold (the boss area). The bandits moved here from Greenmeadow in v0.23.0.
  {
    // v0.26.0: the Road Bandit became the Cutpurse and the Bandit Archer the Sniper (the ids stay, and their records).
    id: 'road_bandit', name: 'Cutpurse', areaId: 'bandit_stronghold', level: 19, masteryPerKill: 400, maxHp: 380, damage: 38, attackMs: 2400, armor: 14, magicResist: 8, attackType: 'physical',
    sprite: 'enemy_road_bandit', boss: false, description: 'Quick hands and two quick knives.',
    drops: [drop('gold', 1, 25, 60), drop('iron_ore', 0.6, 3, 6), drop('birch_log', 0.4, 2, 5), drop('gem', 0.06)],
  },
  {
    id: 'bandit_archer', name: 'Sniper', areaId: 'bandit_stronghold', level: 21, masteryPerKill: 450, maxHp: 360, damage: 40, attackMs: 2600, armor: 10, magicResist: 10, attackType: 'physical', ranged: true,
    sprite: 'enemy_bandit_archer', boss: false, description: 'Shoots first. Asks for your purse second.',
    drops: [drop('gold', 1, 25, 60), drop('raw_trout', 0.5, 3, 6), drop('light_hide', 0.4, 2, 4), drop('gem', 0.07)],
  },
  {
    id: 'bandit_captain', name: 'Bandit Captain', areaId: 'bandit_stronghold', level: 23, masteryPerKill: 1600, maxHp: 1500, damage: 62, attackMs: 2400, armor: 24, magicResist: 20, attackType: 'physical',
    sprite: 'enemy_bandit_captain', boss: true, description: 'Runs the bandits of the marsh. Wants a word about your toll.',
    drops: [drop('captains_badge', 1), drop('gold', 1, 300, 500), drop('iron_ore', 1, 10, 20), drop('gem', 0.2)],
    unique: { itemId: 'captains_sabre', chance: UNIQUE_CHANCE },
  },

  // ======== Cinder (Cobalt gear). v0.12.1: enemies hit 30% harder, so Cobalt gear and Pike matter. ========
  // Scorched Slopes
  {
    id: 'cave_bat', name: 'Cave Bat', areaId: 'scorched_slopes', level: 21, masteryPerKill: 200, maxHp: 350, damage: 34, attackMs: 1600, armor: 6, magicResist: 6, attackType: 'physical',
    sprite: 'enemy_cave_bat', boss: false, description: 'Quick, shrill and impossible to hit twice in the same place.',
    drops: [drop('raw_pike', 0.4, 1, 3), drop('oak_log', 0.3, 1, 3), drop('gem', 0.04)],
  },
  {
    id: 'ash_lizard', name: 'Ash Lizard', areaId: 'scorched_slopes', level: 23, masteryPerKill: 350, maxHp: 520, damage: 42, attackMs: 2400, armor: 18, magicResist: 10, attackType: 'physical',
    sprite: 'enemy_ash_lizard', boss: false, description: 'Basks on hot rocks. Bites anything that blocks the sun.',
    drops: [drop('thick_hide', 0.4, 1, 3), drop('cobalt_ore', 0.3, 1, 3), drop('gem', 0.04)],
  },
  {
    id: 'scorchback', name: 'Scorchback', areaId: 'scorched_slopes', level: 25, masteryPerKill: 1500, maxHp: 1050, damage: 56, attackMs: 2800, armor: 24, magicResist: 15, attackType: 'physical',
    sprite: 'enemy_scorchback', boss: false, description: 'An ash lizard grown huge, its back cracked like cooling lava.',
    drops: [drop('scorchback_plate', 1), drop('cobalt_ore', 1, 5, 10), drop('thick_hide', 1, 3, 6), drop('gem', 0.15)],
  },
  // Smoulderwood
  {
    id: 'charred_husk', name: 'Charred Husk', areaId: 'smoulderwood', level: 24, masteryPerKill: 400, maxHp: 600, damage: 46, attackMs: 3000, armor: 20, magicResist: 10, attackType: 'physical',
    sprite: 'enemy_charred_husk', boss: false, description: 'A burnt tree that got up and walked.',
    drops: [drop('oak_log', 0.6, 2, 4), drop('emberleaf', 0.3, 1, 3), drop('gem', 0.04)],
  },
  {
    id: 'rock_golem', name: 'Rock Golem', areaId: 'smoulderwood', level: 25, masteryPerKill: 600, maxHp: 800, damage: 52, attackMs: 3200, armor: 40, magicResist: 5, attackType: 'physical',
    sprite: 'enemy_rock_golem', boss: false, description: 'Slow. Very, very hard to dent.',
    drops: [drop('cobalt_ore', 0.6, 2, 5), drop('gem', 0.06)],
  },
  {
    id: 'kiln_golem', name: 'Kiln Golem', areaId: 'smoulderwood', level: 27, masteryPerKill: 1800, maxHp: 1300, damage: 64, attackMs: 3200, armor: 36, magicResist: 10, attackType: 'physical',
    sprite: 'enemy_kiln_golem', boss: false, description: 'Baked hard in the fires of the wood. Still warm to the touch.',
    drops: [drop('kiln_heart', 1), drop('oak_log', 1, 5, 10), drop('emberleaf', 1, 3, 6), drop('gem', 0.15)],
  },
  // Cinder Caves
  {
    id: 'magma_slug', name: 'Magma Slug', areaId: 'cinder_caves', level: 27, masteryPerKill: 450, maxHp: 600, damage: 46, attackMs: 2800, armor: 10, magicResist: 25, attackType: 'physical',
    sprite: 'enemy_magma_slug', boss: false, description: "Leaves a trail you really shouldn't step in.",
    drops: [drop('raw_pike', 0.4, 2, 4), drop('pure_essence', 0.3, 1, 2), drop('gem', 0.05)],
  },
  {
    id: 'ember_imp', name: 'Ember Imp', areaId: 'cinder_caves', level: 28, masteryPerKill: 450, maxHp: 650, damage: 59, attackMs: 2000, armor: 15, magicResist: 35, attackType: 'magic',
    sprite: 'enemy_ember_imp', boss: false, description: 'Giggles. Sets things on fire. Giggles more.',
    drops: [drop('gold', 1, 40, 120), drop('cobalt_ore', 0.4, 2, 4), drop('oak_log', 0.4, 2, 4), drop('raw_pike', 0.3, 1, 3), drop('gem', 0.05)],
  },
  {
    id: 'magmaw', name: 'Magmaw', areaId: 'cinder_caves', level: 30, masteryPerKill: 2000, maxHp: 1500, damage: 70, attackMs: 2800, armor: 20, magicResist: 26, attackType: 'magic',
    sprite: 'enemy_magmaw', boss: false, description: 'A magma slug as big as a hut. It ate the hut.',
    drops: [drop('magma_core', 1), drop('pure_essence', 1, 3, 6), drop('cobalt_ore', 1, 5, 10), drop('gem', 0.18)],
  },
  // Drake's Roost (the boss area)
  {
    id: 'cinder_wyrmling', name: 'Cinder Wyrmling', areaId: 'drakes_roost', level: 29, masteryPerKill: 550, maxHp: 680, damage: 60, attackMs: 2400, armor: 28, magicResist: 22, attackType: 'physical',
    sprite: 'enemy_cinder_wyrmling', boss: false, description: 'Young, and small for a drake. Still bigger than you.',
    drops: [drop('cobalt_ore', 0.7, 3, 6), drop('pure_essence', 0.4, 2, 3), drop('gem', 0.08)],
  },
  {
    id: 'ash_cultist', name: 'Ash Cultist', areaId: 'drakes_roost', level: 31, masteryPerKill: 600, maxHp: 620, damage: 64, attackMs: 2200, armor: 12, magicResist: 40, attackType: 'magic',
    sprite: 'enemy_ash_cultist', boss: false, description: 'Worships the Drake. The Drake has not noticed.',
    drops: [drop('gold', 1, 60, 140), drop('pure_essence', 0.5, 2, 4), drop('emberleaf', 0.4, 2, 4), drop('gem', 0.08)],
  },
  {
    id: 'cinder_drake', name: 'Cinder Drake', areaId: 'drakes_roost', level: 33, masteryPerKill: 2500, maxHp: 3120, damage: 96, attackMs: 2800, armor: 40, magicResist: 30, attackType: 'physical',
    sprite: 'enemy_cinder_drake', boss: true, description: 'Sleeps on a bed of coals. Hates being woken.',
    drops: [drop('drake_scale', 1), drop('cobalt_ore', 1, 10, 20), drop('gem', 0.25)],
    unique: { itemId: 'cinder_crown', chance: UNIQUE_CHANCE },
  },

  // ======== v0.26.0 (rework point FI1): goblins across Greenmeadow, rogues across Mirewood ========
  {
    id: 'brookside_scrapper', name: 'Goblin Scrapper', areaId: 'brookside', level: 3, masteryPerKill: 75, maxHp: 45, damage: 5, attackMs: 2200, armor: 3, magicResist: 1, attackType: 'physical',
    sprite: 'enemy_goblin_scrapper', boss: false, description: 'Out of the Warren to see what the brook has. Mostly trouble.', drops: [],
  },
  {
    id: 'hills_scout', name: 'Goblin Scout', areaId: 'meadow_hills', level: 4, masteryPerKill: 100, maxHp: 50, damage: 6, attackMs: 2400, armor: 2, magicResist: 1, attackType: 'physical', ranged: true,
    sprite: 'enemy_goblin_scout', boss: false, description: 'A goblin with a bow, watching the hills for the King.', drops: [],
  },
  {
    id: 'cairns_hexer', name: 'Goblin Hexer', areaId: 'old_cairns', level: 5, masteryPerKill: 125, maxHp: 70, damage: 8, attackMs: 2400, armor: 2, magicResist: 8, attackType: 'magic',
    sprite: 'enemy_goblin_hexer', boss: false, description: 'Digging among the old stones for curses worth keeping.', drops: [],
  },
  {
    id: 'goblin_scout', name: 'Goblin Scout', areaId: 'goblin_warren', level: 6, masteryPerKill: 150, maxHp: 85, damage: 9, attackMs: 2400, armor: 3, magicResist: 2, attackType: 'physical', ranged: true,
    sprite: 'enemy_goblin_scout', boss: false, description: 'Shoots from the dark of the tunnels.', drops: [],
  },
  {
    id: 'goblin_brute', name: 'Goblin Brute', areaId: 'goblin_warren', level: 8, masteryPerKill: 225, maxHp: 160, damage: 14, attackMs: 3000, armor: 8, magicResist: 3, attackType: 'physical',
    sprite: 'enemy_goblin_brute', boss: false, description: 'A goblin that kept eating. Not as big as the King, and very sore about it.', drops: [],
  },
  {
    id: 'cutpurse', name: 'Cutpurse', areaId: 'birchwater', level: 11, masteryPerKill: 125, maxHp: 140, damage: 15, attackMs: 1800, armor: 6, magicResist: 6, attackType: 'physical',
    sprite: 'enemy_road_bandit', boss: false, description: 'Works the causeways with two quick knives.', drops: [],
  },
  {
    id: 'sniper', name: 'Sniper', areaId: 'deep_fen', level: 15, masteryPerKill: 250, maxHp: 200, damage: 24, attackMs: 2600, armor: 8, magicResist: 8, attackType: 'physical', ranged: true,
    sprite: 'enemy_bandit_archer', boss: false, description: 'Waits in the reeds for a clear shot.', drops: [],
  },
  {
    id: 'trickster', name: 'Trickster', areaId: 'sunken_court', level: 17, masteryPerKill: 325, maxHp: 280, damage: 30, attackMs: 2200, armor: 8, magicResist: 22, attackType: 'magic',
    sprite: 'enemy_trickster', boss: false, description: 'A rogue who learned a few spells, and uses them on purses.', drops: [],
  },
  {
    id: 'stronghold_trickster', name: 'Trickster', areaId: 'bandit_stronghold', level: 20, masteryPerKill: 425, maxHp: 380, damage: 38, attackMs: 2200, armor: 10, magicResist: 26, attackType: 'magic',
    sprite: 'enemy_trickster', boss: false, description: 'Keeps the Captain\'s secrets, and a few of their own.', drops: [],
  },
  {
    id: 'guard_dog', name: 'Guard Dog', areaId: 'bandit_stronghold', level: 20, masteryPerKill: 425, maxHp: 400, damage: 36, attackMs: 1800, armor: 10, magicResist: 8, attackType: 'physical',
    sprite: 'enemy_guard_dog', boss: false, description: 'Big, loud and not at all friendly.', drops: [],
  },
];

// ---- Loot (v0.26.0, rework point FI2) ----
// Beasts always drop their meat and their hide, fur or Scales; armed people always drop gold and now and then a piece
// of what they carry; magical enemies always drop essence and now and then their own part. Gems only from people,
// golems, elites and bosses. Elites' trophies drop with 25% of wins and bosses' with 50%.
const TROPHY_ELITE = 0.25;
const TROPHY_BOSS = 0.5;
const GEAR = 0.03;
const PART = 0.2;
const gear = (chance: number, ...options: string[]): DropDef => ({ itemId: options[0], chance, min: 1, max: 1, options });
const metal = (m: string, kinds: string[]) => kinds.map((k) => `${m}_${k}`);
const ALL_METAL = ['dagger', 'helmet', 'boots', 'gauntlets', 'sword', 'rapier', 'mace', 'chestplate'];

const LOOT: Record<string, DropDef[]> = {
  // Greenmeadow
  field_rat: [drop('meat_chunk', 1), drop('light_fur', 1), drop('bones', 0.2)],
  brook_crab: [drop('meat_chunk', 1)],
  wild_boar: [drop('thick_meat', 1), drop('light_hide', 1, 2), drop('bones', 0.3)],
  hill_wolf: [drop('meat_chunk', 1, 2), drop('light_hide', 1), drop('light_fur', 1), drop('bones', 0.3)],
  restless_bones: [drop('lesser_essence', 1, 1, 2), drop('bones', 1, 2, 4), drop('grave_dust', PART)],
  cairn_spider: [drop('nettle_fibre', 1, 1, 3), drop('lesser_essence', 0.3)],
  brookside_scrapper: [drop('gold', 1, 4, 10), gear(GEAR, 'copper_dagger', 'copper_sword'), drop('gem', 0.04)],
  hills_scout: [drop('gold', 1, 5, 12), gear(GEAR, 'pine_shortbow'), drop('gem', 0.04)],
  cairns_hexer: [drop('gold', 1, 6, 14), drop('lesser_essence', 1, 1, 3), drop('hex_charm', PART), drop('gem', 0.05)],
  goblin_scrapper: [drop('gold', 1, 8, 20), gear(GEAR, 'copper_dagger', 'copper_sword'), drop('gem', 0.05)],
  goblin_scout: [drop('gold', 1, 8, 18), gear(GEAR, 'pine_shortbow'), drop('gem', 0.05)],
  goblin_hexer: [drop('gold', 1, 10, 25), drop('lesser_essence', 1, 2, 4), drop('hex_charm', PART), drop('gem', 0.06)],
  goblin_brute: [drop('gold', 1, 15, 30), gear(GEAR, 'copper_mace'), drop('gem', 0.06)],
  mother_gnaw: [drop('mother_gnaws_tail', TROPHY_ELITE), drop('meat_chunk', 1, 3), drop('light_fur', 1, 3), drop('bones', 1, 2), drop('gem', 0.06)],
  old_tusk: [drop('old_tusks_tusk', TROPHY_ELITE), drop('thick_meat', 1, 3), drop('light_hide', 1, 5), drop('bones', 1, 2), drop('gem', 0.08)],
  cairn_warden: [drop('wardens_seal', TROPHY_ELITE), drop('lesser_essence', 1, 3, 6), drop('grave_dust', 1), drop('gold', 1, 15, 35), drop('gem', 0.1)],
  goblin_king: [drop('goblin_kings_tooth', TROPHY_BOSS), drop('gold', 1, 120, 180), gear(0.25, ...metal('copper', ALL_METAL)), drop('gem', 0.15)],
  // Mirewood
  bog_toad: [drop('meat_chunk', 1), drop('bones', 0.2)],
  mire_leech: [drop('meat_chunk', 1)],
  marsh_lurker: [drop('thick_meat', 1), drop('light_hide', 1, 2), drop('scales', 0.25), drop('bones', 0.3)],
  will_o_wisp: [drop('greater_essence', 1, 1, 2), drop('marshmint', 0.4, 1, 3), drop('wisp_glow', PART)],
  fen_witch: [drop('gold', 1, 15, 45), drop('greater_essence', 1, 1, 2), drop('witchs_knot', PART), drop('gem', 0.04)],
  drowned_knight: [drop('gold', 1, 15, 35), gear(GEAR, ...metal('iron', ['helmet', 'chestplate', 'boots', 'gauntlets'])), drop('bones', 0.3), drop('gem', 0.04)],
  cutpurse: [drop('gold', 1, 12, 30), gear(GEAR, 'iron_dagger'), drop('gem', 0.04)],
  sniper: [drop('gold', 1, 15, 40), gear(GEAR, 'birch_shortbow', 'birch_longbow'), drop('gem', 0.05)],
  trickster: [drop('gold', 1, 15, 45), drop('greater_essence', 1, 1, 2), drop('hex_charm', PART), drop('gem', 0.05)],
  road_bandit: [drop('gold', 1, 25, 60), gear(GEAR, 'iron_dagger'), drop('gem', 0.06)],
  bandit_archer: [drop('gold', 1, 25, 60), gear(GEAR, 'birch_shortbow', 'birch_longbow'), drop('gem', 0.07)],
  stronghold_trickster: [drop('gold', 1, 25, 60), drop('greater_essence', 1, 1, 3), drop('hex_charm', PART), drop('gem', 0.06)],
  guard_dog: [drop('meat_chunk', 1, 2), drop('light_hide', 1), drop('light_fur', 1), drop('bones', 0.3)],
  gulper: [drop('gulpers_stone', TROPHY_ELITE), drop('meat_chunk', 1, 3), drop('bones', 1, 2), drop('gem', 0.1)],
  lanternjaw: [drop('lanternjaws_lure', TROPHY_ELITE), drop('thick_meat', 1, 3), drop('light_hide', 1, 4), drop('scales', 1, 3), drop('gem', 0.12)],
  mire_king: [drop('mire_crown', TROPHY_ELITE), drop('gold', 1, 50, 130), drop('greater_essence', 1, 3, 6), drop('grave_dust', 1), drop('gem', 0.12)],
  bandit_captain: [drop('captains_badge', TROPHY_BOSS), drop('gold', 1, 300, 500), gear(0.25, ...metal('iron', ALL_METAL)), drop('gem', 0.2)],
  // Cinder (its region pass comes later)
  cave_bat: [drop('meat_chunk', 1), drop('thick_fur', 1)],
  ash_lizard: [drop('meat_chunk', 1, 2), drop('scales', 1), drop('bones', 0.3)],
  charred_husk: [drop('pure_essence', 1, 1, 2), drop('oak_log', 0.6, 2, 4), drop('cinder_ash', PART)],
  rock_golem: [drop('cobalt_ore', 1, 2, 5), drop('stone', 1, 3, 6), drop('golem_core', PART), drop('gem', 0.06)],
  magma_slug: [drop('meat_chunk', 1, 2), drop('pure_essence', 0.3)],
  ember_imp: [drop('gold', 1, 40, 120), drop('pure_essence', 1, 1, 2), drop('imp_horn', PART), drop('gem', 0.05)],
  cinder_wyrmling: [drop('thick_meat', 1), drop('scales', 1, 2), drop('bones', 0.3)],
  ash_cultist: [drop('gold', 1, 60, 140), drop('pure_essence', 1, 2, 4), gear(GEAR, 'oak_staff', 'oak_wand'), drop('gem', 0.08)],
  scorchback: [drop('scorchback_plate', TROPHY_ELITE), drop('thick_meat', 1, 3), drop('scales', 1, 4), drop('gem', 0.15)],
  kiln_golem: [drop('kiln_heart', TROPHY_ELITE), drop('cobalt_ore', 1, 5, 10), drop('stone', 1, 6, 12), drop('golem_core', 1), drop('gem', 0.15)],
  magmaw: [drop('magma_core', TROPHY_ELITE), drop('thick_meat', 1, 3), drop('pure_essence', 1, 3, 6), drop('gem', 0.18)],
  cinder_drake: [drop('drake_scale', TROPHY_BOSS), drop('prime_meat', 1, 3), drop('scales', 1, 6), drop('bones', 1, 3), drop('gem', 0.25)],
};

/** Elites (v0.23.0): one in each normal area, stronger than its enemies, and fought on the Fight page once beaten enough. */
const ELITE_IDS = ['mother_gnaw', 'old_tusk', 'cairn_warden', 'gulper', 'lanternjaw', 'mire_king', 'scorchback', 'kiln_golem', 'magmaw'];
/** Elites with names of their own: "Mother Gnaw blocks the path", not "the Mother Gnaw". */
const NAMED_IDS = ['mother_gnaw', 'old_tusk', 'gulper', 'lanternjaw', 'scorchback', 'magmaw'];

/**
 * Damage types (v0.22.0): what each enemy's attacks are, what it's weak to and what it resists. In each region
 * (v0.23.0), every kind of physical damage and every attack spell its heroes have is weak on some enemies and
 * resisted by about as many, so no type comes out ahead overall. Fire is resisted all through Cinder.
 */
const TYPES: Record<string, Pick<EnemyDef, 'hits' | 'weak' | 'resists'>> = {
  field_rat: { hits: 'piercing', weak: ['slashing'], resists: ['bludgeoning'] },
  brook_crab: { hits: 'bludgeoning', weak: ['bludgeoning'], resists: ['slashing'] },
  mother_gnaw: { hits: 'piercing', weak: ['fire'], resists: ['piercing'] },
  wild_boar: { hits: 'piercing', weak: ['piercing'], resists: ['slashing'] },
  hill_wolf: { hits: 'piercing', weak: ['fire'], resists: ['piercing'] },
  old_tusk: { hits: 'piercing', weak: ['piercing'], resists: ['bludgeoning'] },
  restless_bones: { hits: 'slashing', weak: ['bludgeoning', 'light'], resists: ['piercing'] },
  cairn_spider: { hits: 'piercing', weak: ['slashing'], resists: ['fire'] },
  cairn_warden: { hits: 'slashing', weak: ['bludgeoning', 'light'], resists: ['slashing'] },
  goblin_scrapper: { hits: 'slashing', weak: ['piercing'], resists: ['fire'] },
  goblin_hexer: { hits: 'dark', weak: ['slashing'], resists: ['fire'] },
  goblin_king: { hits: 'bludgeoning', weak: ['fire'], resists: ['bludgeoning'] },
  // v0.26.0: the goblins spread out (each copy is weak and resistant where its area needs it).
  brookside_scrapper: { hits: 'slashing', weak: ['piercing'], resists: ['slashing'] },
  hills_scout: { hits: 'piercing', weak: ['slashing'], resists: ['piercing'] },
  cairns_hexer: { hits: 'dark', weak: ['slashing'], resists: ['fire'] },
  goblin_scout: { hits: 'piercing', weak: ['bludgeoning'], resists: ['piercing'] },
  goblin_brute: { hits: 'bludgeoning', weak: ['fire'], resists: ['slashing'] },
  bog_toad: { hits: 'bludgeoning', weak: ['slashing'], resists: ['water'] },
  mire_leech: { hits: 'piercing', weak: ['fire'], resists: ['bludgeoning'] },
  gulper: { hits: 'bludgeoning', weak: ['piercing'], resists: ['dark', 'slashing'] },
  marsh_lurker: { hits: 'piercing', weak: ['piercing', 'fire'], resists: ['bludgeoning'] },
  will_o_wisp: { hits: 'light', weak: ['dark', 'water'], resists: ['light', 'piercing'] },
  lanternjaw: { hits: 'piercing', weak: ['slashing', 'light'], resists: ['fire'] },
  fen_witch: { hits: 'dark', weak: ['bludgeoning', 'light'], resists: ['fire', 'slashing'] },
  drowned_knight: { hits: 'slashing', weak: ['bludgeoning', 'light'], resists: ['slashing', 'dark'] },
  mire_king: { hits: 'bludgeoning', weak: ['water'], resists: ['piercing'] },
  road_bandit: { hits: 'slashing', weak: ['bludgeoning'], resists: ['piercing'] },
  bandit_archer: { hits: 'piercing', weak: ['slashing'], resists: ['water'] },
  bandit_captain: { hits: 'slashing', weak: ['piercing', 'dark'], resists: ['bludgeoning'] },
  cutpurse: { hits: 'slashing', weak: ['bludgeoning'], resists: ['piercing'] },
  sniper: { hits: 'piercing', weak: ['slashing'], resists: ['water'] },
  trickster: { hits: 'dark', weak: ['piercing', 'light'], resists: ['dark'] },
  stronghold_trickster: { hits: 'dark', weak: ['piercing', 'light'], resists: ['dark'] },
  guard_dog: { hits: 'piercing', weak: ['fire'], resists: ['piercing'] },
  cave_bat: { hits: 'piercing', weak: ['piercing', 'light'], resists: ['earth'] },
  ash_lizard: { hits: 'piercing', weak: ['bludgeoning'], resists: ['fire', 'slashing'] },
  scorchback: { hits: 'slashing', weak: ['water'], resists: ['fire', 'piercing'] },
  charred_husk: { hits: 'bludgeoning', weak: ['slashing', 'water'], resists: ['fire', 'dark'] },
  rock_golem: { hits: 'bludgeoning', weak: ['bludgeoning'], resists: ['slashing', 'piercing', 'water'] },
  kiln_golem: { hits: 'bludgeoning', weak: ['earth'], resists: ['fire', 'slashing'] },
  magma_slug: { hits: 'bludgeoning', weak: ['earth', 'piercing'], resists: ['fire', 'bludgeoning'] },
  ember_imp: { hits: 'fire', weak: ['water', 'slashing'], resists: ['fire'] },
  magmaw: { hits: 'fire', weak: ['piercing', 'dark'], resists: ['fire', 'water'] },
  cinder_wyrmling: { hits: 'slashing', weak: ['dark', 'slashing'], resists: ['fire', 'light'] },
  ash_cultist: { hits: 'dark', weak: ['light', 'bludgeoning'], resists: ['dark', 'earth'] },
  cinder_drake: { hits: 'slashing', weak: ['earth'], resists: ['fire', 'bludgeoning'] },
};

export const ENEMIES: Record<string, EnemyDef> = Object.fromEntries(
  ENEMY_LIST.map((e) => [e.id, { ...e, drops: LOOT[e.id] ?? e.drops, ...TYPES[e.id], elite: ELITE_IDS.includes(e.id), named: NAMED_IDS.includes(e.id) }]),
);

/**
 * Regions (v0.23.0): each gear tier is a region of three areas and a boss area (see data/exploration.ts).
 * The region's boss is only met while exploring its boss area.
 */
export interface RegionDef {
  id: string;
  name: string;
  tier: number;
  /** Which smithed gear the region is balanced around. */
  gearHint: string;
  bossId: string;
}

export const REGIONS: RegionDef[] = [
  { id: 'greenmeadow', name: 'Greenmeadow', tier: 1, gearHint: 'Copper', bossId: 'goblin_king' },
  { id: 'mirewood', name: 'Mirewood', tier: 2, gearHint: 'Iron', bossId: 'bandit_captain' },
  { id: 'cinder', name: 'Cinder', tier: 3, gearHint: 'Cobalt', bossId: 'cinder_drake' },
];

/** Pause after a kill before the next enemy shows up. */
export const RESPAWN_MS = 3000;

// Hero formulas
export const HP_BASE = 50;
// v0.24.0: attributes reach each tier in half the levels they used to (tiers every 10 levels, not 20), so every
// "per level" effect of an attribute is twice what it was. A hero at a tier is as strong as before.
export const HP_PER_CON = 10;
/** Weapon damage +4% per level of its attribute. */
export const DAMAGE_PER_ATTRIBUTE_LEVEL = 0.04;
/** Attacks 0.4% faster per Dexterity level (40% at 100). */
export const SPEED_PER_DEX = 0.004;
/** Armor reduces damage by armor / (armor + this). */
export const ARMOR_CONSTANT = 40;
export const CRIT_CHANCE_PER_LUCK = 0.01;
export const CRIT_CHANCE_CAP = 0.5;
export const CRIT_BASE_MULTIPLIER = 1.5;
export const CRIT_MULTIPLIER_PER_STR = 0.01;
/** Enemy mastery (v0.24.0): +1% damage against that enemy per level (twice the damage at 100)... */
export const ENEMY_MASTERY_DAMAGE_PER_LEVEL = 0.01;
/** ...and 0.5% less damage taken from it (half at 100). */
export const ENEMY_MASTERY_GUARD_PER_LEVEL = 0.005;
/** Every hero heals this share of max HP every 5 seconds, always: fighting, exploring, working or resting (v0.18.0). */
export const HP_REGEN_PER_5S = 0.0025;
export const UNARMED = { damage: 1, speedMs: 2400 };
/** An off-hand dagger adds a strike to every weapon attack, at this share of its damage (v0.15.0). */
export const OFFHAND_DAMAGE_SHARE = 0.5;
/** Bows: enemies have to close the distance, so their first attack comes this much later (v0.15.0). */
export const BOW_OPENING_MS = 2000;
/** A blocked hit (shields, physical attacks only) does this share of its damage: half until v0.22.0, none since. */
export const BLOCKED_DAMAGE_SHARE = 0;
/** The Captain's Sabre's riposte (v0.23.0): this much damage, and the enemy's attack starts over. */
export const RIPOSTE_MULTIPLIER = 1.5;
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
export const MANA_PER_INT = 4;
/** Mana refill per second = MANA_REGEN_BASE + MANA_REGEN_PER_WIS × Wisdom, in and out of combat. */
export const MANA_REGEN_BASE = 0.3;
export const MANA_REGEN_PER_WIS = 0.02;
/** Attack spells: +4% damage per Intelligence level. */
export const SPELL_DAMAGE_PER_INT = 0.04;
/** Support spells: +2% healing per Wisdom level. */
export const HEAL_PER_WIS = 0.02;
/** Wisdom XP per HP a spell actually restores (healing past full HP doesn't count). */
export const XP_PER_HEALING = 0.6;
/** Spell mastery (v0.24.0): +1% damage or healing per level (twice as strong at 100). */
export const SPELL_MASTERY_POWER_PER_LEVEL = 0.01;
/** Spell mastery XP per point of mana spent casting it. */
export const SPELL_MASTERY_XP_PER_MANA = 10;
/** Magic resistance reduces magic damage by resist / (resist + this). Armor does not apply to magic. */
export const MAGIC_RESIST_CONSTANT = 40;
/** The hero's magic resistance: this much per Wisdom level (100 at 100, so 71% less magic damage). */
export const MAGIC_RESIST_PER_WIS = 1;

/** Hit chance moves this much per level between Dexterity and the enemy's level (doubled in v0.24.0). */
const HIT_PER_LEVEL = 0.008;

/** `accuracy` is a Topaz Ring's bonus (0.05 = 5 points). */
export function heroHitChance(dex: number, enemyLevel: number, accuracy = 0): number {
  return Math.max(0.3, Math.min(0.98, 0.8 + HIT_PER_LEVEL * (dex - enemyLevel) + accuracy));
}

export function enemyHitChance(enemyLevel: number, dex: number): number {
  return Math.max(0.2, Math.min(0.95, 0.8 + HIT_PER_LEVEL * (enemyLevel - dex)));
}

export function armorReduction(armor: number): number {
  return armor > 0 ? armor / (armor + ARMOR_CONSTANT) : 0;
}

export function magicReduction(resist: number): number {
  return resist > 0 ? resist / (resist + MAGIC_RESIST_CONSTANT) : 0;
}
