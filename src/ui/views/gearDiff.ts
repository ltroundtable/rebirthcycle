import type { HeroStats } from '../../game/combat';
import type { GearSlot } from '../../game/data/items';
import { h } from '../dom';

const r1 = (n: number) => Math.round(n * 10) / 10;
const pctOf = (fraction: number) => `${Math.round(fraction * 1000) / 10}%`;

/** How an item would change the hero's combat stats, as short good/bad chips. */
export function diffChips(before: HeroStats, after: HeroStats, slot: GearSlot): HTMLElement[] {
  const chips: HTMLElement[] = [];
  const chip = (text: string, good: boolean) => chips.push(h('span', { class: `diff-chip ${good ? 'up' : 'down'}` }, text));
  if (slot === 'weapon') {
    const dmg = r1(after.damage - before.damage);
    if (dmg !== 0) chip(`${dmg > 0 ? '+' : '−'}${Math.abs(dmg)} damage`, dmg > 0);
    const speed = Math.round(after.intervalMs - before.intervalMs) / 1000;
    if (Math.abs(speed) >= 0.05) chip(`${r1(Math.abs(speed))}s ${speed < 0 ? 'faster' : 'slower'}`, speed < 0);
    const spells = after.spellPower / before.spellPower - 1;
    if (Math.abs(spells) >= 0.001) chip(`${spells > 0 ? '+' : '−'}${pctOf(Math.abs(spells))} spell damage`, spells > 0);
    if (after.magicWeapon !== before.magicWeapon) {
      chips.push(h('span', { class: 'diff-chip' }, after.magicWeapon ? 'Magic damage' : 'Physical damage'));
    }
  } else {
    const armor = r1(after.armor - before.armor);
    if (armor !== 0) chip(`${armor > 0 ? '+' : '−'}${Math.abs(armor)} armor`, armor > 0);
  }
  if (!chips.length) chips.push(h('span', { class: 'diff-chip' }, 'Same as now'));
  return chips;
}
