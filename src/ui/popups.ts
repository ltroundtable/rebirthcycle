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
  /** Gold from enemies and stealing (v0.20.0). */
  gold: boolean;
  /** Lucky Coins open a window (on) or show a corner notification (off). */
  coinWindow: boolean;
  /** How long every pop-up stays on screen, warnings included. */
  seconds: number;
}

/** The on/off switches. */
export type PopupOption = Exclude<keyof PopupSettings, 'seconds'>;

export const POPUP_SECONDS = { min: 1, max: 10, step: 0.5, default: 3.5 };

export const POPUP_OPTIONS: { id: PopupOption; name: string; example: string }[] = [
  { id: 'skillLevels', name: 'Skill levels', example: '"Woodcutting level 12!" and new unlocks' },
  { id: 'attributeLevels', name: 'Attribute levels', example: '"Strength 15"' },
  { id: 'masteryLevels', name: 'Mastery levels', example: 'Action, enemy and attribute mastery, and class levels' },
  { id: 'items', name: 'Items', example: 'Every item you get, like "+1 Pine Log"' },
  { id: 'bankTotals', name: 'Bank totals on items', example: 'Adds how many you now have, like "(245 in bank)"' },
  { id: 'gold', name: 'Gold', example: 'Gold from enemies and stealing, like "+12 Gold"' },
  { id: 'coinWindow', name: 'Lucky Coin window', example: 'On: a window for each Lucky Coin. Off: a gold notification in the corner instead' },
];

const STORAGE_KEY = 'rebirthcycle.popups';

const DEFAULTS: PopupSettings = {
  skillLevels: true,
  attributeLevels: true,
  masteryLevels: true,
  items: true,
  bankTotals: true,
  gold: true,
  coinWindow: true,
  seconds: POPUP_SECONDS.default,
};

const SWITCHES: PopupOption[] = ['skillLevels', 'attributeLevels', 'masteryLevels', 'items', 'bankTotals', 'gold', 'coinWindow'];

/** Keeps the timer inside the slider's range, on a half-second step. */
function cleanSeconds(n: unknown): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return POPUP_SECONDS.default;
  const stepped = Math.round(n / POPUP_SECONDS.step) * POPUP_SECONDS.step;
  return Math.min(POPUP_SECONDS.max, Math.max(POPUP_SECONDS.min, stepped));
}

let cached: PopupSettings | null = null;

export function popupSettings(): PopupSettings {
  if (cached) return cached;
  const settings = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
    for (const key of SWITCHES) {
      if (typeof saved[key] === 'boolean') settings[key] = saved[key];
    }
    if (saved.seconds !== undefined) settings.seconds = cleanSeconds(saved.seconds);
  } catch {
    // Storage blocked or unreadable: use the defaults.
  }
  cached = settings;
  return settings;
}

export function popupSeconds(): number {
  return popupSettings().seconds;
}

function store(next: PopupSettings): void {
  cached = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the choice still applies until the page is closed.
  }
}

export function setPopupSetting(id: PopupOption, on: boolean): void {
  store({ ...popupSettings(), [id]: on });
}

export function setPopupSeconds(seconds: number): void {
  store({ ...popupSettings(), seconds: cleanSeconds(seconds) });
}
