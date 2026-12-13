// Scroll reveals (Classic sections/rows, Timeline entries/tags) and tooltip dismissal.
// CSS only hides [data-reveal] under html.js and prefers-reduced-motion: no-preference.

import { createScrambler } from './view';
import { setupLoop, stopLoops, syncLoop } from './art-loops';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let activeObserver: IntersectionObserver | undefined;
let globalsBound = false;
let artObserver: IntersectionObserver | undefined;
let labelObserver: IntersectionObserver | undefined;
const scrambler = createScrambler();

/** Illustrations only run their idle loops while on screen (data-live). */
function liveArt(root: ParentNode) {
  if (reduced() || !('IntersectionObserver' in window)) return;
  artObserver = new IntersectionObserver(
    (seen) =>
      seen.forEach((e) => {
        e.target.toggleAttribute('data-live', e.isIntersecting);
        syncLoop(e.target);
      }),
    { rootMargin: '10% 0px' },
  );
  root.querySelectorAll('.art').forEach((el) => artObserver?.observe(el));
}

/** Illustrations draw themselves: outlines trace on stroke by stroke (in
 *  screen px, since strokes are non-scaling), dashed guides and dots pop in
 *  after, and the accent element is traced last. Runs once per drawing.
 *  Loop-only elements ([data-loop]) are skipped; when the last stroke lands
 *  the drawing gets [data-ready] and its loop (CSS or art-loops.ts) starts. */
let drawObserver: IntersectionObserver | undefined;
const readyTimers = new Set<number>();
const ready = (svg: Element) => {
  svg.setAttribute('data-ready', '');
  syncLoop(svg);
};
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
function draw(svg: SVGSVGElement) {
  const scale = svg.getScreenCTM()?.a ?? 1;
  const shapes = [
    ...svg.querySelectorAll<SVGGeometryElement>('path, rect, circle, line, polyline, ellipse'),
  ].filter((el) => !el.closest('[data-loop], clipPath'));
  const isAccent = (el: Element) => el.closest('[stroke="var(--a)"]') !== null;
  const order = [...shapes.filter((el) => !isAccent(el)), ...shapes.filter(isAccent)];
  let t = 280; // let the row's fade finish first
  let end = t;
  for (const el of order) {
    const cs = getComputedStyle(el);
    const stroked = cs.stroke !== 'none' && cs.strokeDasharray === 'none';
    const accent = isAccent(el);
    if (stroked && typeof el.getTotalLength === 'function') {
      const len = Math.max(1, el.getTotalLength() * scale);
      const dur = Math.min(1900, 700 + len * 1.4) * (accent ? 1.25 : 1);
      el.animate(
        [
          { strokeDasharray: `${len} ${len}`, strokeDashoffset: len },
          { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 },
        ],
        { duration: dur, delay: t + (accent ? 350 : 0), easing: EASE, fill: 'backwards' },
      );
      end = Math.max(end, t + (accent ? 350 : 0) + dur);
      t += accent ? 120 : Math.min(220, 90 + len * 0.15);
    } else {
      // pop from the shape's own centre; hand transform-box back to CSS after
      el.style.transformBox = 'fill-box';
      el.style.transformOrigin = 'center';
      el.animate(
        [
          { opacity: 0, transform: 'scale(0.2)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 620, delay: t, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' },
      ).finished.then(
        () => {
          el.style.transformBox = '';
          el.style.transformOrigin = '';
        },
        () => {},
      );
      end = Math.max(end, t + 620);
      t += 22;
    }
  }
  svg.setAttribute('data-drawn', '');
  const id = window.setTimeout(() => {
    readyTimers.delete(id);
    ready(svg);
  }, end);
  readyTimers.add(id);
}
function drawArt(root: ParentNode) {
  const arts = [...root.querySelectorAll<SVGSVGElement>('.art:not([data-drawn])')];
  if (reduced() || !('IntersectionObserver' in window) || !('animate' in Element.prototype)) {
    // still frames only: the markup already is one
    arts.forEach((a) => a.setAttribute('data-drawn', ''));
    arts.forEach((a) => a.setAttribute('data-ready', ''));
    return;
  }
  arts.forEach(setupLoop);
  // drawings already drawn before a re-init (view swap) resume their loops
  root.querySelectorAll<SVGSVGElement>('.art[data-ready]').forEach((a) => {
    setupLoop(a);
    syncLoop(a);
  });
  drawObserver = new IntersectionObserver(
    (seen) => {
      for (const e of seen) {
        if (!e.isIntersecting || (e.target as Element).getBoundingClientRect().width === 0) continue;
        drawObserver?.unobserve(e.target);
        draw(e.target as SVGSVGElement);
      }
    },
    { threshold: 0.35 },
  );
  arts.forEach((a) => drawObserver?.observe(a));
}

/** Path-style labels (aria-hidden) decode once as they scroll in. */
function scrambleLabels(root: ParentNode) {
  if (reduced() || !('IntersectionObserver' in window)) return;
  labelObserver = new IntersectionObserver(
    (seen) => {
      for (const e of seen) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        labelObserver?.unobserve(el);
        scrambler.run(el, el.textContent ?? '', 420);
      }
    },
    { threshold: 1 },
  );
  root.querySelectorAll('.sec-label[aria-hidden], .foot-label').forEach((el) => labelObserver?.observe(el));
}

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
  artObserver?.disconnect();
  drawObserver?.disconnect();
  readyTimers.forEach(clearTimeout);
  readyTimers.clear();
  stopLoops();
  drawObserver = undefined;
  artObserver = undefined;
  labelObserver?.disconnect();
  labelObserver = undefined;
  scrambler.cancelAll();
}

export function initMotion(instantInView = false) {
  cleanupMotion();
  bindGlobals();
  syncScrolled();
  reveal(document, instantInView);
  liveArt(document);
  drawArt(document);
  scrambleLabels(document);
}
