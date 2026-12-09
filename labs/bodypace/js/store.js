/* BODYPACE // STORAGE  (localStorage key "bodypace.v1", schema v1)
 * {
 *   version: 1,
 *   tests:    [{ id, test, value, date: 'YYYY-MM-DD', t }],              // benchmark results
 *   sessions: [{ id, date, type, focus?, minutes, rpe, items: [{ name, sets, reps, track?, acc?, target?, rx?, results? }], note, t }],
 *             focus = 'push'|'pull'|'legs'|'core'|'skill'|'full' for workouts saved from 01 WORKOUT
 *   body:     [{ date, weight, waist, fat }],                             // one entry per date
 *   recovery: [{ date, sleep, soreness, energy }],                       // one check-in per date
 *   program:  { tracks: { [trackId]: { level, target, fails, history: [{ t, event, level, target }] } } },
 *   settings: { weeklyTarget },
 *   log: [{ t, kind: 'test'|'session'|'body'|'recovery', label }],
 *   ui: { view }
 * }
 */
(function () {
  const KEY = 'bodypace.v1';
  const MAX_LOG = 400;

  /* Benchmarks. tiers = the result needed for each column of the performance matrix.
     Rough guides for a trained adult, not medical standards. Strict form only.
     No equipment: floor and wall, plus a sturdy table or door frame for pulling. */
  const TIERS = ['NOVICE', 'BASIC', 'INTERMEDIATE', 'ADVANCED', 'ELITE'];
  const TESTS = [
    { id: 'pushup', name: 'PUSH-UPS', group: 'PUSH', unit: 'REPS', tiers: [10, 25, 40, 55, 70], how: 'Max strict reps in one set. Chest to a fist height off the floor, full lockout, body straight.' },
    { id: 'pike', name: 'PIKE PUSH-UPS', group: 'PUSH', unit: 'REPS', tiers: [3, 8, 15, 22, 30], how: 'Max reps. Hips high, head to the floor between the hands, full lockout.' },
    { id: 'row', name: 'TABLE ROWS', group: 'PULL', unit: 'REPS', tiers: [3, 8, 15, 22, 30], how: 'Max reps lying under a sturdy table, holding its edge, body straight, chest to the table. Only a heavy table that cannot tip.' },
    { id: 'superman', name: 'SUPERMAN HOLD', group: 'PULL', unit: 'SEC', tiers: [30, 60, 90, 120, 180], how: 'Face down, arms and legs lifted off the floor, squeeze the upper back. Longest hold.' },
    { id: 'pistol', name: 'PISTOL SQUATS', group: 'LEGS', unit: 'REPS', tiers: [1, 3, 6, 10, 15], how: 'Max reps on your weaker leg. Full depth, no support, heel down.' },
    { id: 'hollow', name: 'HOLLOW HOLD', group: 'CORE', unit: 'SEC', tiers: [15, 30, 60, 90, 120], how: 'Lower back pressed into the floor, arms overhead, legs straight and off the floor.' },
    { id: 'lsit', name: 'L-SIT', group: 'CORE', unit: 'SEC', tiers: [3, 10, 20, 30, 45], how: 'On the floor, hands by the hips. Legs straight and lifted.' },
    { id: 'handstand', name: 'HANDSTAND', group: 'SKILL', unit: 'SEC', tiers: [3, 10, 20, 40, 60], how: 'Freestanding hold, no wall. Count from balance to the first step or touch.' }
  ];

  const SESSION_TYPES = ['PUSH', 'PULL', 'LEGS', 'CORE', 'SKILL', 'FULL BODY', 'CONDITIONING'];
  const EXERCISES = ['Push-ups', 'Knee push-ups', 'Incline push-ups', 'Diamond push-ups', 'Decline push-ups', 'Pike push-ups', 'Archer push-ups',
    'Table rows', 'Doorframe rows', 'Prone Y-T-W raises', 'Superman hold', 'Reverse snow angels',
    'Squats', 'Pistol squats', 'Lunges', 'Bulgarian split squats', 'Calf raises', 'Glute bridges', 'Wall sit',
    'Plank', 'Side plank', 'Hollow hold', 'Lying leg raises', 'V-ups', 'L-sit', 'Mountain climbers',
    'Handstand practice', 'Crow pose', 'Burpees', 'Jumping squats', 'Chair dips', 'Plank shoulder taps', 'Dead bug', 'Wrist warm-up'];

  /* Focus days. A focus workout = that track's ladder exercise (adaptive, as before) + these accessories for the
     same body part. Each accessory: [name, unit, sets, lo, hi, cue]; hitting the top of the range on every set
     means it is time to make it harder (slower, a pause, or a harder variation). FULL BODY = one exercise per track. */
  const FOCUSES = [
    { id: 'push', name: 'PUSH', track: 'push' },
    { id: 'pull', name: 'PULL', track: 'pull' },
    { id: 'legs', name: 'LEGS', track: 'legs' },
    { id: 'core', name: 'CORE', track: 'core' },
    { id: 'skill', name: 'SKILL', track: 'skill' },
    { id: 'full', name: 'FULL BODY', track: null }
  ];
  const ACCESSORIES = {
    push: [
      ['Pike push-ups', 'REPS', 3, 6, 10, 'Hips high, head to the floor between the hands. Works the shoulders.'],
      ['Chair dips', 'REPS', 3, 8, 12, 'Hands on a sturdy chair behind you, elbows straight back, shoulders down.'],
      ['Plank shoulder taps', 'REPS', 3, 16, 24, 'Total taps. Feet wide, hips stay still.']
    ],
    pull: [
      ['Prone Y-T-W raises', 'REPS', 3, 8, 12, 'Face down. Y, then T, then W = one rep. Squeeze the shoulder blades.'],
      ['Reverse snow angels', 'REPS', 3, 10, 15, 'Face down, arms off the floor, sweep from the hips to overhead and back.'],
      ['Superman hold', 'SEC', 3, 20, 40, 'Arms and legs off the floor, upper back tight.']
    ],
    legs: [
      ['Glute bridges', 'REPS', 3, 15, 20, 'Squeeze at the top for one second.'],
      ['Wall sit', 'SEC', 3, 30, 60, 'Thighs parallel to the floor, back flat on the wall.'],
      ['Calf raises', 'REPS', 3, 15, 25, 'On a step if you have one. Full range, slow on the way down.']
    ],
    core: [
      ['Side plank', 'SEC', 3, 20, 45, 'Per side. Hips up, body in one line.'],
      ['Dead bug', 'REPS', 3, 8, 12, 'Per side. Lower back stays pressed into the floor.'],
      ['Mountain climbers', 'SEC', 3, 20, 40, 'Steady pace, hips low.']
    ],
    skill: [
      ['Wrist warm-up', 'SEC', 1, 60, 90, 'Circles, then rock forward and back on all fours. Do it first.'],
      ['Hollow hold', 'SEC', 3, 20, 40, 'The body line every handstand needs.'],
      ['Crow pose', 'SEC', 3, 10, 30, 'Knees on the back of the arms, lean until the feet lift.']
    ]
  };

  /* Progression ladders: one per track, easiest first. Each level: [name, unit, lo, hi, cue].
     Double progression: 3 sets; start at lo; every session where all sets hit the target, the target goes up a step;
     past hi you level up. Two misses in a row step back. Benchmarks place you on the ladder. */
  const TRACKS = [
    { id: 'push', name: 'PUSH', test: 'pushup', place: [2, 3, 4, 5, 6, 7], levels: [
      ['Wall push-ups', 'REPS', 10, 20, 'Hands on a wall, body straight, chest to the wall.'],
      ['Incline push-ups', 'REPS', 8, 15, 'Hands on a table, desk or sofa arm. Lower the surface as it gets easy.'],
      ['Knee push-ups', 'REPS', 8, 15, 'Hips in line with the shoulders, chest to the floor.'],
      ['Push-ups', 'REPS', 6, 12, 'Full range, elbows about 45° from the body.'],
      ['Diamond push-ups', 'REPS', 6, 12, 'Hands together under the chest.'],
      ['Decline push-ups', 'REPS', 6, 12, 'Feet on a chair or bed, hands on the floor.'],
      ['Pseudo planche push-ups', 'REPS', 5, 10, 'Hands by the hips, fingers out, lean forward.'],
      ['Archer push-ups', 'REPS', 4, 8, 'Per side. One arm bends, the other stays straight.']
    ] },
    { id: 'pull', name: 'PULL', test: 'row', place: [2, 3, 4, 5, 6, 6], levels: [
      ['Prone Y-T-W raises', 'REPS', 8, 15, 'Face down, lift the arms in a Y, then T, then W. One rep = all three. Squeeze the shoulder blades.'],
      ['Superman hold', 'SEC', 20, 45, 'Face down, arms and legs off the floor, upper back tight.'],
      ['Doorframe rows', 'REPS', 8, 15, 'Hold both sides of a door frame, feet close to it, lean back, pull your chest to the frame.'],
      ['Bent-knee table rows', 'REPS', 6, 12, 'Under a sturdy table, knees bent, feet flat, pull your chest to the edge. Only a heavy table that cannot tip.'],
      ['Table rows', 'REPS', 6, 12, 'Same, legs straight, body in one line.'],
      ['Feet-up table rows', 'REPS', 5, 10, 'Legs straight with the feet on a chair.'],
      ['One-arm table rows', 'REPS', 3, 6, 'Per side. Wider stance, no twisting.']
    ] },
    { id: 'legs', name: 'LEGS', test: 'pistol', place: [1, 3, 4, 5, 6, 6], levels: [
      ['Squats', 'REPS', 15, 25, 'Full depth, heels down.'],
      ['Reverse lunges', 'REPS', 10, 15, 'Per leg. Back knee near the floor.'],
      ['Bulgarian split squats', 'REPS', 8, 12, 'Per leg. Back foot on a chair or bed.'],
      ['Assisted pistol squats', 'REPS', 5, 8, 'Per leg. Hold a door frame lightly.'],
      ['Box pistol squats', 'REPS', 5, 8, 'Per leg. Sit down to a box or chair on one leg and stand back up.'],
      ['Pistol squats', 'REPS', 3, 6, 'Per leg. Full depth, no support.'],
      ['Shrimp squats', 'REPS', 3, 6, 'Per leg. Hold the back foot, knee to the floor.']
    ] },
    { id: 'core', name: 'CORE', test: 'hollow', place: [1, 2, 3, 4, 5, 6], levels: [
      ['Plank', 'SEC', 30, 60, 'Forearms down, body straight, squeeze the glutes.'],
      ['Tuck hollow hold', 'SEC', 20, 40, 'Lower back down, knees tucked, shoulders off the floor.'],
      ['Lying leg raises', 'REPS', 10, 20, 'Lower back pressed down, straight legs up to 90° and slowly back.'],
      ['Hollow hold', 'SEC', 20, 45, 'Arms overhead, legs straight and low.'],
      ['V-ups', 'REPS', 8, 15, 'From a hollow position, hands and feet meet above the hips.'],
      ['Tuck L-sit', 'SEC', 10, 20, 'Hands on the floor by the hips, knees tucked, push the hips up.'],
      ['L-sit', 'SEC', 8, 20, 'On the floor, legs straight and lifted.']
    ] },
    { id: 'skill', name: 'SKILL', test: 'handstand', place: [1, 2, 3, 4, 4, 5], levels: [
      ['Crow pose', 'SEC', 10, 30, 'Knees on the back of the arms, lean until the feet lift.'],
      ['Wall plank walk-up hold', 'SEC', 20, 40, 'Feet on the wall, hands walked in, hips over the shoulders.'],
      ['Chest-to-wall handstand', 'SEC', 20, 45, 'Belly facing the wall, body straight, push tall.'],
      ['Wall shoulder taps', 'REPS', 6, 12, 'Chest-to-wall handstand, tap each shoulder (total).'],
      ['Freestanding handstand', 'SEC', 5, 20, 'Best hold per attempt. Count from balance.'],
      ['Handstand push-up negatives', 'REPS', 3, 6, 'Against the wall, lower your head to the floor slowly.']
    ] }
  ];

  const fresh = () => ({ version: 1, tests: [], sessions: [], body: [], recovery: [], program: { tracks: {} }, settings: { weeklyTarget: 3 }, log: [], ui: { view: 'overview' } });
  const valid = (s) => s && typeof s === 'object' && s.version === 1;

  function normalize(s) {
    ['tests', 'sessions', 'body', 'recovery', 'log'].forEach((k) => { s[k] = Array.isArray(s[k]) ? s[k] : []; });
    s.settings = Object.assign({ weeklyTarget: 3 }, s.settings || {});
    s.program = s.program && typeof s.program === 'object' ? s.program : {};
    s.program.tracks = s.program.tracks && typeof s.program.tracks === 'object' ? s.program.tracks : {};
    s.ui = s.ui || { view: 'overview' };
    s.sessions.forEach((x) => { x.items = Array.isArray(x.items) ? x.items : []; });
    return s;
  }

  let state;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    state = valid(raw) ? normalize(raw) : fresh();
  } catch (e) {
    state = fresh();
  }

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* Score 0–100 for one result: each tier is worth 20 points, linear in between. */
  function score(test, v) {
    const t = TESTS.find((x) => x.id === test);
    if (!t || !(v >= 0)) return 0;
    const steps = [0].concat(t.tiers);
    for (let i = 1; i < steps.length; i++) {
      if (v < steps[i]) return Math.round(((i - 1) + (v - steps[i - 1]) / (steps[i] - steps[i - 1])) * 20);
    }
    return 100;
  }
  const tierOf = (test, v) => { const t = TESTS.find((x) => x.id === test); return t ? t.tiers.filter((x) => v >= x).length : 0; };

  /* Readiness 0–100 from a recovery check-in: sleep 40, soreness 30, energy 30. */
  function readiness(r) {
    if (!r) return null;
    const sleep = Math.min(Number(r.sleep) || 0, 8) / 8 * 40;
    const sore = (5 - (Number(r.soreness) || 1)) / 4 * 30;
    const energy = ((Number(r.energy) || 1) - 1) / 4 * 30;
    return Math.round(sleep + sore + energy);
  }

  const Store = {
    TIERS, TESTS, TRACKS, SESSION_TYPES, EXERCISES, FOCUSES, ACCESSORIES, score, tierOf, readiness,
    get state() { return state; },
    uid,
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { console.warn('save failed', e); return false; }
    },
    log(kind, label) {
      state.log.unshift({ t: Date.now(), kind, label });
      if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
    },
    exportJSON() {
      return JSON.stringify(Object.assign({ app: 'BODYPACE', exportedAt: new Date().toISOString() }, state), null, 2);
    },
    importJSON(text) {
      const data = JSON.parse(text);
      if (!valid(data)) throw new Error('not a BODYPACE v1 export');
      delete data.app;
      delete data.exportedAt;
      state = normalize(data);
      Store.save();
    },
    reset() { state = fresh(); Store.save(); }
  };

  window.BodyStore = Store;
  if (typeof module !== 'undefined') module.exports = { score, tierOf, readiness, TESTS, TRACKS };
})();
