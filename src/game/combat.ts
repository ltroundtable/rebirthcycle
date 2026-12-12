// Combat: hero stats from attributes + gear, and the fight simulation.
// The simulation steps from one attack to the next, so it handles a few milliseconds
// (live play) or 12 hours (offline) the same way.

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
  HP_BASE,
  HP_PER_CON,
  RESPAWN_MS,
  SPEED_PER_DEX,
  UNARMED,
  XP_PER_CRIT_DAMAGE,
  XP_PER_DAMAGE_DEALT,
  XP_PER_DAMAGE_DODGED,
  XP_PER_DAMAGE_TAKEN,
  type EnemyDef,
} from './data/combat';
import { GATHERING } from './data/gathering';
import { LUCKY_COIN_ID } from './data/items';
import { foodHealBonus, gearStats, itemView } from './itemInfo';
import { masteryKey, masteryLevel } from './mastery';
import { addAttributeXp, addItem, addMasteryXp, removeItem } from './rewards';
import { GEAR_SLOTS, type GameState } from './state';
import type { Summary } from './summary';

const level = (state: GameState, id: TrainedAttributeId) => attributeLevel(state.attributes[id].xp);

export function maxHp(state: GameState): number {
  return HP_BASE + HP_PER_CON * level(state, 'con');
}

export interface HeroStats {
  maxHp: number;
  /** Damage per hit before armor, crits and enemy mastery. */
  damage: number;
  intervalMs: number;
  armor: number;
  damageReduction: number;
  critChance: number;
  critMultiplier: number;
  dex: number;
  /** Attributes the weapon's damage trains (XP split evenly between them). */
  trains: TrainedAttributeId[];
  weaponName: string;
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

  return {
    maxHp: maxHp(state),
    damage: (weapon?.damage ?? UNARMED.damage) * (1 + DAMAGE_PER_ATTRIBUTE_LEVEL * scaleLevel),
    intervalMs: (weapon?.speedMs ?? UNARMED.speedMs) * (1 - SPEED_PER_DEX * dex),
    armor,
    damageReduction: armorReduction(armor),
    critChance: Math.min(CRIT_CHANCE_CAP, CRIT_CHANCE_PER_LUCK * luck(state)),
    critMultiplier: CRIT_BASE_MULTIPLIER + CRIT_MULTIPLIER_PER_STR * level(state, 'str'),
    dex,
    trains: scaleAttrs,
    weaponName: weaponKey ? (itemView(weaponKey)?.name ?? 'Weapon') : 'Bare hands',
  };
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
 * damage dealt trains the weapon's attributes, damage taken trains Constitution,
 * and dodges and critical hits train Dexterity. Enemy mastery still grows with time.
 */
function trainDamageDealt(state: GameState, hero: HeroStats, landed: number, crit: boolean, summary: Summary): void {
  const each = (landed * XP_PER_DAMAGE_DEALT) / hero.trains.length;
  for (const id of hero.trains) addAttributeXp(state, id, each, summary);
  if (crit) addAttributeXp(state, 'dex', landed * XP_PER_CRIT_DAMAGE, summary);
}

/** Simulates `ms` of the current fight. Ends the fight (retreat) if the hero falls. */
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

    if (c.respawnMs > 0) {
      const step = Math.min(remaining, c.respawnMs);
      c.respawnMs -= step;
      remaining -= step;
      if (c.respawnMs <= 0) {
        c.respawnMs = 0;
        c.enemyHp = enemy.maxHp;
        c.heroTimerMs = 0;
        c.enemyTimerMs = 0;
      }
      continue;
    }

    const hero = heroStats(state);
    const step = Math.min(
      Math.max(0, hero.intervalMs - c.heroTimerMs),
      Math.max(0, enemy.attackMs - c.enemyTimerMs),
      remaining,
    );
    c.heroTimerMs += step;
    c.enemyTimerMs += step;
    remaining -= step;
    if (step > 0) addMasteryXp(state, enemyMasteryKey(enemy.id), (step / 1000) * ENEMY_MASTERY_XP_PER_SECOND, summary);

    if (c.heroTimerMs >= hero.intervalMs) {
      c.heroTimerMs = 0;
      if (Math.random() < heroHitChance(hero.dex, enemy.level)) {
        const crit = Math.random() < hero.critChance;
        let dmg = hero.damage * variance() * (1 + enemyMasteryBonus(state, enemy.id)) * (1 - armorReduction(enemy.armor));
        if (crit) dmg *= hero.critMultiplier;
        dmg = Math.max(0.5, round1(dmg));
        // Only damage the enemy actually had left counts for training, so every kill is worth the same.
        trainDamageDealt(state, hero, Math.min(dmg, c.enemyHp), crit, summary);
        c.enemyHp -= dmg;
        log(summary, `${crit ? 'Critical hit!' : 'You hit'} ${enemy.name} for ${dmg}.`);
      } else {
        log(summary, `You miss the ${enemy.name}.`);
      }
      if (c.enemyHp <= 0) {
        c.enemyHp = 0;
        c.respawnMs = RESPAWN_MS;
        onKill(state, enemy, summary);
        continue;
      }
    }

    if (c.enemyTimerMs >= enemy.attackMs) {
      c.enemyTimerMs = 0;
      const raw = enemy.damage * variance();
      if (Math.random() < enemyHitChance(enemy.level, hero.dex)) {
        const dmg = Math.max(0.5, round1(raw * (1 - hero.damageReduction)));
        state.hero.hp -= dmg;
        addAttributeXp(state, 'con', raw * XP_PER_DAMAGE_TAKEN, summary);
        log(summary, `${enemy.name} hits you for ${dmg}.`);
        if (state.hero.hp <= 0) {
          state.hero.hp = 0;
          state.combat = null;
          summary.stopped = `Your hero was defeated by the ${enemy.name} and retreated to camp. Nothing was lost.`;
          return;
        }
        autoEat(state, hero, summary);
      } else {
        addAttributeXp(state, 'dex', raw * XP_PER_DAMAGE_DODGED, summary);
        log(summary, `You dodge the ${enemy.name}'s attack.`);
      }
    }
  }
}
