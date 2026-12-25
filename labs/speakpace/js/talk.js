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
    S.answer(`talk ${place().id}:${run.talk.id}`, first, null, turn().say[0], text || '(shown)');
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
    },
    dorm(mood) {
      return `<rect class="ink" x="30" y="36" width="150" height="128"/><path class="string" d="M54 58l-9 24M88 50l-9 24M122 66l-9 24M156 52l-9 24M66 106l-9 24M104 112l-9 24M142 104l-9 24"/><rect class="paper" x="102" y="36" width="6" height="128"/><rect class="ink" x="20" y="162" width="170" height="8"/>
      <rect class="ink" x="226" y="60" width="10" height="270"/><rect class="ink" x="392" y="60" width="10" height="270"/><path class="yolk edge" d="M236 128h156v24H236z"/><path class="paper edge" d="M244 104h52q8 12 0 24h-52z"/><path class="line" d="M236 94h156"/><path class="paper edge" d="M236 268h156v26H236z"/><path class="yolk edge" d="M340 244h50v24h-50z"/><path class="line" d="M372 152v116M388 152v116M372 176h16M372 204h16M372 232h16"/>
      <rect class="paper edge" x="548" y="50" width="68" height="92"/><circle class="yolk" cx="582" cy="86" r="16"/><path class="line" d="M560 122h44"/>
      <g class="who">
        <path class="ink" d="M456 318h22v74h-26zM484 318h22l4 74h-26z"/>
        <path class="yolk edge" d="M442 212q38-22 76 0l20 74-18 8-14-36 4 74h-60l4-74-14 36-18-8z"/><path class="line" d="M466 202q14 18 28 0M474 214v20M486 214v20M456 292h48"/>
        ${head('<path class="ink" d="M450 166q-8-56 30-58 40 2 32 58l-6 14h-50z"/><circle class="ink" cx="482" cy="100" r="15"/>', mood, '<path class="ink" d="M455 146q12-22 50-18l2 14q-26-10-52 4z"/>')}
      </g>
      <rect class="ink" y="378" width="640" height="22"/><path class="paper edge" d="M66 268h92v110H66z"/><path class="line" d="M94 268v-22h36v22M84 290v66M112 290v66M140 290v66"/><path class="yolk edge" d="M170 326h76v52h-76z"/><path class="line" d="M170 342h76M208 326v16"/>`;
    },
    flat(mood) {
      return `<rect class="ink" x="28" y="36" width="230" height="172"/><path class="paper" d="M50 208v-86h44v86zM106 208v-58h34v58zM152 208v-112h50v112z"/>${each(3, (i) => `<rect class="ink" x="${60}" y="${134 + i * 22}" width="24" height="8"/><rect class="ink" x="${162}" y="${108 + i * 26}" width="30" height="8"/>`)}<circle class="yolk" cx="228" cy="66" r="14"/><rect class="paper" x="140" y="36" width="7" height="172"/><rect class="ink" x="18" y="206" width="250" height="9"/>
      <rect class="ink" x="290" y="40" width="104" height="38"/><path class="line on-ink" d="M302 66h80"/><path class="line" d="M308 90q-6 8 0 16M342 90q-6 8 0 16M376 90q-6 8 0 16"/>
      <rect class="ink" x="556" y="60" width="84" height="270"/><rect class="paper" x="566" y="70" width="74" height="260"/><circle class="yolk edge" cx="582" cy="206" r="7"/>
      <g class="who">
        <path class="coat" d="M440 212q40-22 80 0l20 70-18 10-14-36 6 80h-68l6-80-14 36-18-10z"/><path class="ink" d="M452 256h56l10 80h-76z"/><path class="line" d="M464 202q16 24 32 0"/>${each(4, (i) => `<circle class="yolk" cx="${465 + i * 10}" cy="${208 + [0, 8, 8, 0][i]}" r="4"/>`)}
        <circle class="line" cx="532" cy="300" r="9"/><path class="yolk edge" d="M528 308h8v26h8v6h-8v6h-8z"/>
        ${head('<path class="ink" d="M446 172q-18-10-8-28-8-22 14-28 8-18 28-12 22-6 30 12 20 8 12 28 10 18-8 28l-10 6h-48z"/>', mood, '<path class="ink" d="M456 146q8-20 26-20 18 2 24 18-24-8-50 2z"/><circle class="yolk" cx="455" cy="174" r="4"/><circle class="yolk" cx="505" cy="174" r="4"/>')}
      </g>
      <rect class="ink" y="330" width="640" height="8"/>${each(6, (i) => `<path class="line" d="M${i * 120 - 40} 400l${40} -62"/>`)}<path class="paper edge" d="M40 270h190v40H40z"/><path class="yolk edge" d="M46 252h52v18H46z"/><path class="line" d="M52 310v36M218 310v36"/>`;
    },
    studyroom(mood) {
      const books = (y) => each(9, (i) => `<rect class="${i % 4 === 1 ? 'yolk' : 'paper'}" x="${38 + i * 24}" y="${y + [0, 8, 4, 12, 0, 6, 10, 2, 8][i]}" width="${[18, 14, 18, 16, 14, 18, 14, 18, 16][i]}" height="${62 - [0, 8, 4, 12, 0, 6, 10, 2, 8][i]}"/>`);
      return `<rect class="ink" x="24" y="20" width="240" height="250"/>${books(32)}<rect class="paper" x="30" y="98" width="228" height="5"/>${books(114)}<rect class="paper" x="30" y="180" width="228" height="5"/>${books(196)}
      <rect class="ink" x="296" y="36" width="96" height="110"/><circle class="yolk" cx="356" cy="72" r="18"/><circle class="ink" cx="348" cy="66" r="17"/><path class="string" d="M306 112h20M314 126h34"/><rect class="paper edge" x="560" y="40" width="56" height="56"/><path class="line" d="M588 68v-16M588 68l12 6"/>
      <g class="who">
        <path class="ink" d="M438 214q42-22 84 0l18 116h-120z"/><path class="yolk" d="M456 204q24-10 48 0v12q-24 12-48 0z"/><path class="yolk edge" d="M492 214h18v58h-18z"/>
        ${head('<path class="ink" d="M446 200q-8-90 34-92 44 2 36 92l-14 4h-44z"/>', mood, '<path class="ink" d="M455 148q2-24 26-24 22 0 25 24z"/><circle class="line" cx="470" cy="157" r="9"/><circle class="line" cx="491" cy="157" r="9"/><path class="line" d="M479 157h3"/>')}
      </g>
      <rect class="paper" y="320" width="640" height="80"/><rect class="ink" y="320" width="640" height="9"/>
      <path class="paper edge" d="M396 296q40-14 84 6 44-20 84-6v24q-42-10-84 4-44-14-84-4z"/><path class="line" d="M480 302v22M412 304q28-6 52 4M496 308q26-10 52-4"/>
      <g transform="translate(188 0)"><path class="ink" d="M150 320v-52l34-34 6 6-30 32v48z"/><path class="yolk edge" d="M176 226l32 30 16-34-22-20z"/></g><path class="yolk edge" d="M236 302h90v18h-90z"/><path class="paper edge" d="M244 284h76v18h-76z"/><path class="paper edge" d="M50 288h34v32H50z"/><path class="line" d="M84 296q12 0 12 8t-12 8M60 278q-6-8 0-14M74 278q-6-8 0-14"/>`;
    },
    teashop(mood) {
      const cup = (x) => `<path class="paper edge" d="M${x} 270h36l-6 50h-24z"/><path class="yolk" d="M${x + 4} 288h28l-4 30h-20z"/><circle class="ink" cx="${x + 13}" cy="311" r="3"/><circle class="ink" cx="${x + 20}" cy="307" r="3"/><circle class="ink" cx="${x + 24}" cy="313" r="3"/><path class="line" d="M${x + 20} 270l6-24"/>`;
      return `<rect class="ink" width="640" height="326"/><rect class="yolk" x="28" y="24" width="338" height="42"/><text class="menu" x="197" y="52">手作奶茶</text>
      ${each(3, (i) => `<rect class="paper" x="${28 + i * 116}" y="82" width="106" height="112"/><circle class="yolk edge" cx="${81 + i * 116}" cy="114" r="17"/><path class="line" d="M${44 + i * 116} 148h74M${44 + i * 116} 164h74M${44 + i * 116} 180h42"/>`)}
      <rect class="paper" x="400" y="82" width="152" height="244"/><rect class="paper" x="566" y="120" width="74" height="6"/><path class="paper" d="M574 120v-40h22v40zM606 120v-52h22v52z"/><rect class="yolk" x="574" y="96" width="22" height="12"/><rect class="yolk" x="606" y="88" width="22" height="12"/>
      <g class="who">
        <path class="coat" d="M438 212q42-22 84 0l16 76-18 8-10-40 4 80h-68l4-80-10 40-18-8z"/><path class="ink" d="M456 238h48l10 98h-68z"/><path class="line" d="M458 240l8-38M502 240l-8-38"/><path class="yolk" d="M470 258h20v13h-20z"/>
        ${head('<path class="ink" d="M450 164q-6-54 30-54 38 2 30 54l-6 8h-48z"/><path class="ink" d="M504 150q26 6 18 48-14-8-22-24z"/>', mood, '<path class="ink" d="M453 142q0-34 28-34 28 0 28 34z"/><path class="yolk" d="M446 138h66v8h-66z"/>')}
      </g>
      <rect class="paper" y="318" width="640" height="82"/><rect class="ink" y="318" width="640" height="8"/><rect class="ink" x="30" y="350" width="580" height="4"/>${cup(60)}${cup(118)}<path class="paper edge" d="M212 292h92v28h-92z"/><path class="line" d="M226 304h44M226 312h28"/><path class="yolk edge" d="M320 318l6-7 46-30 6 8-46 28z"/>`;
    },
    campaign(mood) {
      const bill = (x, y, k) => `<g transform="translate(${x} ${y}) rotate(${k})"><path class="paper edge" d="M0 0h40v52H0z"/><circle class="yolk" cx="20" cy="17" r="9"/><path class="line" d="M9 35h22M9 43h14"/></g>`;
      return `<rect class="ink" x="24" y="150" width="220" height="160"/><path class="ink" d="M14 150l120-62 120 62z"/><circle class="yolk" cx="134" cy="128" r="12"/>${each(4, (i) => `<rect class="paper" x="${42 + i * 50}" y="172" width="30" height="42"/><rect class="paper" x="${42 + i * 50}" y="232" width="30" height="42"/>`)}
      <path class="paper edge" d="M286 214q-22-2-20-22 0-18 16-20-4-24 20-28 16-20 36-6 24-2 26 20 18 6 14 28 0 26-24 28z"/><path class="ink" d="M320 214h10v98h-10z"/><path class="line" d="M325 236l16-18"/>
      <rect class="ink" y="308" width="640" height="9"/>
      <rect class="ink" x="566" y="30" width="6" height="280"/><path class="yolk edge" d="M572 34h60v150l-30-22-30 22z"/><text class="menu" x="602" y="70">請</text><text class="menu" x="602" y="96">投</text><text class="menu" x="602" y="122">我</text>
      <g class="who">
        <path class="ink" d="M458 316h20v66h-24zM484 316h20l4 66h-24z"/>
        <path class="coat" d="M442 212q38-22 76 0l22 60-34 20-8-14 20-14-10-18 6 78h-64l6-78-12 40-18-6z"/><path class="yolk edge" d="M450 208l12-6 50 100-14 8z"/>
        ${head('<path class="ink" d="M450 164q-8-56 32-58 38 4 30 58l-6 8h-50z"/><path class="ink" d="M452 118q-34-6-32 44 20-8 34-26z"/>', mood, '<path class="ink" d="M455 146q6-24 28-22 20 2 24 20-28-10-52 2z"/>')}
        ${bill(488, 262, 8)}
      </g>
      <path class="paper edge" d="M150 330h190v64H150z"/><path class="line" d="M168 330l-10 70M322 330l10 70"/><path class="ink" d="M206 262h92v68h-92z"/><rect class="paper" x="228" y="272" width="48" height="6"/><path class="yolk edge" d="M236 244h32v32h-32z"/>${bill(64, 334, -14)}`;
    },
    stadium(mood) {
      return `<rect class="ink" width="640" height="250"/>${each(2, (i) => `<g transform="translate(${46 + i * 306} 0)"><rect class="paper" x="22" y="58" width="6" height="110"/><rect class="paper" y="22" width="50" height="38"/>${each(6, (k) => `<circle class="yolk" cx="${10 + (k % 3) * 15}" cy="${33 + Math.floor(k / 3) * 16}" r="5"/>`)}</g>`)}
      <rect class="paper" x="124" y="36" width="200" height="92"/><rect class="ink" x="132" y="44" width="184" height="76"/><text class="sign" x="150" y="74">主隊</text><text class="sign" x="150" y="106">客隊</text><text class="sign" x="276" y="74" style="fill:#ffc928">5</text><text class="sign" x="276" y="106">4</text>
      ${each(20, (i) => `<circle class="${i % 5 === 2 ? 'yolk' : 'paper'}" cx="${14 + i * 21}" cy="${i % 2 ? 184 : 176}" r="7"/>`)}<rect class="paper" y="196" width="640" height="7"/>
      <path class="paper" d="M0 250q320-50 640 0v80H0z"/><path class="yolk edge" d="M170 306l60-36 60 36-60 22z"/><path class="paper edge" d="M224 268h12v8h-12zM164 302h12v8h-12zM284 302h12v8h-12z"/><circle class="paper edge" cx="352" cy="226" r="9"/><path class="line" d="M346 221q5 5 0 10M358 221q-5 5 0 10"/>
      <rect class="paper" x="416" y="60" width="148" height="280"/>
      <g class="who">
        <path class="coat" d="M440 212q40-22 80 0l28-58 16 8-24 88-26 6 4 82h-76l4-82-28-8-20-84 16-8z"/><path class="yolk edge" d="M462 202q18 14 36 0l6 8q-24 20-48 0z"/><text class="menu" x="480" y="280" style="font-size:42px">7</text>
        <path class="yolk edge" d="M540 148l8-46h22l4 46z"/><path class="yolk edge" d="M398 148l-6-46h22l12 46z"/>
        ${head('<path class="ink" d="M448 186q-6-76 32-76 40 0 32 76l-10 2h-44z"/>', mood, '<path class="yolk edge" d="M453 142q0-34 28-34 28 0 28 34z"/><path class="yolk edge" d="M438 142h46v8h-54q0-8 8-8z"/>')}
      </g>
      <rect class="ink" y="334" width="640" height="66"/><rect class="yolk" y="334" width="640" height="8"/>${each(5, (i) => `<path class="paper" d="M${24 + i * 128} 400v-28q0-10 10-10h60q10 0 10 10v28z"/>`)}`;
    },
    airport(mood) {
      return `<rect class="ink" x="20" y="24" width="376" height="226"/><path class="paper" d="M20 226h376v24H20z"/><circle class="yolk" cx="70" cy="70" r="20"/><path class="paper" d="M80 178q0-22 28-22h164q48 2 62 26-2 14-30 14H104q-24 0-24-18z"/><path class="paper" d="M80 170l-22-54h26l34 44z"/><path class="yolk edge" d="M170 186h60l-50 46h-26z"/><path class="ink" d="M298 164q18 2 26 12h-26z"/>${each(8, (i) => `<circle class="ink" cx="${132 + i * 19}" cy="171" r="4"/>`)}<rect class="ink" x="146" y="24" width="7" height="226"/><rect class="ink" x="270" y="24" width="7" height="226"/><path class="string" d="M300 70h50M286 88h42"/>
      <rect class="ink" x="540" y="30" width="84" height="104"/><rect class="yolk" x="550" y="42" width="64" height="12"/>${each(3, (i) => `<rect class="paper" x="550" y="${66 + i * 20}" width="${[40, 48, 34][i]}" height="7"/><rect class="yolk" x="604" y="${66 + i * 20}" width="10" height="7"/>`)}
      <g class="who">
        <path class="ink" d="M456 318h22v66h-26zM484 318h22l4 66h-26z"/>
        <path class="coat" d="M440 212q40-22 80 0l22 76-18 8-16-36 4 70h-64l4-70-14 36-18-8z"/><path class="ink" d="M456 206l8-4 8 128h-24zM504 206l-8-4-8 128h24z"/><path class="yolk edge" d="M464 202q16 16 32 0l6 10q-22 20-44 0z"/>
        ${head('<path class="ink" d="M448 170q-8-60 34-62 40 4 32 62l-8 14h-50z"/>', mood, '<path class="ink" d="M455 146q2-24 28-22 22 2 24 22-28-10-52 0z"/><path class="ink" d="M455 124q24-18 52 0l-4 10h-44z"/><circle class="yolk edge" cx="469" cy="121" r="8"/><circle class="yolk edge" cx="493" cy="121" r="8"/>')}
      </g>
      <rect class="ink" y="376" width="640" height="24"/><path class="line" d="M556 286v-52h30v52"/><path class="yolk edge" d="M536 286h70v84h-70z"/><path class="line" d="M554 300v56M571 300v56M588 300v56"/><circle class="ink" cx="546" cy="374" r="6"/><circle class="ink" cx="596" cy="374" r="6"/>
      <path class="paper edge" d="M50 320h270v18H50zM50 278h270v18H50z"/><path class="line" d="M74 338v38M296 338v38M74 296v24M296 296v24M185 338v38"/>`;
    },
    backstage(mood) {
      return `<rect class="ink" width="640" height="336"/><path class="yolk edge" d="M0 0h118q-6 150-84 300H0z"/><path class="line" d="M30 0q0 150-22 296M62 0q-2 140-40 296M92 0q-4 130-58 290"/>
      <rect class="paper" x="156" y="44" width="196" height="146"/><rect class="ink" x="172" y="60" width="164" height="114"/><path class="string" d="M192 154l44-70M222 160l50-80"/>${each(5, (i) => `<circle class="yolk" cx="${164 + i * 45}" cy="52" r="6"/><circle class="yolk" cx="${164 + i * 45}" cy="182" r="6"/>`)}
      <rect class="paper" x="132" y="226" width="244" height="10"/><rect class="paper" x="146" y="236" width="8" height="100"/><rect class="paper" x="354" y="236" width="8" height="100"/><path class="yolk" d="M180 226v-22h12v22z"/><path class="paper" d="M206 226v-16h20v16zM242 226l6-24h8l6 24z"/>
      <rect class="paper" x="412" y="58" width="140" height="278"/><rect class="paper" x="580" y="60" width="5" height="276"/><rect class="paper" x="566" y="60" width="74" height="5"/><path class="yolk" d="M592 66l16 8 16-8 12 90h-56z"/>
      <g class="who">
        <path class="coat" d="M442 212q38-22 76 0l20 78-18 8-12-38 4 78h-64l4-78-12 38-18-8z"/><path class="ink" d="M458 236h44l6 102h-56z"/><path class="yolk edge" d="M464 202q16 18 32 0l6 8q-22 22-44 0z"/><path class="paper edge" d="M508 262l34-10 10 44-34 10z"/><path class="line" d="M518 270l18-5M520 279l18-5M523 288l12-3"/>
        ${head('<path class="ink" d="M449 168q-6-58 31-60 38 2 31 60l-8 8h-48z"/><circle class="ink" cx="452" cy="112" r="13"/><circle class="ink" cx="508" cy="112" r="13"/>', mood, '<path class="ink" d="M455 146q10-24 26-24 18 0 24 22-26-8-50 2z"/><path class="line on-ink" d="M450 140q0-34 30-34 30 0 30 34"/><path class="yolk edge" d="M444 138h11v24h-11zM505 138h11v24h-11z"/><path class="line" d="M450 162q4 16 18 16"/>')}
      </g>
      <rect class="paper" y="336" width="640" height="64"/><rect class="yolk" y="336" width="640" height="8"/>${each(5, (i) => `<path class="line" d="M${40 + i * 140} 344l-24 56"/>`)}`;
    },
    cinema(mood) {
      return `<rect class="ink" width="640" height="400"/><path class="paper" d="M36 34h330v176H36z"/><path class="ink" d="M46 44h310v156H46z"/><path class="yolk" d="M46 200q60-74 122-30 62-60 188 12v18z"/><circle class="paper" cx="286" cy="84" r="22"/><path class="paper" d="M128 200v-62l22-18 22 18v62z"/><rect class="ink" x="143" y="150" width="14" height="18"/><path class="string" d="M66 70h40M80 84h50"/>
      <path class="yolk" d="M640 20l-40 16v18l40 12z"/><rect class="paper" x="416" y="50" width="150" height="286"/>
      <g class="who">
        <path class="ink" d="M440 214q40-22 80 0l18 122h-116z"/><path class="paper" d="M462 202q18 22 36 0l4 8q-22 26-44 0z"/><path class="yolk edge" d="M436 250h42l-6 58h-30z"/><path class="line" d="M448 252l3 54M458 252v54M468 252l-3 54"/>${each(5, (i) => `<circle class="paper edge" cx="${440 + i * 9}" cy="${[246, 240, 243, 239, 246][i]}" r="7"/>`)}<path class="ink" d="M470 280l22-10 6 12-26 12z"/>
        ${head('<path class="ink" d="M447 188q-8-80 33-82 42 2 34 82l-14-4h-40z"/>', mood, '<path class="ink" d="M454 146q-2-32 26-34 16 0 26 30-14-2-22-12-10 14-30 16z"/>')}
      </g>
      ${each(6, (i) => `<path class="${i === 2 ? 'yolk' : 'paper'}" d="M${8 + i * 108} 400v-46q0-18 18-18h60q18 0 18 18v46z"/>`)}<rect class="ink" y="376" width="640" height="5"/>`;
    },
    gallery(mood) {
      return `<rect class="ink" y="330" width="640" height="8"/><rect class="ink" x="34" y="40" width="176" height="150"/><rect class="paper" x="46" y="52" width="152" height="126"/><path class="ink" d="M46 178l44-74 26 38 20-26 62 62z"/><circle class="yolk" cx="164" cy="82" r="15"/><path class="paper" d="M80 122l10-18 13 18-8 6-6-5-5 6z"/>
      <rect class="yolk edge" x="240" y="56" width="92" height="124"/><circle class="ink" cx="286" cy="104" r="24"/><path class="paper" d="M262 180l24-58 24 58z"/><rect class="paper edge" x="352" y="92" width="50" height="62"/><path class="line" d="M362 142l12-34 10 22 8-12"/>
      <circle class="paper edge" cx="590" cy="92" r="28"/><path class="ink" d="M574 84h8l4-6h10l4 6h8v20h-34z"/><circle class="paper" cx="591" cy="94" r="6"/><path class="line" d="M571 72l38 40"/>
      <g transform="translate(46 99) scale(.7)"><path class="paper edge" d="M94 236h96v94H94z"/><path class="ink" d="M118 236q-18-30 6-44-6-16 18-16t18 16q24 14 6 44z"/><path class="line on-ink" d="M122 206h40"/></g>
      <g class="who">
        <path class="ink" d="M458 320h20v66h-24zM482 320h20l4 66h-24z"/><path class="coat" d="M440 212q40-22 80 0l20 74-18 8-14-36 4 66h-64l4-66-2-6-34-30 10-14 24 22z"/><path class="ink" d="M456 206l10-4 14 44 14-44 10 4 4 118h-56z"/><path class="paper" d="M466 202l14 40 14-40q-14 10-28 0z"/><path class="yolk edge" d="M488 262h20v13h-20z"/><path class="line" d="M418 226l-18-16"/>
        ${head('<path class="ink" d="M450 168q-8-58 30-60 40 2 31 60l-8 8h-46z"/><path class="ink" d="M500 160q20 6 14 28-16 4-22-14z"/>', mood, '<path class="ink" d="M454 146q0-28 28-26 20 2 24 24-16 0-24-12-8 12-28 14z"/>')}
      </g>
      ${each(3, (i) => `<rect class="ink" x="${236 + i * 78}" y="274" width="6" height="82"/><circle class="yolk edge" cx="${239 + i * 78}" cy="272" r="7"/><path class="ink" d="M${227 + i * 78} 356h24v7h-24z"/>`)}<path class="line" d="M239 284q39 40 78 0M317 284q39 40 78 0"/>`;
    },
    cafe(mood) {
      return `<rect class="ink" x="30" y="30" width="346" height="196"/><path class="paper" d="M52 226v-94h72v94zM236 226v-118h88v118z"/><path class="yolk" d="M136 226v-60h88v60z"/><path class="ink" d="M64 148h20v20H64zM94 148h20v20H94zM64 180h20v20H64zM94 180h20v20H94zM252 126h22v22h-22zM286 126h22v22h-22zM252 164h22v22h-22zM286 164h22v22h-22z"/><path class="string" d="M60 52l-7 18M108 62l-7 18M160 48l-7 18M210 66l-7 18M262 50l-7 18M340 60l-7 18M188 104l-7 18M146 108l-7 18"/><rect class="paper" x="200" y="30" width="7" height="196"/><rect class="ink" x="20" y="224" width="366" height="9"/>
      <path class="line" d="M592 0v62"/><path class="yolk edge" d="M560 92q4-32 32-32t32 32z"/><rect class="paper edge" x="566" y="140" width="56" height="70"/><path class="line" d="M576 158h36M576 172h36M576 186h22"/>
      <g class="who">
        <path class="yolk edge" d="M438 216q42-26 84 0l16 116H422z"/><path class="line" d="M458 204q22 20 44 0M456 214q24 22 48 0M446 262l12 34M514 262l-12 34"/><path class="paper edge" d="M456 296h42v10q0 24-21 24t-21-24z"/><path class="line" d="M498 304q12 0 10 9t-13 7M468 286q-6-8 0-14M482 286q-6-8 0-14"/>
        ${head('<path class="ink" d="M446 204q-8-94 34-96 44 2 36 96l-16 2h-40z"/>', mood, '<path class="ink" d="M454 150q-2-36 26-34 26 0 27 34-14-8-20-24-10 20-33 24z"/>')}
      </g>
      <rect class="paper" y="330" width="640" height="70"/><rect class="ink" y="330" width="640" height="8"/><path class="paper edge" d="M170 288h44v14q0 26-22 26t-22-26z"/><path class="line" d="M214 296q14 0 11 10t-15 8M156 330h72M184 278q-6-8 0-14M200 278q-6-8 0-14"/><path class="yolk edge" d="M284 330l8-34h46l22 34z"/><path class="line" d="M288 314h62M270 332h102"/><path class="paper edge" d="M74 316h52v14H74z"/><path class="line" d="M84 316l8-12 10 12"/>`;
    },
    roadside(mood) {
      return `<path class="ink" d="M0 236v-94h70v-46h74v72h52v-38h78v106z"/>${each(4, (i) => `<rect class="paper" x="${[18, 86, 110, 222][i]}" y="${[166, 114, 114, 152][i]}" width="14" height="18"/>`)}<rect class="yolk" x="244" y="152" width="14" height="18"/><rect class="ink" y="234" width="640" height="7"/>
      <rect class="ink" x="352" y="112" width="7" height="190"/><rect class="ink" x="332" y="28" width="46" height="106"/><circle class="yolk" cx="355" cy="48" r="13"/><circle class="paper" cx="355" cy="81" r="13"/><circle class="paper" cx="355" cy="114" r="13"/>
      <rect class="ink" x="592" y="116" width="7" height="190"/><circle class="paper edge" cx="595" cy="92" r="32"/><circle class="line" cx="595" cy="92" r="25"/><text class="menu" x="595" y="101">50</text>
      <path class="ink" d="M0 306h640v94H0z"/>${each(5, (i) => `<rect class="paper" x="${16 + i * 134}" y="374" width="72" height="8"/>`)}
      <g class="who">
        <path class="paper edge" d="M456 300h22v56h-28zM482 300h22l6 56h-28z"/><path class="coat" d="M442 212q38-22 76 0l22 72-18 8-14-34 4 48h-64l4-52-6-10-36-14 6-18 36 12z"/><path class="yolk edge" d="M452 212l14-8 14 28 14-28 14 8 2 88h-60z"/><path class="paper" d="M450 262h60v10h-60z"/><path class="ink" d="M400 214l10-32 8 3-8 32z"/>
        ${head('<path class="ink" d="M452 170q-6-50 28-52 36 2 28 52l-8 6h-42z"/>', mood, '<path class="ink" d="M446 128q6-24 34-24t34 24l-8 14h-52z"/><path class="paper" d="M450 132h60v6h-60z"/><path class="yolk edge" d="M480 109l7 7-7 9-7-9z"/><path class="ink" d="M450 142q30-10 60 0l-4 6q-26-8-52 0z"/>')}
      </g>
      <circle class="paper edge" cx="124" cy="340" r="25"/><circle class="ink" cx="124" cy="340" r="9"/><circle class="paper edge" cx="274" cy="340" r="25"/><circle class="ink" cx="274" cy="340" r="9"/><path class="yolk edge" d="M96 318q4-36 40-38h64l10 34h26l-10-74 16-4 24 78q22 4 24 22h-30l-8-6H150q-8-26-54-12z"/><path class="ink" d="M126 268h78v13h-78z"/><path class="line" d="M226 240l-20-8M242 238l14-14"/><circle class="paper edge" cx="260" cy="218" r="8"/><path class="paper edge" d="M150 268q0-26 24-26t24 26z"/><path class="line" d="M156 256h36"/>`;
    },
    homeland(mood) {
      return `<rect class="ink" x="28" y="36" width="190" height="136"/><path class="paper" d="M28 172v-24l48-46 34 30 40-48 68 66v22z"/><circle class="yolk" cx="66" cy="66" r="14"/><rect class="paper" x="120" y="36" width="6" height="136"/><rect class="ink" x="18" y="170" width="210" height="9"/>
      <rect class="yolk edge" x="258" y="38" width="54" height="54"/><text class="menu" x="285" y="74" style="font-size:26px">春</text><rect class="paper edge" x="334" y="48" width="62" height="76"/><circle class="ink" cx="354" cy="78" r="8"/><circle class="ink" cx="376" cy="78" r="8"/><path class="ink" d="M342 112q12-28 24 0zM364 112q12-28 24 0z"/>
      <rect class="ink" x="562" y="40" width="78" height="290"/><rect class="paper" x="572" y="50" width="68" height="280"/><path class="line" d="M572 142h68M572 236h68"/>
      <g class="who">
        <path class="coat" d="M438 214q42-22 84 0l18 72-16 10-10-32 4 72h-76l4-72-10 32-16-10z"/><path class="yolk edge" d="M456 246h48l8 90h-64z"/><path class="line" d="M462 246l-6-40M498 246l6-40M480 204v42"/>${each(3, (i) => `<circle class="ink" cx="480" cy="${212 + i * 12}" r="2.5"/>`)}
        ${head('<path class="paper edge" d="M450 164q-6-52 30-54 38 2 30 54l-8 8h-44z"/><circle class="paper edge" cx="480" cy="104" r="14"/>', mood, '<path class="paper edge" d="M454 144q4-26 26-26t27 26q-27-14-53 0z"/><circle class="line" cx="470" cy="157" r="9"/><circle class="line" cx="491" cy="157" r="9"/><path class="line" d="M479 157h3"/>')}
      </g>
      <rect class="paper" y="330" width="640" height="70"/><rect class="ink" y="330" width="640" height="8"/><path class="ink" d="M196 292h112q-4 38-56 38t-56-38z"/><path class="line" d="M226 280q-7-10 0-18M252 280q-7-10 0-18M278 280q-7-10 0-18"/><path class="paper edge" d="M56 306h64q-4 24-32 24t-32-24z"/><path class="yolk edge" d="M62 306q26-26 52 0z"/><path class="line" d="M130 326l44-26M134 330l46-20"/><path class="paper edge" d="M330 310h70q-6 20-35 20t-35-20z"/>${each(3, (i) => `<circle class="yolk edge" cx="${348 + i * 17}" cy="${[303, 297, 303][i]}" r="9"/>`)}`;
    },
    picnic(mood) {
      return `<circle class="yolk edge" cx="312" cy="70" r="26"/><path class="ink" d="M92 258v-76h18v76z"/><path class="ink" d="M36 178q-16-34 16-48-2-40 40-40 18-30 50-8 36-2 32 34 26 18 6 46-10 26-44 18H64q-24 4-28-2z"/><path class="paper edge" d="M560 90q-14 0-14-12t16-12q4-16 22-12 16-10 24 6 18 0 18 16 0 14-16 14z"/>
      <path class="ink" d="M0 262q160-34 330-10t310-6v154H0z"/>${each(7, (i) => `<path class="string" d="M${30 + i * 94} ${[292, 284, 280, 282, 276, 384, 290][i]}l4-12M${38 + i * 94} ${[292, 284, 280, 282, 276, 384, 290][i]}l6-9"/>`)}
      <path class="paper" d="M70 384l54-88h300l70 88z"/>${each(6, (i) => `<path class="yolk" d="M${124 + i * 50} 296h25l${-3 + i * 3} 88h-${32}z"/>`)}<path class="line" d="M70 384l54-88h300l70 88z"/>
      <g class="who">
        <path class="yolk edge" d="M444 216q36-22 72 0l20 66-18 10-10-28 6 40h-68l6-40-10 28-18-10z"/><path class="line" d="M462 204q18 18 36 0"/><path class="paper edge" d="M436 304q44-24 90 0l28 48q-74 30-146 0z"/><path class="line" d="M480 296v60M456 304l-14 46M506 304l16 46"/>
        ${head('<path class="ink" d="M449 168q-6-56 31-58 38 2 31 58l-8 8h-48z"/><path class="ink" d="M452 160q-20 14-14 44 18-8 20-34zM508 160q20 14 14 44-18-8-20-34z"/>', mood, '<path class="ink" d="M455 146q2-24 26-24t25 24q-14-6-25-14-10 10-26 14z"/><circle class="yolk edge" cx="447" cy="170" r="5"/><circle class="yolk edge" cx="513" cy="170" r="5"/>')}
      </g>
      <path class="paper edge" d="M154 300h92v44h-92z"/><path class="line" d="M162 300q38-56 76 0M154 314h92M154 329h92M177 300v44M200 300v44M223 300v44"/><path class="paper edge" d="M286 356l24-28 26 28z"/><path class="line" d="M292 349h36"/><path class="ink" d="M366 312h22v38h-22z"/><path class="paper" d="M370 322h14v14h-14z"/><circle class="paper edge" cx="268" cy="348" r="10"/>`;
    },
    lanterns(mood) {
      const lamp = (x, y) => `<path class="paper" d="M${x - 1} ${y - 14}h3v10h-3z"/><ellipse class="yolk edge" cx="${x}" cy="${y + 18}" rx="22" ry="20"/><rect class="paper" x="${x - 9}" y="${y - 5}" width="18" height="5"/><rect class="paper" x="${x - 9}" y="${y + 36}" width="18" height="5"/><path class="string" d="M${x} ${y + 41}v14"/>`;
      return `<rect class="ink" width="640" height="336"/><circle class="paper" cx="480" cy="148" r="86"/><path class="string" d="M0 30q160 44 320 6t320-10"/>${lamp(54, 52)}${lamp(152, 62)}${lamp(248, 58)}${lamp(596, 44)}
      <path class="paper" d="M24 160h330l22 42H2z"/>${each(4, (i) => `<path class="yolk" d="M${66 + i * 82} 160h41l${[-1, 3, 6, 10][i]} 42h-44z"/>`)}<rect class="paper" x="26" y="202" width="7" height="130"/><rect class="paper" x="346" y="202" width="7" height="130"/>
      ${each(3, (i) => `<rect class="paper" x="${228 + i * 36}" y="238" width="10" height="66"/><circle class="yolk edge" cx="${233 + i * 36}" cy="270" r="14"/><path class="line" d="M${233 + i * 36} 262v8l6 4"/>`)}
      <g class="who">
        <path class="coat" d="M438 214q42-22 84 0l18 72-16 10-10-32 4 72h-76l4-72-10 32-16-10z"/><path class="yolk edge" d="M452 232h56l6 104h-68z"/><path class="line" d="M462 232l4-28M498 232l-4-28M462 268h36v24h-36z"/>
        ${head('<path class="ink edge" d="M450 170q-8-60 30-62 40 2 31 62l-8 8h-46z"/><circle class="ink edge" cx="480" cy="100" r="15"/>', mood, '<path class="ink" d="M454 146q2-28 26-28 25 0 26 28-10-14-26-14t-26 14z"/><path class="yolk edge" d="M452 134q28-20 56 0l-3 8q-25-16-50 0z"/>')}
      </g>
      <rect class="paper" y="330" width="640" height="70"/><rect class="ink" y="330" width="640" height="8"/><path class="paper edge" d="M66 268h112q-2 62-56 62t-56-62z"/><path class="string" d="M58 268h128M98 256q-7-10 0-18M124 256q-7-10 0-18M150 256q-7-10 0-18"/><path class="paper edge" d="M378 304h56q-4 26-28 26t-28-26z"/>${each(3, (i) => `<circle class="paper edge" cx="${392 + i * 14}" cy="${[301, 296, 301][i]}" r="8"/>`)}`;
    },
    police(mood) {
      return `<rect class="ink" y="328" width="640" height="72"/><circle class="paper edge" cx="72" cy="80" r="34"/><path class="line" d="M72 58v22l15 10"/><rect class="ink" x="138" y="40" width="176" height="120"/><path class="string" d="M138 98l60-20 40 34 76-26M196 40l10 120M262 40l-14 120"/><path class="yolk" d="M224 122q-16-22 0-32 16 10 0 32z"/><circle class="yolk" cx="224" cy="98" r="13"/>
      <path class="ink" d="M356 44h52v36q0 26-26 38-26-12-26-38z"/><path class="yolk" d="M382 56l6 14h15l-12 9 5 15-14-9-14 9 5-15-12-9h15z"/>
      <rect class="ink" x="556" y="50" width="60" height="280"/>${each(4, (i) => `<rect class="paper" x="562" y="${58 + i * 66}" width="48" height="58"/><rect class="ink" x="578" y="${82 + i * 66}" width="16" height="5"/>`)}
      <g class="who">
        <path class="ink" d="M438 214q42-22 84 0l18 80-18 8-10-34 4 66h-72l4-66-10 34-18-8z"/><path class="paper" d="M464 204l16 18 16-18 5 7-21 24-21-24z"/><path class="yolk" d="M440 214l18-8 2 8-18 8zM520 214l-18-8-2 8 18 8zM500 240h12v13l-6 5-6-5z"/><path class="paper" d="M476 226h8l4 46-8 9-8-9z"/>
        ${head('<path class="ink" d="M452 176q-6-60 28-62 36 2 28 62l-8 4h-42z"/>', mood, '<path class="ink" d="M454 146q0-28 26-28t27 28q-14-2-24-14-8 12-29 14z"/>')}
      </g>
      <rect class="paper edge" y="318" x="20" width="520" height="82"/><rect class="ink" x="12" y="310" width="536" height="12"/><path class="ink" d="M60 226h118v72H60z"/><path class="paper" d="M68 234h102v56H68z"/><path class="ink" d="M112 298h14v12h-14zM96 306h46v5H96z"/><path class="line" d="M80 250h66M80 262h48M80 274h58"/><path class="paper edge" d="M330 296l84-8 8 20h-96z"/><path class="line" d="M344 300l52-4M428 306l22-34"/><path class="yolk edge" d="M232 286h50v24h-50z"/><path class="line" d="M232 294h50"/>`;
    },
    finish(mood) {
      return `<circle class="yolk edge" cx="566" cy="66" r="28"/><path class="ink" d="M0 250v-62q30-34 62-6 22-44 66-14 40-30 66 12 34-26 58 10 30-36 70-8 36-30 72 8 30-40 78-10 34-34 66 2 40-34 102 12v56z"/>
      <path class="paper" d="M0 250h640v150H0z"/><path class="ink" d="M150 400l96-150h92l74 150z"/><path class="yolk" d="M284 262h14l2 26h-18zM280 304h22l3 34h-28zM274 356h34l5 44h-44z"/>
      <rect class="ink" x="104" y="66" width="14" height="300"/><rect class="ink" x="376" y="66" width="14" height="300"/><path class="yolk edge" d="M90 40h314v58H90z"/><text class="menu" x="247" y="82" style="font-size:34px">終點</text>${each(6, (i) => `<path class="${i % 2 ? 'ink' : 'paper edge'}" d="M${118 + i * 43} 98h43l-21 26z"/>`)}
      <g>${each(2, (i) => `<g transform="translate(${[196, 330][i]} ${[196, 206][i]})"><circle class="paper edge" cx="10" cy="0" r="9"/><path class="${i ? 'paper' : 'yolk'} edge" d="M2 11h18l3 30H0z"/><path class="line" d="M4 41l-8 24M18 41l10 14-3 14M1 18l-12 12M21 18l12 8"/></g>`)}</g>
      <g class="who">
        <path class="yolk edge" d="M438 214q42-22 84 0l22 66-18 10-12-28 4 74h-76l4-74-6-14-36-22 10-17 28 15z"/><path class="line" d="M462 204q18 18 36 0"/><rect class="paper edge" x="462" y="244" width="38" height="28"/><path class="line" d="M470 253h22M470 262h14"/><path class="ink" d="M446 336h68v30h-68z"/><path class="line" d="M408 216l6 26 8-24"/><circle class="paper edge" cx="414" cy="254" r="13"/><circle class="yolk" cx="414" cy="254" r="6"/>
        ${head('<path class="ink" d="M451 170q-7-54 29-56 37 2 29 56l-8 6h-44z"/><path class="ink" d="M504 140q30-2 24 40-16-4-22-22z"/>', mood, '<path class="paper edge" d="M452 136q2-28 28-28t29 28l-3 3h-52z"/><path class="ink" d="M440 138q20-10 40-4l-2 8q-18-2-36 4z"/>')}
      </g>
      <rect class="ink" y="392" width="640" height="8"/>`;
    },
    clinic(mood) {
      return `<rect class="ink" y="330" width="640" height="70"/><rect class="paper edge" x="44" y="34" width="112" height="150"/><path class="ink" d="M82 48h36v8h-28v6h24v8H90v6h28v8H82z"/><path class="line" d="M66 104h14M92 104h14M118 104h14M68 124h10M88 124h10M106 124h10M124 124h10M70 142h6M84 142h6M98 142h6M112 142h6M126 142h6"/><path class="yolk" d="M62 158h76v8H62z"/>
      <rect class="ink" x="196" y="34" width="156" height="118"/><rect class="paper" x="206" y="44" width="136" height="98"/><path class="ink" d="M206 142v-30l34-26 28 26 30-40 44 44v26z"/><circle class="yolk" cx="318" cy="66" r="11"/><rect class="ink" x="271" y="44" width="6" height="98"/>
      <path class="yolk" d="M586 60h22v22h22v22h-22v22h-22v-22h-22V82h22z"/>
      <g class="who">
        <path class="paper edge" d="M438 214q42-22 84 0l20 80-18 8-12-36 4 70h-72l4-70-12 36-18-8z"/><path class="ink" d="M464 206l16 34 16-34 4 6-14 60h-12l-14-60z"/><path class="line" d="M480 246v90M498 268h14v12h-14z"/><path class="yolk edge" d="M458 208l6-4q2 40 14 50l-3 6q-17-12-17-52zM502 208l-6-4q0 22-6 34l6 3q7-14 6-33z"/><circle class="yolk edge" cx="478" cy="264" r="8"/>
        ${head('<path class="ink" d="M448 178q-6-66 32-68 40 2 33 68l-10 4h-46z"/>', mood, '<path class="ink" d="M454 148q-2-32 26-32 27 0 27 32-20-2-36-18-4 14-17 18z"/><circle class="line" cx="470" cy="157" r="9"/><circle class="line" cx="491" cy="157" r="9"/><path class="line" d="M479 157h3"/>')}
      </g>
      <rect class="paper" x="24" y="318" width="520" height="82"/><rect class="ink" x="16" y="310" width="536" height="10"/><path class="paper edge" d="M296 292l84-6 8 22h-98z"/><path class="line" d="M308 297l54-4M309 303l40-3"/><path class="yolk edge" d="M92 268h34v42H92z"/><path class="paper edge" d="M96 256h26v12H96zM140 284h24v26h-24z"/><path class="line" d="M96 286h26M200 310v-34h44v34M210 276v-12h24v12"/><path class="ink" d="M206 290h32v20h-32z"/>`;
    },
    stream(mood) {
      return `<path class="ink" d="M0 226l86-92 58 56 76-108 104 128 60-46 90 62z"/><path class="paper" d="M220 82l24 30-12 8-10-10-14 14-10-10z"/>
      <path class="paper edge" d="M22 236v-70h36v26l30-26v26l30-26v70z"/><path class="ink" d="M30 166V96h14v70zM52 206h14v14H52zM78 206h14v14H78z"/><path class="line" d="M37 88q-14-14 2-26t0-28M52 80q12-10 0-24"/><circle class="yolk edge" cx="414" cy="62" r="24"/>
      <path class="paper" d="M0 236h640v164H0z"/><path class="line" d="M0 236h640"/><path class="ink" d="M96 236h48q10 34 90 54t110 110H60q36-64 0-96t36-68z"/><path class="string" d="M110 262q14-8 26 0M96 306q22-10 40 0t40 0M116 350q24-10 44 0t44 0 44 0M94 384q24-10 44 0t44 0"/>
      <path class="yolk edge" d="M168 314l28-12 6 12-28 12zM202 302l8-4 6 10-10 4z"/><path class="paper edge" d="M234 352h20v26h-20zM239 344h10v8h-10z"/><path class="paper edge" d="M108 326l20-6 8 16-20 6z"/>${each(4, (i) => `<path class="line" d="M${[20, 300, 356, 590][i]} ${[290, 270, 320, 300][i]}l-5-14M${[20, 300, 356, 590][i]} ${[290, 270, 320, 300][i]}v-18M${[20, 300, 356, 590][i]} ${[290, 270, 320, 300][i]}l6-13"/>`)}
      <g class="who">
        <path class="yolk edge" d="M430 216h100v76H430z"/><path class="ink" d="M456 320h22v56h-28zM482 320h22l6 56h-28z"/><path class="coat" d="M440 212q40-22 80 0l20 74-18 8-12-34 4 64h-68l4-64-12 34-18-8z"/><path class="line" d="M456 206l-2 70M504 206l2 70"/><path class="paper edge" d="M444 368h34v10h-34zM482 368h34v10h-34z"/>
        ${head('<path class="ink" d="M451 178q-7-60 29-62 37 2 29 62l-10 2h-40z"/>', mood, '<path class="ink" d="M456 148q4-14 24-14t25 14q-24-8-49 0z"/><path class="yolk edge" d="M436 138q44-18 88 0l-14 6q-30-10-60 0z"/><path class="yolk edge" d="M458 131q2-22 22-22t23 22q-22-6-45 0z"/>')}
      </g>`;
    },
    salad(mood) {
      const bowl = (x, c) => `<path class="paper edge" d="M${x} 300h74q-6 32-37 32t-37-32z"/><path class="${c} edge" d="M${x + 4} 300q8-18 20-12 12-14 24-2 14-4 20 14z"/>`;
      return `<rect class="ink" x="28" y="30" width="270" height="164"/><path class="string" d="M54 66h96M54 88h74M54 110h88M54 132h62M54 154h80"/><circle class="yolk" cx="224" cy="110" r="42"/><text class="menu" x="224" y="126" style="font-size:44px">素</text>
      <path class="line" d="M362 0v58M590 0v40"/><path class="paper edge" d="M336 58h52l-8 34h-36zM564 40h52l-8 34h-36z"/>${each(5, (i) => `<circle class="ink" cx="${342 + i * 10}" cy="${[52, 44, 40, 44, 52][i]}" r="10"/><circle class="ink" cx="${570 + i * 10}" cy="${[34, 26, 22, 26, 34][i]}" r="10"/>`)}<path class="ink" d="M334 56h5v34h-5zM382 56h5v46h-5zM562 38h5v44h-5zM610 38h5v30h-5z"/>
      <g class="who">
        <path class="paper edge" d="M438 214q42-22 84 0l18 78-18 8-10-34 4 70h-72l4-70-10 34-18-8z"/><path class="yolk edge" d="M450 212l12-6v34h36v-34l12 6 6 124h-72z"/><path class="line" d="M466 262h28v22h-28z"/><circle class="line" cx="456" cy="240" r="2"/><circle class="line" cx="504" cy="240" r="2"/>
        ${head('<path class="ink" d="M447 192q-8-82 33-84 42 2 34 84l-14-8h-40z"/>', mood, '<path class="ink" d="M455 148q-2-32 25-32t26 32q-26-6-51 0z"/><path class="yolk edge" d="M500 118l14-8 2 16zM500 118l-12-10-2 16z"/>')}
      </g>
      <rect class="paper" y="330" width="640" height="70"/><rect class="ink" y="330" width="640" height="8"/><path class="line" d="M30 330v-92h360v92M30 238l-12 40M390 238l12 40"/>${bowl(44, 'ink')}${bowl(130, 'yolk')}${bowl(216, 'paper')}${bowl(302, 'ink')}<circle class="yolk" cx="82" cy="292" r="5"/><circle class="yolk" cx="340" cy="292" r="5"/><path class="line" d="M236 292l10-6M256 294l8-10"/>`;
    },
    counter(mood) {
      const phone = (x, y, c) => `<rect class="paper edge" x="${x}" y="${y}" width="30" height="54"/><rect class="${c}" x="${x + 5}" y="${y + 7}" width="20" height="38"/>`;
      return `<rect class="ink" x="28" y="30" width="126" height="206"/><rect class="paper" x="48" y="46" width="86" height="172"/><path class="yolk" d="M54 58h74v136H54z"/><circle class="ink" cx="91" cy="112" r="24"/><path class="ink" d="M54 194l28-44 18 24 12-14 16 34z"/><rect class="ink" x="78" y="202" width="26" height="6"/>
      <rect class="ink" x="182" y="98" width="216" height="8"/><rect class="ink" x="182" y="196" width="216" height="8"/>${each(5, (i) => phone(190 + i * 42, 44, i === 1 ? 'yolk' : 'ink'))}${each(5, (i) => phone(190 + i * 42, 142, i === 3 ? 'yolk' : 'ink'))}
      <path class="ink" d="M562 40h54v100h-54z"/><path class="yolk" d="M570 52h38v10h-38zM570 72h26v8h-26zM570 90h32v8h-32zM570 108h20v8h-20z"/>
      <g class="who">
        <path class="ink" d="M438 214q42-22 84 0l18 78-18 8-10-34 4 70h-72l4-70-10 34-18-8z"/><path class="paper" d="M464 204l16 42 16-42 6 8-18 60h-8l-18-60z"/><path class="yolk edge" d="M462 202q18 14 36 0l4 7-22 12-22-12z"/><rect class="yolk" x="496" y="244" width="18" height="8"/>
        ${head('<path class="ink" d="M451 172q-8-60 29-62 38 2 30 62l-8 6h-44z"/><circle class="ink" cx="510" cy="124" r="15"/>', mood, '<path class="ink" d="M454 148q0-32 28-30 24 0 25 28-24-2-32-16-6 14-21 18z"/><circle class="yolk" cx="456" cy="176" r="3"/><circle class="yolk" cx="504" cy="176" r="3"/>')}
      </g>
      <rect class="paper edge" x="16" y="322" width="608" height="90"/><rect class="ink" x="8" y="314" width="624" height="10"/>${each(6, (i) => `<g transform="translate(${54 + i * 96} 346)"><path class="${i === 2 ? 'yolk' : 'ink'} edge" d="M0 0h46l8 34H-8z"/></g>`)}<path class="paper edge" d="M330 256h42v58h-42z"/><path class="yolk" d="M336 263h30v40h-30z"/><path class="line" d="M351 263v40M336 283h30"/>`;
    },
    teahouse(mood) {
      return `<circle class="ink" cx="190" cy="132" r="104"/><circle class="paper" cx="190" cy="132" r="92"/><path class="ink" d="M102 160q40-26 80 2t96-12q-12 74-88 74-68-4-88-64z"/><circle class="yolk" cx="226" cy="92" r="20"/><path class="line" d="M150 44q8 70-6 150M168 42q6 60 0 120M150 90l-28-12M147 118l22-16M168 76l24-10M144 146l-26-8"/><path class="ink" d="M122 78l-16-2 14 10zM168 100l18-8-12 16zM192 66l18 0-14 10zM118 138l-16 0 14 9z"/>
      <rect class="paper edge" x="354" y="30" width="56" height="150"/><text class="menu" x="382" y="100" style="font-size:36px">茶</text><path class="yolk" d="M370 134h24v24h-24z"/><rect class="ink" x="346" y="24" width="72" height="8"/><rect class="ink" x="346" y="178" width="72" height="8"/>
      <rect class="ink" x="566" y="70" width="74" height="8"/><rect class="ink" x="566" y="150" width="74" height="8"/><path class="yolk edge" d="M580 36h30v34h-30zM588 28h14v8h-14z"/><path class="paper edge" d="M578 118h40q0 32-20 32t-20-32z"/>
      <g class="who">
        <path class="coat" d="M432 220q48-28 96 0l22 80-24 12-10-26 2 50h-76l2-50-10 26-24-12z"/><path class="ink" d="M466 202h28l2 12q-16 10-32 0z"/><path class="line" d="M480 214q22 14 24 46M480 214v122M494 226h8M500 240h8"/>
        ${head('<path class="ink" d="M452 166q-6-52 28-54 36 2 28 54l-8 8h-42z"/><circle class="ink" cx="480" cy="102" r="16"/><path class="yolk" d="M456 96l50-8 1 5-50 8z"/>', mood, '<path class="ink" d="M455 146q2-26 25-28 25 2 26 28-8-14-26-18-16 4-25 18z"/>')}
      </g>
      <rect class="paper" y="330" width="640" height="70"/><rect class="ink" y="330" width="640" height="8"/><path class="ink" d="M104 312h214v18H104z"/><path class="paper edge" d="M150 272q0-20 28-20t28 20v22q0 18-28 18t-28-18z"/><path class="line" d="M206 268q22-2 18 24M150 272l-24-12M168 252q10-14 20 0M168 238q-7-9 0-18M186 236q-7-9 0-18"/>${each(3, (i) => `<path class="yolk edge" d="M${238 + i * 26} 296h20q0 16-10 16t-10-16z"/>`)}<path class="paper edge" d="M366 306h34q-2 24-17 24t-17-24z"/>`;
    },
    fortune(mood) {
      return `<rect class="ink" width="640" height="336"/><path class="paper" d="M0 120q60-6 84-50 40 44 130 44t130-44q24 44 84 50l-6 14H6z"/><path class="yolk" d="M20 134h388v12H20z"/><path class="paper" d="M50 146h16v184H50zM362 146h16v184h-16z"/>
      <circle class="paper" cx="214" cy="226" r="70"/><circle class="line" cx="214" cy="226" r="58"/><circle class="line" cx="214" cy="226" r="32"/>${each(12, (i) => `<path class="line" d="M214 226m0-32v-26" transform="rotate(${i * 30} 214 226)"/>`)}<circle class="yolk edge" cx="214" cy="226" r="13"/>
      ${each(8, (i) => `<path class="${i % 3 ? 'paper' : 'yolk'}" d="M${[30, 130, 250, 420, 452, 566, 604, 540][i]} ${[34, 60, 26, 40, 92, 38, 110, 84][i]}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>`)}
      <g class="who">
        <path class="coat" d="M432 218q48-26 96 0l22 78-22 10-12-28 4 60h-80l4-60-12 28-22-10z"/><path class="yolk edge" d="M452 208q28 26 56 0l10 12q-38 38-76 0z"/><circle class="paper edge" cx="480" cy="252" r="8"/><path class="line" d="M466 236l14 10 14-10"/>
        ${head('<path class="paper edge" d="M446 180q-6-70 34-72 42 2 35 72l-12 8h-46z"/>', mood, '<path class="yolk edge" d="M448 144q-2-38 32-38t33 38q-32-20-65 0z"/><path class="line" d="M456 126q24-12 48 0"/><path class="yolk edge" d="M510 132l20-8-2 22z"/><circle class="yolk edge" cx="453" cy="180" r="6"/><circle class="yolk edge" cx="507" cy="180" r="6"/>')}
      </g>
      <path class="paper" d="M0 326h640v74H0z"/><path class="yolk" d="M0 326h640v10H0z"/>${each(9, (i) => `<path class="ink" d="M${i * 72} 336h72l-36 30z"/>`)}<path class="string" d="M88 300l-10-52M96 300v-60M104 300l10-54M108 300l22-44"/><path class="paper edge" d="M72 288h48l-4 38H76z"/><path class="yolk edge" d="M316 300h70v24h-70z"/><path class="line" d="M326 308h48M326 315h30"/>`;
    },
    observatory(mood) {
      return `<rect class="ink" width="640" height="400"/><rect class="paper" x="28" y="34" width="226" height="154"/><rect class="ink" x="36" y="42" width="210" height="138"/><circle class="yolk" cx="152" cy="116" r="6"/><circle class="string" cx="152" cy="116" r="17"/>${each(12, (i) => `<circle class="paper" cx="${[54, 74, 92, 110, 126, 178, 190, 206, 220, 232, 66, 200][i]}" cy="${[60, 140, 84, 160, 64, 72, 148, 98, 56, 134, 108, 168][i]}" r="${1.4 + (i % 3) * 0.6}"/>`)}
      <path class="paper" d="M300 0h118l-34 84h-50z"/><path class="ink" d="M314 0h90l-26 74h-38z"/><circle class="paper" cx="346" cy="26" r="2.5"/><circle class="yolk" cx="368" cy="44" r="4"/><circle class="paper" cx="378" cy="16" r="2"/>
      <path class="paper" d="M330 262l12 68h-24l6-68zM316 262l-54 88h12l54-84zM336 262l54 88h-12l-54-84z"/><g transform="rotate(-62 326 238)"><rect class="yolk edge" x="236" y="216" width="126" height="44"/><rect class="paper edge" x="362" y="209" width="34" height="58"/><rect class="paper edge" x="214" y="226" width="22" height="24"/></g><circle class="paper edge" cx="328" cy="252" r="13"/>
      <circle class="paper" cx="480" cy="150" r="84"/><circle class="line" cx="430" cy="122" r="10"/><circle class="line" cx="536" cy="128" r="13"/><circle class="line" cx="524" cy="186" r="7"/><circle class="yolk" cx="600" cy="70" r="9"/>
      <g class="who">
        <path class="paper edge" d="M438 214q42-22 84 0l20 80-18 8-12-36 4 70h-72l4-70-12 36-18-8z"/><path class="yolk edge" d="M462 206l18 20 18-20 4 8-10 122h-24l-10-122z"/><path class="line" d="M480 226v110"/>
        ${head('<path class="ink edge" d="M448 174q-6-62 32-64 40 2 32 64l-10 6h-46z"/>', mood, '<path class="ink" d="M454 146q0-28 26-28t27 28q-10-10-20-12-12 12-33 12z"/><rect class="line" x="460" y="149" width="19" height="15"/><rect class="line" x="483" y="149" width="19" height="15"/><path class="line" d="M479 155h4"/>')}
      </g>
      <rect class="paper" y="348" width="640" height="52"/><rect class="yolk" y="348" width="640" height="7"/>${each(5, (i) => `<rect class="ink" x="${36 + i * 32}" y="370" width="20" height="9"/>`)}<circle class="ink" cx="236" cy="375" r="9"/><circle class="yolk edge" cx="266" cy="375" r="9"/>`;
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
