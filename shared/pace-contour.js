/* PACE // CONTOUR: the page as one sheet of clear glass, with your labs as the hills in it.
 * - A hill is as high as the days you trained that lab in the last 30, drawn as a survey map: one line for every two days, a
 *   heavier one at 11 and 21. The hub maps all the labs (window.paceContour); a lab's opening picture (.cut) is its own hill
 *   over the last three months.
 * - Light goes through the sheet and lands on the page. It bends away from whatever is raised (the hills, and every box and
 *   button), so it gathers in the valleys and the gaps. It is worked out for real, ray by ray, red, green and blue apart.
 *   Around the hills the pattern is your data; elsewhere it is the boxes and a slow swell in the glass, which means nothing.
 * - The light lies on the page and scrolls with it. It is made in a worker in strips, those near the screen first, and a strip
 *   is only made again when something on it has moved.
 * Loaded by shared/pace-theme.js for the CONTOUR theme. */
(function () {
  'use strict';
  const root = document.documentElement, DAY = 864e5, SPAN = 30, NS = 'http://www.w3.org/2000/svg';
  const BOXES = '.topbar, .hub-side, .pace-side, .labbar, .hero-card, .grid.hero, .panel, .module-card, .status-card, .lab-card, .syllabus-card, .prob-list, .ink-stack-box, .stage-hud, .circuit-banner, .stage-arena, .theme-menu, .modal-card, .hub-toast, .cv-panel, .move-bar, .cn-box, .ct, .hm-3d, .hm-grid-wrap, .lx-pill, .lx-block, #pace-return, .side-open, html:is([data-pace-lab="typelab"], [data-pace-lab="mathlab"], [data-pace-lab="pianolab"]) .grid:not(.hero)';
  // where each lab stands, on a wide map and on a phone's
  const WIDE = { w: 620, h: 340, cut: 239, at: { neuropace: [230, 72], logiclab: [72, 46], mathlab: [108, 128], codepace: [365, 58], careerpace: [552, 48], cpepace: [468, 96], examlab: [352, 218], speakpace: [205, 232], goalpace: [566, 142], typelab: [478, 238], pianolab: [72, 248], designlab: [562, 216], bodypace: [552, 296] }, spare: [[300, 312], [410, 310], [150, 310]] };
  const TALL = { w: 360, h: 610, cut: 285, at: { neuropace: [112, 98], logiclab: [52, 26], mathlab: [56, 192], codepace: [232, 62], careerpace: [304, 18], cpepace: [290, 158], examlab: [252, 264], speakpace: [104, 304], goalpace: [66, 566], typelab: [262, 390], pianolab: [98, 438], designlab: [292, 492], bodypace: [186, 556] }, spare: [[190, 490], [300, 570], [190, 200]] };

  /* ══ The ground ══ Also run inside the worker, as text, so it uses nothing from outside itself. */
  function ground(hills) {
    const wx = (x, y) => 7 * Math.sin(y / 21) + 4 * Math.sin(x / 15 + y / 40), wy = (x, y) => 6 * Math.sin(x / 25) + 4 * Math.sin(y / 12 + x / 33);
    const G = hills.filter((g) => g.d > 0).map((g) => ({ g, X: g.x + wx(g.x, g.y) * g.sq, Y: g.y + wy(g.x, g.y) * g.sq, sx: g.s * 1.12, sy: g.s * .92 * g.sq, h: g.d + .4 }));
    // hills meet in a pass and don't add up: a summit is as high as its own days
    const f = (x, y, own) => { const u = wx(x, y), v = wy(x, y); let t = 0, top = 0, who = null; for (const e of G) { const a = (x + u * e.g.sq - e.X) / e.sx, b = (y + v * e.g.sq - e.Y) / e.sy, q = (a * a + b * b) / 1.5; if (q > 11) continue; const z = e.h * Math.exp(-q), z2 = z * z; t += z2 * z2; if (z > top) { top = z; who = e.g; } } return own ? who : Math.sqrt(Math.sqrt(t + 1e-9)); };
    return f;
  }
  /* ══ The light ══ One strip of the page, in page pixels. */
  function strip(job, ground) { // res: how fine, 1 for a dot per page pixel. PAD: a little more above and below, so the blur meets at the seams
    const PAD = 48, { x: x0, w: pw, maps, boxes, bg, res } = job, y0 = job.y - PAD, ph = job.h + 2 * PAD, pad = PAD * res, w = Math.ceil(pw * res), h = Math.ceil(job.h * res) + 2 * pad, sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }, S = 1.7;
    const tone = Array.from({ length: 1024 }, (_, i) => (1 - Math.exp(-Math.max(0, i / 32 - 1.06) * .32)) * .8), M = maps.map((m) => ({ ...m, f: ground(m.hills) })), n = res < 1 ? 5 : 3, O = 130, gw = Math.ceil((pw + 2 * O) / n) + 3, gh = Math.ceil((ph + 2 * O) / n) + 3, F = new Float32Array(gw * gh);
    for (let j = 0; j < gh; j++) { const y = y0 - O + j * n, near = boxes.filter((b) => y > b[1] - 2 && y < b[1] + b[3] + 2);
      for (let i = 0; i < gw; i++) { const x = x0 - O + i * n; let z = 0, out = 1, q = 0;
        for (const m of M) { const mx = (x - m.x) / m.k, my = (y - m.y) / m.k; if (mx < -140 || my < -140 || mx > m.w + 140 || my > m.h + 140) continue; z += m.k * m.k * m.gain * m.f(mx, my); if (m.calm) { const dx = Math.max(-mx, mx - m.w), dy = Math.max(-my, my - m.h), d = dx > 0 && dy > 0 ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy); out *= sm((d + 26 + 13 * Math.sin(my / 29 + 1) + 12 * Math.sin(mx / 37)) / 95); } }
        for (const b of near) { const ax = Math.abs(x - b[0] - b[2] / 2) - b[2] / 2 + b[4]; if (ax > b[4] + 2) continue; const ay = Math.abs(y - b[1] - b[3] / 2) - b[3] / 2 + b[4], d = b[4] - (ax > 0 && ay > 0 ? Math.sqrt(ax * ax + ay * ay) : ax > ay ? ax : ay), e = sm(d / 18); if (e > q) q = e; }
        if (out > .001) { const u = x / S, v = y / S; z += out * (1 - .72 * q) * 9 * S * S * (Math.sin(u / 58 + v / 64 + .4 + .6 * Math.sin(v / 70)) + Math.sin(u / 90 - v / 46 + 2 + .7 * Math.sin(u / 80))); }
        F[j * gw + i] = z + q * 1.7; } }
    const D = [0, 1, 2].map(() => new Uint16Array(w * h)), [R, Q, U] = D, step = .5 / res, K = -170 / (2 * n) * res, k0 = K * .93, k1 = K, k2 = K * 1.07, W = pw + 2 * O - 9, V = ph + 2 * O - 9;
    for (let y = 6; y < V; y += step) { const v = y / n, j = v | 0, b = v - j, row = j * gw, sy = (y - O) * res;
      for (let x = 6; x < W; x += step) { const u = x / n, i = u | 0, a = u - i, o = row + i, p = o + gw, A = (1 - a) * (1 - b), B = a * (1 - b), C = (1 - a) * b, E = a * b, f0 = F[o], f1 = F[o + 1], g0 = F[p], g1 = F[p + 1], sx = (x - O) * res;
        const dx = (f1 - F[o - 1]) * A + (F[o + 2] - f0) * B + (g1 - F[p - 1]) * C + (F[p + 2] - g0) * E, dy = (g0 - F[o - gw]) * A + (g1 - F[o - gw + 1]) * B + (F[p + gw] - f0) * C + (F[p + gw + 1] - f1) * E;
        let X = sx + dx * k0, Y = sy + dy * k0; if (X >= 0 && Y >= 0 && X < w && Y < h) R[(Y | 0) * w + (X | 0)]++;
        X = sx + dx * k1; Y = sy + dy * k1; if (X >= 0 && Y >= 0 && X < w && Y < h) Q[(Y | 0) * w + (X | 0)]++;
        X = sx + dx * k2; Y = sy + dy * k2; if (X >= 0 && Y >= 0 && X < w && Y < h) U[(Y | 0) * w + (X | 0)]++; } }
    const px = new Uint8ClampedArray(w * (h - 2 * pad) * 4).fill(255), per = 4, T = new Float32Array(w * h), N = new Float32Array(w * h), cover = new Float32Array(w * h);
    // how much of each dot is behind a box
    for (const b of boxes) { const l = (b[0] - x0) * res, t = (b[1] - y0) * res, bw = b[2] * res, bh = b[3] * res, rr = b[4] * res; for (let y = Math.max(0, Math.floor(t)); y < Math.min(h, t + bh); y++) for (let x = Math.max(0, Math.floor(l)); x < Math.min(w, l + bw); x++) { const ax = Math.abs(x + .5 - l - bw / 2) - bw / 2 + rr, ay = Math.abs(y + .5 - t - bh / 2) - bh / 2 + rr, d = rr - (ax > 0 && ay > 0 ? Math.sqrt(ax * ax + ay * ay) : ax > ay ? ax : ay), k = d < 0 ? 0 : d > 1 ? 1 : d; if (k > cover[y * w + x]) cover[y * w + x] = k; } }
    // a running average along rows (or columns), which done three times is a smooth blur
    const rad = Math.max(1, Math.round(13 * res)), run = (src, dst, len, lines, step, jump) => { const m = 1 / (2 * rad + 1); for (let q = 0; q < lines; q++) { const o = q * jump, end = o + (len - 1) * step; let sum = src[o] * (rad + 1); for (let i = 1; i <= rad; i++) sum += src[Math.min(end, o + i * step)]; for (let i = 0; i < len; i++) { dst[o + i * step] = sum * m; sum += src[Math.min(end, o + (i + rad + 1) * step)] - src[Math.max(o, o + (i - rad) * step)]; } } };
    for (let c = 0; c < 3; c++) { const d = D[c]; // a small blur takes the grain of the ray grid out
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x; T[o] = (d[x ? o - 1 : o] + 2 * d[o] + d[x < w - 1 ? o + 1 : o]) / 4; }
      const L = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x, l = (T[y ? o - w : o] + 2 * T[o] + T[y < h - 1 ? o + w : o]) / 4 / per, t = .5 + .5 * Math.sin((x / res + x0) / 215 - (y / res + y0) / 170 + .6), tint = c === 0 ? 95 + 150 * t : c === 1 ? 150 - 12 * t : 245 - 165 * t; L[o] = (tint * .85 + 30) * tone[l < 31.9 ? (l * 32) | 0 : 1023]; }
      // a box stands above the page: what is under it is out of focus
      if (boxes.length) { run(L, T, w, h, 1, w); run(T, N, h, w, w, 1); run(N, T, w, h, 1, w); run(T, N, h, w, w, 1); run(N, T, w, h, 1, w); run(T, N, h, w, w, 1); }
      for (let y = pad; y < h - pad; y++) for (let x = 0; x < w; x++) { const o = y * w + x, k = cover[o]; px[((y - pad) * w + x) * 4 + c] = bg[c] + (k ? L[o] * (1 - k) + N[o] * 1.7 * k : L[o]); } }
    return px;
  }
  const crew = []; // up to three workers, each { w, job }
  try { const src = URL.createObjectURL(new Blob([`const ground=${ground};const strip=${strip};onmessage=(e)=>{const p=strip(e.data,ground);postMessage(p,[p.buffer])}`], { type: 'text/javascript' })); for (let i = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); i--;) { const c = { w: new Worker(src), job: null }; c.w.onmessage = (e) => done(c, e.data); c.w.onerror = () => { c.w = null; if (c.job) run(c, c.job); }; crew.push(c); } } catch (e) { if (!crew.length) crew.push({ w: null, job: null }); /* made on the page's own thread */ }

  const TALLNESS = 800, strips = new Map(); let sheet = null; // strips: number → its canvas, what it shows and what it should
  const loose = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  // where a box is laid out, whatever animation it is in
  const spot = (el) => { let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
  const lift = (el) => { const w = el.offsetWidth, h = el.offsetHeight; return w && h ? [...spot(el), w, h, Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2)] : null; };
  const survey = () => ({
    boxes: [...document.querySelectorAll('[data-glass="out"], .rs-disc')].filter((el) => !el._loose).map(lift).filter(Boolean),
    maps: [...document.querySelectorAll('.cn-map')].filter((el) => el.offsetWidth && el._hills).map((el) => { const [x, y] = spot(el); return { x, y, k: el.offsetWidth / el._w, w: el._w, h: el._h, hills: el._hills, calm: el._calm, gain: el._calm ? 1 : .5 }; })
  });
  const BG = [12, 16, 22];
  let land = { boxes: [], maps: [] };
  function plan() {
    if (!sheet) return; const top = scrollY, H = Math.max(document.body.offsetTop + document.body.offsetHeight, innerHeight), w = root.clientWidth; sheet.style.height = H + 'px';
    const want = []; for (let i = Math.max(0, Math.floor((top - 700) / TALLNESS)); i * TALLNESS < Math.min(H, top + innerHeight + 700); i++) want.push(i);
    strips.forEach((s, i) => { if (Math.abs(i * TALLNESS - top) > 6000) { s.cv.remove(); strips.delete(i); } });
    const todo = [];
    for (const i of want) { const y = i * TALLNESS, hit = (a, b) => b > y - 200 && a < y + TALLNESS + 200, job = { x: 0, y, w, h: Math.min(TALLNESS, H - y), bg: BG, boxes: land.boxes.filter((b) => hit(b[1], b[1] + b[3])), maps: land.maps.filter((m) => hit(m.y - 140 * m.k, m.y + (m.h + 140) * m.k)) }; if (job.h < 1) continue;
      const sig = JSON.stringify([w, job.boxes, job.maps, job.h]), s = strips.get(i); if (s && s.sig === sig && s.res === 1 || crew.some((c) => c.job && c.job.i === i)) continue; job.res = s ? 1 : .5; /* a strip seen for the first time comes quick and coarse, then again in full */ todo.push({ i, sig, job, far: Math.abs(y + TALLNESS / 2 - top - innerHeight / 2) }); }
    todo.sort((a, b) => a.job.res - b.job.res || a.far - b.far).forEach((t) => { const c = crew.find((c) => !c.job); if (c) run(c, t); });
  }
  function run(c, t) { c.job = t; if (c.w) c.w.postMessage(t.job); else setTimeout(() => done(c, strip(t.job, ground)), 30); }
  function done(c, p) {
    const b = c.job; c.job = null;
    if (b.put) b.put(p); else { const s = strips.get(b.i), cv = document.createElement('canvas'); const W = Math.ceil(b.job.w * b.job.res); cv.width = W; cv.height = p.length / 4 / W; cv.style.cssText = `top:${b.job.y}px;width:${b.job.w}px;height:${b.job.h}px`; cv.getContext('2d').putImageData(new ImageData(p, W), 0, 0); if (s) { cv.style.animation = 'none'; s.cv.replaceWith(cv); } else sheet.append(cv); strips.set(b.i, { cv, sig: b.sig, res: b.job.res }); }
    plan();
  }
  // the lock-in screen covers the page, so it has a sheet of its own, bent by its disc
  function lockin(el) {
    const btn = el.querySelector('.lockin-btn'), c = crew.find((c) => !c.job); if (!btn || !c) return void setTimeout(() => el.isConnected && lockin(el), 60); const r = btn.getBoundingClientRect(), w = innerWidth, h = innerHeight;
    run(c, { i: -1, job: { x: 0, y: 0, w, h, bg: BG, res: 1, maps: [], boxes: [[r.left, r.top, r.width, r.height, r.width / 2]] }, put: (p) => { const cv = document.createElement('canvas'); cv.className = 'cn-lock'; cv.width = w; cv.height = h; cv.getContext('2d').putImageData(new ImageData(p, w, h), 0, 0); el.prepend(cv); } });
  }

  /* ══ Boxes ══ */
  let settle = 0; const moved = () => { clearTimeout(settle); settle = setTimeout(() => { land = survey(); plan(); }, 90); };
  const grown = new ResizeObserver(moved);
  function dress() {
    document.querySelectorAll(BOXES).forEach((el) => { const kind = el.parentElement && el.parentElement.closest('[data-glass]') ? 'in' : 'out'; if (el.dataset.glass === kind) return; el.dataset.glass = kind; el._loose = loose(el); grown.observe(el); });
    document.querySelectorAll('.cut:not([data-days])').forEach(picture);
  }

  /* ══ The map ══ */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const dayNo = (t) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  const daySet = (days) => new Set((days || []).filter((t) => t != null && Number.isFinite(+new Date(t))).map(dayNo));
  const count = (set, from, n) => { let c = 0; for (let i = 0; i < n; i++) if (set.has(from - i)) c++; return c; };
  const hill = (x, y, d, sq, more) => Object.assign({ x, y, d, sq, s: 17 + Math.min(d, 24) * 2.1 }, more);
  // the lines, found by walking the ground square by square; the hill marked `next` gets its own colour
  function lines(hills, x0, y0, x1, y1, c) {
    const f = ground(hills), W = Math.ceil((x1 - x0) / c) + 1, H = Math.ceil((y1 - y0) / c) + 1, V = new Float32Array(W * H); let top = 0, s = '';
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) top = Math.max(top, V[j * W + i] = f(x0 + i * c, y0 + j * c));
    for (let z = 1; z <= top; z += 2) { let p = '', q = '';
      for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const o = j * W + i, a = V[o] - z, b = V[o + 1] - z, d = V[o + W + 1] - z, e = V[o + W] - z; if ((a < 0) === (b < 0) && (b < 0) === (d < 0) && (d < 0) === (e < 0)) continue;
        const X = x0 + i * c, Y = y0 + j * c, h = [], add = (x, y) => h.push(x.toFixed(1) + ' ' + y.toFixed(1)); if (a * b < 0) add(X + c * a / (a - b), Y); if (b * d < 0) add(X + c, Y + c * b / (b - d)); if (d * e < 0) add(X + c * e / (e - d), Y + c); if (e * a < 0) add(X, Y + c * a / (a - e));
        if (h.length > 1) { const t = `M${h[0]}L${h[1]}`, who = f(X, Y, true); if (who && who.next) q += t; else p += t; } }
      const heavy = z % 10 === 1 && z > 1; s += `<path class="${heavy ? 'hv' : ''}" style="stroke-opacity:${Math.min(1, .42 + z * .022).toFixed(2)}" d="${p}"/>${q ? `<path class="nx${heavy ? ' hv' : ''}" d="${q}"/>` : ''}`; }
    return s;
  }
  function chart(el, size, hills, inner, c, spill, calm) { el.className = 'cn-map'; el._calm = !!calm; // calm: only its hills shape the light there
    el._w = size.w; el._h = size.h; el._hills = hills; el.style.aspectRatio = size.w + ' / ' + size.h; el.innerHTML = `<svg viewBox="0 0 ${size.w} ${size.h}" aria-hidden="true">${lines(hills, -spill[0], -spill[1], size.w + spill[0], size.h + spill[2], c)}${inner || ''}</svg>`; }
  const pc = (v, of) => (v / of * 100).toFixed(2) + '%';

  let sig = '', view = null, last = null;
  window.paceContour = function (stage, groups) {
    if (!stage) return; last = [stage, groups]; const now = dayNo(Date.now()), size = (stage.clientWidth || innerWidth) < 640 ? TALL : WIDE; let spare = 0;
    const labs = groups.flatMap((g) => g.items.map((l) => { const set = daySet(l.days); return Object.assign({}, l, { set, n: count(set, now, SPAN) }); })); if (!labs.length) return;
    labs.forEach((l) => { const at = size.at[l.id] || size.spare[spare++ % size.spare.length]; l.x = at[0]; l.y = at[1]; });
    const s = JSON.stringify([now, size.w, labs.map((l) => [l.id, l.n, l.when, l.next])]);
    if (s !== sig || !view) { sig = s; view = document.createElement('div'); view.className = 'cn'; const map = document.createElement('div'), hills = labs.map((l) => hill(l.x, l.y, l.n, 1, { next: !!l.next })), Y = size.cut;
      chart(map, size, hills, `<path class="cn-cut" d="M14 ${Y}H${size.w - 14}"/>`, 4, [24, 40, 40], true);
      map.insertAdjacentHTML('beforeend', `<i class="cn-end" style="left:0;top:${pc(Y, size.h)}" aria-hidden="true">A</i><i class="cn-end b" style="left:100%;top:${pc(Y, size.h)}" aria-hidden="true">B</i>` + labs.map((l) => `<a class="cn-lab${l.next ? ' next' : ''}" href="${esc(l.href)}" style="left:${pc(l.x, size.w)};top:${pc(l.y, size.h)}" title="${esc(l.when)}" aria-label="${esc(l.name)}${l.next ? ', up next' : ''}. Trained on ${plural(l.n, 'day')} of the last ${SPAN}. ${esc(l.when)}."><b>${esc(l.name)}</b> <span>${l.n}</span>${l.next ? '<em>Up next</em>' : ''}</a>`).join(''));
      // the same ground from the side, along A to B
      const f = ground(hills), P = 140, tall = 100, up = Math.max(10, ...labs.map((l) => l.n)), yy = (z) => 104 - z / up * tall; let d = ''; for (let i = 0; i <= P; i++) d += `${i ? 'L' : 'M'}${(i / P * 400).toFixed(1)} ${yy(f(14 + i / P * (size.w - 28), Y)).toFixed(1)}`;
      const ticks = up > 20 ? [0, 10, 20] : up > 10 ? [0, 5, 10] : [0, 5], over = labs.filter((l) => l.n && Math.abs(l.y - Y) <= 24).sort((a, b) => a.x - b.x);
      const best = labs.reduce((a, b) => (b.n > a.n ? b : a)), wk = [...Array(12).keys()].map((i) => count(best.set, now - (11 - i) * 7, 7));
      view.append(map); view.insertAdjacentHTML('beforeend', `<div class="cn-two"><section class="cn-box"><h3>Section A to B <span>days of ${SPAN}</span></h3><div class="cn-side"><svg viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cnf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cbff" stop-opacity=".62"/><stop offset=".5" stop-color="#5f93e8" stop-opacity=".18"/><stop offset="1" stop-color="#ffb27a" stop-opacity=".46"/></linearGradient></defs>${ticks.map((t) => `<path class="tick" d="M0 ${yy(t)}H400"/>`).join('')}<path d="${d}L400 104L0 104Z" fill="url(#cnf)"/><path class="top" d="${d}"/></svg>${ticks.slice(1).map((t) => `<i style="top:${pc(yy(t), 110)}">${t}</i>`).join('')}</div><p class="cn-under">${over.map((l) => `<span style="left:${pc(l.x - 14, size.w - 28)}">${esc(l.name)}</span>`).join('')}</p></section>
        <section class="cn-box"><h3>${esc(best.n ? best.name : 'Last')}${best.n ? ', 12 weeks' : ' 12 weeks'} <span>days a week</span></h3><div class="cn-weeks" role="img" aria-label="Days trained in each of the last 12 weeks: ${wk.join(', ')}">${wk.map((n) => `<span>${[6, 5, 4, 3, 2, 1, 0].map((k) => `<i${k < n ? ' class="on"' : ''}></i>`).join('')}</span>`).join('')}</div><p class="cn-under"><span style="left:0">12 weeks ago</span><span style="left:100%">This week</span></p></section></div>`); }
    stage.replaceChildren(view); dress(); moved();
  };
  function picture(cut) {
    const lab = (window.PACE_LABS || []).find((l) => l.id === root.getAttribute('data-pace-lab')); cut.dataset.days = '1'; if (!lab) return; cut.removeAttribute('aria-hidden');
    let s = null; try { s = lab.summarize(JSON.parse(localStorage.getItem(lab.key)) || {}); } catch (e) { /* nothing saved yet */ }
    const set = daySet(s ? (s.days || []).concat(s.last || []) : []), now = dayNo(Date.now()), n = [60, 30, 0].map((b) => count(set, now - b, 30)), slim = (cut.clientWidth || 900) < 600, gap = slim ? 110 : 200, x0 = slim ? 55 : 110, size = slim ? { w: 330, h: 92 } : { w: 620, h: 112 }, y = slim ? 42 : 54, map = document.createElement('div');
    chart(map, size, n.map((d, i) => hill(x0 + i * gap, y, d, .5, slim ? { s: (17 + Math.min(d, 24) * 2.1) * .6 } : {})), '', slim ? 2 : 3, [slim ? 6 : 20, 8, 8]);
    map.insertAdjacentHTML('beforeend', n.map((d, i) => `<span class="cn-lab" style="left:${pc(x0 + i * gap, size.w)};top:${pc(y, size.h)}"><b>${[slim ? 'Before' : 'Two months ago', 'Last month', 'Now'][i]}</b> <span>${d}</span></span>`).join(''));
    const all = n[0] + n[1] + n[2]; cut.innerHTML = `<p>${all ? `Each hill is 30 days, as high as the days you trained. ${all} of the last 90 so far.` : 'Flat ground so far. Each day you train here raises it.'}</p>`; cut.append(map);
  }

  document.addEventListener('DOMContentLoaded', () => {
    sheet = document.createElement('div'); sheet.className = 'cn-light'; sheet.setAttribute('aria-hidden', 'true'); document.body.prepend(sheet);
    dress(); land = survey(); plan(); grown.observe(document.body); const lock = document.querySelector('.lockin'); if (lock) lockin(lock); let wait = 0, scroll = 0;
    addEventListener('scroll', () => { if (!scroll) scroll = requestAnimationFrame(() => { scroll = 0; plan(); }); }, { passive: true });
    addEventListener('resize', () => { if (last && last[0].isConnected) window.paceContour(...last); moved(); });
    // the hub and the labs draw their pages again as you go
    new MutationObserver((list) => { if (list.every((m) => m.target === sheet)) return; if (!wait) wait = requestAnimationFrame(() => { wait = 0; dress(); moved(); }); }).observe(document.body, { childList: true, subtree: true });
  });
})();
