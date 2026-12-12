// Spells (Milestone 5). One attack spell slot and one support spell slot, available from the start.
// Attack spells unlock with Intelligence, support spells with Wisdom. All numbers are first guesses.

import type { SpriteId } from '../../art/spriteData';

export type SpellKind = 'attack' | 'support';

export interface SpellDef {
  id: string;
  name: string;
  kind: SpellKind;
  /** Attack spells need Intelligence, support spells need Wisdom. */
  requires: { attribute: 'int' | 'wis'; level: number };
  mana: number;
  sprite: SpriteId;
  description: string;
  /** Attack spells: base damage per cast and time between casts. */
  damage?: number;
  intervalMs?: number;
  /** Support spells: base healing, at once or spread over `overMs`. */
  heal?: number;
  overMs?: number;
}

const attack = (
  id: string,
  name: string,
  level: number,
  damage: number,
  mana: number,
  sprite: SpriteId,
  description: string,
): SpellDef => ({ id, name, kind: 'attack', requires: { attribute: 'int', level }, damage, intervalMs: 3000, mana, sprite, description });

const support = (
  id: string,
  name: string,
  level: number,
  heal: number,
  mana: number,
  sprite: SpriteId,
  description: string,
  overMs?: number,
): SpellDef => ({ id, name, kind: 'support', requires: { attribute: 'wis', level }, heal, overMs, mana, sprite, description });

export const SPELLS: SpellDef[] = [
  attack('ember_dart', 'Ember Dart', 1, 5, 3, 'spell_ember_dart', 'A flick of the wrist and a hissing spark.'),
  attack('frost_needle', 'Frost Needle', 20, 10, 5, 'spell_frost_needle', 'A sliver of ice, thin as a pin and twice as sharp.'),
  attack('stone_spear', 'Stone Spear', 40, 17.5, 8, 'spell_stone_spear', 'Tears a spike of rock from the ground and throws it.'),
  attack('storm_lance', 'Storm Lance', 60, 27.5, 12, 'spell_storm_lance', 'A crack of lightning, aimed.'),
  attack('starfall', 'Starfall', 80, 40, 16, 'spell_starfall', 'Pulls down a little piece of the night sky.'),
  support('mend', 'Mend', 1, 12, 4, 'spell_mend', 'Closes small cuts in an instant.'),
  support('renewal', 'Renewal', 20, 30, 6, 'spell_renewal', 'A gentle warmth that heals over a few seconds.', 5000),
  support('restore', 'Restore', 40, 50, 10, 'spell_restore', 'A strong, steady heal.'),
  support('verdant_tide', 'Verdant Tide', 60, 80, 14, 'spell_verdant_tide', 'A wave of green light that heals over a few seconds.', 5000),
  support('dawnlight', 'Dawnlight', 80, 120, 20, 'spell_dawnlight', 'Morning light that knits even deep wounds.'),
];

export const SPELL_BY_ID: Record<string, SpellDef> = Object.fromEntries(SPELLS.map((s) => [s.id, s]));
export const ATTACK_SPELLS = SPELLS.filter((s) => s.kind === 'attack');
export const SUPPORT_SPELLS = SPELLS.filter((s) => s.kind === 'support');

/** Spell mastery key, e.g. "spell:ember_dart". */
export function spellMasteryKey(id: string): string {
  return `spell:${id}`;
}
