import { describeAction } from './actions';
import { autoExploreWaiting, restFor, restThenSetOut } from './camp';
import { advanceCombat } from './combat';
import { advanceExplore, tickBossAreas } from './explore';
import { advanceGrowing, nextGrowthMs, startGrowing } from './growing';
import { tickBuffs } from './rewards';
import type { GameState } from './state';
import type { Summary } from './summary';

/** Robbing people (v0.22.0) happens away from camp: only the hero's own regen works, and getting caught hurts. */
const stealing = (state: GameState) => state.action?.skill === 'thieving';

/** Safety limit so a bad duration can never freeze the page. */
const MAX_COMPLETIONS_PER_ADVANCE = 1_000_000;

/**
 * Simulates `ms` milliseconds of everything: what the hero is doing, the rest they get at camp, and whatever
 * grows in the background (Farming and Husbandry). Time passes in steps that end at the next harvest, so a
 * crop's yield is there for what comes after it, offline too.
 */
export function advance(state: GameState, ms: number, summary: Summary): void {
  let remaining = ms;
  while (remaining > 0) {
    startGrowing(state, summary);
    const step = Math.min(remaining, nextGrowthMs(state));
    // At camp (not fighting or exploring), HP and mana refill, and the Shelter speeds up the HP. Fights
    // and exploring refill both themselves, without the Shelter. A hero waiting to head back out
    // (Auto-explore) rests inside the simulation instead, so it can set out on time.
    // Stealing isn't resting either: it heals as it goes, without the Shelter (in advanceHero).
    if (!state.combat && !state.explore && !autoExploreWaiting(state) && !stealing(state)) restFor(state, step);
    advanceHero(state, step, summary);
    tickBossAreas(state, step);
    advanceGrowing(state, step, summary);
    remaining -= step;
  }
}

/**
 * Simulates `ms` milliseconds of the current action: finishes as many repetitions
 * as fit, grants their rewards, and records everything in `summary`.
 * Used both for live play (a few ms per frame) and offline catch-up (hours at once).
 * Exploring and fighting run their own step-by-step simulations (which also use up buff time).
 */
function advanceHero(state: GameState, ms: number, summary: Summary): void {
  // Exploring can end part-way (a fall). The rest of the time is spent resting at camp, and with
  // Auto-explore the hero heads back out once healed, so loop until the time is used up.
  let remaining = ms;
  let fell = false;
  for (let guard = 0; guard < 10_000 && remaining > 0; guard++) {
    if (state.explore) {
      remaining = advanceExplore(state, remaining, summary);
      if (remaining > 0 && !state.explore) fell = true;
      continue;
    }
    if (state.combat) {
      advanceCombat(state, remaining, summary);
      return;
    }
    if (autoExploreWaiting(state)) {
      remaining = restThenSetOut(state, remaining, summary);
      continue;
    }
    break;
  }
  // After a fall in this step (`advance` only rests for steps that start at camp), rest for the rest of it.
  if (fell && remaining > 0 && !state.action && !state.combat && !state.explore) {
    restFor(state, remaining);
    tickBuffs(state, remaining);
    return;
  }
  let completions = 0;
  const wasStealing = stealing(state);
  while (state.action && remaining > 0) {
    const info = describeAction(state, state.action);
    if (!info) {
      state.action = null;
      summary.stopped = 'Your hero stopped working.';
      break;
    }
    if (info.blockedReason) {
      state.action = null;
      summary.stopped = info.blockedReason;
      break;
    }
    // Max(0) because a mastery level-up can make the action shorter than the progress already made.
    const needed = Math.max(0, info.durationMs - state.action.progressMs);
    const away = stealing(state);
    if (remaining < needed) {
      state.action.progressMs += remaining;
      if (away) restFor(state, remaining, false);
      tickBuffs(state, remaining);
      return;
    }
    remaining -= needed;
    if (away) restFor(state, needed, false);
    tickBuffs(state, needed);
    state.action.progressMs = 0;
    info.complete(state, summary);
    summary.actions++;
    state.stats.actionsCompleted++;
    if (++completions >= MAX_COMPLETIONS_PER_ADVANCE) return;
  }
  // A thief who stopped part-way (beaten, or out of reach) spends the rest of the time back at camp.
  if (wasStealing && !state.action && remaining > 0) restFor(state, remaining);
  // Idle (or stopped part-way): the shrine's bonus still runs out.
  tickBuffs(state, remaining);
}
