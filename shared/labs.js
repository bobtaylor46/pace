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

  /* Categories, in display order. Every lab names one by id. accent = the category's color on the hub. */
  window.PACE_CATEGORIES = [
    { id: 'mind', accent: '#a78bfa', name: 'MIND', sub: 'COGNITIVE TRAINING · SPEED, ATTENTION, REASONING, WORKING MEMORY' },
    { id: 'career', accent: '#38bdf8', name: 'CAREER', sub: 'CAREER PLAN · PROGRAMMING, INTERVIEW READINESS, PORTFOLIO' },
    { id: 'knowledge', accent: '#fbbf24', name: 'KNOWLEDGE', sub: 'RETENTION · REVIEWING AND CONNECTING WHAT YOU LEARN' },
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
        const cleared = Object.values(lv).filter((l) => l && l.sprint && l.sprint.cleared).length;
        const act = (d && d.activity) || {};
        const today = act[new Date().toLocaleDateString('sv')] || {};
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        return {
          score: d && d.levels ? Math.round((cleared / 8) * 100) : null,
          stats: [['LEVELS CLEARED', `${cleared}/8`], ['REPS TODAY', today.reps || 0], ['ROUNDS', t.length]],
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
      id: 'bodypace',
      category: 'physical',
      name: 'BODYPACE',
      sub: 'BODYWEIGHT CALISTHENICS LAB',
      goal: 'No-equipment calisthenics: adaptive workouts, a performance matrix, recovery and body metrics.',
      key: 'bodypace.v1',
      summarize(d) {
        const T = { pushup: [10, 25, 40, 55, 70], pike: [3, 8, 15, 22, 30], row: [3, 8, 15, 22, 30], superman: [30, 60, 90, 120, 180],
          pistol: [1, 3, 6, 10, 15], hollow: [15, 30, 60, 90, 120], lsit: [3, 10, 20, 30, 45], handstand: [3, 10, 20, 40, 60] };
        const score = (id, v) => { const s = [0].concat(T[id]); for (let i = 1; i < s.length; i++) if (v < s[i]) return ((i - 1) + (v - s[i - 1]) / (s[i] - s[i - 1])) * 20; return 100; };
        const last = {};
        arr(d && d.tests).filter((r) => r && T[r.test]).sort((a, b) => (a.date === b.date ? (a.t || 0) - (b.t || 0) : a.date < b.date ? -1 : 1)).forEach((r) => { last[r.test] = Number(r.value) || 0; });
        const sc = Object.entries(last).map(([k, v]) => score(k, v));
        const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
        const week = arr(d && d.sessions).filter((s) => s && s.date && new Date(s.date + 'T00:00:00') >= mon).length;
        const goal = (d && d.settings && d.settings.weeklyTarget) || 3;
        const lv = Object.values((d && d.program && d.program.tracks) || {}).map((x) => num(x && x.level)).filter((x) => x != null).map((x) => x + 1);
        const t = arr(d && d.log).map((e) => num(e && e.t)).filter((x) => x);
        return {
          score: sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : null,
          stats: [['PERFORMANCE INDEX', sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : '—'], ['SESSIONS THIS WEEK', `${week}/${goal}`], ['PROGRAM LEVEL', lv.length ? (lv.reduce((a, b) => a + b, 0) / lv.length).toFixed(1) : '—']],
          last: t.length ? Math.max(...t) : null,
          days: t
        };
      }
    },
    {
      id: 'stck',
      category: 'knowledge',
      name: 'STCK',
      sub: 'SUBJECT STACKS',
      goal: 'Spaced review of what you have learned, subject by subject.',
      key: 'subject-stacks-v1',
      summarize(d) {
        const items = arr(d && d.items);
        const today = new Date().toISOString().slice(0, 10);
        const due = items.filter((i) => i && i.nextReviewDate && i.nextReviewDate <= today).length;
        const stamp = d && d.updatedAt ? Date.parse(d.updatedAt) : NaN;
        const t = items.map((i) => Date.parse((i && i.lastReviewedDate) || '')).filter((x) => x);
        return {
          score: items.length ? Math.round(((items.length - due) / items.length) * 100) : null,
          stats: [['ITEMS', items.length], ['DUE TODAY', due], ['SUBJECTS', arr(d && d.syllabus).length]],
          last: Number.isFinite(stamp) ? stamp : (t.length ? Math.max(...t) : null),
          days: t
        };
      }
    }
  ];
})();
