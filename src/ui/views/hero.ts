import { sprite } from '../../art/sprites';
import type { Summary } from '../../game/summary';
import { luckyCoinChance } from '../../game/actions';
import { attributeProgress, luck, MAX_ATTRIBUTE_LEVEL } from '../../game/attributes';
import { ATTRIBUTES, type TrainedAttributeId } from '../../game/data/attributes';
import { CRAFTING } from '../../game/data/crafting';
import { WEAPON_TYPES } from '../../game/data/equipment';
import { WOODWORKING_WEAPON_TYPES } from '../../game/data/woodworking';
import { GATHERING } from '../../game/data/gathering';
import { fitsSlot, LUCKY_COIN_ID, type GearSlot } from '../../game/data/items';
import { GROWING_TRAINS } from '../../game/data/growing';
import { STUDY_TRAINS } from '../../game/data/astrology';
import { DAMAGE_TYPES } from '../../game/data/damage';
import { ACTION_SKILL_IDS, GROWING_SKILL_IDS, isGatheringSkill, isCraftingSkill, isGrowingSkill, SKILLS, STUDY_SKILL_IDS } from '../../game/data/skills';
import { heroStats } from '../../game/combat';
import { gearStats, itemView } from '../../game/itemInfo';
import { GEAR_SLOTS } from '../../game/state';
import { armorExtras, gearLines, heroExtras, ownedKeys } from './bank';
import { equipWithToast, twoHandedWeaponName } from './equip';
import { spellbookSection } from './spellbook';
import { diffChips } from './gearDiff';
import { showConstellations } from './astrology';
import { classCard } from './classes';
import { rebirthSection } from './rebirth';
import { rebirthUnlocked } from '../../game/upgrades';
import {
  ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL,
  LUCK_MASTERY_BONUS_PER_COIN,
  MAX_MASTERY,
  masteryProgress,
} from '../../game/mastery';
import { bar, h, setText } from '../dom';
import { pageIntro } from '../intro';
import { chance, fmt, fmtSeconds } from '../format';
import type { AppContext, View } from '../types';

// v0.14.0: leather and cloth share these slots with metal, so the names are general (helmets, caps, hoods…).
const SLOT_NAMES: Record<GearSlot, string> = { weapon: 'Weapon', offhand: 'Off hand', helmet: 'Head', body: 'Body', hands: 'Hands', boots: 'Feet', amulet: 'Amulet', ring: 'Ring' };
const SLOT_CHOOSE: Record<GearSlot, string> = { weapon: 'a weapon', offhand: 'a shield or dagger', helmet: 'headgear', body: 'body armor', hands: 'gloves', boots: 'footwear', amulet: 'an amulet', ring: 'a ring' };
const SLOT_EMPTY: Record<GearSlot, string> = {
  weapon: 'No weapons in the Bank. Smithing, Woodworking and Enchanting all make some.',
  offhand: 'No shields or daggers in the Bank. Carve a shield with Woodworking, or smith a dagger.',
  helmet: 'Nothing for your head in the Bank. Smithing, Leatherworking and Tailoring all make some.',
  body: 'No body armor in the Bank. Smithing, Leatherworking and Tailoring all make some.',
  hands: 'Nothing for your hands in the Bank. Smithing, Leatherworking and Tailoring all make some.',
  boots: 'Nothing for your feet in the Bank. Smithing, Leatherworking and Tailoring all make some.',
  amulet: 'No amulets in the Bank. Jewelcrafting makes them from ore and essence.',
  ring: 'No rings in the Bank. Jewelcrafting makes them from ore and a gem.',
};

/** The slot whose Bank items are listed under the slots (kept while the page is rebuilt). */
let pickingSlot: GearSlot | null = null;

const r1 = (n: number) => Math.round(n * 10) / 10;
const pctOf = (fraction: number) => `${Math.round(fraction * 1000) / 10}%`;

/** The gear slots plus combat totals. Change opens a list of that slot's items in the Bank. */
function equipmentSection(ctx: AppContext): { el: HTMLElement; render: () => void } {
  const { game } = ctx;
  const el = h('div', { class: 'equipment' });

  function picker(slot: GearSlot): HTMLElement {
    const s = game.state;
    const before = heroStats(s);
    const options = ownedKeys(s.inventory).filter((v) => v.def.gear && fitsSlot(v.def.gear, slot));
    const rows = options.map((v) => {
      const usable = game.meetsRequirement(v.key);
      const after = heroStats({ ...s, equipment: { ...s.equipment, [slot]: v.key } });
      const stats = gearStats(v.key);
      const gear = v.def.gear;
      const req = gear?.requires;
      const extras = stats ? armorExtras(stats) : [];
      const statText =
        slot === 'weapon'
          ? [
              `Hits for ${r1(after.damage)}${after.magicWeapon ? ' magic' : ''} every ${fmtSeconds(Math.round(after.intervalMs))}`,
              ...(stats?.spellBonus ? [`attack spells +${pctOf(stats.spellBonus)}`] : []),
              ...extras,
              ...(gear?.ranged ? ['ranged'] : []),
              ...(gear?.twoHanded ? ['two-handed'] : []),
            ].join(' · ')
          : stats?.damage
            ? `Adds a ${r1(after.offhandDamage)} damage strike to every attack`
            : [...(stats?.armor != null ? [`Armor ${stats.armor}`] : []), ...extras].join(' · ');
      return h(
        'button',
        {
          type: 'button',
          class: `pick-row q-border-${v.quality}${usable ? '' : ' locked'}`,
          'aria-label': `Equip ${v.name}`,
          onClick: () => {
            if (!equipWithToast(ctx, v.key, slot)) return;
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
          h('div', { class: 'diff-row' }, ...diffChips(before, after)),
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
    // A two-handed weapon holds the off hand, so there's nothing to choose there.
    const bothHands = twoHandedWeaponName(ctx);
    if (bothHands && pickingSlot === 'offhand') pickingSlot = null;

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
          h('div', { class: 'gear-empty' }, slot === 'offhand' && bothHands ? `Your ${bothHands} needs both hands` : 'Empty'),
          slot === 'offhand' && bothHands ? null : h('div', { class: 'gear-actions' }, changeBtn),
        );
      }
      return h(
        'div',
        { class: `gear-slot q-border-${view.quality}${picking ? ' picking' : ''}` },
        label,
        h('div', { class: 'gear-item' }, sprite(view.sprite, 40), h('span', { class: `q-text-${view.quality}` }, view.name)),
        ...gearLines(key, game, slot),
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
        `In combat: ${hero.maxHp} max HP · HP regen ${Math.round(hero.hpRegen * 5 * 100_000) / 1000}% every 5s${hero.campRegen ? ` (plus ${Math.round(hero.campRegen * 10_000) / 100}% a second at camp)` : ''} · ${hero.maxMana} max mana (+${Math.round(hero.manaRegen * 100) / 100}/s) · ${hero.weaponName} hits for ${r1(hero.damage)}${hero.weaponType ? ` ${DAMAGE_TYPES[hero.weaponType].name.toLowerCase()}` : ''} every ${fmtSeconds(Math.round(hero.intervalMs))}${hero.offhandDamage ? `, plus ${r1(hero.offhandDamage)} from your off hand` : ''} · armor ${r1(hero.armor)} (${pctOf(hero.damageReduction)} less physical damage) · magic resist ${r1(hero.magicResist)} (${pctOf(hero.magicReduction)} less magic damage)${hero.blockChance ? ` · ${pctOf(hero.blockChance)} block` : ''}${hero.dodge ? ` · ${pctOf(hero.dodge)} dodge` : ''} · ${pctOf(hero.critChance)} crit chance${heroExtras(hero).map((t) => ` · ${t}`).join('')}.`,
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
  const weapons = [...WEAPON_TYPES, ...WOODWORKING_WEAPON_TYPES].filter((w) => w.scaleAttrs.includes(id)).map((w) => w.name.toLowerCase());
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
  for (const skill of [...ACTION_SKILL_IDS, ...GROWING_SKILL_IDS, ...STUDY_SKILL_IDS]) {
    const trains = isGrowingSkill(skill) ? GROWING_TRAINS[skill] : isGatheringSkill(skill) ? GATHERING[skill].trains : isCraftingSkill(skill) ? CRAFTING[skill].trains : STUDY_TRAINS;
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
        setText(oddsText, `Coin chance per action: ${chance(luckyCoinChance(s))} (times the action's tier)`);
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
    xpBar.el.dataset.levelAttr = id;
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
      h('div', { class: 'attr-top' }, h('h2', null, sprite(`attr_${id}`, 24, 'attr-icon'), attr.name, h('span', { class: 'attr-short' }, attr.short)), levelText),
      xpBar.el,
      xpText,
      h('div', { class: 'attr-mastery' }, masteryText, masteryBar.el),
      h('p', { class: 'attr-line' }, h('strong', null, 'Trained by: '), trainedBy(id)),
      h('p', { class: 'attr-line muted' }, `In combat: ${attr.combat}`),
    );
  });

  const classes = classCard(ctx, () => {
    showConstellations();
    ctx.navigate('astrology');
  });
  const equipment = equipmentSection(ctx);
  const book = spellbookSection(ctx);
  const rebirth = rebirthSection(ctx);
  // The Rebirth tab appears once the Cinder Drake has fallen.
  const tabsShown = () => HERO_TABS.filter((t) => t.id !== 'rebirth' || rebirthUnlocked(game.state) || game.state.rebirth.life > 1);
  if (!tabsShown().some((t) => t.id === heroTab)) heroTab = 'equipment';
  const panels: Record<HeroTab, HTMLElement> = {
    equipment: h('div', { class: 'hero-panel' }, equipment.el),
    spellbook: h('div', { class: 'hero-panel' }, book.el),
    rebirth: h('div', { class: 'hero-panel' }, rebirth.el),
    attributes: h(
      'div',
      { class: 'hero-panel' },
      pageIntro(
        'attributes',
        'Attributes grow from everything your hero does, and power your hero in combat.',
        'They do not boost your skills. Attribute levels reset when you are reborn (except Luck), but attribute mastery never does: each mastery level gives +1% XP for that attribute.',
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
    classes.update();
    if (heroTab === 'attributes') for (const u of updaters) u();
    if (heroTab === 'spellbook') book.update();
    if (heroTab === 'rebirth') rebirth.update();
  }
  showTab();

  return {
    el: h(
      'section',
      { class: 'page' },
      h('h1', { class: 'page-title' }, 'Hero', game.state.rebirth.life > 1 ? h('span', { class: 'life-chip' }, `Life ${game.state.rebirth.life}`) : null),
      classes.el,
      tabs,
      panels.equipment,
      panels.spellbook,
      panels.attributes,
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

type HeroTab = 'equipment' | 'spellbook' | 'attributes' | 'rebirth';
const HERO_TABS: { id: HeroTab; label: string }[] = [
  { id: 'equipment', label: 'Equipment' },
  { id: 'spellbook', label: 'Spellbook' },
  { id: 'attributes', label: 'Attributes' },
  { id: 'rebirth', label: 'Rebirth' },
];
/** The open Hero tab (kept while the page is rebuilt). */
let heroTab: HeroTab = 'equipment';
