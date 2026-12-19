import { BOW_OPENING_MS, OFFHAND_DAMAGE_SHARE } from '../../game/data/combat';
import { equipWithToast, twoHandedWeaponName } from './equip';
import { sprite } from '../../art/sprites';
import { foodHeal, heroStats, type HeroStats } from '../../game/combat';
import { alchemyDurationBonus, poisonHits, potionFights } from '../../game/potions';
import { brewEffectText } from './supplies';
import { ATTRIBUTES } from '../../game/data/attributes';
import { DAMAGE_TYPES } from '../../game/data/damage';
import { CATEGORY_NAMES, CATEGORY_ORDER, ITEM_ORDER, ITEMS, type GearSlot } from '../../game/data/items';
import type { Game } from '../../game/game';
import { foodHealBonus, gearStats, itemView, type ItemView, type GearStats } from '../../game/itemInfo';
import { QUALITIES } from '../../game/quality';
import { ENCHANT_BY_ID, ENCHANTMENTS, enchantName, enchantValue } from '../../game/data/enchantments';
import { h, type Child } from '../dom';
import { fmt, fmtDuration, fmtSeconds } from '../format';
import { confirmModal } from '../modal';
import type { AppContext, View } from '../types';
import { diffChips } from './gearDiff';
import { CANDLE_ID, SCALES_ID } from '../../game/data/thieving';
import { BIRDS_NEST_ID } from '../../game/data/growing';
import { FIRST_TOWN } from '../../game/data/towns';
import { canSell, saleNeedsCare, saleTotal, sellValue } from '../../game/town';

const pctText = (n: number) => `${Math.round(n * 10_000) / 100}%`;

/**
 * What rings and enchantments give the hero, as short texts for the combat lines: "5% extra attack"…
 * (HP regen has its own place there: every hero has some.)
 */
export function heroExtras(hero: HeroStats): string[] {
  const out: string[] = [];
  if (hero.accuracy) out.push(`+${pctText(hero.accuracy)} hit chance`);
  if (hero.extraAttack) out.push(`${pctText(hero.extraAttack)} extra attack`);
  if (hero.freeSpell) out.push(`${pctText(hero.freeSpell)} free spell`);
  if (hero.leech || hero.offhandLeech) out.push(`leeching ${pctText(hero.leech)}${hero.offhandLeech ? ` (off hand ${pctText(hero.offhandLeech)})` : ''}`);
  if (hero.protection) out.push(`−${pctText(hero.protection)} damage taken`);
  if (hero.lifesteal) out.push(`lifesteal ${pctText(hero.lifesteal)} +${pctText(hero.lifestealPerMissing)} per 10% HP missing`);
  if (hero.riposte) out.push(`${pctText(hero.riposte)} riposte`);
  if (hero.burn) out.push(`burns attackers ${pctText(hero.burn)} (at least ${hero.burnMin})`);
  return out;
}

/**
 * Everything gear adds besides damage and armor, as short texts: "Dodge 1%", "Magic resist 2",
 * "5% chance of an extra attack"…
 */
export function armorExtras(stats: GearStats): string[] {
  const out: string[] = [];
  if (stats.block) out.push(`Block ${pctText(stats.block)}`);
  if (stats.dodge) out.push(`Dodge ${pctText(stats.dodge)}`);
  if (stats.magicResist) out.push(`Magic resist ${stats.magicResist}`);
  if (stats.spellPower) out.push(`+${pctText(stats.spellPower)} spell damage`);
  if (stats.healPower) out.push(`+${pctText(stats.healPower)} healing`);
  if (stats.manaRegen) out.push(`+${pctText(stats.manaRegen)} mana refill`);
  // Rings, amulets and enchantments (v0.16.0).
  if (stats.hpBonus) out.push(`+${pctText(stats.hpBonus)} max HP`);
  if (stats.manaBonus) out.push(`+${pctText(stats.manaBonus)} max mana`);
  if (stats.extraAttack) out.push(`${pctText(stats.extraAttack)} chance of an extra attack`);
  if (stats.accuracy) out.push(`+${pctText(stats.accuracy)} hit chance`);
  if (stats.freeSpell) out.push(`${pctText(stats.freeSpell)} chance a spell is free`);
  if (stats.crit) out.push(`+${pctText(stats.crit)} crit chance`);
  if (stats.hpRegen) out.push(`+${pctText(stats.hpRegen * 5)} HP regen every 5s`);
  if (stats.leech) out.push(`Heals ${pctText(stats.leech)} of damage dealt`);
  if (stats.protection) out.push(`−${pctText(stats.protection)} damage taken`);
  if (stats.stealth) out.push(`−${pctText(stats.stealth)} chance of being caught stealing`);
  // Boss uniques (v0.23.0).
  if (stats.lifesteal) out.push(`Heals ${pctText(stats.lifesteal)} of weapon and spell damage dealt, +${pctText(stats.lifestealPerMissing ?? 0)} for every 10% of HP you're missing`);
  if (stats.riposte) out.push(`${pctText(stats.riposte)} of attacks are a riposte: 150% damage, and the enemy starts its attack over`);
  if (stats.burn) out.push(`Burns enemies that attack you up close for ${pctText(stats.burn)} of the damage you take (at least ${stats.burnMin ?? 0}), as fire`);
  return out;
}

/**
 * Stat lines for a piece of gear (and its requirement, if a game is given), shared with the Hero screen.
 * A dagger held in the off hand (`slot`) adds a strike instead of setting the attack.
 */
export function gearLines(key: string, game?: Game, slot?: GearSlot): Child[] {
  const view = itemView(key);
  const stats = gearStats(key);
  if (!view?.def.gear || !stats) return [];
  const lines: Child[] = [];
  const gear = view.def.gear;
  if (view.enchant) {
    const included = view.enchant.id === 'sharp' || view.enchant.id === 'insight' ? ' (included below)' : '';
    lines.push(h('p', { class: 'stat-line enchant-line' }, `${enchantName(view.enchant)}: ${ENCHANT_BY_ID[view.enchant.id].text(enchantValue(view.enchant))}${included}`));
  }
  const inOffhand = slot === 'offhand' && stats.damage !== null;
  if (inOffhand) lines.push(h('p', { class: 'stat-line' }, `Adds a ${Math.round(stats.damage! * OFFHAND_DAMAGE_SHARE * 10) / 10} damage strike to every attack`));
  else if (stats.damage !== null) lines.push(h('p', { class: 'stat-line' }, `Damage ${stats.damage}`));
  // Damage types (v0.22.0).
  if (gear.damageType === 'channel') lines.push(h('p', { class: 'stat-line' }, "Hits with the element of your attack spell (plain magic without one)"));
  else if (gear.damageType) lines.push(h('p', { class: 'stat-line' }, `${DAMAGE_TYPES[gear.damageType].name} damage`));
  if (stats.speedMs !== null && !inOffhand) lines.push(h('p', { class: 'stat-line' }, `Attacks every ${fmtSeconds(stats.speedMs)}`));
  if (stats.armor !== null) lines.push(h('p', { class: 'stat-line' }, `Armor ${stats.armor}`));
  // Leather and cloth extras (v0.14.0).
  for (const text of armorExtras({ ...stats, leech: null, protection: null })) lines.push(h('p', { class: 'stat-line' }, text));
  if (stats.spellBonus) lines.push(h('p', { class: 'stat-line' }, `Attack spells +${Math.round(stats.spellBonus * 1000) / 10}% damage`));
  if (stats.magic) lines.push(h('p', { class: 'stat-line muted' }, 'Magic damage: enemy magic resistance applies instead of armor'));
  if (gear.ranged) lines.push(h('p', { class: 'stat-line' }, `Ranged: enemies' first attack comes ${fmtSeconds(BOW_OPENING_MS)} later`));
  if (stats.hpRegen) lines.push(h('p', { class: 'stat-line muted' }, 'HP regen works everywhere: in fights, exploring and at camp'));
  if (stats.freeSpell) lines.push(h('p', { class: 'stat-line muted' }, 'A free spell costs no mana and has no cooldown'));
  if (gear.twoHanded) lines.push(h('p', { class: 'stat-line muted' }, 'Two-handed: nothing fits in the off hand'));
  if (stats.block) lines.push(h('p', { class: 'stat-line muted' }, 'A blocked physical hit does no damage'));
  if (gear.offhand && !inOffhand) lines.push(h('p', { class: 'stat-line muted' }, 'Fits the off hand too, for an extra strike at half damage'));
  if (view.def.gear.scales) {
    const both = (view.def.gear.scaleAttrs?.length ?? 1) > 1;
    lines.push(h('p', { class: 'stat-line muted' }, `Damage grows with ${view.def.gear.scales}, and its hits train ${both ? 'both' : 'it'}`));
  }
  const req = view.def.gear.requires;
  if (req && req.level > 1) {
    const name = ATTRIBUTES.find((a) => a.id === req.attribute)?.name ?? req.attribute;
    const met = game ? game.meetsRequirement(key) : true;
    lines.push(h('p', { class: `stat-line ${met ? 'muted' : 'unmet'}` }, `Requires ${name} ${req.level}`));
  }
  return lines;
}

/** Side by side: the selected gear and what's worn in that slot, plus how the hero's totals change. */
function comparePanel(game: Game, key: string): HTMLElement {
  const s = game.state;
  const view = itemView(key);
  const gear = view?.def.gear;
  if (!view || !gear) return h('div');
  const slot = gear.slot;
  const worn = s.equipment[slot];
  if (worn === key) return h('div', { class: 'compare-box' }, h('p', { class: 'muted' }, 'Same as worn: you\u2019re wearing one of these.'));
  const wornView = worn ? itemView(worn) : null;
  const a = worn ? gearStats(worn) : null;
  const b = gearStats(key);
  const dash = '\u2014';
  const req = (k: string | null) => {
    const r = k ? itemView(k)?.def.gear?.requires : undefined;
    if (!r || r.level <= 1) return dash;
    const name = ATTRIBUTES.find((x) => x.id === r.attribute)?.short ?? r.attribute;
    return `${name} ${r.level}`;
  };
  const rows: [string, string, string][] = [];
  if (b?.damage !== null || a?.damage) rows.push(['Damage', a?.damage != null ? String(a.damage) : dash, b?.damage != null ? String(b.damage) : dash]);
  if (b?.speedMs !== null || a?.speedMs) rows.push(['Attacks every', a?.speedMs != null ? fmtSeconds(a.speedMs) : dash, b?.speedMs != null ? fmtSeconds(b.speedMs) : dash]);
  if (b?.spellBonus || a?.spellBonus) {
    const pct = (n: number | null | undefined) => (n ? `+${Math.round(n * 1000) / 10}%` : dash);
    rows.push(['Attack spells', pct(a?.spellBonus), pct(b?.spellBonus)]);
  }
  if (b?.armor !== null || a?.armor) rows.push(['Armor', a?.armor != null ? String(a.armor) : dash, b?.armor != null ? String(b.armor) : dash]);
  // Leather and cloth extras (v0.14.0), shown when either side has one.
  const extraRow = (label: string, pick: (g: GearStats) => number | null, fmtN: (n: number) => string) => {
    const x = a ? pick(a) : null;
    const y = b ? pick(b) : null;
    if (x || y) rows.push([label, x ? fmtN(x) : dash, y ? fmtN(y) : dash]);
  };
  extraRow('Block', (g) => g.block, pctText);
  extraRow('Dodge', (g) => g.dodge, pctText);
  extraRow('Magic resist', (g) => g.magicResist, String);
  extraRow('Spell damage', (g) => g.spellPower, (n) => `+${pctText(n)}`);
  extraRow('Healing', (g) => g.healPower, (n) => `+${pctText(n)}`);
  const plus = (n: number) => `+${pctText(n)}`;
  extraRow('Mana refill', (g) => g.manaRegen, plus);
  extraRow('Max HP', (g) => g.hpBonus, plus);
  extraRow('Max mana', (g) => g.manaBonus, plus);
  extraRow('Extra attack', (g) => g.extraAttack, pctText);
  extraRow('Hit chance', (g) => g.accuracy, plus);
  extraRow('Free spell', (g) => g.freeSpell, pctText);
  extraRow('Crit chance', (g) => g.crit, plus);
  extraRow('HP every 5s', (g) => (g.hpRegen ? g.hpRegen * 5 : g.hpRegen), plus);
  extraRow('Leeching', (g) => g.leech, pctText);
  extraRow('Damage taken', (g) => g.protection, (n) => `−${pctText(n)}`);
  extraRow('Caught stealing', (g) => g.stealth, (n) => `−${pctText(n)}`);
  extraRow('Lifesteal', (g) => g.lifesteal, pctText);
  extraRow('Riposte', (g) => g.riposte, pctText);
  extraRow('Burn', (g) => g.burn, pctText);
  const hands = (k: string | null) => (k ? (itemView(k)?.def.gear?.twoHanded ? 'Two' : 'One') : dash);
  if (slot === 'weapon' && (hands(worn) === 'Two' || hands(key) === 'Two')) rows.push(['Hands', hands(worn), hands(key)]);
  if (req(worn) !== dash || req(key) !== dash) rows.push(['Requires', req(worn), req(key)]);
  const before = heroStats(s);
  const after = heroStats({ ...s, equipment: { ...s.equipment, [slot]: key } });
  return h(
    'div',
    { class: 'compare-box' },
    h(
      'table',
      { class: 'compare-table' },
      h(
        'thead',
        null,
        h('tr', null, h('th', null, ''), h('th', null, wornView ? `Worn: ${wornView.name}` : 'Nothing worn'), h('th', null, view.name)),
      ),
      h('tbody', null, ...rows.map(([label, x, y]) => h('tr', null, h('th', null, label), h('td', null, x), h('td', { class: x !== y ? 'changed' : '' }, y)))),
    ),
    h('div', { class: 'compare-chips' }, h('span', { class: 'muted' }, 'Your hero: '), ...diffChips(before, after)),
    slot === 'offhand' && twoHandedWeaponName({ game }) ? h('p', { class: 'stat-line unmet' }, `Your ${twoHandedWeaponName({ game })} needs both hands, so you can't hold this with it.`) : null,
    game.meetsRequirement(key) ? null : h('p', { class: 'stat-line unmet' }, 'Your hero doesn\u2019t meet this item\u2019s requirement yet.'),
  );
}

const ITEM_RANK = new Map(ITEM_ORDER.map((id, i) => [id, i]));
const ENCHANT_RANK = new Map(ENCHANTMENTS.map((e, i) => [e.id, i]));

/** Every inventory key you own, in display order (each quality and enchantment is its own stack). */
export function ownedKeys(inventory: Record<string, number>): ItemView[] {
  const rank = (v: ItemView) => [
    ITEM_RANK.get(v.def.id) ?? Infinity,
    QUALITIES.indexOf(v.quality),
    v.enchant ? 1 + (ENCHANT_RANK.get(v.enchant.id) ?? 0) : 0,
    v.enchant?.tier ?? 0,
  ];
  return Object.keys(inventory)
    .filter((key) => inventory[key] > 0)
    .map(itemView)
    .filter((v): v is ItemView => v !== null)
    .map((v) => ({ v, r: rank(v) }))
    .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.r[2] - b.r[2] || a.r[3] - b.r[3])
    .map(({ v }) => v);
}

/** The Bank: everything you own, grouped by category. Unlimited space. */
export function bankView(ctx: AppContext): View {
  const { game } = ctx;
  let selected: string | null = null;
  /** Where the selected item sits, so selling all of it moves on to the next one. */
  let selectedIndex = 0;
  /** The Compare panel stays open while you click through gear. */
  let comparing = false;
  const detail = h('div', { class: 'bank-detail-slot' });
  const sections = h('div', { class: 'bank-sections' });

  /** What an item sells for, with buttons once the first town is open. */
  function sellRow(v: ItemView): Child[] {
    const each = sellValue(v.key);
    if (each <= 0) return [];
    const s = game.state;
    if (!canSell(s)) return [h('p', { class: 'stat-line muted' }, `Sells for ${fmt(each)} gold once you reach ${FIRST_TOWN.name} (Exploration ${FIRST_TOWN.unlockLevel}).`)];
    const held = s.inventory[v.key] ?? 0;
    const sell = (qty: number) => {
      const go = () => {
        const result = game.sell(v.key, qty);
        if ('problem' in result) ctx.toast(result.problem, 'warn');
        else ctx.toast(`Sold ${qty > 1 ? `${fmt(qty)} ` : ''}${v.name} for ${fmt(result.gold)} gold.`, 'good', { key: 'sold', icon: sprite('gold', 24) });
        render();
      };
      if (saleNeedsCare(v.key)) confirmModal(`Sell ${qty > 1 ? `${fmt(qty)} ` : 'your '}${v.name}?`, `You get ${fmt(saleTotal(s, v.key, qty))} gold. You can't buy it back.`, 'Sell', go);
      else go();
    };
    const amounts = [...[1, 10, 100].filter((n) => n < held), held];
    const scales = (s.inventory[SCALES_ID] ?? 0) > 0 ? ' (+10% from your Weighted Scales)' : '';
    return [
      h('p', { class: 'stat-line sell-line' }, sprite('gold', 16), `Sells for ${fmt(each)} gold${held > 1 ? ' each' : ''}${scales}`),
      h(
        'div',
        { class: 'btn-row detail-actions sell-actions' },
        ...amounts.map((n) => h('button', { type: 'button', class: 'btn small', onClick: () => sell(n) }, `Sell ${n === held && held > 1 ? 'all' : fmt(n)} · ${fmt(saleTotal(s, v.key, n))}`)),
      ),
    ];
  }

  /** Bird's Nests (v0.25.0): open one, ten or all of them. */
  function nestRow(): Child[] {
    const held = game.state.inventory[BIRDS_NEST_ID] ?? 0;
    const open = (n: number) => {
      const got = game.openNests(n);
      if (!got) return;
      const parts = Object.entries(got).map(([id, qty]) => `${fmt(qty)} ${ITEMS[id]?.name ?? id}`);
      ctx.toast(`You open ${n === 1 ? 'the nest' : `${fmt(n)} nests`}: ${parts.join(', ')}.`, 'good', { icon: sprite('birds_nest', 24) });
      render();
    };
    const amounts = [...[1, 10].filter((n) => n < held), held];
    return [
      h('div', { class: 'btn-row detail-actions' }, ...amounts.map((n) => h('button', { type: 'button', class: n === 1 ? 'btn primary' : 'btn small', onClick: () => open(n) }, n === 1 ? 'Open it' : `Open ${n === held ? 'all' : fmt(n)}`))),
    ];
  }

  function candleRow(): Child[] {
    const left = game.state.buffs.shrineMs;
    return [
      left > 0 ? h('p', { class: 'stat-line' }, `You're blessed for another ${fmtDuration(left)}. Lighting this adds an hour.`) : null,
      h(
        'div',
        { class: 'btn-row detail-actions' },
        h(
          'button',
          {
            type: 'button',
            class: 'btn primary',
            onClick: () => {
              const error = game.lightCandle();
              ctx.toast(error ?? `You light the candle: +25% skill and attribute XP for ${fmtDuration(game.state.buffs.shrineMs)}.`, error ? 'warn' : 'good');
              render();
            },
          },
          'Light it',
        ),
      ),
    ];
  }

  function render() {
    const inv = game.state.inventory;
    const owned = ownedKeys(inv);
    sections.replaceChildren();
    detail.replaceChildren();
    if (owned.length === 0) {
      sections.append(h('p', { class: 'empty' }, 'Your bank is empty. Go gather something!'));
      return;
    }
    const at = owned.findIndex((v) => v.key === selected);
    selectedIndex = at >= 0 ? at : Math.min(selectedIndex, owned.length - 1);
    selected = owned[selectedIndex].key;

    for (const category of CATEGORY_ORDER) {
      const items = owned.filter((v) => v.def.category === category);
      if (items.length === 0) continue;
      const grid = h('div', { class: 'inv-grid' });
      for (const v of items) {
        grid.append(
          h(
            'button',
            {
              type: 'button',
              class: `inv-slot${v.key === selected ? ' selected' : ''}${category === 'special' ? ' special' : ''}${v.def.gear ? ` q-border-${v.quality}` : ''}${v.enchant ? ' enchanted' : ''}`,
              'aria-label': `${v.name}, ${fmt(inv[v.key])}`,
              title: v.name,
              onClick: () => {
                selected = v.key;
                render();
              },
            },
            sprite(v.sprite, 32),
            h('span', { class: 'inv-count' }, fmt(inv[v.key])),
          ),
        );
      }
      sections.append(h('h2', { class: 'bank-heading' }, CATEGORY_NAMES[category]), grid);
    }

    const v = itemView(selected);
    if (!v) return;
    const extra: Child[] = [];
    if (v.def.gear) {
      extra.push(...gearLines(v.key, game));
      extra.push(
        h(
          'div',
          { class: 'btn-row detail-actions' },
          h(
            'button',
            {
              type: 'button',
              class: 'btn primary',
              onClick: () => {
                equipWithToast(ctx, v.key);
                render();
              },
            },
            'Equip',
          ),
          // Daggers fit either hand (v0.15.0).
          v.def.gear.offhand
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'btn',
                  onClick: () => {
                    equipWithToast(ctx, v.key, 'offhand');
                    render();
                  },
                },
                'Equip in off hand',
              )
            : null,
          h(
            'button',
            {
              type: 'button',
              class: `btn${comparing ? ' active' : ''}`,
              'aria-pressed': String(comparing),
              onClick: () => {
                comparing = !comparing;
                render();
              },
            },
            comparing ? 'Hide compare' : 'Compare',
          ),
        ),
      );
      if (comparing) extra.push(comparePanel(game, v.key));
    } else if (v.def.potion || v.def.poison) {
      // Potions and poisons (Milestone 9).
      const lasts = v.def.potion ? `${potionFights(game.state, v.def.id)} fights` : `${poisonHits(game.state, v.def.id)} weapon hits`;
      extra.push(
        h(
          'p',
          { class: 'stat-line' },
          `${brewEffectText(v.def.id)}. Lasts ${lasts} (+${Math.round(alchemyDurationBonus(game.state, (v.def.potion ?? v.def.poison)!.recipeId) * 1000) / 10}% from Alchemy). Pick it next to Food on the Fight or Explore page.`,
        ),
      );
    } else if (v.def.food) {
      extra.push(
        h(
          'p',
          { class: 'stat-line' },
          `Heals ${Math.round(foodHeal(game.state, v.key) * 10) / 10} HP (${v.def.food.heals} base, +${Math.round(foodHealBonus(game.state, v.def) * 1000) / 10}% from Cooking). Choose it as food in the Fight tab.`,
        ),
      );
    }

    if (v.key === CANDLE_ID) extra.push(...candleRow());
    if (v.key === BIRDS_NEST_ID) extra.push(...nestRow());
    extra.push(...sellRow(v));

    detail.append(
      h(
        'div',
        { class: 'inv-detail' },
        sprite(v.sprite, 48),
        h(
          'div',
          null,
          h('h2', { class: v.def.gear ? `q-text-${v.quality}` : '' }, v.name),
          h('p', { class: 'inv-owned' }, `You have ${fmt(inv[v.key])}`),
          h('p', null, v.def.description),
          ...extra,
        ),
      ),
    );
  }

  render();

  return {
    el: h('section', { class: 'page' }, h('h1', { class: 'page-title' }, 'Bank'), detail, sections),
    update() {},
    onSummary(summary) {
      if (Object.keys(summary.items).length > 0 || Object.keys(summary.consumed).length > 0) render();
    },
  };
}
