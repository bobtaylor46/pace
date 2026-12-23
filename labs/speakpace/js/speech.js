/* SPEAKPACE // SPEECH + GRADING
 * SPGrade: normalise Chinese text and decide whether an answer used the pattern and said the cue.
 * SPSpeech: Taiwan-Mandarin voice playback (speechSynthesis) and recognition (SpeechRecognition, zh-TW).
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

  const SPGrade = { norm, similarity, usesPattern, grade };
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
  let list = [], turn = 0, lastUsed = null;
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

  function speak(text, rate) {
    if (player) { player.pause(); player = null; }
    if (recorded() && Object.hasOwn(clips, text)) {
      if (synth) synth.cancel();
      const me = ++turn, a = (player = new Audio(`audio/${clips[text]}.mp3`));
      a.playbackRate = a.defaultPlaybackRate = rate || pref().rate || 0.9; // the pitch stays the same
      a.onplaying = () => { lastUsed = REC; };
      a.onerror = () => { if (me === turn) synthesize(text, rate); }; // the file is missing
      a.play().catch(() => { /* onerror covers a missing file; a pause or a page not clicked yet needs nothing */ });
      return true;
    }
    return synthesize(text, rate);
  }

  function synthesize(text, rate) {
    let v = current();
    if (!v) return false;
    const offline = list.find((x) => x.localService);
    if (!v.localService && navigator.onLine === false && offline) v = offline;
    const me = ++turn;
    synth.cancel();
    const say = (vo) => {
      const u = new SpeechSynthesisUtterance(text);
      let started = false, timer = 0;
      u.voice = vo; u.lang = vo.lang; u.rate = rate || pref().rate || 0.9;
      const backup = () => { clearTimeout(timer); if (started || me !== turn || vo.localService || !offline) return; started = true; synth.cancel(); say(offline); };
      u.onstart = () => { if (started) return; started = true; clearTimeout(timer); lastUsed = vo.name; };
      u.onerror = (e) => { if (!/cancel|interrupt|not-allowed/.test(e.error || '')) backup(); };
      if (!vo.localService) timer = setTimeout(backup, WAIT);
      say.u = u; // kept: Chrome can drop an utterance nobody holds, and its events with it
      synth.speak(u);
    };
    say(v);
    return true;
  }

  /* ───────── Recognition ───────── */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;

  /* listen({ onInterim(text), onStart(), onDone({ texts, error }) }) → stop() */
  function listen(cb) {
    if (!SR) { cb.onDone({ texts: [], error: 'unsupported' }); return () => {}; }
    stopListening();
    rec = new SR();
    rec.lang = 'zh-TW';
    rec.interimResults = true;
    rec.maxAlternatives = 4;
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
    rec.onend = () => { const r = rec; rec = null; if (r) cb.onDone({ texts: finals, error: finals.length ? null : err || 'no-speech' }); };
    try { rec.start(); } catch (e) { rec = null; cb.onDone({ texts: [], error: 'start-failed' }); }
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
    listen,
    stop: stopListening
  };
})(typeof window !== 'undefined' ? window : globalThis);
