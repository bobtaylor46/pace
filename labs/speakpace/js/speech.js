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
  const synth = window.speechSynthesis;
  let voice = null;
  function pickVoice() {
    if (!synth) return null;
    const vs = synth.getVoices();
    voice = vs.find((v) => /zh[-_]TW/i.test(v.lang)) || vs.find((v) => /zh[-_](HK|Hant)/i.test(v.lang)) || vs.find((v) => /^zh|cmn/i.test(v.lang)) || null;
    return voice;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = () => { pickVoice(); window.dispatchEvent(new Event('sp-voices')); }; }

  function speak(text, rate) {
    if (!synth || !voice) return false;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate || 0.9;
    synth.speak(u);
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
    get canSpeak() { return !!(synth && (voice || pickVoice())); },
    get voiceName() { return voice ? `${voice.name} (${voice.lang})` : null; },
    canListen: !!SR,
    speak,
    listen,
    stop: stopListening
  };
})(typeof window !== 'undefined' ? window : globalThis);
