import { h } from './dom';
import { popupSeconds } from './popups';

export type ToastKind = 'info' | 'level' | 'warn' | 'good' | 'mastery' | 'attribute' | 'item';

export interface ToastOptions {
  /**
   * Pop-ups with the same key update in place instead of stacking (and restart their timer).
   * Defaults to the kind + message, so identical messages never stack.
   */
  key?: string;
  icon?: HTMLElement;
}

const MAX_VISIBLE = 4;
const LEAVE_MS = 300;

interface Live {
  el: HTMLElement;
  text: HTMLElement;
  expiresAt: number;
  timer: number;
  leaveTimer: number;
}

export function createToaster() {
  const el = h('div', { class: 'toasts', 'aria-live': 'polite' });
  const live = new Map<string, Live>();

  function remove(key: string): void {
    const t = live.get(key);
    if (!t) return;
    clearTimeout(t.timer);
    clearTimeout(t.leaveTimer);
    t.el.remove();
    live.delete(key);
  }

  function schedule(key: string, t: Live): void {
    clearTimeout(t.timer);
    clearTimeout(t.leaveTimer);
    const ms = popupSeconds() * 1000;
    t.expiresAt = Date.now() + ms;
    t.timer = window.setTimeout(() => {
      t.el.classList.add('leaving');
      t.leaveTimer = window.setTimeout(() => remove(key), LEAVE_MS);
    }, ms);
  }

  /** True while a pop-up with this key is on screen (and not fading out). */
  function isShowing(key: string): boolean {
    const t = live.get(key);
    return !!t && !t.el.classList.contains('leaving');
  }

  function toast(message: string, kind: ToastKind = 'info', options: ToastOptions = {}): void {
    const key = options.key ?? `${kind}:${message}`;
    const className = `toast ${kind}${options.icon ? ' has-icon' : ''}`;
    const existing = live.get(key);

    if (existing) {
      // Same thing again: update it in place, restart its timer and give it a little bump.
      existing.text.textContent = message;
      existing.el.className = className;
      void existing.el.offsetWidth; // restart the bump animation
      existing.el.classList.add('bump');
      schedule(key, existing);
      return;
    }

    const text = h('span', null, message);
    const node = h('div', { class: className }, options.icon ?? null, text);
    const t: Live = { el: node, text, expiresAt: 0, timer: 0, leaveTimer: 0 };
    live.set(key, t);
    el.append(node);
    schedule(key, t);

    // Too many on screen: drop the one closest to disappearing anyway.
    while (live.size > MAX_VISIBLE) {
      let soonest: string | null = null;
      for (const [k, v] of live) {
        if (k !== key && (soonest === null || v.expiresAt < live.get(soonest)!.expiresAt)) soonest = k;
      }
      if (soonest === null) break;
      remove(soonest);
    }
  }

  return { el, toast, isShowing };
}
