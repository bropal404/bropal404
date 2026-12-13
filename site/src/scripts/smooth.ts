// Inertial (momentum) wheel scrolling for mouse/trackpad desktops, no library.
// The wheel moves a target; the page eases toward it with a frame-rate
// independent exponential lerp. Skipped on touch devices (native momentum is
// already good) and for prefers-reduced-motion. Anchor links glide too,
// honouring scroll-padding-top. Keyboard / scrollbar drags stay native.

import { pull, stretched } from './elastic';

const TAU = 150; // ms: the "weight". Larger = floatier.

let cleanup: (() => void) | undefined;

export function initSmoothScroll() {
  destroySmoothScroll();
  const root = document.documentElement;
  if (
    root.dataset.device === 'mobile' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !matchMedia('(hover: hover) and (pointer: fine)').matches
  )
    return;

  let target = scrollY;
  let pos = scrollY;
  let raf = 0;
  let last = 0;
  const max = () => Math.max(0, root.scrollHeight - innerHeight);
  const clamp = (v: number) => Math.min(max(), Math.max(0, v));

  const step = (now: number) => {
    const dt = Math.min(64, now - last);
    last = now;
    pos += (target - pos) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(target - pos) < 0.4) pos = target;
    scrollTo({ top: pos, behavior: 'instant' });
    raf = pos === target ? 0 : requestAnimationFrame(step);
  };
  const run = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  };
  const sync = () => {
    // Something else scrolled (keyboard, scrollbar, find-in-page): follow it.
    if (!raf) target = pos = scrollY;
  };

  const inScrollable = (el: Element | null) => {
    for (; el && el !== root; el = el.parentElement) {
      const o = getComputedStyle(el).overflowY;
      if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight) return true;
    }
    return false;
  };

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (inScrollable(e.target as Element)) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
    const dy = e.deltaY * unit;
    if (!raf) target = pos = scrollY;
    // At an end (or already stretched): the wheel stretches the page instead.
    const raw = target + dy;
    const atEdge = (raw < 0 && pos < 1) || (raw > max() && pos > max() - 1);
    if (atEdge || stretched()) {
      pull(stretched() ? dy : raw - clamp(raw));
      if (stretched()) return;
    }
    target = clamp(raw);
    run();
  };

  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (a.pathname !== location.pathname || !a.hash) return;
    const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    if (!raf) target = pos = scrollY;
    target = clamp(el.getBoundingClientRect().top + scrollY - pad);
    history.pushState(null, '', a.hash);
    run();
  };

  const ac = new AbortController();
  const { signal } = ac;
  addEventListener('wheel', onWheel, { passive: false, signal });
  addEventListener('scroll', sync, { passive: true, signal });
  addEventListener('keydown', () => !raf && (target = pos = scrollY), { signal });
  document.addEventListener('click', onClick, { signal });
  cleanup = () => {
    cancelAnimationFrame(raf);
    ac.abort();
  };
}

export function destroySmoothScroll() {
  cleanup?.();
  cleanup = undefined;
}
