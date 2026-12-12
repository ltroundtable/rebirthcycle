import { describeAction, type ActionInfo } from './actions';
import type { SkillId } from './data/skills';
import type { GearSlot } from './data/items';
import { advance } from './engine';
import { itemView } from './itemInfo';
import { decodeSave, encodeSave, loadFromStorage, writeToStorage } from './save';
import { newGame, type ActiveAction, type GameState } from './state';
import { emptySummary, type Summary } from './summary';
import { levelForXp } from './xp';

export const OFFLINE_CAP_HOURS = 12;
const OFFLINE_CAP_MS = OFFLINE_CAP_HOURS * 60 * 60 * 1000;
/** Time away before the "While you were away" report appears. */
const OFFLINE_REPORT_AFTER_MS = 60 * 1000;

export interface OfflineReport {
  /** Real time away (may be more than the cap). */
  awayMs: number;
  capped: boolean;
  /** What the hero was doing, e.g. "Chopping Pine". */
  label: string;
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
    const summary = emptySummary();
    if (elapsed <= 0) {
      if (elapsed < 0) s.lastTick = now; // clock moved backwards; just resync
      return { summary, offline: null };
    }
    const before = this.currentAction();
    advance(s, Math.min(elapsed, OFFLINE_CAP_MS), summary);
    s.lastTick = now;

    const offline =
      elapsed >= OFFLINE_REPORT_AFTER_MS && before && summary.actions > 0
        ? { awayMs: elapsed, capped: elapsed > OFFLINE_CAP_MS, label: before.info.label, summary }
        : null;
    return { summary, offline };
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
    this.state.action = action;
    this.save();
    return null;
  }

  stopAction(): void {
    this.state.action = null;
    this.save();
  }

  /** Equips an item from the inventory, putting any item already in that slot back. Returns an error or null. */
  equip(key: string): string | null {
    const gear = itemView(key)?.def.gear;
    if (!gear) return "That can't be equipped.";
    if ((this.state.inventory[key] ?? 0) < 1) return "You don't have that item.";
    const inv = this.state.inventory;
    inv[key] -= 1;
    if (inv[key] <= 0) delete inv[key];
    const previous = this.state.equipment[gear.slot];
    if (previous) inv[previous] = (inv[previous] ?? 0) + 1;
    this.state.equipment[gear.slot] = key;
    this.save();
    return null;
  }

  unequip(slot: GearSlot): void {
    const key = this.state.equipment[slot];
    if (!key) return;
    this.state.inventory[key] = (this.state.inventory[key] ?? 0) + 1;
    this.state.equipment[slot] = null;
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
    this.save(now);
  }

  reset(now: number): void {
    if (this.locked) return;
    this.state = newGame(now);
    this.save(now);
  }
}
