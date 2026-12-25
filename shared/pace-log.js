/* PACE // ANSWER LOG: every answer you give in any lab, kept for good. Loaded in <head> by each lab that asks questions.
 * It lives in IndexedDB ('pace-log' → 'answers'), not localStorage: all labs share about 5 MB there, and a full
 * localStorage would stop them saving progress. Labs only write here; nothing they show depends on it.
 *
 * One record per answer:
 *   id    unique, so moving the same history twice never doubles it (shared/move.js)
 *   lab   the lab's id in shared/labs.js
 *   t     when it was answered (epoch ms)
 *   part  the drill, level or topic
 *   ok    right or wrong
 *   ms    time taken, or null when the lab doesn't time it
 *   q     what was asked, as short text ('' if unknown)
 *   a     what was answered, when that says more than ok does
 *   slow  true: right, but over the lab's target time
 *   n     MATHLAB: number in the run
 */
(function () {
  'use strict';
  var opening = null, waiting = [], timer = 0;

  function db() {
    if (!opening) {
      opening = new Promise(function (res, rej) {
        var r = indexedDB.open('pace-log', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('answers', { keyPath: 'id' }).createIndex('lab', 'lab'); };
        r.onsuccess = function () {
          var d = r.result;
          d.onclose = d.onversionchange = function () { d.close(); opening = null; };
          res(d);
        };
        r.onerror = function () { rej(r.error); };
      });
      opening.catch(function () { opening = null; });
    }
    return opening;
  }
  // work(store) may return a request, whose result is passed on once everything is written
  function run(mode, work) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction('answers', mode), q = work(tx.objectStore('answers'));
        tx.oncomplete = function () { res(q && q.result); };
        tx.onerror = tx.onabort = function () { rej(tx.error); };
      });
    });
  }

  function flush() {
    clearTimeout(timer);
    var batch = waiting;
    waiting = [];
    if (!batch.length) return Promise.resolve();
    return run('readwrite', function (s) { batch.forEach(function (x) { s.put(x); }); }).catch(function (e) {
      waiting = batch.concat(waiting); // kept in order, and tried again
      timer = setTimeout(flush, 5000);
      console.warn('PACE: could not save the answer history yet', e);
    });
  }

  var short = function (v, max) { return v == null ? '' : String(v).replace(/\s+/g, ' ').trim().slice(0, max); };

  window.PaceLog = {
    /* add('mathlab', 'L3', true, 2140, '38 + 47', '', { slow: true }) → the record, which put() can correct later */
    add: function (lab, part, ok, ms, q, a, more) {
      var t = Date.now();
      var x = Object.assign({ id: lab + '-' + t + '-' + Math.random().toString(36).slice(2, 7), lab: lab, t: t, part: String(part), ok: !!ok,
        ms: ms == null || !isFinite(ms) ? null : Math.round(ms), q: short(q, 300), a: short(a, 200) }, more);
      this.put([x]);
      return x;
    },
    /* writes whole records; one with the same id is replaced. Never fails: what can't be written is kept and tried again */
    put: function (list) { waiting = waiting.concat(list); return flush(); },
    /* the same, but all or nothing, and it says so when it fails */
    write: function (list) { return run('readwrite', function (s) { list.forEach(function (x) { s.put(x); }); }); },
    all: function (lab) { return flush().then(function () { return run('readonly', function (s) { return lab ? s.index('lab').getAll(lab) : s.getAll(); }); }); },
    count: function (lab) { return flush().then(function () { return run('readonly', function (s) { return lab ? s.index('lab').count(lab) : s.count(); }); }); },
    remove: function (ids) { return run('readwrite', function (s) { ids.forEach(function (id) { s.delete(id); }); }); },
    /* a lab's own reset */
    clear: function (lab) {
      waiting = waiting.filter(function (x) { return x.lab !== lab; });
      return run('readwrite', function (s) {
        s.index('lab').openKeyCursor(IDBKeyRange.only(lab)).onsuccess = function (e) { var c = e.target.result; if (c) { s.delete(c.primaryKey); c.continue(); } };
      }).catch(function (e) { console.warn('PACE: could not clear the answer history', e); });
    }
  };
})();
