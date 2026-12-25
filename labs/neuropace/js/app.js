(function (global) {
  const { Storage, Audio, Charts, Drills, Input } = global.NeuroPace;
  const TransferStore = global.NeuroPace.TransferStore;
  const TransferDrills = global.NeuroPace.TransferDrills || {};

  // NEURAL TRANSFER sub-modes per module. "standard" = untouched benchmark drill.
  const SUBMODES = {
    schulte: [["peripheral", "PERIPHERAL LOCK"], ["scramble", "DYNAMIC SCRAMBLE"]],
    symbol: [["shifting", "SHIFTING KEY"]],
    stroop: [["taskswitch", "TASK SWITCH"]],
    pulse: [["spatial2back", "SPATIAL 2-BACK"]],
    search: [["flashmap", "FLASH MAP"]],
    trail: [["builder", "PROGRESSIVE BUILDER"], ["rotate", "90° ROTATION"], ["mask", "VISUAL MASK"]],
    flanker: [["simon", "SPATIAL SIMON"]]
  };

  function subLabel(drill, sub) {
    const hit = (SUBMODES[drill] || []).find(([id]) => id === sub);
    return hit ? hit[1] : "STANDARD";
  }

  const CORE_CIRCUIT = [
    { drill: "schulte", short: "Schulte", options: { size: "5", mode: "asc" } },
    { drill: "symbol", short: "Decode", options: { duration: "45", keys: "6" } },
    { drill: "stroop", short: "Stroop", options: { trials: "30", rule: "ink" } },
    { drill: "pulse", short: "Pulse", options: { mode: "gonogo", tempo: "600" } }
  ];

  const FULL_CIRCUIT = [
    ...CORE_CIRCUIT,
    { drill: "search", short: "Search", options: { size: "5", mode: "conjunction" } },
    { drill: "trail", short: "Span", options: { flash: "750" } },
    { drill: "flanker", short: "Flanker", options: { trials: "36", dirs: "2way" } }
  ];

  const state = {
    activeView: "dashboard",
    activeDrillKey: null,
    activeDrillOptions: null,
    activeDrillInstance: null,
    drillRunning: false,
    countdownTimer: null,
    stageKeyCleanup: null,
    circuitActive: false,
    circuitTitle: "Daily Focus Circuit",
    circuitPlan: CORE_CIRCUIT,
    circuitStep: 0,
    circuitResults: [],
    circuitActiveMs: 0,
    circuitStageStartedAt: 0,
    circuitTimerInterval: null,
    feedbackTimer: null,
    showFixation: true
  };

  // DOM References
  const el = {
    app: document.getElementById("app"),
    viewDashboard: document.getElementById("view-dashboard"),
    viewStage: document.getElementById("view-stage"),
    navPills: document.querySelectorAll(".nav-pill"),
    brandHome: document.getElementById("brand-home"),
    toggleSound: document.getElementById("toggle-sound"),
    soundIcon: document.getElementById("sound-icon"),
    toggleFixation: document.getElementById("toggle-fixation"),
    startCircuitBtn: document.getElementById("start-circuit-btn"),
    startGauntletBtn: document.getElementById("start-gauntlet-btn"),
    dailyStatusText: document.getElementById("daily-status-text"),
    overallIndexScore: document.getElementById("overall-index-score"),
    overallIndexDelta: document.getElementById("overall-index-delta"),
    indexSampleCount: document.getElementById("index-sample-count"),
    matrixContainer: document.getElementById("matrix-chart-container"),
    trendContainer: document.getElementById("trend-chart-container"),
    historyList: document.getElementById("history-list"),
    storageFeedback: document.getElementById("storage-feedback"),
    importFileInput: document.getElementById("import-file-input"),
    importDataBtn: document.getElementById("import-data-btn"),
    exportDataBtn: document.getElementById("export-data-btn"),
    metaExportBtn: document.getElementById("meta-export-btn"),
    metaTotalRuns: document.getElementById("meta-total-runs"),
    metaQuota: document.getElementById("meta-quota"),
    metaCalibrated: document.getElementById("meta-calibrated"),
    resetDataBtn: document.getElementById("reset-data-btn"),
    circuitBanner: document.getElementById("circuit-banner"),
    circuitBannerTitle: document.querySelector("#circuit-banner .circuit-banner-title"),
    circuitTimer: document.getElementById("circuit-timer"),
    circuitStepsContainer: document.getElementById("circuit-steps-indicator"),
    stageBackBtn: document.getElementById("stage-back-btn"),
    stageRestartBtn: document.getElementById("stage-restart-btn"),
    stageDrillTitle: document.getElementById("stage-drill-title"),
    stageDrillSubtitle: document.getElementById("stage-drill-subtitle"),
    hudStat1Label: document.getElementById("hud-stat1-label"),
    hudStat1Val: document.getElementById("hud-stat1-val"),
    hudStat2Label: document.getElementById("hud-stat2-label"),
    hudStat2Val: document.getElementById("hud-stat2-val"),
    hudStat3Label: document.getElementById("hud-stat3-label"),
    hudStat3Val: document.getElementById("hud-stat3-val"),
    stageArena: document.getElementById("stage-arena"),
    submodeBar: document.getElementById("submode-bar"),
    indexTrendContainer: document.getElementById("index-trend-container"),
    weakestContainer: document.getElementById("weakest-link-container")
  };

  const DOMAIN_NAMES = {
    schulte: { code: "01", name: "SCANNING", drill: "SCHULTE" },
    symbol: { code: "02", name: "ENCODING", drill: "DECODE" },
    stroop: { code: "03", name: "INHIBITION", drill: "STROOP" },
    pulse: { code: "04", name: "VIGILANCE", drill: "PULSE" },
    search: { code: "05", name: "SEARCH", drill: "SEARCH" },
    trail: { code: "06", name: "SPATIAL", drill: "SPATIAL" },
    flanker: { code: "07", name: "FLANKER", drill: "FLANKER" }
  };
  // NEURAL TRANSFER mode that best targets each domain's weakness
  const WEAK_TRANSFER = {
    schulte: "peripheral",
    symbol: "shifting",
    stroop: "taskswitch",
    pulse: "spatial2back",
    search: "flashmap",
    trail: "builder",
    flanker: "simon"
  };

  function renderWeakestLink(summary, sessions) {
    const box = el.weakestContainer;
    if (!box) return;
    const calibrated = Storage.VALID_DRILLS.filter((d) => summary.domains[d].avgScore !== null);
    const unmeasured = Storage.VALID_DRILLS.filter((d) => summary.domains[d].avgScore === null);
    const label = (d) => `${DOMAIN_NAMES[d].code} ${DOMAIN_NAMES[d].name}`;

    if (calibrated.length < 2) {
      const next = unmeasured[0];
      box.innerHTML = `
        <div class="weak-wrap">
          <div class="weak-limiter tabular">NEED 2+ CALIBRATED DOMAINS TO RANK · ${calibrated.length}/7 DONE</div>
          ${
            next
              ? `<div class="weak-actions"><button class="btn btn-secondary btn-sm" type="button" data-weak-drill="${next}">CALIBRATE ${label(next)}</button></div>`
              : ""
          }
        </div>`;
      return;
    }

    const ranked = calibrated.slice().sort((a, b) => {
      const da = summary.domains[a];
      const db = summary.domains[b];
      return da.avgScore - db.avgScore || da.count - db.count;
    });
    const weakest = ranked[0];
    const info = summary.domains[weakest];
    const recent = sessions.filter((s) => s.drill === weakest).slice(-5);
    const avgSpeed = Math.round(recent.reduce((a, s) => a + (s.speedScore ?? s.score ?? 0), 0) / recent.length);
    const avgAcc = info.avgAccuracy ?? 100;
    const gap = info.avgScore - summary.overallIndex;
    const last = recent[recent.length - 1];

    let limiter;
    if (avgAcc < 85) {
      limiter = { tag: "ACCURACY-LIMITED", text: `${avgAcc}% accuracy is gating the score. Slow down a little and cut errors.` };
    } else if (avgSpeed < 70) {
      limiter = { tag: "SPEED-LIMITED", text: `Accuracy is solid (${avgAcc}%), speed score ${avgSpeed}. Push the pace.` };
    } else {
      limiter = { tag: "NEAR PAR", text: `Speed ${avgSpeed} · accuracy ${avgAcc}%. It just needs more reps.` };
    }

    const runnersUp = ranked
      .slice(1, 3)
      .map((d) => {
        const v = summary.domains[d].avgScore;
        return `
          <div class="weak-row">
            <div class="domain-bar-label"><span>${label(d)}</span><span class="tabular">${v}</span></div>
            <div class="bar-track"><div class="bar-fill weak-fill-dim" style="width: ${v}%"></div></div>
          </div>`;
      })
      .join("");

    const sub = WEAK_TRANSFER[weakest];
    const subName = (SUBMODES[weakest].find(([id]) => id === sub) || [sub, sub])[1];

    box.innerHTML = `
      <div class="weak-wrap">
        <div class="weak-head">
          <div>
            <div class="weak-code">${label(weakest)}</div>
            <div class="weak-sub tabular">${gap <= 0 ? "" : "+"}${gap} VS INDEX · ${info.count} RUN${info.count === 1 ? "" : "S"} · LAST ${last ? last.score : "—"}</div>
          </div>
          <div class="weak-score tabular">${info.avgScore}</div>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width: ${info.avgScore}%"></div></div>
        <div class="weak-limiter tabular"><strong>${limiter.tag}</strong> · ${limiter.text}</div>
        ${runnersUp ? `<div class="weak-next"><div class="weak-next-label tabular">NEXT WEAKEST</div>${runnersUp}</div>` : ""}
        ${unmeasured.length ? `<div class="weak-note tabular">UNMEASURED: ${unmeasured.map(label).join(" · ")}</div>` : ""}
        <div class="weak-actions">
          <button class="btn btn-primary btn-sm" type="button" data-weak-drill="${weakest}">RUN ${DOMAIN_NAMES[weakest].code} STANDARD</button>
          <button class="btn btn-secondary btn-sm" type="button" data-weak-drill="${weakest}" data-weak-sub="${sub}">TRANSFER: ${subName}</button>
        </div>
      </div>`;
  }

  function renderSubmodeBar(drillName, activeSub) {
    const bar = el.submodeBar;
    if (!bar) return;
    const subs = SUBMODES[drillName];
    // Circuits are benchmark runs: always STANDARD, no selector.
    if (!subs || state.circuitActive) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }
    const all = [["standard", "STANDARD"], ...subs];
    bar.classList.remove("hidden");
    bar.innerHTML =
      `<span class="submode-label">NEURAL TRANSFER</span>` +
      all
        .map(
          ([id, label]) =>
            `<button type="button" class="submode-pill${id === activeSub ? " active" : ""}" data-sub="${id}" aria-pressed="${id === activeSub}">${label}</button>`
        )
        .join("");
  }

  function init() {
    const data = Storage.loadData();
    Audio.setEnabled(data.settings.sound);
    state.showFixation = data.settings.fixation;
    syncSettingsUI();
    renderDashboard();
    bindEvents();
  }

  function syncSettingsUI() {
    const soundOn = Audio.isEnabled();
    el.toggleSound.setAttribute("aria-pressed", String(soundOn));
    el.soundIcon.textContent = soundOn ? "🔊" : "🔇";
    el.toggleFixation.setAttribute("aria-pressed", String(state.showFixation));
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function showStorageFeedback(message, isError = false) {
    if (!el.storageFeedback) return;
    if (state.feedbackTimer) clearTimeout(state.feedbackTimer);
    el.storageFeedback.textContent = message;
    el.storageFeedback.className = `storage-feedback ${isError ? "err" : "ok"}`;
    state.feedbackTimer = window.setTimeout(() => {
      el.storageFeedback.classList.add("hidden");
    }, 5000);
  }

  function bindEvents() {
    el.brandHome.addEventListener("click", () => exitToDashboard());
    el.brandHome.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        exitToDashboard();
      }
    });

    el.navPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const target = pill.dataset.view;
        if (target === "dashboard") {
          exitToDashboard();
        } else {
          resetCircuitState();
          launchSingleDrill(target, readCardOptions(target));
        }
      });
    });

    document.querySelectorAll(".launch-drill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const drill = btn.dataset.drill;
        resetCircuitState();
        launchSingleDrill(drill, readCardOptions(drill));
      });
    });

    el.startCircuitBtn.addEventListener("click", () => startCircuit(CORE_CIRCUIT, "Daily Focus Circuit"));
    el.startGauntletBtn.addEventListener("click", () => startCircuit(FULL_CIRCUIT, "7-Drill Full Gauntlet"));
    el.stageBackBtn.addEventListener("click", exitToDashboard);
    el.stageRestartBtn.addEventListener("click", restartCurrentStage);

    if (el.weakestContainer) {
      el.weakestContainer.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-weak-drill]");
        if (!btn) return;
        const drill = btn.dataset.weakDrill;
        const opts = readCardOptions(drill);
        if (btn.dataset.weakSub) opts.sub = btn.dataset.weakSub;
        resetCircuitState();
        launchSingleDrill(drill, opts);
      });
    }

    if (el.submodeBar) {
      el.submodeBar.addEventListener("click", (e) => {
        const pill = e.target.closest(".submode-pill");
        if (!pill || !state.activeDrillKey || state.circuitActive) return;
        pill.blur(); // keep Enter / Space for the drill, not the pill
        const next = { ...(state.activeDrillOptions || {}) };
        if (pill.dataset.sub === "standard") delete next.sub;
        else next.sub = pill.dataset.sub;
        launchSingleDrill(state.activeDrillKey, next);
      });
    }

    el.toggleSound.addEventListener("click", () => {
      const next = !Audio.isEnabled();
      Audio.setEnabled(next);
      Storage.updateSettings({ sound: next });
      syncSettingsUI();
      if (next) Audio.tick();
    });

    el.toggleFixation.addEventListener("click", () => {
      state.showFixation = !state.showFixation;
      Storage.updateSettings({ fixation: state.showFixation });
      syncSettingsUI();
    });

    el.exportDataBtn.addEventListener("click", triggerExport);
    if (el.metaExportBtn) el.metaExportBtn.addEventListener("click", triggerExport);

    function triggerExport() {
      const payload = Storage.exportPayload();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `neuropace-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showStorageFeedback(`Exported ${payload.sessions.length} session(s) with schema v${Storage.SCHEMA_VERSION}.`);
    }

    el.importDataBtn.addEventListener("click", () => {
      el.importFileInput.value = "";
      el.importFileInput.click();
    });

    el.importFileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = Storage.validateAndImport(String(reader.result || ""), "merge");
        if (!res.ok) {
          showStorageFeedback(`Import rejected: ${res.error}`, true);
          return;
        }
        const refreshed = Storage.loadData();
        Audio.setEnabled(refreshed.settings.sound);
        state.showFixation = refreshed.settings.fixation;
        syncSettingsUI();
        renderDashboard();
        showStorageFeedback(`Imported ${res.importedCount} new session(s) (${res.totalCount} total stored).`);
      };
      reader.onerror = () => showStorageFeedback("Failed to read selected file.", true);
      reader.readAsText(file);
    });

    el.resetDataBtn.addEventListener("click", () => {
      if (!window.confirm("Clear all locally saved NeuroPace sessions and answers?")) return;
      Storage.clearAll();
      if (TransferStore) TransferStore.clear();
      renderDashboard();
      showStorageFeedback("All local telemetry cleared.");
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.activeView === "stage" && !e.repeat) {
        e.preventDefault();
        exitToDashboard();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.activeView === "stage" && state.drillRunning) {
        handleVisibilityPause();
      }
    });
  }

  function readCardOptions(drill) {
    if (drill === "schulte") {
      return {
        size: document.getElementById("opt-schulte-size").value,
        mode: document.getElementById("opt-schulte-mode").value
      };
    }
    if (drill === "symbol") {
      return {
        duration: document.getElementById("opt-symbol-duration").value,
        keys: document.getElementById("opt-symbol-keys").value
      };
    }
    if (drill === "stroop") {
      return {
        trials: document.getElementById("opt-stroop-trials").value,
        rule: document.getElementById("opt-stroop-rule").value
      };
    }
    if (drill === "pulse") {
      return {
        mode: document.getElementById("opt-pulse-mode").value,
        tempo: document.getElementById("opt-pulse-tempo").value
      };
    }
    if (drill === "search") {
      return {
        size: document.getElementById("opt-search-size").value,
        mode: document.getElementById("opt-search-mode").value
      };
    }
    if (drill === "trail") {
      return {
        flash: document.getElementById("opt-trail-flash").value
      };
    }
    if (drill === "flanker") {
      return {
        trials: document.getElementById("opt-flanker-trials").value,
        dirs: document.getElementById("opt-flanker-dirs").value
      };
    }
    return {};
  }

  function setActiveNav(viewKey) {
    el.navPills.forEach((p) => {
      p.classList.toggle("active", p.dataset.view === viewKey);
    });
  }

  function showView(name) {
    state.activeView = name;
    el.viewDashboard.classList.toggle("active", name === "dashboard");
    el.viewStage.classList.toggle("active", name === "stage");
  }

  function clearStageKeyListener() {
    if (typeof state.stageKeyCleanup === "function") {
      state.stageKeyCleanup();
      state.stageKeyCleanup = null;
    }
  }

  function stopCircuitTimer() {
    if (state.circuitTimerInterval) {
      clearInterval(state.circuitTimerInterval);
      state.circuitTimerInterval = null;
    }
  }

  function startCircuitStageTimer() {
    stopCircuitTimer();
    state.circuitStageStartedAt = performance.now();
    updateCircuitTimerDisplay();
    state.circuitTimerInterval = window.setInterval(updateCircuitTimerDisplay, 250);
  }

  function pauseCircuitStageTimer() {
    if (state.circuitStageStartedAt > 0) {
      state.circuitActiveMs += performance.now() - state.circuitStageStartedAt;
      state.circuitStageStartedAt = 0;
    }
    stopCircuitTimer();
    updateCircuitTimerDisplay();
  }

  function updateCircuitTimerDisplay() {
    if (!el.circuitTimer) return;
    const runningSlice = state.circuitStageStartedAt > 0 ? performance.now() - state.circuitStageStartedAt : 0;
    el.circuitTimer.textContent = formatDuration(state.circuitActiveMs + runningSlice);
  }

  function cleanupActiveDrill() {
    state.drillRunning = false;
    clearStageKeyListener();
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }
    if (state.activeDrillInstance && typeof state.activeDrillInstance.cleanup === "function") {
      state.activeDrillInstance.cleanup();
    }
    state.activeDrillInstance = null;
    pauseCircuitStageTimer();
    el.app.classList.remove("focus-mode");
  }

  function resetCircuitState() {
    state.circuitActive = false;
    state.circuitStep = 0;
    state.circuitResults = [];
    state.circuitActiveMs = 0;
    state.circuitStageStartedAt = 0;
    stopCircuitTimer();
  }

  function exitToDashboard() {
    cleanupActiveDrill();
    resetCircuitState();
    setActiveNav("dashboard");
    showView("dashboard");
    renderDashboard();
  }

  function restartCurrentStage() {
    if (!state.activeDrillKey) return;
    launchSingleDrill(state.activeDrillKey, state.activeDrillOptions || {});
  }

  function handleVisibilityPause() {
    cleanupActiveDrill();
    el.stageArena.innerHTML = `
      <div class="briefing-box">
        <div class="eyebrow" style="color: var(--amber)">Focus Interrupted</div>
        <h3>Tab Switched Mid-Drill</h3>
        <p>Reaction-time telemetry is paused whenever you leave the tab so scores stay accurate.</p>
        <div class="summary-actions">
          <button class="btn btn-primary" id="resume-restart-btn">Restart Stage [Enter]</button>
          <button class="btn btn-secondary" id="abort-paused-btn">Exit to Lab Hub</button>
        </div>
      </div>
    `;
    const onKey = (e) => {
      if (Input.shouldIgnoreKey(e)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        restartCurrentStage();
      }
    };
    window.addEventListener("keydown", onKey);
    state.stageKeyCleanup = () => window.removeEventListener("keydown", onKey);
    document.getElementById("resume-restart-btn").addEventListener("click", restartCurrentStage);
    document.getElementById("abort-paused-btn").addEventListener("click", exitToDashboard);
  }

  function startCircuit(plan, title) {
    resetCircuitState();
    state.circuitActive = true;
    state.circuitPlan = plan;
    state.circuitTitle = title;
    const first = state.circuitPlan[0];
    launchSingleDrill(first.drill, first.options);
  }

  function updateCircuitBanner() {
    if (!state.circuitActive) {
      el.circuitBanner.classList.add("hidden");
      return;
    }
    el.circuitBanner.classList.remove("hidden");
    el.circuitBannerTitle.textContent = `${state.circuitTitle} · ${state.circuitStep + 1}/${state.circuitPlan.length}`;
    updateCircuitTimerDisplay();
    el.circuitStepsContainer.innerHTML = state.circuitPlan
      .map((step, idx) => {
        const cls = idx < state.circuitStep ? "done" : idx === state.circuitStep ? "active" : "";
        return `<span class="c-step ${cls}">${idx + 1}. ${step.short}</span>`;
      })
      .join("");
  }

  function flashArena(isHit) {
    el.stageArena.classList.remove("flash-hit", "flash-miss");
    void el.stageArena.offsetWidth;
    el.stageArena.classList.add(isHit ? "flash-hit" : "flash-miss");
    window.setTimeout(() => {
      el.stageArena.classList.remove("flash-hit", "flash-miss");
    }, 180);
  }

  function launchSingleDrill(drillName, options) {
    cleanupActiveDrill();
    state.activeDrillKey = drillName;
    state.activeDrillOptions = { ...(options || {}) };
    // Sub-modes only for single runs; circuits stay STANDARD benchmarks.
    if (state.circuitActive || !state.activeDrillOptions.sub || state.activeDrillOptions.sub === "standard") {
      delete state.activeDrillOptions.sub;
    }
    const activeSub = state.activeDrillOptions.sub || "standard";
    setActiveNav(drillName);
    showView("stage");
    updateCircuitBanner();
    renderSubmodeBar(drillName, activeSub);

    const transferFactory = activeSub !== "standard" && TransferDrills[drillName] && TransferDrills[drillName][activeSub];
    const factory = transferFactory || Drills[drillName];
    if (!factory) return;

    let completed = false;
    const drillContext = {
      arena: el.stageArena,
      options: state.activeDrillOptions,
      audio: Audio,
      showFixation: state.showFixation,
      flashArena,
      setHudMeta(title, subtitle, l1, l2, l3) {
        el.stageDrillTitle.textContent = title;
        el.stageDrillSubtitle.textContent = subtitle;
        el.hudStat1Label.textContent = l1;
        el.hudStat2Label.textContent = l2;
        el.hudStat3Label.textContent = l3;
        el.hudStat1Val.textContent = "—";
        el.hudStat2Val.textContent = "100%";
        el.hudStat3Val.textContent = "—";
      },
      setHudValues(v1, v2, v3) {
        el.hudStat1Val.textContent = v1;
        el.hudStat2Val.textContent = v2;
        el.hudStat3Val.textContent = v3;
      },
      onComplete(result) {
        if (completed) return;
        completed = true;
        state.drillRunning = false;
        pauseCircuitStageTimer();
        el.app.classList.remove("focus-mode");

        // NEURAL TRANSFER runs never touch the benchmark log / 00 INDEX.
        if (activeSub !== "standard") {
          const rec = TransferStore
            ? TransferStore.record(drillName, activeSub, result)
            : { entry: null, newBestScore: false, newBestHeadline: false };
          renderTransferSummary(result, rec, drillName, state.activeDrillOptions, activeSub);
          return;
        }

        const saved = Storage.addSession(result);
        if (state.circuitActive) {
          state.circuitResults.push(saved);
          handleCircuitStepDone(saved);
        } else {
          renderDrillSummary(saved, drillName, state.activeDrillOptions);
        }
      }
    };

    const instance = factory(drillContext);
    state.activeDrillInstance = instance;
    renderBriefing(instance);
  }

  function renderBriefing(instance) {
    const b = instance.briefing;
    el.stageArena.innerHTML = `
      <div class="briefing-box">
        <div class="eyebrow">${state.circuitActive ? `Circuit Stage ${state.circuitStep + 1} of ${state.circuitPlan.length}` : "Protocol Briefing"}</div>
        <h3>${b.title}</h3>
        <p>${b.description}</p>
        <div class="key-hints">
          ${b.keys.map((k) => `<span class="kbd">${k}</span>`).join("")}
        </div>
        <button class="btn btn-primary btn-lg" id="begin-countdown-btn">Start Drill [Enter]</button>
      </div>
    `;

    const startBtn = document.getElementById("begin-countdown-btn");
    const triggerStart = () => {
      clearStageKeyListener();
      runCountdown(() => {
        if (state.activeDrillInstance !== instance) return;
        Input.blurActiveElement();
        el.app.classList.add("focus-mode");
        state.drillRunning = true;
        if (state.circuitActive) startCircuitStageTimer();
        instance.start();
      });
    };

    const enterHandler = (e) => {
      if (Input.shouldIgnoreKey(e)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        triggerStart();
      }
    };

    startBtn.addEventListener("click", triggerStart);
    window.addEventListener("keydown", enterHandler);
    state.stageKeyCleanup = () => window.removeEventListener("keydown", enterHandler);
  }

  function runCountdown(onReady) {
    let count = 3;
    const draw = () => {
      el.stageArena.innerHTML = `<div class="countdown-num">${count}</div>`;
      Audio.countdown();
    };
    draw();
    state.countdownTimer = window.setInterval(() => {
      count -= 1;
      if (count <= 0) {
        clearInterval(state.countdownTimer);
        state.countdownTimer = null;
        Audio.go();
        onReady();
      } else {
        draw();
      }
    }, 600);
  }

  function renderDrillSummary(record, drillName, options) {
    const metricsHtml = (record.summaryMetrics || [])
      .map(
        (m) => `
        <div class="summary-metric">
          <div class="m-label">${m.label}</div>
          <div class="m-value">${m.value}</div>
        </div>`
      )
      .join("");

    el.stageArena.innerHTML = `
      <div class="summary-box">
        <div class="summary-head">
          <div class="eyebrow">Session Complete</div>
          <h3>Index Score: <span class="tabular" style="color: var(--cyan)">${record.score}</span> / 100</h3>
          <p>${record.label}</p>
        </div>
        <div class="summary-grid">${metricsHtml}</div>
        <div class="summary-actions">
          <button class="btn btn-primary" id="retry-drill-btn">Run Again [Enter]</button>
          <button class="btn btn-secondary" id="back-hub-btn">Back to Lab Hub</button>
        </div>
      </div>
    `;

    const rerun = () => {
      clearStageKeyListener();
      launchSingleDrill(drillName, options);
    };
    const onKey = (e) => {
      if (Input.shouldIgnoreKey(e)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        rerun();
      }
    };
    window.addEventListener("keydown", onKey);
    state.stageKeyCleanup = () => window.removeEventListener("keydown", onKey);

    document.getElementById("retry-drill-btn").addEventListener("click", rerun);
    document.getElementById("back-hub-btn").addEventListener("click", exitToDashboard);
  }

  function renderTransferSummary(result, rec, drillName, options, sub) {
    const entry = rec.entry || {};
    const metricsHtml = (result.summaryMetrics || [])
      .map(
        (m) => `
        <div class="summary-metric">
          <div class="m-label">${m.label}</div>
          <div class="m-value">${m.value}</div>
        </div>`
      )
      .join("");
    const bestH = entry.bestHeadline;
    const bestLine = [
      entry.bestScore !== undefined && entry.bestScore !== null
        ? `BEST SCORE ${entry.bestScore}${rec.newBestScore && entry.runs > 1 ? " ▲ NEW" : ""}`
        : "",
      bestH ? `BEST ${bestH.label.toUpperCase()} ${bestH.display}${rec.newBestHeadline && entry.runs > 1 ? " ▲ NEW" : ""}` : "",
      `RUNS ${entry.runs || 1}`
    ]
      .filter(Boolean)
      .join(" · ");

    el.stageArena.innerHTML = `
      <div class="summary-box">
        <div class="summary-head">
          <div class="eyebrow">Neural Transfer · ${subLabel(drillName, sub)} · Complete</div>
          <h3>Transfer Score: <span class="tabular" style="color: var(--cyan)">${result.score}</span> / 100</h3>
          <p>${result.label} · ${result.accuracy}% accuracy</p>
          <p class="xfer-best-line tabular">${bestLine}</p>
          <p class="xfer-note tabular">Saved separately · Not counted in 00 index</p>
        </div>
        <div class="summary-grid${(result.summaryMetrics || []).length === 4 ? " xfer-grid-4" : ""}">${metricsHtml}</div>
        <div class="summary-actions">
          <button class="btn btn-primary" id="retry-drill-btn">Run Again [Enter]</button>
          <button class="btn btn-secondary" id="back-hub-btn">Back to Lab Hub</button>
        </div>
      </div>
    `;

    const rerun = () => {
      clearStageKeyListener();
      launchSingleDrill(drillName, options);
    };
    const onKey = (e) => {
      if (Input.shouldIgnoreKey(e)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        rerun();
      }
    };
    window.addEventListener("keydown", onKey);
    state.stageKeyCleanup = () => window.removeEventListener("keydown", onKey);
    document.getElementById("retry-drill-btn").addEventListener("click", rerun);
    document.getElementById("back-hub-btn").addEventListener("click", exitToDashboard);
  }

  function handleCircuitStepDone(saved) {
    const isLast = state.circuitStep >= state.circuitPlan.length - 1;
    if (isLast) {
      const completedTitle = state.circuitTitle;
      const completedResults = state.circuitResults.slice();
      const totalActiveMs = state.circuitActiveMs;
      resetCircuitState();
      updateCircuitBanner();
      renderCircuitComplete(completedTitle, completedResults, totalActiveMs);
      return;
    }

    const nextIdx = state.circuitStep + 1;
    const nextPlan = state.circuitPlan[nextIdx];
    const runningComposite = Math.round(
      state.circuitResults.reduce((acc, r) => acc + r.score, 0) / state.circuitResults.length
    );

    el.stageArena.innerHTML = `
      <div class="summary-box">
        <div class="summary-head">
          <div class="eyebrow">Stage ${state.circuitStep + 1} of ${state.circuitPlan.length} Complete</div>
          <h3>Stage Score: <span class="tabular" style="color: var(--cyan)">${saved.score}</span> / 100</h3>
          <p>${saved.label} · ${saved.accuracy}% accuracy · Running Avg: ${runningComposite} pts</p>
        </div>
        <div class="summary-actions">
          <button class="btn btn-primary btn-lg" id="next-circuit-stage">Continue to Stage ${nextIdx + 1}: ${nextPlan.short} [Enter] →</button>
          <button class="btn btn-ghost" id="abort-circuit-btn">End Circuit</button>
        </div>
      </div>
    `;

    const advance = () => {
      clearStageKeyListener();
      state.circuitStep = nextIdx;
      launchSingleDrill(nextPlan.drill, nextPlan.options);
    };

    const onKey = (e) => {
      if (Input.shouldIgnoreKey(e)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    state.stageKeyCleanup = () => window.removeEventListener("keydown", onKey);

    document.getElementById("next-circuit-stage").addEventListener("click", advance);
    document.getElementById("abort-circuit-btn").addEventListener("click", exitToDashboard);
  }

  function renderCircuitComplete(title, results, totalActiveMs) {
    const avgScore = Math.round(
      results.reduce((acc, r) => acc + r.score, 0) / Math.max(1, results.length)
    );
    const avgAcc = Math.round(
      results.reduce((acc, r) => acc + r.accuracy, 0) / Math.max(1, results.length)
    );
    const topStage = results.slice().sort((a, b) => b.score - a.score)[0];

    el.stageArena.innerHTML = `
      <div class="summary-box">
        <div class="summary-head">
          <div class="eyebrow" style="color: var(--emerald)">${title} Complete</div>
          <h3>Composite Score: <span class="tabular" style="color: var(--cyan)">${avgScore}</span> / 100</h3>
          <p>${results.length} domains · ${avgAcc}% avg accuracy · Active time ${formatDuration(totalActiveMs)}${topStage ? ` · Peak: ${topStage.label.split(" (")[0]}` : ""}</p>
        </div>
        <div class="summary-grid" style="grid-template-columns: repeat(2, 1fr);">
          ${results
            .map(
              (r) => `
              <div class="summary-metric">
                <div class="m-label">${r.label}</div>
                <div class="m-value">${r.score} pts · ${r.accuracy}%</div>
              </div>`
            )
            .join("")}
        </div>
        <div class="summary-actions">
          <button class="btn btn-primary" id="circuit-hub-btn">Return to Dashboard [Enter]</button>
        </div>
      </div>
    `;

    const onKey = (e) => {
      if (Input.shouldIgnoreKey(e)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        exitToDashboard();
      }
    };
    window.addEventListener("keydown", onKey);
    state.stageKeyCleanup = () => window.removeEventListener("keydown", onKey);
    document.getElementById("circuit-hub-btn").addEventListener("click", exitToDashboard);
  }

  function renderDashboard() {
    const data = Storage.loadData();
    const sessions = data.sessions;
    const summary = Storage.getDomainSummaries(sessions);
    const todayCount = Storage.getTodayCount(sessions);

    el.dailyStatusText.textContent = `TODAY: ${todayCount}/4 · ${todayCount >= 4 ? "QUOTA MET" : "STANDBY"}`;

    el.indexSampleCount.textContent = `RUNS: ${summary.totalRuns} · DOM: ${summary.calibratedCount}/${summary.totalDomains}`;
    if (el.metaTotalRuns) el.metaTotalRuns.textContent = `${summary.totalRuns}`;
    if (el.metaQuota) el.metaQuota.textContent = `${todayCount}/4 · ${todayCount >= 4 ? "QUOTA MET" : "STANDBY"}`;
    if (el.metaCalibrated) el.metaCalibrated.textContent = `${summary.calibratedCount}/${summary.totalDomains} DOMAINS`;
    el.overallIndexScore.textContent = summary.overallIndex !== null ? summary.overallIndex : "—";

    if (summary.overallIndex !== null) {
      const label =
        summary.overallIndex >= 85
          ? "STATUS: PEAK"
          : summary.overallIndex >= 70
          ? "STATUS: OPTIMAL"
          : "STATUS: CALIBRATED";
      el.overallIndexDelta.textContent = label;
    } else {
      el.overallIndexDelta.textContent = "STATUS: UNCALIBRATED";
    }

    for (const d of Storage.VALID_DRILLS) {
      const info = summary.domains[d];
      const scoreEl = document.getElementById(`score-${d}`);
      const fillEl = document.getElementById(`fill-${d}`);
      const bestEl = document.getElementById(`best-${d}`);

      if (scoreEl) scoreEl.textContent = info.avgScore !== null ? `${info.avgScore}` : "—";
      if (fillEl) fillEl.style.width = `${info.avgScore ?? 0}%`;
      if (bestEl) bestEl.textContent = `BEST: ${info.bestText}`;
    }

    Charts.renderMatrixChart(el.matrixContainer, summary);
    Charts.renderTrendChart(el.trendContainer, sessions);
    if (Charts.renderIndexTrendChart) {
      Charts.renderIndexTrendChart(el.indexTrendContainer, sessions, Storage.getDomainSummaries);
    }
    renderWeakestLink(summary, sessions);
    renderHistory(sessions);
  }

  function renderHistory(sessions) {
    if (!sessions.length) {
      el.historyList.innerHTML = `<div class="empty-state">No sessions recorded</div>`;
      return;
    }

    const latest = sessions.slice(-12).reverse();
    el.historyList.innerHTML = latest
      .map((s) => {
        const dt = new Date(s.timestamp);
        const timeStr = dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const dateStr = dt.toLocaleDateString([], { month: "short", day: "numeric" });
        return `
          <div class="history-row">
            <div class="history-main">
              <span class="history-title">${s.label}</span>
              <span class="history-meta">${dateStr} · ${timeStr}</span>
            </div>
            <div class="history-metrics tabular">
              <div class="history-score">${s.score} pts</div>
              <div class="history-meta">${s.accuracy}% acc</div>
            </div>
          </div>`;
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
