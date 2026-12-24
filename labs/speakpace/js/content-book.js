/* SPEAKPACE // Adds a textbook to the lab: its levels, sentences to arrange, words and word map.
 * The books themselves are js/content-book3.js to content-book5.js (format at the top of content-book3.js).
 */
(function () {
  const clean = (t) => t.replace(/\//g, ''), bare = (t) => t.replace(/[，。？！、；\s]/g, '');
  const list = (t) => (t || '').split(';').map((x) => x.trim()).filter(Boolean);
  window.SP_ADD_BOOK = (n, LEVELS, WORDS, LINES, limits) => {
    const first = 5 + (n - 3) * 7, name = `BOOK ${n}`; // vocabulary levels: 1–4 are the lab's, 5–11 Book 3, 12–18 Book 4, 19–28 Book 5
    LEVELS.forEach(([code, title, lessons, summary, patterns], i) => {
      window.SP_LEVELS.push({
        id: `B${n}-${i + 1}`, book: n, lessons, code, title, band: `LESSONS ${lessons}`, limit: limits[i], summary,
        patterns: patterns.map(([id, frame, gloss, note, re, lines]) => {
          const all = lines.trim().split('\n').map((l) => l.split('|').map((x) => x.trim()));
          all.forEach(([, zh, py, , order]) => {
            if (!zh.includes('/') || !window.SP_ORDER) return;
            const pins = py.split('/').map((x) => x.replace(/[,.?!]/g, '').trim());
            if (!/^(Zhōngwén|Yīngwén|Táiwān|Táiběi)/.test(pins[0])) pins[0] = pins[0][0].toLowerCase() + pins[0].slice(1);
            window.SP_ORDER.push([zh.split('/').map(bare).join('|'), pins.join('|')].concat(list(order).length ? [list(order)] : []));
          });
          const row = ([en, zh, py, also]) => [en, clean(zh), py.replace(/\//g, ' '), list(also)];
          return { id, frame, gloss, note, re, ex: all.slice(0, 2).map(row).map(([en, zh, py]) => [zh, py, en]), drills: all.slice(2).map(row) };
        })
      });
    });
    const seats = [];
    WORDS.forEach(([name, text], i) => {
      const words = text.split(';').map((x) => x.trim().split(' ').map((y) => y.replace(/_/g, ' ')));
      if (window.SP_WORDS) words.forEach(([zh, py, en, also]) => window.SP_WORDS.push([first + i, zh, py, en, also || '']));
      seats.push([name, words.map((w) => w[0])]);
    });
    // The words of a level sit together on the book's own map.
    if (window.SP_MAP) window.SP_MAP.books = Object.assign(window.SP_MAP.books || {}, { [n]: { name, districts: seats, lines: LINES } });
    window.SP_BOOKS = Object.assign(window.SP_BOOKS || {}, { [n]: { name, tiers: LEVELS.map((l, i) => [first + i, `${name} · LESSONS ${l[2]}`]) } });
  };
})();
