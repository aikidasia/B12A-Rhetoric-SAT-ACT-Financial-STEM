(() => {
  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var DeskAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.26,
        sfxVolume: 0.65,
        muteStorageKey: "citation_synthesis_desk_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/study_bgm.mp3",
        pickup: "assets/audio/sfx_pickup.wav",
        drop: "assets/audio/sfx_drop.wav",
        tag: "assets/audio/sfx_tag.wav",
        connect: "assets/audio/sfx_connect.wav",
        nudge: "assets/audio/sfx_nudge.wav",
        cluster: "assets/audio/sfx_cluster.wav",
        pillar: "assets/audio/sfx_pillar.wav"
      });
    }
    unlockAndStartBgm() {
      void this.manager.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.26, fadeMs: 600 });
        }
      });
    }
    play(key, opts) {
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.65,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/data/sources.ts
  var METHODOLOGIES = [
    "Longitudinal Cohort",
    "Meta-Analysis",
    "Randomized Controlled Trial",
    "Qualitative Ethnography",
    "Cross-Sectional Survey",
    "Case Study"
  ];
  var CREDIBILITY_TIERS = [
    "High \u2014 Peer-Reviewed Rigor",
    "Moderate \u2014 Limited Scope",
    "Preliminary \u2014 Small Sample"
  ];
  var RELATION_META = {
    corroborates: {
      label: "Corroborates",
      shortLabel: "Corroborates",
      color: "#1b7f67",
      bg: "#e5f5f0",
      desc: "Supports or reinforces findings"
    },
    complicates: {
      label: "Complicates",
      shortLabel: "Complicates",
      color: "#b86f14",
      bg: "#fdf2df",
      desc: "Adds equity, scope, or trade-off nuance"
    },
    contradicts: {
      label: "Contradicts",
      shortLabel: "Contradicts",
      color: "#be3b3b",
      bg: "#fce8e8",
      desc: "Directly challenges or opposes claims"
    }
  };
  var SOURCES = [
    {
      id: "s1",
      code: "S1",
      authors: "Dr. Elena Marquez & Prof. T. Okafor",
      year: 2023,
      shortAuthor: "Marquez & Okafor (2023)",
      title: "Canopy Cover and Surface Temperature Across 14 North American Cities: A 12-Year Tracking Study",
      shortTitle: "12-Year Canopy & Heat Tracking (14 Cities)",
      venue: "Journal of Urban Climatology",
      peerReviewed: true,
      sampleSummary: "412 census tracts \u2022 12 years",
      abstract: "Tracked satellite thermal imagery and neighborhood hospital heat-admissions across 14 cities (n = 412 census tracts) over 12 years as municipal tree-planting expanded. Newly shaded tracts showed a consistent 2.1\xB0C\u20133.4\xB0C drop in peak afternoon surface heat and an 18% decline in heat-related ER visits.",
      limitation: "Could not fully isolate street-tree shading from concurrent cool-roof retrofits in 3 of the 14 cities.",
      expectedMethodology: "Longitudinal Cohort",
      expectedCredibility: "High \u2014 Peer-Reviewed Rigor",
      methodologyHint: "Look at the time horizon: the authors tracked the same 412 census tracts repeatedly over 12 years.",
      credibilityHint: "Peer-reviewed journal, multi-city sample (14 cities, 412 tracts), and 12 years of repeated thermal and hospital data.",
      themeGroup: "cooling"
    },
    {
      id: "s2",
      code: "S2",
      authors: "Dr. Priya Subramanian et al.",
      year: 2024,
      shortAuthor: "Subramanian et al. (2024)",
      title: "Cooling Efficacy of Urban Green Infrastructure: A Systematic Synthesis of 48 Field Studies",
      shortTitle: "Meta-Analysis of 48 Field Studies",
      venue: "Environmental Research Synthesis",
      peerReviewed: true,
      sampleSummary: "48 studies \u2022 19 countries",
      abstract: "Statistically pooled temperature datasets from 48 independent field studies across 19 countries (1,850 monitored blocks). Mature tree canopies lowered daytime ambient air temperatures by a mean of 2.6\xB0C and outperformed reflective pavements during multi-day heatwaves.",
      limitation: "Underrepresents arid desert cities where water-irrigation costs constrain dense tree canopies.",
      expectedMethodology: "Meta-Analysis",
      expectedCredibility: "High \u2014 Peer-Reviewed Rigor",
      methodologyHint: "Notice how this study statistically pools data from 48 prior independent studies rather than collecting one new sample.",
      credibilityHint: "Peer-reviewed synthesis combining 48 independent studies across 19 countries\u2014strong converging empirical rigor.",
      themeGroup: "cooling"
    },
    {
      id: "s3",
      code: "S3",
      authors: "Prof. Henrik Lindqvist & M. Sato",
      year: 2022,
      shortAuthor: "Lindqvist & Sato (2022)",
      title: "Block-Level Microclimate Experiment Comparing Modular Green Roofs to Bare Asphalt Controls",
      shortTitle: "Modular Green Roofs vs. Asphalt",
      venue: "Applied Urban Ecology",
      peerReviewed: true,
      sampleSummary: "36 school roofs \u2022 random assignment",
      abstract: "Randomly assigned 36 municipal school roofs to either native sedum green-roof modules or standard dark-membrane control roofs across two summers. Green roofs cut rooftop surface heat by 14.8\xB0C and lowered top-floor classroom cooling demand by 23%.",
      limitation: "Conducted in a single temperate metropolitan region; winter insulation benefits were modest.",
      expectedMethodology: "Randomized Controlled Trial",
      expectedCredibility: "High \u2014 Peer-Reviewed Rigor",
      methodologyHint: "Check how roofs were assigned: random assignment to treatment (green roof) vs. control (bare membrane).",
      credibilityHint: "Peer-reviewed randomized experiment with clear control groups\u2014high internal validity for testing causation.",
      themeGroup: "cooling"
    },
    {
      id: "s4",
      code: "S4",
      authors: "Dr. Nadia Al-Mansoor",
      year: 2023,
      shortAuthor: "Al-Mansoor (2023)",
      title: "Green Gentrification in Revitalized Corridors: Resident Perspectives on Shade and Displacement",
      shortTitle: "Green Gentrification & Displacement",
      venue: "Urban Equity & Planning Quarterly",
      peerReviewed: true,
      sampleSummary: "64 interviews \u2022 18 months fieldwork",
      abstract: "Conducted 64 in-depth resident interviews and 18 months of participant observation in two low-income neighborhoods receiving major park and tree-corridor investments. Residents welcomed cooler streets, yet rents rose 29% within four years, displacing long-term renters where rent stabilization was absent.",
      limitation: "Two-neighborhood qualitative focus limits broad statistical generalization, though displacement mechanisms are richly documented.",
      expectedMethodology: "Qualitative Ethnography",
      expectedCredibility: "Moderate \u2014 Limited Scope",
      methodologyHint: "Look for the data collection method: 64 in-depth interviews and 18 months of immersive participant observation.",
      credibilityHint: "Peer-reviewed and deeply documented, yet explicitly limited to two neighborhoods\u2014meaningful but moderate scope.",
      themeGroup: "equity"
    },
    {
      id: "s5",
      code: "S5",
      authors: "Jordan K. Alvarez, Policy Intern",
      year: 2024,
      shortAuthor: "Alvarez (2024)",
      title: "Do Green Roofs Cool Street-Level Pedestrians? A Single-District Thermal Snapshot",
      shortTitle: "Downtown Green Roof Street Snapshot",
      venue: "Civic Infrastructure Working Paper (Preprint)",
      peerReviewed: false,
      sampleSummary: "4 blocks \u2022 7 days \u2022 non-peer-reviewed",
      abstract: 'Measured sidewalk-height air sensors on 4 downtown commercial blocks with green roofs during one July week. Found no meaningful drop (0.1\xB0C) in street-level air temperature, concluding that rooftop greenery "fails to cool cities and wastes public funds."',
      limitation: "Tiny 4-block sample over 7 days; buildings were 12+ stories tall, placing roofs far above sidewalk sensors; not peer-reviewed.",
      expectedMethodology: "Case Study",
      expectedCredibility: "Preliminary \u2014 Small Sample",
      methodologyHint: "Notice this examines one single downtown district (4 blocks) in depth over a single week without random controls.",
      credibilityHint: "Non-peer-reviewed working paper with only 4 blocks over 7 days and a major height-measurement flaw\u2014preliminary at best.",
      themeGroup: "counter"
    },
    {
      id: "s6",
      code: "S6",
      authors: "Dr. Samuel Osei & R. Chen",
      year: 2023,
      shortAuthor: "Osei & Chen (2023)",
      title: "Public Perceptions of Tree Maintenance and Irrigation Costs Across Five Drought-Prone Counties",
      shortTitle: "Drought-Region Tree Survey",
      venue: "Southwest Municipal Policy Review",
      peerReviewed: true,
      sampleSummary: "1,120 homeowners \u2022 single snapshot",
      abstract: "Surveyed 1,120 homeowners across 5 drought-prone counties at a single point in time regarding street-tree programs. While 78% valued shade, 61% opposed non-native high-water species due to irrigation bills and sidewalk root damage, favoring drought-tolerant native canopies.",
      limitation: "Single-snapshot self-reported questionnaire cannot prove causal temperature reductions or actual municipal costs.",
      expectedMethodology: "Cross-Sectional Survey",
      expectedCredibility: "Moderate \u2014 Limited Scope",
      methodologyHint: "Check the design: a one-time questionnaire of 1,120 homeowners capturing attitudes at a single point in time.",
      credibilityHint: "Peer-reviewed with a solid respondent count, but self-reported snapshot data has limited causal scope.",
      themeGroup: "equity"
    }
  ];
  var INITIAL_CARD_POSITIONS = {
    s1: { nx: 0.06, ny: 0.22 },
    s2: { nx: 0.5, ny: 0.18 },
    s3: { nx: 0.94, ny: 0.22 },
    s4: { nx: 0.06, ny: 0.72 },
    s5: { nx: 0.5, ny: 0.76 },
    s6: { nx: 0.94, ny: 0.72 }
  };
  function evaluateRelationship(idA, idB, proposed) {
    const pair = [idA, idB].sort().join("-");
    if (pair === "s1-s2") {
      const valid = proposed === "corroborates";
      return {
        valid,
        expected: "corroborates",
        feedback: valid ? "Strong synthesis: Marquez\u2019s 12-year city tracking directly corroborates Subramanian\u2019s 48-study meta-analysis on canopy cooling." : "Compare their core findings: both S1 (2.1\u20133.4\xB0C drop) and S2 (2.6\xB0C mean drop) reinforce the same canopy cooling effect."
      };
    }
    if (pair === "s2-s3") {
      const valid = proposed === "corroborates";
      return {
        valid,
        expected: "corroborates",
        feedback: valid ? "Solid link: Lindqvist\u2019s randomized green-roof trial corroborates Subramanian\u2019s broader meta-analysis of green infrastructure cooling." : "Look at how they align: both S2 and S3 show measurable urban cooling from green infrastructure."
      };
    }
    if (pair === "s1-s3") {
      const valid = proposed === "corroborates";
      return {
        valid,
        expected: "corroborates",
        feedback: valid ? "Great connection: S1\u2019s citywide thermal/health gains corroborate S3\u2019s experimental evidence on green-roof cooling." : "Both S1 and S3 report strong cooling benefits\u2014consider whether they reinforce each other rather than clash."
      };
    }
    if (pair === "s1-s4" || pair === "s2-s4" || pair === "s3-s4") {
      const valid = proposed === "complicates";
      return {
        valid,
        expected: "complicates",
        feedback: valid ? "Nuanced synthesis! Al-Mansoor accepts that green corridors cool streets, but complicates the policy picture with rent-driven displacement." : "Does S4 deny cooling? No\u2014residents welcomed cooler streets, but rents jumped 29%. That adds nuance rather than flatly contradicting or simply corroborating."
      };
    }
    if (pair === "s1-s6" || pair === "s2-s6" || pair === "s3-s6") {
      const valid = proposed === "complicates";
      return {
        valid,
        expected: "complicates",
        feedback: valid ? "Sharp synthesis! Osei & Chen complicate broad canopy plans by showing arid-region water and maintenance trade-offs." : "Notice S6: 78% of residents still value shade, yet 61% oppose water-heavy species. That qualifies/complicates canopy expansion rather than disproving cooling."
      };
    }
    if (pair === "s4-s6") {
      const valid = proposed === "corroborates";
      return {
        valid,
        expected: "corroborates",
        feedback: valid ? "Insightful grouping: S4 (displacement) and S6 (water/maintenance burden) corroborate the need for community-centered green planning." : "Both S4 and S6 highlight real-world community trade-offs of green infrastructure\u2014they reinforce a shared equity/implementation theme."
      };
    }
    if (pair === "s3-s5" || pair === "s2-s5" || pair === "s1-s5") {
      const valid = proposed === "contradicts";
      return {
        valid,
        expected: "contradicts",
        feedback: valid ? "Excellent critical eye! Alvarez\u2019s preprint directly contradicts the cooling consensus\u2014yet its small 4-block, 12-story sensor flaw explains the mismatch." : 'Read Alvarez\u2019s conclusion: it claims green roofs "fail to cool cities and waste public funds," directly challenging the cooling evidence.'
      };
    }
    if (pair === "s4-s5" || pair === "s5-s6") {
      const valid = proposed === "contradicts" || proposed === "complicates";
      return {
        valid,
        expected: "complicates",
        feedback: valid ? "Thoughtful link: Alvarez dismisses green infrastructure as ineffective, while this study notes residents value shade despite policy trade-offs." : "Compare their stances: S5 claims green infrastructure fails outright, whereas this study acknowledges shade benefits while weighing trade-offs."
      };
    }
    return {
      valid: false,
      expected: "complicates",
      feedback: "Re-read both abstracts to compare their claims and limitations."
    };
  }
  function createInitialPillars() {
    return [
      {
        id: "pillar-cooling",
        number: 1,
        title: "Empirical Cooling Foundation",
        subtitle: "Converging high-rigor evidence",
        requirementText: "Tag S1, S2, and S3 accurately and link all three with Corroborates threads to solidify the Thermal Cooling Cluster.",
        thesisContribution: "Longitudinal 12-year city data (S1), a 48-study meta-analysis (S2), and randomized school-roof trials (S3) converge to prove that tree canopies and green roofs measurably reduce urban heat and heat-related ER visits.",
        supportingCodes: ["S1", "S2", "S3"],
        unlocked: false
      },
      {
        id: "pillar-nuance",
        number: 2,
        title: "Equity & Climate Guardrails",
        subtitle: "Avoiding confirmation bias",
        requirementText: "Tag S4 and S6 accurately and connect at least one with a Complicates thread to the cooling evidence (S1\u2013S3).",
        thesisContribution: "Thermal benefits alone do not guarantee equitable policy: canopy programs must pair drought-tolerant native species (S6) with anti-displacement rent protections (S4) so cooling serves vulnerable residents.",
        supportingCodes: ["S4", "S6"],
        unlocked: false
      },
      {
        id: "pillar-counter",
        number: 3,
        title: "Counter-Evidence & Methodological Critique",
        subtitle: "Evaluating source credibility",
        requirementText: "Tag S5 accurately (Case Study, Preliminary) and connect it with a Contradicts thread to S1, S2, or S3.",
        thesisContribution: "While a downtown preprint (S5) claims green roofs fail to cool pedestrians, its 4-block, non-peer-reviewed snapshot measured sidewalks 12 stories below the roofs\u2014highlighting scale limits rather than refuting rooftop cooling.",
        supportingCodes: ["S5", "S3"],
        unlocked: false
      }
    ];
  }
  var SYNTHESIZED_THESIS = "Converging longitudinal, experimental, and meta-analytic research demonstrates that urban tree canopies and green roofs substantially lower urban heat and emergency health risks (S1\u2013S3); however, dismissing narrow counter-claims rooted in tall-building measurement limits (S5), cities must pair drought-adapted native planting (S6) with anti-displacement housing policy (S4) to deliver equitable climate resilience.";

  // src/desk/DeskRenderer.ts
  var SOURCE_MAP = new Map(SOURCES.map((s) => [s.id, s]));
  var DeskRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    bgImage = null;
    propImages = {};
    threadMidpoints = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.loadImages();
    }
    loadImages() {
      const loadImg = (src, onLoad) => {
        const img = new Image();
        img.onload = () => onLoad(img);
        img.src = src;
      };
      loadImg("assets/backgrounds/desk_surface.png", (img) => {
        this.bgImage = img;
      });
      const props = [
        ["coffee", "assets/sprites/prop_coffee.png"],
        ["notebook", "assets/sprites/prop_notebook.png"],
        ["plant", "assets/sprites/prop_plant.png"],
        ["glasses", "assets/sprites/prop_glasses.png"]
      ];
      for (const [key, src] of props) {
        loadImg(src, (img) => {
          this.propImages[key] = img;
        });
      }
    }
    resize(viewWidth, viewHeight) {
      this.width = Math.max(320, viewWidth);
      this.height = Math.max(240, viewHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    getViewportSize() {
      return { width: this.width, height: this.height };
    }
    getWorkspaceBounds(inspectorOpen, inspectorWidth, topHudHeight) {
      const isNarrow = this.width < 760;
      const isShort = this.height < 460;
      const rightReserve = inspectorOpen && !isNarrow ? inspectorWidth + 18 : 18;
      const leftPad = this.width < 900 ? 16 : 26;
      const topPad = isShort ? Math.max(54, topHudHeight + 6) : Math.max(66, topHudHeight + 14);
      const bottomPad = isShort ? 10 : 46;
      const w = Math.max(260, this.width - leftPad - rightReserve);
      const h = Math.max(190, this.height - topPad - bottomPad);
      return { x: leftPad, y: topPad, w, h };
    }
    computeCardDimensions(bounds) {
      const isShort = bounds.h < 350;
      const w = Math.max(146, Math.min(204, Math.floor((bounds.w - 92) / 3)));
      const h = isShort ? Math.max(82, Math.min(100, Math.floor((bounds.h - 28) / 2.22))) : Math.max(104, Math.min(122, Math.floor((bounds.h - 46) / 2.55)));
      return { w, h };
    }
    getPinPosition(card) {
      const r = card.h < 102 ? 11 : 12.5;
      return {
        x: card.x + card.w / 2 - 2,
        y: card.y,
        r
      };
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackground(ctx);
      this.drawDeskProps(ctx, state.inspectorOpen, state.inspectorWidth);
      const bounds = this.getWorkspaceBounds(
        state.inspectorOpen,
        state.inspectorWidth,
        state.topHudHeight
      );
      this.drawDeskGuide(ctx, bounds);
      for (const cluster of state.clusters) {
        this.drawClusterHalo(ctx, cluster, state.cards, state.time);
      }
      for (const thread of state.threads) {
        this.drawThreadCurve(ctx, thread, state.cards, state.time);
      }
      if (state.linkSourceId && state.linkDragPointer) {
        const fromCard = state.cards.find((c) => c.id === state.linkSourceId);
        if (fromCard) {
          this.drawActiveLinkPreview(
            ctx,
            fromCard,
            state.linkDragPointer,
            state.hoveredCardId && state.hoveredCardId !== fromCard.id ? state.cards.find((c) => c.id === state.hoveredCardId) ?? null : null,
            state.time
          );
        }
      }
      const orderedCards = [...state.cards].sort((a, b) => {
        if (a.id === state.draggingCardId) return 1;
        if (b.id === state.draggingCardId) return -1;
        if (a.id === state.selectedCardId) return 1;
        if (b.id === state.selectedCardId) return -1;
        return 0;
      });
      for (const card of orderedCards) {
        const src = SOURCE_MAP.get(card.id);
        if (!src) continue;
        this.drawCard(ctx, card, src, state);
      }
      this.threadMidpoints = [];
      for (const thread of state.threads) {
        this.drawThreadPill(ctx, thread, state.cards);
      }
      this.drawParticles(ctx, state.particles);
      ctx.restore();
    }
    drawBackground(ctx) {
      ctx.fillStyle = "#dec49e";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgImage && this.bgImage.complete && this.bgImage.naturalWidth > 0) {
        const iw = this.bgImage.naturalWidth;
        const ih = this.bgImage.naturalHeight;
        const scale = Math.max(this.width / iw, this.height / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (this.width - dw) / 2;
        const dy = (this.height - dh) / 2;
        ctx.drawImage(this.bgImage, dx, dy, dw, dh);
      }
      const grad = ctx.createRadialGradient(
        this.width * 0.45,
        this.height * 0.45,
        Math.min(this.width, this.height) * 0.25,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      grad.addColorStop(0, "rgba(255, 252, 244, 0.04)");
      grad.addColorStop(1, "rgba(72, 48, 24, 0.14)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawDeskProps(ctx, inspectorOpen, inspectorWidth) {
      const scale = Math.max(0.55, Math.min(1, this.width / 1280));
      const size = Math.round(108 * scale);
      const rightEdge = inspectorOpen && this.width >= 760 ? this.width - inspectorWidth - 16 : this.width - 14;
      ctx.save();
      ctx.globalAlpha = 0.92;
      if (this.propImages.plant) {
        ctx.save();
        ctx.shadowColor = "rgba(42, 28, 12, 0.22)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(this.propImages.plant, 12, this.height - size - 8, size, size);
        ctx.restore();
      }
      if (this.propImages.coffee && this.height > 430) {
        ctx.save();
        ctx.shadowColor = "rgba(42, 28, 12, 0.20)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(
          this.propImages.coffee,
          rightEdge - size * 0.92,
          this.height - size - 6,
          size * 0.92,
          size * 0.92
        );
        ctx.restore();
      }
      if (this.propImages.notebook && this.width > 960 && !inspectorOpen) {
        ctx.save();
        ctx.shadowColor = "rgba(42, 28, 12, 0.18)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(this.propImages.notebook, rightEdge - size * 0.96, 72, size * 0.9, size * 0.9);
        ctx.restore();
      }
      if (this.propImages.glasses && this.width > 820 && this.height > 520) {
        ctx.save();
        ctx.shadowColor = "rgba(42, 28, 12, 0.16)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(this.propImages.glasses, 14, 76, size * 0.85, size * 0.85);
        ctx.restore();
      }
      ctx.restore();
    }
    drawDeskGuide(ctx, bounds) {
      ctx.save();
      ctx.strokeStyle = "rgba(116, 94, 66, 0.16)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 6]);
      this.roundRect(ctx, bounds.x, bounds.y, bounds.w, bounds.h, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(98, 79, 55, 0.45)";
      ctx.font = "600 11px Spectral, Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("LITERATURE-REVIEW SYNTHESIS MAT", bounds.x + 14, bounds.y + 10);
      ctx.restore();
    }
    drawClusterHalo(ctx, cluster, cards, time) {
      const members = cards.filter((c) => cluster.sourceIds.includes(c.id));
      if (members.length < 2) return;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const c of members) {
        minX = Math.min(minX, c.x - c.w / 2);
        minY = Math.min(minY, c.y - c.h / 2);
        maxX = Math.max(maxX, c.x + c.w / 2);
        maxY = Math.max(maxY, c.y + c.h / 2);
      }
      const padX = 24;
      const padTop = 34;
      const padBottom = 20;
      const rx = minX - padX;
      const ry = minY - padTop;
      const rw = maxX - minX + padX * 2;
      const rh = maxY - minY + padTop + padBottom;
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.2);
      ctx.save();
      ctx.fillStyle = cluster.id === "cluster-cooling" ? `rgba(27, 127, 103, ${0.09 + pulse * 0.035})` : `rgba(184, 111, 20, ${0.08 + pulse * 0.03})`;
      this.roundRect(ctx, rx, ry, rw, rh, 20);
      ctx.fill();
      ctx.strokeStyle = cluster.id === "cluster-cooling" ? `rgba(27, 127, 103, ${0.52 + pulse * 0.2})` : `rgba(184, 111, 20, ${0.48 + pulse * 0.18})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 5]);
      this.roundRect(ctx, rx, ry, rw, rh, 20);
      ctx.stroke();
      ctx.setLineDash([]);
      const badgeText = `\u2605 EVIDENCE CLUSTER \xB7 ${cluster.label}`;
      ctx.font = "700 11.5px Spectral, Georgia, serif";
      const textW = ctx.measureText(badgeText).width;
      const bw = textW + 22;
      const bh = 23;
      const bx = rx + (rw - bw) / 2;
      const by = ry - bh / 2;
      ctx.fillStyle = cluster.color;
      this.roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();
      ctx.fillStyle = "#fffdf8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, bx + bw / 2, by + bh / 2 + 0.5);
      ctx.restore();
    }
    drawThreadCurve(ctx, thread, cards, time) {
      const a = cards.find((c) => c.id === thread.fromId);
      const b = cards.find((c) => c.id === thread.toId);
      if (!a || !b) return;
      const meta = RELATION_META[thread.type];
      const { cx, cy } = this.computeBezierControl(a.x, a.y, b.x, b.y);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cx, cy, b.x, b.y);
      ctx.strokeStyle = "rgba(42, 30, 18, 0.14)";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cx, cy, b.x, b.y);
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = thread.valid ? 3.2 : 2.6;
      if (!thread.valid) {
        ctx.setLineDash([7, 6]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      if (thread.valid) {
        const t = (time * 0.28 + thread.createdAt % 1) % 1;
        const inv = 1 - t;
        const px = inv * inv * a.x + 2 * inv * t * cx + t * t * b.x;
        const py = inv * inv * a.y + 2 * inv * t * cy + t * t * b.y;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = "#fffdf8";
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = meta.color;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawThreadPill(ctx, thread, cards) {
      const a = cards.find((c) => c.id === thread.fromId);
      const b = cards.find((c) => c.id === thread.toId);
      if (!a || !b) return;
      const meta = RELATION_META[thread.type];
      const { midX, midY } = this.computeBezierControl(a.x, a.y, b.x, b.y);
      ctx.save();
      const label = thread.valid ? meta.shortLabel : `${meta.shortLabel} ?`;
      ctx.font = "700 10.5px Spectral, Georgia, serif";
      const tw = ctx.measureText(label).width;
      const pw = tw + 16;
      const ph = 21;
      const px = midX - pw / 2;
      const py = midY - ph / 2;
      ctx.shadowColor = "rgba(35, 24, 14, 0.22)";
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = meta.bg;
      this.roundRect(ctx, px, py, pw, ph, 10.5);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = meta.color;
      this.roundRect(ctx, px, py, pw, ph, 10.5);
      ctx.stroke();
      ctx.fillStyle = meta.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, midX, midY + 0.5);
      this.threadMidpoints.push({
        threadId: thread.id,
        x: midX,
        y: midY,
        w: pw + 10,
        h: ph + 10
      });
      ctx.restore();
    }
    drawActiveLinkPreview(ctx, fromCard, pointer, targetCard, time) {
      const start = this.getPinPosition(fromCard);
      const endX = targetCard ? targetCard.x : pointer.x;
      const endY = targetCard ? targetCard.y : pointer.y;
      const { cx, cy } = this.computeBezierControl(start.x, start.y, endX, endY);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.quadraticCurveTo(cx, cy, endX, endY);
      ctx.strokeStyle = targetCard ? "#1b7f67" : "#6c5a45";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 28;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(endX, endY, targetCard ? 8 : 5, 0, Math.PI * 2);
      ctx.fillStyle = targetCard ? "rgba(27, 127, 103, 0.25)" : "#6c5a45";
      ctx.fill();
      if (targetCard) {
        ctx.strokeStyle = "#1b7f67";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawCard(ctx, card, src, state) {
      const isSelected = state.selectedCardId === card.id;
      const isHovered = state.hoveredCardId === card.id;
      const isDragging = state.draggingCardId === card.id;
      const isLinkSource = state.linkSourceId === card.id;
      const isLinkTarget = (state.linkMode || state.linkDragPointer !== null) && state.linkSourceId !== null && state.linkSourceId !== card.id && isHovered;
      const fullyVerified = card.methodologyCorrect && card.credibilityCorrect;
      const partiallyTagged = card.taggedMethodology !== null || card.taggedCredibility !== null;
      const scale = 1 + card.lift * 0.032;
      const yOffset = -card.lift * 5;
      ctx.save();
      ctx.translate(card.x, card.y + yOffset);
      ctx.scale(scale, scale);
      const hw = card.w / 2;
      const hh = card.h / 2;
      ctx.shadowColor = isDragging ? "rgba(38, 25, 12, 0.30)" : isSelected ? "rgba(27, 82, 70, 0.24)" : "rgba(42, 29, 16, 0.16)";
      ctx.shadowBlur = isDragging ? 22 : isSelected ? 14 : 9;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = isDragging ? 11 : 4;
      ctx.fillStyle = fullyVerified ? "#fbfefb" : "#fffdf8";
      this.roundRect(ctx, -hw, -hh, card.w, card.h, 11);
      ctx.fill();
      ctx.shadowColor = "transparent";
      const accentColor = fullyVerified ? "#1b7f67" : isLinkSource ? "#2563eb" : partiallyTagged ? "#c87d1a" : "#5b6775";
      ctx.save();
      this.roundRect(ctx, -hw, -hh, card.w, card.h, 11);
      ctx.clip();
      ctx.fillStyle = accentColor;
      ctx.fillRect(-hw, -hh, card.w, 6);
      ctx.strokeStyle = "rgba(130, 112, 88, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-hw + 10, -hh + 28);
      ctx.lineTo(hw - 10, -hh + 28);
      ctx.stroke();
      ctx.restore();
      ctx.lineWidth = isLinkTarget ? 2.8 : isSelected || isLinkSource ? 2.4 : 1.25;
      ctx.strokeStyle = isLinkTarget ? "#1b7f67" : isLinkSource ? "#2563eb" : isSelected ? "#2d4f43" : fullyVerified ? "rgba(27, 127, 103, 0.55)" : "rgba(126, 106, 80, 0.32)";
      this.roundRect(ctx, -hw, -hh, card.w, card.h, 11);
      ctx.stroke();
      const padX = 10;
      const badgeW = 24;
      const badgeH = 16;
      ctx.fillStyle = accentColor;
      this.roundRect(ctx, -hw + padX, -hh + 10, badgeW, badgeH, 4);
      ctx.fill();
      ctx.fillStyle = "#fffdf8";
      ctx.font = "700 10px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(src.code, -hw + padX + badgeW / 2, -hh + 18.5);
      ctx.fillStyle = "#4e4336";
      ctx.font = "700 11px Spectral, Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const maxAuthorW = card.w - padX * 2 - badgeW - (fullyVerified ? 22 : 8);
      ctx.fillText(
        this.fitText(ctx, src.shortAuthor, maxAuthorW),
        -hw + padX + badgeW + 6,
        -hh + 18.5
      );
      if (fullyVerified) {
        ctx.fillStyle = "#1b7f67";
        ctx.beginPath();
        ctx.arc(hw - 16, -hh + 18, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fffdf8";
        ctx.font = "700 10px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2713", hw - 16, -hh + 18.5);
      }
      ctx.fillStyle = "#231e19";
      const titleFontSize = card.h < 104 ? 11.5 : 12.5;
      ctx.font = `700 ${titleFontSize}px Spectral, Georgia, serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      const lines = this.wrapText(ctx, src.shortTitle, card.w - padX * 2 - 10, 2);
      const lineHeight = titleFontSize + 2.5;
      lines.forEach((line, idx) => {
        ctx.fillText(line, -hw + padX, -hh + 33 + idx * lineHeight);
      });
      const pillY = hh - 28;
      const pillH = 20;
      const gap = 5;
      const totalPillW = card.w - padX * 2 - 8;
      const leftPillW = Math.floor(totalPillW * 0.58);
      const rightPillW = totalPillW - leftPillW - gap;
      this.drawTagPill(
        ctx,
        -hw + padX,
        pillY,
        leftPillW,
        pillH,
        card.taggedMethodology ? this.shortenMethodology(card.taggedMethodology) : "Tag Method\u2026",
        card.taggedMethodology !== null,
        card.methodologyCorrect
      );
      this.drawTagPill(
        ctx,
        -hw + padX + leftPillW + gap,
        pillY,
        rightPillW,
        pillH,
        card.taggedCredibility ? this.shortenCredibility(card.taggedCredibility) : "Tag Tier\u2026",
        card.taggedCredibility !== null,
        card.credibilityCorrect
      );
      const pinR = card.h < 102 ? 10 : 11.5;
      const pinX = hw - 2;
      const pinY = 0;
      ctx.beginPath();
      ctx.arc(pinX, pinY, pinR, 0, Math.PI * 2);
      ctx.fillStyle = isLinkSource ? "#2563eb" : isLinkTarget ? "#1b7f67" : "#f7f1e3";
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = isLinkSource ? "#1d4ed8" : isLinkTarget ? "#14624f" : "#8a7356";
      ctx.stroke();
      ctx.fillStyle = isLinkSource || isLinkTarget ? "#ffffff" : "#6c573f";
      ctx.font = "700 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", pinX, pinY + 0.5);
      ctx.restore();
    }
    drawTagPill(ctx, x, y, w, h, label, hasTag, isCorrect) {
      ctx.save();
      if (!hasTag) {
        ctx.fillStyle = "rgba(130, 114, 92, 0.08)";
        this.roundRect(ctx, x, y, w, h, 5);
        ctx.fill();
        ctx.strokeStyle = "rgba(130, 114, 92, 0.35)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 2.5]);
        this.roundRect(ctx, x, y, w, h, 5);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#7c6a54";
      } else if (isCorrect) {
        ctx.fillStyle = "#e4f4ef";
        this.roundRect(ctx, x, y, w, h, 5);
        ctx.fill();
        ctx.strokeStyle = "#1b7f67";
        ctx.lineWidth = 1;
        this.roundRect(ctx, x, y, w, h, 5);
        ctx.stroke();
        ctx.fillStyle = "#145c4b";
      } else {
        ctx.fillStyle = "#fdf1dd";
        this.roundRect(ctx, x, y, w, h, 5);
        ctx.fill();
        ctx.strokeStyle = "#c87d1a";
        ctx.lineWidth = 1;
        this.roundRect(ctx, x, y, w, h, 5);
        ctx.stroke();
        ctx.fillStyle = "#8f520a";
      }
      ctx.font = "700 9.5px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.fitText(ctx, label, w - 8), x + w / 2, y + h / 2 + 0.5);
      ctx.restore();
    }
    drawParticles(ctx, particles) {
      if (particles.length === 0) return;
      ctx.save();
      for (const p of particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    computeBezierControl(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const bend = Math.min(46, dist * 0.16);
      const nx = -dy / dist;
      const ny = dx / dist;
      const cx = (x1 + x2) / 2 + nx * bend;
      const cy = (y1 + y2) / 2 + ny * bend;
      const midX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
      const midY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
      return { cx, cy, midX, midY };
    }
    shortenMethodology(m) {
      switch (m) {
        case "Longitudinal Cohort":
          return "Longitudinal";
        case "Randomized Controlled Trial":
          return "RCT";
        case "Qualitative Ethnography":
          return "Ethnography";
        case "Cross-Sectional Survey":
          return "Survey";
        default:
          return m;
      }
    }
    shortenCredibility(c) {
      if (c.startsWith("High")) return "High Tier";
      if (c.startsWith("Moderate")) return "Moderate";
      return "Preliminary";
    }
    fitText(ctx, text, maxW) {
      if (ctx.measureText(text).width <= maxW) return text;
      let t = text;
      while (t.length > 3 && ctx.measureText(`${t}\u2026`).width > maxW) {
        t = t.slice(0, -1);
      }
      return `${t}\u2026`;
    }
    wrapText(ctx, text, maxW, maxLines) {
      const words = text.split(" ");
      const lines = [];
      let current = "";
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (ctx.measureText(candidate).width <= maxW) {
          current = candidate;
        } else {
          if (current) lines.push(current);
          current = word;
          if (lines.length === maxLines - 1) {
            break;
          }
        }
      }
      if (current && lines.length < maxLines) {
        lines.push(this.fitText(ctx, current, maxW));
      }
      return lines;
    }
    roundRect(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }
  };

  // src/game/SynthesisGame.ts
  var SOURCE_MAP2 = new Map(SOURCES.map((s) => [s.id, s]));
  var SynthesisGame = class {
    renderer;
    audio;
    callbacks;
    screen = "title";
    cards = [];
    threads = [];
    clusters = [];
    pillars = createInitialPillars();
    particles = [];
    selectedCardId = null;
    hoveredCardId = null;
    draggingCardId = null;
    linkMode = false;
    linkSourceId = null;
    linkDragPointer = null;
    inspectorOpen = true;
    inspectorWidth = 340;
    topHudHeight = 56;
    dragOffsetX = 0;
    dragOffsetY = 0;
    dragStartX = 0;
    dragStartY = 0;
    didDragMove = false;
    pointerDownMode = "none";
    time = 0;
    paused = false;
    completed = false;
    completedNotified = false;
    constructor(canvas, audio, callbacks) {
      this.renderer = new DeskRenderer(canvas);
      this.audio = audio;
      this.callbacks = callbacks;
      this.initCards();
      this.bindPointerEvents(canvas);
    }
    initCards() {
      this.cards = SOURCES.map((src) => {
        const pos = INITIAL_CARD_POSITIONS[src.id] ?? { nx: 0.5, ny: 0.5 };
        return {
          id: src.id,
          nx: pos.nx,
          ny: pos.ny,
          x: 0,
          y: 0,
          w: 200,
          h: 118,
          lift: 0,
          targetNx: null,
          targetNy: null,
          taggedMethodology: null,
          taggedCredibility: null,
          methodologyCorrect: false,
          credibilityCorrect: false,
          feedbackText: "Read the abstract and limitations, then tag its methodology and credibility tier.",
          feedbackTone: "neutral",
          clusterId: null
        };
      });
      this.threads = [];
      this.clusters = [];
      this.pillars = createInitialPillars();
      this.particles = [];
      this.selectedCardId = null;
      this.linkMode = false;
      this.linkSourceId = null;
      this.linkDragPointer = null;
      this.completed = false;
      this.completedNotified = false;
      this.layoutCards();
    }
    startGame() {
      this.screen = "playing";
      this.audio.unlockAndStartBgm();
      this.audio.play("tag", { volume: 0.5 });
      const { width } = this.renderer.getViewportSize();
      if (width >= 960) {
        this.selectedCardId = "s1";
        this.inspectorOpen = true;
      } else {
        this.selectedCardId = null;
        this.inspectorOpen = false;
      }
      this.layoutCards();
      this.callbacks.onStateChange();
    }
    resetDesk() {
      this.initCards();
      if (this.screen === "playing") {
        const { width } = this.renderer.getViewportSize();
        if (width >= 960) {
          this.selectedCardId = "s1";
          this.inspectorOpen = true;
        }
      }
      this.callbacks.onPendingLink(null);
      this.callbacks.onToast("Seminar desk reset. All 6 sources are ready to evaluate.", "neutral");
      this.callbacks.onStateChange();
    }
    resize(width, height, inspectorWidth, topHudHeight) {
      this.inspectorWidth = inspectorWidth;
      this.topHudHeight = topHudHeight;
      this.renderer.resize(width, height);
      this.layoutCards();
    }
    setInspectorOpen(open) {
      this.inspectorOpen = open;
      this.layoutCards();
      this.callbacks.onStateChange();
    }
    toggleLinkMode(force) {
      this.linkMode = force !== void 0 ? force : !this.linkMode;
      this.linkSourceId = null;
      this.linkDragPointer = null;
      this.callbacks.onPendingLink(null);
      if (this.linkMode) {
        this.callbacks.onToast(
          "Link Mode active: tap a source card, then tap a second card to weave a thread.",
          "neutral"
        );
      }
      this.callbacks.onStateChange();
    }
    startLinkFromCard(cardId) {
      this.linkMode = true;
      this.linkSourceId = cardId;
      this.linkDragPointer = null;
      const src = SOURCE_MAP2.get(cardId);
      this.callbacks.onToast(
        `Now tap any other source card to link with ${src?.code ?? "this source"}.`,
        "neutral"
      );
      this.callbacks.onStateChange();
    }
    selectCard(id) {
      this.selectedCardId = id;
      if (id !== null) {
        this.inspectorOpen = true;
        this.layoutCards();
      }
      this.callbacks.onStateChange();
    }
    layoutCards() {
      const bounds = this.renderer.getWorkspaceBounds(
        this.inspectorOpen,
        this.inspectorWidth,
        this.topHudHeight
      );
      const dims = this.renderer.computeCardDimensions(bounds);
      const isShort = bounds.h < 350;
      const padX = dims.w / 2 + 12;
      const padY = dims.h / 2 + (isShort ? 8 : 18);
      const usableW = Math.max(10, bounds.w - padX * 2);
      const usableH = Math.max(10, bounds.h - padY * 2);
      for (const card of this.cards) {
        card.w = dims.w;
        card.h = dims.h;
        card.nx = Math.max(0, Math.min(1, card.nx));
        card.ny = Math.max(0, Math.min(1, card.ny));
        const mappedNy = isShort ? Math.max(0, Math.min(1, (card.ny - 0.16) / 0.64)) : card.ny;
        card.x = bounds.x + padX + card.nx * usableW;
        card.y = bounds.y + padY + mappedNy * usableH;
      }
    }
    tagCard(id, methodology, credibility) {
      const card = this.cards.find((c) => c.id === id);
      const src = SOURCE_MAP2.get(id);
      if (!card || !src) return;
      if (methodology !== void 0) {
        card.taggedMethodology = methodology;
        card.methodologyCorrect = methodology === src.expectedMethodology;
      }
      if (credibility !== void 0) {
        card.taggedCredibility = credibility;
        card.credibilityCorrect = credibility === src.expectedCredibility;
      }
      if (card.methodologyCorrect && card.credibilityCorrect) {
        card.feedbackText = `Verified! ${src.code} is accurately tagged as a ${src.expectedMethodology} (${src.expectedCredibility}).`;
        card.feedbackTone = "good";
        this.audio.play("connect", { volume: 0.55 });
        this.spawnBurst(card.x, card.y, "#1b7f67", 10);
      } else if (card.taggedMethodology !== null && !card.methodologyCorrect && methodology !== void 0) {
        card.feedbackText = `Re-check methodology: ${src.methodologyHint}`;
        card.feedbackTone = "hint";
        this.audio.play("nudge", { volume: 0.5 });
      } else if (card.taggedCredibility !== null && !card.credibilityCorrect && credibility !== void 0) {
        card.feedbackText = `Re-check credibility tier: ${src.credibilityHint}`;
        card.feedbackTone = "hint";
        this.audio.play("nudge", { volume: 0.5 });
      } else {
        card.feedbackText = card.methodologyCorrect ? "Methodology looks spot-on! Now evaluate its Credibility Tier." : "Credibility tier looks spot-on! Now tag its Methodology.";
        card.feedbackTone = "good";
        this.audio.play("tag", { volume: 0.55 });
      }
      this.evaluateSynthesisProgress();
      this.callbacks.onStateChange();
    }
    connectCards(fromId, toId, type) {
      if (fromId === toId) return;
      const pairKey = [fromId, toId].sort().join("-");
      const evaluation = evaluateRelationship(fromId, toId, type);
      const existing = this.threads.find(
        (t) => [t.fromId, t.toId].sort().join("-") === pairKey
      );
      if (existing) {
        existing.type = type;
        existing.valid = evaluation.valid;
        existing.feedback = evaluation.feedback;
      } else {
        this.threads.push({
          id: `th-${pairKey}`,
          fromId,
          toId,
          type,
          valid: evaluation.valid,
          feedback: evaluation.feedback,
          createdAt: this.time
        });
      }
      const cardA = this.cards.find((c) => c.id === fromId);
      const cardB = this.cards.find((c) => c.id === toId);
      if (evaluation.valid) {
        this.audio.play("connect", { volume: 0.65 });
        if (cardA && cardB) {
          this.spawnBurst(
            (cardA.x + cardB.x) / 2,
            (cardA.y + cardB.y) / 2,
            RELATION_META[type].color,
            12
          );
        }
        this.callbacks.onToast(evaluation.feedback, "good");
      } else {
        this.audio.play("nudge", { volume: 0.55 });
        this.callbacks.onToast(evaluation.feedback, "hint");
      }
      this.linkSourceId = null;
      this.linkDragPointer = null;
      this.callbacks.onPendingLink(null);
      this.evaluateSynthesisProgress();
      this.callbacks.onStateChange();
    }
    removeThread(threadId) {
      this.threads = this.threads.filter((t) => t.id !== threadId);
      this.audio.play("drop", { volume: 0.45 });
      this.callbacks.onPendingLink(null);
      this.evaluateSynthesisProgress();
      this.callbacks.onStateChange();
    }
    checkSynthesisFeedback() {
      const untagged = this.cards.filter(
        (c) => !c.methodologyCorrect || !c.credibilityCorrect
      );
      const invalidThreads = this.threads.filter((t) => !t.valid);
      if (this.completed) {
        this.callbacks.onToast(
          "Your literature-review matrix is complete! Open Essay Pillars to view your full nuanced thesis.",
          "celebrate"
        );
        return;
      }
      if (invalidThreads.length > 0) {
        const t = invalidThreads[0];
        const sA = SOURCE_MAP2.get(t.fromId)?.code ?? t.fromId;
        const sB = SOURCE_MAP2.get(t.toId)?.code ?? t.toId;
        this.callbacks.onToast(
          `Check thread ${sA} \u2194 ${sB}: ${t.feedback}`,
          "hint"
        );
        this.audio.play("nudge", { volume: 0.5 });
        return;
      }
      if (untagged.length > 0) {
        const next = untagged[0];
        const src = SOURCE_MAP2.get(next.id);
        this.selectCard(next.id);
        this.callbacks.onToast(
          `${untagged.length} source${untagged.length > 1 ? "s" : ""} still need tagging. Inspect ${src.code} (${src.shortAuthor}) in the panel.`,
          "neutral"
        );
        this.audio.play("tag", { volume: 0.5 });
        return;
      }
      const nextLocked = this.pillars.find((p) => !p.unlocked);
      if (nextLocked) {
        this.callbacks.onToast(
          `Next step for Pillar ${nextLocked.number}: ${nextLocked.requirementText}`,
          "neutral"
        );
        this.audio.play("tag", { volume: 0.5 });
      }
    }
    evaluateSynthesisProgress() {
      const isTagged = (id) => {
        const c = this.cards.find((card) => card.id === id);
        return Boolean(c && c.methodologyCorrect && c.credibilityCorrect);
      };
      const hasValidLink = (a, b, type) => this.threads.some(
        (t) => t.valid && t.type === type && (t.fromId === a && t.toId === b || t.fromId === b && t.toId === a)
      );
      const s12 = hasValidLink("s1", "s2", "corroborates");
      const s23 = hasValidLink("s2", "s3", "corroborates");
      const s13 = hasValidLink("s1", "s3", "corroborates");
      const coolingConnectedCount = [s12, s23, s13].filter(Boolean).length;
      const coolingClusterReady = isTagged("s1") && isTagged("s2") && isTagged("s3") && coolingConnectedCount >= 2;
      const equityClusterReady = isTagged("s4") && isTagged("s6") && hasValidLink("s4", "s6", "corroborates");
      const prevClusterIds = new Set(this.clusters.map((c) => c.id));
      const nextClusters = [];
      for (const card of this.cards) {
        card.clusterId = null;
      }
      if (coolingClusterReady) {
        const existing = this.clusters.find((c) => c.id === "cluster-cooling");
        nextClusters.push({
          id: "cluster-cooling",
          label: "Thermal Cooling Consensus",
          sourceIds: ["s1", "s2", "s3"],
          color: "#1b7f67",
          solidifiedAt: existing ? existing.solidifiedAt : this.time
        });
        for (const id of ["s1", "s2", "s3"]) {
          const c = this.cards.find((card) => card.id === id);
          if (c) c.clusterId = "cluster-cooling";
        }
        if (!prevClusterIds.has("cluster-cooling")) {
          this.onClusterSolidified("Thermal Cooling Consensus", ["s1", "s2", "s3"], "#1b7f67");
          this.nudgeClusterFormation([
            { id: "s1", nx: 0.06, ny: 0.22 },
            { id: "s2", nx: 0.5, ny: 0.18 },
            { id: "s3", nx: 0.94, ny: 0.22 }
          ]);
        }
      }
      if (equityClusterReady) {
        const existing = this.clusters.find((c) => c.id === "cluster-equity");
        nextClusters.push({
          id: "cluster-equity",
          label: "Equity & Climate Trade-Offs",
          sourceIds: ["s4", "s6"],
          color: "#b86f14",
          solidifiedAt: existing ? existing.solidifiedAt : this.time
        });
        for (const id of ["s4", "s6"]) {
          const c = this.cards.find((card) => card.id === id);
          if (c) c.clusterId = "cluster-equity";
        }
        if (!prevClusterIds.has("cluster-equity")) {
          this.onClusterSolidified("Equity & Climate Trade-Offs", ["s4", "s6"], "#b86f14");
        }
      }
      this.clusters = nextClusters;
      const hasComplicatesToCooling = ["s4", "s6"].some(
        (nuanceId) => ["s1", "s2", "s3"].some((coolId) => hasValidLink(nuanceId, coolId, "complicates"))
      );
      const hasContradictsToCooling = ["s1", "s2", "s3"].some(
        (coolId) => hasValidLink("s5", coolId, "contradicts")
      );
      const unlockStates = [
        coolingClusterReady,
        isTagged("s4") && isTagged("s6") && hasComplicatesToCooling,
        isTagged("s5") && hasContradictsToCooling
      ];
      this.pillars.forEach((pillar, idx) => {
        const wasUnlocked = pillar.unlocked;
        pillar.unlocked = unlockStates[idx];
        if (!wasUnlocked && pillar.unlocked) {
          this.audio.play("pillar", { volume: 0.72 });
          this.callbacks.onPillarUnlocked(pillar);
          const { width, height } = this.renderer.getViewportSize();
          this.spawnBurst(width * 0.4, height * 0.45, "#d49424", 22);
        }
      });
      this.completed = this.pillars.every((p) => p.unlocked);
      if (this.completed && !this.completedNotified) {
        this.completedNotified = true;
        this.callbacks.onAllComplete();
      }
    }
    onClusterSolidified(label, ids, color) {
      this.audio.play("cluster", { volume: 0.7 });
      for (const id of ids) {
        const card = this.cards.find((c) => c.id === id);
        if (card) {
          this.spawnBurst(card.x, card.y, color, 14);
        }
      }
      this.callbacks.onToast(
        `Evidence Cluster solidified: "${label}"! Corroborating sources merged.`,
        "celebrate"
      );
    }
    nudgeClusterFormation(targets) {
      for (const t of targets) {
        const c = this.cards.find((card) => card.id === t.id);
        if (c && c.id !== this.draggingCardId) {
          c.targetNx = t.nx;
          c.targetNy = t.ny;
        }
      }
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.4;
        const speed = 45 + Math.random() * 95;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 15,
          life: 0.65 + Math.random() * 0.45,
          maxLife: 1.1,
          size: 2.5 + Math.random() * 3,
          color
        });
      }
    }
    bindPointerEvents(canvas) {
      const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };
      canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        const pos = getPos(e);
        const hitThread = this.hitTestThreadMidpoint(pos.x, pos.y);
        if (hitThread) {
          const thread = this.threads.find((t) => t.id === hitThread.threadId);
          if (thread) {
            this.audio.play("tag", { volume: 0.5 });
            this.callbacks.onPendingLink({
              fromId: thread.fromId,
              toId: thread.toId,
              existingThreadId: thread.id,
              screenX: hitThread.x,
              screenY: hitThread.y
            });
            return;
          }
        }
        const pinCard = this.hitTestPin(pos.x, pos.y);
        if (pinCard) {
          canvas.setPointerCapture(e.pointerId);
          this.pointerDownMode = "pin";
          this.linkSourceId = pinCard.id;
          this.linkDragPointer = { x: pos.x, y: pos.y };
          this.audio.play("pickup", { volume: 0.5 });
          this.callbacks.onPendingLink(null);
          this.callbacks.onStateChange();
          return;
        }
        const card = this.hitTestCard(pos.x, pos.y);
        if (card) {
          if (this.linkMode) {
            if (!this.linkSourceId) {
              this.linkSourceId = card.id;
              this.audio.play("pickup", { volume: 0.5 });
              const src = SOURCE_MAP2.get(card.id);
              this.callbacks.onToast(
                `Selected ${src?.code ?? "source"}. Now tap another card to connect.`,
                "neutral"
              );
              this.callbacks.onStateChange();
            } else if (this.linkSourceId === card.id) {
              this.linkSourceId = null;
              this.callbacks.onStateChange();
            } else {
              const fromCard = this.cards.find((c) => c.id === this.linkSourceId);
              const midX = fromCard ? (fromCard.x + card.x) / 2 : pos.x;
              const midY = fromCard ? (fromCard.y + card.y) / 2 : pos.y;
              this.audio.play("tag", { volume: 0.55 });
              this.callbacks.onPendingLink({
                fromId: this.linkSourceId,
                toId: card.id,
                screenX: midX,
                screenY: midY
              });
            }
            return;
          }
          canvas.setPointerCapture(e.pointerId);
          this.pointerDownMode = "card";
          this.draggingCardId = card.id;
          card.targetNx = null;
          card.targetNy = null;
          this.dragOffsetX = pos.x - card.x;
          this.dragOffsetY = pos.y - card.y;
          this.dragStartX = pos.x;
          this.dragStartY = pos.y;
          this.didDragMove = false;
          this.audio.play("pickup", { volume: 0.5 });
          this.callbacks.onPendingLink(null);
          return;
        }
        this.callbacks.onPendingLink(null);
        if (this.linkSourceId) {
          this.linkSourceId = null;
          this.callbacks.onStateChange();
        }
      });
      canvas.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing") return;
        const pos = getPos(e);
        const hovered = this.hitTestCard(pos.x, pos.y);
        this.hoveredCardId = hovered ? hovered.id : null;
        if (this.pointerDownMode === "pin" && this.linkSourceId) {
          this.linkDragPointer = { x: pos.x, y: pos.y };
          return;
        }
        if (this.pointerDownMode === "card" && this.draggingCardId) {
          const card = this.cards.find((c) => c.id === this.draggingCardId);
          if (!card) return;
          const dist = Math.hypot(pos.x - this.dragStartX, pos.y - this.dragStartY);
          if (dist > 6) {
            this.didDragMove = true;
          }
          const bounds = this.renderer.getWorkspaceBounds(
            this.inspectorOpen,
            this.inspectorWidth,
            this.topHudHeight
          );
          const padX = card.w / 2 + 12;
          const padY = card.h / 2 + 18;
          const usableW = Math.max(10, bounds.w - padX * 2);
          const usableH = Math.max(10, bounds.h - padY * 2);
          const nextX = Math.max(
            bounds.x + padX,
            Math.min(bounds.x + bounds.w - padX, pos.x - this.dragOffsetX)
          );
          const nextY = Math.max(
            bounds.y + padY,
            Math.min(bounds.y + bounds.h - padY, pos.y - this.dragOffsetY)
          );
          card.x = nextX;
          card.y = nextY;
          card.nx = (nextX - (bounds.x + padX)) / usableW;
          card.ny = (nextY - (bounds.y + padY)) / usableH;
        }
        if (this.pointerDownMode === "card") {
          canvas.style.cursor = "grabbing";
        } else if (this.pointerDownMode === "pin" || this.linkMode) {
          canvas.style.cursor = "crosshair";
        } else if (this.hitTestPin(pos.x, pos.y) || this.hitTestThreadMidpoint(pos.x, pos.y)) {
          canvas.style.cursor = "pointer";
        } else if (hovered) {
          canvas.style.cursor = "grab";
        } else {
          canvas.style.cursor = "default";
        }
      });
      const endPointer = (e) => {
        if (this.screen !== "playing") return;
        const pos = getPos(e);
        if (this.pointerDownMode === "pin" && this.linkSourceId) {
          const target = this.hitTestCard(pos.x, pos.y);
          if (target && target.id !== this.linkSourceId) {
            const fromCard = this.cards.find((c) => c.id === this.linkSourceId);
            const midX = fromCard ? (fromCard.x + target.x) / 2 : pos.x;
            const midY = fromCard ? (fromCard.y + target.y) / 2 : pos.y;
            this.audio.play("tag", { volume: 0.55 });
            this.callbacks.onPendingLink({
              fromId: this.linkSourceId,
              toId: target.id,
              screenX: midX,
              screenY: midY
            });
          } else {
            this.linkSourceId = null;
          }
          this.linkDragPointer = null;
          this.pointerDownMode = "none";
          this.callbacks.onStateChange();
          return;
        }
        if (this.pointerDownMode === "card" && this.draggingCardId) {
          const cardId = this.draggingCardId;
          this.draggingCardId = null;
          this.pointerDownMode = "none";
          if (!this.didDragMove) {
            this.selectCard(cardId);
            this.audio.play("tag", { volume: 0.5 });
          } else {
            this.selectedCardId = cardId;
            this.audio.play("drop", { volume: 0.55 });
            this.callbacks.onStateChange();
          }
        }
      };
      canvas.addEventListener("pointerup", endPointer);
      canvas.addEventListener("pointercancel", endPointer);
    }
    hitTestCard(x, y) {
      const ordered = [...this.cards].sort((a, b) => {
        if (a.id === this.selectedCardId) return 1;
        if (b.id === this.selectedCardId) return -1;
        return 0;
      });
      for (let i = ordered.length - 1; i >= 0; i--) {
        const c = ordered[i];
        if (x >= c.x - c.w / 2 && x <= c.x + c.w / 2 && y >= c.y - c.h / 2 && y <= c.y + c.h / 2) {
          return c;
        }
      }
      return null;
    }
    hitTestPin(x, y) {
      for (let i = this.cards.length - 1; i >= 0; i--) {
        const c = this.cards[i];
        const pin = this.renderer.getPinPosition(c);
        if (Math.hypot(x - pin.x, y - pin.y) <= pin.r + 7) {
          return c;
        }
      }
      return null;
    }
    hitTestThreadMidpoint(x, y) {
      for (const hit of this.renderer.threadMidpoints) {
        if (x >= hit.x - hit.w / 2 && x <= hit.x + hit.w / 2 && y >= hit.y - hit.h / 2 && y <= hit.y + hit.h / 2) {
          return hit;
        }
      }
      return null;
    }
    step(dt) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      this.time += clampedDt;
      let needsLayout = false;
      for (const card of this.cards) {
        const targetLift = card.id === this.draggingCardId ? 1 : card.id === this.hoveredCardId ? 0.25 : 0;
        card.lift += (targetLift - card.lift) * Math.min(1, clampedDt * 14);
        if (card.targetNx !== null && card.targetNy !== null) {
          const dx = card.targetNx - card.nx;
          const dy = card.targetNy - card.ny;
          if (Math.hypot(dx, dy) < 4e-3) {
            card.nx = card.targetNx;
            card.ny = card.targetNy;
            card.targetNx = null;
            card.targetNy = null;
          } else {
            const factor = Math.min(1, clampedDt * 5.5);
            card.nx += dx * factor;
            card.ny += dy * factor;
          }
          needsLayout = true;
        }
      }
      if (needsLayout) {
        this.layoutCards();
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= clampedDt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        } else {
          p.x += p.vx * clampedDt;
          p.y += p.vy * clampedDt;
          p.vy += 85 * clampedDt;
        }
      }
    }
    render() {
      this.renderer.render({
        cards: this.cards,
        threads: this.threads,
        clusters: this.clusters,
        particles: this.particles,
        selectedCardId: this.selectedCardId,
        hoveredCardId: this.hoveredCardId,
        draggingCardId: this.draggingCardId,
        linkMode: this.linkMode,
        linkSourceId: this.linkSourceId,
        linkDragPointer: this.linkDragPointer,
        inspectorOpen: this.inspectorOpen,
        inspectorWidth: this.inspectorWidth,
        topHudHeight: this.topHudHeight,
        time: this.time,
        isTitle: this.screen === "title"
      });
    }
    getStateSnapshot() {
      const taggedCount = this.cards.filter(
        (c) => c.methodologyCorrect && c.credibilityCorrect
      ).length;
      const validThreadsCount = this.threads.filter((t) => t.valid).length;
      const pillarsUnlocked = this.pillars.filter((p) => p.unlocked).length;
      const score = taggedCount * 100 + validThreadsCount * 75 + pillarsUnlocked * 250;
      const selected = this.cards.find((c) => c.id === this.selectedCardId);
      return {
        screen: this.screen,
        score,
        lives: 3,
        taggedCount,
        totalSources: this.cards.length,
        validThreadsCount,
        clustersCount: this.clusters.length,
        pillarsUnlocked,
        totalPillars: this.pillars.length,
        completed: this.completed,
        selectedCardId: this.selectedCardId,
        linkMode: this.linkMode,
        player: {
          x: selected ? Math.round(selected.x) : 0,
          y: selected ? Math.round(selected.y) : 0,
          selectedCardId: this.selectedCardId
        }
      };
    }
  };

  // src/main.ts
  var SOURCE_MAP3 = new Map(SOURCES.map((s) => [s.id, s]));
  function getEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const canvas = getEl("desk-canvas");
    const titleOverlay = getEl("title-overlay");
    const btnStart = getEl("btn-start");
    const hudTop = getEl("hud-top");
    const statTagged = getEl("stat-tagged");
    const statThreads = getEl("stat-threads");
    const statPillars = getEl("stat-pillars");
    const btnLinkMode = getEl("btn-link-mode");
    const btnCheck = getEl("btn-check");
    const btnPillars = getEl("btn-pillars");
    const btnGuide = getEl("btn-guide");
    const btnMute = getEl("btn-mute");
    const btnReset = getEl("btn-reset");
    const inspectorPanel = getEl("inspector-panel");
    const inspectorReopen = getEl("inspector-reopen");
    const btnCloseInspector = getEl("btn-close-inspector");
    const inspCode = getEl("insp-code");
    const inspVenue = getEl("insp-venue");
    const inspTitle = getEl("insp-title");
    const inspAuthor = getEl("insp-author");
    const inspAbstract = getEl("insp-abstract");
    const inspLimitation = getEl("insp-limitation");
    const inspMethodStatus = getEl("insp-method-status");
    const inspCredStatus = getEl("insp-cred-status");
    const inspMethodGrid = getEl("insp-method-grid");
    const inspCredStack = getEl("insp-cred-stack");
    const inspFeedback = getEl("insp-feedback");
    const btnInspLink = getEl("btn-insp-link");
    const linkPicker = getEl("link-picker");
    const pickerTitle = getEl("picker-title");
    const btnPickerClose = getEl("btn-picker-close");
    const btnPickerRemove = getEl("btn-picker-remove");
    const guideBanner = getEl("guide-banner");
    const btnDismissGuide = getEl("btn-dismiss-guide");
    const toastBanner = getEl("toast-banner");
    const pillarsModal = getEl("pillars-modal");
    const pillarsList = getEl("pillars-list");
    const btnClosePillars = getEl("btn-close-pillars");
    const audio = new DeskAudio();
    void audio.init();
    let toastTimer = null;
    let pendingLink = null;
    let guideDismissed = false;
    const showToast = (message, tone) => {
      toastBanner.textContent = message;
      toastBanner.className = `visible ${tone}`;
      if (toastTimer !== null) {
        window.clearTimeout(toastTimer);
      }
      toastTimer = window.setTimeout(() => {
        toastBanner.classList.remove("visible");
      }, 4600);
    };
    const renderLinkPicker = (req) => {
      pendingLink = req;
      if (!req) {
        linkPicker.classList.add("hidden");
        return;
      }
      const sA = SOURCE_MAP3.get(req.fromId);
      const sB = SOURCE_MAP3.get(req.toId);
      pickerTitle.textContent = `Connect ${sA?.code ?? req.fromId} \u2194 ${sB?.code ?? req.toId}`;
      if (req.existingThreadId) {
        btnPickerRemove.classList.remove("hidden");
      } else {
        btnPickerRemove.classList.add("hidden");
      }
      linkPicker.classList.remove("hidden");
      const pw = 252;
      const ph = req.existingThreadId ? 245 : 210;
      const left = Math.max(12, Math.min(window.innerWidth - pw - 12, req.screenX - pw / 2));
      const top = Math.max(64, Math.min(window.innerHeight - ph - 12, req.screenY - ph / 2));
      linkPicker.style.left = `${Math.round(left)}px`;
      linkPicker.style.top = `${Math.round(top)}px`;
    };
    const renderPillarsModal = () => {
      pillarsList.innerHTML = "";
      for (const pillar of game.pillars) {
        const item = document.createElement("div");
        item.className = `pillar-item${pillar.unlocked ? " unlocked" : ""}`;
        item.innerHTML = `
        <div class="pillar-top">
          <strong>Pillar ${pillar.number}: ${pillar.title}</strong>
          <span class="pillar-status">${pillar.unlocked ? "Unlocked \u2713" : "Locked"}</span>
        </div>
        <p class="pillar-text">
          ${pillar.unlocked ? pillar.thesisContribution : `<em>Unlock condition:</em> ${pillar.requirementText}`}
        </p>
      `;
        pillarsList.appendChild(item);
      }
      if (game.completed) {
        const thesis = document.createElement("div");
        thesis.className = "thesis-box";
        thesis.innerHTML = `
        <h3>\u2605 Complete Synthesized Seminar Thesis</h3>
        <p>${SYNTHESIZED_THESIS}</p>
      `;
        pillarsList.appendChild(thesis);
      }
    };
    const syncUI = () => {
      const snap = game.getStateSnapshot();
      if (snap.screen === "title") {
        titleOverlay.classList.remove("hidden");
        hudTop.classList.add("hidden");
        inspectorPanel.classList.add("hidden");
        inspectorReopen.classList.add("hidden");
        guideBanner.classList.add("hidden");
        return;
      }
      titleOverlay.classList.add("hidden");
      hudTop.classList.remove("hidden");
      inspectorPanel.classList.remove("hidden");
      if (!guideDismissed && window.innerWidth >= 820 && window.innerHeight >= 500) {
        guideBanner.classList.remove("hidden");
      } else {
        guideBanner.classList.add("hidden");
      }
      statTagged.textContent = `${snap.taggedCount}/${snap.totalSources}`;
      statThreads.textContent = `${snap.validThreadsCount}`;
      statPillars.textContent = `${snap.pillarsUnlocked}/${snap.totalPillars}`;
      btnLinkMode.classList.toggle("active", game.linkMode);
      btnLinkMode.textContent = game.linkMode ? "Linking\u2026 (Cancel)" : "Link Sources";
      btnPillars.classList.toggle("pillar-ready", snap.pillarsUnlocked > 0);
      btnPillars.textContent = snap.pillarsUnlocked === snap.totalPillars ? "\u2605 Essay Thesis Ready" : `Essay Pillars (${snap.pillarsUnlocked}/3)`;
      btnMute.textContent = audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      inspectorPanel.classList.toggle("collapsed", !game.inspectorOpen);
      inspectorReopen.classList.toggle("hidden", game.inspectorOpen);
      const card = game.cards.find((c) => c.id === game.selectedCardId) ?? game.cards[0];
      const src = SOURCE_MAP3.get(card.id);
      const fullyVerified = card.methodologyCorrect && card.credibilityCorrect;
      inspCode.textContent = src.code;
      inspCode.className = `source-badge${fullyVerified ? " verified" : ""}`;
      inspVenue.textContent = src.peerReviewed ? `${src.venue} \xB7 Peer-Reviewed` : `${src.venue}`;
      inspVenue.className = `venue-pill${src.peerReviewed ? "" : " preprint"}`;
      inspTitle.textContent = src.title;
      inspAuthor.textContent = `${src.authors} (${src.year}) \xB7 ${src.sampleSummary}`;
      inspAbstract.textContent = src.abstract;
      inspLimitation.textContent = src.limitation;
      inspMethodStatus.textContent = card.methodologyCorrect ? "\u2713 Accurate" : card.taggedMethodology ? "Check clue" : "";
      inspMethodStatus.style.color = card.methodologyCorrect ? "#1b7f67" : "#b86f14";
      inspCredStatus.textContent = card.credibilityCorrect ? "\u2713 Accurate" : card.taggedCredibility ? "Check clue" : "";
      inspCredStatus.style.color = card.credibilityCorrect ? "#1b7f67" : "#b86f14";
      inspMethodGrid.innerHTML = "";
      for (const method of METHODOLOGIES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-choice";
        if (card.taggedMethodology === method) {
          btn.classList.add(card.methodologyCorrect ? "selected-correct" : "selected-hint");
        }
        btn.textContent = method;
        btn.addEventListener("click", () => {
          game.tagCard(card.id, method, void 0);
        });
        inspMethodGrid.appendChild(btn);
      }
      inspCredStack.innerHTML = "";
      for (const tier of CREDIBILITY_TIERS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-choice";
        if (card.taggedCredibility === tier) {
          btn.classList.add(card.credibilityCorrect ? "selected-correct" : "selected-hint");
        }
        btn.textContent = tier;
        btn.addEventListener("click", () => {
          game.tagCard(card.id, void 0, tier);
        });
        inspCredStack.appendChild(btn);
      }
      inspFeedback.textContent = card.feedbackText;
      inspFeedback.className = `feedback-box ${card.feedbackTone}`;
      btnInspLink.textContent = `Weave Thread from ${src.code} \u2192`;
      if (!pillarsModal.classList.contains("hidden")) {
        renderPillarsModal();
      }
    };
    const game = new SynthesisGame(canvas, audio, {
      onStateChange: syncUI,
      onToast: showToast,
      onPendingLink: renderLinkPicker,
      onPillarUnlocked: (pillar) => {
        showToast(
          `\u2605 Unlocked Pillar ${pillar.number}: ${pillar.title}! Open Essay Pillars to review.`,
          "celebrate"
        );
      },
      onAllComplete: () => {
        renderPillarsModal();
        pillarsModal.classList.remove("hidden");
      }
    });
    btnStart.addEventListener("click", () => {
      game.startGame();
      handleResize();
    });
    btnLinkMode.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      game.toggleLinkMode();
    });
    btnCheck.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      game.checkSynthesisFeedback();
    });
    btnPillars.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.play("tag", { volume: 0.45 });
      renderPillarsModal();
      pillarsModal.classList.remove("hidden");
    });
    btnClosePillars.addEventListener("click", () => {
      pillarsModal.classList.add("hidden");
    });
    pillarsModal.addEventListener("click", (e) => {
      if (e.target === pillarsModal) {
        pillarsModal.classList.add("hidden");
      }
    });
    btnGuide.addEventListener("click", () => {
      guideDismissed = false;
      guideBanner.classList.toggle("hidden");
    });
    btnDismissGuide.addEventListener("click", () => {
      guideDismissed = true;
      guideBanner.classList.add("hidden");
    });
    btnMute.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      audio.toggleMute();
      syncUI();
    });
    btnReset.addEventListener("click", () => {
      game.resetDesk();
    });
    btnCloseInspector.addEventListener("click", () => {
      game.setInspectorOpen(false);
    });
    inspectorReopen.addEventListener("click", () => {
      if (!game.selectedCardId) {
        game.selectCard("s1");
      } else {
        game.setInspectorOpen(true);
      }
    });
    btnInspLink.addEventListener("click", () => {
      const id = game.selectedCardId ?? "s1";
      if (window.innerWidth < 820) {
        game.setInspectorOpen(false);
      }
      game.startLinkFromCard(id);
    });
    linkPicker.querySelectorAll(".rel-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!pendingLink) return;
        const rel = btn.dataset.rel;
        game.connectCards(pendingLink.fromId, pendingLink.toId, rel);
      });
    });
    btnPickerClose.addEventListener("click", () => {
      renderLinkPicker(null);
    });
    btnPickerRemove.addEventListener("click", () => {
      if (pendingLink?.existingThreadId) {
        game.removeThread(pendingLink.existingThreadId);
      }
    });
    window.addEventListener("keydown", (e) => {
      if (game.screen !== "playing") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          game.startGame();
          handleResize();
        }
        return;
      }
      if (e.key === "Escape") {
        renderLinkPicker(null);
        pillarsModal.classList.add("hidden");
        if (game.linkMode) game.toggleLinkMode(false);
      } else if (e.key.toLowerCase() === "l") {
        game.toggleLinkMode();
      } else if (e.key.toLowerCase() === "m") {
        audio.toggleMute();
        syncUI();
      }
    });
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const inspW = w <= 960 ? 300 : 344;
      const topH = hudTop.classList.contains("hidden") ? 54 : Math.max(50, hudTop.offsetHeight);
      game.resize(w, h, inspW, topH);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    window.game = {
      get state() {
        return game.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          game.step(dt);
        }
        game.render();
      },
      pause() {
        game.paused = true;
      },
      resume() {
        game.paused = false;
      },
      startGame() {
        game.startGame();
        handleResize();
      },
      resetDesk() {
        game.resetDesk();
      },
      selectCard(id) {
        game.selectCard(id);
      },
      tagCard(id, methodology, credibility) {
        game.tagCard(id, methodology, credibility);
      },
      connectCards(fromId, toId, type) {
        game.connectCards(fromId, toId, type);
      }
    };
    syncUI();
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = (now - lastTime) / 1e3;
      lastTime = now;
      if (!game.paused) {
        game.step(dt);
      }
      game.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zb3VyY2VzLnRzIiwgIi4uL3NyYy9kZXNrL0Rlc2tSZW5kZXJlci50cyIsICIuLi9zcmMvZ2FtZS9TeW50aGVzaXNHYW1lLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBEZXNrQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjaXRhdGlvbl9zeW50aGVzaXNfZGVza19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWR5X2JnbS5tcDMnLFxuICAgICAgcGlja3VwOiAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2JyxcbiAgICAgIGRyb3A6ICdhc3NldHMvYXVkaW8vc2Z4X2Ryb3Aud2F2JyxcbiAgICAgIHRhZzogJ2Fzc2V0cy9hdWRpby9zZnhfdGFnLndhdicsXG4gICAgICBjb25uZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb25uZWN0LndhdicsXG4gICAgICBudWRnZTogJ2Fzc2V0cy9hdWRpby9zZnhfbnVkZ2Uud2F2JyxcbiAgICAgIGNsdXN0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2NsdXN0ZXIud2F2JyxcbiAgICAgIHBpbGxhcjogJ2Fzc2V0cy9hdWRpby9zZnhfcGlsbGFyLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMubWFuYWdlci51bmxvY2soKS50aGVuKCgpID0+IHtcbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwbGF5KFxuICAgIGtleTogJ3BpY2t1cCcgfCAnZHJvcCcgfCAndGFnJyB8ICdjb25uZWN0JyB8ICdudWRnZScgfCAnY2x1c3RlcicgfCAncGlsbGFyJyxcbiAgICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC42NSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEFyZ3VtZW50UGlsbGFyLFxuICBDcmVkaWJpbGl0eVRpZXIsXG4gIE1ldGhvZG9sb2d5LFxuICBSZWxhdGlvblR5cGUsXG4gIFNvdXJjZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFJFU0VBUkNIX1FVRVNUSU9OID1cbiAgJ0RvIHVyYmFuIHRyZWUgY2Fub3BpZXMgYW5kIGdyZWVuIHJvb2ZzIHNpZ25pZmljYW50bHkgcmVkdWNlIHVyYmFuIGhlYXQgaXNsYW5kIHRlbXBlcmF0dXJlcyBhbmQgaW1wcm92ZSBjb21tdW5pdHkgaGVhbHRoIG91dGNvbWVzPyc7XG5cbmV4cG9ydCBjb25zdCBNRVRIT0RPTE9HSUVTOiBNZXRob2RvbG9neVtdID0gW1xuICAnTG9uZ2l0dWRpbmFsIENvaG9ydCcsXG4gICdNZXRhLUFuYWx5c2lzJyxcbiAgJ1JhbmRvbWl6ZWQgQ29udHJvbGxlZCBUcmlhbCcsXG4gICdRdWFsaXRhdGl2ZSBFdGhub2dyYXBoeScsXG4gICdDcm9zcy1TZWN0aW9uYWwgU3VydmV5JyxcbiAgJ0Nhc2UgU3R1ZHknLFxuXTtcblxuZXhwb3J0IGNvbnN0IENSRURJQklMSVRZX1RJRVJTOiBDcmVkaWJpbGl0eVRpZXJbXSA9IFtcbiAgJ0hpZ2ggXHUyMDE0IFBlZXItUmV2aWV3ZWQgUmlnb3InLFxuICAnTW9kZXJhdGUgXHUyMDE0IExpbWl0ZWQgU2NvcGUnLFxuICAnUHJlbGltaW5hcnkgXHUyMDE0IFNtYWxsIFNhbXBsZScsXG5dO1xuXG5leHBvcnQgY29uc3QgUkVMQVRJT05fTUVUQTogUmVjb3JkPFxuICBSZWxhdGlvblR5cGUsXG4gIHtcbiAgICBsYWJlbDogc3RyaW5nO1xuICAgIHNob3J0TGFiZWw6IHN0cmluZztcbiAgICBjb2xvcjogc3RyaW5nO1xuICAgIGJnOiBzdHJpbmc7XG4gICAgZGVzYzogc3RyaW5nO1xuICB9XG4+ID0ge1xuICBjb3Jyb2JvcmF0ZXM6IHtcbiAgICBsYWJlbDogJ0NvcnJvYm9yYXRlcycsXG4gICAgc2hvcnRMYWJlbDogJ0NvcnJvYm9yYXRlcycsXG4gICAgY29sb3I6ICcjMWI3ZjY3JyxcbiAgICBiZzogJyNlNWY1ZjAnLFxuICAgIGRlc2M6ICdTdXBwb3J0cyBvciByZWluZm9yY2VzIGZpbmRpbmdzJyxcbiAgfSxcbiAgY29tcGxpY2F0ZXM6IHtcbiAgICBsYWJlbDogJ0NvbXBsaWNhdGVzJyxcbiAgICBzaG9ydExhYmVsOiAnQ29tcGxpY2F0ZXMnLFxuICAgIGNvbG9yOiAnI2I4NmYxNCcsXG4gICAgYmc6ICcjZmRmMmRmJyxcbiAgICBkZXNjOiAnQWRkcyBlcXVpdHksIHNjb3BlLCBvciB0cmFkZS1vZmYgbnVhbmNlJyxcbiAgfSxcbiAgY29udHJhZGljdHM6IHtcbiAgICBsYWJlbDogJ0NvbnRyYWRpY3RzJyxcbiAgICBzaG9ydExhYmVsOiAnQ29udHJhZGljdHMnLFxuICAgIGNvbG9yOiAnI2JlM2IzYicsXG4gICAgYmc6ICcjZmNlOGU4JyxcbiAgICBkZXNjOiAnRGlyZWN0bHkgY2hhbGxlbmdlcyBvciBvcHBvc2VzIGNsYWltcycsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU09VUkNFUzogU291cmNlRGF0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdzMScsXG4gICAgY29kZTogJ1MxJyxcbiAgICBhdXRob3JzOiAnRHIuIEVsZW5hIE1hcnF1ZXogJiBQcm9mLiBULiBPa2Fmb3InLFxuICAgIHllYXI6IDIwMjMsXG4gICAgc2hvcnRBdXRob3I6ICdNYXJxdWV6ICYgT2thZm9yICgyMDIzKScsXG4gICAgdGl0bGU6XG4gICAgICAnQ2Fub3B5IENvdmVyIGFuZCBTdXJmYWNlIFRlbXBlcmF0dXJlIEFjcm9zcyAxNCBOb3J0aCBBbWVyaWNhbiBDaXRpZXM6IEEgMTItWWVhciBUcmFja2luZyBTdHVkeScsXG4gICAgc2hvcnRUaXRsZTogJzEyLVllYXIgQ2Fub3B5ICYgSGVhdCBUcmFja2luZyAoMTQgQ2l0aWVzKScsXG4gICAgdmVudWU6ICdKb3VybmFsIG9mIFVyYmFuIENsaW1hdG9sb2d5JyxcbiAgICBwZWVyUmV2aWV3ZWQ6IHRydWUsXG4gICAgc2FtcGxlU3VtbWFyeTogJzQxMiBjZW5zdXMgdHJhY3RzIFx1MjAyMiAxMiB5ZWFycycsXG4gICAgYWJzdHJhY3Q6XG4gICAgICAnVHJhY2tlZCBzYXRlbGxpdGUgdGhlcm1hbCBpbWFnZXJ5IGFuZCBuZWlnaGJvcmhvb2QgaG9zcGl0YWwgaGVhdC1hZG1pc3Npb25zIGFjcm9zcyAxNCBjaXRpZXMgKG4gPSA0MTIgY2Vuc3VzIHRyYWN0cykgb3ZlciAxMiB5ZWFycyBhcyBtdW5pY2lwYWwgdHJlZS1wbGFudGluZyBleHBhbmRlZC4gTmV3bHkgc2hhZGVkIHRyYWN0cyBzaG93ZWQgYSBjb25zaXN0ZW50IDIuMVx1MDBCMENcdTIwMTMzLjRcdTAwQjBDIGRyb3AgaW4gcGVhayBhZnRlcm5vb24gc3VyZmFjZSBoZWF0IGFuZCBhbiAxOCUgZGVjbGluZSBpbiBoZWF0LXJlbGF0ZWQgRVIgdmlzaXRzLicsXG4gICAgbGltaXRhdGlvbjpcbiAgICAgICdDb3VsZCBub3QgZnVsbHkgaXNvbGF0ZSBzdHJlZXQtdHJlZSBzaGFkaW5nIGZyb20gY29uY3VycmVudCBjb29sLXJvb2YgcmV0cm9maXRzIGluIDMgb2YgdGhlIDE0IGNpdGllcy4nLFxuICAgIGV4cGVjdGVkTWV0aG9kb2xvZ3k6ICdMb25naXR1ZGluYWwgQ29ob3J0JyxcbiAgICBleHBlY3RlZENyZWRpYmlsaXR5OiAnSGlnaCBcdTIwMTQgUGVlci1SZXZpZXdlZCBSaWdvcicsXG4gICAgbWV0aG9kb2xvZ3lIaW50OlxuICAgICAgJ0xvb2sgYXQgdGhlIHRpbWUgaG9yaXpvbjogdGhlIGF1dGhvcnMgdHJhY2tlZCB0aGUgc2FtZSA0MTIgY2Vuc3VzIHRyYWN0cyByZXBlYXRlZGx5IG92ZXIgMTIgeWVhcnMuJyxcbiAgICBjcmVkaWJpbGl0eUhpbnQ6XG4gICAgICAnUGVlci1yZXZpZXdlZCBqb3VybmFsLCBtdWx0aS1jaXR5IHNhbXBsZSAoMTQgY2l0aWVzLCA0MTIgdHJhY3RzKSwgYW5kIDEyIHllYXJzIG9mIHJlcGVhdGVkIHRoZXJtYWwgYW5kIGhvc3BpdGFsIGRhdGEuJyxcbiAgICB0aGVtZUdyb3VwOiAnY29vbGluZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3MyJyxcbiAgICBjb2RlOiAnUzInLFxuICAgIGF1dGhvcnM6ICdEci4gUHJpeWEgU3VicmFtYW5pYW4gZXQgYWwuJyxcbiAgICB5ZWFyOiAyMDI0LFxuICAgIHNob3J0QXV0aG9yOiAnU3VicmFtYW5pYW4gZXQgYWwuICgyMDI0KScsXG4gICAgdGl0bGU6XG4gICAgICAnQ29vbGluZyBFZmZpY2FjeSBvZiBVcmJhbiBHcmVlbiBJbmZyYXN0cnVjdHVyZTogQSBTeXN0ZW1hdGljIFN5bnRoZXNpcyBvZiA0OCBGaWVsZCBTdHVkaWVzJyxcbiAgICBzaG9ydFRpdGxlOiAnTWV0YS1BbmFseXNpcyBvZiA0OCBGaWVsZCBTdHVkaWVzJyxcbiAgICB2ZW51ZTogJ0Vudmlyb25tZW50YWwgUmVzZWFyY2ggU3ludGhlc2lzJyxcbiAgICBwZWVyUmV2aWV3ZWQ6IHRydWUsXG4gICAgc2FtcGxlU3VtbWFyeTogJzQ4IHN0dWRpZXMgXHUyMDIyIDE5IGNvdW50cmllcycsXG4gICAgYWJzdHJhY3Q6XG4gICAgICAnU3RhdGlzdGljYWxseSBwb29sZWQgdGVtcGVyYXR1cmUgZGF0YXNldHMgZnJvbSA0OCBpbmRlcGVuZGVudCBmaWVsZCBzdHVkaWVzIGFjcm9zcyAxOSBjb3VudHJpZXMgKDEsODUwIG1vbml0b3JlZCBibG9ja3MpLiBNYXR1cmUgdHJlZSBjYW5vcGllcyBsb3dlcmVkIGRheXRpbWUgYW1iaWVudCBhaXIgdGVtcGVyYXR1cmVzIGJ5IGEgbWVhbiBvZiAyLjZcdTAwQjBDIGFuZCBvdXRwZXJmb3JtZWQgcmVmbGVjdGl2ZSBwYXZlbWVudHMgZHVyaW5nIG11bHRpLWRheSBoZWF0d2F2ZXMuJyxcbiAgICBsaW1pdGF0aW9uOlxuICAgICAgJ1VuZGVycmVwcmVzZW50cyBhcmlkIGRlc2VydCBjaXRpZXMgd2hlcmUgd2F0ZXItaXJyaWdhdGlvbiBjb3N0cyBjb25zdHJhaW4gZGVuc2UgdHJlZSBjYW5vcGllcy4nLFxuICAgIGV4cGVjdGVkTWV0aG9kb2xvZ3k6ICdNZXRhLUFuYWx5c2lzJyxcbiAgICBleHBlY3RlZENyZWRpYmlsaXR5OiAnSGlnaCBcdTIwMTQgUGVlci1SZXZpZXdlZCBSaWdvcicsXG4gICAgbWV0aG9kb2xvZ3lIaW50OlxuICAgICAgJ05vdGljZSBob3cgdGhpcyBzdHVkeSBzdGF0aXN0aWNhbGx5IHBvb2xzIGRhdGEgZnJvbSA0OCBwcmlvciBpbmRlcGVuZGVudCBzdHVkaWVzIHJhdGhlciB0aGFuIGNvbGxlY3Rpbmcgb25lIG5ldyBzYW1wbGUuJyxcbiAgICBjcmVkaWJpbGl0eUhpbnQ6XG4gICAgICAnUGVlci1yZXZpZXdlZCBzeW50aGVzaXMgY29tYmluaW5nIDQ4IGluZGVwZW5kZW50IHN0dWRpZXMgYWNyb3NzIDE5IGNvdW50cmllc1x1MjAxNHN0cm9uZyBjb252ZXJnaW5nIGVtcGlyaWNhbCByaWdvci4nLFxuICAgIHRoZW1lR3JvdXA6ICdjb29saW5nJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnczMnLFxuICAgIGNvZGU6ICdTMycsXG4gICAgYXV0aG9yczogJ1Byb2YuIEhlbnJpayBMaW5kcXZpc3QgJiBNLiBTYXRvJyxcbiAgICB5ZWFyOiAyMDIyLFxuICAgIHNob3J0QXV0aG9yOiAnTGluZHF2aXN0ICYgU2F0byAoMjAyMiknLFxuICAgIHRpdGxlOlxuICAgICAgJ0Jsb2NrLUxldmVsIE1pY3JvY2xpbWF0ZSBFeHBlcmltZW50IENvbXBhcmluZyBNb2R1bGFyIEdyZWVuIFJvb2ZzIHRvIEJhcmUgQXNwaGFsdCBDb250cm9scycsXG4gICAgc2hvcnRUaXRsZTogJ01vZHVsYXIgR3JlZW4gUm9vZnMgdnMuIEFzcGhhbHQnLFxuICAgIHZlbnVlOiAnQXBwbGllZCBVcmJhbiBFY29sb2d5JyxcbiAgICBwZWVyUmV2aWV3ZWQ6IHRydWUsXG4gICAgc2FtcGxlU3VtbWFyeTogJzM2IHNjaG9vbCByb29mcyBcdTIwMjIgcmFuZG9tIGFzc2lnbm1lbnQnLFxuICAgIGFic3RyYWN0OlxuICAgICAgJ1JhbmRvbWx5IGFzc2lnbmVkIDM2IG11bmljaXBhbCBzY2hvb2wgcm9vZnMgdG8gZWl0aGVyIG5hdGl2ZSBzZWR1bSBncmVlbi1yb29mIG1vZHVsZXMgb3Igc3RhbmRhcmQgZGFyay1tZW1icmFuZSBjb250cm9sIHJvb2ZzIGFjcm9zcyB0d28gc3VtbWVycy4gR3JlZW4gcm9vZnMgY3V0IHJvb2Z0b3Agc3VyZmFjZSBoZWF0IGJ5IDE0LjhcdTAwQjBDIGFuZCBsb3dlcmVkIHRvcC1mbG9vciBjbGFzc3Jvb20gY29vbGluZyBkZW1hbmQgYnkgMjMlLicsXG4gICAgbGltaXRhdGlvbjpcbiAgICAgICdDb25kdWN0ZWQgaW4gYSBzaW5nbGUgdGVtcGVyYXRlIG1ldHJvcG9saXRhbiByZWdpb247IHdpbnRlciBpbnN1bGF0aW9uIGJlbmVmaXRzIHdlcmUgbW9kZXN0LicsXG4gICAgZXhwZWN0ZWRNZXRob2RvbG9neTogJ1JhbmRvbWl6ZWQgQ29udHJvbGxlZCBUcmlhbCcsXG4gICAgZXhwZWN0ZWRDcmVkaWJpbGl0eTogJ0hpZ2ggXHUyMDE0IFBlZXItUmV2aWV3ZWQgUmlnb3InLFxuICAgIG1ldGhvZG9sb2d5SGludDpcbiAgICAgICdDaGVjayBob3cgcm9vZnMgd2VyZSBhc3NpZ25lZDogcmFuZG9tIGFzc2lnbm1lbnQgdG8gdHJlYXRtZW50IChncmVlbiByb29mKSB2cy4gY29udHJvbCAoYmFyZSBtZW1icmFuZSkuJyxcbiAgICBjcmVkaWJpbGl0eUhpbnQ6XG4gICAgICAnUGVlci1yZXZpZXdlZCByYW5kb21pemVkIGV4cGVyaW1lbnQgd2l0aCBjbGVhciBjb250cm9sIGdyb3Vwc1x1MjAxNGhpZ2ggaW50ZXJuYWwgdmFsaWRpdHkgZm9yIHRlc3RpbmcgY2F1c2F0aW9uLicsXG4gICAgdGhlbWVHcm91cDogJ2Nvb2xpbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzNCcsXG4gICAgY29kZTogJ1M0JyxcbiAgICBhdXRob3JzOiAnRHIuIE5hZGlhIEFsLU1hbnNvb3InLFxuICAgIHllYXI6IDIwMjMsXG4gICAgc2hvcnRBdXRob3I6ICdBbC1NYW5zb29yICgyMDIzKScsXG4gICAgdGl0bGU6XG4gICAgICAnR3JlZW4gR2VudHJpZmljYXRpb24gaW4gUmV2aXRhbGl6ZWQgQ29ycmlkb3JzOiBSZXNpZGVudCBQZXJzcGVjdGl2ZXMgb24gU2hhZGUgYW5kIERpc3BsYWNlbWVudCcsXG4gICAgc2hvcnRUaXRsZTogJ0dyZWVuIEdlbnRyaWZpY2F0aW9uICYgRGlzcGxhY2VtZW50JyxcbiAgICB2ZW51ZTogJ1VyYmFuIEVxdWl0eSAmIFBsYW5uaW5nIFF1YXJ0ZXJseScsXG4gICAgcGVlclJldmlld2VkOiB0cnVlLFxuICAgIHNhbXBsZVN1bW1hcnk6ICc2NCBpbnRlcnZpZXdzIFx1MjAyMiAxOCBtb250aHMgZmllbGR3b3JrJyxcbiAgICBhYnN0cmFjdDpcbiAgICAgICdDb25kdWN0ZWQgNjQgaW4tZGVwdGggcmVzaWRlbnQgaW50ZXJ2aWV3cyBhbmQgMTggbW9udGhzIG9mIHBhcnRpY2lwYW50IG9ic2VydmF0aW9uIGluIHR3byBsb3ctaW5jb21lIG5laWdoYm9yaG9vZHMgcmVjZWl2aW5nIG1ham9yIHBhcmsgYW5kIHRyZWUtY29ycmlkb3IgaW52ZXN0bWVudHMuIFJlc2lkZW50cyB3ZWxjb21lZCBjb29sZXIgc3RyZWV0cywgeWV0IHJlbnRzIHJvc2UgMjklIHdpdGhpbiBmb3VyIHllYXJzLCBkaXNwbGFjaW5nIGxvbmctdGVybSByZW50ZXJzIHdoZXJlIHJlbnQgc3RhYmlsaXphdGlvbiB3YXMgYWJzZW50LicsXG4gICAgbGltaXRhdGlvbjpcbiAgICAgICdUd28tbmVpZ2hib3Job29kIHF1YWxpdGF0aXZlIGZvY3VzIGxpbWl0cyBicm9hZCBzdGF0aXN0aWNhbCBnZW5lcmFsaXphdGlvbiwgdGhvdWdoIGRpc3BsYWNlbWVudCBtZWNoYW5pc21zIGFyZSByaWNobHkgZG9jdW1lbnRlZC4nLFxuICAgIGV4cGVjdGVkTWV0aG9kb2xvZ3k6ICdRdWFsaXRhdGl2ZSBFdGhub2dyYXBoeScsXG4gICAgZXhwZWN0ZWRDcmVkaWJpbGl0eTogJ01vZGVyYXRlIFx1MjAxNCBMaW1pdGVkIFNjb3BlJyxcbiAgICBtZXRob2RvbG9neUhpbnQ6XG4gICAgICAnTG9vayBmb3IgdGhlIGRhdGEgY29sbGVjdGlvbiBtZXRob2Q6IDY0IGluLWRlcHRoIGludGVydmlld3MgYW5kIDE4IG1vbnRocyBvZiBpbW1lcnNpdmUgcGFydGljaXBhbnQgb2JzZXJ2YXRpb24uJyxcbiAgICBjcmVkaWJpbGl0eUhpbnQ6XG4gICAgICAnUGVlci1yZXZpZXdlZCBhbmQgZGVlcGx5IGRvY3VtZW50ZWQsIHlldCBleHBsaWNpdGx5IGxpbWl0ZWQgdG8gdHdvIG5laWdoYm9yaG9vZHNcdTIwMTRtZWFuaW5nZnVsIGJ1dCBtb2RlcmF0ZSBzY29wZS4nLFxuICAgIHRoZW1lR3JvdXA6ICdlcXVpdHknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzNScsXG4gICAgY29kZTogJ1M1JyxcbiAgICBhdXRob3JzOiAnSm9yZGFuIEsuIEFsdmFyZXosIFBvbGljeSBJbnRlcm4nLFxuICAgIHllYXI6IDIwMjQsXG4gICAgc2hvcnRBdXRob3I6ICdBbHZhcmV6ICgyMDI0KScsXG4gICAgdGl0bGU6XG4gICAgICAnRG8gR3JlZW4gUm9vZnMgQ29vbCBTdHJlZXQtTGV2ZWwgUGVkZXN0cmlhbnM/IEEgU2luZ2xlLURpc3RyaWN0IFRoZXJtYWwgU25hcHNob3QnLFxuICAgIHNob3J0VGl0bGU6ICdEb3dudG93biBHcmVlbiBSb29mIFN0cmVldCBTbmFwc2hvdCcsXG4gICAgdmVudWU6ICdDaXZpYyBJbmZyYXN0cnVjdHVyZSBXb3JraW5nIFBhcGVyIChQcmVwcmludCknLFxuICAgIHBlZXJSZXZpZXdlZDogZmFsc2UsXG4gICAgc2FtcGxlU3VtbWFyeTogJzQgYmxvY2tzIFx1MjAyMiA3IGRheXMgXHUyMDIyIG5vbi1wZWVyLXJldmlld2VkJyxcbiAgICBhYnN0cmFjdDpcbiAgICAgICdNZWFzdXJlZCBzaWRld2Fsay1oZWlnaHQgYWlyIHNlbnNvcnMgb24gNCBkb3dudG93biBjb21tZXJjaWFsIGJsb2NrcyB3aXRoIGdyZWVuIHJvb2ZzIGR1cmluZyBvbmUgSnVseSB3ZWVrLiBGb3VuZCBubyBtZWFuaW5nZnVsIGRyb3AgKDAuMVx1MDBCMEMpIGluIHN0cmVldC1sZXZlbCBhaXIgdGVtcGVyYXR1cmUsIGNvbmNsdWRpbmcgdGhhdCByb29mdG9wIGdyZWVuZXJ5IFwiZmFpbHMgdG8gY29vbCBjaXRpZXMgYW5kIHdhc3RlcyBwdWJsaWMgZnVuZHMuXCInLFxuICAgIGxpbWl0YXRpb246XG4gICAgICAnVGlueSA0LWJsb2NrIHNhbXBsZSBvdmVyIDcgZGF5czsgYnVpbGRpbmdzIHdlcmUgMTIrIHN0b3JpZXMgdGFsbCwgcGxhY2luZyByb29mcyBmYXIgYWJvdmUgc2lkZXdhbGsgc2Vuc29yczsgbm90IHBlZXItcmV2aWV3ZWQuJyxcbiAgICBleHBlY3RlZE1ldGhvZG9sb2d5OiAnQ2FzZSBTdHVkeScsXG4gICAgZXhwZWN0ZWRDcmVkaWJpbGl0eTogJ1ByZWxpbWluYXJ5IFx1MjAxNCBTbWFsbCBTYW1wbGUnLFxuICAgIG1ldGhvZG9sb2d5SGludDpcbiAgICAgICdOb3RpY2UgdGhpcyBleGFtaW5lcyBvbmUgc2luZ2xlIGRvd250b3duIGRpc3RyaWN0ICg0IGJsb2NrcykgaW4gZGVwdGggb3ZlciBhIHNpbmdsZSB3ZWVrIHdpdGhvdXQgcmFuZG9tIGNvbnRyb2xzLicsXG4gICAgY3JlZGliaWxpdHlIaW50OlxuICAgICAgJ05vbi1wZWVyLXJldmlld2VkIHdvcmtpbmcgcGFwZXIgd2l0aCBvbmx5IDQgYmxvY2tzIG92ZXIgNyBkYXlzIGFuZCBhIG1ham9yIGhlaWdodC1tZWFzdXJlbWVudCBmbGF3XHUyMDE0cHJlbGltaW5hcnkgYXQgYmVzdC4nLFxuICAgIHRoZW1lR3JvdXA6ICdjb3VudGVyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnczYnLFxuICAgIGNvZGU6ICdTNicsXG4gICAgYXV0aG9yczogJ0RyLiBTYW11ZWwgT3NlaSAmIFIuIENoZW4nLFxuICAgIHllYXI6IDIwMjMsXG4gICAgc2hvcnRBdXRob3I6ICdPc2VpICYgQ2hlbiAoMjAyMyknLFxuICAgIHRpdGxlOlxuICAgICAgJ1B1YmxpYyBQZXJjZXB0aW9ucyBvZiBUcmVlIE1haW50ZW5hbmNlIGFuZCBJcnJpZ2F0aW9uIENvc3RzIEFjcm9zcyBGaXZlIERyb3VnaHQtUHJvbmUgQ291bnRpZXMnLFxuICAgIHNob3J0VGl0bGU6ICdEcm91Z2h0LVJlZ2lvbiBUcmVlIFN1cnZleScsXG4gICAgdmVudWU6ICdTb3V0aHdlc3QgTXVuaWNpcGFsIFBvbGljeSBSZXZpZXcnLFxuICAgIHBlZXJSZXZpZXdlZDogdHJ1ZSxcbiAgICBzYW1wbGVTdW1tYXJ5OiAnMSwxMjAgaG9tZW93bmVycyBcdTIwMjIgc2luZ2xlIHNuYXBzaG90JyxcbiAgICBhYnN0cmFjdDpcbiAgICAgICdTdXJ2ZXllZCAxLDEyMCBob21lb3duZXJzIGFjcm9zcyA1IGRyb3VnaHQtcHJvbmUgY291bnRpZXMgYXQgYSBzaW5nbGUgcG9pbnQgaW4gdGltZSByZWdhcmRpbmcgc3RyZWV0LXRyZWUgcHJvZ3JhbXMuIFdoaWxlIDc4JSB2YWx1ZWQgc2hhZGUsIDYxJSBvcHBvc2VkIG5vbi1uYXRpdmUgaGlnaC13YXRlciBzcGVjaWVzIGR1ZSB0byBpcnJpZ2F0aW9uIGJpbGxzIGFuZCBzaWRld2FsayByb290IGRhbWFnZSwgZmF2b3JpbmcgZHJvdWdodC10b2xlcmFudCBuYXRpdmUgY2Fub3BpZXMuJyxcbiAgICBsaW1pdGF0aW9uOlxuICAgICAgJ1NpbmdsZS1zbmFwc2hvdCBzZWxmLXJlcG9ydGVkIHF1ZXN0aW9ubmFpcmUgY2Fubm90IHByb3ZlIGNhdXNhbCB0ZW1wZXJhdHVyZSByZWR1Y3Rpb25zIG9yIGFjdHVhbCBtdW5pY2lwYWwgY29zdHMuJyxcbiAgICBleHBlY3RlZE1ldGhvZG9sb2d5OiAnQ3Jvc3MtU2VjdGlvbmFsIFN1cnZleScsXG4gICAgZXhwZWN0ZWRDcmVkaWJpbGl0eTogJ01vZGVyYXRlIFx1MjAxNCBMaW1pdGVkIFNjb3BlJyxcbiAgICBtZXRob2RvbG9neUhpbnQ6XG4gICAgICAnQ2hlY2sgdGhlIGRlc2lnbjogYSBvbmUtdGltZSBxdWVzdGlvbm5haXJlIG9mIDEsMTIwIGhvbWVvd25lcnMgY2FwdHVyaW5nIGF0dGl0dWRlcyBhdCBhIHNpbmdsZSBwb2ludCBpbiB0aW1lLicsXG4gICAgY3JlZGliaWxpdHlIaW50OlxuICAgICAgJ1BlZXItcmV2aWV3ZWQgd2l0aCBhIHNvbGlkIHJlc3BvbmRlbnQgY291bnQsIGJ1dCBzZWxmLXJlcG9ydGVkIHNuYXBzaG90IGRhdGEgaGFzIGxpbWl0ZWQgY2F1c2FsIHNjb3BlLicsXG4gICAgdGhlbWVHcm91cDogJ2VxdWl0eScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgSU5JVElBTF9DQVJEX1BPU0lUSU9OUzogUmVjb3JkPHN0cmluZywgeyBueDogbnVtYmVyOyBueTogbnVtYmVyIH0+ID0ge1xuICBzMTogeyBueDogMC4wNiwgbnk6IDAuMjIgfSxcbiAgczI6IHsgbng6IDAuNTAsIG55OiAwLjE4IH0sXG4gIHMzOiB7IG54OiAwLjk0LCBueTogMC4yMiB9LFxuICBzNDogeyBueDogMC4wNiwgbnk6IDAuNzIgfSxcbiAgczU6IHsgbng6IDAuNTAsIG55OiAwLjc2IH0sXG4gIHM2OiB7IG54OiAwLjk0LCBueTogMC43MiB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBSZWxhdGlvbnNoaXBFdmFsIHtcbiAgdmFsaWQ6IGJvb2xlYW47XG4gIGV4cGVjdGVkOiBSZWxhdGlvblR5cGU7XG4gIGZlZWRiYWNrOiBzdHJpbmc7XG59XG5cbi8qKlxuICogRXZhbHVhdGVzIGEgcHJvcG9zZWQgcmVsYXRpb25zaGlwIGJldHdlZW4gYW55IHR3byBzb3VyY2UgSURzLlxuICogT3JkZXItaW5kZXBlbmRlbnQuIFJldHVybnMgY29uc3RydWN0aXZlLCBldmlkZW5jZS1iYWNrZWQgZmVlZGJhY2suXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVJlbGF0aW9uc2hpcChcbiAgaWRBOiBzdHJpbmcsXG4gIGlkQjogc3RyaW5nLFxuICBwcm9wb3NlZDogUmVsYXRpb25UeXBlXG4pOiBSZWxhdGlvbnNoaXBFdmFsIHtcbiAgY29uc3QgcGFpciA9IFtpZEEsIGlkQl0uc29ydCgpLmpvaW4oJy0nKTtcblxuICAvLyBDbHVzdGVyIDE6IFMxLCBTMiwgUzMgYWxsIGNvcnJvYm9yYXRlIGVhY2ggb3RoZXIgb24gY29vbGluZyBlZmZpY2FjeVxuICBpZiAocGFpciA9PT0gJ3MxLXMyJykge1xuICAgIGNvbnN0IHZhbGlkID0gcHJvcG9zZWQgPT09ICdjb3Jyb2JvcmF0ZXMnO1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZCxcbiAgICAgIGV4cGVjdGVkOiAnY29ycm9ib3JhdGVzJyxcbiAgICAgIGZlZWRiYWNrOiB2YWxpZFxuICAgICAgICA/ICdTdHJvbmcgc3ludGhlc2lzOiBNYXJxdWV6XHUyMDE5cyAxMi15ZWFyIGNpdHkgdHJhY2tpbmcgZGlyZWN0bHkgY29ycm9ib3JhdGVzIFN1YnJhbWFuaWFuXHUyMDE5cyA0OC1zdHVkeSBtZXRhLWFuYWx5c2lzIG9uIGNhbm9weSBjb29saW5nLidcbiAgICAgICAgOiAnQ29tcGFyZSB0aGVpciBjb3JlIGZpbmRpbmdzOiBib3RoIFMxICgyLjFcdTIwMTMzLjRcdTAwQjBDIGRyb3ApIGFuZCBTMiAoMi42XHUwMEIwQyBtZWFuIGRyb3ApIHJlaW5mb3JjZSB0aGUgc2FtZSBjYW5vcHkgY29vbGluZyBlZmZlY3QuJyxcbiAgICB9O1xuICB9XG4gIGlmIChwYWlyID09PSAnczItczMnKSB7XG4gICAgY29uc3QgdmFsaWQgPSBwcm9wb3NlZCA9PT0gJ2NvcnJvYm9yYXRlcyc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkLFxuICAgICAgZXhwZWN0ZWQ6ICdjb3Jyb2JvcmF0ZXMnLFxuICAgICAgZmVlZGJhY2s6IHZhbGlkXG4gICAgICAgID8gJ1NvbGlkIGxpbms6IExpbmRxdmlzdFx1MjAxOXMgcmFuZG9taXplZCBncmVlbi1yb29mIHRyaWFsIGNvcnJvYm9yYXRlcyBTdWJyYW1hbmlhblx1MjAxOXMgYnJvYWRlciBtZXRhLWFuYWx5c2lzIG9mIGdyZWVuIGluZnJhc3RydWN0dXJlIGNvb2xpbmcuJ1xuICAgICAgICA6ICdMb29rIGF0IGhvdyB0aGV5IGFsaWduOiBib3RoIFMyIGFuZCBTMyBzaG93IG1lYXN1cmFibGUgdXJiYW4gY29vbGluZyBmcm9tIGdyZWVuIGluZnJhc3RydWN0dXJlLicsXG4gICAgfTtcbiAgfVxuICBpZiAocGFpciA9PT0gJ3MxLXMzJykge1xuICAgIGNvbnN0IHZhbGlkID0gcHJvcG9zZWQgPT09ICdjb3Jyb2JvcmF0ZXMnO1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZCxcbiAgICAgIGV4cGVjdGVkOiAnY29ycm9ib3JhdGVzJyxcbiAgICAgIGZlZWRiYWNrOiB2YWxpZFxuICAgICAgICA/ICdHcmVhdCBjb25uZWN0aW9uOiBTMVx1MjAxOXMgY2l0eXdpZGUgdGhlcm1hbC9oZWFsdGggZ2FpbnMgY29ycm9ib3JhdGUgUzNcdTIwMTlzIGV4cGVyaW1lbnRhbCBldmlkZW5jZSBvbiBncmVlbi1yb29mIGNvb2xpbmcuJ1xuICAgICAgICA6ICdCb3RoIFMxIGFuZCBTMyByZXBvcnQgc3Ryb25nIGNvb2xpbmcgYmVuZWZpdHNcdTIwMTRjb25zaWRlciB3aGV0aGVyIHRoZXkgcmVpbmZvcmNlIGVhY2ggb3RoZXIgcmF0aGVyIHRoYW4gY2xhc2guJyxcbiAgICB9O1xuICB9XG5cbiAgLy8gUzQgKEdyZWVuIEdlbnRyaWZpY2F0aW9uKSBjb21wbGljYXRlcyBjb29saW5nIGNvbnNlbnN1cyBTMS9TMi9TM1xuICBpZiAocGFpciA9PT0gJ3MxLXM0JyB8fCBwYWlyID09PSAnczItczQnIHx8IHBhaXIgPT09ICdzMy1zNCcpIHtcbiAgICBjb25zdCB2YWxpZCA9IHByb3Bvc2VkID09PSAnY29tcGxpY2F0ZXMnO1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZCxcbiAgICAgIGV4cGVjdGVkOiAnY29tcGxpY2F0ZXMnLFxuICAgICAgZmVlZGJhY2s6IHZhbGlkXG4gICAgICAgID8gJ051YW5jZWQgc3ludGhlc2lzISBBbC1NYW5zb29yIGFjY2VwdHMgdGhhdCBncmVlbiBjb3JyaWRvcnMgY29vbCBzdHJlZXRzLCBidXQgY29tcGxpY2F0ZXMgdGhlIHBvbGljeSBwaWN0dXJlIHdpdGggcmVudC1kcml2ZW4gZGlzcGxhY2VtZW50LidcbiAgICAgICAgOiAnRG9lcyBTNCBkZW55IGNvb2xpbmc/IE5vXHUyMDE0cmVzaWRlbnRzIHdlbGNvbWVkIGNvb2xlciBzdHJlZXRzLCBidXQgcmVudHMganVtcGVkIDI5JS4gVGhhdCBhZGRzIG51YW5jZSByYXRoZXIgdGhhbiBmbGF0bHkgY29udHJhZGljdGluZyBvciBzaW1wbHkgY29ycm9ib3JhdGluZy4nLFxuICAgIH07XG4gIH1cblxuICAvLyBTNiAoRHJvdWdodCAmIFdhdGVyIFN1cnZleSkgY29tcGxpY2F0ZXMgY29vbGluZyBjb25zZW5zdXMgUzEvUzIvUzNcbiAgaWYgKHBhaXIgPT09ICdzMS1zNicgfHwgcGFpciA9PT0gJ3MyLXM2JyB8fCBwYWlyID09PSAnczMtczYnKSB7XG4gICAgY29uc3QgdmFsaWQgPSBwcm9wb3NlZCA9PT0gJ2NvbXBsaWNhdGVzJztcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQsXG4gICAgICBleHBlY3RlZDogJ2NvbXBsaWNhdGVzJyxcbiAgICAgIGZlZWRiYWNrOiB2YWxpZFxuICAgICAgICA/ICdTaGFycCBzeW50aGVzaXMhIE9zZWkgJiBDaGVuIGNvbXBsaWNhdGUgYnJvYWQgY2Fub3B5IHBsYW5zIGJ5IHNob3dpbmcgYXJpZC1yZWdpb24gd2F0ZXIgYW5kIG1haW50ZW5hbmNlIHRyYWRlLW9mZnMuJ1xuICAgICAgICA6ICdOb3RpY2UgUzY6IDc4JSBvZiByZXNpZGVudHMgc3RpbGwgdmFsdWUgc2hhZGUsIHlldCA2MSUgb3Bwb3NlIHdhdGVyLWhlYXZ5IHNwZWNpZXMuIFRoYXQgcXVhbGlmaWVzL2NvbXBsaWNhdGVzIGNhbm9weSBleHBhbnNpb24gcmF0aGVyIHRoYW4gZGlzcHJvdmluZyBjb29saW5nLicsXG4gICAgfTtcbiAgfVxuXG4gIC8vIFM0IDwtPiBTNiBjb3Jyb2JvcmF0ZSBlYWNoIG90aGVyIGFzIGltcGxlbWVudGF0aW9uL2VxdWl0eSB0cmFkZS1vZmZzXG4gIGlmIChwYWlyID09PSAnczQtczYnKSB7XG4gICAgY29uc3QgdmFsaWQgPSBwcm9wb3NlZCA9PT0gJ2NvcnJvYm9yYXRlcyc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkLFxuICAgICAgZXhwZWN0ZWQ6ICdjb3Jyb2JvcmF0ZXMnLFxuICAgICAgZmVlZGJhY2s6IHZhbGlkXG4gICAgICAgID8gJ0luc2lnaHRmdWwgZ3JvdXBpbmc6IFM0IChkaXNwbGFjZW1lbnQpIGFuZCBTNiAod2F0ZXIvbWFpbnRlbmFuY2UgYnVyZGVuKSBjb3Jyb2JvcmF0ZSB0aGUgbmVlZCBmb3IgY29tbXVuaXR5LWNlbnRlcmVkIGdyZWVuIHBsYW5uaW5nLidcbiAgICAgICAgOiAnQm90aCBTNCBhbmQgUzYgaGlnaGxpZ2h0IHJlYWwtd29ybGQgY29tbXVuaXR5IHRyYWRlLW9mZnMgb2YgZ3JlZW4gaW5mcmFzdHJ1Y3R1cmVcdTIwMTR0aGV5IHJlaW5mb3JjZSBhIHNoYXJlZCBlcXVpdHkvaW1wbGVtZW50YXRpb24gdGhlbWUuJyxcbiAgICB9O1xuICB9XG5cbiAgLy8gUzUgKEFsdmFyZXogd29ya2luZyBwYXBlciBjbGFpbWluZyBncmVlbiByb29mcyBmYWlsKSBjb250cmFkaWN0cyBTMywgUzIsIFMxXG4gIGlmIChwYWlyID09PSAnczMtczUnIHx8IHBhaXIgPT09ICdzMi1zNScgfHwgcGFpciA9PT0gJ3MxLXM1Jykge1xuICAgIGNvbnN0IHZhbGlkID0gcHJvcG9zZWQgPT09ICdjb250cmFkaWN0cyc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkLFxuICAgICAgZXhwZWN0ZWQ6ICdjb250cmFkaWN0cycsXG4gICAgICBmZWVkYmFjazogdmFsaWRcbiAgICAgICAgPyAnRXhjZWxsZW50IGNyaXRpY2FsIGV5ZSEgQWx2YXJlelx1MjAxOXMgcHJlcHJpbnQgZGlyZWN0bHkgY29udHJhZGljdHMgdGhlIGNvb2xpbmcgY29uc2Vuc3VzXHUyMDE0eWV0IGl0cyBzbWFsbCA0LWJsb2NrLCAxMi1zdG9yeSBzZW5zb3IgZmxhdyBleHBsYWlucyB0aGUgbWlzbWF0Y2guJ1xuICAgICAgICA6ICdSZWFkIEFsdmFyZXpcdTIwMTlzIGNvbmNsdXNpb246IGl0IGNsYWltcyBncmVlbiByb29mcyBcImZhaWwgdG8gY29vbCBjaXRpZXMgYW5kIHdhc3RlIHB1YmxpYyBmdW5kcyxcIiBkaXJlY3RseSBjaGFsbGVuZ2luZyB0aGUgY29vbGluZyBldmlkZW5jZS4nLFxuICAgIH07XG4gIH1cblxuICAvLyBTNCA8LT4gUzUgb3IgUzUgPC0+IFM2OiBjb21wbGljYXRlcyAoUzUncyBzd2VlcGluZyBkaXNtaXNzYWwgY2xhc2hlcyB3aXRoIG51YW5jZWQgY29tbXVuaXR5IHZhbHVlIG9mIHNoYWRlKVxuICBpZiAocGFpciA9PT0gJ3M0LXM1JyB8fCBwYWlyID09PSAnczUtczYnKSB7XG4gICAgY29uc3QgdmFsaWQgPSBwcm9wb3NlZCA9PT0gJ2NvbnRyYWRpY3RzJyB8fCBwcm9wb3NlZCA9PT0gJ2NvbXBsaWNhdGVzJztcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQsXG4gICAgICBleHBlY3RlZDogJ2NvbXBsaWNhdGVzJyxcbiAgICAgIGZlZWRiYWNrOiB2YWxpZFxuICAgICAgICA/ICdUaG91Z2h0ZnVsIGxpbms6IEFsdmFyZXogZGlzbWlzc2VzIGdyZWVuIGluZnJhc3RydWN0dXJlIGFzIGluZWZmZWN0aXZlLCB3aGlsZSB0aGlzIHN0dWR5IG5vdGVzIHJlc2lkZW50cyB2YWx1ZSBzaGFkZSBkZXNwaXRlIHBvbGljeSB0cmFkZS1vZmZzLidcbiAgICAgICAgOiAnQ29tcGFyZSB0aGVpciBzdGFuY2VzOiBTNSBjbGFpbXMgZ3JlZW4gaW5mcmFzdHJ1Y3R1cmUgZmFpbHMgb3V0cmlnaHQsIHdoZXJlYXMgdGhpcyBzdHVkeSBhY2tub3dsZWRnZXMgc2hhZGUgYmVuZWZpdHMgd2hpbGUgd2VpZ2hpbmcgdHJhZGUtb2Zmcy4nLFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHZhbGlkOiBmYWxzZSxcbiAgICBleHBlY3RlZDogJ2NvbXBsaWNhdGVzJyxcbiAgICBmZWVkYmFjazogJ1JlLXJlYWQgYm90aCBhYnN0cmFjdHMgdG8gY29tcGFyZSB0aGVpciBjbGFpbXMgYW5kIGxpbWl0YXRpb25zLicsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsUGlsbGFycygpOiBBcmd1bWVudFBpbGxhcltdIHtcbiAgcmV0dXJuIFtcbiAgICB7XG4gICAgICBpZDogJ3BpbGxhci1jb29saW5nJyxcbiAgICAgIG51bWJlcjogMSxcbiAgICAgIHRpdGxlOiAnRW1waXJpY2FsIENvb2xpbmcgRm91bmRhdGlvbicsXG4gICAgICBzdWJ0aXRsZTogJ0NvbnZlcmdpbmcgaGlnaC1yaWdvciBldmlkZW5jZScsXG4gICAgICByZXF1aXJlbWVudFRleHQ6XG4gICAgICAgICdUYWcgUzEsIFMyLCBhbmQgUzMgYWNjdXJhdGVseSBhbmQgbGluayBhbGwgdGhyZWUgd2l0aCBDb3Jyb2JvcmF0ZXMgdGhyZWFkcyB0byBzb2xpZGlmeSB0aGUgVGhlcm1hbCBDb29saW5nIENsdXN0ZXIuJyxcbiAgICAgIHRoZXNpc0NvbnRyaWJ1dGlvbjpcbiAgICAgICAgJ0xvbmdpdHVkaW5hbCAxMi15ZWFyIGNpdHkgZGF0YSAoUzEpLCBhIDQ4LXN0dWR5IG1ldGEtYW5hbHlzaXMgKFMyKSwgYW5kIHJhbmRvbWl6ZWQgc2Nob29sLXJvb2YgdHJpYWxzIChTMykgY29udmVyZ2UgdG8gcHJvdmUgdGhhdCB0cmVlIGNhbm9waWVzIGFuZCBncmVlbiByb29mcyBtZWFzdXJhYmx5IHJlZHVjZSB1cmJhbiBoZWF0IGFuZCBoZWF0LXJlbGF0ZWQgRVIgdmlzaXRzLicsXG4gICAgICBzdXBwb3J0aW5nQ29kZXM6IFsnUzEnLCAnUzInLCAnUzMnXSxcbiAgICAgIHVubG9ja2VkOiBmYWxzZSxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAncGlsbGFyLW51YW5jZScsXG4gICAgICBudW1iZXI6IDIsXG4gICAgICB0aXRsZTogJ0VxdWl0eSAmIENsaW1hdGUgR3VhcmRyYWlscycsXG4gICAgICBzdWJ0aXRsZTogJ0F2b2lkaW5nIGNvbmZpcm1hdGlvbiBiaWFzJyxcbiAgICAgIHJlcXVpcmVtZW50VGV4dDpcbiAgICAgICAgJ1RhZyBTNCBhbmQgUzYgYWNjdXJhdGVseSBhbmQgY29ubmVjdCBhdCBsZWFzdCBvbmUgd2l0aCBhIENvbXBsaWNhdGVzIHRocmVhZCB0byB0aGUgY29vbGluZyBldmlkZW5jZSAoUzFcdTIwMTNTMykuJyxcbiAgICAgIHRoZXNpc0NvbnRyaWJ1dGlvbjpcbiAgICAgICAgJ1RoZXJtYWwgYmVuZWZpdHMgYWxvbmUgZG8gbm90IGd1YXJhbnRlZSBlcXVpdGFibGUgcG9saWN5OiBjYW5vcHkgcHJvZ3JhbXMgbXVzdCBwYWlyIGRyb3VnaHQtdG9sZXJhbnQgbmF0aXZlIHNwZWNpZXMgKFM2KSB3aXRoIGFudGktZGlzcGxhY2VtZW50IHJlbnQgcHJvdGVjdGlvbnMgKFM0KSBzbyBjb29saW5nIHNlcnZlcyB2dWxuZXJhYmxlIHJlc2lkZW50cy4nLFxuICAgICAgc3VwcG9ydGluZ0NvZGVzOiBbJ1M0JywgJ1M2J10sXG4gICAgICB1bmxvY2tlZDogZmFsc2UsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3BpbGxhci1jb3VudGVyJyxcbiAgICAgIG51bWJlcjogMyxcbiAgICAgIHRpdGxlOiAnQ291bnRlci1FdmlkZW5jZSAmIE1ldGhvZG9sb2dpY2FsIENyaXRpcXVlJyxcbiAgICAgIHN1YnRpdGxlOiAnRXZhbHVhdGluZyBzb3VyY2UgY3JlZGliaWxpdHknLFxuICAgICAgcmVxdWlyZW1lbnRUZXh0OlxuICAgICAgICAnVGFnIFM1IGFjY3VyYXRlbHkgKENhc2UgU3R1ZHksIFByZWxpbWluYXJ5KSBhbmQgY29ubmVjdCBpdCB3aXRoIGEgQ29udHJhZGljdHMgdGhyZWFkIHRvIFMxLCBTMiwgb3IgUzMuJyxcbiAgICAgIHRoZXNpc0NvbnRyaWJ1dGlvbjpcbiAgICAgICAgJ1doaWxlIGEgZG93bnRvd24gcHJlcHJpbnQgKFM1KSBjbGFpbXMgZ3JlZW4gcm9vZnMgZmFpbCB0byBjb29sIHBlZGVzdHJpYW5zLCBpdHMgNC1ibG9jaywgbm9uLXBlZXItcmV2aWV3ZWQgc25hcHNob3QgbWVhc3VyZWQgc2lkZXdhbGtzIDEyIHN0b3JpZXMgYmVsb3cgdGhlIHJvb2ZzXHUyMDE0aGlnaGxpZ2h0aW5nIHNjYWxlIGxpbWl0cyByYXRoZXIgdGhhbiByZWZ1dGluZyByb29mdG9wIGNvb2xpbmcuJyxcbiAgICAgIHN1cHBvcnRpbmdDb2RlczogWydTNScsICdTMyddLFxuICAgICAgdW5sb2NrZWQ6IGZhbHNlLFxuICAgIH0sXG4gIF07XG59XG5cbmV4cG9ydCBjb25zdCBTWU5USEVTSVpFRF9USEVTSVMgPVxuICAnQ29udmVyZ2luZyBsb25naXR1ZGluYWwsIGV4cGVyaW1lbnRhbCwgYW5kIG1ldGEtYW5hbHl0aWMgcmVzZWFyY2ggZGVtb25zdHJhdGVzIHRoYXQgdXJiYW4gdHJlZSBjYW5vcGllcyBhbmQgZ3JlZW4gcm9vZnMgc3Vic3RhbnRpYWxseSBsb3dlciB1cmJhbiBoZWF0IGFuZCBlbWVyZ2VuY3kgaGVhbHRoIHJpc2tzIChTMVx1MjAxM1MzKTsgaG93ZXZlciwgZGlzbWlzc2luZyBuYXJyb3cgY291bnRlci1jbGFpbXMgcm9vdGVkIGluIHRhbGwtYnVpbGRpbmcgbWVhc3VyZW1lbnQgbGltaXRzIChTNSksIGNpdGllcyBtdXN0IHBhaXIgZHJvdWdodC1hZGFwdGVkIG5hdGl2ZSBwbGFudGluZyAoUzYpIHdpdGggYW50aS1kaXNwbGFjZW1lbnQgaG91c2luZyBwb2xpY3kgKFM0KSB0byBkZWxpdmVyIGVxdWl0YWJsZSBjbGltYXRlIHJlc2lsaWVuY2UuJztcbiIsICJpbXBvcnQgeyBSRUxBVElPTl9NRVRBLCBTT1VSQ0VTIH0gZnJvbSAnLi4vZGF0YS9zb3VyY2VzJztcbmltcG9ydCB7XG4gIENhcmRTdGF0ZSxcbiAgRXZpZGVuY2VDbHVzdGVyLFxuICBQYXJ0aWNsZSxcbiAgU291cmNlRGF0YSxcbiAgVGhyZWFkTGluayxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdvcmtzcGFjZUJvdW5kcyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBUaHJlYWRNaWRwb2ludEhpdCB7XG4gIHRocmVhZElkOiBzdHJpbmc7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJTdGF0ZSB7XG4gIGNhcmRzOiBDYXJkU3RhdGVbXTtcbiAgdGhyZWFkczogVGhyZWFkTGlua1tdO1xuICBjbHVzdGVyczogRXZpZGVuY2VDbHVzdGVyW107XG4gIHBhcnRpY2xlczogUGFydGljbGVbXTtcbiAgc2VsZWN0ZWRDYXJkSWQ6IHN0cmluZyB8IG51bGw7XG4gIGhvdmVyZWRDYXJkSWQ6IHN0cmluZyB8IG51bGw7XG4gIGRyYWdnaW5nQ2FyZElkOiBzdHJpbmcgfCBudWxsO1xuICBsaW5rTW9kZTogYm9vbGVhbjtcbiAgbGlua1NvdXJjZUlkOiBzdHJpbmcgfCBudWxsO1xuICBsaW5rRHJhZ1BvaW50ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGw7XG4gIGluc3BlY3Rvck9wZW46IGJvb2xlYW47XG4gIGluc3BlY3RvcldpZHRoOiBudW1iZXI7XG4gIHRvcEh1ZEhlaWdodDogbnVtYmVyO1xuICB0aW1lOiBudW1iZXI7XG4gIGlzVGl0bGU6IGJvb2xlYW47XG59XG5cbmNvbnN0IFNPVVJDRV9NQVAgPSBuZXcgTWFwPHN0cmluZywgU291cmNlRGF0YT4oU09VUkNFUy5tYXAoKHMpID0+IFtzLmlkLCBzXSkpO1xuXG5leHBvcnQgY2xhc3MgRGVza1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwcm9wSW1hZ2VzOiBSZWNvcmQ8c3RyaW5nLCBIVE1MSW1hZ2VFbGVtZW50PiA9IHt9O1xuICBwdWJsaWMgdGhyZWFkTWlkcG9pbnRzOiBUaHJlYWRNaWRwb2ludEhpdFtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMubG9hZEltYWdlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvYWRJbWcgPSAoc3JjOiBzdHJpbmcsIG9uTG9hZDogKGltZzogSFRNTEltYWdlRWxlbWVudCkgPT4gdm9pZCkgPT4ge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcub25sb2FkID0gKCkgPT4gb25Mb2FkKGltZyk7XG4gICAgICBpbWcuc3JjID0gc3JjO1xuICAgIH07XG5cbiAgICBsb2FkSW1nKCdhc3NldHMvYmFja2dyb3VuZHMvZGVza19zdXJmYWNlLnBuZycsIChpbWcpID0+IHtcbiAgICAgIHRoaXMuYmdJbWFnZSA9IGltZztcbiAgICB9KTtcblxuICAgIGNvbnN0IHByb3BzOiBBcnJheTxbc3RyaW5nLCBzdHJpbmddPiA9IFtcbiAgICAgIFsnY29mZmVlJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfY29mZmVlLnBuZyddLFxuICAgICAgWydub3RlYm9vaycsICdhc3NldHMvc3ByaXRlcy9wcm9wX25vdGVib29rLnBuZyddLFxuICAgICAgWydwbGFudCcsICdhc3NldHMvc3ByaXRlcy9wcm9wX3BsYW50LnBuZyddLFxuICAgICAgWydnbGFzc2VzJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfZ2xhc3Nlcy5wbmcnXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW2tleSwgc3JjXSBvZiBwcm9wcykge1xuICAgICAgbG9hZEltZyhzcmMsIChpbWcpID0+IHtcbiAgICAgICAgdGhpcy5wcm9wSW1hZ2VzW2tleV0gPSBpbWc7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXNpemUodmlld1dpZHRoOiBudW1iZXIsIHZpZXdIZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHZpZXdXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHZpZXdIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIGdldFZpZXdwb3J0U2l6ZSgpOiB7IHdpZHRoOiBudW1iZXI7IGhlaWdodDogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IHdpZHRoOiB0aGlzLndpZHRoLCBoZWlnaHQ6IHRoaXMuaGVpZ2h0IH07XG4gIH1cblxuICBnZXRXb3Jrc3BhY2VCb3VuZHMoXG4gICAgaW5zcGVjdG9yT3BlbjogYm9vbGVhbixcbiAgICBpbnNwZWN0b3JXaWR0aDogbnVtYmVyLFxuICAgIHRvcEh1ZEhlaWdodDogbnVtYmVyXG4gICk6IFdvcmtzcGFjZUJvdW5kcyB7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB0aGlzLndpZHRoIDwgNzYwO1xuICAgIGNvbnN0IGlzU2hvcnQgPSB0aGlzLmhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCByaWdodFJlc2VydmUgPSBpbnNwZWN0b3JPcGVuICYmICFpc05hcnJvdyA/IGluc3BlY3RvcldpZHRoICsgMTggOiAxODtcbiAgICBjb25zdCBsZWZ0UGFkID0gdGhpcy53aWR0aCA8IDkwMCA/IDE2IDogMjY7XG4gICAgY29uc3QgdG9wUGFkID0gaXNTaG9ydCA/IE1hdGgubWF4KDU0LCB0b3BIdWRIZWlnaHQgKyA2KSA6IE1hdGgubWF4KDY2LCB0b3BIdWRIZWlnaHQgKyAxNCk7XG4gICAgY29uc3QgYm90dG9tUGFkID0gaXNTaG9ydCA/IDEwIDogNDY7XG5cbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMjYwLCB0aGlzLndpZHRoIC0gbGVmdFBhZCAtIHJpZ2h0UmVzZXJ2ZSk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDE5MCwgdGhpcy5oZWlnaHQgLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuICAgIHJldHVybiB7IHg6IGxlZnRQYWQsIHk6IHRvcFBhZCwgdywgaCB9O1xuICB9XG5cbiAgY29tcHV0ZUNhcmREaW1lbnNpb25zKGJvdW5kczogV29ya3NwYWNlQm91bmRzKTogeyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHtcbiAgICBjb25zdCBpc1Nob3J0ID0gYm91bmRzLmggPCAzNTA7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDE0NiwgTWF0aC5taW4oMjA0LCBNYXRoLmZsb29yKChib3VuZHMudyAtIDkyKSAvIDMpKSk7XG4gICAgY29uc3QgaCA9IGlzU2hvcnRcbiAgICAgID8gTWF0aC5tYXgoODIsIE1hdGgubWluKDEwMCwgTWF0aC5mbG9vcigoYm91bmRzLmggLSAyOCkgLyAyLjIyKSkpXG4gICAgICA6IE1hdGgubWF4KDEwNCwgTWF0aC5taW4oMTIyLCBNYXRoLmZsb29yKChib3VuZHMuaCAtIDQ2KSAvIDIuNTUpKSk7XG4gICAgcmV0dXJuIHsgdywgaCB9O1xuICB9XG5cbiAgZ2V0UGluUG9zaXRpb24oY2FyZDogQ2FyZFN0YXRlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHIgPSBjYXJkLmggPCAxMDIgPyAxMSA6IDEyLjU7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGNhcmQueCArIGNhcmQudyAvIDIgLSAyLFxuICAgICAgeTogY2FyZC55LFxuICAgICAgcixcbiAgICB9O1xuICB9XG5cbiAgcmVuZGVyKHN0YXRlOiBSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICB0aGlzLmRyYXdCYWNrZ3JvdW5kKGN0eCk7XG4gICAgdGhpcy5kcmF3RGVza1Byb3BzKGN0eCwgc3RhdGUuaW5zcGVjdG9yT3Blbiwgc3RhdGUuaW5zcGVjdG9yV2lkdGgpO1xuXG4gICAgY29uc3QgYm91bmRzID0gdGhpcy5nZXRXb3Jrc3BhY2VCb3VuZHMoXG4gICAgICBzdGF0ZS5pbnNwZWN0b3JPcGVuLFxuICAgICAgc3RhdGUuaW5zcGVjdG9yV2lkdGgsXG4gICAgICBzdGF0ZS50b3BIdWRIZWlnaHRcbiAgICApO1xuXG4gICAgLy8gU3VidGxlIHRoZW1hdGljIGRlc2sgbWF0IGZyYW1pbmcgbGluZXNcbiAgICB0aGlzLmRyYXdEZXNrR3VpZGUoY3R4LCBib3VuZHMpO1xuXG4gICAgLy8gMS4gU29saWRpZmllZCBFdmlkZW5jZSBDbHVzdGVycyAodW5kZXJuZWF0aCBjYXJkcyAmIHRocmVhZHMpXG4gICAgZm9yIChjb25zdCBjbHVzdGVyIG9mIHN0YXRlLmNsdXN0ZXJzKSB7XG4gICAgICB0aGlzLmRyYXdDbHVzdGVySGFsbyhjdHgsIGNsdXN0ZXIsIHN0YXRlLmNhcmRzLCBzdGF0ZS50aW1lKTtcbiAgICB9XG5cbiAgICAvLyAyLiBCZXppZXIgQ29ubmVjdGlvbiBUaHJlYWQgQ3VydmVzICh1bmRlcm5lYXRoIGNhcmRzKVxuICAgIGZvciAoY29uc3QgdGhyZWFkIG9mIHN0YXRlLnRocmVhZHMpIHtcbiAgICAgIHRoaXMuZHJhd1RocmVhZEN1cnZlKGN0eCwgdGhyZWFkLCBzdGF0ZS5jYXJkcywgc3RhdGUudGltZSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQWN0aXZlIExpbmsgRHJhZyBQcmV2aWV3XG4gICAgaWYgKHN0YXRlLmxpbmtTb3VyY2VJZCAmJiBzdGF0ZS5saW5rRHJhZ1BvaW50ZXIpIHtcbiAgICAgIGNvbnN0IGZyb21DYXJkID0gc3RhdGUuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gc3RhdGUubGlua1NvdXJjZUlkKTtcbiAgICAgIGlmIChmcm9tQ2FyZCkge1xuICAgICAgICB0aGlzLmRyYXdBY3RpdmVMaW5rUHJldmlldyhcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgZnJvbUNhcmQsXG4gICAgICAgICAgc3RhdGUubGlua0RyYWdQb2ludGVyLFxuICAgICAgICAgIHN0YXRlLmhvdmVyZWRDYXJkSWQgJiYgc3RhdGUuaG92ZXJlZENhcmRJZCAhPT0gZnJvbUNhcmQuaWRcbiAgICAgICAgICAgID8gc3RhdGUuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gc3RhdGUuaG92ZXJlZENhcmRJZCkgPz8gbnVsbFxuICAgICAgICAgICAgOiBudWxsLFxuICAgICAgICAgIHN0YXRlLnRpbWVcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBDaXRhdGlvbiBDYXJkcyAoZHJhdyBkcmFnZ2VkIG9yIHNlbGVjdGVkIGNhcmQgb24gdG9wKVxuICAgIGNvbnN0IG9yZGVyZWRDYXJkcyA9IFsuLi5zdGF0ZS5jYXJkc10uc29ydCgoYSwgYikgPT4ge1xuICAgICAgaWYgKGEuaWQgPT09IHN0YXRlLmRyYWdnaW5nQ2FyZElkKSByZXR1cm4gMTtcbiAgICAgIGlmIChiLmlkID09PSBzdGF0ZS5kcmFnZ2luZ0NhcmRJZCkgcmV0dXJuIC0xO1xuICAgICAgaWYgKGEuaWQgPT09IHN0YXRlLnNlbGVjdGVkQ2FyZElkKSByZXR1cm4gMTtcbiAgICAgIGlmIChiLmlkID09PSBzdGF0ZS5zZWxlY3RlZENhcmRJZCkgcmV0dXJuIC0xO1xuICAgICAgcmV0dXJuIDA7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGNhcmQgb2Ygb3JkZXJlZENhcmRzKSB7XG4gICAgICBjb25zdCBzcmMgPSBTT1VSQ0VfTUFQLmdldChjYXJkLmlkKTtcbiAgICAgIGlmICghc3JjKSBjb250aW51ZTtcbiAgICAgIHRoaXMuZHJhd0NhcmQoY3R4LCBjYXJkLCBzcmMsIHN0YXRlKTtcbiAgICB9XG5cbiAgICAvLyA1LiBUaHJlYWQgTWlkcG9pbnQgUGlsbHMgKGRyYXduIGFib3ZlIGNhcmRzIHNvIGFsd2F5cyBsZWdpYmxlICYgY2xpY2thYmxlKVxuICAgIHRoaXMudGhyZWFkTWlkcG9pbnRzID0gW107XG4gICAgZm9yIChjb25zdCB0aHJlYWQgb2Ygc3RhdGUudGhyZWFkcykge1xuICAgICAgdGhpcy5kcmF3VGhyZWFkUGlsbChjdHgsIHRocmVhZCwgc3RhdGUuY2FyZHMpO1xuICAgIH1cblxuICAgIC8vIDYuIENlbGVicmF0aW9uIFBhcnRpY2xlc1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcyhjdHgsIHN0YXRlLnBhcnRpY2xlcyk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2dyb3VuZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIC8vIEJhc2Ugd2FybSBvYWsgZmFsbGJhY2tcbiAgICBjdHguZmlsbFN0eWxlID0gJyNkZWM0OWUnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ0ltYWdlICYmIHRoaXMuYmdJbWFnZS5jb21wbGV0ZSAmJiB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaXcgPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoO1xuICAgICAgY29uc3QgaWggPSB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy53aWR0aCAvIGl3LCB0aGlzLmhlaWdodCAvIGloKTtcbiAgICAgIGNvbnN0IGR3ID0gaXcgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaWggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHRoaXMud2lkdGggLSBkdykgLyAyO1xuICAgICAgY29uc3QgZHkgPSAodGhpcy5oZWlnaHQgLSBkaCkgLyAyO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IHdhcm0gZGF5bGlnaHQgdmlnbmV0dGVcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAqIDAuNDUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDUsXG4gICAgICBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjI1LFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43OFxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTIsIDI0NCwgMC4wNCknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg3MiwgNDgsIDI0LCAwLjE0KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZXNrUHJvcHMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgaW5zcGVjdG9yT3BlbjogYm9vbGVhbixcbiAgICBpbnNwZWN0b3JXaWR0aDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgoMC41NSwgTWF0aC5taW4oMSwgdGhpcy53aWR0aCAvIDEyODApKTtcbiAgICBjb25zdCBzaXplID0gTWF0aC5yb3VuZCgxMDggKiBzY2FsZSk7XG4gICAgY29uc3QgcmlnaHRFZGdlID1cbiAgICAgIGluc3BlY3Rvck9wZW4gJiYgdGhpcy53aWR0aCA+PSA3NjBcbiAgICAgICAgPyB0aGlzLndpZHRoIC0gaW5zcGVjdG9yV2lkdGggLSAxNlxuICAgICAgICA6IHRoaXMud2lkdGggLSAxNDtcblxuICAgIC8vIFN1YnRsZSBkZWNvcmF0aXZlIGRlc2sgcHJvcHMgdHVja2VkIG5lYXRseSBpbiB0aGUgZm91ciBjb3JuZXJzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjkyO1xuXG4gICAgaWYgKHRoaXMucHJvcEltYWdlcy5wbGFudCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDQyLCAyOCwgMTIsIDAuMjIpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDQ7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMucHJvcEltYWdlcy5wbGFudCwgMTIsIHRoaXMuaGVpZ2h0IC0gc2l6ZSAtIDgsIHNpemUsIHNpemUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wcm9wSW1hZ2VzLmNvZmZlZSAmJiB0aGlzLmhlaWdodCA+IDQzMCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDQyLCAyOCwgMTIsIDAuMjApJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDQ7XG4gICAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgICB0aGlzLnByb3BJbWFnZXMuY29mZmVlLFxuICAgICAgICByaWdodEVkZ2UgLSBzaXplICogMC45MixcbiAgICAgICAgdGhpcy5oZWlnaHQgLSBzaXplIC0gNixcbiAgICAgICAgc2l6ZSAqIDAuOTIsXG4gICAgICAgIHNpemUgKiAwLjkyXG4gICAgICApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wcm9wSW1hZ2VzLm5vdGVib29rICYmIHRoaXMud2lkdGggPiA5NjAgJiYgIWluc3BlY3Rvck9wZW4pIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSg0MiwgMjgsIDEyLCAwLjE4KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDM7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMucHJvcEltYWdlcy5ub3RlYm9vaywgcmlnaHRFZGdlIC0gc2l6ZSAqIDAuOTYsIDcyLCBzaXplICogMC45LCBzaXplICogMC45KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucHJvcEltYWdlcy5nbGFzc2VzICYmIHRoaXMud2lkdGggPiA4MjAgJiYgdGhpcy5oZWlnaHQgPiA1MjApIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSg0MiwgMjgsIDEyLCAwLjE2KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDM7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMucHJvcEltYWdlcy5nbGFzc2VzLCAxNCwgNzYsIHNpemUgKiAwLjg1LCBzaXplICogMC44NSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZXNrR3VpZGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGJvdW5kczogV29ya3NwYWNlQm91bmRzKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTYsIDk0LCA2NiwgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNl0pO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYm91bmRzLngsIGJvdW5kcy55LCBib3VuZHMudywgYm91bmRzLmgsIDE0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFN1YnRsZSBjb3JuZXIgbGFiZWwgb24gYmxvdHRlclxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg5OCwgNzksIDU1LCAwLjQ1KSc7XG4gICAgY3R4LmZvbnQgPSAnNjAwIDExcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoJ0xJVEVSQVRVUkUtUkVWSUVXIFNZTlRIRVNJUyBNQVQnLCBib3VuZHMueCArIDE0LCBib3VuZHMueSArIDEwKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2x1c3RlckhhbG8oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY2x1c3RlcjogRXZpZGVuY2VDbHVzdGVyLFxuICAgIGNhcmRzOiBDYXJkU3RhdGVbXSxcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbWVtYmVycyA9IGNhcmRzLmZpbHRlcigoYykgPT4gY2x1c3Rlci5zb3VyY2VJZHMuaW5jbHVkZXMoYy5pZCkpO1xuICAgIGlmIChtZW1iZXJzLmxlbmd0aCA8IDIpIHJldHVybjtcblxuICAgIGxldCBtaW5YID0gSW5maW5pdHk7XG4gICAgbGV0IG1pblkgPSBJbmZpbml0eTtcbiAgICBsZXQgbWF4WCA9IC1JbmZpbml0eTtcbiAgICBsZXQgbWF4WSA9IC1JbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgbWVtYmVycykge1xuICAgICAgbWluWCA9IE1hdGgubWluKG1pblgsIGMueCAtIGMudyAvIDIpO1xuICAgICAgbWluWSA9IE1hdGgubWluKG1pblksIGMueSAtIGMuaCAvIDIpO1xuICAgICAgbWF4WCA9IE1hdGgubWF4KG1heFgsIGMueCArIGMudyAvIDIpO1xuICAgICAgbWF4WSA9IE1hdGgubWF4KG1heFksIGMueSArIGMuaCAvIDIpO1xuICAgIH1cblxuICAgIGNvbnN0IHBhZFggPSAyNDtcbiAgICBjb25zdCBwYWRUb3AgPSAzNDtcbiAgICBjb25zdCBwYWRCb3R0b20gPSAyMDtcbiAgICBjb25zdCByeCA9IG1pblggLSBwYWRYO1xuICAgIGNvbnN0IHJ5ID0gbWluWSAtIHBhZFRvcDtcbiAgICBjb25zdCBydyA9IG1heFggLSBtaW5YICsgcGFkWCAqIDI7XG4gICAgY29uc3QgcmggPSBtYXhZIC0gbWluWSArIHBhZFRvcCArIHBhZEJvdHRvbTtcblxuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDIuMik7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFNvZnQgZ2xvd2luZyBjbHVzdGVyIHBsYXRlXG4gICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICBjbHVzdGVyLmlkID09PSAnY2x1c3Rlci1jb29saW5nJ1xuICAgICAgICA/IGByZ2JhKDI3LCAxMjcsIDEwMywgJHswLjA5ICsgcHVsc2UgKiAwLjAzNX0pYFxuICAgICAgICA6IGByZ2JhKDE4NCwgMTExLCAyMCwgJHswLjA4ICsgcHVsc2UgKiAwLjAzfSlgO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcngsIHJ5LCBydywgcmgsIDIwKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgIGNsdXN0ZXIuaWQgPT09ICdjbHVzdGVyLWNvb2xpbmcnXG4gICAgICAgID8gYHJnYmEoMjcsIDEyNywgMTAzLCAkezAuNTIgKyBwdWxzZSAqIDAuMn0pYFxuICAgICAgICA6IGByZ2JhKDE4NCwgMTExLCAyMCwgJHswLjQ4ICsgcHVsc2UgKiAwLjE4fSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs4LCA1XSk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCByeCwgcnksIHJ3LCByaCwgMjApO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gU29saWRpZmllZCBFdmlkZW5jZSBDbHVzdGVyIEJhZGdlIGF0IHRvcCBjZW50ZXIgb2YgaGFsb1xuICAgIGNvbnN0IGJhZGdlVGV4dCA9IGBcdTI2MDUgRVZJREVOQ0UgQ0xVU1RFUiBcdTAwQjcgJHtjbHVzdGVyLmxhYmVsfWA7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExLjVweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KGJhZGdlVGV4dCkud2lkdGg7XG4gICAgY29uc3QgYncgPSB0ZXh0VyArIDIyO1xuICAgIGNvbnN0IGJoID0gMjM7XG4gICAgY29uc3QgYnggPSByeCArIChydyAtIGJ3KSAvIDI7XG4gICAgY29uc3QgYnkgPSByeSAtIGJoIC8gMjtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBjbHVzdGVyLmNvbG9yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYngsIGJ5LCBidywgYmgsIDEyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZGY4JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChiYWRnZVRleHQsIGJ4ICsgYncgLyAyLCBieSArIGJoIC8gMiArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RocmVhZEN1cnZlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHRocmVhZDogVGhyZWFkTGluayxcbiAgICBjYXJkczogQ2FyZFN0YXRlW10sXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSBjYXJkcy5maW5kKChjKSA9PiBjLmlkID09PSB0aHJlYWQuZnJvbUlkKTtcbiAgICBjb25zdCBiID0gY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhyZWFkLnRvSWQpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuO1xuXG4gICAgY29uc3QgbWV0YSA9IFJFTEFUSU9OX01FVEFbdGhyZWFkLnR5cGVdO1xuICAgIGNvbnN0IHsgY3gsIGN5IH0gPSB0aGlzLmNvbXB1dGVCZXppZXJDb250cm9sKGEueCwgYS55LCBiLngsIGIueSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFNvZnQgdGhyZWFkIHNoYWRvd1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCwgY3ksIGIueCwgYi55KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg0MiwgMzAsIDE4LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENvbG9yZWQgdGhyZWFkIGxpbmVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3gsIGN5LCBiLngsIGIueSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbWV0YS5jb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gdGhyZWFkLnZhbGlkID8gMy4yIDogMi42O1xuICAgIGlmICghdGhyZWFkLnZhbGlkKSB7XG4gICAgICBjdHguc2V0TGluZURhc2goWzcsIDZdKTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgYmVhZCB0cmF2ZWxpbmcgYWxvbmcgdmFsaWQgdGhyZWFkc1xuICAgIGlmICh0aHJlYWQudmFsaWQpIHtcbiAgICAgIGNvbnN0IHQgPSAodGltZSAqIDAuMjggKyAodGhyZWFkLmNyZWF0ZWRBdCAlIDEpKSAlIDE7XG4gICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgIGNvbnN0IHB4ID0gaW52ICogaW52ICogYS54ICsgMiAqIGludiAqIHQgKiBjeCArIHQgKiB0ICogYi54O1xuICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiBhLnkgKyAyICogaW52ICogdCAqIGN5ICsgdCAqIHQgKiBiLnk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgMy42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZkZjgnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtZXRhLmNvbG9yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGhyZWFkUGlsbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0aHJlYWQ6IFRocmVhZExpbmssXG4gICAgY2FyZHM6IENhcmRTdGF0ZVtdXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSBjYXJkcy5maW5kKChjKSA9PiBjLmlkID09PSB0aHJlYWQuZnJvbUlkKTtcbiAgICBjb25zdCBiID0gY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhyZWFkLnRvSWQpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuO1xuXG4gICAgY29uc3QgbWV0YSA9IFJFTEFUSU9OX01FVEFbdGhyZWFkLnR5cGVdO1xuICAgIGNvbnN0IHsgbWlkWCwgbWlkWSB9ID0gdGhpcy5jb21wdXRlQmV6aWVyQ29udHJvbChhLngsIGEueSwgYi54LCBiLnkpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBsYWJlbCA9IHRocmVhZC52YWxpZCA/IG1ldGEuc2hvcnRMYWJlbCA6IGAke21ldGEuc2hvcnRMYWJlbH0gP2A7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwLjVweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsKS53aWR0aDtcbiAgICBjb25zdCBwdyA9IHR3ICsgMTY7XG4gICAgY29uc3QgcGggPSAyMTtcbiAgICBjb25zdCBweCA9IG1pZFggLSBwdyAvIDI7XG4gICAgY29uc3QgcHkgPSBtaWRZIC0gcGggLyAyO1xuXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMzUsIDI0LCAxNCwgMC4yMiknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gNztcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDI7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG1ldGEuYmc7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBweCwgcHksIHB3LCBwaCwgMTAuNSk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5zaGFkb3dDb2xvciA9ICd0cmFuc3BhcmVudCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBtZXRhLmNvbG9yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcHgsIHB5LCBwdywgcGgsIDEwLjUpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBtZXRhLmNvbG9yO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsLCBtaWRYLCBtaWRZICsgMC41KTtcblxuICAgIHRoaXMudGhyZWFkTWlkcG9pbnRzLnB1c2goe1xuICAgICAgdGhyZWFkSWQ6IHRocmVhZC5pZCxcbiAgICAgIHg6IG1pZFgsXG4gICAgICB5OiBtaWRZLFxuICAgICAgdzogcHcgKyAxMCxcbiAgICAgIGg6IHBoICsgMTAsXG4gICAgfSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FjdGl2ZUxpbmtQcmV2aWV3KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGZyb21DYXJkOiBDYXJkU3RhdGUsXG4gICAgcG9pbnRlcjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIHRhcmdldENhcmQ6IENhcmRTdGF0ZSB8IG51bGwsXG4gICAgdGltZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5nZXRQaW5Qb3NpdGlvbihmcm9tQ2FyZCk7XG4gICAgY29uc3QgZW5kWCA9IHRhcmdldENhcmQgPyB0YXJnZXRDYXJkLnggOiBwb2ludGVyLng7XG4gICAgY29uc3QgZW5kWSA9IHRhcmdldENhcmQgPyB0YXJnZXRDYXJkLnkgOiBwb2ludGVyLnk7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMuY29tcHV0ZUJlemllckNvbnRyb2woc3RhcnQueCwgc3RhcnQueSwgZW5kWCwgZW5kWSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN0YXJ0LngsIHN0YXJ0LnkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCBjeSwgZW5kWCwgZW5kWSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGFyZ2V0Q2FyZCA/ICcjMWI3ZjY3JyA6ICcjNmM1YTQ1JztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc2V0TGluZURhc2goWzgsIDZdKTtcbiAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGltZSAqIDI4O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZW5kWCwgZW5kWSwgdGFyZ2V0Q2FyZCA/IDggOiA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHRhcmdldENhcmQgPyAncmdiYSgyNywgMTI3LCAxMDMsIDAuMjUpJyA6ICcjNmM1YTQ1JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGlmICh0YXJnZXRDYXJkKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFiN2Y2Nyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcmQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY2FyZDogQ2FyZFN0YXRlLFxuICAgIHNyYzogU291cmNlRGF0YSxcbiAgICBzdGF0ZTogUmVuZGVyU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaXNTZWxlY3RlZCA9IHN0YXRlLnNlbGVjdGVkQ2FyZElkID09PSBjYXJkLmlkO1xuICAgIGNvbnN0IGlzSG92ZXJlZCA9IHN0YXRlLmhvdmVyZWRDYXJkSWQgPT09IGNhcmQuaWQ7XG4gICAgY29uc3QgaXNEcmFnZ2luZyA9IHN0YXRlLmRyYWdnaW5nQ2FyZElkID09PSBjYXJkLmlkO1xuICAgIGNvbnN0IGlzTGlua1NvdXJjZSA9IHN0YXRlLmxpbmtTb3VyY2VJZCA9PT0gY2FyZC5pZDtcbiAgICBjb25zdCBpc0xpbmtUYXJnZXQgPVxuICAgICAgKHN0YXRlLmxpbmtNb2RlIHx8IHN0YXRlLmxpbmtEcmFnUG9pbnRlciAhPT0gbnVsbCkgJiZcbiAgICAgIHN0YXRlLmxpbmtTb3VyY2VJZCAhPT0gbnVsbCAmJlxuICAgICAgc3RhdGUubGlua1NvdXJjZUlkICE9PSBjYXJkLmlkICYmXG4gICAgICBpc0hvdmVyZWQ7XG5cbiAgICBjb25zdCBmdWxseVZlcmlmaWVkID0gY2FyZC5tZXRob2RvbG9neUNvcnJlY3QgJiYgY2FyZC5jcmVkaWJpbGl0eUNvcnJlY3Q7XG4gICAgY29uc3QgcGFydGlhbGx5VGFnZ2VkID1cbiAgICAgIGNhcmQudGFnZ2VkTWV0aG9kb2xvZ3kgIT09IG51bGwgfHwgY2FyZC50YWdnZWRDcmVkaWJpbGl0eSAhPT0gbnVsbDtcblxuICAgIGNvbnN0IHNjYWxlID0gMSArIGNhcmQubGlmdCAqIDAuMDMyO1xuICAgIGNvbnN0IHlPZmZzZXQgPSAtY2FyZC5saWZ0ICogNTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjYXJkLngsIGNhcmQueSArIHlPZmZzZXQpO1xuICAgIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuXG4gICAgY29uc3QgaHcgPSBjYXJkLncgLyAyO1xuICAgIGNvbnN0IGhoID0gY2FyZC5oIC8gMjtcblxuICAgIC8vIERyb3Agc2hhZG93XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gaXNEcmFnZ2luZ1xuICAgICAgPyAncmdiYSgzOCwgMjUsIDEyLCAwLjMwKSdcbiAgICAgIDogaXNTZWxlY3RlZFxuICAgICAgPyAncmdiYSgyNywgODIsIDcwLCAwLjI0KSdcbiAgICAgIDogJ3JnYmEoNDIsIDI5LCAxNiwgMC4xNiknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gaXNEcmFnZ2luZyA/IDIyIDogaXNTZWxlY3RlZCA/IDE0IDogOTtcbiAgICBjdHguc2hhZG93T2Zmc2V0WCA9IDA7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSBpc0RyYWdnaW5nID8gMTEgOiA0O1xuXG4gICAgLy8gQ2FyZCBwYXJjaG1lbnQgYm9keVxuICAgIGN0eC5maWxsU3R5bGUgPSBmdWxseVZlcmlmaWVkID8gJyNmYmZlZmInIDogJyNmZmZkZjgnO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgLWh3LCAtaGgsIGNhcmQudywgY2FyZC5oLCAxMSk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENsZWFyIHNoYWRvdyBmb3IgaW50ZXJpb3IgY3Jpc3AgZHJhd2luZ1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICd0cmFuc3BhcmVudCc7XG5cbiAgICAvLyBUb3AgY29sb3ItY29kZWQgYWNjZW50IGJhclxuICAgIGNvbnN0IGFjY2VudENvbG9yID0gZnVsbHlWZXJpZmllZFxuICAgICAgPyAnIzFiN2Y2NydcbiAgICAgIDogaXNMaW5rU291cmNlXG4gICAgICA/ICcjMjU2M2ViJ1xuICAgICAgOiBwYXJ0aWFsbHlUYWdnZWRcbiAgICAgID8gJyNjODdkMWEnXG4gICAgICA6ICcjNWI2Nzc1JztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtaHcsIC1oaCwgY2FyZC53LCBjYXJkLmgsIDExKTtcbiAgICBjdHguY2xpcCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnRDb2xvcjtcbiAgICBjdHguZmlsbFJlY3QoLWh3LCAtaGgsIGNhcmQudywgNik7XG5cbiAgICAvLyBTdWJ0bGUgcGFwZXIgcnVsZWQgbGluZSBiZWxvdyBoZWFkZXJcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDExMiwgODgsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtaHcgKyAxMCwgLWhoICsgMjgpO1xuICAgIGN0eC5saW5lVG8oaHcgLSAxMCwgLWhoICsgMjgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ2FyZCBvdXRsaW5lXG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzTGlua1RhcmdldCA/IDIuOCA6IGlzU2VsZWN0ZWQgfHwgaXNMaW5rU291cmNlID8gMi40IDogMS4yNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0xpbmtUYXJnZXRcbiAgICAgID8gJyMxYjdmNjcnXG4gICAgICA6IGlzTGlua1NvdXJjZVxuICAgICAgPyAnIzI1NjNlYidcbiAgICAgIDogaXNTZWxlY3RlZFxuICAgICAgPyAnIzJkNGY0MydcbiAgICAgIDogZnVsbHlWZXJpZmllZFxuICAgICAgPyAncmdiYSgyNywgMTI3LCAxMDMsIDAuNTUpJ1xuICAgICAgOiAncmdiYSgxMjYsIDEwNiwgODAsIDAuMzIpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC1odywgLWhoLCBjYXJkLncsIGNhcmQuaCwgMTEpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNvdXJjZSBDb2RlIEJhZGdlIChTMS4uUzYpXG4gICAgY29uc3QgcGFkWCA9IDEwO1xuICAgIGNvbnN0IGJhZGdlVyA9IDI0O1xuICAgIGNvbnN0IGJhZGdlSCA9IDE2O1xuICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnRDb2xvcjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC1odyArIHBhZFgsIC1oaCArIDEwLCBiYWRnZVcsIGJhZGdlSCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmRmOCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChzcmMuY29kZSwgLWh3ICsgcGFkWCArIGJhZGdlVyAvIDIsIC1oaCArIDE4LjUpO1xuXG4gICAgLy8gU2hvcnQgQXV0aG9yICYgWWVhclxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzRlNDMzNic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjb25zdCBtYXhBdXRob3JXID0gY2FyZC53IC0gcGFkWCAqIDIgLSBiYWRnZVcgLSAoZnVsbHlWZXJpZmllZCA/IDIyIDogOCk7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgdGhpcy5maXRUZXh0KGN0eCwgc3JjLnNob3J0QXV0aG9yLCBtYXhBdXRob3JXKSxcbiAgICAgIC1odyArIHBhZFggKyBiYWRnZVcgKyA2LFxuICAgICAgLWhoICsgMTguNVxuICAgICk7XG5cbiAgICAvLyBWZXJpZmllZCBjaGVja21hcmtcbiAgICBpZiAoZnVsbHlWZXJpZmllZCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMWI3ZjY3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoaHcgLSAxNiwgLWhoICsgMTgsIDcuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmRmOCc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUyNzEzJywgaHcgLSAxNiwgLWhoICsgMTguNSk7XG4gICAgfVxuXG4gICAgLy8gQ2FyZCBUaXRsZSAodXAgdG8gMiBjcmlzcCB3cmFwcGVkIGxpbmVzKVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzIzMWUxOSc7XG4gICAgY29uc3QgdGl0bGVGb250U2l6ZSA9IGNhcmQuaCA8IDEwNCA/IDExLjUgOiAxMi41O1xuICAgIGN0eC5mb250ID0gYDcwMCAke3RpdGxlRm9udFNpemV9cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjb25zdCBsaW5lcyA9IHRoaXMud3JhcFRleHQoY3R4LCBzcmMuc2hvcnRUaXRsZSwgY2FyZC53IC0gcGFkWCAqIDIgLSAxMCwgMik7XG4gICAgY29uc3QgbGluZUhlaWdodCA9IHRpdGxlRm9udFNpemUgKyAyLjU7XG4gICAgbGluZXMuZm9yRWFjaCgobGluZSwgaWR4KSA9PiB7XG4gICAgICBjdHguZmlsbFRleHQobGluZSwgLWh3ICsgcGFkWCwgLWhoICsgMzMgKyBpZHggKiBsaW5lSGVpZ2h0KTtcbiAgICB9KTtcblxuICAgIC8vIEJvdHRvbSBUYWcgUGlsbHMgKE1ldGhvZG9sb2d5ICsgQ3JlZGliaWxpdHkpXG4gICAgY29uc3QgcGlsbFkgPSBoaCAtIDI4O1xuICAgIGNvbnN0IHBpbGxIID0gMjA7XG4gICAgY29uc3QgZ2FwID0gNTtcbiAgICBjb25zdCB0b3RhbFBpbGxXID0gY2FyZC53IC0gcGFkWCAqIDIgLSA4O1xuICAgIGNvbnN0IGxlZnRQaWxsVyA9IE1hdGguZmxvb3IodG90YWxQaWxsVyAqIDAuNTgpO1xuICAgIGNvbnN0IHJpZ2h0UGlsbFcgPSB0b3RhbFBpbGxXIC0gbGVmdFBpbGxXIC0gZ2FwO1xuXG4gICAgdGhpcy5kcmF3VGFnUGlsbChcbiAgICAgIGN0eCxcbiAgICAgIC1odyArIHBhZFgsXG4gICAgICBwaWxsWSxcbiAgICAgIGxlZnRQaWxsVyxcbiAgICAgIHBpbGxILFxuICAgICAgY2FyZC50YWdnZWRNZXRob2RvbG9neVxuICAgICAgICA/IHRoaXMuc2hvcnRlbk1ldGhvZG9sb2d5KGNhcmQudGFnZ2VkTWV0aG9kb2xvZ3kpXG4gICAgICAgIDogJ1RhZyBNZXRob2RcdTIwMjYnLFxuICAgICAgY2FyZC50YWdnZWRNZXRob2RvbG9neSAhPT0gbnVsbCxcbiAgICAgIGNhcmQubWV0aG9kb2xvZ3lDb3JyZWN0XG4gICAgKTtcblxuICAgIHRoaXMuZHJhd1RhZ1BpbGwoXG4gICAgICBjdHgsXG4gICAgICAtaHcgKyBwYWRYICsgbGVmdFBpbGxXICsgZ2FwLFxuICAgICAgcGlsbFksXG4gICAgICByaWdodFBpbGxXLFxuICAgICAgcGlsbEgsXG4gICAgICBjYXJkLnRhZ2dlZENyZWRpYmlsaXR5XG4gICAgICAgID8gdGhpcy5zaG9ydGVuQ3JlZGliaWxpdHkoY2FyZC50YWdnZWRDcmVkaWJpbGl0eSlcbiAgICAgICAgOiAnVGFnIFRpZXJcdTIwMjYnLFxuICAgICAgY2FyZC50YWdnZWRDcmVkaWJpbGl0eSAhPT0gbnVsbCxcbiAgICAgIGNhcmQuY3JlZGliaWxpdHlDb3JyZWN0XG4gICAgKTtcblxuICAgIC8vIFJpZ2h0LWVkZ2UgdGFjdGlsZSBMaW5rIFBpbiBQb3J0XG4gICAgY29uc3QgcGluUiA9IGNhcmQuaCA8IDEwMiA/IDEwIDogMTEuNTtcbiAgICBjb25zdCBwaW5YID0gaHcgLSAyO1xuICAgIGNvbnN0IHBpblkgPSAwO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocGluWCwgcGluWSwgcGluUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc0xpbmtTb3VyY2VcbiAgICAgID8gJyMyNTYzZWInXG4gICAgICA6IGlzTGlua1RhcmdldFxuICAgICAgPyAnIzFiN2Y2NydcbiAgICAgIDogJyNmN2YxZTMnO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0xpbmtTb3VyY2VcbiAgICAgID8gJyMxZDRlZDgnXG4gICAgICA6IGlzTGlua1RhcmdldFxuICAgICAgPyAnIzE0NjI0ZidcbiAgICAgIDogJyM4YTczNTYnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBpbiBpY29uIChzdWJ0bGUgbGluayBkb3QgLyBwbHVzKVxuICAgIGN0eC5maWxsU3R5bGUgPSBpc0xpbmtTb3VyY2UgfHwgaXNMaW5rVGFyZ2V0ID8gJyNmZmZmZmYnIDogJyM2YzU3M2YnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCcrJywgcGluWCwgcGluWSArIDAuNSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGFnUGlsbChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBoYXNUYWc6IGJvb2xlYW4sXG4gICAgaXNDb3JyZWN0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKCFoYXNUYWcpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMzAsIDExNCwgOTIsIDAuMDgpJztcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgeCwgeSwgdywgaCwgNSk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAxMTQsIDkyLCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgMi41XSk7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzdjNmE1NCc7XG4gICAgfSBlbHNlIGlmIChpc0NvcnJlY3QpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U0ZjRlZic7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMWI3ZjY3JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4LCB5LCB3LCBoLCA1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzE0NWM0Yic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZjFkZCc7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzg3ZDFhJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4LCB5LCB3LCBoLCA1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhmNTIwYSc7XG4gICAgfVxuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDkuNXB4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGhpcy5maXRUZXh0KGN0eCwgbGFiZWwsIHcgLSA4KSwgeCArIHcgLyAyLCB5ICsgaCAvIDIgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHBhcnRpY2xlczogUGFydGljbGVbXSk6IHZvaWQge1xuICAgIGlmIChwYXJ0aWNsZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgcGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplICogKDAuNSArIDAuNSAqIGFscGhhKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUJlemllckNvbnRyb2woXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlclxuICApOiB7IGN4OiBudW1iZXI7IGN5OiBudW1iZXI7IG1pZFg6IG51bWJlcjsgbWlkWTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgIGNvbnN0IGJlbmQgPSBNYXRoLm1pbig0NiwgZGlzdCAqIDAuMTYpO1xuICAgIGNvbnN0IG54ID0gLWR5IC8gZGlzdDtcbiAgICBjb25zdCBueSA9IGR4IC8gZGlzdDtcbiAgICBjb25zdCBjeCA9ICh4MSArIHgyKSAvIDIgKyBueCAqIGJlbmQ7XG4gICAgY29uc3QgY3kgPSAoeTEgKyB5MikgLyAyICsgbnkgKiBiZW5kO1xuICAgIC8vIFF1YWRyYXRpYyBtaWRwb2ludCBhdCB0ID0gMC41XG4gICAgY29uc3QgbWlkWCA9IDAuMjUgKiB4MSArIDAuNSAqIGN4ICsgMC4yNSAqIHgyO1xuICAgIGNvbnN0IG1pZFkgPSAwLjI1ICogeTEgKyAwLjUgKiBjeSArIDAuMjUgKiB5MjtcbiAgICByZXR1cm4geyBjeCwgY3ksIG1pZFgsIG1pZFkgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvcnRlbk1ldGhvZG9sb2d5KG06IHN0cmluZyk6IHN0cmluZyB7XG4gICAgc3dpdGNoIChtKSB7XG4gICAgICBjYXNlICdMb25naXR1ZGluYWwgQ29ob3J0JzpcbiAgICAgICAgcmV0dXJuICdMb25naXR1ZGluYWwnO1xuICAgICAgY2FzZSAnUmFuZG9taXplZCBDb250cm9sbGVkIFRyaWFsJzpcbiAgICAgICAgcmV0dXJuICdSQ1QnO1xuICAgICAgY2FzZSAnUXVhbGl0YXRpdmUgRXRobm9ncmFwaHknOlxuICAgICAgICByZXR1cm4gJ0V0aG5vZ3JhcGh5JztcbiAgICAgIGNhc2UgJ0Nyb3NzLVNlY3Rpb25hbCBTdXJ2ZXknOlxuICAgICAgICByZXR1cm4gJ1N1cnZleSc7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4gbTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3J0ZW5DcmVkaWJpbGl0eShjOiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIGlmIChjLnN0YXJ0c1dpdGgoJ0hpZ2gnKSkgcmV0dXJuICdIaWdoIFRpZXInO1xuICAgIGlmIChjLnN0YXJ0c1dpdGgoJ01vZGVyYXRlJykpIHJldHVybiAnTW9kZXJhdGUnO1xuICAgIHJldHVybiAnUHJlbGltaW5hcnknO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXRUZXh0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBtYXhXOiBudW1iZXJcbiAgKTogc3RyaW5nIHtcbiAgICBpZiAoY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoIDw9IG1heFcpIHJldHVybiB0ZXh0O1xuICAgIGxldCB0ID0gdGV4dDtcbiAgICB3aGlsZSAodC5sZW5ndGggPiAzICYmIGN0eC5tZWFzdXJlVGV4dChgJHt0fVx1MjAyNmApLndpZHRoID4gbWF4Vykge1xuICAgICAgdCA9IHQuc2xpY2UoMCwgLTEpO1xuICAgIH1cbiAgICByZXR1cm4gYCR7dH1cdTIwMjZgO1xuICB9XG5cbiAgcHJpdmF0ZSB3cmFwVGV4dChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgbWF4VzogbnVtYmVyLFxuICAgIG1heExpbmVzOiBudW1iZXJcbiAgKTogc3RyaW5nW10ge1xuICAgIGNvbnN0IHdvcmRzID0gdGV4dC5zcGxpdCgnICcpO1xuICAgIGNvbnN0IGxpbmVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGxldCBjdXJyZW50ID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHdvcmQgb2Ygd29yZHMpIHtcbiAgICAgIGNvbnN0IGNhbmRpZGF0ZSA9IGN1cnJlbnQgPyBgJHtjdXJyZW50fSAke3dvcmR9YCA6IHdvcmQ7XG4gICAgICBpZiAoY3R4Lm1lYXN1cmVUZXh0KGNhbmRpZGF0ZSkud2lkdGggPD0gbWF4Vykge1xuICAgICAgICBjdXJyZW50ID0gY2FuZGlkYXRlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKGN1cnJlbnQpIGxpbmVzLnB1c2goY3VycmVudCk7XG4gICAgICAgIGN1cnJlbnQgPSB3b3JkO1xuICAgICAgICBpZiAobGluZXMubGVuZ3RoID09PSBtYXhMaW5lcyAtIDEpIHtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY3VycmVudCAmJiBsaW5lcy5sZW5ndGggPCBtYXhMaW5lcykge1xuICAgICAgbGluZXMucHVzaCh0aGlzLmZpdFRleHQoY3R4LCBjdXJyZW50LCBtYXhXKSk7XG4gICAgfVxuICAgIHJldHVybiBsaW5lcztcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4ociwgdyAvIDIsIGggLyAyKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgcmFkaXVzLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcmFkaXVzKTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgcmFkaXVzKTtcbiAgICBjdHguYXJjVG8oeCwgeSArIGgsIHgsIHksIHJhZGl1cyk7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByYWRpdXMpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERlc2tBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGNyZWF0ZUluaXRpYWxQaWxsYXJzLFxuICBldmFsdWF0ZVJlbGF0aW9uc2hpcCxcbiAgSU5JVElBTF9DQVJEX1BPU0lUSU9OUyxcbiAgUkVMQVRJT05fTUVUQSxcbiAgU09VUkNFUyxcbn0gZnJvbSAnLi4vZGF0YS9zb3VyY2VzJztcbmltcG9ydCB7IERlc2tSZW5kZXJlciB9IGZyb20gJy4uL2Rlc2svRGVza1JlbmRlcmVyJztcbmltcG9ydCB7XG4gIEFyZ3VtZW50UGlsbGFyLFxuICBDYXJkU3RhdGUsXG4gIENyZWRpYmlsaXR5VGllcixcbiAgRXZpZGVuY2VDbHVzdGVyLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTWV0aG9kb2xvZ3ksXG4gIFBhcnRpY2xlLFxuICBSZWxhdGlvblR5cGUsXG4gIFNvdXJjZURhdGEsXG4gIFRocmVhZExpbmssXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBQZW5kaW5nTGlua1JlcXVlc3Qge1xuICBmcm9tSWQ6IHN0cmluZztcbiAgdG9JZDogc3RyaW5nO1xuICBleGlzdGluZ1RocmVhZElkPzogc3RyaW5nO1xuICBzY3JlZW5YOiBudW1iZXI7XG4gIHNjcmVlblk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lVUlDYWxsYmFja3Mge1xuICBvblN0YXRlQ2hhbmdlOiAoKSA9PiB2b2lkO1xuICBvblRvYXN0OiAobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnZ29vZCcgfCAnaGludCcgfCAnY2VsZWJyYXRlJykgPT4gdm9pZDtcbiAgb25QZW5kaW5nTGluazogKHJlcTogUGVuZGluZ0xpbmtSZXF1ZXN0IHwgbnVsbCkgPT4gdm9pZDtcbiAgb25QaWxsYXJVbmxvY2tlZDogKHBpbGxhcjogQXJndW1lbnRQaWxsYXIpID0+IHZvaWQ7XG4gIG9uQWxsQ29tcGxldGU6ICgpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFNPVVJDRV9NQVAgPSBuZXcgTWFwPHN0cmluZywgU291cmNlRGF0YT4oU09VUkNFUy5tYXAoKHMpID0+IFtzLmlkLCBzXSkpO1xuXG5leHBvcnQgY2xhc3MgU3ludGhlc2lzR2FtZSB7XG4gIHB1YmxpYyByZW5kZXJlcjogRGVza1JlbmRlcmVyO1xuICBwdWJsaWMgYXVkaW86IERlc2tBdWRpbztcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEdhbWVVSUNhbGxiYWNrcztcblxuICBwdWJsaWMgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHB1YmxpYyBjYXJkczogQ2FyZFN0YXRlW10gPSBbXTtcbiAgcHVibGljIHRocmVhZHM6IFRocmVhZExpbmtbXSA9IFtdO1xuICBwdWJsaWMgY2x1c3RlcnM6IEV2aWRlbmNlQ2x1c3RlcltdID0gW107XG4gIHB1YmxpYyBwaWxsYXJzOiBBcmd1bWVudFBpbGxhcltdID0gY3JlYXRlSW5pdGlhbFBpbGxhcnMoKTtcbiAgcHVibGljIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuXG4gIHB1YmxpYyBzZWxlY3RlZENhcmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBob3ZlcmVkQ2FyZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGRyYWdnaW5nQ2FyZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGxpbmtNb2RlID0gZmFsc2U7XG4gIHB1YmxpYyBsaW5rU291cmNlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgbGlua0RyYWdQb2ludGVyOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICBwdWJsaWMgaW5zcGVjdG9yT3BlbiA9IHRydWU7XG4gIHB1YmxpYyBpbnNwZWN0b3JXaWR0aCA9IDM0MDtcbiAgcHVibGljIHRvcEh1ZEhlaWdodCA9IDU2O1xuXG4gIHByaXZhdGUgZHJhZ09mZnNldFggPSAwO1xuICBwcml2YXRlIGRyYWdPZmZzZXRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkaWREcmFnTW92ZSA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJEb3duTW9kZTogJ25vbmUnIHwgJ2NhcmQnIHwgJ3BpbicgPSAnbm9uZSc7XG5cbiAgcHVibGljIHRpbWUgPSAwO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBjb21wbGV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21wbGV0ZWROb3RpZmllZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgYXVkaW86IERlc2tBdWRpbyxcbiAgICBjYWxsYmFja3M6IEdhbWVVSUNhbGxiYWNrc1xuICApIHtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IERlc2tSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmluaXRDYXJkcygpO1xuICAgIHRoaXMuYmluZFBvaW50ZXJFdmVudHMoY2FudmFzKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdENhcmRzKCk6IHZvaWQge1xuICAgIHRoaXMuY2FyZHMgPSBTT1VSQ0VTLm1hcCgoc3JjKSA9PiB7XG4gICAgICBjb25zdCBwb3MgPSBJTklUSUFMX0NBUkRfUE9TSVRJT05TW3NyYy5pZF0gPz8geyBueDogMC41LCBueTogMC41IH07XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZDogc3JjLmlkLFxuICAgICAgICBueDogcG9zLm54LFxuICAgICAgICBueTogcG9zLm55LFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICB3OiAyMDAsXG4gICAgICAgIGg6IDExOCxcbiAgICAgICAgbGlmdDogMCxcbiAgICAgICAgdGFyZ2V0Tng6IG51bGwsXG4gICAgICAgIHRhcmdldE55OiBudWxsLFxuICAgICAgICB0YWdnZWRNZXRob2RvbG9neTogbnVsbCxcbiAgICAgICAgdGFnZ2VkQ3JlZGliaWxpdHk6IG51bGwsXG4gICAgICAgIG1ldGhvZG9sb2d5Q29ycmVjdDogZmFsc2UsXG4gICAgICAgIGNyZWRpYmlsaXR5Q29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrVGV4dDogJ1JlYWQgdGhlIGFic3RyYWN0IGFuZCBsaW1pdGF0aW9ucywgdGhlbiB0YWcgaXRzIG1ldGhvZG9sb2d5IGFuZCBjcmVkaWJpbGl0eSB0aWVyLicsXG4gICAgICAgIGZlZWRiYWNrVG9uZTogJ25ldXRyYWwnLFxuICAgICAgICBjbHVzdGVySWQ6IG51bGwsXG4gICAgICB9O1xuICAgIH0pO1xuICAgIHRoaXMudGhyZWFkcyA9IFtdO1xuICAgIHRoaXMuY2x1c3RlcnMgPSBbXTtcbiAgICB0aGlzLnBpbGxhcnMgPSBjcmVhdGVJbml0aWFsUGlsbGFycygpO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5saW5rTW9kZSA9IGZhbHNlO1xuICAgIHRoaXMubGlua1NvdXJjZUlkID0gbnVsbDtcbiAgICB0aGlzLmxpbmtEcmFnUG9pbnRlciA9IG51bGw7XG4gICAgdGhpcy5jb21wbGV0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvbXBsZXRlZE5vdGlmaWVkID0gZmFsc2U7XG4gICAgdGhpcy5sYXlvdXRDYXJkcygpO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RhZycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgLy8gUHJlLXNlbGVjdCBTMSBvbiBkZXNrdG9wIHNvIGluc3BlY3RvciBpcyBpbW1lZGlhdGVseSBpbmZvcm1hdGl2ZTsga2VlcCBjb2xsYXBzZWQgb24gbmFycm93IG1vYmlsZVxuICAgIGNvbnN0IHsgd2lkdGggfSA9IHRoaXMucmVuZGVyZXIuZ2V0Vmlld3BvcnRTaXplKCk7XG4gICAgaWYgKHdpZHRoID49IDk2MCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9ICdzMSc7XG4gICAgICB0aGlzLmluc3BlY3Rvck9wZW4gPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICAgIHRoaXMuaW5zcGVjdG9yT3BlbiA9IGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmxheW91dENhcmRzKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgcmVzZXREZXNrKCk6IHZvaWQge1xuICAgIHRoaXMuaW5pdENhcmRzKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHsgd2lkdGggfSA9IHRoaXMucmVuZGVyZXIuZ2V0Vmlld3BvcnRTaXplKCk7XG4gICAgICBpZiAod2lkdGggPj0gOTYwKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSAnczEnO1xuICAgICAgICB0aGlzLmluc3BlY3Rvck9wZW4gPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNhbGxiYWNrcy5vblBlbmRpbmdMaW5rKG51bGwpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoJ1NlbWluYXIgZGVzayByZXNldC4gQWxsIDYgc291cmNlcyBhcmUgcmVhZHkgdG8gZXZhbHVhdGUuJywgJ25ldXRyYWwnKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlKCk7XG4gIH1cblxuICByZXNpemUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIsIGluc3BlY3RvcldpZHRoOiBudW1iZXIsIHRvcEh1ZEhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pbnNwZWN0b3JXaWR0aCA9IGluc3BlY3RvcldpZHRoO1xuICAgIHRoaXMudG9wSHVkSGVpZ2h0ID0gdG9wSHVkSGVpZ2h0O1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMubGF5b3V0Q2FyZHMoKTtcbiAgfVxuXG4gIHNldEluc3BlY3Rvck9wZW4ob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaW5zcGVjdG9yT3BlbiA9IG9wZW47XG4gICAgdGhpcy5sYXlvdXRDYXJkcygpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHRvZ2dsZUxpbmtNb2RlKGZvcmNlPzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGlua01vZGUgPSBmb3JjZSAhPT0gdW5kZWZpbmVkID8gZm9yY2UgOiAhdGhpcy5saW5rTW9kZTtcbiAgICB0aGlzLmxpbmtTb3VyY2VJZCA9IG51bGw7XG4gICAgdGhpcy5saW5rRHJhZ1BvaW50ZXIgPSBudWxsO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGVuZGluZ0xpbmsobnVsbCk7XG4gICAgaWYgKHRoaXMubGlua01vZGUpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoXG4gICAgICAgICdMaW5rIE1vZGUgYWN0aXZlOiB0YXAgYSBzb3VyY2UgY2FyZCwgdGhlbiB0YXAgYSBzZWNvbmQgY2FyZCB0byB3ZWF2ZSBhIHRocmVhZC4nLFxuICAgICAgICAnbmV1dHJhbCdcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHN0YXJ0TGlua0Zyb21DYXJkKGNhcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5saW5rTW9kZSA9IHRydWU7XG4gICAgdGhpcy5saW5rU291cmNlSWQgPSBjYXJkSWQ7XG4gICAgdGhpcy5saW5rRHJhZ1BvaW50ZXIgPSBudWxsO1xuICAgIGNvbnN0IHNyYyA9IFNPVVJDRV9NQVAuZ2V0KGNhcmRJZCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChcbiAgICAgIGBOb3cgdGFwIGFueSBvdGhlciBzb3VyY2UgY2FyZCB0byBsaW5rIHdpdGggJHtzcmM/LmNvZGUgPz8gJ3RoaXMgc291cmNlJ30uYCxcbiAgICAgICduZXV0cmFsJ1xuICAgICk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgc2VsZWN0Q2FyZChpZDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBpZDtcbiAgICBpZiAoaWQgIT09IG51bGwpIHtcbiAgICAgIHRoaXMuaW5zcGVjdG9yT3BlbiA9IHRydWU7XG4gICAgICB0aGlzLmxheW91dENhcmRzKCk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIGxheW91dENhcmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kcyA9IHRoaXMucmVuZGVyZXIuZ2V0V29ya3NwYWNlQm91bmRzKFxuICAgICAgdGhpcy5pbnNwZWN0b3JPcGVuLFxuICAgICAgdGhpcy5pbnNwZWN0b3JXaWR0aCxcbiAgICAgIHRoaXMudG9wSHVkSGVpZ2h0XG4gICAgKTtcbiAgICBjb25zdCBkaW1zID0gdGhpcy5yZW5kZXJlci5jb21wdXRlQ2FyZERpbWVuc2lvbnMoYm91bmRzKTtcbiAgICBjb25zdCBpc1Nob3J0ID0gYm91bmRzLmggPCAzNTA7XG4gICAgY29uc3QgcGFkWCA9IGRpbXMudyAvIDIgKyAxMjtcbiAgICBjb25zdCBwYWRZID0gZGltcy5oIC8gMiArIChpc1Nob3J0ID8gOCA6IDE4KTtcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoMTAsIGJvdW5kcy53IC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxMCwgYm91bmRzLmggLSBwYWRZICogMik7XG5cbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5jYXJkcykge1xuICAgICAgY2FyZC53ID0gZGltcy53O1xuICAgICAgY2FyZC5oID0gZGltcy5oO1xuICAgICAgY2FyZC5ueCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGNhcmQubngpKTtcbiAgICAgIGNhcmQubnkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBjYXJkLm55KSk7XG4gICAgICBjb25zdCBtYXBwZWROeSA9IGlzU2hvcnRcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoY2FyZC5ueSAtIDAuMTYpIC8gMC42NCkpXG4gICAgICAgIDogY2FyZC5ueTtcbiAgICAgIGNhcmQueCA9IGJvdW5kcy54ICsgcGFkWCArIGNhcmQubnggKiB1c2FibGVXO1xuICAgICAgY2FyZC55ID0gYm91bmRzLnkgKyBwYWRZICsgbWFwcGVkTnkgKiB1c2FibGVIO1xuICAgIH1cbiAgfVxuXG4gIHRhZ0NhcmQoXG4gICAgaWQ6IHN0cmluZyxcbiAgICBtZXRob2RvbG9neT86IE1ldGhvZG9sb2d5LFxuICAgIGNyZWRpYmlsaXR5PzogQ3JlZGliaWxpdHlUaWVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKTtcbiAgICBjb25zdCBzcmMgPSBTT1VSQ0VfTUFQLmdldChpZCk7XG4gICAgaWYgKCFjYXJkIHx8ICFzcmMpIHJldHVybjtcblxuICAgIGlmIChtZXRob2RvbG9neSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjYXJkLnRhZ2dlZE1ldGhvZG9sb2d5ID0gbWV0aG9kb2xvZ3k7XG4gICAgICBjYXJkLm1ldGhvZG9sb2d5Q29ycmVjdCA9IG1ldGhvZG9sb2d5ID09PSBzcmMuZXhwZWN0ZWRNZXRob2RvbG9neTtcbiAgICB9XG4gICAgaWYgKGNyZWRpYmlsaXR5ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGNhcmQudGFnZ2VkQ3JlZGliaWxpdHkgPSBjcmVkaWJpbGl0eTtcbiAgICAgIGNhcmQuY3JlZGliaWxpdHlDb3JyZWN0ID0gY3JlZGliaWxpdHkgPT09IHNyYy5leHBlY3RlZENyZWRpYmlsaXR5O1xuICAgIH1cblxuICAgIC8vIENvbnN0cnVjdGl2ZSwgbm9uLXB1bml0aXZlIGZlZWRiYWNrXG4gICAgaWYgKGNhcmQubWV0aG9kb2xvZ3lDb3JyZWN0ICYmIGNhcmQuY3JlZGliaWxpdHlDb3JyZWN0KSB7XG4gICAgICBjYXJkLmZlZWRiYWNrVGV4dCA9IGBWZXJpZmllZCEgJHtzcmMuY29kZX0gaXMgYWNjdXJhdGVseSB0YWdnZWQgYXMgYSAke3NyYy5leHBlY3RlZE1ldGhvZG9sb2d5fSAoJHtzcmMuZXhwZWN0ZWRDcmVkaWJpbGl0eX0pLmA7XG4gICAgICBjYXJkLmZlZWRiYWNrVG9uZSA9ICdnb29kJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY29ubmVjdCcsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGNhcmQueCwgY2FyZC55LCAnIzFiN2Y2NycsIDEwKTtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgY2FyZC50YWdnZWRNZXRob2RvbG9neSAhPT0gbnVsbCAmJlxuICAgICAgIWNhcmQubWV0aG9kb2xvZ3lDb3JyZWN0ICYmXG4gICAgICBtZXRob2RvbG9neSAhPT0gdW5kZWZpbmVkXG4gICAgKSB7XG4gICAgICBjYXJkLmZlZWRiYWNrVGV4dCA9IGBSZS1jaGVjayBtZXRob2RvbG9neTogJHtzcmMubWV0aG9kb2xvZ3lIaW50fWA7XG4gICAgICBjYXJkLmZlZWRiYWNrVG9uZSA9ICdoaW50JztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbnVkZ2UnLCB7IHZvbHVtZTogMC41IH0pO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICBjYXJkLnRhZ2dlZENyZWRpYmlsaXR5ICE9PSBudWxsICYmXG4gICAgICAhY2FyZC5jcmVkaWJpbGl0eUNvcnJlY3QgJiZcbiAgICAgIGNyZWRpYmlsaXR5ICE9PSB1bmRlZmluZWRcbiAgICApIHtcbiAgICAgIGNhcmQuZmVlZGJhY2tUZXh0ID0gYFJlLWNoZWNrIGNyZWRpYmlsaXR5IHRpZXI6ICR7c3JjLmNyZWRpYmlsaXR5SGludH1gO1xuICAgICAgY2FyZC5mZWVkYmFja1RvbmUgPSAnaGludCc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ251ZGdlJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2FyZC5mZWVkYmFja1RleHQgPSBjYXJkLm1ldGhvZG9sb2d5Q29ycmVjdFxuICAgICAgICA/ICdNZXRob2RvbG9neSBsb29rcyBzcG90LW9uISBOb3cgZXZhbHVhdGUgaXRzIENyZWRpYmlsaXR5IFRpZXIuJ1xuICAgICAgICA6ICdDcmVkaWJpbGl0eSB0aWVyIGxvb2tzIHNwb3Qtb24hIE5vdyB0YWcgaXRzIE1ldGhvZG9sb2d5Lic7XG4gICAgICBjYXJkLmZlZWRiYWNrVG9uZSA9ICdnb29kJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndGFnJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmFsdWF0ZVN5bnRoZXNpc1Byb2dyZXNzKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgY29ubmVjdENhcmRzKGZyb21JZDogc3RyaW5nLCB0b0lkOiBzdHJpbmcsIHR5cGU6IFJlbGF0aW9uVHlwZSk6IHZvaWQge1xuICAgIGlmIChmcm9tSWQgPT09IHRvSWQpIHJldHVybjtcbiAgICBjb25zdCBwYWlyS2V5ID0gW2Zyb21JZCwgdG9JZF0uc29ydCgpLmpvaW4oJy0nKTtcbiAgICBjb25zdCBldmFsdWF0aW9uID0gZXZhbHVhdGVSZWxhdGlvbnNoaXAoZnJvbUlkLCB0b0lkLCB0eXBlKTtcblxuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy50aHJlYWRzLmZpbmQoXG4gICAgICAodCkgPT4gW3QuZnJvbUlkLCB0LnRvSWRdLnNvcnQoKS5qb2luKCctJykgPT09IHBhaXJLZXlcbiAgICApO1xuICAgIGlmIChleGlzdGluZykge1xuICAgICAgZXhpc3RpbmcudHlwZSA9IHR5cGU7XG4gICAgICBleGlzdGluZy52YWxpZCA9IGV2YWx1YXRpb24udmFsaWQ7XG4gICAgICBleGlzdGluZy5mZWVkYmFjayA9IGV2YWx1YXRpb24uZmVlZGJhY2s7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGhyZWFkcy5wdXNoKHtcbiAgICAgICAgaWQ6IGB0aC0ke3BhaXJLZXl9YCxcbiAgICAgICAgZnJvbUlkLFxuICAgICAgICB0b0lkLFxuICAgICAgICB0eXBlLFxuICAgICAgICB2YWxpZDogZXZhbHVhdGlvbi52YWxpZCxcbiAgICAgICAgZmVlZGJhY2s6IGV2YWx1YXRpb24uZmVlZGJhY2ssXG4gICAgICAgIGNyZWF0ZWRBdDogdGhpcy50aW1lLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgY2FyZEEgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IGZyb21JZCk7XG4gICAgY29uc3QgY2FyZEIgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IHRvSWQpO1xuICAgIGlmIChldmFsdWF0aW9uLnZhbGlkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Nvbm5lY3QnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIGlmIChjYXJkQSAmJiBjYXJkQikge1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QoXG4gICAgICAgICAgKGNhcmRBLnggKyBjYXJkQi54KSAvIDIsXG4gICAgICAgICAgKGNhcmRBLnkgKyBjYXJkQi55KSAvIDIsXG4gICAgICAgICAgUkVMQVRJT05fTUVUQVt0eXBlXS5jb2xvcixcbiAgICAgICAgICAxMlxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChldmFsdWF0aW9uLmZlZWRiYWNrLCAnZ29vZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ251ZGdlJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0KGV2YWx1YXRpb24uZmVlZGJhY2ssICdoaW50Jyk7XG4gICAgfVxuXG4gICAgdGhpcy5saW5rU291cmNlSWQgPSBudWxsO1xuICAgIHRoaXMubGlua0RyYWdQb2ludGVyID0gbnVsbDtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBlbmRpbmdMaW5rKG51bGwpO1xuICAgIHRoaXMuZXZhbHVhdGVTeW50aGVzaXNQcm9ncmVzcygpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHJlbW92ZVRocmVhZCh0aHJlYWRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50aHJlYWRzID0gdGhpcy50aHJlYWRzLmZpbHRlcigodCkgPT4gdC5pZCAhPT0gdGhyZWFkSWQpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnZHJvcCcsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGVuZGluZ0xpbmsobnVsbCk7XG4gICAgdGhpcy5ldmFsdWF0ZVN5bnRoZXNpc1Byb2dyZXNzKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgY2hlY2tTeW50aGVzaXNGZWVkYmFjaygpOiB2b2lkIHtcbiAgICBjb25zdCB1bnRhZ2dlZCA9IHRoaXMuY2FyZHMuZmlsdGVyKFxuICAgICAgKGMpID0+ICFjLm1ldGhvZG9sb2d5Q29ycmVjdCB8fCAhYy5jcmVkaWJpbGl0eUNvcnJlY3RcbiAgICApO1xuICAgIGNvbnN0IGludmFsaWRUaHJlYWRzID0gdGhpcy50aHJlYWRzLmZpbHRlcigodCkgPT4gIXQudmFsaWQpO1xuXG4gICAgaWYgKHRoaXMuY29tcGxldGVkKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0KFxuICAgICAgICAnWW91ciBsaXRlcmF0dXJlLXJldmlldyBtYXRyaXggaXMgY29tcGxldGUhIE9wZW4gRXNzYXkgUGlsbGFycyB0byB2aWV3IHlvdXIgZnVsbCBudWFuY2VkIHRoZXNpcy4nLFxuICAgICAgICAnY2VsZWJyYXRlJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoaW52YWxpZFRocmVhZHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgdCA9IGludmFsaWRUaHJlYWRzWzBdO1xuICAgICAgY29uc3Qgc0EgPSBTT1VSQ0VfTUFQLmdldCh0LmZyb21JZCk/LmNvZGUgPz8gdC5mcm9tSWQ7XG4gICAgICBjb25zdCBzQiA9IFNPVVJDRV9NQVAuZ2V0KHQudG9JZCk/LmNvZGUgPz8gdC50b0lkO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChcbiAgICAgICAgYENoZWNrIHRocmVhZCAke3NBfSBcdTIxOTQgJHtzQn06ICR7dC5mZWVkYmFja31gLFxuICAgICAgICAnaGludCdcbiAgICAgICk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ251ZGdlJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodW50YWdnZWQubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbmV4dCA9IHVudGFnZ2VkWzBdO1xuICAgICAgY29uc3Qgc3JjID0gU09VUkNFX01BUC5nZXQobmV4dC5pZCkhO1xuICAgICAgdGhpcy5zZWxlY3RDYXJkKG5leHQuaWQpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChcbiAgICAgICAgYCR7dW50YWdnZWQubGVuZ3RofSBzb3VyY2Uke3VudGFnZ2VkLmxlbmd0aCA+IDEgPyAncycgOiAnJ30gc3RpbGwgbmVlZCB0YWdnaW5nLiBJbnNwZWN0ICR7c3JjLmNvZGV9ICgke3NyYy5zaG9ydEF1dGhvcn0pIGluIHRoZSBwYW5lbC5gLFxuICAgICAgICAnbmV1dHJhbCdcbiAgICAgICk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RhZycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWxsIDYgdGFnZ2VkIFx1MjAxNCBndWlkZSB0b3dhcmQgcmVtYWluaW5nIHBpbGxhclxuICAgIGNvbnN0IG5leHRMb2NrZWQgPSB0aGlzLnBpbGxhcnMuZmluZCgocCkgPT4gIXAudW5sb2NrZWQpO1xuICAgIGlmIChuZXh0TG9ja2VkKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0KFxuICAgICAgICBgTmV4dCBzdGVwIGZvciBQaWxsYXIgJHtuZXh0TG9ja2VkLm51bWJlcn06ICR7bmV4dExvY2tlZC5yZXF1aXJlbWVudFRleHR9YCxcbiAgICAgICAgJ25ldXRyYWwnXG4gICAgICApO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0YWcnLCB7IHZvbHVtZTogMC41IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVTeW50aGVzaXNQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RhZ2dlZCA9IChpZDogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYXJkcy5maW5kKChjYXJkKSA9PiBjYXJkLmlkID09PSBpZCk7XG4gICAgICByZXR1cm4gQm9vbGVhbihjICYmIGMubWV0aG9kb2xvZ3lDb3JyZWN0ICYmIGMuY3JlZGliaWxpdHlDb3JyZWN0KTtcbiAgICB9O1xuXG4gICAgY29uc3QgaGFzVmFsaWRMaW5rID0gKGE6IHN0cmluZywgYjogc3RyaW5nLCB0eXBlOiBSZWxhdGlvblR5cGUpID0+XG4gICAgICB0aGlzLnRocmVhZHMuc29tZShcbiAgICAgICAgKHQpID0+XG4gICAgICAgICAgdC52YWxpZCAmJlxuICAgICAgICAgIHQudHlwZSA9PT0gdHlwZSAmJlxuICAgICAgICAgICgodC5mcm9tSWQgPT09IGEgJiYgdC50b0lkID09PSBiKSB8fCAodC5mcm9tSWQgPT09IGIgJiYgdC50b0lkID09PSBhKSlcbiAgICAgICk7XG5cbiAgICAvLyBDaGVjayBDbHVzdGVyIDE6IFMxLCBTMiwgUzMgYWxsIHRhZ2dlZCArIGNvbm5lY3RlZCBieSB2YWxpZCBjb3Jyb2JvcmF0ZXMgdGhyZWFkc1xuICAgIGNvbnN0IHMxMiA9IGhhc1ZhbGlkTGluaygnczEnLCAnczInLCAnY29ycm9ib3JhdGVzJyk7XG4gICAgY29uc3QgczIzID0gaGFzVmFsaWRMaW5rKCdzMicsICdzMycsICdjb3Jyb2JvcmF0ZXMnKTtcbiAgICBjb25zdCBzMTMgPSBoYXNWYWxpZExpbmsoJ3MxJywgJ3MzJywgJ2NvcnJvYm9yYXRlcycpO1xuICAgIGNvbnN0IGNvb2xpbmdDb25uZWN0ZWRDb3VudCA9IFtzMTIsIHMyMywgczEzXS5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIGNvbnN0IGNvb2xpbmdDbHVzdGVyUmVhZHkgPVxuICAgICAgaXNUYWdnZWQoJ3MxJykgJiYgaXNUYWdnZWQoJ3MyJykgJiYgaXNUYWdnZWQoJ3MzJykgJiYgY29vbGluZ0Nvbm5lY3RlZENvdW50ID49IDI7XG5cbiAgICAvLyBPcHRpb25hbCBDbHVzdGVyIDI6IFM0ICYgUzYgdGFnZ2VkICsgY29ycm9ib3JhdGVkXG4gICAgY29uc3QgZXF1aXR5Q2x1c3RlclJlYWR5ID1cbiAgICAgIGlzVGFnZ2VkKCdzNCcpICYmIGlzVGFnZ2VkKCdzNicpICYmIGhhc1ZhbGlkTGluaygnczQnLCAnczYnLCAnY29ycm9ib3JhdGVzJyk7XG5cbiAgICBjb25zdCBwcmV2Q2x1c3RlcklkcyA9IG5ldyBTZXQodGhpcy5jbHVzdGVycy5tYXAoKGMpID0+IGMuaWQpKTtcbiAgICBjb25zdCBuZXh0Q2x1c3RlcnM6IEV2aWRlbmNlQ2x1c3RlcltdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5jYXJkcykge1xuICAgICAgY2FyZC5jbHVzdGVySWQgPSBudWxsO1xuICAgIH1cblxuICAgIGlmIChjb29saW5nQ2x1c3RlclJlYWR5KSB7XG4gICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuY2x1c3RlcnMuZmluZCgoYykgPT4gYy5pZCA9PT0gJ2NsdXN0ZXItY29vbGluZycpO1xuICAgICAgbmV4dENsdXN0ZXJzLnB1c2goe1xuICAgICAgICBpZDogJ2NsdXN0ZXItY29vbGluZycsXG4gICAgICAgIGxhYmVsOiAnVGhlcm1hbCBDb29saW5nIENvbnNlbnN1cycsXG4gICAgICAgIHNvdXJjZUlkczogWydzMScsICdzMicsICdzMyddLFxuICAgICAgICBjb2xvcjogJyMxYjdmNjcnLFxuICAgICAgICBzb2xpZGlmaWVkQXQ6IGV4aXN0aW5nID8gZXhpc3Rpbmcuc29saWRpZmllZEF0IDogdGhpcy50aW1lLFxuICAgICAgfSk7XG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIFsnczEnLCAnczInLCAnczMnXSkge1xuICAgICAgICBjb25zdCBjID0gdGhpcy5jYXJkcy5maW5kKChjYXJkKSA9PiBjYXJkLmlkID09PSBpZCk7XG4gICAgICAgIGlmIChjKSBjLmNsdXN0ZXJJZCA9ICdjbHVzdGVyLWNvb2xpbmcnO1xuICAgICAgfVxuICAgICAgaWYgKCFwcmV2Q2x1c3Rlcklkcy5oYXMoJ2NsdXN0ZXItY29vbGluZycpKSB7XG4gICAgICAgIHRoaXMub25DbHVzdGVyU29saWRpZmllZCgnVGhlcm1hbCBDb29saW5nIENvbnNlbnN1cycsIFsnczEnLCAnczInLCAnczMnXSwgJyMxYjdmNjcnKTtcbiAgICAgICAgLy8gR2VudGx5IHRpZHkgUzEsIFMyLCBTMyBpbnRvIGEgY29oZXNpdmUgdG9wIGNsdXN0ZXIgaWYgc2NhdHRlcmVkXG4gICAgICAgIHRoaXMubnVkZ2VDbHVzdGVyRm9ybWF0aW9uKFtcbiAgICAgICAgICB7IGlkOiAnczEnLCBueDogMC4wNiwgbnk6IDAuMjIgfSxcbiAgICAgICAgICB7IGlkOiAnczInLCBueDogMC41MCwgbnk6IDAuMTggfSxcbiAgICAgICAgICB7IGlkOiAnczMnLCBueDogMC45NCwgbnk6IDAuMjIgfSxcbiAgICAgICAgXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGVxdWl0eUNsdXN0ZXJSZWFkeSkge1xuICAgICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmNsdXN0ZXJzLmZpbmQoKGMpID0+IGMuaWQgPT09ICdjbHVzdGVyLWVxdWl0eScpO1xuICAgICAgbmV4dENsdXN0ZXJzLnB1c2goe1xuICAgICAgICBpZDogJ2NsdXN0ZXItZXF1aXR5JyxcbiAgICAgICAgbGFiZWw6ICdFcXVpdHkgJiBDbGltYXRlIFRyYWRlLU9mZnMnLFxuICAgICAgICBzb3VyY2VJZHM6IFsnczQnLCAnczYnXSxcbiAgICAgICAgY29sb3I6ICcjYjg2ZjE0JyxcbiAgICAgICAgc29saWRpZmllZEF0OiBleGlzdGluZyA/IGV4aXN0aW5nLnNvbGlkaWZpZWRBdCA6IHRoaXMudGltZSxcbiAgICAgIH0pO1xuICAgICAgZm9yIChjb25zdCBpZCBvZiBbJ3M0JywgJ3M2J10pIHtcbiAgICAgICAgY29uc3QgYyA9IHRoaXMuY2FyZHMuZmluZCgoY2FyZCkgPT4gY2FyZC5pZCA9PT0gaWQpO1xuICAgICAgICBpZiAoYykgYy5jbHVzdGVySWQgPSAnY2x1c3Rlci1lcXVpdHknO1xuICAgICAgfVxuICAgICAgaWYgKCFwcmV2Q2x1c3Rlcklkcy5oYXMoJ2NsdXN0ZXItZXF1aXR5JykpIHtcbiAgICAgICAgdGhpcy5vbkNsdXN0ZXJTb2xpZGlmaWVkKCdFcXVpdHkgJiBDbGltYXRlIFRyYWRlLU9mZnMnLCBbJ3M0JywgJ3M2J10sICcjYjg2ZjE0Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jbHVzdGVycyA9IG5leHRDbHVzdGVycztcblxuICAgIC8vIENoZWNrIDMgQ29yZSBBcmd1bWVudCBQaWxsYXJzXG4gICAgY29uc3QgaGFzQ29tcGxpY2F0ZXNUb0Nvb2xpbmcgPSBbJ3M0JywgJ3M2J10uc29tZSgobnVhbmNlSWQpID0+XG4gICAgICBbJ3MxJywgJ3MyJywgJ3MzJ10uc29tZSgoY29vbElkKSA9PiBoYXNWYWxpZExpbmsobnVhbmNlSWQsIGNvb2xJZCwgJ2NvbXBsaWNhdGVzJykpXG4gICAgKTtcbiAgICBjb25zdCBoYXNDb250cmFkaWN0c1RvQ29vbGluZyA9IFsnczEnLCAnczInLCAnczMnXS5zb21lKChjb29sSWQpID0+XG4gICAgICBoYXNWYWxpZExpbmsoJ3M1JywgY29vbElkLCAnY29udHJhZGljdHMnKVxuICAgICk7XG5cbiAgICBjb25zdCB1bmxvY2tTdGF0ZXMgPSBbXG4gICAgICBjb29saW5nQ2x1c3RlclJlYWR5LFxuICAgICAgaXNUYWdnZWQoJ3M0JykgJiYgaXNUYWdnZWQoJ3M2JykgJiYgaGFzQ29tcGxpY2F0ZXNUb0Nvb2xpbmcsXG4gICAgICBpc1RhZ2dlZCgnczUnKSAmJiBoYXNDb250cmFkaWN0c1RvQ29vbGluZyxcbiAgICBdO1xuXG4gICAgdGhpcy5waWxsYXJzLmZvckVhY2goKHBpbGxhciwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB3YXNVbmxvY2tlZCA9IHBpbGxhci51bmxvY2tlZDtcbiAgICAgIHBpbGxhci51bmxvY2tlZCA9IHVubG9ja1N0YXRlc1tpZHhdO1xuICAgICAgaWYgKCF3YXNVbmxvY2tlZCAmJiBwaWxsYXIudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdwaWxsYXInLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25QaWxsYXJVbmxvY2tlZChwaWxsYXIpO1xuICAgICAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMucmVuZGVyZXIuZ2V0Vmlld3BvcnRTaXplKCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh3aWR0aCAqIDAuNCwgaGVpZ2h0ICogMC40NSwgJyNkNDk0MjQnLCAyMik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbXBsZXRlZCA9IHRoaXMucGlsbGFycy5ldmVyeSgocCkgPT4gcC51bmxvY2tlZCk7XG4gICAgaWYgKHRoaXMuY29tcGxldGVkICYmICF0aGlzLmNvbXBsZXRlZE5vdGlmaWVkKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZE5vdGlmaWVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQWxsQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uQ2x1c3RlclNvbGlkaWZpZWQobGFiZWw6IHN0cmluZywgaWRzOiBzdHJpbmdbXSwgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2x1c3RlcicsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgZm9yIChjb25zdCBpZCBvZiBpZHMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKTtcbiAgICAgIGlmIChjYXJkKSB7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChjYXJkLngsIGNhcmQueSwgY29sb3IsIDE0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChcbiAgICAgIGBFdmlkZW5jZSBDbHVzdGVyIHNvbGlkaWZpZWQ6IFwiJHtsYWJlbH1cIiEgQ29ycm9ib3JhdGluZyBzb3VyY2VzIG1lcmdlZC5gLFxuICAgICAgJ2NlbGVicmF0ZSdcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBudWRnZUNsdXN0ZXJGb3JtYXRpb24odGFyZ2V0czogQXJyYXk8eyBpZDogc3RyaW5nOyBueDogbnVtYmVyOyBueTogbnVtYmVyIH0+KTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0IG9mIHRhcmdldHMpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhcmRzLmZpbmQoKGNhcmQpID0+IGNhcmQuaWQgPT09IHQuaWQpO1xuICAgICAgaWYgKGMgJiYgYy5pZCAhPT0gdGhpcy5kcmFnZ2luZ0NhcmRJZCkge1xuICAgICAgICBjLnRhcmdldE54ID0gdC5ueDtcbiAgICAgICAgYy50YXJnZXROeSA9IHQubnk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA5NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDE1LFxuICAgICAgICBsaWZlOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIG1heExpZmU6IDEuMSxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUG9pbnRlckV2ZW50cyhjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KTogdm9pZCB7XG4gICAgY29uc3QgZ2V0UG9zID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHJldHVybiB7IHg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCwgeTogZS5jbGllbnRZIC0gcmVjdC50b3AgfTtcbiAgICB9O1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBwb3MgPSBnZXRQb3MoZSk7XG5cbiAgICAgIC8vIDEuIENoZWNrIHRocmVhZCBtaWRwb2ludCBwaWxsIGNsaWNrcyBmaXJzdFxuICAgICAgY29uc3QgaGl0VGhyZWFkID0gdGhpcy5oaXRUZXN0VGhyZWFkTWlkcG9pbnQocG9zLngsIHBvcy55KTtcbiAgICAgIGlmIChoaXRUaHJlYWQpIHtcbiAgICAgICAgY29uc3QgdGhyZWFkID0gdGhpcy50aHJlYWRzLmZpbmQoKHQpID0+IHQuaWQgPT09IGhpdFRocmVhZC50aHJlYWRJZCk7XG4gICAgICAgIGlmICh0aHJlYWQpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RhZycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25QZW5kaW5nTGluayh7XG4gICAgICAgICAgICBmcm9tSWQ6IHRocmVhZC5mcm9tSWQsXG4gICAgICAgICAgICB0b0lkOiB0aHJlYWQudG9JZCxcbiAgICAgICAgICAgIGV4aXN0aW5nVGhyZWFkSWQ6IHRocmVhZC5pZCxcbiAgICAgICAgICAgIHNjcmVlblg6IGhpdFRocmVhZC54LFxuICAgICAgICAgICAgc2NyZWVuWTogaGl0VGhyZWFkLnksXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIDIuIENoZWNrIExpbmsgUGluIHBvcnRzIG9uIGNhcmRzXG4gICAgICBjb25zdCBwaW5DYXJkID0gdGhpcy5oaXRUZXN0UGluKHBvcy54LCBwb3MueSk7XG4gICAgICBpZiAocGluQ2FyZCkge1xuICAgICAgICBjYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgICB0aGlzLnBvaW50ZXJEb3duTW9kZSA9ICdwaW4nO1xuICAgICAgICB0aGlzLmxpbmtTb3VyY2VJZCA9IHBpbkNhcmQuaWQ7XG4gICAgICAgIHRoaXMubGlua0RyYWdQb2ludGVyID0geyB4OiBwb3MueCwgeTogcG9zLnkgfTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdwaWNrdXAnLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblBlbmRpbmdMaW5rKG51bGwpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMy4gQ2hlY2sgQ2l0YXRpb24gQ2FyZHNcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmhpdFRlc3RDYXJkKHBvcy54LCBwb3MueSk7XG4gICAgICBpZiAoY2FyZCkge1xuICAgICAgICBpZiAodGhpcy5saW5rTW9kZSkge1xuICAgICAgICAgIGlmICghdGhpcy5saW5rU291cmNlSWQpIHtcbiAgICAgICAgICAgIHRoaXMubGlua1NvdXJjZUlkID0gY2FyZC5pZDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncGlja3VwJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICAgICAgICAgIGNvbnN0IHNyYyA9IFNPVVJDRV9NQVAuZ2V0KGNhcmQuaWQpO1xuICAgICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChcbiAgICAgICAgICAgICAgYFNlbGVjdGVkICR7c3JjPy5jb2RlID8/ICdzb3VyY2UnfS4gTm93IHRhcCBhbm90aGVyIGNhcmQgdG8gY29ubmVjdC5gLFxuICAgICAgICAgICAgICAnbmV1dHJhbCdcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICAgICAgfSBlbHNlIGlmICh0aGlzLmxpbmtTb3VyY2VJZCA9PT0gY2FyZC5pZCkge1xuICAgICAgICAgICAgdGhpcy5saW5rU291cmNlSWQgPSBudWxsO1xuICAgICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zdCBmcm9tQ2FyZCA9IHRoaXMuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5saW5rU291cmNlSWQpO1xuICAgICAgICAgICAgY29uc3QgbWlkWCA9IGZyb21DYXJkID8gKGZyb21DYXJkLnggKyBjYXJkLngpIC8gMiA6IHBvcy54O1xuICAgICAgICAgICAgY29uc3QgbWlkWSA9IGZyb21DYXJkID8gKGZyb21DYXJkLnkgKyBjYXJkLnkpIC8gMiA6IHBvcy55O1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd0YWcnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGVuZGluZ0xpbmsoe1xuICAgICAgICAgICAgICBmcm9tSWQ6IHRoaXMubGlua1NvdXJjZUlkLFxuICAgICAgICAgICAgICB0b0lkOiBjYXJkLmlkLFxuICAgICAgICAgICAgICBzY3JlZW5YOiBtaWRYLFxuICAgICAgICAgICAgICBzY3JlZW5ZOiBtaWRZLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFN0YW5kYXJkIGRyYWcgLyBzZWxlY3RcbiAgICAgICAgY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgICAgdGhpcy5wb2ludGVyRG93bk1vZGUgPSAnY2FyZCc7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdDYXJkSWQgPSBjYXJkLmlkO1xuICAgICAgICBjYXJkLnRhcmdldE54ID0gbnVsbDtcbiAgICAgICAgY2FyZC50YXJnZXROeSA9IG51bGw7XG4gICAgICAgIHRoaXMuZHJhZ09mZnNldFggPSBwb3MueCAtIGNhcmQueDtcbiAgICAgICAgdGhpcy5kcmFnT2Zmc2V0WSA9IHBvcy55IC0gY2FyZC55O1xuICAgICAgICB0aGlzLmRyYWdTdGFydFggPSBwb3MueDtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcG9zLnk7XG4gICAgICAgIHRoaXMuZGlkRHJhZ01vdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdwaWNrdXAnLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblBlbmRpbmdMaW5rKG51bGwpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENsaWNrZWQgYmxhbmsgZGVzazogZGlzbWlzcyBsaW5rIHBpY2tlciBvciBjYW5jZWwgYWN0aXZlIGxpbmsgc291cmNlXG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBlbmRpbmdMaW5rKG51bGwpO1xuICAgICAgaWYgKHRoaXMubGlua1NvdXJjZUlkKSB7XG4gICAgICAgIHRoaXMubGlua1NvdXJjZUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBwb3MgPSBnZXRQb3MoZSk7XG4gICAgICBjb25zdCBob3ZlcmVkID0gdGhpcy5oaXRUZXN0Q2FyZChwb3MueCwgcG9zLnkpO1xuICAgICAgdGhpcy5ob3ZlcmVkQ2FyZElkID0gaG92ZXJlZCA/IGhvdmVyZWQuaWQgOiBudWxsO1xuXG4gICAgICBpZiAodGhpcy5wb2ludGVyRG93bk1vZGUgPT09ICdwaW4nICYmIHRoaXMubGlua1NvdXJjZUlkKSB7XG4gICAgICAgIHRoaXMubGlua0RyYWdQb2ludGVyID0geyB4OiBwb3MueCwgeTogcG9zLnkgfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5wb2ludGVyRG93bk1vZGUgPT09ICdjYXJkJyAmJiB0aGlzLmRyYWdnaW5nQ2FyZElkKSB7XG4gICAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IHRoaXMuZHJhZ2dpbmdDYXJkSWQpO1xuICAgICAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocG9zLnggLSB0aGlzLmRyYWdTdGFydFgsIHBvcy55IC0gdGhpcy5kcmFnU3RhcnRZKTtcbiAgICAgICAgaWYgKGRpc3QgPiA2KSB7XG4gICAgICAgICAgdGhpcy5kaWREcmFnTW92ZSA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYm91bmRzID0gdGhpcy5yZW5kZXJlci5nZXRXb3Jrc3BhY2VCb3VuZHMoXG4gICAgICAgICAgdGhpcy5pbnNwZWN0b3JPcGVuLFxuICAgICAgICAgIHRoaXMuaW5zcGVjdG9yV2lkdGgsXG4gICAgICAgICAgdGhpcy50b3BIdWRIZWlnaHRcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3QgcGFkWCA9IGNhcmQudyAvIDIgKyAxMjtcbiAgICAgICAgY29uc3QgcGFkWSA9IGNhcmQuaCAvIDIgKyAxODtcbiAgICAgICAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDEwLCBib3VuZHMudyAtIHBhZFggKiAyKTtcbiAgICAgICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDEwLCBib3VuZHMuaCAtIHBhZFkgKiAyKTtcblxuICAgICAgICBjb25zdCBuZXh0WCA9IE1hdGgubWF4KFxuICAgICAgICAgIGJvdW5kcy54ICsgcGFkWCxcbiAgICAgICAgICBNYXRoLm1pbihib3VuZHMueCArIGJvdW5kcy53IC0gcGFkWCwgcG9zLnggLSB0aGlzLmRyYWdPZmZzZXRYKVxuICAgICAgICApO1xuICAgICAgICBjb25zdCBuZXh0WSA9IE1hdGgubWF4KFxuICAgICAgICAgIGJvdW5kcy55ICsgcGFkWSxcbiAgICAgICAgICBNYXRoLm1pbihib3VuZHMueSArIGJvdW5kcy5oIC0gcGFkWSwgcG9zLnkgLSB0aGlzLmRyYWdPZmZzZXRZKVxuICAgICAgICApO1xuICAgICAgICBjYXJkLnggPSBuZXh0WDtcbiAgICAgICAgY2FyZC55ID0gbmV4dFk7XG4gICAgICAgIGNhcmQubnggPSAobmV4dFggLSAoYm91bmRzLnggKyBwYWRYKSkgLyB1c2FibGVXO1xuICAgICAgICBjYXJkLm55ID0gKG5leHRZIC0gKGJvdW5kcy55ICsgcGFkWSkpIC8gdXNhYmxlSDtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIGN1cnNvciBzdHlsZVxuICAgICAgaWYgKHRoaXMucG9pbnRlckRvd25Nb2RlID09PSAnY2FyZCcpIHtcbiAgICAgICAgY2FudmFzLnN0eWxlLmN1cnNvciA9ICdncmFiYmluZyc7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucG9pbnRlckRvd25Nb2RlID09PSAncGluJyB8fCB0aGlzLmxpbmtNb2RlKSB7XG4gICAgICAgIGNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnY3Jvc3NoYWlyJztcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIHRoaXMuaGl0VGVzdFBpbihwb3MueCwgcG9zLnkpIHx8XG4gICAgICAgIHRoaXMuaGl0VGVzdFRocmVhZE1pZHBvaW50KHBvcy54LCBwb3MueSlcbiAgICAgICkge1xuICAgICAgICBjYW52YXMuc3R5bGUuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgICAgfSBlbHNlIGlmIChob3ZlcmVkKSB7XG4gICAgICAgIGNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZ3JhYic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjYW52YXMuc3R5bGUuY3Vyc29yID0gJ2RlZmF1bHQnO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kUG9pbnRlciA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBwb3MgPSBnZXRQb3MoZSk7XG5cbiAgICAgIGlmICh0aGlzLnBvaW50ZXJEb3duTW9kZSA9PT0gJ3BpbicgJiYgdGhpcy5saW5rU291cmNlSWQpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5oaXRUZXN0Q2FyZChwb3MueCwgcG9zLnkpO1xuICAgICAgICBpZiAodGFyZ2V0ICYmIHRhcmdldC5pZCAhPT0gdGhpcy5saW5rU291cmNlSWQpIHtcbiAgICAgICAgICBjb25zdCBmcm9tQ2FyZCA9IHRoaXMuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5saW5rU291cmNlSWQpO1xuICAgICAgICAgIGNvbnN0IG1pZFggPSBmcm9tQ2FyZCA/IChmcm9tQ2FyZC54ICsgdGFyZ2V0LngpIC8gMiA6IHBvcy54O1xuICAgICAgICAgIGNvbnN0IG1pZFkgPSBmcm9tQ2FyZCA/IChmcm9tQ2FyZC55ICsgdGFyZ2V0LnkpIC8gMiA6IHBvcy55O1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgndGFnJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25QZW5kaW5nTGluayh7XG4gICAgICAgICAgICBmcm9tSWQ6IHRoaXMubGlua1NvdXJjZUlkLFxuICAgICAgICAgICAgdG9JZDogdGFyZ2V0LmlkLFxuICAgICAgICAgICAgc2NyZWVuWDogbWlkWCxcbiAgICAgICAgICAgIHNjcmVlblk6IG1pZFksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5saW5rU291cmNlSWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMubGlua0RyYWdQb2ludGVyID0gbnVsbDtcbiAgICAgICAgdGhpcy5wb2ludGVyRG93bk1vZGUgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5wb2ludGVyRG93bk1vZGUgPT09ICdjYXJkJyAmJiB0aGlzLmRyYWdnaW5nQ2FyZElkKSB7XG4gICAgICAgIGNvbnN0IGNhcmRJZCA9IHRoaXMuZHJhZ2dpbmdDYXJkSWQ7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdDYXJkSWQgPSBudWxsO1xuICAgICAgICB0aGlzLnBvaW50ZXJEb3duTW9kZSA9ICdub25lJztcbiAgICAgICAgaWYgKCF0aGlzLmRpZERyYWdNb3ZlKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RDYXJkKGNhcmRJZCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd0YWcnLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBjYXJkSWQ7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdkcm9wJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcblxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRQb2ludGVyKTtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZFBvaW50ZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaXRUZXN0Q2FyZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IENhcmRTdGF0ZSB8IG51bGwge1xuICAgIC8vIFRlc3QgaW4gcmV2ZXJzZSBkcmF3IG9yZGVyIChzZWxlY3RlZC9kcmFnZ2luZyBvbiB0b3ApXG4gICAgY29uc3Qgb3JkZXJlZCA9IFsuLi50aGlzLmNhcmRzXS5zb3J0KChhLCBiKSA9PiB7XG4gICAgICBpZiAoYS5pZCA9PT0gdGhpcy5zZWxlY3RlZENhcmRJZCkgcmV0dXJuIDE7XG4gICAgICBpZiAoYi5pZCA9PT0gdGhpcy5zZWxlY3RlZENhcmRJZCkgcmV0dXJuIC0xO1xuICAgICAgcmV0dXJuIDA7XG4gICAgfSk7XG4gICAgZm9yIChsZXQgaSA9IG9yZGVyZWQubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSBvcmRlcmVkW2ldO1xuICAgICAgaWYgKFxuICAgICAgICB4ID49IGMueCAtIGMudyAvIDIgJiZcbiAgICAgICAgeCA8PSBjLnggKyBjLncgLyAyICYmXG4gICAgICAgIHkgPj0gYy55IC0gYy5oIC8gMiAmJlxuICAgICAgICB5IDw9IGMueSArIGMuaCAvIDJcbiAgICAgICkge1xuICAgICAgICByZXR1cm4gYztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGhpdFRlc3RQaW4oeDogbnVtYmVyLCB5OiBudW1iZXIpOiBDYXJkU3RhdGUgfCBudWxsIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jYXJkcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2FyZHNbaV07XG4gICAgICBjb25zdCBwaW4gPSB0aGlzLnJlbmRlcmVyLmdldFBpblBvc2l0aW9uKGMpO1xuICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIHBpbi54LCB5IC0gcGluLnkpIDw9IHBpbi5yICsgNykge1xuICAgICAgICByZXR1cm4gYztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGhpdFRlc3RUaHJlYWRNaWRwb2ludCh4OiBudW1iZXIsIHk6IG51bWJlcikge1xuICAgIGZvciAoY29uc3QgaGl0IG9mIHRoaXMucmVuZGVyZXIudGhyZWFkTWlkcG9pbnRzKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHggPj0gaGl0LnggLSBoaXQudyAvIDIgJiZcbiAgICAgICAgeCA8PSBoaXQueCArIGhpdC53IC8gMiAmJlxuICAgICAgICB5ID49IGhpdC55IC0gaGl0LmggLyAyICYmXG4gICAgICAgIHkgPD0gaGl0LnkgKyBoaXQuaCAvIDJcbiAgICAgICkge1xuICAgICAgICByZXR1cm4gaGl0O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy50aW1lICs9IGNsYW1wZWREdDtcblxuICAgIC8vIFNtb290aCBjYXJkIGxpZnQgJiBvcHRpb25hbCBjbHVzdGVyIGZvcm1hdGlvbiBudWRnZVxuICAgIGxldCBuZWVkc0xheW91dCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgY2FyZCBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBjb25zdCB0YXJnZXRMaWZ0ID1cbiAgICAgICAgY2FyZC5pZCA9PT0gdGhpcy5kcmFnZ2luZ0NhcmRJZFxuICAgICAgICAgID8gMVxuICAgICAgICAgIDogY2FyZC5pZCA9PT0gdGhpcy5ob3ZlcmVkQ2FyZElkXG4gICAgICAgICAgPyAwLjI1XG4gICAgICAgICAgOiAwO1xuICAgICAgY2FyZC5saWZ0ICs9ICh0YXJnZXRMaWZ0IC0gY2FyZC5saWZ0KSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDE0KTtcblxuICAgICAgaWYgKGNhcmQudGFyZ2V0TnggIT09IG51bGwgJiYgY2FyZC50YXJnZXROeSAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBkeCA9IGNhcmQudGFyZ2V0TnggLSBjYXJkLm54O1xuICAgICAgICBjb25zdCBkeSA9IGNhcmQudGFyZ2V0TnkgLSBjYXJkLm55O1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpIDwgMC4wMDQpIHtcbiAgICAgICAgICBjYXJkLm54ID0gY2FyZC50YXJnZXROeDtcbiAgICAgICAgICBjYXJkLm55ID0gY2FyZC50YXJnZXROeTtcbiAgICAgICAgICBjYXJkLnRhcmdldE54ID0gbnVsbDtcbiAgICAgICAgICBjYXJkLnRhcmdldE55ID0gbnVsbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBmYWN0b3IgPSBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA1LjUpO1xuICAgICAgICAgIGNhcmQubnggKz0gZHggKiBmYWN0b3I7XG4gICAgICAgICAgY2FyZC5ueSArPSBkeSAqIGZhY3RvcjtcbiAgICAgICAgfVxuICAgICAgICBuZWVkc0xheW91dCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChuZWVkc0xheW91dCkge1xuICAgICAgdGhpcy5sYXlvdXRDYXJkcygpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjZWxlYnJhdGlvbiBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZER0O1xuICAgICAgICBwLnZ5ICs9IDg1ICogY2xhbXBlZER0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih7XG4gICAgICBjYXJkczogdGhpcy5jYXJkcyxcbiAgICAgIHRocmVhZHM6IHRoaXMudGhyZWFkcyxcbiAgICAgIGNsdXN0ZXJzOiB0aGlzLmNsdXN0ZXJzLFxuICAgICAgcGFydGljbGVzOiB0aGlzLnBhcnRpY2xlcyxcbiAgICAgIHNlbGVjdGVkQ2FyZElkOiB0aGlzLnNlbGVjdGVkQ2FyZElkLFxuICAgICAgaG92ZXJlZENhcmRJZDogdGhpcy5ob3ZlcmVkQ2FyZElkLFxuICAgICAgZHJhZ2dpbmdDYXJkSWQ6IHRoaXMuZHJhZ2dpbmdDYXJkSWQsXG4gICAgICBsaW5rTW9kZTogdGhpcy5saW5rTW9kZSxcbiAgICAgIGxpbmtTb3VyY2VJZDogdGhpcy5saW5rU291cmNlSWQsXG4gICAgICBsaW5rRHJhZ1BvaW50ZXI6IHRoaXMubGlua0RyYWdQb2ludGVyLFxuICAgICAgaW5zcGVjdG9yT3BlbjogdGhpcy5pbnNwZWN0b3JPcGVuLFxuICAgICAgaW5zcGVjdG9yV2lkdGg6IHRoaXMuaW5zcGVjdG9yV2lkdGgsXG4gICAgICB0b3BIdWRIZWlnaHQ6IHRoaXMudG9wSHVkSGVpZ2h0LFxuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgaXNUaXRsZTogdGhpcy5zY3JlZW4gPT09ICd0aXRsZScsXG4gICAgfSk7XG4gIH1cblxuICBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCB0YWdnZWRDb3VudCA9IHRoaXMuY2FyZHMuZmlsdGVyKFxuICAgICAgKGMpID0+IGMubWV0aG9kb2xvZ3lDb3JyZWN0ICYmIGMuY3JlZGliaWxpdHlDb3JyZWN0XG4gICAgKS5sZW5ndGg7XG4gICAgY29uc3QgdmFsaWRUaHJlYWRzQ291bnQgPSB0aGlzLnRocmVhZHMuZmlsdGVyKCh0KSA9PiB0LnZhbGlkKS5sZW5ndGg7XG4gICAgY29uc3QgcGlsbGFyc1VubG9ja2VkID0gdGhpcy5waWxsYXJzLmZpbHRlcigocCkgPT4gcC51bmxvY2tlZCkubGVuZ3RoO1xuICAgIGNvbnN0IHNjb3JlID0gdGFnZ2VkQ291bnQgKiAxMDAgKyB2YWxpZFRocmVhZHNDb3VudCAqIDc1ICsgcGlsbGFyc1VubG9ja2VkICogMjUwO1xuICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5jYXJkcy5maW5kKChjKSA9PiBjLmlkID09PSB0aGlzLnNlbGVjdGVkQ2FyZElkKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHRhZ2dlZENvdW50LFxuICAgICAgdG90YWxTb3VyY2VzOiB0aGlzLmNhcmRzLmxlbmd0aCxcbiAgICAgIHZhbGlkVGhyZWFkc0NvdW50LFxuICAgICAgY2x1c3RlcnNDb3VudDogdGhpcy5jbHVzdGVycy5sZW5ndGgsXG4gICAgICBwaWxsYXJzVW5sb2NrZWQsXG4gICAgICB0b3RhbFBpbGxhcnM6IHRoaXMucGlsbGFycy5sZW5ndGgsXG4gICAgICBjb21wbGV0ZWQ6IHRoaXMuY29tcGxldGVkLFxuICAgICAgc2VsZWN0ZWRDYXJkSWQ6IHRoaXMuc2VsZWN0ZWRDYXJkSWQsXG4gICAgICBsaW5rTW9kZTogdGhpcy5saW5rTW9kZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBzZWxlY3RlZCA/IE1hdGgucm91bmQoc2VsZWN0ZWQueCkgOiAwLFxuICAgICAgICB5OiBzZWxlY3RlZCA/IE1hdGgucm91bmQoc2VsZWN0ZWQueSkgOiAwLFxuICAgICAgICBzZWxlY3RlZENhcmRJZDogdGhpcy5zZWxlY3RlZENhcmRJZCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERlc2tBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQ1JFRElCSUxJVFlfVElFUlMsXG4gIE1FVEhPRE9MT0dJRVMsXG4gIFNPVVJDRVMsXG4gIFNZTlRIRVNJWkVEX1RIRVNJUyxcbn0gZnJvbSAnLi9kYXRhL3NvdXJjZXMnO1xuaW1wb3J0IHsgUGVuZGluZ0xpbmtSZXF1ZXN0LCBTeW50aGVzaXNHYW1lIH0gZnJvbSAnLi9nYW1lL1N5bnRoZXNpc0dhbWUnO1xuaW1wb3J0IHsgQ3JlZGliaWxpdHlUaWVyLCBNZXRob2RvbG9neSwgUmVsYXRpb25UeXBlLCBTb3VyY2VEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNPVVJDRV9NQVAgPSBuZXcgTWFwPHN0cmluZywgU291cmNlRGF0YT4oU09VUkNFUy5tYXAoKHMpID0+IFtzLmlkLCBzXSkpO1xuXG5mdW5jdGlvbiBnZXRFbDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gZWwgYXMgVDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIFNwZWN0cmFsIGZvbnQgc28gQ2FudmFzIHRleHQgcmVuZGVycyBjcmlzcGx5XG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGZvbnQgc3RpbGwgd29ya3MgY2xlYW5seVxuICB9XG5cbiAgY29uc3QgY2FudmFzID0gZ2V0RWw8SFRNTENhbnZhc0VsZW1lbnQ+KCdkZXNrLWNhbnZhcycpO1xuICBjb25zdCB0aXRsZU92ZXJsYXkgPSBnZXRFbDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLW92ZXJsYXknKTtcbiAgY29uc3QgYnRuU3RhcnQgPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuICBjb25zdCBodWRUb3AgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2h1ZC10b3AnKTtcblxuICBjb25zdCBzdGF0VGFnZ2VkID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdzdGF0LXRhZ2dlZCcpO1xuICBjb25zdCBzdGF0VGhyZWFkcyA9IGdldEVsPEhUTUxFbGVtZW50Pignc3RhdC10aHJlYWRzJyk7XG4gIGNvbnN0IHN0YXRQaWxsYXJzID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdzdGF0LXBpbGxhcnMnKTtcblxuICBjb25zdCBidG5MaW5rTW9kZSA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWxpbmstbW9kZScpO1xuICBjb25zdCBidG5DaGVjayA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNoZWNrJyk7XG4gIGNvbnN0IGJ0blBpbGxhcnMgPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1waWxsYXJzJyk7XG4gIGNvbnN0IGJ0bkd1aWRlID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZ3VpZGUnKTtcbiAgY29uc3QgYnRuTXV0ZSA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgY29uc3QgYnRuUmVzZXQgPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXNldCcpO1xuXG4gIGNvbnN0IGluc3BlY3RvclBhbmVsID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdpbnNwZWN0b3ItcGFuZWwnKTtcbiAgY29uc3QgaW5zcGVjdG9yUmVvcGVuID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdpbnNwZWN0b3ItcmVvcGVuJyk7XG4gIGNvbnN0IGJ0bkNsb3NlSW5zcGVjdG9yID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY2xvc2UtaW5zcGVjdG9yJyk7XG4gIGNvbnN0IGluc3BDb2RlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdpbnNwLWNvZGUnKTtcbiAgY29uc3QgaW5zcFZlbnVlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdpbnNwLXZlbnVlJyk7XG4gIGNvbnN0IGluc3BUaXRsZSA9IGdldEVsPEhUTUxFbGVtZW50PignaW5zcC10aXRsZScpO1xuICBjb25zdCBpbnNwQXV0aG9yID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdpbnNwLWF1dGhvcicpO1xuICBjb25zdCBpbnNwQWJzdHJhY3QgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2luc3AtYWJzdHJhY3QnKTtcbiAgY29uc3QgaW5zcExpbWl0YXRpb24gPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2luc3AtbGltaXRhdGlvbicpO1xuICBjb25zdCBpbnNwTWV0aG9kU3RhdHVzID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdpbnNwLW1ldGhvZC1zdGF0dXMnKTtcbiAgY29uc3QgaW5zcENyZWRTdGF0dXMgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2luc3AtY3JlZC1zdGF0dXMnKTtcbiAgY29uc3QgaW5zcE1ldGhvZEdyaWQgPSBnZXRFbDxIVE1MRGl2RWxlbWVudD4oJ2luc3AtbWV0aG9kLWdyaWQnKTtcbiAgY29uc3QgaW5zcENyZWRTdGFjayA9IGdldEVsPEhUTUxEaXZFbGVtZW50PignaW5zcC1jcmVkLXN0YWNrJyk7XG4gIGNvbnN0IGluc3BGZWVkYmFjayA9IGdldEVsPEhUTUxEaXZFbGVtZW50PignaW5zcC1mZWVkYmFjaycpO1xuICBjb25zdCBidG5JbnNwTGluayA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWluc3AtbGluaycpO1xuXG4gIGNvbnN0IGxpbmtQaWNrZXIgPSBnZXRFbDxIVE1MRGl2RWxlbWVudD4oJ2xpbmstcGlja2VyJyk7XG4gIGNvbnN0IHBpY2tlclRpdGxlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdwaWNrZXItdGl0bGUnKTtcbiAgY29uc3QgYnRuUGlja2VyQ2xvc2UgPSBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1waWNrZXItY2xvc2UnKTtcbiAgY29uc3QgYnRuUGlja2VyUmVtb3ZlID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcGlja2VyLXJlbW92ZScpO1xuXG4gIGNvbnN0IGd1aWRlQmFubmVyID0gZ2V0RWw8SFRNTERpdkVsZW1lbnQ+KCdndWlkZS1iYW5uZXInKTtcbiAgY29uc3QgYnRuRGlzbWlzc0d1aWRlID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZGlzbWlzcy1ndWlkZScpO1xuICBjb25zdCB0b2FzdEJhbm5lciA9IGdldEVsPEhUTUxEaXZFbGVtZW50PigndG9hc3QtYmFubmVyJyk7XG5cbiAgY29uc3QgcGlsbGFyc01vZGFsID0gZ2V0RWw8SFRNTERpdkVsZW1lbnQ+KCdwaWxsYXJzLW1vZGFsJyk7XG4gIGNvbnN0IHBpbGxhcnNMaXN0ID0gZ2V0RWw8SFRNTERpdkVsZW1lbnQ+KCdwaWxsYXJzLWxpc3QnKTtcbiAgY29uc3QgYnRuQ2xvc2VQaWxsYXJzID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY2xvc2UtcGlsbGFycycpO1xuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IERlc2tBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBsZXQgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nTGluazogUGVuZGluZ0xpbmtSZXF1ZXN0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBndWlkZURpc21pc3NlZCA9IGZhbHNlO1xuXG4gIGNvbnN0IHNob3dUb2FzdCA9IChcbiAgICBtZXNzYWdlOiBzdHJpbmcsXG4gICAgdG9uZTogJ25ldXRyYWwnIHwgJ2dvb2QnIHwgJ2hpbnQnIHwgJ2NlbGVicmF0ZSdcbiAgKSA9PiB7XG4gICAgdG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRvYXN0QmFubmVyLmNsYXNzTmFtZSA9IGB2aXNpYmxlICR7dG9uZX1gO1xuICAgIGlmICh0b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDQ2MDApO1xuICB9O1xuXG4gIGNvbnN0IHJlbmRlckxpbmtQaWNrZXIgPSAocmVxOiBQZW5kaW5nTGlua1JlcXVlc3QgfCBudWxsKSA9PiB7XG4gICAgcGVuZGluZ0xpbmsgPSByZXE7XG4gICAgaWYgKCFyZXEpIHtcbiAgICAgIGxpbmtQaWNrZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNBID0gU09VUkNFX01BUC5nZXQocmVxLmZyb21JZCk7XG4gICAgY29uc3Qgc0IgPSBTT1VSQ0VfTUFQLmdldChyZXEudG9JZCk7XG4gICAgcGlja2VyVGl0bGUudGV4dENvbnRlbnQgPSBgQ29ubmVjdCAke3NBPy5jb2RlID8/IHJlcS5mcm9tSWR9IFx1MjE5NCAke3NCPy5jb2RlID8/IHJlcS50b0lkfWA7XG5cbiAgICBpZiAocmVxLmV4aXN0aW5nVGhyZWFkSWQpIHtcbiAgICAgIGJ0blBpY2tlclJlbW92ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYnRuUGlja2VyUmVtb3ZlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIGxpbmtQaWNrZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgcHcgPSAyNTI7XG4gICAgY29uc3QgcGggPSByZXEuZXhpc3RpbmdUaHJlYWRJZCA/IDI0NSA6IDIxMDtcbiAgICBjb25zdCBsZWZ0ID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKHdpbmRvdy5pbm5lcldpZHRoIC0gcHcgLSAxMiwgcmVxLnNjcmVlblggLSBwdyAvIDIpKTtcbiAgICBjb25zdCB0b3AgPSBNYXRoLm1heCg2NCwgTWF0aC5taW4od2luZG93LmlubmVySGVpZ2h0IC0gcGggLSAxMiwgcmVxLnNjcmVlblkgLSBwaCAvIDIpKTtcbiAgICBsaW5rUGlja2VyLnN0eWxlLmxlZnQgPSBgJHtNYXRoLnJvdW5kKGxlZnQpfXB4YDtcbiAgICBsaW5rUGlja2VyLnN0eWxlLnRvcCA9IGAke01hdGgucm91bmQodG9wKX1weGA7XG4gIH07XG5cbiAgY29uc3QgcmVuZGVyUGlsbGFyc01vZGFsID0gKCkgPT4ge1xuICAgIHBpbGxhcnNMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBwaWxsYXIgb2YgZ2FtZS5waWxsYXJzKSB7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9IGBwaWxsYXItaXRlbSR7cGlsbGFyLnVubG9ja2VkID8gJyB1bmxvY2tlZCcgOiAnJ31gO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJwaWxsYXItdG9wXCI+XG4gICAgICAgICAgPHN0cm9uZz5QaWxsYXIgJHtwaWxsYXIubnVtYmVyfTogJHtwaWxsYXIudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsYXItc3RhdHVzXCI+JHtwaWxsYXIudW5sb2NrZWQgPyAnVW5sb2NrZWQgXHUyNzEzJyA6ICdMb2NrZWQnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwicGlsbGFyLXRleHRcIj5cbiAgICAgICAgICAke3BpbGxhci51bmxvY2tlZCA/IHBpbGxhci50aGVzaXNDb250cmlidXRpb24gOiBgPGVtPlVubG9jayBjb25kaXRpb246PC9lbT4gJHtwaWxsYXIucmVxdWlyZW1lbnRUZXh0fWB9XG4gICAgICAgIDwvcD5cbiAgICAgIGA7XG4gICAgICBwaWxsYXJzTGlzdC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG5cbiAgICBpZiAoZ2FtZS5jb21wbGV0ZWQpIHtcbiAgICAgIGNvbnN0IHRoZXNpcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdGhlc2lzLmNsYXNzTmFtZSA9ICd0aGVzaXMtYm94JztcbiAgICAgIHRoZXNpcy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxoMz5cdTI2MDUgQ29tcGxldGUgU3ludGhlc2l6ZWQgU2VtaW5hciBUaGVzaXM8L2gzPlxuICAgICAgICA8cD4ke1NZTlRIRVNJWkVEX1RIRVNJU308L3A+XG4gICAgICBgO1xuICAgICAgcGlsbGFyc0xpc3QuYXBwZW5kQ2hpbGQodGhlc2lzKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgc3luY1VJID0gKCkgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBnYW1lLmdldFN0YXRlU25hcHNob3QoKTtcblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaW5zcGVjdG9yUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBpbnNwZWN0b3JSZW9wZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBndWlkZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGluc3BlY3RvclBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKCFndWlkZURpc21pc3NlZCAmJiB3aW5kb3cuaW5uZXJXaWR0aCA+PSA4MjAgJiYgd2luZG93LmlubmVySGVpZ2h0ID49IDUwMCkge1xuICAgICAgZ3VpZGVCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGd1aWRlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBIVUQgc3RhdHNcbiAgICBzdGF0VGFnZ2VkLnRleHRDb250ZW50ID0gYCR7c25hcC50YWdnZWRDb3VudH0vJHtzbmFwLnRvdGFsU291cmNlc31gO1xuICAgIHN0YXRUaHJlYWRzLnRleHRDb250ZW50ID0gYCR7c25hcC52YWxpZFRocmVhZHNDb3VudH1gO1xuICAgIHN0YXRQaWxsYXJzLnRleHRDb250ZW50ID0gYCR7c25hcC5waWxsYXJzVW5sb2NrZWR9LyR7c25hcC50b3RhbFBpbGxhcnN9YDtcblxuICAgIGJ0bkxpbmtNb2RlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGdhbWUubGlua01vZGUpO1xuICAgIGJ0bkxpbmtNb2RlLnRleHRDb250ZW50ID0gZ2FtZS5saW5rTW9kZSA/ICdMaW5raW5nXHUyMDI2IChDYW5jZWwpJyA6ICdMaW5rIFNvdXJjZXMnO1xuICAgIGJ0blBpbGxhcnMuY2xhc3NMaXN0LnRvZ2dsZSgncGlsbGFyLXJlYWR5Jywgc25hcC5waWxsYXJzVW5sb2NrZWQgPiAwKTtcbiAgICBidG5QaWxsYXJzLnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAucGlsbGFyc1VubG9ja2VkID09PSBzbmFwLnRvdGFsUGlsbGFyc1xuICAgICAgICA/ICdcdTI2MDUgRXNzYXkgVGhlc2lzIFJlYWR5J1xuICAgICAgICA6IGBFc3NheSBQaWxsYXJzICgke3NuYXAucGlsbGFyc1VubG9ja2VkfS8zKWA7XG5cbiAgICBidG5NdXRlLnRleHRDb250ZW50ID0gYXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcblxuICAgIC8vIEluc3BlY3RvciBvcGVuL2NvbGxhcHNlZCBzdGF0ZVxuICAgIGluc3BlY3RvclBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2NvbGxhcHNlZCcsICFnYW1lLmluc3BlY3Rvck9wZW4pO1xuICAgIGluc3BlY3RvclJlb3Blbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBnYW1lLmluc3BlY3Rvck9wZW4pO1xuXG4gICAgLy8gUG9wdWxhdGUgc2VsZWN0ZWQgY2FyZCBpbiBJbnNwZWN0b3JcbiAgICBjb25zdCBjYXJkID0gZ2FtZS5jYXJkcy5maW5kKChjKSA9PiBjLmlkID09PSBnYW1lLnNlbGVjdGVkQ2FyZElkKSA/PyBnYW1lLmNhcmRzWzBdO1xuICAgIGNvbnN0IHNyYyA9IFNPVVJDRV9NQVAuZ2V0KGNhcmQuaWQpITtcbiAgICBjb25zdCBmdWxseVZlcmlmaWVkID0gY2FyZC5tZXRob2RvbG9neUNvcnJlY3QgJiYgY2FyZC5jcmVkaWJpbGl0eUNvcnJlY3Q7XG5cbiAgICBpbnNwQ29kZS50ZXh0Q29udGVudCA9IHNyYy5jb2RlO1xuICAgIGluc3BDb2RlLmNsYXNzTmFtZSA9IGBzb3VyY2UtYmFkZ2Uke2Z1bGx5VmVyaWZpZWQgPyAnIHZlcmlmaWVkJyA6ICcnfWA7XG4gICAgaW5zcFZlbnVlLnRleHRDb250ZW50ID0gc3JjLnBlZXJSZXZpZXdlZFxuICAgICAgPyBgJHtzcmMudmVudWV9IFx1MDBCNyBQZWVyLVJldmlld2VkYFxuICAgICAgOiBgJHtzcmMudmVudWV9YDtcbiAgICBpbnNwVmVudWUuY2xhc3NOYW1lID0gYHZlbnVlLXBpbGwke3NyYy5wZWVyUmV2aWV3ZWQgPyAnJyA6ICcgcHJlcHJpbnQnfWA7XG4gICAgaW5zcFRpdGxlLnRleHRDb250ZW50ID0gc3JjLnRpdGxlO1xuICAgIGluc3BBdXRob3IudGV4dENvbnRlbnQgPSBgJHtzcmMuYXV0aG9yc30gKCR7c3JjLnllYXJ9KSBcdTAwQjcgJHtzcmMuc2FtcGxlU3VtbWFyeX1gO1xuICAgIGluc3BBYnN0cmFjdC50ZXh0Q29udGVudCA9IHNyYy5hYnN0cmFjdDtcbiAgICBpbnNwTGltaXRhdGlvbi50ZXh0Q29udGVudCA9IHNyYy5saW1pdGF0aW9uO1xuXG4gICAgaW5zcE1ldGhvZFN0YXR1cy50ZXh0Q29udGVudCA9IGNhcmQubWV0aG9kb2xvZ3lDb3JyZWN0XG4gICAgICA/ICdcdTI3MTMgQWNjdXJhdGUnXG4gICAgICA6IGNhcmQudGFnZ2VkTWV0aG9kb2xvZ3lcbiAgICAgID8gJ0NoZWNrIGNsdWUnXG4gICAgICA6ICcnO1xuICAgIGluc3BNZXRob2RTdGF0dXMuc3R5bGUuY29sb3IgPSBjYXJkLm1ldGhvZG9sb2d5Q29ycmVjdCA/ICcjMWI3ZjY3JyA6ICcjYjg2ZjE0JztcblxuICAgIGluc3BDcmVkU3RhdHVzLnRleHRDb250ZW50ID0gY2FyZC5jcmVkaWJpbGl0eUNvcnJlY3RcbiAgICAgID8gJ1x1MjcxMyBBY2N1cmF0ZSdcbiAgICAgIDogY2FyZC50YWdnZWRDcmVkaWJpbGl0eVxuICAgICAgPyAnQ2hlY2sgY2x1ZSdcbiAgICAgIDogJyc7XG4gICAgaW5zcENyZWRTdGF0dXMuc3R5bGUuY29sb3IgPSBjYXJkLmNyZWRpYmlsaXR5Q29ycmVjdCA/ICcjMWI3ZjY3JyA6ICcjYjg2ZjE0JztcblxuICAgIC8vIE1ldGhvZG9sb2d5IGNob2ljZXNcbiAgICBpbnNwTWV0aG9kR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG1ldGhvZCBvZiBNRVRIT0RPTE9HSUVTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3RhZy1jaG9pY2UnO1xuICAgICAgaWYgKGNhcmQudGFnZ2VkTWV0aG9kb2xvZ3kgPT09IG1ldGhvZCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZChjYXJkLm1ldGhvZG9sb2d5Q29ycmVjdCA/ICdzZWxlY3RlZC1jb3JyZWN0JyA6ICdzZWxlY3RlZC1oaW50Jyk7XG4gICAgICB9XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBtZXRob2Q7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGdhbWUudGFnQ2FyZChjYXJkLmlkLCBtZXRob2QsIHVuZGVmaW5lZCk7XG4gICAgICB9KTtcbiAgICAgIGluc3BNZXRob2RHcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gQ3JlZGliaWxpdHkgY2hvaWNlc1xuICAgIGluc3BDcmVkU3RhY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0aWVyIG9mIENSRURJQklMSVRZX1RJRVJTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3RhZy1jaG9pY2UnO1xuICAgICAgaWYgKGNhcmQudGFnZ2VkQ3JlZGliaWxpdHkgPT09IHRpZXIpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoY2FyZC5jcmVkaWJpbGl0eUNvcnJlY3QgPyAnc2VsZWN0ZWQtY29ycmVjdCcgOiAnc2VsZWN0ZWQtaGludCcpO1xuICAgICAgfVxuICAgICAgYnRuLnRleHRDb250ZW50ID0gdGllcjtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgZ2FtZS50YWdDYXJkKGNhcmQuaWQsIHVuZGVmaW5lZCwgdGllcik7XG4gICAgICB9KTtcbiAgICAgIGluc3BDcmVkU3RhY2suYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICBpbnNwRmVlZGJhY2sudGV4dENvbnRlbnQgPSBjYXJkLmZlZWRiYWNrVGV4dDtcbiAgICBpbnNwRmVlZGJhY2suY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJveCAke2NhcmQuZmVlZGJhY2tUb25lfWA7XG5cbiAgICBidG5JbnNwTGluay50ZXh0Q29udGVudCA9IGBXZWF2ZSBUaHJlYWQgZnJvbSAke3NyYy5jb2RlfSBcdTIxOTJgO1xuXG4gICAgaWYgKCFwaWxsYXJzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgcmVuZGVyUGlsbGFyc01vZGFsKCk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgU3ludGhlc2lzR2FtZShjYW52YXMsIGF1ZGlvLCB7XG4gICAgb25TdGF0ZUNoYW5nZTogc3luY1VJLFxuICAgIG9uVG9hc3Q6IHNob3dUb2FzdCxcbiAgICBvblBlbmRpbmdMaW5rOiByZW5kZXJMaW5rUGlja2VyLFxuICAgIG9uUGlsbGFyVW5sb2NrZWQ6IChwaWxsYXIpID0+IHtcbiAgICAgIHNob3dUb2FzdChcbiAgICAgICAgYFx1MjYwNSBVbmxvY2tlZCBQaWxsYXIgJHtwaWxsYXIubnVtYmVyfTogJHtwaWxsYXIudGl0bGV9ISBPcGVuIEVzc2F5IFBpbGxhcnMgdG8gcmV2aWV3LmAsXG4gICAgICAgICdjZWxlYnJhdGUnXG4gICAgICApO1xuICAgIH0sXG4gICAgb25BbGxDb21wbGV0ZTogKCkgPT4ge1xuICAgICAgcmVuZGVyUGlsbGFyc01vZGFsKCk7XG4gICAgICBwaWxsYXJzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gV2lyZSBjb250cm9sc1xuICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBnYW1lLnN0YXJ0R2FtZSgpO1xuICAgIGhhbmRsZVJlc2l6ZSgpO1xuICB9KTtcblxuICBidG5MaW5rTW9kZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGdhbWUudG9nZ2xlTGlua01vZGUoKTtcbiAgfSk7XG5cbiAgYnRuQ2hlY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBnYW1lLmNoZWNrU3ludGhlc2lzRmVlZGJhY2soKTtcbiAgfSk7XG5cbiAgYnRuUGlsbGFycy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnBsYXkoJ3RhZycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIHJlbmRlclBpbGxhcnNNb2RhbCgpO1xuICAgIHBpbGxhcnNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfSk7XG5cbiAgYnRuQ2xvc2VQaWxsYXJzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHBpbGxhcnNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfSk7XG5cbiAgcGlsbGFyc01vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICBpZiAoZS50YXJnZXQgPT09IHBpbGxhcnNNb2RhbCkge1xuICAgICAgcGlsbGFyc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfSk7XG5cbiAgYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZ3VpZGVEaXNtaXNzZWQgPSBmYWxzZTtcbiAgICBndWlkZUJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgfSk7XG5cbiAgYnRuRGlzbWlzc0d1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGd1aWRlRGlzbWlzc2VkID0gdHJ1ZTtcbiAgICBndWlkZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfSk7XG5cbiAgYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBzeW5jVUkoKTtcbiAgfSk7XG5cbiAgYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZ2FtZS5yZXNldERlc2soKTtcbiAgfSk7XG5cbiAgYnRuQ2xvc2VJbnNwZWN0b3IuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZ2FtZS5zZXRJbnNwZWN0b3JPcGVuKGZhbHNlKTtcbiAgfSk7XG5cbiAgaW5zcGVjdG9yUmVvcGVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGlmICghZ2FtZS5zZWxlY3RlZENhcmRJZCkge1xuICAgICAgZ2FtZS5zZWxlY3RDYXJkKCdzMScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnYW1lLnNldEluc3BlY3Rvck9wZW4odHJ1ZSk7XG4gICAgfVxuICB9KTtcblxuICBidG5JbnNwTGluay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBjb25zdCBpZCA9IGdhbWUuc2VsZWN0ZWRDYXJkSWQgPz8gJ3MxJztcbiAgICBpZiAod2luZG93LmlubmVyV2lkdGggPCA4MjApIHtcbiAgICAgIGdhbWUuc2V0SW5zcGVjdG9yT3BlbihmYWxzZSk7XG4gICAgfVxuICAgIGdhbWUuc3RhcnRMaW5rRnJvbUNhcmQoaWQpO1xuICB9KTtcblxuICAvLyBSZWxhdGlvbnNoaXAgUGlja2VyIGFjdGlvbnNcbiAgbGlua1BpY2tlci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnJlbC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoIXBlbmRpbmdMaW5rKSByZXR1cm47XG4gICAgICBjb25zdCByZWwgPSBidG4uZGF0YXNldC5yZWwgYXMgUmVsYXRpb25UeXBlO1xuICAgICAgZ2FtZS5jb25uZWN0Q2FyZHMocGVuZGluZ0xpbmsuZnJvbUlkLCBwZW5kaW5nTGluay50b0lkLCByZWwpO1xuICAgIH0pO1xuICB9KTtcblxuICBidG5QaWNrZXJDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICByZW5kZXJMaW5rUGlja2VyKG51bGwpO1xuICB9KTtcblxuICBidG5QaWNrZXJSZW1vdmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKHBlbmRpbmdMaW5rPy5leGlzdGluZ1RocmVhZElkKSB7XG4gICAgICBnYW1lLnJlbW92ZVRocmVhZChwZW5kaW5nTGluay5leGlzdGluZ1RocmVhZElkKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGdhbWUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZ2FtZS5zdGFydEdhbWUoKTtcbiAgICAgICAgaGFuZGxlUmVzaXplKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIHJlbmRlckxpbmtQaWNrZXIobnVsbCk7XG4gICAgICBwaWxsYXJzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBpZiAoZ2FtZS5saW5rTW9kZSkgZ2FtZS50b2dnbGVMaW5rTW9kZShmYWxzZSk7XG4gICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbCcpIHtcbiAgICAgIGdhbWUudG9nZ2xlTGlua01vZGUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgc3luY1VJKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBSZXNwb25zaXZlIHJlc2l6ZVxuICBjb25zdCBoYW5kbGVSZXNpemUgPSAoKSA9PiB7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgY29uc3QgaW5zcFcgPSB3IDw9IDk2MCA/IDMwMCA6IDM0NDtcbiAgICBjb25zdCB0b3BIID0gaHVkVG9wLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgPyA1NCA6IE1hdGgubWF4KDUwLCBodWRUb3Aub2Zmc2V0SGVpZ2h0KTtcbiAgICBnYW1lLnJlc2l6ZSh3LCBoLCBpbnNwVywgdG9wSCk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICBoYW5kbGVSZXNpemUoKTtcblxuICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZ2FtZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbWUuc3RlcChkdCk7XG4gICAgICB9XG4gICAgICBnYW1lLnJlbmRlcigpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgZ2FtZS5zdGFydEdhbWUoKTtcbiAgICAgIGhhbmRsZVJlc2l6ZSgpO1xuICAgIH0sXG4gICAgcmVzZXREZXNrKCkge1xuICAgICAgZ2FtZS5yZXNldERlc2soKTtcbiAgICB9LFxuICAgIHNlbGVjdENhcmQoaWQ6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIGdhbWUuc2VsZWN0Q2FyZChpZCk7XG4gICAgfSxcbiAgICB0YWdDYXJkKGlkOiBzdHJpbmcsIG1ldGhvZG9sb2d5PzogTWV0aG9kb2xvZ3ksIGNyZWRpYmlsaXR5PzogQ3JlZGliaWxpdHlUaWVyKSB7XG4gICAgICBnYW1lLnRhZ0NhcmQoaWQsIG1ldGhvZG9sb2d5LCBjcmVkaWJpbGl0eSk7XG4gICAgfSxcbiAgICBjb25uZWN0Q2FyZHMoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZywgdHlwZTogUmVsYXRpb25UeXBlKSB7XG4gICAgICBnYW1lLmNvbm5lY3RDYXJkcyhmcm9tSWQsIHRvSWQsIHR5cGUpO1xuICAgIH0sXG4gIH07XG5cbiAgc3luY1VJKCk7XG5cbiAgLy8gTWFpbiBhbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDA7XG4gICAgbGFzdFRpbWUgPSBub3c7XG4gICAgaWYgKCFnYW1lLnBhdXNlZCkge1xuICAgICAgZ2FtZS5zdGVwKGR0KTtcbiAgICB9XG4gICAgZ2FtZS5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxudm9pZCBib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVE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
