(function (global) {
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function createSpatialSpanDrill(ctx) {
    const flashMs = Number(ctx.options.flash) || 750;
    const totalRounds = 6;
    const gridCells = 20; // 5x4 crisp spatial layout

    let round = 0;
    let span = 5;
    let peakSpan = 0;
    let roundsPassed = 0;
    let recallTimes = [];
    let positions = []; // maps cellIdx -> number (1..span)
    let expectedNum = 1;
    let phase = "idle"; // "preview" | "recall" | "feedback"
    let previewTimer = 0;
    let nextRoundTimer = 0;
    let recallStartedAt = 0;
    let ended = false;

    ctx.setHudMeta("Spatial Span", `Flash Recall · ${flashMs}ms Preview`, "Round", "Span Level", "Cleared");

    function startRound() {
      if (ended) return;
      const indices = shuffle(Array.from({ length: gridCells }, (_, i) => i)).slice(0, span);
      positions = new Map();
      indices.forEach((cellIdx, i) => positions.set(cellIdx, i + 1));
      expectedNum = 1;
      phase = "preview";

      renderGrid(true);
      updateHud();

      previewTimer = window.setTimeout(() => {
        if (ended || phase !== "preview") return;
        maskRemaining();
      }, flashMs);
    }

    function renderGrid(showAll) {
      const cellsHtml = Array.from({ length: gridCells }, (_, idx) => {
        const num = positions.get(idx);
        if (!num) {
          return `<div class="span-cell empty" aria-hidden="true"></div>`;
        }
        return `
          <button class="span-cell active ${showAll ? "revealed" : "masked"}" data-idx="${idx}" type="button">
            <span>${showAll ? num : ""}</span>
          </button>`;
      }).join("");

      ctx.arena.innerHTML = `
        <div class="span-wrap">
          <div class="span-status" id="span-status">
            ${showAll ? `Memorize positions (${span} targets · ${flashMs}ms)` : `Tap in order: ${expectedNum} → ${span}`}
          </div>
          <div class="span-grid" id="span-grid">${cellsHtml}</div>
        </div>
      `;

      ctx.arena.querySelector("#span-grid").addEventListener("click", handleCellClick);
    }

    function maskRemaining() {
      phase = "recall";
      recallStartedAt = performance.now();
      const status = ctx.arena.querySelector("#span-status");
      if (status) status.textContent = `Recall sequence: tap ${expectedNum} of ${span}`;

      ctx.arena.querySelectorAll(".span-cell.active").forEach((btn) => {
        if (!btn.classList.contains("cleared")) {
          btn.classList.remove("revealed");
          btn.classList.add("masked");
          btn.querySelector("span").textContent = "";
        }
      });
    }

    function handleCellClick(e) {
      if (ended || phase === "feedback") return;
      const btn = e.target.closest(".span-cell.active");
      if (!btn || btn.classList.contains("cleared")) return;

      const idx = Number(btn.dataset.idx);
      const val = positions.get(idx);

      // Clicking "1" early immediately masks the rest (authentic Chimp Test rule!)
      if (phase === "preview") {
        clearTimeout(previewTimer);
        if (val === 1) {
          recallStartedAt = performance.now();
          markCleared(btn, val);
          expectedNum = 2;
          maskRemaining();
          return;
        } else {
          handleMistake(btn, val);
          return;
        }
      }

      if (val === expectedNum) {
        markCleared(btn, val);
        expectedNum += 1;
        const status = ctx.arena.querySelector("#span-status");
        if (expectedNum > span) {
          recallTimes.push(performance.now() - recallStartedAt);
          global.NeuroPace.Storage.logAnswer(ctx, "trail", true, performance.now() - recallStartedAt, `${span} numbers`);
          roundsPassed += 1;
          peakSpan = Math.max(peakSpan, span);
          span = Math.min(9, span + 1);
          phase = "feedback";
          ctx.flashArena(true);
          if (status) status.textContent = `Perfect! Advancing to ${span} targets...`;
          scheduleNextRound();
        } else if (status) {
          status.textContent = `Recall sequence: tap ${expectedNum} of ${span}`;
        }
      } else {
        handleMistake(btn, val);
      }
    }

    function markCleared(btn, val) {
      btn.classList.remove("masked");
      btn.classList.add("cleared");
      btn.querySelector("span").textContent = val;
      ctx.audio.hit();
    }

    function handleMistake(btn, val) {
      global.NeuroPace.Storage.logAnswer(ctx, "trail", false, phase === "recall" ? performance.now() - recallStartedAt : null, `${span} numbers`, `${val} instead of ${expectedNum}`);
      phase = "feedback";
      ctx.audio.miss();
      ctx.flashArena(false);
      btn.classList.remove("masked");
      btn.classList.add("wrong");
      btn.querySelector("span").textContent = val;

      // Reveal all remaining answers briefly
      ctx.arena.querySelectorAll(".span-cell.active").forEach((c) => {
        const cVal = positions.get(Number(c.dataset.idx));
        c.classList.remove("masked");
        c.querySelector("span").textContent = cVal;
      });

      const status = ctx.arena.querySelector("#span-status");
      span = Math.max(4, span - 1);
      if (status) status.textContent = `Missed sequence — next round: ${span} targets`;
      scheduleNextRound();
    }

    function scheduleNextRound() {
      round += 1;
      updateHud();
      nextRoundTimer = window.setTimeout(() => {
        if (ended) return;
        if (round >= totalRounds) {
          finish();
        } else {
          startRound();
        }
      }, 950);
    }

    function updateHud() {
      ctx.setHudValues(`${Math.min(round + 1, totalRounds)}/${totalRounds}`, `${span} items`, `${roundsPassed}/${totalRounds}`);
    }

    function finish() {
      if (ended) return;
      ended = true;
      clearTimeout(previewTimer);
      clearTimeout(nextRoundTimer);

      const acc = Math.round((roundsPassed / totalRounds) * 100);
      const avgRecallMs = recallTimes.length
        ? Math.round(recallTimes.reduce((a, b) => a + b, 0) / recallTimes.length)
        : 0;

      const effectiveSpan = roundsPassed > 0 ? peakSpan : 0;
      const spanScore = global.NeuroPace.Scoring.speedFromRate(effectiveSpan, 7);
      const flashAdj = flashMs <= 500 ? 6 : flashMs >= 900 ? -4 : 0;
      const recallBonus = avgRecallMs ? global.NeuroPace.Scoring.speedFromRt(avgRecallMs, 3800, 900) * 0.25 : 0;
      const speedScore = roundsPassed === 0 ? 0 : global.NeuroPace.Scoring.clamp(spanScore * 0.75 + recallBonus + flashAdj, 0, 100);
      const score = roundsPassed === 0 ? 0 : global.NeuroPace.Scoring.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      ctx.onComplete({
        drill: "trail",
        label: `Spatial Span (${flashMs}ms flash)`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: avgRecallMs || flashMs,
        meta: { flashMs, peakSpan: effectiveSpan, roundsPassed, totalRounds },
        summaryMetrics: [
          { label: "Peak Span", value: `${effectiveSpan} items` },
          { label: "Rounds Cleared", value: `${roundsPassed}/${totalRounds}` },
          { label: "Avg Recall", value: avgRecallMs ? `${(avgRecallMs / 1000).toFixed(2)}s` : "—" }
        ]
      });
    }

    return {
      briefing: {
        title: `Spatial Span · ${flashMs}ms Visual Flash`,
        description:
          "Numbers flash briefly on the grid before masking into blank tiles. Capture the whole layout in one glance and tap 1 → N in order.",
        keys: ["Mouse / Touch Click", "Tap 1 early to mask immediately"]
      },
      start() {
        startRound();
      },
      cleanup() {
        ended = true;
        clearTimeout(previewTimer);
        clearTimeout(nextRoundTimer);
      }
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Drills = global.NeuroPace.Drills || {};
  global.NeuroPace.Drills.trail = createSpatialSpanDrill;
})(window);
