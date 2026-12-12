import { sprite } from '../../art/sprites';
import { luckyCoinChance } from '../../game/actions';
import { attributeProgress, luck, MAX_ATTRIBUTE_LEVEL } from '../../game/attributes';
import { ATTRIBUTES, FUTURE_TRAINING, type TrainedAttributeId } from '../../game/data/attributes';
import { GATHERING } from '../../game/data/gathering';
import { LUCKY_COIN_ID } from '../../game/data/items';
import { SKILL_IDS, SKILLS } from '../../game/data/skills';
import {
  ATTRIBUTE_MASTERY_XP_BONUS_PER_LEVEL,
  LUCK_MASTERY_BONUS_PER_COIN,
  MAX_MASTERY,
  masteryProgress,
} from '../../game/mastery';
import { bar, h, setText } from '../dom';
import { fmt } from '../format';
import type { AppContext, View } from '../types';

function trainedBy(id: TrainedAttributeId): string {
  const sources: string[] = [];
  for (const skill of SKILL_IDS) {
    const trains = GATHERING[skill].trains;
    if (trains.main === id) sources.push(SKILLS[skill].name);
    else if (trains.minor === id) sources.push(`${SKILLS[skill].name} (a little)`);
  }
  return sources.length ? sources.join(', ') : 'Nothing yet';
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
        h('p', { class: 'attr-line muted' }, `In combat (Milestone 4): ${attr.combat}`),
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
      h('p', { class: 'attr-line muted' }, `Later: ${FUTURE_TRAINING[id]}`),
      h('p', { class: 'attr-line muted' }, `In combat (Milestone 4): ${attr.combat}`),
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
      h(
        'p',
        { class: 'hint' },
        'Attributes grow from everything your hero does. They power your hero in combat, which arrives in Milestone 4, and do not boost your skills. Attribute levels reset when you are reborn (except Luck), but attribute mastery never does: each mastery level gives +0.1% XP for that attribute.',
      ),
      h('div', { class: 'attr-grid' }, ...cards),
    ),
    update,
  };
}
