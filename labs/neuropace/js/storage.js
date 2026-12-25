(function (global) {
  const STORAGE_KEY = "neuropace_telemetry_v1";
  const SCHEMA_ID = "neuropace.telemetry";
  const SCHEMA_VERSION = 1;
  const VALID_DRILLS = ["schulte", "symbol", "stroop", "pulse", "search", "trail", "flanker"];

  const DEFAULT_DATA = {
    settings: {
      sound: true,
      fixation: true
    },
    sessions: []
  };

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function isPlainObject(val) {
    return Boolean(val) && typeof val === "object" && !Array.isArray(val);
  }

  // Unified cognitive scoring & normalization across all 7 drills
  const Scoring = {
    clamp,

    /**
     * Smooth asymptotic speed score (0-100) from reaction/completion time.
     * At rtMs === parMs -> ~78. Faster approaches 100; slower scales smoothly down.
     */
    speedFromRt(rtMs, parMs, floorMs = 150) {
      if (!Number.isFinite(rtMs) || rtMs <= 0) return 0;
      const effective = Math.max(floorMs, rtMs);
      const ratio = parMs / effective;
      // Smooth saturation curve: ratio 1.0 -> 78, ratio 1.5 -> ~92, ratio 0.5 -> ~45
      const score = 100 * (1 - Math.exp(-1.51 * ratio));
      return clamp(score, 0, 100);
    },

    /**
     * Smooth asymptotic speed score (0-100) from throughput (items/min).
     * At rate === parRate -> ~78.
     */
    speedFromRate(rate, parRate) {
      if (!Number.isFinite(rate) || rate <= 0) return 0;
      const ratio = rate / Math.max(1, parRate);
      const score = 100 * (1 - Math.exp(-1.51 * ratio));
      return clamp(score, 0, 100);
    },

    /**
     * Combines speedScore (0-100) and accuracy (0-100) fairly across all domains,
     * applying a progressive accuracy gate below 85% so button-mashing cannot inflate scores.
     */
    computeDomainScore({ speedScore, accuracy, penalty = 0 }) {
      const spd = clamp(Number.isFinite(speedScore) ? speedScore : 0, 0, 100);
      const acc = clamp(Number.isFinite(accuracy) ? accuracy : 0, 0, 100);
      if (acc <= 0 || spd <= 0) return 0;

      const weighted = spd * 0.65 + acc * 0.35 - Math.max(0, penalty);
      const gate = acc < 85 ? Math.pow(acc / 85, 1.35) : 1;
      return Math.round(clamp(weighted * gate, 0, 100));
    }
  };

  // Shared keyboard guard to prevent held-key repeats, browser shortcut conflicts, and input interference
  const Input = {
    shouldIgnoreKey(e) {
      if (!e || e.repeat) return true;
      if (e.ctrlKey || e.metaKey || e.altKey) return true;
      const active = document.activeElement;
      if (active && ["INPUT", "SELECT", "TEXTAREA"].includes(active.tagName)) {
        return true;
      }
      return false;
    },
    blurActiveElement() {
      const active = document.activeElement;
      if (active && typeof active.blur === "function" && active !== document.body) {
        active.blur();
      }
    }
  };

  function sanitizeSession(raw) {
    if (!isPlainObject(raw)) return { ok: false, error: "Session entry must be an object." };
    if (!VALID_DRILLS.includes(raw.drill)) {
      return { ok: false, error: `Unknown drill type: ${String(raw.drill)}` };
    }
    const score = Number(raw.score);
    const accuracy = Number(raw.accuracy);
    const primaryMs = Number(raw.primaryMs ?? 0);
    const timestamp = Number(raw.timestamp);

    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return { ok: false, error: "Session score must be between 0 and 100." };
    }
    if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
      return { ok: false, error: "Session accuracy must be between 0 and 100." };
    }
    if (!Number.isFinite(primaryMs) || primaryMs < 0 || primaryMs > 600000) {
      return { ok: false, error: "Session primaryMs is out of range." };
    }
    if (!Number.isFinite(timestamp) || timestamp <= 0) {
      return { ok: false, error: "Session timestamp must be a valid positive epoch." };
    }
    if (typeof raw.label !== "string" || !raw.label.trim()) {
      return { ok: false, error: "Session label must be a non-empty string." };
    }
    if (raw.meta !== undefined && !isPlainObject(raw.meta)) {
      return { ok: false, error: "Session meta must be a plain object." };
    }

    const sanitized = {
      id: typeof raw.id === "string" && raw.id.trim()
        ? raw.id.slice(0, 64)
        : `${Math.round(timestamp)}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Math.round(timestamp),
      drill: raw.drill,
      label: raw.label.trim().slice(0, 80),
      score: Math.round(score),
      accuracy: Math.round(accuracy),
      primaryMs: Math.round(primaryMs),
      speedScore: Number.isFinite(Number(raw.speedScore))
        ? Math.round(clamp(Number(raw.speedScore), 0, 100))
        : Math.round(score),
      meta: isPlainObject(raw.meta) ? raw.meta : {}
    };

    if (Array.isArray(raw.summaryMetrics)) {
      sanitized.summaryMetrics = raw.summaryMetrics
        .filter((m) => isPlainObject(m) && typeof m.label === "string" && typeof m.value === "string")
        .slice(0, 6)
        .map((m) => ({ label: m.label.slice(0, 32), value: m.value.slice(0, 40) }));
    }

    return { ok: true, value: sanitized };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      if (!isPlainObject(parsed)) return structuredClone(DEFAULT_DATA);

      const sessions = Array.isArray(parsed.sessions)
        ? parsed.sessions.map((s) => sanitizeSession(s)).filter((r) => r.ok).map((r) => r.value)
        : [];

      const rawSettings = isPlainObject(parsed.settings) ? parsed.settings : {};
      return {
        settings: {
          sound: typeof rawSettings.sound === "boolean" ? rawSettings.sound : DEFAULT_DATA.settings.sound,
          fixation: typeof rawSettings.fixation === "boolean" ? rawSettings.fixation : DEFAULT_DATA.settings.fixation
        },
        sessions
      };
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  function addSession(session) {
    const data = loadData();
    const candidate = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      ...session
    };
    const check = sanitizeSession(candidate);
    const record = check.ok ? check.value : candidate;

    data.sessions.push(record);
    if (data.sessions.length > 250) {
      data.sessions = data.sessions.slice(-250);
    }
    saveData(data);
    return record;
  }

  function exportPayload() {
    const data = loadData();
    return {
      schema: SCHEMA_ID,
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      settings: data.settings,
      sessions: data.sessions
    };
  }

  function validateAndImport(rawInput, mode = "merge") {
    let parsed = rawInput;
    if (typeof rawInput === "string") {
      try {
        parsed = JSON.parse(rawInput);
      } catch {
        return { ok: false, error: "Invalid JSON syntax." };
      }
    }

    if (!isPlainObject(parsed)) {
      return { ok: false, error: "Root JSON value must be an object." };
    }
    if (parsed.schema !== undefined && parsed.schema !== SCHEMA_ID) {
      return { ok: false, error: `Unsupported schema "${String(parsed.schema)}".` };
    }
    if (parsed.version !== undefined && parsed.version !== SCHEMA_VERSION) {
      return { ok: false, error: `Unsupported schema version "${String(parsed.version)}".` };
    }
    if (!Array.isArray(parsed.sessions)) {
      return { ok: false, error: 'Missing required "sessions" array.' };
    }
    if (parsed.sessions.length > 500) {
      return { ok: false, error: "Import exceeds 500 session limit." };
    }

    const validatedSessions = [];
    for (let i = 0; i < parsed.sessions.length; i++) {
      const res = sanitizeSession(parsed.sessions[i]);
      if (!res.ok) {
        return { ok: false, error: `Session #${i + 1}: ${res.error}` };
      }
      validatedSessions.push(res.value);
    }

    const current = loadData();
    let nextSettings = { ...current.settings };
    if (parsed.settings !== undefined) {
      if (!isPlainObject(parsed.settings)) {
        return { ok: false, error: '"settings" must be an object.' };
      }
      if (typeof parsed.settings.sound === "boolean") nextSettings.sound = parsed.settings.sound;
      if (typeof parsed.settings.fixation === "boolean") nextSettings.fixation = parsed.settings.fixation;
    }

    let mergedSessions;
    let addedCount = validatedSessions.length;

    if (mode === "replace") {
      mergedSessions = validatedSessions;
    } else {
      const seen = new Set(current.sessions.map((s) => `${s.id}|${s.timestamp}|${s.drill}`));
      const uniqueIncoming = [];
      for (const s of validatedSessions) {
        const key = `${s.id}|${s.timestamp}|${s.drill}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueIncoming.push(s);
        }
      }
      addedCount = uniqueIncoming.length;
      mergedSessions = current.sessions.concat(uniqueIncoming);
    }

    mergedSessions.sort((a, b) => a.timestamp - b.timestamp);
    if (mergedSessions.length > 250) {
      mergedSessions = mergedSessions.slice(-250);
    }

    const nextData = { settings: nextSettings, sessions: mergedSessions };
    if (!saveData(nextData)) {
      return { ok: false, error: "Failed to persist imported data to localStorage." };
    }

    return { ok: true, importedCount: addedCount, totalCount: mergedSessions.length };
  }

  function updateSettings(partial) {
    const data = loadData();
    data.settings = { ...data.settings, ...partial };
    saveData(data);
    return data.settings;
  }

  function clearAll() {
    const fresh = structuredClone(DEFAULT_DATA);
    global.PaceLog.clear("neuropace");
    saveData(fresh);
    return fresh;
  }

  // Every single answer goes to the shared log (shared/pace-log.js); part is the drill, plus its Neural Transfer variant.
  function logAnswer(ctx, drill, ok, ms, asked, answered) {
    const sub = ctx.options.sub;
    global.PaceLog.add("neuropace", sub && sub !== "standard" ? `${drill}/${sub}` : drill, ok, ms, asked, answered);
  }

  function getTodayCount(sessions) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const startMs = start.getTime();
    return sessions.filter((s) => s.timestamp >= startMs).length;
  }

  function getDomainSummaries(sessions) {
    const domainMap = {};
    const recencyWeights = [1.0, 1.2, 1.45, 1.75, 2.1];

    for (const d of VALID_DRILLS) {
      const list = sessions.filter((s) => s.drill === d);
      if (list.length === 0) {
        domainMap[d] = { count: 0, latestScore: null, avgScore: null, avgAccuracy: null, bestText: "—" };
        continue;
      }

      const recent = list.slice(-5);
      const offset = recencyWeights.length - recent.length;
      let weightedSum = 0;
      let weightTotal = 0;
      let accSum = 0;

      recent.forEach((s, idx) => {
        const w = recencyWeights[offset + idx];
        weightedSum += (s.score || 0) * w;
        accSum += (s.accuracy ?? 100) * w;
        weightTotal += w;
      });

      const avgScore = Math.round(weightedSum / weightTotal);
      const avgAccuracy = Math.round(accSum / weightTotal);
      let bestText = "—";

      if (d === "schulte") {
        const std = list.filter((s) => s.meta && s.meta.size === 5 && s.meta.mode === "asc");
        const pool = std.length ? std : list;
        const bestSec = Math.min(...pool.map((s) => s.primaryMs / 1000));
        bestText = `${bestSec.toFixed(1)}s`;
      } else if (d === "symbol") {
        const bestIpm = Math.max(...list.map((s) => s.meta?.itemsPerMin || 0));
        bestText = `${Math.round(bestIpm)} /min`;
      } else if (d === "stroop") {
        const bestRt = Math.min(...list.map((s) => s.primaryMs || 9999));
        bestText = `${Math.round(bestRt)} ms`;
      } else if (d === "pulse") {
        const bestScore = Math.max(...list.map((s) => s.score || 0));
        bestText = `${bestScore} pts`;
      } else if (d === "search") {
        const bestRt = Math.min(...list.map((s) => s.primaryMs || 9999));
        bestText = `${Math.round(bestRt)} ms`;
      } else if (d === "trail") {
        const bestSpan = Math.max(...list.map((s) => s.meta?.peakSpan || 0));
        bestText = `Span ${bestSpan}`;
      } else if (d === "flanker") {
        const bestRt = Math.min(...list.map((s) => s.primaryMs || 9999));
        bestText = `${Math.round(bestRt)} ms`;
      }

      domainMap[d] = {
        count: list.length,
        latestScore: list[list.length - 1].score,
        avgScore,
        avgAccuracy,
        bestText
      };
    }

    const activeDomains = VALID_DRILLS.filter((d) => domainMap[d].avgScore !== null);
    const overallIndex = activeDomains.length
      ? Math.round(activeDomains.reduce((acc, d) => acc + domainMap[d].avgScore, 0) / activeDomains.length)
      : null;

    return {
      domains: domainMap,
      overallIndex,
      calibratedCount: activeDomains.length,
      totalDomains: VALID_DRILLS.length,
      totalRuns: sessions.length
    };
  }

  global.NeuroPace = global.NeuroPace || {};
  global.NeuroPace.Scoring = Scoring;
  global.NeuroPace.Input = Input;
  global.NeuroPace.Storage = {
    SCHEMA_ID,
    SCHEMA_VERSION,
    VALID_DRILLS,
    loadData,
    saveData,
    addSession,
    exportPayload,
    validateAndImport,
    updateSettings,
    clearAll,
    logAnswer,
    getTodayCount,
    getDomainSummaries
  };
})(window);
