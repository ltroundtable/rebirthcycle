import { sprite } from '../../art/sprites';
import { ITEMS } from '../../game/data/items';
import { TREES } from '../../game/data/woodcutting';
import { OFFLINE_CAP_HOURS } from '../../game/game';
import { MAX_MASTERY, masteryKey, masteryProgress, masterySpeedMultiplier } from '../../game/mastery';
import { bar, h, setText } from '../dom';
import { fmtSeconds } from '../format';
import type { AppContext, View } from '../types';
import { skillHeader } from './skillHeader';

export function woodcuttingView(ctx: AppContext): View {
  const { game } = ctx;
  const header = skillHeader(game, 'woodcutting');
  const level = game.level('woodcutting');

  const cards = TREES.map((tree) => {
    const unlocked = level >= tree.level;
    const key = masteryKey('woodcutting', tree.id);
    const log = ITEMS[tree.logId];
    const meta = unlocked
      ? h('div', { class: 'card-meta' })
      : h('div', { class: 'card-meta lock' }, `Requires level ${tree.level}`);
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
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
      meta,
      h('div', { class: 'card-yield' }, sprite(log.sprite, 20), log.name),
      h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
      progress.el,
    );

    let shownLevel = -1;
    function update(activeFraction: number | null) {
      const mastery = masteryProgress(game.state.mastery[key] ?? 0);
      masteryBar.set(mastery.fraction);
      if (mastery.level !== shownLevel) {
        shownLevel = mastery.level;
        setText(masteryText, `Mastery ${mastery.level} / ${MAX_MASTERY}`);
        card.title = `Mastery ${mastery.level}: ${Math.round((1 - masterySpeedMultiplier(mastery.level)) * 1000) / 10}% faster`;
        if (unlocked) {
          const time = fmtSeconds(tree.durationMs * masterySpeedMultiplier(mastery.level));
          setText(meta, `${time} · ${tree.xp} XP`);
        }
      }
      card.classList.toggle('active', activeFraction !== null);
      progress.set(activeFraction ?? 0);
    }

    return { tree, card, update };
  });

  const el = h(
    'section',
    { class: 'page' },
    header.el,
    h(
      'p',
      { class: 'hint' },
      `Tap a tree to start chopping, and tap it again to stop. Your hero keeps working while the game is closed (up to ${OFFLINE_CAP_HOURS} hours). Mastery is earned per tree, makes it faster, and is never lost.`,
    ),
    h('div', { class: 'card-grid' }, ...cards.map((c) => c.card)),
  );

  function update() {
    header.update();
    const current = game.currentAction();
    for (const c of cards) {
      const active = current?.action.skill === 'woodcutting' && current.action.target === c.tree.id;
      c.update(active ? current.action.progressMs / current.info.durationMs : null);
    }
  }
  update();

  return { el, update };
}
