/* PACE // GLASS: solid glass rods standing on a printed grid, one for each lab, as tall as the days you trained there out
 * of the last 30. Nothing here is painted to look like glass: light is traced through it, after photographs of real glass.
 * - Refraction: a ray bends going in and coming out (Snell), so the grid behind a rod bows, flips and pinches at its sides.
 * - Dispersion: red, green and blue bend by slightly different amounts, so colour shows only where the bend is strongest.
 * - Reflection: 4% face on, rising to all of it at a grazing angle (Fresnel); inside, past the critical angle, all of it.
 *   What is reflected is a dark room with a window and a strip lamp in it, so highlights have hard edges.
 * - Transparency: clear; only a long way through is a little green, from the iron in it (Beer-Lambert).
 * - Shadow: a rod stops the direct light, and what it lets through lands somewhere else, bunched into bright lines
 *   (a caustic). Those are photons, each followed from the lamp through the glass to the paper.
 * The picture is averaged over FRAMES frames, then nothing runs until the lamp, the size or your data changes.
 * On the hub, shared/hub.js calls paceGlass(stage, groups) after each render. In a lab, the opening picture (.cut) is that
 * lab's last 13 weeks, a rod a week. Loaded by shared/pace-theme.js for the GLASS theme. */
(function () {
  'use strict';
  const DAY = 864e5, SPAN = 30, FRAMES = 96, PHOTONS = 90000, MAX = 24, KEY = 'pace.glass.light', root = document.documentElement;
  const PITCH = 29 * Math.PI / 180, SP = Math.sin(PITCH), CP = Math.cos(PITCH); // how far the camera looks down
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dayNo = (t) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const daySet = (times) => new Set((times || []).map(Number).filter((t) => t > 0).map(dayNo));
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const linear = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.substr(i, 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  let light = -.86; // where the lamp stands: -1 left, 0 in front, 1 right
  try { const v = parseFloat(localStorage.getItem(KEY)); if (v >= -1 && v <= 1) light = v; } catch (e) { /* storage blocked */ }

  /* ══ The optics, shared by the camera's rays and the lamp's photons. Lengths are CSS pixels; z is up, y goes away from you ══ */
  const OPTICS = `#version 300 es
  precision highp float; precision highp int;
  uniform vec4 rods[${MAX}]; uniform int count; uniform vec3 lamp; uniform float bevel;
  // the first rod a ray meets from outside
  int meet(vec3 o, vec3 d, out float t, out vec3 n) {
    int k = -1; t = 1e9; n = vec3(0, 0, 1); float a = dot(d.xy, d.xy);
    for (int i = 0; i < count; i++) {
      vec4 r = rods[i]; if (r.w <= 0.) continue;
      vec2 q = o.xy - r.xy; float b = dot(q, d.xy), c = dot(q, q) - r.z * r.z, h = b * b - a * c; if (h < 0.) continue;
      float s = (-b - sqrt(h)) / a, z = o.z + s * d.z;
      if (s > .01 && s < t && z > 0. && z < r.w) { t = s; k = i; n = vec3((q + s * d.xy) / r.z, 0); n = normalize(mix(n, vec3(0, 0, 1), .62 * smoothstep(r.w - bevel, r.w, z))); }
      if (d.z < 0.) { s = (r.w - o.z) / d.z; vec2 p = q + s * d.xy; float l = length(p); if (s > .01 && s < t && l < r.z) { t = s; k = i; n = normalize(mix(vec3(0, 0, 1), vec3(p / l, 0), .62 * smoothstep(r.z - bevel, r.z, l))); } }
    }
    return k;
  }
  // from inside rod r, where a ray reaches its surface; n points out
  float leave(vec3 o, vec3 d, vec4 r, out vec3 n) {
    vec2 q = o.xy - r.xy; float a = max(dot(d.xy, d.xy), 1e-9), b = dot(q, d.xy), c = dot(q, q) - r.z * r.z, s = (-b + sqrt(max(b * b - a * c, 0.))) / a, u = d.z > 0. ? (r.w - o.z) / d.z : d.z < 0. ? -o.z / d.z : 1e9;
    if (s < u) { float z = o.z + s * d.z; n = vec3((q + s * d.xy) / r.z, 0); n = normalize(mix(n, vec3(0, 0, 1), .62 * smoothstep(r.w - bevel, r.w, z))); return max(s, 0.); }
    vec2 p = q + u * d.xy; float l = max(length(p), 1e-4); n = vec3(0, 0, sign(d.z)); if (d.z > 0.) n = normalize(mix(n, vec3(p / l, 0), .62 * smoothstep(r.z - bevel, r.z, l))); return max(u, 0.);
  }
  // the share reflected, going from index a to index b; c is the cosine on the way in
  float fresnel(float c, float a, float b) { float g = 1. - a * a / (b * b) * (1. - c * c); if (g <= 0.) return 1.; g = sqrt(g); float s = (a * c - b * g) / (a * c + b * g), p = (a * g - b * c) / (a * g + b * c); return .5 * (s * s + p * p); }
  const vec3 IRON = vec3(.00115, .00034, .00062);
  // the index of ordinary glass for red, green and blue, set a little further apart than in life so the fringes can be seen at this
  // size; w spreads each over its own band so they are smooth
  float index(int c, float w) { return 1.5 + (float(c) + w) * .0125; }
  `;
  const FULL = `#version 300 es
  void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0, 1); }`;

  /* Photons: each starts on a lamp-facing rectangle around a rod, and is followed to the paper */
  const PHOTON = OPTICS + `
  uniform int each; uniform float seed; uniform vec2 sheet; out vec3 power;
  uint h(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; return x ^ (x >> 16); }
  float rnd(inout uint s) { s = h(s + 0x9e3779b9u); return float(s >> 8) / 16777216.; }
  void main() {
    gl_Position = vec4(9, 9, 0, 1); gl_PointSize = 1.; power = vec3(0);
    int k = gl_VertexID / each; vec4 r = rods[k]; if (r.w <= 0.) return;
    uint s = h(uint(gl_VertexID) + uint(seed) * 7919u);
    vec3 d = normalize(-lamp + .012 * (vec3(rnd(s), rnd(s), rnd(s)) * 2. - 1.)), side = normalize(cross(d, vec3(0, 0, 1))), up = cross(side, d);
    float tall = .5 * r.w * length(d.xy) + r.z * abs(d.z) + 1., wide = r.z + 1.;
    vec3 o = vec3(r.xy, r.w * .5) + side * (rnd(s) * 2. - 1.) * wide + up * (rnd(s) * 2. - 1.) * tall - d * 900., n; float t;
    if (meet(o, d, t, n) != k) return;
    int c = gl_VertexID % 3; float ior = index(c, rnd(s)), w = 1., cs = -dot(d, n); if (cs <= 0.) return;
    w *= 1. - fresnel(cs, 1., ior); o += d * t; d = refract(d, n, 1. / ior); bool inside = true;
    for (int i = 0; i < 12; i++) {
      if (inside) {
        t = leave(o, d, rods[k], n); o += d * t; w *= exp(-IRON[c] * t); cs = max(dot(d, n), 0.); float f = fresnel(cs, ior, 1.);
        if (rnd(s) < f) { d = reflect(d, n); o -= n * .02; continue; }
        d = refract(d, -n, ior); o += n * .02; inside = false;
        if (o.z <= .05 && d.z < 0.) break;
      } else {
        int j = meet(o, d, t, n); if (j < 0) break; k = j; cs = -dot(d, n); if (cs <= 0.) return;
        w *= 1. - fresnel(cs, 1., ior); o += d * t; d = refract(d, n, 1. / ior); inside = true;
      }
    }
    if (inside || d.z >= -.02) return;
    vec2 p = o.xy - d.xy * o.z / d.z; gl_Position = vec4(p / sheet * 2. - 1., 0, 1);
    // light through 1px² of a tilted beam covers 1/|lamp.z| px² of paper, and that counts as 1
    power[c] = w * 3. * 4. * wide * tall / float(each) / lamp.z;
  }`;
  const SPLAT = `#version 300 es
  precision highp float; in vec3 power; uniform float texel; out vec4 col; void main() { col = vec4(power * texel, 1); }`;

  /* The camera */
  const CAMERA = OPTICS + `
  uniform vec2 size, sheet, jitter; uniform float ratio, wave, pick, shots, next; uniform vec3 ground, accent, wander; uniform vec4 plates[8]; uniform int plateCount, chan; uniform sampler2D caustic; out vec4 col;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float rule(float v, float w) { return step(abs(fract(v + .5) - .5), w); }
  // the printed paper: its ink, then the light on it
  float paper(vec3 p, int c) {
    float ink = ground[c];
    for (int i = 0; i < plateCount; i++) { vec4 q = plates[i]; if (p.x < q.x || p.x > q.z || p.y < q.y || p.y > q.w) continue; vec2 g = (p.xy - q.xy) / 12.; ink = max(ink, .046 * max(rule(g.x, .046), rule(g.y, .046 / ${SP.toFixed(4)} * .8))); }
    for (int i = 0; i < count; i++) { vec4 r = rods[i]; float l = length(p.xy - r.xy); bool up = float(i) == next; if (up && abs(l - r.z - 9.) < 2.6) ink = accent[c]; else if (r.w <= 0. && !up && abs(l - r.z) < .9) ink = .16; }
    float t; vec3 n; float sun = meet(p + vec3(0, 0, .02), normalize(lamp + wander), t, n) < 0 ? 1. : 0.;
    float near = 0.; for (int i = 0; i < count; i++) if (rods[i].w > 0.) { float l = max(length(p.xy - rods[i].xy) - rods[i].z, 0.); near += .5 * exp(-l / 5.) * min(rods[i].w / 30., 1.); }
    return ink * (.3 * max(1. - near, 0.) + .7 * sun + 2.4 * textureLod(caustic, p.xy / sheet, 0.)[c] / shots);
  }
  // the room: dark, a window beside the lamp and a thin strip lamp across from it
  float room(vec3 d) {
    vec2 a = normalize(d.xy + 1e-6), w = normalize(lamp.xy); float x = atan(a.x * w.y - a.y * w.x, dot(a, w)), e = d.z;
    float v = .008 + .05 * smoothstep(-.1, 1., e) + .045 * pow(max(dot(a, normalize(vec2(w.x, .7))), 0.), 5.); // light falling off along the back wall
    if (abs(x) < .3 && e > -.62 && e < .8) v = (abs(x + .04) < .022 || abs(e - .3) < .02) ? .5 : 15.;
    vec2 s = vec2(-w.x, .42); s = normalize(s); float y = atan(a.x * s.y - a.y * s.x, dot(a, s)); if (abs(y) < .085 && e > -.62 && e < .7) v = 9.;
    return v;
  }
  float look(vec3 o, vec3 d, int c, float ior) {
    float T = 1., L = 0., t; vec3 n; int k = -1, turns = 0; bool inside = false;
    for (int i = 0; i < 14; i++) {
      if (!inside) {
        int j = meet(o, d, t, n);
        if (j < 0) { float side = abs(d.x) / length(d.xy); if (d.z < -.001 && (k < 0 || side < .9 || o.z < 12.)) L += T * paper(o - d * o.z / d.z, c); else L += T * room(d) * (d.z < 0. ? .22 : .5); return L; }
        o += d * t; float cs = -dot(d, n); if (cs <= 0.) { n = normalize(n - d * (dot(n, d) + .02)); cs = -dot(d, n); }
        float f = fresnel(cs, 1., ior); vec3 m = reflect(d, n);
        // seen in the outside of the glass: the room, or low down the paper in front
        L += T * f * (m.z < 0. && o.z < 13. ? ground[c] : room(m) * mix(.3, 1., o.z / rods[j].w)); T *= 1. - f;
        d = refract(d, n, 1. / ior); o += d * .01; k = j; inside = true;
      } else {
        t = leave(o, d, rods[k], n); o += d * t; T *= exp(-IRON[c] * t); float cs = max(dot(d, n), 0.), f = fresnel(cs, ior, 1.);
        // the far wall reflects a little too: some frames follow that ray instead, weighted so the average is right
        if (f < .999) { bool back = turns == 0 && pick < .25; if (turns == 0) { T *= back ? f / .25 : (1. - f) / .75; } else T *= 1. - f; turns++; if (!back) { d = refract(d, -n, ior); o += n * .02; inside = false; if (o.z <= .05 && d.z < 0.) o.z = .001; continue; } }
        d = reflect(d, n); o -= n * .02;
      }
      if (T < .004) break;
    }
    return L;
  }
  void main() {
    vec2 px = (gl_FragCoord.xy + jitter) / ratio; vec3 d = vec3(0, ${CP.toFixed(6)}, ${(-SP).toFixed(6)});
    vec3 o = vec3(px.x, px.y / ${SP.toFixed(6)}, 0) - d * 1600.;
    col = vec4(vec3(min(look(o, d, chan, index(chan, wave)), 6.)), 1); // one colour a pass: a shader a third the size, much quicker to build
  }`;
  const PRINT = `#version 300 es
  precision highp float; uniform sampler2D sum; out vec4 col;
  void main() { vec3 v = texelFetch(sum, ivec2(gl_FragCoord.xy), 0).rgb; v = mix(v, 1. - .3 * exp(-(v - .7) / .3), step(.7, v)); v = mix(v * 12.92, 1.055 * pow(max(v, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, v));
    col = vec4(v + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255., 1); }`;

  /* ══ A picture on one canvas. set({ w, h, rods, plates, next }): rods are [x, y on screen of the foot, radius, height] ══ */
  function Picture(cv) {
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
    let scene = null, P = null, tex = null, n = 0, raf = 0, seen = true, W = 0, H = 0, ratio = 1, deep = 0;
    const program = (vs, fs) => {
      const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p); const at = {}; return { p, u: (k) => k in at ? at[k] : (at[k] = gl.getUniformLocation(p, k)) };
    };
    const target = (w, h, filter) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, filter)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
    // the shaders take a few seconds to build the first time: that runs beside the page, which stays usable, and the glass appears after
    const slow = gl.getExtension('KHR_parallel_shader_compile'); let built = false;
    const ready = () => { if (built) return true; const all = Object.values(P); if (slow && !all.every((x) => gl.getProgramParameter(x.p, slow.COMPLETION_STATUS_KHR))) return false; all.forEach((x) => { if (!gl.getProgramParameter(x.p, gl.LINK_STATUS) && !gl.isContextLost()) console.error('GLASS', gl.getProgramInfoLog(x.p), gl.getAttachedShaders(x.p).map((y) => gl.getShaderInfoLog(y)).join('')); }); performance.mark('pace-glass-built'); return built = true; };
    const make = () => { built = false; const g = linear(css('--bg')).map((v) => v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); gl.clearColor(g[0], g[1], g[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); P = { photon: program(PHOTON, SPLAT), camera: program(FULL, CAMERA), print: program(FULL, PRINT) }; gl.bindVertexArray(gl.createVertexArray()); tex = null; };
    function size() {
      if (tex) [tex.sum, tex.caustic].forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); });
      ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.7e6 / (W * H))); cv.width = Math.round(W * ratio); cv.height = Math.round(H * ratio); cv.style.width = W + 'px'; cv.style.height = H + 'px'; deep = H / SP;
      tex = { sum: target(cv.width, cv.height, gl.NEAREST), caustic: target(Math.min(2048, Math.round(W)), Math.min(2048, Math.round(deep * .75)), gl.LINEAR) };
    }
    function optics(q, lamp) { gl.useProgram(q.p); gl.uniform4fv(q.u('rods'), scene.flat); gl.uniform1i(q.u('count'), scene.rods.length); gl.uniform3fv(q.u('lamp'), lamp); gl.uniform1f(q.u('bevel'), scene.bevel); gl.uniform2f(q.u('sheet'), W, deep); }
    function frame() {
      raf = 0; if (!scene || !seen || gl.isContextLost()) return;
      if (!ready()) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); go(); return; } // still building: the page's own colour
      const az = light * 1.5, el = .69, lamp = [Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)], c = tex.caustic, i = n + 1;
      // photons
      gl.enable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.viewport(0, 0, c.w, c.h); if (!n) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.blendFunc(gl.ONE, gl.ONE); optics(P.photon, lamp); const each = 3 * Math.floor(PHOTONS / scene.rods.length / 3), rounds = n < 4 ? 4 : 2;
      gl.uniform1i(P.photon.u('each'), each); gl.uniform1f(P.photon.u('texel'), c.w * c.h / (W * deep));
      for (let r = 0; r < rounds; r++) { gl.uniform1f(P.photon.u('seed'), ++shot); gl.drawArrays(gl.POINTS, 0, each * scene.rods.length); } shots = n ? shots + rounds : rounds;
      // one more look through the camera, averaged in
      const q = P.camera; gl.bindFramebuffer(gl.FRAMEBUFFER, tex.sum.f); gl.viewport(0, 0, cv.width, cv.height); gl.blendColor(0, 0, 0, 1 / i); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); optics(q, lamp);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.t); gl.uniform1i(q.u('caustic'), 0); gl.uniform1f(q.u('shots'), shots);
      gl.uniform2f(q.u('jitter'), halton(i, 2) - .5, halton(i, 3) - .5); gl.uniform1f(q.u('ratio'), ratio); gl.uniform1f(q.u('wave'), halton(i, 5)); gl.uniform1f(q.u('pick'), halton(i, 7)); gl.uniform1f(q.u('next'), scene.next);
      const a = halton(i, 11) * 6.283, b = .035 * Math.sqrt(halton(i, 13)); gl.uniform3f(q.u('wander'), Math.cos(a) * b, Math.sin(a) * b, 0);
      gl.uniform3fv(q.u('ground'), linear(css('--bg'))); gl.uniform3fv(q.u('accent'), linear(css('--signal'))); gl.uniform4fv(q.u('plates'), scene.plateFlat); gl.uniform1i(q.u('plateCount'), scene.plates.length);
      for (let c = 0; c < 3; c++) { gl.colorMask(c === 0, c === 1, c === 2, false); gl.uniform1i(q.u('chan'), c); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.colorMask(true, true, true, true);
      // print it
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(P.print.p); gl.bindTexture(gl.TEXTURE_2D, tex.sum.t); gl.uniform1i(P.print.u('sum'), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (++n < FRAMES) go();
    }
    let shot = 0, shots = 0;
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); }, again = () => { n = 0; go(); };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
    cv.addEventListener('webglcontextrestored', () => { gl.getExtension('EXT_color_buffer_float'); make(); if (W) { size(); again(); } });
    new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen && n < FRAMES) go(); }).observe(cv);
    make();
    return {
      again,
      set(s) {
        const up = (y) => (s.h - y) / SP; // a line on the screen, as a place on the paper
        scene = { rods: s.rods, plates: s.plates, next: s.next == null ? -1 : s.next, bevel: s.bevel || 3, flat: new Float32Array(MAX * 4), plateFlat: new Float32Array(32) };
        s.rods.forEach((r, i) => scene.flat.set([r[0], up(r[1]), r[2], r[3]], i * 4)); s.plates.forEach((p, i) => scene.plateFlat.set([p[0], up(p[3]), p[2], up(p[1])], i * 4));
        if (s.w !== W || s.h !== H || !tex) { W = s.w; H = s.h; size(); } again();
      }
    };
  }

  /* ══ The hub's stage ══ */
  let el = null, labs = [], W = 0, G = null, pic = null, sig = '', now = 0;
  function geometry() {
    const cols = W < 420 ? 3 : W < 640 ? 4 : W < 900 ? 5 : 7, rows = Math.ceil(labs.length / cols), cw = W / cols, R = clamp(cw * .23, 17, 36), tall = W < 640 ? 128 : 190; // tall: a rod's full height
    const top = tall * CP + 26, foot = R * SP + 20, label = 66; return { cols, rows, cw, R, tall, top, foot, label, row: top + foot + label, height: rows * (top + foot + label) };
  }
  function lay() {
    G = geometry(); const most = Math.max(10, ...labs.map((l) => l.n)), h = Math.ceil(G.height), at = (i) => [(i % G.cols + .5) * G.cw, Math.floor(i / G.cols) * G.row + G.top];
    el.box.style.height = h + 'px';
    if (pic) pic.set({ w: W, h, next: labs.findIndex((l) => l.next), bevel: G.R > 24 ? 3.4 : 2.4, rods: labs.map((l, i) => [...at(i), G.R, l.n / most * G.tall]), plates: Array.from({ length: G.rows }, (_, r) => [0, r * G.row + 8, W, r * G.row + G.top + G.foot]) });
    el.over.innerHTML = labs.map((l, i) => {
      const [x, y] = at(i);
      return `<a class="gl-lab${l.next ? ' next' : ''}" href="${esc(l.href)}" style="left:${(x - G.cw / 2).toFixed(1)}px;top:${(y - G.top + 8).toFixed(1)}px;width:${G.cw.toFixed(1)}px;height:${(G.row - 14).toFixed(1)}px" aria-label="${esc(l.name)}${l.next ? ', up next' : ''}. Trained on ${plural(l.n, 'day')} of the last ${SPAN}. ${esc(l.when)}.${l.score != null ? ` Score ${l.score}.` : ''}"><span class="gl-name"><b>${esc(l.name)}</b><i>${l.n}</i></span><span>${l.next ? '<em>Up next</em>' : esc(l.when)}</span></a>`;
    }).join('');
  }
  function setLight(v) { light = clamp(v, -1, 1); el.range.value = light; el.range.setAttribute('aria-valuetext', light < -.2 ? 'From the left' : light > .2 ? 'From the right' : 'From the front'); try { localStorage.setItem(KEY, light.toFixed(2)); } catch (e) { /* storage blocked */ } if (pic) pic.again(); }
  function build() {
    el = { box: document.createElement('div'), bar: document.createElement('div') }; el.box.className = 'gl'; el.bar.className = 'gl-bar';
    el.box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="gl-over"></div>';
    el.bar.innerHTML = `<label class="gl-light"><span>Move the light</span><input type="range" min="-1" max="1" step="0.01"></label><p>The taller the glass, the more of the last ${SPAN} days you trained there. A ring with no glass is a lab with none.</p>`;
    el.over = el.box.querySelector('.gl-over'); el.range = el.bar.querySelector('input'); el.range.value = light;
    pic = Picture(el.box.querySelector('canvas')); if (!pic) { el.box.classList.add('no-gl'); el.bar.querySelector('label').hidden = true; el.bar.querySelector('p').textContent = `This browser can't draw the glass. The number beside each lab is the days you trained there, out of the last ${SPAN}.`; }
    el.range.addEventListener('input', () => setLight(+el.range.value));
    // with a mouse, drag across the glass to move the light; a press without a drag still opens the lab
    let grab = null, moved = false;
    el.box.addEventListener('dragstart', (e) => e.preventDefault());
    el.box.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; grab = [e.clientX, light]; moved = false; });
    window.addEventListener('pointermove', (e) => { if (!grab) return; const d = e.clientX - grab[0]; if (Math.abs(d) > 4) moved = true; if (moved) setLight(grab[1] + d / W * 2.4); });
    window.addEventListener('pointerup', () => { grab = null; });
    el.box.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    new ResizeObserver(() => { const w = el.box.clientWidth; if (!w || w === W || !labs.length) return; W = w; lay(); }).observe(el.box);
  }
  window.paceGlass = function (stage, groups) {
    if (!stage) return;
    if (!el) build();
    now = dayNo(Date.now());
    labs = groups.flatMap((g) => g.items.map((l) => { const set = daySet(l.days); let n = 0; for (let i = 0; i < SPAN; i++) if (set.has(now - i)) n++; return Object.assign({}, l, { n }); })).slice(0, MAX);
    if (!labs.length) return;
    stage.replaceChildren(el.box); stage.insertAdjacentElement('afterend', el.bar);
    const s = JSON.stringify([now, labs.map((l) => [l.id, l.n, l.score, l.when, l.next])]), w = el.box.clientWidth; if (!w || (s === sig && w === W)) return; // the hub drew itself again and nothing here changed
    sig = s; W = w; lay();
  };

  /* ══ A lab's opening picture: its last 13 weeks, a rod a week as tall as the days trained in it, this week at the right ══ */
  const WEEKS = 13;
  function picture(cut) {
    const lab = (window.PACE_LABS || []).find((l) => l.id === root.getAttribute('data-pace-lab')); if (!lab) return;
    cut.dataset.glass = '1'; cut.removeAttribute('aria-hidden');
    let s = null; try { s = lab.summarize(JSON.parse(localStorage.getItem(lab.key)) || {}); } catch (e) { /* nothing saved yet */ }
    const set = daySet(s ? (s.days || []).concat(s.last || []) : []), t = dayNo(Date.now()), weeks = Array(WEEKS).fill(0); for (let i = 0; i < WEEKS * 7; i++) if (set.has(t - i)) weeks[WEEKS - 1 - Math.floor(i / 7)]++;
    cut.innerHTML = '<canvas aria-hidden="true"></canvas><p></p>'; const [cv, note] = cut.children, n = weeks.reduce((a, b) => a + b, 0);
    note.textContent = n ? `Your last ${WEEKS} weeks, this one at the right. The taller the glass, the more days you trained: ${plural(n, 'day')} in all.` : `Your last ${WEEKS} weeks, all empty so far. Your first session puts a piece of glass on the last ring.`;
    const p = Picture(cv); if (!p) { cv.remove(); return; }
    const draw = () => {
      const w = cut.clientWidth, h = cut.clientHeight - note.offsetHeight; if (!w || h < 60) return;
      const cw = w / WEEKS, R = Math.min(cw * .3, h * .13, 30), base = h - R * SP - 16;
      p.set({ w, h, bevel: R > 20 ? 3 : 1.8, rods: weeks.map((d, i) => [(i + .5) * cw, base, R, d / 7 * (base - R * SP - 12) / CP]), plates: [[0, 0, w, h]] });
    };
    draw(); let was = cut.clientWidth; new ResizeObserver(() => { if (cut.clientWidth !== was) { was = cut.clientWidth; draw(); } }).observe(cut);
  }
  if (root.hasAttribute('data-pace-lab')) document.addEventListener('DOMContentLoaded', () => {
    const all = () => document.querySelectorAll('.cut:not([data-glass])').forEach(picture); all(); let due = 0;
    new MutationObserver(() => { if (!due) due = requestAnimationFrame(() => { due = 0; all(); }); }).observe(document.body, { childList: true, subtree: true }); // labs draw this page again when you return to it
  });
})();
