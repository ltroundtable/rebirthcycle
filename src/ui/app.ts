import type { SpriteId } from '../art/spriteData';
import { sprite } from '../art/sprites';
import type { Game, TickResult } from '../game/game';
import { SKILLS } from '../game/data/skills';
import { TREES } from '../game/data/woodcutting';
import { hasNews, type Summary } from '../game/summary';
import { describeMasteryKey } from '../game/actions';
import { bar, h, setText } from './dom';
import { fmtCountdown } from './format';
import { showOfflineReport } from './offline';
import { createToaster, type ToastKind } from './toast';
import type { AppContext, TabId, View } from './types';
import { inventoryView } from './views/inventory';
import { settingsView } from './views/settings';
import { woodcuttingView } from './views/woodcutting';

interface TabDef {
  id: TabId;
  label: string;
  icon: SpriteId;
  make(ctx: AppContext): View;
}

const TABS: TabDef[] = [
  { id: 'woodcutting', label: 'Woodcutting', icon: 'icon_axe', make: woodcuttingView },
  { id: 'inventory', label: 'Inventory', icon: 'icon_bag', make: inventoryView },
  { id: 'settings', label: 'Settings', icon: 'icon_gear', make: settingsView },
];

const TAB_STORAGE_KEY = 'rebirthcycle.tab';

export class App implements AppContext {
  readonly game: Game;
  private readonly root: HTMLElement;
  private readonly toaster = createToaster();
  private readonly viewEl = h('main', { class: 'view' });
  private readonly navButtons = new Map<TabId, HTMLButtonElement>();
  private readonly levelBadge = h('span', { class: 'badge' });
  private readonly actionBar = this.createActionBar();
  private tab: TabId = 'woodcutting';
  private view: View | null = null;

  constructor(root: HTMLElement, game: Game) {
    this.root = root;
    this.game = game;
    try {
      const saved = localStorage.getItem(TAB_STORAGE_KEY);
      if (TABS.some((t) => t.id === saved)) this.tab = saved as TabId;
    } catch {
      // Storage blocked; start on the default tab.
    }
  }

  mount(): void {
    const brand = () => h('div', { class: 'brand' }, sprite('tree_ashwood', 28), h('span', null, 'Rebirth Cycle'));

    const nav = h('nav', { class: 'nav', 'aria-label': 'Main' }, h('div', { class: 'nav-brand' }, brand()));
    for (const tab of TABS) {
      const btn = h(
        'button',
        { type: 'button', class: 'nav-btn', onClick: () => this.navigate(tab.id) },
        sprite(tab.icon, 24),
        h('span', { class: 'nav-label' }, tab.label),
        tab.id === 'woodcutting' ? this.levelBadge : null,
      );
      this.navButtons.set(tab.id, btn);
      nav.append(btn);
    }

    const topbar = h('header', { class: 'topbar' }, this.actionBar.el);
    this.root.replaceChildren(h('div', { class: 'shell' }, topbar, nav, this.viewEl));
    document.body.append(this.toaster.el);
    this.show(this.tab, true);
  }

  // ---- AppContext ----

  toast(message: string, kind?: ToastKind): void {
    this.toaster.toast(message, kind);
  }

  navigate(tab: TabId): void {
    this.show(tab, tab !== this.tab);
  }

  refresh(): void {
    const scroll = this.viewEl.scrollTop;
    this.show(this.tab, false);
    this.viewEl.scrollTop = scroll;
  }

  // ---- Game loop hooks ----

  handleTick(result: TickResult): void {
    if (result.offline) {
      this.refresh();
      showOfflineReport(result.offline);
      return;
    }
    if (hasNews(result.summary)) this.handleSummary(result.summary);
  }

  frame(now: number): void {
    this.actionBar.update();
    this.view?.update(now);
    setText(this.levelBadge, String(this.game.level('woodcutting')));
  }

  // ---- Internals ----

  private show(tab: TabId, resetScroll: boolean): void {
    this.tab = tab;
    try {
      localStorage.setItem(TAB_STORAGE_KEY, tab);
    } catch {
      // ignore
    }
    for (const [id, btn] of this.navButtons) {
      btn.classList.toggle('active', id === tab);
      if (id === tab) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
    const def = TABS.find((t) => t.id === tab) ?? TABS[0];
    this.view = def.make(this);
    this.viewEl.replaceChildren(this.view.el);
    if (resetScroll) this.viewEl.scrollTop = 0;
  }

  private handleSummary(summary: Summary): void {
    for (const up of summary.levelUps) {
      const skill = SKILLS[up.skill];
      this.toast(`${skill.name} level ${up.to}!`, 'level');
      if (up.skill === 'woodcutting') {
        for (const tree of TREES) {
          if (tree.level > up.from && tree.level <= up.to) this.toast(`New tree unlocked: ${tree.name}`, 'good');
        }
      }
    }
    for (const up of summary.masteryUps) {
      const target = describeMasteryKey(up.key);
      if (target) this.toast(`${target.name} mastery ${up.to}`, 'mastery');
    }
    if (summary.stopped) this.toast(summary.stopped, 'warn');
    if (summary.levelUps.length > 0) this.refresh();
    else this.view?.onSummary?.(summary);
  }

  /** The "what am I doing" strip at the top of the screen. */
  private createActionBar() {
    const icon = h('span', { class: 'ca-icon' });
    const label = h('span', { class: 'ca-label' });
    const timer = h('span', { class: 'ca-timer', 'aria-label': 'Time left' });
    const progress = bar('action', 'ca-bar');
    const stop = h(
      'button',
      {
        type: 'button',
        class: 'ca-stop',
        'aria-label': 'Stop',
        onClick: (e: Event) => {
          e.stopPropagation();
          this.game.stopAction();
        },
      },
      '✕',
    );
    const el = h(
      'div',
      {
        class: 'current-action idle',
        onClick: () => {
          const action = this.game.state.action;
          if (action) this.navigate(action.skill);
        },
      },
      icon,
      h('div', { class: 'ca-main' }, h('div', { class: 'ca-row' }, label, timer), progress.el),
      stop,
    );

    let shownKey: string | null = null;
    return {
      el,
      update: () => {
        const current = this.game.currentAction();
        const key = current ? `${current.action.skill}:${current.action.target}` : '';
        if (key !== shownKey) {
          shownKey = key;
          el.classList.toggle('idle', !current);
          icon.replaceChildren(current ? sprite(current.info.sprite, 24) : '');
          setText(label, current ? current.info.label : 'Idle: tap a tree to start chopping');
        }
        progress.set(current ? current.action.progressMs / current.info.durationMs : 0);
        setText(timer, current ? fmtCountdown(current.info.durationMs - current.action.progressMs) : '');
      },
    };
  }
}
