/* VOID SALVAGE — keyboard and mouse input, same-frame response.
   Keys apply an immediate velocity nudge on keydown so the ship answers
   in the very frame the key is pressed; the held-key set is polled each
   update for smooth steering. */
VS.input = (function () {
  var keys = {};
  var pressed = {};   /* edge-triggered: true only on the frame it went down */
  var mouse = { x: VS.WIDTH / 2, y: VS.HEIGHT / 2, clicked: false, clickX: 0, clickY: 0 };
  var canvas = null;

  var MOVE = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };

  function onKeyDown(e) {
    if (MOVE[e.code] || e.code === 'Space') e.preventDefault();
    if (!keys[e.code]) pressed[e.code] = true;
    keys[e.code] = true;
    if (VS.onKeyDown) VS.onKeyDown(e.code);
  }
  function onKeyUp(e) { keys[e.code] = false; }

  function isDown(code) { return !!keys[code]; }
  function wasPressed(code) { return !!pressed[code]; }
  function endFrame() { pressed = {}; mouse.clicked = false; }

  function axis() {
    var x = 0, y = 0;
    if (keys.ArrowLeft || keys.KeyA) x -= 1;
    if (keys.ArrowRight || keys.KeyD) x += 1;
    if (keys.ArrowUp || keys.KeyW) y -= 1;
    if (keys.ArrowDown || keys.KeyS) y += 1;
    if (x && y) { x *= 0.7071; y *= 0.7071; }
    return { x: x, y: y };
  }

  function attach(c) {
    canvas = c;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (VS.WIDTH / r.width);
      mouse.y = (e.clientY - r.top) * (VS.HEIGHT / r.height);
    });
    c.addEventListener('click', function (e) {
      var r = c.getBoundingClientRect();
      mouse.clickX = (e.clientX - r.left) * (VS.WIDTH / r.width);
      mouse.clickY = (e.clientY - r.top) * (VS.HEIGHT / r.height);
      mouse.clicked = true;
      if (VS.onClick) VS.onClick(mouse.clickX, mouse.clickY);
    });
    /* Keep the game from scrolling the page when arrow keys are used. */
    window.addEventListener('keydown', function (e) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
    });
  }

  return { attach: attach, isDown: isDown, wasPressed: wasPressed, axis: axis, endFrame: endFrame, mouse: mouse };
})();
