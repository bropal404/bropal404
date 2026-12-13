// "··· N earlier commits": collapsed on load (with JS), toggled in place.
// Without JS the older commits simply stay open and the button is hidden.
import { reveal } from './motion';

export function initFold(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('.earlier').forEach((wrap) => {
    const btn = wrap.querySelector<HTMLButtonElement>('.fold');
    const body = wrap.querySelector<HTMLElement>('.earlier-body');
    if (!btn || !body || btn.dataset.foldBound) return;
    btn.dataset.foldBound = '1';
    const set = (open: boolean) => {
      wrap.toggleAttribute('data-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = (open ? btn.dataset.less : btn.dataset.more) ?? '';
      body.inert = !open;
      if (open) reveal(body);
    };
    set(false);
    // Enable the grid-row transition only after initial state is applied so
    // loading or swapping to Timeline never triggers a collapse jump.
    requestAnimationFrame(() => wrap.setAttribute('data-ready', ''));
    btn.addEventListener('click', () => set(!wrap.hasAttribute('data-open')));
  });
}
