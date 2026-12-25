/* PACE // HUB: reads each lab's saved data (read-only).
 * Home = hero (photo, title, SYSTEM STATUS heartbeat) + one image tile per category.
 * Clicking a tile opens that category (its labs, with their stats). The URL hash (#mind …) keeps it open on reload/back. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const DAY = 86400000;
  const dayKey = (t) => new Date(t).toDateString();
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Descriptions read faster in sentence case than in capitals: "CAREER PLAN · PROGRAMMING" → "Career plan · programming"
  const sentence = (s) => { const t = String(s || '').toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };

  function read(lab) {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(lab.key) || 'null'); } catch (e) { data = null; }
    let sum;
    try { sum = lab.summarize(data || {}); } catch (e) { sum = { stats: [], last: null, days: [] }; }
    return Object.assign({ lab, hasData: data != null }, sum);
  }

  function ago(t) {
    if (!t) return 'NOT STARTED';
    const d = daysSince(t);
    return d <= 0 ? 'USED TODAY' : d === 1 ? 'USED YESTERDAY' : `USED ${d} DAYS AGO`;
  }

  // Whole calendar days between t and today (0 = today).
  function daysSince(t) { const a = new Date(t), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((b - a) / DAY); }

  // The last 7 calendar days, oldest first, ending today.
  function last7() {
    const out = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); out.push(d); }
    return out;
  }
  const daySet = (r) => new Set((r.days || []).concat(r.last ? [r.last] : []).map(dayKey));

  function streak(allDays) {
    const days = new Set(allDays.map(dayKey));
    const d = new Date();
    if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
    let n = 0;
    while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ── Data ── */
  function model() {
    const cats = (window.PACE_CATEGORIES || []).slice();
    const all = window.PACE_LABS || [];
    // Labs with an unknown or missing category land in OTHER, so nothing ever disappears.
    if (all.some((l) => !cats.some((c) => c.id === l.category))) cats.push({ id: '_other', name: 'OTHER', sub: 'NO CATEGORY SET IN shared/labs.js' });
    const catOf = (l) => (cats.some((c) => c.id === l.category) ? l.category : '_other');
    const accentOf = (l) => l.accent || (cats.find((c) => c.id === catOf(l)) || {}).accent || '#a1a1aa';
    const labs = cats.flatMap((c) => all.filter((l) => catOf(l) === c.id)); // display order: by category
    const rows = labs.map(read);
    const isToday = (r) => r.last && dayKey(r.last) === dayKey(Date.now());
    const isWeek = (r) => r.last && Date.now() - r.last < 7 * DAY;
    const lastOverall = rows.filter((r) => r.last).sort((a, b) => b.last - a.last)[0];
    return {
      cats, catOf, accentOf, labs, rows, lastOverall,
      today: rows.filter(isToday).length,
      week: rows.filter(isWeek).length,
      streak: streak(rows.flatMap((r) => r.days || [])),
      // days in the last 7 with any session: forgiving (a missed day costs one, not everything)
      days7: (() => { const s = new Set(rows.flatMap((r) => [...daySet(r)])); return last7().filter((d) => s.has(d.toDateString())).length; })(),
      inCat: (id) => rows.map((r, i) => [r, i]).filter(([r]) => catOf(r.lab) === id),
      isWeek
    };
  }

  /* ── Hero: today's date, a greeting and one concrete next step ──
   * The next step is the category that has waited longest (never used counts as longest),
   * so the suggestion rotates through your goals instead of always pointing at the same lab. */
  function nextStep(m) {
    const cats = m.cats.filter((c) => c.id !== '_other' && m.inCat(c.id).length);
    if (!cats.length) return null;
    const lastOf = (c) => Math.max(0, ...m.inCat(c.id).map(([r]) => r.last || 0));
    const c = cats.slice().sort((a, b) => lastOf(a) - lastOf(b))[0];
    const labs = m.inCat(c.id).map(([r]) => r);
    const r = labs.filter((x) => x.last).sort((a, b) => b.last - a.last)[0] || labs[0];
    return { cat: c, row: r, wait: lastOf(c) ? daysSince(lastOf(c)) : null };
  }
  function heroLine(m, next) {
    const h = new Date().getHours();
    const hi = h < 5 ? 'Late night.' : h < 12 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.';
    if (!m.lastOverall) return `${hi} Start with one short session; any lab counts.`;
    const done = m.today ? `${m.today} ${m.today === 1 ? 'lab' : 'labs'} done today. ` : '';
    if (!next || (next.wait != null && next.wait <= 1)) return `${hi} ${done}Every area is up to date.`;
    const area = sentence(next.cat.name);
    return `${hi} ${done}${area} ${next.wait == null ? 'hasn\'t been started yet' : `has waited ${next.wait} days`}.`;
  }

  /* ── SYSTEM STATUS: overall progress ring that beats like a heart ──
   * Total = sum of every lab's 0–100 score; the ring is that share of the maximum.
   * Heart rate: 60 BPM at rest, +8 for every lab used today (max 120). */
  const bpmFor = (today) => Math.min(120, 60 + today * 8);
  const RKEY = 'pace.hub.rate'; // 'auto' or a fixed BPM (40–140)
  const rateSetting = () => { try { return localStorage.getItem(RKEY) || 'auto'; } catch (e) { return 'auto'; } };
  // MOTION: CALM (default) holds the decorative effects still until you hover, drag or scroll them; FULL lets them drift.
  const MKEY = 'pace.hub.motion';
  const motion = () => { try { return localStorage.getItem(MKEY) === 'full' ? 'full' : 'calm'; } catch (e) { return 'calm'; } };
  const applyMotion = () => document.documentElement.classList.toggle('motion-calm', motion() === 'calm');
  applyMotion();
  let autoBpm = 60;
  const currentBpm = () => { const r = rateSetting(); return r === 'auto' ? autoBpm : Math.max(40, Math.min(140, Number(r) || 60)); };

  function statusPanel(m) {
    const { rows } = m;
    autoBpm = bpmFor(m.today);
    const max = rows.length * 100;
    const total = rows.reduce((a, r) => a + (Number.isFinite(r.score) ? r.score : 0), 0);
    const pct = max ? (total / max) * 100 : 0;
    const R = 78, C = 2 * Math.PI * R;
    const len = pct > 0 ? Math.max(6, (pct / 100) * C) : 0; // always show at least a tick once there is any progress
    const chip = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" /><rect x="9.5" y="9.5" width="5" height="5" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></svg>`;
    const stat = (k, v) => `<div class="st-cell"><span>${k}</span><strong>${v}</strong></div>`;
    lastPct = pct;
    // Exploded view: hovering (or focusing, or tapping) the ring lifts it apart into one plate per category,
    // each with its own progress arc and label, then it comes back together.
    const layers = m.cats.filter((c) => c.id !== '_other').map((c) => {
      const sc = m.inCat(c.id).map(([r]) => r.score).filter((v) => Number.isFinite(v));
      return { name: c.name, accent: c.accent || '#a1a1aa', score: sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : 0 };
    });
    const nL = layers.length, mid = (nL - 1) / 2;
    const explode = `<div class="sr-explode" aria-hidden="true">
        <div class="sx-stack">${layers.map((L, i) => `<div class="sx-layer" style="--z:${(mid - i).toFixed(1)};--d:${i};--accent:${L.accent}">
          <svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="100" class="sx-plate" /><circle cx="110" cy="110" r="${R}" class="sx-track" />
          <circle cx="110" cy="110" r="${R}" class="sx-arc" transform="rotate(-90 110 110)" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${(C - Math.max(L.score ? 4 : 0, (L.score / 100) * C)).toFixed(1)}" /></svg>
        </div>`).join('')}</div>
        <ol class="sx-labels tabular">${layers.map((L, i) => `<li style="--z:${(mid - i).toFixed(1)};--d:${i};--accent:${L.accent}"><b>${esc(L.name)}</b><span>${L.score}</span></li>`).join('')}</ol>
        <div class="sx-cap tabular">PROGRESS BY CATEGORY</div>
      </div>`;
    return `<div class="hero-index-card status-card">
      <div class="status-head">
        <div class="chip-icon">${chip}</div>
        <div class="status-name"><div class="status-title">YOUR PROGRESS</div>
          <div class="status-sync tabular">${m.today ? '<b class="on">TRAINED TODAY</b>' : '<b>NOTHING YET TODAY</b>'}${m.lastOverall ? ` · LAST: ${esc(m.lastOverall.lab.name)}` : ''}</div></div>
      </div>
      <div class="status-ring" tabindex="0" role="img" aria-label="Overall progress ${pct.toFixed(1)}%. ${layers.map((L) => `${L.name} ${L.score}`).join(', ')}" title="Hover to see progress by category">
        <svg viewBox="0 0 220 220" aria-hidden="true">
          <circle cx="110" cy="110" r="104" class="sr-dash" />
          <circle cx="110" cy="110" r="${R}" class="sr-ripple" />
          <circle cx="110" cy="110" r="${R}" class="sr-ripple sr-ripple-2" />
          <g class="sr-heart">
            <circle cx="110" cy="110" r="${R}" class="sr-track" />
            <circle cx="110" cy="110" r="${R}" class="sr-arc" transform="rotate(-90 110 110)"
              style="stroke-dasharray:${C.toFixed(1)};--c:${C.toFixed(1)};--off:${(C - len).toFixed(1)}" />
            <circle cx="110" cy="110" r="60" class="sr-core" />
            <polyline class="sr-ecg" points="84,150 96,150 99,147 102,150 105,150 108,138 112,160 115,146 118,150 124,150 127,148 130,150 136,150" />
          </g>
        </svg>
        <div class="sr-center"><strong class="tabular">${pct.toFixed(1)}%</strong><span>PROGRESS</span></div>
        ${explode}
      </div>
      <div class="st-row tabular">${stat('TODAY', `${m.today} ${m.today === 1 ? 'LAB' : 'LABS'}`)}${stat('ACTIVE DAYS', `${m.days7}/7`)}${stat('LABS THIS WEEK', `${m.week}/${rows.length}`)}</div>
    </div>`;
  }

  /* Background sound lives in shared/pace-ambient.js (it also plays inside the labs); these are its controls. */
  let lastPct = 0;
  const sound = window.paceAmbient || { VOICES: [], enabled: () => false, voice: () => '', volume: () => 0, unlock() {}, toggle() {}, setVoice() {}, setVolume() {} };

  // One beat: retrigger the CSS pulse (visual only), then schedule the next one at the current BPM.
  let beatTimer = null;
  function heartbeat() {
    clearTimeout(beatTimer);
    const ring = $('.status-ring');
    if (ring && !reduced()) {
      ring.classList.remove('beat');
      void ring.offsetWidth;
      ring.classList.add('beat');
      if (window.paceHeroBeat) window.paceHeroBeat();
      if (window.paceDitherBeat) window.paceDitherBeat();
    }
    beatTimer = setTimeout(heartbeat, 60000 / currentBpm());
  }

  /* ── 3D views of the matrix and the heatmap (shared/hub-matrix3d.js, shared/hub-skyline.js), switchable to the
   * flat 2D ones; the choice is kept in localStorage. With reduced motion, 2D is the default. ── */
  const V3KEY = 'pace.hub.view';
  const view3d = { heat: null, matrix: null };
  const use3d = () => { let v = null; try { v = localStorage.getItem(V3KEY); } catch (e) { /* ignore */ } return v ? v === '3d' : !reduced(); };
  const viewToggle = () => `<span class="view-tog" role="group" aria-label="View"><button type="button" data-view="3d" class="${use3d() ? 'on' : ''}">3D</button><button type="button" data-view="2d" class="${use3d() ? '' : 'on'}">2D</button></span>`;

  /* ── Performance matrix: one axis per category.
   * PROGRESS (solid) = mean of the category's lab scores (each lab's summarize().score, 0–100).
   * CONSISTENCY (dashed) = share of the last 14 days with activity in any of the category's labs.
   * A lab marked `matrix: true` in shared/labs.js speaks for its whole category: when a category has one,
   * only those labs count for its axis (both lines); the others still show and score everywhere else. ── */
  function matrix(m) {
    const cats = m.cats.filter((c) => c.id !== '_other');
    const cut = Date.now() - 14 * DAY;
    const axes = cats.map((c, i) => {
      const all = m.inCat(c.id).map(([r]) => r), lead = all.filter((r) => r.lab.matrix);
      const rs = lead.length ? lead : all;
      const sc = rs.map((r) => r.score).filter((v) => Number.isFinite(v));
      const days = new Set(rs.flatMap((r) => r.days || []).filter((t) => t >= cut).map(dayKey));
      return {
        n: pad2(i + 1), name: c.name, accent: c.accent || '#a1a1aa', labs: rs.length, by: lead.length ? lead.map((r) => r.lab.name).join(' + ') : null,
        score: sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : null,
        cons: rs.length ? Math.round((days.size / 14) * 100) : null
      };
    });
    const w = 420, h = 340, cx = w / 2, cy = h / 2, R = 120, n = axes.length;
    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, v) => { const r = (Math.max(0, Math.min(100, v)) / 100) * R; return [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r]; };
    const poly = (key) => axes.map((a, i) => pt(i, a[key] || 0).map((x) => x.toFixed(1)).join(',')).join(' ');
    const anyData = axes.some((a) => a.score != null && a.score > 0) || axes.some((a) => a.cons > 0);
    // For the 3D view (shared/hub-matrix3d.js): each of the last 8 weeks as a layer, newest first,
    // one value per axis = share of that week's 7 days with activity in the category's labs.
    const now = Date.now();
    const weeks = Array.from({ length: 8 }, (_, w) => cats.map((c) => {
      const all = m.inCat(c.id).map(([r]) => r), lead = all.filter((r) => r.lab.matrix), rs = lead.length ? lead : all;
      const lo = now - (w + 1) * 7 * DAY, hi = now - w * 7 * DAY;
      return Math.round((new Set(rs.flatMap((r) => r.days || []).filter((t) => t >= lo && t < hi).map(dayKey)).size / 7) * 100);
    }));
    view3d.matrix = { axes: axes.map((a) => ({ name: a.name, accent: a.accent, score: a.score, cons: a.cons })), weeks, anyData };

    const rings = [25, 50, 75, 100].map((v) => {
      const r = (v / 100) * R;
      return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" class="pm-ring ${v === 100 ? 'outer' : ''}" />
        <text x="${cx + 3}" y="${(cy - r + 10).toFixed(1)}" class="pm-tick">${v}</text>`;
    }).join('');
    const spokes = axes.map((a, i) => {
      const [x2, y2] = pt(i, 100);
      const cos = Math.cos(ang(i));
      const lx = cx + cos * (R + 18), ly = cy + Math.sin(ang(i)) * (R + 16);
      const anchor = Math.abs(cos) < 0.22 ? 'middle' : cos > 0 ? 'start' : 'end';
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="pm-spoke" />
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" class="pm-label" style="fill:${a.accent}">${esc(a.name)}</text>`;
    }).join('');
    const marks = axes.map((a, i) => {
      const on = a.score != null;
      const [x, y] = pt(i, on ? a.score : 0);
      const tip = !a.labs ? `${a.name}: NO LABS YET` : on ? `${a.name}: ${a.score} PROGRESS · ${a.cons}% OF LAST 14 DAYS ACTIVE` : `${a.name}: NO DATA YET`;
      return `<rect x="${(x - 3.5).toFixed(1)}" y="${(y - 3.5).toFixed(1)}" width="7" height="7" class="pm-mark ${on ? 'on' : ''}" style="${on ? `fill:${a.accent}` : `stroke:${a.accent}`}"><title>${esc(tip)}</title></rect>`;
    }).join('');

    const cal = axes.filter((a) => a.score != null).sort((a, b) => b.score - a.score);
    const withLabs = axes.filter((a) => a.cons != null);
    const mean = (arr) => (arr.length ? Math.round(arr.reduce((x, y) => x + y, 0) / arr.length) : null);
    const stat = (k, v) => `<div class="hm-stat"><span>${k}</span><strong>${esc(v)}</strong></div>`;
    const rowsHtml = axes.map((a) => `<div class="pm-row" style="--accent:${a.accent}">
        <div class="pm-row-head"><span class="pm-name">${a.n} ${esc(a.name)}</span><strong class="tabular">${a.score != null ? a.score : '—'}</strong></div>
        <div class="pm-bar" title="PROGRESS"><i style="width:${a.score || 0}%"></i></div>
        <div class="pm-bar cons" title="ACTIVE DAYS / 14"><i style="width:${a.cons || 0}%"></i></div>
        <div class="pm-row-foot tabular"><span>${a.by ? `BY ${esc(a.by)}` : `${a.labs} ${a.labs === 1 ? 'LAB' : 'LABS'}`}</span><span>${a.cons != null ? `${a.cons}% ACTIVE · 14D` : '—'}</span></div>
      </div>`).join('');

    return `<section class="pm-panel ${use3d() ? 'is-3d' : ''}">
      <div class="cat-head"><h2>PERFORMANCE MATRIX</h2><span class="desc">${n} axes, one per category: progress against consistency</span>${viewToggle()}</div>
      <div class="pm-wrap">
        <div class="pm-chart ${anyData ? '' : 'is-ghost'}">
          <div class="pm-3d" aria-hidden="true"></div>
          <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${n}-axis performance matrix across PACE categories">
            <circle cx="${cx}" cy="${cy}" r="${R}" class="pm-bg" />
            ${rings}${spokes}
            ${anyData ? `<polygon points="${poly('cons')}" class="pm-cons" /><polygon points="${poly('score')}" class="pm-score" />`
              : `<polygon points="${axes.map((a, i) => pt(i, 55 + 25 * Math.sin(i * 2.1)).map((x) => x.toFixed(1)).join(',')).join(' ')}" class="pm-ghost" />`}
            ${marks}
          </svg>
          <div class="pm-legend tabular"><span><i class="lg-solid"></i>PROGRESS</span><span><i class="lg-dash"></i>ACTIVE DAYS / 14</span><span class="only-3d"><i class="lg-weeks"></i>LAST 8 WEEKS · ACTIVE DAYS / 7</span></div>
          ${anyData ? '' : '<div class="hm-empty desc">Preview shape. Your profile draws here after your first session.</div>'}
        </div>
        <div class="pm-side">
          <div class="pm-rows">${rowsHtml}</div>
          ${anyData ? `<div class="hm-stats pm-stats tabular">
            ${stat('STRONGEST', cal.length ? `${cal[0].name} · ${cal[0].score}` : '—')}
            ${stat('NEEDS WORK', cal.length > 1 ? `${cal[cal.length - 1].name} · ${cal[cal.length - 1].score}` : '—')}
            ${stat('AVERAGE', cal.length ? mean(cal.map((a) => a.score)) : '—')}
          </div>` : ''}
        </div>
      </div>
    </section>`;
  }

  /* ── Overall heatmap: the last 53 weeks, one cell per day, shaded by how many labs were used that day ── */
  function heatmap(m) {
    const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const sets = m.rows.map((r) => ({ name: r.lab.name, set: daySet(r), accent: m.accentOf(r.lab), cat: (m.cats.find((c) => c.id === m.catOf(r.lab)) || {}).accent || '#a1a1aa' }));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(today); start.setDate(start.getDate() - 52 * 7 - today.getDay()); // a Sunday, 53 columns back
    const days = [];
    for (const d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
      const k = d.toDateString();
      const on = sets.filter((x) => x.set.has(k));
      // the day's color in 3D: the category with the most labs used that day
      const tally = {}; on.forEach((x) => { tally[x.cat] = (tally[x.cat] || 0) + 1; });
      const color = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0] || null;
      days.push({ d: new Date(d), labs: on.map((x) => x.name), color });
    }
    const lvl = (n) => (n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 4 ? 3 : 4);
    const cells = days.map(({ d, labs }) => `<i class="hm-cell l${lvl(labs.length)} ${d.getTime() === today.getTime() ? 'is-today' : ''}"
      title="${d.toDateString().toUpperCase()} · ${labs.length ? `${labs.length} ${labs.length === 1 ? 'LAB' : 'LABS'}: ${esc(labs.join(', '))}` : 'NO ACTIVITY'}"></i>`).join('');
    // Month labels above the first column that starts in that month
    const cols = Math.ceil(days.length / 7);
    let months = '', lastM = -1;
    for (let c = 0; c < cols; c++) {
      const d = days[c * 7].d;
      if (d.getMonth() !== lastM && d.getDate() <= 7) { months += `<span style="grid-column:${c + 1}">${MON[d.getMonth()]}</span>`; lastM = d.getMonth(); }
    }
    // Stats
    const active = days.filter((x) => x.labs.length);
    let best = 0, run = 0;
    days.forEach((x) => { run = x.labs.length ? run + 1 : 0; best = Math.max(best, run); });
    const top = active.slice().sort((a, b) => b.labs.length - a.labs.length)[0];
    const sessions = active.reduce((a, x) => a + x.labs.length, 0);
    const stat = (k, v) => `<div class="hm-stat"><span>${k}</span><strong>${v}</strong></div>`;
    view3d.heat = { days: days.map(({ d, labs, color }) => ({ t: d.getTime(), labs, color })), today: today.getTime() };
    return `<section class="hm-panel ${active.length ? '' : 'is-empty'} ${use3d() ? 'is-3d' : ''}">
      <div class="cat-head"><h2>ACTIVITY // 12 MONTHS</h2><span class="desc"><span class="only-2d">Each square is a day; stronger color means more labs used</span><span class="only-3d">Each column is a day; taller means more labs used. Drag to turn.</span></span>${viewToggle()}</div>
      <div class="hm-3d" aria-hidden="true"></div>
      <div class="hm-wrap">
        <div class="hm-days tabular"><span></span><span>MON</span><span></span><span>WED</span><span></span><span>FRI</span><span></span></div>
        <div class="hm-main">
          <div class="hm-months tabular" style="grid-template-columns:repeat(${cols},1fr)">${months}</div>
          <div class="hm-grid" style="grid-template-columns:repeat(${cols},1fr)">${cells}</div>
        </div>
      </div>
      <div class="hm-foot tabular">
        ${active.length ? `<div class="hm-stats">${stat('ACTIVE DAYS', `${active.length}/${days.length}`)}${stat('LAB SESSIONS', sessions)}${stat('BEST RUN', `${best} ${best === 1 ? 'DAY' : 'DAYS'}`)}${stat('BUSIEST DAY', top ? `${top.d.toDateString().slice(4).toUpperCase()} · ${top.labs.length}` : '—')}</div>` : ''}
        <div class="hm-legend"><span>LESS</span><i class="hm-cell l0"></i><i class="hm-cell l1"></i><i class="hm-cell l2"></i><i class="hm-cell l3"></i><i class="hm-cell l4"></i><span>MORE</span></div>
      </div>
      ${active.length ? '' : '<div class="hm-empty desc">No activity yet. Finish a session in any lab to light up today.</div>'}
    </section>`;
  }

  /* ── Category tiles ── */
  const catImg = (id) => `shared/img/cat-${id}.jpg`;

  // Image accordion: one tile stands open. It starts on the category you used last (else the first one);
  // hovering or focusing another opens that one, and stays there. See .cat-grid in hub.css.
  let openTile = null;
  function tile(m, c, i, open) {
    const inCat = m.inCat(c.id);
    const active = inCat.filter(([r]) => m.isWeek(r)).length;
    return `<button class="cat-tile ${open ? 'open' : ''}" type="button" data-cat="${esc(c.id)}" aria-expanded="${open}" style="--accent:${c.accent || '#a1a1aa'};--ti:${i}">
      <span class="cat-img" style="background-image:url('${catImg(c.id)}')"></span>
      <span class="cat-shade"></span>
      <span class="cat-top tabular"><span class="cat-n">${pad2(i + 1)}</span><span class="cat-count">${inCat.length} ${inCat.length === 1 ? 'LAB' : 'LABS'}${active ? ` · <b>${active} ACTIVE</b>` : ''}</span></span>
      <span class="cat-vert" aria-hidden="true">${esc(c.name)}</span>
      <span class="cat-info">
        <span class="cat-name">${esc(c.name)}</span>
        <span class="cat-sub desc">${esc(sentence(c.sub))}</span>
        <span class="cat-open tabular">OPEN →</span>
      </span>
    </button>`;
  }

  function labCard(m, r, i) {
    const fresh = r.last && Date.now() - r.last < 7 * DAY;
    const set = daySet(r);
    const strip = last7().map((d, k) => `<i class="ws-cell ${set.has(d.toDateString()) ? 'on' : ''} ${k === 6 ? 'is-today' : ''}"></i>`).join('');
    return `<article class="module-card lab-card ${fresh ? 'current' : ''} ${r.hasData ? '' : 'is-new'}" style="--accent:${m.accentOf(r.lab)}">
      <div class="module-top"><span class="module-tag">${pad2(i + 1)} // ${esc(r.lab.sub)}</span>
        <span class="module-best tabular">${r.last && dayKey(r.last) === dayKey(Date.now()) ? '<span class="status-active">ACTIVE</span>' : r.hasData ? 'SAVED' : 'NEW'}</span></div>
      <h3>${esc(r.lab.name)}</h3>
      <p>${esc(r.lab.goal)}</p>
      <div class="meta-list tabular">
        ${(r.stats || []).map(([k, v]) => `<div class="meta-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}
      </div>
      <div class="lab-foot"><div class="week-strip" title="LAST 7 DAYS">${strip}</div><div class="lab-last tabular">${r.hasData ? ago(r.last) : 'NOT STARTED'}</div></div>
      <a class="btn btn-secondary btn-full" href="labs/${r.lab.id}/index.html">${r.hasData ? 'ENTER' : 'START'} ${esc(r.lab.name)} →</a>
    </article>`;
  }

  /* ── Opened category ── */
  function openCat() { return decodeURIComponent(location.hash.slice(1)); }

  function renderCat(m) {
    const view = $('#cat-view');
    const id = openCat();
    const c = m.cats.find((x) => x.id === id);
    if (!c) { view.classList.remove('open'); view.setAttribute('aria-hidden', 'true'); document.body.classList.remove('cat-lock'); if (window.paceLiquid) window.paceLiquid(null); return; }
    const inCat = m.inCat(c.id);
    view.style.setProperty('--accent', c.accent || '#a1a1aa');
    view.innerHTML = `<div class="cv-backdrop" data-close></div>
      <section class="cv-panel" role="dialog" aria-modal="true" aria-label="${esc(c.name)}">
        <header class="cv-head">
          <span class="cv-img" style="background-image:url('${catImg(c.id)}')"></span>
          <span class="cv-shade"></span>
          <button class="cv-close" type="button" data-close aria-label="Close">ESC ✕</button>
          <div class="cv-title">
            <span class="cv-kicker tabular">${pad2(m.cats.indexOf(c) + 1)} // CATEGORY · ${inCat.length} ${inCat.length === 1 ? 'LAB' : 'LABS'}</span>
            <h2>${esc(c.name)}</h2>
            <p class="desc">${esc(sentence(c.sub))}</p>
          </div>
        </header>
        <div class="cv-body">${inCat.length ? inCat.map(([r, i]) => labCard(m, r, i)).join('') : '<div class="cv-empty desc">No labs here yet. Add one in shared/labs.js.</div>'}</div>
      </section>`;
    view.classList.add('open');
    view.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cat-lock');
    if (window.paceLiquid) window.paceLiquid($('.cv-head'), c.id); // the header photo as liquid (shared/hub-liquid.js)
  }

  /* ── Wins: when you come back with a new session logged today, say so (once) ──
   * Remembers what the hub last saw today in localStorage 'pace.hub.seen'. */
  const SKEY = 'pace.hub.seen';
  function checkWins(m) {
    let seen = null;
    try { seen = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { seen = null; }
    const d = dayKey(Date.now());
    const now = { d, n: m.today, w: m.days7 };
    try { localStorage.setItem(SKEY, JSON.stringify(now)); } catch (e) { /* ignore */ }
    if (!seen || seen.d !== d) return;
    let msg = '';
    if (m.days7 === 7 && (seen.w || 0) < 7) msg = 'Seven active days out of seven. That is a full week.';
    else if (m.today > (seen.n || 0)) msg = `${m.lastOverall ? m.lastOverall.lab.name + ' logged. ' : ''}${m.today} ${m.today === 1 ? 'lab' : 'labs'} today.`;
    if (msg) setTimeout(() => toast(msg), 700);
  }
  function toast(msg) {
    let t = $('.hub-toast');
    if (!t) { t = document.createElement('div'); t.className = 'hub-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.innerHTML = `<i class="ht-mark" aria-hidden="true"></i><span>${esc(msg)}</span>`;
    t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('on'), 4200);
    const ring = $('.status-ring');
    if (ring) { ring.classList.remove('win'); void ring.offsetWidth; ring.classList.add('win'); }
    if (window.paceDitherBeat) window.paceDitherBeat();
  }

  /* ── Sections ease in the first time they scroll into view (once per page load) ── */
  let revealed = false;
  function reveal() {
    if (revealed || reduced() || !('IntersectionObserver' in window)) return;
    revealed = true;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('#hub > :not(.hero-card)').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ── Page ── */
  function render() {
    const m = model();
    const next = nextStep(m);

    // Sidebar: every lab, grouped by category (a lab used in the last 7 days gets a lit dot)
    $('#side-nav').innerHTML = `<a class="side-link active" href="#" data-side="top"><svg class="side-ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="5" height="5" /><rect x="9" y="2" width="5" height="5" /><rect x="2" y="9" width="5" height="5" /><rect x="9" y="9" width="5" height="5" /></svg>HUB</a>
      <button class="side-link" type="button" data-spiral><svg class="side-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 8.2a.9.9 0 1 1 .9-.9c0 2-1.6 3.4-3.4 3.2-2.4-.2-3.7-2.8-2.9-5C3.6 3.1 6.3 1.8 9 2.6c3.2 1 4.8 4.6 3.7 7.7-1 2.8-3.9 4.3-6.6 3.7" /></svg>ALL LABS <em class="tabular">${m.labs.length}</em></button>` +
      m.cats.map((c) => {
        const ls = m.inCat(c.id);
        if (!ls.length) return '';
        return `<div class="side-group" style="--accent:${c.accent || '#a1a1aa'}">
          <button class="side-cat tabular" type="button" data-cat-open="${esc(c.id)}">${esc(c.name)}<em>${ls.length}</em></button>
          ${ls.map(([r]) => `<a class="side-lab ${m.isWeek(r) ? 'is-active' : ''}" style="--accent:${m.accentOf(r.lab)}" href="labs/${r.lab.id}/index.html"><i class="nav-dot"></i>${esc(r.lab.name)}</a>`).join('')}
        </div>`;
      }).join('');

    // Settings in the sidebar footer: background sound, pulse rate, motion. (The status card shows status only.)
    let ss = $('.side-set');
    if (!ss) { ss = document.createElement('div'); ss.className = 'side-set'; $('#side-foot').prepend(ss); }
    const on = sound.enabled();
    ss.innerHTML = `
      <div class="ss-row"><span>SOUND</span>
        <button class="sound-btn ${on ? 'on' : ''}" type="button" title="${on ? 'Mute background sound' : 'Turn background sound on'}" aria-pressed="${on}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" />${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />' : '<path d="M17 9l5 6M22 9l-5 6" />'}</svg>
        </button>
        <select class="sound-pick" aria-label="Background sound">${sound.VOICES.map(([id, name]) => `<option value="${id}" ${id === sound.voice() ? 'selected' : ''}>${name}</option>`).join('')}</select>
      </div>
      <label class="ss-row"><span>VOLUME</span>
        <input class="sc-range vol-range" type="range" min="0" max="100" step="5" value="${sound.volume()}" aria-label="Background sound volume" />
        <b class="vol-val tabular">${sound.volume()}%</b>
      </label>
      <div class="ss-row"><span>RATE</span>
        <input class="sc-range rate-range" type="range" min="40" max="140" step="2" value="${currentBpm()}" aria-label="Pulse rate in beats per minute" />
        <button class="rate-auto ${rateSetting() === 'auto' ? 'on' : ''}" type="button" title="AUTO: 60 BPM at rest, +8 for each lab used today">AUTO</button>
      </div>
      <div class="ss-row"><span>MOTION</span>
        <div class="seg" role="group" aria-label="Motion">${['calm', 'full'].map((k) => `<button type="button" data-motion="${k}" aria-pressed="${motion() === k}" class="${motion() === k ? 'on' : ''}">${k.toUpperCase()}</button>`).join('')}</div>
      </div>`;

    // Theme picker, under the settings in the sidebar footer (themes live in shared/pace-theme.js)
    const themes = window.PACE_THEMES || [];
    const cur = themes.find((t) => t.id === window.PACE_THEME) || themes[0];
    let tp = $('.theme-pick');
    if (!tp && cur) { tp = document.createElement('div'); tp.className = 'theme-pick'; $('#side-foot').appendChild(tp); }
    if (tp && cur) {
      const sw = (t) => `<i class="theme-sw" style="--a:${t.swatch[0]};--b:${t.swatch[1]}"></i>`;
      tp.innerHTML = `<button class="theme-btn" type="button" aria-haspopup="true" title="Theme">${sw(cur)}THEME: ${esc(cur.name)}</button>
        <div class="theme-menu" role="menu">${themes.map((t) => `<button class="theme-opt ${t.id === cur.id ? 'on' : ''}" type="button" role="menuitem" data-theme="${t.id}">${sw(t)}${esc(t.name)}</button>`).join('')}</div>`;
    }

    const tiles = m.cats.filter((c) => c.id !== '_other' || m.inCat(c.id).length);
    const openId = tiles.some((c) => c.id === openTile) ? openTile : (m.lastOverall && tiles.some((c) => c.id === m.catOf(m.lastOverall.lab)) ? m.catOf(m.lastOverall.lab) : tiles[0] && tiles[0].id);
    $('#hub').innerHTML = `
      <div class="hero-card">
        <div class="hero-photo" style="--split:${heroSplit}%">
          <div class="hero-real" aria-hidden="true"></div>
          <div class="hero-split" role="slider" tabindex="0" aria-label="Compare the point cloud with the photo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${heroSplit}">
            <span class="hs-tag tabular">POINTS</span><i class="hs-grip"></i><span class="hs-tag tabular">PHOTO</span>
          </div>
        </div>
        <div class="hero-copy">
          <div class="hero-copy-inner">
            <div class="eyebrow tabular">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }).toUpperCase()}</div>
            <h1>PACE<span class="h1-dot">.</span></h1>
            <p class="hero-desc">${esc(heroLine(m, next))}</p>
            <div class="hero-cta-row">
              ${m.lastOverall ? `<a class="btn btn-primary btn-lg" href="labs/${m.lastOverall.lab.id}/index.html">RESUME ${esc(m.lastOverall.lab.name)} →</a>` : `<a class="btn btn-primary btn-lg" href="labs/${(next ? next.row.lab.id : m.labs[0] && m.labs[0].id) || ''}/index.html">START ${next ? esc(next.row.lab.name) + ' →' : ''}</a>`}
              ${m.lastOverall && next && next.row.lab.id !== m.lastOverall.lab.id && !(next.wait != null && next.wait <= 1) ? `<a class="btn btn-secondary hero-next" style="--accent:${m.accentOf(next.row.lab)}" href="labs/${next.row.lab.id}/index.html">OR TRY ${esc(next.row.lab.name)} →</a>` : ''}
            </div>
          </div>
        </div>
        ${statusPanel(m)}
      </div>

      <div class="cat-head"><h2>CATEGORIES</h2></div>
      <div class="cat-grid">${tiles.map((c, i) => tile(m, c, i, c.id === openId)).join('')}</div>

      ${matrix(m)}

      ${heatmap(m)}`;

    renderCat(m);
    if (window.paceHeroMount) window.paceHeroMount($('.hero-photo')); // the runner photo as a 3D point cloud (shared/hero-particles.js)
    if (window.paceVenom) window.paceVenom($('.hero-card')); // tendrils from the main button (shared/hub-venom.js)
    heroReal(heroRealId);
    if (window.paceDither) window.paceDither($('.status-ring'), lastPct); // dot corona around the ring (shared/hub-dither.js)
    if (use3d()) {
      if (window.paceSkyline) window.paceSkyline($('.hm-3d'), view3d.heat);
      if (window.paceMatrix3d) window.paceMatrix3d($('.pm-3d'), view3d.matrix);
    }
    if (window.paceDepth) window.paceDepth($('.cat-tile.open')); // the open category photo in depth (shared/hub-depth.js)
  }

  // Count numbers up from 0 (first paint only).
  function countUp() {
    if (reduced()) return;
    document.querySelectorAll('#hub [data-count]').forEach((el) => {
      const to = Number(el.dataset.count), t0 = performance.now(), dur = 900;
      if (!to) return;
      const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      el.textContent = '0'; requestAnimationFrame(step);
    });
  }

  document.addEventListener('click', (e) => {
    // Category tile → open it
    // Category tile: a closed strip opens first (that is how touch screens open one); the open tile enters the category
    const t = e.target.closest('.cat-tile');
    if (t && !t.classList.contains('open')) { setOpen(t); return; }
    if (t) { location.hash = t.dataset.cat; return; }
    // 3D / 2D view of the matrix and heatmap
    const vb = e.target.closest('[data-view]');
    if (vb) { try { localStorage.setItem(V3KEY, vb.dataset.view); } catch (err) { /* ignore */ } render(); return; }
    // Sidebar: open/close (narrow screens), jump to the top, open a category
    const sd = e.target.closest('[data-side]');
    if (sd) {
      if (sd.dataset.side === 'top') { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); }
      document.body.classList.toggle('side-on', sd.dataset.side === 'open');
      return;
    }
    // ALL LABS: the spiral gallery (shared/hub-spiral.js)
    if (e.target.closest('[data-spiral]') && window.paceSpiral) {
      const m = model();
      document.body.classList.remove('side-on');
      window.paceSpiral.open(m.rows.map((r) => {
        const c = m.cats.find((x) => x.id === m.catOf(r.lab)) || {};
        return { id: r.lab.id, name: r.lab.name, accent: m.accentOf(r.lab), cat: c.id, catName: c.name || '', last: r.last ? ago(r.last).replace('LAST: ', '') : '' };
      }));
      return;
    }
    const co = e.target.closest('[data-cat-open]');
    if (co) { document.body.classList.remove('side-on'); location.hash = co.dataset.catOpen; return; }
    // Status ring: a tap toggles the exploded view (touch screens have no hover)
    const ring = e.target.closest('.status-ring');
    if (ring) { ring.classList.toggle('exploded'); return; }
    // Close the opened category
    if (e.target.closest('[data-close]')) { closeCat(); return; }
    // Theme picker: open/close the menu, or switch theme
    const opt = e.target.closest('.theme-opt');
    if (opt) { window.paceSetTheme && window.paceSetTheme(opt.dataset.theme); return; }
    const tp = $('.theme-pick');
    if (e.target.closest('.theme-btn')) { tp.classList.toggle('open'); return; }
    if (tp && !e.target.closest('.theme-pick')) tp.classList.remove('open');
    // Rate back to AUTO
    if (e.target.closest('.rate-auto')) { try { localStorage.setItem(RKEY, 'auto'); } catch (err) { /* ignore */ } render(); return; }
    // Sound on/off
    if (e.target.closest('.sound-btn')) { sound.toggle(); render(); return; }
    const mo = e.target.closest('[data-motion]');
    if (mo) { try { localStorage.setItem(MKEY, mo.dataset.motion); } catch (err) { /* ignore */ } applyMotion(); render(); return; }
    // Entering a lab: a quick wipe in that lab's color (shared/pace-theme.js), then navigate.
    const a = e.target.closest('a[href^="labs/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || !window.paceLeave) return;
    e.preventDefault();
    const tinted = a.closest('[style*="--accent"]');
    window.paceLeave(a.href, tinted ? getComputedStyle(tinted).getPropertyValue('--accent').trim() : '#ff3b1d');
  });
  function setOpen(t) {
    if (!t || t.classList.contains('open')) return;
    document.querySelectorAll('.cat-tile.open').forEach((x) => { x.classList.remove('open'); x.setAttribute('aria-expanded', 'false'); });
    t.classList.add('open'); t.setAttribute('aria-expanded', 'true'); openTile = t.dataset.cat;
    if (window.paceDepth) window.paceDepth(t);
  }
  // Before/after hero: a divider across the hero photo, the point cloud on its left and the real photo (in color) on its
  // right. Drag it, or focus it and use the arrow keys. The real photo follows the point cloud's shape (runner or category).
  let heroSplit = 62, heroRealId = null, splitDrag = false;
  function setSplit(v) {
    heroSplit = Math.max(0, Math.min(100, Math.round(v * 10) / 10));
    const hp = $('.hero-photo'); if (!hp) return;
    hp.style.setProperty('--split', `${heroSplit}%`);
    const h = $('.hero-split'); if (h) h.setAttribute('aria-valuenow', Math.round(heroSplit));
  }
  function heroReal(id) {
    heroRealId = id;
    const r = $('.hero-real'); if (!r) return;
    r.style.backgroundImage = id ? `url('${catImg(id)}')` : '';
    r.classList.toggle('is-cat', !!id);
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.hero-split')) return;
    splitDrag = true; e.preventDefault();
    document.documentElement.classList.add('split-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!splitDrag) return;
    const r = $('.hero-photo').getBoundingClientRect();
    setSplit(((e.clientX - r.left) / r.width) * 100);
  });
  window.addEventListener('pointerup', () => { splitDrag = false; document.documentElement.classList.remove('split-dragging'); });
  document.addEventListener('keydown', (e) => {
    if (!e.target.closest || !e.target.closest('.hero-split')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setSplit(heroSplit + (e.key === 'ArrowLeft' ? -5 : 5)); }
  });

  // Hovering a category turns the hero's point cloud into that category's photo (shared/hero-particles.js);
  // 3 s after the pointer leaves the categories it turns back into the runner.
  let morphBack = 0;
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest && e.target.closest('.cat-tile');
    if (t && window.paceHeroMorph) { clearTimeout(morphBack); window.paceHeroMorph(t.dataset.cat, getComputedStyle(t).getPropertyValue('--accent').trim()); heroReal(t.dataset.cat); }
  });
  document.addEventListener('pointerout', (e) => {
    if (!e.target.closest || !e.target.closest('.cat-grid') || (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.cat-grid'))) return;
    clearTimeout(morphBack); morphBack = setTimeout(() => { if (window.paceHeroMorph) window.paceHeroMorph(null); heroReal(null); }, 3000);
  });
  document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') setOpen(e.target.closest && e.target.closest('.cat-tile')); });
  document.addEventListener('focusin', (e) => setOpen(e.target.closest && e.target.closest('.cat-tile')));
  // 3D parallax on the open tile (layers and tilt in hub.css): eases --mx/--my toward the cursor, and back to 0
  // when the cursor leaves. Mouse and pen only; off with reduced motion.
  const tilt = { el: null, x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
  function tiltStep() {
    tilt.raf = 0;
    const t = tilt.el;
    if (!t || !t.isConnected) return;
    tilt.x += (tilt.tx - tilt.x) * 0.12; tilt.y += (tilt.ty - tilt.y) * 0.12;
    const still = Math.abs(tilt.tx - tilt.x) < 0.002 && Math.abs(tilt.ty - tilt.y) < 0.002;
    if (still) { tilt.x = tilt.tx; tilt.y = tilt.ty; }
    t.style.setProperty('--mx', tilt.x.toFixed(4)); t.style.setProperty('--my', tilt.y.toFixed(4));
    if (!still) tilt.raf = requestAnimationFrame(tiltStep);
    else if (!tilt.tx && !tilt.ty) { t.style.removeProperty('--mx'); t.style.removeProperty('--my'); }
  }
  function tiltTo(t, x, y) {
    if (tilt.el && tilt.el !== t) { tilt.el.style.removeProperty('--mx'); tilt.el.style.removeProperty('--my'); tilt.el.classList.remove('tilting'); tilt.x = tilt.y = 0; }
    tilt.el = t; tilt.tx = x; tilt.ty = y;
    t.classList.toggle('tilting', !!(x || y));
    if (!tilt.raf) tilt.raf = requestAnimationFrame(tiltStep);
  }
  document.addEventListener('pointermove', (e) => {
    if ((e.pointerType !== 'mouse' && e.pointerType !== 'pen') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = e.target.closest && e.target.closest('.cat-tile.open');
    if (!t) { if (tilt.el && (tilt.tx || tilt.ty)) tiltTo(tilt.el, 0, 0); return; }
    const r = t.getBoundingClientRect();
    tiltTo(t, Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)), Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)));
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (tilt.el) tiltTo(tilt.el, 0, 0); });
  function closeCat() { history.pushState('', document.title, location.pathname + location.search); renderCat(model()); }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const tp = $('.theme-pick.open'); if (tp) { tp.classList.remove('open'); return; }
    if (openCat()) closeCat();
  });
  // Picking a background sound
  // Volume and rate sliders: update live, without re-rendering (so dragging is not interrupted).
  document.addEventListener('input', (e) => {
    if (e.target.matches('.vol-range')) {
      sound.setVolume(e.target.value);
      const v = $('.vol-val'); if (v) v.textContent = `${e.target.value}%`;
    } else if (e.target.matches('.rate-range')) {
      try { localStorage.setItem(RKEY, e.target.value); } catch (err) { /* ignore */ }
      const b = $('.bpm'); if (b) b.textContent = e.target.value;
      const a = $('.rate-auto'); if (a) a.classList.remove('on');
    }
  });
  document.addEventListener('change', (e) => {
    if (!e.target.matches('.sound-pick')) return;
    sound.setVoice(e.target.value);
  });
  window.addEventListener('hashchange', () => renderCat(model()));

  render();
  reveal();
  checkWins(model());
  window.addEventListener('focus', () => checkWins(model()));
  $('#hub').classList.add('hub-enter');
  countUp();
  setTimeout(() => $('#hub').classList.remove('hub-enter'), 2000);
  setTimeout(heartbeat, 900);
  window.addEventListener('focus', render);
  window.addEventListener('storage', render);
})();
