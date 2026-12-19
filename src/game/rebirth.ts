// Rebirth (Milestone 7): start a new life at level 1, keeping Lucky Coins, mastery, achievements
// and everything bought in the rebirth shop. The shop only opens during rebirth.

import { attributeXpForLevel } from './attributes';
import { maxHp, maxMana, spellUnlocked } from './combat';
import { TRAINED_ATTRIBUTE_IDS } from './data/attributes';
import type { ClassId } from './data/classes';
import { BUILDING_IDS } from './data/construction';
import { EXPLORE_AREAS } from './data/exploration';
import { SKILL_IDS } from './data/skills';
import { areaMasteryLevel } from './explore';
import { areaFindKeys, areaFindsNeeded, noteCharted } from './finds';
import { REMEMBERED_AREA_MASTERY } from './mastery';
import { xpForLevel } from './xp';
import { LUCKY_COIN_ID } from './data/items';
import { GRAVE_SHARE, UPGRADE_BY_ID, UPGRADES, type UpgradeId } from './data/rebirth';
import { SPELL_BY_ID } from './data/spells';
import { GOLD_ID } from './data/thieving';
import { itemView } from './itemInfo';
import { GEAR_SLOTS, newGame, type GameState } from './state';
import { bornStrongLevel, headStartLevel, rebirthUnlocked, upgradeRank } from './upgrades';

/** What the player picked on the rebirth screen: ranks to buy, the items to keep (Heirloom) and the next life's class. */
export interface RebirthPlan {
  buys: Partial<Record<UpgradeId, number>>;
  /** The items to keep, one per Heirloom rank (v0.24.0: up to three). */
  heirlooms?: string[];
  /** One item to keep (before v0.24.0). Used when `heirlooms` is left out. */
  heirloom?: string | null;
  /** Null or left out: the new life starts without a class, and the player picks one later. */
  heroClass?: ClassId | null;
}

/** The items a plan keeps. */
export function planHeirlooms(plan: RebirthPlan): string[] {
  return plan.heirlooms ?? (plan.heirloom ? [plan.heirloom] : []);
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
  const kept = planHeirlooms(plan);
  if (kept.length > 0) {
    const ranks = upgradeRank(state, 'heirloom') + (plan.buys.heirloom ?? 0);
    if (ranks < 1) return 'Buy Heirloom to keep an item.';
    if (kept.length > ranks) return `Heirloom ${ranks} keeps ${ranks === 1 ? 'one item' : `${ranks} items`}.`;
    const choices = heirloomChoices(state);
    for (const key of new Set(kept)) {
      const have = (choices.some((c) => c.key === key && c.worn) ? 1 : 0) + (state.inventory[key] ?? 0);
      if (!choices.some((c) => c.key === key) || kept.filter((k) => k === key).length > have) return "You don't have that item.";
    }
  }
  return null;
}

/** Heirlooms taken from each Bank stack (one that's worn comes off the hero first). */
function heirloomsFromBank(state: GameState, heirlooms: string[]): Record<string, number> {
  const worn = new Set(GEAR_SLOTS.map((slot) => state.equipment[slot]).filter((k): k is string => !!k));
  const taken: Record<string, number> = {};
  for (const key of heirlooms) {
    if (worn.has(key)) worn.delete(key);
    else taken[key] = (taken[key] ?? 0) + 1;
  }
  return taken;
}

/** The grave keeps 10% of each Bank stack left behind, rounded down (Lucky Coins and the heirlooms stay with you). */
export function graveGoods(state: GameState, heirlooms: string[] | string | null): Record<string, number> {
  const list = Array.isArray(heirlooms) ? heirlooms : heirlooms ? [heirlooms] : [];
  const fromBank = heirloomsFromBank(state, list);
  const goods: Record<string, number> = {};
  for (const [key, qty] of Object.entries(state.inventory)) {
    if (key === LUCKY_COIN_ID) continue;
    const left = qty - (fromBank[key] ?? 0);
    const kept = Math.floor(left * GRAVE_SHARE);
    if (kept > 0) goods[key] = kept;
  }
  return goods;
}

/**
 * Builds the next life. Lost: skill levels (Exploration too), the five trained attributes, the Bank,
 * gold, tools, worn gear, finds, the camp's buildings, crops and herds, and planet upgrades. Kept: Lucky Coins not
 * spent, all mastery (class levels too), constellation upgrades, achievements, shop upgrades, lifetime stats and
 * settings. Since v0.24.0, areas with mastery 25 or more start charted, and the shop can keep the tools (Toolbelt),
 * the camp's first level (Old Camp) and starting levels (Born Strong, Head Start). Call rebirthError first.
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
    grave: { life: state.rebirth.life, items: graveGoods(state, planHeirlooms(plan)) },
  };

  const coinsLeft = coinsHeld(state) - planCost(state, plan.buys);
  if (coinsLeft > 0) next.inventory[LUCKY_COIN_ID] = coinsLeft;
  for (const key of planHeirlooms(plan)) next.inventory[key] = (next.inventory[key] ?? 0) + 1;

  // Born Strong: the five trained attributes start higher. Head Start: so do the skills, Exploration too.
  const startLevel = bornStrongLevel(next);
  for (const id of TRAINED_ATTRIBUTE_IDS) next.attributes[id].xp = attributeXpForLevel(startLevel);
  const skillStart = headStartLevel(next);
  if (skillStart > 1) for (const id of SKILL_IDS) next.skills[id].xp = xpForLevel(skillStart);
  // Toolbelt: the tools come along. Old Camp: every building starts at level 1.
  if (upgradeRank(next, 'toolbelt') > 0) next.tools = { ...state.tools };
  if (upgradeRank(next, 'old_camp') > 0) for (const id of BUILDING_IDS) next.camp[id] = Math.max(next.camp[id], 1);
  rememberAreas(next);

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

/**
 * Remembered areas (v0.24.0): an area with mastery 25 or more starts the life charted, with every spot and regular
 * enemy there found. Its elite roams as usual once Exploration is high enough, and still needs its 3 wins in this
 * life to open the boss area.
 */
export function rememberAreas(state: GameState): void {
  for (const area of EXPLORE_AREAS) {
    if (area.kind !== 'normal' || areaMasteryLevel(state, area.id) < REMEMBERED_AREA_MASTERY) continue;
    const needed = areaFindsNeeded(state, area);
    for (const key of areaFindKeys(area)) state.found[key] = Math.max(state.found[key] ?? 0, needed);
  }
  noteCharted(state);
}

/** The areas a new life would start charted in. */
export function rememberedAreas(state: GameState): string[] {
  return EXPLORE_AREAS.filter((a) => a.kind === 'normal' && areaMasteryLevel(state, a.id) >= REMEMBERED_AREA_MASTERY).map((a) => a.name);
}
