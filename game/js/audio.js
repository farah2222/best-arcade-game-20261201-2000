/* VOID SALVAGE — synthesized sound. Every effect is built from WebAudio
   oscillators and noise buffers in code; there are no audio files. */
VS.audio = (function () {
  var ctx = null;
  var master = null;
  var muted = false;
  var bassTimer = null;
  var bassNotes = [55, 55, 65.41, 49]; /* A1 A1 C2 G1 — a slow, quiet pulse */
  var bassStep = 0;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch (e) { return false; }
    return true;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure() || muted) return;
    var t0 = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (!ensure() || muted) return;
    var t0 = ctx.currentTime;
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lowpass || 1200;
    var g = ctx.createGain();
    g.gain.value = vol || 0.3;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0);
  }

  /* Pickup blip rises in pitch with the combo, so a hot streak sounds hot. */
  function pickup(combo) {
    var base = 520 + Math.min(combo, VS.TUNING.comboMax) * 28;
    tone(base, 0.12, 'sine', 0.22, base * 1.6);
    tone(base * 2, 0.08, 'triangle', 0.08, base * 2.4);
  }
  function nearMiss() { tone(880, 0.1, 'square', 0.08, 1320); }
  function hit() { noise(0.35, 0.5, 500); tone(90, 0.4, 'sawtooth', 0.3, 40); }
  function dash() { noise(0.18, 0.22, 3200); tone(300, 0.16, 'sine', 0.1, 900); }
  function powerup() { tone(660, 0.1, 'triangle', 0.2, 660); tone(990, 0.16, 'triangle', 0.2, 990, 0.09); }
  function wave() { tone(523, 0.12, 'triangle', 0.18); tone(659, 0.12, 'triangle', 0.18, 0, 0.11); tone(784, 0.2, 'triangle', 0.2, 0, 0.22); }
  function gameOver() {
    tone(392, 0.25, 'triangle', 0.22);
    tone(311, 0.25, 'triangle', 0.22, 0, 0.24);
    tone(233, 0.5, 'triangle', 0.22, 0, 0.48);
  }
  function start() { tone(440, 0.1, 'triangle', 0.18, 880); }

  /* Quiet bass loop: one soft note every 0.55 s while playing. */
  function startBass() {
    if (!ensure() || bassTimer) return;
    bassTimer = window.setInterval(function () {
      if (muted) return;
      var n = bassNotes[bassStep % bassNotes.length];
      bassStep++;
      tone(n, 0.5, 'sine', 0.07);
      tone(n * 2, 0.3, 'triangle', 0.03);
    }, 550);
  }
  function stopBass() { if (bassTimer) { window.clearInterval(bassTimer); bassTimer = null; } }

  function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
  function isMuted() { return muted; }

  return {
    ensure: ensure, pickup: pickup, nearMiss: nearMiss, hit: hit, dash: dash,
    powerup: powerup, wave: wave, gameOver: gameOver, start: start,
    startBass: startBass, stopBass: stopBass, toggleMute: toggleMute, isMuted: isMuted
  };
})();
