// Shared data for the timeline illustrations (Art.astro). The server render
// uses it to draw each drawing's still frame; scripts/art-loops.ts uses it to
// regenerate fresh frames while a drawing loops. Pure functions, no DOM.

/** Small seeded PRNG (mulberry32) returning [0, 1). */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n: number) => +n.toFixed(1);

/* ---------- changepoint: noisy signal, EWMA, one-sided CUSUM ---------- */
export const CP = {
  x0: 14, // left edge of the plot window
  x1: 146, // right edge (new samples enter here)
  dx: 3, // px per sample
  mu0: 52, // old mean (y)
  mu1: 36, // new mean (smaller y: the signal shifts UP on screen)
  noise: 6,
  change: 64, // sample index where the mean shifts (enters at ~3s)
  k: 8, // CUSUM drift (half the shift)
  h: 30, // CUSUM threshold
  base: 84, // CUSUM baseline y
  thr: 73, // threshold line y
  speed: 20, // scroll px/s
  after: 12, // samples that keep scrolling in after the detection
};
export function changepoint(rand: () => number) {
  const ys: number[] = [];
  let g = 0;
  let lastZero = 0;
  let d = -1;
  const gs: number[] = [];
  // keep sampling a little past the detection so the change scrolls into view
  for (let i = 0; (d < 0 || i <= d + CP.after) && i < 200; i++) {
    const mu = i < CP.change ? CP.mu0 : CP.mu1;
    const y = mu + (rand() + rand() - 1) * CP.noise;
    ys.push(y);
    g = Math.max(0, g + (CP.mu0 - y) - CP.k); // one-sided CUSUM for an upward shift
    if (g === 0 && d < 0) lastZero = i;
    gs.push(g);
    if (g >= CP.h && d < 0) d = i;
  }
  const X = (i: number) => CP.x0 + i * CP.dx;
  let m = CP.mu0;
  const mean = ys.map((y, i) => `${i ? 'L' : 'M'}${X(i)} ${f((m += 0.18 * (y - m)))}`).join('');
  const sig = ys.map((y, i) => `${i ? 'L' : 'M'}${X(i)} ${f(y)}`).join('');
  const span = CP.base - CP.thr;
  const cusum = gs.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${f(CP.base - (Math.min(v, CP.h * 1.2) * span) / CP.h)}`).join('');
  return { sig, mean, cusum, markX: X(lastZero + 1), detect: X(d) - CP.x1, scroll: X(d + CP.after) - CP.x1 };
}

/* ---------- codec: 5×7 capitals on the 8×8 grid ---------- */
export const GRID = { x: 48, y: 13, c: 8 };
export const FONT: Record<string, string> = {
  A: '01110 10001 10001 11111 10001 10001 10001',
  B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110',
  D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111',
  F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111',
  H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110',
  J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001',
  L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001',
  N: '10001 10001 11001 10101 10011 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101',
  R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110',
  T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 10101 01010',
  X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100',
  Z: '11111 00001 00010 00100 01000 10000 11111',
};
/** 64 booleans (row-major) for a letter: 5 wide at columns 1-5, 7 tall at rows 0-6
 *  (a 5×7 glyph cannot sit exactly centred on an 8×8 grid). */
export function glyph(ch: string) {
  const rows = FONT[ch].split(' ');
  return Array.from({ length: 64 }, (_, i) => {
    const r = Math.floor(i / 8);
    const c = (i % 8) - 1;
    return r < 7 && c >= 0 && c < 5 && rows[r][c] === '1';
  });
}
export function cellStripes(i: number) {
  const cx = i % 8;
  const cy = Math.floor(i / 8);
  return [2, 4, 6]
    .map((d) => `M${GRID.x + cx * GRID.c + 1.5} ${GRID.y + cy * GRID.c + d}H${GRID.x + (cx + 1) * GRID.c - 1.5}`)
    .join('');
}

/* ---------- green: KNN over a leaf scatter ---------- */
export const LEAF_COLORS = ['#8fae6f', '#cf9a5c', '#c46e62']; // muted green, orange, red
export const LEAF = 'M-3.4 0Q0 -2.8 3.4 0Q0 2.8 -3.4 0Z';
const halton = (i: number, b: number) => {
  let fr = 1,
    r = 0;
  for (; i > 0; i = Math.floor(i / b)) r += (fr /= b) * (i % b);
  return r;
};
export function leaves() {
  const rand = rng(11);
  const centres: [number, number, number][] = [
    [38, 26, 0],
    [40, 68, 0],
    [116, 24, 1],
    [108, 68, 2],
    [76, 50, 1],
  ];
  return Array.from({ length: 30 }, (_, i) => {
    const x = 16 + 128 * halton(i + 1, 2);
    const y = 12 + 66 * halton(i + 1, 3);
    let best = centres[0];
    for (const c of centres) if (Math.hypot(c[0] - x, c[1] - y) < Math.hypot(best[0] - x, best[1] - y)) best = c;
    const cls = rand() < 0.12 ? Math.floor(rand() * 3) : best[2];
    return { x: f(x), y: f(y), rot: Math.round(rand() * 180), cls };
  });
}
export const K = 5;
export function knn(pts: { x: number; y: number; cls: number }[], qx: number, qy: number) {
  const byDist = pts
    .map((p, i) => ({ i, d: Math.hypot(p.x - qx, p.y - qy), cls: p.cls }))
    .sort((a, b) => a.d - b.d)
    .slice(0, K);
  const votes = [0, 0, 0];
  byDist.forEach((n) => votes[n.cls]++);
  const cls = votes.indexOf(Math.max(...votes));
  return { near: byDist, radius: byDist[K - 1].d + 4, cls };
}

/* ---------- lm: Devanagari output, pre-split into syllables ---------- */
export const PHRASES = [
  ['न', 'म', 'स्ते ', 'दु', 'नि', 'या'], // Hindi: hello, world
  ['म ', 'ने', 'पा', 'ली ', 'बो', 'ल्छु'], // Nepali: I speak Nepali
  ['स', 'बै', 'लाई ', 'न', 'म', 'स्का', 'र'], // Nepali: greetings to all
];

/* ---------- forgetting ---------- */
export const BARS = [22, 36, 16, 44, 28, 40, 20];
export const POTTER = [3, 5]; // the features the SAE ablates
export const BEFORE = 'Harry Potter';
export const AFTER = 'Perry Hotter';

/* ---------- rag: a tiny single-stroke lowercase font for the caption ---------- */
const STROKE_FONT: Record<string, [number, string]> = {
  r: [2.8, 'M0 0V-4M0 -2.4Q0.9 -4 2.8 -4'],
  e: [3.2, 'M0.1 -2H3.2Q3.2 -4 1.6 -4Q0 -4 0 -2Q0 0 1.7 0Q2.6 0 3.1 -0.6'],
  t: [2.4, 'M0.9 -5.4V-0.9Q0.9 0 2.2 0M0 -4H2.4'],
  i: [0.6, 'M0.3 -4V0M0.3 -5.6V-5.5'],
  v: [3.2, 'M0 -4L1.6 0L3.2 -4'],
  n: [3, 'M0 0V-4M0 -2.6Q0.6 -4 1.6 -4Q3 -4 3 -2.6V0'],
  o: [3.2, 'M1.6 -4Q0 -4 0 -2Q0 0 1.6 0Q3.2 0 3.2 -2Q3.2 -4 1.6 -4Z'],
  ' ': [1.6, ''],
};
/** A path for `word`, centred on cx with its baseline at y, letters scaled by s. */
export function strokeWord(word: string, cx: number, y: number, s = 1.25) {
  const gap = 1.3;
  const width = [...word].reduce((w, ch, i) => w + STROKE_FONT[ch][0] + (i ? gap : 0), 0);
  let x = cx - (width * s) / 2;
  let d = '';
  for (const ch of word) {
    const [w, p] = STROKE_FONT[ch];
    d += p.replace(/([MLHVQZ])([^MLHVQZ]*)/g, (_, cmd: string, args: string) => {
      const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
      if (cmd === 'H') return `H${f(x + n[0] * s)}`;
      if (cmd === 'V') return `V${f(y + n[0] * s)}`;
      if (cmd === 'Z') return 'Z';
      return cmd + n.map((v, k) => (k % 2 ? f(y + v * s) : f(x + v * s))).join(' ');
    });
    x += (w + gap) * s;
  }
  return d;
}

/* ---------- tts: a periodic speech waveform of centred vertical bars ---------- */
export const SPEC = { x0: 56, x1: 146, dx: 2.5, period: 48, mid: 45, max: 27, min: 2.5 };
/** One path of bars mirrored about the midline; it repeats every `period`
 *  bars so the strip can scroll seamlessly by period × dx. */
export function waveform() {
  const rand = rng(5);
  const amp: number[] = [];
  while (amp.length < SPEC.period) {
    // a syllable: a loudness swell over 3-7 bars, each bar jittered
    const len = 3 + Math.floor(rand() * 5);
    const peak = 0.2 + rand() * 0.8;
    for (let i = 0; i < len; i++) {
      const swell = 0.4 + 0.6 * Math.sin(((i + 0.5) / len) * Math.PI);
      amp.push(peak * swell * (0.3 + rand() * 0.7));
    }
  }
  amp.length = SPEC.period;
  const cols = Math.ceil((SPEC.x1 - SPEC.x0) / SPEC.dx) + SPEC.period + 2;
  let d = '';
  for (let c = 0; c < cols; c++) {
    const h = SPEC.min + amp[c % SPEC.period] * (SPEC.max - SPEC.min);
    d += `M${f(SPEC.x0 + c * SPEC.dx + 1.25)} ${f(SPEC.mid - h)}V${f(SPEC.mid + h)}`;
  }
  return d;
}
