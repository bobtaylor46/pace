/* GOALPACE // STORAGE  (localStorage key "goalpace.v1", schema v1)
 * {
 *   version: 1,
 *   goals: [{ id, name, why, template: 'brand'|'blank', date: 'YYYY-MM-DD'|'', status: 'active'|'paused'|'done',
 *             brief: { [fieldId]: text },
 *             stages: [{ id, label, items: [{ id, label, desc, custom, done: null|epoch ms }] }],
 *             actions: [{ id, text, created, done: null|epoch ms }],
 *             journal: [{ t, text }],
 *             created, updated }],
 *   log: [{ t, kind: 'goal'|'milestone'|'action'|'journal'|'status', label }],
 *   ui: { view }    // 'overview' or 'goal:<id>'
 * }
 */
(function () {
  const KEY = 'goalpace.v1';
  const MAX_LOG = 400;

  const STATUSES = [
    { id: 'active', label: 'ACTIVE' },
    { id: 'paused', label: 'PAUSED' },
    { id: 'done', label: 'DONE' }
  ];

  /* Templates: the milestone stages a new goal starts with, plus the brief fields it asks you to fill. */
  const TEMPLATES = {
    brand: {
      label: 'PRODUCT / BUSINESS BRAND',
      hint: 'From idea to first paying customers, in 5 stages.',
      brief: [
        { id: 'name', label: 'BRAND NAME', ph: 'Working name is fine' },
        { id: 'oneliner', label: 'ONE-LINER', ph: '[Brand] makes [product] for [customer] who want [result].', wide: true },
        { id: 'product', label: 'FIRST PRODUCT', ph: 'One product or one small line, not a catalogue' },
        { id: 'customer', label: 'CUSTOMER', ph: 'Who exactly, and where they spend time' },
        { id: 'why', label: 'WHY YOURS', ph: 'The one reason they pick you over what they buy now', wide: true },
        { id: 'price', label: 'PRICE / COST PER UNIT', ph: 'e.g. NT$890 / NT$310' },
        { id: 'voice', label: 'VOICE (3 WORDS)', ph: 'e.g. calm, precise, warm' },
        { id: 'look', label: 'COLORS & FONTS', ph: 'e.g. black, off-white, red accent · one sans font', wide: true }
      ],
      stages: [
        { label: 'DEFINE', items: [
          ['WHAT YOU SELL', 'One product or one small line to start with. Written in a sentence a stranger understands.'],
          ["WHO IT'S FOR", 'A specific customer: age, place, what they care about, where they spend time online.'],
          ['WHY YOURS', 'One reason someone picks you over what they already buy. Not "high quality".'],
          ['3 COMPETITORS STUDIED', 'For each: price, look, where they sell, what their reviews complain about.']
        ] },
        { label: 'IDENTITY', items: [
          ['NAME CHOSEN', 'Short, easy to say and spell, not tied to a single product.'],
          ['NAME IS FREE', 'Domain and social handles available; a trademark search done in the country you will sell in.'],
          ['LOGO', 'A clean wordmark is enough. It must work in one color and at small sizes.'],
          ['COLORS, FONTS & VOICE', '2–3 colors, 1–2 fonts, 3 words for how the brand sounds. Written down in the brief.']
        ] },
        { label: 'PRODUCT', items: [
          ['FIRST SAMPLE', 'A real version you can hold, use and photograph.'],
          ['COST & PRICE', 'Cost per unit including packaging and shipping, and a price that leaves a margin.'],
          ['PRODUCTION PLAN', 'Who makes it, minimum order, lead time, or how you make it yourself at small volume.'],
          ['PACKAGING', 'What the customer sees when it arrives. Simple is fine; it should look like the brand.']
        ] },
        { label: 'PRESENCE', items: [
          ['ACCOUNTS SET UP', 'Same handle everywhere. Bio says what you sell and for whom.'],
          ['PRODUCT PHOTOS', 'Clean shots in good light, plus the product in use.'],
          ['FIRST 9 POSTS', 'Enough that a visitor understands the brand before you ask them to buy.'],
          ['A WAY TO BUY', 'Shop page, marketplace listing or an order form with payment that actually works.']
        ] },
        { label: 'LAUNCH', items: [
          ['LAUNCH DATE SET', 'A public date, announced in advance.'],
          ['FIRST SALE', 'Someone who is not a friend or family member paid.'],
          ['FIRST 10 CUSTOMERS', 'Ten real orders. Count them here, not likes.'],
          ['FEEDBACK COLLECTED', 'Asked early customers what almost stopped them buying, and what to change.']
        ] }
      ]
    },
    blank: {
      label: 'BLANK',
      hint: 'Your own milestones. Add them on the goal page.',
      brief: [],
      stages: [{ label: 'MILESTONES', items: [] }]
    }
  };

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function makeGoal({ name, why, template, date }) {
    const t = TEMPLATES[template] || TEMPLATES.blank;
    const now = Date.now();
    return {
      id: uid(), name, why: why || '', template: TEMPLATES[template] ? template : 'blank', date: date || '', status: 'active',
      brief: {},
      stages: t.stages.map((s) => ({ id: uid(), label: s.label, items: s.items.map(([label, desc]) => ({ id: uid(), label, desc, custom: false, done: null })) })),
      actions: [], journal: [], created: now, updated: now
    };
  }

  const fresh = () => ({ version: 1, goals: [], log: [], ui: { view: 'overview' } });
  const valid = (s) => s && typeof s === 'object' && s.version === 1 && Array.isArray(s.goals);

  function normalize(s) {
    s.log = Array.isArray(s.log) ? s.log : [];
    s.ui = s.ui || { view: 'overview' };
    s.goals.forEach((g) => {
      g.brief = g.brief && typeof g.brief === 'object' ? g.brief : {};
      g.stages = Array.isArray(g.stages) ? g.stages : [];
      g.stages.forEach((st) => { st.items = Array.isArray(st.items) ? st.items : []; });
      g.actions = Array.isArray(g.actions) ? g.actions : [];
      g.journal = Array.isArray(g.journal) ? g.journal : [];
      if (!STATUSES.some((x) => x.id === g.status)) g.status = 'active';
      if (!TEMPLATES[g.template]) g.template = 'blank';
    });
    return s;
  }

  let state;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    state = valid(raw) ? normalize(raw) : fresh();
  } catch (e) {
    state = fresh();
  }

  const Store = {
    STATUSES,
    TEMPLATES,
    get state() { return state; },
    uid,
    makeGoal,
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { console.warn('save failed', e); return false; }
    },
    log(kind, label) {
      state.log.unshift({ t: Date.now(), kind, label });
      if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
    },
    exportJSON() {
      return JSON.stringify(Object.assign({ app: 'GOALPACE', exportedAt: new Date().toISOString() }, state), null, 2);
    },
    importJSON(text) {
      const data = JSON.parse(text);
      if (!valid(data)) throw new Error('not a GOALPACE v1 export');
      delete data.app;
      delete data.exportedAt;
      state = normalize(data);
      Store.save();
    },
    reset() { state = fresh(); Store.save(); }
  };

  window.GoalStore = Store;
})();
