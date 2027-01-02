/* SBP Information seasonal atmosphere — automatic four-season cycle. */
(() => {
  'use strict';
  const root = document.documentElement;
  const svgNS = 'http://www.w3.org/2000/svg';

  // Northern Hemisphere calendar seasons: every season covers exactly three full months.
  const getSeason = () => {
    const month = new Date().getMonth();
    if (month === 11 || month <= 1) return 'winter'; // December–February
    if (month >= 2 && month <= 4) return 'spring';   // March–May
    if (month >= 5 && month <= 7) return 'summer';   // June–August
    return 'autumn';                                // September–November
  };

  const makeCrystal = () => {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('aria-hidden', 'true');
    const arms = document.createElementNS(svgNS, 'path');
    arms.setAttribute('d', 'M16 2V30 M3.9 9L28.1 23 M3.9 23L28.1 9');
    svg.appendChild(arms);
    const twigs = document.createElementNS(svgNS, 'path');
    twigs.setAttribute('d', 'M16 7l-3.2-3.2 M16 7l3.2-3.2 M16 25l-3.2 3.2 M16 25l3.2 3.2 M10 12.5l-.5-4.4 M10 12.5l-4.3.5 M22 19.5l.5 4.4 M22 19.5l4.3-.5 M10 19.5l-4.3-.5 M10 19.5l-.5 4.4 M22 12.5l4.3-.5 M22 12.5l.5-4.4');
    svg.appendChild(twigs);
    return svg;
  };

  const getLayer = () => {
    const host = document.body || root;
    let layer = document.querySelector('.sbp-seasonal-atmosphere');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'sbp-seasonal-atmosphere';
      layer.setAttribute('aria-hidden', 'true');
      host.appendChild(layer);
    } else if (layer.parentElement !== host && document.body) {
      document.body.appendChild(layer);
    }
    // Keep the atmosphere above page content and below dialogs on every device.
    Object.assign(layer.style, {
      position: 'fixed', inset: '0', width: '100%', height: '100%',
      zIndex: '40', display: 'block', visibility: 'visible',
      overflow: 'hidden', pointerEvents: 'none', contain: 'none'
    });
    return layer;
  };

  const populateWinter = layer => {
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const mode = mobile ? 'mobile' : 'desktop';
    if (layer.dataset.flakesReady === '1' && layer.dataset.flakeMode === mode) return;
    layer.replaceChildren();
    layer.dataset.flakeMode = mode;
    layer.dataset.flakesReady = '1';
    const count = mobile ? 26 : 22;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      flake.className = 'sbp-season-flake';
      flake.appendChild(makeCrystal());
      const x = (i * 47 + 9) % 100;
      const size = mobile ? 14 + ((i * 7) % 8) : 14 + ((i * 7) % 9);
      const duration = 22 + ((i * 11) % 17);
      const delay = -((i * 7) % duration);
      const opacity = mobile ? 0.52 + ((i * 3) % 12) / 100 : 0.44 + ((i * 3) % 12) / 100;
      const y = ((i * 31) % 88) + 5;
      flake.style.cssText = `--flake-x:${x}%;--flake-size:${size}px;--flake-duration:${duration}s;--flake-delay:${delay}s;--flake-opacity:${opacity};--flake-static-y:${y}vh`;
      layer.appendChild(flake);
    }
  };

  const apply = () => {
    const season = getSeason();
    root.dataset.sbpSeason = season;
    const layer = getLayer();
    layer.dataset.season = season;

    if (season === 'winter') {
      // Preserve the tested crystal treatment in winter only.
      layer.style.opacity = '1';
      layer.style.background = 'transparent';
      populateWinter(layer);
    } else {
      // Let the season-specific CSS atmosphere (petals, sunlight, leaves) show.
      layer.style.removeProperty('opacity');
      layer.style.removeProperty('background');
      layer.replaceChildren();
      delete layer.dataset.flakesReady;
      delete layer.dataset.flakeMode;
    }
  };

  const scheduleSeasonBoundaryCheck = () => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 1);
    const delay = Math.max(1000, nextMonth.getTime() - now.getTime());
    window.setTimeout(() => {
      apply();
      scheduleSeasonBoundaryCheck();
    }, delay);
  };

  const start = () => {
    apply();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) apply();
    });
    window.addEventListener('pageshow', apply);
    window.addEventListener('resize', () => {
      if (getSeason() === 'winter') apply();
    }, { passive: true });
    scheduleSeasonBoundaryCheck();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
