/* PACE // THEME: runs in <head> of the hub and every lab, right after shared/labs.js.
 * - THEMES: six whole-site palettes (DARK, LIGHT, NEON, TERMINAL, MIDNIGHT, ORBIT). The choice is stored in
 *   localStorage 'pace.theme' and picked on the hub; every lab reads it here, before it paints.
 * - In a lab, the lab's own color (labs.js) replaces the theme's signal color and faintly tints its surfaces.
 * - Plays the "arrival" half of the page wipe when the previous PACE page left with one
 *   (the hub and the ◂ PACE button set sessionStorage 'pace-wipe' to the wipe's color before leaving).
 */
(function () {
  var root = document.documentElement;

  var THEMES = {
    dark: {
      name: 'DARK', mode: 'dark',
      bg: '#0a0a0b', elevated: '#111114', card: '#141417', cardHover: '#1b1b20', inset: '#0c0c0f',
      border: '#2a2a30', borderStrong: '#52525b', text: '#f5f5f2', muted: '#a1a1aa', dim: '#86868e',
      signal: '#ff3b1d', ink: '#0a0a0b', danger: '#ff3b1d', h1: ['#ffffff', '#c9c9cf']
    },
    light: {
      name: 'LIGHT', mode: 'light',
      bg: '#f3f2ee', elevated: '#fbfaf7', card: '#ffffff', cardHover: '#f1efea', inset: '#ebe9e3',
      border: '#dad7ce', borderStrong: '#a29e93', text: '#16161a', muted: '#4a4a53', dim: '#686871',
      signal: '#c92b16', ink: '#ffffff', danger: '#d92d14', h1: ['#16161a', '#3d3d45']
    },
    neon: {
      name: 'NEON', mode: 'dark',
      bg: '#0b0716', elevated: '#120c22', card: '#171029', cardHover: '#21173b', inset: '#0e0a1c',
      border: '#2f2452', borderStrong: '#5f4c92', text: '#f4edff', muted: '#b6a8d8', dim: '#8d82b0',
      signal: '#ff2bd6', ink: '#0b0716', danger: '#ff4d6d', h1: ['#ffffff', '#7df9ff']
    },
    terminal: {
      name: 'TERMINAL', mode: 'dark',
      bg: '#040905', elevated: '#07100a', card: '#0a150d', cardHover: '#0f1f13', inset: '#050c07',
      border: '#17301d', borderStrong: '#2c6338', text: '#d6ffde', muted: '#8cc499', dim: '#679571',
      signal: '#39ff6a', ink: '#03140a', danger: '#ff5f4a', h1: ['#e6ffea', '#39ff6a']
    },
    midnight: {
      name: 'MIDNIGHT', mode: 'dark',
      bg: '#0a0f1e', elevated: '#0f162a', card: '#131b32', cardHover: '#1a2440', inset: '#0c1224',
      border: '#25314f', borderStrong: '#4a5a84', text: '#edf1ff', muted: '#a6b1d0', dim: '#8791ae',
      signal: '#ffb347', ink: '#0a0f1e', danger: '#ff5a4f', h1: ['#ffffff', '#b9c6ee']
    },
    // ORBIT also loads shared/pace-orbit.css (below): space backdrop, planet glow, light type, rounded glass.
    orbit: {
      name: 'ORBIT', mode: 'dark',
      bg: '#000000', elevated: '#05070b', card: '#0a0e15', cardHover: '#111723', inset: '#030408',
      border: '#1b2333', borderStrong: '#3b4b66', text: '#eef3f9', muted: '#a2adbf', dim: '#7c889b',
      signal: '#6fd8ff', ink: '#00131c', danger: '#ff5f57', h1: ['#ffffff', '#8f9bb0']
    }
  };
  var id = 'orbit'; // the default theme
  try {
    // ORBIT became the default on 16 Dec 2026: switch everyone to it once; a theme picked after that sticks.
    if (localStorage.getItem('pace.theme.orbit') !== '1') { localStorage.setItem('pace.theme', 'orbit'); localStorage.setItem('pace.theme.orbit', '1'); }
    id = localStorage.getItem('pace.theme') || 'orbit';
  } catch (e) { /* storage blocked */ }
  if (!THEMES[id]) id = 'orbit';
  var T = THEMES[id];

  var rgb = function (h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var hex = function (a) { return '#' + a.map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); };
  // mix(a, b, pct): a moved pct of the way toward b
  var mix = function (a, b, pct) { var x = rgb(a), y = rgb(b); return hex(x.map(function (v, i) { return v + (y[i] - v) * pct; })); };
  var set = function (k, v) { root.style.setProperty(k, v); };

  // On light surfaces, the bright lab colors (lime, amber, cyan…) are too pale to read: darken them.
  var forMode = function (c) { return T.mode === 'light' ? mix(c, '#000000', 0.38) : c; };
  if (T.mode === 'light') {
    (window.PACE_CATEGORIES || []).forEach(function (c) { if (c.accent) c.accent = forMode(c.accent); });
    (window.PACE_LABS || []).forEach(function (l) { if (l.accent) l.accent = forMode(l.accent); });
  } else {
    // On dark backgrounds, fully saturated colors "vibrate": take a little of the saturation out (toward a mid gray).
    var soften = function (c) { return mix(c, '#a0a0a8', 0.14); };
    (window.PACE_CATEGORIES || []).forEach(function (c) { if (c.accent) c.accent = soften(c.accent); });
    (window.PACE_LABS || []).forEach(function (l) { if (l.accent) l.accent = soften(l.accent); });
  }

  /* Surfaces from the theme, faintly tinted by tint (the lab's color, or the theme's own signal). */
  function applyPalette(tint, signal) {
    var k = T.mode === 'light' ? 0.6 : 1; // tint less on light backgrounds
    if (tint === T.signal) k *= 0.4;      // the hub: near-neutral surfaces, so the category colors don't fight a red cast
    set('--accent', signal);
    set('--signal', signal);
    set('--rose', signal);
    set('--signal-ink', T.mode === 'light' ? '#ffffff' : (signal === T.signal ? T.ink : '#0a0a0b'));
    set('--signal-soft', mix(T.bg, signal, T.mode === 'light' ? 0.12 : 0.16));
    set('--bg', mix(T.bg, tint, 0.025 * k));
    set('--bg-elevated', mix(T.elevated, tint, 0.035 * k));
    set('--bg-card', mix(T.card, tint, 0.045 * k));
    set('--bg-card-hover', mix(T.cardHover, tint, 0.07 * k));
    set('--bg-inset', mix(T.inset, tint, 0.03 * k));
    set('--border', mix(T.border, tint, 0.10 * k));
    set('--border-strong', mix(T.borderStrong, tint, 0.16 * k));
  }

  set('--text', T.text);
  set('--text-muted', T.muted);
  set('--text-dim', T.dim);
  set('--danger', T.danger);
  set('--danger-soft', mix(T.bg, T.danger, T.mode === 'light' ? 0.12 : 0.14));
  set('--ok-soft', mix(T.bg, '#22c55e', T.mode === 'light' ? 0.14 : 0.12));
  set('--bg-rgb', rgb(T.bg).join(' '));
  set('--hi-rgb', T.mode === 'light' ? '0 0 0' : '255 255 255'); // faint highlight lines: white on dark, black on light
  set('--h1-top', T.h1[0]);
  set('--h1-bot', T.h1[1]);
  set('color-scheme', T.mode);
  root.setAttribute('data-pace-theme', id);
  // ORBIT's own stylesheet, written in while <head> is still being read so the first paint already has it
  if (id === 'orbit') {
    var src = (document.currentScript && document.currentScript.src) || location.href;
    document.write('<link rel="stylesheet" href="' + new URL('pace-orbit.css?v=1', src).href + '">');
  }
  root.setAttribute('data-pace-mode', T.mode);
  // the PACE sidebar's docked/collapsed state, set before paint so it doesn't jump (hub and labs)
  try { if (localStorage.getItem('pace.side') === 'collapsed') root.classList.add('side-collapsed'); } catch (e) { /* storage blocked */ }

  var m = location.pathname.match(/\/labs\/([^\/]+)\//);
  var lab = m && (window.PACE_LABS || []).filter(function (l) { return l.id === m[1]; })[0];
  var cat = lab && (window.PACE_CATEGORIES || []).filter(function (c) { return c.id === lab.category; })[0];
  var accent = (lab && lab.accent) || (cat && cat.accent);
  if (accent) applyPalette(accent, accent);
  else applyPalette(T.signal, T.signal);
  if (lab) {
    root.setAttribute('data-pace-lab', lab.id);
    if (id === 'orbit') lab = null; // ORBIT draws its own sky and glass instead of the lab photos (pace-orbit.css)
  }
  if (lab) {
    // Each lab's own background photo (shared/img/lab-<id>.jpg); pace-nav.css draws it, darkened by the theme.
    // Absolute address, built from this script's own location: a relative url() in a CSS variable is
    // resolved against the stylesheet that uses it, which breaks when PACE is opened as a file.
    var base = (document.currentScript && document.currentScript.src) || location.href;
    set('--lab-bg', 'url("' + new URL('img/lab-' + lab.id + '.jpg?v=4', base).href + '")');
    // The same photo with a sideways motion blur (lab-<id>-motion.jpg): pace-nav.css shows it inside every box.
    set('--lab-motion', 'url("' + new URL('img/lab-' + lab.id + '-motion.jpg?v=3', base).href + '")');
  }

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
