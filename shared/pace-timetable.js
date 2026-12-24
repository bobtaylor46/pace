/* PACE // TIMETABLE: draws the hub's stage as a chart. A row per lab, a column per day (the last 14, today at the right).
 * A dot is a day you trained, neighbouring days join into a bar, and the thin line after the last dot is how long the lab has
 * waited. The lab that is up next gets the tall row. Loaded by shared/pace-theme.js for the TIMETABLE themes;
 * shared/hub.js calls paceTimetable(stage, groups) after each render. */
(function () {
  'use strict';
  var DAYS = 14;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var key = function (t) { return new Date(t).toDateString(); };

  window.paceTimetable = function (stage, groups) {
    if (!stage) return;
    var days = [];
    for (var i = DAYS - 1; i >= 0; i--) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); days.push(d); }
    var line = function (l) {
      var set = {}, n = 0, last = -1;
      l.days.forEach(function (t) { set[key(t)] = 1; });
      var on = days.map(function (d, k) { if (set[key(d)]) { n++; last = k; return true; } return false; });
      var from = last >= 0 ? last : l.days.length ? -1 : DAYS; // trained longer ago than the chart shows: the line comes in from the left edge
      return '<span class="tt-line" role="img" aria-label="Trained on ' + n + ' of the last ' + DAYS + ' days">' + on.map(function (o, k) {
        return '<i class="' + (o ? 'on' : '') + (o && on[k - 1] ? ' join' : '') + (k > from ? ' wait' : '') + (days[k].getDay() === 1 ? ' mon' : '') + '"></i>';
      }).join('') + '</span>';
    };
    stage.innerHTML = '<div class="tt"><div class="tt-row tt-head" aria-hidden="true"><span></span><span></span><span class="tt-line">' + days.map(function (d, k) {
      return '<b class="' + (k === DAYS - 1 ? 'now' : '') + (d.getDay() === 1 ? ' mon' : '') + '"><em>' + (k === DAYS - 1 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'narrow' })) + '</em>' + d.getDate() + '</b>';
    }).join('') + '</span><span>Score</span><span>Last trained</span></div>' + groups.map(function (g) {
      return g.items.map(function (l, k) {
        return '<a class="tt-row' + (k ? '' : ' first') + (l.next ? ' next' : '') + '" href="' + esc(l.href) + '"><span class="tt-cat">' + (k ? '' : esc(g.name)) + '</span><b class="tt-name">' + esc(l.name) + '</b>' + line(l) +
          '<span class="tt-score">' + (l.score != null ? l.score : '–') + '</span><span class="tt-when">' + (l.next ? '<strong>Up next</strong>' : '') + esc(l.when) + '</span></a>';
      }).join('');
    }).join('') + '</div>';
    var p = document.createElement('p');
    p.className = 'tt-key';
    p.innerHTML = '<span><i class="k-on"></i>Trained that day</span><span><i class="k-wait"></i>Waiting since then</span><span><i class="k-next"></i>Up next</span>';
    stage.insertAdjacentElement('afterend', p);
  };
})();
