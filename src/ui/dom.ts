// Tiny DOM helpers: no framework, just enough to keep view code readable.

export type Child = Node | string | number | null | undefined | false;
export type Props = Record<string, unknown>;

/**
 * Creates an element. Props: `class`, `onEvent` handlers (e.g. onClick),
 * `true` for boolean attributes, anything else becomes an attribute.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: Props | null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === 'class') el.className = String(value);
      else if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
      } else if (value === true) el.setAttribute(key, '');
      else el.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : String(child));
  }
  return el;
}

/** Sets text only when it changed (cheap to call every frame). */
export function setText(el: HTMLElement, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

export interface Bar {
  el: HTMLElement;
  set(fraction: number): void;
}

export function bar(kind: 'action' | 'xp' | 'mastery' | 'attribute' | 'hp' | 'enemy' | 'mana', extraClass = ''): Bar {
  const fill = h('div', { class: 'bar-fill' });
  const el = h('div', { class: `bar bar-${kind}${extraClass ? ' ' + extraClass : ''}` }, fill);
  let last = -1;
  return {
    el,
    set(fraction) {
      const v = Math.max(0, Math.min(1, fraction));
      if (Math.abs(v - last) < 0.001) return;
      last = v;
      fill.style.transform = `scaleX(${v})`;
    },
  };
}
