/* VOID SALVAGE — the salvage skiff: movement, dash, shield, lives. */
VS.ship = (function () {
  var T = VS.TUNING;

  function create() {
    return {
      x: VS.WIDTH / 2, y: VS.HEIGHT * 0.62,
      vx: 0, vy: 0, angle: -Math.PI / 2,
      radius: T.shipRadius,
      dashTime: 0, dashCooldown: 0, dashDirX: 0, dashDirY: -1,
      invuln: 0, shield: false, magnet: 0, overdrive: 0,
      alive: true, thrusting: false
    };
  }

  function tryDash(ship) {
    if (ship.dashCooldown > 0 || ship.dashTime > 0) return false;
    var ax = VS.input.axis();
    var dx = ax.x, dy = ax.y;
    if (!dx && !dy) { dx = Math.cos(ship.angle); dy = Math.sin(ship.angle); }
    var len = Math.hypot(dx, dy) || 1;
    ship.dashDirX = dx / len; ship.dashDirY = dy / len;
    ship.dashTime = T.dashTime;
    ship.dashCooldown = T.dashCooldown;
    ship.invuln = Math.max(ship.invuln, T.dashInvuln);
    ship.vx = ship.dashDirX * T.dashSpeed;
    ship.vy = ship.dashDirY * T.dashSpeed;
    VS.audio.dash();
    VS.particles.burst(ship.x, ship.y, VS.COLORS.shipGlow, 14, 300, 0.4);
    return true;
  }

  function update(ship, dt) {
    ship.dashCooldown = Math.max(0, ship.dashCooldown - dt);
    ship.invuln = Math.max(0, ship.invuln - dt);
    ship.magnet = Math.max(0, ship.magnet - dt);
    ship.overdrive = Math.max(0, ship.overdrive - dt);

    if (ship.dashTime > 0) {
      ship.dashTime -= dt;
      ship.vx = ship.dashDirX * T.dashSpeed;
      ship.vy = ship.dashDirY * T.dashSpeed;
      VS.particles.trail(ship.x, ship.y, VS.COLORS.shipGlow);
    } else {
      var ax = VS.input.axis();
      ship.thrusting = !!(ax.x || ax.y);
      ship.vx += ax.x * T.shipAccel * dt;
      ship.vy += ax.y * T.shipAccel * dt;
      var sp = Math.hypot(ship.vx, ship.vy);
      var max = T.shipMaxSpeed;
      if (sp > max) { ship.vx *= max / sp; ship.vy *= max / sp; }
      ship.vx *= Math.pow(T.shipDrag, dt * 60);
      ship.vy *= Math.pow(T.shipDrag, dt * 60);
      if (ship.thrusting) {
        ship.angle = Math.atan2(ship.vy, ship.vx);
        VS.particles.trail(ship.x - Math.cos(ship.angle) * 18, ship.y - Math.sin(ship.angle) * 18, '#ffb703');
      }
    }
    ship.x = VS.clamp(ship.x + ship.vx * dt, 24, VS.WIDTH - 24);
    ship.y = VS.clamp(ship.y + ship.vy * dt, 24, VS.HEIGHT - 24);
  }

  /* The skiff is a sharp neon dart with a glowing cockpit and twin fins. */
  function draw(ctx, ship) {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle + Math.PI / 2);
    var blink = ship.invuln > 0 && Math.floor(ship.invuln * 14) % 2 === 0;
    ctx.globalAlpha = blink ? 0.35 : 1;
    ctx.shadowColor = VS.COLORS.shipGlow;
    ctx.shadowBlur = 16;
    ctx.fillStyle = VS.COLORS.ship;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(13, 12);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 11);
    ctx.lineTo(-6, 7);
    ctx.lineTo(-13, 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#062a33';
    ctx.beginPath();
    ctx.arc(0, -6, 4.5, 0, VS.tau);
    ctx.fill();
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.arc(0, -7, 2, 0, VS.tau);
    ctx.fill();
    if (ship.shield) {
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = VS.COLORS.shield;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, VS.tau);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* Small ship icon used by the HUD for the lives count. */
  function drawIcon(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = VS.COLORS.ship;
    ctx.shadowColor = VS.COLORS.shipGlow;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(7, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  return { create: create, tryDash: tryDash, update: update, draw: draw, drawIcon: drawIcon };
})();
