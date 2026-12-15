/* PACE // DITHER HALO: a corona of tiny dots around the SYSTEM STATUS ring (halftone: bigger dots where it is brighter).
 * It turns slowly, swells with each heartbeat, brightens and parts around the cursor, and as you scroll the hero away
 * it bursts outward into streaks of light; scrolling back gathers it in again. More progress, a wider corona.
 * Canvas 2D behind the ring. A still corona with reduced motion.
 * shared/hub.js calls paceDither(ringEl, progress 0–100) after each render and paceDitherBeat() on each beat. */
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calm = () => document.documentElement.classList.contains('motion-calm'); // MOTION: CALM in the hub sidebar
  const GAP = 6; // px between dot centres
  let canvas = null, g = null, ring = null, raf = 0, visible = false, io = null, dots = [], size = 0, color = [245, 245, 242];
  const st = { pct: 0, pulse: 0, burst: 0, mx: -1e4, my: -1e4 };

  function build() {
    // a square grid of dots, each with its own random length for the burst and a fixed angle/radius
    dots = [];
    const half = size / 2;
    let seed = 3; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = GAP / 2; y < size; y += GAP) for (let x = GAP / 2; x < size; x += GAP) {
      const dx = x - half, dy = y - half, r = Math.hypot(dx, dy);
      if (r < size * 0.25 || r > half) continue;
      dots.push({ x, y, r, a: Math.atan2(dy, dx), k: 0.4 + rand() * 1.2, j: rand() });
    }
  }

  function mount(el, pct) {
    if (!el) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'dither-halo';
      canvas.setAttribute('aria-hidden', 'true');
      g = canvas.getContext('2d');
      window.addEventListener('scroll', kick, { passive: true });
      window.addEventListener('pointermove', (e) => { st.mx = e.clientX; st.my = e.clientY; if (visible) kick(); }, { passive: true });
      document.addEventListener('visibilitychange', kick);
    }
    ring = el; st.pct = pct || 0;
    el.prepend(canvas);
    const cs = getComputedStyle(document.documentElement), t = (cs.getPropertyValue('--text') || '').trim(), m = /^#([0-9a-f]{6})$/i.exec(t);
    color = m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16)) : [245, 245, 242];
    if (io) io.disconnect();
    io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); });
    io.observe(el);
    kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  let last = performance.now();
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!ring || !ring.isConnected || !visible || document.hidden) return;
    const box = ring.getBoundingClientRect();
    const s = Math.round(box.width * 1.9);
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (s !== size) { size = s; canvas.width = Math.round(s * dpr); canvas.height = Math.round(s * dpr); build(); }
    // burst: complete by the time the ring's centre has scrolled up to the top of the window
    const card = ring.closest('.hero-card') || ring, cr = card.getBoundingClientRect();
    const span = Math.max(80, (box.top + box.height / 2 - cr.top) * 0.85);
    const target = Math.max(0, Math.min(1, -cr.top / span));
    st.burst += (target - st.burst) * Math.min(1, dt * 6);
    st.pulse *= Math.exp(-dt * 4);
    const t = reduced() || calm() ? 0 : now / 1000; // CALM: the rays hold still; cursor, beat and scroll still move it
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    const half = size / 2, R0 = box.width * 0.47;       // the ring's outer edge
    const reach = R0 * (0.32 + 0.5 * Math.min(1, st.pct / 100) + 0.12 * st.pulse); // how far the corona spreads
    // the cursor in canvas coordinates (the canvas is centred on the ring)
    const ox = box.left + box.width / 2 - half, oy = box.top + box.height / 2 - half;
    const mx = st.mx - ox, my = st.my - oy;
    const b = st.burst, bb = b * b * (3 - 2 * b);
    g.fillStyle = `rgb(${color})`; g.strokeStyle = `rgb(${color})`;
    const dotsPath = new Path2D(), streaks = new Path2D();
    for (const d of dots) {
      const out = (d.r - R0) / reach;                  // 0 at the ring, 1 at the corona's edge
      if (out < -0.1) continue;
      // brightness: falls off away from the ring, with slow-turning rays
      const rays = 0.55 + 0.25 * Math.sin(d.a * 7 + t * 0.35) + 0.2 * Math.sin(d.a * 13 - t * 0.6 + 1.3);
      let v = Math.exp(-Math.max(0, out) * 2.4) * rays * (1 + st.pulse * 0.6);
      if (out < 0) v *= (out + 0.1) * 10;
      // the cursor lights up and pushes the dots near it
      const cdx = d.x - mx, cdy = d.y - my, cd = Math.hypot(cdx, cdy);
      let px = d.x, py = d.y;
      if (cd < 60) { const f = (1 - cd / 60); v += f * 0.6; px += (cdx / (cd || 1)) * f * 10; py += (cdy / (cd || 1)) * f * 10; }
      v = Math.min(1, v * (1 + bb * 1.5));
      if (v < 0.06) continue;
      const rr = (GAP / 2) * Math.sqrt(v) * 0.95;
      if (bb > 0.02) {
        // burst: the dot flies outward, trailing a streak
        const fly = bb * d.k * size * 0.45 * (0.4 + Math.max(0, out));
        const ex = px + Math.cos(d.a) * fly, ey = py + Math.sin(d.a) * fly;
        streaks.moveTo(px + Math.cos(d.a) * fly * 0.35, py + Math.sin(d.a) * fly * 0.35); streaks.lineTo(ex, ey);
      } else {
        dotsPath.moveTo(px + rr, py); dotsPath.arc(px, py, rr, 0, Math.PI * 2);
      }
    }
    g.globalAlpha = 0.6; g.fill(dotsPath);
    if (bb > 0.02) { g.globalAlpha = Math.min(0.9, 0.35 + bb); g.lineWidth = 1.2; g.lineCap = 'round'; g.stroke(streaks); }
    g.globalAlpha = 1;
    if (!(reduced() || calm()) || Math.abs(target - st.burst) > 0.002 || st.pulse > 0.01) kick();
  }

  window.paceDither = mount;
  window.paceDitherBeat = () => { st.pulse = 1; kick(); };
  window.paceDitherState = () => ({ dots: dots.length, burst: +st.burst.toFixed(2), size }); // for tests
})();
