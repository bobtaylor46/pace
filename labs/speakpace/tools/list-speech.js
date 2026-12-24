// Prints, as JSON { texts, voices }, every built-in text the lab can say aloud: examples, answers, vocabulary words (with their English
// meanings and the questions of ALOUD) and conversations.
// Used by make-audio.py and verify.js.
const fs = require('fs');
const path = require('path');
const G = require('../js/speech.js');
const win = {};
['content', 'content-more', 'content-extra', 'content-words', 'content-talk', 'content-book', 'content-book3', 'content-book4', 'content-book5'].forEach((f) => new Function('window', fs.readFileSync(path.join(__dirname, `../js/${f}.js`), 'utf8'))(win));
const all = new Set();
win.SP_LEVELS.forEach((lv) => lv.patterns.forEach((p) => { p.ex.forEach((e) => all.add(e[0])); p.drills.forEach((d) => all.add(d[1])); }));
win.SP_WORDS.forEach((w) => G.askZh(w[1]).concat(G.askEn(w[3])).forEach((t) => all.add(t)));
// Lines of someone with a voice of their own: { text: voice }. A line the lab already says elsewhere keeps that voice.
const voices = {}, before = new Set(all);
win.SP_TALK.filter((p) => !p.voice).forEach((p) => p.confused.concat(p.talks.flatMap((k) => k.turns.flatMap((t) => [t.say].concat(t.ways.map((w) => w.reply), Object.values(t.slips))))).forEach((l) => before.add(l[0])));
win.SP_TALK.filter((p) => p.voice).forEach((p) => p.confused.concat(p.talks.flatMap((k) => k.turns.flatMap((t) => [t.say].concat(t.ways.map((w) => w.reply), Object.values(t.slips))))).forEach((l) => { if (!before.has(l[0])) voices[l[0]] = p.voice; }));
win.SP_TALK.forEach((p) => { p.confused.forEach((c) => all.add(c[0])); p.talks.forEach((k) => k.turns.forEach((t) => {
  all.add(t.say[0]);
  t.ways.forEach((w) => { all.add(w.zh); all.add(w.reply[0]); });
  Object.values(t.slips).forEach((r) => all.add(r[0]));
  // what the learner can answer, right or not, in the learner's voice
  t.ways.flatMap((w) => [w.zh].concat(w.alts)).concat(Object.keys(t.near), Object.keys(t.slips)).forEach((z) => all.add(`you:${z}`));
})); });
module.exports = [...all];
if (require.main === module) process.stdout.write(JSON.stringify({ texts: module.exports, voices }));
