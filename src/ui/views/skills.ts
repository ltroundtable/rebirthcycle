import { sprite } from '../../art/sprites';
import { SKILL_IDS, SKILLS } from '../../game/data/skills';
import { levelProgress, MAX_LEVEL } from '../../game/xp';
import { bar, h, setText } from '../dom';
import type { AppContext, View } from '../types';

/** The Skills page: every skill with its level. Tap one to open it. */
export function skillsView(ctx: AppContext): View {
  const { game } = ctx;

  const rows = SKILL_IDS.map((id) => {
    const skill = SKILLS[id];
    const levelText = h('span', { class: 'skill-row-level' });
    const status = h('span', { class: 'skill-row-status' });
    const xpBar = bar('xp');
    const row = h(
      'button',
      { type: 'button', class: 'skill-row', onClick: () => ctx.navigate(id) },
      sprite(skill.icon, 36),
      h(
        'div',
        { class: 'skill-row-main' },
        h('div', { class: 'skill-row-top' }, h('span', { class: 'skill-row-name' }, skill.name), levelText),
        xpBar.el,
        status,
      ),
      h('span', { class: 'skill-row-arrow', 'aria-hidden': 'true' }, '›'),
    );

    function update() {
      const p = levelProgress(game.state.skills[id].xp);
      setText(levelText, `Level ${p.level} / ${MAX_LEVEL}`);
      xpBar.set(p.fraction);
      const current = game.currentAction();
      const active = current?.action.skill === id;
      row.classList.toggle('active', active);
      setText(status, active ? current.info.label : '');
    }
    return { row, update };
  });

  function update() {
    for (const r of rows) r.update();
  }
  update();

  return {
    el: h('section', { class: 'page' }, h('h1', { class: 'page-title' }, 'Skills'), h('div', { class: 'skill-list' }, ...rows.map((r) => r.row))),
    update,
  };
}
