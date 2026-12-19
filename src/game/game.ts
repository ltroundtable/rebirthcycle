import { checkAchievements } from './achievements';
import { describeAction, type ActionInfo } from './actions';
import { hasAutoExplore } from './camp';
import type { SkillId } from './data/skills';
import { attributeLevel } from './attributes';
import { areaFightPool, maxHp, maxMana, newBattle, openingTimerMs, spellUnlocked, theName } from './combat';
import { ATTRIBUTES } from './data/attributes';
import { ENEMIES } from './data/combat';
import { areaForFind, enemyFindKey, exploreArea } from './data/exploration';
import { CROP_BY_ID, RAISED_BY_ID } from './data/growing';
import { SPELL_BY_ID, type SpellKind } from './data/spells';
import { fitsSlot, type GearSlot } from './data/items';
import { advance } from './engine';
import { areaUnlocked, newTrip } from './explore';
import { areaFindsNeeded, foundCount, isFound } from './finds';
import { growProblem, penCount, plotCount, setPen, setPlot, startGrowing } from './growing';
import { itemView } from './itemInfo';
import { decodeSave, encodeSave, loadFromStorage, writeToStorage } from './save';
import { performRebirth, rebirthError, type RebirthPlan } from './rebirth';
import { newGame, TRIP_LOG_LINES, type ActiveAction, type GameState } from './state';
import { emptySummary, somethingGrew, type Summary } from './summary';
import type { EnchantId } from './data/enchantments';
import { applyEnchant, enchantProblem, type EnchantTarget } from './enchant';
import { beginFight, poisonInfo, potionInfo } from './potions';
import { skillPotionInfo } from './skillPotions';
import { openNests } from './nests';
import { displayProblem, displayTrophy } from './trophies';
import type { ClassId } from './data/classes';
import { attune, buyPlanet, buyStar, pickClass } from './stars';
import { buyGoods, buyTool, lightCandle, noteTowns, sell } from './town';
import type { GatheringSkillId } from './data/skills';
import { offlineCapHours } from './upgrades';
import { levelForXp } from './xp';

/** Time away before the "While you were away" report appears. */
const OFFLINE_REPORT_AFTER_MS = 60 * 1000;

export interface OfflineReport {
  /** Real time away (may be more than the cap). */
  awayMs: number;
  capped: boolean;
  /** Hours of offline progress allowed (12, more with Long Rest). */
  capHours: number;
  /** What the hero was doing, e.g. "Chopping Pine", or null if only the camp was busy (crops and herds). */
  label: string | null;
  summary: Summary;
}

export interface TickResult {
  summary: Summary;
  offline: OfflineReport | null;
}

export class Game {
  state: GameState;
  /**
   * Set once this page finds out a newer version of the game owns the save.
   * From then on nothing is ever written, so newer progress can't be overwritten.
   */
  locked = false;
  /** Called once when the game becomes locked. */
  onLocked: (() => void) | null = null;

  /** What instant actions did since the last tick, for that tick to report. */
  private instant: Summary | null = null;

  constructor(state: GameState) {
    this.state = state;
  }

  static load(now: number): { game: Game; warning: string | null; newerVersion: boolean } {
    const result = loadFromStorage(now);
    const game = new Game(result.state ?? newGame(now));
    game.locked = result.newerVersion;
    return { game, warning: result.warning, newerVersion: result.newerVersion };
  }

  /** Catches the simulation up to `now`. Long gaps (closed tab, phone asleep) become offline progress. */
  tick(now: number): TickResult {
    const s = this.state;
    const elapsed = now - s.lastTick;
    if (elapsed <= 0) {
      if (elapsed < 0) s.lastTick = now; // clock moved backwards; just resync
      return { summary: emptySummary(), offline: null };
    }
    // Anything done in an instant since the last tick (enchanting gear) reports its XP and level-ups here.
    const summary = this.instant ?? emptySummary();
    this.instant = null;
    const label = this.activityLabel();
    const capHours = offlineCapHours(s);
    const capMs = capHours * 60 * 60 * 1000;
    const simulated = Math.min(elapsed, capMs);
    advance(s, simulated, summary);
    noteTowns(s);
    checkAchievements(s, summary);
    if (summary.exploreLog.length) {
      s.tripLog.push(...summary.exploreLog);
      if (s.tripLog.length > TRIP_LOG_LINES) s.tripLog.splice(0, s.tripLog.length - TRIP_LOG_LINES);
    }
    s.lastTick = now;

    const offline =
      elapsed >= OFFLINE_REPORT_AFTER_MS && ((label && summary.actions > 0) || somethingGrew(summary))
        ? { awayMs: elapsed, capped: elapsed > capMs, capHours, label, summary }
        : null;
    return { summary, offline };
  }

  /** What the hero is doing, e.g. "Chopping Pine" or "Fighting Field Rat", or null when idle. */
  activityLabel(): string | null {
    if (this.state.explore) {
      const area = exploreArea(this.state.explore.areaId);
      return area ? `Exploring ${area.name}` : null;
    }
    if (this.state.combat) {
      const enemy = ENEMIES[this.state.combat.enemyId];
      return enemy ? `Fighting ${enemy.name}` : null;
    }
    return this.currentAction()?.info.label ?? null;
  }

  /** Starts (or switches to) a fight. Returns an error message, or null on success. */
  startFight(enemyId: string): string | null {
    const enemy = ENEMIES[enemyId];
    if (!enemy) return "That enemy doesn't exist.";
    if (enemy.boss) return `${enemy.name} is only found while exploring.`;
    const key = enemyFindKey(enemyId);
    if (!isFound(this.state, key)) {
      const area = areaForFind(key);
      const name = theName(enemy);
      return area
        ? `${enemy.elite ? 'Beat' : 'Find'} ${name} while exploring ${area.name} to fight it here (${foundCount(this.state, key)}/${areaFindsNeeded(this.state, area)}).`
        : `${name} can't be found yet.`;
    }
    this.state.action = null;
    this.state.explore = null;
    this.state.autoExplore.returnTo = null;
    this.state.combat = newBattle(enemyId, enemy.maxHp, 0);
    this.state.combat.enemyTimerMs = openingTimerMs(this.state);
    beginFight(this.state, emptySummary(), () => {});
    this.save();
    return null;
  }

  /** Puts a trophy on its Trophy Hall shelf (v0.26.0). Returns an error message, or null. */
  displayTrophy(trophyId: string): string | null {
    const problem = displayProblem(this.state, trophyId);
    if (problem) return problem;
    displayTrophy(this.state, trophyId, emptySummary());
    this.save();
    return null;
  }

  /** Fights the whole area (v0.26.0): each new foe is one of its unlocked regular enemies, at random. */
  startAreaFight(areaId: string): string | null {
    const area = exploreArea(areaId);
    if (!area) return "That area doesn't exist.";
    const pool = areaFightPool(this.state, areaId);
    if (!pool.length) return `Find ${area.name}'s enemies while exploring to fight them here.`;
    const first = pool[Math.floor(Math.random() * pool.length)];
    const error = this.startFight(first);
    if (error) return error;
    if (this.state.combat) this.state.combat.areaId = areaId;
    this.save();
    return null;
  }

  retreat(): void {
    this.state.combat = null;
    this.state.autoExplore.returnTo = null;
    this.save();
  }

  /** Starts (or switches to) exploring an area. Returns an error message, or null on success. */
  startExplore(areaId: string): string | null {
    const area = exploreArea(areaId);
    if (!area) return "That area doesn't exist.";
    if (!areaUnlocked(this.state, area)) return `Reach Exploration level ${area.unlockLevel} to explore ${area.name}.`;
    this.state.action = null;
    this.state.combat = null;
    this.state.autoExplore.returnTo = null;
    this.state.explore = newTrip(this.state, area);
    this.save();
    return null;
  }

  stopExplore(): void {
    this.state.explore = null;
    this.state.autoExplore.returnTo = null;
    this.save();
  }

  /** Stops whatever the hero is doing. */
  stopAll(): void {
    this.state.action = null;
    this.state.combat = null;
    this.state.explore = null;
    this.state.autoExplore.returnTo = null;
    this.save();
  }

  /** The Explore page's Auto-explore switch (needs Wanderlust). Turning it off cancels a pending return. */
  setAutoExplore(on: boolean): void {
    if (!hasAutoExplore(this.state)) return;
    this.state.autoExplore.on = on;
    if (!on) this.state.autoExplore.returnTo = null;
    this.save();
  }

  setFood(key: string | null): void {
    this.state.combatSettings.foodKey = key;
    this.save();
  }

  /** The combat potion (Alchemy): a potion drunk before fights, or the Poison (v0.25.0: one slot). One already active keeps going. */
  setPotion(key: string | null): void {
    this.state.combatSettings.potionKey = key && (potionInfo(key) || poisonInfo(key)) ? key : null;
    this.state.combatSettings.poisonKey = null;
    this.save();
  }

  /** The skill potion (v0.25.0), drunk when none is active and the hero works one of its skills. */
  setSkillPotion(key: string | null): void {
    this.state.skillPotionKey = key && skillPotionInfo(key) ? key : null;
    this.save();
  }

  /** Opens Bird's Nests from the Bank (v0.25.0). Returns what came out, or null if there were none. */
  openNests(count: number): Record<string, number> | null {
    const summary = emptySummary();
    const got = openNests(this.state, count, summary);
    if (got) this.save();
    return got;
  }

  /** Kept for older callers: since v0.25.0 the Poison shares the combat potion's slot. */
  setPoison(key: string | null): void {
    this.setPotion(key);
  }

  setEatBelow(fraction: number): void {
    this.state.combatSettings.eatBelow = Math.max(0.1, Math.min(0.9, fraction));
    this.save();
  }

  setHealBelow(fraction: number): void {
    this.state.combatSettings.healBelow = Math.max(0.1, Math.min(0.9, fraction));
    this.save();
  }

  /** Puts a spell in its slot (or empties the slot with null). Returns an error message, or null. */
  setSpell(kind: SpellKind, id: string | null): string | null {
    const slot = kind === 'attack' ? 'attackSpell' : 'supportSpell';
    if (id === null) {
      this.state.combatSettings[slot] = null;
      this.save();
      return null;
    }
    const spell = SPELL_BY_ID[id];
    if (!spell || spell.kind !== kind) return "That spell doesn't go in that slot.";
    if (!spellUnlocked(this.state, spell)) {
      const attr = ATTRIBUTES.find((a) => a.id === spell.requires.attribute)?.name ?? spell.requires.attribute;
      return `You need ${attr} ${spell.requires.level} to cast ${spell.name}.`;
    }
    this.state.combatSettings[slot] = id;
    this.save();
    return null;
  }

  /** Whether the hero meets an item's attribute requirement. */
  meetsRequirement(key: string): boolean {
    const req = itemView(key)?.def.gear?.requires;
    return !req || attributeLevel(this.state.attributes[req.attribute].xp) >= req.level;
  }

  level(skill: SkillId): number {
    return levelForXp(this.state.skills[skill].xp);
  }

  currentAction(): { action: ActiveAction; info: ActionInfo } | null {
    const action = this.state.action;
    if (!action) return null;
    const info = describeAction(this.state, action);
    return info ? { action, info } : null;
  }

  /** Starts (or switches to) an action. Returns an error message, or null on success. */
  startAction(skill: SkillId, target: string): string | null {
    const action: ActiveAction = { skill, target, progressMs: 0 };
    const info = describeAction(this.state, action);
    if (!info) return "That can't be done.";
    if (info.blockedReason) return info.blockedReason;
    this.state.combat = null; // one thing at a time
    this.state.explore = null;
    this.state.autoExplore.returnTo = null;
    this.state.action = action;
    this.save();
    return null;
  }

  stopAction(): void {
    this.state.action = null;
    this.save();
  }

  /**
   * Picks what a plot grows, or every plot with 'all' (null: leave it empty). It's sown right away if the
   * Bank has a seed, and waits for one otherwise. Returns an error message, or null.
   */
  sow(plot: number | 'all', cropId: string | null): string | null {
    const s = this.state;
    const crop = cropId ? CROP_BY_ID[cropId] : undefined;
    if (cropId && !crop) return "That can't be grown.";
    if (plotCount(s) === 0) return 'Build a Garden at your camp first (Construction).';
    const problem = crop ? growProblem(s, 'farming', crop) : null;
    if (problem) return problem;
    for (let i = 0; i < plotCount(s); i++) if (plot === 'all' || plot === i) setPlot(s, i, cropId);
    this.growNow();
    return null;
  }

  /** Picks what a pen raises (null: leave it empty). Returns an error message, or null. */
  raise(pen: number, animalId: string | null): string | null {
    const s = this.state;
    const animal = animalId ? RAISED_BY_ID[animalId] : undefined;
    if (animalId && !animal) return "That can't be raised.";
    if (pen >= penCount(s)) return 'Build a Pasture at your camp first (Construction).';
    const problem = animal ? growProblem(s, 'husbandry', animal) : null;
    if (problem) return problem;
    setPen(s, pen, animalId);
    this.growNow();
    return null;
  }

  private growNow(): void {
    this.instant ??= emptySummary();
    startGrowing(this.state, this.instant);
    this.save();
  }

  /**
   * Equips an item from the inventory, putting any item already in that slot back. It goes in its own
   * slot unless another is given (daggers also fit the off hand). A two-handed weapon empties the off
   * hand. Returns an error or null.
   */
  equip(key: string, slot?: GearSlot): string | null {
    const gear = itemView(key)?.def.gear;
    if (!gear) return "That can't be equipped.";
    const target = slot ?? gear.slot;
    if (!fitsSlot(gear, target)) return "That doesn't go there.";
    const held = this.state.equipment.weapon ? itemView(this.state.equipment.weapon) : null;
    if (target === 'offhand' && held?.def.gear?.twoHanded) {
      return `Your ${held.name} needs both hands. Swap it for a one-handed weapon first.`;
    }
    if ((this.state.inventory[key] ?? 0) < 1) return "You don't have that item.";
    if (!this.meetsRequirement(key) && gear.requires) {
      const attr = ATTRIBUTES.find((a) => a.id === gear.requires?.attribute)?.name ?? gear.requires.attribute;
      return `You need ${attr} ${gear.requires.level} to equip that.`;
    }
    const inv = this.state.inventory;
    inv[key] -= 1;
    if (inv[key] <= 0) delete inv[key];
    const toBank = (worn: string | null) => {
      if (worn) inv[worn] = (inv[worn] ?? 0) + 1;
    };
    toBank(this.state.equipment[target]);
    this.state.equipment[target] = key;
    if (target === 'weapon' && gear.twoHanded) {
      toBank(this.state.equipment.offhand);
      this.state.equipment.offhand = null;
    }
    this.capVitals();
    this.save();
    return null;
  }

  /** Taking off an amulet, or attuning to something else, can leave more HP or mana than the hero can hold. */
  private capVitals(): void {
    const hero = this.state.hero;
    hero.hp = Math.min(hero.hp, maxHp(this.state));
    hero.mana = Math.min(hero.mana, maxMana(this.state));
  }

  /**
   * Puts an enchantment on a piece of gear you're wearing or one from the Bank, replacing any it had.
   * It happens at once. Returns what stopped it, or null.
   */
  enchantGear(target: EnchantTarget, id: EnchantId, tier: number): string | null {
    const problem = enchantProblem(this.state, target, id, tier);
    if (problem) return problem;
    this.instant ??= emptySummary();
    applyEnchant(this.state, target, id, tier, this.instant);
    this.save();
    return null;
  }

  // ---- Towns (Milestone 15). All of it happens at once and never interrupts the hero. ----

  /** Sells from the Bank. Returns the gold it fetched, or a message if it couldn't be sold. */
  sell(key: string, qty: number): { gold: number } | { problem: string } {
    const result = sell(this.state, key, qty);
    if ('gold' in result) this.save();
    return result;
  }

  /** Buys seeds or gems in a town. Returns an error message, or null. */
  buyGoods(townId: string, itemId: string, qty: number): string | null {
    const problem = buyGoods(this.state, townId, itemId, qty);
    if (!problem) this.save();
    return problem;
  }

  /** Buys a tool in its town. Returns an error message, or null. */
  buyTool(skill: GatheringSkillId, tier: number): string | null {
    const problem = buyTool(this.state, skill, tier);
    if (!problem) this.save();
    return problem;
  }

  /** Lights a Pilgrim's Candle. Returns an error message, or null. */
  lightCandle(): string | null {
    const problem = lightCandle(this.state);
    if (!problem) this.save();
    return problem;
  }

  // ---- Astrology and classes (Milestone 16). These happen at once too. ----

  /** Buys a planet upgrade ("mining:speed") for the rest of this life. Returns an error message, or null. */
  buyPlanet(key: string): string | null {
    const problem = buyPlanet(this.state, key);
    if (!problem) this.save();
    return problem;
  }

  /** Buys an upgrade of the hero's own constellation ("warrior:1"), for good. Returns an error message, or null. */
  buyStar(key: string): string | null {
    const problem = buyStar(this.state, key);
    if (!problem) this.save();
    return problem;
  }

  /** Picks this life's class. It can't change until the next life. Returns an error message, or null. */
  pickClass(id: ClassId): string | null {
    const problem = pickClass(this.state, id);
    if (!problem) {
      this.capVitals();
      this.save();
    }
    return problem;
  }

  /** Attunes to another class's constellation (null: none). Returns an error message, or null. */
  attune(id: ClassId | null): string | null {
    const problem = attune(this.state, id);
    if (!problem) {
      this.capVitals();
      this.save();
    }
    return problem;
  }

  unequip(slot: GearSlot): void {
    const key = this.state.equipment[slot];
    if (!key) return;
    this.state.inventory[key] = (this.state.inventory[key] ?? 0) + 1;
    this.state.equipment[slot] = null;
    this.capVitals();
    this.save();
  }

  /** Saves to this device. Returns false if it couldn't (storage blocked, or a newer version owns the save). */
  save(now = Date.now()): boolean {
    if (this.locked) return false;
    this.state.lastSaved = now;
    const result = writeToStorage(this.state);
    if (result === 'newer-save-exists') {
      this.locked = true;
      this.onLocked?.();
      return false;
    }
    return result === 'saved';
  }

  exportCode(): string {
    return encodeSave(this.state);
  }

  /** Checks a save code without applying it. Throws with a player-friendly message if invalid. */
  readCode(code: string, now: number): GameState {
    return decodeSave(code, now);
  }

  /** Replaces the current game with a loaded one. No offline progress is granted for the gap. */
  applyLoadedState(state: GameState, now: number): void {
    if (this.locked) return;
    state.lastTick = now;
    this.state = state;
    this.instant = null;
    this.save(now);
  }

  /** Starts the next life. Returns an error message, or null on success. */
  rebirth(plan: RebirthPlan, now = Date.now()): string | null {
    if (this.locked) return 'This page is out of date. Refresh it first.';
    const error = rebirthError(this.state, plan);
    if (error) return error;
    this.state = performRebirth(this.state, plan, now);
    this.save(now);
    return null;
  }

  reset(now: number): void {
    if (this.locked) return;
    this.state = newGame(now);
    this.save(now);
  }
}
