import type { SpriteId } from '../../art/spriteData';
import type { TrainedAttributeId } from './attributes';
import type { DamageType } from './damage';
import { LIGHT_ITEMS } from './astrology';
import { CONSTRUCTION_ITEMS } from './construction';
import { ALCHEMY_ITEMS, FLORA_ITEMS, type PoisonInfo, type PotionInfo, type SkillPotionInfo } from './alchemy';
import { GEAR_ITEMS, MAGIC_ITEMS } from './equipment';
import { ARMOR_ITEMS, HUNTING_ITEMS, MATERIAL_ITEMS } from './hunting';
import { GROWING_ITEMS } from './growing';
import { ESSENCE_ITEMS, JEWELRY_ITEMS } from './jewelry';
import { THIEVING_ITEMS, THIEVING_SPECIALS } from './thieving';
import { WOODWORKING_ITEMS } from './woodworking';
import { LOOT_ITEMS } from './loot';

export type ItemCategory =
  | 'weapons'
  | 'armor'
  | 'food'
  | 'logs'
  | 'ores'
  | 'fish'
  | 'gems'
  | 'treasure'
  | 'trophies'
  | 'flora'
  | 'crops'
  | 'hides'
  | 'meat'
  | 'goods'
  | 'potions'
  | 'essence'
  | 'jewelry'
  | 'building'
  | 'light'
  | 'special';

export type GearSlot = 'weapon' | 'offhand' | 'helmet' | 'body' | 'hands' | 'boots' | 'amulet' | 'ring';

export interface GearInfo {
  slot: GearSlot;
  damage?: number;
  /** Time between attacks. */
  speedMs?: number;
  armor?: number;
  scales?: string;
  /** Attributes that boost a weapon's damage (unarmed uses Strength). */
  scaleAttrs?: TrainedAttributeId[];
  /** Attribute level needed to equip it. */
  requires?: { attribute: TrainedAttributeId; level: number };
  /** Weapons (v0.22.0): what their hits are. 'channel': the element of the attack spell in the hero's slot. */
  damageType?: DamageType | 'channel';
  /** Magic weapons (wands, staves): hits deal magic damage, which enemy magic resistance reduces instead of armor. */
  magic?: boolean;
  /** Magic weapons: extra attack spell damage, e.g. 0.2 = +20%. */
  spellBonus?: number;
  /** Needs both hands, so nothing fits in the off hand: bows, spears, staves and crooks (v0.15.0). */
  twoHanded?: boolean;
  /** A weapon that can also go in the off hand, for an extra strike with each attack (daggers, v0.15.0). */
  offhand?: boolean;
  /** Bows: enemies have to close the distance, so their first attack comes later (v0.15.0). */
  ranged?: boolean;
  /** Shields: chance to halve a physical hit (0.1 = 10%). */
  block?: number;
  /** Armor (v0.14.0). Leather: fewer enemy hits land (0.01 = 1 point off their hit chance). */
  dodge?: number;
  /** Armor: magic resistance, added to what Wisdom gives. */
  magicResist?: number;
  /** Fur cloth: more attack spell damage (0.02 = +2%). */
  spellPower?: number;
  /** Fibre cloth and Wisdom weapons: more healing from spells (0.025 = +2.5%). */
  healPower?: number;
  /** Fibre cloth, crooks and Pearl Rings: faster mana refill (0.025 = +2.5%). */
  manaRegen?: number;
  // ---- Rings and amulets (v0.16.0) ----
  /** Garnet Ring: chance for an extra main-hand attack after each weapon attack. */
  extraAttack?: number;
  /** Topaz Ring: points added to the hero's hit chance, for weapons and spells. */
  accuracy?: number;
  /** Quartz Ring: share of max HP refilled each second, in fights and while exploring too. */
  hpRegen?: number;
  /** Sapphire Ring: chance a spell costs no mana and has no cooldown. */
  freeSpell?: number;
  /** Starstone Ring: points added to crit chance. */
  crit?: number;
  /** Amulets: more max HP and max mana (0.05 = +5%). */
  hpBonus?: number;
  manaBonus?: number;
  /** The thief's outfit (v0.20.0): taken off the chance of being caught stealing (0.05 = 5 points). */
  stealth?: number;
  // ---- Boss uniques (v0.23.0); quality raises these too ----
  /** Grasping Gloves: share of weapon and spell damage dealt that heals the hero... */
  lifesteal?: number;
  /** ...plus this much more for every 10% of max HP the hero is missing. */
  lifestealPerMissing?: number;
  /** Captain's Sabre: chance an attack is a special one (150% damage, and the enemy's attack timer starts over). */
  riposte?: number;
  /** Cinder Crown: an enemy that attacks up close is burned for this share of the damage the hero takes... */
  burn?: number;
  /** ...and at least this much. */
  burnMin?: number;
}

/** Whether a piece of gear can go in a slot: its own, or (daggers) the off hand too. */
export function fitsSlot(gear: GearInfo, slot: GearSlot): boolean {
  return gear.slot === slot || (slot === 'offhand' && !!gear.offhand);
}

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  sprite: SpriteId;
  category: ItemCategory;
  /** Equippable gear (rolls a quality when smithed). */
  gear?: GearInfo;
  /** Cooked food: the Cooking recipe whose mastery boosts its healing. */
  food?: { recipeId: string; heals: number };
  /** A potion the hero drinks before fights (Alchemy). */
  potion?: PotionInfo;
  /** A poison the hero coats their weapon with (Alchemy). */
  poison?: PoisonInfo;
  /** A skill potion (v0.25.0): helps two skills while the hero works them. */
  skillPotion?: SkillPotionInfo;
}

export const CATEGORY_NAMES: Record<ItemCategory, string> = {
  weapons: 'Weapons',
  armor: 'Armor',
  food: 'Food',
  logs: 'Logs',
  ores: 'Ores',
  fish: 'Fish',
  gems: 'Gems',
  treasure: 'Treasure',
  trophies: 'Trophies',
  flora: 'Flora',
  crops: 'Seeds and vegetables',
  hides: 'Hides, leather, Scales and Bones',
  meat: 'Meat',
  goods: 'Farm goods',
  potions: 'Potions and poisons',
  essence: 'Essence and magical parts',
  jewelry: 'Jewelry',
  building: 'Building materials',
  light: 'Light',
  special: 'Special',
};

export const CATEGORY_ORDER: ItemCategory[] = ['special', 'weapons', 'armor', 'jewelry', 'food', 'potions', 'logs', 'ores', 'building', 'fish', 'meat', 'goods', 'flora', 'crops', 'hides', 'essence', 'light', 'gems', 'treasure', 'trophies'];

const COOKED: ItemDef[] = [
  { id: 'cooked_shiner', name: 'Cooked Shiner', description: 'Crispy and small. A quick bite between fights.', sprite: 'cooked_shiner', category: 'food', food: { recipeId: 'shiner', heals: 20 } },
  { id: 'cooked_trout', name: 'Cooked Trout', description: 'Flaky and filling.', sprite: 'cooked_trout', category: 'food', food: { recipeId: 'trout', heals: 45 } },
  { id: 'cooked_pike', name: 'Cooked Pike', description: 'Rich, firm meat. Mind the bones.', sprite: 'cooked_pike', category: 'food', food: { recipeId: 'pike', heals: 80 } },
  { id: 'cooked_glass_eel', name: 'Cooked Glass Eel', description: 'Turns golden when cooked. Surprisingly hearty.', sprite: 'cooked_glass_eel', category: 'food', food: { recipeId: 'glass_eel', heals: 130 } },
  { id: 'cooked_ember_koi', name: 'Cooked Ember Koi', description: 'Still warm long after it leaves the fire.', sprite: 'cooked_ember_koi', category: 'food', food: { recipeId: 'ember_koi', heals: 200 } },
  { id: 'burnt_fish', name: 'Burnt Food', description: 'Charred beyond saving. Inedible. Better luck next time.', sprite: 'burnt_fish', category: 'food' },
];

const TROPHIES: ItemDef[] = [
  // Elites (v0.23.0) and bosses: one every win.
  { id: 'mother_gnaws_tail', name: "Mother Gnaw's Tail", description: 'Long, pink and still twitching. Taken from Mother Gnaw.', sprite: 'trophy_tail', category: 'trophies' },
  { id: 'old_tusks_tusk', name: "Old Tusk's Tusk", description: 'Yellowed, chipped and longer than your forearm.', sprite: 'trophy_tusk', category: 'trophies' },
  { id: 'wardens_seal', name: "Warden's Seal", description: 'The bronze seal of a king nobody remembers. Taken from the Cairn Warden.', sprite: 'trophy_seal', category: 'trophies' },
  { id: 'goblin_kings_tooth', name: "Goblin King's Tooth", description: "Grizzletooth's best tooth. He has others.", sprite: 'trophy_tooth', category: 'trophies' },
  { id: 'gulpers_stone', name: "Gulper's Stone", description: 'Found in its belly. Best not to ask what else was.', sprite: 'trophy_stone', category: 'trophies' },
  { id: 'lanternjaws_lure', name: "Lanternjaw's Lure", description: 'Still glows a little in the dark.', sprite: 'trophy_lure', category: 'trophies' },
  { id: 'mire_crown', name: 'Mire Crown', description: 'Slimy, heavy and absolutely not yours. Taken from The Mire King.', sprite: 'trophy_crown', category: 'trophies' },
  { id: 'captains_badge', name: "Captain's Badge", description: 'Taken from the Bandit Captain. The marsh roads are a little safer now.', sprite: 'trophy_badge', category: 'trophies' },
  { id: 'scorchback_plate', name: 'Scorchback Plate', description: 'A cracked plate from its back, still hot.', sprite: 'trophy_plate', category: 'trophies' },
  { id: 'kiln_heart', name: 'Kiln Heart', description: 'The glowing core of a Kiln Golem.', sprite: 'trophy_heart', category: 'trophies' },
  { id: 'magma_core', name: 'Magma Core', description: 'Cooled on the outside. Only on the outside.', sprite: 'trophy_core', category: 'trophies' },
  { id: 'drake_scale', name: 'Drake Scale', description: 'Still warm. Shed by the Cinder Drake.', sprite: 'trophy_scale', category: 'trophies' },
];

/** Boss uniques (v0.23.0): 1 in 25 wins, in a quality the boss's mastery helps. Quality raises their effects too. */
const UNIQUES: ItemDef[] = [
  {
    id: 'grasping_gloves', name: "Grizzletooth's Grasping Gloves", sprite: 'grasping_gloves', category: 'armor',
    description: "The Goblin King's own gloves. Every hit you land heals you a little, and more the closer you are to falling.",
    gear: { slot: 'hands', armor: 2, lifesteal: 0.01, lifestealPerMissing: 0.01 },
  },
  {
    id: 'captains_sabre', name: "Captain's Sabre", sprite: 'captains_sabre', category: 'weapons',
    description: "The Bandit Captain's blade. Now and then it turns a blow into a riposte that knocks the enemy off its stride.",
    gear: { slot: 'weapon', damage: 14, speedMs: 2400, scales: 'Strength', scaleAttrs: ['str'], requires: { attribute: 'str', level: 30 }, damageType: 'slashing', riposte: 0.1 },
  },
  {
    id: 'cinder_crown', name: 'Cinder Crown', sprite: 'cinder_crown', category: 'armor',
    description: 'Forged in the Drake\'s own fire. Anything that strikes you up close gets burned for its trouble.',
    gear: { slot: 'helmet', armor: 7, burn: 0.1, burnMin: 5 },
  },
];

const ITEM_LIST: ItemDef[] = [
  ...GEAR_ITEMS,
  ...WOODWORKING_ITEMS,
  ...ARMOR_ITEMS,
  ...THIEVING_ITEMS,
  ...MAGIC_ITEMS,
  ...COOKED,
  ...GROWING_ITEMS,
  ...ALCHEMY_ITEMS,
  ...FLORA_ITEMS,
  ...HUNTING_ITEMS,
  ...MATERIAL_ITEMS,
  ...LOOT_ITEMS,
  ...ESSENCE_ITEMS,
  ...JEWELRY_ITEMS,
  ...CONSTRUCTION_ITEMS,
  ...LIGHT_ITEMS,
  ...UNIQUES,
  ...TROPHIES,
  // Special
  {
    id: 'lucky_coin',
    name: 'Lucky Coin',
    description:
      'Extremely rare. Each one you hold adds +1 Luck, and they survive rebirth. Spend them in the rebirth shop, but every coin spent lowers your Luck.',
    sprite: 'lucky_coin',
    category: 'special',
  },
  ...THIEVING_SPECIALS,

  // Logs
  { id: 'pine_log', name: 'Pine Log', description: 'Light, sappy wood. Burns fast and smells like the deep forest.', sprite: 'log_pine', category: 'logs' },
  { id: 'birch_log', name: 'Birch Log', description: 'Pale, papery bark over a smooth, even grain.', sprite: 'log_birch', category: 'logs' },
  { id: 'oak_log', name: 'Oak Log', description: 'Heavy, dependable timber. Every crafter wants a stack of it.', sprite: 'log_oak', category: 'logs' },
  { id: 'ashwood_log', name: 'Ashwood Log', description: 'Grey bark, warm to the touch. Its rings glow faintly, like dying coals.', sprite: 'log_ashwood', category: 'logs' },
  { id: 'ironbark_log', name: 'Ironbark Log', description: 'So dense it rings when struck. Dulls lesser axes.', sprite: 'log_ironbark', category: 'logs' },

  // Ores
  { id: 'copper_ore', name: 'Copper Ore', description: 'Soft, reddish metal. Every smith starts here.', sprite: 'ore_copper', category: 'ores' },
  { id: 'iron_ore', name: 'Iron Ore', description: 'Plain, heavy and reliable. The backbone of any armory.', sprite: 'ore_iron', category: 'ores' },
  { id: 'cobalt_ore', name: 'Cobalt Ore', description: 'Deep blue veins that hold an edge far longer than iron.', sprite: 'ore_cobalt', category: 'ores' },
  { id: 'moonsilver_ore', name: 'Moonsilver Ore', description: 'Pale and cool to the touch, even in sunlight.', sprite: 'ore_moonsilver', category: 'ores' },
  { id: 'emberite_ore', name: 'Emberite Ore', description: 'Glows from within. Miners swear it is warm.', sprite: 'ore_emberite', category: 'ores' },

  // Fish
  { id: 'raw_shiner', name: 'Raw Shiner', description: 'A small, silvery fish. Needs cooking before it is any use.', sprite: 'fish_shiner', category: 'fish' },
  { id: 'raw_trout', name: 'Raw Trout', description: 'A speckled river fish. Needs cooking.', sprite: 'fish_trout', category: 'fish' },
  { id: 'raw_pike', name: 'Raw Pike', description: 'A long, toothy hunter of deep water. Needs cooking.', sprite: 'fish_pike', category: 'fish' },
  { id: 'raw_glass_eel', name: 'Raw Glass Eel', description: 'Almost see-through. Slippery even when dry. Needs cooking.', sprite: 'fish_glass_eel', category: 'fish' },
  { id: 'raw_ember_koi', name: 'Raw Ember Koi', description: 'Scales the color of a campfire. Needs cooking.', sprite: 'fish_ember_koi', category: 'fish' },

  // Gems (Mining collectibles)
  { id: 'quartz', name: 'Quartz', description: 'A clear, common crystal. Pretty, if not precious.', sprite: 'gem_quartz', category: 'gems' },
  { id: 'garnet', name: 'Garnet', description: 'A deep red stone, dark as old wine.', sprite: 'gem_garnet', category: 'gems' },
  { id: 'topaz', name: 'Topaz', description: 'Golden and warm, like trapped sunlight.', sprite: 'gem_topaz', category: 'gems' },
  { id: 'sapphire', name: 'Sapphire', description: 'A flawless blue. Jewelers would pay well for it.', sprite: 'gem_sapphire', category: 'gems' },
  { id: 'starstone', name: 'Starstone', description: 'Rare. A faint light drifts inside it, like a star under water.', sprite: 'gem_starstone', category: 'gems' },

  // Treasure (Fishing collectibles)
  { id: 'pearl', name: 'Pearl', description: 'Smooth and lustrous. Found in a clam that got tangled in your line.', sprite: 'treasure_pearl', category: 'treasure' },
  { id: 'sea_glass', name: 'Sea Glass', description: 'A shard of old bottle, worn soft and frosted by the water.', sprite: 'treasure_sea_glass', category: 'treasure' },
  { id: 'sealed_bottle', name: 'Sealed Bottle', description: 'There is a rolled-up note inside. The cork will not budge.', sprite: 'treasure_bottle', category: 'treasure' },
  { id: 'barnacled_ring', name: 'Barnacled Ring', description: 'A gold ring crusted with barnacles. Someone lost this long ago.', sprite: 'treasure_ring', category: 'treasure' },
  { id: 'old_compass', name: 'Old Compass', description: 'Rare. Its needle does not point north. It points somewhere.', sprite: 'treasure_compass', category: 'treasure' },
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(ITEM_LIST.map((i) => [i.id, i]));

/** Display order inside each category. */
export const ITEM_ORDER = ITEM_LIST.map((i) => i.id);

export const LUCKY_COIN_ID = 'lucky_coin';
