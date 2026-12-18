// Classes and their constellations (Milestone 16). The hero picks one class for each life. Its level rises with
// every kill made with that class's gear, and never resets. Class levels open the upgrades of the class's
// constellation, light buys them, and they're kept for good. A hero always has their own constellation's
// upgrades, and can attune to one more from an earlier life.
// Numbers are first guesses; tune after play.

import type { SpriteId } from '../../art/spriteData';
import { lookup, MOONLIGHT_ID, STARLIGHT_ID, type LightPrice } from './astrology';
import type { GearSlot } from './items';

export type ClassId = 'warrior' | 'guardian' | 'rogue' | 'ranger' | 'mage' | 'priest';

/** Everything constellation upgrades can change. All of it adds up, and is 0 without them. */
export interface StarEffects {
  // ---- Bear ----
  /** More weapon damage, either hand (0.05 = +5%). */
  weaponDamage: number;
  /** Points of hit chance, weapons and spells. */
  accuracy: number;
  /** Added to the crit multiplier. */
  critDamage: number;
  /** Every 5th weapon attack hits this much harder (1 = twice as hard). */
  fifthAttack: number;
  /** More damage while the hero is below half HP. */
  lowHpDamage: number;
  // ---- Tortoise ----
  maxHp: number;
  armor: number;
  /** Less damage taken, after armor and magic resistance. */
  protection: number;
  /** Chance that a hit on the hero does half damage. */
  softHit: number;
  /** Share of max HP healed when the hero drops below a quarter, once a fight. */
  secondWind: number;
  // ---- Fox ----
  /** Points off enemies' hit chance. */
  dodge: number;
  crit: number;
  /** More damage to enemies below half HP. */
  finisher: number;
  /** 1 if the first hit of each fight is a crit. */
  firstCrit: number;
  /** 1 if the next hit after a dodge is a crit. */
  dodgeCrit: number;
  // ---- Hawk ----
  /** Faster weapon attacks. */
  haste: number;
  /** More damage to enemies above half HP. */
  opener: number;
  /** Enemies' first attack comes this much later. */
  openingMs: number;
  /** Share of the enemy's armor weapon hits ignore (magic resistance for magic weapons). */
  pierce: number;
  // ---- Owl ----
  spellDamage: number;
  maxMana: number;
  /** Share taken off what spells cost. */
  manaCost: number;
  /** Chance that an attack spell hits twice. */
  echo: number;
  /** 1 if a spell's critical hit gives its mana back. */
  critRefund: number;
  // ---- Stag ----
  /** More healing from spells and food. */
  healing: number;
  manaRegen: number;
  magicResist: number;
  /** Share of a healing spell's healing dealt to the enemy as damage. */
  smite: number;
  /** More healing (spells and food) while the hero is below half HP. */
  lowHpHealing: number;
}

export const NO_STARS: StarEffects = {
  weaponDamage: 0, accuracy: 0, critDamage: 0, fifthAttack: 0, lowHpDamage: 0,
  maxHp: 0, armor: 0, protection: 0, softHit: 0, secondWind: 0,
  dodge: 0, crit: 0, finisher: 0, firstCrit: 0, dodgeCrit: 0,
  haste: 0, opener: 0, openingMs: 0, pierce: 0,
  spellDamage: 0, maxMana: 0, manaCost: 0, echo: 0, critRefund: 0,
  healing: 0, manaRegen: 0, magicResist: 0, smite: 0, lowHpHealing: 0,
};

export interface StarDef {
  /** "warrior:1" to "warrior:5" */
  key: string;
  classId: ClassId;
  major: boolean;
  /** Class level that opens it. */
  level: number;
  price: LightPrice;
  text: string;
  effect: Partial<StarEffects>;
}

export interface ClassDef {
  id: ClassId;
  name: string;
  /** The constellation, e.g. "Bear" for "the Bear". */
  constellation: string;
  sprite: SpriteId;
  /** Where the class's gear goes, and the kinds that count: the last word of an item's id ("iron_sword"). */
  slot: GearSlot;
  kinds: string[];
  /** The gear in words: "a sword, club, mace or spear". */
  gearText: string;
  blurb: string;
  stars: StarDef[];
}

/** Class level and price of a constellation's five upgrades: three minor, then two major. */
const STAR_STEPS: { level: number; price: LightPrice }[] = [
  { level: 10, price: { itemId: STARLIGHT_ID, qty: 400 } },
  { level: 20, price: { itemId: STARLIGHT_ID, qty: 800 } },
  { level: 30, price: { itemId: STARLIGHT_ID, qty: 1200 } },
  { level: 45, price: { itemId: MOONLIGHT_ID, qty: 12 } },
  { level: 60, price: { itemId: MOONLIGHT_ID, qty: 24 } },
];
export const MINOR_STARS = 3;

type ClassSpec = Omit<ClassDef, 'stars'> & { effects: [string, Partial<StarEffects>][] };

const CLASS_LIST: ClassSpec[] = [
  {
    id: 'warrior', name: 'Warrior', constellation: 'Bear', sprite: 'stars_warrior', slot: 'weapon', kinds: ['sword', 'sabre', 'club', 'mace', 'spear'],
    gearText: 'a sword, club, mace or spear', blurb: 'Hits hard, and harder when cornered.',
    effects: [
      ['+5% weapon damage', { weaponDamage: 0.05 }],
      ['+3 points of hit chance', { accuracy: 0.03 }],
      ['+10 points of critical hit damage', { critDamage: 0.1 }],
      ['Every 5th weapon attack hits twice as hard', { fifthAttack: 1 }],
      ['+15% damage while you are below half HP', { lowHpDamage: 0.15 }],
    ],
  },
  {
    id: 'guardian', name: 'Guardian', constellation: 'Tortoise', sprite: 'stars_guardian', slot: 'offhand', kinds: ['shield'],
    gearText: 'a shield', blurb: 'Takes the hits and stays standing.',
    effects: [
      ['+5% max HP', { maxHp: 0.05 }],
      ['+5% armor', { armor: 0.05 }],
      ['2% less damage taken', { protection: 0.02 }],
      ['10% chance that any hit on you does half damage', { softHit: 0.1 }],
      ['Once a fight, dropping below a quarter of your HP heals 20% of it', { secondWind: 0.2 }],
    ],
  },
  {
    id: 'rogue', name: 'Rogue', constellation: 'Fox', sprite: 'stars_rogue', slot: 'weapon', kinds: ['dagger', 'rapier'],
    gearText: 'a dagger or rapier', blurb: 'Strikes first, and is gone before the answer comes.',
    effects: [
      ['+2 points of dodge', { dodge: 0.02 }],
      ['+3 points of crit chance', { crit: 0.03 }],
      ['+5% damage to enemies below half HP', { finisher: 0.05 }],
      ['Your first hit in every fight is a critical hit', { firstCrit: 1 }],
      ['After you dodge, your next hit is a critical hit', { dodgeCrit: 1 }],
    ],
  },
  {
    id: 'ranger', name: 'Ranger', constellation: 'Hawk', sprite: 'stars_ranger', slot: 'weapon', kinds: ['shortbow', 'longbow'],
    gearText: 'a bow', blurb: 'Sees the fight coming, and starts it from over there.',
    effects: [
      ['+4 points of hit chance', { accuracy: 0.04 }],
      ['Weapon attacks are 3% faster', { haste: 0.03 }],
      ['+5% damage to enemies above half HP', { opener: 0.05 }],
      ["Enemies' first attack comes 1 second later", { openingMs: 1000 }],
      ["Weapon hits ignore a quarter of the enemy's armor (magic weapons: of its magic resist)", { pierce: 0.25 }],
    ],
  },
  {
    id: 'mage', name: 'Mage', constellation: 'Owl', sprite: 'stars_mage', slot: 'weapon', kinds: ['wand', 'staff'],
    gearText: 'a wand or staff', blurb: 'Reads a lot. Most of it explodes.',
    effects: [
      ['+5% attack spell damage', { spellDamage: 0.05 }],
      ['+10% max mana', { maxMana: 0.1 }],
      ['Spells cost 5% less mana', { manaCost: 0.05 }],
      ['10% chance that an attack spell hits twice', { echo: 0.1 }],
      ['Critical hits with spells give their mana back', { critRefund: 1 }],
    ],
  },
  {
    id: 'priest', name: 'Priest', constellation: 'Stag', sprite: 'stars_priest', slot: 'weapon', kinds: ['scepter', 'crook'],
    gearText: 'a scepter or crook', blurb: 'Mends what matters, and burns what threatens it.',
    effects: [
      ['+5% healing from spells and food', { healing: 0.05 }],
      ['+10% mana refill', { manaRegen: 0.1 }],
      ['+5 magic resist', { magicResist: 5 }],
      ['Healing spells also deal 25% of their healing to the enemy', { smite: 0.25 }],
      ['Spells and food heal 25% more while you are below half HP', { lowHpHealing: 0.25 }],
    ],
  },
];

export const CLASSES: ClassDef[] = CLASS_LIST.map(({ effects, ...c }) => ({
  ...c,
  stars: effects.map(([text, effect], i) => ({ key: `${c.id}:${i + 1}`, classId: c.id, major: i >= MINOR_STARS, ...STAR_STEPS[i], text, effect })),
}));

export const CLASS_IDS: ClassId[] = CLASSES.map((c) => c.id);
export const CLASS_BY_ID: Record<ClassId, ClassDef> = lookup(CLASSES.map((c) => [c.id, c]));
export const STAR_BY_KEY = lookup(CLASSES.flatMap((c) => c.stars.map((s): [string, StarDef] => [s.key, s])));

export function isClassId(id: unknown): id is ClassId {
  return typeof id === 'string' && id in CLASS_BY_ID;
}

/** Every which-many weapon attack is the strong one (Bear). */
export const STRONG_ATTACK_EVERY = 5;
/** The Tortoise's second wind comes below this share of max HP. */
export const SECOND_WIND_BELOW = 0.25;
