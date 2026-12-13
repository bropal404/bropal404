// Classic page: the branch nav. Marks the section in view (aria-current, the
// node fills) and, where scroll-driven animations are missing, draws the
// progress line from a scroll listener instead.

export function trackSections(root: ParentNode) {
  const nav = root.querySelector<HTMLElement>('.c-nav');
  if (!nav) return;
  const links = new Map(
    [...nav.querySelectorAll<HTMLAnchorElement>('a')].map((a) => [a.hash.slice(1), a]),
  );
  const now = nav.querySelector<HTMLElement>('.c-nav-now');

  const setActive = (id: string) => {
    links.forEach((a, key) => {
      if (key === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (now) now.textContent = links.get(id)?.querySelector('.c-nav-label')?.textContent ?? '';
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (seen) => {
        for (const e of seen) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    root.querySelectorAll('.c-sec').forEach((s) => io.observe(s));
  }
  setActive(links.keys().next().value ?? '');

  const sda = CSS.supports('animation-timeline: scroll()');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (sda && !reduced) return;
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty('--p', String(max > 0 ? Math.min(1, scrollY / max) : 0));
  };
  addEventListener(
    'scroll',
    () => {
      if (!queued) requestAnimationFrame(update);
      queued = true;
    },
    { passive: true },
  );
  update();
}
