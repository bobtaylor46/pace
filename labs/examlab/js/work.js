/* EXAMLAB // WORKSPACES: questions you answer by doing the work instead of picking an option.
 *  tt    · a truth table: tap a cell (or focus it and type 0 / 1 / X) to fill the output columns.
 *  kmap  · a Karnaugh map: fill it from a table (when asked), then select cells and ADD GROUP; each group must be a
 *          legal rectangle (1, 2, 4, 8 … cells, wrapping round the edges) with no 0 in it. Graded as minimal when it
 *          covers every 1 with as few groups and literals as the best answer.
 *  circ  · a gate board: add gates, drag them, tap an output dot then an input dot to wire. Graded by simulating
 *          every input combination, so any correct circuit passes.
 * A question carries q.work (the spec from the pack) and q.ws (your work so far). The engine calls html() to draw,
 * grade() on CHECK, and EKWork.onTouch(q) after any change. */
(function () {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const REG = {};
  let seq = 0;
  const W = (window.EKWork = { onTouch: null });
  const touch = (q) => { q.ws.touched = true; if (W.onTouch && !q.work.free) W.onTouch(q); };
  const redraw = (q) => { const el = document.querySelector(`.ew[data-wid="${q.ws.id}"]`); if (el) el.outerHTML = W.html(q, false); };
  const showV = (v) => (v === 'x' || v === 'X' ? 'X' : v === '' || v == null ? '' : String(v));

  /* ═════════ init / html / grade ═════════ */
  W.init = (work) => {
    const ws = { id: 'w' + ++seq, touched: false };
    if (work.type === 'tt') ws.cells = work.want.map((r) => r.map(() => ''));
    if (work.type === 'kmap') { ws.vals = work.spec.map((v) => (work.fill ? '' : showV(v))); ws.groups = []; ws.sel = []; ws.mode = work.fill ? 'fill' : 'group'; ws.note = ''; }
    if (work.type === 'circ') { ws.gates = []; ws.wires = []; ws.pend = null; ws.selG = null; ws.gid = 0; }
    return ws;
  };
  W.html = (q, done) => {
    REG[q.ws.id] = q;
    const w = q.work, r = done ? q.wres : null;
    const body = w.type === 'tt' ? ttHtml(q, done) : w.type === 'kmap' ? kmHtml(q, done) : ciHtml(q, done);
    const foot = w.free
      ? (w.type === 'circ' ? liveOut(q) : '')
      : done
      ? (r ? `<div class="ew-msg ${r.ok ? 'ok' : 'bad'}">${r.msg}</div>` : '')
      : `<div class="ew-foot"><span class="ew-hint">${w.type === 'tt' && !w.allowX ? HINT.tt01 : HINT[w.type]}</span>${q.mockMode ? '<span class="ew-hint">MARKED WHEN YOU FINISH</span>' : `<button class="btn btn-primary" data-workcheck="1">CHECK MY WORK</button>`}</div>`;
    return `<div class="ew ew-${w.type}${done ? ' done' : ''}" data-wid="${q.ws.id}">${body}${foot}</div>`;
  };
  const HINT = {
    tt: 'Tap a cell to cycle 0 · 1 · X, or select it and type 0, 1 or X',
    tt01: 'Tap a cell to cycle 0 · 1, or select it and type 0 or 1',
    kmap: 'Select cells, then add group. Groups may wrap around the edges',
    circ: 'Add gates · Drag to move · Tap an output dot, then an input dot, to wire · Tap a wire to remove it'
  };
  W.grade = (q) => (q.work.type === 'tt' ? ttGrade(q) : q.work.type === 'kmap' ? kmGrade(q) : ciGrade(q));

  /* ═════════ truth table ═════════ */
  function ttHtml(q, done) {
    const w = q.work, ws = q.ws;
    const head = `<tr>${w.cols.map((c) => `<th>${c}</th>`).join('')}${w.outs.map((o, j) => w.free
      ? `<th class="ew-out${j === 0 ? ' first' : ''}"><input class="ew-name" data-ttname="${j}" value="${esc(o)}" maxlength="8" aria-label="Column name"></th>`
      : `<th class="ew-out${j === 0 ? ' first' : ''}">${o}</th>`).join('')}</tr>`;
    const rows = w.rows.map((r, i) => `<tr>${r.map((v) => `<td>${showV(v)}</td>`).join('')}${w.outs.map((_, j) => {
      const v = ws.cells[i][j], want = showV(w.want[i][j]);
      if (done) { const ok = v === want; return `<td class="ew-cell ${ok ? 'right' : 'wrong'}${j === 0 ? ' first' : ''}">${v || '·'}${ok ? '' : `<small>${want}</small>`}</td>`; }
      return `<td class="ew-out${j === 0 ? ' first' : ''}"><button class="ew-cell" data-tt="${i},${j}" aria-label="${esc(w.outs[j])}, row ${i + 1}">${v || '·'}</button></td>`;
    }).join('')}</tr>`).join('');
    return `<div class="ew-scroll"><table class="ew-tt">${head}${rows}</table></div>`;
  }
  const cyc = (v, x) => (v === '' ? '0' : v === '0' ? '1' : v === '1' ? (x ? 'X' : '') : '');
  function ttGrade(q) {
    const w = q.work, bad = [];
    w.want.forEach((r, i) => r.forEach((v, j) => { if (q.ws.cells[i][j] !== showV(v)) bad.push([i, j]); }));
    if (!bad.length) return { ok: true, msg: 'Every cell is right.' };
    const blank = bad.filter(([i, j]) => !q.ws.cells[i][j]).length;
    return { ok: false, msg: `${bad.length} cell${bad.length > 1 ? 's are' : ' is'} wrong${blank ? ` (${blank} left empty)` : ''}. The right values are shown small in red.` };
  }

  /* ═════════ K-map ═════════ */
  const GRAY = [0, 1, 3, 2];
  /* layout: rows use the high bits, columns the low bits; returns grid of minterms */
  const layout = (n) => {
    const rb = n >> 1, cb = n - rb, R = rb === 2 ? GRAY : rb === 1 ? [0, 1] : [0], C = cb === 2 ? GRAY : [0, 1];
    return { rb, cb, R, C, grid: R.map((r) => C.map((c) => (r << cb) | c)) };
  };
  const cubeOf = (set, n) => {
    if (!set.length) return null;
    const c = [];
    for (let i = 0; i < n; i++) { const b = set.map((m) => (m >> i) & 1); c.push(b.every((x) => x === b[0]) ? b[0] : 2); }
    const dash = c.filter((v) => v === 2).length;
    if (1 << dash !== set.length) return null;
    return c;
  };
  const termOf = (c, names) => { let s = ''; for (let i = c.length - 1; i >= 0; i--) if (c[i] !== 2) s += names[i] + (c[i] ? '' : '′'); return s || '1'; };
  const lits = (c) => c.filter((v) => v !== 2).length;
  const GS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  function kmHtml(q, done) {
    const w = q.work, ws = q.ws, n = w.n, L = layout(n), nm = w.names;
    const rowLab = L.rb ? [...Array(L.rb).keys()].map((k) => nm[n - 1 - k]).join('') : '';
    const colLab = [...Array(L.cb).keys()].map((k) => nm[L.cb - 1 - k]).join('');
    const bits = (v, k) => v.toString(2).padStart(k, '0');
    const inG = (m) => ws.groups.map((g, k) => (g.includes(m) ? k : -1)).filter((k) => k >= 0);
    const cell = (m) => {
      const v = ws.vals[m], gs = inG(m), sel = ws.sel.includes(m);
      const want = showV(w.spec[m]), wrongFill = done && w.fill && v !== want;
      const tags = gs.map((k) => `<i class="g${k % 4}">${GS[k % 8]}</i>`).join('');
      const cls = `ew-k${sel ? ' sel' : ''}${gs.length ? ' grp' : ''}${wrongFill ? ' wrong' : ''}`;
      const inner = `<b>${v || '·'}</b>${wrongFill ? `<small>${want}</small>` : ''}<em>${m}</em><span class="ew-tags">${tags}</span>`;
      return done ? `<td><div class="${cls}">${inner}</div></td>` : `<td><button class="${cls}" data-km="${m}" aria-label="cell ${m}">${inner}</button></td>`;
    };
    const table = `<table class="ew-km">
      <tr><th class="ew-corner"><span>${rowLab}</span><span>${colLab}</span></th>${L.C.map((c) => `<th>${bits(c, L.cb)}</th>`).join('')}</tr>
      ${L.grid.map((row, ri) => `<tr><th>${L.rb ? bits(L.R[ri], L.rb) : ''}</th>${row.map(cell).join('')}</tr>`).join('')}
    </table>`;
    const expr = ws.groups.length ? ws.groups.map((g) => termOf(cubeOf(g, n), nm)).join(' + ') : '0';
    const modeBar = w.fill && !done ? `<div class="ew-modes">
        <button class="btn btn-sm ${ws.mode === 'fill' ? 'btn-primary' : 'btn-ghost'}" data-kmode="fill">1 · FILL THE MAP</button>
        <button class="btn btn-sm ${ws.mode === 'group' ? 'btn-primary' : 'btn-ghost'}" data-kmode="group">2 · CIRCLE GROUPS</button></div>` : '';
    const tools = !done && ws.mode === 'group' ? `<div class="ew-tools">
        <button class="btn btn-sm btn-primary" data-kact="add" ${ws.sel.length ? '' : 'disabled'}>ADD GROUP${ws.sel.length ? ` (${ws.sel.length})` : ''}</button>
        <button class="btn btn-sm btn-ghost" data-kact="clearsel" ${ws.sel.length ? '' : 'disabled'}>CLEAR SELECTION</button></div>` : '';
    const note = ws.note && !done ? `<div class="ew-note">${ws.note}</div>` : '';
    const list = `<div class="ew-groups">${ws.groups.map((g, k) => `<span class="ew-chip g${k % 4}"><i>${GS[k % 8]}</i>${termOf(cubeOf(g, n), nm)}${done ? '' : `<button data-kdel="${k}" aria-label="Remove group ${GS[k % 8]}">×</button>`}</span>`).join('')}</div>`;
    return `${modeBar}<div class="ew-kwrap">${table}<div class="ew-kside">
        <div class="hud-label">${ws.mode === 'fill' && !done ? 'TAP A CELL: 0 · 1 · X' : 'YOUR GROUPS'}</div>${list}
        <div class="ew-expr"><span>${esc(w.out)} =</span> <strong>${expr}</strong></div>${tools}${note}</div></div>`;
  }
  function kmGrade(q) {
    const w = q.work, ws = q.ws, n = w.n, M = 1 << n;
    if (w.fill) {
      const bad = [...Array(M).keys()].filter((m) => ws.vals[m] !== showV(w.spec[m]));
      if (bad.length) return { ok: false, msg: `The map has ${bad.length} wrong cell${bad.length > 1 ? 's' : ''} (cell${bad.length > 1 ? 's' : ''} ${bad.join(', ')}; the right value is shown small). Fill it from the table first, then group.` };
    }
    const zeroIn = ws.groups.find((g) => g.some((m) => w.spec[m] === 0));
    if (zeroIn) return { ok: false, msg: `Group ${termOf(cubeOf(zeroIn, n), w.names)} covers a 0. A group may only hold 1s and Xs.` };
    const ones = [...Array(M).keys()].filter((m) => w.spec[m] === 1), miss = ones.filter((m) => !ws.groups.some((g) => g.includes(m)));
    if (miss.length) return { ok: false, msg: `The 1${miss.length > 1 ? 's' : ''} at cell${miss.length > 1 ? 's' : ''} ${miss.join(', ')} ${miss.length > 1 ? 'are' : 'is'} not in any group. Every 1 must be covered. Minimal answer: ${w.out} = ${w.answer}.` };
    const G = ws.groups.length, Lc = ws.groups.reduce((s, g) => s + lits(cubeOf(g, n)), 0);
    if (G > w.min.groups || (G === w.min.groups && Lc > w.min.lits)) {
      return { ok: false, msg: `It covers every 1, but it is not minimal: you have ${G} group${G === 1 ? '' : 's'} and ${Lc} literal${Lc === 1 ? '' : 's'}; the best is ${w.min.groups} and ${w.min.lits}. Make each group as large as you can (Xs may join a group) and drop groups whose 1s are already covered. Minimal: ${w.out} = ${w.answer}.` };
    }
    return { ok: true, msg: `Minimal: ${w.out} = ${ws.groups.map((g) => termOf(cubeOf(g, n), w.names)).join(' + ') || '0'} (${G} group${G === 1 ? '' : 's'}, ${Lc} literal${Lc === 1 ? '' : 's'}).` };
  }
  function kmClick(q, m) {
    const ws = q.ws, w = q.work;
    if (ws.mode === 'fill') {
      const v = ws.vals[m];
      ws.vals[m] = v === '' ? '1' : v === '1' ? '0' : v === '0' ? 'X' : '';
    } else {
      const i = ws.sel.indexOf(m);
      if (i >= 0) ws.sel.splice(i, 1); else ws.sel.push(m);
      ws.note = '';
    }
    touch(q); redraw(q);
  }
  function kmAdd(q) {
    const ws = q.ws, w = q.work, set = ws.sel.slice().sort((a, b) => a - b), c = cubeOf(set, w.n);
    const vals = w.fill ? ws.vals : w.spec.map(showV);
    if (!c || [...Array(1 << w.n).keys()].some((m) => c.every((v, i) => v === 2 || ((m >> i) & 1) === v) && !set.includes(m))) {
      ws.note = `${set.length} cell${set.length > 1 ? 's' : ''} do not make a legal group. A group is a rectangle of 1, 2, 4, 8 or 16 cells (it may wrap round the edges).`;
    } else if (set.some((m) => vals[m] === '0')) {
      ws.note = 'That group holds a 0. Only 1s and Xs may be grouped.';
    } else if (ws.groups.some((g) => g.length === set.length && g.every((m, k) => m === set[k]))) {
      ws.note = 'You already have that group.';
    } else { ws.groups.push(set); ws.sel = []; ws.note = ''; }
    touch(q); redraw(q);
  }

  /* ═════════ circuit board ═════════ */
  const GW = 60, GH = 40, VW = 680;
  const ARITY = { NOT: 1, BUF: 1, AND: 2, OR: 2, NAND: 2, NOR: 2, XOR: 2, XNOR: 2, AND3: 3, OR3: 3, NAND3: 3, NOR3: 3 };
  const base = (t) => t.replace(/3$/, '');
  const LOGIC = {
    NOT: (a) => 1 - a[0], BUF: (a) => a[0],
    AND: (a) => +a.every(Boolean), OR: (a) => +a.some(Boolean), NAND: (a) => +!a.every(Boolean), NOR: (a) => +!a.some(Boolean),
    XOR: (a) => a.reduce((s, v) => s ^ v, 0), XNOR: (a) => 1 - a.reduce((s, v) => s ^ v, 0)
  };
  const inY = (t, k) => { const n = ARITY[t]; return n === 1 ? GH / 2 : n === 2 ? (k ? 30 : 10) : 6 + k * 14; };
  const shape = (t) => {
    const b = base(t), bub = /^N|XNOR/.test(b) && b !== 'NOT' ? '<circle cx="51" cy="20" r="4.5"/>' : '';
    const and = 'M6,0 H28 A20,20 0 0 1 28,40 H6 Z', or = 'M4,0 Q22,20 4,40 Q34,40 48,20 Q34,0 4,0 Z';
    if (b === 'NOT' || b === 'BUF') return `<path d="M8,2 L44,20 L8,38 Z"/>${b === 'NOT' ? '<circle cx="49" cy="20" r="4.5"/>' : ''}`;
    if (b === 'AND' || b === 'NAND') return `<path d="${and}"/>${bub}`;
    if (b === 'XOR' || b === 'XNOR') return `<path d="${or}"/><path class="ew-x" d="M-2,0 Q16,20 -2,40"/>${bub}`;
    return `<path d="${or}"/>${bub}`;
  };
  const ioLayout = (q) => {
    const w = q.work, n = w.ins.length, H = Math.max(300, 70 + n * 60);
    return { H, ins: w.ins.map((_, k) => ({ x: 46, y: Math.round(((k + 1) * H) / (n + 1)) })), out: { x: VW - 46, y: Math.round(H / 2) } };
  };
  const srcPos = (q, s, io) => { if (s.startsWith('in:')) { const p = io.ins[+s.slice(3)]; return { x: p.x + 8, y: p.y }; } const g = q.ws.gates.find((x) => 'g:' + x.id === s); return g ? { x: g.x + GW, y: g.y + GH / 2 } : null; };
  const dstPos = (q, d, io) => { if (d === 'out') return { x: io.out.x - 8, y: io.out.y }; const [, id, k] = d.split(':'); const g = q.ws.gates.find((x) => String(x.id) === id); return g ? { x: g.x - 4, y: g.y + inY(g.t, +k) } : null; };
  /* Wires run at right angles, like a schematic: out of the source, along a vertical trunk, then into the pin.
     Each signal has its own trunk column (wires from one source share it, so a fan-out reads as one net).
     Where a horizontal run crosses another signal's vertical run, it hops over it with a small bridge. */
  const HOP = 5;
  function routes(q, io) {
    const ws = q.ws, trunk = {};
    const trunkX = (from, a) => {
      if (trunk[from] != null) return trunk[from];
      const lane = from.startsWith('in:') ? +from.slice(3) : (+from.slice(2)) % 4;
      return (trunk[from] = a.x + 14 + lane * 9);
    };
    return ws.wires.map((wr) => {
      const a = srcPos(q, wr.from, io), b = dstPos(q, wr.to, io);
      if (!a || !b) return null;
      const mx = trunkX(wr.from, a);
      let pts;
      if (b.x - 8 >= mx) pts = a.y === b.y ? [a, b] : [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b];
      else { // the pin is behind the source: go round underneath
        const ix = b.x - 14, ym = Math.min(io.H - 8, Math.max(a.y, b.y) + 34);
        pts = [a, { x: mx, y: a.y }, { x: mx, y: ym }, { x: ix, y: ym }, { x: ix, y: b.y }, b];
      }
      return { wr, pts };
    });
  }
  function wirePaths(q, io) {
    const rs = routes(q, io), verts = [];
    rs.forEach((r, k) => { if (r) for (let i = 1; i < r.pts.length; i++) { const p = r.pts[i - 1], c = r.pts[i]; if (p.x === c.x && p.y !== c.y) verts.push({ k, from: r.wr.from, x: p.x, y1: Math.min(p.y, c.y), y2: Math.max(p.y, c.y) }); } });
    return rs.map((r, k) => {
      if (!r) return '';
      let d = `M${r.pts[0].x},${r.pts[0].y}`;
      for (let i = 1; i < r.pts.length; i++) {
        const p = r.pts[i - 1], c = r.pts[i];
        if (p.y === c.y && p.x !== c.x) {
          const dir = c.x > p.x ? 1 : -1, lo = Math.min(p.x, c.x), hi = Math.max(p.x, c.x);
          const xs = verts.filter((v) => v.from !== r.wr.from && v.x > lo + HOP + 2 && v.x < hi - HOP - 2 && v.y1 < p.y - 1 && v.y2 > p.y + 1).map((v) => v.x);
          [...new Set(xs)].sort((u, w) => (u - w) * dir).forEach((x) => { d += ` L${x - HOP * dir},${p.y} A${HOP},${HOP} 0 0 ${dir > 0 ? 1 : 0} ${x + HOP * dir},${p.y}`; });
        }
        d += ` L${c.x},${c.y}`;
      }
      return `<g class="ew-wire" data-cw="${k}"><path class="hit" d="${d}"/><path d="${d}"/></g>`;
    }).join('') + junctions(rs);
  }
  /* a dot where one signal branches to more than one pin (a real connection, unlike a hop) */
  function junctions(rs) {
    const by = {}, dots = new Set();
    rs.forEach((r) => { if (r && r.pts.length > 2) (by[r.wr.from] = by[r.wr.from] || []).push(r); });
    Object.values(by).forEach((list) => {
      if (list.length < 2) return;
      const x = list[0].pts[1].x, ys = list.map((r) => r.pts[2].y).concat([list[0].pts[0].y]);
      const lo = Math.min(...ys), hi = Math.max(...ys);
      ys.forEach((y) => { if (y > lo && y < hi) dots.add(`${x},${y}`); }); // a T on the trunk; its two ends are plain corners
    });
    return [...dots].map((p) => { const [x, y] = p.split(','); return `<circle class="ew-dot" cx="${x}" cy="${y}" r="4"/>`; }).join('');
  }
  function ciHtml(q, done) {
    const w = q.work, ws = q.ws, io = ioLayout(q);
    const wires = wirePaths(q, io);
    const pend = ws.pend;
    const ins = w.ins.map((nm, k) => { const p = io.ins[k]; return `<g class="ew-io"><text x="${p.x - 14}" y="${p.y + 5}" text-anchor="end">${esc(nm)}</text><line x1="${p.x - 8}" y1="${p.y}" x2="${p.x + 8}" y2="${p.y}"/><g class="ew-pin src${pend === 'in:' + k ? ' on' : ''}" data-src="in:${k}"><circle class="hit" cx="${p.x + 8}" cy="${p.y}" r="14"/><circle cx="${p.x + 8}" cy="${p.y}" r="5"/></g></g>`; }).join('');
    const outUsed = ws.wires.some((x) => x.to === 'out');
    const out = `<g class="ew-io"><line x1="${io.out.x - 8}" y1="${io.out.y}" x2="${io.out.x + 4}" y2="${io.out.y}"/><text x="${io.out.x + 10}" y="${io.out.y + 5}">${esc(w.out)}</text><g class="ew-pin dst${outUsed ? ' used' : ''}" data-dst="out"><circle class="hit" cx="${io.out.x - 8}" cy="${io.out.y}" r="14"/><circle cx="${io.out.x - 8}" cy="${io.out.y}" r="5"/></g></g>`;
    const gates = ws.gates.map((g) => {
      const n = ARITY[g.t], pins = [...Array(n).keys()].map((k) => { const id = `g:${g.id}:${k}`, used = ws.wires.some((x) => x.to === id); return `<line x1="-4" y1="${inY(g.t, k)}" x2="8" y2="${inY(g.t, k)}"/><g class="ew-pin dst${used ? ' used' : ''}" data-dst="${id}"><circle class="hit" cx="-4" cy="${inY(g.t, k)}" r="12"/><circle cx="-4" cy="${inY(g.t, k)}" r="4.5"/></g>`; }).join('');
      const tail = /^N|XNOR/.test(base(g.t)) ? 56 : 48;
      return `<g class="ew-gate${ws.selG === g.id ? ' sel' : ''}" transform="translate(${g.x},${g.y})">
        <g class="body" data-gate="${g.id}"><rect class="hit" x="0" y="-4" width="${GW - 6}" height="${GH + 8}"/>${shape(g.t)}<text x="24" y="${GH + 16}" text-anchor="middle">${base(g.t)}</text></g>
        ${pins}<line x1="${tail}" y1="20" x2="${GW}" y2="20"/>
        <g class="ew-pin src${pend === 'g:' + g.id ? ' on' : ''}" data-src="g:${g.id}"><circle class="hit" cx="${GW}" cy="20" r="13"/><circle cx="${GW}" cy="20" r="5"/></g></g>`;
    }).join('');
    const svg = `<svg class="ew-board" viewBox="0 0 ${VW} ${io.H}" data-board="${ws.id}" role="img" aria-label="Circuit board">
      <defs><pattern id="ewdots-${ws.id}" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1"/></pattern></defs>
      <rect class="ew-bg" width="${VW}" height="${io.H}" fill="url(#ewdots-${ws.id})"/>${wires}${ins}${out}${gates}</svg>`;
    const palette = done ? '' : `<div class="ew-tools ew-palette">${w.gates.map((t) => `<button class="btn btn-sm btn-ghost" data-cadd="${t}">+ ${t.replace(/3$/, ' (3-IN)')}</button>`).join('')}
      <span class="ew-sep"></span>
      <button class="btn btn-sm btn-ghost" data-cact="del" ${ws.selG != null ? '' : 'disabled'}>DELETE GATE</button>
      <button class="btn btn-sm btn-ghost" data-cact="clear" ${ws.gates.length || ws.wires.length ? '' : 'disabled'}>CLEAR</button></div>
      <div class="ew-note ew-status${ws.pend ? ' on' : ''}">${ws.pend ? 'Now tap an input dot (on a gate or the output) to connect the wire. Tap the same dot again to cancel.' : 'Tap an orange output dot to start a wire.'}</div>`;
    return `${palette}<div class="ew-scroll">${svg}</div>`;
  }
  /* evaluate the board for one input combination; returns 0/1, or a string describing the problem */
  function simulate(q) {
    const w = q.work, ws = q.ws, n = w.ins.length, drive = {};
    ws.wires.forEach((x) => { drive[x.to] = x.from; });
    if (!drive.out) return { err: `Nothing is connected to ${w.out}. Wire a gate's output (or an input) to the ${w.out} dot.` };
    const needed = new Set(), stack = [drive.out];
    while (stack.length) {
      const s = stack.pop(); if (!s.startsWith('g:') || needed.has(s)) continue; needed.add(s);
      const g = ws.gates.find((x) => 'g:' + x.id === s);
      for (let k = 0; k < ARITY[g.t]; k++) { const d = drive[`g:${g.id}:${k}`]; if (!d) return { err: `A ${base(g.t)} gate on the path to ${w.out} has an input with no wire.` }; stack.push(d); }
    }
    const val = (s, ins, seen) => {
      if (s.startsWith('in:')) return ins[+s.slice(3)];
      if (seen.has(s)) throw new Error('loop');
      const g = ws.gates.find((x) => 'g:' + x.id === s), next = new Set(seen).add(s);
      return LOGIC[base(g.t)]([...Array(ARITY[g.t]).keys()].map((k) => val(drive[`g:${g.id}:${k}`], ins, next)));
    };
    try {
      const table = [...Array(1 << n).keys()].map((m) => val(drive.out, w.ins.map((_, k) => (m >> (n - 1 - k)) & 1), new Set()));
      return { table, used: needed.size };
    } catch (e) { return { err: 'The circuit has a loop (a gate feeds back into itself). Combinational logic must not loop.' }; }
  }
  function ciGrade(q) {
    const w = q.work, r = simulate(q);
    if (r.err) return { ok: false, msg: r.err };
    const n = w.ins.length, bad = [...Array(1 << n).keys()].filter((m) => w.want[m] !== 'x' && r.table[m] !== w.want[m]);
    if (bad.length) {
      const m = bad[0], ins = w.ins.map((nm, k) => `${nm} = ${(m >> (n - 1 - k)) & 1}`).join(', ');
      return { ok: false, msg: `For ${ins} your circuit gives ${w.out} = ${r.table[m]}, but it should be ${w.want[m]}${bad.length > 1 ? ` (and ${bad.length - 1} more input combination${bad.length > 2 ? 's are' : ' is'} wrong)` : ''}.` };
    }
    if (w.only) { const off = q.ws.gates.find((g) => !w.only.includes(base(g.t))); if (off) return { ok: false, msg: `It works, but this question allows only ${w.only.join(' / ')} gates; you used ${base(off.t)}.` }; }
    return { ok: true, msg: `Your circuit gives the right ${w.out} for all ${1 << n} input combinations, using ${r.used} gate${r.used === 1 ? '' : 's'}${w.best ? ` (a minimal build needs ${w.best})` : ''}.` };
  }
  function ciAdd(q, t) {
    const ws = q.ws, io = ioLayout(q), cols = [170, 290, 410, 530];
    let spot = null;
    for (let c = 0; c < cols.length && !spot; c++) for (let y = 30; y + GH + 20 < io.H && !spot; y += 70) if (!ws.gates.some((g) => Math.abs(g.x - cols[c]) < 80 && Math.abs(g.y - y) < 60)) spot = { x: cols[c], y };
    spot = spot || { x: 300, y: 40 };
    ws.gates.push({ id: ++ws.gid, t, x: spot.x, y: spot.y }); ws.selG = ws.gid;
    touch(q); redraw(q);
  }
  function ciPin(q, kind, ref) {
    const ws = q.ws;
    if (kind === 'src') { ws.pend = ws.pend === ref ? null : ref; return redraw(q); }
    if (!ws.pend) { const before = ws.wires.length; ws.wires = ws.wires.filter((x) => x.to !== ref); if (ws.wires.length !== before) touch(q); return redraw(q); }
    if (ref.startsWith('g:') && ws.pend === 'g:' + ref.split(':')[1]) { ws.note = ''; ws.pend = null; return redraw(q); } // own output to own input
    ws.wires = ws.wires.filter((x) => x.to !== ref); ws.wires.push({ from: ws.pend, to: ref }); ws.pend = null;
    touch(q); redraw(q);
  }

  /* ═════════ scratch pad: an ungraded truth table, K-map and gate board under a drill question ═════════
     q.pad keeps your work for that question; the K-map can copy any column of your table. */
  const PADS = {};
  const OUTN = ['F', 'G', 'H', 'J', 'K', 'L', 'M', 'N'];
  const padVars = (q) => (q.padPreset && q.padPreset.vars) || ['A', 'B', 'C'];
  function padInit(q) {
    const vars = padVars(q);
    q.pad = { id: 'p' + ++seq, open: false, tab: 'tt', vars, n: vars.length };
    padBuild(q, ['F']);
  }
  function padBuild(q, outs) {
    const P = q.pad, n = P.n, names = P.vars.length === n ? P.vars : ['A', 'B', 'C', 'D'].slice(0, n);
    const rows = [...Array(1 << n).keys()].map((m) => [...Array(n).keys()].map((k) => (m >> (n - 1 - k)) & 1));
    const tw = { type: 'tt', free: true, cols: names, outs: outs.slice(), rows, want: rows.map(() => outs.map(() => 0)), allowX: true };
    const kn = names.slice().reverse(); // K-map names[i] = variable of bit i
    const kw = { type: 'kmap', free: true, n, names: kn, spec: Array(1 << n).fill(0), fill: true, out: outs[0] };
    const cw = { type: 'circ', free: true, ins: names, out: 'F', want: Array(1 << n).fill(0), gates: ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR'].concat(n >= 3 ? ['AND3', 'OR3', 'NAND3'] : []) };
    P.names = names;
    P.tt = { work: tw, ws: W.init(tw) }; P.km = { work: kw, ws: W.init(kw) }; P.ci = { work: cw, ws: W.init(cw) };
    [P.tt, P.km, P.ci].forEach((x) => { x.pad = q; });
  }
  W.padHtml = (q) => {
    if (!q.pad) padInit(q);
    const P = q.pad; PADS[P.id] = q;
    const tabs = [['tt', 'TRUTH TABLE'], ['km', 'K-MAP'], ['ci', 'CIRCUIT']].map(([k, l]) => `<button class="btn btn-sm ${P.tab === k ? 'btn-primary' : 'btn-ghost'}" data-padtab="${k}">${l}</button>`).join('');
    const nBtns = [2, 3, 4].map((k) => `<button class="btn btn-sm ${P.n === k ? 'btn-primary' : 'btn-ghost'}" data-padn="${k}">${k}</button>`).join('');
    let extra = '';
    if (P.tab === 'tt') extra = `<button class="btn btn-sm btn-ghost" data-padcol="+" ${P.tt.work.outs.length >= 8 ? 'disabled' : ''}>+ COLUMN</button><button class="btn btn-sm btn-ghost" data-padcol="-" ${P.tt.work.outs.length <= 1 ? 'disabled' : ''}>− COLUMN</button>`;
    if (P.tab === 'km') extra = `<span class="ew-hint">COPY FROM TABLE</span>${P.tt.work.outs.map((o, j) => `<button class="btn btn-sm btn-ghost" data-padcopy="${j}">${esc(o)}</button>`).join('')}`;
    const body = W.html(P[P.tab], false);
    return `<details class="el-pad" data-pad="${P.id}"${P.open ? ' open' : ''}>
      <summary data-padsum="1"><span class="hud-label">Scratch pad · Work it out here</span><em>Truth table · K-map · Circuit · Not marked</em></summary>
      <div class="el-padbar"><div class="ew-tools">${tabs}</div><div class="ew-tools"><span class="ew-hint">VARIABLES</span>${nBtns}${extra}</div></div>
      ${body}</details>`;
  };
  const padRedraw = (q) => { const el = document.querySelector(`.el-pad[data-pad="${q.pad.id}"]`); if (el) el.outerHTML = W.padHtml(q); };
  /* the board's live output: what your circuit gives for every input combination */
  function liveOut(pq) {
    const r = simulate(pq), w = pq.work, n = w.ins.length;
    const head = `<tr>${w.ins.map((x) => `<th>${esc(x)}</th>`).join('')}<th class="ew-out first">${esc(w.out)}</th></tr>`;
    const rows = [...Array(1 << n).keys()].map((m) => `<tr>${w.ins.map((_, k) => `<td>${(m >> (n - 1 - k)) & 1}</td>`).join('')}<td class="ew-out first"><b>${r.err ? '?' : r.table[m]}</b></td></tr>`).join('');
    return `<div class="ew-live"><div class="hud-label">YOUR CIRCUIT'S OUTPUT</div>${r.err ? `<div class="ew-note">${r.err}</div>` : ''}<div class="ew-scroll"><table class="ew-tt">${head}${rows}</table></div></div>`;
  }
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-padtab],[data-padn],[data-padcol],[data-padcopy],[data-padsum]');
    if (!t) return;
    const box = t.closest('.el-pad'), q = box && PADS[box.dataset.pad]; if (!q) return;
    const P = q.pad, d = t.dataset;
    if (d.padsum) { P.open = !box.open; return; } // the browser toggles <details> itself
    if (d.padtab) { P.tab = d.padtab; return padRedraw(q); }
    if (d.padn) {
      const k = +d.padn; if (k === P.n) return;
      const busy = P.tt.ws.touched || P.km.ws.touched || P.ci.ws.touched;
      if (busy && !confirm('Changing the number of variables clears this scratch pad. Go ahead?')) return;
      P.n = k; padBuild(q, ['F']); return padRedraw(q);
    }
    if (d.padcol) {
      const outs = P.tt.work.outs, cells = P.tt.ws.cells;
      if (d.padcol === '+' && outs.length < 8) { outs.push(OUTN.find((x) => !outs.includes(x)) || 'X'); cells.forEach((r) => r.push('')); P.tt.work.want.forEach((r) => r.push(0)); }
      if (d.padcol === '-' && outs.length > 1) { outs.pop(); cells.forEach((r) => r.pop()); P.tt.work.want.forEach((r) => r.pop()); }
      return padRedraw(q);
    }
    if (d.padcopy != null) {
      const j = +d.padcopy, n = P.n, km = P.km;
      // table row m has the inputs as a binary number MSB first, which is minterm m: copy straight across
      km.ws.vals = [...Array(1 << n).keys()].map((m) => P.tt.ws.cells[m][j] || '');
      km.ws.groups = []; km.ws.sel = []; km.ws.mode = 'group'; km.ws.note = ''; km.work.out = P.tt.work.outs[j];
      km.ws.touched = true; return padRedraw(q);
    }
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target.closest && ev.target.closest('[data-ttname]'); if (!t) return;
    const box = t.closest('.ew'), pq = box && REG[box.dataset.wid]; if (!pq) return;
    pq.work.outs[+t.dataset.ttname] = t.value.trim() || '?';
  });

  /* ═════════ events ═════════ */
  const qOf = (el) => { const box = el.closest('.ew'); return box && !box.classList.contains('done') ? REG[box.dataset.wid] : null; };
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-tt],[data-km],[data-kmode],[data-kact],[data-kdel],[data-cadd],[data-cact],[data-src],[data-dst],[data-cw]');
    if (!t) return;
    const q = qOf(t); if (!q) return;
    const d = t.dataset, ws = q.ws;
    if (d.tt) { const [i, j] = d.tt.split(',').map(Number); ws.cells[i][j] = cyc(ws.cells[i][j], q.work.allowX); touch(q); redraw(q); return focusTT(q, i, j); }
    if (d.km != null) return kmClick(q, +d.km);
    if (d.kmode) { ws.mode = d.kmode; ws.sel = []; ws.note = ''; return redraw(q); }
    if (d.kact === 'add') return kmAdd(q);
    if (d.kact === 'clearsel') { ws.sel = []; ws.note = ''; return redraw(q); }
    if (d.kdel != null) { ws.groups.splice(+d.kdel, 1); touch(q); return redraw(q); }
    if (d.cadd) return ciAdd(q, d.cadd);
    if (d.cact === 'del' && ws.selG != null) { const id = ws.selG; ws.gates = ws.gates.filter((g) => g.id !== id); ws.wires = ws.wires.filter((x) => x.from !== 'g:' + id && !x.to.startsWith(`g:${id}:`)); if (ws.pend === 'g:' + id) ws.pend = null; ws.selG = null; touch(q); return redraw(q); }
    if (d.cact === 'clear') { if (!confirm('Clear the whole board?')) return; ws.gates = []; ws.wires = []; ws.pend = null; ws.selG = null; touch(q); return redraw(q); }
    if (d.src) return ciPin(q, 'src', d.src);
    if (d.dst) return ciPin(q, 'dst', d.dst);
    if (d.cw != null) { ws.wires.splice(+d.cw, 1); touch(q); return redraw(q); }
  });
  const focusTT = (q, i, j) => { const b = document.querySelector(`.ew[data-wid="${q.ws.id}"] [data-tt="${i},${j}"]`); if (b) b.focus(); };
  document.addEventListener('keydown', (ev) => {
    const b = ev.target.closest && ev.target.closest('[data-tt]');
    if (!b || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const q = qOf(b); if (!q) return;
    const [i, j] = b.dataset.tt.split(',').map(Number), k = ev.key.toLowerCase(), rows = q.work.rows.length, cols = q.work.outs.length;
    let v = null;
    if (k === '0' || k === '1') v = k; else if (k === 'x' && q.work.allowX) v = 'X'; else if (k === 'backspace' || k === 'delete') v = '';
    const move = { arrowdown: [1, 0], arrowup: [-1, 0], arrowright: [0, 1], arrowleft: [0, -1] }[k];
    if (v != null) { q.ws.cells[i][j] = v; touch(q); redraw(q); focusTT(q, v === '' ? i : Math.min(rows - 1, i + 1), j); ev.preventDefault(); ev.stopPropagation(); }
    else if (move) { focusTT(q, Math.max(0, Math.min(rows - 1, i + move[0])), Math.max(0, Math.min(cols - 1, j + move[1]))); ev.preventDefault(); ev.stopPropagation(); }
  }, true);

  /* circuit: drag gates (pointer events work for mouse, pen and touch) */
  let drag = null;
  const svgPt = (svg, ev) => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  document.addEventListener('pointerdown', (ev) => {
    const body = ev.target.closest('.ew-gate .body'); if (!body) return;
    const q = qOf(body); if (!q) return;
    const svg = body.closest('svg'), g = q.ws.gates.find((x) => String(x.id) === body.dataset.gate), p = svgPt(svg, ev);
    drag = { q, g, dx: p.x - g.x, dy: p.y - g.y, sx: ev.clientX, sy: ev.clientY, moved: false };
    ev.preventDefault();
  });
  document.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) < 4) return;
    const svg = document.querySelector(`svg[data-board="${drag.q.ws.id}"]`); if (!svg) { drag = null; return; }
    const p = svgPt(svg, ev), io = ioLayout(drag.q);
    drag.moved = true;
    drag.g.x = Math.round(Math.max(70, Math.min(VW - 70 - GW, p.x - drag.dx)) / 5) * 5;
    drag.g.y = Math.round(Math.max(6, Math.min(io.H - GH - 22, p.y - drag.dy)) / 5) * 5;
    redraw(drag.q);
  });
  document.addEventListener('pointerup', () => {
    if (!drag) return;
    const { q, g, moved } = drag; drag = null;
    q.ws.selG = moved ? g.id : q.ws.selG === g.id ? null : g.id;
    if (moved) touch(q);
    redraw(q);
  });
})();
