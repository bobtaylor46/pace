// Checks SPEAKPACE content: every example, answer and accepted alternative must use its pattern,
// every answer must grade as correct against itself, and ids must be unique.
// Usage: node tools/verify.js
const fs = require('fs');
const path = require('path');
const G = require('../js/speech.js');
global.window = {};
new Function('window', fs.readFileSync(path.join(__dirname, '../js/content.js'), 'utf8'))(global.window);
new Function('window', fs.readFileSync(path.join(__dirname, '../js/content-more.js'), 'utf8'))(global.window);
new Function('window', fs.readFileSync(path.join(__dirname, '../js/content-extra.js'), 'utf8'))(global.window);

let bad = 0, checks = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
const ids = new Set();
for (const lv of window.SP_LEVELS) {
  for (const p of lv.patterns) {
    if (ids.has(p.id)) fail(`duplicate pattern id ${p.id}`);
    ids.add(p.id);
    try { new RegExp(p.re); } catch (e) { fail(`${p.id} bad regex`); continue; }
    if (p.ex.length < 2) fail(`${p.id} needs 2 examples`);
    p.ex.forEach(([zh]) => { checks++; if (!G.usesPattern(zh, p)) fail(`${lv.id} ${p.id} example misses pattern: ${zh}`); });
    if (p.drills.length < 8) fail(`${p.id} needs 8 drills`);
    p.drills.forEach((d) => {
      [d[1]].concat(d[3]).forEach((a) => {
        checks++;
        if (!G.usesPattern(a, p)) fail(`${lv.id} ${p.id} answer misses pattern: ${a}`);
        const g = G.grade(a, d, p);
        if (!g.ok) fail(`${lv.id} ${p.id} answer does not grade as correct: ${a}`);
      });
      checks++;
      if (G.grade('我不知道', d, p).ok) fail(`${lv.id} ${p.id} a wrong answer grades as correct: ${d[0]}`);
      if (!/[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(d[2])) fail(`${lv.id} ${p.id} missing pinyin: ${d[1]}`);
    });
  }
}

// Vocabulary and sentence tiles: both must come from the sentences above.
['content-words', 'content-order'].forEach((f) => new Function('window', fs.readFileSync(path.join(__dirname, `../js/${f}.js`), 'utf8'))(global.window));
const check = (ok, m) => { checks++; if (!ok) fail(m); };
const bare = (t) => t.replace(/[，。？！、\s]/g, '');
const plain = (t) => t.toLowerCase().replace(/[^\p{L}']/gu, '');
const sentences = new Map();
for (const lv of window.SP_LEVELS) for (const p of lv.patterns) {
  p.ex.forEach(([zh, pin]) => sentences.set(bare(zh), pin));
  p.drills.forEach(([, zh, pin]) => sentences.set(bare(zh), pin));
}
const zhSeen = new Set(), enSeen = new Map();
for (const [tier, zh, pin, en, also, alt] of window.SP_WORDS) {
  check([1, 2, 3, 4].includes(tier) && zh && pin && en, `word ${zh} is incomplete`);
  [zh].concat(alt ? alt.split('|') : []).forEach((w) => { check(!zhSeen.has(w), `word ${w} is listed twice`); zhSeen.add(w); });
  new Set([en].concat(also ? also.split('|') : [])).forEach((m) => { check(!enSeen.has(m), `meaning "${m}" is shared by ${enSeen.get(m)} and ${zh}`); enSeen.set(m, zh); });
  check([...sentences].some(([s, p]) => s.includes(zh) && plain(p).includes(plain(pin))), `word ${zh} (${pin}) is not in any sentence`);
}
const orderSeen = new Set();
for (const [zh, pin, alts] of window.SP_ORDER) {
  const tiles = zh.split('|'), full = tiles.join('');
  check(!orderSeen.has(full), `sentence listed twice: ${full}`); orderSeen.add(full);
  check(sentences.has(full), `tiles do not match a sentence: ${zh}`);
  check(pin.split('|').length === tiles.length && plain(pin) === plain(sentences.get(full) || ''), `pinyin does not match: ${zh}`);
  const fits = (text, left) => (!text ? !left.length : left.some((t, i) => text.startsWith(t) && fits(text.slice(t.length), left.filter((_, j) => j !== i))));
  (alts || []).forEach((a) => check(a !== full && fits(a, tiles), `other order can't be built from the tiles: ${a}`));
}

// Recorded audio: every sentence and word needs a clip. If this fails, run tools/make-audio.py.
new Function('window', fs.readFileSync(path.join(__dirname, '../js/audio-index.js'), 'utf8'))(global.window);
const spoken = require('./list-speech.js');
spoken.forEach((t) => {
  const f = window.SP_AUDIO[t] && path.join(__dirname, `../audio/${window.SP_AUDIO[t]}.mp3`);
  check(f && fs.existsSync(f) && fs.statSync(f).size > 2000, `no recording for: ${t}`);
});
// ARRANGE is a step of every lesson: each pattern needs at least 3 sentences to arrange.
for (const lv of window.SP_LEVELS) for (const p of lv.patterns) {
  const n = p.ex.map((e) => e[0]).concat(p.drills.map((d) => d[1])).filter((zh) => orderSeen.has(bare(zh))).length;
  check(n >= 3, `${lv.id} ${p.id} has only ${n} sentences to arrange`);
}
console.log(`${window.SP_WORDS.length} words, ${window.SP_ORDER.length} sentences to arrange`);
console.log(`${checks - bad}/${checks} checks ok`);
process.exitCode = bad ? 1 : 0;
