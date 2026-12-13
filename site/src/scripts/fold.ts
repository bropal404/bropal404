// "··· N earlier commits": collapsed on load (with JS), toggled in place.
// Without JS the older commits simply stay open and the button is hidden.

export function initFold(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('.earlier').forEach((wrap) => {
    const btn = wrap.querySelector<HTMLButtonElement>('.fold');
    const body = wrap.querySelector<HTMLElement>('.earlier-body');
    if (!btn || !body) return;
    const set = (open: boolean) => {
      wrap.toggleAttribute('data-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = (open ? btn.dataset.less : btn.dataset.more) ?? '';
      body.inert = !open;
    };
    set(false);
    btn.addEventListener('click', () => set(!wrap.hasAttribute('data-open')));
  });
}
