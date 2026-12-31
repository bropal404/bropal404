// One Contact at a time: while the footer's Contact folder is on screen, the
// Contact tab in the header tucks away (html.at-contact, styled in site.css).
let observer: IntersectionObserver | undefined;

export function initFootTab() {
  destroyFootTab();
  const foot = document.querySelector('.site-foot');
  if (!foot || !document.querySelector('.tabs')) return;
  observer = new IntersectionObserver(([e]) => document.documentElement.classList.toggle('at-contact', e.isIntersecting));
  observer.observe(foot);
}

export function destroyFootTab() {
  observer?.disconnect();
  observer = undefined;
}
