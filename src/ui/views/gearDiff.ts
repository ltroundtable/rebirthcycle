import type { HeroStats } from '../../game/combat';
import { DAMAGE_TYPES } from '../../game/data/damage';
import { h } from '../dom';

const r1 = (n: number) => Math.round(n * 10) / 10;
const pctOf = (fraction: number) => `${Math.round(fraction * 1000) / 10}%`;

/**
 * How an item would change the hero's combat stats, as short good/bad chips. Every stat is compared
 * whichever slot changes: a two-handed weapon also takes away what the off hand gave.
 */
export function diffChips(before: HeroStats, after: HeroStats): HTMLElement[] {
  const chips: HTMLElement[] = [];
  const chip = (text: string, good: boolean) => chips.push(h('span', { class: `diff-chip ${good ? 'up' : 'down'}` }, text));
  const sign = (n: number) => (n > 0 ? '+' : '−');
  const amount = (from: number, to: number, label: string) => {
    const d = r1(to - from);
    if (d !== 0) chip(`${sign(d)}${Math.abs(d)} ${label}`, d > 0);
  };
  const share = (d: number, label: string) => {
    if (Math.abs(d) >= 0.0005) chip(`${sign(d)}${pctOf(Math.abs(d))} ${label}`, d > 0);
  };

  amount(before.maxHp, after.maxHp, 'max HP');
  amount(before.maxMana, after.maxMana, 'max mana');
  amount(before.damage, after.damage, 'damage');
  const speed = Math.round(after.intervalMs - before.intervalMs) / 1000;
  if (Math.abs(speed) >= 0.05) chip(`${r1(Math.abs(speed))}s ${speed < 0 ? 'faster' : 'slower'}`, speed < 0);
  amount(before.offhandDamage, after.offhandDamage, 'off-hand damage');
  // Damage types (v0.22.0).
  if (after.weaponType !== before.weaponType) chips.push(h('span', { class: 'diff-chip' }, after.weaponType ? `${DAMAGE_TYPES[after.weaponType].name} damage` : 'Plain magic damage'));
  if (after.ranged !== before.ranged) chip(after.ranged ? 'Ranged' : 'Not ranged', after.ranged);
  if (after.magicWeapon !== before.magicWeapon) {
    chips.push(h('span', { class: 'diff-chip' }, after.magicWeapon ? 'Magic damage' : 'Physical damage'));
  }
  amount(before.armor, after.armor, 'armor');
  share(after.blockChance - before.blockChance, 'block');
  share(after.dodge - before.dodge, 'dodge');
  amount(before.magicResist, after.magicResist, 'magic resist');
  share(after.spellPower / before.spellPower - 1, 'spell damage');
  share(after.healPower / before.healPower - 1, 'healing');
  share(after.manaRegen / before.manaRegen - 1, 'mana refill');
  // Rings and enchantments (v0.16.0).
  share(after.accuracy - before.accuracy, 'hit chance');
  share(after.critChance - before.critChance, 'crit chance');
  share(after.extraAttack - before.extraAttack, 'extra attack');
  share(after.freeSpell - before.freeSpell, 'free spell');
  share((after.hpRegen - before.hpRegen) * 5, 'HP every 5s');
  share(after.leech + after.offhandLeech - before.leech - before.offhandLeech, 'leeching');
  share(after.protection - before.protection, 'protection');
  share(after.stealth - before.stealth, 'stealth');
  share(after.lifesteal - before.lifesteal, 'lifesteal');
  share(after.riposte - before.riposte, 'riposte');
  share(after.burn - before.burn, 'burn');
  if (!chips.length) chips.push(h('span', { class: 'diff-chip' }, 'Same as now'));
  return chips;
}
