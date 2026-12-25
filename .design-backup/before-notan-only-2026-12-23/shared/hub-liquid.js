/* PACE // LIQUID PHOTO: the header photo of an opened category, drawn as liquid (WebGL, no library).
 * - Moving the cursor over it sends out ripples and smears the picture along the cursor's path, like a finger in water.
 * - When the category opens, the photo pours in from above; scrolling the category's labs makes it melt downward
 *   into the cards below (column by column, in uneven drips).
 * Photos from shared/cat-photos.js. Off (the plain photo stays) without WebGL or with reduced motion.
 * shared/hub.js calls paceLiquid(headerEl, categoryId) when a category opens, and paceLiquid(null) when it closes. */
(function () {
  'use strict';
  const PH = window.PACE_CAT_PHOTOS;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 16; // ripples remembered at once
  let canvas = null, gl = null, U = {}, ok = null, head = null, cat = null, raf = 0, openAt = 0, wasOpen = false;
  const tex = {};
  const drops = []; // { x, y (0–1 in the header), t (s), vx, vy, w }
  let lastMove = null;

  const VS = `attribute vec2 a_p; varying vec2 v_uv; void main() { v_uv = a_p * 0.5 + 0.5; v_uv.y = 1.0 - v_uv.y; gl_Position = vec4(a_p, 0.0, 1.0); }`;
  const FS = `
    precision mediump float;
    uniform sampler2D u_img;
    uniform vec2 u_cover;
    uniform float u_melt, u_aspect;
    uniform vec4 u_drops[${N}]; // x, y, age (s), strength
    uniform vec2 u_vel[${N}];
    varying vec2 v_uv;
    float hash(float n) { return fract(sin(n) * 43758.5453); }
    float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
    void main() {
      vec2 p = v_uv, off = vec2(0.0);
      for (int i = 0; i < ${N}; i++) {
        vec4 d = u_drops[i];
        if (d.w <= 0.0) continue;
        vec2 dv = (p - d.xy) * vec2(u_aspect, 1.0);
        float dist = length(dv), age = d.z, rad = age * 0.5;
        float ring = sin((dist - rad) * 60.0) * exp(-abs(dist - rad) * 16.0) * exp(-age * 2.0);
        off += normalize(dv + 1e-5) / vec2(u_aspect, 1.0) * ring * 0.022 * d.w;
        off -= u_vel[i] * exp(-dist * dist / 0.012) * exp(-age * 2.0) * d.w * 1.6;   // the smear behind the cursor
      }
      // melting: each column slides down by its own amount, so the top edge drips
      float drip = u_melt * (0.35 + 0.65 * noise(p.x * 13.0 + 3.0)) * (0.7 + 0.3 * noise(p.x * 41.0));
      vec2 q = p + off;
      q.y -= drip * 1.15;
      float a = smoothstep(-0.02, 0.0, q.y);
      vec2 uv = (q - 0.5) * u_cover + 0.5;
      vec3 c = texture2D(u_img, clamp(uv, 0.001, 0.999)).rgb;
      c = ((c - 0.5) * 1.05 + 0.5) * 0.7; // the header photo's look: contrast(1.05) brightness(.7)
      gl_FragColor = vec4(c * a, a);
    }`;

  function init() {
    if (ok !== null) return ok;
    ok = false;
    if (!PH || reduced()) return false;
    canvas = document.createElement('canvas');
    canvas.className = 'cv-liquid';
    canvas.setAttribute('aria-hidden', 'true');
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { console.warn('PACE liquid photo off:', e.message); return false; }
    gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['u_img', 'u_cover', 'u_melt', 'u_aspect', 'u_drops', 'u_vel'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    gl.uniform1i(U.u_img, 0);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', () => { lastMove = null; });
    ok = true;
    return true;
  }

  function load(id) {
    if (tex[id]) return Promise.resolve(tex[id]);
    const ph = PH[id];
    if (!ph) return Promise.resolve(null);
    const im = new Image(); im.src = ph.jpg;
    return im.decode().then(() => {
      if (tex[id]) return tex[id];
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      return (tex[id] = { t, aspect: ph.w / ph.h });
    }).catch(() => null);
  }

  function onMove(e) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, now = performance.now() / 1000;
    if (lastMove && now - lastMove.t < 0.035) return;
    const vx = lastMove ? Math.max(-0.08, Math.min(0.08, (x - lastMove.x) * 0.6)) : 0, vy = lastMove ? Math.max(-0.08, Math.min(0.08, (y - lastMove.y) * 0.6)) : 0;
    drops.push({ x, y, t: now, vx, vy, w: lastMove ? Math.min(1, 0.35 + Math.hypot(x - lastMove.x, y - lastMove.y) * 12) : 0.6 });
    if (drops.length > N) drops.shift();
    lastMove = { x, y, t: now };
    kick();
  }

  function show(el, id) {
    if (!el) { wasOpen = false; head = null; return; }
    if (!init()) return;
    const fresh = !wasOpen || id !== cat;
    head = el; cat = id; wasOpen = true;
    const img = el.querySelector('.cv-img');
    if (img) img.after(canvas); else el.prepend(canvas);
    el.classList.remove('liquid-on');
    if (fresh) { openAt = performance.now(); drops.length = 0; }
    load(id).then(() => kick());
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (!head || !head.isConnected) return;
    const T = tex[cat];
    if (!T) return;
    const dpr = Math.min(2, devicePixelRatio || 1), w = head.clientWidth, h = head.clientHeight;
    const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    // melt: pouring in for the first .9 s, then following the panel's scroll
    const pour = Math.max(0, 1 - (now - openAt) / 900), pourK = pour * pour * (3 - 2 * pour);
    const panel = head.closest('.cv-panel');
    const scrollK = panel ? Math.max(0, Math.min(1, panel.scrollTop / (h * 0.85))) : 0;
    const melt = Math.max(pourK, scrollK);
    const t = now / 1000, D = new Float32Array(N * 4), V = new Float32Array(N * 2);
    let alive = false;
    drops.forEach((d, i) => {
      const age = t - d.t;
      if (age > 2.5) return;
      alive = true;
      D.set([d.x, d.y, age, d.w], i * 4); V.set([d.vx, d.vy], i * 2);
    });
    const ba = w / h, zoom = 0.94;
    const cover = ba > T.aspect ? [zoom, zoom * T.aspect / ba] : [zoom * ba / T.aspect, zoom];
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.t);
    gl.uniform2f(U.u_cover, cover[0], cover[1]); gl.uniform1f(U.u_melt, melt); gl.uniform1f(U.u_aspect, ba);
    gl.uniform4fv(U.u_drops, D); gl.uniform2fv(U.u_vel, V);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    head.classList.add('liquid-on');
    if (alive || pour > 0) kick();
  }
  // keep melting while the panel scrolls
  document.addEventListener('scroll', (e) => { if (head && e.target && e.target.classList && e.target.classList.contains('cv-panel')) kick(); }, true);

  window.paceLiquid = show;
  window.paceLiquidState = () => ({ ok, cat, on: !!(head && head.classList.contains('liquid-on')), drops: drops.length }); // for tests
})();
