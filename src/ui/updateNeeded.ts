import { sprite } from '../art/sprites';
import { h } from './dom';

/**
 * Replaces the whole page when this copy of the game is older than the one that made the save.
 * The save is left untouched; refreshing loads the new version.
 */
export function showUpdateNeeded(root: HTMLElement): void {
  document.querySelectorAll('.modal-overlay, .toasts').forEach((el) => el.remove());
  root.replaceChildren(
    h(
      'div',
      { class: 'update-screen' },
      h(
        'div',
        { class: 'update-card' },
        sprite('tree_ashwood', 64),
        h('h1', null, 'Update needed'),
        h(
          'p',
          null,
          'Your save was made by a newer version of Rebirth Cycle. To protect your progress, this older copy of the page will not load or change it.',
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'btn primary',
            // A fresh query string skips any cached copy of the old page.
            onClick: () => location.replace(`${location.pathname}?refresh=${Date.now()}`),
          },
          'Refresh to update',
        ),
        h('p', { class: 'muted' }, 'If this keeps appearing, wait a few minutes and try again. Updates can take a moment to reach every device.'),
      ),
    ),
  );
}
