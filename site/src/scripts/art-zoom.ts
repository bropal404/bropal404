// Phone only: illustrations are hidden; tapping an entry's title opens a card
// with the drawing and details in a modal <dialog>. The live <svg> is moved into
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
  let info: HTMLElement | undefined;
  let slot: HTMLElement | undefined;
  let opener: HTMLElement | undefined;

  const build = () => {
    dialog = document.createElement('dialog');
    dialog.className = 'art-dialog';
    dialog.setAttribute('aria-label', 'Illustration');
    dialog.innerHTML =
      '<div class="art-card"><div class="art-stage"></div><div class="art-info"></div></div>' +
      '<button type="button" class="art-close" aria-label="Close">' +
      '<svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg>' +
      '</button>';
    stage = dialog.querySelector('.art-stage') as HTMLElement;
    info = dialog.querySelector('.art-info') as HTMLElement;
    document.body.append(dialog);
    // tap outside the drawing (backdrop or empty dialog area) closes
    dialog.addEventListener('click', (e) => {
      const t = e.target as Element;
      if (t.closest('.art-close') || !t.closest('.art-card')) dialog?.close();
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
    const s = btn.closest<HTMLElement>('.entry')?.querySelector<HTMLElement>('.art-slot') ?? undefined;
    const svg = s?.querySelector('.art');
    if (!s || !svg) return;
    if (!dialog) build();
    slot = s;
    opener = btn;
    stage!.append(svg);
    // Card details are copied from the entry itself, so they never drift.
    const entry = btn.closest('.entry');
    info!.replaceChildren();
    for (const sel of ['.meta', '.title', '.kicker', '.authors', '.text', '.links']) {
      const el = entry?.querySelector(`.body > ${sel}`);
      if (el) info!.append(el.cloneNode(true));
    }
    dialog!.setAttribute('aria-label', entry?.querySelector('.title')?.textContent || 'Illustration');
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
    dialog = stage = info = slot = opener = undefined;
  };
}

export function destroyArtZoom() {
  cleanup?.();
  cleanup = undefined;
}
