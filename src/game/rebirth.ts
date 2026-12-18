// Rebirth (Milestone 7): start a new life at level 1, keeping Lucky Coins, mastery, achievements
// and everything bought in the rebirth shop. The shop only opens during rebirth.

import { attributeXpForLevel } from './attributes';
import { maxHp, maxMana, spellUnlocked } from './combat';
import { TRAINED_ATTRIBUTE_IDS } from './data/attributes';
import type { ClassId } from './data/classes';
import { LUCKY_COIN_ID } from './data/items';
import { GRAVE_SHARE, UPGRADE_BY_ID, UPGRADES, type UpgradeId } from './data/rebirth';
import { SPELL_BY_ID } from './data/spells';
import { GOLD_ID } from './data/thieving';
import { itemView } from './itemInfo';
import { GEAR_SLOTS, newGame, type GameState } from './state';
import { bornStrongLevel, rebirthUnlocked, upgradeRank } from './upgrades';

/** What the player picked on the rebirth screen: ranks to buy, the item to keep (Heirloom) and the next life's class. */
export interface RebirthPlan {
  buys: Partial<Record<UpgradeId, number>>;
  heirloom: string | null;
  /** Null or left out: the new life starts without a class, and the player picks one later. */
  heroClass?: ClassId | null;
}

export function coinsHeld(state: GameState): number {
  return state.inventory[LUCKY_COIN_ID] ?? 0;
}

/** Price of buying `count` more ranks of an upgrade on top of the ranks already owned. */
export function ranksCost(state: GameState, id: UpgradeId, count: number): number {
  const costs = UPGRADE_BY_ID[id].costs;
  const owned = upgradeRank(state, id);
  let total = 0;
  for (let r = owned; r < owned + count; r++) total += costs[r] ?? Infinity;
  return total;
}

/** Total price of a plan's purchases. */
export function planCost(state: GameState, buys: RebirthPlan['buys']): number {
  return UPGRADES.reduce((sum, u) => sum + ranksCost(state, u.id, buys[u.id] ?? 0), 0);
}

/** Items that could be kept as the heirloom: every Bank stack and worn item except Lucky Coins and gold. */
export function heirloomChoices(state: GameState): { key: string; worn: boolean }[] {
  const bank = Object.keys(state.inventory)
    .filter((key) => key !== LUCKY_COIN_ID && key !== GOLD_ID && (state.inventory[key] ?? 0) > 0 && itemView(key))
    .map((key) => ({ key, worn: false }));
  const worn = GEAR_SLOTS.map((slot) => state.equipment[slot])
    .filter((key): key is string => !!key && !!itemView(key))
    .map((key) => ({ key, worn: true }));
  return [...worn, ...bank];
}

/** Why the plan can't go ahead, or null if it can. */
export function rebirthError(state: GameState, plan: RebirthPlan): string | null {
  if (!rebirthUnlocked(state)) return 'Rebirth unlocks the first time you beat the Cinder Drake.';
  for (const [id, count] of Object.entries(plan.buys) as [UpgradeId, number][]) {
    const def = UPGRADE_BY_ID[id];
    if (!def || !Number.isInteger(count) || count < 0) return "That upgrade doesn't exist.";
    if (upgradeRank(state, id) + count > def.costs.length) return `${def.name} is already at its top rank.`;
  }
  const cost = planCost(state, plan.buys);
  if (cost > coinsHeld(state)) return `That costs ${cost} Lucky Coins, but you hold ${coinsHeld(state)}.`;
  if (plan.heirloom !== null) {
    if (upgradeRank(state, 'heirloom') + (plan.buys.heirloom ?? 0) < 1) return 'Buy Heirloom to keep an item.';
    if (!heirloomChoices(state).some((c) => c.key === plan.heirloom)) return "You don't have that item.";
  }
  return null;
}

/** The grave keeps 10% of each Bank stack left behind, rounded down (Lucky Coins and the heirloom stay with you). */
export function graveGoods(state: GameState, heirloom: string | null): Record<string, number> {
  const heirloomFromBank = heirloom !== null && !GEAR_SLOTS.some((slot) => state.equipment[slot] === heirloom);
  const goods: Record<string, number> = {};
  for (const [key, qty] of Object.entries(state.inventory)) {
    if (key === LUCKY_COIN_ID) continue;
    const left = qty - (heirloomFromBank && key === heirloom ? 1 : 0);
    const kept = Math.floor(left * GRAVE_SHARE);
    if (kept > 0) goods[key] = kept;
  }
  return goods;
}

/**
 * Builds the next life. Lost: skill levels (Exploration too), the five trained attributes, the Bank,
 * gold, tools, worn gear, finds, the camp's buildings, crops and herds, and planet upgrades. Kept: Lucky Coins not
 * spent, all mastery (class levels too), constellation upgrades, achievements, shop upgrades, lifetime stats and
 * settings. Call rebirthError first.
 */
export function performRebirth(state: GameState, plan: RebirthPlan, now: number): GameState {
  const next = newGame(now);
  next.createdAt = state.createdAt;
  next.attributeMastery = { ...state.attributeMastery };
  next.mastery = { ...state.mastery };
  next.constellations = { ...state.constellations };
  next.heroClass = plan.heroClass ?? null;
  next.stats = {
    ...state.stats,
    kills: { ...state.stats.kills },
    bossCoinsClaimed: [...state.stats.bossCoinsClaimed],
    campBuilt: { ...state.stats.campBuilt },
    toolsOwned: { ...state.stats.toolsOwned },
    townsReached: [...state.stats.townsReached],
    areasCharted: [...state.stats.areasCharted],
  };
  next.achievements = [...state.achievements];
  next.itemsSeen = [...state.itemsSeen];
  next.autoExplore = { on: state.autoExplore.on, returnTo: null };

  const upgrades = { ...state.rebirth.upgrades };
  for (const [id, count] of Object.entries(plan.buys) as [UpgradeId, number][]) {
    if (count > 0) upgrades[id] = (upgrades[id] ?? 0) + count;
  }
  next.rebirth = {
    life: state.rebirth.life + 1,
    upgrades,
    // Only the newest grave counts: it replaces one that was never found.
    grave: { life: state.rebirth.life, items: graveGoods(state, plan.heirloom) },
  };

  const coinsLeft = coinsHeld(state) - planCost(state, plan.buys);
  if (coinsLeft > 0) next.inventory[LUCKY_COIN_ID] = coinsLeft;
  if (plan.heirloom) next.inventory[plan.heirloom] = (next.inventory[plan.heirloom] ?? 0) + 1;

  // Born Strong: the five trained attributes start higher.
  const startLevel = bornStrongLevel(next);
  for (const id of TRAINED_ATTRIBUTE_IDS) next.attributes[id].xp = attributeXpForLevel(startLevel);

  // Settings carry over. A spell the new life can't cast yet goes back to the starting spell.
  const settings = state.combatSettings;
  next.combatSettings.eatBelow = settings.eatBelow;
  next.combatSettings.healBelow = settings.healBelow;
  for (const slot of ['attackSpell', 'supportSpell'] as const) {
    const id = settings[slot];
    const spell = id ? SPELL_BY_ID[id] : undefined;
    if (id === null) next.combatSettings[slot] = null;
    else if (spell && spellUnlocked(next, spell)) next.combatSettings[slot] = spell.id;
  }

  next.hero.hp = maxHp(next);
  next.hero.mana = maxMana(next);
  return next;
}
