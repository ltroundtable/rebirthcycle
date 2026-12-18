import { sprite } from '../../art/sprites';
import { heroStats, spellDamage, spellHeal, spellMana, spellMasteryBonus, spellUnlocked } from '../../game/combat';
import { ATTRIBUTES } from '../../game/data/attributes';
import { DAMAGE_TYPES } from '../../game/data/damage';
import { ATTACK_SPELLS, spellMasteryKey, SUPPORT_SPELLS, type SpellDef } from '../../game/data/spells';
import { MAX_MASTERY, masteryProgress } from '../../game/mastery';
import { bar, h, setText } from '../dom';
import { pageIntro } from '../intro';
import { fmtSeconds } from '../format';
import type { AppContext } from '../types';

const r1 = (n: number) => Math.round(n * 10) / 10;
const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

function attributeName(id: string): string {
  return ATTRIBUTES.find((a) => a.id === id)?.name ?? id;
}

/** The Spellbook (on the Hero page): pick the attack and support spells. */
export function spellbookSection(ctx: AppContext): { el: HTMLElement; update: () => void } {
  const { game } = ctx;
  const refreshers: (() => void)[] = [];
  const updateAll = () => {
    for (const refresh of refreshers) refresh();
  };

  function makeCard(spell: SpellDef): HTMLElement {
    const slot = () => (spell.kind === 'attack' ? game.state.combatSettings.attackSpell : game.state.combatSettings.supportSpell);
    const req = h('div', { class: 'card-meta' });
    const effect = h('div', { class: 'card-meta spell-effect' });
    const timing = h('div', { class: 'card-meta' }, `${fmtSeconds(spell.castMs)} cast · ${fmtSeconds(spell.cooldownMs)} cooldown`);
    const slotText = h('div', { class: 'spell-slot-text' });
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
    const card = h(
      'button',
      {
        type: 'button',
        class: 'card spell-card',
        'aria-label': spell.name,
        onClick: () => {
          const error = game.setSpell(spell.kind, slot() === spell.id ? null : spell.id);
          if (error) ctx.toast(error, 'warn');
          updateAll();
        },
      },
      h('div', { class: 'card-art' }, sprite(spell.sprite, 48)),
      h('div', { class: 'card-title' }, spell.name),
      req,
      effect,
      timing,
      h('div', { class: 'card-meta spell-desc' }, spell.description),
      slotText,
      h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
    );

    refreshers.push(() => {
      const s = game.state;
      const hero = heroStats(s);
      const unlocked = spellUnlocked(s, spell);
      card.classList.toggle('locked', !unlocked);
      req.classList.toggle('lock', !unlocked);
      setText(req, unlocked ? `${Math.round(spellMana(hero, spell) * 100) / 100} mana` : `Needs ${attributeName(spell.requires.attribute)} ${spell.requires.level}`);
      setText(
        effect,
        spell.kind === 'attack'
          ? `${r1(spellDamage(s, hero, spell))} ${spell.element ? DAMAGE_TYPES[spell.element].name.toLowerCase() : 'magic'} damage`
          : `Heals ${r1(spellHeal(s, hero, spell))}${spell.overMs ? ` over ${fmtSeconds(spell.overMs)}` : ''}`,
      );
      const slotted = slot() === spell.id;
      card.classList.toggle('active', slotted);
      setText(slotText, slotted ? (unlocked ? 'In your spell slot' : 'In your slot, but locked') : '');
      const m = masteryProgress(s.mastery[spellMasteryKey(spell.id)] ?? 0);
      masteryBar.set(m.fraction);
      setText(masteryText, `Mastery ${m.level} / ${MAX_MASTERY} · +${pct(spellMasteryBonus(s, spell.id))} power`);
    });
    return card;
  }

  const el = h(
    'div',
    { class: 'spellbook' },
    pageIntro(
      'spellbook',
      'Tap a spell to put it in its slot, and tap it again to take it out.',
      'Spells share your action bar with your weapon. Each time the bar is free, your hero casts the support spell if HP is below "Heal below" (set on the Fight page), otherwise the attack spell if it is ready, otherwise attacks with the weapon. A spell can\'t be cast again until its cooldown is over, and attack spells always keep enough mana for one support spell. Attack spells roll to hit like a weapon, and enemy magic resistance (not armor) reduces their damage. Each spell has its own mastery: +0.1% power per level.',
    ),
    h('h2', { class: 'spellbook-heading' }, 'Attack spells', h('span', { class: 'spellbook-attr' }, 'Intelligence')),
    h('div', { class: 'card-grid spell-grid' }, ...ATTACK_SPELLS.map(makeCard)),
    h('h2', { class: 'spellbook-heading' }, 'Support spells', h('span', { class: 'spellbook-attr' }, 'Wisdom')),
    h('div', { class: 'card-grid spell-grid' }, ...SUPPORT_SPELLS.map(makeCard)),
  );
  updateAll();
  return { el, update: updateAll };
}
