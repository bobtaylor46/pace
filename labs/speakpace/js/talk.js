/* SPEAKPACE // CONVERSATIONS: enter a place on the word map and talk to someone there (content-talk.js).
 * They say something, you see what you want to say back, and you build it from tiles. A good answer moves the talk on (some
 * questions have two), an understood one does too, with a note, and a wrong one gets a puzzled look and another try.
 * Once a conversation is finished it can be had again without the tiles: aloud (microphone or self-check) or typed,
 * following the ANSWER MODE of the index.
 * A reply you didn't say yourself (tiles, typed, SHOW ME) is said for you, in another voice, before they react.
 */
(function () {
  'use strict';
  const S = window.SPStore, G = window.SPGrade, V = window.SPSpeech, PLACES = window.SP_TALK;
  const K = () => window.SP_KIT;
  const bare = (t) => t.replace(/[，。？！、\s]/g, '');
  // the running conversation: { talk, aloud, i, state: 'ask' | 'saying' | 'puzzled' | 'reveal' | 'answered', bank, order, tries, helped, results, log, … }
  let run = null;

  const root = () => (S.state.talk && typeof S.state.talk === 'object' ? S.state.talk : (S.state.talk = {}));
  const place = () => PLACES.find((p) => p.id === S.state.ui.place);
  const saved = (p, t) => root()[`${p.id}:${t.id}`] || { n: 0, best: 0, said: 0 };
  const they = () => ((place().who[3] || 'she') === 'he' ? { sub: 'He', obj: 'him' } : { sub: 'She', obj: 'her' });
  const mode = () => { const m = S.state.answerMode || 'mic'; return m === 'mic' && !V.canListen ? 'self' : m; };
  const patternOf = (id) => window.SP_LEVELS.flatMap((lv) => lv.patterns).find((p) => p.id === id);

  /* ───────────── Moves ───────────── */
  function start(talk, aloud) {
    run = { talk, aloud, i: 0, results: [], log: [], missed: [] };
    ask();
  }
  const turn = () => run.talk.turns[run.i];
  function ask() {
    const zhs = turn().tiles.split('/'), pins = turn().pins.split('/');
    Object.assign(run, { state: 'ask', bank: K().shuffle(zhs.map((zh, i) => ({ zh, py: pins[i] }))), order: [], tries: 0, helped: false, react: null, note: '', said: null, wide: false, hearing: false });
    draw();
    V.speak(turn().say[0]);
  }

  // What a reply amounts to: { way, note } when it is understood, { slip } when it says something else, or nothing.
  function judge(text, loose) {
    const t = turn(), said = G.norm(text), same = (z) => G.norm(z) === said;
    for (const [way, w] of t.ways.entries()) if ([w.zh].concat(w.alts).some(same)) return { way };
    for (const z in t.near) if (same(z)) return { way: t.near[z][0], note: t.near[z][1] };
    for (const z in t.slips) if (same(z)) return { slip: t.slips[z] };
    if (!loose) return null;
    // Spoken or typed: nearly the same is fine, unless it is nearer to a mistake.
    let best = { sim: 0 };
    t.ways.forEach((w, way) => [w.zh].concat(w.alts).forEach((z) => { const sim = G.similarity(text, z); if (sim > best.sim) best = { sim, way, ok: G.usesPattern(text, patternOf(w.p)) }; }));
    for (const z in t.slips) { const sim = G.similarity(text, z); if (sim >= 0.8 && sim >= best.sim) return { slip: t.slips[z] }; }
    return best.ok && best.sim >= 0.8 ? { way: best.way } : null;
  }

  function reply(text, loose) {
    if (run.state !== 'ask') return;
    const r = judge(text, loose);
    run.said = text;
    run.tries++;
    if (run.aloud && mode() === 'mic') { react(r, text); return; } // you have just said it yourself
    const exact = turn().ways.find((w) => G.norm(w.zh) === G.norm(text));
    sayMine(exact ? exact.zh : text, () => react(r, text));
  }
  // Your line, out loud; then what follows from it. ENTER skips the voice.
  function sayMine(line, then) {
    const me = run, at = run.i;
    const once = () => { if (run === me && run.i === at && run.state === 'saying') then(); };
    Object.assign(run, { state: 'saying', mine: line, skip: () => { V.hush(); once(); } });
    draw();
    V.speakMine(line, once);
  }
  function react(r, text) {
    if (r && r.way != null) { answered(r.way, r.note, text); return; }
    run.react = r ? r.slip : place().confused[(run.i + run.tries - 1) % place().confused.length];
    run.state = 'puzzled';
    draw();
    V.speak(run.react[0]);
  }
  function answered(way, note, text) {
    const w = turn().ways[way], first = run.tries <= 1 && !run.helped;
    run.results.push(first);
    if (!first) run.missed.push(w);
    S.rep(first);
    if (first && !note) window.SP_VIEWS.arrange.credit(w.zh);
    S.save();
    run.log.push({ who: 'them', line: turn().say }, { who: 'you', line: [text && !note ? w.zh : text || w.zh, note ? '' : w.py, ''] }, { who: 'them', line: w.reply });
    Object.assign(run, { state: 'answered', way: w, note: note || '', react: w.reply });
    draw();
    V.speak(w.reply[0]);
  }
  function again() { run.order = []; run.state = 'ask'; run.react = null; draw(); }
  function showMe() { // shows a good answer; the talk goes on, but this one doesn't count
    if (run.state !== 'ask' && run.state !== 'puzzled') return;
    V.stop();
    run.helped = true;
    sayMine(turn().ways[0].zh, () => answered(0, '', ''));
  }
  function next() {
    run.i++;
    if (run.i < run.talk.turns.length) { ask(); return; }
    const p = place(), k = `${p.id}:${run.talk.id}`, r = root()[k] || (root()[k] = { n: 0, best: 0, said: 0 }), score = run.results.filter(Boolean).length / run.results.length;
    r.n++;
    r[run.aloud ? 'said' : 'best'] = Math.max(r[run.aloud ? 'said' : 'best'] || 0, score);
    S.log('TALK', p.name, `${run.talk.title.toLowerCase()} · ${run.results.filter(Boolean).length}/${run.results.length}${run.aloud ? ' · without tiles' : ''}`);
    S.save();
    run.state = 'done';
    draw();
  }

  function put(k) { if (run.state === 'ask' && !run.aloud && k < run.bank.length && !run.order.includes(k)) { run.order.push(k); draw(); } }
  function back(pos) { if (run.state === 'ask' && run.order.length) { run.order.splice(pos, 1); draw(); } }
  const built = () => run.order.map((k) => run.bank[k].zh).join('');
  const check = () => { if (run.order.length) reply(built()); };

  function listen() {
    if (run.hearing) { V.stop(); return; }
    const me = run, at = run.i;
    const still = () => run === me && run.i === at && run.state === 'ask';
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    run.hearing = true;
    draw();
    V.listen({
      onInterim: (t) => { const b = K().$('#talk-heard'); if (b && still()) b.textContent = t; },
      onDone: ({ texts, error }) => {
        if (!still()) return;
        run.hearing = false;
        if (texts.length) { reply(texts.find((t) => { const r = judge(t, true); return r && r.way != null; }) || texts[0], true); return; }
        if (error !== 'no-speech' && error !== 'aborted') { S.state.answerMode = 'self'; S.save(); K().toast(error === 'not-allowed' ? 'Microphone blocked // Check yourself instead' : 'Speech service unavailable // Check yourself instead', true); }
        else K().toast('Nothing heard. Try again.');
        draw();
      }
    });
  }

  /* ───────────── The places, in two tones ───────────── */
  // The head sits at the same spot in every picture (the puzzled look tilts it); hair is drawn by each person.
  const FACE = { calm: '<path class="line" d="M472 171q8 5 16 0"/>', happy: '<path class="line" d="M469 168q11 13 22 0"/>', puzzled: '<path class="line" d="M473 175q4-6 8-2t8-2"/><path class="line" d="M464 146l11-4M485 145l11 3"/>' };
  const head = (hair, mood, extra) => `<g class="head">${hair}<path class="coat" d="M457 150q4-14 30-20 14 6 16 22 0 40-23 42-23-2-23-44z"/><rect class="ink" x="467" y="153" width="5" height="8"/><rect class="ink" x="488" y="153" width="5" height="8"/>${FACE[mood]}${extra || ''}</g>`;
  const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const SCENES = {
    station(mood) {
      const win = (x) => `<rect class="paper" x="${x}" y="142" width="86" height="62"/>`;
      return `<rect class="ink" width="640" height="26"/><rect class="ink" x="66" y="26" width="6" height="24"/><rect class="ink" x="250" y="26" width="6" height="24"/>
      <rect class="ink" x="40" y="50" width="246" height="42"/><rect class="yolk" x="52" y="60" width="22" height="22"/><text class="sign" x="86" y="78">捷運 · 第二月台</text>
      <rect class="ink" y="116" width="640" height="190"/>${win(18)}${win(122)}<rect class="paper" x="232" y="134" width="120" height="172"/><rect class="ink" x="290" y="134" width="4" height="172"/>${win(378)}${win(538)}
      <rect class="paper" y="232" width="232" height="5"/><rect class="paper" x="352" y="232" width="288" height="5"/>
      <rect class="paper" y="306" width="640" height="94"/><rect class="ink" y="318" width="640" height="4"/>${each(27, (i) => `<rect class="ink" x="${i * 24 + 4}" y="330" width="12" height="7"/>`)}
      <g class="who">
        <path class="ink" d="M456 330h20v58h-26v-9l6-4zM484 330h20l0 45 6 4v9h-26z"/>
        <path class="coat" d="M444 206q36-16 72 0l12 60-14 5-5-24 6 92h-70l6-92-5 24-14-5z"/>
        <path class="line" d="M480 206v130M461 292h12M487 292h12"/>
        <path class="yolk edge" d="M516 236h40v52h-40z"/><path class="line" d="M494 202l34 34"/>
        ${head('<path class="ink" d="M442 192q-8-78 38-80 46 2 38 80l-14 6h-48z"/>', mood)}
      </g>`;
    },
    breakfast(mood) {
      const steam = (x) => `<path class="steam" d="M${x} 262q-7-8 0-16t0-16"/>`;
      return `<rect class="ink" y="66" width="640" height="236"/>
      ${each(16, (i) => `<path class="${i % 2 ? 'paper' : 'yolk'} edge" d="M${i * 40} 0h40v50q0 16-20 16t-20-16z"/>`)}
      <rect class="paper" x="412" y="78" width="124" height="224"/><rect class="paper" x="552" y="92" width="74" height="118"/><text class="menu" x="589" y="119">蛋餅</text><text class="menu" x="589" y="146">奶茶</text><text class="menu" x="589" y="173">豆漿</text><text class="menu" x="589" y="199">蛋糕</text>
      <rect class="paper" y="226" width="392" height="5"/>${each(6, (i) => `<path class="paper" d="M${22 + i * 36} 200h22l-3 26h-16z"/>`)}<rect class="paper" x="262" y="190" width="104" height="36"/><rect class="ink" x="272" y="199" width="84" height="4"/><rect class="ink" x="272" y="210" width="84" height="4"/>
      <g class="who">
        <path class="coat" d="M440 208q40-18 80 0l16 74-18 8-8-34 2 50h-64l2-50-8 34-18-8z"/>
        <path class="yolk edge" d="M456 226h48l6 80h-60z"/><path class="line" d="M456 226l6-24M504 226l-6-24M466 262h28"/>
        ${head('<circle class="ink" cx="480" cy="103" r="17"/><path class="ink" d="M447 168q-9-56 33-58 42 2 33 58l-10 4h-46z"/>', mood, '<path class="yolk edge" d="M452 134q28-18 56 0l1 11q-29-17-58 0z"/>')}
      </g>
      <rect class="paper" y="296" width="640" height="104"/><rect class="ink" y="296" width="640" height="10"/>${each(9, (i) => `<rect class="ink" x="${i * 72 + 30}" y="322" width="4" height="78"/>`)}
      <rect class="paper edge" x="64" y="276" width="214" height="20"/><path class="yolk edge" d="M88 276q22-14 44 0zM150 276q22-14 44 0z"/><circle class="yolk edge" cx="238" cy="270" r="7"/>${steam(110)}${steam(172)}
      <path class="paper edge" d="M334 252h34l-5 44h-24z"/><path class="yolk" d="M338 268h26l-3 25h-20z"/><path class="line on-ink" d="M354 252l6-22"/>`;
    },
    classroom(mood) {
      const tone = (x, d) => `<path class="chalk" d="M${x} ${d}"/>`;
      return `<rect class="ink" x="24" y="24" width="384" height="236"/><rect class="paper" x="32" y="32" width="368" height="220"/><rect class="ink" x="38" y="38" width="356" height="208"/>
      <rect class="paper edge" x="556" y="40" width="60" height="84"/><rect class="yolk" x="566" y="50" width="40" height="16"/><path class="line" d="M568 80h36M568 94h36M568 108h22"/>
      <text class="sign" x="62" y="82">聲調</text>${tone(140, '62h34')}${tone(200, '86l30-24')}${tone(256, '66l17 20 17-20')}${tone(316, '62l30 24')}
      <rect class="yolk" x="70" y="247" width="30" height="7"/><rect class="ink" x="110" y="247" width="22" height="6"/>
      <g class="who">
        <path class="coat" d="M442 208q38-18 76 0l16 82-16 10-10-46 4 86h-64l4-86-10 46-16-10z"/>
        <path class="ink" d="M462 202l18 30 18-30 6 4 4 134h-56l4-134z"/><path class="coat" d="M466 201l14 24 14-24z"/>
        <path class="yolk edge" d="M426 262h46v36h-46z"/><path class="line" d="M434 272h30M434 282h20"/>
        ${head('<circle class="ink" cx="506" cy="118" r="17"/><path class="ink" d="M448 170q-10-58 32-60 42 2 32 60l-8 6h-48z"/>', mood, '<path class="line" d="M460 149h17v16h-17zM483 149h17v16h-17zM477 156h6"/>')}
      </g>
      <rect class="ink" y="330" width="640" height="10"/><rect class="paper" y="340" width="640" height="60"/>${each(3, (i) => `<rect class="ink" x="${i * 214 + 30}" y="352" width="4" height="48"/><rect class="ink" x="${i * 214 + 176}" y="352" width="4" height="48"/>`)}
      <path class="paper edge" d="M70 306h78v24h-78z"/><path class="yolk edge" d="M80 286h78v20h-78z"/><path class="paper edge" d="M236 330v-26h30v26z"/><path class="line" d="M244 304l-6-24M252 304v-28M259 304l8-22"/>`;
    },
    market(mood) {
      const lamp = (x, y) => `<path class="string" d="M${x} 0v${y}"/><ellipse class="yolk" cx="${x}" cy="${y + 20}" rx="25" ry="20"/><rect class="paper" x="${x - 9}" y="${y - 3}" width="18" height="5"/><rect class="paper" x="${x - 9}" y="${y + 38}" width="18" height="5"/>`;
      const steam = (x) => `<path class="steam" d="M${x} 288q-7-8 0-16t0-16"/>`;
      return `<rect class="ink" width="640" height="400"/>${lamp(50, 24)}${lamp(150, 48)}${lamp(250, 24)}${lamp(350, 48)}${lamp(596, 40)}
      <rect class="paper" x="404" y="0" width="156" height="50"/><text class="menu" x="482" y="33">夜市小吃</text>
      <g class="who">
        <path class="coat" d="M440 210q40-20 80 0l20 66-20 10-14-34 4 90h-60l4-90-14 34-20-10z"/><path class="line" d="M468 200q12 12 24 0M438 246l14 6M522 246l-14 6"/>
        <path class="line on-ink" d="M548 296l-14-92"/><circle class="yolk edge" cx="535" cy="206" r="11"/><circle class="yolk edge" cx="538" cy="228" r="11"/><circle class="yolk edge" cx="541" cy="250" r="11"/><circle class="coat" cx="546" cy="280" r="9"/>
        ${head('<path class="coat" d="M449 170q-9-60 31-62 40 2 31 62l-8 6h-46z"/><path class="ink" d="M453 168q-7-54 27-56 34 2 27 56l-6 4h-42z"/>', mood, '<path class="yolk edge" d="M452 138q2-36 32-36 24 2 25 36z"/><path class="yolk edge" d="M450 138h34v9h-52q2-9 18-9z"/>')}
      </g>
      <rect class="paper" y="336" width="640" height="64"/>${each(16, (i) => `<rect class="${i % 2 ? 'ink' : 'yolk'}" x="${i * 40}" y="348" width="40" height="22"/>`)}
      <rect class="paper" x="30" y="320" width="330" height="16"/>${each(4, (i) => `<path class="yolk" d="M${46 + i * 48} 320v-20h32v20z"/>`)}<circle class="paper" cx="262" cy="308" r="12"/><circle class="paper" cx="292" cy="308" r="12"/><circle class="paper" cx="322" cy="308" r="12"/>${steam(86)}${steam(182)}${steam(292)}`;
    },
    office(mood) {
      const tower = (x, y, w) => `<rect class="paper" x="${x}" y="${y}" width="${w}" height="${232 - y}"/>${each(Math.floor((224 - y) / 22), (i) => `<rect class="ink" x="${x + 8}" y="${y + 10 + i * 22}" width="${w - 16}" height="6"/>`)}`;
      return `<rect class="ink" x="24" y="24" width="372" height="216"/>${tower(44, 92, 62)}${tower(120, 52, 48)}${tower(182, 118, 70)}${tower(266, 70, 52)}${tower(332, 104, 46)}<rect class="yolk" x="128" y="84" width="32" height="6"/><rect class="yolk" x="274" y="124" width="36" height="6"/>
      <rect class="paper" x="206" y="24" width="8" height="216"/><rect class="ink" x="14" y="236" width="392" height="9"/>
      <circle class="paper edge" cx="584" cy="70" r="28"/><path class="line" d="M584 52v18l12 8"/>
      <g class="who">
        <path class="ink" d="M438 210q42-20 84 0l16 72-16 8-8-34 2 90h-72l2-90-8 34-16-8z"/><path class="coat" d="M462 200l18 58 18-58q-18-7-36 0z"/>
        <path class="yolk edge" d="M473 206h14l-3 10 7 34-11 14-11-14 7-34z"/><path class="line on-ink" d="M438 250l6 24M522 250l-6 24"/>
        ${head('<path class="ink" d="M451 164q-10-50 28-54 44-2 32 54l-6 4h-48z"/>', mood, '<path class="line" d="M460 149h17v16h-17zM483 149h17v16h-17zM477 156h6"/>')}
      </g>
      <rect class="ink" y="330" width="640" height="10"/><rect class="paper" y="340" width="640" height="60"/><rect class="ink" x="40" y="340" width="150" height="60"/><rect class="paper" x="50" y="350" width="130" height="18"/><rect class="paper" x="50" y="376" width="130" height="24"/><rect class="yolk" x="104" y="356" width="22" height="5"/>
      <rect class="ink" x="70" y="252" width="126" height="66"/><rect class="paper" x="76" y="258" width="114" height="54"/><path class="line" d="M88 270h40M98 282h54M98 294h34"/><rect class="yolk" x="136" y="266" width="24" height="7"/><rect class="ink" x="126" y="318" width="14" height="12"/>
      <path class="yolk edge" d="M262 304h30v26h-30z"/><path class="line" d="M292 310q12 0 10 8t-10 6"/>`;
    },
    gym(mood) {
      const bell = (x, y, k) => `<rect class="paper" x="${x}" y="${y - 2}" width="${k}" height="4"/><rect class="yolk" x="${x}" y="${y - 13}" width="9" height="26"/><rect class="yolk" x="${x + k - 9}" y="${y - 13}" width="9" height="26"/>`;
      return `<rect class="ink" width="640" height="318"/><rect class="paper" x="412" y="40" width="136" height="278"/><rect class="paper" x="24" y="24" width="356" height="8"/>${each(3, (i) => `<path class="string" d="M${70 + i * 130} 32v40"/><circle class="ring" cx="${70 + i * 130}" cy="88" r="16"/>`)}
      <rect class="paper" x="560" y="40" width="56" height="150"/><path class="line" d="M572 60h32M572 80h32M572 100h20"/><rect class="yolk" x="572" y="150" width="32" height="24"/>
      <rect class="paper" x="30" y="306" width="250" height="7"/>${bell(44, 292, 60)}${bell(124, 292, 60)}${bell(204, 292, 60)}
      <g class="who">
        <path class="ink" d="M452 330h24v62h-28zM484 330h24l4 62h-28z"/>
        <path class="coat" d="M436 214q10-12 30-14h28q20 2 30 14l18 62-20 12-16-40 4 90h-60l4-90-16 40-20-12z"/>
        <path class="yolk edge" d="M458 201l8-2q14 22 28 0l8 2 4 60 4 77h-60l4-77z"/><path class="line" d="M470 200q-2 30 10 38 12-8 10-38"/><circle class="coat" cx="480" cy="244" r="7"/>
        ${head('<path class="ink" d="M453 156q-6-42 26-46 38 0 28 46z"/>', mood, '<path class="yolk edge" d="M455 132q25-8 50 0v10q-25-8-50 0z"/>')}
      </g>
      <rect class="paper" y="318" width="640" height="82"/><rect class="ink" y="318" width="640" height="6"/><g transform="translate(0 14)"><rect class="ink" x="36" y="346" width="330" height="6"/><rect class="ink" x="66" y="318" width="16" height="62"/><rect class="ink" x="86" y="330" width="9" height="38"/><rect class="ink" x="320" y="318" width="16" height="62"/><rect class="ink" x="307" y="330" width="9" height="38"/></g>`;
    },
    seaside(mood) {
      const wave = (y, x) => `<path class="steam" d="M${x} ${y}q12-10 24 0t24 0 24 0 24 0"/>`;
      return `<circle class="yolk" cx="92" cy="62" r="38"/><path class="paper edge" d="M214 82q-22-2-20-20 4-16 22-12 8-24 34-18 20 4 20 22 20-2 20 14 0 14-18 14z"/><path class="line" d="M566 60q10-10 18 0 8-10 18 0M536 90q8-8 14 0 6-8 14 0"/>
      <rect class="ink" y="196" width="640" height="118"/>${wave(222, 30)}${wave(222, 250)}${wave(250, 120)}${wave(250, 560)}${wave(280, 20)}${wave(280, 270)}
      <path class="paper edge" d="M262 172h84l-14 22h-56zM300 168v-62l42 62z"/>
      <path class="paper" d="M0 322q90-22 190-6t210-8 240 4v88H0z"/><path class="line" d="M0 322q90-22 190-6t210-8 240 4"/>
      <g class="who">
        <path class="coat" d="M462 330h12v48h-14zM486 330h12l2 48h-14z"/>
        <path class="coat" d="M446 208q34-16 68 0l22 58-14 8-18-32-46 0-20 32-14-8z"/>
        <path class="yolk edge" d="M460 203q20 16 40 0l4 44 22 90h-92l22-90z"/><path class="line" d="M457 248h46"/>
        ${head('<path class="ink" d="M448 160q-6-46 32-48 40 2 34 48 8 30 34 44-34 8-50-14h-36q-18 0-14-30z"/>', mood, '<path class="yolk edge" d="M430 138q18-8 26-8 0-32 26-32 24 2 24 32 10 0 26 8-50 10-102 0z"/><path class="line" d="M457 128q24 6 49 0"/>')}
      </g>
      <path class="yolk edge" d="M60 352q58-54 116 0z"/><path class="line" d="M118 326v60M98 334l-8 18M138 334l8 18"/><path class="paper edge" d="M218 376l12-14 14 10 8-14 12 20z"/>`;
    },
    repair(mood) {
      const phone = (x, y, lit) => `<rect class="paper" x="${x}" y="${y}" width="28" height="48"/><rect class="${lit ? 'yolk' : 'ink'}" x="${x + 4}" y="${y + 6}" width="20" height="34"/>`;
      return `<rect class="ink" width="640" height="330"/><rect class="yolk" x="24" y="22" width="150" height="38"/><text class="menu" x="99" y="48">手機維修</text>
      ${each(4, (i) => phone(206 + i * 46, 18, i === 2))}<rect class="paper" x="196" y="70" width="186" height="5"/>
      ${each(2, (i) => phone(560, 24 + i * 78, i === 1) + phone(600, 24 + i * 78, false))}<rect class="paper" x="550" y="76" width="90" height="5"/><rect class="paper" x="550" y="154" width="90" height="5"/>
      <rect class="paper" x="412" y="70" width="126" height="256"/>
      <g class="who">
        <path class="coat" d="M438 212q42-20 84 0l18 72-18 10-10-38 4 80h-72l4-80-10 38-18-10z"/>
        <path class="yolk edge" d="M458 236h44l10 100h-64z"/><path class="line" d="M458 236l6-34M502 236l-6-34M466 274h28v22h-28z"/>
        ${head('<path class="ink" d="M454 160q-6-46 26-48 32 2 26 48z"/>', mood, '<path class="ink" d="M457 164q2 34 23 34t23-34q-4 12-10 14-13 4-26 0-7-3-10-14z"/><rect class="yolk edge" x="470" y="116" width="20" height="14"/>').replace(FACE[mood], FACE[mood].replace(/class="line" d="M4(72|69|73)/, 'class="line on-ink" d="M4$1').replace(/(M4\d\d) 1(71|68|75)/, (m, a, y) => `${a} 1${+y + 14}`))}
      </g>
      <rect class="paper" y="326" width="640" height="74"/><rect class="ink" y="326" width="640" height="10"/><rect class="ink" x="30" y="352" width="580" height="4"/>
      <path class="paper edge" d="M120 306h96l14 20H106z"/><path class="ink" d="M132 311h72l6 10h-84z"/><path class="line on-ink" d="M150 311l8 5-6 5M158 316l14-3"/><path class="steam" d="M270 320l40-20M300 296l14 6"/><rect class="yolk" x="256" y="318" width="24" height="7" transform="rotate(-26 268 322)"/>
      <path class="paper" d="M50 326v-20h26v20z"/><path class="yolk" d="M50 306h26v6h-26z"/><path class="steam" d="M56 296q-6-8 0-14M68 296q-6-8 0-14"/>`;
    },
    party(mood) {
      const flag = (x, y, c) => `<path class="${c} edge" d="M${x} ${y}h30l-15 28z"/>`;
      const drop = [16, 26, 32, 34, 32, 26, 16];
      return `<path class="line" d="M0 10q190 56 400 0M400 10q120 44 240 0"/>${each(7, (i) => flag(24 + i * 52, drop[i], i % 2 ? 'ink' : 'yolk'))}${each(3, (i) => flag(424 + i * 66, [18, 30, 18][i], i % 2 ? 'yolk' : 'ink'))}
      <rect class="ink" x="50" y="106" width="150" height="150"/><rect class="paper" x="121" y="106" width="7" height="150"/><circle class="yolk" cx="164" cy="146" r="17"/><rect class="ink" x="40" y="254" width="170" height="8"/>
      <rect class="ink" x="556" y="196" width="66" height="134"/><circle class="paper" cx="589" cy="228" r="15"/><circle class="yolk" cx="589" cy="228" r="6"/><circle class="paper" cx="589" cy="282" r="24"/><circle class="yolk" cx="589" cy="282" r="9"/><path class="line" d="M588 176v-32l20-6v30"/><circle class="ink" cx="582" cy="177" r="7"/><circle class="ink" cx="602" cy="169" r="7"/>
      <g class="who">
        <path class="coat" d="M444 210q36-18 72 0l22 46-34 34-10-10 20-24-6-10 4 90h-64l4-90-14 44-15-6z"/>
        <path class="yolk edge" d="M458 204q22 22 44 0l4 60 10 74h-72l10-74z"/><path class="line" d="M455 262h50"/>
        <path class="paper edge" d="M478 262h26l-4 32h-18z"/><circle class="coat" cx="494" cy="286" r="9"/>
        ${head('<path class="ink" d="M444 184q-10-74 36-76 46 2 36 76l-12 2h-48z"/>', mood, '<path class="ink" d="M455 146q4-22 27-22 20 2 23 22-26-8-50 0z"/><circle class="yolk edge" cx="457" cy="180" r="5"/><circle class="yolk edge" cx="503" cy="180" r="5"/>')}
      </g>
      <rect class="ink" y="330" width="640" height="10"/><rect class="paper" y="340" width="640" height="60"/>${each(11, (i) => `<path class="ink" d="M${i * 60} 340h60l-30 24z"/>`)}
      <path class="paper edge" d="M90 288h120v42H90z"/><path class="yolk edge" d="M90 288h120v14q-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0-10 12-20 0z"/>${each(3, (i) => `<rect class="ink" x="${117 + i * 30}" y="270" width="6" height="18"/><circle class="yolk edge" cx="${120 + i * 30}" cy="264" r="4"/>`)}
      <path class="paper edge" d="M264 300h26l-4 30h-18zM310 300h26l-4 30h-18z"/>`;
    }
  };
  const scene = (mood) => `<svg class="talk-scene ${mood}" viewBox="0 0 640 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect class="paper" width="640" height="400"/>${SCENES[place().id](mood)}</svg>`;

  /* ───────────── Screens ───────────── */
  function render() {
    const { $, $$, esc } = K(), p = place();
    if (!p) { leave(); return; }
    $('#main').innerHTML = `
      <div class="level-head">
        <button class="btn btn-ghost btn-sm" id="talk-out">← MAP</button>
        <div><div class="eyebrow">Conversations</div><h2>${esc(p.name)}</h2></div>
      </div>
      <div class="talk" id="talk"></div>`;
    $('#talk-out').onclick = () => { if (run && run.state !== 'done') { stop(); render(); } else leave(); };
    draw();
  }
  function leave() { stop(); S.state.ui.place = null; S.state.ui.map = true; S.save(); window.SP_VIEWS.vocab.render(); }

  const bubble = (line, cls) => { const { esc, sayBtn, py } = K(); return `<div class="talk-bubble ${cls || ''}">${sayBtn(line[0]) || ''}<div><div class="zh">${esc(line[0])}</div>${py(line[1])}${run && run.wide ? `<div class="en">${esc(line[2])}</div>` : ''}</div></div>`; };

  function draw() {
    const { $, $$, bindSay } = K(), box = $('#talk');
    if (!box) return;
    box.innerHTML = !run ? hallHTML() : run.state === 'done' ? doneHTML() : turnHTML();
    $('#talk-out').textContent = run && run.state !== 'done' ? '← LEAVE THE TALK' : '← MAP';
    bindSay();
    const on = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
    $$('[data-talk]').forEach((b) => { b.onclick = () => start(place().talks.find((t) => t.id === b.dataset.talk), !!b.dataset.aloud); });
    if (!run) return;
    $$('[data-put]').forEach((b) => { b.onclick = () => put(+b.dataset.put); });
    $$('[data-off]').forEach((b) => { b.onclick = () => back(+b.dataset.off); });
    on('#talk-check', check); on('#talk-again', again); on('#talk-show', showMe); on('#talk-next', next); on('#talk-skip', () => run.skip());
    if (run.state === 'saying') $$('.talk-stage .say').forEach((b) => b.remove()); // one voice at a time
    on('#talk-hall', () => { run = null; draw(); });
    on('#talk-mean', () => { run.wide = !run.wide; draw(); });
    on('#talk-listen', listen);
    on('#talk-reveal', () => { run.state = 'reveal'; draw(); });
    $$('[data-self]').forEach((b) => { b.onclick = () => self(+b.dataset.self); });
    const inp = $('#typed');
    if (inp) { inp.focus({ preventScroll: true }); inp.onkeydown = (e) => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); e.stopPropagation(); if (inp.value.trim()) reply(inp.value, true); }; }
    const main = $('#talk-next') || $('#talk-again') || (run.state === 'done' && $('.talk-side .btn-primary'));
    if (main) main.focus({ preventScroll: true });
  }
  // Self-check: which of the good answers did you say? -1: none
  function self(way) {
    if (run.state !== 'reveal') return;
    run.tries++;
    if (way < 0) run.helped = true;
    answered(Math.max(0, way), '', way < 0 ? '' : turn().ways[way].zh);
  }

  function hallHTML() {
    const { esc } = K(), p = place(), st = new Map(window.SPVocab.words().map((w) => [w.zh, w]));
    const nextUp = p.talks.find((t) => !saved(p, t).n) || p.talks.find((t) => !saved(p, t).said);
    return `<div class="talk-stage">${scene('calm')}</div>
      <section class="talk-side"><div class="q-label">${esc(p.who[0])} ${esc(p.who[1])} · ${esc(p.who[2])}</div>
      <p class="prose">${they().sub} talks to you, and you build your reply from the words you have. Some words don’t belong.</p>
      ${p.talks.map((t) => {
        const r = saved(p, t), text = t.turns.map((x) => x.tiles.replace(/\//g, '')).join(' '), ws = Array.from(st.values()).filter((w) => t.turns.some((x) => x.tiles.split('/').some((z) => z.includes(w.zh)))), miss = ws.filter((w) => !/say|read/.test(window.SPVocab.state(w)));
        const frames = Array.from(new Set(t.turns.flatMap((x) => x.ways.map((w) => patternOf(w.p).frame))));
        return `<article class="talk-card"><h3>${esc(t.title)}</h3><p>${esc(t.about)}</p>
          <div class="talk-frames zh">${frames.map((f) => `<span>${esc(f)}</span>`).join('')}</div>
          <p class="dim">${r.n ? `With tiles: ${Math.round(r.best * 100)}%${r.said ? ` · without: ${Math.round(r.said * 100)}%` : ' · not yet without them'}` : miss.length ? `Words you may not know yet: ${miss.slice(0, 5).map((w) => `<span class="zh">${esc(w.zh)}</span> ${esc(w.en.replace(/ [/(].*$/, ''))}`).join(', ')}` : 'You know all its words.'}</p>
          <div class="action-row"><button class="btn ${t === nextUp && !r.n ? 'btn-primary' : 'btn-secondary'}" data-talk="${t.id}">${r.n ? 'TALK AGAIN' : 'TALK'}</button>${r.n ? `<button class="btn ${t === nextUp ? 'btn-primary' : 'btn-secondary'}" data-talk="${t.id}" data-aloud="1">WITHOUT TILES</button>` : ''}</div></article>`;
      }).join('')}</section>`;
  }

  function turnHTML() {
    const { esc, py, sayBtn } = K(), t = turn(), st = run.state, m = mode();
    const mood = st === 'puzzled' ? 'puzzled' : st === 'answered' ? 'happy' : 'calm';
    const pin = (x) => (S.state.pinyin ? `<small>${esc(x.py)}</small>` : '');
    const frames = Array.from(new Set(t.ways.map((w) => patternOf(w.p).frame)));
    const tiles = () => `<div class="order-line" role="group" aria-label="Your reply">${run.order.map((k, pos) => `<button class="tile" data-off="${pos}" aria-label="${esc(run.bank[k].zh)}: take it back">${esc(run.bank[k].zh)}${pin(run.bank[k])}</button>`).join('') || '<span class="order-empty">Tap words to reply</span>'}</div>
      <div class="order-bank" role="group" aria-label="Words">${run.bank.map((x, k) => { const used = run.order.includes(k); return `<button class="tile ${used ? 'used' : ''}" data-put="${k}" ${used ? 'disabled' : ''}><span class="kbd">${k + 1}</span><span>${esc(x.zh)}${pin(x)}</span></button>`; }).join('')}</div>
      <div class="action-row"><button class="btn btn-primary" id="talk-check" ${run.order.length ? '' : 'disabled'}>SAY IT [ENTER]</button><button class="btn btn-ghost" id="talk-show">SHOW ME</button></div>`;
    const aloud = () => `<div class="cue-frame">${frames.length > 1 ? 'TRY' : 'USE'}: <strong>${frames.map(esc).join(' / ')}</strong></div>${m === 'type' ? '<input class="type-input" id="typed" autocomplete="off" lang="zh-Hant" aria-label="Your reply" placeholder="輸入中文，按 ENTER">'
      : m === 'mic' ? `<div class="mic-state"><span class="mic-dot"></span><span id="talk-heard">${run.hearing ? 'LISTENING… SPEAK NOW' : `Press the button, then answer ${they().obj} out loud`}</span></div>` : `<p class="prose">Answer ${they().obj} out loud, then check yourself.</p>`}
      <div class="action-row">${m === 'mic' ? `<button class="btn btn-primary" id="talk-listen">${run.hearing ? 'STOP' : 'SPEAK [SPACE]'}</button>` : m === 'self' ? '<button class="btn btn-primary" id="talk-reveal">I SAID IT [SPACE]</button>' : ''}<button class="btn btn-ghost" id="talk-show">SHOW ME</button></div>`;
    const good = (w) => `<div class="answer">${sayBtn(w.zh) || '<span></span>'}<div><div class="zh">${esc(w.zh)}</div>${py(w.py)}</div></div>`;
    const body = st === 'saying' ? `<div class="answer"><span aria-hidden="true">▶</span><div><div class="zh">${esc(run.mine)}</div></div></div><div class="action-row"><button class="btn btn-ghost" id="talk-skip">SKIP [ENTER]</button></div>`
      : st === 'ask' ? (run.aloud ? aloud() : tiles())
      : st === 'puzzled' ? `<div class="said"><span class="dim">YOU SAID</span> ${esc(run.said)}</div><p class="prose">${run.tries > 1 || run.aloud ? `The frame here is <strong class="zh">${frames.map(esc).join(' or ')}</strong>.` : `${they().sub} didn’t get what you meant.`}</p><div class="action-row"><button class="btn btn-primary" id="talk-again">TRY AGAIN [ENTER]</button><button class="btn btn-ghost" id="talk-show">SHOW ME</button></div>`
        : st === 'reveal' ? `<div class="q-label">Which one did you say?</div>${t.ways.map((w, i) => `${good(w)}<div class="action-row"><button class="btn btn-secondary btn-sm" data-self="${i}">I SAID THIS [${i + 1}]</button></div>`).join('')}<div class="action-row"><button class="btn btn-ghost" data-self="-1">NEITHER [0]</button></div>`.replace('NEITHER', t.ways.length > 1 ? 'NEITHER' : 'NOT QUITE').replace('Which one did you say?', t.ways.length > 1 ? 'Which one did you say?' : 'Did you say this?')
          : `${run.note ? `<div class="said"><span class="dim">YOU SAID</span> ${esc(run.said)}</div><p class="prose">${esc(run.note)}</p>` : ''}${good(run.way)}${!run.note && t.ways.length > 1 ? `<p class="dim">You could also have said <span class="zh">${esc(t.ways.find((w) => w !== run.way).zh)}</span></p>` : ''}<div class="action-row"><button class="btn btn-primary" id="talk-next">${run.i + 1 < run.talk.turns.length ? 'GO ON' : 'SAY GOODBYE'} [ENTER]</button></div>`;
    return `<div class="talk-stage">${scene(mood)}${bubble(run.react || t.say, mood)}</div>
      <section class="talk-side"><div class="drill-top tabular"><span>${esc(run.talk.title)} · ${run.i + 1}/${run.talk.turns.length}</span><button class="btn btn-ghost btn-sm" id="talk-mean" aria-pressed="${run.wide}">${run.wide ? 'HIDE ENGLISH' : `WHAT DID ${they().sub.toUpperCase()} SAY?`}</button></div>
        <div class="q-label">${st === 'answered' ? 'YOUR REPLY' : st === 'saying' ? 'YOU SAY' : 'YOU WANT TO SAY'}</div>${st === 'answered' || st === 'saying' ? '' : `<div class="cue-en">${esc(t.goal)}</div>`}
        <div role="status">${st === 'answered' ? (run.helped ? '<div class="verdict bad">SHOWN · it comes back next time</div>' : `<div class="verdict ok">✓ ${they().sub.toUpperCase()} UNDERSTOOD${run.tries > 1 ? `, on try ${run.tries}` : ''}</div>`) : ''}</div>
        ${body}</section>`;
  }

  function doneHTML() {
    const { esc, sayBtn, py } = K(), n = run.results.filter(Boolean).length, p = place(), i = p.talks.indexOf(run.talk), after = p.talks.slice(i + 1).concat(p.talks.slice(0, i)).find((t) => !saved(p, t).n);
    const quiet = !run.aloud, btn = (main, talk, aloud, label) => `<button class="btn ${main ? 'btn-primary' : 'btn-secondary'}" data-talk="${talk.id}" ${aloud ? 'data-aloud="1"' : ''}>${label}</button>`;
    return `<div class="talk-stage">${scene('happy')}</div>
      <section class="talk-side"><div class="drill-top tabular"><span>${esc(run.talk.title)}</span><span>${run.aloud ? 'WITHOUT TILES' : 'WITH TILES'}</span></div>
        <div class="big-score tabular ${n === run.results.length ? 'status-ok' : ''}">${n}/${run.results.length}</div>
        <p class="prose">${they().sub} understood you the first time in ${n} of ${run.results.length} replies.${quiet ? ' Now have the same talk without the tiles.' : ''}</p>
        <div class="action-row">${quiet ? btn(true, run.talk, true, 'WITHOUT TILES') : btn(!after, run.talk, true, 'ONCE MORE')}${after ? btn(!quiet, after, false, `NEXT: ${esc(after.title)}`) : ''}<button class="btn btn-ghost" id="talk-hall">BACK TO THE ${esc(p.name)}</button></div>
        <div class="q-label">WHAT YOU TWO SAID</div>
        <div class="talk-log">${run.log.map(({ who, line }) => `<div class="${who}">${sayBtn(line[0]) || '<span></span>'}<div><span class="zh">${esc(line[0])}</span>${line[1] ? py(line[1]) : ''}${line[2] ? `<div class="en">${esc(line[2])}</div>` : ''}</div></div>`).join('')}</div></section>`;
  }

  function key(e) {
    if (!run || e.repeat || e.target.id === 'typed') return;
    const st = run.state, onButton = e.target.closest && e.target.closest('button, a');
    if (e.key === 'Enter') {
      if (onButton && !onButton.matches('.tile')) return; // a focused control handles its own Enter
      e.preventDefault();
      if (st === 'ask' && !run.aloud) check(); else if (st === 'saying') run.skip(); else if (st === 'answered') next(); else if (st === 'puzzled') again();
    } else if (e.key === ' ' && !onButton && st === 'ask' && run.aloud) { e.preventDefault(); const b = K().$('#talk-listen') || K().$('#talk-reveal'); if (b) b.click(); }
    else if (st === 'ask' && !run.aloud && /^[1-9]$/.test(e.key)) put(+e.key - 1);
    else if (st === 'ask' && !run.aloud && e.key === 'Backspace') { e.preventDefault(); back(run.order.length - 1); }
    else if (st === 'reveal' && /^[0-9]$/.test(e.key) && +e.key <= turn().ways.length) self(+e.key - 1);
    else if ((e.key === 'r' || e.key === 'R') && st !== 'done' && st !== 'saying') V.speak((run.react || turn().say)[0]);
  }
  function stop() { if (run) { V.stop(); V.hush(); } run = null; }

  window.SPTalk = {
    render, key, stop,
    voices() { if (!K().$('#typed') && !(run && run.hearing)) draw(); },
    on: () => S.state.ui.view === 'vocab' && !!S.state.ui.place,
    // The place on a district of the map: { id, name, done, all }
    at(district) { const p = PLACES.find((x) => x.district === district); return p && { id: p.id, name: p.name, done: p.talks.filter((t) => saved(p, t).n).length, all: p.talks.length }; },
    enter(id) { stop(); S.state.ui.place = id; S.save(); render(); window.scrollTo(0, 0); }
  };
})();
