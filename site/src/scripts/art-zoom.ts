// Phone only: each Timeline illustration is a small thumbnail; tapping it
// opens the drawing large in a modal <dialog>. The live <svg> is moved into
// the dialog (not cloned) so its loops, clip-path ids and draw-in state carry
// over, and it goes back into its slot on close.

const PHONE = '(max-width: 639px)';

let cleanup: (() => void) | undefined;

export function initArtZoom() {
  destroyArtZoom();
  if (!document.querySelector('.art-slot')) return;

  const ac = new AbortController();
  const { signal } = ac;
  let dialog: HTMLDialogElement | undefined;
  let stage: HTMLElement | undefined;
  let slot: HTMLElement | undefined;
  let opener: HTMLElement | undefined;

  const build = () => {
    dialog = document.createElement('dialog');
    dialog.className = 'art-dialog';
    dialog.setAttribute('aria-label', 'Illustration');
    dialog.innerHTML =
      '<div class="art-stage"></div>' +
      '<button type="button" class="art-close" aria-label="Close">' +
      '<svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg>' +
      '</button>';
    stage = dialog.querySelector('.art-stage') as HTMLElement;
    document.body.append(dialog);
    // tap outside the drawing (backdrop or empty dialog area) closes
    dialog.addEventListener('click', (e) => {
      if (!(e.target as Element).closest('.art, .art-close') || (e.target as Element).closest('.art-close'))
        dialog?.close();
    });
    dialog.addEventListener('close', restore);
  };

  const restore = () => {
    const svg = stage?.querySelector('.art');
    if (svg && slot) slot.prepend(svg);
    document.documentElement.classList.remove('art-open-lock');
    opener?.focus({ preventScroll: true });
    slot = opener = undefined;
  };

  const open = (btn: HTMLElement) => {
    const s = btn.closest<HTMLElement>('.art-slot');
    const svg = s?.querySelector('.art');
    if (!s || !svg) return;
    if (!dialog) build();
    slot = s;
    opener = btn;
    stage!.append(svg);
    document.documentElement.classList.add('art-open-lock');
    dialog!.showModal();
  };

  document.addEventListener(
    'click',
    (e) => {
      if (!matchMedia(PHONE).matches) return;
      const btn = (e.target as Element).closest<HTMLElement>('.art-open');
      if (btn) open(btn);
    },
    { signal },
  );
  // Rotating to a wide screen while open: the drawing goes home.
  matchMedia(PHONE).addEventListener('change', (e) => !e.matches && dialog?.open && dialog.close(), { signal });

  cleanup = () => {
    ac.abort();
    if (dialog?.open) dialog.close(); // fires restore() synchronously-ish
    if (stage?.querySelector('.art')) restore();
    dialog?.remove();
    dialog = stage = slot = opener = undefined;
  };
}

export function destroyArtZoom() {
  cleanup?.();
  cleanup = undefined;
}
