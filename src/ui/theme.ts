// Color themes: an accent color plus a matching tint on the dark backgrounds.
// Saved per device (not in the save code), so phone and computer can differ.

export interface Theme {
  id: string;
  name: string;
  vars: {
    accent: string;
    accent2: string;
    bg: string;
    panel: string;
    panel2: string;
    border: string;
    borderHover: string;
    /** Darkest shade: empty bars and text boxes. */
    well: string;
  };
}

export const THEMES: Theme[] = [
  {
    id: 'ember',
    name: 'Ember',
    vars: { accent: '#ff9a3c', accent2: '#ffcf6b', bg: '#15121b', panel: '#1f1a28', panel2: '#2a2336', border: '#3a3148', borderHover: '#57496b', well: '#0e0b13' },
  },
  {
    id: 'forest',
    name: 'Forest',
    vars: { accent: '#6fcf6a', accent2: '#c8ef8a', bg: '#0f1612', panel: '#17211a', panel2: '#203024', border: '#2f4535', borderHover: '#46644d', well: '#090e0b' },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    vars: { accent: '#4fb3ff', accent2: '#9fdcff', bg: '#0e131b', panel: '#151d29', panel2: '#1d2837', border: '#2c3b50', borderHover: '#41587a', well: '#080c12' },
  },
  {
    id: 'amethyst',
    name: 'Amethyst',
    vars: { accent: '#b98cff', accent2: '#e0c8ff', bg: '#14101c', panel: '#1d1629', panel2: '#271e37', border: '#3a2d50', borderHover: '#554377', well: '#0c0912' },
  },
  {
    id: 'rose',
    name: 'Rose',
    vars: { accent: '#ff7aa8', accent2: '#ffc2d6', bg: '#1a1015', panel: '#24161d', panel2: '#301e27', border: '#462c39', borderHover: '#664155', well: '#11090d' },
  },
  {
    id: 'frost',
    name: 'Frost',
    vars: { accent: '#9fe3ff', accent2: '#e8f7ff', bg: '#11151a', panel: '#192028', panel2: '#222b35', border: '#33414f', borderHover: '#4b5f73', well: '#0a0d11' },
  },
];

const STORAGE_KEY = 'rebirthcycle.theme';

export function currentThemeId(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    // Storage blocked: fall back to the default.
  }
  return THEMES[0].id;
}

export function applyTheme(id: string): void {
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0];
  const style = document.documentElement.style;
  style.setProperty('--accent', theme.vars.accent);
  style.setProperty('--accent-2', theme.vars.accent2);
  style.setProperty('--bg', theme.vars.bg);
  style.setProperty('--panel', theme.vars.panel);
  style.setProperty('--panel-2', theme.vars.panel2);
  style.setProperty('--border', theme.vars.border);
  style.setProperty('--border-hover', theme.vars.borderHover);
  style.setProperty('--well', theme.vars.well);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.vars.panel);
}

export function setTheme(id: string): void {
  applyTheme(id);
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Storage blocked: the theme still applies until the page is closed.
  }
}
