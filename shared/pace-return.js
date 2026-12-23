/* PACE // LAB SIDEBAR: the hub's sidebar, as a drawer in every lab.
 * A "PACE" pill (bottom left) slides it in; ✕, the backdrop or Esc slide it away. It lists the hub, the matrix
 * and every lab by category (from shared/labs.js), with the lab you are in highlighted. Moving between pages
 * plays the PACE page wipe in the target's color. A drawer, not a docked column, so each lab keeps its own layout.
 * Included by each lab as <script defer src="../../shared/pace-return.js"></script>. Styled in shared/pace-nav.css. */
(function () {
  if (document.getElementById('pace-return')) return;
  var HUB = '../../index.html';
  var here = document.documentElement.getAttribute('data-pace-lab') || (location.pathname.match(/labs\/([^/]+)\//) || [])[1] || '';
  var cats = window.PACE_CATEGORIES || [], labs = window.PACE_LABS || [];
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var catOf = function (l) { return cats.some(function (c) { return c.id === l.category; }) ? l.category : '_other'; };
  var accentOf = function (l) { return l.own || l.accent || (cats.find(function (c) { return c.id === catOf(l); }) || {}).accent || '#a1a1aa'; };
  var ico = {
    hub: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="5" height="5" /><rect x="9" y="2" width="5" height="5" /><rect x="2" y="9" width="5" height="5" /><rect x="9" y="9" width="5" height="5" /></svg>',
    all: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 8.2a.9.9 0 1 1 .9-.9c0 2-1.6 3.4-3.4 3.2-2.4-.2-3.7-2.8-2.9-5C3.6 3.1 6.3 1.8 9 2.6c3.2 1 4.8 4.6 3.7 7.7-1 2.8-3.9 4.3-6.6 3.7" /></svg>',
    matrix: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6 4.4-2.3 7.1H4.3L2 5.9z" /><path d="M8 5l2.9 2.1-1.1 3.4H6.2L5.1 7.1z" /></svg>',
    reset: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8a6 6 0 0 0 12 0z" fill="currentColor" /><circle cx="8" cy="8" r="6" /></svg>'
  };

  var groups = cats.concat(labs.some(function (l) { return catOf(l) === '_other'; }) ? [{ id: '_other', name: 'OTHER' }] : [])
    .map(function (c) {
      var ls = labs.filter(function (l) { return catOf(l) === c.id; });
      if (!ls.length) return '';
      return '<div class="ps-group" style="--accent:' + esc(c.accent || '#a1a1aa') + '">' +
        '<a class="ps-cat" href="' + HUB + '#' + esc(c.id) + '" data-wipe="' + esc(c.accent || '#ff3b1d') + '">' + esc(c.name) + '<em>' + ls.length + '</em></a>' +
        ls.map(function (l) {
          var on = l.id === here;
          return '<a class="ps-lab' + (on ? ' is-here' : '') + '" style="--accent:' + esc(accentOf(l)) + '" href="../' + esc(l.id) + '/index.html"' +
            (on ? ' aria-current="page"' : '') + ' data-wipe="' + esc(accentOf(l)) + '"><i></i>' + esc(l.name) + '</a>';
        }).join('') + '</div>';
    }).join('');

  var side = document.createElement('aside');
  side.id = 'pace-side';
  side.setAttribute('aria-label', 'PACE labs');
  side.setAttribute('aria-hidden', 'true');
  side.innerHTML =
    '<div class="ps-brand"><span class="ps-mark" aria-hidden="true"></span><span><b>PACE</b><small>LEVEL-UP HUB</small></span>' +
      '<button class="ps-close" type="button" aria-label="Hide the sidebar" title="Hide the sidebar"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" /></svg></button></div>' +
    '<nav class="ps-nav">' +
      '<a class="ps-link" href="' + HUB + '" data-wipe="#ff3b1d">' + ico.hub + 'HUB</a>' +
      '<a class="ps-link" href="' + HUB + '#matrix" data-wipe="#ff3b1d">' + ico.matrix + 'MATRIX</a>' +
      '<a class="ps-link" href="../../reset.html' + (here ? '?from=' + esc(here) : '') + '">' + ico.reset + 'RESET</a>' +
      groups +
    '</nav>';

  var scrim = document.createElement('div');
  scrim.id = 'pace-side-scrim';

  var btn = document.createElement('button');
  btn.id = 'pace-return';
  btn.type = 'button';
  btn.title = 'PACE: the hub and every lab';
  btn.setAttribute('aria-controls', 'pace-side');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>PACE';

  var last = null;
  function open() {
    last = document.activeElement;
    document.documentElement.classList.add('ps-open');
    side.setAttribute('aria-hidden', 'false'); btn.setAttribute('aria-expanded', 'true');
    var cur = side.querySelector('.is-here') || side.querySelector('a');
    if (cur) { cur.scrollIntoView({ block: 'center' }); cur.focus({ preventScroll: true }); }
  }
  function close() {
    if (!document.documentElement.classList.contains('ps-open')) return;
    document.documentElement.classList.remove('ps-open');
    side.setAttribute('aria-hidden', 'true'); btn.setAttribute('aria-expanded', 'false');
    if (last && last.focus) last.focus();
  }
  btn.addEventListener('click', function () { document.documentElement.classList.contains('ps-open') ? close() : open(); });
  scrim.addEventListener('click', close);
  side.querySelector('.ps-close').addEventListener('click', close);
  // Esc closes the drawer first (capture, so a lab's own Esc handling doesn't also fire)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.documentElement.classList.contains('ps-open')) { e.stopPropagation(); e.preventDefault(); close(); }
  }, true);
  // Leaving: the PACE page wipe in the target's color
  side.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-wipe]');
    if (!a || a.getAttribute('aria-current') || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || !window.paceLeave) return;
    e.preventDefault();
    window.paceLeave(a.href, a.dataset.wipe);
  });

  document.body.appendChild(scrim);
  document.body.appendChild(side);
  document.body.appendChild(btn);
})();
