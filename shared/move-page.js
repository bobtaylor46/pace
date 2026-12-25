/* PACE // MOVE, receiving side (shared/move.html, opened by the hub's MOVE MY PROGRESS button: see move.js).
 * Nothing is written before the user presses the button. If a write fails, everything already here is put back. */
(function () {
  'use strict';
  var M = window.PaceMove, $ = function (s) { return document.querySelector(s); }, box = $('#mv');
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var inbox = null, rows = [], before = null, added = [];

  function page(title, body) { box.innerHTML = '<h1>' + title + '</h1>' + body; }
  function look(lab, text) { // { line, last } in the lab's own terms
    if (text == null) return { line: 'Nothing saved', last: 0 };
    try {
      var s = lab.summarize(JSON.parse(text));
      return { last: s.last || 0, line: (s.last ? 'Last used ' + new Date(s.last).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not used yet'), more: s.stats.slice(0, 2).map(function (x) { return x[1] + ' ' + String(x[0]).toLowerCase(); }).join(' · ') };
    } catch (e) { return { line: 'Saved', last: 0 }; }
  }

  function show() {
    var labs = window.PACE_LABS.filter(function (l) { return l.key in inbox.saved; });
    rows = labs.map(function (l) {
      var now = localStorage.getItem(l.key), a = look(l, inbox.saved[l.key]), b = look(l, now);
      var clash = now != null && now !== inbox.saved[l.key];
      return { lab: l, a: a, b: b, clash: clash && (b.last > 0 || (a.last === 0 && b.last === 0)), take: !clash || a.last >= b.last };
    });
    if (!Object.keys(inbox.saved).length) { page('Nothing to move.', '<p>The PACE you came from has no saved progress in this browser. If you normally use another browser, open PACE there and try again.</p>'); return; }
    var cell = function (x) { return esc(x.line) + (x.more ? '<small>' + esc(x.more) + '</small>' : ''); };
    page('Bring your progress here', '<p>This is what PACE saved while you opened it as a file. Nothing is copied until you press the button, and the original stays where it is.</p>' +
      '<table><thead><tr><th>Lab</th><th>Coming in</th><th>Already here</th></tr></thead><tbody>' + rows.map(function (r, i) {
        var pick = function (v, x) { return '<label><input type="radio" name="r' + i + '" value="' + v + '" ' + (r.take === (v === 'in') ? 'checked' : '') + '><span>' + cell(x) + '</span></label>'; };
        return '<tr><th scope="row">' + esc(r.lab.name) + '</th><td>' + (r.clash ? pick('in', r.a) : cell(r.a)) + '</td><td>' + (r.clash ? pick('here', r.b) : '<small>' + (r.take && localStorage.getItem(r.lab.key) === inbox.saved[r.lab.key] ? 'The same' : 'Nothing yet') + '</small>') + '</td></tr>';
      }).join('') + '</tbody></table>' +
      (rows.some(function (r) { return r.clash; }) ? '<p><b>Some labs have progress in both places.</b> Choose which one to keep; the one used last is selected.</p>' : '') +
      '<p>' + (inbox.images.length ? inbox.images.length + ' DESIGNLAB image' + (inbox.images.length > 1 ? 's' : '') + ' and your' : 'Your') + ' PACE settings (theme, sound) come along.' + (inbox.imagesFailed ? ' <b>DESIGNLAB’s images could not be read, so they stay behind.</b>' : '') + '</p>' +
      (inbox.answers.length ? '<p>Your answer history comes along too: ' + inbox.answers.length.toLocaleString() + ' answer' + (inbox.answers.length > 1 ? 's' : '') + ', added to the history already here.</p>' : '') +
      (inbox.answersFailed ? '<p><b>Your answer history could not be read, so it stays behind.</b></p>' : '') +
      '<div class="acts"><button class="btn btn-primary btn-lg" id="copy" type="button">COPY MY PROGRESS HERE</button></div><p id="err" role="alert"></p>');
    rows.forEach(function (r, i) { document.querySelectorAll('[name="r' + i + '"]').forEach(function (x) { x.onchange = function () { r.take = x.value === 'in'; }; }); });
    $('#copy').onclick = copy;
  }

  function restore() {
    var ids = added;
    added = [];
    if (ids.length) window.PaceLog.remove(ids).catch(function (e) { console.warn('MOVE: the added answers could not be taken out again', e); });
    Object.keys(before).forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(before).forEach(function (k) { if (before[k] != null) localStorage.setItem(k, before[k]); });
  }

  function copy() {
    $('#copy').disabled = true;
    var stay = rows.filter(function (r) { return !r.take; }).map(function (r) { return r.lab.key; });
    var keys = Object.keys(inbox.saved).filter(function (k) { return stay.indexOf(k) < 0; });
    before = {};
    keys.forEach(function (k) { before[k] = localStorage.getItem(k); });
    M.writeImages(inbox.images).then(function () {
      keys.forEach(function (k) { localStorage.setItem(k, inbox.saved[k]); });
      if (keys.some(function (k) { return localStorage.getItem(k) !== inbox.saved[k]; })) throw new Error('the copy does not match');
      return M.readImages();
    }).then(function (im) {
      var have = {};
      im.forEach(function (x) { have[x.id] = 1; });
      if (inbox.images.some(function (x) { return !have[x.id]; })) throw new Error('some images are missing');
      return window.PaceLog.all();
    }).then(function (here) { // the history is only ever added to: an answer already here stays as it is
      var have = {};
      here.forEach(function (x) { have[x.id] = 1; });
      var fresh = inbox.answers.filter(function (x) { return !have[x.id]; });
      return window.PaceLog.write(fresh).then(function () { added = fresh.map(function (x) { return x.id; }); });
    }).then(function () {
      tell('done');
      fetch('/_browser', { method: 'POST', body: /Edg\//.test(navigator.userAgent) ? 'edge' : 'chrome' }).catch(function () {}); // so start-pace.cmd opens this browser
      done(rows.filter(function (r) { return r.take; }).length);
    }).catch(function (e) {
      restore();
      $('#copy').disabled = false;
      $('#err').innerHTML = '<b>Nothing was moved</b> (' + esc(e.message || e) + '). What was here before is back in place. Your progress is still safe in the file version.';
    });
  }

  function done(n) {
    page('You’ve moved.', '<p>' + n + ' lab' + (n === 1 ? '' : 's') + ' copied and checked. The first time SpeakPace needs the microphone here, choose <b>Allow while visiting the site</b>, and the browser remembers it.</p>' +
      '<p>From now on, open PACE by double-clicking <code>start-pace.cmd</code> instead of <code>index.html</code>, and keep its small window open. The old copy is untouched, but new progress is only saved here.</p>' +
      '<div class="acts"><a class="btn btn-primary btn-lg" href="../index.html">OPEN PACE</a><button class="btn btn-ghost btn-lg" id="undo" type="button">UNDO</button></div>');
    $('#undo').onclick = function () { restore(); tell('undone'); show(); };
  }

  function tell(what) { if (window.opener) window.opener.postMessage({ pace: what }, '*'); } // a file has no address to name; nothing private is in it

  window.addEventListener('message', function (e) {
    // a page opened as a file has the origin "null"
    if (inbox || !window.opener || e.source !== window.opener || e.origin !== 'null' || !e.data || e.data.pace !== 'data') return;
    var saved = {};
    Object.keys(e.data.saved || {}).forEach(function (k) { if (M.ours(k) && typeof e.data.saved[k] === 'string') saved[k] = e.data.saved[k]; });
    var logged = (Array.isArray(e.data.answers) ? e.data.answers : []).filter(function (x) { return x && typeof x.id === 'string' && typeof x.t === 'number' && window.PACE_LABS.some(function (l) { return l.id === x.lab; }); });
    inbox = { saved: saved, answers: logged, answersFailed: !!e.data.answersFailed, imagesFailed: !!e.data.imagesFailed, images: (Array.isArray(e.data.images) ? e.data.images : []).filter(function (x) { return x && typeof x.id === 'string' && typeof x.url === 'string'; }) };
    show();
  });
  page('Bring your progress here', '<p>Open PACE the way you did before (as a file, <code>index.html</code> in the PACE folder) and press <b>MOVE MY PROGRESS</b> at the top of the hub.</p>');
  tell('ready');
})();
