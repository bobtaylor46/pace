/* PACE // MOVE: copies everything PACE saved while it was opened as a file (file:///…) to its local address
 * (http://127.0.0.1:8765, started by start-pace.cmd), where the browser can remember permissions such as the microphone.
 * Browsers keep a separate storage for each address, so the two pages talk to each other:
 *   hub opened as a file  → opens shared/move.html at the local address and hands it the data
 *   shared/move.html      → shows what is coming, and writes it only when the user presses the button
 * The file's own copy is never changed or deleted. DESIGNLAB's images and every lab's
 * answer history (shared/pace-log.js), both in IndexedDB, go along.
 */
(function () {
  'use strict';
  var HOME = 'http://127.0.0.1:8765';
  var MOVED = 'pace.moved', LATER = 'pace.move.later';
  var labKeys = (window.PACE_LABS || []).map(function (l) { return l.key; });
  // file:// storage is shared by every page opened from this computer, so only PACE's own names are taken
  var ours = function (k) { return k !== MOVED && k !== LATER && (labKeys.indexOf(k) >= 0 || k === 'neuropace_transfer_v1' || /^pace[._]/.test(k)); };

  function images() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('pace-designlab', 1); // same shape as in labs/designlab/js/store.js
      r.onupgradeneeded = function () { r.result.createObjectStore('assets', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function readImages() {
    return images().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction('assets').objectStore('assets').getAll();
        q.onsuccess = function () { d.close(); res(q.result); };
        q.onerror = function () { d.close(); rej(q.error); };
      });
    });
  }
  function writeImages(rows) {
    if (!rows.length) return Promise.resolve();
    return images().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction('assets', 'readwrite'), s = tx.objectStore('assets');
        rows.forEach(function (x) { s.put(x); });
        tx.oncomplete = function () { d.close(); res(); };
        tx.onerror = tx.onabort = function () { d.close(); rej(tx.error); };
      });
    });
  }
  function readAll() {
    var out = {};
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (ours(k)) out[k] = localStorage.getItem(k); }
    return out;
  }

  window.PaceMove = { HOME: HOME, ours: ours, readAll: readAll, readImages: readImages, writeImages: writeImages, bar: bar };

  /* ───────── The bar on the hub, only when PACE is opened as a file ───────── */
  var state = '';
  function bar(hub) {
    if (location.protocol !== 'file:' || !hub) return;
    var old = document.getElementById('move-bar');
    if (old) old.remove();
    var moved = Number(localStorage.getItem(MOVED));
    if (!moved && !state && localStorage.getItem(LATER)) return;
    var el = document.createElement('section');
    el.id = 'move-bar'; el.className = 'move-bar'; el.setAttribute('aria-label', 'Move PACE to its local address');
    var btn = function (id, text, main) { return '<button class="btn ' + (main ? 'btn-primary' : 'btn-ghost') + '" type="button" data-move="' + id + '">' + text + '</button>'; };
    var text = state === 'wait' ? '<b>Opening the local address…</b> Carry on in the tab that opens.'
      : state === 'off' ? '<b>PACE’s local address isn’t running.</b> Double-click <code>start-pace.cmd</code> in the PACE folder, keep its window open, then try again here. If your browser blocked a pop-up, allow it first.'
        : state === 'ready' ? '<b>Ready in the other tab.</b> Check the list there and press the copy button.'
          : moved ? '<b>You moved PACE on ' + new Date(moved).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) + '.</b> This is the old copy: what you do here doesn’t show at the new address.'
            : '<b>Tired of allowing the microphone every time?</b> The browser can’t remember it while PACE is opened as a file. Move to PACE’s local address and your progress comes along.';
    el.innerHTML = '<p role="status">' + text + '</p><div>' + (moved && !state ? btn('open', 'OPEN PACE', 1) + btn('start', 'MOVE AGAIN')
      : btn('start', state === 'off' ? 'TRY AGAIN' : 'MOVE MY PROGRESS', 1) + (state ? '' : btn('later', 'NOT NOW'))) + '</div>';
    el.onclick = function (e) {
      var b = e.target.closest('[data-move]');
      if (!b) return;
      if (b.dataset.move === 'start') start(hub);
      else if (b.dataset.move === 'open') window.open(HOME + '/', '_blank');
      else { localStorage.setItem(LATER, '1'); el.remove(); }
    };
    hub.prepend(el);
  }

  var link = null; // { win, timer }
  function start(hub) {
    if (link) clearTimeout(link.timer);
    var win = window.open(HOME + '/shared/move.html', 'pace-move');
    state = win ? 'wait' : 'off';
    bar(hub);
    if (!win) return;
    link = { win: win, hub: hub, timer: setTimeout(function () { state = 'off'; try { win.close(); } catch (e) { /* already closed */ } link = null; bar(hub); }, 7000) };
  }
  if (location.protocol === 'file:') window.addEventListener('message', function (e) {
    if (!link || e.source !== link.win || e.origin !== HOME || !e.data) return;
    if (e.data.pace === 'ready') {
      clearTimeout(link.timer);
      state = 'ready'; bar(link.hub);
      readImages().then(function (im) { return { images: im }; }, function () { return { images: [], imagesFailed: true }; }).then(function (x) {
        return window.PaceLog.all().then(function (a) { x.answers = a; return x; }, function () { x.answersFailed = true; return x; });
      }).then(function (x) {
        x.pace = 'data'; x.saved = readAll();
        e.source.postMessage(x, HOME);
      });
    } else if (e.data.pace === 'done') {
      localStorage.setItem(MOVED, String(Date.now()));
      state = ''; bar(link.hub);
    } else if (e.data.pace === 'undone') {
      localStorage.removeItem(MOVED);
      state = ''; bar(link.hub);
    }
  });
})();
