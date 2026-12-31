/* SPEAKPACE // TEXTS: learn the words of a text first, then read it.
 * 1. Paste a Chinese text; COPY PROMPT gives a prompt for any AI. 2. Paste the AI's answer back (format below).
 * 3. The vocabulary builder checks every word of the text that isn't known or mastered yet, then drills the unknown ones.
 * 4. Read the text here, aloud: the microphone follows (reading.js), and the words you miss, look up or get stuck on are
 *    listed at the end, ready to be practised. A click on a word shows its pinyin and meaning.
 * Grammar: structures the lab already teaches are linked; new ones become the extra level "TX" (learn, recognize,
 * produce, sprint), rebuilt from all saved texts by sync().
 *
 * Readings that come with the lab (js/content-readings3.js, one story per lesson of Book 3) have a shelf of their own on the same page.
 * Only your progress on them is saved (texts.shelf), and they can't be deleted.
 *
 * Answer format (one item per line, fields separated by |):
 *   TITLE: …        TEXT: (the whole text, any number of lines)
 *   WORDS:          zh | pinyin | meaning; other meaning; …
 *   GRAMMAR:        LAB: pattern-id | sentence from the text
 *                   NEW: frame | key words in order, joined by .. | meaning | note
 *                   EX: English | Chinese | pinyin        (belongs to the NEW line above it)
 */
(function () {
  'use strict';
  const S = window.SPStore, G = window.SPGrade, V = window.SPSpeech;
  const LAB = window.SP_LEVELS.flatMap((lv) => lv.patterns);
  const DRAFT = { text: '', answer: '' };
  let mode = null;   // null: list, 'add', or a text id
  let picked = null; // word open in the reader
  let begin = false; // the text was just opened to be read: start listening
  // Reading aloud: { t, f: the follower, on: 'listen' | 'pause' | 'tap' (no microphone) | 'closing' | 'result', quiet, moved, … }
  let run = null;
  const K = () => window.SP_KIT;
  const HAN = /[\u3400-\u9fff]/;
  const han = (s) => (s.match(/[\u3400-\u9fff]/g) || []).join('');

  /* ───────────── Model ───────────── */
  function root() {
    const t = S.state.texts && typeof S.state.texts === 'object' ? S.state.texts : (S.state.texts = {});
    if (!Array.isArray(t.list)) t.list = [];
    return t;
  }
  // A reading of the lab: what is saved of it (prog, read), on top of the story itself.
  const SHELF = new Map((window.SP_READINGS || []).map((r) => [r.id, r]));
  function shelved(id) {
    if (!SHELF.has(id)) return null;
    const kept = root().shelf = root().shelf || {}, s = (kept[id] = kept[id] || {});
    if (Object.getPrototypeOf(s) !== SHELF.get(id)) Object.setPrototypeOf(s, SHELF.get(id));
    return s;
  }
  let cache = new Map(); // id → text with word objects, as the vocabulary builder wants them
  function get(id) {
    const raw = root().list.find((t) => t.id === id) || shelved(id);
    if (!raw) return null;
    const hit = cache.get(id);
    if (hit && hit.raw === raw) return hit;
    const words = raw.words.map(([zh, py, en, also]) => ({ zh, py, en, also: also || [], alt: [], tier: 0 }));
    const t = {
      id, raw, title: raw.title, words, by: new Map(words.map((w) => [w.zh, w])),
      prog(dir) { raw.prog = raw.prog || {}; return (raw.prog[dir] = raw.prog[dir] || { active: [], todo: [], go: false }); },
      sentence(zh) { return (raw.body.match(/[^。！？!?\n]+[。！？!?]?[」』”]?/g) || []).map((s) => s.trim()).find((s) => s.includes(zh)) || ''; }
    };
    cache.set(id, t);
    return t;
  }
  const own = () => root().list.map((t) => get(t.id));
  const shelf = () => Array.from(SHELF.keys(), get);
  const begun = ({ raw }) => !!raw.read || Object.values(raw.prog || {}).some((p) => p.go || p.active.length || p.todo.length);
  const all = () => own().concat(shelf().filter(begun)); // yours, and the lab's once you start them

  // The TX level: every new structure of every text, once each.
  function sync() {
    const L = window.SP_LEVELS, at = L.findIndex((lv) => lv.custom), pats = new Map();
    root().list.forEach((t) => t.grammar.forEach((g) => { if (!g.ref && !pats.has(g.id)) pats.set(g.id, g); }));
    if (at >= 0) L.splice(at, 1);
    if (pats.size) L.push({ id: 'TX', custom: true, code: 'FROM YOUR TEXTS', title: 'YOUR TEXTS', band: 'MINE', limit: 10, summary: 'Structures found in the texts you added.', patterns: Array.from(pats.values()) });
  }

  /* ───────────── The prompt ───────────── */
  const prompt = (text) => `I am learning to read Mandarin. Prepare the text at the end for my vocabulary trainer.

Answer with ONE code block and nothing else, in exactly this format. Fields are separated by | and every item is on its own line.

TITLE: short title in English
TEXT:
the complete text, unchanged, with its line breaks
WORDS:
word | pinyin with tone marks | short English meaning; other meaning
GRAMMAR:
LAB: id | the sentence of the text that uses it
NEW: structure | its fixed words in order, joined by .. | short English meaning | one or two sentences on how to use it
EX: English | Chinese | pinyin

Rules
- Use Traditional characters (Taiwan usage) everywhere. If the text is in Simplified characters, convert it.
- WORDS: every different word of the text, in order of appearance, including easy words, particles and measure words. Split the text into words the way a dictionary does. Write each word exactly as it stands in the text, so that together the words cover every character.
- Give the meaning the word has in this text first. Put (name) after the meaning of people and places. If two words would get the same meaning, add a few words that tell them apart.
- GRAMMAR: the structures a learner needs to follow this text, at most 8. If one is in the list below, use a LAB line with its id. Otherwise use a NEW line.
- After each NEW line write 8 EX lines: first the sentence of the text (shortened if it is long), then 7 short, natural sentences that use the structure. Every Chinese sentence must contain the fixed words in that order.
- Example of a NEW line: NEW: 越…越… | 越..越 | the more …, the more … | Put a verb or adjective after each 越.

Structures my trainer already has (id: structure)
${LAB.map((p) => `${p.id}: ${p.frame}`).join('\n')}

The text
${text.trim() || '(paste the text here)'}`;

  /* ───────────── Reading the answer ───────────── */
  function parse(src, fallback) {
    const out = { title: '', body: '', words: [], grammar: [], notes: [], errors: [] };
    let part = null, pat = null, dropped = 0;
    const body = [], seen = new Set();
    src.replace(/\r/g, '').split('\n').forEach((line) => {
      if (/^\s*```/.test(line)) return;
      const h = line.match(/^[\s#*]*(TITLE|TEXT|WORDS|GRAMMAR)\s*\**\s*[:：]\s*\**\s*(.*)$/i);
      if (h) {
        part = h[1].toUpperCase();
        if (part === 'TITLE') { out.title = h[2].replace(/\*+$/, '').trim(); part = null; } else if (part === 'TEXT' && h[2].trim()) body.push(h[2]);
        return;
      }
      if (part === 'TEXT') { body.push(line); return; }
      if (!part || !line.trim()) return;
      const cells = line.trim().replace(/^[-*•]\s+|^\d+[.)]\s+/, '').replace(/^[|｜]|[|｜]$/g, '').split(/[|｜]/).map((c) => c.trim().replace(/^\*\*|\*\*$/g, ''));
      if (part === 'WORDS') {
        const [zh, py, en] = cells;
        if (!zh || !HAN.test(zh) || seen.has(zh)) return;
        if (!py || !en) { dropped++; return; }
        const means = en.split(/[;；]/).map((m) => m.trim()).filter(Boolean);
        if (!means.length) { dropped++; return; }
        seen.add(zh);
        out.words.push([zh, py, means.slice(0, 2).join(' / '), means]);
        return;
      }
      const g = cells[0].match(/^\W*(LAB|NEW|EX)\s*[:：]\s*(.*)$/i);
      if (!g) return;
      const kind = g[1].toUpperCase(), first = g[2].trim();
      if (kind === 'LAB') { pat = null; if (LAB.some((p) => p.id === first)) out.grammar.push({ ref: first, from: cells[1] || '' }); }
      else if (kind === 'NEW') {
        const keys = (cells[1] || first).split(/\.{2,}|…+/).map((k) => G.norm(k)).filter((k) => HAN.test(k));
        pat = null;
        if (!keys.length || !cells[2]) { dropped++; return; }
        const have = LAB.find((p) => han(p.frame) === han(first));
        if (have) { out.grammar.push({ ref: have.id, from: '' }); return; }
        const re = keys.map((k) => k.split(/[\/／]/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')).map((k) => `(?:${k})`).join('.*');
        pat = { id: 'tx-' + keys.join('-'), frame: first, gloss: cells[2], note: cells[3] || '', re, all: [] };
        out.grammar.push(pat);
      } else if (pat && cells.length >= 3) {
        const zh = cells[1];
        if (zh && HAN.test(zh) && new RegExp(pat.re).test(G.norm(zh))) pat.all.push([first, zh, cells[2]]); else dropped++;
      }
    });
    out.body = body.join('\n').trim() || (fallback || '').trim();
    out.grammar = out.grammar.filter((g, i, a) => a.findIndex((x) => (x.ref || x.id) === (g.ref || g.id)) === i).map((g) => {
      if (g.ref) return g;
      const { all: s, ...rest } = g;
      if (s.length < 4) { out.notes.push(`${g.frame} was left out: it needs at least 4 usable example sentences.`); return null; }
      return Object.assign(rest, { from: s[0][1], ex: s.slice(0, 2).map(([en, zh, py]) => [zh, py, en]), drills: s.slice(2).map(([en, zh, py]) => [en, zh, py, []]) });
    }).filter(Boolean);

    const missing = out.words.filter(([zh]) => !out.body.includes(zh));
    if (out.body && missing.length) { out.words = out.words.filter((w) => !missing.includes(w)); out.notes.push(`Left out, not in the text: ${missing.map((w) => w[0]).join('、')}`); }
    if (dropped) out.notes.push(`${dropped} line${dropped > 1 ? 's' : ''} skipped because the format was off.`);
    if (!out.body) out.errors.push('No text found: the answer needs a TEXT: part.');
    if (!out.words.length) out.errors.push('No words found: the answer needs a WORDS: part with lines like 朋友 | péngyou | friend.');
    if (out.body && out.words.length) {
      const gaps = new Set(tokens(out.body, new Map(out.words.map((w) => [w[0], w]))).filter((t) => !t.w).flatMap((t) => han(t.text).split('')).filter(Boolean));
      if (gaps.size) out.notes.push(`No meaning given for: ${Array.from(gaps).slice(0, 20).join('、')}${gaps.size > 20 ? '…' : ''}`);
    }
    out.title = out.title || out.body.replace(/\s/g, '').slice(0, 12) || 'TEXT';
    return out;
  }

  // Cuts the text into its listed words, longest first.
  function tokens(text, by) {
    const max = Math.max(1, ...Array.from(by.keys(), (z) => z.length)), out = [];
    for (let i = 0; i < text.length;) {
      let n = Math.min(max, text.length - i);
      while (n && !by.has(text.slice(i, i + n))) n--;
      if (n) { out.push({ text: text.slice(i, i + n), w: by.get(text.slice(i, i + n)) }); i += n; continue; }
      if (out.length && !out[out.length - 1].w) out[out.length - 1].text += text[i]; else out.push({ text: text[i], w: null });
      i++;
    }
    return out;
  }

  /* ───────────── Screens ───────────── */
  const readiness = (t) => { // share of the running text you know, not just of the word list
    const ts = tokens(t.raw.body, t.by).filter((x) => x.w), ok = ts.filter((x) => window.SPVocab.status(t, x.w) === 'known').length;
    return ts.length ? ok / ts.length : 0;
  };
  const counts = (t) => { const c = { known: 0, learn: 0, new: 0 }; t.words.forEach((w) => { c[window.SPVocab.status(t, w)]++; }); return c; };
  const patternOf = (g) => {
    const L = window.SP_LEVELS, id = g.ref || g.id;
    const li = L.findIndex((lv) => lv.patterns.some((p) => p.id === id));
    return li < 0 ? null : { li, lv: L[li], p: L[li].patterns.find((p) => p.id === id) };
  };

  function shell(eyebrow, title, right) {
    return `<div class="level-head">
      ${mode ? '<button class="btn btn-ghost btn-sm" data-mode="">← ALL TEXTS</button>' : '<button class="btn btn-ghost btn-sm" data-go="index">← INDEX [ESC]</button>'}
      <div><div class="eyebrow">${eyebrow}</div><h2>${title}</h2></div>${right || '<span></span>'}</div>`;
  }

  function render() {
    const { $, $$ } = K();
    if (mode && mode !== 'add' && !get(mode)) mode = null;
    $('#main').innerHTML = mode === 'add' ? addHTML() : mode ? readHTML(get(mode)) : listHTML();
    $$('[data-mode]').forEach((b) => { b.onclick = () => { endRun(); mode = b.dataset.mode || null; begin = !!mode && mode !== 'add'; picked = null; render(); window.scrollTo(0, 0); }; });
    $$('[data-learn]').forEach((b) => { b.onclick = () => learn(b.dataset.learn); });
    $$('[data-again]').forEach((b) => { b.onclick = () => practise(get(b.dataset.again)); });
    $$('[data-delete]').forEach((b) => { b.onclick = () => remove(b.dataset.delete); });
    if (mode === 'add') bindAdd(); else if (mode) bindRead(get(mode));
  }
  function learn(id) { window.SPVocab.useText(id); K().go('vocab'); }
  function remove(id) {
    const t = get(id);
    if (!window.confirm(`Delete "${t.title}" and the grammar that came with it? Your progress on its words is kept.`)) return;
    root().list = root().list.filter((x) => x.id !== id);
    cache.delete(id);
    mode = null;
    S.save(); sync(); K().renderNav(); render();
  }

  const grid = (ts) => {
    const { esc } = K();
    return `<div class="modules-grid practice-grid">${ts.map((t) => {
      const c = counts(t), r = Math.round(readiness(t) * 100);
      return `<article class="module-card"><div class="module-top"><span class="module-tag">${t.raw.lesson ? `LESSON ${t.raw.lesson} · ` : ''}${t.words.length} WORDS · ${t.raw.grammar.length} STRUCTURES</span><span class="module-best tabular">${r}% READY</span></div>
        <h3>${esc(t.title)}</h3><p class="zh text-peek">${esc(t.raw.body.replace(/\s+/g, ' ').slice(0, 48))}…</p>
        <div class="phase-strip"><div class="phase-cell"><span>KNOWN</span><strong class="tabular">${c.known}</strong></div><div class="phase-cell"><span>LEARNING</span><strong class="tabular">${c.learn}</strong></div><div class="phase-cell"><span>NOT CHECKED</span><strong class="tabular">${c.new}</strong></div></div>
        <div class="action-row"><button class="btn btn-primary" data-learn="${t.id}">LEARN WORDS</button><button class="btn btn-secondary" data-mode="${t.id}">READ ALOUD</button></div>${owed(t).length ? `<button class="btn btn-ghost btn-full" data-again="${t.id}">PRACTISE THE ${owed(t).length} MISSED</button>` : ''}</article>`;
    }).join('')}</div>`;
  };
  function listHTML() {
    const ts = own();
    return `${shell('Paste a text · Learn its words · Read it', 'TEXTS', '<button class="btn btn-primary" data-mode="add">+ ADD A TEXT</button>')}
      ${ts.length ? grid(ts)
        : `<section class="panel drill-card"><p class="prose">Pick something you want to read: a page of a book, a news item, a message. Any AI turns it into a word list, you learn the words you don't know, then you read it.</p>
          <div class="action-row"><button class="btn btn-primary btn-lg" data-mode="add">ADD YOUR FIRST TEXT</button></div></section>`}
      ${SHELF.size ? `<div class="section-head"><h2>BOOK 3 // ONE STORY PER LESSON</h2><span class="section-hint">Written for this lab with the words and structures of 實用視聽華語 3</span></div>${grid(shelf())}` : ''}`;
  }

  function addHTML() {
    const { esc } = K();
    return `${shell('One page at a time works best', 'ADD A TEXT')}
      <section class="panel drill-card">
        <div class="q-label">1 · Paste the Chinese text (up to about 600 characters)</div>
        <textarea class="type-input text-in" id="tx-src" rows="5" lang="zh-Hant" aria-label="Chinese text">${esc(DRAFT.text)}</textarea>
        <div class="action-row"><button class="btn btn-primary" id="tx-copy">COPY PROMPT</button><span class="loop-hint" id="tx-len"></span></div>
        <details class="vocab-list"><summary>SEE THE PROMPT</summary><textarea class="type-input text-in text-prompt" id="tx-prompt" rows="10" readonly aria-label="Prompt"></textarea></details>
        <div class="q-label">2 · Send it to any AI (Claude, ChatGPT, Gemini…), then paste its whole answer here</div>
        <textarea class="type-input text-in" id="tx-answer" rows="8" aria-label="Answer from the AI" placeholder="TITLE: …">${esc(DRAFT.answer)}</textarea>
        <div id="tx-result" role="status"></div>
        <div class="action-row"><button class="btn btn-primary" id="tx-add" disabled>ADD AND LEARN THE WORDS</button></div>
      </section>`;
  }
  // Copies the prompt in a textarea that sits inside a <details>.
  async function copy(box) {
    let ok = true;
    try { await navigator.clipboard.writeText(box.value); } catch (e) {
      box.closest('details').open = true; box.focus(); box.select();
      ok = document.execCommand('copy');
    }
    K().toast(ok ? 'Prompt copied // Paste it into any AI' : 'Copy blocked // Select the prompt and press Ctrl+C', !ok);
  }
  function bindAdd() {
    const { $, esc } = K();
    const src = $('#tx-src'), ans = $('#tx-answer');
    let got = null;
    const showPrompt = () => {
      const n = han(src.value).length;
      $('#tx-prompt').value = prompt(src.value);
      $('#tx-len').textContent = n ? `${n} CHARACTERS${n > 600 ? ' · Long: the AI may cut its answer short, split it' : ''}` : 'No text yet: the prompt will have a place for it';
    };
    const check = () => {
      got = null;
      if (ans.value.trim()) {
        const r = parse(ans.value, src.value), lab = r.grammar.filter((g) => g.ref).length;
        if (!r.errors.length) got = r;
        $('#tx-result').innerHTML = r.errors.length ? `<div class="verdict bad">${r.errors.map(esc).join('<br>')}</div>`
          : `<div class="verdict ok">✓ ${esc(r.title)} · ${r.words.length} WORDS · ${r.grammar.length} STRUCTURES (${r.grammar.length - lab} NEW)</div>${r.notes.map((n) => `<p class="prose text-note">${esc(n)}</p>`).join('')}`;
      } else $('#tx-result').innerHTML = '';
      $('#tx-add').disabled = !got;
    };
    src.oninput = () => { DRAFT.text = src.value; showPrompt(); check(); };
    ans.oninput = () => { DRAFT.answer = ans.value; check(); };
    $('#tx-copy').onclick = () => copy($('#tx-prompt'));
    $('#tx-add').onclick = () => {
      if (!got) return;
      const id = 't' + Date.now().toString(36);
      root().list.unshift({ id, t: Date.now(), title: got.title, body: got.body, words: got.words, grammar: got.grammar });
      DRAFT.text = DRAFT.answer = '';
      mode = id;
      S.log('TEXT', 'ALL', `added ${got.title} · ${got.words.length} words`);
      S.save(); sync(); learn(id);
    };
    showPrompt(); check();
  }

  function readHTML(t) {
    const { esc, sayBtn } = K();
    const r = Math.round(readiness(t) * 100), c = counts(t), show = root().pinyin || 'off';
    let n = 0; // number of the word in the whole text, as in flat()
    const paras = parts(t).map((p) => `<div class="text-par">${sayBtn(p.text) || '<span></span>'}<p lang="zh-Hant">${p.ts.map((k) => {
      const at = n++;
      if (!k.w) return esc(k.text);
      const s = window.SPVocab.status(t, k.w), rt = show === 'all' || (show === 'new' && s !== 'known');
      return `<span role="button" tabindex="0" class="tok ${s}" data-tok="${esc(k.w.zh)}" data-at="${at}">${rt ? `<ruby>${esc(k.text)}<rt>${esc(k.w.py)}</rt></ruby>` : esc(k.text)}</span>`;
    }).join('')}</p></div>${n++, ''}`).join('');
    const gram = t.raw.grammar.map((g) => {
      const x = patternOf(g);
      if (!x) return '';
      const open = K().unlocked(x.li);
      return `<article class="module-card"><div class="module-top"><span class="module-tag">${x.lv.custom ? 'NEW · FROM YOUR TEXTS' : `${x.lv.id} // ${esc(x.lv.band)}`}</span></div>
        <div class="frame">${esc(x.p.frame)}</div><p><strong>${esc(x.p.gloss)}</strong><br>${esc(x.p.note)}</p>${g.from ? `<div class="zh">${esc(g.from)}</div>` : ''}
        <button class="btn btn-secondary btn-full" data-gram="${x.li}:${esc(x.p.id)}" ${open ? '' : 'disabled'}>${open ? 'PRACTISE' : `${x.lv.id} IS LOCKED`}</button></article>`;
    }).join('');
    return `${shell(`${r}% READY · ${c.known} KNOWN · ${c.learn} LEARNING · ${c.new} NOT CHECKED`, esc(t.title), `<button class="btn btn-primary" data-learn="${t.id}">LEARN WORDS</button>`)}
      <section class="panel text-read" id="reader">
        <div class="read-bar" id="read-bar" role="status"></div>
        <div class="drill-top"><span class="text-key"><span class="tok learn">字</span> LEARNING <span class="tok new">字</span> Not checked · Click a word for its meaning</span>
          <span class="style-tabs" role="group" aria-label="Pinyin"><span class="loop-hint">PINYIN</span>${[['off', 'OFF'], ['new', 'NEW WORDS'], ['all', 'ALL']].map(([id, l]) => `<button class="chip ${show === id ? 'active' : ''}" aria-pressed="${show === id}" data-pin="${id}">${l}</button>`).join('')}</span></div>
        ${paras}
        <div class="text-gloss" id="gloss" role="status"></div>
      </section>
      ${gram ? `<div class="section-head"><h2>GRAMMAR IN THIS TEXT</h2></div><div class="modules-grid pattern-grid">${gram}</div>` : ''}
      ${SHELF.has(t.id) ? '' : `<div class="action-row"><button class="btn btn-ghost btn-sm text-danger" data-delete="${t.id}">DELETE THIS TEXT</button></div>`}`;
  }
  /* ───────────── Reading aloud ───────────── */
  // The paragraphs cut into words, and the same as one list with a line break after each paragraph.
  const parts = (t) => t.raw.body.split(/\n+/).filter((p) => p.trim()).map((text) => ({ text, ts: tokens(text, t.by) }));
  const flat = (t) => parts(t).flatMap((p) => p.ts.concat({ text: '\n', w: null }));
  const owed = (t) => ((t.raw.read && t.raw.read.words) || []).filter((z) => t.by.has(z));
  function practise(t) {
    const list = owed(t);
    endRun();
    window.SPVocab.again(t, list);
    t.raw.read.words = [];
    S.save();
    K().go('vocab');
  }
  const WAIT = 4000, WAIT_STOP = 6500; // ms of silence before the next word is shown; longer at the end of a sentence

  function startRun(t) {
    endRun();
    root().aloud = true;
    S.save();
    const ts = flat(t);
    run = { t, ts, f: window.SPReading.follow(ts), on: V.canListen ? 'listen' : 'tap', quiet: 0, moved: 0, open: '', peek: 0, gloss: startRun.gloss };
    picked = null; run.gloss();
    if (run.on === 'tap') { paint(); return; }
    listen();
    run.clock = setInterval(watch, 400);
  }
  function endRun() { if (!run) return; const r = run; run = null; clearInterval(r.clock); clearTimeout(r.end); V.stop(); }

  function listen() {
    const r = run, go = (r.go = (r.go || 0) + 1), still = () => run === r && r.go === go && r.on !== 'result';
    let any = false;
    V.hush();
    Object.assign(r, { on: 'listen', open: '', moved: Date.now() });
    V.follow({
      onHear: (guesses) => { if (!still()) return; any = true; r.quiet = 0; r.moved = Date.now(); r.said = guesses[0]; r.f.hear(guesses); r.peek = r.f.front; paint(); },
      onInterim: (text) => { if (!still()) return; const same = text === r.open; r.open = text; if (text && !same) { any = true; r.moved = Date.now(); r.peek = r.f.peek(text); } paint(); },
      onEnd: (error) => {
        if (!still()) return;
        r.open = '';
        if (r.on === 'closing') { finish(); return; }
        if (error && !/no-speech|aborted/.test(error)) { // no microphone or no service: mark the words by hand
          r.on = 'tap';
          K().toast(/not-allowed|audio-capture/.test(error) ? 'No microphone // Tap the words you miss' : 'Speech service unavailable // Tap the words you miss', true);
          paint();
          return;
        }
        if (!any) r.quiet++;
        // A page opened as a file is asked for permission each time, so there it waits for you instead of asking again by itself.
        if (location.protocol === 'file:' || r.quiet > 2) { r.on = 'pause'; paint(); } else listen();
      }
    });
    paint();
  }
  // Read to the end, or stuck on a word?
  function watch() {
    const r = run;
    if (!r || r.on !== 'listen') return;
    const quiet = Date.now() - r.moved;
    // The browser can leave a stretch open long after it was said: once it stops changing, take it as it stands.
    if (r.open && r.open !== r.taken && quiet > 1500) { r.taken = r.open; r.f.hear([r.open]); r.peek = r.f.front; paint(); }
    const k = r.f.at(r.f.front);
    if (k < 0) { if (quiet > 900) close(); return; }
    if (!r.f.front || r.f.helped(k) || !r.ts[k].w) return;
    const fresh = k && !r.ts[k - 1].w && /[。！？!?\n]/.test(r.ts[k - 1].text);
    if (quiet > (fresh ? WAIT_STOP : WAIT)) help(k);
  }
  function help(k) { run.f.help(k); picked = run.ts[k].w.zh; run.gloss(); paint(); }
  function close() { // the last words may still be on their way from the microphone
    if (run.on !== 'listen') { finish(); return; }
    run.on = 'closing';
    paint();
    V.stop();
    const r = run;
    r.end = setTimeout(() => { if (run === r && r.on === 'closing') finish(); }, 2500);
  }
  function finish() {
    const r = run, x = r.f.result();
    r.go++; clearInterval(r.clock); clearTimeout(r.end);
    if (r.f.front || x.missed.length) {
      // tapped by hand, nothing was heard: everything not tapped counts as read
      const all = r.f.front ? x.judged : r.ts.filter((k) => k.w).length, ok = r.f.front ? x.read : all - x.missed.length;
      r.result = { score: all ? ok / all : 0, list: x.missed };
      r.t.raw.read = { t: Date.now(), score: r.result.score, words: Array.from(new Set(x.missed.map((m) => m.w.zh).concat(owed(r.t)))) };
      S.rep(r.result.score >= 0.8);
      S.answer('text read aloud', r.result.score >= 0.8, null, r.t.title, `${Math.round(r.result.score * 100)}%`);
      S.log('TEXT', 'READ', `${r.t.title} · ${Math.round(r.result.score * 100)}% · ${x.missed.length} missed`);
      S.save();
    } else r.result = { none: true };
    r.on = 'result';
    picked = null; r.gloss(); paint();
    if (K().$('#read-result')) K().$('#read-result').scrollIntoView({ block: 'nearest' });
  }
  function keep(zh) { // "I know this one": off the list
    run.result.list = run.result.list.filter((m) => m.w.zh !== zh);
    run.t.raw.read.words = run.t.raw.read.words.filter((z) => z !== zh);
    S.save(); paint();
  }

  // Puts the state of the reading on the page without redrawing the text.
  function paint() {
    const { $, $$, esc, sayBtn, bindSay } = K(), bar = $('#read-bar'), t = get(mode);
    if (!bar || !t) return;
    const on = run && run.on, live = on && on !== 'result';
    $('#reader').classList.toggle('aloud', !!live);
    const far = run && run.f.away(), next = live && on !== 'tap' ? run.f.at(Math.max(run.f.front, run.peek)) : -1;
    const upTo = run && run.peek >= run.f.size ? Infinity : next;
    $$('[data-at]').forEach((b) => {
      const k = +b.dataset.at, s = run ? run.f.state(k, far) : '';
      b.classList.toggle('was-read', s === 'read' || (!!live && !!s && s !== 'miss' && run.peek > run.f.front && k < upTo));
      b.classList.toggle('missed', s === 'miss');
      b.classList.toggle('here', k === next);
    });
    const here = live && next !== run.seen && $('.tok.here'); // keep the next word in sight
    if (here) {
      const y = here.getBoundingClientRect().top;
      if (run.f.front && (y < innerHeight * 0.25 || y > innerHeight * 0.65)) window.scrollBy({ top: y - innerHeight * 0.45, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      run.seen = next;
    }
    const btn = (id, label, cls) => `<button class="btn ${cls}" data-read="${id}">${label}</button>`, n = run && live ? run.f.result().missed.length : 0;
    const last = t.raw.read, due = owed(t).length;
    bar.innerHTML = !on ? `<div><strong>READ IT ALOUD</strong><p>${V.canListen ? 'The microphone follows you and collects the words you miss.' : 'This browser can’t listen (Chrome and Edge can). Tap the words you don’t know as you read.'}${last ? ` Last time: ${Math.round(last.score * 100)}%.` : ''}</p></div><div class="action-row">${btn('start', 'START READING', 'btn-primary')}${due ? btn('practise', `PRACTISE THE ${due} MISSED`, 'btn-secondary') : ''}</div>`
      : on === 'result' ? resultHTML()
        : `<div>${on === 'listen' ? `<div class="read-live"><span class="mic-dot"></span><span class="zh" lang="zh-Hant">${esc((run.open || run.said || '').slice(-22)) || (run.f.front ? 'LISTENING…' : 'LISTENING… START READING, FROM ANY SENTENCE')}</span></div>` : `<strong>${{ pause: 'PAUSED: THE MICROPHONE CLOSED', tap: 'TAP EVERY WORD YOU CAN’T READ', closing: 'CHECKING…' }[on]}</strong>`}
          <p>${n ? `${n} word${n > 1 ? 's' : ''} to practise so far` : on === 'tap' ? 'They go on your list.' : 'Stuck? Wait, and the next word shows itself.'}</p></div>
          <div class="action-row">${on === 'pause' ? btn('on', 'GO ON [SPACE]', 'btn-primary') : ''}${on === 'closing' ? '' : btn('done', 'DONE', on === 'pause' ? 'btn-secondary' : 'btn-primary') + btn('quiet', 'READ SILENTLY', 'btn-ghost')}</div>`;
    $$('[data-read]').forEach((b) => { b.onclick = () => ({ start: () => startRun(t), again: () => startRun(t), on: listen, done: close, practise: () => practise(t), quiet: () => { endRun(); root().aloud = false; S.save(); paint(); } })[b.dataset.read](); });
    $$('[data-keep]').forEach((b) => { b.onclick = () => keep(b.dataset.keep); });
    if (on === 'result') bindSay();

    function resultHTML() {
      const r = run.result;
      if (r.none) return `<div><strong>NOTHING HEARD</strong><p>No word of this text came through the microphone, so nothing was changed.</p></div><div class="action-row">${btn('again', 'TRY AGAIN', 'btn-primary')}</div>`;
      return `<div id="read-result" class="read-result"><div class="big-score tabular">${Math.round(r.score * 100)}%</div>
        <p>${r.list.length ? `${r.list.length} word${r.list.length > 1 ? 's' : ''} to practise again. Take out any the microphone got wrong.` : 'You read every word of what you read aloud.'}</p>
        ${r.list.map((m) => `<div class="vocab-row">${sayBtn(m.w.zh) || '<span></span>'}<span class="zh">${esc(m.w.zh)}</span><span class="py">${esc(m.w.py)}</span><span class="en">${esc(m.w.en)}<small>${m.helped ? 'shown or looked up' : m.heard ? `heard: ${esc(m.heard)}` : 'not heard'}</small></span><button class="btn btn-ghost btn-sm" data-keep="${esc(m.w.zh)}">I KNOW IT</button></div>`).join('')}
        <div class="action-row">${due ? btn('practise', `PRACTISE ${due === 1 ? 'THIS WORD' : `THESE ${due} WORDS`}`, 'btn-primary') : ''}${btn('again', 'READ AGAIN', due ? 'btn-secondary' : 'btn-primary')}</div></div>`;
    }
  }

  function bindRead(t) {
    const { $, $$, esc, sayBtn, bindSay, go } = K();
    const gloss = () => {
      $$('[data-tok]').forEach((b) => b.classList.toggle('open', b.dataset.tok === picked));
      const w = picked && t.by.get(picked);
      $('#gloss').innerHTML = w ? `<div class="answer">${sayBtn(w.zh) || '<span></span>'}<div><span class="zh">${esc(w.zh)}</span> <span class="py">${esc(w.py)}</span><div class="vocab-en">${esc(w.also.length && !SHELF.has(t.id) ? w.also.join('; ') : w.en)}</div></div></div>` : '<span class="loop-hint">Click any word</span>';
      bindSay();
    };
    if (run && run.t !== t) endRun();
    startRun.gloss = gloss; // the word box of the page now on screen
    if (run) run.gloss = gloss;
    $$('[data-tok]').forEach((b) => { // spans, not buttons: after a button box, punctuation could wrap onto the next line
      b.onclick = () => {
        picked = picked === b.dataset.tok ? null : b.dataset.tok; gloss();
        if (run && picked && run.on !== 'result' && run.on !== 'closing') { run.f.help(+b.dataset.at); run.moved = Date.now(); paint(); } // looked up while reading
      };
      b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } };
    });
    $$('[data-pin]').forEach((b) => { b.onclick = () => { root().pinyin = b.dataset.pin; S.save(); render(); $(`[data-pin="${b.dataset.pin}"]`).focus({ preventScroll: true }); }; });
    $$('[data-gram]').forEach((b) => { const [li, id] = b.dataset.gram.split(':'); b.onclick = () => go('level', { level: +li, phase: 'produce', pattern: id }); });
    gloss();
    const go1 = begin && root().aloud !== false;
    begin = false;
    if (go1) startRun(t); else paint();
  }

  function card() {
    const ts = own(), best = ts[0] || shelf().find((t) => !t.raw.read) || shelf()[0];
    return `<article class="module-card">
      <div class="module-top"><span class="module-tag">TEXTS // ${ts.length} SAVED${SHELF.size ? ` · ${SHELF.size} FROM BOOK 3` : ''}</span></div>
      <h3>READ A TEXT</h3>
      <p>Paste any Chinese text or pick a Book 3 story, learn the words you don't know, then read it.</p>
      <div class="phase-strip two">
        <div class="phase-cell"><span>${ts.length ? 'LATEST' : 'NEXT STORY'}</span><strong class="text-clip">${best ? K().esc(best.title) : '—'}</strong></div>
        <div class="phase-cell"><span>READY TO READ</span><strong class="tabular">${best ? Math.round(readiness(best) * 100) + '%' : '—'}</strong><div class="bar-track"><div class="bar-fill" style="width:${best ? readiness(best) * 100 : 0}%"></div></div></div>
      </div>
      <button class="btn btn-secondary btn-full" data-go="texts">OPEN TEXTS</button>
    </article>`;
  }

  window.SPTexts = { get, all, sync, parse, prompt, tokens, copy, open(id) { endRun(); mode = id; begin = true; picked = null; K().go('texts'); } };
  window.SP_VIEWS = Object.assign(window.SP_VIEWS || {}, { texts: { label: 'TEXTS', card, render, stop() { endRun(); picked = null; }, key(e) { if (e.key === ' ' && run && run.on === 'pause' && !(e.target.closest && e.target.closest('button, a, [role=button]'))) { e.preventDefault(); listen(); } }, voices() { if (mode !== 'add') render(); } } });
})();
