/* PACE // PERFORMANCE MATRIX in 3D (canvas 2D, no library).
 * The flat radar, with time running into the screen: the front face is PROGRESS (the current score per category,
 * with its rings, spokes and labels), and behind it stand the last 8 weeks, newest first, each a layer whose shape is
 * how many of that week's 7 days had activity in each category. A colored rail joins each category's corner through
 * the weeks, so you can see an area rising or fading. Drag to turn it; until you do, it sways slowly.
 * shared/hub.js calls paceMatrix3d(el, data) after each render; the same canvas (and its view) moves into the new panel.
 * data: { axes: [{ name, accent, score, cons }], weeks: [[0–100 per axis] × 8, newest first], anyData } */
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calm = () => document.documentElement.classList.contains('motion-calm'); // MOTION: CALM in the hub sidebar
  const DIST = 9, GAP = 0.16, FRONT = 0.3; // camera distance; spacing between weeks; gap between PROGRESS and this week
  let canvas = null, g = null, host = null, data = null, raf = 0, visible = false, io = null, css = {};
  const view = { yaw: 0.36, pitch: 0.26, touched: false, drag: null, grow: 0, growStart: null };

  const hex = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec((h || '').trim()); return m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16)) : [160, 160, 170]; };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function readCss() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
    css = { ray: v('--ray', ''), /* CONTOUR: the colour of what is done */ signal: hex(v('--ray', '') || v('--signal', '#ff3b1d')), text: hex(v('--text', '#f5f5f2')), dim: v('--text-dim', '#71717a'), font: v('--font-mono', 'monospace') };
  }

  function mount(el, d) {
    if (!el || !d) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'pm3-canvas';
      g = canvas.getContext('2d');
      canvas.addEventListener('pointerdown', (e) => { view.drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch }; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', (e) => {
        if (!view.drag) return;
        view.touched = true;
        view.yaw = view.drag.yaw + (e.clientX - view.drag.x) * 0.008;
        view.pitch = Math.max(-0.9, Math.min(0.9, view.drag.pitch + (e.clientY - view.drag.y) * 0.006));
        kick();
      });
      const up = () => { view.drag = null; };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
      document.addEventListener('visibilitychange', kick);
      window.addEventListener('resize', kick);
    }
    data = d; readCss(); host = el;
    el.appendChild(canvas);
    if (io) io.disconnect();
    io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible && es[0].intersectionRatio > 0.3 && view.growStart == null) view.growStart = performance.now();
      kick();
    }, { threshold: [0, 0.3] });
    io.observe(el);
    if (reduced()) { view.grow = 1; view.growStart = 0; }
    kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  let S = 1, cx = 0, cy = 0, cyw = 1, syw = 0, cp = 1, sp = 0;
  function proj(x, y, z) {
    const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const f = DIST / (DIST - z2);
    return [cx + x1 * f * S, cy - y2 * f * S, z2];
  }

  function frame(now) {
    raf = 0;
    if (!host || !host.isConnected || !visible || document.hidden) return;
    const dpr = Math.min(2, devicePixelRatio || 1), w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); readCss(); }
    let busy = false;
    if (view.growStart != null && view.grow < 1) { view.grow = Math.min(1, (now - view.growStart) / 1600); busy = true; }
    if (!view.touched && !reduced() && !calm()) { view.yaw = 0.36 + Math.sin(now / 1000 * 0.3) * 0.22; busy = true; }
    cyw = Math.cos(view.yaw); syw = Math.sin(view.yaw); cp = Math.cos(view.pitch); sp = Math.sin(view.pitch);
    S = Math.min(w, h) / 2 / 1.75; cx = w / 2; cy = h / 2;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    draw();
    if (busy || view.drag) kick();
  }

  const ease = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  function draw() {
    const n = data.axes.length, ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    // the centre of the stack sits on the screen's centre
    const depth = FRONT + 7 * GAP, z0 = depth / 2;
    const ghost = !data.anyData;
    const vals = (arr, k) => arr.map((v) => Math.max(0, Math.min(100, v || 0)) / 100 * k);
    const ghostShape = data.axes.map((_, i) => 55 + 25 * Math.sin(i * 2.1));
    const pt = (i, v, z) => proj(Math.cos(ang(i)) * v, -Math.sin(ang(i)) * v, z);
    const poly = (vs, z) => vs.map((v, i) => pt(i, v, z));
    const path = (ps) => { g.beginPath(); ps.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };

    // layers: index 0 = PROGRESS (front), 1..8 = weeks newest → oldest; each grows in turn
    const layers = [];
    for (let w = 0; w < 8; w++) {
      const k = ease((view.grow * 1600 - (7 - w) * 90) / 700);
      const vs = ghost ? vals(ghostShape.map((v) => v * (0.92 - w * 0.06)), k) : vals(data.weeks[w], k);
      layers.push({ kind: 'week', w, z: z0 - FRONT - w * GAP, vs });
    }
    const kp = ease((view.grow * 1600 - 800) / 800);
    layers.push({ kind: 'progress', z: z0, vs: vals(ghost ? ghostShape : data.axes.map((a) => a.score), kp) });
    layers.forEach((L) => { L.zc = proj(0, 0, L.z)[2]; });
    layers.sort((a, b) => a.zc - b.zc);

    const rails = () => data.axes.forEach((a, i) => {
      const c = hex(css.ray || a.accent);
      const ps = [];
      for (let w = 7; w >= 0; w--) { const L = layers.find((x) => x.kind === 'week' && x.w === w); ps.push(pt(i, L.vs[i], L.z)); }
      g.beginPath(); ps.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.strokeStyle = rgba(c, ghost ? 0.25 : 0.7); g.lineWidth = 1.4; g.stroke();
    });
    const drawProgress = (L) => {
      // rings and spokes on the front face
      g.lineWidth = 1;
      [0.25, 0.5, 0.75, 1].forEach((r) => {
        g.beginPath();
        for (let s = 0; s <= 64; s++) { const a = (s / 64) * Math.PI * 2, p = proj(Math.cos(a) * r, Math.sin(a) * r, L.z); s ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
        g.strokeStyle = rgba(css.text, r === 1 ? 0.22 : 0.09); g.stroke();
      });
      data.axes.forEach((a, i) => {
        const o = pt(i, 0, L.z), e = pt(i, 1, L.z);
        g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(e[0], e[1]); g.strokeStyle = rgba(css.text, 0.12); g.stroke();
        const lp = pt(i, 1.2, L.z);
        g.fillStyle = css.ray || a.accent; g.font = `700 12px ${css.font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(a.name, lp[0], lp[1]);
      });
      const ps = poly(L.vs, L.z);
      path(ps);
      g.fillStyle = rgba(css.signal, ghost ? 0.06 : 0.2); g.fill();
      g.strokeStyle = rgba(css.signal, ghost ? 0.4 : 1); g.lineWidth = ghost ? 1 : 2;
      if (ghost) g.setLineDash([2, 4]);
      g.stroke(); g.setLineDash([]);
      if (!ghost) data.axes.forEach((a, i) => { const p = ps[i]; g.fillStyle = css.ray || a.accent; g.fillRect(p[0] - 3.5, p[1] - 3.5, 7, 7); });
    };
    let railsDone = false;
    layers.forEach((L) => {
      if (L.kind === 'progress') { if (!railsDone) { rails(); railsDone = true; } drawProgress(L); return; }
      const age = L.w / 7;
      path(poly(L.vs, L.z));
      g.fillStyle = rgba(css.text, (ghost ? 0.02 : 0.05) * (1 - age * 0.6)); g.fill();
      g.strokeStyle = rgba(css.text, (ghost ? 0.12 : L.w === 0 ? 0.6 : 0.32) * (1 - age * 0.65)); g.lineWidth = 1;
      g.stroke();
      // label the newest and the oldest week, at the bottom of their layer
      if (L.w === 0 || L.w === 7) {
        const p = proj(0, -1.08, L.z);
        g.fillStyle = css.dim; g.font = `11px ${css.font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(L.w === 0 ? 'THIS WEEK' : '8 WEEKS AGO', p[0], p[1]);
      }
    });
    if (!railsDone) rails();
  }

  window.paceMatrix3d = mount;
  window.paceMatrix3dState = () => ({ grow: +view.grow.toFixed(2), yaw: +view.yaw.toFixed(3), axes: data ? data.axes.length : 0 }); // for tests
})();
