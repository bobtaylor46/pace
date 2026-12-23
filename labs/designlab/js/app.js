/* DESIGNLAB // APP: three views.
 *   DESIGN    pages list, insert tools and blocks, layers; the page canvas; the inspector.
 *   HAND OFF  every page as a PNG (one by one, all, or a zip), the site notes, and the AI prompt to copy.
 *   PROJECTS  every website project: new, open, rename, duplicate, delete, import and export a project file.
 * The canvas is drawn by js/render.js from the model, the same code that draws the exported PNGs. */
(function () {
  const DL = window.DL;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PAD = 40, GRID = 8;
  const main = $('#main');

  const S = { view: 'design', pageId: null, sel: [], zoom: 1, fit: true, drag: null, guides: [], hover: null, marquee: null, editing: null, clip: null, raf: 0, space: false };
  let data;
  const P = () => data.projects.find((p) => p.id === data.current) || data.projects[0];
  const PG = () => { const p = P(); return p.pages.find((x) => x.id === S.pageId) || p.pages[0]; };
  const selEls = () => { const pg = PG(); return pg.els.filter((e) => S.sel.includes(e.id)); };
  const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff3b1d';

  /* Toast */
  let toastT = null;
  function toast(msg, err) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.toggle('err', !!err);
    t.classList.remove('hidden');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.add('hidden'), err ? 4200 : 2400);
  }
  DL.onError = (m) => toast(m, true);

  function commit() {
    if (DL.commit(P())) { renderBar(); }
  }
  let nudgeT = null;
  const commitSoon = () => { clearTimeout(nudgeT); nudgeT = setTimeout(commit, 450); };

  /* ═════════ Views ═════════ */
  const VIEWS = [['design', 'DESIGN'], ['handoff', 'HAND OFF'], ['projects', 'PROJECTS']];
  function renderNav() {
    $('#topbar-nav').innerHTML = VIEWS.map(([id, n]) => `<button class="nav-pill ${S.view === id ? 'active' : ''}" data-view="${id}" type="button">${n}</button>`).join('') +
      `<div class="dl-projname" title="Current project">${esc(P().name)}</div>`;
  }
  function go(view) {
    if (S.editing) endEdit(true);
    S.view = view;
    renderNav();
    if (view === 'design') renderDesign();
    else if (view === 'handoff') renderHandoff();
    else renderProjects();
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]');
    if (v) go(v.dataset.view);
  });
  $('#brand-home').addEventListener('click', () => go('design'));

  /* ═════════ DESIGN ═════════ */
  const TOOLS = [
    ['box', 'BOX', 'R', '<rect x="3" y="4" width="14" height="12" />'],
    ['ellipse', 'ELLIPSE', 'O', '<ellipse cx="10" cy="10" rx="7" ry="6" />'],
    ['line', 'LINE', 'L', '<path d="M3 16L17 4" />'],
    ['text', 'TEXT', 'T', '<path d="M4 5h12M10 5v11" />'],
    ['button', 'BUTTON', 'B', '<rect x="2.5" y="6" width="15" height="8" /><path d="M7 10h6" />'],
    ['image', 'IMAGE', 'I', '<rect x="3" y="4" width="14" height="12" /><path d="M3 13l4-4 4 4 2-2 4 4" /><circle cx="13" cy="7.5" r="1.2" />'],
    ['slot', 'IMAGE SLOT', '', '<rect x="3" y="4" width="14" height="12" stroke-dasharray="2 2" /><path d="M3 4l14 12M17 4L3 16" />']
  ];
  const ICO = (p) => `<svg viewBox="0 0 20 20" aria-hidden="true">${p}</svg>`;

  function renderDesign() {
    main.innerHTML = `
      <div class="dl-design">
        <aside class="dl-left">
          <section class="panel dl-sec">
            <div class="dl-h"><span>PAGES</span><button class="dl-mini" data-act="page-add" type="button" title="Add a page">+ PAGE</button></div>
            <ol class="dl-pages" id="dl-pages"></ol>
          </section>
          <section class="panel dl-sec">
            <div class="dl-h"><span>INSERT</span><em>KEY</em></div>
            <div class="dl-tools">${TOOLS.map(([id, n, k, svg]) => `<button class="dl-tool" type="button" data-tool="${id}" title="${n}${k ? ' (' + k + ')' : ''}">${ICO(svg)}<span>${n}</span>${k ? `<kbd>${k}</kbd>` : ''}</button>`).join('')}</div>
          </section>
          <section class="panel dl-sec">
            <div class="dl-h"><span>BLOCKS</span><em>FITS THE PAGE WIDTH</em></div>
            <div class="dl-blocks">${DL.BLOCKS.map((b) => `<button class="dl-block" type="button" data-block="${b.id}"><b>${b.name}</b><small>${esc(b.hint)}</small></button>`).join('')}</div>
          </section>
          <section class="panel dl-sec dl-layers-sec">
            <div class="dl-h"><span>LAYERS</span><em id="dl-layer-n"></em></div>
            <ol class="dl-layers" id="dl-layers"></ol>
          </section>
        </aside>
        <div class="dl-center">
          <div class="dl-bar panel" id="dl-bar"></div>
          <div class="dl-stage" id="dl-stage"><div class="dl-board" id="dl-board"><canvas id="dl-canvas"></canvas><textarea id="dl-edit" class="dl-edit hidden" spellcheck="false"></textarea></div></div>
          <div class="dl-status" id="dl-status"></div>
        </div>
        <aside class="dl-right panel" id="dl-inspector"></aside>
      </div>`;
    bindStage();
    if (S.fit) fitZoom(true);
    renderPages(); renderLayers(); renderInspector(); renderBar(); draw();
  }

  /* Pages list */
  function renderPages() {
    const el = $('#dl-pages'); if (!el) return;
    const p = P(), cur = PG();
    el.innerHTML = p.pages.map((pg, i) => `
      <li class="dl-page ${pg.id === cur.id ? 'on' : ''}" draggable="true" data-page="${pg.id}">
        <span class="dl-page-n">${String(i + 1).padStart(2, '0')}</span>
        <span class="dl-page-name" title="Double-click to rename">${esc(pg.name)}</span>
        <span class="dl-page-w">${pg.width}</span>
        ${pg.id === cur.id ? `<span class="dl-page-acts">
          <button type="button" data-act="page-up" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" data-act="page-down" title="Move down" ${i === p.pages.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" data-act="page-rename" title="Rename">✎</button>
          <button type="button" data-act="page-dup" title="Duplicate">⧉</button>
          <button type="button" data-act="page-del" title="Delete" ${p.pages.length < 2 ? 'disabled' : ''}>✕</button>
        </span>` : ''}
      </li>`).join('');
  }
  function setPage(id) {
    if (S.editing) endEdit(true);
    S.pageId = id; S.sel = []; S.hover = null;
    if (S.fit) fitZoom(true);
    renderPages(); renderLayers(); renderInspector(); renderBar(); draw();
    const st = $('#dl-stage'); if (st) st.scrollTop = 0;
  }
  function renamePage(li) {
    const pg = P().pages.find((x) => x.id === li.dataset.page);
    const span = $('.dl-page-name', li);
    const inp = document.createElement('input');
    inp.className = 'dl-rename'; inp.value = pg.name; inp.maxLength = 60;
    span.replaceWith(inp); inp.focus(); inp.select();
    let done = false;
    const fin = (ok) => {
      if (done) return; done = true;
      const v = inp.value.trim();
      if (ok && v && v !== pg.name) { pg.name = v; commit(); }
      renderPages(); renderBar(); renderInspector();
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); e.stopPropagation(); });
    inp.addEventListener('blur', () => fin(true));
  }
  const confirmBtn = (btn, label) => {
    if (btn.dataset.armed) return true;
    btn.dataset.armed = '1'; const old = btn.innerHTML; btn.innerHTML = label || 'SURE?'; btn.classList.add('armed');
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.innerHTML = old; btn.classList.remove('armed'); } }, 2600);
    return false;
  };
  function pageAction(act, li, btn) {
    const p = P(), i = p.pages.findIndex((x) => x.id === li.dataset.page), pg = p.pages[i];
    if (act === 'page-up' && i > 0) { p.pages.splice(i - 1, 0, p.pages.splice(i, 1)[0]); commit(); renderPages(); }
    else if (act === 'page-down' && i < p.pages.length - 1) { p.pages.splice(i + 1, 0, p.pages.splice(i, 1)[0]); commit(); renderPages(); }
    else if (act === 'page-rename') renamePage(li);
    else if (act === 'page-dup') {
      const c = JSON.parse(JSON.stringify(pg)); c.id = DL.uid(); c.name = pg.name + ' copy'; c.els.forEach((e) => { e.id = DL.uid(); });
      p.pages.splice(i + 1, 0, c); commit(); setPage(c.id);
    } else if (act === 'page-del') {
      if (p.pages.length < 2 || !confirmBtn(btn, '✓?')) return;
      p.pages.splice(i, 1);
      p.pages.forEach((x) => x.els.forEach((e) => { if (e.link && e.link.page === pg.id) e.link = null; }));
      commit(); setPage(p.pages[Math.min(i, p.pages.length - 1)].id); toast('Deleted ' + pg.name + '. Ctrl+Z brings it back.');
    }
  }
  function addPage() {
    const p = P(), cur = PG();
    const names = p.pages.map((x) => x.name);
    let n = 'New page', k = 2; while (names.includes(n)) n = 'New page ' + k++;
    const pg = DL.newPage(n, cur.width);
    p.pages.push(pg); commit(); setPage(pg.id);
    renamePage($(`.dl-page[data-page="${pg.id}"]`));
  }

  /* Layers list (top of the stack first) */
  function labelOf(e) {
    if (e.name) return e.name;
    if ((e.type === 'text' || e.type === 'button') && e.text) return String(e.text).replace(/\s+/g, ' ').slice(0, 34);
    return DL.TYPE_NAMES[e.type];
  }
  const TYPE_ICO = { box: TOOLS[0][3], ellipse: TOOLS[1][3], line: TOOLS[2][3], text: TOOLS[3][3], button: TOOLS[4][3], image: TOOLS[5][3] };
  function renderLayers() {
    const el = $('#dl-layers'); if (!el) return;
    const pg = PG();
    $('#dl-layer-n').textContent = pg.els.length + ' ITEMS';
    if (!pg.els.length) { el.innerHTML = '<li class="dl-empty">Nothing on this page yet.</li>'; return; }
    el.innerHTML = pg.els.slice().reverse().map((e) => `
      <li class="dl-layer ${S.sel.includes(e.id) ? 'on' : ''} ${e.hidden ? 'is-hidden' : ''}" data-el="${e.id}">
        ${ICO(TYPE_ICO[e.type])}<span>${esc(labelOf(e))}</span>
        ${e.note ? '<i class="dl-has-note" title="Has a note for the AI"></i>' : ''}${e.link ? '<i class="dl-has-link" title="Links somewhere">→</i>' : ''}
        <button type="button" data-act="el-hide" title="${e.hidden ? 'Show' : 'Hide'}">${e.hidden ? '◌' : '●'}</button>
        <button type="button" data-act="el-lock" title="${e.locked ? 'Unlock' : 'Lock'}" class="${e.locked ? 'on' : ''}">${e.locked ? '⊠' : '□'}</button>
      </li>`).join('');
  }

  /* Toolbar above the canvas */
  function renderBar() {
    const bar = $('#dl-bar'); if (!bar) return;
    const pg = PG(), H = DL.history, n = S.sel.length;
    const dev = DL.deviceOf(pg.width).id;
    bar.innerHTML = `
      <div class="dl-grp" role="group" aria-label="Page width">
        ${DL.WIDTHS.map((d) => `<button type="button" class="dl-seg ${dev === d.id ? 'on' : ''}" data-act="width" data-w="${d.w}" title="${d.name} · ${d.w} px">${d.name}<small>${d.w}</small></button>`).join('')}
        <label class="dl-num" title="Custom width in px"><input type="number" min="240" max="3840" step="1" value="${pg.width}" data-act="width-custom" />PX</label>
      </div>
      <div class="dl-grp">
        <button type="button" class="dl-ic" data-act="zoom-out" title="Zoom out (Ctrl −)">−</button>
        <button type="button" class="dl-zoom" data-act="zoom-fit" title="Fit width (Ctrl 0)">${Math.round(S.zoom * 100)}%</button>
        <button type="button" class="dl-ic" data-act="zoom-in" title="Zoom in (Ctrl +)">+</button>
        <button type="button" class="dl-seg ${S.zoom === 1 ? 'on' : ''}" data-act="zoom-100" title="Actual size">1:1</button>
      </div>
      <div class="dl-grp">
        <button type="button" class="dl-ic" data-act="undo" title="Undo (Ctrl Z)" ${H.past.length ? '' : 'disabled'}>↶</button>
        <button type="button" class="dl-ic" data-act="redo" title="Redo (Ctrl Shift Z)" ${H.future.length ? '' : 'disabled'}>↷</button>
      </div>
      <div class="dl-grp">
        <button type="button" class="dl-seg ${data.prefs.snap ? 'on' : ''}" data-act="snap" title="Snap to the page, other elements and the grid (hold Alt to skip)">SNAP</button>
        <button type="button" class="dl-seg ${data.prefs.grid ? 'on' : ''}" data-act="grid" title="Show an 8 px grid">GRID</button>
      </div>
      <div class="dl-grp dl-align" role="group" aria-label="Align">
        ${[['left', 'M3 2v16M6 6h10M6 13h6'], ['hcenter', 'M10 2v16M4 6h12M6 13h8'], ['right', 'M17 2v16M4 6h10M8 13h6'], ['top', 'M2 3h16M6 6v10M13 6v6'], ['vmiddle', 'M2 10h16M6 4v12M13 6v8'], ['bottom', 'M2 17h16M6 4v10M13 8v6'], ['hdist', 'M3 3v14M17 3v14M8 6v8M12 6v8'], ['vdist', 'M3 3h14M3 17h14M6 8h8M6 12h8']]
          .map(([a, d]) => `<button type="button" class="dl-ic" data-act="align" data-a="${a}" title="${{ left: 'Align left', hcenter: 'Align centres', right: 'Align right', top: 'Align top', vmiddle: 'Align middles', bottom: 'Align bottom', hdist: 'Space evenly across', vdist: 'Space evenly down' }[a]}${n === 1 ? ' (to the page)' : ''}" ${!n || (/dist/.test(a) && n < 3) ? 'disabled' : ''}>${ICO(`<path d="${d}" />`)}</button>`).join('')}
      </div>`;
    renderStatus();
  }
  function renderStatus(pt) {
    const st = $('#dl-status'); if (!st) return;
    const pg = PG(), s = selEls();
    let sel = '';
    if (s.length === 1) { const b = DL.bbox(s[0]); sel = `${DL.TYPE_NAMES[s[0].type]} · X ${Math.round(b.x)} Y ${Math.round(b.y)} · ${Math.round(b.w)} × ${Math.round(b.h)}`; }
    else if (s.length) sel = s.length + ' SELECTED';
    st.innerHTML = `<span>${esc(pg.name.toUpperCase())} · ${pg.width} × ${pg.height} · ${DL.deviceOf(pg.width).name}</span><span>${sel}</span><span>${pt ? `X ${Math.round(pt.x)} Y ${Math.round(pt.y)}` : ''}</span><span class="dl-keys">Drag move · Shift lock/ratio · Alt no snap · Dbl-click edit text · Ctrl C/V/D/Z</span>`;
  }

  /* Inspector */
  const swatches = () => DL.palette(P()).slice(0, 14);
  function colorRow(k, label, val, allowNone) {
    const v = val || '';
    return `<div class="dl-f dl-color"><span>${label}</span>
      <div class="dl-cin">
        <input type="color" data-k="${k}" data-t="color" value="${/^#[0-9a-f]{6}$/i.test(v) ? v : '#ffffff'}" ${v ? '' : 'data-none="1"'} />
        <input type="text" data-k="${k}" data-t="hex" value="${esc(v)}" placeholder="${allowNone ? 'none' : '#000000'}" maxlength="7" spellcheck="false" />
        ${allowNone ? `<button type="button" class="dl-mini ${v ? '' : 'on'}" data-act="none" data-k="${k}" title="No ${label.toLowerCase()}">NONE</button>` : ''}
      </div>
      <div class="dl-sw">${swatches().map((c) => `<button type="button" style="--c:${c}" data-act="swatch" data-k="${k}" data-c="${c}" title="${c}"></button>`).join('')}</div>
    </div>`;
  }
  const num = (k, label, v, attrs) => `<label class="dl-f dl-n"><span>${label}</span><input type="number" data-k="${k}" data-t="num" value="${v == null ? '' : Math.round(v * 100) / 100}" ${attrs || ''} /></label>`;
  const range = (k, label, v, min, max, step) => `<label class="dl-f dl-r"><span>${label} <b>${v}</b></span><input type="range" data-k="${k}" data-t="num" min="${min}" max="${max}" step="${step}" value="${v}" /></label>`;
  const seg = (k, opts, v) => `<div class="dl-segs dl-wrap">${opts.map(([val, n]) => `<button type="button" class="dl-seg ${v === val ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${val}">${n}</button>`).join('')}</div>`;
  const HEADS = [['none', 'NONE'], ['arrow', 'ARROW'], ['tri', 'TRIANGLE'], ['dot', 'DOT'], ['bar', 'BAR']];
  /* Effects: a stack per element, each can be hidden, moved up or removed; presets add several at once */
  function fxBlock(e) {
    const list = e.fx || [];
    const types = Object.keys(DL.FX).filter((t) => DL.fxAllowed(e, t));
    const presets = DL.FX_PRESETS.filter((p) => p.fx.every(([t]) => DL.fxAllowed(e, t)));
    return `<div class="dl-f dl-fx"><span>Effects · Stack as many as you like</span>
      <select data-act="fx-add" aria-label="Add an effect">
        <option value="">+ ADD EFFECT…</option>
        <optgroup label="Effects">${types.map((t) => `<option value="${t}">${DL.FX[t].label}</option>`).join('')}</optgroup>
        ${presets.length ? `<optgroup label="Presets · several at once">${presets.map((p) => `<option value="preset:${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>` : ''}
      </select>
      ${list.map((f, i) => fxCard(f, i)).join('')}
    </div>`;
  }
  function fxCard(f, i) {
    const D = DL.FX[f.type]; if (!D) return '';
    const n = (k, l, attrs) => `<label class="dl-f dl-n"><span>${l}</span><input type="number" data-fx="${i}" data-fk="${k}" data-t="num" value="${f[k] == null ? 0 : f[k]}" ${attrs || ''} /></label>`;
    const c = (k, l) => `<div class="dl-f"><span>${l}</span><div class="dl-cin dl-cin2"><input type="color" data-fx="${i}" data-fk="${k}" data-t="color" value="${esc(f[k])}" /><input type="text" data-fx="${i}" data-fk="${k}" data-t="hex" value="${esc(f[k])}" maxlength="7" spellcheck="false" /></div></div>`;
    const r = (k, l, min, max, step, unit) => `<label class="dl-f dl-r"><span>${l} <b>${f[k]}</b>${unit || ''}</span><input type="range" data-fx="${i}" data-fk="${k}" data-t="num" min="${min}" max="${max}" step="${step}" value="${f[k]}" /></label>`;
    const sg = (k, opts) => `<div class="dl-segs dl-wrap">${opts.map(([v, l]) => `<button type="button" class="dl-seg ${f[k] === v ? 'on' : ''}" data-act="fx-set" data-i="${i}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const op = r('op', 'OPACITY', 0, 1, 0.05);
    let body = '';
    if (f.type === 'drop' || f.type === 'inner') body = `<div class="dl-row4">${n('x', 'X')}${n('y', 'Y')}${n('blur', 'BLUR', 'min="0"')}${n('spread', 'SPREAD')}</div><div class="dl-row2">${c('color', 'COLOUR')}${op}</div>`;
    else if (f.type === 'glow' || f.type === 'iglow') body = `<div class="dl-row2">${n('blur', 'BLUR', 'min="0"')}${n('spread', 'SPREAD')}</div><div class="dl-row2">${c('color', 'COLOUR')}${op}</div>`;
    else if (f.type === 'outline') body = `<div class="dl-row2">${n('w', 'WIDTH', 'min="0.5" step="0.5"')}${n('gap', 'GAP FROM EDGE')}</div>${sg('style', [['solid', 'SOLID'], ['dashed', 'DASHED'], ['dotted', 'DOTTED']])}<div class="dl-row2">${c('color', 'COLOUR')}${op}</div>`;
    else if (f.type === 'gradient') body = `${sg('kind', [['linear', 'LINEAR'], ['radial', 'RADIAL']])}<div class="dl-row2">${c('c1', 'FROM')}${c('c2', 'TO')}</div><div class="dl-row2">${f.kind === 'radial' ? '' : n('angle', 'ANGLE °', 'step="15"')}${op}</div>`;
    else if (f.type === 'refract') body = `${r('amt', 'BEND', 0, 100, 1, ' PX')}${r('edge', 'BEVEL WIDTH', 2, 160, 1, ' PX')}${r('lens', 'MAGNIFY', 0, 100, 1, ' %')}${r('disp', 'COLOUR FRINGE', 0, 20, 0.5, ' PX')}${r('light', 'RIM LIGHT', 0, 1, 0.05)}<p class="dl-tip">Bends whatever is behind it. Lower the fill opacity to see through.</p>`;
    else body = r('amt', 'AMOUNT', 0, 60, 1, ' PX');
    return `<div class="dl-fxc ${f.on === false ? 'off' : ''}">
      <div class="dl-fxh"><b>${D.label}</b>
        <button type="button" data-act="fx-on" data-i="${i}" title="${f.on === false ? 'Show' : 'Hide'} this effect">${f.on === false ? '◌' : '●'}</button>
        <button type="button" data-act="fx-up" data-i="${i}" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" data-act="fx-dup" data-i="${i}" title="Duplicate">⧉</button>
        <button type="button" data-act="fx-del" data-i="${i}" title="Remove">✕</button>
      </div>${body}</div>`;
  }
  const toggle = (k, label, v) => `<button type="button" class="dl-seg ${v ? 'on' : ''}" data-act="toggle" data-k="${k}">${label}</button>`;
  function linkField(e) {
    const p = P(), l = e.link || {};
    const val = l.page ? 'p:' + l.page : l.url != null ? 'url' : '';
    return `<div class="dl-f"><span>Link · Where it goes when clicked</span>
      <select data-act="link">
        <option value="">No link</option>
        ${p.pages.map((pg) => `<option value="p:${pg.id}" ${val === 'p:' + pg.id ? 'selected' : ''}>Page: ${esc(pg.name)}</option>`).join('')}
        <option value="url" ${val === 'url' ? 'selected' : ''}>Web address or action…</option>
      </select>
      ${val === 'url' ? `<input type="text" data-act="link-url" value="${esc(l.url)}" placeholder="https://… or mailto:… or 'opens the sign-up form'" />` : ''}
    </div>`;
  }

  function renderInspector() {
    const box = $('#dl-inspector'); if (!box) return;
    const s = selEls(), pg = PG();
    if (!s.length) {
      box.innerHTML = `
        <div class="dl-h"><span>PAGE</span><em>${pg.els.length} ITEMS</em></div>
        <label class="dl-f"><span>NAME</span><input type="text" data-pk="name" value="${esc(pg.name)}" maxlength="60" /></label>
        <div class="dl-row2">${['width', 'height'].map((k) => `<label class="dl-f dl-n"><span>${k.toUpperCase()}</span><input type="number" data-pk="${k}" min="${k === 'width' ? 240 : 200}" max="${k === 'width' ? 3840 : 30000}" value="${pg[k]}" /></label>`).join('')}</div>
        <button type="button" class="btn btn-sm btn-ghost btn-full" data-act="fit-height">FIT HEIGHT TO CONTENT</button>
        ${colorRow('bg', 'BACKGROUND', pg.bg, false).replace(/data-k="bg"/g, 'data-pk="bg"')}
        <label class="dl-f"><span>ABOUT THIS PAGE · FOR THE AI</span><textarea data-pk="note" rows="5" placeholder="What this page is for, what happens on it, anything the picture can't show.">${esc(pg.note)}</textarea></label>
        <p class="dl-tip">Click an element to edit it. Drag on empty canvas to select several. Drop or paste an image file onto the canvas to place it.</p>`;
      return;
    }
    if (s.length > 1) {
      const allT = s.every((e) => e.type === 'text' || e.type === 'button');
      box.innerHTML = `
        <div class="dl-h"><span>${s.length} SELECTED</span><em>CHANGES APPLY TO ALL</em></div>
        ${s.some((e) => e.type !== 'line' && e.type !== 'text') ? colorRow('fill', 'FILL', s.find((e) => e.type !== 'line').fill, true) : ''}
        ${allT ? colorRow('color', 'TEXT COLOUR', s[0].color, false) : ''}
        ${range('op', 'OPACITY', Math.round((s[0].op == null ? 1 : s[0].op) * 100) / 100, 0, 1, 0.05)}
        ${fxBlock({ type: 'box', fill: '#000000', fx: [] }).replace('Stack as many as you like', 'Added to each selected element')}
        ${actionsBlock()}`;
      return;
    }
    const e = s[0], T = e.type;
    const isTxt = T === 'text' || T === 'button';
    const fontOpts = DL.FONTS.map(([n, f]) => `<option value="${esc(f)}" ${e.font === f ? 'selected' : ''}>${n}</option>`).join('');
    const custom = isTxt && !DL.FONTS.some((f) => f[1] === e.font);
    box.innerHTML = `
      <div class="dl-h"><span>${DL.TYPE_NAMES[T]}${e.locked ? ' · LOCKED' : ''}</span><em>${esc(e.id.slice(0, 6))}</em></div>
      <label class="dl-f"><span>LAYER NAME</span><input type="text" data-k="name" data-t="text" value="${esc(e.name)}" placeholder="${esc(labelOf(Object.assign({}, e, { name: '' })))}" maxlength="60" /></label>
      <div class="dl-row4">${num('x', 'X', e.x)}${num('y', 'Y', e.y)}${num('w', T === 'line' ? 'ΔX' : 'W', e.w, T === 'line' ? '' : 'min="1"')}${num('h', T === 'line' ? 'ΔY' : 'H', e.h, T === 'text' ? 'disabled title="Text height follows the text"' : T === 'line' ? '' : 'min="1"')}</div>
      ${isTxt ? `
        <label class="dl-f"><span>TEXT</span><textarea data-k="text" data-t="text" rows="${T === 'text' ? 4 : 2}">${esc(e.text)}</textarea></label>
        <label class="dl-f"><span>FONT</span><select data-act="font">${fontOpts}<option value="__custom" ${custom ? 'selected' : ''}>Other font…</option></select></label>
        ${custom ? `<label class="dl-f"><span>Font family (installed on this computer)</span><input type="text" data-k="font" data-t="text" value="${esc(e.font)}" placeholder="e.g. Inter, sans-serif" /></label>` : ''}
        <div class="dl-row3">${num('fs', 'SIZE', e.fs, 'min="4" max="400"')}
          <label class="dl-f dl-n"><span>WEIGHT</span><select data-k="fw" data-t="num">${[300, 400, 500, 600, 700, 800, 900].map((w) => `<option ${e.fw === w ? 'selected' : ''}>${w}</option>`).join('')}</select></label>
          ${num('lh', 'LINE H', e.lh, 'min="0.6" max="4" step="0.05"')}</div>
        <div class="dl-row2">${num('ls', 'LETTER SP', e.ls, 'step="0.1" min="-10" max="40"')}
          <div class="dl-f"><span>ALIGN</span><div class="dl-segs">${['left', 'center', 'right'].map((a) => `<button type="button" class="dl-seg ${e.align === a ? 'on' : ''}" data-act="set" data-k="align" data-v="${a}">${a[0].toUpperCase()}</button>`).join('')}</div></div></div>
        <div class="dl-segs dl-wrap">${toggle('italic', 'ITALIC', e.italic)}${toggle('underline', 'UNDERLINE', e.underline)}${toggle('upper', 'CAPS', e.upper)}</div>
        ${colorRow('color', 'TEXT COLOUR', e.color, false)}` : ''}
      ${T === 'image' ? `
        <div class="dl-f"><span>IMAGE</span><div class="dl-segs dl-wrap">
          <button type="button" class="btn btn-sm btn-secondary" data-act="img-replace">${e.asset ? 'REPLACE' : 'UPLOAD'} IMAGE</button>
          ${e.asset ? '<button type="button" class="btn btn-sm btn-ghost" data-act="img-ratio" title="Set the height from the image\'s own proportions">ORIGINAL RATIO</button><button type="button" class="btn btn-sm btn-ghost" data-act="img-clear">TO PLACEHOLDER</button>' : ''}</div></div>
        <div class="dl-f"><span>FIT</span><div class="dl-segs">${[['cover', 'FILL & CROP'], ['contain', 'FIT INSIDE'], ['fill', 'STRETCH']].map(([v, n]) => `<button type="button" class="dl-seg ${e.fit === v ? 'on' : ''}" data-act="set" data-k="fit" data-v="${v}">${n}</button>`).join('')}</div></div>` : ''}
      ${T !== 'line' ? colorRow('fill', T === 'text' ? 'BACKGROUND' : T === 'image' ? 'PLACEHOLDER / BACKDROP' : 'FILL', e.fill, true) : ''}
      ${T !== 'line' && T !== 'image' ? range('fillOp', 'FILL OPACITY', e.fillOp == null ? 1 : e.fillOp, 0, 1, 0.05) : ''}
      ${colorRow('stroke', T === 'line' ? 'LINE COLOUR' : 'BORDER', e.stroke, T !== 'line')}
      <div class="dl-row2">${num('sw', T === 'line' ? 'THICKNESS' : 'BORDER W', e.sw, 'min="0" max="80" step="0.5"')}${T === 'line' ? num('ah', 'HEAD SIZE · 0 AUTO', e.ah || 0, 'min="0" max="200"') : ''}</div>
      <div class="dl-f"><span>${T === 'line' ? 'LINE STYLE' : 'BORDER STYLE'}</span>${seg('ds', [['solid', 'SOLID'], ['dashed', 'DASHED'], ['dotted', 'DOTTED']], e.ds || 'solid')}</div>
      ${T === 'line' ? `
        <div class="dl-f"><span>LINE ENDS</span>${seg('cap', [['round', 'ROUND'], ['butt', 'FLAT'], ['square', 'SQUARE']], e.cap || 'round')}</div>
        <div class="dl-f"><span>START</span>${seg('a1', HEADS, e.a1 || 'none')}</div>
        <div class="dl-f"><span>END</span>${seg('a2', HEADS, e.a2 || 'none')}</div>`
      : `<div class="dl-f"><span>BORDER POSITION</span>${seg('sp', [['inside', 'INSIDE'], ['center', 'CENTRE'], ['outside', 'OUTSIDE']], e.sp || 'center')}</div>`}
      ${['box', 'button', 'image'].includes(T) ? range('r', 'CORNER RADIUS', e.r || 0, 0, 200, 1) : ''}
      ${fxBlock(e)}
      ${range('op', 'OPACITY', Math.round((e.op == null ? 1 : e.op) * 100) / 100, 0, 1, 0.05)}
      ${linkField(e)}
      <label class="dl-f dl-note"><span>Note for the AI · Behaviour, content, intent</span><textarea data-k="note" data-t="text" rows="3" placeholder="e.g. Sticky on scroll. Opens a sign-up modal. Swap for a real photo of the team.">${esc(e.note)}</textarea></label>
      ${actionsBlock()}`;
  }
  function actionsBlock() {
    const one = S.sel.length === 1 ? selEls()[0] : null;
    return `<div class="dl-f"><span>ARRANGE</span><div class="dl-segs dl-wrap">
        <button type="button" class="dl-seg" data-act="z" data-z="back" title="Send to back (Ctrl Shift [)">TO BACK</button>
        <button type="button" class="dl-seg" data-act="z" data-z="down" title="Send backward (Ctrl [)">BACK</button>
        <button type="button" class="dl-seg" data-act="z" data-z="up" title="Bring forward (Ctrl ])">FWD</button>
        <button type="button" class="dl-seg" data-act="z" data-z="front" title="Bring to front (Ctrl Shift ])">TO FRONT</button>
      </div></div>
      <div class="dl-segs dl-wrap dl-acts">
        <button type="button" class="btn btn-sm btn-ghost" data-act="dup" title="Ctrl D">DUPLICATE</button>
        <button type="button" class="btn btn-sm btn-ghost" data-act="copy" title="Ctrl C">COPY</button>
        ${one ? '<button type="button" class="btn btn-sm btn-ghost" data-act="style-copy" title="Copy colours, borders and effects (Ctrl Alt C)">COPY STYLE</button>' : ''}
        <button type="button" class="btn btn-sm btn-ghost" data-act="style-paste" title="Paste colours, borders and effects (Ctrl Alt V)" ${S.style ? '' : 'disabled'}>PASTE STYLE</button>
        ${one ? `<button type="button" class="btn btn-sm btn-ghost" data-act="lock">${one.locked ? 'UNLOCK' : 'LOCK'}</button>` : ''}
        <button type="button" class="btn btn-sm btn-ghost dl-danger" data-act="delete" title="Delete">DELETE</button>
      </div>`;
  }

  // Inspector edits: live on input, one undo step on change
  function setProp(k, v) {
    selEls().forEach((e) => {
      if (k === 'fill' && e.type === 'line') return;
      if ((k === 'color' || k === 'text' || k === 'font' || k === 'fs' || k === 'fw' || k === 'lh' || k === 'ls') && e.type !== 'text' && e.type !== 'button') return;
      e[k] = v;
      if (k === 'w' && e.type !== 'line') e.w = Math.max(1, v);
      if (k === 'h' && e.type !== 'line') e.h = Math.max(1, v);
      DL.fitText(e);
    });
    queue(); renderStatus();
  }
  function inspectorEvents(box) {
    box.addEventListener('input', (ev) => {
      const t = ev.target;
      if (t.dataset.pk) return pageProp(t, false);
      if (t.dataset.fx != null) return fxInput(t);
      const k = t.dataset.k; if (!k) {
        if (t.dataset.act === 'link-url') { selEls().forEach((e) => { e.link = { url: t.value }; }); }
        return;
      }
      let v = t.value;
      if (t.dataset.t === 'num') { v = parseFloat(v); if (!Number.isFinite(v)) return; if (t.type === 'range') { const b = t.parentElement.querySelector('b'); if (b) b.textContent = v; } }
      if (t.dataset.t === 'hex') { if (!/^#[0-9a-f]{6}$/i.test(v)) return; const c = t.parentElement.querySelector('input[type=color]'); if (c) c.value = v; }
      if (t.dataset.t === 'color') { const h = t.parentElement.querySelector('input[data-t=hex]'); if (h) h.value = v; }
      setProp(k, v);
    });
    box.addEventListener('change', (ev) => {
      const t = ev.target;
      if (t.dataset.pk) return pageProp(t, true);
      if (t.dataset.act === 'font') {
        if (t.value === '__custom') { selEls().forEach((e) => { e.font = 'Inter, sans-serif'; DL.fitText(e); }); }
        else setProp('font', t.value);
        commit(); renderInspector(); queue(); return;
      }
      if (t.dataset.act === 'link') {
        const v = t.value;
        selEls().forEach((e) => { e.link = !v ? null : v === 'url' ? { url: (e.link && e.link.url) || '' } : { page: v.slice(2) }; });
        commit(); renderInspector(); renderLayers(); return;
      }
      if (t.dataset.act === 'fx-add') { addFx(t.value); return; }
      if (t.dataset.fx != null) { commit(); if (t.dataset.t === 'hex') renderInspector(); return; }
      if (t.dataset.t === 'hex' && t.value === '' && t.dataset.k) { setProp(t.dataset.k, ''); }
      commit(); renderLayers(); queue();
      if (t.dataset.k === 'x' || t.dataset.k === 'y' || t.dataset.k === 'w' || t.dataset.k === 'h' || t.dataset.t === 'color' || t.dataset.t === 'hex' || t.dataset.k === 'fs') renderInspector();
    });
    box.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-act]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
      const a = b.dataset.act;
      if (a === 'none') { if (b.closest('[data-pk]')) return; setProp(b.dataset.k, ''); commit(); renderInspector(); }
      else if (a === 'swatch') {
        if (b.closest('.dl-color').querySelector('[data-pk]')) { PG().bg = b.dataset.c; commit(); renderInspector(); queue(); return; }
        setProp(b.dataset.k, b.dataset.c); commit(); renderInspector();
      }
      else if (a === 'toggle') { const k = b.dataset.k, v = !selEls()[0][k]; setProp(k, v); commit(); renderInspector(); }
      else if (a === 'set') { setProp(b.dataset.k, b.dataset.v); commit(); renderInspector(); }
      else if (a === 'z') arrange(b.dataset.z);
      else if (a.startsWith('fx-')) fxAction(a, +b.dataset.i, b);
      else if (a === 'style-copy') copyStyle();
      else if (a === 'style-paste') pasteStyle();
      else if (a === 'dup') duplicate();
      else if (a === 'copy') copySel();
      else if (a === 'delete') del();
      else if (a === 'lock') { const e = selEls()[0]; e.locked = !e.locked; commit(); renderInspector(); renderLayers(); queue(); }
      else if (a === 'img-replace') pickImage((id, im) => { const e = selEls()[0]; if (e) { e.asset = id; if (!e._sized) { e.h = Math.round(e.w * im.h / im.w); } commit(); renderInspector(); queue(); } });
      else if (a === 'img-ratio') { const e = selEls()[0], im = DL.imageFor(e.asset); if (im) { e.h = Math.round(e.w * im.naturalHeight / im.naturalWidth); commit(); renderInspector(); queue(); } }
      else if (a === 'img-clear') { const e = selEls()[0]; e.asset = null; commit(); renderInspector(); queue(); }
      else if (a === 'fit-height') { const pg = PG(); const b2 = pg.els.reduce((m, e) => Math.max(m, DL.bbox(e).y + DL.bbox(e).h), 0); pg.height = Math.max(200, Math.ceil(b2 + 40)); commit(); renderInspector(); renderStatus(); queue(); }
    });
  }
  function fxInput(t) {
    const e = selEls()[0], f = e && e.fx && e.fx[+t.dataset.fx]; if (!f) return;
    let v = t.value;
    if (t.dataset.t === 'num') { v = parseFloat(v); if (!Number.isFinite(v)) return; if (t.type === 'range') { const b = t.parentElement.querySelector('b'); if (b) b.textContent = v; } }
    if (t.dataset.t === 'hex') { if (!/^#[0-9a-f]{6}$/i.test(v)) return; const c = t.parentElement.querySelector('input[type=color]'); if (c) c.value = v; }
    if (t.dataset.t === 'color') { const h = t.parentElement.querySelector('input[data-t=hex]'); if (h) h.value = v; }
    f[t.dataset.fk] = v;
    queue();
  }
  function addFx(v) {
    if (!v) return;
    selEls().forEach((e) => {
      e.fx = e.fx || [];
      if (v.startsWith('preset:')) {
        const p = DL.FX_PRESETS.find((x) => x.id === v.slice(7)); if (!p) return;
        p.fx.forEach(([t, props]) => { if (DL.fxAllowed(e, t)) e.fx.push(DL.newFx(t, props)); });
        if (p.props && e.type !== 'line') Object.assign(e, p.props);
      } else if (DL.fxAllowed(e, v)) e.fx.push(DL.newFx(v));
    });
    commit(); renderInspector(); renderLayers(); queue();
  }
  function fxAction(a, i, b) {
    const e = selEls()[0]; if (!e || !e.fx || !e.fx[i]) return;
    const f = e.fx[i];
    if (a === 'fx-on') f.on = f.on === false;
    else if (a === 'fx-up' && i > 0) e.fx.splice(i - 1, 0, e.fx.splice(i, 1)[0]);
    else if (a === 'fx-dup') e.fx.splice(i + 1, 0, JSON.parse(JSON.stringify(f)));
    else if (a === 'fx-del') e.fx.splice(i, 1);
    else if (a === 'fx-set') f[b.dataset.k] = b.dataset.v;
    commit(); renderInspector(); queue();
  }
  // Copy / paste style: colours, borders, corner radius, opacity, effects, and type settings between text elements
  const STYLE_KEYS = ['fill', 'fillOp', 'stroke', 'sw', 'ds', 'sp', 'r', 'op', 'fx', 'cap', 'a1', 'a2', 'ah', 'color', 'font', 'fs', 'fw', 'lh', 'ls', 'italic', 'underline', 'upper', 'align'];
  function copyStyle() {
    const e = selEls()[0]; if (!e) return;
    S.style = {}; STYLE_KEYS.forEach((k) => { if (e[k] !== undefined) S.style[k] = JSON.parse(JSON.stringify(e[k])); });
    renderInspector(); toast('Style copied. Select other elements and PASTE STYLE.');
  }
  function pasteStyle() {
    if (!S.style) return;
    selEls().forEach((e) => {
      Object.keys(S.style).forEach((k) => {
        if (!(k in DL.DEFAULTS[e.type]) && k !== 'op') return;
        if (k === 'fx') { e.fx = JSON.parse(JSON.stringify(S.style.fx)).filter((f) => DL.fxAllowed(e, f.type)); return; }
        e[k] = JSON.parse(JSON.stringify(S.style[k]));
      });
      DL.fitText(e);
    });
    commit(); renderInspector(); renderLayers(); queue();
  }
  function pageProp(t, done) {
    const pg = PG(), k = t.dataset.pk;
    let v = t.value;
    if (k === 'width' || k === 'height') { v = parseInt(v, 10); if (!Number.isFinite(v)) return; if (!done) return; v = Math.max(k === 'width' ? 240 : 200, Math.min(k === 'width' ? 3840 : 30000, v)); }
    if (k === 'bg') {
      if (t.dataset.t === 'hex' && !/^#[0-9a-f]{6}$/i.test(v)) return;
      const other = t.parentElement.querySelector(t.type === 'color' ? 'input[data-t=hex]' : 'input[type=color]'); if (other) other.value = v;
    }
    if (k === 'name' && !String(v).trim()) { if (done) { t.value = pg.name; } return; }
    pg[k] = v;
    if (k === 'width' && S.fit) fitZoom(true);
    queue();
    if (done) { commit(); if (k === 'name' || k === 'width') renderPages(); if (k === 'width' || k === 'height') { renderBar(); renderInspector(); } }
  }

  /* Element operations */
  function visibleCenter() {
    const st = $('#dl-stage'), cv = $('#dl-canvas'), pg = PG();
    const x = (st.scrollLeft + st.clientWidth / 2 - cv.offsetLeft - PAD) / S.zoom;
    const y = (st.scrollTop + st.clientHeight / 2 - cv.offsetTop - PAD) / S.zoom;
    return { x: Math.max(0, Math.min(pg.width, x)), y: Math.max(0, Math.min(pg.height, y)) };
  }
  function insert(els, select) {
    const pg = PG();
    els.forEach((e) => pg.els.push(e));
    const bottom = els.reduce((m, e) => Math.max(m, DL.bbox(e).y + DL.bbox(e).h), 0);
    if (bottom > pg.height) pg.height = Math.ceil(bottom + 40);
    if (select !== false) S.sel = els.map((e) => e.id);
    commit(); renderLayers(); renderInspector(); renderBar(); queue();
  }
  function addTool(type) {
    if (type === 'image') return pickImage((id, im) => placeImage(id, im));
    const c = visibleCenter();
    const e = DL.make(type === 'slot' ? 'image' : type);
    if (type === 'text') { e.text = 'Double-click to edit this text'; DL.fitText(e); }
    e.x = Math.round(c.x - e.w / 2); e.y = Math.round(c.y - Math.max(e.h, 1) / 2);
    insert([e]);
    if (type === 'text' || type === 'button') startEdit(e);
  }
  function placeImage(id, im, at) {
    const pg = PG(), c = at || visibleCenter();
    const w = Math.min(im.w, Math.round(pg.width * 0.6)), h = Math.round(w * im.h / im.w);
    const e = DL.make('image', { asset: id, w, h, x: Math.round(c.x - w / 2), y: Math.round(c.y - h / 2) });
    insert([e]);
  }
  let pickCb = null;
  function pickImage(cb) { pickCb = cb; const f = $('#file-img'); f.value = ''; f.click(); }
  $('#file-img').addEventListener('change', async (ev) => {
    const files = Array.from(ev.target.files || []); const cb = pickCb; pickCb = null;
    for (const f of files) await addImageFile(f, cb);
  });
  async function addImageFile(file, cb, at) {
    if (!/^image\//.test(file.type)) { toast(file.name + ' is not an image.', true); return; }
    try {
      const im = await DL.readImageFile(file);
      const id = await DL.putAsset(im.url);
      await new Promise((res) => { const i = DL.imageFor(id, res); if (i) res(); });
      if (cb) cb(id, im); else placeImage(id, im, at);
    } catch (e) { toast(e.message || 'Could not read that image.', true); }
  }
  function addBlock(id) {
    const b = DL.BLOCKS.find((x) => x.id === id), pg = PG();
    const r = b.make(pg.width, P());
    const bottom = pg.els.filter((e) => !e.hidden).reduce((m, e) => Math.max(m, DL.bbox(e).y + DL.bbox(e).h), 0);
    const y0 = id === 'nav' && !pg.els.length ? 0 : Math.ceil(bottom);
    r.els.forEach((e) => { e.y += y0; });
    if (y0 + r.h > pg.height) pg.height = Math.ceil(y0 + r.h + (id === 'footer' ? 0 : 40));
    insert(r.els);
    toast(b.name + ' added. Every piece can be edited on its own.');
    const st = $('#dl-stage'); if (st) st.scrollTop = Math.max(0, y0 * S.zoom - 40);
  }
  function del() {
    const pg = PG(); if (!S.sel.length) return;
    pg.els = pg.els.filter((e) => !S.sel.includes(e.id)); S.sel = [];
    commit(); renderLayers(); renderInspector(); renderBar(); queue();
  }
  function copySel() {
    const s = selEls(); if (!s.length) return false;
    S.clip = { page: PG().id, els: JSON.parse(JSON.stringify(s)), n: 0 };
    toast('Copied ' + s.length + ' item' + (s.length > 1 ? 's' : '') + '.');
    return true;
  }
  function paste() {
    if (!S.clip) return;
    const same = S.clip.page === PG().id;
    S.clip.n++;
    const off = same ? 16 * S.clip.n : 0;
    const els = S.clip.els.map((e) => Object.assign(JSON.parse(JSON.stringify(e)), { id: DL.uid(), x: e.x + off, y: e.y + off, locked: false }));
    insert(els);
  }
  function duplicate() {
    const s = selEls(); if (!s.length) return;
    const pg = PG();
    const top = Math.max(...s.map((e) => pg.els.indexOf(e)));
    const copies = s.map((e) => Object.assign(JSON.parse(JSON.stringify(e)), { id: DL.uid(), x: e.x + 16, y: e.y + 16, locked: false }));
    pg.els.splice(top + 1, 0, ...copies);
    S.sel = copies.map((e) => e.id);
    commit(); renderLayers(); renderInspector(); queue();
  }
  function arrange(dir) {
    const pg = PG(), ids = new Set(S.sel); if (!ids.size) return;
    let a = pg.els;
    if (dir === 'front') a = a.filter((e) => !ids.has(e.id)).concat(a.filter((e) => ids.has(e.id)));
    else if (dir === 'back') a = a.filter((e) => ids.has(e.id)).concat(a.filter((e) => !ids.has(e.id)));
    else if (dir === 'up') { for (let i = a.length - 2; i >= 0; i--) if (ids.has(a[i].id) && !ids.has(a[i + 1].id)) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
    else if (dir === 'down') { for (let i = 1; i < a.length; i++) if (ids.has(a[i].id) && !ids.has(a[i - 1].id)) [a[i], a[i - 1]] = [a[i - 1], a[i]]; }
    pg.els = a; commit(); renderLayers(); queue();
  }
  function align(how) {
    const s = selEls().filter((e) => !e.locked), pg = PG(); if (!s.length) return;
    const bs = s.map((e) => [e, DL.bbox(e)]);
    const U = s.length === 1 ? { x: 0, y: 0, w: pg.width, h: pg.height } : union(s);
    const mv = (e, b, nx, ny) => { e.x += nx - b.x; e.y += ny - b.y; };
    if (how === 'hdist' || how === 'vdist') {
      const H = how === 'hdist', k = H ? 'x' : 'y', d = H ? 'w' : 'h';
      bs.sort((p, q) => p[1][k] - q[1][k]);
      const total = bs.reduce((t, [, b]) => t + b[d], 0), gap = (U[d] - total) / (bs.length - 1);
      let at = U[k];
      bs.forEach(([e, b]) => { if (H) mv(e, b, at, b.y); else mv(e, b, b.x, at); at += b[d] + gap; });
    } else bs.forEach(([e, b]) => {
      if (how === 'left') mv(e, b, U.x, b.y);
      if (how === 'right') mv(e, b, U.x + U.w - b.w, b.y);
      if (how === 'hcenter') mv(e, b, U.x + (U.w - b.w) / 2, b.y);
      if (how === 'top') mv(e, b, b.x, U.y);
      if (how === 'bottom') mv(e, b, b.x, U.y + U.h - b.h);
      if (how === 'vmiddle') mv(e, b, b.x, U.y + (U.h - b.h) / 2);
    });
    s.forEach((e) => { e.x = Math.round(e.x * 2) / 2; e.y = Math.round(e.y * 2) / 2; });
    commit(); renderInspector(); queue();
  }
  function union(els) {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    els.forEach((e) => { const b = DL.bbox(e); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.w); y2 = Math.max(y2, b.y + b.h); });
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }

  /* Zoom */
  function fitZoom(silent) {
    const st = $('#dl-stage'); if (!st) return;
    const w = st.clientWidth || 900;
    S.zoom = Math.max(0.1, Math.min(1, (w - PAD * 2 - 8) / PG().width));
    S.fit = true;
    if (!silent) { renderBar(); draw(); }
  }
  function setZoom(z, anchor) {
    const st = $('#dl-stage'), cv = $('#dl-canvas');
    z = Math.max(0.1, Math.min(4, z));
    const r = st.getBoundingClientRect();
    const ax = anchor ? anchor.x - r.left : st.clientWidth / 2, ay = anchor ? anchor.y - r.top : st.clientHeight / 2;
    const px = (st.scrollLeft + ax - cv.offsetLeft - PAD) / S.zoom, py = (st.scrollTop + ay - cv.offsetTop - PAD) / S.zoom;
    S.zoom = z; S.fit = false;
    draw();
    st.scrollLeft = cv.offsetLeft + PAD + px * z - ax;
    st.scrollTop = cv.offsetTop + PAD + py * z - ay;
    renderBar();
  }

  /* ═════════ Canvas ═════════ */
  function queue() { if (!S.raf) S.raf = requestAnimationFrame(draw); }
  function draw() {
    cancelAnimationFrame(S.raf); S.raf = 0;
    const cv = $('#dl-canvas'); if (!cv || S.view !== 'design') return;
    const pg = PG(), z = S.zoom;
    const cw = Math.round(pg.width * z + PAD * 2), ch = Math.round(pg.height * z + PAD * 2);
    let dpr = window.devicePixelRatio || 1;
    if (cw * ch * dpr * dpr > 64e6) dpr = Math.sqrt(64e6 / (cw * ch));
    if (cv._w !== cw || cv._h !== ch || cv._d !== dpr) {
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
      $('#dl-board').style.width = cw + 'px';
      cv._w = cw; cv._h = ch; cv._d = dpr;
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the sheet's drop shadow
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.fillStyle = pg.bg || '#fff'; ctx.fillRect(PAD, PAD, pg.width * z, pg.height * z); ctx.restore();
    ctx.save();
    ctx.translate(PAD, PAD); ctx.scale(z, z);
    const skip = S.editing ? { [S.editing.id]: 1 } : null;
    DL.draft = !!(S.drag && S.drag.mode !== 'marquee'); // refraction at half resolution while dragging
    DL.drawPage(ctx, pg, { scale: z * dpr, skip, onload: queue });
    DL.draft = false;
    if (data.prefs.grid) {
      const step = GRID * z >= 6 ? GRID : GRID * 5;
      ctx.beginPath();
      for (let x = step; x < pg.width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, pg.height); }
      for (let y = step; y < pg.height; y += step) { ctx.moveTo(0, y); ctx.lineTo(pg.width, y); }
      ctx.strokeStyle = 'rgba(80,120,255,.13)'; ctx.lineWidth = 1 / z; ctx.stroke();
    }
    ctx.restore();
    overlay(ctx, pg, z);
  }
  const sx = (v) => PAD + v * S.zoom;
  function handlesFor() {
    const s = selEls(); if (!s.length || S.editing) return [];
    if (s.length === 1 && s[0].locked) return [];
    if (s.length === 1 && s[0].type === 'line') { const e = s[0]; return [['p1', sx(e.x), sx(e.y)], ['p2', sx(e.x + e.w), sx(e.y + e.h)]]; }
    const b = union(s), x = sx(b.x), y = sx(b.y), w = b.w * S.zoom, h = b.h * S.zoom;
    const all = [['nw', x, y], ['n', x + w / 2, y], ['ne', x + w, y], ['e', x + w, y + h / 2], ['se', x + w, y + h], ['s', x + w / 2, y + h], ['sw', x, y + h], ['w', x, y + h / 2]];
    if (s.length === 1 && s[0].type === 'text') return all.filter((a) => a[0] === 'e' || a[0] === 'w');
    if (w < 24 || h < 24) return all.filter((a) => a[0].length === 2 || (w >= 24 && (a[0] === 'n' || a[0] === 's')) || (h >= 24 && (a[0] === 'e' || a[0] === 'w')));
    return all;
  }
  function overlay(ctx, pg, z) {
    const A = accent();
    const W = pg.width * z, H = pg.height * z;
    ctx.save();
    ctx.strokeStyle = 'rgba(128,128,128,.55)'; ctx.lineWidth = 1; ctx.strokeRect(PAD - 0.5, PAD - 0.5, W + 1, H + 1);
    // page width ruler label (top) and height handle (bottom)
    ctx.font = '600 10px Consolas, "Courier New", monospace'; ctx.letterSpacing = '1px';
    ctx.fillStyle = 'rgba(150,150,150,.9)'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
    ctx.fillText(pg.name.toUpperCase() + ' · ' + pg.width + ' PX', PAD, PAD - 10);
    ctx.textAlign = 'right'; ctx.fillText(DL.deviceOf(pg.width).name, PAD + W, PAD - 10);
    const hy = PAD + H + 12;
    ctx.fillStyle = S.drag && S.drag.mode === 'height' ? A : 'rgba(150,150,150,.9)';
    ctx.fillRect(PAD + W / 2 - 28, hy, 56, 4);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('↕ ' + pg.height + ' PX', PAD + W / 2, hy + 8);
    // notes and links: small marks in the editor only
    pg.els.forEach((e) => {
      if (e.hidden) return;
      const b = DL.bbox(e);
      if (String(e.note || '').trim()) { ctx.beginPath(); ctx.arc(sx(b.x + b.w) - 1, sx(b.y) + 1, 4, 0, Math.PI * 2); ctx.fillStyle = '#e5006a'; ctx.fill(); }
    });
    // hover
    if (S.hover && !S.drag && !S.sel.includes(S.hover)) {
      const e = pg.els.find((x) => x.id === S.hover);
      if (e) { ctx.strokeStyle = A; ctx.lineWidth = 1; ctx.globalAlpha = 0.7; outline(ctx, e); ctx.globalAlpha = 1; }
    }
    // selection
    const s = selEls();
    ctx.strokeStyle = A; ctx.lineWidth = 1.5;
    s.forEach((e) => { ctx.setLineDash(e.locked ? [4, 3] : []); outline(ctx, e); });
    ctx.setLineDash([]);
    if (s.length > 1) { const u = union(s); ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeRect(sx(u.x), sx(u.y), u.w * z, u.h * z); ctx.setLineDash([]); }
    handlesFor().forEach(([, x, y]) => { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = A; ctx.lineWidth = 1.5; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.strokeRect(x - 4, y - 4, 8, 8); });
    // link tag over a single selected element
    if (s.length === 1 && s[0].link) {
      const to = DL.linkText(P(), s[0].link) || 'link'; const b = DL.bbox(s[0]);
      ctx.font = '600 10px Consolas, monospace'; const tw = ctx.measureText('→ ' + to).width + 10;
      const lx = sx(b.x), ly = sx(b.y) - 18;
      ctx.fillStyle = A; ctx.fillRect(lx, ly, tw, 15); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('→ ' + to, lx + 5, ly + 8);
    }
    // size readout while resizing
    if (S.drag && (S.drag.mode === 'resize' || S.drag.mode === 'line') && s.length) {
      const u = union(s); const t = Math.round(u.w) + ' × ' + Math.round(u.h);
      ctx.font = '600 10px Consolas, monospace'; const tw = ctx.measureText(t).width + 10;
      const lx = sx(u.x + u.w / 2) - tw / 2, ly = sx(u.y + u.h) + 8;
      ctx.fillStyle = A; ctx.fillRect(lx, ly, tw, 15); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, lx + tw / 2, ly + 8);
    }
    // snap guides
    ctx.strokeStyle = '#e5006a'; ctx.lineWidth = 1;
    S.guides.forEach((g) => { ctx.beginPath(); if (g.x != null) { ctx.moveTo(sx(g.x) + 0.5, PAD); ctx.lineTo(sx(g.x) + 0.5, PAD + H); } else { ctx.moveTo(PAD, sx(g.y) + 0.5); ctx.lineTo(PAD + W, sx(g.y) + 0.5); } ctx.stroke(); });
    // marquee
    if (S.marquee) { const m = S.marquee; ctx.fillStyle = 'rgba(128,128,255,.08)'; ctx.strokeStyle = A; ctx.lineWidth = 1; ctx.fillRect(sx(m.x), sx(m.y), m.w * z, m.h * z); ctx.strokeRect(sx(m.x), sx(m.y), m.w * z, m.h * z); }
    // empty page hint
    if (!pg.els.length) {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.font = '600 13px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Empty page · Add a block or an element from the left', PAD + W / 2, PAD + Math.min(H / 2, 200));
    }
    ctx.restore();
  }
  function outline(ctx, e) {
    const z = S.zoom;
    if (e.type === 'line') { ctx.beginPath(); ctx.moveTo(sx(e.x), sx(e.y)); ctx.lineTo(sx(e.x + e.w), sx(e.y + e.h)); ctx.stroke(); return; }
    ctx.strokeRect(sx(e.x) - 0.5, sx(e.y) - 0.5, e.w * z + 1, e.h * z + 1);
  }

  /* Hit testing */
  function ptOf(ev) {
    const r = $('#dl-canvas').getBoundingClientRect();
    return { x: (ev.clientX - r.left - PAD) / S.zoom, y: (ev.clientY - r.top - PAD) / S.zoom, sx: ev.clientX - r.left, sy: ev.clientY - r.top };
  }
  function segDist(p, e) {
    const x1 = e.x, y1 = e.y, x2 = e.x + e.w, y2 = e.y + e.h, dx = x2 - x1, dy = y2 - y1;
    const L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / L)) : 0;
    return Math.hypot(p.x - (x1 + t * dx), p.y - (y1 + t * dy));
  }
  function hitEl(p, withLocked) {
    const els = PG().els;
    for (let i = els.length - 1; i >= 0; i--) {
      const e = els[i];
      if (e.hidden || (e.locked && !withLocked)) continue;
      if (e.type === 'line') { if (segDist(p, e) <= Math.max(6 / S.zoom, (e.sw || 1) / 2 + 2)) return e; continue; }
      if (p.x >= e.x && p.x <= e.x + e.w && p.y >= e.y && p.y <= e.y + e.h) return e;
    }
    return null;
  }
  function hitHandle(p) {
    for (const [n, x, y] of handlesFor()) if (Math.abs(p.sx - x) <= 6 && Math.abs(p.sy - y) <= 6) return n;
    return null;
  }
  function onHeightHandle(p) {
    const pg = PG(), W = pg.width * S.zoom, H = pg.height * S.zoom;
    return p.sy >= PAD + H + 4 && p.sy <= PAD + H + 30 && Math.abs(p.sx - (PAD + W / 2)) <= 48;
  }
  const CURSOR = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', p1: 'crosshair', p2: 'crosshair' };

  /* Snapping */
  function targets(exclude) {
    const pg = PG(), xs = [0, pg.width / 2, pg.width], ys = [0, pg.height];
    pg.els.forEach((e) => {
      if (e.hidden || exclude.has(e.id)) return;
      const b = DL.bbox(e);
      xs.push(b.x, b.x + b.w / 2, b.x + b.w); ys.push(b.y, b.y + b.h / 2, b.y + b.h);
    });
    return { xs, ys };
  }
  function snap1(v, list, axis, ev) {
    if (!data.prefs.snap || ev.altKey) return v;
    const th = 6 / S.zoom;
    let best = null;
    list.forEach((t) => { const d = Math.abs(t - v); if (d < th && (!best || d < best.d)) best = { d, t }; });
    if (best) { S.guides.push(axis === 'x' ? { x: best.t } : { y: best.t }); return best.t; }
    if (data.prefs.grid) return Math.round(v / GRID) * GRID;
    return Math.round(v);
  }
  // Moves the whole selection box by (dx, dy), snapping whichever of its edges or centre is closest to a target
  function snapMove(b, dx, dy, T, ev) {
    if (!data.prefs.snap || ev.altKey) return [Math.round(dx), Math.round(dy)];
    const th = 6 / S.zoom;
    const pick = (start, size, d, list, axis) => {
      let best = null;
      [0, size / 2, size].forEach((off) => list.forEach((t) => { const k = t - (start + d + off); if (Math.abs(k) < th && (!best || Math.abs(k) < Math.abs(best.k))) best = { k, t }; }));
      if (best) { S.guides.push(axis === 'x' ? { x: best.t } : { y: best.t }); return d + best.k; }
      if (data.prefs.grid) return Math.round((start + d) / GRID) * GRID - start;
      return Math.round(d);
    };
    return [pick(b.x, b.w, dx, T.xs, 'x'), pick(b.y, b.h, dy, T.ys, 'y')];
  }

  function bindStage() {
    const cv = $('#dl-canvas'), st = $('#dl-stage');
    cv.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      if (S.editing) endEdit(true);
      const p = ptOf(ev);
      cv.setPointerCapture(ev.pointerId);
      S.guides = [];
      if (onHeightHandle(p)) { S.drag = { mode: 'height', h0: PG().height, p0: p }; return; }
      const h = hitHandle(p);
      const s = selEls();
      if (h) {
        const orig = {}; s.forEach((e) => { orig[e.id] = { x: e.x, y: e.y, w: e.w, h: e.h, fs: e.fs }; });
        S.drag = { mode: h === 'p1' || h === 'p2' ? 'line' : 'resize', handle: h, p0: p, orig, b0: union(s), T: targets(new Set(S.sel)) };
        return;
      }
      const e = hitEl(p);
      if (e) {
        if (ev.shiftKey) { S.sel = S.sel.includes(e.id) ? S.sel.filter((x) => x !== e.id) : S.sel.concat(e.id); }
        else if (!S.sel.includes(e.id)) S.sel = [e.id];
        const mv = selEls().filter((x) => !x.locked);
        const orig = {}; mv.forEach((x) => { orig[x.id] = { x: x.x, y: x.y }; });
        S.drag = { mode: 'move', p0: p, orig, b0: mv.length ? union(mv) : null, T: targets(new Set(S.sel)), moved: false };
        if (ev.altKey && !ev.shiftKey && mv.length) S.drag.altCopy = true;
      } else {
        if (!ev.shiftKey) S.sel = [];
        S.drag = { mode: 'marquee', p0: p, base: S.sel.slice() };
      }
      renderInspector(); renderLayers(); renderBar(); queue();
    });
    cv.addEventListener('pointermove', (ev) => {
      const p = ptOf(ev), D = S.drag;
      renderStatus(p);
      if (!D) {
        let cur = 'default';
        if (onHeightHandle(p)) cur = 'ns-resize';
        else { const h = hitHandle(p); if (h) cur = CURSOR[h]; else { const e = hitEl(p); cur = e ? 'move' : 'default'; const id = e ? e.id : null; if (id !== S.hover) { S.hover = id; queue(); } } }
        cv.style.cursor = cur;
        return;
      }
      S.guides = [];
      const pg = PG();
      if (D.mode === 'height') {
        pg.height = Math.max(200, Math.round(D.h0 + (p.y - D.p0.y)));
        renderStatus(p);
      } else if (D.mode === 'move' && D.b0) {
        let dx = p.x - D.p0.x, dy = p.y - D.p0.y;
        if (!D.moved && Math.hypot(dx * S.zoom, dy * S.zoom) < 3) return;
        if (!D.moved && D.altCopy) { // Alt-drag: leave a copy behind
          // the copies stay where the originals were (just below them); the originals move
          const mv = selEls().filter((x) => !x.locked);
          const copies = mv.map((x) => Object.assign(JSON.parse(JSON.stringify(x)), { id: DL.uid() }));
          pg.els.splice(Math.min(...mv.map((x) => pg.els.indexOf(x))), 0, ...copies);
        }
        D.moved = true;
        if (ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
        [dx, dy] = snapMove(D.b0, dx, dy, D.T, ev);
        Object.keys(D.orig).forEach((id) => { const e = pg.els.find((x) => x.id === id); if (e) { e.x = D.orig[id].x + dx; e.y = D.orig[id].y + dy; } });
      } else if (D.mode === 'resize') {
        resizeDrag(D, p, ev);
      } else if (D.mode === 'line') {
        const e = selEls()[0], o = D.orig[e.id];
        const fx = D.handle === 'p1' ? o.x + o.w : o.x, fy = D.handle === 'p1' ? o.y + o.h : o.y; // the fixed end
        let px = snap1(p.x, D.T.xs, 'x', ev), py = snap1(p.y, D.T.ys, 'y', ev);
        if (ev.shiftKey) { // 0 / 45 / 90 degrees
          const a = Math.round(Math.atan2(py - fy, px - fx) / (Math.PI / 4)) * (Math.PI / 4), L = Math.hypot(px - fx, py - fy);
          px = fx + Math.round(Math.cos(a) * L); py = fy + Math.round(Math.sin(a) * L);
        }
        if (D.handle === 'p1') { e.x = px; e.y = py; e.w = fx - px; e.h = fy - py; } else { e.x = fx; e.y = fy; e.w = px - fx; e.h = py - fy; }
      } else if (D.mode === 'marquee') {
        const m = { x: Math.min(D.p0.x, p.x), y: Math.min(D.p0.y, p.y), w: Math.abs(p.x - D.p0.x), h: Math.abs(p.y - D.p0.y) };
        S.marquee = m;
        const hit = pg.els.filter((e) => { if (e.hidden || e.locked) return false; const b = DL.bbox(e); return b.x <= m.x + m.w && b.x + b.w >= m.x && b.y <= m.y + m.h && b.y + b.h >= m.y; }).map((e) => e.id);
        S.sel = Array.from(new Set(D.base.concat(hit)));
      }
      queue();
    });
    const up = () => {
      const D = S.drag; if (!D) return;
      S.drag = null; S.guides = []; S.marquee = null;
      if (D.mode === 'marquee') { renderInspector(); renderLayers(); renderBar(); }
      else if (D.mode !== 'move' || D.moved) { commit(); renderInspector(); renderLayers(); renderBar(); }
      queue();
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { if (S.hover && !S.drag) { S.hover = null; queue(); } });
    cv.addEventListener('dblclick', (ev) => {
      const e = hitEl(ptOf(ev));
      if (e && (e.type === 'text' || e.type === 'button')) startEdit(e);
      else if (e && e.type === 'image') pickImage((id, im) => { e.asset = id; e.h = Math.round(e.w * im.h / im.w); commit(); renderInspector(); queue(); });
    });
    st.addEventListener('wheel', (ev) => {
      if (!(ev.ctrlKey || ev.metaKey)) return;
      ev.preventDefault();
      setZoom(S.zoom * (ev.deltaY < 0 ? 1.1 : 1 / 1.1), { x: ev.clientX, y: ev.clientY });
    }, { passive: false });
    // Drop image files onto the page
    st.addEventListener('dragover', (ev) => { if (ev.dataTransfer && Array.from(ev.dataTransfer.types || []).includes('Files')) { ev.preventDefault(); st.classList.add('drop'); } });
    st.addEventListener('dragleave', () => st.classList.remove('drop'));
    st.addEventListener('drop', async (ev) => {
      if (!ev.dataTransfer || !ev.dataTransfer.files.length) return;
      ev.preventDefault(); st.classList.remove('drop');
      const p = ptOf(ev);
      for (const f of Array.from(ev.dataTransfer.files)) await addImageFile(f, null, { x: p.x, y: p.y });
    });
    const ins = $('#dl-inspector'); inspectorEvents(ins);
  }
  function resizeDrag(D, p, ev) {
    const pg = PG(), b0 = D.b0, h = D.handle;
    let x1 = b0.x, y1 = b0.y, x2 = b0.x + b0.w, y2 = b0.y + b0.h;
    if (h.includes('w')) x1 = snap1(p.x, D.T.xs, 'x', ev);
    if (h.includes('e')) x2 = snap1(p.x, D.T.xs, 'x', ev);
    if (h.includes('n')) y1 = snap1(p.y, D.T.ys, 'y', ev);
    if (h.includes('s')) y2 = snap1(p.y, D.T.ys, 'y', ev);
    const ids = Object.keys(D.orig);
    const one = ids.length === 1 ? pg.els.find((e) => e.id === ids[0]) : null;
    const ratio = ev.shiftKey && h.length === 2 && b0.w > 0 && b0.h > 0;
    if (ratio) {
      const r = b0.w / b0.h; let w = Math.abs(x2 - x1), hh = Math.abs(y2 - y1);
      if (w / Math.max(hh, 1) > r) hh = w / r; else w = hh * r;
      if (h.includes('w')) x1 = x2 - w; else x2 = x1 + w;
      if (h.includes('n')) y1 = y2 - hh; else y2 = y1 + hh;
      S.guides = [];
    }
    const nx = Math.min(x1, x2), ny = Math.min(y1, y2), nw = Math.max(1, Math.abs(x2 - x1)), nh = Math.max(1, Math.abs(y2 - y1));
    const kx = b0.w ? nw / b0.w : 1, ky = b0.h ? nh / b0.h : 1;
    ids.forEach((id) => {
      const e = pg.els.find((x) => x.id === id), o = D.orig[id]; if (!e) return;
      if (e.type === 'line') { e.x = nx + (o.x - b0.x) * kx; e.y = ny + (o.y - b0.y) * ky; e.w = o.w * kx; e.h = o.h * ky; return; }
      e.x = nx + (o.x - b0.x) * kx; e.y = ny + (o.y - b0.y) * ky; e.w = Math.max(1, o.w * kx);
      if (e.type !== 'text') e.h = Math.max(1, o.h * ky);
      if (one) { e.x = Math.round(e.x); e.y = Math.round(e.y); e.w = Math.round(e.w); if (e.type !== 'text') e.h = Math.round(e.h); }
      DL.fitText(e);
    });
  }

  /* Inline text editing */
  function startEdit(e) {
    const ta = $('#dl-edit'); if (!ta) return;
    S.sel = [e.id]; S.editing = e;
    const z = S.zoom, lh = (e.fs || 16) * (e.lh || 1.3);
    Object.assign(ta.style, {
      left: (PAD + e.x * z) + 'px', top: (PAD + e.y * z) + 'px', width: Math.max(40, e.w * z) + 'px',
      height: Math.max(e.h, lh) * z + 'px', font: DL.fontCSS(Object.assign({}, e, { fs: e.fs * z })).replace(/px /, 'px/' + (lh * z) + 'px '),
      letterSpacing: (e.ls || 0) * z + 'px', color: e.color, textAlign: e.align, textTransform: e.upper ? 'uppercase' : 'none',
      background: e.type === 'button' ? (e.fill || 'transparent') : (e.fill || 'transparent'),
      padding: e.type === 'button' ? `${Math.max(0, (e.h - DL.textLines(e).length * lh) / 2) * z}px ${12 * z}px 0` : '0',
      textDecoration: e.underline ? 'underline' : 'none', fontStyle: e.italic ? 'italic' : 'normal'
    });
    ta.value = e.text || '';
    ta.classList.remove('hidden');
    ta.focus(); ta.select();
    renderInspector(); queue();
  }
  function endEdit(save) {
    const ta = $('#dl-edit'), e = S.editing; if (!e) return;
    S.editing = null;
    if (save) { e.text = ta.value; DL.fitText(e); commit(); }
    else { DL.history.cur && (P().pages = JSON.parse(DL.history.cur)); }
    ta.classList.add('hidden');
    renderInspector(); renderLayers(); queue();
  }
  document.addEventListener('input', (ev) => {
    if (ev.target.id !== 'dl-edit' || !S.editing) return;
    const e = S.editing, ta = ev.target;
    e.text = ta.value; DL.fitText(e);
    if (e.type === 'text') ta.style.height = Math.max(e.h, e.fs * e.lh) * S.zoom + 'px';
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.target.id !== 'dl-edit') return;
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); endEdit(true); }
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); endEdit(true); }
  }, true);
  document.addEventListener('focusout', (ev) => { if (ev.target.id === 'dl-edit' && S.editing) endEdit(true); });

  /* Clicks in the design view */
  main.addEventListener('click', (ev) => {
    if (S.view !== 'design') return;
    const t = ev.target.closest('[data-tool],[data-block],[data-act],[data-page],[data-el]');
    if (!t) return;
    if (t.dataset.tool) return addTool(t.dataset.tool);
    if (t.dataset.block) return addBlock(t.dataset.block);
    const a = t.dataset.act;
    if (a && t.closest('#dl-inspector')) return; // handled by the inspector
    if (a === 'page-add') return addPage();
    if (a && a.startsWith('page-')) return pageAction(a, t.closest('[data-page]'), t);
    if (a === 'el-hide' || a === 'el-lock') {
      const e = PG().els.find((x) => x.id === t.closest('[data-el]').dataset.el);
      if (a === 'el-hide') { e.hidden = !e.hidden; if (e.hidden) S.sel = S.sel.filter((x) => x !== e.id); } else e.locked = !e.locked;
      commit(); renderLayers(); renderInspector(); queue(); return;
    }
    if (a === 'width') { const pg = PG(); pg.width = +t.dataset.w; commit(); if (S.fit) fitZoom(true); renderPages(); renderBar(); renderInspector(); draw(); return; }
    if (a === 'zoom-in') return setZoom(S.zoom * 1.25);
    if (a === 'zoom-out') return setZoom(S.zoom / 1.25);
    if (a === 'zoom-fit') return fitZoom();
    if (a === 'zoom-100') return setZoom(1);
    if (a === 'undo') return doUndo();
    if (a === 'redo') return doRedo();
    if (a === 'snap' || a === 'grid') { data.prefs[a] = !data.prefs[a]; DL.save(); renderBar(); queue(); return; }
    if (a === 'align') return align(t.dataset.a);
    if (t.dataset.page && !a) return setPage(t.dataset.page);
    if (t.dataset.el && !a) {
      const id = t.dataset.el;
      if (ev.shiftKey) S.sel = S.sel.includes(id) ? S.sel.filter((x) => x !== id) : S.sel.concat(id); else S.sel = [id];
      renderLayers(); renderInspector(); renderBar(); queue();
    }
  });
  main.addEventListener('dblclick', (ev) => {
    const li = ev.target.closest('.dl-page'); if (li && S.view === 'design' && !ev.target.closest('button')) renamePage(li);
  });
  main.addEventListener('change', (ev) => {
    if (ev.target.dataset.act === 'width-custom') {
      const v = Math.max(240, Math.min(3840, parseInt(ev.target.value, 10) || 1440));
      PG().width = v; commit(); if (S.fit) fitZoom(true); renderPages(); renderBar(); renderInspector(); draw();
    }
  });
  // Page reordering by drag and drop
  let dragPage = null;
  main.addEventListener('dragstart', (ev) => { const li = ev.target.closest && ev.target.closest('.dl-page'); if (!li) return; dragPage = li.dataset.page; ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', li.dataset.page); });
  main.addEventListener('dragover', (ev) => { const li = ev.target.closest && ev.target.closest('.dl-page'); if (!li || !dragPage) return; ev.preventDefault(); $$('.dl-page').forEach((x) => x.classList.toggle('drop-at', x === li)); });
  main.addEventListener('drop', (ev) => {
    const li = ev.target.closest && ev.target.closest('.dl-page'); if (!li || !dragPage) return;
    ev.preventDefault();
    const p = P(), from = p.pages.findIndex((x) => x.id === dragPage), to = p.pages.findIndex((x) => x.id === li.dataset.page);
    dragPage = null;
    if (from < 0 || to < 0 || from === to) { renderPages(); return; }
    p.pages.splice(to, 0, p.pages.splice(from, 1)[0]); commit(); renderPages();
  });
  main.addEventListener('dragend', () => { dragPage = null; $$('.dl-page').forEach((x) => x.classList.remove('drop-at')); });

  function doUndo() { if (S.editing) endEdit(true); if (DL.undo(P())) afterHistory(); }
  function doRedo() { if (DL.redo(P())) afterHistory(); }
  function afterHistory() {
    const p = P();
    if (!p.pages.some((x) => x.id === S.pageId)) S.pageId = p.pages[0].id;
    const ids = new Set(PG().els.map((e) => e.id)); S.sel = S.sel.filter((x) => ids.has(x));
    renderPages(); renderLayers(); renderInspector(); renderBar(); draw();
  }

  /* Keyboard */
  const typing = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  document.addEventListener('keydown', (ev) => {
    if (S.view !== 'design' || typing(ev.target) || document.documentElement.classList.contains('ps-open')) return;
    const k = ev.key, mod = ev.ctrlKey || ev.metaKey, s = selEls();
    const handled = () => { ev.preventDefault(); };
    if (mod && (k === 'z' || k === 'Z')) { handled(); return ev.shiftKey ? doRedo() : doUndo(); }
    if (mod && (k === 'y' || k === 'Y')) { handled(); return doRedo(); }
    if (mod && ev.altKey && (k === 'c' || k === 'C' || ev.code === 'KeyC')) { handled(); return copyStyle(); }
    if (mod && ev.altKey && (k === 'v' || k === 'V' || ev.code === 'KeyV')) { handled(); return pasteStyle(); }
    if (mod && (k === 'c' || k === 'C')) { if (copySel()) handled(); return; }
    if (mod && (k === 'x' || k === 'X')) { if (copySel()) { handled(); del(); } return; }
    if (mod && (k === 'd' || k === 'D')) { handled(); return duplicate(); }
    if (mod && (k === 'a' || k === 'A')) { handled(); S.sel = PG().els.filter((e) => !e.hidden && !e.locked).map((e) => e.id); renderLayers(); renderInspector(); renderBar(); return queue(); }
    if (mod && (k === ']' || k === '}')) { handled(); return arrange(ev.shiftKey ? 'front' : 'up'); }
    if (mod && (k === '[' || k === '{')) { handled(); return arrange(ev.shiftKey ? 'back' : 'down'); }
    if (mod && (k === '=' || k === '+')) { handled(); return setZoom(S.zoom * 1.25); }
    if (mod && k === '-') { handled(); return setZoom(S.zoom / 1.25); }
    if (mod && k === '0') { handled(); return fitZoom(); }
    if (mod) return;
    if (k === 'Delete' || k === 'Backspace') { if (s.length) { handled(); del(); } return; }
    if (k === 'Escape') { S.sel = []; renderLayers(); renderInspector(); renderBar(); return queue(); }
    if (k === 'Enter' && s.length === 1 && (s[0].type === 'text' || s[0].type === 'button')) { handled(); return startEdit(s[0]); }
    if (k.startsWith('Arrow') && s.length) {
      handled();
      const d = ev.shiftKey ? 10 : 1;
      s.filter((e) => !e.locked).forEach((e) => { if (k === 'ArrowLeft') e.x -= d; if (k === 'ArrowRight') e.x += d; if (k === 'ArrowUp') e.y -= d; if (k === 'ArrowDown') e.y += d; });
      renderStatus(); queue(); commitSoon(); return;
    }
    const tool = { r: 'box', o: 'ellipse', l: 'line', t: 'text', b: 'button', i: 'image' }[k.toLowerCase()];
    if (tool && !ev.altKey) { handled(); addTool(tool); }
  });
  // Paste: an image file from the system clipboard becomes an image; otherwise the copied elements
  document.addEventListener('paste', (ev) => {
    if (S.view !== 'design' || typing(ev.target)) return;
    const files = Array.from((ev.clipboardData && ev.clipboardData.files) || []).filter((f) => /^image\//.test(f.type));
    ev.preventDefault();
    if (files.length) files.forEach((f) => addImageFile(f));
    else paste();
  });
  window.addEventListener('resize', () => { if (S.view === 'design' && S.fit) { fitZoom(true); renderBar(); draw(); } });
  window.addEventListener('beforeunload', () => { if (S.editing) endEdit(true); DL.save(true); });

  /* ═════════ HAND OFF ═════════ */
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  DL._download = download;
  const exportOpts = () => ({ scale: data.prefs.scale || 1, markers: false });
  function markExported() { const p = P(); p.exported = Date.now(); DL.logActivity('export'); DL.save(); }

  function renderHandoff() {
    const p = P(), N = p.notes, pr = data.prefs;
    const anyNotes = p.pages.some((pg) => DL.noted(pg).length);
    main.innerHTML = `
      <div class="dl-hand">
        <section class="panel dl-hand-head">
          <div>
            <div class="dl-kicker">HAND OFF · ${p.pages.length} PAGES</div>
            <h1 class="page-title">${esc(p.name)}</h1>
            <ol class="dl-steps"><li><b>01</b>Download the page images</li><li><b>02</b>Copy the prompt</li><li><b>03</b>Paste both into the AI, images in page order</li></ol>
          </div>
          <div class="dl-hand-acts">
            <div class="dl-segs" role="group" aria-label="Image scale">${[1, 2].map((s) => `<button type="button" class="dl-seg ${pr.scale === s ? 'on' : ''}" data-act="scale" data-s="${s}">${s}×</button>`).join('')}</div>
            <button type="button" class="dl-seg ${pr.markers ? 'on' : ''}" data-act="markers" title="Adds a copy of each page with numbered markers on the elements that have notes">NUMBERED NOTE COPIES</button>
            <button type="button" class="btn btn-primary" data-act="zip">DOWNLOAD ZIP</button>
            <button type="button" class="btn btn-secondary" data-act="all-png">DOWNLOAD ALL PNGS</button>
            <button type="button" class="btn btn-secondary" data-act="copy-prompt">COPY PROMPT</button>
          </div>
        </section>
        <section class="dl-thumbs">${p.pages.map((pg, i) => `
          <article class="panel dl-thumb" data-page="${pg.id}">
            <div class="dl-thumb-img"><canvas data-thumb="${pg.id}"></canvas></div>
            <div class="dl-thumb-meta"><b>${String(i + 1).padStart(2, '0')} · ${esc(pg.name)}</b><small>${esc(DL.fileName(pg, i))} · ${pg.width} × ${pg.height}${DL.noted(pg).length ? ' · ' + DL.noted(pg).length + ' NOTES' : ''}</small></div>
            <div class="dl-segs dl-wrap">
              <button type="button" class="btn btn-sm btn-secondary" data-act="png" data-i="${i}">PNG</button>
              ${DL.noted(pg).length ? `<button type="button" class="btn btn-sm btn-ghost" data-act="png-notes" data-i="${i}" title="With numbered note markers">PNG + NOTES</button>` : ''}
              <button type="button" class="btn btn-sm btn-ghost" data-act="copy-img" data-i="${i}" title="Copy the image to paste it straight into a chat">COPY IMAGE</button>
              <button type="button" class="btn btn-sm btn-ghost" data-act="edit" data-i="${i}">EDIT</button>
            </div>
          </article>`).join('')}
        </section>
        <div class="dl-two">
          <section class="panel">
            <div class="dl-h"><span>SITE NOTES</span><em>These go into the prompt · Saved as you type</em></div>
            ${[['purpose', 'Purpose · What the site is for, who it is for', 'e.g. A portfolio for a freelance photographer. Visitors should book a shoot.'],
               ['colors', 'COLOURS', 'e.g. Brand red #d7261e for buttons only. Off-white background, near-black text.'],
               ['fonts', 'FONTS', 'e.g. Headings in a bold grotesk (Inter Tight), body text in Inter.'],
               ['links', 'Links and buttons · How pages connect', 'e.g. The logo goes home. "Book" buttons open the Contact page with the form scrolled into view.'],
               ['other', 'OTHER INSTRUCTIONS · STACK, BEHAVIOUR, CONTENT', 'e.g. Plain HTML, CSS and JavaScript, no frameworks. Sticky header. Subtle fade-in on scroll.']]
              .map(([k, l, ph]) => `<label class="dl-f"><span>${l}</span><textarea data-note="${k}" rows="${k === 'purpose' || k === 'other' ? 3 : 2}" placeholder="${esc(ph)}">${esc(N[k])}</textarea></label>`).join('')}
          </section>
          <section class="panel dl-prompt-box">
            <div class="dl-h"><span>THE PROMPT</span><button type="button" class="btn btn-sm btn-primary" data-act="copy-prompt">COPY</button></div>
            <textarea id="dl-prompt" readonly spellcheck="false"></textarea>
            ${anyNotes ? '' : '<p class="dl-tip">Tip: select an element in DESIGN and give it a note for the AI (what it does, what goes there). Notes are listed in the prompt.</p>'}
          </section>
        </div>
      </div>`;
    updatePrompt();
    p.pages.forEach(async (pg) => {
      const c = main.querySelector(`[data-thumb="${pg.id}"]`); if (!c) return;
      await DL.imagesReady(pg);
      const w = 300, s = w / pg.width, h = Math.min(pg.height * s, 420);
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px';
      const ctx = c.getContext('2d'); ctx.scale(s * dpr, s * dpr);
      DL.drawPage(ctx, pg, { scale: s * dpr });
      if (pg.height * s > 420) c.parentElement.classList.add('cut');
    });
  }
  function updatePrompt() { const t = $('#dl-prompt'); if (t) t.value = DL.buildPrompt(P(), { markers: data.prefs.markers }); }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { ok = false; } ta.remove(); return ok;
    }
  }
  async function zipAll() {
    const p = P(), files = [], folder = DL.slug(p.name) + '-pages/';
    toast('Building the zip…');
    const b2u = async (blob) => new Uint8Array(await blob.arrayBuffer());
    for (let i = 0; i < p.pages.length; i++) {
      const pg = p.pages[i];
      files.push({ name: folder + DL.fileName(pg, i), data: await b2u(await DL.pagePNG(pg, exportOpts())) });
      if (data.prefs.markers && DL.noted(pg).length) files.push({ name: folder + DL.fileName(pg, i, '-notes'), data: await b2u(await DL.pagePNG(pg, { scale: data.prefs.scale, markers: true })) });
    }
    files.push({ name: folder + 'prompt.txt', data: DL.buildPrompt(p, { markers: data.prefs.markers }) });
    const seen = new Set();
    p.pages.forEach((pg) => pg.els.forEach((e) => {
      const u = e.asset && DL.assetURL(e.asset); if (!u || seen.has(e.asset)) return; seen.add(e.asset);
      const m = /^data:image\/(\w+)[^,]*;base64,(.*)$/.exec(u); if (!m) return;
      const bin = atob(m[2]), arr = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
      files.push({ name: folder + 'images/' + (e.name ? DL.slug(e.name) + '-' : '') + e.asset + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]), data: arr });
    }));
    files.push({ name: folder + DL.slug(p.name) + '.designlab.json', data: DL.exportProject(p) });
    download(DL.zip(files), DL.slug(p.name) + '-pages.zip');
    markExported();
    toast('Zip downloaded: ' + p.pages.length + ' pages, the prompt, your images and the project file.');
  }
  main.addEventListener('click', async (ev) => {
    if (S.view !== 'handoff') return;
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, p = P(), pg = p.pages[+b.dataset.i];
    if (a === 'scale') { data.prefs.scale = +b.dataset.s; DL.save(); renderHandoff(); }
    else if (a === 'markers') { data.prefs.markers = !data.prefs.markers; DL.save(); renderHandoff(); }
    else if (a === 'png' || a === 'png-notes') {
      download(await DL.pagePNG(pg, { scale: data.prefs.scale, markers: a === 'png-notes' }), DL.fileName(pg, +b.dataset.i, a === 'png-notes' ? '-notes' : ''));
      markExported();
    } else if (a === 'all-png') {
      toast('Downloading ' + p.pages.length + ' images… Chrome may ask to allow several downloads.');
      for (let i = 0; i < p.pages.length; i++) {
        download(await DL.pagePNG(p.pages[i], exportOpts()), DL.fileName(p.pages[i], i));
        if (data.prefs.markers && DL.noted(p.pages[i]).length) download(await DL.pagePNG(p.pages[i], { scale: data.prefs.scale, markers: true }), DL.fileName(p.pages[i], i, '-notes'));
        await new Promise((r) => setTimeout(r, 400));
      }
      markExported();
    } else if (a === 'zip') zipAll();
    else if (a === 'copy-prompt') { const ok = await copyText(DL.buildPrompt(p, { markers: data.prefs.markers })); toast(ok ? 'Prompt copied. Paste it with the images.' : 'Could not copy: select the text and copy it yourself.', !ok); }
    else if (a === 'copy-img') {
      try { const blob = await DL.pagePNG(pg, exportOpts()); await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); toast(pg.name + ' copied as an image.'); }
      catch (e) { toast('This browser would not copy an image here: download the PNG instead.', true); }
    } else if (a === 'edit') { S.pageId = pg.id; S.sel = []; go('design'); }
  });
  main.addEventListener('input', (ev) => {
    const k = ev.target.dataset.note; if (!k || S.view !== 'handoff') return;
    P().notes[k] = ev.target.value; P().updated = Date.now(); DL.save(); updatePrompt();
  });

  /* ═════════ PROJECTS ═════════ */
  function renderProjects() {
    const list = data.projects.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0));
    const day = (t) => t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
    main.innerHTML = `
      <div class="dl-projects">
        <section class="panel dl-hand-head">
          <div><div class="dl-kicker">PROJECTS · ${data.projects.length}</div><h1 class="page-title">Your websites</h1>
          <p class="dl-sub">Each project is one website: its pages, its images and its notes for the AI. Saved in this browser; export a project file to back it up or move it.</p></div>
          <div class="dl-hand-acts">
            <input type="text" id="dl-newname" placeholder="New project name" maxlength="60" />
            <button type="button" class="btn btn-primary" data-act="new">NEW PROJECT</button>
            <button type="button" class="btn btn-secondary" data-act="import">IMPORT PROJECT FILE</button>
          </div>
          <div class="cut" aria-hidden="true"></div>
        </section>
        <section class="dl-plist">${list.map((p) => `
          <article class="panel dl-proj ${p.id === data.current ? 'on' : ''}" data-proj="${p.id}">
            <div class="dl-proj-top"><b class="dl-proj-name">${esc(p.name)}</b>${p.id === data.current ? '<em>OPEN</em>' : ''}</div>
            <div class="dl-proj-meta">${p.pages.length} PAGES · ${p.pages.reduce((t, pg) => t + pg.els.length, 0)} ELEMENTS · EDITED ${day(p.updated)}${p.exported ? ' · HANDED OFF ' + day(p.exported) : ''}</div>
            <div class="dl-proj-pages">${p.pages.map((pg) => `<span>${esc(pg.name)}</span>`).join('')}</div>
            <div class="dl-segs dl-wrap">
              <button type="button" class="btn btn-sm btn-secondary" data-act="open">OPEN</button>
              <button type="button" class="btn btn-sm btn-ghost" data-act="rename">RENAME</button>
              <button type="button" class="btn btn-sm btn-ghost" data-act="dup">DUPLICATE</button>
              <button type="button" class="btn btn-sm btn-ghost" data-act="export">EXPORT FILE</button>
              <button type="button" class="btn btn-sm btn-ghost dl-danger" data-act="del" ${data.projects.length < 2 ? 'disabled title="Keep at least one project"' : ''}>DELETE</button>
            </div>
          </article>`).join('')}
        </section>
      </div>`;
  }
  function openProject(id) {
    data.current = id; DL.save();
    const p = P(); S.pageId = p.pages[0].id; S.sel = []; S.fit = true; DL.histReset(p);
    go('design');
  }
  main.addEventListener('click', async (ev) => {
    if (S.view !== 'projects') return;
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, card = b.closest('[data-proj]'), p = card && data.projects.find((x) => x.id === card.dataset.proj);
    if (a === 'new') {
      const n = ($('#dl-newname').value || '').trim() || 'Untitled site';
      const np = DL.newProject(n); data.projects.unshift(np); DL.save(true); openProject(np.id); toast('New project: ' + n);
    } else if (a === 'import') { const f = $('#file-json'); f.value = ''; f.click(); }
    else if (a === 'open') openProject(p.id);
    else if (a === 'rename') {
      const nm = $('.dl-proj-name', card), inp = document.createElement('input');
      inp.className = 'dl-rename'; inp.value = p.name; inp.maxLength = 60; nm.replaceWith(inp); inp.focus(); inp.select();
      let done = false;
      const fin = (ok) => { if (done) return; done = true; const v = inp.value.trim(); if (ok && v) { p.name = v; p.updated = Date.now(); DL.save(); } renderNav(); renderProjects(); };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); });
      inp.addEventListener('blur', () => fin(true));
    } else if (a === 'dup') {
      const c = JSON.parse(JSON.stringify(p)); c.id = DL.uid(); c.name = p.name + ' copy'; c.updated = Date.now(); c.exported = 0;
      data.projects.unshift(c); DL.save(); renderProjects(); toast('Duplicated ' + p.name + '.');
    } else if (a === 'export') {
      download(new Blob([DL.exportProject(p)], { type: 'application/json' }), DL.slug(p.name) + '.designlab.json');
      toast('Project file downloaded, with its images inside.');
    } else if (a === 'del') {
      if (data.projects.length < 2 || !confirmBtn(b, 'CLICK AGAIN TO DELETE')) return;
      data.projects = data.projects.filter((x) => x.id !== p.id);
      if (data.current === p.id) { data.current = data.projects[0].id; const np = P(); S.pageId = np.pages[0].id; DL.histReset(np); }
      DL.save(true); DL.gcAssets(); renderNav(); renderProjects(); toast('Deleted ' + p.name + '.');
    }
  });
  $('#file-json').addEventListener('change', async (ev) => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    try { const p = await DL.importProject(await f.text()); openProject(p.id); toast('Imported ' + p.name + '.'); }
    catch (e) { toast(e.message || 'Could not read that file.', true); }
  });

  /* ═════════ Start ═════════ */
  async function start() {
    data = DL.load();
    await DL.loadAssets();
    DL.gcAssets();
    const p = P(); S.pageId = p.pages[0].id; DL.histReset(p);
    const hash = (location.hash || '').slice(1);
    renderNav();
    go(['design', 'handoff', 'projects'].includes(hash) ? hash : 'design');
  }
  DL.app = { S, P, PG, draw, go, setPage, startEdit, endEdit, addTool, addBlock, insert, placeImage, addImageFile, commit };
  start();
})();
