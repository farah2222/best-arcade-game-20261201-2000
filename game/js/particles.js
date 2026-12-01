/* VOID SALVAGE — particles, floating score popups, screen shake, hit-stop. */
VS.particles = (function () {
  var parts = [];
  var popups = [];
  var shake = 0;
  var hitStop = 0;

  function burst(x, y, color, n, speed, life) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * VS.tau;
      var s = VS.rand(40, speed || 260);
      parts.push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: VS.rand(0.3, life || 0.7), maxLife: life || 0.7,
        size: VS.rand(2, 5), color: color
      });
    }
  }

  function trail(x, y, color) {
    parts.push({ x: x + VS.rand(-3, 3), y: y + VS.rand(-3, 3), vx: VS.rand(-20, 20), vy: VS.rand(20, 70), life: 0.35, maxLife: 0.35, size: VS.rand(1.5, 3), color: color });
  }

  function popup(x, y, text, color, big) {
    popups.push({ x: x, y: y, text: text, color: color || '#ffffff', life: 1.0, big: !!big });
  }

  function addShake(amount) { shake = Math.max(shake, amount); }
  function addHitStop(seconds) { hitStop = Math.max(hitStop, seconds); }
  function getHitStop() { return hitStop; }
  function consumeHitStop(dt) { hitStop = Math.max(0, hitStop - dt); }

  function update(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.98; p.vy *= 0.98;
    }
    for (var j = popups.length - 1; j >= 0; j--) {
      var q = popups[j];
      q.life -= dt * 0.9;
      q.y -= 42 * dt;
      if (q.life <= 0) popups.splice(j, 1);
    }
    shake = Math.max(0, shake - dt * 26);
  }

  function draw(ctx) {
    if (shake > 0.2) {
      ctx.save();
      ctx.translate(VS.rand(-shake, shake), VS.rand(-shake, shake));
    }
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (var j = 0; j < popups.length; j++) {
      var q = popups[j];
      ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 1.6));
      ctx.font = (q.big ? 'bold 26px' : 'bold 18px') + ' monospace';
      ctx.fillStyle = q.color;
      ctx.fillText(q.text, q.x, q.y);
    }
    ctx.globalAlpha = 1;
    if (shake > 0.2) ctx.restore();
  }

  function clear() { parts.length = 0; popups.length = 0; shake = 0; hitStop = 0; }

  return {
    burst: burst, trail: trail, popup: popup, update: update, draw: draw,
    addShake: addShake, addHitStop: addHitStop, getHitStop: getHitStop,
    consumeHitStop: consumeHitStop, clear: clear
  };
})();
