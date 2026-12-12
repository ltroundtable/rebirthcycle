import { sprite } from '../../art/sprites';
import { luckyCoinChance } from '../../game/actions';
import { attributeProgress, luck, MAX_ATTRIBUTE_LEVEL } from '../../game/attributes';
import { ATTRIBUTES, FUTURE_TRAINING, type TrainedAttributeId } from '../../game/data/attributes';
import { CRAFTING } from '../../game/data/crafting';
import { WEAPON_TYPES } from '../../game/data/equipment';
import { GATHERING } from '../../game/data/gathering';
import { LUCKY_COIN_ID, type GearSlot } from '../../game/data/items';
import { isGatheringSkill, SKILL_IDS, SKILLS } from '../../game/data/skills';
import { heroStats } from '../../game/combat';
import { itemView } from '../../game/itemInfo';
import { GEAR_SLOTS } from '../../game/state';
import { gearLines } from './bank';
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

/** The four gear slots plus totals. Tap Unequip to send an item back to the Bank. */
function equipmentSection(ctx: AppContext): HTMLElement {
  const { game } = ctx;
  const el = h('div', { class: 'equipment' });

  function render() {
    const eq = game.state.equipment;
    const hero = heroStats(game.state);
    const r1 = (n: number) => Math.round(n * 10) / 10;

    const slots = GEAR_SLOTS.map((slot) => {
      const key = eq[slot];
      const view = key ? itemView(key) : null;
      if (!key || !view) {
        return h(
          'div',
          { class: 'gear-slot empty' },
          h('div', { class: 'gear-slot-label' }, SLOT_NAMES[slot]),
          h('div', { class: 'gear-empty' }, 'Empty'),
          h('p', { class: 'stat-line muted' }, 'Smith one, then equip it from the Bank.'),
        );
      }
      return h(
        'div',
        { class: `gear-slot q-border-${view.quality}` },
        h('div', { class: 'gear-slot-label' }, SLOT_NAMES[slot]),
        h('div', { class: 'gear-item' }, sprite(view.sprite, 40), h('span', { class: `q-text-${view.quality}` }, view.name)),
        ...gearLines(key, game),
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
      );
    });

    el.replaceChildren(
      h('h2', { class: 'section-title' }, 'Equipment'),
      h(
        'p',
        { class: 'hint' },
        `In combat: ${hero.maxHp} max HP · ${hero.maxMana} max mana (+${Math.round(hero.manaRegen * 100) / 100}/s) · ${hero.weaponName} hits for ${r1(hero.damage)} every ${fmtSeconds(Math.round(hero.intervalMs))} · armor ${r1(hero.armor)} (${Math.round(hero.damageReduction * 1000) / 10}% less damage taken) · ${Math.round(hero.critChance * 1000) / 10}% crit chance.`,
      ),
      h('div', { class: 'gear-grid' }, ...slots),
    );
  }

  render();
  return el;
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
  for (const skill of SKILL_IDS) {
    const trains = isGatheringSkill(skill) ? GATHERING[skill].trains : CRAFTING[skill].trains;
    if (trains.main === id) sources.push(SKILLS[skill].name);
    else if (trains.minor === id) sources.push(`${SKILLS[skill].name} (a little)`);
  }
  const combat = combatTraining(id);
  if (combat) sources.push(combat);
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
      FUTURE_TRAINING[id] ? h('p', { class: 'attr-line muted' }, `Later: ${FUTURE_TRAINING[id]}`) : null,
      h('p', { class: 'attr-line muted' }, `In combat: ${attr.combat}`),
    );
  });

  function update() {
    for (const u of updaters) u();
  }
  update();

  return {
    el: h(
      'section',
      { class: 'page' },
      h('h1', { class: 'page-title' }, 'Hero'),
      equipmentSection(ctx),
      h('h2', { class: 'section-title' }, 'Attributes'),
      h(
        'p',
        { class: 'hint' },
        'Attributes grow from everything your hero does. They power your hero in the Fight tab and do not boost your skills. Attribute levels reset when you are reborn (except Luck), but attribute mastery never does: each mastery level gives +0.1% XP for that attribute.',
      ),
      h('div', { class: 'attr-grid' }, ...cards),
    ),
    update,
  };
}
