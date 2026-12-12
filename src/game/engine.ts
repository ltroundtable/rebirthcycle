import { describeAction } from './actions';
import { advanceCombat } from './combat';
import { advanceExplore } from './explore';
import { tickBuffs } from './rewards';
import type { GameState } from './state';
import type { Summary } from './summary';

/** Safety limit so a bad duration can never freeze the page. */
const MAX_COMPLETIONS_PER_ADVANCE = 1_000_000;

/**
 * Simulates `ms` milliseconds of the current action: finishes as many repetitions
 * as fit, grants their rewards, and records everything in `summary`.
 * Used both for live play (a few ms per frame) and offline catch-up (hours at once).
 * Exploring and fighting run their own step-by-step simulations (which also use up buff time).
 */
export function advance(state: GameState, ms: number, summary: Summary): void {
  if (state.explore) {
    advanceExplore(state, ms, summary);
    return;
  }
  if (state.combat) {
    advanceCombat(state, ms, summary);
    return;
  }
  let remaining = ms;
  let completions = 0;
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
    if (remaining < needed) {
      state.action.progressMs += remaining;
      tickBuffs(state, remaining);
      return;
    }
    remaining -= needed;
    tickBuffs(state, needed);
    state.action.progressMs = 0;
    info.complete(state, summary);
    summary.actions++;
    state.stats.actionsCompleted++;
    if (++completions >= MAX_COMPLETIONS_PER_ADVANCE) return;
  }
  // Idle (or stopped part-way): the shrine's bonus still runs out.
  tickBuffs(state, remaining);
}
