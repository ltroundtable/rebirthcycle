// Pace bot (Milestone 8). Run it with:
//   node_modules/.bin/rolldown scripts/pacebot.ts --platform node --format esm -o pacebot.mjs
//   node pacebot.mjs <max hours=200> <runs=1> <stop at Drake 1|0> <explore minutes=30> <train minutes=20> [life2|life3]
// See PACE-REPORT.md for what it found.
//
// Pace bot (Milestone 8): plays a first life from a new game to the first Cinder Drake win, headless,
// and records when things happen. A simple, sensible player that checks in often:
//   each cycle: equip the best gear -> craft one upgrade if it can -> keep food stocked ->
//   one 20-minute training block if better gear is locked behind a skill or attribute -> explore 30 min.
import { Game } from '../src/game/game';
import { newGame, GEAR_SLOTS, type GameState } from '../src/game/state';
import { levelForXp, xpForLevel } from '../src/game/xp';
import { masteryLevel } from '../src/game/mastery';
import { attributeLevel } from '../src/game/attributes';
import { heroStats, maxHp, spellUnlocked } from '../src/game/combat';
import { explorationLevel, areaUnlocked, eliteAppears, eliteWins } from '../src/game/explore';
import { areaCharted, isFound } from '../src/game/finds';
import { gatherBlockedReason } from '../src/game/actions';
import { ELITE_WINS_FOR_BOSS_AREA, EXPLORE_AREAS, gatherFindKey, regionAreas, type ExploreAreaDef } from '../src/game/data/exploration';
import { GATHERING, type GatherNode } from '../src/game/data/gathering';
import { CRAFTING, type Recipe } from '../src/game/data/crafting';
import { ATTACK_SPELLS, SUPPORT_SPELLS } from '../src/game/data/spells';
import { ITEMS } from '../src/game/data/items';
import { itemView, gearStats } from '../src/game/itemInfo';
import { baseIdOf, parseItemKey } from '../src/game/quality';
import { enchantLevel } from '../src/game/enchant';
import { ENCHANT_BY_ID } from '../src/game/data/enchantments';
import { essenceId } from '../src/game/data/jewelry';
import { BUILDING_LEVELS, BUILDINGS, buildingSkillLevel, PLANK_ID } from '../src/game/data/construction';
import { ANIMALS_RAISED, CROPS, MEAL_RECIPES } from '../src/game/data/growing';
import { penCount, plotCount } from '../src/game/growing';
import { TRAINED_ATTRIBUTE_IDS, type TrainedAttributeId } from '../src/game/data/attributes';
import { SKILL_IDS, type GatheringSkillId, type CraftingSkillId, type SkillId } from '../src/game/data/skills';
import { REGIONS } from '../src/game/data/combat';
import { caughtChance } from '../src/game/steal';
import { goldHeld, saleNeedsCare, sellValue, townOpen } from '../src/game/town';
import { TOOL_PRICES, TOWNS, toolName } from '../src/game/data/towns';
import { performRebirth, rebirthError } from '../src/game/rebirth';
import { MOONLIGHT_ID, PLANET_UPGRADES, PLANETS, STARLIGHT_ID } from '../src/game/data/astrology';
import { CLASS_BY_ID, isClassId, type ClassId } from '../src/game/data/classes';
import { attuneChoices, canAfford, classLevel, enchantCost, holdsClassGear, planetLock, starCount, starLock } from '../src/game/stars';
import { buildingCost } from '../src/game/buildings';
import type { UpgradeId } from '../src/game/data/rebirth';
import type { GearSlot } from '../src/game/data/items';

const CHUNK = 30_000;
const MAX_HOURS = Number(process.argv[2] ?? 200);
const EXPLORE_MS = Number(process.argv[5] ?? 30) * 60_000;
const TRAIN_MS = Number(process.argv[6] ?? 20) * 60_000;
const STOP_AT_DRAKE = (process.argv[4] ?? '1') === '1';
const FOOD_TARGET = 80;
// Test caps: the best gear tier (1 Copper/Pine ... 5) and fish tier (1 Shiner ... 5) the bot may use.
const MAX_GEAR_TIER = Number(process.env.PACE_MAX_GEAR_TIER ?? 5);
const MAX_FISH_TIER = Number(process.env.PACE_MAX_FISH_TIER ?? 5);
// PACE_JEWELRY=0 makes the bot ignore rings, amulets and gear enchantments (v0.16.0).
const USE_JEWELRY = (process.env.PACE_JEWELRY ?? '1') === '1';

// PACE_CAMP=0 makes the bot never build anything at camp (v0.18.0).
const USE_CAMP = (process.env.PACE_CAMP ?? '1') === '1';
// PACE_FARM=0 makes it skip the Garden, the Pasture and everything that comes from them (v0.19.0).
const USE_FARM = USE_CAMP && (process.env.PACE_FARM ?? '1') === '1';
// Towns (v0.20.0). PACE_TOWN=0 skips selling and shopping. PACE_STEAL=N steals for one training block every N
// cycles while there's a tool left to buy (0, the default, never steals).
const USE_TOWN = (process.env.PACE_TOWN ?? '1') === '1';
const STEAL_EVERY = Number(process.env.PACE_STEAL ?? 0);
// Astrology and classes (v0.21.0). PACE_CLASSES lists a class per life ("" for none). PACE_STUDY=N studies for one
// training block every N cycles while there's an upgrade it wants (0, the default, never studies).
const LIFE_CLASSES = (process.env.PACE_CLASSES ?? 'warrior,rogue,guardian').split(',');
const STUDY_EVERY = Number(process.env.PACE_STUDY ?? 0);
/** Skills it buys planet upgrades for, in the order it uses them most. PACE_PLANETS=0 saves all light for the class. */
const PLANET_ORDER: SkillId[] = (process.env.PACE_PLANETS ?? '1') === '1' ? ['exploration', 'cooking', 'fishing', 'mining', 'smithing', 'woodcutting', 'construction', 'extracting', 'foraging'] : [];
// The bot doesn't put trophies up, so it doesn't build the Trophy Hall (v0.26.0).
const CAMP_PLAN = BUILDINGS.filter((b) => b.id !== 'trophy_hall' && (USE_FARM || (b.id !== 'garden' && b.id !== 'pasture')));

type Kind = 'explore' | 'gather' | 'craft' | 'rest';
interface Step { kind: Kind; label: string; skill?: SkillId; start(): string | null; done(): boolean; end?(): void }

const gatherSource: Record<string, { skill: GatheringSkillId; node: GatherNode }> = {};
for (const skill of Object.keys(GATHERING) as GatheringSkillId[]) for (const node of GATHERING[skill].nodes) {
  if (node.mark || node.exploreOnly) continue; // stealing has its own step; stone and sand spots are exploring only
  // The first (lowest-tier) spot that gives it: since v0.25.0 several animals share a hide weight.
  gatherSource[node.itemId] ??= { skill, node };
  // Bonus items (fur, meat, toxic plants, fibre) come from the same spot.
  for (const b of node.bonuses ?? []) gatherSource[b.itemId] ??= { skill, node };
}

/** 1 for tier-1 materials (Pine, Copper, Shiner) up to 5. */
const itemTier = (itemId: string) => {
  const src = gatherSource[itemId];
  return src ? src.node.tier : 1;
};
const recipeTier = (r: Recipe) => Math.max(...r.inputs.map((i) => itemTier(i.itemId)));

const ALL_GEAR_RECIPES: { skill: CraftingSkillId; recipe: Recipe }[] = [
  ...CRAFTING.smithing.recipes.map((recipe) => ({ skill: 'smithing' as const, recipe })),
  ...CRAFTING.enchanting.recipes.map((recipe) => ({ skill: 'enchanting' as const, recipe })),
  ...CRAFTING.woodworking.recipes.map((recipe) => ({ skill: 'woodworking' as const, recipe })),
  ...(USE_JEWELRY ? CRAFTING.jewelcrafting.recipes.map((recipe) => ({ skill: 'jewelcrafting' as const, recipe })) : []),
];
// Gear only (v0.25.0: Smithing also makes studs).
const GEAR_RECIPES = ALL_GEAR_RECIPES.filter(({ recipe }) => ITEMS[recipe.outputId]?.gear && recipeTier(recipe) <= MAX_GEAR_TIER);
/** Food made straight from gathering. Meals need crops and animals too, so they have their own step. */
const FOOD_RECIPES = CRAFTING.cooking.recipes.filter((r) => !MEAL_RECIPES.includes(r) && itemTier(r.inputs[0].itemId) <= MAX_FISH_TIER);

export interface RunResult {
  hours: number;
  finished: boolean;
  events: { h: number; text: string }[];
  timeBy: Record<string, number>;
  falls: number;
  coinsHeld: number;
  coinsFound: number;
  achievementCoins: number;
  bossCoins: number;
  levels: Record<string, number>;
  attributes: Record<string, number>;
  gear: Record<string, string | null>;
}

export function runLife(initial?: GameState, lifeIndex = 0): RunResult & { state: GameState } {
  const start = initial ? initial.lastTick : 1_800_000_000_000;
  const s: GameState = initial ?? newGame(start);
  const game = new Game(s);
  const classId = LIFE_CLASSES[lifeIndex];
  if (isClassId(classId) && !s.heroClass) game.pickClass(classId);
  const myClass = s.heroClass ? CLASS_BY_ID[s.heroClass] : null;
  // PACE_STARS=all starts with every constellation finished: the most they could ever help.
  if (process.env.PACE_STARS === 'all') for (const c of Object.values(CLASS_BY_ID)) for (const star of c.stars) s.constellations[star.key] = true;
  const startKills = { ...s.stats.kills };
  const beat = (id: string) => (s.stats.kills[id] ?? 0) > (startKills[id] ?? 0);
  let t = 0;
  const events: { h: number; text: string }[] = [];
  const timeBy: Record<string, number> = {};
  const falls: { area: string; t: number }[] = [];
  const fallsBy: Record<string, number> = {};
  let lastStop = '';
  const seen = new Set<string>();
  const ev = (key: string, text: string) => {
    if (seen.has(key)) return;
    seen.add(key);
    events.push({ h: t / 3_600_000, text });
  };

  const lvl = (id: SkillId) => levelForXp(s.skills[id].xp);
  const attr = (id: TrainedAttributeId) => attributeLevel(s.attributes[id].xp);
  const inv = (id: string) => s.inventory[id] ?? 0;
  const canGather = (itemId: string) => {
    const src = gatherSource[itemId];
    return !!src && gatherBlockedReason(s, src.skill, src.node) === null;
  };
  const meets = (key: string) => {
    const req = itemView(key)?.def.gear?.requires;
    return !req || attr(req.attribute) >= req.level;
  };
  const scoreIn = (slot: GearSlot, key: string | null): number => {
    const prev = s.equipment[slot];
    s.equipment[slot] = key;
    const h = heroStats(s);
    // It sticks to its class's gear, once it has any.
    const suits = !myClass || myClass.slot !== slot || holdsClassGear(s, myClass);
    s.equipment[slot] = prev;
    if (slot === 'weapon' && !suits) return 0.4 * (h.damage * 1000) / h.intervalMs;
    if (slot === 'offhand') return suits && myClass?.slot === 'offhand' ? 1000 + h.armor : h.armor;
    if (slot === 'weapon' && myClass?.slot === 'offhand' && key && itemView(key)?.def.gear?.twoHanded) return 0.4 * (h.damage * 1000) / h.intervalMs;
    if (slot === 'weapon') return ((h.damage * 1000) / h.intervalMs) * (1 + (key ? (gearStats(key)?.spellBonus ?? 0) : 0));
    // Rings by the weapon damage they add, amulets by max HP.
    if (slot === 'ring') return (0.8 + h.accuracy) * (1 + h.extraAttack) * (1 + h.critChance * (h.critMultiplier - 1));
    if (slot === 'amulet') return h.maxHp;
    return h.armor;
  };

  /** Keeps Sharpness on the weapon and Protection on armor, at the best tier it can: enchants now, or gathers the essence. */
  function enchantStep(): Step | null {
    if (!USE_JEWELRY) return null;
    if (lvl('enchanting') < 3) {
      const wand = CRAFTING.enchanting.recipes[0];
      return recipeDoable('enchanting', wand) && inv('pine_log') >= 10 ? craftStep('enchanting', wand, 5) : null;
    }
    for (const slot of ['weapon', 'body', 'helmet', 'boots'] as GearSlot[]) {
      const key = s.equipment[slot];
      const def = ENCHANT_BY_ID[slot === 'weapon' ? 'sharp' : 'protect'];
      if (!key) continue;
      const tier = [3, 2, 1].find((n) => lvl('enchanting') >= enchantLevel(def, n) && canGather(essenceId(n)));
      if (!tier || (itemView(key)?.enchant?.tier ?? 0) >= tier) continue;
      if (inv(essenceId(tier)) < enchantCost(s)) return gatherStep(essenceId(tier), enchantCost(s));
      if (game.enchantGear({ worn: slot }, def.id, tier) === null) ev(`enchant:${slot}:${tier}`, `${def.name} ${tier} on ${key}`);
    }
    return null;
  }

  function equipBest(): void {
    for (const slot of GEAR_SLOTS) {
      let best = s.equipment[slot];
      let bestScore = scoreIn(slot, best);
      for (const key of Object.keys(s.inventory)) {
        const gear = itemView(key)?.def.gear;
        if (!gear || gear.slot !== slot || !meets(key)) continue;
        const sc = scoreIn(slot, key);
        if (sc > bestScore + 1e-9) { best = key; bestScore = sc; }
      }
      if (best && best !== s.equipment[slot]) game.equip(best);
    }
    const w = s.equipment.weapon ? parseItemKey(s.equipment.weapon).baseId : null;
    for (const slot of ['ring', 'amulet'] as GearSlot[]) if (s.equipment[slot]) ev(`${slot}:${baseIdOf(s.equipment[slot]!)}`, `Wears ${itemView(s.equipment[slot]!)?.name}`);
    if (w) ev(`weapon:${w}`, `Equips ${ITEMS[w]?.name}`);
    const armorTiers = ['helmet', 'body', 'boots'].map((slot) => (s.equipment[slot as GearSlot] ? parseItemKey(s.equipment[slot as GearSlot]!).baseId.split('_')[0] : null));
    if (armorTiers.every((m) => m && m === armorTiers[0])) ev(`armor:${armorTiers[0]}`, `Full ${armorTiers[0]} armor`);
  }

  function setSpellsAndFood(): void {
    const atk = ATTACK_SPELLS.filter((sp) => spellUnlocked(s, sp)).pop();
    const sup = SUPPORT_SPELLS.filter((sp) => spellUnlocked(s, sp)).pop();
    if (atk && s.combatSettings.attackSpell !== atk.id) game.setSpell('attack', atk.id);
    if (sup && s.combatSettings.supportSpell !== sup.id) game.setSpell('support', sup.id);
    const foods = Object.keys(s.inventory).filter((k) => ITEMS[k]?.food && inv(k) > 0);
    // The most healing for a trip: a good food isn't worth much with only a few in the Bank.
    const worth = (k: string) => ITEMS[k].food!.heals * Math.min(60, inv(k));
    foods.sort((a, b) => worth(b) - worth(a));
    game.setFood(foods[0] ?? null);
    game.setEatBelow(0.5);
  }

  // ---- The stars ----
  const studied: { starlight: number; moonlight: number } = { starlight: 0, moonlight: 0 };
  /** Everything it would buy with light, best first: Exploration, its constellation, then the skills it uses. */
  function wishes(): { key: string; star: boolean; price: { itemId: typeof STARLIGHT_ID | typeof MOONLIGHT_ID; qty: number } }[] {
    const planet = (skill: SkillId) => PLANET_UPGRADES[skill].filter((u) => !s.planets[u.key] && (planetLock(s, u.key) === null || u.major && lvl('astrology') >= PLANETS.find((p) => p.skills.includes(skill))!.level)).map((u) => ({ key: u.key, star: false, price: u.price }));
    const mine = (myClass?.stars ?? []).filter((x) => !s.constellations[x.key] && (starLock(s, x.key) === null)).map((x) => ({ key: x.key, star: true, price: x.price }));
    const [first, ...rest] = PLANET_ORDER;
    return [...(first ? planet(first) : []), ...mine, ...rest.flatMap(planet)];
  }
  /** Attunes, spends light, and now and then studies the best planet for a while. */
  function starStep(): Step | null {
    const best = attuneChoices(s).sort((a, b) => starCount(s, b) - starCount(s, a))[0];
    if (best && s.attuned !== best && game.attune(best) === null) ev(`attune:${best}`, `Attunes to the ${CLASS_BY_ID[best].constellation} (${starCount(s, best)} upgrades)`);
    for (const light of [STARLIGHT_ID, MOONLIGHT_ID]) for (;;) {
      const next = wishes().find((w) => w.price.itemId === light);
      if (!next || !canAfford(s, next.price)) break;
      if ((next.star ? game.buyStar(next.key) : game.buyPlanet(next.key)) !== null) break;
      studied[light] += next.price.qty;
      ev(`buy:${next.key}`, `Buys ${next.key}`);
    }
    if (!STUDY_EVERY || !wishes().length || studyCycle === cycle || cycle % STUDY_EVERY) return null;
    studyCycle = cycle;
    const planet = [...PLANETS].reverse().find((p) => lvl('astrology') >= p.level)!;
    let until = 0;
    return {
      kind: 'gather', skill: 'astrology', label: `study ${planet.id}`,
      start: () => { until = t + TRAIN_MS; return game.startAction('astrology', planet.id); },
      done: () => t >= until || !s.action,
      end: () => game.stopAction(),
    };
  }

  // ---- Towns ----
  const trade: Record<string, number> = { sold: 0, stolen: 0, tools: 0, gems: 0 };
  const TOOL_ORDER: GatheringSkillId[] = ['thieving', 'mining', 'fishing', 'woodcutting', 'foraging', 'extracting', 'hunting'];
  /** Sells spare gear, treasure and big piles, then buys the gem for a ring it wants and the best tools it can. */
  function townStep(): Step | null {
    if (!USE_TOWN || !townOpen(s, TOWNS[0])) return null;
    const wanted = new Set(GEAR_RECIPES.filter(({ recipe }) => better(recipe)).flatMap(({ recipe }) => recipe.inputs.map((i) => i.itemId)));
    for (const key of Object.keys(s.inventory)) {
      const def = ITEMS[baseIdOf(key)];
      if (!def || def.category === 'special' || def.food || def.potion || def.poison || sellValue(key) <= 0) continue;
      // Gear: anything it won't wear later. Gems and treasure: one to spare if a ring needs it.
      if (def.gear && (saleNeedsCare(key) || !meets(key) || scoreIn(def.gear.slot, key) > scoreIn(def.gear.slot, s.equipment[def.gear.slot]))) continue;
      const keep = def.gear || def.category === 'trophies' || def.category === 'goods' ? 0 : def.category === 'gems' || def.category === 'treasure' ? (wanted.has(def.id) ? 2 : 0) : 150;
      const n = inv(key) - keep;
      if (n <= 0) continue;
      const r = game.sell(key, n);
      if ('gold' in r) trade.sold += r.gold;
    }
    // The gem for the best ring it could wear, if a shop has it and there's plenty of gold.
    const ring = GEAR_RECIPES.filter(({ skill, recipe }) => ITEMS[recipe.outputId].gear!.slot === 'ring' && lvl(skill) >= recipe.level && meets(recipe.outputId) && better(recipe)).sort((a, b) => scoreIn('ring', b.recipe.outputId) - scoreIn('ring', a.recipe.outputId))[0];
    for (const i of ring?.recipe.inputs ?? []) {
      const town = TOWNS.find((x) => townOpen(s, x) && x.goods.some((g) => g.itemId === i.itemId));
      const price = town?.goods.find((g) => g.itemId === i.itemId)?.price ?? Infinity;
      if (inv(i.itemId) < i.qty && goldHeld(s) >= price * 1.5 && game.buyGoods(town!.id, i.itemId, 1) === null) { trade.gems += price; ev(`gem:${i.itemId}:${ring.recipe.id}`, `Buys a ${ITEMS[i.itemId].name} for ${ring.recipe.name}`); }
    }
    let next: { skill: GatheringSkillId; tier: number } | null = null;
    for (;;) {
      next = null;
      for (const town of [...TOWNS].reverse()) {
        const skill = townOpen(s, town) ? TOOL_ORDER.find((k) => s.tools[k] < town.tier && (k !== 'thieving' || STEAL_EVERY > 0)) : undefined;
        if (skill) { next = { skill, tier: town.tier }; break; }
      }
      if (!next || game.buyTool(next.skill, next.tier) !== null) break;
      trade.tools += TOOL_PRICES[next.tier - 1];
      ev(`tool:${next.skill}${next.tier}`, `Buys the ${toolName(next.skill, next.tier)} (Thieving ${lvl('thieving')})`);
      if (TOOL_ORDER.every((k) => s.tools[k] >= next!.tier || (k === 'thieving' && !STEAL_EVERY))) ev(`alltools${next.tier}`, `All tier ${next.tier} tools`);
    }
    if (!STEAL_EVERY || !next || stealCycle === cycle || cycle % STEAL_EVERY) return null;
    stealCycle = cycle;
    const perHour = (n: GatherNode) => { const c = caughtChance(s, n); return ((1 - c) * (n.mark!.gold[0] + n.mark!.gold[1])) / (1 + c) / n.durationMs; };
    const best = GATHERING.thieving.nodes.filter((n) => gatherBlockedReason(s, 'thieving', n) === null).sort((a, b) => perHour(b) - perHour(a))[0];
    if (!best) return null;
    let until = 0, before = 0;
    return {
      kind: 'gather', skill: 'thieving', label: `rob ${best.id}`,
      start: () => { until = t + TRAIN_MS; before = goldHeld(s); return game.startAction('thieving', best.id); },
      done: () => t >= until || !s.action,
      end: () => { trade.stolen += goldHeld(s) - before; game.stopAction(); },
    };
  }

  // ---- Steps ----
  const gatherStep = (itemId: string, qty: number): Step => {
    const src = gatherSource[itemId];
    return {
      kind: 'gather', skill: src.skill, label: `gather ${itemId} to ${qty}`,
      start: () => game.startAction(src.skill, src.node.id),
      done: () => inv(itemId) >= qty || !s.action,
      end: () => game.stopAction(),
    };
  };
  const craftStep = (skill: CraftingSkillId, recipe: Recipe, times: number): Step => {
    const first = recipe.inputs[0];
    let startCount = 0;
    return {
      kind: 'craft', skill, label: `${skill} ${recipe.id} x${times}`,
      start: () => { startCount = inv(first.itemId); return game.startAction(skill, recipe.id); },
      done: () => startCount - inv(first.itemId) >= first.qty * times || !s.action,
      end: () => game.stopAction(),
    };
  };
  const gatherFor = (recipe: Recipe, times: number): Step[] =>
    recipe.inputs.filter((i) => inv(i.itemId) < i.qty * times).map((i) => gatherStep(i.itemId, i.qty * times));
  /**
   * The camp: works on the next building in order (every level 1, then every level 2…), one per plan, once
   * all its materials' spots are unlocked. Planks come first if the Construction level is short.
   */
  function campSteps(): Step[] | null {
    if (!USE_CAMP) return null;
    for (let level = 1; level <= BUILDING_LEVELS; level++) {
      const def = CAMP_PLAN.find((b) => s.camp[b.id] < level);
      if (!def) continue;
      const recipes = CRAFTING.construction.recipes;
      // v0.25.0: one Plank for every wood, and better wood gives more, so it saws the best wood it can.
      const usable = (r: Recipe) => lvl('construction') >= r.level && canGather(r.inputs[0].itemId);
      const made = (itemId: string) => (itemId === PLANK_ID ? [...recipes].reverse().find((r) => r.outputId === PLANK_ID && usable(r)) : undefined) ?? recipes.find((r) => r.outputId === itemId);
      const inputs = buildingCost(s, def, level);
      if (!inputs.every((i) => canGather(made(i.itemId)?.inputs[0].itemId ?? i.itemId))) return null;
      const steps: Step[] = [];
      const make = (recipe: Recipe, times: number) => {
        const times2 = Math.ceil(times);
        steps.push(...gatherFor(recipe, times2), craftStep('construction', recipe, times2));
      };
      const short = xpForLevel(buildingSkillLevel(def, level)) - s.skills.construction.xp;
      // The last tier's planks if this one's aren't unlocked yet.
      const plank = [...recipes].reverse().find((r) => r.outputId === PLANK_ID && usable(r))!;
      // Crafts needed, not items: a craft can make several (Planks).
      const needed = inputs.map((i) => {
        const recipe = made(i.itemId);
        return { recipe, itemId: i.itemId, count: Math.ceil(Math.max(0, i.qty - inv(i.itemId)) / (recipe?.outputQty ?? 1)) };
      });
      const planned = needed.reduce((sum, n) => sum + (n.recipe && lvl('construction') >= n.recipe.level ? n.recipe.xp * n.count : 0), 0);
      if (short > planned) {
        make(plank, (short - planned) / plank.xp);
        return steps;
      }
      for (const n of needed) {
        if (!n.count) continue;
        if (n.recipe) make(n.recipe, n.count);
        else steps.push(gatherStep(n.itemId, inputs.find((i) => i.itemId === n.itemId)!.qty));
      }
      steps.push({
        kind: 'craft', skill: 'construction', label: `build ${def.id} ${level}`,
        start: () => game.startAction('construction', def.id),
        done: () => !s.action,
        end: () => { if (s.camp[def.id] >= level) ev(`camp:${def.id}:${level}`, `Builds ${def.name} ${level} (Construction ${lvl('construction')})`); },
      });
      return steps;
    }
    return null;
  }

  const restStep = (): Step => ({ kind: 'rest', label: 'rest', start: () => null, done: () => s.hero.hp >= maxHp(s) - 0.01 });
  /** Explores for up to 30 minutes, or (v0.24.0) until `working` says there's nothing left to do there. */
  const exploreStep = (areaId: string, working?: () => boolean): Step => {
    let until = 0;
    return {
      kind: 'explore', label: `explore ${areaId}`,
      start: () => { until = t + EXPLORE_MS; return game.startExplore(areaId); },
      done: () => {
        if (!s.explore) {
          falls.push({ area: areaId, t });
          const by = lastStop.match(/defeated by (.+?) and/)?.[1] ?? 'unknown';
          fallsBy[by] = (fallsBy[by] ?? 0) + 1;
          ev(`fall:${falls.length}`, `Falls in ${areaId} to ${by} (HP ${maxHp(s)}, ${s.equipment.weapon}, armor ${['helmet', 'body', 'boots'].filter((k) => s.equipment[k as GearSlot]).length}/3, food ${s.combatSettings.foodKey ? inv(s.combatSettings.foodKey) : 0})`);
          return true;
        }
        return t >= until || (working !== undefined && !working());
      },
      end: () => { if (s.explore) game.stopExplore(); },
    };
  };

  const recipeDoable = (skill: CraftingSkillId, r: Recipe) => lvl(skill) >= r.level && r.inputs.every((i) => inv(i.itemId) >= i.qty || canGather(i.itemId));
  const better = (r: Recipe) => {
    const slot = ITEMS[r.outputId].gear!.slot;
    return scoreIn(slot, r.outputId) > scoreIn(slot, s.equipment[slot]) * 1.0001 + 1e-9;
  };
  // Score as if the attribute requirement were met (to see what's worth unlocking).
  const betterIgnoringReq = better;

  function plan(): Step[] {
    equipBest();
    setSpellsAndFood();
    const steps: Step[] = [];
    const town = townStep();
    if (town) return [town];
    const star = starStep();
    if (star) return [star];
    const enchant = enchantStep();
    if (enchant) return [enchant];

    // 1. A gear upgrade we can make now.
    const ups = GEAR_RECIPES.filter(({ skill, recipe }) => recipeDoable(skill, recipe) && meets(recipe.outputId) && better(recipe));
    if (ups.length) {
      ups.sort((a, b) => {
        const sa = ITEMS[a.recipe.outputId].gear!.slot, sb = ITEMS[b.recipe.outputId].gear!.slot;
        const ga = scoreIn(sa, a.recipe.outputId) / Math.max(0.01, scoreIn(sa, s.equipment[sa]));
        const gb = scoreIn(sb, b.recipe.outputId) / Math.max(0.01, scoreIn(sb, s.equipment[sb]));
        return gb - ga;
      });
      const { skill, recipe } = ups[0];
      return [...gatherFor(recipe, 1), craftStep(skill, recipe, 1)];
    }

    // The camp: one building every other plan (the first Shelter as soon as it can).
    if (campCycle !== cycle && (cycle % 2 === 0 || !s.camp.shelter)) {
      campCycle = cycle;
      const camp = campSteps();
      if (camp?.length) return camp;
    }

    // 2. Farming: the best vegetable in every other plot (all of them while there are few), logs and herbs
    //    in the rest, and the best animals it can feed. Keeps some seeds in hand, and cooks the meals.
    let meals = 0;
    if (USE_FARM && plotCount(s) > 0) {
      const crops = CROPS.filter((c) => lvl('farming') >= c.level && canGather(c.seedId));
      const veg = crops.filter((c) => c.kind === 'vegetable').pop();
      if (veg) {
        if (inv(veg.seedId) < 10) return [gatherStep(veg.seedId, 30)];
        const others = crops.filter((c) => c.level === veg.level && c !== veg);
        for (let i = 0; i < plotCount(s); i++) game.sow(i, i % 2 && inv(veg.itemId) > 40 ? others[(i >> 1) % 2].id : veg.id);
      }
      const animal = ANIMALS_RAISED.filter((a) => lvl('husbandry') >= a.level && inv(a.feedId) > 0).pop();
      if (animal) for (let i = 0; i < penCount(s); i++) if (s.farm.pens[i].animalId !== animal.id) game.raise(i, animal.id);
      for (const m of MEAL_RECIPES) {
        const can = Math.min(...m.inputs.map((i) => inv(i.itemId)));
        if (lvl('cooking') >= m.level && can >= 10 && inv(m.outputId) < 200) steps.push(craftStep('cooking', m, can));
        if (inv(m.outputId) >= FOOD_TARGET / 2) meals += inv(m.outputId);
      }
    }

    // 3. Food.
    const cookable = FOOD_RECIPES.filter((r) => lvl('cooking') >= r.level && (inv(r.inputs[0].itemId) > 0 || canGather(r.inputs[0].itemId)));
    const bestFood = cookable.pop();
    if (bestFood) {
      const cooked = inv(bestFood.outputId);
      if (cooked < FOOD_TARGET / 2 && meals === 0) {
        const raw = bestFood.inputs[0].itemId;
        const want = Math.ceil((FOOD_TARGET - cooked) * 1.3);
        if (inv(raw) < want && canGather(raw)) steps.push(gatherStep(raw, want));
        steps.push(craftStep('cooking', bestFood, want));
      }
    }

    // 4. Training: 20 minutes on whatever blocks the nearest better gear (a gathering level for its
    //    materials, the crafting level, or the attribute to wear it), or better food. Alternates.
    cycle++;
    const gearTraining = () => {
      const wanted = GEAR_RECIPES.filter(({ recipe }) => betterIgnoringReq(recipe)).sort((a, b) => a.recipe.level - b.recipe.level);
      for (const { skill, recipe } of wanted) {
        const steps = blockerSteps(skill, recipe);
        if (steps?.length) return steps;
      }
      return null;
    };
    const foodTraining = () => {
      const best = bestFood;
      for (const r of [...FOOD_RECIPES].reverse()) {
        if (best && r.level <= best.level) break;
        const steps = blockerSteps('cooking', r);
        if (steps?.length) return steps;
      }
      return null;
    };
    const training = cycle % 2 ? (gearTraining() ?? foodTraining()) : (foodTraining() ?? gearTraining());
    if (training) steps.push(...training);

    // 5. Rest, then explore. Regions (v0.23.0): in the highest region first, chart each open area, beat its elite
    // 3 times, then take on the boss area until its boss falls in this life. With nothing left to do there, the
    // furthest open normal area. An area we keep falling in waits a while.
    steps.push(restStep());
    const safe = (a: ExploreAreaDef) => falls.filter((f) => f.area === a.id && t - f.t < 2 * 3_600_000).length < 2;
    const work = (a: ExploreAreaDef) =>
      a.kind === 'boss'
        ? !s.bossesBeaten.includes(a.bossId!)
        : !areaCharted(s, a) || (a.eliteId !== null && eliteAppears(s, a) && eliteWins(s, a.eliteId) < ELITE_WINS_FOR_BOSS_AREA);
    const open = EXPLORE_AREAS.filter((a) => areaUnlocked(s, a));
    // v0.24.0: every region boss pays a Lucky Coin once per life. PACE_BOSSES=1 clears each region, boss and all,
    // before moving on; by default it pushes on to the newest region as before.
    let pick: ExploreAreaDef | undefined;
    if (process.env.PACE_BOSSES === '1') {
      for (const region of REGIONS) {
        if (s.bossesBeaten.includes(region.bossId)) continue;
        pick = regionAreas(region.id).find((a) => areaUnlocked(s, a) && safe(a) && work(a));
        break;
      }
    }
    for (const region of [...REGIONS].reverse()) {
      if (pick) break;
      pick = regionAreas(region.id).find((a) => areaUnlocked(s, a) && safe(a) && work(a));
      if (pick) break;
    }
    const busy = pick !== undefined;
    pick ??= [...open].reverse().find((a) => a.kind === 'normal' && safe(a)) ?? open[0];
    const area = pick;
    steps.push(exploreStep(area.id, busy ? () => work(area) : undefined));
    return steps;
  }

  /** Steps that work on what blocks a recipe: a gathering level, the crafting level, then the attribute. Null if its spots aren't found yet. */
  function blockerSteps(skill: CraftingSkillId, recipe: Recipe): Step[] | null {
    for (const i of recipe.inputs) {
      if (inv(i.itemId) >= i.qty || canGather(i.itemId)) continue;
      const src = gatherSource[i.itemId];
      if (!src || !isFound(s, gatherFindKey(src.skill, src.node.id))) return null;
      return trainGathering(src.skill);
    }
    if (lvl(skill) < recipe.level) return trainCrafting(skill);
    if (ITEMS[recipe.outputId].gear && !meets(recipe.outputId)) return trainAttribute(ITEMS[recipe.outputId].gear!.requires!.attribute);
    return null;
  }

  function trainGathering(skill: GatheringSkillId): Step[] {
    const n = [...GATHERING[skill].nodes].reverse().find((node) => gatherBlockedReason(s, skill, node) === null);
    return n ? [gatherStep(n.itemId, inv(n.itemId) + Math.floor(TRAIN_MS / n.durationMs))] : [];
  }

  function trainCrafting(skill: CraftingSkillId): Step[] {
    const options = (skill === 'cooking' ? FOOD_RECIPES : CRAFTING[skill].recipes).filter((r) => recipeDoable(skill, r) && r.inputs.every((i) => gatherSource[i.itemId]));
    const r = options.sort((a, b) => b.xp / b.durationMs - a.xp / a.durationMs)[0];
    if (!r) return [];
    const perCraftMs = r.durationMs + r.inputs.reduce((sum, i) => sum + i.qty * (gatherSource[i.itemId]?.node.durationMs ?? 0), 0);
    const times = Math.max(1, Math.floor(TRAIN_MS / perCraftMs));
    return [...gatherFor(r, times), craftStep(skill, r, times)];
  }

  function trainAttribute(a: TrainedAttributeId): Step[] {
    // STR: mining the best ore; DEX: fishing; CON: fishing then cooking; INT: enchanting; WIS: fishing.
    const bestNode = (skill: GatheringSkillId) => [...GATHERING[skill].nodes].reverse().find((n) => gatherBlockedReason(s, skill, n) === null);
    if (a === 'str') { const n = bestNode('mining'); return n ? [gatherStep(n.itemId, inv(n.itemId) + Math.floor(TRAIN_MS / n.durationMs))] : []; }
    if (a === 'dex' || a === 'wis') { const n = bestNode('fishing'); return n ? [gatherStep(n.itemId, inv(n.itemId) + Math.floor(TRAIN_MS / n.durationMs))] : []; }
    if (a === 'con') {
      const r = CRAFTING.cooking.recipes.filter((x) => lvl('cooking') >= x.level && canGather(x.inputs[0].itemId)).pop();
      if (!r) return [];
      const times = Math.floor(TRAIN_MS / (r.durationMs + gatherSource[r.inputs[0].itemId].node.durationMs));
      return [gatherStep(r.inputs[0].itemId, inv(r.inputs[0].itemId) + times), craftStep('cooking', r, inv(r.inputs[0].itemId) + times)];
    }
    const r = CRAFTING.enchanting.recipes.filter((x) => recipeDoable('enchanting', x)).sort((x, y) => y.level - x.level)[0];
    if (!r) return [];
    const times = Math.max(1, Math.floor(TRAIN_MS / (r.durationMs + r.inputs[0].qty * gatherSource[r.inputs[0].itemId].node.durationMs)));
    return [...gatherFor(r, times), craftStep('enchanting', r, times)];
  }

  function record(): void {
    const ex = explorationLevel(s);
    for (const L of [5, 10, 15, 20, 25, 30, 35, 40]) if (ex >= L) ev(`exp${L}`, `Exploration ${L}`);
    for (const town of TOWNS) if (townOpen(s, town)) ev(`town:${town.id}`, `Reaches ${town.name}`);
    for (const a of EXPLORE_AREAS) {
      if (areaCharted(s, a)) ev(`chart:${a.id}`, `${a.name} charted`);
    }
    for (const a of EXPLORE_AREAS) if (a.kind === 'boss' && areaUnlocked(s, a)) ev(`open:${a.id}`, `${a.name} opens`);
    for (const a of EXPLORE_AREAS) if (a.eliteId && beat(a.eliteId)) ev(`elite:${a.eliteId}`, `Beats the elite ${a.eliteId.replace(/_/g, ' ')}`);
    for (const area of REGIONS) if (beat(area.bossId)) ev(`boss:${area.bossId}`, `Beats the ${area.bossId.replace(/_/g, ' ')} (coins found so far ${s.stats.luckyCoinsFound}, from drops/actions ${s.stats.luckyCoinsFound - s.achievements.length - s.stats.bossCoinsClaimed.length}; attrs ${TRAINED_ATTRIBUTE_IDS.map((id) => attr(id)).join('/')}; ${s.equipment.weapon} ${s.equipment.body}; ${s.combatSettings.foodKey})`);
    const food = s.combatSettings.foodKey;
    if (food) ev(`food:${food}`, `Eats ${ITEMS[food]?.name}`);
    for (const id of SKILL_IDS) for (const L of [10, 20, 30, 40, 50]) if (lvl(id) >= L) ev(`${id}${L}`, `${id} ${L}`);
    for (const id of TRAINED_ATTRIBUTE_IDS) for (const L of [10, 20, 30, 40, 50]) if (attr(id) >= L) ev(`${id}${L}`, `${id.toUpperCase()} ${L}`);
  }

  // ---- Main loop ----
  let queue: Step[] = [];
  let cycle = 0;
  let campCycle = -1;
  let stealCycle = -1;
  let studyCycle = -1;
  let cur: Step | null = null;
  let stuck = 0;
  while (t < MAX_HOURS * 3_600_000 && !(STOP_AT_DRAKE && beat('cinder_drake'))) {
    if (!cur) {
      if (!queue.length) queue = plan();
      cur = queue.shift() ?? null;
      if (cur) {
        const err = cur.start();
        if (err) { cur = null; if (++stuck > 50) { stuck = 0; queue = []; game.tick(start + t + CHUNK); t += CHUNK; timeBy.idle = (timeBy.idle ?? 0) + CHUNK; } continue; }
        stuck = 0;
      } else continue;
    }
    const res = game.tick(start + t + CHUNK);
    if (res.summary.stopped) lastStop = res.summary.stopped;
    t += CHUNK;
    const k = cur.kind === 'gather' || cur.kind === 'craft' ? `${cur.kind}:${cur.skill}` : cur.kind;
    timeBy[k] = (timeBy[k] ?? 0) + CHUNK;
    record();
    if (cur.done()) { cur.end?.(); cur = null; }
  }
  record();

  const levels: Record<string, number> = {};
  for (const id of SKILL_IDS) levels[id] = lvl(id);
  const attributes: Record<string, number> = {};
  for (const id of TRAINED_ATTRIBUTE_IDS) attributes[id] = attr(id);
  const achievementCoins = s.achievements.length; // every achievement reached in life 1 pays 1
  const fallsByArea: Record<string, number> = {};
  for (const f of falls) fallsByArea[f.area] = (fallsByArea[f.area] ?? 0) + 1;
  events.push({ h: t / 3_600_000, text: `gold: sold ${trade.sold}, stolen ${trade.stolen}, on tools ${trade.tools}, on gems ${trade.gems}, left ${goldHeld(s)}; tools ${Object.values(s.tools).join('')}; found ${s.uniquesFound.join(', ') || 'nothing unique'}` });
  events.push({ h: t / 3_600_000, text: `stars: ${myClass ? `${myClass.name} level ${classLevel(s, myClass.id)}, ${starCount(s, myClass.id)} upgrades` : 'no class'}, attuned ${s.attuned ?? 'to nothing'}, ${Object.keys(s.planets).length} planet upgrades, Astrology ${lvl('astrology')}, spent ${studied.starlight}/${studied.moonlight}, left ${inv(STARLIGHT_ID)}/${inv(MOONLIGHT_ID)}` });
  events.push({ h: t / 3_600_000, text: 'falls by area ' + JSON.stringify(fallsByArea) + ' · by enemy ' + JSON.stringify(fallsBy) });
  return {
    state: s,
    hours: t / 3_600_000,
    finished: beat('cinder_drake'),
    events,
    timeBy,
    falls: falls.length,
    coinsHeld: inv('lucky_coin'),
    coinsFound: s.stats.luckyCoinsFound,
    achievementCoins,
    bossCoins: s.stats.bossCoinsClaimed.length,
    levels,
    attributes,
    gear: { ...s.equipment },
  };
}

const runs = Number(process.argv[3] ?? 1);
const LIVES = Number(/^life(\d)$/.exec(process.argv[7] ?? '')?.[1] ?? 1);
// v0.24.0: it keeps going down the list, buying what it can afford, until nothing more fits.
const BUY_ORDER: UpgradeId[] = [
  'quick_study', 'quick_hands', 'born_strong', 'head_start', 'quick_study', 'quick_hands', 'old_trails', 'wanderlust',
  'old_camp', 'toolbelt', 'quick_study', 'quick_hands', 'born_strong', 'head_start', 'old_trails', 'quick_study', 'quick_hands',
  'long_rest', 'born_strong', 'head_start', 'quick_study', 'quick_hands', 'quick_study', 'quick_hands', 'quick_study', 'quick_hands',
  'quick_study', 'quick_hands', 'quick_study', 'quick_hands', 'quick_study', 'quick_hands',
];
const results: RunResult[] = [];
for (let i = 0; i < runs; i++) {
  let r = runLife();
  for (let life = 2; life <= LIVES; life++) {
    const buys: Partial<Record<UpgradeId, number>> = {};
    for (const id of BUY_ORDER) {
      const next = { ...buys, [id]: (buys[id] ?? 0) + 1 };
      if (rebirthError(r.state, { buys: next, heirloom: null }) === null) Object.assign(buys, next);
    }
    console.log(`life ${life - 1} Drake at`, r.hours.toFixed(1), 'h; buys', JSON.stringify(buys), r.events.find((e) => e.text.startsWith('stars:'))?.text ?? '');
    const next = performRebirth(r.state, { buys, heirloom: null }, r.state.lastTick);
    r = runLife(next, life - 1);
  }
  results.push(r);
  console.log(`\n=== Run ${i + 1}: ${r.finished ? 'Drake beaten' : 'NOT finished'} at ${r.hours.toFixed(1)} h · falls ${r.falls} · coins held ${r.coinsHeld} (found ${r.coinsFound}, achievements ${r.achievementCoins}, bosses ${r.bossCoins})`);
  for (const e of r.events) console.log(`${e.h.toFixed(2).padStart(6)} h  ${e.text}`);
  const total = Object.values(r.timeBy).reduce((a, b) => a + b, 0);
  console.log('time split:', Object.entries(r.timeBy).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${((100 * v) / total).toFixed(0)}%`).join(', '));
  console.log('levels:', JSON.stringify(r.levels), 'attrs:', JSON.stringify(r.attributes));
  console.log('gear:', JSON.stringify(r.gear), 'camp:', JSON.stringify(r.state.camp));
  // The four highest masteries of each kind, then the five attribute masteries.
  const top: Record<string, number[]> = {};
  for (const [key, xp] of Object.entries(r.state.mastery)) {
    const kind = key.split(':')[0];
    (top[kind in GATHERING ? 'spots' : kind in CRAFTING ? 'recipes' : kind] ??= []).push(masteryLevel(xp));
  }
  console.log('mastery:', Object.entries(top).map(([k, v]) => `${k} ${v.sort((a, b) => b - a).slice(0, 4).join('/')}`).join('; '), '; attributes', TRAINED_ATTRIBUTE_IDS.map((id) => masteryLevel(r.state.attributeMastery[id])).join('/'));
}
