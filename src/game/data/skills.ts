import type { SpriteId } from '../../art/spriteData';

export type SkillId = 'woodcutting' | 'mining' | 'fishing';

export interface SkillDef {
  id: SkillId;
  name: string;
  icon: SpriteId;
  /** e.g. "Chopping" in "Chopping Pine" */
  verb: string;
}

export const SKILLS: Record<SkillId, SkillDef> = {
  woodcutting: { id: 'woodcutting', name: 'Woodcutting', icon: 'icon_axe', verb: 'Chopping' },
  mining: { id: 'mining', name: 'Mining', icon: 'icon_pickaxe', verb: 'Mining' },
  fishing: { id: 'fishing', name: 'Fishing', icon: 'icon_rod', verb: 'Fishing' },
};

export const SKILL_IDS = Object.keys(SKILLS) as SkillId[];
