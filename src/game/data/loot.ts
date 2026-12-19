// Enemy loot (v0.26.0, rework point FI2): what fighting gives that nothing else does. Bones and Scales from beasts,
// and the magical parts that magical enemies leave behind. Enchanting turns the parts (and Bird's Nests' Wild Eggs)
// into elemental enchantments (CR3, see enchantments.ts).

import type { SpriteId } from '../../art/spriteData';
import type { DamageType } from './damage';
import type { ItemDef } from './items';

export const BONES_ID = 'bones';
export const SCALES_LOOT_ID = 'scales';

/** The seven magical parts, and the element each one carries. */
export const PARTS: { id: string; name: string; element: DamageType; from: string; blurb: string; sprite: SpriteId }[] = [
  { id: 'grave_dust', name: 'Grave Dust', element: 'dark', from: 'Restless Bones, the Cairn Warden and The Mire King', blurb: 'Grey dust that drifts toward the dark.', sprite: 'part_grave_dust' },
  { id: 'hex_charm', name: 'Hex Charm', element: 'dark', from: 'Goblin Hexers and Tricksters', blurb: 'A knot of twigs and teeth that hums when nobody is looking.', sprite: 'part_hex_charm' },
  { id: 'wisp_glow', name: 'Wisp Glow', element: 'light', from: "Will-o'-Wisps", blurb: 'A pale light in a jar. It never goes out.', sprite: 'part_wisp_glow' },
  { id: 'witchs_knot', name: "Witch's Knot", element: 'water', from: 'Fen Witches', blurb: 'A knot of wet reeds that never dries.', sprite: 'part_witchs_knot' },
  { id: 'golem_core', name: 'Golem Core', element: 'earth', from: 'Rock Golems and Kiln Golems', blurb: 'A heavy stone that still thinks it should be moving.', sprite: 'part_golem_core' },
  { id: 'cinder_ash', name: 'Cinder Ash', element: 'fire', from: 'Charred Husks', blurb: 'Ash that stays warm, however long you keep it.', sprite: 'part_cinder_ash' },
  { id: 'imp_horn', name: 'Imp Horn', element: 'fire', from: 'Ember Imps', blurb: 'A little horn, hot to the touch.', sprite: 'part_imp_horn' },
];

export const LOOT_ITEMS: ItemDef[] = [
  { id: BONES_ID, name: 'Bones', description: 'Clean, dry bones. They only sell for now.', sprite: 'bones', category: 'hides' },
  { id: SCALES_LOOT_ID, name: 'Scales', description: "Tough scales from a lizard or a drake. Leatherworking sets them into Scaled leather.", sprite: 'scales', category: 'hides' },
  ...PARTS.map((p) => ({
    id: p.id,
    name: p.name,
    description: `${p.blurb} A magical part (${p.element[0].toUpperCase()}${p.element.slice(1)}): Enchanting uses it for elemental enchantments. Dropped by ${p.from}.`,
    sprite: p.sprite,
    category: 'essence' as const,
  })),
];
