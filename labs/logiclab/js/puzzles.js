/* LOGICLAB // PUZZLES: makes the questions for LOGIC CHAINS, PATTERN GRIDS and RULE SWITCH.
 * No page access here, so tools/check.js can test them. Levels come from builder.js.
 */
(function (root) {
  "use strict";
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ───────── 1 · Logic chains ───────── */
  const TOKENS = ["K", "M", "P", "R", "T", "V", "X", "Z", "H", "N", "W", "D"];
  const DOMAINS = [
    { fwd: "IS LEFT OF", rev: "IS RIGHT OF" },
    { fwd: "IS ABOVE", rev: "IS BELOW" },
    { fwd: "OCCURS BEFORE", rev: "OCCURS AFTER" },
    { fwd: "IS FASTER THAN", rev: "IS SLOWER THAN" }
  ];

  /* lv: { facts, flip: both wordings, mix: facts out of order, side: one fact hangs off the chain }
   * With a side fact, some statements can't be known; at least one of those is a choice. Exactly one choice must be true. */
  function transitive(lv) {
    const dom = pickRandom(DOMAINS);
    const names = shuffle(TOKENS).slice(0, lv.facts + 1);
    const n = names.length, chain = lv.side ? n - 1 : n;
    const edges = [];
    for (let i = 0; i + 1 < chain; i++) edges.push([i, i + 1]);
    if (lv.side) edges.push([Math.floor(Math.random() * (chain - 2)), n - 1]); // so it can't be compared with the end of the chain

    // far[i][j]: how many facts lead from i to j (0 = they don't)
    const far = Array.from({ length: n }, () => Array(n).fill(0));
    edges.forEach(([a, b]) => { far[a][b] = 1; });
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (far[i][k] && far[k][j] && !far[i][j]) far[i][j] = far[i][k] + far[k][j];
    }

    const say = (i, j, flip) => (flip ? { a: names[j], rel: dom.rev, b: names[i] } : { a: names[i], rel: dom.fwd, b: names[j] });
    const coin = () => lv.flip && Math.random() < 0.5;
    const facts = edges.map(([a, b]) => say(a, b, coin()));

    const yes = [], no = [], maybe = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j) continue;
      if (far[i][j] >= 2) yes.push([i, j]);
      else if (far[j][i]) no.push([i, j]);
      else if (!far[i][j]) maybe.push([i, j]);
    }
    const right = pickRandom(yes);
    const wrong = shuffle(maybe).slice(0, 1 + Math.floor(Math.random() * 2));
    wrong.push(...shuffle(no).slice(0, 3 - wrong.length));
    const options = shuffle([{ ...say(right[0], right[1], coin()), truth: true }].concat(wrong.map(([i, j]) => ({ ...say(i, j, coin()), truth: false }))));
    return { facts: lv.facts, premises: lv.mix ? shuffle(facts) : facts, options, correctIdx: options.findIndex((o) => o.truth) };
  }

  /* ───────── 2 · Pattern grids ───────── */
  const MATRIX_AXES = ["shape", "count", "fillMode", "rotation"];
  const MATRIX_RULES = {
    easy: ["row_const", "col_const"],
    all: ["row_const", "col_const", "row_prog", "col_prog", "latin"],
    hard: ["row_prog", "col_prog", "latin"]
  };
  const MATRIX_FILLS = ["outline", "solid", "signal"];
  const MATRIX_ROTATIONS = [0, 90, 180, 270];

  function generateAxisGrid(domainSize, ruleType) {
    const grid = Array.from({ length: 3 }, () => Array(3).fill(0));
    const base = Math.floor(Math.random() * domainSize);
    const dir = Math.random() < 0.5 ? 1 : domainSize - 1;

    if (ruleType === "row_const") {
      const vals = shuffle([0, 1, 2, 3].slice(0, domainSize));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid[r][c] = vals[r % vals.length];
    } else if (ruleType === "col_const") {
      const vals = shuffle([0, 1, 2, 3].slice(0, domainSize));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) grid[r][c] = vals[c % vals.length];
    } else if (ruleType === "row_prog") {
      for (let r = 0; r < 3; r++) {
        const rowOffset = (base + r) % domainSize;
        for (let c = 0; c < 3; c++) grid[r][c] = (rowOffset + c * dir) % domainSize;
      }
    } else if (ruleType === "col_prog") {
      for (let c = 0; c < 3; c++) {
        const colOffset = (base + c) % domainSize;
        for (let r = 0; r < 3; r++) grid[r][c] = (colOffset + r * dir) % domainSize;
      }
    } else {
      // Latin square / cyclic permutation across both rows & cols
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          grid[r][c] = (base + r + c * 2) % domainSize;
        }
      }
    }
    return grid;
  }

  /* lv: { axes, rules: 'easy' | 'all' | 'hard', choices } (see builder.js) */
  function matrix(lv) {
    const activeCount = lv.axes;
    const choiceCount = lv.choices;
    const activeAxes = shuffle(MATRIX_AXES).slice(0, activeCount);

    const rulePool = MATRIX_RULES[lv.rules];
    // with one pattern there are too few wrong answers along it, so they vary in the other ways too
    const wrongAxes = activeCount === 1 ? MATRIX_AXES : activeAxes;
    const grids = {};
    const fixedDefaults = {
      shape: Math.floor(Math.random() * 3),
      count: 1 + Math.floor(Math.random() * 2),
      fillMode: pickRandom(["solid", "signal"]),
      rotation: 0
    };

    for (const axis of MATRIX_AXES) {
      if (activeAxes.includes(axis)) {
        const rule = pickRandom(rulePool);
        const domSize = axis === "rotation" ? 4 : 3;
        const rawGrid = generateAxisGrid(domSize, rule);
        grids[axis] = rawGrid.map((row) =>
          row.map((v) => {
            if (axis === "count") return v + 1;
            if (axis === "fillMode") return MATRIX_FILLS[v];
            if (axis === "rotation") return MATRIX_ROTATIONS[v];
            return v;
          })
        );
      } else {
        grids[axis] = Array.from({ length: 3 }, () => Array(3).fill(fixedDefaults[axis]));
      }
    }

    const cells = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        cells.push({
          shape: grids.shape[r][c],
          count: grids.count[r][c],
          fillMode: grids.fillMode[r][c],
          rotation: grids.rotation[r][c]
        });
      }
    }

    const target = cells[8];
    const keyOf = (item) => `${item.shape}|${item.count}|${item.fillMode}|${item.rotation}`;
    const seen = new Set([keyOf(target)]);
    const distractors = [];

    const domainValues = {
      shape: [0, 1, 2],
      count: [1, 2, 3],
      fillMode: MATRIX_FILLS,
      rotation: MATRIX_ROTATIONS
    };

    let guard = 0;
    while (distractors.length < choiceCount - 1 && guard < 200) {
      guard++;
      const cand = { ...target };
      const mutations = Math.random() < 0.72 ? 1 : Math.min(2, wrongAxes.length);
      const axesToFlip = shuffle(wrongAxes).slice(0, mutations);
      for (const ax of axesToFlip) {
        const choices = domainValues[ax].filter((v) => v !== cand[ax]);
        cand[ax] = pickRandom(choices);
      }
      const k = keyOf(cand);
      if (!seen.has(k)) {
        seen.add(k);
        distractors.push(cand);
      }
    }

    const options = shuffle([
      { ...target, isTarget: true },
      ...distractors.map((d) => ({ ...d, isTarget: false }))
    ]);
    const correctIdx = options.findIndex((o) => o.isTarget);

    return { cells, activeAxes, options, correctIdx, target };
  }

  /* ───────── 3 · Rule switch ───────── */
  const RS_RULES = ["shape", "color", "count", "turn"];
  const RS_TURNS = [0, 90, 180, 270];
  const RS_BINS = [
    { shape: 0, fillMode: "signal", count: 1 },
    { shape: 1, fillMode: "cyan", count: 2 },
    { shape: 2, fillMode: "amber", count: 3 },
    { shape: 3, fillMode: "solid", count: 4 }
  ];

  /* Every rule points to a different box, so an answer always tells which rule was used. */
  function card(activeRule, turned) {
    const [shape, color, count, turn] = shuffle([0, 1, 2, 3]);
    const targetByRule = { shape, color, count, turn };
    return {
      shape: RS_BINS[shape].shape,
      fillMode: RS_BINS[color].fillMode,
      count: RS_BINS[count].count,
      rotation: turned ? RS_TURNS[turn] : 0,
      targetByRule,
      correctBin: targetByRule[activeRule]
    };
  }

  const api = { transitive, matrix, card, RS_RULES, RS_TURNS };
  root.LLPuzzles = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
