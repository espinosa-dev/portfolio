(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const timeline = document.querySelector('#experiencia .job-list');
  const studies = document.querySelector('#formacion .academic-records');
  if (!timeline || !studies || !window.IntersectionObserver) return;

  // Map the reading line to one highlighted role and a single point on the rail.
  const roles = [...timeline.querySelectorAll('.job')];
  let selected = -1, frame = 0, near = true;
  const masthead = document.querySelector('.masthead');
  if (roles.length > 1) {
    const marker = document.createElement('span');
    marker.className = 'career-marker';
    marker.setAttribute('aria-hidden', 'true');
    timeline.prepend(marker);
    timeline.classList.add('has-rail');
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    function paint() {
      const centres = roles.map(role => role.offsetTop + role.offsetHeight / 2);
      const start = centres[0], end = centres.at(-1), length = Math.max(1, end - start);
      const nav = masthead?.getBoundingClientRect().bottom ?? 0;
      const readingLine = nav + Math.max(0, innerHeight - nav) * .46;
      const cursor = clamp(readingLine - timeline.getBoundingClientRect().top, start, end);
      let index = 0;
      for (let i = 1; i < centres.length; i++) {
        if (cursor >= (centres[i - 1] + centres[i]) / 2) index = i;
      }
      const point = reduce.matches ? centres[index] : cursor;
      timeline.style.setProperty('--rail-start', start + 'px');
      timeline.style.setProperty('--rail-length', length + 'px');
      timeline.style.setProperty('--rail-position', point + 'px');
      timeline.style.setProperty('--rail-progress', (point - start) / length);
      if (selected !== index) {
        roles.forEach((role, i) => role.classList.toggle('is-current', i === index));
        selected = index;
      }
    }
    function queue() {
      if (!near || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; paint(); });
    }
    const inView = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      queue();
    }, { rootMargin: '270px 0px' });
    inView.observe(timeline);
    if (window.ResizeObserver) {
      const resize = new ResizeObserver(queue);
      resize.observe(timeline);
      roles.forEach(role => resize.observe(role));
      if (masthead) resize.observe(masthead);
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    reduce.addEventListener('change', queue);
    paint();
  }

  if (reduce.matches || !Element.prototype.animate) return;
  const animations = new Set();
  const play = (el, frames, options) => {
    const animation = el.animate(frames, options);
    animations.add(animation);
    animation.onfinish = () => animations.delete(animation);
  };
  const studyCards = [...studies.querySelectorAll('.record')];
  const languages = document.querySelector('#formacion .languages');
  const marks = [...studies.querySelectorAll('.school-mark')];
  marks.forEach(mark => mark.setAttribute('data-mark-pending',''));
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target === languages) {
        target.querySelectorAll('.language-fill').forEach((bar, i) => {
          play(bar,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
            {duration:1250,delay:i*155,fill:'backwards',easing:'cubic-bezier(.23,.68,.26,1)'});
        });
      } else {
        const mark = target.querySelector('.school-mark');
        if (mark) { mark.removeAttribute('data-mark-pending'); mark.classList.add('is-drawing'); }
        const distance = innerWidth <= 750 ? 30 : 62;
        play(target,[{opacity:.16,transform:'translateX(-' + distance + 'px)'},{opacity:1,transform:'none'}],
          {duration:1150,delay:studyCards.indexOf(target)*145,fill:'backwards',easing:'cubic-bezier(.2,.68,.24,1)'});
      }
    }
  },{threshold:.18});
  studyCards.forEach(card => observer.observe(card));
  if (languages) observer.observe(languages);
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return;
    observer.disconnect();
    marks.forEach(mark => { mark.removeAttribute('data-mark-pending'); mark.classList.remove('is-drawing'); });
    for (const animation of animations) animation.cancel();
    animations.clear();
  });
})();
