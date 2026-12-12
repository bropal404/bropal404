// Classic page: highlight the jump-menu link for the section in view.

export function trackSections(root: ParentNode) {
  const links = new Map(
    [...root.querySelectorAll<HTMLAnchorElement>('.c-index a')].map((a) => [a.hash.slice(1), a]),
  );
  if (!links.size || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (seen) => {
      for (const e of seen) {
        if (!e.isIntersecting) continue;
        links.forEach((a, id) => a.classList.toggle('on', id === e.target.id));
      }
    },
    { rootMargin: '-30% 0px -60% 0px' },
  );
  root.querySelectorAll('.c-sec').forEach((s) => io.observe(s));
}
