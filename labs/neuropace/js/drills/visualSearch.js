(function (global) {
  const SHAPES = ["◆", "▲", "●", "■"];
  const COLORS = [
    { id: "cyan", hex: "#38bdf8", name: "Cyan" },
    { id: "amber", hex: "#fbbf24", name: "Amber" },
    { id: "emerald", hex: "#34d399", name: "Emerald" },
    { id: "rose", hex: "#fb7185", name: "Rose" }
  ];

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function median(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function createVisualSearchDrill(ctx) {
    const size = Number(ctx.options.size) || 5;
    const mode = ctx.options.mode || "conjunction";
    const totalRounds = 14;
    const cellCount = size * size;

    let round = 0;
    let clicks = 0;
    let errors = 0;
    let roundRts = [];
    let roundStartedAt = 0;
    let currentTargetIdx = -1;
    let ended = false;

    const modeTitle = mode === "feature" ? "Feature Pop-Out" : "Conjunction Search";
    ctx.setHudMeta("Visual Search", `${size}×${size} · ${modeTitle}`, "Round", "Accuracy", "Median RT");

    function buildRound() {
      const targetShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      const targetColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      const otherShapes = SHAPES.filter((s) => s !== targetShape);
      const otherColors = COLORS.filter((c) => c.id !== targetColor.id);

      const items = [{ shape: targetShape, color: targetColor, isTarget: true }];

      if (mode === "feature") {
        // Pop-out: distractors share shape or nothing, all distinct color from target
        const distColor = otherColors[Math.floor(Math.random() * otherColors.length)];
        const distShape = Math.random() < 0.5 ? targetShape : otherShapes[Math.floor(Math.random() * otherShapes.length)];
        for (let i = 1; i < cellCount; i++) {
          items.push({ shape: distShape, color: distColor, isTarget: false });
        }
      } else {
        // Conjunction: half share target's color (different shape), half share target's shape (different color)
        const lureShape = otherShapes[Math.floor(Math.random() * otherShapes.length)];
        const lureColor = otherColors[Math.floor(Math.random() * otherColors.length)];
        for (let i = 1; i < cellCount; i++) {
          if (i % 2 === 0) {
            items.push({ shape: lureShape, color: targetColor, isTarget: false });
          } else {
            items.push({ shape: targetShape, color: lureColor, isTarget: false });
          }
        }
      }

      const shuffled = shuffle(items);
      currentTargetIdx = shuffled.findIndex((x) => x.isTarget);
      return { targetShape, targetColor, grid: shuffled };
    }

    function renderRound() {
      const data = buildRound();
      ctx.arena.innerHTML = `
        <div class="search-wrap">
          <div class="search-target-bar">
            <span>Find the single:</span>
            <span class="search-target-badge" style="color: ${data.targetColor.hex}; border-color: ${data.targetColor.hex}55;">
              <span class="search-target-glyph">${data.targetShape}</span>
              <span>${data.targetColor.name}</span>
            </span>
          </div>
          <div class="search-grid" id="search-grid" style="grid-template-columns: repeat(${size}, 1fr);">
            ${data.grid
              .map(
                (item, idx) => `
                <button class="search-cell" data-idx="${idx}" type="button" style="color: ${item.color.hex}">
                  ${item.shape}
                </button>`
              )
              .join("")}
          </div>
        </div>
      `;

      ctx.arena.querySelector("#search-grid").addEventListener("click", handleCellClick);
      roundStartedAt = performance.now();
      updateHud();
    }

    function handleCellClick(e) {
      if (ended) return;
      const cell = e.target.closest(".search-cell");
      if (!cell) return;

      const idx = Number(cell.dataset.idx);
      clicks += 1;
      global.NeuroPace.Storage.logAnswer(ctx, "search", idx === currentTargetIdx, performance.now() - roundStartedAt, `${size}×${size} ${mode}`);

      if (idx === currentTargetIdx) {
        roundRts.push(performance.now() - roundStartedAt);
        ctx.audio.hit();
        ctx.flashArena(true);
        round += 1;
        if (round >= totalRounds) {
          finish();
          return;
        }
        renderRound();
      } else {
        errors += 1;
        ctx.audio.miss();
        cell.classList.remove("wrong");
        void cell.offsetWidth;
        cell.classList.add("wrong");
        ctx.flashArena(false);
        updateHud();
      }
    }

    function updateHud() {
      const acc = clicks > 0 ? Math.max(0, Math.round(((clicks - errors) / clicks) * 100)) : 100;
      const med = roundRts.length ? `${Math.round(median(roundRts))} ms` : "—";
      ctx.setHudValues(`${Math.min(round + 1, totalRounds)}/${totalRounds}`, `${acc}%`, med);
    }

    function finish() {
      if (ended) return;
      ended = true;
      const acc = clicks > 0 ? Math.max(0, Math.round(((clicks - errors) / clicks) * 100)) : 100;
      const medRt = Math.round(median(roundRts));

      const parRt = (mode === "feature" ? 820 : 1650) * (size === 6 ? 1.2 : size === 4 ? 0.8 : 1);
      const speedScore = global.NeuroPace.Scoring.speedFromRt(medRt || 2500, parRt, 250);
      const score = global.NeuroPace.Scoring.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      ctx.onComplete({
        drill: "search",
        label: `Visual Search ${size}×${size} (${mode === "feature" ? "Feature" : "Conjunction"})`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: medRt,
        meta: { size, mode, totalRounds, errors, medRt },
        summaryMetrics: [
          { label: "Median Search", value: medRt ? `${medRt} ms` : "—" },
          { label: "Rounds Cleared", value: `${totalRounds}` },
          { label: "Accuracy", value: `${acc}% (${errors} err)` }
        ]
      });
    }

    return {
      briefing: {
        title: `Visual Search · ${size}×${size} ${modeTitle}`,
        description:
          mode === "conjunction"
            ? "Locate the single target matching BOTH the specified shape and color among shared-feature distractors."
            : "Rapidly spot and click the pop-out target shape/color as each new field appears.",
        keys: ["Mouse / Touch Click", "Esc to Abort"]
      },
      start() {
        renderRound();
      },
      cleanup() {
        ended = true;
      }
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Drills = global.NeuroPace.Drills || {};
  global.NeuroPace.Drills.search = createVisualSearchDrill;
})(window);
