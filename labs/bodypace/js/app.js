/* BODYPACE // APP  (calisthenics)
 * 00 OVERVIEW: performance index, performance matrix (per body part: benchmark score vs minutes logged in 28 days),
 *    this week's volume, readiness, body.
 * 01 WORKOUT: pick a focus (PUSH, PULL, LEGS, CORE, SKILL) or FULL BODY; the body part trained longest ago is suggested.
 *    A focus day = that track's ladder exercise (adaptive) + accessories for the same part (store.js ACCESSORIES).
 *    FULL BODY = one ladder exercise per track. Logged sets move the target up, level you up, or step you back.
 * 02 BENCHMARKS: retest the 8 tests; the matrix shows your current tier (filled) and best tier (outlined).
 *    A benchmark can promote you on the ladder (placement), never demote you.
 * 03 TRAINING LOG: free-form sessions (exercises × sets × reps); weekly volume and target streak.
 * 04 BODY & RECOVERY: daily check-in (sleep, soreness, energy → readiness) and body metrics.
 *    Low readiness turns the next workout into a deload that can't count as a miss.
 */
(function () {
  'use strict';
  const S = window.BodyStore;
  if (!S || !S.TRACKS) {   // store.js missing or an old cached copy
    document.getElementById('main').innerHTML = '<section class="panel" style="margin:24px"><h3>BODYPACE COULD NOT LOAD</h3><p>The browser loaded an old copy of part of the lab. Press <strong>Ctrl+F5</strong> to reload. Your saved data is safe.</p></section>';
    return;
  }
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const st = () => S.state;
  const VIEWS = [
    { id: 'overview', label: '00 OVERVIEW' },
    { id: 'workout', label: '01 WORKOUT' },
    { id: 'bench', label: '02 BENCHMARKS' },
    { id: 'train', label: '03 TRAINING LOG' },
    { id: 'body', label: '04 BODY & RECOVERY' }
  ];

  /* ───────────── Dates ───────────── */
  const iso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayISO = () => iso(new Date());
  const parse = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  function weekStart(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  const fmtDate = (s) => (s ? parse(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }).toUpperCase() : '—');
  const daysAgo = (s) => Math.round((parse(todayISO()) - parse(s)) / 86400000);

  /* ───────────── Model ───────────── */
  const byDate = (a, b) => (a.date === b.date ? (a.t || 0) - (b.t || 0) : a.date < b.date ? -1 : 1);
  const resultsFor = (id) => st().tests.filter((r) => r.test === id).sort(byDate);
  const latest = (id) => { const r = resultsFor(id); return r[r.length - 1] || null; };
  const best = (id) => resultsFor(id).reduce((b, r) => (!b || r.value > b.value ? r : b), null);
  function perfIndex() {
    const sc = S.TESTS.map((t) => latest(t.id)).filter(Boolean).map((r) => S.score(r.test, r.value));
    return { tested: sc.length, index: sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : null };
  }
  /* Minutes of a session: what you logged, or, when the box was left empty, an estimate of
     MIN_PER_SET per logged set (a set plus the rest after it). */
  const MIN_PER_SET = 2.5;
  const setsOf = (s) => s.items.reduce((a, i) => a + (Number(i.sets) || 0), 0);
  const minutesOf = (s) => (Number(s.minutes) > 0 ? Number(s.minutes) : Math.round(setsOf(s) * MIN_PER_SET));
  const minutesEstimated = (s) => !(Number(s.minutes) > 0) && setsOf(s) > 0;
  const sessionsIn = (from, to) => st().sessions.filter((s) => { const d = parse(s.date); return d >= from && d < to; });
  function weekStats(offset = 0) {
    const from = weekStart(new Date()); from.setDate(from.getDate() - 7 * offset);
    const to = new Date(from); to.setDate(to.getDate() + 7);
    const ss = sessionsIn(from, to);
    const sets = ss.reduce((a, s) => a + s.items.reduce((b, i) => b + (Number(i.sets) || 0), 0), 0);
    const reps = ss.reduce((a, s) => a + s.items.reduce((b, i) => b + (Number(i.sets) || 0) * (Number(i.reps) || 0), 0), 0);
    const minutes = ss.reduce((a, s) => a + minutesOf(s), 0);
    return { from, sessions: ss.length, sets, reps, minutes };
  }
  function targetStreak() {
    const goal = Number(st().settings.weeklyTarget) || 3;
    let n = weekStats(0).sessions >= goal ? 1 : 0;
    for (let w = 1; w < 104; w++) { if (weekStats(w).sessions >= goal) n++; else break; }
    return n;
  }
  const recFor = (date) => st().recovery.find((r) => r.date === date) || null;
  const lastBody = () => st().body.slice().sort(byDate).pop() || null;
  function bodyAround(daysBack) {
    const target = new Date(); target.setDate(target.getDate() - daysBack);
    const older = st().body.filter((b) => parse(b.date) <= target).sort(byDate);
    return older[older.length - 1] || null;
  }


  /* ───────────── Focus days & training time ───────────── */
  const PARTS = S.FOCUSES.filter((f) => f.track);                 // push, pull, legs, core, skill
  const partByName = (s) => PARTS.find((f) => f.name === String(s || '').toUpperCase());
  /* Which body parts a session trained: its focus, else its type (PUSH, LEGS…), else the tracks in its items,
     else FULL BODY / PROGRAM with no items = all of them. CONDITIONING alone trains none. */
  function partsOf(s) {
    if (s.focus && s.focus !== 'full') return [s.focus];
    const byType = partByName(s.type);
    if (byType) return [byType.id];
    const tracks = Array.from(new Set(s.items.map((i) => i.track).filter((t) => PARTS.some((f) => f.id === t))));
    if (tracks.length) return tracks;
    return s.focus === 'full' || /FULL BODY|PROGRAM/i.test(s.type || '') ? PARTS.map((f) => f.id) : [];
  }
  function lastTrained(partId) {
    const ds = st().sessions.filter((s) => partsOf(s).includes(partId)).map((s) => s.date).sort();
    return ds.length ? ds[ds.length - 1] : null;
  }
  // Suggested focus: the body part trained longest ago (never trained counts as longest).
  function suggestedFocus() {
    return PARTS.slice().sort((a, b) => (lastTrained(a.id) || '') < (lastTrained(b.id) || '') ? -1 : (lastTrained(a.id) || '') > (lastTrained(b.id) || '') ? 1 : 0)[0].id;
  }
  /* Minutes per body part over the last `days` days (logged, or estimated from sets when left empty).
     A session's minutes are split evenly across the parts it trained. */
  const MINUTES_FULL = 120; // minutes per body part per 28 days that fill the matrix axis (~30 min a week)
  function minutesByPart(days = 28) {
    const from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - (days - 1));
    const out = Object.fromEntries(PARTS.map((f) => [f.id, 0]));
    let other = 0;
    st().sessions.filter((s) => parse(s.date) >= from && minutesOf(s) > 0).forEach((s) => {
      const ps = partsOf(s), m = minutesOf(s);
      if (!ps.length) { other += m; return; }
      ps.forEach((p) => { out[p] += m / ps.length; });
    });
    Object.keys(out).forEach((k) => { out[k] = Math.round(out[k]); });
    return { parts: out, other: Math.round(other) };
  }

  /* ───────────── Adaptive program ───────────── */
  const DELOAD_BELOW = 45;
  const stepOf = (lv) => (lv[1] === 'SEC' ? 5 : 1);
  const placement = (tr) => { const l = latest(tr.test); return l ? tr.place[S.tierOf(tr.test, l.value)] : tr.place[0]; };
  function track(tr) {
    const T = st().program.tracks;
    let t = T[tr.id];
    if (!t || !tr.levels[t.level]) {
      const level = Math.min(placement(tr), tr.levels.length - 1);
      t = T[tr.id] = { level, target: tr.levels[level][2], fails: 0, history: [{ t: Date.now(), event: latest(tr.test) ? 'placed' : 'start', level, target: tr.levels[level][2] }] };
    }
    const cur = tr.levels[t.level];
    if (!(t.target >= cur[2] && t.target <= cur[3])) t.target = cur[2];   // the ladder changed under a saved level
    return t;
  }
  function prescription(tr) {
    const t = track(tr);
    const lv = tr.levels[t.level];
    const rd = S.readiness(recFor(todayISO()));
    const deload = rd != null && rd < DELOAD_BELOW;
    return { t, lv, deload, sets: deload ? 2 : 3, target: deload ? Math.max(lv[2], t.target - 2 * stepOf(lv)) : t.target };
  }
  const levelProgress = (tr) => { const t = track(tr), lv = tr.levels[t.level]; return Math.max(0, Math.min(1, (t.target - lv[2]) / ((lv[3] - lv[2]) || 1))); };
  function programLevel() {
    const v = S.TRACKS.map((tr) => track(tr).level + 1 + levelProgress(tr));
    return v.reduce((a, b) => a + b, 0) / v.length;
  }
  function setLevel(tr, level, event) {
    const t = track(tr);
    t.level = Math.max(0, Math.min(level, tr.levels.length - 1));
    t.target = tr.levels[t.level][2];
    t.fails = 0;
    t.history.push({ t: Date.now(), event, level: t.level, target: t.target });
  }
  /* The rules. results = reps/seconds per set actually done. Returns the event name. */
  function adapt(tr, results) {
    const p = prescription(tr), t = p.t, lv = p.lv, step = stepOf(lv);
    const hit = results.length >= p.sets && results.every((r) => r >= p.target);
    let event;
    if (p.deload) event = hit ? 'deload-done' : 'deload-short';           // a deload never counts against you
    else if (results.length >= p.sets && Math.min(...results) >= lv[3] && t.level < tr.levels.length - 1) {
      setLevel(tr, t.level + 1, 'levelup'); return 'levelup';            // already past the top of the range: skip ahead
    } else if (hit) {
      t.fails = 0;
      t.target += step;
      if (t.target > lv[3]) {
        if (t.level < tr.levels.length - 1) { setLevel(tr, t.level + 1, 'levelup'); return 'levelup'; }
        t.target = lv[3]; event = 'max';
      } else event = 'up';
    } else {
      t.fails += 1;
      if (t.fails >= 2) {
        t.fails = 0;
        if (t.target - step >= lv[2]) { t.target -= step; event = 'down'; }
        else if (t.level > 0) {
          const lower = tr.levels[t.level - 1];
          setLevel(tr, t.level - 1, 'leveldown');
          t.target = Math.round((lower[2] + lower[3]) / 2 / stepOf(lower)) * stepOf(lower);
          return 'leveldown';
        } else event = 'hold';
      } else event = 'miss';
    }
    t.history.push({ t: Date.now(), event, level: t.level, target: t.target });
    if (t.history.length > 200) t.history.splice(0, t.history.length - 200);
    return event;
  }
  const EVENT = {
    up: ['TARGET +', 'ok'], levelup: ['LEVEL UP', 'ok'], max: ['TOP OF LADDER', 'ok'], miss: ['MISSED · ONE MORE TRY', 'warn'],
    down: ['TARGET −', 'bad'], leveldown: ['LEVEL DOWN', 'bad'], hold: ['HOLD', 'warn'], 'deload-done': ['DELOAD DONE', 'ok'],
    'deload-short': ['DELOAD · NO PENALTY', 'warn'], placed: ['PLACED BY BENCHMARK', 'ok'], start: ['START', ''], promoted: ['PROMOTED BY BENCHMARK', 'ok'],
    manual: ['SET BY HAND', ''], skipped: ['SKIPPED', '']
  };
  let lastOutcome = null; // { [trackId]: event } from the workout just saved (shown once)

  function save(kind, label) {
    if (kind) S.log(kind, label);
    if (!S.save()) toast('SAVE FAILED // BROWSER STORAGE IS FULL OR BLOCKED', true);
  }

  /* ───────────── Chrome ───────────── */
  let toastTimer = null;
  function toast(msg, isErr) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.toggle('err', !!isErr);
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }
  function go(view) { st().ui.view = view; S.save(); render(); window.scrollTo(0, 0); }
  // If anything fails while drawing, show what failed instead of a blank page. Saved data is never touched here.
  function render() {
    try { renderView(); if (window.BodyClock) window.BodyClock.paint(true); } catch (err) { showCrash(err); }
  }
  function showCrash(err) {
    console.error(err);
    $('#main').innerHTML = `<section class="panel crash">
      <div class="panel-head"><div><h3>BODYPACE HIT AN ERROR</h3><p class="panel-sub tabular">YOUR SAVED DATA IS SAFE · NOTHING WAS DELETED</p></div></div>
      <p>Usually this means the browser mixed old and new copies of the lab's files after an update. Press <strong>Ctrl+F5</strong> to reload them. If it keeps happening, copy the line below and send it over.</p>
      <pre class="crash-msg">${esc(err && (err.stack || err.message) || err)}</pre>
      <div class="form-actions"><button class="btn btn-primary btn-sm" data-act="hard-reload">RELOAD</button><button class="btn btn-ghost btn-sm" data-act="export">EXPORT DATA</button></div>
    </section>`;
  }
  function renderView() {
    const view = VIEWS.some((v) => v.id === st().ui.view) ? st().ui.view : 'overview';
    $('#topbar-nav').innerHTML = VIEWS.map((v) => `<button class="nav-pill ${v.id === view ? 'active' : ''}" data-go="${v.id}">${v.label}</button>`).join('');
    $('#main').innerHTML = view === 'workout' ? viewWorkout() : view === 'bench' ? viewBench() : view === 'train' ? viewTrain() : view === 'body' ? viewBody() : viewOverview();
  }

  /* ───────────── Pieces ───────────── */
  function spark(values, { min, max, cls = '' } = {}) {
    const v = values.filter((x) => x != null && !isNaN(x));
    if (v.length < 2) return '<div class="spark-empty tabular">NEED 2+ ENTRIES FOR A TREND</div>';
    const lo = min != null ? min : Math.min(...v), hi = max != null ? max : Math.max(...v);
    const span = hi - lo || 1, w = 240, h = 48;
    const pts = v.map((x, i) => `${(i / (v.length - 1)) * w},${h - 4 - ((x - lo) / span) * (h - 8)}`).join(' ');
    return `<svg class="spark ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" /></svg>`;
  }

  function matrix(compact) {
    return `<div class="matrix ${compact ? 'compact' : ''}">
      <div class="mx-row mx-head"><span>TEST</span>${S.TIERS.map((t, i) => `<span>T${i + 1} ${compact ? '' : t}</span>`).join('')}<span>NOW</span></div>
      ${S.TESTS.map((t) => {
        const l = latest(t.id), b = best(t.id);
        const lt = l ? S.tierOf(t.id, l.value) : 0, bt = b ? S.tierOf(t.id, b.value) : 0;
        const sc = l ? S.score(t.id, l.value) : null;
        return `<div class="mx-row" title="${esc(t.how)}">
          <span class="mx-name"><em>${t.group}</em>${t.name}</span>
          ${t.tiers.map((need, i) => `<span class="mx-cell ${i < lt ? 'on' : i < bt ? 'best' : ''} ${i === lt && l ? 'next' : ''}">${need}${t.unit === 'SEC' ? 's' : ''}</span>`).join('')}
          <span class="mx-now tabular">${l ? `<strong>${l.value}${t.unit === 'SEC' ? 's' : ''}</strong><small>${sc}</small>` : '<small>UNTESTED</small>'}</span>
        </div>`;
      }).join('')}
      <div class="mx-legend tabular"><span class="lg on"></span>CURRENT TIER <span class="lg best"></span>BEST EVER <span class="lg next"></span>NEXT TARGET · SCORE: 20 PER TIER, 0–100</div>
    </div>`;
  }

  /* ───────────── 00 OVERVIEW ───────────── */
  function viewOverview() {
    const p = perfIndex();
    const w = weekStats(0);
    const goal = Number(st().settings.weeklyTarget) || 3;
    const rec = recFor(todayISO());
    const rd = S.readiness(rec);
    const lb = lastBody(), lb30 = bodyAround(30);
    const dW = lb && lb30 && lb.weight && lb30.weight && lb30 !== lb ? (lb.weight - lb30.weight).toFixed(1) : null;
    const weakest = S.TESTS.map((t) => [t, latest(t.id)]).filter(([, l]) => l).sort((a, b) => S.score(a[0].id, a[1].value) - S.score(b[0].id, b[1].value))[0];
    const stale = S.TESTS.filter((t) => { const l = latest(t.id); return !l || daysAgo(l.date) > 28; });
    const log = st().log.slice(0, 25);
    const kindTag = { test: 'TEST', session: 'SESSION', body: 'BODY', recovery: 'CHECK-IN' };

    return `
      <div class="hero-card">
        <div class="hero-copy">
          <div class="eyebrow">00 // PHYSICAL LAB · CALISTHENICS</div>
          <h1>BODYPACE</h1>
          <p class="hero-desc tabular">TEST → TRAIN → RECOVER → RETEST EVERY 4 WEEKS.<br>
            THIS WEEK: ${w.sessions}/${goal} SESSIONS · ${w.sets} SETS · READINESS ${rd == null ? '—' : rd}</p>
          <div class="hero-cta-row">
            <button class="btn btn-primary btn-lg" data-go="workout">START TODAY'S WORKOUT</button>
            <button class="btn btn-secondary btn-lg" data-go="body">${rec ? 'CHECKED IN TODAY' : 'DAILY CHECK-IN'}</button>
          </div>
        </div>
        <div class="hero-index-card">
          <div class="index-header"><span>PERFORMANCE INDEX</span><span class="badge badge-subtle tabular">TESTED ${p.tested}/${S.TESTS.length}</span></div>
          <div class="index-score-row">
            <div class="index-score tabular">${p.index == null ? '—' : p.index}<span class="index-of">/100</span></div>
            <div class="index-delta tabular">${weakest ? `WEAKEST: ${weakest[0].name}<br>` : ''}${stale.length ? `${stale.length} TEST${stale.length === 1 ? '' : 'S'} DUE (UNTESTED OR 4+ WEEKS)` : 'ALL TESTS CURRENT'}</div>
          </div>
          <div class="domain-bars">${['PUSH', 'PULL', 'LEGS', 'CORE', 'SKILL'].map((g) => {
            const ts = S.TESTS.filter((t) => t.group === g).map((t) => latest(t.id)).filter(Boolean);
            const v = ts.length ? Math.round(ts.reduce((a, r) => a + S.score(r.test, r.value), 0) / ts.length) : 0;
            return `<div class="domain-bar-item"><div class="domain-bar-label"><span>${g}</span><span class="tabular">${ts.length ? v : '—'}</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${v}%"></div></div></div>`;
          }).join('')}</div>
        </div>
      </div>

      <section class="panel mx-panel">
        <div class="panel-head"><div><h3>PROGRAM LEVEL // ${programLevel().toFixed(1)}</h3><p class="panel-sub tabular">ONE LADDER PER TRACK · YOUR WORKOUTS MOVE YOU UP AND DOWN</p></div>
          <button class="btn btn-ghost btn-sm" data-go="workout">WORKOUT →</button></div>
        ${ladderStrip()}
      </section>

      <div class="telemetry-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>01 // PERFORMANCE MATRIX</h3><p class="panel-sub tabular">5-AXIS BODY-PART PROFILE · BENCHMARK VS MINUTES LOGGED (28 DAYS, ${MINUTES_FULL} = FULL)</p></div>
            <div class="trend-legend tabular"><span class="legend-item"><i class="dot-cyan"></i>BENCHMARK</span><span class="legend-item"><i class="dot-emerald"></i>MINUTES</span></div></div>
          <div class="chart-container">${C.polar(polarAxes(), { stats: polarStats() })}</div>
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>02 // TREND TRAJECTORY</h3><p class="panel-sub tabular">LAST 18 WORKOUTS · COMPLETION VS EFFORT</p></div>
            <div class="trend-legend tabular"><span class="legend-item"><i class="dot-cyan"></i>DONE %</span><span class="legend-item"><i class="dot-emerald"></i>RPE ×10</span></div></div>
          <div class="chart-container">${workoutTrend()}</div>
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>03 // SESSION LOG</h3><p class="panel-sub tabular">LOCALSTORAGE · SCHEMA V1</p></div>
            <div class="panel-actions">
              <input type="file" id="import-file" accept=".json,application/json" hidden />
              <button class="btn btn-ghost btn-sm" data-act="import">IMPORT</button>
              <button class="btn btn-ghost btn-sm" data-act="export">EXPORT</button>
              <button class="btn btn-ghost btn-sm text-danger" data-act="reset">RESET</button>
            </div></div>
          ${log.length ? `<div class="history-list log-scroll">${log.map((e) => { const d = new Date(e.t); return `<div class="history-row"><div class="history-main">
            <span class="history-title"><span class="kind-tag">${kindTag[e.kind] || esc(e.kind).toUpperCase()}</span>${esc(e.label)}</span>
            <span class="history-meta">${d.toLocaleDateString()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}</span></div></div>`; }).join('')}</div>`
            : '<div class="empty-state">NO SESSIONS RECORDED</div>'}
        </section>
      </div>

      <div class="telemetry-grid telemetry-grid-pair">
        <section class="panel">
          <div class="panel-head"><div><h3>04 // INDEX TRAJECTORY</h3><p class="panel-sub tabular">PERFORMANCE INDEX AFTER EACH BENCHMARK · LAST 40 · FITTED TREND</p></div>
            <div class="trend-legend tabular"><span class="legend-item"><i class="dot-cyan"></i>INDEX</span><span class="legend-item"><i class="dot-trend"></i>TREND</span></div></div>
          <div class="chart-container">${C.indexTrend(indexSeries(), S.TESTS.length)}</div>
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>05 // WEAKEST LINK</h3><p class="panel-sub tabular">LOWEST TEST · LIMITER · NEXT STEP</p></div></div>
          ${weakestLink()}
        </section>
      </div>

      <div class="telemetry-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>06 // VOLUME</h3><p class="panel-sub tabular">THIS WEEK · TARGET ${goal} SESSIONS</p></div></div>
          <div class="meta-list tabular">
            <div class="meta-row"><span>SESSIONS</span><strong class="${w.sessions >= goal ? 'status-ok' : ''}">${w.sessions}/${goal}</strong></div>
            <div class="meta-row"><span>SETS</span><strong>${w.sets}</strong></div>
            <div class="meta-row"><span>REPS / SECONDS</span><strong>${w.reps}</strong></div>
            <div class="meta-row"><span>MINUTES</span><strong>${w.minutes}</strong></div>
            <div class="meta-row"><span>TARGET STREAK</span><strong>${targetStreak()} WK</strong></div>
          </div>
          ${weekBars()}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>07 // RECOVERY</h3><p class="panel-sub tabular">READINESS = SLEEP 40 + SORENESS 30 + ENERGY 30</p></div></div>
          <div class="big-num tabular ${rd == null ? '' : rd >= 70 ? 'status-ok' : rd < 45 ? 'due-over' : 'due-soon'}">${rd == null ? '—' : rd}<span class="index-of">/100 TODAY</span></div>
          <p class="panel-sub tabular">${rd == null ? 'NO CHECK-IN TODAY' : rd >= 70 ? 'GOOD DAY FOR A HARD SESSION OR A RETEST' : rd < 45 ? 'GO EASY: SKILL WORK, MOBILITY OR REST' : 'NORMAL TRAINING'}</p>
          ${spark(last14((d) => S.readiness(recFor(d))), { min: 0, max: 100 })}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>08 // BODY</h3><p class="panel-sub tabular">LATEST ENTRY</p></div></div>
          <div class="meta-list tabular">
            <div class="meta-row"><span>WEIGHT</span><strong>${lb && lb.weight ? lb.weight + ' KG' : '—'}${dW != null ? ` <span class="dim">(${dW > 0 ? '+' : ''}${dW} / 30D)</span>` : ''}</strong></div>
            <div class="meta-row"><span>WAIST</span><strong>${lb && lb.waist ? lb.waist + ' CM' : '—'}</strong></div>
            <div class="meta-row"><span>BODY FAT</span><strong>${lb && lb.fat ? lb.fat + '%' : '—'}</strong></div>
            <div class="meta-row"><span>DATE</span><strong>${lb ? fmtDate(lb.date) : '—'}</strong></div>
          </div>
        </section>
      </div>`;
  }

  /* ───────────── Telemetry (NEUROPACE-style) ───────────── */
  const C = window.BodyCharts;
  const unitOf = (t) => (t.unit === 'SEC' ? 's' : '');

  /* One axis per body part. value = benchmark score (mean of that part's latest tests);
     best = logged minutes over the last 28 days, scaled so MINUTES_FULL fills the axis. */
  function polarAxes() {
    const mins = minutesByPart(28).parts;
    return PARTS.map((f) => {
      const ls = S.TESTS.filter((t) => t.group === f.name).map((t) => latest(t.id)).filter(Boolean);
      const v = ls.length ? Math.round(ls.reduce((a, r) => a + S.score(r.test, r.value), 0) / ls.length) : null;
      const m = mins[f.id];
      return { code: f.name, value: v, best: Math.min(100, Math.round((m / MINUTES_FULL) * 100)),
        tip: `${f.name}: ${v == null ? 'UNTESTED' : v + '/100 BENCHMARK'} · ${m} MIN IN 28 DAYS · LAST TRAINED ${lastTrained(f.id) ? fmtDate(lastTrained(f.id)) : 'NEVER'}` };
    });
  }
  function polarStats() {
    const { parts, other } = minutesByPart(28);
    const total = Object.values(parts).reduce((a, b) => a + b, 0) + other;
    const least = PARTS.slice().sort((a, b) => parts[a.id] - parts[b.id])[0];
    const cal = polarAxes().filter((a) => a.value != null).sort((a, b) => b.value - a.value);
    return [
      ['PEAK AXIS', cal.length ? `${cal[0].code} · ${cal[0].value}` : '—'],
      ['LOWEST AXIS', cal.length > 1 ? `${cal[cal.length - 1].code} · ${cal[cal.length - 1].value}` : '—'],
      ['MINUTES · 28D', `${total}${other ? ` (${other} OTHER)` : ''}`],
      ['LEAST TRAINED', total ? `${least.name} · ${parts[least.id]} MIN` : '—']
    ];
  }

  // Completion % of one program workout: each set counts up to its target.
  function completion(sess) {
    const it = sess.items.filter((i) => i.target && Array.isArray(i.results));
    if (!it.length) return null;
    const per = it.map((i) => i.results.reduce((a, r) => a + Math.min(1, r / i.target), 0) / Math.max(i.rx || 3, i.results.length));
    return Math.round((per.reduce((a, b) => a + b, 0) / per.length) * 100);
  }
  function workoutTrend() {
    const pts = st().sessions.slice().sort(byDate).map((x) => ({ x, c: completion(x) })).filter((p) => p.c != null)
      .map(({ x, c }) => ({ a: c, b: x.rpe ? x.rpe * 10 : null, tip: `${fmtDate(x.date)} · ${c}% DONE${x.rpe ? ' · RPE ' + x.rpe : ''}` }));
    const last = pts[pts.length - 1];
    return C.trend(pts, { empty: 'SAVE 2+ WORKOUTS TO PLOT TRAJECTORY', aLabel: 'Completion', bLabel: 'Effort', now: last ? `NOW // ${last.a}% DONE${last.b != null ? ' · RPE ' + last.b / 10 : ''}` : '' });
  }

  function indexSeries() {
    const all = st().tests.slice().sort(byDate);
    const cur = {}, out = [];
    all.forEach((r) => {
      cur[r.test] = r.value;
      const sc = Object.entries(cur).filter(([k]) => S.TESTS.some((t) => t.id === k)).map(([k, v]) => S.score(k, v));
      out.push({ index: Math.round(sc.reduce((a, b) => a + b, 0) / sc.length), count: sc.length, ts: r.t, tip: fmtDate(r.date) });
    });
    return out;
  }

  function weakestLink() {
    const tested = S.TESTS.filter((t) => latest(t.id));
    const untested = S.TESTS.filter((t) => !latest(t.id));
    if (tested.length < 2) {
      return `<div class="weak-wrap">
        <div class="weak-limiter tabular">NEED 2+ TESTED BENCHMARKS TO RANK · ${tested.length}/${S.TESTS.length} DONE</div>
        <div class="weak-actions"><button class="btn btn-secondary btn-sm" data-go="bench">TEST ${esc((untested[0] || S.TESTS[0]).name)}</button></div>
      </div>`;
    }
    const sc = (t) => S.score(t.id, latest(t.id).value);
    const ranked = tested.slice().sort((a, b) => sc(a) - sc(b));
    const t = ranked[0], l = latest(t.id), v = sc(t);
    const index = perfIndex().index;
    const tier = S.tierOf(t.id, l.value);
    const next = t.tiers[tier];
    const age = daysAgo(l.date);
    const tr = S.TRACKS.find((x) => x.group === t.group || x.name === t.group);
    const ladder = tr ? `${tr.name} TRACK · L${track(tr).level + 1} ${tr.levels[track(tr).level][0]}` : '';
    let limiter;
    if (age > 28) limiter = { tag: 'STALE', text: `Last tested ${age} days ago. Retest it before reading too much into the score.` };
    else if (next == null) limiter = { tag: 'MAXED', text: 'Top tier already. Hold it; work the next weakest.' };
    else limiter = { tag: `${next - l.value}${unitOf(t) ? ' SEC' : ' REPS'} TO ${S.TIERS[tier]}`, text: `${l.value}${unitOf(t)} now, ${next}${unitOf(t)} reaches the next tier.${ladder ? ' Trained by the ' + ladder + '.' : ''}` };
    const runners = ranked.slice(1, 3).map((x) => `<div class="weak-row">
        <div class="domain-bar-label"><span>${x.name}</span><span class="tabular">${sc(x)}</span></div>
        <div class="bar-track"><div class="bar-fill weak-fill-dim" style="width:${sc(x)}%"></div></div></div>`).join('');
    const gap = v - index;
    return `<div class="weak-wrap">
      <div class="weak-head">
        <div><div class="weak-code">${t.group} // ${t.name}</div>
          <div class="weak-sub tabular">${gap > 0 ? '+' : ''}${gap} VS INDEX · ${resultsFor(t.id).length} RESULT${resultsFor(t.id).length === 1 ? '' : 'S'} · LAST ${l.value}${unitOf(t)}</div></div>
        <div class="weak-score tabular">${v}</div>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${v}%"></div></div>
      <div class="weak-limiter tabular"><strong>${limiter.tag}</strong> · ${esc(limiter.text)}</div>
      ${runners ? `<div class="weak-next"><div class="weak-next-label tabular">NEXT WEAKEST</div>${runners}</div>` : ''}
      ${untested.length ? `<div class="weak-note tabular">UNTESTED: ${untested.map((x) => x.name).join(' · ')}</div>` : ''}
      <div class="weak-actions">
        <button class="btn btn-primary btn-sm" data-go="workout">TRAIN IT: TODAY'S WORKOUT</button>
        <button class="btn btn-secondary btn-sm" data-go="bench">RETEST ${t.name}</button>
      </div>
    </div>`;
  }

  function last14(fn) {
    const out = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push(fn(iso(d))); }
    return out;
  }

  function weekBars() {
    const goal = Number(st().settings.weeklyTarget) || 3;
    const ws = []; for (let i = 7; i >= 0; i--) ws.push(weekStats(i));
    const max = Math.max(goal, ...ws.map((w) => w.sessions), 1);
    return `<div class="week-bars">${ws.map((w, i) => `<div class="wb" title="Week of ${w.from.toLocaleDateString()}: ${w.sessions} sessions, ${w.sets} sets">
      <div class="wb-col"><div class="wb-fill ${w.sessions >= goal ? 'hit' : ''}" style="height:${(w.sessions / max) * 100}%"></div>
      <div class="wb-goal" style="bottom:${(goal / max) * 100}%"></div></div>
      <span class="tabular">${i === 7 ? 'NOW' : `-${7 - i}W`}</span></div>`).join('')}</div>`;
  }

  function dataPanel() {
    return `<section class="panel log-panel">
      <div class="panel-head"><div><h3>DATA</h3><p class="panel-sub tabular">LOCALSTORAGE · SAVED ON EVERY CHANGE · ${st().tests.length} TESTS · ${st().sessions.length} SESSIONS</p></div>
      <div class="panel-actions">
        <input type="file" id="import-file" accept=".json,application/json" hidden />
        <button class="btn btn-ghost btn-sm" data-act="import">IMPORT</button>
        <button class="btn btn-ghost btn-sm" data-act="export">EXPORT</button>
        <button class="btn btn-ghost btn-sm text-danger" data-act="reset">RESET</button>
      </div></div>
    </section>`;
  }


  /* ───────────── 01 WORKOUT ───────────── */
  function ladderStrip() {
    return `<div class="ladders">${S.TRACKS.map((tr) => {
      const t = track(tr), lv = tr.levels[t.level];
      return `<div class="ladder">
        <div class="ladder-top tabular"><strong>${tr.name}</strong><span>L${t.level + 1}/${tr.levels.length}</span></div>
        <div class="rungs">${tr.levels.map((l, i) => `<span class="rung ${i < t.level ? 'done' : i === t.level ? 'now' : ''}" title="L${i + 1} ${esc(l[0])}"></span>`).join('')}</div>
        <div class="ladder-ex">${esc(lv[0])}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round(levelProgress(tr) * 100)}%"></div></div>
        <div class="ladder-meta tabular">TARGET ${t.target}${lv[1] === 'SEC' ? 's' : ''} · RANGE ${lv[2]}–${lv[3]}</div>
      </div>`;
    }).join('')}</div>`;
  }

  // A focus you pick holds for the day; on a new day the workout opens on the suggested body part.
  const currentFocus = () => (st().ui.focusDate === todayISO() && S.FOCUSES.some((f) => f.id === st().ui.focus) ? st().ui.focus : suggestedFocus());
  const accessoriesFor = (focusId, tr) => {
    const main = tr ? tr.levels[track(tr).level][0].toLowerCase() : '';
    return (S.ACCESSORIES[focusId] || []).filter((a) => a[0].toLowerCase() !== main);
  };

  function focusBar(focus) {
    const sug = suggestedFocus();
    return `<div class="focus-bar">${S.FOCUSES.map((f) => {
      const last = f.track ? lastTrained(f.id) : null;
      const ago = f.track ? (last ? (daysAgo(last) === 0 ? 'TODAY' : `${daysAgo(last)}D AGO`) : 'NEVER') : 'ALL PARTS';
      return `<button type="button" class="focus-chip ${f.id === focus ? 'active' : ''}" data-act="focus" data-id="${f.id}">
        <strong>${f.name}</strong><span class="tabular">${ago}${f.id === sug ? ' · NEXT UP' : ''}</span></button>`;
    }).join('')}</div>`;
  }

  // DEMO button: opens the looping side-view figure from demos.js (hidden if that file failed to load).
  const demoBtn = (name, cue) => window.BodyDemos && window.BodyDemos.has(name)
    ? `<button type="button" class="btn btn-ghost btn-sm demo-btn" data-act="demo" data-name="${esc(name)}" data-cue="${esc(cue)}" title="Watch how it's done">▶ DEMO</button>` : '';

  function trackCard(tr, p, out) {
    const unit = p.lv[1] === 'SEC' ? 'SEC' : 'REPS';
    const ev = out && out[tr.id] && EVENT[out[tr.id]];
    return `<article class="module-card wk-card">
      <div class="module-top"><span class="module-tag">${tr.name} // L${p.t.level + 1}/${tr.levels.length} · MAIN</span>
        <span class="module-best tabular">${ev ? `<span class="ev ${ev[1]}">${ev[0]}</span>` : p.t.fails ? '<span class="ev warn">1 MISS</span>' : ''}</span></div>
      <div class="demo-row"><h3>${esc(p.lv[0])}</h3>${demoBtn(p.lv[0], p.lv[4])}</div>
      <p>${esc(p.lv[4])}</p>
      <div class="rx tabular"><strong>${p.sets} × ${p.target}</strong> ${unit}<span>RANGE ${p.lv[2]}–${p.lv[3]}${p.deload ? ' · DELOAD' : ''}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(levelProgress(tr) * 100)}%"></div></div>
      <div class="set-inputs">${Array.from({ length: p.sets }, (_, i) => `<input name="${tr.id}-${i}" type="number" min="0" max="999" inputmode="numeric" placeholder="SET ${i + 1}" aria-label="${tr.name} set ${i + 1}">`).join('')}</div>
      <div class="wk-foot tabular">
        <button type="button" class="btn btn-ghost btn-sm" data-act="lvl" data-id="${tr.id}" data-d="-1" ${p.t.level ? '' : 'disabled'} title="Easier exercise">‹ EASIER</button>
        <span class="dim">NEXT: ${tr.levels[p.t.level + 1] ? esc(tr.levels[p.t.level + 1][0]) : 'TOP'}</span>
        <button type="button" class="btn btn-ghost btn-sm" data-act="lvl" data-id="${tr.id}" data-d="1" ${p.t.level < tr.levels.length - 1 ? '' : 'disabled'} title="Harder exercise">HARDER ›</button>
      </div>
    </article>`;
  }

  function accCard(a, i, deload) {
    const sets = deload ? Math.max(1, a[2] - 1) : a[2];
    return `<article class="module-card wk-card acc-card">
      <div class="module-top"><span class="module-tag">ACCESSORY ${i + 1}</span><span class="module-best tabular">${a[1]}</span></div>
      <div class="demo-row"><h3>${esc(a[0])}</h3>${demoBtn(a[0], a[5])}</div>
      <p>${esc(a[5])}</p>
      <div class="rx tabular"><strong>${sets} × ${a[3]}–${a[4]}</strong> ${a[1]}<span>TOP OF THE RANGE ON EVERY SET → MAKE IT HARDER</span></div>
      <div class="set-inputs">${Array.from({ length: sets }, (_, k) => `<input name="acc-${i}-${k}" type="number" min="0" max="999" inputmode="numeric" placeholder="SET ${k + 1}" aria-label="${esc(a[0])} set ${k + 1}">`).join('')}</div>
    </article>`;
  }

  function viewWorkout() {
    const rd = S.readiness(recFor(todayISO()));
    const focus = currentFocus();
    const F = S.FOCUSES.find((f) => f.id === focus);
    const ps = (F.track ? S.TRACKS.filter((tr) => tr.id === F.track) : S.TRACKS).map((tr) => [tr, prescription(tr)]);
    const deload = ps[0][1].deload;
    const accs = F.track ? accessoriesFor(focus, ps[0][0]) : [];
    const out = lastOutcome; lastOutcome = null;
    return `
      <div class="section-head"><h2>WORKOUT // ${F.name}</h2>
        <span class="section-hint tabular">${F.track ? `MAIN EXERCISE + ${accs.length} ACCESSORIES` : 'ONE EXERCISE PER TRACK'} · 2–3 MIN REST · LOG WHAT YOU ACTUALLY DID · BLANK = SKIPPED</span></div>
      ${window.BodyClock ? window.BodyClock.bar() : ''}
      ${focusBar(focus)}
      <div class="ready-banner ${rd == null ? '' : deload ? 'bad' : rd >= 70 ? 'ok' : ''}">
        ${rd == null ? `NO CHECK-IN TODAY · <button class="link-btn" data-go="body">CHECK IN</button> SO THE WORKOUT CAN ADJUST TO YOUR RECOVERY`
          : deload ? `READINESS ${rd} // DELOAD: 2 SETS, LIGHTER TARGETS. MISSES DON'T COUNT TODAY.`
          : `READINESS ${rd} // FULL WORKOUT${rd >= 80 ? '. GOOD DAY TO PUSH FOR THE TOP OF THE RANGE.' : '.'}`}
      </div>
      <div class="rules tabular">HIT THE TARGET ON EVERY SET → TARGET +1 (+5s) · PAST THE TOP OF THE RANGE → LEVEL UP · ALL SETS ALREADY AT THE TOP → SKIP AHEAD · MISS TWICE IN A ROW → TARGET −1, THEN LEVEL DOWN</div>
      <form data-form="workout" data-focus="${focus}">
        <div class="wk-grid">${ps.map(([tr, p]) => trackCard(tr, p, out)).join('')}${accs.map((a, i) => accCard(a, i, deload)).join('')}</div>
        <div class="form-grid wk-extra">
          <label class="field"><span>MINUTES (COUNTS TOWARDS ${F.track ? F.name : 'EVERY PART'} IN THE MATRIX)</span><input name="minutes" type="number" min="0" max="600" placeholder="${window.BodyClock ? 'EMPTY = SESSION CLOCK' : 'EMPTY = ~2.5 MIN PER SET'}"></label>
          <label class="field"><span>EFFORT (RPE 1–10)</span><input name="rpe" type="number" min="1" max="10" placeholder="e.g. 8"></label>
        </div>
        <div class="form-actions"><button class="btn btn-primary btn-lg" type="submit">SAVE WORKOUT & ADAPT</button></div>
      </form>
      <section class="panel log-panel">
        <div class="panel-head"><div><h3>LEVEL HISTORY</h3><p class="panel-sub tabular">EVERY CHANGE THE PROGRAM MADE</p></div></div>
        ${levelHistory()}
      </section>`;
  }

  function levelHistory() {
    const rows = [];
    S.TRACKS.forEach((tr) => track(tr).history.forEach((h) => rows.push([tr, h])));
    rows.sort((a, b) => b[1].t - a[1].t);
    if (!rows.length) return '<div class="empty-state">NO CHANGES YET</div>';
    return `<div class="history-list">${rows.slice(0, 40).map(([tr, h]) => {
      const ev = EVENT[h.event] || [h.event.toUpperCase(), ''];
      const lv = tr.levels[h.level] || ['?', 'REPS'];
      return `<div class="history-row"><div class="history-main">
        <span class="history-title"><span class="kind-tag">${tr.name}</span><span class="ev ${ev[1]}">${ev[0]}</span> L${h.level + 1} ${esc(lv[0])} · TARGET ${h.target}${lv[1] === 'SEC' ? 's' : ''}</span>
        <span class="history-meta">${new Date(h.t).toLocaleDateString()}</span></div></div>`;
    }).join('')}</div>`;
  }

  /* ───────────── 02 BENCHMARKS ───────────── */
  function viewBench() {
    const p = perfIndex();
    return `
      <div class="section-head"><h2>BENCHMARKS // INDEX ${p.index == null ? '—' : p.index}</h2>
        <span class="section-hint tabular">RETEST EVERY ~4 WEEKS, FRESH (NOT AFTER A HARD SESSION). WARM UP FIRST.</span></div>
      <section class="panel mx-panel">${matrix(false)}</section>
      <div class="modules-grid bench-grid">${S.TESTS.map((t) => {
        const rs = resultsFor(t.id), l = rs[rs.length - 1], b = best(t.id);
        const lt = l ? S.tierOf(t.id, l.value) : 0;
        const next = t.tiers[lt];
        return `<article class="module-card">
          <div class="module-top"><span class="module-tag">${t.group} // ${t.unit}</span>
            <span class="module-best tabular">${l ? `${l.value} · ${S.score(t.id, l.value)}/100` : 'UNTESTED'}</span></div>
          <div class="demo-row"><h3>${t.name}</h3>${demoBtn(t.name, t.how)}</div>
          <p>${esc(t.how)}</p>
          <div class="meta-list tabular">
            <div class="meta-row"><span>TIER</span><strong>${lt ? S.TIERS[lt - 1] : '—'}</strong></div>
            <div class="meta-row"><span>BEST</span><strong>${b ? `${b.value} · ${fmtDate(b.date)}` : '—'}</strong></div>
            <div class="meta-row"><span>NEXT TIER AT</span><strong>${next != null ? `${next} ${t.unit}` : 'MAXED'}</strong></div>
            <div class="meta-row"><span>LAST TESTED</span><strong class="${l && daysAgo(l.date) > 28 ? 'due-soon' : ''}">${l ? `${daysAgo(l.date)}D AGO` : '—'}</strong></div>
          </div>
          ${spark(rs.map((r) => r.value))}
          <form class="test-form" data-form="test" data-test="${t.id}">
            <input name="value" type="number" min="0" max="9999" step="1" required placeholder="${t.unit === 'SEC' ? 'seconds' : 'reps'}" aria-label="${t.name} result">
            <input name="date" type="date" value="${todayISO()}" aria-label="Date">
            <button class="btn btn-primary btn-sm" type="submit">LOG</button>
          </form>
          ${rs.length ? `<div class="mini-hist tabular">${rs.slice(-4).reverse().map((r) => `<span>${fmtDate(r.date)} · ${r.value}<button class="act-del" data-act="del-test" data-id="${r.id}" title="Remove">×</button></span>`).join('')}</div>` : ''}
        </article>`;
      }).join('')}</div>`;
  }

  /* ───────────── 03 TRAINING LOG ───────────── */
  const exRow = (i) => `<div class="ex-row">
      <input name="ex-name-${i}" list="ex-list" maxlength="60" placeholder="Exercise">
      <input name="ex-sets-${i}" type="number" min="0" max="99" placeholder="Sets">
      <input name="ex-reps-${i}" type="number" min="0" max="999" placeholder="Reps / sec">
    </div>`;

  function viewTrain() {
    const goal = Number(st().settings.weeklyTarget) || 3;
    const w = weekStats(0);
    const list = st().sessions.slice().sort(byDate).reverse().slice(0, 30);
    return `
      <div class="section-head"><h2>TRAINING // ${w.sessions}/${goal} THIS WEEK</h2>
        <span class="section-hint tabular">LOG WHAT YOU DID, NOT WHAT YOU PLANNED · TARGET STREAK ${targetStreak()} WK</span></div>
      <div class="goal-grid">
        <form class="panel" data-form="session">
          <div class="panel-head"><div><h3>LOG A SESSION</h3><p class="panel-sub tabular">HOLDS: PUT SECONDS IN REPS / SEC</p></div></div>
          <div class="form-grid">
            <label class="field"><span>DATE</span><input name="date" type="date" value="${todayISO()}" required></label>
            <label class="field"><span>TYPE</span><select name="type">${S.SESSION_TYPES.map((t) => `<option>${t}</option>`).join('')}</select></label>
            <label class="field"><span>MINUTES</span><input name="minutes" type="number" min="0" max="600" placeholder="EMPTY = ~2.5 MIN PER SET"></label>
            <label class="field"><span>EFFORT (RPE 1–10)</span><input name="rpe" type="number" min="1" max="10" placeholder="e.g. 7"></label>
          </div>
          <div class="ex-head tabular"><span>EXERCISE</span><span>SETS</span><span>REPS / SEC</span></div>
          <div class="ex-rows" id="ex-rows">${[0, 1, 2, 3].map(exRow).join('')}</div>
          <datalist id="ex-list">${S.EXERCISES.map((e) => `<option value="${e}">`).join('')}</datalist>
          <button class="btn btn-ghost btn-sm" type="button" data-act="add-row">+ ROW</button>
          <label class="field" style="margin-top:12px"><span>NOTE</span><input name="note" maxlength="300" placeholder="How it felt, what to change next time"></label>
          <div class="form-actions"><button class="btn btn-primary btn-sm" type="submit">SAVE SESSION</button></div>
        </form>
        <div class="goal-side">
          <section class="panel">
            <div class="panel-head"><div><h3>WEEKLY SESSIONS</h3><p class="panel-sub tabular">LAST 8 WEEKS · LINE = TARGET</p></div>
              <label class="mini-select"><span class="tabular dim">TARGET</span> <select data-act="target">${[2, 3, 4, 5, 6].map((n) => `<option ${n === goal ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
            ${weekBars()}
            <div class="meta-list tabular" style="margin-top:12px">
              <div class="meta-row"><span>SETS THIS WEEK</span><strong>${w.sets}</strong></div>
              <div class="meta-row"><span>REPS / SEC THIS WEEK</span><strong>${w.reps}</strong></div>
              <div class="meta-row"><span>MINUTES THIS WEEK</span><strong>${w.minutes}</strong></div>
            </div>
          </section>
          <section class="panel">
            <div class="panel-head"><div><h3>HISTORY // ${st().sessions.length}</h3><p class="panel-sub tabular">LATEST 30</p></div></div>
            ${list.length ? `<div class="sess-list">${list.map((s) => `<div class="sess">
              <div class="sess-top tabular"><strong>${fmtDate(s.date)} · ${esc(s.type)}</strong>
                <span>${minutesOf(s) ? (minutesEstimated(s) ? '~' : '') + minutesOf(s) + ' MIN' : ''}${s.rpe ? ' · RPE ' + s.rpe : ''}<button class="act-del" data-act="del-session" data-id="${s.id}" title="Remove">×</button></span></div>
              ${s.items.length ? `<div class="sess-items">${s.items.map((i) => `<span>${esc(i.name)} <em>${i.sets || '?'}×${i.reps || '?'}</em></span>`).join('')}</div>` : ''}
              ${s.note ? `<div class="sess-note">${esc(s.note)}</div>` : ''}
            </div>`).join('')}</div>` : '<div class="empty-state">NO SESSIONS YET</div>'}
          </section>
        </div>
      </div>`;
  }

  /* ───────────── 04 BODY & RECOVERY ───────────── */
  const scale = (name, val) => `<div class="scale" role="radiogroup">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${name}" value="${n}" ${Number(val) === n ? 'checked' : ''} required><span>${n}</span></label>`).join('')}</div>`;

  function viewBody() {
    const today = recFor(todayISO()) || {};
    const lb = lastBody() || {};
    const rec = st().recovery.slice().sort(byDate).reverse().slice(0, 14);
    const bodies = st().body.slice().sort(byDate);
    return `
      <div class="section-head"><h2>BODY & RECOVERY</h2><span class="section-hint tabular">CHECK IN DAILY · WEIGH IN 1–2× A WEEK, SAME TIME OF DAY</span></div>
      <div class="telemetry-grid two">
        <form class="panel" data-form="recovery">
          <div class="panel-head"><div><h3>DAILY CHECK-IN</h3><p class="panel-sub tabular">${recFor(todayISO()) ? 'DONE TODAY · SAVING AGAIN UPDATES IT' : 'TAKES 10 SECONDS'}</p></div></div>
          <div class="form-grid">
            <label class="field"><span>DATE</span><input name="date" type="date" value="${todayISO()}" required></label>
            <label class="field"><span>SLEEP (HOURS)</span><input name="sleep" type="number" min="0" max="16" step="0.5" required value="${esc(today.sleep)}" placeholder="e.g. 7.5"></label>
            <div class="field span-2"><span>SORENESS (1 = NONE · 5 = VERY SORE)</span>${scale('soreness', today.soreness)}</div>
            <div class="field span-2"><span>ENERGY (1 = DRAINED · 5 = GREAT)</span>${scale('energy', today.energy)}</div>
          </div>
          <div class="form-actions"><button class="btn btn-primary btn-sm" type="submit">SAVE CHECK-IN</button></div>
          <div class="sub-head tabular">READINESS · LAST 14 DAYS</div>
          ${spark(last14((d) => S.readiness(recFor(d))), { min: 0, max: 100 })}
          ${rec.length ? `<div class="mini-table tabular"><div class="mt-row mt-head"><span>DATE</span><span>SLEEP</span><span>SORE</span><span>ENERGY</span><span>READY</span></div>
            ${rec.map((r) => `<div class="mt-row"><span>${fmtDate(r.date)}</span><span>${r.sleep}H</span><span>${r.soreness}</span><span>${r.energy}</span><strong>${S.readiness(r)}</strong></div>`).join('')}</div>` : ''}
        </form>
        <form class="panel" data-form="body">
          <div class="panel-head"><div><h3>BODY METRICS</h3><p class="panel-sub tabular">ONLY WEIGHT IS NEEDED · SAME DATE OVERWRITES</p></div></div>
          <div class="form-grid">
            <label class="field"><span>DATE</span><input name="date" type="date" value="${todayISO()}" required></label>
            <label class="field"><span>WEIGHT (KG)</span><input name="weight" type="number" min="20" max="300" step="0.1" required placeholder="${esc(lb.weight || 'e.g. 70.5')}"></label>
            <label class="field"><span>WAIST (CM)</span><input name="waist" type="number" min="30" max="200" step="0.5" placeholder="${esc(lb.waist || 'optional')}"></label>
            <label class="field"><span>BODY FAT (%)</span><input name="fat" type="number" min="2" max="70" step="0.1" placeholder="${esc(lb.fat || 'optional')}"></label>
          </div>
          <div class="form-actions"><button class="btn btn-primary btn-sm" type="submit">SAVE</button></div>
          <div class="sub-head tabular">WEIGHT TREND</div>
          ${spark(bodies.map((b) => Number(b.weight)), { cls: 'cyan' })}
          ${bodies.length ? `<div class="mini-table tabular"><div class="mt-row mt-head"><span>DATE</span><span>WEIGHT</span><span>WAIST</span><span>FAT</span><span></span></div>
            ${bodies.slice().reverse().slice(0, 14).map((b) => `<div class="mt-row"><span>${fmtDate(b.date)}</span><span>${b.weight || '—'}</span><span>${b.waist || '—'}</span><span>${b.fat ? b.fat + '%' : '—'}</span>
              <span><button class="act-del" data-act="del-body" data-id="${b.date}" title="Remove">×</button></span></div>`).join('')}</div>` : ''}
        </form>
      </div>`;
  }

  /* ───────────── Events ───────────── */
  function onClick(e) {
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) { go(goBtn.dataset.go); return; }
    const b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'SELECT') return;
    const id = b.dataset.id;
    switch (b.dataset.act) {
      case 'demo':
        if (window.BodyDemos) window.BodyDemos.open(b.dataset.name, b.dataset.cue);
        break;
      case 'lvl': {
        const tr = S.TRACKS.find((x) => x.id === id);
        if (!tr) return;
        setLevel(tr, track(tr).level + Number(b.dataset.d), 'manual');
        save(); render();
        break;
      }
      case 'focus': st().ui.focus = id; st().ui.focusDate = todayISO(); save(); render(); break;
      case 'hard-reload': location.reload(); break;
      case 'add-row': { const rows = $('#ex-rows'); rows.insertAdjacentHTML('beforeend', exRow(rows.children.length)); rows.lastElementChild.querySelector('input').focus(); break; }
      case 'del-test': st().tests = st().tests.filter((r) => r.id !== id); save(); render(); break;
      case 'del-session': if (!window.confirm('Delete this session?')) return; st().sessions = st().sessions.filter((s) => s.id !== id); save(); render(); break;
      case 'del-body': st().body = st().body.filter((x) => x.date !== id); save(); render(); break;
      case 'export': {
        const url = URL.createObjectURL(new Blob([S.exportJSON()], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url; link.download = `bodypace-${todayISO()}.json`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('EXPORTED');
        break;
      }
      case 'import': $('#import-file').click(); break;
      case 'reset':
        if (!window.confirm('Erase every test, session, check-in and body entry? Export first if you want a backup.')) return;
        S.reset(); render(); toast('ALL BODY DATA ERASED', true);
        break;
    }
  }

  function onChange(e) {
    if (e.target.id === 'import-file') {
      const file = e.target.files[0];
      if (!file) return;
      file.text().then((txt) => { try { S.importJSON(txt); toast('IMPORTED'); render(); } catch (err) { toast('IMPORT FAILED // ' + err.message.toUpperCase(), true); } });
      return;
    }
    if (e.target.dataset.act === 'target') { st().settings.weeklyTarget = Number(e.target.value); save(); render(); }
  }

  function onSubmit(e) {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f).entries());
    const kind = f.dataset.form;
    const now = Date.now();
    if (kind === 'test') {
      const t = S.TESTS.find((x) => x.id === f.dataset.test);
      const value = Number(v.value);
      if (!t || !(value >= 0)) return;
      const prevBest = best(t.id);
      const prevTier = latest(t.id) ? S.tierOf(t.id, latest(t.id).value) : 0;
      st().tests.push({ id: S.uid(), test: t.id, value, date: v.date || todayISO(), t: now });
      const tr = S.TRACKS.find((x) => x.test === t.id);
      let promo = '';
      if (tr) { const cur = track(tr); const pl = placement(tr); if (pl > cur.level) { setLevel(tr, pl, 'promoted'); promo = ` · ${tr.name} → L${pl + 1}`; } }
      save('test', `${t.name} · ${value} ${t.unit} · ${S.score(t.id, value)}/100`);
      const tier = S.tierOf(t.id, value);
      toast((!prevBest || value > prevBest.value ? `${t.name} // NEW BEST${tier > prevTier ? ' · ' + S.TIERS[tier - 1] : ''}` : `${t.name} LOGGED // ${S.score(t.id, value)}/100`) + promo);
    } else if (kind === 'workout') {
      const items = [], outcome = {}, ups = [];
      const focus = S.FOCUSES.find((x) => x.id === f.dataset.focus) || S.FOCUSES.find((x) => x.id === 'full');
      const tracks = focus.track ? S.TRACKS.filter((tr) => tr.id === focus.track) : S.TRACKS;
      tracks.forEach((tr) => {
        const p = prescription(tr);
        const res = [];
        for (let i = 0; i < p.sets; i++) { const x = v[`${tr.id}-${i}`]; if (x !== '' && x != null) res.push(Number(x)); }
        if (!res.length) { outcome[tr.id] = 'skipped'; return; }
        const name = p.lv[0];
        items.push({ name, sets: res.length, reps: Math.round(res.reduce((a, b) => a + b, 0) / res.length), track: tr.id, level: p.t.level, target: p.target, rx: p.sets, results: res });
        const ev = adapt(tr, res);
        outcome[tr.id] = ev;
        if (ev === 'levelup') ups.push(`${tr.name} UP → ${tr.levels[track(tr).level][0].toUpperCase()}`);
        if (ev === 'leveldown') ups.push(`${tr.name} DOWN → ${tr.levels[track(tr).level][0].toUpperCase()}`);
      });
      if (focus.track) {
        const tr = tracks[0];
        const deload = prescription(tr).deload;
        accessoriesFor(focus.id, tr).forEach((a, i) => {
          const sets = deload ? Math.max(1, a[2] - 1) : a[2];
          const res = [];
          for (let k = 0; k < sets; k++) { const x = v[`acc-${i}-${k}`]; if (x !== '' && x != null) res.push(Number(x)); }
          if (res.length) items.push({ name: a[0], sets: res.length, reps: Math.round(res.reduce((x, y) => x + y, 0) / res.length), track: tr.id, acc: true, target: a[3], rx: sets, results: res });
        });
      }
      if (!items.length) { toast('LOG AT LEAST ONE SET', true); return; }
      // Empty MINUTES: use the session clock's real time (falls back to the per-set estimate when it never ran).
      const clock = window.BodyClock;
      if (!(Number(v.minutes) > 0) && clock && clock.running()) v.minutes = clock.minutes();
      const idleMin = clock && clock.running() ? clock.idleMinutes() : 0;
      st().ui.focus = focus.id; st().ui.focusDate = todayISO(); // keep showing today's workout and its outcome
      st().sessions.push({ id: S.uid(), date: todayISO(), type: focus.name, focus: focus.id, minutes: Number(v.minutes) || 0, rpe: Number(v.rpe) || 0, items, note: '', t: now });
      save('session', `${focus.name} workout · ${items.length} exercise${items.length === 1 ? '' : 's'}${Number(v.minutes) ? ' · ' + Number(v.minutes) + ' min' : ''}${ups.length ? ' · ' + ups.join(' · ') : ''}`);
      lastOutcome = outcome;
      const saved = st().sessions[st().sessions.length - 1];
      const minNote = `${minutesEstimated(saved) ? '~' : '+'}${minutesOf(saved)} MIN → ${focus.track ? focus.name : 'ALL PARTS'}${minutesEstimated(saved) ? ' (ESTIMATED)' : ''}`;
      toast((ups.length ? `${ups.join(' · ')} · ${minNote}` : `WORKOUT SAVED // ${minNote} · ${weekStats(0).sessions}/${st().settings.weeklyTarget} THIS WEEK`) + (idleMin ? ` · ${idleMin} MIN IDLE` : ''));
      if (clock) clock.reset();
      window.scrollTo(0, 0);
    } else if (kind === 'session') {
      const items = [];
      for (let i = 0; i < 99; i++) {
        if (!(`ex-name-${i}` in v)) break;
        const name = String(v[`ex-name-${i}`]).trim();
        if (name) items.push({ name, sets: Number(v[`ex-sets-${i}`]) || 0, reps: Number(v[`ex-reps-${i}`]) || 0 });
      }
      if (!items.length && !v.minutes) { toast('ADD AT LEAST ONE EXERCISE OR THE MINUTES', true); return; }
      st().sessions.push({ id: S.uid(), date: v.date || todayISO(), type: v.type, minutes: Number(v.minutes) || 0, rpe: Number(v.rpe) || 0, items, note: String(v.note || '').trim(), t: now });
      const sets = items.reduce((a, i) => a + i.sets, 0);
      save('session', `${v.type} · ${items.length} exercises · ${sets} sets`);
      toast(`SESSION SAVED // ${weekStats(0).sessions}/${st().settings.weeklyTarget} THIS WEEK`);
    } else if (kind === 'recovery') {
      const r = { date: v.date || todayISO(), sleep: Number(v.sleep), soreness: Number(v.soreness), energy: Number(v.energy) };
      st().recovery = st().recovery.filter((x) => x.date !== r.date).concat(r);
      save('recovery', `Readiness ${S.readiness(r)} · sleep ${r.sleep}h`);
      toast(`CHECKED IN // READINESS ${S.readiness(r)}`);
    } else if (kind === 'body') {
      const num = (x) => (x === '' || x == null ? null : Number(x));
      const b = { date: v.date || todayISO(), weight: num(v.weight), waist: num(v.waist), fat: num(v.fat) };
      st().body = st().body.filter((x) => x.date !== b.date).concat(b);
      save('body', `${b.weight} kg${b.waist ? ' · waist ' + b.waist + ' cm' : ''}`);
      toast('BODY ENTRY SAVED');
    }
    render();
  }

  const guard = (fn) => (e) => { try { fn(e); } catch (err) { showCrash(err); } };
  document.addEventListener('click', guard(onClick));
  document.addEventListener('change', guard(onChange));
  document.addEventListener('submit', guard(onSubmit));
  $('#brand-home').onclick = () => go('overview');
  render();
})();
