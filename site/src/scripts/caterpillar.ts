// How the loading caterpillar (components/Caterpillar.astro) moves: like an
// inchworm. The head stays put while the tail slides up and the body bends;
// then the tail stays put while the head reaches forward. Every joint keeps
// its distance from the next, so nothing stretches.
import { JOINTS as XS, VIEW } from '../lib/caterpillar';

const STEP = 156; // how far one step carries it
const STEP_MS = 1100;
const FRAMES = 66;
const N = 48; // points along the body

const last = XS.length - 1;
const LENGTH = XS[last] - XS[0];
const ease = (t: number) => t ** 3 * (t * (6 * t - 15) + 10);
const phase = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

/** Joints along a bend that shortens the body to `span`, crest at `crest` (0 to 1
    along the body). The slope eases in and out, so the bend is round all over. */
function bend(span: number, crest: number) {
  const p = Math.log(0.5) / Math.log(crest);
  const ds = 1 / N;
  const wave = Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * ((i + 0.5) * ds) ** p));
  const rise = (a: number, up: boolean) => wave.reduce((y, w) => (w > 0 === up ? y + Math.abs(Math.sin(a * w)) : y), 0);
  const solve = (hi: number, low: (v: number) => boolean) => {
    let lo = 0;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      if (low(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  // the far side is as steep as it takes to come back down to the ground
  const down = (a: number) => {
    const top = rise(a, true);
    return solve(1.57, (b) => rise(b, false) < top);
  };
  const reach = (a: number, b: number) => wave.reduce((x, w) => x + Math.cos((w > 0 ? a : b) * w), 0) * ds * LENGTH;
  const a = solve(1.57, (v) => reach(v, down(v)) > span);
  const b = down(a);
  const pts = [{ x: 0, y: 0 }];
  const slopes = wave.map((w) => (w > 0 ? a : b) * w);
  for (const q of slopes) {
    const { x, y } = pts[pts.length - 1];
    pts.push({ x: x + Math.cos(q) * ds * LENGTH, y: y + Math.sin(q) * ds * LENGTH });
  }
  return XS.map((x0) => {
    const k = ((x0 - XS[0]) / LENGTH) * N;
    const i = Math.min(N - 1, Math.floor(k));
    const f = k - i;
    return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * f, y: pts[i].y + (pts[i + 1].y - pts[i].y) * f, slope: slopes[i] };
  });
}

/** One step, as seen by someone walking alongside, so that it loops. The crest
    travels from tail to head, so the letters go up and down one after another. */
function step() {
  return Array.from({ length: FRAMES + 1 }, (_, n) => {
    const t = n / FRAMES;
    const tail = STEP * phase(t, 0, 0.56);
    const head = STEP * phase(t, 0.44, 1);
    return bend(LENGTH + head - tail, 0.33 + 0.34 * t).map((p, i) => ({
      x: XS[0] + tail + p.x - XS[i] - STEP * t,
      y: -p.y,
      turn: (-p.slope * 180 * 0.75) / Math.PI,
    }));
  });
}
let frames: ReturnType<typeof step> | undefined; // worked out once, when first needed

export function crawl(el: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const poses = (frames ??= step());
  const loop = { duration: STEP_MS, iterations: Infinity };
  el.querySelectorAll<SVGElement>('.cat-joint').forEach((g, i) => {
    g.style.transformOrigin = `${XS[i]}px 148px`;
    g.animate(poses.map((f) => ({ transform: `translate(${f[i].x.toFixed(1)}px, ${f[i].y.toFixed(1)}px) rotate(${f[i].turn.toFixed(1)}deg)` })), loop);
  });
  // It crosses the screen at walking pace, so the planted end stays planted, and
  // keeps stepping on the spot at the far side: always all in view.
  const width = el.offsetWidth;
  const room = Math.max(0, innerWidth - width - 2 * el.offsetLeft);
  const duration = (room / ((STEP * width) / VIEW.w)) * STEP_MS;
  el.querySelector('.cat')!.animate([{ transform: 'none' }, { transform: `translateX(${room}px)` }], { duration, fill: 'forwards' });
}
