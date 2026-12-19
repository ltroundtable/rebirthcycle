// Hunting, Leatherworking and Tailoring (Milestone 10; reworked in v0.25.0). Builds the animals' materials, the three
// meats, leather armor (DEX), fur cloth (INT) and fibre cloth (WIS), and their recipes.
//
// v0.25.0 (rework points GA5, CR5 and CR2): hides and furs come in five weights, each covering two tiers (Light 1–2,
// Thick 3–4, Sturdy 5–6, Heavy 7–8, Prime 9–10). An animal's size and toughness decide its weight. Leatherworking
// tans a hide into leather of its weight, and studs (from Smithing) make the next tier's Studded leather. Tailoring
// cures fur into fur cloth, and lining it with the next tier's fibre makes Lined fur cloth. The animal also decides
// its meat: Meat, Thick Meat or Prime Meat.

import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import { FLORA } from './alchemy';
import type { Recipe } from './crafting';
import { craftMs, craftXp, TIER_POWER, TIER_STATS } from './tiers';
import type { GearInfo, GearSlot, ItemDef } from './items';

/** The five weights of hide and fur. Each covers two tiers. */
export const WEIGHTS = [
  { id: 'light', name: 'Light' },
  { id: 'thick', name: 'Thick' },
  { id: 'sturdy', name: 'Sturdy' },
  { id: 'heavy', name: 'Heavy' },
  { id: 'prime', name: 'Prime' },
] as const;

/** Weights with materials in the game so far (tiers 1–5 of armor need Light, Thick and Sturdy). */
const WEIGHTS_IN_DATA = 3;

/** The weight that covers a tier: 1 for tiers 1–2, 2 for 3–4, and so on. */
export const weightForTier = (tier: number) => Math.ceil(tier / 2);
export const hideOfWeight = (weight: number) => `${WEIGHTS[weight - 1].id}_hide`;
export const furOfWeight = (weight: number) => `${WEIGHTS[weight - 1].id}_fur`;
/** The hide a tier's things are made from (the Shelter's roof, shield straps). */
export const hideForTier = (tier: number) => hideOfWeight(weightForTier(tier));

/** A tier's leather: plain at the weight's first tier, Studded at its second. */
export function leatherForTier(tier: number): string {
  const w = WEIGHTS[weightForTier(tier) - 1].id;
  return tier % 2 === 1 ? `${w}_leather` : `studded_${w}_leather`;
}

/** A tier's fur cloth: plain at the weight's first tier, Lined at its second. */
export function furClothForTier(tier: number): string {
  const w = WEIGHTS[weightForTier(tier) - 1].id;
  return tier % 2 === 1 ? `${w}_fur_cloth` : `lined_${w}_fur_cloth`;
}

/** The three meats (CR2). The ids of Meat and Cooked Meat are the old Meat Chunk's, so saves keep them. */
export const MEAT_ID = 'meat_chunk';
export const THICK_MEAT_ID = 'thick_meat';
export const PRIME_MEAT_ID = 'prime_meat';
export const COOKED_MEAT_ID = 'cooked_meat_chunk';
/** Kept for older code: Meat is the old Meat Chunk. */
export const MEAT_CHUNK_ID = MEAT_ID;

/** One tier of hunting: the animal, its hide and fur weight, its meat, and how many of each a hunt gives (its size). */
export const ANIMALS = [
  { tier: 1, id: 'meadow_hare', name: 'Meadow Hare', short: 'Hare', weight: 1, meat: MEAT_ID, size: 1 },
  { tier: 2, id: 'marsh_otter', name: 'Marsh Otter', short: 'Otter', weight: 1, meat: MEAT_ID, size: 1 },
  { tier: 3, id: 'ember_fox', name: 'Ember Fox', short: 'Fox', weight: 2, meat: MEAT_ID, size: 1 },
  { tier: 4, id: 'frost_wolf', name: 'Frost Wolf', short: 'Wolf', weight: 2, meat: MEAT_ID, size: 2 },
  { tier: 5, id: 'dusk_bear', name: 'Dusk Bear', short: 'Bear', weight: 3, meat: THICK_MEAT_ID, size: 3 },
] as const;

/** Old saves: each animal's own hide and fur (before v0.25.0), and the weight they became. */
export const OLD_HIDES: Record<string, string> = Object.fromEntries(
  ANIMALS.flatMap((a) => [
    [`${a.short.toLowerCase()}_hide`, hideOfWeight(a.weight)],
    [`${a.short.toLowerCase()}_fur`, furOfWeight(a.weight)],
  ]),
);

const MEATS: { raw: string; cooked: string; name: string; level: number; tier: number; heals: number; blurb: string; cookedBlurb: string }[] = [
  { raw: MEAT_ID, cooked: COOKED_MEAT_ID, name: 'Meat', level: 1, tier: 1, heals: 25, blurb: 'Raw meat from a small animal. Cook it before eating.', cookedBlurb: 'Charred on the outside, juicy in the middle.' },
  { raw: THICK_MEAT_ID, cooked: 'cooked_thick_meat', name: 'Thick Meat', level: 20, tier: 3, heals: 80, blurb: 'A heavy cut from a big, tough animal. Cook it before eating.', cookedBlurb: 'Thick, chewy and filling.' },
  { raw: PRIME_MEAT_ID, cooked: 'cooked_prime_meat', name: 'Prime Meat', level: 50, tier: 6, heals: 290, blurb: 'The finest cut, from the biggest beasts there are. Cook it before eating.', cookedBlurb: 'A feast in one bite.' },
];

export const HUNTING_ITEMS: ItemDef[] = [
  ...WEIGHTS.slice(0, WEIGHTS_IN_DATA).flatMap((w) => [
    {
      id: `${w.id}_hide`,
      name: `${w.name} Hide`,
      description: `A ${w.name.toLowerCase()} hide. Leatherworking tans it into ${w.name} Leather.`,
      sprite: `hide_${w.id}` as SpriteId,
      category: 'hides' as const,
    },
    {
      id: `${w.id}_fur`,
      name: `${w.name} Fur`,
      description: `${w.name} fur. Tailoring cures it into ${w.name} Fur Cloth, for spellcasters' robes.`,
      sprite: `fur_${w.id}` as SpriteId,
      category: 'hides' as const,
    },
  ]),
  ...MEATS.flatMap((m) => [
    { id: m.raw, name: m.name, description: m.blurb, sprite: m.raw as SpriteId, category: 'meat' as const },
    { id: m.cooked, name: `Cooked ${m.name}`, description: m.cookedBlurb, sprite: m.cooked as SpriteId, category: 'food' as const, food: { recipeId: m.raw, heals: m.heals } },
  ]),
];

/** Cooking each meat on its own: the time and XP of the matching tier's fish (CR2). */
export const MEAT_RECIPES: Recipe[] = MEATS.map((m) => ({
  id: m.raw,
  name: m.name,
  level: m.level,
  durationMs: TIER_STATS[m.tier - 1].durationMs,
  xp: TIER_STATS[m.tier - 1].xp,
  inputs: [{ itemId: m.raw, qty: 1 }],
  outputId: m.cooked,
  sprite: m.cooked as SpriteId,
  group: null,
}));
/** Kept for older code. */
export const MEAT_RECIPE = MEAT_RECIPES[0];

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
  { slot: 'boots', levelOffset: 3, qty: 2, name: 'Boots', shape: 'lboots', armor: 1.2, extra: { dodge: 0.01 }, blurb: 'Soft soles for quick feet.' },
  { slot: 'hands', levelOffset: 4, qty: 2, name: 'Gloves', shape: 'lgloves', armor: 1.2, extra: { dodge: 0.01 }, blurb: 'Thin leather, for a sure grip.' },
  { slot: 'body', levelOffset: 6, qty: 4, name: 'Jerkin', shape: 'jerkin', armor: 3, extra: { dodge: 0.02 }, blurb: 'Supple leather that moves with you.' },
];

const FUR_CLOTH: Piece[] = [
  { slot: 'helmet', levelOffset: 0, qty: 2, name: 'Hood', shape: 'hood', armor: 0.6, extra: { magicResist: 2, spellPower: 0.02 }, blurb: 'Warm, and it helps you focus.' },
  { slot: 'boots', levelOffset: 3, qty: 2, name: 'Shoes', shape: 'shoes', armor: 0.6, extra: { magicResist: 2, spellPower: 0.02 }, blurb: 'Quiet, soft and warm.' },
  { slot: 'hands', levelOffset: 4, qty: 2, name: 'Mittens', shape: 'mittens', armor: 0.6, extra: { magicResist: 2, spellPower: 0.02 }, blurb: 'Fur-lined, warm and quiet.' },
  { slot: 'body', levelOffset: 6, qty: 4, name: 'Robe', shape: 'robe', armor: 1.5, extra: { magicResist: 4, spellPower: 0.04 }, blurb: 'A spellcaster\'s robe, lined with fur.' },
];

const FIBRE_CLOTH: Piece[] = [
  { slot: 'helmet', levelOffset: 1, qty: 2, name: 'Cowl', shape: 'cowl', armor: 0.6, extra: { magicResist: 1, healPower: 0.025, manaRegen: 0.025 }, blurb: 'A plain cowl that calms the mind.' },
  { slot: 'boots', levelOffset: 4, qty: 2, name: 'Sandals', shape: 'sandals', armor: 0.6, extra: { magicResist: 1, healPower: 0.025, manaRegen: 0.025 }, blurb: 'Woven sandals for long walks.' },
  { slot: 'hands', levelOffset: 6, qty: 2, name: 'Wraps', shape: 'wraps', armor: 0.6, extra: { magicResist: 1, healPower: 0.025, manaRegen: 0.025 }, blurb: 'Woven wraps that keep the hands steady.' },
  { slot: 'body', levelOffset: 8, qty: 4, name: 'Vestments', shape: 'vestments', armor: 1.5, extra: { magicResist: 2, healPower: 0.05, manaRegen: 0.05 }, blurb: 'Simple vestments of a healer.' },
];

const r1 = (n: number) => Math.round(n * 10) / 10;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

export const ARMOR_ITEMS: ItemDef[] = [];
export const LEATHERWORKING_RECIPES: Recipe[] = [];
export const TAILORING_RECIPES: Recipe[] = [];
/** Studs for Studded leather, made in Smithing (joins the Smithing recipes). */
export const STUD_RECIPES: Recipe[] = [];
/** Leather, fur cloth and studs. */
export const MATERIAL_ITEMS: ItemDef[] = [];

/** Metals whose studs make each Studded tier: the even tiers' ores (Iron for tier 2, Moonsilver for 4). */
const STUD_METALS: Record<number, { id: string; name: string; oreId: string }> = {
  2: { id: 'iron', name: 'Iron', oreId: 'iron_ore' },
  4: { id: 'moonsilver', name: 'Moonsilver', oreId: 'moonsilver_ore' },
};
export const STUDS_PER_ORE = 5;
const STUDS_PER_LEATHER = 2;
const FIBRE_PER_LINING = 2;
export const studsId = (tier: number) => `${STUD_METALS[tier].id}_studs`;

/** "Light", "Studded", "Thick", "Studded Thick", "Sturdy": the name a tier's leather armor goes by. */
function leatherWord(tier: number): string {
  const w = WEIGHTS[weightForTier(tier) - 1].name;
  if (tier % 2 === 1) return `${w} Leather`;
  return tier === 2 ? 'Studded Leather' : `Studded ${w} Leather`;
}

/** "Light Fur", "Lined Fur", "Thick Fur", "Lined Thick Fur", "Sturdy Fur". */
function furWord(tier: number): string {
  const w = WEIGHTS[weightForTier(tier) - 1].name;
  if (tier % 2 === 1) return `${w} Fur`;
  return tier === 2 ? 'Lined Fur' : `Lined ${w} Fur`;
}

/** The short name of a tier's leather or fur tab: "Light", "Studded", "Thick"… */
function tabWord(tier: number, studdedWord: string): string {
  const w = WEIGHTS[weightForTier(tier) - 1].name;
  if (tier % 2 === 1) return w;
  return tier === 2 ? studdedWord : `${studdedWord} ${w}`;
}

/** The materials step of a tier: tanning or curing at a weight's first tier, studding or lining at its second. */
function addMaterialSteps(tier: number): void {
  const stats = TIER_STATS[tier - 1];
  const weight = weightForTier(tier);
  const w = WEIGHTS[weight - 1];
  const leather = leatherForTier(tier);
  const cloth = furClothForTier(tier);
  const leatherTab = tabWord(tier, 'Studded');
  const furTab = `${tabWord(tier, 'Lined')} / ${FLORA[tier - 1].fibreWord}`;
  const odd = tier % 2 === 1;
  const studded = odd ? null : STUD_METALS[tier];

  MATERIAL_ITEMS.push(
    {
      id: leather,
      name: odd ? `${w.name} Leather` : `Studded ${w.name} Leather`,
      description: odd ? `Tanned ${w.name.toLowerCase()} hide, ready to cut and stitch (Leatherworking).` : `${w.name} Leather set with ${studded!.name.toLowerCase()} studs. Tougher than it looks.`,
      sprite: `leather_${odd ? '' : 'studded_'}${w.id}` as SpriteId,
      category: 'hides',
    },
    {
      id: cloth,
      name: odd ? `${w.name} Fur Cloth` : `Lined ${w.name} Fur Cloth`,
      description: odd ? `Cured ${w.name.toLowerCase()} fur, soft enough to sew (Tailoring).` : `${w.name} Fur Cloth lined with ${FLORA[tier - 1].fibreName.toLowerCase()}. Warmer, and it holds magic better.`,
      sprite: `furcloth_${odd ? '' : 'lined_'}${w.id}` as SpriteId,
      category: 'hides',
    },
  );

  if (odd) {
    LEATHERWORKING_RECIPES.push({
      id: leather, name: `${w.name} Leather`, level: stats.level, durationMs: craftMs(stats.level, 1), xp: craftXp(stats.level, 1),
      inputs: [{ itemId: hideOfWeight(weight), qty: 1 }], outputId: leather, sprite: `leather_${w.id}` as SpriteId, group: leatherTab,
    });
    TAILORING_RECIPES.push({
      id: cloth, name: `${w.name} Fur Cloth`, level: stats.level, durationMs: craftMs(stats.level, 1), xp: craftXp(stats.level, 1),
      inputs: [{ itemId: furOfWeight(weight), qty: 1 }], outputId: cloth, sprite: `furcloth_${w.id}` as SpriteId, group: furTab,
    });
    return;
  }

  // Studs: 1 ore → 5 studs, at the ore's level (Smithing).
  const studs = studsId(tier);
  MATERIAL_ITEMS.push({ id: studs, name: `${studded!.name} Studs`, description: `A handful of ${studded!.name.toLowerCase()} studs, for Studded leather (Leatherworking).`, sprite: `studs_${studded!.id}` as SpriteId, category: 'building' });
  STUD_RECIPES.push({
    id: studs, name: `${studded!.name} Studs`, level: stats.level, durationMs: craftMs(stats.level, 1), xp: craftXp(stats.level, 1),
    inputs: [{ itemId: studded!.oreId, qty: 1 }], outputId: studs, outputQty: STUDS_PER_ORE, sprite: `studs_${studded!.id}` as SpriteId, group: studded!.name,
  });
  LEATHERWORKING_RECIPES.push({
    id: leather, name: `Studded ${w.name} Leather`, level: stats.level, durationMs: craftMs(stats.level, 2), xp: craftXp(stats.level, 2),
    inputs: [{ itemId: leatherForTier(tier - 1), qty: 1 }, { itemId: studs, qty: STUDS_PER_LEATHER }], outputId: leather, sprite: `leather_studded_${w.id}` as SpriteId, group: leatherTab,
  });
  TAILORING_RECIPES.push({
    id: cloth, name: `Lined ${w.name} Fur Cloth`, level: stats.level, durationMs: craftMs(stats.level, 1 + FIBRE_PER_LINING), xp: craftXp(stats.level, 1 + FIBRE_PER_LINING),
    inputs: [{ itemId: furClothForTier(tier - 1), qty: 1 }, { itemId: FLORA[tier - 1].fibre, qty: FIBRE_PER_LINING }], outputId: cloth, sprite: `furcloth_lined_${w.id}` as SpriteId, group: furTab,
  });
}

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
    const level = stats.level + p.levelOffset;
    opts.recipes.push({
      id,
      name,
      level,
      // v0.25.0 (CR0): materials × what one is worth at the recipe's level.
      durationMs: craftMs(level, p.qty),
      xp: craftXp(level, p.qty),
      inputs: [{ itemId: opts.material, qty: p.qty }],
      outputId: id,
      sprite,
      group: opts.group,
    });
  }
}

// ---- Scaled leather (v0.26.0, FI2): leather + 2 Scales, the second route to the even tiers, with its own armor ----
const SCALES_PER_LEATHER = 2;
/** The even tiers' Scaled leather: as strong as Studded. */
export const scaledLeatherForTier = (tier: number) => `scaled_${WEIGHTS[weightForTier(tier) - 1].id}_leather`;

function addScaledLine(tier: number, short: string): void {
  if (tier % 2 === 1) return;
  const stats = TIER_STATS[tier - 1];
  const w = WEIGHTS[weightForTier(tier) - 1];
  const leather = scaledLeatherForTier(tier);
  MATERIAL_ITEMS.push({
    id: leather,
    name: `Scaled ${w.name} Leather`,
    description: `${w.name} Leather set with Scales from a lizard or a drake. As tough as studded, and a little lighter.`,
    sprite: `leather_scaled_${w.id}` as SpriteId,
    category: 'hides',
  });
  LEATHERWORKING_RECIPES.push({
    id: leather, name: `Scaled ${w.name} Leather`, level: stats.level, durationMs: craftMs(stats.level, 2), xp: craftXp(stats.level, 2),
    inputs: [{ itemId: leatherForTier(tier - 1), qty: 1 }, { itemId: 'scales', qty: SCALES_PER_LEATHER }], outputId: leather, sprite: `leather_scaled_${w.id}` as SpriteId, group: tabWord(tier, 'Studded'),
  });
  const word = tier === 2 ? 'Scaled Leather' : `Scaled ${w.name} Leather`;
  addLine(tier, LEATHER, { idPrefix: `${short}scale`, namePrefix: word, spritePrefix: `scaled_${w.id}`, material: leather, requires: 'dex', recipes: LEATHERWORKING_RECIPES, group: tabWord(tier, 'Studded') });
}

// Item ids keep the old animal names (hareskin_cap…), so gear already made keeps working; only the names changed.
ANIMALS.forEach((a) => {
  const fibre = FLORA[a.tier - 1];
  const s = a.short.toLowerCase();
  addMaterialSteps(a.tier);
  const leatherTab = tabWord(a.tier, 'Studded');
  const furTab = `${tabWord(a.tier, 'Lined')} / ${fibre.fibreWord}`;
  addLine(a.tier, LEATHER, { idPrefix: `${s}skin`, namePrefix: leatherWord(a.tier), spritePrefix: s, material: leatherForTier(a.tier), requires: 'dex', recipes: LEATHERWORKING_RECIPES, group: leatherTab });
  addScaledLine(a.tier, s);
  addLine(a.tier, FUR_CLOTH, { idPrefix: `${s}fur`, namePrefix: furWord(a.tier), spritePrefix: s, material: furClothForTier(a.tier), requires: 'int', recipes: TAILORING_RECIPES, group: furTab });
  addLine(a.tier, FIBRE_CLOTH, { idPrefix: fibre.fibreWord.toLowerCase(), namePrefix: fibre.fibreWord, spritePrefix: fibre.fibreWord.toLowerCase(), material: fibre.fibre, requires: 'wis', recipes: TAILORING_RECIPES, group: furTab });
});

// Each tab lists its recipes in level order, the materials step first.
LEATHERWORKING_RECIPES.sort((x, y) => x.level - y.level);
TAILORING_RECIPES.sort((x, y) => x.level - y.level);
