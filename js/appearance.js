(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'portfolio.appearance.v1';
  const modes = Object.freeze(['protanopia', 'deuteranopia', 'tritanopia', 'acromatopsia']);
  const themeKey = 'portfolio.theme.session.v1';
  let selectedTheme = 'light';
  try { if (sessionStorage.getItem(themeKey) === 'dark') selectedTheme = 'dark'; } catch {}
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch {}
  const state = {
    mode: modes.includes(saved.mode) ? saved.mode : 'off',
    level: Number.isInteger(saved.level) && saved.level > 0 && saved.level <= 100 ? saved.level : 0
  };
  let button, paths;
  function apply() {
    const dark = selectedTheme === 'dark';
    root.dataset.siteTheme = dark ? 'dark' : 'light';
    root.dataset.colorblind = state.level ? state.mode : 'off';
    root.style.setProperty('--cb-level', state.level + '%');
    if (button) {
      const label = dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      button.setAttribute('aria-label', label);
      button.title = label;
      paths[0].toggleAttribute('hidden',dark);
      paths[1].toggleAttribute('hidden',!dark);
    }
  }
  function persist() { try { localStorage.setItem(key,JSON.stringify(state)); } catch {} }
  apply();
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    try {
      const next = JSON.parse(event.newValue || '{}') || {};
      state.mode = modes.includes(next.mode) ? next.mode : 'off';
      state.level = Number.isInteger(next.level) && next.level >= 0 && next.level <= 100 ? next.level : 0;
      apply();
    } catch {}
  });
  window.PortfolioAppearance = Object.freeze({
    modes,
    get colorblind() { return { mode: state.level ? state.mode : 'off', level: state.level }; },
    setColorblind(mode, level = 100) {
      if (mode === 'off' || (modes.includes(mode) && level === 0)) { state.mode = 'off'; state.level = 0; }
      else if (modes.includes(mode) && Number.isInteger(level) && level > 0 && level <= 100) { state.mode = mode; state.level = level; }
      else return false;
      persist(); apply(); return true;
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const host = document.querySelector('.header-tools,.personal-bar,.setup-bar,.project-top .top-inner');
    if (!host) return;
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'site-theme-toggle';
    const ns = 'http://www.w3.org/2000/svg';
    const shapes = [
      'M20.7 14.3A9 9 0 0 1 9.7 3.3a9 9 0 1 0 11 11Z',
      'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'
    ];
    paths = shapes.map(shape => {
      const svg = document.createElementNS(ns,'svg'), path = document.createElementNS(ns,'path');
      svg.setAttribute('viewBox','0 0 24 24');
      svg.setAttribute('aria-hidden','true');
      path.setAttribute('d',shape);
      svg.append(path);
      button.append(svg);
      return svg;
    });
    button.addEventListener('click', () => {
      selectedTheme = selectedTheme === 'dark' ? 'light' : 'dark';
      try { sessionStorage.setItem(themeKey, selectedTheme); } catch {}
      apply();
    });
    host.append(button);
    apply();
  });
})();
