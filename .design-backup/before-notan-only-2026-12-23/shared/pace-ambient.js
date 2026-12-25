/* PACE // AMBIENT: background sound for the hub and every lab, made live with Web Audio (no sound files).
 * Voices: THEME AMBIENCE (a soundscape per PACE theme) and plain focus noises. Settings are shared by all
 * PACE pages (localStorage 'pace.sound', 'pace.sound.voice', 'pace.sound.vol'); the controls are on the hub,
 * in SYSTEM STATUS. Browsers only allow sound after a click or key press, so each page starts it on the first one.
 */
(function () {
  'use strict';
  var KEY = 'pace.sound', VKEY = 'pace.sound.voice', VOLKEY = 'pace.sound.vol';
  var VOICES = [
    ['theme', 'THEME AMBIENCE'], ['white', 'WHITE NOISE'], ['pink', 'PINK NOISE'], ['brown', 'BROWN NOISE'],
    ['rain', 'RAIN'], ['ocean', 'OCEAN WAVES'], ['server', 'SERVER ROOM']
  ];
  var get = function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  var enabled = function () { return get(KEY, 'on') !== 'off'; };
  var voice = function () { var v = get(VKEY, 'theme'); return VOICES.some(function (x) { return x[0] === v; }) ? v : 'theme'; };
  var volume = function () { var v = Number(get(VOLKEY, '30')); return isFinite(v) ? Math.max(0, Math.min(100, v)) : 30; };

  var ctx = null, master = null, cur = null, bufs = {};

  function unlock() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      master.connect(ctx.destination);
    }
    if (enabled()) start();
  }

  function applyVolume(fast) {
    if (!master) return;
    var target = enabled() ? Math.pow(volume() / 100, 1.6) * 0.6 : 0; // curved, and quiet even at 100%
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(target, ctx.currentTime, fast ? 0.05 : 0.6);
  }

  /* ── Building blocks ── */
  function noiseBuf(kind) {
    if (bufs[kind]) return bufs[kind];
    var n = ctx.sampleRate * 6, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = b.getChannelData(ch), b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (var i = 0; i < n; i++) {
        var w = Math.random() * 2 - 1;
        if (kind === 'white') d[i] = w * 0.5;
        else if (kind === 'pink') { // Paul Kellet's filter
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856; b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } // brown
      }
    }
    return (bufs[kind] = b);
  }
  // A voice owns: its own gain (for fading), sources to stop, timers to clear.
  function Voice() { this.out = ctx.createGain(); this.out.gain.value = 0; this.out.connect(master); this.src = []; this.timers = []; }
  Voice.prototype.noise = function (kind, gain, chain) {
    var s = ctx.createBufferSource(); s.buffer = noiseBuf(kind); s.loop = true;
    s.loopStart = Math.random() * 2; // de-sync repeats
    var g = ctx.createGain(); g.gain.value = gain;
    var node = s; (chain || []).forEach(function (f) { node.connect(f); node = f; });
    node.connect(g); g.connect(this.out); s.start(); this.src.push(s);
    return { src: s, gain: g };
  };
  Voice.prototype.filter = function (type, freq, q) { var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; return f; };
  Voice.prototype.lfo = function (param, rate, depth) { // slow wobble on any AudioParam
    var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth;
    o.connect(g).connect(param); o.start(); this.src.push(o);
  };
  // A soft sustained chord: detuned pairs per note through a slowly breathing lowpass.
  Voice.prototype.pad = function (notes, type, gain, cutoff) {
    var f = this.filter('lowpass', cutoff, 2), g = ctx.createGain(); g.gain.value = gain;
    f.connect(g); g.connect(this.out);
    this.lfo(f.frequency, 0.05, cutoff * 0.45);
    this.lfo(g.gain, 0.09, gain * 0.35);
    var self = this;
    notes.forEach(function (hz) {
      [-6, 6].forEach(function (dt) {
        var o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; o.detune.value = dt;
        o.connect(f); o.start(); self.src.push(o);
      });
    });
  };
  // Random short events (drips, chirps, bells), every min–max ms.
  Voice.prototype.every = function (min, max, fn) {
    var self = this;
    (function loop() { self.timers.push(setTimeout(function () { if (ctx.state === 'running') fn(ctx.currentTime); loop(); }, min + Math.random() * (max - min))); })();
  };
  Voice.prototype.blip = function (t, freq, type, vol, len, to) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len + 0.05);
  };
  Voice.prototype.stop = function () {
    var self = this, t = ctx.currentTime;
    this.timers.forEach(clearTimeout);
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, 0.4);
    setTimeout(function () { self.src.forEach(function (s) { try { s.stop(); } catch (e) { /* already stopped */ } }); self.out.disconnect(); }, 2500);
  };

  /* ── Soundscapes ── */
  var BUILD = {
    white: function (v) { v.noise('white', 0.35, [v.filter('lowpass', 9000)]); },
    pink: function (v) { v.noise('pink', 0.9); },
    brown: function (v) { v.noise('brown', 1.1); },
    rain: function (v) {
      v.noise('pink', 0.75, [v.filter('highpass', 500), v.filter('lowpass', 7000)]);
      v.noise('brown', 0.35, [v.filter('lowpass', 300)]); // distant rumble
      v.every(60, 260, function (t) { v.blip(t, 2400 + Math.random() * 2600, 'sine', 0.025 * Math.random(), 0.05, 900); }); // drops
    },
    ocean: function (v) {
      var lp = v.filter('lowpass', 700), n = v.noise('brown', 1.0, [lp]);
      v.lfo(lp.frequency, 0.075, 450);    // waves rolling in and out
      v.lfo(n.gain.gain, 0.075, 0.55);
      v.noise('pink', 0.12, [v.filter('highpass', 2500)]); // spray
    },
    server: function (v) {
      v.noise('brown', 0.8, [v.filter('lowpass', 500)]); // fans
      v.noise('white', 0.03, [v.filter('bandpass', 4200, 3)]); // airflow hiss
      [50, 100, 150].forEach(function (hz, i) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz; g.gain.value = 0.05 / (i + 1); o.connect(g); g.connect(v.out); o.start(); v.src.push(o); });
      v.every(900, 3200, function (t) { for (var k = 0; k < 3; k++) v.blip(t + k * 0.06, 1800 + Math.random() * 1600, 'square', 0.006, 0.03); }); // drive ticks
    },
    // Theme soundscapes
    dark: function (v) { // low, calm control-room drone
      v.pad([55, 82.4, 110], 'sawtooth', 0.05, 380);
      v.noise('brown', 0.45, [v.filter('lowpass', 350)]);
    },
    light: function (v) { // airy, bright pad with a soft breeze
      v.pad([261.6, 329.6, 392, 523.3], 'sine', 0.05, 2400);
      var hp = v.filter('bandpass', 1800, 0.6), n = v.noise('pink', 0.22, [hp]);
      v.lfo(n.gain.gain, 0.05, 0.12);
      v.every(4000, 9000, function (t) { v.blip(t, [1046.5, 1318.5, 1568][Math.floor(Math.random() * 3)], 'sine', 0.02, 2.2); }); // chimes
    },
    neon: function (v) { // cyberpunk city: dark synth pad, rain on glass, far-off traffic hum
      v.pad([73.4, 110, 146.8, 174.6], 'sawtooth', 0.045, 700);
      v.noise('pink', 0.4, [v.filter('highpass', 900), v.filter('lowpass', 6000)]);
      var lp = v.filter('lowpass', 160), n = v.noise('brown', 0.6, [lp]); v.lfo(n.gain.gain, 0.03, 0.3);
      v.every(5000, 12000, function (t) { v.blip(t, 880, 'triangle', 0.012, 1.5, 860); }); // distant sign buzz
    },
    terminal: function (v) { // old computer: CRT whine, fan, data chatter
      v.noise('brown', 0.55, [v.filter('lowpass', 450)]);
      var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 60; g.gain.value = 0.04; o.connect(g); g.connect(v.out); o.start(); v.src.push(o);
      var w = ctx.createOscillator(), wg = ctx.createGain(); w.frequency.value = 15700; wg.gain.value = 0.0025; w.connect(wg); wg.connect(v.out); w.start(); v.src.push(w);
      v.every(300, 1800, function (t) { var n = 2 + Math.floor(Math.random() * 6); for (var k = 0; k < n; k++) v.blip(t + k * 0.045, 600 + Math.random() * 2400, 'square', 0.005, 0.03); });
    },
    midnight: function (v) { // night: deep pad, slow waves, rare bells
      v.pad([65.4, 98, 130.8, 155.6], 'triangle', 0.06, 600);
      var lp = v.filter('lowpass', 500), n = v.noise('brown', 0.6, [lp]); v.lfo(lp.frequency, 0.06, 250); v.lfo(n.gain.gain, 0.06, 0.3);
      v.every(6000, 14000, function (t) { v.blip(t, [523.3, 622.3, 784][Math.floor(Math.random() * 3)], 'sine', 0.018, 3); });
    },
    schematic: function (v) { // an instrument room at night: mains hum through a wall, a slow clock, a rare data chirp
      v.noise('brown', 0.5, [v.filter('lowpass', 260)]);
      [55, 110].forEach(function (hz, i) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz; g.gain.value = 0.022 / (i + 1); o.connect(g); g.connect(v.out); o.start(); v.src.push(o); });
      v.pad([110, 164.8], 'sine', 0.03, 500);
      v.every(1950, 2050, function (t) { v.blip(t, 3200, 'sine', 0.006, 0.02); }); // the clock, once every ~2 s
      v.every(7000, 16000, function (t) { v.blip(t, 1320, 'square', 0.004, 0.05); v.blip(t + 0.08, 1760, 'square', 0.004, 0.05); });
    },
    blueprint: function (v) { BUILD.schematic(v); }
  };

  function start() {
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    var id = voice();
    if (id === 'theme') id = document.documentElement.getAttribute('data-pace-theme') || 'dark';
    if (!BUILD[id]) id = 'dark';
    if (cur && cur.id === id) { applyVolume(); return; }
    if (cur) cur.stop();
    var v = new Voice(); v.id = id;
    BUILD[id](v);
    v.out.gain.setTargetAtTime(1, ctx.currentTime, 0.8); // fade in
    cur = v;
    applyVolume();
  }
  function stop() {
    if (!ctx) return;
    applyVolume(true);
    setTimeout(function () { if (!enabled() && ctx.state === 'running') ctx.suspend(); }, 400);
  }

  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, unlock, { capture: true }); });
  // Another PACE tab changed a setting: follow it
  window.addEventListener('storage', function (e) {
    if (!ctx || [KEY, VKEY, VOLKEY].indexOf(e.key) < 0) return;
    if (enabled()) start(); else stop();
    applyVolume();
  });

  window.paceAmbient = {
    VOICES: VOICES, enabled: enabled, voice: voice, volume: volume, unlock: unlock,
    toggle: function () { set(KEY, enabled() ? 'off' : 'on'); if (!ctx) unlock(); else if (enabled()) start(); else stop(); },
    setVoice: function (v) { set(VKEY, v); unlock(); if (enabled()) start(); },
    setVolume: function (v) { set(VOLKEY, String(v)); applyVolume(true); }
  };
})();
