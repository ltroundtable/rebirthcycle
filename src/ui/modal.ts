import { h, type Child } from './dom';

export interface ModalButton {
  label: string;
  kind?: 'primary' | 'danger' | 'plain';
  /** Return false to keep the modal open. */
  action?: () => void | false;
}

/** Opens a dialog. Returns a function that closes it. */
export function openModal(title: string, body: Child[], buttons: ModalButton[], className = ''): () => void {
  const overlay = h('div', { class: 'modal-overlay' });
  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };

  const buttonEls = buttons.map((b) =>
    h(
      'button',
      {
        type: 'button',
        class: `btn${b.kind === 'primary' ? ' primary' : b.kind === 'danger' ? ' danger solid' : ''}`,
        onClick: () => {
          if (b.action?.() === false) return;
          close();
        },
      },
      b.label,
    ),
  );

  overlay.append(
    h(
      'div',
      { class: `modal${className ? ' ' + className : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('h2', null, title),
      h('div', { class: 'modal-body' }, ...body),
      h('div', { class: 'btn-row' }, ...buttonEls),
    ),
  );
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', onKey);
  document.body.append(overlay);
  // Without scrolling, so a long list (the away report) opens at its top.
  buttonEls[buttonEls.length - 1]?.focus({ preventScroll: true });
  return close;
}

export function confirmModal(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void,
  danger = false,
): void {
  openModal(title, [h('p', null, message)], [
    { label: 'Cancel', kind: 'plain' },
    { label: confirmLabel, kind: danger ? 'danger' : 'primary', action: onConfirm },
  ]);
}
