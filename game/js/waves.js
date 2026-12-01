/* VOID SALVAGE — wave director: timers, quotas, patterns, comet storms. */
VS.waves = (function () {
  var T = VS.TUNING;
  var state = null;

  function reset() {
    state = {
      wave: 1, waveTime: 0, coresThisWave: 0,
      spawnTimer: 1.2, patternTimer: 9, stormTimer: 0, stormLeft: 0,
      banner: 0, bannerText: ''
    };
  }

  function isStormWave(w) { return w % T.stormEvery === 0; }

  function speedMul() { return 1 + (state.wave - 1) * 0.09; }
  function spawnInterval() { return Math.max(0.45, 1.6 - state.wave * 0.09); }

  function advanceWave(game) {
    state.wave++;
    state.waveTime = 0;
    state.coresThisWave = 0;
    state.patternTimer = 7;
    if (isStormWave(state.wave)) {
      state.stormLeft = 10 + state.wave;
      state.stormTimer = 0;
      state.bannerText = 'WAVE ' + state.wave + ' — COMET STORM!';
    } else {
      state.bannerText = 'WAVE ' + state.wave;
    }
    state.banner = 3.5;
    VS.audio.wave();
    if (game) game.onWave(state.wave);
  }

  function update(dt, game) {
    if (!state) return;
    state.waveTime += dt;
    if (state.banner > 0) state.banner -= dt;

    /* Comet storm: a comet every 0.7 s until the storm quota runs out. */
    if (state.stormLeft > 0) {
      state.stormTimer -= dt;
      if (state.stormTimer <= 0) {
        VS.asteroids.spawnComet();
        state.stormLeft--;
        state.stormTimer = 0.7;
      }
    }

    /* Steady trickle of rocks, faster as waves rise. */
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      VS.asteroids.spawnEdge(speedMul(), 1);
      state.spawnTimer = spawnInterval() * VS.rand(0.7, 1.3);
    }

    /* Every few seconds a readable pattern: a stream or a spiral. */
    state.patternTimer -= dt;
    if (state.patternTimer <= 0) {
      if (Math.random() < 0.5) VS.asteroids.spawnStream(VS.randInt(3, 5), speedMul());
      else VS.asteroids.spawnSpiral(VS.randInt(5, 7), speedMul());
      state.patternTimer = VS.rand(8, 12);
    }

    /* Wave rises on the timer or on the core quota, whichever comes first. */
    if (state.waveTime >= T.waveSeconds || state.coresThisWave >= T.waveCoreQuota) {
      advanceWave(game);
    }
  }

  function onCoreCollected() { if (state) state.coresThisWave++; }

  function drawBanner(ctx) {
    if (!state || state.banner <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.banner);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px monospace';
    ctx.fillStyle = isStormWave(state.wave) ? VS.COLORS.comet : VS.COLORS.text;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 22;
    ctx.fillText(state.bannerText, VS.WIDTH / 2, 190);
    ctx.restore();
  }

  function getWave() { return state ? state.wave : 1; }
  function getWaveProgress() {
    if (!state) return 0;
    return Math.max(state.waveTime / T.waveSeconds, state.coresThisWave / T.waveCoreQuota);
  }

  return {
    reset: reset, update: update, advanceWave: advanceWave, isStormWave: isStormWave,
    onCoreCollected: onCoreCollected, drawBanner: drawBanner,
    getWave: getWave, getWaveProgress: getWaveProgress
  };
})();
