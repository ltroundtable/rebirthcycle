// Towns, gold and tools during a life (Milestone 15): which towns are open, buying, selling and the candle.
// Gold is an ordinary item in the Bank, so drops, the Completion Log and the grave all handle it already.

import { METALS } from './data/equipment';
import { MOONLIGHT_ID, STARLIGHT_ID } from './data/astrology';
import { FLORA } from './data/alchemy';
import { BURNT_FISH_ID, CRAFTING } from './data/crafting';
import { SAND_ID, STONE_ID } from './data/construction';
import { ENCHANT_ESSENCE_COST } from './data/enchantments';
import { GATHERING } from './data/gathering';
import { ANIMALS_RAISED, BIRDS_NEST_ID, CROPS, WILD_EGG_ID } from './data/growing';
import { furOfWeight, hideOfWeight, MEAT_ID, PRIME_MEAT_ID, THICK_MEAT_ID } from './data/hunting';
import { LUCKY_COIN_ID } from './data/items';
import { essenceId } from './data/jewelry';
import { CRAFTING_SKILL_IDS, GATHERING_SKILL_IDS, type GatheringSkillId } from './data/skills';
import { CANDLE_ID, CANDLE_MS, GOLD_ID, MAX_BLESSING_MS, SCALES_BONUS, SCALES_ID } from './data/thieving';
import { FIRST_TOWN, TOOL_PRICES, TOOL_SPEED_PER_TIER, TOWN_BY_ID, TOWNS, toolName, type TownDef } from './data/towns';
import { itemView } from './itemInfo';
import type { Quality } from './quality';
import { markSeen } from './rewards';
import type { GameState } from './state';
import { levelForXp } from './xp';

export function goldHeld(state: GameState): number {
  return state.inventory[GOLD_ID] ?? 0;
}

// ---- Towns ----

export function townOpen(state: GameState, town: TownDef): boolean {
  return levelForXp(state.skills.exploration.xp) >= town.unlockLevel;
}

export function townClosedText(town: TownDef): string {
  return `You reach ${town.name} at Exploration level ${town.unlockLevel}.`;
}

/** Remembers the towns reached, in any life (the Completion Log). */
export function noteTowns(state: GameState): void {
  for (const t of TOWNS) if (!state.stats.townsReached.includes(t.id) && townOpen(state, t)) state.stats.townsReached.push(t.id);
}

// ---- Tools ----

/** Multiply a gathering skill's action times by this. */
export function toolMultiplier(state: GameState, skill: GatheringSkillId): number {
  return 1 - TOOL_SPEED_PER_TIER * state.tools[skill];
}

// ---- What things sell for ----

/** Raw materials by tier, the small stuff from hunting, and what the animals give for selling. */
const MATERIAL = [2, 5, 12, 25, 50];
/** Hides and furs by weight (v0.25.0): Light, Thick, Sturdy. */
const HIDE = [2, 6, 18];
const FARM_GOODS = [5, 12, 30];
/** Made things are worth this much more than what went into them. */
const CRAFTED = 1.25;
const QUALITY_VALUE: Record<Quality, number> = { common: 1, fine: 1.5, superior: 2, masterwork: 3 };

const FIXED: Record<string, number> = {
  [STONE_ID]: 1,
  [SAND_ID]: 1,
  [MEAT_ID]: 1,
  [THICK_MEAT_ID]: 6,
  [PRIME_MEAT_ID]: 30,
  [WILD_EGG_ID]: 10,
  [BIRDS_NEST_ID]: 15,
  [BURNT_FISH_ID]: 1,
  // Gems sell for a fifth of what the shops ask.
  quartz: 20,
  garnet: 40,
  topaz: 100,
  pearl: 100,
  sapphire: 400,
  starstone: 1000,
  sea_glass: 30,
  sealed_bottle: 75,
  barnacled_ring: 150,
  old_compass: 400,
  // Trophies (v0.23.0: elites' and bosses'). Elites can be fought again and again, so theirs are worth less.
  // v0.26.0: they drop less often (elites 25% of wins, bosses 50%) and sell for 4× and 2×, so the gold stays the same.
  mother_gnaws_tail: 48,
  old_tusks_tusk: 72,
  wardens_seal: 100,
  goblin_kings_tooth: 200,
  gulpers_stone: 180,
  lanternjaws_lure: 240,
  mire_crown: 280,
  captains_badge: 600,
  scorchback_plate: 440,
  kiln_heart: 520,
  magma_core: 600,
  drake_scale: 1800,
  // Enemy loot (v0.26.0).
  bones: 2,
  scales: 15,
  grave_dust: 20,
  hex_charm: 20,
  wisp_glow: 20,
  witchs_knot: 20,
  golem_core: 20,
  cinder_ash: 20,
  imp_horn: 20,
  // Boss uniques (before quality).
  grasping_gloves: 300,
  captains_sabre: 1500,
  cinder_crown: 4000,
  bandits_mask: 150,
  mirewalker_boots: 400,
  ashen_cloak: 1000,
  [SCALES_ID]: 500,
  [CANDLE_ID]: 100,
};

/** What one of each item sells for, before quality and enchantments. */
function buildValues(): Record<string, number> {
  const v: Record<string, number> = { ...FIXED };
  for (const skill of GATHERING_SKILL_IDS) {
    if (skill === 'thieving') continue;
    GATHERING[skill].nodes.forEach((n) => (v[n.itemId] ??= MATERIAL[n.tier - 1]));
  }
  HIDE.forEach((price, i) => (v[hideOfWeight(i + 1)] = v[furOfWeight(i + 1)] = price));
  METALS.forEach((_, i) => {
    v[FLORA[i].toxic] = v[FLORA[i].fibre] = MATERIAL[i];
  });
  for (const c of CROPS) {
    v[c.seedId] ??= MATERIAL[c.tier - 1];
    v[c.itemId] ??= MATERIAL[c.tier - 1];
  }
  for (const a of ANIMALS_RAISED) v[a.goodsId] = FARM_GOODS[a.tier - 1];
  // Made things: what went in, a bit more, shared by how many a craft makes. Some come from other made things (bottles
  // from glass, studded leather from leather), so this goes round until nothing changes. An item several recipes make
  // (Planks) is worth its cheapest.
  const fixed = new Set(Object.keys(v));
  for (let pass = 0; pass < 4; pass++) {
    const made: Record<string, number> = {};
    for (const skill of CRAFTING_SKILL_IDS) {
      for (const r of CRAFTING[skill].recipes) {
        if (fixed.has(r.outputId)) continue;
        const cost = r.inputs.reduce((sum, i) => sum + (v[i.itemId] ?? 0) * i.qty, 0);
        const each = Math.max(1, Math.round((cost * CRAFTED) / (r.outputQty ?? 1)));
        made[r.outputId] = Math.min(made[r.outputId] ?? Infinity, each);
      }
    }
    Object.assign(v, made);
  }
  return v;
}

let values: Record<string, number> | null = null;

/** What one of an item sells for, or 0 if it can't be sold (gold, Lucky Coins and light). Without the Weighted Scales. */
export function sellValue(key: string): number {
  const view = itemView(key);
  if (!view || key === GOLD_ID || key === LUCKY_COIN_ID || key === STARLIGHT_ID || key === MOONLIGHT_ID) return 0;
  values ??= buildValues();
  const base = Math.round((values[view.def.id] ?? 1) * QUALITY_VALUE[view.quality]);
  // An enchantment adds what its essence is worth.
  return base + (view.enchant ? (values[essenceId(view.enchant.tier)] ?? 0) * ENCHANT_ESSENCE_COST : 0);
}

/** Gold for selling `qty` of something right now. */
export function saleTotal(state: GameState, key: string, qty: number): number {
  const bonus = (state.inventory[SCALES_ID] ?? 0) > 0 ? 1 + SCALES_BONUS : 1;
  return Math.floor(sellValue(key) * qty * bonus + 1e-6);
}

export function canSell(state: GameState): boolean {
  return townOpen(state, FIRST_TOWN);
}

/** Good gear and one-of-a-kind things ask before they're sold. */
export function saleNeedsCare(key: string): boolean {
  const view = itemView(key);
  if (!view) return false;
  const unique = !!(view.def.gear?.lifesteal || view.def.gear?.riposte || view.def.gear?.burn);
  return view.quality === 'superior' || view.quality === 'masterwork' || !!view.enchant || !!view.def.gear?.stealth || unique || view.def.category === 'special';
}

// ---- Buying and selling ----

const giveGold = (state: GameState, amount: number) => {
  const left = goldHeld(state) + amount;
  if (left > 0) state.inventory[GOLD_ID] = left;
  else delete state.inventory[GOLD_ID];
  if (amount > 0) markSeen(state, GOLD_ID);
};

/** Sells from the Bank. Returns the gold it fetched, or a message if it can't be sold. */
export function sell(state: GameState, key: string, qty: number): { gold: number } | { problem: string } {
  if (!canSell(state)) return { problem: `You can sell things once you reach ${FIRST_TOWN.name} (Exploration level ${FIRST_TOWN.unlockLevel}).` };
  if (sellValue(key) <= 0) return { problem: "That can't be sold." };
  const n = Math.floor(qty);
  const held = state.inventory[key] ?? 0;
  if (!(n >= 1 && held >= n)) return { problem: "You don't have that many." };
  const gold = saleTotal(state, key, n);
  if (held > n) state.inventory[key] = held - n;
  else delete state.inventory[key];
  giveGold(state, gold);
  return { gold };
}

const tooPoor = (state: GameState, name: string, cost: number) =>
  goldHeld(state) < cost ? `${name} costs ${cost.toLocaleString('en-US')} gold, and you have ${goldHeld(state).toLocaleString('en-US')}.` : null;

/** Buys goods from a town's shop. Returns what stopped it, or null. */
export function buyGoods(state: GameState, townId: string, itemId: string, qty: number): string | null {
  const town = TOWN_BY_ID[townId];
  const offer = town?.goods.find((g) => g.itemId === itemId);
  const n = Math.floor(qty);
  if (!town || !offer || !(n >= 1)) return "That isn't for sale.";
  if (!townOpen(state, town)) return townClosedText(town);
  const name = itemView(itemId)?.name ?? itemId;
  const problem = tooPoor(state, n > 1 ? `${n} ${name}` : name, offer.price * n);
  if (problem) return problem;
  giveGold(state, -offer.price * n);
  state.inventory[itemId] = (state.inventory[itemId] ?? 0) + n;
  markSeen(state, itemId);
  return null;
}

/** Buys a tool. It works right away and replaces a lesser one. Returns what stopped it, or null. */
export function buyTool(state: GameState, skill: GatheringSkillId, tier: number): string | null {
  const town = TOWNS.find((t) => t.tier === tier);
  if (!town) return "That isn't for sale.";
  if (!townOpen(state, town)) return townClosedText(town);
  if (state.tools[skill] >= tier) return `You already have ${state.tools[skill] > tier ? 'something better' : 'that'}.`;
  const problem = tooPoor(state, toolName(skill, tier), TOOL_PRICES[tier - 1]);
  if (problem) return problem;
  giveGold(state, -TOOL_PRICES[tier - 1]);
  state.tools[skill] = tier;
  state.stats.toolsOwned[skill] = Math.max(state.stats.toolsOwned[skill], tier);
  return null;
}

/** Burns a Pilgrim's Candle: an hour of the shrine's bonus, on top of any time left. Returns what stopped it, or null. */
export function lightCandle(state: GameState): string | null {
  const held = state.inventory[CANDLE_ID] ?? 0;
  if (held < 1) return "You don't have a Pilgrim's Candle.";
  if (state.buffs.shrineMs + CANDLE_MS > MAX_BLESSING_MS) return 'Your blessing already lasts almost a day. Save the candle for later.';
  if (held > 1) state.inventory[CANDLE_ID] = held - 1;
  else delete state.inventory[CANDLE_ID];
  state.buffs.shrineMs += CANDLE_MS;
  return null;
}
