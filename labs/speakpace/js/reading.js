/* SPEAKPACE // READING ALOUD: follows a reader through a text and tells which words they missed. No screen here (texts.js).
 * SPReading.follow(tokens): tokens = [{ text, w }] as texts.js cuts them, w = the listed word or null.
 *   hear(guesses)   what the microphone wrote for one stretch of speech, best guess first; it is placed on the text
 *   peek(text)      the same for speech still going on: returns how far it gets, changes nothing
 *   help(k)         word k was looked up or shown: it counts as missed, whatever is said next
 *   state(k)        'read' | 'miss' | 'unread' | '' (not judged)
 *   result()        { read, judged, missed: [{ w, heard, helped }] }, one entry per word
 * A character counts when the microphone wrote it, or another one with the same sound (tones aside): it often picks the wrong
 * character for the right sound. Reading a word again repairs it, and starting further on leaves the part before it unjudged.
 */
(function (root) {
  const G = root.SPGrade || (typeof require !== 'undefined' ? require('./speech.js') : null);
  const HAN = /[\u3400-\u9fff]/, NUM = /^[零〇一二三四五六七八九十百千萬億兩幾]+$/;
  const plain = (py) => py.toLowerCase().normalize('NFD').replace(/u\u0308/g, 'v').replace(/[^a-zv'’\s-]/g, '');
  const LEAP = 15, STOP = /[。！？!?\n]/; // a whole sentence, or this many characters in a row, without a sign of them: not read, rather than missed

  let base = null, names = null;
  function table() {
    if (base) return;
    base = new Map(); names = new Set();
    String(root.SP_SOUNDS || '').split(' ').forEach((x) => { const [py, zh] = x.split(':'); if (!zh) return; names.add(py); for (const c of zh) base.set(c, new Set([py])); });
    ['他她它牠祂', '的得地', '那哪', '在再', '做作'].forEach((g) => { const all = new Set(Array.from(g).flatMap((c) => Array.from(base.get(c) || []))); for (const c of g) base.set(c, all); });
  }
  // 'jiéyùn' for 2 characters → ['jie', 'yun']
  function syllables(py, n) {
    const go = (s, k) => {
      s = s.replace(/^['’\s-]+/, '');
      if (!s || !k) return !s && !k ? [] : null;
      for (let len = Math.min(6, s.length); len; len--) { const x = s.slice(0, len); if (!names.has(x)) continue; const rest = go(s.slice(len), k - 1); if (rest) return [x].concat(rest); }
      return null;
    };
    return go(plain(py), n);
  }

  function follow(tokens) {
    table();
    const chars = [], spans = [], own = new Map(); // own: readings of this text's words, on top of the table's main ones
    let line = 0;
    tokens.forEach((t, k) => {
      if (STOP.test(t.text)) line++;
      const zh = Array.from(t.text).filter((c) => HAN.test(c)), from = chars.length;
      const py = t.w && t.w.py && zh.length ? syllables(t.w.py, zh.length) : null;
      zh.forEach((c, i) => { const n = G.norm(c); chars.push({ c: n, k, line }); if (py) { if (!own.has(n)) own.set(n, new Set(base.get(n) || [])); own.get(n).add(py[i]); } });
      spans.push([from, chars.length]);
    });
    const sounds = (c) => own.get(c) || base.get(c) || new Set();
    const same = (a, b) => { if (a === b) return 2; const x = sounds(a); for (const s of sounds(b)) if (x.has(s)) return 1.6; return 0; };
    const got = new Array(chars.length).fill(false), as = new Array(chars.length).fill(''), helped = new Set();
    let front = 0; // the first character not reached yet

    // Best place for a stretch of speech near the front. Everything heard must be placed or dropped; the text may start and end anywhere.
    function place(text) {
      const h = Array.from(G.norm(text)).filter((c) => HAN.test(c)), n = h.length;
      if (!n) return null;
      const lo = Math.max(0, front - 50), hi = Math.min(chars.length, front + Math.round(n * 1.6) + 70), m = hi - lo;
      const S = Array.from({ length: n + 1 }, () => new Float32Array(m + 1)), B = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
      for (let j = 0; j <= m; j++) { const d = lo + j - front; S[0][j] = d < 0 ? Math.max(-6, -0.5 + d * 0.3) : -Math.min(8, d * 0.3); }
      for (let i = 1; i <= n; i++) for (let j = 0; j <= m; j++) {
        let best = S[i - 1][j] - 0.6, b = 1; // heard, not in the text
        if (j) {
          const eq = same(h[i - 1], chars[lo + j - 1].c), s = S[i - 1][j - 1] + (eq || -1);
          if (s >= best) { best = s; b = eq ? 3 : 2; }
          if (S[i][j - 1] - 1 > best) { best = S[i][j - 1] - 1; b = 4; } // in the text, not heard
        }
        S[i][j] = best; B[i][j] = b;
      }
      let end = 0;
      for (let j = 1; j <= m; j++) if (S[n][j] > S[n][end]) end = j;
      const hits = [], subs = [];
      for (let i = n, j = end; i > 0;) { const b = B[i][j]; if (b === 1) i--; else if (b === 4) j--; else { if (b === 3) hits.push(lo + j - 1); else subs.push([lo + j - 1, h[i - 1]]); i--; j--; } }
      return hits.length ? { score: S[n][end], hits, subs, to: hits[0] + 1 } : null; // hits run backwards: the first is the furthest
    }

    const lone = (p) => p.score <= 1; // one weak match proves nothing
    function hear(guesses) {
      const ps = guesses.map(place).filter((p) => p && !lone(p)).sort((a, b) => b.score - a.score);
      if (!ps.length) return false;
      const best = ps[0], from = best.hits[best.hits.length - 1];
      ps.filter((p) => p.score >= best.score - 5).forEach((p) => p.hits.forEach((j) => { if (j >= from && j < best.to) got[j] = true; }));
      best.subs.forEach(([j, c]) => { if (j < best.to) as[j] = c; });
      const moved = best.to > front;
      front = Math.max(front, best.to);
      return moved;
    }
    const peek = (text) => { const p = place(text); return p && !lone(p) ? Math.max(front, p.to) : front; };

    const away = () => { // characters inside a long stretch without any sign of them
      const out = new Array(chars.length).fill(false);
      for (let i = 0; i < front;) { let j = i; while (j < front && !got[j] && !as[j]) j++; if (j - i >= LEAP) out.fill(true, i, j); i = j + 1; }
      const lines = new Map();
      chars.forEach((c, i) => { if (!lines.has(c.line)) lines.set(c.line, []); lines.get(c.line).push(i); });
      lines.forEach((is) => { if (is.length > 4 && is.every((i) => i < front && !got[i] && !as[i])) is.forEach((i) => { out[i] = true; }); });
      return out;
    };
    function state(k, far) {
      const [a, b] = spans[k], w = tokens[k].w;
      if (a === b) return '';
      if (helped.has(k)) return 'miss';
      const n = got.slice(a, b).filter(Boolean).length, need = b - a > 2 ? b - a - 1 : b - a;
      if (n >= need) return 'read';
      if (b > front) return 'unread';
      if (!w) return '';
      far = far || away();
      if (far.slice(a, b).some(Boolean)) return 'unread';
      if (NUM.test(tokens[k].text)) return ''; // written as digits, so the microphone's version doesn't tell
      if (/\(name\)/i.test(w.en + (w.also || []).join()) && as.slice(a, b).concat(got.slice(a, b)).some(Boolean)) return ''; // it can't spell names
      return 'miss';
    }
    function result() {
      const far = away(), by = new Map();
      tokens.forEach((t, k) => {
        if (!t.w) return;
        const s = state(k, far);
        if (s !== 'read' && s !== 'miss') return;
        const x = by.get(t.w.zh) || { w: t.w, read: 0, miss: 0, helped: false, heard: '' };
        x[s]++;
        if (helped.has(k)) x.helped = true;
        else if (s === 'miss') { const [a, b] = spans[k], h = chars.slice(a, b).map((c, i) => (got[a + i] ? c.c : as[a + i])).join(''); if (as.slice(a, b).some(Boolean)) x.heard = h; }
        by.set(t.w.zh, x);
      });
      const all = Array.from(by.values());
      // read right somewhere else at least as often: the microphone slipped, not the reader
      return { read: all.reduce((n, x) => n + x.read, 0), judged: all.reduce((n, x) => n + x.read + x.miss, 0), missed: all.filter((x) => x.helped || x.miss > x.read) };
    }
    return {
      hear, peek, state, result, help: (k) => helped.add(k), helped: (k) => helped.has(k), away,
      get front() { return front; }, size: chars.length,
      at: (j) => (j < chars.length ? chars[j].k : -1) // the word a character belongs to
    };
  }

  root.SPReading = { follow, syllables: (py, n) => { table(); return syllables(py, n); } };
  if (typeof module !== 'undefined') module.exports = root.SPReading;
})(typeof window !== 'undefined' ? window : globalThis);
