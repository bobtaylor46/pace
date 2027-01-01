/* PIANOLAB // MOVING SCORE: the sheet music slides right to left and you play each note as it reaches the line.
 *
 * Three parts:
 *   MODEL  the ladder of levels, how your place on it moves, and the music itself. No page access: tools/check.js runs it.
 *   EAR    turns the microphone's sound into "this key was struck at this moment". The pitch tracking is the lab's own
 *          (index.html: yin, trueF); this adds finding each strike while earlier notes still ring.
 *   GAME   the screen, the timing and the result.
 *
 * Saved in the lab's own data, as D.game:
 *   { p: place on the ladder (0 = level 1, 1.5 = halfway through level 2), best: highest level reached,
 *     lag: { mic, midi } usual delay in seconds, input: 'mic' | 'midi', rounds: [{ t, from, to, hit, wrong, miss, unsure, streak }] }
 */
(function (root) {
  'use strict';

  /* ═══════════════ MODEL ═══════════════ */
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], LPC = [0, 2, 4, 5, 7, 9, 11];
  const S_ = (s) => Number(s.slice(1)) * 7 + LET.indexOf(s[0]);   // 'C4' → 28, counting lines and spaces
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const midi = (d, a) => 12 * (Math.floor(d / 7) + 1) + LPC[((d % 7) + 7) % 7] + (a || 0);

  /* lo–hi: range · bpm: beats a minute · rh: rhythms and how often, in beats · acc: share of sharps and flats · leap: widest step */
  const H = [2], Q = [1], E = [.5, .5], DOT = [1.5, .5];
  const lv = (clef, lo, hi, bpm, rh, acc, leap, text) => ({ clef, lo: S_(lo), hi: S_(hi), bpm, rh, acc, leap, text });
  const LEVELS = [
    lv('treble', 'C4', 'G4', 50, [[H, 1]], 0, 2, 'Treble, C4 to G4, slow'),
    lv('treble', 'C4', 'G4', 54, [[H, 1], [Q, 2]], 0, 2, 'Treble, C4 to G4, some quarter notes'),
    lv('treble', 'C4', 'C5', 58, [[H, 1], [Q, 3]], 0, 3, 'Treble, one octave'),
    lv('treble', 'C4', 'G5', 62, [[H, 1], [Q, 6]], 0, 4, 'Treble, the whole staff'),
    lv('bass', 'C3', 'C4', 50, [[H, 1], [Q, 1]], 0, 2, 'Bass, one octave'),
    lv('bass', 'G2', 'C4', 56, [[H, 1], [Q, 3]], 0, 3, 'Bass, the whole staff'),
    lv('bass', 'F2', 'C4', 62, [[H, 1], [Q, 6]], 0, 4, 'Bass, wider steps'),
    lv('grand', 'C3', 'C5', 54, [[H, 1], [Q, 2]], 0, 3, 'Both staves, around middle C'),
    lv('grand', 'G2', 'G5', 58, [[H, 1], [Q, 4]], 0, 4, 'Both staves, full range'),
    lv('grand', 'F2', 'A5', 64, [[H, 1], [Q, 8]], 0, 4, 'Both staves, steady quarter notes'),
    lv('grand', 'F2', 'G5', 62, [[H, 1], [Q, 8]], .15, 4, 'First sharps and flats'),
    lv('grand', 'F2', 'G5', 62, [[H, 1], [Q, 6], [E, 2]], .08, 3, 'First eighth notes'),
    lv('grand', 'F2', 'A5', 68, [[Q, 4], [E, 2]], .12, 4, 'More eighth notes'),
    lv('grand', 'F2', 'A5', 74, [[Q, 3], [E, 2], [DOT, 1]], .16, 4, 'Dotted notes'),
    lv('grand', 'E2', 'B5', 80, [[Q, 2], [E, 2], [DOT, 1]], .2, 5, 'Notes outside the staves'),
    lv('grand', 'E2', 'C6', 88, [[Q, 2], [E, 3], [DOT, 1]], .24, 5, 'Faster, more sharps and flats'),
    lv('grand', 'D2', 'C6', 96, [[Q, 1], [E, 3], [DOT, 1]], .28, 6, 'Mostly eighth notes'),
    lv('grand', 'C2', 'C6', 104, [[Q, 1], [E, 4], [DOT, 1]], .3, 7, 'Everything, at speed')
  ];
  const TOP = LEVELS.length - .01;

  /* One answer moves your place: about four right answers make up for one slip, so you settle near 80% right.
   * Eight right in a row: twice the step, so a good reader doesn't wait for the hard part. */
  const UP = .07, DOWN = .28, RUN = 8;
  const move = (p, ok, streak) => clamp(p + (ok ? (streak >= RUN ? 2 * UP : UP) : -DOWN), 0, TOP);

  /* A round keeps its clef from start to end. If your place moves past that clef's levels, the nearest one with the same
   * clef is used and the tempo makes up the difference. */
  function setting(p, clef) {
    const i = Math.floor(p);
    let k = i;
    if (LEVELS[i].clef !== clef) { const same = LEVELS.map((l, j) => j).filter((j) => LEVELS[j].clef === clef); k = i > same[same.length - 1] ? same[same.length - 1] : same[0]; }
    const l = LEVELS[k], next = LEVELS[k + 1] && LEVELS[k + 1].clef === clef ? LEVELS[k + 1].bpm : l.bpm + 6;
    const bpm = k === i ? l.bpm + Math.max(0, next - l.bpm) * (p - i) : l.bpm * clamp(1 + .1 * (p - (i > k ? k + 1 : k)), .8, 1.4);
    return { level: l, bpm };
  }

  const draw = (list, wt) => { let r = Math.random() * list.reduce((t, x) => t + wt(x), 0); return list.find((x) => (r -= wt(x)) <= 0) || list[list.length - 1]; };

  /* One bar (4 beats) of music. st: { d: last position, alt: {} }. weak(note) ≥ 0 makes a note come back more often;
   * skip(midi) leaves out keys that make no sound. */
  function bar(level, beat, st, weak, skip) {
    const out = [];
    let left = 4, side = null;
    st.alt = {}; // a sharp or flat lasts to the end of the bar
    if (level.clef === 'grand' && Math.random() < .35) side = (st.d >= 28) ? 'b' : 't'; // the music moves to the other hand
    while (left > 0) {
      const fits = level.rh.filter(([r]) => r.reduce((a, b) => a + b, 0) <= left);
      const cell = fits.length ? draw(fits, (x) => x[1])[0] : Q;
      cell.forEach((len) => {
        const opts = [];
        for (let d = level.lo; d <= level.hi; d++) {
          if (side && (side === 't') !== (d >= 28)) continue;
          const gap = st.d == null || side ? 1 : Math.abs(d - st.d);
          if (gap > level.leap) continue;
          opts.push({ d, wt: (gap === 0 ? .35 : gap <= 2 ? 1.6 : .7) });
        }
        let n = null;
        for (let k = 0; k < 12 && !n; k++) {
          const list = opts.length ? opts : [{ d: clamp(st.d == null ? level.lo : st.d, level.lo, level.hi), wt: 1 }];
          const o = draw(list, (x) => x.wt * (1 + weak(note(x.d, 0)))), L = ((o.d % 7) + 7) % 7;
          const sharp = L !== 2 && L !== 6, flat = L !== 0 && L !== 3;
          const a = Math.random() < level.acc ? (sharp && (!flat || Math.random() < .5) ? 1 : -1) : 0;
          if (!skip(midi(o.d, a)) || k === 11) n = note(o.d, a);
        }
        side = null;
        const before = st.alt[n.d] || 0; // what the bar says about this line already
        n.sign = n.a === before ? '' : n.a === 0 ? '♮' : n.a > 0 ? '♯' : '♭';
        st.alt[n.d] = n.a; st.d = n.d;
        out.push(Object.assign(n, { beat, len, state: 'todo' }));
        beat += len; left -= len;
      });
    }
    return out;
  }
  const note = (d, a) => ({ d, a, L: LET[((d % 7) + 7) % 7], o: Math.floor(d / 7), s: d >= 28 ? 't' : 'b', m: midi(d, a) });

  /* How far from the line a note still counts, in seconds. Notes are told apart by pitch, so it can be wide. */
  const windowFor = (bpm) => clamp(.62 * 60 / bpm, .32, .5);
  const SHARP_ON = .14; // within this: on time

  const blank = () => ({ p: 0, best: 1, lag: { mic: .06, midi: 0 }, input: 'mic', rounds: [] });
  function clean(raw) {
    const b = blank(), r = raw && typeof raw === 'object' ? raw : {}, num = (v, d) => (Number.isFinite(v) ? v : d);
    b.p = clamp(num(r.p, 0), 0, TOP);
    b.best = clamp(Math.round(num(r.best, 1)), 1, LEVELS.length);
    const l = r.lag || {};
    b.lag = { mic: clamp(num(l.mic, .06), -.05, .25), midi: clamp(num(l.midi, 0), -.1, .1) };
    b.input = r.input === 'midi' ? 'midi' : 'mic';
    b.rounds = (Array.isArray(r.rounds) ? r.rounds : []).filter((x) => x && Number.isFinite(x.t)).slice(-300);
    return b;
  }

  /* ═══════════════ EAR ═══════════════
   * tick() runs every 25 ms. A strike shows as a sudden rise in many frequencies at once, even when the note before it still
   * rings. Then the pitch has to read the same twice. The note before is checked against what is NEW in the spectrum, so a
   * held note is never counted again. on(event): { t, m: key, or null when a strike was heard but not its pitch } */
  function Ear(k) {
    const N = 2048, F = k.fftK(N), TOPBIN = 220;
    const OVER = [12, 19, 24, 28, 31]; // steps up to a note's own overtones
    const win = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
    let mags = [], flux = [], ev = null, ring = null, ring2 = null, lastOn = -1e9, drift = null, driftN = 0;
    const api = { strikes: 0, get pending() { return ev; }, reset() { mags = []; flux = []; ev = null; ring = null; drift = null; }, tick };

    function rise(td) { // how much louder each frequency is than 50 ms ago, added up
      const re = F.a, im = F.b, o = td.length - N;
      for (let i = 0; i < N; i++) { re[i] = td[o + i] * win[i]; im[i] = 0; }
      F.run(re, im, false);
      const m = new Float32Array(TOPBIN);
      for (let i = 1; i < TOPBIN; i++) m[i] = Math.log1p(40 * Math.hypot(re[i], im[i]) / N * 4);
      let f = 0;
      const was = mags[mags.length - 2];
      if (was) for (let i = 1; i < TOPBIN; i++) if (m[i] > was[i]) f += m[i] - was[i];
      mags.push(m); if (mags.length > 3) mags.shift();
      return f;
    }
    function done(m) { const e = ev; ev = null; if (m != null) { ring2 = ring; ring = m; } api.on({ t: e.t, m, strong: e.strong }); }

    /* s: { now, td, lin, level (dB), loud, p: yin result, hz, old: spectrum just before now } · want: keys that may come now */
    function tick(s, want) {
      const f = rise(s.td), past = flux.slice(-24, -1), usual = past.length ? past.slice().sort((a, b) => a - b)[past.length >> 1] : 0;
      flux.push(f); if (flux.length > 40) flux.shift();
      const jump = s.level - s.low;
      const on = s.loud && flux.length > 3 && f > Math.max(1.1, 2.6 * usual + .5) && s.now - lastOn > 130;
      if (on) {
        if (ev) finish(s, want); // the next strike came first: settle the one before with what was heard
        lastOn = s.now; api.strikes++;
        ev = { t: s.now - 30, at: s.now, base: s.old, was: ring, rest: [ring, ring2].filter((x) => x != null), strong: jump > 4, votes: [], spec: new Map(), odd: 0, oct: null };
        drift = null;
        return;
      }
      if (ev) listen(s, want);
      else if (s.loud && s.p && s.p.ap < .12 && ring != null) { // a new pitch without a clear strike (a very soft legato)
        const m = k.key(s.p.f, s.lin, s.hz);
        if (m !== ring && Math.abs(m - ring) % 12 && want.includes(m)) { driftN = m === drift ? driftN + 1 : 1; drift = m; if (driftN >= 4) { ring = m; drift = null; api.strikes++; api.on({ t: s.now - 120, m, strong: false }); } }
        else drift = null;
      }
      if (!s.loud && s.level < s.floor - 8 && !ev) ring = null;
    }

    function listen(s, want) {
      const dt = s.now - ev.at;
      if (dt < 40) return;
      if (dt > 620) return finish(s, want);
      const fresh = new Float32Array(s.lin.length);
      for (let i = 0; i < fresh.length; i++) { const v = s.lin[i] - ev.base[i]; fresh[i] = v > 0 ? v : 0; }
      // 1 · pitch tracking: quick, and sure when one note stands out
      if (s.loud && s.p && s.p.ap < .2) {
        const m = k.key(s.p.f, fresh, s.hz);
        ev.votes.push(m);
        const same = ev.votes.slice(-2);
        if (same.length === 2 && same[0] === same[1]) {
          if (m !== ev.was || (ev.strong && ev.votes.length >= 3)) {
            const t = want.find((w) => w !== m && Math.abs(w - m) % 12 === 0);
            if (want.includes(m)) return done(m);
            if (t == null) { if (ev.votes.length >= 3 && ev.votes[ev.votes.length - 3] === m && (!ev.rest.length || dt > 130 && real(m, fresh, s.hz))) return done(m); }
            else { // an octave off is usually the ear's mistake, not yours: wait, then compare the two in the spectrum
              if (dt > 260) { const lt = k.bandMax(fresh, k.fOf(t), 35, s.hz), lm = k.bandMax(fresh, k.fOf(m), 35, s.hz); return done((m > t ? lt > lm * .25 : lm < lt * .25) ? t : m); }
            }
          }
        }
      } else ev.votes.push(null);
      // 2 · notes ringing together: look for the expected key among what is new
      if (dt < 140) return;
      let ref = 0;
      for (let i = Math.floor(60 / s.hz); i < fresh.length; i++) if (fresh[i] > ref) ref = fresh[i];
      if (!(ref > 0)) return;
      for (const w of want) {
        if (w === ev.was) continue;
        const f0 = k.fOf(w), own = Math.max(k.peakAt(fresh, f0, 35, s.hz), f0 < 150 ? Math.min(k.peakAt(fresh, 2 * f0, 30, s.hz), k.peakAt(fresh, 3 * f0, 30, s.hz)) : 0);
        const c = own > ref * .3 && k.strange(fresh, ref, ev.rest.some((r) => OVER.includes(w - r)) ? [f0] : [f0].concat(ev.rest.map(k.fOf)), s.hz) == null ? (ev.spec.get(w) || 0) + 1 : 0;
        ev.spec.set(w, c);
        if (c >= 3) return done(w);
      }
      const other = k.strange(fresh, ref, want.concat(ev.rest).map(k.fOf), s.hz);
      ev.odd = other != null && other === ev.oct ? ev.odd + 1 : 1; ev.oct = other;
      if (other != null && ev.odd >= 5 && dt > 250) return done(other);
    }
    /* Two notes together can read as one much lower note that nobody played. A real key has its own row of overtones. */
    function real(m, sp, hz) {
      const f = k.fOf(m); let top = 0, n = 0, all = 0;
      const hs = [1, 2, 3, 4, 5, 6, 7].filter((h) => h * f < 4500).map((h) => k.peakAt(sp, h * f, 30, hz));
      hs.forEach((v) => { top = Math.max(top, v); });
      hs.slice(0, 5).forEach((v) => { all++; if (v > top * .04) n++; });
      return n >= Math.min(all, 4) && (m >= 50 ? hs[0] > top * .15 : true);
    }
    function finish(s, want) { // out of time: the reading seen most, if it was seen at least twice
      const c = {}, hz = s.hz, last = s.lin.map((v, i) => Math.max(0, v - ev.base[i])); let best = null;
      ev.votes.forEach((m) => { if (m != null && m !== ev.was && (want.includes(m) || real(m, last, hz))) { c[m] = (c[m] || 0) + 1; if (best == null || c[m] > c[best]) best = m; } });
      done(best != null && c[best] >= 2 ? best : null);
    }
    return api;
  }

  const model = { LEVELS, TOP, UP, DOWN, RUN, SHARP_ON, move, setting, bar, note, midi, windowFor, blank, clean, Ear };
  root.PLGame = model;
  if (typeof module !== 'undefined') { module.exports = model; return; }

  /* ═══════════════ GAME ═══════════════
   * kit comes from index.html: { data, save, view, home, self, answer, MIC, micStart, midiState, connectMidi, eq, isDead, weak,
   *   plainName } and for the ear { fftK, key, fOf, bandMax, peakAt, strange } */
  const LENGTH = 50;        // seconds of music in a round
  const LEAD = 4;           // beats before the first note
  const QUIET = 5;          // notes missed in a row with no sound at all: stop and ask
  const U = 8;              // half the gap between two staff lines
  const PXB = 84;           // distance between two beats
  const HITX = 116, CLEFX = 76;

  model.mount = function (kit) {
    const $ = (s) => document.querySelector(s);
    const G = () => { const d = kit.data(); return d.game || (d.game = blank()); }; // empty again after the lab's own reset
    kit.data().game = clean(kit.data().game);
    let R = null, raf = 0, view = 'off', ear = null, size = null;
    const shell = document.querySelector('#app').classList;
    const alone = (on) => { ['focus-mode', 'score-only'].forEach((c) => shell.toggle(c, on)); if (window.paceAmbient && window.paceAmbient.hush) window.paceAmbient.hush(on); };
    const ready = () => (G().input === 'mic' ? kit.MIC.state === 'ok' : kit.midiState() === 'ok');
    const nm = (n) => n.L + (n.a > 0 ? '♯' : n.a < 0 ? '♭' : '') + n.o;
    const levelNo = (p) => Math.floor(p) + 1;
    const ladder = (p) => `<span class="ms-ladder" aria-hidden="true">${LEVELS.map((_, i) => `<i style="--f:${clamp(p - i, 0, 1) * 100}%"></i>`).join('')}</span>`;

    /* ── Before a round: is something listening? ── */
    function open() {
      stop(); view = 'gate';
      const g = G();
      alone(true);
      if (g.input === 'mic' && kit.MIC.state === 'off') kit.micStart();
      if (ready()) return begin();
      gate();
    }
    function gate() {
      const g = G(), mic = g.input === 'mic', st = kit.MIC.state;
      const head = mic ? { asking: 'Allow the microphone', blocked: 'The microphone is blocked', unsupported: 'This browser can’t use the microphone', missing: 'No microphone found' }[st] || 'The microphone is off'
        : kit.midiState() === 'asking' ? 'Looking for your keyboard' : 'No MIDI keyboard connected';
      const body = mic ? { asking: 'Your browser is asking at the top of the window. The sound stays on this computer.',
        blocked: 'Click the icon to the left of the address, set Microphone to Allow, then try again. If it still fails, check that Windows lets Chrome use the microphone.',
        unsupported: 'Use Chrome or Edge, or plug your keyboard in by USB.', missing: 'Plug one in or switch it on, then try again.' }[st] || 'The game listens to your piano to check each note.'
        : 'Plug it in by USB and switch it on. The browser may ask for permission.';
      kit.view(`<section class="ms-gate">
        <h2>${head}</h2><p>${body}</p>
        <div class="row">
          ${mic ? (st === 'asking' || st === 'unsupported' ? '' : '<button class="btn primary" data-ms="mic">TRY THE MICROPHONE</button>') + '<button class="btn" data-ms="midi">USE A MIDI KEYBOARD</button>'
            : `<button class="btn primary" data-ms="midi">CONNECT</button><button class="btn" data-ms="mic">USE THE MICROPHONE</button>`}
          <button class="btn" data-ms="self">PRACTICE WITHOUT EITHER</button>
          <button class="btn" data-ms="quit">BACK <span class="kbd">ESC</span></button>
        </div>
        <p class="ms-note">Practicing without either opens the lab’s levels in self-check: no moving score, you mark yourself.</p>
      </section>`);
    }
    /* the microphone or the MIDI keyboard changed state */
    function chrome() {
      if (view === 'gate') { if (ready()) begin(); else gate(); } else if (view === 'play' && !ready()) { stop(); view = 'gate'; gate(); }
    }

    /* ── A round ── */
    function begin() {
      const g = G(), p = g.p, clef = LEVELS[Math.floor(p)].clef, set = setting(p, clef);
      R = { clef, p, from: p, bpm: set.bpm, beat: -LEAD, notes: [], bars: 0, st: { d: null }, end: null, played: 0, hit: 0, wrong: 0, miss: 0, unsure: 0, ontime: 0, streak: 0, best: 0, offs: [],
        say: '', cls: '', pause: '', last: performance.now(), lag: g.lag[g.input], input: g.input, mark: null, heard: 0 };
      fill();
      view = 'play'; alone(true); window.scrollTo(0, 0);
      ear = Ear(kit); ear.on = struck;
      kit.view(`<section class="ms">
        <div class="ms-bar">
          <span><b id="ms-level"></b><span id="ms-ladder"></span><small id="ms-text"></small></span>
          <span class="ms-right"><span>TEMPO <b id="ms-bpm"></b></span><span>IN A ROW <b id="ms-streak"></b></span>
          <button class="btn sm" data-ms="pause" id="ms-pause">PAUSE <span class="kbd">SPACE</span></button><button class="btn sm" data-ms="quit">LEAVE <span class="kbd">ESC</span></button></span>
        </div>
        <div class="ms-stage" id="ms-stage"></div>
        <div class="ms-left" aria-hidden="true"><i id="ms-left"></i></div>
        <div class="ms-say" id="ms-say"></div>
        <div class="ms-foot" id="ms-foot"></div>
      </section>`);
      layout(); hud(); frame(performance.now());
    }
    function fill() { // keep enough music ahead of the screen
      const set = setting(R.p, R.clef);
      while (R.end == null && R.bars * 4 < R.beat + 20) {
        if (R.played > LENGTH && R.bars * 4 > R.beat + (size ? size.ahead : 4)) { R.end = R.bars * 4; break; }
        R.notes.push(...bar(set.level, R.bars * 4, R.st, (n) => kit.weak(nm(n)), kit.isDead).map((n) => Object.assign(n, { clef: R.clef, s: R.clef === 'grand' ? n.s : R.clef[0] })));
        R.bars++;
      }
    }

    /* ── Drawing: one group slides; each note is redrawn only when its state changes ── */
    const GEO = () => {
      const grand = R.clef === 'grand', tTop = 6 * U, bTop = grand ? tTop + 15 * U : tTop, showT = R.clef !== 'bass', showB = R.clef !== 'treble';
      // room for the lowest notes, then a row for the names
      const low = Math.min(...LEVELS.filter((l) => l.clef === R.clef).map((l) => l.lo));
      const yOf = (d, s) => (s === 't' ? tTop + (38 - d) * U : bTop + (26 - d) * U);
      const bottom = Math.max((showB ? bTop : tTop) + 12 * U, yOf(low, showB ? 'b' : 't') + 3 * U);
      return { grand, tTop, bTop, showT, showB, yOf, bottom, h: bottom + 24 };
    };
    function layout() {
      const box = $('#ms-stage'); if (!box) return;
      const g = GEO(), w = box.clientWidth, k = clamp(Math.min(innerHeight * .56 / g.h, w / 560), .84, 2.1), W = w / k;
      size = { W, k, g, ahead: (W - HITX) / PXB };
      const five = (t) => [0, 1, 2, 3, 4].map((i) => `<line x1="10" x2="${W}" y1="${t + i * 2 * U}" y2="${t + i * 2 * U}"/>`).join('');
      const top = (g.showT ? g.tTop : g.bTop) - 20, bot = (g.showB ? g.bTop : g.tTop) + 8 * U + 20;
      box.innerHTML = `<svg class="staff ms-svg" viewBox="0 0 ${W} ${g.h}" width="${w}" height="${g.h * k}" role="img" aria-label="Moving sheet music">
        <defs><clipPath id="ms-clip"><rect x="${CLEFX}" y="0" width="${W}" height="${g.h}"/></clipPath></defs>
        ${g.showT ? five(g.tTop) + `<text class="clef" x="14" y="${g.tTop + 9.3 * U}" font-size="${10 * U}">𝄞</text>` : ''}
        ${g.showB ? five(g.bTop) + `<text class="clef" x="16" y="${g.bTop + 6.3 * U}" font-size="${6.2 * U}">𝄢</text>` : ''}
        ${g.grand ? `<line x1="10" x2="10" y1="${g.tTop}" y2="${g.bTop + 8 * U}"/>` : ''}
        <g id="ms-hit"><line class="ms-line" x1="${HITX}" x2="${HITX}" y1="${top}" y2="${bot}"/><path class="ms-tick" d="M${HITX - 5} ${top - 7}h10l-5 7z"/></g>
        <g clip-path="url(#ms-clip)"><g id="ms-run"></g></g></svg>`;
      R.notes.forEach((n) => { n.el = null; });
    }
    function noteSvg(n) {
      const g = size.g, x = n.beat * PXB, y = g.yOf(n.d, n.s), rx = 1.2 * U, ry = .85 * U, [lo, hi] = n.s === 't' ? [30, 38] : [18, 26];
      let s = '';
      for (let d = lo - 2; d >= n.d; d -= 2) s += `<line x1="${x - rx - 5}" x2="${x + rx + 5}" y1="${g.yOf(d, n.s)}" y2="${g.yOf(d, n.s)}"/>`;
      for (let d = hi + 2; d <= n.d; d += 2) s += `<line x1="${x - rx - 5}" x2="${x + rx + 5}" y1="${g.yOf(d, n.s)}" y2="${g.yOf(d, n.s)}"/>`;
      if (n.sign) s += `<text class="acc" x="${x - rx - 9}" y="${y + 1.2 * U}" font-size="${3.4 * U}" text-anchor="middle">${n.sign}</text>`;
      const open = n.len === 2;
      s += `<ellipse class="${open ? 'ms-open' : ''}" cx="${x}" cy="${y}" rx="${open ? rx - 1 : rx}" ry="${open ? ry - 1 : ry}" transform="rotate(-20 ${x} ${y})"/>`;
      if (n.len === 1.5) s += `<circle cx="${x + rx + 6}" cy="${y - (n.d % 2 ? 0 : U / 2)}" r="2.4"/>`;
      const up = n.d < (n.s === 't' ? 34 : 22), sx = up ? x + rx - 1 : x - rx + 1, ty = up ? y - 7 * U : y + 7 * U;
      s += `<line class="ms-stem" x1="${sx}" x2="${sx}" y1="${y}" y2="${ty}"/>`;
      if (n.len === .5) s += `<path class="ms-flag" d="${up ? `M${sx} ${ty}c1 9 11 11 8 25 0-9-4-13-8-14z` : `M${sx} ${ty}c1-9 11-11 8-25 0 9-4 13-8 14z`}"/>`;
      if (n.state !== 'todo') s += `<text class="nm" x="${x}" y="${g.bottom + 15}" text-anchor="middle">${{ wrong: '✕ ', missed: '– ', unsure: '? ' }[n.state] || ''}${nm(n)}</text>`;
      return s;
    }
    const CLS = { todo: '', hit: 'done', wrong: 'bad', missed: 'ms-missed', unsure: 'todo' };
    function paint() {
      const run = $('#ms-run'); if (!run) return;
      const from = R.beat - 3, to = R.beat + size.ahead + 1;
      R.notes.forEach((n) => {
        const see = n.beat > from && n.beat < to;
        if (see && !n.el) { n.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.drawn = null; run.appendChild(n.el); } else if (!see && n.el) { n.el.remove(); n.el = null; }
        if (n.el && n.drawn !== n.state) { n.el.setAttribute('class', 'it ' + CLS[n.state]); n.el.innerHTML = noteSvg(n); n.drawn = n.state; }
      });
      for (let b = Math.max(1, Math.ceil(from / 4)); b * 4 < to && (R.end == null || b * 4 <= R.end); b++) if (b * 4 > from) bars(run, b);
      run.setAttribute('transform', `translate(${HITX - R.beat * PXB} 0)`);
    }
    function bars(run, b) {
      const id = 'ms-b' + b; if (document.getElementById(id)) return;
      const g = size.g, x = b * 4 * PXB - PXB * .36, el = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      el.id = id; el.setAttribute('class', 'ms-barline'); el.setAttribute('x1', x); el.setAttribute('x2', x);
      el.setAttribute('y1', g.showT ? g.tTop : g.bTop); el.setAttribute('y2', (g.showB ? g.bTop : g.tTop) + 8 * U); run.appendChild(el);
    }

    /* ── Time ── */
    function frame(now) {
      if (view !== 'play') return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.1, (now - R.last) / 1000); R.last = now;
      if (R.pause) return;
      const want = setting(R.p, R.clef).bpm;
      R.bpm += (want - R.bpm) * Math.min(1, dt * 1.2); // the tempo drifts, it never jumps
      R.beat += dt * R.bpm / 60; if (R.beat > 0) R.played += dt;
      judgeMissed(now); if (view !== 'play') return;
      fill(); paint(); meter();
      if (R.end != null && R.notes.every((n) => n.state !== 'todo')) { R.endAt = R.endAt || now; if (now - R.endAt > 900) finish(); }
    }
    const beatAt = (t) => R.beat - ((R.last - t) / 1000) * R.bpm / 60;
    const secs = (n, t) => (beatAt(t) - n.beat) * 60 / R.bpm - R.lag; // > 0: late

    function judgeMissed(now) {
      const w = windowFor(R.bpm);
      for (const n of R.notes) {
        if (n.state !== 'todo') continue;
        const late = secs(n, now);
        if (late < w) break;
        // a strike inside the window may still be waiting for its pitch
        if (ear && ear.pending && Math.abs(secs(n, ear.pending.t)) < w && late < w + .7) break;
        settle(n, n.unsure ? 'unsure' : 'missed', null);
        if (view !== 'play' || R.pause) return;
      }
    }
    /* keys that could be meant at time t, nearest first */
    const near = (t) => { const w = windowFor(R.bpm); return R.notes.filter((n) => n.state === 'todo' && Math.abs(secs(n, t)) < w).sort((a, b) => Math.abs(secs(a, t)) - Math.abs(secs(b, t))); };

    function struck(e) {
      if (view !== 'play' || R.pause) return;
      R.heard++;
      const list = near(e.t), now = e.t;
      if (e.m == null) { const n = list[0]; if (n) n.unsure = true; return; }
      const n = list.find((x) => kit.eq(x.m, e.m));
      if (n) {
        const off = secs(n, now);
        R.offs.push(off + R.lag);
        if (R.offs.length >= 5) { const s = R.offs.slice(-15).sort((a, b) => a - b), mid = s[s.length >> 1], lim = R.input === 'mic' ? [-.05, .25] : [-.1, .1]; R.lag += (clamp(mid, lim[0], lim[1]) - R.lag) * .25; }
        return settle(n, 'hit', e.m, off);
      }
      const last = R.hitLast;
      if (last && kit.eq(last.m, e.m) && now - last.t < 900 && !e.strong) return; // the note before, still ringing
      const gone = R.notes.find((x) => x.state === 'missed' && kit.eq(x.m, e.m) && secs(x, now) < 1.2);
      if (gone) return say(`${nm(gone)} came too late`, 'bad'); // already counted: don't charge the next note for it
      if (list[0]) settle(list[0], 'wrong', e.m);
      else if (R.beat > -1) say(`Heard ${kit.plainName(e.m)} between notes`, '');
    }
    function settle(n, state, heard, off) {
      const before = R.p;
      n.state = state; n.undo = before; n.lv = levelNo(before); n.heard = state === 'wrong' ? kit.plainName(heard) : '';
      if (state === 'hit') {
        R.hit++; R.streak++; R.best = Math.max(R.best, R.streak); R.p = move(R.p, true, R.streak); R.hitLast = { m: heard, t: performance.now() };
        const on = Math.abs(off) <= SHARP_ON; if (on) R.ontime++;
        n.off = off;
        say(`${nm(n)} · ${on ? 'on time' : off < 0 ? 'a little early' : 'a little late'}`, 'good'); blink('ok');
      } else if (state === 'unsure') { R.unsure++; say(`Heard something for ${nm(n)}, not clearly. Not counted`, ''); } else {
        R[state === 'wrong' ? 'wrong' : 'miss']++; R.streak = 0; R.p = move(R.p, false, 0);
        if (state === 'wrong') R.hitLast = { m: heard, t: performance.now() };
        say(state === 'wrong' ? `Heard ${kit.plainName(heard)}. The note was ${nm(n)}` : `Missed ${nm(n)}`, 'bad'); blink('no');
      }
      if (state === 'wrong' || state === 'missed') { // nothing heard at all: a problem with the sound, not with you
        const tail = R.notes.filter((x) => x.state !== 'todo').slice(-QUIET);
        if (R.heardAt !== R.heard) { R.heardAt = R.heard; R.quiet = 0; }
        R.quiet = state === 'missed' ? (R.quiet || 0) + 1 : 0;
        if (R.quiet >= QUIET && tail.length === QUIET) {
          R.p = tail[0].undo; R.miss -= QUIET; tail.forEach((x) => { x.state = 'unsure'; }); R.quiet = 0;
          hud(); return pause('quiet');
        }
      }
      hud();
    }
    function blink(c) { const el = $('#ms-hit'); if (!el) return; el.setAttribute('class', c); clearTimeout(R.mark); R.mark = setTimeout(() => el.removeAttribute('class'), 220); }
    function say(t, c) { const el = $('#ms-say'); if (el) { el.textContent = t; el.className = 'ms-say ' + c; } }
    function hud() {
      if (!$('#ms-level')) return;
      const i = Math.floor(R.p);
      $('#ms-level').textContent = `LEVEL ${i + 1}`; $('#ms-ladder').innerHTML = ladder(R.p); $('#ms-text').textContent = LEVELS[i].clef === R.clef ? LEVELS[i].text : `${LEVELS[i].text}: from the next round`;
      $('#ms-streak').textContent = R.streak;
    }
    function meter() {
      const b = $('#ms-bpm'), v = String(Math.round(R.bpm)); if (!b) return; if (b.textContent !== v) b.textContent = v;
      $('#ms-left').style.width = clamp(R.played / LENGTH, 0, 1) * 100 + '%';
      if (R.beat < -.2) { const c = Math.ceil(-R.beat); const t = `First note in ${c}`; if ($('#ms-say').textContent !== t) say(t, ''); }
    }

    function pause(why) {
      if (view !== 'play' || R.pause) return;
      R.pause = why || 'you'; say(why === 'quiet' ? 'I can’t hear your piano, so the last notes don’t count.' : 'Paused', why === 'quiet' ? 'bad' : '');
      $('#ms-pause').innerHTML = 'GO ON <span class="kbd">SPACE</span>';
      const mic = R.input === 'mic';
      $('#ms-foot').innerHTML = why !== 'quiet' ? '' : mic
        ? `<p>Play a key: HEARING should show it. If not, raise the sensitivity or move the microphone closer.</p><div class="row"><label class="check">SENSITIVITY <input type="range" id="micsens" min="1" max="5" step="1" value="${kit.data().micSens || 3}"></label><div class="micline" id="miclive"></div></div>`
        : '<p>Check that the keyboard is switched on and the cable is in.</p>';
    }
    function resume() {
      if (!R || !R.pause) return;
      const next = R.notes.find((n) => n.state === 'todo');
      if (next) R.beat = Math.min(R.beat, next.beat - 3); // a run-up
      R.pause = ''; R.last = performance.now(); $('#ms-foot').innerHTML = ''; $('#ms-pause').innerHTML = 'PAUSE <span class="kbd">SPACE</span>'; say('', ''); ear.reset();
    }
    function stop() { cancelAnimationFrame(raf); if (R) { clearTimeout(R.mark); } ear = null; }
    /* answers go into the saved data and the answer history once, when the round ends or is left */
    function keep() {
      const g = G(), done = R.notes.filter((n) => (n.state === 'hit' || n.state === 'wrong' || n.state === 'missed')), n = done.length;
      if (!n || R.kept) return;
      R.kept = true;
      done.forEach((x) => kit.answer(nm(x), x.state, x.heard, `SCORE L${x.lv} ${R.input}`));
      g.p = R.p; g.best = Math.max(g.best, levelNo(R.p)); g.lag[R.input] = R.lag;
      g.rounds.push({ t: Date.now(), from: +R.from.toFixed(2), to: +R.p.toFixed(2), hit: R.hit, wrong: R.wrong, miss: R.miss, unsure: R.unsure, streak: R.best });
      g.rounds = g.rounds.slice(-300);
      kit.save();
    }

    function finish() {
      stop(); keep();
      const n = R.hit + R.wrong + R.miss, pct = n ? Math.round(R.hit / n * 100) : null, a = levelNo(R.from), b = levelNo(R.p), part = R.p - R.from;
      view = 'result';
      const slips = {};
      R.notes.forEach((x) => { if (x.state === 'wrong' || x.state === 'missed') slips[nm(x)] = (slips[nm(x)] || 0) + 1; });
      const list = Object.entries(slips).sort((x, y) => y[1] - x[1]).slice(0, 8);
      const head = n === 0 ? 'Nothing to count this time' : b > a ? `Up to level ${b}` : b < a ? `Back to level ${b}` : part >= 0 ? `Level ${b}, moving up` : `Level ${b}, a step back`;
      kit.view(`<section class="ms-result">
        <h2>${head}</h2>
        <p>${LEVELS[b - 1].text}. ${b > a ? 'The next round is harder.' : b < a ? 'The next round is easier.' : part >= 0 ? 'Keep going to reach the next one.' : 'The next round starts a little easier.'}</p>
        ${ladder(R.p)}
        <dl><div><dt>Right</dt><dd>${pct == null ? '—' : pct + '%'}</dd></div><div><dt>On time</dt><dd>${R.hit ? Math.round(R.ontime / R.hit * 100) + '%' : '—'}</dd></div><div><dt>Wrong</dt><dd>${R.wrong}</dd></div><div><dt>Missed</dt><dd>${R.miss}</dd></div><div><dt>Best in a row</dt><dd>${R.best}</dd></div></dl>
        <p class="ms-note">${list.length ? 'Coming back more often: ' + list.map(([x, c]) => `<span class="chip">${x}${c > 1 ? `<small>×${c}</small>` : ''}</span>`).join('') : n ? 'No note to go over.' : ''}</p>
        ${R.unsure ? `<p class="ms-note">${R.unsure} note${R.unsure > 1 ? 's were' : ' was'} not counted, because the sound wasn’t clear.</p>` : ''}
        <div class="row"><button class="btn primary" data-ms="open" id="ms-again">PLAY AGAIN <span class="kbd">ENTER</span></button><button class="btn" data-ms="quit">BACK TO THE LAB <span class="kbd">ESC</span></button></div>
      </section>`);
    }
    function quit() {
      if (view === 'play') { stop(); keep(); }
      stop(); view = 'off'; R = null; alone(false); kit.home();
    }

    /* ── What the page calls ── */
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ms]'); if (!b) return;
      const w = b.dataset.ms; b.blur();
      if (w === 'open') open();
      else if (w === 'quit') quit();
      else if (w === 'pause') (R.pause ? resume : pause)();
      else if (w === 'mic') { G().input = 'mic'; kit.save(); if (kit.MIC.state !== 'ok') kit.micStart(); chrome(); } else if (w === 'midi') { G().input = 'midi'; kit.save(); if (kit.midiState() !== 'ok') kit.connectMidi(); chrome(); } else if (w === 'self') { view = 'off'; alone(false); kit.self(); }
    });
    window.addEventListener('resize', () => { if (view === 'play') { layout(); paint(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    window.addEventListener('pagehide', () => { if (view === 'play') keep(); });

    return {
      open, chrome,
      get on() { return view !== 'off'; },
      get state() { return { view, R, ear, size }; }, // tests
      /* every 25 ms while the microphone is open */
      mic(s) { if (view === 'play' && !R.pause && R.input === 'mic' && ear) ear.tick(s, near(ear.pending ? ear.pending.t : s.now).map((n) => n.m)); },
      midi(m) { if (view === 'play' && !R.pause && R.input === 'midi') struck({ t: performance.now(), m, strong: true }); },
      key(e) {
        if (e.key === 'Escape') quit();
        else if (e.key === ' ' && view === 'play') { e.preventDefault(); if (!e.repeat) (R.pause ? resume : pause)(); } else if (e.key === 'Enter' && view === 'result' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); open(); }
      },
      /* the card on the lab's first page */
      card() {
        const g = G(), i = Math.floor(g.p), last = g.rounds[g.rounds.length - 1], n = last ? last.hit + last.wrong + last.miss : 0;
        return `<section class="grid ms-card"><div class="cell">
          <h3>Moving score</h3>
          <p class="sub">The sheet music slides from right to left. Play each note on your piano when it reaches the line; the microphone checks it. It gets harder as you play well and easier when you slip. About a minute a round.</p>
          <div class="row" style="margin-top:16px"><button class="btn primary" data-ms="open">PLAY · LEVEL ${i + 1}</button></div>
        </div><div class="cell">
          <div class="kv"><span>LEVEL</span><b>${i + 1} / ${LEVELS.length}</b></div>
          ${ladder(g.p)}
          <p class="sub" style="margin:8px 0 10px">${LEVELS[i].text}</p>
          <div class="kv"><span>LAST ROUND</span><b>${last ? Math.round(last.hit / Math.max(1, n) * 100) + '% RIGHT' : '—'}</b></div>
          <div class="kv"><span>HIGHEST LEVEL · ROUNDS</span><b>${g.rounds.length ? g.best : '—'} · ${g.rounds.length}</b></div>
        </div></section>`;
      }
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
