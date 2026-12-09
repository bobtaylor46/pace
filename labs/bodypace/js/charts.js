/* BODYPACE // CHARTS — the same telemetry charts as NEUROPACE (js/charts.js there), adapted:
 *   polar(axes, opts)  PERFORMANCE MATRIX: N-axis polar profile, value (red) vs a second series (dashed).
 *                      opts.stats = [[label, text] ×4] replaces the default peak / lowest / mean / spread cells.
 *   trend(points)      TREND TRAJECTORY: two series per workout, 0–100.
 *   indexTrend(series) INDEX TRAJECTORY: index after each benchmark, with a least-squares trend line.
 * All return SVG/HTML strings. Colors match NEUROPACE's.
 */
(function (global) {
  // The lab's signal color (shared/pace-theme.js sets it from the lab's category); PACE red without it.
  const SIG = () => (getComputedStyle(document.documentElement).getPropertyValue('--signal').trim() || '#ff3b1d');
  const MONO = 'font-family="IBM Plex Mono, JetBrains Mono, Consolas, monospace"';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v) => Math.max(0, Math.min(100, v));

  /* axes: [{ code, value: 0–100 | null, best: 0–100 | null, tip }] */
  function polar(axes, opts = {}) {
    const w = 360, h = 268, cx = w / 2, cy = 134, R = 84, n = axes.length;
    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, v) => { const r = (clamp(v) / 100) * R; return [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r]; };
    const rings = [25, 50, 75, 100].map((v) => {
      const r = ((v / 100) * R).toFixed(1);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${v === 100 ? '#52525b' : '#222227'}" stroke-width="1" />
        <text x="${cx + 3}" y="${(cy - Number(r) + 9).toFixed(1)}" fill="#52525b" font-size="8" ${MONO}>${v}</text>`;
    }).join('');
    const spokes = axes.map((a, i) => {
      const [x2, y2] = pt(i, 100);
      const cos = Math.cos(ang(i));
      const lx = cx + cos * (R + 14), ly = cy + Math.sin(ang(i)) * (R + 14);
      const anchor = Math.abs(cos) < 0.22 ? 'middle' : cos > 0 ? 'start' : 'end';
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#2a2a30" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${anchor}" fill="${a.value != null ? '#f5f5f2' : '#71717a'}" font-size="8.5" font-weight="700" ${MONO}>${esc(a.code)} [${a.value != null ? a.value : '—'}]</text>`;
    }).join('');
    const cal = axes.filter((a) => a.value != null);
    const poly = (key) => axes.map((a, i) => pt(i, a[key] || 0).map((x) => x.toFixed(1)).join(',')).join(' ');
    const marks = axes.map((a, i) => {
      const ok = a.value != null, sz = ok ? 5 : 4, [x, y] = pt(i, a.value || 0);
      return `<rect x="${(x - sz / 2).toFixed(1)}" y="${(y - sz / 2).toFixed(1)}" width="${sz}" height="${sz}" fill="${ok ? SIG() : '#0a0a0b'}" stroke="${ok ? '#f5f5f2' : '#52525b'}" stroke-width="1"><title>${esc(a.tip || a.code)}</title></rect>`;
    }).join('');

    let peak = '—', low = '—', mean = '—', spread = '—';
    if (cal.length) {
      const s = cal.slice().sort((a, b) => b.value - a.value);
      peak = `${s[0].code} · ${s[0].value}`;
      low = cal.length > 1 ? `${s[s.length - 1].code} · ${s[s.length - 1].value}` : '—';
      mean = Math.round(cal.reduce((a, x) => a + x.value, 0) / cal.length);
      spread = cal.length > 1 ? `${s[0].value - s[s.length - 1].value} PTS` : '0 PTS';
    }
    return `<div class="matrix-wrap">
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="246" role="img" aria-label="Performance matrix">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="#0a0a0b" />
        ${rings}${spokes}
        <line x1="${cx - 4}" y1="${cy}" x2="${cx + 4}" y2="${cy}" stroke="#52525b" stroke-width="1" />
        <line x1="${cx}" y1="${cy - 4}" x2="${cx}" y2="${cy + 4}" stroke="#52525b" stroke-width="1" />
        ${axes.some((a) => a.best > 0) ? `<polygon points="${poly('best')}" fill="none" stroke="#a1a1aa" stroke-width="1" stroke-dasharray="3,3" />` : ''}
        ${cal.length ? `<polygon points="${poly('value')}" fill="${SIG()}" fill-opacity="0.18" stroke="${SIG()}" stroke-width="1.8" stroke-linejoin="miter" />` : ''}
        ${marks}
      </svg>
      <div class="matrix-stats tabular">
        ${(opts.stats || [['PEAK AXIS', peak], ['LOWEST AXIS', low], ['MEAN', mean], ['SPREAD (Δ)', spread]])
          .map(([k, v]) => `<div class="m-stat-cell"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}
      </div>
    </div>`;
  }

  function frame(width, height, padL, padR, padT, padB) {
    const plotW = width - padL - padR, plotH = height - padT - padB;
    const yFor = (v) => padT + plotH - (clamp(v) / 100) * plotH;
    const grid = [0, 25, 50, 75, 100].map((v) => {
      const y = yFor(v).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="${v === 0 || v === 100 ? '#52525b' : '#222227'}" stroke-width="1" />
        <text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="#71717a" font-size="9.5" ${MONO}>${v}</text>`;
    }).join('');
    const box = `<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#0a0a0b" stroke="#52525b" stroke-width="1" />`;
    return { plotW, plotH, yFor, grid, box };
  }

  /* points: [{ a: 0–100, b: 0–100 | null, tip }]  a = solid red, b = dashed grey */
  function trend(points, { empty, aLabel, bLabel, now }) {
    if (!points || points.length < 2) return `<div class="empty-state">${esc(empty)}</div>`;
    const recent = points.slice(-18);
    const width = 560, height = 196, padL = 34, padR = 12, padT = 14, padB = 28;
    const f = frame(width, height, padL, padR, padT, padB);
    const xFor = (i) => padL + (i / (recent.length - 1)) * f.plotW;
    const aPts = recent.map((p, i) => `${xFor(i).toFixed(1)},${f.yFor(p.a).toFixed(1)}`).join(' ');
    const bList = recent.map((p, i) => (p.b == null ? null : `${xFor(i).toFixed(1)},${f.yFor(p.b).toFixed(1)}`)).filter(Boolean);
    const ticks = recent.map((_, i) => `<line x1="${xFor(i).toFixed(1)}" y1="${padT + f.plotH}" x2="${xFor(i).toFixed(1)}" y2="${padT + f.plotH + 4}" stroke="#52525b" stroke-width="1" />`).join('');
    const bMarks = recent.map((p, i) => (p.b == null ? '' : `<rect x="${(xFor(i) - 2).toFixed(1)}" y="${(f.yFor(p.b) - 2).toFixed(1)}" width="4" height="4" fill="#a1a1aa" />`)).join('');
    const aMarks = recent.map((p, i) => {
      const last = i === recent.length - 1, s = last ? 7 : 5;
      return `<rect x="${(xFor(i) - s / 2).toFixed(1)}" y="${(f.yFor(p.a) - s / 2).toFixed(1)}" width="${s}" height="${s}" fill="${last ? '#f5f5f2' : SIG()}" stroke="${last ? SIG() : '#0a0a0b'}" stroke-width="1"><title>${esc(p.tip)}</title></rect>`;
    }).join('');
    return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="${esc(aLabel)} and ${esc(bLabel)} trajectory">
      ${f.box}${f.grid}${ticks}
      ${bList.length > 1 ? `<polyline fill="none" stroke="#a1a1aa" stroke-width="1.25" stroke-dasharray="3,3" points="${bList.join(' ')}" />` : ''}
      <polyline fill="none" stroke="${SIG()}" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" points="${aPts}" />
      ${bMarks}${aMarks}
      <text x="${padL}" y="${height - 8}" fill="#71717a" font-size="9.5" ${MONO}>T-${recent.length}</text>
      <text x="${width - padR}" y="${height - 8}" text-anchor="end" fill="#f5f5f2" font-size="9.5" font-weight="700" ${MONO}>${esc(now)}</text>
    </svg>`;
  }

  /* series: [{ index, count, ts, tip }]  count = how many tests were measured at that point.
     The trend fit only uses the last ≤20 points with the final count, so adding a new test doesn't fake a trend. */
  function indexTrend(series, total) {
    if (!series || series.length < 2) return '<div class="empty-state">LOG 2+ BENCHMARK RESULTS TO PLOT INDEX</div>';
    const recent = series.slice(-40);
    const width = 640, height = 196, padL = 34, padR = 12, padT = 14, padB = 28;
    const f = frame(width, height, padL, padR, padT, padB);
    const xFor = (i) => padL + (i / (recent.length - 1)) * f.plotW;
    const finalCount = recent[recent.length - 1].count;
    let start = recent.length - 1;
    while (start > 0 && recent[start - 1].count === finalCount && recent.length - start < 20) start -= 1;
    const fit = recent.slice(start).map((p, k) => ({ x: start + k, y: p.index }));
    let slope = 0, icpt = fit[0].y;
    if (fit.length >= 2) {
      const n = fit.length, mx = fit.reduce((a, p) => a + p.x, 0) / n, my = fit.reduce((a, p) => a + p.y, 0) / n;
      const sxx = fit.reduce((a, p) => a + (p.x - mx) ** 2, 0);
      slope = sxx ? fit.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx : 0;
      icpt = my - slope * mx;
    }
    const x1 = fit[0].x, x2 = fit[fit.length - 1].x;
    const pts = recent.map((p, i) => `${xFor(i).toFixed(1)},${f.yFor(p.index).toFixed(1)}`).join(' ');
    const marks = recent.map((p, i) => {
      const last = i === recent.length - 1, s = last ? 7 : 4;
      return `<rect x="${(xFor(i) - s / 2).toFixed(1)}" y="${(f.yFor(p.index) - s / 2).toFixed(1)}" width="${s}" height="${s}" fill="${last ? '#f5f5f2' : SIG()}" stroke="${last ? SIG() : '#0a0a0b'}" stroke-width="1"><title>${esc(p.tip)} · INDEX ${p.index} · ${p.count}/${total} TESTS</title></rect>`;
    }).join('');
    const line = fit.length >= 3 ? `<line x1="${xFor(x1).toFixed(1)}" y1="${f.yFor(icpt + slope * x1).toFixed(1)}" x2="${xFor(x2).toFixed(1)}" y2="${f.yFor(icpt + slope * x2).toFixed(1)}" stroke="#f5f5f2" stroke-width="1.5" stroke-dasharray="6,4" />` : '';
    const per10 = Math.round(slope * 10 * 10) / 10;
    const tText = fit.length < 3 ? 'TREND: NEED 3+ RESULTS' : `TREND ${per10 > 0 ? '+' : ''}${per10} / 10 RESULTS · ${per10 >= 1 ? 'RISING' : per10 <= -1 ? 'FALLING' : 'FLAT'}`;
    const latest = recent[recent.length - 1];
    return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Performance index trajectory with trend line">
      ${f.box}${f.grid}
      <polyline fill="none" stroke="${SIG()}" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" points="${pts}" />
      ${line}${marks}
      <text x="${padL}" y="${height - 8}" fill="#71717a" font-size="9.5" ${MONO}>T-${recent.length} RESULTS</text>
      <text x="${width - padR}" y="${height - 8}" text-anchor="end" fill="#f5f5f2" font-size="9.5" font-weight="700" ${MONO}>NOW // INDEX ${latest.index} · ${tText}</text>
    </svg>`;
  }

  global.BodyCharts = { polar, trend, indexTrend };
})(window);
