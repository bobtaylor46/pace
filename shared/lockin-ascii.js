/* PACE // ASCII RUNNER: on the LOCK IN screen, a runner redrawn in text characters, one frame at a time
 * (12 frames per stride, like a strip of motion photographs), running in place behind the power button.
 * The runner is drawn as a silhouette on a hidden canvas for each frame, then every cell of a character grid
 * takes the character whose density matches that cell's brightness. Frame counter in the corner.
 * A still frame with reduced motion. Removes itself with the LOCK IN screen. */
(function () {
  'use strict';
  const el = document.getElementById('lockin');
  if (!el || !document.documentElement.classList.contains('lockin-open')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLS = 110, ROWS = 40, FRAMES = 12, CW = COLS * 2, CH = Math.round(ROWS * 3.4);
  const RAMP = ' .\'`^,:;-~=+*cxoe#%&@';

  // ── one frame of the stride: a side-on runner facing right, built from thick round-capped limbs
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const rad = (d) => (d * Math.PI) / 180;
  function limb(x, y, len, angDeg) { const a = rad(angDeg); return [x + Math.sin(a) * len, y + Math.cos(a) * len]; }
  function drawRunner(f) {
    const th = (f / FRAMES) * Math.PI * 2;
    g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH);
    const S = CH / 100;                  // body units → pixels
    const hip = [CW * 0.5, CH * 0.5 + Math.cos(th * 2) * 1.6 * S];
    const lean = 14;                     // torso leans forward
    const sh = limb(hip[0], hip[1], -26 * S, -lean); // shoulder, above the hip
    g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
    const seg = (a, b, w, shade) => { g.strokeStyle = `rgb(${shade},${shade},${shade})`; g.lineWidth = w * S; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    // legs: the far one first (dimmer), then the near one
    const leg = (ph, shade) => {
      const thigh = 38 * Math.sin(ph);                                 // swing forward/back
      const knee = 12 + 70 * Math.max(0, Math.sin(ph - Math.PI * 0.35)) ** 1.3; // flexes on the recovery
      const k = limb(hip[0], hip[1], 21 * S, thigh);
      const a = limb(k[0], k[1], 21 * S, thigh - knee);
      const toe = limb(a[0], a[1], 6 * S, thigh - knee + 95);
      seg(hip, k, 9, shade); seg(k, a, 7, shade); seg(a, toe, 5, shade);
    };
    const arm = (ph, shade) => {
      const up = -42 * Math.sin(ph);
      const e = limb(sh[0], sh[1], 14 * S, up - lean * 0.3);
      const hnd = limb(e[0], e[1], 13 * S, up + 85);
      seg(sh, e, 6, shade); seg(e, hnd, 5, shade);
    };
    leg(th + Math.PI, 120); arm(th, 120);
    seg(hip, sh, 11, 255);                                   // torso
    const head = limb(sh[0], sh[1], -10 * S, -lean - 6);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(head[0], head[1], 6.5 * S, 0, Math.PI * 2); g.fill();
    leg(th, 255); arm(th + Math.PI, 255);
    // the track: a ground line and speed marks sliding backwards
    g.fillStyle = 'rgb(90,90,90)'; g.fillRect(0, CH * 0.5 + 44 * S, CW, 1.2 * S);
    for (let i = 0; i < 9; i++) {
      const x = ((i * CW) / 9 - (f / FRAMES) * (CW / 9) * 3 + CW * 4) % CW;
      g.fillRect(x, CH * 0.5 + 48 * S, 9 * S, 1 * S);
    }
  }
  // ── canvas → characters
  const frames = [];
  for (let f = 0; f < FRAMES; f++) {
    drawRunner(f);
    const px = g.getImageData(0, 0, CW, CH).data, out = [];
    for (let r = 0; r < ROWS; r++) {
      let line = '';
      for (let c = 0; c < COLS; c++) {
        // average the cell's pixels
        let sum = 0, n = 0;
        const x0 = Math.floor((c * CW) / COLS), x1 = Math.floor(((c + 1) * CW) / COLS), y0 = Math.floor((r * CH) / ROWS), y1 = Math.floor(((r + 1) * CH) / ROWS);
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { sum += px[(y * CW + x) * 4]; n++; }
        const v = sum / n / 255;
        line += RAMP[Math.min(RAMP.length - 1, Math.floor(v * v * 0.6 * RAMP.length + v * 0.4 * RAMP.length))];
      }
      out.push(line);
    }
    frames.push(out.join('\n'));
  }

  // ── on screen
  const box = document.createElement('div');
  box.className = 'li-ascii';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<pre></pre><span class="li-frame"></span><span class="li-cap">STRIDE // 12 FRAMES</span>';
  el.prepend(box);
  const pre = box.querySelector('pre'), counter = box.querySelector('.li-frame');
  const fit = () => { pre.style.fontSize = `${Math.min(window.innerWidth * 0.94 / (COLS * 0.6), window.innerHeight * 0.8 / ROWS)}px`; };
  fit(); window.addEventListener('resize', fit);
  let f = 4;
  const show = () => { pre.textContent = frames[f]; counter.textContent = `${String(f + 1).padStart(2, '0')}/${FRAMES}`; };
  show();
  if (reduced) return;
  const timer = setInterval(() => {
    if (!el.isConnected || !document.documentElement.classList.contains('lockin-open')) { clearInterval(timer); return; }
    f = (f + 1) % FRAMES; show();
  }, 1000 / 12);
  window.paceAsciiState = () => ({ frame: f, rows: frames[0].split('\n').length, cols: frames[0].split('\n')[0].length }); // for tests
})();
