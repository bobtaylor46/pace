/* PACE // LAB REGISTRY
 * One entry per lab. To add a lab: put it in labs/<id>/index.html, then add an entry here.
 *   category:  one of PACE_CATEGORIES' ids (the hub groups labs by it)
 *   accent:    optional; the lab's own color (else its category's). Its whole palette is built from it.
 *   key:       the localStorage key the lab saves under (PACE reads it; it never writes it)
 *   summarize: (data) → { score: 0–100 or null (progress toward the lab's goal, for the hub's performance matrix),
 *                         stats: [[label, value], ...], last: epoch ms of the latest activity or null,
 *                         days: [epoch ms...] (activity timestamps for the streak) }
 * Every summarizer is defensive: if a lab changes its save format, its card shows "—" instead of breaking.
 */
(function () {
  const arr = (v) => (Array.isArray(v) ? v : []);
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
  const times = (list) => arr(list).map((s) => num(s && s.timestamp)).filter((t) => t);

  /* Exam subjects. Each EXAMLAB minilab (a subject pack) is one exam subject; EXAMLAB saves every minilab it has
   * into examlab.v1 (name, aliases in match, readiness). coverage() rates every subject by its readiness, 0 when it
   * was never drilled, so the KNOWLEDGE axis grows with how many subjects you drill AND how well you know each one. */
  const norm = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const claims = (aliases, name) => { const n = norm(name); return arr(aliases).some((a) => { const x = norm(a); return x && (n === x || (x.length >= 4 && n.includes(x))); }); };
  // Subjects taken out of EXAMLAB on 31 Dec 2026. Their saved progress stays in the browser and their practice days still count, but
  // they no longer count toward readiness. Give a new subject another id, or take its id off this list.
  const RETIRED = ['ds', 'eec', 'dm', 'dld'];
  const coverage = (d) => {
    const packs = (d && d.packs) || {};
    const rows = Object.keys(packs).filter((id) => !RETIRED.includes(id)).map((id) => { const p = packs[id] || {}; return { name: p.name || id, ready: num(p.ready) || 0, drilled: arr(p.log).length > 0 }; });
    return { rows, total: rows.length, drilled: rows.filter((r) => r.drilled).length, score: rows.length ? Math.round(rows.reduce((t, r) => t + r.ready, 0) / rows.length) : null };
  };
  window.PACE_EXAM = { norm, claims, coverage };

  /* Categories, in display order. Every lab names one by id. accent = the category's color on the hub. */
  window.PACE_CATEGORIES = [
    { id: 'mind', accent: '#a78bfa', name: 'MIND', sub: 'COGNITIVE TRAINING · SPEED, ATTENTION, REASONING, WORKING MEMORY' },
    { id: 'career', accent: '#38bdf8', name: 'CAREER', sub: 'CAREER PLAN · PROGRAMMING, INTERVIEW READINESS, PORTFOLIO' },
    { id: 'knowledge', accent: '#fbbf24', name: 'KNOWLEDGE', sub: 'EXAM PREP · ADAPTIVE DRILLS FOR EVERY EXAM SUBJECT' },
    { id: 'language', accent: '#34d399', name: 'LANGUAGE', sub: 'SPOKEN AND WRITTEN LANGUAGES · VOCABULARY, LISTENING, PRACTICE' },
    { id: 'personal', accent: '#f472b6', name: 'PERSONAL', sub: 'PERSONAL GOALS · THINGS YOU WANT TO BUILD, START OR BECOME' },
    { id: 'physical', accent: '#a3e635', name: 'PHYSICAL', sub: 'BODY · STRENGTH, SKILLS, RECOVERY' }
  ];

  window.PACE_LABS = [
    {
      id: 'neuropace',
      accent: '#a78bfa', // violet: its own shade within the category's color family
      category: 'mind',
      name: 'NEUROPACE',
      sub: 'SPEED & ATTENTION LAB',
      goal: 'Processing speed, focus and attention control.',
      key: 'neuropace_telemetry_v1',
      summarize(d) {
        const s = arr(d && d.sessions);
        const latest = {};
        s.forEach((x) => { if (x && x.drill) latest[x.drill] = x.score; });
        const scores = Object.values(latest).map(num).filter((v) => v != null);
        const t = times(s);
        return {
          score: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / 7) : null,
          stats: [['RUNS', s.length], ['INDEX', scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : '—'], ['DRILLS CALIBRATED', `${scores.length}/7`]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'codepace',
      accent: '#38bdf8', // sky: its own shade within the category's color family
      category: 'career',
      name: 'CODEPACE',
      sub: 'PROGRAMMING LAB',
      goal: 'Python and JavaScript, beginner to expert, through drills and projects.',
      key: 'codepace.v1',
      summarize(d) {
        const tracks = (d && d.tracks) || {};
        const cleared = (id) => Object.values((tracks[id] || {}).levels || {}).filter((l) => l && l.project && l.project.passed).length;
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        return {
          score: t.length ? Math.round(((cleared('python') + cleared('javascript')) / 18) * 100) : null,
          stats: [['PYTHON', `${cleared('python')}/9`], ['JAVASCRIPT', `${cleared('javascript')}/9`], ['LOG ENTRIES', t.length]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'careerpace',
      accent: '#67e8f9', // cyan: its own shade within the category's color family
      category: 'career',
      name: 'CAREERPACE',
      sub: 'PORTFOLIO & APPLICATIONS LAB',
      goal: 'Ship projects a recruiter can check, and track every application to a decision.',
      key: 'careerpace.v1',
      summarize(d) {
        const ps = arr(d && d.projects).filter((p) => p && !p.archived);
        const done = ps.filter((p) => p.ms && ['runs', 'readme', 'results', 'published'].every((k) => p.ms[k])).length;
        const active = arr(d && d.apps).filter((a) => a && ['wishlist', 'applied', 'oa', 'interview'].includes(a.status));
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        const target = d && d.target && d.target.date ? Math.round((new Date(d.target.date + 'T00:00:00') - new Date(new Date().toDateString())) / 86400000) : null;
        return {
          score: ps.length ? Math.round((ps.reduce((a, p) => a + ['runs', 'readme', 'results', 'published'].filter((k) => p.ms && p.ms[k]).length, 0) / (ps.length * 4)) * 100) : null,
          stats: [['SHIPPED', `${done}/${ps.length}`], ['ACTIVE APPLICATIONS', active.length], ['TARGET', target == null ? 'NOT SET' : target < 0 ? `${-target}D PAST` : `${target}D`]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'cpepace',
      accent: '#60a5fa', // blue: its own shade within the category's color family
      category: 'career',
      name: 'CPEPACE',
      sub: 'CPE PAST PROBLEMS LAB',
      goal: 'Every UVa problem from past CPE exams, most repeated first.',
      key: 'cpepace.v1',
      summarize(d) {
        const solved = Object.keys((d && d.solved) || {}).length;
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        const total = 395; // problems in labs/cpepace/js/data.js
        return {
          score: d && d.solved ? Math.round((solved / total) * 100) : null,
          stats: [['SOLVED', `${solved}/${total}`], ['LOG ENTRIES', t.length]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'logiclab',
      accent: '#c084fc', // purple: its own shade within the category's color family
      category: 'mind',
      name: 'LOGICLAB',
      sub: 'RELATIONAL & WORKING MEMORY LAB',
      goal: 'Logic chains, matrices, rule shifts and working-memory span.',
      key: 'logiclab_v1',
      summarize(d) {
        const s = arr(d && d.sessions);
        const sc = s.map((x) => num(x && x.score)).filter((v) => v != null);
        const t = times(s);
        return {
          score: sc.length ? Math.round(sc.slice(-5).reduce((a, b) => a + b, 0) / sc.slice(-5).length) : null,
          stats: [['RUNS', s.length], ['BEST SCORE', sc.length ? Math.max(...sc) : '—'], ['LAST SCORE', sc.length ? sc[sc.length - 1] : '—']],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'mathlab',
      accent: '#8B5CF6', // deep violet: its own shade within the category's color family
      category: 'mind',
      name: 'MATHLAB',
      sub: 'MENTAL ARITHMETIC LAB',
      goal: 'Timed mental arithmetic in 8 levels, from single-digit sums to three-digit products.',
      key: 'pace_mathlab_v1',
      summarize(d) {
        // The lab saves its own computed stats (labs/mathlab/index.html → compute()); this only reads them.
        const runs = arr(d && d.runs);
        const st = (d && d.stats) || {};
        const avg = num(st.avgTime);
        const t = runs.map((r) => num(r && r.t)).filter((x) => x);
        return {
          score: runs.length ? num(st.score) : null,
          stats: [['RUNS', runs.length], ['LEVELS', `${num(st.cleared) || 0}/8`], ['AVG TIME', avg != null ? `${avg.toFixed(1)}s` : '—']],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'speakpace',
      category: 'language',
      name: 'SPEAKPACE',
      sub: 'MANDARIN SPEAKING LAB',
      goal: 'Recognize and produce Mandarin sentence patterns on the spot, TOCFL A2 → B1+.',
      key: 'speakpace.v1',
      summarize(d) {
        const lv = (d && d.levels) || {};
        const done = (re) => Object.entries(lv).filter(([id, l]) => re.test(id) && l && l.sprint && l.sprint.cleared).length;
        const cleared = done(/^L\d$/), books = [[3, 7], [4, 7], [5, 10]].map(([n, all]) => [n, done(new RegExp(`^B${n}-`)), all]).filter(([, c]) => c); // a textbook's levels are a track of their own, outside the score
        // A cleared lesson counts fully. An open one counts for its steps: learn 10%, recognize 20%, arrange 20%, produce 40%.
        const items = (d && d.items) || {};
        const part = Object.entries(lv).filter(([id]) => /^L\d$/.test(id)).reduce((sum, [id, l]) => {
          if (!l) return sum;
          if (l.sprint && l.sprint.cleared) return sum + 1;
          const pats = Object.keys(l.seen || {});
          const good = pats.filter((p) => {
            const last = Object.keys(items).filter((k) => k.startsWith(`${id}:${p}:`)).flatMap((k) => arr(items[k] && items[k].last));
            return last.length && last.filter(Boolean).length / last.length >= 0.8;
          }).length;
          return sum + (pats.length ? 0.1 + (good / pats.length) * 0.4 : 0) + (num(l.recog && l.recog.best) || 0) * 0.2 + (num(l.arrange && l.arrange.best) || 0) * 0.2;
        }, 0);
        const act = (d && d.activity) || {};
        const today = act[new Date().toLocaleDateString('sv')] || {};
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        return {
          score: d && d.levels ? Math.round((part / 8) * 100) : null,
          stats: [['LEVELS CLEARED', `${cleared}/8${books.map(([n, c, all]) => ` + ${c}/${all} BOOK ${n}`).join('')}`], ['REPS TODAY', today.reps || 0], ['ROUNDS', t.length]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'goalpace',
      category: 'personal',
      name: 'GOALPACE',
      sub: 'PERSONAL GOALS LAB',
      goal: 'Personal goals, starting with your brand: milestones, weekly actions and a journal.',
      key: 'goalpace.v1',
      summarize(d) {
        const gs = arr(d && d.goals).filter((g) => g && g.status === 'active');
        const its = gs.flatMap((g) => arr(g.stages).flatMap((s) => arr(s && s.items)));
        const monday = (() => { const x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); })();
        const doneWeek = gs.flatMap((g) => arr(g.actions)).filter((a) => a && num(a.done) >= monday).length;
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        return {
          score: its.length ? Math.round((its.filter((i) => i && i.done).length / its.length) * 100) : null,
          stats: [['ACTIVE GOALS', gs.length], ['MILESTONES', `${its.filter((i) => i && i.done).length}/${its.length}`], ['ACTIONS THIS WEEK', doneWeek]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'typelab',
      accent: '#e879f9', // fuchsia: its own shade within the category's pink family
      category: 'personal',
      name: 'TYPELAB',
      sub: 'ADAPTIVE TYPING LAB',
      goal: 'Typing from the home row to real code, adapting to the keys and words you get wrong.',
      key: 'pace_typelab_v1',
      summarize(d) {
        // The lab saves its own computed stats (labs/typelab/index.html → compute()); this only reads them.
        const runs = arr(d && d.runs);
        const st = (d && d.stats) || {};
        const best = num(st.bestWpm), acc = num(st.acc);
        const t = runs.map((r) => num(r && r.t)).filter((x) => x);
        return {
          score: runs.length ? num(st.score) : null,
          stats: [['RUNS', runs.length], ['BEST WPM', best != null ? Math.round(best) : '—'], ['ACCURACY', acc != null ? `${acc.toFixed(1)}%` : '—']],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'pianolab',
      accent: '#fb7185', // rose: its own shade within the category's pink family
      category: 'personal',
      name: 'PIANOLAB',
      sub: 'SIGHT-READING SPEED LAB',
      goal: 'Sight-reading speed: read notes and note combinations on the staff and play them on your keyboard, easy to hard, faster each week.',
      key: 'pace_pianolab_v1',
      summarize(d) {
        // Same formula as labs/pianolab/index.html → labScore(): 70% levels cleared (of 12), 30% speed quality of the last 5 runs.
        const runs = d && d.v === 2 ? arr(d.runs) : [], cleared = d && d.v === 2 ? num(d.cleared) || 0 : 0;
        const last = runs.slice(-5), q = last.length ? last.reduce((t, r) => t + (num(r && r.q) || 0), 0) / last.length : 0;
        const lr = runs[runs.length - 1], t = runs.concat(arr(d && d.game && d.game.rounds)).map((r) => num(r && r.t)).filter((x) => x); // rounds of MOVING SCORE count as practice days
        return {
          score: runs.length ? Math.round(70 * (cleared / 12) + 30 * q) : null,
          stats: [['LEVELS', `${cleared}/12`], ['LAST MEDIAN', lr && num(lr.med) != null ? `${num(lr.med).toFixed(1)}s` : '—'], ['RUNS', runs.length]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'designlab',
      accent: '#f9a8d4', // light pink: its own shade within the category's pink family
      category: 'personal',
      name: 'DESIGNLAB',
      sub: 'WEB PAGE DESIGN LAB',
      goal: 'Design every page of a website, export the pages as images with a prompt, and hand them to an AI to build.',
      key: 'pace_designlab_v1',
      summarize(d) {
        // score = share of pages with a design on them (3+ elements), over every project
        const ps = arr(d && d.projects);
        const pages = [].concat(...ps.map((p) => arr(p && p.pages)));
        const designed = pages.filter((pg) => arr(pg && pg.els).length >= 3).length;
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        return {
          score: t.length && pages.length ? Math.round((designed / pages.length) * 100) : null,
          stats: [['PROJECTS', ps.length], ['PAGES DESIGNED', `${designed}/${pages.length}`], ['HANDED OFF', ps.filter((p) => p && num(p.exported)).length]],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'bodypace',
      category: 'physical',
      name: 'BODYPACE',
      sub: 'EFFORT LOG',
      goal: 'Any physical activity (volleyball, workouts): log how hard you went each day, 0–100 %, on a heat map.',
      key: 'bodypace.effort.v1',
      summarize(d) {
        // score = last 7 days' effort points / 300 (three 100 % days = a full week), capped at 100
        const days = (d && d.days && typeof d.days === 'object') ? d.days : {};
        const at = (k) => { const [y, m, dd] = k.split('-').map(Number); return new Date(y, m - 1, dd).getTime(); };
        const from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - 6);
        let sum7 = 0, act7 = 0;
        const t = [], vals = [];
        Object.entries(days).forEach(([k, v]) => {
          const e = num(v && v.e); if (!e) return;
          const ms = at(k); t.push(ms); vals.push(e);
          if (ms >= from.getTime()) { sum7 += e; act7++; }
        });
        return {
          score: t.length ? Math.min(100, Math.round(sum7 / 3)) : null,
          stats: [['THIS WEEK', t.length ? `${Math.min(100, Math.round(sum7 / 3))}%` : '—'], ['ACTIVE DAYS (7D)', `${act7}/7`], ['AVG EFFORT', vals.length ? `${Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)}%` : '—']],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'examlab',
      category: 'knowledge',
      accent: '#fb923c', // orange: its own shade within the category's warm family
      name: 'EXAMLAB',
      sub: 'ADAPTIVE EXAM DRILL',
      matrix: true, // the hub's matrix measures KNOWLEDGE by this lab: readiness over every exam subject
      goal: 'Exam prep: one minilab per subject, each question a little above your level, across every exam subject.',
      key: 'examlab.v1',
      summarize(d) {
        const cov = coverage(d);
        const log = [].concat(...Object.values((d && d.packs) || {}).map((p) => arr(p && p.log))).sort((a, b) => a.t - b.t);
        return {
          score: cov.score,
          stats: [['SUBJECTS DRILLED', cov.total ? `${cov.drilled}/${cov.total}` : '—'], ['EXAM READINESS', cov.score == null ? '—' : cov.score + '%'], ['QUESTIONS', log.length]],
          last: log.length ? log[log.length - 1].t : null,
          days: log.map((x) => x.t)
        };
      }
    }
  ];
})();
