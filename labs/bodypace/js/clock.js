/* BODYPACE // SESSION CLOCK: counts every second of a workout so dead time shows up.
 * SESSION  time since you started (pauses excluded).
 * REST     after each set you log, a countdown of the rest you chose (60–180 s).
 * NEXT SET when the rest runs out it beeps and counts the seconds past it in red.
 * IDLE     total seconds spent past the end of a rest: the time wasted doing nothing.
 * The clock starts on START or on the first set you type, survives reloads and leaving the tab
 * (kept in localStorage under bodypace.clock, apart from the lab's saved data), and the saved
 * workout uses its minutes when the MINUTES field is left empty.
 * Public: window.BodyClock = { bar(), minutes(), running(), reset() }.
 */
(function () {
  'use strict';
  const KEY = 'bodypace.clock';
  const RESTS = [60, 90, 120, 150, 180];
  const blank = () => ({ start: 0, pausedAt: 0, pausedMs: 0, restEnd: 0, idleMs: 0, rest: 120, sets: 0 });
  let c = blank();
  try { c = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* keep blank */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* private mode: clock still runs */ } };

  const now = () => Date.now();
  const started = () => c.start > 0;
  const paused = () => c.pausedAt > 0;
  const t = () => (paused() ? c.pausedAt : now());
  const elapsed = () => (started() ? t() - c.start - c.pausedMs : 0);
  const over = () => (started() && c.restEnd && t() > c.restEnd ? t() - c.restEnd : 0);   // seconds past the rest
  const idle = () => c.idleMs + over();
  const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(x).padStart(2, '0'); };

  function start() { if (!started()) { c = Object.assign(blank(), { rest: c.rest, start: now() }); } persist(); }
  function pause() { if (started() && !paused()) { c.pausedAt = now(); persist(); } }
  function resume() {
    if (!paused()) return;
    const gap = now() - c.pausedAt;
    c.pausedMs += gap;
    if (c.restEnd) c.restEnd += gap;        // the rest countdown froze too
    c.pausedAt = 0; persist();
  }
  function reset() { c = Object.assign(blank(), { rest: c.rest }); persist(); paint(true); }
  // A set was logged: bank any time past the last rest as idle, then start the next rest.
  function setDone() {
    if (!started()) start();
    if (paused()) resume();
    c.idleMs += over();
    c.sets += 1;
    c.restEnd = now() + c.rest * 1000;
    beeped = false;
    persist();
  }

  /* ── Beep when a rest runs out (short two-tone; silent if audio is blocked) ── */
  let audio = null, beeped = true;
  function beep() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.22].forEach((d, i) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = i ? 1180 : 880; o.connect(g); g.connect(audio.destination);
        const t0 = audio.currentTime + d;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
        o.start(t0); o.stop(t0 + 0.2);
      });
    } catch (e) { /* no audio */ }
    if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
  }

  /* ── Drawing: the bar's buttons are redrawn only when the state changes; the numbers every tick ── */
  function stateOf() {
    if (!started()) return 'idle';
    if (paused()) return 'paused';
    if (!c.restEnd) return 'work';
    return now() < c.restEnd ? 'rest' : 'go';
  }
  function inner() {
    const s = stateOf();
    const btn = (act, label, cls = 'btn-ghost') => `<button type="button" class="btn ${cls} btn-sm" data-clock="${act}">${label}</button>`;
    return `<div class="ck-cell ck-main"><span class="ck-k">SESSION</span><strong class="ck-v tabular" data-ck="elapsed">${fmt(elapsed())}</strong></div>
      <div class="ck-cell ck-state"><span class="ck-k" data-ck="label"></span><strong class="ck-v tabular" data-ck="state"></strong></div>
      <div class="ck-cell"><span class="ck-k">IDLE</span><strong class="ck-v tabular" data-ck="idle">${fmt(idle())}</strong></div>
      <div class="ck-cell"><span class="ck-k">SETS</span><strong class="ck-v tabular" data-ck="sets">${c.sets}</strong></div>
      <label class="ck-cell ck-rest"><span class="ck-k">REST</span><select data-clock="rest" aria-label="Rest between sets">${RESTS.map((r) => `<option value="${r}" ${r === c.rest ? 'selected' : ''}>${r < 60 ? r + 's' : r / 60 + ' MIN'}</option>`).join('')}</select></label>
      <div class="ck-btns">${s === 'idle' ? btn('start', '▶ START', 'btn-primary')
        : (s === 'paused' ? btn('resume', '▶ RESUME', 'btn-primary') : btn('pause', 'Ⅱ PAUSE')) + (s === 'paused' || s === 'work' ? '' : btn('next', 'NEXT SET NOW')) + btn('end', 'END')}</div>`;
  }
  let lastState = '';
  function paint(force) {
    const bar = document.getElementById('wk-clock');
    if (!bar) { document.title = baseTitle; return; }
    const s = stateOf();
    if (force || s !== lastState) { bar.innerHTML = inner(); bar.dataset.state = s; lastState = s; }
    const set = (k, v) => { const e = bar.querySelector(`[data-ck="${k}"]`); if (e && e.textContent !== v) e.textContent = v; };
    set('elapsed', fmt(elapsed()));
    set('idle', fmt(idle()));
    set('sets', String(c.sets));
    const label = { idle: 'READY', paused: 'PAUSED', work: 'WORKING', rest: 'REST LEFT', go: 'NEXT SET!' }[s];
    set('label', label);
    set('state', s === 'rest' ? fmt(c.restEnd - now() + 999) : s === 'go' ? '+' + fmt(over()) : s === 'idle' ? 'START OR LOG A SET' : s === 'paused' ? fmt(elapsed()) : 'DO THE SET');
    if (s === 'go' && !beeped) { beeped = true; beep(); }
    document.title = s === 'idle' ? baseTitle : (s === 'rest' ? 'REST ' + fmt(c.restEnd - now() + 999) : s === 'go' ? 'GO! +' + fmt(over()) : fmt(elapsed())) + ' · ' + baseTitle;
  }
  const baseTitle = document.title;
  beeped = stateOf() === 'go';                     // don't beep for a rest that ran out while the page was closed

  /* ── Events ── */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-clock]');
    if (!b || b.tagName === 'SELECT') return;
    const a = b.dataset.clock;
    if (a === 'start') start();
    else if (a === 'pause') pause();
    else if (a === 'resume') resume();
    else if (a === 'next') { c.idleMs += over(); c.restEnd = 0; persist(); }
    else if (a === 'end') { if (!started() || elapsed() < 60000 || window.confirm('End this session? The clock resets. Save the workout first to keep its minutes.')) reset(); }
    paint(true);
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches && el.matches('[data-clock="rest"]')) {
      const r = Number(el.value);
      if (c.restEnd && now() < c.restEnd) c.restEnd += (r - c.rest) * 1000;   // the running rest follows the new length
      c.rest = r; persist(); paint(true); return;
    }
    // A set typed into a workout card (main exercise or accessory) counts as a finished set.
    if (el.matches && el.matches('form[data-form="workout"] .set-inputs input') && el.value !== '') { setDone(); paint(true); }
  });
  setInterval(() => paint(false), 250);
  document.addEventListener('visibilitychange', () => paint(true));

  window.BodyClock = {
    bar: () => `<section class="panel wk-clock" id="wk-clock" aria-live="off">${inner()}</section>`,
    paint,
    running: started,
    minutes: () => (started() ? Math.max(1, Math.round(elapsed() / 60000)) : 0),
    idleMinutes: () => Math.round(idle() / 60000),
    reset
  };
})();
