/* BODYPACE // DEMOS: a short looping video for each exercise, opened from the DEMO button on its card.
 * Videos live in media/<key>.mp4, where <key> is the exercise name in lowercase letters only
 * ("Bulgarian split squats" -> media/bulgariansplitsquats.mp4). Add a key to VIDEOS once its file is in media/;
 * exercises without a video show no DEMO button.
 * Public: window.BodyDemos = { has(name), open(name, cue), keyOf(name), all() }.
 */
(function () {
  'use strict';
  // Benchmark names that share a ladder or accessory exercise's video.
  const ALIAS = { pistol: 'pistolsquats', superman: 'supermanhold', hollow: 'hollowhold', handstand: 'freestandinghandstand', squat: 'squats' };
  const VIDEOS = new Set([
    'pushups', 'wallpushups', 'inclinepushups', 'chairdips', 'plankshouldertaps', 'squats', 'reverselunges', 'glutebridges',
    'plank', 'sideplank', 'mountainclimbers', 'deadbug', 'crowpose', 'freestandinghandstand', 'wristwarmup'
  ]);
  const VERSION = 1;   // bump when a video file is replaced, so browsers fetch the new one

  const keyOf = (name) => { const k = String(name || '').toLowerCase().replace(/[^a-z]/g, ''); return ALIAS[k] || k; };
  const has = (name) => VIDEOS.has(keyOf(name));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let lastFocus = null;
  function close() {
    const m = document.getElementById('demo-modal');
    if (!m) return;
    m.remove();
    document.removeEventListener('keydown', onKey);
    if (lastFocus) lastFocus.focus();
  }
  function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
  function open(name, cue) {
    close();
    if (!has(name)) return;
    lastFocus = document.activeElement;
    const src = `media/${keyOf(name)}.mp4?v=${VERSION}`;
    const m = document.createElement('div');
    m.id = 'demo-modal';
    m.className = 'demo-modal';
    m.innerHTML = `<div class="demo-card" role="dialog" aria-modal="true" aria-label="${esc(name)} demo">
      <div class="demo-head"><span class="module-tag">DEMO</span><button type="button" class="btn btn-ghost btn-sm" data-demo-close>CLOSE <span class="dim">ESC</span></button></div>
      <h3>${esc(name)}</h3>
      <div class="demo-stage"><video src="${src}" autoplay loop muted playsinline preload="auto"></video></div>
      ${cue ? `<p>${esc(cue)}</p>` : ''}
    </div>`;
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-demo-close]')) close(); });
    const v = m.querySelector('video');
    v.addEventListener('error', () => { v.replaceWith(Object.assign(document.createElement('p'), { className: 'dim demo-missing', textContent: `Video not found: ${src.split('?')[0]}` })); });
    document.body.appendChild(m);
    document.addEventListener('keydown', onKey);
    m.querySelector('[data-demo-close]').focus();
  }

  window.BodyDemos = { has, open, keyOf, all: () => [...VIDEOS] };
})();
