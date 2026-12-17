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

// ---- Mining: g/G/d = rock light/mid/dark, V/v = vein color/highlight ----

const ROCK = [
  '................',
  '................',
  '................',
  '......oooo......',
  '....oogggGoo....',
  '...ogggVGGGGo...',
  '..oggVvGGGGGGo..',
  '..ogGGVGGGvVGo..',
  '.ogGGGGGGVvGGdo.',
  '.oGGVGGGGGVGGdo.',
  '.oGvVGGGGGGGddo.',
  '.oGGGGGVGGGdddo.',
  '..oddGGvVGdddo..',
  '...oooddddooo...',
  '................',
  '................',
];

const ORE = [
  '................',
  '................',
  '................',
  '.....oooo.......',
  '...ooVgGGoo.....',
  '..oVvGGVGGGo....',
  '.oGGVGGGGvVGo...',
  '.oGGGGGVvGGGGo..',
  '.ogVvGGGGGGVdo..',
  '.oGGGGVGGGGddo..',
  '..odGGvVGGddo...',
  '...oodddddoo....',
  '.....ooooo......',
  '................',
  '................',
  '................',
];

// ---- Fishing: B/L/F = body, belly, fins; W/k = eye ----

const FISH = [
  '................',
  '................',
  '................',
  '................',
  '........ooo.....',
  '.oo....oFFFo....',
  'oFFo.ooBBBBBoo..',
  'oFFFoBBBBBBBBBo.',
  '.oFFBBBBBBBBWkBo',
  '.oFFBLLLLLLLLBBo',
  'oFFFoLLLLLLLLLo.',
  'oFFo.ooLLLLLoo..',
  '.oo....oFFo.....',
  '.........oo.....',
  '................',
  '................',
];

// ---- Gems: W/L/M/D = shine, light, mid, dark ----

const GEM = [
  '................',
  '................',
  '................',
  '................',
  '.....oooooo.....',
  '....oWLLMMDo....',
  '...oWLLLMMMDo...',
  '..oLLLLMMMDDDo..',
  '...oLLMMMMDDo...',
  '....oLMMMDDo....',
  '.....oMMDDo.....',
  '......oMDo......',
  '.......oo.......',
  '................',
  '................',
  '................',
];

// ---- Fishing treasure (one-offs) ----

const PEARL = [
  '................',
  '................',
  '................',
  '................',
  '......oooo......',
  '....ooLLLLoo....',
  '...oLWWLLLLMo...',
  '..oLWWLLLLLMMo..',
  '..oLWLLLLLLMMo..',
  '..oLLLLLLLMMDo..',
  '..oLLLLLLMMMDo..',
  '...oMLLLMMMDo...',
  '....ooMMDDoo....',
  '......oooo......',
  '................',
  '................',
];

const SEA_GLASS = [
  '................',
  '................',
  '................',
  '................',
  '.......oo.......',
  '......oWLo......',
  '.....oWLLMo.....',
  '....oLLLMMMo....',
  '...oLLLMMMMDo...',
  '....oLMMMMDDo...',
  '.....oMMMDDo....',
  '......ooooo.....',
  '................',
  '................',
  '................',
  '................',
];

const BOTTLE = [
  '................',
  '.......oo.......',
  '......oCCo......',
  '......oCCo......',
  '......oGGo......',
  '......oGGo......',
  '.....oGGGGo.....',
  '....oGWGGGGo....',
  '...oGWGPPGGGo...',
  '...oGWGPPPGGo...',
  '...oGGGPPPGGo...',
  '...oGGGGPPGGo...',
  '...oGGGGGGGGo...',
  '...odGGGGGGdo...',
  '....oooooooo....',
  '................',
];

const RING = [
  '................',
  '................',
  '................',
  '.......oo.......',
  '......oRRo......',
  '.....ooRRoo.....',
  '....oYYooYYo....',
  '...oYYo..oYYo...',
  '...oYo....oYo...',
  '...oYo....obo...',
  '...obbo..oYYo...',
  '....oYYoobYo....',
  '.....oooooo.....',
  '................',
  '................',
  '................',
];

const COMPASS = [
  '................',
  '................',
  '................',
  '......oooo......',
  '....ooYYYYoo....',
  '...oYoWWWWoYo...',
  '..oYoWWWRWWoYo..',
  '..oYWWWWRWWWYo..',
  '..oYWWWWkWWWYo..',
  '..oYWWWWNWWWYo..',
  '..oYoWWWNWWoYo..',
  '...oYoWWWWoYo...',
  '....ooYYYYoo....',
  '......oooo......',
  '................',
  '................',
];

// ---- Lucky Coin: Y/y = rim/face gold, C = embossed clover ----

const COIN = [
  '................',
  '................',
  '.....oooooo.....',
  '...ooYYYYYYoo...',
  '..oYYyyyyyyYYo..',
  '.oYyyCCyyCCyyYo.',
  '.oYyyCCCCCCyyYo.',
  'oYYyyyCCCCyyyYYo',
  'oYyyyCCCCCCyyyYo',
  'oYYyyCCyyCCyyYYo',
  '.oYyyyyyyCyyyYo.',
  '.oYYyyyyyyCyYYo.',
  '..oYYyyyyyyYYo..',
  '...ooYYYYYYoo...',
  '.....oooooo.....',
  '................',
];

// ---- Smithed gear: L/M/D = metal light/mid/dark, H/h = handle wood ----

const SWORD = [
  '................',
  '.............oo.',
  '............oLMo',
  '...........oLMDo',
  '..........oLMDo.',
  '.........oLMDo..',
  '........oLMDo...',
  '.......oLMDo....',
  '..oo..oLMDo.....',
  '..oDooLMDo......',
  '...oDDMDo.......',
  '....oHDDo.......',
  '...oHhoDDo......',
  '..oHho..oo......',
  '.oMho...........',
  '.oo.............',
];

const DAGGER = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '.........oo.....',
  '........oLMo....',
  '.......oLMDo....',
  '..oo..oLMDo.....',
  '..oDooLMDo......',
  '...oDDMDo.......',
  '....oHDDo.......',
  '...oHhoDDo......',
  '..oHho..oo......',
  '.oMho...........',
  '.oo.............',
];

// Rapier: a long, thin blade with a curved hand guard (knuckle bow) around the grip.
const RAPIER = [
  '..............oo',
  '.............oLo',
  '............oLDo',
  '...........oLDo.',
  '..........oLDo..',
  '.........oLDo...',
  '........oLDo....',
  '.......oLDo.....',
  '..oo..oLDo......',
  '..oDooLDo.......',
  '...oDDMDo.......',
  '....oHDDo.......',
  '...oHhoMDo......',
  '..oHho.oDo......',
  '.oMho.oDo.......',
  '..ooDDDo........',
];

const MACE = [
  '...........o....',
  '.........ooMoo..',
  '........oLLMMDo.',
  '.......oMLMMMDDo',
  '........oMMMDDo.',
  '.........oDDDo..',
  '........oHoo....',
  '.......oHho.....',
  '......oHho......',
  '.....oHho.......',
  '....oHho........',
  '...oHho.........',
  '..oHho..........',
  '.oDDo...........',
  '.ooo............',
  '................',
];

const CHESTPLATE = [
  '................',
  '................',
  '..ooo......ooo..',
  '.oLMMoooooooMMDo',
  '.oLMMMLLLLMMMDo.',
  '.oLMMMLMMLMMMDo.',
  '..oLMMMMMMMMDo..',
  '..oLMMMMMMMMDo..',
  '..oLMMMDDMMMDo..',
  '..oLMMMMMMMMDo..',
  '..oLMMMMMMMDDo..',
  '..oDDDDDDDDDDo..',
  '..oLMMMMMMMMDo..',
  '...oDDDDDDDDo...',
  '....oooooooo....',
  '................',
];

const BOOTS = [
  '................',
  '................',
  '................',
  '................',
  '..oooo..oooo....',
  '..oLDo..oLDo....',
  '..oLDo..oLDo....',
  '..oMDo..oMDo....',
  '..oMDo..oMDo....',
  '..oMDoo.oMDoo...',
  '..oMMMDooMMMDo..',
  '..oLLLLDoLLLLDo.',
  '..ooooooooooooo.',
  '................',
  '................',
  '................',
];

// ---- Enemies ----

const RAT = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...oo...........',
  '..oGGo.ooooooo..',
  '.oGGGGoGGGGGGGo.',
  'oWkGGGGGGGGGGGGo',
  'oPGGGGGGGGGGGGGo',
  '.ooGLLLLLLLLGGo.',
  '...oGo....oGoTo.',
  '...oo.....oo..To',
  '................',
  '................',
];

const BOAR = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '...oo...oooooo..',
  '..oBBo.oBBBBBBo.',
  '.oBBBBoBBBBBBBBo',
  'oBkBBBBBBBBBBBBo',
  'oBBBBBBBBBBBBBBo',
  'WoSSBBBBBBBBBBBo',
  '.oSSoBBDDDDBBBo.',
  '..oo.oBoooooBo..',
  '.....oDo...oDo..',
  '.....oo....oo...',
  '................',
];

const HOODED = [
  '................',
  '.....oooooo.....',
  '....oHHHHHHo....',
  '...oHHHHHHHHo...',
  '...oHHoooooHHo..',
  '...oHoSkSkSoHo..',
  '...oHoSSSSSoHo..',
  '...oHHoSSSoHHo..',
  '..oCCHHoooHHCCo.',
  '.oCCCCCCCCCCCCCo',
  '.oCCCCBBBBBCCCCo',
  '.oCCCCCCCCCCCCCo',
  '..oCCCCCCCCCCCo.',
  '..oCCCCooCCCCCo.',
  '..oDDDo..oDDDo..',
  '..ooooo..ooooo..',
];

const TOAD = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '....oo....oo....',
  '...oWko..oWko...',
  '..oGGGGooGGGGo..',
  '.oGGGGGGGGGGGGo.',
  'oGGGGGGGGGGGGGGo',
  'oGMMMMMMMMMMMMGo',
  'oGGLLLLLLLLLLGGo',
  '.oGGLLLLLLLLGGo.',
  'oGGooGGGGGGooGGo',
  'ooo..oooooo..ooo',
  '................',
];

const TOAD_KING = [
  '................',
  '...o...oo...o...',
  '...oYo.oYYo.oYo.',
  '...oYYoYYYYoYYo.',
  '...oYYYYRYYYYYo.',
  '...oooooooooooo.',
  '...oWko..oWko...',
  '..oGGGGooGGGGo..',
  '.oGGGGGGGGGGGGo.',
  'oGGGGGGGGGGGGGGo',
  'oGMMMMMMMMMMMMGo',
  'oGGLLLLLLLLLLGGo',
  '.oGGLLLLLLLLGGo.',
  'oGGooGGGGGGooGGo',
  'ooo..oooooo..ooo',
  '................',
];

const LURKER = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....oo....oo....',
  '...oWko..oWko...',
  '...oGGooooGGo...',
  '..oGGGGGGGGGGo..',
  '.oGGDGGGGGGDGGo.',
  'wwwwwwwwwwwwwwww',
  'wrwwwwwrwwwwwwrw',
  'wwwwwwwwwwwwwwww',
  '................',
  '................',
];

const BAT = [
  '................',
  '................',
  '................',
  '................',
  '................',
  'o......oo......o',
  'oo....oBBo....oo',
  'oWo..oBBBBo..oWo',
  'oWWooBkBBkBooWWo',
  'oWWWWBBBBBBWWWWo',
  '.oWWWoBBBBoWWWo.',
  '..ooo.oBBo.ooo..',
  '.......oo.......',
  '................',
  '................',
  '................',
];

const GOLEM = [
  '................',
  '......oooo......',
  '.....oGGGGo.....',
  '.....oGEGEo.....',
  '.....oGGGGo.....',
  '..ooooGGGGoooo..',
  '.oGGGGGGGGGGGGo.',
  'oGGgGGGGGGGGgGGo',
  'oGGGoGGGGGGoGGGo',
  'oGGGoGGgGGGoGGGo',
  'oDDo.oGGGGo.oDDo',
  '.oo..oGGGGo..oo.',
  '.....oGooGo.....',
  '....oGGooGGo....',
  '....oooooooo....',
  '................',
];

const IMP = [
  '................',
  '................',
  '...o........o...',
  '...oo......oo...',
  '....oRRRRRRo....',
  '...oRRYRRYRRo...',
  '...oRRRRRRRRo...',
  '....oRDDDDRo....',
  '..o..oRRRRo..o..',
  '..oRooRRRRooRo..',
  '...oRRRRRRRRo...',
  '....oRRRRRRo....',
  '....oRRooRRo....',
  '...oRRo..oRRo...',
  '...oooo..oooo...',
  '................',
];

const DRAKE = [
  '................',
  '..........oo....',
  '.........oHo....',
  '......oooHHo....',
  '....ooRRRRRRo...',
  '...oRRRRRRRRRo..',
  '..oRRYkRRRRRRRo.',
  '.oRRRRRRRRRRRRRo',
  'oRRRRRRRRRRRRRRo',
  'oFoRRRRRRRRRRRRo',
  'oWWWWooRRRRRRRo.',
  '.oDDDDDoRRRRRRo.',
  '..ooooooRRRRRo..',
  '.......oRRRRo...',
  '.......oRRRRo...',
  '.......oooooo...',
];

// ---- Boss trophies ----

const BADGE = [
  '................',
  '................',
  '................',
  '....oooooooo....',
  '...oYYYYYYYYo...',
  '...oYRRRRRRYo...',
  '...oYRRYYRRYo...',
  '...oYRYYYYRYo...',
  '...oYRRYYRRYo...',
  '....oYRRRRYo....',
  '.....oYRRYo.....',
  '......oYYo......',
  '.......oo.......',
  '................',
  '................',
  '................',
];

const CROWN = [
  '................',
  '................',
  '................',
  '................',
  '...o...oo...o...',
  '..oYo.oYYo.oYo..',
  '..oYYoYYYYoYYo..',
  '..oYYYYRYYYYYo..',
  '..oYYYYYYYYYYo..',
  '..oDDDDDDDDDDo..',
  '..oooooooooooo..',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const SCALE = [
  '................',
  '................',
  '................',
  '.......oo.......',
  '......oLLo......',
  '.....oLRRMo.....',
  '....oLRRRRMo....',
  '...oLRRRRRRMo...',
  '...oRRRRRRRRo...',
  '...oRRRRRRRMo...',
  '....oRRRRRMo....',
  '.....oRRRMo.....',
  '......oMMo......',
  '.......oo.......',
  '................',
  '................',
];

// ---- Icons ----

const SWORDS = [
  'oo............oo',
  'oLo..........oLo',
  '.oLo........oLo.',
  '..oLo......oLo..',
  '...oLo....oLo...',
  '....oLo..oLo....',
  '.....oLooLo.....',
  '......oLLo......',
  '......oLLo......',
  '.....oLooLo.....',
  '..oooLo..oLooo..',
  '..oGGo....oGGo..',
  '..ooHo....oHoo..',
  '.oHo........oHo.',
  'oMo..........oMo',
  'oo............oo',
];

const ANVIL = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '.oooooooooooo...',
  'oWSSSSSSSSSSSo..',
  '.ooSSSSSSSSSSo..',
  '...ooSSSSSSoo...',
  '.....oSSSSo.....',
  '.....osSSso.....',
  '....osSSSSso....',
  '...oooooooooo...',
  '................',
  '................',
  '................',
];

const POT = [
  '................',
  '......w..w......',
  '.....w..w.......',
  '......w..w......',
  '...oooooooooo...',
  '.ooMMMMMMMMMMoo.',
  '..oMLMMMMMMMDo..',
  '..oMLMMMMMMMDo..',
  '..oMMMMMMMMMDo..',
  '..oMMMMMMMMDDo..',
  '...oDDDDDDDDo...',
  '....oooooooo....',
  '................',
  '................',
  '................',
  '................',
];

const PICKAXE = [
  '................',
  '....oooooooo....',
  '..ooSSSSSSSSoo..',
  '.oSSsoooooosSSo.',
  'oSso..oHHo..osSo',
  'oso...oHHo...oso',
  'oo....oHHo....oo',
  '......oHho......',
  '......oHHo......',
  '......ohHo......',
  '......oHHo......',
  '......oHho......',
  '......oHHo......',
  '......ohHo......',
  '......oHHo......',
  '......oooo......',
];

const ROD = [
  '................',
  '................',
  '.............R..',
  '............R.l.',
  '...........R..l.',
  '..........R...l.',
  '.........R....l.',
  '........R.....l.',
  '.......R......l.',
  '......RQ......l.',
  '.....H........l.',
  '....H........obo',
  '...H.........owo',
  '..H...........o.',
  '.H..............',
  '................',
];

const CHEST = [
  '................',
  '................',
  '................',
  '..oooooooooooo..',
  '.oWWWWWWWWWWWWo.',
  '.oWwWWWWWWWWwWo.',
  '.oMMMMMMMMMMMMo.',
  '.ooooooYYoooooo.',
  '.oWWWWoYYoWWWWo.',
  '.oWwWWWooWWWwWo.',
  '.oMMMMMMMMMMMMo.',
  '.oWWWWWWWWWWWWo.',
  '.oddddddddddddo.',
  '.oooooooooooooo.',
  '................',
  '................',
];

const HELMET = [
  '................',
  '................',
  '......oooo......',
  '....ooSSSSoo....',
  '...oSSSSSSSSo...',
  '..oSSWSSSSSSSo..',
  '..oSWSSSSSSSso..',
  '..oSSSSSSSSSso..',
  '..oSSooooooSso..',
  '..oSSo....oSso..',
  '..oSSo....oSso..',
  '..oSSSo..oSSso..',
  '..oSSSSooSSSso..',
  '...oooo..oooo...',
  '................',
  '................',
];

const BOOK = [
  '................',
  '................',
  '...oooooooooo...',
  '..oBBBBBBBBBBo..',
  '..oBYYYYYYYYBo..',
  '..oBYBBBBBBYBo..',
  '..oBYBBBBBBYBo..',
  '..oBYYYYYYYYBo..',
  '..oBBBBBBBBBBo..',
  '..oBBBBBBBBBBo..',
  '..oBBBBBBBBBBo..',
  '..oBBBBBBBBBBo..',
  '..oDPPPPPPPPPo..',
  '...ooooooooooo..',
  '................',
  '................',
];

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

const ROCK_GREY = { g: '#8d8790', G: '#6c6670', d: '#4a4550' };
const FISH_EYE = { W: '#ffffff', k: OUTLINE };

// ---- Magic (Milestone 5) ----
// Wands and staves: W/w = wood light/dark, G/g/D = gem mid/shine/dark.
const WAND = [
  '................',
  '................',
  '................',
  '................',
  '.........g..oo..',
  '...........ogGo.',
  '...........oGDo.',
  '..........oWoo..',
  '.........oWwo..g',
  '........oWwo....',
  '.......oWwo.....',
  '......oWwo......',
  '.....oWwo.......',
  '......oo........',
  '................',
  '................',
];

const STAFF = [
  '.........oooo...',
  '.......oogGGGoo.',
  '......oWoGGGDoWo',
  '......oWoGGDDoWo',
  '......owWooooWwo',
  '.......owWWWWwo.',
  '.........oWwo...',
  '........oWwo....',
  '.......oWwo.....',
  '......oWwo......',
  '.....oWwo.......',
  '....oWwo........',
  '...oWwo.........',
  '..oWwo..........',
  '.oWwo...........',
  '..oo............',
];

// Spell icons. Projectile: w = core, H/M/D = bright/mid/dark trail.
const DART = [
  '................',
  '............ooo.',
  '...........owHHo',
  '..........owHHMo',
  '.........oHHMMo.',
  '........oHMMDo..',
  '.......oMMDDo...',
  '......oMDDo.....',
  '.....oDDo.......',
  '....oDo.........',
  '...D............',
  '..D.............',
  '.D..............',
  '................',
  '................',
  '................',
];

const BOLT = [
  '.........oo.....',
  '........oYYo....',
  '.......oYYo.....',
  '......oYYoooo...',
  '.....oYYYYYYo...',
  '....ooooYYYo....',
  '.......oYYo.....',
  '......oYYo......',
  '.....oYYoooo....',
  '....oYYYYYYo....',
  '....oooYYYo.....',
  '......oYYo......',
  '.....oYo........',
  '....oYo.........',
  '....oo..........',
  '................',
];

const STAR = [
  '................',
  '........o.......',
  '.......oWo......',
  '.......oYo......',
  '.......oYo......',
  '......oYYYo.....',
  '...oooYYYYYooo..',
  '..oWYYYYWYYYYWo.',
  '...oooYYYYYooo..',
  '......oYYYo.....',
  '.......oYo......',
  '.......oYo......',
  '.......oWo......',
  '........o.......',
  '................',
  '................',
];

// Heal cross: W = shine, L/M/D = light/mid/dark.
const CROSS = [
  '................',
  '................',
  '......oooo......',
  '......oWLo......',
  '......oLLo......',
  '......oLMo......',
  '..oooooLMooooo..',
  '..oWLLLLLLLLMo..',
  '..oLMMMMMMMMDo..',
  '..oooooMDooooo..',
  '......oMDo......',
  '......oMDo......',
  '......oDDo......',
  '......oooo......',
  '................',
  '................',
];

// Leaf: L/M/D = light/mid/dark, S = stem.
const LEAF = [
  '................',
  '...........ooo..',
  '.........ooLLLo.',
  '........oLLLLMo.',
  '.......oLLLMMMo.',
  '......oLLLMMMo..',
  '.....oLLMMMDo...',
  '.....oLMMMDDo...',
  '....oLMMDDDo....',
  '....oMMDDo......',
  '...oMDDoo.......',
  '...oDoo.........',
  '..oS............',
  '.oS.............',
  '.o..............',
  '................',
];

// Sun: Y = body, W = shine, D = shade, R = rays.
const SUN = [
  '................',
  '.......RR.......',
  '..R....RR....R..',
  '...R........R...',
  '.....oooooo.....',
  '....oYYYYYYo....',
  '...oYWWYYYYYo...',
  'RR.oYWYYYYYYo.RR',
  'RR.oYYYYYYYDo.RR',
  '...oYYYYYYDDo...',
  '....oYYYYDDo....',
  '.....oooooo.....',
  '...R........R...',
  '..R....RR....R..',
  '.......RR.......',
  '................',
];

const HANDLE = { H: '#a0703f', h: '#6e4a28' };

/** Metal colors for smithed gear, one per tier. */
const METAL_PALETTES = {
  copper: { L: '#ffc08a', M: '#e08a3c', D: '#a5582a' },
  iron: { L: '#e3edf6', M: '#9fb0bf', D: '#66778a' },
  cobalt: { L: '#8fb3ff', M: '#3d6fe0', D: '#24459a' },
  moonsilver: { L: '#f5f0ff', M: '#c9b8ff', D: '#8f7fc8' },
  emberite: { L: '#ffd166', M: '#ff5a1f', D: '#b8360f' },
};
type Metal = keyof typeof METAL_PALETTES;

/** One sprite per metal for a gear shape, named like "sword_copper". */
function gearSet<T extends string>(prefix: T, rows: readonly string[], extra: Record<string, string> = {}) {
  const out = {} as Record<`${T}_${Metal}`, SpriteDef>;
  for (const metal of Object.keys(METAL_PALETTES) as Metal[]) {
    out[`${prefix}_${metal}`] = make(rows, { ...METAL_PALETTES[metal], ...extra });
  }
  return out;
}

/** Wood and gem colors for wands and staves, one per wood tier. */
const WOOD_PALETTES = {
  pine: { W: '#b07a48', w: '#7a5230', g: '#ffffff', G: '#d6d0ea', D: '#a9a0c8' },
  birch: { W: '#ece8dc', w: '#bdb6a6', g: '#ff8a9a', G: '#c0283f', D: '#7a1426' },
  oak: { W: '#8b5e3c', w: '#5e3c25', g: '#ffe08a', G: '#f2a93b', D: '#b86e14' },
  ashwood: { W: '#b0a8a2', w: '#726a66', g: '#8fb8ff', G: '#2f5fd0', D: '#1a3580' },
  ironbark: { W: '#7d8a9c', w: '#465063', g: '#d9fff4', G: '#6fe0c8', D: '#2a9c8a' },
};
type Wood = keyof typeof WOOD_PALETTES;

/** One sprite per wood for a magic weapon shape, named like "wand_pine". */
function magicSet<T extends string>(prefix: T, rows: readonly string[]) {
  const out = {} as Record<`${T}_${Wood}`, SpriteDef>;
  for (const wood of Object.keys(WOOD_PALETTES) as Wood[]) {
    out[`${prefix}_${wood}`] = make(rows, WOOD_PALETTES[wood]);
  }
  return out;
}

/** Helmets reuse the helmet icon shape: S = mid, s = dark, W = shine. */
function helmetSet() {
  const out = {} as Record<`helmet_${Metal}`, SpriteDef>;
  for (const metal of Object.keys(METAL_PALETTES) as Metal[]) {
    const p = METAL_PALETTES[metal];
    out[`helmet_${metal}`] = make(HELMET, { S: p.M, s: p.D, W: p.L });
  }
  return out;
}

// ---- Exploring (v0.9.0): the walking hero, events and scenery ----

const HERO_UPPER = [
  '................',
  '.....ooooo......',
  '....oHHHHHo.....',
  '...oHHHHHHHo....',
  '...oHHSSSSSo....',
  '...oHSSSSkSo....',
  '...oHSSSSSSo....',
  '....oSSSSSo.....',
  '...ootTTTToo....',
  '..oSotTTTToSo...',
  '..oSotBBBBoSo...',
  '...ootTTTToo....',
];

const HERO_WALK_A = [
  ...HERO_UPPER,
  '....oPPoPPo.....',
  '...oPPo.oPPo....',
  '...obbo.obbo....',
  '..oobbo.obboo...',
];

const HERO_WALK_B = [
  ...HERO_UPPER,
  '.....oPPPo......',
  '.....oPPPo......',
  '.....obbbo......',
  '....oobbboo.....',
];

const MAP = [
  '................',
  '.oooooooooooooo.',
  '.oPPPPpPPPPpPPo.',
  '.oPRPPpPPPPpPPo.',
  '.oPPPPpPPPPpPPo.',
  '.oPPPRpPPPPpPPo.',
  '.oPPPPpPPPPpPPo.',
  '.oPPPPpRPPPpPPo.',
  '.oPPPPpPPPPpPPo.',
  '.oPPPPpPPRPpPPo.',
  '.oPPPPpPPPXpXPo.',
  '.oPPPPpPPPPXPPo.',
  '.oPPPPpPPPXpXPo.',
  '.oPPPPpPPPPpPPo.',
  '.oooooooooooooo.',
  '................',
];

const SHRINE = [
  '................',
  '.......oo.......',
  '....g.oWYo.g....',
  '......oYYo......',
  '.......oo.......',
  '....oooooooo....',
  '....oSSSSSSo....',
  '.....oSsSSo.....',
  '.....oSsSSo.....',
  '.....oSsSSo.....',
  '.....oSsSSo.....',
  '.....oSsSSo.....',
  '....oSSSSSSo....',
  '...oSSSSSSSSo...',
  '...oDDDDDDDDo...',
  '...oooooooooo...',
];

const GRAVE = [
  '................',
  '.....oooooo.....',
  '....oSSSSSSo....',
  '...oSSSDDSSso...',
  '...oSSSDDSSso...',
  '...oSDDDDDDso...',
  '...oSSSDDSSso...',
  '...oSSSDDSSso...',
  '...oSSSSSSSso...',
  '...oSSsSSSSso...',
  '...oSSSSSSmso...',
  '...omSSSSmmso...',
  '..goSSSSSSssog..',
  '.gGooooooooooGg.',
  'gGGGgGGGGgGGGgGG',
  'dddddddddddddddd',
];

const TRAP = [
  '................',
  '................',
  '................',
  '................',
  '...o....o....o..',
  '..oWo..oWo..oWo.',
  '..oMo..oMo..oMo.',
  '.oWMMooWMMooWMMo',
  '.oMMMooMMMooMMMo',
  'oooooooooooooooo',
  'oPPPPPPPPPPPPPPo',
  'oPpPPPPpPPPPpPPo',
  'oooooooooooooooo',
  '................',
  '................',
  '................',
];

const REEDS = [
  '........o.......',
  '..o....oBo......',
  '.oBo...oBo......',
  '.oBo...oBo..o...',
  '.oBo...oBo.oBo..',
  '.oBo....G..oBo..',
  '..G.....G..oBo..',
  '..G.....G...G...',
  '..G..G..G...G...',
  '..G..G..G..GG.G.',
  '.GG..GG.G..G..G.',
  '..G.G.GGG.GG.GG.',
  '.GGGGGGGGGGGGGG.',
  'gGGGGGGGGGGGGGGg',
  'wWwWwWwWwWwWwWwW',
  'WwWwWwWwWwWwWwWw',
];

const STALAGMITE = [
  '................',
  '................',
  '.....o..........',
  '....oLo.........',
  '....oLo.........',
  '...oLMo.....o...',
  '...oLMo....oLo..',
  '..oLMMDo...oLo..',
  '..oLMMDo..oLMDo.',
  '.oLMMMDo..oLMDo.',
  '.oLMMMDDo.oLMDDo',
  'oLLMMMMDooLMMMDo',
  'oLMMYMMDDoLMMMDo',
  'oLMMMMMMDoLMYMDo',
  'oooooooooooooooo',
  '................',
];

// Camp (v0.11.0): the hero sitting by the fire, the fire's two frames and a tent.
const HERO_SIT = ['................', '................', ...HERO_UPPER.slice(1), '...oPPPPPPPo....', '...oPPPPPPbbo...', '...oooooooooo...'];

const CAMPFIRE_A = [
  '................',
  '................',
  '................',
  '.......Y........',
  '......YY........',
  '......YOY.......',
  '.....YOOY..Y....',
  '.....YORY..Y....',
  '....YORRYOYY....',
  '....YORRROY.....',
  '.....YRRROY.....',
  '...LLYRRRYLL....',
  '..LLLLYYYLLLL...',
  '..oLLLLLLLLLo...',
  '...ooooooooo....',
  '................',
];

const CAMPFIRE_B = [
  '................',
  '................',
  '................',
  '........Y.......',
  '........YY......',
  '.......YOY......',
  '....Y..YOOY.....',
  '....Y..YROY.....',
  '....YYOYRROY....',
  '.....YORRROY....',
  '.....YORRRY.....',
  '...LLYRRRYLL....',
  '..LLLLYYYLLLL...',
  '..oLLLLLLLLLo...',
  '...ooooooooo....',
  '................',
];

const TENT = [
  '................',
  '.......oo.......',
  '......oCco......',
  '......oCco......',
  '.....oCCcco.....',
  '.....oCCcco.....',
  '....oCCCccco....',
  '....oCCCDcco....',
  '...oCCCDDDcco...',
  '...oCCCDDDcco...',
  '..oCCCDDDDDcco..',
  '..oCCCDDDDDcco..',
  '.oCCCCDDDDDccco.',
  '.oCCCCDDDDDccco.',
  'oooooooooooooooo',
  '................',
];

// Attribute icons (v0.12.0): a fist, a feather, a heart, an eye and an owl.

const FIST = [
  '................',
  '................',
  '...oo.oo.oo.oo..',
  '..oSSoSSoSSoSSo.',
  '..oSSoSSoSSoSSo.',
  '..oSDoSDoSDoSDo.',
  '.ooooooooooooSo.',
  '.oSSSSSSSSSSoSo.',
  '.oSSSSSSSSDDoSo.',
  '..ooooooooooSSo.',
  '..oSSSSSSSSSSDo.',
  '..oSSSSSSSSSDDo.',
  '...oSSSSSSSDDo..',
  '...oBBBBBBBBBo..',
  '...oBbBbBbBbBo..',
  '...ooooooooooo..',
];

const FEATHER = [
  '................',
  '...........ooo..',
  '.........ooWWWo.',
  '........oWWWQwo.',
  '.......oWWWQwwo.',
  '......oWWWQwwo..',
  '.....oWWWQwwo...',
  '....oWWWQwwo....',
  '...oWWWQwwo.....',
  '...oWWQwwo......',
  '..oWWQwwo.......',
  '..oWQwoo........',
  '.oQQoo..........',
  '.oQo............',
  '.oo.............',
  '................',
];

const HEART = [
  '................',
  '................',
  '...ooo....ooo...',
  '..oRRRo..oRRRo..',
  '.oRWWRRooRRRRRo.',
  '.oRWRRRRRRRRRro.',
  '.oRRRRRRRRRRRro.',
  '.oRRRRRRRRRRRro.',
  '..oRRRRRRRRRro..',
  '...oRRRRRRRro...',
  '....oRRRRRro....',
  '.....oRRRro.....',
  '......oRro......',
  '.......oo.......',
  '................',
  '................',
];

const EYE = [
  '................',
  '................',
  '................',
  '................',
  '......oooo......',
  '....ooWWWWoo....',
  '..ooWWoBBoWWoo..',
  '.oWWWoBHBBoWWWo.',
  'oWWWWoBKKBoWWWWo',
  '.oWWWoBBBBoWWWo.',
  '..ooWWoBBoWWoo..',
  '....ooWWWWoo....',
  '......oooo......',
  '................',
  '................',
  '................',
];

const OWL = [
  '................',
  '..oo........oo..',
  '..oBo......oBo..',
  '..oBBooooooBBo..',
  '..oBBBBBBBBBBo..',
  '..oBWWWBBWWWBo..',
  '..oBWKWBBWKWBo..',
  '..oBWWWYYWWWBo..',
  '..oBBBBYYBBBBo..',
  '..obLLLLLLLLbo..',
  '..obLlLlLlLlbo..',
  '..obLLLLLLLLbo..',
  '...obLlLlLlbo...',
  '....obbbbbbo....',
  '.....oYooYo.....',
  '................',
];

// Foraging and Alchemy (v0.13.0): herbs, toxic plants, forage spots, potions, poisons and the skill icons.

const HERB = [
  '................',
  '......oooo......',
  '.....oFFFFo.....',
  '....oFFffFFo....',
  '....oFfWWfFo....',
  '....oFFffFFo....',
  '.....oFFFFo.....',
  '......oSSo......',
  '..ooo.oSSo.ooo..',
  '.oLLLooSSooLLLo.',
  '.oLllLoSSoLllLo.',
  '..oLLLLSSLLLLo..',
  '...ooooSSoooo...',
  '......oSSo......',
  '......oSSo......',
  '.......oo.......',
];

const TOADSTOOL = [
  '................',
  '................',
  '.....oooooo.....',
  '...ooCCCCCCoo...',
  '..oCCWCCCCWCCo..',
  '.oCCCCCCWCCCCCo.',
  '.oCWCCCCCCCCWCo.',
  '.oCCCCCCCCCCCCo.',
  '..oocccccccccoo.',
  '....ooSSSSoo....',
  '.....oSSSSo.....',
  '.....oSsSSo.....',
  '.....oSsSSo.....',
  '....oSSsSSSo....',
  '....oooooooo....',
  '................',
];

const FORAGE_BUSH = [
  '................',
  '................',
  '................',
  '......oooo......',
  '....ooGGGGoo....',
  '...oGGFGGGGGo...',
  '..oGGFfFGGGgGo..',
  '..oGGGFGGGFGgo..',
  '.oGGgGGGGFfFGgo.',
  '.oGGGGgGGGFGGgo.',
  '.oGFGGGGgGGGggo.',
  '.oFfFGgGGGGgggo.',
  '..oFGGGGGGgggo..',
  '...oooooooooo...',
  '.DDDDDDDDDDDDDD.',
  '................',
];

const FLASK = [
  '................',
  '......oooo......',
  '......oKko......',
  '......oGGo......',
  '......oGGo......',
  '.....oGGGGo.....',
  '....oGLLLLGo....',
  '...oLLLLLLLLo...',
  '..oLLHLLLLLLLo..',
  '..oLHLLLLLLLlo..',
  '..oLLLLLLLLLlo..',
  '..oLLLLLLLLllo..',
  '...oLLLLLLllo...',
  '....ooLLLLoo....',
  '......oooo......',
  '................',
];

const VIAL = [
  '................',
  '.......oo.......',
  '......oKKo......',
  '......oKko......',
  '......oGGo......',
  '.....oGGGGo.....',
  '.....oPPPPo.....',
  '.....oPHPPo.....',
  '.....oPHPpo.....',
  '.....oPWWpo.....',
  '.....oPWWpo.....',
  '.....oPPPpo.....',
  '.....oPPppo.....',
  '.....oPPppo.....',
  '......oooo......',
  '................',
];

const BASKET = [
  '................',
  '................',
  '.....ooo.oo.....',
  '....oLLLoLLo....',
  '...oLlLLLLlLo...',
  '..oLLFfLLLLLLo..',
  '.oooooooooooooo.',
  '.oBbBbBbBbBbBbo.',
  '..oBbBbBbBbBbo..',
  '..obBbBbBbBbBo..',
  '..oBbBbBbBbBbo..',
  '...obBbBbBbBo...',
  '...oBbBbBbBbo...',
  '....oooooooo....',
  '................',
  '................',
];

// Hunting, Leatherworking and Tailoring (v0.14.0): animals, hides, fur, meat, fibres, cloth and leather armor.

const PAW = [
  '................',
  '....oo....oo....',
  '...oPPo..oPPo...',
  '...oPPo..oPPo...',
  '.oo.oo....oo.oo.',
  'oPPo........oPPo',
  'oPPo..oooo..oPPo',
  '.oo..oPPPPo..oo.',
  '....oPPPPPPo....',
  '...oPPPPPPPPo...',
  '...oPPPPPPPPo...',
  '...oPPPPPPPPo...',
  '....oPPooPPo....',
  '.....oo..oo.....',
  '................',
  '................',
];

const HARE = [
  '................',
  '..oo.oo.........',
  '.oLo.oLo........',
  '.oLo.oLo........',
  '.oFooFo.........',
  '.oFFFFFo........',
  'oFKFFFFFoo......',
  'oFFFFFFFFFoo....',
  '.ooFFFFFFFFFo...',
  '..oFFFFFFFFFFo..',
  '..oFFFFFFFFFFWo.',
  '..oFFFFFFFFFFWo.',
  '..oFFFFFFFFFFo..',
  '...oFFoooFFFo...',
  '...oooo..oooo...',
  '................',
];

const OTTER = [
  '................',
  '................',
  '................',
  '................',
  '..ooo...........',
  '.oFFFo..........',
  'oFKFFFooooo.....',
  'oFFFFFFFFFFoo...',
  '.oWWFFFFFFFFFoo.',
  '..oWWFFFFFFFFFFo',
  '..oFFFFFFFFFFFFo',
  '...oFFo....oFFo.',
  '...ooo.....ooo..',
  '................',
  '................',
  '................',
];

const FOX = [
  '................',
  '..o...o.........',
  '..oo.oo.........',
  '..oFoFo.........',
  '.oFFFFFo........',
  '.oFKFFKFo.......',
  '.oFWWWFFo.......',
  '..oWNWWo........',
  '..oFWWFFoo......',
  '..oFFFFFFFo.....',
  '.oFFFFFFFFFo.oo.',
  '.oFFFFFFFFFoTTo.',
  '.oFFFFFFFFFFTTWo',
  '..oFoFFFoFoTWWo.',
  '..oo.ooo.oo.ooo.',
  '................',
];

const HIDE = [
  '................',
  '..oo........oo..',
  '.oHHo......oHHo.',
  '.oHHHooooooHHHo.',
  '..oHHHHHHHHHHo..',
  '..oHhHHHHHHhHo..',
  '...oHHHHHHHHo...',
  '...oHHhHHhHHo...',
  '...oHHHHHHHHo...',
  '...oHHHHHHHHo...',
  '..oHHHHHHHHHHo..',
  '..oHhHHHHHHhHo..',
  '.oHHHooooooHHHo.',
  '.oHHo......oHHo.',
  '..oo........oo..',
  '................',
];

const FUR_TUFT = [
  '................',
  '................',
  '................',
  '.....oooooo.....',
  '...ooFFFFFFoo...',
  '..oFFFWFFFFFFo..',
  '.oFFWFFFFFFfFFo.',
  '.oFFFFFFfFFFFFo.',
  'oFFfFFFFFFFFfFFo',
  'oFFFFFfFFFFFFFFo',
  'oFFFFFFFFFfFFFFo',
  '.oFFfFFFFFFFFfo.',
  '.oFFFFFFfFFFFFo.',
  '..oFFFFFFFFFFo..',
  '...oooooooooo...',
  '................',
];

const MEAT = [
  '................',
  '................',
  '................',
  '................',
  '......oooo......',
  '....ooMMMMoo....',
  '...oMMMWMMMMo...',
  '..oMMMWWMMMMMo..',
  '..oMMMMMMMWMMo..',
  '.oMMMMMMMWWMMMo.',
  '.oMmMMMMMMMMMmo.',
  '..oMmMMMMMMMmo..',
  '...ommMMMMmmo...',
  '....oooooooo....',
  '................',
  '................',
];

const FIBRE = [
  '................',
  '.....oooooo.....',
  '....oFfFfFfo....',
  '....oFfFfFfo....',
  '....oFfFfFfo....',
  '...oFfFfFfFfo...',
  '...oFfFfFfFfo...',
  '...oTTTTTTTTo...',
  '...oTTTTTTTTo...',
  '...oFfFfFfFfo...',
  '..oFfFfFfFfFfo..',
  '..oFfFfFfFfFfo..',
  '.oFfFfFfFfFfFfo.',
  '.oFfFfFfFfFfFfo.',
  '.oooooooooooooo.',
  '................',
];

const HOOD = [
  '................',
  '......oooo......',
  '....ooCCCCoo....',
  '...oCCCCCCCCo...',
  '..oCCCCCCCCCCo..',
  '..oCCCooooCCCo..',
  '.oCCCooooooCCCo.',
  '.oCCooooooooCCo.',
  '.oCCooooooooCCo.',
  '.oCCooooooooCCo.',
  '.oCCCooooooCCCo.',
  '.oCCCCooooCCCCo.',
  'oCTCCCCCCCCCCTCo',
  'oCTTCCCCCCCCTTCo',
  '.oooooooooooooo.',
  '................',
];

const SHOES = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..oooo..oooo....',
  '..oTTo..oTTo....',
  '..oCCo..oCCo....',
  '..oCCoo.oCCoo...',
  '..oCCCCooCCCCo..',
  '..oSSSSooSSSSo..',
  '..oooooooooooo..',
  '................',
  '................',
  '................',
];

const ROBE = [
  '................',
  '.....oooooo.....',
  '...ooCCTTCCoo...',
  '..oCCCCTTCCCCo..',
  '.oCCoCCTTCCoCCo.',
  'oCCo.oCTTCo.oCCo',
  'oCCo.oCTTCo.oCCo',
  'oCCo.oCTTCo.oCCo',
  '.oo..oCTTCo..oo.',
  '.....oCTTCo.....',
  '....oCCTTCCo....',
  '....oCCTTCCo....',
  '...oCCCTTCCCo...',
  '...oCCCTTCCCo...',
  '...oooooooooo...',
  '................',
];

const SPOOL = [
  '................',
  '................',
  '...oooooooooo...',
  '...oWWWWWWWWo...',
  '...oooooooooo...',
  '....oTTTTTTo....',
  '....oTtTtTTo....',
  '....oTTTTTTo....',
  '....oTtTtTTo....',
  '....oTTTTTTo....',
  '....oTtTtTTo....',
  '...oooooooooo...',
  '...oWWWWWWWWo...',
  '...oooooooooo...',
  '................',
  '................',
];

// Woodworking and Wisdom weapons (v0.15.0): bows, clubs, spears, shields, scepters, crooks and a saw.

const SHORTBOW = [
  '................',
  '........ooo.....',
  '.......oWWso....',
  '......oWwoso....',
  '.....oWwo.so....',
  '.....oWo..so....',
  '....oWwo..so....',
  '....oTTo..so....',
  '....oTTo..so....',
  '....oWwo..so....',
  '.....oWo..so....',
  '.....oWwo.so....',
  '......oWwoso....',
  '.......oWWso....',
  '........ooo.....',
  '................',
];

const LONGBOW = [
  '.......ooo......',
  '......oWWso.....',
  '.....oWwoso.....',
  '....oWwo.so.....',
  '...oWwo..so.....',
  '...oWo...so.....',
  '..oWwo...so.....',
  'omaTTaaaaaaffo..',
  '..oTTo...so.....',
  '..oWwo...so.....',
  '...oWo...so.....',
  '...oWwo..so.....',
  '....oWwo.so.....',
  '.....oWwoso.....',
  '......oWWso.....',
  '.......ooo......',
];

const CLUB = [
  '................',
  '.........oooo...',
  '........oWWWWo..',
  '.......oWWWWwwo.',
  '.......oWWkWwwo.',
  '.......oWWWWwwo.',
  '......oWWWkwwo..',
  '.....oWWWwwwo...',
  '.....oWWwwoo....',
  '....oWWwoo......',
  '...oWWwo........',
  '...oWwo.........',
  '..oTTo..........',
  '.oTTo...........',
  '.ooo............',
  '................',
];

const SPEAR = [
  '............oooo',
  '...........oMMmo',
  '..........oMMmmo',
  '..........oMmmo.',
  '..........oTmo..',
  '.........oTToo..',
  '........oWwo....',
  '.......oWwo.....',
  '......oWwo......',
  '.....oWwo.......',
  '....oWwo........',
  '...oWwo.........',
  '..oWwo..........',
  '.oWwo...........',
  'oWwo............',
  'ooo.............',
];

const WOOD_SHIELD = [
  '................',
  '....oooooooo....',
  '..ooWWWWWWWWoo..',
  '..oWWwWWWWwWWo..',
  '.oWWWwWWWWwWWWo.',
  '.oWWWwWWWWwWWWo.',
  '.oWWWwoMMowWWWo.',
  '.oWWWwoMmowWWWo.',
  '.oWWWwoMmowWWWo.',
  '.oWWWwWooWwWWWo.',
  '.oWWWwWWWWwWWWo.',
  '..oWWwWWWWwWWo..',
  '..oWWwWWWWwWWo..',
  '...oWwWWWWwWo...',
  '....ooWWWWoo....',
  '......oooo......',
];

const SCEPTER = [
  '................',
  '..........ooo...',
  '.........oGGGo..',
  '........oGgGGDo.',
  '........oGGGDDo.',
  '........oYGDDYo.',
  '.......oYYoYYo..',
  '.......oWYYoo...',
  '......oWwoo.....',
  '.....oWwo.......',
  '....oWwo........',
  '...oWwo.........',
  '..oWwo..........',
  '..ooo...........',
  '................',
  '................',
];

const CROOK = [
  '.......ooooo....',
  '......oWWWWWo...',
  '.....oWWwwwWWo..',
  '.....oWwooooWwo.',
  '.....oWwo..oWwo.',
  '.....oWwo..oWwo.',
  '......oo..oWWwo.',
  '.........oWWwo..',
  '........oGWwo...',
  '.......oWGwo....',
  '......oWWwo.....',
  '.....oWwwo......',
  '....oWwo........',
  '...oWwo.........',
  '..oWwo..........',
  '..ooo...........',
];

const SAW = [
  '................',
  '................',
  '................',
  '.........ooooooo',
  'ooooooooooHHHHHo',
  'oBBBBBBBBoHHoHHo',
  'oBBBBBBBBoHHoHHo',
  'oBBBBBBBBoHHoHHo',
  '.oBBBBBBBoHHoHHo',
  '..obbbbbboHHHHHo',
  '..oboboboooooooo',
  '...o.o.o........',
  '................',
  '................',
  '................',
  '................',
];

/** One sprite per wood for a carved shape: the wood's own colors plus the shape's extras. */
function woodSet<T extends string>(prefix: T, rows: readonly string[], extra: Record<string, string>) {
  const out = {} as Record<`${T}_${Wood}`, SpriteDef>;
  for (const wood of Object.keys(WOOD_PALETTES) as Wood[]) {
    out[`${prefix}_${wood}`] = make(rows, { W: WOOD_PALETTES[wood].W, w: WOOD_PALETTES[wood].w, ...extra });
  }
  return out;
}

// ---- Extracting and Jewelcrafting: W/L/M/D = stone or magic, A/B/C = metal light to dark ----

const JEWEL_RING = [
  '................',
  '.....oooooo.....',
  '....oWLLMMDo....',
  '....oLLMMDDo....',
  '.....oLMMDo.....',
  '......oMDo......',
  '.....oooooo.....',
  '....oAABBBBo....',
  '...oAAooooBBo...',
  '..oAAo....oBBo..',
  '..oABo....oBCo..',
  '..oABo....oBCo..',
  '..oABBo..oBBCo..',
  '...oBBBooBBCo...',
  '....oBBBBCCo....',
  '.....oooooo.....',
];

const AMULET = [
  '................',
  '.....oooooo.....',
  '...ooAAAAAAoo...',
  '..oAAooooooAAo..',
  '..oAo......oAo..',
  '..oAo......oAo..',
  '..oAAo....oAAo..',
  '...oAAo..oAAo...',
  '....oAAooAAo....',
  '.....oBBBBo.....',
  '....oBWLLMBo....',
  '....oBLLMMBo....',
  '....oBLMMDBo....',
  '....oBMMDDBo....',
  '.....oCCCCo.....',
  '......oooo......',
];

const ESSENCE_JAR = [
  '................',
  '.....oooooo.....',
  '.....oKKKKo.....',
  '.....okkkko.....',
  '....oooooooo....',
  '...oGGGGGGGGo...',
  '..oGGGGLGGGGGo..',
  '..oGGLLGGGLGGo..',
  '..oGLLWLGLLGGo..',
  '..oGLWWWLLLGGo..',
  '..oGLLWWWLLGGo..',
  '..oGGLLWLLGGGo..',
  '..oGGGMMMGGGGo..',
  '..oGGGGGGGGGGo..',
  '...oGGGGGGGGo...',
  '....oooooooo....',
];

const NEXUS = [
  '................',
  '..L....oo....L..',
  '......oWLo......',
  '.....oWWLLo.....',
  '.L..oWWLLLMo..L.',
  '...oWWLLLMMMo...',
  '...oWLLLMMMDo...',
  '....oLLMMMDo....',
  '.L...oLMMDo...L.',
  '......oMDo......',
  '.......oo.......',
  '....L..LL..L....',
  '..ooo.LLLL.ooo..',
  '.oGGgoLLLLoGGgo.',
  '.oGggdoooodGggo.',
  '.oooooooooooooo.',
];

/** One sprite per metal for a ring or amulet set with a stone. */
function jewelSet<T extends string>(prefix: T, rows: readonly string[], stone: Record<string, string>) {
  const out = {} as Record<`${T}_${Metal}`, SpriteDef>;
  for (const metal of Object.keys(METAL_PALETTES) as Metal[]) {
    const m = METAL_PALETTES[metal];
    out[`${prefix}_${metal}`] = make(rows, { A: m.L, B: m.M, C: m.D, ...stone });
  }
  return out;
}

const TROPHY = [
  '................',
  '...oooooooooo...',
  '.ooYYYYYYYYYYoo.',
  'oYoYYYYYYYYYYoYo',
  'oYoYYYWYYYYYYoYo',
  '.ooYYYWYYYYYYoo.',
  '...oYYYYYYYYo...',
  '....oYYYYYYo....',
  '.....oYYYYo.....',
  '......oYYo......',
  '......oyyo......',
  '.....oyyyyo.....',
  '....oDDDDDDo....',
  '....oDDDDDDo....',
  '....oooooooo....',
  '................',
];

const JOURNAL = [
  '................',
  '...oooooooooo...',
  '..oPPPPPPPPPPo..',
  '..oPkkkkkkkPPo..',
  '..oPPPPPPPPPPo..',
  '..oPkkkkkkPPPo..',
  '..oPPPPPPPPPPo..',
  '..oPkkkkkkkPPo..',
  '..oPPPPPPPPPPo..',
  '..oPkkkkkPPPPo..',
  '..oPPPPPPPPPPo..',
  '..oPkkkkkkkPPo..',
  '..oPPPPPPPPRPo..',
  '..oPPPPPPPRPRo..',
  '...oooooooooo...',
  '................',
];

// Construction (v0.18.0): stone, planks, bricks and the five camp buildings. Building colors follow the
// level: the wood, and the hide, metal or fibre of its tier.

const PLANKS = [
  '................',
  '................',
  '................',
  '..oooooooooooo..',
  '.oLLLLLLLLLLLWo.',
  '.oBBBBbBBBBBBWo.',
  '.oooooooooooooo.',
  'oLLLLLLLLLLLWo..',
  'oBBbBBBBBBBBWo..',
  'oooooooooooooo..',
  '.oLLLLLLLLLLLWo.',
  '.oBBBBBBBbBBBWo.',
  '.oooooooooooooo.',
  '................',
  '................',
  '................',
];

const STONES = [
  '................',
  '................',
  '................',
  '................',
  '......oooo......',
  '.....oLLMMo.....',
  '....oLLMMMDo....',
  '....oLMMMMDo....',
  '..oooMMMMDDooo..',
  '.oLLMooDDooLLMo.',
  'oLLMMDoooLLMMMDo',
  'oLMMMDDoLMMMMMDo',
  'oMMMMDDoMMMMMDDo',
  '.oMDDDoooMDDDDo.',
  '..oooo...ooooo..',
  '................',
];

const BRICKS = [
  '................',
  '................',
  '................',
  '................',
  '....oooooooo....',
  '...oLLLLLLLRo...',
  '...oRRRRRRRDo...',
  '...oRRRRRRRDo...',
  '.oooooooooooooo.',
  'oLLLLLLoLLLLLLRo',
  'oRRRRRDoRRRRRRDo',
  'oRRRRRDoRRRRRRDo',
  'oooooooooooooooo',
  '................',
  '................',
  '................',
];

const HAMMER = [
  '................',
  '.....ooooooo....',
  '....oSSSSSSSoo..',
  '...oSWWWWWWSSSo.',
  '...oSSSSSSSSSso.',
  '...osssssssssoo.',
  '....oooHhoooo...',
  '......oHho......',
  '......oHho......',
  '......oHho......',
  '......oHho......',
  '......oHho......',
  '......oHho......',
  '......oHho......',
  '......oooo......',
  '................',
];

// Shelter: a hide-roofed hut, then a cabin, then a house with a chimney.
const SHELTER_1 = [
  '................',
  '.......oo.......',
  '......oHHo......',
  '.....oHHhHo.....',
  '....oHHhHHHo....',
  '...oHHHHHhHHo...',
  '..oHHhHHHHHHHo..',
  '.oHHHHHHhHHHhHo.',
  'oooooooooooooooo',
  '..oBBBoDDoBBBo..',
  '..oBbBoDDoBbBo..',
  '..oBBBoDDoBBBo..',
  '..oBbBoDDoBbBo..',
  '.oRRRRoDDoRRRRo.',
  '.oooooooooooooo.',
  '................',
];

const SHELTER_2 = [
  '................',
  '................',
  '...oooooooooo...',
  '..oHHHHHHHHHHo..',
  '.oHHhHHHhHHHhHo.',
  'oHHHHHHHHHHHHHHo',
  'oooooooooooooooo',
  '.oBBBBBBBBBBBBo.',
  '.oBoooBBoooBBBo.',
  '.obowobboDobbbo.',
  '.oBoooBBoDoBBBo.',
  '.oBBBBBBoDoBBBo.',
  '.obbbbbboDobbbo.',
  '.oRRRRRRoDoRRRo.',
  '.oooooooooooooo.',
  '................',
];

const SHELTER_3 = [
  '............oo..',
  '...........oRRo.',
  '....oooooooooRo.',
  '...oHHHHHHHHoRo.',
  '..oHHhHHHhHHHoo.',
  '.oHHHHHHHHHHHHo.',
  'oHHhHHHhHHHhHHHo',
  'oooooooooooooooo',
  '.oBBBBBBBBBBBBo.',
  '.oBwwBooooBwwBo.',
  '.oBwwBoDDoBwwBo.',
  '.obbbboDDobbbbo.',
  '.oBBBBoDDoBBBBo.',
  '.oRRRRoDDoRRRRo.',
  '.oooooooooooooo.',
  '................',
];

// Cookfire: a brick hearth, an iron frame and a pot. Two frames, so the fire flickers.
const HEARTH_A = [
  '................',
  '..oooooooooooo..',
  '..oMMMMMMMMMMo..',
  '..oMooooooooMo..',
  '..oMo.oKKo.oMo..',
  '..oMooKKKKooMo..',
  '..oMooKkkKooMo..',
  '..oMo.oooo.oMo..',
  '..oMo..YO..oMo..',
  '..oMo.YOOY.oMo..',
  '..oMoYORROYoMo..',
  '.ooooYRRRRYoooo.',
  'oLLBoLLBoLLBoLBo',
  'oBBDoBBDoBBDoBDo',
  'oooooooooooooooo',
  '................',
];

const HEARTH_B = [
  '................',
  '..oooooooooooo..',
  '..oMMMMMMMMMMo..',
  '..oMooooooooMo..',
  '..oMo.oKKo.oMo..',
  '..oMooKKKKooMo..',
  '..oMooKkkKooMo..',
  '..oMo.oooo.oMo..',
  '..oMo.Y..Y.oMo..',
  '..oMo.YOY..oMo..',
  '..oMoYOROY.oMo..',
  '.ooooYORRRYoooo.',
  'oLLBoLLBoLLBoLBo',
  'oBBDoBBDoBBDoBDo',
  'oooooooooooooooo',
  '................',
];

const WORKBENCH = [
  '................',
  '................',
  '................',
  '.........oooo...',
  '..oooo...oMMo...',
  '.oSSSSo..oMmo...',
  '.ooHHoo.oMMMMo..',
  'oooooooooooooooo',
  'oLLLLLLLLLLLLLLo',
  'oBBBBbBBBBbBBBBo',
  'oooooooooooooooo',
  '.oBo........oBo.',
  '.oBooooooooooBo.',
  '.oBbbbbbbbbbbBo.',
  '.oooooooooooooo.',
  '................',
];

const STOREHOUSE = [
  '................',
  '.......oo.......',
  '.....ooTToo.....',
  '...ooTTTTTToo...',
  '.ooTTTTTTTTTToo.',
  'oTTtTTTtTTTtTTTo',
  'oooooooooooooooo',
  '.oBBBBBBBBBBBBo.',
  '.oBooooooooooBo.',
  '.oBoLLbLLbLLoBo.',
  '.oBoLLrLLrLLoBo.',
  '.oBorrrrrrrroBo.',
  '.oBoLLbLLbLLoBo.',
  '.oRQRRQRRQRRQRo.',
  '.oooooooooooooo.',
  '................',
];

const LOOKOUT = [
  '.......o........',
  '.......oFFFo....',
  '.......oFFo.....',
  '...oooooooooo...',
  '..oTTTTTTTTTTo..',
  '..oooooooooooo..',
  '...oB......Bo...',
  '..oooooooooooo..',
  '..oBbBBbBBbBBo..',
  '..oooooooooooo..',
  '...oBor..roBo...',
  '...oBorrrroBo...',
  '...oBor..roBo...',
  '...oBorrrroBo...',
  '...ooo....ooo...',
  '................',
];

// The Garden's plots: bare soil, sown, sprouting, and each vegetable nearly ripe (herbs and trees use their own sprites).
const PLOT_EMPTY = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..oooooooooooo..',
  '.oDdDDdDDdDDdDo.',
  'oDDDdDDDdDDDdDDo',
  'odDDDDdDDDDdDDDo',
  'oDDdDDDDdDDDDdDo',
  'oDDDDdDDDDdDDDDo',
  '.oooooooooooooo.',
  '................',
];

const PLOT_SOWN = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..oooooooooooo..',
  '.oDMMDDMMDDMMDo.',
  'oDMSMDMSMDMSMDDo',
  'oDDDDDDDDDDDDDDo',
  'oDDMMDDMMDDMMDDo',
  'oDMSMDMSMDMSMDDo',
  '.oooooooooooooo.',
  '................',
];

const PLOT_SPROUT = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '...oo..oo..oo...',
  '..oGGooGGooGGo..',
  '..ogGooGgoogGo..',
  '..oooooooooooo..',
  '.oDdDDdDDdDDdDo.',
  'oDDDdDDDdDDDdDDo',
  'odDDDDdDDDDdDDDo',
  'oDDdDDDDdDDDDdDo',
  'oDDDDdDDDDdDDDDo',
  '.oooooooooooooo.',
  '................',
];

const CROP_TURNIP = [
  '................',
  '................',
  '................',
  '...oo..oo..oo...',
  '..oGGooGGooGGo..',
  '.oGgGGGgGGGgGGo.',
  '.ooGgoogGoogGoo.',
  '..oWWooWWooWWo..',
  '..oPPooPPooPPo..',
  '.oDPPDDPPDDPPDo.',
  'oDDDdDDDdDDDdDDo',
  'odDDDDdDDDDdDDDo',
  'oDDdDDDDdDDDDdDo',
  'oDDDDdDDDDdDDDDo',
  '.oooooooooooooo.',
  '................',
];

const CROP_LEEK = [
  '................',
  '...oo..oo..oo...',
  '..oGGooGGooGGo..',
  '..oGgooGgooGgo..',
  '.oGGgGGGgGGGgGo.',
  '..oGgooGgooGgo..',
  '..oGgooGgooGgo..',
  '..oWwooWwooWwo..',
  '..oWwooWwooWwo..',
  '.oDWwDDWwDDWwDo.',
  'oDDDdDDDdDDDdDDo',
  'odDDDDdDDDDdDDDo',
  'oDDdDDDDdDDDDdDo',
  'oDDDDdDDDDdDDDDo',
  '.oooooooooooooo.',
  '................',
];

const CROP_PEPPER = [
  '................',
  '................',
  '....oooooooo....',
  '..ooGGgGGGgGoo..',
  '.oGGRGGGgRGGGGo.',
  '.oGGRgGGGRGGRGo.',
  '.oGgOGGRGOGGRGo.',
  '.oGGGGGRGGgGOGo.',
  '..ogGgGOGGGgGo..',
  '.oDDooTooTooDDo.',
  'oDDDdDDDdDDDdDDo',
  'odDDDDdDDDDdDDDo',
  'oDDdDDDDdDDDDdDo',
  'oDDDDdDDDDdDDDDo',
  '.oooooooooooooo.',
  '................',
];

// Seeds, vegetables, cuts of meat and meals.
const SEED_POUCH = [
  '................',
  '................',
  '....oo.oo.oo....',
  '...oSSoSSoSSo...',
  '...oSsSsSSsSo...',
  '..oooooooooooo..',
  '..oTTTTTTTTTTo..',
  '...oooooooooo...',
  '...oBLBBBBBBo...',
  '..oBLBBSSBBBBo..',
  '..oBLBSssSBBBo..',
  '..oBBBSssSBBbo..',
  '..oBBBBSSBBbbo..',
  '...oBBBBBBbbo...',
  '....oooooooo....',
  '................',
];

const TURNIP = [
  '................',
  '......oo.oo.....',
  '.....oGGoGGo....',
  '.....oGgGgGo....',
  '......oGgGo.....',
  '.....ooGGoo.....',
  '....oPPPPPPo....',
  '...oPPLPPPPPo...',
  '...oPLPPPPPPo...',
  '...oWWWWWWWWo...',
  '...oWWWWWWWwo...',
  '....oWWWWwwo....',
  '.....oWWwwo.....',
  '......owwo......',
  '.......oo.......',
  '................',
];

const LEEK = [
  '................',
  '...oo..oo..oo...',
  '..oGGooGGooGGo..',
  '..oGgGoGGoGgGo..',
  '...oGgGGGGgGo...',
  '....oGgGGgGo....',
  '.....oGGgGo.....',
  '.....oLLgLo.....',
  '.....oWLWwo.....',
  '.....oWWWwo.....',
  '.....oWWWwo.....',
  '.....oWWWwo.....',
  '.....oWWWwo.....',
  '.....oWWwwo.....',
  '......oooo......',
  '................',
];

const PEPPER = [
  '................',
  '..........oo....',
  '.........oGgo...',
  '........oGgo....',
  '......ooGGoo....',
  '.....oRRGRRo....',
  '....oRWRRRRo....',
  '....oRWRRRro....',
  '....oRRRRrro....',
  '....oRRRRro.....',
  '...oORRRrro.....',
  '...oORRrro......',
  '..oOORrro.......',
  '..oOOooo........',
  '..ooo...........',
  '................',
];

const DRUMSTICK = [
  '................',
  '........oooo....',
  '......ooMMMMo...',
  '.....oMMWMMMMo..',
  '....oMMWWMMMMo..',
  '....oMWWMMMMMo..',
  '....oMWMMMMMmo..',
  '....oMMMMMMmmo..',
  '.....oMMMMmmo...',
  '.....oMMmmoo....',
  '....oBoooo......',
  '...oBBo.........',
  '.ooBBo..........',
  'oBBBo...........',
  'oBBo............',
  '.oo.............',
];

const CHOP = [
  '................',
  '................',
  '.........ooo....',
  '....ooooFFFFo...',
  '..ooMMMMMMMMFo..',
  '.oMMMMWMMMMMMFo.',
  '.oMMMWWMMMMMMFo.',
  '.oMMMMMMMMMMMFo.',
  '.oMMMMMMMMMmmFo.',
  '..oMMMMMmmmoFo..',
  '...ooooooooBBo..',
  '.........oBBo...',
  '........oBBo....',
  '.......oBBBo....',
  '.......oBoBo....',
  '........o.o.....',
];

const STEAK = [
  '................',
  '................',
  '....oooooo......',
  '..ooMMMMMMoo....',
  '.oMMMMMMMMMMoo..',
  '.oMMFMMMMMFMMMo.',
  'oFMMMFFMMFMMMMFo',
  'oFMMMMMFFMMMMMFo',
  'oFMMMMMMMMMMMmFo',
  'oFFMMMMMMMMMmmFo',
  '.oFFFMMMMMmmFFo.',
  '..ooFFFFFFFFoo..',
  '....oooooooo....',
  '................',
  '................',
  '................',
];

const STEW = [
  '................',
  '.....w...w......',
  '......w...w.....',
  '.....w...w......',
  '................',
  '...oooooooooo...',
  '.ooSSCSSSSVSSoo.',
  'oSSVSSSCCSSSSVSo',
  'oBSSSCSSSSVSSSBo',
  'oBBBBBBBBBBBBBBo',
  'oBLBBBBBBBBBBBbo',
  '.oBLBBBBBBBBBbo.',
  '..oBBBBBBBBbbo..',
  '...oobbbbbboo...',
  '.....oooooo.....',
  '................',
];

const STEAK_PLATE = [
  '................',
  '................',
  '.....w...w......',
  '......w...w.....',
  '................',
  '....oooooooo....',
  '..ooMMMMMMRRoo..',
  '.oMMgMMgMMMRRMo.',
  '.oMMMgMMgMMMRmo.',
  'oPoMMMMMMMMmmoPo',
  'oPPoooooooooGPPo',
  'oPPPPPGGPPPPPPPo',
  '.oppPPPPPPPPppo.',
  '..oooooooooooo..',
  '................',
  '................',
];

// The Pasture's animals.
const HEN = [
  '................',
  '....ooo.........',
  '...oRRRo........',
  '..oWWWWo........',
  '..oWKWWo........',
  '.oYWWWWo...ooo..',
  '..oRWWWWoooWWo..',
  '..oRWWWWWWWWWWo.',
  '...oWWWwWWWWWWo.',
  '...oWWwwwwWWWo..',
  '...oWWWwwwWWWo..',
  '....oWWWWWWWo...',
  '.....ooooooo....',
  '......oY.oY.....',
  '.....oYYoYYo....',
  '................',
];

const GOAT = [
  '................',
  '..oo.oo.........',
  '.oHhohHo........',
  '..oHoHoo........',
  '.oFFFFFo........',
  'oFKFFFFo........',
  'oFFFFFFFoooooo..',
  '.oNFFFFFFFFFFFo.',
  '..oooFFFFFFFFFFo',
  '..oWoFFFFFFFFFFo',
  '..oWoFFFFFFFFFo.',
  '...o.oFFFFFFFFo.',
  '.....oFfo.oFfo..',
  '.....oFfo.oFfo..',
  '.....oooo.oooo..',
  '................',
];

const OX = [
  '................',
  '.oo....oo.......',
  'oHo.oo.oHo......',
  'oHHoFFoHHo......',
  '.oHFFFFHo.......',
  '..oFFFFo........',
  '.oFKFFKFooooooo.',
  '.oFFFFFFFFFFFFFo',
  '.oNNNNFFFFFFFFFo',
  '.oNkkNoFFFFFFFFo',
  '..ooooFFFFFFFFFo',
  '....oFFFFFFFFFfo',
  '....oFFfooooFFfo',
  '....oFFfo..oFFfo',
  '....ooooo..ooooo',
  '................',
];

// Farming and Husbandry icons: a sprout and a cowbell.
const SPROUT = [
  '................',
  '................',
  '...ooo....ooo...',
  '..oGGGo..oGGGo..',
  '..oGgGGooGGgGo..',
  '...ooGGGGGGoo...',
  '.....ooGGoo.....',
  '......oGGo......',
  '......oGgo......',
  '......oGgo......',
  '....oooGgooo....',
  '...oDDDDDDDDo...',
  '..oDDdDDDDdDDo..',
  '.oDDDDDdDDDDDDo.',
  '.oooooooooooooo.',
  '................',
];

const COWBELL = [
  '................',
  '.....oooooo.....',
  '....oSSSSSSo....',
  '....oSooooSo....',
  '....oSo..oSo....',
  '...oooooooooo...',
  '...oYYWYYYYyo...',
  '...oYWYYYYYyo...',
  '..oYYWYYYYYYyo..',
  '..oYWYYYYYYYyo..',
  '.oYYWYYYYYYYYyo.',
  '.oYYYYYYYYYYyyo.',
  '.oooooooooooooo.',
  '......oKKo......',
  '.......oo.......',
  '................',
];

// Garden: one raised bed, then two, then two with a scarecrow.
const GARDEN_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...oo..oo..oo...',
  '..oGGooGGooGGo..',
  '.ooGgoogGoogGoo.',
  '.oDDDDDDDDDDDDo.',
  'oLLLLLLLLLLLLLLo',
  'oBBbBBBBbBBBbBBo',
  'oooooooooooooooo',
  '................',
];

const GARDEN_2 = [
  '................',
  '................',
  '................',
  '...oo..oo..oo...',
  '..oRRooFFooRRo..',
  '.ooGgoogGoogGoo.',
  '.oDDDDDDDDDDDDo.',
  '.oLLLLLLLLLLLLo.',
  '.oooooooooooooo.',
  '..oGGooGGooGGo..',
  '.ooGgoogGoogGoo.',
  '.oDDDDDDDDDDDDo.',
  'oLLLLLLLLLLLLLLo',
  'oBBbBBBBbBBBbBBo',
  'oooooooooooooooo',
  '................',
];

const GARDEN_3 = [
  '......oooo......',
  '.....oHHHHo.....',
  '....oHHHHHHo....',
  '..oo.oSSSSo.oo..',
  '.oRRooTTTTooRRo.',
  '.ooGoTTTTTToGoo.',
  '.oDDDDoPPoDDDDo.',
  '.oLLLLLLLLLLLLo.',
  '.oooooooooooooo.',
  '..oGGooGGooGGo..',
  '.ooGgoogGoogGoo.',
  '.oDDDDDDDDDDDDo.',
  'oLLLLLLLLLLLLLLo',
  'oBBbBBBBbBBBbBBo',
  'oooooooooooooooo',
  '................',
];

// Pasture: a fence with hay behind it, then a shed, then a barn.
const PASTURE_1 = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.oo....oo....oo.',
  'oLLooooLLooooLLo',
  'oLLBBBBLLBBBBLLo',
  'oLLooooLLooooLLo',
  'oLLYYYyLLYYYyLLo',
  'oLLooooLLooooLLo',
  'oLLBBBBLLBBBBLLo',
  'oooooooooooooooo',
  '................',
];

const PASTURE_2 = [
  '................',
  '................',
  '.....oooooo.....',
  '....oTTTTTTo....',
  '...oTTtTTtTTo...',
  '..oooooooooooo..',
  '...oBBoDDoBBo...',
  '.ooBBBoDDoBBBoo.',
  'oLLooooLLooooLLo',
  'oLLBBBBLLBBBBLLo',
  'oLLooooLLooooLLo',
  'oLLYYYyLLYYYyLLo',
  'oLLooooLLooooLLo',
  'oLLBBBBLLBBBBLLo',
  'oooooooooooooooo',
  '................',
];

const PASTURE_3 = [
  '......oooo......',
  '....ooTTTToo....',
  '..ooTTtTTtTToo..',
  '.oTTtTTTTTTtTTo.',
  'oooooooooooooooo',
  '.oRRRRooooRRRRo.',
  '.oRWRRoDDoRRWRo.',
  '.oRRRRoDDoRRRRo.',
  'oLLooooLLooooLLo',
  'oLLBBBBLLBBBBLLo',
  'oLLooooLLooooLLo',
  'oLLYYYyLLYYYyLLo',
  'oLLooooLLooooLLo',
  'oLLBBBBLLBBBBLLo',
  'oooooooooooooooo',
  '................',
];

const BUILD_WOODS = [
  { L: '#c08a58', B: '#8a5a3b', b: '#5e3b27' },
  { L: '#ffffff', B: '#ddd6c4', b: '#a89e88' },
  { L: '#a8703f', B: '#7b5033', b: '#4f321e' },
];
const BUILD_METALS = [{ M: '#e08a3c', m: '#a85e24' }, { M: '#9fb0bf', m: '#66788a' }, { M: '#3d6fe0', m: '#2448a0' }];
const BUILD_HIDES = [{ H: '#c8a070', h: '#a07a4a' }, { H: '#8a6a4a', h: '#6a4e34' }, { H: '#d8783a', h: '#a0502a' }];
const BUILD_FIBRES = ['#8fb86a', '#d8c88a', '#ff8a3a'];
const BRICK_RED = { R: '#b0503a', Q: '#8a3a2a' };
const FIRE = { Y: '#ffd24a', O: '#ff9a3c', R: '#e5532b' };
const SOIL = { D: '#6a4630', d: '#54361f' };
const GREENS = { G: '#5f9a3a', g: '#3f6a2a' };

/** The camp buildings, one sprite per level (and a second fire frame for the Cookfire). */
function campSet() {
  const shelters = [SHELTER_1, SHELTER_2, SHELTER_3];
  const gardens = [GARDEN_1, GARDEN_2, GARDEN_3];
  const pastures = [PASTURE_1, PASTURE_2, PASTURE_3];
  const set = {} as Record<`camp_${'shelter' | 'garden' | 'cookfire' | 'workbench' | 'pasture' | 'storehouse' | 'lookout'}_${1 | 2 | 3}` | `camp_cookfire_${1 | 2 | 3}b`, SpriteDef>;
  ([1, 2, 3] as const).forEach((level, i) => {
    const wood = BUILD_WOODS[i];
    const metal = BUILD_METALS[i];
    set[`camp_shelter_${level}`] = make(shelters[i], { ...wood, ...BUILD_HIDES[i], ...BRICK_RED, D: '#3a2a20', w: '#ffe08a' });
    set[`camp_garden_${level}`] = make(gardens[i], { ...wood, ...SOIL, ...GREENS, R: '#e5534b', F: '#f2c14e', H: '#d8b060', S: '#f0d8b0', T: '#4a6ab0', P: '#8a5a3b' });
    set[`camp_pasture_${level}`] = make(pastures[i], { ...wood, Y: '#f2d060', y: '#c99a2e', T: '#7a5a8a', t: '#5a4068', R: '#b0483a', W: '#ffe08a', D: '#3a2a20' });
    const hearth = { ...FIRE, ...metal, L: '#c8684e', B: '#a04a36', D: '#7a3224', K: '#5a5f6b', k: '#8a90a0' };
    set[`camp_cookfire_${level}`] = make(HEARTH_A, hearth);
    set[`camp_cookfire_${level}b`] = make(HEARTH_B, hearth);
    set[`camp_workbench_${level}`] = make(WORKBENCH, { ...wood, ...metal, S: '#b7bfcc', H: '#a0703f' });
    set[`camp_storehouse_${level}`] = make(STOREHOUSE, { ...wood, ...BRICK_RED, T: '#7a5a8a', t: '#5a4068', r: BUILD_FIBRES[i] });
    set[`camp_lookout_${level}`] = make(LOOKOUT, { ...wood, T: '#7a5a8a', F: '#e5534b', r: BUILD_FIBRES[i] });
  });
  return set;
}

// ---- Towns and Thieving (v0.20.0) ----

const TRAVELLER = [
  '................',
  '.....oooooo.....',
  '....oHHHHHHo....',
  '.ooohhhhhhhhooo.',
  'oHHHHHHHHHHHHHHo',
  '.oooSSSSSSSSooo.',
  '...oSkSSSSkSo...',
  '...oSSSSSSSSooo.',
  '.oooBBBBBBBBoTto',
  'oPPoCBBBBBBCoTto',
  'oPPoCCCccCCCoTto',
  'oPPoCCCccCCCSTto',
  'oPPoCCCccCCCoTto',
  '.oooCCCccCCCoTto',
  '...obbooobbooTto',
  '...oooo.oooo.oo.',
];

const PROSPECTOR = [
  '................',
  '....oooooooo....',
  '...oHHHYYHHHo...',
  '..oHHHHYYHHHHo..',
  '..oohhhhhhhhoo..',
  '...oSkSSSSkSo...',
  '...oSSSSSSSSo...',
  '...oBBBBBBBBo...',
  '.ooCBBBBBBBBCoo.',
  'oCCCCBBBBBBCCCCo',
  'oCCoCCBBBBCCoCCo',
  'oSSoGGGGGGGGoSSo',
  '.oooGGoLLoGGooo.',
  '...oGGGGGGGGo...',
  '...obbboobbbo...',
  '...oooo.ooooo...',
];

const PILGRIM = [
  '................',
  '.....oooooo.....',
  '....oHHHHHHo....',
  '...oHHHHHHHHo.o.',
  '...oHoooooohooYo',
  '...oHoSkSkSohoOo',
  '...oHoSSSSSohoWo',
  '...oHHoSSSohhoWo',
  '..oHHHHoooHHHoWo',
  '.oHHHHHHHHHHHSWo',
  '.oHHhHHHHHHhHHoo',
  '.oHHhHHCCHHhHHo.',
  '.oHHhHCCCCHhHHo.',
  '.oHHhHHCCHHhHHo.',
  'oHHHhHHHHHHhHHHo',
  'oooooooooooooooo',
];

const NOTABLE = [
  '................',
  '....oooooooo....',
  '...oHHHHHHHHo...',
  '..oHHHHHHHHFHo..',
  '..oohhhhhhhFoo..',
  '...oSkSSSSkSo...',
  '...oSSSSSSSSo...',
  '...oSBBBBBBSo...',
  '..ooWBBBBBBWoo..',
  '.oCCWWBBBBWWCCo.',
  'oCCCYWWWWWWYCCCo',
  'oCCoCYYWWYYCoCCo',
  'oCCoCCCYYCCCoCCo',
  'oSSoCCCccCCCoSSo',
  '.oooCCCccCCCooo.',
  '...oooooooooo...',
];

const STALL = [
  '.oooooooooooooo.',
  'oAAAaaaAAAaaaAAo',
  'oAAAaaaAAAaaaAAo',
  'oAAAaaaAAAaaaAAo',
  'oAAAaaaAAAaaaAAo',
  '.ooo.oo.ooo.ooo.',
  '..oPo.oooo.oPo..',
  '..oPooHHHHooPo..',
  '..oPooSkkSooPo..',
  '..oPooSSSSooPo..',
  '.ooooCCCCCCoooo.',
  'oGGoggoGGogoGGgo',
  'oooooooooooooooo',
  'oWWWWWWWWWWWWWWo',
  'oWwWWWwWWwWWWwWo',
  'oooooooooooooooo',
];

const BANDIT_CAMP = [
  'oo..............',
  'oFooo....oo.....',
  'oFFFFoo.oCco....',
  'oFFFFFFooCcco...',
  'oFFFFoooCCcco...',
  'oFooo..oCCccco..',
  'oP.....oCCccco..',
  'oP....oCCDDccco.',
  'oP....oCCDDccco.',
  'oP...oCCDDDDccco',
  'oPoooooCDDDDccco',
  'oWwwWooCDDDDDcco',
  'oWwwWoooooooooo.',
  'oWwwWoYYYo......',
  'oWwwWoyYyo......',
  'oooooooooo......',
];

const SUNKEN_COURT = [
  '...oooooooooo...',
  '..oSSSsSSSSSSo..',
  '.oSSsSSSSSsSSSo.',
  '.oooooooooooooo.',
  '..oSSo.YY.oSSo..',
  '..oSsoYRRYoSso..',
  '..oSSoYYYYoSSo..',
  '..oSSooooooSso..',
  '..oMSoTTTToSSo..',
  '..oSSoTttToSSo..',
  '..oSsoTttToSMo..',
  '..oMMoTTTToMMo..',
  'WWoSSoTTTToSSoWW',
  'WWWWWWWWWWWWWWWW',
  'wwWWWwwwWWWWwwwW',
  'wwwwwwwwwwwwwwww',
];

const HOARD = [
  '................',
  '............oo..',
  '...........oLMo.',
  '..oo......oLMo..',
  '.oYYo....oLMo...',
  'oYRRYo.oGLMo....',
  'oYYYYo.ooGo.....',
  '.oooo.ooHooo....',
  '....ooYYYYyYo...',
  '...oYYyYYYYYYo..',
  '..oYYYYYYBYyYYo.',
  '.oYyYRYYYYYYYYo.',
  '.oYYYYYyYYYgYYYo',
  'oYYBYYYYYyYYYYyo',
  'oyyYYyyYYYyyYyyo',
  'oooooooooooooooo',
];

const GOLD_COINS = [
  '................',
  '................',
  '................',
  '......oooo......',
  '.....oYYYYo.....',
  '.....oyyyyo.....',
  '.....oYWYYo.....',
  '.oooooyyyyo.....',
  'oYYYYoYYYYooooo.',
  'oyyyyoyyyyoYYYYo',
  'oYWYYoYWYYoyyyyo',
  'oyyyyoyyyyoYWYYo',
  'oYYYYoYYYYoyyyyo',
  'oyyyyoyyyyoYYYYo',
  '.oooo.oooo.oooo.',
  '................',
];

const PADLOCK = [
  '................',
  '.....oooooo.....',
  '....oSSSSSSo....',
  '...oSSooooSSo...',
  '...oSo....oSo...',
  '...oSo....oSo...',
  '..oooooooooooo..',
  '.oYYYYYYYYYYYyo.',
  '.oYWYYYooYYYYyo.',
  '.oYWYYokkoYYYyo.',
  '.oYWYYokkoYYYyo.',
  '.oYYYYYooYYYYyo.',
  '.oYYYYYooYYYYyo.',
  '.oYYYYYYYYYYyyo.',
  '.oyyyyyyyyyyyyo.',
  '..oooooooooooo..',
];

const MASK = [
  '................',
  '................',
  '................',
  '..oooo....oooo..',
  '.oMMMMooooMMMMo.',
  'oMmMMMMMMMMMMmMo',
  'oMMooooMMooooMMo',
  'oMoWWWkookWWWoMo',
  'oMMooooMMooooMMo',
  'oMMMMMMMMMMMMMMo',
  '.oMmMMMMMMMMmMo.',
  '..oMMmMMMMmMMo..',
  '...oMMMmmMMMo...',
  '....ooMMMMoo....',
  '......oooo......',
  '................',
];

const CLOAK = [
  '................',
  '.....oooooo.....',
  '....oCCCCCCo....',
  '...oCCooooCCo...',
  '...oCokkkkoCo...',
  '...oCokkkkoCo...',
  '...ooCooooCoo...',
  '..oCCCoYYoCCCo..',
  '..oCCCCooCCCCo..',
  '.oCCCCcCCcCCCCo.',
  '.oCCCCcCCcCCCCo.',
  '.oCCCcCCCCcCCCo.',
  'oCCCCcCCCCcCCCCo',
  'oCCCcCCCCCCcCCCo',
  'oCCcCCcCCcCCcCCo',
  'oooooooooooooooo',
];

const CANDLE = [
  '.......oo.......',
  '......oYOo......',
  '......oYOo......',
  '.....oYWYOo.....',
  '......oOOo......',
  '.......oo.......',
  '.....oooooo.....',
  '....oWWWWWwo....',
  '....oWWWWWwo....',
  '....oRRRRRRo....',
  '....oWWWWWwo....',
  '....oWWWWWwo....',
  '..oooWWWWWwooo..',
  '.oDDDDDDDDDDDDo.',
  '..oddddddddddo..',
  '...oooooooooo...',
];

const SCALES = [
  '.......oo.......',
  '......oYYo......',
  '.oooooYYYYooooo.',
  'oYYYYYYyyYYYYYYo',
  '.oYoooYyyYoooYo.',
  '.oYo..oYyo..oYo.',
  'oYoYo.oYyo.oYoYo',
  'oYoYo.oYyo.oYoYo',
  'YoooY.oYyo.YoooY',
  'oGGGGooYyoooooo.',
  'oYYYYooYyooYYYYo',
  '.oYYo.oYyo.oYYo.',
  '..oo..oYyo..oo..',
  '....oooYyooo....',
  '...oYYYYyyyyo...',
  '...oooooooooo...',
];

const EGGS = [
  '................',
  '................',
  '................',
  '................',
  '......oooo......',
  '.....oWWWWo.....',
  '....oWWWWWWo....',
  '..ooWWWWWWWWo...',
  '.oLLooWWWWWwoo..',
  'oLLLLLoWWWWwoSo.',
  'oLLLLLoWWWwoSSSo',
  'oLLLLlowwwwoSSSo',
  'oLLLlloooooSSSso',
  '.ollloo..oSSSso.',
  '..ooo.....oooo..',
  '................',
];

const MILK = [
  '................',
  '......oooo......',
  '.....oCCCCo.....',
  '......oooo......',
  '.....oGWWGo.....',
  '.....oGWWGo.....',
  '....oGWWWWGo....',
  '...oGWWWWWWGo...',
  '..oGWWWWWWWWGo..',
  '..oGWHWWWWWwGo..',
  '..oGWHWWWWWwGo..',
  '..oGWHWWWWWwGo..',
  '..oGWWWWWWWwGo..',
  '..oGWWWWWWwwGo..',
  '..ooGGGGGGGGoo..',
  '....oooooooo....',
];

const SICKLE = [
  '................',
  '.....oooooo.....',
  '...ooLLLLLLoo...',
  '..oLLMMMMMMLLo..',
  '..oMMooooooMMLo.',
  '.oMoo......ooMLo',
  '.oo..........oMo',
  '.............oMo',
  '............oMDo',
  '...........oMDo.',
  '..........oMDo..',
  '.........oHDo...',
  '........oHho....',
  '.......oHho.....',
  '......oHho......',
  '......ooo.......',
];

const SNARE = [
  '................',
  '....oooooo......',
  '..ooMMMMMMoo....',
  '.oMMooooooMMo...',
  '.oMo......oMo...',
  'oMo........oMo..',
  'oMo........oMo..',
  'oMo........oMo..',
  'oMo........oMo..',
  '.oMo......oLo...',
  '.oMMooooooLLoo..',
  '..ooMMMMMMooMMo.',
  '....oooooo..oMMo',
  '...........ohHo.',
  '..........ohHHo.',
  '..........ooooo.',
];

const SIPHON = [
  '................',
  '.....oooooo.....',
  '....oMMMMMMo....',
  '.....oGGGGo.....',
  '....oGWLLGGo....',
  '...oGWLLLLGGo...',
  '...oGLLLLLEGo...',
  '...oGLLLEEEGo...',
  '....oGEEEEGo....',
  '.....oGGGGo.....',
  '....oMMMMMMo....',
  '......oMMo......',
  '......oMDo......',
  '......oMDo......',
  '.......oDo......',
  '........o.......',
];

const LOCKPICKS = [
  '................',
  '.......oooo.....',
  '.....ooMMMMoo...',
  '....oMMooooMMo..',
  '....oMo....oMo..',
  '....oMo....oMo..',
  '....oMMooooMMo..',
  '.....ooMMMMoo...',
  '....oMooMMooMo..',
  '...oMMo.oMo.oMo.',
  '...oMo..oMo.oMMo',
  '..oMMo..oMo..oMo',
  '..oMo...oMo..oMo',
  '..oLLo..oLo.oLLo',
  '..oooo..oooooLo.',
  '............ooo.',
];

const COTTAGE = [
  '...........ooo..',
  '...........oCo..',
  '...ooooooooooo..',
  '..oTTTTtTTTTtTo.',
  '..oTtTTTTtTTTTo.',
  '.oTTTTtTTTTtTTTo',
  '.oTtTTTTTtTTTTto',
  'oTTTTtTTTTTTtTTo',
  'oooooooooooooooo',
  '.oWWWWWWWWWWWWo.',
  '.oWoooWooooWooo.',
  '.oWoYooBBBooYoo.',
  '.oWoooWBBBoWooo.',
  '.oWWWWoBKBoWWWo.',
  '.oSSSSoBBBoSSSo.',
  '.oooooooooooooo.',
];

const WELL = [
  '................',
  '.......oo.......',
  '.....ooTToo.....',
  '...ooTTTTTToo...',
  '.ooTTTTTTTTTToo.',
  '.oooooooooooooo.',
  '...oBo.rr.oBo...',
  '...oBo.rr.oBo...',
  '...oBo.rr.oBo...',
  '...oBooPPooBo...',
  '.oooooooooooooo.',
  '.oSsSSSSsSSSsSo.',
  '.oooooooooooooo.',
  '.oSSSsSSSSsSSSo.',
  '.oSsSSSSsSSSSso.',
  '..oooooooooooo..',
];

const STILT_HOUSE = [
  '................',
  '......oooo......',
  '....ooTTTToo....',
  '..ooTTtTTtTToo..',
  'ooTTTTTTTTTTTToo',
  'oooooooooooooooo',
  '.oBBBBBBBBBBBBo.',
  '.oBoYYoBBoKKoBo.',
  '.oBoYYoBBoKKoBo.',
  '.obbbbbbboKKobo.',
  'oooooooooooooooo',
  '.oPo..oPo..oPo..',
  '.oPo..oPo..oPo..',
  'WoPoWWoPoWWoPoWW',
  'WWWWWWWWWWWWWWWW',
  'wwwwwwwwwwwwwwww',
];

const STILT_LAMP = [
  '................',
  '......oooooo....',
  '.....oPPPPPPo...',
  '.....oPoooooo...',
  '.....oPo..oo....',
  '.....oPo.oMMo...',
  '.....oPooYYYYo..',
  '.....oPooYWWYo..',
  '.....oPooYYYYo..',
  '.....oPo.oMMo...',
  '.....oPo..oo....',
  '.ooooooooooooo..',
  '.oPPoPPPPPoPPo..',
  'VVoPoVVVVVoPoVVV',
  'VVVVVVVVVVVVVVVV',
  'wwwwwwwwwwwwwwww',
];

const TOWER = [
  '.......o........',
  '.......oFFo.....',
  '.......oFFFo....',
  '.......oo.......',
  '..oo.oo..oo.oo..',
  '.oSSoSSooSSoSSo.',
  '.oSSSSSSSSSSSSo.',
  '.oooooooooooooo.',
  '..oSsSSSSSSsSo..',
  '..oSSSoYYoSSSo..',
  '..oSSsoYYoSSSo..',
  '..oSSSooooSsSo..',
  '..osSSoKKoSSSo..',
  '..oSSSoKKoSSSo..',
  '..oSsSoKKoSSso..',
  '..oooooooooooo..',
];

const BRAZIER = [
  '................',
  '.......Y........',
  '......YYO.......',
  '.....OYYOO......',
  '.....OYYYO.O....',
  '...R.OYYYOOR....',
  '...RROYYYOOR....',
  '..oooooooooooo..',
  '..oMMMMMMMMMMo..',
  '...oMmmmmmmMo...',
  '....oooooooo....',
  '.....oMooMo.....',
  '.....oMooMo.....',
  '....oMo..oMo....',
  '...oMo....oMo...',
  '...ooo....ooo...',
];

/** One of each gathering tool per metal the shops sell, named like "tool_axe_copper". */
function toolSet() {
  const out = {} as Record<`tool_${'axe' | 'pickaxe' | 'rod' | 'sickle' | 'snare' | 'siphon' | 'lockpicks'}_${'copper' | 'iron' | 'cobalt'}`, SpriteDef>;
  for (const metal of ['copper', 'iron', 'cobalt'] as const) {
    const p = METAL_PALETTES[metal];
    const head = { S: p.M, s: p.D, E: p.L, ...HANDLE };
    out[`tool_axe_${metal}`] = make(AXE, head);
    out[`tool_pickaxe_${metal}`] = make(PICKAXE, head);
    out[`tool_rod_${metal}`] = make(ROD, { R: p.M, H: '#6e4a28', Q: p.L, l: '#d8d0c0', b: '#e5534b', w: '#ffffff' });
    out[`tool_sickle_${metal}`] = make(SICKLE, { ...p, ...HANDLE });
    out[`tool_snare_${metal}`] = make(SNARE, { ...p, ...HANDLE });
    out[`tool_siphon_${metal}`] = make(SIPHON, { M: p.M, D: p.D, G: '#cfe0f0', W: '#ffffff', L: '#c8a0ff', E: '#8a5ad8' });
    out[`tool_lockpicks_${metal}`] = make(LOCKPICKS, p);
  }
  return out;
}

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

  // Mining rocks (cards) and ores (items)
  rock_copper: make(ROCK, { ...ROCK_GREY, V: '#e08a3c', v: '#ffc07a' }),
  rock_iron: make(ROCK, { ...ROCK_GREY, V: '#9fb0bf', v: '#e3edf6' }),
  rock_cobalt: make(ROCK, { ...ROCK_GREY, V: '#3d6fe0', v: '#8fb3ff' }),
  rock_moonsilver: make(ROCK, { ...ROCK_GREY, V: '#c9b8ff', v: '#f5f0ff' }),
  rock_emberite: make(ROCK, { ...ROCK_GREY, V: '#ff5a1f', v: '#ffd166' }),
  ore_copper: make(ORE, { ...ROCK_GREY, V: '#e08a3c', v: '#ffc07a' }),
  ore_iron: make(ORE, { ...ROCK_GREY, V: '#9fb0bf', v: '#e3edf6' }),
  ore_cobalt: make(ORE, { ...ROCK_GREY, V: '#3d6fe0', v: '#8fb3ff' }),
  ore_moonsilver: make(ORE, { ...ROCK_GREY, V: '#c9b8ff', v: '#f5f0ff' }),
  ore_emberite: make(ORE, { ...ROCK_GREY, V: '#ff5a1f', v: '#ffd166' }),

  // Fish
  fish_shiner: make(FISH, { ...FISH_EYE, B: '#c0ccd8', L: '#eef3f8', F: '#8fa3b8' }),
  fish_trout: make(FISH, { ...FISH_EYE, B: '#7a9a5a', L: '#e8c9a0', F: '#5f7a48' }),
  fish_pike: make(FISH, { ...FISH_EYE, B: '#5d7a3a', L: '#c9d48a', F: '#3f5a28' }),
  fish_glass_eel: make(FISH, { ...FISH_EYE, B: '#9fe0e8', L: '#e6fbff', F: '#6cbcc8' }),
  fish_ember_koi: make(FISH, { ...FISH_EYE, B: '#ff7a2e', L: '#ffe0b0', F: '#d14a1e' }),

  // Gems (Mining collectibles)
  gem_quartz: make(GEM, { W: '#ffffff', L: '#f4f1ff', M: '#d6d0ea', D: '#a9a0c8' }),
  gem_garnet: make(GEM, { W: '#ffd6dc', L: '#ff8a9a', M: '#c0283f', D: '#7a1426' }),
  gem_topaz: make(GEM, { W: '#fff6d6', L: '#ffe08a', M: '#f2a93b', D: '#b86e14' }),
  gem_sapphire: make(GEM, { W: '#e0ecff', L: '#8fb8ff', M: '#2f5fd0', D: '#1a3580' }),
  gem_starstone: make(GEM, { W: '#ffffff', L: '#d9fff4', M: '#6fe0c8', D: '#2a9c8a' }),

  // Treasure (Fishing collectibles)
  treasure_pearl: make(PEARL, { W: '#ffffff', L: '#f4efe6', M: '#d9cfc2', D: '#b3a593' }),
  treasure_sea_glass: make(SEA_GLASS, { W: '#f0fff8', L: '#a8f0d0', M: '#6fcfae', D: '#3f9a7e' }),
  treasure_bottle: make(BOTTLE, { C: '#b08050', G: '#5fb08a', W: '#d8fff0', P: '#f2e6c8', d: '#3f7a5e' }),
  treasure_ring: make(RING, { Y: '#e0b040', b: '#d8d0c0', R: '#e04a5a' }),
  treasure_compass: make(COMPASS, { Y: '#b08a3c', W: '#efe6cf', R: '#d23a2a', N: '#3a3a4a', k: OUTLINE }),

  // Smithed gear (one per metal)
  ...gearSet('dagger', DAGGER, HANDLE),
  ...gearSet('sword', SWORD, HANDLE),
  ...gearSet('rapier', RAPIER, HANDLE),
  ...gearSet('mace', MACE, HANDLE),
  ...helmetSet(),
  ...gearSet('chestplate', CHESTPLATE),
  ...gearSet('boots', BOOTS),

  // Enchanted gear (one per wood)
  ...magicSet('wand', WAND),
  ...magicSet('staff', STAFF),
  ...woodSet('shortbow', SHORTBOW, { T: '#6a4a2a', s: '#e8e4d4' }),
  ...woodSet('longbow', LONGBOW, { T: '#6a4a2a', s: '#e8e4d4', a: '#d8c090', m: '#c8ced8', f: '#e5534b' }),
  ...woodSet('club', CLUB, { T: '#6a4a2a', k: '#4a3222' }),
  ...woodSet('spear', SPEAR, { T: '#c8503a', M: '#dfe5ee', m: '#8a93a3' }),
  ...woodSet('shield', WOOD_SHIELD, { M: '#dfe5ee', m: '#8a93a3' }),
  ...woodSet('scepter', SCEPTER, { g: '#f4ffe4', G: '#9be070', D: '#4a9a3a', Y: '#f2c14e' }),
  ...woodSet('crook', CROOK, { G: '#9be070' }),
  icon_woodworking: make(SAW, { B: '#dfe5ee', b: '#8a93a3', H: '#b07a48' }),

  // Spells
  spell_ember_dart: make(DART, { w: '#fff6d0', H: '#ffd166', M: '#ff8a2a', D: '#c8401a' }),
  spell_frost_needle: make(DART, { w: '#ffffff', H: '#d8f4ff', M: '#7fd0ff', D: '#3a8ac8' }),
  spell_stone_spear: make(DART, { w: '#f4efe6', H: '#d8d0c8', M: '#9a9088', D: '#5a524c' }),
  spell_storm_lance: make(BOLT, { Y: '#ffe066' }),
  spell_starfall: make(STAR, { Y: '#ffe9a0', W: '#ffffff' }),
  spell_mend: make(CROSS, { W: '#ffffff', L: '#9ff0a0', M: '#4cc85a', D: '#2a8a3a' }),
  spell_renewal: make(LEAF, { L: '#c8f08a', M: '#7cc850', D: '#3f8a3a', S: '#6a8a3a' }),
  spell_restore: make(CROSS, { W: '#ffffff', L: '#fff0b0', M: '#f2c14e', D: '#b88a20' }),
  spell_verdant_tide: make(LEAF, { L: '#a8f0d8', M: '#4fc8a8', D: '#238a78', S: '#2f6a5a' }),
  spell_dawnlight: make(SUN, { Y: '#ffd866', W: '#fffbe0', D: '#f2a93b', R: '#ffe9a0' }),

  // Cooked fish
  cooked_shiner: make(FISH, { ...FISH_EYE, B: '#c8a070', L: '#e8cfa0', F: '#9a7048' }),
  cooked_trout: make(FISH, { ...FISH_EYE, B: '#b07a48', L: '#e0b080', F: '#8a5a30' }),
  cooked_pike: make(FISH, { ...FISH_EYE, B: '#9a6a3a', L: '#d0a070', F: '#7a4e28' }),
  cooked_glass_eel: make(FISH, { ...FISH_EYE, B: '#d0b088', L: '#f0dcb8', F: '#a88860' }),
  cooked_ember_koi: make(FISH, { ...FISH_EYE, B: '#e07a3a', L: '#f8c890', F: '#b05020' }),
  burnt_fish: make(FISH, { W: '#6a5a58', k: OUTLINE, B: '#3a3030', L: '#5a4a48', F: '#2a2222' }),

  // Enemies
  enemy_field_rat: make(RAT, { G: '#8d8790', L: '#b8b0b8', W: '#ffffff', k: OUTLINE, P: '#e8a0a8', T: '#e8a0a8' }),
  enemy_wild_boar: make(BOAR, { B: '#8a5a3b', D: '#5e3b27', S: '#c48a6a', W: '#fffaf0', k: OUTLINE }),
  enemy_road_bandit: make(HOODED, { H: '#5a4a3a', C: '#7a6248', B: '#3a2e22', S: '#e0b090', D: '#3a2e22', k: OUTLINE }),
  enemy_bandit_captain: make(HOODED, { H: '#8a2a2a', C: '#b03a3a', B: '#e0b040', S: '#e0b090', D: '#3a2e22', k: OUTLINE }),
  enemy_bog_toad: make(TOAD, { G: '#6a8a3a', L: '#c8c890', M: '#3a4a22', W: '#ffe080', k: OUTLINE }),
  enemy_marsh_lurker: make(LURKER, { G: '#4a5a3a', D: '#2f3a24', W: '#e8f070', k: OUTLINE, w: '#2f5a5a', r: '#6fa0a0' }),
  enemy_fen_witch: make(HOODED, { H: '#5a3a7a', C: '#3f6a4a', B: '#2a3a2a', S: '#a8c890', D: '#2a2a2a', k: OUTLINE }),
  enemy_mire_king: make(TOAD_KING, { G: '#4a6a3a', L: '#a8b080', M: '#2a3a1a', W: '#ffe080', k: OUTLINE, Y: '#d8b840', R: '#5fb08a' }),
  enemy_cave_bat: make(BAT, { B: '#4a3a5a', W: '#6a5a7a', k: '#ff5050' }),
  enemy_rock_golem: make(GOLEM, { G: '#8d8790', g: '#5a5560', D: '#6c6670', E: '#7fe0ff' }),
  enemy_ember_imp: make(IMP, { R: '#d84a2a', D: '#5a1a0a', Y: '#ffe060' }),
  enemy_cinder_drake: make(DRAKE, { R: '#a83a2a', D: '#6a1a12', H: '#d8c8a8', Y: '#ffd166', k: OUTLINE, W: '#fff6e0', F: '#ff8a2a' }),

  // Boss trophies
  trophy_badge: make(BADGE, { Y: '#e0b040', R: '#b03a3a' }),
  trophy_crown: make(CROWN, { Y: '#c8b040', R: '#5fb08a', D: '#8a7a30' }),
  trophy_scale: make(SCALE, { L: '#ffb070', R: '#d84a2a', M: '#8a2a1a' }),

  // Special
  lucky_coin: make(COIN, { Y: '#f2c14e', y: '#ffd866', C: '#d49a20' }),

  // Icons
  icon_axe: make(AXE, { S: '#c9d3de', s: '#8a97a8', E: '#ffffff', H: '#a0703f', h: '#6e4a28' }),
  icon_pickaxe: make(PICKAXE, { S: '#c9d3de', s: '#8a97a8', H: '#a0703f', h: '#6e4a28' }),
  icon_rod: make(ROD, { R: '#a0703f', H: '#5a3a24', Q: '#b7bfcc', l: '#d8d0c0', b: '#e5534b', w: '#ffffff' }),
  icon_anvil: make(ANVIL, { S: '#9aa3b2', s: '#5f6876', W: '#d8dee8' }),
  icon_swords: make(SWORDS, { L: '#d8dee8', G: '#c8a040', H: '#6e4a28', M: '#b7bfcc' }),
  icon_pot: make(POT, { M: '#5a5f6b', L: '#8a90a0', D: '#3a3e48', w: '#d8dde6' }),
  icon_bag: make(BAG, { B: '#a87543', L: '#d29a5e', D: '#73502c', C: '#efcf98' }),
  icon_chest: make(CHEST, { W: '#a0703f', w: '#7a5230', M: '#b7bfcc', Y: '#f2c14e', d: '#6e4a28' }),
  icon_helmet: make(HELMET, { S: '#b7bfcc', s: '#7d8696', W: '#ffffff' }),
  icon_book: make(BOOK, { B: '#5a6fb0', Y: '#f2c14e', D: '#3a4a80', P: '#efe6cf' }),
  icon_gear: make(GEAR, { G: '#b7bfcc', g: '#7d8696' }),
  icon_enchanting: make(WAND, { W: '#a0703f', w: '#6e4a28', g: '#f0e0ff', G: '#b98cff', D: '#6a3fb0' }),

  // Exploring (v0.9.0)
  hero_walk_a: make(HERO_WALK_A, { H: '#6b4226', S: '#f0c090', k: OUTLINE, T: '#3f8a5a', t: '#2a5e40', B: '#8a5a3b', P: '#4a4a6a', b: '#5e3b27' }),
  hero_walk_b: make(HERO_WALK_B, { H: '#6b4226', S: '#f0c090', k: OUTLINE, T: '#3f8a5a', t: '#2a5e40', B: '#8a5a3b', P: '#4a4a6a', b: '#5e3b27' }),
  icon_map: make(MAP, { P: '#efe0b8', p: '#c9b182', R: '#b0503a', X: '#d23a2a' }),
  event_cache: make(CHEST, { W: '#7a6a4a', w: '#5a4a30', M: '#c9a640', Y: '#ffe680', d: '#3f3220' }),
  event_shrine: make(SHRINE, { W: '#ffffff', Y: '#ffe680', g: '#fff3b0', S: '#b8b0a8', s: '#8a827c', D: '#5f5852' }),
  event_trap: make(TRAP, { W: '#e8eef4', M: '#9aa3b2', P: '#6e4a28', p: '#3a2a18' }),
  event_grave: make(GRAVE, { S: '#b8b0a8', s: '#8a827c', D: '#5f5852', m: '#7a9a4a', G: '#6fae4f', g: '#3f7d3a', d: '#5e3b27' }),
  hero_sit: make(HERO_SIT, { H: '#6b4226', S: '#f0c090', k: OUTLINE, T: '#3f8a5a', t: '#2a5e40', B: '#8a5a3b', P: '#4a4a6a', b: '#5e3b27' }),
  campfire_a: make(CAMPFIRE_A, { Y: '#ffd24a', O: '#ff9a3c', R: '#e5532b', L: '#8a5a3b' }),
  campfire_b: make(CAMPFIRE_B, { Y: '#ffd24a', O: '#ff9a3c', R: '#e5532b', L: '#8a5a3b' }),
  camp_tent: make(TENT, { C: '#d9c79a', c: '#a8946a', D: '#3a2a20' }),
  icon_trophy: make(TROPHY, { Y: '#f2c14e', y: '#c99a2e', W: '#fff3b0', D: '#6b4a2a' }),
  icon_journal: make(JOURNAL, { P: '#efe6cf', k: '#8a7a5a', R: '#e5534b' }),
  attr_str: make(FIST, { S: '#f0c090', D: '#c8905a', B: '#8a5a3b', b: '#5e3b27' }),
  attr_dex: make(FEATHER, { W: '#f4f1e8', w: '#9fb4d0', Q: '#c99a5e' }),
  attr_con: make(HEART, { R: '#e5534b', r: '#a8323a', W: '#ffd0c8' }),
  attr_int: make(EYE, { W: '#f4f1e8', B: '#4a7ad8', H: '#cfe0ff', K: '#1b1420' }),
  icon_foraging: make(BASKET, { L: '#5f9a3a', l: '#3f6a2a', F: '#f2c14e', f: '#c99a2e', B: '#c8a060', b: '#8a6a3a' }),
  icon_alchemy: make(FLASK, { K: '#a8783a', k: '#7a5226', G: '#cfe0f0', L: '#8a5ad8', l: '#5a3aa8', H: '#ffffff' }),
  herb_sunpetal: make(HERB, { F: '#f2c14e', f: '#c99a2e', W: '#e5534b', S: '#4a7a3a', L: '#5f9a3a', l: '#3f6a2a' }),
  herb_marshmint: make(HERB, { F: '#9fe0c8', f: '#5fae96', W: '#ffffff', S: '#3f6a4a', L: '#4f8a6a', l: '#2f5a4a' }),
  herb_emberleaf: make(HERB, { F: '#ff8a3a', f: '#c85a2a', W: '#ffd27a', S: '#5a4a3a', L: '#a8582a', l: '#7a3a1a' }),
  herb_frostleaf: make(HERB, { F: '#cfe6ff', f: '#8fb4e0', W: '#ffffff', S: '#5a7a8a', L: '#8fb4c8', l: '#5a7a9a' }),
  herb_starbloom: make(HERB, { F: '#e8d0ff', f: '#b088e0', W: '#fff3b0', S: '#4a4a7a', L: '#6a6aa8', l: '#4a4a7a' }),
  toxic_bitterweed: make(TOADSTOOL, { C: '#8a9a3a', c: '#5a6a2a', W: '#d8e07a', S: '#d8d0b0', s: '#a8a080' }),
  toxic_bogshade: make(TOADSTOOL, { C: '#4a3a6a', c: '#2e2448', W: '#8aa86a', S: '#c8c0d0', s: '#9890a8' }),
  toxic_ashcap: make(TOADSTOOL, { C: '#8a8480', c: '#5a5450', W: '#ff8a3a', S: '#d8d0c8', s: '#a8a098' }),
  toxic_moonshade: make(TOADSTOOL, { C: '#c8d0e8', c: '#8a92b0', W: '#5a6aa8', S: '#e8e8f0', s: '#b0b0c8' }),
  toxic_dreadroot: make(TOADSTOOL, { C: '#3a2a2a', c: '#1f1616', W: '#c83a3a', S: '#6a4a3a', s: '#4a3226' }),
  spot_sunpetal: make(FORAGE_BUSH, { G: '#5f9a3a', g: '#3f6a2a', F: '#f2c14e', f: '#c99a2e', D: '#8a6a3a' }),
  spot_marshmint: make(FORAGE_BUSH, { G: '#4f7a5a', g: '#2f5a3a', F: '#9fe0c8', f: '#5fae96', D: '#5a4a3a' }),
  spot_emberleaf: make(FORAGE_BUSH, { G: '#7a5a4a', g: '#4a3a2e', F: '#ff8a3a', f: '#c85a2a', D: '#3e3436' }),
  spot_frostleaf: make(FORAGE_BUSH, { G: '#8fb4c8', g: '#5a7a9a', F: '#ffffff', f: '#cfe6ff', D: '#6a7a8a' }),
  spot_starbloom: make(FORAGE_BUSH, { G: '#4a4a7a', g: '#2e2e5a', F: '#e8d0ff', f: '#b088e0', D: '#3a3a5a' }),
  potion_might_1: make(FLASK, { K: '#a8783a', k: '#7a5226', G: '#cfe0f0', L: '#d9705a', l: '#a04a3a', H: '#ffffff' }),
  potion_ward_1: make(FLASK, { K: '#a8783a', k: '#7a5226', G: '#cfe0f0', L: '#6aa8e0', l: '#3a6aa8', H: '#ffffff' }),
  potion_might_2: make(FLASK, { K: '#8a8a8a', k: '#5a5a5a', G: '#cfe0f0', L: '#e5534b', l: '#a8323a', H: '#ffffff' }),
  potion_ward_2: make(FLASK, { K: '#8a8a8a', k: '#5a5a5a', G: '#cfe0f0', L: '#4a8ad8', l: '#2a5aa0', H: '#ffffff' }),
  potion_might_3: make(FLASK, { K: '#4a7ad8', k: '#2e4e9a', G: '#cfe0f0', L: '#d6334a', l: '#9a2236', H: '#ffffff' }),
  potion_ward_3: make(FLASK, { K: '#4a7ad8', k: '#2e4e9a', G: '#cfe0f0', L: '#3a6ad0', l: '#20449a', H: '#ffffff' }),
  potion_might_4: make(FLASK, { K: '#d8e0f0', k: '#9aa4ba', G: '#cfe0f0', L: '#b8284a', l: '#7e1a34', H: '#ffffff' }),
  potion_ward_4: make(FLASK, { K: '#d8e0f0', k: '#9aa4ba', G: '#cfe0f0', L: '#5a4ad0', l: '#36289a', H: '#ffffff' }),
  potion_might_5: make(FLASK, { K: '#ff8a2a', k: '#c8521a', G: '#cfe0f0', L: '#9a1a4a', l: '#640f30', H: '#ffffff' }),
  potion_ward_5: make(FLASK, { K: '#ff8a2a', k: '#c8521a', G: '#cfe0f0', L: '#3a2aa8', l: '#20167a', H: '#ffffff' }),
  poison_bitterweed: make(VIAL, { K: '#5a4a3a', k: '#3a2e22', G: '#cfe0f0', P: '#a8c83a', p: '#6a8a1a', H: '#ffffff', W: '#f0e8d0' }),
  poison_bogshade: make(VIAL, { K: '#5a4a3a', k: '#3a2e22', G: '#cfe0f0', P: '#6a4aa8', p: '#40287a', H: '#ffffff', W: '#f0e8d0' }),
  poison_ashcap: make(VIAL, { K: '#5a4a3a', k: '#3a2e22', G: '#cfe0f0', P: '#8a8a7a', p: '#5a5a4e', H: '#ffffff', W: '#f0e8d0' }),
  poison_moonshade: make(VIAL, { K: '#5a4a3a', k: '#3a2e22', G: '#cfe0f0', P: '#a8b8e8', p: '#6a78b0', H: '#ffffff', W: '#f0e8d0' }),
  poison_dreadroot: make(VIAL, { K: '#5a4a3a', k: '#3a2e22', G: '#cfe0f0', P: '#7a1a2a', p: '#4a0e18', H: '#ffffff', W: '#f0e8d0' }),
  icon_hunting: make(PAW, { P: '#8a5a3b' }),
  icon_leatherworking: make(HIDE, { H: '#a07a4a', h: '#6a4a2a' }),
  icon_tailoring: make(SPOOL, { W: '#c8a060', T: '#e5534b', t: '#a8323a' }),
  // Extracting and Jewelcrafting
  icon_extracting: make(NEXUS, { ...ROCK_GREY, W: '#ffffff', L: '#c8a0ff', M: '#8a5ad8', D: '#5a3aa8' }),
  icon_jewelcrafting: make(JEWEL_RING, { A: '#ffe08a', B: '#e0b040', C: '#a87a20', W: '#ffd6dc', L: '#ff8a9a', M: '#c0283f', D: '#7a1426' }),
  essence_lesser: make(ESSENCE_JAR, { K: '#a8783a', k: '#7a5226', G: '#2c3150', W: '#f4fff8', L: '#b8ecc8', M: '#6fc492', D: '#3f8a62' }),
  nexus_lesser: make(NEXUS, { ...ROCK_GREY, W: '#f4fff8', L: '#b8ecc8', M: '#6fc492', D: '#3f8a62' }),
  essence_greater: make(ESSENCE_JAR, { K: '#a8783a', k: '#7a5226', G: '#2c3150', W: '#f0f6ff', L: '#9fc8ff', M: '#5a8ae8', D: '#2e50a8' }),
  nexus_greater: make(NEXUS, { ...ROCK_GREY, W: '#f0f6ff', L: '#9fc8ff', M: '#5a8ae8', D: '#2e50a8' }),
  essence_pure: make(ESSENCE_JAR, { K: '#a8783a', k: '#7a5226', G: '#2c3150', W: '#ffffff', L: '#f0d0ff', M: '#c88af0', D: '#8a4ac0' }),
  nexus_pure: make(NEXUS, { ...ROCK_GREY, W: '#ffffff', L: '#f0d0ff', M: '#c88af0', D: '#8a4ac0' }),
  essence_radiant: make(ESSENCE_JAR, { K: '#a8783a', k: '#7a5226', G: '#2c3150', W: '#fffdf0', L: '#ffeaa0', M: '#f2c14e', D: '#b8862a' }),
  nexus_radiant: make(NEXUS, { ...ROCK_GREY, W: '#fffdf0', L: '#ffeaa0', M: '#f2c14e', D: '#b8862a' }),
  essence_primal: make(ESSENCE_JAR, { K: '#a8783a', k: '#7a5226', G: '#2c3150', W: '#fff0ea', L: '#ffb09a', M: '#ff5a4a', D: '#a82028' }),
  nexus_primal: make(NEXUS, { ...ROCK_GREY, W: '#fff0ea', L: '#ffb09a', M: '#ff5a4a', D: '#a82028' }),
  ...jewelSet('ring_quartz', JEWEL_RING, { W: '#ffffff', L: '#f4f1ff', M: '#d6d0ea', D: '#a9a0c8' }),
  ...jewelSet('ring_garnet', JEWEL_RING, { W: '#ffd6dc', L: '#ff8a9a', M: '#c0283f', D: '#7a1426' }),
  ...jewelSet('ring_topaz', JEWEL_RING, { W: '#fff6d6', L: '#ffe08a', M: '#f2a93b', D: '#b86e14' }),
  ...jewelSet('ring_pearl', JEWEL_RING, { W: '#ffffff', L: '#f4efe6', M: '#d9cfc2', D: '#b3a593' }),
  ...jewelSet('ring_sapphire', JEWEL_RING, { W: '#e0ecff', L: '#8fb8ff', M: '#2f5fd0', D: '#1a3580' }),
  ...jewelSet('ring_starstone', JEWEL_RING, { W: '#ffffff', L: '#d9fff4', M: '#6fe0c8', D: '#2a9c8a' }),
  ...jewelSet('amulet_vigor', AMULET, { W: '#ffe0d8', L: '#ff9a8a', M: '#d8403a', D: '#8a1e22' }),
  ...jewelSet('amulet_clarity', AMULET, { W: '#f0fcff', L: '#a8e8ff', M: '#3fa8d8', D: '#1e6090' }),
  meat_chunk: make(MEAT, { M: '#c8504a', m: '#8a3030', W: '#f0d0c0' }),
  cooked_meat_chunk: make(MEAT, { M: '#8a5a3a', m: '#5a3a22', W: '#c8a070' }),
  animal_hare: make(HARE, { F: '#c8a888', L: '#f0b8b8', K: '#1b1420', W: '#ffffff' }),
  animal_otter: make(OTTER, { F: '#7a5a3a', W: '#d8c8a8', K: '#1b1420' }),
  animal_fox: make(FOX, { F: '#e0803a', W: '#ffffff', K: '#1b1420', N: '#1b1420', T: '#b05a2a' }),
  animal_wolf: make(FOX, { F: '#9a9aa8', W: '#e8e8f0', K: '#1b1420', N: '#1b1420', T: '#6e6e7c' }),
  animal_bear: make(OTTER, { F: '#5a3e30', W: '#7a5a48', K: '#1b1420' }),
  hide_hare: make(HIDE, { H: '#c8a070', h: '#a07a4a' }),
  fur_hare: make(FUR_TUFT, { F: '#e8dcc8', f: '#c8b8a0', W: '#ffffff' }),
  cap_hare: make(HELMET, { S: '#a07a4a', W: '#c8a070', s: '#6a4a2a' }),
  lboots_hare: make(BOOTS, { L: '#c8a070', M: '#a07a4a', D: '#6a4a2a' }),
  jerkin_hare: make(CHESTPLATE, { L: '#c8a070', M: '#a07a4a', D: '#6a4a2a' }),
  hood_hare: make(HOOD, { C: '#e8dcc8', T: '#c8a070' }),
  shoes_hare: make(SHOES, { C: '#e8dcc8', T: '#c8a070', S: '#6a4a2a' }),
  robe_hare: make(ROBE, { C: '#e8dcc8', T: '#c8a070' }),
  hide_otter: make(HIDE, { H: '#8a6a4a', h: '#6a4e34' }),
  fur_otter: make(FUR_TUFT, { F: '#8a6a4a', f: '#6a4e34', W: '#b0906a' }),
  cap_otter: make(HELMET, { S: '#6a4e34', W: '#8a6a4a', s: '#45311e' }),
  lboots_otter: make(BOOTS, { L: '#8a6a4a', M: '#6a4e34', D: '#45311e' }),
  jerkin_otter: make(CHESTPLATE, { L: '#8a6a4a', M: '#6a4e34', D: '#45311e' }),
  hood_otter: make(HOOD, { C: '#b08a6a', T: '#e8d8c0' }),
  shoes_otter: make(SHOES, { C: '#b08a6a', T: '#e8d8c0', S: '#45311e' }),
  robe_otter: make(ROBE, { C: '#b08a6a', T: '#e8d8c0' }),
  hide_fox: make(HIDE, { H: '#d8783a', h: '#a0502a' }),
  fur_fox: make(FUR_TUFT, { F: '#e0803a', f: '#b05a2a', W: '#ffd0a0' }),
  cap_fox: make(HELMET, { S: '#b0562a', W: '#d8783a', s: '#7a3a1a' }),
  lboots_fox: make(BOOTS, { L: '#d8783a', M: '#b0562a', D: '#7a3a1a' }),
  jerkin_fox: make(CHESTPLATE, { L: '#d8783a', M: '#b0562a', D: '#7a3a1a' }),
  hood_fox: make(HOOD, { C: '#e0905a', T: '#ffffff' }),
  shoes_fox: make(SHOES, { C: '#e0905a', T: '#ffffff', S: '#7a3a1a' }),
  robe_fox: make(ROBE, { C: '#e0905a', T: '#ffffff' }),
  hide_wolf: make(HIDE, { H: '#9a9aa8', h: '#6e6e7c' }),
  fur_wolf: make(FUR_TUFT, { F: '#b8bcc8', f: '#8a8e9a', W: '#ffffff' }),
  cap_wolf: make(HELMET, { S: '#6e6e7c', W: '#9a9aa8', s: '#4a4a56' }),
  lboots_wolf: make(BOOTS, { L: '#9a9aa8', M: '#6e6e7c', D: '#4a4a56' }),
  jerkin_wolf: make(CHESTPLATE, { L: '#9a9aa8', M: '#6e6e7c', D: '#4a4a56' }),
  hood_wolf: make(HOOD, { C: '#b8bcc8', T: '#ffffff' }),
  shoes_wolf: make(SHOES, { C: '#b8bcc8', T: '#ffffff', S: '#4a4a56' }),
  robe_wolf: make(ROBE, { C: '#b8bcc8', T: '#ffffff' }),
  hide_bear: make(HIDE, { H: '#6a4a3a', h: '#4a3226' }),
  fur_bear: make(FUR_TUFT, { F: '#5a3e30', f: '#3e2a20', W: '#7a5a48' }),
  cap_bear: make(HELMET, { S: '#4a3226', W: '#6a4a3a', s: '#2e1e16' }),
  lboots_bear: make(BOOTS, { L: '#6a4a3a', M: '#4a3226', D: '#2e1e16' }),
  jerkin_bear: make(CHESTPLATE, { L: '#6a4a3a', M: '#4a3226', D: '#2e1e16' }),
  hood_bear: make(HOOD, { C: '#7a5a48', T: '#d8c8b0' }),
  shoes_bear: make(SHOES, { C: '#7a5a48', T: '#d8c8b0', S: '#2e1e16' }),
  robe_bear: make(ROBE, { C: '#7a5a48', T: '#d8c8b0' }),
  fibre_nettle_fibre: make(FIBRE, { F: '#7a9a5a', f: '#5a7a3a', T: '#c8a070' }),
  cowl_nettle: make(HOOD, { C: '#8aa86a', T: '#e8e0c0' }),
  sandals_nettle: make(SHOES, { C: '#e8e0c0', T: '#8aa86a', S: '#5a6a3a' }),
  vestments_nettle: make(ROBE, { C: '#8aa86a', T: '#e8e0c0' }),
  fibre_reed_fibre: make(FIBRE, { F: '#c8b880', f: '#a09060', T: '#5f8a5a' }),
  cowl_reed: make(HOOD, { C: '#c8b880', T: '#5f8a5a' }),
  sandals_reed: make(SHOES, { C: '#5f8a5a', T: '#c8b880', S: '#7a6a4a' }),
  vestments_reed: make(ROBE, { C: '#c8b880', T: '#5f8a5a' }),
  fibre_ashweb_silk: make(FIBRE, { F: '#d8d4d0', f: '#a8a4a0', T: '#ff8a3a' }),
  cowl_ashweb: make(HOOD, { C: '#c8c4c0', T: '#ff8a3a' }),
  sandals_ashweb: make(SHOES, { C: '#ff8a3a', T: '#c8c4c0', S: '#5a5450' }),
  vestments_ashweb: make(ROBE, { C: '#c8c4c0', T: '#ff8a3a' }),
  fibre_frostcotton: make(FIBRE, { F: '#ffffff', f: '#cfe0f0', T: '#8fb4e0' }),
  cowl_frostcotton: make(HOOD, { C: '#f4f8ff', T: '#8fb4e0' }),
  sandals_frostcotton: make(SHOES, { C: '#8fb4e0', T: '#f4f8ff', S: '#8a9ab0' }),
  vestments_frostcotton: make(ROBE, { C: '#f4f8ff', T: '#8fb4e0' }),
  fibre_starsilk: make(FIBRE, { F: '#c8b8ff', f: '#8a78d8', T: '#f2c14e' }),
  cowl_starsilk: make(HOOD, { C: '#4a3a7a', T: '#f2c14e' }),
  sandals_starsilk: make(SHOES, { C: '#f2c14e', T: '#4a3a7a', S: '#2e2448' }),
  vestments_starsilk: make(ROBE, { C: '#4a3a7a', T: '#f2c14e' }),
  attr_wis: make(OWL, { B: '#8a6a4a', b: '#5e4632', W: '#f4e8c8', K: '#1b1420', Y: '#f2c14e', L: '#d8c8a8', l: '#b0a080' }),
  // Construction
  icon_construction: make(HAMMER, { S: '#b7bfcc', s: '#7d8696', W: '#ffffff', H: '#a0703f', h: '#6e4a28' }),
  stone: make(STONES, { L: '#c8c2c8', M: '#9a939c', D: '#6c6670' }),
  brick: make(BRICKS, { L: '#d8806a', R: '#b0503a', D: '#8a3a2a' }),
  plank_pine: make(PLANKS, { L: '#c99d63', B: '#a8784a', b: '#8a5a3b', W: '#efcf98' }),
  plank_birch: make(PLANKS, { L: '#f4efe2', B: '#d8cfba', b: '#a89e88', W: '#f5e3b5' }),
  plank_oak: make(PLANKS, { L: '#9a6a42', B: '#7b5033', b: '#4f321e', W: '#ddae6c' }),
  plank_ashwood: make(PLANKS, { L: '#b0a8a2', B: '#8a827c', b: '#e0702e', W: '#ffc27a' }),
  plank_ironbark: make(PLANKS, { L: '#8a97a8', B: '#5f6b7d', b: '#3a4352', W: '#cdd6e1' }),
  ...campSet(),
  // Farming and Husbandry
  icon_farming: make(SPROUT, { ...GREENS, ...SOIL }),
  icon_husbandry: make(COWBELL, { S: '#8a5a3b', Y: '#e0b040', y: '#a87a24', W: '#fff3b0', K: '#6e4a28' }),
  plot_empty: make(PLOT_EMPTY, SOIL),
  plot_sown: make(PLOT_SOWN, { ...SOIL, M: '#8a6244', S: '#f0dca0' }),
  plot_sprout: make(PLOT_SPROUT, { ...SOIL, G: '#8fce5a', g: '#5f9a3a' }),
  crop_turnip: make(CROP_TURNIP, { ...SOIL, ...GREENS, W: '#b070b8', P: '#f0e8e0' }),
  crop_leek: make(CROP_LEEK, { ...SOIL, G: '#6fae4f', g: '#3f7d3a', W: '#f4f4e4', w: '#c8d0a8' }),
  crop_fire_pepper: make(CROP_PEPPER, { ...SOIL, G: '#4f8a4a', g: '#2f5f34', R: '#e5432b', O: '#ff9a3c', T: '#4a6a34' }),
  meadow_seeds: make(SEED_POUCH, { S: '#f2d060', s: '#b88a24', T: '#7a5a34', B: '#b8905a', L: '#dcb884', b: '#8a6a3a' }),
  marsh_seeds: make(SEED_POUCH, { S: '#8fd8c0', s: '#4a9a84', T: '#3a5a50', B: '#6a8a78', L: '#94b4a0', b: '#4a6a58' }),
  ember_seeds: make(SEED_POUCH, { S: '#ff9a3c', s: '#c8482a', T: '#3e2a2a', B: '#7a4a40', L: '#a86a58', b: '#54302a' }),
  turnip: make(TURNIP, { ...GREENS, P: '#b070b8', L: '#dcaae0', W: '#f8f2ea', w: '#d0c4b8' }),
  leek: make(LEEK, { G: '#6fae4f', g: '#3f7d3a', L: '#b8d890', W: '#f8f8ea', w: '#d0d4b8' }),
  fire_pepper: make(PEPPER, { ...GREENS, R: '#e5432b', r: '#a82a24', O: '#ff9a3c', W: '#ffb8a0' }),
  raw_hen_leg: make(DRUMSTICK, { M: '#f0b0a0', m: '#c88078', W: '#ffe0d8', B: '#f4ecdc' }),
  raw_goat_chop: make(CHOP, { M: '#d0605a', m: '#983c3c', W: '#f0a8a0', F: '#f4e0c8', B: '#f4ecdc' }),
  raw_ox_steak: make(STEAK, { M: '#b83a38', m: '#842828', F: '#f4dcc8' }),
  turnip_stew: make(STEW, { w: '#e8eef4', S: '#c88a4a', C: '#f4ead8', V: '#8fbe5a', B: '#8a5a3b', L: '#b8845a', b: '#5e3b27' }),
  leek_hotpot: make(STEW, { w: '#e8eef4', S: '#e0c478', C: '#8a5038', V: '#6fae4f', B: '#4a6a8a', L: '#7a9aba', b: '#304860' }),
  pepper_steak: make(STEAK_PLATE, { w: '#e8eef4', M: '#7a4630', m: '#54301f', g: '#42241a', R: '#e5432b', G: '#6fae4f', P: '#e8e4dc', p: '#b8b0a8' }),
  animal_hen: make(HEN, { W: '#f8f4ea', w: '#d0c8b4', R: '#e5432b', Y: '#f2a93b', K: '#1b1420' }),
  animal_goat: make(GOAT, { F: '#d8d0c4', f: '#a89e92', H: '#8a7a5a', h: '#6a5a40', K: '#1b1420', N: '#8a6a64', W: '#f4f0e8' }),
  animal_ox: make(OX, { F: '#a8502e', f: '#7a3620', H: '#f0e4c8', N: '#d89a80', k: '#5a2a20', K: '#1b1420' }),
  // Towns and Thieving (v0.20.0)
  icon_thieving: make(PADLOCK, { S: '#b7bfcc', Y: '#f2c14e', y: '#c08a28', W: '#fff3b0', k: '#3a2a18' }),
  gold: make(GOLD_COINS, { Y: '#ffd24a', y: '#c8902a', W: '#fff6c8' }),
  weighted_scales: make(SCALES, { Y: '#e0b040', y: '#a87a24', G: '#fff0a8' }),
  pilgrims_candle: make(CANDLE, { Y: '#ffe680', O: '#ff9a3c', W: '#f8f2e0', w: '#d8ccb0', R: '#5fae96', D: '#b08a3c', d: '#7a5c24' }),
  bandits_mask: make(MASK, { M: '#4a4050', m: '#322a38', W: '#f4efe6', k: '#1b1420' }),
  mirewalker_boots: make(BOOTS, { L: '#8aa86a', M: '#4f6a44', D: '#2f4230' }),
  ashen_cloak: make(CLOAK, { C: '#8a8488', c: '#5e585e', k: '#2a242c', Y: '#ff8a3a' }),
  mark_traveller: make(TRAVELLER, { H: '#b08a4a', h: '#7a5a2a', S: '#f0c090', k: OUTLINE, B: '#8a5a3b', C: '#4a7ab0', c: '#345a88', P: '#8a5a3b', T: '#b07a48', t: '#7a5230', b: '#5e3b27' }),
  mark_market_stall: make(STALL, { A: '#d8483a', a: '#f4ead8', P: '#8a5a3b', H: '#6b4226', S: '#f0c090', k: OUTLINE, C: '#5f8a5a', G: '#f2a93b', g: '#7cb850', W: '#a8784a', w: '#7a5230' }),
  mark_reeve: make(NOTABLE, { H: '#2f6a4a', h: '#1f4a34', F: '#f4efe6', S: '#f0c090', k: OUTLINE, B: '#a8a0a0', W: '#e8e0d0', C: '#3f7a5a', c: '#2a5840', Y: '#f2c14e' }),
  mark_bandit_camp: make(BANDIT_CAMP, { F: '#b03a3a', P: '#8a5a3b', C: '#8a7a5a', c: '#665840', D: '#2e241c', W: '#a0703f', w: '#7a5230', Y: '#ffd24a', y: '#c8902a' }),
  mark_marsh_pilgrim: make(PILGRIM, { H: '#8fb8a8', h: '#5f8a7c', S: '#e8b888', k: OUTLINE, C: '#f2e6c8', Y: '#ffe680', O: '#ff9a3c', W: '#f8f2e0' }),
  mark_apothecary: make(STALL, { A: '#4a8a5a', a: '#e4f0dc', P: '#5e4a3a', H: '#d8d0c8', S: '#e8b888', k: OUTLINE, C: '#6a4a8a', G: '#e5534b', g: '#8a5ad8', W: '#6a7a5a', w: '#4a5a40' }),
  mark_moneylender: make(NOTABLE, { H: '#4a2a5a', h: '#301a3c', F: '#f2c14e', S: '#d8a078', k: OUTLINE, B: '#2a2028', W: '#8a6a4a', C: '#6a3a7a', c: '#4a2858', Y: '#ffd24a' }),
  mark_sunken_court: make(SUNKEN_COURT, { S: '#9aa89a', s: '#6e7c70', M: '#5f8a4a', Y: '#f2c14e', R: '#5fb08a', T: '#6a5a4a', t: '#4a3e34', W: '#4a7a8a', w: '#356070' }),
  mark_ash_prospector: make(PROSPECTOR, { H: '#c8a03a', h: '#8a6a20', Y: '#fff6c8', S: '#c89878', k: OUTLINE, B: '#6a6460', C: '#8a5040', G: '#54586a', L: '#b7bfcc', b: '#3a2e2a' }),
  mark_jeweller: make(STALL, { A: '#2f4a9a', a: '#f2c14e', P: '#4a3a4a', H: '#2a2028', S: '#f0c090', k: OUTLINE, C: '#b8bccc', G: '#8fe0ff', g: '#ff8a9a', W: '#5a4a6a', w: '#3e3250' }),
  mark_guildmaster: make(NOTABLE, { H: '#7a1f2a', h: '#54121c', F: '#ff8a3a', S: '#e0b090', k: OUTLINE, B: '#e8e0d8', W: '#f4efe6', C: '#8a2a34', c: '#5e1a24', Y: '#ffd24a' }),
  mark_drakes_hoard: make(HOARD, { Y: '#ffd24a', y: '#c8902a', R: '#e5432b', B: '#4a8ae8', g: '#6fe0c8', L: '#e3edf6', M: '#9fb0bf', G: '#c8a040', H: '#6e4a28' }),
  town_cottage: make(COTTAGE, { C: '#8d8790', T: '#d8b060', t: '#b08838', W: '#f4ead8', Y: '#8fd0f0', B: '#8a5a3b', K: '#f2c14e', S: '#a8a0a0' }),
  town_well: make(WELL, { T: '#b0503a', B: '#8a5a3b', r: '#d8c8a0', P: '#a0703f', S: '#a8a0a8', s: '#7a747e' }),
  town_stilt_house: make(STILT_HOUSE, { T: '#6a8a5a', t: '#4a6a3e', B: '#9a7a54', b: '#7a5e3e', Y: '#ffe08a', K: '#4a3222', P: '#6a5038', W: '#4a7a8a', w: '#356070' }),
  town_stilt_lamp: make(STILT_LAMP, { P: '#7a5e3e', M: '#4a4a56', Y: '#ffd866', W: '#fffbe0', V: '#4a7a8a', w: '#356070' }),
  town_tower: make(TOWER, { F: '#d84a2a', S: '#7a7078', s: '#5a525a', Y: '#ffb84a', K: '#3a2a22' }),
  town_brazier: make(BRAZIER, { ...FIRE, M: '#5a525a', m: '#3a343c' }),
  hen_egg: make(EGGS, { W: '#fff8ec', w: '#e0d0b8', L: '#f0c8a0', l: '#d0a078', S: '#e8dcc8', s: '#c8b8a0' }),
  goat_milk: make(MILK, { C: '#b08050', G: '#b8d4e8', W: '#ffffff', w: '#e0e4ee', H: '#f4faff' }),
  ox_wool: make(FUR_TUFT, { F: '#e0a484', f: '#b4745a', W: '#fff0e0' }),
  ...toolSet(),
  scenery_reeds: make(REEDS, { B: '#7a4a2a', G: '#5f8a3a', g: '#3f6a2a', W: '#4a7a8a', w: '#6a9aa8' }),
  scenery_stalagmite: make(STALAGMITE, { L: '#a8988a', M: '#6c5e58', D: '#3e3436', Y: '#ff8a2a' }),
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
