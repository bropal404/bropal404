// How the loading caterpillar (components/Caterpillar.astro) moves: like an
// inchworm. The head stays put while the tail slides up and the middle folds
// into an arch; then the tail stays put while the head reaches forward.
// Every joint keeps its distance from the next, so nothing stretches.
const XS = [62, 128, 194, 260, 326, 392, 458, 530]; // joints, tail to head, in svg units
const VIEW = 612; // svg width
const STEP = 180; // how far one step carries it
const STEP_MS = 800;
const FRAMES = 32;

const last = XS.length - 1;
const LENGTH = XS[last] - XS[0];
const ease = (t: number) => t * t * (3 - 2 * t);
const phase = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

/** Joints on an arch of the given span, spaced along it as they are when flat. */
function arch(span: number) {
  const N = 160;
  const trace = (h: number) => {
    const pts = [[0, 0, 0]]; // x, height, distance along
    for (let i = 1; i <= N; i++) {
      const x = (span * i) / N;
      const y = h * Math.sin((Math.PI * i) / N) ** 2;
      const [px, py, d] = pts[i - 1];
      pts.push([x, y, d + Math.hypot(x - px, y - py)]);
    }
    return pts;
  };
  let [lo, hi] = [0, LENGTH];
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (trace(mid)[N][2] < LENGTH) lo = mid;
    else hi = mid;
  }
  const pts = trace(lo);
  return XS.map((x0) => {
    const k = Math.max(1, pts.findIndex((p) => p[2] >= x0 - XS[0] - 0.01));
    const [a, b] = [pts[k - 1], pts[k]];
    const f = Math.min(1, (x0 - XS[0] - a[2]) / (b[2] - a[2]));
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, slope: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  });
}

/** One step, as seen by someone walking alongside, so that it loops. */
function step() {
  return Array.from({ length: FRAMES + 1 }, (_, n) => {
    const t = n / FRAMES;
    const tail = STEP * phase(t, 0.2, 0.52);
    const head = STEP * phase(t, 0.7, 1);
    return arch(LENGTH + head - tail).map((p, i) => ({
      x: XS[0] + tail + p.x - XS[i] - STEP * t,
      y: -p.y,
      turn: (-p.slope * 180 * 0.3) / Math.PI,
      tuck: -Math.min(1, p.y / 70) * 20, // lifted feet are pulled in
    }));
  });
}

export function crawl(el: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const frames = step();
  const loop = { duration: STEP_MS, iterations: Infinity };
  el.querySelectorAll<SVGGElement>('.cat-joint').forEach((g, i) => {
    g.style.transformOrigin = `${XS[i]}px 148px`;
    g.animate(frames.map((f) => ({ transform: `translate(${f[i].x.toFixed(1)}px, ${f[i].y.toFixed(1)}px) rotate(${f[i].turn.toFixed(1)}deg)` })), loop);
    g.querySelectorAll('.cat-leg').forEach((leg) => leg.animate(frames.map((f) => ({ transform: `translateY(${f[i].tuck.toFixed(1)}px)` })), loop));
  });
  // It crosses the screen at walking pace, so planted feet stay planted, and
  // keeps stepping on the spot at the far side: always all in view.
  const width = el.offsetWidth;
  const room = Math.max(0, innerWidth - width - 2 * el.offsetLeft);
  const duration = (room / ((STEP * width) / VIEW)) * STEP_MS;
  el.querySelector('.cat')!.animate([{ transform: 'none' }, { transform: `translateX(${room}px)` }], { duration, fill: 'forwards' });
}
