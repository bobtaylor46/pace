(function (global) {
  const COLORS = [
    { id: "red", label: "RED", hex: "#fb7185", key: "1", altKey: "r" },
    { id: "blue", label: "BLUE", hex: "#38bdf8", key: "2", altKey: "b" },
    { id: "green", label: "GREEN", hex: "#34d399", key: "3", altKey: "g" },
    { id: "amber", label: "AMBER", hex: "#fbbf24", key: "4", altKey: "a" }
  ];

  function median(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function buildTrials(count, ruleMode, sub) {
    const trials = [];
    for (let i = 0; i < count; i++) {
      const congruent = Math.random() < 0.3;
      const wordColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      let inkColor = wordColor;
      if (!congruent) {
        const others = COLORS.filter((c) => c.id !== wordColor.id);
        inkColor = others[Math.floor(Math.random() * others.length)];
      }
      let rule = ruleMode === "switch" && Math.random() < 0.42 ? "word" : "ink";
      // NEURAL TRANSFER: TASK SWITCH — deterministic AA BB AA BB … rule runs of 2
      const isTaskSwitch = sub === "taskswitch";
      if (isTaskSwitch) rule = Math.floor(i / 2) % 2 === 0 ? "ink" : "word";
      trials.push({
        isSwitch: isTaskSwitch && i > 0 && i % 2 === 0,
        word: wordColor.label,
        wordId: wordColor.id,
        inkHex: inkColor.hex,
        inkId: inkColor.id,
        congruent,
        rule,
        expectedId: rule === "ink" ? inkColor.id : wordColor.id
      });
    }
    return trials;
  }

  function createStroopDrill(ctx) {
    const trialCount = Number(ctx.options.trials) || 36;
    const ruleMode = ctx.options.rule || "ink";
    const taskSwitch = ctx.options.sub === "taskswitch";
    const trials = buildTrials(trialCount, ruleMode, ctx.options.sub);
    let switchRts = [];
    let repeatRts = [];

    let index = 0;
    let correct = 0;
    let errors = 0;
    let congruentRts = [];
    let incongruentRts = [];
    let allRts = [];
    let shownAt = 0;
    let ended = false;

    const modeTitle = taskSwitch
      ? "Task Switch (2:2 Ink/Word)"
      : ruleMode === "switch"
      ? "Task Switch (Ink/Word)"
      : "Classic Ink Match";
    ctx.setHudMeta(
      "Stroop Shift",
      `${trialCount} Trials · ${modeTitle}${taskSwitch ? " · Neural Transfer" : ""}`,
      "Trial",
      "Accuracy",
      "Median RT"
    );

    function render() {
      ctx.arena.innerHTML = `
        <div class="stroop-wrap">
          <div class="stroop-rule-pill rule-ink" id="stroop-rule-pill">MATCH INK COLOR</div>
          <div class="stroop-stimulus" id="stroop-word">READY</div>
          <div class="stroop-buttons" id="stroop-buttons">
            ${COLORS.map(
              (c) => `
              <button class="stroop-btn" data-color="${c.id}" type="button">
                <span class="stroop-swatch" style="background: ${c.hex}"></span>
                <span>${c.label}</span>
                <span class="stroop-key">[${c.key}] / ${c.altKey.toUpperCase()}</span>
              </button>`
            ).join("")}
          </div>
        </div>
      `;

      ctx.arena.querySelector("#stroop-buttons").addEventListener("click", (e) => {
        const btn = e.target.closest(".stroop-btn");
        if (!btn) return;
        submitChoice(btn.dataset.color);
      });
    }

    function showTrial() {
      const t = trials[index];
      const pill = ctx.arena.querySelector("#stroop-rule-pill");
      const wordEl = ctx.arena.querySelector("#stroop-word");
      if (!pill || !wordEl) return;

      if (t.rule === "ink") {
        pill.className = "stroop-rule-pill rule-ink";
        pill.textContent = taskSwitch ? "[MATCH: INK]" : "MATCH INK COLOR";
      } else {
        pill.className = "stroop-rule-pill rule-word";
        pill.textContent = taskSwitch ? "[MATCH: WORD]" : "READ WORD MEANING";
      }

      wordEl.textContent = t.word;
      wordEl.style.color = t.inkHex;
      shownAt = performance.now();
      updateHud();
    }

    function submitChoice(colorId) {
      if (ended) return;
      const now = performance.now();
      const rt = now - shownAt;
      const t = trials[index];
      global.NeuroPace.Storage.logAnswer(ctx, "stroop", colorId === t.expectedId, rt, `${t.word}, answer ${t.expectedId}`, colorId === t.expectedId ? "" : colorId);

      if (colorId === t.expectedId) {
        correct += 1;
        allRts.push(rt);
        if (t.congruent) congruentRts.push(rt);
        else incongruentRts.push(rt);
        if (taskSwitch && index > 0) (t.isSwitch ? switchRts : repeatRts).push(rt);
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
      const k = e.key.toLowerCase();
      const match = COLORS.find((c) => c.key === k || c.altKey === k);
      if (match) {
        e.preventDefault();
        submitChoice(match.id);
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
      const interference = medCong && medIncong ? Math.max(0, medIncong - medCong) : 0;

      const parRt = ruleMode === "switch" ? 820 : 680;
      const speedScore = correct === 0 ? 0 : global.NeuroPace.Scoring.speedFromRt(medAll || 1500, parRt, 220);
      const score = correct === 0 ? 0 : global.NeuroPace.Scoring.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      const result = {
        drill: "stroop",
        label: `Stroop ${trialCount}t (${ruleMode === "switch" ? "Switch" : "Ink"})`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: medAll || 0,
        meta: { trialCount, ruleMode, medCong, medIncong, interference },
        summaryMetrics: [
          { label: "Median RT", value: medAll ? `${medAll} ms` : "—" },
          { label: "Stroop Cost", value: `${interference} ms` },
          { label: "Accuracy", value: `${acc}% (${correct}/${trialCount})` }
        ]
      };
      if (taskSwitch) {
        // task-switch runs are always scored against the switch par
        const tsSpeed = correct === 0 ? 0 : global.NeuroPace.Scoring.speedFromRt(medAll || 1500, 820, 220);
        const switchCost =
          switchRts.length && repeatRts.length ? Math.round(median(switchRts) - median(repeatRts)) : null;
        result.sub = "taskswitch";
        result.label = `Stroop ${trialCount}t (Task Switch 2:2)`;
        result.speedScore = Math.round(tsSpeed);
        result.score = correct === 0 ? 0 : global.NeuroPace.Scoring.computeDomainScore({ speedScore: tsSpeed, accuracy: acc });
        result.meta.sub = "taskswitch";
        result.meta.switchCost = switchCost;
        result.headline = { label: "Median RT", value: medAll || 0, display: medAll ? `${medAll} ms` : "—", better: "low" };
        result.summaryMetrics.push({
          label: "Switch Cost",
          value: switchCost === null ? "—" : `${switchCost > 0 ? "+" : ""}${switchCost} ms`
        });
      }
      ctx.onComplete(result);
    }

    return {
      briefing: {
        title: `Stroop Shift · ${modeTitle}`,
        description: taskSwitch
          ? "TASK SWITCH: the rule flips every 2 trials. [MATCH: INK] = answer the color the word is printed in. [MATCH: WORD] = answer what the word says. Watch the top tag and switch rule sets on the fly."
          : ruleMode === "switch"
          ? "Watch the top rule cue carefully: respond to the INK COLOR when cyan, or the WORD MEANING when amber."
          : "Ignore what the word spells and rapidly select the INK COLOR it is printed in.",
        keys: ["1 / R = Red", "2 / B = Blue", "3 / G = Green", "4 / A = Amber"]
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
  global.NeuroPace.Drills.stroop = createStroopDrill;
})(window);
