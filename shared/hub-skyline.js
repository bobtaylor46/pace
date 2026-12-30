/* PACE // ACTIVITY SKYLINE: the hub's 12-month heatmap as a 3D landscape (canvas 2D, no library).
 * One column per day, laid out like the flat heatmap (weeks left to right, Sunday at the back). A column's height is
 * how many labs were used that day and its color is the category used most; days with nothing are flat floor tiles.
 * - The columns rise out of the floor, in a wave from oldest to newest, the first time the panel scrolls into view.
 * - Drag to turn it (sideways) and tilt it (up/down). Until you do, it sways slowly.
 * - Hovering a column shows the day and its labs.
 * shared/hub.js calls paceSkyline(el, data) after each render; the same canvas (and its view) moves into the new panel.
 * data: { days: [{ t, labs: [names], color: '#hex' | null }], today: t }, oldest first, starting on a Sunday. */
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calm = () => document.documentElement.classList.contains('motion-calm'); // MOTION: CALM in the hub sidebar
  const P = 1.24;            // cell pitch (a cell is 1 wide, so the gap is .24)
  const DIST = 95;           // camera distance: how strong the perspective is
  const HMAX = 0.5 + 6 * 1.2; // tallest possible column, for fitting the view
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  let canvas = null, g = null, tip = null, host = null, data = null, cols = 0, boxes = [], raf = 0, visible = false, io = null;
  const view = { yaw: -0.28, pitch: 0.62, touched: false, rise: 0, riseStart: null, hover: -1, drag: null };
  let css = {};

  const hex = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec((h || '').trim()); return m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16)) : [128, 128, 128]; };
  const rgb = (c, k, a) => `rgba(${Math.round(Math.min(255, c[0] * k))},${Math.round(Math.min(255, c[1] * k))},${Math.round(Math.min(255, c[2] * k))},${a == null ? 1 : a})`;
  const mixW = (c, t) => c.map((v) => v + (255 - v) * t);

  function readCss() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
    const toRgb = (s) => { if (s.startsWith('#')) return hex(s); const m = s.match(/(\d+)\D+(\d+)\D+(\d+)/); return m ? [+m[1], +m[2], +m[3]] : [60, 60, 60]; };
    css = {
      light: document.documentElement.getAttribute('data-pace-mode') === 'light',
      glass: ['glass', 'contour'].includes(document.documentElement.getAttribute('data-pace-theme')), // see-through columns with bright edges
      floor: toRgb(v('--bg-card-hover', '#1c1c20')), text: v('--text', '#f5f5f2'), dim: v('--text-dim', '#71717a'),
      font: v('--font-mono', 'monospace')
    };
  }

  function build() {
    cols = Math.ceil(data.days.length / 7);
    boxes = data.days.map((d, i) => {
      const c = Math.floor(i / 7), r = i % 7, n = d.labs.length;
      return {
        i, c, r, n, d, today: d.t === data.today,
        x: (c - (cols - 1) / 2) * P, z: (r - 3) * P,
        h: n ? 0.5 + Math.min(n, 6) * 1.2 : 0.07,
        col: n ? mixW(hex(document.documentElement.getAttribute('data-pace-theme') === 'contour' ? '#8fb4ee' : d.color), Math.min(n, 4) * 0.06) : null
      };
    });
  }

  function mount(el, d) {
    if (!el || !d) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'sky-canvas';
      g = canvas.getContext('2d');
      tip = document.createElement('div');
      tip.className = 'sky-tip tabular';
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      canvas.addEventListener('pointerleave', () => { if (!view.drag) { view.hover = -1; tip.classList.remove('on'); kick(); } });
      document.addEventListener('visibilitychange', kick);
      window.addEventListener('resize', kick);
    }
    data = d; build(); readCss();
    host = el;
    el.appendChild(canvas); el.appendChild(tip);
    if (io) io.disconnect();
    io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible && es[0].intersectionRatio > 0.3 && view.riseStart == null) view.riseStart = performance.now();
      kick();
    }, { threshold: [0, 0.3, 0.6] });
    io.observe(el);
    if (reduced()) { view.rise = 1; view.riseStart = 0; }
    kick();
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  // world → screen
  let S = 1, cx = 0, cy = 0, cyw = 0, syw = 0, cp = 0, sp = 0;
  function setCam(w, h) {
    cyw = Math.cos(view.yaw); syw = Math.sin(view.yaw); cp = Math.cos(view.pitch); sp = Math.sin(view.pitch);
    // fit the whole block (at full height) into the canvas
    const X = (cols / 2) * P + 0.6, Z = 3.5 * P + 0.6;
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    S = 1; cx = 0; cy = 0;
    for (const x of [-X, X]) for (const z of [-Z, Z + 1.2]) for (const y of [0, HMAX]) {
      const p = proj(x, y, z);
      minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]);
    }
    S = Math.min((w - 16) / (maxx - minx), (h - 16) / (maxy - miny));
    cx = w / 2 - ((minx + maxx) / 2) * S; cy = h / 2 - ((miny + maxy) / 2) * S;
  }
  function proj(x, y, z) {
    const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const f = DIST / (DIST - z2);
    return [cx + x1 * f * S, cy - y2 * f * S, z2];
  }

  function frame(now) {
    raf = 0;
    if (!host || !host.isConnected || !visible || document.hidden) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); readCss(); }
    let busy = false;
    // rise: a wave from the oldest column to the newest, about 2 s in all
    if (view.riseStart != null && view.rise < 1) { view.rise = Math.min(1, (now - view.riseStart) / 2000); busy = true; }
    // sway until the first drag
    if (!view.touched && !reduced() && !calm()) { view.yaw = -0.28 + Math.sin(now / 1000 * 0.18) * 0.2; busy = true; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    setCam(w, h);
    draw(w, h);
    if (busy || view.drag) kick();
  }

  const ease = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  let order = [], tops = [];
  function draw() {
    const half = 0.5;
    // depth of each column's center, far first
    const items = boxes.map((b) => {
      const k = view.riseStart == null ? 0 : ease((view.rise * 2000 - (b.c / cols) * 1100) / 900);
      const hh = b.n ? 0.07 + (b.h - 0.07) * k : b.h;
      return { b, hh, zc: proj(b.x, hh / 2, b.z)[2] };
    }).sort((a, b) => a.zc - b.zc);
    order = items; tops = new Array(items.length);
    const camWorld = [ // camera position in world space, to know which sides face it
      -syw * DIST * cp, DIST * sp, cyw * DIST * cp
    ];
    items.forEach((it, idx) => {
      const { b, hh } = it;
      const x0 = b.x - half, x1 = b.x + half, z0 = b.z - half, z1 = b.z + half;
      const c = b.col || css.floor;
      const hov = b.i === view.hover;
      const P8 = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [x0, hh, z0], [x1, hh, z0], [x1, hh, z1], [x0, hh, z1]].map((p) => proj(p[0], p[1], p[2]));
      const face = (ids, fill, stroke) => {
        g.beginPath(); ids.forEach((k, j) => (j ? g.lineTo(P8[k][0], P8[k][1]) : g.moveTo(P8[k][0], P8[k][1]))); g.closePath();
        g.fillStyle = fill; g.fill();
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); }
      };
      const side = css.glass ? 0.34 : 1, edge = css.glass ? 'rgba(255,226,200,.34)' : null;
      const shade = b.col ? 1 : (css.light ? 0.92 : 1);
      if (hh > 0.08) {
        if (camWorld[0] < b.x - half) face([0, 3, 7, 4], rgb(c, 0.55 * shade, side), edge);
        if (camWorld[0] > b.x + half) face([1, 2, 6, 5], rgb(c, 0.55 * shade, side), edge);
        if (camWorld[2] > b.z + half) face([3, 2, 6, 7], rgb(c, 0.75 * shade, side), edge);
        if (camWorld[2] < b.z - half) face([0, 1, 5, 4], rgb(c, 0.75 * shade, side), edge);
      }
      face([4, 5, 6, 7], hov ? rgb(mixW(c, 0.35), 1) : rgb(c, b.col ? 1.05 : 1, css.glass ? (b.col ? 0.72 : 0.4) : 1), b.today || hov ? css.text : css.glass && b.col ? 'rgba(255,240,226,.85)' : null);
      tops[idx] = [P8[4], P8[5], P8[6], P8[7]];
    });
    // month labels along the front edge, weekday labels down the left
    g.fillStyle = css.dim; g.font = `12px ${css.font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    let lastM = -1;
    for (let c = 0; c < cols; c++) {
      const d = new Date(data.days[c * 7].t);
      if (d.getMonth() !== lastM && d.getDate() <= 7) {
        const p = proj((c - (cols - 1) / 2) * P, 0, 3.5 * P + 0.9);
        g.fillText(MON[d.getMonth()], p[0], p[1]); lastM = d.getMonth();
      }
    }
    [1, 3, 5].forEach((r) => { const p = proj(-((cols - 1) / 2) * P - 1.6, 0, (r - 3) * P); g.fillText(DOW[r], p[0], p[1]); });
  }

  const inQuad = (q, x, y) => {
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (cr !== 0) { if (sign && Math.sign(cr) !== sign) return false; sign = Math.sign(cr); }
    }
    return true;
  };

  function onDown(e) {
    view.drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    if (view.drag) {
      const dx = e.clientX - view.drag.x, dy = e.clientY - view.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) { view.drag.moved = true; view.touched = true; }
      view.yaw = view.drag.yaw + dx * 0.006;
      view.pitch = Math.max(0.18, Math.min(1.3, view.drag.pitch + dy * 0.005));
      tip.classList.remove('on');
      kick();
      return;
    }
    // hover: the nearest top face under the pointer
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let hit = -1;
    for (let i = order.length - 1; i >= 0; i--) if (tops[i] && inQuad(tops[i], x, y)) { hit = i; break; }
    const id = hit < 0 ? -1 : order[hit].b.i;
    if (id !== view.hover) { view.hover = id; kick(); }
    if (hit < 0) { tip.classList.remove('on'); return; }
    const b = order[hit].b, d = new Date(b.d.t);
    tip.textContent = `${d.toDateString().toUpperCase()} · ${b.n ? `${b.n} ${b.n === 1 ? 'LAB' : 'LABS'}: ${b.d.labs.join(', ')}` : 'NO ACTIVITY'}`;
    tip.style.left = `${Math.min(x + 14, host.clientWidth - tip.offsetWidth - 6)}px`;
    tip.style.top = `${Math.max(6, y - 34)}px`;
    tip.classList.add('on');
  }
  function onUp() { view.drag = null; kick(); }

  window.paceSkyline = mount;
  window.paceSkylineState = () => ({ cols, boxes: boxes.length, rise: +view.rise.toFixed(2), yaw: +view.yaw.toFixed(3), pitch: +view.pitch.toFixed(3), hover: view.hover }); // for tests
})();
