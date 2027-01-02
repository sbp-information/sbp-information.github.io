/* Automatically selects the seasonal atmosphere from the local calendar. */
(() => {
  const root = document.documentElement;
  const seasonForMonth = month => month === 11 || month <= 1 ? 'winter'
    : month <= 4 ? 'spring'
    : month <= 7 ? 'summer' : 'autumn';
  const addWinterFlakes = layer => {
    if (layer.dataset.flakesReady === '1') return;
    layer.dataset.flakesReady = '1';
    const count = 30;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      flake.className = 'sbp-season-flake';
      flake.textContent = i % 4 === 0 ? '❄' : '✻';
      const x = (i * 37 + 11) % 100;
      const size = 10 + ((i * 7) % 9);
      const duration = 13 + ((i * 11) % 17);
      const delay = -((i * 5) % duration);
      const opacity = 0.48 + ((i * 13) % 40) / 100;
      const staticY = ((i * 29) % 90) + 4;
      flake.style.cssText = `--flake-x:${x}%;--flake-size:${size}px;--flake-duration:${duration}s;--flake-delay:${delay}s;--flake-opacity:${opacity};--flake-static-y:${staticY}vh`;
      layer.appendChild(flake);
    }
  };
  const applySeason = () => {
    const season = seasonForMonth(new Date().getMonth());
    if (root.dataset.sbpSeason !== season) root.dataset.sbpSeason = season;
    let layer = document.querySelector('.sbp-seasonal-atmosphere');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'sbp-seasonal-atmosphere';
      layer.setAttribute('aria-hidden', 'true');
      document.body.prepend(layer);
    }
    if (season === 'winter') addWinterFlakes(layer);
    else {
      layer.querySelectorAll('.sbp-season-flake').forEach(flake => flake.remove());
      delete layer.dataset.flakesReady;
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySeason, { once:true });
  } else applySeason();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) applySeason();
  });
})();
