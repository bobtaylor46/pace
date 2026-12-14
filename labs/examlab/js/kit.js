/* EXAMLAB // KIT: helpers shared by every subject pack.
 * Random picks (EK.rand can be swapped for a seeded one in tests), difficulty scaling, and HTML/SVG
 * builders for code, arrays, tables, grids, graphs and trees. Packs only describe questions; the kit draws them. */
(function () {
  'use strict';
  const EK = {};
  EK.rand = Math.random;
  const R = () => EK.rand();
  EK.int = (a, b) => a + Math.floor(R() * (b - a + 1));
  EK.pick = (arr) => arr[Math.floor(R() * arr.length)];
  EK.chance = (p) => R() < p;
  EK.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  EK.sample = (arr, k) => EK.shuffle(arr).slice(0, k);
  EK.range = (a, b) => { const out = []; for (let i = a; i <= b; i++) out.push(i); return out; };
  EK.distinct = (k, lo, hi) => EK.sample(EK.range(lo, hi), k);
  /* d is the question's difficulty, 0–100. lerp maps it onto a size; tier onto one of n steps. */
  EK.lerp = (d, a, b) => Math.round(a + (b - a) * Math.max(0, Math.min(100, d)) / 100);
  EK.tier = (d, n) => Math.max(0, Math.min(n - 1, Math.floor((d / 100) * n)));
  EK.LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split('');

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  EK.esc = esc;
  EK.code = (src) => `<pre class="ek-code">${esc(src)}</pre>`;
  EK.c = (s) => `<code>${esc(s)}</code>`;
  /* Array cells. opt: hl [indexes], st {i: state class (cur, ok, cmp, dim, new)}, ptr {i: label under the cell},
     idx (show indexes), base, sep (draw a bar before this index), label (text before the row). null → an empty cell. */
  EK.arr = (a, opt) => {
    const o = opt || {}, st = o.st || {}, ptr = o.ptr || {};
    const cells = a.map((v, i) => `${o.sep === i ? '<em class="ek-sep"></em>' : ''}<span class="${[(o.hl || []).includes(i) ? 'hl' : '', st[i] || '', v == null ? 'blank' : ''].join(' ').trim()}"><b>${v == null ? '&nbsp;' : esc(v)}</b>${o.idx ? `<i>${(o.base || 0) + i}</i>` : ''}${o.ptr ? `<u>${ptr[i] ? esc(ptr[i]) : '&nbsp;'}</u>` : ''}</span>`).join('');
    return `<div class="ek-arr">${o.label ? `<label>${esc(o.label)}</label>` : ''}${cells}${o.sep === a.length ? '<em class="ek-sep"></em>' : ''}</div>`;
  };
  EK.table = (head, rows) => `<table class="ek-table"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c == null ? '' : c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  /* cells: 2D array of values; cls(r, c, v) → extra class */
  EK.grid = (cells, cls) => `<table class="ek-grid">${cells.map((row, r) => `<tr>${row.map((v, c) => `<td class="${cls ? cls(r, c, v) : ''}">${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`;

  /* Graph: nodes [{id, x, y}] in a 0–1 box, edges [{a, b, w?}]. directed adds arrowheads.
     Animation states: ns {id: class} for nodes (cur, done, seen, dim), es {'A-B': class} for edges (take, cur, skip),
     nl {id: text} a small tag beside a node (a distance, an in-degree). */
  EK.graphSvg = (nodes, edges, opt) => {
    const o = opt || {}, W = o.w || 380, H = o.h || 250, pad = 26, r = 15, ns = o.ns || {}, es = o.es || {}, nl = o.nl || {};
    const ekey = (e) => es[e.a + '-' + e.b] || (o.directed ? '' : es[e.b + '-' + e.a]) || '';
    const pos = {};
    nodes.forEach((n) => { pos[n.id] = [pad + n.x * (W - 2 * pad), pad + n.y * (H - 2 * pad)]; });
    const lines = edges.map((e) => {
      const [x1, y1] = pos[e.a], [x2, y2] = pos[e.b];
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
      const sx = x1 + (dx / L) * r, sy = y1 + (dy / L) * r, ex = x2 - (dx / L) * (r + (o.directed ? 3 : 0)), ey = y2 - (dy / L) * (r + (o.directed ? 3 : 0));
      let s = `<line class="ek-edge ${ekey(e)}" x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"${o.directed ? ' marker-end="url(#ek-arrow)"' : ''}/>`;
      if (e.w != null) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        s += `<rect class="ek-wbox" x="${(mx - 10).toFixed(1)}" y="${(my - 9).toFixed(1)}" width="20" height="18" rx="2"/><text class="ek-w" x="${mx.toFixed(1)}" y="${(my + 4.5).toFixed(1)}">${esc(e.w)}</text>`;
      }
      return s;
    }).join('');
    const circles = nodes.map((n) => `<g class="ek-g ${ns[n.id] || ''}"><circle class="ek-node" cx="${pos[n.id][0].toFixed(1)}" cy="${pos[n.id][1].toFixed(1)}" r="${r}"/><text class="ek-nlabel" x="${pos[n.id][0].toFixed(1)}" y="${(pos[n.id][1] + 4.5).toFixed(1)}">${esc(n.id)}</text>${nl[n.id] != null ? (pos[n.id][0] + r + 22 > W ? `<text class="ek-ntag" text-anchor="end" x="${(pos[n.id][0] - r - 3).toFixed(1)}" y="${(pos[n.id][1] - r + 4).toFixed(1)}">${esc(nl[n.id])}</text>` : `<text class="ek-ntag" x="${(pos[n.id][0] + r + 3).toFixed(1)}" y="${(pos[n.id][1] - r + 4).toFixed(1)}">${esc(nl[n.id])}</text>`) : ''}</g>`).join('');
    const defs = o.directed ? '<defs><marker id="ek-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="ek-arrowhead"/></marker></defs>' : '';
    return `<svg class="ek-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="graph">${defs}${lines}${circles}</svg>`;
  };
  /* Nodes spread over an ellipse, first node on the left. */
  EK.ring = (ids) => ids.map((id, i) => {
    const a = Math.PI + (2 * Math.PI * i) / ids.length;
    return { id, x: 0.5 + 0.5 * Math.cos(a), y: 0.5 + 0.5 * Math.sin(a) };
  });

  /* Binary tree: node {v, l, r, k?}. Laid out by inorder position (x) and depth (y).
     opt.ns {key: class} colours nodes for animations; the key is n.k when set (heaps use the array index), else n.v. */
  EK.treeSvg = (root, opt) => {
    const ns = (opt && opt.ns) || {};
    const nodes = [], edges = [];
    let i = 0, depth = 0;
    (function walk(n, d, parent) {
      if (!n) return;
      walk(n.l, d + 1, n);
      n._x = i++; n._d = d; depth = Math.max(depth, d);
      nodes.push(n);
      walk(n.r, d + 1, n);
    })(root, 0, null);
    (function link(n) { if (!n) return; [n.l, n.r].forEach((c) => { if (c) { edges.push([n, c]); link(c); } }); })(root);
    const W = Math.max(200, (i + 1) * 42), H = (depth + 1) * 56 + 20, X = (n) => (n._x + 1) * (W / (i + 1)), Y = (n) => 26 + n._d * 56;
    return `<svg class="ek-svg ek-tree" viewBox="0 0 ${W} ${H}" role="img" aria-label="tree">${edges.map(([a, b]) => `<line class="ek-edge" x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}"/>`).join('')}${nodes.map((n) => `<g class="ek-g ${ns[n.k != null ? n.k : n.v] || ''}"><circle class="ek-node" cx="${X(n)}" cy="${Y(n)}" r="15"/><text class="ek-nlabel" x="${X(n)}" y="${Y(n) + 4.5}">${esc(n.v)}</text></g>`).join('')}</svg>`;
  };
  /* A heap array drawn as its tree: node k = array index, children 2k + 1 and 2k + 2. opt.ns keyed by index. */
  EK.heapSvg = (a, opt) => {
    const mk = (i) => (i < a.length ? { v: a[i], k: i, l: mk(2 * i + 1), r: mk(2 * i + 2) } : null);
    return a.length ? EK.treeSvg(mk(0), opt) : '<p class="ek-line">(empty)</p>';
  };

  window.EK = EK;
  window.EXAM_PACKS = window.EXAM_PACKS || [];
})();
