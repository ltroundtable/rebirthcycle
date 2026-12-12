import type { SpriteId } from '../../art/spriteData';

export type ItemCategory = 'logs' | 'ores' | 'fish' | 'gems' | 'treasure' | 'special';

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  sprite: SpriteId;
  category: ItemCategory;
}

export const CATEGORY_NAMES: Record<ItemCategory, string> = {
  logs: 'Logs',
  ores: 'Ores',
  fish: 'Fish',
  gems: 'Gems',
  treasure: 'Treasure',
  special: 'Special',
};

export const CATEGORY_ORDER: ItemCategory[] = ['special', 'logs', 'ores', 'fish', 'gems', 'treasure'];

const ITEM_LIST: ItemDef[] = [
  // Special
  {
    id: 'lucky_coin',
    name: 'Lucky Coin',
    description:
      'Extremely rare. Each one you hold adds +1 Luck, and they survive rebirth. Spend them in the rebirth shop, but every coin spent lowers your Luck.',
    sprite: 'lucky_coin',
    category: 'special',
  },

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
