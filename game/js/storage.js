/* VOID SALVAGE — best-score persistence (localStorage, no network). */
VS.storage = (function () {
  var KEY = 'void-salvage-best';
  var best = 0;
  try {
    best = parseInt(window.localStorage.getItem(KEY), 10) || 0;
  } catch (e) { best = 0; }

  function loadBest() { return best; }

  function saveBest(score) {
    if (score > best) {
      best = score;
      try { window.localStorage.setItem(KEY, String(best)); } catch (e) { /* private mode: keep it in memory */ }
    }
    return best;
  }

  return { loadBest: loadBest, saveBest: saveBest };
})();
