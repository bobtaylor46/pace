/* EXAMLAB // ENGINE. Subject-agnostic: it drills whatever packs (packs/*.js) put in window.EXAM_PACKS.
 *
 * Adaptive model. Every topic has a rating R (0–100, starts at 20). A drill question is generated at
 * difficulty d = R + 4: always a little above your current level. After the answer:
 *   expected p = 1 / (1 + 10^((d − R − 15) / 30))   (≈ 0.70 for a question 4 above you)
 *   right: R += K·(1 − p)    wrong: R −= K·p        K = 24 for a topic's first 6 answers, then 10;
 *   a run of right answers in the same topic multiplies K on the next right one (×1.5, ×2 … up to ×3).
 * So R climbs while you get more than ~70% of the slightly-harder questions right, and settles where
 * the challenge holds you at about 70%: hard enough to learn, easy enough to keep going.
 * Readiness = the mean rating over ALL topics (an unseen topic counts 0), so it also measures coverage.
 *
 * Storage (localStorage 'examlab.v1'): { packs: { <id>: { topics: { <topicId>: { r, n, c, last, seen } },
 *   log: [{ t, topic, d, ok, m }], ready, name, match, examDate } }, ui: { pack, focus: { <packId>: [unitIds] } } }
 *
 * Minilabs. Each pack is one exam subject's minilab; the SUBJECTS screen lists them all, and saves an entry for
 * each (even undrilled, at readiness 0) so the hub counts every subject.
 * shared/labs.js (PACE_EXAM.coverage) turns this into the hub's KNOWLEDGE score. */
(function () {
  'use strict';
  const KEY = 'examlab.v1', START = 20, STEP = 4, MOCK_N = 20, LOG_MAX = 4000;
  const PACKS = window.EXAM_PACKS || [];
  const EK = window.EK;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = EK.esc;
  const clamp = (x) => Math.max(0, Math.min(100, x));

  let data = load();
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.packs) { d.ui = d.ui || {}; return d; } } catch (e) { /* fresh */ }
    return { packs: {}, ui: {} };
  }
  const save = () => { if (pack) { pd().ready = readiness(); pd().name = pack.name; pd().match = pack.match || [pack.name]; } try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { toast('COULD NOT SAVE', true); } };
  function toast(msg, err) {
    const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : '');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), 1800);
  }

  let pack = PACKS.find((p) => p.id === data.ui.pack) || PACKS[0];
  const pdOf = (p) => data.packs[p.id] || { topics: {}, log: [] };
  const readinessOf = (p) => { const t = pdOf(p).topics; return Math.round(p.topics.reduce((s, x) => s + (t[x.id] && t[x.id].n ? t[x.id].r : 0), 0) / p.topics.length); };
  if (data.ui.examDate && pack) { const d0 = (data.packs[pack.id] = data.packs[pack.id] || { topics: {}, log: [] }); if (!d0.examDate) d0.examDate = data.ui.examDate; delete data.ui.examDate; } // exam dates are per subject now
  const pd = () => (data.packs[pack.id] = data.packs[pack.id] || { topics: {}, log: [] });
  const ts = (id) => pd().topics[id] || { r: START, n: 0, c: 0, last: 0, seen: false };
  const setTs = (id, v) => { pd().topics[id] = v; };
  const unitOf = (t) => pack.units.find((u) => u.id === t.unit);
  const topicById = (id) => pack.topics.find((t) => t.id === id);
  const readiness = () => Math.round(pack.topics.reduce((s, t) => s + (pd().topics[t.id] && pd().topics[t.id].n ? ts(t.id).r : 0), 0) / pack.topics.length);
  const unitScore = (u) => { const tt = pack.topics.filter((t) => t.unit === u.id); return Math.round(tt.reduce((s, t) => s + (ts(t.id).n ? ts(t.id).r : 0), 0) / tt.length); };
  const focus = () => { const f = (data.ui.focus || {})[pack.id]; return f && f.length ? f : pack.units.map((u) => u.id); };

  function rate(id, d, ok, k) {
    const s = Object.assign({}, ts(id));
    const p = 1 / (1 + Math.pow(10, (d - s.r - 15) / 30));
    // A run of right answers in a topic speeds the climb (×1.5, ×2 … up to ×3), so topics you already know clear fast.
    const K = (k || 1) * (s.n < 6 ? 24 : 10) * (ok ? Math.min(3, 1 + 0.5 * (s.st || 0)) : 1);
    const before = s.r;
    s.r = clamp(ok ? s.r + K * (1 - p) : s.r - K * p);
    s.n++; if (ok) s.c++; s.st = ok ? (s.st || 0) + 1 : 0; s.last = Date.now(); s.seen = true;
    setTs(id, s);
    pd().log.push({ t: Date.now(), topic: id, d: Math.round(d), ok: ok ? 1 : 0 });
    if (pd().log.length > LOG_MAX) pd().log.splice(0, pd().log.length - LOG_MAX);
    return s.r - before;
  }

  /* Every single answer goes to the shared log (shared/pace-log.js); part is the subject and topic. */
  function logAnswer(q, picked, ms, mocked) {
    const text = (html) => { const el = document.createElement('div'); el.innerHTML = html; return el.textContent; };
    window.PaceLog.add('examlab', `${pack.id}/${q.topic.id}`, picked === q.ans, ms, text(q.q), picked == null ? '(blank)' : q.work ? '' : q.opts[picked], mocked ? { d: Math.round(q.d), mock: true } : { d: Math.round(q.d) });
  }

  /* Smart drill: weakest and most neglected topics first, new topics in course order, never the same twice in a row. */
  function pickTopic(lastId, only) {
    const pool = only ? [only] : pack.topics.filter((t) => focus().includes(t.unit));
    if (pool.length === 1) return pool[0];
    const firstNew = pool.find((t) => !ts(t.id).n);
    let best = null, bestScore = -1;
    pool.forEach((t) => {
      if (t.id === lastId) return;
      const s = ts(t.id), days = s.last ? (Date.now() - s.last) / 864e5 : 0;
      let score = 100 - s.r + Math.min(30, days * 6) + Math.random() * 25;
      if (!s.n) score = t === firstNew ? 140 : 20 + Math.random() * 20;
      else if (s.n - s.c > s.c) score += 15;
      if (score > bestScore) { best = t; bestScore = score; }
    });
    return best;
  }

  function makeQ(topic, d) {
    for (let i = 0; i < 6; i++) {
      try {
        const g = topic.gen(d);
        if (g.work) return { topic, d, q: g.q, fig: g.fig || '', work: g.work, ws: window.EKWork.init(g.work), opts: [], ans: 0, why: g.why || '' };
        const wrong = [...new Set(g.w.map(String))].filter((x) => x !== String(g.a)).slice(0, 3);
        if (wrong.length < 3) continue;
        const opts = EK.shuffle([String(g.a)].concat(wrong));
        return { topic, d, q: g.q, fig: g.fig || '', opts, ans: opts.indexOf(String(g.a)), why: g.why || '', code: !!g.codeOptions, padPreset: g.pad || null };
      } catch (e) { console.error(topic.id, e); }
    }
    return null;
  }

  /* ── views ── */
  const main = () => $('#main');
  let view = 'subjects', drill = null, mock = null;

  function nav() {
    const items = [['subjects', 'SUBJECTS']].concat(pack ? [['home', pack.short || pack.name], ['learn', 'LEARN'], ['drill', 'DRILL'], ['mock', 'MOCK EXAM']] : []); // no subjects yet: only this screen
    $('#topbar-nav').innerHTML = items.map(([id, label]) => `<button class="nav-pill${view === id ? ' active' : ''}" data-nav="${id}">${label}</button>`).join('');
  }
  function go(v) { stopAllAnims(); stopDemos(); view = v; nav(); render(); window.scrollTo(0, 0); }
  function render() {
    if (view === 'subjects' || !pack) return renderSubjects();
    if (view === 'drill') return renderDrill();
    if (view === 'learn') return renderLearn();
    if (view === 'mock') return renderMock();
    renderHome();
  }

  const bar = (v) => `<span class="el-bar"><i style="width:${Math.round(v)}%"></i></span>`;
  const daysTo = (iso) => { if (!iso) return null; const d = new Date(iso + 'T00:00:00'), t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((d - t) / 864e5); };
  const daysLeft = () => daysTo(pd().examDate);

  function renderSubjects() {
    // Re-rate every started minilab from its topics (a pack may have gained topics since), so the hub stays in step.
    let changed = false;
    PACKS.forEach((p) => { if (!data.packs[p.id]) { data.packs[p.id] = { topics: {}, log: [] }; changed = true; } const d = data.packs[p.id], r = readinessOf(p); if (d.ready !== r || !d.match) { d.ready = r; d.name = p.name; d.match = p.match || [p.name]; changed = true; } });
    if (changed) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* shown on the next save */ } }
    const E = window.PACE_EXAM, cov = E ? E.coverage(data) : { total: 0, drilled: 0, score: null };
    const cards = PACKS.map((p) => {
      const r = readinessOf(p), q = pdOf(p).log.length, left = daysTo(pdOf(p).examDate);
      return `<div class="panel el-subj">
        <div class="el-subj-top"><span class="hud-label">${esc(p.course || 'EXAM')}</span></div>
        <h3>${esc(p.name)}</h3>
        <div class="el-big"><strong class="tabular">${r}</strong><span>/ 100 READY</span></div>
        ${bar(r)}
        <div class="el-sub">${q} QUESTIONS · ${p.topics.length} TOPICS${left != null ? ` · ${left < 0 ? 'EXAM PAST' : left === 0 ? 'EXAM TODAY' : `${left} DAY${left === 1 ? '' : 'S'} TO EXAM`}` : ''}</div>
        <div class="el-actions"><button class="btn btn-primary" data-drillpack="${p.id}">DRILL</button><button class="btn btn-ghost" data-learnpack="${p.id}">LEARN</button><button class="btn btn-ghost" data-open="${p.id}">OPEN</button></div>
      </div>`;
    });
    main().innerHTML = `<section class="view el">
      <div class="el-head el-head-cut">
       <div>
        <div class="eyebrow">EXAMLAB // SUBJECTS</div>
        <h1>EXAMLAB<span class="el-dot">.</span></h1>
        <p class="hero-desc">One minilab per exam subject. Every subject counts toward KNOWLEDGE on the hub, and an undrilled one counts as 0. To add a subject, send Claude its slides and a practice paper.</p>
       </div>
       <div class="cut" aria-hidden="true"></div>
      </div>
      <div class="el-stats el-stats3">
        <div class="panel el-stat"><strong class="tabular">${cov.total ? `${cov.drilled}/${cov.total}` : '—'}</strong><span>SUBJECTS DRILLED</span></div>
        <div class="panel el-stat"><strong class="tabular">${cov.score == null ? '—' : cov.score}</strong><span>EXAM READINESS · ALL SUBJECTS</span></div>
        <div class="panel el-stat"><strong class="tabular">${PACKS.length}</strong><span>MINILAB${PACKS.length === 1 ? '' : 'S'} BUILT</span></div>
      </div>
      ${cards.length ? `<div class="el-subjects">${cards.join('')}</div>` : '<div class="empty-state">NO SUBJECTS YET // SEND CLAUDE WHAT YOU ARE LEARNING TO ADD THE FIRST ONE</div>'}
    </section>`;
  }

  function renderHome() {
    const R = readiness(), log = pd().log, recent = log.slice(-100), acc = recent.length ? Math.round((100 * recent.filter((x) => x.ok).length) / recent.length) : null;
    const left = daysLeft(), f = focus(), seenN = pack.topics.filter((t) => ts(t.id).n).length;
    main().innerHTML = `
      <section class="view el">
        <div class="el-head">
          <div class="eyebrow">EXAMLAB // ${esc(pack.course || 'EXAM PREP')}</div>
          <h1>${esc(pack.name)}<span class="el-dot">.</span></h1>
          <p class="hero-desc">${esc(pack.blurb || '')} Every question is generated fresh at your level + ${STEP}, so it is always a little harder than what you can already do.</p>
        </div>
        <div class="el-top">
          <div class="panel el-ready">
            <div class="hud-label">EXAM READINESS</div>
            <div class="el-big"><strong class="tabular">${R}</strong><span>/ 100</span></div>
            ${bar(R)}
            <div class="el-sub">${seenN} of ${pack.topics.length} topics started · unseen topics count as 0</div>
            <div class="el-actions">
              <button class="btn btn-primary btn-lg" data-go="drill">START SMART DRILL</button>
              <button class="btn btn-ghost" data-go="mock">MOCK EXAM · ${MOCK_N} Q</button>
            </div>
          </div>
          <div class="el-stats">
            <div class="panel el-stat"><strong class="tabular">${log.length}</strong><span>QUESTIONS ANSWERED</span></div>
            <div class="panel el-stat"><strong class="tabular">${acc == null ? '—' : acc + '%'}</strong><span>ACCURACY · LAST 100</span></div>
            <div class="panel el-stat"><strong class="tabular">${left == null ? '—' : left < 0 ? 'PAST' : left}</strong><span>${left == null ? 'DAYS TO EXAM' : left === 1 ? 'DAY TO EXAM' : 'DAYS TO EXAM'}</span>
              <label class="el-date">EXAM DATE <input type="date" id="el-date" value="${esc(pd().examDate || '')}"></label></div>
            <div class="panel el-stat"><strong class="tabular">${Math.round(pack.topics.reduce((s, t) => s + ts(t.id).r, 0) / pack.topics.length) + STEP}</strong><span>AVERAGE QUESTION LEVEL</span></div>
          </div>
        </div>
        <div class="panel el-sh"><div><div class="hud-label">UNITS</div><div class="panel-sub">Tick the units the smart drill should use. Click a topic to drill only that one, or LEARN to study a unit first.</div></div></div>
        <div class="el-units">
          ${pack.units.map((u) => {
            const tt = pack.topics.filter((t) => t.unit === u.id), on = f.includes(u.id), us = unitScore(u);
            return `<div class="panel el-unit${on ? '' : ' off'}">
              <div class="el-unit-head">
                <label class="el-check"><input type="checkbox" data-focus="${u.id}" ${on ? 'checked' : ''}><span>${esc(u.week)}</span></label>
                <strong>${esc(u.name)}</strong><button class="btn btn-sm btn-ghost el-learnbtn" data-learn="${u.id}">LEARN</button><em class="tabular">${us}</em>
              </div>
              ${bar(us)}
              <ul class="el-topics">${tt.map((t) => { const s = ts(t.id); return `<li><button data-topic="${t.id}"><span>${esc(t.name)}</span><span class="el-tr">${s.n ? `<b class="tabular">${Math.round(s.r)}</b>${bar(s.r)}` : '<i>NEW</i>'}</span></button></li>`; }).join('')}</ul>
            </div>`;
          }).join('')}
        </div>
        <details class="panel el-how"><summary class="hud-label">HOW THE LEVEL WORKS</summary>
          <p>Each topic has a level from 0 to 100, starting at ${START}. Drill questions are made at your level + ${STEP}: bigger inputs, more steps and the classic traps switch on as the level rises.</p>
          <p>Right answers in a row in the same topic climb faster each time, so what you already know clears quickly and your time goes to what you don't.</p>
          <p>A right answer raises the level and a wrong one lowers it, sized so the level settles where you get about 70% of these slightly-harder questions right. The first time you meet a topic you get a short lesson; after every answer you get the full worked trace.</p>
          <p>The mock exam mixes ${MOCK_N} topics at your current level (no + ${STEP}) and only shows answers at the end, like the real thing.</p>
        </details>
      </section>`;
  }

  /* A lesson may carry its code line by line: lesson.code = [[lines, what they do (HTML)] …]. */
  const walkHtml = (t) => (t.lesson.code ? `<div class="el-walk"><div class="hud-label">THE CODE, LINE BY LINE</div>${t.lesson.code.map(([src, what]) => `<div class="el-walk-row"><pre>${esc(src)}</pre><p>${what}</p></div>`).join('')}</div>` : '');
  /* A unit may end with something to do away from the lab: unit.task = { q, a, label? } (HTML). Not marked. */
  const taskHtml = (u) => (u.task ? `<article class="panel el-lcard el-task"><div class="hud-label">${esc(u.task.label || 'ON THE COMPUTER')}</div><div class="el-q">${u.task.q}</div><details><summary>SHOW THE ANSWER</summary><div class="el-why"><div class="el-why-body">${u.task.a}</div></div></details></article>` : '');

  /* ── learn: per unit, every topic's method plus a worked example to try (answers here never change your level) ── */
  const learnEx = {}, learnPick = {};
  const learnUnit = () => { const id = ((data.ui.learn || {})[pack.id]); return pack.units.find((u) => u.id === id) || pack.units[0]; };
  function exampleFor(t, fresh) {
    if (fresh || !learnEx[t.id]) { learnEx[t.id] = makeQ(t, clamp(ts(t.id).r)); delete learnPick[t.id]; }
    return learnEx[t.id];
  }
  function learnCard(t) {
    const s = ts(t.id), q = exampleFor(t), pick = learnPick[t.id], done = pick != null;
    return `<article class="panel el-lcard" id="lt-${t.id}" data-lt="${t.id}">
      <div class="el-qhead"><strong>${esc(t.name)}</strong><span class="tabular">${s.n ? `YOUR LEVEL ${Math.round(s.r)}` : 'NOT DRILLED YET'}</span><button class="btn btn-sm btn-primary" data-topic="${t.id}">DRILL THIS</button></div>
      <p class="el-idea">${t.lesson.idea}</p>
      ${walkHtml(t)}
      <ol class="el-steps">${t.lesson.how.map((h) => `<li>${h}</li>`).join('')}</ol>
      <p class="el-trap"><b>TRAP</b> ${t.lesson.trap}</p>
      ${t.anim ? animBlock(t) : ''}
      ${q ? `<div class="el-example">
        <div class="el-exhead"><span class="hud-label">WORKED EXAMPLE · TRY IT FIRST</span><button class="btn btn-sm btn-ghost" data-reex="${t.id}">ANOTHER EXAMPLE</button></div>
        <div class="el-q">${q.q}</div>
        ${q.fig ? `<div class="el-fig">${q.fig}</div>` : ''}
        ${answerHtml(q, pick, done)}
        ${done ? `${pick < 0 ? '' : `<div class="el-result ${pick === q.ans ? 'ok' : 'bad'}"><strong>${pick === q.ans ? 'RIGHT' : 'NOT QUITE'}</strong><span>PRACTICE · LEVEL UNCHANGED</span></div>`}
          <div class="el-why"><div class="hud-label">WORKED ANSWER</div><div class="el-why-body">${q.why}</div></div>`
        : '<button class="btn btn-sm btn-ghost el-reveal" data-reveal="' + t.id + '">JUST SHOW ME THE ANSWER</button>'}
      </div>` : ''}
    </article>`;
  }
  /* Animation player: a topic's anim() returns the class example as frames [{ fig, note }]. Step through them or play. */
  const animFrames = {}, animSt = {};
  const framesOf = (t) => animFrames[t.id] || (animFrames[t.id] = t.anim());
  function animBlock(t) {
    const fr = framesOf(t), st = animSt[t.id] || (animSt[t.id] = { i: 0, timer: null }), f = fr[st.i], last = st.i === fr.length - 1;
    return `<div class="el-anim" id="la-${t.id}">
      <div class="el-exhead"><span class="hud-label">WATCH IT · STEP ${st.i + 1} / ${fr.length}</span>
        <div class="el-anim-ctl">
          <button class="btn btn-sm btn-ghost" data-anim-act="prev" data-aid="${t.id}" ${st.i ? '' : 'disabled'} aria-label="Previous step">◀</button>
          <button class="btn btn-sm btn-primary" data-anim-act="play" data-aid="${t.id}">${st.timer ? '❚❚ PAUSE' : last ? '↺ REPLAY' : '▶ PLAY'}</button>
          <button class="btn btn-sm btn-ghost" data-anim-act="next" data-aid="${t.id}" ${last ? 'disabled' : ''} aria-label="Next step">▶</button>
        </div></div>
      <div class="el-anim-stage">${f.fig ? `<div class="el-fig">${f.fig}</div>` : ''}<p class="el-anim-note">${f.note}</p></div>
      <div class="el-anim-dots">${fr.map((x, k) => `<button class="${k <= st.i ? 'on' : ''}" data-anim-go="${k}" data-aid="${t.id}" aria-label="Step ${k + 1}"></button>`).join('')}</div>
    </div>`;
  }
  const redrawAnim = (id) => { const el = document.getElementById('la-' + id); if (el) el.outerHTML = animBlock(topicById(id)); };
  const stopAnim = (id) => { const st = animSt[id]; if (st && st.timer) { clearInterval(st.timer); st.timer = null; } };
  const stopAllAnims = () => Object.keys(animSt).forEach(stopAnim);
  function animAct(id, act, k) {
    const st = animSt[id], n = framesOf(topicById(id)).length;
    if (!st) return;
    if (act === 'play') {
      if (st.timer) stopAnim(id);
      else {
        stopAllAnims(); stopDemos();
        if (st.i >= n - 1) st.i = 0;
        st.timer = setInterval(() => {
          if (view !== 'learn' || !document.getElementById('la-' + id)) return stopAnim(id);
          st.i++; if (st.i >= n - 1) { st.i = n - 1; stopAnim(id); }
          redrawAnim(id);
        }, 2000);
      }
    } else {
      stopAnim(id);
      st.i = act === 'go' ? k : Math.max(0, Math.min(n - 1, st.i + (act === 'next' ? 1 : -1)));
    }
    redrawAnim(id);
  }
  /* Pattern demos: a pack may carry solved problems (pack.demos) in families (pack.demoGroups) that each follow fixed phases.
     Pick one, step through it, change its numbers, or let SPOT IT deal one with the name hidden. Nothing here is graded. */
  const demoSt = {};
  const demosOf = (u) => (pack.demos || []).filter((d) => d.unit === u.id);
  const demoState = (u) => { const k = pack.id + '/' + u.id; return demoSt[k] || (demoSt[k] = { id: demosOf(u)[0].id, set: 0, i: 0, timer: null, quiz: null, right: 0, asked: 0 }); };
  const demoRun = (u, st) => {
    const d = demosOf(u).find((x) => x.id === st.id), key = d.id + ':' + st.set;
    if (st.key !== key) { st.key = key; st.run = d.make(d.sets[st.set]); }
    return { d, run: st.run };
  };
  function demoHtml(u) {
    const list = demosOf(u); if (!list.length) return '';
    const st = demoState(u), { d, run } = demoRun(u, st), fr = run.frames, f = fr[st.i], last = st.i === fr.length - 1;
    const sub = pack.demoSub || ((x) => x), sx = (x) => sub(esc(x));
    const hidden = st.quiz && st.quiz.pick == null, phases = d.phases || pack.demoGroups.find((g) => g.id === d.group).phases, at = phases.indexOf(f.phase);
    const groups = pack.demoGroups.filter((g) => list.some((x) => x.group === g.id)).map((g) => `<div class="el-dgroup"><strong>${sx(g.name)}</strong><p>${sx(g.tell)}</p>${list.filter((x) => x.group === g.id).map((x) => `<button data-demo="${x.id}" class="${!hidden && x.id === d.id ? 'on' : ''}"${!hidden && x.id === d.id ? ' aria-current="true"' : ''}>${sx(x.name)}</button>`).join('')}</div>`).join('');
    const work = f.work.map((w, k) => `<li class="${k >= f.work.length - f.fresh ? 'new' : ''}">${sx(w)}</li>`).join('');
    const quiz = hidden
      ? `<div class="el-dquiz"><div class="el-dnote">${sx(run.ask)}</div><p>${sx((pack.demoQuiz || {})[u.id] || 'Which pattern is this?')}</p>${st.quiz.opts.map((o, k) => `<button class="btn btn-sm btn-ghost" data-demopick="${k}">${sx(o)}</button>`).join('')}</div>`
      : st.quiz && st.i <= 1 ? `<p class="el-dverdict ${st.quiz.ok ? 'ok' : 'bad'}"><b>${st.quiz.ok === 'also' ? 'ALSO WORKS' : st.quiz.ok ? 'RIGHT' : 'NOT QUITE'}</b> ${st.quiz.ok === 'also' ? 'The slides use: ' : ''}${sx(d.pat)}</p>` : '';
    return `<section class="panel el-demo" id="el-demo">
      <div class="el-exhead"><span class="hud-label">PATTERN DEMOS · ${list.length} SOLVED PROBLEMS</span><button class="btn btn-sm btn-ghost" data-demoact="quiz">SPOT IT · HIDE THE NAME</button></div>
      <p class="hero-desc">Each family below is always solved with the same steps in the same order. Learn its giveaway, then use SPOT IT to be dealt one without its name.</p>
      <div class="el-dgroups">${groups}</div>
      <div class="el-dplay">
        <div class="el-exhead el-dtitle"><div><strong>${hidden ? 'Name this circuit' : sx(d.name)}</strong><span>${hidden ? '' : `${esc(d.src)} · ${st.set ? `NEW NUMBERS ${st.set} / ${d.sets.length - 1}` : 'FIRST EXAMPLE'}`}${st.asked ? `${hidden ? '' : ' · '}SPOTTED ${st.right} / ${st.asked}` : ''}</span></div>
          <div class="el-anim-ctl">
            <button class="btn btn-sm btn-ghost" data-demoact="set" ${hidden ? 'disabled' : ''}>NEW NUMBERS</button>
            <button class="btn btn-sm btn-ghost" data-demoact="prev" ${st.i && !hidden ? '' : 'disabled'} aria-label="Previous step">◀</button>
            <button class="btn btn-sm btn-ghost" data-demoact="play" ${hidden ? 'disabled' : ''}>${st.timer ? '❚❚ PAUSE' : last ? '↺ REPLAY' : '▶ PLAY'}</button>
            <button class="btn btn-sm btn-primary" data-demoact="next" ${last || hidden ? 'disabled' : ''}>NEXT STEP ▶</button>
          </div></div>
        <ol class="el-dphases" style="--n:${hidden ? 7 : phases.length}">${(hidden ? phases.slice(0, 1) : phases).map((p, k) => { const first = fr.findIndex((x) => x.phase === p); return `<li><button class="${k === at ? 'cur' : k < at ? 'done' : ''}" data-demogo="${first}" ${first < 0 || hidden ? 'disabled' : ''}${k === at ? ' aria-current="step"' : ''}>${sx(p)}</button></li>`; }).join('')}</ol>
        <div class="el-dstage">
          <div class="el-fig">${f.fig}</div>
          <div class="el-dside">
            <div class="hud-label">STEP ${st.i + 1} / ${fr.length}</div>
            ${quiz}${hidden ? '' : `<p class="el-dnote" aria-live="polite">${sub(f.note)}</p>`}
            ${work ? `<div class="hud-label">WORKING</div><ol class="el-dwork">${work}</ol>` : ''}
          </div>
        </div>
      </div>
    </section>`;
  }
  const stopDemos = () => Object.values(demoSt).forEach((st) => { if (st.timer) { clearInterval(st.timer); st.timer = null; } });
  function redrawDemo() {
    const el = $('#el-demo'); if (!el) return;
    const a = document.activeElement, key = a && el.contains(a) && ['demoact', 'demo', 'demogo'].find((k) => a.dataset[k] != null), val = key && a.dataset[key];
    el.outerHTML = demoHtml(learnUnit());
    if (key) { const b = $(`#el-demo [data-${key}="${val}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  function demoAct(act, v) {
    const u = learnUnit(), list = demosOf(u); if (!list.length) return;
    const st = demoState(u), n = demoRun(u, st).run.frames.length, wasPlaying = !!st.timer;
    const hidden = st.quiz && st.quiz.pick == null;
    stopDemos();
    if (act === 'pick') Object.assign(st, { id: v, set: 0, i: 0, quiz: null });
    else if (act === 'quiz') {
      const d = EK.pick(list.filter((x) => x.id !== st.id)), others = [...new Set(list.map((x) => x.pat))].filter((x) => x !== d.pat);
      Object.assign(st, { id: d.id, set: EK.int(0, d.sets.length - 1), i: 0, quiz: { opts: EK.shuffle([d.pat].concat(EK.sample(others, 3))), pick: null } });
    } else if (act === 'answer') {
      if (!hidden) return;
      st.quiz.pick = v; const d = demoRun(u, st).d, said = st.quiz.opts[v]; st.quiz.ok = said === d.pat || ((d.also || []).includes(said) && 'also'); st.asked++; if (st.quiz.ok) st.right++; st.i = 1;
    } else if (hidden) return;
    else if (act === 'set') { st.set = (st.set + 1) % demoRun(u, st).d.sets.length; st.i = 0; st.quiz = null; }
    else if (act === 'go') st.i = Math.max(0, Math.min(n - 1, v));
    else if (act === 'next' || act === 'prev') st.i = Math.max(0, Math.min(n - 1, st.i + (act === 'next' ? 1 : -1)));
    else if (act === 'play' && !wasPlaying) {
      stopAllAnims();
      if (st.i >= n - 1) st.i = 0;
      st.timer = setInterval(() => {
        if (view !== 'learn' || !$('#el-demo')) return stopDemos();
        st.i++; if (st.i >= n - 1) { st.i = n - 1; stopDemos(); }
        redrawDemo();
      }, 6000);
    }
    redrawDemo();
  }
  function renderLearn() {
    const u = learnUnit(), tt = pack.topics.filter((t) => t.unit === u.id), i = pack.units.indexOf(u);
    main().innerHTML = `<section class="view el el-learn">
      <aside class="panel el-lnav">
        <div class="hud-label">LEARN · ${esc(pack.name)}</div>
        ${pack.units.map((x) => `<button class="${x === u ? 'on' : ''}" data-learn="${x.id}"><span>${esc(x.week)}</span>${esc(x.name)}<em class="tabular">${unitScore(x)}</em></button>`).join('')}
      </aside>
      <div class="el-lmain">
        <div class="panel el-lhead">
          <div class="eyebrow">${esc(u.week)} · ${tt.length} TOPIC${tt.length === 1 ? '' : 'S'}</div>
          <h2>${esc(u.name)}</h2>
          <p class="hero-desc">${u.intro ? esc(u.intro) : "Just what the drills need: the idea, the steps, the trap, and one example in the exam's style."} Pick an answer to check yourself; nothing here changes your level.</p>
          <div class="el-actions"><button class="btn btn-primary" data-drillunit="${u.id}">DRILL THIS UNIT</button>${i < pack.units.length - 1 ? `<button class="btn btn-ghost" data-learn="${pack.units[i + 1].id}">NEXT UNIT →</button>` : ''}</div>
        </div>
        ${demoHtml(u)}
        ${tt.map(learnCard).join('')}
        ${taskHtml(u)}
      </div>
    </section>`;
  }
  const redrawCard = (id) => { const el = document.getElementById('lt-' + id); if (el) el.outerHTML = learnCard(topicById(id)); };

  /* ── drill ── */
  function startDrill(only) { drill = { only: only || null, last: null, q: null, picked: null, done: 0, right: 0, streak: 0, lesson: false }; nextQ(); go('drill'); }
  function nextQ() {
    const t = pickTopic(drill.last, drill.only && topicById(drill.only));
    drill.last = t.id;
    drill.q = makeQ(t, clamp(ts(t.id).r + STEP));
    drill.picked = null; drill.delta = 0; drill.t0 = 0;
    drill.lesson = !ts(t.id).seen;
  }
  const lessonHtml = (t) => `
    <div class="el-lesson">
      <div class="hud-label">LESSON · ${esc(unitOf(t).week)} · ${esc(t.name.toUpperCase())}</div>
      <p class="el-idea">${t.lesson.idea}</p>
      ${walkHtml(t)}
      <ol>${t.lesson.how.map((h) => `<li>${h}</li>`).join('')}</ol>
      <p class="el-trap"><b>TRAP</b> ${t.lesson.trap}</p>
    </div>`;
  function renderDrill() {
    if (!drill) return startDrill();
    const q = drill.q, t = q.topic, s = ts(t.id);
    const head = `<div class="el-qbar panel">
        <span class="hud-label">${drill.only ? 'TOPIC DRILL' : 'SMART DRILL'} · ${esc(unitOf(t).week)}</span>
        <span class="el-qstats tabular">${drill.done} DONE · ${drill.right} RIGHT · STREAK ${drill.streak}</span>
        <button class="btn btn-sm btn-ghost" data-act="home">END</button>
      </div>`;
    if (drill.lesson) {
      main().innerHTML = `<section class="view el">${head}<div class="panel el-card">${lessonHtml(t)}<div class="el-actions"><button class="btn btn-primary" data-act="gotit">GOT IT · SHOW ME A QUESTION <span class="kbd">↵</span></button></div></div></section>`;
      return;
    }
    const answered = drill.picked != null;
    if (!drill.t0) drill.t0 = performance.now(); // the question is on screen, after any lesson
    main().innerHTML = `<section class="view el">${head}
      <div class="panel el-card">
        <div class="el-qhead"><strong>${esc(t.name)}</strong><span class="tabular">QUESTION LEVEL ${Math.round(q.d)} · YOUR LEVEL ${Math.round(s.r)}</span><button class="btn btn-sm btn-ghost" data-act="lesson">LESSON <span class="kbd">L</span></button></div>
        <div class="el-q">${q.q}</div>
        ${q.fig ? `<div class="el-fig">${q.fig}</div>` : ''}
        ${answerHtml(q, drill.picked, answered)}
        ${answered ? `<div class="el-result ${drill.picked === q.ans ? 'ok' : 'bad'}">
            <strong>${drill.picked === q.ans ? 'RIGHT' : 'NOT QUITE'}</strong>
            <span class="tabular">LEVEL ${drill.delta >= 0 ? '+' : ''}${drill.delta.toFixed(1)} → ${Math.round(s.r)}</span>
          </div>
          <div class="el-why"><div class="hud-label">WORKED ANSWER</div><div class="el-why-body">${q.why}</div></div>
          <div class="el-actions"><button class="btn btn-primary" data-act="next">NEXT QUESTION <span class="kbd">↵</span></button></div>` : ''}
      </div>
      ${drill.showLesson && !answered ? `<div class="panel el-card">${lessonHtml(t)}</div>` : ''}
    </section>`;
  }
  /* the answer area: options, or a workspace (js/work.js) for questions you solve by doing the work */
  const answerHtml = (q, picked, answered) => (q.work ? window.EKWork.html(q, answered) : optsHtml(q, picked, answered) + padHtml(q));
  /* packs with pad: true get an ungraded scratch pad (truth table, K-map, circuit) under each multiple-choice question */
  const padHtml = (q) => (pack && pack.pad && !q.work ? window.EKWork.padHtml(q) : '');
  const optsHtml = (q, picked, answered) => `<div class="el-opts${q.code ? ' code' : ''}">${q.opts.map((o, i) => {
    let cls = '';
    if (answered) cls = i === q.ans ? ' right' : i === picked ? ' wrong' : ' dim';
    else if (i === picked) cls = ' picked';
    return `<button class="el-opt${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}><span class="el-key">${'ABCD'[i]}</span>${q.code ? `<pre>${esc(o)}</pre>` : `<span>${esc(o)}</span>`}</button>`;
  }).join('')}</div>`;
  function answerDrill(i) {
    if (!drill || drill.picked != null || drill.lesson) return;
    const q = drill.q, ok = i === q.ans;
    drill.picked = i; drill.done++; if (ok) { drill.right++; drill.streak++; } else drill.streak = 0;
    logAnswer(q, i, performance.now() - drill.t0);
    drill.delta = rate(q.topic.id, q.d, ok);
    save(); renderDrill();
    const w = $('.el-result'); if (w) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ── mock exam ── */
  function startMock() {
    const byUnit = {}; EK.shuffle(pack.topics).forEach((t) => { (byUnit[t.unit] = byUnit[t.unit] || []).push(t); });
    const picks = []; let round = 0;
    while (picks.length < MOCK_N && round < 10) { pack.units.forEach((u) => { const l = byUnit[u.id] || []; if (picks.length < MOCK_N && l[round]) picks.push(l[round]); }); round++; }
    while (picks.length < MOCK_N) picks.push(EK.pick(pack.topics));
    mock = { qs: EK.shuffle(picks).map((t) => makeQ(t, clamp(ts(t.id).r))).filter(Boolean), at: 0, picks: [], start: Date.now(), done: false };
    go('mock');
  }
  function renderMock() {
    if (!mock) {
      main().innerHTML = `<section class="view el"><div class="panel el-card el-mockintro">
        <div class="hud-label">MOCK EXAM</div>
        <h2>${MOCK_N} questions, mixed across every unit.</h2>
        <p class="hero-desc">Questions are set at your current level in each topic. No answers until the end. Your levels update when you finish.</p>
        <div class="el-actions"><button class="btn btn-primary btn-lg" data-act="mockstart">START THE MOCK</button></div></div></section>`;
      return;
    }
    if (mock.done) return renderMockResult();
    const q = mock.qs[mock.at], picked = mock.picks[mock.at];
    if (q.work) q.mockMode = true;
    main().innerHTML = `<section class="view el">
      <div class="el-qbar panel"><span class="hud-label">MOCK EXAM · QUESTION ${mock.at + 1} / ${mock.qs.length}</span><span class="el-qstats tabular" id="el-clock">${clock()}</span><button class="btn btn-sm btn-ghost" data-act="mockquit">QUIT</button></div>
      <div class="el-progress">${mock.qs.map((x, i) => `<button class="${i === mock.at ? 'cur' : ''}${mock.picks[i] != null ? ' done' : ''}" data-jump="${i}">${i + 1}</button>`).join('')}</div>
      <div class="panel el-card">
        <div class="el-qhead"><strong>${esc(q.topic.name)}</strong><span>${esc(unitOf(q.topic).week)}</span></div>
        <div class="el-q">${q.q}</div>
        ${q.fig ? `<div class="el-fig">${q.fig}</div>` : ''}
        ${answerHtml(q, picked, false)}
        <div class="el-actions">
          <button class="btn btn-ghost" data-act="mockprev" ${mock.at ? '' : 'disabled'}>BACK</button>
          ${mock.at < mock.qs.length - 1 ? `<button class="btn btn-primary" data-act="mocknext">NEXT <span class="kbd">↵</span></button>` : `<button class="btn btn-primary" data-act="mockfinish">FINISH AND MARK</button>`}
        </div>
      </div></section>`;
  }
  const clock = () => { const s = Math.floor((Date.now() - mock.start) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function finishMock() {
    mock.qs.forEach((q, i) => { if (q.work) { q.wres = q.ws.touched ? window.EKWork.grade(q) : null; mock.picks[i] = q.wres ? (q.wres.ok ? 0 : 1) : null; } });
    const blank = mock.qs.filter((_, i) => mock.picks[i] == null).length;
    if (blank && !confirm(`${blank} question${blank > 1 ? 's are' : ' is'} unanswered. Mark the exam anyway?`)) return;
    mock.done = true; mock.time = clock();
    mock.qs.forEach((q, i) => { logAnswer(q, mock.picks[i], null, true); q.delta = rate(q.topic.id, q.d, mock.picks[i] === q.ans, 0.6); });
    save(); renderMock(); window.scrollTo(0, 0);
  }
  function renderMockResult() {
    const right = mock.qs.filter((q, i) => mock.picks[i] === q.ans).length, pct = Math.round((100 * right) / mock.qs.length);
    const units = pack.units.map((u) => { const qq = mock.qs.map((q, i) => [q, i]).filter(([q]) => q.topic.unit === u.id); return qq.length ? [u, qq.filter(([q, i]) => mock.picks[i] === q.ans).length, qq.length] : null; }).filter(Boolean);
    main().innerHTML = `<section class="view el">
      <div class="panel el-card el-score">
        <div class="hud-label">MOCK EXAM · MARKED · ${mock.time}</div>
        <div class="el-big"><strong class="tabular">${right}</strong><span>/ ${mock.qs.length} · ${pct}%</span></div>
        ${bar(pct)}
        <div class="el-unitres">${units.map(([u, r, n]) => `<span class="${r === n ? 'ok' : r ? '' : 'bad'}">${esc(u.week)} ${r}/${n}</span>`).join('')}</div>
        <div class="el-actions"><button class="btn btn-primary" data-act="mockstart">NEW MOCK</button><button class="btn btn-ghost" data-act="drillweak">DRILL MY MISTAKES</button><button class="btn btn-ghost" data-act="home">OVERVIEW</button></div>
      </div>
      ${mock.qs.map((q, i) => { const ok = mock.picks[i] === q.ans; return `<details class="panel el-review ${ok ? 'ok' : 'bad'}"${ok ? '' : ' open'}>
        <summary><span class="el-key">${i + 1}</span><strong>${esc(q.topic.name)}</strong><em>${ok ? 'RIGHT' : mock.picks[i] == null ? 'BLANK' : 'WRONG'}</em></summary>
        <div class="el-q">${q.q}</div>${q.fig ? `<div class="el-fig">${q.fig}</div>` : ''}
        ${answerHtml(q, mock.picks[i], true)}
        <div class="el-why"><div class="hud-label">WORKED ANSWER</div><div class="el-why-body">${q.why}</div></div>
      </details>`; }).join('')}
    </section>`;
  }

  /* ── events ── */
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button, input[type=checkbox]');
    if (!b) return;
    const ds = b.dataset;
    if (ds.nav) { if (ds.nav === 'drill' && !drill) return startDrill(); return go(ds.nav); }
    if (ds.go === 'drill') return startDrill();
    if (ds.go === 'mock') { mock = null; return go('mock'); }
    if (ds.open || ds.drillpack || ds.learnpack) {
      const p = PACKS.find((x) => x.id === (ds.open || ds.drillpack || ds.learnpack));
      if (p !== pack) { pack = p; drill = null; mock = null; }
      data.ui.pack = pack.id; save();
      return ds.drillpack ? startDrill() : go(ds.learnpack ? 'learn' : 'home');
    }
    if (ds.learn) { data.ui.learn = data.ui.learn || {}; data.ui.learn[pack.id] = ds.learn; save(); return go('learn'); }
    if (ds.demo) return demoAct('pick', ds.demo);
    if (ds.demoact) return demoAct(ds.demoact);
    if (ds.demogo != null) return demoAct('go', +ds.demogo);
    if (ds.demopick != null) return demoAct('answer', +ds.demopick);
    if (ds.animAct) return animAct(ds.aid, ds.animAct);
    if (ds.animGo != null) return animAct(ds.aid, 'go', +ds.animGo);
    if (ds.reex) return redrawCard((exampleFor(topicById(ds.reex), true), ds.reex));
    if (ds.reveal) { learnPick[ds.reveal] = -1; return redrawCard(ds.reveal); }
    if (ds.drillunit) { data.ui.focus = data.ui.focus || {}; data.ui.focus[pack.id] = [ds.drillunit]; save(); toast('Smart drill set to this unit'); return startDrill(); }
    if (ds.topic) return startDrill(ds.topic);
    if (ds.focus) {
      const f = focus().slice(), i = f.indexOf(ds.focus);
      if (i >= 0) { if (f.length === 1) { b.checked = true; return toast('KEEP AT LEAST ONE UNIT'); } f.splice(i, 1); } else f.push(ds.focus);
      data.ui.focus = data.ui.focus || {}; data.ui.focus[pack.id] = f; save(); return renderHome();
    }
    if (ds.opt != null) {
      const i = +ds.opt;
      if (view === 'drill') return answerDrill(i);
      if (view === 'learn') { const c = b.closest('[data-lt]'); if (c && learnPick[c.dataset.lt] == null) { learnPick[c.dataset.lt] = i; redrawCard(c.dataset.lt); } return; }
      if (view === 'mock' && mock && !mock.done) { mock.picks[mock.at] = i; return renderMock(); }
    }
    if (ds.jump != null) { mock.at = +ds.jump; return renderMock(); }
    if (ds.workcheck) {
      if (view === 'drill' && drill && drill.picked == null) { drill.q.wres = window.EKWork.grade(drill.q); return answerDrill(drill.q.wres.ok ? 0 : 1); }
      if (view === 'learn') { const c = b.closest('[data-lt]'); if (c && learnPick[c.dataset.lt] == null) { const q = learnEx[c.dataset.lt]; q.wres = window.EKWork.grade(q); learnPick[c.dataset.lt] = q.wres.ok ? 0 : 1; redrawCard(c.dataset.lt); } }
      return;
    }
    switch (ds.act) {
      case 'home': return go('home');
      case 'gotit': drill.lesson = false; return renderDrill();
      case 'lesson': drill.showLesson = !drill.showLesson; return renderDrill();
      case 'next': nextQ(); drill.showLesson = false; renderDrill(); return window.scrollTo(0, 0);
      case 'mockstart': return startMock();
      case 'mockprev': mock.at--; return renderMock();
      case 'mocknext': mock.at++; return renderMock();
      case 'mockfinish': return finishMock();
      case 'mockquit': if (confirm('Quit this mock exam? Nothing will be marked.')) { mock = null; go('home'); } return;
      case 'drillweak': {
        const wrong = mock.qs.filter((q, i) => mock.picks[i] !== q.ans).map((q) => q.topic.id);
        if (!wrong.length) return toast('NO MISTAKES TO DRILL');
        return startDrill(EK.pick(wrong));
      }
    }
  });
  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'el-date') { pd().examDate = ev.target.value || null; save(); renderHome(); }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.target.closest('input, textarea, select') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.target.closest('.ew')) return; // a workspace has its own keys
    const k = ev.key.toLowerCase();
    if (view === 'learn' && $('#el-demo') && (k === 'arrowright' || k === 'arrowleft')) { demoAct(k === 'arrowright' ? 'next' : 'prev'); ev.preventDefault(); return; }
    const cur = view === 'drill' && drill ? drill.q : view === 'mock' && mock && !mock.done ? mock.qs[mock.at] : null;
    const idx = cur && cur.work ? -1 : '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
    if (view === 'drill' && drill) {
      if (drill.lesson && k === 'enter') { drill.lesson = false; renderDrill(); ev.preventDefault(); return; }
      if (idx >= 0 && drill.picked == null && !drill.lesson) { answerDrill(idx); ev.preventDefault(); return; }
      if (k === 'enter' && drill.picked != null) { nextQ(); drill.showLesson = false; renderDrill(); window.scrollTo(0, 0); ev.preventDefault(); return; }
      if (k === 'l' && !drill.lesson) { drill.showLesson = !drill.showLesson; renderDrill(); }
    } else if (view === 'mock' && mock && !mock.done) {
      if (idx >= 0) { mock.picks[mock.at] = idx; renderMock(); ev.preventDefault(); }
      else if (k === 'enter' && mock.at < mock.qs.length - 1) { mock.at++; renderMock(); ev.preventDefault(); }
    }
  });
  setInterval(() => { const c = $('#el-clock'); if (c && mock && !mock.done) c.textContent = clock(); }, 1000);
  window.addEventListener('storage', (ev) => { if (ev.key === KEY || ev.key === 'subject-stacks-v1') { if (ev.key === KEY) data = load(); if (view === 'home' || view === 'subjects') render(); } });

  window.EKWork.onTouch = (q) => {
    if (view === 'mock' && mock && !mock.done && mock.qs[mock.at] === q && mock.picks[mock.at] == null) {
      mock.picks[mock.at] = 'w'; const dot = document.querySelector(`.el-progress [data-jump="${mock.at}"]`); if (dot) dot.classList.add('done');
    }
  };

  nav();
  render();
})();
