/* PACE // LENS: draws your training as the barrel of a manual-focus lens. A lens has a ring for each setting, a scale engraved
 * on every ring, and one fixed line where you read them all. Here:
 * - Each lab is a ring, engraved 0 to 30. It is turned so that the number at the line is how many of the last 30 days you
 *   trained it. The painted part of the scale, from 0 to the line, shows the same at a glance.
 * - The silver ring is the date. Turn it (drag, or arrow keys) to go back in time: every lab's ring follows.
 * - Green enamel is only the line, the lab in focus, and today.
 * On the hub, shared/hub.js calls paceLens(stage, groups) after each render. In a lab, the opening picture (.cut) is a date
 * ring with that lab's last 90 days. Loaded by shared/pace-theme.js for the LENS theme. */
(function () {
  'use strict';
  const DAY = 864e5, SPAN = 30, RAD = Math.PI / 180, STEP = 2.75 * RAD, DATE_STEP = 2.1 * RAD, root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dayNo = (t) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  const dateOf = (n) => new Date(n * DAY); // read it in UTC
  const say = (n, o) => dateOf(n).toLocaleDateString('en-GB', Object.assign({ timeZone: 'UTC' }, o));
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const daySet = (times) => new Set((times || []).map(Number).filter((t) => t > 0).map(dayNo));
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();

  /* ── Drawing on a cylinder: an angle from the line, seen from the front ── */
  const BLACK = [[0, '#040505'], [.07, '#0d0f10'], [.2, '#23272a'], [.29, '#3b4145'], [.37, '#25292c'], [.55, '#15181a'], [.78, '#1c2022'], [.88, '#2b3033'], [.95, '#101213'], [1, '#040505']];
  const SILVER = [[0, '#2f3335'], [.07, '#6c7275'], [.2, '#b3b8ba'], [.29, '#e3e6e7'], [.4, '#bcc1c3'], [.6, '#9da3a5'], [.82, '#b4b9bb'], [.93, '#73797c'], [1, '#2f3335']];
  function metal(c, cx, r, stops) { const g = c.createLinearGradient(cx - r, 0, cx + r, 0); stops.forEach(([k, v]) => g.addColorStop(k, v)); return g; }
  function ring(c, cx, r, y, h, stops) { // a turned ring: body, a lit upper edge, a groove below
    c.fillStyle = metal(c, cx, r, stops); c.fillRect(cx - r, y, r * 2, h);
    const e = c.createLinearGradient(cx - r, 0, cx + r, 0); [[0, 0], [.29, .34], [.6, .1], [.88, .2], [1, 0]].forEach(([k, a]) => e.addColorStop(k, `rgba(255,255,255,${a})`));
    c.fillStyle = e; c.fillRect(cx - r, y, r * 2, 1); c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(cx - r, y + h - 1.5, r * 2, 1.5);
  }
  function grip(c, cx, r, y, h, turn, rows) { // rubber blocks: they turn with the ring
    const n = Math.round(r / 5.5), a = Math.PI * 2 / n, off = ((turn % a) + a) % a, rh = h / rows;
    c.fillStyle = '#050606'; c.fillRect(cx - r, y, r * 2, h);
    for (let t = -Math.PI / 2 - a + off; t < Math.PI / 2; t += a) {
      const x0 = cx + r * Math.sin(Math.max(-Math.PI / 2, t + a * .13)), x1 = cx + r * Math.sin(clamp(t + a * .87, -Math.PI / 2, Math.PI / 2)), w = x1 - x0; if (w < .4) continue;
      const m = t + a / 2, lit = Math.max(0, Math.cos(m + .43)) ** 3 * 34 + Math.max(0, Math.cos(m - .87)) ** 8 * 12 + 17;
      c.fillStyle = `rgb(${lit | 0},${(lit * 1.05) | 0},${(lit * 1.09) | 0})`;
      for (let k = 0; k < rows; k++) c.fillRect(x0, y + k * rh + 1, w, rh - 2);
      c.fillStyle = `rgba(255,255,255,${(lit / 420).toFixed(3)})`; for (let k = 0; k < rows; k++) c.fillRect(x0, y + k * rh + 1, w, 1);
    }
  }
  function tick(c, cx, r, a, y, h, w) { const k = Math.cos(a); if (k < .06) return; c.globalAlpha = clamp(k * 1.7, 0, 1); c.fillRect(cx + r * Math.sin(a) - w * k / 2, y, Math.max(.6, w * k), h); c.globalAlpha = 1; }
  function label(c, cx, r, a, y, s) { const k = Math.cos(a); if (k < .16) return; c.save(); c.globalAlpha = clamp(k * 1.7, 0, 1); c.translate(cx + r * Math.sin(a), y); c.scale(k, 1); c.fillText(s, 0, 0); c.restore(); }
  function dates(c, cx, r, y, h, at, now, zero, step, ink) { // the silver ring: a tick a day, the 1st, 10th and 20th numbered. `at` is the day at angle `zero`
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const fs = Math.min(15, h * .3);
    for (let d = Math.ceil(at + (-1.5 - zero) / step); d <= Math.min(now, at + (1.5 - zero) / step); d++) {
      const a = zero + (d - at) * step, D = dateOf(d).getUTCDate(), big = D === 1 || D === 10 || D === 20;
      tick(c, cx, r, a, y + h - (big ? h * .4 : h * .24) - 2, big ? h * .4 : h * .24, big ? 2 : 1.2);
      if (big) { c.font = `${D === 1 ? 700 : 500} ${fs}px ${css('--font-sans')}`; label(c, cx, r, a, y + h * .32, D === 1 ? say(d, { month: 'short' }) : String(D)); }
    }
  }
  function fit(cv, w, h) { const k = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); return c; }

  /* ══ The hub's stage ══ */
  let el = null, labs = [], focus = '', chosen = false, now = 0, first = 0, date = 0, shown = 0, W = 0, H = 0, ctx, G = null, raf = 0;
  const count = (l, d) => { let n = 0; for (let i = 0; i < SPAN; i++) if (l.set.has(d - i)) n++; return n; };
  const wait = (l, d) => { let best = null; l.set.forEach((x) => { if (x <= d && (best == null || x > best)) best = x; }); return best == null ? null : d - best; };
  const ago = (n) => n == null ? 'Not started' : n === 0 ? (date === now ? 'Today' : 'That day') : date === now && n === 1 ? 'Yesterday' : date === now ? `${n} days ago` : `${plural(n, 'day')} before`;

  function geometry() { // where every ring sits; heights ease toward these
    const small = W < 760, r = small ? clamp(W * .24, 76, 150) : clamp((W - 470) / 2, 150, 372), cx = small ? W - r - 62 : 236 + r;
    const row = small ? 40 : 34, tall = small ? 132 : 128, rings = []; let y = small ? 62 : 74;
    labs.forEach((l, i) => {
      if (i && l.group !== labs[i - 1].group) y += small ? 10 : 14;
      const h = l.id === focus ? tall : row; rings.push([y, h]); y += h;
    });
    return { small, row, r, cx, rings, end: y, silver: small ? 48 : 58, height: y + (small ? 16 : 22) };
  }
  function paint() {
    const { r, cx, rings, silver, end } = G, c = ctx, paper = css('--text'), green = css('--yellow'), small = G.small;
    c.clearRect(0, 0, W, H); const over = []; // numerals go on last, over the line
    ring(c, cx, r, 0, silver, SILVER); dates(c, cx, r, 0, silver, shown, now, 0, DATE_STEP, '#0b0d0e');
    grip(c, cx, r * .985, silver, rings[0][0] - silver, (now - shown) * DATE_STEP, 1);
    labs.forEach((l, i) => {
      const [y, h] = l.box, R = r, on = l.id === focus, open = clamp((h - G.row) / 60, 0, 1);
      if (i && l.group !== labs[i - 1].group) { const [py, ph] = labs[i - 1].box; ring(c, cx, r * .965, py + ph, y - py - ph, BLACK); }
      const face = h - open * 50; // in focus, the ring also shows its grip
      ring(c, cx, R, y, face, BLACK); if (open > .02) grip(c, cx, R * 1.012, y + face, h - face, -l.v * STEP, 3);
      const ink = on ? green : paper, big = open > .5, base = y + face - 4, fs = small ? 11 + open * 3 : 13 + open * 9;
      const from = -l.v * STEP, x0 = cx + R * Math.sin(Math.max(from, -Math.PI / 2)), th = 4 + open * 5;
      if (l.v > .02) { c.fillStyle = ink; c.fillRect(x0, base - th, cx - x0, th); }
      c.fillStyle = ink;
      for (let k = 0; k <= SPAN; k++) {
        const a = (k - l.v) * STEP, five = k % 5 === 0; if (Math.abs(a) > 1.5) continue;
        if (k > l.v || k === 0) tick(c, cx, R, a, base - (five ? 8 + open * 8 : 4 + open * 5), five ? 8 + open * 8 : 4 + open * 5, five ? 1.8 : 1.1);
        if (five && (!small || k % 10 === 0)) over.push([ink, fs, a, y + (big ? face * .42 : (face - 6) * .43), String(k)]);
      }
    });
    ring(c, cx, r * .985, end, G.height - end, BLACK);
    c.fillStyle = green; c.fillRect(cx - 1, silver - 12, 2, end - silver + 20); // the line
    c.beginPath(); c.moveTo(cx - 7, silver); c.lineTo(cx + 7, silver); c.lineTo(cx, silver - 12); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    over.forEach(([ink, fs, a, y, t]) => {
      c.font = `500 ${fs}px ${css('--font-sans')}`; c.fillStyle = ink;
      if (Math.abs(a * r) < fs) { c.strokeStyle = '#181b1d'; c.lineWidth = 6; c.strokeText(t, cx + r * Math.sin(a), y); }
      label(c, cx, r, a, y, t);
    });
  }
  function step() {
    raf = 0; let busy = false;
    const ease = (v, to, k) => { const d = to - v; if (Math.abs(d) < .02 || calm.matches) return to; busy = true; return v + d * k; };
    shown = ease(shown, date, .3);
    labs.forEach((l, i) => { l.v = ease(l.v, l.n, .13); l.box = l.box ? [ease(l.box[0], G.rings[i][0], .24), ease(l.box[1], G.rings[i][1], .24)] : G.rings[i].slice(); });
    paint(); place(); if (busy) raf = requestAnimationFrame(step);
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(step); };
  function place() { labs.forEach((l, i) => { const n = el.rows.children[i]; if (n) { n.style.top = l.box[0] + 'px'; n.style.height = l.box[1] + 'px'; } }); }
  function facts() { // the words beside the rings, for the date at the line
    const past = date !== now;
    labs.forEach((l, i) => {
      l.n = count(l, date); const n = el.rows.children[i], w = wait(l, date);
      n.querySelector('.ln-days').textContent = l.n; n.querySelector('.ln-when').textContent = l.id === focus && l.next && !past ? `Up next. ${ago(w)}` : ago(w);
      const s = n.querySelector('.ln-score'); if (s) s.textContent = past || l.score == null ? '' : `Score ${l.score}`;
      const b = n.querySelector('button'); if (b) b.setAttribute('aria-label', `${l.name}${l.next ? ', up next' : ''}. Trained on ${plural(l.n, 'day')} of ${SPAN}. ${ago(w)}. Focus.`);
    });
    el.dial.setAttribute('aria-valuenow', date - now); el.dial.setAttribute('aria-valuetext', past ? say(date, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Today');
    el.date.textContent = past ? say(date, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today'; el.back.hidden = !past;
  }
  function write() {
    el.rows.innerHTML = labs.map((l, i) => {
      const on = l.id === focus, name = on ? `<h2>${esc(l.name)}</h2>` : `<button type="button" data-ln="${esc(l.id)}">${esc(l.name)}</button>`;
      return `<div class="ln-row${on ? ' on' : ''}"><div class="ln-left">${name}${on ? `<p class="ln-when"></p><a href="${esc(l.href)}">Open ${esc(l.name)}</a>` : ''}</div><div class="ln-right"><b class="ln-days"></b>${on ? `<span>of ${SPAN} days</span><span class="ln-score"></span>` : '<span class="ln-when"></span>'}</div></div>`;
    }).join('');
  }
  function lay() { G = geometry(); if (Math.abs(G.height - H) > .5) { H = G.height; el.box.style.height = H + 'px'; ctx = fit(el.canvas, W, H); } el.box.classList.toggle('small', G.small); el.box.style.setProperty('--left', (G.cx - G.r) + 'px'); el.box.style.setProperty('--right', (W - G.cx - G.r) + 'px'); el.dial.style.cssText = `left:${G.cx - G.r}px;width:${G.r * 2}px;height:${G.silver}px`; }
  function setDate(d) { d = clamp(Math.round(d), first, now); if (d === date) return; date = d; facts(); go(); }
  function build() {
    el = { box: document.createElement('div'), key: document.createElement('div') };
    el.box.className = 'ln'; el.key.className = 'ln-key';
    el.box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="ln-top"><b></b><button type="button" hidden>Back to today</button></div><div class="ln-dial" role="slider" tabindex="0" aria-label="Date" aria-valuemax="0"></div><div class="ln-rows"></div>';
    el.key.innerHTML = `<p>The number at the green line is how many of the last ${SPAN} days you trained. Turn the silver ring to go back in time. Select a lab to bring it into focus.</p>`;
    el.canvas = el.box.querySelector('canvas'); el.rows = el.box.querySelector('.ln-rows'); el.dial = el.box.querySelector('.ln-dial'); el.date = el.box.querySelector('.ln-top b'); el.back = el.box.querySelector('.ln-top button');
    el.back.onclick = () => { setDate(now); el.dial.focus({ preventScroll: true }); };
    el.box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ln]'); let id = b && b.dataset.ln;
      if (!b && e.target === el.canvas) { const y = e.clientY - el.canvas.getBoundingClientRect().top, l = labs.find((x) => y >= x.box[0] && y < x.box[0] + x.box[1]); id = l && l.id; }
      if (!id || id === focus) return;
      focus = id; chosen = true; write(); lay(); facts(); go(); if (b) { const a = el.rows.querySelector('.on a'); if (a) a.focus({ preventScroll: true }); }
    });
    let grab = null;
    el.dial.addEventListener('pointerdown', (e) => { if (e.button) return; grab = [e.clientX, date]; el.dial.setPointerCapture(e.pointerId); el.dial.classList.add('held'); });
    el.dial.addEventListener('pointermove', (e) => { if (grab) setDate(grab[1] - (e.clientX - grab[0]) / (G.r * DATE_STEP)); });
    ['pointerup', 'pointercancel'].forEach((k) => el.dial.addEventListener(k, () => { grab = null; el.dial.classList.remove('held'); }));
    el.dial.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -7, PageUp: 7 }[e.key]; if (d) setDate(date + d); else if (e.key === 'Home') setDate(first); else if (e.key === 'End') setDate(now); else return; e.preventDefault(); });
    new ResizeObserver(() => { const w = el.box.clientWidth; if (!w || w === W || !labs.length) return; W = w; H = 0; lay(); labs.forEach((l, i) => { l.box = G.rings[i].slice(); }); facts(); step(); }).observe(el.box);
  }
  window.paceLens = function (stage, groups) {
    if (!stage) return;
    if (!el) build();
    const old = new Map(labs.map((l) => [l.id, l])), today = dayNo(Date.now()), live = date === now; now = today;
    labs = groups.flatMap((g) => g.items.map((l) => { const was = old.get(l.id) || {}; return Object.assign({}, l, { group: g.name, set: daySet(l.days), v: was.v || 0, box: was.box }); }));
    if (!labs.length) return;
    first = now; labs.forEach((l) => l.set.forEach((d) => { if (d < first) first = d; })); first = Math.max(first, now - 730);
    date = live ? now : clamp(date, first, now); if (!shown) shown = date;
    if (!chosen || !labs.some((l) => l.id === focus)) focus = (labs.find((l) => l.next) || labs[0]).id;
    el.dial.setAttribute('aria-valuemin', first - now);
    stage.replaceChildren(el.box); stage.insertAdjacentElement('afterend', el.key);
    W = el.box.clientWidth; if (!W) return;
    write(); lay(); facts(); go();
  };

  /* ══ A lab's opening picture: a date ring with this lab's last 90 days, today at the line ══ */
  function picture(cut) {
    const lab = (window.PACE_LABS || []).find((l) => l.id === root.getAttribute('data-pace-lab')); if (!lab) return;
    cut.dataset.lens = '1'; cut.removeAttribute('aria-hidden');
    let s = null; try { s = lab.summarize(JSON.parse(localStorage.getItem(lab.key)) || {}); } catch (e) { /* nothing saved yet */ }
    const set = daySet(s ? (s.days || []).concat(s.last || []) : []), t = dayNo(Date.now()); let n = 0; for (let i = 0; i < 90; i++) if (set.has(t - i)) n++;
    cut.innerHTML = '<canvas aria-hidden="true"></canvas><p></p>'; const [cv, note] = cut.children;
    note.textContent = set.size ? `Trained on ${plural(n, 'day')} of the last 90. Today is at the green line.` : 'Nothing marked yet. Your first session paints the first day.';
    const draw = () => {
      const w = cut.clientWidth, h = cut.clientHeight - note.offsetHeight; if (!w || h < 60) return;
      const c = fit(cv, w, h), r = w / 2, zero = 38 * RAD, step = 127 / 90 * RAD, a = h * .24, b = h * .3, d = h - a - b, green = css('--yellow'), x = r + r * Math.sin(zero);
      grip(c, r, r, 0, a, 0, 2); ring(c, r, r, a, b, SILVER); dates(c, r, r, a, b, t, t, zero, step, '#0b0d0e'); ring(c, r, r, a + b, d, BLACK);
      for (let i = 89; i >= 0; i--) { const on = set.has(t - i); c.fillStyle = on ? (i ? css('--text') : green) : css('--border-strong'); tick(c, r, r, zero - i * step, a + b + 10, on ? d - 22 : 7, on ? Math.max(3, r * step * .58) : 1.2); }
      c.fillStyle = green; c.fillRect(x - 1, a + b - 12, 2, d + 6); c.beginPath(); c.moveTo(x - 7, a + b); c.lineTo(x + 7, a + b); c.lineTo(x, a + b - 12); c.fill();
    };
    draw(); let was = cut.clientWidth; new ResizeObserver(() => { if (cut.clientWidth !== was) { was = cut.clientWidth; draw(); } }).observe(cut);
  }
  if (root.hasAttribute('data-pace-lab')) document.addEventListener('DOMContentLoaded', () => {
    const all = () => document.querySelectorAll('.cut:not([data-lens])').forEach(picture); all(); let due = 0;
    new MutationObserver(() => { if (!due) due = requestAnimationFrame(() => { due = 0; all(); }); }).observe(document.body, { childList: true, subtree: true }); // labs draw this page again when you return to it
  });
})();
