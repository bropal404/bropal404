// Scroll reveals (Classic sections/rows, Timeline entries/tags) and tooltip dismissal.
// CSS only hides [data-reveal] under html.js and prefers-reduced-motion: no-preference.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let activeObserver: IntersectionObserver | undefined;
let globalsBound = false;

/** Mark [data-reveal] elements with .in as they scroll into view. */
export function reveal(root: ParentNode = document, instantInView = false) {
  const els = [...root.querySelectorAll<HTMLElement>('[data-reveal]:not(.in)')];
  if (els.length === 0) return;

  if (reduced() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }

  const remaining: HTMLElement[] = [];
  for (const el of els) {
    if (instantInView && el.getBoundingClientRect().top < innerHeight * 0.95) {
      el.classList.add('in');
    } else {
      remaining.push(el);
    }
  }
  if (remaining.length === 0) return;

  if (!activeObserver) {
    activeObserver = new IntersectionObserver(
      (seen) => {
        for (const e of seen) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('in');
          activeObserver?.unobserve(e.target);
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -3% 0px' },
    );
  }
  remaining.forEach((el) => activeObserver?.observe(el));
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
const syncScrolled = () => document.documentElement.classList.toggle('scrolled', scrollY > 0);

function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;
  dismissibleTips();
  addEventListener('scroll', syncScrolled, { passive: true });
}

export function cleanupMotion() {
  activeObserver?.disconnect();
  activeObserver = undefined;
}

export function initMotion(instantInView = false) {
  cleanupMotion();
  bindGlobals();
  syncScrolled();
  reveal(document, instantInView);
}
