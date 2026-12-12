import type { SpriteId } from '../../art/spriteData';

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  sprite: SpriteId;
}

const ITEM_LIST: ItemDef[] = [
  {
    id: 'pine_log',
    name: 'Pine Log',
    description: 'Light, sappy wood. Burns fast and smells like the deep forest.',
    sprite: 'log_pine',
  },
  {
    id: 'birch_log',
    name: 'Birch Log',
    description: 'Pale, papery bark over a smooth, even grain.',
    sprite: 'log_birch',
  },
  {
    id: 'oak_log',
    name: 'Oak Log',
    description: 'Heavy, dependable timber. Every crafter wants a stack of it.',
    sprite: 'log_oak',
  },
  {
    id: 'ashwood_log',
    name: 'Ashwood Log',
    description: 'Grey bark, warm to the touch. Its rings glow faintly, like dying coals.',
    sprite: 'log_ashwood',
  },
  {
    id: 'ironbark_log',
    name: 'Ironbark Log',
    description: 'So dense it rings when struck. Dulls lesser axes.',
    sprite: 'log_ironbark',
  },
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(ITEM_LIST.map((i) => [i.id, i]));

/** Display order for the inventory. */
export const ITEM_ORDER = ITEM_LIST.map((i) => i.id);
