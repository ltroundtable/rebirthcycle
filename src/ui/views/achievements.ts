import { sprite } from '../../art/sprites';
import { achievementCoins, ACHIEVEMENTS } from '../../game/achievements';
import type { Game } from '../../game/game';
import { bar, h, setText } from '../dom';
import { fmt } from '../format';

/** The Hero page's Achievements tab: every goal with its progress and Lucky Coin reward. */
export function achievementsSection(game: Game): { el: HTMLElement; update: () => void } {
  const total = h('p', { class: 'ach-total' });
  const updaters: (() => void)[] = [];

  const cards = ACHIEVEMENTS.map((a) => {
    const progress = bar('xp');
    const count = h('span', { class: 'ach-count' });
    const card = h(
      'div',
      { class: 'ach-card' },
      h('div', { class: 'ach-art' }, sprite(a.icon, 32)),
      h(
        'div',
        { class: 'ach-main' },
        h('div', { class: 'ach-top' }, h('span', { class: 'ach-name' }, a.name), h('span', { class: 'ach-coins' }, sprite('lucky_coin', 16), `+${a.coins}`)),
        h('p', { class: 'ach-goal' }, a.goal),
        progress.el,
        count,
      ),
    );
    updaters.push(() => {
      const s = game.state;
      const done = s.achievements.includes(a.id);
      card.classList.toggle('done', done);
      const p = a.progress(s);
      progress.set(done ? 1 : p.have / p.need);
      setText(count, done ? 'Earned' : `${fmt(Math.min(p.have, p.need))} / ${fmt(p.need)}`);
    });
    return card;
  });

  const el = h(
    'div',
    { class: 'achievements' },
    h(
      'p',
      { class: 'hint' },
      'One-time goals. Each pays its Lucky Coins once per save, and achievements are kept through rebirth.',
    ),
    total,
    h('div', { class: 'ach-list' }, ...cards),
  );

  function update() {
    const s = game.state;
    setText(
      total,
      `Earned ${s.achievements.length} / ${ACHIEVEMENTS.length} · ${fmt(achievementCoins(s))} Lucky Coins from achievements`,
    );
    for (const u of updaters) u();
  }
  update();
  return { el, update };
}
