/* SPEAKPACE // APP
 * Per level: 01 LEARN (pattern cards) → 02 RECOGNIZE (name the pattern, timed) →
 * 03 PRODUCE (English cue → say the Chinese on the spot) → 04 SPRINT (mixed, no hints; ≥80% clears the level).
 * 00 REVIEW: items you practised before come back on a spaced schedule (see store.js), and every PRODUCE round
 *   mixes in a few due items from other levels, so old sentences keep getting used.
 * Answer modes: MIC (speech recognition grades you), SELF (say it aloud, reveal, mark yourself), TYPE.
 */
(function () {
  'use strict';
  const S = window.SPStore, G = window.SPGrade, V = window.SPSpeech;
  const L = window.SP_LEVELS;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const pct = (x) => (x == null ? '—' : Math.round(x * 100) + '%');
  const st = () => S.state;
  const PHASES = [
    { id: 'learn', num: '01', label: 'LEARN' },
    { id: 'recognize', num: '02', label: 'RECOGNIZE' },
    { id: 'produce', num: '03', label: 'PRODUCE' },
    { id: 'sprint', num: '04', label: 'SPRINT' }
  ];
  const MODES = { mic: 'MIC · SPEAK, AUTO-GRADED', self: 'SELF · SPEAK, THEN CHECK YOURSELF', type: 'TYPE · WRITE THE CHINESE' };
  const RECOG_N = 10, PRODUCE_N = 8, SPRINT_PER_PATTERN = 2, PASS = 0.8, REVIEW_N = 12, MIX_N = 2;

  let session = null; // the running recognize / produce / sprint round
  let timer = null;

  /* ───────────── Model ───────────── */
  const key = (lv, p, k) => `${lv.id}:${p.id}:${k}`;
  const mode = () => {
    let m = st().answerMode;
    if (!m) m = V.canListen ? 'mic' : 'self';
    if (m === 'mic' && !V.canListen) m = 'self';
    return m;
  };
  function mastery(lv, p) {
    let n = 0, ok = 0;
    p.drills.forEach((_, k) => { const it = st().items[key(lv, p, k)]; if (it) { n += it.last.length; ok += it.last.filter(Boolean).length; } });
    return n ? ok / n : null;
  }
  const allItems = () => L.flatMap((lv, i) => lv.patterns.flatMap((p) => p.drills.map((d, k) => ({ lv, li: i, p, d, k, key: key(lv, p, k) }))));
  const accOf = (it) => { const x = st().items[it.key]; return x && x.last.length ? x.last.filter(Boolean).length / x.last.length : 0; };
  const dueOf = (it) => st().items[it.key].due || '';
  // Due items you have practised before, in unlocked levels: most overdue first, then weakest.
  function dueItems(exceptLevel) {
    return shuffle(allItems().filter((it) => it.lv !== exceptLevel && unlocked(it.li) && S.isDue(st().items[it.key])))
      .sort((a, b) => (dueOf(a) < dueOf(b) ? -1 : dueOf(a) > dueOf(b) ? 1 : accOf(a) - accOf(b)));
  }
  const attempts = (lv, p) => p.drills.reduce((a, _, k) => a + ((st().items[key(lv, p, k)] || {}).n || 0), 0);
  const mastered = (lv) => lv.patterns.filter((p) => (mastery(lv, p) || 0) >= 0.8).length;
  const cleared = (lv) => S.level(lv.id).sprint.cleared;
  const unlocked = (i) => i === 0 || st().freeRoam || cleared(L[i - 1]);
  function levelIndex() {
    let all = 0, n = 0;
    L.forEach((lv) => lv.patterns.forEach((p) => { const m = mastery(lv, p); if (m != null) { all += m; n++; } }));
    const total = L.reduce((a, lv) => a + lv.patterns.length, 0);
    return n ? all / total : 0;
  }
  function streak() {
    const days = new Set(Object.keys(st().activity).filter((d) => st().activity[d].reps > 0));
    const d = new Date();
    if (!days.has(S.dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
    let k = 0;
    while (days.has(S.dayKey(d.getTime()))) { k++; d.setDate(d.getDate() - 1); }
    return k;
  }
  function nextStep() {
    for (let i = 0; i < L.length; i++) {
      const lv = L[i], s = S.level(lv.id);
      if (s.sprint.cleared) continue;
      if (!unlocked(i)) return null;
      if (!Object.keys(s.seen).length) return { level: i, phase: 'learn' };
      if (!s.recog.runs) return { level: i, phase: 'recognize' };
      if (mastered(lv) < lv.patterns.length) return { level: i, phase: 'produce' };
      return { level: i, phase: 'sprint' };
    }
    return { done: true };
  }

  /* ───────────── Chrome ───────────── */
  let toastTimer = null;
  function toast(msg, err) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.toggle('err', !!err);
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
  }

  function stopAll() {
    if (timer) { cancelAnimationFrame(timer.raf); timer = null; }
    V.stop();
    session = null;
  }

  function go(view, opts = {}) {
    if (view === 'level' && !unlocked(opts.level)) { toast(`LOCKED // CLEAR ${L[opts.level - 1].id} SPRINT FIRST, OR ENABLE FREE ROAM`, true); return; }
    stopAll();
    st().ui = Object.assign({ view }, view === 'level' ? { level: opts.level, phase: opts.phase || 'learn', pattern: opts.pattern || null } : {});
    S.save();
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    const ui = st().ui;
    $('#topbar-nav').innerHTML = `<button class="nav-pill ${ui.view !== 'level' ? 'active' : ''}" data-go="index">00 INDEX</button>` +
      L.map((lv, i) => `<button class="nav-pill ${ui.view === 'level' && ui.level === i ? 'active' : ''} ${unlocked(i) ? '' : 'locked'} ${cleared(lv) ? 'cleared' : ''}" data-level="${i}">${lv.id} ${lv.band}</button>`).join('');
    if (ui.view === 'level') renderLevel(); else if (ui.view === 'review') renderReview(); else renderIndex();
  }

  /* ───────────── Index ───────────── */
  function renderIndex() {
    const n = nextStep();
    const dueN = dueItems().length;
    const today = st().activity[S.dayKey()] || { reps: 0, ok: 0 };
    const weak = [];
    L.forEach((lv, i) => lv.patterns.forEach((p) => { const m = mastery(lv, p); if (m != null && m < 0.6 && attempts(lv, p) >= 3) weak.push([lv, i, p, m]); }));
    weak.sort((a, b) => a[3] - b[3]);

    const cards = L.map((lv, i) => {
      const s = S.level(lv.id);
      const cell = (label, val, frac, done) => `<div class="phase-cell ${done ? 'done' : ''}"><span>${label}</span><strong class="tabular">${val}</strong>
        <div class="bar-track"><div class="bar-fill" style="width:${(frac || 0) * 100}%"></div></div></div>`;
      const status = cleared(lv) ? '<span class="status-ok">CLEARED</span>' : !unlocked(i) ? 'LOCKED' : n && n.level === i ? '<span class="status-active">ACTIVE</span>' : 'OPEN';
      return `<article class="module-card level-card ${unlocked(i) ? '' : 'locked'} ${n && n.level === i ? 'current' : ''}">
        <div class="module-top"><span class="module-tag">${lv.id} // ${lv.band} · ${lv.limit}S PER ANSWER</span><span class="module-best tabular">${status}</span></div>
        <h3>${esc(lv.code)}</h3>
        <p>${esc(lv.summary)}</p>
        <div class="frame-row">${lv.patterns.map((p) => `<span class="frame-chip ${(mastery(lv, p) || 0) >= 0.8 ? 'm' : ''}">${esc(p.frame)}</span>`).join('')}</div>
        <div class="phase-strip">
          ${cell('RECOGNIZE', pct(s.recog.best), s.recog.best, (s.recog.best || 0) >= PASS)}
          ${cell('PRODUCE', `${mastered(lv)}/${lv.patterns.length}`, mastered(lv) / lv.patterns.length, mastered(lv) === lv.patterns.length)}
          ${cell('SPRINT', pct(s.sprint.best), s.sprint.best, s.sprint.cleared)}
        </div>
        <button class="btn btn-secondary btn-full" data-level="${i}" ${unlocked(i) ? '' : 'disabled'}>${unlocked(i) ? (cleared(lv) ? 'REVISIT ' : 'ENTER ') + lv.id : 'LOCKED'}</button>
      </article>`;
    }).join('');

    const log = st().log.slice(0, 30).map((e) => {
      const d = new Date(e.t);
      return `<div class="history-row"><div class="history-main"><span class="history-title"><span class="kind-tag">${esc(e.kind)}</span>${esc(e.label)}</span>
        <span class="history-meta">${esc(e.level)} · ${d.toLocaleDateString()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}</span></div></div>`;
    }).join('') || '<div class="empty-state">NO SESSIONS YET</div>';

    $('#main').innerHTML = `
      <div class="hero-card">
        <div class="hero-copy">
          <div class="eyebrow">00 // LANGUAGE LAB · 華語 MANDARIN · TRADITIONAL · TOCFL A2 → B1+</div>
          <h1>SPEAKPACE</h1>
          <p class="hero-desc tabular">FLUENCY = PATTERNS YOU CAN PRODUCE WITHOUT TRANSLATING.<br>
            LOOP PER LEVEL: 01 LEARN → 02 RECOGNIZE → 03 PRODUCE ON THE SPOT → 04 SPRINT</p>
          <div class="hero-cta-row">
            <button class="btn btn-primary btn-lg" id="cta" ${n && !n.done ? '' : 'disabled'}>${n && n.done ? 'ALL LEVELS CLEARED' : n ? `CONTINUE // ${L[n.level].id} ${PHASES.find((p) => p.id === n.phase).label}` : 'START'}</button>
            <button class="btn btn-secondary btn-lg" id="review-cta" ${dueN ? '' : 'disabled'}>${dueN ? `00 REVIEW // ${dueN} DUE` : 'REVIEW // NOTHING DUE'}</button>
            <div class="circuit-meta"><span class="meta-dot"></span><span class="tabular">TODAY: ${today.reps} REPS · ${today.reps ? Math.round((today.ok / today.reps) * 100) : 0}% · STREAK: ${streak()}D</span></div>
          </div>
        </div>
        <div class="hero-index-card">
          <div class="index-header"><span>SPEAKING INDEX</span><span class="badge badge-subtle tabular">CLEARED: ${L.filter(cleared).length}/${L.length}</span></div>
          <div class="index-score-row"><div class="index-score tabular">${Math.round(levelIndex() * 100)}</div>
            <div class="index-delta tabular">AVG PATTERN ACCURACY<br>ACROSS ALL ${L.reduce((a, lv) => a + lv.patterns.length, 0)} PATTERNS</div></div>
          <div class="meta-list tabular device">
            <div class="meta-row"><span>TAIWAN VOICE</span><strong class="${V.canSpeak ? 'status-ok' : 'dim'}">${V.canSpeak ? 'READY' : 'NOT FOUND'}</strong></div>
            <div class="meta-row"><span>SPEECH RECOGNITION</span><strong class="${V.canListen ? 'status-ok' : 'dim'}">${V.canListen ? 'AVAILABLE' : 'NOT IN THIS BROWSER'}</strong></div>
            <label class="meta-row mode-row"><span>ANSWER MODE</span>
              <select id="mode-select">${Object.entries(MODES).map(([k, v]) => `<option value="${k}" ${mode() === k ? 'selected' : ''} ${k === 'mic' && !V.canListen ? 'disabled' : ''}>${v}</option>`).join('')}</select></label>
          </div>
        </div>
      </div>

      <div class="section-head"><h2>LEVELS // 01–${pad2(L.length)}</h2><span class="section-hint tabular">SPRINT ≥ ${PASS * 100}% CLEARS A LEVEL · ENTER: NEXT · SPACE: REVEAL · R: REPLAY · ESC: INDEX</span></div>
      <div class="modules-grid">${cards}</div>

      <div class="telemetry-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>${pad2(L.length + 1)} // WEAK PATTERNS</h3><p class="panel-sub tabular">UNDER 60% OVER YOUR LAST TRIES · DRILL THESE</p></div></div>
          ${weak.length ? `<div class="history-list">${weak.slice(0, 8).map(([lv, i, p, m]) => `
            <div class="history-row"><div class="history-main"><span class="history-title"><span class="frame-chip">${esc(p.frame)}</span>${esc(p.gloss)}</span>
              <span class="history-meta">${lv.id} · ${pct(m)}</span></div>
              <button class="btn btn-ghost btn-sm" data-drill="${i}:${p.id}">DRILL</button></div>`).join('')}</div>`
            : '<div class="empty-state">NO WEAK PATTERNS YET</div>'}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>${pad2(L.length + 2)} // SESSION LOG</h3><p class="panel-sub tabular">ROUNDS · SPRINTS · CLEARS</p></div></div>
          <div class="history-list">${log}</div>
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>${pad2(L.length + 3)} // SETTINGS & DATA</h3><p class="panel-sub tabular">LOCALSTORAGE · SAVED AUTOMATICALLY</p></div></div>
          <div class="meta-list tabular" style="margin-bottom:12px">
            <label class="meta-row toggle-row"><span>SHOW PINYIN</span><input type="checkbox" id="pinyin-toggle" ${st().pinyin ? 'checked' : ''}></label>
            <label class="meta-row toggle-row"><span>FREE ROAM (UNLOCK ALL LEVELS)</span><input type="checkbox" id="roam-toggle" ${st().freeRoam ? 'checked' : ''}></label>
          </div>
          <div class="panel-actions">
            <input type="file" id="import-file" accept=".json,application/json" hidden />
            <button class="btn btn-ghost btn-sm" id="import-btn">IMPORT</button>
            <button class="btn btn-ghost btn-sm" id="export-btn">EXPORT</button>
            <button class="btn btn-ghost btn-sm text-danger" id="reset-btn">RESET</button>
          </div>
        </section>
      </div>`;

    $('#cta').onclick = () => { if (n && !n.done) go('level', { level: n.level, phase: n.phase }); };
    $('#review-cta').onclick = () => go('review');
    $$('[data-level]', $('.modules-grid')).forEach((b) => { b.onclick = () => go('level', { level: +b.dataset.level }); });
    $$('[data-drill]').forEach((b) => { const [i, pid] = b.dataset.drill.split(':'); b.onclick = () => go('level', { level: +i, phase: 'produce', pattern: pid }); });
    $('#mode-select').onchange = (e) => { st().answerMode = e.target.value; S.save(); toast(`ANSWER MODE // ${MODES[e.target.value]}`); };
    $('#pinyin-toggle').onchange = (e) => { st().pinyin = e.target.checked; S.save(); };
    $('#roam-toggle').onchange = (e) => { st().freeRoam = e.target.checked; S.save(); render(); };
    $('#export-btn').onclick = () => {
      const url = URL.createObjectURL(new Blob([S.exportJSON()], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `speakpace-${S.dayKey()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    $('#import-btn').onclick = () => $('#import-file').click();
    $('#import-file').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => { try { S.importJSON(t); toast('IMPORTED'); render(); } catch (err) { toast('IMPORT FAILED // ' + err.message.toUpperCase(), true); } });
    };
    $('#reset-btn').onclick = () => { if (window.confirm('Erase all SPEAKPACE progress? Export first if you want a backup.')) { S.reset(); render(); toast('PROGRESS ERASED', true); } };
  }

  /* ───────────── Level shell ───────────── */
  function renderLevel() {
    const ui = st().ui;
    const lv = L[ui.level];
    $('#main').innerHTML = `
      <div class="level-head">
        <button class="btn btn-ghost btn-sm" data-go="index">← INDEX [ESC]</button>
        <div><div class="eyebrow">${lv.id} // ${lv.band} · ${lv.limit} SECONDS PER ANSWER</div><h2>${esc(lv.code)}</h2></div>
        <div class="phase-tabs">${PHASES.map((p) => `<button class="phase-tab ${ui.phase === p.id ? 'active' : ''}" data-phase="${p.id}">${p.num} ${p.label}</button>`).join('')}</div>
      </div>
      <div id="bench"></div>`;
    $$('[data-phase]').forEach((b) => { b.onclick = () => go('level', { level: ui.level, phase: b.dataset.phase }); });
    if (ui.phase === 'learn') benchLearn(lv);
    else if (ui.phase === 'recognize') benchIntro(lv, 'recognize');
    else if (ui.phase === 'produce') benchIntro(lv, 'produce');
    else benchIntro(lv, 'sprint');
  }

  const sayBtn = (text) => (V.canSpeak ? `<button class="say" data-say="${esc(text)}" title="Play (Taiwan voice)">▶</button>` : '');
  const py = (s) => (st().pinyin ? `<div class="py">${esc(s)}</div>` : '');

  /* ───────────── 01 LEARN ───────────── */
  function benchLearn(lv) {
    const s = S.level(lv.id);
    lv.patterns.forEach((p) => { s.seen[p.id] = true; });
    S.save();
    $('#bench').innerHTML = `
      <p class="prose">Read each frame out loud with its examples. Play them, shadow the rhythm, then press <strong>DRILL</strong> to produce it on the spot.
        ${st().pinyin ? '<span class="dim">Pinyin shows dictionary tones; 一 and 不 change tone in speech.</span>' : ''}</p>
      <div class="modules-grid pattern-grid">${lv.patterns.map((p, k) => `
        <article class="module-card pattern-card">
          <div class="module-top"><span class="module-tag">P${pad2(k + 1)} // ${esc(p.gloss.toUpperCase())}</span><span class="module-best tabular">${pct(mastery(lv, p))}</span></div>
          <div class="frame">${esc(p.frame)}</div>
          <p>${esc(p.note)}</p>
          <div class="examples">${p.ex.map(([zh, pin, en]) => `<div class="ex">${sayBtn(zh)}<div><div class="zh">${esc(zh)}</div>${py(pin)}<div class="en">${esc(en)}</div></div></div>`).join('')}</div>
          <button class="btn btn-secondary btn-full" data-practice="${p.id}">DRILL ${esc(p.frame)} →</button>
        </article>`).join('')}</div>
      <div class="action-row"><button class="btn btn-primary" data-phase-go="recognize">NEXT: 02 RECOGNIZE →</button></div>`;
    $$('[data-practice]').forEach((b) => { b.onclick = () => go('level', { level: st().ui.level, phase: 'produce', pattern: b.dataset.practice }); });
    $$('[data-phase-go]').forEach((b) => { b.onclick = () => go('level', { level: st().ui.level, phase: b.dataset.phaseGo }); });
  }

  /* ───────────── 00 REVIEW ───────────── */
  function renderReview() {
    const due = dueItems();
    const m = mode();
    const later = allItems().filter((it) => { const x = st().items[it.key]; return x && x.n > 0 && !S.isDue(x); }).length;
    $('#main').innerHTML = `
      <div class="level-head">
        <button class="btn btn-ghost btn-sm" data-go="index">← INDEX [ESC]</button>
        <div><div class="eyebrow">ALL LEVELS · SPACED REVIEW</div><h2>00 REVIEW</h2></div>
      </div>
      <div id="bench"><section class="panel round-intro">
        <div class="panel-head"><div><h3>00 // REVIEW</h3><p class="panel-sub tabular">DUE NOW: ${due.length} · SCHEDULED LATER: ${later}</p></div></div>
        <p class="prose">Sentences you practised before come back when they are due. Get one right and it returns after a longer gap
          (${S.INTERVALS.slice(1).join(' → ')} days); miss it and it comes back tomorrow. Up to ${REVIEW_N} per round, most overdue first. The pattern is shown.</p>
        <div class="action-row">
          ${due.length ? '<button class="btn btn-primary btn-lg" data-start="go">START [ENTER]</button>' : '<span class="loop-hint">NOTHING DUE. PRACTISE A LEVEL, OR COME BACK TOMORROW.</span>'}
          <span class="loop-hint">MODE: ${MODES[m]} · <a href="#" data-go="index">CHANGE ON THE INDEX</a></span>
        </div>
      </section></div>`;
    $$('[data-start]').forEach((b) => { b.onclick = () => startReview(); });
  }

  function startReview() {
    const items = shuffle(dueItems().slice(0, REVIEW_N));
    if (!items.length) { toast('NOTHING DUE FOR REVIEW'); renderReview(); return; }
    session = { kind: 'review', lv: null, items, i: 0, results: [], lat: [], state: 'ask' };
    askProduce();
  }

  /* ───────────── Round intro (recognize / produce / sprint) ───────────── */
  function benchIntro(lv, kind) {
    const s = S.level(lv.id);
    const ui = st().ui;
    const m = mode();
    const info = {
      recognize: { title: '02 // RECOGNIZE', text: `${RECOG_N} sentences. Name the pattern each one uses before the bar runs out (8s). LISTEN hides the text so you recognize it by ear.`, stat: `BEST: ${pct(s.recog.best)} · ROUNDS: ${s.recog.runs}` },
      produce: { title: '03 // PRODUCE ON THE SPOT', text: `${PRODUCE_N} English cues, weakest first, plus up to ${MIX_N} due ones from other levels. Say the Chinese with the shown pattern within ${lv.limit}s${m === 'type' ? ' (typing gets double time)' : ''}. Don't translate word by word: reach for the frame.`, stat: `PATTERNS ≥80%: ${mastered(lv)}/${lv.patterns.length}` },
      sprint: { title: '04 // SPRINT', text: `${lv.patterns.length * SPRINT_PER_PATTERN} mixed cues, no pattern hints, ${lv.limit}s each. ${PASS * 100}% or better clears ${lv.id}${L[L.indexOf(lv) + 1] ? ` and unlocks ${L[L.indexOf(lv) + 1].id}` : ''}.`, stat: `BEST: ${pct(s.sprint.best)} · ${s.sprint.cleared ? '<span class="status-ok">CLEARED</span>' : 'NOT CLEARED'}` }
    }[kind];
    const filter = kind === 'produce' ? `<div class="chips"><button class="chip ${!ui.pattern ? 'active' : ''}" data-pat="">ALL PATTERNS</button>${lv.patterns.map((p) =>
      `<button class="chip ${ui.pattern === p.id ? 'active' : ''}" data-pat="${p.id}">${esc(p.frame)} <span class="tabular">${pct(mastery(lv, p))}</span></button>`).join('')}</div>` : '';
    $('#bench').innerHTML = `
      <section class="panel round-intro">
        <div class="panel-head"><div><h3>${info.title}</h3><p class="panel-sub tabular">${info.stat}</p></div></div>
        <p class="prose">${info.text}</p>
        ${filter}
        <div class="action-row">
          ${kind === 'recognize' ? `<button class="btn btn-primary btn-lg" data-start="read">START // READ</button>
            <button class="btn btn-secondary btn-lg" data-start="listen" ${V.canSpeak ? '' : 'disabled title="No Mandarin voice found on this device"'}>START // LISTEN</button>`
            : `<button class="btn btn-primary btn-lg" data-start="go">START [ENTER]</button>`}
          ${kind !== 'recognize' ? `<span class="loop-hint">MODE: ${MODES[m]} · <a href="#" data-go="index">CHANGE ON THE INDEX</a></span>` : ''}
        </div>
      </section>`;
    $$('[data-pat]').forEach((b) => { b.onclick = () => { st().ui.pattern = b.dataset.pat || null; S.save(); benchIntro(lv, kind); }; });
    $$('[data-start]').forEach((b) => { b.onclick = () => (kind === 'recognize' ? startRecognize(lv, b.dataset.start === 'listen') : startProduce(lv, kind)); });
  }

  /* ───────────── Timer bar ───────────── */
  function startTimer(seconds, onExpire) {
    if (timer) cancelAnimationFrame(timer.raf);
    const t0 = performance.now(), end = t0 + seconds * 1000;
    timer = { t0, end, raf: 0, stopped: false };
    const tick = () => {
      if (!timer || timer.stopped) return;
      const left = Math.max(0, end - performance.now());
      const bar = $('#tbar');
      if (bar) { bar.style.width = (left / (seconds * 1000)) * 100 + '%'; bar.classList.toggle('low', left < 2500); }
      const lab = $('#tleft');
      if (lab) lab.textContent = (left / 1000).toFixed(1) + 'S';
      if (left <= 0) { timer.stopped = true; onExpire(); return; }
      timer.raf = requestAnimationFrame(tick);
    };
    timer.raf = requestAnimationFrame(tick);
    return t0;
  }
  const stopTimer = () => { if (timer) { timer.stopped = true; cancelAnimationFrame(timer.raf); } };
  const timerHTML = () => `<div class="tbar-wrap"><div class="tbar" id="tbar"></div></div><div class="tleft tabular" id="tleft"></div>`;

  /* ───────────── 02 RECOGNIZE ───────────── */
  function startRecognize(lv, listen) {
    const pool = [];
    lv.patterns.forEach((p) => {
      p.ex.forEach(([zh, pin, en]) => pool.push({ p, zh, py: pin, en }));
      p.drills.forEach(([en, zh, pin]) => pool.push({ p, zh, py: pin, en }));
    });
    const items = shuffle(pool).slice(0, RECOG_N).map((it) => {
      const others = shuffle(lv.patterns.filter((q) => q !== it.p && !G.usesPattern(it.zh, q))).slice(0, 3);
      return Object.assign(it, { opts: shuffle([it.p].concat(others)) });
    });
    session = { kind: 'recognize', lv, listen, items, i: 0, results: [], state: 'ask' };
    askRecognize();
  }

  function askRecognize() {
    const s = session, it = s.items[s.i];
    s.state = 'ask';
    $('#bench').innerHTML = `
      <section class="panel drill-card">
        <div class="drill-top tabular"><span>02 // RECOGNIZE · ${s.i + 1}/${s.items.length}</span><span>${s.listen ? 'LISTEN' : 'READ'} · ${s.results.filter(Boolean).length} CORRECT</span></div>
        ${timerHTML()}
        <div class="cue-zh ${s.listen ? 'hidden-text' : ''}" id="cue">${s.listen ? '<span class="dim">LISTENING… [R] TO REPLAY</span>' : esc(it.zh)}</div>
        <div class="q-label">WHICH PATTERN IS THIS?</div>
        <div class="opt-grid">${it.opts.map((p, k) => `<button class="opt-btn" data-opt="${k}"><span class="kbd">${k + 1}</span>${esc(p.frame)}<small>${esc(p.gloss)}</small></button>`).join('')}</div>
        <div id="verdict"></div>
      </section>`;
    if (s.listen) V.speak(it.zh);
    s.t0 = startTimer(8, () => answerRecognize(-1));
    $$('[data-opt]').forEach((b) => { b.onclick = () => answerRecognize(+b.dataset.opt); });
  }

  function answerRecognize(k) {
    const s = session;
    if (!s || s.state !== 'ask') return;
    stopTimer();
    const it = s.items[s.i];
    const ok = k >= 0 && it.opts[k] === it.p;
    s.results.push(ok);
    s.state = 'result';
    $$('[data-opt]').forEach((b, j) => { b.disabled = true; if (it.opts[j] === it.p) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
    $('#cue').classList.remove('hidden-text');
    $('#cue').innerHTML = `${sayBtn(it.zh)}<span>${esc(it.zh)}</span>`;
    $('#verdict').innerHTML = `<div class="verdict ${ok ? 'ok' : 'bad'}">${ok ? '✓ CORRECT' : k < 0 ? '✕ TOO SLOW' : '✕ NOT THAT ONE'} · ${esc(it.p.frame)}: ${esc(it.p.gloss)}</div>
      ${py(it.py)}<div class="en">${esc(it.en)}</div>
      <div class="action-row"><button class="btn btn-primary" id="next">${s.i + 1 < s.items.length ? 'NEXT [ENTER]' : 'FINISH [ENTER]'}</button></div>`;
    $('#next').onclick = nextRecognize;
    bindSay();
    if (ok) setTimeout(() => { if (session === s && s.state === 'result') nextRecognize(); }, 1100);
  }

  function nextRecognize() {
    const s = session;
    if (!s || s.state !== 'result') return;
    s.i++;
    if (s.i < s.items.length) { askRecognize(); return; }
    const score = s.results.filter(Boolean).length / s.items.length;
    const ls = S.level(s.lv.id);
    ls.recog.runs++;
    ls.recog.best = Math.max(ls.recog.best || 0, score);
    S.log('RECOGNIZE', s.lv.id, `${Math.round(score * 100)}% · ${s.listen ? 'by ear' : 'reading'}`);
    S.save();
    finishScreen(s, score, 'recognize');
  }

  /* ───────────── 03 PRODUCE / 04 SPRINT ───────────── */
  function startProduce(lv, kind) {
    let items = [];
    lv.patterns.forEach((p) => p.drills.forEach((d, k) => items.push({ lv, p, d, k, key: key(lv, p, k) })));
    if (kind === 'produce') {
      const pid = st().ui.pattern;
      if (pid) items = items.filter((it) => it.p.id === pid);
      // weakest first: never tried, then lowest recent accuracy; shuffle within ties
      const score = (it) => { const x = st().items[it.key]; return x ? x.last.filter(Boolean).length / x.last.length : -1; };
      items = shuffle(items).sort((a, b) => score(a) - score(b)).slice(0, PRODUCE_N);
      if (!pid) items = items.concat(dueItems(lv).slice(0, MIX_N).map((it) => Object.assign({ review: true }, it)));
      items = shuffle(items);
    } else {
      items = shuffle(lv.patterns.flatMap((p) => shuffle(items.filter((it) => it.p === p)).slice(0, SPRINT_PER_PATTERN)));
    }
    session = { kind, lv, items, i: 0, results: [], lat: [], state: 'ask' };
    askProduce();
  }

  function askProduce() {
    const s = session, it = s.items[s.i], m = mode();
    const limit = (it.lv || s.lv).limit * (m === 'type' ? 2 : 1);
    const tag = s.kind === 'review' || it.review ? `<div class="review-tag tabular">REVIEW · ${it.lv.id} ${esc(it.lv.band)}</div>` : '';
    s.state = 'ask';
    s.heard = null;
    s.spokeAt = null;
    $('#bench').innerHTML = `
      <section class="panel drill-card">
        <div class="drill-top tabular"><span>${s.kind === 'sprint' ? '04 // SPRINT' : s.kind === 'review' ? '00 // REVIEW' : '03 // PRODUCE'} · ${s.i + 1}/${s.items.length}</span><span>${MODES[m].split(' · ')[0]} · ${s.results.filter(Boolean).length} CORRECT</span></div>
        ${timerHTML()}
        ${tag}
        <div class="cue-en">${esc(it.d[0])}</div>
        ${s.kind !== 'sprint' ? `<div class="cue-frame">USE: <strong>${esc(it.p.frame)}</strong> <span class="dim">${esc(it.p.gloss)}</span></div>` : '<div class="cue-frame dim">NO HINT · PICK THE PATTERN YOURSELF</div>'}
        <div id="answer-zone">${m === 'mic' ? `<div class="mic-state" id="mic"><span class="mic-dot"></span><span id="mic-text">LISTENING… SPEAK NOW</span></div>`
          : m === 'type' ? `<input class="type-input" id="typed" autocomplete="off" lang="zh-Hant" placeholder="輸入中文，按 ENTER">`
          : `<div class="self-hint">SAY IT OUT LOUD, THEN <button class="btn btn-secondary btn-sm" id="reveal">REVEAL [SPACE]</button></div>`}</div>
        <div id="verdict"></div>
      </section>`;
    s.t0 = startTimer(limit, () => onTimeout());
    if (m === 'mic') {
      V.listen({
        onStart: () => { if (session === s && !s.spokeAt) { s.spokeAt = performance.now(); const t = $('#mic-text'); if (t) t.textContent = 'HEARING YOU…'; } },
        onInterim: (txt) => { const t = $('#mic-text'); if (t && session === s && s.state === 'ask') t.textContent = txt; },
        onDone: ({ texts, error }) => {
          if (session !== s || s.state !== 'ask') return;
          if (texts.length) { gradeProduce(texts); return; }
          if (error === 'not-allowed' || error === 'service-not-allowed') { st().answerMode = 'self'; S.save(); toast('MICROPHONE BLOCKED // SWITCHED TO SELF-CHECK MODE', true); stopTimer(); askProduce(); return; }
          if (error === 'network' || error === 'unsupported' || error === 'start-failed') { st().answerMode = 'self'; S.save(); toast('SPEECH SERVICE UNAVAILABLE // SWITCHED TO SELF-CHECK MODE', true); stopTimer(); askProduce(); return; }
          // no speech yet: keep listening until the timer runs out
          if (timer && !timer.stopped) setTimeout(() => { if (session === s && s.state === 'ask') askAgainListening(s); }, 50);
        }
      });
    } else if (m === 'type') {
      const inp = $('#typed');
      inp.focus();
      inp.onkeydown = (e) => {
        if (e.key !== 'Enter' || e.isComposing) return;
        e.preventDefault();
        e.stopPropagation(); // this Enter submits; it must not also reach the page's "next" shortcut
        if (inp.value.trim()) { s.spokeAt = performance.now(); gradeProduce([inp.value]); }
      };
    } else {
      $('#reveal').onclick = () => selfReveal();
    }
  }

  // Recognition ended without speech but time remains: start listening again for the rest of the window.
  function askAgainListening(s) {
    V.listen({
      onStart: () => { if (session === s && !s.spokeAt) s.spokeAt = performance.now(); },
      onInterim: (txt) => { const t = $('#mic-text'); if (t && session === s && s.state === 'ask') t.textContent = txt; },
      onDone: ({ texts }) => {
        if (session !== s || s.state !== 'ask') return;
        if (texts.length) gradeProduce(texts);
        else if (timer && !timer.stopped) setTimeout(() => { if (session === s && s.state === 'ask') askAgainListening(s); }, 50);
      }
    });
  }

  function onTimeout() {
    const s = session;
    if (!s || s.state !== 'ask') return;
    if (mode() === 'mic' && s.spokeAt) {
      // they started speaking in time: give the recognizer a moment to finish the sentence
      setTimeout(() => { if (session === s && s.state === 'ask') { V.stop(); setTimeout(() => { if (session === s && s.state === 'ask') showResult(false, { reason: 'NOT HEARD CLEARLY' }); }, 1500); } }, 2500);
      return;
    }
    V.stop();
    if (mode() === 'self') { selfReveal(true); return; }
    showResult(false, { reason: "TIME'S UP" });
  }

  function gradeProduce(texts) {
    const s = session, it = s.items[s.i];
    stopTimer();
    V.stop();
    let best = null;
    texts.forEach((t) => { const g = G.grade(t, it.d, it.p); if (!best || g.ok > best.ok || (g.ok === best.ok && g.sim > best.sim)) best = Object.assign({ said: t }, g); });
    const reason = best.ok ? null : !best.pattern ? `PATTERN MISSING: NEEDS ${it.p.frame}` : 'PATTERN OK, BUT THE SENTENCE IS DIFFERENT';
    showResult(best.ok, { said: best.said, reason, canOverride: !best.ok });
  }

  function selfReveal(late) {
    const s = session;
    if (!s || s.state !== 'ask') return;
    stopTimer();
    s.spokeAt = s.spokeAt || performance.now();
    s.state = 'self';
    const it = s.items[s.i];
    $('#answer-zone').innerHTML = '';
    $('#verdict').innerHTML = `${answerHTML(it)}
      ${late ? `<div class="verdict bad">✕ TIME'S UP · ON THE SPOT MEANS INSIDE THE WINDOW</div>
        <div class="action-row"><button class="btn btn-primary" id="self-no">NEXT [ENTER]</button></div>`
      : `<div class="q-label">DID YOU SAY IT (PATTERN + MEANING)?</div>
        <div class="action-row"><button class="btn btn-ok" id="self-yes">✓ YES [1]</button><button class="btn btn-secondary" id="self-no">✕ NO [2]</button></div>`}`;
    bindSay();
    if ($('#self-yes')) $('#self-yes').onclick = () => commitProduce(true);
    $('#self-no').onclick = () => commitProduce(false);
  }

  const answerHTML = (it) => `<div class="answer">${sayBtn(it.d[1])}<div><div class="zh">${esc(it.d[1])}</div>${py(it.d[2])}</div></div>`;

  function showResult(ok, { said, reason, canOverride }) {
    const s = session, it = s.items[s.i];
    s.state = 'graded';
    s.ok = ok;
    const ms = s.spokeAt ? s.spokeAt - s.t0 : null;
    $('#answer-zone').innerHTML = said != null ? `<div class="said"><span class="dim">YOU SAID</span> ${esc(said)}</div>` : '';
    $('#verdict').innerHTML = `
      <div class="verdict ${ok ? 'ok' : 'bad'}">${ok ? '✓ CORRECT' : '✕ ' + esc(reason)}${ms != null ? ` · STARTED AFTER ${(ms / 1000).toFixed(1)}S` : ''}</div>
      ${answerHTML(it)}
      <div class="action-row">
        <button class="btn btn-primary" id="next">${s.i + 1 < s.items.length ? 'NEXT [ENTER]' : 'FINISH [ENTER]'}</button>
        ${canOverride ? '<button class="btn btn-ghost" id="override" title="The recognizer misheard you">I SAID IT RIGHT</button>' : ''}
        <button class="btn btn-ghost" id="retry" title="Try this cue again (not scored)">SAY IT AGAIN</button>
      </div>`;
    bindSay();
    if (!ok && V.canSpeak) V.speak(it.d[1]);
    $('#next').onclick = () => commitProduce(s.ok);
    if ($('#override')) $('#override').onclick = () => { s.ok = true; $('#verdict .verdict').className = 'verdict ok'; $('#verdict .verdict').textContent = '✓ COUNTED AS CORRECT (YOUR CALL)'; $('#override').remove(); };
    $('#retry').onclick = () => { if (mode() === 'mic') practiceAgain(it); };
    if (mode() !== 'mic') $('#retry').remove();
  }

  // Unscored repeat: listen once more and show what was heard (shadowing the correct answer).
  function practiceAgain(it) {
    const zone = $('#answer-zone');
    zone.innerHTML = `<div class="mic-state"><span class="mic-dot"></span><span id="mic-text">SAY IT AGAIN…</span></div>`;
    V.listen({
      onInterim: (t) => { const el = $('#mic-text'); if (el) el.textContent = t; },
      onDone: ({ texts }) => {
        const g = texts.length ? G.grade(texts[0], it.d, it.p) : null;
        zone.innerHTML = `<div class="said"><span class="dim">AGAIN (NOT SCORED)</span> ${esc(texts[0] || '—')} <span class="${g && g.ok ? 'status-ok' : 'dim'}">${g ? (g.ok ? '✓' : Math.round(g.sim * 100) + '% MATCH') : ''}</span></div>`;
      }
    });
  }

  function commitProduce(ok) {
    const s = session;
    if (!s || (s.state !== 'graded' && s.state !== 'self')) return;
    const it = s.items[s.i];
    const ms = s.spokeAt ? s.spokeAt - s.t0 : null;
    S.record(it.key, ok, ms);
    s.results.push(ok);
    if (ms != null && ok) s.lat.push(ms);
    S.save();
    s.i++;
    if (s.i < s.items.length) { askProduce(); return; }
    const score = s.results.filter(Boolean).length / s.items.length;
    const lv = s.lv;
    if (s.kind === 'review') {
      S.log('REVIEW', 'ALL', `${s.results.filter(Boolean).length}/${s.items.length}`);
    } else if (s.kind === 'sprint') {
      const ls = S.level(lv.id);
      ls.sprint.runs++;
      ls.sprint.best = Math.max(ls.sprint.best || 0, score);
      const first = score >= PASS && !ls.sprint.cleared;
      if (score >= PASS) ls.sprint.cleared = true;
      S.log('SPRINT', lv.id, `${Math.round(score * 100)}%${first ? ' · LEVEL CLEARED' : ''}`);
      if (first) toast(L[L.indexOf(lv) + 1] ? `${lv.id} CLEARED // ${L[L.indexOf(lv) + 1].id} UNLOCKED` : 'ALL LEVELS CLEARED');
    } else {
      S.log('PRODUCE', lv.id, `${s.results.filter(Boolean).length}/${s.items.length}${st().ui.pattern ? ' · ' + lv.patterns.find((p) => p.id === st().ui.pattern).frame : ''}`);
    }
    S.save();
    finishScreen(s, score, s.kind);
  }

  function finishScreen(s, score, kind) {
    const lv = s.lv;
    const avg = s.lat && s.lat.length ? s.lat.reduce((a, b) => a + b, 0) / s.lat.length / 1000 : null;
    const passed = kind === 'sprint' && score >= PASS;
    const nextLv = lv ? L[L.indexOf(lv) + 1] : null;
    const missed = kind !== 'recognize' ? s.items.filter((_, k) => !s.results[k]) : [];
    session = { kind: 'done', lv };
    $('#bench').innerHTML = `
      <section class="panel drill-card done-card">
        <div class="drill-top tabular"><span>${kind.toUpperCase()} COMPLETE</span><span>${lv ? lv.id : 'ALL LEVELS'}</span></div>
        <div class="big-score tabular ${score >= PASS ? 'status-ok' : ''}">${Math.round(score * 100)}%</div>
        <p class="prose tabular">${s.results.filter(Boolean).length}/${s.results.length} CORRECT${avg != null ? ` · AVG START ${avg.toFixed(1)}S` : ''}
          ${kind === 'sprint' ? (passed ? ` · ${lv.id} CLEARED` : ` · NEED ${PASS * 100}% TO CLEAR`) : ''}</p>
        ${passed ? `<div class="unlock-banner"><span>${lv.id} CLEARED${nextLv ? ` // ${nextLv.id} UNLOCKED` : ' // ALL LEVELS DONE'}</span>${nextLv ? `<button class="btn btn-ok btn-sm" id="to-next">ENTER ${nextLv.id} →</button>` : ''}</div>` : ''}
        ${missed.length ? `<div class="q-label">REVIEW WHAT YOU MISSED (PLAY AND SHADOW EACH ONE)</div><div class="missed">${missed.map((it) => `
          <div class="answer">${sayBtn(it.d[1])}<div><div class="en">${esc(it.d[0])}</div><div class="zh">${esc(it.d[1])}</div>${py(it.d[2])}</div></div>`).join('')}</div>` : ''}
        <div class="action-row">
          <button class="btn btn-primary" id="again">AGAIN [ENTER]</button>
          ${kind === 'recognize' ? '<button class="btn btn-secondary" data-phase-go="produce">03 PRODUCE →</button>' : ''}
          ${kind === 'produce' ? '<button class="btn btn-secondary" data-phase-go="sprint">04 SPRINT →</button>' : ''}
          <button class="btn btn-ghost" data-go="index">INDEX</button>
        </div>
      </section>`;
    bindSay();
    $('#again').onclick = () => (kind === 'review' ? startReview() : kind === 'recognize' ? startRecognize(lv, s.listen) : startProduce(lv, kind));
    if ($('#to-next')) $('#to-next').onclick = () => go('level', { level: L.indexOf(lv) + 1 });
    $$('[data-phase-go]').forEach((b) => { b.onclick = () => go('level', { level: L.indexOf(lv), phase: b.dataset.phaseGo }); });
    renderNavOnly();
  }

  function renderNavOnly() {
    const ui = st().ui;
    $('#topbar-nav').innerHTML = `<button class="nav-pill" data-go="index">00 INDEX</button>` +
      L.map((lv, i) => `<button class="nav-pill ${ui.level === i ? 'active' : ''} ${unlocked(i) ? '' : 'locked'} ${cleared(lv) ? 'cleared' : ''}" data-level="${i}">${lv.id} ${lv.band}</button>`).join('');
  }

  function bindSay() { $$('[data-say]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); V.speak(b.dataset.say); }; }); }

  /* ───────────── Global input ───────────── */
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go('index'); return; }
    const lvb = e.target.closest('#topbar-nav [data-level]');
    if (lvb) go('level', { level: +lvb.dataset.level });
    const say = e.target.closest('[data-say]');
    if (say && !say.onclick) V.speak(say.dataset.say);
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT' || (e.target.tagName === 'INPUT' && e.target.id !== 'typed')) return;
    if (e.key === 'Escape') { go('index'); return; }
    const s = session;
    if (!s) {
      if (e.key === 'Enter' && $('[data-start="go"]')) { e.preventDefault(); $('[data-start="go"]').click(); }
      return;
    }
    if (e.target.id === 'typed' && e.key !== 'Enter') return;
    if (s.kind === 'recognize') {
      if (s.state === 'ask' && /^[1-4]$/.test(e.key)) answerRecognize(+e.key - 1);
      else if (s.state === 'result' && e.key === 'Enter') { e.preventDefault(); nextRecognize(); }
      else if ((e.key === 'r' || e.key === 'R') && s.listen) V.speak(s.items[s.i].zh);
    } else if (s.kind === 'produce' || s.kind === 'sprint' || s.kind === 'review') {
      if (s.state === 'ask' && e.key === ' ' && mode() === 'self') { e.preventDefault(); selfReveal(); }
      else if (s.state === 'self' && e.key === '1' && $('#self-yes')) commitProduce(true);
      else if (s.state === 'self' && (e.key === '2' || (e.key === 'Enter' && !$('#self-yes')))) { e.preventDefault(); commitProduce(false); }
      else if (s.state === 'graded' && e.key === 'Enter') { e.preventDefault(); commitProduce(s.ok); }
      else if ((e.key === 'r' || e.key === 'R') && s.state !== 'ask') V.speak(s.items[s.i].d[1]);
    } else if (s.kind === 'done' && e.key === 'Enter' && $('#again')) { e.preventDefault(); $('#again').click(); }
  });

  window.addEventListener('sp-voices', () => { if (st().ui.view !== 'level') render(); });
  $('#brand-home').onclick = () => go('index');
  render();
})();
