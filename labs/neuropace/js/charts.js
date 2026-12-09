(function (global) {
  // The lab's signal color (shared/pace-theme.js sets it from the lab's category); PACE red without it.
  const SIG = () => (getComputedStyle(document.documentElement).getPropertyValue('--signal').trim() || '#ff3b1d');
  const MATRIX_AXES = [
    { key: "schulte", code: "01 SCAN" },
    { key: "symbol", code: "02 DECODE" },
    { key: "stroop", code: "03 STROOP" },
    { key: "pulse", code: "04 PULSE" },
    { key: "search", code: "05 SEARCH" },
    { key: "trail", code: "06 SPATIAL" },
    { key: "flanker", code: "07 FLANKER" }
  ];

  function renderTrendChart(container, sessions) {
    if (!sessions || sessions.length < 2) {
      container.innerHTML = `<div class="empty-state">RUN 2+ DRILLS TO PLOT TRAJECTORY</div>`;
      return;
    }

    const recent = sessions.slice(-18);
    const width = 560;
    const height = 196;
    const padL = 34;
    const padR = 12;
    const padT = 14;
    const padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const xFor = (i) => padL + (recent.length === 1 ? plotW / 2 : (i / (recent.length - 1)) * plotW);
    const yFor = (val) => padT + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;

    const speedPts = recent.map((s, i) => `${xFor(i).toFixed(1)},${yFor(s.score || 0).toFixed(1)}`).join(" ");
    const accPts = recent.map((s, i) => `${xFor(i).toFixed(1)},${yFor(s.accuracy ?? 100).toFixed(1)}`).join(" ");

    const gridLines = [0, 25, 50, 75, 100].map((v) => {
      const y = yFor(v).toFixed(1);
      const stroke = v === 0 || v === 100 ? "#52525b" : "#222227";
      return `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="${stroke}" stroke-width="1" />
        <text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="#71717a" font-size="9.5" font-family="IBM Plex Mono, JetBrains Mono, Consolas, monospace">${v}</text>
      `;
    }).join("");

    const vTicks = recent.map((_, i) => {
      const x = xFor(i).toFixed(1);
      return `<line x1="${x}" y1="${padT + plotH}" x2="${x}" y2="${padT + plotH + 4}" stroke="#52525b" stroke-width="1" />`;
    }).join("");

    const accMarkers = recent.map((s, i) => {
      const x = (xFor(i) - 2).toFixed(1);
      const y = (yFor(s.accuracy ?? 100) - 2).toFixed(1);
      return `<rect x="${x}" y="${y}" width="4" height="4" fill="#a1a1aa" />`;
    }).join("");

    const scoreMarkers = recent.map((s, i) => {
      const isLast = i === recent.length - 1;
      const size = isLast ? 7 : 5;
      const half = size / 2;
      const x = (xFor(i) - half).toFixed(1);
      const y = (yFor(s.score || 0) - half).toFixed(1);
      const fill = isLast ? "#f5f5f2" : SIG();
      const stroke = isLast ? SIG() : "#0a0a0b";
      return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}" stroke="${stroke}" stroke-width="1">
        <title>${s.label}: ${s.score} PTS // ${Math.round(s.accuracy ?? 100)}% ACC</title>
      </rect>`;
    }).join("");

    const latest = recent[recent.length - 1];

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Session score and accuracy trajectory">
        <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#0a0a0b" stroke="#52525b" stroke-width="1" />
        ${gridLines}
        ${vTicks}
        <polyline fill="none" stroke="#a1a1aa" stroke-width="1.25" stroke-dasharray="3,3" stroke-linecap="butt" stroke-linejoin="miter" points="${accPts}" />
        <polyline fill="none" stroke="${SIG()}" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" points="${speedPts}" />
        ${accMarkers}
        ${scoreMarkers}
        <text x="${padL}" y="${height - 8}" fill="#71717a" font-size="9.5" font-family="IBM Plex Mono, JetBrains Mono, Consolas, monospace">T-${recent.length}</text>
        <text x="${width - padR}" y="${height - 8}" text-anchor="end" fill="#f5f5f2" font-size="9.5" font-weight="700" font-family="IBM Plex Mono, JetBrains Mono, Consolas, monospace">NOW // ${latest.score} PTS · ${Math.round(latest.accuracy ?? 100)}%</text>
      </svg>
    `;
  }

  function renderMatrixChart(container, summary) {
    if (!container) return;
    const domains = (summary && summary.domains) || {};
    const w = 340;
    const h = 256;
    const cx = w / 2;
    const cy = 128;
    const R = 78;
    const count = MATRIX_AXES.length;

    const angleFor = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const pt = (i, val) => {
      const r = (Math.max(0, Math.min(100, val)) / 100) * R;
      const a = angleFor(i);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };

    const rings = [25, 50, 75, 100].map((v) => {
      const r = ((v / 100) * R).toFixed(1);
      const stroke = v === 100 ? "#52525b" : "#222227";
      return `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="1" />
        <text x="${cx + 3}" y="${(cy - Number(r) + 9).toFixed(1)}" fill="#52525b" font-size="8" font-family="IBM Plex Mono, Consolas, monospace">${v}</text>
      `;
    }).join("");

    const spokes = MATRIX_AXES.map((axis, i) => {
      const [x2, y2] = pt(i, 100);
      const a = angleFor(i);
      const lx = cx + Math.cos(a) * (R + 16);
      const ly = cy + Math.sin(a) * (R + 15);
      const cos = Math.cos(a);
      const anchor = Math.abs(cos) < 0.22 ? "middle" : cos > 0 ? "start" : "end";
      const dInfo = domains[axis.key] || { avgScore: null };
      const valText = dInfo.avgScore !== null ? dInfo.avgScore : "—";
      const labelColor = dInfo.avgScore !== null ? "#f5f5f2" : "#71717a";

      return `
        <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#2a2a30" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${anchor}" fill="${labelColor}" font-size="8.5" font-weight="700" font-family="IBM Plex Mono, Consolas, monospace">${axis.code} [${valText}]</text>
      `;
    }).join("");

    const calibratedAxes = MATRIX_AXES
      .map((axis) => ({ ...axis, info: domains[axis.key] }))
      .filter((item) => item.info && item.info.avgScore !== null);

    const scorePoints = MATRIX_AXES.map((axis, i) => {
      const val = domains[axis.key]?.avgScore ?? 0;
      const [x, y] = pt(i, val);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");

    const accPoints = MATRIX_AXES.map((axis, i) => {
      const val = domains[axis.key]?.avgAccuracy ?? 0;
      const [x, y] = pt(i, val);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");

    const vertexMarkers = MATRIX_AXES.map((axis, i) => {
      const info = domains[axis.key];
      const calibrated = info && info.avgScore !== null;
      const val = calibrated ? info.avgScore : 0;
      const [x, y] = pt(i, val);
      const sz = calibrated ? 5 : 4;
      const fill = calibrated ? SIG() : "#0a0a0b";
      const stroke = calibrated ? "#f5f5f2" : "#52525b";
      const tip = calibrated
        ? `${axis.code}: ${info.avgScore} PTS · ${info.avgAccuracy}% ACC · BEST ${info.bestText}`
        : `${axis.code}: UNCALIBRATED`;

      return `<rect x="${(x - sz / 2).toFixed(1)}" y="${(y - sz / 2).toFixed(1)}" width="${sz}" height="${sz}" fill="${fill}" stroke="${stroke}" stroke-width="1">
        <title>${tip}</title>
      </rect>`;
    }).join("");

    let peakText = "—";
    let lowText = "—";
    let meanAccText = "—";
    let spreadText = "—";

    if (calibratedAxes.length > 0) {
      const sorted = calibratedAxes.slice().sort((a, b) => b.info.avgScore - a.info.avgScore);
      const peak = sorted[0];
      const low = sorted[sorted.length - 1];
      const meanAcc = Math.round(
        calibratedAxes.reduce((acc, item) => acc + (item.info.avgAccuracy ?? 100), 0) / calibratedAxes.length
      );
      const spread = peak.info.avgScore - low.info.avgScore;
      peakText = `${peak.code.slice(3)} · ${peak.info.avgScore}`;
      lowText = calibratedAxes.length > 1 ? `${low.code.slice(3)} · ${low.info.avgScore}` : "—";
      meanAccText = `${meanAcc}%`;
      spreadText = calibratedAxes.length > 1 ? `${spread} PTS` : "0 PTS";
    }

    container.innerHTML = `
      <div class="matrix-wrap">
        <svg viewBox="0 0 ${w} ${h}" width="100%" height="236" role="img" aria-label="7-axis cognitive processing matrix">
          <circle cx="${cx}" cy="${cy}" r="${R}" fill="#0a0a0b" />
          ${rings}
          ${spokes}
          <line x1="${cx - 4}" y1="${cy}" x2="${cx + 4}" y2="${cy}" stroke="#52525b" stroke-width="1" />
          <line x1="${cx}" y1="${cy - 4}" x2="${cx}" y2="${cy + 4}" stroke="#52525b" stroke-width="1" />
          ${
            calibratedAxes.length > 0
              ? `<polygon points="${accPoints}" fill="none" stroke="#a1a1aa" stroke-width="1" stroke-dasharray="3,3" />
                 <polygon points="${scorePoints}" fill="${SIG()}" fill-opacity="0.18" stroke="${SIG()}" stroke-width="1.8" stroke-linejoin="miter" />`
              : ""
          }
          ${vertexMarkers}
        </svg>
        <div class="matrix-stats tabular">
          <div class="m-stat-cell"><span>PEAK AXIS</span><strong>${peakText}</strong></div>
          <div class="m-stat-cell"><span>LOWEST AXIS</span><strong>${lowText}</strong></div>
          <div class="m-stat-cell"><span>MEAN ACC</span><strong>${meanAccText}</strong></div>
          <div class="m-stat-cell"><span>SPREAD (Δ)</span><strong>${spreadText}</strong></div>
        </div>
      </div>
    `;
  }

  /**
   * 00 INDEX after each benchmark run, plus a least-squares trend line.
   * The fit only uses runs made once your current set of domains was calibrated,
   * so the jumps from calibrating new domains don't fake a trend.
   */
  function renderIndexTrendChart(container, sessions, summarize) {
    if (!container) return;
    const series = [];
    for (let i = 0; i < (sessions || []).length; i++) {
      const s = summarize(sessions.slice(0, i + 1));
      if (s.overallIndex !== null) series.push({ index: s.overallIndex, cal: s.calibratedCount, ts: sessions[i].timestamp });
    }
    if (series.length < 2) {
      container.innerHTML = `<div class="empty-state">RUN 2+ BENCHMARK DRILLS TO PLOT INDEX</div>`;
      return;
    }

    const recent = series.slice(-40);
    const width = 640;
    const height = 196;
    const padL = 34;
    const padR = 12;
    const padT = 14;
    const padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const xFor = (i) => padL + (i / (recent.length - 1)) * plotW;
    const yFor = (val) => padT + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;
    const mono = 'font-family="IBM Plex Mono, JetBrains Mono, Consolas, monospace"';

    // trend fit window: last ≤20 points at the final calibration level
    const finalCal = recent[recent.length - 1].cal;
    let start = recent.length - 1;
    while (start > 0 && recent[start - 1].cal === finalCal && recent.length - start < 20) start -= 1;
    const fit = recent.slice(start).map((p, k) => ({ x: start + k, y: p.index }));
    let slope = 0;
    let intercept = fit[0].y;
    if (fit.length >= 2) {
      const n = fit.length;
      const mx = fit.reduce((a, p) => a + p.x, 0) / n;
      const my = fit.reduce((a, p) => a + p.y, 0) / n;
      const sxx = fit.reduce((a, p) => a + (p.x - mx) ** 2, 0);
      slope = sxx ? fit.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx : 0;
      intercept = my - slope * mx;
    }
    const fitX1 = fit[0].x;
    const fitX2 = fit[fit.length - 1].x;

    const gridLines = [0, 25, 50, 75, 100]
      .map((v) => {
        const y = yFor(v).toFixed(1);
        const stroke = v === 0 || v === 100 ? "#52525b" : "#222227";
        return `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="${stroke}" stroke-width="1" />
          <text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="#71717a" font-size="9.5" ${mono}>${v}</text>`;
      })
      .join("");

    const pts = recent.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.index).toFixed(1)}`).join(" ");
    const markers = recent
      .map((p, i) => {
        const isLast = i === recent.length - 1;
        const size = isLast ? 7 : 4;
        const fill = isLast ? "#f5f5f2" : SIG();
        const d = new Date(p.ts).toLocaleDateString([], { month: "short", day: "numeric" });
        return `<rect x="${(xFor(i) - size / 2).toFixed(1)}" y="${(yFor(p.index) - size / 2).toFixed(1)}" width="${size}" height="${size}" fill="${fill}" stroke="${isLast ? SIG() : "#0a0a0b"}" stroke-width="1"><title>${d} · INDEX ${p.index} · ${p.cal}/7 DOMAINS</title></rect>`;
      })
      .join("");

    const trendLine =
      fit.length >= 3
        ? `<line x1="${xFor(fitX1).toFixed(1)}" y1="${yFor(intercept + slope * fitX1).toFixed(1)}" x2="${xFor(fitX2).toFixed(1)}" y2="${yFor(intercept + slope * fitX2).toFixed(1)}" stroke="#f5f5f2" stroke-width="1.5" stroke-dasharray="6,4" />`
        : "";

    const latest = recent[recent.length - 1];
    const per10 = Math.round(slope * 10 * 10) / 10;
    const trendText =
      fit.length < 3
        ? "TREND: NEED 3+ RUNS"
        : `TREND ${per10 > 0 ? "+" : ""}${per10} / 10 RUNS · ${per10 >= 1 ? "RISING" : per10 <= -1 ? "FALLING" : "FLAT"}`;

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Composite index trajectory with trend line">
        <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="#0a0a0b" stroke="#52525b" stroke-width="1" />
        ${gridLines}
        <polyline fill="none" stroke="${SIG()}" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" points="${pts}" />
        ${trendLine}
        ${markers}
        <text x="${padL}" y="${height - 8}" fill="#71717a" font-size="9.5" ${mono}>T-${recent.length} RUNS</text>
        <text x="${width - padR}" y="${height - 8}" text-anchor="end" fill="#f5f5f2" font-size="9.5" font-weight="700" ${mono}>NOW // INDEX ${latest.index} · ${trendText}</text>
      </svg>`;
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Charts = { renderTrendChart, renderMatrixChart, renderIndexTrendChart };
})(window);
