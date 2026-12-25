(function (global) {
  const DIRS_2WAY = [
    { id: "left", glyph: "←", key: "ArrowLeft", alt: "a", label: "Left" },
    { id: "right", glyph: "→", key: "ArrowRight", alt: "d", label: "Right" }
  ];

  const DIRS_4WAY = [
    { id: "left", glyph: "←", key: "ArrowLeft", alt: "a", label: "Left" },
    { id: "up", glyph: "↑", key: "ArrowUp", alt: "w", label: "Up" },
    { id: "down", glyph: "↓", key: "ArrowDown", alt: "s", label: "Down" },
    { id: "right", glyph: "→", key: "ArrowRight", alt: "d", label: "Right" }
  ];

  function median(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function createFlankerDrill(ctx) {
    const trialCount = Number(ctx.options.trials) || 40;
    const dirMode = ctx.options.dirs || "2way";
    const dirPool = dirMode === "4way" ? DIRS_4WAY : DIRS_2WAY;
    // NEURAL TRANSFER: SPATIAL SIMON (undefined sub = STANDARD, unchanged)
    const simon = ctx.options.sub === "simon";

    const trials = [];
    for (let i = 0; i < trialCount; i++) {
      const target = dirPool[Math.floor(Math.random() * dirPool.length)];
      if (simon) {
        // single arrow spawned far left / far right; congruent = side matches direction
        const side = Math.random() < 0.5 ? "left" : "right";
        const lateral = target.id === "left" || target.id === "right";
        trials.push({ target, flanker: target, side, congruent: lateral && target.id === side, neutral: !lateral });
        continue;
      }
      const congruent = Math.random() < 0.45;
      let flanker = target;
      if (!congruent) {
        const others = dirPool.filter((d) => d.id !== target.id);
        flanker = others[Math.floor(Math.random() * others.length)];
      }
      trials.push({ target, flanker, congruent });
    }

    let index = 0;
    let correct = 0;
    let errors = 0;
    let congruentRts = [];
    let incongruentRts = [];
    let allRts = [];
    let shownAt = 0;
    let ended = false;

    const modeTitle = dirMode === "4way" ? "4-Way Arrows" : "2-Way Arrows";
    ctx.setHudMeta(
      "Flanker Arrow",
      `${trialCount} Trials · ${modeTitle}${simon ? " · Neural Transfer · Spatial Simon" : ""}`,
      "Trial",
      "Accuracy",
      "Median RT"
    );

    function render() {
      const stimulusHtml = simon
        ? `<div class="flanker-hint">Respond to the arrow <strong>DIRECTION</strong> — ignore which side it spawns on</div>
          <div class="xfer-simon-lane" id="flanker-row">
            <span class="flanker-arrow center xfer-simon-arrow" id="flanker-center">•</span>
          </div>`
        : `<div class="flanker-hint">Respond ONLY to the <strong>CENTER</strong> arrow</div>
          <div class="flanker-row" id="flanker-row">
            <span class="flanker-arrow">•</span>
            <span class="flanker-arrow">•</span>
            <span class="flanker-arrow center" id="flanker-center">•</span>
            <span class="flanker-arrow">•</span>
            <span class="flanker-arrow">•</span>
          </div>`;
      ctx.arena.innerHTML = `
        <div class="flanker-wrap${simon ? " xfer-simon-wrap" : ""}">
          ${stimulusHtml}
          <div class="flanker-controls ${dirMode === "4way" ? "grid-4" : "grid-2"}" id="flanker-controls">
            ${dirPool
              .map(
                (d) => `
              <button class="flanker-btn" data-dir="${d.id}" type="button">
                <span class="f-glyph">${d.glyph}</span>
                <span class="f-key">${d.label} [${d.alt.toUpperCase()}]</span>
              </button>`
              )
              .join("")}
          </div>
        </div>
      `;

      ctx.arena.querySelector("#flanker-controls").addEventListener("click", (e) => {
        const btn = e.target.closest(".flanker-btn");
        if (!btn) return;
        submit(btn.dataset.dir);
      });
    }

    function showTrial() {
      const t = trials[index];
      const row = ctx.arena.querySelector("#flanker-row");
      if (!row) return;
      if (simon) {
        const arrow = row.querySelector("#flanker-center");
        arrow.textContent = t.target.glyph;
        row.classList.toggle("side-left", t.side === "left");
        row.classList.toggle("side-right", t.side === "right");
        shownAt = performance.now();
        updateHud();
        return;
      }
      const spans = row.querySelectorAll(".flanker-arrow");
      spans[0].textContent = t.flanker.glyph;
      spans[1].textContent = t.flanker.glyph;
      spans[2].textContent = t.target.glyph;
      spans[3].textContent = t.flanker.glyph;
      spans[4].textContent = t.flanker.glyph;

      shownAt = performance.now();
      updateHud();
    }

    function submit(dirId) {
      if (ended) return;
      const rt = performance.now() - shownAt;
      const t = trials[index];
      global.NeuroPace.Storage.logAnswer(ctx, "flanker", dirId === t.target.id, rt, `${t.flanker.glyph}${t.flanker.glyph}${t.target.glyph}${t.flanker.glyph}${t.flanker.glyph}`, dirId === t.target.id ? "" : dirId);

      if (dirId === t.target.id) {
        correct += 1;
        allRts.push(rt);
        if (t.neutral) {
          /* up/down arrows in Simon mode: no side conflict, RT only */
        } else if (t.congruent) congruentRts.push(rt);
        else incongruentRts.push(rt);
        ctx.audio.hit();
        ctx.flashArena(true);
      } else {
        errors += 1;
        ctx.audio.miss();
        ctx.flashArena(false);
      }

      index += 1;
      if (index >= trialCount) {
        finish();
        return;
      }
      showTrial();
    }

    function onKeyDown(e) {
      if (ended || global.NeuroPace.Input.shouldIgnoreKey(e)) return;
      const lower = e.key.toLowerCase();
      const match = dirPool.find((d) => d.key === e.key || d.alt === lower);
      if (match) {
        e.preventDefault();
        submit(match.id);
      }
    }

    function updateHud() {
      const answered = correct + errors;
      const acc = answered > 0 ? Math.round((correct / answered) * 100) : 100;
      const med = allRts.length ? `${Math.round(median(allRts))} ms` : "—";
      ctx.setHudValues(`${Math.min(index + 1, trialCount)}/${trialCount}`, `${acc}%`, med);
    }

    function finish() {
      if (ended) return;
      ended = true;
      window.removeEventListener("keydown", onKeyDown);

      const acc = Math.round((correct / trialCount) * 100);
      const medAll = Math.round(median(allRts));
      const medCong = Math.round(median(congruentRts));
      const medIncong = Math.round(median(incongruentRts));
      const flankerCost = medCong && medIncong ? Math.max(0, medIncong - medCong) : 0;

      const parRt = dirMode === "4way" ? 560 : 450;
      const speedScore = correct === 0 ? 0 : global.NeuroPace.Scoring.speedFromRt(medAll || 900, parRt, 180);
      const score = correct === 0 ? 0 : global.NeuroPace.Scoring.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      const result = {
        drill: "flanker",
        label: `Flanker ${trialCount}t (${dirMode === "4way" ? "4-Way" : "2-Way"})`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: medAll || 0,
        meta: { trialCount, dirMode, medCong, medIncong, flankerCost },
        summaryMetrics: [
          { label: "Median RT", value: medAll ? `${medAll} ms` : "—" },
          { label: "Flanker Cost", value: `${flankerCost} ms` },
          { label: "Accuracy", value: `${acc}% (${correct}/${trialCount})` }
        ]
      };
      if (simon) {
        result.sub = "simon";
        result.label = `Flanker ${trialCount}t (${dirMode === "4way" ? "4-Way" : "2-Way"} · Spatial Simon)`;
        result.meta = { trialCount, dirMode, sub: "simon", medCong, medIncong, simonCost: flankerCost };
        result.headline = { label: "Median RT", value: medAll || 0, display: medAll ? `${medAll} ms` : "—", better: "low" };
        result.summaryMetrics[1] = { label: "Simon Cost", value: `${flankerCost} ms` };
      }
      ctx.onComplete(result);
    }

    return {
      briefing: {
        title: `Flanker Arrow · ${modeTitle}${simon ? " · Spatial Simon" : ""}`,
        description: simon
          ? "SPATIAL SIMON: a single arrow spawns at the far LEFT or far RIGHT of the arena. Respond to the direction it POINTS, not the side it appears on — resist the spatial pull."
          : "Five arrows flash in the center. Respond as fast as possible to the direction of the CENTER arrow while ignoring the surrounding flankers.",
        keys: dirMode === "4way" ? ["Arrow Keys", "W A S D", "Or Click Pads"] : ["Left / Right Arrows", "A / D Keys", "Or Click Pads"]
      },
      start() {
        render();
        window.addEventListener("keydown", onKeyDown);
        showTrial();
      },
      cleanup() {
        ended = true;
        window.removeEventListener("keydown", onKeyDown);
      }
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Drills = global.NeuroPace.Drills || {};
  global.NeuroPace.Drills.flanker = createFlankerDrill;
})(window);
