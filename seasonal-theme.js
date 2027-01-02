/* Automatically selects the seasonal atmosphere from the local calendar. */
(() => {
  const root = document.documentElement;
  const seasonForMonth = month => month === 11 || month <= 1 ? 'winter'
    : month <= 4 ? 'spring'
    : month <= 7 ? 'summer' : 'autumn';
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
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySeason, { once:true });
  } else applySeason();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) applySeason();
  });
})();
