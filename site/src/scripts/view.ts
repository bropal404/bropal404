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
    root.querySelectorAll('.c-sec, .site-foot').forEach((s) => io.observe(s));
  }
  setActive(links.keys().next().value ?? '');

  // Progress line fallback, and the last section (the short footer) can never
  // reach the middle band, so mark it active at the very bottom.
  const sda = CSS.supports('animation-timeline: scroll()');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const drawLine = !sda || reduced;
  const lastId = [...links.keys()].at(-1) ?? '';
  let queued = false;
  let atEnd = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (drawLine) nav.style.setProperty('--p', String(max > 0 ? Math.min(1, scrollY / max) : 0));
    const end = scrollY >= max - 2;
    if (end && !atEnd) setActive(lastId);
    atEnd = end;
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
