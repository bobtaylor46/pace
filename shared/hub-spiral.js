/* PACE // SPIRAL GALLERY: every lab at once, as round photos orbiting in a spiral around a headline
 * (opened from ALL LABS in the sidebar). The labs drift outward along the spiral and grow as they go, then come round
 * again from the centre. Scroll or drag to spin it; hover one to stop it and see its name; click one to enter it.
 * Esc, ✕ or a click on the background closes it. Still positions with reduced motion.
 * shared/hub.js calls paceSpiral.open(labs) with [{ id, name, accent, cat, catName, last }]. */
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TURNS = 1.75;
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let view = null, items = [], raf = 0, phase = 0, speed = 0, hover = null, drag = null, opener = null;

  function open(labs) {
    close(true);
    opener = document.activeElement;
    view = document.createElement('div');
    view.className = 'spiral-view';
    view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-label', 'All labs');
    view.innerHTML = `<div class="sp-head tabular"><span>ALL LABS // ${labs.length}</span><button class="sp-close" type="button" data-sp-close aria-label="Close">ESC ✕</button></div>
      <div class="sp-stage">
        <div class="sp-title"><strong>${labs.length} LABS<b>.</b></strong><span class="desc">One per goal. Scroll to spin, click one to enter.</span></div>
        ${labs.map((l, i) => `<a class="sp-item" href="labs/${esc(l.id)}/index.html" style="--accent:${esc(l.accent)}" data-i="${i}">
          <span class="sp-dot" style="background-image:url('shared/img/cat-${esc(l.cat)}.jpg')"></span><span class="sp-label tabular"><b>${esc(l.name)}</b><em>${esc(l.catName)}${l.last ? ' · ' + esc(l.last) : ''}</em></span></a>`).join('')}
      </div>`;
    document.body.appendChild(view);
    document.body.classList.add('cat-lock');
    items = [...view.querySelectorAll('.sp-item')];
    items.forEach((a) => {
      a.addEventListener('pointerenter', () => { hover = a; });
      a.addEventListener('pointerleave', () => { if (hover === a) hover = null; });
      a.addEventListener('focus', () => { if (a.matches(':focus-visible')) hover = a; }); // keyboard focus stops the orbit; the first item's automatic focus does not
      a.addEventListener('blur', () => { if (hover === a) hover = null; });
    });
    view.addEventListener('click', (e) => { if (e.target.closest('[data-sp-close]') || e.target === view || e.target.classList.contains('sp-stage')) close(); });
    view.addEventListener('wheel', (e) => { e.preventDefault(); speed += e.deltaY * 0.00004; kick(); }, { passive: false });
    view.addEventListener('pointerdown', (e) => { if (!e.target.closest('.sp-item, .sp-close')) drag = { x: e.clientX, y: e.clientY, a: null }; });
    view.addEventListener('pointermove', (e) => {
      if (!drag) return;
      // drag around the centre to turn it
      const r = view.getBoundingClientRect(), cx = r.width / 2, cy = r.height / 2;
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      if (drag.a != null) { let da = a - drag.a; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; phase += da / (Math.PI * 2 * TURNS); kick(); }
      drag.a = a;
    });
    view.addEventListener('pointerup', () => { drag = null; });
    requestAnimationFrame(() => view.classList.add('on'));
    (items[0] || view).focus({ preventScroll: true });
    kick();
  }

  function close(instant) {
    if (!view) return;
    const v = view; view = null; items = []; hover = null;
    document.body.classList.remove('cat-lock');
    if (instant || reduced()) v.remove(); else { v.classList.remove('on'); setTimeout(() => v.remove(), 300); }
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  let last = performance.now();
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!view) return;
    const W = view.clientWidth, H = view.clientHeight, n = items.length;
    const rMin = Math.min(W, H) * 0.17, rMax = Math.min(W * 0.5, H * 0.52);
    if (!reduced()) {
      if (!hover && !drag) phase += dt * 0.018;     // the slow orbit
      phase += speed; speed *= Math.pow(0.04, dt);  // scroll spin, easing off
    }
    items.forEach((a, i) => {
      const u = (((i / n + phase) % 1) + 1) % 1;    // 0 = centre, 1 = outer end of the spiral
      const th = u * TURNS * Math.PI * 2 + 0.6;
      const r = rMin + (rMax - rMin) * u;
      const x = W / 2 + Math.cos(th) * r, y = H / 2 + 26 + Math.sin(th) * r * 0.86;
      const s = 34 + 84 * u;
      const fade = Math.min(1, u / 0.08, (1 - u) / 0.1);
      const on = a === hover;
      a.style.transform = `translate(${(x - s / 2).toFixed(1)}px, ${(y - s / 2).toFixed(1)}px)`;
      a.style.width = a.style.height = `${s.toFixed(1)}px`;
      a.style.opacity = Math.max(0, fade).toFixed(2);
      a.style.zIndex = on ? 50 : Math.round(u * 40);
      a.style.filter = u > 0.86 && !on && !reduced() ? `blur(${((u - 0.86) * 12).toFixed(1)}px)` : '';
      a.classList.toggle('on', on);
      a.tabIndex = fade > 0.2 ? 0 : -1;
    });
    kick();
  }

  document.addEventListener('keydown', (e) => { if (view && e.key === 'Escape') { e.stopImmediatePropagation(); close(); } }, true);
  window.paceSpiral = { open, close, state: () => ({ open: !!view, items: items.length, phase: +phase.toFixed(3) }) };
})();
