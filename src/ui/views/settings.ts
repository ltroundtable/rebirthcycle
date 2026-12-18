import { offlineCapHours } from '../../game/upgrades';
import { journalTabs } from './journal';
import type { GameState } from '../../game/state';
import { h, setText } from '../dom';
import { fmtDuration } from '../format';
import { confirmModal } from '../modal';
import { POPUP_OPTIONS, POPUP_SECONDS, popupSeconds, popupSettings, setPopupSeconds, setPopupSetting } from '../popups';
import { currentThemeId, setTheme, THEMES } from '../theme';
import type { AppContext, View } from '../types';

export const GAME_VERSION = '0.23.0';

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

/** Slider for how long pop-ups stay on screen. Shows a sample pop-up when you let go. */
function popupTimer(ctx: AppContext): HTMLElement {
  const value = h('span', { class: 'popup-timer-value' });
  const slider = h('input', {
    type: 'range',
    min: String(POPUP_SECONDS.min),
    max: String(POPUP_SECONDS.max),
    step: String(POPUP_SECONDS.step),
    'aria-label': 'How long pop-ups last, in seconds',
  });
  slider.value = String(popupSeconds());
  const seconds = () => Number(slider.value);
  const show = () => setText(value, `${seconds()}s`);
  slider.addEventListener('input', () => {
    setPopupSeconds(seconds());
    show();
  });
  slider.addEventListener('change', () => {
    ctx.toast(`Pop-ups now last ${seconds()} second${seconds() === 1 ? '' : 's'}.`, 'info', { key: 'popup-timer-sample' });
  });
  show();
  return h(
    'div',
    { class: 'popup-timer' },
    h(
      'div',
      { class: 'popup-timer-top' },
      h(
        'span',
        { class: 'switch-text' },
        h('span', { class: 'switch-name' }, 'Pop-ups last'),
        h('span', { class: 'switch-example' }, `${POPUP_SECONDS.min} to ${POPUP_SECONDS.max} seconds, for every pop-up`),
      ),
      value,
    ),
    slider,
  );
}

/** Pop-up switches: which progress pop-ups show in the corner. Saved on this device only. */
function popupsSection(ctx: AppContext): HTMLElement {
  const rows = POPUP_OPTIONS.map((opt) => {
    const input = h('input', { type: 'checkbox', class: 'switch-input', role: 'switch' });
    input.checked = popupSettings()[opt.id];
    const row = h(
      'label',
      { class: `switch-row${opt.id === 'bankTotals' ? ' sub' : ''}` },
      h('span', { class: 'switch-text' }, h('span', { class: 'switch-name' }, opt.name), h('span', { class: 'switch-example' }, opt.example)),
      input,
      h('span', { class: 'switch-track', 'aria-hidden': 'true' }),
    );
    input.addEventListener('change', () => {
      setPopupSetting(opt.id, input.checked);
      sync();
    });
    return { opt, input, row };
  });
  // Bank totals only apply to item pop-ups.
  function sync() {
    const itemsOn = popupSettings().items;
    for (const r of rows) {
      if (r.opt.id !== 'bankTotals') continue;
      r.input.disabled = !itemsOn;
      r.row.classList.toggle('disabled', !itemsOn);
    }
  }
  sync();
  return h(
    'div',
    { class: 'settings-section' },
    h('h2', null, 'Pop-ups'),
    h(
      'p',
      null,
      'Choose which progress pop-ups show in the corner. Warnings, like running out of food, always show, and so do Lucky Coins (as a window or a notification) and achievements. Saved on this device only.',
    ),
    h('div', { class: 'switch-list' }, ...rows.map((r) => r.row)),
    popupTimer(ctx),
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
    journalTabs(ctx, 'settings'),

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

    popupsSection(ctx),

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
      h('p', null, `Rebirth Cycle v${GAME_VERSION} · Milestone 5 playtest`),
      h('p', null, `Offline progress: up to ${offlineCapHours(game.state)} hours while the game is closed.`),
    ),
  );

  function update(now: number) {
    setText(lastSaved, `Last saved ${fmtDuration(now - game.state.lastSaved)} ago.`);
  }
  update(Date.now());

  return { el, update };
}
