import { sprite } from '../art/sprites';
import { ACHIEVEMENT_BY_ID } from '../game/achievements';
import { describeMasteryKey } from '../game/actions';
import { ATTRIBUTES } from '../game/data/attributes';
import { ENEMIES } from '../game/data/combat';
import { BUILDING_BY_ID, buildingSprite } from '../game/data/construction';
import { SPELL_BY_ID } from '../game/data/spells';
import { GATHERING } from '../game/data/gathering';
import { CROP_BY_ID, RAISED_BY_ID } from '../game/data/growing';
import { ITEMS, LUCKY_COIN_ID } from '../game/data/items';
import { SKILLS, type SkillId } from '../game/data/skills';
import { GOLD_ID } from '../game/data/thieving';
import type { OfflineReport } from '../game/game';
import { itemView } from '../game/itemInfo';
import { h, type Child } from './dom';
import { fmt, fmtDuration, lowerFirst } from './format';
import { openModal } from './modal';
import { ranOutText } from './views/growing';

const GOODS_WORD: Record<string, string> = { meadow_hen: 'eggs', marsh_goat: 'milk', ember_ox: 'wool' };

export function showOfflineReport(report: OfflineReport, currentLuck: number): void {
  const s = report.summary;
  const gains: Child[] = [];
  const times = (n: number) => `${fmt(n)} time${n === 1 ? '' : 's'}`;

  if (s.luckyCoins > 0) {
    gains.push(
      h(
        'li',
        { class: 'coin-line' },
        sprite('lucky_coin', 24),
        `${s.luckyCoins === 1 ? 'A Lucky Coin' : `${s.luckyCoins} Lucky Coins`}! Luck is now ${currentLuck}.`,
      ),
    );
  }
  for (const id of s.achievements) {
    const a = ACHIEVEMENT_BY_ID[id];
    if (a) gains.push(h('li', { class: 'coin-line' }, sprite(a.icon, 24), `Achievement: ${a.name} (+${a.coins} Lucky Coin${a.coins === 1 ? '' : 's'})`));
  }
  if (s.graves > 0) {
    gains.push(h('li', { class: 'level-line' }, sprite('event_grave', 24), 'Found your past life\u2019s grave'));
  }
  for (const { id, level } of s.built) {
    gains.push(h('li', { class: 'level-line' }, sprite(buildingSprite(id, level), 24), `Built: ${BUILDING_BY_ID[id].name}, level ${level}`));
  }
  if (s.encounters > 0) {
    const events = [
      s.caches ? `${fmt(s.caches)} treasure cache${s.caches === 1 ? '' : 's'}` : '',
      s.trapsDodged + s.trapsHit ? `${fmt(s.trapsDodged + s.trapsHit)} trap${s.trapsDodged + s.trapsHit === 1 ? '' : 's'} (${fmt(s.trapsDodged)} dodged)` : '',
      s.shrines ? `${fmt(s.shrines)} shrine${s.shrines === 1 ? '' : 's'}` : '',
    ].filter(Boolean);
    gains.push(
      h('li', null, sprite('icon_map', 24), `Explored: ${fmt(s.encounters)} encounters${events.length ? ` · ${events.join(', ')}` : ''}`),
    );
  }
  for (const key of s.unlocks) {
    const name = describeMasteryKey(key);
    if (name) gains.push(h('li', { class: 'level-line' }, sprite(name.sprite, 24), `Unlocked for idle play: ${name.name}`));
  }
  for (const [key, n] of Object.entries(s.finds)) {
    const name = describeMasteryKey(key);
    if (name) gains.push(h('li', null, sprite(name.sprite, 24), `Found ${name.name} ×${fmt(n)}`));
  }
  for (const [id, n] of Object.entries(s.kills)) {
    const enemy = ENEMIES[id];
    if (!enemy) continue;
    gains.push(h('li', { class: 'level-line' }, sprite(enemy.sprite, 24), `Defeated ${fmt(n)} × ${enemy.name}`));
  }
  for (const [id, n] of Object.entries(s.spellCasts)) {
    const spell = SPELL_BY_ID[id];
    if (!spell) continue;
    gains.push(h('li', null, sprite(spell.sprite, 24), `Cast ${spell.name} ${fmt(n)} time${n === 1 ? '' : 's'}`));
  }
  if (s.healed >= 1) {
    gains.push(h('li', null, sprite('spell_mend', 24), h('span', { class: 'plus' }, `+${fmt(Math.round(s.healed))}`), 'HP healed by spells'));
  }
  if (s.items[GOLD_ID]) gains.push(h('li', { class: 'coin-line' }, sprite('gold', 24), h('span', { class: 'plus' }, `+${fmt(s.items[GOLD_ID])}`), 'Gold'));
  for (const bossId of s.hideouts) {
    const den = GATHERING.thieving.nodes.find((n) => n.mark?.bossId === bossId);
    if (den) gains.push(h('li', { class: 'level-line' }, sprite(den.sprite, 24), `${den.name} is open to thieves`));
  }
  if (s.steals + s.caught > 0) gains.push(h('li', null, sprite('icon_thieving', 24), `Stole ${times(s.steals)}, caught ${times(s.caught)}${s.hurt >= 1 ? ` (−${fmt(Math.round(s.hurt))} HP)` : ''}`));
  for (const [key, qty] of Object.entries(s.items)) {
    const item = itemView(key);
    if (!item || key === LUCKY_COIN_ID || key === GOLD_ID) continue;
    gains.push(
      h(
        'li',
        null,
        sprite(item.sprite, 24),
        h('span', { class: 'plus' }, `+${fmt(qty)}`),
        h('span', { class: item.def.gear ? `q-text-${item.quality}` : '' }, item.name),
      ),
    );
  }
  for (const [id, n] of Object.entries(s.growing.harvests)) {
    const crop = CROP_BY_ID[id];
    if (crop) gains.push(h('li', null, sprite(crop.sprite, 24), `Harvested ${crop.name} ${times(n)}`));
  }
  for (const [id, n] of Object.entries(s.growing.meals)) {
    const animal = RAISED_BY_ID[id];
    if (animal) gains.push(h('li', null, sprite(animal.sprite, 24), `Your ${animal.plural} ate, and gave meat and ${GOODS_WORD[id] ?? 'goods'}, ${times(n)}`));
  }
  for (const itemId of s.growing.ranOut) {
    gains.push(h('li', { class: 'used-line' }, sprite(ITEMS[itemId].sprite, 24), ranOutText(itemId)));
  }
  if (s.camp.doubled) gains.push(h('li', null, sprite('camp_storehouse_1', 24), `Storehouse doubled the materials ${times(s.camp.doubled)}`));
  if (s.camp.portions) gains.push(h('li', null, sprite('camp_cookfire_1', 24), `Cookfire gave an extra portion ${times(s.camp.portions)}`));
  if (s.sky.extra) gains.push(h('li', null, sprite('icon_astrology', 24), `Your planets gave something extra ${times(s.sky.extra)}`));
  if (s.sky.saved) gains.push(h('li', null, sprite('icon_astrology', 24), `Your planets saved the materials ${times(s.sky.saved)}`));
  if (s.camp.saved) gains.push(h('li', null, sprite('camp_workbench_1', 24), `Workbench used no materials ${times(s.camp.saved)}`));
  if (s.masteryDoubled) gains.push(h('li', null, sprite('icon_trophy', 24), `Mastery doubled a haul ${times(s.masteryDoubled)}`));
  if (s.masteryKept) gains.push(h('li', null, sprite('icon_trophy', 24), `Mastery kept the materials ${times(s.masteryKept)}`));
  // v0.25.0: crops' mastery gives seeds back, and skill potions get drunk.
  if (s.growing.seedsBack) gains.push(h('li', null, sprite('seed_turnip', 24), `Mastery gave a seed back ${times(s.growing.seedsBack)}`));
  if (s.skillPotions) gains.push(h('li', null, sprite('vial_angler', 24), `Drank ${s.skillPotions === 1 ? 'a skill potion' : `${s.skillPotions} skill potions`}`));
  for (const [key, qty] of Object.entries(s.consumed)) {
    const item = itemView(key);
    if (!item) continue;
    gains.push(h('li', { class: 'used-line' }, sprite(item.sprite, 24), h('span', { class: 'minus' }, `−${fmt(qty)}`), `${item.name} used`));
  }
  for (const [skill, amount] of Object.entries(s.xp) as [SkillId, number][]) {
    const def = SKILLS[skill];
    gains.push(h('li', null, sprite(def.icon, 24), h('span', { class: 'plus' }, `+${fmt(amount)}`), `${def.name} XP`));
  }
  for (const up of s.levelUps) {
    const def = SKILLS[up.skill];
    gains.push(h('li', { class: 'level-line' }, sprite(def.icon, 24), `${def.name} level ${up.from} → ${up.to}`));
  }
  for (const up of s.masteryUps) {
    const target = describeMasteryKey(up.key);
    if (!target) continue;
    gains.push(h('li', { class: 'mastery-line' }, sprite(target.sprite, 24), up.key.startsWith('class:') ? `${target.name} level ${up.from} → ${up.to}` : `${target.name} mastery ${up.from} → ${up.to}`));
  }
  for (const up of s.attributeUps) {
    const attr = ATTRIBUTES.find((a) => a.id === up.attribute);
    if (!attr) continue;
    gains.push(h('li', { class: 'attribute-line' }, sprite('icon_helmet', 24), `${attr.name} ${up.from} → ${up.to}`));
  }
  for (const up of s.attributeMasteryUps) {
    const attr = ATTRIBUTES.find((a) => a.id === up.attribute);
    if (!attr) continue;
    gains.push(h('li', { class: 'mastery-line' }, sprite('icon_helmet', 24), `${attr.name} mastery ${up.from} → ${up.to}`));
  }

  openModal(
    'While you were away',
    [
      h('p', null, `You were away for ${fmtDuration(report.awayMs)}. ${report.label && s.actions > 0 ? `Your hero kept ${lowerFirst(report.label)}.` : 'Your camp kept growing.'}`),
      report.capped
        ? h('p', { class: 'muted' }, `Offline progress is capped at ${report.capHours} hours, so only those hours counted.`)
        : null,
      h('ul', { class: 'gain-list' }, ...gains),
      s.stopped ? h('p', { class: 'muted' }, s.stopped) : null,
    ],
    [{ label: 'Nice!', kind: 'primary' }],
  );
}
