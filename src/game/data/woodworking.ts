// Woodworking (Milestone 11): clubs, spears, bows and shields for each wood tier.
// Bows fire without using up arrows: the arrows' damage is part of the bow (decided 2026-12-16).
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import { FLORA } from './alchemy';
import type { TrainedAttributeId } from './attributes';
import type { Recipe } from './crafting';
import { WOODS } from './equipment';
import { hideForTier } from './hunting';
import type { GearSlot, ItemDef } from './items';
import { craftMs, craftXp, TIER_POWER, TIER_STATS } from './tiers';
import { WEAPON_DAMAGE } from './damage';

interface WoodType {
  id: string;
  name: string;
  slot: GearSlot;
  /** Levels after the wood's tier level that this recipe unlocks. */
  levelOffset: number;
  logs: number;
  /** Bowstrings, from Foraging. */
  fibre?: number;
  /** Shield straps, from Hunting. */
  hides?: number;
  damage?: number;
  speedMs?: number;
  armor?: number;
  /** Chance to halve a physical hit. The same at every tier; quality raises it. */
  block?: number;
  scales?: string;
  scaleAttrs?: TrainedAttributeId[];
  requires: TrainedAttributeId;
  twoHanded?: boolean;
  ranged?: boolean;
  blurb: string;
}

const WOOD_TYPES: WoodType[] = [
  { id: 'club', name: 'Club', slot: 'weapon', levelOffset: 0, logs: 2, damage: 4.5, speedMs: 2400, scales: 'Strength', scaleAttrs: ['str'], requires: 'str', blurb: 'A heavy stick with opinions.' },
  { id: 'shortbow', name: 'Shortbow', slot: 'weapon', levelOffset: 4, logs: 3, fibre: 1, damage: 4, speedMs: 1800, scales: 'Dexterity', scaleAttrs: ['dex'], requires: 'dex', twoHanded: true, ranged: true, blurb: 'Quick to draw and quick to draw again.' },
  { id: 'shield', name: 'Shield', slot: 'offhand', levelOffset: 6, logs: 4, hides: 1, armor: 5, block: 0.2, requires: 'con', blurb: 'Planks, straps and stubbornness.' },
  { id: 'spear', name: 'Spear', slot: 'weapon', levelOffset: 2, logs: 3, damage: 7, speedMs: 2600, scales: 'Strength and Dexterity', scaleAttrs: ['str', 'dex'], requires: 'str', twoHanded: true, blurb: 'Keeps trouble at arm\'s length.' },
  { id: 'longbow', name: 'Longbow', slot: 'weapon', levelOffset: 9, logs: 5, fibre: 2, damage: 8.5, speedMs: 3200, scales: 'Dexterity and Strength', scaleAttrs: ['dex', 'str'], requires: 'dex', twoHanded: true, ranged: true, blurb: 'Tall as its archer, and it hits like it.' },
];

/** Weapon kinds and the attributes their damage grows with (and trains in combat). */
export const WOODWORKING_WEAPON_TYPES = WOOD_TYPES.filter((w) => w.slot === 'weapon').map((w) => ({ id: w.id, name: w.name, scaleAttrs: w.scaleAttrs ?? [] }));

const r1 = (n: number) => Math.round(n * 10) / 10;

// v0.26.0 hotfix: in level order everywhere they're listed.
WOOD_TYPES.sort((a, b) => a.levelOffset - b.levelOffset);

export const WOODWORKING_ITEMS: ItemDef[] = [];
export const WOODWORKING_RECIPES: Recipe[] = [];

WOODS.forEach((wood, i) => {
  const stats = TIER_STATS[i];
  const power = TIER_POWER[i];
  for (const w of WOOD_TYPES) {
    const id = `${wood.id}_${w.id}`;
    const name = `${wood.name} ${w.name}`;
    const sprite = `${w.id}_${wood.id}` as SpriteId;
    const materials = w.logs + (w.fibre ?? 0) + (w.hides ?? 0);
    WOODWORKING_ITEMS.push({
      id,
      name,
      description: w.blurb,
      sprite,
      category: w.slot === 'weapon' ? 'weapons' : 'armor',
      gear: {
        slot: w.slot,
        damage: w.damage !== undefined ? r1(w.damage * power) : undefined,
        speedMs: w.speedMs,
        armor: w.armor !== undefined ? r1(w.armor * power) : undefined,
        block: w.block,
        scales: w.scales,
        scaleAttrs: w.scaleAttrs,
        damageType: WEAPON_DAMAGE[w.id],
        requires: { attribute: w.requires, level: stats.level },
        twoHanded: w.twoHanded,
        ranged: w.ranged,
      },
    });
    WOODWORKING_RECIPES.push({
      id,
      name,
      level: stats.level + w.levelOffset,
      // Like Smithing: materials × what one is worth at the recipe's level (v0.25.0).
      durationMs: craftMs(stats.level + w.levelOffset, materials),
      xp: craftXp(stats.level + w.levelOffset, materials),
      inputs: [
        { itemId: wood.logId, qty: w.logs },
        ...(w.fibre ? [{ itemId: FLORA[i].fibre, qty: w.fibre }] : []),
        ...(w.hides ? [{ itemId: hideForTier(i + 1), qty: w.hides }] : []),
      ],
      outputId: id,
      sprite,
      group: wood.name,
    });
  }
});
