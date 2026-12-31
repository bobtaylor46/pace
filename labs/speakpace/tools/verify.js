// Checks SPEAKPACE content: every example, answer and accepted alternative must use its pattern,
// every answer must grade as correct against itself, and ids must be unique.
// Usage: node tools/verify.js
const fs = require('fs');
const path = require('path');
const G = require('../js/speech.js');
global.window = {};
// In the order of index.html: the book files add to the lists of the others.
['content', 'content-more', 'content-extra', 'content-words', 'content-order', 'content-map', 'content-book', 'content-book3', 'content-book4', 'content-book5'].forEach((f) => new Function('window', fs.readFileSync(path.join(__dirname, `../js/${f}.js`), 'utf8'))(global.window));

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
const check = (ok, m) => { checks++; if (!ok) fail(m); };
const bare = (t) => t.replace(/[，。？！、\s]/g, '');
const plain = (t) => t.toLowerCase().replace(/[^\p{L}']/gu, '');
const sentences = new Map();
for (const lv of window.SP_LEVELS) for (const p of lv.patterns) {
  p.ex.forEach(([zh, pin]) => sentences.set(bare(zh), pin));
  p.drills.forEach(([, zh, pin]) => sentences.set(bare(zh), pin));
}
const TIERS = [1, 2, 3, 4].concat(Object.values(window.SP_BOOKS).flatMap((b) => b.tiers.map((t) => t[0])));
const zhSeen = new Set(), enSeen = new Map();
for (const [tier, zh, pin, en, also, alt] of window.SP_WORDS) {
  check(TIERS.includes(tier) && zh && pin && en, `word ${zh} is incomplete`);
  [zh].concat(alt ? alt.split('|') : []).forEach((w) => { check(!zhSeen.has(w), `word ${w} is listed twice`); zhSeen.add(w); });
  new Set([en].concat(also ? also.split('|') : [])).forEach((m) => { check(!enSeen.has(m), `meaning "${m}" is shared by ${enSeen.get(m)} and ${zh}`); enSeen.set(m, zh); });
  check([...sentences].some(([s, p]) => s.includes(zh) && plain(p).includes(plain(pin))), `word ${zh} (${pin}) is not in any sentence`);
}
// Asked aloud: each word must accept its own answers, said plainly or in a sentence, and nobody else's.
for (const [, zh, , en, also, alt] of window.SP_WORDS) {
  const means = [en].concat(also ? also.split('|') : []), words = [zh].concat(alt ? alt.split('|') : []);
  means.filter((m) => !m.includes('(')).concat(G.spoken(en)).forEach((m) => check(G.heardEn(m, means) && G.heardEn(`It means ${m}.`, means), `spoken "${m}" is not accepted for ${zh}`));
  words.forEach((z) => check(G.heardZh(z, words) && G.heardZh(`是${z}。`, words), `spoken ${z} is not accepted`));
  check(!G.heardEn("I don't know", means) && !G.heardZh('不知道', words), `giving up is accepted for ${zh}`);
  window.SP_WORDS.filter((x) => x[1] !== zh).forEach((x) => { check(!G.heardZh(x[1], words), `${x[1]} is accepted for ${zh}`); check(!G.heardEn(G.spoken(x[3]), means) || G.enNorm(x[3]) === G.enNorm(en) /* a train, to train */, `"${x[3]}" is accepted for ${zh}`); });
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
// Word map: every word has exactly one seat, and every line note belongs to words that exist and hold the character.
const seats = window.SP_MAP.districts.flatMap(([, rows]) => rows.flatMap((r) => { check(r.split(' ').length === 4, `map row needs 4 seats: ${r}`); return r.split(' '); })).filter((z) => z !== '-');
const listed = window.SP_WORDS.filter((w) => w[0] < 5).map((w) => w[1]);
listed.forEach((z) => check(seats.filter((x) => x === z).length === 1, `${z} needs one seat in content-map.js`));
seats.forEach((z) => check(listed.includes(z), `seat for an unknown word: ${z}`));
Object.entries(window.SP_MAP.lines).forEach(([c, [mean, odd]]) => {
  check(mean && listed.filter((z) => z.includes(c)).length > 1, `line ${c} needs a meaning and 2 words`);
  (odd || '').split(' ').filter(Boolean).forEach((z) => check(listed.includes(z) && z.includes(c), `line ${c}: ${z} is not on it`));
});
new Set(listed.flatMap((z) => Array.from(new Set(z)))).forEach((c) => { if (listed.filter((z) => z.includes(c)).length > 1) check(window.SP_MAP.lines[c] || c === '器', `no meaning for the line ${c}`); });
// A textbook's words have a map of their own, a district per level.
for (const [n, b] of Object.entries(window.SP_BOOKS)) {
  const map = window.SP_MAP.books[n], ts = b.tiers.map((t) => t[0]), words = window.SP_WORDS.filter((w) => ts.includes(w[0])).map((w) => w[1]), sat = map.districts.flatMap((d) => d[1]);
  check(words.length === sat.length && words.every((z) => sat.includes(z)), `book ${n}: words and seats differ`);
  new Set(words.flatMap((z) => Array.from(new Set(z)))).forEach((c) => { if (words.filter((z) => z.includes(c)).length > 1) check(map.lines[c] || window.SP_MAP.lines[c], `book ${n}: no meaning for the line ${c}`); });
  Object.entries(map.lines).forEach(([c, [, odd]]) => { check(words.filter((z) => z.includes(c)).length > 1, `book ${n}: line ${c} needs 2 words`); (odd || '').split(' ').filter(Boolean).forEach((z) => check(words.includes(z) && z.includes(c), `book ${n}, line ${c}: ${z} is not on it`)); });
}
// Conversations: the tiles must be able to build every sentence listed, and each good answer must use its pattern.
new Function('window', fs.readFileSync(path.join(__dirname, '../js/content-talk.js'), 'utf8'))(global.window);
const patterns = new Map(window.SP_LEVELS.flatMap((lv) => lv.patterns.map((p) => [p.id, p])));
let talkLines = 0;
const drawn = fs.readFileSync(path.join(__dirname, '../js/talk.js'), 'utf8');
for (const place of window.SP_TALK) {
  check(window.SP_MAP.districts.concat(Object.values(window.SP_MAP.books).flatMap((b) => b.districts)).some(([name]) => name === place.district), `${place.id}: no district ${place.district} on the map`);
  check(drawn.includes(`    ${place.id}(mood) {`), `${place.id}: no picture in SCENES, js/talk.js`);
}
for (const place of window.SP_TALK) for (const talk of place.talks) for (const [i, t] of talk.turns.entries()) {
  const at = `${place.id} ${talk.id} ${i + 1}`, tiles = t.tiles.split('/'), taken = new Map();
  const fits = (text, left) => (!text ? true : left.some((w, j) => text.startsWith(w) && fits(text.slice(w.length), left.filter((_, k) => k !== j))));
  const once = (zh, kind) => { check(!taken.has(zh), `${at}: ${zh} is listed twice`); taken.set(zh, kind); check(zh === bare(zh) && fits(zh, tiles), `${at}: the tiles can't build ${zh}`); };
  check(tiles.length === t.pins.split('/').length, `${at}: tiles and pinyin don't match`);
  check(new Set(tiles).size === tiles.length, `${at}: a tile appears twice`);
  t.ways.forEach((w) => {
    [bare(w.zh)].concat(w.alts).forEach((z) => once(z, 'way'));
    check(patterns.has(w.p) && G.usesPattern(w.zh, patterns.get(w.p)), `${at}: ${w.zh} doesn't use ${w.p}`);
    check(w.reply.length === 3 && w.reply.every(Boolean) && w.py, `${at}: incomplete reply`);
  });
  Object.entries(t.near).forEach(([z, [way, note]]) => { once(z, 'near'); check(t.ways[way] && note, `${at}: ${z} points nowhere`); });
  Object.entries(t.slips).forEach(([z, r]) => { once(z, 'slip'); check(r.length === 3, `${at}: incomplete reaction`); });
  check(t.say.length === 3 && t.goal, `${at}: incomplete turn`);
  talkLines++;
}
console.log(`${talkLines} conversation turns`);
// Reading aloud: what the microphone writes → the words missed.
new Function('window', fs.readFileSync(path.join(__dirname, '../js/content-sounds.js'), 'utf8'))(global.window);
global.SP_SOUNDS = window.SP_SOUNDS; global.SPGrade = G;
const Reading = require('../js/reading.js');
{
  const ws = '今天 jīntiān|我 wǒ|坐 zuò|捷運 jiéyùn|去 qù|學校 xuéxiào|車上 chēshàng|有 yǒu|很多 hěnduō|人 rén|她 tā|把 bǎ|位子 wèizi|讓給 rànggěi|小明 Xiǎomíng'.split('|').map((x) => { const [zh, py] = x.split(' '); return { zh, py, en: zh === '小明' ? 'Xiaoming (name)' : zh }; });
  const text = '今天我坐捷運去學校。車上有很多人。她把位子讓給小明。', toks = [];
  for (let i = 0; i < text.length;) { const w = ws.filter((x) => text.startsWith(x.zh, i)).sort((a, b) => b.zh.length - a.zh.length)[0]; toks.push({ text: w ? w.zh : text[i], w: w || null }); i += w ? w.zh.length : 1; }
  [['all right', ['今天我坐捷運去學校', '車上有很多人', '她把位子讓給小明'], ''], ['same sound', ['今天我做捷運去學校車上有很多人他把位子讓給曉鳴'], ''], ['skipped', ['今天我坐去學校', '車上有很多人'], '捷運'],
    ['wrong word', ['今天我坐捷運去學校車上有很多人她把椅子讓給小明'], '位子'], ['corrected', ['今天我坐去學校', '坐捷運去學校'], ''], ['second sentence only', ['車上有很多人'], ''], ['noise', ['謝謝大家'], '']
  ].forEach(([name, heard, want]) => { const f = Reading.follow(toks); heard.forEach((h) => f.hear([h])); const got = f.result().missed.map((m) => m.w.zh).join(); check(got === want, `reading aloud, ${name}: missed "${got}", not "${want}"`); });
}
// Readings (js/content-readings*.js): every word needs pinyin and a meaning, the reader must cut the text into the words meant,
// and each structure listed must be in the story.
new Function('window', fs.readFileSync(path.join(__dirname, '../js/content-readings3.js'), 'utf8'))(global.window);
const cutter = new Function(`${fs.readFileSync(path.join(__dirname, '../js/texts.js'), 'utf8').match(/  function tokens\(text, by\) \{[\s\S]*?\n  \}/)[0]}; return tokens;`)();
const usedInStories = new Set(), readingIds = new Set();
for (const r of window.SP_READINGS) {
  check(!readingIds.has(r.id), `reading ${r.id} is there twice`); readingIds.add(r.id);
  const means = new Map();
  r.words.forEach(([zh, py, en]) => {
    usedInStories.add(zh);
    check(py && en, `${r.id}: no pinyin or meaning for ${zh}`);
    check(!means.has(en), `${r.id}: ${zh} and ${means.get(en)} have the same meaning`); means.set(en, zh);
  });
  const by = new Map(r.words.map((w) => [w[0], w]));
  r.cut.forEach((line) => { const got = cutter(line.join(''), by).filter((t) => t.w).map((t) => t.text), want = line.filter((w) => by.has(w)); check(got.join(' ') === want.join(' '), `${r.id} is cut differently:\n  ${got.join(' ')}\n  ${want.join(' ')}`); });
  r.grammar.forEach((g) => check(patterns.has(g.ref) && g.from, `${r.id}: ${g.ref} is not in the story`));
}
for (const lv of window.SP_LEVELS.filter((x) => x.book === 3)) lv.patterns.forEach((p) => check(window.SP_READINGS.some((r) => r.grammar.some((g) => g.ref === p.id)), `no Book 3 story uses ${p.id}`));
window.SP_READINGS.own.forEach((w, zh) => { check(usedInStories.has(zh), `${zh} has a meaning but is in no story`); check(!window.SP_WORDS.some((x) => x[1] === zh), `${zh} is already in the word lists`); });
console.log(`${window.SP_READINGS.length} readings`);
console.log(`${window.SP_WORDS.length} words, ${window.SP_ORDER.length} sentences to arrange`);
console.log(`${checks - bad}/${checks} checks ok`);
process.exitCode = bad ? 1 : 0;
