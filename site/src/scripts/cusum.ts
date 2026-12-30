// The CUSUM lab on the Research page: two sliders and a "new noise" button
// that redraw the parts CusumLab.astro marks with data attributes.
import { START, lab } from '../lib/cusum';

let ac: AbortController | undefined;

export function initCusum() {
  destroyCusum();
  const fig = document.querySelector<HTMLElement>('[data-lab]');
  if (!fig) return;
  const slider = (name: string) => fig.querySelector<HTMLInputElement>(`input[name=${name}]`)!;
  const h = slider('h');
  const mu = slider('mu');
  let { seed } = START;

  const out = (name: string, text: string) => (fig.querySelector(`[data-out=${name}]`)!.textContent = text);
  const move = (name: string, x: number, y: number) =>
    fig.querySelector(`[data-at=${name}]`)!.setAttribute('transform', `translate(${x} ${y})`);

  const draw = () => {
    const s = lab({ seed, h: h.valueAsNumber, mu: mu.valueAsNumber });
    for (const k of ['signal', 'mean', 'cusum', 'curve'] as const) fig.querySelector(`[data-d=${k}]`)!.setAttribute('d', s[k]);
    move('line', 0, s.line);
    move('dot', s.dot.x, s.dot.y);
    fig.querySelector<SVGElement>('[data-at=alarm]')!.style.display = s.alarm ? '' : 'none';
    if (s.alarm) move('alarm', s.alarm.x, s.alarm.y);
    out('h', h.value);
    out('mu', mu.value);
    out('run', s.run);
    out('arl', s.arl);
    out('delay', s.delay);
  };

  ac = new AbortController();
  const { signal } = ac;
  h.addEventListener('input', draw, { signal });
  mu.addEventListener('input', draw, { signal });
  fig.querySelector('button')!.addEventListener('click', () => (seed++, draw()), { signal });
  draw(); // the browser may have restored earlier slider values
}

export function destroyCusum() {
  ac?.abort();
  ac = undefined;
}
