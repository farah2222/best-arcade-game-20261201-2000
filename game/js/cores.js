/* VOID SALVAGE — salvage cores (the score) and drifting power-ups. */
VS.cores = (function () {
  var cores = [];
  var powerups = [];
  var spawnTimer = 0;

  var POWERUP_TYPES = [
    { kind: 'shield', label: 'SHIELD', color: VS.COLORS.shield },
    { kind: 'magnet', label: 'MAGNET', color: VS.COLORS.magnet },
    { kind: 'overdrive', label: 'OVERDRIVE x2', color: VS.COLORS.overdrive }
  ];

  function spawnCore(x, y) {
    cores.push({
      x: (x === undefined) ? VS.rand(60, VS.WIDTH - 60) : x,
      y: (y === undefined) ? VS.rand(90, VS.HEIGHT - 90) : y,
      vx: VS.rand(-14, 14), vy: VS.rand(-10, 10),
      r: 12, phase: VS.rand(0, VS.tau), pulse: 0
    });
  }

  function keepStock(n) {
    while (cores.length < n) spawnCore();
  }

  function spawnPowerup() {
    var t = VS.pick(POWERUP_TYPES);
    powerups.push({
      x: VS.rand(70, VS.WIDTH - 70), y: VS.rand(100, VS.HEIGHT - 100),
      vx: VS.rand(-10, 10), vy: VS.rand(-8, 8),
      r: 16, kind: t.kind, label: t.label, color: t.color, phase: VS.rand(0, VS.tau)
    });
  }

  function update(dt, ship, onCollect, onPowerup) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) { spawnPowerup(); spawnTimer = VS.TUNING.powerupEvery; }

    for (var i = cores.length - 1; i >= 0; i--) {
      var c = cores[i];
      c.phase += dt * 3;
      c.pulse = 1 + Math.sin(c.phase) * 0.15;
      /* Magnet pulls nearby cores toward the ship. */
      if (ship && ship.alive && ship.magnet > 0) {
        var d2 = VS.dist2(c.x, c.y, ship.x, ship.y);
        if (d2 < 260 * 260) {
          var d = Math.sqrt(d2) || 1;
          c.x += (ship.x - c.x) / d * 340 * dt;
          c.y += (ship.y - c.y) / d * 340 * dt;
        }
      }
      c.x = VS.clamp(c.x + c.vx * dt, 20, VS.WIDTH - 20);
      c.y = VS.clamp(c.y + c.vy * dt, 20, VS.HEIGHT - 20);
      if (ship && ship.alive) {
        var collectR = c.r + ship.radius + 10;
        if (VS.dist2(c.x, c.y, ship.x, ship.y) < collectR * collectR) {
          cores.splice(i, 1);
          onCollect(c);
        }
      }
    }
    for (var j = powerups.length - 1; j >= 0; j--) {
      var p = powerups[j];
      p.phase += dt * 2;
      p.x = VS.clamp(p.x + p.vx * dt, 24, VS.WIDTH - 24);
      p.y = VS.clamp(p.y + p.vy * dt, 24, VS.HEIGHT - 24);
      if (ship && ship.alive) {
        var pr = p.r + ship.radius + 8;
        if (VS.dist2(p.x, p.y, ship.x, ship.y) < pr * pr) {
          powerups.splice(j, 1);
          onPowerup(p);
        }
      }
    }
  }

  function drawCore(ctx, c) {
    var r = c.r * c.pulse;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(Math.PI / 4 + Math.sin(c.phase * 0.5) * 0.2);
    ctx.shadowColor = VS.COLORS.coreGlow;
    ctx.shadowBlur = 18;
    ctx.fillStyle = VS.COLORS.core;
    ctx.fillRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff7d6';
    ctx.fillRect(-r * 0.28, -r * 0.28, r * 0.56, r * 0.56);
    ctx.restore();
  }

  function draw(ctx) {
    for (var i = 0; i < cores.length; i++) drawCore(ctx, cores[i]);
    for (var j = 0; j < powerups.length; j++) {
      var p = powerups[j];
      var bob = Math.sin(p.phase) * 3;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 16;
      ctx.fillStyle = 'rgba(5,8,22,0.85)';
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 4, 0, VS.tau);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = p.color;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.kind === 'shield' ? 'S' : (p.kind === 'magnet' ? 'M' : 'x2'), 0, 1);
      ctx.restore();
    }
  }

  function clear() { cores.length = 0; powerups.length = 0; spawnTimer = 6; }

  return {
    spawnCore: spawnCore, keepStock: keepStock, spawnPowerup: spawnPowerup,
    update: update, draw: draw, clear: clear
  };
})();
