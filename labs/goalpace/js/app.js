/* GOALPACE // APP
 * 00 OVERVIEW: every goal's progress, this week's actions across goals, log.
 * GOAL PAGE: milestones by stage, a brief (for brand goals), this week's actions, journal.
 * The loop: pick the next milestone → write 1–3 concrete actions for this week → do them → tick the milestone.
 */
(function () {
  'use strict';
  const S = window.GoalStore;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const st = () => S.state;

  let editing = null; // { kind: 'goal' | 'brief', id: string | null }

  /* ───────────── Dates ───────────── */
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  function daysUntil(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return null;
    const b = new Date(); b.setHours(0, 0, 0, 0);
    return Math.round((new Date(y, m - 1, d) - b) / 86400000);
  }
  const fmtDays = (n) => (n == null ? 'NO DATE' : n < 0 ? `${-n}D OVERDUE` : n === 0 ? 'TODAY' : `${n}D LEFT`);
  const dueClass = (n) => (n == null ? '' : n < 0 ? 'due-over' : n <= 14 ? 'due-soon' : '');
  const fmtDate = (iso) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase() : 'NO TARGET DATE');
  function weekStart() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  const stamp = (t) => { const d = new Date(t); return `${d.toLocaleDateString()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };

  /* ───────────── Model helpers ───────────── */
  const goal = (id) => st().goals.find((g) => g.id === id);
  const items = (g) => g.stages.reduce((a, s) => a.concat(s.items), []);
  const doneCount = (g) => items(g).filter((i) => i.done).length;
  const pct = (g) => { const n = items(g).length; return n ? Math.round((doneCount(g) / n) * 100) : 0; };
  const nextItem = (g) => { for (const s of g.stages) for (const i of s.items) if (!i.done) return { stage: s, item: i }; return null; };
  const statusLabel = (id) => (S.STATUSES.find((s) => s.id === id) || S.STATUSES[0]).label;
  // This week's list: everything still open, plus what was finished since Monday.
  const weekActions = (g) => g.actions.filter((a) => !a.done || a.done >= weekStart());
  const activeGoals = () => st().goals.filter((g) => g.status === 'active');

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
    let view = st().ui.view || 'overview';
    const g = view.startsWith('goal:') ? goal(view.slice(5)) : null;
    if (view !== 'overview' && !g) view = st().ui.view = 'overview';
    const pills = [['overview', '00 OVERVIEW']].concat(st().goals.filter((x) => x.status !== 'done' || (g && g.id === x.id))
      .map((x) => ['goal:' + x.id, `G${pad2(st().goals.indexOf(x) + 1)} ${x.name.toUpperCase()}`]));
    $('#topbar-nav').innerHTML = pills.map(([id, label]) => `<button class="nav-pill ${id === view ? 'active' : ''}" data-go="${esc(id)}" title="${esc(label)}">${esc(label)}</button>`).join('');
    $('#main').innerHTML = g ? viewGoal(g) : viewOverview();
    const f = $('form[data-form="goal"], form[data-form="brief"]');
    if (f) { const first = $('input, textarea', f); if (first) first.focus(); }
  }

  /* ───────────── Shared pieces ───────────── */
  function actionRow(g, a, showGoal) {
    return `<div class="act-row ${a.done ? 'done' : ''}">
      <button class="act-box" data-act="toggle-action" data-gid="${g.id}" data-id="${a.id}" aria-label="${a.done ? 'Mark not done' : 'Mark done'}"></button>
      <span class="act-text">${esc(a.text)}${showGoal ? `<span class="act-goal" data-go="goal:${g.id}">${esc(g.name)}</span>` : ''}</span>
      <button class="act-del" data-act="delete-action" data-gid="${g.id}" data-id="${a.id}" title="Remove">×</button>
    </div>`;
  }

  function goalForm(g) {
    const v = g || { template: 'brand' };
    return `<form class="panel edit-form" data-form="goal" data-id="${esc(v.id || '')}">
      <div class="panel-head"><div><h3>${g ? 'EDIT GOAL' : 'NEW GOAL'}</h3><p class="panel-sub tabular">A goal is something you can finish. Name it so you'll know when it's done.</p></div></div>
      <div class="form-grid">
        <label class="field"><span>GOAL *</span><input name="name" maxlength="60" required value="${esc(v.name)}" placeholder="e.g. Launch my brand"></label>
        <label class="field"><span>TARGET DATE</span><input name="date" type="date" value="${esc(v.date)}"></label>
        <label class="field span-2"><span>WHY IT MATTERS TO YOU</span><input name="why" maxlength="200" value="${esc(v.why)}" placeholder="One sentence you'll read on the days you don't feel like it"></label>
        ${g ? '' : `<label class="field span-2"><span>START FROM</span><select name="template">${Object.entries(S.TEMPLATES).map(([id, t]) => `<option value="${id}" ${id === v.template ? 'selected' : ''}>${t.label} · ${t.hint}</option>`).join('')}</select></label>`}
      </div>
      <div class="form-actions">
        <button class="btn btn-primary btn-sm" type="submit">${g ? 'SAVE' : 'CREATE GOAL'}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-act="cancel">CANCEL</button>
      </div>
    </form>`;
  }

  /* ───────────── 00 OVERVIEW ───────────── */
  function goalCard(g) {
    const n = daysUntil(g.date);
    const nx = nextItem(g);
    const wa = weekActions(g);
    return `<article class="module-card goal-card status-${g.status}">
      <div class="module-top"><span class="module-tag">G${pad2(st().goals.indexOf(g) + 1)} // ${S.TEMPLATES[g.template].label}</span>
        <span class="module-best tabular ${g.status === 'done' ? 'status-ok' : g.status === 'paused' ? 'dim' : dueClass(n)}">${g.status === 'active' ? fmtDays(n) : statusLabel(g.status)}</span></div>
      <h3>${esc(g.name)}</h3>
      ${g.why ? `<p>${esc(g.why)}</p>` : ''}
      <div class="goal-progress">
        <div class="domain-bar-label"><span>MILESTONES</span><span class="tabular">${doneCount(g)}/${items(g).length} · ${pct(g)}%</span></div>
        <div class="bar-track"><div class="bar-fill ${pct(g) === 100 ? 'fill-ok' : ''}" style="width:${pct(g)}%"></div></div>
        <div class="stage-dots">${g.stages.map((s) => { const d = s.items.filter((i) => i.done).length; return `<span class="stage-dot ${s.items.length && d === s.items.length ? 'full' : d ? 'part' : ''}" title="${esc(s.label)} ${d}/${s.items.length}">${esc(s.label)}</span>`; }).join('')}</div>
      </div>
      <div class="ms-hint"><span>NEXT</span>${nx ? `${esc(nx.stage.label)} · ${esc(nx.item.label)}` : items(g).length ? 'All milestones done.' : 'Add your first milestone.'}</div>
      <div class="proj-foot"><span class="tabular dim">THIS WEEK: ${wa.filter((a) => a.done).length}/${wa.length} ACTIONS</span><span class="spacer"></span>
        <button class="btn btn-secondary btn-sm" data-go="goal:${g.id}">OPEN →</button></div>
    </article>`;
  }

  function viewOverview() {
    const goals = st().goals;
    const order = { active: 0, paused: 1, done: 2 };
    const sorted = goals.slice().sort((a, b) => order[a.status] - order[b.status] || (a.date || '9999').localeCompare(b.date || '9999'));
    const act = activeGoals();
    const week = act.flatMap((g) => weekActions(g).map((a) => [g, a]));
    const open = week.filter(([, a]) => !a.done);
    const doneW = week.length - open.length;
    const log = st().log.slice(0, 25);
    const kindTag = { goal: 'GOAL', milestone: 'MILESTONE', action: 'ACTION', journal: 'JOURNAL', status: 'STATUS' };
    const form = editing && editing.kind === 'goal' && !editing.id ? goalForm(null) : '';

    return `
      <div class="hero-card">
        <div class="hero-copy">
          <div class="eyebrow">00 // PERSONAL GOALS LAB · THINGS YOU WANT TO BUILD, START OR BECOME</div>
          <h1>GOALPACE</h1>
          <p class="hero-desc tabular">Pick the next milestone. Write 1–3 actions for this week. Do them. Tick it off.<br>
            Goals: ${act.length} active, ${goals.filter((g) => g.status === 'done').length} done</p>
          <div class="hero-cta-row"><button class="btn btn-primary btn-lg" data-act="new-goal">+ NEW GOAL</button></div>
        </div>
        <div class="cut" aria-hidden="true"></div>
        <div class="hero-index-card">
          <div class="index-header"><span>THIS WEEK</span><span class="badge badge-subtle tabular">SINCE MONDAY</span></div>
          <div class="index-score-row">
            <div class="index-score tabular">${doneW}<span class="index-of">/${week.length}</span></div>
            <div class="index-delta tabular">ACTIONS DONE<br>${open.length} OPEN ACROSS ${act.length} GOAL${act.length === 1 ? '' : 'S'}</div>
          </div>
          <div class="domain-bars">${act.slice(0, 5).map((g) => `<div class="domain-bar-item">
            <div class="domain-bar-label"><span>${esc(g.name.toUpperCase())}</span><span class="tabular">${pct(g)}%</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct(g)}%"></div></div></div>`).join('') || '<div class="empty-state">No active goals</div>'}</div>
        </div>
      </div>

      ${form}
      <div class="section-head"><h2>GOALS // ${goals.length}</h2><span class="section-hint tabular">Active first, nearest target date first</span></div>
      ${sorted.length ? `<div class="modules-grid">${sorted.map(goalCard).join('')}</div>`
        : form ? '' : '<div class="empty-state big">No goals yet. Start with the one you think about most.</div>'}

      <div class="telemetry-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>01 // THIS WEEK'S ACTIONS</h3><p class="panel-sub tabular">All active goals · Add them on each goal's page</p></div></div>
          ${week.length ? `<div class="act-list">${open.concat(week.filter(([, a]) => a.done)).map(([g, a]) => actionRow(g, a, true)).join('')}</div>`
            : '<div class="empty-state">No actions this week. Open a goal and write one.</div>'}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>02 // LOG</h3><p class="panel-sub tabular">Milestones · Actions · Journal</p></div></div>
          ${log.length ? `<div class="history-list log-scroll">${log.map((e) => `<div class="history-row"><div class="history-main">
            <span class="history-title"><span class="kind-tag">${kindTag[e.kind] || esc(e.kind).toUpperCase()}</span>${esc(e.label)}</span>
            <span class="history-meta">${stamp(e.t)}</span></div></div>`).join('')}</div>` : '<div class="empty-state">No activity recorded</div>'}
        </section>
        <section class="panel">
          <div class="panel-head"><div><h3>03 // DATA</h3><p class="panel-sub tabular">Saved in this browser on every change</p></div></div>
          <div class="meta-list tabular" style="margin-bottom:12px">
            <div class="meta-row"><span>GOALS</span><strong>${goals.length}</strong></div>
            <div class="meta-row"><span>LOG ENTRIES</span><strong>${st().log.length}</strong></div>
          </div>
          <div class="panel-actions">
            <input type="file" id="import-file" accept=".json,application/json" hidden />
            <button class="btn btn-ghost btn-sm" data-act="import">IMPORT</button>
            <button class="btn btn-ghost btn-sm" data-act="export">EXPORT</button>
            <button class="btn btn-ghost btn-sm text-danger" data-act="reset">RESET</button>
          </div>
        </section>
      </div>`;
  }

  /* ───────────── GOAL PAGE ───────────── */
  function briefPanel(g) {
    const fields = S.TEMPLATES[g.template].brief;
    if (!fields.length) return '';
    const filled = fields.filter((f) => (g.brief[f.id] || '').trim()).length;
    if (editing && editing.kind === 'brief') {
      return `<form class="panel edit-form" data-form="brief" data-id="${g.id}">
        <div class="panel-head"><div><h3>BRIEF</h3><p class="panel-sub tabular">Short answers. You can change them as you learn.</p></div></div>
        <div class="form-grid">${fields.map((f) => `<label class="field ${f.wide ? 'span-2' : ''}"><span>${f.label}</span>
          <input name="${f.id}" maxlength="240" value="${esc(g.brief[f.id])}" placeholder="${esc(f.ph)}"></label>`).join('')}</div>
        <div class="form-actions"><button class="btn btn-primary btn-sm" type="submit">SAVE BRIEF</button>
          <button class="btn btn-ghost btn-sm" type="button" data-act="cancel">CANCEL</button></div>
      </form>`;
    }
    return `<section class="panel">
      <div class="panel-head"><div><h3>BRIEF // ${filled}/${fields.length}</h3><p class="panel-sub tabular">The brand on one page</p></div>
        <button class="btn btn-ghost btn-sm" data-act="edit-brief">EDIT</button></div>
      <div class="brief-list">${fields.map((f) => `<div class="brief-row ${f.wide ? 'wide' : ''}"><span>${f.label}</span>
        ${(g.brief[f.id] || '').trim() ? `<strong>${esc(g.brief[f.id])}</strong>` : '<em>—</em>'}</div>`).join('')}</div>
    </section>`;
  }

  function stageBlock(g, s, si, nx) {
    const d = s.items.filter((i) => i.done).length;
    return `<div class="stage">
      <div class="stage-head"><span>S${si + 1} // ${esc(s.label)}</span><span class="tabular ${s.items.length && d === s.items.length ? 'status-ok' : ''}">${d}/${s.items.length}</span></div>
      <div class="ms-list">${s.items.map((it) => `
        <div class="ms-wrap">
          <button class="ms ${it.done ? 'done' : ''} ${nx && nx.item.id === it.id ? 'next' : ''}" data-act="toggle-ms" data-id="${it.id}" title="${esc(it.desc)}">
            <span class="ms-box"></span><span class="ms-label">${esc(it.label)}</span>
            <span class="ms-date tabular">${it.done ? new Date(it.done).toLocaleDateString() : ''}</span>
          </button>
          ${it.custom ? `<button class="act-del" data-act="delete-ms" data-id="${it.id}" title="Remove milestone">×</button>` : ''}
        </div>`).join('')}
        <form class="ms-add" data-form="ms" data-stage="${s.id}"><input name="label" maxlength="80" placeholder="+ add a milestone to ${esc(s.label)}"></form>
      </div>
    </div>`;
  }

  function viewGoal(g) {
    const n = daysUntil(g.date);
    const nx = nextItem(g);
    const wa = weekActions(g);
    const openA = wa.filter((a) => !a.done), doneA = wa.filter((a) => a.done);
    const form = editing && editing.kind === 'goal' && editing.id === g.id ? goalForm(g) : '';
    return `
      ${form}
      <div class="goal-head">
        <div>
          <div class="eyebrow">G${pad2(st().goals.indexOf(g) + 1)} // ${S.TEMPLATES[g.template].label} · ${fmtDate(g.date)}</div>
          <h2>${esc(g.name)}</h2>
          ${g.why ? `<p class="goal-why">${esc(g.why)}</p>` : ''}
        </div>
        <div class="goal-head-side">
          <div class="goal-days tabular ${g.status === 'active' ? dueClass(n) : ''}">${g.status === 'active' ? fmtDays(n) : statusLabel(g.status)}</div>
          <div class="goal-head-btns">
            <label class="mini-select"><select data-act="status" data-id="${g.id}">${S.STATUSES.map((s) => `<option value="${s.id}" ${s.id === g.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
            <button class="btn btn-ghost btn-sm" data-act="edit-goal" data-id="${g.id}">EDIT</button>
            <button class="btn btn-ghost btn-sm text-danger" data-act="delete-goal" data-id="${g.id}">DELETE</button>
          </div>
        </div>
      </div>

      <div class="goal-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>MILESTONES // ${doneCount(g)}/${items(g).length}</h3>
            <p class="panel-sub tabular">In order · Hover one to see what done means · Click to tick</p></div></div>
          ${nx ? `<div class="next-box"><span>NEXT UP</span><strong>${esc(nx.item.label)}</strong>${nx.item.desc ? `<p>${esc(nx.item.desc)}</p>` : ''}</div>`
            : items(g).length ? '<div class="next-box done"><span>ALL MILESTONES DONE</span><strong>Mark the goal DONE, or add the next stage below.</strong></div>' : ''}
          ${g.stages.map((s, i) => stageBlock(g, s, i, nx)).join('')}
          <form class="ms-add stage-add" data-form="stage"><input name="label" maxlength="40" placeholder="+ add a stage (e.g. GROW)"></form>
        </section>

        <div class="goal-side">
          <section class="panel">
            <div class="panel-head"><div><h3>THIS WEEK // ${doneA.length}/${wa.length}</h3><p class="panel-sub tabular">1–3 concrete actions toward the next milestone</p></div></div>
            <form class="act-add" data-form="action" data-id="${g.id}"><input name="text" maxlength="140" placeholder="${nx ? esc('e.g. for ' + nx.item.label.toLowerCase() + ': …') : 'What will you do this week?'}">
              <button class="btn btn-primary btn-sm" type="submit">ADD</button></form>
            ${wa.length ? `<div class="act-list">${openA.concat(doneA).map((a) => actionRow(g, a, false)).join('')}</div>` : '<div class="empty-state">No actions yet this week</div>'}
          </section>
          ${briefPanel(g)}
          <section class="panel">
            <div class="panel-head"><div><h3>JOURNAL // ${g.journal.length}</h3><p class="panel-sub tabular">Ideas, decisions, what you learned</p></div></div>
            <form class="journal-add" data-form="journal" data-id="${g.id}"><textarea name="text" rows="2" maxlength="2000" placeholder="Write a note…"></textarea>
              <button class="btn btn-secondary btn-sm" type="submit">ADD NOTE</button></form>
            ${g.journal.length ? `<div class="journal-list">${g.journal.map((j, i) => `<div class="journal-entry">
              <div class="journal-meta tabular"><span>${stamp(j.t)}</span><button class="act-del" data-act="delete-note" data-id="${g.id}" data-i="${i}" title="Remove">×</button></div>
              <p>${esc(j.text)}</p></div>`).join('')}</div>` : ''}
          </section>
        </div>
      </div>`;
  }

  /* ───────────── Actions ───────────── */
  function currentGoal() { const v = st().ui.view || ''; return v.startsWith('goal:') ? goal(v.slice(5)) : null; }
  function findItem(g, id) { for (const s of g.stages) { const it = s.items.find((x) => x.id === id); if (it) return { s, it }; } return null; }

  function onClick(e) {
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) { go(goBtn.dataset.go); return; }
    const b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'SELECT') return;
    const id = b.dataset.id;
    const G = st().goals;
    switch (b.dataset.act) {
      case 'new-goal': st().ui.view = 'overview'; editing = { kind: 'goal', id: null }; render(); window.scrollTo(0, 0); break;
      case 'edit-goal': editing = { kind: 'goal', id }; render(); window.scrollTo(0, 0); break;
      case 'edit-brief': editing = { kind: 'brief', id }; render(); break;
      case 'cancel': editing = null; render(); break;
      case 'toggle-ms': {
        const g = currentGoal(); const f = g && findItem(g, id);
        if (!f) return;
        f.it.done = f.it.done ? null : Date.now();
        g.updated = Date.now();
        if (f.it.done) {
          save('milestone', `${g.name} · ${f.it.label}`);
          toast(pct(g) === 100 ? `${g.name.toUpperCase()} // ALL MILESTONES DONE` : `${f.it.label} // ${doneCount(g)}/${items(g).length}`);
        } else save();
        render();
        break;
      }
      case 'delete-ms': {
        const g = currentGoal(); const f = g && findItem(g, id);
        if (!f) return;
        f.s.items = f.s.items.filter((x) => x.id !== id);
        save(); render();
        break;
      }
      case 'toggle-action': {
        const g = goal(b.dataset.gid); const a = g && g.actions.find((x) => x.id === id);
        if (!a) return;
        a.done = a.done ? null : Date.now();
        if (a.done) { save('action', `${g.name} · ${a.text}`); toast('ACTION DONE'); } else save();
        render();
        break;
      }
      case 'delete-action': {
        const g = goal(b.dataset.gid);
        if (!g) return;
        g.actions = g.actions.filter((x) => x.id !== id);
        save(); render();
        break;
      }
      case 'delete-note': {
        const g = goal(id);
        if (!g || !window.confirm('Delete this note?')) return;
        g.journal.splice(Number(b.dataset.i), 1);
        save(); render();
        break;
      }
      case 'delete-goal': {
        const g = goal(id);
        if (!g || !window.confirm(`Delete "${g.name}" with all its milestones, actions and notes? Export first if you might want it back.`)) return;
        st().goals = G.filter((x) => x.id !== id);
        save('goal', `${g.name} deleted`);
        go('overview');
        break;
      }
      case 'export': {
        const blob = new Blob([S.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `goalpace-${todayISO()}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('EXPORTED');
        break;
      }
      case 'import': $('#import-file').click(); break;
      case 'reset':
        if (!window.confirm('Erase every goal, milestone, action and note? Export first if you want a backup.')) return;
        S.reset(); editing = null; render(); toast('ALL GOAL DATA ERASED', true);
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
      const g = goal(e.target.dataset.id);
      if (!g) return;
      g.status = e.target.value;
      g.updated = Date.now();
      save('status', `${g.name} → ${statusLabel(g.status)}`);
      toast(`${g.name.toUpperCase()} → ${statusLabel(g.status)}`);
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
    const g = currentGoal();

    if (kind === 'goal') {
      if (!v.name) return;
      const existing = goal(f.dataset.id);
      if (existing) {
        Object.assign(existing, { name: v.name, why: v.why, date: v.date, updated: Date.now() });
        save();
        editing = null;
        render();
      } else {
        const ng = S.makeGoal(v);
        st().goals.push(ng);
        save('goal', `${ng.name} started`);
        toast('GOAL CREATED // WRITE THIS WEEK\'S FIRST ACTION');
        go('goal:' + ng.id);
      }
      return;
    }
    if (!g) return;
    if (kind === 'brief') {
      S.TEMPLATES[g.template].brief.forEach((fl) => { g.brief[fl.id] = v[fl.id] || ''; });
      g.updated = Date.now();
      save();
      editing = null;
      toast('BRIEF SAVED');
    } else if (kind === 'action') {
      if (!v.text) return;
      g.actions.push({ id: S.uid(), text: v.text, created: Date.now(), done: null });
      save();
    } else if (kind === 'journal') {
      if (!v.text) return;
      g.journal.unshift({ t: Date.now(), text: v.text });
      save('journal', `${g.name} · ${v.text.slice(0, 60)}${v.text.length > 60 ? '…' : ''}`);
    } else if (kind === 'ms') {
      if (!v.label) return;
      const s = g.stages.find((x) => x.id === f.dataset.stage);
      if (!s) return;
      s.items.push({ id: S.uid(), label: v.label.toUpperCase(), desc: '', custom: true, done: null });
      save();
    } else if (kind === 'stage') {
      if (!v.label) return;
      g.stages.push({ id: S.uid(), label: v.label.toUpperCase(), items: [] });
      save();
    }
    render();
    const again = kind === 'action' || kind === 'ms' ? $(`form[data-form="${kind}"]${kind === 'ms' ? `[data-stage="${f.dataset.stage}"]` : ''} input`) : null;
    if (again) again.focus();
  }

  /* ───────────── Boot ───────────── */
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && editing) { editing = null; render(); } });
  $('#brand-home').onclick = () => go('overview');
  render();
})();
