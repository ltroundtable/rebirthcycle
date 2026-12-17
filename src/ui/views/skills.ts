import { sprite } from '../../art/sprites';
import { CAMP_SKILL_IDS, CRAFTING_SKILL_IDS, GATHERING_SKILL_IDS, isGrowingSkill, SKILLS, STUDY_SKILL_IDS, type SkillId } from '../../game/data/skills';
import { growingStatus } from '../../game/growing';
import { levelProgress, MAX_LEVEL } from '../../game/xp';
import { bar, h, setText } from '../dom';
import type { AppContext, View } from '../types';
import { growingLine } from './growing';

/** The Skills page: every skill with its level, grouped. Tap one to open it. */
export function skillsView(ctx: AppContext): View {
  const { game } = ctx;

  function makeRow(id: SkillId) {
    const skill = SKILLS[id];
    const levelText = h('span', { class: 'skill-row-level' });
    const status = h('span', { class: 'skill-row-status' });
    const xpBar = bar('xp');
    xpBar.el.dataset.levelSkill = id;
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
      if (id === 'exploration') {
        // Exploring isn't a skill action: it has its own page.
        const label = game.state.explore ? game.activityLabel() : null;
        row.classList.toggle('active', !!label);
        setText(status, label ?? '');
        return;
      }
      if (isGrowingSkill(id)) {
        // These run in the background, whatever the hero is doing.
        const grow = growingStatus(game.state, id);
        row.classList.toggle('active', grow.growing > 0);
        setText(status, growingLine(id, grow));
        return;
      }
      const current = game.currentAction();
      const active = current?.action.skill === id;
      row.classList.toggle('active', active);
      setText(status, active ? current.info.label : '');
    }
    return { row, update };
  }

  const gathering = GATHERING_SKILL_IDS.map(makeRow);
  const crafting = CRAFTING_SKILL_IDS.filter((id) => !CAMP_SKILL_IDS.includes(id)).map(makeRow);
  const camp = CAMP_SKILL_IDS.map(makeRow);
  const study = STUDY_SKILL_IDS.map(makeRow);
  const exploring = makeRow('exploration');
  const rows = [...gathering, ...crafting, ...camp, ...study, exploring];

  function update() {
    for (const r of rows) r.update();
  }
  update();

  return {
    el: h(
      'section',
      { class: 'page' },
      h('h1', { class: 'page-title' }, 'Skills'),
      h('h2', { class: 'section-title' }, 'Gathering'),
      h('div', { class: 'skill-list' }, ...gathering.map((r) => r.row)),
      h('h2', { class: 'section-title' }, 'Crafting'),
      h('div', { class: 'skill-list' }, ...crafting.map((r) => r.row)),
      h('h2', { class: 'section-title' }, 'Camp'),
      h('div', { class: 'skill-list' }, ...camp.map((r) => r.row)),
      h('h2', { class: 'section-title' }, 'Study'),
      h('div', { class: 'skill-list' }, ...study.map((r) => r.row)),
      h('h2', { class: 'section-title' }, 'Adventure'),
      h('div', { class: 'skill-list' }, exploring.row),
    ),
    update,
  };
}
