// Smithed gear: 5 metals x 7 gear types. Builds both the items and their Smithing recipes.
// Stats are first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import type { Recipe } from './crafting';
import { FLORA } from './alchemy';
import { TIER_POWER, TIER_STATS } from './tiers';
import { WEAPON_DAMAGE } from './damage';
import type { GearSlot, ItemDef } from './items';

export const METALS = [
  { id: 'copper', name: 'Copper', oreId: 'copper_ore', logId: 'pine_log' },
  { id: 'iron', name: 'Iron', oreId: 'iron_ore', logId: 'birch_log' },
  { id: 'cobalt', name: 'Cobalt', oreId: 'cobalt_ore', logId: 'oak_log' },
  { id: 'moonsilver', name: 'Moonsilver', oreId: 'moonsilver_ore', logId: 'ashwood_log' },
  { id: 'emberite', name: 'Emberite', oreId: 'emberite_ore', logId: 'ironbark_log' },
];

interface GearType {
  id: string;
  name: string;
  slot: GearSlot;
  /** Levels after the metal's tier level that this recipe unlocks. */
  levelOffset: number;
  ore: number;
  logs: number;
  damage?: number;
  speedMs?: number;
  armor?: number;
  /** Which attributes the weapon will scale with in combat. */
  scales?: string;
  scaleAttrs?: TrainedAttributeId[];
  /** Attribute that must reach the metal's tier level to equip it. */
  requires: TrainedAttributeId;
  /** Can also be held in the off hand (daggers, v0.15.0). */
  offhand?: boolean;
  blurb: string;
}

const GEAR_TYPES: GearType[] = [
  { id: 'dagger', name: 'Dagger', slot: 'weapon', levelOffset: 0, ore: 1, logs: 1, damage: 3, speedMs: 1800, scales: 'Dexterity', scaleAttrs: ['dex'], requires: 'dex', offhand: true, blurb: 'Light and quick.' },
  { id: 'helmet', name: 'Helmet', slot: 'helmet', levelOffset: 2, ore: 2, logs: 0, armor: 2, requires: 'con', blurb: 'Keeps your head attached.' },
  { id: 'boots', name: 'Boots', slot: 'boots', levelOffset: 5, ore: 2, logs: 0, armor: 2, requires: 'con', blurb: 'Metal-capped and sturdy.' },
  // v0.23.0: the hands slot.
  { id: 'gauntlets', name: 'Gauntlets', slot: 'hands', levelOffset: 7, ore: 2, logs: 0, armor: 2, requires: 'con', blurb: 'Riveted plates over a leather glove.' },
  { id: 'sword', name: 'Sword', slot: 'weapon', levelOffset: 8, ore: 2, logs: 1, damage: 5, speedMs: 2400, scales: 'Strength', scaleAttrs: ['str'], requires: 'str', blurb: 'A well-balanced blade.' },
  { id: 'rapier', name: 'Rapier', slot: 'weapon', levelOffset: 10, ore: 2, logs: 1, damage: 4, speedMs: 2000, scales: 'Strength and Dexterity', scaleAttrs: ['str', 'dex'], requires: 'dex', blurb: 'Long, thin and precise.' },
  { id: 'mace', name: 'Mace', slot: 'weapon', levelOffset: 11, ore: 3, logs: 1, damage: 7, speedMs: 3200, scales: 'Strength and Constitution', scaleAttrs: ['str', 'con'], requires: 'str', blurb: 'Slow, heavy and crushing.' },
  { id: 'chestplate', name: 'Chestplate', slot: 'body', levelOffset: 14, ore: 4, logs: 0, armor: 5, requires: 'con', blurb: 'Heavy plate for the chest.' },
];

// ---- Enchanting (Milestone 5): wands and staves from logs, and (v0.15.0) scepters and crooks from logs and herbs ----

export const WOODS = [
  { id: 'pine', name: 'Pine', logId: 'pine_log' },
  { id: 'birch', name: 'Birch', logId: 'birch_log' },
  { id: 'oak', name: 'Oak', logId: 'oak_log' },
  { id: 'ashwood', name: 'Ashwood', logId: 'ashwood_log' },
  { id: 'ironbark', name: 'Ironbark', logId: 'ironbark_log' },
];

interface MagicWeaponType {
  id: string;
  name: string;
  levelOffset: number;
  logs: number;
  damage: number;
  speedMs: number;
  /** The attribute it grows with, needs and trains. */
  attribute: 'int' | 'wis';
  scales: string;
  /** Intelligence weapons: attack spell damage bonus per wood tier (×1 for Pine up to ×5 for Ironbark). */
  spellBonusPerTier?: number;
  /** Wisdom weapons (v0.15.0): healing and mana refill bonuses per wood tier. */
  healPerTier?: number;
  manaPerTier?: number;
  /** Wisdom weapons also use the tier's herb. */
  herbs?: number;
  twoHanded?: boolean;
  blurb: string;
}

const MAGIC_TYPES: MagicWeaponType[] = [
  { id: 'wand', name: 'Wand', levelOffset: 0, logs: 2, damage: 3, speedMs: 1800, attribute: 'int', scales: 'Intelligence', spellBonusPerTier: 0.1, blurb: 'A short, light focus for quick spellwork.' },
  { id: 'scepter', name: 'Scepter', levelOffset: 4, logs: 2, herbs: 1, damage: 4, speedMs: 2000, attribute: 'wis', scales: 'Wisdom', healPerTier: 0.1, blurb: 'Blessed wood that mends as well as it strikes.' },
  { id: 'staff', name: 'Staff', levelOffset: 10, logs: 4, damage: 5, speedMs: 2800, attribute: 'int', scales: 'Intelligence', spellBonusPerTier: 0.2, twoHanded: true, blurb: 'A tall focus that gives spells real weight.' },
  { id: 'crook', name: 'Crook', levelOffset: 14, logs: 4, herbs: 1, damage: 7, speedMs: 2800, attribute: 'wis', scales: 'Wisdom', healPerTier: 0.2, manaPerTier: 0.1, twoHanded: true, blurb: 'A shepherd\'s staff, for those who look after others.' },
];

/** Weapon kinds and the attributes their damage grows with (and trains in combat). */
export const WEAPON_TYPES = [
  ...GEAR_TYPES.filter((g) => g.slot === 'weapon').map((g) => ({ id: g.id, name: g.name, scaleAttrs: g.scaleAttrs ?? [] })),
  ...MAGIC_TYPES.map((m) => ({ id: m.id, name: m.name, scaleAttrs: [m.attribute] as TrainedAttributeId[] })),
];

const round1 = (n: number) => Math.round(n * 10) / 10;

export const GEAR_ITEMS: ItemDef[] = [];
export const SMITHING_RECIPES: Recipe[] = [];

METALS.forEach((metal, tier) => {
  const stats = TIER_STATS[tier];
  const power = TIER_POWER[tier];
  for (const g of GEAR_TYPES) {
    const id = `${metal.id}_${g.id}`;
    const sprite = `${g.id}_${metal.id}` as SpriteId;
    const name = `${metal.name} ${g.name}`;
    const materials = g.ore + g.logs;

    GEAR_ITEMS.push({
      id,
      name,
      description: g.blurb,
      sprite,
      category: g.slot === 'weapon' ? 'weapons' : 'armor',
      gear: {
        slot: g.slot,
        damage: g.damage !== undefined ? round1(g.damage * power) : undefined,
        speedMs: g.speedMs,
        armor: g.armor !== undefined ? round1(g.armor * power) : undefined,
        scales: g.scales,
        scaleAttrs: g.scaleAttrs,
        damageType: WEAPON_DAMAGE[g.id],
        offhand: g.offhand,
        // Copper (tier level 1) has no real requirement; Iron needs 20, Cobalt 40, and so on.
        requires: { attribute: g.requires, level: stats.level },
      },
    });

    SMITHING_RECIPES.push({
      id,
      name,
      level: stats.level + g.levelOffset,
      // Bigger items take a bit longer; XP is about 3/4 of what gathering the materials gave.
      durationMs: Math.round(stats.durationMs * (0.5 + 0.25 * materials)),
      xp: Math.round(stats.xp * materials * 0.75),
      inputs: [{ itemId: metal.oreId, qty: g.ore }, ...(g.logs ? [{ itemId: metal.logId, qty: g.logs }] : [])],
      outputId: id,
      sprite,
      group: metal.name,
    });
  }
});

export const MAGIC_ITEMS: ItemDef[] = [];
export const ENCHANTING_RECIPES: Recipe[] = [];

WOODS.forEach((wood, tier) => {
  const stats = TIER_STATS[tier];
  const power = TIER_POWER[tier];
  for (const m of MAGIC_TYPES) {
    const id = `${wood.id}_${m.id}`;
    const sprite = `${m.id}_${wood.id}` as SpriteId;
    const name = `${wood.name} ${m.name}`;

    MAGIC_ITEMS.push({
      id,
      name,
      description: m.blurb,
      sprite,
      category: 'weapons',
      gear: {
        slot: 'weapon',
        damage: round1(m.damage * power),
        speedMs: m.speedMs,
        scales: m.scales,
        scaleAttrs: [m.attribute],
        requires: { attribute: m.attribute, level: stats.level },
        magic: true,
        damageType: WEAPON_DAMAGE[m.id],
        spellBonus: m.spellBonusPerTier ? round1(m.spellBonusPerTier * (tier + 1) * 100) / 100 : undefined,
        healPower: m.healPerTier ? round1(m.healPerTier * (tier + 1) * 100) / 100 : undefined,
        manaRegen: m.manaPerTier ? round1(m.manaPerTier * (tier + 1) * 100) / 100 : undefined,
        twoHanded: m.twoHanded,
      },
    });

    ENCHANTING_RECIPES.push({
      id,
      name,
      level: stats.level + m.levelOffset,
      // Same pace as Smithing: a bit longer for more logs, about 3/4 of the XP gathering them gave.
      durationMs: Math.round(stats.durationMs * (0.5 + 0.25 * (m.logs + (m.herbs ?? 0)))),
      xp: Math.round(stats.xp * (m.logs + (m.herbs ?? 0)) * 0.75),
      inputs: [{ itemId: wood.logId, qty: m.logs }, ...(m.herbs ? [{ itemId: FLORA[tier].herb, qty: m.herbs }] : [])],
      outputId: id,
      sprite,
      group: wood.name,
    });
  }
});
