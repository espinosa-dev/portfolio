(() => {
  'use strict';
  const section = document.querySelector('#certificaciones');
  const heading = section?.querySelector('.cert-heading');
  const fallback = section?.querySelector('.cert-carousel');
  const certificates = [...(fallback?.querySelectorAll('.cert-grid > .cert') ?? [])];
  if (!heading || certificates.length < 2) return;

  const media = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 580px)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const node = (tag, cls, label) => {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (label) element.textContent = label;
    return element;
  };
  let teardown;
  function enable() {
    const ease = window.gsap?.parseEase('sine.inOut') ?? (p => (1 - Math.cos(p * Math.PI)) / 2);
    const out = window.gsap?.parseEase('power3.out') ?? (p => 1 - (1 - p) ** 3);
    const journey = node('div', 'cert-journey');
    const stage = node('div', 'cert-stage');
    const viewport = node('div', 'cert-viewport');
    const deck = node('div', 'cert-deck');
    const gallery = node('div', 'cert-gallery');
    deck.setAttribute('aria-hidden', 'true');
    stage.tabIndex = -1;
    const tiles = [], cards = [];
    for (const original of certificates) {
      const tile = node('div', 'cert-tile');
      const thumbnail = original.querySelector('img').cloneNode();
      thumbnail.alt = '';
      thumbnail.loading = 'eager';
      thumbnail.draggable = false;
      tile.append(thumbnail);
      deck.append(tile);
      tiles.push(tile);

      const card = original.cloneNode(true);
      card.classList.add('cert-sheet');
      const image = card.querySelector('img');
      image.loading = 'eager';
      image.draggable = false;
      const reflection = image.cloneNode();
      reflection.removeAttribute('alt');
      reflection.setAttribute('aria-hidden', 'true');
      reflection.className = 'cert-reflection';
      image.after(reflection);
      card.querySelector('.meta').textContent = card.querySelector('.meta').textContent.replace(/^\d+\s*\/\s*/, '');
      card.inert = true;
      gallery.append(card);
      cards.push(card);
    }
    viewport.append(deck, gallery);
    journey.append(stage);
    heading.before(journey);
    stage.append(heading, viewport);
    section.classList.add('has-cert-journey');
    fallback.hidden = true;

    const first = .84;
    // Extra scroll after the complete deck appears, before its first fade.
    const overviewHold = .72;
    const total = certificates.length + .16 + overviewHold;
    journey.style.setProperty('--cert-run', 1 + total * .86);
    const masthead = document.querySelector('.masthead');
    let active = -2, frame = 0, near = true, gone = false, offset = 0, origin;
    const available = () => Math.max(1, journey.offsetHeight - stage.offsetHeight);
    function center(element) {
      let x = 0, y = 0;
      for (let box = element; box && box !== viewport; box = box.offsetParent) {
        x += box.offsetLeft;
        y += box.offsetTop;
      }
      return { x: x + element.offsetWidth / 2, y: y + element.offsetHeight / 2 };
    }
    function measure() {
      offset = (masthead?.getBoundingClientRect().height ?? 0) + 10;
      journey.style.setProperty('--cert-offset', offset + 'px');
      const small = center(tiles[0]);
      const big = center(cards[0]);
      origin = { x: small.x - big.x, y: small.y - big.y, sx: tiles[0].offsetWidth / cards[0].offsetWidth, sy: tiles[0].offsetHeight / cards[0].offsetHeight };
      queue();
    }
    function draw() {
      const distance = offset - journey.getBoundingClientRect().top;
      const elapsed = clamp(distance / available()) * total;
      const t = elapsed - overviewHold;
      tiles.forEach((tile, i) => {
        const p = out(clamp((elapsed + .13 * clamp(1 + distance / 300) - i * .048) / .37));
        const startX = (i < tiles.length / 2 ? -1 : 1) * (i % 3 === 0 ? 116 : 74);
        const startY = i % 2 ? 52 : -46;
        tile.style.transform = 'translate(' + ((1 - p) * startX) + 'vw,' + ((1 - p) * startY) + 'px) rotate(' + ((1 - p) * (i % 2 ? 11 : -11)) + 'deg)';
        tile.style.opacity = p * (1 - ease(clamp((t - (i ? .43 : .55)) / (i ? .23 : .12))));
      });

      let index = t < .55 ? -1 : 0;
      let turn = null;
      if (index >= 0) {
        for (let i = 1; i < cards.length; i++) {
          const start = first + i - .74;
          const end = start + .54;
          if (t < start) break;
          if (t < end) {
            const angle = 180 * ease(clamp((t - start) / (end - start)));
            turn = { from: i - 1, to: i, angle };
            index = angle < 90 ? i - 1 : i;
            break;
          }
          index = i;
        }
      }
      cards.forEach((card, i) => {
        const visible = turn ? i === turn.from || i === turn.to : i === index;
        card.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) return;
        card.style.opacity = '1';
        if (i === 0 && t < first) {
          const k = 1 - ease(clamp((t - .55) / (first - .55)));
          card.style.opacity = ease(clamp((t - .55) / .12));
          card.style.transform = 'translate(' + (origin.x * k) + 'px,' + (origin.y * k) + 'px) scale(' + (1 + (origin.sx - 1) * k) + ',' + (1 + (origin.sy - 1) * k) + ')';
        } else {
          const angle = !turn ? 0 : i === turn.from ? -turn.angle : 180 - turn.angle;
          card.style.transform = 'rotateY(' + angle + 'deg)';
        }
      });
      if (index !== active) {
        const hadCardFocus = cards.some((card, i) => i !== index && card.contains(document.activeElement));
        active = index;
        journey.dataset.certificate = String(index);
        cards.forEach((card, i) => { card.inert = i !== index; });
        if (hadCardFocus) stage.focus({ preventScroll: true });
      }
    }
    function queue() {
      if (!gone && near && !frame) frame = requestAnimationFrame(() => { frame = 0; draw(); });
    }
    const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; queue(); }, { rootMargin: '350px 0px' });
    observer.observe(journey);
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    resize.observe(viewport);
    resize.observe(heading);
    if (masthead) resize.observe(masthead);
    window.addEventListener('scroll', queue, { passive: true });
    measure();
    draw();
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', queue);
      section.classList.remove('has-cert-journey');
      fallback.hidden = false;
      if (journey.contains(document.activeElement)) fallback.querySelector('a')?.focus({ preventScroll: true });
      journey.before(heading);
      journey.remove();
    };
  }
  function update() {
    teardown?.();
    teardown = media.matches && window.IntersectionObserver && window.ResizeObserver ? enable() : null;
  }
  media.addEventListener('change', update);
  update();
})();
