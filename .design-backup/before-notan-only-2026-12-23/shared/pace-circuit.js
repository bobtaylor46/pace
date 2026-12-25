/* PACE // CIRCUIT: the background and motion layer of the CIRCUIT and CIRCUIT LIGHT themes, after a screen
 * recording of a glowing circuit board. Loaded by pace-theme.js (in <head>) only for those themes. All of it is
 * decoration: nothing here is needed to use PACE.
 * - A circuit board on a fixed canvas: a chip with a HUD ring round it, PCB traces (straight runs and 45° bends)
 *   that end in pads and vias, and modules scattered round it (keypad grids, rings, bar meters, bus lines,
 *   white-hot capsules, amber hazard bars).
 * - On arrival the board powers up the way the recording does: traces grow out of the chip, modules flicker on.
 * - Then it idles: light pulses run out along the traces and the HUD ring turns.
 * - On the hub the chip sits in the hero's empty stage (.lx-stage) and the board scrolls a little slower than the
 *   page; in a lab it is centred and dimmer (pace-circuit.css).
 * - It holds still during a timed drill (.focus-mode) and draws once, finished, when reduced motion is asked for.
 */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var light = root.getAttribute('data-pace-mode') === 'light';
  var C = light
    ? { trace: '#4d8f9c', glow: 'rgba(0,125,147,0)', hot: '#00809a', core: '#ffffff', amber: '#b25d00', dim: '#9cc0c7', fill: 'rgba(0,128,154,.10)', pulse: '#008fab' }
    : { trace: '#1b8ea6', glow: 'rgba(46,230,255,.16)', hot: '#46f0ff', core: '#eaffff', amber: '#ff9a2e', dim: '#0f4a57', fill: 'rgba(46,230,255,.14)', pulse: '#9ff8ff' };
  var G = 10;            // grid step, CSS px
  var BUILD = 3.2;       // seconds the power-up takes
  var DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function start() {
    var body = document.body;
    var inLab = root.hasAttribute('data-pace-lab'); // read late: pace-theme.js sets it after loading this file
    var cv = document.createElement('canvas');
    cv.id = 'pace-circuit'; cv.setAttribute('aria-hidden', 'true');
    body.insertBefore(cv, body.firstChild);
    root.classList.add('has-circuit');
    var ctx = cv.getContext('2d');
    var W, H, DPR, board, cache, t0 = performance.now(), built = reduce, pulses = [], last = 0;
    var drilling = function () { return !!document.querySelector('.focus-mode'); };

    // where the chip sits, in page coordinates: the hub's empty hero stage, or the middle of a lab's screen
    function chipAt() {
      var st = !inLab && document.querySelector('.lx-stage');
      if (st) { var r = st.getBoundingClientRect(); if (r.width > 80) return [Math.round((r.left + r.width / 2) / G) * G, Math.round((r.top + window.scrollY + r.height / 2) / G) * G]; }
      return [Math.round(W / 2 / G) * G, Math.round(H * 0.46 / G) * G];
    }

    /* ── the board: traces and modules, generated from a seed so it is the same every visit ── */
    function generate() {
      var R = rng(W * 131 + 7), ch = chipAt(), cx = ch[0], cy = ch[1];
      var BH = Math.max(H, cy + H * 0.9);   // tall enough to cover the screen as the hub scrolls
      var used = {}, key = function (x, y) { return x + ',' + y; };
      var traces = [], mods = [];
      var half = 3; // chip half-size in cells
      for (var gx = -half - 1; gx <= half + 1; gx++) for (var gy = -half - 1; gy <= half + 1; gy++) used[key(cx / G + gx, cy / G + gy)] = 1;
      // traces out of the chip, from every side
      var n = Math.round(Math.min(110, 46 + W * H / 26000));
      for (var i = 0; i < n; i++) {
        var side = i % 4, k = (Math.floor(R() * (2 * half - 1)) - half + 1);
        var d = [[1, 0], [0, 1], [-1, 0], [0, -1]][side];
        var x = cx / G + (d[0] ? d[0] * (half + 1) : k), y = cy / G + (d[1] ? d[1] * (half + 1) : k);
        var dir = [0, 2, 4, 6][side], pts = [[x, y]], len = 0, max = 14 + R() * (inLab ? 70 : 60), stuck = 0;
        while (len < max && stuck < 6) {
          var run = 2 + Math.floor(R() * 9), ok = 0;
          for (var s = 0; s < run; s++) {
            var v = DIRS[dir], nx = x + v[0], ny = y + v[1];
            if (used[key(nx, ny)] || nx < 1 || ny < 1 || nx * G > W - G || ny * G > BH - G) break;
            x = nx; y = ny; used[key(x, y)] = 1; ok++; len += v[0] && v[1] ? 1.414 : 1;
          }
          if (ok) { pts.push([x, y]); stuck = 0; } else stuck++;
          // bend 45° either way, but never back toward the chip
          var turn = R() < 0.5 ? 1 : 7, nd = (dir + turn) % 8;
          var out = [x - cx / G, y - cy / G], nv = DIRS[nd];
          dir = (out[0] * nv[0] + out[1] * nv[1] >= 0) ? nd : (dir + 8 - turn) % 8;
        }
        if (pts.length < 2) continue;
        var P = pts.map(function (p) { return [p[0] * G, p[1] * G]; }), L = [0];
        for (var j = 1; j < P.length; j++) L.push(L[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
        traces.push({ p: P, l: L, len: L[L.length - 1], end: R() < 0.55 ? 'pad' : 'via', hot: R() < 0.12, amber: R() < 0.1, at: R() * 0.25 });
      }
      // modules round the board
      var kinds = ['keys', 'ring', 'bars', 'bus', 'capsule', 'hazard', 'block', 'ring', 'keys', 'bus'];
      var m = Math.round(W * BH / 30000);
      // keep modules out from under text: the hub's hero copy and buttons, and the stage's readout
      var avoid = [];
      if (!inLab) ['.lx-copy', '.lx-actions', '.lx-stage'].forEach(function (sel) {
        var el = document.querySelector(sel); if (!el) return;
        var r = el.getBoundingClientRect(), top = r.top + window.scrollY;
        avoid.push(sel === '.lx-stage' ? [r.left - 120, top - 60, r.left + 300, top + 90] : [r.left - 120, top - 60, r.right + 20, top + r.height + 20]);
      });
      for (var q = 0; q < m; q++) {
        var mx = Math.round(R() * W / G) * G, my = Math.round(R() * BH / G) * G;
        if (Math.hypot(mx - cx, my - cy) < 130) continue;
        if (avoid.some(function (a) { return mx > a[0] && mx < a[2] && my > a[1] && my < a[3]; })) continue;
        mods.push({ k: kinds[Math.floor(R() * kinds.length)], x: mx, y: my, w: (3 + Math.floor(R() * 6)) * G, h: (3 + Math.floor(R() * 7)) * G, r: R(), at: 0.2 + R() * 0.75 });
      }
      return { cx: cx, cy: cy, h: BH, traces: traces, mods: mods };
    }

    function size() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      board = generate(); cache = null;
    }

    /* ── drawing ── */
    function partial(c, tr, upto) { // the first `upto` px of a trace
      var p = tr.p, l = tr.l;
      c.beginPath(); c.moveTo(p[0][0], p[0][1]);
      for (var i = 1; i < p.length; i++) {
        if (l[i] <= upto) { c.lineTo(p[i][0], p[i][1]); continue; }
        var f = (upto - l[i - 1]) / (l[i] - l[i - 1]);
        if (f > 0) c.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f);
        break;
      }
      c.stroke();
    }
    function pointAt(tr, d) {
      var p = tr.p, l = tr.l;
      for (var i = 1; i < p.length; i++) if (l[i] >= d) { var f = (d - l[i - 1]) / ((l[i] - l[i - 1]) || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; }
      return p[p.length - 1];
    }
    function drawTraces(c, prog) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      board.traces.forEach(function (tr) {
        var f = Math.max(0, Math.min(1, (prog - tr.at) / 0.6)); if (!f) return;
        var upto = tr.len * f;
        if (!light) { c.strokeStyle = C.glow; c.lineWidth = 5; partial(c, tr, upto); }
        c.strokeStyle = tr.hot ? C.hot : C.trace; c.lineWidth = tr.hot ? 1.6 : 1.1; partial(c, tr, upto);
        if (f === 1) {
          var e = tr.p[tr.p.length - 1];
          c.beginPath(); c.arc(e[0], e[1], tr.end === 'pad' ? 2.4 : 3.4, 0, 7);
          if (tr.end === 'pad') { c.fillStyle = tr.amber ? C.amber : tr.hot ? C.core : C.hot; c.fill(); } else { c.lineWidth = 1.2; c.strokeStyle = C.hot; c.stroke(); }
        }
      });
    }
    function drawMod(c, m, a) {
      var x = m.x, y = m.y, w = m.w, h = m.h;
      c.globalAlpha = a; c.lineWidth = 1;
      switch (m.k) {
        case 'keys': // a keypad: a grid of small squares, one or two lit
          var cols = Math.max(2, Math.round(w / 12)), rows = Math.max(2, Math.round(h / 12));
          for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
            var lit = ((i * 7 + j * 3 + Math.floor(m.r * 20)) % 11) === 0;
            c.fillStyle = lit ? C.hot : C.fill; c.fillRect(x + i * 12, y + j * 12, 9, 9);
          }
          c.strokeStyle = C.trace; c.strokeRect(x - 4.5, y - 4.5, cols * 12 + 6, rows * 12 + 6); break;
        case 'ring':
          var r = 10 + m.r * 22;
          c.strokeStyle = C.trace; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
          c.strokeStyle = C.hot; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r + 5, m.r * 6, m.r * 6 + 1.4 + m.r * 2); c.stroke(); break;
        case 'bars': // a bar meter
          c.strokeStyle = C.trace; c.strokeRect(x + .5, y + .5, w, h);
          for (var b = 0; b < Math.floor(w / 6) - 1; b++) { var bh = (0.2 + ((b * 37 + m.r * 100) % 10) / 12) * (h - 6); c.fillStyle = b % 5 === 0 ? C.hot : C.fill; c.fillRect(x + 4 + b * 6, y + h - 3 - bh, 3, bh); }
          break;
        case 'bus': // parallel lines
          c.strokeStyle = C.trace;
          for (var l = 0; l < 4; l++) { c.beginPath(); c.moveTo(x, y + l * 5 + .5); c.lineTo(x + w * 2, y + l * 5 + .5); c.lineTo(x + w * 2 + 12, y + l * 5 + 12.5); c.stroke(); }
          break;
        case 'capsule': // a white-hot rounded bar, the brightest thing on the board
          var cw = 7, chh = 18 + m.r * 22;
          if (!light) { c.fillStyle = 'rgba(70,240,255,.22)'; c.beginPath(); c.roundRect(x - 6, y - 6, cw + 12, chh + 12, 9); c.fill(); }
          c.fillStyle = light ? C.hot : C.core; c.beginPath(); c.roundRect(x, y, cw, chh, 4); c.fill();
          c.strokeStyle = C.trace; c.beginPath(); c.roundRect(x - 10, y - 10, cw + 20, chh + 20, 12); c.stroke(); break;
        case 'hazard': // an amber hazard bar, black and orange stripes
          var hw = 6, hh = 40 + m.r * 50;
          c.save(); c.beginPath(); c.rect(x, y, hw, hh); c.clip();
          c.fillStyle = C.amber; c.fillRect(x, y, hw, hh);
          c.fillStyle = light ? '#e8eff0' : '#020509';
          for (var s = -hw; s < hh; s += 8) { c.beginPath(); c.moveTo(x, y + s); c.lineTo(x + hw, y + s - hw); c.lineTo(x + hw, y + s - hw + 4); c.lineTo(x, y + s + 4); c.fill(); }
          c.restore(); break;
        default: // a block: a filled panel with a lit edge
          c.fillStyle = C.fill; c.fillRect(x, y, w, h);
          c.strokeStyle = C.trace; c.strokeRect(x + .5, y + .5, w, h);
          c.fillStyle = C.hot; c.fillRect(x, y, w * (0.3 + m.r * 0.5), 2);
      }
      c.globalAlpha = 1;
    }
    function drawMods(c, prog) {
      board.mods.forEach(function (m) {
        var f = (prog - m.at) / 0.12; if (f <= 0) return;
        // flicker on, like a display warming up
        var a = f >= 1 ? 1 : (Math.sin(f * 40 + m.r * 9) > 0 ? f : f * 0.2);
        drawMod(c, m, a);
      });
    }
    function drawChip(c) {
      var x = board.cx, y = board.cy, s = 3 * G;
      if (!light) { var g = c.createRadialGradient(x, y, 0, x, y, 150); g.addColorStop(0, 'rgba(46,230,255,.22)'); g.addColorStop(1, 'rgba(46,230,255,0)'); c.fillStyle = g; c.fillRect(x - 150, y - 150, 300, 300); }
      c.fillStyle = light ? '#f4fafb' : '#03141b'; c.fillRect(x - s, y - s, 2 * s, 2 * s);
      c.strokeStyle = C.hot; c.lineWidth = 1.5; c.strokeRect(x - s, y - s, 2 * s, 2 * s);
      c.lineWidth = 1; c.strokeStyle = C.trace;
      for (var i = -2; i <= 2; i++) { // pins
        [[x + i * G, y - s, 0, -5], [x + i * G, y + s, 0, 5], [x - s, y + i * G, -5, 0], [x + s, y + i * G, 5, 0]].forEach(function (p) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + p[2], p[1] + p[3]); c.stroke(); });
      }
      c.fillStyle = light ? C.hot : C.core; c.fillRect(x - 6, y - 6, 4, 4); c.fillRect(x + 2, y - 6, 4, 4); c.fillRect(x - 6, y + 2, 12, 2);
    }
    function drawRing(c, t, a) { // the HUD ring round the chip; t in seconds
      var x = board.cx, y = board.cy;
      c.globalAlpha = a;
      c.lineWidth = 1; c.strokeStyle = C.trace;
      c.beginPath(); c.arc(x, y, 64, 0, 7); c.stroke();
      c.setLineDash([2, 6]); c.beginPath(); c.arc(x, y, 96, 0, 7); c.stroke(); c.setLineDash([]);
      c.strokeStyle = C.hot; c.lineWidth = 3;
      for (var i = 0; i < 3; i++) { var s = t * 0.5 + i * 2.094; c.beginPath(); c.arc(x, y, 78, s, s + 1.1); c.stroke(); }
      c.lineWidth = 1.5;
      for (var j = 0; j < 4; j++) { var s2 = -t * 0.32 + j * 1.571; c.beginPath(); c.arc(x, y, 110, s2, s2 + 0.5); c.stroke(); }
      for (var k = 0; k < 48; k++) { var an = k / 48 * 6.283 + t * 0.05, r1 = k % 4 ? 118 : 114; c.beginPath(); c.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.lineTo(x + Math.cos(an) * 122, y + Math.sin(an) * 122); c.stroke(); }
      c.globalAlpha = 1;
    }
    function drawPulses(c, dt) {
      if (pulses.length < (inLab ? 5 : 12) && Math.random() < dt * 6 && board.traces.length) {
        var tr = board.traces[Math.floor(Math.random() * board.traces.length)];
        pulses.push({ tr: tr, d: 0, v: 120 + Math.random() * 160, o: Math.random() < 0.22 }); // about one in five runs orange
      }
      c.lineCap = 'round';
      pulses = pulses.filter(function (p) {
        p.d += p.v * dt; if (p.d > p.tr.len) return false;
        c.strokeStyle = p.o ? C.amber : C.hot; c.lineWidth = 2; c.globalAlpha = 0.9;
        var a = pointAt(p.tr, Math.max(0, p.d - 26)), b = pointAt(p.tr, p.d);
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        if (!light) { c.fillStyle = p.o ? 'rgba(255,154,46,.35)' : 'rgba(70,240,255,.35)'; c.beginPath(); c.arc(b[0], b[1], 5, 0, 7); c.fill(); }
        c.fillStyle = p.o ? (light ? C.amber : '#ffd9a8') : C.pulse; c.beginPath(); c.arc(b[0], b[1], 1.8, 0, 7); c.fill();
        c.globalAlpha = 1;
        return true;
      });
    }
    function makeCache() {
      cache = document.createElement('canvas');
      cache.width = Math.round(W * DPR); cache.height = Math.round(board.h * DPR);
      var c = cache.getContext('2d'); c.scale(DPR, DPR);
      drawMods(c, 2); drawTraces(c, 2); drawChip(c);
    }

    function frame(now) {
      var t = (now - t0) / 1000, dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now;
      var still = reduce || drilling();
      var oy = inLab ? 0 : window.scrollY * 0.6; // the hub's board scrolls a little slower than the page
      if (!inLab) cv.style.opacity = String((light ? 0.75 : 1) * (1 - Math.min(0.55, window.scrollY / H * 0.55))); // and quietens below the hero
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.translate(0, -oy);
      if (!built && !still && t < BUILD) {
        var prog = t / BUILD * 1.35;
        drawMods(ctx, prog); drawTraces(ctx, prog); drawChip(ctx); drawRing(ctx, t, Math.min(1, t / 0.8));
      } else {
        built = true;
        if (!cache) makeCache();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(cache, 0, Math.round(-oy * DPR));
        ctx.setTransform(DPR, 0, 0, DPR, 0, -oy * DPR);
        drawRing(ctx, still ? 0 : t, 1);
        if (!still) drawPulses(ctx, dt);
      }
      if (reduce) return; // drawn once, finished
      requestAnimationFrame(frame);
    }

    size();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduce) requestAnimationFrame(frame); }, 150); });
    if (reduce) window.addEventListener('scroll', function () { requestAnimationFrame(frame); }, { passive: true });
    // the hub builds its stage after this runs: place the chip once the stage exists
    if (!inLab && !document.querySelector('.lx-stage')) {
      var tries = 0, wait = setInterval(function () { if (document.querySelector('.lx-stage') || ++tries > 40) { clearInterval(wait); size(); } }, 50);
    }
    requestAnimationFrame(frame);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
