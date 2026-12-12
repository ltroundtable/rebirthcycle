import { h } from './dom';

export type ToastKind = 'info' | 'level' | 'warn' | 'good' | 'mastery' | 'attribute' | 'item';

const MAX_VISIBLE = 4;

export function createToaster() {
  const el = h('div', { class: 'toasts', 'aria-live': 'polite' });

  function toast(message: string, kind: ToastKind = 'info', icon?: HTMLElement, durationMs = 3500): void {
    const t = icon
      ? h('div', { class: `toast ${kind} has-icon` }, icon, h('span', null, message))
      : h('div', { class: `toast ${kind}` }, message);
    el.append(t);
    while (el.children.length > MAX_VISIBLE) el.firstElementChild?.remove();
    setTimeout(() => {
      t.classList.add('leaving');
      setTimeout(() => t.remove(), 300);
    }, durationMs);
  }

  return { el, toast };
}
