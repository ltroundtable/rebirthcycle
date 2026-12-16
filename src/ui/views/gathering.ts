import { sprite } from '../../art/sprites';
import { gatherBlockedReason } from '../../game/actions';
import { campBonus } from '../../game/buildings';
import { ATTRIBUTES } from '../../game/data/attributes';
import { areaForFind, gatherFindKey } from '../../game/data/exploration';
import { areaFindsNeeded, foundCount, isFound } from '../../game/finds';
import { GATHERING } from '../../game/data/gathering';
import { ITEMS } from '../../game/data/items';
import type { GatheringSkillId } from '../../game/data/skills';
import { offlineCapHours } from '../../game/upgrades';
import { MAX_MASTERY, masteryKey, masteryProgress, masterySpeedMultiplier } from '../../game/mastery';
import { bar, h, setText } from '../dom';
import { fmtSeconds } from '../format';
import type { AppContext, View } from '../types';
import { skillHeader } from './skillHeader';

function attributeName(id: string): string {
  return ATTRIBUTES.find((a) => a.id === id)?.name ?? id;
}

/** A gathering skill page (Woodcutting, Mining, Fishing): one card per tree/rock/spot. */
export function gatheringView(ctx: AppContext, skill: GatheringSkillId): View {
  const { game } = ctx;
  const def = GATHERING[skill];
  const header = skillHeader(game, skill);
  const level = game.level(skill);

  const cards = def.nodes.map((node) => {
    // A spot unlocks once it has been found enough times while exploring, and the skill level is high enough.
    const findKey = gatherFindKey(skill, node.id);
    const found = isFound(game.state, findKey);
    const area = areaForFind(findKey);
    const unlocked = found && level >= node.level;
    const key = masteryKey(skill, node.id);
    const item = ITEMS[node.itemId];
    const lockText = () => {
      const lines: string[] = [];
      if (!isFound(game.state, findKey)) {
        lines.push(area ? `Found ${foundCount(game.state, findKey)} / ${areaFindsNeeded(game.state, area)} exploring ${area.name}` : 'Found in a later area');
      }
      if (level < node.level) lines.push(`Requires level ${node.level}`);
      return lines.join(' · ');
    };
    const meta = unlocked
      ? h('div', { class: 'card-meta' })
      : h('div', { class: 'card-meta lock' }, lockText());
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
    const progress = bar('action');

    const card = h(
      'button',
      {
        type: 'button',
        class: `card${unlocked ? '' : ' locked'}`,
        'aria-label': unlocked ? node.name : `${node.name}, locked: ${lockText()}`,
        onClick: () => {
          if (!unlocked) {
            ctx.toast(gatherBlockedReason(game.state, skill, node) ?? `${node.name} is locked.`, 'warn');
            return;
          }
          const current = game.state.action;
          if (current?.skill === skill && current.target === node.id) {
            game.stopAction();
            return;
          }
          const error = game.startAction(skill, node.id);
          if (error) ctx.toast(error, 'warn');
        },
      },
      h('div', { class: 'card-art' }, sprite(node.sprite, 64)),
      h('div', { class: 'card-title' }, node.name),
      meta,
      h('div', { class: 'card-yield' }, sprite(item.sprite, 20), item.name),
      // A second item some actions give (Foraging's toxic plants).
      ...(node.bonuses ?? [])
        .filter((b) => ITEMS[b.itemId])
        .map((b) =>
          h('div', { class: 'card-yield bonus-yield' }, sprite(ITEMS[b.itemId].sprite, 20), b.chance >= 1 ? ITEMS[b.itemId].name : `${ITEMS[b.itemId].name} (1 in ${Math.round(1 / b.chance)})`),
        ),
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
        if (unlocked) setText(meta, `${fmtSeconds(node.durationMs * masterySpeedMultiplier(mastery.level))} · ${node.xp} XP`);
      }
      if (!unlocked) setText(meta, lockText());
      card.classList.toggle('active', activeFraction !== null);
      progress.set(activeFraction ?? 0);
    }

    return { node, card, update };
  });

  const storehouse = campBonus(game.state, 'storehouse');
  const hint = [
    'Find a spot enough times while exploring to unlock it here.',
    'Tap a card to start, and tap it again to stop.',
    `Keeps going while the game is closed (up to ${offlineCapHours(game.state)} hours).`,
    `Trains ${attributeName(def.trains.main)} and some ${attributeName(def.trains.minor)}.`,
    def.rareHint,
    storehouse ? `Your Storehouse gives a ${Math.round(storehouse * 100)}% chance of double materials.` : null,
  ]
    .filter(Boolean)
    .join(' ');

  const el = h(
    'section',
    { class: 'page' },
    h('button', { type: 'button', class: 'back-link phone-only', onClick: () => ctx.navigate('skills') }, '← All skills'),
    header.el,
    h('p', { class: 'hint' }, hint),
    h('div', { class: 'card-grid' }, ...cards.map((c) => c.card)),
  );

  function update() {
    header.update();
    const current = game.currentAction();
    for (const c of cards) {
      const active = current?.action.skill === skill && current.action.target === c.node.id;
      c.update(active ? current.action.progressMs / current.info.durationMs : null);
    }
  }
  update();

  return { el, update };
}
