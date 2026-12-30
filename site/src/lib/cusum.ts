// The worked example on the Research page: a unit-variance Gaussian sequence
// whose mean moves from 0 to mu at sample TAU, and what CUSUM makes of it.
// Shared by the build (CusumFig.astro, CusumLab.astro) and scripts/cusum.ts.
import { rng } from './artgen';

export const N = 120; // samples
export const TAU = 71; // first post-change sample, counting from 1
export const START = { seed: 291, mu: 1, h: 5 }; // what the page shows first

/** Standard normal draws (Box-Muller). */
export function normals(seed: number) {
  const r = rng(seed);
  return () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
}

export function example(seed = START.seed, mu = START.mu) {
  const z = normals(seed);
  const x = Array.from({ length: N }, (_, i) => (i + 1 < TAU ? 0 : mu) + z());
  const llr = x.map((v) => mu * v - (mu * mu) / 2); // ln N(mu,1) / N(0,1)
  let s = 0;
  let w = 0;
  const sum = llr.map((v) => (s += v));
  const cusum = llr.map((v) => (w = Math.max(0, w + v)));
  return { x, llr, sum, cusum };
}

/** Wald's approximation to the mean time for W to reach h, with Siegmund's
 *  overshoot correction (h + 1.166 mu for Gaussian increments). */
export function theory(h: number, mu: number) {
  const b = h + 1.166 * mu;
  const kl = (mu * mu) / 2;
  return { arl: (Math.exp(b) - b - 1) / kl, delay: (Math.exp(-b) + b - 1) / kl };
}

/** GLR profile for one change in the mean, both means unknown. Entry i is for
 *  a split after sample i + 1. */
export function glr(x: number[]) {
  const total = x.reduce((a, b) => a + b, 0);
  let left = 0;
  return x.slice(0, -1).map((v, i) => {
    left += v;
    const n = i + 1;
    const m = x.length - n;
    return ((n * m) / (2 * x.length)) * (left / n - (total - left) / m) ** 2;
  });
}

/* ---------- The lab: every moving part of the interactive figure ---------- */
export const f1 = (n: number) => +n.toFixed(1);
export const X = (k: number) => f1(44 + ((k - 1) * 572) / (N - 1)); // sample to px
export const LAB = { w: 640, h: 420, base: 390, top: 210, wMax: 21 };
export const labX = (v: number) => f1(150 - v * 17); // signal value to px
export const labW = (v: number) => f1(LAB.base - (v * (LAB.base - LAB.top)) / LAB.wMax);
/** Trade-off plot: log10 of the ARL2FA across, detection delay up. */
export const TR = { x0: 62, x1: 336, y0: 370, y1: 40, decades: 7, delay: 45 };
export const trX = (arl: number) => f1(TR.x0 + (Math.log10(arl) / TR.decades) * (TR.x1 - TR.x0));
export const trY = (d: number) => f1(TR.y0 - (d / TR.delay) * (TR.y0 - TR.y1));

const path = (ys: number[], y: (v: number) => number, x = (i: number) => X(i + 1)) =>
  ys.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('');
const round = (n: number) => Number(n.toPrecision(3)).toLocaleString('en');

export function lab({ seed, mu, h }: typeof START) {
  const { x, cusum } = example(seed, mu);
  const n = cusum.findIndex((w) => w >= h) + 1; // alarm time, 0 if none
  const { arl, delay } = theory(h, mu);
  const hs = Array.from({ length: 56 }, (_, i) => 0.25 + i * 0.25);
  return {
    signal: path(x, labX),
    mean: `M${X(1)} ${labX(0)}H${X(TAU - 0.5)}M${X(TAU - 0.5)} ${labX(mu)}H${X(N)}`,
    cusum: path(cusum, labW),
    line: labW(h),
    alarm: n ? { x: X(n), y: Math.max(LAB.top, labW(cusum[n - 1])) } : undefined,
    curve: hs.map((v) => theory(v, mu)).map((t, i) => `${i ? 'L' : 'M'}${trX(t.arl)} ${trY(t.delay)}`).join(''),
    dot: { x: trX(arl), y: trY(delay) },
    run: !n
      ? `No alarm within the ${N} samples.`
      : n < TAU
        ? `False alarm at T = ${n}, before the change at τ = ${TAU}.`
        : `Alarm at T = ${n}. The change was at τ = ${TAU}, so the delay is ${n - TAU}.`,
    arl: round(arl),
    delay: delay.toFixed(1),
  };
}
