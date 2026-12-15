/* PACE // HERO PARTICLES: the runner photo in the hub's hero as a 3D cloud of points (WebGL, no library).
 * Each bright spot of the photo becomes a point; brighter points sit nearer, so the picture has depth.
 * - The cursor over the hero turns the cloud; with no cursor it sways slowly.
 * - It assembles from scattered points when the hub appears (after LOCK IN), and scatters as you scroll past it.
 * - Each SYSTEM STATUS heartbeat sends a small pulse through it (shared/hub.js calls paceHeroBeat).
 * Data: shared/hero-points.js. Falls back to the plain photo (CSS) without WebGL or with reduced motion.
 * shared/hub.js calls paceHeroMount(el) after each render; the same canvas moves into the new .hero-photo. */
(function () {
  'use strict';
  const P = window.PACE_HERO_POINTS;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let canvas = null, gl = null, prog = null, count = 0, U = {}, host = null, ok = null, raf = 0, visible = true;
  const st = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, pointer: false, scatter: 1, intro: null, pulse: 0, color: [1, 1, 1], light: 0, colorAt: 0 };

  const VS = `
    attribute vec2 a_uv; attribute float a_lum; attribute float a_seed;
    uniform float u_ba, u_ia, u_s, u_scatter, u_time, u_pulse, u_pr, u_depth;
    uniform vec2 u_rot;
    varying float v_a;
    void main() {
      // place like CSS background "cover" at 70% 50%: box height spans y -1..1, x spans -u_ba..u_ba
      float x = (a_uv.x - 0.7) * 2.0 * u_ia * u_s + 0.4 * u_ba;
      float y = -(a_uv.y - 0.5) * 2.0 * u_s;
      float z = (a_lum - 0.35) * u_depth;
      vec3 q = vec3(x, y, z);
      float r1 = fract(a_seed * 13.71), r2 = fract(a_seed * 71.37), ang = a_seed * 43.98;
      vec3 dir = normalize(vec3(cos(ang), sin(ang * 1.31), r1 * 2.0 - 1.0));
      q += dir * u_scatter * (0.5 + r2) * 1.7;
      q.z += sin(u_time * 1.4 + a_seed * 60.0) * 0.012;
      q *= 1.0 + u_pulse * 0.035 * (0.6 + a_lum);
      float cy = cos(u_rot.x), sy = sin(u_rot.x), cp = cos(u_rot.y), sp = sin(u_rot.y);
      q = vec3(cy * q.x + sy * q.z, q.y, -sy * q.x + cy * q.z);
      q = vec3(q.x, cp * q.y - sp * q.z, sp * q.y + cp * q.z);
      float persp = 3.0 / (3.0 - q.z);
      gl_Position = vec4(q.x * persp / u_ba, q.y * persp, 0.0, 1.0);
      gl_PointSize = u_pr * (0.9 + a_lum * 2.1) * persp * (1.0 + u_scatter * 0.8);
      float l = clamp((a_lum - 0.5) * 1.2 + 0.5, 0.0, 1.0) * 0.85;
      v_a = l * (1.0 - u_scatter * 0.75);
    }`;
  const FS = `
    precision mediump float;
    uniform vec3 u_color;
    varying float v_a;
    void main() {
      vec2 d = gl_PointCoord - 0.5; float r = dot(d, d);
      if (r > 0.25) discard;
      float a = v_a * smoothstep(0.25, 0.05, r);
      gl_FragColor = vec4(u_color * a, a); // premultiplied: added up on dark themes, layered on light ones
    }`;

  function init() {
    if (ok !== null) return ok;
    ok = false;
    if (!P || reduced()) return false;
    canvas = document.createElement('canvas');
    canvas.className = 'hero-pc';
    canvas.setAttribute('aria-hidden', 'true');
    gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { console.warn('PACE hero particles off:', e.message); return false; }
    gl.useProgram(prog);
    // One point per grid cell bright enough to see; jittered inside its cell so it doesn't read as a grid.
    const raw = atob(P.lum), W = P.w, H = P.h, data = [];
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const l = raw.charCodeAt(j * W + i) / 255;
      if (l < 0.1 || rand() > 0.35 + l) continue;
      data.push((i + rand()) / W, (j + rand()) / H, l, rand());
    }
    count = data.length / 4;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    [['a_uv', 2, 0], ['a_lum', 1, 8], ['a_seed', 1, 12]].forEach(([n, size, off]) => { const loc = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 16, off); });
    ['u_ba', 'u_ia', 'u_s', 'u_scatter', 'u_time', 'u_pulse', 'u_pr', 'u_depth', 'u_rot', 'u_color'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.BLEND);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', () => { st.pointer = false; });
    if ('IntersectionObserver' in window) { visible = false; }
    ok = true;
    return true;
  }

  function onMove(e) {
    if (!host) return;
    const card = host.closest('.hero-card') || host, r = card.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
    st.pointer = mx >= 0 && mx <= 1 && my >= 0 && my <= 1;
    if (st.pointer) { st.tYaw = (mx - 0.35) * 0.9; st.tPitch = (my - 0.5) * 0.5; }
  }

  function readColor(now) {
    if (now - st.colorAt < 1000) return;
    st.colorAt = now;
    const cs = getComputedStyle(document.documentElement);
    st.light = document.documentElement.getAttribute('data-pace-mode') === 'light' ? 1 : 0;
    const v = (cs.getPropertyValue('--text') || '').trim(), m = v.match(/^#([0-9a-f]{6})$/i);
    st.color = st.light ? (m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16) / 255) : [0.1, 0.1, 0.1]) : [0.96, 0.96, 0.94];
  }

  let io = null;
  function mount(el) {
    if (!el || !init()) return;
    host = el;
    el.appendChild(canvas);
    el.classList.add('pc-on');
    if ('IntersectionObserver' in window) {
      if (io) io.disconnect();
      io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) loop(); }, { threshold: 0 });
      io.observe(el);
    }
    if (st.intro == null) st.intro = 0; // assemble on first show (waits for LOCK IN to clear)
    loop();
  }

  let t0 = performance.now(), last = t0;
  function loop() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (!host || !host.isConnected || !visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const w = Math.round(host.clientWidth * Math.min(2, devicePixelRatio || 1)), h = Math.round(host.clientHeight * Math.min(2, devicePixelRatio || 1));
    if (!w || !h) { loop(); return; }
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    readColor(now);
    // intro: hold scattered behind the LOCK IN screen, then assemble over ~1.6 s
    const locked = document.documentElement.classList.contains('lockin-open');
    if (!locked && st.intro != null && st.intro < 1) st.intro = Math.min(1, st.intro + dt / 1.6);
    const introK = st.intro == null ? 1 : 1 - Math.pow(1 - st.intro, 3);
    // scroll: scatter as the hero leaves the top of the screen
    const r = (host.closest('.hero-card') || host).getBoundingClientRect();
    const sc = Math.max(0, Math.min(1, -r.top / (r.height * 0.85)));
    const target = Math.max(1 - introK, sc * sc * (3 - 2 * sc));
    st.scatter += (target - st.scatter) * Math.min(1, dt * 7);
    // rotation: follow the cursor; sway when it's elsewhere
    const tt = (now - t0) / 1000;
    const ty = st.pointer ? st.tYaw : Math.sin(tt * 0.23) * 0.16, tp = st.pointer ? st.tPitch : Math.sin(tt * 0.17) * 0.05;
    st.yaw += (ty - st.yaw) * Math.min(1, dt * 3); st.pitch += (tp - st.pitch) * Math.min(1, dt * 3);
    st.pulse *= Math.exp(-dt * 6);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (st.light) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
    const ba = w / h, ia = P.aspect;
    gl.uniform1f(U.u_ba, ba); gl.uniform1f(U.u_ia, ia); gl.uniform1f(U.u_s, Math.max(ba / ia, 1));
    gl.uniform1f(U.u_scatter, st.scatter); gl.uniform1f(U.u_time, tt); gl.uniform1f(U.u_pulse, st.pulse);
    gl.uniform1f(U.u_pr, h / 420 * 1.15); gl.uniform1f(U.u_depth, 0.55);
    gl.uniform2f(U.u_rot, st.yaw, st.pitch); gl.uniform3fv(U.u_color, st.color);
    gl.drawArrays(gl.POINTS, 0, count);
    loop();
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); loop(); } });
  window.paceHeroMount = mount;
  window.paceHeroBeat = () => { st.pulse = 1; };
  window.paceHeroState = () => ({ ok, count, scatter: +st.scatter.toFixed(3), yaw: +st.yaw.toFixed(3), intro: st.intro }); // for tests
})();
