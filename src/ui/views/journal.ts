// The Journal section (v0.11.0): Achievements, the Completion Log and Settings.
// Computers list all three in the sidebar; phones have one Journal button and tabs at the top.

import { sprite } from '../../art/sprites';
import { completionLog, completionTotals, type LogSection } from '../../game/log';
import { bar, h, setText } from '../dom';
import type { AppContext, TabId, View } from '../types';
import { achievementsSection } from './achievements';

export type JournalTab = 'achievements' | 'log' | 'settings';

export const JOURNAL_TABS: { id: JournalTab; label: string }[] = [
  { id: 'achievements', label: 'Achievements' },
  { id: 'log', label: 'Completion Log' },
  { id: 'settings', label: 'Settings' },
];

export function isJournalTab(tab: TabId): tab is JournalTab {
  return JOURNAL_TABS.some((t) => t.id === tab);
}

/** Tabs across the top of each Journal page (phones only: computers have the sidebar). */
export function journalTabs(ctx: AppContext, current: JournalTab): HTMLElement {
  return h(
    'div',
    { class: 'tier-tabs journal-tabs phone-only', role: 'tablist' },
    ...JOURNAL_TABS.map((t) =>
      h(
        'button',
        {
          type: 'button',
          role: 'tab',
          'aria-selected': t.id === current ? 'true' : 'false',
          class: `tier-tab${t.id === current ? ' active' : ''}`,
          onClick: () => ctx.navigate(t.id),
        },
        t.label,
      ),
    ),
  );
}

export function achievementsView(ctx: AppContext): View {
  const section = achievementsSection(ctx.game);
  return {
    el: h('section', { class: 'page' }, h('h1', { class: 'page-title' }, 'Achievements'), journalTabs(ctx, 'achievements'), section.el),
    update: () => section.update(),
  };
}

/** The Completion Log: everything in the game so far, with a tracker for each part. */
export function logView(ctx: AppContext): View {
  const { game } = ctx;
  const totalText = h('p', { class: 'log-total' });
  const totalBar = bar('xp');
  const body = h('div', { class: 'log-sections' });
  let shownKey = '';

  function render(sections: LogSection[]) {
    body.replaceChildren(
      ...sections.map((s) => {
        const done = s.entries.filter((e) => e.done).length;
        return h(
          'div',
          { class: 'log-section' },
          h(
            'div',
            { class: 'log-head' },
            h('h2', { class: 'section-title' }, s.title),
            h('span', { class: `log-count${done === s.entries.length ? ' complete' : ''}` }, `${done} / ${s.entries.length}`),
          ),
          h('p', { class: 'hint' }, s.goal),
          h(
            'div',
            { class: 'log-grid' },
            ...s.entries.map((e) =>
              h(
                'div',
                { class: `log-entry${e.done ? ' done' : ''}`, title: e.note ? `${e.name}: ${e.note}` : e.name },
                h('div', { class: 'log-art' }, sprite(e.sprite, 32)),
                h('span', { class: 'log-name' }, e.name),
                e.note ? h('span', { class: 'log-note' }, e.note) : null,
              ),
            ),
          ),
        );
      }),
    );
  }

  function update() {
    const sections = completionLog(game.state);
    const totals = completionTotals(sections);
    setText(totalText, `${Math.floor((totals.done / totals.total) * 100)}% complete · ${totals.done} / ${totals.total}`);
    totalBar.set(totals.done / totals.total);
    // Rebuild the grid only when something changed (kill counts change the notes too).
    const key = sections.map((s) => s.entries.map((e) => `${e.done ? 1 : 0}${e.note}`).join('|')).join('/');
    if (key !== shownKey) {
      shownKey = key;
      render(sections);
    }
  }

  const el = h(
    'section',
    { class: 'page' },
    h('h1', { class: 'page-title' }, 'Completion Log'),
    journalTabs(ctx, 'log'),
    h(
      'p',
      { class: 'hint' },
      'Everything in the game so far, and what you’ve done with it. The log is kept through rebirth. Things from areas that aren’t in the game yet are left out until those areas arrive.',
    ),
    h('div', { class: 'log-overall' }, sprite('icon_journal', 32), h('div', { class: 'log-overall-main' }, totalText, totalBar.el)),
    body,
  );
  update();
  // The log is a few hundred checks: once a second is plenty.
  let last = 0;
  return {
    el,
    update(now: number) {
      if (now - last < 1000) return;
      last = now;
      update();
    },
  };
}
