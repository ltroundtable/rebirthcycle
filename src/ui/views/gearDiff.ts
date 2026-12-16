import type { HeroStats } from '../../game/combat';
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

  amount(before.damage, after.damage, 'damage');
  const speed = Math.round(after.intervalMs - before.intervalMs) / 1000;
  if (Math.abs(speed) >= 0.05) chip(`${r1(Math.abs(speed))}s ${speed < 0 ? 'faster' : 'slower'}`, speed < 0);
  amount(before.offhandDamage, after.offhandDamage, 'off-hand damage');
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
  if (!chips.length) chips.push(h('span', { class: 'diff-chip' }, 'Same as now'));
  return chips;
}
