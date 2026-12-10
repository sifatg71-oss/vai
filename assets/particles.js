/* QURA XITERS GLORY — premium animated particle background.
   Lightweight canvas layer behind the UI. Respects reduced-motion and
   pauses while the tab is hidden so it never costs CPU in the background. */
(function () {
  if (window.__qxParticles) return;
  window.__qxParticles = true;

  var reduce = false;
  try {
    reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  var canvas = document.createElement("canvas");
  canvas.id = "qx-particles";
  canvas.setAttribute("aria-hidden", "true");
  var s = canvas.style;
  s.position = "fixed";
  s.top = "0"; s.left = "0";
  s.width = "100%"; s.height = "100%";
  s.zIndex = "-1";
  s.pointerEvents = "none";
  (document.body || document.documentElement).appendChild(canvas);

  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
  var parts = [], raf = null;
  var COLORS = [[255, 45, 63], [255, 88, 88], [255, 196, 92], [255, 120, 60], [255, 70, 100]];

  function spawn() {
    var c = COLORS[(Math.random() * COLORS.length) | 0];
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.30,
      vy: -(0.10 + Math.random() * 0.38),
      r: 1.1 + Math.random() * 2.6,
      a: 0.18 + Math.random() * 0.55,
      tw: Math.random() * Math.PI * 2,
      c: c
    };
  }

  function resize() {
    W = window.innerWidth || document.documentElement.clientWidth || 360;
    H = window.innerHeight || document.documentElement.clientHeight || 640;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var target = Math.max(26, Math.min(96, Math.round((W * H) / 12000)));
    while (parts.length > target) parts.pop();
    while (parts.length < target) parts.push(spawn());
    if (reduce) drawOnce();
  }

  function drawDots() {
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var a = p.a * (0.72 + 0.28 * Math.sin(p.tw));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      ctx.fillStyle = "rgba(" + p.c[0] + "," + p.c[1] + "," + p.c[2] + "," + a.toFixed(3) + ")";
      ctx.shadowBlur = 14;
      ctx.shadowColor = "rgba(" + p.c[0] + "," + p.c[1] + "," + p.c[2] + "," + (a * 0.85).toFixed(3) + ")";
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  function drawLinks() {
    for (var i = 0; i < parts.length; i++) {
      for (var j = i + 1; j < parts.length; j++) {
        var dx = parts[i].x - parts[j].x;
        var dy = parts[i].y - parts[j].y;
        var d2 = dx * dx + dy * dy;
        if (d2 < 13000) {
          var al = (1 - d2 / 13000) * 0.18;
          ctx.strokeStyle = "rgba(255,60,72," + al.toFixed(3) + ")";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(parts[i].x, parts[i].y);
          ctx.lineTo(parts[j].x, parts[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function drawOnce() {
    ctx.clearRect(0, 0, W, H);
    drawDots();
    drawLinks();
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.tw += 0.02;
      if (p.y < -14) { p.y = H + 14; p.x = Math.random() * W; }
      if (p.x < -14) p.x = W + 14;
      else if (p.x > W + 14) p.x = -14;
    }
    drawDots();
    drawLinks();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduce) { drawOnce(); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });
  start();
})();
