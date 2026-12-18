// Hunting, Leatherworking and Tailoring (Milestone 10). Builds the animals' materials, Meat Chunks,
// leather armor (DEX), fur cloth (INT) and fibre cloth (WIS), and their recipes.
// Numbers are first guesses; a balance pass comes once every skill has its first three tiers.

import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import { FLORA } from './alchemy';
import type { Recipe } from './crafting';
import { TIER_POWER, TIER_STATS } from './tiers';
import type { GearInfo, GearSlot, ItemDef } from './items';

/** One tier of hunting: the animal, and the hide and fur every hunt gives. */
export const ANIMALS = [
  { tier: 1, id: 'meadow_hare', name: 'Meadow Hare', short: 'Hare' },
  { tier: 2, id: 'marsh_otter', name: 'Marsh Otter', short: 'Otter' },
  { tier: 3, id: 'ember_fox', name: 'Ember Fox', short: 'Fox' },
  { tier: 4, id: 'frost_wolf', name: 'Frost Wolf', short: 'Wolf' },
  { tier: 5, id: 'dusk_bear', name: 'Dusk Bear', short: 'Bear' },
] as const;

export const hideId = (tier: number) => `${ANIMALS[tier - 1].short.toLowerCase()}_hide`;
export const furId = (tier: number) => `${ANIMALS[tier - 1].short.toLowerCase()}_fur`;

/** Every hunt also gives a Meat Chunk (small animals; real cuts come with Husbandry or bigger game). */
export const MEAT_CHUNK_ID = 'meat_chunk';
export const COOKED_MEAT_CHUNK_ID = 'cooked_meat_chunk';
export const MEAT_CHUNK_HEALS = 25;

export const HUNTING_ITEMS: ItemDef[] = [
  ...ANIMALS.flatMap((a) => [
    {
      id: hideId(a.tier),
      name: `${a.short} Hide`,
      description: `A ${a.short.toLowerCase()}'s hide. Leatherworking turns it into armor.`,
      sprite: `hide_${a.short.toLowerCase()}` as SpriteId,
      category: 'hides' as const,
    },
    {
      id: furId(a.tier),
      name: `${a.short} Fur`,
      description: `Soft ${a.short.toLowerCase()} fur. Tailoring makes it into robes for spellcasters.`,
      sprite: `fur_${a.short.toLowerCase()}` as SpriteId,
      category: 'hides' as const,
    },
  ]),
  { id: MEAT_CHUNK_ID, name: 'Meat Chunk', description: 'A small chunk of raw meat. Cook it before eating.', sprite: 'meat_chunk', category: 'meat' },
  {
    id: COOKED_MEAT_CHUNK_ID,
    name: 'Cooked Meat Chunk',
    description: 'Charred on the outside, juicy in the middle.',
    sprite: 'cooked_meat_chunk',
    category: 'food',
    food: { recipeId: MEAT_CHUNK_ID, heals: MEAT_CHUNK_HEALS },
  },
];

/** The Cooking recipe for Meat Chunks (joins the fish recipes). */
export const MEAT_RECIPE: Recipe = {
  id: MEAT_CHUNK_ID,
  name: 'Meat Chunk',
  level: 1,
  durationMs: TIER_STATS[0].durationMs,
  xp: TIER_STATS[0].xp,
  inputs: [{ itemId: MEAT_CHUNK_ID, qty: 1 }],
  outputId: COOKED_MEAT_CHUNK_ID,
  sprite: 'cooked_meat_chunk',
  group: null,
};

interface Piece {
  slot: GearSlot;
  /** Levels after the tier's level that this recipe unlocks. */
  levelOffset: number;
  qty: number;
  name: string;
  /** Sprite shape (template) name, e.g. "cap". */
  shape: string;
  /** Stats at tier 1; armor and magic resist grow with TIER_POWER, the percentages with the tier. */
  armor: number;
  extra: Partial<Pick<GearInfo, 'dodge' | 'magicResist' | 'spellPower' | 'healPower' | 'manaRegen'>>;
  blurb: string;
}

const LEATHER: Piece[] = [
  { slot: 'helmet', levelOffset: 0, qty: 2, name: 'Cap', shape: 'cap', armor: 1.2, extra: { dodge: 0.01 }, blurb: 'Light and close-fitting.' },
  { slot: 'boots', levelOffset: 5, qty: 2, name: 'Boots', shape: 'lboots', armor: 1.2, extra: { dodge: 0.01 }, blurb: 'Soft soles for quick feet.' },
  { slot: 'hands', levelOffset: 7, qty: 2, name: 'Gloves', shape: 'lgloves', armor: 1.2, extra: { dodge: 0.01 }, blurb: 'Thin leather, for a sure grip.' },
  { slot: 'body', levelOffset: 10, qty: 4, name: 'Jerkin', shape: 'jerkin', armor: 3, extra: { dodge: 0.02 }, blurb: 'Supple leather that moves with you.' },
];

const FUR_CLOTH: Piece[] = [
  { slot: 'helmet', levelOffset: 0, qty: 2, name: 'Hood', shape: 'hood', armor: 0.6, extra: { magicResist: 2, spellPower: 0.02 }, blurb: 'Warm, and it helps you focus.' },
  { slot: 'boots', levelOffset: 5, qty: 2, name: 'Shoes', shape: 'shoes', armor: 0.6, extra: { magicResist: 2, spellPower: 0.02 }, blurb: 'Quiet, soft and warm.' },
  { slot: 'hands', levelOffset: 7, qty: 2, name: 'Mittens', shape: 'mittens', armor: 0.6, extra: { magicResist: 2, spellPower: 0.02 }, blurb: 'Fur-lined, warm and quiet.' },
  { slot: 'body', levelOffset: 10, qty: 4, name: 'Robe', shape: 'robe', armor: 1.5, extra: { magicResist: 4, spellPower: 0.04 }, blurb: 'A spellcaster\'s robe, lined with fur.' },
];

const FIBRE_CLOTH: Piece[] = [
  { slot: 'helmet', levelOffset: 2, qty: 2, name: 'Cowl', shape: 'cowl', armor: 0.6, extra: { magicResist: 1, healPower: 0.025, manaRegen: 0.025 }, blurb: 'A plain cowl that calms the mind.' },
  { slot: 'boots', levelOffset: 7, qty: 2, name: 'Sandals', shape: 'sandals', armor: 0.6, extra: { magicResist: 1, healPower: 0.025, manaRegen: 0.025 }, blurb: 'Woven sandals for long walks.' },
  { slot: 'hands', levelOffset: 9, qty: 2, name: 'Wraps', shape: 'wraps', armor: 0.6, extra: { magicResist: 1, healPower: 0.025, manaRegen: 0.025 }, blurb: 'Woven wraps that keep the hands steady.' },
  { slot: 'body', levelOffset: 12, qty: 4, name: 'Vestments', shape: 'vestments', armor: 1.5, extra: { magicResist: 2, healPower: 0.05, manaRegen: 0.05 }, blurb: 'Simple vestments of a healer.' },
];

const r1 = (n: number) => Math.round(n * 10) / 10;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

export const ARMOR_ITEMS: ItemDef[] = [];
export const LEATHERWORKING_RECIPES: Recipe[] = [];
export const TAILORING_RECIPES: Recipe[] = [];

function addLine(
  tier: number,
  pieces: Piece[],
  opts: { idPrefix: string; namePrefix: string; spritePrefix: string; material: string; requires: TrainedAttributeId; recipes: Recipe[]; group: string },
): void {
  const i = tier - 1;
  const stats = TIER_STATS[i];
  const power = TIER_POWER[i];
  for (const p of pieces) {
    const id = `${opts.idPrefix}_${p.name.toLowerCase()}`;
    const name = `${opts.namePrefix} ${p.name}`;
    const sprite = `${p.shape}_${opts.spritePrefix}` as SpriteId;
    const gear: GearInfo = { slot: p.slot, armor: r1(p.armor * power), requires: { attribute: opts.requires, level: stats.level } };
    if (p.extra.dodge) gear.dodge = r3(p.extra.dodge * tier);
    if (p.extra.magicResist) gear.magicResist = r1(p.extra.magicResist * power);
    if (p.extra.spellPower) gear.spellPower = r3(p.extra.spellPower * tier);
    if (p.extra.healPower) gear.healPower = r3(p.extra.healPower * tier);
    if (p.extra.manaRegen) gear.manaRegen = r3(p.extra.manaRegen * tier);
    ARMOR_ITEMS.push({ id, name, description: p.blurb, sprite, category: 'armor', gear });
    opts.recipes.push({
      id,
      name,
      level: stats.level + p.levelOffset,
      // Like Smithing: bigger pieces take a bit longer, and XP is about 3/4 of what gathering the materials gave.
      durationMs: Math.round(stats.durationMs * (0.5 + 0.25 * p.qty)),
      xp: Math.round(stats.xp * p.qty * 0.75),
      inputs: [{ itemId: opts.material, qty: p.qty }],
      outputId: id,
      sprite,
      group: opts.group,
    });
  }
}

ANIMALS.forEach((a) => {
  const fibre = FLORA[a.tier - 1];
  const s = a.short.toLowerCase();
  addLine(a.tier, LEATHER, { idPrefix: `${s}skin`, namePrefix: `${a.short}skin`, spritePrefix: s, material: hideId(a.tier), requires: 'dex', recipes: LEATHERWORKING_RECIPES, group: a.short });
  addLine(a.tier, FUR_CLOTH, { idPrefix: `${s}fur`, namePrefix: `${a.short} Fur`, spritePrefix: s, material: furId(a.tier), requires: 'int', recipes: TAILORING_RECIPES, group: `${a.short} / ${fibre.fibreWord}` });
  addLine(a.tier, FIBRE_CLOTH, { idPrefix: fibre.fibreWord.toLowerCase(), namePrefix: fibre.fibreWord, spritePrefix: fibre.fibreWord.toLowerCase(), material: fibre.fibre, requires: 'wis', recipes: TAILORING_RECIPES, group: `${a.short} / ${fibre.fibreWord}` });
});

// Tailoring lists each tier's six pieces in level order.
TAILORING_RECIPES.sort((x, y) => x.level - y.level);
