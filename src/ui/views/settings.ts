import { OFFLINE_CAP_HOURS } from '../../game/game';
import type { GameState } from '../../game/state';
import { h, setText } from '../dom';
import { fmtDuration } from '../format';
import { confirmModal } from '../modal';
import { currentThemeId, setTheme, THEMES } from '../theme';
import type { AppContext, View } from '../types';

export const GAME_VERSION = '0.6.0';

/** Theme picker: one swatch per theme. Applies instantly; saved on this device only. */
function themeSection(): HTMLElement {
  const swatches = THEMES.map((theme) => {
    const btn = h(
      'button',
      {
        type: 'button',
        class: 'theme-swatch',
        'aria-label': `${theme.name} theme`,
        style: `--swatch-accent: ${theme.vars.accent}; --swatch-panel: ${theme.vars.panel}; --swatch-border: ${theme.vars.border}`,
        onClick: () => {
          setTheme(theme.id);
          mark();
        },
      },
      h('span', { class: 'theme-swatch-dot' }),
      h('span', { class: 'theme-swatch-name' }, theme.name),
    );
    return { theme, btn };
  });
  function mark() {
    const current = currentThemeId();
    for (const { theme, btn } of swatches) {
      btn.classList.toggle('selected', theme.id === current);
      btn.setAttribute('aria-pressed', String(theme.id === current));
    }
  }
  mark();
  return h(
    'div',
    { class: 'settings-section' },
    h('h2', null, 'Theme'),
    h('p', null, 'Pick a color theme. It is saved on this device only, so your phone and computer can use different themes.'),
    h('div', { class: 'theme-grid' }, ...swatches.map((s) => s.btn)),
  );
}

export function settingsView(ctx: AppContext): View {
  const { game } = ctx;

  // --- Saving ---
  const lastSaved = h('p', null);

  // --- Save codes ---
  const exportBox = h('textarea', {
    class: 'code',
    rows: '3',
    readonly: true,
    hidden: true,
    'aria-label': 'Your save code',
  });
  const importBox = h('textarea', {
    class: 'code',
    rows: '3',
    placeholder: 'Paste a save code here',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    'aria-label': 'Save code to load',
  });

  async function copyCode() {
    const code = game.exportCode();
    exportBox.value = code;
    exportBox.hidden = false;
    try {
      await navigator.clipboard.writeText(code);
      ctx.toast('Save code copied. Paste it somewhere safe.', 'good');
    } catch {
      exportBox.focus();
      exportBox.select();
      ctx.toast('Copy the code from the box below.');
    }
  }

  function loadCode() {
    const code = importBox.value.trim();
    if (!code) {
      ctx.toast('Paste a save code first.', 'warn');
      return;
    }
    let loaded: GameState;
    try {
      loaded = game.readCode(code, Date.now());
    } catch (e) {
      ctx.toast(e instanceof Error ? e.message : 'Could not read that save code.', 'warn');
      return;
    }
    confirmModal(
      'Load this save?',
      'This replaces your current progress on this device. Copy your own save code first if you want to keep it.',
      'Load save',
      () => {
        game.applyLoadedState(loaded, Date.now());
        ctx.refresh();
        ctx.toast('Save loaded.', 'good');
      },
    );
  }

  function deleteSave() {
    confirmModal(
      'Delete your save?',
      'This permanently deletes all progress on this device and starts a new game. It cannot be undone. Copy your save code first if you might want it back.',
      'Delete save',
      () => {
        game.reset(Date.now());
        ctx.refresh();
        ctx.toast('Save deleted. A new game has started.');
      },
      true,
    );
  }

  const el = h(
    'section',
    { class: 'page' },
    h('h1', { class: 'page-title' }, 'Settings'),

    h(
      'div',
      { class: 'settings-section' },
      h('h2', null, 'Saving'),
      h('p', null, 'Your progress saves automatically on this device every few seconds.'),
      lastSaved,
      h(
        'div',
        { class: 'btn-row' },
        h(
          'button',
          {
            type: 'button',
            class: 'btn',
            onClick: () => ctx.toast(game.save() ? 'Game saved.' : 'Saving failed: this browser is blocking storage.', 'good'),
          },
          'Save now',
        ),
      ),
    ),

    themeSection(),

    h(
      'div',
      { class: 'settings-section' },
      h('h2', null, 'Save code'),
      h(
        'p',
        null,
        'Use a save code to back up your game or move it to another device, like from your computer to your phone.',
      ),
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn primary', onClick: copyCode }, 'Copy save code')),
      exportBox,
      h('h3', null, 'Load a save code'),
      importBox,
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onClick: loadCode }, 'Load save code')),
    ),

    h(
      'div',
      { class: 'settings-section danger-zone' },
      h('h2', null, 'Start over'),
      h('p', null, 'Deletes your save on this device and starts a brand-new game.'),
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn danger', onClick: deleteSave }, 'Delete save')),
    ),

    h(
      'div',
      { class: 'settings-section' },
      h('h2', null, 'About'),
      h('p', null, `Rebirth Cycle v${GAME_VERSION} · Milestone 3 playtest`),
      h('p', null, `Offline progress: up to ${OFFLINE_CAP_HOURS} hours while the game is closed.`),
    ),
  );

  function update(now: number) {
    setText(lastSaved, `Last saved ${fmtDuration(now - game.state.lastSaved)} ago.`);
  }
  update(Date.now());

  return { el, update };
}
