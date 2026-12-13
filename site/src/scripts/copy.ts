// Email links: a click copies the address and shows "copied" for 1.5 s.
// Without the Clipboard API (or if copying fails) the mailto: link just works.

export function copyEmail(root: ParentNode = document) {
  if (!navigator.clipboard?.writeText) return;
  root.querySelectorAll<HTMLAnchorElement>('a[data-copy]').forEach((a) => {
    if (a.dataset.copyBound) return;
    a.dataset.copyBound = '1';
    const text = a.querySelector<HTMLElement>('.email-text') ?? a;
    const address = a.dataset.copy!;
    let timer: number | undefined;
    a.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await navigator.clipboard.writeText(address);
      } catch {
        location.href = a.href; // fall back to the mail client
        return;
      }
      text.textContent = 'copied';
      clearTimeout(timer);
      timer = window.setTimeout(() => (text.textContent = address), 1500);
    });
  });
}
