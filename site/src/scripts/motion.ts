// Scroll reveals (graph draw-in, entry fade/rise) and tooltip dismissal.
// The CSS only hides things under html.js, and never under reduced motion.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mark [data-reveal] elements with .in as they scroll into view. */
export function reveal(root: ParentNode = document) {
  const els = [...root.querySelectorAll<HTMLElement>('[data-reveal]:not(.in)')];
  if (reduced() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (seen) => {
      for (const e of seen) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -2% 0px' },
  );
  els.forEach((el) => io.observe(el));
}

/** Escape hides an open commit tooltip (WCAG 1.4.13) until the pointer/focus leaves. */
function dismissibleTips() {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.node:hover, .node:focus').forEach((n) => n.classList.add('tip-off'));
  });
  const reset = (e: Event) => (e.target as Element).classList?.remove('tip-off');
  document.addEventListener('focusout', reset);
  document.addEventListener('mouseout', reset);
}

/** Fallback for the header hairline where scroll-driven animations are missing. */
function scrolledFlag() {
  if (CSS.supports('animation-timeline: scroll()')) return;
  const set = () => document.documentElement.classList.toggle('scrolled', scrollY > 0);
  addEventListener('scroll', set, { passive: true });
  set();
}

export function initMotion() {
  reveal();
  scrolledFlag();
  dismissibleTips();
}
