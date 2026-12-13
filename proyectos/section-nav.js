(() => {
  'use strict';
  const nav = document.querySelector('.project-body .section-nav');
  if (!nav) return;
  const header = document.querySelector('.project-top');
  const end = document.querySelector('.next-projects');
  const compact = matchMedia('(max-width:730px)');
  const entries = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(entry => entry.section);
  if (!entries.length) return;

  let current = null, frame = 0;
  function showCurrent() {
    frame = 0;
    const navBounds = nav.getBoundingClientRect();
    const headerEnd = header?.getBoundingClientRect().bottom ?? 0;
    const edge = compact.matches
      ? Math.max(headerEnd + 45, Math.min(navBounds.bottom, headerEnd + nav.offsetHeight) + 22)
      : headerEnd + 45;
    let active = null;
    if (!end || end.getBoundingClientRect().top > edge) {
      for (const {link, section} of entries) {
        if (section.getBoundingClientRect().top <= edge) active = link;
        else break;
      }
      // A short final chapter may never reach the reading line before the page ends.
      const last = entries.at(-1);
      if (document.documentElement.scrollHeight - (scrollY + innerHeight) <= 2 &&
          last.section.getBoundingClientRect().top < innerHeight) active = last.link;
    }
    if (active === current) return;
    current?.removeAttribute('aria-current');
    current = active;
    if (!current) return;
    current.setAttribute('aria-current', 'location');
    // Scroll the compact menu without moving the page or changing focus.
    if (compact.matches && nav.scrollWidth > nav.clientWidth) {
      const bounds = current.getBoundingClientRect();
      if (bounds.left < navBounds.left + 5 || bounds.right > navBounds.right - 5) {
        nav.scrollTo({ left: nav.scrollLeft + bounds.left + bounds.width / 2 - navBounds.left - navBounds.width / 2, behavior: 'instant' });
      }
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(showCurrent);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  window.addEventListener('hashchange', queue);
  window.addEventListener('load', queue);
  window.addEventListener('pageshow', queue);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(queue);
    observer.observe(document.querySelector('.project-content') ?? document.body);
    if (header) observer.observe(header);
  }
  showCurrent();
})();
