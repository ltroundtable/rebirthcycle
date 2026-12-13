// Page intros (v0.12.0): one short line, with the long explanation folded under "How it works".
// Whether it's open is remembered per page, per device.

import { h, setText } from './dom';

const storageKey = (id: string) => `rebirthcycle.intro.${id}`;

export function pageIntro(id: string, short: string, long: string): HTMLElement {
  let open = false;
  try {
    open = localStorage.getItem(storageKey(id)) === '1';
  } catch {
    // Storage blocked: start folded.
  }
  const toggle = h('span', { class: 'intro-toggle' });
  const details = h(
    'details',
    { class: 'page-intro' },
    h('summary', null, h('span', { class: 'intro-short' }, short), ' ', toggle),
    h('p', { class: 'hint intro-more' }, long),
  ) as HTMLDetailsElement;
  const label = () => setText(toggle, details.open ? 'Hide' : 'How it works');
  details.open = open;
  label();
  details.addEventListener('toggle', () => {
    label();
    try {
      localStorage.setItem(storageKey(id), details.open ? '1' : '0');
    } catch {
      // ignore
    }
  });
  return details;
}
