import type { SpriteId } from '../../art/spriteData';

export type SkillId = 'woodcutting';

export interface SkillDef {
  id: SkillId;
  name: string;
  icon: SpriteId;
}

export const SKILLS: Record<SkillId, SkillDef> = {
  woodcutting: { id: 'woodcutting', name: 'Woodcutting', icon: 'icon_axe' },
};

export const SKILL_IDS = Object.keys(SKILLS) as SkillId[];
