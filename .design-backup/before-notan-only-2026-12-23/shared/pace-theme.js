/* PACE // THEME: runs in <head> of the hub and every lab, right after shared/labs.js.
 * - THEMES: ten whole-site palettes (DARK, LIGHT, NEON, TERMINAL, MIDNIGHT, ORBIT, SCHEMATIC,
 *   BLUEPRINT, CIRCUIT, CIRCUIT LIGHT). The choice is stored in
 *   localStorage 'pace.theme' and picked on the hub; every lab reads it here, before it paints.
 * - In a lab, the lab's own color (labs.js) replaces the theme's signal color and faintly tints its surfaces.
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
    dark: {
      name: 'DARK', mode: 'dark',
      bg: '#0a0a0b', elevated: '#111114', card: '#141417', cardHover: '#1b1b20', inset: '#0c0c0f',
      border: '#2a2a30', borderStrong: '#52525b', text: '#f5f5f2', muted: '#a1a1aa', dim: '#86868e',
      signal: '#ff3b1d', ink: '#0a0a0b', danger: '#ff3b1d', h1: ['#ffffff', '#c9c9cf']
    },
    light: {
      name: 'LIGHT', mode: 'light',
      bg: '#f3f2ee', elevated: '#fbfaf7', card: '#ffffff', cardHover: '#f1efea', inset: '#ebe9e3',
      border: '#dad7ce', borderStrong: '#a29e93', text: '#16161a', muted: '#4a4a53', dim: '#64646d',
      signal: '#c92b16', ink: '#ffffff', danger: '#c12714', h1: ['#16161a', '#3d3d45']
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
      name: 'ORBIT', mode: 'dark', sheet: 'pace-orbit.css?v=3',
      bg: '#000000', elevated: '#05070b', card: '#0a0e15', cardHover: '#111723', inset: '#030408',
      border: '#1b2333', borderStrong: '#3b4b66', text: '#eef3f9', muted: '#a2adbf', dim: '#7c889b',
      signal: '#6fd8ff', ink: '#00131c', danger: '#ff5f57', h1: ['#ffffff', '#8f9bb0']
    },
    // SCHEMATIC and BLUEPRINT also load shared/pace-schematic.css: a technical-editorial look taken from
    // annotated print and instrument design. Flat surfaces with corner brackets, a dot-matrix field, a year dial
    // with today's position, a DIN-style grotesk for titles and monospace labels. Black, off-white and one accent:
    // SCHEMATIC is the dark one with international orange; BLUEPRINT is the paper one with cobalt.
    schematic: {
      name: 'SCHEMATIC', mode: 'dark', sheet: 'pace-schematic.css?v=20', field: 'pace-field.js?v=13', flat: true, mono: true,
      bg: '#0a0a0a', elevated: '#101010', card: '#131313', cardHover: '#1a1a1a', inset: '#070707',
      border: '#262626', borderStrong: '#4a4a4a', text: '#ededea', muted: '#a8a8a4', dim: '#8c8c88',
      signal: '#ff5a1f', ink: '#0a0a0a', danger: '#ff4f4f', h1: ['#f2f2ef', '#f2f2ef']
    },
    blueprint: {
      name: 'BLUEPRINT', mode: 'light', sheet: 'pace-schematic.css?v=20', field: 'pace-field.js?v=13', flat: true, mono: true,
      bg: '#e9e8e4', elevated: '#efeeea', card: '#f5f4f1', cardHover: '#fbfaf8', inset: '#e1e0db',
      border: '#cbc9c3', borderStrong: '#8d8b85', text: '#111111', muted: '#45453f', dim: '#5d5c57',
      signal: '#1d4ed8', ink: '#ffffff', danger: '#c2261b', h1: ['#111111', '#111111']
    },
    // CIRCUIT and CIRCUIT LIGHT load shared/pace-circuit.css and shared/pace-circuit.js: copied from a screen
    // recording of a glowing circuit board. A chip with a turning HUD ring, PCB traces that grow out of it as the
    // page arrives and then carry light pulses, cyan on near-black with white-hot cores and small amber hazard marks.
    circuit: {
      name: 'CIRCUIT', mode: 'dark', sheet: 'pace-circuit.css?v=5', field: 'pace-circuit.js?v=2', flat: true, mono: true,
      bg: '#010407', elevated: '#030b10', card: '#05121a', cardHover: '#082029', inset: '#02070b',
      border: '#103642', borderStrong: '#1f6878', text: '#e6fbff', muted: '#93c6d2', dim: '#6f9ead',
      signal: '#2ee6ff', ink: '#001318', danger: '#ff4d5e', h1: ['#ffffff', '#7fe9ff']
    },
    circuitlight: {
      name: 'CIRCUIT LIGHT', mode: 'light', sheet: 'pace-circuit.css?v=5', field: 'pace-circuit.js?v=2', flat: true, mono: true,
      bg: '#e4eef0', elevated: '#ebf3f5', card: '#f4f9fa', cardHover: '#fbfdfe', inset: '#dae7ea',
      border: '#bdd3d8', borderStrong: '#7fa3ab', text: '#06171c', muted: '#2f4f57', dim: '#48646c',
      signal: '#006c7b', ink: '#ffffff', danger: '#ba2419', h1: ['#06171c', '#06171c']
    },
    // NOTAN and NOTAN LIGHT load shared/pace-notan.css and shared/pace-notan.js: a few large masses of dark and light, one
    // slab per screen for the main thing, and yellow only for what is next or on. one: every lab uses that same accent.
    notan: {
      name: 'NOTAN', mode: 'dark', sheet: 'pace-notan.css?v=1', field: 'pace-notan.js?v=1', flat: true, mono: true, one: true,
      bg: '#15181a', elevated: '#1a1e20', card: '#202427', cardHover: '#2a2f33', inset: '#111315',
      border: '#343a3e', borderStrong: '#667075', text: '#eceeed', muted: '#bcc3c5', dim: '#98a1a4',
      signal: '#ffc928', ink: '#15181a', danger: '#ff7a6b', h1: ['#eceeed', '#eceeed']
    },
    notanlight: {
      name: 'NOTAN LIGHT', mode: 'light', sheet: 'pace-notan.css?v=1', field: 'pace-notan.js?v=1', flat: true, mono: true, one: true,
      bg: '#e3e7e6', elevated: '#eceeed', card: '#f5f7f6', cardHover: '#ffffff', inset: '#d8dddc',
      border: '#c3c9c8', borderStrong: '#7d878a', text: '#15181a', muted: '#3f474a', dim: '#525b5e',
      signal: '#15181a', ink: '#ffffff', danger: '#b3261e', h1: ['#15181a', '#15181a']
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
  // Each one goes only as dark as it must to read as small text (contrast 4.5:1 and a margin) on the theme's darkest surface.
  var lum = function (h) { var v = rgb(h).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  var forMode = function (c) {
    if (T.mode !== 'light') return c;
    var out = c, k = 0.38, floor = lum(T.inset) + 0.05;
    while (k < 0.9 && floor / (lum(out = mix(c, '#000000', k)) + 0.05) < 5.3) k += 0.03;
    return out;
  };
  if (T.mode === 'light') {
    (window.PACE_CATEGORIES || []).forEach(function (c) { if (c.accent) c.accent = forMode(c.accent); });
    (window.PACE_LABS || []).forEach(function (l) { if (l.accent) l.accent = forMode(l.accent); });
  } else {
    // On dark backgrounds, fully saturated colors "vibrate": take a little of the saturation out (toward a mid gray).
    var soften = function (c) { return mix(c, '#a0a0a8', 0.14); };
    (window.PACE_CATEGORIES || []).forEach(function (c) { if (c.accent) c.accent = soften(c.accent); });
    (window.PACE_LABS || []).forEach(function (l) { if (l.accent) l.accent = soften(l.accent); });
  }

  // One-colour themes (SCHEMATIC, BLUEPRINT): the hub shows every category and lab in the theme's own accent.
  // Each lab keeps its own color as .own: used on the lab's own page and next to its name in the PACE menu.
  if (T.mono) {
    var cats0 = window.PACE_CATEGORIES || [];
    cats0.forEach(function (c) { c.own = T.one ? T.signal : c.accent; });
    (window.PACE_LABS || []).forEach(function (l) {
      var c = cats0.filter(function (x) { return x.id === l.category; })[0];
      l.own = T.one ? T.signal : l.accent || (c && c.own); l.accent = T.signal;
    });
    cats0.forEach(function (c) { c.accent = T.signal; });
  }

  /* Surfaces from the theme, faintly tinted by tint (the lab's color, or the theme's own signal). */
  function applyPalette(tint, signal) {
    var k = T.mode === 'light' ? 0.6 : 1; // tint less on light backgrounds
    if (tint === T.signal) k *= 0.4;      // the hub: near-neutral surfaces, so the category colors don't fight a red cast
    if (T.flat) k = 0;                    // SCHEMATIC / BLUEPRINT: true neutrals, the color lives only in the accent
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
  // Today's place in the year, for the SCHEMATIC year dial: --pace-doy (degrees round the dial) and --pace-day (1-366)
  (function () {
    var now = new Date(), start = new Date(now.getFullYear(), 0, 1);
    var day = Math.floor((now - start) / 864e5) + 1, len = (new Date(now.getFullYear(), 11, 31) - start) / 864e5 + 1;
    set('--pace-day', String(day));
    set('--pace-len', String(len));
    set('--pace-doy', ((day - 0.5) / len * 360).toFixed(2) + 'deg');
  })();
  // A theme's own stylesheet (ORBIT, SCHEMATIC, BLUEPRINT), written in while <head> is still being read so the first paint
  // already has it. Absolute address from this script's location, so it also works when PACE is opened as a file.
  if (T.sheet) {
    var src = (document.currentScript && document.currentScript.src) || location.href;
    document.write('<link rel="stylesheet" href="' + new URL(T.sheet, src).href + '">');
  }
  root.setAttribute('data-pace-mode', T.mode); // (set again below; pace-field.js reads it as it loads)
  // A theme's background script (SCHEMATIC, BLUEPRINT: shared/pace-field.js, the lit dot field and the date barcode)
  if (T.field) {
    var fsrc = (document.currentScript && document.currentScript.src) || location.href;
    document.write('<script src="' + new URL(T.field, fsrc).href + '"><\/script>');
  }
  root.setAttribute('data-pace-mode', T.mode);
  // the PACE sidebar's docked/collapsed state, set before paint so it doesn't jump (hub and labs)
  try { if (localStorage.getItem('pace.side') === 'collapsed') root.classList.add('side-collapsed'); } catch (e) { /* storage blocked */ }

  var m = location.pathname.match(/\/labs\/([^\/]+)\//);
  var lab = m && (window.PACE_LABS || []).filter(function (l) { return l.id === m[1]; })[0];
  var cat = lab && (window.PACE_CATEGORIES || []).filter(function (c) { return c.id === lab.category; })[0];
  var accent = (lab && (lab.own || lab.accent)) || (cat && cat.accent);
  if (accent) applyPalette(accent, accent);
  else applyPalette(T.signal, T.signal);
  if (lab) {
    root.setAttribute('data-pace-lab', lab.id);
    if (T.sheet) lab = null; // themes with their own sheet draw their own backdrop instead of the lab photos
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
