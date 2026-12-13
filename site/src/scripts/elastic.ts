// Elastic page ends: pulling past the top or bottom stretches the page with
// rubber-band resistance, then it springs back. Wheel input is fed in by
// smooth.ts; touch is handled here (skipped on iOS, which bounces natively).

const LIMIT = 160; // px: the furthest the page can stretch
const TAU = 120; // ms: spring-back time constant

let over = 0; // >0: stretched past the bottom, <0: past the top
let raf = 0;
let last = 0;
let holdUntil = 0;
let held = false; // a finger is down and pulling

const apply = () => {
  document.body.style.transform = over ? `translate3d(0, ${(-over).toFixed(2)}px, 0)` : '';
};
// Rubber band: displacement approaches LIMIT asymptotically.
const band = (d: number) => Math.sign(d) * LIMIT * (1 - 1 / (Math.abs(d) / LIMIT + 1));

const loop = (now: number) => {
  const dt = Math.min(64, now - last);
  last = now;
  if (!held && now > holdUntil) {
    over *= Math.exp(-dt / TAU);
    if (Math.abs(over) < 0.3) over = 0;
  }
  apply();
  raf = over || held ? requestAnimationFrame(loop) : 0;
};
const run = () => {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(loop);
};

export const stretched = () => over !== 0;

/** Wheel overscroll: delta > 0 pushes past the bottom, < 0 past the top. */
export function pull(delta: number) {
  const prev = over;
  const outward = over === 0 || Math.sign(delta) === Math.sign(over);
  const k = outward ? 1 - Math.min(1, Math.abs(over) / LIMIT) : 1;
  over += delta * 0.4 * k;
  // Pushing back the other way releases the stretch; never flip to the other end.
  if (prev !== 0 && Math.sign(over) !== Math.sign(prev)) over = 0;
  holdUntil = performance.now() + 90;
  run();
}

let ac: AbortController | undefined;

export function initElastic() {
  destroyElastic();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ac = new AbortController();
  const { signal } = ac;
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (iOS) return;

  const root = document.documentElement;
  root.style.overscrollBehaviorY = 'none'; // no Android glow/stretch underneath ours
  let startY = 0;
  let base = 0;
  const atTop = () => scrollY <= 0;
  const atBottom = () => scrollY >= root.scrollHeight - innerHeight - 1;

  addEventListener(
    'touchstart',
    (e) => {
      startY = e.touches[0].clientY;
      base = over;
    },
    { passive: true, signal },
  );
  addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length !== 1) return;
      const dy = startY - e.touches[0].clientY; // >0: finger moving up (towards bottom)
      const pulling = (atTop() && dy < 0) || (atBottom() && dy > 0) || held;
      if (!pulling || !e.cancelable) return;
      e.preventDefault();
      held = true;
      over = band(dy * 0.9 + base);
      if ((dy > 0 && over < 0) || (dy < 0 && over > 0)) over = 0;
      run();
    },
    { passive: false, signal },
  );
  const release = () => {
    if (!held) return;
    held = false;
    holdUntil = 0;
    run();
  };
  addEventListener('touchend', release, { passive: true, signal });
  addEventListener('touchcancel', release, { passive: true, signal });
}

export function destroyElastic() {
  ac?.abort();
  ac = undefined;
  cancelAnimationFrame(raf);
  raf = 0;
  over = 0;
  held = false;
  apply();
  document.documentElement.style.overscrollBehaviorY = '';
}
