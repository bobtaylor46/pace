(function (global) {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, durationSec, type = "sine", gainVal = 0.06, delaySec = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delaySec;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  const Sound = {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    tick() {
      tone(540, 0.045, "triangle", 0.04);
    },
    hit() {
      tone(740, 0.065, "sine", 0.055);
    },
    miss() {
      tone(190, 0.13, "sawtooth", 0.045);
    },
    countdown() {
      tone(440, 0.08, "sine", 0.05);
    },
    go() {
      tone(660, 0.11, "sine", 0.065);
    },
    complete() {
      tone(523.25, 0.09, "sine", 0.05, 0);
      tone(659.25, 0.09, "sine", 0.05, 0.08);
      tone(783.99, 0.16, "sine", 0.06, 0.16);
    }
  };

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Audio = Sound;
})(window);
