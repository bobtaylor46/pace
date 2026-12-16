/* PACE // LOCK IN: the power-button screen in front of the hub.
 * Runs in <head> (so the hub never flashes first) and wires the #lockin markup in index.html once the page is parsed.
 * In 3D (shared/lockin.css): the button is a thick disc that tilts toward the cursor. Pressed, it settles flat,
 * the ring charges and it lights, then the screen simply fades away onto the hub.
 * Shown once per browser session: coming back to the hub from a lab skips it (sessionStorage 'pace-locked-in'). */
(function () {
  var KEY = 'pace-locked-in';
  var root = document.documentElement;
  var done = false;
  try { done = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* ignore */ }
  root.classList.add(done ? 'lockin-skip' : 'lockin-open');
  if (done) return;

  // A short rising "power-up" tone (only if PACE's background sound is on).
  function tone() {
    var amb = window.paceAmbient;
    if (amb && amb.enabled && !amb.enabled()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), t = ctx.currentTime;
      var g = ctx.createGain(); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      [[110, 'sawtooth', 0.25], [220, 'sine', 1]].forEach(function (v) {
        var o = ctx.createOscillator(), og = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = v[1]; o.frequency.setValueAtTime(v[0], t); o.frequency.exponentialRampToValueAtTime(v[0] * 4, t + 0.6);
        f.type = 'lowpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.6);
        og.gain.value = v[2]; o.connect(f); f.connect(og); og.connect(g); o.start(t); o.stop(t + 1.2);
      });
      setTimeout(function () { ctx.close(); }, 1500);
    } catch (e) { /* no audio, no problem */ }
  }

  function activate(el) {
    if (el.classList.contains('on')) return;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ }
    el.classList.add('on');
    el.querySelector('.lockin-title').innerHTML = 'Locked In<b>.</b>';
    el.querySelector('.lockin-hint').textContent = 'SYSTEM ONLINE';
    el.querySelector('.lockin-tag').lastChild.textContent = 'PACE // SYS ONLINE';
    tone();
    if (window.paceAmbient && window.paceAmbient.unlock) window.paceAmbient.unlock(); // the click counts as the gesture audio needs
    var fast = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () {
      el.classList.add('out');
      root.classList.remove('lockin-open');
      var hub = document.getElementById('hub'); // replay the hub's entrance now that it can be seen
      if (hub) { hub.classList.remove('hub-enter'); void hub.offsetWidth; hub.classList.add('hub-enter'); setTimeout(function () { hub.classList.remove('hub-enter'); }, 2000); }
      setTimeout(function () { el.remove(); }, 600);
    }, fast ? 200 : 850);
  }

  // The 3D parts: the screen's background layer, and the disc's edge (stacked rings behind its face).
  function build3d(el, btn) {
    var doors = document.createElement('div');
    doors.className = 'li-doors'; doors.setAttribute('aria-hidden', 'true');
    doors.innerHTML = '<div class="li-door l"><div class="li-door-in"></div></div><div class="li-door r"><div class="li-door-in"></div></div>';
    el.prepend(doors);
    el.classList.add('li-3d');
    for (var k = 1; k <= 12; k++) {
      var sl = document.createElement('i'); sl.className = 'li-slice'; sl.style.setProperty('--i', k); btn.prepend(sl);
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // tilt toward the cursor, eased; a slow sway with no cursor
    var tx = 0, ty = 0, x = 0, y = 0, seen = false, t0 = performance.now();
    el.addEventListener('pointermove', function (e) {
      seen = true;
      var r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (innerHeight / 2)));
    });
    (function loop(now) {
      if (!el.isConnected || el.classList.contains('on')) return;
      if (!seen) { var s = (now - t0) / 1000; tx = Math.sin(s * 0.7) * 0.45; ty = Math.sin(s * 0.9 + 1) * 0.3; }
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      btn.style.setProperty('--ry', (x * 34).toFixed(2) + 'deg');
      btn.style.setProperty('--rx', (-y * 30).toFixed(2) + 'deg');
      requestAnimationFrame(loop);
    })(t0);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('lockin');
    if (!el) return;
    var btn = el.querySelector('.lockin-btn');
    build3d(el, btn);
    btn.addEventListener('click', function () { activate(el); });
    document.addEventListener('keydown', function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); document.removeEventListener('keydown', onKey); activate(el);
    });
    btn.focus();
  });
})();
