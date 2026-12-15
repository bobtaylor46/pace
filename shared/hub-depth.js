/* PACE // DEPTH PHOTO: the open category tile's photo drawn in depth (WebGL, no library).
 * Each photo has a depth map (shared/cat-photos.js, estimated: sharp detail and the bottom of the frame are near).
 * Moving the cursor over the tile shifts near parts of the photo more than far ones, so the picture itself turns a little
 * in 3D, instead of sliding as one flat layer. With no cursor on it, it drifts slowly. The tile's tilt and text layers
 * (shared/hub.css, shared/hub.js) still apply on top.
 * shared/hub.js calls paceDepth(tile) whenever a tile opens and after each render; the same canvas moves into it.
 * Off (the plain CSS photo stays) without WebGL, without the baked photos, or with reduced motion. */
(function () {
  'use strict';
  const PH = window.PACE_CAT_PHOTOS;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calm = () => document.documentElement.classList.contains('motion-calm'); // MOTION: CALM in the hub sidebar
  let canvas = null, gl = null, prog = null, U = {}, ok = null, tile = null, cat = null, raf = 0, io = null, visible = false;
  const tex = {}; // id → { img, dep, aspect } once loaded
  const m = { x: 0, y: 0 };

  const VS = `attribute vec2 a_p; varying vec2 v_uv; void main() { v_uv = a_p * 0.5 + 0.5; v_uv.y = 1.0 - v_uv.y; gl_Position = vec4(a_p, 0.0, 1.0); }`;
  const FS = `
    precision mediump float;
    uniform sampler2D u_img, u_dep;
    uniform vec2 u_cover, u_m;
    uniform float u_k;
    varying vec2 v_uv;
    void main() {
      vec2 uv = (v_uv - 0.5) * u_cover + 0.5;
      // near (depth 1) moves against the far background; one refinement step keeps edges from tearing
      float d = texture2D(u_dep, uv).r;
      vec2 p = uv - u_m * (d - 0.45) * u_k;
      d = texture2D(u_dep, p).r;
      p = uv - u_m * (d - 0.45) * u_k;
      vec3 c = texture2D(u_img, clamp(p, 0.001, 0.999)).rgb;
      c = ((c - 0.5) * 1.05 + 0.5) * 0.8; // the open tile's photo look: contrast(1.05) brightness(.8)
      gl_FragColor = vec4(c, 1.0);
    }`;

  function init() {
    if (ok !== null) return ok;
    ok = false;
    if (!PH || reduced()) return false;
    canvas = document.createElement('canvas');
    canvas.className = 'cat-depth';
    canvas.setAttribute('aria-hidden', 'true');
    gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { console.warn('PACE depth photo off:', e.message); return false; }
    gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['u_img', 'u_dep', 'u_cover', 'u_m', 'u_k'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    gl.uniform1i(U.u_img, 0); gl.uniform1i(U.u_dep, 1);
    document.addEventListener('visibilitychange', kick);
    document.addEventListener('pointermove', () => { if (visible) kick(); }, { passive: true }); // CALM stops the loop when still
    ok = true;
    return true;
  }

  function texture(unit, setup) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    setup();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function load(id) {
    if (tex[id]) return Promise.resolve(tex[id]);
    const ph = PH[id];
    if (!ph) return Promise.resolve(null);
    const im = new Image(); im.src = ph.jpg;
    return im.decode().then(() => {
      if (tex[id]) return tex[id];
      const raw = atob(ph.depth), bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      const img = texture(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im));
      const dep = texture(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, ph.dw, ph.dh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes));
      return (tex[id] = { img, dep, aspect: ph.w / ph.h });
    }).catch(() => null);
  }

  function show(t) {
    if (!t || !init()) return;
    const id = t.dataset.cat;
    if (t === tile && canvas.parentNode === t) return;
    if (tile && tile !== t) tile.classList.remove('depth-on');
    tile = t; cat = id;
    const img = t.querySelector('.cat-img');
    if (img) img.after(canvas); else t.prepend(canvas);
    const grid = t.closest('.cat-grid');
    if (io) io.disconnect();
    io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); });
    if (grid) io.observe(grid);
    load(id).then((x) => { if (x && tile === t && cat === id) { kick(); } });
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  let last = performance.now();
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!tile || !tile.isConnected || !visible || document.hidden) return;
    const T = tex[cat];
    if (!T) return;
    const dpr = Math.min(2, devicePixelRatio || 1), w = tile.clientWidth, h = tile.clientHeight;
    if (!w || !h) { kick(); return; }
    const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    // the tile's tilt (--mx/--my, set by hub.js while the cursor is on it); otherwise a slow drift
    const sx = parseFloat(tile.style.getPropertyValue('--mx')), sy = parseFloat(tile.style.getPropertyValue('--my'));
    const t = now / 1000;
    const still = calm();
    const tx = Number.isFinite(sx) ? sx : still ? 0 : Math.sin(t * 0.45) * 0.45, ty = Number.isFinite(sy) ? sy : still ? 0 : Math.cos(t * 0.33) * 0.3;
    m.x += (tx - m.x) * Math.min(1, dt * 6); m.y += (ty - m.y) * Math.min(1, dt * 6);
    // "cover", with a little room at the edges for the shift
    const ba = w / h, zoom = 0.9;
    const cover = ba > T.aspect ? [zoom, zoom * T.aspect / ba] : [zoom * ba / T.aspect, zoom];
    gl.viewport(0, 0, cw, ch);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.img);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.dep);
    gl.uniform2f(U.u_cover, cover[0], cover[1]); gl.uniform2f(U.u_m, m.x, m.y); gl.uniform1f(U.u_k, 0.075);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    tile.classList.add('depth-on');
    if (still && !Number.isFinite(sx) && Math.abs(m.x) + Math.abs(m.y) < 0.002) return; // CALM: settled, wait for the cursor
    kick();
  }

  window.paceDepth = show;
  window.paceDepthState = () => ({ ok, cat, on: !!(tile && tile.classList.contains('depth-on')), m: [+m.x.toFixed(2), +m.y.toFixed(2)], size: canvas ? canvas.width + 'x' + canvas.height : null }); // for tests
})();
