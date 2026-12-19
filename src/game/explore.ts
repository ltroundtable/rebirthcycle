// Exploring (Milestone 6): the hero walks through an area, and every few seconds something turns
// up: an enemy, a gathering spot or an event. Finding spots and enemies enough times unlocks them
// for idle play. Fights use the same action bar as the Fight page (see runBattle in combat.ts).

import { gatherDurationMs, gatherRewards, lieLowMs, rollGold, rollLuckyCoin, rollRareFind, stealRewards } from './actions';
import { luck } from './attributes';
import { campBonus } from './buildings';
import { EVENT_MULTIPLIER, PLANET_FOR_SKILL, SECOND_CHANCE } from './data/astrology';
import { autoEat, freshFoe, heroStats, landChance, newBattle, openingTimerMs, pushLine, runBattle, theName } from './combat';
import { ENEMIES, enemyHitChance, XP_PER_DAMAGE_DODGED, XP_PER_DAMAGE_TAKEN, type EnemyDef } from './data/combat';
import {
  BOSS_CHANCE,
  BOSS_KILLS_FIRST,
  BOSS_KILLS_STEP,
  BOSS_RESET_MS,
  CACHE_QTY,
  CACHE_RARE_BASE,
  CACHE_RARE_PER_LUCK,
  CACHE_ROLLS,
  ELITE_SHARE,
  ELITE_WINS_FOR_BOSS_AREA,
  enemyFindKey,
  EXPLORE_COIN_MULTIPLIER,
  exploreArea,
  findXp,
  killXp,
  regionElites,
  RICH_MULTIPLIER,
  SHRINE_MS,
  SHRINE_XP_BONUS,
  TRAP_DAMAGE_SHARE,
  WALK_MS,
  type EncounterKind,
  type EncounterWeights,
  type ExploreAreaDef,
} from './data/exploration';
import { findNode, GATHERING, masteryNodeId } from './data/gathering';
import { takeStealHit } from './steal';
import { ITEMS } from './data/items';
import { GRAVE_CHANCE } from './data/rebirth';
import { SKILLS, type GatheringSkillId } from './data/skills';
import { areaChartProgress, areaCharted, findsNeededFor, foundCount, noteCharted } from './finds';
import { upgradeRank } from './upgrades';
import { itemView } from './itemInfo';
import { masteryKey, masteryLevel, masterySpeedMultiplier } from './mastery';
import { addAttributeXp, addItem, addMasteryXp, addXp } from './rewards';
import { hasPlanet, planetSpeed } from './stars';
import { TRIP_LOG_LINES, type BossAreaState, type ExploreState, type GameState } from './state';
import { pushFightFx, type Summary } from './summary';
import { beginFight } from './potions';
import { levelForXp } from './xp';

/** Lines kept in the exploring journal. */
export const JOURNAL_LINES = TRIP_LOG_LINES;

/** How each gathering skill's spots read in the journal. */
export const SPOT_WORDS: Record<GatheringSkillId, { noun: string; past: string; verb: string; it?: string }> = {
  woodcutting: { noun: 'tree', past: 'Chopped', verb: 'chop' },
  mining: { noun: 'vein', past: 'Mined', verb: 'mine' },
  fishing: { noun: 'fishing spot', past: 'Fished', verb: 'fish' },
  foraging: { noun: 'patch', past: 'Foraged', verb: 'forage' },
  hunting: { noun: '', past: 'Hunted', verb: 'hunt' },
  extracting: { noun: '', past: 'Tapped', verb: 'tap' },
  thieving: { noun: '', past: 'Robbed', verb: 'rob', it: 'them' },
};

/** "Pine tree", "Sunpetal patch", "Meadow Hare" (Hunting has no noun after the name). */
export function spotName(skill: GatheringSkillId, nodeName: string): string {
  // Stone and sand spots, the Stone vein and the Sand Pit say what they are already (v0.25.0).
  const node = GATHERING[skill].nodes.find((n) => n.name === nodeName);
  if (node?.exploreOnly || (skill === 'mining' && node?.noRareFinds)) return nodeName;
  const noun = SPOT_WORDS[skill].noun;
  return noun ? `${nodeName} ${noun}` : nodeName;
}

export function explorationLevel(state: GameState): number {
  return levelForXp(state.skills.exploration.xp);
}

/** Wins over an elite in this life (they count as its finds, v0.23.0). */
export function eliteWins(state: GameState, eliteId: string): number {
  return foundCount(state, enemyFindKey(eliteId));
}

/** A boss area opens once each of its region's three elites has been beaten 3 times in this life (v0.23.0). */
export function bossAreaOpen(state: GameState, regionId: string): boolean {
  return regionElites(regionId).every((id) => eliteWins(state, id) >= ELITE_WINS_FOR_BOSS_AREA);
}

/** A normal area opens with Exploration; a boss area once the region's elites are beaten enough. */
export function areaUnlocked(state: GameState, area: ExploreAreaDef): boolean {
  return area.kind === 'boss' ? bossAreaOpen(state, area.regionId) : explorationLevel(state) >= area.unlockLevel;
}

/** What a locked area is waiting on, e.g. "Reach Exploration 4" or "Beat each of Greenmeadow's elites 3 times (2/3, 0/3, 0/3)". */
export function areaLockText(state: GameState, area: ExploreAreaDef): string {
  if (area.kind !== 'boss') return `Reach Exploration ${area.unlockLevel}`;
  const wins = regionElites(area.regionId).map((id) => `${ENEMIES[id]?.name ?? id} ${Math.min(eliteWins(state, id), ELITE_WINS_FOR_BOSS_AREA)}/${ELITE_WINS_FOR_BOSS_AREA}`);
  return `Beat each of the region's elites ${ELITE_WINS_FOR_BOSS_AREA} times (${wins.join(', ')})`;
}

/**
 * Whether the area's elite can turn up while exploring it: the area must be charted (every spot and
 * enemy unlocked) and Exploration must reach the elite's level (v0.23.0; bosses worked this way before).
 */
export function eliteAppears(state: GameState, area: ExploreAreaDef): boolean {
  return area.eliteId !== null && explorationLevel(state) >= area.eliteLevel && areaCharted(state, area);
}

/** What the elite is still waiting on, e.g. "once Brookside is charted (4/5) and you reach Exploration 4", or null. */
export function eliteWaitingOn(state: GameState, area: ExploreAreaDef): string | null {
  const chart = areaChartProgress(state, area);
  const charted = chart.have >= chart.need;
  const levelMet = explorationLevel(state) >= area.eliteLevel;
  const chartText = `${area.name} is charted (${chart.have}/${chart.need} unlocked)`;
  if (!charted && !levelMet) return `once ${chartText} and you reach Exploration ${area.eliteLevel}`;
  if (!charted) return `once ${chartText}`;
  if (!levelMet) return `once you reach Exploration ${area.eliteLevel}`;
  return null;
}

/** A boss area's count (kills toward the boss, and how many it needs), or the fresh one. */
export function bossTrack(state: GameState, areaId: string): BossAreaState {
  return state.bossAreas[areaId] ?? { kills: 0, need: BOSS_KILLS_FIRST, awayMs: 0 };
}

/** Whether the boss can come around now: enough kills in its area since the last win. */
export function bossDue(state: GameState, area: ExploreAreaDef): boolean {
  if (area.kind !== 'boss') return false;
  const t = bossTrack(state, area.id);
  return t.kills >= t.need;
}

/** Counts a kill in a boss area toward its boss, or (the boss itself) puts the count up by 10 for next time. */
function countBossAreaKill(state: GameState, area: ExploreAreaDef, enemy: EnemyDef): void {
  if (area.kind !== 'boss') return;
  const t = { ...bossTrack(state, area.id), awayMs: 0 };
  if (enemy.id === area.bossId) {
    t.kills = 0;
    t.need += BOSS_KILLS_STEP;
  } else {
    t.kills++;
  }
  state.bossAreas[area.id] = t;
}

/** Called as time passes: a boss area the hero is away from counts down to its reset (offline too). */
export function tickBossAreas(state: GameState, ms: number): void {
  const here = state.explore?.areaId;
  for (const [id, t] of Object.entries(state.bossAreas)) {
    if (id === here) {
      t.awayMs = 0;
      continue;
    }
    t.awayMs += ms;
    if (t.awayMs >= BOSS_RESET_MS) delete state.bossAreas[id];
  }
}

export function areaMasteryKey(areaId: string): string {
  return masteryKey('exploration', areaId);
}

export function areaMasteryLevel(state: GameState, areaId: string): number {
  return masteryLevel(state.mastery[areaMasteryKey(areaId)] ?? 0);
}

/** Time between encounters: 5 seconds, 0.5% faster per area mastery level (v0.24.0), and 5% with Rove's help. */
export function walkMs(state: GameState, area: ExploreAreaDef): number {
  return WALK_MS * masterySpeedMultiplier(areaMasteryLevel(state, area.id)) * planetSpeed(state, 'exploration');
}

/** A new trip into an area: it starts with a walk. */
export function newTrip(state: GameState, area: ExploreAreaDef): ExploreState {
  const walk = walkMs(state, area);
  return { areaId: area.id, phase: 'walk', phaseMs: walk, spot: null, battle: newBattle('', 0, walk) };
}

function journal(summary: Summary, line: string): void {
  summary.exploreLog.push(line);
  if (summary.exploreLog.length > JOURNAL_LINES) summary.exploreLog.shift();
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
/** An area's spot, by weight (v0.25.0: stone and sand spots turn up half as often). */
function pickSpot(area: ExploreAreaDef): ExploreAreaDef['spots'][number] {
  const total = area.spots.reduce((sum, s) => sum + s.weight, 0);
  let roll = Math.random() * total;
  for (const s of area.spots) {
    roll -= s.weight;
    if (roll < 0) return s;
  }
  return area.spots[area.spots.length - 1];
}
export const aOrAn = (name: string) => (/^[aeiou]/i.test(name) ? `an ${name}` : `a ${name}`);

/** How likely each kind of encounter is (weights out of 100). With Rove's help, caches and shrines double and the rest makes room. */
export function encounterWeights(state: GameState, area: ExploreAreaDef): EncounterWeights {
  const w = area.weights;
  if (!hasPlanet(state, 'exploration', 'major2')) return w;
  const more = (w.cache + w.shrine) * (EVENT_MULTIPLIER - 1);
  const rest = 1 - more / (w.enemy + w.gather);
  return { enemy: w.enemy * rest, gather: w.gather * rest, cache: w.cache * EVENT_MULTIPLIER, trap: w.trap, shrine: w.shrine * EVENT_MULTIPLIER };
}

function rollKind(state: GameState, area: ExploreAreaDef): EncounterKind {
  const entries = Object.entries(encounterWeights(state, area)) as [EncounterKind, number][];
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = Math.random() * total;
  for (const [kind, weight] of entries) {
    roll -= weight;
    if (roll < 0) return kind;
  }
  return 'enemy';
}

/** Counts a find (sometimes as two, with Rove's help). When it reaches the area's find count, it unlocks for idle play. */
function countFind(state: GameState, summary: Summary, key: string, unlockLine: string): void {
  const before = foundCount(state, key);
  const needed = findsNeededFor(state, key);
  const twice = needed !== null && before < needed && hasPlanet(state, 'exploration', 'major1') && Math.random() < SECOND_CHANCE;
  const after = before + (twice ? 2 : 1);
  state.found[key] = after;
  summary.finds[key] = (summary.finds[key] ?? 0) + 1;
  if (twice) {
    summary.sky.extra++;
    journal(summary, `${PLANET_FOR_SKILL.exploration.name} is bright today: this find counts twice.`);
  }
  if (needed !== null && before < needed && after >= needed) {
    summary.unlocks.push(key);
    journal(summary, unlockLine);
    noteCharted(state);
  }
}

function startWalk(state: GameState, ex: ExploreState, area: ExploreAreaDef): void {
  const walk = walkMs(state, area);
  ex.phase = 'walk';
  ex.phaseMs = walk;
  ex.spot = null;
  ex.battle.respawnMs = walk;
}

function meetEnemy(state: GameState, ex: ExploreState, area: ExploreAreaDef, summary: Summary): void {
  // A boss area's boss comes around once enough of its enemies have fallen (v0.23.0); a normal area's elite
  // roams once the area is charted.
  const boss = area.bossId !== null && bossDue(state, area) && Math.random() < BOSS_CHANCE;
  const elite = !boss && area.eliteId !== null && eliteAppears(state, area) && Math.random() < ELITE_SHARE;
  const id = boss ? area.bossId! : elite ? area.eliteId! : pick(area.enemyIds);
  const enemy = ENEMIES[id];
  if (!enemy) {
    startWalk(state, ex, area);
    return;
  }
  // An elite's finds are wins, counted when it's beaten (in onKill).
  if (!boss && !elite) countFind(state, summary, enemyFindKey(id), `${enemy.name} unlocked: you can now fight it on the Fight page.`);
  journal(summary, boss ? `${capitalize(theName(enemy))} blocks the path!` : elite ? `${capitalize(theName(enemy))} crosses your path!` : `${capitalize(aOrAn(enemy.name))} attacks!`);
  ex.phase = 'fight';
  ex.phaseMs = 0;
  ex.spot = null;
  const c = ex.battle;
  c.enemyId = id;
  c.enemyHp = enemy.maxHp;
  c.enemyTimerMs = openingTimerMs(state);
  c.respawnMs = 0;
  c.poison = null;
  freshFoe(c);
  beginFight(state, summary, (line) => pushLine(summary.exploreFightLog, line));
}

function meetSpot(state: GameState, ex: ExploreState, area: ExploreAreaDef, summary: Summary): void {
  const spot = pickSpot(area);
  const node = findNode(spot.skill, spot.nodeId);
  if (!node) {
    startWalk(state, ex, area);
    return;
  }
  const skill = SKILLS[spot.skill];
  const words = SPOT_WORDS[spot.skill];
  const rich = Math.random() < area.richChance + campBonus(state, 'lookout');
  // A stone or sand spot counts toward the idle Stone vein or Sand Pit (v0.25.0).
  const idle = node.exploreOnly ? findNode(spot.skill, node.exploreOnly.unlocks) : node;
  countFind(state, summary, spot.findKey, `${idle?.name ?? node.name} unlocked: you can now ${words.verb} ${words.it ?? 'it'} on the ${skill.name} page.`);
  if (levelForXp(state.skills[spot.skill].xp) < node.level) {
    const name = spotName(spot.skill, node.name);
    journal(
      summary,
      `You ${node.mark ? 'meet' : 'find'} ${rich ? `a rich ${name}` : aOrAn(name)}, but you need ${skill.name} ${node.level} to ${words.verb} ${words.it ?? 'it'} (${gainFindXp(state, findXp(area), summary)}).`,
    );
    startWalk(state, ex, area);
    return;
  }
  const time = gatherDurationMs(state, spot.skill, node);
  ex.phase = 'gather';
  ex.phaseMs = time;
  ex.spot = { skill: spot.skill, nodeId: node.id, rich };
  ex.battle.respawnMs = time;
}

/**
 * Works the spot. Returns how much longer the hero has to wait before moving on (a caught thief lies low for a bit),
 * or 'beaten' if the person they tried to rob knocked them out.
 */
function finishSpot(state: GameState, ex: ExploreState, area: ExploreAreaDef, summary: Summary): number | 'beaten' {
  const spot = ex.spot;
  const node = spot ? findNode(spot.skill, spot.nodeId) : undefined;
  if (!spot || !node) return 0;
  const qty = spot.rich ? RICH_MULTIPLIER : 1;
  // A stone or sand spot trains the Stone vein's or Sand Pit's mastery (v0.26.0 hotfix).
  const key = masteryKey(spot.skill, masteryNodeId(node));
  const masteryName = node.exploreOnly ? (findNode(spot.skill, masteryNodeId(node))?.name ?? node.name) : node.name;
  const xpBefore = state.skills[spot.skill].xp;
  const masteryBefore = state.mastery[key] ?? 0;
  if (node.mark) {
    const name = spot.rich ? `a rich ${node.name}` : aOrAn(node.name);
    const loot = stealRewards(state, node, node.mark, summary, { multiplier: qty, rollCoin: false });
    if (loot.caught) {
      const xp = gainFindXp(state, findXp(area) * qty, summary);
      if (takeStealHit(state, node, summary, summary.exploreFightLog)) {
        journal(summary, `You try to rob ${name} and get caught, and they beat you (${xp}).`);
        return 'beaten';
      }
      journal(summary, `You try to rob ${name} and get caught. They hit you, and you slip away with nothing to lie low for a moment (${xp}).`);
      return lieLowMs(state, node);
    }
    const things = [`+${loot.gold} Gold`, ...loot.finds.map((f) => `+${f.qty} ${itemView(f.key)?.name ?? f.key}`)].join(', ');
    const xp = round1(state.skills.thieving.xp - xpBefore);
    const mastery = round1((state.mastery[key] ?? 0) - masteryBefore);
    journal(summary, `Robbed ${name}: ${things}, +${xp} Thieving XP, +${mastery} ${node.name} mastery XP, ${gainFindXp(state, findXp(area) * qty, summary)}.`);
    return 0;
  }
  const { doubled, got } = gatherRewards(state, spot.skill, node, summary, { multiplier: qty, rollCoin: false });
  const gotText = got.map((g) => `+${g.qty} ${ITEMS[g.itemId]?.name ?? g.itemId}`).join(', ');
  const xpGained = round1(state.skills[spot.skill].xp - xpBefore);
  const masteryGained = round1((state.mastery[key] ?? 0) - masteryBefore);
  journal(
    summary,
    `${SPOT_WORDS[spot.skill].past} ${spot.rich ? `a rich ${spotName(spot.skill, node.name)}` : aOrAn(spotName(spot.skill, node.name))}: ` +
      `${gotText}${doubled ? ' (doubled by your Storehouse)' : ''}, +${xpGained} ${SKILLS[spot.skill].name} XP, +${masteryGained} ${masteryName} mastery XP, ${gainFindXp(state, findXp(area) * qty, summary)}.`,
  );
  return 0;
}

/** Adds Exploration XP for something found, and returns what was gained for the journal: "+3.3 Exploration XP". */
function gainFindXp(state: GameState, amount: number, summary: Summary): string {
  const before = state.skills.exploration.xp;
  addXp(state, 'exploration', amount, summary);
  return `+${round1(state.skills.exploration.xp - before)} Exploration XP`;
}

function openCache(state: GameState, area: ExploreAreaDef, summary: Summary): void {
  const got = new Map<string, number>();
  for (let i = 0; i < CACHE_ROLLS; i++) {
    const spot = pickSpot(area);
    const node = findNode(spot.skill, spot.nodeId);
    if (!node) continue;
    // A handful of gold is as much as robbing someone here gives.
    const qty = node.mark ? rollGold(node.mark) : CACHE_QTY[0] + Math.floor(Math.random() * (CACHE_QTY[1] - CACHE_QTY[0] + 1));
    got.set(node.itemId, (got.get(node.itemId) ?? 0) + qty);
  }
  for (const [id, qty] of got) addItem(state, id, qty, summary);
  const parts = [...got].map(([id, qty]) => `${qty} ${ITEMS[id]?.name ?? id}`);

  // Luck raises the chance of a gem or a piece of treasure (it never changes Lucky Coin odds).
  if (Math.random() < CACHE_RARE_BASE + CACHE_RARE_PER_LUCK * luck(state)) {
    const table = Math.random() < 0.5 ? GATHERING.mining.rareFinds : GATHERING.fishing.rareFinds;
    const found = table ? rollRareFind({ ...table, chance: 1 }) : null;
    if (found) {
      addItem(state, found, 1, summary);
      summary.rareFinds.push(found);
      parts.push(ITEMS[found]?.name ?? found);
    }
  }
  summary.caches++;
  journal(summary, `You find a treasure cache: ${parts.join(', ')}, ${gainFindXp(state, findXp(area), summary)}.`);
}

function springTrap(state: GameState, area: ExploreAreaDef, summary: Summary): void {
  const hero = heroStats(state);
  const raw = hero.maxHp * TRAP_DAMAGE_SHARE * (1 - hero.protection);
  if (Math.random() >= landChance(enemyHitChance(area.trapLevel, hero.dex), hero)) {
    addAttributeXp(state, 'dex', raw * XP_PER_DAMAGE_DODGED, summary);
    summary.trapsDodged++;
    journal(summary, `You spot a hidden trap and leap clear (${gainFindXp(state, findXp(area), summary)}).`);
    pushFightFx(summary, { on: 'hero', kind: 'dodge', amount: 0 });
    return;
  }
  // A trap alone never knocks the hero out.
  const dmg = Math.max(0, Math.min(raw, state.hero.hp - 1));
  state.hero.hp -= dmg;
  addAttributeXp(state, 'con', raw * XP_PER_DAMAGE_TAKEN, summary);
  summary.trapsHit++;
  journal(summary, `A hidden trap snaps shut on you (−${round1(dmg)} HP, ${gainFindXp(state, findXp(area), summary)}).`);
  if (dmg > 0) pushFightFx(summary, { on: 'hero', kind: 'hit', amount: round1(dmg) });
  autoEat(state, hero, summary, summary.exploreFightLog);
}

function visitShrine(state: GameState, area: ExploreAreaDef, summary: Summary): void {
  const xp = gainFindXp(state, findXp(area), summary);
  // (A Pilgrim's Candle may have left more time than a shrine gives.)
  state.buffs.shrineMs = Math.max(state.buffs.shrineMs, SHRINE_MS);
  summary.shrines++;
  journal(
    summary,
    `You rest at a wayside shrine: +${Math.round(SHRINE_XP_BONUS * 100)}% skill and attribute XP for ${SHRINE_MS / 60000} minutes (${xp}).`,
  );
}

/** Your past life's grave (once per life, after a rebirth): it holds 10% of what that life left behind. */
function openGrave(state: GameState, summary: Summary): void {
  const grave = state.rebirth.grave;
  if (!grave) return;
  state.rebirth.grave = null;
  const parts: string[] = [];
  for (const [key, qty] of Object.entries(grave.items)) {
    if (qty <= 0) continue;
    addItem(state, key, qty, summary);
    parts.push(`${qty} ${itemView(key)?.name ?? key}`);
  }
  summary.graves++;
  journal(
    summary,
    `You find a weathered grave. The name on it is your own (Life ${grave.life}).` +
      (parts.length ? ` Inside: ${parts.join(', ')}.` : ' It holds nothing.'),
  );
}

/** The walk ends and something turns up. */
function encounter(state: GameState, ex: ExploreState, area: ExploreAreaDef, summary: Summary): void {
  summary.encounters++;
  // Exploring itself pays a fixed amount of Exploration XP and area mastery per encounter, whatever turns
  // up. What turns up then adds its own share (see gainFindXp and the kill below).
  addXp(state, 'exploration', area.xpPerEncounter, summary);
  addMasteryXp(state, areaMasteryKey(area.id), area.masteryPerEncounter, summary);
  // Every encounter can turn up a Lucky Coin, at twice the usual chance for the area's tier.
  if (rollLuckyCoin(state, summary, EXPLORE_COIN_MULTIPLIER, area.tier)) journal(summary, 'Something glints on the path: a Lucky Coin!');

  // After a rebirth, your past life's grave can turn up (about 1 in 1,000 encounters, once per life).
  if (state.rebirth.grave && Math.random() < GRAVE_CHANCE) {
    summary.actions++;
    state.stats.actionsCompleted++;
    openGrave(state, summary);
    startWalk(state, ex, area);
    return;
  }

  const kind = rollKind(state, area);
  if (kind === 'enemy') {
    meetEnemy(state, ex, area, summary); // the kill counts as the action
    return;
  }
  summary.actions++;
  state.stats.actionsCompleted++;
  if (kind === 'gather') {
    meetSpot(state, ex, area, summary);
    return;
  }
  if (kind === 'cache') openCache(state, area, summary);
  else if (kind === 'trap') springTrap(state, area, summary);
  else visitShrine(state, area, summary);
  startWalk(state, ex, area);
}

/** Simulates `ms` of exploring. A fallen hero retreats to camp and rests until you pick something else. */
export function advanceExplore(state: GameState, ms: number, summary: Summary): number {
  const ex = state.explore;
  if (!ex) return ms;
  const area = exploreArea(ex.areaId);
  if (!area || !areaUnlocked(state, area)) {
    state.explore = null;
    summary.stopped = 'Your hero stopped exploring.';
    return 0;
  }
  const hooks = {
        timerDone() {
          if (ex.phase === 'gather') {
            const lieLowMs = finishSpot(state, ex, area, summary);
            if (lieLowMs === 'beaten') {
              hooks.stop('Someone you tried to rob beat you, and you retreated to camp. Nothing was lost.');
              return;
            }
            startWalk(state, ex, area);
            ex.phaseMs += lieLowMs;
            ex.battle.respawnMs += lieLowMs;
          } else {
            encounter(state, ex, area, summary);
          }
        },
        killed(enemy: EnemyDef) {
          journal(summary, `You defeated ${theName(enemy)} (${gainFindXp(state, killXp(enemy), summary)}).`);
          countBossAreaKill(state, area, enemy);
          startWalk(state, ex, area);
        },
        stop(message: string) {
          state.explore = null;
          // Wanderlust's Auto-explore: rest until healed, then head back out to this area.
          const auto = state.autoExplore.on && upgradeRank(state, 'wanderlust') > 0;
          state.autoExplore.returnTo = auto ? area.id : null;
          summary.stopped = auto
            ? `${message} Your hero will rest until healed, then head back out to ${area.name} (Auto-explore).`
            : `${message} Your hero will rest there until you choose what to do next.`;
          journal(summary, 'You retreat to camp.');
        },
        active: () => state.explore === ex,
        killRollsCoin: false,
  };
  return runBattle({ state, c: ex.battle, summary, lines: summary.exploreFightLog, hooks }, ms);
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
