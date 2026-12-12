// The hero's attributes. Trained by doing skills (and later combat), but they do NOT
// boost skills: their job is powering the hero in combat. Luck is special: it is
// never trained, it equals 1 + the Lucky Coins you hold.

export type TrainedAttributeId = 'str' | 'dex' | 'con' | 'int' | 'wis';
export type AttributeId = TrainedAttributeId | 'luck';

export interface AttributeDef {
  id: AttributeId;
  name: string;
  short: string;
  /** What it will do once combat exists (Milestone 4). */
  combat: string;
}

export const ATTRIBUTES: AttributeDef[] = [
  { id: 'str', name: 'Strength', short: 'STR', combat: 'Heavy weapon damage and critical hit damage.' },
  { id: 'dex', name: 'Dexterity', short: 'DEX', combat: 'Accuracy, attack speed, evasion and light weapon damage.' },
  { id: 'con', name: 'Constitution', short: 'CON', combat: 'Max HP, damage reduction and how much food heals.' },
  { id: 'int', name: 'Intelligence', short: 'INT', combat: 'Attack spell damage and max mana.' },
  { id: 'wis', name: 'Wisdom', short: 'WIS', combat: 'Healing spell power and mana refill speed.' },
  { id: 'luck', name: 'Luck', short: 'LCK', combat: 'Critical hit chance and item drops.' },
];

export const TRAINED_ATTRIBUTE_IDS: TrainedAttributeId[] = ['str', 'dex', 'con', 'int', 'wis'];

/** Training sources that don't exist yet, shown on the Hero screen. */
export const FUTURE_TRAINING: Record<TrainedAttributeId, string> = {
  str: 'Smithing, heavy weapons',
  dex: 'Cooking, Exploring, light weapons',
  con: 'Cooking, taking hits in combat',
  int: 'Smithing, Enchanting, attack spells',
  wis: 'Exploring, Enchanting, healing spells',
};
