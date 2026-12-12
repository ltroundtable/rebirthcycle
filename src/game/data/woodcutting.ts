import type { SpriteId } from '../../art/spriteData';

export interface TreeDef {
  id: string;
  name: string;
  /** Woodcutting level needed to chop it. */
  level: number;
  /** Time for one chop, in milliseconds. */
  durationMs: number;
  xp: number;
  logId: string;
  sprite: SpriteId;
}

// First-guess numbers for playtesting; tune after play.
export const TREES: TreeDef[] = [
  { id: 'pine', name: 'Pine', level: 1, durationMs: 3000, xp: 10, logId: 'pine_log', sprite: 'tree_pine' },
  { id: 'birch', name: 'Birch', level: 10, durationMs: 4000, xp: 25, logId: 'birch_log', sprite: 'tree_birch' },
  { id: 'oak', name: 'Oak', level: 20, durationMs: 5000, xp: 45, logId: 'oak_log', sprite: 'tree_oak' },
  { id: 'ashwood', name: 'Ashwood', level: 30, durationMs: 6000, xp: 75, logId: 'ashwood_log', sprite: 'tree_ashwood' },
  { id: 'ironbark', name: 'Ironbark', level: 40, durationMs: 8000, xp: 130, logId: 'ironbark_log', sprite: 'tree_ironbark' },
];

export const TREE_BY_ID: Record<string, TreeDef> = Object.fromEntries(TREES.map((t) => [t.id, t]));
