/* PACE // RESET: take a break. Four kinds of rest, any whole number of minutes up to 60, a place to put down a thought, and a soft tone.
 * It keeps no record on purpose: nothing here feeds the hub, a streak or a score. The only things saved are the last
 * choices and the note, in localStorage 'pace.reset' { kind, min, tone, note }.
 * reset.html?from=<lab id> sends you back to that lab. The clock runs on real time, so a locked phone doesn't stretch it. */
(function () {
  'use strict';
  var KEY = 'pace.reset', $ = function (id) { return document.getElementById(id); };
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* first time, or storage blocked */ }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* ignore */ } };

  /* ── What each kind says and how the disc moves. t = seconds into the step; returns [x, y, scaleX, scaleY],
   *    x and y in shares of the disc's size. ── */
  var IN = 4, OUT = 6; // a longer out-breath; six breaths a minute, so every length ends on a full breath
  var ease = function (k) { return (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, k)))) / 2; };
  var wave = function (t, every) { return Math.sin(t / every * 2 * Math.PI); };
  var S = function (say, move) { return { say: say, move: move }; };
  var STEP = 30;
  var KINDS = {
    breath: null, // paced below
    eyes: [
      S('Look at the farthest thing you can see. Out of a window is best.', function (t) { var s = 1 - .88 * ease(t / 6); return [0, 0, s, s]; }),
      S('Close your eyes. A tone tells you when to open them.', function (t) { return [0, 0, 1, 1 - .97 * ease(t / 4)]; }),
      S('Blink slowly, ten times.', function (t) { return [0, 0, 1, .52 + .48 * wave(t + .75, 3)]; }),
      S('Look around the room, corner to corner.', function (t) { return [.55 * wave(t, 12), .28 * wave(t, 6), .4, .4]; })
    ],
    body: [
      S('Stand up. Skip any move that hurts.', function (t) { return [0, .35 - .35 * ease(t / 5), .6, .6]; }),
      S('Roll your shoulders back in slow circles.', function (t) { return [.3 * wave(t, 5), .3 * wave(t + 1.25, 5), .5, .5]; }),
      S('Tip your head to one side, then the other.', function (t) { return [.5 * wave(t, 10), .08 * Math.abs(wave(t, 10)), .5, .5]; }),
      S('Reach up as high as you can, then let go.', function (t) { var k = .5 + .5 * wave(t - 2, 8); return [0, -.12 * k, .5 - .12 * k, .5 + .4 * k]; }),
      S('Circle your wrists, then go the other way.', function (t) { var d = t < 15 ? 1 : -1; return [.16 * d * wave(t, 3), .16 * wave(t + .75, 3), .3, .3]; }),
      S('Walk to another room and back.', function (t) { return [.8 * wave(t, 20), 0, .3, .3]; })
    ],
    nothing: [S('Nothing to do.', function () { return [0, 0, .6, .6]; })]
  };

  /* ── Tone: two quiet sine notes ── */
  var ctx = null;
  function wakeSound() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { ctx = null; } }
  function tone(notes) {
    if (!ctx || !saved.tone) return;
    notes.forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + .05 + i * .45;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(.09, at + .06);
      g.gain.exponentialRampToValueAtTime(.0001, at + 2.4);
      o.connect(g); g.connect(ctx.destination);
      o.start(at); o.stop(at + 2.5);
    });
  }

  /* ── Screens ── */
  function show(id) { ['start', 'rest', 'after'].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo(0, 0); }
  function say(text) { if ($('say').textContent !== text) $('say').textContent = text; $('say').classList.remove('off'); }

  var run = null, lock = null;
  function holdScreen() { // so a phone doesn't lock in the middle of a breath
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (run) lock = l; else l.release(); }).catch(function () {});
  }
  function begin() {
    var now = Date.now();
    run = { from: now, len: saved.min * 60, kind: saved.kind, at: -1, drawn: 0 };
    wakeSound();
    show('rest');
    $('say').textContent = '';
    $('say').focus({ preventScroll: true });
    holdScreen();
    run.timer = setInterval(step, 250);
    step(); frame();
  }
  // words, tones and the end: a timer, because animation frames stop in a hidden tab
  function step() {
    if (!run) return;
    var t = (Date.now() - run.from) / 1000;
    if (t >= run.len) { end(true); return; }
    if (run.kind === 'breath') { say(t % (IN + OUT) < IN ? 'Breathe in' : 'Breathe out'); return; }
    var steps = KINDS[run.kind], n = Math.floor(t / STEP);
    if (run.kind === 'nothing') { if (run.at < 0) { run.at = 0; say(steps[0].say); } if (t > 6) $('say').classList.add('off'); return; }
    if (n !== run.at) { if (run.at >= 0) tone([392]); run.at = n; say(steps[n % steps.length].say.replace('A tone tells you when to open them.', saved.tone ? '$&' : 'Open them after about five slow breaths.')); }
  }
  function frame() {
    if (!run) return;
    var t = (Date.now() - run.from) / 1000, p;
    if (run.kind === 'breath') {
      var b = t % (IN + OUT), s = .36 + .64 * (b < IN ? ease(b / IN) : 1 - ease((b - IN) / OUT));
      p = [0, 0, s, s];
    } else { var steps = KINDS[run.kind]; p = steps[Math.floor(t / STEP) % steps.length].move(t % STEP); }
    if (still) p = [0, 0, .6, .6]; // reduced motion: the words lead, the disc rests
    $('disc').style.transform = 'translate(' + p[0] * 100 + '%,' + p[1] * 100 + '%) scale(' + p[2] + ',' + Math.max(.03, p[3]) + ')';
    $('light').style.transform = 'translateY(' + Math.max(0, 100 - t / run.len * 100) + '%)';
    requestAnimationFrame(frame);
  }
  function end(full) {
    clearInterval(run.timer);
    run = null;
    if (lock) { lock.release().catch(function () {}); lock = null; }
    if (full) tone([392, 523.25]);
    $('left').hidden = !saved.note;
    $('left-text').textContent = saved.note || '';
    show('after');
    $('after-title').focus({ preventScroll: true });
  }

  /* ── Wiring ── */
  var from = new URLSearchParams(location.search).get('from');
  var lab = (window.PACE_LABS || []).filter(function (l) { return l.id === from; })[0];
  if (lab) document.querySelectorAll('[data-back]').forEach(function (a) { a.href = 'labs/' + lab.id + '/index.html'; a.textContent = 'Back to ' + lab.name; });

  var form = $('rs-form');
  if (!KINDS.hasOwnProperty(saved.kind)) saved.kind = 'breath';
  if (!(saved.min >= 1 && saved.min <= 60 && saved.min % 1 === 0)) saved.min = 3;
  if (typeof saved.note !== 'string') saved.note = '';
  saved.tone = saved.tone !== false;
  form.elements.kind.value = saved.kind;
  // Length: one of the four buttons, or a number of your own. An empty field falls back to the last length used.
  var own = $('own-min');
  function showMin() {
    var preset = [1, 3, 5, 10].indexOf(saved.min) >= 0;
    form.querySelectorAll('[name=min]').forEach(function (r) { r.checked = preset && Number(r.value) === saved.min; });
    own.value = preset ? '' : saved.min;
    $('own').classList.toggle('on', !preset);
  }
  showMin();
  form.addEventListener('change', function (e) { if (e.target.name === 'min') { own.value = ''; $('own').classList.remove('on'); } });
  own.addEventListener('input', function () {
    var has = own.value !== '';
    $('own').classList.toggle('on', has);
    if (has) form.querySelectorAll('[name=min]').forEach(function (r) { r.checked = false; });
  });
  own.addEventListener('blur', showMin); // shows what will really be used: 90 becomes 60, 2.5 becomes 3
  $('note').value = saved.note;
  $('tone').checked = saved.tone;
  var keep = function () {
    saved.kind = form.elements.kind.value; 
    var picked = Number(form.elements.min.value || own.value);
    if (picked) saved.min = Math.max(1, Math.min(60, Math.round(picked)));
    saved.note = $('note').value.trim(); saved.tone = $('tone').checked;
    save();
  };
  form.addEventListener('input', keep);
  $('tone').addEventListener('change', keep);
  form.addEventListener('submit', function (e) { e.preventDefault(); keep(); begin(); });
  $('stop').addEventListener('click', function () { end(false); });
  $('again').addEventListener('click', function () { show('start'); document.querySelector('.rs-disc').focus(); });
  $('drop').addEventListener('click', function () {
    saved.note = ''; $('note').value = ''; save();
    $('left').hidden = true;
    $('after-title').focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && run) end(false); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && run) holdScreen(); });
})();
