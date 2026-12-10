(() => {
  const life = 4600;
  let scene, timeout;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const messages = document.createElement('div');
  messages.className = 'navidad-greeting';
  messages.setAttribute('role', 'status');
  messages.setAttribute('aria-atomic', 'true');
  document.body.append(messages);

  const styles = document.createElement('style');
  styles.textContent = [
    '.navidad-scene{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:90}',
    '.navidad-scene i{position:absolute;top:-2rem;left:var(--left);color:#fff;font:normal var(--size)/1 system-ui;text-shadow:0 0 3px #153d72,0 0 12px #5477ac;animation:navidad-fall var(--speed) var(--delay) linear forwards}',
    '.navidad-greeting{pointer-events:none;position:fixed;z-index:91;inset:0;display:grid;place-items:center;padding:1rem;text-align:center}',
    '.navidad-greeting:not(:empty)::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,#101f47df 0%,#13244ca0 26%,transparent 68%);animation:navidad-veil 4.6s ease both}',
    '.navidad-greeting span{position:relative;color:#fff4d8;font:800 clamp(2.55rem,9vw,8rem)/1.01 system-ui;letter-spacing:-.055em;text-wrap:balance;text-shadow:0 6px 26px #102444,0 1px 5px #122642,0 0 28px #ffd98480;animation:navidad-title 4.6s cubic-bezier(.16,.85,.25,1) both}',
    '.navidad-greeting i{display:block;color:#ffdd91;font:normal .38em/1.35 system-ui;letter-spacing:.42em;margin-right:-.42em}',
    '@keyframes navidad-title{0%{opacity:0;transform:translateY(16px) scale(.91)}15%,82%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-8px)}}',
    '@keyframes navidad-veil{0%,100%{opacity:0}15%,82%{opacity:1}}',
    '@keyframes navidad-fall{to{transform:translate(var(--drift),calc(100vh + 3rem)) rotate(150deg)}}',
    '@media(prefers-reduced-motion:reduce){.navidad-scene{display:none}.navidad-greeting span,.navidad-greeting:not(:empty)::before{animation:none}}'
  ].join('');
  document.head.append(styles);

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('button[data-navidad]')) return;
    clearTimeout(timeout);
    scene?.remove();
    const heading = document.createElement('span');
    const stars = document.createElement('i');
    stars.textContent = '✦ ✧ ✦';
    stars.setAttribute('aria-hidden', 'true');
    heading.append(stars, '¡Feliz Navidad!');
    messages.replaceChildren(heading);
    if (!reducedMotion.matches) {
      scene = document.createElement('div');
      scene.className = 'navidad-scene';
      scene.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 32; i++) {
        const flake = document.createElement('i');
        flake.textContent = i % 4 ? '❄' : '✦';
        flake.style.setProperty('--left', ((i * 73) % 100) + '%');
        flake.style.setProperty('--size', (8 + ((i * 19) % 18)) + 'px');
        flake.style.setProperty('--speed', (2.1 + ((i * 37) % 140) / 100) + 's');
        flake.style.setProperty('--delay', ((i * 17) % 100) / 100 + 's');
        flake.style.setProperty('--drift', ((i * 27) % 90 - 45) + 'px');
        scene.append(flake);
      }
      document.body.append(scene);
    }
    timeout = window.setTimeout(() => {
      scene?.remove();
      messages.textContent = '';
    }, life);
  });
})();