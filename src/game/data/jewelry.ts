// Extracting and Jewelcrafting (Milestone 12): essence from magic nexuses, gem rings and amulets.
// Each gem gives its ring one effect (decided 2026-12-16: effects, not attribute bonuses).
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import type { Recipe } from './crafting';
import { METALS } from './equipment';
import type { GearInfo, ItemDef } from './items';
import { craftMs, craftXp, TIER_STATS } from './tiers';

/** One essence per tier. (Tiers 4-5 wait for later areas, like every other gathering skill's.) */
export const ESSENCES = [
  { tier: 1, word: 'Lesser' },
  { tier: 2, word: 'Greater' },
  { tier: 3, word: 'Pure' },
  { tier: 4, word: 'Radiant' },
  { tier: 5, word: 'Primal' },
] as const;

export const essenceId = (tier: number) => `${ESSENCES[tier - 1].word.toLowerCase()}_essence`;
export const nexusId = (tier: number) => `${ESSENCES[tier - 1].word.toLowerCase()}_nexus`;

export const ESSENCE_ITEMS: ItemDef[] = ESSENCES.map((e) => ({
  id: essenceId(e.tier),
  name: `${e.word} Essence`,
  description: [
    'A faint wisp of raw magic, drawn from a small nexus.',
    'Strong, restless magic. It hums in the jar.',
    'Magic with nothing else in it. Hard to look at for long.',
    'It lights the whole room.',
    'Magic from before anyone had a word for it.',
  ][e.tier - 1] + ' Enchants gear, and goes into amulets.',
  sprite: `essence_${e.word.toLowerCase()}` as SpriteId,
  category: 'essence',
}));

/** The stats jewelry can carry. */
type JewelStat = 'extraAttack' | 'accuracy' | 'hpRegen' | 'freeSpell' | 'manaRegen' | 'crit' | 'hpBonus' | 'manaBonus';

interface Jewel {
  kind: 'ring' | 'amulet';
  /** Id part, e.g. "garnet" in "copper_garnet_ring". */
  id: string;
  /** Name after the metal, e.g. "Garnet Ring" or "Amulet of Vigor". */
  name: string;
  /** Levels after the metal's tier level that this recipe unlocks. */
  levelOffset: number;
  /** The gem in a ring. Amulets use essence instead. */
  gemId?: string;
  stat: JewelStat;
  /** The effect at each tier. */
  values: readonly [number, number, number, number, number];
  blurb: string;
}

const RING_ORE = 2;
const AMULET_ORE = 3;
const AMULET_ESSENCE = 3;

// v0.25.0 (CR0): the cheaper rings unlock first and the two amulets last, so every unlock pays more than the last.
const JEWELS: Jewel[] = [
  { kind: 'amulet', id: 'vigor', name: 'Amulet of Vigor', levelOffset: 8, stat: 'hpBonus', values: [0.05, 0.1, 0.15, 0.2, 0.25], blurb: 'A steady warmth against the chest.' },
  { kind: 'ring', id: 'quartz', name: 'Quartz Ring', levelOffset: 0, gemId: 'quartz', stat: 'hpRegen', values: [0.001, 0.0015, 0.002, 0.0025, 0.003], blurb: 'Small cuts close by themselves.' },
  { kind: 'ring', id: 'garnet', name: 'Garnet Ring', levelOffset: 1, gemId: 'garnet', stat: 'extraAttack', values: [0.05, 0.1, 0.15, 0.2, 0.25], blurb: 'Sometimes your hand moves before you do.' },
  { kind: 'ring', id: 'topaz', name: 'Topaz Ring', levelOffset: 3, gemId: 'topaz', stat: 'accuracy', values: [0.05, 0.08, 0.12, 0.16, 0.2], blurb: 'Everything looks a little closer and a little slower.' },
  { kind: 'amulet', id: 'clarity', name: 'Amulet of Clarity', levelOffset: 9, stat: 'manaBonus', values: [0.1, 0.2, 0.3, 0.4, 0.5], blurb: 'Quiet, like a room with the door shut.' },
  { kind: 'ring', id: 'pearl', name: 'Pearl Ring', levelOffset: 4, gemId: 'pearl', stat: 'manaRegen', values: [0.15, 0.3, 0.45, 0.6, 0.75], blurb: 'Magic comes back to it like the tide.' },
  { kind: 'ring', id: 'sapphire', name: 'Sapphire Ring', levelOffset: 5, gemId: 'sapphire', stat: 'freeSpell', values: [0.05, 0.1, 0.15, 0.2, 0.25], blurb: 'Now and then, it pays for the spell itself.' },
  { kind: 'ring', id: 'starstone', name: 'Starstone Ring', levelOffset: 6, gemId: 'starstone', stat: 'crit', values: [0.08, 0.14, 0.2, 0.26, 0.32], blurb: 'It glints just before something goes very right.' },
];

// v0.26.0 hotfix: in level order, so the crafting page, the Bank and the Completion Log list them that way.
JEWELS.sort((a, b) => a.levelOffset - b.levelOffset);

export const JEWELRY_ITEMS: ItemDef[] = [];
export const JEWELCRAFTING_RECIPES: Recipe[] = [];

METALS.forEach((metal, i) => {
  const stats = TIER_STATS[i];
  for (const j of JEWELS) {
    const id = `${metal.id}_${j.id}_${j.kind}`;
    const name = `${metal.name} ${j.name}`;
    const sprite = `${j.kind}_${j.id}_${metal.id}` as SpriteId;
    const materials = j.kind === 'ring' ? RING_ORE + 1 : AMULET_ORE + AMULET_ESSENCE;
    const gear: GearInfo = { slot: j.kind };
    gear[j.stat] = j.values[i];
    JEWELRY_ITEMS.push({ id, name, description: j.blurb, sprite, category: 'jewelry', gear });
    JEWELCRAFTING_RECIPES.push({
      id,
      name,
      level: stats.level + j.levelOffset,
      // Like Smithing: materials × what one is worth at the recipe's level (v0.25.0).
      durationMs: craftMs(stats.level + j.levelOffset, materials),
      xp: craftXp(stats.level + j.levelOffset, materials),
      inputs: j.gemId
        ? [{ itemId: metal.oreId, qty: RING_ORE }, { itemId: j.gemId, qty: 1 }]
        : [{ itemId: metal.oreId, qty: AMULET_ORE }, { itemId: essenceId(i + 1), qty: AMULET_ESSENCE }],
      outputId: id,
      sprite,
      group: metal.name,
    });
  }
});
