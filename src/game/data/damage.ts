// Damage types (v0.22.0): every hit has one, and every enemy is weak to some and resists others.
// Three kinds of physical damage, and the magic elements. The hero has nothing that resists them yet.
// Numbers are first guesses; tune after play.

export type DamageType = 'slashing' | 'piercing' | 'bludgeoning' | 'fire' | 'water' | 'earth' | 'air' | 'light' | 'dark';

export const DAMAGE_TYPES: Record<DamageType, { name: string; physical: boolean }> = {
  slashing: { name: 'Slashing', physical: true },
  piercing: { name: 'Piercing', physical: true },
  bludgeoning: { name: 'Bludgeoning', physical: true },
  fire: { name: 'Fire', physical: false },
  water: { name: 'Water', physical: false },
  earth: { name: 'Earth', physical: false },
  air: { name: 'Air', physical: false },
  light: { name: 'Light', physical: false },
  dark: { name: 'Dark', physical: false },
};

export const DAMAGE_TYPE_IDS = Object.keys(DAMAGE_TYPES) as DamageType[];

/** A hit of a type the enemy is weak to does this much more; one it resists, this much less. */
export const WEAK_MULTIPLIER = 1.25;
export const RESIST_MULTIPLIER = 0.75;

/**
 * What each kind of weapon hits with, by the last word of its id ("iron_sword"). Wands and staves channel the
 * element of the attack spell in the hero's slot, and do plain magic damage without one.
 */
export const WEAPON_DAMAGE: Record<string, DamageType | 'channel'> = {
  dagger: 'slashing',
  sword: 'slashing',
  sabre: 'slashing',
  rapier: 'piercing',
  spear: 'piercing',
  shortbow: 'piercing',
  longbow: 'piercing',
  mace: 'bludgeoning',
  club: 'bludgeoning',
  scepter: 'light',
  crook: 'light',
  wand: 'channel',
  staff: 'channel',
};

/** Bare hands. */
export const UNARMED_DAMAGE: DamageType = 'bludgeoning';

/** What a type does against an enemy: ×1.25 if it's weak to it, ×0.75 if it resists it, otherwise ×1. */
export function typeMultiplier(enemy: { weak: readonly DamageType[]; resists: readonly DamageType[] }, type: DamageType | null): number {
  if (!type) return 1;
  if (enemy.weak.includes(type)) return WEAK_MULTIPLIER;
  if (enemy.resists.includes(type)) return RESIST_MULTIPLIER;
  return 1;
}
