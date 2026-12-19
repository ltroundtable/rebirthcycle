// The camp as a picture: the fire, the hero beside it, every building that stands and the animals in the pens. The Explore page
// shows it whenever the hero isn't exploring, and the Construction page shows it above the buildings.

import type { SpriteId } from '../../art/spriteData';
import { sprite } from '../../art/sprites';
import { buildingLevel } from '../../game/buildings';
import { BUILDING_IDS, buildingSprite, type BuildingId } from '../../game/data/construction';
import type { ExploreAreaDef } from '../../game/data/exploration';
import { RAISED_BY_ID } from '../../game/data/growing';
import { penCount } from '../../game/growing';
import type { GameState } from '../../game/state';
import { h } from '../dom';

const SPRITE_PX = 48;
const CELL_PX = 96;

/** Scenery strip: two identical halves so it can scroll forever. The first `clear` cells of it stay empty. */
export function sceneryLayer(area: ExploreAreaDef, clear = 0): HTMLElement {
  const cells: HTMLElement[] = [];
  for (let half = 0; half < 2; half++) {
    for (let i = 0; i < 8; i++) {
      const empty = half === 0 && i < clear;
      cells.push(h('div', { class: 'scene-cell' }, empty ? null : sprite(area.scenery[i % area.scenery.length], SPRITE_PX)));
    }
  }
  return h('div', { class: 'scene-layer', 'aria-hidden': 'true' }, ...cells);
}

export function campScene(): { el: HTMLElement; render(state: GameState, area: ExploreAreaDef): void } {
  const el = h('div', { class: 'explore-scene camp-scene' });
  let shown = '';

  function render(state: GameState, area: ExploreAreaDef): void {
    const animals = state.farm.pens.slice(0, penCount(state)).flatMap((p) => (p.animalId && RAISED_BY_ID[p.animalId] ? [RAISED_BY_ID[p.animalId].sprite] : []));
    const key = `${area.id}:${BUILDING_IDS.map((id) => buildingLevel(state, id)).join('')}:${animals.join()}`;
    if (key === shown) return;
    shown = key;
    const thing = (id: SpriteId, className = '') => h('div', { class: `camp-thing ${className}` }, sprite(id, SPRITE_PX));
    const building = (id: BuildingId) => (buildingLevel(state, id) ? thing(buildingSprite(id, buildingLevel(state, id))) : null);
    const cookfire = buildingLevel(state, 'cookfire');
    const [fireA, fireB]: SpriteId[] = cookfire
      ? [buildingSprite('cookfire', cookfire), `${buildingSprite('cookfire', cookfire)}b` as SpriteId]
      : ['campfire_a', 'campfire_b'];
    const things = [
      building('garden'),
      building('lookout'),
      building('shelter') ?? thing('camp_tent'), // a thin tent until there's a Shelter
      thing('hero_sit', 'camp-hero'),
      h('div', { class: 'camp-thing camp-fire' }, sprite(fireA, SPRITE_PX, 'frame-a'), sprite(fireB, SPRITE_PX, 'frame-b')),
      building('workbench'),
      building('storehouse'),
      building('pasture'),
      building('trophy_hall'),
      ...animals.map((id) => thing(id, 'camp-animal')),
    ].filter((t) => t !== null);
    // A full camp is wider than a phone, so everything shrinks to fit (see .camp-row in style.css).
    el.style.setProperty('--camp-things', String(things.length - animals.length * 0.35));
    el.className = `explore-scene camp-scene scene-${area.id}`;
    el.replaceChildren(
      // No trees behind the camp, so everything in it stands out.
      sceneryLayer(area, Math.ceil((things.length * SPRITE_PX + SPRITE_PX) / CELL_PX)),
      h('div', { class: 'camp-row', 'aria-hidden': 'true' }, ...things),
    );
  }

  return { el, render };
}
