/*
 * NEURAL TRANSFER sub-modes
 * - TransferStore: separate localStorage key so 00 INDEX / STANDARD benchmarks are never touched.
 * - Stand-alone drills for sub-modes that need their own engine:
 *     trail  -> builder | rotate | mask
 *     pulse  -> spatial2back
 *     search -> flashmap
 *   (Schulte / Decode / Stroop / Flanker sub-modes live inside their own drill files.)
 */
(function (global) {
  const TRANSFER_KEY = "neuropace_transfer_v1";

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

  function scoring() {
    return global.NeuroPace.Scoring;
  }

  // ---------------------------------------------------------------------------
  // Transfer storage (separate from neuropace_telemetry_v1)
  // ---------------------------------------------------------------------------
  const TransferStore = {
    KEY: TRANSFER_KEY,
    load() {
      try {
        const parsed = JSON.parse(localStorage.getItem(TRANSFER_KEY) || "null");
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return {
            builderLevel: Number(parsed.builderLevel) || 1,
            best: parsed.best && typeof parsed.best === "object" ? parsed.best : {}
          };
        }
      } catch {
        /* fall through */
      }
      return { builderLevel: 1, best: {} };
    },
    save(data) {
      try {
        localStorage.setItem(TRANSFER_KEY, JSON.stringify(data));
      } catch {
        /* storage full / blocked: ignore */
      }
    },
    getBuilderLevel() {
      const lvl = Math.round(this.load().builderLevel);
      return Math.min(BUILDER_MAX, Math.max(1, Number.isFinite(lvl) ? lvl : 1));
    },
    setBuilderLevel(level) {
      const data = this.load();
      data.builderLevel = Math.min(BUILDER_MAX, Math.max(1, Math.round(level)));
      this.save(data);
    },
    getBest(drill, sub) {
      return this.load().best[`${drill}:${sub}`] || null;
    },
    /** Records a finished sub-mode run; returns { entry, newBestScore, newBestHeadline }. */
    record(drill, sub, result) {
      const data = this.load();
      const key = `${drill}:${sub}`;
      const prev = data.best[key] || { runs: 0, bestScore: null, bestHeadline: null };
      const entry = { ...prev, runs: (prev.runs || 0) + 1 };
      const newBestScore = prev.bestScore === null || result.score > prev.bestScore;
      if (newBestScore) entry.bestScore = result.score;

      let newBestHeadline = false;
      const h = result.headline;
      if (h && Number.isFinite(h.value)) {
        const old = prev.bestHeadline;
        const better =
          !old || !Number.isFinite(old.value) || (h.better === "low" ? h.value < old.value : h.value > old.value);
        if (better) {
          entry.bestHeadline = { label: h.label, value: h.value, display: h.display, better: h.better };
          newBestHeadline = true;
        }
      }
      entry.last = { score: result.score, accuracy: result.accuracy, at: Date.now() };
      data.best[key] = entry;
      this.save(data);
      return { entry, newBestScore, newBestHeadline };
    },
    clear() {
      try {
        localStorage.removeItem(TRANSFER_KEY);
      } catch {
        /* ignore */
      }
    }
  };

  // ---------------------------------------------------------------------------
  // 06 SPATIAL — PROGRESSIVE BUILDER / 90° ROTATION / VISUAL MASK
  // ---------------------------------------------------------------------------
  // L1–12: position only (any click order).
  // L13–18: 7 tiles @750ms, ordered tiles grow 2 → 7 (one more numbered tile per level).
  // L19–24: fully ordered, 8 then 9 tiles @750 / 650 / 550ms.
  const BUILDER_MAX = 24;
  function builderSpec(level) {
    const l = Math.min(BUILDER_MAX, Math.max(1, level));
    if (l <= 12) {
      const tier = Math.floor((l - 1) / 3);
      return { count: 4 + ((l - 1) % 3) + tier, flash: [1000, 750, 600, 500][tier], ordered: 0 };
    }
    if (l <= 18) return { count: 7, flash: 750, ordered: l - 11 };
    const count = l <= 21 ? 8 : 9;
    return { count, flash: [750, 650, 550][(l - 19) % 3], ordered: count };
  }

  function createSpatialTransfer(ctx) {
    const S = scoring();
    const sub = ctx.options.sub;
    const isBuilder = sub === "builder";
    const isRotate = sub === "rotate";
    const isMask = sub === "mask";
    const cols = 5;
    const rows = isRotate ? 5 : 4; // rotation needs a square field
    const cellCount = cols * rows;
    const totalRounds = isBuilder ? 12 : 8;
    const subName = isBuilder ? "Progressive Builder" : isRotate ? "90° Rotation" : "Visual Mask";

    let level = isBuilder ? TransferStore.getBuilderLevel() : 0;
    const startLevel = level;
    let peakClearedLevel = 0;
    let clearStreak = 0;
    let missStreak = 0;
    let span = 4;
    let peakSpan = 0;

    let round = 0;
    let roundsCleared = 0;
    let tileHits = 0;
    let tileTargets = 0;
    let recallTimes = [];
    let shown = new Set();
    let answer = new Set();
    let picked = new Set();
    let correct = new Set(); // tiles recalled correctly (right place, and right order if numbered)
    let orderOf = new Map(); // tile idx -> required click number (1..k) on ordered levels
    let nextNum = 1;
    let wrongThisRound = 0;
    let phase = "idle";
    let recallStartedAt = 0;
    let timers = [];
    let noiseInterval = 0;
    let ended = false;

    function later(fn, ms) {
      const id = window.setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (!ended) fn();
      }, ms);
      timers.push(id);
    }

    function clearAllTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
      if (noiseInterval) {
        clearInterval(noiseInterval);
        noiseInterval = 0;
      }
    }

    function spec() {
      if (isBuilder) return builderSpec(level);
      return { count: span, flash: 750 };
    }

    ctx.setHudMeta(
      "Spatial Span",
      `Neural Transfer · ${subName}`,
      "Round",
      isBuilder ? "Level" : "Span",
      "Cleared"
    );

    function rotateCW(idx) {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      // (r, c) -> (c, n-1-r) on an n×n field
      return c * cols + (rows - 1 - r);
    }

    function updateHud() {
      const s = spec();
      ctx.setHudValues(
        `${Math.min(round + 1, totalRounds)}/${totalRounds}`,
        isBuilder ? `L${level}` : `${s.count} items`,
        `${roundsCleared}/${totalRounds}`
      );
    }

    function render(statusText) {
      const cells = Array.from({ length: cellCount }, (_, idx) => {
        return `<button class="span-cell active masked xfer-cell" data-idx="${idx}" type="button"><span></span></button>`;
      }).join("");
      ctx.arena.innerHTML = `
        <div class="span-wrap">
          <div class="span-status" id="span-status">${statusText}</div>
          <div class="span-grid xfer-grid" id="span-grid" style="grid-template-columns: repeat(${cols}, 1fr);">
            ${cells}
            <svg class="xfer-constellation" id="xfer-constellation" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none" aria-hidden="true"></svg>
          </div>
        </div>`;
      ctx.arena.querySelector("#span-grid").addEventListener("click", handleClick);
    }

    function cellEl(idx) {
      return ctx.arena.querySelector(`.xfer-cell[data-idx="${idx}"]`);
    }

    function setStatus(text) {
      const st = ctx.arena.querySelector("#span-status");
      if (st) st.textContent = text;
    }

    function startRound() {
      if (ended) return;
      const s = spec();
      const idxs = shuffle(Array.from({ length: cellCount }, (_, i) => i)).slice(0, s.count);
      shown = new Set(idxs);
      answer = isRotate ? new Set(idxs.map(rotateCW)) : new Set(idxs);
      picked = new Set();
      correct = new Set();
      orderOf = new Map();
      (s.ordered ? idxs.slice(0, s.ordered) : []).forEach((idx, i) => orderOf.set(idx, i + 1));
      nextNum = 1;
      wrongThisRound = 0;
      phase = "preview";

      const orderNote = !s.ordered ? "" : s.ordered >= s.count ? " · ALL IN ORDER" : ` · ${s.ordered} in order`;
      render(`Memorize pattern · ${s.count} tiles${orderNote} · ${s.flash}ms`);
      shown.forEach((idx) => {
        const c = cellEl(idx);
        if (c) {
          c.classList.remove("masked");
          c.classList.add("revealed");
          c.querySelector("span").textContent = orderOf.get(idx) || "■";
        }
      });
      updateHud();
      later(() => (isMask ? runMask() : beginRecall()), s.flash);
    }

    function blankAll() {
      ctx.arena.querySelectorAll(".xfer-cell").forEach((c) => {
        c.className = "span-cell active masked xfer-cell";
        c.querySelector("span").textContent = "";
      });
    }

    function runMask() {
      phase = "mask";
      blankAll();
      setStatus("▒ Visual mask · hold the pattern ▒");
      const paint = () => {
        ctx.arena.querySelectorAll(".xfer-cell").forEach((c) => {
          const on = Math.random() < 0.4;
          c.classList.toggle("xfer-noise", on);
          c.classList.toggle("xfer-noise-alt", !on && Math.random() < 0.25);
        });
      };
      paint();
      noiseInterval = window.setInterval(paint, 70);
      later(() => {
        clearInterval(noiseInterval);
        noiseInterval = 0;
        beginRecall();
      }, 1000);
    }

    function recallPrompt() {
      const n = answer.size;
      if (orderOf.size) {
        const next = nextNum <= orderOf.size ? `next: ${nextNum}` : "order ✓";
        return `Recall · numbered tiles in order (${next}) · ${picked.size}/${n}`;
      }
      return isRotate
        ? `REPRODUCE ROTATED 90° CLOCKWISE · ${picked.size}/${n}`
        : `Recall the pattern · ${picked.size}/${n}`;
    }

    function beginRecall() {
      phase = "recall";
      blankAll();
      recallStartedAt = performance.now();
      setStatus(recallPrompt());
    }

    function handleClick(e) {
      if (ended || phase !== "recall") return;
      const btn = e.target.closest(".xfer-cell");
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      if (picked.has(idx)) return;
      picked.add(idx);
      btn.classList.remove("masked");
      const num = orderOf.get(idx);
      if (answer.has(idx) && num && num !== nextNum) {
        // right place, wrong order
        wrongThisRound += 1;
        btn.classList.add("wrong");
        btn.querySelector("span").textContent = num;
        ctx.audio.miss();
      } else if (answer.has(idx)) {
        if (num) nextNum += 1;
        tileHits += 1;
        correct.add(idx);
        btn.classList.add("cleared");
        btn.querySelector("span").textContent = num || "■";
        ctx.audio.hit();
      } else {
        wrongThisRound += 1;
        btn.classList.add("wrong");
        btn.querySelector("span").textContent = "×";
        ctx.audio.miss();
      }
      setStatus(recallPrompt());
      if (picked.size >= answer.size) evaluateRound();
    }

    function evaluateRound() {
      phase = "feedback";
      tileTargets += answer.size;
      recallTimes.push(performance.now() - recallStartedAt);
      const ok = wrongThisRound === 0;
      global.NeuroPace.Storage.logAnswer(ctx, "trail", ok, performance.now() - recallStartedAt, `${isBuilder ? `L${level}, ` : ""}${answer.size} tiles`, ok ? "" : `${wrongThisRound} wrong`);
      const missed = [...answer].filter((idx) => !correct.has(idx));
      missed.forEach((idx) => {
        const c = cellEl(idx);
        if (c && !picked.has(idx)) {
          c.classList.remove("masked");
          c.classList.add("xfer-missed");
          if (orderOf.has(idx)) c.querySelector("span").textContent = orderOf.get(idx);
        }
      });
      ctx.flashArena(ok);

      const sizeBefore = answer.size;
      if (ok) {
        roundsCleared += 1;
        if (isBuilder) {
          peakClearedLevel = Math.max(peakClearedLevel, level);
          clearStreak += 1;
          missStreak = 0;
        } else {
          peakSpan = Math.max(peakSpan, span);
        }
      } else if (isBuilder) {
        missStreak += 1;
        clearStreak = 0;
      }

      let note = "";
      if (isBuilder) {
        if (clearStreak >= 3) {
          if (level < BUILDER_MAX) note = ` · LEVEL UP → L${level + 1}${level === 12 ? " · ORDER UNLOCKED" : ""}`;
          level = Math.min(BUILDER_MAX, level + 1);
          clearStreak = 0;
        } else if (missStreak >= 2) {
          if (level > 1) note = ` · LEVEL DOWN → L${level - 1}`;
          level = Math.max(1, level - 1);
          missStreak = 0;
        }
        TransferStore.setBuilderLevel(level);
      } else {
        span = ok ? Math.min(isRotate ? 8 : 9, span + 1) : Math.max(3, span - 1);
      }

      setStatus(ok ? `Pattern cleared (${sizeBefore} tiles)${note}` : `Missed ${missed.length} tile(s)${note}`);
      round += 1;
      updateHud();

      if (!ok && isBuilder && missed.length) {
        later(() => showConstellation(missed), 650);
        later(nextOrFinish, 650 + 1500);
      } else {
        later(nextOrFinish, 1000);
      }
    }

    // Constellation chunking hint: re-flash missed tiles joined by faint lines.
    function showConstellation(missed) {
      blankAll();
      setStatus(`Constellation hint · ${missed.length} missed tile(s)`);
      missed.forEach((idx) => {
        const c = cellEl(idx);
        if (c) {
          c.classList.remove("masked");
          c.classList.add("revealed", "xfer-hint");
          c.querySelector("span").textContent = orderOf.get(idx) || "■";
        }
      });
      const svg = ctx.arena.querySelector("#xfer-constellation");
      if (!svg || missed.length < 2) return;
      // numbered tiles are chained in click order; the rest by nearest neighbour,
      // so the shape reads as one chunk
      const toPt = (idx) => ({ x: (idx % cols) + 0.5, y: Math.floor(idx / cols) + 0.5 });
      const numbered = missed.filter((idx) => orderOf.has(idx)).sort((a, b) => orderOf.get(a) - orderOf.get(b));
      const pts = missed.filter((idx) => !orderOf.has(idx)).map(toPt);
      const path = numbered.length ? numbered.map(toPt) : [pts.shift()];
      while (pts.length) {
        const last = path[path.length - 1];
        let bi = 0;
        let bd = Infinity;
        pts.forEach((p, i) => {
          const d = (p.x - last.x) ** 2 + (p.y - last.y) ** 2;
          if (d < bd) {
            bd = d;
            bi = i;
          }
        });
        path.push(pts.splice(bi, 1)[0]);
      }
      svg.innerHTML = path
        .slice(1)
        .map(
          (p, i) =>
            `<line x1="${path[i].x}" y1="${path[i].y}" x2="${p.x}" y2="${p.y}" vector-effect="non-scaling-stroke" />`
        )
        .join("");
    }

    function nextOrFinish() {
      if (round >= totalRounds) finish();
      else startRound();
    }

    function finish() {
      if (ended) return;
      ended = true;
      clearAllTimers();
      const acc = tileTargets ? Math.round((tileHits / tileTargets) * 100) : 0;
      const avgRecall = recallTimes.length ? Math.round(recallTimes.reduce((a, b) => a + b, 0) / recallTimes.length) : 0;
      const capacity = isBuilder ? peakClearedLevel : peakSpan;
      const par = isBuilder ? 6 : isRotate ? 5 : 6;
      const speedScore = roundsCleared === 0 ? 0 : S.speedFromRate(capacity, par);
      const score = roundsCleared === 0 ? 0 : S.computeDomainScore({ speedScore, accuracy: acc });

      const metrics = isBuilder
        ? [
            { label: "Level", value: `L${startLevel} → L${level}` },
            { label: "Peak Cleared", value: peakClearedLevel ? `L${peakClearedLevel}` : "—" },
            { label: "Rounds Cleared", value: `${roundsCleared}/${totalRounds}` },
            { label: "Tile Accuracy", value: `${acc}%` }
          ]
        : [
            { label: "Peak Span", value: peakSpan ? `${peakSpan} tiles` : "—" },
            { label: "Rounds Cleared", value: `${roundsCleared}/${totalRounds}` },
            { label: "Tile Accuracy", value: `${acc}%` },
            { label: "Avg Recall", value: avgRecall ? `${(avgRecall / 1000).toFixed(2)}s` : "—" }
          ];

      ctx.audio.complete();
      ctx.onComplete({
        drill: "trail",
        sub,
        label: `Spatial ${subName}`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: avgRecall,
        meta: { sub, startLevel, endLevel: level, peakClearedLevel, peakSpan, roundsCleared, totalRounds },
        headline: isBuilder
          ? { label: "Level Reached", value: level, display: `L${level}`, better: "high" }
          : { label: "Peak Span", value: peakSpan, display: `${peakSpan} tiles`, better: "high" },
        summaryMetrics: metrics
      });
    }

    const briefing = isBuilder
      ? {
          title: `Spatial Span · Progressive Builder (L${startLevel})`,
          description:
            "Adaptive ladder L1–L24. A tile pattern flashes, then click every lit tile. L1–12: any order. From L13, some tiles show numbers — click those 1 → N in order (un-numbered tiles any time); each level numbers one more tile until L18 is fully ordered, then L19–24 add tiles and cut flash time. 3 clears in a row = level up, 2 misses in a row = level down. Your level is saved. Missed tiles re-flash as a joined constellation to teach chunking.",
          keys: ["Mouse / Touch Click", "12 Rounds", "Esc to Abort"]
        }
      : isRotate
      ? {
          title: "Spatial Span · 90° Rotation",
          description:
            "A pattern flashes for 750ms on a 5×5 field. Mentally rotate it 90° CLOCKWISE and click where the tiles land after rotation.",
          keys: ["Mouse / Touch Click", "8 Rounds", "Esc to Abort"]
        }
      : {
          title: "Spatial Span · Visual Mask",
          description:
            "A pattern flashes for 750ms, then 1000ms of random grid noise overwrites your visual buffer. Hold the pattern through the noise and click every tile.",
          keys: ["Mouse / Touch Click", "8 Rounds", "Esc to Abort"]
        };

    return {
      briefing,
      start() {
        startRound();
      },
      cleanup() {
        ended = true;
        clearAllTimers();
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 04 PULSE — SPATIAL 2-BACK
  // ---------------------------------------------------------------------------
  function createSpatial2Back(ctx) {
    const S = scoring();
    const N = 2;
    const totalTrials = 26; // 24 judged trials after the first N
    const stepMs = 1500;
    const litMs = 800;

    const seq = [];
    for (let i = 0; i < totalTrials; i++) {
      if (i >= N && Math.random() < 0.32) {
        seq.push({ pos: seq[i - N].pos, isTarget: true });
      } else {
        let pos = Math.floor(Math.random() * 9);
        if (i >= N) {
          while (pos === seq[i - N].pos) pos = Math.floor(Math.random() * 9);
        }
        seq.push({ pos, isTarget: false });
      }
    }

    let trialIdx = -1;
    let responded = false;
    let shownAt = 0;
    let hits = 0;
    let misses = 0;
    let falseAlarms = 0;
    let correctRejections = 0;
    let hitRts = [];
    let stepTimer = 0;
    let litTimer = 0;
    let ended = false;

    ctx.setHudMeta("Rapid Pulse", "Neural Transfer · Spatial 2-Back", "Trial", "Accuracy", "Hits / FA");

    function render() {
      ctx.arena.innerHTML = `
        <div class="pulse-wrap">
          <div class="pulse-rule-card"><span>Strike <strong>Space</strong> when the lit position matches the one from <strong>2 steps back</strong></span></div>
          <div class="xfer-nback-grid" id="xfer-nback-grid">
            ${Array.from({ length: 9 }, (_, i) => `<div class="xfer-nback-cell" data-pos="${i}"></div>`).join("")}
          </div>
          <button class="btn btn-primary pulse-action-btn" id="pulse-strike-btn" type="button">STRIKE [Space]</button>
          <div class="pulse-tempo-bar" id="xfer-nback-status">Pulse every ${stepMs} ms · N = ${N}</div>
        </div>`;
      ctx.arena.querySelector("#pulse-strike-btn").addEventListener("click", strike);
    }

    function judgePrevious() {
      if (trialIdx < N || trialIdx >= totalTrials) return;
      if (responded) return;
      global.NeuroPace.Storage.logAnswer(ctx, "pulse", !seq[trialIdx].isTarget, null, `square ${seq[trialIdx].pos + 1}`, "no strike");
      if (seq[trialIdx].isTarget) {
        misses += 1;
        ctx.flashArena(false);
      } else {
        correctRejections += 1;
      }
    }

    function step() {
      if (ended) return;
      judgePrevious();
      trialIdx += 1;
      if (trialIdx >= totalTrials) {
        finish();
        return;
      }
      responded = false;
      const cells = ctx.arena.querySelectorAll(".xfer-nback-cell");
      cells.forEach((c) => c.classList.remove("lit"));
      const cell = cells[seq[trialIdx].pos];
      if (cell) {
        void cell.offsetWidth;
        cell.classList.add("lit");
      }
      shownAt = performance.now();
      updateHud();
      litTimer = window.setTimeout(() => {
        if (!ended && cell) cell.classList.remove("lit");
      }, litMs);
      stepTimer = window.setTimeout(step, stepMs);
    }

    function strike() {
      if (ended || trialIdx < 0 || trialIdx >= totalTrials || responded) return;
      responded = true;
      const item = seq[trialIdx];
      global.NeuroPace.Storage.logAnswer(ctx, "pulse", trialIdx >= N && item.isTarget, performance.now() - shownAt, `square ${item.pos + 1}`, "strike");
      if (trialIdx >= N && item.isTarget) {
        hits += 1;
        hitRts.push(performance.now() - shownAt);
        ctx.audio.hit();
        ctx.flashArena(true);
      } else {
        falseAlarms += 1;
        ctx.audio.miss();
        ctx.flashArena(false);
      }
      updateHud();
    }

    function onKeyDown(e) {
      if (ended || global.NeuroPace.Input.shouldIgnoreKey(e)) return;
      if (e.code === "Space") {
        e.preventDefault();
        strike();
      }
    }

    function accuracyNow() {
      const judged = hits + misses + falseAlarms + correctRejections;
      return judged > 0 ? Math.round(((hits + correctRejections) / judged) * 100) : 100;
    }

    function updateHud() {
      ctx.setHudValues(`${Math.min(trialIdx + 1, totalTrials)}/${totalTrials}`, `${accuracyNow()}%`, `${hits} / ${falseAlarms}`);
      const st = ctx.arena.querySelector("#xfer-nback-status");
      if (st) st.textContent = `Hits ${hits} · Misses ${misses} · False alarms ${falseAlarms}`;
    }

    function finish() {
      if (ended) return;
      ended = true;
      clearTimeout(stepTimer);
      clearTimeout(litTimer);
      window.removeEventListener("keydown", onKeyDown);

      const targets = seq.filter((s, i) => i >= N && s.isTarget).length;
      // hits + correct rejections over all decisions (every false alarm counts against)
      const acc = accuracyNow();
      const hitRate = targets ? Math.round((hits / targets) * 100) : 100;
      const medRt = Math.round(median(hitRts));
      const speedScore = hits === 0 ? 0 : S.speedFromRt(medRt, 700, 200);
      const score = hits === 0 ? 0 : S.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      ctx.onComplete({
        drill: "pulse",
        sub: "spatial2back",
        label: "Rapid Pulse (Spatial 2-Back)",
        score,
        speedScore: Math.round(speedScore),
        accuracy: Math.min(100, acc),
        primaryMs: medRt,
        meta: { sub: "spatial2back", hits, misses, falseAlarms, correctRejections, targets },
        headline: { label: "Accuracy", value: Math.min(100, acc), display: `${Math.min(100, acc)}%`, better: "high" },
        summaryMetrics: [
          { label: "Hits", value: `${hits}/${targets} (${hitRate}%)` },
          { label: "False Alarms", value: `${falseAlarms}` },
          { label: "Accuracy", value: `${Math.min(100, acc)}%` },
          { label: "Hit Median RT", value: medRt ? `${medRt} ms` : "—" }
        ]
      });
    }

    return {
      briefing: {
        title: "Rapid Pulse · Spatial 2-Back",
        description:
          "One tile of a 3×3 grid pulses every 1.5s. Press SPACE when the lit position is the SAME as the one 2 pulses earlier. Hold a rolling 2-item spatial buffer and update it every step.",
        keys: ["Spacebar = Match", "Click Button = Match", "Esc to Abort"]
      },
      start() {
        render();
        window.addEventListener("keydown", onKeyDown);
        stepTimer = window.setTimeout(step, 300);
      },
      cleanup() {
        ended = true;
        clearTimeout(stepTimer);
        clearTimeout(litTimer);
        window.removeEventListener("keydown", onKeyDown);
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 05 SEARCH — FLASH MAP
  // ---------------------------------------------------------------------------
  const SEARCH_SHAPES = ["◆", "▲", "●", "■"];
  const SEARCH_COLORS = [
    { id: "cyan", hex: "#38bdf8", name: "Cyan" },
    { id: "amber", hex: "#fbbf24", name: "Amber" },
    { id: "emerald", hex: "#34d399", name: "Emerald" },
    { id: "rose", hex: "#fb7185", name: "Rose" }
  ];

  function createFlashMap(ctx) {
    const S = scoring();
    const size = Number(ctx.options.size) || 5;
    const cellCount = size * size;
    const totalRounds = 10;
    const studyMs = 900;
    const maxTargets = Math.min(6, Math.floor(cellCount * 0.2));

    let round = 0;
    let k = 2;
    let peakK = 0;
    let roundsCleared = 0;
    let picksTotal = 0;
    let hitsTotal = 0;
    let recallTimes = [];
    let targets = new Set();
    let nodes = new Set();
    let picked = new Set();
    let wrongThisRound = 0;
    let phase = "idle";
    let recallStartedAt = 0;
    let timers = [];
    let ended = false;

    function later(fn, ms) {
      const id = window.setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (!ended) fn();
      }, ms);
      timers.push(id);
    }

    ctx.setHudMeta("Visual Search", `${size}×${size} · Neural Transfer · Flash Map`, "Round", "Accuracy", "Targets");

    function updateHud() {
      const acc = picksTotal ? Math.round((hitsTotal / picksTotal) * 100) : 100;
      ctx.setHudValues(`${Math.min(round + 1, totalRounds)}/${totalRounds}`, `${acc}%`, `${k}`);
    }

    function startRound() {
      if (ended) return;
      const tShape = SEARCH_SHAPES[Math.floor(Math.random() * SEARCH_SHAPES.length)];
      const tColor = SEARCH_COLORS[Math.floor(Math.random() * SEARCH_COLORS.length)];
      const lureShape = shuffle(SEARCH_SHAPES.filter((s) => s !== tShape))[0];
      const lureColor = shuffle(SEARCH_COLORS.filter((c) => c.id !== tColor.id))[0];
      const itemCount = Math.max(k + 4, Math.round(cellCount * 0.48));
      const positions = shuffle(Array.from({ length: cellCount }, (_, i) => i)).slice(0, itemCount);
      targets = new Set(positions.slice(0, k));
      nodes = new Set(positions);
      picked = new Set();
      wrongThisRound = 0;

      const items = {};
      positions.forEach((pos, i) => {
        if (i < k) items[pos] = { shape: tShape, color: tColor };
        else if (i % 2 === 0) items[pos] = { shape: lureShape, color: tColor };
        else items[pos] = { shape: tShape, color: lureColor };
      });

      ctx.arena.innerHTML = `
        <div class="search-wrap">
          <div class="search-target-bar" id="xfer-map-bar">
            <span>Map every:</span>
            <span class="search-target-badge" style="color: ${tColor.hex}; border-color: ${tColor.hex}55;">
              <span class="search-target-glyph">${tShape}</span>
              <span>${tColor.name}</span>
            </span>
            <span class="tabular" id="xfer-map-status">${k} targets · ${studyMs}ms</span>
          </div>
          <div class="search-grid" id="search-grid" style="grid-template-columns: repeat(${size}, 1fr);">
            ${Array.from({ length: cellCount }, (_, idx) => {
              const it = items[idx];
              if (!it) return `<div class="search-cell xfer-empty" data-idx="${idx}"></div>`;
              return `<button class="search-cell xfer-map-item" data-idx="${idx}" type="button" style="color: ${it.color.hex}">${it.shape}</button>`;
            }).join("")}
          </div>
        </div>`;
      ctx.arena.querySelector("#search-grid").addEventListener("click", handleClick);
      phase = "study";
      updateHud();
      later(beginRecall, studyMs);
    }

    function setStatus(text) {
      const st = ctx.arena.querySelector("#xfer-map-status");
      if (st) st.textContent = text;
    }

    function beginRecall() {
      phase = "recall";
      ctx.arena.querySelectorAll(".xfer-map-item").forEach((c) => {
        c.classList.add("xfer-node");
        c.style.color = "";
        c.textContent = "○";
      });
      recallStartedAt = performance.now();
      setStatus(`Click the ${k} target locations · 0/${k}`);
    }

    function handleClick(e) {
      if (ended || phase !== "recall") return;
      const cell = e.target.closest(".xfer-map-item");
      if (!cell) return;
      const idx = Number(cell.dataset.idx);
      if (!nodes.has(idx) || picked.has(idx)) return;
      picked.add(idx);
      picksTotal += 1;
      if (targets.has(idx)) {
        hitsTotal += 1;
        cell.classList.add("xfer-hit");
        cell.textContent = "●";
        ctx.audio.hit();
      } else {
        wrongThisRound += 1;
        cell.classList.add("wrong");
        cell.textContent = "×";
        ctx.audio.miss();
      }
      setStatus(`Click the ${k} target locations · ${picked.size}/${k}`);
      updateHud();
      if (picked.size >= targets.size) evaluateRound();
    }

    function evaluateRound() {
      phase = "feedback";
      recallTimes.push(performance.now() - recallStartedAt);
      const ok = wrongThisRound === 0;
      global.NeuroPace.Storage.logAnswer(ctx, "search", ok, performance.now() - recallStartedAt, `${targets.size} targets`, ok ? "" : `${wrongThisRound} wrong`);
      targets.forEach((idx) => {
        if (!picked.has(idx)) {
          const c = ctx.arena.querySelector(`.search-cell[data-idx="${idx}"]`);
          if (c) {
            c.classList.add("xfer-missed");
            c.textContent = "●";
          }
        }
      });
      ctx.flashArena(ok);
      const before = k;
      if (ok) {
        roundsCleared += 1;
        peakK = Math.max(peakK, k);
        k = Math.min(maxTargets, k + 1);
      } else {
        k = Math.max(2, k - 1);
      }
      setStatus(ok ? `Map cleared (${before}) → next: ${k}` : `${wrongThisRound} wrong → next: ${k}`);
      round += 1;
      updateHud();
      later(() => {
        if (round >= totalRounds) finish();
        else startRound();
      }, 1000);
    }

    function finish() {
      if (ended) return;
      ended = true;
      timers.forEach((t) => clearTimeout(t));
      timers = [];
      const acc = picksTotal ? Math.round((hitsTotal / picksTotal) * 100) : 0;
      const avgRecall = recallTimes.length ? Math.round(recallTimes.reduce((a, b) => a + b, 0) / recallTimes.length) : 0;
      const speedScore = roundsCleared === 0 ? 0 : S.speedFromRate(peakK, 4);
      const score = roundsCleared === 0 ? 0 : S.computeDomainScore({ speedScore, accuracy: acc });

      ctx.audio.complete();
      ctx.onComplete({
        drill: "search",
        sub: "flashmap",
        label: `Visual Search ${size}×${size} (Flash Map)`,
        score,
        speedScore: Math.round(speedScore),
        accuracy: acc,
        primaryMs: avgRecall,
        meta: { sub: "flashmap", size, peakK, roundsCleared, totalRounds },
        headline: { label: "Peak Map Size", value: peakK, display: `${peakK} targets`, better: "high" },
        summaryMetrics: [
          { label: "Peak Map", value: peakK ? `${peakK} targets` : "—" },
          { label: "Rounds Cleared", value: `${roundsCleared}/${totalRounds}` },
          { label: "Pick Accuracy", value: `${acc}%` },
          { label: "Avg Recall", value: avgRecall ? `${(avgRecall / 1000).toFixed(2)}s` : "—" }
        ]
      });
    }

    return {
      briefing: {
        title: `Visual Search · ${size}×${size} Flash Map`,
        description: `The full field (targets + look-alike distractors) flashes for ${studyMs}ms, then every item turns into a blank node. Click the nodes where the TARGETS were. Map size adapts (2–${maxTargets}).`,
        keys: ["Mouse / Touch Click", "10 Rounds", "Esc to Abort"]
      },
      start() {
        startRound();
      },
      cleanup() {
        ended = true;
        timers.forEach((t) => clearTimeout(t));
        timers = [];
      }
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.TransferStore = TransferStore;
  global.NeuroPace.TransferDrills = {
    trail: { builder: createSpatialTransfer, rotate: createSpatialTransfer, mask: createSpatialTransfer },
    pulse: { spatial2back: createSpatial2Back },
    search: { flashmap: createFlashMap }
  };
})(window);
