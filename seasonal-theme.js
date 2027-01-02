/* Automatically selects the seasonal atmosphere from the local calendar. */
(() => {
  const root = document.documentElement;
  const svgNS = 'http://www.w3.org/2000/svg';
  const seasonForMonth = month => month === 11 || month <= 1 ? 'winter'
    : month <= 4 ? 'spring' : month <= 7 ? 'summer' : 'autumn';
  const makeSnowCrystal = () => {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('aria-hidden', 'true');
    const main = document.createElementNS(svgNS, 'path');
    main.setAttribute('d', 'M16 2.5V29.5 M4.3 9.2L27.7 22.8 M4.3 22.8L27.7 9.2');
    svg.appendChild(main);
    const branches = document.createElementNS(svgNS, 'path');
    branches.setAttribute('d', 'M16 7l-3-3 M16 7l3-3 M16 25l-3 3 M16 25l3 3 M10.2 12.6l-.4-4.2 M10.2 12.6l-4.1.5 M21.8 19.4l.4 4.2 M21.8 19.4l4.1-.5 M10.2 19.4l-4.1-.5 M10.2 19.4l-.4 4.2 M21.8 12.6l4.1-.5 M21.8 12.6l.4-4.2');
    svg.appendChild(branches);
    return svg;
  };
  const addWinterFlakes = layer => {
    if (layer.dataset.flakesReady === '1') return;
    layer.dataset.flakesReady = '1';
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    layer.dataset.flakeMode = mobile ? 'mobile' : 'desktop';
    const count = mobile ? 28 : 22;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      flake.className = 'sbp-season-flake';
      flake.appendChild(makeSnowCrystal());
      const x = (i * 43 + 7) % 100;
      const size = mobile ? 12 + ((i * 7) % 7) : 13 + ((i * 7) % 8);
      const duration = 20 + ((i * 11) % 19);
      const delay = -((i * 7) % duration);
      const opacity = mobile ? 0.28 + ((i * 5) % 10) / 100 : 0.20 + ((i * 5) % 10) / 100;
      const staticY = ((i * 29) % 90) + 4;
      flake.style.cssText = `--flake-x:${x}%;--flake-size:${size}px;--flake-duration:${duration}s;--flake-delay:${delay}s;--flake-opacity:${opacity};--flake-static-y:${staticY}vh`;
      layer.appendChild(flake);
    }
  };
  const applySeason = () => {
    const season = seasonForMonth(new Date().getMonth());
    if (root.dataset.sbpSeason !== season) root.dataset.sbpSeason = season;
    let layer = root.querySelector(':scope > .sbp-seasonal-atmosphere');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'sbp-seasonal-atmosphere';
      layer.setAttribute('aria-hidden', 'true');
      root.appendChild(layer);
    }
    if (season === 'winter') addWinterFlakes(layer);
    else {
      layer.querySelectorAll('.sbp-season-flake').forEach(flake => flake.remove());
      delete layer.dataset.flakesReady;
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applySeason, { once:true });
  else applySeason();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applySeason(); });
  window.addEventListener('resize', () => {
    const layer = root.querySelector(':scope > .sbp-seasonal-atmosphere');
    if (!layer || seasonForMonth(new Date().getMonth()) !== 'winter') return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    if (layer.dataset.flakeMode !== (mobile ? 'mobile' : 'desktop')) {
      layer.querySelectorAll('.sbp-season-flake').forEach(flake => flake.remove());
      delete layer.dataset.flakesReady;
      addWinterFlakes(layer);
    }
  }, { passive:true });
})();