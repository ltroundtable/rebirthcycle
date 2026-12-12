import { sprite } from '../../art/sprites';
import { attributeProgress, luck, MAX_ATTRIBUTE_LEVEL } from '../../game/attributes';
import { ATTRIBUTES, FUTURE_TRAINING, type TrainedAttributeId } from '../../game/data/attributes';
import { GATHERING } from '../../game/data/gathering';
import { LUCKY_COIN_ID } from '../../game/data/items';
import { SKILL_IDS, SKILLS } from '../../game/data/skills';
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

/** The Hero screen: the six attributes. */
export function heroView(ctx: AppContext): View {
  const { game } = ctx;
  const updaters: (() => void)[] = [];

  const cards = ATTRIBUTES.map((attr) => {
    const levelText = h('span', { class: 'attr-level' });
    if (attr.id === 'luck') {
      const coinsText = h('p', { class: 'attr-line' });
      updaters.push(() => {
        const coins = game.state.inventory[LUCKY_COIN_ID] ?? 0;
        setText(levelText, String(luck(game.state)));
        setText(coinsText, `1 + ${fmt(coins)} Lucky Coin${coins === 1 ? '' : 's'} held.`);
      });
      return h(
        'div',
        { class: 'attr-card luck' },
        h('div', { class: 'attr-top' }, h('h2', null, attr.name, h('span', { class: 'attr-short' }, attr.short)), levelText),
        h('div', { class: 'attr-coin' }, sprite('lucky_coin', 24), coinsText),
        h(
          'p',
          { class: 'attr-line' },
          'Never trained. It only rises when you find a Lucky Coin, about 1 in 5,000 actions. Spending coins in the rebirth shop lowers it.',
        ),
        h('p', { class: 'attr-line muted' }, `In combat (Milestone 4): ${attr.combat}`),
      );
    }

    const id = attr.id;
    const xpBar = bar('attribute');
    const xpText = h('span', { class: 'attr-xp' });
    updaters.push(() => {
      const p = attributeProgress(game.state.attributes[id].xp);
      setText(levelText, `${p.level} / ${MAX_ATTRIBUTE_LEVEL}`);
      xpBar.set(p.fraction);
      setText(xpText, p.level >= MAX_ATTRIBUTE_LEVEL ? 'Max level' : `${fmt(p.into)} / ${fmt(p.needed)} XP`);
    });
    return h(
      'div',
      { class: 'attr-card' },
      h('div', { class: 'attr-top' }, h('h2', null, attr.name, h('span', { class: 'attr-short' }, attr.short)), levelText),
      xpBar.el,
      xpText,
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
        'Attributes grow from everything your hero does. They power your hero in combat, which arrives in Milestone 4. They do not boost your skills. All of them reset when you are reborn, except Luck.',
      ),
      h('div', { class: 'attr-grid' }, ...cards),
    ),
    update,
  };
}
