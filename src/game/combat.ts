// Combat: hero stats from attributes + gear, and the fight simulation.
// The simulation steps from one event to the next (attacks, spell casts, mana arriving),
// so it handles a few milliseconds (live play) or 12 hours (offline) the same way.

import { rollLuckyCoin, rollRareFind } from './actions';
import { attributeLevel, luck } from './attributes';
import { campBonus } from './buildings';
import type { TrainedAttributeId } from './data/attributes';
import { DAMAGE_TYPES, typeMultiplier, UNARMED_DAMAGE, type DamageType } from './data/damage';
import { CLASS_BY_ID, SECOND_WIND_BELOW, STRONG_ATTACK_EVERY, type StarEffects } from './data/classes';
import {
  armorReduction,
  CRIT_BASE_MULTIPLIER,
  CRIT_CHANCE_CAP,
  CRIT_CHANCE_PER_LUCK,
  CRIT_MULTIPLIER_PER_STR,
  DAMAGE_PER_ATTRIBUTE_LEVEL,
  DAMAGE_VARIANCE,
  ENEMIES,
  ENEMY_MASTERY_DAMAGE_PER_LEVEL,
  ENEMY_MASTERY_GUARD_PER_LEVEL,
  enemyHitChance,
  heroHitChance,
  HEAL_PER_WIS,
  HP_BASE,
  HP_PER_CON,
  HP_REGEN_PER_5S,
  magicReduction,
  BLOCKED_DAMAGE_SHARE,
  BOW_OPENING_MS,
  MAGIC_RESIST_PER_WIS,
  OFFHAND_DAMAGE_SHARE,
  MANA_BASE,
  MANA_PER_INT,
  MANA_REGEN_BASE,
  MANA_REGEN_PER_WIS,
  RESPAWN_MS,
  RIPOSTE_MULTIPLIER,
  SPELL_DAMAGE_PER_INT,
  SPELL_MASTERY_POWER_PER_LEVEL,
  SPELL_MASTERY_XP_PER_MANA,
  SPEED_PER_DEX,
  UNARMED,
  XP_PER_CRIT_DAMAGE,
  XP_PER_DAMAGE_DEALT,
  XP_PER_DAMAGE_DODGED,
  XP_PER_DAMAGE_TAKEN,
  XP_PER_HEALING,
  REGIONS,
  type EnemyDef,
} from './data/combat';
import { ELITE_WINS_FOR_BOSS_AREA, enemyFindKey, exploreArea, regionElites, REGION_OF_ENEMY } from './data/exploration';
import { GATHERING } from './data/gathering';
import { findsNeededFor, isFound, noteCharted } from './finds';
import { trophyBonus } from './trophies';
import { rollQuality } from './quality';
import { ITEMS, LUCKY_COIN_ID } from './data/items';
import { SPELL_BY_ID, spellMasteryKey, type SpellDef, type SpellKind } from './data/spells';
import { foodHealBonus, gearStats, itemView } from './itemInfo';
import { masteryKey, masteryLevel } from './mastery';
import { addAttributeXp, addItem, addMasteryXp, removeItem, tickBuffs } from './rewards';
import { GEAR_SLOTS, type CombatState, type GameState } from './state';
import { classKey, holdsClassGear, starEffects } from './stars';
import { upgradeRank } from './upgrades';
import { pushFightFx, type Summary } from './summary';
import { beginFight, endFight, mightBonus, usePoisonHit, wardBonus } from './potions';
import { heroStealth } from './steal';

const level = (state: GameState, id: TrainedAttributeId) => attributeLevel(state.attributes[id].xp);

/** An amulet's bonus to max HP or max mana (0 without one). Only amulets carry these. */
function amuletBonus(state: GameState, stat: 'hpBonus' | 'manaBonus'): number {
  const key = state.equipment.amulet;
  return (key ? gearStats(key)?.[stat] : null) ?? 0;
}

export function maxHp(state: GameState): number {
  return Math.round((HP_BASE + HP_PER_CON * level(state, 'con')) * (1 + amuletBonus(state, 'hpBonus') + starEffects(state).maxHp));
}

export function maxMana(state: GameState): number {
  return Math.round((MANA_BASE + MANA_PER_INT * level(state, 'int')) * (1 + amuletBonus(state, 'manaBonus') + starEffects(state).maxMana));
}

export interface HeroStats {
  maxHp: number;
  /** Damage per hit before armor, crits and enemy mastery. */
  damage: number;
  intervalMs: number;
  armor: number;
  /** Share of physical damage taken that armor stops. */
  damageReduction: number;
  /** From Wisdom. Reduces enemy magic attacks the way armor reduces physical ones. */
  magicResist: number;
  magicReduction: number;
  critChance: number;
  critMultiplier: number;
  dex: number;
  /** Leather armor: points taken off enemies' hit chance (0.04 = 4 points). */
  dodge: number;
  /** Shields: chance to halve a physical hit. */
  blockChance: number;
  /** Damage of the extra strike an off-hand dagger adds to each weapon attack, or 0. */
  offhandDamage: number;
  offhandName: string;
  /** Bows: the enemy's first attack comes later. */
  ranged: boolean;
  /** Attributes the weapon's damage trains (XP split evenly between them). */
  trains: TrainedAttributeId[];
  weaponName: string;
  /** Weapon hits deal magic damage (wands, staves): magic resistance applies instead of armor. */
  magicWeapon: boolean;
  /** What the weapon's hits are (v0.22.0): a wand or staff channels the slotted attack spell's element (null: plain magic). */
  weaponType: DamageType | null;
  /** What an off-hand dagger's strikes are. */
  offhandType: DamageType | null;
  // ---- Rings and enchantments (v0.16.0) ----
  /** Topaz Ring: added to the hit chance of weapons and spells. */
  accuracy: number;
  /** Garnet Ring: chance for an extra main-hand attack after each weapon attack. */
  extraAttack: number;
  /** Share of max HP healed each second, always: every hero's base, plus a Quartz Ring. */
  hpRegen: number;
  /** The Shelter: share of max HP healed each second on top of that, at camp (not fighting or exploring). */
  campRegen: number;
  /** Sapphire Ring: chance a spell costs no mana and has no cooldown. */
  freeSpell: number;
  /** Leeching: share of the weapon damage each hand deals that heals the hero. */
  leech: number;
  offhandLeech: number;
  /** Elemental enchantments on the main-hand weapon and an off-hand dagger (v0.26.0). */
  element: { type: DamageType; share: number } | null;
  offhandElement: { type: DamageType; share: number } | null;
  /** Protection: share taken off all damage, after armor and magic resistance. */
  protection: number;
  /** Grasping Gloves (v0.23.0): share of weapon and spell damage that heals, plus more per 10% of HP missing. */
  lifesteal: number;
  lifestealPerMissing: number;
  /** Captain's Sabre: chance a main-hand attack is a riposte. */
  riposte: number;
  /** Cinder Crown: burns an enemy that attacks up close, for this share of the damage taken (at least burnMin). */
  burn: number;
  burnMin: number;
  /** The thief's outfit: taken off the chance of being caught stealing. */
  stealth: number;
  maxMana: number;
  /** Mana per second, in and out of combat. */
  manaRegen: number;
  /** Attack spell damage multiplier from Intelligence and a magic weapon (before spell mastery). */
  spellPower: number;
  /** Support spell healing multiplier from Wisdom (before spell mastery). */
  healPower: number;
  /**
   * The hero's constellations (v0.21.0). What simply adds to a stat is already in the numbers above; the
   * rest (strong attacks, sure crits, a second wind…) happens during the fight.
   */
  stars: StarEffects;
}

export function heroStats(state: GameState): HeroStats {
  const weaponKey = state.equipment.weapon;
  const weapon = weaponKey ? gearStats(weaponKey) : null;
  const gear = weaponKey ? itemView(weaponKey)?.def.gear : undefined;
  const scaleAttrs: TrainedAttributeId[] = gear?.scaleAttrs?.length ? gear.scaleAttrs : ['str'];
  const scaleLevel = scaleAttrs.reduce((sum, id) => sum + level(state, id), 0) / scaleAttrs.length;
  const dex = level(state, 'dex');

  // The off hand: a shield, or a dagger that adds a strike. A two-handed weapon leaves no room for it.
  const offhandKey = gear?.twoHanded ? null : (state.equipment.offhand ?? null);
  const offhand = offhandKey ? gearStats(offhandKey) : null;

  const stars = starEffects(state);

  // Armor, plus the extras leather, cloth, shields and Wisdom weapons add.
  let armor = 0;
  let dodge = 0;
  let gearResist = 0;
  let gearSpell = 0;
  let gearHeal = 0;
  let gearMana = 0;
  let accuracy = 0;
  let extraAttack = 0;
  let hpRegen = HP_REGEN_PER_5S / 5;
  let freeSpell = 0;
  let gearCrit = 0;
  let protection = 0;
  let lifesteal = 0;
  let lifestealPerMissing = 0;
  let riposte = 0;
  let burn = 0;
  let burnMin = 0;
  for (const slot of GEAR_SLOTS) {
    const key = slot === 'offhand' ? offhandKey : state.equipment[slot];
    const g = key ? gearStats(key) : null;
    if (!g) continue;
    // (A wand's or staff's spell bonus is counted separately: it's `weapon.spellBonus`.)
    armor += g.armor ?? 0;
    dodge += g.dodge ?? 0;
    gearResist += g.magicResist ?? 0;
    gearSpell += g.spellPower ?? 0;
    gearHeal += g.healPower ?? 0;
    gearMana += g.manaRegen ?? 0;
    accuracy += g.accuracy ?? 0;
    extraAttack += g.extraAttack ?? 0;
    hpRegen += g.hpRegen ?? 0;
    freeSpell += g.freeSpell ?? 0;
    gearCrit += g.crit ?? 0;
    protection += g.protection ?? 0;
    lifesteal += g.lifesteal ?? 0;
    lifestealPerMissing += g.lifestealPerMissing ?? 0;
    // The sabre's riposte is the main hand's own.
    if (slot === 'weapon') riposte += g.riposte ?? 0;
    burn += g.burn ?? 0;
    burnMin += g.burnMin ?? 0;
  }

  armor *= 1 + stars.armor;
  const magicResist = MAGIC_RESIST_PER_WIS * level(state, 'wis') + gearResist + stars.magicResist;

  // A Potion of Might raises weapon and spell damage alike (Milestone 9).
  const might = 1 + mightBonus(state);
  return {
    maxHp: maxHp(state),
    damage: (weapon?.damage ?? UNARMED.damage) * (1 + DAMAGE_PER_ATTRIBUTE_LEVEL * scaleLevel) * might * (1 + stars.weaponDamage),
    intervalMs: (weapon?.speedMs ?? UNARMED.speedMs) * (1 - SPEED_PER_DEX * dex) * (1 - stars.haste),
    armor,
    damageReduction: armorReduction(armor),
    magicResist,
    magicReduction: magicReduction(magicResist),
    critChance: Math.min(CRIT_CHANCE_CAP, CRIT_CHANCE_PER_LUCK * luck(state) + gearCrit + stars.crit),
    critMultiplier: CRIT_BASE_MULTIPLIER + CRIT_MULTIPLIER_PER_STR * level(state, 'str') + stars.critDamage,
    dex,
    dodge: dodge + stars.dodge,
    blockChance: offhand?.block ?? 0,
    offhandDamage: offhand?.damage ? offhand.damage * OFFHAND_DAMAGE_SHARE * (1 + DAMAGE_PER_ATTRIBUTE_LEVEL * dex) * might * (1 + stars.weaponDamage) : 0,
    offhandName: offhandKey ? (itemView(offhandKey)?.name ?? 'Dagger') : '',
    ranged: !!gear?.ranged,
    trains: scaleAttrs,
    weaponName: weaponKey ? (itemView(weaponKey)?.name ?? 'Weapon') : 'Bare hands',
    magicWeapon: !!weapon?.magic,
    weaponType: !gear ? UNARMED_DAMAGE : gear.damageType === 'channel' ? (slottedSpell(state, 'attack')?.element ?? null) : (gear.damageType ?? null),
    offhandType: offhandKey ? (itemView(offhandKey)?.def.gear?.damageType as DamageType | undefined) ?? null : null,
    accuracy: accuracy + stars.accuracy,
    extraAttack,
    hpRegen,
    campRegen: campBonus(state, 'shelter'),
    freeSpell,
    leech: weapon?.leech ?? 0,
    offhandLeech: offhand?.leech ?? 0,
    element: weapon?.element ?? null,
    offhandElement: offhand?.element ?? null,
    protection: protection + stars.protection,
    lifesteal,
    lifestealPerMissing,
    riposte,
    burn,
    burnMin,
    stealth: heroStealth(state),
    maxMana: maxMana(state),
    manaRegen: (MANA_REGEN_BASE + MANA_REGEN_PER_WIS * level(state, 'wis')) * (1 + gearMana + stars.manaRegen),
    spellPower: (1 + SPELL_DAMAGE_PER_INT * level(state, 'int')) * (1 + (weapon?.spellBonus ?? 0)) * (1 + gearSpell) * might * (1 + stars.spellDamage),
    healPower: (1 + HEAL_PER_WIS * level(state, 'wis')) * (1 + gearHeal) * (1 + stars.healing),
    stars,
  };
}

/** What a spell costs the hero right now. */
export function spellMana(hero: HeroStats, spell: SpellDef): number {
  return spell.mana * (1 - hero.stars.manaCost);
}

/** Where an enemy's attack timer starts when a fight begins: a bow makes it close the distance first, and the Hawk adds to that. */
export function openingTimerMs(state: GameState): number {
  const weapon = state.equipment.weapon;
  const ms = (weapon && itemView(weapon)?.def.gear?.ranged ? BOW_OPENING_MS : 0) + starEffects(state).openingMs;
  return ms ? -ms : 0;
}

/** A new enemy: what constellations track per fight starts over. (Weapon attacks keep counting from fight to fight.) */
export function freshFoe(c: CombatState): void {
  c.struck = false;
  c.poised = false;
  c.rallied = false;
}

/** An enemy's (or a trap's) chance to hit after the hero's dodge from leather armor; never below 10%. */
export function landChance(hitChance: number, hero: HeroStats): number {
  return Math.max(0.1, hitChance - hero.dodge);
}

/** Whether the hero's Intelligence (attack) or Wisdom (support) is high enough for a spell. */
export function spellUnlocked(state: GameState, spell: SpellDef): boolean {
  return level(state, spell.requires.attribute) >= spell.requires.level;
}

/** The spell in a slot, if one is set and unlocked. */
export function slottedSpell(state: GameState, kind: SpellKind): SpellDef | null {
  const id = kind === 'attack' ? state.combatSettings.attackSpell : state.combatSettings.supportSpell;
  const spell = id ? SPELL_BY_ID[id] : undefined;
  return spell && spell.kind === kind && spellUnlocked(state, spell) ? spell : null;
}

/** Spell mastery: +1% damage or healing per level (v0.24.0). */
export function spellMasteryBonus(state: GameState, spellId: string): number {
  return masteryLevel(state.mastery[spellMasteryKey(spellId)] ?? 0) * SPELL_MASTERY_POWER_PER_LEVEL;
}

/** One cast's damage before the enemy's magic resistance, crits and enemy mastery. */
export function spellDamage(state: GameState, hero: HeroStats, spell: SpellDef): number {
  return (spell.damage ?? 0) * hero.spellPower * (1 + spellMasteryBonus(state, spell.id));
}

/** One cast's total healing. */
export function spellHeal(state: GameState, hero: HeroStats, spell: SpellDef): number {
  return (spell.heal ?? 0) * hero.healPower * (1 + spellMasteryBonus(state, spell.id));
}

export function enemyMasteryKey(enemyId: string): string {
  return masteryKey('combat', enemyId);
}

/** +1% damage against an enemy per mastery level with it (v0.24.0; 0.1% before). */
export function enemyMasteryBonus(state: GameState, enemyId: string): number {
  return masteryLevel(state.mastery[enemyMasteryKey(enemyId)] ?? 0) * ENEMY_MASTERY_DAMAGE_PER_LEVEL;
}

/** Share taken off an enemy's hits by mastery with it: 0.5% per level, half at 100 (v0.24.0). */
export function enemyMasteryGuard(state: GameState, enemyId: string): number {
  return masteryLevel(state.mastery[enemyMasteryKey(enemyId)] ?? 0) * ENEMY_MASTERY_GUARD_PER_LEVEL;
}


/** How much one piece of a food heals right now (base, Cooking mastery and planet, and the Stag). */
export function foodHeal(state: GameState, key: string): number {
  const def = itemView(key)?.def;
  if (!def?.food) return 0;
  return def.food.heals * (1 + foodHealBonus(state, def)) * (1 + starEffects(state).healing);
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** "the Wild Boar", but "The Mire King" (already has its own article). */
export function theName(enemy: EnemyDef): string {
  return enemy.named || enemy.name.startsWith('The ') ? enemy.name : `the ${enemy.name}`;
}
const TheName = (enemy: EnemyDef) => { const n = theName(enemy); return n.charAt(0).toUpperCase() + n.slice(1); };
const variance = () => DAMAGE_VARIANCE[0] + Math.random() * (DAMAGE_VARIANCE[1] - DAMAGE_VARIANCE[0]);
const LOG_LINES = 8;

/**
 * What happens around a fight. The Fight page fights one enemy again and again; exploring walks
 * and works gathering spots between fights, and the same action bar, spell cooldowns and heals
 * carry through the whole trip.
 */
export interface BattleHooks {
  /** The timer between fights ran out (Fight: the next enemy arrives; exploring: the walk or spot ends). */
  timerDone(): void;
  /** The enemy was defeated (rewards already given). Sets what comes next. */
  killed(enemy: EnemyDef): void;
  /** The fight has to end (the hero fell, or the enemy is unknown). */
  stop(message: string): void;
  /** Whether the fight is still going (the hooks may have ended it). */
  active(): boolean;
  /** Anything else that happens as time passes (exploring: Exploration XP and area mastery). */
  timePassed?(ms: number): void;
  /** Fight kills roll the usual Lucky Coin chance; exploring rolls once per encounter instead. */
  killRollsCoin: boolean;
}

export interface Battle {
  state: GameState;
  c: CombatState;
  summary: Summary;
  /** Where fight lines go (the Fight page's log, or the exploring fight log). */
  lines: string[];
  hooks: BattleHooks;
}

/** A fresh fight state: no action on the bar, no cooldowns. */
export function newBattle(enemyId: string, enemyHp: number, respawnMs: number): CombatState {
  return { enemyId, enemyHp, heroAction: null, enemyTimerMs: 0, respawnMs, cooldowns: {}, healOverTime: null, poison: null, attacks: 0, struck: false, poised: false, rallied: false };
}

/** The fight in progress, on the Fight page or while exploring. */
export function activeBattle(state: GameState): CombatState | null {
  return state.combat ?? state.explore?.battle ?? null;
}

export function pushLine(lines: string[], line: string): void {
  lines.push(line);
  if (lines.length > LOG_LINES) lines.shift();
}

function log(b: Battle, line: string): void {
  pushLine(b.lines, line);
}

/** The food in the Bank that heals the most right now, or null if there is none. */
export function bestFood(state: GameState): string | null {
  let best: string | null = null;
  for (const [key, qty] of Object.entries(state.inventory)) {
    if (qty >= 1 && itemView(key)?.def.food && (!best || foodHeal(state, key) > foodHeal(state, best))) best = key;
  }
  return best;
}

/** The Stag: spells and food heal more while the hero is below half HP. */
function lowHpHealing(state: GameState, hero: HeroStats): number {
  return state.hero.hp < hero.maxHp / 2 ? 1 + hero.stars.lowHpHealing : 1;
}

/** Eats food (instantly) while HP is below "eat below". With Packed Lunch, running out of one food moves on to the next. */
export function autoEat(state: GameState, hero: HeroStats, summary: Summary, lines: string[]): void {
  let key = state.combatSettings.foodKey;
  const threshold = state.combatSettings.eatBelow * hero.maxHp;
  while (state.hero.hp < threshold) {
    if (key && (state.inventory[key] ?? 0) < 1 && upgradeRank(state, 'packed_lunch') > 0) {
      const next = bestFood(state);
      if (next) {
        pushLine(lines, `You're out of ${itemView(key)?.name ?? 'food'}, so you switch to ${itemView(next)?.name ?? 'something else'}.`);
        key = next;
        state.combatSettings.foodKey = next;
      }
    }
    if (!key || (state.inventory[key] ?? 0) < 1) {
      if (!summary.outOfFood) pushLine(lines, 'You are out of food!');
      summary.outOfFood = true;
      return;
    }
    const heal = foodHeal(state, key) * lowHpHealing(state, hero);
    if (heal <= 0) return;
    removeItem(state, key, 1, summary);
    state.hero.hp = Math.min(hero.maxHp, state.hero.hp + heal);
    pushLine(lines, `You eat ${itemView(key)?.name ?? 'food'} (+${round1(heal)} HP).`);
    pushFightFx(summary, { on: 'hero', kind: 'heal', amount: round1(heal) });
  }
}

function onKill(b: Battle, enemy: EnemyDef): void {
  const { state, summary } = b;
  b.c.poison = null;
  endFight(state);
  summary.actions++;
  state.stats.actionsCompleted++;
  state.stats.kills[enemy.id] = (state.stats.kills[enemy.id] ?? 0) + 1;
  summary.kills[enemy.id] = (summary.kills[enemy.id] ?? 0) + 1;
  addMasteryXp(state, enemyMasteryKey(enemy.id), enemy.masteryPerKill, summary);
  if (enemy.elite) countEliteWin(b, enemy);
  // A kill with the class's own gear also raises the class, by as much.
  const heroClass = state.heroClass ? CLASS_BY_ID[state.heroClass] : null;
  if (heroClass && holdsClassGear(state, heroClass)) addMasteryXp(state, classKey(heroClass.id), enemy.masteryPerKill, summary);
  log(b, `You defeated ${theName(enemy)}!`);

  for (const d of enemy.drops) {
    if (Math.random() >= d.chance) continue;
    const qty = d.min + Math.floor(Math.random() * (d.max - d.min + 1));
    if (d.itemId === 'gem') {
      const gems = GATHERING.mining.rareFinds;
      const gem = gems ? rollRareFind({ ...gems, chance: 1 }) : null;
      if (gem) {
        addItem(state, gem, 1, summary);
        summary.rareFinds.push(gem);
      }
    } else if (d.options?.length) {
      // A piece of what an armed enemy carries (v0.26.0), with a quality roll like a fresh craft's.
      const id = d.options[Math.floor(Math.random() * d.options.length)];
      const quality = ITEMS[id]?.gear ? rollQuality(0) : 'common';
      const key = quality === 'common' ? id : `${id}@${quality}`;
      addItem(state, key, 1, summary);
      summary.rareFinds.push(key);
      log(b, `${TheName(enemy)} drops ${itemView(key)?.name ?? 'its gear'}.`);
    } else {
      addItem(state, d.itemId, qty, summary);
    }
  }

  // A boss's own piece of gear (v0.23.0): a chance with every win, in a quality its mastery helps.
  if (enemy.unique && Math.random() < enemy.unique.chance) {
    const quality = rollQuality(masteryLevel(state.mastery[enemyMasteryKey(enemy.id)] ?? 0));
    const key = quality === 'common' ? enemy.unique.itemId : `${enemy.unique.itemId}@${quality}`;
    addItem(state, key, 1, summary);
    summary.uniques.push(key);
    log(b, `${TheName(enemy)} drops ${itemView(key)?.name ?? 'something special'}!`);
  }

  // On the Fight page every kill is an action, so it can drop a Lucky Coin like any other (more in later regions).
  if (b.hooks.killRollsCoin) rollLuckyCoin(state, summary, 1, enemyTier(enemy));
  // Bosses pay one guaranteed Lucky Coin the first time they're beaten in each life (v0.24.0; once ever before).
  // Beating one also opens its hideout to thieves for the rest of this life.
  if (enemy.boss && !state.bossesBeaten.includes(enemy.id)) {
    state.bossesBeaten.push(enemy.id);
    summary.hideouts.push(enemy.id);
    if (!state.stats.bossCoinsClaimed.includes(enemy.id)) state.stats.bossCoinsClaimed.push(enemy.id);
    addItem(state, LUCKY_COIN_ID, 1, summary);
    state.stats.luckyCoinsFound++;
    summary.luckyCoins++;
    summary.bossCoins.push(enemy.id);
  }
}

/** An area's regular enemies that are unlocked for the Fight page: "Fight the whole area" picks from these (v0.26.0). */
export function areaFightPool(state: GameState, areaId: string): string[] {
  const area = exploreArea(areaId);
  return area ? area.enemyIds.filter((id) => ENEMIES[id] && isFound(state, enemyFindKey(id))) : [];
}

/** The tier of the region an enemy lives in (1 if it isn't in one). */
export function enemyTier(enemy: EnemyDef): number {
  return REGIONS.find((r) => r.id === REGION_OF_ENEMY[enemy.id])?.tier ?? 1;
}

/**
 * An elite's wins are its finds (v0.23.0): enough of them, and it can be fought on the Fight page. Beating each of a
 * region's elites 3 times opens the region's boss area.
 */
function countEliteWin(b: Battle, enemy: EnemyDef): void {
  const { state, summary } = b;
  const key = enemyFindKey(enemy.id);
  const before = state.found[key] ?? 0;
  state.found[key] = before + 1;
  const needed = findsNeededFor(state, key);
  if (needed !== null && before < needed && before + 1 >= needed) {
    summary.unlocks.push(key);
    log(b, `${TheName(enemy)} can now be fought on the Fight page.`);
    noteCharted(state);
  }
  const regionId = REGION_OF_ENEMY[enemy.id];
  if (regionId && before + 1 === ELITE_WINS_FOR_BOSS_AREA) {
    const open = regionElites(regionId).every((id) => (state.found[enemyFindKey(id)] ?? 0) >= ELITE_WINS_FOR_BOSS_AREA);
    if (open) summary.bossAreasOpened.push(regionId);
  }
}

/** Grasping Gloves: the share of damage dealt that heals right now (more the more HP is missing). */
function lifestealShare(b: Battle, hero: HeroStats): number {
  if (hero.lifesteal <= 0 && hero.lifestealPerMissing <= 0) return 0;
  const missing = Math.max(0, 1 - b.state.hero.hp / hero.maxHp);
  return hero.lifesteal + hero.lifestealPerMissing * Math.floor(missing * 10 + 1e-9);
}

/**
 * Attribute training comes from fight events (see the XP_PER_* constants):
 * damage dealt trains the attacker's attributes (the weapon's, or Intelligence for spells),
 * damage taken trains Constitution, dodges and critical hits train Dexterity, and healing
 * from spells trains Wisdom. Enemy mastery still grows with time.
 */
function trainDamageDealt(
  state: GameState,
  trains: TrainedAttributeId[],
  landed: number,
  crit: boolean,
  summary: Summary,
): void {
  const each = (landed * XP_PER_DAMAGE_DEALT) / trains.length;
  for (const id of trains) addAttributeXp(state, id, each, summary);
  if (crit) addAttributeXp(state, 'dex', landed * XP_PER_CRIT_DAMAGE, summary);
}

/** Small tolerance so floating-point leftovers never stall an action. */
const EPSILON = 1e-6;

/**
 * Starts casting a spell: pays its mana, trains its mastery (10 XP per mana it costs) and counts the cast.
 * A Sapphire Ring sometimes makes a cast free: no mana, and no cooldown when it goes off. The spell still
 * has to be ready and affordable to start with.
 */
function startCast(b: Battle, hero: HeroStats, spell: SpellDef): void {
  const { state, c, summary } = b;
  const free = hero.freeSpell > 0 && Math.random() < hero.freeSpell;
  if (free) log(b, `Your ring pays for ${spell.name}: no mana, no cooldown.`);
  else state.hero.mana = Math.max(0, state.hero.mana - spellMana(hero, spell));
  c.heroAction = { kind: 'spell', spellId: spell.id, durationMs: spell.castMs, progressMs: 0, ...(free ? { free } : {}) };
  addMasteryXp(state, spellMasteryKey(spell.id), spell.mana * SPELL_MASTERY_XP_PER_MANA, summary);
  summary.spellCasts[spell.id] = (summary.spellCasts[spell.id] ?? 0) + 1;
}

/** Restores HP, never past max. Healing that lands trains Wisdom. Returns the HP restored. */
function healHero(state: GameState, hero: HeroStats, amount: number, summary: Summary): number {
  const healed = Math.max(0, Math.min(amount, hero.maxHp - state.hero.hp));
  if (healed <= 0) return 0;
  state.hero.hp += healed;
  addAttributeXp(state, 'wis', healed * XP_PER_HEALING, summary);
  summary.healed += healed;
  return healed;
}

/** Time left on a spell's cooldown in the current fight or trip (0 when ready). */
export function cooldownLeft(state: GameState, spellId: string): number {
  return activeBattle(state)?.cooldowns[spellId] ?? 0;
}

/**
 * Mana needed before the attack spell casts. It keeps enough in reserve for one cast of the
 * support spell, so healing always gets the first claim on mana (unless max mana is too small
 * to hold both).
 */
export function attackSpellManaNeeded(state: GameState, hero: HeroStats, spell: SpellDef): number {
  const support = slottedSpell(state, 'support');
  const withReserve = spellMana(hero, spell) + (support ? spellMana(hero, support) : 0);
  return withReserve <= hero.maxMana ? withReserve : spellMana(hero, spell);
}

/** Whether the support spell is needed (HP below "heal below") and ready (off cooldown, enough mana). */
function supportReady(b: Battle, hero: HeroStats, spell: SpellDef): boolean {
  const { state, c } = b;
  if (state.hero.hp >= state.combatSettings.healBelow * hero.maxHp) return false;
  if ((c.cooldowns[spell.id] ?? 0) > EPSILON) return false;
  if (state.hero.mana + EPSILON < spellMana(hero, spell)) return false;
  if (spell.overMs && c.healOverTime) return false; // already healing over time
  return true;
}

/** Whether the attack spell is off cooldown and there's enough mana (with the support reserve). */
function attackReady(b: Battle, hero: HeroStats, spell: SpellDef): boolean {
  if ((b.c.cooldowns[spell.id] ?? 0) > EPSILON) return false;
  return b.state.hero.mana + EPSILON >= attackSpellManaNeeded(b.state, hero, spell);
}

/**
 * Starts the hero's next action on the free action bar, in this order:
 * 1. the support spell, if HP is below "heal below" and the spell is ready;
 * 2. the attack spell, if it's ready (keeping mana for one support cast);
 * 3. otherwise a weapon attack.
 * Between fights only the support spell can start; otherwise the bar stays idle.
 */
function startNextAction(b: Battle, hero: HeroStats, enemyPresent: boolean): void {
  const { state, c } = b;
  const support = slottedSpell(state, 'support');
  if (support && supportReady(b, hero, support)) {
    startCast(b, hero, support);
    return;
  }
  if (!enemyPresent) {
    c.heroAction = null;
    return;
  }
  const attack = slottedSpell(state, 'attack');
  if (attack && attackReady(b, hero, attack)) {
    startCast(b, hero, attack);
    return;
  }
  c.heroAction = { kind: 'weapon', durationMs: hero.intervalMs, progressMs: 0 };
}

/**
 * While the bar is idle between fights: how long until the support spell could start
 * (cooldown, mana, a heal-over-time still running), or Infinity if it isn't needed.
 */
function supportWaitMs(b: Battle, hero: HeroStats): number {
  const { state, c } = b;
  const spell = slottedSpell(state, 'support');
  if (!spell || spellMana(hero, spell) > hero.maxMana) return Infinity;
  if (state.hero.hp >= state.combatSettings.healBelow * hero.maxHp) return Infinity;
  const short = spellMana(hero, spell) - state.hero.mana;
  const manaWait = short > EPSILON ? (short / hero.manaRegen) * 1000 : 0;
  const hotWait = spell.overMs && c.healOverTime ? c.healOverTime.msLeft : 0;
  return Math.max(c.cooldowns[spell.id] ?? 0, manaWait, hotWait);
}

/** Time passes: mana and HP refill, cooldowns run down and any heal-over-time ticks. */
function passTime(b: Battle, hero: HeroStats, ms: number): void {
  const { state, c, summary } = b;
  state.hero.mana = Math.min(hero.maxMana, state.hero.mana + (hero.manaRegen * ms) / 1000);
  state.hero.hp = Math.min(hero.maxHp, state.hero.hp + (hero.maxHp * hero.hpRegen * ms) / 1000);
  for (const id of Object.keys(c.cooldowns)) {
    const left = c.cooldowns[id] - ms;
    if (left <= EPSILON) delete c.cooldowns[id];
    else c.cooldowns[id] = left;
  }
  const hot = c.healOverTime;
  if (hot) {
    const t = Math.min(ms, hot.msLeft);
    healHero(state, hero, hot.perMs * t, summary);
    hot.msLeft -= t;
    if (hot.msLeft <= EPSILON) c.healOverTime = null;
  }
}

/** A support spell goes off: heals at once, or starts healing over time. Returns how much it heals in all. */
function castHeal(b: Battle, hero: HeroStats, spell: SpellDef): number {
  const amount = spellHeal(b.state, hero, spell) * lowHpHealing(b.state, hero);
  if (spell.overMs) {
    b.c.healOverTime = { perMs: amount / spell.overMs, msLeft: spell.overMs };
    log(b, `You cast ${spell.name} (+${round1(amount)} HP over ${spell.overMs / 1000}s).`);
    pushFightFx(b.summary, { on: 'hero', kind: 'heal', amount: round1(amount) });
  } else {
    const healed = healHero(b.state, hero, amount, b.summary);
    log(b, `You cast ${spell.name} (+${round1(healed)} HP).`);
    if (healed > 0) pushFightFx(b.summary, { on: 'hero', kind: 'heal', amount: round1(healed) });
  }
  return amount;
}

/** " (weak to fire)" or " (resists fire)" for the fight log, or nothing. */
function typeNote(enemy: EnemyDef, type: DamageType | null): string {
  const m = typeMultiplier(enemy, type);
  if (m === 1 || !type) return '';
  return ` (${m > 1 ? 'weak to' : 'resists'} ${DAMAGE_TYPES[type].name.toLowerCase()})`;
}

/** The Stag: part of a healing spell hits the enemy as magic damage (Light). It never misses or crits, and trains Wisdom. */
function smite(b: Battle, hero: HeroStats, enemy: EnemyDef, healing: number): boolean {
  const dmg = Math.max(0.5, round1(healing * hero.stars.smite * (1 + enemyMasteryBonus(b.state, enemy.id)) * (1 - magicReduction(enemy.magicResist)) * typeMultiplier(enemy, 'light')));
  log(b, `The Stag's light burns ${theName(enemy)} for ${dmg}${typeNote(enemy, 'light')}.`);
  pushFightFx(b.summary, { on: 'enemy', kind: 'hit', amount: dmg });
  return hitEnemy(b, enemy, dmg, ['wis'], false);
}

/** Damage bonuses that depend on how the fight stands: the hero below half HP (Bear), the enemy above (Hawk) or below half (Fox). */
function situation(b: Battle, hero: HeroStats, enemy: EnemyDef): number {
  const { stars } = hero;
  const half = enemy.maxHp / 2;
  return (
    // The Trophy Hall (v0.26.0): its area's trophy, or the region's full set.
    (1 + trophyBonus(b.state, enemy)) *
    (b.state.hero.hp < hero.maxHp / 2 ? 1 + stars.lowHpDamage : 1) *
    (b.c.enemyHp > half ? 1 + stars.opener : b.c.enemyHp < half ? 1 + stars.finisher : 1)
  );
}

/** A hit lands: whether it's a critical hit. The Fox makes some of them certain. */
function rollCrit(b: Battle, hero: HeroStats): boolean {
  const { c } = b;
  const sure = (hero.stars.firstCrit > 0 && !c.struck) || (hero.stars.dodgeCrit > 0 && c.poised);
  c.struck = true;
  c.poised = false;
  return sure || Math.random() < hero.critChance;
}

/** Damage dealt to the enemy; returns true if it was defeated. Only damage it had left trains attributes. */
function hitEnemy(
  b: Battle,
  enemy: EnemyDef,
  dmg: number,
  trains: TrainedAttributeId[],
  crit: boolean,
): boolean {
  const { c } = b;
  trainDamageDealt(b.state, trains, Math.min(dmg, c.enemyHp), crit, b.summary);
  c.enemyHp -= dmg;
  if (c.enemyHp > 0) return false;
  c.enemyHp = 0;
  onKill(b, enemy);
  b.hooks.killed(enemy);
  return true;
}

/**
 * The hero's action finishes: a weapon attack or a spell going off. Weapon attacks and attack
 * spells both roll to hit (Dexterity vs the enemy's level). Returns true if the enemy was defeated.
 */
function finishHeroAction(b: Battle, hero: HeroStats, enemy: EnemyDef | null): boolean {
  const { state, c } = b;
  const act = c.heroAction;
  if (!act) return false;
  c.heroAction = null;

  if (act.kind === 'spell') {
    const spell = act.spellId ? SPELL_BY_ID[act.spellId] : undefined;
    if (!spell) return false;
    if (!act.free) c.cooldowns[spell.id] = spell.cooldownMs;
    if (spell.kind === 'support') {
      const healing = castHeal(b, hero, spell);
      return enemy !== null && hero.stars.smite > 0 && smite(b, hero, enemy, healing);
    }
    if (!enemy) return false; // no enemy to hit (attack spells only start with one there)
    if (Math.random() >= heroHitChance(hero.dex, enemy.level, hero.accuracy)) {
      log(b, `${TheName(enemy)} dodges your ${spell.name}.`);
      pushFightFx(b.summary, { on: 'enemy', kind: 'miss', amount: 0 });
      return false;
    }
    // Magic damage: the enemy's magic resistance applies instead of armor.
    let refunded = !!act.free;
    const strike = (again: boolean) => {
      const crit = rollCrit(b, hero);
      let dmg =
        spellDamage(state, hero, spell) *
        variance() *
        (1 + enemyMasteryBonus(state, enemy.id)) *
        (1 - magicReduction(enemy.magicResist)) *
        typeMultiplier(enemy, spell.element ?? null) *
        situation(b, hero, enemy);
      if (crit) dmg *= hero.critMultiplier;
      dmg = Math.max(0.5, round1(dmg));
      // The Owl gives the mana of a critical cast back (once).
      const refund = crit && hero.stars.critRefund > 0 && !refunded;
      if (refund) {
        refunded = true;
        state.hero.mana = Math.min(hero.maxMana, state.hero.mana + spellMana(hero, spell));
      }
      const stolen = Math.min(lifestealShare(b, hero) * Math.min(dmg, c.enemyHp), hero.maxHp - state.hero.hp);
      if (stolen > 0) state.hero.hp += stolen;
      log(b, `${crit ? 'Critical! ' : ''}Your ${spell.name} hits ${theName(enemy)} ${again ? 'again ' : ''}for ${dmg}${typeNote(enemy, spell.element ?? null)}${refund ? ', and its mana comes back' : ''}${stolen >= 0.05 ? ` (+${round1(stolen)} HP)` : ''}.`);
      pushFightFx(b.summary, { on: 'enemy', kind: crit ? 'crit' : 'hit', amount: dmg });
      return hitEnemy(b, enemy, dmg, ['int'], crit);
    };
    if (strike(false)) return true;
    return hero.stars.echo > 0 && Math.random() < hero.stars.echo && strike(true);
  }

  if (!enemy) return false;
  const main: Strike = { damage: hero.damage, magic: hero.magicWeapon, trains: hero.trains, hand: 'main', leech: hero.leech, type: hero.weaponType, element: hero.element };
  // The Bear: every 5th weapon attack's main hit is a strong one.
  c.attacks = ((c.attacks || 0) + 1) % STRONG_ATTACK_EVERY;
  const strong = hero.stars.fifthAttack > 0 && c.attacks === 0;
  // The Captain's Sabre: now and then a riposte, 150% damage, and the enemy has to start its attack over.
  const riposte = hero.riposte > 0 && Math.random() < hero.riposte;
  let first = strong ? { ...main, damage: main.damage * (1 + hero.stars.fifthAttack), strong } : main;
  if (riposte) first = { ...first, damage: first.damage * RIPOSTE_MULTIPLIER, riposte: true };
  if (weaponStrike(b, hero, enemy, first)) return true;
  if (riposte) c.enemyTimerMs = Math.min(c.enemyTimerMs, 0);
  // An off-hand dagger strikes right after, with its own roll to hit (it trains Dexterity, as daggers do).
  if (
    hero.offhandDamage > 0 &&
    weaponStrike(b, hero, enemy, { damage: hero.offhandDamage, magic: false, trains: ['dex'], hand: 'off', leech: hero.offhandLeech, type: hero.offhandType, element: hero.offhandElement })
  ) {
    return true;
  }
  // A Garnet Ring sometimes adds one more main-hand attack at once (never a chain of them).
  if (hero.extraAttack > 0 && Math.random() < hero.extraAttack) {
    return weaponStrike(b, hero, enemy, { ...main, hand: 'extra' });
  }
  return false;
}

interface Strike {
  damage: number;
  magic: boolean;
  trains: TrainedAttributeId[];
  /** The main hand, an off-hand dagger, or a Garnet Ring's extra main-hand attack. */
  hand: 'main' | 'off' | 'extra';
  /** Share of the damage dealt that heals the hero (Leeching). */
  leech: number;
  /** The Bear's strong attack (its damage is already in `damage`). */
  strong?: boolean;
  /** The Captain's Sabre's riposte (its damage is already in `damage`). */
  riposte?: boolean;
  /** Its damage type (v0.22.0), against the enemy's weaknesses and resistances. */
  type: DamageType | null;
  /** An elemental enchantment (v0.26.0): this share of the strike's damage again, as magic of the element. */
  element?: { type: DamageType; share: number } | null;
}

/** One weapon strike, from either hand. Returns true if the enemy was defeated. */
function weaponStrike(b: Battle, hero: HeroStats, enemy: EnemyDef, strike: Strike): boolean {
  const { state, c } = b;
  if (Math.random() >= heroHitChance(hero.dex, enemy.level, hero.accuracy)) {
    const miss = { main: 'You miss', off: 'Your off-hand dagger misses', extra: 'Your extra attack misses' }[strike.hand];
    log(b, `${miss} ${theName(enemy)}.`);
    pushFightFx(b.summary, { on: 'enemy', kind: 'miss', amount: 0 });
    return false;
  }
  const crit = rollCrit(b, hero);
  const through = 1 - hero.stars.pierce;
  const reduction = strike.magic ? magicReduction(enemy.magicResist * through) : armorReduction(enemy.armor * through);
  let dmg = strike.damage * variance() * (1 + enemyMasteryBonus(state, enemy.id)) * (1 - reduction) * typeMultiplier(enemy, strike.type) * situation(b, hero, enemy);
  // An elemental enchantment adds its share of the strike as magic damage of its element: magic resistance cuts it,
  // and the enemy's weakness or resistance to the element applies (v0.26.0).
  let elemental = 0;
  if (strike.element) {
    elemental = strike.damage * strike.element.share * variance() * (1 + enemyMasteryBonus(state, enemy.id)) * (1 - magicReduction(enemy.magicResist * through)) * typeMultiplier(enemy, strike.element.type) * situation(b, hero, enemy);
  }
  if (crit) {
    dmg *= hero.critMultiplier;
    elemental *= hero.critMultiplier;
  }
  elemental = round1(elemental);
  dmg = Math.max(0.5, round1(dmg + elemental));
  // Leeching (and Grasping Gloves) heal from the damage the enemy had left to take. It isn't a spell, so it doesn't train Wisdom.
  const leeched = Math.min((strike.leech + lifestealShare(b, hero)) * Math.min(dmg, c.enemyHp), hero.maxHp - state.hero.hp);
  if (leeched > 0) state.hero.hp += leeched;
  const drained = leeched >= 0.05 ? ` (+${round1(leeched)} HP)` : '';
  const note = typeNote(enemy, strike.type) + (elemental > 0 ? ` (${elemental} of it ${DAMAGE_TYPES[strike.element!.type].name}${typeNote(enemy, strike.element!.type)})` : '');
  if (strike.hand === 'main' && strike.riposte) log(b, `${crit ? 'Critical riposte!' : 'Riposte!'} You hit ${enemy.name} for ${dmg}${note}${drained}, and it has to start its attack over.`);
  else if (strike.hand === 'main') log(b, `${crit ? 'Critical hit!' : 'You hit'} ${enemy.name} ${strike.strong ? 'with all your strength ' : ''}for ${dmg}${note}${drained}.`);
  else log(b, `${crit ? 'Critical! ' : ''}Your ${strike.hand === 'off' ? 'off-hand dagger' : 'extra attack'} hits ${theName(enemy)} for ${dmg}${note}${drained}.`);
  pushFightFx(b.summary, { on: 'enemy', kind: crit ? 'crit' : 'hit', amount: dmg });
  // A coated weapon poisons the enemy: a new hit restarts the poison (it doesn't stack). Only the main
  // hand is coated, so an off-hand dagger doesn't use the coating up twice as fast.
  const poison = strike.hand === 'off' ? null : usePoisonHit(state, b.summary, (line) => log(b, line));
  if (poison) c.poison = { perMs: poison.dps / 1000, msLeft: poison.durationMs };
  return hitEnemy(b, enemy, dmg, strike.trains, crit);
}

/** The enemy attacks. Physical hits are reduced by armor, magic hits by magic resistance; both can be dodged. */
function enemyAttack(b: Battle, hero: HeroStats, enemy: EnemyDef): void {
  const { state, summary } = b;
  const raw = enemy.damage * variance();
  const magic = enemy.attackType === 'magic';
  if (Math.random() >= landChance(enemyHitChance(enemy.level, hero.dex), hero)) {
    addAttributeXp(state, 'dex', raw * XP_PER_DAMAGE_DODGED, summary);
    log(b, magic ? `You dodge ${theName(enemy)}'s spell.` : `You dodge ${theName(enemy)}'s attack.`);
    pushFightFx(summary, { on: 'hero', kind: 'dodge', amount: 0 });
    b.c.poised = true;
    burnAttacker(b, hero, enemy, 0);
    return;
  }
  // A shield can block a physical hit (v0.15.0). Since v0.22.0 a blocked hit does no damage at all.
  const blocked = !magic && hero.blockChance > 0 && Math.random() < hero.blockChance;
  // The Tortoise sometimes shrugs off half of a hit, whatever it was.
  const shrugged = hero.stars.softHit > 0 && Math.random() < hero.stars.softHit;
  // A Potion of Warding cuts the damage that gets through (Milestone 9).
  const dmg = blocked ? 0 : Math.max(
    0.5,
    round1(raw * (1 - (magic ? hero.magicReduction : hero.damageReduction)) * (1 - wardBonus(state)) * (1 - hero.protection) * (1 - enemyMasteryGuard(state, enemy.id)) * (1 - trophyBonus(state, enemy)) * (blocked ? BLOCKED_DAMAGE_SHARE : 1) * (shrugged ? 0.5 : 1)),
  );
  state.hero.hp -= dmg;
  addAttributeXp(state, 'con', raw * XP_PER_DAMAGE_TAKEN, summary);
  if (blocked) log(b, `You block ${theName(enemy)}'s attack.`);
  else if (shrugged) log(b, `You shrug off half of ${theName(enemy)}'s ${magic ? 'spell' : 'attack'} and take ${dmg}.`);
  else log(b, magic ? `${TheName(enemy)}'s spell hits you for ${dmg}.` : `${enemy.name} hits you for ${dmg}.`);
  pushFightFx(summary, { on: 'hero', kind: blocked || shrugged ? 'block' : 'hit', amount: dmg });
  if (state.hero.hp <= 0) {
    state.hero.hp = 0;
    b.c.poison = null;
    endFight(state);
    b.hooks.stop(`Your hero was defeated by ${theName(enemy)} and retreated to camp. Nothing was lost.`);
    return;
  }
  // The Tortoise's second wind, once a fight. It isn't a spell, so it doesn't train Wisdom.
  if (hero.stars.secondWind > 0 && !b.c.rallied && state.hero.hp < hero.maxHp * SECOND_WIND_BELOW) {
    b.c.rallied = true;
    const heal = hero.maxHp * hero.stars.secondWind;
    state.hero.hp = Math.min(hero.maxHp, state.hero.hp + heal);
    log(b, `You get your second wind (+${round1(heal)} HP).`);
    pushFightFx(summary, { on: 'hero', kind: 'heal', amount: round1(heal) });
  }
  // Food is instant and doesn't use the action bar.
  autoEat(state, hero, summary, b.lines);
  burnAttacker(b, hero, enemy, dmg);
}

/**
 * The Cinder Crown (v0.23.0): an enemy that attacks up close (not with magic, not from a distance) is burned for a
 * share of the damage the hero took, at least a little, even when the attack missed. It's fire, so weaknesses
 * and resistances count. Returns true if the burn finished the enemy.
 */
function burnAttacker(b: Battle, hero: HeroStats, enemy: EnemyDef, taken: number): boolean {
  if (hero.burn <= 0 || enemy.attackType === 'magic' || enemy.ranged || b.c.enemyHp <= 0) return false;
  const dmg = Math.max(0.5, round1(Math.max(hero.burnMin, hero.burn * taken) * typeMultiplier(enemy, 'fire')));
  log(b, `Your crown burns ${theName(enemy)} for ${dmg}${typeNote(enemy, 'fire')}.`);
  pushFightFx(b.summary, { on: 'enemy', kind: 'hit', amount: dmg });
  return hitEnemy(b, enemy, dmg, [], false);
}

/**
 * Simulates `ms` of a fight. The hero has one action bar: each action (a weapon attack or a
 * spell cast) runs to the end before the next one is picked. Between fights (`respawnMs` > 0)
 * only the support spell can start. Steps from one event to the next, so a few milliseconds
 * (live play) and 12 hours (offline) work the same way.
 */
/** Runs the fight for up to `ms`. Returns the time left unused if it stopped early (a fall, or the end of the trip). */
export function runBattle(b: Battle, ms: number): number {
  const { state, c, hooks } = b;
  let remaining = ms;
  let guard = 0;
  while (hooks.active() && remaining > 0 && guard++ < 5_000_000) {
    const fighting = c.respawnMs <= 0;
    const enemy = c.enemyId ? (ENEMIES[c.enemyId] ?? null) : null;
    if (fighting && !enemy) {
      hooks.stop('The fight ended.');
      return remaining;
    }
    const hero = heroStats(state);

    if (!c.heroAction) startNextAction(b, hero, fighting);
    const act = c.heroAction;

    // Step to the next event: the hero's action ending, the enemy's attack, or the timer between fights.
    let step = remaining;
    if (act) step = Math.min(step, Math.max(0, act.durationMs - act.progressMs));
    if (fighting && enemy) {
      step = Math.min(step, Math.max(0, enemy.attackMs - c.enemyTimerMs));
    } else {
      step = Math.min(step, c.respawnMs);
      if (!act) {
        const wait = supportWaitMs(b, hero);
        if (wait > EPSILON) step = Math.min(step, wait);
      }
    }

    if (act) act.progressMs += step;
    if (fighting) c.enemyTimerMs += step;
    else c.respawnMs -= step;
    remaining -= step;
    if (step > 0) {
      passTime(b, hero, step);
      hooks.timePassed?.(step);
      tickBuffs(state, step);
      // Poison on the enemy works through the fight (and can finish it).
      if (fighting && enemy && c.poison && poisonTick(b, enemy, step)) continue;
    }

    // The timer between fights runs out: the next enemy arrives, or (exploring) the next encounter.
    if (!fighting && c.respawnMs <= EPSILON) {
      c.respawnMs = 0;
      hooks.timerDone();
      if (!hooks.active()) return remaining;
    }

    // Your action finishes (before the enemy's attack, if both land together).
    if (act && act.progressMs + EPSILON >= act.durationMs) {
      const target = c.respawnMs <= 0 && c.enemyId ? (ENEMIES[c.enemyId] ?? null) : null;
      if (finishHeroAction(b, hero, target)) continue;
    }

    // The enemy attacks.
    if (fighting && enemy && c.enemyTimerMs >= enemy.attackMs) {
      c.enemyTimerMs = 0;
      enemyAttack(b, hero, enemy);
    }
  }
  return hooks.active() ? 0 : remaining;
}

/** Poison on the enemy for `ms`. It ignores armor and magic resistance. Returns true if it finished the enemy. */
function poisonTick(b: Battle, enemy: EnemyDef, ms: number): boolean {
  const { c } = b;
  const p = c.poison;
  if (!p) return false;
  const dmg = p.perMs * Math.min(ms, p.msLeft);
  p.msLeft -= ms;
  if (p.msLeft <= EPSILON) c.poison = null;
  if (dmg <= 0) return false;
  c.enemyHp -= dmg;
  if (c.enemyHp > EPSILON) return false;
  c.enemyHp = 0;
  log(b, `${TheName(enemy)} succumbs to the poison.`);
  onKill(b, enemy);
  b.hooks.killed(enemy);
  return true;
}

/** Simulates `ms` of the Fight page's fight: the same enemy, again and again. */
export function advanceCombat(state: GameState, ms: number, summary: Summary): void {
  const c = state.combat;
  if (!c) return;
  runBattle(
    {
      state,
      c,
      summary,
      lines: summary.combatLog,
      hooks: {
        timerDone() {
          // Fighting the whole area (v0.26.0): the next foe is any of its unlocked regular enemies.
          if (c.areaId) {
            const pool = areaFightPool(state, c.areaId);
            if (pool.length) c.enemyId = pool[Math.floor(Math.random() * pool.length)];
          }
          const enemy = ENEMIES[c.enemyId];
          if (!enemy) return;
          c.enemyHp = enemy.maxHp;
          c.enemyTimerMs = openingTimerMs(state);
          freshFoe(c);
          beginFight(state, summary, (line) => pushLine(summary.combatLog, line));
        },
        killed() {
          c.respawnMs = RESPAWN_MS;
        },
        stop(message) {
          state.combat = null;
          summary.stopped = message;
        },
        active: () => state.combat === c,
        killRollsCoin: true,
      },
    },
    ms,
  );
}
