// The Completion Log: everything in the game so far, and what this save has done with it.
// It's a lifetime log (kept through rebirth). Things that only come from areas not in the game
// yet (the tier 4-5 woods, ores, fish and their gear) are left out until those areas exist.

import type { SpriteId } from '../art/spriteData';
import { ACHIEVEMENTS } from './achievements';
import { MOONLIGHT_ID, PLANETS, STARLIGHT_ID } from './data/astrology';
import { CLASSES } from './data/classes';
import { ENEMIES } from './data/combat';
import { BURNT_FISH_ID, CRAFTING } from './data/crafting';
import { BUILDING_LEVELS, BUILDINGS, buildingSprite } from './data/construction';
import { EXPLORE_AREAS } from './data/exploration';
import { REGIONS } from './data/combat';
import { GATHERING } from './data/gathering';
import { ANIMALS_RAISED, CROPS, WILD_EGG_ID } from './data/growing';
import { ITEM_ORDER, ITEMS, LUCKY_COIN_ID } from './data/items';
import { CRAFTING_SKILL_IDS, GATHERING_SKILL_IDS, SKILLS, type GatheringSkillId } from './data/skills';
import { SPELLS, spellMasteryKey } from './data/spells';
import { TOOL_TIERS, toolName, toolSprite, TOWNS } from './data/towns';
import { masteryKey } from './mastery';
import { classLevel, starCount } from './stars';
import type { GameState } from './state';

export interface LogEntry {
  key: string;
  name: string;
  sprite: SpriteId;
  done: boolean;
  /** A short line under the name, e.g. "Defeated 12". */
  note: string;
}

export interface LogSection {
  id: string;
  title: string;
  /** What "done" means for this section. */
  goal: string;
  entries: LogEntry[];
}

/** Gathering tiers that areas in the game can turn up (tier 1-3). */
const TIERS_IN_GAME = REGIONS.length;
/** The spots of a gathering skill the game has so far. (Thieving only lists marks that exist.) */
// Stone and sand spots share the Stone vein's and Sand Pit's mastery (v0.26.0), so they aren't listed apart.
const nodesInGame = (skill: GatheringSkillId) => GATHERING[skill].nodes.filter((n) => skill === 'thieving' || (n.tier <= TIERS_IN_GAME && !n.exploreOnly));

/** Every item the game can give right now: gathered, dropped, found, or crafted from those. */
function obtainableItems(): Set<string> {
  const got = new Set<string>([LUCKY_COIN_ID, BURNT_FISH_ID, STARLIGHT_ID, MOONLIGHT_ID]);
  for (const skill of GATHERING_SKILL_IDS) {
    const def = GATHERING[skill];
    nodesInGame(skill).forEach((n) => {
      got.add(n.itemId);
      for (const b of n.bonuses ?? []) got.add(b.itemId);
      for (const f of n.finds?.entries ?? []) got.add(f.itemId);
      for (const f of n.mark?.finds ?? []) for (const o of f.options) got.add(o.itemId);
    });
    def.rareFinds?.entries.forEach((e) => got.add(e.itemId));
  }
  for (const enemy of Object.values(ENEMIES)) {
    for (const d of enemy.drops) if (ITEMS[d.itemId]) got.add(d.itemId);
    if (enemy.unique) got.add(enemy.unique.itemId);
  }
  for (const c of CROPS) got.add(c.itemId);
  for (const a of ANIMALS_RAISED) got.add(a.meatId).add(a.goodsId);
  // A Bird's Nest's egg (its seeds are the crops' own).
  got.add(WILD_EGG_ID);
  // Crafted items: keep adding recipes whose inputs can all be had, until nothing changes.
  for (let changed = true; changed; ) {
    changed = false;
    for (const skill of CRAFTING_SKILL_IDS) {
      for (const r of CRAFTING[skill].recipes) {
        if (!got.has(r.outputId) && r.inputs.every((i) => got.has(i.itemId))) {
          got.add(r.outputId);
          changed = true;
        }
      }
    }
  }
  return got;
}

let obtainableCache: Set<string> | null = null;
function obtainable(): Set<string> {
  obtainableCache ??= obtainableItems();
  return obtainableCache;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function completionLog(state: GameState): LogSection[] {
  const has = obtainable();
  const mastered = (key: string) => (state.mastery[key] ?? 0) > 0;

  // v0.23.0: every area, with its elite (or, in a boss area, the region's boss).
  const areas: LogEntry[] = EXPLORE_AREAS.map((a) => {
    const charted = state.stats.areasCharted.includes(a.id);
    const foeId = a.eliteId ?? a.bossId ?? '';
    const foe = ENEMIES[foeId];
    const beaten = (state.stats.kills[foeId] ?? 0) > 0;
    return {
      key: `area:${a.id}`,
      name: a.name,
      sprite: a.art,
      done: charted && beaten,
      note: `${charted ? 'Charted' : 'Not charted yet'} · ${foe?.name ?? 'Its elite'} ${beaten ? 'beaten' : 'not beaten yet'}`,
    };
  });

  const enemies: LogEntry[] = Object.values(ENEMIES).map((e) => {
    const kills = state.stats.kills[e.id] ?? 0;
    return { key: `enemy:${e.id}`, name: e.name, sprite: e.sprite, done: kills > 0, note: kills ? `Defeated ${kills.toLocaleString()}` : 'Not defeated yet' };
  });

  const spots: LogEntry[] = GATHERING_SKILL_IDS.flatMap((skill) =>
    nodesInGame(skill).map((n) => ({
      key: masteryKey(skill, n.id),
      name: n.name,
      sprite: n.sprite,
      done: mastered(masteryKey(skill, n.id)),
      note: SKILLS[skill].name,
    })),
  );

  const recipes: LogEntry[] = CRAFTING_SKILL_IDS.flatMap((skill) =>
    CRAFTING[skill].recipes
      .filter((r) => r.inputs.every((i) => has.has(i.itemId)))
      .map((r) => ({
        key: masteryKey(skill, r.id),
        name: ITEMS[r.outputId]?.name ?? r.name,
        sprite: r.sprite,
        done: mastered(masteryKey(skill, r.id)),
        note: SKILLS[skill].name,
      })),
  );

  const buildings: LogEntry[] = BUILDINGS.flatMap((b) =>
    Array.from({ length: BUILDING_LEVELS }, (_, i) => ({
      key: `building:${b.id}:${i + 1}`,
      name: b.name,
      sprite: buildingSprite(b.id, i + 1),
      done: state.stats.campBuilt[b.id] > i,
      note: `Level ${i + 1}`,
    })),
  );

  const towns: LogEntry[] = TOWNS.map((t) => ({
    key: `town:${t.id}`,
    name: t.name,
    sprite: t.art,
    done: state.stats.townsReached.includes(t.id),
    note: `Exploration ${t.unlockLevel}`,
  }));

  const tools: LogEntry[] = GATHERING_SKILL_IDS.flatMap((skill) =>
    Array.from({ length: TOOL_TIERS }, (_, i) => ({
      key: `tool:${skill}:${i + 1}`,
      name: toolName(skill, i + 1),
      sprite: toolSprite(skill, i + 1),
      done: state.stats.toolsOwned[skill] > i,
      note: SKILLS[skill].name,
    })),
  );

  const growing: LogEntry[] = [
    ...CROPS.map((c) => ({ key: masteryKey('farming', c.id), name: c.name, sprite: c.sprite, note: SKILLS.farming.name })),
    ...ANIMALS_RAISED.map((a) => ({ key: masteryKey('husbandry', a.id), name: a.name, sprite: a.sprite, note: SKILLS.husbandry.name })),
  ].map((e) => ({ ...e, done: mastered(e.key) }));

  const planets: LogEntry[] = PLANETS.map((p) => ({
    key: masteryKey('astrology', p.id),
    name: p.name,
    sprite: p.sprite,
    done: mastered(masteryKey('astrology', p.id)),
    note: p.skills.map((s) => SKILLS[s].name).join(', '),
  }));

  const constellations: LogEntry[] = CLASSES.map((c) => {
    const have = starCount(state, c.id);
    return { key: `class:${c.id}`, name: `The ${c.constellation}`, sprite: c.sprite, done: have === c.stars.length, note: `${c.name} level ${classLevel(state, c.id)} · ${have} / ${c.stars.length} upgrades` };
  });

  const spells: LogEntry[] = SPELLS.map((sp) => ({
    key: spellMasteryKey(sp.id),
    name: sp.name,
    sprite: sp.sprite,
    done: mastered(spellMasteryKey(sp.id)),
    note: sp.kind === 'attack' ? 'Attack spell' : 'Support spell',
  }));

  const items: LogEntry[] = ITEM_ORDER.filter((id) => has.has(id)).map((id) => {
    const def = ITEMS[id];
    return { key: `item:${id}`, name: def.name, sprite: def.sprite, done: state.itemsSeen.includes(id), note: '' };
  });

  const achievements: LogEntry[] = ACHIEVEMENTS.map((a) => ({
    key: `achievement:${a.id}`,
    name: a.name,
    sprite: a.icon,
    done: state.achievements.includes(a.id),
    note: `${plural(a.coins, 'coin')}`,
  }));

  return [
    { id: 'areas', title: 'Areas', goal: 'Charted, and its boss beaten', entries: areas },
    { id: 'enemies', title: 'Enemies', goal: 'Defeated at least once', entries: enemies },
    { id: 'towns', title: 'Towns', goal: 'Reached at least once', entries: towns },
    { id: 'spots', title: 'Gathering spots', goal: 'Gathered (or robbed) at least once', entries: spots },
    { id: 'tools', title: 'Tools', goal: 'Bought at least once, or a better one', entries: tools },
    { id: 'recipes', title: 'Recipes', goal: 'Crafted at least once', entries: recipes },
    { id: 'camp', title: 'Camp', goal: 'Built at least once, in any life', entries: buildings },
    { id: 'growing', title: 'Crops and animals', goal: 'Harvested or raised at least once', entries: growing },
    { id: 'planets', title: 'Planets', goal: 'Studied at least once', entries: planets },
    { id: 'constellations', title: 'Constellations', goal: 'All five upgrades bought', entries: constellations },
    { id: 'spells', title: 'Spells', goal: 'Cast at least once', entries: spells },
    { id: 'items', title: 'Items', goal: 'Obtained at least once', entries: items },
    { id: 'achievements', title: 'Achievements', goal: 'Earned', entries: achievements },
  ];
}

/** Done and total across every section. */
export function completionTotals(sections: LogSection[]): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const s of sections) {
    total += s.entries.length;
    done += s.entries.filter((e) => e.done).length;
  }
  return { done, total };
}
