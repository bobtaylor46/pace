(function (global) {
  const GLYPHS = ["◆", "▲", "●", "■", "✦", "✚"];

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

  function createSymbolDecodeDrill(ctx) {
    const durationSec = Number(ctx.options.duration) || 45;
    const keyCount = Number(ctx.options.keys) || 6;
    const activeGlyphs = shuffle(GLYPHS).slice(0, keyCount);

    let currentIdx = Math.floor(Math.random() * keyCount);
    let nextIdx = Math.floor(Math.random() * keyCount);
    let hits = 0;
    let errors = 0;
    let streak = 0;
    let bestStreak = 0;
    let rts = [];
    let itemShownAt = 0;
    let startTime = 0;
    let rafId = 0;
    let ended = false;
    // NEURAL TRANSFER: SHIFTING KEY (undefined sub = STANDARD, unchanged)
    const shifting = ctx.options.sub === "shifting";
    let shifts = 0;
    let pendingShiftItem = false;
    let shiftRts = [];
    let steadyRts = [];

    ctx.setHudMeta(
      "Symbol Decode",
      `${durationSec}s · ${keyCount}-Key Legend${shifting ? " · Neural Transfer · Shifting Key" : ""}`,
      "Remaining",
      "Accuracy",
      "Throughput"
    );

    // Rotate the symbol→digit cipher, keeping the glyphs on screen the same.
    function shiftKey() {
      const curGlyph = activeGlyphs[currentIdx];
      const nextGlyph = activeGlyphs[nextIdx];
      const offset = 1 + Math.floor(Math.random() * (keyCount - 1));
      const rotated = activeGlyphs.slice(offset).concat(activeGlyphs.slice(0, offset));
      activeGlyphs.splice(0, activeGlyphs.length, ...rotated);
      currentIdx = activeGlyphs.indexOf(curGlyph);
      nextIdx = activeGlyphs.indexOf(nextGlyph);
      shifts += 1;
      pendingShiftItem = true;

      const legend = ctx.arena.querySelector("#symbol-legend");
      if (legend) {
        legend.querySelectorAll(".legend-card").forEach((card, i) => {
          card.querySelector(".legend-glyph").textContent = activeGlyphs[i];
        });
        legend.classList.remove("xfer-key-shift");
        void legend.offsetWidth;
        legend.classList.add("xfer-key-shift");
      }
    }

    function render() {
      ctx.arena.innerHTML = `
        <div class="symbol-decode-wrap">
          <div class="symbol-legend" id="symbol-legend">
            ${activeGlyphs
              .map(
                (g, idx) => `
              <button class="legend-card" data-key="${idx + 1}" type="button">
                <span class="legend-glyph">${g}</span>
                <span class="legend-key">Key ${idx + 1}</span>
              </button>`
              )
              .join("")}
          </div>

          <div class="symbol-prompt-area">
            <div class="symbol-active-box" id="symbol-active">${activeGlyphs[currentIdx]}</div>
            <div class="symbol-queue-box">
              <span class="q-label">Next</span>
              <span class="q-glyph" id="symbol-next">${activeGlyphs[nextIdx]}</span>
            </div>
          </div>

          <div class="tabular" style="font-size: 0.859rem; color: var(--text-muted);" id="symbol-streak">
            Streak: 0 · Press keys 1–${keyCount} or tap legend cards
          </div>
        </div>
      `;

      ctx.arena.querySelector("#symbol-legend").addEventListener("click", (e) => {
        const card = e.target.closest(".legend-card");
        if (!card) return;
        submitAnswer(Number(card.dataset.key) - 1);
      });
    }

    function submitAnswer(chosenIdx) {
      if (ended) return;
      if (chosenIdx < 0 || chosenIdx >= keyCount) return;

      const now = performance.now();
      global.NeuroPace.Storage.logAnswer(ctx, "symbol", chosenIdx === currentIdx, now - itemShownAt, activeGlyphs[currentIdx], chosenIdx === currentIdx ? "" : activeGlyphs[chosenIdx]);
      if (chosenIdx === currentIdx) {
        rts.push(now - itemShownAt);
        if (shifting) {
          (pendingShiftItem ? shiftRts : steadyRts).push(now - itemShownAt);
          pendingShiftItem = false;
        }
        hits += 1;
        streak += 1;
        bestStreak = Math.max(bestStreak, streak);
        ctx.audio.hit();
        ctx.flashArena(true);

        currentIdx = nextIdx;
        nextIdx = Math.floor(Math.random() * keyCount);
        itemShownAt = now;

        const activeEl = ctx.arena.querySelector("#symbol-active");
        const nextEl = ctx.arena.querySelector("#symbol-next");
        if (activeEl) activeEl.textContent = activeGlyphs[currentIdx];
        if (nextEl) nextEl.textContent = activeGlyphs[nextIdx];
        if (shifting && hits % 3 === 0) shiftKey();
      } else {
        errors += 1;
        streak = 0;
        ctx.audio.miss();
        ctx.flashArena(false);
      }

      const streakEl = ctx.arena.querySelector("#symbol-streak");
      if (streakEl) {
        streakEl.textContent = `Streak: ${streak} · Hits: ${hits} · Errors: ${errors}`;
        if (shifting) {
          streakEl.textContent += pendingShiftItem ? ` · ⟳ KEY SHIFTED (#${shifts})` : ` · Shifts: ${shifts}`;
        }
      }
      updateHud(now);
    }

    function onKeyDown(e) {
      if (ended || global.NeuroPace.Input.shouldIgnoreKey(e)) return;
      const num = Number(e.key);
      if (num >= 1 && num <= keyCount) {
        e.preventDefault();
        submitAnswer(num - 1);
      }
    }

    function updateHud(now = performance.now()) {
      const elapsedSec = (now - startTime) / 1000;
      const remaining = Math.max(0, durationSec - elapsedSec);
      const totalAttempts = hits + errors;
      const acc = totalAttempts > 0 ? Math.round((hits / totalAttempts) * 100) : 100;
      const ipm = elapsedSec > 1.2 ? Math.round((hits / elapsedSec) * 60) : 0;
      ctx.setHudValues(`${remaining.toFixed(1)}s`, `${acc}%`, `${ipm} /min`);
    }

    function loop() {
      if (ended) return;
      const now = performance.now();
      const elapsedSec = (now - startTime) / 1000;
      if (elapsedSec >= durationSec) {
        finish();
        return;
      }
      updateHud(now);
      rafId = requestAnimationFrame(loop);
    }

    function finish() {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);

      const totalAttempts = hits + errors;
      const acc = totalAttempts > 0 ? Math.round((hits / totalAttempts) * 100) : 0;
      const ipm = Math.round((hits / durationSec) * 60);
      const medRt = Math.round(median(rts));

      const parIpm = keyCount === 4 ? 72 : 58;
      const speedScore = hits === 0 ? 0 : global.NeuroPace.Scoring.speedFromRate(ipm, parIpm);
      const score = hits === 0 ? 0 : global.NeuroPace.Scoring.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      const result = {
        drill: "symbol",
        label: `Symbol Decode (${durationSec}s · ${keyCount} keys)`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: medRt,
        meta: { durationSec, keyCount, hits, errors, itemsPerMin: ipm, bestStreak },
        summaryMetrics: [
          { label: "Throughput", value: `${ipm} /min` },
          { label: "Median RT", value: medRt ? `${medRt} ms` : "—" },
          { label: "Accuracy", value: `${acc}% (${hits} hits)` }
        ]
      };
      if (shifting) {
        const shiftCost =
          shiftRts.length && steadyRts.length ? Math.round(median(shiftRts) - median(steadyRts)) : null;
        result.sub = "shifting";
        result.label = `Symbol Decode (${durationSec}s · ${keyCount} keys · Shifting Key)`;
        result.meta.sub = "shifting";
        result.meta.shifts = shifts;
        result.meta.shiftCost = shiftCost;
        result.headline = { label: "Throughput", value: ipm, display: `${ipm} /min`, better: "high" };
        result.summaryMetrics.push({
          label: "Re-map Cost",
          value: shiftCost === null ? "—" : `${shiftCost > 0 ? "+" : ""}${shiftCost} ms (${shifts} shifts)`
        });
      }
      ctx.onComplete(result);
    }

    return {
      briefing: {
        title: `Symbol Decode · ${durationSec}s Sprint${shifting ? " · Shifting Key" : ""}`,
        description:
          `Match the center glyph to its assigned number (1–${keyCount}) in the reference key above. Keep your eyes steady on the target while buffering the next symbol.` +
          (shifting
            ? " SHIFTING KEY: every 3 correct decodes the cipher rotates — re-read the legend and update the mapping instead of relying on muscle memory."
            : ""),
        keys: Array.from({ length: keyCount }, (_, i) => `Key ${i + 1}`).concat(["Or Click Cards"])
      },
      start() {
        render();
        startTime = performance.now();
        itemShownAt = startTime;
        window.addEventListener("keydown", onKeyDown);
        rafId = requestAnimationFrame(loop);
      },
      cleanup() {
        ended = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
      }
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Drills = global.NeuroPace.Drills || {};
  global.NeuroPace.Drills.symbol = createSymbolDecodeDrill;
})(window);
