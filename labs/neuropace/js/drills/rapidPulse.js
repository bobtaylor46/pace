(function (global) {
  const SYMBOLS = ["3", "7", "5", "8", "2", "9"];
  const SHAPES = ["◆", "▲", "●", "■", "✦"];

  function median(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function createRapidPulseDrill(ctx) {
    const mode = ctx.options.mode || "gonogo";
    const baseTempo = Number(ctx.options.tempo) || 600;
    const totalTrials = 34;
    const targetGlyph = SHAPES[Math.floor(Math.random() * SHAPES.length)];

    // Generate trial stream
    const stream = [];
    if (mode === "gonogo") {
      const lures = SHAPES.filter((s) => s !== targetGlyph);
      for (let i = 0; i < totalTrials; i++) {
        const isTarget = Math.random() < 0.36;
        const glyph = isTarget ? targetGlyph : lures[Math.floor(Math.random() * lures.length)];
        stream.push({ glyph, isTarget });
      }
    } else {
      // 1-Back Repeat Match
      const pool = SYMBOLS.slice(0, 4);
      let prev = pool[Math.floor(Math.random() * pool.length)];
      stream.push({ glyph: prev, isTarget: false });
      for (let i = 1; i < totalTrials; i++) {
        const isRepeat = Math.random() < 0.35;
        let next = prev;
        if (!isRepeat) {
          const others = pool.filter((x) => x !== prev);
          next = others[Math.floor(Math.random() * others.length)];
        }
        stream.push({ glyph: next, isTarget: isRepeat });
        prev = next;
      }
    }

    let currentTempo = baseTempo;
    let trialIdx = -1;
    let respondedThisTrial = false;
    let trialShownAt = 0;
    let hits = 0;
    let misses = 0;
    let falseAlarms = 0;
    let correctRejections = 0;
    let goRts = [];
    let timerId = 0;
    let blankTimerId = 0;
    let ended = false;

    const modeTitle = mode === "oneback" ? "1-Back Repeat" : "Go / No-Go";
    ctx.setHudMeta("Rapid Pulse", `${modeTitle} · ${baseTempo}ms Base`, "Progress", "Accuracy", "Live Tempo");

    function render() {
      const ruleHtml =
        mode === "gonogo"
          ? `<span>Strike <strong>Space</strong> ONLY when you see:</span><span class="pulse-target-preview">${targetGlyph}</span>`
          : `<span>Strike <strong>Space</strong> whenever the digit <strong>REPEATS</strong> the previous one</span>`;

      ctx.arena.innerHTML = `
        <div class="pulse-wrap">
          <div class="pulse-rule-card">${ruleHtml}</div>
          <div class="pulse-ring">
            <div class="pulse-stimulus blank" id="pulse-stimulus">•</div>
          </div>
          <button class="btn btn-primary pulse-action-btn" id="pulse-strike-btn" type="button">
            STRIKE [Space]
          </button>
          <div class="pulse-tempo-bar" id="pulse-tempo-label">Adaptive Tempo: ${currentTempo} ms</div>
        </div>
      `;

      ctx.arena.querySelector("#pulse-strike-btn").addEventListener("click", handleStrike);
    }

    function evaluatePreviousTrial() {
      if (trialIdx < 0 || trialIdx >= totalTrials) return;
      const prev = stream[trialIdx];
      if (!respondedThisTrial) {
        global.NeuroPace.Storage.logAnswer(ctx, "pulse", !prev.isTarget, null, prev.glyph, "no strike");
        if (prev.isTarget) {
          misses += 1;
          currentTempo = Math.min(900, currentTempo + 25);
          ctx.flashArena(false);
        } else {
          correctRejections += 1;
        }
      }
    }

    function nextStep() {
      if (ended) return;
      evaluatePreviousTrial();
      trialIdx += 1;

      if (trialIdx >= totalTrials) {
        finish();
        return;
      }

      respondedThisTrial = false;
      const stimEl = ctx.arena.querySelector("#pulse-stimulus");
      const tempoEl = ctx.arena.querySelector("#pulse-tempo-label");
      const item = stream[trialIdx];

      if (stimEl) {
        stimEl.classList.remove("blank");
        stimEl.textContent = item.glyph;
      }
      if (tempoEl) {
        tempoEl.textContent = `Adaptive Tempo: ${currentTempo} ms`;
      }

      trialShownAt = performance.now();
      updateHud();

      const onDuration = Math.round(currentTempo * 0.72);
      blankTimerId = window.setTimeout(() => {
        if (stimEl && !ended) stimEl.classList.add("blank");
      }, onDuration);

      timerId = window.setTimeout(nextStep, currentTempo);
    }

    function handleStrike() {
      if (ended || trialIdx < 0 || trialIdx >= totalTrials || respondedThisTrial) return;
      respondedThisTrial = true;
      const item = stream[trialIdx];
      const rt = performance.now() - trialShownAt;
      global.NeuroPace.Storage.logAnswer(ctx, "pulse", item.isTarget, rt, item.glyph, "strike");

      if (item.isTarget) {
        hits += 1;
        goRts.push(rt);
        currentTempo = Math.max(330, currentTempo - 16);
        ctx.audio.hit();
        ctx.flashArena(true);
      } else {
        falseAlarms += 1;
        currentTempo = Math.min(900, currentTempo + 30);
        ctx.audio.miss();
        ctx.flashArena(false);
      }
      updateHud();
    }

    function onKeyDown(e) {
      if (ended || global.NeuroPace.Input.shouldIgnoreKey(e)) return;
      if (e.code === "Space") {
        e.preventDefault();
        handleStrike();
      }
    }

    function updateHud() {
      const totalJudged = hits + misses + falseAlarms + correctRejections;
      const acc = totalJudged > 0 ? Math.round(((hits + correctRejections) / totalJudged) * 100) : 100;
      ctx.setHudValues(`${Math.min(trialIdx + 1, totalTrials)}/${totalTrials}`, `${acc}%`, `${currentTempo} ms`);
    }

    function finish() {
      if (ended) return;
      ended = true;
      clearTimeout(timerId);
      clearTimeout(blankTimerId);
      window.removeEventListener("keydown", onKeyDown);

      const totalTargets = stream.filter((s) => s.isTarget).length;
      const hitRate = totalTargets > 0 ? Math.round((hits / totalTargets) * 100) : 100;
      const overallAcc = Math.round(((hits + correctRejections) / totalTrials) * 100);
      const medRt = Math.round(median(goRts));

      const tempoScore = global.NeuroPace.Scoring.speedFromRt(currentTempo, baseTempo * 0.85, 320);
      const rtScore = medRt ? global.NeuroPace.Scoring.speedFromRt(medRt, 420, 160) : tempoScore * 0.8;
      const speedScore = tempoScore * 0.55 + rtScore * 0.45;
      const score = global.NeuroPace.Scoring.computeDomainScore({ speedScore, accuracy: overallAcc });

      ctx.audio.complete();
      ctx.onComplete({
        drill: "pulse",
        label: `Rapid Pulse (${modeTitle})`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: overallAcc,
        primaryMs: medRt || currentTempo,
        meta: { mode, baseTempo, endTempo: currentTempo, hits, totalTargets, misses, falseAlarms },
        summaryMetrics: [
          { label: "Hit Rate", value: `${hitRate}% (${hits}/${totalTargets})` },
          { label: "False Alarms", value: `${falseAlarms}` },
          { label: "Go Median RT", value: medRt ? `${medRt} ms` : "—" }
        ]
      });
    }

    return {
      briefing: {
        title: `Rapid Pulse · ${modeTitle}`,
        description:
          mode === "gonogo"
            ? `Watch the center ring closely. Press SPACE only when ${targetGlyph} appears. The stream speeds up automatically on consecutive hits.`
            : "Watch the digit stream continuously. Press SPACE whenever a digit matches the one immediately before it.",
        keys: ["Spacebar = Strike", "Click Button = Strike"]
      },
      start() {
        render();
        window.addEventListener("keydown", onKeyDown);
        timerId = window.setTimeout(nextStep, 250);
      },
      cleanup() {
        ended = true;
        clearTimeout(timerId);
        clearTimeout(blankTimerId);
        window.removeEventListener("keydown", onKeyDown);
      }
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Drills = global.NeuroPace.Drills || {};
  global.NeuroPace.Drills.pulse = createRapidPulseDrill;
})(window);
