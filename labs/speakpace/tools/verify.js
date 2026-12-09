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
console.log(`${checks - bad}/${checks} checks ok`);
process.exitCode = bad ? 1 : 0;
