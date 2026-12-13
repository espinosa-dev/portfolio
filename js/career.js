(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const timeline = document.querySelector('#experiencia .job-list');
  const studies = document.querySelector('#formacion .academic-records');
  if (!timeline || !studies) return;
  if (reduce.matches || !window.IntersectionObserver || !Element.prototype.animate) {
    timeline.classList.add('is-drawn');
    return;
  }
  const animations = new Set();
  const play = (el, frames, options) => {
    const animation = el.animate(frames, options);
    animations.add(animation);
    animation.onfinish = () => animations.delete(animation);
  };
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target === timeline) { timeline.classList.add('is-drawn'); continue; }
      if (target.matches('.job')) {
        play(target,[{opacity:.42,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:570,easing:'cubic-bezier(.2,.7,.2,1)'});
      } else {
        const card = target.matches('.record');
        const index = card ? [...studies.querySelectorAll('.record')].indexOf(target) : 0;
        play(target,[{opacity:.3,transform:'translateY(17px) scale(.978)'},{opacity:1,transform:'none'}],{duration:610,delay:index*85,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'});
      }
    }
  },{threshold:.16});
  for (const element of [timeline,...timeline.querySelectorAll('.job'),...studies.querySelectorAll('.record'),document.querySelector('#formacion .languages')].filter(Boolean)) observer.observe(element);
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return;
    observer.disconnect();
    for (const animation of animations) animation.cancel();
    animations.clear();
    timeline.classList.add('is-drawn');
  });
})();
