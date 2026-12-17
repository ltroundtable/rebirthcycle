import type { SpriteId } from '../../art/spriteData';

export type GatheringSkillId = 'woodcutting' | 'mining' | 'fishing' | 'foraging' | 'hunting' | 'extracting' | 'thieving';
export type CraftingSkillId = 'smithing' | 'cooking' | 'enchanting' | 'alchemy' | 'leatherworking' | 'tailoring' | 'woodworking' | 'jewelcrafting' | 'construction';
/** Skills that run by themselves in the background (v0.19.0), whatever the hero is doing. */
export type GrowingSkillId = 'farming' | 'husbandry';
/** Astrology (v0.21.0): studying the planets. */
export type StudySkillId = 'astrology';
/** Exploration is a skill with a level, but it isn't a repeatable action: it has its own page. */
export type SkillId = GatheringSkillId | CraftingSkillId | GrowingSkillId | StudySkillId | 'exploration';

export interface SkillDef {
  id: SkillId;
  name: string;
  icon: SpriteId;
  /** e.g. "Chopping" in "Chopping Pine" */
  verb: string;
  kind: 'gathering' | 'crafting' | 'growing' | 'studying' | 'exploring';
}

export const SKILLS: Record<SkillId, SkillDef> = {
  woodcutting: { id: 'woodcutting', name: 'Woodcutting', icon: 'icon_axe', verb: 'Chopping', kind: 'gathering' },
  mining: { id: 'mining', name: 'Mining', icon: 'icon_pickaxe', verb: 'Mining', kind: 'gathering' },
  fishing: { id: 'fishing', name: 'Fishing', icon: 'icon_rod', verb: 'Fishing', kind: 'gathering' },
  foraging: { id: 'foraging', name: 'Foraging', icon: 'icon_foraging', verb: 'Foraging', kind: 'gathering' },
  hunting: { id: 'hunting', name: 'Hunting', icon: 'icon_hunting', verb: 'Hunting', kind: 'gathering' },
  extracting: { id: 'extracting', name: 'Extracting', icon: 'icon_extracting', verb: 'Extracting', kind: 'gathering' },
  thieving: { id: 'thieving', name: 'Thieving', icon: 'icon_thieving', verb: 'Robbing', kind: 'gathering' },
  smithing: { id: 'smithing', name: 'Smithing', icon: 'icon_anvil', verb: 'Smithing', kind: 'crafting' },
  cooking: { id: 'cooking', name: 'Cooking', icon: 'icon_pot', verb: 'Cooking', kind: 'crafting' },
  enchanting: { id: 'enchanting', name: 'Enchanting', icon: 'icon_enchanting', verb: 'Enchanting', kind: 'crafting' },
  alchemy: { id: 'alchemy', name: 'Alchemy', icon: 'icon_alchemy', verb: 'Brewing', kind: 'crafting' },
  leatherworking: { id: 'leatherworking', name: 'Leatherworking', icon: 'icon_leatherworking', verb: 'Making', kind: 'crafting' },
  tailoring: { id: 'tailoring', name: 'Tailoring', icon: 'icon_tailoring', verb: 'Sewing', kind: 'crafting' },
  woodworking: { id: 'woodworking', name: 'Woodworking', icon: 'icon_woodworking', verb: 'Carving', kind: 'crafting' },
  jewelcrafting: { id: 'jewelcrafting', name: 'Jewelcrafting', icon: 'icon_jewelcrafting', verb: 'Crafting', kind: 'crafting' },
  construction: { id: 'construction', name: 'Construction', icon: 'icon_construction', verb: 'Making', kind: 'crafting' },
  farming: { id: 'farming', name: 'Farming', icon: 'icon_farming', verb: 'Growing', kind: 'growing' },
  husbandry: { id: 'husbandry', name: 'Husbandry', icon: 'icon_husbandry', verb: 'Raising', kind: 'growing' },
  astrology: { id: 'astrology', name: 'Astrology', icon: 'icon_astrology', verb: 'Studying', kind: 'studying' },
  exploration: { id: 'exploration', name: 'Exploration', icon: 'icon_map', verb: 'Exploring', kind: 'exploring' },
};

export const GATHERING_SKILL_IDS: GatheringSkillId[] = ['woodcutting', 'mining', 'fishing', 'foraging', 'hunting', 'extracting', 'thieving'];
export const GROWING_SKILL_IDS: GrowingSkillId[] = ['farming', 'husbandry'];
export const STUDY_SKILL_IDS: StudySkillId[] = ['astrology'];
/** The Camp section in the menus. Construction works like a crafting skill; the other two grow by themselves. */
export const CAMP_SKILL_IDS: SkillId[] = ['construction', ...GROWING_SKILL_IDS];
export const CRAFTING_SKILL_IDS: CraftingSkillId[] = ['smithing', 'cooking', 'enchanting', 'alchemy', 'leatherworking', 'tailoring', 'woodworking', 'jewelcrafting', 'construction'];
/** Skills with repeatable actions (their own pages of trees, rocks or recipes). Studying is one too, but it has no spots or recipes. */
export const ACTION_SKILL_IDS: (GatheringSkillId | CraftingSkillId)[] = [...GATHERING_SKILL_IDS, ...CRAFTING_SKILL_IDS];
export const SKILL_IDS: SkillId[] = [...ACTION_SKILL_IDS, ...GROWING_SKILL_IDS, ...STUDY_SKILL_IDS, 'exploration'];

export function isGatheringSkill(id: SkillId): id is GatheringSkillId {
  return SKILLS[id].kind === 'gathering';
}

export function isCraftingSkill(id: SkillId): id is CraftingSkillId {
  return SKILLS[id].kind === 'crafting';
}

export function isGrowingSkill(id: SkillId): id is GrowingSkillId {
  return SKILLS[id].kind === 'growing';
}
