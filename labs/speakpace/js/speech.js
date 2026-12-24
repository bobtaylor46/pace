/* SPEAKPACE // SPEECH + GRADING
 * SPGrade: normalise Chinese text and decide whether an answer used the pattern and said the cue.
 *   It also words and grades the spoken word questions of the vocabulary builder (askZh, askEn, heardZh, heardEn).
 * SPSpeech: voice playback (Taiwan Mandarin, and English for those questions) and recognition (SpeechRecognition, zh-TW or en-US).
 * Recognition exists in Chrome and Edge only and sends audio to the browser vendor's speech service.
 */
(function (root) {
  /* ───────── Grading (no browser APIs; also used by tools/verify.js) ───────── */
  const VARIANTS = { '臺': '台', '裏': '裡', '着': '著', '甚': '什' };
  // Recognizers often write numbers as digits ("10點"); spell 0–99 out the way the answers do ("十點").
  const ZH_DIGIT = '零一二三四五六七八九';
  function digits(m) {
    const n = Number(m);
    if (n < 10) return ZH_DIGIT[n];
    const t = Math.floor(n / 10), o = n % 10;
    return (t === 1 ? '' : ZH_DIGIT[t]) + '十' + (o ? ZH_DIGIT[o] : '');
  }

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[臺裏着甚]/g, (c) => VARIANTS[c])
      .replace(/\d{1,2}(?!\d)/g, digits)
      .replace(/[\s，。？！、,.?!:：;；「」『』"'“”‘’()（）…\-—~～]/g, '');
  }

  // Longest common subsequence length: tolerant of a missing or extra character.
  function lcs(a, b) {
    const m = a.length, n = b.length;
    if (!m || !n) return 0;
    let prev = new Array(n + 1).fill(0);
    for (let i = 1; i <= m; i++) {
      const cur = new Array(n + 1).fill(0);
      for (let j = 1; j <= n; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      prev = cur;
    }
    return prev[n];
  }

  const similarity = (a, b) => { const x = norm(a), y = norm(b); return x.length + y.length ? (2 * lcs(x, y)) / (x.length + y.length) : 0; };
  const usesPattern = (text, pattern) => new RegExp(pattern.re).test(norm(text));

  /* Returns { ok, pattern, sim, best }: ok = uses the pattern AND says roughly what the cue asked (≥ 70% overlap). */
  function grade(said, drill, pattern) {
    const answers = [drill[1]].concat(drill[3] || []);
    let best = answers[0], sim = 0;
    answers.forEach((a) => { const s = similarity(said, a); if (s > sim) { sim = s; best = a; } });
    const pat = usesPattern(said, pattern);
    return { ok: pat && sim >= 0.7, pattern: pat, sim, best };
  }

  /* ───────── Words asked and answered aloud (vocab.js, ALOUD) ───────── */
  // A meaning as it is written on a card → as it is read out: "job / work" → "job or work", "free (no charge)" → "free, no charge".
  const spoken = (en) => en.replace(/^(\S+) \(language\)$/, 'the $1 language').replace(/\s*\/\s*/g, ' or ')
    .replace(/ \(((?:for|in|from|an|a|out) [^)]*)\)/g, ' $1').replace(/ \(([^)]*)\)/g, ', $1');
  // The clips a question is made of, played one after the other.
  const ASK_ZH = '是什麼意思？', ASK_EN = 'How do you say this in Chinese?';
  const askZh = (zh) => [zh, ASK_ZH];
  const askEn = (en) => [ASK_EN, spoken(en)];

  const enNorm = (s) => s.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(to|a|an|the) /, '').replace(/^be /, '');
  const only = (text, x) => !!x && !text.split(x).join('').trim(); // the answer and nothing else; saying it twice is fine
  // "um, it means bus" → "bus"
  const EN_LEAD = /^(?:(?:um|uh|hmm|oh|okay|ok|so|well|maybe|i think|i guess) )*(?:(?:it|that|this|the word|the answer)(?: s| is| means)|means) /;
  function heardEn(text, meanings) {
    const good = meanings.concat(meanings.map((m) => spoken(m).replace(/[^a-z ]/gi, '')), meanings.flatMap((m) => m.replace(/\(.*?\)/g, ' ').split('/'))).map(enNorm).filter(Boolean);
    const plain = text.toLowerCase().replace(/[^a-z\/,; ]/g, ' ').replace(/\s+/g, ' ').trim();
    const fits = (x) => { const t = enNorm(x); return !!t && good.some((g) => only(t, g) || t === g + 's' || t.replace(/ /g, '') === g.replace(/ /g, '')); };
    return [plain, plain.replace(EN_LEAD, '')].some((t) => fits(t) || t.split(' or ').every(fits)); // "job or work": both must be right
  }
  // 「應該是公車吧」 → 「公車」
  function heardZh(text, words) {
    const t = norm(text), bareT = t.replace(/^(嗯|呃)+/, '').replace(/^(我覺得|我想|應該)?(就是|這是|它是|是|叫做|叫)/, '').replace(/[吧啊]$/, '');
    return words.map(norm).some((w) => only(t, w) || only(bareT, w));
  }
  const giveUp = (text) => /^(?:i )?(?:don t know|do not know|dunno|have no idea|no idea|forgot|forget)$/.test(text.toLowerCase().replace(/[^a-z]+/g, ' ').trim()) || /^我?(不知道|忘了|忘記了)$/.test(norm(text));

  const SPGrade = { norm, similarity, usesPattern, grade, spoken, askZh, askEn, enNorm, heardEn, heardZh, giveUp };
  root.SPGrade = SPGrade;
  if (typeof module !== 'undefined') module.exports = SPGrade;

  /* ───────── Voice playback ───────── */
  if (typeof window === 'undefined') return;
  // The lab's own sentences and words are recorded (audio/, made by tools/make-audio.py) and play in any browser, offline too.
  // Anything else (texts the learner pastes) is spoken by one of the browser's voices.
  const REC = 'recorded';
  const clips = root.SP_AUDIO || {};
  const hasClips = Object.keys(clips).length > 0;
  let player = null;

  // The browser lists its voices in no useful order, so they are ranked here. Taiwan voices only, when there is one:
  //   natural  Edge's "Online (Natural)" voices: close to a real person
  //   good     Google's voice, in Chrome (online)
  //   basic    the voices installed with Windows or the phone; they work offline
  // Online voices send the sentence to Microsoft or Google to be spoken. If one doesn't start, an offline one takes over.
  const synth = window.speechSynthesis;
  const WAIT = 3000; // ms an online voice gets to start before the offline one takes over
  const MINE = /^you:/; // clips of the learner's own lines in a conversation, in another voice than the person they talk to
  let list = [], turn = 0, lastUsed = null;
  const english = (text) => !/[\u3400-\u9fff]/.test(text);
  function englishVoices() { return (synth ? synth.getVoices() : []).filter((v) => /^en/i.test(v.lang)).sort((a, b) => rank(a) - rank(b) || /^en[-_]US/i.test(b.lang) - /^en[-_]US/i.test(a.lang)); }
  const quality = (v) => (/natural/i.test(v.name) ? 'natural' : /google/i.test(v.name) || v.localService === false ? 'good' : 'basic');
  const rank = (v) => ({ natural: 0, good: 1, basic: 2 })[quality(v)] * 2 + (/hanhan/i.test(v.name) ? 1 : 0); // Hanhan is the oldest
  const label = (v) => v.name.replace(/^Microsoft\s+/, '').replace(/\s+Online \(Natural\)/i, '').replace(/\s+-\s+.*$/, '').replace(/\s*[（(].*$/, '');
  const pref = () => (root.SPStore && root.SPStore.state.voice) || {};

  function readVoices() {
    const vs = synth ? synth.getVoices() : [];
    const sets = [/^zh[-_](Hant[-_])?TW/i, /^zh[-_](HK|Hant)/i, /^(zh|cmn)/i].map((re) => vs.filter((v) => re.test(v.lang)));
    list = (sets.find((x) => x.length) || []).slice().sort((a, b) => rank(a) - rank(b));
    return list;
  }
  function current() { if (!list.length) readVoices(); return list.find((v) => v.name === pref().pick) || list[0] || null; }
  const recorded = () => hasClips && (!pref().pick || pref().pick === REC || !list.some((v) => v.name === pref().pick));
  if (synth) { readVoices(); synth.onvoiceschanged = () => { readVoices(); window.dispatchEvent(new Event('sp-voices')); }; }

  // done (optional) is called once when the sound is over: 'ok', 'blocked' (the page needs a click first) or 'silent' (no
  // voice for it). It is not called when something else is played, or hush() is called, before the end.
  function speak(text, rate, done) {
    if (player) { player.pause(); player = null; }
    if (Object.hasOwn(clips, text) && (english(text) || recorded())) {
      if (synth) synth.cancel();
      const me = ++turn, a = (player = new Audio(`audio/${clips[text]}.mp3`));
      a.playbackRate = a.defaultPlaybackRate = rate || (english(text) ? 1 : pref().rate || 0.9); // the pitch stays the same
      a.onplaying = () => { lastUsed = REC; };
      a.onerror = () => { if (me === turn) synthesize(text, rate, done); }; // the file is missing
      a.onended = () => { if (me === turn && done) done('ok'); };
      a.play().catch((e) => { if (me === turn && done && e.name === 'NotAllowedError') done('blocked'); /* onerror covers a missing file; a pause or a page not clicked yet needs nothing */ });
      return true;
    }
    return synthesize(text, rate, done);
  }

  function synthesize(text, rate, done) {
    text = text.replace(MINE, '');
    const en = english(text), set = en ? englishVoices() : list;
    let v = en ? set[0] : current();
    if (!v) { if (done) done('silent'); return false; }
    const offline = set.find((x) => x.localService);
    if (!v.localService && navigator.onLine === false && offline) v = offline;
    const me = ++turn;
    synth.cancel();
    let guard = 0;
    const over = (how) => { clearTimeout(guard); if (me === turn && done) { const f = done; done = null; f(how); } };
    if (done) guard = setTimeout(() => over('ok'), WAIT * 2 + text.length * 400); // Chrome sometimes never reports the end
    const say = (vo) => {
      const u = new SpeechSynthesisUtterance(text);
      let started = false, timer = 0;
      u.voice = vo; u.lang = vo.lang; u.rate = rate || (en ? 1 : pref().rate || 0.9);
      const backup = () => { clearTimeout(timer); if (started || me !== turn || vo.localService || !offline) return; started = true; synth.cancel(); say(offline); };
      u.onstart = () => { if (started) return; started = true; clearTimeout(timer); lastUsed = vo.name; };
      u.onend = () => { if (say.u === u) over('ok'); };
      u.onerror = (e) => {
        if (e.error === 'not-allowed') { over('blocked'); return; }
        if (/cancel|interrupt/.test(e.error || '')) return;
        backup();
        if (say.u === u) over('silent'); // no other voice took over
      };
      if (!vo.localService) timer = setTimeout(backup, WAIT);
      say.u = u; // kept: Chrome can drop an utterance nobody holds, and its events with it
      synth.speak(u);
    };
    say(v);
    return true;
  }

  // Several texts one after the other; done as in speak(), with the worst that happened.
  function speakAll(texts, done) {
    let worst = 'ok';
    const step = (i) => {
      if (i === texts.length) { done(worst); return; }
      speak(texts[i], 0, (how) => { if (how === 'blocked') { done(how); return; } if (how !== 'ok') worst = how; step(i + 1); });
    };
    step(0);
  }
  const speakMine = (text, done) => speak(Object.hasOwn(clips, `you:${text}`) ? `you:${text}` : text, 0, done);
  function hush() { turn++; if (player) { player.pause(); player = null; } if (synth) synth.cancel(); }

  /* ───────── Recognition ───────── */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;

  /* listen({ onInterim(text), onStart(), onDone({ texts, error }), lang = 'zh-TW', guesses = 4 }) → stop() */
  function listen(cb) {
    if (!SR) { cb.onDone({ texts: [], error: 'unsupported' }); return () => {}; }
    stopListening();
    const me = (rec = new SR());
    rec.lang = cb.lang || 'zh-TW';
    rec.interimResults = true;
    rec.maxAlternatives = cb.guesses || 4;
    rec.continuous = false;
    let finals = [];
    let err = null;
    let started = false;
    rec.onspeechstart = () => { if (!started) { started = true; cb.onStart && cb.onStart(); } };
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finals = Array.from(r).map((alt) => alt.transcript);
        else interim += r[0].transcript;
      }
      if (!started) { started = true; cb.onStart && cb.onStart(); }
      if (interim && cb.onInterim) cb.onInterim(interim);
    };
    rec.onerror = (e) => { err = e.error; };
    rec.onend = () => { if (rec === me) rec = null; cb.onDone({ texts: finals, error: finals.length ? null : err || 'no-speech' }); };
    try { rec.start(); } catch (e) { rec = null; cb.onDone({ texts: [], error: 'start-failed' }); }
    return stopListening;
  }

  /* follow(): keeps listening while a text is read aloud. onHear(guesses) for each finished stretch, onInterim(text) while one
   * goes on, onEnd(error) once: the browser ends it by itself after a silence or about a minute. → stop() */
  function follow(cb) {
    if (!SR) { cb.onEnd('unsupported'); return () => {}; }
    stopListening();
    const me = (rec = new SR());
    Object.assign(rec, { lang: 'zh-TW', interimResults: true, maxAlternatives: 5, continuous: true });
    let err = null, open = '', done = 0;
    rec.onresult = (e) => {
      open = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (!r.isFinal) open += r[0].transcript;
        else if (i >= done) { done = i + 1; cb.onHear(Array.from(r).map((a) => a.transcript)); }
      }
      cb.onInterim(open);
    };
    rec.onerror = (e) => { err = e.error; };
    rec.onend = () => { if (rec === me) rec = null; if (open) cb.onHear([open]); cb.onEnd(err); };
    try { rec.start(); } catch (e) { rec = null; cb.onEnd('start-failed'); }
    return stopListening;
  }

  function stopListening() { if (rec) { try { rec.stop(); } catch (e) { /* already stopped */ } } }

  root.SPSpeech = {
    get canSpeak() { return hasClips || !!current(); },
    canSay: (text) => Object.hasOwn(clips, text) || !!current(),
    /* the voices to choose from, best first: [{ name, label, quality, online }] */
    get voices() {
      const own = (list.length ? list : readVoices()).map((v) => ({ name: v.name, label: label(v), quality: quality(v), online: !v.localService }));
      return hasClips ? [{ name: REC, label: '曉臻', quality: 'natural', recorded: true }].concat(own) : own;
    },
    get voiceName() { if (recorded()) return REC; const v = current(); return v ? v.name : null; },
    get lastUsed() { return lastUsed; }, // for tests
    canListen: !!SR,
    speak,
    speakAll,
    speakMine,
    hush,
    listen,
    follow,
    stop: stopListening
  };
})(typeof window !== 'undefined' ? window : globalThis);
