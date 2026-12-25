(function (global) {
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function createSchulteDrill(ctx) {
    const size = Number(ctx.options.size) || 5;
    const mode = ctx.options.mode || "asc";
    const total = size * size;
    // NEURAL TRANSFER sub-modes (undefined = STANDARD, unchanged behaviour)
    const sub = ctx.options.sub;
    const peripheral = sub === "peripheral";
    const scramble = sub === "scramble";
    const subName = peripheral ? "Peripheral Lock" : scramble ? "Dynamic Scramble" : "";
    let scrambles = 0;

    let sequence = [];
    let cellsData = [];

    if (mode === "asc") {
      sequence = Array.from({ length: total }, (_, i) => ({ value: i + 1, group: "std" }));
      cellsData = shuffle(sequence);
    } else if (mode === "desc") {
      sequence = Array.from({ length: total }, (_, i) => ({ value: total - i, group: "std" }));
      cellsData = shuffle(sequence);
    } else {
      // Gorbov-Schulte dual alternating (Cyan 1..ceil(N/2), Amber 1..floor(N/2))
      const aCount = Math.ceil(total / 2);
      const bCount = Math.floor(total / 2);
      for (let i = 1; i <= aCount; i++) {
        sequence.push({ value: i, group: "dual-a" });
        if (i <= bCount) {
          sequence.push({ value: i, group: "dual-b" });
        }
      }
      cellsData = shuffle(sequence);
    }

    let index = 0;
    let clicks = 0;
    let errors = 0;
    let startTime = 0;
    let lastHitTime = 0;
    let hitIntervals = [];
    let rafId = 0;
    let ended = false;

    const modeLabel = mode === "asc" ? "Ascending" : mode === "desc" ? "Reverse" : "Dual-Color Switch";
    ctx.setHudMeta(
      "Schulte Grid",
      `${size}×${size} · ${modeLabel}${subName ? ` · Neural Transfer · ${subName}` : ""}`,
      "Time",
      "Accuracy",
      "Avg / Target"
    );

    function isNearCenter(i) {
      const c0 = (size - 1) / 2;
      const r = Math.floor(i / size);
      const c = i % size;
      return Math.max(Math.abs(r - c0), Math.abs(c - c0)) <= 1;
    }

    function reticleHtml() {
      if (peripheral) {
        return '<div class="xfer-lock-reticle" aria-hidden="true"></div>';
      }
      return ctx.showFixation
        ? '<div class="fixation-reticle" style="top: 50%; left: 50%; transform: translate(-50%, -50%);"></div>'
        : "";
    }

    function scrambleRemaining() {
      const grid = ctx.arena.querySelector("#schulte-grid");
      if (!grid) return;
      const btns = Array.from(grid.querySelectorAll(".schulte-cell:not(.cleared)"));
      const vals = shuffle(btns.map((b) => ({ value: b.dataset.val, group: b.dataset.group })));
      btns.forEach((b, i) => {
        const v = vals[i];
        b.dataset.val = v.value;
        b.dataset.group = v.group;
        b.className = `schulte-cell ${v.group}`;
        b.textContent = v.value;
        void b.offsetWidth;
        b.classList.add("xfer-scrambled");
      });
      scrambles += 1;
    }

    function render() {
      const current = sequence[index];
      const pillClass = current.group === "dual-a" ? "dual-a" : current.group === "dual-b" ? "dual-b" : "";
      const groupPrefix = current.group === "dual-a" ? "Cyan " : current.group === "dual-b" ? "Amber " : "";

      ctx.arena.innerHTML = `
        <div class="schulte-header">
          <span>Fixate center · Next target:</span>
          <span class="schulte-target-pill ${pillClass}" id="schulte-next-pill">${groupPrefix}${current.value}</span>
          <span class="tabular" style="color: var(--text-dim)" id="schulte-progress">${index}/${total}</span>
        </div>
        <div class="schulte-grid-wrap" id="schulte-grid" style="grid-template-columns: repeat(${size}, 1fr);">
          ${reticleHtml()}
          ${cellsData
            .map(
              (cell, i) => `
              <button class="schulte-cell ${cell.group}${peripheral && isNearCenter(i) ? " xfer-dim" : ""}" data-idx="${i}" data-val="${cell.value}" data-group="${cell.group}">
                ${cell.value}
              </button>`
            )
            .join("")}
        </div>
      `;

      const grid = ctx.arena.querySelector("#schulte-grid");
      grid.addEventListener("click", handleCellClick);
    }

    function handleCellClick(e) {
      if (ended) return;
      const btn = e.target.closest(".schulte-cell");
      if (!btn || btn.classList.contains("cleared")) return;

      const val = Number(btn.dataset.val);
      const group = btn.dataset.group;
      const target = sequence[index];
      clicks += 1;
      const now = performance.now();
      const isTarget = val === target.value && group === target.group;
      global.NeuroPace.Storage.logAnswer(ctx, "schulte", isTarget, now - lastHitTime, target.value, isTarget ? "" : val);

      if (isTarget) {
        hitIntervals.push(now - lastHitTime);
        lastHitTime = now;
        btn.classList.add("cleared");
        ctx.audio.hit();
        index += 1;

        if (index >= total) {
          finish(now);
          return;
        }
        if (scramble && index % 4 === 0) scrambleRemaining();
        updateTargetPill();
      } else {
        errors += 1;
        ctx.audio.miss();
        btn.classList.remove("wrong");
        void btn.offsetWidth;
        btn.classList.add("wrong");
        ctx.flashArena(false);
      }

      updateHudStats();
    }

    function updateTargetPill() {
      const current = sequence[index];
      const pill = ctx.arena.querySelector("#schulte-next-pill");
      const prog = ctx.arena.querySelector("#schulte-progress");
      if (!pill) return;
      pill.className = "schulte-target-pill " + (current.group === "dual-a" ? "dual-a" : current.group === "dual-b" ? "dual-b" : "");
      const prefix = current.group === "dual-a" ? "Cyan " : current.group === "dual-b" ? "Amber " : "";
      pill.textContent = `${prefix}${current.value}`;
      if (prog) prog.textContent = `${index}/${total}`;
    }

    function updateHudStats() {
      const elapsedSec = (performance.now() - startTime) / 1000;
      const acc = clicks > 0 ? Math.max(0, Math.round(((clicks - errors) / clicks) * 100)) : 100;
      const avgMs = hitIntervals.length ? Math.round(hitIntervals.reduce((a, b) => a + b, 0) / hitIntervals.length) : null;
      ctx.setHudValues(`${elapsedSec.toFixed(1)}s`, `${acc}%`, avgMs ? `${avgMs} ms` : "—");
    }

    function loop() {
      if (ended) return;
      updateHudStats();
      rafId = requestAnimationFrame(loop);
    }

    function finish(endTime) {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(rafId);
      const totalMs = endTime - startTime;
      const avgPerTarget = totalMs / total;
      const acc = clicks > 0 ? Math.max(0, Math.round(((clicks - errors) / clicks) * 100)) : 100;

      const parMsPerCell = (mode === "dual" ? 1350 : 950) * (size === 6 ? 1.15 : size === 4 ? 0.85 : 1);
      const speedScore = global.NeuroPace.Scoring.speedFromRt(avgPerTarget, parMsPerCell, 220);
      const rawScore = global.NeuroPace.Scoring.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      const result = {
        drill: "schulte",
        label: `Schulte ${size}×${size} (${modeLabel})`,
        score: rawScore,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: totalMs,
        meta: { size, mode, totalTargets: total, errors, avgMsPerTarget: Math.round(avgPerTarget) },
        summaryMetrics: [
          { label: "Total Time", value: `${(totalMs / 1000).toFixed(2)}s` },
          { label: "Avg / Target", value: `${Math.round(avgPerTarget)} ms` },
          { label: "Accuracy", value: `${acc}% (${errors} err)` }
        ]
      };
      if (subName) {
        result.sub = sub;
        result.label = `Schulte ${size}×${size} (${modeLabel} · ${subName})`;
        result.meta.sub = sub;
        result.headline = {
          label: `Time ${size}×${size} ${modeLabel}`,
          value: Math.round(totalMs),
          display: `${(totalMs / 1000).toFixed(2)}s`,
          better: "low"
        };
        if (scramble) result.summaryMetrics.push({ label: "Scrambles", value: `${scrambles}` });
      }
      ctx.onComplete(result);
    }

    return {
      briefing: {
        title: `Schulte Grid · ${size}×${size} ${modeLabel}${subName ? ` · ${subName}` : ""}`,
        description:
          (mode === "dual"
            ? "Alternate between Cyan 1 and Amber 1, then Cyan 2 and Amber 2, keeping your gaze anchored near the center."
            : "Keep your eyes anchored on the central reticle and click targets in sequence using peripheral vision.") +
          (peripheral
            ? " PERIPHERAL LOCK: a high-contrast reticle is locked in the center and the tiles around it are dimmed — find targets without moving your eyes."
            : scramble
            ? " DYNAMIC SCRAMBLE: every 4 correct clicks, all remaining numbers shuffle to new positions — no memorizing the layout."
            : ""),
        keys: ["Mouse / Touch Click", "Esc to Abort"]
      },
      start() {
        render();
        startTime = performance.now();
        lastHitTime = startTime;
        rafId = requestAnimationFrame(loop);
      },
      cleanup() {
        ended = true;
        cancelAnimationFrame(rafId);
      }
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Drills = global.NeuroPace.Drills || {};
  global.NeuroPace.Drills.schulte = createSchulteDrill;
})(window);
