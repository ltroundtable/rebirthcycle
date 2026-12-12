// Original 16×16 pixel art for Rebirth Cycle.
//
// Each sprite is 16 rows of 16 characters. '.' is transparent, 'o' is the shared
// outline color, and every other character is looked up in the sprite's palette.
// Shapes ("templates") are shared and recolored, e.g. all round-canopy trees.
//
// This file has no imports and only erasable TypeScript, so the icon script in
// scripts/make-icons.mjs can load it directly with Node.

export interface SpriteDef {
  rows: readonly string[];
  palette: Readonly<Record<string, string>>;
}

const OUTLINE = '#1b1420';

function make(rows: readonly string[], palette: Record<string, string>): SpriteDef {
  return { rows, palette: { o: OUTLINE, ...palette } };
}

// ---- Tree templates: L/M/D = leaf light/mid/dark, T/t = trunk light/dark ----

const CONIFER = [
  '.......oo.......',
  '......oLMo......',
  '......oLMo......',
  '.....oLLMDo.....',
  '....oLLMMDDo....',
  '.....oLMMDo.....',
  '....oLLMMMDo....',
  '...oLLMMMMDDo...',
  '....oLMMMMDo....',
  '...oLLMMMMMDo...',
  '..oLLMMMMMMDDo..',
  '.oLLMMMMMMMMDDo.',
  '.oooooooooooooo.',
  '......oTto......',
  '......oTto......',
  '.....oooooo.....',
];

const ROUND = [
  '.....oooooo.....',
  '...ooLLLMMMoo...',
  '..oLLLMMMMMMDo..',
  '.oLLMMMMMMMMDDo.',
  '.oLMMLMMMMMMMDo.',
  'oLLMMMMMMMMMMDDo',
  'oLMMMLMMMMMMMMDo',
  'oMMMMMMMMMMMMDDo',
  'oMMLMMMMMLMMDDDo',
  '.oDMMMMMMMMMDDo.',
  '..oDDMMMMMDDDo..',
  '...oooDDDDooo...',
  '......oTto......',
  '......oTto......',
  '.....oTTtto.....',
  '....oooooooo....',
];

const TALL = [
  '......oooo......',
  '.....oLLMMo.....',
  '....oLLMMMDo....',
  '...oLLMMMMMDo...',
  '...oLMMMMMMDo...',
  '..oLLMMMMMMDDo..',
  '..oLMMMMMMMMDo..',
  '..oMMMMMMMMDDo..',
  '...oDMMMMMDDo...',
  '....ooDDDDoo....',
  '......oTto......',
  '......otTo......',
  '......oTTo......',
  '......oTto......',
  '.....oTtTTo.....',
  '....oooooooo....',
];

// ---- Log template: B/b/D = bark, bark mark, bark shadow; W/R = wood, ring ----

const LOG = [
  '................',
  '................',
  '................',
  '................',
  '..ooooooooooo...',
  '.oBBBBBBBBBoWo..',
  'oBBbBBBBBBoWWWo.',
  'oBBBBBbBBBoWRWo.',
  'obBBBBBBBBoRWRo.',
  'oBBBBbBBBBoWRWo.',
  'oDDDDDDDDDoWWWo.',
  '.oDDDDDDDDDoWo..',
  '..ooooooooooo...',
  '................',
  '................',
  '................',
];

// ---- Icons ----

const AXE = [
  '.........ooo....',
  '.....oo..oHo....',
  '....oSSo.oHo....',
  '...oESSSooHo....',
  '...oESSSssHo....',
  '...oESSSssHo....',
  '...oESSsssHo....',
  '...oEsssooHo....',
  '....osso.oHo....',
  '.....oo..oho....',
  '.........oHo....',
  '.........oHo....',
  '.........oho....',
  '.........oHo....',
  '.........oHo....',
  '.........ooo....',
];

const BAG = [
  '................',
  '................',
  '......oooo......',
  '.....oBBBBo.....',
  '......oCCo......',
  '.....oBBBBo.....',
  '....oBLBBBBo....',
  '...oBLBBBBBBo...',
  '..oBLBBBBBBBBo..',
  '..oBBBBBBBBBBo..',
  '..oBBBBBBBBBDo..',
  '..oBBBBBBBBDDo..',
  '...oDBBBBBDDo...',
  '....oooooooo....',
  '................',
  '................',
];

const GEAR = [
  '................',
  '.......oo.......',
  '...oo.oGGo.oo...',
  '..oGGooGGooGGo..',
  '..oGGGGGGGGGGo..',
  '...oGGGooGgGo...',
  '.ooGGGo..oGgGoo.',
  'oGGGGo....oGggGo',
  'oGGGGo....oGggGo',
  '.ooGGGo..oGgGoo.',
  '...oGGGooGgGo...',
  '..oGGGGGGgggGo..',
  '..oGGooGgooggo..',
  '...oo.oggo.oo...',
  '.......oo.......',
  '................',
];

export const SPRITES = {
  // Trees
  tree_pine: make(CONIFER, { L: '#6fae4f', M: '#3f7d3a', D: '#25512c', T: '#8a5a3b', t: '#5e3b27' }),
  tree_birch: make(TALL, { L: '#c2e27a', M: '#8fbf4d', D: '#5b8c36', T: '#ece8dc', t: '#2b2730' }),
  tree_oak: make(ROUND, { L: '#86c75c', M: '#529b40', D: '#2f6a2f', T: '#8b5e3c', t: '#5a3a24' }),
  tree_ashwood: make(TALL, { L: '#ffc061', M: '#ef7a2e', D: '#b1402a', T: '#9a918c', t: '#5d5652' }),
  tree_ironbark: make(ROUND, { L: '#8fd0c6', M: '#46888d', D: '#2b5163', T: '#a3afc0', t: '#5f6b7d' }),

  // Logs
  log_pine: make(LOG, { B: '#8a5a3b', b: '#5e3b27', D: '#6b4430', W: '#efcf98', R: '#c99d63' }),
  log_birch: make(LOG, { B: '#ece8dc', b: '#2b2730', D: '#bdb6a6', W: '#f5e3b5', R: '#d2b77b' }),
  log_oak: make(LOG, { B: '#7b5033', b: '#4f321e', D: '#5e3c25', W: '#ddae6c', R: '#a8783f' }),
  log_ashwood: make(LOG, { B: '#9a918c', b: '#5d5652', D: '#726a66', W: '#ffc27a', R: '#e0702e' }),
  log_ironbark: make(LOG, { B: '#5f6b7d', b: '#3a4352', D: '#465063', W: '#cdd6e1', R: '#8a97a8' }),

  // Icons
  icon_axe: make(AXE, { S: '#c9d3de', s: '#8a97a8', E: '#ffffff', H: '#a0703f', h: '#6e4a28' }),
  icon_bag: make(BAG, { B: '#a87543', L: '#d29a5e', D: '#73502c', C: '#efcf98' }),
  icon_gear: make(GEAR, { G: '#b7bfcc', g: '#7d8696' }),
} satisfies Record<string, SpriteDef>;

export type SpriteId = keyof typeof SPRITES;

/** Returns a list of problems (wrong size, unknown colors). Empty means all sprites are valid. */
export function validateSprites(): string[] {
  const errors: string[] = [];
  for (const [id, def] of Object.entries(SPRITES) as [string, SpriteDef][]) {
    if (def.rows.length !== 16) errors.push(`${id}: has ${def.rows.length} rows, expected 16`);
    def.rows.forEach((row, y) => {
      if (row.length !== 16) errors.push(`${id}: row ${y} is ${row.length} wide, expected 16`);
      for (const ch of row) {
        if (ch !== '.' && !(ch in def.palette)) errors.push(`${id}: row ${y} uses unknown color '${ch}'`);
      }
    });
  }
  return errors;
}
