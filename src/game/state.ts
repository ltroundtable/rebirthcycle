import { TRAINED_ATTRIBUTE_IDS, type TrainedAttributeId } from './data/attributes';
import type { ClassId } from './data/classes';
import { HP_BASE, HP_PER_CON, MANA_BASE, MANA_PER_INT } from './data/combat';
import { BUILDING_IDS, type BuildingId } from './data/construction';
import { MAX_PENS, MAX_PLOTS } from './data/growing';
import type { GearSlot } from './data/items';
import type { UpgradeId } from './data/rebirth';
import type { GatheringSkillId } from './data/skills';
import { SKILL_IDS, type SkillId } from './data/skills';
import { noTools } from './data/towns';

/**
 * Bump when the save format changes, and handle older versions in save.ts.
 * v2: added `mastery`.
 * v3: skills go to level 100 on a new XP curve (old skill XP is converted).
 * v4: added `attributes`; Mining and Fishing.
 * v5: added `attributeMastery` and `stats.luckyCoinsFound`.
 * v6: added `equipment`; inventory keys can carry a quality ("copper_sword@fine").
 * v7: combat: `hero`, `combat`, `combatSettings`, `stats.kills`, `stats.bossCoinsClaimed`.
 * v8: magic: `hero.mana`, spell slots and "heal below" in `combatSettings`, spell timer and
 *     heal-over-time in `combat`; Enchanting skill.
 * v9: one action bar: `combat.heroAction` (weapon attack or spell cast) and `combat.cooldowns`
 *     replace the separate weapon and spell timers.
 * v10: exploring: `explore`, `found` (finds that unlock idle spots and enemies) and `buffs`;
 *      the Exploration skill. Bosses can only be fought while exploring.
 * v11: rebirth: `rebirth` (life number, shop upgrades, the past life's grave), `achievements`
 *      and `stats.masterworks`.
 * v12: `itemsSeen` (Completion Log) and `autoExplore` (Wanderlust).
 * v13: `tripLog`: the Explore page's trip log is saved, so it survives reloads.
 * v14: Foraging and Alchemy: potion and poison slots in `combatSettings`, the active potion and
 *      weapon coating in `buffs`, and a poison on the enemy in `CombatState`.
 * v15: Hunting, Leatherworking and Tailoring (new skills; older saves start them at 0).
 * v16: Woodworking, the off-hand slot in `equipment`, and `enemyTimerMs` can start below 0 (bows).
 * v17: Extracting and Jewelcrafting, the amulet and ring slots, enchantments in item keys
 *      ("copper_sword@fine~sharp2"), and `heroAction.free` (a Sapphire Ring's free spell).
 * v18: longer attribute and mastery curves. Older saves' attribute and mastery XP is converted, so
 *      every level (and the progress toward the next one) stays the same.
 * v19: Construction: `camp` (building levels in this life) and `stats.campBuilt` (the best ever built).
 * v20: Farming and Husbandry: `farm` (plots and pens), `stats.harvests`, the Garden and Pasture, and the
 *      two new skills (older saves start them at 0).
 * v21: towns, gold and Thieving: `tools`, `bossesBeaten` and `uniquesFound` (this life), `stats.steals`,
 *      `stats.toolsOwned` and `stats.townsReached`. Gold is an item in the Bank.
 * v22: Astrology and classes: `planets`, `heroClass` and `attuned` (this life), `constellations` (kept through
 *      rebirth), class levels in `mastery` ("class:warrior"), and what constellations track in a fight.
 * v23: regions: twelve areas in place of three (old area ids and mastery move to the new areas), elite wins in
 *      `found`, `bossAreas` (each boss area's count, this life), `stats.areasCharted`, and the hands slot.
 * v24: ten tiers, one every 10 levels: skill and attribute XP move to the new curves, keeping each hero's place in
 *      their tier (an old level 40 is now 20). New rebirth shop upgrades.
 * v25: materials (rework step 1): one Plank, hides and furs by weight, three meats, a seed for every crop, bottled
 *      potions, one combat potion slot (the Poison joins it) and a skill potion (`skillPotionKey`, `buffs.skillPotion`,
 *      `longBrews`). Old items, mastery and picks move to the new ones.
 * v26: enemy loot and trophies (rework step 2): `trophyHall`, `combat.areaId` (fighting the whole area), new enemies
 *      in the areas (charted areas get them unlocked), and stone and sand spots' mastery moves to the Stone vein and
 *      Sand Pit.
 */
export const SAVE_VERSION = 26;

/** The weapon every new life starts with (v0.12.1). */
export const STARTING_WEAPON = 'copper_dagger';

/** Lines kept in the Explore page's trip log. */
export const TRIP_LOG_LINES = 30;

/** What the hero's action bar is doing: a weapon attack or a spell cast. */
export interface HeroAction {
  kind: 'weapon' | 'spell';
  /** The spell being cast (kind 'spell'). Its mana is paid when the cast starts. */
  spellId?: string;
  /** A Sapphire Ring made this cast free: no mana was paid, and it starts no cooldown. */
  free?: boolean;
  /** Set when the action starts: the weapon's attack time or the spell's cast time. */
  durationMs: number;
  progressMs: number;
}

/**
 * A fight in progress, on the Fight page or while exploring. While fighting, `action` is null
 * (one thing at a time). While exploring, `respawnMs` times the walk or gathering spot between
 * fights, and `enemyId` is the last enemy met (empty before the first).
 */
export interface CombatState {
  enemyId: string;
  /** "Fight the whole area" (v0.26.0): each new foe is one of this area's unlocked regular enemies. Unset: one enemy. */
  areaId?: string;
  enemyHp: number;
  /** The hero's current action, or null when idle (between enemies with nothing to cast). */
  heroAction: HeroAction | null;
  enemyTimerMs: number;
  /** Counting down to the next enemy after a kill; 0 while fighting. */
  respawnMs: number;
  /** Time left on each spell's cooldown, by spell id. Spells not listed are ready. */
  cooldowns: Record<string, number>;
  /** A heal-over-time spell in progress (Renewal, Verdant Tide). */
  healOverTime: { perMs: number; msLeft: number } | null;
  /** Poison on the enemy from a coated weapon (v14): damage per ms, and how long it has left. */
  poison: { perMs: number; msLeft: number } | null;
  // ---- What constellations keep track of (v22) ----
  /** Weapon attacks since the last strong one (Bear). */
  attacks: number;
  /** A hit has landed on this enemy (Fox: the first one is a crit). */
  struck: boolean;
  /** The hero dodged since their last hit (Fox: the next one is a crit). */
  poised: boolean;
  /** The second wind was used in this fight (Tortoise). */
  rallied: boolean;
}

/** A gathering spot the hero is working while exploring. */
export interface ExploreSpotState {
  skill: GatheringSkillId;
  nodeId: string;
  /** Rich spots give 3× materials and 3× skill and attribute XP. */
  rich: boolean;
}

/** An exploring trip in progress. */
export interface ExploreState {
  areaId: string;
  /** Walking to the next encounter, working a gathering spot, or fighting. */
  phase: 'walk' | 'gather' | 'fight';
  /** Full length of the current walk or gathering spot, for its progress bar. */
  phaseMs: number;
  spot: ExploreSpotState | null;
  /** The hero's action bar, spell cooldowns and heals, kept for the whole trip. */
  battle: CombatState;
}

export const GEAR_SLOTS: GearSlot[] = ['weapon', 'offhand', 'helmet', 'body', 'hands', 'boots', 'amulet', 'ring'];

/** A boss area's count (v0.23.0): kills since the boss last fell, how many it needs, and time away from the area. */
export interface BossAreaState {
  kills: number;
  need: number;
  awayMs: number;
}

export interface ActiveAction {
  skill: SkillId;
  /** What the action is on, e.g. a tree id for Woodcutting. */
  target: string;
  /** Time already spent on the current repetition. */
  progressMs: number;
}

/** A plot in the Garden. It keeps growing the same crop until the player picks another. */
export interface PlotState {
  cropId: string | null;
  /** False while it waits for a seed. */
  growing: boolean;
  progressMs: number;
}

/** A pen in the Pasture, with a herd of one kind of animal. */
export interface PenState {
  animalId: string | null;
  /** Animals in the herd (0 for an empty pen). */
  herd: number;
  /** False while the herd waits for feed. */
  fed: boolean;
  progressMs: number;
}

export interface GameState {
  version: number;
  createdAt: number;
  /** The moment the game was last simulated up to (epoch ms). */
  lastTick: number;
  lastSaved: number;
  skills: Record<SkillId, { xp: number }>;
  /** Attribute XP. Reset by rebirth. Luck isn't stored: it's 1 + Lucky Coins held. */
  attributes: Record<TrainedAttributeId, { xp: number }>;
  /** Attribute mastery XP. Survives rebirth. (Luck mastery is stats.luckyCoinsFound.) */
  attributeMastery: Record<TrainedAttributeId, number>;
  /** Mastery XP per action, keyed "skill:target" (e.g. "woodcutting:pine"). Survives rebirth. */
  mastery: Record<string, number>;
  /** Keyed by item key, which may include a quality ("copper_sword@fine"). */
  inventory: Record<string, number>;
  /** Equipped item key per slot (the item is taken out of the inventory while equipped). */
  equipment: Record<GearSlot, string | null>;
  /** Camp buildings in this life: 0 (not built) up to BUILDING_LEVELS. A new life starts with none. */
  camp: Record<BuildingId, number>;
  /**
   * The Garden's plots and the Pasture's pens: always MAX_PLOTS and MAX_PENS long, though only as many as
   * the buildings have room for are used. A new life starts them empty.
   */
  farm: { plots: PlotState[]; pens: PenState[] };
  /** The best tool bought in this life for each gathering skill: 0 (none), then 1 for Copper and up. */
  tools: Record<GatheringSkillId, number>;
  /** Planet upgrades bought in this life, by key ("mining:speed"). */
  planets: Record<string, boolean>;
  /** The hero's class in this life, or null until the player picks one. It can't change until the next life. */
  heroClass: ClassId | null;
  /** Another class's constellation the hero is attuned to, with at least one upgrade from an earlier life. */
  attuned: ClassId | null;
  /** Constellation upgrades bought, by key ("warrior:1"). They survive rebirth. (Class levels are in `mastery`.) */
  constellations: Record<string, boolean>;
  /** Bosses beaten in this life, which opens their hideouts to Thieving. (`stats` has the lifetime counts.) */
  bossesBeaten: string[];
  /**
   * Each boss area's count toward its boss, in this life (v0.23.0). A boss area with no entry starts at 0 of 10.
   * Thirty minutes in a row away from the area removes its entry.
   */
  bossAreas: Record<string, BossAreaState>;
  /** Once-per-life items already stolen in this life (the thief's outfit and the Weighted Scales). */
  uniquesFound: string[];
  action: ActiveAction | null;
  combat: CombatState | null;
  /** Exploring (one thing at a time: action and combat are null while exploring). */
  explore: ExploreState | null;
  /**
   * Times each gathering spot and enemy was found while exploring, keyed like mastery
   * ("woodcutting:pine", "combat:field_rat"). Enough finds unlock it for idle play.
   */
  found: Record<string, number>;
  /**
   * Time left on the wayside shrine's XP bonus, the potion the hero drank (fights left) and the
   * poison on their weapon (hits left).
   */
  buffs: {
    shrineMs: number;
    potion: { itemId: string; fightsLeft: number } | null;
    poison: { itemId: string; hitsLeft: number } | null;
    /** The skill potion the hero drank (v0.25.0), and actions of its skills left. */
    skillPotion: { itemId: string; actionsLeft: number } | null;
  };
  /** Trophies on the Trophy Hall's shelves in this life (v0.26.0): item ids. They start over with the camp. */
  trophyHall: string[];
  /** The skill potion drunk when none is active and one of its skills is worked (v0.25.0), or null. */
  skillPotionKey: string | null;
  /**
   * Brews made while a Gatherer's Draught helped Alchemy (v0.25.0): how many of each item last longer, and by how much.
   * One is used up each time the hero drinks or coats with that item.
   */
  longBrews: Record<string, { count: number; bonus: number }>;
  hero: { hp: number; mana: number };
  combatSettings: {
    /** Cooked food the hero eats automatically (item key), or null. */
    foodKey: string | null;
    /** Eat when HP falls below this share of max HP. */
    eatBelow: number;
    /** Spell ids in the two spell slots, or null for none. */
    attackSpell: string | null;
    supportSpell: string | null;
    /** Cast the support spell when HP falls below this share of max HP. */
    healBelow: number;
    /**
     * The combat potion (v0.25.0: one slot for a potion or the Poison). A potion is drunk at the start of a fight when
     * none is active; the Poison coats the weapon when the coating runs out.
     */
    potionKey: string | null;
    /** Unused since v0.25.0 (the Poison shares potionKey's slot); always null. */
    poisonKey: string | null;
  };
  stats: {
    actionsCompleted: number;
    /** Every Lucky Coin ever found on this save. This is Luck mastery; never lowered, survives rebirth. */
    luckyCoinsFound: number;
    /** Kills per enemy id. */
    kills: Record<string, number>;
    /** Bosses whose one-time guaranteed Lucky Coin was already given (first win ever). */
    bossCoinsClaimed: string[];
    /** Masterwork items ever crafted (for the achievement). */
    masterworks: number;
    /** The highest level each building ever reached, in any life (the Completion Log). */
    campBuilt: Record<BuildingId, number>;
    /** Crops ever harvested, in any life (for the achievement). */
    harvests: number;
    /** Successful steals, in any life (for the achievement). */
    steals: number;
    /** The best tool ever owned for each gathering skill, in any life (the Completion Log). */
    toolsOwned: Record<GatheringSkillId, number>;
    /** Towns ever reached (the Completion Log). */
    townsReached: string[];
    /** Areas ever charted, in any life (the Completion Log, v0.23.0). */
    areasCharted: string[];
  };
  /** Rebirth: survives every rebirth. */
  rebirth: {
    /** Which life this is: 1 until the first rebirth. */
    life: number;
    /** Rebirth shop ranks owned. */
    upgrades: Partial<Record<UpgradeId, number>>;
    /** The last life's grave, until it's found while exploring (once per life). */
    grave: { life: number; items: Record<string, number> } | null;
  };
  /** Achievement ids earned on this save (each pays its Lucky Coins once). */
  achievements: string[];
  /** Base item ids ever obtained (the Completion Log). Survives rebirth. */
  itemsSeen: string[];
  /**
   * Auto-explore (needs Wanderlust): `on` is the Explore page's switch. After a fall, `returnTo`
   * holds the area to go back to once HP is full; anything the player starts clears it.
   */
  autoExplore: { on: boolean; returnTo: string | null };
  /** The Explore page's trip log, oldest first (at most TRIP_LOG_LINES). A new life starts it empty. */
  tripLog: string[];
}

/** A camp with nothing built. */
export function emptyCamp(): Record<BuildingId, number> {
  return Object.fromEntries(BUILDING_IDS.map((id) => [id, 0])) as Record<BuildingId, number>;
}

/** A Garden and Pasture with nothing in them. */
export function emptyFarm(): GameState['farm'] {
  return {
    plots: Array.from({ length: MAX_PLOTS }, () => ({ cropId: null, growing: false, progressMs: 0 })),
    pens: Array.from({ length: MAX_PENS }, () => ({ animalId: null, herd: 0, fed: false, progressMs: 0 })),
  };
}

export function newGame(now: number): GameState {
  return {
    version: SAVE_VERSION,
    createdAt: now,
    lastTick: now,
    lastSaved: now,
    skills: Object.fromEntries(SKILL_IDS.map((id) => [id, { xp: 0 }])) as Record<SkillId, { xp: number }>,
    attributes: Object.fromEntries(TRAINED_ATTRIBUTE_IDS.map((id) => [id, { xp: 0 }])) as Record<
      TrainedAttributeId,
      { xp: number }
    >,
    attributeMastery: Object.fromEntries(TRAINED_ATTRIBUTE_IDS.map((id) => [id, 0])) as Record<TrainedAttributeId, number>,
    mastery: {},
    inventory: {},
    // Every life starts with a Copper Dagger in hand (v0.12.1), so the first fights aren't bare-handed.
    equipment: { weapon: STARTING_WEAPON, offhand: null, helmet: null, body: null, hands: null, boots: null, amulet: null, ring: null },
    camp: emptyCamp(),
    farm: emptyFarm(),
    tools: noTools(),
    planets: {},
    heroClass: null,
    attuned: null,
    constellations: {},
    bossesBeaten: [],
    bossAreas: {},
    uniquesFound: [],
    action: null,
    combat: null,
    explore: null,
    found: {},
    buffs: { shrineMs: 0, potion: null, poison: null, skillPotion: null },
    skillPotionKey: null,
    longBrews: {},
    trophyHall: [],
    hero: { hp: HP_BASE + HP_PER_CON, mana: MANA_BASE + MANA_PER_INT },
    // Magic is available from the start, so the first spells start in their slots.
    combatSettings: { foodKey: null, eatBelow: 0.4, attackSpell: 'ember_dart', supportSpell: 'mend', healBelow: 0.6, potionKey: null, poisonKey: null },
    stats: { actionsCompleted: 0, luckyCoinsFound: 0, kills: {}, bossCoinsClaimed: [], masterworks: 0, campBuilt: emptyCamp(), harvests: 0, steals: 0, toolsOwned: noTools(), townsReached: [], areasCharted: [] },
    rebirth: { life: 1, upgrades: {}, grave: null },
    achievements: [],
    itemsSeen: [STARTING_WEAPON],
    autoExplore: { on: true, returnTo: null },
    tripLog: [],
  };
}
