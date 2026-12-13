/* PACE // LOCK IN: the power-button screen in front of the hub.
 * Runs in <head> (so the hub never flashes first) and wires the #lockin markup in index.html once the page is parsed.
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
    }, fast ? 200 : 1000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('lockin');
    if (!el) return;
    var btn = el.querySelector('.lockin-btn');
    btn.addEventListener('click', function () { activate(el); });
    document.addEventListener('keydown', function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); document.removeEventListener('keydown', onKey); activate(el);
    });
    btn.focus();
  });
})();
