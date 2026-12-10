(() => {
  'use strict';
  const carousel = document.querySelector('.cert-carousel');
  if (!carousel) return;
  const slides = [...carousel.querySelectorAll('.cert')];
  const controls = carousel.querySelector('.cert-controls');
  const dots = carousel.querySelector('.cert-dots');
  const status = carousel.querySelector('.cert-status');
  const stage = carousel.querySelector('.cert-grid');
  if (slides.length < 2 || !controls || !dots || !status || !stage) return;

  const count = slides.length;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = number => ((number % count) + count) % count;
  const relative = number => wrap(number + count / 2) - count / 2;
  const clamp = (number, min, max) => Math.max(min, Math.min(max, number));
  const state = { position: 0 };
  let target = 0, selected = -1, pointer = null, tween = null, frame = 0, suppressClick = false;

  const markers = slides.map((slide, index) => {
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.textContent = String(index + 1);
    marker.setAttribute('aria-label', slide.querySelector('h3').textContent);
    marker.addEventListener('click', () => goTo(target + relative(index - target)));
    dots.append(marker);
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'diapositiva');
    slide.setAttribute('aria-label', (index + 1) + ' de ' + count);
    return marker;
  });

  function select(index) {
    if (selected === index) return;
    if (document.activeElement?.closest('.cert') && !slides[index].contains(document.activeElement)) markers[index].focus();
    selected = index;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      if (i === index) {
        slide.removeAttribute('aria-hidden');
        markers[i].setAttribute('aria-current', 'true');
      } else {
        slide.setAttribute('aria-hidden', 'true');
        markers[i].removeAttribute('aria-current');
      }
    });
    status.textContent = 'Certificado ' + (index + 1) + ' de ' + count + ': ' + slides[index].querySelector('h3').textContent;
  }

  function draw() {
    slides.forEach((slide, i) => {
      const offset = relative(i - state.position);
      const distance = Math.abs(offset);
      const side = Math.min(1, distance);
      const far = clamp((distance - 1) / Math.max(.01, Math.min(2, count / 2) - 1), 0, 1);
      const opacity = (1 - .39 * side) * (1 - far * far * (3 - 2 * far));
      const x = -50 + 40 * offset;
      const z = -120 * side - 65 * far;
      const angle = -Math.sign(offset) * (31 * side + 12 * far);
      const scale = 1 - .18 * side - .1 * far;
      slide.style.transform = 'translate3d(' + x + '%,0,' + z + 'px) rotateY(' + angle + 'deg) scale(' + scale + ')';
      slide.style.opacity = String(opacity);
      slide.style.visibility = opacity < .001 ? 'hidden' : 'visible';
      slide.style.zIndex = String(200 - Math.round(distance * 80));
    });
  }

  function stopMotion() {
    tween?.kill();
    tween = null;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function settle() {
    tween = null;
    frame = 0;
    state.position = target = wrap(target);
    draw();
    select(target);
  }

  function goTo(next) {
    stopMotion();
    target = next;
    if (reduce.matches || Math.abs(target - state.position) < .001) return settle();
    const duration = .56;
    if (window.gsap) {
      tween = window.gsap.to(state, { position: target, duration, ease: 'power3.out', onUpdate: draw, onComplete: settle });
    } else {
      const start = performance.now(), from = state.position;
      const step = now => {
        const elapsed = clamp((now - start) / (duration * 1000), 0, 1);
        state.position = from + (target - from) * (1 - Math.pow(1 - elapsed, 3));
        if (elapsed === 1) return settle();
        draw();
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
  }

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    suppressClick = false;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastTime: performance.now(), speed: 0, active: false };
  });
  stage.addEventListener('dragstart', event => event.preventDefault());
  stage.addEventListener('click', event => {
    if (event.detail === 0 || !suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  window.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    if (!pointer.active) {
      if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) { pointer = null; return; }
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
      stopMotion();
      pointer.active = true;
      pointer.from = state.position;
      pointer.stepWidth = clamp(stage.clientWidth * .38, 96, 330);
      stage.setPointerCapture?.(event.pointerId);
      stage.classList.add('is-dragging');
      suppressClick = true;
    }
    const now = performance.now();
    const delta = now - pointer.lastTime;
    if (delta > 0) pointer.speed = (event.clientX - pointer.lastX) / delta;
    pointer.lastX = event.clientX;
    pointer.lastTime = now;
    if (!reduce.matches) {
      state.position = pointer.from - clamp(dx / pointer.stepWidth, -1.35, 1.35);
      draw();
    }
  });

  function endDrag(event, cancelled) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const gesture = pointer;
    pointer = null;
    if (!gesture.active) return;
    stage.classList.remove('is-dragging');
    if (stage.hasPointerCapture?.(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    const dx = gesture.lastX - gesture.x;
    const velocity = performance.now() - gesture.lastTime < 95 ? clamp(gesture.speed, -1.45, 1.45) : 0;
    const projected = -(dx + velocity * 82) / gesture.stepWidth;
    const start = Math.round(gesture.from);
    const shift = Math.abs(projected) >= .31 ? Math.sign(projected) : 0;
    goTo(cancelled ? start : start + shift);
  }

  window.addEventListener('pointerup', event => endDrag(event, false));
  window.addEventListener('pointercancel', event => endDrag(event, true));
  stage.addEventListener('lostpointercapture', event => { if (event.target === stage) endDrag(event, true); });

  controls.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => goTo(target + Number(button.dataset.step))));
  carousel.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') {
      const index = event.key === 'Home' ? 0 : count - 1;
      goTo(target + relative(index - target));
    } else {
      goTo(target + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  reduce.addEventListener?.('change', () => { if (!pointer?.active) goTo(target); });

  carousel.setAttribute('role', 'region');
  carousel.setAttribute('aria-roledescription', 'carrusel');
  carousel.classList.add('carousel-ready');
  controls.hidden = false;
  settle();
})();
