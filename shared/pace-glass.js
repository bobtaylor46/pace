/* PACE // GLASS: makes the interface out of glass, after photographs of real glass. Every box is a clear slab with a rounded
 * edge, and does to the page behind it what such a slab does:
 * - Refraction: the flat middle shows the page straight; the edge bends it inward, more the steeper it gets (Snell's law).
 *   The light lies on the page and scrolls with it, so what a box bends never changes: it is worked out once per box, from
 *   the picture itself, and scrolling costs nothing. Only the top bar bends live (an SVG filter in backdrop-filter),
 *   because the page really does pass under it.
 * - Dispersion: red, green and blue bend by slightly different amounts, so colour splits at the edge and nowhere else.
 * - Highlights: the edge mirrors a window up on the left with a hard outline, and light that went through the slab comes out
 *   at the lower right. A dark line runs inside the rim, where the edge is too steep to see through.
 * A box inside a box can't bend the page again, so it only gets the edge light. Shadows, type and graphs: shared/pace-glass.css.
 * On the hub, shared/hub.js calls paceGlass(stage, groups) after each render, for the graph of the last 30 days; in a lab,
 * the opening picture (.cut) is that graph for the lab's last 90. Loaded by shared/pace-theme.js for the GLASS theme. */
(function () {
  'use strict';
  const HERE = document.currentScript.src, DAY = 864e5, SPAN = 30, root = document.documentElement, NS = 'http://www.w3.org/2000/svg';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dayNo = (t) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const daySet = (times) => new Set((times || []).map(Number).filter((t) => t > 0).map(dayNo));

  /* ══ The slab ══ */
  const BOXES = '.topbar, .hub-side, .pace-side, .labbar, .hero-card, .grid.hero, .panel, .module-card, .status-card, .lab-card, .syllabus-card, .prob-list, .ink-stack-box, .stage-hud, .circuit-banner, .stage-arena, .theme-menu, .modal-card, .hub-toast, .cv-panel, .move-bar, .gl-tile, .ct, .hm-3d, .hm-grid-wrap, .lx-pill, .lx-block, #pace-return, .side-open, html:is([data-pace-lab="typelab"], [data-pace-lab="mathlab"], [data-pace-lab="pianolab"]) .grid:not(.hero)';
  const INDEX = 1.52, DEEP = 30, BIGGEST = 2600; // how thick the slab is under a 24px edge, and the tallest box that gets a map
  const bends = window.CSS && CSS.supports('backdrop-filter', 'url(#a)') && !/Firefox|(?:Version\/[\d.]+ .*Safari)/.test(navigator.userAgent); // only Chromium draws an SVG filter there
  const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // across the edge, t from 0 (outer rim) to 1 (flat): how steep it is, and how far a ray looking straight in is pushed inward
  const EDGE = Array.from({ length: 129 }, (_, i) => { const u = 1 - Math.max(i / 128, .012), a = Math.atan(.95 * u / Math.sqrt(1 - u * u)); return { tilt: Math.sin(a), push: Math.tan(a - Math.asin(Math.sin(a) / INDEX)) }; });
  const MOST = EDGE[0].push;
  const CPU = { willReadFrequently: true }; // these are read back as pictures, so keep them off the graphics card
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // one corner piece of an edge, worked out once and then stretched along the sides of any box with that edge
  const corners = new Map();
  function corner(r, edge, k, name, each) {
    const key = [r, edge, k, name].join(); if (corners.has(key)) return corners.get(key);
    const band = Math.ceil(Math.max(r, edge)) + 1, n = 2 * band + 2, N = Math.round(n * k), cv = canvas(N, N), c = cv.getContext('2d', CPU), im = c.createImageData(N, N), d = im.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = (x + .5) / k - n / 2, py = (y + .5) / k - n / 2, qx = Math.abs(px) - n / 2 + r, qy = Math.abs(py) - n / 2 + r; let nx = 0, ny = 0, dist;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; dist = r - l; } else if (qx > qy) { nx = 1; dist = r - qx; } else { ny = 1; dist = r - qy; }
      each(d, (y * N + x) * 4, nx * (Math.sign(px) || 1), ny * (Math.sign(py) || 1), dist, EDGE[Math.min(128, Math.max(0, Math.round(dist / edge * 128)))], Math.min(1, Math.max(0, dist / edge)));
    }
    c.putImageData(im, 0, 0); const out = { cv, b: band * k, N }; corners.set(key, out); return out;
  }
  function stretch(c, p, x, y, w, h) {
    const m = p.N - 2 * p.b, s = [0, p.b, p.b + m], sl = [p.b, m, p.b], bx = Math.min(p.b, w / 2), by = Math.min(p.b, h / 2), dx = [x, x + bx, x + w - bx], dw = [bx, w - 2 * bx, bx], dy = [y, y + by, y + h - by], dh = [by, h - 2 * by, by];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (dw[i] > 0 && dh[j] > 0) c.drawImage(p.cv, s[i], s[j], sl[i], sl[j], dx[i], dy[j], dw[i], dh[j]);
  }
  /* The light on the page (img/glass-field.webp), as pixels, and where the page puts it: the same sums as in pace-glass.css */
  let field = null, ready = false; // ready: the picture is in (or could not be had), so each box is painted once, not twice
  const spread_ = () => { const v = root.clientWidth, w = Math.max(v, 1600); return { x: (v - w) / 2, z: field.w / w }; };
  // what the edge of a box at `at` on the page shows: the light from further in, each colour from its own spot
  function bend(c, w, h, r, edge, k, at) {
    const W = c.canvas.width, H = c.canvas.height, im = c.createImageData(W, H), d = im.data, f = field.d, fw = field.w, fh = field.h, { x: ox, z } = spread_(), reach = DEEP * edge / 24, band = Math.ceil(Math.max(edge, r) * k) + 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x >= band && x < W - band && y >= band && y < H - band) { x = W - band - 1; continue; } // the flat middle: the page itself shows
      const X = (x + .5) / k, Y = (y + .5) / k, px = X - w / 2, py = Y - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r; let nx = 0, ny = 0, dist;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; dist = r - l; } else if (qx > qy) { nx = 1; dist = r - qx; } else { ny = 1; dist = r - qy; }
      if (dist < 0 || dist >= edge) continue; if (px < 0) nx = -nx; if (py < 0) ny = -ny;
      const p = EDGE[Math.round(dist / edge * 128)].push * reach, i = (y * W + x) * 4;
      for (let j = 0; j < 3; j++) {
        const q = p * (.88 + .12 * j), u = Math.max(0, Math.min(fw - 1.001, (at.x + X - nx * q - ox) * z)), v = (((at.y + Y - ny * q) * z) % fh + fh) % fh, u0 = u | 0, v0 = v | 0, v1 = (v0 + 1) % fh, a = u - u0, b = v - v0;
        d[i + j] = 1.25 * ((f[(v0 * fw + u0) * 4 + j] * (1 - a) + f[(v0 * fw + u0 + 1) * 4 + j] * a) * (1 - b) + (f[(v1 * fw + u0) * 4 + j] * (1 - a) + f[(v1 * fw + u0 + 1) * 4 + j] * a) * b); // the edge gathers light
      }
      d[i + 3] = 255 * Math.min(1, dist * k);
    }
    c.putImageData(im, 0, 0);
  }
  // hold: how much light the flat face keeps back (text sits on it); off: sides that run off the screen, so have no edge
  function slab(w, h, r, edge, hold, off, at) {
    const k = Math.min(1.5, window.devicePixelRatio || 1), over = 40, box = (z) => { const l = off.includes('l') ? over : 0, t = off.includes('t') ? over : 0; return [-l * z, -t * z, (w + l + (off.includes('r') ? over : 0)) * z, (h + t + (off.includes('b') ? over : 0)) * z]; };
    const cv = canvas(w * k, h * k), c = cv.getContext('2d', CPU); c.imageSmoothingEnabled = false;
    if (at && field) bend(c, w, h, r, edge, k, at);
    // the slab itself: darker across the face, clear at the edge, a fine bright line around it and a dark one inside where it is steepest
    stretch(c, corner(r, edge, k, 'body' + hold, (d, i, nx, ny, dist, e, t) => {
      if (dist < 0) return; const cover = Math.min(1, dist * k), line = 1 - smooth(.6, 1.7, dist), dark = smooth(1, 2.4, dist) * smooth(.66, .95, e.tilt) * .5, face = hold * (.22 + .78 * smooth(.25, 1, t)), lit = Math.abs(nx * .56 + ny * .83), a = Math.max(face, dark), w_ = line * (.2 + .34 * lit);
      const A = w_ + a * (1 - w_); d[i] = (255 * w_ + 9 * a * (1 - w_)) / A; d[i + 1] = (255 * w_ + 13 * a * (1 - w_)) / A; d[i + 2] = (255 * w_ + 22 * a * (1 - w_)) / A; d[i + 3] = A * 255 * cover;
    }), ...box(k));
    // the window it mirrors, up on the left: hard outline, one glazing bar, and it ends. Then what came through, at the lower right
    const side = (name, each, stops, a, b) => { const v = canvas(cv.width, cv.height), x = v.getContext('2d', CPU); x.imageSmoothingEnabled = false; stretch(x, corner(r, edge, k, name, each), ...box(k)); const g = x.createLinearGradient(...a, ...b); stops.forEach(([p, o]) => g.addColorStop(p, `rgba(0,0,0,${o})`)); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, v.width, v.height); c.drawImage(v, 0, 0); };
    const W = cv.width, H = cv.height, q = Math.min(W, H * 3), f = Math.min(H, W * 3);
    side('window', (d, i, nx, ny, dist, e) => { if (dist < 0) return; const lit = -nx * .56 - ny * .83, a = smooth(.62, .82, lit) * smooth(.52, .74, e.tilt) * (1 - smooth(.80, .85, e.tilt)); d[i] = 244; d[i + 1] = 249; d[i + 2] = 255; d[i + 3] = a * 190; }, [[0, 1], [.26, .85], [.264, 0], [.276, 0], [.28, .8], [.42, .5], [.424, 0], [1, 0]], [0, 0], [q, f * .35]);
    side('through', (d, i, nx, ny, dist, e) => { if (dist < 0) return; const lit = nx * .56 + ny * .83, a = smooth(.6, .9, lit) * smooth(.40, .72, e.tilt) * (1 - smooth(.76, .9, e.tilt)); d[i] = 255; d[i + 1] = 226; d[i + 2] = 200; d[i + 3] = a * 105; }, [[0, 1], [.25, .7], [.6, 0], [1, 0]], [W, H], [W - q, H - f * .35]);
    return cv;
  }
  // the top bar: the same edge as a filter over whatever passes under it
  let defs = null;
  function live(w, h, r, edge, off) {
    if (!bends) return 'none'; const reach = MOST * DEEP * edge / 24, over = 40, id = 'gl-live', box = () => [off.includes('l') ? -over : 0, off.includes('t') ? -over : 0, w + (off.includes('l') ? over : 0) + (off.includes('r') ? over : 0), h + (off.includes('t') ? over : 0) + (off.includes('b') ? over : 0)];
      const mv = canvas(w, h), m = mv.getContext('2d', CPU); m.imageSmoothingEnabled = false; m.fillStyle = 'rgb(128,128,128)'; m.fillRect(0, 0, w, h);
    stretch(m, corner(r, edge, 1, 'map', (d, i, nx, ny, dist, e) => { const p = dist >= edge ? 0 : e.push / MOST; d[i] = 127.5 - nx * p * 127.5 + .5; d[i + 1] = 127.5 - ny * p * 127.5 + .5; d[i + 2] = 128; d[i + 3] = 255; }), ...box());
    if (!defs) { defs = document.createElementNS(NS, 'svg'); defs.setAttribute('aria-hidden', 'true'); defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.append(defs); }
    const only = (j) => [0, 1, 2].map((y) => [0, 1, 2].map((x) => x === j && y === j ? 1 : 0).join(' ') + ' 0 0').join(' ') + ' 0 0 0 1 0';
    const el = document.createElementNS(NS, 'filter'); el.id = id; el.setAttribute('x', '0'); el.setAttribute('y', '0'); el.setAttribute('width', '100%'); el.setAttribute('height', '100%'); el.setAttribute('color-interpolation-filters', 'sRGB');
    const move = (z, to) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${(2 * reach * z).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="${to}"/>`;
    el.innerHTML = `<feImage href="${mv.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` + ([.88, 1, 1.12].map((z, j) => move(z, 'd' + j) + `<feColorMatrix in="d${j}" values="${only(j)}" result="c${j}"/>`).join('') + '<feBlend in="c0" in2="c1" mode="screen" result="a"/><feBlend in="a" in2="c2" mode="screen"/>');
    defs.replaceChildren(el); return `url(#${id})`;
  }
  const made = new Map(), late = new Set(); let due = 0; // made: what each box was last painted for, and its picture's address
  const floats = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  function fit(el, seen) { // seen: it is on screen, so don't wait for the browser to be idle before saving its picture
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h || h > BIGGEST) return;
    const inside = el.dataset.glass === 'in', off = el.matches('.topbar') ? 'tlr' : el.matches('.labbar') ? 'blr' : el.matches('.hub-side, .pace-side') ? 'tlb' : '', was = made.get(el) || {}, loose = inside || (was.w === w ? was.loose : floats(el));
    const b = el.getBoundingClientRect(), at = loose ? null : { x: Math.round(b.left + scrollX), y: Math.round(b.top + scrollY) }, key = [w, h, at && at.x, at && at.y, at && root.clientWidth, !!field].join(); if (was.key === key) return;
    const r = off ? 0 : Math.round(Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2)), edge = Math.min(inside ? 10 : h < 70 ? 14 : h < 260 ? 20 : 26, h / 2, w / 2);
    const hold = el.matches('.cv-panel') ? .92 : el.matches('.theme-menu, .modal-card, .hub-toast, .topbar, .labbar, #pace-return, .side-open') ? .82 : inside ? .22 : .6, now = { key, w, loose, url: was.url }; made.set(el, now);
    if (el.matches('.topbar')) el.style.setProperty('--gl-bend', live(w, h, r, edge, off));
    const pic = slab(w, h, r, edge, hold, off, at); if (seen) { el.style.setProperty('--gl-rim', `url(${pic.toDataURL()})`); now.url = 'data:'; return; }
    pic.toBlob((blob) => { if (!blob || made.get(el) !== now) return; const url = URL.createObjectURL(blob), img = new Image(); img.src = url; const put = () => { if (made.get(el) !== now) { URL.revokeObjectURL(url); return; } el.style.setProperty('--gl-rim', `url(${url})`); if (now.url) setTimeout(URL.revokeObjectURL, 1000, now.url); now.url = url; }; img.decode().then(put, put); });
  }
  // boxes on screen first, then the rest a few at a time, so the page stays quick
  const soon = (list) => { list.forEach((e) => late.add(e)); if (!due && ready) due = setTimeout(work, 0); };
  function work() {
    const t = performance.now(); due = 0;
    const near = (e) => { const b = e.getBoundingClientRect(); return b.bottom < 0 ? -b.bottom : Math.max(0, b.top - innerHeight); }, order = [...late].map((e) => [near(e), e]).sort((a, b) => a[0] - b[0]);
    for (const [far, el] of order) { late.delete(el); if (el.isConnected) fit(el, !far); if (performance.now() - t > 24) break; }
    if (late.size) due = setTimeout(work, 16);
  }
  const all = () => document.querySelectorAll('[data-glass]'), tidy = () => made.forEach((v, el) => { if (!el.isConnected) { if (v.url) URL.revokeObjectURL(v.url); made.delete(el); grown.unobserve(el); } });
  let settle = 0; const moved = () => { clearTimeout(settle); settle = setTimeout(() => { tidy(); soon([...all()]); }, 80); }; // something changed size: the boxes below it have moved
  const grown = new ResizeObserver(moved);
  function dress() {
    document.querySelectorAll(BOXES).forEach((el) => {
      const kind = el.parentElement && el.parentElement.closest('[data-glass]') ? 'in' : 'out'; if (el.dataset.glass === kind) { if (made.has(el) && made.get(el).url && !el.style.getPropertyValue('--gl-rim')) { made.delete(el); soon([el]); } return; }
      el.dataset.glass = kind; made.delete(el); soon([el]); grown.observe(el);
    });
    document.querySelectorAll('.cut:not([data-days])').forEach(picture);
  }

  /* ══ The hub's graph: a box for each lab, with its last 30 days ══ */
  const strip = (set, now, span) => { let s = ''; for (let i = span - 1; i >= 0; i--) s += set.has(now - i) ? '<i class="on"></i>' : '<i></i>'; return s; };
  let sig = '', box = null;
  window.paceGlass = function (stage, groups) {
    if (!stage) return; const now = dayNo(Date.now());
    const labs = groups.flatMap((g) => g.items.map((l) => { const set = daySet(l.days); let n = 0; for (let i = 0; i < SPAN; i++) if (set.has(now - i)) n++; return Object.assign({}, l, { set, n, group: g.name }); })); if (!labs.length) return;
    labs.sort((a, b) => (b.next ? 1 : 0) - (a.next ? 1 : 0)); // the one up next is the large box
    const s = JSON.stringify([now, labs.map((l) => [l.id, l.n, l.score, l.when, l.next])]);
    if (s !== sig || !box) { sig = s; box = document.createElement('div'); box.className = 'gl-tiles';
      box.innerHTML = labs.map((l) => `<a class="gl-tile${l.next ? ' next' : ''}" href="${esc(l.href)}" aria-label="${esc(l.name)}${l.next ? ', up next' : ''}. Trained on ${plural(l.n, 'day')} of the last ${SPAN}. ${esc(l.when)}.${l.score != null ? ` Score ${l.score}.` : ''}"><span class="gl-top"><b>${esc(l.name)}</b><span>${l.next ? '<em>Up next</em>' : esc(l.when)}</span></span><span class="gl-count"><span class="gl-num">${l.n}</span>${l.n === 1 ? 'day' : 'days'} of ${SPAN}</span><span class="gl-days" aria-hidden="true">${strip(l.set, now, SPAN)}</span></a>`).join(''); }
    stage.replaceChildren(box); dress();
  };
  function picture(cut) {
    const lab = (window.PACE_LABS || []).find((l) => l.id === root.getAttribute('data-pace-lab')); cut.dataset.days = '1'; if (!lab) return; cut.removeAttribute('aria-hidden');
    let s = null; try { s = lab.summarize(JSON.parse(localStorage.getItem(lab.key)) || {}); } catch (e) { /* nothing saved yet */ }
    const set = daySet(s ? (s.days || []).concat(s.last || []) : []), now = dayNo(Date.now()); let n = 0; for (let i = 0; i < 90; i++) if (set.has(now - i)) n++;
    cut.innerHTML = `<p>${n ? `Your last 90 days, today at the right. You trained on ${n} of them.` : 'Your last 90 days, all clear so far. Each day you train lights one up.'}</p><span class="gl-days" aria-hidden="true">${strip(set, now, 90)}</span>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    dress(); grown.observe(document.body); let wait = 0;
    ['animationend', 'transitionend'].forEach((k) => document.addEventListener(k, moved)); // a box that slid in is only now where it stays
    const load = document.createElement('script'); load.src = new URL('pace-glass-field.js?v=1', HERE).href;
    const get = async () => { const img = new Image(); img.src = window.PACE_GLASS_FIELD; await img.decode(); const c = canvas(img.width, img.height), x = c.getContext('2d', CPU); x.drawImage(img, 0, 0); field = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data }; delete window.PACE_GLASS_FIELD; };
    const go = () => { ready = true; soon([...all()]); };
    load.onload = () => get().then(go, go); load.onerror = go; document.head.append(load);
    // the hub and the labs draw their pages again as you go
    new MutationObserver(() => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; dress(); moved(); }); }).observe(document.body, { childList: true, subtree: true });
  });
})();
