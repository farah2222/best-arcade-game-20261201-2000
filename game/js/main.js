/* VOID SALVAGE — the main loop and state machine: title, play, pause,
   game over. Owns the score, the combo, lives and the death reasons. */
VS.game = (function () {
  var canvas = null;
  var ctx = null;
  var g = null;
  var stars = [];
  var lastTime = 0;
  var buttons = [];

  function newGame() {
    return {
      state: VS.STATE.TITLE,
      paused: false,
      score: 0, combo: 0, comboTimer: 0,
      lives: VS.TUNING.startLives,
      wave: 1, coresCollected: 0,
      best: VS.storage.loadBest(),
      deathReason: '',
      titleTime: 0,
      ship: VS.ship.create()
    };
  }

  function initStars() {
    stars = [];
    for (var i = 0; i < 130; i++) {
      stars.push({
        x: VS.rand(0, VS.WIDTH), y: VS.rand(0, VS.HEIGHT),
        r: VS.rand(0.6, 2.2), tw: VS.rand(0, VS.tau), speed: VS.rand(4, 18)
      });
    }
  }

  function startPlaying() {
    g.state = VS.STATE.PLAYING;
    g.score = 0; g.combo = 0; g.comboTimer = 0;
    g.lives = VS.TUNING.startLives;
    g.wave = 1; g.coresCollected = 0;
    g.deathReason = '';
    g.ship = VS.ship.create();
    VS.asteroids.clear();
    VS.cores.clear();
    VS.particles.clear();
    VS.waves.reset();
    VS.cores.keepStock(7);
    for (var i = 0; i < 3; i++) VS.asteroids.spawnEdge(1, 1);
    VS.audio.ensure();
    VS.audio.start();
    VS.audio.startBass();
  }

  function gameOver(reason) {
    g.state = VS.STATE.GAMEOVER;
    g.deathReason = reason;
    g.best = VS.storage.saveBest(g.score);
    VS.audio.stopBass();
    VS.audio.gameOver();
    VS.particles.addShake(10);
  }

  function onCollect(core) {
    g.combo = Math.min(g.combo + 1, VS.TUNING.comboMax);
    g.comboTimer = VS.TUNING.comboWindow;
    var mult = 1 + g.combo * 0.1;
    if (g.ship.overdrive > 0) mult *= 2;
    var pts = Math.round(VS.TUNING.coreBase * mult);
    g.score += pts;
    g.coresCollected++;
    VS.waves.onCoreCollected();
    VS.audio.pickup(g.combo);
    VS.particles.burst(core.x, core.y, VS.COLORS.core, 16, 240, 0.6);
    VS.particles.popup(core.x, core.y - 14, '+' + pts, VS.COLORS.core, g.combo >= 5);
    VS.cores.keepStock(7);
  }

  function onPowerup(p) {
    if (p.kind === 'shield') { g.ship.shield = true; }
    else if (p.kind === 'magnet') { g.ship.magnet = 12; }
    else if (p.kind === 'overdrive') { g.ship.overdrive = 10; }
    VS.audio.powerup();
    VS.particles.burst(p.x, p.y, p.color, 18, 260, 0.6);
    VS.particles.popup(p.x, p.y - 18, p.label + '!', p.color, true);
  }

  function onNearMiss(a) {
    if (g.ship.dashTime <= 0) return; /* bonus only for dash near-misses: risk pays */
    var pts = Math.round(VS.TUNING.nearMissBonus * (1 + g.combo * 0.1));
    g.score += pts;
    g.combo = Math.min(g.combo + 1, VS.TUNING.comboMax);
    g.comboTimer = VS.TUNING.comboWindow;
    VS.audio.nearMiss();
    VS.particles.popup(g.ship.x, g.ship.y - 30, 'NEAR MISS +' + pts, VS.COLORS.shipGlow, false);
  }

  function onHit(a, reason) {
    if (g.state !== VS.STATE.PLAYING) return; /* hits only count while playing */
    if (g.ship.invuln > 0) return;
    if (g.ship.shield) {
      g.ship.shield = false;
      g.ship.invuln = VS.TUNING.hitInvuln;
      VS.audio.hit();
      VS.particles.burst(g.ship.x, g.ship.y, VS.COLORS.shield, 26, 320, 0.7);
      VS.particles.popup(g.ship.x, g.ship.y - 34, 'SHIELD DOWN!', VS.COLORS.shield, true);
      VS.particles.addShake(8);
      return;
    }
    g.lives--;
    VS.audio.hit();
    VS.particles.burst(g.ship.x, g.ship.y, '#ff8fa3', 40, 420, 0.9);
    VS.particles.burst(g.ship.x, g.ship.y, VS.COLORS.shipGlow, 20, 300, 0.7);
    VS.particles.addShake(14);
    VS.particles.addHitStop(0.12);
    g.combo = 0; g.comboTimer = 0;
    if (g.lives <= 0) {
      VS.particles.popup(g.ship.x, g.ship.y - 40, reason, VS.COLORS.danger, true);
      gameOver(reason);
    } else {
      VS.particles.popup(g.ship.x, g.ship.y - 40, reason + ' — ' + g.lives + (g.lives === 1 ? ' LIFE' : ' LIVES') + ' LEFT', VS.COLORS.danger, true);
      g.ship.invuln = VS.TUNING.hitInvuln;
      g.ship.x = VS.WIDTH / 2; g.ship.y = VS.HEIGHT * 0.62;
      g.ship.vx = 0; g.ship.vy = 0;
    }
  }

  function onWave(w) { g.wave = w; }

  function update(dt) {
    g.titleTime += dt;
    VS.particles.update(dt);
    if (g.state === VS.STATE.TITLE) {
      for (var i = 0; i < stars.length; i++) {
        stars[i].y += stars[i].speed * dt * 0.4;
        if (stars[i].y > VS.HEIGHT) { stars[i].y = 0; stars[i].x = VS.rand(0, VS.WIDTH); }
      }
      return;
    }
    if (g.state === VS.STATE.GAMEOVER) return;
    if (g.paused) return;

    /* Hit-stop freezes the world for a beat after a death. */
    if (VS.particles.getHitStop() > 0) { VS.particles.consumeHitStop(dt); return; }

    if (g.comboTimer > 0) {
      g.comboTimer -= dt;
      if (g.comboTimer <= 0) g.combo = 0;
    }
    VS.ship.update(g.ship, dt);
    VS.waves.update(dt, VS.game);
    VS.asteroids.update(dt, g.ship, onHit, onNearMiss);
    VS.cores.update(dt, g.ship, onCollect, onPowerup);
    for (var j = 0; j < stars.length; j++) {
      stars[j].y += stars[j].speed * dt;
      if (stars[j].y > VS.HEIGHT) { stars[j].y = 0; stars[j].x = VS.rand(0, VS.WIDTH); }
    }
  }

  function drawBackground() {
    var grad = ctx.createLinearGradient(0, 0, 0, VS.HEIGHT);
    grad.addColorStop(0, VS.COLORS.bgTop);
    grad.addColorStop(1, VS.COLORS.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VS.WIDTH, VS.HEIGHT);
    ctx.strokeStyle = VS.COLORS.grid;
    ctx.lineWidth = 1;
    for (var x = 80; x < VS.WIDTH; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, VS.HEIGHT); ctx.stroke(); }
    for (var y = 80; y < VS.HEIGHT; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VS.WIDTH, y); ctx.stroke(); }
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(g.titleTime * 1.5 + s.tw));
      ctx.fillStyle = '#cfe6ff';
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.save();
    drawBackground();
    if (g.state === VS.STATE.TITLE) {
      VS.hud.drawTitle(ctx, g);
    } else {
      VS.asteroids.draw(ctx);
      VS.cores.draw(ctx);
      if (g.state !== VS.STATE.GAMEOVER) VS.ship.draw(ctx, g.ship);
      VS.particles.draw(ctx);
      VS.waves.drawBanner(ctx);
      VS.hud.drawHUD(ctx, g);
      if (g.state === VS.STATE.GAMEOVER) VS.hud.drawGameOver(ctx, g);
      else if (g.paused) VS.hud.drawPaused(ctx);
    }
    ctx.restore();
  }

  function frame(t) {
    var dt = Math.min(0.05, (t - lastTime) / 1000 || 0.016);
    lastTime = t;
    update(dt);
    draw();
    VS.input.endFrame();
    window.requestAnimationFrame(frame);
  }

  /* Global key handling: state transitions and the always-on keys. */
  VS.onKeyDown = function (code) {
    if (code === 'KeyM') { VS.audio.toggleMute(); return; }
    if (code === 'KeyR') {
      if (g.state !== VS.STATE.TITLE) { VS.audio.ensure(); startPlaying(); }
      return;
    }
    if (g.state === VS.STATE.TITLE) {
      if (code === 'Enter' || code === 'Space') startPlaying();
      return;
    }
    if (g.state === VS.STATE.GAMEOVER) {
      if (code === 'Enter') startPlaying();
      return;
    }
    if (code === 'KeyP') { g.paused = !g.paused; return; }
    if (g.paused) return;
    if (code === 'Space') VS.ship.tryDash(g.ship);
  };

  VS.onClick = function (x, y) {
    if (g.state === VS.STATE.TITLE) { startPlaying(); return; }
    if (g.state === VS.STATE.GAMEOVER) { startPlaying(); return; }
    if (g.paused) { g.paused = false; }
  };

  function start() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    g = newGame();
    initStars();
    VS.input.attach(canvas);
    VS.waves.reset();
    window.requestAnimationFrame(frame);
  }

  /* Small staging hook used by the maker's screenshot script only. */
  window.__voidSalvage = {
    getState: function () { return { state: g.state, score: g.score, lives: g.lives, wave: g.wave, cores: g.coresCollected, combo: g.combo }; },
    setWave: function (w) { for (var i = g.wave; i < w; i++) VS.waves.advanceWave(VS.game); },
    damage: function () { g.ship.invuln = 0; g.ship.shield = false; onHit({ x: g.ship.x, y: g.ship.y }, 'ASTEROID IMPACT'); },
    addScore: function (n) { g.score += n; }
  };

  return { start: start, onWave: onWave, getGame: function () { return g; } };
})();

window.addEventListener('DOMContentLoaded', function () { VS.game.start(); });
