// Prints, as JSON, every built-in Chinese text the lab can say aloud: examples, answers and vocabulary words.
// Used by make-audio.py and verify.js.
const fs = require('fs');
const path = require('path');
const win = {};
['content', 'content-more', 'content-extra', 'content-words'].forEach((f) => new Function('window', fs.readFileSync(path.join(__dirname, `../js/${f}.js`), 'utf8'))(win));
const all = new Set();
win.SP_LEVELS.forEach((lv) => lv.patterns.forEach((p) => { p.ex.forEach((e) => all.add(e[0])); p.drills.forEach((d) => all.add(d[1])); }));
win.SP_WORDS.forEach((w) => all.add(w[1]));
module.exports = [...all];
if (require.main === module) process.stdout.write(JSON.stringify(module.exports));
