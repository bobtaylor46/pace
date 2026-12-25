/* PACE // FIELD: the background and motion layer of the SCHEMATIC and BLUEPRINT themes. Loaded by
 * pace-theme.js (in <head>) only for themes that ask for it. Everything here is decoration: none of it is needed
 * to use PACE, all of it is hidden during a timed drill (.focus-mode), and motion stops when the system asks for
 * reduced motion.
 * 1. A lit dot field (fixed canvas): dots shaded like a cloth with one fold, lit from the side. The light follows
 *    the pointer, dots under the pointer brighten, and a click sends a ring through the field. It drifts on the
 *    hub; in a lab it only moves while you move or click.
 * 2. Scenes (fixed images behind the page, shared/img/scene/): on the hub each section has its own picture and
 *    they cross-fade as you scroll; a lab shows its category's picture. They lean a little toward the pointer and
 *    drift as you scroll (parallax).
 * 3. A scroll progress line along the top, and a small marker where you click.
 * 4. Pyramid glass: an SVG filter (#pace-prism) that pace-schematic.css applies behind every box with
 *    backdrop-filter, so what shows through a box is broken into small faceted cells, like textured glass,
 *    instead of being blurred. Each cell is a four-sided pyramid; each face shifts the image one way.
 *    Every box gets it, on the hub, in every lab and on every exercise screen: the script finds boxes itself
 *    (anything with a neutral surface colour or a full border, big enough to be a box) as they appear, marks the
 *    outermost .pace-glass (the glass) and the ones inside it .pace-glass-in (see-through, showing that glass).
 *    During a timed drill the background stays, but holds still.
 */
(function () {
  var root = document.documentElement;
  /* ── 1. Dot field, 2. scenes, 3. progress and taps ── */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var light = root.getAttribute('data-pace-mode') === 'light';
  var SRC = (document.currentScript && document.currentScript.src) || location.href; // for file-safe image URLs
  var SCENES = { face: 'face.webp', body: 'body.webp', circuit: 'circuit.png', calendar: 'calendar.webp', wave: 'wave.webp', hand: 'hand.webp' };
  // hub sections, top to bottom, and the picture each one shows
  var HUB = [['.lx-hero', 'face'], ['.lx-block', 'body'], ['#hub > .cat-head', 'circuit'], ['.hm-panel', 'wave']];
  // a lab shows its category's picture
  var BY_CAT = { mind: 'face', career: 'circuit', knowledge: 'calendar', language: 'calendar', personal: 'hand', physical: 'body' };
  var drilling = function () { return !!document.querySelector('.focus-mode'); };

  function start() {
    var inLab = root.hasAttribute('data-pace-lab'); // read late: pace-theme.js sets it after loading this file
    var body = document.body;

    /* scenes */
    var scene = document.createElement('div');
    scene.id = 'pace-scene'; scene.setAttribute('aria-hidden', 'true');
    var layers = {};
    var wanted = inLab ? [labScene()] : HUB.map(function (h) { return h[1]; });
    wanted.forEach(function (k) {
      if (!k || layers[k]) return;
      var d = document.createElement('div');
      d.className = 'pace-scene-img'; d.setAttribute('data-scene', k);
      var url = new URL('img/scene/' + SCENES[k] + '?v=1', SRC).href;
      // the pictures live only on the PC (not in the published copy): where one is missing, that layer is dropped
      var probe = new Image();
      probe.onload = function () { d.style.backgroundImage = 'url("' + url + '")'; };
      probe.onerror = function () { if (d.parentNode) d.parentNode.removeChild(d); delete layers[k]; };
      probe.src = url;
      scene.appendChild(d); layers[k] = d;
    });
    body.insertBefore(scene, body.firstChild);
    var current = null;
    function setScene(k) {
      if (k === current || !layers[k]) return;
      current = k; root.setAttribute('data-pace-scene', k);
      for (var key in layers) layers[key].classList.toggle('on', key === k);
    }
    function labScene() {
      var id = root.getAttribute('data-pace-lab');
      var lab = (window.PACE_LABS || []).filter(function (l) { return l.id === id; })[0];
      return (lab && BY_CAT[lab.category]) || 'face';
    }

    /* pyramid glass. The map is one 14px cell of four triangles; red moves the image sideways, green up and
       down (128 = no move). Tiled, it makes every box a sheet of little pyramids. */
    var C = 14, H = C / 2;
    var cell = '<svg xmlns="http://www.w3.org/2000/svg" width="' + C + '" height="' + C + '" shape-rendering="crispEdges">' +
      '<polygon points="0,0 ' + H + ',' + H + ' 0,' + C + '" fill="rgb(236,128,0)"/>' +
      '<polygon points="' + C + ',0 ' + H + ',' + H + ' ' + C + ',' + C + '" fill="rgb(20,128,0)"/>' +
      '<polygon points="0,0 ' + H + ',' + H + ' ' + C + ',0" fill="rgb(128,236,0)"/>' +
      '<polygon points="0,' + C + ' ' + H + ',' + H + ' ' + C + ',' + C + '" fill="rgb(128,20,0)"/></svg>';
    var NS = 'http://www.w3.org/2000/svg';
    var fsvg = document.createElementNS(NS, 'svg');
    fsvg.setAttribute('aria-hidden', 'true');
    fsvg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    fsvg.innerHTML = '<filter id="pace-prism" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
      '<feImage href="data:image/svg+xml,' + encodeURIComponent(cell) + '" x="0" y="0" width="' + C + '" height="' + C + '" result="cell"/>' +
      '<feTile in="cell" result="map"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + (C + 4) + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
    body.appendChild(fsvg);
    root.classList.add('has-prism');

    /* find the boxes */
    var SKIP = '.lx-pill-solid, .btn-primary, #pace-scene, #pace-field, #pace-progress, .pace-tap, #pace-side, #pace-side-scrim, #pace-return, .hub-side,' +
      ' .topbar, #lockin, .lockin, .cat-tile, .lx-stage, svg, canvas, button, option, img, video, input[type=range], input[type=checkbox], input[type=radio]';
    var lightMode = light;
    function surface(cs) { // a neutral surface colour (not an accent fill, not a status colour)
      var m = cs.backgroundColor.match(/[\d.]+/g); if (!m || m.length < 3) return false;
      var a = m.length > 3 ? +m[3] : 1;
      if (cs.backgroundColor.indexOf('color(') === 0) { m = m.map(function (v, i) { return i < 3 ? v * 255 : v; }); }
      if (a < 0.06) return false;
      var r = +m[0], g = +m[1], b = +m[2], hi = Math.max(r, g, b), lo = Math.min(r, g, b);
      if (hi - lo > 26) return false;
      return lightMode ? lo > 175 : hi < 90;
    }
    function framed(cs) {
      return ['Top', 'Right', 'Bottom', 'Left'].every(function (k) { return parseFloat(cs['border' + k + 'Width']) >= 1 && cs['border' + k + 'Style'] !== 'none' && !/rgba?\([^)]*,\s*0\)$/.test(cs['border' + k + 'Color']); });
    }
    function check(el) {
      if (el.nodeType !== 1 || el.classList.contains('pace-glass') || el.classList.contains('pace-glass-in')) return;
      if (el.closest(SKIP)) return;
      var r = el.getBoundingClientRect();
      var field = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName); // text fields are boxes too, just smaller
      if (field ? r.width < 40 || r.height < 24 : r.width < 56 || r.height < 36) return;
      if (r.width > innerWidth * 0.97 && r.height > innerHeight * 0.8) return; // a page wrapper, not a box
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.position === 'fixed' && r.width > innerWidth * 0.9) return;
      // a box: a neutral surface, a full border, or named as one (a text box or board with no edge of its own)
      var named = typeof el.className === 'string' && /(box|card|panel|board|stage|sheet)\b/i.test(el.className);
      if (!(surface(cs) || framed(cs) || named || cs.backdropFilter.indexOf('prism') >= 0)) return;
      el.classList.add(el.parentElement && el.parentElement.closest('.pace-glass') ? 'pace-glass-in' : 'pace-glass');
    }
    function scan(rootEl) {
      check(rootEl);
      var all = rootEl.querySelectorAll ? rootEl.querySelectorAll('*') : [];
      for (var i = 0; i < all.length; i++) check(all[i]);
    }
    var pending = new Set(), queued = false;
    function flush() {
      queued = false; var list = Array.from(pending); pending.clear();
      list.forEach(function (n) { if (n.isConnected && !list.some(function (o) { return o !== n && o.contains(n); })) scan(n); });
    }
    function queue(n) { pending.add(n); if (!queued) { queued = true; setTimeout(flush, 60); } }
    var ours = function (rec) { // our own marking: ignore it
      return rec.attributeName === 'class' && (rec.oldValue || '').replace(/\s+/g, ' ').trim() === rec.target.className.replace(/\s*pace-glass(-in)?\b/g, '').replace(/\s+/g, ' ').trim();
    };
    scan(body);
    new MutationObserver(function (recs) {
      recs.forEach(function (rec) {
        if (rec.type === 'childList') rec.addedNodes.forEach(function (n) { if (n.nodeType === 1) queue(n); });
        else if (rec.target.nodeType === 1 && !ours(rec) && !rec.target.closest(SKIP)) queue(rec.target); // shown, hidden, restyled
      });
    }).observe(body, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden', 'style'] });
    // boxes hidden at first (tabs, modals) are measured when they show up; a late full pass catches the rest
    setTimeout(function () { scan(body); }, 1200);

    /* dot field */
    var cv = document.createElement('canvas');
    cv.id = 'pace-field'; cv.setAttribute('aria-hidden', 'true');
    body.insertBefore(cv, scene.nextSibling);
    root.classList.add('has-field');
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, STEP = 15, LEVELS = 10;
    var rgb = light ? '17,17,17' : '237,237,234';

    /* progress line */
    var bar = document.createElement('div');
    bar.id = 'pace-progress'; bar.setAttribute('aria-hidden', 'true');
    body.appendChild(bar);

    // pointer: target (tx, ty) and eased (mx, my); `in` = the pointer is over the page
    var P = { tx: 0, ty: 0, mx: 0, my: 0, in: false };
    var ripples = [];

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!P.in) { P.mx = P.tx = W * 0.95; P.my = P.ty = H * 0.42; }
    }

    function draw(t, now) {
      ctx.clearRect(0, 0, W, H);
      var paths = []; for (var k = 0; k < LEVELS; k++) paths.push([]);
      var fold = W * 0.74, sway = W * 0.06, width = Math.max(140, W * 0.13);
      // the spotlight sits right of centre, and leans toward the pointer
      var lx = W * 0.95 + (P.mx - W * 0.95) * 0.45, ly = H * 0.42 + (P.my - H * 0.42) * 0.45, reach = Math.max(W, H) * 0.95;
      var live = [];
      for (var r = 0; r < ripples.length; r++) { var age = now - ripples[r].t; if (age < 1500) live.push({ x: ripples[r].x, y: ripples[r].y, R: age * 0.6, k: 1 - age / 1500 }); }
      ripples = ripples.filter(function (q) { return now - q.t < 1500; });
      for (var gy = -STEP; gy < H + STEP; gy += STEP) {
        var cx = fold + Math.sin(gy * 0.0032 + t * 0.00011) * sway + (gy - H / 2) * 0.12;
        for (var gx = -STEP; gx < W + STEP; gx += STEP) {
          var d = (gx - cx) / width;
          var h = Math.exp(-d * d);
          var slope = -2 * d * h;
          var rip = Math.sin(gx * 0.011 + gy * 0.006 - t * 0.00016) * 0.12;
          var lit = 0.18 + Math.max(0, slope) * 0.95 + h * 0.25 + rip;
          var dx = gx - lx, dy = gy - ly, fall = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / reach);
          var a = Math.min(1, Math.max(0, lit)) * (0.25 + 0.75 * fall * fall);
          var px = gx + slope * 5, py = gy - h * 10;
          // a pool of light under the pointer
          if (P.in) { var ex = gx - P.mx, ey = gy - P.my, e = 1 - Math.sqrt(ex * ex + ey * ey) / 170; if (e > 0) a += e * e * 0.55; }
          // click rings: brighten and push the dots they pass
          for (var q = 0; q < live.length; q++) {
            var rx = gx - live[q].x, ry = gy - live[q].y, rd = Math.sqrt(rx * rx + ry * ry), band = 1 - Math.abs(rd - live[q].R) / 36;
            if (band > 0) { var b = band * live[q].k; a += b * 0.7; if (rd > 0) { px += rx / rd * b * 5; py += ry / rd * b * 5; } }
          }
          if (a < 0.04) continue;
          a = Math.min(1, a);
          paths[Math.min(LEVELS - 1, Math.floor(a * LEVELS))].push(px, py, 0.5 + a * 1.25);
        }
      }
      for (var L = 0; L < LEVELS; L++) {
        var p = paths[L]; if (!p.length) continue;
        ctx.fillStyle = 'rgba(' + rgb + ',' + ((L + 0.5) / LEVELS * (light ? 0.42 : 0.5)).toFixed(3) + ')';
        ctx.beginPath();
        for (var i = 0; i < p.length; i += 3) { ctx.moveTo(p[i] + p[i + 2], p[i + 1]); ctx.arc(p[i], p[i + 1], p[i + 2], 0, 6.2832); }
        ctx.fill();
      }
    }

    /* scroll: progress line, which scene, parallax */
    function onScroll() {
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      bar.style.transform = 'scaleX(' + Math.min(1, scrollY / max).toFixed(4) + ')';
      scene.style.setProperty('--pace-sy', String(Math.round(scrollY)));
      if (inLab) { setScene(labScene()); return; }
      var pick = HUB[0][1];
      for (var i = 0; i < HUB.length; i++) {
        var el = document.querySelector(HUB[i][0]);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.55) pick = HUB[i][1];
      }
      setScene(pick);
    }

    size();
    var t0 = performance.now();
    draw(0, t0);
    onScroll();

    var scrollQueued = false;
    addEventListener('scroll', function () {
      if (scrollQueued) return; scrollQueued = true;
      requestAnimationFrame(function () { scrollQueued = false; onScroll(); });
    }, { passive: true });
    var resizeT;
    addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(function () { size(); onScroll(); wake(); }, 120); });
    if (reduce) return; // a still picture: no pointer light, no rings, no drift

    /* pointer and clicks */
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || drilling()) return; // during a drill the background holds still
      P.tx = e.clientX; P.ty = e.clientY; P.in = true; wake();
    }, { passive: true });
    document.addEventListener('pointerleave', function () { P.in = false; wake(); });
    addEventListener('pointerdown', function (e) {
      if (drilling()) return;
      ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      tap(e.clientX, e.clientY);
      wake();
    }, { passive: true });

    function tap(x, y) { // a hairline square opening where you clicked (pace-schematic.css animates it)
      var m = document.createElement('i');
      m.className = 'pace-tap'; m.setAttribute('aria-hidden', 'true');
      m.style.left = x + 'px'; m.style.top = y + 'px';
      body.appendChild(m);
      setTimeout(function () { m.remove(); }, 700);
    }

    /* the loop: always on the hub (slow drift); in a lab only while something moves */
    var running = false, last = 0, quietSince = 0;
    function wake() { if (!running) { running = true; requestAnimationFrame(loop); } }
    function loop(now) {
      if (document.hidden || drilling()) { running = false; return; }
      var moving = Math.abs(P.tx - P.mx) > 0.5 || Math.abs(P.ty - P.my) > 0.5 || ripples.length;
      if (inLab && !moving && now - quietSince > 400) { running = false; draw(now - t0, now); return; }
      if (moving) quietSince = now;
      requestAnimationFrame(loop);
      // ~30 frames a second; in a lab ~15, because every redraw makes each glass box re-filter what is behind it
      if (now - last < (inLab ? 66 : 33)) return;
      last = now;
      P.mx += (P.tx - P.mx) * 0.22; P.my += (P.ty - P.my) * 0.22;
      // only on the two things that lean with the pointer: setting them on the root would restyle the whole page
      var mxv = ((P.mx / W) * 2 - 1).toFixed(3), myv = ((P.my / H) * 2 - 1).toFixed(3);
      scene.style.setProperty('--pace-mx', mxv); scene.style.setProperty('--pace-my', myv);
      var stage = document.querySelector('.lx-stage');
      if (stage) { stage.style.setProperty('--pace-mx', mxv); stage.style.setProperty('--pace-my', myv); }
      draw(inLab ? 0 : now - t0, now);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
    if (!inLab) wake();
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
