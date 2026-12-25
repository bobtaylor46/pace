/* CODEPACE // APP
 * Level loop: 01 LEARN (concepts + checkpoint) → 02 DRILL (graded exercises) → 03 BUILD (milestone project).
 * Gates: drills unlock when the checkpoint passes, the project when every drill passes,
 * the next level when the project passes. FREE ROAM lifts all gates.
 */
(function () {
  'use strict';

  const S = window.CPStore;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = (s) => (s || '').replace(/^\n/, '').replace(/\s+$/, '') + '\n';
  const pad2 = (n) => String(n).padStart(2, '0');
  const TIER = { 1: 'I · CORE', 2: 'II · APPLY', 3: 'III · STRETCH', 4: 'IV · EXPERT' };
  const PHASES = [
    { id: 'learn', num: '01', label: 'LEARN' },
    { id: 'drill', num: '02', label: 'DRILL' },
    { id: 'build', num: '03', label: 'BUILD' }
  ];

  let track = null;
  let ui = { view: 'dashboard', level: 0, phase: 'learn', item: 0 };
  let busy = false;
  let quizGraded = false;

  /* ───────────── Progress model ───────────── */
  const L = () => track.levels;
  const st = (lv) => S.level(track.id, lv.id);
  const runner = () => window.CP_RUNNERS[track.runner];

  const learnDone = (lv) => st(lv).quiz.passed;
  const drillsPassed = (lv) => lv.drills.filter((d) => (st(lv).drills[d.id] || {}).passed).length;
  const drillsDone = (lv) => drillsPassed(lv) === lv.drills.length;
  const projectDone = (lv) => st(lv).project.passed;
  const milestonesBest = (lv) => lv.project.milestones.filter((_, i) => (st(lv).project.best || [])[i]).length;
  const seenCount = (lv) => lv.concepts.filter((_, i) => st(lv).seen[i]).length;

  function levelUnlocked(i) {
    return i === 0 || S.state.freeRoam || projectDone(L()[i - 1]);
  }

  function phaseUnlocked(lv, phase) {
    if (S.state.freeRoam || phase === 'learn') return true;
    if (phase === 'drill') return learnDone(lv);
    return learnDone(lv) && drillsDone(lv);
  }

  function levelProgress(lv) {
    const total = lv.concepts.length + 1 + lv.drills.length + lv.project.milestones.length;
    const done = seenCount(lv) + (learnDone(lv) ? 1 : 0) + drillsPassed(lv) + milestonesBest(lv);
    return { done, total, pct: total ? done / total : 0 };
  }

  function mastery() {
    let d = 0, t = 0;
    L().forEach((lv) => { const p = levelProgress(lv); d += p.done; t += p.total; });
    return t ? d / t : 0;
  }

  function nextAction() {
    for (let i = 0; i < L().length; i++) {
      const lv = L()[i];
      if (projectDone(lv)) continue;
      if (!levelUnlocked(i)) return null;
      const s = st(lv);
      if (!s.quiz.passed) {
        const unseen = lv.concepts.findIndex((_, k) => !s.seen[k]);
        const item = unseen === -1 ? lv.concepts.length : unseen;
        const what = unseen === -1 ? 'CHECKPOINT QUIZ' : `C${pad2(unseen + 1)} ${lv.concepts[unseen].title}`;
        return { level: i, phase: 'learn', item, title: what, sub: `${lv.id} // 01 LEARN` };
      }
      if (!drillsDone(lv)) {
        const k = lv.drills.findIndex((d) => !(s.drills[d.id] || {}).passed);
        return { level: i, phase: 'drill', item: k, title: `D${pad2(k + 1)} ${lv.drills[k].title}`, sub: `${lv.id} // 02 DRILL · TIER ${TIER[lv.drills[k].tier]}` };
      }
      return { level: i, phase: 'build', item: 0, title: lv.project.title, sub: `${lv.id} // 03 BUILD · ${milestonesBest(lv)}/${lv.project.milestones.length} MILESTONES` };
    }
    return { done: true };
  }

  function currentLevelIndex() {
    const n = nextAction();
    return n && !n.done ? n.level : L().length - 1;
  }

  function streakInfo() {
    const day = (t) => new Date(t).toDateString();
    const days = new Set(S.state.log.map((e) => day(e.t)));
    const today = day(Date.now());
    const todayCount = S.state.log.filter((e) => day(e.t) === today).length;
    let streak = 0;
    const d = new Date();
    if (!days.has(today)) d.setDate(d.getDate() - 1);
    while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
    return { todayCount, streak };
  }

  /* ───────────── Chrome: nav, track switch, runtime, toast ───────────── */
  function renderNav() {
    const nav = $('#topbar-nav');
    let html = `<button class="nav-pill ${ui.view === 'dashboard' ? 'active' : ''}" data-go="dashboard">00 INDEX</button>`;
    L().forEach((lv, i) => {
      const cls = [ui.view === 'level' && ui.level === i ? 'active' : '', levelUnlocked(i) ? '' : 'locked', projectDone(lv) ? 'cleared' : ''].join(' ');
      html += `<button class="nav-pill ${cls}" data-level="${i}" title="${esc(lv.code)}${levelUnlocked(i) ? '' : ' (LOCKED)'}">${lv.id}</button>`;
    });
    nav.innerHTML = html;
    $('#toggle-roam').setAttribute('aria-pressed', String(!!S.state.freeRoam));
    $('#track-switch').innerHTML = Object.values(window.CP_TRACKS).map((t) =>
      `<button class="icon-btn" data-track="${t.id}" aria-pressed="${t.id === track.id}" title="${esc(t.label)} TRACK">${esc(t.short)}</button>`).join('');
  }

  let toastTimer = null;
  function toast(msg, isErr) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.toggle('err', !!isErr);
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
  }

  function bindRuntimeStatus() {
    Object.values(window.CP_RUNNERS).forEach((r) => r.onStatus(() => {
      if (r !== runner()) return;
      const btn = $('#runtime-status');
      btn.dataset.state = r.status;
      btn.setAttribute('aria-pressed', String(r.status === 'ready'));
      const label = { idle: 'RUNTIME: IDLE', loading: 'RUNTIME: BOOTING', ready: 'RUNTIME: READY', error: 'RUNTIME: ERROR' }[r.status];
      $('#runtime-label').textContent = label;
      btn.title = r.detail || label;
    }));
  }

  /* ───────────── Navigation ───────────── */
  function go(view, opts = {}) {
    if (view === 'level') {
      const i = opts.level != null ? opts.level : ui.level;
      if (!levelUnlocked(i)) {
        toast(`LOCKED // CLEAR ${L()[i - 1].id} FIRST, OR ENABLE FREE ROAM`, true);
        return;
      }
      const lv = L()[i];
      let phase = opts.phase || (ui.level === i && ui.view === 'level' ? ui.phase : null);
      if (!phase) {
        const n = nextAction();
        phase = n && !n.done && n.level === i ? n.phase : 'learn';
        if (opts.item == null && n && !n.done && n.level === i) opts.item = n.item;
      }
      if (!phaseUnlocked(lv, phase)) phase = 'learn';
      ui = { view: 'level', level: i, phase, item: opts.item != null ? opts.item : 0 };
      quizGraded = false;
      runner().ensure().catch(() => {});
    } else {
      ui = { view: 'dashboard', level: ui.level, phase: ui.phase, item: ui.item };
    }
    S.state.ui = Object.assign({}, ui);
    S.saveSoon();
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    renderNav();
    $('#view-dashboard').classList.toggle('active', ui.view === 'dashboard');
    $('#view-level').classList.toggle('active', ui.view === 'level');
    if (ui.view === 'dashboard') renderDashboard();
    else renderLevel();
  }

  /* ───────────── Dashboard ───────────── */
  function renderDashboard() {
    const n = nextAction();
    const m = mastery();
    const cur = currentLevelIndex();
    const { todayCount, streak } = streakInfo();
    const cleared = L().filter(projectDone).length;
    const totalDrills = L().reduce((a, lv) => a + lv.drills.length, 0);
    const passedDrills = L().reduce((a, lv) => a + drillsPassed(lv), 0);
    const reviewable = [];
    L().forEach((lv, i) => lv.drills.forEach((d, k) => { if ((st(lv).drills[d.id] || {}).passed) reviewable.push([i, k]); }));

    const ctaLabel = n && n.done ? 'ALL LEVELS CLEARED' : n ? `CONTINUE // ${L()[n.level].id} ${PHASES.find((p) => p.id === n.phase).label}` : 'START';
    const bars = L().map((lv, i) => {
      const p = levelProgress(lv);
      return `<div class="domain-bar-item">
        <div class="domain-bar-label"><span>${lv.id} ${esc(lv.code)}</span><span class="tabular">${Math.round(p.pct * 100)}%</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${p.pct * 100}%"></div></div></div>`;
    }).join('');

    const cards = L().map((lv, i) => {
      const unlocked = levelUnlocked(i);
      const done = projectDone(lv);
      const status = done ? '<span class="status-cleared">CLEARED</span>' : !unlocked ? 'LOCKED' : i === cur ? '<span class="status-active">ACTIVE</span>' : 'OPEN';
      const cell = (label, a, b, isDone) => `<div class="phase-cell ${isDone ? 'done' : ''}">
        <span>${label}</span><strong class="tabular">${a}/${b}</strong>
        <div class="bar-track"><div class="bar-fill" style="width:${b ? (a / b) * 100 : 0}%"></div></div></div>`;
      return `<article class="module-card level-card ${unlocked ? '' : 'locked'} ${i === cur && !done ? 'current' : ''}">
        <div class="module-top"><span class="module-tag">${lv.id} // ${esc(lv.code)}</span><span class="module-best tabular">${status}</span></div>
        <h3>${esc(lv.title)}</h3>
        <p>${esc(lv.summary)}</p>
        <div class="phase-strip">
          ${cell('01 LEARN', seenCount(lv) + (learnDone(lv) ? 1 : 0), lv.concepts.length + 1, learnDone(lv))}
          ${cell('02 DRILL', drillsPassed(lv), lv.drills.length, drillsDone(lv))}
          ${cell('03 BUILD', milestonesBest(lv), lv.project.milestones.length, done)}
        </div>
        <button class="btn btn-secondary btn-full" data-level="${i}" ${unlocked ? '' : 'disabled'}>${unlocked ? (done ? 'REVISIT ' : 'ENTER ') + lv.id : 'LOCKED'}</button>
      </article>`;
    }).join('');

    const history = S.state.log.filter((e) => e.track === track.id).slice(0, 40).map((e) => {
      const kind = { drill: ['DRILL', ''], quiz: ['QUIZ', ''], project: ['BUILD', 'k-project'], pattern: ['PATTERN', ''], level: ['CLEAR', 'k-level'] }[e.kind] || [e.kind, ''];
      const d = new Date(e.t);
      return `<div class="history-row"><div class="history-main">
          <span class="history-title"><span class="kind-tag ${kind[1]}">${kind[0]}</span>${esc(e.label)}</span>
          <span class="history-meta">${esc(e.level)} · ${d.toLocaleDateString()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}</span></div>
        <div class="history-metrics tabular"><span class="history-score">${e.attempts != null ? e.attempts + (e.attempts === 1 ? ' TRY' : ' TRIES') : ''}</span></div></div>`;
    }).join('') || '<div class="empty-state">No activity recorded</div>';

    const next = n && n.done
      ? `<div class="next-card"><div class="next-title">TRACK COMPLETE</div><div class="next-sub">ALL ${L().length} LEVELS CLEARED. ${esc(track.finale || "")}</div></div>`
      : n ? `<div class="next-card"><div class="next-sub">${esc(n.sub)}</div><div class="next-title">${esc(n.title)}</div>
          <button class="btn btn-primary btn-full" id="next-go">GO ›</button></div>`
        : '<div class="empty-state">CALIBRATING</div>';

    $('#view-dashboard').innerHTML = `
      <div class="hero-card">
        <div class="hero-copy">
          <div class="eyebrow">00 // CURRICULUM LAUNCHER · ${esc(track.label)}</div>
          <h1>PROGRAMMING LAB</h1>
          <p class="hero-desc tabular">${esc(track.blurb)}<br>Loop per level: 01 learn → 02 drill → 03 build</p>
          <div class="hero-cta-row">
            <button class="btn btn-primary btn-lg" id="cta-continue" ${n && n.done ? 'disabled' : ''}>${esc(ctaLabel)}</button>
            <button class="btn btn-secondary btn-lg" id="cta-review" ${reviewable.length ? '' : 'disabled'} title="Open a random drill you've already cleared">REVIEW // RANDOM DRILL</button>
            <div class="circuit-meta"><span class="meta-dot"></span><span class="tabular">TODAY: ${todayCount} · STREAK: ${streak}D</span></div>
          </div>
        </div>
        <div class="cut" aria-hidden="true"></div>
        <div class="hero-index-card">
          <div class="index-header"><span>MASTERY INDEX</span><span class="badge badge-subtle tabular">CLEARED: ${cleared}/${L().length}</span></div>
          <div class="index-score-row">
            <div class="index-score tabular">${Math.round(m * 100)}</div>
            <div class="index-delta tabular">${n && n.done ? 'STATUS: COMPLETE' : `ACTIVE: ${L()[cur].id}<br>${esc(L()[cur].code)}`}</div>
          </div>
          <div class="domain-bars">${bars}</div>
        </div>
      </div>

      <div class="section-head">
        <h2>LEVELS // 01–${pad2(L().length)}</h2>
        <span class="section-hint tabular">Beginner → expert · Ctrl+Enter: check · Alt+Enter: run · Esc: index</span>
      </div>
      <div class="modules-grid">
        ${cards}
        <article class="module-card module-card-meta">
          <div class="module-top"><span class="module-tag">${pad2(L().length + 1)} // TRACK META</span><span class="module-best tabular">SCHEMA V1</span></div>
          <h3>SYSTEM STATUS</h3>
          <div class="meta-list tabular">
            <div class="meta-row"><span>DRILLS PASSED</span><strong>${passedDrills}/${totalDrills}</strong></div>
            <div class="meta-row"><span>PROJECTS SHIPPED</span><strong>${cleared}/${L().length}</strong></div>
            <div class="meta-row"><span>CHECKS RUN</span><strong>${totalChecks()}</strong></div>
            <div class="meta-row"><span>MODE</span><strong>${S.state.freeRoam ? 'FREE ROAM' : 'GATED'}</strong></div>
          </div>
        </article>
      </div>

      <div class="telemetry-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>${pad2(L().length + 2)} // NEXT ACTION</h3><p class="panel-sub tabular">First unfinished step in the loop</p></div></div>
          ${next}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>${pad2(L().length + 3)} // SESSION LOG</h3><p class="panel-sub tabular">Clears · Quizzes · Builds · Attempts</p></div></div>
          <div class="history-list">${history}</div>
        </section>
        <section class="panel">
          <div class="panel-head">
            <div><h3>${pad2(L().length + 4)} // DATA</h3><p class="panel-sub tabular">Saved automatically in this browser</p></div>
          </div>
          <div class="storage-feedback hidden" id="storage-feedback" role="status" aria-live="polite"></div>
          <div class="meta-list tabular" style="margin-bottom:12px">
            <div class="meta-row"><span>SAVED CODE</span><strong>${savedCodeCount()} FILES</strong></div>
            <div class="meta-row"><span>LOG ENTRIES</span><strong>${S.state.log.length}</strong></div>
          </div>
          <div class="panel-actions">
            <input type="file" id="import-file-input" accept=".json,application/json" hidden />
            <button class="btn btn-ghost btn-sm" id="import-data-btn">IMPORT</button>
            <button class="btn btn-ghost btn-sm" id="export-data-btn">EXPORT</button>
            <button class="btn btn-ghost btn-sm text-danger" id="reset-data-btn">RESET</button>
          </div>
        </section>
      </div>

      <div class="telemetry-grid telemetry-grid-pair">
        <section class="panel">
          <div class="panel-head">
            <div><h3>${pad2(L().length + 5)} // ACTIVITY</h3><p class="panel-sub tabular">Last 14 days · Checks run vs checks passed</p></div>
            <div class="trend-legend tabular">
              <span class="legend-item"><i class="dot-checks"></i>CHECKS</span>
              <span class="legend-item"><i class="dot-cyan"></i>PASSED</span>
            </div>
          </div>
          ${activityChart()}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>${pad2(L().length + 6)} // WEAK SPOTS</h3><p class="panel-sub tabular">Most failed checks · Revisit these</p></div></div>
          ${weakSpots()}
        </section>
      </div>`;

    const root = $('#view-dashboard');
    $('#cta-continue', root).onclick = () => { if (n && !n.done) go('level', { level: n.level, phase: n.phase, item: n.item }); };
    if ($('#next-go', root)) $('#next-go', root).onclick = () => go('level', { level: n.level, phase: n.phase, item: n.item });
    $('#cta-review', root).onclick = () => {
      const [i, k] = reviewable[Math.floor(Math.random() * reviewable.length)];
      go('level', { level: i, phase: 'drill', item: k });
    };
    $$('[data-level]', $('.modules-grid', root)).forEach((b) => { b.onclick = () => go('level', { level: +b.dataset.level }); });
    $$('[data-weak]', root).forEach((b) => {
      const [i, phase, k] = b.dataset.weak.split(':');
      b.onclick = () => go('level', { level: +i, phase, item: +k });
    });
    bindDataPanel(root);
  }

  function activityChart() {
    const days = [];
    for (let k = 13; k >= 0; k--) {
      const d = new Date();
      d.setDate(d.getDate() - k);
      const e = (S.state.activity || {})[S.dayKey(d.getTime())] || {};
      days.push({ d, checks: e.checks || 0, passes: e.passes || 0 });
    }
    const totalChecks = days.reduce((a, x) => a + x.checks, 0);
    if (!totalChecks) return '<div class="chart-container"><div class="empty-state">Run a check to start the trace</div></div>';
    const totalPasses = days.reduce((a, x) => a + x.passes, 0);
    const max = Math.max(...days.map((x) => x.checks));
    const W = 640, H = 170, top = 14, base = 140, slot = W / days.length, bw = slot * 0.56;
    const y = (v) => base - (v / max) * (base - top);
    let bars = '';
    days.forEach((x, k) => {
      const cx = k * slot + slot / 2;
      const isToday = k === days.length - 1;
      if (x.checks) {
        bars += `<rect x="${cx - bw / 2}" y="${y(x.checks)}" width="${bw}" height="${base - y(x.checks)}" class="bar-checks"><title>${x.d.toDateString()}: ${x.checks} checks, ${x.passes} passed</title></rect>`;
      }
      if (x.passes) bars += `<rect x="${cx - bw / 2}" y="${y(x.passes)}" width="${bw}" height="${base - y(x.passes)}" class="bar-passes" pointer-events="none"></rect>`;
      if (k % 2 === 1 || isToday) bars += `<text x="${cx}" y="${base + 18}" class="axis-label${isToday ? ' today' : ''}" text-anchor="middle">${isToday ? 'TODAY' : pad2(x.d.getDate())}</text>`;
    });
    const best = days.reduce((a, x) => (x.checks > a.checks ? x : a), days[0]);
    return `<div class="activity-chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Checks per day over the last 14 days">
        <line x1="0" y1="${base}" x2="${W}" y2="${base}" class="axis"></line>
        <line x1="0" y1="${top}" x2="${W}" y2="${top}" class="grid"></line>
        <text x="4" y="${top - 3}" class="axis-label">${max}</text>
        ${bars}
      </svg>
      <div class="matrix-stats tabular">
        <div class="m-stat-cell"><span>CHECKS · 14D</span><strong>${totalChecks}</strong></div>
        <div class="m-stat-cell"><span>PASS RATE</span><strong>${Math.round((totalPasses / totalChecks) * 100)}%</strong></div>
        <div class="m-stat-cell"><span>ACTIVE DAYS</span><strong>${days.filter((x) => x.checks).length}/14</strong></div>
        <div class="m-stat-cell"><span>BEST DAY</span><strong>${best.d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()} · ${best.checks}</strong></div>
      </div>
    </div>`;
  }

  function weakSpots() {
    const items = [];
    L().forEach((lv, i) => {
      const s = st(lv);
      lv.drills.forEach((d, k) => {
        const ds = s.drills[d.id];
        if (ds && ds.fails >= 2) items.push({ i, phase: 'drill', k, label: `${lv.id} D${pad2(k + 1)} ${d.title}`, fails: ds.fails, passed: ds.passed });
      });
      if (s.project.fails >= 3) items.push({ i, phase: 'build', k: 0, label: `${lv.id} BUILD ${lv.project.title}`, fails: s.project.fails, passed: s.project.passed });
    });
    items.sort((a, b) => (a.passed - b.passed) || (b.fails - a.fails));
    if (!items.length) return '<div class="empty-state">No weak spots yet<br>Items appear after repeated failed checks</div>';
    return '<div class="history-list">' + items.slice(0, 6).map((x) => `
      <div class="history-row">
        <div class="history-main"><span class="history-title">${esc(x.label)}</span>
          <span class="history-meta">${x.fails} FAILED CHECKS · ${x.passed ? '<span class="status-cleared">SOLVED</span>' : '<span class="status-active">OPEN</span>'}</span></div>
        <button class="btn btn-ghost btn-sm" data-weak="${x.i}:${x.phase}:${x.k}">${x.passed ? 'REDO' : 'RETRY'}</button>
      </div>`).join('') + '</div>';
  }

  function totalChecks() {
    let n = 0;
    Object.values(S.state.tracks).forEach((t) => Object.values(t.levels).forEach((l) => {
      Object.values(l.drills || {}).forEach((d) => { n += d.attempts || 0; });
      n += (l.project && l.project.attempts) || 0;
    }));
    return n;
  }

  function savedCodeCount() {
    let n = 0;
    Object.values(S.state.tracks).forEach((t) => Object.values(t.levels).forEach((l) => {
      Object.values(l.drills || {}).forEach((d) => { if (d.code) n++; });
      if (l.project && l.project.code) n++;
    }));
    return n;
  }

  function feedback(msg, ok) {
    const el = $('#storage-feedback');
    if (!el) return toast(msg, !ok);
    el.textContent = msg;
    el.className = 'storage-feedback ' + (ok ? 'ok' : 'err');
  }

  function bindDataPanel(root) {
    $('#export-data-btn', root).onclick = () => {
      const blob = new Blob([S.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `codepace-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      feedback('EXPORTED // JSON DOWNLOADED', true);
    };
    $('#import-data-btn', root).onclick = () => $('#import-file-input', root).click();
    $('#import-file-input', root).onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then((text) => {
        try {
          S.importJSON(text);
          applyTrack(S.state.track);
          render();
          feedback('IMPORTED // PROGRESS RESTORED', true);
        } catch (err) {
          feedback('IMPORT FAILED // ' + err.message.toUpperCase(), false);
        }
      });
    };
    $('#reset-data-btn', root).onclick = () => {
      if (!window.confirm('Erase all CODEPACE progress, saved code and answers on this browser? Export first if you want a backup (it leaves out the answers).')) return;
      S.reset();
      window.PaceLog.clear('codepace');
      quizLogged = {};
      applyTrack(S.state.track);
      render();
      feedback('RESET // ALL PROGRESS CLEARED', true);
    };
  }

  /* ───────────── Level view ───────────── */
  function renderLevel() {
    const lv = L()[ui.level];
    $('#view-level').innerHTML = `
      <div class="stage-shell wide">
        <div class="stage-hud" id="level-hud"></div>
        <div class="circuit-banner" id="phase-bar"></div>
        <div class="workbench">
          <aside class="panel rail" id="rail"></aside>
          <div class="panel bench" id="bench"></div>
        </div>
      </div>`;
    renderChrome();
    renderBench();
    void lv;
  }

  function renderChrome() {
    const lv = L()[ui.level];
    $('#level-hud').innerHTML = `
      <div class="hud-left">
        <button class="btn btn-ghost btn-sm" id="level-back">← INDEX [ESC]</button>
        <div class="hud-title-group">
          <h2>${lv.id} // ${esc(lv.code)}</h2>
          <span class="hud-subtitle tabular">${esc(lv.title)}</span>
        </div>
      </div>
      <div class="hud-metrics">
        <div class="hud-stat"><span class="hud-label">LEARN</span><span class="hud-val tabular">${learnDone(lv) ? 'PASS' : `${seenCount(lv)}/${lv.concepts.length}`}</span></div>
        <div class="hud-stat"><span class="hud-label">DRILLS</span><span class="hud-val tabular">${drillsPassed(lv)}/${lv.drills.length}</span></div>
        <div class="hud-stat"><span class="hud-label">BUILD</span><span class="hud-val tabular">${milestonesBest(lv)}/${lv.project.milestones.length}</span></div>
      </div>`;
    $('#level-back').onclick = () => go('dashboard');

    const doneOf = { learn: learnDone(lv), drill: drillsDone(lv), build: projectDone(lv) };
    $('#phase-bar').innerHTML = `
      <div class="circuit-banner-left"><div class="circuit-banner-title">LOOP</div>
        <span class="loop-hint">${phaseUnlocked(lv, 'build') ? 'ALL PHASES OPEN' : !phaseUnlocked(lv, 'drill') ? 'Pass the checkpoint to unlock drills' : 'Pass every drill to unlock the build'}</span></div>
      <div class="circuit-steps">${PHASES.map((p) => {
        const cls = [ui.phase === p.id ? 'active' : '', doneOf[p.id] ? 'done' : '', phaseUnlocked(lv, p.id) ? '' : 'locked'].join(' ');
        return `<button class="c-step phase-btn ${cls}" data-phase="${p.id}">${p.num} ${p.label}${doneOf[p.id] ? ' ✓' : ''}</button>`;
      }).join('')}</div>`;
    $$('.phase-btn').forEach((b) => {
      b.onclick = () => {
        const ph = b.dataset.phase;
        if (!phaseUnlocked(lv, ph)) {
          toast(ph === 'drill' ? 'Locked // Pass the learn checkpoint first' : 'Locked // Pass every drill first', true);
          return;
        }
        let item = 0;
        if (ph === 'drill') { const k = lv.drills.findIndex((d) => !(st(lv).drills[d.id] || {}).passed); item = k === -1 ? 0 : k; }
        go('level', { level: ui.level, phase: ph, item });
      };
    });
    renderRail();
    renderNav();
  }

  function renderRail() {
    const lv = L()[ui.level];
    const s = st(lv);
    let html = '';
    if (ui.phase === 'learn') {
      html = `<div class="rail-head">01 // CONCEPTS</div>` + lv.concepts.map((c, i) =>
        `<button class="rail-item ${ui.item === i ? 'active' : ''}" data-item="${i}"><span class="rail-idx">C${pad2(i + 1)}</span><span class="rail-title">${esc(c.title)}</span><span class="rail-mark ${s.seen[i] ? 'done' : ''}"></span></button>`).join('') +
        `<button class="rail-item ${ui.item === lv.concepts.length ? 'active' : ''}" data-item="${lv.concepts.length}"><span class="rail-idx">CHK</span><span class="rail-title">CHECKPOINT</span><span class="rail-mark ${s.quiz.passed ? 'done' : ''}"></span></button>`;
    } else if (ui.phase === 'drill') {
      html = `<div class="rail-head">02 // DRILLS</div>` + lv.drills.map((d, i) => {
        const ds = s.drills[d.id] || {};
        return `<button class="rail-item ${ui.item === i ? 'active' : ''}" data-item="${i}"><span class="rail-idx">D${pad2(i + 1)}</span><span class="rail-title">${esc(d.title)}<br><span class="rail-idx">TIER ${TIER[d.tier]}</span></span><span class="rail-mark ${ds.passed ? 'done' : ds.fails ? 'fail' : ''}"></span></button>`;
      }).join('');
    } else {
      const p = s.project;
      html = `<div class="rail-head">03 // ${esc(lv.project.title)}</div>` + lv.project.milestones.map((m, i) =>
        `<button class="rail-item" data-milestone="${i}"><span class="rail-idx">M${pad2(i + 1)}</span><span class="rail-title">${esc(m.title)}</span><span class="rail-mark ${(p.best || [])[i] ? 'done' : (p.last || [])[i] === false ? 'fail' : ''}"></span></button>`).join('');
    }
    $('#rail').innerHTML = html;
    $$('#rail [data-item]').forEach((b) => { b.onclick = () => go('level', { level: ui.level, phase: ui.phase, item: +b.dataset.item }); });
    $$('#rail [data-milestone]').forEach((b) => {
      b.onclick = () => { const el = document.getElementById('ms-' + b.dataset.milestone); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    });
  }

  function renderBench() {
    const lv = L()[ui.level];
    if (ui.phase === 'learn') {
      if (ui.item >= lv.concepts.length) benchQuiz(lv);
      else benchConcept(lv, ui.item);
    } else if (ui.phase === 'drill') {
      benchDrill(lv, Math.min(ui.item, lv.drills.length - 1));
    } else {
      benchProject(lv);
    }
  }

  /* ───────────── Editor ───────────── */
  function editorHTML(id, label, compact) {
    return `<div class="editor ${compact ? 'compact' : ''}" id="${id}">
      <div class="editor-head"><strong>${esc(label)}</strong><span>Tab indent · Shift+Tab dedent · Ctrl+Enter check · Alt+Enter run</span></div>
      <div class="editor-body"><pre class="gutter" aria-hidden="true"></pre>
        <div class="code-area"><pre class="hl" aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${esc(label)}"></textarea></div></div>
    </div>`;
  }

  const hl = (code) => (window.CPHighlight ? window.CPHighlight(code, track.runner) : esc(code));

  function mountEditor(root, value, { onChange, onRun, onCheck }) {
    const ta = $('textarea', root);
    const gutter = $('.gutter', root);
    const code = $('.hl code', root);
    ta.value = value;
    const scroll = () => {
      gutter.scrollTop = ta.scrollTop;
      code.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`;
    };
    const sync = () => {
      const n = ta.value.split('\n').length;
      let s = '';
      for (let i = 1; i <= n; i++) s += i + '\n';
      gutter.textContent = s;
      gutter.style.height = ta.offsetHeight + 'px';
      code.innerHTML = hl(ta.value) + '\n';
      scroll();
    };
    const insert = (text) => {
      if (!document.execCommand || !document.execCommand('insertText', false, text)) {
        ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
        ta.dispatchEvent(new Event('input'));
      }
    };
    ta.addEventListener('input', () => { sync(); if (onChange) onChange(ta.value); });
    ta.addEventListener('scroll', scroll);
    new ResizeObserver(sync).observe(ta);
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); (onCheck || onRun)(); return; }
      if (e.key === 'Enter' && e.altKey) { e.preventDefault(); if (onRun) onRun(); return; }
      if (e.key === 'Escape') { ta.blur(); return; }
      const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      const unit = ' '.repeat(track.indent || 4);
      const del = (from, to) => {
        ta.setSelectionRange(from, to);
        if (!document.execCommand || !document.execCommand('delete')) {
          ta.setRangeText('', from, to, 'end');
          ta.dispatchEvent(new Event('input'));
        }
      };
      if (e.key === 'Tab') {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', a - 1) + 1;
        const multi = v.slice(a, b).includes('\n');
        if (!multi && !e.shiftKey) { insert(unit); return; }
        const end = b > a && v[b - 1] === '\n' ? b - 1 : b;
        const block = v.slice(lineStart, end);
        const dedent = new RegExp('^ {1,' + unit.length + '}');
        const out = block.split('\n').map((ln) => (e.shiftKey ? ln.replace(dedent, '') : unit + ln)).join('\n');
        ta.setSelectionRange(lineStart, end);
        insert(out);
        ta.setSelectionRange(lineStart, lineStart + out.length);
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey && a === b) {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', a - 1) + 1;
        const line = v.slice(lineStart, a);
        const base = line.match(/^ */)[0];
        const opens = (track.blockOpen || /:\s*(#.*)?$/).test(line);
        if (opens && /^[}\])]/.test(v.slice(a))) {
          // Between a pair like { | }: open an indented line and push the closer down.
          insert('\n' + base + unit + '\n' + base);
          const caret = a + 1 + base.length + unit.length;
          ta.setSelectionRange(caret, caret);
          return;
        }
        insert('\n' + base + (opens ? unit : ''));
        return;
      }
      if (/^[}\])]$/.test(e.key) && a === b && track.blockOpen) {
        // Typing a closer on a blank, indented line dedents it one level.
        const lineStart = v.lastIndexOf('\n', a - 1) + 1;
        const before = v.slice(lineStart, a);
        if (before.length >= unit.length && /^ +$/.test(before)) del(a - unit.length, a);
        return;
      }
      if (e.key === 'Backspace' && a === b) {
        const lineStart = v.lastIndexOf('\n', a - 1) + 1;
        const before = v.slice(lineStart, a);
        if (before.length && /^ +$/.test(before)) {
          e.preventDefault();
          del(a - (before.length % unit.length || unit.length), a);
        }
      }
    });
    requestAnimationFrame(sync);
    return {
      get value() { return ta.value; },
      set value(v) { ta.value = v; sync(); if (onChange) onChange(v); },
      focus() { ta.focus(); }
    };
  }

  /* ───────────── Running code ───────────── */
  function consoleHTML(id) {
    return `<div class="console"><div class="console-head"><strong>OUTPUT</strong><span id="${id}-meta">STDOUT · ERRORS</span></div><pre class="console-out" id="${id}"><span class="dim">Run your code to see output here.</span></pre></div>`;
  }

  function showConsole(id, res, note) {
    const el = document.getElementById(id);
    if (!el) return;
    let html = '';
    if (note) html += `<span class="dim">${esc(note)}</span>\n`;
    if (res.stdout) html += esc(res.stdout);
    if (res.error) {
      html += (res.stdout && !res.stdout.endsWith('\n') ? '\n' : '') + `<span class="err">${esc(res.error)}</span>`;
      const help = explain(res.error);
      if (help) html += `\n<span class="help">▸ ${esc(help)}</span>`;
    }
    if (!res.stdout && !res.error) html += '<span class="dim">(no output)</span>';
    el.innerHTML = html;
  }

  function explain(msg) {
    if (!msg || !track.errorHelp) return '';
    const text = String(msg).replace(/^your code crashed before the tests ran: /, '').replace(/^Runtime error: /, '');
    for (const [re, help] of track.errorHelp) {
      const m = text.match(re);
      if (m) return help.replace(/\$(\d)/g, (_, i) => m[+i] || '');
    }
    return '';
  }

  function setBusy(on, label) {
    busy = on;
    $$('.run-action').forEach((b) => { b.disabled = on; });
    if (on) {
      const el = $('.console-out');
      if (el) el.innerHTML = `<span class="dim">${esc(label || 'RUNNING…')}${runner().status !== 'ready' ? '\nStarting the ' + track.label + ' runtime. The first load takes a few seconds and needs internet.' : ''}</span>`;
    }
  }

  async function execute(job, consoleId) {
    if (busy) return null;
    setBusy(true, job.check ? 'CHECKING…' : 'RUNNING…');
    let res;
    try {
      res = await runner().exec(job);
    } catch (err) {
      res = { stdout: '', error: String(err && err.message || err), tests: [] };
    }
    setBusy(false);
    showConsole(consoleId, res, job.check && job.mode === 'module' && res.stdout ? 'PRINTED WHILE LOADING YOUR CODE:' : null);
    return res;
  }

  function renderResults(el, res, groups) {
    const tests = res.tests || [];
    if (!tests.length) {
      el.innerHTML = `<div class="results"><div class="results-summary some-fail"><span>${res.timedOut ? 'TIMEOUT' : 'NOT CHECKED'}</span><span>FIX THE ERROR ABOVE</span></div></div>`;
      return;
    }
    const pass = tests.filter((t) => t.pass).length;
    const all = pass === tests.length;
    let rows = '';
    let lastGroup = null;
    let lastHelp = res.error ? explain(res.error) : '';
    tests.forEach((t) => {
      const help = t.pass ? '' : explain(t.msg);
      const showHelp = help && help !== lastHelp;
      if (help) lastHelp = help;
      if (groups && t.group !== lastGroup) {
        lastGroup = t.group;
        const gp = tests.filter((x) => x.group === t.group);
        rows += `<div class="results-group">M${pad2(t.group + 1)} // ${esc(groups[t.group])} · ${gp.filter((x) => x.pass).length}/${gp.length}</div>`;
      }
      rows += `<div class="test-row ${t.pass ? 'pass' : 'fail'}"><span class="test-tag">${t.pass ? 'PASS' : 'FAIL'}</span>
        <div>${esc(t.name)}${t.msg ? `<span class="test-msg">${esc(t.msg)}</span>` : ''}${showHelp ? `<span class="test-help">▸ ${esc(help)}</span>` : ''}</div></div>`;
    });
    el.innerHTML = `<div class="results"><div class="results-summary ${all ? 'all-pass' : 'some-fail'}"><span>${all ? 'ALL TESTS PASSED' : 'TESTS FAILING'}</span><span class="tabular">${pass}/${tests.length}</span></div>${rows}</div>`;
  }

  /* ───────────── Bench: concept ───────────── */
  function benchConcept(lv, i) {
    const c = lv.concepts[i];
    const s = st(lv);
    if (!s.seen[i]) { s.seen[i] = true; S.saveSoon(); }
    const last = i === lv.concepts.length - 1;
    $('#bench').innerHTML = `
      <div class="bench-head"><span class="module-tag">C${pad2(i + 1)} // CONCEPT</span><span class="module-best tabular">${i + 1}/${lv.concepts.length}</span></div>
      <h2>${esc(c.title)}</h2>
      <div class="prose">${c.body}</div>
      ${editorHTML('ex-editor', 'Example // Edit it, break it, run it', true)}
      <div class="stdin-box"><div class="editor-head"><strong>STDIN</strong><span>ONE LINE PER input() CALL</span></div><textarea id="ex-stdin" spellcheck="false">${esc(c.stdin || '')}</textarea></div>
      <div class="action-row">
        <button class="btn btn-primary run-action" id="ex-run">RUN [ALT+ENTER]</button>
        <button class="btn btn-ghost" id="ex-reset">RESET EXAMPLE</button>
        <span class="spacer"></span>
        <button class="btn btn-ghost" id="ex-prev" ${i === 0 ? 'disabled' : ''}>← PREV</button>
        <button class="btn btn-secondary" id="ex-next">${last ? 'CHECKPOINT →' : 'NEXT →'}</button>
      </div>
      ${consoleHTML('ex-out')}`;
    const run = () => execute({ code: ed.value, mode: 'program', stdin: $('#ex-stdin').value, check: false }, 'ex-out');
    const ed = mountEditor($('#ex-editor'), strip(c.ex), { onRun: run, onCheck: run });
    $('#ex-run').onclick = run;
    $('#ex-reset').onclick = () => { ed.value = strip(c.ex); };
    $('#ex-prev').onclick = () => go('level', { level: ui.level, phase: 'learn', item: i - 1 });
    $('#ex-next').onclick = () => go('level', { level: ui.level, phase: 'learn', item: i + 1 });
    renderChrome();
  }

  /* ───────────── Bench: checkpoint quiz ───────────── */
  function benchQuiz(lv) {
    const s = st(lv);
    const picks = s.quiz.picks;
    const qs = lv.quiz;
    const qHTML = qs.map((q, qi) => {
      const picked = picks[qi];
      const graded = quizGraded && picked != null;
      const right = graded && picked === q.a;
      return `<div class="quiz-q">
        <div class="q-text"><span class="q-num">Q${pad2(qi + 1)}</span><span>${q.q}</span></div>
        <div class="q-opts">${q.opts.map((o, oi) => {
          let cls = picked === oi ? 'picked' : '';
          if (graded && picked === oi) cls += right ? ' right' : ' wrong';
          return `<button class="opt ${cls}" data-q="${qi}" data-o="${oi}">${esc(o)}</button>`;
        }).join('')}</div>
        ${graded ? `<div class="q-why ${right ? 'ok' : 'bad'}">${right ? '✓ ' + q.why : '✕ Not quite. Review the concepts and try another option.'}</div>` : ''}
      </div>`;
    }).join('');
    const answered = qs.every((_, qi) => picks[qi] != null);
    $('#bench').innerHTML = `
      <div class="bench-head"><span class="module-tag">CHK // CHECKPOINT</span><span class="module-best tabular">${s.quiz.passed ? '<span class="status-cleared">PASSED</span>' : 'ALL ANSWERS MUST BE CORRECT'}</span></div>
      <h2>CHECKPOINT // ${esc(lv.code)}</h2>
      <p class="prose">Answer every question correctly to unlock the drills. Wrong answers can be retried.</p>
      ${s.quiz.passed ? `<div class="unlock-banner"><span>CHECKPOINT PASSED // DRILLS UNLOCKED</span><button class="btn btn-ok btn-sm" id="quiz-go">GO TO DRILLS →</button></div>` : ''}
      ${qHTML}
      <div class="action-row">
        <button class="btn btn-primary" id="quiz-submit" ${answered ? '' : 'disabled'}>SUBMIT ANSWERS</button>
        <span class="loop-hint">${answered ? '' : `${qs.filter((_, qi) => picks[qi] != null).length}/${qs.length} ANSWERED`}</span>
      </div>`;
    $$('.opt').forEach((b) => {
      b.onclick = () => {
        picks[+b.dataset.q] = +b.dataset.o;
        quizGraded = false;
        S.saveSoon();
        benchQuiz(lv);
      };
    });
    $('#quiz-submit').onclick = () => {
      quizGraded = true;
      const allRight = qs.every((q, qi) => picks[qi] === q.a);
      qs.forEach((q, qi) => {
        const k = `${track.id} ${lv.id} ${qi}`;
        if (quizLogged[k] === picks[qi]) return;
        quizLogged[k] = picks[qi];
        logAnswer(lv, 'checkpoint', picks[qi] === q.a, Object.assign(document.createElement('div'), { innerHTML: q.q }).textContent, q.opts[picks[qi]]);
      });
      S.bump('checks');
      if (allRight) S.bump('passes');
      if (allRight && !s.quiz.passed) {
        s.quiz.passed = true;
        S.log({ kind: 'quiz', level: lv.id, label: `CHECKPOINT // ${lv.code}` });
        toast(`${lv.id} CHECKPOINT PASSED // DRILLS UNLOCKED`);
      } else if (!allRight) {
        toast(`${qs.filter((q, qi) => picks[qi] === q.a).length}/${qs.length} CORRECT // TRY AGAIN`, true);
      }
      S.save();
      renderChrome();
      benchQuiz(lv);
    };
    if ($('#quiz-go')) $('#quiz-go').onclick = () => go('level', { level: ui.level, phase: 'drill', item: 0 });
  }

  /* Every single answer goes to the shared log (shared/pace-log.js). A check of your code counts as one answer. */
  const logAnswer = (lv, what, ok, asked, answered) => window.PaceLog.add('codepace', `${track.id} ${lv.id} ${what}`, ok, null, asked, answered);
  let quizLogged = {}; // on a retry, only answers that changed are new

  /* ───────────── Bench: drill ───────────── */
  function benchDrill(lv, i) {
    const d = lv.drills[i];
    const ds = S.drill(track.id, lv.id, d.id);
    const s = st(lv);
    const stdinKey = 'drill-' + d.id;
    const isProgram = d.mode === 'program';
    const lastDrill = i === lv.drills.length - 1;
    $('#bench').innerHTML = `
      <div class="bench-head"><span class="module-tag">D${pad2(i + 1)} // TIER ${TIER[d.tier]}</span>
        <span class="module-best tabular" id="drill-status">${drillStatus(ds)}</span></div>
      <h2>${esc(d.title)}</h2>
      <div class="prose">${d.prompt}</div>
      <p class="loop-hint">${isProgram ? 'PROGRAM MODE // READS input(); THE CHECKER FEEDS ITS OWN INPUTS AND COMPARES WHAT YOU PRINT' : 'Module mode // The checker calls your functions / classes and inspects what they return'}</p>
      <div id="drill-banner"></div>
      ${editorHTML('drill-editor', `${lv.id}_${d.id}.${track.ext || "py"}`)}
      ${isProgram ? `<div class="stdin-box"><div class="editor-head"><strong>STDIN FOR RUN</strong><span>ONE LINE PER input() CALL · CHECK USES ITS OWN</span></div><textarea id="drill-stdin" spellcheck="false">${esc(s.stdin[stdinKey] != null ? s.stdin[stdinKey] : d.stdin || '')}</textarea></div>` : ''}
      <div class="action-row">
        <button class="btn btn-primary run-action" id="drill-check">CHECK [CTRL+ENTER]</button>
        <button class="btn btn-secondary run-action" id="drill-run">RUN [ALT+ENTER]</button>
        <button class="btn btn-ghost" id="drill-hint">HINT</button>
        <button class="btn btn-ghost" id="drill-reset">RESET CODE</button>
        <button class="btn btn-ghost" id="drill-sol" title="Unlocks after 2 failed checks">SOLUTION</button>
        <span class="spacer"></span>
        <button class="btn btn-ghost" id="drill-prev" ${i === 0 ? 'disabled' : ''}>← PREV</button>
        <button class="btn btn-secondary" id="drill-next">${lastDrill ? 'BUILD →' : 'NEXT →'}</button>
      </div>
      <div class="reveal hidden" id="drill-hint-box"><div class="reveal-label">HINT</div>${esc(d.hint)}</div>
      <div class="reveal hidden" id="drill-sol-box"><div class="reveal-label">Reference solution // Read it, then retype it from memory</div><pre>${hl(strip(d.solution))}</pre></div>
      ${consoleHTML('drill-out')}
      <div id="drill-results"></div>`;

    const solBtn = $('#drill-sol');
    const refreshSol = () => { solBtn.disabled = !(ds.passed || ds.fails >= 2); };
    refreshSol();
    if (ds.passed) $('#drill-banner').innerHTML = unlockBannerFor(lv, i, false);
    bindBanner();

    const run = () => execute({ code: ed.value, mode: d.mode, stdin: isProgram ? $('#drill-stdin').value : '', check: false }, 'drill-out');
    const check = async () => {
      const tests = d.tests.map(([name, src]) => [0, name, strip(src)]);
      const res = await execute({ code: ed.value, mode: d.mode, tests, check: true }, 'drill-out');
      if (!res) return;
      renderResults($('#drill-results'), res);
      const all = res.tests.length > 0 && res.tests.every((t) => t.pass) && !res.error;
      ds.attempts++;
      logAnswer(lv, 'drill', all, d.title);
      S.bump('checks');
      if (all) S.bump('passes');
      if (all) {
        const first = !ds.passed;
        ds.passed = true;
        if (first) {
          S.log({ kind: 'drill', level: lv.id, label: `D${pad2(i + 1)} ${d.title}`, attempts: ds.attempts });
          const unlocked = drillsDone(lv);
          toast(unlocked ? `${lv.id} DRILLS COMPLETE // BUILD UNLOCKED` : `D${pad2(i + 1)} CLEARED // ${ds.attempts} ${ds.attempts === 1 ? 'TRY' : 'TRIES'}`);
          $('#drill-banner').innerHTML = unlockBannerFor(lv, i, unlocked);
          bindBanner();
        }
      } else {
        ds.fails++;
      }
      S.save();
      $('#drill-status').innerHTML = drillStatus(ds);
      refreshSol();
      renderChrome();
    };
    const ed = mountEditor($('#drill-editor'), ds.code != null ? ds.code : strip(d.starter), {
      onChange: (v) => { ds.code = v; S.saveSoon(); }, onRun: run, onCheck: check
    });
    $('#drill-check').onclick = check;
    $('#drill-run').onclick = run;
    if (isProgram) $('#drill-stdin').oninput = (e) => { s.stdin[stdinKey] = e.target.value; S.saveSoon(); };
    $('#drill-hint').onclick = () => $('#drill-hint-box').classList.toggle('hidden');
    solBtn.onclick = () => $('#drill-sol-box').classList.toggle('hidden');
    $('#drill-reset').onclick = () => {
      if (ed.value !== strip(d.starter) && !window.confirm('Replace your code with the starter code?')) return;
      ed.value = strip(d.starter);
    };
    $('#drill-prev').onclick = () => go('level', { level: ui.level, phase: 'drill', item: i - 1 });
    $('#drill-next').onclick = () => {
      if (!lastDrill) go('level', { level: ui.level, phase: 'drill', item: i + 1 });
      else if (phaseUnlocked(lv, 'build')) go('level', { level: ui.level, phase: 'build' });
      else toast('Locked // Pass every drill to unlock the build', true);
    };
  }

  function drillStatus(ds) {
    if (ds.passed) return `<span class="status-cleared">PASSED</span> · ${ds.attempts} ${ds.attempts === 1 ? 'TRY' : 'TRIES'}`;
    return ds.attempts ? `${ds.attempts} ${ds.attempts === 1 ? 'TRY' : 'TRIES'}` : 'NOT ATTEMPTED';
  }

  function unlockBannerFor(lv, i, justUnlockedBuild) {
    const nextK = lv.drills.findIndex((d) => !(st(lv).drills[d.id] || {}).passed);
    if (drillsDone(lv)) {
      return `<div class="unlock-banner"><span>${justUnlockedBuild ? 'All drills passed // Build unlocked' : 'Drill passed'}</span><button class="btn btn-ok btn-sm" data-goto="build">GO TO BUILD →</button></div>`;
    }
    return `<div class="unlock-banner"><span>DRILL PASSED // ${lv.drills.length - drillsPassed(lv)} LEFT</span><button class="btn btn-ok btn-sm" data-goto="drill" data-item="${nextK}">NEXT OPEN DRILL →</button></div>`;
  }

  function bindBanner() {
    $$('[data-goto]').forEach((b) => {
      b.onclick = () => {
        if (b.dataset.goto === 'level') go('level', { level: +b.dataset.level });
        else go('level', { level: ui.level, phase: b.dataset.goto, item: +(b.dataset.item || 0) });
      };
    });
  }

  /* ───────────── Bench: project ───────────── */
  function benchProject(lv) {
    const p = lv.project;
    const s = st(lv);
    const ps = s.project;
    const isProgram = p.mode === 'program';
    const stdinKey = 'project';
    const milestonesHTML = () => p.milestones.map((m, i) => {
      const best = (ps.best || [])[i];
      const last = (ps.last || [])[i];
      const state = last === true ? 'PASSING' : last === false ? (best ? 'REGRESSED' : 'FAILING') : best ? 'PASSED' : 'PENDING';
      return `<div class="milestone ${last === true || (last == null && best) ? 'done' : last === false ? 'fail' : ''}" id="ms-${i}">
        <span class="m-idx">M${pad2(i + 1)}</span>
        <div><div class="m-title">${esc(m.title)}</div><div class="m-desc">${esc(m.desc)}</div></div>
        <span class="m-state">${state}</span></div>`;
    }).join('');
    const nextLevel = ui.level + 1 < L().length ? ui.level + 1 : null;
    const clearedBanner = () => `<div class="unlock-banner"><span>${lv.id} CLEARED // PROJECT SHIPPED</span>${nextLevel != null ? `<button class="btn btn-ok btn-sm" data-goto="level" data-level="${nextLevel}">ENTER ${L()[nextLevel].id} →</button>` : '<span>TRACK COMPLETE</span>'}</div>`;

    const pat = projectPattern(lv);
    const pst = (ps.pattern = ps.pattern || { picked: null, spotted: false });
    const spotted = !pat || pst.spotted || ps.passed;
    const head = `
      <div class="bench-head"><span class="module-tag">P${lv.id.slice(1)} // PROJECT · ${p.milestones.length} MILESTONES</span>
        <span class="module-best tabular" id="proj-status">${projStatus(ps)}</span></div>
      <h2>${esc(p.title)}</h2>
      <div class="prose">${p.brief}</div>
      <div class="milestones" id="milestones">${milestonesHTML()}</div>
      ${pat ? patternHTML(lv, pat, pst, spotted) : ''}`;

    if (!spotted && !S.state.freeRoam) {
      $('#bench').innerHTML = head + `<div class="empty-state">Name the pattern above to open the editor</div>`;
      bindPattern(lv, pat, pst);
      return;
    }

    $('#bench').innerHTML = head + `
      <p class="loop-hint">${isProgram ? 'Program mode // Reads input(); Check runs every milestone with its own inputs' : 'Module mode // Check runs every milestone against your functions and classes'} · Build them in order</p>
      <div id="proj-banner">${ps.passed ? clearedBanner() : ''}</div>
      ${editorHTML('proj-editor', `${lv.id}_project.${track.ext || "py"}`)}
      ${isProgram ? `<div class="stdin-box"><div class="editor-head"><strong>STDIN FOR RUN</strong><span>ONE LINE PER input() CALL</span></div><textarea id="proj-stdin" spellcheck="false">${esc(s.stdin[stdinKey] != null ? s.stdin[stdinKey] : p.stdin || '')}</textarea></div>` : ''}
      <div class="action-row">
        <button class="btn btn-primary run-action" id="proj-check">CHECK MILESTONES [CTRL+ENTER]</button>
        <button class="btn btn-secondary run-action" id="proj-run">RUN [ALT+ENTER]</button>
        <button class="btn btn-ghost" id="proj-hint">HINT</button>
        <button class="btn btn-ghost" id="proj-reset">RESET CODE</button>
        <button class="btn btn-ghost" id="proj-sol" title="Unlocks after 3 failed checks">REFERENCE BUILD</button>
      </div>
      <div class="reveal hidden" id="proj-hint-box"><div class="reveal-label">HINT</div>${esc(p.hint)}</div>
      <div class="reveal hidden" id="proj-sol-box"><div class="reveal-label">Reference build // Compare designs, then finish your own</div><pre>${hl(strip(p.solution))}</pre></div>
      ${consoleHTML('proj-out')}
      <div id="proj-results"></div>`;
    bindBanner();
    if (pat && !spotted) bindPattern(lv, pat, pst);

    const solBtn = $('#proj-sol');
    const refreshSol = () => { solBtn.disabled = !(ps.passed || ps.fails >= 3); };
    refreshSol();

    const run = () => execute({ code: ed.value, mode: p.mode, stdin: isProgram ? $('#proj-stdin').value : '', check: false }, 'proj-out');
    const check = async () => {
      const tests = [];
      p.milestones.forEach((m, mi) => m.tests.forEach(([name, src]) => tests.push([mi, name, strip(src)])));
      const res = await execute({ code: ed.value, mode: p.mode, tests, check: true }, 'proj-out');
      if (!res) return;
      renderResults($('#proj-results'), res, p.milestones.map((m) => m.title));
      ps.attempts++;
      const last = p.milestones.map((_, mi) => {
        const g = res.tests.filter((t) => t.group === mi);
        return g.length > 0 && g.every((t) => t.pass);
      });
      ps.last = last;
      ps.best = last.map((ok, mi) => ok || !!(ps.best || [])[mi]);
      const all = last.every(Boolean) && !res.error;
      logAnswer(lv, 'build', all, p.title, `${last.filter(Boolean).length}/${last.length} milestones`);
      S.bump('checks');
      if (all) S.bump('passes');
      if (all && !ps.passed) {
        ps.passed = true;
        s.cleared = true;
        S.log({ kind: 'project', level: lv.id, label: p.title, attempts: ps.attempts });
        S.log({ kind: 'level', level: lv.id, label: `${lv.id} ${lv.code} CLEARED` });
        toast(nextLevel != null ? `${lv.id} CLEARED // ${L()[nextLevel].id} UNLOCKED` : 'TRACK COMPLETE // ALL LEVELS CLEARED');
        $('#proj-banner').innerHTML = clearedBanner();
        bindBanner();
      } else if (!all) {
        ps.fails++;
        const newly = last.filter(Boolean).length;
        toast(`${newly}/${p.milestones.length} MILESTONES PASSING`, newly === 0);
      }
      S.save();
      $('#milestones').innerHTML = milestonesHTML();
      $('#proj-status').innerHTML = projStatus(ps);
      refreshSol();
      renderChrome();
    };
    const ed = mountEditor($('#proj-editor'), ps.code != null ? ps.code : strip(p.starter), {
      onChange: (v) => { ps.code = v; S.saveSoon(); }, onRun: run, onCheck: check
    });
    $('#proj-check').onclick = check;
    $('#proj-run').onclick = run;
    if (isProgram) $('#proj-stdin').oninput = (e) => { s.stdin[stdinKey] = e.target.value; S.saveSoon(); };
    $('#proj-hint').onclick = () => $('#proj-hint-box').classList.toggle('hidden');
    solBtn.onclick = () => $('#proj-sol-box').classList.toggle('hidden');
    $('#proj-reset').onclick = () => {
      if (!window.confirm('Replace your whole project with the starter code?')) return;
      ed.value = strip(p.starter);
    };
  }

  /* ───────────── Project pattern: spot it before building ───────────── */
  function projectPattern(lv) {
    const P = window.CP_PATTERNS;
    if (!P) return null;
    const spec = lv.project.pattern || P.projects[lv.id];
    if (!spec || !P.library[spec.id]) return null;
    const ids = [spec.id].concat(spec.decoys || []).filter((id) => P.library[id]);
    const k = L().indexOf(lv) % ids.length; // rotate so the answer isn't always first
    return { spec, lib: P.library, opts: ids.slice(k).concat(ids.slice(0, k)) };
  }

  function patternUsers(pat, lv) {
    return L().filter((o) => o !== lv).filter((o) => {
      const s = o.project.pattern || (window.CP_PATTERNS.projects || {})[o.id];
      return s && (s.id === pat.spec.id || (s.also || []).includes(pat.spec.id));
    });
  }

  function patternHTML(lv, pat, pst, spotted) {
    const lib = pat.lib;
    const me = lib[pat.spec.id];
    if (spotted) {
      const also = (pat.spec.also || []).filter((id) => lib[id]).map((id) => lib[id].name);
      const users = patternUsers(pat, lv).map((o) => `${o.id} ${esc(o.project.title)}`);
      return `<div class="pattern-card">
        <div class="reveal-label">PATTERN // ${esc(me.name)}</div>
        <div>${esc(me.gist)}</div>
        <div class="pattern-meta"><span>RECOGNISE IT</span>${esc(me.cue)}</div>
        ${also.length ? `<div class="pattern-meta"><span>ALSO USES</span>${esc(also.join(' · '))}</div>` : ''}
        ${users.length ? `<div class="pattern-meta"><span>SAME PATTERN IN</span>${users.join(' · ')}</div>` : ''}
      </div>`;
    }
    const picked = pst.picked;
    const wrong = picked && picked !== pat.spec.id ? lib[picked] : null;
    return `<div class="quiz-q pattern-q">
      <div class="q-text"><span class="q-num">SPOT</span><span>Before you build: which pattern does this brief mostly need?</span></div>
      <div class="q-opts">${pat.opts.map((id) =>
        `<button class="opt ${picked === id ? 'picked wrong' : ''}" data-pat="${id}">${esc(lib[id].name)}</button>`).join('')}</div>
      ${wrong ? `<div class="q-why bad">✕ ${esc(wrong.name)} fits when: ${esc(wrong.cue)} Re-read the brief and try another.</div>` : ''}
    </div>`;
  }

  function bindPattern(lv, pat, pst) {
    $$('[data-pat]').forEach((b) => {
      b.onclick = () => {
        pst.picked = b.dataset.pat;
        logAnswer(lv, 'pattern', pst.picked === pat.spec.id, lv.project.title, pat.lib[pst.picked].name);
        if (pst.picked === pat.spec.id) {
          pst.spotted = true;
          S.log({ kind: 'pattern', level: lv.id, label: pat.lib[pat.spec.id].name });
          toast(`PATTERN SPOTTED // ${pat.lib[pat.spec.id].name}`);
        }
        S.save();
        benchProject(lv);
      };
    });
  }

  function projStatus(ps) {
    if (ps.passed) return `<span class="status-cleared">SHIPPED</span> · ${ps.attempts} CHECKS`;
    return ps.attempts ? `${ps.attempts} CHECKS` : 'NOT STARTED';
  }

  /* ───────────── Boot ───────────── */
  function applyTrack(id) {
    track = window.CP_TRACKS[id] || Object.values(window.CP_TRACKS)[0];
    S.state.track = track.id;
  }

  function bindGlobal() {
    $('#brand-home').onclick = () => go('dashboard');
    $('#brand-home').onkeydown = (e) => { if (e.key === 'Enter') go('dashboard'); };
    $('#topbar-nav').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.go) go('dashboard');
      else go('level', { level: +b.dataset.level });
    };
    $('#track-switch').onclick = (e) => {
      const b = e.target.closest('[data-track]');
      if (!b || b.dataset.track === track.id) return;
      applyTrack(b.dataset.track);
      S.save();
      bindRuntimeStatus();
      go('dashboard');
    };
    $('#toggle-roam').onclick = () => {
      S.state.freeRoam = !S.state.freeRoam;
      S.save();
      toast(S.state.freeRoam ? 'Free roam on // Every level and phase open' : 'Free roam off // Gates restored');
      render();
    };
    $('#runtime-status').onclick = () => runner().ensure().catch(() => {});
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && ui.view === 'level' && !e.target.closest('textarea')) go('dashboard');
    });
  }

  function boot() {
    applyTrack(S.state.track);
    bindGlobal();
    bindRuntimeStatus();
    const saved = S.state.ui || {};
    if (saved.view === 'level' && L()[saved.level] && levelUnlocked(saved.level)) {
      go('level', { level: saved.level, phase: saved.phase, item: saved.item });
    } else {
      render();
    }
  }

  boot();
})();
