// The Garden and the Pasture during a life (Milestone 14). Crops and herds grow by themselves, whatever the
// hero is doing, and start again on their own while there are seeds or feed in the Bank.

import { finishAction } from './actions';
import { campBonus } from './buildings';
import {
  CROP_BY_ID,
  GROWING_TRAINS,
  HERD_FULL,
  HERD_START,
  PEN_SHARE,
  PLOT_SHARE,
  RAISED_BY_ID,
  SEED_BACK_PER_MASTERY,
  type AnimalDef,
  type CropDef,
} from './data/growing';
import { SEED_BACK_CHANCE } from './data/astrology';
import { SKILLS, type GrowingSkillId } from './data/skills';
import { DOUBLE_HARVEST_PER_LEVEL, masteryKey, masteryLevel, masterySpeedMultiplier } from './mastery';
import { addItem, addXp, removeItem } from './rewards';
import { harvestQty, hasPlanet, herdGrowth, planetSpeed } from './stars';
import type { GameState, PenState, PlotState } from './state';
import type { Summary } from './summary';
import { levelForXp } from './xp';

/** While something waits for seeds or feed, time passes in steps this long, so it starts soon after they turn up. */
const WAITING_STEP_MS = 60_000;

/** Plots the Garden has room for. */
export function plotCount(state: GameState): number {
  return campBonus(state, 'garden');
}

/** Pens the Pasture has room for. */
export function penCount(state: GameState): number {
  return campBonus(state, 'pasture');
}

const speed = (state: GameState, skill: GrowingSkillId, id: string) =>
  masterySpeedMultiplier(masteryLevel(state.mastery[masteryKey(skill, id)] ?? 0)) * planetSpeed(state, skill);

/** Time from sowing to harvest, after that crop's mastery and Farming's planet. */
export function cropMs(state: GameState, crop: CropDef): number {
  return crop.growMs * speed(state, 'farming', crop.id);
}

/** Time from feeding a herd to its next meal, after that animal's mastery and Husbandry's planet. */
export function animalMs(state: GameState, animal: AnimalDef): number {
  return animal.growMs * speed(state, 'husbandry', animal.id);
}

/** Why a crop or animal can't be picked yet, or null if it can. */
export function growProblem(state: GameState, skill: GrowingSkillId, def: CropDef | AnimalDef): string | null {
  if (levelForXp(state.skills[skill].xp) >= def.level) return null;
  return `You need ${SKILLS[skill].name} level ${def.level} for ${def.name}.`;
}

/** Plots in use this life, with their crops. */
function activePlots(state: GameState): { plot: PlotState; crop: CropDef }[] {
  return state.farm.plots.slice(0, plotCount(state)).flatMap((plot) => {
    const crop = plot.cropId ? CROP_BY_ID[plot.cropId] : undefined;
    return crop ? [{ plot, crop }] : [];
  });
}

function activePens(state: GameState): { pen: PenState; animal: AnimalDef }[] {
  return state.farm.pens.slice(0, penCount(state)).flatMap((pen) => {
    const animal = pen.animalId ? RAISED_BY_ID[pen.animalId] : undefined;
    return animal ? [{ pen, animal }] : [];
  });
}

/** Sows every plot and feeds every herd that is waiting, if the Bank has what it takes. */
export function startGrowing(state: GameState, summary: Summary): void {
  for (const { plot, crop } of activePlots(state)) {
    if (plot.growing || (state.inventory[crop.seedId] ?? 0) < 1) continue;
    removeItem(state, crop.seedId, 1, summary);
    plot.growing = true;
    plot.progressMs = 0;
  }
  for (const { pen, animal } of activePens(state)) {
    if (pen.fed || (state.inventory[animal.feedId] ?? 0) < pen.herd) continue;
    removeItem(state, animal.feedId, pen.herd, summary);
    pen.fed = true;
    pen.progressMs = 0;
  }
}

/**
 * How long until the next harvest or meal, so time can be simulated up to it and no further (Infinity if
 * nothing is growing). Anything waiting for seeds or feed keeps the steps short.
 */
export function nextGrowthMs(state: GameState): number {
  let next = Infinity;
  for (const { plot, crop } of activePlots(state)) {
    next = Math.min(next, plot.growing ? cropMs(state, crop) - plot.progressMs : WAITING_STEP_MS);
  }
  for (const { pen, animal } of activePens(state)) {
    next = Math.min(next, pen.fed ? animalMs(state, animal) - pen.progressMs : WAITING_STEP_MS);
  }
  return Math.max(1, next);
}

const noteOut = (summary: Summary, itemId: string) => {
  if (!summary.growing.ranOut.includes(itemId)) summary.growing.ranOut.push(itemId);
};

/** Chance that a crop's or animal's mastery doubles what comes in: 1% per level (v0.24.0). */
export function doubleHarvestChance(state: GameState, skill: 'farming' | 'husbandry', id: string): number {
  return masteryLevel(state.mastery[masteryKey(skill, id)] ?? 0) * DOUBLE_HARVEST_PER_LEVEL;
}

/** The Storehouse and the mastery each roll to double a harvest or a herd's goods: 1, 2 or 4 times. */
function harvestMultiplier(state: GameState, skill: 'farming' | 'husbandry', id: string, summary: Summary): number {
  const doubled = Math.random() < campBonus(state, 'storehouse');
  if (doubled) summary.camp.doubled++;
  const masteryDoubled = Math.random() < doubleHarvestChance(state, skill, id);
  if (masteryDoubled) summary.masteryDoubled++;
  return (doubled ? 2 : 1) * (masteryDoubled ? 2 : 1);
}

/** Chance a harvest gives its seed back from the crop's mastery: 1% per level, so always at mastery 100 (v0.25.0). */
export function seedBackChance(state: GameState, crop: CropDef): number {
  return Math.min(1, masteryLevel(state.mastery[masteryKey('farming', crop.id)] ?? 0) * SEED_BACK_PER_MASTERY);
}

function harvest(state: GameState, crop: CropDef, summary: Summary): void {
  addItem(state, crop.itemId, harvestQty(state) * harvestMultiplier(state, 'farming', crop.id, summary), summary);
  // The crop's mastery gives its seed back (v0.25.0: 1% per level), and so, on its own roll, does Furrow's light.
  if (Math.random() < seedBackChance(state, crop)) {
    addItem(state, crop.seedId, 1, summary);
    summary.growing.seedsBack++;
  }
  if (hasPlanet(state, 'farming', 'major2') && Math.random() < SEED_BACK_CHANCE) addItem(state, crop.seedId, 1, summary);
  addXp(state, 'farming', crop.xp, summary);
  finishAction(state, summary, masteryKey('farming', crop.id), (crop.growMs / 1000) * PLOT_SHARE, crop.xp, GROWING_TRAINS.farming, { tier: crop.tier });
  state.stats.harvests++;
  summary.growing.harvests[crop.id] = (summary.growing.harvests[crop.id] ?? 0) + 1;
}

function tend(state: GameState, pen: PenState, animal: AnimalDef, summary: Summary): void {
  const each = pen.herd * harvestMultiplier(state, 'husbandry', animal.id, summary);
  addItem(state, animal.meatId, each * animal.meatQty, summary);
  addItem(state, animal.goodsId, hasPlanet(state, 'husbandry', 'major2') ? each * 2 : each, summary);
  const xp = animal.xpEach * pen.herd;
  addXp(state, 'husbandry', xp, summary);
  const seconds = (animal.growMs / 1000) * PEN_SHARE * (pen.herd / HERD_FULL);
  finishAction(state, summary, masteryKey('husbandry', animal.id), seconds, xp, GROWING_TRAINS.husbandry, { tier: animal.tier });
  pen.herd = Math.min(HERD_FULL, pen.herd + herdGrowth(state));
  summary.growing.meals[animal.id] = (summary.growing.meals[animal.id] ?? 0) + 1;
}

/** Lets `ms` pass for everything that grows. Call it with at most nextGrowthMs. */
export function advanceGrowing(state: GameState, ms: number, summary: Summary): void {
  const ready: { seedOrFeed: string; done: () => boolean }[] = [];
  for (const { plot, crop } of activePlots(state)) {
    if (!plot.growing) continue;
    plot.progressMs += ms;
    if (plot.progressMs < cropMs(state, crop)) continue;
    harvest(state, crop, summary);
    plot.growing = false;
    plot.progressMs = 0;
    ready.push({ seedOrFeed: crop.seedId, done: () => plot.growing });
  }
  for (const { pen, animal } of activePens(state)) {
    if (!pen.fed) continue;
    pen.progressMs += ms;
    if (pen.progressMs < animalMs(state, animal)) continue;
    tend(state, pen, animal, summary);
    pen.fed = false;
    pen.progressMs = 0;
    ready.push({ seedOrFeed: animal.feedId, done: () => pen.fed });
  }
  if (!ready.length) return;
  startGrowing(state, summary);
  for (const r of ready) if (!r.done()) noteOut(summary, r.seedOrFeed);
}

// ---- What the player picks ----

const giveBack = (state: GameState, itemId: string, qty: number) => {
  state.inventory[itemId] = (state.inventory[itemId] ?? 0) + qty;
};

/** Picks what a plot grows (null: nothing). Something already growing there is dug up, and its seed goes back to the Bank. */
export function setPlot(state: GameState, index: number, cropId: string | null): void {
  const plot = state.farm.plots[index];
  if (!plot || plot.cropId === cropId) return;
  const old = plot.cropId ? CROP_BY_ID[plot.cropId] : undefined;
  if (old && plot.growing) giveBack(state, old.seedId, 1);
  state.farm.plots[index] = { cropId, growing: false, progressMs: 0 };
}

/** Picks what a pen raises (null: nothing). A new kind of animal starts a new herd. Feed not finished goes back to the Bank. */
export function setPen(state: GameState, index: number, animalId: string | null): void {
  const pen = state.farm.pens[index];
  if (!pen || pen.animalId === animalId) return;
  const old = pen.animalId ? RAISED_BY_ID[pen.animalId] : undefined;
  if (old && pen.fed) giveBack(state, old.feedId, pen.herd);
  state.farm.pens[index] = { animalId, herd: animalId ? HERD_START : 0, fed: false, progressMs: 0 };
}

/** How many kinds of animal have a full herd right now (the Good Shepherd achievement). */
export function fullHerds(state: GameState): number {
  return new Set(activePens(state).filter(({ pen }) => pen.herd >= HERD_FULL).map(({ animal }) => animal.id)).size;
}

/** What a growing skill is up to, for the menus: how many plots or herds are growing, and how many wait. */
export function growingStatus(state: GameState, skill: GrowingSkillId): { growing: number; waiting: number } {
  const on = skill === 'farming' ? activePlots(state).map((p) => p.plot.growing) : activePens(state).map((p) => p.pen.fed);
  const growing = on.filter(Boolean).length;
  return { growing, waiting: on.length - growing };
}
