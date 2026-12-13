// Classic page: the branch nav. Smoothly drives the progress fill (--p)
// from 0..1 across section scroll anchors, fills passed and active nodes,
// scrambles section labels on change, and cleans up on navigation swaps.

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789/_-·';

export function createScrambler() {
  const active = new Map<HTMLElement, { raf: number; target: string }>();

  const cancel = (el: HTMLElement) => {
    const prev = active.get(el);
    if (!prev) return;
    cancelAnimationFrame(prev.raf);
    el.textContent = prev.target;
    active.delete(el);
  };

  const cancelAll = () => {
    for (const el of [...active.keys()]) cancel(el);
  };

  const run = (el: HTMLElement, target: string, duration = 240) => {
    cancel(el);
    if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = target;
      return;
    }
    const start = performance.now();
    const len = target.length;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      if (p >= 1) {
        el.textContent = target;
        active.delete(el);
        return;
      }
      const settled = Math.floor(p * len);
      let out = target.slice(0, settled);
      for (let i = settled; i < len; i++) {
        out += target[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      active.set(el, { raf: requestAnimationFrame(step), target });
    };
    active.set(el, { raf: requestAnimationFrame(step), target });
  };

  return { run, cancel, cancelAll };
}

export function trackSections(root: ParentNode): () => void {
  const nav = root.querySelector<HTMLElement>('.c-nav');
  if (!nav) return () => {};

  const items = [...nav.querySelectorAll<HTMLAnchorElement>('a')].map((a) => {
    const labelEl = a.querySelector<HTMLElement>('.c-nav-label');
    return {
      id: a.hash.slice(1),
      a,
      labelEl,
      label: labelEl?.textContent ?? a.getAttribute('aria-label') ?? '',
      target: document.getElementById(a.hash.slice(1)),
    };
  });
  if (items.length === 0) return () => {};

  const now = nav.querySelector<HTMLElement>('.c-nav-now');
  const scrambler = createScrambler();
  const lastIdx = items.length - 1;
  let maxScroll = 0;
  let anchors: number[] = items.map(() => 0);
  let lastActive = -1;

  const measure = () => {
    maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    if (maxScroll <= 0 || items.length === 1) {
      anchors = items.map(() => 0);
      return;
    }
    const triggerOffset = innerHeight * 0.35;
    anchors = items.map((item, i) => {
      if (i === 0) return 0;
      if (i === lastIdx) return maxScroll;
      const top = item.target ? item.target.getBoundingClientRect().top + scrollY : maxScroll;
      const raw = Math.round(top - triggerOffset);
      const min = anchors[i - 1] + 1;
      const max = maxScroll - (lastIdx - i);
      return Math.max(min, Math.min(max, raw));
    });
  };

  const applyState = (activeIdx: number, p: number) => {
    nav.style.setProperty('--p', p.toFixed(4));
    items.forEach(({ a }, i) => {
      if (i === activeIdx) {
        a.setAttribute('aria-current', 'true');
        a.removeAttribute('data-passed');
      } else if (i < activeIdx) {
        a.removeAttribute('aria-current');
        a.setAttribute('data-passed', 'true');
      } else {
        a.removeAttribute('aria-current');
        a.removeAttribute('data-passed');
      }
    });

    if (activeIdx !== lastActive) {
      const next = items[activeIdx];
      if (lastActive === -1) {
        if (now) now.textContent = next?.label ?? '';
      } else {
        const prevLabelEl = items[lastActive]?.labelEl;
        if (prevLabelEl) scrambler.cancel(prevLabelEl);
        if (now) {
          if (getComputedStyle(now).display !== 'none') scrambler.run(now, next.label, 240);
          else now.textContent = next.label;
        }
        if (next.labelEl && (!now || getComputedStyle(now).display === 'none')) {
          scrambler.run(next.labelEl, next.label, 220);
        }
      }
      lastActive = activeIdx;
    }
  };

  let queued = false;
  const update = () => {
    queued = false;
    if (maxScroll <= 0 || lastIdx === 0) {
      applyState(0, 0);
      return;
    }
    const y = Math.max(0, Math.min(maxScroll, scrollY));
    if (y >= maxScroll - 2) {
      applyState(lastIdx, 1);
      return;
    }
    let active = 0;
    for (let i = 1; i < items.length; i++) {
      if (y >= anchors[i]) active = i;
      else break;
    }
    const span = anchors[active + 1] - anchors[active];
    const frac = span > 0 ? Math.min(1, Math.max(0, (y - anchors[active]) / span)) : 0;
    const p = (active + frac) / lastIdx;
    applyState(active, p);
  };

  const scheduleUpdate = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  const remeasureAndUpdate = () => {
    measure();
    update();
  };

  const ac = new AbortController();
  addEventListener('scroll', scheduleUpdate, { passive: true, signal: ac.signal });
  addEventListener('resize', remeasureAndUpdate, { passive: true, signal: ac.signal });

  let ro: ResizeObserver | undefined;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(remeasureAndUpdate);
    ro.observe(document.documentElement);
  }

  remeasureAndUpdate();

  return () => {
    ac.abort();
    ro?.disconnect();
    scrambler.cancelAll();
  };
}
