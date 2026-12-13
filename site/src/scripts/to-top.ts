// "Back to top" button: appears after about a screen of scrolling and hides
// again near the top. Uses native smooth scrolling (instant under
// prefers-reduced-motion); smooth.ts follows along via its scroll listener.

let cleanup: (() => void) | undefined;

export function initToTop() {
  destroyToTop();
  const btn = document.querySelector<HTMLButtonElement>('.to-top');
  if (!btn) return;

  let shown = false;
  const update = () => {
    const show = scrollY > innerHeight * 0.9;
    if (show === shown) return;
    shown = show;
    if (show) btn.hidden = false;
    // next frame so the opacity/translate transition runs after un-hiding
    requestAnimationFrame(() => btn.classList.toggle('show', show));
    btn.tabIndex = show ? 0 : -1;
    btn.toggleAttribute('inert', !show);
  };
  const hideEnd = (e: TransitionEvent) => {
    if (e.target === btn && e.propertyName === 'opacity' && !shown) btn.hidden = true;
  };

  const ac = new AbortController();
  const { signal } = ac;
  addEventListener('scroll', update, { passive: true, signal });
  addEventListener('resize', update, { passive: true, signal });
  btn.addEventListener('transitionend', hideEnd, { signal });
  btn.addEventListener(
    'click',
    () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
    },
    { signal },
  );
  update();
  cleanup = () => ac.abort();
}

export function destroyToTop() {
  cleanup?.();
  cleanup = undefined;
}
