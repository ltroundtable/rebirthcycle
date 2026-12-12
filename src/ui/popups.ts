// Which progress pop-ups show in the corner. Saved per device (not in the save code),
// like the theme, so phone and computer can differ. Warnings and replies to your own
// button presses always show.

export interface PopupSettings {
  skillLevels: boolean;
  attributeLevels: boolean;
  masteryLevels: boolean;
  items: boolean;
  /** Add "(245 in bank)" to item pop-ups. Only matters while `items` is on. */
  bankTotals: boolean;
}

export type PopupOption = keyof PopupSettings;

export const POPUP_OPTIONS: { id: PopupOption; name: string; example: string }[] = [
  { id: 'skillLevels', name: 'Skill levels', example: '"Woodcutting level 12!" and new unlocks' },
  { id: 'attributeLevels', name: 'Attribute levels', example: '"Strength 15"' },
  { id: 'masteryLevels', name: 'Mastery levels', example: 'Action, enemy and attribute mastery' },
  { id: 'items', name: 'Items', example: 'Every item you get, like "+1 Pine Log"' },
  { id: 'bankTotals', name: 'Bank totals on items', example: 'Adds how many you now have, like "(245 in bank)"' },
];

const STORAGE_KEY = 'rebirthcycle.popups';

const DEFAULTS: PopupSettings = {
  skillLevels: true,
  attributeLevels: true,
  masteryLevels: true,
  items: true,
  bankTotals: true,
};

let cached: PopupSettings | null = null;

export function popupSettings(): PopupSettings {
  if (cached) return cached;
  const settings = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
    for (const key of Object.keys(DEFAULTS) as PopupOption[]) {
      if (typeof saved[key] === 'boolean') settings[key] = saved[key];
    }
  } catch {
    // Storage blocked or unreadable: use the defaults.
  }
  cached = settings;
  return settings;
}

export function setPopupSetting(id: PopupOption, on: boolean): void {
  cached = { ...popupSettings(), [id]: on };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cached));
  } catch {
    // Storage blocked: the choice still applies until the page is closed.
  }
}
