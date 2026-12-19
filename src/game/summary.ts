import type { TrainedAttributeId } from './data/attributes';
import type { BuildingId } from './data/construction';
import type { SkillId } from './data/skills';

export interface LevelUp {
  skill: SkillId;
  from: number;
  to: number;
}

export interface MasteryUp {
  /** Mastery key, e.g. "woodcutting:pine" */
  key: string;
  from: number;
  to: number;
}

export interface AttributeUp {
  attribute: TrainedAttributeId;
  from: number;
  to: number;
}

/** Something to show over a fighter (v0.12.0): a floating number, a miss or a dodge. */
export interface FightFx {
  /** Who it happened to. */
  on: 'hero' | 'enemy';
  kind: 'hit' | 'crit' | 'miss' | 'dodge' | 'block' | 'heal';
  amount: number;
}

/** Only the newest few are kept: the screen shows what just happened, not a long fight. */
const FIGHT_FX_KEPT = 8;

export function pushFightFx(summary: Summary, fx: FightFx): void {
  summary.fightFx.push(fx);
  if (summary.fightFx.length > FIGHT_FX_KEPT) summary.fightFx.shift();
}

/** What happened during a stretch of simulated time. */
export interface Summary {
  actions: number;
  items: Record<string, number>;
  xp: Partial<Record<SkillId, number>>;
  levelUps: LevelUp[];
  masteryUps: MasteryUp[];
  attributeUps: AttributeUp[];
  attributeMasteryUps: AttributeUp[];
  /** Collectibles (gems, treasure) found, in order. */
  rareFinds: string[];
  /** Materials used up by crafting. */
  consumed: Record<string, number>;
  /** Superior or Masterwork items crafted (item keys), in order. */
  notableCrafts: string[];
  burnt: number;
  /** Thieving: successful steals, and times the hero was caught. */
  steals: number;
  caught: number;
  /** Damage taken from marks that caught the hero (v0.22.0). */
  hurt: number;
  /** Bosses beaten for the first time in this life: their hideouts just opened to thieves. */
  hideouts: string[];
  /** Regions whose boss area just opened (v0.23.0): each of their elites was beaten 3 times. */
  bossAreasOpened: string[];
  /** A boss's unique gear that dropped (item keys, with their quality). */
  uniques: string[];
  /** Camp buildings finished, with the level each reached. */
  built: { id: BuildingId; level: number }[];
  /** Times the camp helped: the Workbench saved the materials, the Storehouse doubled a haul, the Cookfire gave a portion. */
  camp: { saved: number; doubled: number; portions: number };
  /** Times a planet upgrade helped: a craft used no materials, or something came twice. */
  sky: { saved: number; extra: number };
  /** Times mastery helped (v0.24.0): a haul or harvest came double, or a craft kept its materials. */
  masteryDoubled: number;
  masteryKept: number;
  /**
   * The Garden and Pasture: harvests per crop id, meals eaten per animal id (a whole herd is one), and the
   * seeds or vegetables that ran out, so something is waiting for more.
   */
  growing: { harvests: Record<string, number>; meals: Record<string, number>; ranOut: string[]; seedsBack: number };
  /** Skill potions drunk (v0.25.0). */
  skillPotions: number;
  /** Bird's Nests opened (v0.25.0). */
  nestsOpened: number;
  /** Kills per enemy id. */
  kills: Record<string, number>;
  /** The last few lines of the fight, newest last. */
  combatLog: string[];
  /** Bosses that just paid out their one-time Lucky Coin. */
  bossCoins: string[];
  outOfFood: boolean;
  /** Casts per spell id. */
  spellCasts: Record<string, number>;
  /** HP restored by spells. */
  healed: number;
  luckyCoins: number;
  /** Exploring: encounters met. */
  encounters: number;
  /** Exploring: finds per find key ("woodcutting:pine", "combat:field_rat"). */
  finds: Record<string, number>;
  /** Find keys that just reached their find count (unlocked for idle play). */
  unlocks: string[];
  /** Exploring: events met. */
  caches: number;
  trapsDodged: number;
  trapsHit: number;
  shrines: number;
  /** Exploring: your past life's grave was found. */
  graves: number;
  /** Exploring journal lines, newest last. */
  exploreLog: string[];
  /** Fight lines from exploring fights (kept apart from the Fight page's log), newest last. */
  exploreFightLog: string[];
  /** Achievement ids just earned. */
  achievements: string[];
  /** Hits, misses, dodges and heals, newest last (the screen floats them over the fighters). */
  fightFx: FightFx[];
  /** Set when the current action had to stop, with the reason to show the player. */
  stopped: string | null;
}

export function emptySummary(): Summary {
  return {
    actions: 0,
    items: {},
    xp: {},
    levelUps: [],
    masteryUps: [],
    attributeUps: [],
    attributeMasteryUps: [],
    rareFinds: [],
    consumed: {},
    notableCrafts: [],
    burnt: 0,
    steals: 0,
    caught: 0,
    hurt: 0,
    hideouts: [],
    bossAreasOpened: [],
    uniques: [],
    built: [],
    camp: { saved: 0, doubled: 0, portions: 0 },
    sky: { saved: 0, extra: 0 },
    masteryDoubled: 0,
    masteryKept: 0,
    growing: { harvests: {}, meals: {}, ranOut: [], seedsBack: 0 },
    skillPotions: 0,
    nestsOpened: 0,
    kills: {},
    combatLog: [],
    bossCoins: [],
    outOfFood: false,
    spellCasts: {},
    healed: 0,
    luckyCoins: 0,
    encounters: 0,
    finds: {},
    unlocks: [],
    caches: 0,
    trapsDodged: 0,
    trapsHit: 0,
    shrines: 0,
    graves: 0,
    exploreLog: [],
    exploreFightLog: [],
    achievements: [],
    fightFx: [],
    stopped: null,
  };
}

/** Whether anything was harvested or fed. */
export function somethingGrew(s: Summary): boolean {
  return Object.keys(s.growing.harvests).length > 0 || Object.keys(s.growing.meals).length > 0;
}

export function hasNews(s: Summary): boolean {
  return (
    s.actions > 0 ||
    somethingGrew(s) ||
    s.levelUps.length > 0 ||
    s.masteryUps.length > 0 ||
    s.stopped !== null ||
    s.combatLog.length > 0 ||
    s.exploreLog.length > 0 ||
    s.exploreFightLog.length > 0 ||
    s.achievements.length > 0 ||
    Object.keys(s.consumed).length > 0
  );
}
