/* SPEAKPACE // VOCABULARY BUILDER
 * Pick a level, then a WORD CHECK asks "do you know it?" one word at a time. Known words never enter the randomizer;
 * the check stops as soon as there are 3 to learn. A word is MASTERED after 3 right answers in a row (a miss puts it
 * back to 0); the same word never comes twice running, so those 3 are spread out. When every active word of the level is
 * mastered, the check offers words until one is new, and that one joins. Mastered words keep coming up.
 * Each level has its own active words, and EN → 中文 and 中文 → EN keep separate levels, words and progress
 * (state.vocab.dirs). A text from texts.js can take the place of a level: then every word of it that isn't known or
 * mastered is asked first, and the unknown ones join 3 at a time, then one by one. Answer by choosing (1–4) or typing (characters or pinyin, tones optional; or the English meaning),
 * or ALOUD: a voice asks (中文 → EN: "捷運是什麼意思？", EN → 中文: "How do you say this in Chinese? MRT"), the word stays hidden,
 * and you say the answer. The microphone checks it; without one you reveal the answer and mark yourself.
 * While you memorize, the randomizer is the only thing on the screen (words-only); Esc brings the levels and lists back.
 */
(function () {
  'use strict';
  const S = window.SPStore, G = window.SPGrade, V = window.SPSpeech;
  const START = 3, NEED = 3, OPTIONS = 4;
  const WORDS = window.SP_WORDS.map(([tier, zh, py, en, also, alt]) => ({ tier, zh, py, en, also: also ? also.split('|') : [], alt: alt ? alt.split('|') : [] }));
  const BY = new Map(WORDS.map((w) => [w.zh, w]));
  const DIRS = { 'en-zh': 'EN → 中文', 'zh-en': '中文 → EN' };
  const STYLES = { choose: 'CHOOSE', type: 'TYPE', aloud: 'ALOUD' };
  const LEVELS = { 1: 'EVERYDAY', 2: 'OUT & ABOUT', 3: 'WORK & OPINIONS', 4: 'HARDER' };
  const LAB = Object.keys(LEVELS).length; // the levels after these are a textbook's
  Object.values(window.SP_BOOKS || {}).forEach((b) => b.tiers.forEach(([t, name]) => { LEVELS[t] = name; }));
  const levelName = (n) => (n > LAB ? LEVELS[n] : `LEVEL ${n} · ${LEVELS[n]}`), after = (n) => (n !== LAB && LEVELS[n + 1] ? n + 1 : null);

  let cur = null;     // the question on screen: { dir, w, state: 'level' | 'check' | 'intro' | 'ask' | 'result' | 'empty', opts, ok, before }
  let last = null;    // last word asked, so it isn't asked twice running
  let prev = null;    // last word-check answer, for UNDO: { w, knew, active, entry }
  let keepGoing = false; // all words of the text are mastered, but the learner wants more practice
  let logged = null;  // this visit's log entry
  let advance = null; // auto-next timer
  let micChoice = null; // ALOUD, this visit: true = microphone, false = check yourself, null = as the ANSWER MODE of the index says
  let whole = false;  // the learner left words-only to see the whole page
  const K = () => window.SP_KIT;

  /* ───────────── Words only ───────────── */
  const shell = () => K().$('#app').classList;
  const isAlone = () => shell().contains('words-only');
  function alone(on) {
    if (on && !isAlone()) window.scrollTo(0, 0);
    ['focus-mode', 'words-only'].forEach((c) => shell().toggle(c, on)); // focus-mode also calms the theme's background
  }
  function showWhole(on) { whole = on; if (cur) draw(); }

  /* ───────────── Model ───────────── */
  function root() {
    const v = S.state.vocab && typeof S.state.vocab === 'object' ? S.state.vocab : (S.state.vocab = {});
    if (!STYLES[v.style]) v.style = 'choose';
    if (!DIRS[v.dir]) v.dir = 'en-zh';
    v.dirs = v.dirs || {};
    return v;
  }
  function data(dir) {
    const r = root();
    const d = (r.dirs[dir] = r.dirs[dir] || {});
    if (!Array.isArray(d.active)) d.active = [];
    d.words = d.words || {};
    if (!LEVELS[d.level] && !window.SPTexts.get(d.level)) d.level = null;
    return d;
  }
  const stats = (dir, w) => { const d = data(dir); return (d.words[w.zh] = d.words[w.zh] || { streak: 0, n: 0, ok: 0, t: 0, seen: false }); };
  const textOf = (dir) => window.SPTexts.get(data(dir).level); // null on a numbered level
  const inLevel = (dir) => { const t = textOf(dir); return t ? t.words : WORDS.filter((w) => w.tier === data(dir).level); };
  const everyActive = (dir) => data(dir).active.map((z) => BY.get(z)).filter(Boolean);
  const active = (dir) => { const t = textOf(dir); return t ? t.prog(dir).active.map((z) => t.by.get(z)).filter((w) => w && !isKnown(dir, w)) : everyActive(dir).filter((w) => w.tier === data(dir).level); };
  const isKnown = (dir, w) => !!(data(dir).words[w.zh] || {}).known;
  const isMastered = (dir, w) => ((data(dir).words[w.zh] || {}).streak || 0) >= NEED;
  // Known or mastered anywhere in the builder. Who can say the Chinese for a word can also read it, so that counts for 中文 → EN,
  // unless the word was missed when reading aloud (again).
  const registered = (dir, w) => isKnown(dir, w) || isMastered(dir, w) || (dir === 'zh-en' && !(data(dir).words[w.zh] || {}).again && (isKnown('en-zh', w) || isMastered('en-zh', w)));
  const masteredIn = (dir) => active(dir).filter((w) => isMastered(dir, w)).length;

  // Words the check can still ask about: active ones never asked (from before the check existed) first, then new ones.
  function unchecked(dir) {
    const d = data(dir), t = textOf(dir);
    if (t) { const p = t.prog(dir); return t.words.filter((w) => !p.active.includes(w.zh) && !p.todo.includes(w.zh) && !registered(dir, w)); }
    const mine = active(dir).filter((w) => !stats(dir, w).checked);
    return mine.length ? mine : inLevel(dir).filter((w) => !d.active.includes(w.zh) && !registered(dir, w));
  }
  // The check runs while there are active words it never asked about, fewer than 3 words to learn with, or all of them mastered.
  function needsCheck(dir) {
    const mine = active(dir), t = textOf(dir);
    if (t) { const p = t.prog(dir); return unchecked(dir).length > 0 && (!p.go || (!p.todo.length && mine.every((w) => isMastered(dir, w)))); }
    return unchecked(dir).length > 0 && (mine.length < START || mine.some((w) => !stats(dir, w).checked) || mine.every((w) => isMastered(dir, w)));
  }
  function setKnown(dir, w) {
    const d = data(dir);
    stats(dir, w).known = true;
    d.active = d.active.filter((z) => z !== w.zh);
    const t = textOf(dir);
    if (t) { const p = t.prog(dir); p.active = p.active.filter((z) => z !== w.zh); p.todo = p.todo.filter((z) => z !== w.zh); }
  }
  function setLearning(dir, w) {
    const d = data(dir), s = stats(dir, w);
    s.known = false;
    s.checked = true;
    const t = textOf(dir);
    if (t) { const p = t.prog(dir); if (s.streak >= NEED) s.streak = 0; if (!p.active.includes(w.zh) && !p.todo.includes(w.zh)) p.todo.push(w.zh); return; }
    if (!d.active.includes(w.zh)) { d.active.push(w.zh); s.streak = 0; }
  }

  // Text session: 3 words to start with, then one more each time all of them are mastered.
  function fillText(dir, t) {
    const p = t.prog(dir);
    p.go = true;
    p.todo = p.todo.filter((z) => t.by.has(z) && !isKnown(dir, t.by.get(z)) && !isMastered(dir, t.by.get(z)));
    while (p.todo.length && (active(dir).length < START || active(dir).every((w) => isMastered(dir, w)))) p.active.push(p.todo.splice(Math.floor(Math.random() * p.todo.length), 1)[0]);
    S.save();
  }

  // Random, but words still being learned come up more than half the time, and among mastered ones the half not seen for longest goes first.
  function pick(dir) {
    const all = active(dir), pool = all.length > 1 ? all.filter((w) => w !== last) : all;
    const learning = pool.filter((w) => !isMastered(dir, w));
    const known = pool.filter((w) => isMastered(dir, w)).sort((a, b) => stats(dir, a).t - stats(dir, b).t);
    if (learning.length && (!known.length || Math.random() < 0.6)) return K().shuffle(learning)[0];
    return K().shuffle(known.slice(0, Math.ceil(known.length / 2)))[0];
  }

  // Wrong options: other active words first (so a word can't be picked just for looking familiar), then words of the same tier.
  function options(dir, w) {
    const t = textOf(dir), names = new Set([w.zh]), means = new Set(meanings(w));
    // never two options that mean the same or are the same word
    const fits = (x) => { if (names.has(x.zh) || meanings(x).some((m) => means.has(m))) return false; names.add(x.zh); meanings(x).forEach((m) => means.add(m)); return true; };
    const mine = K().shuffle(active(dir)).filter(fits);
    const near = (x) => (t ? (x.tier ? 1 : 0) : Math.abs(x.tier - w.tier));
    const rest = K().shuffle((t ? t.words : []).concat(WORDS)).sort((a, b) => near(a) - near(b)).filter(fits);
    const out = mine.slice(0, 2).concat(rest.slice(0, OPTIONS - 1 - Math.min(2, mine.length)));
    return K().shuffle([w].concat(out, mine.slice(2)).slice(0, OPTIONS));
  }

  /* ───────────── Grading typed answers ───────────── */
  const enNorm = G.enNorm;
  const meanings = (w) => [w.en].concat(w.also).map(enNorm).filter(Boolean);
  const pyNorm = (s) => s.toLowerCase().replace(/ü|v/g, 'u').normalize('NFD').replace(/[^a-z]/g, '');
  // in a text two words can share a meaning: either one answers the cue
  const sameCue = (dir, w) => [w].concat(textOf(dir) ? inLevel(dir).filter((x) => x !== w && x.en === w.en) : []);
  function typedOk(dir, w, text) {
    if (dir === 'en-zh') {
      const t = G.norm(text);
      return sameCue(dir, w).some((x) => [x.zh].concat(x.alt).some((z) => G.norm(z) === t) || (/[a-z]/i.test(text) && pyNorm(text) === pyNorm(x.py)));
    }
    const good = [w.en].concat(w.also).map(enNorm);
    const said = [text].concat(text.split(/[\/,;]/)).map(enNorm).filter(Boolean);
    return said.some((x) => good.includes(x));
  }

  /* ───────────── Answering ───────────── */
  function apply(ok) {
    const { dir, w } = cur;
    const s = stats(dir, w);
    const was = s.streak >= NEED, before = window.SPVocab.state(w);
    s.n++; s.t = Date.now();
    if (ok) { s.ok++; s.streak++; } else s.streak = 0;
    S.rep(ok);
    if (cur.rec) window.PaceLog.put([Object.assign(cur.rec, { ok, yourCall: true })]); // the miss was taken back: correct it
    else cur.rec = S.answer(`vocab ${dir}`, ok, null, dir === 'en-zh' ? w.en : w.zh, cur.said || (cur.opts && cur.opts[cur.chosen] ? cur.opts[cur.chosen].zh : ''));
    cur.ok = ok;
    cur.news = ok && !was && s.streak >= NEED ? 'MASTERED' : !ok && was ? 'No longer mastered: get it right 3 times again' : '';
    cur.map = cur.news === 'MASTERED' ? window.SPMap.news(w, before) : '';
    cur.all = ok && active(dir).every((x) => isMastered(dir, x));
    logVisit(ok ? 1 : 0, 1);
    S.save();
  }
  function logVisit(ok, n) {
    if (!logged) { S.log('VOCAB', DIRS[cur.dir], ''); logged = { e: S.state.log[0], ok: 0, n: 0 }; }
    logged.ok += ok; logged.n += n;
    logged.e.t = Date.now();
    logged.e.label = `${logged.ok}/${logged.n} right · ${masteredIn(cur.dir)}/${active(cur.dir).length} mastered`;
  }

  function answer(k, text) {
    if (!cur || cur.state !== 'ask') return;
    settle(text != null ? typedOk(cur.dir, cur.w, text) : cur.opts[k] === cur.w, k, text);
  }
  function settle(ok, k, text) {
    cur.state = 'result';
    cur.chosen = k;
    cur.said = text;
    cur.before = Object.assign({}, stats(cur.dir, cur.w));
    apply(ok);
    last = cur.w;
    draw();
    if (!ok) V.speak(cur.aloud && cur.dir === 'zh-en' ? G.spoken(cur.w.en) : cur.w.zh);
    if (ok) { const c = cur; advance = setTimeout(() => { if (cur === c) next(); }, cur.map ? 3500 : cur.all || cur.news ? 1900 : 1100); }
  }

  /* ───────────── ALOUD ─────────────
   * cur.phase: 'asking' (the voice) → 'listening' (the microphone) → a result, or 'quiet' (nothing heard);
   * without a microphone 'self' (say it) → 'reveal' (mark yourself). 'blocked': the browser wants a click before it plays sound. */
  const useMic = () => V.canListen && (micChoice == null ? S.state.answerMode !== 'self' : micChoice);
  function phase(p) { cur.phase = p; draw(); }
  // cur.go counts the moves, so that a voice or microphone that finishes late can't touch a later one.
  function askAloud() {
    const c = cur, go = (c.go = (c.go || 0) + 1);
    const still = () => cur === c && c.go === go && c.state === 'ask';
    V.stop();
    c.tries = 0;
    phase('asking');
    V.speakAll(c.dir === 'zh-en' ? G.askZh(c.w.zh) : G.askEn(c.w.en), (how) => {
      if (!still()) return;
      if (how === 'blocked') { phase('blocked'); return; }
      if (how === 'silent') c.shown = true; // no voice for this word: read it instead
      if (useMic()) hear(); else phase('self');
    });
  }
  function hear() {
    const c = cur, go = ++c.go;
    const still = () => cur === c && c.go === go && c.state === 'ask';
    V.hush();
    c.heard = '';
    phase('listening');
    V.listen({
      lang: c.dir === 'zh-en' ? 'en-US' : 'zh-TW',
      guesses: 8, // one short word is easily misheard
      onInterim: (t) => { if (!still()) return; c.heard = t; const b = K().$('#vocab-heard'); if (b) b.textContent = t; },
      onDone: ({ texts, error }) => {
        if (!still()) return;
        if (texts.length) { said(texts); return; }
        if (error === 'no-speech' || error === 'aborted') { if (++c.tries < 2) hear(); else phase('quiet'); return; }
        micChoice = false;
        K().toast(/not-allowed|audio-capture/.test(error) ? 'No microphone // Check yourself instead' : 'Speech service unavailable // Check yourself instead', true);
        phase('self');
      }
    });
  }
  function said(texts) {
    const { dir, w } = cur;
    const right = (t) => (dir === 'zh-en' ? G.heardEn(t, [w.en].concat(w.also)) : sameCue(dir, w).some((x) => G.heardZh(t, [x.zh].concat(x.alt))));
    const hit = texts.find(right);
    settle(!!hit, -1, hit || (G.giveUp(texts[0]) ? null : texts[0]));
  }
  // The buttons of the ALOUD card, also on the keyboard (key()).
  const MOVES = {
    again: askAloud,
    speak: () => hear(),
    show: () => { cur.shown = true; draw(); },
    dunno: () => { cur.go++; V.hush(); V.stop(); settle(false, -1, null); },
    reveal: () => phase('reveal'),
    yes: () => settle(true, -1, null),
    no: () => settle(false, -1, null),
    mic: () => { micChoice = true; askAloud(); },
    self: () => { micChoice = false; cur.go++; V.hush(); V.stop(); phase('self'); }
  };
  function quietDown() { if (cur && cur.aloud) { V.hush(); V.stop(); } }

  // Typed something this list doesn't know but that is right: take the miss back.
  function override() {
    if (!cur || cur.state !== 'result' || cur.ok) return;
    data(cur.dir).words[cur.w.zh] = cur.before;
    const a = S.state.activity[S.dayKey()];
    if (a && a.reps) a.reps--;
    logVisit(0, -1);
    apply(true);
    cur.said = null;
    cur.yourCall = true;
    draw();
  }

  function next() {
    clearTimeout(advance);
    quietDown();
    const dir = root().dir, d = data(dir);
    if (!d.level) { cur = { dir, state: 'level' }; draw(); return; }
    if (needsCheck(dir)) { cur = { dir, state: 'check', w: K().shuffle(unchecked(dir))[0] }; draw(); return; }
    prev = null;
    const t = textOf(dir);
    if (t) {
      fillText(dir, t);
      if (!keepGoing && active(dir).every((w) => isMastered(dir, w))) { cur = { dir, state: 'ready' }; draw(); return; }
    }
    if (!active(dir).length) { cur = { dir, state: 'empty' }; draw(); return; }
    const fresh = active(dir).filter((w) => !stats(dir, w).seen);
    if (fresh.length) { cur = { dir, state: 'intro', fresh }; draw(); return; }
    const w = pick(dir);
    const style = root().style;
    cur = { dir, w, state: 'ask', opts: style === 'choose' ? options(dir, w) : null, aloud: style === 'aloud' };
    if (cur.aloud) askAloud(); else draw();
  }

  /* ───────────── Level and word check ───────────── */
  function setLevel(n) {
    const dir = root().dir;
    clearTimeout(advance);
    whole = false;
    data(dir).level = n;
    last = prev = logged = null;
    keepGoing = false;
    S.save();
    next();
  }
  function checkAnswer(knew) {
    if (!cur || cur.state !== 'check') return;
    const { dir, w } = cur, d = data(dir);
    const t = textOf(dir);
    prev = { w, knew, active: d.active.slice(), prog: t && JSON.parse(JSON.stringify(t.prog(dir))), entry: Object.assign({}, stats(dir, w)) };
    if (knew) setKnown(dir, w); else setLearning(dir, w);
    S.save();
    next();
  }
  function undoCheck() {
    if (!cur || cur.state !== 'check' || !prev) return;
    const d = data(cur.dir), { w } = prev;
    d.active = prev.active;
    if (prev.prog) Object.assign(textOf(cur.dir).prog(cur.dir), prev.prog);
    d.words[w.zh] = prev.entry;
    prev = null;
    S.save();
    cur = { dir: cur.dir, state: 'check', w };
    draw();
  }
  // From a question: this word is already known, so it leaves the randomizer.
  function dropWord() {
    if (!cur || cur.state !== 'ask') return;
    const { dir, w } = cur;
    setKnown(dir, w);
    S.save();
    K().toast(`${w.zh} TAKEN OUT // PUT IT BACK FROM "WORDS I KNOW"`);
    next();
  }
  function putBack(zh) {
    const dir = root().dir;
    setLearning(dir, BY.get(zh));
    S.save();
    if (cur.state === 'ask' || cur.state === 'result') lists(dir); else next();
    K().$('#vocab-stats').innerHTML = statsHTML(dir);
  }
  function introDone() {
    cur.fresh.forEach((w) => { stats(cur.dir, w).seen = true; });
    if (cur.fresh.length === 1) last = cur.fresh[0]; // you have just read it: ask another one first
    S.save();
    next();
  }

  /* ───────────── Screen ───────────── */
  const pips = (n) => `<span class="pips" role="img" aria-label="${Math.min(n, NEED)} of ${NEED} right in a row">${Array.from({ length: NEED }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

  function statsHTML(dir) {
    if (!data(dir).level) return '';
    const all = active(dir), m = masteredIn(dir), left = all.length - m, words = inLevel(dir);
    const known = words.filter((w) => registered(dir, w) && !all.includes(w)).length, rest = words.length - known - all.length;
    const cell = (label, val, frac, done) => `<div class="phase-cell ${done ? 'done' : ''}"><span>${label}</span><strong class="tabular">${val}</strong>
      <div class="bar-track"><div class="bar-fill" style="width:${(frac || 0) * 100}%"></div></div></div>`;
    return `<div class="phase-strip vocab-stats">
      ${cell('ACTIVE WORDS', all.length, all.length / words.length)}
      ${cell('MASTERED', `${m}/${all.length}`, all.length && m / all.length, all.length && !left)}
      ${cell('ALREADY KNEW', known, known / words.length)}
      ${cell('STILL TO COME', rest, rest / words.length)}
    </div>`;
  }

  const levelTabs = (dir) => `<div class="chips vocab-levels" role="group" aria-label="Level">${Object.entries(LEVELS).map(([n, name]) => `<button class="chip ${data(dir).level === +n ? 'active' : ''}" aria-pressed="${data(dir).level === +n}" data-set-level="${n}">${levelName(+n)}</button>`).join('')}${window.SPTexts.all().concat(textOf(dir) || []).filter((t, i, a) => a.indexOf(t) === i).map((t) => `<button class="chip text-clip ${data(dir).level === t.id ? 'active' : ''}" aria-pressed="${data(dir).level === t.id}" data-set-level="${t.id}">TEXT · ${K().esc(t.title)}</button>`).join('')}</div>`;

  function lists(dir) {
    const { $, $$, esc } = K();
    const row = (w, end) => `<div class="vocab-row">${end}<span class="zh">${esc(w.zh)}</span><span class="py">${esc(w.py)}</span><span class="en">${esc(w.en)}</span></div>`;
    const now = active(dir), known = inLevel(dir).filter((w) => registered(dir, w) && !now.includes(w));
    $('#vocab-words').innerHTML = active(dir).map((w) => row(w, pips(stats(dir, w).streak))).join('') || '<div class="empty-state">NONE YET</div>';
    $('#vocab-known').innerHTML = known.map((w) => row(w, `<button class="btn btn-ghost btn-sm" data-back="${esc(w.zh)}" title="Learn this word after all">PUT BACK</button>`)).join('') || '<div class="empty-state">NONE YET</div>';
    $('#known-n').textContent = known.length;
    $('#active-n').textContent = active(dir).length;
    $$('[data-back]').forEach((b) => { b.onclick = () => putBack(b.dataset.back); });
  }

  function render() {
    alone(false); // draw() turns it on
    if (window.SPTalk.on()) { window.SPTalk.render(); return; }
    if (window.SPMap.on()) { window.SPMap.render(); return; }
    const { $, $$ } = K();
    const r = root(), dir = r.dir;
    $('#main').innerHTML = `
      <div class="level-head">
        <button class="btn btn-ghost btn-sm" data-go="index">← INDEX [ESC]</button>
        <div><div class="eyebrow">Words from the lab's own sentences</div><h2>VOCABULARY BUILDER</h2></div>
        <div class="phase-tabs" role="group" aria-label="Direction">${Object.entries(DIRS).map(([id, label]) => `<button class="phase-tab ${dir === id ? 'active' : ''}" aria-pressed="${dir === id}" data-dir="${id}">${label}</button>`).join('')}<button class="phase-tab" id="to-map">MY MAP →</button></div>
      </div>
      <div id="vocab-levels"></div>
      <div id="vocab-stats"></div>
      <p class="prose vocab-rule"><strong>MASTERED = ${NEED} right in a row.</strong> A miss puts that word back to 0. When every active word is mastered, one word you don't know yet joins.
        Mastered words keep coming back. Each level and direction has its own words and progress.</p>
      <div class="words-bar"><button class="btn btn-ghost btn-sm" id="words-exit">✕ LEVELS & LISTS [ESC]</button><button class="btn btn-ghost btn-sm" id="words-enter">WORDS ONLY [F]</button></div>
      <div id="bench"></div>
      <details class="vocab-list"><summary>MY ACTIVE WORDS (<span id="active-n"></span>)</summary><div id="vocab-words"></div></details>
      <details class="vocab-list"><summary>WORDS I KNOW (<span id="known-n"></span>)</summary><div id="vocab-known"></div></details>`;
    $('#words-exit').onclick = () => showWhole(true);
    $('#words-enter').onclick = () => showWhole(false);
    $('#to-map').onclick = () => window.SPMap.open();
    $$('[data-dir]').forEach((b) => { b.onclick = (e) => {
      if (b.dataset.dir === root().dir) return;
      const text = textOf(root().dir);
      stop(); root().dir = b.dataset.dir;
      if (text) data(root().dir).level = text.id; // the text stays open in the other direction
      S.save(); render();
      if (e.detail === 0 && document.activeElement === document.body) $(`[data-dir="${root().dir}"]`).focus(); // chosen from the keyboard: keep the place
    }; });
    next();
  }

  function draw() {
    const { $, $$, esc, bindSay } = K();
    const { dir } = cur;
    const memorizing = ['intro', 'ask', 'result'].includes(cur.state);
    alone(!whole && (memorizing || (cur.state === 'check' && isAlone()))); // a check between two words doesn't bring the page back
    $('#words-enter').hidden = !memorizing || !whole;
    $('#vocab-stats').innerHTML = statsHTML(dir);
    const pickLevel = cur.state === 'level';
    $('#vocab-levels').innerHTML = pickLevel ? '' : levelTabs(dir);
    $$('.vocab-list').forEach((x) => { x.hidden = pickLevel; });
    lists(dir);
    $('#bench').innerHTML = ({ level: levelHTML, check: checkHTML, intro: introHTML, empty: emptyHTML, ready: readyHTML }[cur.state] || askHTML)();
    bindSay();
    $$('[data-set-level]').forEach((b) => { const lv = LEVELS[b.dataset.setLevel] ? +b.dataset.setLevel : b.dataset.setLevel; b.onclick = () => { if (data(dir).level !== lv) setLevel(lv); }; });
    if ($('#read-text')) $('#read-text').onclick = () => window.SPTexts.open(data(dir).level);
    if ($('#keep-going')) $('#keep-going').onclick = () => { keepGoing = true; next(); };
    if (pickLevel || cur.state === 'empty' || cur.state === 'ready') return;
    if (cur.state === 'check') {
      $('#know-yes').onclick = () => checkAnswer(true);
      $('#know-no').onclick = () => checkAnswer(false);
      if ($('#know-undo')) $('#know-undo').onclick = undoCheck;
      if ($('#check-stop')) $('#check-stop').onclick = () => { textOf(dir).prog(dir).go = true; S.save(); next(); };
      return;
    }
    if (cur.state === 'intro') { $('#intro-go').onclick = introDone; $('#intro-go').focus({ preventScroll: true }); return; }
    if ($('#drop')) $('#drop').onclick = dropWord;
    $$('[data-move]').forEach((b) => { b.onclick = () => MOVES[b.dataset.move](); });
    $$('[data-style]').forEach((b) => { b.onclick = () => { root().style = b.dataset.style; S.save(); last = null; next(); }; });
    $$('[data-opt]').forEach((b) => { b.onclick = () => answer(+b.dataset.opt); });
    if ($('#next')) { $('#next').onclick = next; $('#next').focus({ preventScroll: true }); }
    if ($('#override')) $('#override').onclick = override;
    const inp = $('#typed');
    if (inp) {
      const submit = () => { if (inp.value.trim()) answer(-1, inp.value); else inp.focus(); };
      $('#submit').onclick = submit;
      inp.focus({ preventScroll: true });
      inp.onkeydown = (e) => {
        if (e.key !== 'Enter' || e.isComposing) return;
        e.preventDefault(); e.stopPropagation(); // this Enter submits; it must not also reach "next"
        submit();
      };
    }
  }

  function levelHTML() {
    const { esc } = K();
    const { dir } = cur;
    return `<section class="panel drill-card">
      <div class="drill-top tabular"><span>CHOOSE A LEVEL</span><span>${DIRS[dir]}</span></div>
      <p class="prose">Next, a quick check asks which words you already know. Those are left out. You can change level any time.</p>
      <div class="opt-grid level-grid">${Object.entries(LEVELS).map(([n, name]) => {
        const ws = WORDS.filter((w) => w.tier === +n), mine = everyActive(dir).filter((w) => w.tier === +n).length;
        return `<button class="opt-btn" data-set-level="${n}">${n < 10 ? `<span class="kbd">${n}</span>` : '<span class="kbd none">·</span>'}<span class="opt-main"><span class="opt-en">${name}</span>
          <small>${ws.length} words${mine ? ` · ${mine} active` : ''} · ${ws.filter((_, i) => i % 11 === 2).slice(0, 4).map((w) => esc(w.zh)).join('、')}</small></span></button>`;
      }).join('')}</div>
    </section>`;
  }

  function checkHTML() {
    const { esc, sayBtn, py } = K();
    const { dir, w } = cur, toZh = dir === 'en-zh', lv = data(dir).level, t = textOf(dir);
    const mine = active(dir).filter((x) => stats(dir, x).checked), first = mine.length < START;
    const todo = t ? t.prog(dir).todo.length + t.prog(dir).active.length : 0, left = t ? unchecked(dir).length : 0;
    return `<section class="panel drill-card">
      <div class="drill-top tabular"><span>WORD CHECK · ${t ? esc(t.title) : lv > LAB ? LEVELS[lv] : `LEVEL ${lv}`}</span><span>${t ? `${left} LEFT TO CHECK · ${todo} TO LEARN` : first ? `WORDS TO LEARN: ${mine.length}/${START}` : 'LOOKING FOR YOUR NEXT WORD'}</span></div>
      <div class="q-label">${toZh ? 'Can you say this in Chinese?' : 'Do you know what this means?'}</div>
      ${toZh ? `<div class="cue-en">${esc(w.en)}</div>` : `<div class="cue-zh vocab-cue">${sayBtn(w.zh)}<div><div>${esc(w.zh)}</div>${py(w.py)}</div></div>`}
      <div class="action-row"><button class="btn btn-secondary btn-lg" id="know-yes">I KNOW IT [1]</button><button class="btn btn-secondary btn-lg" id="know-no">I DON'T [2]</button>${t && todo ? `<button class="btn btn-ghost" id="check-stop">START WITH THESE ${todo}</button>` : ''}</div>
      ${prev ? `<div class="check-last"><span><span class="zh">${esc(prev.w.zh)}</span> <span class="py">${esc(prev.w.py)}</span> <span class="en">${esc(prev.w.en)}</span></span>
        <span class="loop-hint">${prev.knew ? 'LEFT OUT' : 'TO LEARN'}</span><button class="btn btn-ghost btn-sm" id="know-undo">UNDO [Z]</button></div>` : ''}
      <p class="loop-hint order-help">${t ? 'Words you already mastered are not asked' : 'Known words stay out of the randomizer'}${!t && after(lv) ? ` · TOO EASY? PICK ${lv > LAB ? LEVELS[lv + 1] : `LEVEL ${lv + 1}`} ABOVE` : ''}</p>
    </section>`;
  }

  function readyHTML() {
    const t = textOf(cur.dir);
    return `<section class="panel drill-card"><div class="drill-top tabular"><span>TEXT · ${K().esc(t.title)}</span><span>${DIRS[cur.dir]}</span></div>
      <div class="cue-en">You know every word of this text. Time to read it.</div>
      <div class="action-row"><button class="btn btn-primary btn-lg" id="read-text">READ THE TEXT</button>${active(cur.dir).length ? '<button class="btn btn-ghost" id="keep-going">KEEP PRACTISING</button>' : ''}</div></section>`;
  }

  function emptyHTML() {
    const lv = data(cur.dir).level;
    return `<section class="panel drill-card"><div class="drill-top tabular"><span>${levelName(lv)}</span></div>
      <div class="cue-en">You already know every word in this level.</div>
      <div class="action-row">${after(lv) ? `<button class="btn btn-primary" data-set-level="${lv + 1}">GO TO ${lv > LAB ? LEVELS[lv + 1] : `LEVEL ${lv + 1}`}</button>` : '<span class="loop-hint">This is the last level. Put words back from the list below to practise them.</span>'}</div></section>`;
  }

  // An example from the lab: the shortest sentence with the word in it (and not only inside a longer word).
  const INSIDE = { '茶': '奶茶', '錢': '錢包' };
  function example(w) {
    const t = textOf(cur.dir);
    if (t) { const s = t.sentence(w.zh); return s ? [s.length > 60 ? s.slice(0, 60) + '…' : s, '', ''] : null; }
    let best = null;
    window.SP_LEVELS.forEach((lv) => lv.patterns.forEach((p) => p.ex.concat(p.drills.map((d) => [d[1], d[2], d[0]])).forEach((s) => {
      if (s[0].includes(w.zh) && !(INSIDE[w.zh] && s[0].includes(INSIDE[w.zh])) && s[0].length >= w.zh.length + 2 && (!best || s[0].length < best[0].length)) best = s;
    })));
    return best;
  }

  function introHTML() {
    const { esc, sayBtn } = K();
    const many = cur.fresh.length > 1;
    return `<section class="panel drill-card">
      <div class="drill-top tabular"><span>${many ? `${cur.fresh.length} NEW WORDS` : 'NEW WORD'}</span><span>${DIRS[cur.dir]}</span></div>
      <div class="vocab-new">${cur.fresh.map((w) => { const ex = example(w); return `<div class="answer">${sayBtn(w.zh) || '<span></span>'}<div>
        <div class="zh big">${esc(w.zh)}</div><div class="py">${esc(w.py)}</div><div class="vocab-en">${esc(w.en)}</div>
        ${ex ? `<div class="vocab-ex"><span class="zh">${esc(ex[0])}</span><span class="en">${esc(ex[2].replace(/ \(.*\)$/, ''))}</span></div>` : ''}</div></div>`; }).join('')}</div>
      <div class="action-row"><button class="btn btn-primary btn-lg" id="intro-go">${many ? 'START' : 'GOT IT'} [ENTER]</button></div>
    </section>`;
  }

  function aloudHTML() {
    const { esc, py } = K(), { dir, w, phase: p, shown } = cur, en = dir === 'zh-en';
    const btn = (move, label, cls) => `<button class="btn ${cls || 'btn-ghost'}" data-move="${move}">${label}</button>`;
    const word = p === 'reveal' ? '' : shown ? (en ? `<div class="cue-zh"><div><div>${esc(w.zh)}</div>${py(w.py)}</div></div>` : `<div class="cue-en">${esc(w.en)}</div>`) : '<div class="cue-zh hidden-text">LISTEN: THE WORD IS ONLY SPOKEN</div>';
    const line = {
      asking: '<span>▶ ASKING…</span>',
      listening: `<span class="mic-dot"></span><span id="vocab-heard">${esc(cur.heard || '') || `LISTENING… SAY IT IN ${en ? 'ENGLISH' : 'CHINESE'}`}</span>`,
      quiet: '<span>NOTHING HEARD. THIS DOESN’T COUNT AS A MISS.</span>',
      blocked: '<span>READY WHEN YOU ARE</span>',
      self: `<span>SAY IT IN ${en ? 'ENGLISH' : 'CHINESE'}, THEN CHECK YOURSELF</span>`
    }[p];
    const main = { quiet: btn('speak', 'SPEAK [SPACE]', 'btn-primary'), blocked: btn('again', 'ASK ME [SPACE]', 'btn-primary'), self: btn('reveal', 'I SAID IT [SPACE]', 'btn-primary') }[p] || '';
    if (p === 'reveal') return `<div class="answer"><span></span><div><div class="zh">${esc(w.zh)}</div><div class="py">${esc(w.py)}</div><div class="en">${esc(w.en)}</div></div></div>
      <div class="q-label">Did you say it?</div><div class="action-row">${btn('yes', '✓ YES [1]', 'btn-ok')}${btn('no', '✕ NO [2]', 'btn-secondary')}</div>`;
    return `<div class="q-label">${en ? 'What does it mean? Answer in English' : 'How do you say it? Answer in Chinese'}</div>${word}
      <div class="mic-state">${line}</div>
      <div class="action-row">${main}${p === 'blocked' ? '' : btn('again', 'ASK AGAIN [R]')}${shown ? '' : btn('show', 'SHOW THE WORD [W]')}${btn('dunno', 'I DON’T KNOW [D]')}</div>
      ${V.canListen ? `<div class="action-row">${useMic() ? btn('self', 'NO MICROPHONE: CHECK MYSELF', 'btn-ghost btn-sm') : btn('mic', 'USE THE MICROPHONE', 'btn-ghost btn-sm')}</div>` : ''}`;
  }

  function askHTML() {
    const { esc, sayBtn, py } = K();
    const { dir, w, state, opts, aloud } = cur;
    const toZh = dir === 'en-zh', done = state === 'result', s = stats(dir, w), style = opts ? 'choose' : aloud ? 'aloud' : 'type';
    const label = (o) => (toZh ? `${esc(o.zh)}${S.state.pinyin || done ? `<small class="opt-py">${esc(o.py)}</small>` : ''}` : `<span class="opt-en">${esc(o.en)}</span>${done ? `<small>${esc(o.zh)}</small>` : ''}`);
    const body = opts
      ? `<div class="q-label">${toZh ? 'Which word is it?' : 'What does it mean?'}</div>
        <div class="opt-grid">${opts.map((o, i) => `<button class="opt-btn ${done && o === w ? 'right' : done && i === cur.chosen ? 'wrong' : ''}" data-opt="${i}" ${done ? 'disabled' : ''}><span class="kbd">${i + 1}</span><span class="opt-main">${label(o)}</span></button>`).join('')}</div>`
      : done ? (cur.said != null ? `<div class="said"><span class="dim">${aloud ? 'YOU SAID' : 'YOU WROTE'}</span> ${esc(cur.said)}</div>` : '')
        : aloud ? aloudHTML() : `<div class="type-row"><input class="type-input" id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${toZh ? 'zh-Hant' : 'en'}" aria-label="Your answer" placeholder="${toZh ? '中文 or pinyin (tones optional)' : 'English meaning'}">
          <button class="btn btn-primary" id="submit">CHECK</button></div>`;
    const verdict = !done ? '' : `<div class="verdict ${cur.ok ? 'ok' : 'bad'}">${cur.ok ? (cur.yourCall ? '✓ COUNTED AS CORRECT (YOUR CALL)' : '✓ CORRECT') : aloud && cur.said == null ? '✕ NOT YET' : '✕ NOT THAT ONE'}${cur.news ? ` · ${cur.news}` : cur.ok ? ` · ${Math.min(s.streak, NEED)}/${NEED} IN A ROW` : ''}</div>
      <div class="answer">${sayBtn(w.zh) || '<span></span>'}<div><div class="zh">${esc(w.zh)}</div><div class="py">${esc(w.py)}</div><div class="en">${esc(w.en)}</div></div></div>
      ${cur.map ? `<p class="wm-news">${esc(cur.map)}</p>` : ''}
      ${cur.all ? `<div class="unlock-banner"><span>ALL ${active(dir).length} WORDS MASTERED // ${unchecked(dir).length || (textOf(dir) && textOf(dir).prog(dir).todo.length) ? 'TIME FOR A NEW WORD' : `NO NEW WORDS LEFT IN THIS ${textOf(dir) ? 'TEXT' : 'LEVEL'}`}</span></div>` : ''}
      <div class="action-row"><button class="btn btn-primary" id="next">NEXT [ENTER]</button>
        ${!cur.ok && cur.said != null ? '<button class="btn btn-ghost" id="override" title="Misheard, or it means the same but is not in the list">' + (aloud ? 'I SAID IT RIGHT' : 'MY ANSWER IS RIGHT TOO') + '</button>' : ''}</div>`;
    return `<section class="panel drill-card">
      <div class="drill-top tabular"><span>THIS WORD ${pips(s.streak)}</span>
        <span class="style-tabs" role="group" aria-label="Answer by">${done ? '' : Object.entries(STYLES).map(([id, l]) => `<button class="chip ${style === id ? 'active' : ''}" aria-pressed="${style === id}" data-style="${id}">${l}</button>`).join('')}</span></div>
      ${aloud && !done ? '' : toZh ? `<div class="cue-en">${esc(w.en)}</div>` : `<div class="cue-zh vocab-cue">${sayBtn(w.zh)}<div><div>${esc(w.zh)}</div>${py(w.py)}</div></div>`}
      ${body}
      <div role="status">${verdict}</div>
      ${done ? '' : `<div class="action-row"><button class="btn btn-ghost btn-sm" id="drop">I ALREADY KNOW THIS: TAKE IT OUT${opts || aloud ? ' [K]' : ''}</button></div>`}
    </section>`;
  }

  function card() {
    const bar = ([id, label]) => {
      const ws = everyActive(id), a = ws.length, m = ws.filter((w) => isMastered(id, w)).length;
      return `<div class="phase-cell"><span>${label}</span><strong class="tabular">${a ? `${m}/${a} MASTERED` : 'NOT STARTED'}</strong><div class="bar-track"><div class="bar-fill" style="width:${a ? (m / a) * 100 : 0}%"></div></div></div>`;
    };
    return `<article class="module-card">
      <div class="module-top"><span class="module-tag">VOCAB // ${WORDS.length} WORDS</span></div>
      <h3>VOCABULARY BUILDER</h3>
      <p>${LAB} levels${Object.values(window.SP_BOOKS || {}).map((b) => `, and the words of ${b.name[0] + b.name.slice(1).toLowerCase()}`).join('')}. Skip what you know, start with ${START} words, master them and one more joins.</p>
      <div class="phase-strip two">${Object.entries(DIRS).map(bar).join('')}</div>
      <div class="action-row wm-card"><button class="btn btn-secondary" data-go="vocab">OPEN VOCABULARY</button><button class="btn btn-secondary" data-aloud-open>ASK ME ALOUD</button><button class="btn btn-ghost" data-map-open>MY WORD MAP</button></div>
    </article>`;
  }

  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-aloud-open]')) { root().style = 'aloud'; K().go('vocab'); } });
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-map-open]')) window.SPMap.open(); });
  function stop() { whole = false; alone(false); window.SPTalk.stop(); quietDown(); clearTimeout(advance); cur = null; last = null; prev = null; logged = null; keepGoing = false; }

  // Esc first leaves words-only; app.js goes to the index when this returns false.
  function esc() { if (!cur || !isAlone()) return false; showWhole(true); return true; }

  function key(e) {
    if (window.SPTalk.on()) { window.SPTalk.key(e); return; }
    if (!cur || e.repeat || e.target.id === 'typed' || window.SPMap.on()) return;
    if (e.key === 'Enter') {
      if (e.target.closest && e.target.closest('button, a, summary')) return; // a focused control handles its own Enter
      e.preventDefault();
      if (cur.state === 'intro') introDone(); else if (cur.state === 'result') next();
    } else if ((e.key === 'f' || e.key === 'F') && !K().$('#words-enter').hidden) showWhole(false);
    else if (cur.state === 'level') { if (LEVELS[e.key]) setLevel(+e.key); }
    else if (cur.state === 'check' && (e.key === '1' || e.key === '2')) checkAnswer(e.key === '1');
    else if (cur.state === 'check' && (e.key === 'z' || e.key === 'Z')) undoCheck();
    else if (cur.state === 'ask' && cur.opts && /^[1-4]$/.test(e.key)) answer(+e.key - 1);
    else if (cur.state === 'ask' && cur.aloud) {
      const onButton = e.target.closest && e.target.closest('button, a, summary'), k = e.key.toLowerCase(), p = cur.phase;
      const move = p === 'reveal' ? { 1: 'yes', 2: 'no' }[k]
        : k === ' ' ? { quiet: 'speak', blocked: 'again', self: 'reveal' }[p] : { r: 'again', w: cur.shown ? null : 'show', d: 'dunno' }[k];
      if (k === ' ' && onButton) return; // a focused button handles its own space
      if (k === ' ') e.preventDefault(); // no scrolling
      if (move) MOVES[move](); else if (k === 'k' && p !== 'reveal') dropWord();
    }
    else if (cur.state === 'ask' && cur.opts && (e.key === 'k' || e.key === 'K')) dropWord();
    else if ((e.key === 'r' || e.key === 'R') && cur.w && (cur.state === 'result' || cur.dir === 'zh-en')) V.speak(cur.w.zh);
  }

  // The voice list arrives late: add the play buttons, unless that would wipe something being typed.
  function voices() { if (window.SPTalk.on()) { window.SPTalk.voices(); return; } if (window.SPMap.on()) return; if (cur && cur.state !== 'result' && !K().$('#typed')) draw(); }

  // For texts.js: how far a word of a text is (for reading, so 中文 → EN), and opening the builder on a text.
  window.SPVocab = {
    status(t, w) {
      if (registered('zh-en', w)) return 'known';
      const p = t.prog('zh-en');
      return p.active.includes(w.zh) || p.todo.includes(w.zh) ? 'learn' : 'new';
    },
    // For arrange.js. Words mastered or known in either direction, newest first.
    mastered() {
      const out = new Map();
      Object.keys(DIRS).forEach((dir) => Object.keys(data(dir).words).forEach((zh) => {
        const w = BY.get(zh) || window.SPTexts.all().map((t) => t.by.get(zh)).find(Boolean);
        if (w && registered(dir, w)) out.set(zh, { w, t: Math.max(stats(dir, w).t, (out.get(zh) || { t: 0 }).t) });
      }));
      return Array.from(out.values()).sort((a, b) => b.t - a.t).map((x) => x.w);
    },
    // Words the learner is still on the way to: the whole word list and the unknown words of the texts, minus the mastered ones.
    ahead() {
      const have = new Set(this.mastered().map((w) => w.zh)), out = new Set(WORDS.filter((w) => w.tier <= LAB || this.state(w) !== 'none').map((w) => w.zh)); // a textbook's words count once you start them
      window.SPTexts.all().forEach((t) => Object.keys(DIRS).forEach((dir) => { const p = t.prog(dir); p.active.concat(p.todo).forEach((z) => out.add(z)); }));
      have.forEach((z) => out.delete(z));
      return out;
    },
    // For map.js. How far a word is: 'say' (EN → 中文 known or mastered), 'read' (中文 → EN), 'learn' or 'none'.
    words: () => WORDS,
    state(w) {
      if (registered('en-zh', w)) return 'say';
      if (registered('zh-en', w)) return 'read';
      return Object.keys(DIRS).some((dir) => data(dir).active.includes(w.zh) || window.SPTexts.all().some((t) => { const p = t.prog(dir); return p.active.includes(w.zh) || p.todo.includes(w.zh); })) ? 'learn' : 'none';
    },
    // Words of your texts that aren't on the lab's list, once you know them or are learning them.
    fromTexts() {
      const out = new Map();
      window.SPTexts.all().forEach((t) => t.words.forEach((w) => { if (!BY.has(w.zh) && !out.has(w.zh) && this.state(w) !== 'none') out.set(w.zh, w); }));
      return Array.from(out.values());
    },
    // Could be the next one to learn in the direction practised now.
    open: (w) => !registered(root().dir, w) && !data(root().dir).active.includes(w.zh),
    // What the map's button does with a word: learn it, first in the direction practised now.
    way(w) { const d = root().dir, o = d === 'en-zh' ? 'zh-en' : 'en-zh'; return !registered(d, w) ? d : !registered(o, w) ? o : null; },
    action(w) {
      if (!BY.has(w.zh)) return '';
      const dir = this.way(w);
      return !dir ? '' : data(dir).active.includes(w.zh) ? 'PRACTISE IT' : dir === 'en-zh' && this.state(w) === 'read' ? 'LEARN TO SAY IT' : 'LEARN IT NOW';
    },
    learn(w) {
      const dir = this.way(w);
      root().dir = dir;
      data(dir).level = w.tier;
      if (!data(dir).active.includes(w.zh)) setLearning(dir, w);
      S.save();
      K().go('vocab');
    },
    // Words missed when reading a text aloud: they are practised first, from the start; the other words being learned join after them.
    again(t, zhs) {
      this.useText(t.id);
      const p = t.prog('zh-en'), list = zhs.filter((z) => t.by.has(z));
      list.forEach((z) => Object.assign(stats('zh-en', t.by.get(z)), { known: false, checked: true, streak: 0, seen: false, again: true }));
      const rest = p.active.filter((z) => !list.includes(z)), done = rest.filter((z) => t.by.has(z) && isMastered('zh-en', t.by.get(z)));
      p.todo = Array.from(new Set(rest.filter((z) => !done.includes(z)).concat(p.todo))).filter((z) => !list.includes(z));
      p.active = list.concat(done);
      p.go = true;
      S.save();
    },
    useText(id) { root().dir = 'zh-en'; data('zh-en').level = id; S.save(); }
  };
  window.SP_VIEWS = Object.assign(window.SP_VIEWS || {}, { vocab: { label: 'VOCAB', card, render, stop, key, esc, voices } });
})();
