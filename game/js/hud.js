/* VOID SALVAGE — HUD, title screen, pause and game-over screens.
   The HUD is drawn on the canvas so it is visible in every screenshot:
   score big at top-center, lives as ship icons top-left, wave top-right,
   combo meter under the score, dash cooldown near the bottom. */
VS.hud = (function () {

  function drawBar(ctx, x, y, w, h, frac, color, bg) {
    ctx.fillStyle = bg || 'rgba(255,255,255,0.12)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * VS.clamp(frac, 0, 1), h);
  }

  function drawHUD(ctx, g) {
    /* Score, big, top-center. */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 42px monospace';
    ctx.fillStyle = VS.COLORS.text;
    ctx.shadowColor = VS.COLORS.coreGlow;
    ctx.shadowBlur = 12;
    ctx.fillText(String(g.score), VS.WIDTH / 2, 52);
    ctx.shadowBlur = 0;

    /* Combo meter under the score. */
    if (g.combo > 1) {
      ctx.font = 'bold 18px monospace';
      ctx.fillStyle = VS.COLORS.core;
      ctx.fillText('COMBO x' + (1 + g.combo * 0.1).toFixed(1) + '  (' + g.combo + ')', VS.WIDTH / 2, 80);
      drawBar(ctx, VS.WIDTH / 2 - 70, 90, 140, 6, g.comboTimer / VS.TUNING.comboWindow, VS.COLORS.core);
    }

    /* Lives as small ship icons, top-left. */
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = VS.COLORS.dim;
    ctx.fillText('LIVES', 24, 30);
    for (var i = 0; i < g.lives; i++) {
      VS.ship.drawIcon(ctx, 52 + i * 30, 52, 1.15);
    }

    /* Wave number, top-right. */
    ctx.textAlign = 'right';
    ctx.font = 'bold 26px monospace';
    ctx.fillStyle = VS.COLORS.text;
    ctx.fillText('WAVE ' + g.wave, VS.WIDTH - 24, 44);
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = VS.COLORS.dim;
    var prog = VS.waves.getWaveProgress();
    ctx.fillText('NEXT WAVE ' + Math.round(prog * 100) + '%', VS.WIDTH - 24, 66);
    drawBar(ctx, VS.WIDTH - 164, 74, 140, 5, prog, VS.COLORS.shipGlow);

    /* Power-up timers, top-right under the wave bar. */
    var py = 96;
    ctx.font = 'bold 14px monospace';
    if (g.ship.shield) { ctx.fillStyle = VS.COLORS.shield; ctx.fillText('SHIELD READY', VS.WIDTH - 24, py); py += 20; }
    if (g.ship.magnet > 0) { ctx.fillStyle = VS.COLORS.magnet; ctx.fillText('MAGNET ' + Math.ceil(g.ship.magnet) + 's', VS.WIDTH - 24, py); py += 20; }
    if (g.ship.overdrive > 0) { ctx.fillStyle = VS.COLORS.overdrive; ctx.fillText('OVERDRIVE x2 ' + Math.ceil(g.ship.overdrive) + 's', VS.WIDTH - 24, py); py += 20; }

    /* Cores collected, under the lives. */
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = VS.COLORS.dim;
    ctx.fillText('CORES ' + g.coresCollected, 24, 92);

    /* Dash cooldown, near the bottom center. */
    var cd = 1 - (g.ship.dashCooldown / VS.TUNING.dashCooldown);
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = cd >= 1 ? VS.COLORS.shipGlow : VS.COLORS.dim;
    ctx.fillText(cd >= 1 ? 'DASH READY [SPACE]' : 'DASH RECHARGING', VS.WIDTH / 2, VS.HEIGHT - 44);
    drawBar(ctx, VS.WIDTH / 2 - 60, VS.HEIGHT - 36, 120, 6, cd, VS.COLORS.shipGlow);

    /* Mute state, bottom-left. */
    ctx.textAlign = 'left';
    ctx.fillStyle = VS.COLORS.dim;
    ctx.fillText(VS.audio.isMuted() ? 'SOUND OFF [M]' : 'SOUND ON [M]', 24, VS.HEIGHT - 24);
  }

  function drawTitle(ctx, g) {
    ctx.textAlign = 'center';
    ctx.fillStyle = VS.COLORS.text;
    ctx.shadowColor = VS.COLORS.shipGlow;
    ctx.shadowBlur = 26;
    ctx.font = 'bold 84px monospace';
    ctx.fillText('VOID SALVAGE', VS.WIDTH / 2, 240);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 24px monospace';
    ctx.fillStyle = VS.COLORS.core;
    ctx.fillText('SALVAGE THE CORES. DODGE THE ROCKS. DON\'T GET HIT.', VS.WIDTH / 2, 292);

    ctx.font = '20px monospace';
    ctx.fillStyle = VS.COLORS.text;
    ctx.fillText('WASD / ARROWS — fly      SPACE — dash (invulnerable, collects cores)', VS.WIDTH / 2, 380);
    ctx.fillText('P — pause      M — mute      R — restart', VS.WIDTH / 2, 414);
    ctx.fillStyle = VS.COLORS.dim;
    ctx.font = '18px monospace';
    ctx.fillText('Near misses pay bonus points. Combos multiply every core.', VS.WIDTH / 2, 452);
    ctx.fillText('Every 5th wave is a comet storm. 3 lives. Good luck, salvager.', VS.WIDTH / 2, 480);

    var pulse = 0.6 + Math.sin(g.titleTime * 4) * 0.4;
    ctx.globalAlpha = pulse;
    ctx.font = 'bold 30px monospace';
    ctx.fillStyle = VS.COLORS.ship;
    ctx.fillText('CLICK OR PRESS ENTER TO LAUNCH', VS.WIDTH / 2, 580);
    ctx.globalAlpha = 1;

    if (g.best > 0) {
      ctx.font = 'bold 22px monospace';
      ctx.fillStyle = VS.COLORS.core;
      ctx.fillText('BEST SCORE  ' + g.best, VS.WIDTH / 2, 640);
    }
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(3, 6, 18, 0.72)';
    ctx.fillRect(0, 0, VS.WIDTH, VS.HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = VS.COLORS.text;
    ctx.font = 'bold 56px monospace';
    ctx.fillText('PAUSED', VS.WIDTH / 2, VS.HEIGHT / 2 - 10);
    ctx.font = '20px monospace';
    ctx.fillStyle = VS.COLORS.dim;
    ctx.fillText('Press P to keep flying', VS.WIDTH / 2, VS.HEIGHT / 2 + 34);
  }

  function drawGameOver(ctx, g) {
    ctx.fillStyle = 'rgba(3, 6, 18, 0.78)';
    ctx.fillRect(0, 0, VS.WIDTH, VS.HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = VS.COLORS.danger;
    ctx.shadowColor = VS.COLORS.danger;
    ctx.shadowBlur = 24;
    ctx.font = 'bold 72px monospace';
    ctx.fillText('GAME OVER', VS.WIDTH / 2, 220);
    ctx.shadowBlur = 0;
    ctx.fillStyle = VS.COLORS.dim;
    ctx.font = '20px monospace';
    ctx.fillText(g.deathReason, VS.WIDTH / 2, 262);

    ctx.fillStyle = VS.COLORS.text;
    ctx.font = 'bold 30px monospace';
    ctx.fillText('FINAL SCORE', VS.WIDTH / 2, 350);
    ctx.font = 'bold 64px monospace';
    ctx.fillStyle = VS.COLORS.core;
    ctx.shadowColor = VS.COLORS.coreGlow;
    ctx.shadowBlur = 16;
    ctx.fillText(String(g.score), VS.WIDTH / 2, 424);
    ctx.shadowBlur = 0;

    ctx.font = '22px monospace';
    ctx.fillStyle = VS.COLORS.text;
    ctx.fillText('WAVE REACHED  ' + g.wave + '      CORES SALVAGED  ' + g.coresCollected, VS.WIDTH / 2, 492);
    ctx.fillText('BEST SCORE  ' + g.best, VS.WIDTH / 2, 530);
    if (g.score >= g.best && g.score > 0) {
      ctx.fillStyle = VS.COLORS.core;
      ctx.font = 'bold 24px monospace';
      ctx.fillText('NEW BEST SCORE!', VS.WIDTH / 2, 576);
    }

    var pulse = 0.6 + Math.sin(g.titleTime * 4) * 0.4;
    ctx.globalAlpha = pulse;
    ctx.font = 'bold 26px monospace';
    ctx.fillStyle = VS.COLORS.ship;
    ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', VS.WIDTH / 2, 650);
    ctx.globalAlpha = 1;
  }

  return { drawHUD: drawHUD, drawTitle: drawTitle, drawPaused: drawPaused, drawGameOver: drawGameOver };
})();
