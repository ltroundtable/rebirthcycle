// Damage types on the pages (v0.22.0): small colored chips, and how the hero's gear matches an enemy.

import { slottedSpell, type HeroStats } from '../../game/combat';
import type { EnemyDef } from '../../game/data/combat';
import { DAMAGE_TYPES, typeMultiplier, type DamageType } from '../../game/data/damage';
import type { GameState } from '../../game/state';
import { h } from '../dom';

/** One type as a small colored chip. */
export function typeChip(type: DamageType): HTMLElement {
  return h('span', { class: `dmg-chip dmg-${type}` }, DAMAGE_TYPES[type].name);
}

/** "Weak to [Slashing] · Resists [Water]" for an enemy card or row. */
export function weaknessLine(enemy: EnemyDef, className = 'card-meta'): HTMLElement {
  return h(
    'div',
    { class: `${className} dmg-line` },
    enemy.weak.length ? h('span', { class: 'dmg-label' }, 'Weak to', ...enemy.weak.map(typeChip)) : null,
    enemy.resists.length ? h('span', { class: 'dmg-label' }, 'Resists', ...enemy.resists.map(typeChip)) : null,
  );
}

const typeName = (type: DamageType | null) => (type ? DAMAGE_TYPES[type].name.toLowerCase() : 'plain magic');

/** How one of the hero's attacks fares against an enemy, e.g. "Iron Sword (slashing): weak to it, +25%". */
function oneMatch(name: string, type: DamageType | null, enemy: EnemyDef | null): string {
  if (!enemy) return `${name}: ${typeName(type)}`;
  const m = typeMultiplier(enemy, type);
  return `${name} (${typeName(type)})${m > 1 ? ': weak to it, +25%' : m < 1 ? ': resists it, −25%' : ''}`;
}

/** The hero's weapon, off-hand dagger and attack spell against an enemy (or just their types without one). */
export function matchupText(state: GameState, hero: HeroStats, enemy: EnemyDef | null): string {
  const parts = [oneMatch(hero.weaponName, hero.weaponType, enemy)];
  if (hero.offhandDamage > 0) parts.push(oneMatch('off-hand dagger', hero.offhandType, enemy));
  const spell = slottedSpell(state, 'attack');
  if (spell) parts.push(oneMatch(spell.name, spell.element ?? null, enemy));
  return `${enemy ? `Against ${enemy.name}: ` : 'Damage types: '}${parts.join(' · ')}`;
}
