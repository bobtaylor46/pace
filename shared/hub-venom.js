/* PACE // VENOM BUTTON: when the cursor comes near the hero's main button (START / RESUME), the button grows
 * tendrils in its own color that reach out and grab the cursor, and the button itself leans toward it.
 * They let go and pull back in when the cursor moves away, or once it is on the button.
 * Canvas 2D over the hero card (it never takes clicks). Off with reduced motion or on touch screens.
 * shared/hub.js calls paceVenom(heroCard) after each render. */
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RANGE = 240; // px from the button's edge at which the tendrils start reaching
  let canvas = null, g = null, card = null, btn = null, raf = 0;
  const st = { x: -1e4, y: -1e4, reach: 0, lean: [0, 0], color: '#ff3b1d', strands: [] };

  for (let i = 0; i < 9; i++) {
    st.strands.push({ along: Math.random(), side: Math.random() < 0.6 ? 0 : 1, w: 3 + Math.random() * 4, ph: Math.random() * 6.28, sp: 0.8 + Math.random() * 1.4, off: [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14], lag: Math.random() * 0.25 });
  }

  function mount(el) {
    if (!el || reduced() || !matchMedia('(hover: hover)').matches) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'venom-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      g = canvas.getContext('2d');
      window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { st.x = e.clientX; st.y = e.clientY; kick(); } }, { passive: true });
      document.addEventListener('pointerleave', () => { st.x = st.y = -1e4; kick(); });
      window.addEventListener('scroll', kick, { passive: true });
    }
    card = el;
    btn = el.querySelector('.hero-cta-row .btn-primary');
    el.appendChild(canvas);
    st.color = getComputedStyle(document.documentElement).getPropertyValue('--signal').trim() || '#ff3b1d';
    kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  // a point on the button's outline: side 0 = right half of the top/bottom edges and the right end, side 1 = top edge
  function anchor(b, s) {
    if (s.side === 1) return [b.left + b.width * (0.25 + 0.7 * s.along), b.top + 2];
    const t = s.along;
    return t < 0.5 ? [b.right - 2, b.top + b.height * (0.15 + 1.4 * t)] : [b.left + b.width * (0.4 + 0.6 * (t - 0.5) * 2), b.bottom - 2];
  }

  let last = performance.now();
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!card || !card.isConnected || !btn) return;
    const cr = card.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(cr.width * dpr) || canvas.height !== Math.round(cr.height * dpr)) { canvas.width = Math.round(cr.width * dpr); canvas.height = Math.round(cr.height * dpr); }
    // distance from the cursor to the button's box
    const dx = Math.max(b.left - st.x, 0, st.x - b.right), dy = Math.max(b.top - st.y, 0, st.y - b.bottom), d = Math.hypot(dx, dy);
    const on = d === 0, want = !on && d < RANGE ? 1 : 0;
    st.reach += (want - st.reach) * Math.min(1, dt * (want ? 5 : 7));
    // the button leans toward the cursor
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const lean = want ? [(st.x - cx) * 0.06, (st.y - cy) * 0.06] : [0, 0];
    st.lean = st.lean.map((v, k) => v + (lean[k] - v) * Math.min(1, dt * 8));
    btn.style.transform = Math.abs(st.lean[0]) + Math.abs(st.lean[1]) > 0.2 ? `translate(${st.lean[0].toFixed(1)}px, ${st.lean[1].toFixed(1)}px)` : '';
    g.setTransform(dpr, 0, 0, dpr, -cr.left * dpr, -cr.top * dpr);
    g.clearRect(cr.left, cr.top, cr.width, cr.height);
    if (st.reach > 0.01) draw(b, now / 1000, cr);
    if (st.reach > 0.01 || Math.abs(st.lean[0]) + Math.abs(st.lean[1]) > 0.2) kick();
  }

  function draw(b, t) {
    g.fillStyle = st.color;
    st.strands.forEach((s) => {
      const r = Math.max(0, Math.min(1, (st.reach - s.lag) / (1 - s.lag)));
      if (r <= 0) return;
      const A = anchor(b, s);
      const T = [st.x + s.off[0], st.y + s.off[1]];
      const tip = [A[0] + (T[0] - A[0]) * r, A[1] + (T[1] - A[1]) * r];
      const vx = tip[0] - A[0], vy = tip[1] - A[1], L = Math.hypot(vx, vy) || 1, nx = -vy / L, ny = vx / L;
      // two wobbling control points make each strand curl like something alive
      const wob = (k) => Math.sin(t * s.sp * 2.2 + s.ph + k) * L * 0.16;
      const c1 = [A[0] + vx * 0.3 + nx * wob(0) + 30 * (s.side ? 0 : 1), A[1] + vy * 0.3 + ny * wob(0) - 30 * s.side];
      const c2 = [A[0] + vx * 0.7 + nx * wob(2), A[1] + vy * 0.7 + ny * wob(2)];
      const P = (u) => { const a = 1 - u; return [a * a * a * A[0] + 3 * a * a * u * c1[0] + 3 * a * u * u * c2[0] + u * u * u * tip[0], a * a * a * A[1] + 3 * a * a * u * c1[1] + 3 * a * u * u * c2[1] + u * u * u * tip[1]]; };
      // a filled ribbon: thick at the button, thin at the tip
      const N = 22, left = [], right = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, p = P(u), q = P(Math.min(1, u + 0.02)), p0 = P(Math.max(0, u - 0.02));
        const tx = q[0] - p0[0], ty = q[1] - p0[1], tl = Math.hypot(tx, ty) || 1;
        const w = (s.w * (1 - u) * (1 - u) + 0.8) * (0.6 + 0.4 * r);
        left.push([p[0] - (ty / tl) * w, p[1] + (tx / tl) * w]); right.push([p[0] + (ty / tl) * w, p[1] - (tx / tl) * w]);
      }
      g.beginPath();
      left.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
      g.closePath(); g.fill();
      // a little knot where it grips
      if (r > 0.9) { g.beginPath(); g.arc(tip[0], tip[1], 2.2, 0, Math.PI * 2); g.fill(); }
    });
  }

  window.paceVenom = mount;
  window.paceVenomState = () => ({ reach: +st.reach.toFixed(2), lean: st.lean.map((v) => +v.toFixed(1)), btn: !!btn }); // for tests
})();
