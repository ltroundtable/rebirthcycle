import { sprite } from '../../art/sprites';
import { ITEMS } from '../../game/data/items';
import { TREES } from '../../game/data/woodcutting';
import { OFFLINE_CAP_HOURS } from '../../game/game';
import { bar, h } from '../dom';
import { fmtSeconds } from '../format';
import type { AppContext, View } from '../types';
import { skillHeader } from './skillHeader';

export function woodcuttingView(ctx: AppContext): View {
  const { game } = ctx;
  const header = skillHeader(game, 'woodcutting');
  const level = game.level('woodcutting');

  const cards = TREES.map((tree) => {
    const unlocked = level >= tree.level;
    const log = ITEMS[tree.logId];
    const progress = bar('action');
    const card = h(
      'button',
      {
        type: 'button',
        class: `card tree-card${unlocked ? '' : ' locked'}`,
        'aria-label': unlocked ? `Chop ${tree.name}` : `${tree.name}, requires level ${tree.level}`,
        onClick: () => {
          if (!unlocked) {
            ctx.toast(`Reach Woodcutting level ${tree.level} to chop ${tree.name}.`, 'warn');
            return;
          }
          const current = game.state.action;
          if (current?.skill === 'woodcutting' && current.target === tree.id) {
            game.stopAction();
            return;
          }
          const error = game.startAction('woodcutting', tree.id);
          if (error) ctx.toast(error, 'warn');
        },
      },
      h('div', { class: 'card-art' }, sprite(tree.sprite, 64)),
      h('div', { class: 'card-title' }, tree.name),
      unlocked
        ? h('div', { class: 'card-meta' }, `${fmtSeconds(tree.durationMs)} · ${tree.xp} XP`)
        : h('div', { class: 'card-meta lock' }, `Requires level ${tree.level}`),
      h('div', { class: 'card-yield' }, sprite(log.sprite, 20), log.name),
      progress.el,
    );
    return { tree, card, progress };
  });

  const el = h(
    'section',
    { class: 'page' },
    header.el,
    h(
      'p',
      { class: 'hint' },
      `Tap a tree to start chopping, and tap it again to stop. Your hero keeps working while the game is closed (up to ${OFFLINE_CAP_HOURS} hours).`,
    ),
    h('div', { class: 'card-grid' }, ...cards.map((c) => c.card)),
  );

  return {
    el,
    update() {
      header.update();
      const current = game.state.action;
      for (const { tree, card, progress } of cards) {
        const active = current?.skill === 'woodcutting' && current.target === tree.id;
        card.classList.toggle('active', active);
        progress.set(active ? current.progressMs / tree.durationMs : 0);
      }
    },
  };
}
