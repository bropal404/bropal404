// Stateful illustration loops (changepoint, codec, lm, green, forgetting).
// Each loop is a generator that changes the drawing and yields how many ms to
// wait before its next step. A Runner plays it only while the drawing is on
// screen ([data-live]) and its draw-in has finished ([data-ready]); when it
// goes off screen the timer stops and its Web Animations pause mid-flight.
// The simpler loops are CSS keyframes in site.css.

import {
  AFTER,
  BEFORE,
  CP,
  FONT,
  LEAF_COLORS,
  PHRASES,
  changepoint,
  glyph,
  knn,
} from '../lib/artgen';

type Steps = Generator<number, void, unknown>;
interface LoopDef {
  /** Put the drawing in the loop's first state (runs before the draw-in). */
  setup(svg: SVGSVGElement): void;
  run(svg: SVGSVGElement): Steps;
}

const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const isScripted = (a: Animation) =>
  !(typeof CSSAnimation !== 'undefined' && a instanceof CSSAnimation) &&
  !(typeof CSSTransition !== 'undefined' && a instanceof CSSTransition);

/** Animate CSS properties from their current computed value to `to`, and leave
 *  them set inline (so no fill-forwards animations pile up). */
function tween(el: Element, to: Record<string, string>, duration: number, delay = 0, easing = EASE) {
  const cs = getComputedStyle(el);
  const from: Record<string, string> = {};
  const style = (el as SVGElement).style;
  for (const k of Object.keys(to)) {
    from[k] = cs.getPropertyValue(k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()));
    style.setProperty(k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()), to[k]);
  }
  return el.animate([from, to], { duration, delay, easing, fill: 'backwards' });
}
const $ = <T extends Element = SVGElement>(svg: Element, sel: string) => svg.querySelector(sel) as T;
const $$ = <T extends Element = SVGElement>(svg: Element, sel: string) => [...svg.querySelectorAll<T>(sel)] as T[];

/* ---------------- changepoint ---------------- */
const changepointLoop: LoopDef = {
  setup(svg) {
    fresh(svg);
  },
  *run(svg) {
    for (;;) {
      const g = $(svg, '.cp-scroll');
      const scroll = Number(g.dataset.scroll);
      const detect = (Number(g.dataset.detect) / CP.speed) * 1000;
      const dur = (scroll / CP.speed) * 1000;
      tween(g, { transform: `translateX(${-scroll}px)` }, dur, 0, 'linear');
      yield detect;
      // detection: the marker drops in, then pulses
      const mark = $(svg, '.cp-mark');
      tween(mark, { opacity: '1', transform: 'translateY(0px)' }, 420, 0, POP);
      mark.animate([{ strokeWidth: '1.5px' }, { strokeWidth: '4px', offset: 0.3 }, { strokeWidth: '1.5px' }], {
        duration: 700,
        delay: 300,
      });
      yield dur - detect + 1500;
      tween($(svg, '.cp-scroll'), { opacity: '0' }, 450);
      yield 500;
      fresh(svg);
      tween($(svg, '.cp-scroll'), { opacity: '1' }, 350);
      yield 450;
    }
  },
};
let cpSeed = 101;
function fresh(svg: SVGSVGElement) {
  const r = (() => {
    let s = cpSeed++ * 9301;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  })();
  const data = changepoint(r);
  const g = $(svg, '.cp-scroll');
  g.removeAttribute('transform');
  g.style.transform = 'translateX(0px)';
  g.dataset.scroll = String(data.scroll);
  g.dataset.detect = String(data.detect);
  $(svg, '.cp-sig').setAttribute('d', data.sig);
  $(svg, '.cp-mean').setAttribute('d', data.mean);
  $(svg, '.cp-cusum').setAttribute('d', data.cusum);
  const mark = $(svg, '.cp-mark');
  mark.setAttribute('d', `M${data.markX} 12V66`);
  mark.style.opacity = '0';
  mark.style.transform = 'translateY(-14px)';
}

/* ---------------- codec: A to Z, cell-by-cell wipe ---------------- */
const LETTERS = Object.keys(FONT);
const codecLoop: LoopDef = {
  setup() {},
  *run(svg) {
    const cells = $$(svg, '.cc');
    let cur = glyph('A');
    cells.forEach((c, i) => {
      c.removeAttribute('opacity');
      c.style.opacity = cur[i] ? '1' : '0';
    });
    for (let n = 1; ; n++) {
      yield 620;
      const next = glyph(LETTERS[n % LETTERS.length]);
      // wipe along anti-diagonals, top-left to bottom-right
      cells.forEach((c, i) => {
        if (next[i] === cur[i]) return;
        const order = (i % 8) + Math.floor(i / 8);
        tween(c, { opacity: next[i] ? '1' : '0' }, 90, order * 18, 'linear');
      });
      cur = next;
      yield 280;
    }
  },
};

/* ---------------- lm: tokens -> ... -> Devanagari output ---------------- */
const PATH: [number, number][] = [
  [12, 41],
  [26, 41],
  [45, 42],
  [60, 42],
  [79, 42],
  [101, 41],
  [113, 38],
  [117, 60],
];
const lmLoop: LoopDef = {
  setup(svg) {
    $(svg, '.lm-out').textContent = '';
    const p = $(svg, '.lm-pulse');
    p.removeAttribute('transform');
    p.style.transform = `translate(${PATH[0][0]}px, ${PATH[0][1]}px)`;
    p.style.opacity = '0';
  },
  *run(svg) {
    const out = $(svg, '.lm-out');
    const pulse = $(svg, '.lm-pulse');
    for (let n = 0; ; n++) {
      const phrase = PHRASES[n % PHRASES.length];
      out.textContent = '';
      out.style.opacity = '1';
      for (const syl of phrase) {
        pulse.style.opacity = '0';
        pulse.animate(
          PATH.map(([x, y], i) => ({
            transform: `translate(${x}px, ${y}px)`,
            opacity: i === 0 || i === PATH.length - 1 ? 0 : 1,
          })),
          { duration: 760, easing: 'linear' },
        );
        yield 760;
        out.textContent += syl;
        yield 120;
      }
      yield 1500;
      tween(out, { opacity: '0' }, 350);
      yield 450;
    }
  },
};

/* ---------------- green: KNN over leaves ---------------- */
const greenLoop: LoopDef = {
  setup(svg) {
    const q = $(svg, '.g-q');
    q.style.opacity = '0';
    $(svg, '.g-ring').style.r = '0px';
    $$(svg, '.g-leaf').forEach((l) => {
      l.classList.remove('g-near');
      l.style.opacity = '1';
      l.style.transform = 'scale(1)';
    });
  },
  *run(svg) {
    const leaves = $$(svg, '.g-leaf');
    const pts = leaves.map((l) => {
      const m = (l.parentNode as SVGGElement).getAttribute('transform')!.match(/translate\(([\d.]+) ([\d.]+)\)/)!;
      return { x: +m[1], y: +m[2], cls: Number(l.dataset.cls) };
    });
    const q = $(svg, '.g-q');
    const ring = $(svg, '.g-ring');
    const qleaf = $(svg, '.g-qleaf');
    for (;;) {
      // a spot not sitting right on top of an existing leaf
      let qx = 0,
        qy = 0;
      for (let tries = 0; tries < 20; tries++) {
        qx = 26 + Math.random() * 108;
        qy = 18 + Math.random() * 54;
        if (pts.every((p) => Math.hypot(p.x - qx, p.y - qy) > 7)) break;
      }
      const res = knn(pts, qx, qy);
      q.removeAttribute('transform');
      q.style.transform = `translate(${qx}px, ${qy}px)`;
      qleaf.style.fill = 'none';
      ring.style.r = '0px';
      ring.style.opacity = '1';
      q.style.opacity = '0';
      q.animate(
        [
          { transform: `translate(${qx}px, ${qy - 12}px)`, opacity: 0 },
          { transform: `translate(${qx}px, ${qy}px)`, opacity: 1 },
        ],
        { duration: 450, easing: POP },
      );
      q.style.opacity = '1';
      yield 700;
      const grow = 1100;
      tween(ring, { r: `${res.radius}px` }, grow, 0, 'cubic-bezier(0.3, 0, 0.3, 1)');
      const near = new Set(res.near.map((n) => n.i));
      leaves.forEach((l, i) => {
        if (near.has(i)) {
          const at = (res.near.find((n) => n.i === i)!.d / res.radius) * grow * 0.8;
          tween(l, { transform: 'scale(1.6)' }, 300, at, POP);
        } else tween(l, { opacity: '0.35' }, 500, 200);
      });
      yield grow + 350;
      qleaf.style.fill = LEAF_COLORS[res.cls];
      qleaf.animate([{ fillOpacity: 0 }, { fillOpacity: 0.9 }], { duration: 250 });
      qleaf.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], {
        duration: 420,
        easing: EASE,
      });
      yield 1900;
      tween(q, { opacity: '0' }, 450);
      tween(ring, { r: '0px' }, 450);
      leaves.forEach((l) => tween(l, { opacity: '1', transform: 'scale(1)' }, 450));
      yield 800;
    }
  },
};

/* ---------------- forgetting: Harry Potter -> Perry Hotter ---------------- */
const CW = 3.9; // advance of one 6.5px IBM Plex Mono glyph
function typeTo(out: SVGTextElement, caret: SVGElement, text: string, upto: number, hot = false) {
  out.textContent = '';
  for (let i = 0; i < upto; i++) {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    t.textContent = text[i];
    if (hot && text[i] !== BEFORE[i]) t.setAttribute('fill', 'var(--hot)');
    out.appendChild(t);
  }
  caret.style.transform = `translateX(${(upto - text.length) * CW}px)`;
}
const forgettingLoop: LoopDef = {
  setup(svg) {
    $$(svg, '.fg-bar').forEach((b) => {
      b.removeAttribute('opacity');
      b.style.opacity = '1';
    });
    $$(svg, '.fg-ghost, .fg-x').forEach((e) => (e.style.opacity = '0'));
    typeTo($<SVGTextElement>(svg, '.fg-out'), $(svg, '.fg-caret'), AFTER, 0);
  },
  *run(svg) {
    const out = $<SVGTextElement>(svg, '.fg-out');
    const caret = $(svg, '.fg-caret');
    const bars = $$(svg, '.fg-bar');
    const ghosts = $$(svg, '.fg-ghost');
    const xs = $$(svg, '.fg-x');
    for (;;) {
      out.style.opacity = '1';
      for (let i = 1; i <= BEFORE.length; i++) {
        typeTo(out, caret, BEFORE, i);
        yield 85;
      }
      yield 900;
      // the Potter features light up red, then are ablated
      bars.forEach((b) => tween(b, { fill: 'var(--hot)' }, 300));
      yield 650;
      bars.forEach((b) => tween(b, { transform: 'scaleY(0.08)', opacity: '0' }, 600));
      ghosts.forEach((g) => tween(g, { opacity: '1' }, 400, 200));
      xs.forEach((x, i) => {
        x.style.opacity = '1';
        x.animate([{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1)' }], {
          duration: 420,
          delay: 450 + i * 120,
          easing: POP,
          fill: 'backwards',
        });
      });
      yield 1100;
      tween(out, { opacity: '0' }, 220);
      yield 260;
      out.style.opacity = '1';
      for (let i = 1; i <= AFTER.length; i++) {
        typeTo(out, caret, AFTER, i, true);
        yield 85;
      }
      yield 2200;
      // restore
      tween(out, { opacity: '0' }, 300);
      [...ghosts, ...xs].forEach((e) => tween(e, { opacity: '0' }, 300));
      bars.forEach((b) => tween(b, { transform: 'scaleY(1)', opacity: '1', fill: 'var(--fg-3)' }, 600, 150));
      yield 800;
      typeTo(out, caret, BEFORE, 0);
      yield 300;
    }
  },
};

const DEFS: Record<string, LoopDef> = {
  changepoint: changepointLoop,
  codec: codecLoop,
  lm: lmLoop,
  green: greenLoop,
  forgetting: forgettingLoop,
};

class Runner {
  private steps?: Steps;
  private timer = 0;
  private due = 0;
  private wait = 0;
  private running = false;
  private held: Animation[] = [];
  constructor(
    private svg: SVGSVGElement,
    private def: LoopDef,
  ) {}
  start() {
    if (this.running) return;
    this.running = true;
    this.held.forEach((a) => a.playState === 'paused' && a.play());
    this.held = [];
    this.schedule(this.wait);
  }
  stop() {
    if (!this.running) return;
    this.running = false;
    clearTimeout(this.timer);
    this.wait = Math.max(0, this.due - performance.now());
    this.held = this.svg
      .getAnimations({ subtree: true })
      .filter((a) => isScripted(a) && a.playState === 'running');
    this.held.forEach((a) => a.pause());
  }
  dispose() {
    this.stop();
    this.held.forEach((a) => a.cancel());
    this.held = [];
  }
  private schedule(ms: number) {
    this.due = performance.now() + ms;
    this.timer = window.setTimeout(() => this.step(), ms);
  }
  private step() {
    this.steps ??= this.def.run(this.svg);
    const r = this.steps.next();
    if (!r.done) this.schedule((this.wait = r.value));
  }
}

const runners = new Map<SVGSVGElement, Runner>();
const keyOf = (svg: SVGSVGElement) =>
  [...svg.classList].find((c) => c.startsWith('art-') && c !== 'art-keep')?.slice(4) ?? '';

/** Prepare a drawing's loop (before its draw-in). */
export function setupLoop(svg: SVGSVGElement) {
  const def = DEFS[keyOf(svg)];
  if (!def || runners.has(svg)) return;
  def.setup(svg);
  runners.set(svg, new Runner(svg, def));
}
/** Run the loop only while the drawing is both drawn and on screen. */
export function syncLoop(svg: Element) {
  const r = runners.get(svg as SVGSVGElement);
  if (!r) return;
  if (svg.hasAttribute('data-live') && svg.hasAttribute('data-ready')) r.start();
  else r.stop();
}
export function stopLoops() {
  runners.forEach((r) => r.dispose());
  runners.clear();
}
