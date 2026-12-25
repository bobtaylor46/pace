/* PACE // WRITTEN: your answers write the names of the labs. One short line is one answer (shared/pace-log.js); one longer
 * line is a day you trained before answers were recorded, or in a lab that asks no questions. Nothing here is made up.
 * - The hub's stage: all names, and the same lines regrouped as your year or by speed. shared/hub.js calls
 *   paceWritten(stage, groups) after each render. Answers given since the last visit fly in from below.
 * - Every lab's opening picture (.cut): that lab's own name. Press a line to read the answer.
 * Loaded by shared/pace-theme.js for the WRITTEN themes. The hub's lines are WebGL so that all can move at once; the
 * labs' pictures, and browsers without WebGL 2, get a still drawing. */
(function () {
  'use strict';
  const DAY = 864e5, TAU = Math.PI * 2, PHI = .6180339887, F = 20, SEEN = 'pace.written.seen';
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), frac = (v) => v - Math.floor(v);
  const num = (n, one, many) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const midnight = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
  const dayNo = (t) => Math.round(midnight(t) / DAY); // whole days, also across a clock change
  const date = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });

  /* ── History: [{ lab, t, ok, sec, day, q, a, slow }], oldest first ── */
  async function history(ids) {
    let log = [];
    try { if (window.PaceLog) log = await Promise.race([window.PaceLog.all(ids.length === 1 ? ids[0] : undefined), new Promise((_, no) => setTimeout(no, 5000, 'no reply from the database'))]); } catch (e) { console.warn('WRITTEN: answer history not available', e); }
    const marks = log.filter((x) => ids.includes(x.lab)).map((x) => ({ lab: x.lab, t: x.t, ok: x.ok, sec: x.ms == null ? null : x.ms / 1000, q: x.q, a: x.a }));
    const have = new Set(marks.map((m) => m.lab + dayNo(m.t)));
    (window.PACE_LABS || []).filter((l) => ids.includes(l.id)).forEach((l) => {
      let s;
      try { s = l.summarize(JSON.parse(localStorage.getItem(l.key)) || {}); } catch (e) { return; }
      (s.days || []).concat(s.last ? [s.last] : []).forEach((t) => {
        const k = l.id + dayNo(t);
        if (!Number.isFinite(+t) || have.has(k)) return;
        have.add(k); marks.push({ lab: l.id, t: +t, ok: true, sec: null, day: true });
      });
    });
    return marks.sort((a, b) => a.t - b.t);
  }
  const nameOf = (id) => { const l = (window.PACE_LABS || []).find((x) => x.id === id); return l ? l.name[0] + l.name.slice(1).toLowerCase().replace(/(pace|lab)$/, (m) => m[0].toUpperCase() + m.slice(1)) : id; };
  const read = (m) => m.day ? `${nameOf(m.lab)}, ${date(m.t)}. A day you trained.`
    : `${nameOf(m.lab)}, ${date(m.t)}. ${m.q ? m.q.replace(/[.\s]+$/, '') + (/[?!。？！]$/.test(m.q) ? ' ' : '. ') : ''}${m.ok ? 'Right' : 'Wrong' + (m.a ? `: ${m.a}` : '')}${m.sec == null ? '' : `, in ${m.sec.toFixed(1)} s`}.`;

  /* ── A single-line alphabet: strokes on a unit box; a third value of 1 rounds that corner ── */
  const G = {
    A: [[[0, 1], [.5, 0], [1, 1]], [[.18, .67], [.82, .67]]],
    B: [[[0, 1], [0, 0], [.92, 0, 1], [.92, .48, 1], [0, .48]], [[.5, .48], [1, .48, 1], [1, 1, 1], [0, 1]]],
    C: [[[1, .27], [1, 0, 1], [0, 0, 1], [0, 1, 1], [1, 1, 1], [1, .73]]],
    D: [[[0, 1], [0, 0], [1, 0, 1], [1, 1, 1], [0, 1]]],
    E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, .49], [.84, .49]]],
    F: [[[1, 0], [0, 0], [0, 1]], [[0, .49], [.84, .49]]],
    G: [[[1, .27], [1, 0, 1], [0, 0, 1], [0, 1, 1], [1, 1, 1], [1, .54], [.58, .54]]],
    H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .49], [1, .49]]],
    I: [[[0, 0], [0, 1]]],
    J: [[[1, 0], [1, 1, 1], [0, 1, 1], [0, .73]]],
    K: [[[0, 0], [0, 1]], [[1, 0], [0, .6]], [[.33, .4], [1, 1]]],
    L: [[[0, 0], [0, 1], [1, 1]]],
    M: [[[0, 1], [0, 0], [.5, .68], [1, 0], [1, 1]]],
    N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
    O: [[[.5, 0], [1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1], [.5, 0]]],
    P: [[[0, 1], [0, 0], [1, 0, 1], [1, .56, 1], [0, .56]]],
    Q: [[[.5, 0], [1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1], [.5, 0]], [[.6, .72], [1, 1]]],
    R: [[[0, 1], [0, 0], [1, 0, 1], [1, .54, 1], [0, .54]], [[.52, .54], [1, 1]]],
    S: [[[1, .25], [1, 0, 1], [0, 0, 1], [0, .49, 1], [1, .49, 1], [1, 1, 1], [0, 1, 1], [0, .75]]],
    T: [[[0, 0], [1, 0]], [[.5, 0], [.5, 1]]],
    U: [[[0, 0], [0, 1, 1], [1, 1, 1], [1, 0]]],
    V: [[[0, 0], [.5, 1], [1, 0]]],
    W: [[[0, 0], [.25, 1], [.5, .32], [.75, 1], [1, 0]]],
    X: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]],
    Y: [[[0, 0], [.5, .5], [1, 0]], [[.5, .5], [.5, 1]]],
    Z: [[[0, 0], [1, 0], [0, 1], [1, 1]]]
  };
  const WIDE = { I: 0, M: 1.2, W: 1.4, E: .8, F: .8, L: .76, T: .92 }, GAP = .5, BETWEEN = 1.5;
  const letters = (id) => [...nameOf(id).toUpperCase()].filter((c) => G[c]), wide = (c) => WIDE[c] ?? 1;
  const units = (id) => { const w = letters(id); return w.reduce((s, c) => s + wide(c), 0) + GAP * (w.length - 1); };

  // One stroke in pixels, corners rounded in pixels so stretching a word never squashes its curves
  function stroke(pts, x, y, w, h) {
    const P = pts.map((p) => [x + p[0] * w, y + p[1] * h, p[2]]), out = [];
    P.forEach((p, i) => {
      if (!p[2]) { out.push([p[0], p[1]]); return; }
      const a = P[i - 1], b = P[i + 1], da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const r = Math.min(w * .5, h * .27, da * (a[2] ? .5 : 1), db * (b[2] ? .5 : 1));
      const s = [p[0] + (a[0] - p[0]) / da * r, p[1] + (a[1] - p[1]) / da * r], e = [p[0] + (b[0] - p[0]) / db * r, p[1] + (b[1] - p[1]) / db * r];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, c = .552, q = 1 - t;
        const c1 = [s[0] + (p[0] - s[0]) * c, s[1] + (p[1] - s[1]) * c], c2 = [e[0] + (p[0] - e[0]) * c, e[1] + (p[1] - e[1]) * c];
        out.push([0, 1].map((j) => q * q * q * s[j] + 3 * q * q * t * c1[j] + 3 * q * t * t * c2[j] + t * t * t * e[j]));
      }
    });
    return out;
  }
  const bold = (u, h) => Math.min(u * .2, h * .13); // how far a name can thicken on each side; the layouts leave this much room
  function word(id, x, y, u, h) {
    const segs = [], x0 = x; let len = 0;
    letters(id).forEach((ch) => {
      const w = wide(ch) * u;
      G[ch].forEach((st) => { const p = stroke(st, x, y, w, h); for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy); if (l > .01) { segs.push({ x: p[i - 1][0], y: p[i - 1][1], dx: dx / l, dy: dy / l, l, at: len }); len += l; } } });
      x += w + GAP * u;
    });
    return { segs, len, x: x0, y, w: x - GAP * u - x0, h, half: bold(u, h) };
  }
  const bones = (w) => { let d = '', px, py; w.segs.forEach((s) => { if (px === undefined || Math.hypot(s.x - px, s.y - py) > .1) d += `M${s.x.toFixed(1)} ${s.y.toFixed(1)}`; px = s.x + s.dx * s.l; py = s.y + s.dy * s.l; d += `L${px.toFixed(1)} ${py.toFixed(1)}`; }); return d; };

  /* ── Where a line stands in its name. Answers ink the outline from left to right, like a pen; once the name is written,
        each further pass runs beside the last one and makes it bolder. A slower answer is a longer line, a mistake crosses
        the stroke. Returns [x, y, angle, length, width] for each mark ── */
  const reach = (sec) => sec == null ? .4 : clamp(Math.log2(sec / .5) / 5.5, 0, 1); // 0.5 s → 0, about 23 s → 1
  function runs(w) { // the word cut at its corners and pen lifts: a line never bends round one
    const out = []; let r = null;
    w.segs.forEach((s) => {
      const p = r && r[r.length - 1], joined = p && Math.hypot(p.x + p.dx * p.l - s.x, p.y + p.dy * p.l - s.y) < .1 && p.dx * s.dx + p.dy * s.dy > .8;
      if (!joined) out.push(r = []); r.push(s);
    });
    return out.map((segs) => ({ segs, l: segs.reduce((a, s) => a + s.l, 0) })).filter((x) => x.l > 2);
  }
  const pointAt = (r, d) => { let i = 0; while (i < r.segs.length - 1 && d > r.segs[i].l) d -= r.segs[i++].l; const s = r.segs[i]; return [s.x + s.dx * d, s.y + s.dy * d]; };
  function write(w, list) {
    const R = runs(w), scale = clamp(w.len / 2300, .45, 1.7), out = []; let k = 0, d = 0, pass = 0;
    list.forEach((m) => {
      const r = R[k], left = r.l - d, want = (m.ok ? (8 + 11 * reach(m.sec)) * (m.day ? 1.6 : 1) : 7) * scale, take = left - want < 5 * scale ? left : want;
      const a = pointAt(r, d), b = pointAt(r, d + take), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ang, m.ok ? Math.max(2, len - 1.6) : 15 * scale, pass, m.ok]);
      d += take; if (d >= r.l - .01) { d = 0; if (++k === R.length) { k = 0; pass++; } }
    });
    const passes = pass + 1, step = Math.min(3.4, w.half * 2 / passes), thick = clamp(step * .8, 1, 2.7);
    return out.map(([x, y, ang, len, n, ok]) => { // passes go to the middle, then one side, then the other
      const o = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * step;
      return [x - Math.sin(ang) * o, y + Math.cos(ang) * o, ok ? ang : ang + 1.15, len, thick];
    });
  }
  const nearest = (list, pos, x, y) => {
    let best = -1, bd = 400;
    list.forEach((m, i) => { const p = pos[i], dx = p[0] - x, dy = p[1] - y, c = Math.cos(p[2]), s = Math.sin(p[2]), h = p[3] / 2, k = clamp(-(dx * c + dy * s), -h, h), d = (dx + c * k) ** 2 + (dy + s * k) ** 2; if (d < bd) { bd = d; best = i; } });
    return best;
  };

  const css = (n) => { const h = getComputedStyle(root).getPropertyValue(n).trim().slice(1), f = h.length === 3 ? [...h].map((c) => c + c).join('') : h; return [0, 2, 4].map((i) => parseInt(f.substr(i, 2), 16) / 255 || 0); };
  const colours = () => ({ ink: css('--text'), bg: css('--bg'), now: css('--yellow') });
  const rgb = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;
  const thick = (n) => n < 150 ? 2.6 : n < 1500 ? 1.8 : 1.2;
  function fit(cv, W, H) { const d = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); return d; }
  function still(cv, dpr, rows) { // rows: [[x, y, angle, length], width, colour]
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    rows.forEach(([p, w, col]) => { const a = Math.cos(p[2]) * dpr, b = Math.sin(p[2]) * dpr; c.setTransform(a, b, -b, a, p[0] * dpr, p[1] * dpr); c.fillStyle = col; c.fillRect(-p[3] / 2, -w / 2, p[3], w); });
  }

  /* ══ Sound: only on Replay and when you read a line, and only if PACE's sound is on. Quick answers ring higher; a mistake is a low knock ══ */
  let ac;
  const SCALE = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24, 26];
  function strike(m, vol) {
    if (window.paceAmbient && window.paceAmbient.enabled && !window.paceAmbient.enabled()) return;
    try {
      ac = ac || new AudioContext(); ac.resume();
      const t = ac.currentTime, f = m.ok ? 196 * 2 ** (SCALE[Math.round((1 - reach(m.sec)) * (SCALE.length - 1))] / 12) : 92;
      [1, 2.76, 5.4].forEach((r, i) => { const o = ac.createOscillator(), g = ac.createGain(), k = .16 / (1 + i * .9); o.frequency.value = f * r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * .14 / (1 + i * 1.7), t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + .02 + k); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + k + .05); });
    } catch (e) { /* no audio, no problem */ }
  }

  /* ══ The hub's stage ══ */
  const VIEWS = {
    names: ['Names', ''],
    year: ['Year', 'One spoke a day, clockwise from the top. Right answers stack outward, mistakes inward. A gap is a day off. Select a line to read it.'],
    speed: ['Speed', 'Fast answers on the left, slow on the right. Right answers pile up, mistakes hang below. Select a line to read it.']
  };
  let H = 0, W = 0, view = 'names', labs = [], marks = [], list = [], pos = [], words = {}, C, el = null, data = new Float32Array(0), count = 0, sig = '', first = 0, today = 0;
  let gl, prog, U = {}, clock = 0, t0 = 0, ends = 0, raf = 0, reveal = 9, onframe = null, playing = false, picked = -1, waiting = [];
  const small = () => W < 700;

  function setWords() {
    words = {};
    const ids = labs.map((l) => l.id), n = {}; marks.forEach((m) => n[m.lab] = (n[m.lab] || 0) + 1);
    const rows = []; if (small()) ids.forEach((i) => rows.push([i])); else for (let i = 0; i < ids.length; i += 2) rows.push(ids.slice(i, i + 2));
    if (!small() && rows.length > 1 && rows[rows.length - 1].length === 1) rows[rows.length - 2].push(...rows.pop());
    const top = 14, cap = small() ? 34 : 46; // cap: room under each row for its captions
    const share = rows.map((r) => 1 + 5 * r.reduce((s, i) => s + (n[i] || 0), 0) / Math.max(1500, marks.length)), sum = share.reduce((a, b) => a + b, 0), free = H - top - cap * rows.length;
    let y = top;
    rows.forEach((r, k) => {
      const u = (W - 16) / (r.reduce((s, i) => s + units(i), 0) + BETWEEN * (r.length - 1) + .2), h = free * share[k] / sum, b = bold(u, h); let x = 8 + u * .1;
      r.forEach((i) => { words[i] = word(i, x, y + b, u, h - b * 2); x += words[i].w + BETWEEN * u; });
      y += h + cap;
    });
  }
  const LO = Math.log(.2), HI = Math.log(90), timeX = (s) => clamp((Math.log(s) - LO) / (HI - LO), 0, 1);
  const LAYOUT = {
    names() {
      setWords(); const by = {}, at = {}; marks.forEach((m) => (by[m.lab] = by[m.lab] || []).push(m));
      Object.keys(by).forEach((id) => { at[id] = write(words[id], by[id]).values(); });
      list = marks; return list.map((m) => at[m.lab].next().value);
    },
    year() {
      const a0 = yearStart(), up = {}, dn = {}; list = marks.filter((m) => dayNo(m.t) >= a0);
      list.forEach((m) => { const b = m.ok ? up : dn, d = dayNo(m.t); b[d] = (b[d] || 0) + 1; });
      const R = Math.min(W, H) / 2 - 26, r0 = R * .46, su = Math.min(9, (R - r0) / Math.max(24, ...Object.values(up))), sd = Math.min(9, r0 * .6 / Math.max(12, ...Object.values(dn))), cu = {}, cd = {};
      return list.map((m) => { const d = dayNo(m.t), c = m.ok ? cu : cd, n = c[d] = (c[d] || 0) + 1, r = m.ok ? r0 + 4 + n * su : r0 - 4 - n * sd, a = (d - a0 + .5) / 365 * TAU - Math.PI / 2; return [W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, a + Math.PI / 2, Math.max(3, r * TAU / 365 * .8)]; });
    },
    speed() {
      list = marks.filter((m) => m.sec != null);
      const N = Math.round(clamp(Math.sqrt(list.length) * 2.4, 28, small() ? 80 : 190)), bw = (W - 20) / N, base = H * .7, bin = (m) => Math.min(N - 1, Math.floor(timeX(m.sec) * N)), up = Array(N).fill(0), dn = Array(N).fill(0);
      list.forEach((m) => (m.ok ? up : dn)[bin(m)]++);
      const su = Math.min(9, (base - 14) / Math.max(1, ...up)), sd = Math.min(su, (H - base - 44) / Math.max(1, ...dn)), cu = Array(N).fill(0), cd = Array(N).fill(0);
      return list.map((m) => { const b = bin(m), n = (m.ok ? cu : cd)[b]++; return [10 + (b + .5) * bw, m.ok ? base - 6 - n * su : base + 32 + n * sd, 0, bw * .8]; });
    }
  };
  const yearStart = () => Math.max(dayNo(first), dayNo(today) - 364);

  function initGL() {
    gl = el.canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) return;
    const vs = `#version 300 es
    layout(location=0) in vec4 a; layout(location=1) in vec4 ca; layout(location=2) in vec4 b; layout(location=3) in vec4 cb; layout(location=4) in vec4 m;
    uniform vec2 size; uniform float t, reveal; uniform vec3 now; out vec4 col; out vec2 q; flat out vec2 ext;
    void main(){ float k=clamp((t-m.x)/max(m.y,.0001),0.,1.); k=k<.5?8.*k*k*k*k:1.-pow(-2.*k+2.,4.)/2.;
      vec4 p=mix(a,b,k); col=mix(ca,cb,k); if(m.z>reveal) col.a=0.; else if(reveal<1.5&&reveal-m.z<.012) col.rgb=now;
      vec2 e=vec2(p.w*.5,m.w*.5); ext=e; vec2 c=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.); q=c*(e+1.);
      vec2 d=vec2(cos(p.z),sin(p.z)); vec2 w=p.xy+d*q.x+vec2(-d.y,d.x)*q.y; gl_Position=vec4(w.x/size.x*2.-1.,1.-w.y/size.y*2.,0,1); }`;
    const fs = `#version 300 es
    precision highp float; in vec4 col; in vec2 q; flat in vec2 ext; uniform float dpr; out vec4 o;
    void main(){ vec2 d=clamp((ext-abs(q))*dpr+.5,0.,1.); float a=col.a*d.x*d.y; o=vec4(col.rgb*a,a); }`;
    prog = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(prog, x); });
    gl.linkProgram(prog); gl.useProgram(prog);
    ['size', 't', 'reveal', 'now', 'dpr'].forEach((n) => U[n] = gl.getUniformLocation(prog, n));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F * 4, i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function paint() {
    if (!gl) return;
    gl.viewport(0, 0, el.canvas.width, el.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.size, W, H); gl.uniform1f(U.t, clock); gl.uniform1f(U.reveal, reveal); gl.uniform3fv(U.now, C.now); gl.uniform1f(U.dpr, el.canvas.width / W);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }
  function frame(ts) {
    clock = (ts - t0) / 1000; if (onframe) onframe(clock); paint();
    raf = clock < ends || onframe ? requestAnimationFrame(frame) : 0;
  }
  const ease = (k) => k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2;
  function nowAt(i, out) { // where line i is at this moment, so a move can be interrupted
    const o = i * F, k = ease(clamp((clock - data[o + 16]) / Math.max(data[o + 17], .0001), 0, 1));
    for (let j = 0; j < 8; j++) out[j] = data[o + j] + (data[o + 8 + j] - data[o + j]) * k;
  }
  /* Move every line to its place in the current view. fresh: a Set of lines that fly in from below */
  function arrange(instant, fresh) {
    C = colours(); pos = LAYOUT[view]();
    const spot = new Map(list.map((m, i) => [m, pos[i]])), last = {}, next = new Float32Array(marks.length * F), tmp = [], old = count;
    marks.forEach((m) => last[m.lab] = m.t);
    const w = thick(list.length), span = Math.max(1, today + DAY - first), stop = instant || calm.matches || !gl, flat = [];
    let nth = 0; const gap = fresh ? Math.min(.09, 2.6 / fresh.size) : 0; ends = 0;
    marks.forEach((m, i) => {
      const o = i * F, p = spot.get(m), hot = m.t >= today || m === list[picked];
      const quiet = view === 'names' ? clamp(((today - last[m.lab]) / DAY - 14) / 75, 0, .5) : 0; // a lab left for over two weeks lightens
      const c = hot ? C.now : C.ink.map((v, j) => v + (C.bg[j] - v) * quiet), had = i < old && !(fresh && fresh.has(m)); if (had) nowAt(i, tmp);
      const wm = (p && p[4]) || w, B = p ? [...p.slice(0, 4), ...c, 1] : [had ? tmp[0] : W / 2, had ? tmp[1] : H / 2, 0, 0, ...c, 0];
      let A = had ? tmp.slice(0, 8) : [B[0], B[1], B[2], 0, ...c, 0], delay = (B[0] / W) * .35 + frac(i * PHI) * .15, dur = p ? .85 : .3;
      if (fresh && fresh.has(m)) { const k = nth++; A = [W * (.1 + .8 * (k + .5) / fresh.size), H - 40, Math.PI / 2, 14 + 50 * reach(m.sec), ...C.now, 1]; delay = .5 + k * gap; dur = .8; }
      B[2] -= Math.round((B[2] - A[2]) / Math.PI) * Math.PI; // a line has no head, so turn the short way
      if (stop) { delay = 0; dur = .0001; }
      next.set(A, o); next.set(B, o + 8); next.set([delay, dur, (m.t - first) / span, hot ? wm + .8 : wm], o + 16); ends = Math.max(ends, delay + dur);
      if (p) flat.push([p, hot ? wm + .8 : wm, rgb(c)]);
    });
    data = next; count = marks.length; clock = 0; t0 = performance.now(); cancelAnimationFrame(raf); raf = 0;
    if (!gl) still(el.canvas, el.canvas.width / W, flat);
    else { gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); if (stop) { clock = 9; ends = 0; paint(); } else raf = requestAnimationFrame(frame); }
    furniture();
  }

  /* Under and around the lines: letter outlines, captions that open the labs, the year's ring, the seconds */
  function furniture() {
    let d = '', up = '', html = ''; const say = (x, y, t) => { html += `<span class="wr-tick" style="left:${clamp(x, 18, W - 22).toFixed(1)}px;top:${y.toFixed(1)}px">${t}</span>`; };
    if (view === 'names') {
      const n = {}; marks.forEach((m) => { const c = n[m.lab] = n[m.lab] || [0, 0, 0]; c[m.day ? 1 : 0]++; c[2] = m.t; });
      const ago = (t) => { const d = dayNo(today) - dayNo(t); return d < 1 ? 'today' : d === 1 ? 'yesterday' : d < 60 ? `${d} days ago` : `${Math.round(d / 30.4)} months ago`; };
      labs.forEach((l) => {
        const w = words[l.id], c = n[l.id] || [0, 0, 0]; if (l.next) up += bones(w); else d += bones(w);
        const what = [c[0] ? num(c[0], 'answer', 'answers') : c[1] ? num(c[1], 'day', 'days') : '', c[2] ? ago(c[2]) : l.when, l.score != null ? `score ${l.score}` : ''].filter(Boolean).join(', ');
        html += `<a class="wr-lab${l.next ? ' next' : ''}" href="${esc(l.href)}" aria-label="${esc(l.name)}${l.next ? ', up next' : ''}, ${esc(what)}" style="left:${(w.x - 8).toFixed(1)}px;top:${(w.y - 8).toFixed(1)}px;width:${(w.w + 16).toFixed(1)}px;height:${(w.h + w.half + (small() ? 36 : 44)).toFixed(1)}px"><span>${l.next ? '<b>Up next</b>' : ''}${esc(what)}</span></a>`;
      });
    } else if (view === 'year') {
      const R = Math.min(W, H) / 2 - 26, r0 = R * .46, a0 = yearStart(), at = (k) => k / 365 * TAU - Math.PI / 2;
      for (let i = 0; i < 365; i++) { const a = at(i + .5), c = Math.cos(a), s = Math.sin(a); d += `M${(W / 2 + c * (r0 - 2)).toFixed(1)} ${(H / 2 + s * (r0 - 2)).toFixed(1)}l${(c * 4).toFixed(1)} ${(s * 4).toFixed(1)}`; }
      const m = new Date(first); m.setTime(today - (dayNo(today) - a0) * DAY); m.setDate(1);
      for (let i = 0; i < 12; i++) { m.setMonth(m.getMonth() + 1); const a = at(dayNo(m) - a0); say(W / 2 + Math.cos(a) * (R + 10), H / 2 + Math.sin(a) * (R + 10), m.toLocaleDateString('en-GB', { month: 'short' })); }
      const a = at(dayNo(today) - a0 + .5), c = Math.cos(a), s = Math.sin(a); up = `M${W / 2 + c * (r0 * .3)} ${H / 2 + s * (r0 * .3)}L${W / 2 + c * (r0 - 8)} ${H / 2 + s * (r0 - 8)}`; say(W / 2, H / 2, 'Today');
    } else {
      d = `M10 ${H * .7}H${W - 10}`; (small() ? [.5, 1, 2, 5, 15, 60] : [.3, .5, 1, 2, 5, 10, 20, 60]).forEach((s) => say(10 + timeX(s) * (W - 20), H * .7 + 15, s + ' s'));
    }
    el.svg.innerHTML = `<path d="${d}"/><path class="next" d="${up}"/>`; el.over.innerHTML = html;
    const mine = marks.filter((m) => !m.day).length;
    el.canvas.setAttribute('aria-label', `${num(mine, 'answer', 'answers')} drawn as lines, shown as ${VIEWS[view][0].toLowerCase()}.`);
    el.bar.querySelectorAll('[data-wr]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.wr === view));
    el.bar.querySelector('[data-wr="speed"]').hidden = !marks.some((m) => m.sec != null);
    el.replay.hidden = !gl || calm.matches || marks.length < 2;
    el.pin.hidden = picked < 0; if (picked >= 0) { el.pin.style.left = pos[picked][0] + 'px'; el.pin.style.top = pos[picked][1] + 'px'; }
    if (!playing) el.note.textContent = picked >= 0 ? read(list[picked]) : view !== 'names' ? VIEWS[view][1]
      : !marks.length ? 'Nothing is written yet. Every answer you give adds one line to its lab’s name.'
        : `Your answers write each name from left to right, one line each, then make it bolder. ${marks.some((m) => !m.ok) ? 'A mistake crosses the stroke. ' : ''}${marks.some((m) => m.day) ? 'A day without recorded answers is one longer line. ' : ''}Blue is today.`;
  }

  function show(v) { stopReplay(); picked = -1; view = v; arrange(); }
  function stopReplay() { if (!playing) return; playing = false; onframe = null; reveal = 9; el.replay.textContent = 'Replay'; arrange(true); }
  function replay() {
    if (playing) { stopReplay(); return; }
    picked = -1; playing = true; arrange(true); el.replay.textContent = 'Stop';
    const beats = []; list.forEach((m) => { const b = beats[beats.length - 1]; if (!b || b.lab !== m.lab || m.t - b.t > 9e5) beats.push(m); }); // one note per session
    const start = list[0] ? list[0].t : first, from = (midnight(start) - first) / Math.max(1, today + DAY - first), total = clamp(beats.length / 24, 4, 18), span = Math.max(1, today + DAY - first); let i = 0, day = '';
    for (let k = 0; k < count; k++) { data[k * F + 16] = -100; data[k * F + 17] = .0001; } gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    ends = 0; t0 = performance.now(); clock = 0;
    onframe = (t) => {
      reveal = from + (1.02 - from) * t / total;
      while (i < beats.length && (beats[i].t - first) / span <= reveal) strike(beats[i++], .5);
      const d = date(first + Math.min(1, reveal) * (span - 1)); if (d !== day) el.note.textContent = day = d;
      if (reveal >= 1.02) stopReplay();
    };
    raf = requestAnimationFrame(frame);
  }

  function build() {
    el = { box: document.createElement('div'), bar: document.createElement('div') };
    el.box.className = 'wr'; el.bar.className = 'wr-bar';
    el.box.innerHTML = '<svg aria-hidden="true"></svg><canvas role="img"></canvas><div class="wr-over"></div><i class="wr-pin" hidden></i>';
    el.bar.innerHTML = `<div class="wr-views" role="group" aria-label="Drawing">${Object.entries(VIEWS).map(([k, v]) => `<button type="button" data-wr="${k}">${v[0]}</button>`).join('')}<button type="button" class="wr-replay">Replay</button></div><p role="status"></p>`;
    el.svg = el.box.querySelector('svg'); el.canvas = el.box.querySelector('canvas'); el.over = el.box.querySelector('.wr-over'); el.pin = el.box.querySelector('.wr-pin'); el.note = el.bar.querySelector('p'); el.replay = el.bar.querySelector('.wr-replay');
    el.bar.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.wr) show(b.dataset.wr); else replay(); };
    el.canvas.onclick = (e) => {
      if (playing || view === 'names') return;
      const r = el.canvas.getBoundingClientRect(); picked = nearest(list, pos, e.clientX - r.left, e.clientY - r.top); if (picked >= 0) strike(list[picked], 1); arrange(true);
    };
    el.canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    el.canvas.addEventListener('webglcontextrestored', () => { initGL(); arrange(true); });
    initGL();
    new ResizeObserver(() => { if (measure() && marks) { stopReplay(); arrange(true); } }).observe(el.box);
  }
  function measure() {
    const w = el.box.clientWidth, h = el.box.clientHeight; if (!w || !h || (w === W && h === H)) return false;
    W = w; H = h; fit(el.canvas, W, H); return true;
  }
  // The lock-in screen may still cover the hub: what flies in waits until it can be seen
  const seen = (fn) => { if (!root.classList.contains('lockin-open')) { fn(); return; } waiting.push(fn); if (waiting.length === 1) { const o = new MutationObserver(() => { if (root.classList.contains('lockin-open')) return; o.disconnect(); waiting.splice(0).forEach((f) => f()); }); o.observe(root, { attributes: true, attributeFilter: ['class'] }); } };

  let turn = 0;
  window.paceWritten = async function (stage, groups) {
    if (!stage) return;
    if (!el) build();
    labs = groups.flatMap((g) => g.items);
    stage.replaceChildren(el.box); stage.insertAdjacentElement('afterend', el.bar);
    const me = ++turn, got = await history(labs.map((l) => l.id));
    if (me !== turn || !el.box.isConnected) return;
    const sized = measure(), s = [got.length, got.length && got[got.length - 1].t, midnight(Date.now()), labs.map((l) => l.id)].join();
    if (s === sig && !sized) { if (!playing) furniture(); return; } // the hub drew itself again and nothing here changed
    if (playing) stopReplay();
    const start = sig === ''; sig = s; picked = -1; marks = got; today = midnight(Date.now()); first = marks.length ? midnight(marks[0].t) : today;
    let was = null; try { was = localStorage.getItem(SEEN); } catch (e) { /* storage blocked */ }
    const fresh = new Set(was ? marks.filter((m) => !m.day && m.t > +was) : []);
    const mark = () => { try { localStorage.setItem(SEEN, String(Date.now())); } catch (e) { /* storage blocked */ } };
    if (fresh.size && gl && !calm.matches) {
      view = 'names'; const all = marks; marks = all.filter((m) => !fresh.has(m)); arrange(start);
      seen(() => { if (me !== turn && marks !== all && sig !== s) return; marks = all; arrange(false, fresh); mark(); });
    } else { arrange(start); mark(); }
  };

  /* ══ A lab's opening picture ══ */
  async function picture(cut) {
    const id = root.getAttribute('data-pace-lab'); if (!id) return;
    cut.dataset.ink = '1'; cut.removeAttribute('aria-hidden');
    cut.innerHTML = '<svg aria-hidden="true"></svg><canvas role="img"></canvas><i class="wr-pin" hidden></i><p role="status"></p>';
    const [svg, cv, pin, note] = cut.children; let all = [], at = [], w0 = 0;
    const draw = () => {
      const w = cut.clientWidth, h = cut.clientHeight - note.offsetHeight; if (!w || h < 40) return;
      const c = colours(), dpr = fit(cv, w, h), u = Math.min((w - 12) / (units(id) + .4), 150), wh = Math.min(h * .78, u * 3.4), wd = word(id, 6 + u * .2, (h - wh) / 2, u, wh), now = midnight(Date.now());
      cv.style.height = svg.style.height = h + 'px'; svg.innerHTML = `<path d="${bones(wd)}"/>`; pin.hidden = true; w0 = w;
      at = write(wd, all);
      still(cv, dpr, all.map((m, i) => [at[i], at[i][4] + (m.t >= now ? .8 : 0), rgb(m.t >= now ? c.now : c.ink)]));
    };
    const about = () => {
      const n = all.filter((m) => !m.day).length, d = all.length - n;
      note.textContent = n ? `${num(n, 'answer', 'answers')} written so far. Select a line to read it.` : d ? `${num(d, 'day', 'days')} of training, one line each.` : 'Nothing is written yet. Your first session draws the first line.';
      cv.setAttribute('aria-label', `${nameOf(id)}, written in ${num(all.length, 'line', 'lines')}.`);
    };
    cv.onclick = (e) => {
      const r = cv.getBoundingClientRect(), i = nearest(all, at, e.clientX - r.left, e.clientY - r.top); pin.hidden = i < 0;
      if (i < 0) { about(); return; }
      pin.style.left = at[i][0] + 'px'; pin.style.top = at[i][1] + 'px'; note.textContent = read(all[i]);
    };
    about(); draw(); all = await history([id]); about(); draw();
    new ResizeObserver(() => { if (cut.clientWidth !== w0) draw(); }).observe(cut);
  }
  function pictures() { document.querySelectorAll('.cut:not([data-ink])').forEach(picture); }
  if (root.hasAttribute('data-pace-lab')) document.addEventListener('DOMContentLoaded', () => {
    pictures(); let due = 0; // the labs draw their opening page again each time you return to it
    new MutationObserver(() => { if (!due) due = requestAnimationFrame(() => { due = 0; pictures(); }); }).observe(document.body, { childList: true, subtree: true });
  });
})();
