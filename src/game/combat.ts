// Combat: hero stats from attributes + gear, and the fight simulation.
// The simulation steps from one event to the next (attacks, spell casts, mana arriving),
// so it handles a few milliseconds (live play) or 12 hours (offline) the same way.

import { luckyCoinChance, rollRareFind } from './actions';
import { attributeLevel, luck } from './attributes';
import type { TrainedAttributeId } from './data/attributes';
import {
  AREAS,
  armorReduction,
  BOSS_UNLOCK_KILLS,
  CRIT_BASE_MULTIPLIER,
  CRIT_CHANCE_CAP,
  CRIT_CHANCE_PER_LUCK,
  CRIT_MULTIPLIER_PER_STR,
  DAMAGE_PER_ATTRIBUTE_LEVEL,
  DAMAGE_VARIANCE,
  ENEMIES,
  ENEMY_MASTERY_DAMAGE_PER_LEVEL,
  ENEMY_MASTERY_XP_PER_SECOND,
  enemyHitChance,
  heroHitChance,
  HEAL_PER_WIS,
  HP_BASE,
  HP_PER_CON,
  magicReduction,
  MAGIC_RESIST_PER_WIS,
  MANA_BASE,
  MANA_PER_INT,
  MANA_REGEN_BASE,
  MANA_REGEN_PER_WIS,
  RESPAWN_MS,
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
  type EnemyDef,
} from './data/combat';
import { GATHERING } from './data/gathering';
import { LUCKY_COIN_ID } from './data/items';
import { SPELL_BY_ID, spellMasteryKey, type SpellDef, type SpellKind } from './data/spells';
import { foodHealBonus, gearStats, itemView } from './itemInfo';
import { masteryKey, masteryLevel } from './mastery';
import { addAttributeXp, addItem, addMasteryXp, removeItem } from './rewards';
import { GEAR_SLOTS, type GameState } from './state';
import type { Summary } from './summary';

const level = (state: GameState, id: TrainedAttributeId) => attributeLevel(state.attributes[id].xp);

export function maxHp(state: GameState): number {
  return HP_BASE + HP_PER_CON * level(state, 'con');
}

export function maxMana(state: GameState): number {
  return MANA_BASE + MANA_PER_INT * level(state, 'int');
}

/** Mana refilled per second, in and out of combat. */
export function manaRegen(state: GameState): number {
  return MANA_REGEN_BASE + MANA_REGEN_PER_WIS * level(state, 'wis');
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
  /** Attributes the weapon's damage trains (XP split evenly between them). */
  trains: TrainedAttributeId[];
  weaponName: string;
  /** Weapon hits deal magic damage (wands, staves): magic resistance applies instead of armor. */
  magicWeapon: boolean;
  maxMana: number;
  /** Mana per second. */
  manaRegen: number;
  /** Attack spell damage multiplier from Intelligence and a magic weapon (before spell mastery). */
  spellPower: number;
  /** Support spell healing multiplier from Wisdom (before spell mastery). */
  healPower: number;
}

export function heroStats(state: GameState): HeroStats {
  const weaponKey = state.equipment.weapon;
  const weapon = weaponKey ? gearStats(weaponKey) : null;
  const gear = weaponKey ? itemView(weaponKey)?.def.gear : undefined;
  const scaleAttrs: TrainedAttributeId[] = gear?.scaleAttrs?.length ? gear.scaleAttrs : ['str'];
  const scaleLevel = scaleAttrs.reduce((sum, id) => sum + level(state, id), 0) / scaleAttrs.length;
  const dex = level(state, 'dex');

  let armor = 0;
  for (const slot of GEAR_SLOTS) {
    const key = state.equipment[slot];
    if (key) armor += gearStats(key)?.armor ?? 0;
  }

  const magicResist = MAGIC_RESIST_PER_WIS * level(state, 'wis');

  return {
    maxHp: maxHp(state),
    damage: (weapon?.damage ?? UNARMED.damage) * (1 + DAMAGE_PER_ATTRIBUTE_LEVEL * scaleLevel),
    intervalMs: (weapon?.speedMs ?? UNARMED.speedMs) * (1 - SPEED_PER_DEX * dex),
    armor,
    damageReduction: armorReduction(armor),
    magicResist,
    magicReduction: magicReduction(magicResist),
    critChance: Math.min(CRIT_CHANCE_CAP, CRIT_CHANCE_PER_LUCK * luck(state)),
    critMultiplier: CRIT_BASE_MULTIPLIER + CRIT_MULTIPLIER_PER_STR * level(state, 'str'),
    dex,
    trains: scaleAttrs,
    weaponName: weaponKey ? (itemView(weaponKey)?.name ?? 'Weapon') : 'Bare hands',
    magicWeapon: !!weapon?.magic,
    maxMana: maxMana(state),
    manaRegen: manaRegen(state),
    spellPower: (1 + SPELL_DAMAGE_PER_INT * level(state, 'int')) * (1 + (weapon?.spellBonus ?? 0)),
    healPower: 1 + HEAL_PER_WIS * level(state, 'wis'),
  };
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

/** Spell mastery: +0.1% damage or healing per level. */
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

/** +0.1% damage against an enemy per mastery level with it. */
export function enemyMasteryBonus(state: GameState, enemyId: string): number {
  return masteryLevel(state.mastery[enemyMasteryKey(enemyId)] ?? 0) * ENEMY_MASTERY_DAMAGE_PER_LEVEL;
}

export function areaKills(state: GameState, areaId: string): number {
  const area = AREAS.find((a) => a.id === areaId);
  return area ? area.enemyIds.reduce((sum, id) => sum + (state.stats.kills[id] ?? 0), 0) : 0;
}

export function bossUnlocked(state: GameState, bossId: string): boolean {
  const boss = ENEMIES[bossId];
  return !!boss && areaKills(state, boss.areaId) >= BOSS_UNLOCK_KILLS;
}

/** How much one piece of a food heals right now (base + Cooking mastery bonus). */
export function foodHeal(state: GameState, key: string): number {
  const def = itemView(key)?.def;
  if (!def?.food) return 0;
  return def.food.heals * (1 + foodHealBonus(state, def));
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const variance = () => DAMAGE_VARIANCE[0] + Math.random() * (DAMAGE_VARIANCE[1] - DAMAGE_VARIANCE[0]);
const LOG_LINES = 8;

function log(summary: Summary, line: string): void {
  summary.combatLog.push(line);
  if (summary.combatLog.length > LOG_LINES) summary.combatLog.shift();
}

function autoEat(state: GameState, hero: HeroStats, summary: Summary): void {
  const key = state.combatSettings.foodKey;
  const threshold = state.combatSettings.eatBelow * hero.maxHp;
  while (state.hero.hp < threshold) {
    if (!key || (state.inventory[key] ?? 0) < 1) {
      if (!summary.outOfFood) log(summary, 'You are out of food!');
      summary.outOfFood = true;
      return;
    }
    const heal = foodHeal(state, key);
    if (heal <= 0) return;
    removeItem(state, key, 1, summary);
    state.hero.hp = Math.min(hero.maxHp, state.hero.hp + heal);
    log(summary, `You eat ${itemView(key)?.name ?? 'food'} (+${round1(heal)} HP).`);
  }
}

function onKill(state: GameState, enemy: EnemyDef, summary: Summary): void {
  summary.actions++;
  state.stats.actionsCompleted++;
  state.stats.kills[enemy.id] = (state.stats.kills[enemy.id] ?? 0) + 1;
  summary.kills[enemy.id] = (summary.kills[enemy.id] ?? 0) + 1;
  log(summary, `You defeated the ${enemy.name}!`);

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
    } else {
      addItem(state, d.itemId, qty, summary);
    }
  }

  // Every kill is an action, so it can drop a Lucky Coin like any other.
  if (Math.random() < luckyCoinChance(state)) {
    addItem(state, LUCKY_COIN_ID, 1, summary);
    state.stats.luckyCoinsFound++;
    summary.luckyCoins++;
  }
  // Bosses pay one guaranteed Lucky Coin the first time ever.
  if (enemy.boss && !state.stats.bossCoinsClaimed.includes(enemy.id)) {
    state.stats.bossCoinsClaimed.push(enemy.id);
    addItem(state, LUCKY_COIN_ID, 1, summary);
    state.stats.luckyCoinsFound++;
    summary.luckyCoins++;
    summary.bossCoins.push(enemy.id);
  }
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

/** Pays for a spell when its cast starts: mana, mastery (2 XP per mana spent) and the cast count. */
function payForSpell(state: GameState, spell: SpellDef, summary: Summary): void {
  state.hero.mana = Math.max(0, state.hero.mana - spell.mana);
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

/** Time left on a spell's cooldown in the current fight (0 when ready). */
export function cooldownLeft(state: GameState, spellId: string): number {
  return state.combat?.cooldowns[spellId] ?? 0;
}

/**
 * Mana needed before the attack spell casts. It keeps enough in reserve for one cast of the
 * support spell, so healing always gets the first claim on mana (unless max mana is too small
 * to hold both).
 */
export function attackSpellManaNeeded(state: GameState, hero: HeroStats, spell: SpellDef): number {
  const support = slottedSpell(state, 'support');
  const withReserve = spell.mana + (support?.mana ?? 0);
  return withReserve <= hero.maxMana ? withReserve : spell.mana;
}

/** Whether the support spell is needed (HP below "heal below") and ready (off cooldown, enough mana). */
function supportReady(state: GameState, hero: HeroStats, spell: SpellDef): boolean {
  const c = state.combat;
  if (!c) return false;
  if (state.hero.hp >= state.combatSettings.healBelow * hero.maxHp) return false;
  if ((c.cooldowns[spell.id] ?? 0) > EPSILON) return false;
  if (state.hero.mana + EPSILON < spell.mana) return false;
  if (spell.overMs && c.healOverTime) return false; // already healing over time
  return true;
}

/** Whether the attack spell is off cooldown and there's enough mana (with the support reserve). */
function attackReady(state: GameState, hero: HeroStats, spell: SpellDef): boolean {
  const c = state.combat;
  if (!c) return false;
  if ((c.cooldowns[spell.id] ?? 0) > EPSILON) return false;
  return state.hero.mana + EPSILON >= attackSpellManaNeeded(state, hero, spell);
}

/**
 * Starts the hero's next action on the free action bar, in this order:
 * 1. the support spell, if HP is below "heal below" and the spell is ready;
 * 2. the attack spell, if it's ready (keeping mana for one support cast);
 * 3. otherwise a weapon attack.
 * Between enemies only the support spell can start; otherwise the bar stays idle.
 */
function startNextAction(state: GameState, hero: HeroStats, enemyPresent: boolean, summary: Summary): void {
  const c = state.combat;
  if (!c) return;
  const support = slottedSpell(state, 'support');
  if (support && supportReady(state, hero, support)) {
    payForSpell(state, support, summary);
    c.heroAction = { kind: 'spell', spellId: support.id, durationMs: support.castMs, progressMs: 0 };
    return;
  }
  if (!enemyPresent) {
    c.heroAction = null;
    return;
  }
  const attack = slottedSpell(state, 'attack');
  if (attack && attackReady(state, hero, attack)) {
    payForSpell(state, attack, summary);
    c.heroAction = { kind: 'spell', spellId: attack.id, durationMs: attack.castMs, progressMs: 0 };
    return;
  }
  c.heroAction = { kind: 'weapon', durationMs: hero.intervalMs, progressMs: 0 };
}

/**
 * While the bar is idle between enemies: how long until the support spell could start
 * (cooldown, mana, a heal-over-time still running), or Infinity if it isn't needed.
 */
function supportWaitMs(state: GameState, hero: HeroStats): number {
  const c = state.combat;
  const spell = slottedSpell(state, 'support');
  if (!c || !spell || spell.mana > hero.maxMana) return Infinity;
  if (state.hero.hp >= state.combatSettings.healBelow * hero.maxHp) return Infinity;
  const short = spell.mana - state.hero.mana;
  const manaWait = short > EPSILON ? (short / hero.manaRegen) * 1000 : 0;
  const hotWait = spell.overMs && c.healOverTime ? c.healOverTime.msLeft : 0;
  return Math.max(c.cooldowns[spell.id] ?? 0, manaWait, hotWait);
}

/** Time passes: mana refills, cooldowns run down and any heal-over-time ticks. */
function passTime(state: GameState, hero: HeroStats, ms: number, summary: Summary): void {
  state.hero.mana = Math.min(hero.maxMana, state.hero.mana + (hero.manaRegen * ms) / 1000);
  const c = state.combat;
  if (!c) return;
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

/** A support spell goes off: heals at once, or starts healing over time. */
function castHeal(state: GameState, hero: HeroStats, spell: SpellDef, summary: Summary): void {
  const c = state.combat;
  if (!c) return;
  const amount = spellHeal(state, hero, spell);
  if (spell.overMs) {
    c.healOverTime = { perMs: amount / spell.overMs, msLeft: spell.overMs };
    log(summary, `You cast ${spell.name} (+${round1(amount)} HP over ${spell.overMs / 1000}s).`);
  } else {
    const healed = healHero(state, hero, amount, summary);
    log(summary, `You cast ${spell.name} (+${round1(healed)} HP).`);
  }
}

/** Damage dealt to the enemy; returns true if it was defeated. Only damage it had left trains attributes. */
function hitEnemy(
  state: GameState,
  enemy: EnemyDef,
  dmg: number,
  trains: TrainedAttributeId[],
  crit: boolean,
  summary: Summary,
): boolean {
  const c = state.combat;
  if (!c) return false;
  trainDamageDealt(state, trains, Math.min(dmg, c.enemyHp), crit, summary);
  c.enemyHp -= dmg;
  if (c.enemyHp > 0) return false;
  c.enemyHp = 0;
  c.respawnMs = RESPAWN_MS;
  onKill(state, enemy, summary);
  return true;
}

/**
 * The hero's action finishes: a weapon attack or a spell going off. Weapon attacks and attack
 * spells both roll to hit (Dexterity vs the enemy's level). Returns true if the enemy was defeated.
 */
function finishHeroAction(state: GameState, hero: HeroStats, enemy: EnemyDef, summary: Summary): boolean {
  const c = state.combat;
  const act = c?.heroAction;
  if (!c || !act) return false;
  c.heroAction = null;

  if (act.kind === 'spell') {
    const spell = act.spellId ? SPELL_BY_ID[act.spellId] : undefined;
    if (!spell) return false;
    c.cooldowns[spell.id] = spell.cooldownMs;
    if (spell.kind === 'support') {
      castHeal(state, hero, spell, summary);
      return false;
    }
    if (c.respawnMs > 0) return false; // no enemy to hit (attack spells only start with one there)
    if (Math.random() >= heroHitChance(hero.dex, enemy.level)) {
      log(summary, `The ${enemy.name} dodges your ${spell.name}.`);
      return false;
    }
    // Magic damage: the enemy's magic resistance applies instead of armor.
    const crit = Math.random() < hero.critChance;
    let dmg =
      spellDamage(state, hero, spell) *
      variance() *
      (1 + enemyMasteryBonus(state, enemy.id)) *
      (1 - magicReduction(enemy.magicResist));
    if (crit) dmg *= hero.critMultiplier;
    dmg = Math.max(0.5, round1(dmg));
    log(summary, `${crit ? 'Critical! ' : ''}Your ${spell.name} hits the ${enemy.name} for ${dmg}.`);
    return hitEnemy(state, enemy, dmg, ['int'], crit, summary);
  }

  if (Math.random() >= heroHitChance(hero.dex, enemy.level)) {
    log(summary, `You miss the ${enemy.name}.`);
    return false;
  }
  const crit = Math.random() < hero.critChance;
  const reduction = hero.magicWeapon ? magicReduction(enemy.magicResist) : armorReduction(enemy.armor);
  let dmg = hero.damage * variance() * (1 + enemyMasteryBonus(state, enemy.id)) * (1 - reduction);
  if (crit) dmg *= hero.critMultiplier;
  dmg = Math.max(0.5, round1(dmg));
  log(summary, `${crit ? 'Critical hit!' : 'You hit'} ${enemy.name} for ${dmg}.`);
  return hitEnemy(state, enemy, dmg, hero.trains, crit, summary);
}

/** The enemy attacks. Physical hits are reduced by armor, magic hits by magic resistance; both can be dodged. */
function enemyAttack(state: GameState, hero: HeroStats, enemy: EnemyDef, summary: Summary): void {
  const raw = enemy.damage * variance();
  const magic = enemy.attackType === 'magic';
  if (Math.random() >= enemyHitChance(enemy.level, hero.dex)) {
    addAttributeXp(state, 'dex', raw * XP_PER_DAMAGE_DODGED, summary);
    log(summary, magic ? `You dodge the ${enemy.name}'s spell.` : `You dodge the ${enemy.name}'s attack.`);
    return;
  }
  const dmg = Math.max(0.5, round1(raw * (1 - (magic ? hero.magicReduction : hero.damageReduction))));
  state.hero.hp -= dmg;
  addAttributeXp(state, 'con', raw * XP_PER_DAMAGE_TAKEN, summary);
  log(summary, magic ? `The ${enemy.name}'s spell hits you for ${dmg}.` : `${enemy.name} hits you for ${dmg}.`);
  if (state.hero.hp <= 0) {
    state.hero.hp = 0;
    state.combat = null;
    summary.stopped = `Your hero was defeated by the ${enemy.name} and retreated to camp. Nothing was lost.`;
    return;
  }
  // Food is instant and doesn't use the action bar.
  autoEat(state, hero, summary);
}

/**
 * Simulates `ms` of the current fight. The hero has one action bar: each action (a weapon attack
 * or a spell cast) runs to the end before the next one is picked. Ends the fight (retreat) if the
 * hero falls.
 */
export function advanceCombat(state: GameState, ms: number, summary: Summary): void {
  let remaining = ms;
  let guard = 0;
  while (state.combat && remaining > 0 && guard++ < 5_000_000) {
    const c = state.combat;
    const enemy = ENEMIES[c.enemyId];
    if (!enemy) {
      state.combat = null;
      summary.stopped = 'The fight ended.';
      return;
    }
    const hero = heroStats(state);
    const fighting = c.respawnMs <= 0;

    if (!c.heroAction) startNextAction(state, hero, fighting, summary);
    const act = c.heroAction;

    // Step to the next event: the hero's action ending, the enemy's attack, or the next enemy arriving.
    let step = remaining;
    if (act) step = Math.min(step, Math.max(0, act.durationMs - act.progressMs));
    if (fighting) {
      step = Math.min(step, Math.max(0, enemy.attackMs - c.enemyTimerMs));
    } else {
      step = Math.min(step, c.respawnMs);
      if (!act) {
        const wait = supportWaitMs(state, hero);
        if (wait > EPSILON) step = Math.min(step, wait);
      }
    }

    if (act) act.progressMs += step;
    if (fighting) c.enemyTimerMs += step;
    else c.respawnMs -= step;
    remaining -= step;
    if (step > 0) {
      if (fighting) addMasteryXp(state, enemyMasteryKey(enemy.id), (step / 1000) * ENEMY_MASTERY_XP_PER_SECOND, summary);
      passTime(state, hero, step, summary);
    }

    // The next enemy arrives.
    if (!fighting && c.respawnMs <= EPSILON) {
      c.respawnMs = 0;
      c.enemyHp = enemy.maxHp;
      c.enemyTimerMs = 0;
    }

    // Your action finishes (before the enemy's attack, if both land together).
    if (act && act.progressMs + EPSILON >= act.durationMs) {
      if (finishHeroAction(state, hero, enemy, summary)) continue;
    }

    // The enemy attacks.
    if (fighting && c.enemyTimerMs >= enemy.attackMs) {
      c.enemyTimerMs = 0;
      enemyAttack(state, hero, enemy, summary);
    }
  }
}
