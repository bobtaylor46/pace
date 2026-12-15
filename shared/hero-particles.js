/* PACE // HERO PARTICLES: the runner photo in the hub's hero as a 3D cloud of points (WebGL, no library).
 * Each cell of the baked grid (shared/hero-points.js) becomes a point; stronger cells are bigger, brighter and nearer, so it has depth.
 * - The cursor over the hero turns the cloud; with no cursor it sways slowly.
 * - It assembles from scattered points when the hub appears (after LOCK IN), and scatters as you scroll past it.
 * - Each SYSTEM STATUS heartbeat sends a small pulse through it (shared/hub.js calls paceHeroBeat).
 * - Hovering a category tile swarms the points into that category's photo, tinted its color, and back into the
 *   runner afterwards (shared/hub.js calls paceHeroMorph(id, accent) / paceHeroMorph(null); photos from shared/cat-photos.js).
 * Data: shared/hero-points.js. Falls back to the plain photo (CSS) without WebGL or with reduced motion.
 * shared/hub.js calls paceHeroMount(el) after each render; the same canvas moves into the new .hero-photo. */
(function () {
  'use strict';
  const P = window.PACE_HERO_POINTS;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let canvas = null, gl = null, prog = null, count = 0, U = {}, host = null, ok = null, raf = 0, visible = true;
  let runner = null, from = null, to = null, fromBuf = null, toBuf = null;
  const morph = { id: null, p: 1, tint: 0, tintFrom: 0, tintTo: 0, accent: [1, 1, 1], shapes: {}, want: undefined };
  const st = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, pointer: false, scatter: 1, intro: null, pulse: 0, color: [1, 1, 1], light: 0, colorAt: 0 };

  const VS = `
    attribute vec2 a_uv; attribute float a_lum; attribute float a_seed;
    attribute vec2 a_uv2; attribute float a_lum2; // the shape being morphed into
    uniform float u_ba, u_ia, u_s, u_cx, u_scatter, u_time, u_pulse, u_pr, u_depth, u_morph, u_fly;
    uniform vec2 u_rot;
    varying float v_a;
    void main() {
      // place like CSS background "cover" at 70% 50%: box height spans y -1..1, x spans -u_ba..u_ba
      vec2 uv = mix(a_uv, a_uv2, u_morph);
      float lum = mix(a_lum, a_lum2, u_morph);
      float x = (uv.x - 0.7) * 2.0 * u_ia * u_s + u_cx * u_ba;
      float y = -(uv.y - 0.5) * 2.0 * u_s;
      float z = (lum - 0.35) * u_depth;
      vec3 q = vec3(x, y, z);
      float r1 = fract(a_seed * 13.71), r2 = fract(a_seed * 71.37), ang = a_seed * 43.98;
      vec3 dir = normalize(vec3(cos(ang), sin(ang * 1.31), r1 * 2.0 - 1.0));
      q += dir * (u_scatter * 1.7 + u_fly * 0.5) * (0.5 + r2);
      q.z += sin(u_time * 1.4 + a_seed * 60.0) * 0.012;
      q *= 1.0 + u_pulse * 0.035 * (0.6 + a_lum);
      float cy = cos(u_rot.x), sy = sin(u_rot.x), cp = cos(u_rot.y), sp = sin(u_rot.y);
      q = vec3(cy * q.x + sy * q.z, q.y, -sy * q.x + cy * q.z);
      q = vec3(q.x, cp * q.y - sp * q.z, sp * q.y + cp * q.z);
      float persp = 3.0 / (3.0 - q.z);
      gl_Position = vec4(q.x * persp / u_ba, q.y * persp, 0.0, 1.0);
      gl_PointSize = u_pr * (0.9 + lum * 2.1) * persp * (1.0 + u_scatter * 0.8);
      float l = clamp((lum - 0.5) * 1.2 + 0.5, 0.0, 1.0) * 0.85;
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
    // Three buffers: each point's seed (fixed), the shape it is leaving (a_uv, a_lum) and the shape it is going to (a_uv2, a_lum2).
    runner = new Float32Array(count * 3); const seeds = new Float32Array(count);
    for (let k = 0; k < count; k++) { runner.set([data[k * 4], data[k * 4 + 1], data[k * 4 + 2]], k * 3); seeds[k] = data[k * 4 + 3]; }
    from = runner.slice(); to = runner.slice();
    const attr = (arr, specs, dynamic) => {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      const stride = specs.reduce((a, x) => a + x[1], 0) * 4; let off = 0;
      specs.forEach(([n, size]) => { const loc = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); off += size * 4; });
      return b;
    };
    attr(seeds, [['a_seed', 1]], false);
    fromBuf = attr(from, [['a_uv', 2], ['a_lum', 1]], true);
    toBuf = attr(to, [['a_uv2', 2], ['a_lum2', 1]], true);
    ['u_ba', 'u_ia', 'u_s', 'u_cx', 'u_scatter', 'u_time', 'u_pulse', 'u_pr', 'u_depth', 'u_rot', 'u_color', 'u_morph', 'u_fly'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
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
    if (morph.p < 1) morph.p = Math.min(1, morph.p + dt / 1.5);
    const mk = morph.p * morph.p * (3 - 2 * morph.p);
    morph.tint = morph.tintFrom + (morph.tintTo - morph.tintFrom) * mk;
    const col = st.color.map((v, k) => v + (morph.accent[k] - v) * morph.tint * 0.75);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (st.light) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
    const ba = w / h, ia = P.aspect;
    // data-fit="contain" (a wide stage): the whole picture, its subject (P.focus, 0–1 across) in the middle;
    // otherwise "cover" at 70% 50%, like the CSS photo
    const contain = host.dataset.fit === 'contain', fs = 0.92, focus = P.focus != null ? P.focus : 0.5;
    gl.uniform1f(U.u_ba, ba); gl.uniform1f(U.u_ia, ia); gl.uniform1f(U.u_s, contain ? fs : Math.max(ba / ia, 1));
    gl.uniform1f(U.u_cx, contain ? (0.7 - focus) * 2 * ia * fs / ba : 0.4);
    if (contain) { // tell the CSS where the picture sits (CSS px), so its edges can fade: centre x and half-width
      const cw = host.clientWidth, chh = host.clientHeight, half = ia * fs * chh / 2;
      const fx = Math.round(cw / 2 + (0.5 - focus) * ia * fs * chh), fr = Math.round(half);
      if (host._fit !== fx + ':' + fr) { host._fit = fx + ':' + fr; host.style.setProperty('--fit-x', fx + 'px'); host.style.setProperty('--fit-r', fr + 'px'); }
    }
    gl.uniform1f(U.u_scatter, st.scatter); gl.uniform1f(U.u_time, tt); gl.uniform1f(U.u_pulse, st.pulse);
    gl.uniform1f(U.u_pr, h / 420 * 1.15); gl.uniform1f(U.u_depth, 0.55);
    gl.uniform2f(U.u_rot, st.yaw, st.pitch); gl.uniform3fv(U.u_color, col);
    gl.uniform1f(U.u_morph, mk); gl.uniform1f(U.u_fly, Math.sin(Math.PI * morph.p));
    gl.drawArrays(gl.POINTS, 0, count);
    loop();
  }

  // A category photo as a point shape with exactly `count` points: brightness picks the spots (as for the runner),
  // then points are drawn from those spots at random, so they fly to new places when the shape changes.
  function catShape(id) {
    if (morph.shapes[id]) return Promise.resolve(morph.shapes[id]);
    const ph = window.PACE_CAT_PHOTOS && window.PACE_CAT_PHOTOS[id];
    if (!ph) return Promise.resolve(null);
    const im = new Image(); im.src = ph.jpg;
    return im.decode().then(() => {
      const W = 180, H = Math.round(W * ph.h / ph.w), c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, W, H);
      const px = g.getImageData(0, 0, W, H).data, spots = [];
      let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const k = (j * W + i) * 4, l = (0.2126 * px[k] + 0.7152 * px[k + 1] + 0.0722 * px[k + 2]) / 255;
        if (l >= 0.1 && rand() <= 0.35 + l) spots.push(i, j, l);
      }
      const out = new Float32Array(count * 3), n = spots.length / 3;
      for (let k = 0; k < count && n; k++) {
        const s = Math.floor(rand() * n) * 3;
        // centred in the box (the runner sits at 70% across, these at 50%), jittered inside the cell
        out.set([(spots[s] + rand()) / W + 0.2, (spots[s + 1] + rand()) / H, spots[s + 2]], k * 3);
      }
      return (morph.shapes[id] = n ? out : null);
    }).catch(() => null);
  }
  function morphTo(id, accentHex) {
    if (!init() || !runner) return;
    morph.want = id;
    if (id === morph.id) return;
    (id ? catShape(id) : Promise.resolve(runner)).then((shape) => {
      if (!shape || morph.want !== id || id === morph.id) return;
      // start from wherever the points are now
      const mk = morph.p * morph.p * (3 - 2 * morph.p);
      for (let k = 0; k < from.length; k++) from[k] += (to[k] - from[k]) * mk;
      to.set(shape);
      gl.bindBuffer(gl.ARRAY_BUFFER, fromBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, from);
      gl.bindBuffer(gl.ARRAY_BUFFER, toBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, to);
      morph.tintFrom = morph.tint; morph.tintTo = id ? 1 : 0;
      if (id) { const m = /^#?([0-9a-f]{6})$/i.exec(accentHex || ''); morph.accent = m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16) / 255) : [1, 1, 1]; }
      morph.id = id; morph.p = 0;
      loop();
    });
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); loop(); } });
  window.paceHeroMount = mount;
  window.paceHeroBeat = () => { st.pulse = 1; };
  window.paceHeroMorph = morphTo;
  window.paceHeroState = () => ({ ok, count, scatter: +st.scatter.toFixed(3), yaw: +st.yaw.toFixed(3), intro: st.intro, morph: morph.id, p: +morph.p.toFixed(2) }); // for tests
})();
