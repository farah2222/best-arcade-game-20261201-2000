/* VOID SALVAGE — asteroids and comet storms: the things that kill you. */
VS.asteroids = (function () {
  var list = [];
  var comets = [];

  function makeRock(x, y, vx, vy, r) {
    var verts = [];
    var n = VS.randInt(7, 11);
    for (var i = 0; i < n; i++) {
      verts.push({ a: (i / n) * VS.tau, d: VS.rand(0.72, 1.15) });
    }
    return {
      x: x, y: y, vx: vx, vy: vy, r: r, rot: VS.rand(0, VS.tau),
      rotSpeed: VS.rand(-1.2, 1.2), verts: verts,
      nearMissed: false, kind: 'rock'
    };
  }

  /* Spawn a rock just outside a random edge, drifting across the field. */
  function spawnEdge(speedMul, sizeMul) {
    var edge = VS.randInt(0, 3);
    var x, y, vx, vy;
    var sp = VS.rand(60, 150) * (speedMul || 1);
    if (edge === 0) { x = VS.rand(0, VS.WIDTH); y = -50; vx = VS.rand(-40, 40); vy = sp; }
    else if (edge === 1) { x = VS.WIDTH + 50; y = VS.rand(0, VS.HEIGHT); vx = -sp; vy = VS.rand(-40, 40); }
    else if (edge === 2) { x = VS.rand(0, VS.WIDTH); y = VS.HEIGHT + 50; vx = VS.rand(-40, 40); vy = -sp; }
    else { x = -50; y = VS.rand(0, VS.HEIGHT); vx = sp; vy = VS.rand(-40, 40); }
    var r = VS.pick([16, 22, 30, 40]) * (sizeMul || 1);
    list.push(makeRock(x, y, vx, vy, r));
  }

  function spawnStream(count, speedMul) {
    /* A readable wall of rocks sweeping in from one side. */
    var fromLeft = Math.random() < 0.5;
    var baseY = VS.rand(80, VS.HEIGHT - 80);
    for (var i = 0; i < count; i++) {
      var r = VS.pick([16, 22, 30]);
      var x = fromLeft ? -50 - i * 70 : VS.WIDTH + 50 + i * 70;
      var y = baseY + VS.rand(-90, 90);
      list.push(makeRock(x, y, (fromLeft ? 1 : -1) * VS.rand(140, 220) * (speedMul || 1), VS.rand(-30, 30), r));
    }
  }

  function spawnSpiral(count, speedMul) {
    /* Rocks curling in from the corners toward the centre. */
    var cx = VS.WIDTH / 2, cy = VS.HEIGHT / 2;
    for (var i = 0; i < count; i++) {
      var a = (i / count) * VS.tau + VS.rand(-0.2, 0.2);
      var d = 620;
      var x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.62;
      var vx = -Math.cos(a) * 170 * (speedMul || 1) + VS.rand(-30, 30);
      var vy = -Math.sin(a) * 170 * (speedMul || 1) + VS.rand(-30, 30);
      list.push(makeRock(x, y, vx, vy, VS.pick([16, 22, 28]), 0));
    }
  }

  function spawnComet() {
    /* Fast red comet: a bright streak with a long tail, gone in a second. */
    var fromLeft = Math.random() < 0.5;
    var y = VS.rand(60, VS.HEIGHT - 60);
    comets.push({
      x: fromLeft ? -60 : VS.WIDTH + 60, y: y,
      vx: (fromLeft ? 1 : -1) * VS.rand(520, 720),
      vy: VS.rand(-60, 60), r: 12,
      trail: [], life: 1.6, kind: 'comet'
    });
  }

  function update(dt, ship, onHit, onNearMiss) {
    for (var i = list.length - 1; i >= 0; i--) {
      var a = list[i];
      a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.rotSpeed * dt;
      if (a.x < -120 || a.x > VS.WIDTH + 120 || a.y < -120 || a.y > VS.HEIGHT + 120) { list.splice(i, 1); continue; }
      if (!ship || !ship.alive) continue;
      var d2 = VS.dist2(a.x, a.y, ship.x, ship.y);
      var hitR = a.r + ship.radius - 4;
      if (d2 < hitR * hitR) {
        onHit(a, 'ASTEROID IMPACT');
        list.splice(i, 1);
        continue;
      }
      /* Near miss: the rock slides past inside a close band, once per rock. */
      var nearR = a.r + ship.radius + VS.TUNING.nearMissRange;
      if (!a.nearMissed && d2 < nearR * nearR) {
        a.nearMissed = true;
        onNearMiss(a);
      }
    }
    for (var j = comets.length - 1; j >= 0; j--) {
      var c = comets[j];
      c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt;
      c.trail.unshift({ x: c.x, y: c.y });
      if (c.trail.length > 14) c.trail.pop();
      if (c.life <= 0 || c.x < -140 || c.x > VS.WIDTH + 140) { comets.splice(j, 1); continue; }
      if (ship && ship.alive) {
        var cd2 = VS.dist2(c.x, c.y, ship.x, ship.y);
        var chit = c.r + ship.radius - 2;
        if (cd2 < chit * chit) { onHit(c, 'COMET STRIKE'); comets.splice(j, 1); }
      }
    }
  }

  function drawRock(ctx, a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.fillStyle = VS.COLORS.rockDark;
    ctx.strokeStyle = VS.COLORS.rock;
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(139,147,167,0.5)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (var i = 0; i < a.verts.length; i++) {
      var v = a.verts[i];
      var px = Math.cos(v.a) * a.r * v.d, py = Math.sin(v.a) * a.r * v.d;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(220,228,245,0.25)';
    ctx.beginPath();
    ctx.arc(-a.r * 0.25, -a.r * 0.3, a.r * 0.22, 0, VS.tau);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(a.r * 0.3, a.r * 0.25, a.r * 0.15, 0, VS.tau);
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    for (var i = 0; i < list.length; i++) drawRock(ctx, list[i]);
    for (var j = 0; j < comets.length; j++) {
      var c = comets[j];
      for (var k = c.trail.length - 1; k >= 0; k--) {
        var t = c.trail[k];
        ctx.globalAlpha = 0.5 * (1 - k / c.trail.length);
        ctx.fillStyle = VS.COLORS.comet;
        ctx.beginPath();
        ctx.arc(t.x, t.y, c.r * (1 - k / (c.trail.length + 4)), 0, VS.tau);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffd9d9';
      ctx.shadowColor = VS.COLORS.comet;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, VS.tau);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function clear() { list.length = 0; comets.length = 0; }
  function count() { return list.length + comets.length; }

  return {
    spawnEdge: spawnEdge, spawnStream: spawnStream, spawnSpiral: spawnSpiral,
    spawnComet: spawnComet, update: update, draw: draw, clear: clear, count: count
  };
})();
