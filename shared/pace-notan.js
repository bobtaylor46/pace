/* PACE // NOTAN: composes the hub's slab. The rectangle is cut into one cell per lab, grouped by category, by halving
 * it again and again along its longer side (Dow's exercise of dividing a space with a few straight lines). The lab that
 * is up next gets a larger share and its lab's two-tone picture (img/cut-<lab>-ink.png), so one shape always leads. Loaded by shared/pace-theme.js for the NOTAN themes;
 * shared/hub.js calls paceNotan(stage, groups) after each render. */
(function () {
  'use strict';
  var GAP_LEAD = 2.6, last = null, shown = false;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var weight = function (n) { return n.items ? n.items.reduce(function (a, x) { return a + weight(x); }, 0) : n.next ? GAP_LEAD : 1; };

  function cut(list, x, y, w, h, out) {
    if (!list.length) return;
    if (list.length === 1) {
      if (list[0].items) cut(list[0].items, x, y, w, h, out);
      else out.push({ lab: list[0], x: x, y: y, w: w, h: h });
      return;
    }
    var total = list.reduce(function (a, n) { return a + weight(n); }, 0), run = 0, at = 1, best = Infinity;
    for (var i = 1; i < list.length; i++) {
      run += weight(list[i - 1]);
      var off = Math.abs(run - total / 2);
      if (off < best) { best = off; at = i; }
    }
    var a = list.slice(0, at), b = list.slice(at);
    var k = a.reduce(function (s, n) { return s + weight(n); }, 0) / total;
    // cut whichever way leaves the better shaped pieces; names are wide, so a piece a bit wider than tall is best
    var bad = function (pw, ph) { return Math.abs(Math.log(pw / ph / 1.5)); };
    var side = Math.max(bad(w * k, h), bad(w * (1 - k), h)), stack = Math.max(bad(w, h * k), bad(w, h * (1 - k)));
    if (side <= stack) { cut(a, x, y, w * k, h, out); cut(b, x + w * k, y, w * (1 - k), h, out); }
    else { cut(a, x, y, w, h * k, out); cut(b, x, y + h * k, w, h * (1 - k), out); }
  }

  function draw() {
    if (!last || !last.stage.isConnected) return;
    var st = last.stage, W = st.clientWidth, H = st.clientHeight, cells = [];
    if (!W || !H) return;
    cut(last.groups, 0, 0, W, H, cells);
    var pc = function (v, of) { return (v / of * 100).toFixed(3) + '%'; };
    var plate = st.querySelector('.nt-plate') || st.appendChild(document.createElement('div'));
    plate.className = 'nt-plate' + (shown ? '' : ' arrive');
    plate.innerHTML = cells.map(function (c, i) {
      var l = c.lab;
      return '<a class="nt-cell' + (l.next ? ' next' : l.on ? ' on' : '') + '" href="' + esc(l.href) + '" style="--i:' + i + ';--x:' + pc(c.x, W) + ';--y:' + pc(c.y, H) + ';--w:' + pc(c.w, W) + ';--h:' + pc(c.h, H) + '">' +
        (l.next && l.id ? '<i class="nt-pic" data-lab="' + esc(l.id) + '" style="background-image:url(\'shared/img/cut-' + esc(l.id) + '-ink.png\')"></i>' : '') +
        '<span class="nt-in"><b>' + esc(l.name).replace(/(Pace|Lab)$/, '<wbr>$1') + '</b><span>' + esc(l.next ? 'Up next' : l.when) + (l.score != null ? '<em>' + l.score + '</em>' : '') + '</span></span></a>';
    }).join('');
  }

  window.paceNotan = function (stage, groups) {
    if (!stage) return;
    last = { stage: stage, groups: groups };
    draw();
    shown = true;
    var key = document.createElement('p');
    key.className = 'nt-key';
    key.innerHTML = '<span><i class="next"></i>Up next</span><span><i class="on"></i>Trained in the last 7 days</span><span><i></i>Waiting</span>';
    stage.insertAdjacentElement('afterend', key);
  };
  var t = null;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 120); });
})();
