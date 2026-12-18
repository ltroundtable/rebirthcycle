// Achievements (Milestone 7): one-time goals that pay Lucky Coins once per save. They survive rebirth.

import type { SpriteId } from '../art/spriteData';
import { attributeLevel } from './attributes';
import { ATTRIBUTES, TRAINED_ATTRIBUTE_IDS, type TrainedAttributeId } from './data/attributes';
import { REGIONS, type RegionDef } from './data/combat';
import { BUILDING_IDS } from './data/construction';
import { regionAreas } from './data/exploration';
import { PLANETS } from './data/astrology';
import { ANIMALS_RAISED, HERD_FULL } from './data/growing';
import { LUCKY_COIN_ID, type GearSlot } from './data/items';
import { ACTION_SKILL_IDS, GATHERING_SKILL_IDS, GROWING_SKILL_IDS, SKILL_IDS, STUDY_SKILL_IDS } from './data/skills';
import { TOOL_TIERS } from './data/towns';
import { buildingsStanding } from './buildings';
import { areaChartProgress } from './finds';
import { fullHerds } from './growing';
import { masteryLevel } from './mastery';
import { addItem } from './rewards';
import { planetProgress } from './stars';
import type { GameState } from './state';
import type { Summary } from './summary';
import { levelForXp } from './xp';

export interface AchievementDef {
  id: string;
  name: string;
  goal: string;
  coins: number;
  icon: SpriteId;
  /** Progress toward the goal: done when have >= need. */
  progress(state: GameState): { have: number; need: number };
}

/** The off hand doesn't count, so heroes with two-handed weapons can earn Fully Equipped too. */
const FULLY_EQUIPPED_SLOTS: GearSlot[] = ['weapon', 'helmet', 'body', 'boots'];

/** Every skill with work of its own: all but Exploration. */
const WORK_SKILL_IDS = [...ACTION_SKILL_IDS, ...GROWING_SKILL_IDS, ...STUDY_SKILL_IDS];

const bestSkill = (s: GameState) => Math.max(...SKILL_IDS.map((id) => levelForXp(s.skills[id].xp)));
const bestAttribute = (s: GameState) => Math.max(...TRAINED_ATTRIBUTE_IDS.map((id) => attributeLevel(s.attributes[id].xp)));
const totalKills = (s: GameState) => Object.values(s.stats.kills).reduce((sum, n) => sum + n, 0);

/** Best mastery level among gathering and crafting actions. */
function bestActionMastery(s: GameState): number {
  let best = 0;
  for (const [key, xp] of Object.entries(s.mastery)) {
    if ((ACTION_SKILL_IDS as string[]).includes(key.split(':')[0])) best = Math.max(best, masteryLevel(xp));
  }
  return best;
}

const skillGoal = (level: number, id: string, name: string, coins: number): AchievementDef => ({
  id,
  name,
  goal: `Reach level ${level} in any skill`,
  coins,
  icon: 'icon_book',
  progress: (s) => ({ have: bestSkill(s), need: level }),
});

/** Level 100 in one attribute. Attributes reset on rebirth, so it has to happen within one life. */
const attributeGoal = (attr: TrainedAttributeId, name: string, icon: SpriteId): AchievementDef => ({
  id: `attr_100_${attr}`,
  name,
  goal: `Reach level 100 in ${ATTRIBUTES.find((a) => a.id === attr)?.name ?? attr}`,
  coins: 1,
  icon,
  progress: (s) => ({ have: attributeLevel(s.attributes[attr].xp), need: 100 }),
});

// v0.23.0: one per region (all four areas charted). The ids are the old areas' ("area_greenmeadow"), so they stay earned.
const regionGoal = (region: RegionDef): AchievementDef => ({
  id: `area_${region.id}`,
  name: `${region.name} Charted`,
  goal: `Unlock every spot and enemy in all four of ${region.name}'s areas`,
  coins: 1,
  icon: regionAreas(region.id)[0].art,
  progress: (s) => {
    const areas = regionAreas(region.id);
    return { have: areas.filter((a) => { const p = areaChartProgress(s, a); return p.have >= p.need; }).length, need: areas.length };
  },
});

export const ACHIEVEMENTS: AchievementDef[] = [
  skillGoal(25, 'skill_25', 'Apprentice', 1),
  skillGoal(50, 'skill_50', 'Journeyman', 1),
  skillGoal(75, 'skill_75', 'Expert', 1),
  skillGoal(100, 'skill_100', 'Grandmaster', 1),
  {
    id: 'all_25',
    name: 'Jack of All Trades',
    goal: 'Reach level 25 in every skill except Exploration',
    coins: 1,
    icon: 'icon_bag',
    progress: (s) => ({ have: WORK_SKILL_IDS.filter((id) => levelForXp(s.skills[id].xp) >= 25).length, need: WORK_SKILL_IDS.length }),
  },
  {
    id: 'attr_25',
    name: 'Toughened',
    goal: 'Reach level 25 in any attribute (STR, DEX, CON, INT or WIS)',
    coins: 1,
    icon: 'icon_swords',
    progress: (s) => ({ have: bestAttribute(s), need: 25 }),
  },
  {
    id: 'attr_50',
    name: 'Hardened',
    goal: 'Reach level 50 in any attribute (STR, DEX, CON, INT or WIS)',
    coins: 1,
    icon: 'icon_swords',
    progress: (s) => ({ have: bestAttribute(s), need: 50 }),
  },
  attributeGoal('str', 'Strong', 'attr_str'),
  attributeGoal('dex', 'Quick', 'attr_dex'),
  attributeGoal('con', 'Hardy', 'attr_con'),
  attributeGoal('int', 'Smart', 'attr_int'),
  attributeGoal('wis', 'Wise', 'attr_wis'),
  {
    id: 'masterwork',
    name: 'Masterwork',
    goal: 'Craft your first Masterwork item',
    coins: 1,
    icon: 'icon_anvil',
    progress: (s) => ({ have: s.stats.masterworks, need: 1 }),
  },
  {
    id: 'fully_equipped',
    name: 'Fully Equipped',
    goal: 'Have a weapon, and wear something on your head, body and feet',
    coins: 1,
    icon: 'icon_helmet',
    progress: (s) => ({ have: FULLY_EQUIPPED_SLOTS.filter((slot) => s.equipment[slot]).length, need: FULLY_EQUIPPED_SLOTS.length }),
  },
  {
    id: 'camp_built',
    name: 'Home Sweet Home',
    goal: 'Have all seven camp buildings standing at once',
    coins: 1,
    icon: 'camp_shelter_1',
    progress: (s) => ({ have: buildingsStanding(s), need: BUILDING_IDS.length }),
  },
  {
    id: 'harvests_500',
    name: 'Green Thumb',
    goal: 'Harvest 500 crops',
    coins: 1,
    icon: 'crop_turnip',
    progress: (s) => ({ have: s.stats.harvests, need: 500 }),
  },
  {
    id: 'full_herds',
    name: 'Good Shepherd',
    goal: `Have full herds (${HERD_FULL}) of hens, goats and oxen at once`,
    coins: 1,
    icon: 'animal_goat',
    progress: (s) => ({ have: fullHerds(s), need: ANIMALS_RAISED.length }),
  },
  {
    id: 'steals_500',
    name: 'Light Fingers',
    goal: 'Steal successfully 500 times',
    coins: 1,
    icon: 'icon_thieving',
    progress: (s) => ({ have: s.stats.steals, need: 500 }),
  },
  {
    id: 'all_tools',
    name: 'Tools of the Trade',
    goal: 'Have a Cobalt tool for every gathering skill at once',
    coins: 1,
    icon: 'tool_pickaxe_cobalt',
    progress: (s) => ({ have: GATHERING_SKILL_IDS.filter((id) => s.tools[id] >= TOOL_TIERS).length, need: GATHERING_SKILL_IDS.length }),
  },
  {
    id: 'planet_full',
    name: 'Full Orbit',
    goal: 'Own every upgrade of one planet',
    coins: 1,
    icon: 'planet_rove',
    // The planet that's closest to done.
    progress: (s) => PLANETS.map((p) => planetProgress(s, p)).reduce((a, b) => (b.have / b.need > a.have / a.need ? b : a)),
  },
  {
    id: 'attuned',
    name: 'Second Sign',
    goal: 'Attune to another class\'s constellation',
    coins: 1,
    icon: 'icon_astrology',
    progress: (s) => ({ have: s.attuned ? 1 : 0, need: 1 }),
  },
  {
    id: 'kills_100',
    name: 'Monster Hunter',
    goal: 'Defeat 100 enemies',
    coins: 1,
    icon: 'enemy_wild_boar',
    progress: (s) => ({ have: totalKills(s), need: 100 }),
  },
  {
    id: 'kills_1000',
    name: 'Monster Slayer',
    goal: 'Defeat 1,000 enemies',
    coins: 1,
    icon: 'enemy_rock_golem',
    progress: (s) => ({ have: totalKills(s), need: 1000 }),
  },
  {
    id: 'all_bosses',
    name: 'Bossbreaker',
    goal: 'Beat The Goblin King, the Bandit Captain and the Cinder Drake',
    coins: 1,
    icon: 'enemy_cinder_drake',
    progress: (s) => ({ have: REGIONS.filter((r) => s.stats.bossCoinsClaimed.includes(r.bossId)).length, need: REGIONS.length }),
  },
  ...REGIONS.map(regionGoal),
  {
    id: 'mastery_50',
    name: 'Practiced Hands',
    goal: 'Reach mastery 50 in any gathering or crafting action',
    coins: 1,
    icon: 'icon_enchanting',
    progress: (s) => ({ have: bestActionMastery(s), need: 50 }),
  },
  {
    id: 'mastery_100',
    name: 'True Master',
    goal: 'Reach mastery 100 in any gathering or crafting action',
    coins: 2,
    icon: 'icon_enchanting',
    progress: (s) => ({ have: bestActionMastery(s), need: 100 }),
  },
  {
    id: 'rebirth_1',
    name: 'Born Again',
    goal: 'Be reborn for the first time',
    coins: 1,
    icon: 'tree_ashwood',
    progress: (s) => ({ have: s.rebirth.life - 1, need: 1 }),
  },
  {
    id: 'rebirth_5',
    name: 'Cycle of Ages',
    goal: 'Be reborn 5 times',
    coins: 1,
    icon: 'tree_ashwood',
    progress: (s) => ({ have: s.rebirth.life - 1, need: 5 }),
  },
];

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

/** Pays out every achievement whose goal is now met. Its coins count as found (Luck mastery). */
export function checkAchievements(state: GameState, summary: Summary): void {
  for (const a of ACHIEVEMENTS) {
    if (state.achievements.includes(a.id)) continue;
    const p = a.progress(state);
    if (p.have < p.need) continue;
    state.achievements.push(a.id);
    addItem(state, LUCKY_COIN_ID, a.coins, summary);
    state.stats.luckyCoinsFound += a.coins;
    summary.achievements.push(a.id);
  }
}

/** Lucky Coins earned from achievements so far. */
export function achievementCoins(state: GameState): number {
  return state.achievements.reduce((sum, id) => sum + (ACHIEVEMENT_BY_ID[id]?.coins ?? 0), 0);
}
