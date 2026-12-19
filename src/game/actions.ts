import type { SpriteId } from '../art/spriteData';
import type { TrainedAttributeId } from './data/attributes';
import {
  BURN_MULTIPLIER,
  CHOP_PLANK_CHANCE,
  FORAGE_EXTRA_CHANCE,
  HUNT_CUT_CHANCE,
  MOONLIGHT_ID,
  NEXUS_MOON_CHANCE,
  PLANET_BY_ID,
  RARE_FIND_CHANCE,
  SAVE_CHANCE,
  SECOND_CHANCE,
  STARLIGHT_ID,
  STUDY_TRAINS,
  type PlanetDef,
} from './data/astrology';
import { CLASS_BY_ID, isClassId } from './data/classes';
import { ENEMIES } from './data/combat';
import {
  BUILDING_BY_ID,
  BUILDING_LEVELS,
  buildingDurationMs,
  buildingSprite,
  buildingXp,
  EXTRA_CHANCE_PER_LEVEL,
  isBuildingId,
  PLANK_ID,
  planksPerLog,
  type BuildingId,
} from './data/construction';
import { BURNT_FISH_ID, burnChance, CRAFTING, findRecipe, type Recipe } from './data/crafting';
import { areaForFind, areaNamesForFind, exploreArea, gatherFindKey } from './data/exploration';
import { ANIMALS_RAISED, CROP_BY_ID, RAISED_BY_ID } from './data/growing';
import { findNode, GATHERING, LUCKY_COIN_CHANCE, masteryNodeId, type GatherNode, type RareFindTable } from './data/gathering';
import { ITEMS, LUCKY_COIN_ID } from './data/items';
import { SPELL_BY_ID } from './data/spells';
import { buildingCost, buildProblem, campBonus } from './buildings';
import { GOLD_ID, type MarkInfo } from './data/thieving';
import { TOWN_BY_ID } from './data/towns';
import { areaFindsNeeded, foundCount, isFound } from './finds';
import {
  ACTION_SKILL_IDS,
  isCraftingSkill,
  isGatheringSkill,
  SKILLS,
  type CraftingSkillId,
  type GatheringSkillId,
} from './data/skills';
import {
  DOUBLE_HAUL_PER_LEVEL,
  KEEP_MATERIALS_PER_LEVEL,
  MASTERY_XP_PER_SECOND,
  LUCK_MASTERY_BONUS_PER_COIN,
  masteryKey,
  masteryLevel,
  masterySpeedMultiplier,
} from './mastery';
import { tierForLevel } from './data/tiers';
import { FLORA, SKILL_POTION } from './data/alchemy';
import { boostedFindChance, noteLongBrews, potionSteps, useSkillPotion } from './skillPotions';
import { itemKey, rollQuality } from './quality';
import { addAttributeXp, addItem, addMasteryXp, addXp, removeItem } from './rewards';
import { hasPlanet, lieLowShare, moonChance, planetSpeed, qualityMastery } from './stars';
import type { ActiveAction, GameState } from './state';
import { caughtChance, rollFind, takeStealHit } from './steal';
import type { Summary } from './summary';
import { toolMultiplier, townClosedText, townOpen } from './town';
import { quickHandsMultiplier } from './upgrades';
import { levelForXp } from './xp';

/** Everything the engine and UI need to know about a repeatable action. */
export interface ActionInfo {
  /** Time for one repetition (gathering: after mastery speed-ups). */
  durationMs: number;
  /** e.g. "Chopping Pine" */
  label: string;
  sprite: SpriteId;
  /** Null for camp buildings, which have no mastery. */
  masteryKey: string | null;
  /** Why the action can't run right now, or null if it can. */
  blockedReason: string | null;
  /** Grants the rewards for one finished repetition. */
  complete(state: GameState, summary: Summary): void;
}

/** Minor attribute gets this share of the main attribute's XP. */
/**
 * Attribute XP is a share of the skill XP an action gives (v0.17.0), so attributes keep their distance
 * behind skills in every tier. The main attribute gets a third, the second one half of that.
 */
const MAIN_ATTRIBUTE_SHARE = 1 / 3;
const MINOR_ATTRIBUTE_SHARE = MAIN_ATTRIBUTE_SHARE / 2;

export function rollRareFind(table: RareFindTable): string | null {
  if (Math.random() >= table.chance) return null;
  const total = table.entries.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * total;
  for (const entry of table.entries) {
    roll -= entry.weight;
    if (roll < 0) return entry.itemId;
  }
  return table.entries[table.entries.length - 1].itemId;
}

/**
 * Chance per action of a Lucky Coin: the base 1 in 2,500 times the action's tier (v0.24.0: 1 in 250 at tier 10),
 * improved by Luck mastery (coins ever found).
 */
export function luckyCoinChance(state: GameState, tier = 1): number {
  return LUCKY_COIN_CHANCE * tier * (1 + LUCK_MASTERY_BONUS_PER_COIN * state.stats.luckyCoinsFound);
}

/**
 * The part every action shares: mastery, attributes and the Lucky Coin roll. Harvests and herds use it too.
 * Mastery XP is per second of BASE time, so slow and fast actions master at the same pace. Attribute XP
 * is a share of the action's skill XP.
 */
export function finishAction(
  st: GameState,
  summary: Summary,
  key: string | null,
  baseSeconds: number,
  skillXp: number,
  trains: { main: TrainedAttributeId; minor: TrainedAttributeId },
  options: { attributeMultiplier?: number; rollCoin?: boolean; tier?: number } = {},
): void {
  const m = options.attributeMultiplier ?? 1;
  if (key) addMasteryXp(st, key, baseSeconds * MASTERY_XP_PER_SECOND, summary);
  addAttributeXp(st, trains.main, skillXp * MAIN_ATTRIBUTE_SHARE * m, summary);
  addAttributeXp(st, trains.minor, skillXp * MINOR_ATTRIBUTE_SHARE * m, summary);
  if (options.rollCoin !== false) rollLuckyCoin(st, summary, 1, options.tier ?? 1);
}

/** Rolls for a Lucky Coin (`multiplier` × the usual chance at `tier`). Returns true if one was found. */
export function rollLuckyCoin(st: GameState, summary: Summary, multiplier = 1, tier = 1): boolean {
  if (Math.random() >= luckyCoinChance(st, tier) * multiplier) return false;
  addItem(st, LUCKY_COIN_ID, 1, summary);
  st.stats.luckyCoinsFound++;
  summary.luckyCoins++;
  return true;
}

/**
 * The chance of a spot's extra item right now. Bramble makes toxic plants and seeds turn up more often (seeds are split
 * between two kinds since v0.25.0, so each keeps its share of Bramble's chance), and a Gatherer's Draught adds a share.
 */
export function bonusChance(state: GameState, skillId: GatheringSkillId, bonus: { itemId: string; chance: number }, potionSteps = 0): number {
  if (skillId !== 'foraging') return bonus.chance;
  // Toxic plants and seeds (not fibre).
  const seed = ITEMS[bonus.itemId]?.category === 'crops';
  if (!seed && !FLORA.some((f) => f.toxic === bonus.itemId)) return bonus.chance;
  const seedShare = seed ? 0.5 : 1;
  const base = hasPlanet(state, 'foraging', 'major2') ? Math.max(bonus.chance, FORAGE_EXTRA_CHANCE * seedShare) : bonus.chance;
  return boostedFindChance(base, potionSteps);
}

/** What a skill's planet adds to a spot: planks from trees, cuts of meat from animals, Moonlight from nexuses. */
export function planetFinds(state: GameState, skillId: GatheringSkillId, node: GatherNode): { itemId: string; chance: number; qty: number }[] {
  if (!hasPlanet(state, skillId, 'major2')) return [];
  const tier = node.tier;
  // Lode: a log's worth of Planks (v0.25.0: as many as the wood's tier).
  if (skillId === 'woodcutting') return [{ itemId: PLANK_ID, chance: CHOP_PLANK_CHANCE, qty: planksPerLog(tier) }];
  if (skillId === 'extracting') return [{ itemId: MOONLIGHT_ID, chance: NEXUS_MOON_CHANCE, qty: 1 }];
  const raised = skillId === 'hunting' ? ANIMALS_RAISED.find((a) => a.tier === tier) : undefined;
  return raised ? [{ itemId: raised.meatId, chance: HUNT_CUT_CHANCE, qty: raised.meatQty }] : [];
}

/**
 * Chance of a gem (Mining) or a piece of treasure (Fishing) per action, or a Bird's Nest (Woodcutting). Lode and
 * Tide raise gems and treasure; an Angler's Brew or a Forgefire Tonic adds a share of it.
 */
export function rareFindChance(state: GameState, skillId: GatheringSkillId, potionSteps = 0): number {
  const base = GATHERING[skillId].rareFinds?.chance ?? 0;
  const boosted = base > 0 && (skillId === 'mining' || skillId === 'fishing') && hasPlanet(state, skillId, 'major2') ? RARE_FIND_CHANCE : base;
  return boostedFindChance(boosted, potionSteps);
}

/** What one gathering action gave: the spot's own item first, then any extras (not gems or treasure). */
export interface GatherResult {
  /** The camp's Storehouse doubled it. */
  doubled: boolean;
  /** The spot's mastery doubled it (v0.24.0). */
  masteryDoubled: boolean;
  got: { itemId: string; qty: number }[];
}

/** A gathering spot's tier: its place in the skill's list, or a mark's own tier. */
export function nodeTier(_skillId: GatheringSkillId, node: GatherNode): number {
  return node.mark?.tier ?? node.tier;
}

/** Chance that a spot's mastery doubles the haul: 1% per level (v0.24.0). */
export function doubleHaulChance(state: GameState, skillId: GatheringSkillId, node: GatherNode): number {
  return masteryLevel(state.mastery[masteryKey(skillId, masteryNodeId(node))] ?? 0) * DOUBLE_HAUL_PER_LEVEL;
}

/**
 * One gathering action's rewards. While exploring, a rich spot multiplies the materials, skill XP
 * and attribute XP (mastery stays normal), and the encounter rolls the Lucky Coin instead.
 * The camp's Storehouse and the spot's mastery each sometimes double the materials (not gems, treasure or XP), and
 * the skill's planet sometimes adds a second one.
 */
export function gatherRewards(
  st: GameState,
  skillId: GatheringSkillId,
  node: GatherNode,
  summary: Summary,
  options: { multiplier?: number; rollCoin?: boolean } = {},
): GatherResult {
  const def = GATHERING[skillId];
  const m = options.multiplier ?? 1;
  // A skill potion that helps this skill (v0.25.0): drunk now if none is active.
  const potion = useSkillPotion(st, skillId, summary);
  const doubled = Math.random() < campBonus(st, 'storehouse');
  const masteryDoubled = Math.random() < doubleHaulChance(st, skillId, node);
  const qty = m * (doubled ? 2 : 1) * (masteryDoubled ? 2 : 1);
  if (doubled) summary.camp.doubled++;
  if (masteryDoubled) summary.masteryDoubled++;
  const second = hasPlanet(st, skillId, 'major1') && Math.random() < SECOND_CHANCE ? m : 0;
  if (second) summary.sky.extra++;
  const got: GatherResult['got'] = [];
  const give = (itemId: string, n: number) => {
    addItem(st, itemId, n, summary);
    got.push({ itemId, qty: n });
  };
  // A bigger animal gives more of everything (v0.25.0).
  const size = node.qty ?? 1;
  give(node.itemId, (qty + second) * size);
  // Some spots give a second item too (a vein's stone, Foraging's toxic plants and seeds, a tree's seed). A second
  // hide comes with a second fur.
  const steps = potionSteps(potion, 'gatherer');
  for (const b of node.bonuses ?? []) {
    if (Math.random() >= bonusChance(st, skillId, b, steps)) continue;
    give(b.itemId, (qty + (ITEMS[b.itemId]?.category === 'hides' ? second : 0)) * size);
  }
  // A region's stone spots turn up ore now and then (v0.25.0).
  if (node.finds) {
    const ore = rollRareFind(node.finds);
    if (ore) give(ore, 1);
  }
  for (const f of planetFinds(st, skillId, node)) if (Math.random() < f.chance) give(f.itemId, f.itemId === MOONLIGHT_ID ? 1 : m * f.qty);
  addXp(st, skillId, node.xp * m, summary);
  if (def.rareFinds && !node.noRareFinds) {
    const found = rollRareFind({ ...def.rareFinds, chance: rareFindChance(st, skillId, potionSteps(potion, skillId === 'fishing' ? 'angler' : 'forgefire')) });
    if (found) {
      addItem(st, found, 1, summary);
      summary.rareFinds.push(found);
    }
  }
  finishAction(st, summary, masteryKey(skillId, masteryNodeId(node)), node.durationMs / 1000, node.xp, def.trains, {
    attributeMultiplier: m,
    rollCoin: options.rollCoin,
    tier: nodeTier(skillId, node),
  });
  return { doubled, masteryDoubled, got };
}

/** What the hero came away with from a mark: the gold and finds, or nothing if they were caught. */
export interface StealResult {
  caught: boolean;
  gold: number;
  finds: { key: string; qty: number }[];
}

/** A mark's gold for one steal. */
export function rollGold(mark: MarkInfo): number {
  const [min, max] = mark.gold;
  return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * One attempt to rob a mark. A caught hero gets nothing at all (whoever called this makes them lie low for a
 * while). A rich mark, met while exploring, gives 3× the gold and XP. The Storehouse doesn't help here.
 */
export function stealRewards(
  st: GameState,
  node: GatherNode,
  mark: MarkInfo,
  summary: Summary,
  options: { multiplier?: number; rollCoin?: boolean } = {},
): StealResult {
  const m = options.multiplier ?? 1;
  if (Math.random() < caughtChance(st, node)) {
    summary.caught++;
    if (options.rollCoin !== false) rollLuckyCoin(st, summary, 1, mark.tier);
    return { caught: true, gold: 0, finds: [] };
  }
  // The mark's mastery sometimes doubles the gold (v0.24.0).
  const masteryDoubled = Math.random() < doubleHaulChance(st, 'thieving', node);
  if (masteryDoubled) summary.masteryDoubled++;
  const gold = rollGold(mark) * m * (masteryDoubled ? 2 : 1);
  addItem(st, GOLD_ID, gold, summary);
  const finds: StealResult['finds'] = [];
  for (const find of mark.finds) {
    const got = rollFind(st, find);
    if (!got) continue;
    addItem(st, got.key, got.qty, summary);
    finds.push(got);
    if (find.chance < 1 / 15) summary.rareFinds.push(got.key);
  }
  st.stats.steals++;
  summary.steals++;
  addXp(st, 'thieving', node.xp * m, summary);
  finishAction(st, summary, masteryKey('thieving', node.id), node.durationMs / 1000, node.xp, GATHERING.thieving.trains, {
    attributeMultiplier: m,
    rollCoin: options.rollCoin,
    tier: mark.tier,
  });
  return { caught: false, gold, finds };
}

/**
 * What still has to happen before a gathering spot can be worked idly, whatever the skill level: a short
 * line for its card and a sentence for a message. Null once it's unlocked.
 */
export function spotLock(state: GameState, skillId: GatheringSkillId, node: GatherNode): { short: string; long: string } | null {
  const town = node.mark?.townId ? TOWN_BY_ID[node.mark.townId] : undefined;
  if (town) return townOpen(state, town) ? null : { short: `In ${town.name} (Exploration ${town.unlockLevel})`, long: townClosedText(town) };
  const boss = node.mark?.bossId ? ENEMIES[node.mark.bossId] : undefined;
  if (boss) {
    const name = boss.name.startsWith('The ') ? boss.name : `the ${boss.name}`;
    return state.bossesBeaten.includes(boss.id) ? null : { short: `Beat ${name} first`, long: `Beat ${name} in this life to get into ${node.mark!.the}.` };
  }
  const key = gatherFindKey(skillId, node.id);
  if (isFound(state, key)) return null;
  const area = areaForFind(key);
  if (!area) return { short: 'Found in a later area', long: `${node.name} is found in a later area.` };
  const count = [foundCount(state, key), areaFindsNeeded(state, area)];
  // A spot can be in two areas of its region (v0.23.0).
  const where = areaNamesForFind(key);
  return {
    short: `Found ${count.join(' / ')} exploring ${where}`,
    long: node.mark
      ? `Meet ${node.mark.the} while exploring ${where} to rob them here (${count.join('/')}).`
      : `Find ${node.name} while exploring ${where} to gather it here (${count.join('/')}).`,
  };
}

/** Why a gathering spot can't be worked idly yet (not unlocked, or level too low), or null. */
export function gatherBlockedReason(state: GameState, skillId: GatheringSkillId, node: GatherNode): string | null {
  const lock = spotLock(state, skillId, node);
  if (lock) return lock.long;
  const level = levelForXp(state.skills[skillId].xp);
  if (level < node.level) return `You need ${SKILLS[skillId].name} level ${node.level} for ${node.name}.`;
  return null;
}

/** One gathering action's time, after that spot's mastery speed-up, the skill's tool, its planet and Quick Hands. */
export function gatherDurationMs(state: GameState, skillId: GatheringSkillId, node: GatherNode): number {
  const mastery = masterySpeedMultiplier(masteryLevel(state.mastery[masteryKey(skillId, masteryNodeId(node))] ?? 0));
  return node.durationMs * mastery * toolMultiplier(state, skillId) * planetSpeed(state, skillId) * quickHandsMultiplier(state);
}

/** How long a thief who was just caught robbing a mark lies low: as long as the try took, or half with Magpie's help. */
export function lieLowMs(state: GameState, node: GatherNode): number {
  return gatherDurationMs(state, 'thieving', node) * lieLowShare(state);
}

/** One craft's time, after the recipe's mastery (v0.24.0), the skill's planet and Quick Hands. */
export function craftDurationMs(state: GameState, skillId: CraftingSkillId, recipe: Recipe): number {
  const mastery = masterySpeedMultiplier(masteryLevel(state.mastery[masteryKey(skillId, recipe.id)] ?? 0));
  return recipe.durationMs * mastery * planetSpeed(state, skillId) * quickHandsMultiplier(state);
}

/** Chance that a recipe's mastery keeps the materials: 0.5% per level (v0.24.0). */
export function keepMaterialsChance(state: GameState, skillId: CraftingSkillId, recipe: Recipe): number {
  return masteryLevel(state.mastery[masteryKey(skillId, recipe.id)] ?? 0) * KEEP_MATERIALS_PER_LEVEL;
}

/** One look at a planet's time, after that planet's mastery, Zenith and Quick Hands. */
export function studyMs(state: GameState, planet: PlanetDef): number {
  const mastery = masterySpeedMultiplier(masteryLevel(state.mastery[masteryKey('astrology', planet.id)] ?? 0));
  return planet.durationMs * mastery * planetSpeed(state, 'astrology') * quickHandsMultiplier(state);
}

function describeGathering(state: GameState, skillId: GatheringSkillId, target: string): ActionInfo | null {
  const node = findNode(skillId, target);
  if (!node) return null;
  const skill = SKILLS[skillId];
  const key = masteryKey(skillId, node.id);
  const mark = node.mark;

  return {
    durationMs: gatherDurationMs(state, skillId, node),
    label: `${skill.verb} ${mark ? mark.the : node.name}`,
    sprite: node.sprite,
    masteryKey: key,
    blockedReason: gatherBlockedReason(state, skillId, node),
    complete(st, summary) {
      if (!mark) {
        gatherRewards(st, skillId, node, summary);
        return;
      }
      if (!stealRewards(st, node, mark, summary).caught || !st.action) return;
      // Caught: the mark hits back (v0.22.0). A beaten thief goes back to camp to rest; otherwise they lie low for
      // as long as the try took, so the next one starts that far behind.
      if (takeStealHit(st, node, summary, [])) {
        st.action = null;
        summary.stopped = `${capitalize(mark.the)} caught you and beat you. Your hero went back to camp to rest. Nothing was lost.`;
        return;
      }
      st.action.progressMs = -lieLowMs(st, node);
    },
  };
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Studying a planet (Astrology): Starlight every time, and now and then a Moonlight. */
function describeStudy(state: GameState, target: string): ActionInfo | null {
  const planet = PLANET_BY_ID[target];
  if (!planet) return null;
  const key = masteryKey('astrology', planet.id);
  const level = levelForXp(state.skills.astrology.xp);
  return {
    durationMs: studyMs(state, planet),
    label: `${SKILLS.astrology.verb} ${planet.name}`,
    sprite: planet.sprite,
    masteryKey: key,
    blockedReason: level < planet.level ? `You need ${SKILLS.astrology.name} level ${planet.level} to study ${planet.name}.` : null,
    complete(st, summary) {
      const twice = hasPlanet(st, 'astrology', 'major1') && Math.random() < SECOND_CHANCE;
      if (twice) summary.sky.extra++;
      addItem(st, STARLIGHT_ID, planet.starlight * (twice ? 2 : 1), summary);
      if (Math.random() < moonChance(st, planet)) {
        addItem(st, MOONLIGHT_ID, 1, summary);
        summary.rareFinds.push(MOONLIGHT_ID);
      }
      addXp(st, 'astrology', planet.xp, summary);
      finishAction(st, summary, key, planet.durationMs / 1000, planet.xp, STUDY_TRAINS, { tier: tierForLevel(planet.level) });
    },
  };
}

/** Raising a camp building to its next level. It's done once, so the hero stops when it's finished. */
function describeBuilding(state: GameState, id: BuildingId): ActionInfo {
  const def = BUILDING_BY_ID[id];
  const level = Math.min(BUILDING_LEVELS, state.camp[id] + 1);
  return {
    durationMs: buildingDurationMs(def, level) * planetSpeed(state, 'construction') * quickHandsMultiplier(state),
    label: `Building ${def.name} (level ${level})`,
    sprite: buildingSprite(id, level),
    masteryKey: null,
    blockedReason: buildProblem(state, id),
    complete(st, summary) {
      const xp = buildingXp(def, level);
      for (const input of buildingCost(st, def, level)) removeItem(st, input.itemId, input.qty, summary);
      st.camp[id] = level;
      st.stats.campBuilt[id] = Math.max(st.stats.campBuilt[id], level);
      summary.built.push({ id, level });
      addXp(st, 'construction', xp, summary);
      finishAction(st, summary, null, buildingDurationMs(def, level) / 1000, xp, CRAFTING.construction.trains, { tier: level });
      st.action = null;
    },
  };
}

/** Crafts whose planet can save the materials. */
const THRIFTY: CraftingSkillId[] = ['tailoring', 'leatherworking', 'smithing', 'woodworking'];

/** Chance a dish burns at a Cooking level, after Kettle's help. */
export function burnChanceNow(state: GameState, recipeLevel: number): number {
  return burnChance(levelForXp(state.skills.cooking.xp), recipeLevel) * (hasPlanet(state, 'cooking', 'major1') ? BURN_MULTIPLIER : 1);
}

function describeCrafting(state: GameState, skillId: CraftingSkillId, target: string): ActionInfo | null {
  if (skillId === 'construction' && isBuildingId(target)) return describeBuilding(state, target);
  const def = CRAFTING[skillId];
  const recipe = findRecipe(skillId, target);
  if (!recipe) return null;
  const skill = SKILLS[skillId];
  const key = masteryKey(skillId, recipe.id);
  const level = levelForXp(state.skills[skillId].xp);
  const missing = recipe.inputs.find((input) => (state.inventory[input.itemId] ?? 0) < input.qty);

  let blockedReason: string | null = null;
  if (level < recipe.level) blockedReason = `You need ${skill.name} level ${recipe.level} for ${recipe.name}.`;
  else if (missing) {
    blockedReason = `Out of ${ITEMS[missing.itemId]?.name ?? missing.itemId}: ${recipe.name} needs ${missing.qty}.`;
  }

  return {
    // Crafting mastery improves quality, healing and the like, and since v0.24.0 speed too.
    durationMs: craftDurationMs(state, skillId, recipe),
    label: `${skill.verb} ${recipe.name}`,
    sprite: recipe.sprite,
    masteryKey: key,
    blockedReason,
    complete(st, summary) {
      const masteryNow = masteryLevel(st.mastery[key] ?? 0);
      // A skill potion that helps this craft (v0.25.0): drunk now if none is active.
      const potion = useSkillPotion(st, skillId, summary);
      // The recipe's mastery (v0.24.0) and the Workbench sometimes save the materials, all of them, whatever comes of
      // the craft.
      if (Math.random() < keepMaterialsChance(st, skillId, recipe)) summary.masteryKept++;
      else if (Math.random() < campBonus(st, 'workbench')) summary.camp.saved++;
      else if (THRIFTY.includes(skillId) && hasPlanet(st, skillId, 'major2') && Math.random() < SAVE_CHANCE) summary.sky.saved++;
      else {
        for (const input of recipe.inputs) removeItem(st, input.itemId, input.qty, summary);
        // Magpie sometimes brings the gem or essence back.
        const precious = skillId === 'jewelcrafting' && hasPlanet(st, skillId, 'major2') ? recipe.inputs.find((i) => ['gems', 'treasure', 'essence'].includes(ITEMS[i.itemId]?.category)) : undefined;
        if (precious && Math.random() < SECOND_CHANCE) {
          addItem(st, precious.itemId, precious.qty, summary);
          summary.sky.extra++;
        }
      }

      // An Angler's Brew lowers the burn chance by 5 points per step.
      const burn = Math.max(0, burnChanceNow(st, recipe.level) - SKILL_POTION.burnPoints * potionSteps(potion, 'angler'));
      if (def.burns && Math.random() < burn) {
        addItem(st, BURNT_FISH_ID, 1, summary);
        summary.burnt++;
      } else {
        // A Forgefire Tonic rolls Smithing's quality as if mastery were 5 levels higher per step.
        const tonic = skillId === 'smithing' ? SKILL_POTION.qualityLevels * potionSteps(potion, 'forgefire') : 0;
        // Only gear rolls a quality: leather, fur cloth and studs (v0.25.0) are plain materials.
        const quality = def.masteryEffect === 'quality' && ITEMS[recipe.outputId]?.gear ? rollQuality(qualityMastery(st, skillId, masteryNow) + tonic) : 'common';
        const made = itemKey(recipe.outputId, quality);
        // A free extra one: the Cookfire's portion, or plank and brick mastery.
        const portion = skillId === 'cooking' && Math.random() < campBonus(st, 'cookfire');
        if (portion) summary.camp.portions++;
        const extra = portion || (def.masteryEffect === 'extra' && Math.random() < masteryNow * EXTRA_CHANCE_PER_LEVEL);
        // A second brew, plank or brick from the skill's planet.
        const second = (skillId === 'alchemy' || skillId === 'construction') && hasPlanet(st, skillId, 'major1') && Math.random() < SECOND_CHANCE;
        if (second) summary.sky.extra++;
        // Planks, studs, vials and flasks come several to a craft (v0.25.0).
        const made_ = (1 + (extra ? 1 : 0) + (second ? 1 : 0)) * (recipe.outputQty ?? 1);
        addItem(st, made, made_, summary);
        // Brews made under a Gatherer's Draught last longer when they're used.
        if (skillId === 'alchemy') noteLongBrews(st, made, made_, potionSteps(potion, 'gatherer'));
        addXp(st, skillId, recipe.xp, summary);
        if (quality === 'superior' || quality === 'masterwork') summary.notableCrafts.push(made);
        if (quality === 'masterwork') st.stats.masterworks++;
      }
      finishAction(st, summary, key, recipe.durationMs / 1000, recipe.xp, def.trains, { tier: tierForLevel(recipe.level) });
    },
  };
}

export function describeAction(state: GameState, action: ActiveAction): ActionInfo | null {
  if (isGatheringSkill(action.skill)) return describeGathering(state, action.skill, action.target);
  if (isCraftingSkill(action.skill)) return describeCrafting(state, action.skill, action.target);
  if (action.skill === 'astrology') return describeStudy(state, action.target);
  return null;
}

/** Display name and sprite for a mastery key, or null if the key is unknown. */
export function describeMasteryKey(key: string): { name: string; sprite: SpriteId } | null {
  const [skill, target] = key.split(':');
  if (skill === 'combat' && target) {
    const enemy = ENEMIES[target];
    return enemy ? { name: enemy.name, sprite: enemy.sprite } : null;
  }
  if (skill === 'spell' && target) {
    const spell = SPELL_BY_ID[target];
    return spell ? { name: spell.name, sprite: spell.sprite } : null;
  }
  if (skill === 'exploration' && target) {
    const area = exploreArea(target);
    return area ? { name: area.name, sprite: area.art } : null;
  }
  if (skill === 'farming' && target) {
    const crop = CROP_BY_ID[target];
    return crop ? { name: crop.name, sprite: crop.sprite } : null;
  }
  if (skill === 'husbandry' && target) {
    const animal = RAISED_BY_ID[target];
    return animal ? { name: animal.name, sprite: animal.sprite } : null;
  }
  if (skill === 'astrology' && target) {
    const planet = PLANET_BY_ID[target];
    return planet ? { name: planet.name, sprite: planet.sprite } : null;
  }
  if (skill === 'class') return isClassId(target) ? { name: CLASS_BY_ID[target].name, sprite: CLASS_BY_ID[target].sprite } : null;
  if (!target || !(ACTION_SKILL_IDS as string[]).includes(skill)) return null;
  const id = skill as GatheringSkillId | CraftingSkillId;
  if (isGatheringSkill(id)) {
    const node = findNode(id, target);
    return node ? { name: node.name, sprite: node.sprite } : null;
  }
  if (!isCraftingSkill(id)) return null;
  const recipe = findRecipe(id, target);
  if (!recipe) return null;
  return { name: ITEMS[recipe.outputId]?.name ?? recipe.name, sprite: recipe.sprite };
}
