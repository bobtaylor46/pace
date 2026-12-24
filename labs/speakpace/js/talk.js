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
      <p class="prose">She talks to you, and you build your reply from the words you have. Some words don’t belong.</p>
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
      : m === 'mic' ? `<div class="mic-state"><span class="mic-dot"></span><span id="talk-heard">${run.hearing ? 'LISTENING… SPEAK NOW' : 'Press the button, then answer her out loud'}</span></div>` : '<p class="prose">Answer her out loud, then check yourself.</p>'}
      <div class="action-row">${m === 'mic' ? `<button class="btn btn-primary" id="talk-listen">${run.hearing ? 'STOP' : 'SPEAK [SPACE]'}</button>` : m === 'self' ? '<button class="btn btn-primary" id="talk-reveal">I SAID IT [SPACE]</button>' : ''}<button class="btn btn-ghost" id="talk-show">SHOW ME</button></div>`;
    const good = (w) => `<div class="answer">${sayBtn(w.zh) || '<span></span>'}<div><div class="zh">${esc(w.zh)}</div>${py(w.py)}</div></div>`;
    const body = st === 'saying' ? `<div class="answer"><span aria-hidden="true">▶</span><div><div class="zh">${esc(run.mine)}</div></div></div><div class="action-row"><button class="btn btn-ghost" id="talk-skip">SKIP [ENTER]</button></div>`
      : st === 'ask' ? (run.aloud ? aloud() : tiles())
      : st === 'puzzled' ? `<div class="said"><span class="dim">YOU SAID</span> ${esc(run.said)}</div><p class="prose">${run.tries > 1 || run.aloud ? `The frame here is <strong class="zh">${frames.map(esc).join(' or ')}</strong>.` : 'She didn’t get what you meant.'}</p><div class="action-row"><button class="btn btn-primary" id="talk-again">TRY AGAIN [ENTER]</button><button class="btn btn-ghost" id="talk-show">SHOW ME</button></div>`
        : st === 'reveal' ? `<div class="q-label">Which one did you say?</div>${t.ways.map((w, i) => `${good(w)}<div class="action-row"><button class="btn btn-secondary btn-sm" data-self="${i}">I SAID THIS [${i + 1}]</button></div>`).join('')}<div class="action-row"><button class="btn btn-ghost" data-self="-1">NEITHER [0]</button></div>`.replace('NEITHER', t.ways.length > 1 ? 'NEITHER' : 'NOT QUITE').replace('Which one did you say?', t.ways.length > 1 ? 'Which one did you say?' : 'Did you say this?')
          : `${run.note ? `<div class="said"><span class="dim">YOU SAID</span> ${esc(run.said)}</div><p class="prose">${esc(run.note)}</p>` : ''}${good(run.way)}${!run.note && t.ways.length > 1 ? `<p class="dim">You could also have said <span class="zh">${esc(t.ways.find((w) => w !== run.way).zh)}</span></p>` : ''}<div class="action-row"><button class="btn btn-primary" id="talk-next">${run.i + 1 < run.talk.turns.length ? 'GO ON' : 'SAY GOODBYE'} [ENTER]</button></div>`;
    return `<div class="talk-stage">${scene(mood)}${bubble(run.react || t.say, mood)}</div>
      <section class="talk-side"><div class="drill-top tabular"><span>${esc(run.talk.title)} · ${run.i + 1}/${run.talk.turns.length}</span><button class="btn btn-ghost btn-sm" id="talk-mean" aria-pressed="${run.wide}">${run.wide ? 'HIDE ENGLISH' : 'WHAT DID SHE SAY?'}</button></div>
        <div class="q-label">${st === 'answered' ? 'YOUR REPLY' : st === 'saying' ? 'YOU SAY' : 'YOU WANT TO SAY'}</div>${st === 'answered' || st === 'saying' ? '' : `<div class="cue-en">${esc(t.goal)}</div>`}
        <div role="status">${st === 'answered' ? (run.helped ? '<div class="verdict bad">SHOWN · it comes back next time</div>' : `<div class="verdict ok">✓ SHE UNDERSTOOD${run.tries > 1 ? `, on try ${run.tries}` : ''}</div>`) : ''}</div>
        ${body}</section>`;
  }

  function doneHTML() {
    const { esc, sayBtn, py } = K(), n = run.results.filter(Boolean).length, p = place(), i = p.talks.indexOf(run.talk), after = p.talks.slice(i + 1).concat(p.talks.slice(0, i)).find((t) => !saved(p, t).n);
    const quiet = !run.aloud, btn = (main, talk, aloud, label) => `<button class="btn ${main ? 'btn-primary' : 'btn-secondary'}" data-talk="${talk.id}" ${aloud ? 'data-aloud="1"' : ''}>${label}</button>`;
    return `<div class="talk-stage">${scene('happy')}</div>
      <section class="talk-side"><div class="drill-top tabular"><span>${esc(run.talk.title)}</span><span>${run.aloud ? 'WITHOUT TILES' : 'WITH TILES'}</span></div>
        <div class="big-score tabular ${n === run.results.length ? 'status-ok' : ''}">${n}/${run.results.length}</div>
        <p class="prose">She understood you the first time in ${n} of ${run.results.length} replies.${quiet ? ' Now have the same talk without the tiles.' : ''}</p>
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
    enter(id) { S.state.ui.place = id; S.save(); render(); window.scrollTo(0, 0); }
  };
})();
