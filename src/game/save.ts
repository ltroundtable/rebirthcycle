import { ACHIEVEMENT_BY_ID } from './achievements';
import { describeMasteryKey } from './actions';
import { maxHp, maxMana } from './combat';
import { PLANET_UPGRADE_BY_KEY } from './data/astrology';
import { CLASS_BY_ID, isClassId, STAR_BY_KEY, STRONG_ATTACK_EVERY } from './data/classes';
import { BOW_OPENING_MS, ENEMIES } from './data/combat';
import { enemyFindKey, exploreArea, isFindKey, regionAreas, WALK_MS } from './data/exploration';
import { findNode, GATHERING } from './data/gathering';
import { TROPHY_OF } from './trophies';
import { isFound, noteCharted } from './finds';
import { attributeXpForLevel, MAX_ATTRIBUTE_LEVEL } from './attributes';
import { TRAINED_ATTRIBUTE_IDS } from './data/attributes';
import { BUILDING_IDS, BUILDING_LEVELS } from './data/construction';
import { CROP_BY_ID, HERD_FULL, HERD_START, RAISED_BY_ID } from './data/growing';
import { fitsSlot, ITEMS, LUCKY_COIN_ID } from './data/items';
import { isUpgradeId, UPGRADE_BY_ID } from './data/rebirth';
import { MAX_BLESSING_MS } from './data/thieving';
import { TOOL_TIERS, TOWN_BY_ID } from './data/towns';
import { SPELL_BY_ID, type SpellKind } from './data/spells';
import { ACTION_SKILL_IDS, GATHERING_SKILL_IDS, SKILL_IDS, STUDY_SKILL_IDS, type GatheringSkillId, type SkillId } from './data/skills';
import { itemView } from './itemInfo';
import { MAX_MASTERY, masteryXpForLevel } from './mastery';
import { baseIdOf } from './quality';
import { poisonInfo, potionInfo } from './potions';
import { starCount } from './stars';
import { OLD_BREWS, POISON_DURATION_MS } from './data/alchemy';
import { OLD_PLANKS, PLANK_ID } from './data/construction';
import { OLD_HIDES } from './data/hunting';
import { OLD_CUTS, OLD_SEEDS } from './data/growing';
import { EXPLORE_AREAS, gatherFindKey } from './data/exploration';
import { areaFindKeys, findsNeededFor } from './finds';
import { skillPotionInfo } from './skillPotions';
import {
  GEAR_SLOTS,
  newGame,
  SAVE_VERSION,
  TRIP_LOG_LINES,
  type CombatState,
  type ExploreState,
  type GameState,
  type HeroAction,
} from './state';
import { levelForXp, MAX_LEVEL, xpForLevel } from './xp';

const STORAGE_KEY = 'rebirthcycle.save';
const BROKEN_SAVE_KEY = 'rebirthcycle.save.unreadable';
const CODE_PREFIX = 'RC1.';

/** Thrown when save data comes from a newer version of the game than this page. */
export class NewerSaveError extends Error {}

export interface LoadResult {
  state: GameState | null;
  /** A message to show the player if something went wrong. */
  warning: string | null;
  /**
   * The stored save was made by a newer version of the game. This (outdated) page must not
   * load or overwrite it: the player needs to refresh to get the new version.
   */
  newerVersion: boolean;
}

export function loadFromStorage(now: number): LoadResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return {
      state: null,
      warning: 'This browser is blocking storage, so your progress cannot be saved.',
      newerVersion: false,
    };
  }
  if (!raw) return { state: null, warning: null, newerVersion: false };
  try {
    return { state: sanitize(JSON.parse(raw), now), warning: null, newerVersion: false };
  } catch (error) {
    if (error instanceof NewerSaveError) return { state: null, warning: null, newerVersion: true };
    try {
      localStorage.setItem(BROKEN_SAVE_KEY, raw);
    } catch {
      // Nothing more we can do.
    }
    return {
      state: null,
      warning: 'Your save could not be read, so a new game was started. The old data was kept as a backup.',
      newerVersion: false,
    };
  }
}

/** True if the save on this device was written by a newer version of the game than this page. */
export function storedSaveIsNewer(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const version = (JSON.parse(raw) as { version?: unknown }).version;
    return typeof version === 'number' && version > SAVE_VERSION;
  } catch {
    return false;
  }
}

export type WriteResult = 'saved' | 'failed' | 'newer-save-exists';

/**
 * Writes the save, unless a newer version of the game has written one in the meantime
 * (e.g. an updated tab or the home-screen app). Then it refuses, so this outdated page can't
 * overwrite newer progress.
 */
export function writeToStorage(state: GameState): WriteResult {
  if (storedSaveIsNewer()) return 'newer-save-exists';
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return 'saved';
  } catch {
    return 'failed';
  }
}

/** A copy-pasteable code for backups and moving between devices. */
export function encodeSave(state: GameState): string {
  return CODE_PREFIX + toBase64(JSON.stringify(state));
}

/** Parses a save code. Throws an Error with a player-friendly message if it's invalid. */
export function decodeSave(code: string, now: number): GameState {
  const compact = code.replace(/\s+/g, '');
  if (!compact.startsWith(CODE_PREFIX)) {
    throw new Error("That doesn't look like a Rebirth Cycle save code.");
  }
  let data: unknown;
  try {
    data = JSON.parse(fromBase64(compact.slice(CODE_PREFIX.length)));
  } catch {
    throw new Error('That save code is damaged or incomplete. Make sure you copied all of it.');
  }
  return sanitize(data, now);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function nonNegative(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
}

/** How much later the Hawk makes an enemy's first attack. */
const HAWK_OPENING_MS = CLASS_BY_ID.ranger.stars.reduce((sum, s) => sum + (s.effect.openingMs ?? 0), 0);

/** Longest any action on the bar can take (the slowest weapon or cast is a few seconds). */
const MAX_ACTION_MS = 60_000;

/** The hero's action in progress (save v9+), or null if it isn't valid. */
function sanitizeHeroAction(v: unknown): HeroAction | null {
  if (!isObject(v)) return null;
  const durationMs = nonNegative(v.durationMs);
  if (durationMs <= 0 || durationMs > MAX_ACTION_MS) return null;
  const progressMs = Math.min(durationMs, nonNegative(v.progressMs));
  if (v.kind === 'weapon') return { kind: 'weapon', durationMs, progressMs };
  if (v.kind === 'spell' && typeof v.spellId === 'string' && SPELL_BY_ID[v.spellId]) {
    return { kind: 'spell', spellId: v.spellId, durationMs, progressMs, ...(v.free === true ? { free: true } : {}) };
  }
  return null;
}

/** Spell cooldowns (save v9+): known spells only, never longer than the spell's own cooldown. */
function sanitizeCooldowns(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isObject(v)) return out;
  for (const [id, left] of Object.entries(v)) {
    const spell = SPELL_BY_ID[id];
    const ms = nonNegative(left);
    if (spell && ms > 0) out[id] = Math.min(spell.cooldownMs, ms);
  }
  return out;
}

/**
 * A fight's state (Fight page, or an exploring trip's action bar). While exploring there may be no
 * enemy yet (`enemyId` empty). Returns null if it isn't valid.
 */
function sanitizeBattle(v: Record<string, unknown>, version: number, exploring: boolean): CombatState | null {
  const enemyId = typeof v.enemyId === 'string' ? v.enemyId : '';
  const enemy = ENEMIES[enemyId];
  if (!enemy && !exploring) return null;
  const fight: CombatState = {
    enemyId: enemy ? enemyId : '',
    // Fighting the whole area (save v26).
    ...(typeof v.areaId === 'string' && exploreArea(v.areaId) && !exploring ? { areaId: v.areaId } : {}),
    enemyHp: enemy ? Math.min(enemy.maxHp, nonNegative(v.enemyHp, enemy.maxHp)) : 0,
    // Saves before v9 had separate weapon and spell timers: the fight just starts a fresh action bar.
    heroAction: version >= 9 ? sanitizeHeroAction(v.heroAction) : null,
    // Below 0 while an enemy is still closing in on an archer (save v16), a little longer with the Hawk (v22).
    enemyTimerMs:
      enemy && typeof v.enemyTimerMs === 'number' && Number.isFinite(v.enemyTimerMs)
        ? Math.max(-BOW_OPENING_MS - HAWK_OPENING_MS, Math.min(enemy.attackMs, v.enemyTimerMs))
        : 0,
    respawnMs: Math.min(MAX_ACTION_MS, nonNegative(v.respawnMs)),
    cooldowns: version >= 9 ? sanitizeCooldowns(v.cooldowns) : {},
    healOverTime: null,
    poison: null,
    // What constellations keep track of (save v22).
    attacks: Math.floor(nonNegative(v.attacks)) % STRONG_ATTACK_EVERY,
    struck: v.struck === true,
    poised: v.poised === true,
    rallied: v.rallied === true,
  };
  // Poison on the enemy (save v14).
  const poison = v.poison;
  if (enemy && isObject(poison) && nonNegative(poison.perMs) > 0 && nonNegative(poison.msLeft) > 0) {
    fight.poison = { perMs: Math.min(1, nonNegative(poison.perMs)), msLeft: Math.min(POISON_DURATION_MS, nonNegative(poison.msLeft)) };
  }
  const hot = v.healOverTime;
  if (isObject(hot) && nonNegative(hot.perMs) > 0 && nonNegative(hot.msLeft) > 0) {
    fight.healOverTime = { perMs: nonNegative(hot.perMs), msLeft: Math.min(MAX_ACTION_MS, nonNegative(hot.msLeft)) };
  }
  return fight;
}

/** An exploring trip (save v10+), or null if it isn't valid. */
function sanitizeExplore(v: unknown, version: number): ExploreState | null {
  if (version < 10 || !isObject(v) || typeof v.areaId !== 'string' || !exploreArea(v.areaId)) return null;
  if (!isObject(v.battle)) return null;
  const battle = sanitizeBattle(v.battle, version, true);
  if (!battle) return null;

  let phase: ExploreState['phase'] = v.phase === 'gather' || v.phase === 'fight' ? v.phase : 'walk';
  let spot: ExploreState['spot'] = null;
  const rawSpot = v.spot;
  if (
    phase === 'gather' &&
    isObject(rawSpot) &&
    typeof rawSpot.skill === 'string' &&
    (GATHERING_SKILL_IDS as string[]).includes(rawSpot.skill) &&
    typeof rawSpot.nodeId === 'string' &&
    findNode(rawSpot.skill as GatheringSkillId, rawSpot.nodeId)
  ) {
    spot = { skill: rawSpot.skill as GatheringSkillId, nodeId: rawSpot.nodeId, rich: rawSpot.rich === true };
  } else if (phase === 'gather') {
    phase = 'walk';
  }
  if (phase === 'fight' && !battle.enemyId) phase = 'walk';
  if (phase === 'fight') battle.respawnMs = 0;
  else if (battle.respawnMs <= 0) battle.respawnMs = WALK_MS;
  const phaseMs = phase === 'fight' ? 0 : Math.max(battle.respawnMs, Math.min(MAX_ACTION_MS, nonNegative(v.phaseMs)));
  return { areaId: v.areaId, phase, phaseMs, spot, battle };
}

/**
 * Save v23 (regions): Greenmeadow Road, Mirewood Marsh and Cinder Caves became regions of four areas each. Their
 * ids are the regions' now. Area mastery is copied to all four areas, a trip in progress carries on in the furthest
 * area the hero can reach, the hideouts stay open (the Bandit Captain is Mirewood's boss now, and the Mire King
 * an elite), and finds of the Mire King are dropped, since an elite's finds count wins.
 */
const OLD_AREAS = ['greenmeadow', 'mirewood', 'cinder'];
function upgradeToRegions(raw: Record<string, unknown>, explorationLevel: number): Record<string, unknown> {
  const out = { ...raw };
  const nearest = (oldId: unknown): string | null => {
    if (typeof oldId !== 'string' || !OLD_AREAS.includes(oldId)) return typeof oldId === 'string' ? oldId : null;
    const normal = regionAreas(oldId).filter((a) => a.kind === 'normal');
    return (normal.filter((a) => a.unlockLevel <= explorationLevel).pop() ?? normal[0]).id;
  };
  if (isObject(raw.mastery)) {
    const mastery: Record<string, unknown> = { ...raw.mastery };
    for (const oldId of OLD_AREAS) {
      const xp = mastery[`exploration:${oldId}`];
      delete mastery[`exploration:${oldId}`];
      if (typeof xp === 'number') for (const a of regionAreas(oldId)) mastery[`exploration:${a.id}`] = xp;
    }
    out.mastery = mastery;
  }
  if (isObject(raw.explore)) out.explore = { ...raw.explore, areaId: nearest(raw.explore.areaId), phase: 'walk' };
  if (isObject(raw.autoExplore)) out.autoExplore = { ...raw.autoExplore, returnTo: nearest(raw.autoExplore.returnTo) };
  if (Array.isArray(raw.bossesBeaten)) {
    const moved: Record<string, string> = { bandit_captain: 'goblin_king', mire_king: 'bandit_captain' };
    out.bossesBeaten = raw.bossesBeaten.map((id) => (typeof id === 'string' ? (moved[id] ?? id) : id));
  }
  if (isObject(raw.found)) {
    const found = { ...raw.found };
    delete found[enemyFindKey('mire_king')];
    out.found = found;
  }
  return out;
}

/**
 * Save v25 (rework step 1, materials): old items become the new ones. Each wood's plank becomes Planks by the logs that
 * went into it; animals' hides and furs become their weight's; the cuts of meat become Meat or Thick Meat; each
 * tier's mixed seed splits evenly among its three crops' seeds; and the old potions and poisons become the new bottles,
 * rounding up. Mastery and the combat picks follow, and the Poison moves into the one combat potion slot.
 */
function convertStack(id: string, qty: number, into: Record<string, number>): void {
  const add = (key: string, n: number) => (into[key] = (into[key] ?? 0) + n);
  if (OLD_PLANKS[id]) add(PLANK_ID, qty * OLD_PLANKS[id]);
  else if (OLD_HIDES[id]) add(OLD_HIDES[id], qty);
  else if (OLD_CUTS[id]) add(OLD_CUTS[id].itemId, qty * OLD_CUTS[id].qty);
  else if (OLD_BREWS[id]) add(OLD_BREWS[id], qty);
  else if (OLD_SEEDS[id]) {
    const [veg, herb, tree] = OLD_SEEDS[id];
    const each = Math.floor(qty / 3);
    add(herb, each);
    add(tree, each);
    add(veg, qty - 2 * each);
  } else add(id, qty);
}

function convertItems(items: unknown): Record<string, unknown> {
  if (!isObject(items)) return {};
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(items)) {
    if (typeof value === 'number' && value > 0) convertStack(key, Math.floor(value), out);
  }
  return out;
}

const newBrew = (id: unknown): unknown => (typeof id === 'string' ? (OLD_BREWS[id] ?? id) : id);

function upgradeToMaterials(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...raw, inventory: convertItems(raw.inventory) };
  if (isObject(raw.mastery)) {
    // Old brews' mastery goes to the matching bottle, keeping the highest.
    const mastery: Record<string, unknown> = {};
    for (const [key, xp] of Object.entries(raw.mastery)) {
      const [skill, id] = key.split(':');
      const target = skill === 'alchemy' && OLD_BREWS[id] ? `alchemy:${OLD_BREWS[id]}` : key;
      mastery[target] = typeof xp === 'number' && typeof mastery[target] === 'number' ? Math.max(xp, mastery[target] as number) : xp;
    }
    out.mastery = mastery;
  }
  if (isObject(raw.combatSettings)) {
    const s = raw.combatSettings;
    out.combatSettings = { ...s, potionKey: newBrew(s.potionKey ?? s.poisonKey), poisonKey: null };
  }
  if (isObject(raw.buffs)) {
    const b = raw.buffs;
    out.buffs = {
      ...b,
      potion: isObject(b.potion) ? { ...b.potion, itemId: newBrew(b.potion.itemId) } : b.potion,
      poison: isObject(b.poison) ? { ...b.poison, itemId: newBrew(b.poison.itemId) } : b.poison,
    };
  }
  if (isObject(raw.rebirth) && isObject(raw.rebirth.grave)) {
    out.rebirth = { ...raw.rebirth, grave: { ...raw.rebirth.grave, items: convertItems(raw.rebirth.grave.items) } };
  }
  if (Array.isArray(raw.itemsSeen)) {
    out.itemsSeen = raw.itemsSeen.flatMap((id) => {
      if (typeof id !== 'string') return [];
      const into: Record<string, number> = {};
      convertStack(id, 3, into);
      return Object.keys(into);
    });
  }
  return out;
}

/**
 * Save v25: stone and sand spots joined every area. A hero who had an ore vein unlocked gets the Stone vein too, and
 * the Stone vein and Sand Pit start unlocked wherever an area that has them was charted already, so it keeps its elite.
 */
function unlockStoneAndSand(state: GameState): void {
  const stoneKey = gatherFindKey('mining', 'stone');
  const sandKey = gatherFindKey('mining', 'sand');
  const unlock = (key: string) => {
    const need = findsNeededFor(state, key);
    if (need !== null) state.found[key] = Math.max(state.found[key] ?? 0, need);
  };
  if (['copper', 'iron', 'cobalt'].some((id) => isFound(state, gatherFindKey('mining', id)))) unlock(stoneKey);
  for (const area of EXPLORE_AREAS) {
    // Enemies added in v26 don't count either: an area charted before had none of them.
    const added = new Set(V26_ENEMIES.map(enemyFindKey));
    const others = areaFindKeys(area).filter((key) => key !== stoneKey && key !== sandKey && !added.has(key));
    if (!others.every((key) => isFound(state, key))) continue;
    if (areaFindKeys(area).includes(stoneKey)) unlock(stoneKey);
    if (areaFindKeys(area).includes(sandKey)) unlock(sandKey);
  }
}

/** Save v26 hotfix: a region's stone and sand spots trained their own mastery; it moves to the Stone vein and Sand Pit. */
function mergeSpotMastery(raw: Record<string, unknown>): Record<string, unknown> {
  if (!isObject(raw.mastery)) return raw;
  const mastery: Record<string, unknown> = { ...raw.mastery };
  for (const node of GATHERING.mining.nodes) {
    if (!node.exploreOnly) continue;
    const from = `mining:${node.id}`;
    const to = `mining:${node.exploreOnly.unlocks}`;
    const xp = mastery[from];
    delete mastery[from];
    if (typeof xp === 'number' && xp > 0) mastery[to] = (typeof mastery[to] === 'number' ? (mastery[to] as number) : 0) + xp;
  }
  return { ...raw, mastery };
}

/** Enemies that joined areas in v0.26.0. An area charted before keeps them unlocked, so it keeps its elite. */
const V26_ENEMIES = ['brookside_scrapper', 'hills_scout', 'cairns_hexer', 'goblin_scout', 'goblin_brute', 'cutpurse', 'sniper', 'trickster', 'stronghold_trickster', 'guard_dog'];

function unlockNewEnemies(state: GameState): void {
  const fresh = new Set(V26_ENEMIES.map(enemyFindKey));
  for (const area of EXPLORE_AREAS) {
    const keys = areaFindKeys(area);
    const old = keys.filter((key) => !fresh.has(key));
    if (old.length === keys.length || !old.every((key) => isFound(state, key))) continue;
    for (const key of keys.filter((k) => fresh.has(k))) {
      const need = findsNeededFor(state, key);
      if (need !== null) state.found[key] = Math.max(state.found[key] ?? 0, need);
    }
  }
}

/** Builds a clean GameState from untrusted data, dropping anything unknown or invalid. */
function sanitize(input: unknown, now: number): GameState {
  if (!isObject(input)) throw new Error('That save data is not valid.');
  let raw = input;
  const version = nonNegative(raw.version);
  if (version < 1) throw new Error('That save data is not valid.');
  if (version > SAVE_VERSION) {
    throw new NewerSaveError(
      'That save is from a newer version of the game. Refresh the page to update, then try again.',
    );
  }

  // v25: the materials rework renamed and merged items (see upgradeToMaterials).
  if (version < 25) raw = upgradeToMaterials(raw);
  // v26: stone and sand spots' mastery joins the Stone vein's and Sand Pit's.
  if (version < 26) raw = mergeSpotMastery(raw);

  const state = newGame(now);
  state.createdAt = nonNegative(raw.createdAt, now);
  state.lastTick = Math.min(nonNegative(raw.lastTick, now), now);
  state.lastSaved = nonNegative(raw.lastSaved, now);

  const skills = isObject(raw.skills) ? raw.skills : {};
  for (const id of SKILL_IDS) {
    const skill = skills[id];
    const xp = isObject(skill) ? nonNegative(skill.xp) : 0;
    // Before v24 the XP is on the five-tier curve (and before v3 on an older one still).
    const v23 = version < 3 ? convertV2SkillXp(xp) : xp;
    state.skills[id].xp = version < 24 ? convertToTenTiers(v23, V23_SKILL_TOTALS, xpForLevel) : v23;
    // Exploration keeps every area, elite and town it had reached (their gates didn't all halve).
    if (version < 24 && id === 'exploration') {
      const reached = Math.max(1, ...V23_EXPLORATION_GATES.filter(([old]) => old <= v23Level(v23)).map(([, now]) => now));
      state.skills[id].xp = Math.max(state.skills[id].xp, xpForLevel(reached));
    }
  }
  if (version < 23) raw = upgradeToRegions(raw, levelForXp(state.skills.exploration.xp));

  // Added in save v4; older saves start every attribute at level 1.
  const attributes = isObject(raw.attributes) ? raw.attributes : {};
  for (const id of TRAINED_ATTRIBUTE_IDS) {
    const attribute = attributes[id];
    const xp = isObject(attribute) ? nonNegative(attribute.xp) : 0;
    const v23 = version < 18 ? convertV17AttributeXp(xp) : xp;
    state.attributes[id].xp = version < 24 ? convertToTenTiers(v23, V23_ATTRIBUTE_TOTALS, attributeXpForLevel) : v23;
  }

  // Added in save v5; older saves start attribute mastery at 0.
  const attributeMastery = isObject(raw.attributeMastery) ? raw.attributeMastery : {};
  for (const id of TRAINED_ATTRIBUTE_IDS) {
    const xp = nonNegative(attributeMastery[id]);
    state.attributeMastery[id] = version < 18 ? convertV17MasteryXp(xp) : xp;
  }

  // Added in save v2; v1 saves simply have no mastery yet.
  const mastery = isObject(raw.mastery) ? raw.mastery : {};
  for (const [key, value] of Object.entries(mastery)) {
    const xp = nonNegative(value);
    if (xp > 0 && describeMasteryKey(key)) state.mastery[key] = version < 18 ? convertV17MasteryXp(xp) : xp;
  }

  // Keys may carry a quality since v6 ("copper_sword@fine"); unknown items are dropped.
  const inventory = isObject(raw.inventory) ? raw.inventory : {};
  for (const [key, value] of Object.entries(inventory)) {
    const qty = Math.floor(nonNegative(value));
    if (qty > 0 && itemView(key)) state.inventory[key] = qty;
  }

  // Added in save v6. An equipped item must exist and fit its slot. A loaded save keeps exactly what it
  // wore: an empty slot stays empty (a new game's starting dagger is only for new lives).
  const equipment = isObject(raw.equipment) ? raw.equipment : {};
  for (const slot of GEAR_SLOTS) {
    const key = equipment[slot];
    const gear = typeof key === 'string' ? itemView(key)?.def.gear : undefined;
    state.equipment[slot] = typeof key === 'string' && gear && fitsSlot(gear, slot) ? key : null;
  }
  // Nothing fits in the off hand next to a two-handed weapon (save v16): it goes back to the Bank.
  const { weapon, offhand } = state.equipment;
  if (offhand && weapon && itemView(weapon)?.def.gear?.twoHanded) {
    state.inventory[offhand] = (state.inventory[offhand] ?? 0) + 1;
    state.equipment.offhand = null;
  }

  // ---- Exploring (added in save v10): finds and the shrine's bonus ----
  const found = version >= 10 && isObject(raw.found) ? raw.found : {};
  for (const [key, value] of Object.entries(found)) {
    const n = Math.floor(nonNegative(value));
    if (n > 0 && isFindKey(key)) state.found[key] = n;
  }
  const buffs = isObject(raw.buffs) ? raw.buffs : {};
  state.buffs.shrineMs = Math.min(MAX_BLESSING_MS, nonNegative(buffs.shrineMs));
  // The active potion and weapon coating (save v14): a real potion or poison, with a sensible count left.
  const potion = buffs.potion;
  if (isObject(potion) && typeof potion.itemId === 'string' && potionInfo(potion.itemId)) {
    const left = Math.min(1000, Math.floor(nonNegative(potion.fightsLeft)));
    if (left > 0) state.buffs.potion = { itemId: potion.itemId, fightsLeft: left };
  }
  const coat = buffs.poison;
  if (isObject(coat) && typeof coat.itemId === 'string' && poisonInfo(coat.itemId)) {
    const left = Math.min(1000, Math.floor(nonNegative(coat.hitsLeft)));
    if (left > 0) state.buffs.poison = { itemId: coat.itemId, hitsLeft: left };
  }

  // ---- Rebirth (added in save v11): life number, shop upgrades, the grave and achievements ----
  // Read before anything that checks finds, since Old Trails changes how many are needed.
  const rebirth = isObject(raw.rebirth) ? raw.rebirth : {};
  state.rebirth.life = Math.max(1, Math.floor(nonNegative(rebirth.life, 1)));
  const upgrades = isObject(rebirth.upgrades) ? rebirth.upgrades : {};
  for (const [id, value] of Object.entries(upgrades)) {
    if (!isUpgradeId(id)) continue;
    const rank = Math.min(UPGRADE_BY_ID[id].costs.length, Math.floor(nonNegative(value)));
    if (rank > 0) state.rebirth.upgrades[id] = rank;
  }
  const grave = isObject(rebirth.grave) ? rebirth.grave : null;
  if (grave && state.rebirth.life > 1) {
    const items: Record<string, number> = {};
    const graveItems = isObject(grave.items) ? grave.items : {};
    for (const [key, value] of Object.entries(graveItems)) {
      const qty = Math.floor(nonNegative(value));
      if (qty > 0 && key !== LUCKY_COIN_ID && itemView(key)) items[key] = qty;
    }
    const life = Math.min(state.rebirth.life - 1, Math.max(1, Math.floor(nonNegative(grave.life, 1))));
    state.rebirth.grave = { life, items };
  }
  const achievements = Array.isArray(raw.achievements) ? raw.achievements : [];
  state.achievements = achievements.filter(
    (id, i): id is string => typeof id === 'string' && !!ACHIEVEMENT_BY_ID[id] && achievements.indexOf(id) === i,
  );

  // ---- Added in save v12: items ever obtained (Completion Log) and Auto-explore ----
  const seen = Array.isArray(raw.itemsSeen) ? raw.itemsSeen : [];
  state.itemsSeen = seen.filter((id, i): id is string => typeof id === 'string' && !!ITEMS[id] && seen.indexOf(id) === i);
  // Older saves: whatever is in the Bank or worn has been obtained.
  for (const key of [...Object.keys(state.inventory), ...GEAR_SLOTS.map((slot) => state.equipment[slot])]) {
    const baseId = key ? baseIdOf(key) : null;
    if (baseId && ITEMS[baseId] && !state.itemsSeen.includes(baseId)) state.itemsSeen.push(baseId);
  }
  const auto = isObject(raw.autoExplore) ? raw.autoExplore : {};
  state.autoExplore.on = typeof auto.on === 'boolean' ? auto.on : true;
  state.autoExplore.returnTo = typeof auto.returnTo === 'string' && exploreArea(auto.returnTo) ? auto.returnTo : null;

  // ---- Added in save v13: the trip log ----
  const trip = Array.isArray(raw.tripLog) ? raw.tripLog : [];
  state.tripLog = trip.filter((line): line is string => typeof line === 'string' && line.length <= 500).slice(-TRIP_LOG_LINES);

  const action = raw.action;
  if (
    isObject(action) &&
    typeof action.skill === 'string' &&
    ([...ACTION_SKILL_IDS, ...STUDY_SKILL_IDS] as string[]).includes(action.skill) &&
    typeof action.target === 'string'
  ) {
    state.action = { skill: action.skill as SkillId, target: action.target, progressMs: nonNegative(action.progressMs) };
  }

  const stats = isObject(raw.stats) ? raw.stats : {};
  state.stats.actionsCompleted = Math.floor(nonNegative(stats.actionsCompleted));
  // Added in save v5. Coins held can never be more than coins ever found.
  state.stats.luckyCoinsFound = Math.max(
    Math.floor(nonNegative(stats.luckyCoinsFound)),
    state.inventory[LUCKY_COIN_ID] ?? 0,
  );

  // ---- The camp's buildings (added in save v19); older saves start with a bare camp ----
  // Read before the hero's HP and any fight, which both look at the hero's stats.
  const camp = isObject(raw.camp) ? raw.camp : {};
  const campBuilt = isObject(stats.campBuilt) ? stats.campBuilt : {};
  for (const id of BUILDING_IDS) {
    const level = (v: unknown) => Math.min(BUILDING_LEVELS, Math.floor(nonNegative(v)));
    state.camp[id] = level(camp[id]);
    state.stats.campBuilt[id] = Math.max(state.camp[id], level(campBuilt[id]));
  }

  // ---- The Garden and Pasture (added in save v20); older saves start them empty ----
  const farm = isObject(raw.farm) ? raw.farm : {};
  const plots = Array.isArray(farm.plots) ? farm.plots : [];
  state.farm.plots.forEach((plot, i) => {
    const p: unknown = plots[i];
    const crop = isObject(p) && typeof p.cropId === 'string' ? CROP_BY_ID[p.cropId] : undefined;
    if (!isObject(p) || !crop) return;
    plot.cropId = crop.id;
    plot.growing = p.growing === true;
    plot.progressMs = plot.growing ? Math.min(crop.growMs, nonNegative(p.progressMs)) : 0;
  });
  const pens = Array.isArray(farm.pens) ? farm.pens : [];
  state.farm.pens.forEach((pen, i) => {
    const p: unknown = pens[i];
    const animal = isObject(p) && typeof p.animalId === 'string' ? RAISED_BY_ID[p.animalId] : undefined;
    if (!isObject(p) || !animal) return;
    pen.animalId = animal.id;
    pen.herd = Math.min(HERD_FULL, Math.max(HERD_START, Math.floor(nonNegative(p.herd))));
    pen.fed = p.fed === true;
    pen.progressMs = pen.fed ? Math.min(animal.growMs, nonNegative(p.progressMs)) : 0;
  });
  state.stats.harvests = Math.floor(nonNegative(stats.harvests));

  // ---- Towns, tools and Thieving (added in save v21); older saves start with no tools ----
  const tools = isObject(raw.tools) ? raw.tools : {};
  const toolsOwned = isObject(stats.toolsOwned) ? stats.toolsOwned : {};
  for (const id of GATHERING_SKILL_IDS) {
    const tier = (v: unknown) => Math.min(TOOL_TIERS, Math.floor(nonNegative(v)));
    state.tools[id] = tier(tools[id]);
    state.stats.toolsOwned[id] = Math.max(state.tools[id], tier(toolsOwned[id]));
  }
  const ids = (v: unknown, known: (id: string) => boolean) => (Array.isArray(v) ? [...new Set(v.filter((id): id is string => typeof id === 'string' && known(id)))] : []);
  state.bossesBeaten = ids(raw.bossesBeaten, (id) => !!ENEMIES[id]?.boss);
  // Older saves only have lifetime kills, but every boss leaves a trophy, and those are lost at rebirth. (Before
  // v23, the Captain's Badge meant Greenmeadow's hideout and the Mire Crown Mirewood's.)
  if (version < 21) {
    const OLD_TROPHIES: Record<string, string> = { captains_badge: 'goblin_king', mire_crown: 'bandit_captain', drake_scale: 'cinder_drake' };
    for (const [trophy, boss] of Object.entries(OLD_TROPHIES)) if (state.inventory[trophy] && !state.bossesBeaten.includes(boss)) state.bossesBeaten.push(boss);
  }
  state.uniquesFound = ids(raw.uniquesFound, (id) => !!ITEMS[id]);
  // ---- Regions (added in save v23): each boss area's count, and the areas ever charted ----
  const bossAreas = isObject(raw.bossAreas) ? raw.bossAreas : {};
  for (const [id, v] of Object.entries(bossAreas)) {
    if (exploreArea(id)?.kind !== 'boss' || !isObject(v)) continue;
    const need = Math.max(10, Math.min(100_000, Math.floor(nonNegative(v.need, 10))));
    state.bossAreas[id] = { kills: Math.min(need, Math.floor(nonNegative(v.kills))), need, awayMs: nonNegative(v.awayMs) };
  }
  state.stats.areasCharted = ids(stats.areasCharted, (id) => !!exploreArea(id));
  if (version < 23) noteCharted(state);
  if (version < 25) unlockStoneAndSand(state);
  if (version < 26) unlockNewEnemies(state);
  // The Trophy Hall's shelves (save v26).
  const hall = Array.isArray(raw.trophyHall) ? raw.trophyHall : [];
  state.trophyHall = hall.filter((id, i): id is string => typeof id === 'string' && Object.values(TROPHY_OF).includes(id) && hall.indexOf(id) === i);
  state.stats.steals = Math.floor(nonNegative(stats.steals));
  state.stats.townsReached = ids(stats.townsReached, (id) => !!TOWN_BY_ID[id]);

  // ---- Astrology and classes (added in save v22); older saves have no class until the player picks one ----
  // Read before the hero's HP and any fight, like the camp above.
  const bought = (v: unknown, known: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(isObject(v) ? v : {}).filter(([key, on]) => on === true && key in known)) as Record<string, boolean>;
  state.planets = bought(raw.planets, PLANET_UPGRADE_BY_KEY);
  state.constellations = bought(raw.constellations, STAR_BY_KEY);
  state.heroClass = isClassId(raw.heroClass) ? raw.heroClass : null;
  state.attuned = isClassId(raw.attuned) && raw.attuned !== state.heroClass && starCount(state, raw.attuned) > 0 ? raw.attuned : null;

  // ---- Combat (added in save v7) ----
  const kills = isObject(stats.kills) ? stats.kills : {};
  for (const [id, value] of Object.entries(kills)) {
    const n = Math.floor(nonNegative(value));
    if (n > 0 && ENEMIES[id]) state.stats.kills[id] = n;
  }
  // Added in save v11. Older saves: a Masterwork in the Bank or worn means one was crafted. (Later ones may be stolen.)
  state.stats.masterworks = Math.floor(nonNegative(stats.masterworks));
  const owned = [...Object.keys(state.inventory), ...GEAR_SLOTS.map((slot) => state.equipment[slot])];
  if (version < 11 && !state.stats.masterworks && owned.some((key) => key && itemView(key)?.quality === 'masterwork')) {
    state.stats.masterworks = 1;
  }

  const claimed = Array.isArray(stats.bossCoinsClaimed) ? stats.bossCoinsClaimed : [];
  state.stats.bossCoinsClaimed = claimed.filter(
    (id, i): id is string => typeof id === 'string' && !!ENEMIES[id]?.boss && claimed.indexOf(id) === i,
  );

  const settings = isObject(raw.combatSettings) ? raw.combatSettings : {};
  const foodKey = settings.foodKey;
  state.combatSettings.foodKey = typeof foodKey === 'string' && itemView(foodKey)?.def.food ? foodKey : null;
  const eatBelow = typeof settings.eatBelow === 'number' ? settings.eatBelow : 0.5;
  state.combatSettings.eatBelow = Math.max(0.1, Math.min(0.9, eatBelow));
  // The combat potion slot (save v14; since v25 one slot for a potion or the Poison).
  const combatKey = settings.potionKey;
  state.combatSettings.potionKey = typeof combatKey === 'string' && (potionInfo(combatKey) || poisonInfo(combatKey)) ? combatKey : null;
  state.combatSettings.poisonKey = null;
  // The skill potion (save v25), and the Gatherer's Draught brews that last longer.
  state.skillPotionKey = typeof raw.skillPotionKey === 'string' && skillPotionInfo(raw.skillPotionKey) ? raw.skillPotionKey : null;
  const skillBuff = buffs.skillPotion;
  if (isObject(skillBuff) && typeof skillBuff.itemId === 'string' && skillPotionInfo(skillBuff.itemId)) {
    const left = Math.min(10_000, Math.floor(nonNegative(skillBuff.actionsLeft)));
    if (left > 0) state.buffs.skillPotion = { itemId: skillBuff.itemId, actionsLeft: left };
  }
  const longBrews = isObject(raw.longBrews) ? raw.longBrews : {};
  for (const [id, v] of Object.entries(longBrews)) {
    if (!ITEMS[id] || !isObject(v)) continue;
    const count = Math.min(100_000, Math.floor(nonNegative(v.count)));
    const bonus = Math.min(1, nonNegative(v.bonus));
    if (count > 0 && bonus > 0) state.longBrews[id] = { count, bonus };
  }

  // ---- Magic (added in save v8) ----
  // Older saves keep the new game's defaults: Ember Dart and Mend in the slots, heal below 60%.
  if (version >= 8) {
    const spellIn = (value: unknown, kind: SpellKind): string | null =>
      typeof value === 'string' && SPELL_BY_ID[value]?.kind === kind ? value : null;
    state.combatSettings.attackSpell = spellIn(settings.attackSpell, 'attack');
    state.combatSettings.supportSpell = spellIn(settings.supportSpell, 'support');
    const healBelow = typeof settings.healBelow === 'number' ? settings.healBelow : 0.6;
    state.combatSettings.healBelow = Math.max(0.1, Math.min(0.9, healBelow));
  }

  // A Fight page fight needs an enemy found while exploring (save v10), and bosses are only
  // fought while exploring, so older saves' fights end here.
  const combat = isObject(raw.combat) ? sanitizeBattle(raw.combat, version, false) : null;
  const enemy = combat ? ENEMIES[combat.enemyId] : undefined;
  if (combat && enemy && !enemy.boss && isFound(state, enemyFindKey(enemy.id))) {
    state.combat = combat;
    state.action = null; // one thing at a time
  }

  const explore = sanitizeExplore(raw.explore, version);
  if (explore) {
    state.explore = explore;
    state.action = null;
    state.combat = null;
  }

  const hero = isObject(raw.hero) ? raw.hero : {};
  const fullHp = maxHp(state);
  state.hero.hp = Math.min(fullHp, nonNegative(hero.hp, fullHp));
  // Added in save v8; older saves start with full mana.
  const fullMana = maxMana(state);
  state.hero.mana = Math.min(fullMana, nonNegative(hero.mana, fullMana));
  return state;
}

/**
 * Moves XP from an old curve to the current one, keeping the level and the share of progress toward the
 * next. `oldTotals[level]` is the total XP the old curve needed for a level.
 */
function convertCurve(oldXp: number, oldTotals: number[], first: number, xpFor: (level: number) => number): number {
  const max = oldTotals.length - 1;
  let level = first;
  while (level < max && oldXp >= oldTotals[level + 1]) level++;
  if (level >= max) return xpFor(max);
  const fraction = (oldXp - oldTotals[level]) / (oldTotals[level + 1] - oldTotals[level]);
  return xpFor(level) + fraction * (xpFor(level + 1) - xpFor(level));
}

/** Total XP for each level of a curve: `base` for level 2, then `growth` times more per level. */
function curveTotals(base: number, growth: number, maxLevel: number): number[] {
  const totals = [0, 0];
  for (let level = 1; level < maxLevel; level++) totals[level + 1] = totals[level] + Math.round(base * growth ** (level - 1));
  return totals;
}

/** Skill and attribute XP before save v24 (five tiers, one every 20 levels). */
const V23_SKILL_TOTALS = curveTotals(150, 1.065, MAX_LEVEL);
const V23_ATTRIBUTE_TOTALS = curveTotals(30, 1.096, MAX_ATTRIBUTE_LEVEL);
const v23XpFor = (totals: number[]) => (level: number) => totals[Math.max(1, Math.min(totals.length - 1, level))];

/** Exploration levels that opened areas, elites and towns before v24, and the levels that open them now. */
const V23_EXPLORATION_GATES: [number, number][] = [
  [4, 4], [5, 5], [7, 7], [10, 10],
  [20, 10], [23, 13], [25, 15], [26, 16], [30, 19],
  [40, 20], [43, 23], [45, 25], [46, 26], [50, 29],
];

/** A level on the five-tier curve. */
function v23Level(xp: number): number {
  let level = 1;
  while (level < MAX_LEVEL && xp >= V23_SKILL_TOTALS[level + 1]) level++;
  return level;
}

/**
 * Moves XP from the five-tier curve to the ten-tier one (v24), keeping the hero's place in their tier: levels 1–20
 * become 1–10, and from there each old level is half a new one (40 becomes 20, 25 about 12, 100 becomes 50).
 */
function convertToTenTiers(oldXp: number, oldTotals: number[], xpFor: (level: number) => number): number {
  const max = oldTotals.length - 1;
  let level = 1;
  while (level < max && oldXp >= oldTotals[level + 1]) level++;
  const fraction = level >= max ? 0 : (oldXp - oldTotals[level]) / (oldTotals[level + 1] - oldTotals[level]);
  const old = level + fraction;
  const now = old < 20 ? 1 + ((old - 1) * 9) / 19 : old / 2;
  const whole = Math.floor(now);
  return xpFor(whole) + (now - whole) * (xpFor(whole + 1) - xpFor(whole));
}

/** Attribute XP before save v18: 60 XP for level 2, ×1.06 per level. */
const V17_ATTRIBUTE_TOTALS = [0, 0];
for (let level = 1; level < MAX_ATTRIBUTE_LEVEL; level++) {
  V17_ATTRIBUTE_TOTALS[level + 1] = V17_ATTRIBUTE_TOTALS[level] + Math.round(60 * 1.06 ** (level - 1));
}
/** Onto the v18–v23 attribute curve (the v24 conversion follows). */
const convertV17AttributeXp = (xp: number) => convertCurve(xp, V17_ATTRIBUTE_TOTALS, 1, v23XpFor(V23_ATTRIBUTE_TOTALS));

/** Mastery XP before save v18: 30 + 3 × level^1.5 per level (and a fifth of today's XP per action). */
const V17_MASTERY_TOTALS = [0];
for (let level = 0; level < MAX_MASTERY; level++) {
  V17_MASTERY_TOTALS[level + 1] = V17_MASTERY_TOTALS[level] + Math.round(30 + 3 * level ** 1.5);
}
const convertV17MasteryXp = (xp: number) => convertCurve(xp, V17_MASTERY_TOTALS, 0, masteryXpForLevel);

/**
 * Saves before v3 used a 50-level curve (40 XP for level 2, ×1.14 per level).
 * Converts that XP so the player keeps the same level and the same progress toward the next one.
 */
function convertV2SkillXp(oldXp: number): number {
  const OLD_MAX = 50;
  const oldTotals = [0, 0];
  for (let level = 1; level < OLD_MAX; level++) {
    oldTotals[level + 1] = oldTotals[level] + Math.round(40 * 1.14 ** (level - 1));
  }
  let level = 1;
  while (level < OLD_MAX && oldXp >= oldTotals[level + 1]) level++;
  // Onto the v3–v23 skill curve (the v24 conversion follows).
  const xpFor = v23XpFor(V23_SKILL_TOTALS);
  if (level >= OLD_MAX) return xpFor(OLD_MAX);
  const fraction = (oldXp - oldTotals[level]) / (oldTotals[level + 1] - oldTotals[level]);
  return Math.round(xpFor(level) + fraction * (xpFor(level + 1) - xpFor(level)));
}

function toBase64(text: string): string {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(b64: string): string {
  const binary = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}
