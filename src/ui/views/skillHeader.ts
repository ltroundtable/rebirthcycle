import { sprite } from '../../art/sprites';
import type { Game } from '../../game/game';
import { SHRINE_XP_BONUS } from '../../game/data/exploration';
import { SKILLS, type SkillId } from '../../game/data/skills';
import { levelProgress, MAX_LEVEL } from '../../game/xp';
import { bar, h, setText } from '../dom';
import { fmt, fmtDuration } from '../format';

/** The banner at the top of a skill page: icon, level and XP bar. */
export function skillHeader(game: Game, skill: SkillId) {
  const def = SKILLS[skill];
  const levelText = h('span', { class: 'skill-level' });
  const xpText = h('span', { class: 'skill-xp' });
  const xpBar = bar('xp');
  xpBar.el.dataset.levelSkill = skill; // glows on a level-up (v0.12.0)

  const el = h(
    'header',
    { class: 'skill-header' },
    sprite(def.icon, 40),
    h(
      'div',
      { class: 'skill-header-main' },
      h('div', { class: 'skill-header-top' }, h('h1', null, def.name), levelText),
      xpBar.el,
      xpText,
    ),
  );

  function update() {
    // A shrine's or candle's bonus while it lasts. (The Explore page has its own line for it.)
    const left = game.state.buffs.shrineMs;
    const blessing = left > 0 && skill !== 'exploration' ? ` · blessed: +${Math.round(SHRINE_XP_BONUS * 100)}% XP for ${fmtDuration(left)}` : '';
    const xp = game.state.skills[skill].xp;
    const p = levelProgress(xp);
    setText(levelText, `Level ${p.level} / ${MAX_LEVEL}`);
    setText(
      xpText,
      (p.level >= MAX_LEVEL ? `${fmt(xp)} XP · Max level` : `${fmt(p.into)} / ${fmt(p.needed)} XP to level ${p.level + 1}`) + blessing,
    );
    xpBar.set(p.fraction);
  }

  update();
  return { el, update };
}
