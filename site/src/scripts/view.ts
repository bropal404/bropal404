// Timeline/Classic toggle.
// Without JS the toggle links just navigate (classic/ is a real page). With JS,
// the Timeline page fetches #classic from that page once and swaps in place,
// keeping the choice in ?view=classic and localStorage.

type View = 'timeline' | 'classic';
const KEY = 'gk-view';
const html = document.documentElement;

const store = {
  set(v: View) {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* storage blocked: the URL still carries the view */
    }
  },
};

const viewLinks = () => [...document.querySelectorAll<HTMLAnchorElement>('a[data-view-link]')];

function markCurrent(v: View) {
  for (const a of viewLinks()) {
    if (a.dataset.viewLink === v) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

/** Highlight the Classic index link for the section in view. */
function trackSections(root: ParentNode) {
  const links = new Map(
    [...root.querySelectorAll<HTMLAnchorElement>('.c-index a')].map((a) => [a.hash.slice(1), a]),
  );
  if (!links.size || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (seen) => {
      for (const e of seen) {
        if (!e.isIntersecting) continue;
        links.forEach((a, id) => a.classList.toggle('on', id === e.target.id));
      }
    },
    { rootMargin: '-30% 0px -60% 0px' },
  );
  root.querySelectorAll('.c-sec').forEach((s) => io.observe(s));
}

export function initView() {
  const links = viewLinks();

  // On the standalone Classic page, links navigate normally; just remember the choice.
  if (html.dataset.page === 'classic') {
    links.forEach((a) => a.addEventListener('click', () => store.set(a.dataset.viewLink as View)));
    trackSections(document);
    return;
  }

  const main = document.getElementById('main');
  const timeline = document.getElementById('timeline');
  const classicHref = links.find((a) => a.dataset.viewLink === 'classic')?.href;
  if (!main || !timeline || !classicHref) return;

  let classic: HTMLElement | null = null;
  let loading: Promise<HTMLElement | null> | undefined;

  const load = () =>
    (loading ??= fetch(classicHref)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        const el = new DOMParser().parseFromString(text, 'text/html').getElementById('classic');
        if (!el) return null;
        classic = document.importNode(el, true);
        classic.hidden = true;
        main.append(classic);
        trackSections(classic);
        return classic;
      })
      .catch(() => null));

  async function show(want: View) {
    const v: View = want === 'classic' && (await load()) ? 'classic' : 'timeline';
    html.dataset.view = v;
    timeline!.hidden = v === 'classic';
    if (classic) classic.hidden = v !== 'classic';
    markCurrent(v);

    const u = new URL(location.href);
    if (v === 'classic') u.searchParams.set('view', 'classic');
    else u.searchParams.delete('view');
    history.replaceState(null, '', u);
    return v;
  }

  for (const a of links) {
    a.addEventListener('click', async (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const v = await show(a.dataset.viewLink as View);
      store.set(v);
      window.scrollTo(0, 0);
    });
  }

  // The inline head script already set data-view from ?view= or storage.
  if (html.dataset.view === 'classic') show('classic').then(store.set);
}
