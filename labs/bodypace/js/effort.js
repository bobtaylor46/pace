/* BODYPACE // EFFORT LOG: one number per day, how hard you went (0–100 %), shown as a year-long heat map.
 * Any activity counts: volleyball, a workout, a long walk. TODAY / YESTERDAY pick the day to log (forgot last night?);
 * any other day: click it on the map.
 * Saved in localStorage 'bodypace.effort.v1' as { days: { 'YYYY-MM-DD': { e: 0–100, t: saved-at ms } } }.
 * The hub (shared/labs.js) reads the same key: score = last 7 days' effort / WEEK_FULL, capped at 100. */
(function () {
  'use strict';
  const KEY = 'bodypace.effort.v1';
  const WEEK_FULL = 300; // effort points in 7 days that count as a full week (three 100 % days)
  const WEEKS = 53;
  const $ = (s) => document.querySelector(s);
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dateOf = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const yesterday = () => { const d = today(); d.setDate(d.getDate() - 1); return d; };
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const DOW = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.days) return d; } catch (e) { /* fall through */ }
    return { days: {} };
  }
  let data = load();
  let sel = keyOf(today());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { toast('COULD NOT SAVE', true); } };
  const effort = (k) => (data.days[k] ? data.days[k].e : null);

  function toast(msg, err) {
    const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : '');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), 1800);
  }
  const level = (e) => (e == null ? 0 : e === 0 ? 1 : e <= 25 ? 2 : e <= 50 ? 3 : e <= 75 ? 4 : 5);
  const nice = (k) => { const d = dateOf(k); return `${DOW[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

  function stats() {
    const t = today(), sum = (n) => { let s = 0, a = 0; for (let i = 0; i < n; i++) { const d = new Date(t); d.setDate(d.getDate() - i); const e = effort(keyOf(d)); if (e) { s += e; a++; } } return [s, a]; };
    const [s7, a7] = sum(7), [s30, a30] = sum(30);
    const vals = Object.values(data.days).map((x) => x.e).filter((e) => e > 0);
    return {
      score: Math.min(100, Math.round((s7 / WEEK_FULL) * 100)), a7, a30,
      avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null, total: vals.length
    };
  }

  function heatmap() {
    const t = today();
    const start = new Date(t); start.setDate(start.getDate() - ((t.getDay() + 6) % 7) - (WEEKS - 1) * 7); // a Monday
    let cols = '', months = '', lastM = -1;
    for (let w = 0; w < WEEKS; w++) {
      let cells = '';
      const first = new Date(start); first.setDate(first.getDate() + w * 7);
      months += `<span>${first.getMonth() !== lastM ? MONTHS[first.getMonth()] : ''}</span>`;
      lastM = first.getMonth();
      for (let d = 0; d < 7; d++) {
        const day = new Date(first); day.setDate(day.getDate() + d);
        if (day > t) { cells += '<i class="hm-cell hm-future"></i>'; continue; }
        const k = keyOf(day), e = effort(k);
        cells += `<button class="hm-cell l${level(e)} ${k === sel ? 'sel' : ''}" data-day="${k}" title="${nice(k)} · ${e == null ? 'NOT LOGGED' : e + '%'}"></button>`;
      }
      cols += `<div class="hm-col">${cells}</div>`;
    }
    return `<div class="hm-scroll"><div class="hm">
      <div class="hm-months">${months}</div>
      <div class="hm-body"><div class="hm-dow">${DOW.map((x, i) => `<span>${i % 2 ? '' : x}</span>`).join('')}</div><div class="hm-grid">${cols}</div></div>
    </div></div>
    <div class="hm-legend"><span>LESS</span>${[1, 2, 3, 4, 5].map((l) => `<i class="hm-cell l${l}"></i>`).join('')}<span>MORE</span></div>`;
  }

  function render() {
    const s = stats(), e = effort(sel), isToday = sel === keyOf(today()), isYest = sel === keyOf(yesterday());
    const v = e == null ? 70 : e;
    $('#main').innerHTML = `
      <section class="view bp">
        <div class="bp-top">
         <div class="bp-left">
          <div class="bp-head">
          <div class="eyebrow">00 // PHYSICAL LAB · EFFORT LOG</div>
          <h1>BODYPACE<span class="bp-dot">.</span></h1>
          <p class="hero-desc">Volleyball, a workout, anything that moved you: log how hard you went. That's it.</p>
          </div>
          <div class="panel bp-log">
            <div class="panel-head"><div><div class="hud-label">${isToday ? 'TODAY' : isYest ? 'YESTERDAY' : 'EDITING'}</div><div class="bp-date">${nice(sel)}</div></div>
              ${e != null ? `<span class="bp-saved">LOGGED · ${e}%</span>` : '<span class="bp-saved dim">NOT LOGGED</span>'}</div>
            <div class="bp-when" role="group" aria-label="Day to log">
              <button class="btn btn-sm ${isToday ? 'btn-primary' : 'btn-ghost'}" data-act="today" aria-pressed="${isToday}">TODAY</button>
              <button class="btn btn-sm ${isYest ? 'btn-primary' : 'btn-ghost'}" data-act="yesterday" aria-pressed="${isYest}">YESTERDAY${effort(keyOf(yesterday())) == null ? ' · NOT LOGGED' : ''}</button>
            </div>
            <div class="bp-val tabular"><strong id="bp-out">${v}</strong><span>% EFFORT</span></div>
            <input id="bp-range" class="bp-range" type="range" min="0" max="100" step="5" value="${v}" aria-label="Effort percent" style="--v:${v}%" />
            <div class="bp-quick">${[25, 50, 75, 100].map((q) => `<button class="btn btn-ghost btn-sm" data-q="${q}">${q}%</button>`).join('')}</div>
            <div class="bp-actions">
              <button class="btn btn-primary" data-act="save">${e != null ? 'UPDATE' : 'LOG'} EFFORT</button>
              ${e != null ? '<button class="btn btn-ghost" data-act="clear">CLEAR DAY</button>' : ''}
            </div>
          </div>
         </div>
         <div class="bp-right">
          <div class="cut" aria-hidden="true"></div>
          <div class="bp-stats">
            ${[['THIS WEEK', s.score + '%', `${s.a7}/7 DAYS ACTIVE`], ['LAST 30 DAYS', s.a30, 'ACTIVE DAYS'], ['AVG EFFORT', s.avg == null ? '—' : s.avg + '%', 'ON ACTIVE DAYS'], ['LOGGED', s.total, 'DAYS IN TOTAL']]
              .map(([k, val, sub]) => `<div class="panel bp-stat"><div class="hud-label">${k}</div><strong class="tabular">${val}</strong><span>${sub}</span></div>`).join('')}
          </div>
         </div>
        </div>

        <div class="panel bp-map">
          <div class="panel-head"><div><div class="hud-label">LAST 12 MONTHS</div><div class="panel-sub">Click a day to log or change it</div></div></div>
          ${heatmap()}
        </div>
      </section>`;
    const sc = $('.hm-scroll'); if (sc) sc.scrollLeft = sc.scrollWidth;
  }

  function setVal(v) { const r = $('#bp-range'); r.value = v; r.style.setProperty('--v', v + '%'); $('#bp-out').textContent = v; }

  document.addEventListener('input', (ev) => { if (ev.target.id === 'bp-range') setVal(ev.target.value); });
  document.addEventListener('click', (ev) => {
    const day = ev.target.closest('[data-day]');
    if (day) { sel = day.dataset.day; render(); return; }
    const q = ev.target.closest('[data-q]');
    if (q) { setVal(q.dataset.q); return; }
    const act = ev.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'save') {
      const e = Number($('#bp-range').value);
      data.days[sel] = { e, t: Date.now() }; save(); render(); toast(`LOGGED ${e}% · ${nice(sel)}`);
    } else if (act.dataset.act === 'clear') {
      delete data.days[sel]; save(); render(); toast('DAY CLEARED');
    } else if (act.dataset.act === 'today') { sel = keyOf(today()); render(); }
    else if (act.dataset.act === 'yesterday') { sel = keyOf(yesterday()); render(); }
  });
  window.addEventListener('storage', (ev) => { if (ev.key === KEY) { data = load(); render(); } });
  render();
})();
