import { sprite } from '../../art/sprites';
import type { Summary } from '../../game/summary';
import { luckyCoinChance } from '../../game/actions';
import { attributeProgress, luck, MAX_ATTRIBUTE_LEVEL } from '../../game/attributes';
import { ATTRIBUTES, type TrainedAttributeId } from '../../game/data/attributes';
import { CRAFTING } from '../../game/data/crafting';
import { WEAPON_TYPES } from '../../game/data/equipment';
import { GATHERING } from '../../game/data/gathering';
import { LUCKY_COIN_ID, type GearSlot } from '../../game/data/items';
import { ACTION_SKILL_IDS, isGatheringSkill, SKILLS } from '../../game/data/skills';
import { heroStats, type HeroStats } from '../../game/combat';
import { gearStats, itemView } from '../../game/itemInfo';
import { GEAR_SLOTS } from '../../game/state';
import { gearLines, ownedKeys } from './bank';
import { spellbookSection } from './spellbook';
import { achievementsSection } from './achievements';
import { rebirthSection } from './rebirth';
import { rebirthUnlocked } from '../../game/upgrades';
import {
  ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL,
  LUCK_MASTERY_BONUS_PER_COIN,
  MAX_MASTERY,
  masteryProgress,
} from '../../game/mastery';
import { bar, h, setText } from '../dom';
import { fmt, fmtSeconds } from '../format';
import type { AppContext, View } from '../types';

const SLOT_NAMES: Record<GearSlot, string> = { weapon: 'Weapon', helmet: 'Helmet', body: 'Chestplate', boots: 'Boots' };
const SLOT_CHOOSE: Record<GearSlot, string> = { weapon: 'a weapon', helmet: 'a helmet', body: 'a chestplate', boots: 'boots' };
const SLOT_EMPTY: Record<GearSlot, string> = {
  weapon: 'No weapons in the Bank. Smith one, or make a wand or staff with Enchanting.',
  helmet: 'No helmets in the Bank. Smith one first.',
  body: 'No chestplates in the Bank. Smith one first.',
  boots: 'No boots in the Bank. Smith some first.',
};

/** The slot whose Bank items are listed under the slots (kept while the page is rebuilt). */
let pickingSlot: GearSlot | null = null;

const r1 = (n: number) => Math.round(n * 10) / 10;
const pctOf = (fraction: number) => `${Math.round(fraction * 1000) / 10}%`;

/** How an item would change the hero's combat stats, as short good/bad chips. */
function diffChips(before: HeroStats, after: HeroStats, slot: GearSlot): HTMLElement[] {
  const chips: HTMLElement[] = [];
  const chip = (text: string, good: boolean) => chips.push(h('span', { class: `diff-chip ${good ? 'up' : 'down'}` }, text));
  if (slot === 'weapon') {
    const dmg = r1(after.damage - before.damage);
    if (dmg !== 0) chip(`${dmg > 0 ? '+' : '−'}${Math.abs(dmg)} damage`, dmg > 0);
    const speed = Math.round(after.intervalMs - before.intervalMs) / 1000;
    if (Math.abs(speed) >= 0.05) chip(`${r1(Math.abs(speed))}s ${speed < 0 ? 'faster' : 'slower'}`, speed < 0);
    const spells = after.spellPower / before.spellPower - 1;
    if (Math.abs(spells) >= 0.001) chip(`${spells > 0 ? '+' : '−'}${pctOf(Math.abs(spells))} spell damage`, spells > 0);
    if (after.magicWeapon !== before.magicWeapon) {
      chips.push(h('span', { class: 'diff-chip' }, after.magicWeapon ? 'Magic damage' : 'Physical damage'));
    }
  } else {
    const armor = r1(after.armor - before.armor);
    if (armor !== 0) chip(`${armor > 0 ? '+' : '−'}${Math.abs(armor)} armor`, armor > 0);
  }
  if (!chips.length) chips.push(h('span', { class: 'diff-chip' }, 'Same as now'));
  return chips;
}

/** The four gear slots plus combat totals. Change opens a list of that slot's items in the Bank. */
function equipmentSection(ctx: AppContext): { el: HTMLElement; render: () => void } {
  const { game } = ctx;
  const el = h('div', { class: 'equipment' });

  function picker(slot: GearSlot): HTMLElement {
    const s = game.state;
    const before = heroStats(s);
    const options = ownedKeys(s.inventory).filter((v) => v.def.gear?.slot === slot);
    const rows = options.map((v) => {
      const usable = game.meetsRequirement(v.key);
      const after = heroStats({ ...s, equipment: { ...s.equipment, [slot]: v.key } });
      const stats = gearStats(v.key);
      const gear = v.def.gear;
      const req = gear?.requires;
      const statText =
        slot === 'weapon'
          ? `Hits for ${r1(after.damage)}${after.magicWeapon ? ' magic' : ''} every ${fmtSeconds(Math.round(after.intervalMs))}${stats?.spellBonus ? ` · attack spells +${pctOf(stats.spellBonus)}` : ''}`
          : `Armor ${stats?.armor ?? 0}`;
      return h(
        'button',
        {
          type: 'button',
          class: `pick-row q-border-${v.quality}${usable ? '' : ' locked'}`,
          'aria-label': `Equip ${v.name}`,
          onClick: () => {
            const previous = game.state.equipment[slot];
            const previousName = previous ? itemView(previous)?.name : null;
            const error = game.equip(v.key);
            if (error) {
              ctx.toast(error, 'warn');
              return;
            }
            ctx.toast(`Equipped ${v.name}${previousName ? ` (${previousName} went back to the Bank)` : ''}.`, 'good');
            pickingSlot = null;
            render();
          },
        },
        sprite(v.sprite, 32),
        h(
          'div',
          { class: 'pick-info' },
          h('div', { class: 'pick-name' }, h('span', { class: `q-text-${v.quality}` }, v.name), h('span', { class: 'pick-count' }, `×${fmt(s.inventory[v.key] ?? 0)}`)),
          h('div', { class: 'pick-stats' }, statText),
          h('div', { class: 'diff-row' }, ...diffChips(before, after, slot)),
          !usable && req
            ? h('div', { class: 'pick-req unmet' }, `Requires ${ATTRIBUTES.find((a) => a.id === req.attribute)?.name ?? req.attribute} ${req.level}`)
            : gear?.scales
              ? h('div', { class: 'pick-req' }, `Grows with ${gear.scales}`)
              : null,
        ),
      );
    });
    return h(
      'div',
      { class: 'gear-picker' },
      h('h3', { class: 'gear-picker-title' }, `Choose ${SLOT_CHOOSE[slot]} from the Bank`),
      rows.length ? h('div', { class: 'pick-list' }, ...rows) : h('p', { class: 'hint' }, SLOT_EMPTY[slot]),
    );
  }

  function render() {
    const s = game.state;
    const eq = s.equipment;
    const hero = heroStats(s);

    const slots = GEAR_SLOTS.map((slot) => {
      const key = eq[slot];
      const view = key ? itemView(key) : null;
      const picking = pickingSlot === slot;
      const changeBtn = h(
        'button',
        {
          type: 'button',
          class: `btn small${picking ? ' primary' : ''}`,
          'aria-expanded': picking ? 'true' : 'false',
          onClick: () => {
            pickingSlot = picking ? null : slot;
            render();
          },
        },
        picking ? 'Close' : view ? 'Change' : 'Choose',
      );
      const label = h('div', { class: 'gear-slot-label' }, SLOT_NAMES[slot]);
      if (!key || !view) {
        return h(
          'div',
          { class: `gear-slot empty${picking ? ' picking' : ''}` },
          label,
          h('div', { class: 'gear-empty' }, 'Empty'),
          h('div', { class: 'gear-actions' }, changeBtn),
        );
      }
      return h(
        'div',
        { class: `gear-slot q-border-${view.quality}${picking ? ' picking' : ''}` },
        label,
        h('div', { class: 'gear-item' }, sprite(view.sprite, 40), h('span', { class: `q-text-${view.quality}` }, view.name)),
        ...gearLines(key, game),
        h(
          'div',
          { class: 'gear-actions' },
          changeBtn,
          h(
            'button',
            {
              type: 'button',
              class: 'btn small',
              onClick: () => {
                game.unequip(slot);
                ctx.toast(`${view.name} went back to the Bank.`);
                render();
              },
            },
            'Unequip',
          ),
        ),
      );
    });

    el.replaceChildren(
      h(
        'p',
        { class: 'hint' },
        `In combat: ${hero.maxHp} max HP · ${hero.maxMana} max mana (+${Math.round(hero.manaRegen * 100) / 100}/s) · ${hero.weaponName} hits for ${r1(hero.damage)} every ${fmtSeconds(Math.round(hero.intervalMs))} · armor ${r1(hero.armor)} (${pctOf(hero.damageReduction)} less physical damage) · magic resist ${r1(hero.magicResist)} (${pctOf(hero.magicReduction)} less magic damage) · ${pctOf(hero.critChance)} crit chance.`,
      ),
      h('div', { class: 'gear-grid' }, ...slots, ...(pickingSlot ? [placedPicker(pickingSlot)] : [])),
    );
    // Slots keep their order; on phones the picker sits right under the slot it's for (see style.css).
    slots.forEach((slotEl, i) => (slotEl.style.order = String(i * 2)));
  }

  function placedPicker(slot: GearSlot): HTMLElement {
    const el = picker(slot);
    el.style.setProperty('--pick-order', String(GEAR_SLOTS.indexOf(slot) * 2 + 1));
    return el;
  }

  render();
  return { el, render };
}

/** "a, b or c" */
function orList(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;
}

/** What trains an attribute in the Fight tab, or null if nothing does yet. */
function combatTraining(id: TrainedAttributeId): string | null {
  const weapons = WEAPON_TYPES.filter((w) => w.scaleAttrs.includes(id)).map((w) => w.name.toLowerCase());
  const dealt = weapons.length ? `damage you deal with a ${orList(weapons)}${id === 'str' ? ' (or bare hands)' : ''}` : null;
  const parts: string[] = [];
  if (id === 'con') parts.push('damage you take');
  if (id === 'dex') parts.push('dodges', 'critical hits');
  if (id === 'int') parts.push('attack spell damage');
  if (id === 'wis') parts.push('healing from spells');
  if (dealt) parts.push(dealt);
  if (!parts.length) return null;
  return `Fighting: ${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`}`;
}

function trainedBy(id: TrainedAttributeId): string {
  const sources: string[] = [];
  for (const skill of ACTION_SKILL_IDS) {
    const trains = isGatheringSkill(skill) ? GATHERING[skill].trains : CRAFTING[skill].trains;
    if (trains.main === id) sources.push(SKILLS[skill].name);
    else if (trains.minor === id) sources.push(`${SKILLS[skill].name} (a little)`);
  }
  const combat = combatTraining(id);
  if (combat) sources.push(combat);
  // Exploring trains attributes through its encounters: spots and fights as above, plus traps.
  if (id === 'dex') sources.push('Exploring: traps you dodge');
  if (id === 'con') sources.push('Exploring: traps that catch you');
  return sources.length ? sources.join(' · ') : 'Nothing yet';
}

/** Up to 3 decimals, without trailing zeros: 0.1 → "0.1", 0.0123 → "0.012" */
function pct(fraction: number): string {
  return `${Math.round(fraction * 100 * 1000) / 1000}%`;
}

/** The Hero screen: the six attributes and their mastery. */
export function heroView(ctx: AppContext): View {
  const { game } = ctx;
  const updaters: (() => void)[] = [];

  const cards = ATTRIBUTES.map((attr) => {
    const levelText = h('span', { class: 'attr-level' });

    if (attr.id === 'luck') {
      const coinsText = h('p', { class: 'attr-line' });
      const masteryText = h('span', { class: 'attr-mastery-text' });
      const oddsText = h('p', { class: 'attr-line' });
      updaters.push(() => {
        const s = game.state;
        const held = s.inventory[LUCKY_COIN_ID] ?? 0;
        const found = s.stats.luckyCoinsFound;
        setText(levelText, String(luck(s)));
        setText(coinsText, `1 + ${fmt(held)} Lucky Coin${held === 1 ? '' : 's'} held.`);
        setText(masteryText, `Luck mastery ${fmt(found)} · +${pct(found * LUCK_MASTERY_BONUS_PER_COIN)} coin odds`);
        setText(oddsText, `Coin chance per action: 1 in ${fmt(Math.round(1 / luckyCoinChance(s)))}`);
      });
      return h(
        'div',
        { class: 'attr-card luck' },
        h('div', { class: 'attr-top' }, h('h2', null, attr.name, h('span', { class: 'attr-short' }, attr.short)), levelText),
        h('div', { class: 'attr-coin' }, sprite('lucky_coin', 24), coinsText),
        h(
          'p',
          { class: 'attr-line' },
          'Never trained. It only rises when you find a Lucky Coin. Spending coins in the rebirth shop lowers it.',
        ),
        h('div', { class: 'attr-mastery' }, masteryText),
        h(
          'p',
          { class: 'attr-line muted' },
          'Luck mastery counts every coin you have ever found on this save. It never goes down, survives rebirth, and has no cap. Each coin makes coins 0.001% more likely.',
        ),
        oddsText,
        h('p', { class: 'attr-line muted' }, `In combat: ${attr.combat}`),
      );
    }

    const id = attr.id;
    const xpBar = bar('attribute');
    const xpText = h('span', { class: 'attr-xp' });
    const masteryBar = bar('mastery');
    const masteryText = h('span', { class: 'attr-mastery-text' });
    updaters.push(() => {
      const p = attributeProgress(game.state.attributes[id].xp);
      setText(levelText, `${p.level} / ${MAX_ATTRIBUTE_LEVEL}`);
      xpBar.set(p.fraction);
      setText(xpText, p.level >= MAX_ATTRIBUTE_LEVEL ? 'Max level' : `${fmt(p.into)} / ${fmt(p.needed)} XP`);
      const m = masteryProgress(game.state.attributeMastery[id]);
      masteryBar.set(m.fraction);
      setText(masteryText, `Mastery ${m.level} / ${MAX_MASTERY} · +${pct(m.level * ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL)} XP`);
    });
    return h(
      'div',
      { class: 'attr-card' },
      h('div', { class: 'attr-top' }, h('h2', null, attr.name, h('span', { class: 'attr-short' }, attr.short)), levelText),
      xpBar.el,
      xpText,
      h('div', { class: 'attr-mastery' }, masteryText, masteryBar.el),
      h('p', { class: 'attr-line' }, h('strong', null, 'Trained by: '), trainedBy(id)),
      h('p', { class: 'attr-line muted' }, `In combat: ${attr.combat}`),
    );
  });

  const equipment = equipmentSection(ctx);
  const book = spellbookSection(ctx);
  const achievements = achievementsSection(game);
  const rebirth = rebirthSection(ctx);
  // The Rebirth tab appears once the Cinder Drake has fallen.
  const tabsShown = () => HERO_TABS.filter((t) => t.id !== 'rebirth' || rebirthUnlocked(game.state) || game.state.rebirth.life > 1);
  if (!tabsShown().some((t) => t.id === heroTab)) heroTab = 'equipment';
  const panels: Record<HeroTab, HTMLElement> = {
    equipment: h('div', { class: 'hero-panel' }, equipment.el),
    spellbook: h('div', { class: 'hero-panel' }, book.el),
    achievements: h('div', { class: 'hero-panel' }, achievements.el),
    rebirth: h('div', { class: 'hero-panel' }, rebirth.el),
    attributes: h(
      'div',
      { class: 'hero-panel' },
      h(
        'p',
        { class: 'hint' },
        'Attributes grow from everything your hero does. They power your hero in the Fight tab and do not boost your skills. Attribute levels reset when you are reborn (except Luck), but attribute mastery never does: each mastery level gives +0.1% XP for that attribute.',
      ),
      h('div', { class: 'attr-grid' }, ...cards),
    ),
  };

  const tabs = h('div', { class: 'tier-tabs hero-tabs', role: 'tablist' });
  function showTab() {
    tabs.replaceChildren(
      ...tabsShown().map((tab) =>
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': tab.id === heroTab ? 'true' : 'false',
            class: `tier-tab hero-tab${tab.id === heroTab ? ' active' : ''}`,
            onClick: () => {
              heroTab = tab.id;
              showTab();
            },
          },
          tab.label,
        ),
      ),
    );
    for (const tab of HERO_TABS) panels[tab.id].hidden = tab.id !== heroTab;
    if (heroTab === 'equipment') equipment.render();
    update();
  }

  function update() {
    if (heroTab === 'attributes') for (const u of updaters) u();
    if (heroTab === 'spellbook') book.update();
    if (heroTab === 'achievements') achievements.update();
    if (heroTab === 'rebirth') rebirth.update();
  }
  showTab();

  return {
    el: h(
      'section',
      { class: 'page' },
      h('h1', { class: 'page-title' }, 'Hero', game.state.rebirth.life > 1 ? h('span', { class: 'life-chip' }, `Life ${game.state.rebirth.life}`) : null),
      tabs,
      panels.equipment,
      panels.spellbook,
      panels.attributes,
      panels.achievements,
      panels.rebirth,
    ),
    update,
    onSummary(summary: Summary) {
      // Only new or used-up gear, or a level that meets a requirement or changes combat totals.
      // (Rebuilding on every drop would swallow taps in the picker mid-fight.)
      const isGear = (key: string) => !!itemView(key)?.def.gear;
      const changed =
        Object.keys(summary.items).some(isGear) ||
        Object.keys(summary.consumed).some(isGear) ||
        summary.attributeUps.length > 0;
      if (changed && heroTab === 'equipment') equipment.render();
    },
  };
}

type HeroTab = 'equipment' | 'spellbook' | 'attributes' | 'achievements' | 'rebirth';
const HERO_TABS: { id: HeroTab; label: string }[] = [
  { id: 'equipment', label: 'Equipment' },
  { id: 'spellbook', label: 'Spellbook' },
  { id: 'attributes', label: 'Attributes' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'rebirth', label: 'Rebirth' },
];
/** The open Hero tab (kept while the page is rebuilt). */
let heroTab: HeroTab = 'equipment';
