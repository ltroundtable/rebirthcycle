// Spells. One attack spell slot and one support spell slot, available from the start.
// Attack spells unlock with Intelligence, support spells with Wisdom. All numbers are first guesses.
//
// Spells share the hero's action bar with the weapon: casting takes the bar for `castMs`
// (Dexterity doesn't speed it up), and the spell can't be cast again until `cooldownMs`
// has passed after it goes off.

import type { SpriteId } from '../../art/spriteData';
import type { DamageType } from './damage';

export type SpellKind = 'attack' | 'support';

export interface SpellDef {
  id: string;
  name: string;
  kind: SpellKind;
  /** Attack spells need Intelligence, support spells need Wisdom. */
  requires: { attribute: 'int' | 'wis'; level: number };
  mana: number;
  /** Time the cast takes on the action bar. */
  castMs: number;
  /** Wait after the spell goes off before it can be cast again. */
  cooldownMs: number;
  sprite: SpriteId;
  description: string;
  /** Attack spells: their element (v0.22.0). Wands and staves channel it too. */
  element?: DamageType;
  /** Attack spells: base damage per cast. */
  damage?: number;
  /** Support spells: base healing, at once or spread over `overMs`. */
  heal?: number;
  overMs?: number;
}

const attack = (
  id: string,
  name: string,
  level: number,
  damage: number,
  castMs: number,
  cooldownMs: number,
  mana: number,
  sprite: SpriteId,
  description: string,
): SpellDef => ({ id, name, kind: 'attack', requires: { attribute: 'int', level }, damage, castMs, cooldownMs, mana, sprite, description });

const support = (
  id: string,
  name: string,
  level: number,
  heal: number,
  castMs: number,
  cooldownMs: number,
  mana: number,
  sprite: SpriteId,
  description: string,
  overMs?: number,
): SpellDef => ({ id, name, kind: 'support', requires: { attribute: 'wis', level }, heal, overMs, castMs, cooldownMs, mana, sprite, description });

export const SPELLS: SpellDef[] = [
  attack('ember_dart', 'Ember Dart', 1, 10, 2000, 4000, 3, 'spell_ember_dart', 'A flick of the wrist and a hissing spark.'),
  attack('frost_needle', 'Frost Needle', 20, 20, 2000, 5000, 5, 'spell_frost_needle', 'A sliver of ice, thin as a pin and twice as sharp.'),
  // v0.23.0: the first Dark spell.
  attack('dusk_shard', 'Dusk Shard', 30, 27, 2000, 5500, 6, 'spell_dusk_shard', 'A splinter of night that cuts from the inside.'),
  attack('stone_spear', 'Stone Spear', 40, 35, 2500, 6000, 8, 'spell_stone_spear', 'Tears a spike of rock from the ground and throws it.'),
  attack('storm_lance', 'Storm Lance', 60, 55, 2500, 7000, 12, 'spell_storm_lance', 'A crack of lightning, aimed.'),
  attack('starfall', 'Starfall', 80, 80, 3000, 8000, 16, 'spell_starfall', 'Pulls down a little piece of the night sky.'),
  support('mend', 'Mend', 1, 12, 1500, 6000, 4, 'spell_mend', 'Closes small cuts in an instant.'),
  support('renewal', 'Renewal', 20, 30, 1500, 10000, 6, 'spell_renewal', 'A gentle warmth that heals over a few seconds.', 5000),
  support('restore', 'Restore', 40, 50, 2000, 8000, 10, 'spell_restore', 'A strong, steady heal.'),
  support('verdant_tide', 'Verdant Tide', 60, 80, 2000, 12000, 14, 'spell_verdant_tide', 'A wave of green light that heals over a few seconds.', 5000),
  support('dawnlight', 'Dawnlight', 80, 120, 2500, 10000, 20, 'spell_dawnlight', 'Morning light that knits even deep wounds.'),
];

/** Each attack spell's element (v0.22.0). */
const ELEMENTS: Record<string, DamageType> = { ember_dart: 'fire', frost_needle: 'water', dusk_shard: 'dark', stone_spear: 'earth', storm_lance: 'air', starfall: 'light' };
for (const s of SPELLS) if (ELEMENTS[s.id]) s.element = ELEMENTS[s.id];

export const SPELL_BY_ID: Record<string, SpellDef> = Object.fromEntries(SPELLS.map((s) => [s.id, s]));
export const ATTACK_SPELLS = SPELLS.filter((s) => s.kind === 'attack');
export const SUPPORT_SPELLS = SPELLS.filter((s) => s.kind === 'support');

/** Spell mastery key, e.g. "spell:ember_dart". */
export function spellMasteryKey(id: string): string {
  return `spell:${id}`;
}
