import type { SkillId } from '../game/data/skills';
import type { Game } from '../game/game';
import type { Summary } from '../game/summary';
import type { ToastKind, ToastOptions } from './toast';

export type TabId = 'skills' | SkillId | 'fight' | 'towns' | 'bank' | 'hero' | 'achievements' | 'log' | 'settings';

/** A screen shown in the main area. */
export interface View {
  el: HTMLElement;
  /** Called every animation frame: update bars and numbers in place. */
  update(now: number): void;
  /** Called when the game produced items, XP, etc. this frame. */
  onSummary?(summary: Summary): void;
}

/** What views can use from the app shell. */
export interface AppContext {
  readonly game: Game;
  toast(message: string, kind?: ToastKind, options?: ToastOptions): void;
  navigate(tab: TabId): void;
  /** Rebuilds the current view (after level-ups, loading a save, etc.). */
  refresh(): void;
}
