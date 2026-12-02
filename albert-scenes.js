// Services: one small Albert scene per tab (Logan 2026-12-02 06:47Z: "create small animations using albert to expound and
// minimalistically convey the target points of each clickable sub sub header"). Albert himself is drawn by mee/albert.js,
// the copy published from Jarvis (do not edit that file here); this file only stages him and the few props around him.
//   guidance  Albert writes at his board and points at a private workflow (a lock on the first step) that runs faster each pass
//   systems   Albert presents: documents go into a pipeline and come out sorted, and a line plugs it into a tool you run
//   verify    Albert gives the thumbs up: a result line held inside its band (drift flagged), changes ticked, a trail kept
// Each scene is a quiet loop of a few seconds, drawn only while its tab is showing. Reduced motion: one still frame.
(function () {
  var A = window.MeeAlbert;
  var canvases = Array.prototype.slice.call(document.querySelectorAll('canvas.albert-scene'));
  if (!A || !canvases.length) return;
  var P = A.palette.paper, B = A.palette.blue, K = A.palette.ink;
  var W = 480, H = 240;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rgba(c, a) { return 'rgba(' + c + ',' + a + ')'; }
  function sk(ctx, c, a, w) { ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function fl(ctx, c, a) { ctx.fillStyle = rgba(c, a); ctx.fill(); }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function dot(ctx, x, y, r, c, a) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); fl(ctx, c, a); }
  function tick(ctx, x, y, s, a) { ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * .3, y + s * .7); ctx.lineTo(x + s, y - s * .8); sk(ctx, B, a, 2.4); }
  function round(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }

  // Guidance: a private workflow of four steps. A pulse runs it three times, each pass quicker than the last (learned
  // behaviour), and the last step sparks when it is supercharged. Loop 5 s.
  function guidance(ctx, t) {
    var xs = [262, 322, 382, 442], y = 132, L = 5, u = t % L;
    ctx.beginPath(); ctx.moveTo(xs[0], y); ctx.lineTo(xs[3], y); sk(ctx, P, .35, 2);
    // the lock over the first step: private, yours
    ctx.beginPath(); ctx.arc(xs[0], y - 34, 6, Math.PI, 0); sk(ctx, P, .9, 2); round(ctx, xs[0] - 9, y - 34, 18, 13, 3); fl(ctx, K, 1); sk(ctx, P, .9, 2);
    dot(ctx, xs[0], y - 28, 1.8, B, 1);
    var passes = [[.2, 1.9], [2.1, 3.3], [3.4, 4.1]], pos = -1, lit = 0;
    passes.forEach(function (p, i) { if (u >= p[0] && u < p[1]) { pos = ease((u - p[0]) / (p[1] - p[0])); lit = i; } });
    xs.forEach(function (x, i) {
      var on = pos >= 0 && pos * 3 >= i - .05 ? 1 : 0;
      ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); fl(ctx, K, 1); sk(ctx, on ? B : P, on ? 1 : .7, 2.2);
      if (on) dot(ctx, x, y, 3.5, B, .9);
    });
    if (pos >= 0) { var px = xs[0] + (xs[3] - xs[0]) * pos; dot(ctx, px, y, 4.5, P, 1);
      for (var k = 1; k <= 3 + lit * 2; k++) dot(ctx, px - k * (6 + lit * 3), y, 3.2 - k * .35, B, .5 - k * .06); }
    // supercharged: the last step sparks after the quickest pass
    var s = clamp((u - 4.1) / .6); if (s > 0 && s < 1) { for (var r = 0; r < 8; r++) { var g = r * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(xs[3] + Math.cos(g) * (12 + 6 * s), y + Math.sin(g) * (12 + 6 * s)); ctx.lineTo(xs[3] + Math.cos(g) * (16 + 14 * s), y + Math.sin(g) * (16 + 14 * s)); sk(ctx, B, 1 - s, 2.2); } }
    return { left: 'write', right: 'point' };
  }

  // Custom systems: three documents drop into a pipeline and come out as one ordered line with a tick; then a lead plugs
  // the pipeline into a tool you already run. Loop 5.5 s.
  function systems(ctx, t) {
    var L = 5.5, u = t % L, px = 300, py = 96, pw = 100, ph = 30;
    round(ctx, px, py, pw, ph, 15); fl(ctx, K, 1); sk(ctx, P, .85, 2.2);
    for (var g = 0; g < 3; g++) { ctx.beginPath(); ctx.moveTo(px + 30 + g * 20, py + 8); ctx.lineTo(px + 30 + g * 20, py + ph - 8); sk(ctx, B, .25 + .5 * ((Math.floor(t * 4) + g) % 3 === 0), 1.6); }
    for (var d = 0; d < 3; d++) {   // documents, one after another, slide in from the left
      var k = ease((u - .2 - d * .6) / .8), x = 232 + (px + 12 - 232) * k, y = py + 2 - 26 + 26 * k + d * 2, a = 1 - clamp((k - .8) / .2);
      if (a <= 0) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(-.18 + .18 * k); round(ctx, -10, -13, 20, 26, 2); fl(ctx, K, a); sk(ctx, P, a * .9, 1.8);
      for (var l = 0; l < 3; l++) { ctx.beginPath(); ctx.moveTo(-5, -6 + l * 6); ctx.lineTo(l === 2 ? 1 : 5, -6 + l * 6); sk(ctx, P, a * .6, 1.4); } ctx.restore();
    }
    var o = ease((u - 2.3) / .7);   // the ordered output: three neat bars and a tick
    if (o > 0) { for (var b = 0; b < 3; b++) { ctx.beginPath(); ctx.moveTo(px + pw + 12, py + 7 + b * 8); ctx.lineTo(px + pw + 12 + 34 * ease(o * 1.4 - b * .2), py + 7 + b * 8); sk(ctx, b === 2 ? B : P, .9, 2.2); }
      if (o >= 1) tick(ctx, px + pw + 58, py + 15, 6, clamp((u - 3) / .3)); }
    // the tool you already run, and the lead that plugs into it
    var tx = 420, ty = 178;
    var c = ease((u - 3.3) / 1); if (c > 0) { var sx = px + pw / 2, sy = py + ph, ex = tx - 16, ey = ty;
      ctx.beginPath(); ctx.moveTo(sx, sy); var n = 24; for (var i = 1; i <= n * c; i++) { var q = i / n; ctx.lineTo(sx + (ex - sx) * q, sy + (ey - sy) * Math.sin(q * Math.PI / 2)); }
      sk(ctx, B, .9, 2.2); if (c >= 1) { var f = clamp((u - 4.3) / .5); ctx.beginPath(); ctx.arc(ex, ey, 6 + 12 * f, 0, 6.283); sk(ctx, B, (1 - f) * .8, 1.8); } }
    round(ctx, tx - 16, ty - 12, 32, 24, 5); fl(ctx, K, 1); sk(ctx, P, .85, 2);   // drawn after the lead, so the lead meets its edge
    ctx.beginPath(); ctx.arc(tx - 5, ty, 2.5, 0, 6.283); ctx.moveTo(tx + 7.5, ty); ctx.arc(tx + 5, ty, 2.5, 0, 6.283); sk(ctx, P, .7, 1.6);
    return { left: 'down', right: 'present' };
  }

  // Verify: a result line drawn inside its band; once it drifts out it is ringed and pulled back. Under it, each change
  // gets its tick in turn, and a dotted trail stays behind them. Loop 6 s.
  function verify(ctx, t) {
    var L = 6, u = t % L, x0 = 250, x1 = 450, y0 = 64, y1 = 112;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); sk(ctx, P, .25, 1.4);
    var dr = ease((u - 1) / 2.6), n = 40, hit = null;
    ctx.beginPath();
    for (var i = 0; i <= n * dr; i++) { var q = i / n, x = x0 + (x1 - x0) * q, bump = Math.exp(-Math.pow((q - .55) / .06, 2)) * 34;
      var y = (y0 + y1) / 2 + Math.sin(q * 11) * 8 - bump; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); if (bump > 30) hit = [x, y]; }
    sk(ctx, P, .9, 2.2);
    if (hit) { var f = (u * 1.6) % 1; ctx.beginPath(); ctx.arc(hit[0], hit[1], 9 + 4 * f, 0, 6.283); sk(ctx, B, .9 - .5 * f, 2); }
    for (var c = 0; c < 5; c++) { var cx = 262 + c * 44, cy = 168, k = ease((u - .6 - c * .55) / .3);
      round(ctx, cx - 12, cy - 12, 24, 24, 4); fl(ctx, K, 1); sk(ctx, k >= 1 ? B : P, k >= 1 ? .95 : .55, 1.8);
      if (k > 0) tick(ctx, cx, cy, 6 * k, k);
      if (c < 4) for (var dd = 0; dd < 3; dd++) dot(ctx, cx + 18 + dd * 4, cy + 22, 1.3, P, .35 + .5 * (k >= 1)); }
    return { left: 'down', right: 'thumb' };
  }

  var SCENES = { guidance: guidance, systems: systems, verify: verify };
  var state = canvases.map(function (cv) {
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    return { cv: cv, ctx: cv.getContext('2d'), dpr: dpr, fn: SCENES[cv.getAttribute('data-scene')], start: null };
  });
  function paint(s, t) {
    var ctx = s.ctx; ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var pose = s.fn ? s.fn(ctx, t) : {};
    ctx.save(); ctx.translate(130, 226); ctx.scale(.78, .78);
    A.draw(ctx, t + 3, 1, { left: pose.left, right: pose.right, bubble: false, load: .15 });
    ctx.restore();
  }
  function visible(cv) { return cv.offsetParent !== null; }
  if (still) { state.forEach(function (s) { paint(s, 4.4); }); return; }
  function frame(now) {
    state.forEach(function (s) {
      if (!visible(s.cv)) { s.start = null; return; }
      if (s.start === null) s.start = now;
      paint(s, (now - s.start) / 1000);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
