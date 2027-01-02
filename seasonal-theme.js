/* Automatically selects the seasonal atmosphere from the local calendar. */
(() => {
  const root = document.documentElement;
  const seasonForMonth = month => month === 11 || month <= 1 ? 'winter'
    : month <= 4 ? 'spring'
    : month <= 7 ? 'summer' : 'autumn';
  const addWinterFlakes = layer => {
    if (layer.dataset.flakesReady === '1') return;
    layer.dataset.flakesReady = '1';
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const count = mobile ? 24 : 20;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      flake.className = 'sbp-season-flake';
      flake.textContent = i % 3 === 0 ? '❅' : '❄';
      const x = (i * 43 + 7) % 100;
      const size = mobile ? 11 + ((i * 5) % 6) : 12 + ((i * 7) % 7);
      const duration = 17 + ((i * 11) % 19);
      const delay = -((i * 7) % duration);
      const opacity = mobile ? 0.52 + ((i * 9) % 19) / 100 : 0.34 + ((i * 7) % 16) / 100;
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
      // Keep the effect outside app/body stacking contexts, which can hide it on phones.
      root.appendChild(layer);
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
  window.addEventListener('resize', () => {
    const layer = root.querySelector(':scope > .sbp-seasonal-atmosphere');
    if (!layer || seasonForMonth(new Date().getMonth()) !== 'winter') return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    if (layer.dataset.flakeMode !== (mobile ? 'mobile' : 'desktop')) {
      layer.querySelectorAll('.sbp-season-flake').forEach(flake => flake.remove());
      delete layer.dataset.flakesReady;
      layer.dataset.flakeMode = mobile ? 'mobile' : 'desktop';
      addWinterFlakes(layer);
    }
  }, { passive:true });
})();
