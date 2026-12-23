/* PACE // THEME: runs in <head> of the hub and every lab, right after shared/labs.js.
 * - THEMES: two whole-site palettes, NOTAN (dark, the default) and NOTAN LIGHT. The choice is stored in
 *   localStorage 'pace.theme' and picked on the hub; every lab reads it here, before it paints.
 *   Both use one accent everywhere: a lab or category has no colour of its own.
 * - Plays the "arrival" half of the page wipe when the previous PACE page left with one
 *   (the hub and the ◂ PACE button set sessionStorage 'pace-wipe' to the wipe's color before leaving).
 */
(function () {
  var root = document.documentElement;

  /* Installable app (phone home screen): manifest, colors, icon, and the offline copy. Only when served over
     http(s); opened as a file, none of this applies. */
  (function () {
    if (!/^https?:$/.test(location.protocol)) return;
    var me = (document.currentScript && document.currentScript.src) || location.href;
    var at = function (path) { return new URL(path, me).href; };
    var add = function (tag, attrs) { var el = document.createElement(tag); for (var k in attrs) el.setAttribute(k, attrs[k]); document.head.appendChild(el); };
    add('link', { rel: 'manifest', href: at('../manifest.webmanifest') });
    add('link', { rel: 'icon', type: 'image/png', href: at('icons/icon-192.png') });
    add('link', { rel: 'apple-touch-icon', href: at('icons/icon-192.png') });
    add('meta', { name: 'theme-color', content: '#0b0b0c' });
    add('meta', { name: 'mobile-web-app-capable', content: 'yes' });
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () { navigator.serviceWorker.register(at('../sw.js'), { scope: at('../') }).catch(function () {}); });
    }
  })();

  var THEMES = {
    // NOTAN and NOTAN LIGHT load shared/pace-notan.css and shared/pace-notan.js: a few large masses of dark and light, one
    // slab per screen for the main thing, and yellow only for what is next or on.
    notan: {
      name: 'NOTAN', mode: 'dark', sheet: 'pace-notan.css?v=4', field: 'pace-notan.js?v=1',
      bg: '#15181a', elevated: '#1a1e20', card: '#202427', cardHover: '#2a2f33', inset: '#111315',
      border: '#343a3e', borderStrong: '#667075', text: '#eceeed', muted: '#bcc3c5', dim: '#98a1a4',
      signal: '#ffc928', ink: '#15181a', danger: '#ff7a6b', h1: ['#eceeed', '#eceeed']
    },
    notanlight: {
      name: 'NOTAN LIGHT', mode: 'light', sheet: 'pace-notan.css?v=4', field: 'pace-notan.js?v=1',
      bg: '#e3e7e6', elevated: '#eceeed', card: '#f5f7f6', cardHover: '#ffffff', inset: '#d8dddc',
      border: '#c3c9c8', borderStrong: '#7d878a', text: '#15181a', muted: '#3f474a', dim: '#525b5e',
      signal: '#15181a', ink: '#ffffff', danger: '#b3261e', h1: ['#15181a', '#15181a']
    }
  };
  var id = 'notan'; // the default theme
  try {
    id = localStorage.getItem('pace.theme') || 'notan';
    // The themes before NOTAN were removed on 23 Dec 2026: a saved choice of one of them becomes NOTAN.
    if (!THEMES[id]) { id = 'notan'; localStorage.setItem('pace.theme', id); }
    localStorage.removeItem('pace.theme.orbit');
  } catch (e) { /* storage blocked */ }
  if (!THEMES[id]) id = 'notan';
  var T = THEMES[id];

  var rgb = function (h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var hex = function (a) { return '#' + a.map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); };
  // mix(a, b, pct): a moved pct of the way toward b
  var mix = function (a, b, pct) { var x = rgb(a), y = rgb(b); return hex(x.map(function (v, i) { return v + (y[i] - v) * pct; })); };
  var set = function (k, v) { root.style.setProperty(k, v); };

  // On light surfaces, the bright lab colors (lime, amber, cyan…) are too pale to read: darken them.
  // Each one goes only as dark as it must to read as small text (contrast 4.5:1 and a margin) on the theme's darkest surface.
  var lum = function (h) { var v = rgb(h).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  var forMode = function (c) {
    if (T.mode !== 'light') return c;
    var out = c, k = 0.38, floor = lum(T.inset) + 0.05;
    while (k < 0.9 && floor / (lum(out = mix(c, '#000000', k)) + 0.05) < 5.3) k += 0.03;
    return out;
  };
  // One accent for every category and lab
  (window.PACE_CATEGORIES || []).concat(window.PACE_LABS || []).forEach(function (x) { x.own = x.accent = T.signal; });

  /* Surfaces */
  ['--accent', '--signal', '--rose'].forEach(function (k) { set(k, T.signal); });
  set('--signal-ink', T.ink);
  set('--signal-soft', mix(T.bg, T.signal, T.mode === 'light' ? 0.12 : 0.16));
  set('--bg', T.bg);
  set('--bg-elevated', T.elevated);
  set('--bg-card', T.card);
  set('--bg-card-hover', T.cardHover);
  set('--bg-inset', T.inset);
  set('--border', T.border);
  set('--border-strong', T.borderStrong);
  set('--text', T.text);
  set('--text-muted', T.muted);
  set('--text-dim', T.dim);
  set('--danger', T.danger);
  set('--danger-soft', mix(T.bg, T.danger, T.mode === 'light' ? 0.12 : 0.14));
  if (T.mode === 'light') { // status and code colours, made for dark backgrounds
    var fixed = { ok: '#22c55e', emerald: '#34d399', amber: '#fbbf24', warn: '#f5b942', cyan: '#38bdf8' };
    Object.keys(fixed).forEach(function (k) { set('--' + k, forMode(fixed[k])); });
  }
  set('--ok-soft', mix(T.bg, '#22c55e', T.mode === 'light' ? 0.14 : 0.12));
  set('--bg-rgb', rgb(T.bg).join(' '));
  set('--hi-rgb', T.mode === 'light' ? '0 0 0' : '255 255 255'); // faint highlight lines: white on dark, black on light
  set('--h1-top', T.h1[0]);
  set('--h1-bot', T.h1[1]);
  set('color-scheme', T.mode);
  root.setAttribute('data-pace-theme', id);
  // A theme's own stylesheet, written in while <head> is still being read so the first paint
  // already has it. Absolute address from this script's location, so it also works when PACE is opened as a file.
  if (T.sheet) {
    var src = (document.currentScript && document.currentScript.src) || location.href;
    document.write('<link rel="stylesheet" href="' + new URL(T.sheet, src).href + '">');
  }
  // A theme's own script (pace-notan.js: the composition on the hub)
  if (T.field) {
    var fsrc = (document.currentScript && document.currentScript.src) || location.href;
    document.write('<script src="' + new URL(T.field, fsrc).href + '"><\/script>');
  }
  root.setAttribute('data-pace-mode', T.mode);
  // the PACE sidebar's docked/collapsed state, set before paint so it doesn't jump (hub and labs)
  try { if (localStorage.getItem('pace.side') === 'collapsed') root.classList.add('side-collapsed'); } catch (e) { /* storage blocked */ }

  var m = location.pathname.match(/\/labs\/([^\/]+)\//);
  var lab = m && (window.PACE_LABS || []).filter(function (l) { return l.id === m[1]; })[0];
  if (lab) root.setAttribute('data-pace-lab', lab.id);

  // For the hub's theme picker
  window.PACE_THEMES = Object.keys(THEMES).map(function (k) { return { id: k, name: THEMES[k].name, swatch: [THEMES[k].bg, THEMES[k].signal] }; });
  window.PACE_THEME = id;
  window.paceSetTheme = function (next) {
    try { localStorage.setItem('pace.theme', next); } catch (e) { /* ignore */ }
    location.reload();
  };
  // Another PACE tab changed the theme: follow it
  window.addEventListener('storage', function (e) { if (e.key === 'pace.theme') location.reload(); });

  var wipe = null;
  try { wipe = sessionStorage.getItem('pace-wipe'); sessionStorage.removeItem('pace-wipe'); } catch (e) { /* storage blocked */ }
  if (wipe && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    root.style.setProperty('--pace-wipe', wipe);
    root.classList.add('pace-arrive');
    setTimeout(function () { root.classList.remove('pace-arrive'); }, 700);
  }

  // Leaving with a wipe: used by the hub's lab links and the ◂ PACE button.
  window.paceLeave = function (href, color) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { location.href = href; return; }
    var c = color || getComputedStyle(root).getPropertyValue('--accent').trim() || T.signal;
    try { sessionStorage.setItem('pace-wipe', c); } catch (e) { /* no arrival half then */ }
    var w = document.createElement('div');
    w.className = 'page-wipe';
    w.style.background = c;
    document.body.appendChild(w);
    void w.offsetHeight; // start the transition from scaleY(0)
    w.classList.add('go');
    setTimeout(function () { location.href = href; }, 240);
  };
  // Back/forward restores pages from cache with the wipe still covering them.
  window.addEventListener('pageshow', function () {
    var ws = document.querySelectorAll('.page-wipe');
    for (var i = 0; i < ws.length; i++) ws[i].parentNode.removeChild(ws[i]);
  });
})();
