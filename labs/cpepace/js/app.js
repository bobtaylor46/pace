/* CPEPACE // APP
 * Every UVa problem set in a past CPE exam, most repeated first. Mark what you have solved.
 * Storage: localStorage "cpepace.v1" = { version: 1, solved: { <uva>: epoch ms }, log: [{ t, label }] }
 */
(function () {
  'use strict';
  const KEY = 'cpepace.v1';
  const D = window.CPE_DATA;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { state = null; }
  if (!state || state.version !== 1) state = { version: 1, solved: {}, log: [] };
  state.solved = state.solved || {};
  state.log = Array.isArray(state.log) ? state.log : [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); } };

  let query = '';
  let hideSolved = false;

  const isSolved = (p) => !!state.solved[p.uva];
  const unverified = (d) => d < D.VERIFIED_FROM;
  const tierName = (n) => (n === 1 ? 'SET ONCE' : `SET ${n}×`);
  const tiers = Array.from(new Set(D.problems.map((p) => p.count))).sort((a, b) => b - a);

  function toggle(uva) {
    const p = D.problems.find((x) => x.uva === uva);
    if (!p) return;
    if (state.solved[uva]) delete state.solved[uva];
    else {
      state.solved[uva] = Date.now();
      state.log.unshift({ t: Date.now(), label: `SOLVED UVa ${uva} ${p.title}` });
      if (state.log.length > 500) state.log.length = 500;
    }
    save();
    render();
  }

  function row(p, i) {
    const dates = p.dates.map((d) => `<span class="${unverified(d) ? 'd-unv' : ''}" title="${unverified(d) ? 'From the pre-2015-05 archive: not checked word for word' : ''}">${d}</span>`).join(' · ');
    return `<li class="prob ${isSolved(p) ? 'solved' : ''}">
      <span class="rank tabular">${String(i + 1).padStart(3, '0')}</span>
      <button class="check" data-uva="${p.uva}" aria-pressed="${isSolved(p)}" title="${isSolved(p) ? 'Mark unsolved' : 'Mark solved'}">${isSolved(p) ? '✓' : ''}</button>
      <div class="prob-main">
        <div class="prob-title"><span class="uva tabular">UVa ${p.uva}</span> ${esc(p.title)}</div>
        <div class="prob-dates">${dates}</div>
      </div>
      <span class="count c${Math.min(p.count, 3)}">${p.count}×</span>
      <a class="btn btn-ghost btn-sm" href="https://vjudge.net/problem/UVA-${p.uva}" target="_blank" rel="noopener noreferrer">OPEN ↗</a>
    </li>`;
  }

  function render() {
    const q = query.trim().toLowerCase();
    const solvedN = D.problems.filter(isSolved).length;
    const next = D.problems.find((p) => !isSolved(p));
    let rank = 0;
    const ranks = new Map(D.problems.map((p) => [p.uva, rank++]));

    const sections = tiers.map((n) => {
      const all = D.problems.filter((p) => p.count === n);
      const done = all.filter(isSolved).length;
      const shown = all.filter((p) => (!hideSolved || !isSolved(p)) && (!q || String(p.uva).includes(q) || p.title.toLowerCase().includes(q)));
      return `<section class="tier">
        <div class="section-head"><h2>${tierName(n)}</h2><span class="section-hint tabular">${done}/${all.length} SOLVED</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${all.length ? (done / all.length) * 100 : 0}%"></div></div>
        ${shown.length ? `<ol class="prob-list">${shown.map((p) => row(p, ranks.get(p.uva))).join('')}</ol>` : '<p class="dim empty">Nothing to show here.</p>'}
      </section>`;
    }).join('');

    $('#main').innerHTML = `
      <section class="hero-card cpe-hero">
        <div class="hero-copy">
          <div class="eyebrow">CAREER // CPE 大學程式能力檢定</div>
          <h1 class="tabular">${solvedN}<span class="index-of">/${D.problems.length} SOLVED</span></h1>
          <p class="hero-desc">Every problem from ${D.exams.length} past CPE exams (${D.exams[0]} → ${D.exams[D.exams.length - 1]}), ranked from most repeated to least.
            Ties: most recently set first.${next ? ` Next up: <strong>UVa ${next.uva} ${esc(next.title)}</strong> (${next.count}×).` : ' All solved.'}</p>
          <p class="hero-desc dim small">Source: <a href="${D.source}" target="_blank" rel="noopener noreferrer">official CPE archive</a>.
            <span class="d-unv">Underlined dates</span> are from exams before ${D.VERIFIED_FROM}, read from a summary of the archive: check them there before relying on them.</p>
        </div>
        <div class="cut" aria-hidden="true"></div>
      </section>
      <div class="toolbar">
        <input id="q" class="search" type="search" placeholder="Search UVa number or title" value="${esc(query)}" />
        <label class="toggle"><input id="hide" type="checkbox" ${hideSolved ? 'checked' : ''}/> HIDE SOLVED</label>
      </div>
      ${sections}`;

    const qEl = $('#q');
    qEl.addEventListener('input', () => { query = qEl.value; const pos = qEl.selectionStart; render(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); });
    $('#hide').addEventListener('change', (e) => { hideSolved = e.target.checked; render(); });
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.check');
    if (b) toggle(Number(b.dataset.uva));
  });

  render();
})();
