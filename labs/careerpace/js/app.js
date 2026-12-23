/* CAREERPACE // APP
 * 00 OVERVIEW: countdown to your target, pipeline, next actions, deadlines.
 * 01 PORTFOLIO: projects moved through 4 milestones until they are SHIPPED (evidence a recruiter can see).
 * 02 APPLICATIONS: every application from WISHLIST to OFFER / CLOSED, with deadlines.
 */
(function () {
  'use strict';
  const S = window.CareerStore;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : ''); // links only open http(s) addresses
  const st = () => S.state;
  const VIEWS = [
    { id: 'overview', label: '00 OVERVIEW' },
    { id: 'portfolio', label: '01 PORTFOLIO' },
    { id: 'apps', label: '02 APPLICATIONS' }
  ];

  let editing = null;        // { kind: 'project' | 'app' | 'target', id: string | null }
  let appFilter = 'active';  // 'active' | 'all' | a status id

  /* ───────────── Dates ───────────── */
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  function daysUntil(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return null;
    const a = new Date(y, m - 1, d);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    return Math.round((a - b) / 86400000);
  }
  const fmtDays = (n) => (n == null ? '—' : n < 0 ? `${-n}D OVERDUE` : n === 0 ? 'TODAY' : `${n}D`);
  const dueClass = (n) => (n == null ? '' : n < 0 ? 'due-over' : n <= 7 ? 'due-soon' : '');
  const fmtDate = (iso) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase() : 'NO DEADLINE');

  /* ───────────── Model helpers ───────────── */
  const stage = (p) => S.MILESTONES.filter((m) => p.ms[m.id]).length;
  const shipped = (p) => stage(p) === S.MILESTONES.length;
  const nextMs = (p) => S.MILESTONES.find((m) => !p.ms[m.id]);
  const statusOf = (id) => S.STATUSES.find((s) => s.id === id) || S.STATUSES[0];
  const liveProjects = () => st().projects.filter((p) => !p.archived);
  const activeApps = () => st().apps.filter((a) => statusOf(a.status).active);
  const sentApps = () => st().apps.filter((a) => a.status !== 'wishlist');

  function nextActions() {
    const out = [];
    activeApps().filter((a) => a.status === 'wishlist' && a.deadline).forEach((a) => {
      const n = daysUntil(a.deadline);
      if (n <= 30) out.push({ rank: n, tag: 'APPLY', cls: dueClass(n), title: `${a.company} · ${a.role}`, sub: `DEADLINE ${fmtDays(n)}`, view: 'apps' });
    });
    activeApps().filter((a) => a.status === 'oa' || a.status === 'interview').forEach((a) => {
      out.push({ rank: -1, tag: 'PREPARE', cls: 'due-soon', title: `${a.company} · ${a.role}`, sub: statusOf(a.status).label, view: 'apps' });
    });
    liveProjects().filter((p) => !shipped(p)).forEach((p) => {
      out.push({ rank: 50 - stage(p), tag: 'SHIP', cls: '', title: p.name, sub: `NEXT: ${nextMs(p).label} · ${stage(p)}/${S.MILESTONES.length}`, view: 'portfolio' });
    });
    return out.sort((a, b) => a.rank - b.rank).slice(0, 6);
  }

  function save(kind, label) {
    if (kind) S.log(kind, label);
    if (!S.save()) toast('Save failed // Browser storage is full or blocked', true);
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

  function go(view) {
    st().ui.view = view;
    editing = null;
    S.save();
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    const view = st().ui.view || 'overview';
    $('#topbar-nav').innerHTML = VIEWS.map((v) => `<button class="nav-pill ${v.id === view ? 'active' : ''}" data-go="${v.id}">${v.label}</button>`).join('');
    const main = $('#main');
    if (view === 'portfolio') main.innerHTML = viewPortfolio();
    else if (view === 'apps') main.innerHTML = viewApps();
    else main.innerHTML = viewOverview();
    const f = $('form[data-form]', main);
    if (f) { const first = $('input, textarea', f); if (first && editing && editing.kind !== 'target') first.focus(); }
  }

  /* ───────────── 00 OVERVIEW ───────────── */
  function targetHTML() {
    const t = st().target;
    const n = daysUntil(t.date);
    if (!t.date || (editing && editing.kind === 'target')) {
      return `<form class="target-form" data-form="target">
        <div class="index-header"><span>TARGET</span><span class="badge badge-subtle tabular">WHAT ARE YOU AIMING AT?</span></div>
        <label class="field"><span>GOAL</span><input name="label" maxlength="60" placeholder="e.g. Summer 2027 AI/CV internships" value="${esc(t.label)}"></label>
        <label class="field"><span>APPLICATIONS OPEN / DEADLINE</span><input name="date" type="date" value="${esc(t.date)}"></label>
        <div class="form-actions"><button class="btn btn-primary btn-sm" type="submit">SET TARGET</button>
        ${t.date ? '<button class="btn btn-ghost btn-sm" type="button" data-act="cancel">CANCEL</button>' : ''}</div>
      </form>`;
    }
    const ship = liveProjects().filter(shipped).length;
    return `<div class="index-header"><span>TARGET // ${esc(t.label || 'UNNAMED')}</span><button class="badge badge-subtle tabular link-btn" data-act="edit-target">EDIT</button></div>
      <div class="index-score-row">
        <div class="index-score tabular ${n < 0 ? 'due-over' : ''}">${n == null ? '—' : Math.abs(n)}<span class="index-of">${n != null && n < 0 ? 'D PAST' : 'D'}</span></div>
        <div class="index-delta tabular">${fmtDate(t.date)}<br>SHIPPED: ${ship} · SENT: ${sentApps().length}</div>
      </div>
      <div class="domain-bars">${pipelineBars()}</div>`;
  }

  function pipelineBars() {
    const counts = S.STATUSES.map((s) => st().apps.filter((a) => a.status === s.id).length);
    const max = Math.max(1, ...counts);
    return S.STATUSES.map((s, i) => `<div class="domain-bar-item">
      <div class="domain-bar-label"><span>${s.label}</span><span class="tabular">${counts[i]}</span></div>
      <div class="bar-track"><div class="bar-fill ${s.id === 'offer' ? 'fill-ok' : s.id === 'rejected' ? 'fill-dim' : ''}" style="width:${(counts[i] / max) * 100}%"></div></div></div>`).join('');
  }

  function viewOverview() {
    const live = liveProjects();
    const ship = live.filter(shipped).length;
    const acts = nextActions();
    const upcoming = activeApps().filter((a) => a.deadline).map((a) => [a, daysUntil(a.deadline)])
      .filter(([, n]) => n <= 45).sort((x, y) => x[1] - y[1]).slice(0, 8);
    const log = st().log.slice(0, 25);
    const kindTag = { project: 'PROJECT', milestone: 'MILESTONE', app: 'APPLICATION', status: 'STATUS', target: 'TARGET' };

    return `
      <div class="hero-card">
        <div class="hero-copy">
          <div class="eyebrow">00 // CAREER LAB · PORTFOLIO & APPLICATIONS</div>
          <h1>CAREERPACE</h1>
          <p class="hero-desc tabular">Ship projects a recruiter can check. Track every application to a decision.<br>
            Portfolio: ${ship} of ${live.length} shipped · Applications: ${activeApps().length} active, ${sentApps().length} sent</p>
          <div class="hero-cta-row">
            <button class="btn btn-primary btn-lg" data-act="new-project">+ PROJECT</button>
            <button class="btn btn-secondary btn-lg" data-act="new-app">+ APPLICATION</button>
          </div>
        </div>
        <div class="cut" aria-hidden="true"></div>
        <div class="hero-index-card">${targetHTML()}</div>
      </div>

      <div class="telemetry-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>01 // NEXT ACTIONS</h3><p class="panel-sub tabular">Deadlines first, then interviews, then unshipped projects</p></div></div>
          ${acts.length ? `<div class="action-list">${acts.map((a) => `
            <button class="action-item" data-go="${a.view}">
              <span class="kind-tag ${a.cls}">${a.tag}</span>
              <span class="action-main"><strong>${esc(a.title)}</strong><span class="tabular ${a.cls}">${esc(a.sub)}</span></span>
              <span class="action-arrow">›</span>
            </button>`).join('')}</div>`
            : '<div class="empty-state">Nothing queued. Add a project or an application.</div>'}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>02 // DEADLINES</h3><p class="panel-sub tabular">Active applications · Next 45 days</p></div></div>
          ${upcoming.length ? `<div class="history-list">${upcoming.map(([a, n]) => `
            <div class="history-row"><div class="history-main">
              <span class="history-title">${esc(a.company)} · ${esc(a.role)}</span>
              <span class="history-meta">${statusOf(a.status).label} · ${fmtDate(a.deadline)}</span></div>
              <div class="history-metrics tabular"><span class="history-score ${dueClass(n)}">${fmtDays(n)}</span></div></div>`).join('')}</div>`
            : '<div class="empty-state">No deadlines in the next 45 days</div>'}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>03 // DATA</h3><p class="panel-sub tabular">Saved in this browser on every change</p></div></div>
          <div class="meta-list tabular" style="margin-bottom:12px">
            <div class="meta-row"><span>PROJECTS</span><strong>${st().projects.length}</strong></div>
            <div class="meta-row"><span>APPLICATIONS</span><strong>${st().apps.length}</strong></div>
            <div class="meta-row"><span>LOG ENTRIES</span><strong>${st().log.length}</strong></div>
          </div>
          <div class="panel-actions">
            <input type="file" id="import-file" accept=".json,application/json" hidden />
            <button class="btn btn-ghost btn-sm" data-act="import">IMPORT</button>
            <button class="btn btn-ghost btn-sm" data-act="export">EXPORT</button>
            <button class="btn btn-ghost btn-sm text-danger" data-act="reset">RESET</button>
          </div>
        </section>
      </div>

      <section class="panel log-panel">
        <div class="panel-head"><div><h3>04 // CAREER LOG</h3><p class="panel-sub tabular">Milestones · Status changes · New entries</p></div></div>
        ${log.length ? `<div class="history-list">${log.map((e) => {
          const d = new Date(e.t);
          return `<div class="history-row"><div class="history-main">
            <span class="history-title"><span class="kind-tag">${kindTag[e.kind] || esc(e.kind).toUpperCase()}</span>${esc(e.label)}</span>
            <span class="history-meta">${d.toLocaleDateString()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}</span></div></div>`;
        }).join('')}</div>` : '<div class="empty-state">No activity recorded</div>'}
      </section>`;
  }

  /* ───────────── 01 PORTFOLIO ───────────── */
  function projectForm(p) {
    const v = p || {};
    return `<form class="panel edit-form" data-form="project" data-id="${esc(v.id || '')}">
      <div class="panel-head"><div><h3>${p ? 'EDIT PROJECT' : 'NEW PROJECT'}</h3><p class="panel-sub tabular">Only the name is required. Fill the rest as it becomes True.</p></div></div>
      <div class="form-grid">
        <label class="field"><span>NAME *</span><input name="name" maxlength="80" required value="${esc(v.name)}" placeholder="e.g. Multi-object tracker"></label>
        <label class="field"><span>STACK</span><input name="stack" maxlength="120" value="${esc(v.stack)}" placeholder="e.g. Python · OpenCV · YOLOv8"></label>
        <label class="field span-2"><span>One-line pitch (what it does, for whom, how well)</span><input name="pitch" maxlength="200" value="${esc(v.pitch)}" placeholder="e.g. Tracks players in volleyball video at 25 FPS, 0.71 MOTA"></label>
        <label class="field"><span>REPO URL</span><input name="repo" type="url" maxlength="300" value="${esc(v.repo)}" placeholder="https://github.com/…"></label>
        <label class="field"><span>DEMO URL</span><input name="demo" type="url" maxlength="300" value="${esc(v.demo)}" placeholder="video, GIF or live link"></label>
        <label class="field span-2"><span>NOTES</span><textarea name="notes" rows="2" maxlength="1000">${esc(v.notes)}</textarea></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary btn-sm" type="submit">${p ? 'SAVE' : 'ADD PROJECT'}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-act="cancel">CANCEL</button>
      </div>
    </form>`;
  }

  function projectCard(p, i) {
    const n = stage(p);
    const done = shipped(p);
    const nm = nextMs(p);
    const link = (u, label) => (safeUrl(u) ? `<a class="proj-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '');
    return `<article class="module-card proj-card ${done ? 'shipped' : ''} ${p.archived ? 'archived' : ''}">
      <div class="module-top"><span class="module-tag">P${pad2(i + 1)} // ${done ? 'SHIPPED' : `STAGE ${n}/${S.MILESTONES.length}`}</span>
        <span class="module-best tabular">${done ? '<span class="status-ok">SHIPPED</span>' : p.archived ? 'ARCHIVED' : nm ? 'NEXT: ' + nm.label : ''}</span></div>
      <h3>${esc(p.name)}</h3>
      ${p.pitch ? `<p>${esc(p.pitch)}</p>` : '<p class="dim">No pitch yet. Write one sentence: what it does, for whom, how well.</p>'}
      ${p.stack ? `<div class="proj-stack tabular">${esc(p.stack)}</div>` : ''}
      <div class="ms-list">${S.MILESTONES.map((m, k) => `
        <button class="ms ${p.ms[m.id] ? 'done' : ''} ${nm && nm.id === m.id ? 'next' : ''}" data-act="toggle-ms" data-id="${p.id}" data-ms="${m.id}" title="${esc(m.desc)}">
          <span class="ms-box"></span><span class="ms-idx">M${k + 1}</span><span class="ms-label">${m.label}</span>
          <span class="ms-date tabular">${p.ms[m.id] ? new Date(p.ms[m.id]).toLocaleDateString() : ''}</span>
        </button>`).join('')}</div>
      ${nm && !p.archived ? `<div class="ms-hint"><span>DONE MEANS</span>${esc(nm.desc)}</div>` : ''}
      <div class="proj-foot">
        ${link(p.repo, 'REPO')}${link(p.demo, 'DEMO')}
        <span class="spacer"></span>
        <button class="btn btn-ghost btn-sm" data-act="edit-project" data-id="${p.id}">EDIT</button>
        <button class="btn btn-ghost btn-sm" data-act="archive-project" data-id="${p.id}">${p.archived ? 'RESTORE' : 'ARCHIVE'}</button>
        ${p.archived ? `<button class="btn btn-ghost btn-sm text-danger" data-act="delete-project" data-id="${p.id}">DELETE</button>` : ''}
      </div>
    </article>`;
  }

  function viewPortfolio() {
    const all = st().projects;
    const live = all.filter((p) => !p.archived).sort((a, b) => shipped(a) - shipped(b) || stage(b) - stage(a));
    const arch = all.filter((p) => p.archived);
    const form = editing && editing.kind === 'project' ? projectForm(all.find((p) => p.id === editing.id)) : '';
    const shipCount = live.filter(shipped).length;
    return `
      <div class="section-head">
        <h2>PORTFOLIO // ${shipCount}/${live.length} SHIPPED</h2>
        <span class="section-hint tabular">A project counts when all 4 milestones are done · Hover a milestone to see what done means</span>
      </div>
      <div class="view-actions"><button class="btn btn-primary" data-act="new-project">+ NEW PROJECT</button></div>
      ${form}
      ${live.length ? `<div class="modules-grid">${live.map((p) => projectCard(p, all.indexOf(p))).join('')}</div>`
        : form ? '' : `<div class="empty-state big">No projects yet. Add the one you're closest to finishing; a shipped small project beats an unfinished big one.</div>`}
      ${arch.length ? `<div class="section-head cat-head"><h2>ARCHIVED <span class="cat-count">// ${arch.length}</span></h2><span class="section-hint tabular">Parked · Not counted</span></div>
        <div class="modules-grid">${arch.map((p) => projectCard(p, all.indexOf(p))).join('')}</div>` : ''}`;
  }

  /* ───────────── 02 APPLICATIONS ───────────── */
  function appForm(a) {
    const v = a || { status: 'wishlist' };
    return `<form class="panel edit-form" data-form="app" data-id="${esc(v.id || '')}">
      <div class="panel-head"><div><h3>${a ? 'EDIT APPLICATION' : 'NEW APPLICATION'}</h3><p class="panel-sub tabular">Company and role are required. Add the deadline so it shows up in next actions.</p></div></div>
      <div class="form-grid">
        <label class="field"><span>COMPANY *</span><input name="company" maxlength="80" required value="${esc(v.company)}"></label>
        <label class="field"><span>ROLE *</span><input name="role" maxlength="100" required value="${esc(v.role)}" placeholder="e.g. Computer Vision Intern"></label>
        <label class="field"><span>DEADLINE</span><input name="deadline" type="date" value="${esc(v.deadline)}"></label>
        <label class="field"><span>STATUS</span><select name="status">${S.STATUSES.map((s) => `<option value="${s.id}" ${s.id === v.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
        <label class="field span-2"><span>POSTING URL</span><input name="link" type="url" maxlength="300" value="${esc(v.link)}" placeholder="https://…"></label>
        <label class="field span-2"><span>Notes (contacts, what they asked, what to prepare)</span><textarea name="notes" rows="2" maxlength="1500">${esc(v.notes)}</textarea></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary btn-sm" type="submit">${a ? 'SAVE' : 'ADD APPLICATION'}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-act="cancel">CANCEL</button>
      </div>
    </form>`;
  }

  function appRow(a) {
    const n = statusOf(a.status).active ? daysUntil(a.deadline) : null;
    const lastMove = a.history.length ? new Date(a.history[a.history.length - 1].t).toLocaleDateString() : '';
    return `<div class="app-row status-${a.status}">
      <div class="app-main">
        <strong>${esc(a.company)}</strong><span>${esc(a.role)}</span>
        ${a.notes ? `<span class="app-notes">${esc(a.notes)}</span>` : ''}
      </div>
      <div class="app-due tabular"><span class="${dueClass(n)}">${a.deadline ? (statusOf(a.status).active ? fmtDays(n) : '—') : '—'}</span><span class="dim">${a.deadline ? fmtDate(a.deadline) : 'NO DEADLINE'}</span></div>
      <label class="mini-select app-status"><span>STATUS${lastMove ? ' · ' + lastMove : ''}</span>
        <select data-act="status" data-id="${a.id}">${S.STATUSES.map((s) => `<option value="${s.id}" ${s.id === a.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
      <div class="app-btns">
        ${safeUrl(a.link) ? `<a class="btn btn-ghost btn-sm" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">POSTING ↗</a>` : ''}
        <button class="btn btn-ghost btn-sm" data-act="edit-app" data-id="${a.id}">EDIT</button>
        <button class="btn btn-ghost btn-sm text-danger" data-act="delete-app" data-id="${a.id}">DELETE</button>
      </div>
    </div>`;
  }

  function viewApps() {
    const all = st().apps;
    const filtered = all.filter((a) => appFilter === 'all' || (appFilter === 'active' ? statusOf(a.status).active : a.status === appFilter));
    const sorted = filtered.slice().sort((a, b) => {
      const da = a.deadline || '9999', db = b.deadline || '9999';
      return (statusOf(b.status).active - statusOf(a.status).active) || da.localeCompare(db) || a.company.localeCompare(b.company);
    });
    const chips = [['active', 'ACTIVE', activeApps().length], ['all', 'ALL', all.length]]
      .concat(S.STATUSES.map((s) => [s.id, s.label, all.filter((a) => a.status === s.id).length]));
    const form = editing && editing.kind === 'app' ? appForm(all.find((a) => a.id === editing.id)) : '';
    return `
      <div class="section-head">
        <h2>APPLICATIONS // ${activeApps().length} ACTIVE</h2>
        <span class="section-hint tabular">Sorted by deadline · Change status in place; every move is logged</span>
      </div>
      <div class="view-actions">
        <button class="btn btn-primary" data-act="new-app">+ NEW APPLICATION</button>
        <div class="chips">${chips.map(([id, label, c]) => `<button class="chip ${appFilter === id ? 'active' : ''}" data-act="filter" data-id="${id}">${label} <span class="tabular">${c}</span></button>`).join('')}</div>
      </div>
      ${form}
      ${sorted.length ? `<div class="app-list">${sorted.map(appRow).join('')}</div>`
        : form ? '' : `<div class="empty-state big">${all.length ? 'Nothing in this filter' : 'No applications yet. Start a wishlist: roles you want, with their deadlines.'}</div>`}`;
  }

  /* ───────────── Actions ───────────── */
  function onClick(e) {
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) { go(goBtn.dataset.go); return; }
    const b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'SELECT') return;
    const id = b.dataset.id;
    const P = st().projects, A = st().apps;
    switch (b.dataset.act) {
      case 'new-project': st().ui.view = 'portfolio'; editing = { kind: 'project', id: null }; render(); break;
      case 'new-app': st().ui.view = 'apps'; editing = { kind: 'app', id: null }; render(); break;
      case 'edit-project': editing = { kind: 'project', id }; render(); window.scrollTo(0, 0); break;
      case 'edit-app': editing = { kind: 'app', id }; render(); window.scrollTo(0, 0); break;
      case 'edit-target': editing = { kind: 'target', id: null }; render(); break;
      case 'cancel': editing = null; render(); break;
      case 'filter': appFilter = id; render(); break;
      case 'toggle-ms': {
        const p = P.find((x) => x.id === id);
        if (!p) return;
        const m = S.MILESTONES.find((x) => x.id === b.dataset.ms);
        p.ms[m.id] = p.ms[m.id] ? null : Date.now();
        p.updated = Date.now();
        if (p.ms[m.id]) {
          save('milestone', `${p.name} · ${m.label}`);
          toast(shipped(p) ? `${p.name.toUpperCase()} // SHIPPED` : `${m.label} DONE // ${stage(p)}/${S.MILESTONES.length}`);
        } else save();
        render();
        break;
      }
      case 'archive-project': {
        const p = P.find((x) => x.id === id);
        p.archived = !p.archived; p.updated = Date.now();
        save('project', `${p.name} ${p.archived ? 'archived' : 'restored'}`);
        render();
        break;
      }
      case 'delete-project': {
        const p = P.find((x) => x.id === id);
        if (!window.confirm(`Delete "${p.name}" permanently? Export first if you might want it back.`)) return;
        st().projects = P.filter((x) => x.id !== id);
        save('project', `${p.name} deleted`);
        render();
        break;
      }
      case 'delete-app': {
        const a = A.find((x) => x.id === id);
        if (!window.confirm(`Delete the ${a.company} application permanently?`)) return;
        st().apps = A.filter((x) => x.id !== id);
        save('app', `${a.company} · ${a.role} deleted`);
        render();
        break;
      }
      case 'export': {
        const blob = new Blob([S.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `careerpace-${todayISO()}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('EXPORTED');
        break;
      }
      case 'import': $('#import-file').click(); break;
      case 'reset':
        if (!window.confirm('Erase every project, application and log entry? Export first if you want a backup.')) return;
        S.reset(); editing = null; render(); toast('ALL CAREER DATA ERASED', true);
        break;
    }
  }

  function onChange(e) {
    if (e.target.id === 'import-file') {
      const file = e.target.files[0];
      if (!file) return;
      file.text().then((txt) => {
        try { S.importJSON(txt); toast('IMPORTED'); render(); } catch (err) { toast('IMPORT FAILED // ' + err.message.toUpperCase(), true); }
      });
      return;
    }
    if (e.target.dataset.act === 'status') {
      const a = st().apps.find((x) => x.id === e.target.dataset.id);
      if (!a) return;
      a.status = e.target.value;
      a.history.push({ s: a.status, t: Date.now() });
      a.updated = Date.now();
      save('status', `${a.company} · ${a.role} → ${statusOf(a.status).label}`);
      toast(`${a.company.toUpperCase()} → ${statusOf(a.status).label}`);
      render();
    }
  }

  function onSubmit(e) {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f).entries());
    Object.keys(v).forEach((k) => { v[k] = String(v[k]).trim(); });
    const kind = f.dataset.form;
    const now = Date.now();

    if (kind === 'target') {
      st().target = { label: v.label, date: v.date };
      editing = null;
      save('target', v.date ? `${v.label || 'Target'} · ${fmtDate(v.date)}` : 'Target cleared');
      render();
      return;
    }
    if (kind === 'project') {
      if (!v.name) return;
      const existing = st().projects.find((p) => p.id === f.dataset.id);
      if (existing) {
        Object.assign(existing, { name: v.name, stack: v.stack, pitch: v.pitch, repo: v.repo, demo: v.demo, notes: v.notes, updated: now });
        save();
      } else {
        st().projects.push({ id: S.uid(), name: v.name, stack: v.stack, pitch: v.pitch, repo: v.repo, demo: v.demo, notes: v.notes,
          archived: false, ms: { runs: null, readme: null, results: null, published: null }, created: now, updated: now });
        save('project', `${v.name} added`);
        toast('Project added // Tick milestones as they become True');
      }
    } else if (kind === 'app') {
      if (!v.company || !v.role) return;
      const existing = st().apps.find((a) => a.id === f.dataset.id);
      if (existing) {
        const moved = existing.status !== v.status;
        Object.assign(existing, { company: v.company, role: v.role, deadline: v.deadline, link: v.link, notes: v.notes, status: v.status, updated: now });
        if (moved) { existing.history.push({ s: v.status, t: now }); save('status', `${v.company} · ${v.role} → ${statusOf(v.status).label}`); } else save();
      } else {
        st().apps.push({ id: S.uid(), company: v.company, role: v.role, deadline: v.deadline, link: v.link, notes: v.notes, status: v.status,
          history: [{ s: v.status, t: now }], created: now, updated: now });
        save('app', `${v.company} · ${v.role} (${statusOf(v.status).label})`);
        toast('APPLICATION ADDED');
      }
    }
    editing = null;
    render();
  }

  /* ───────────── Boot ───────────── */
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && editing) { editing = null; render(); } });
  $('#brand-home').onclick = () => go('overview');
  render();
})();
