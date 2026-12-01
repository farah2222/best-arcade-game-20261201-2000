/* VOID SALVAGE — shared constants and the one global namespace. */
var VS = VS || {};

VS.WIDTH = 1280;
VS.HEIGHT = 800;

/* Palette: deep-space navy, hot cyan cores, warm amber danger. */
VS.COLORS = {
  bgTop: '#050816',
  bgBottom: '#0a1030',
  grid: 'rgba(80, 140, 255, 0.07)',
  ship: '#7df9ff',
  shipGlow: '#22d3ee',
  core: '#ffd166',
  coreGlow: '#ffb703',
  rock: '#8b93a7',
  rockDark: '#565d73',
  comet: '#ff6b6b',
  shield: '#4ade80',
  magnet: '#c084fc',
  overdrive: '#fb923c',
  text: '#e8f4ff',
  dim: '#8fa8c8',
  danger: '#ff5470'
};

/* Tuning knobs, one place, so balancing is a one-line change. */
VS.TUNING = {
  shipAccel: 2600,
  shipMaxSpeed: 420,
  shipRadius: 16,
  shipDrag: 0.86,
  dashSpeed: 950,
  dashTime: 0.16,
  dashCooldown: 2.0,
  dashInvuln: 0.45,
  hitInvuln: 2.0,
  coreBase: 100,
  nearMissBonus: 25,
  nearMissRange: 30,
  comboWindow: 4.0,
  comboMax: 20,
  waveSeconds: 26,
  waveCoreQuota: 12,
  stormEvery: 5,
  powerupEvery: 22,
  startLives: 3
};

/* Game states. */
VS.STATE = { TITLE: 'title', PLAYING: 'playing', GAMEOVER: 'gameover' };

/* Small helpers shared by every module. */
VS.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
VS.rand = function (lo, hi) { return lo + Math.random() * (hi - lo); };
VS.randInt = function (lo, hi) { return Math.floor(VS.rand(lo, hi + 1)); };
VS.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
VS.dist2 = function (ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
VS.tau = Math.PI * 2;
