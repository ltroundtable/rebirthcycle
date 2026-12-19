import type { SpriteId } from '../art/spriteData';
import { sprite } from '../art/sprites';
import { ACHIEVEMENT_BY_ID } from '../game/achievements';
import { describeMasteryKey, spotLock } from '../game/actions';
import { autoExploreWaiting } from '../game/camp';
import { luck } from '../game/attributes';
import { ATTRIBUTES } from '../game/data/attributes';
import { PLANETS } from '../game/data/astrology';
import { CLASSES } from '../game/data/classes';
import { maxHp } from '../game/combat';
import { areasForFind, bossAreaOf, BOSS_KILLS_FIRST, EXPLORE_AREAS, exploreArea, type ExploreAreaDef } from '../game/data/exploration';
import { eliteAppears } from '../game/explore';
import { areaCharted } from '../game/finds';
import type { GameState } from '../game/state';
import { ENEMIES } from '../game/data/combat';
import { BUILDING_BY_ID, BUILDING_LEVELS, BUILDINGS, buildingSkillLevel, buildingSprite } from '../game/data/construction';
import { CRAFTING } from '../game/data/crafting';
import { ENCHANT_TIERS_IN_GAME, ENCHANTMENTS, enchantName, ROMAN } from '../game/data/enchantments';
import { GATHERING } from '../game/data/gathering';
import { ANIMALS_RAISED, CROPS } from '../game/data/growing';
import { enchantLevel } from '../game/enchant';
import { growingStatus } from '../game/growing';
import { ITEMS, LUCKY_COIN_ID } from '../game/data/items';
import { REBIRTH_BOSS_ID } from '../game/data/rebirth';
import { GOLD_ID } from '../game/data/thieving';
import { TOWNS } from '../game/data/towns';
import {
  CAMP_SKILL_IDS,
  CRAFTING_SKILL_IDS,
  GATHERING_SKILL_IDS,
  isCraftingSkill,
  isGatheringSkill,
  isGrowingSkill,
  SKILL_IDS,
  SKILLS,
  STUDY_SKILL_IDS,
  type SkillId,
} from '../game/data/skills';
import type { Game, TickResult } from '../game/game';
import { itemView } from '../game/itemInfo';
import { hasNews, type Summary } from '../game/summary';
import { bar, h, setText, type Bar } from './dom';
import { replayClass } from './fx';
import { levelProgress } from '../game/xp';
import { fmt, fmtCountdown } from './format';
import { openModal } from './modal';
import { showOfflineReport } from './offline';
import { popupSettings, setPopupSetting, type PopupSettings } from './popups';
import { createToaster, type ToastKind, type ToastOptions } from './toast';
import type { AppContext, TabId, View } from './types';
import { astrologyView } from './views/astrology';
import { bankView } from './views/bank';
import { craftingView } from './views/crafting';
import { exploreView, recordExploreSummary } from './views/explore';
import { fightView } from './views/fight';
import { gatheringView } from './views/gathering';
import { growingView, ranOutText } from './views/growing';
import { heroView } from './views/hero';
import { achievementsView, isJournalTab, logView, type JournalTab } from './views/journal';
import { settingsView } from './views/settings';
import { skillsView } from './views/skills';
import { townsView } from './views/towns';

const TAB_STORAGE_KEY = 'rebirthcycle.tab';
/** The computer sidebar's folded skill groups, by heading (v0.23.1). */
const FOLDED_STORAGE_KEY = 'rebirthcycle.navFolded';

function loadFoldedGroups(): Set<string> {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(FOLDED_STORAGE_KEY) ?? '[]');
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function saveFoldedGroups(folded: Set<string>): void {
  try {
    localStorage.setItem(FOLDED_STORAGE_KEY, JSON.stringify([...folded]));
  } catch {
    // Storage blocked; the groups just won't be remembered.
  }
}

function isSkill(tab: string): tab is SkillId {
  return (SKILL_IDS as string[]).includes(tab);
}

function makeView(ctx: AppContext, tab: TabId): View {
  if (tab === 'exploration') return exploreView(ctx);
  if (isSkill(tab)) {
    if (isGatheringSkill(tab)) return gatheringView(ctx, tab);
    if (isCraftingSkill(tab)) return craftingView(ctx, tab);
    if (isGrowingSkill(tab)) return growingView(ctx, tab);
    if (tab === 'astrology') return astrologyView(ctx);
  }
  switch (tab) {
    case 'fight':
      return fightView(ctx);
    case 'towns':
      return townsView(ctx);
    case 'bank':
      return bankView(ctx);
    case 'hero':
      return heroView(ctx);
    case 'achievements':
      return achievementsView(ctx);
    case 'log':
      return logView(ctx);
    case 'settings':
      return settingsView(ctx);
    default:
      return skillsView(ctx);
  }
}

/** What reaching a skill level unlocks, for the level-up pop-ups. */
function levelUnlocks(state: GameState, skill: SkillId): { level: number; name: string; text: string }[] {
  if (isGatheringSkill(skill)) {
    return GATHERING[skill].nodes.map((n) => {
      // A region's stone and sand spots are only worked while exploring (v0.25.0).
      if (n.exploreOnly) return { level: n.level, name: n.name, text: `Level ${n.level}: ${n.name}, while exploring` };
      const lock = spotLock(state, skill, n);
      const text = !lock ? `Unlocked: ${n.name}` : n.mark ? `Level ${n.level}: ${n.name}. ${lock.long}` : `Level ${n.level}: ${n.name} (find it while exploring to gather it here)`;
      return { level: n.level, name: n.name, text };
    });
  }
  if (isCraftingSkill(skill)) {
    const recipes = CRAFTING[skill].recipes.map((r) => {
      const name = r.id !== r.outputId ? r.name : (ITEMS[r.outputId]?.name ?? r.name);
      return { level: r.level, name, text: `Unlocked: ${name}` };
    });
    // Construction also unlocks the buildings' levels (v0.18.0).
    if (skill === 'construction') {
      return [
        ...recipes,
        ...BUILDINGS.flatMap((b) =>
          Array.from({ length: BUILDING_LEVELS }, (_, i) => ({
            level: buildingSkillLevel(b, i + 1),
            name: `building:${b.id}`,
            text: i ? `You can now raise your ${b.name} to level ${i + 1}` : `You can now build a ${b.name}`,
          })),
        ),
      ];
    }
    if (skill !== 'enchanting') return recipes;
    // Enchanting also unlocks enchantments for gear (v0.16.0).
    return [
      ...recipes,
      ...ENCHANTMENTS.flatMap((e) =>
        ROMAN.slice(0, ENCHANT_TIERS_IN_GAME).map((_, i) => {
          const name = enchantName({ id: e.id, tier: i + 1 });
          return { level: enchantLevel(e, i + 1), name, text: `Unlocked: ${name} (Enchant gear)` };
        }),
      ),
    ];
  }
  if (skill === 'astrology') {
    return PLANETS.map((p) => ({ level: p.level, name: `planet:${p.id}`, text: `${p.name} is in view: ${p.skills.map((s) => SKILLS[s].name).join(', ')} (Astrology)` }));
  }
  if (skill === 'farming') {
    // Each tier's three crops come together.
    return [...new Set(CROPS.map((c) => c.seedId))].map((seedId) => {
      const crops = CROPS.filter((c) => c.seedId === seedId);
      return { level: crops[0].level, name: `crops:${seedId}`, text: `Unlocked: sowing ${ITEMS[seedId].name} (${crops.map((c) => c.name).join(', ')})` };
    });
  }
  if (skill === 'husbandry') {
    return ANIMALS_RAISED.map((a) => ({ level: a.level, name: a.name, text: `Unlocked: raising ${a.plural} (${a.name})` }));
  }
  // Exploration: new areas and towns, and each area's elite (it also needs the area charted). Boss areas open
  // with elite wins instead (v0.23.0).
  return [
    ...TOWNS.map((t) => ({ level: t.unlockLevel, name: `town:${t.id}`, text: `You reach ${t.name}, ${t.what}. It's on the Towns page` })),
    ...EXPLORE_AREAS.filter((a) => a.kind === 'normal').flatMap((a) => [
      ...(a.unlockLevel > 1 ? [{ level: a.unlockLevel, name: a.name, text: `Unlocked: exploring ${a.name}` }] : []),
      {
        level: a.eliteLevel,
        name: `elite:${a.id}`,
        text: areaCharted(state, a) ? eliteRoamsText(a) : `${ENEMIES[a.eliteId ?? '']?.name ?? 'The elite'} will roam ${a.name} once it's charted`,
      },
    ]),
  ];
}

function eliteRoamsText(area: ExploreAreaDef): string {
  return `${ENEMIES[area.eliteId ?? '']?.name ?? 'An elite'} now roams ${area.name}`;
}

const ALL_TABS: TabId[] = ['skills', ...SKILL_IDS, 'fight', 'towns', 'bank', 'hero', 'achievements', 'log', 'settings'];

export class App implements AppContext {
  readonly game: Game;
  private readonly root: HTMLElement;
  private readonly toaster = createToaster();
  /** Running count for each item's pop-up while it is on screen. */
  private readonly itemPopupCounts = new Map<string, number>();
  private readonly viewEl = h('main', { class: 'view' });
  private readonly navButtons: { btn: HTMLButtonElement; isActive: (tab: TabId) => boolean }[] = [];
  private readonly levelBadges = new Map<SkillId, HTMLElement>();
  /** Buttons that show the pulsing "working" dot, and when. */
  private readonly workIndicators: { btn: HTMLButtonElement; isWorking: () => boolean }[] = [];
  private readonly actionBar = this.createActionBar();
  private tab: TabId = 'skills';
  /** The Journal page the phone's Journal button opens (the last one used). */
  private lastJournal: JournalTab = 'achievements';
  /** Sidebar XP bars, one per skill. */
  private readonly xpBars = new Map<SkillId, Bar>();
  private view: View | null = null;

  constructor(root: HTMLElement, game: Game) {
    this.root = root;
    this.game = game;
    try {
      let saved = localStorage.getItem(TAB_STORAGE_KEY);
      if (saved === 'inventory') saved = 'bank'; // renamed in v0.4.0
      if (saved && (ALL_TABS as string[]).includes(saved)) this.tab = saved as TabId;
    } catch {
      // Storage blocked; start on the default tab.
    }
  }

  mount(): void {
    const nav = h(
      'nav',
      { class: 'nav', 'aria-label': 'Main' },
      h('div', { class: 'nav-brand' }, h('div', { class: 'brand' }, sprite('tree_ashwood', 28), h('span', null, 'Rebirth Cycle'))),
    );

    /**
     * Adds a page button to `parent`. `phoneOrder` places it in the phone's bottom bar, whose order differs from
     * the computer sidebar's (v0.23.1).
     */
    const addButton = (
      parent: HTMLElement,
      label: string,
      icon: SpriteId,
      target: TabId | 'journal',
      isActive: (tab: TabId) => boolean,
      extra = '',
      end: HTMLElement | null = null,
      xpSkill: SkillId | null = null,
      phoneOrder = 0,
    ) => {
      // Skills get a thin XP bar under their name (computer sidebar only).
      let labelEl: HTMLElement = h('span', { class: 'nav-label' }, label);
      if (xpSkill) {
        const xp = bar('xp', 'nav-xp');
        this.xpBars.set(xpSkill, xp);
        labelEl = h('span', { class: 'nav-label-col' }, labelEl, xp.el);
      }
      const btn = h(
        'button',
        {
          type: 'button',
          class: `nav-btn ${extra}`,
          style: phoneOrder ? `--phone-order: ${phoneOrder}` : null,
          onClick: () => this.navigate(target === 'journal' ? this.lastJournal : target),
        },
        sprite(icon, 24),
        labelEl,
        end,
      );
      this.navButtons.push({ btn, isActive });
      parent.append(btn);
      return btn;
    };

    // Phone: one "Skills" button. Computer: every skill listed, in groups that fold.
    // A pulsing dot marks the skill the hero is working on (on phones: the Skills button).
    this.workIndicators.push({
      btn: addButton(
        nav,
        'Skills',
        'icon_book',
        'skills',
        (t) => t === 'skills' || (isSkill(t) && t !== 'exploration'),
        'phone-only',
        h('span', { class: 'work-dot' }),
        null,
        1,
      ),
      isWorking: () => this.game.state.action !== null,
    });

    // The pages used most come first on a computer: Explore, Fight, Towns, Hero and Bank (v0.23.1).
    const exploreBadge = h('span', { class: 'badge explore-badge' });
    this.levelBadges.set('exploration', exploreBadge);
    this.workIndicators.push({
      btn: addButton(
        nav,
        'Explore',
        'icon_map',
        'exploration',
        (t) => t === 'exploration',
        '',
        h('span', { class: 'nav-end' }, h('span', { class: 'work-dot', title: 'Exploring now' }), exploreBadge),
        'exploration',
        3,
      ),
      isWorking: () => this.game.state.explore !== null,
    });
    this.workIndicators.push({
      btn: addButton(
        nav,
        'Fight',
        'icon_swords',
        'fight',
        (t) => t === 'fight',
        '',
        h('span', { class: 'nav-end' }, h('span', { class: 'work-dot', title: 'Fighting now' })),
        null,
        2,
      ),
      isWorking: () => this.game.state.combat !== null,
    });
    addButton(nav, 'Towns', 'town_cottage', 'towns', (t) => t === 'towns', '', null, null, 4);
    addButton(nav, 'Hero', 'icon_helmet', 'hero', (t) => t === 'hero', '', null, null, 6);
    addButton(nav, 'Bank', 'icon_chest', 'bank', (t) => t === 'bank', '', null, null, 5);

    // Skill groups: a click on the heading folds or opens it, remembered on this device. A folded group still
    // shows the page that's open, and a dot when one of its skills is working.
    const folded = loadFoldedGroups();
    const skillWorking = (id: SkillId) =>
      isGrowingSkill(id) ? growingStatus(this.game.state, id).growing > 0 : this.game.state.action?.skill === id;
    const addSkillGroup = (title: string, ids: SkillId[]) => {
      const head = h(
        'button',
        { type: 'button', class: 'nav-group-head' },
        h('span', { class: 'nav-caret', 'aria-hidden': 'true' }),
        h('span', { class: 'nav-group-title' }, title),
        h('span', { class: 'work-dot', title: 'A skill in here is working' }),
      );
      const group = h('div', { class: 'nav-group' }, head);
      const setFolded = (isFolded: boolean) => {
        group.classList.toggle('folded', isFolded);
        head.setAttribute('aria-expanded', String(!isFolded));
      };
      setFolded(folded.has(title));
      head.addEventListener('click', () => {
        const isFolded = !group.classList.contains('folded');
        setFolded(isFolded);
        if (isFolded) folded.add(title);
        else folded.delete(title);
        saveFoldedGroups(folded);
      });
      for (const id of ids) {
        const badge = h('span', { class: 'badge' });
        this.levelBadges.set(id, badge);
        const end = h('span', { class: 'nav-end' }, h('span', { class: 'work-dot', title: 'Working on this now' }), badge);
        this.workIndicators.push({
          btn: addButton(group, SKILLS[id].name, SKILLS[id].icon, id, (t) => t === id, 'desktop-only nav-skill', end, id),
          isWorking: () => skillWorking(id),
        });
      }
      this.workIndicators.push({ btn: head, isWorking: () => ids.some(skillWorking) });
      nav.append(group);
    };
    nav.append(h('div', { class: 'nav-rule' }));
    addSkillGroup('Gathering', GATHERING_SKILL_IDS);
    addSkillGroup('Crafting', CRAFTING_SKILL_IDS.filter((id) => !CAMP_SKILL_IDS.includes(id)));
    addSkillGroup('Camp', CAMP_SKILL_IDS);
    addSkillGroup('Study', STUDY_SKILL_IDS);

    // Journal: three small buttons along the sidebar's foot on a computer, one button (with tabs on each page)
    // on a phone.
    const foot = h('div', { class: 'nav-foot' });
    const footButton = (label: string, icon: SpriteId, tab: TabId) => {
      const btn = addButton(foot, label, icon, tab, (t) => t === tab, 'desktop-only');
      btn.title = label;
      btn.setAttribute('aria-label', label);
    };
    footButton('Achievements', 'icon_trophy', 'achievements');
    footButton('Completion Log', 'icon_journal', 'log');
    footButton('Settings', 'icon_gear', 'settings');
    nav.append(foot);
    addButton(nav, 'Journal', 'icon_journal', 'journal', (t) => isJournalTab(t), 'phone-only', null, null, 7);

    const topbar = h('header', { class: 'topbar' }, this.actionBar.el);
    this.root.replaceChildren(h('div', { class: 'shell' }, topbar, nav, this.viewEl));
    document.body.append(this.toaster.el);
    this.show(this.tab, true);
  }

  // ---- AppContext ----

  toast(message: string, kind?: ToastKind, options?: ToastOptions): void {
    this.toaster.toast(message, kind, options);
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
    recordExploreSummary(result.summary);
    // Achievements always show, even with the away report.
    if (result.summary.achievements.length) this.showAchievements(result.summary.achievements);
    if (result.offline) {
      this.refresh();
      showOfflineReport(result.offline, luck(this.game.state));
      return;
    }
    if (hasNews(result.summary)) this.handleSummary(result.summary);
  }

  frame(now: number): void {
    this.actionBar.update();
    this.view?.update(now);
    for (const [id, badge] of this.levelBadges) setText(badge, String(this.game.level(id)));
    for (const [id, xp] of this.xpBars) xp.set(levelProgress(this.game.state.skills[id].xp).fraction);
    for (const { btn, isWorking } of this.workIndicators) btn.classList.toggle('working', isWorking());
  }

  // ---- Internals ----

  private show(tab: TabId, resetScroll: boolean): void {
    this.tab = tab;
    if (isJournalTab(tab)) this.lastJournal = tab;
    try {
      localStorage.setItem(TAB_STORAGE_KEY, tab);
    } catch {
      // ignore
    }
    for (const { btn, isActive } of this.navButtons) {
      const active = isActive(tab);
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
    this.view = makeView(this, tab);
    this.viewEl.replaceChildren(this.view.el);
    if (resetScroll) this.viewEl.scrollTop = 0;
  }

  private handleSummary(summary: Summary): void {
    // Each pop-up has a key, so a second level-up (or mastery level, or item) while the
    // first is still showing updates that pop-up instead of stacking a new one.
    const popups = popupSettings();
    const pop = (key: string, message: string, kind: ToastKind) => this.toaster.toast(message, kind, { key });
    if (popups.skillLevels) {
      for (const up of summary.levelUps) {
        pop(`level:${up.skill}`, `${SKILLS[up.skill].name} level ${up.to}!`, 'level');
        for (const u of levelUnlocks(this.game.state, up.skill)) {
          if (u.level > up.from && u.level <= up.to) pop(`unlock:${u.name}`, u.text, 'good');
        }
      }
      // Spots and enemies found enough times while exploring.
      for (const key of summary.unlocks) {
        const target = describeMasteryKey(key);
        const where = key.startsWith('combat:') ? 'the Fight page' : `${SKILLS[key.split(':')[0] as SkillId]?.name ?? 'its skill'}`;
        if (target) pop(`found:${key}`, `Unlocked: ${target.name} (${where})`, 'good');
      }
      // The last unlock that charts an area wakes its elite (if Exploration is high enough already).
      for (const area of EXPLORE_AREAS) {
        const charting = summary.unlocks.some((key) => areasForFind(key).some((a) => a.id === area.id));
        if (charting && area.eliteId && eliteAppears(this.game.state, area)) pop(`unlock:elite:${area.id}`, eliteRoamsText(area), 'good');
      }
    }
    if (popups.items || popups.gold) this.toastItems(summary, popups);
    if (popups.masteryLevels) {
      for (const up of summary.masteryUps) {
        const target = describeMasteryKey(up.key);
        if (target) pop(`mastery:${up.key}`, up.key.startsWith('class:') ? `${target.name} level ${up.to}` : `${target.name} mastery ${up.to}`, 'mastery');
      }
      for (const up of summary.attributeMasteryUps) {
        const attr = ATTRIBUTES.find((a) => a.id === up.attribute);
        if (attr) pop(`attribute-mastery:${up.attribute}`, `${attr.name} mastery ${up.to}`, 'mastery');
      }
    }
    // A class level that opens one of its constellation's upgrades.
    for (const up of summary.masteryUps) {
      const def = CLASSES.find((c) => up.key === `class:${c.id}`);
      for (const star of def?.stars ?? []) {
        if (star.level > up.from && star.level <= up.to) this.toaster.toast(`The ${def!.constellation} can be upgraded: ${star.text} (Astrology)`, 'good', { key: `star:${star.key}`, icon: sprite(def!.sprite, 24) });
      }
    }
    if (popups.attributeLevels) {
      for (const up of summary.attributeUps) {
        const attr = ATTRIBUTES.find((a) => a.id === up.attribute);
        if (attr) pop(`attribute:${up.attribute}`, `${attr.name} ${up.to}`, 'attribute');
      }
    }
    for (const { id, level } of summary.built) {
      const def = BUILDING_BY_ID[id];
      this.toaster.toast(`${def.name} ${level > 1 ? `level ${level} ` : ''}built! ${def.effect(def.values[level - 1])}.`, 'level', {
        key: `built:${id}`,
        icon: sprite(buildingSprite(id, level), 24),
      });
    }
    // A region's boss area opens once each of its elites has been beaten 3 times (v0.23.0).
    for (const regionId of summary.bossAreasOpened) {
      const area = bossAreaOf(regionId);
      const boss = area?.bossId ? ENEMIES[area.bossId] : undefined;
      if (area && boss) {
        this.toaster.toast(`${area.name} is open! ${boss.name} comes around after ${BOSS_KILLS_FIRST} kills there (Explore)`, 'good', { key: `boss-area:${regionId}`, icon: sprite(area.art, 24) });
      }
    }
    // A boss's own piece of gear (v0.23.0).
    for (const key of summary.uniques) {
      const view = itemView(key);
      if (view) this.toaster.toast(`Rare drop: ${view.name}!`, 'good', { key: `unique:${key}`, icon: sprite(view.sprite, 24) });
    }
    for (const bossId of summary.hideouts) {
      const den = GATHERING.thieving.nodes.find((n) => n.mark?.bossId === bossId);
      if (den) this.toaster.toast(`${den.name} is open to thieves now (Thieving level ${den.level})`, 'good', { key: `hideout:${bossId}`, icon: sprite(den.sprite, 24) });
    }
    for (const itemId of summary.growing.ranOut) {
      this.toaster.toast(ranOutText(itemId), 'warn', { key: `ran-out:${itemId}`, icon: sprite(ITEMS[itemId].sprite, 24) });
    }
    if (summary.outOfFood) this.toast('Your hero is out of food!', 'warn');
    if (summary.stopped) this.toast(summary.stopped, 'warn');
    if (summary.luckyCoins > 0) this.showLuckyCoin(summary.luckyCoins, summary.bossCoins);

    // Refresh on level-ups and unlocks, and when the Cinder Drake first falls (the Hero page gains its Rebirth tab).
    if (summary.levelUps.length > 0 || summary.unlocks.length > 0 || summary.built.length > 0 || summary.hideouts.length > 0 || summary.bossAreasOpened.length > 0 || summary.bossCoins.includes(REBIRTH_BOSS_ID)) this.refresh();
    else this.view?.onSummary?.(summary);
    this.glowLevelUps(summary);
  }

  /** A short glow on the XP bars of whatever just levelled up: the sidebar, the page header and attribute cards. */
  private glowLevelUps(summary: Summary): void {
    for (const up of summary.levelUps) {
      const sidebar = this.xpBars.get(up.skill);
      if (sidebar) replayClass(sidebar.el, 'level-glow');
      for (const el of this.viewEl.querySelectorAll(`[data-level-skill="${up.skill}"]`)) replayClass(el, 'level-glow');
    }
    for (const up of summary.attributeUps) {
      for (const el of this.viewEl.querySelectorAll(`[data-level-attr="${up.attribute}"]`)) replayClass(el, 'level-glow');
    }
  }

  /**
   * One pop-up per item, with its icon. While an item's pop-up is showing, more of that item
   * adds to its count ("+3 Pine Log"); once it disappears, the count starts over.
   * Rare finds and Fine-or-better crafts stand out. Lucky Coins are left out: they get their own window.
   */
  private toastItems(summary: Summary, popups: PopupSettings): void {
    // The Workbench's savings have no item to show, so they get their own line.
    if (popups.items && summary.camp.saved > 0) {
      const key = 'camp:saved';
      const count = (this.toaster.isShowing(key) ? (this.itemPopupCounts.get(key) ?? 0) : 0) + summary.camp.saved;
      this.itemPopupCounts.set(key, count);
      const bench = buildingSprite('workbench', this.game.state.camp.workbench);
      this.toaster.toast(`Workbench: no materials used${count > 1 ? ` ×${fmt(count)}` : ''}`, 'good', { key, icon: sprite(bench, 24) });
    }
    if (popups.items && summary.sky.saved > 0) {
      const key = 'sky:saved';
      const count = (this.toaster.isShowing(key) ? (this.itemPopupCounts.get(key) ?? 0) : 0) + summary.sky.saved;
      this.itemPopupCounts.set(key, count);
      this.toaster.toast(`Your planets: no materials used${count > 1 ? ` ×${fmt(count)}` : ''}`, 'good', { key, icon: sprite('icon_astrology', 24) });
    }
    for (const [key, qty] of Object.entries(summary.items)) {
      if (key === LUCKY_COIN_ID || qty <= 0 || !(key === GOLD_ID ? popups.gold : popups.items)) continue;
      const view = itemView(key);
      if (!view) continue;
      const kind: ToastKind =
        view.quality === 'masterwork'
          ? 'level'
          : summary.notableCrafts.includes(key) || summary.rareFinds.includes(key)
            ? 'good'
            : 'item';
      const toastKey = `item:${key}`;
      const count = (this.toaster.isShowing(toastKey) ? (this.itemPopupCounts.get(key) ?? 0) : 0) + qty;
      this.itemPopupCounts.set(key, count);
      const total = popups.bankTotals ? ` (${fmt(this.game.state.inventory[key] ?? 0)} in bank)` : '';
      this.toaster.toast(`+${fmt(count)} ${view.name}${total}`, kind, { key: toastKey, icon: sprite(view.sprite, 24) });
    }
  }

  /** A pop-up per achievement, or one window when several land at once (like an older save's first load). */
  private showAchievements(ids: string[]): void {
    const defs = ids.map((id) => ACHIEVEMENT_BY_ID[id]).filter((a) => !!a);
    const coins = (n: number) => `+${n} Lucky Coin${n === 1 ? '' : 's'}`;
    if (defs.length >= 3) {
      openModal(
        'Achievements earned!',
        [
          h(
            'ul',
            { class: 'gain-list' },
            ...defs.map((a) => h('li', { class: 'coin-line' }, sprite(a.icon, 24), `${a.name}: ${a.goal} (${coins(a.coins)})`)),
          ),
          h('p', { class: 'coin-luck' }, `Your Luck is now ${luck(this.game.state)}.`),
        ],
        [{ label: 'Nice!', kind: 'primary' }],
      );
    } else {
      for (const a of defs) {
        this.toaster.toast(`Achievement: ${a.name} · ${coins(a.coins)}`, 'level', { key: `achievement:${a.id}`, icon: sprite('lucky_coin', 24) });
      }
    }
    this.view?.update(performance.now());
  }

  /**
   * A Lucky Coin: a window, or a gold corner notification if the player turned the window off.
   * The first Cinder Drake win always gets the window, because it carries the rebirth news.
   */
  private showLuckyCoin(count: number, bossIds: string[] = []): void {
    const bossNames = bossIds.map((id) => ENEMIES[id]?.name).filter(Boolean);
    const rebirthNews = bossIds.includes(REBIRTH_BOSS_ID) && this.game.state.rebirth.life === 1;
    if (!popupSettings().coinWindow && !rebirthNews) {
      const coins = count === 1 ? 'a Lucky Coin' : `${count} Lucky Coins`;
      const text = bossNames.length
        ? `${bossNames.join(' and ')} defeated for the first time in this life: +${count} Lucky Coin${count === 1 ? '' : 's'} (Luck ${luck(this.game.state)})`
        : `You found ${coins}! Luck is now ${luck(this.game.state)}.`;
      this.toaster.toast(text, 'level', { key: 'lucky-coin', icon: sprite('lucky_coin', 24) });
      return;
    }
    const windowToggle = h('input', { type: 'checkbox', class: 'coin-window-toggle' }) as HTMLInputElement;
    windowToggle.checked = true;
    windowToggle.addEventListener('change', () => setPopupSetting('coinWindow', windowToggle.checked));
    openModal(
      bossNames.length
        ? `${bossNames.join(' and ')} defeated for the first time in this life!`
        : count === 1
          ? 'You found a Lucky Coin!'
          : `You found ${count} Lucky Coins!`,
      [
        h('div', { class: 'coin-hero' }, sprite('lucky_coin', 96)),
        bossNames.length ? h('p', { class: 'coin-luck' }, 'A boss pays a guaranteed Lucky Coin the first time you beat it in each life.') : null,
        bossIds.includes(REBIRTH_BOSS_ID) && this.game.state.rebirth.life === 1
          ? h('p', { class: 'rebirth-unlocked' }, 'Rebirth is unlocked! Open the Rebirth tab on the Hero page whenever you\u2019re ready. It\u2019s always your choice.')
          : null,
        h('p', { class: 'coin-luck' }, `Luck +${count}. Your Luck is now ${luck(this.game.state)}.`),
        h(
          'p',
          { class: 'muted' },
          'Lucky Coins survive rebirth. You can spend them in the rebirth shop, but every coin you spend lowers your Luck.',
        ),
        h(
          'label',
          { class: 'coin-window-row' },
          windowToggle,
          h('span', null, 'Show this window for Lucky Coins (off: a notification in the corner instead, also in Settings)'),
        ),
      ],
      [{ label: 'Lucky me!', kind: 'primary' }],
    );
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
          if (this.game.state.explore) this.game.stopExplore();
          else if (this.game.state.combat) this.game.retreat();
          else this.game.stopAction();
        },
      },
      '✕',
    );
    const el = h(
      'div',
      {
        class: 'current-action idle',
        onClick: () => {
          if (this.game.state.explore) this.navigate('exploration');
          else if (this.game.state.combat) this.navigate('fight');
          else if (this.game.state.action) this.navigate(this.game.state.action.skill);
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
        const s = this.game.state;
        const ex = s.explore;
        const area = ex ? (exploreArea(ex.areaId) ?? null) : null;
        const combat = s.combat;
        const enemy = combat ? ENEMIES[combat.enemyId] : null;
        const current = combat || ex ? null : this.game.currentAction();
        const fullHp = maxHp(s);
        // After a fall (or any time HP is low and nothing is going on), the hero rests at camp.
        // A caught thief lies low: the action's progress starts below zero.
        const lyingLow = !!current && current.action.progressMs < 0;
        const waiting = autoExploreWaiting(s);
        const returnArea = waiting && s.autoExplore.returnTo ? exploreArea(s.autoExplore.returnTo) : undefined;
        const resting = !area && !enemy && !current && (s.hero.hp < fullHp - 0.01 || waiting);
        const key = area
          ? `explore:${area.id}`
          : enemy
            ? `combat:${enemy.id}`
            : current
              ? `${current.action.skill}:${current.action.target}${lyingLow ? ':low' : ''}`
              : resting
                ? `resting:${returnArea?.id ?? ''}`
                : '';
        if (key !== shownKey) {
          shownKey = key;
          el.classList.toggle('idle', !key);
          el.classList.toggle('resting', resting);
          el.classList.toggle('fighting', !!enemy);
          icon.replaceChildren(
            area
              ? sprite('icon_map', 24)
              : enemy
                ? sprite(enemy.sprite, 24)
                : current
                  ? sprite(current.info.sprite, 24)
                  : resting
                    ? sprite('campfire_a', 24)
                    : '',
          );
          setText(
            label,
            area
              ? `Exploring ${area.name}`
              : enemy
                ? `Fighting ${enemy.name}`
                : current
                  ? lyingLow
                    ? 'Caught! Lying low'
                    : current.info.label
                  : resting
                    ? returnArea
                      ? `Resting at camp, then back to ${returnArea.name}`
                      : 'Resting at camp'
                    : 'Idle: pick something to do in Skills, Fight or Explore',
          );
          stop.setAttribute('aria-label', enemy ? 'Retreat' : 'Stop');
        }
        if (ex && area) {
          // Exploring: the bar is the fight's enemy HP, or the walk or gathering spot's progress.
          const c = ex.battle;
          const foe = ex.phase === 'fight' ? ENEMIES[c.enemyId] : null;
          el.classList.toggle('fighting', !!foe);
          progress.set(foe ? c.enemyHp / foe.maxHp : ex.phaseMs > 0 ? 1 - c.respawnMs / ex.phaseMs : 0);
          setText(timer, `HP ${Math.round(s.hero.hp)}/${fullHp}`);
        } else if (resting) {
          progress.set(s.hero.hp / fullHp);
          setText(timer, `HP ${Math.round(s.hero.hp)}/${fullHp}`);
        } else if (combat && enemy) {
          // While fighting: the bar is the enemy's HP, the timer shows your HP.
          progress.set(combat.respawnMs ? 0 : combat.enemyHp / enemy.maxHp);
          setText(timer, `HP ${Math.round(s.hero.hp)}/${maxHp(s)}`);
        } else {
          const done = current ? current.action.progressMs : 0;
          progress.set(current ? Math.abs(done) / current.info.durationMs : 0);
          // A thief can get hurt (v0.22.0), so their HP shows too.
          const hp = current?.action.skill === 'thieving' ? ` · HP ${Math.round(s.hero.hp)}/${fullHp}` : '';
          setText(timer, current ? `${fmtCountdown(lyingLow ? -done : current.info.durationMs - done)}${hp}` : '');
        }
      },
    };
  }
}
