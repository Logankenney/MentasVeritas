(function (root) {
  var C = { paper: '255,250,240', feather: '38,48,92', featherHi: '70,86,146', belly: '255,246,226', beak: '255,146,43', beakDark: '214,98,20',
            scarf: '58,168,102', scarfDark: '16,84,54', spark: '249,79,181', ink: '22,24,48', blush: '255,140,150',
            sky: '126,214,232' };
  var COATS = { tt: { name: 'Tiny Toy colours', fill: '58,168,102', trim: '255,246,214', check: '16,84,54' } };
  var POSES = { down: [12, 4], wave: [120, 24], point: [92, 0], thumb: [70, 0], slide: [100, 0], spin: [74, 0], dance: [70, 40], hop: [100, 20], dive: [150, 0], sing: [50, 12], eat: [48, 0], sleep: [6, 0] };
  function rgba(c, a) { return 'rgba(' + c + ',' + a + ')'; }
  function fl(ctx, c, a) { ctx.fillStyle = rgba(c, a); ctx.fill(); }
  function sk(ctx, c, a, w) { ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function oval(ctx, x, y, rx, ry, r) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), r || 0, 0, 6.2832); }
  function shape(ctx, k) {
    ctx.beginPath(); ctx.moveTo(0, -168);
    ctx.bezierCurveTo(30 * k, -168, 48 * k, -148, 48 * k, -124); ctx.bezierCurveTo(48 * k, -106, 39 * k, -100, 39 * k, -88);
    ctx.bezierCurveTo(39 * k, -76, 56 * k, -66, 56 * k, -42); ctx.bezierCurveTo(56 * k, -14, 34 * k, -3, 0, -3);
    ctx.bezierCurveTo(-34 * k, -3, -56 * k, -14, -56 * k, -42); ctx.bezierCurveTo(-56 * k, -66, -39 * k, -76, -39 * k, -88);
    ctx.bezierCurveTo(-39 * k, -100, -48 * k, -106, -48 * k, -124); ctx.bezierCurveTo(-48 * k, -148, -30 * k, -168, 0, -168); ctx.closePath(); }
  function fish(ctx, x, y, r, a, g) { ctx.save(); ctx.translate(x, y); ctx.rotate(g || 0);
    ctx.beginPath(); ctx.moveTo(-r * .6, 0); ctx.lineTo(-r * 1.15, -r * .4); ctx.lineTo(-r * 1.15, r * .4); ctx.closePath(); fl(ctx, C.sky, a);
    oval(ctx, 0, 0, r * .8, r * .4); fl(ctx, C.sky, a); oval(ctx, r * .45, -r * .08, r * .08, r * .08); fl(ctx, C.ink, a); ctx.restore(); }
  function flakes(ctx, a, t, load) { var n = Math.round(3 + 13 * load);
    for (var i = 0; i < n; i++) { var u = (t * (.25 + .5 * load) + i * .37) % 1, g = -2.6 + (i * 1.13) % 2.05, d = 46 + 50 * u;
      var x = Math.cos(g) * d * 1.15, y = -134 + Math.sin(g) * d * .95, r = 1.6 + 2.2 * load, k = a * Math.sin(u * 3.1416) * (.35 + .6 * load);
      ctx.beginPath(); for (var q = 0; q < 3; q++) { var h = q * 1.0472 + t; ctx.moveTo(x - Math.cos(h) * r, y - Math.sin(h) * r); ctx.lineTo(x + Math.cos(h) * r, y + Math.sin(h) * r); }
      sk(ctx, i % 3 ? C.paper : C.spark, k, 1.3); } }
  function flipper(ctx, s, deg, a, holds, t) { ctx.save(); ctx.translate(39 * s, -84); ctx.rotate(-s * deg * Math.PI / 180);
    ctx.beginPath(); ctx.moveTo(-9, -6); ctx.bezierCurveTo(14 * s, -8, 17 * s, 26, 5 * s, 48); ctx.bezierCurveTo(1 * s, 54, -6 * s, 50, -7 * s, 42); ctx.bezierCurveTo(-8 * s, 26, -11 * s, 14, -9, -6); ctx.closePath();
    fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2);
    if (holds === 'point') { var k = .5 + .5 * Math.sin(t * 5); [-.5, 0, .5].forEach(function (g) { ctx.beginPath(); ctx.moveTo(Math.sin(g) * 58, Math.cos(g) * 58); ctx.lineTo(Math.sin(g) * (66 + 7 * k), Math.cos(g) * (66 + 7 * k)); sk(ctx, C.spark, a, 3); }); }
    ctx.restore(); }
  function thumbsUp(ctx, s, p, a, t) { var lift = ease(p * 1.7), turn = ease((p - .45) / .55), beat = p >= 1 ? 1 + Math.sin(t * 6) * .03 : 1;
    var sx = 39 * s, sy = -84, hx = (49 + 8 * lift + 13 * Math.sin(lift * 3.1416)) * s, hy = -39 - 49 * lift, r = (4 + 10.5 * lift) * beat;
    var dx = hx - sx, dy = hy - sy, d = Math.sqrt(dx * dx + dy * dy) || 1;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.atan2(-dx, dy)); ctx.scale(s * (1 + .3 * lift), d / 46);
    ctx.beginPath(); ctx.moveTo(-9, -6); ctx.bezierCurveTo(14, -8, 17, 26, 5, 48); ctx.bezierCurveTo(1, 54, -6, 50, -7, 42); ctx.bezierCurveTo(-8, 26, -11, 14, -9, -6); ctx.closePath(); ctx.restore();
    fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2);
    if (turn > 0) { var w = r * .36, len = r * (.45 + .7 * turn); ctx.save(); ctx.translate(hx - 2 * s, hy - r * .45); ctx.rotate(s * ((1 - turn) * 1.7 + .08));
      ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w, -len); ctx.arc(0, -len, w, Math.PI, 0); ctx.lineTo(w, 0); ctx.closePath(); fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2); ctx.restore(); }
    if (lift > .12) { oval(ctx, hx, hy, r * 1.04, r * .9); fl(ctx, C.feather, a); sk(ctx, C.featherHi, a * clamp((lift - .25) / .3, 0, 1), 2); }
    ctx.beginPath(); ctx.moveTo(hx - r * .6, hy - r * .05); ctx.quadraticCurveTo(hx, hy + r * .32, hx + r * .6, hy - r * .05); sk(ctx, C.featherHi, a * turn, 1.6); }
  function feet(ctx, a, lift) { [-1, 1].forEach(function (s) { ctx.save(); ctx.translate(21 * s, -3 - Math.max(0, s * lift) * 9);
      ctx.beginPath(); ctx.moveTo(-15, 2); ctx.quadraticCurveTo(-13, -10, 0, -10); ctx.quadraticCurveTo(13, -10, 15, 2); ctx.quadraticCurveTo(10, 6, 5, 2); ctx.quadraticCurveTo(0, 6, -5, 2); ctx.quadraticCurveTo(-10, 6, -15, 2); ctx.closePath();
      fl(ctx, C.beak, a); sk(ctx, C.beakDark, a, 1.6); ctx.restore(); }); }
  function face(ctx, a, o) {
    ctx.beginPath(); ctx.moveTo(0, -141); ctx.bezierCurveTo(12, -156, 40, -150, 39, -124); ctx.bezierCurveTo(38, -104, 20, -97, 0, -97);
    ctx.bezierCurveTo(-20, -97, -38, -104, -39, -124); ctx.bezierCurveTo(-40, -150, -12, -156, 0, -141); ctx.closePath(); fl(ctx, C.belly, a);
    [-1, 1].forEach(function (s) { var x = 18 * s + o.look * 2.5, y = -126;
      if (o.shut) { ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x, y + (o.happy ? -8 : 6), x + 7, y); sk(ctx, C.ink, a, 3.2); }
      else { oval(ctx, x, y, 6.6, 8.6); fl(ctx, C.ink, a); oval(ctx, x + 2.2 + o.look, y - 3, 2.5, 2.8); fl(ctx, C.paper, a); oval(ctx, x - 2.2, y + 3.4, 1.2, 1.2); fl(ctx, C.paper, a * .8); }
      if (o.mood < -.3) { ctx.beginPath(); ctx.moveTo(x - 6 * s, y - 15); ctx.lineTo(x + 6 * s, y - 12); sk(ctx, C.feather, a, 2.6); }
      oval(ctx, 29 * s, -111, 6.5, 4.2); fl(ctx, C.blush, a * .6); });
    var open = o.open;
    if (open > .05) { ctx.beginPath(); ctx.moveTo(-9, -113); ctx.quadraticCurveTo(0, -108 + 15 * open, 9, -113); ctx.closePath(); fl(ctx, C.beakDark, a); }
    ctx.beginPath(); ctx.moveTo(-12, -115); ctx.quadraticCurveTo(0, -125, 12, -115); ctx.quadraticCurveTo(5, -107 - 2 * open, 0, -106 - 2 * open); ctx.quadraticCurveTo(-5, -107 - 2 * open, -12, -115); ctx.closePath();
    fl(ctx, C.beak, a); sk(ctx, C.beakDark, a, 1.5); }
  function scarf(ctx, a, coat, sway, x0, x1, tail) {
    var dark = coat.check || C.ink, da = a * (coat.check ? .6 : .34), thin = coat.trim || C.paper, ta = a * .78, m = (x0 + x1) / 2, x;
    if (tail != null) { ctx.save(); ctx.translate(tail, -82); ctx.rotate(.16 + sway * .12);
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(10, 38); ctx.lineTo(-10, 38); ctx.closePath(); fl(ctx, coat.fill, a); ctx.save(); ctx.clip();
      ctx.beginPath(); ctx.rect(-3, -2, 6, 42); fl(ctx, dark, da);
      ctx.beginPath(); ctx.rect(-12, 6, 24, 6); ctx.rect(-12, 23, 24, 6); fl(ctx, dark, da);
      ctx.beginPath(); ctx.rect(-7.4, -2, 1.2, 42); ctx.rect(6.2, -2, 1.2, 42); ctx.rect(-12, 16.6, 24, 1.2); ctx.rect(-12, 33.4, 24, 1.2); fl(ctx, thin, ta); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(10, 38); ctx.lineTo(-10, 38); ctx.closePath(); sk(ctx, dark, a * .75, 1.3);
      ctx.beginPath(); [-7, 0, 7].forEach(function (f) { ctx.moveTo(f, 39); ctx.lineTo(f, 45); }); sk(ctx, coat.fill, a, 3); ctx.restore(); }
    function band() { ctx.beginPath(); ctx.moveTo(x0, -97); ctx.quadraticCurveTo(m, -80, x1, -97); ctx.lineTo(x1 + 1, -82); ctx.quadraticCurveTo(m, -62, x0 - 1, -82); ctx.closePath(); }
    band(); fl(ctx, coat.fill, a); ctx.save(); ctx.clip();
    ctx.beginPath(); for (x = x0 + 5; x < x1; x += 15) ctx.rect(x, -100, 6, 42); fl(ctx, dark, da);
    ctx.beginPath(); ctx.moveTo(x0 - 3, -89.5); ctx.quadraticCurveTo(m, -71, x1 + 3, -89.5); sk(ctx, dark, da, 6);
    ctx.beginPath(); for (x = x0 + 14.4; x < x1; x += 15) ctx.rect(x, -100, 1.2, 42); fl(ctx, thin, ta);
    ctx.beginPath(); ctx.moveTo(x0 - 3, -84); ctx.quadraticCurveTo(m, -65.5, x1 + 3, -84); ctx.moveTo(x0 - 3, -95); ctx.quadraticCurveTo(m, -76.5, x1 + 3, -95); sk(ctx, thin, ta, 1.2);
    ctx.restore(); band(); sk(ctx, dark, a * .75, 1.5); }
  function heels(ctx, a) { [-1, 1].forEach(function (s) { oval(ctx, 21 * s, -2, 12, 6); fl(ctx, C.beak, a); sk(ctx, C.beakDark, a, 1.6); }); }
  function backMarks(ctx, a) {
    ctx.beginPath(); ctx.moveTo(-12, -15); ctx.quadraticCurveTo(0, -19, 12, -15); ctx.lineTo(0, 4); ctx.closePath(); fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2);
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(15 * s, -64); ctx.quadraticCurveTo(24 * s, -45, 14 * s, -27); sk(ctx, C.featherHi, a * .6, 2); });
    ctx.beginPath(); ctx.moveTo(-15, -151); ctx.quadraticCurveTo(0, -158, 15, -151); sk(ctx, C.featherHi, a * .6, 2); }
  function sideFoot(ctx, x, a, far) { ctx.beginPath(); ctx.moveTo(x - 9, 2); ctx.quadraticCurveTo(x - 8, -9, x + 2, -9); ctx.quadraticCurveTo(x + 22, -8, x + 25, -1); ctx.quadraticCurveTo(x + 25, 3, x + 20, 3); ctx.closePath();
    fl(ctx, far ? C.beakDark : C.beak, a); sk(ctx, C.beakDark, a, 1.6); }
  function sideView(ctx, a, o) {
    sideFoot(ctx, -9, a, true);
    ctx.beginPath(); ctx.moveTo(-38, -32); ctx.quadraticCurveTo(-50, -17, -63, -7); ctx.quadraticCurveTo(-44, -3, -22, -8); ctx.closePath(); fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2);
    ctx.beginPath(); ctx.moveTo(2, -168); ctx.bezierCurveTo(28, -168, 44, -150, 44, -126); ctx.bezierCurveTo(44, -108, 30, -100, 28, -90); ctx.bezierCurveTo(30, -76, 54, -66, 54, -40); ctx.bezierCurveTo(54, -16, 36, -3, 6, -3);
    ctx.bezierCurveTo(-20, -3, -40, -10, -44, -34); ctx.bezierCurveTo(-48, -54, -43, -76, -32, -90); ctx.bezierCurveTo(-32, -100, -42, -106, -42, -126); ctx.bezierCurveTo(-42, -150, -24, -168, 2, -168); ctx.closePath();
    fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2.5);
    ctx.beginPath(); ctx.moveTo(26, -84); ctx.bezierCurveTo(30, -72, 50, -64, 50, -40); ctx.bezierCurveTo(50, -18, 34, -8, 12, -8); ctx.bezierCurveTo(28, -18, 31, -40, 23, -60); ctx.bezierCurveTo(18, -72, 20, -80, 26, -84); ctx.closePath(); fl(ctx, C.belly, a);
    ctx.beginPath(); ctx.moveTo(8, -146); ctx.bezierCurveTo(30, -152, 42, -140, 41, -124); ctx.bezierCurveTo(40, -108, 30, -100, 16, -99); ctx.bezierCurveTo(4, -99, -2, -112, 0, -124); ctx.bezierCurveTo(2, -136, 2, -142, 8, -146); ctx.closePath(); fl(ctx, C.belly, a);
    var ex = 22 + o.look * 2, ey = -127;
    if (o.shut) { ctx.beginPath(); ctx.moveTo(ex - 7, ey); ctx.quadraticCurveTo(ex, ey + (o.happy ? -8 : 6), ex + 7, ey); sk(ctx, C.ink, a, 3.2); }
    else { oval(ctx, ex, ey, 6.2, 8.6); fl(ctx, C.ink, a); oval(ctx, ex + 2.4, ey - 3, 2.4, 2.8); fl(ctx, C.paper, a); }
    oval(ctx, 27, -110, 6, 4); fl(ctx, C.blush, a * .6);
    if (o.open > .05) { ctx.beginPath(); ctx.moveTo(39, -113); ctx.lineTo(57, -110 + 9 * o.open); ctx.lineTo(39, -106); ctx.closePath(); fl(ctx, C.beakDark, a); }
    ctx.beginPath(); ctx.moveTo(38, -122); ctx.quadraticCurveTo(54, -122, 63, -114); ctx.quadraticCurveTo(52, -108, 38, -109); ctx.closePath(); fl(ctx, C.beak, a); sk(ctx, C.beakDark, a, 1.5);
    ctx.save(); ctx.translate(-4, -78); ctx.rotate(.25 - o.swing); ctx.beginPath(); ctx.moveTo(-10, -4); ctx.bezierCurveTo(12, -8, 16, 26, 4, 50); ctx.bezierCurveTo(0, 56, -8, 52, -9, 44); ctx.bezierCurveTo(-12, 26, -15, 12, -10, -4); ctx.closePath();
    fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2); ctx.restore();
    scarf(ctx, a, o.coat, o.sway, -34, 31, 13);
    sideFoot(ctx, 3, a, false); }
  function note(ctx, x, y, a) { oval(ctx, x, y, 4.6, 3.6, -.3); fl(ctx, C.spark, a); ctx.beginPath(); ctx.moveTo(x + 4, y - 1); ctx.lineTo(x + 4, y - 17); ctx.quadraticCurveTo(x + 11, y - 14, x + 11, y - 8); sk(ctx, C.spark, a, 2.2); }

  var VIEWS = { front: 'front', right: 'side', left: 'side', back: 'back' }, FRONT_ONLY = { point: 1, thumb: 1, slide: 1, dive: 1, sing: 1, eat: 1, sleep: 1 };
  function tiny(ctx, t, a, opts) {
    t = typeof t === 'number' && isFinite(t) && t >= 0 ? t : 0; a = typeof a === 'number' && isFinite(a) ? clamp(a, 0, 1) : 1; opts = opts || {};
    var coat = (opts.coat && opts.coat.fill) ? opts.coat : COATS.tt;
    var right = opts.right || (t > .5 && t < 2.6 ? 'wave' : 'down'), left = opts.left || 'down';
    if (!POSES.hasOwnProperty(right)) right = (t > .5 && t < 2.6 ? 'wave' : 'down');
    if (!POSES.hasOwnProperty(left)) left = 'down';
    var view = VIEWS.hasOwnProperty(opts.view) ? VIEWS[opts.view] : 'front', mirror = opts.view === 'left' ? -1 : 1, turnX = 1;
    if (right === 'spin') { var ang = (t * 5) % 6.2832, qd = Math.floor((ang + .7854) / 1.5708) % 4;
      view = ['front', 'side', 'back', 'side'][qd]; mirror = qd === 3 ? -1 : 1; turnX = Math.cos(ang - qd * 1.5708); }
    else if (view !== 'front' && FRONT_ONLY[right]) right = 'down';
    var load = opts.load != null ? clamp(+opts.load || 0, 0, 1) : (opts.bubble === true ? .8 : .1), look = clamp(+opts.look || 0, -1, 1), mood = clamp(+opts.mood || 0, -1, 1);
    var both = { slide: 1, spin: 1, dance: 1, hop: 1, dive: 1, sing: 1, sleep: 1 }[right], p = POSES[right], q = POSES[both ? right : left];
    var pt = opts.at != null && isFinite(+opts.at) ? Math.max(0, +opts.at) : t % 2.4, thumbP = ease(pt / .5) * (1 - ease((pt - 2) / .4));
    var dr = p[0], dl = q[0], sway = Math.sin(t * 1.7), beat = Math.sin(t * 7), squash = 1 + .012 * Math.sin(t * 2.4), up = 0, tilt = 0, lift = 0, open = 0, h = 0;
    if (right === 'wave') dr += p[1] * Math.sin(t * 8);
    if (left === 'wave') dl += q[1] * Math.sin(t * 8);
    if (right === 'slide') dr = 8;
    if (right === 'dance') { tilt = beat * .16; dr += p[1] * beat; dl -= p[1] * beat; lift = beat; up = Math.abs(beat) * 5; }
    if (right === 'hop') { h = Math.abs(Math.sin(t * 5)); up = h * 42; squash = .92 + .14 * h; dr += p[1] * h; dl += p[1] * h; }
    if (right === 'sing') { open = .5 + .5 * Math.sin(t * 9); tilt = Math.sin(t * 3) * .06; dr += p[1] * Math.sin(t * 3); dl += p[1] * Math.sin(t * 3); }
    if (right === 'eat') { open = Math.max(0, Math.sin(t * 9)); }
    if (right === 'sleep') { squash = 1 + .03 * Math.sin(t * 1.5); tilt = .05; }
    var blink = (t % 3.7) > 3.55, joy = right === 'dance' || right === 'eat' || (right === 'thumb' && thumbP > .6);
    ctx.save();
    if (right !== 'dive') { oval(ctx, 0, 2, (right === 'slide' ? 84 : 50) * (1 - up / 90), 7); fl(ctx, C.ink, a * .16); }
    ctx.save(); ctx.translate(0, -up);
    if (right === 'slide') { ctx.translate(-78, -46); ctx.rotate(1.5 + Math.sin(t * 6) * .025); }
    if (right === 'dive') { ctx.translate(0, -88); ctx.rotate(2.75 + Math.sin(t * 5) * .05); ctx.translate(0, 88); }
    ctx.rotate(tilt); ctx.scale(turnX * mirror * (2 - squash), squash);
    if (view === 'side') { flakes(ctx, a, t, load);
      sideView(ctx, a, { coat: coat, sway: sway, look: look, shut: blink || joy, happy: joy, open: mood > .3 ? .45 : 0,
        swing: right === 'wave' || left === 'wave' ? 1.65 + .35 * Math.sin(t * 8) : right === 'spin' ? .9 : right === 'hop' ? 1.1 * h : right === 'dance' ? .5 + .5 * beat : 0 }); }
    else { var back = view === 'back';
      if (back) heels(ctx, a); else feet(ctx, a, lift);
      flakes(ctx, a, t, load);
      if (right !== 'thumb') flipper(ctx, 1, back ? dl : dr, a, right, t);
      flipper(ctx, -1, back ? dr : dl, a, '', t);
      shape(ctx, 1); fl(ctx, C.feather, a); sk(ctx, C.featherHi, a, 2.5);
      if (back) backMarks(ctx, a);
      else { ctx.beginPath(); ctx.moveTo(0, -84); ctx.bezierCurveTo(30, -84, 43, -62, 43, -40); ctx.bezierCurveTo(43, -18, 24, -9, 0, -9); ctx.bezierCurveTo(-24, -9, -43, -18, -43, -40); ctx.bezierCurveTo(-43, -62, -30, -84, 0, -84); ctx.closePath(); fl(ctx, C.belly, a);
        face(ctx, a, { look: look, mood: mood, open: Math.max(open, mood > .3 ? .45 : 0), shut: blink || right === 'sleep' || joy, happy: joy }); }
      scarf(ctx, a, coat, sway, -42, 42, back ? null : -24);
      if (right === 'thumb') thumbsUp(ctx, 1, thumbP, a, t);
      if (right === 'eat') fish(ctx, 15, -101, 15 - 4 * open, a, -.5); }
    ctx.restore();
    if (right === 'sing') for (var i = 0; i < 3; i++) { var u = (t * .6 + i / 3) % 1; note(ctx, 48 + 34 * u + 6 * Math.sin(t * 3 + i), -120 - 62 * u, a * Math.sin(u * 3.1416)); }
    if (right === 'sleep') for (var z = 0; z < 3; z++) { var v = (t * .3 + z / 3) % 1, zs = 5 + 7 * v, zx = 42 + 34 * v, zy = -150 - 44 * v; ctx.beginPath(); ctx.moveTo(zx, zy); ctx.lineTo(zx + zs, zy); ctx.lineTo(zx, zy + zs); ctx.lineTo(zx + zs, zy + zs); sk(ctx, C.paper, a * Math.sin(v * 3.1416), 2.6); }
    if (right === 'dive') { ctx.beginPath(); for (var d = -2; d <= 2; d++) { ctx.moveTo(d * 20, 0); ctx.quadraticCurveTo(d * 28, -20 - 8 * Math.abs(beat), d * 34, -8); } sk(ctx, C.sky, a, 3); }
    ctx.restore();
  }
  root.MeeTiny = { draw: tiny, palette: C, coats: COATS, poses: Object.keys(POSES), accentKey: 'scarf', views: ['front', 'right', 'back', 'left'], fish: fish };
})(this);
