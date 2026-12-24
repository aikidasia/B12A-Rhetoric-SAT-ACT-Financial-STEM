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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // src/data/maps.ts
  var ALLEGORY_MAPS = [
    {
      id: "ship-in-tempest",
      index: 0,
      shortTitle: "I. Tempest",
      title: "The Ship in the Tempest",
      subtitle: "Political Allegory of Governance",
      conceitTheme: "The Vessel of State navigating civic crisis",
      surfacePlaneLabel: "SURFACE STORY \u2014 MARITIME VOYAGE",
      allegoryPlaneLabel: "ALLEGORICAL PLANE \u2014 CIVIC GOVERNANCE",
      nodes: [
        // Surface Plane (Top)
        {
          id: "s-captain",
          label: "Captain",
          plane: "surface",
          category: "character",
          icon: "helm",
          nx: 0.17,
          ny: 0.34,
          clue: "Stands alone at the helm, responsible for steering the vessel through peril.",
          targetId: "a-head-of-state"
        },
        {
          id: "s-stormy-sea",
          label: "Stormy Sea",
          plane: "surface",
          category: "setting",
          icon: "waves",
          nx: 0.5,
          ny: 0.28,
          clue: "Violent, churning swells that threaten to capsize the ship from every side.",
          targetId: "a-civil-unrest"
        },
        {
          id: "s-mutinous-crew",
          label: "Mutinous Crew",
          plane: "surface",
          category: "character",
          icon: "swords",
          nx: 0.83,
          ny: 0.34,
          clue: "Quarrelsome deckhands who defy command to seize control of the wheel.",
          targetId: "a-rival-factions"
        },
        {
          id: "s-compass",
          label: "Compass",
          plane: "surface",
          category: "motif",
          icon: "compass",
          nx: 0.24,
          ny: 0.72,
          clue: "An unwavering needle holding true north even when the sky is obscured.",
          targetId: "a-constitutional-law"
        },
        {
          id: "s-hidden-reefs",
          label: "Hidden Reefs",
          plane: "surface",
          category: "setting",
          icon: "reef",
          nx: 0.55,
          ny: 0.75,
          clue: "Jagged shoals concealed beneath calm-looking water, ready to tear the hull.",
          targetId: "a-political-traps"
        },
        {
          id: "s-safe-harbor",
          label: "Safe Harbor",
          plane: "surface",
          category: "setting",
          icon: "anchor",
          nx: 0.8,
          ny: 0.72,
          clue: "Sheltered anchorage where the battered ship may finally drop anchor in calm.",
          targetId: "a-civic-peace"
        },
        // Allegorical Plane (Bottom) — intentionally non-aligned horizontally for puzzle deduction
        {
          id: "a-civil-unrest",
          label: "Civil Unrest",
          plane: "allegory",
          category: "setting",
          icon: "storm",
          nx: 0.19,
          ny: 0.34,
          clue: "Turbulent public upheaval shaking the foundations of the republic."
        },
        {
          id: "a-constitutional-law",
          label: "Constitutional Law",
          plane: "allegory",
          category: "motif",
          icon: "scales",
          nx: 0.5,
          ny: 0.28,
          clue: "Fixed founding principles that guide leadership regardless of shifting winds."
        },
        {
          id: "a-head-of-state",
          label: "Head of State",
          plane: "allegory",
          category: "character",
          icon: "crown",
          nx: 0.81,
          ny: 0.34,
          clue: "The sovereign magistrate entrusted with the survival and direction of the polity."
        },
        {
          id: "a-civic-peace",
          label: "Civic Peace",
          plane: "allegory",
          category: "setting",
          icon: "olive",
          nx: 0.23,
          ny: 0.74,
          clue: "Enduring domestic tranquility achieved when turmoil subsides into order."
        },
        {
          id: "a-rival-factions",
          label: "Rival Factions",
          plane: "allegory",
          category: "character",
          icon: "banners",
          nx: 0.52,
          ny: 0.76,
          clue: "Competing political cliques undermining unity in pursuit of partisan power."
        },
        {
          id: "a-political-traps",
          label: "Political Traps",
          plane: "allegory",
          category: "setting",
          icon: "snare",
          nx: 0.8,
          ny: 0.73,
          clue: "Covert intrigues and legal pitfalls that wreck an unwary administration."
        }
      ],
      codex: {
        title: "On the Vessel of the Republic",
        subtitle: "Folio I \u2014 Political Allegory of the Ship of State",
        era: "Classical Civic Treatise",
        epigraph: "\u201CA commonwealth without charted law is a timber hull adrift without lodestone.\u201D",
        conceitSummary: "Every nautical detail mirrors an element of statecraft: authority (Captain), public crisis (Stormy Sea), internal sedition (Mutinous Crew), enduring charter (Compass), covert hazards (Hidden Reefs), and national stability (Safe Harbor).",
        paragraphs: [
          "From the earliest assemblies of antiquity, political philosophers cast the republic as a timber vessel crossing perilous waters. When the metaphor is sustained rigorously, no detail remains ornamental: the helm belongs to the Head of State, whose steady hand is tested not in fair weather, but when Civil Unrest swells like a Stormy Sea.",
          "Yet external tempests are rarely fatal alone. When Rival Factions clamor on deck like a Mutinous Crew, each insisting on a different heading, the vessel loses headway and drifts toward Hidden Reefs\u2014those Political Traps of short-sighted treaties and demagoguery concealed beneath smooth rhetoric.",
          "Only by consulting the Compass of Constitutional Law\u2014an instrument indifferent to panic or flattery\u2014can the pilot bring the citizenry through the gale into the Safe Harbor of Civic Peace."
        ]
      }
    },
    {
      id: "walled-garden",
      index: 1,
      shortTitle: "II. Garden",
      title: "The Walled Garden",
      subtitle: "Philosophical Allegory of Knowledge",
      conceitTheme: "Cultivating reason within bounded orthodoxy",
      surfacePlaneLabel: "SURFACE STORY \u2014 BOTANICAL ENCLOSURE",
      allegoryPlaneLabel: "ALLEGORICAL PLANE \u2014 EPISTEMOLOGY & TRUTH",
      nodes: [
        // Surface Plane (Top)
        {
          id: "s-gardener",
          label: "Gardener",
          plane: "surface",
          category: "character",
          icon: "trowel",
          nx: 0.18,
          ny: 0.34,
          clue: "Tends the soil patiently, pruning away tangles so living truths may take root.",
          targetId: "a-philosopher"
        },
        {
          id: "s-high-wall",
          label: "High Stone Wall",
          plane: "surface",
          category: "setting",
          icon: "wall",
          nx: 0.5,
          ny: 0.28,
          clue: "Rigid masonry enclosing the plot, shutting out unfamiliar winds and horizons.",
          targetId: "a-dogma"
        },
        {
          id: "s-wild-briar",
          label: "Wild Briar",
          plane: "surface",
          category: "motif",
          icon: "briar",
          nx: 0.82,
          ny: 0.34,
          clue: "Thorny, untended brambles that choke the flowerbeds when left unexamined.",
          targetId: "a-ignorance"
        },
        {
          id: "s-golden-seed",
          label: "Golden Seed",
          plane: "surface",
          category: "motif",
          icon: "seed",
          nx: 0.22,
          ny: 0.73,
          clue: "A small, luminous kernel planted in dark earth from which new understanding grows.",
          targetId: "a-inquiry"
        },
        {
          id: "s-frost",
          label: "Frost",
          plane: "surface",
          category: "setting",
          icon: "frost",
          nx: 0.52,
          ny: 0.76,
          clue: "A sudden, bitter chill descending overnight to silence young shoots.",
          targetId: "a-censorship"
        },
        {
          id: "s-harvest",
          label: "Harvest",
          plane: "surface",
          category: "motif",
          icon: "wheat",
          nx: 0.81,
          ny: 0.73,
          clue: "The abundant gathering of ripened fruit after seasons of careful labor.",
          targetId: "a-enlightenment"
        },
        // Allegorical Plane (Bottom)
        {
          id: "a-dogma",
          label: "Dogma",
          plane: "allegory",
          category: "setting",
          icon: "pillar",
          nx: 0.18,
          ny: 0.34,
          clue: "Unquestioned doctrine erected to keep outside perspectives from entering."
        },
        {
          id: "a-inquiry",
          label: "Inquiry",
          plane: "allegory",
          category: "motif",
          icon: "quill",
          nx: 0.5,
          ny: 0.28,
          clue: "The generative question that begins every philosophical discovery."
        },
        {
          id: "a-enlightenment",
          label: "Enlightenment",
          plane: "allegory",
          category: "motif",
          icon: "lamp",
          nx: 0.82,
          ny: 0.34,
          clue: "The mature flourishing of reason and clarity shared across a whole society."
        },
        {
          id: "a-ignorance",
          label: "Ignorance",
          plane: "allegory",
          category: "motif",
          icon: "cloud",
          nx: 0.23,
          ny: 0.74,
          clue: "Untamed confusion and superstition that overgrow an uncultivated mind."
        },
        {
          id: "a-philosopher",
          label: "Philosopher",
          plane: "allegory",
          category: "character",
          icon: "owl",
          nx: 0.53,
          ny: 0.76,
          clue: "A dedicated seeker of wisdom who cultivates reason through disciplined care."
        },
        {
          id: "a-censorship",
          label: "Censorship",
          plane: "allegory",
          category: "setting",
          icon: "seal",
          nx: 0.8,
          ny: 0.73,
          clue: "Deliberate suppression that freezes nascent ideas before they can bloom."
        }
      ],
      codex: {
        title: "Treatise of the Enclosed Hortus",
        subtitle: "Folio II \u2014 Philosophical Allegory of Cultivation & Reason",
        era: "Enlightenment Epistemology",
        epigraph: "\u201CNo wall is tall enough to starve a seed once light finds the crevice.\u201D",
        conceitSummary: "Horticulture becomes a disciplined model of epistemology: the thinker (Gardener), rigid orthodoxy (High Stone Wall), unexamined error (Wild Briar), first questioning (Golden Seed), ideological suppression (Frost), and shared wisdom (Harvest).",
        paragraphs: [
          "In the epistemological parables of the seventeenth and eighteenth centuries, the human intellect was often charted as a Walled Garden. The Philosopher appears as the humble Gardener\u2014not a conqueror of nature, but a patient steward who clears the Wild Briar of Ignorance so fragile thoughts may breathe.",
          "Around the beds rises the High Stone Wall of Dogma: originally built to shelter tradition, it soon casts a long shadow that blocks fresh sunlight. Whenever a Golden Seed of Inquiry breaks through the loam, the Frost of Censorship threatens to blacken the tender stem before it can set leaf.",
          "Yet sustained cultivation prevails. Through careful tending, the garden yields its Harvest of Enlightenment\u2014proving that truth is neither static stone nor untamed weed, but a living crop renewed by each generation."
        ]
      }
    },
    {
      id: "clockwork-citadel",
      index: 2,
      shortTitle: "III. Citadel",
      title: "The Clockwork Citadel",
      subtitle: "Social Allegory of Industry & Time",
      conceitTheme: "Society as a great mechanical timepiece",
      surfacePlaneLabel: "SURFACE STORY \u2014 HOROLOGICAL MECHANISM",
      allegoryPlaneLabel: "ALLEGORICAL PLANE \u2014 SOCIAL STRUCTURE & CHANGE",
      nodes: [
        // Surface Plane (Top)
        {
          id: "s-horologist",
          label: "Master Horologist",
          plane: "surface",
          category: "character",
          icon: "key",
          nx: 0.17,
          ny: 0.34,
          clue: "The grand designer who drafted the blueprint and wound the mainspring.",
          targetId: "a-architect"
        },
        {
          id: "s-brass-gears",
          label: "Brass Gears",
          plane: "surface",
          category: "character",
          icon: "gear",
          nx: 0.5,
          ny: 0.28,
          clue: "Countless interlocking toothed wheels turning tirelessly beneath the dial.",
          targetId: "a-laborers"
        },
        {
          id: "s-rust",
          label: "Rust",
          plane: "surface",
          category: "motif",
          icon: "rust",
          nx: 0.83,
          ny: 0.34,
          clue: "Silent, creeping corrosion that binds neglected joints until motion slows.",
          targetId: "a-complacency"
        },
        {
          id: "s-pendulum",
          label: "Pendulum",
          plane: "surface",
          category: "motif",
          icon: "pendulum",
          nx: 0.22,
          ny: 0.73,
          clue: "A measured counterweight swinging evenly to regulate the entire mechanism.",
          targetId: "a-balance-of-power"
        },
        {
          id: "s-midnight-bell",
          label: "Midnight Bell",
          plane: "surface",
          category: "motif",
          icon: "bell",
          nx: 0.52,
          ny: 0.76,
          clue: "Twelve thunderous chimes announcing the end of an old reckoning.",
          targetId: "a-revolution"
        },
        {
          id: "s-dawn",
          label: "Dawn",
          plane: "surface",
          category: "setting",
          icon: "sun",
          nx: 0.81,
          ny: 0.73,
          clue: "First golden light breaking across the tower face as a new cycle begins.",
          targetId: "a-renewal"
        },
        // Allegorical Plane (Bottom)
        {
          id: "a-balance-of-power",
          label: "Balance of Power",
          plane: "allegory",
          category: "motif",
          icon: "scales",
          nx: 0.18,
          ny: 0.34,
          clue: "Institutional equilibrium preventing any single estate from overtaking the rest."
        },
        {
          id: "a-revolution",
          label: "Revolution",
          plane: "allegory",
          category: "motif",
          icon: "spark",
          nx: 0.5,
          ny: 0.28,
          clue: "A decisive historical rupture that tolls the close of an exhausted order."
        },
        {
          id: "a-laborers",
          label: "Laborers",
          plane: "allegory",
          category: "character",
          icon: "hammer",
          nx: 0.82,
          ny: 0.34,
          clue: "The industrious citizenry whose daily toil keeps the civic engine in motion."
        },
        {
          id: "a-renewal",
          label: "Renewal",
          plane: "allegory",
          category: "setting",
          icon: "leaf",
          nx: 0.23,
          ny: 0.74,
          clue: "The rebirth of civic purpose and fresh institutions after upheaval."
        },
        {
          id: "a-architect",
          label: "Architect of Society",
          plane: "allegory",
          category: "character",
          icon: "compass",
          nx: 0.53,
          ny: 0.76,
          clue: "The visionary reformer or founder who designs the framework of public life."
        },
        {
          id: "a-complacency",
          label: "Complacency",
          plane: "allegory",
          category: "motif",
          icon: "chain",
          nx: 0.8,
          ny: 0.73,
          clue: "Quiet civic apathy that slowly stiffens institutions from within."
        }
      ],
      codex: {
        title: "Chronicle of the Great Mechanism",
        subtitle: "Folio III \u2014 Social Allegory of Industry, Equilibrium & Time",
        era: "Industrial-Era Social Treatise",
        epigraph: "\u201CWhen the gears groan beneath neglect, the tower itself prepares to strike twelve.\u201D",
        conceitSummary: "A horological conceit maps industrial society: visionary design (Master Horologist), working engine (Brass Gears), institutional decay (Rust), civic equilibrium (Pendulum), decisive upheaval (Midnight Bell), and rebirth (Dawn).",
        paragraphs: [
          "As manufactories and observatory towers reshaped the nineteenth-century skyline, essayists turned to horology to diagnose the health of nations. The Architect of Society was envisioned as a Master Horologist, drafting intricate escapements meant to harmonize ambition and duty.",
          "Beneath the gilded facade, however, the citadel moves only through its Brass Gears\u2014the Laborers whose interlocking efforts carry the weight of every hour. When the Pendulum of the Balance of Power swings true, the movement endures; yet when the Rust of Complacency creeps into the bearings, tension builds unseen.",
          "At last the Midnight Bell of Revolution resounds across the city, shattering seized cogs so that the mechanism may be recast at Dawn\u2014ushering in an age of civic Renewal."
        ]
      }
    }
  ];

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
  var SoundSystem = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "charting_allegory_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/chamber_bgm.mp3",
        quill: "assets/audio/sfx_quill.wav",
        bloom: "assets/audio/sfx_bloom.wav",
        smudge: "assets/audio/sfx_smudge.wav",
        page: "assets/audio/sfx_page.wav",
        select: "assets/audio/sfx_select.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      void this.audio.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 1200 });
        }
      });
    }
    playSelect() {
      this.audio.playSfx("select", { volume: 0.45, jitter: 0.06 });
    }
    playQuill() {
      this.audio.playSfx("quill", { volume: 0.65, jitter: 0.08 });
    }
    playBloom() {
      this.audio.playSfx("bloom", { volume: 0.65, jitter: 0.04 });
    }
    playSmudge() {
      this.audio.playSfx("smudge", { volume: 0.72, jitter: 0.05 });
    }
    playPage() {
      this.audio.playSfx("page", { volume: 0.55, jitter: 0.05 });
    }
    playVictory() {
      this.audio.playSfx("victory", { volume: 0.72 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/renderer.ts
  function computeLayout(width, height) {
    const compact = height < 480 || width < 760;
    const topHudHeight = compact ? 48 : 58;
    const bottomBarHeight = compact ? 58 : 74;
    const playHeight = Math.max(200, height - topHudHeight - bottomBarHeight);
    const dividerY = topHudHeight + playHeight * 0.5;
    const nodeRadius = Math.max(15, Math.min(24, Math.min(width * 0.028, playHeight * 0.048)));
    const hitRadius = Math.max(nodeRadius + 14, 28);
    return {
      width,
      height,
      topHudHeight,
      bottomBarHeight,
      dividerY,
      surfaceRect: { x: 0, y: topHudHeight, w: width, h: playHeight * 0.5 },
      allegoryRect: { x: 0, y: dividerY, w: width, h: playHeight * 0.5 },
      nodeRadius,
      hitRadius,
      compact
    };
  }
  function getNodePosition(node, layout) {
    const rect = node.plane === "surface" ? layout.surfaceRect : layout.allegoryRect;
    const padX = Math.max(58, Math.min(110, layout.width * 0.085));
    const topPad = node.plane === "surface" ? layout.compact ? 26 : 36 : layout.compact ? 38 : 52;
    const bottomPad = node.plane === "surface" ? layout.compact ? 40 : 54 : layout.compact ? 32 : 42;
    const usableW = Math.max(120, rect.w - padX * 2);
    const usableH = Math.max(54, rect.h - topPad - bottomPad);
    const normX = (node.nx - 0.14) / 0.72;
    const clampedX = Math.max(0, Math.min(1, normX));
    const normY = (node.ny - 0.25) / 0.55;
    const clampedY = Math.max(0, Math.min(1, normY));
    return {
      x: padX + clampedX * usableW,
      y: rect.y + topPad + clampedY * usableH
    };
  }
  function sampleCubicBezier(p0, p1, p2, p3, t) {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;
    return {
      x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
      y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y
    };
  }
  function getRayControlPoints(p0, p3, dividerY) {
    const spanY = Math.abs(p3.y - p0.y);
    const pull = Math.max(55, spanY * 0.44);
    const midX = (p0.x + p3.x) * 0.5;
    const c1 = { x: p0.x + (midX - p0.x) * 0.22, y: Math.min(dividerY + 18, p0.y + pull) };
    const c2 = { x: p3.x + (midX - p3.x) * 0.22, y: Math.max(dividerY - 18, p3.y - pull) };
    return [c1, c2];
  }
  function distanceToRay(px, py, p0, p3, dividerY) {
    const [c1, c2] = getRayControlPoints(p0, p3, dividerY);
    let minDist = Infinity;
    const steps = 24;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const pt = sampleCubicBezier(p0, c1, c2, p3, t);
      const d = Math.hypot(px - pt.x, py - pt.y);
      if (d < minDist) minDist = d;
    }
    return minDist;
  }
  var MapRenderer = class {
    assets = {
      parchment: null,
      blueprint: null,
      compass: null
    };
    setAssets(assets) {
      this.assets = assets;
    }
    render(ctx, layout, state) {
      const { width, height } = layout;
      ctx.save();
      if (state.shakeAmount > 0.01) {
        const sx = Math.sin(state.time * 58) * state.shakeAmount * 5;
        const sy = Math.cos(state.time * 71) * state.shakeAmount * 4;
        ctx.translate(sx, sy);
      }
      this.drawSurfacePlane(ctx, layout, state);
      this.drawAllegoryPlane(ctx, layout, state);
      this.drawHorizonDivider(ctx, layout, state.time);
      for (const stain of state.smudges) {
        this.drawSmudgeStain(ctx, stain);
      }
      const nodePos = /* @__PURE__ */ new Map();
      const nodeById = /* @__PURE__ */ new Map();
      for (const node of state.map.nodes) {
        nodePos.set(node.id, getNodePosition(node, layout));
        nodeById.set(node.id, node);
      }
      for (const ray of state.rays) {
        const p0 = nodePos.get(ray.surfaceId);
        const p3 = nodePos.get(ray.allegoryId);
        if (!p0 || !p3) continue;
        const isHovered = state.hoveredRayId === ray.id && !ray.verified;
        this.drawRay(ctx, p0, p3, layout.dividerY, ray, isHovered, state.time);
      }
      const guideSourceId = state.dragSourceId ?? state.selectedNodeId;
      if (guideSourceId && state.dragPoint) {
        const pStart = nodePos.get(guideSourceId);
        if (pStart) {
          this.drawDraftRay(ctx, pStart, state.dragPoint, layout.dividerY, state.time);
        }
      }
      const verifiedNodeIds = /* @__PURE__ */ new Set();
      const linkedNodeIds = /* @__PURE__ */ new Set();
      for (const r of state.rays) {
        linkedNodeIds.add(r.surfaceId);
        linkedNodeIds.add(r.allegoryId);
        if (r.verified) {
          verifiedNodeIds.add(r.surfaceId);
          verifiedNodeIds.add(r.allegoryId);
        }
      }
      for (const node of state.map.nodes) {
        const pos = nodePos.get(node.id);
        const isSelected = state.selectedNodeId === node.id || state.dragSourceId === node.id;
        const isHovered = state.hoveredNodeId === node.id;
        const isVerified = verifiedNodeIds.has(node.id);
        const isLinked = linkedNodeIds.has(node.id);
        this.drawNode(ctx, node, pos, layout, {
          isSelected,
          isHovered,
          isVerified,
          isLinked,
          time: state.time
        });
      }
      this.drawPetals(ctx, state.petals);
      ctx.fillStyle = "rgba(26, 20, 14, 0.92)";
      ctx.fillRect(0, 0, width, layout.topHudHeight);
      ctx.fillStyle = "rgba(11, 24, 38, 0.95)";
      ctx.fillRect(0, height - layout.bottomBarHeight, width, layout.bottomBarHeight);
      ctx.restore();
    }
    drawSurfacePlane(ctx, layout, state) {
      const r = layout.surfaceRect;
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y, r.w, r.h);
      ctx.clip();
      const grad = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
      grad.addColorStop(0, "#EFE3C6");
      grad.addColorStop(0.55, "#E9D9B5");
      grad.addColorStop(1, "#DEC99D");
      ctx.fillStyle = grad;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      if (this.assets.parchment && this.assets.parchment.complete) {
        ctx.globalAlpha = 0.72;
        this.drawCoverImage(ctx, this.assets.parchment, r.x, r.y, r.w, r.h);
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = "rgba(118, 86, 48, 0.11)";
      ctx.lineWidth = 1;
      for (let row = 0; row < 4; row++) {
        const baseY = r.y + r.h * (0.2 + row * 0.22);
        ctx.beginPath();
        for (let x = 0; x <= r.w; x += 24) {
          const wave = Math.sin(x * 0.012 + state.time * 0.45 + row * 1.6) * 5 + Math.cos(x * 0.025 - state.time * 0.28 + row) * 2.5;
          if (x === 0) ctx.moveTo(x, baseY + wave);
          else ctx.lineTo(x, baseY + wave);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(94, 68, 38, 0.14)";
      ctx.lineWidth = 1;
      const cols = 8;
      for (let i = 1; i < cols; i++) {
        const gx = r.w / cols * i;
        ctx.beginPath();
        ctx.moveTo(gx, r.y);
        ctx.lineTo(gx, r.y + r.h);
        ctx.stroke();
      }
      const rows = 3;
      for (let j = 1; j < rows; j++) {
        const gy = r.y + r.h / rows * j;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(r.w, gy);
        ctx.stroke();
      }
      ctx.font = `600 ${layout.compact ? 10 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = "rgba(72, 49, 24, 0.72)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(state.map.surfacePlaneLabel, 14, r.y + 8);
      const vig = ctx.createLinearGradient(0, r.y + r.h - 24, 0, r.y + r.h);
      vig.addColorStop(0, "rgba(65, 42, 18, 0)");
      vig.addColorStop(1, "rgba(65, 42, 18, 0.18)");
      ctx.fillStyle = vig;
      ctx.fillRect(r.x, r.y + r.h - 24, r.w, 24);
      ctx.restore();
    }
    drawAllegoryPlane(ctx, layout, state) {
      const r = layout.allegoryRect;
      ctx.save();
      ctx.beginPath();
      ctx.rect(r.x, r.y, r.w, r.h);
      ctx.clip();
      const grad = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
      grad.addColorStop(0, "#0D253E");
      grad.addColorStop(0.5, "#113354");
      grad.addColorStop(1, "#0B1F34");
      ctx.fillStyle = grad;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      if (this.assets.blueprint && this.assets.blueprint.complete) {
        ctx.globalAlpha = 0.65;
        this.drawCoverImage(ctx, this.assets.blueprint, r.x, r.y, r.w, r.h);
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = "rgba(130, 204, 240, 0.08)";
      ctx.lineWidth = 1;
      const step = layout.compact ? 36 : 48;
      for (let x = step; x < r.w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, r.y);
        ctx.lineTo(x, r.y + r.h);
        ctx.stroke();
      }
      for (let y = r.y + step; y < r.y + r.h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(r.w, y);
        ctx.stroke();
      }
      const cx = r.w * 0.5;
      const cy = r.y + r.h * 0.52;
      const maxRad = Math.min(r.w * 0.44, r.h * 0.92);
      for (let ring = 1; ring <= 4; ring++) {
        const rad = maxRad / 4 * ring;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.strokeStyle = ring === 4 ? "rgba(148, 220, 255, 0.22)" : "rgba(148, 220, 255, 0.13)";
        ctx.setLineDash(ring % 2 === 0 ? [] : [5, 5]);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(148, 220, 255, 0.10)";
      for (let deg = 0; deg < 360; deg += 30) {
        const radAngle = deg * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(radAngle) * maxRad, cy + Math.sin(radAngle) * maxRad);
        ctx.stroke();
      }
      const sweepAngle = state.time * 0.28 % (Math.PI * 2);
      const sweepGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxRad);
      sweepGrad.addColorStop(0, "rgba(116, 224, 255, 0.02)");
      sweepGrad.addColorStop(1, "rgba(116, 224, 255, 0.12)");
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxRad, sweepAngle - 0.35, sweepAngle);
      ctx.closePath();
      ctx.fillStyle = sweepGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAngle) * maxRad, cy + Math.sin(sweepAngle) * maxRad);
      ctx.strokeStyle = "rgba(140, 232, 255, 0.28)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.font = `600 ${layout.compact ? 10 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = "rgba(162, 220, 248, 0.78)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(state.map.allegoryPlaneLabel, 14, r.y + 8);
      ctx.restore();
    }
    drawHorizonDivider(ctx, layout, time) {
      const y = layout.dividerY;
      const w = layout.width;
      const barGrad = ctx.createLinearGradient(0, y - 4, 0, y + 4);
      barGrad.addColorStop(0, "#5E4222");
      barGrad.addColorStop(0.45, "#C9A255");
      barGrad.addColorStop(0.55, "#E4C77D");
      barGrad.addColorStop(1, "#263B52");
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, y - 3, w, 6);
      ctx.strokeStyle = "rgba(245, 224, 168, 0.45)";
      ctx.lineWidth = 1;
      const tickSpacing = 40;
      for (let x = tickSpacing; x < w; x += tickSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, y - 6);
        ctx.lineTo(x, y + 6);
        ctx.stroke();
      }
      const emblemSize = layout.compact ? 30 : 38;
      if (this.assets.compass && this.assets.compass.complete) {
        ctx.save();
        ctx.translate(w * 0.5, y);
        ctx.rotate(Math.sin(time * 0.35) * 0.08);
        ctx.drawImage(
          this.assets.compass,
          -emblemSize * 0.5,
          -emblemSize * 0.5,
          emblemSize,
          emblemSize
        );
        ctx.restore();
      }
    }
    drawRay(ctx, p0, p3, dividerY, ray, isHovered, time) {
      const [c1, c2] = getRayControlPoints(p0, p3, dividerY);
      ctx.save();
      ctx.lineCap = "round";
      if (ray.verified) {
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
        ctx.strokeStyle = "rgba(90, 212, 162, 0.24)";
        ctx.lineWidth = 11;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
        const lineGrad = ctx.createLinearGradient(p0.x, p0.y, p3.x, p3.y);
        lineGrad.addColorStop(0, "rgba(196, 134, 48, 0.92)");
        lineGrad.addColorStop(0.5, "rgba(116, 219, 174, 0.92)");
        lineGrad.addColorStop(1, "rgba(126, 232, 224, 0.92)");
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        this.drawBotanicalVine(ctx, p0, c1, c2, p3, ray.bloomProgress, time);
      } else {
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
        ctx.strokeStyle = isHovered ? "rgba(244, 152, 92, 0.36)" : "rgba(232, 192, 104, 0.22)";
        ctx.lineWidth = isHovered ? 12 : 9;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
        const pendingGrad = ctx.createLinearGradient(p0.x, p0.y, p3.x, p3.y);
        pendingGrad.addColorStop(0, isHovered ? "#D95D39" : "#B87C2E");
        pendingGrad.addColorStop(0.5, isHovered ? "#F4A261" : "#F3CF7A");
        pendingGrad.addColorStop(1, isHovered ? "#F4A261" : "#8AD8F8");
        ctx.strokeStyle = pendingGrad;
        ctx.lineWidth = isHovered ? 3 : 2.2;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -time * 22;
        ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 0; i < 3; i++) {
          const t = (time * 0.28 + i / 3) % 1;
          const pt = sampleCubicBezier(p0, c1, c2, p3, t);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isHovered ? 3.5 : 2.6, 0, Math.PI * 2);
          ctx.fillStyle = isHovered ? "rgba(255, 198, 134, 0.95)" : "rgba(255, 240, 188, 0.85)";
          ctx.fill();
        }
        if (isHovered) {
          const mid = sampleCubicBezier(p0, c1, c2, p3, 0.5);
          ctx.fillStyle = "rgba(30, 18, 12, 0.88)";
          this.roundRect(ctx, mid.x - 42, mid.y - 12, 84, 24, 12);
          ctx.fill();
          ctx.strokeStyle = "rgba(244, 162, 97, 0.85)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.font = '600 10px "SpaceMono", monospace';
          ctx.fillStyle = "#FCE6C2";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("\xD7 Remove", mid.x, mid.y + 0.5);
        }
      }
      ctx.restore();
    }
    drawBotanicalVine(ctx, p0, c1, c2, p3, progress, time) {
      const stations = [0.22, 0.42, 0.58, 0.78];
      for (let idx = 0; idx < stations.length; idx++) {
        const t = stations[idx];
        const localP = Math.max(0, Math.min(1, (progress - idx * 0.12) * 1.9));
        if (localP <= 0.02) continue;
        const pt = sampleCubicBezier(p0, c1, c2, p3, t);
        const ptNext = sampleCubicBezier(p0, c1, c2, p3, Math.min(1, t + 0.02));
        const angle = Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x);
        const side = idx % 2 === 0 ? 1 : -1;
        const sway = Math.sin(time * 1.8 + idx * 1.5) * 0.08;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(angle + side * (0.68 + sway));
        ctx.scale(localP, localP);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(7, -6, 14, 0);
        ctx.quadraticCurveTo(7, 6, 0, 0);
        ctx.fillStyle = t < 0.5 ? "rgba(56, 128, 86, 0.78)" : "rgba(98, 214, 174, 0.72)";
        ctx.fill();
        ctx.strokeStyle = t < 0.5 ? "rgba(34, 72, 46, 0.85)" : "rgba(182, 248, 224, 0.85)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
        if (idx === 1 || idx === 2) {
          ctx.rotate(-side * 1.35);
          const petals = 5;
          for (let p = 0; p < petals; p++) {
            const a = p / petals * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(
              Math.cos(a) * 4.5,
              Math.sin(a) * 4.5,
              3.2,
              2.1,
              a,
              0,
              Math.PI * 2
            );
            ctx.fillStyle = idx === 1 ? "rgba(226, 108, 72, 0.88)" : "rgba(246, 206, 102, 0.90)";
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = "#FFF6D8";
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawDraftRay(ctx, p0, p3, dividerY, time) {
      const [c1, c2] = getRayControlPoints(p0, p3, dividerY);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
      ctx.strokeStyle = "rgba(248, 214, 120, 0.30)";
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
      ctx.strokeStyle = "rgba(255, 226, 142, 0.92)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -time * 28;
      ctx.stroke();
      ctx.restore();
    }
    drawSmudgeStain(ctx, stain) {
      const ratio = stain.life / stain.maxLife;
      const alpha = Math.min(1, ratio * 1.4) * 0.55;
      if (alpha <= 0.01) return;
      const points = [
        { x: stain.x, y: stain.y, r: 28 },
        { x: (stain.x + stain.x2) * 0.5, y: (stain.y + stain.y2) * 0.5, r: 22 },
        { x: stain.x2, y: stain.y2, r: 28 }
      ];
      ctx.save();
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const grad = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, pt.r);
        grad.addColorStop(0, `rgba(22, 16, 18, ${alpha})`);
        grad.addColorStop(0.55, `rgba(38, 24, 28, ${alpha * 0.72})`);
        grad.addColorStop(1, "rgba(38, 24, 28, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        for (let d = 0; d < 5; d++) {
          const ang = stain.seed + i * 2.1 + d * 1.25;
          const dist = pt.r * (0.55 + d * 17 % 10 * 0.06);
          const dr = 2 + (d + i) % 3 * 1.3;
          ctx.beginPath();
          ctx.arc(pt.x + Math.cos(ang) * dist, pt.y + Math.sin(ang) * dist, dr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(24, 16, 18, ${alpha * 0.85})`;
          ctx.fill();
        }
      }
      ctx.restore();
    }
    drawNode(ctx, node, pos, layout, opts) {
      const r = layout.nodeRadius;
      const isSurface = node.plane === "surface";
      ctx.save();
      ctx.translate(pos.x, pos.y);
      if (opts.isSelected || opts.isHovered) {
        const pulse = 1 + Math.sin(opts.time * 5.2) * 0.08;
        ctx.beginPath();
        ctx.arc(0, 0, (r + 8) * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isSurface ? "rgba(176, 108, 24, 0.75)" : "rgba(126, 224, 255, 0.85)";
        ctx.lineWidth = opts.isSelected ? 2.4 : 1.6;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (opts.isVerified) {
        ctx.beginPath();
        ctx.arc(0, 0, r + 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = isSurface ? "rgba(54, 138, 86, 0.82)" : "rgba(104, 228, 178, 0.86)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 2, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(12, 10, 8, 0.28)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      if (isSurface) {
        const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
        g.addColorStop(0, opts.isVerified ? "#F6F4E1" : "#FDF6E2");
        g.addColorStop(1, opts.isVerified ? "#D2E2C2" : "#DFC797");
        ctx.fillStyle = g;
      } else {
        const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
        g.addColorStop(0, opts.isVerified ? "#1B525A" : "#1D4972");
        g.addColorStop(1, opts.isVerified ? "#10353D" : "#0E2945");
        ctx.fillStyle = g;
      }
      ctx.fill();
      ctx.lineWidth = opts.isSelected ? 2.8 : 2;
      if (opts.isVerified) {
        ctx.strokeStyle = isSurface ? "#2E7D4F" : "#6CE6B4";
      } else if (opts.isSelected) {
        ctx.strokeStyle = isSurface ? "#B54B24" : "#F6D377";
      } else if (opts.isLinked) {
        ctx.strokeStyle = isSurface ? "#A87424" : "#E7C168";
      } else {
        ctx.strokeStyle = isSurface ? "#6D4C2B" : "#7BC9EE";
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
      ctx.strokeStyle = isSurface ? "rgba(109, 76, 43, 0.30)" : "rgba(154, 224, 255, 0.28)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      const iconColor = isSurface ? opts.isVerified ? "#205635" : "#3E2714" : opts.isVerified ? "#9FF5D0" : "#CBEFFF";
      this.drawNodeIcon(ctx, node.icon, r * 0.48, iconColor);
      const fontSize = layout.compact ? 11.5 : 13;
      ctx.font = `700 ${fontSize}px "Spectral", Georgia, serif`;
      const textW = ctx.measureText(node.label).width;
      const platePadX = layout.compact ? 8 : 10;
      const plateW = textW + platePadX * 2;
      const plateH = layout.compact ? 20 : 23;
      const plateY = r + 6;
      this.roundRect(ctx, -plateW * 0.5, plateY, plateW, plateH, 5);
      if (isSurface) {
        ctx.fillStyle = opts.isSelected ? "rgba(66, 36, 16, 0.94)" : "rgba(250, 241, 218, 0.93)";
        ctx.fill();
        ctx.strokeStyle = opts.isVerified ? "#2E7D4F" : opts.isSelected ? "#E3B052" : "rgba(98, 68, 36, 0.65)";
      } else {
        ctx.fillStyle = opts.isSelected ? "rgba(22, 68, 104, 0.96)" : "rgba(10, 29, 49, 0.92)";
        ctx.fill();
        ctx.strokeStyle = opts.isVerified ? "#6CE6B4" : opts.isSelected ? "#F6D377" : "rgba(128, 206, 246, 0.55)";
      }
      ctx.lineWidth = 1.15;
      ctx.stroke();
      ctx.fillStyle = isSurface ? opts.isSelected ? "#FFF4DC" : "#2D1C0E" : "#E8F7FF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.label, 0, plateY + plateH * 0.5 + 0.5);
      ctx.restore();
    }
    drawNodeIcon(ctx, icon, s, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.65;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      switch (icon) {
        case "helm": {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * s * 0.25, Math.sin(a) * s * 0.25);
            ctx.lineTo(Math.cos(a) * s * 0.92, Math.sin(a) * s * 0.92);
            ctx.stroke();
          }
          break;
        }
        case "waves": {
          for (const dy of [-s * 0.28, s * 0.28]) {
            ctx.beginPath();
            ctx.moveTo(-s * 0.85, dy);
            ctx.quadraticCurveTo(-s * 0.42, dy - s * 0.4, 0, dy);
            ctx.quadraticCurveTo(s * 0.42, dy + s * 0.4, s * 0.85, dy);
            ctx.stroke();
          }
          break;
        }
        case "swords": {
          ctx.beginPath();
          ctx.moveTo(-s * 0.7, -s * 0.7);
          ctx.lineTo(s * 0.7, s * 0.7);
          ctx.moveTo(s * 0.7, -s * 0.7);
          ctx.lineTo(-s * 0.7, s * 0.7);
          ctx.stroke();
          break;
        }
        case "compass": {
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.9);
          ctx.lineTo(s * 0.34, 0);
          ctx.lineTo(0, s * 0.9);
          ctx.lineTo(-s * 0.34, 0);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "reef": {
          ctx.beginPath();
          ctx.moveTo(-s * 0.85, s * 0.55);
          ctx.lineTo(-s * 0.35, -s * 0.55);
          ctx.lineTo(0, s * 0.1);
          ctx.lineTo(s * 0.4, -s * 0.35);
          ctx.lineTo(s * 0.85, s * 0.55);
          ctx.stroke();
          break;
        }
        case "anchor": {
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.75);
          ctx.lineTo(0, s * 0.75);
          ctx.moveTo(-s * 0.45, -s * 0.32);
          ctx.lineTo(s * 0.45, -s * 0.32);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, s * 0.25, s * 0.58, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
          break;
        }
        case "crown": {
          ctx.beginPath();
          ctx.moveTo(-s * 0.75, s * 0.45);
          ctx.lineTo(-s * 0.75, -s * 0.35);
          ctx.lineTo(-s * 0.25, s * 0.05);
          ctx.lineTo(0, -s * 0.55);
          ctx.lineTo(s * 0.25, s * 0.05);
          ctx.lineTo(s * 0.75, -s * 0.35);
          ctx.lineTo(s * 0.75, s * 0.45);
          ctx.closePath();
          ctx.stroke();
          break;
        }
        case "scales": {
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.75);
          ctx.lineTo(0, s * 0.75);
          ctx.moveTo(-s * 0.75, -s * 0.35);
          ctx.lineTo(s * 0.75, -s * 0.35);
          ctx.moveTo(-s * 0.4, s * 0.75);
          ctx.lineTo(s * 0.4, s * 0.75);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(-s * 0.65, s * 0.08, s * 0.24, 0, Math.PI);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(s * 0.65, s * 0.08, s * 0.24, 0, Math.PI);
          ctx.stroke();
          break;
        }
        case "storm": {
          ctx.beginPath();
          ctx.moveTo(s * 0.15, -s * 0.8);
          ctx.lineTo(-s * 0.35, 0);
          ctx.lineTo(s * 0.1, 0);
          ctx.lineTo(-s * 0.2, s * 0.8);
          ctx.stroke();
          break;
        }
        case "gear": {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52);
            ctx.lineTo(Math.cos(a) * s * 0.85, Math.sin(a) * s * 0.85);
            ctx.stroke();
          }
          break;
        }
        case "pendulum": {
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.8);
          ctx.lineTo(s * 0.35, s * 0.42);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(s * 0.38, s * 0.54, s * 0.24, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "bell": {
          ctx.beginPath();
          ctx.arc(0, -s * 0.1, s * 0.52, Math.PI, 0);
          ctx.lineTo(s * 0.68, s * 0.48);
          ctx.lineTo(-s * 0.68, s * 0.48);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, s * 0.68, s * 0.14, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "sun": {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.38, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * s * 0.56, Math.sin(a) * s * 0.56);
            ctx.lineTo(Math.cos(a) * s * 0.85, Math.sin(a) * s * 0.85);
            ctx.stroke();
          }
          break;
        }
        case "wall":
        case "pillar": {
          ctx.strokeRect(-s * 0.72, -s * 0.5, s * 1.44, s);
          ctx.beginPath();
          ctx.moveTo(-s * 0.72, 0);
          ctx.lineTo(s * 0.72, 0);
          ctx.moveTo(0, -s * 0.5);
          ctx.lineTo(0, 0);
          ctx.moveTo(-s * 0.35, 0);
          ctx.lineTo(-s * 0.35, s * 0.5);
          ctx.moveTo(s * 0.35, 0);
          ctx.lineTo(s * 0.35, s * 0.5);
          ctx.stroke();
          break;
        }
        case "seed":
        case "leaf":
        case "olive":
        case "wheat": {
          ctx.beginPath();
          ctx.moveTo(-s * 0.55, s * 0.6);
          ctx.quadraticCurveTo(-s * 0.2, -s * 0.55, s * 0.65, -s * 0.6);
          ctx.quadraticCurveTo(s * 0.35, s * 0.45, -s * 0.55, s * 0.6);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-s * 0.55, s * 0.6);
          ctx.lineTo(s * 0.35, -s * 0.3);
          ctx.stroke();
          break;
        }
        case "frost": {
          for (let i = 0; i < 3; i++) {
            const a = i * Math.PI / 3;
            ctx.beginPath();
            ctx.moveTo(-Math.cos(a) * s * 0.8, -Math.sin(a) * s * 0.8);
            ctx.lineTo(Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8);
            ctx.stroke();
          }
          break;
        }
        default: {
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.78);
          ctx.lineTo(s * 0.62, 0);
          ctx.lineTo(0, s * 0.78);
          ctx.lineTo(-s * 0.62, 0);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
      }
      ctx.restore();
    }
    drawPetals(ctx, petals) {
      for (const p of petals) {
        const alpha = Math.max(0, p.life / p.maxLife * p.alpha);
        if (alpha <= 0.01) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.kind === "petal" || p.kind === "leaf") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawCoverImage(ctx, img, x, y, w, h) {
      const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxRatio = w / Math.max(1, h);
      let dw = w;
      let dh = h;
      let dx = x;
      let dy = y;
      if (boxRatio > imgRatio) {
        dh = w / imgRatio;
        dy = y + (h - dh) * 0.5;
      } else {
        dw = h * imgRatio;
        dx = x + (w - dw) * 0.5;
      }
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  };

  // src/game.ts
  var SAVE_KEY = "charting_allegory_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedMapCount: 1,
    completedMaps: {},
    unlockedCodexIds: [],
    currentMapIndex: 0
  };
  var AllegoryGame = class {
    canvas;
    ctx;
    renderer = new MapRenderer();
    sound = new SoundSystem();
    layout;
    screen = "title";
    paused = false;
    time = 0;
    rafId = 0;
    lastFrameMs = 0;
    save = structuredClone(DEFAULT_SAVE);
    currentMapIndex = 0;
    integrity = 100;
    rays = [];
    petals = [];
    smudges = [];
    shakeAmount = 0;
    selectedNodeId = null;
    hoveredNodeId = null;
    hoveredRayId = null;
    dragSourceId = null;
    dragPoint = null;
    pointerDownPos = null;
    didDragMove = false;
    isTouchDevice = false;
    codexOpen = false;
    codexTabIndex = 0;
    mapCompleteOpen = false;
    statusFlash = null;
    onUiChange = null;
    unsubscribeAutoSave = null;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.isTouchDevice = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
      this.layout = computeLayout(window.innerWidth, window.innerHeight);
      this.resize();
      this.bindEvents();
    }
    setUiChangeHandler(cb) {
      this.onUiChange = cb;
    }
    async init(assets) {
      this.renderer.setAssets(assets);
      await Promise.all([this.hydrateSave(), this.sound.preload()]);
      this.unsubscribeAutoSave = registerAutoSave(() => this.save, {
        intervalMs: 12e3,
        key: SAVE_KEY
      });
      this.registerWindowHandle();
      this.notifyUi();
      this.lastFrameMs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      const unlockedCount = Number.isFinite(raw?.unlockedMapCount) ? Math.max(1, Math.min(ALLEGORY_MAPS.length, Number(raw.unlockedMapCount))) : 1;
      const mapIdx = Number.isFinite(raw?.currentMapIndex) ? Math.max(0, Math.min(unlockedCount - 1, Number(raw.currentMapIndex))) : 0;
      this.save = {
        schemaVersion: 1,
        unlockedMapCount: unlockedCount,
        completedMaps: raw?.completedMaps && typeof raw.completedMaps === "object" ? { ...raw.completedMaps } : {},
        unlockedCodexIds: Array.isArray(raw?.unlockedCodexIds) ? [...raw.unlockedCodexIds] : [],
        currentMapIndex: mapIdx
      };
      this.currentMapIndex = mapIdx;
    }
    persistSave() {
      this.save.currentMapIndex = this.currentMapIndex;
      void saveState(SAVE_KEY, this.save);
    }
    get currentMap() {
      return ALLEGORY_MAPS[this.currentMapIndex] ?? ALLEGORY_MAPS[0];
    }
    getSaveData() {
      return this.save;
    }
    getCodexTabIndex() {
      return this.codexTabIndex;
    }
    setCodexTabIndex(idx) {
      this.codexTabIndex = Math.max(0, Math.min(ALLEGORY_MAPS.length - 1, idx));
      this.sound.playPage();
      this.notifyUi();
    }
    getSnapshot() {
      const map = this.currentMap;
      const verifiedCount = this.rays.filter((r) => r.verified).length;
      const pendingCount = this.rays.filter((r) => !r.verified).length;
      const completedMapsCount = Object.values(this.save.completedMaps).filter(
        (m) => m.completed
      ).length;
      return {
        screen: this.screen,
        score: verifiedCount * 100 + completedMapsCount * 600,
        lives: Math.max(1, Math.ceil(this.integrity / 25)),
        mapIndex: this.currentMapIndex,
        mapId: map.id,
        mapTitle: map.title,
        integrity: this.integrity,
        verifiedCount,
        pendingCount,
        totalPairs: map.nodes.filter((n) => n.plane === "surface").length,
        unlockedMaps: this.save.unlockedMapCount,
        unlockedCodex: this.save.unlockedCodexIds.length,
        codexOpen: this.codexOpen,
        mapCompleteOpen: this.mapCompleteOpen,
        muted: this.sound.isMuted(),
        player: {
          selectedNodeId: this.selectedNodeId,
          hoveredNodeId: this.hoveredNodeId,
          completedMapsCount
        }
      };
    }
    getMarginalia() {
      const inspectId = this.hoveredNodeId ?? this.selectedNodeId;
      if (inspectId) {
        const node = this.currentMap.nodes.find((n) => n.id === inspectId);
        if (node) {
          return {
            planeLabel: node.plane === "surface" ? "SURFACE" : "ALLEGORY",
            category: node.category.toUpperCase(),
            title: node.label,
            clue: node.clue,
            tone: node.plane === "surface" ? "surface" : "allegory"
          };
        }
      }
      if (this.statusFlash && this.time < this.statusFlash.until) {
        return {
          planeLabel: "VERIFICATION",
          category: this.statusFlash.tone === "success" ? "CONSISTENT" : "DISSONANCE",
          title: this.currentMap.title,
          clue: this.statusFlash.text,
          tone: this.statusFlash.tone
        };
      }
      const verb = this.isTouchDevice ? "Tap or drag" : "Click or drag";
      const removeVerb = this.isTouchDevice ? "Tap" : "Click";
      return {
        planeLabel: "MARGINALIA",
        category: "GUIDE",
        title: this.currentMap.title,
        clue: `${verb} a Surface node to its Allegorical counterpart. ${removeVerb} an unverified ray to remove it, then Verify Links.`,
        tone: "neutral"
      };
    }
    startGame() {
      this.sound.unlockAndStartBgm();
      this.sound.playPage();
      this.screen = "playing";
      this.codexOpen = false;
      this.mapCompleteOpen = false;
      this.notifyUi();
    }
    selectMap(index) {
      if (index < 0 || index >= ALLEGORY_MAPS.length) return;
      if (index >= this.save.unlockedMapCount) return;
      this.sound.unlockAndStartBgm();
      this.sound.playPage();
      this.currentMapIndex = index;
      this.resetCurrentMap();
      this.persistSave();
      this.notifyUi();
    }
    resetCurrentMap() {
      this.rays = [];
      this.petals = [];
      this.smudges = [];
      this.integrity = 100;
      this.selectedNodeId = null;
      this.hoveredNodeId = null;
      this.hoveredRayId = null;
      this.dragSourceId = null;
      this.dragPoint = null;
      this.mapCompleteOpen = false;
      this.statusFlash = null;
      this.notifyUi();
    }
    clearUnverifiedRays() {
      const before = this.rays.length;
      this.rays = this.rays.filter((r) => r.verified);
      if (this.rays.length !== before) {
        this.sound.playPage();
        this.selectedNodeId = null;
        this.notifyUi();
      }
    }
    openCodex(tabIndex) {
      this.sound.unlockAndStartBgm();
      this.sound.playPage();
      if (typeof tabIndex === "number") {
        this.codexTabIndex = Math.max(0, Math.min(ALLEGORY_MAPS.length - 1, tabIndex));
      } else {
        this.codexTabIndex = this.currentMapIndex;
      }
      this.codexOpen = true;
      this.mapCompleteOpen = false;
      this.notifyUi();
    }
    closeCodex() {
      if (!this.codexOpen) return;
      this.sound.playPage();
      this.codexOpen = false;
      this.notifyUi();
    }
    closeMapComplete() {
      this.mapCompleteOpen = false;
      this.notifyUi();
    }
    toggleMute() {
      this.sound.toggleMute();
      this.notifyUi();
    }
    linkNodes(idA, idB) {
      const nodeA = this.currentMap.nodes.find((n) => n.id === idA);
      const nodeB = this.currentMap.nodes.find((n) => n.id === idB);
      if (!nodeA || !nodeB || nodeA.plane === nodeB.plane) return false;
      const surfaceNode = nodeA.plane === "surface" ? nodeA : nodeB;
      const allegoryNode = nodeA.plane === "allegory" ? nodeA : nodeB;
      const alreadyVerified = this.rays.some(
        (r) => r.verified && (r.surfaceId === surfaceNode.id || r.allegoryId === allegoryNode.id)
      );
      if (alreadyVerified) return false;
      this.rays = this.rays.filter(
        (r) => r.verified || r.surfaceId !== surfaceNode.id && r.allegoryId !== allegoryNode.id
      );
      this.rays.push({
        id: `${surfaceNode.id}__${allegoryNode.id}`,
        surfaceId: surfaceNode.id,
        allegoryId: allegoryNode.id,
        verified: false,
        bloomProgress: 0,
        createdAt: this.time
      });
      this.sound.playQuill();
      navigator.vibrate?.(12);
      this.notifyUi();
      return true;
    }
    verifyLinks() {
      if (this.screen !== "playing") return;
      const pending = this.rays.filter((r) => !r.verified);
      if (pending.length === 0) return;
      this.sound.unlockAndStartBgm();
      let correctCount = 0;
      let wrongCount = 0;
      const keptRays = [];
      for (const ray of this.rays) {
        if (ray.verified) {
          keptRays.push(ray);
          continue;
        }
        const surfaceNode = this.currentMap.nodes.find((n) => n.id === ray.surfaceId);
        const allegoryNode = this.currentMap.nodes.find((n) => n.id === ray.allegoryId);
        if (!surfaceNode || !allegoryNode) continue;
        const p0 = getNodePosition(surfaceNode, this.layout);
        const p3 = getNodePosition(allegoryNode, this.layout);
        if (surfaceNode.targetId === allegoryNode.id) {
          ray.verified = true;
          ray.bloomProgress = 0.01;
          keptRays.push(ray);
          correctCount++;
          this.spawnBloomBurst(p0, p3);
        } else {
          wrongCount++;
          this.smudges.push({
            x: p0.x,
            y: p0.y,
            x2: p3.x,
            y2: p3.y,
            life: 2.3,
            maxLife: 2.3,
            seed: this.time * 3.7 + wrongCount * 1.9
          });
        }
      }
      this.rays = keptRays;
      this.selectedNodeId = null;
      if (wrongCount > 0) {
        this.integrity = Math.max(25, this.integrity - wrongCount * 12);
        this.shakeAmount = Math.min(1, 0.45 + wrongCount * 0.2);
        this.sound.playSmudge();
        navigator.vibrate?.([20, 30, 20]);
      }
      if (correctCount > 0) {
        this.sound.playBloom();
      }
      if (correctCount > 0 && wrongCount === 0) {
        this.statusFlash = {
          text: `${correctCount} allegorical link${correctCount > 1 ? "s" : ""} verified! The extended metaphor holds true.`,
          tone: "success",
          until: this.time + 4.2
        };
      } else if (wrongCount > 0 && correctCount === 0) {
        this.statusFlash = {
          text: `${wrongCount} inconsistent link${wrongCount > 1 ? "s" : ""} smudged. Inspect the marginalia clues and re-chart.`,
          tone: "error",
          until: this.time + 4.8
        };
      } else if (correctCount > 0 && wrongCount > 0) {
        this.statusFlash = {
          text: `${correctCount} link${correctCount > 1 ? "s" : ""} bloomed; ${wrongCount} smudged and cleared for re-mapping.`,
          tone: "error",
          until: this.time + 4.8
        };
      }
      const totalPairs = this.currentMap.nodes.filter((n) => n.plane === "surface").length;
      const totalVerified = this.rays.filter((r) => r.verified).length;
      if (totalVerified >= totalPairs) {
        this.handleMapComplete();
      }
      this.notifyUi();
    }
    handleMapComplete() {
      const map = this.currentMap;
      const prev = this.save.completedMaps[map.id];
      this.save.completedMaps[map.id] = {
        completed: true,
        bestIntegrity: Math.max(prev?.bestIntegrity ?? 0, this.integrity)
      };
      if (!this.save.unlockedCodexIds.includes(map.id)) {
        this.save.unlockedCodexIds.push(map.id);
      }
      if (this.save.unlockedMapCount < Math.min(ALLEGORY_MAPS.length, map.index + 2)) {
        this.save.unlockedMapCount = Math.min(ALLEGORY_MAPS.length, map.index + 2);
      }
      this.persistSave();
      this.sound.playVictory();
      this.mapCompleteOpen = true;
      this.notifyUi();
    }
    spawnBloomBurst(p0, p3) {
      const [c1, c2] = getRayControlPoints(p0, p3, this.layout.dividerY);
      const colors = ["#E26C48", "#F4C963", "#58C496", "#FFF3CE", "#7ADCF2"];
      for (let i = 0; i < 24; i++) {
        const t = (i + 0.5) / 24;
        const pt = sampleCubicBezier(p0, c1, c2, p3, t);
        const ang = i * 2.39996 % (Math.PI * 2);
        const spd = 18 + i % 5 * 14;
        this.petals.push({
          x: pt.x,
          y: pt.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 8,
          angle: ang,
          vAngle: (i % 2 === 0 ? 1 : -1) * 2.2,
          size: 3.5 + i % 4 * 1.3,
          color: colors[i % colors.length],
          alpha: 0.95,
          life: 0.9 + i % 4 * 0.25,
          maxLife: 1.5,
          kind: i % 3 === 0 ? "leaf" : i % 3 === 1 ? "petal" : "spark"
        });
      }
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.update(dt);
        remaining -= dt;
      }
      this.renderFrame();
    }
    update(dt) {
      this.time += dt;
      if (this.shakeAmount > 0) {
        this.shakeAmount = Math.max(0, this.shakeAmount - dt * 2.6);
      }
      for (const ray of this.rays) {
        if (ray.verified && ray.bloomProgress < 1) {
          ray.bloomProgress = Math.min(1, ray.bloomProgress + dt * 1.35);
        }
      }
      for (let i = this.petals.length - 1; i >= 0; i--) {
        const p = this.petals[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.petals.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 10 * dt;
        p.angle += p.vAngle * dt;
      }
      for (let i = this.smudges.length - 1; i >= 0; i--) {
        this.smudges[i].life -= dt;
        if (this.smudges[i].life <= 0) {
          this.smudges.splice(i, 1);
        }
      }
    }
    renderFrame() {
      this.renderer.render(this.ctx, this.layout, {
        map: this.currentMap,
        time: this.time,
        rays: this.rays,
        petals: this.petals,
        smudges: this.smudges,
        selectedNodeId: this.selectedNodeId,
        hoveredNodeId: this.hoveredNodeId,
        hoveredRayId: this.hoveredRayId,
        dragPoint: this.dragPoint,
        dragSourceId: this.dragSourceId,
        shakeAmount: this.shakeAmount
      });
    }
    loop = (nowMs) => {
      const dt = Math.min(0.05, Math.max(1e-3, (nowMs - this.lastFrameMs) / 1e3));
      this.lastFrameMs = nowMs;
      if (!this.paused) {
        this.update(dt);
      }
      this.renderFrame();
      this.rafId = requestAnimationFrame(this.loop);
    };
    hitTestNode(x, y) {
      let best = null;
      let bestDist = this.layout.hitRadius;
      for (const node of this.currentMap.nodes) {
        const pos = getNodePosition(node, this.layout);
        const d = Math.hypot(x - pos.x, y - pos.y);
        if (d <= bestDist) {
          bestDist = d;
          best = node;
        }
      }
      return best;
    }
    hitTestUnverifiedRay(x, y) {
      let best = null;
      let bestDist = 18;
      for (const ray of this.rays) {
        if (ray.verified) continue;
        const sNode = this.currentMap.nodes.find((n) => n.id === ray.surfaceId);
        const aNode = this.currentMap.nodes.find((n) => n.id === ray.allegoryId);
        if (!sNode || !aNode) continue;
        const p0 = getNodePosition(sNode, this.layout);
        const p3 = getNodePosition(aNode, this.layout);
        const d = distanceToRay(x, y, p0, p3, this.layout.dividerY);
        if (d <= bestDist) {
          bestDist = d;
          best = ray;
        }
      }
      return best;
    }
    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
    isNodeVerified(nodeId) {
      return this.rays.some(
        (r) => r.verified && (r.surfaceId === nodeId || r.allegoryId === nodeId)
      );
    }
    handlePointerDown = (e) => {
      if (this.screen !== "playing" || this.codexOpen || this.mapCompleteOpen) return;
      if (e.pointerType === "touch") this.isTouchDevice = true;
      this.sound.unlockAndStartBgm();
      const pt = this.getCanvasPoint(e);
      this.pointerDownPos = pt;
      this.didDragMove = false;
      const hitNode = this.hitTestNode(pt.x, pt.y);
      if (hitNode) {
        if (!this.isNodeVerified(hitNode.id)) {
          this.dragSourceId = hitNode.id;
          this.dragPoint = pt;
        }
        this.hoveredNodeId = hitNode.id;
        this.notifyUi();
        return;
      }
      const hitRay = this.hitTestUnverifiedRay(pt.x, pt.y);
      if (hitRay) {
        this.rays = this.rays.filter((r) => r.id !== hitRay.id);
        this.hoveredRayId = null;
        this.sound.playPage();
        this.notifyUi();
        return;
      }
      if (this.selectedNodeId) {
        this.selectedNodeId = null;
        this.notifyUi();
      }
    };
    handlePointerMove = (e) => {
      if (this.screen !== "playing" || this.codexOpen || this.mapCompleteOpen) return;
      const pt = this.getCanvasPoint(e);
      if (this.dragSourceId && this.pointerDownPos) {
        if (Math.hypot(pt.x - this.pointerDownPos.x, pt.y - this.pointerDownPos.y) > 8) {
          this.didDragMove = true;
        }
        this.dragPoint = pt;
      } else if (this.selectedNodeId && e.pointerType === "mouse") {
        this.dragPoint = pt;
      } else {
        this.dragPoint = null;
      }
      const hitNode = this.hitTestNode(pt.x, pt.y);
      const prevHoverNode = this.hoveredNodeId;
      this.hoveredNodeId = hitNode?.id ?? null;
      const hitRay = hitNode ? null : this.hitTestUnverifiedRay(pt.x, pt.y);
      this.hoveredRayId = hitRay?.id ?? null;
      this.canvas.style.cursor = hitNode || hitRay ? "pointer" : this.dragSourceId ? "crosshair" : "default";
      if (prevHoverNode !== this.hoveredNodeId) {
        this.notifyUi();
      }
    };
    handlePointerUp = (e) => {
      if (this.screen !== "playing" || this.codexOpen || this.mapCompleteOpen) return;
      const pt = this.getCanvasPoint(e);
      const hitNode = this.hitTestNode(pt.x, pt.y);
      if (this.dragSourceId && this.didDragMove) {
        if (hitNode && hitNode.id !== this.dragSourceId) {
          this.linkNodes(this.dragSourceId, hitNode.id);
        }
        this.dragSourceId = null;
        this.dragPoint = null;
        this.selectedNodeId = null;
        this.pointerDownPos = null;
        this.notifyUi();
        return;
      }
      this.dragSourceId = null;
      this.pointerDownPos = null;
      if (!hitNode) {
        this.dragPoint = null;
        return;
      }
      if (this.isNodeVerified(hitNode.id)) {
        this.sound.playSelect();
        this.selectedNodeId = hitNode.id;
        this.dragPoint = null;
        this.notifyUi();
        return;
      }
      if (!this.selectedNodeId) {
        this.selectedNodeId = hitNode.id;
        this.sound.playSelect();
        this.notifyUi();
        return;
      }
      if (this.selectedNodeId === hitNode.id) {
        this.selectedNodeId = null;
        this.dragPoint = null;
        this.notifyUi();
        return;
      }
      const prevNode = this.currentMap.nodes.find((n) => n.id === this.selectedNodeId);
      if (prevNode && prevNode.plane !== hitNode.plane && !this.isNodeVerified(prevNode.id)) {
        this.linkNodes(prevNode.id, hitNode.id);
        this.selectedNodeId = null;
        this.dragPoint = null;
      } else {
        this.selectedNodeId = hitNode.id;
        this.sound.playSelect();
      }
      this.notifyUi();
    };
    handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (this.codexOpen) {
          this.closeCodex();
        } else if (this.mapCompleteOpen) {
          this.closeMapComplete();
        } else if (this.selectedNodeId) {
          this.selectedNodeId = null;
          this.dragPoint = null;
          this.notifyUi();
        }
        return;
      }
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== "playing") return;
      if ((e.key === "Enter" || e.key === " ") && !this.codexOpen && !this.mapCompleteOpen) {
        e.preventDefault();
        this.verifyLinks();
      } else if (e.key.toLowerCase() === "c") {
        if (this.codexOpen) this.closeCodex();
        else this.openCodex();
      } else if (e.key.toLowerCase() === "m") {
        this.toggleMute();
      } else if (e.key === "1" || e.key === "2" || e.key === "3") {
        const idx = Number(e.key) - 1;
        if (idx < this.save.unlockedMapCount) {
          this.selectMap(idx);
        }
      }
    };
    resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.layout = computeLayout(w, h);
    };
    bindEvents() {
      this.canvas.addEventListener("pointerdown", this.handlePointerDown);
      window.addEventListener("pointermove", this.handlePointerMove);
      window.addEventListener("pointerup", this.handlePointerUp);
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("resize", this.resize);
    }
    notifyUi() {
      this.onUiChange?.();
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          self.sim(seconds);
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startGame();
        },
        selectMap(index) {
          self.selectMap(index);
        },
        verifyLinks() {
          self.verifyLinks();
        },
        linkNodes(surfaceId, allegoryId) {
          return self.linkNodes(surfaceId, allegoryId);
        },
        openCodex(mapIndex) {
          self.openCodex(mapIndex);
        },
        closeCodex() {
          self.closeCodex();
        }
      };
      window.game = handle;
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
      window.removeEventListener("pointermove", this.handlePointerMove);
      window.removeEventListener("pointerup", this.handlePointerUp);
      window.removeEventListener("keydown", this.handleKeyDown);
      window.removeEventListener("resize", this.resize);
    }
  };

  // src/ui.ts
  var GameUI = class {
    game;
    titleOverlay;
    startBtn;
    hudRoot;
    mapTabsEl;
    integrityValueEl;
    integrityFillEl;
    linksCounterEl;
    codexBtn;
    codexCountEl;
    muteBtn;
    marginaliaBadgeEl;
    marginaliaTitleEl;
    marginaliaClueEl;
    verifyBtn;
    clearBtn;
    codexModal;
    codexTabsEl;
    codexBodyEl;
    codexCloseBtn;
    completeModal;
    completeTitleEl;
    completeRankEl;
    completeIntegrityEl;
    completeUnlockEl;
    completeCodexBtn;
    completeNextBtn;
    constructor(game) {
      this.game = game;
      this.titleOverlay = this.req("title-overlay");
      this.startBtn = this.req("btn-start");
      this.hudRoot = this.req("hud-root");
      this.mapTabsEl = this.req("map-tabs");
      this.integrityValueEl = this.req("integrity-value");
      this.integrityFillEl = this.req("integrity-fill");
      this.linksCounterEl = this.req("links-counter");
      this.codexBtn = this.req("btn-codex");
      this.codexCountEl = this.req("codex-count");
      this.muteBtn = this.req("btn-mute");
      this.marginaliaBadgeEl = this.req("marginalia-badge");
      this.marginaliaTitleEl = this.req("marginalia-title");
      this.marginaliaClueEl = this.req("marginalia-clue");
      this.verifyBtn = this.req("btn-verify");
      this.clearBtn = this.req("btn-clear");
      this.codexModal = this.req("codex-modal");
      this.codexTabsEl = this.req("codex-tabs");
      this.codexBodyEl = this.req("codex-body");
      this.codexCloseBtn = this.req("btn-codex-close");
      this.completeModal = this.req("complete-modal");
      this.completeTitleEl = this.req("complete-title");
      this.completeRankEl = this.req("complete-rank");
      this.completeIntegrityEl = this.req("complete-integrity");
      this.completeUnlockEl = this.req("complete-unlock");
      this.completeCodexBtn = this.req("btn-complete-codex");
      this.completeNextBtn = this.req("btn-complete-next");
      this.bindEvents();
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required UI element #${id}`);
      return el;
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => this.game.startGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.game.startGame();
        }
      });
      this.codexBtn.addEventListener("click", () => this.game.openCodex());
      this.muteBtn.addEventListener("click", () => this.game.toggleMute());
      this.verifyBtn.addEventListener("click", () => this.game.verifyLinks());
      this.clearBtn.addEventListener("click", () => this.game.clearUnverifiedRays());
      this.codexCloseBtn.addEventListener("click", () => this.game.closeCodex());
      this.codexModal.addEventListener("click", (e) => {
        if (e.target === this.codexModal) this.game.closeCodex();
      });
      this.completeCodexBtn.addEventListener("click", () => {
        this.game.openCodex(this.game.getSnapshot().mapIndex);
      });
      this.completeNextBtn.addEventListener("click", () => {
        const snap = this.game.getSnapshot();
        if (snap.mapIndex + 1 < ALLEGORY_MAPS.length) {
          this.game.selectMap(snap.mapIndex + 1);
        } else {
          this.game.resetCurrentMap();
        }
      });
    }
    sync() {
      const snap = this.game.getSnapshot();
      const save = this.game.getSaveData();
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.hudRoot.classList.toggle("hidden", snap.screen === "title");
      this.mapTabsEl.innerHTML = "";
      for (const map of ALLEGORY_MAPS) {
        const unlocked = map.index < save.unlockedMapCount;
        const completed = Boolean(save.completedMaps[map.id]?.completed);
        const active = map.index === snap.mapIndex;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `map-pill${active ? " active" : ""}${unlocked ? "" : " locked"}${completed ? " completed" : ""}`;
        btn.disabled = !unlocked;
        btn.textContent = completed ? `\u2713 ${map.shortTitle}` : unlocked ? map.shortTitle : `\u{1F512} ${map.shortTitle}`;
        btn.title = unlocked ? map.title : `Complete the previous map to unlock ${map.title}`;
        btn.addEventListener("click", () => this.game.selectMap(map.index));
        this.mapTabsEl.appendChild(btn);
      }
      this.integrityValueEl.textContent = `${snap.integrity}%`;
      this.integrityFillEl.style.width = `${snap.integrity}%`;
      this.integrityFillEl.classList.toggle("warn", snap.integrity < 75 && snap.integrity >= 50);
      this.integrityFillEl.classList.toggle("low", snap.integrity < 50);
      this.linksCounterEl.textContent = `${snap.verifiedCount}/${snap.totalPairs}`;
      this.codexCountEl.textContent = `${snap.unlockedCodex}/${ALLEGORY_MAPS.length}`;
      this.muteBtn.textContent = snap.muted ? "Muted" : "Audio";
      this.muteBtn.setAttribute("aria-label", snap.muted ? "Unmute audio" : "Mute audio");
      const marg = this.game.getMarginalia();
      this.marginaliaBadgeEl.textContent = `${marg.planeLabel} \xB7 ${marg.category}`;
      this.marginaliaBadgeEl.className = `marginalia-badge tone-${marg.tone}`;
      this.marginaliaTitleEl.textContent = marg.title;
      this.marginaliaClueEl.textContent = marg.clue;
      this.verifyBtn.disabled = snap.pendingCount === 0;
      this.verifyBtn.textContent = snap.pendingCount > 0 ? `Verify Links (${snap.pendingCount})` : "Verify Links";
      this.clearBtn.disabled = snap.pendingCount === 0;
      this.codexModal.classList.toggle("hidden", !snap.codexOpen);
      if (snap.codexOpen) {
        this.renderCodex();
      }
      this.completeModal.classList.toggle("hidden", !snap.mapCompleteOpen);
      if (snap.mapCompleteOpen) {
        const map = this.game.currentMap;
        this.completeTitleEl.textContent = `${map.title} \u2014 Charted`;
        const rank = snap.integrity >= 95 ? "Master Cartographer" : snap.integrity >= 75 ? "Royal Cartographer" : "Apprentice Scribe";
        this.completeRankEl.textContent = rank;
        this.completeIntegrityEl.textContent = `${snap.integrity}% Conceit Integrity`;
        this.completeUnlockEl.textContent = `Unlocked Source Text: \u201C${map.codex.title}\u201D`;
        this.completeNextBtn.textContent = snap.mapIndex + 1 < ALLEGORY_MAPS.length ? "Next Map \u2192" : "Replay Map";
      }
    }
    renderCodex() {
      const save = this.game.getSaveData();
      const activeTab = this.game.getCodexTabIndex();
      this.codexTabsEl.innerHTML = "";
      for (const map2 of ALLEGORY_MAPS) {
        const unlocked2 = save.unlockedCodexIds.includes(map2.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `codex-tab${map2.index === activeTab ? " active" : ""}`;
        btn.textContent = unlocked2 ? map2.shortTitle : `\u{1F512} ${map2.shortTitle}`;
        btn.addEventListener("click", () => this.game.setCodexTabIndex(map2.index));
        this.codexTabsEl.appendChild(btn);
      }
      const map = ALLEGORY_MAPS[activeTab] ?? ALLEGORY_MAPS[0];
      const unlocked = save.unlockedCodexIds.includes(map.id);
      if (!unlocked) {
        this.codexBodyEl.innerHTML = `
        <div class="codex-locked">
          <div class="codex-wax-seal">SEALED FOLIO</div>
          <h3>${map.title}</h3>
          <p>Complete all allegorical correspondences in <strong>${map.title}</strong> to unseal its historical source text and comparative treatise.</p>
        </div>
      `;
        return;
      }
      const pairsHtml = map.nodes.filter((n) => n.plane === "surface").map((s) => {
        const target = map.nodes.find((a) => a.id === s.targetId);
        return `<li><span class="pair-surface">${s.label}</span><span class="pair-arrow">\u2194</span><span class="pair-allegory">${target?.label ?? ""}</span></li>`;
      }).join("");
      const paragraphsHtml = map.codex.paragraphs.map((p) => `<p>${p}</p>`).join("");
      this.codexBodyEl.innerHTML = `
      <div class="codex-era">${map.codex.era}</div>
      <h3 class="codex-entry-title">${map.codex.title}</h3>
      <div class="codex-entry-subtitle">${map.codex.subtitle}</div>
      <blockquote class="codex-epigraph">${map.codex.epigraph}</blockquote>
      <div class="codex-prose">${paragraphsHtml}</div>
      <div class="codex-summary">
        <strong>Extended Metaphor Synthesis:</strong> ${map.codex.conceitSummary}
      </div>
      <div class="codex-pairs-heading">Verified Allegorical Correspondences</div>
      <ul class="codex-pairs">${pairsHtml}</ul>
    `;
    }
  };

  // src/main.ts
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  async function bootstrap() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      throw new Error("Missing #game-canvas element");
    }
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const [parchment, blueprint, compass] = await Promise.all([
      loadImage("assets/backgrounds/parchment_top.png"),
      loadImage("assets/backgrounds/blueprint_bottom.png"),
      loadImage("assets/sprites/compass_seal.png")
    ]);
    const assets = { parchment, blueprint, compass };
    const game = new AllegoryGame(canvas);
    const ui = new GameUI(game);
    game.setUiChangeHandler(() => ui.sync());
    await game.init(assets);
    ui.sync();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9tYXBzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvZ2FtZS50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQWxsZWdvcnlNYXBEZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBTExFR09SWV9NQVBTOiBBbGxlZ29yeU1hcERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdzaGlwLWluLXRlbXBlc3QnLFxuICAgIGluZGV4OiAwLFxuICAgIHNob3J0VGl0bGU6ICdJLiBUZW1wZXN0JyxcbiAgICB0aXRsZTogJ1RoZSBTaGlwIGluIHRoZSBUZW1wZXN0JyxcbiAgICBzdWJ0aXRsZTogJ1BvbGl0aWNhbCBBbGxlZ29yeSBvZiBHb3Zlcm5hbmNlJyxcbiAgICBjb25jZWl0VGhlbWU6ICdUaGUgVmVzc2VsIG9mIFN0YXRlIG5hdmlnYXRpbmcgY2l2aWMgY3Jpc2lzJyxcbiAgICBzdXJmYWNlUGxhbmVMYWJlbDogJ1NVUkZBQ0UgU1RPUlkgXHUyMDE0IE1BUklUSU1FIFZPWUFHRScsXG4gICAgYWxsZWdvcnlQbGFuZUxhYmVsOiAnQUxMRUdPUklDQUwgUExBTkUgXHUyMDE0IENJVklDIEdPVkVSTkFOQ0UnLFxuICAgIG5vZGVzOiBbXG4gICAgICAvLyBTdXJmYWNlIFBsYW5lIChUb3ApXG4gICAgICB7XG4gICAgICAgIGlkOiAncy1jYXB0YWluJyxcbiAgICAgICAgbGFiZWw6ICdDYXB0YWluJyxcbiAgICAgICAgcGxhbmU6ICdzdXJmYWNlJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjaGFyYWN0ZXInLFxuICAgICAgICBpY29uOiAnaGVsbScsXG4gICAgICAgIG54OiAwLjE3LFxuICAgICAgICBueTogMC4zNCxcbiAgICAgICAgY2x1ZTogJ1N0YW5kcyBhbG9uZSBhdCB0aGUgaGVsbSwgcmVzcG9uc2libGUgZm9yIHN0ZWVyaW5nIHRoZSB2ZXNzZWwgdGhyb3VnaCBwZXJpbC4nLFxuICAgICAgICB0YXJnZXRJZDogJ2EtaGVhZC1vZi1zdGF0ZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Mtc3Rvcm15LXNlYScsXG4gICAgICAgIGxhYmVsOiAnU3Rvcm15IFNlYScsXG4gICAgICAgIHBsYW5lOiAnc3VyZmFjZScsXG4gICAgICAgIGNhdGVnb3J5OiAnc2V0dGluZycsXG4gICAgICAgIGljb246ICd3YXZlcycsXG4gICAgICAgIG54OiAwLjUwLFxuICAgICAgICBueTogMC4yOCxcbiAgICAgICAgY2x1ZTogJ1Zpb2xlbnQsIGNodXJuaW5nIHN3ZWxscyB0aGF0IHRocmVhdGVuIHRvIGNhcHNpemUgdGhlIHNoaXAgZnJvbSBldmVyeSBzaWRlLicsXG4gICAgICAgIHRhcmdldElkOiAnYS1jaXZpbC11bnJlc3QnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzLW11dGlub3VzLWNyZXcnLFxuICAgICAgICBsYWJlbDogJ011dGlub3VzIENyZXcnLFxuICAgICAgICBwbGFuZTogJ3N1cmZhY2UnLFxuICAgICAgICBjYXRlZ29yeTogJ2NoYXJhY3RlcicsXG4gICAgICAgIGljb246ICdzd29yZHMnLFxuICAgICAgICBueDogMC44MyxcbiAgICAgICAgbnk6IDAuMzQsXG4gICAgICAgIGNsdWU6ICdRdWFycmVsc29tZSBkZWNraGFuZHMgd2hvIGRlZnkgY29tbWFuZCB0byBzZWl6ZSBjb250cm9sIG9mIHRoZSB3aGVlbC4nLFxuICAgICAgICB0YXJnZXRJZDogJ2Etcml2YWwtZmFjdGlvbnMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzLWNvbXBhc3MnLFxuICAgICAgICBsYWJlbDogJ0NvbXBhc3MnLFxuICAgICAgICBwbGFuZTogJ3N1cmZhY2UnLFxuICAgICAgICBjYXRlZ29yeTogJ21vdGlmJyxcbiAgICAgICAgaWNvbjogJ2NvbXBhc3MnLFxuICAgICAgICBueDogMC4yNCxcbiAgICAgICAgbnk6IDAuNzIsXG4gICAgICAgIGNsdWU6ICdBbiB1bndhdmVyaW5nIG5lZWRsZSBob2xkaW5nIHRydWUgbm9ydGggZXZlbiB3aGVuIHRoZSBza3kgaXMgb2JzY3VyZWQuJyxcbiAgICAgICAgdGFyZ2V0SWQ6ICdhLWNvbnN0aXR1dGlvbmFsLWxhdycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MtaGlkZGVuLXJlZWZzJyxcbiAgICAgICAgbGFiZWw6ICdIaWRkZW4gUmVlZnMnLFxuICAgICAgICBwbGFuZTogJ3N1cmZhY2UnLFxuICAgICAgICBjYXRlZ29yeTogJ3NldHRpbmcnLFxuICAgICAgICBpY29uOiAncmVlZicsXG4gICAgICAgIG54OiAwLjU1LFxuICAgICAgICBueTogMC43NSxcbiAgICAgICAgY2x1ZTogJ0phZ2dlZCBzaG9hbHMgY29uY2VhbGVkIGJlbmVhdGggY2FsbS1sb29raW5nIHdhdGVyLCByZWFkeSB0byB0ZWFyIHRoZSBodWxsLicsXG4gICAgICAgIHRhcmdldElkOiAnYS1wb2xpdGljYWwtdHJhcHMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzLXNhZmUtaGFyYm9yJyxcbiAgICAgICAgbGFiZWw6ICdTYWZlIEhhcmJvcicsXG4gICAgICAgIHBsYW5lOiAnc3VyZmFjZScsXG4gICAgICAgIGNhdGVnb3J5OiAnc2V0dGluZycsXG4gICAgICAgIGljb246ICdhbmNob3InLFxuICAgICAgICBueDogMC44MCxcbiAgICAgICAgbnk6IDAuNzIsXG4gICAgICAgIGNsdWU6ICdTaGVsdGVyZWQgYW5jaG9yYWdlIHdoZXJlIHRoZSBiYXR0ZXJlZCBzaGlwIG1heSBmaW5hbGx5IGRyb3AgYW5jaG9yIGluIGNhbG0uJyxcbiAgICAgICAgdGFyZ2V0SWQ6ICdhLWNpdmljLXBlYWNlJyxcbiAgICAgIH0sXG5cbiAgICAgIC8vIEFsbGVnb3JpY2FsIFBsYW5lIChCb3R0b20pIFx1MjAxNCBpbnRlbnRpb25hbGx5IG5vbi1hbGlnbmVkIGhvcml6b250YWxseSBmb3IgcHV6emxlIGRlZHVjdGlvblxuICAgICAge1xuICAgICAgICBpZDogJ2EtY2l2aWwtdW5yZXN0JyxcbiAgICAgICAgbGFiZWw6ICdDaXZpbCBVbnJlc3QnLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzZXR0aW5nJyxcbiAgICAgICAgaWNvbjogJ3N0b3JtJyxcbiAgICAgICAgbng6IDAuMTksXG4gICAgICAgIG55OiAwLjM0LFxuICAgICAgICBjbHVlOiAnVHVyYnVsZW50IHB1YmxpYyB1cGhlYXZhbCBzaGFraW5nIHRoZSBmb3VuZGF0aW9ucyBvZiB0aGUgcmVwdWJsaWMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1jb25zdGl0dXRpb25hbC1sYXcnLFxuICAgICAgICBsYWJlbDogJ0NvbnN0aXR1dGlvbmFsIExhdycsXG4gICAgICAgIHBsYW5lOiAnYWxsZWdvcnknLFxuICAgICAgICBjYXRlZ29yeTogJ21vdGlmJyxcbiAgICAgICAgaWNvbjogJ3NjYWxlcycsXG4gICAgICAgIG54OiAwLjUwLFxuICAgICAgICBueTogMC4yOCxcbiAgICAgICAgY2x1ZTogJ0ZpeGVkIGZvdW5kaW5nIHByaW5jaXBsZXMgdGhhdCBndWlkZSBsZWFkZXJzaGlwIHJlZ2FyZGxlc3Mgb2Ygc2hpZnRpbmcgd2luZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1oZWFkLW9mLXN0YXRlJyxcbiAgICAgICAgbGFiZWw6ICdIZWFkIG9mIFN0YXRlJyxcbiAgICAgICAgcGxhbmU6ICdhbGxlZ29yeScsXG4gICAgICAgIGNhdGVnb3J5OiAnY2hhcmFjdGVyJyxcbiAgICAgICAgaWNvbjogJ2Nyb3duJyxcbiAgICAgICAgbng6IDAuODEsXG4gICAgICAgIG55OiAwLjM0LFxuICAgICAgICBjbHVlOiAnVGhlIHNvdmVyZWlnbiBtYWdpc3RyYXRlIGVudHJ1c3RlZCB3aXRoIHRoZSBzdXJ2aXZhbCBhbmQgZGlyZWN0aW9uIG9mIHRoZSBwb2xpdHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1jaXZpYy1wZWFjZScsXG4gICAgICAgIGxhYmVsOiAnQ2l2aWMgUGVhY2UnLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzZXR0aW5nJyxcbiAgICAgICAgaWNvbjogJ29saXZlJyxcbiAgICAgICAgbng6IDAuMjMsXG4gICAgICAgIG55OiAwLjc0LFxuICAgICAgICBjbHVlOiAnRW5kdXJpbmcgZG9tZXN0aWMgdHJhbnF1aWxpdHkgYWNoaWV2ZWQgd2hlbiB0dXJtb2lsIHN1YnNpZGVzIGludG8gb3JkZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1yaXZhbC1mYWN0aW9ucycsXG4gICAgICAgIGxhYmVsOiAnUml2YWwgRmFjdGlvbnMnLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjaGFyYWN0ZXInLFxuICAgICAgICBpY29uOiAnYmFubmVycycsXG4gICAgICAgIG54OiAwLjUyLFxuICAgICAgICBueTogMC43NixcbiAgICAgICAgY2x1ZTogJ0NvbXBldGluZyBwb2xpdGljYWwgY2xpcXVlcyB1bmRlcm1pbmluZyB1bml0eSBpbiBwdXJzdWl0IG9mIHBhcnRpc2FuIHBvd2VyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2EtcG9saXRpY2FsLXRyYXBzJyxcbiAgICAgICAgbGFiZWw6ICdQb2xpdGljYWwgVHJhcHMnLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzZXR0aW5nJyxcbiAgICAgICAgaWNvbjogJ3NuYXJlJyxcbiAgICAgICAgbng6IDAuODAsXG4gICAgICAgIG55OiAwLjczLFxuICAgICAgICBjbHVlOiAnQ292ZXJ0IGludHJpZ3VlcyBhbmQgbGVnYWwgcGl0ZmFsbHMgdGhhdCB3cmVjayBhbiB1bndhcnkgYWRtaW5pc3RyYXRpb24uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb2RleDoge1xuICAgICAgdGl0bGU6ICdPbiB0aGUgVmVzc2VsIG9mIHRoZSBSZXB1YmxpYycsXG4gICAgICBzdWJ0aXRsZTogJ0ZvbGlvIEkgXHUyMDE0IFBvbGl0aWNhbCBBbGxlZ29yeSBvZiB0aGUgU2hpcCBvZiBTdGF0ZScsXG4gICAgICBlcmE6ICdDbGFzc2ljYWwgQ2l2aWMgVHJlYXRpc2UnLFxuICAgICAgZXBpZ3JhcGg6ICdcdTIwMUNBIGNvbW1vbndlYWx0aCB3aXRob3V0IGNoYXJ0ZWQgbGF3IGlzIGEgdGltYmVyIGh1bGwgYWRyaWZ0IHdpdGhvdXQgbG9kZXN0b25lLlx1MjAxRCcsXG4gICAgICBjb25jZWl0U3VtbWFyeTpcbiAgICAgICAgJ0V2ZXJ5IG5hdXRpY2FsIGRldGFpbCBtaXJyb3JzIGFuIGVsZW1lbnQgb2Ygc3RhdGVjcmFmdDogYXV0aG9yaXR5IChDYXB0YWluKSwgcHVibGljIGNyaXNpcyAoU3Rvcm15IFNlYSksIGludGVybmFsIHNlZGl0aW9uIChNdXRpbm91cyBDcmV3KSwgZW5kdXJpbmcgY2hhcnRlciAoQ29tcGFzcyksIGNvdmVydCBoYXphcmRzIChIaWRkZW4gUmVlZnMpLCBhbmQgbmF0aW9uYWwgc3RhYmlsaXR5IChTYWZlIEhhcmJvcikuJyxcbiAgICAgIHBhcmFncmFwaHM6IFtcbiAgICAgICAgJ0Zyb20gdGhlIGVhcmxpZXN0IGFzc2VtYmxpZXMgb2YgYW50aXF1aXR5LCBwb2xpdGljYWwgcGhpbG9zb3BoZXJzIGNhc3QgdGhlIHJlcHVibGljIGFzIGEgdGltYmVyIHZlc3NlbCBjcm9zc2luZyBwZXJpbG91cyB3YXRlcnMuIFdoZW4gdGhlIG1ldGFwaG9yIGlzIHN1c3RhaW5lZCByaWdvcm91c2x5LCBubyBkZXRhaWwgcmVtYWlucyBvcm5hbWVudGFsOiB0aGUgaGVsbSBiZWxvbmdzIHRvIHRoZSBIZWFkIG9mIFN0YXRlLCB3aG9zZSBzdGVhZHkgaGFuZCBpcyB0ZXN0ZWQgbm90IGluIGZhaXIgd2VhdGhlciwgYnV0IHdoZW4gQ2l2aWwgVW5yZXN0IHN3ZWxscyBsaWtlIGEgU3Rvcm15IFNlYS4nLFxuICAgICAgICAnWWV0IGV4dGVybmFsIHRlbXBlc3RzIGFyZSByYXJlbHkgZmF0YWwgYWxvbmUuIFdoZW4gUml2YWwgRmFjdGlvbnMgY2xhbW9yIG9uIGRlY2sgbGlrZSBhIE11dGlub3VzIENyZXcsIGVhY2ggaW5zaXN0aW5nIG9uIGEgZGlmZmVyZW50IGhlYWRpbmcsIHRoZSB2ZXNzZWwgbG9zZXMgaGVhZHdheSBhbmQgZHJpZnRzIHRvd2FyZCBIaWRkZW4gUmVlZnNcdTIwMTR0aG9zZSBQb2xpdGljYWwgVHJhcHMgb2Ygc2hvcnQtc2lnaHRlZCB0cmVhdGllcyBhbmQgZGVtYWdvZ3VlcnkgY29uY2VhbGVkIGJlbmVhdGggc21vb3RoIHJoZXRvcmljLicsXG4gICAgICAgICdPbmx5IGJ5IGNvbnN1bHRpbmcgdGhlIENvbXBhc3Mgb2YgQ29uc3RpdHV0aW9uYWwgTGF3XHUyMDE0YW4gaW5zdHJ1bWVudCBpbmRpZmZlcmVudCB0byBwYW5pYyBvciBmbGF0dGVyeVx1MjAxNGNhbiB0aGUgcGlsb3QgYnJpbmcgdGhlIGNpdGl6ZW5yeSB0aHJvdWdoIHRoZSBnYWxlIGludG8gdGhlIFNhZmUgSGFyYm9yIG9mIENpdmljIFBlYWNlLicsXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dhbGxlZC1nYXJkZW4nLFxuICAgIGluZGV4OiAxLFxuICAgIHNob3J0VGl0bGU6ICdJSS4gR2FyZGVuJyxcbiAgICB0aXRsZTogJ1RoZSBXYWxsZWQgR2FyZGVuJyxcbiAgICBzdWJ0aXRsZTogJ1BoaWxvc29waGljYWwgQWxsZWdvcnkgb2YgS25vd2xlZGdlJyxcbiAgICBjb25jZWl0VGhlbWU6ICdDdWx0aXZhdGluZyByZWFzb24gd2l0aGluIGJvdW5kZWQgb3J0aG9kb3h5JyxcbiAgICBzdXJmYWNlUGxhbmVMYWJlbDogJ1NVUkZBQ0UgU1RPUlkgXHUyMDE0IEJPVEFOSUNBTCBFTkNMT1NVUkUnLFxuICAgIGFsbGVnb3J5UGxhbmVMYWJlbDogJ0FMTEVHT1JJQ0FMIFBMQU5FIFx1MjAxNCBFUElTVEVNT0xPR1kgJiBUUlVUSCcsXG4gICAgbm9kZXM6IFtcbiAgICAgIC8vIFN1cmZhY2UgUGxhbmUgKFRvcClcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzLWdhcmRlbmVyJyxcbiAgICAgICAgbGFiZWw6ICdHYXJkZW5lcicsXG4gICAgICAgIHBsYW5lOiAnc3VyZmFjZScsXG4gICAgICAgIGNhdGVnb3J5OiAnY2hhcmFjdGVyJyxcbiAgICAgICAgaWNvbjogJ3Ryb3dlbCcsXG4gICAgICAgIG54OiAwLjE4LFxuICAgICAgICBueTogMC4zNCxcbiAgICAgICAgY2x1ZTogJ1RlbmRzIHRoZSBzb2lsIHBhdGllbnRseSwgcHJ1bmluZyBhd2F5IHRhbmdsZXMgc28gbGl2aW5nIHRydXRocyBtYXkgdGFrZSByb290LicsXG4gICAgICAgIHRhcmdldElkOiAnYS1waGlsb3NvcGhlcicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MtaGlnaC13YWxsJyxcbiAgICAgICAgbGFiZWw6ICdIaWdoIFN0b25lIFdhbGwnLFxuICAgICAgICBwbGFuZTogJ3N1cmZhY2UnLFxuICAgICAgICBjYXRlZ29yeTogJ3NldHRpbmcnLFxuICAgICAgICBpY29uOiAnd2FsbCcsXG4gICAgICAgIG54OiAwLjUwLFxuICAgICAgICBueTogMC4yOCxcbiAgICAgICAgY2x1ZTogJ1JpZ2lkIG1hc29ucnkgZW5jbG9zaW5nIHRoZSBwbG90LCBzaHV0dGluZyBvdXQgdW5mYW1pbGlhciB3aW5kcyBhbmQgaG9yaXpvbnMuJyxcbiAgICAgICAgdGFyZ2V0SWQ6ICdhLWRvZ21hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncy13aWxkLWJyaWFyJyxcbiAgICAgICAgbGFiZWw6ICdXaWxkIEJyaWFyJyxcbiAgICAgICAgcGxhbmU6ICdzdXJmYWNlJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtb3RpZicsXG4gICAgICAgIGljb246ICdicmlhcicsXG4gICAgICAgIG54OiAwLjgyLFxuICAgICAgICBueTogMC4zNCxcbiAgICAgICAgY2x1ZTogJ1Rob3JueSwgdW50ZW5kZWQgYnJhbWJsZXMgdGhhdCBjaG9rZSB0aGUgZmxvd2VyYmVkcyB3aGVuIGxlZnQgdW5leGFtaW5lZC4nLFxuICAgICAgICB0YXJnZXRJZDogJ2EtaWdub3JhbmNlJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncy1nb2xkZW4tc2VlZCcsXG4gICAgICAgIGxhYmVsOiAnR29sZGVuIFNlZWQnLFxuICAgICAgICBwbGFuZTogJ3N1cmZhY2UnLFxuICAgICAgICBjYXRlZ29yeTogJ21vdGlmJyxcbiAgICAgICAgaWNvbjogJ3NlZWQnLFxuICAgICAgICBueDogMC4yMixcbiAgICAgICAgbnk6IDAuNzMsXG4gICAgICAgIGNsdWU6ICdBIHNtYWxsLCBsdW1pbm91cyBrZXJuZWwgcGxhbnRlZCBpbiBkYXJrIGVhcnRoIGZyb20gd2hpY2ggbmV3IHVuZGVyc3RhbmRpbmcgZ3Jvd3MuJyxcbiAgICAgICAgdGFyZ2V0SWQ6ICdhLWlucXVpcnknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzLWZyb3N0JyxcbiAgICAgICAgbGFiZWw6ICdGcm9zdCcsXG4gICAgICAgIHBsYW5lOiAnc3VyZmFjZScsXG4gICAgICAgIGNhdGVnb3J5OiAnc2V0dGluZycsXG4gICAgICAgIGljb246ICdmcm9zdCcsXG4gICAgICAgIG54OiAwLjUyLFxuICAgICAgICBueTogMC43NixcbiAgICAgICAgY2x1ZTogJ0Egc3VkZGVuLCBiaXR0ZXIgY2hpbGwgZGVzY2VuZGluZyBvdmVybmlnaHQgdG8gc2lsZW5jZSB5b3VuZyBzaG9vdHMuJyxcbiAgICAgICAgdGFyZ2V0SWQ6ICdhLWNlbnNvcnNoaXAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzLWhhcnZlc3QnLFxuICAgICAgICBsYWJlbDogJ0hhcnZlc3QnLFxuICAgICAgICBwbGFuZTogJ3N1cmZhY2UnLFxuICAgICAgICBjYXRlZ29yeTogJ21vdGlmJyxcbiAgICAgICAgaWNvbjogJ3doZWF0JyxcbiAgICAgICAgbng6IDAuODEsXG4gICAgICAgIG55OiAwLjczLFxuICAgICAgICBjbHVlOiAnVGhlIGFidW5kYW50IGdhdGhlcmluZyBvZiByaXBlbmVkIGZydWl0IGFmdGVyIHNlYXNvbnMgb2YgY2FyZWZ1bCBsYWJvci4nLFxuICAgICAgICB0YXJnZXRJZDogJ2EtZW5saWdodGVubWVudCcsXG4gICAgICB9LFxuXG4gICAgICAvLyBBbGxlZ29yaWNhbCBQbGFuZSAoQm90dG9tKVxuICAgICAge1xuICAgICAgICBpZDogJ2EtZG9nbWEnLFxuICAgICAgICBsYWJlbDogJ0RvZ21hJyxcbiAgICAgICAgcGxhbmU6ICdhbGxlZ29yeScsXG4gICAgICAgIGNhdGVnb3J5OiAnc2V0dGluZycsXG4gICAgICAgIGljb246ICdwaWxsYXInLFxuICAgICAgICBueDogMC4xOCxcbiAgICAgICAgbnk6IDAuMzQsXG4gICAgICAgIGNsdWU6ICdVbnF1ZXN0aW9uZWQgZG9jdHJpbmUgZXJlY3RlZCB0byBrZWVwIG91dHNpZGUgcGVyc3BlY3RpdmVzIGZyb20gZW50ZXJpbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1pbnF1aXJ5JyxcbiAgICAgICAgbGFiZWw6ICdJbnF1aXJ5JyxcbiAgICAgICAgcGxhbmU6ICdhbGxlZ29yeScsXG4gICAgICAgIGNhdGVnb3J5OiAnbW90aWYnLFxuICAgICAgICBpY29uOiAncXVpbGwnLFxuICAgICAgICBueDogMC41MCxcbiAgICAgICAgbnk6IDAuMjgsXG4gICAgICAgIGNsdWU6ICdUaGUgZ2VuZXJhdGl2ZSBxdWVzdGlvbiB0aGF0IGJlZ2lucyBldmVyeSBwaGlsb3NvcGhpY2FsIGRpc2NvdmVyeS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhLWVubGlnaHRlbm1lbnQnLFxuICAgICAgICBsYWJlbDogJ0VubGlnaHRlbm1lbnQnLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtb3RpZicsXG4gICAgICAgIGljb246ICdsYW1wJyxcbiAgICAgICAgbng6IDAuODIsXG4gICAgICAgIG55OiAwLjM0LFxuICAgICAgICBjbHVlOiAnVGhlIG1hdHVyZSBmbG91cmlzaGluZyBvZiByZWFzb24gYW5kIGNsYXJpdHkgc2hhcmVkIGFjcm9zcyBhIHdob2xlIHNvY2lldHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1pZ25vcmFuY2UnLFxuICAgICAgICBsYWJlbDogJ0lnbm9yYW5jZScsXG4gICAgICAgIHBsYW5lOiAnYWxsZWdvcnknLFxuICAgICAgICBjYXRlZ29yeTogJ21vdGlmJyxcbiAgICAgICAgaWNvbjogJ2Nsb3VkJyxcbiAgICAgICAgbng6IDAuMjMsXG4gICAgICAgIG55OiAwLjc0LFxuICAgICAgICBjbHVlOiAnVW50YW1lZCBjb25mdXNpb24gYW5kIHN1cGVyc3RpdGlvbiB0aGF0IG92ZXJncm93IGFuIHVuY3VsdGl2YXRlZCBtaW5kLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2EtcGhpbG9zb3BoZXInLFxuICAgICAgICBsYWJlbDogJ1BoaWxvc29waGVyJyxcbiAgICAgICAgcGxhbmU6ICdhbGxlZ29yeScsXG4gICAgICAgIGNhdGVnb3J5OiAnY2hhcmFjdGVyJyxcbiAgICAgICAgaWNvbjogJ293bCcsXG4gICAgICAgIG54OiAwLjUzLFxuICAgICAgICBueTogMC43NixcbiAgICAgICAgY2x1ZTogJ0EgZGVkaWNhdGVkIHNlZWtlciBvZiB3aXNkb20gd2hvIGN1bHRpdmF0ZXMgcmVhc29uIHRocm91Z2ggZGlzY2lwbGluZWQgY2FyZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhLWNlbnNvcnNoaXAnLFxuICAgICAgICBsYWJlbDogJ0NlbnNvcnNoaXAnLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzZXR0aW5nJyxcbiAgICAgICAgaWNvbjogJ3NlYWwnLFxuICAgICAgICBueDogMC44MCxcbiAgICAgICAgbnk6IDAuNzMsXG4gICAgICAgIGNsdWU6ICdEZWxpYmVyYXRlIHN1cHByZXNzaW9uIHRoYXQgZnJlZXplcyBuYXNjZW50IGlkZWFzIGJlZm9yZSB0aGV5IGNhbiBibG9vbS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvZGV4OiB7XG4gICAgICB0aXRsZTogJ1RyZWF0aXNlIG9mIHRoZSBFbmNsb3NlZCBIb3J0dXMnLFxuICAgICAgc3VidGl0bGU6ICdGb2xpbyBJSSBcdTIwMTQgUGhpbG9zb3BoaWNhbCBBbGxlZ29yeSBvZiBDdWx0aXZhdGlvbiAmIFJlYXNvbicsXG4gICAgICBlcmE6ICdFbmxpZ2h0ZW5tZW50IEVwaXN0ZW1vbG9neScsXG4gICAgICBlcGlncmFwaDogJ1x1MjAxQ05vIHdhbGwgaXMgdGFsbCBlbm91Z2ggdG8gc3RhcnZlIGEgc2VlZCBvbmNlIGxpZ2h0IGZpbmRzIHRoZSBjcmV2aWNlLlx1MjAxRCcsXG4gICAgICBjb25jZWl0U3VtbWFyeTpcbiAgICAgICAgJ0hvcnRpY3VsdHVyZSBiZWNvbWVzIGEgZGlzY2lwbGluZWQgbW9kZWwgb2YgZXBpc3RlbW9sb2d5OiB0aGUgdGhpbmtlciAoR2FyZGVuZXIpLCByaWdpZCBvcnRob2RveHkgKEhpZ2ggU3RvbmUgV2FsbCksIHVuZXhhbWluZWQgZXJyb3IgKFdpbGQgQnJpYXIpLCBmaXJzdCBxdWVzdGlvbmluZyAoR29sZGVuIFNlZWQpLCBpZGVvbG9naWNhbCBzdXBwcmVzc2lvbiAoRnJvc3QpLCBhbmQgc2hhcmVkIHdpc2RvbSAoSGFydmVzdCkuJyxcbiAgICAgIHBhcmFncmFwaHM6IFtcbiAgICAgICAgJ0luIHRoZSBlcGlzdGVtb2xvZ2ljYWwgcGFyYWJsZXMgb2YgdGhlIHNldmVudGVlbnRoIGFuZCBlaWdodGVlbnRoIGNlbnR1cmllcywgdGhlIGh1bWFuIGludGVsbGVjdCB3YXMgb2Z0ZW4gY2hhcnRlZCBhcyBhIFdhbGxlZCBHYXJkZW4uIFRoZSBQaGlsb3NvcGhlciBhcHBlYXJzIGFzIHRoZSBodW1ibGUgR2FyZGVuZXJcdTIwMTRub3QgYSBjb25xdWVyb3Igb2YgbmF0dXJlLCBidXQgYSBwYXRpZW50IHN0ZXdhcmQgd2hvIGNsZWFycyB0aGUgV2lsZCBCcmlhciBvZiBJZ25vcmFuY2Ugc28gZnJhZ2lsZSB0aG91Z2h0cyBtYXkgYnJlYXRoZS4nLFxuICAgICAgICAnQXJvdW5kIHRoZSBiZWRzIHJpc2VzIHRoZSBIaWdoIFN0b25lIFdhbGwgb2YgRG9nbWE6IG9yaWdpbmFsbHkgYnVpbHQgdG8gc2hlbHRlciB0cmFkaXRpb24sIGl0IHNvb24gY2FzdHMgYSBsb25nIHNoYWRvdyB0aGF0IGJsb2NrcyBmcmVzaCBzdW5saWdodC4gV2hlbmV2ZXIgYSBHb2xkZW4gU2VlZCBvZiBJbnF1aXJ5IGJyZWFrcyB0aHJvdWdoIHRoZSBsb2FtLCB0aGUgRnJvc3Qgb2YgQ2Vuc29yc2hpcCB0aHJlYXRlbnMgdG8gYmxhY2tlbiB0aGUgdGVuZGVyIHN0ZW0gYmVmb3JlIGl0IGNhbiBzZXQgbGVhZi4nLFxuICAgICAgICAnWWV0IHN1c3RhaW5lZCBjdWx0aXZhdGlvbiBwcmV2YWlscy4gVGhyb3VnaCBjYXJlZnVsIHRlbmRpbmcsIHRoZSBnYXJkZW4geWllbGRzIGl0cyBIYXJ2ZXN0IG9mIEVubGlnaHRlbm1lbnRcdTIwMTRwcm92aW5nIHRoYXQgdHJ1dGggaXMgbmVpdGhlciBzdGF0aWMgc3RvbmUgbm9yIHVudGFtZWQgd2VlZCwgYnV0IGEgbGl2aW5nIGNyb3AgcmVuZXdlZCBieSBlYWNoIGdlbmVyYXRpb24uJyxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xvY2t3b3JrLWNpdGFkZWwnLFxuICAgIGluZGV4OiAyLFxuICAgIHNob3J0VGl0bGU6ICdJSUkuIENpdGFkZWwnLFxuICAgIHRpdGxlOiAnVGhlIENsb2Nrd29yayBDaXRhZGVsJyxcbiAgICBzdWJ0aXRsZTogJ1NvY2lhbCBBbGxlZ29yeSBvZiBJbmR1c3RyeSAmIFRpbWUnLFxuICAgIGNvbmNlaXRUaGVtZTogJ1NvY2lldHkgYXMgYSBncmVhdCBtZWNoYW5pY2FsIHRpbWVwaWVjZScsXG4gICAgc3VyZmFjZVBsYW5lTGFiZWw6ICdTVVJGQUNFIFNUT1JZIFx1MjAxNCBIT1JPTE9HSUNBTCBNRUNIQU5JU00nLFxuICAgIGFsbGVnb3J5UGxhbmVMYWJlbDogJ0FMTEVHT1JJQ0FMIFBMQU5FIFx1MjAxNCBTT0NJQUwgU1RSVUNUVVJFICYgQ0hBTkdFJyxcbiAgICBub2RlczogW1xuICAgICAgLy8gU3VyZmFjZSBQbGFuZSAoVG9wKVxuICAgICAge1xuICAgICAgICBpZDogJ3MtaG9yb2xvZ2lzdCcsXG4gICAgICAgIGxhYmVsOiAnTWFzdGVyIEhvcm9sb2dpc3QnLFxuICAgICAgICBwbGFuZTogJ3N1cmZhY2UnLFxuICAgICAgICBjYXRlZ29yeTogJ2NoYXJhY3RlcicsXG4gICAgICAgIGljb246ICdrZXknLFxuICAgICAgICBueDogMC4xNyxcbiAgICAgICAgbnk6IDAuMzQsXG4gICAgICAgIGNsdWU6ICdUaGUgZ3JhbmQgZGVzaWduZXIgd2hvIGRyYWZ0ZWQgdGhlIGJsdWVwcmludCBhbmQgd291bmQgdGhlIG1haW5zcHJpbmcuJyxcbiAgICAgICAgdGFyZ2V0SWQ6ICdhLWFyY2hpdGVjdCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MtYnJhc3MtZ2VhcnMnLFxuICAgICAgICBsYWJlbDogJ0JyYXNzIEdlYXJzJyxcbiAgICAgICAgcGxhbmU6ICdzdXJmYWNlJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjaGFyYWN0ZXInLFxuICAgICAgICBpY29uOiAnZ2VhcicsXG4gICAgICAgIG54OiAwLjUwLFxuICAgICAgICBueTogMC4yOCxcbiAgICAgICAgY2x1ZTogJ0NvdW50bGVzcyBpbnRlcmxvY2tpbmcgdG9vdGhlZCB3aGVlbHMgdHVybmluZyB0aXJlbGVzc2x5IGJlbmVhdGggdGhlIGRpYWwuJyxcbiAgICAgICAgdGFyZ2V0SWQ6ICdhLWxhYm9yZXJzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncy1ydXN0JyxcbiAgICAgICAgbGFiZWw6ICdSdXN0JyxcbiAgICAgICAgcGxhbmU6ICdzdXJmYWNlJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtb3RpZicsXG4gICAgICAgIGljb246ICdydXN0JyxcbiAgICAgICAgbng6IDAuODMsXG4gICAgICAgIG55OiAwLjM0LFxuICAgICAgICBjbHVlOiAnU2lsZW50LCBjcmVlcGluZyBjb3Jyb3Npb24gdGhhdCBiaW5kcyBuZWdsZWN0ZWQgam9pbnRzIHVudGlsIG1vdGlvbiBzbG93cy4nLFxuICAgICAgICB0YXJnZXRJZDogJ2EtY29tcGxhY2VuY3knLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzLXBlbmR1bHVtJyxcbiAgICAgICAgbGFiZWw6ICdQZW5kdWx1bScsXG4gICAgICAgIHBsYW5lOiAnc3VyZmFjZScsXG4gICAgICAgIGNhdGVnb3J5OiAnbW90aWYnLFxuICAgICAgICBpY29uOiAncGVuZHVsdW0nLFxuICAgICAgICBueDogMC4yMixcbiAgICAgICAgbnk6IDAuNzMsXG4gICAgICAgIGNsdWU6ICdBIG1lYXN1cmVkIGNvdW50ZXJ3ZWlnaHQgc3dpbmdpbmcgZXZlbmx5IHRvIHJlZ3VsYXRlIHRoZSBlbnRpcmUgbWVjaGFuaXNtLicsXG4gICAgICAgIHRhcmdldElkOiAnYS1iYWxhbmNlLW9mLXBvd2VyJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncy1taWRuaWdodC1iZWxsJyxcbiAgICAgICAgbGFiZWw6ICdNaWRuaWdodCBCZWxsJyxcbiAgICAgICAgcGxhbmU6ICdzdXJmYWNlJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtb3RpZicsXG4gICAgICAgIGljb246ICdiZWxsJyxcbiAgICAgICAgbng6IDAuNTIsXG4gICAgICAgIG55OiAwLjc2LFxuICAgICAgICBjbHVlOiAnVHdlbHZlIHRodW5kZXJvdXMgY2hpbWVzIGFubm91bmNpbmcgdGhlIGVuZCBvZiBhbiBvbGQgcmVja29uaW5nLicsXG4gICAgICAgIHRhcmdldElkOiAnYS1yZXZvbHV0aW9uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncy1kYXduJyxcbiAgICAgICAgbGFiZWw6ICdEYXduJyxcbiAgICAgICAgcGxhbmU6ICdzdXJmYWNlJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzZXR0aW5nJyxcbiAgICAgICAgaWNvbjogJ3N1bicsXG4gICAgICAgIG54OiAwLjgxLFxuICAgICAgICBueTogMC43MyxcbiAgICAgICAgY2x1ZTogJ0ZpcnN0IGdvbGRlbiBsaWdodCBicmVha2luZyBhY3Jvc3MgdGhlIHRvd2VyIGZhY2UgYXMgYSBuZXcgY3ljbGUgYmVnaW5zLicsXG4gICAgICAgIHRhcmdldElkOiAnYS1yZW5ld2FsJyxcbiAgICAgIH0sXG5cbiAgICAgIC8vIEFsbGVnb3JpY2FsIFBsYW5lIChCb3R0b20pXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1iYWxhbmNlLW9mLXBvd2VyJyxcbiAgICAgICAgbGFiZWw6ICdCYWxhbmNlIG9mIFBvd2VyJyxcbiAgICAgICAgcGxhbmU6ICdhbGxlZ29yeScsXG4gICAgICAgIGNhdGVnb3J5OiAnbW90aWYnLFxuICAgICAgICBpY29uOiAnc2NhbGVzJyxcbiAgICAgICAgbng6IDAuMTgsXG4gICAgICAgIG55OiAwLjM0LFxuICAgICAgICBjbHVlOiAnSW5zdGl0dXRpb25hbCBlcXVpbGlicml1bSBwcmV2ZW50aW5nIGFueSBzaW5nbGUgZXN0YXRlIGZyb20gb3ZlcnRha2luZyB0aGUgcmVzdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhLXJldm9sdXRpb24nLFxuICAgICAgICBsYWJlbDogJ1Jldm9sdXRpb24nLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtb3RpZicsXG4gICAgICAgIGljb246ICdzcGFyaycsXG4gICAgICAgIG54OiAwLjUwLFxuICAgICAgICBueTogMC4yOCxcbiAgICAgICAgY2x1ZTogJ0EgZGVjaXNpdmUgaGlzdG9yaWNhbCBydXB0dXJlIHRoYXQgdG9sbHMgdGhlIGNsb3NlIG9mIGFuIGV4aGF1c3RlZCBvcmRlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhLWxhYm9yZXJzJyxcbiAgICAgICAgbGFiZWw6ICdMYWJvcmVycycsXG4gICAgICAgIHBsYW5lOiAnYWxsZWdvcnknLFxuICAgICAgICBjYXRlZ29yeTogJ2NoYXJhY3RlcicsXG4gICAgICAgIGljb246ICdoYW1tZXInLFxuICAgICAgICBueDogMC44MixcbiAgICAgICAgbnk6IDAuMzQsXG4gICAgICAgIGNsdWU6ICdUaGUgaW5kdXN0cmlvdXMgY2l0aXplbnJ5IHdob3NlIGRhaWx5IHRvaWwga2VlcHMgdGhlIGNpdmljIGVuZ2luZSBpbiBtb3Rpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1yZW5ld2FsJyxcbiAgICAgICAgbGFiZWw6ICdSZW5ld2FsJyxcbiAgICAgICAgcGxhbmU6ICdhbGxlZ29yeScsXG4gICAgICAgIGNhdGVnb3J5OiAnc2V0dGluZycsXG4gICAgICAgIGljb246ICdsZWFmJyxcbiAgICAgICAgbng6IDAuMjMsXG4gICAgICAgIG55OiAwLjc0LFxuICAgICAgICBjbHVlOiAnVGhlIHJlYmlydGggb2YgY2l2aWMgcHVycG9zZSBhbmQgZnJlc2ggaW5zdGl0dXRpb25zIGFmdGVyIHVwaGVhdmFsLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2EtYXJjaGl0ZWN0JyxcbiAgICAgICAgbGFiZWw6ICdBcmNoaXRlY3Qgb2YgU29jaWV0eScsXG4gICAgICAgIHBsYW5lOiAnYWxsZWdvcnknLFxuICAgICAgICBjYXRlZ29yeTogJ2NoYXJhY3RlcicsXG4gICAgICAgIGljb246ICdjb21wYXNzJyxcbiAgICAgICAgbng6IDAuNTMsXG4gICAgICAgIG55OiAwLjc2LFxuICAgICAgICBjbHVlOiAnVGhlIHZpc2lvbmFyeSByZWZvcm1lciBvciBmb3VuZGVyIHdobyBkZXNpZ25zIHRoZSBmcmFtZXdvcmsgb2YgcHVibGljIGxpZmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYS1jb21wbGFjZW5jeScsXG4gICAgICAgIGxhYmVsOiAnQ29tcGxhY2VuY3knLFxuICAgICAgICBwbGFuZTogJ2FsbGVnb3J5JyxcbiAgICAgICAgY2F0ZWdvcnk6ICdtb3RpZicsXG4gICAgICAgIGljb246ICdjaGFpbicsXG4gICAgICAgIG54OiAwLjgwLFxuICAgICAgICBueTogMC43MyxcbiAgICAgICAgY2x1ZTogJ1F1aWV0IGNpdmljIGFwYXRoeSB0aGF0IHNsb3dseSBzdGlmZmVucyBpbnN0aXR1dGlvbnMgZnJvbSB3aXRoaW4uJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb2RleDoge1xuICAgICAgdGl0bGU6ICdDaHJvbmljbGUgb2YgdGhlIEdyZWF0IE1lY2hhbmlzbScsXG4gICAgICBzdWJ0aXRsZTogJ0ZvbGlvIElJSSBcdTIwMTQgU29jaWFsIEFsbGVnb3J5IG9mIEluZHVzdHJ5LCBFcXVpbGlicml1bSAmIFRpbWUnLFxuICAgICAgZXJhOiAnSW5kdXN0cmlhbC1FcmEgU29jaWFsIFRyZWF0aXNlJyxcbiAgICAgIGVwaWdyYXBoOiAnXHUyMDFDV2hlbiB0aGUgZ2VhcnMgZ3JvYW4gYmVuZWF0aCBuZWdsZWN0LCB0aGUgdG93ZXIgaXRzZWxmIHByZXBhcmVzIHRvIHN0cmlrZSB0d2VsdmUuXHUyMDFEJyxcbiAgICAgIGNvbmNlaXRTdW1tYXJ5OlxuICAgICAgICAnQSBob3JvbG9naWNhbCBjb25jZWl0IG1hcHMgaW5kdXN0cmlhbCBzb2NpZXR5OiB2aXNpb25hcnkgZGVzaWduIChNYXN0ZXIgSG9yb2xvZ2lzdCksIHdvcmtpbmcgZW5naW5lIChCcmFzcyBHZWFycyksIGluc3RpdHV0aW9uYWwgZGVjYXkgKFJ1c3QpLCBjaXZpYyBlcXVpbGlicml1bSAoUGVuZHVsdW0pLCBkZWNpc2l2ZSB1cGhlYXZhbCAoTWlkbmlnaHQgQmVsbCksIGFuZCByZWJpcnRoIChEYXduKS4nLFxuICAgICAgcGFyYWdyYXBoczogW1xuICAgICAgICAnQXMgbWFudWZhY3RvcmllcyBhbmQgb2JzZXJ2YXRvcnkgdG93ZXJzIHJlc2hhcGVkIHRoZSBuaW5ldGVlbnRoLWNlbnR1cnkgc2t5bGluZSwgZXNzYXlpc3RzIHR1cm5lZCB0byBob3JvbG9neSB0byBkaWFnbm9zZSB0aGUgaGVhbHRoIG9mIG5hdGlvbnMuIFRoZSBBcmNoaXRlY3Qgb2YgU29jaWV0eSB3YXMgZW52aXNpb25lZCBhcyBhIE1hc3RlciBIb3JvbG9naXN0LCBkcmFmdGluZyBpbnRyaWNhdGUgZXNjYXBlbWVudHMgbWVhbnQgdG8gaGFybW9uaXplIGFtYml0aW9uIGFuZCBkdXR5LicsXG4gICAgICAgICdCZW5lYXRoIHRoZSBnaWxkZWQgZmFjYWRlLCBob3dldmVyLCB0aGUgY2l0YWRlbCBtb3ZlcyBvbmx5IHRocm91Z2ggaXRzIEJyYXNzIEdlYXJzXHUyMDE0dGhlIExhYm9yZXJzIHdob3NlIGludGVybG9ja2luZyBlZmZvcnRzIGNhcnJ5IHRoZSB3ZWlnaHQgb2YgZXZlcnkgaG91ci4gV2hlbiB0aGUgUGVuZHVsdW0gb2YgdGhlIEJhbGFuY2Ugb2YgUG93ZXIgc3dpbmdzIHRydWUsIHRoZSBtb3ZlbWVudCBlbmR1cmVzOyB5ZXQgd2hlbiB0aGUgUnVzdCBvZiBDb21wbGFjZW5jeSBjcmVlcHMgaW50byB0aGUgYmVhcmluZ3MsIHRlbnNpb24gYnVpbGRzIHVuc2Vlbi4nLFxuICAgICAgICAnQXQgbGFzdCB0aGUgTWlkbmlnaHQgQmVsbCBvZiBSZXZvbHV0aW9uIHJlc291bmRzIGFjcm9zcyB0aGUgY2l0eSwgc2hhdHRlcmluZyBzZWl6ZWQgY29ncyBzbyB0aGF0IHRoZSBtZWNoYW5pc20gbWF5IGJlIHJlY2FzdCBhdCBEYXduXHUyMDE0dXNoZXJpbmcgaW4gYW4gYWdlIG9mIGNpdmljIFJlbmV3YWwuJyxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRTeXN0ZW0ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NoYXJ0aW5nX2FsbGVnb3J5X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NoYW1iZXJfYmdtLm1wMycsXG4gICAgICBxdWlsbDogJ2Fzc2V0cy9hdWRpby9zZnhfcXVpbGwud2F2JyxcbiAgICAgIGJsb29tOiAnYXNzZXRzL2F1ZGlvL3NmeF9ibG9vbS53YXYnLFxuICAgICAgc211ZGdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbXVkZ2Uud2F2JyxcbiAgICAgIHBhZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X3BhZ2Uud2F2JyxcbiAgICAgIHNlbGVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfc2VsZWN0LndhdicsXG4gICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrKCkudGhlbigoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwbGF5U2VsZWN0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2VsZWN0JywgeyB2b2x1bWU6IDAuNDUsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHBsYXlRdWlsbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3F1aWxsJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHBsYXlCbG9vbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Jsb29tJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlTbXVkZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbXVkZ2UnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheVBhZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYWdlJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndmljdG9yeScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQWxsZWdvcnlNYXBEZWYsXG4gIEJsb29tUGV0YWwsXG4gIExpbmtSYXksXG4gIE1hcE5vZGVEZWYsXG4gIFNtdWRnZVN0YWluLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBQbGFuZVJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWFwTGF5b3V0IHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHRvcEh1ZEhlaWdodDogbnVtYmVyO1xuICBib3R0b21CYXJIZWlnaHQ6IG51bWJlcjtcbiAgZGl2aWRlclk6IG51bWJlcjtcbiAgc3VyZmFjZVJlY3Q6IFBsYW5lUmVjdDtcbiAgYWxsZWdvcnlSZWN0OiBQbGFuZVJlY3Q7XG4gIG5vZGVSYWRpdXM6IG51bWJlcjtcbiAgaGl0UmFkaXVzOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyQXNzZXRzIHtcbiAgcGFyY2htZW50OiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgYmx1ZXByaW50OiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgY29tcGFzczogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyU3RhdGUge1xuICBtYXA6IEFsbGVnb3J5TWFwRGVmO1xuICB0aW1lOiBudW1iZXI7XG4gIHJheXM6IExpbmtSYXlbXTtcbiAgcGV0YWxzOiBCbG9vbVBldGFsW107XG4gIHNtdWRnZXM6IFNtdWRnZVN0YWluW107XG4gIHNlbGVjdGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICBob3ZlcmVkTm9kZUlkOiBzdHJpbmcgfCBudWxsO1xuICBob3ZlcmVkUmF5SWQ6IHN0cmluZyB8IG51bGw7XG4gIGRyYWdQb2ludDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbDtcbiAgZHJhZ1NvdXJjZUlkOiBzdHJpbmcgfCBudWxsO1xuICBzaGFrZUFtb3VudDogbnVtYmVyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IE1hcExheW91dCB7XG4gIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA0ODAgfHwgd2lkdGggPCA3NjA7XG4gIGNvbnN0IHRvcEh1ZEhlaWdodCA9IGNvbXBhY3QgPyA0OCA6IDU4O1xuICBjb25zdCBib3R0b21CYXJIZWlnaHQgPSBjb21wYWN0ID8gNTggOiA3NDtcbiAgY29uc3QgcGxheUhlaWdodCA9IE1hdGgubWF4KDIwMCwgaGVpZ2h0IC0gdG9wSHVkSGVpZ2h0IC0gYm90dG9tQmFySGVpZ2h0KTtcbiAgY29uc3QgZGl2aWRlclkgPSB0b3BIdWRIZWlnaHQgKyBwbGF5SGVpZ2h0ICogMC41O1xuICBjb25zdCBub2RlUmFkaXVzID0gTWF0aC5tYXgoMTUsIE1hdGgubWluKDI0LCBNYXRoLm1pbih3aWR0aCAqIDAuMDI4LCBwbGF5SGVpZ2h0ICogMC4wNDgpKSk7XG4gIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KG5vZGVSYWRpdXMgKyAxNCwgMjgpO1xuXG4gIHJldHVybiB7XG4gICAgd2lkdGgsXG4gICAgaGVpZ2h0LFxuICAgIHRvcEh1ZEhlaWdodCxcbiAgICBib3R0b21CYXJIZWlnaHQsXG4gICAgZGl2aWRlclksXG4gICAgc3VyZmFjZVJlY3Q6IHsgeDogMCwgeTogdG9wSHVkSGVpZ2h0LCB3OiB3aWR0aCwgaDogcGxheUhlaWdodCAqIDAuNSB9LFxuICAgIGFsbGVnb3J5UmVjdDogeyB4OiAwLCB5OiBkaXZpZGVyWSwgdzogd2lkdGgsIGg6IHBsYXlIZWlnaHQgKiAwLjUgfSxcbiAgICBub2RlUmFkaXVzLFxuICAgIGhpdFJhZGl1cyxcbiAgICBjb21wYWN0LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Tm9kZVBvc2l0aW9uKFxuICBub2RlOiBNYXBOb2RlRGVmLFxuICBsYXlvdXQ6IE1hcExheW91dFxuKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgY29uc3QgcmVjdCA9IG5vZGUucGxhbmUgPT09ICdzdXJmYWNlJyA/IGxheW91dC5zdXJmYWNlUmVjdCA6IGxheW91dC5hbGxlZ29yeVJlY3Q7XG4gIGNvbnN0IHBhZFggPSBNYXRoLm1heCg1OCwgTWF0aC5taW4oMTEwLCBsYXlvdXQud2lkdGggKiAwLjA4NSkpO1xuICBjb25zdCB0b3BQYWQgPVxuICAgIG5vZGUucGxhbmUgPT09ICdzdXJmYWNlJ1xuICAgICAgPyBsYXlvdXQuY29tcGFjdFxuICAgICAgICA/IDI2XG4gICAgICAgIDogMzZcbiAgICAgIDogbGF5b3V0LmNvbXBhY3RcbiAgICAgID8gMzhcbiAgICAgIDogNTI7XG4gIGNvbnN0IGJvdHRvbVBhZCA9XG4gICAgbm9kZS5wbGFuZSA9PT0gJ3N1cmZhY2UnXG4gICAgICA/IGxheW91dC5jb21wYWN0XG4gICAgICAgID8gNDBcbiAgICAgICAgOiA1NFxuICAgICAgOiBsYXlvdXQuY29tcGFjdFxuICAgICAgPyAzMlxuICAgICAgOiA0MjtcbiAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDEyMCwgcmVjdC53IC0gcGFkWCAqIDIpO1xuICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoNTQsIHJlY3QuaCAtIHRvcFBhZCAtIGJvdHRvbVBhZCk7XG5cbiAgY29uc3Qgbm9ybVggPSAobm9kZS5ueCAtIDAuMTQpIC8gMC43MjtcbiAgY29uc3QgY2xhbXBlZFggPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBub3JtWCkpO1xuICBjb25zdCBub3JtWSA9IChub2RlLm55IC0gMC4yNSkgLyAwLjU1O1xuICBjb25zdCBjbGFtcGVkWSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIG5vcm1ZKSk7XG5cbiAgcmV0dXJuIHtcbiAgICB4OiBwYWRYICsgY2xhbXBlZFggKiB1c2FibGVXLFxuICAgIHk6IHJlY3QueSArIHRvcFBhZCArIGNsYW1wZWRZICogdXNhYmxlSCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhbXBsZUN1YmljQmV6aWVyKFxuICBwMDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICBwMTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICBwMjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICBwMzogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICB0OiBudW1iZXJcbik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gIGNvbnN0IG10ID0gMSAtIHQ7XG4gIGNvbnN0IG10MiA9IG10ICogbXQ7XG4gIGNvbnN0IHQyID0gdCAqIHQ7XG4gIHJldHVybiB7XG4gICAgeDogbXQyICogbXQgKiBwMC54ICsgMyAqIG10MiAqIHQgKiBwMS54ICsgMyAqIG10ICogdDIgKiBwMi54ICsgdDIgKiB0ICogcDMueCxcbiAgICB5OiBtdDIgKiBtdCAqIHAwLnkgKyAzICogbXQyICogdCAqIHAxLnkgKyAzICogbXQgKiB0MiAqIHAyLnkgKyB0MiAqIHQgKiBwMy55LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmF5Q29udHJvbFBvaW50cyhcbiAgcDA6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgcDM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgZGl2aWRlclk6IG51bWJlclxuKTogW3sgeDogbnVtYmVyOyB5OiBudW1iZXIgfSwgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9XSB7XG4gIGNvbnN0IHNwYW5ZID0gTWF0aC5hYnMocDMueSAtIHAwLnkpO1xuICBjb25zdCBwdWxsID0gTWF0aC5tYXgoNTUsIHNwYW5ZICogMC40NCk7XG4gIGNvbnN0IG1pZFggPSAocDAueCArIHAzLngpICogMC41O1xuICBjb25zdCBjMSA9IHsgeDogcDAueCArIChtaWRYIC0gcDAueCkgKiAwLjIyLCB5OiBNYXRoLm1pbihkaXZpZGVyWSArIDE4LCBwMC55ICsgcHVsbCkgfTtcbiAgY29uc3QgYzIgPSB7IHg6IHAzLnggKyAobWlkWCAtIHAzLngpICogMC4yMiwgeTogTWF0aC5tYXgoZGl2aWRlclkgLSAxOCwgcDMueSAtIHB1bGwpIH07XG4gIHJldHVybiBbYzEsIGMyXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRpc3RhbmNlVG9SYXkoXG4gIHB4OiBudW1iZXIsXG4gIHB5OiBudW1iZXIsXG4gIHAwOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gIHAzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gIGRpdmlkZXJZOiBudW1iZXJcbik6IG51bWJlciB7XG4gIGNvbnN0IFtjMSwgYzJdID0gZ2V0UmF5Q29udHJvbFBvaW50cyhwMCwgcDMsIGRpdmlkZXJZKTtcbiAgbGV0IG1pbkRpc3QgPSBJbmZpbml0eTtcbiAgY29uc3Qgc3RlcHMgPSAyNDtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgY29uc3QgdCA9IGkgLyBzdGVwcztcbiAgICBjb25zdCBwdCA9IHNhbXBsZUN1YmljQmV6aWVyKHAwLCBjMSwgYzIsIHAzLCB0KTtcbiAgICBjb25zdCBkID0gTWF0aC5oeXBvdChweCAtIHB0LngsIHB5IC0gcHQueSk7XG4gICAgaWYgKGQgPCBtaW5EaXN0KSBtaW5EaXN0ID0gZDtcbiAgfVxuICByZXR1cm4gbWluRGlzdDtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBhc3NldHM6IFJlbmRlckFzc2V0cyA9IHtcbiAgICBwYXJjaG1lbnQ6IG51bGwsXG4gICAgYmx1ZXByaW50OiBudWxsLFxuICAgIGNvbXBhc3M6IG51bGwsXG4gIH07XG5cbiAgc2V0QXNzZXRzKGFzc2V0czogUmVuZGVyQXNzZXRzKTogdm9pZCB7XG4gICAgdGhpcy5hc3NldHMgPSBhc3NldHM7XG4gIH1cblxuICByZW5kZXIoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGxheW91dDogTWFwTGF5b3V0LCBzdGF0ZTogUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IGxheW91dDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKHN0YXRlLnNoYWtlQW1vdW50ID4gMC4wMSkge1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5zaW4oc3RhdGUudGltZSAqIDU4KSAqIHN0YXRlLnNoYWtlQW1vdW50KSAqIDU7XG4gICAgICBjb25zdCBzeSA9IChNYXRoLmNvcyhzdGF0ZS50aW1lICogNzEpICogc3RhdGUuc2hha2VBbW91bnQpICogNDtcbiAgICAgIGN0eC50cmFuc2xhdGUoc3gsIHN5KTtcbiAgICB9XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIFBsYW5lc1xuICAgIHRoaXMuZHJhd1N1cmZhY2VQbGFuZShjdHgsIGxheW91dCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd0FsbGVnb3J5UGxhbmUoY3R4LCBsYXlvdXQsIHN0YXRlKTtcblxuICAgIC8vIDIuIEhvcml6b24gRGl2aWRlclxuICAgIHRoaXMuZHJhd0hvcml6b25EaXZpZGVyKGN0eCwgbGF5b3V0LCBzdGF0ZS50aW1lKTtcblxuICAgIC8vIDMuIEluayBTbXVkZ2VzIChiZW5lYXRoIHJheXMvbm9kZXMpXG4gICAgZm9yIChjb25zdCBzdGFpbiBvZiBzdGF0ZS5zbXVkZ2VzKSB7XG4gICAgICB0aGlzLmRyYXdTbXVkZ2VTdGFpbihjdHgsIHN0YWluKTtcbiAgICB9XG5cbiAgICAvLyA0LiBOb2RlIHBvc2l0aW9uIGxvb2t1cFxuICAgIGNvbnN0IG5vZGVQb3MgPSBuZXcgTWFwPHN0cmluZywgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9PigpO1xuICAgIGNvbnN0IG5vZGVCeUlkID0gbmV3IE1hcDxzdHJpbmcsIE1hcE5vZGVEZWY+KCk7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHN0YXRlLm1hcC5ub2Rlcykge1xuICAgICAgbm9kZVBvcy5zZXQobm9kZS5pZCwgZ2V0Tm9kZVBvc2l0aW9uKG5vZGUsIGxheW91dCkpO1xuICAgICAgbm9kZUJ5SWQuc2V0KG5vZGUuaWQsIG5vZGUpO1xuICAgIH1cblxuICAgIC8vIDUuIENvbm5lY3RpbmcgUmF5c1xuICAgIGZvciAoY29uc3QgcmF5IG9mIHN0YXRlLnJheXMpIHtcbiAgICAgIGNvbnN0IHAwID0gbm9kZVBvcy5nZXQocmF5LnN1cmZhY2VJZCk7XG4gICAgICBjb25zdCBwMyA9IG5vZGVQb3MuZ2V0KHJheS5hbGxlZ29yeUlkKTtcbiAgICAgIGlmICghcDAgfHwgIXAzKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHN0YXRlLmhvdmVyZWRSYXlJZCA9PT0gcmF5LmlkICYmICFyYXkudmVyaWZpZWQ7XG4gICAgICB0aGlzLmRyYXdSYXkoY3R4LCBwMCwgcDMsIGxheW91dC5kaXZpZGVyWSwgcmF5LCBpc0hvdmVyZWQsIHN0YXRlLnRpbWUpO1xuICAgIH1cblxuICAgIC8vIDYuIEFjdGl2ZSBEcmFnIC8gU2VsZWN0aW9uIEd1aWRlIFJheVxuICAgIGNvbnN0IGd1aWRlU291cmNlSWQgPSBzdGF0ZS5kcmFnU291cmNlSWQgPz8gc3RhdGUuc2VsZWN0ZWROb2RlSWQ7XG4gICAgaWYgKGd1aWRlU291cmNlSWQgJiYgc3RhdGUuZHJhZ1BvaW50KSB7XG4gICAgICBjb25zdCBwU3RhcnQgPSBub2RlUG9zLmdldChndWlkZVNvdXJjZUlkKTtcbiAgICAgIGlmIChwU3RhcnQpIHtcbiAgICAgICAgdGhpcy5kcmF3RHJhZnRSYXkoY3R4LCBwU3RhcnQsIHN0YXRlLmRyYWdQb2ludCwgbGF5b3V0LmRpdmlkZXJZLCBzdGF0ZS50aW1lKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBWZXJpZmllZCBOb2RlIFNldFxuICAgIGNvbnN0IHZlcmlmaWVkTm9kZUlkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IGxpbmtlZE5vZGVJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBmb3IgKGNvbnN0IHIgb2Ygc3RhdGUucmF5cykge1xuICAgICAgbGlua2VkTm9kZUlkcy5hZGQoci5zdXJmYWNlSWQpO1xuICAgICAgbGlua2VkTm9kZUlkcy5hZGQoci5hbGxlZ29yeUlkKTtcbiAgICAgIGlmIChyLnZlcmlmaWVkKSB7XG4gICAgICAgIHZlcmlmaWVkTm9kZUlkcy5hZGQoci5zdXJmYWNlSWQpO1xuICAgICAgICB2ZXJpZmllZE5vZGVJZHMuYWRkKHIuYWxsZWdvcnlJZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gTm9kZXNcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2Ygc3RhdGUubWFwLm5vZGVzKSB7XG4gICAgICBjb25zdCBwb3MgPSBub2RlUG9zLmdldChub2RlLmlkKSE7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc3RhdGUuc2VsZWN0ZWROb2RlSWQgPT09IG5vZGUuaWQgfHwgc3RhdGUuZHJhZ1NvdXJjZUlkID09PSBub2RlLmlkO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gc3RhdGUuaG92ZXJlZE5vZGVJZCA9PT0gbm9kZS5pZDtcbiAgICAgIGNvbnN0IGlzVmVyaWZpZWQgPSB2ZXJpZmllZE5vZGVJZHMuaGFzKG5vZGUuaWQpO1xuICAgICAgY29uc3QgaXNMaW5rZWQgPSBsaW5rZWROb2RlSWRzLmhhcyhub2RlLmlkKTtcbiAgICAgIHRoaXMuZHJhd05vZGUoY3R4LCBub2RlLCBwb3MsIGxheW91dCwge1xuICAgICAgICBpc1NlbGVjdGVkLFxuICAgICAgICBpc0hvdmVyZWQsXG4gICAgICAgIGlzVmVyaWZpZWQsXG4gICAgICAgIGlzTGlua2VkLFxuICAgICAgICB0aW1lOiBzdGF0ZS50aW1lLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gOS4gQm90YW5pY2FsIEJsb29tIFBldGFscyAmIEluayBQYXJ0aWNsZXNcbiAgICB0aGlzLmRyYXdQZXRhbHMoY3R4LCBzdGF0ZS5wZXRhbHMpO1xuXG4gICAgLy8gMTAuIFN1YnRsZSBUb3AgJiBCb3R0b20gQ2hyb21lIEJhY2tpbmdcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjYsIDIwLCAxNCwgMC45MiknO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgbGF5b3V0LnRvcEh1ZEhlaWdodCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExLCAyNCwgMzgsIDAuOTUpJztcbiAgICBjdHguZmlsbFJlY3QoMCwgaGVpZ2h0IC0gbGF5b3V0LmJvdHRvbUJhckhlaWdodCwgd2lkdGgsIGxheW91dC5ib3R0b21CYXJIZWlnaHQpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1cmZhY2VQbGFuZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBsYXlvdXQ6IE1hcExheW91dCxcbiAgICBzdGF0ZTogUmVuZGVyU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgciA9IGxheW91dC5zdXJmYWNlUmVjdDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucmVjdChyLngsIHIueSwgci53LCByLmgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBCYXNlIHdhcm0gcGFyY2htZW50IGZpbGxcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHIueSwgMCwgci55ICsgci5oKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnI0VGRTNDNicpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjRTlEOUI1Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyNERUM5OUQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3Qoci54LCByLnksIHIudywgci5oKTtcblxuICAgIC8vIFJhc3RlciBwYXJjaG1lbnQgdGV4dHVyZVxuICAgIGlmICh0aGlzLmFzc2V0cy5wYXJjaG1lbnQgJiYgdGhpcy5hc3NldHMucGFyY2htZW50LmNvbXBsZXRlKSB7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjcyO1xuICAgICAgdGhpcy5kcmF3Q292ZXJJbWFnZShjdHgsIHRoaXMuYXNzZXRzLnBhcmNobWVudCwgci54LCByLnksIHIudywgci5oKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHNoaWZ0aW5nIHN1cmZhY2UgdGlkZSBjb250b3Vyc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExOCwgODYsIDQ4LCAwLjExKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgNDsgcm93KyspIHtcbiAgICAgIGNvbnN0IGJhc2VZID0gci55ICsgci5oICogKDAuMiArIHJvdyAqIDAuMjIpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgeCA9IDA7IHggPD0gci53OyB4ICs9IDI0KSB7XG4gICAgICAgIGNvbnN0IHdhdmUgPVxuICAgICAgICAgIE1hdGguc2luKHggKiAwLjAxMiArIHN0YXRlLnRpbWUgKiAwLjQ1ICsgcm93ICogMS42KSAqIDUgK1xuICAgICAgICAgIE1hdGguY29zKHggKiAwLjAyNSAtIHN0YXRlLnRpbWUgKiAwLjI4ICsgcm93KSAqIDIuNTtcbiAgICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgYmFzZVkgKyB3YXZlKTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIGJhc2VZICsgd2F2ZSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2FydG9ncmFwaGljIGdyYXRpY3VsZSBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDk0LCA2OCwgMzgsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBjb2xzID0gODtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IGNvbHM7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSAoci53IC8gY29scykgKiBpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgci55KTtcbiAgICAgIGN0eC5saW5lVG8oZ3gsIHIueSArIHIuaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGNvbnN0IHJvd3MgPSAzO1xuICAgIGZvciAobGV0IGogPSAxOyBqIDwgcm93czsgaisrKSB7XG4gICAgICBjb25zdCBneSA9IHIueSArIChyLmggLyByb3dzKSAqIGo7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8oci53LCBneSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHBsYW5lIGhlYWRlciB0YWcgKHRvcC1sZWZ0IG9mIHBhcmNobWVudCBwbGFuZSlcbiAgICBjdHguZm9udCA9IGA2MDAgJHtsYXlvdXQuY29tcGFjdCA/IDEwIDogMTF9cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNzIsIDQ5LCAyNCwgMC43MiknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dChzdGF0ZS5tYXAuc3VyZmFjZVBsYW5lTGFiZWwsIDE0LCByLnkgKyA4KTtcblxuICAgIC8vIFN1YnRsZSBwYXJjaG1lbnQgaW5uZXIgdmlnbmV0dGVcbiAgICBjb25zdCB2aWcgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgci55ICsgci5oIC0gMjQsIDAsIHIueSArIHIuaCk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSg2NSwgNDIsIDE4LCAwKScpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNjUsIDQyLCAxOCwgMC4xOCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdChyLngsIHIueSArIHIuaCAtIDI0LCByLncsIDI0KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbGxlZ29yeVBsYW5lKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGxheW91dDogTWFwTGF5b3V0LFxuICAgIHN0YXRlOiBSZW5kZXJTdGF0ZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCByID0gbGF5b3V0LmFsbGVnb3J5UmVjdDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucmVjdChyLngsIHIueSwgci53LCByLmgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBCYXNlIGRlZXAgY3lhbm90eXBlIGZpbGxcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHIueSwgMCwgci55ICsgci5oKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBEMjUzRScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyMxMTMzNTQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzBCMUYzNCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdChyLngsIHIueSwgci53LCByLmgpO1xuXG4gICAgLy8gUmFzdGVyIGJsdWVwcmludCB0ZXh0dXJlXG4gICAgaWYgKHRoaXMuYXNzZXRzLmJsdWVwcmludCAmJiB0aGlzLmFzc2V0cy5ibHVlcHJpbnQuY29tcGxldGUpIHtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNjU7XG4gICAgICB0aGlzLmRyYXdDb3ZlckltYWdlKGN0eCwgdGhpcy5hc3NldHMuYmx1ZXByaW50LCByLngsIHIueSwgci53LCByLmgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICAvLyBCbHVlcHJpbnQgZmluZSBjb29yZGluYXRlIGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDIwNCwgMjQwLCAwLjA4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IGxheW91dC5jb21wYWN0ID8gMzYgOiA0ODtcbiAgICBmb3IgKGxldCB4ID0gc3RlcDsgeCA8IHIudzsgeCArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHIueSk7XG4gICAgICBjdHgubGluZVRvKHgsIHIueSArIHIuaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSByLnkgKyBzdGVwOyB5IDwgci55ICsgci5oOyB5ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHIudywgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29vcmRpbmF0ZSBSYWRhciBQbG90dGVyIFx1MjAxNCBjb25jZW50cmljIHJpbmdzICsgcmFkaWFsIHNwb2tlcyArIGdlbnRsZSBzd2VlcFxuICAgIGNvbnN0IGN4ID0gci53ICogMC41O1xuICAgIGNvbnN0IGN5ID0gci55ICsgci5oICogMC41MjtcbiAgICBjb25zdCBtYXhSYWQgPSBNYXRoLm1pbihyLncgKiAwLjQ0LCByLmggKiAwLjkyKTtcblxuICAgIGZvciAobGV0IHJpbmcgPSAxOyByaW5nIDw9IDQ7IHJpbmcrKykge1xuICAgICAgY29uc3QgcmFkID0gKG1heFJhZCAvIDQpICogcmluZztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByYWQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgIHJpbmcgPT09IDQgPyAncmdiYSgxNDgsIDIyMCwgMjU1LCAwLjIyKScgOiAncmdiYSgxNDgsIDIyMCwgMjU1LCAwLjEzKSc7XG4gICAgICBjdHguc2V0TGluZURhc2gocmluZyAlIDIgPT09IDAgPyBbXSA6IFs1LCA1XSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFJhZGlhbCBhemltdXRoIHNwb2tlc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMjIwLCAyNTUsIDAuMTApJztcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAzMCkge1xuICAgICAgY29uc3QgcmFkQW5nbGUgPSAoZGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3MocmFkQW5nbGUpICogbWF4UmFkLCBjeSArIE1hdGguc2luKHJhZEFuZ2xlKSAqIG1heFJhZCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU2xvdyB0cmFuc2x1Y2VudCByYWRhciBzdXJ2ZXkgc3dlZXBcbiAgICBjb25zdCBzd2VlcEFuZ2xlID0gKHN0YXRlLnRpbWUgKiAwLjI4KSAlIChNYXRoLlBJICogMik7XG4gICAgY29uc3Qgc3dlZXBHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgOCwgY3gsIGN5LCBtYXhSYWQpO1xuICAgIHN3ZWVwR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTE2LCAyMjQsIDI1NSwgMC4wMiknKTtcbiAgICBzd2VlcEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDExNiwgMjI0LCAyNTUsIDAuMTIpJyk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5KTtcbiAgICBjdHguYXJjKGN4LCBjeSwgbWF4UmFkLCBzd2VlcEFuZ2xlIC0gMC4zNSwgc3dlZXBBbmdsZSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzd2VlcEdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN3ZWVwIGxlYWRpbmcgbGluZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKHN3ZWVwQW5nbGUpICogbWF4UmFkLCBjeSArIE1hdGguc2luKHN3ZWVwQW5nbGUpICogbWF4UmFkKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDAsIDIzMiwgMjU1LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUGxhbmUgaGVhZGVyIHRhZyAodG9wLWxlZnQgb2YgYmx1ZXByaW50IHBsYW5lLCBiZWxvdyBkaXZpZGVyKVxuICAgIGN0eC5mb250ID0gYDYwMCAke2xheW91dC5jb21wYWN0ID8gMTAgOiAxMX1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNjIsIDIyMCwgMjQ4LCAwLjc4KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KHN0YXRlLm1hcC5hbGxlZ29yeVBsYW5lTGFiZWwsIDE0LCByLnkgKyA4KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIb3Jpem9uRGl2aWRlcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBsYXlvdXQ6IE1hcExheW91dCxcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeSA9IGxheW91dC5kaXZpZGVyWTtcbiAgICBjb25zdCB3ID0gbGF5b3V0LndpZHRoO1xuXG4gICAgLy8gQnJhc3MgZHJhZnRpbmcgYmFyXG4gICAgY29uc3QgYmFyR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCB5IC0gNCwgMCwgeSArIDQpO1xuICAgIGJhckdyYWQuYWRkQ29sb3JTdG9wKDAsICcjNUU0MjIyJyk7XG4gICAgYmFyR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJyNDOUEyNTUnKTtcbiAgICBiYXJHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnI0U0Qzc3RCcpO1xuICAgIGJhckdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMjYzQjUyJyk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gYmFyR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgeSAtIDMsIHcsIDYpO1xuXG4gICAgLy8gU3VidGxlIHRpY2sgbWFya3MgYWxvbmcgdGhlIGhvcml6b24gbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMjI0LCAxNjgsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCB0aWNrU3BhY2luZyA9IDQwO1xuICAgIGZvciAobGV0IHggPSB0aWNrU3BhY2luZzsgeCA8IHc7IHggKz0gdGlja1NwYWNpbmcpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgeSAtIDYpO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5ICsgNik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIGNvbXBhc3Mgcm9zZSBzZWFsXG4gICAgY29uc3QgZW1ibGVtU2l6ZSA9IGxheW91dC5jb21wYWN0ID8gMzAgOiAzODtcbiAgICBpZiAodGhpcy5hc3NldHMuY29tcGFzcyAmJiB0aGlzLmFzc2V0cy5jb21wYXNzLmNvbXBsZXRlKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSh3ICogMC41LCB5KTtcbiAgICAgIGN0eC5yb3RhdGUoTWF0aC5zaW4odGltZSAqIDAuMzUpICogMC4wOCk7XG4gICAgICBjdHguZHJhd0ltYWdlKFxuICAgICAgICB0aGlzLmFzc2V0cy5jb21wYXNzLFxuICAgICAgICAtZW1ibGVtU2l6ZSAqIDAuNSxcbiAgICAgICAgLWVtYmxlbVNpemUgKiAwLjUsXG4gICAgICAgIGVtYmxlbVNpemUsXG4gICAgICAgIGVtYmxlbVNpemVcbiAgICAgICk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JheShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwMDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIHAzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgZGl2aWRlclk6IG51bWJlcixcbiAgICByYXk6IExpbmtSYXksXG4gICAgaXNIb3ZlcmVkOiBib29sZWFuLFxuICAgIHRpbWU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBbYzEsIGMyXSA9IGdldFJheUNvbnRyb2xQb2ludHMocDAsIHAzLCBkaXZpZGVyWSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcblxuICAgIGlmIChyYXkudmVyaWZpZWQpIHtcbiAgICAgIC8vIFRyYW5zbHVjZW50IGx1bWlub3VzIGVtZXJhbGQtZ29sZCByaWJib25cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyhjMS54LCBjMS55LCBjMi54LCBjMi55LCBwMy54LCBwMy55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDkwLCAyMTIsIDE2MiwgMC4yNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDExO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oYzEueCwgYzEueSwgYzIueCwgYzIueSwgcDMueCwgcDMueSk7XG4gICAgICBjb25zdCBsaW5lR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChwMC54LCBwMC55LCBwMy54LCBwMy55KTtcbiAgICAgIGxpbmVHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxOTYsIDEzNCwgNDgsIDAuOTIpJyk7XG4gICAgICBsaW5lR3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgxMTYsIDIxOSwgMTc0LCAwLjkyKScpO1xuICAgICAgbGluZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyNiwgMjMyLCAyMjQsIDAuOTIpJyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBsaW5lR3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEJvdGFuaWNhbCBpbmstYmxvb20gbGVhdmVzICYgYmxvc3NvbXMgdW5mdXJsaW5nIGFsb25nIHRoZSB2ZXJpZmllZCByYXlcbiAgICAgIHRoaXMuZHJhd0JvdGFuaWNhbFZpbmUoY3R4LCBwMCwgYzEsIGMyLCBwMywgcmF5LmJsb29tUHJvZ3Jlc3MsIHRpbWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQZW5kaW5nIHRyYW5zbHVjZW50IGNvbm5lY3RpbmcgcmF5XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oYzEueCwgYzEueSwgYzIueCwgYzIueSwgcDMueCwgcDMueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyZWRcbiAgICAgICAgPyAncmdiYSgyNDQsIDE1MiwgOTIsIDAuMzYpJ1xuICAgICAgICA6ICdyZ2JhKDIzMiwgMTkyLCAxMDQsIDAuMjIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyAxMiA6IDk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyhjMS54LCBjMS55LCBjMi54LCBjMi55LCBwMy54LCBwMy55KTtcbiAgICAgIGNvbnN0IHBlbmRpbmdHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHAwLngsIHAwLnksIHAzLngsIHAzLnkpO1xuICAgICAgcGVuZGluZ0dyYWQuYWRkQ29sb3JTdG9wKDAsIGlzSG92ZXJlZCA/ICcjRDk1RDM5JyA6ICcjQjg3QzJFJyk7XG4gICAgICBwZW5kaW5nR3JhZC5hZGRDb2xvclN0b3AoMC41LCBpc0hvdmVyZWQgPyAnI0Y0QTI2MScgOiAnI0YzQ0Y3QScpO1xuICAgICAgcGVuZGluZ0dyYWQuYWRkQ29sb3JTdG9wKDEsIGlzSG92ZXJlZCA/ICcjRjRBMjYxJyA6ICcjOEFEOEY4Jyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwZW5kaW5nR3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyAzIDogMi4yO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs4LCA2XSk7XG4gICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGltZSAqIDIyO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gVHJhdmVsaW5nIHRyYW5zbHVjZW50IGxpZ2h0IG1vdGVzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gKCh0aW1lICogMC4yOCArIGkgLyAzKSAlIDEpO1xuICAgICAgICBjb25zdCBwdCA9IHNhbXBsZUN1YmljQmV6aWVyKHAwLCBjMSwgYzIsIHAzLCB0KTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB0LngsIHB0LnksIGlzSG92ZXJlZCA/IDMuNSA6IDIuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaXNIb3ZlcmVkXG4gICAgICAgICAgPyAncmdiYSgyNTUsIDE5OCwgMTM0LCAwLjk1KSdcbiAgICAgICAgICA6ICdyZ2JhKDI1NSwgMjQwLCAxODgsIDAuODUpJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gSG92ZXIgcmVtb3ZlIGJhZGdlIG5lYXIgbWlkcG9pbnRcbiAgICAgIGlmIChpc0hvdmVyZWQpIHtcbiAgICAgICAgY29uc3QgbWlkID0gc2FtcGxlQ3ViaWNCZXppZXIocDAsIGMxLCBjMiwgcDMsIDAuNSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzMCwgMTgsIDEyLCAwLjg4KSc7XG4gICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgbWlkLnggLSA0MiwgbWlkLnkgLSAxMiwgODQsIDI0LCAxMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NCwgMTYyLCA5NywgMC44NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5mb250ID0gJzYwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZDRTZDMic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjdHguZmlsbFRleHQoJ1x1MDBENyBSZW1vdmUnLCBtaWQueCwgbWlkLnkgKyAwLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCb3RhbmljYWxWaW5lKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHAwOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgYzE6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgICBjMjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIHAzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgcHJvZ3Jlc3M6IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdGlvbnMgPSBbMC4yMiwgMC40MiwgMC41OCwgMC43OF07XG4gICAgZm9yIChsZXQgaWR4ID0gMDsgaWR4IDwgc3RhdGlvbnMubGVuZ3RoOyBpZHgrKykge1xuICAgICAgY29uc3QgdCA9IHN0YXRpb25zW2lkeF07XG4gICAgICBjb25zdCBsb2NhbFAgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAocHJvZ3Jlc3MgLSBpZHggKiAwLjEyKSAqIDEuOSkpO1xuICAgICAgaWYgKGxvY2FsUCA8PSAwLjAyKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcHQgPSBzYW1wbGVDdWJpY0JlemllcihwMCwgYzEsIGMyLCBwMywgdCk7XG4gICAgICBjb25zdCBwdE5leHQgPSBzYW1wbGVDdWJpY0JlemllcihwMCwgYzEsIGMyLCBwMywgTWF0aC5taW4oMSwgdCArIDAuMDIpKTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihwdE5leHQueSAtIHB0LnksIHB0TmV4dC54IC0gcHQueCk7XG4gICAgICBjb25zdCBzaWRlID0gaWR4ICUgMiA9PT0gMCA/IDEgOiAtMTtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aW1lICogMS44ICsgaWR4ICogMS41KSAqIDAuMDg7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHB0LngsIHB0LnkpO1xuICAgICAgY3R4LnJvdGF0ZShhbmdsZSArIHNpZGUgKiAoMC42OCArIHN3YXkpKTtcbiAgICAgIGN0eC5zY2FsZShsb2NhbFAsIGxvY2FsUCk7XG5cbiAgICAgIC8vIEluayBsZWFmXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNywgLTYsIDE0LCAwKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDcsIDYsIDAsIDApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHQgPCAwLjUgPyAncmdiYSg1NiwgMTI4LCA4NiwgMC43OCknIDogJ3JnYmEoOTgsIDIxNCwgMTc0LCAwLjcyKSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdCA8IDAuNSA/ICdyZ2JhKDM0LCA3MiwgNDYsIDAuODUpJyA6ICdyZ2JhKDE4MiwgMjQ4LCAyMjQsIDAuODUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAwLjk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIE9wcG9zaXRlIHNtYWxsIGJ1ZCAvIGJsb3Nzb20gb24gbWlkZGxlIHN0YXRpb25zXG4gICAgICBpZiAoaWR4ID09PSAxIHx8IGlkeCA9PT0gMikge1xuICAgICAgICBjdHgucm90YXRlKC1zaWRlICogMS4zNSk7XG4gICAgICAgIGNvbnN0IHBldGFscyA9IDU7XG4gICAgICAgIGZvciAobGV0IHAgPSAwOyBwIDwgcGV0YWxzOyBwKyspIHtcbiAgICAgICAgICBjb25zdCBhID0gKHAgLyBwZXRhbHMpICogTWF0aC5QSSAqIDI7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5lbGxpcHNlKFxuICAgICAgICAgICAgTWF0aC5jb3MoYSkgKiA0LjUsXG4gICAgICAgICAgICBNYXRoLnNpbihhKSAqIDQuNSxcbiAgICAgICAgICAgIDMuMixcbiAgICAgICAgICAgIDIuMSxcbiAgICAgICAgICAgIGEsXG4gICAgICAgICAgICAwLFxuICAgICAgICAgICAgTWF0aC5QSSAqIDJcbiAgICAgICAgICApO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBpZHggPT09IDEgPyAncmdiYSgyMjYsIDEwOCwgNzIsIDAuODgpJyA6ICdyZ2JhKDI0NiwgMjA2LCAxMDIsIDAuOTApJztcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCAyLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGNkQ4JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcmFmdFJheShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwMDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIHAzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgZGl2aWRlclk6IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgW2MxLCBjMl0gPSBnZXRSYXlDb250cm9sUG9pbnRzKHAwLCBwMywgZGl2aWRlclkpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgY3R4LmJlemllckN1cnZlVG8oYzEueCwgYzEueSwgYzIueCwgYzIueSwgcDMueCwgcDMueSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ4LCAyMTQsIDEyMCwgMC4zMCknO1xuICAgIGN0eC5saW5lV2lkdGggPSA4O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKGMxLngsIGMxLnksIGMyLngsIGMyLnksIHAzLngsIHAzLnkpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjI2LCAxNDIsIDAuOTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDVdKTtcbiAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGltZSAqIDI4O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U211ZGdlU3RhaW4oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YWluOiBTbXVkZ2VTdGFpbik6IHZvaWQge1xuICAgIGNvbnN0IHJhdGlvID0gc3RhaW4ubGlmZSAvIHN0YWluLm1heExpZmU7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCByYXRpbyAqIDEuNCkgKiAwLjU1O1xuICAgIGlmIChhbHBoYSA8PSAwLjAxKSByZXR1cm47XG5cbiAgICBjb25zdCBwb2ludHMgPSBbXG4gICAgICB7IHg6IHN0YWluLngsIHk6IHN0YWluLnksIHI6IDI4IH0sXG4gICAgICB7IHg6IChzdGFpbi54ICsgc3RhaW4ueDIpICogMC41LCB5OiAoc3RhaW4ueSArIHN0YWluLnkyKSAqIDAuNSwgcjogMjIgfSxcbiAgICAgIHsgeDogc3RhaW4ueDIsIHk6IHN0YWluLnkyLCByOiAyOCB9LFxuICAgIF07XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9pbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwdCA9IHBvaW50c1tpXTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocHQueCwgcHQueSwgMiwgcHQueCwgcHQueSwgcHQucik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyMiwgMTYsIDE4LCAke2FscGhhfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDM4LCAyNCwgMjgsICR7YWxwaGEgKiAwLjcyfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDM4LCAyNCwgMjgsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHQueCwgcHQueSwgcHQuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gT3JnYW5pYyBpbmsgc3BsYXR0ZXIgZHJvcGxldHNcbiAgICAgIGZvciAobGV0IGQgPSAwOyBkIDwgNTsgZCsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IHN0YWluLnNlZWQgKyBpICogMi4xICsgZCAqIDEuMjU7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBwdC5yICogKDAuNTUgKyAoKGQgKiAxNykgJSAxMCkgKiAwLjA2KTtcbiAgICAgICAgY29uc3QgZHIgPSAyICsgKChkICsgaSkgJSAzKSAqIDEuMztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB0LnggKyBNYXRoLmNvcyhhbmcpICogZGlzdCwgcHQueSArIE1hdGguc2luKGFuZykgKiBkaXN0LCBkciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQsIDE2LCAxOCwgJHthbHBoYSAqIDAuODV9KWA7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdOb2RlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIG5vZGU6IE1hcE5vZGVEZWYsXG4gICAgcG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0sXG4gICAgbGF5b3V0OiBNYXBMYXlvdXQsXG4gICAgb3B0czoge1xuICAgICAgaXNTZWxlY3RlZDogYm9vbGVhbjtcbiAgICAgIGlzSG92ZXJlZDogYm9vbGVhbjtcbiAgICAgIGlzVmVyaWZpZWQ6IGJvb2xlYW47XG4gICAgICBpc0xpbmtlZDogYm9vbGVhbjtcbiAgICAgIHRpbWU6IG51bWJlcjtcbiAgICB9XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSBsYXlvdXQubm9kZVJhZGl1cztcbiAgICBjb25zdCBpc1N1cmZhY2UgPSBub2RlLnBsYW5lID09PSAnc3VyZmFjZSc7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUocG9zLngsIHBvcy55KTtcblxuICAgIC8vIEhvdmVyIC8gU2VsZWN0aW9uIGNyb3NzaGFpciBoYWxvXG4gICAgaWYgKG9wdHMuaXNTZWxlY3RlZCB8fCBvcHRzLmlzSG92ZXJlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4ob3B0cy50aW1lICogNS4yKSAqIDAuMDg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIChyICsgOCkgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTdXJmYWNlXG4gICAgICAgID8gJ3JnYmEoMTc2LCAxMDgsIDI0LCAwLjc1KSdcbiAgICAgICAgOiAncmdiYSgxMjYsIDIyNCwgMjU1LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gb3B0cy5pc1NlbGVjdGVkID8gMi40IDogMS42O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIFZlcmlmaWVkIGJvdGFuaWNhbCBsYXVyZWwgd3JlYXRoIGFyb3VuZCBub2RlXG4gICAgaWYgKG9wdHMuaXNWZXJpZmllZCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICsgNS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1N1cmZhY2VcbiAgICAgICAgPyAncmdiYSg1NCwgMTM4LCA4NiwgMC44MiknXG4gICAgICAgIDogJ3JnYmEoMTA0LCAyMjgsIDE3OCwgMC44NiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gTWVkYWxsaW9uIHNoYWRvd1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDIsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTIsIDEwLCA4LCAwLjI4KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIE1lZGFsbGlvbiBib2R5XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGlmIChpc1N1cmZhY2UpIHtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoLXIgKiAwLjMsIC1yICogMC4zLCAyLCAwLCAwLCByKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDAsIG9wdHMuaXNWZXJpZmllZCA/ICcjRjZGNEUxJyA6ICcjRkRGNkUyJyk7XG4gICAgICBnLmFkZENvbG9yU3RvcCgxLCBvcHRzLmlzVmVyaWZpZWQgPyAnI0QyRTJDMicgOiAnI0RGQzc5NycpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoLXIgKiAwLjMsIC1yICogMC4zLCAyLCAwLCAwLCByKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDAsIG9wdHMuaXNWZXJpZmllZCA/ICcjMUI1MjVBJyA6ICcjMUQ0OTcyJyk7XG4gICAgICBnLmFkZENvbG9yU3RvcCgxLCBvcHRzLmlzVmVyaWZpZWQgPyAnIzEwMzUzRCcgOiAnIzBFMjk0NScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgfVxuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBNZWRhbGxpb24gYm9yZGVyXG4gICAgY3R4LmxpbmVXaWR0aCA9IG9wdHMuaXNTZWxlY3RlZCA/IDIuOCA6IDI7XG4gICAgaWYgKG9wdHMuaXNWZXJpZmllZCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTdXJmYWNlID8gJyMyRTdENEYnIDogJyM2Q0U2QjQnO1xuICAgIH0gZWxzZSBpZiAob3B0cy5pc1NlbGVjdGVkKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1N1cmZhY2UgPyAnI0I1NEIyNCcgOiAnI0Y2RDM3Nyc7XG4gICAgfSBlbHNlIGlmIChvcHRzLmlzTGlua2VkKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1N1cmZhY2UgPyAnI0E4NzQyNCcgOiAnI0U3QzE2OCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU3VyZmFjZSA/ICcjNkQ0QzJCJyA6ICcjN0JDOUVFJztcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgZmlsaWdyZWUgcmluZ1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIHIgLSAzLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1N1cmZhY2VcbiAgICAgID8gJ3JnYmEoMTA5LCA3NiwgNDMsIDAuMzApJ1xuICAgICAgOiAncmdiYSgxNTQsIDIyNCwgMjU1LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDAuOTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDcmlzcCB2ZWN0b3IgY2FydG9ncmFwaHkgaWNvbiBpbnNpZGUgbWVkYWxsaW9uXG4gICAgY29uc3QgaWNvbkNvbG9yID0gaXNTdXJmYWNlXG4gICAgICA/IG9wdHMuaXNWZXJpZmllZFxuICAgICAgICA/ICcjMjA1NjM1J1xuICAgICAgICA6ICcjM0UyNzE0J1xuICAgICAgOiBvcHRzLmlzVmVyaWZpZWRcbiAgICAgID8gJyM5RkY1RDAnXG4gICAgICA6ICcjQ0JFRkZGJztcbiAgICB0aGlzLmRyYXdOb2RlSWNvbihjdHgsIG5vZGUuaWNvbiwgciAqIDAuNDgsIGljb25Db2xvcik7XG5cbiAgICAvLyBMYWJlbCBDYXJ0b3VjaGUgUGxhdGUgYmVuZWF0aCBtZWRhbGxpb25cbiAgICBjb25zdCBmb250U2l6ZSA9IGxheW91dC5jb21wYWN0ID8gMTEuNSA6IDEzO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2ZvbnRTaXplfXB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGNvbnN0IHRleHRXID0gY3R4Lm1lYXN1cmVUZXh0KG5vZGUubGFiZWwpLndpZHRoO1xuICAgIGNvbnN0IHBsYXRlUGFkWCA9IGxheW91dC5jb21wYWN0ID8gOCA6IDEwO1xuICAgIGNvbnN0IHBsYXRlVyA9IHRleHRXICsgcGxhdGVQYWRYICogMjtcbiAgICBjb25zdCBwbGF0ZUggPSBsYXlvdXQuY29tcGFjdCA/IDIwIDogMjM7XG4gICAgY29uc3QgcGxhdGVZID0gciArIDY7XG5cbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC1wbGF0ZVcgKiAwLjUsIHBsYXRlWSwgcGxhdGVXLCBwbGF0ZUgsIDUpO1xuICAgIGlmIChpc1N1cmZhY2UpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBvcHRzLmlzU2VsZWN0ZWRcbiAgICAgICAgPyAncmdiYSg2NiwgMzYsIDE2LCAwLjk0KSdcbiAgICAgICAgOiAncmdiYSgyNTAsIDI0MSwgMjE4LCAwLjkzKSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gb3B0cy5pc1ZlcmlmaWVkXG4gICAgICAgID8gJyMyRTdENEYnXG4gICAgICAgIDogb3B0cy5pc1NlbGVjdGVkXG4gICAgICAgID8gJyNFM0IwNTInXG4gICAgICAgIDogJ3JnYmEoOTgsIDY4LCAzNiwgMC42NSknO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gb3B0cy5pc1NlbGVjdGVkXG4gICAgICAgID8gJ3JnYmEoMjIsIDY4LCAxMDQsIDAuOTYpJ1xuICAgICAgICA6ICdyZ2JhKDEwLCAyOSwgNDksIDAuOTIpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBvcHRzLmlzVmVyaWZpZWRcbiAgICAgICAgPyAnIzZDRTZCNCdcbiAgICAgICAgOiBvcHRzLmlzU2VsZWN0ZWRcbiAgICAgICAgPyAnI0Y2RDM3NydcbiAgICAgICAgOiAncmdiYSgxMjgsIDIwNiwgMjQ2LCAwLjU1KSc7XG4gICAgfVxuICAgIGN0eC5saW5lV2lkdGggPSAxLjE1O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc1N1cmZhY2VcbiAgICAgID8gb3B0cy5pc1NlbGVjdGVkXG4gICAgICAgID8gJyNGRkY0REMnXG4gICAgICAgIDogJyMyRDFDMEUnXG4gICAgICA6ICcjRThGN0ZGJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChub2RlLmxhYmVsLCAwLCBwbGF0ZVkgKyBwbGF0ZUggKiAwLjUgKyAwLjUpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd05vZGVJY29uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGljb246IHN0cmluZyxcbiAgICBzOiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMS42NTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcblxuICAgIHN3aXRjaCAoaWNvbikge1xuICAgICAgY2FzZSAnaGVsbSc6IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIHMgKiAwLjU4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiBzICogMC4yNSwgTWF0aC5zaW4oYSkgKiBzICogMC4yNSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIHMgKiAwLjkyLCBNYXRoLnNpbihhKSAqIHMgKiAwLjkyKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICd3YXZlcyc6IHtcbiAgICAgICAgZm9yIChjb25zdCBkeSBvZiBbLXMgKiAwLjI4LCBzICogMC4yOF0pIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbygtcyAqIDAuODUsIGR5KTtcbiAgICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygtcyAqIDAuNDIsIGR5IC0gcyAqIDAuNCwgMCwgZHkpO1xuICAgICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHMgKiAwLjQyLCBkeSArIHMgKiAwLjQsIHMgKiAwLjg1LCBkeSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc3dvcmRzJzoge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oLXMgKiAwLjcsIC1zICogMC43KTtcbiAgICAgICAgY3R4LmxpbmVUbyhzICogMC43LCBzICogMC43KTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzICogMC43LCAtcyAqIDAuNyk7XG4gICAgICAgIGN0eC5saW5lVG8oLXMgKiAwLjcsIHMgKiAwLjcpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnY29tcGFzcyc6IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDAsIC1zICogMC45KTtcbiAgICAgICAgY3R4LmxpbmVUbyhzICogMC4zNCwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8oMCwgcyAqIDAuOSk7XG4gICAgICAgIGN0eC5saW5lVG8oLXMgKiAwLjM0LCAwKTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCBzICogMC4xNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3JlZWYnOiB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygtcyAqIDAuODUsIHMgKiAwLjU1KTtcbiAgICAgICAgY3R4LmxpbmVUbygtcyAqIDAuMzUsIC1zICogMC41NSk7XG4gICAgICAgIGN0eC5saW5lVG8oMCwgcyAqIDAuMSk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuNCwgLXMgKiAwLjM1KTtcbiAgICAgICAgY3R4LmxpbmVUbyhzICogMC44NSwgcyAqIDAuNTUpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnYW5jaG9yJzoge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMCwgLXMgKiAwLjc1KTtcbiAgICAgICAgY3R4LmxpbmVUbygwLCBzICogMC43NSk7XG4gICAgICAgIGN0eC5tb3ZlVG8oLXMgKiAwLjQ1LCAtcyAqIDAuMzIpO1xuICAgICAgICBjdHgubGluZVRvKHMgKiAwLjQ1LCAtcyAqIDAuMzIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCBzICogMC4yNSwgcyAqIDAuNTgsIDAuMTUgKiBNYXRoLlBJLCAwLjg1ICogTWF0aC5QSSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdjcm93bic6IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKC1zICogMC43NSwgcyAqIDAuNDUpO1xuICAgICAgICBjdHgubGluZVRvKC1zICogMC43NSwgLXMgKiAwLjM1KTtcbiAgICAgICAgY3R4LmxpbmVUbygtcyAqIDAuMjUsIHMgKiAwLjA1KTtcbiAgICAgICAgY3R4LmxpbmVUbygwLCAtcyAqIDAuNTUpO1xuICAgICAgICBjdHgubGluZVRvKHMgKiAwLjI1LCBzICogMC4wNSk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuNzUsIC1zICogMC4zNSk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuNzUsIHMgKiAwLjQ1KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc2NhbGVzJzoge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMCwgLXMgKiAwLjc1KTtcbiAgICAgICAgY3R4LmxpbmVUbygwLCBzICogMC43NSk7XG4gICAgICAgIGN0eC5tb3ZlVG8oLXMgKiAwLjc1LCAtcyAqIDAuMzUpO1xuICAgICAgICBjdHgubGluZVRvKHMgKiAwLjc1LCAtcyAqIDAuMzUpO1xuICAgICAgICBjdHgubW92ZVRvKC1zICogMC40LCBzICogMC43NSk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuNCwgcyAqIDAuNzUpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygtcyAqIDAuNjUsIHMgKiAwLjA4LCBzICogMC4yNCwgMCwgTWF0aC5QSSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHMgKiAwLjY1LCBzICogMC4wOCwgcyAqIDAuMjQsIDAsIE1hdGguUEkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc3Rvcm0nOiB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhzICogMC4xNSwgLXMgKiAwLjgpO1xuICAgICAgICBjdHgubGluZVRvKC1zICogMC4zNSwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuMSwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8oLXMgKiAwLjIsIHMgKiAwLjgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZ2Vhcic6IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIHMgKiAwLjQ1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDM7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiBzICogMC41MiwgTWF0aC5zaW4oYSkgKiBzICogMC41Mik7XG4gICAgICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIHMgKiAwLjg1LCBNYXRoLnNpbihhKSAqIHMgKiAwLjg1KTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdwZW5kdWx1bSc6IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDAsIC1zICogMC44KTtcbiAgICAgICAgY3R4LmxpbmVUbyhzICogMC4zNSwgcyAqIDAuNDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzICogMC4zOCwgcyAqIDAuNTQsIHMgKiAwLjI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnYmVsbCc6IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIC1zICogMC4xLCBzICogMC41MiwgTWF0aC5QSSwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuNjgsIHMgKiAwLjQ4KTtcbiAgICAgICAgY3R4LmxpbmVUbygtcyAqIDAuNjgsIHMgKiAwLjQ4KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCBzICogMC42OCwgcyAqIDAuMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdzdW4nOiB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCBzICogMC4zOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA0O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKE1hdGguY29zKGEpICogcyAqIDAuNTYsIE1hdGguc2luKGEpICogcyAqIDAuNTYpO1xuICAgICAgICAgIGN0eC5saW5lVG8oTWF0aC5jb3MoYSkgKiBzICogMC44NSwgTWF0aC5zaW4oYSkgKiBzICogMC44NSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnd2FsbCc6XG4gICAgICBjYXNlICdwaWxsYXInOiB7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KC1zICogMC43MiwgLXMgKiAwLjUsIHMgKiAxLjQ0LCBzKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKC1zICogMC43MiwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8ocyAqIDAuNzIsIDApO1xuICAgICAgICBjdHgubW92ZVRvKDAsIC1zICogMC41KTtcbiAgICAgICAgY3R4LmxpbmVUbygwLCAwKTtcbiAgICAgICAgY3R4Lm1vdmVUbygtcyAqIDAuMzUsIDApO1xuICAgICAgICBjdHgubGluZVRvKC1zICogMC4zNSwgcyAqIDAuNSk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocyAqIDAuMzUsIDApO1xuICAgICAgICBjdHgubGluZVRvKHMgKiAwLjM1LCBzICogMC41KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3NlZWQnOlxuICAgICAgY2FzZSAnbGVhZic6XG4gICAgICBjYXNlICdvbGl2ZSc6XG4gICAgICBjYXNlICd3aGVhdCc6IHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKC1zICogMC41NSwgcyAqIDAuNik7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC1zICogMC4yLCAtcyAqIDAuNTUsIHMgKiAwLjY1LCAtcyAqIDAuNik7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHMgKiAwLjM1LCBzICogMC40NSwgLXMgKiAwLjU1LCBzICogMC42KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oLXMgKiAwLjU1LCBzICogMC42KTtcbiAgICAgICAgY3R4LmxpbmVUbyhzICogMC4zNSwgLXMgKiAwLjMpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZnJvc3QnOiB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyAzO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKC1NYXRoLmNvcyhhKSAqIHMgKiAwLjgsIC1NYXRoLnNpbihhKSAqIHMgKiAwLjgpO1xuICAgICAgICAgIGN0eC5saW5lVG8oTWF0aC5jb3MoYSkgKiBzICogMC44LCBNYXRoLnNpbihhKSAqIHMgKiAwLjgpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGRlZmF1bHQ6IHtcbiAgICAgICAgLy8gUmVmaW5lZCBzY2hvbGFybHkgZGlhbW9uZCAvIHF1aWxsIGdseXBoXG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygwLCAtcyAqIDAuNzgpO1xuICAgICAgICBjdHgubGluZVRvKHMgKiAwLjYyLCAwKTtcbiAgICAgICAgY3R4LmxpbmVUbygwLCBzICogMC43OCk7XG4gICAgICAgIGN0eC5saW5lVG8oLXMgKiAwLjYyLCAwKTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCBzICogMC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQZXRhbHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHBldGFsczogQmxvb21QZXRhbFtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHBldGFscykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAocC5saWZlIC8gcC5tYXhMaWZlKSAqIHAuYWxwaGEpO1xuICAgICAgaWYgKGFscGhhIDw9IDAuMDEpIGNvbnRpbnVlO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUocC54LCBwLnkpO1xuICAgICAgY3R4LnJvdGF0ZShwLmFuZ2xlKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBpZiAocC5raW5kID09PSAncGV0YWwnIHx8IHAua2luZCA9PT0gJ2xlYWYnKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgcC5zaXplLCBwLnNpemUgKiAwLjUyLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgcC5zaXplICogMC40NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb3ZlckltYWdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGltZzogSFRNTEltYWdlRWxlbWVudCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaW1nUmF0aW8gPSBpbWcubmF0dXJhbFdpZHRoIC8gTWF0aC5tYXgoMSwgaW1nLm5hdHVyYWxIZWlnaHQpO1xuICAgIGNvbnN0IGJveFJhdGlvID0gdyAvIE1hdGgubWF4KDEsIGgpO1xuICAgIGxldCBkdyA9IHc7XG4gICAgbGV0IGRoID0gaDtcbiAgICBsZXQgZHggPSB4O1xuICAgIGxldCBkeSA9IHk7XG4gICAgaWYgKGJveFJhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgIGRoID0gdyAvIGltZ1JhdGlvO1xuICAgICAgZHkgPSB5ICsgKGggLSBkaCkgKiAwLjU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGR3ID0gaCAqIGltZ1JhdGlvO1xuICAgICAgZHggPSB4ICsgKHcgLSBkdykgKiAwLjU7XG4gICAgfVxuICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCBkeCwgZHksIGR3LCBkaCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJyID0gTWF0aC5taW4ociwgdyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJyLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcnIpO1xuICAgIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCBycik7XG4gICAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCBycik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCBycik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQUxMRUdPUllfTUFQUyB9IGZyb20gJy4vZGF0YS9tYXBzJztcbmltcG9ydCB7IFNvdW5kU3lzdGVtIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBjb21wdXRlTGF5b3V0LFxuICBkaXN0YW5jZVRvUmF5LFxuICBnZXROb2RlUG9zaXRpb24sXG4gIGdldFJheUNvbnRyb2xQb2ludHMsXG4gIE1hcFJlbmRlcmVyLFxuICBzYW1wbGVDdWJpY0JlemllcixcbiAgdHlwZSBNYXBMYXlvdXQsXG4gIHR5cGUgUmVuZGVyQXNzZXRzLFxufSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHtcbiAgQWxsZWdvcnlNYXBEZWYsXG4gIEJsb29tUGV0YWwsXG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTYXZlRGF0YSxcbiAgR2FtZVNuYXBzaG90LFxuICBMaW5rUmF5LFxuICBNYXBOb2RlRGVmLFxuICBTbXVkZ2VTdGFpbixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2NoYXJ0aW5nX2FsbGVnb3J5X3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IEdhbWVTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRNYXBDb3VudDogMSxcbiAgY29tcGxldGVkTWFwczoge30sXG4gIHVubG9ja2VkQ29kZXhJZHM6IFtdLFxuICBjdXJyZW50TWFwSW5kZXg6IDAsXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIE1hcmdpbmFsaWFJbmZvIHtcbiAgcGxhbmVMYWJlbDogc3RyaW5nO1xuICBjYXRlZ29yeTogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBjbHVlOiBzdHJpbmc7XG4gIHRvbmU6ICduZXV0cmFsJyB8ICdzdXJmYWNlJyB8ICdhbGxlZ29yeScgfCAnc3VjY2VzcycgfCAnZXJyb3InO1xufVxuXG5leHBvcnQgY2xhc3MgQWxsZWdvcnlHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHJlbmRlcmVyID0gbmV3IE1hcFJlbmRlcmVyKCk7XG4gIHByaXZhdGUgc291bmQgPSBuZXcgU291bmRTeXN0ZW0oKTtcblxuICBwcml2YXRlIGxheW91dDogTWFwTGF5b3V0O1xuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IDA7XG5cbiAgcHJpdmF0ZSBzYXZlOiBHYW1lU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSBjdXJyZW50TWFwSW5kZXggPSAwO1xuICBwcml2YXRlIGludGVncml0eSA9IDEwMDtcbiAgcHJpdmF0ZSByYXlzOiBMaW5rUmF5W10gPSBbXTtcbiAgcHJpdmF0ZSBwZXRhbHM6IEJsb29tUGV0YWxbXSA9IFtdO1xuICBwcml2YXRlIHNtdWRnZXM6IFNtdWRnZVN0YWluW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGFrZUFtb3VudCA9IDA7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZE5vZGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZE5vZGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZFJheUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU291cmNlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdQb2ludDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcG9pbnRlckRvd25Qb3M6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpZERyYWdNb3ZlID0gZmFsc2U7XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgY29kZXhPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgY29kZXhUYWJJbmRleCA9IDA7XG4gIHByaXZhdGUgbWFwQ29tcGxldGVPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhdHVzRmxhc2g6IHsgdGV4dDogc3RyaW5nOyB0b25lOiAnc3VjY2VzcycgfCAnZXJyb3InIHwgJ25ldXRyYWwnOyB1bnRpbDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIG9uVWlDaGFuZ2U6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA9PT0gdHJ1ZTtcblxuICAgIHRoaXMubGF5b3V0ID0gY29tcHV0ZUxheW91dCh3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgc2V0VWlDaGFuZ2VIYW5kbGVyKGNiOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5vblVpQ2hhbmdlID0gY2I7XG4gIH1cblxuICBhc3luYyBpbml0KGFzc2V0czogUmVuZGVyQXNzZXRzKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRBc3NldHMoYXNzZXRzKTtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbdGhpcy5oeWRyYXRlU2F2ZSgpLCB0aGlzLnNvdW5kLnByZWxvYWQoKV0pO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmUsIHtcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgICAga2V5OiBTQVZFX0tFWSxcbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLm5vdGlmeVVpKCk7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8R2FtZVNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgY29uc3QgdW5sb2NrZWRDb3VudCA9IE51bWJlci5pc0Zpbml0ZShyYXc/LnVubG9ja2VkTWFwQ291bnQpXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKEFMTEVHT1JZX01BUFMubGVuZ3RoLCBOdW1iZXIocmF3LnVubG9ja2VkTWFwQ291bnQpKSlcbiAgICAgIDogMTtcbiAgICBjb25zdCBtYXBJZHggPSBOdW1iZXIuaXNGaW5pdGUocmF3Py5jdXJyZW50TWFwSW5kZXgpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKHVubG9ja2VkQ291bnQgLSAxLCBOdW1iZXIocmF3LmN1cnJlbnRNYXBJbmRleCkpKVxuICAgICAgOiAwO1xuXG4gICAgdGhpcy5zYXZlID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHVubG9ja2VkTWFwQ291bnQ6IHVubG9ja2VkQ291bnQsXG4gICAgICBjb21wbGV0ZWRNYXBzOlxuICAgICAgICByYXc/LmNvbXBsZXRlZE1hcHMgJiYgdHlwZW9mIHJhdy5jb21wbGV0ZWRNYXBzID09PSAnb2JqZWN0J1xuICAgICAgICAgID8geyAuLi5yYXcuY29tcGxldGVkTWFwcyB9XG4gICAgICAgICAgOiB7fSxcbiAgICAgIHVubG9ja2VkQ29kZXhJZHM6IEFycmF5LmlzQXJyYXkocmF3Py51bmxvY2tlZENvZGV4SWRzKVxuICAgICAgICA/IFsuLi5yYXcudW5sb2NrZWRDb2RleElkc11cbiAgICAgICAgOiBbXSxcbiAgICAgIGN1cnJlbnRNYXBJbmRleDogbWFwSWR4LFxuICAgIH07XG4gICAgdGhpcy5jdXJyZW50TWFwSW5kZXggPSBtYXBJZHg7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5jdXJyZW50TWFwSW5kZXggPSB0aGlzLmN1cnJlbnRNYXBJbmRleDtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIGdldCBjdXJyZW50TWFwKCk6IEFsbGVnb3J5TWFwRGVmIHtcbiAgICByZXR1cm4gQUxMRUdPUllfTUFQU1t0aGlzLmN1cnJlbnRNYXBJbmRleF0gPz8gQUxMRUdPUllfTUFQU1swXTtcbiAgfVxuXG4gIGdldFNhdmVEYXRhKCk6IEdhbWVTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHRoaXMuc2F2ZTtcbiAgfVxuXG4gIGdldENvZGV4VGFiSW5kZXgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5jb2RleFRhYkluZGV4O1xuICB9XG5cbiAgc2V0Q29kZXhUYWJJbmRleChpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY29kZXhUYWJJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEFMTEVHT1JZX01BUFMubGVuZ3RoIC0gMSwgaWR4KSk7XG4gICAgdGhpcy5zb3VuZC5wbGF5UGFnZSgpO1xuICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3QgbWFwID0gdGhpcy5jdXJyZW50TWFwO1xuICAgIGNvbnN0IHZlcmlmaWVkQ291bnQgPSB0aGlzLnJheXMuZmlsdGVyKChyKSA9PiByLnZlcmlmaWVkKS5sZW5ndGg7XG4gICAgY29uc3QgcGVuZGluZ0NvdW50ID0gdGhpcy5yYXlzLmZpbHRlcigocikgPT4gIXIudmVyaWZpZWQpLmxlbmd0aDtcbiAgICBjb25zdCBjb21wbGV0ZWRNYXBzQ291bnQgPSBPYmplY3QudmFsdWVzKHRoaXMuc2F2ZS5jb21wbGV0ZWRNYXBzKS5maWx0ZXIoXG4gICAgICAobSkgPT4gbS5jb21wbGV0ZWRcbiAgICApLmxlbmd0aDtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHZlcmlmaWVkQ291bnQgKiAxMDAgKyBjb21wbGV0ZWRNYXBzQ291bnQgKiA2MDAsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHRoaXMuaW50ZWdyaXR5IC8gMjUpKSxcbiAgICAgIG1hcEluZGV4OiB0aGlzLmN1cnJlbnRNYXBJbmRleCxcbiAgICAgIG1hcElkOiBtYXAuaWQsXG4gICAgICBtYXBUaXRsZTogbWFwLnRpdGxlLFxuICAgICAgaW50ZWdyaXR5OiB0aGlzLmludGVncml0eSxcbiAgICAgIHZlcmlmaWVkQ291bnQsXG4gICAgICBwZW5kaW5nQ291bnQsXG4gICAgICB0b3RhbFBhaXJzOiBtYXAubm9kZXMuZmlsdGVyKChuKSA9PiBuLnBsYW5lID09PSAnc3VyZmFjZScpLmxlbmd0aCxcbiAgICAgIHVubG9ja2VkTWFwczogdGhpcy5zYXZlLnVubG9ja2VkTWFwQ291bnQsXG4gICAgICB1bmxvY2tlZENvZGV4OiB0aGlzLnNhdmUudW5sb2NrZWRDb2RleElkcy5sZW5ndGgsXG4gICAgICBjb2RleE9wZW46IHRoaXMuY29kZXhPcGVuLFxuICAgICAgbWFwQ29tcGxldGVPcGVuOiB0aGlzLm1hcENvbXBsZXRlT3BlbixcbiAgICAgIG11dGVkOiB0aGlzLnNvdW5kLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZE5vZGVJZDogdGhpcy5zZWxlY3RlZE5vZGVJZCxcbiAgICAgICAgaG92ZXJlZE5vZGVJZDogdGhpcy5ob3ZlcmVkTm9kZUlkLFxuICAgICAgICBjb21wbGV0ZWRNYXBzQ291bnQsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBnZXRNYXJnaW5hbGlhKCk6IE1hcmdpbmFsaWFJbmZvIHtcbiAgICBjb25zdCBpbnNwZWN0SWQgPSB0aGlzLmhvdmVyZWROb2RlSWQgPz8gdGhpcy5zZWxlY3RlZE5vZGVJZDtcbiAgICBpZiAoaW5zcGVjdElkKSB7XG4gICAgICBjb25zdCBub2RlID0gdGhpcy5jdXJyZW50TWFwLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGluc3BlY3RJZCk7XG4gICAgICBpZiAobm9kZSkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHBsYW5lTGFiZWw6IG5vZGUucGxhbmUgPT09ICdzdXJmYWNlJyA/ICdTVVJGQUNFJyA6ICdBTExFR09SWScsXG4gICAgICAgICAgY2F0ZWdvcnk6IG5vZGUuY2F0ZWdvcnkudG9VcHBlckNhc2UoKSxcbiAgICAgICAgICB0aXRsZTogbm9kZS5sYWJlbCxcbiAgICAgICAgICBjbHVlOiBub2RlLmNsdWUsXG4gICAgICAgICAgdG9uZTogbm9kZS5wbGFuZSA9PT0gJ3N1cmZhY2UnID8gJ3N1cmZhY2UnIDogJ2FsbGVnb3J5JyxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0dXNGbGFzaCAmJiB0aGlzLnRpbWUgPCB0aGlzLnN0YXR1c0ZsYXNoLnVudGlsKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBwbGFuZUxhYmVsOiAnVkVSSUZJQ0FUSU9OJyxcbiAgICAgICAgY2F0ZWdvcnk6IHRoaXMuc3RhdHVzRmxhc2gudG9uZSA9PT0gJ3N1Y2Nlc3MnID8gJ0NPTlNJU1RFTlQnIDogJ0RJU1NPTkFOQ0UnLFxuICAgICAgICB0aXRsZTogdGhpcy5jdXJyZW50TWFwLnRpdGxlLFxuICAgICAgICBjbHVlOiB0aGlzLnN0YXR1c0ZsYXNoLnRleHQsXG4gICAgICAgIHRvbmU6IHRoaXMuc3RhdHVzRmxhc2gudG9uZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgdmVyYiA9IHRoaXMuaXNUb3VjaERldmljZSA/ICdUYXAgb3IgZHJhZycgOiAnQ2xpY2sgb3IgZHJhZyc7XG4gICAgY29uc3QgcmVtb3ZlVmVyYiA9IHRoaXMuaXNUb3VjaERldmljZSA/ICdUYXAnIDogJ0NsaWNrJztcbiAgICByZXR1cm4ge1xuICAgICAgcGxhbmVMYWJlbDogJ01BUkdJTkFMSUEnLFxuICAgICAgY2F0ZWdvcnk6ICdHVUlERScsXG4gICAgICB0aXRsZTogdGhpcy5jdXJyZW50TWFwLnRpdGxlLFxuICAgICAgY2x1ZTogYCR7dmVyYn0gYSBTdXJmYWNlIG5vZGUgdG8gaXRzIEFsbGVnb3JpY2FsIGNvdW50ZXJwYXJ0LiAke3JlbW92ZVZlcmJ9IGFuIHVudmVyaWZpZWQgcmF5IHRvIHJlbW92ZSBpdCwgdGhlbiBWZXJpZnkgTGlua3MuYCxcbiAgICAgIHRvbmU6ICduZXV0cmFsJyxcbiAgICB9O1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlQYWdlKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5jb2RleE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLm1hcENvbXBsZXRlT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgfVxuXG4gIHNlbGVjdE1hcChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBBTExFR09SWV9NQVBTLmxlbmd0aCkgcmV0dXJuO1xuICAgIGlmIChpbmRleCA+PSB0aGlzLnNhdmUudW5sb2NrZWRNYXBDb3VudCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheVBhZ2UoKTtcbiAgICB0aGlzLmN1cnJlbnRNYXBJbmRleCA9IGluZGV4O1xuICAgIHRoaXMucmVzZXRDdXJyZW50TWFwKCk7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgfVxuXG4gIHJlc2V0Q3VycmVudE1hcCgpOiB2b2lkIHtcbiAgICB0aGlzLnJheXMgPSBbXTtcbiAgICB0aGlzLnBldGFscyA9IFtdO1xuICAgIHRoaXMuc211ZGdlcyA9IFtdO1xuICAgIHRoaXMuaW50ZWdyaXR5ID0gMTAwO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZE5vZGVJZCA9IG51bGw7XG4gICAgdGhpcy5ob3ZlcmVkUmF5SWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1NvdXJjZUlkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdQb2ludCA9IG51bGw7XG4gICAgdGhpcy5tYXBDb21wbGV0ZU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnN0YXR1c0ZsYXNoID0gbnVsbDtcbiAgICB0aGlzLm5vdGlmeVVpKCk7XG4gIH1cblxuICBjbGVhclVudmVyaWZpZWRSYXlzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJlZm9yZSA9IHRoaXMucmF5cy5sZW5ndGg7XG4gICAgdGhpcy5yYXlzID0gdGhpcy5yYXlzLmZpbHRlcigocikgPT4gci52ZXJpZmllZCk7XG4gICAgaWYgKHRoaXMucmF5cy5sZW5ndGggIT09IGJlZm9yZSkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UGFnZSgpO1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLm5vdGlmeVVpKCk7XG4gICAgfVxuICB9XG5cbiAgb3BlbkNvZGV4KHRhYkluZGV4PzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheVBhZ2UoKTtcbiAgICBpZiAodHlwZW9mIHRhYkluZGV4ID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5jb2RleFRhYkluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oQUxMRUdPUllfTUFQUy5sZW5ndGggLSAxLCB0YWJJbmRleCkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvZGV4VGFiSW5kZXggPSB0aGlzLmN1cnJlbnRNYXBJbmRleDtcbiAgICB9XG4gICAgdGhpcy5jb2RleE9wZW4gPSB0cnVlO1xuICAgIHRoaXMubWFwQ29tcGxldGVPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5ub3RpZnlVaSgpO1xuICB9XG5cbiAgY2xvc2VDb2RleCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY29kZXhPcGVuKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC5wbGF5UGFnZSgpO1xuICAgIHRoaXMuY29kZXhPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5ub3RpZnlVaSgpO1xuICB9XG5cbiAgY2xvc2VNYXBDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hcENvbXBsZXRlT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5ub3RpZnlVaSgpO1xuICB9XG5cbiAgbGlua05vZGVzKGlkQTogc3RyaW5nLCBpZEI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5vZGVBID0gdGhpcy5jdXJyZW50TWFwLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGlkQSk7XG4gICAgY29uc3Qgbm9kZUIgPSB0aGlzLmN1cnJlbnRNYXAubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gaWRCKTtcbiAgICBpZiAoIW5vZGVBIHx8ICFub2RlQiB8fCBub2RlQS5wbGFuZSA9PT0gbm9kZUIucGxhbmUpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHN1cmZhY2VOb2RlID0gbm9kZUEucGxhbmUgPT09ICdzdXJmYWNlJyA/IG5vZGVBIDogbm9kZUI7XG4gICAgY29uc3QgYWxsZWdvcnlOb2RlID0gbm9kZUEucGxhbmUgPT09ICdhbGxlZ29yeScgPyBub2RlQSA6IG5vZGVCO1xuXG4gICAgLy8gRG8gbm90IG92ZXJ3cml0ZSBhbHJlYWR5IHZlcmlmaWVkIG5vZGVzXG4gICAgY29uc3QgYWxyZWFkeVZlcmlmaWVkID0gdGhpcy5yYXlzLnNvbWUoXG4gICAgICAocikgPT5cbiAgICAgICAgci52ZXJpZmllZCAmJlxuICAgICAgICAoci5zdXJmYWNlSWQgPT09IHN1cmZhY2VOb2RlLmlkIHx8IHIuYWxsZWdvcnlJZCA9PT0gYWxsZWdvcnlOb2RlLmlkKVxuICAgICk7XG4gICAgaWYgKGFscmVhZHlWZXJpZmllZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gUmVwbGFjZSBhbnkgZXhpc3RpbmcgdW52ZXJpZmllZCByYXlzIGF0dGFjaGVkIHRvIGVpdGhlciBlbmRwb2ludFxuICAgIHRoaXMucmF5cyA9IHRoaXMucmF5cy5maWx0ZXIoXG4gICAgICAocikgPT5cbiAgICAgICAgci52ZXJpZmllZCB8fFxuICAgICAgICAoci5zdXJmYWNlSWQgIT09IHN1cmZhY2VOb2RlLmlkICYmIHIuYWxsZWdvcnlJZCAhPT0gYWxsZWdvcnlOb2RlLmlkKVxuICAgICk7XG5cbiAgICB0aGlzLnJheXMucHVzaCh7XG4gICAgICBpZDogYCR7c3VyZmFjZU5vZGUuaWR9X18ke2FsbGVnb3J5Tm9kZS5pZH1gLFxuICAgICAgc3VyZmFjZUlkOiBzdXJmYWNlTm9kZS5pZCxcbiAgICAgIGFsbGVnb3J5SWQ6IGFsbGVnb3J5Tm9kZS5pZCxcbiAgICAgIHZlcmlmaWVkOiBmYWxzZSxcbiAgICAgIGJsb29tUHJvZ3Jlc3M6IDAsXG4gICAgICBjcmVhdGVkQXQ6IHRoaXMudGltZSxcbiAgICB9KTtcblxuICAgIHRoaXMuc291bmQucGxheVF1aWxsKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgdGhpcy5ub3RpZnlVaSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgdmVyaWZ5TGlua3MoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBwZW5kaW5nID0gdGhpcy5yYXlzLmZpbHRlcigocikgPT4gIXIudmVyaWZpZWQpO1xuICAgIGlmIChwZW5kaW5nLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgbGV0IGNvcnJlY3RDb3VudCA9IDA7XG4gICAgbGV0IHdyb25nQ291bnQgPSAwO1xuICAgIGNvbnN0IGtlcHRSYXlzOiBMaW5rUmF5W10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgcmF5IG9mIHRoaXMucmF5cykge1xuICAgICAgaWYgKHJheS52ZXJpZmllZCkge1xuICAgICAgICBrZXB0UmF5cy5wdXNoKHJheSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzdXJmYWNlTm9kZSA9IHRoaXMuY3VycmVudE1hcC5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSByYXkuc3VyZmFjZUlkKTtcbiAgICAgIGNvbnN0IGFsbGVnb3J5Tm9kZSA9IHRoaXMuY3VycmVudE1hcC5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSByYXkuYWxsZWdvcnlJZCk7XG4gICAgICBpZiAoIXN1cmZhY2VOb2RlIHx8ICFhbGxlZ29yeU5vZGUpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBwMCA9IGdldE5vZGVQb3NpdGlvbihzdXJmYWNlTm9kZSwgdGhpcy5sYXlvdXQpO1xuICAgICAgY29uc3QgcDMgPSBnZXROb2RlUG9zaXRpb24oYWxsZWdvcnlOb2RlLCB0aGlzLmxheW91dCk7XG5cbiAgICAgIGlmIChzdXJmYWNlTm9kZS50YXJnZXRJZCA9PT0gYWxsZWdvcnlOb2RlLmlkKSB7XG4gICAgICAgIHJheS52ZXJpZmllZCA9IHRydWU7XG4gICAgICAgIHJheS5ibG9vbVByb2dyZXNzID0gMC4wMTtcbiAgICAgICAga2VwdFJheXMucHVzaChyYXkpO1xuICAgICAgICBjb3JyZWN0Q291bnQrKztcbiAgICAgICAgdGhpcy5zcGF3bkJsb29tQnVyc3QocDAsIHAzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHdyb25nQ291bnQrKztcbiAgICAgICAgdGhpcy5zbXVkZ2VzLnB1c2goe1xuICAgICAgICAgIHg6IHAwLngsXG4gICAgICAgICAgeTogcDAueSxcbiAgICAgICAgICB4MjogcDMueCxcbiAgICAgICAgICB5MjogcDMueSxcbiAgICAgICAgICBsaWZlOiAyLjMsXG4gICAgICAgICAgbWF4TGlmZTogMi4zLFxuICAgICAgICAgIHNlZWQ6IHRoaXMudGltZSAqIDMuNyArIHdyb25nQ291bnQgKiAxLjksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmF5cyA9IGtlcHRSYXlzO1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBudWxsO1xuXG4gICAgaWYgKHdyb25nQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmludGVncml0eSA9IE1hdGgubWF4KDI1LCB0aGlzLmludGVncml0eSAtIHdyb25nQ291bnQgKiAxMik7XG4gICAgICB0aGlzLnNoYWtlQW1vdW50ID0gTWF0aC5taW4oMSwgMC40NSArIHdyb25nQ291bnQgKiAwLjIpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U211ZGdlKCk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyMCwgMzAsIDIwXSk7XG4gICAgfVxuXG4gICAgaWYgKGNvcnJlY3RDb3VudCA+IDApIHtcbiAgICAgIHRoaXMuc291bmQucGxheUJsb29tKCk7XG4gICAgfVxuXG4gICAgaWYgKGNvcnJlY3RDb3VudCA+IDAgJiYgd3JvbmdDb3VudCA9PT0gMCkge1xuICAgICAgdGhpcy5zdGF0dXNGbGFzaCA9IHtcbiAgICAgICAgdGV4dDogYCR7Y29ycmVjdENvdW50fSBhbGxlZ29yaWNhbCBsaW5rJHtjb3JyZWN0Q291bnQgPiAxID8gJ3MnIDogJyd9IHZlcmlmaWVkISBUaGUgZXh0ZW5kZWQgbWV0YXBob3IgaG9sZHMgdHJ1ZS5gLFxuICAgICAgICB0b25lOiAnc3VjY2VzcycsXG4gICAgICAgIHVudGlsOiB0aGlzLnRpbWUgKyA0LjIsXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAod3JvbmdDb3VudCA+IDAgJiYgY29ycmVjdENvdW50ID09PSAwKSB7XG4gICAgICB0aGlzLnN0YXR1c0ZsYXNoID0ge1xuICAgICAgICB0ZXh0OiBgJHt3cm9uZ0NvdW50fSBpbmNvbnNpc3RlbnQgbGluayR7d3JvbmdDb3VudCA+IDEgPyAncycgOiAnJ30gc211ZGdlZC4gSW5zcGVjdCB0aGUgbWFyZ2luYWxpYSBjbHVlcyBhbmQgcmUtY2hhcnQuYCxcbiAgICAgICAgdG9uZTogJ2Vycm9yJyxcbiAgICAgICAgdW50aWw6IHRoaXMudGltZSArIDQuOCxcbiAgICAgIH07XG4gICAgfSBlbHNlIGlmIChjb3JyZWN0Q291bnQgPiAwICYmIHdyb25nQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLnN0YXR1c0ZsYXNoID0ge1xuICAgICAgICB0ZXh0OiBgJHtjb3JyZWN0Q291bnR9IGxpbmske2NvcnJlY3RDb3VudCA+IDEgPyAncycgOiAnJ30gYmxvb21lZDsgJHt3cm9uZ0NvdW50fSBzbXVkZ2VkIGFuZCBjbGVhcmVkIGZvciByZS1tYXBwaW5nLmAsXG4gICAgICAgIHRvbmU6ICdlcnJvcicsXG4gICAgICAgIHVudGlsOiB0aGlzLnRpbWUgKyA0LjgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIENoZWNrIG1hcCBjb21wbGV0aW9uXG4gICAgY29uc3QgdG90YWxQYWlycyA9IHRoaXMuY3VycmVudE1hcC5ub2Rlcy5maWx0ZXIoKG4pID0+IG4ucGxhbmUgPT09ICdzdXJmYWNlJykubGVuZ3RoO1xuICAgIGNvbnN0IHRvdGFsVmVyaWZpZWQgPSB0aGlzLnJheXMuZmlsdGVyKChyKSA9PiByLnZlcmlmaWVkKS5sZW5ndGg7XG4gICAgaWYgKHRvdGFsVmVyaWZpZWQgPj0gdG90YWxQYWlycykge1xuICAgICAgdGhpcy5oYW5kbGVNYXBDb21wbGV0ZSgpO1xuICAgIH1cblxuICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWFwQ29tcGxldGUoKTogdm9pZCB7XG4gICAgY29uc3QgbWFwID0gdGhpcy5jdXJyZW50TWFwO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLnNhdmUuY29tcGxldGVkTWFwc1ttYXAuaWRdO1xuICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRNYXBzW21hcC5pZF0gPSB7XG4gICAgICBjb21wbGV0ZWQ6IHRydWUsXG4gICAgICBiZXN0SW50ZWdyaXR5OiBNYXRoLm1heChwcmV2Py5iZXN0SW50ZWdyaXR5ID8/IDAsIHRoaXMuaW50ZWdyaXR5KSxcbiAgICB9O1xuXG4gICAgaWYgKCF0aGlzLnNhdmUudW5sb2NrZWRDb2RleElkcy5pbmNsdWRlcyhtYXAuaWQpKSB7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRDb2RleElkcy5wdXNoKG1hcC5pZCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNhdmUudW5sb2NrZWRNYXBDb3VudCA8IE1hdGgubWluKEFMTEVHT1JZX01BUFMubGVuZ3RoLCBtYXAuaW5kZXggKyAyKSkge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkTWFwQ291bnQgPSBNYXRoLm1pbihBTExFR09SWV9NQVBTLmxlbmd0aCwgbWFwLmluZGV4ICsgMik7XG4gICAgfVxuXG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIHRoaXMuc291bmQucGxheVZpY3RvcnkoKTtcbiAgICB0aGlzLm1hcENvbXBsZXRlT3BlbiA9IHRydWU7XG4gICAgdGhpcy5ub3RpZnlVaSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJsb29tQnVyc3QoXG4gICAgcDA6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgICBwMzogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IFtjMSwgYzJdID0gZ2V0UmF5Q29udHJvbFBvaW50cyhwMCwgcDMsIHRoaXMubGF5b3V0LmRpdmlkZXJZKTtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyNFMjZDNDgnLCAnI0Y0Qzk2MycsICcjNThDNDk2JywgJyNGRkYzQ0UnLCAnIzdBRENGMiddO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gKGkgKyAwLjUpIC8gMjQ7XG4gICAgICBjb25zdCBwdCA9IHNhbXBsZUN1YmljQmV6aWVyKHAwLCBjMSwgYzIsIHAzLCB0KTtcbiAgICAgIGNvbnN0IGFuZyA9IChpICogMi4zOTk5NikgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3Qgc3BkID0gMTggKyAoaSAlIDUpICogMTQ7XG4gICAgICB0aGlzLnBldGFscy5wdXNoKHtcbiAgICAgICAgeDogcHQueCxcbiAgICAgICAgeTogcHQueSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gOCxcbiAgICAgICAgYW5nbGU6IGFuZyxcbiAgICAgICAgdkFuZ2xlOiAoaSAlIDIgPT09IDAgPyAxIDogLTEpICogMi4yLFxuICAgICAgICBzaXplOiAzLjUgKyAoaSAlIDQpICogMS4zLFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICAgIGxpZmU6IDAuOSArIChpICUgNCkgKiAwLjI1LFxuICAgICAgICBtYXhMaWZlOiAxLjUsXG4gICAgICAgIGtpbmQ6IGkgJSAzID09PSAwID8gJ2xlYWYnIDogaSAlIDMgPT09IDEgPyAncGV0YWwnIDogJ3NwYXJrJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnVwZGF0ZShkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zaGFrZUFtb3VudCA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VBbW91bnQgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlQW1vdW50IC0gZHQgKiAyLjYpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcmF5IG9mIHRoaXMucmF5cykge1xuICAgICAgaWYgKHJheS52ZXJpZmllZCAmJiByYXkuYmxvb21Qcm9ncmVzcyA8IDEpIHtcbiAgICAgICAgcmF5LmJsb29tUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCByYXkuYmxvb21Qcm9ncmVzcyArIGR0ICogMS4zNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGV0YWxzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wZXRhbHNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wZXRhbHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk2O1xuICAgICAgcC52eSA9IHAudnkgKiAwLjk2ICsgMTAgKiBkdDtcbiAgICAgIHAuYW5nbGUgKz0gcC52QW5nbGUgKiBkdDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zbXVkZ2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnNtdWRnZXNbaV0ubGlmZSAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNtdWRnZXNbaV0ubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc211ZGdlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLmN0eCwgdGhpcy5sYXlvdXQsIHtcbiAgICAgIG1hcDogdGhpcy5jdXJyZW50TWFwLFxuICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgcmF5czogdGhpcy5yYXlzLFxuICAgICAgcGV0YWxzOiB0aGlzLnBldGFscyxcbiAgICAgIHNtdWRnZXM6IHRoaXMuc211ZGdlcyxcbiAgICAgIHNlbGVjdGVkTm9kZUlkOiB0aGlzLnNlbGVjdGVkTm9kZUlkLFxuICAgICAgaG92ZXJlZE5vZGVJZDogdGhpcy5ob3ZlcmVkTm9kZUlkLFxuICAgICAgaG92ZXJlZFJheUlkOiB0aGlzLmhvdmVyZWRSYXlJZCxcbiAgICAgIGRyYWdQb2ludDogdGhpcy5kcmFnUG9pbnQsXG4gICAgICBkcmFnU291cmNlSWQ6IHRoaXMuZHJhZ1NvdXJjZUlkLFxuICAgICAgc2hha2VBbW91bnQ6IHRoaXMuc2hha2VBbW91bnQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93TXM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3dNcyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBub3dNcztcblxuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMudXBkYXRlKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIGhpdFRlc3ROb2RlKHg6IG51bWJlciwgeTogbnVtYmVyKTogTWFwTm9kZURlZiB8IG51bGwge1xuICAgIGxldCBiZXN0OiBNYXBOb2RlRGVmIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gdGhpcy5sYXlvdXQuaGl0UmFkaXVzO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLmN1cnJlbnRNYXAubm9kZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IGdldE5vZGVQb3NpdGlvbihub2RlLCB0aGlzLmxheW91dCk7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh4IC0gcG9zLngsIHkgLSBwb3MueSk7XG4gICAgICBpZiAoZCA8PSBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3QgPSBub2RlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgaGl0VGVzdFVudmVyaWZpZWRSYXkoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBMaW5rUmF5IHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IExpbmtSYXkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSAxODtcbiAgICBmb3IgKGNvbnN0IHJheSBvZiB0aGlzLnJheXMpIHtcbiAgICAgIGlmIChyYXkudmVyaWZpZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc05vZGUgPSB0aGlzLmN1cnJlbnRNYXAubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gcmF5LnN1cmZhY2VJZCk7XG4gICAgICBjb25zdCBhTm9kZSA9IHRoaXMuY3VycmVudE1hcC5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSByYXkuYWxsZWdvcnlJZCk7XG4gICAgICBpZiAoIXNOb2RlIHx8ICFhTm9kZSkgY29udGludWU7XG4gICAgICBjb25zdCBwMCA9IGdldE5vZGVQb3NpdGlvbihzTm9kZSwgdGhpcy5sYXlvdXQpO1xuICAgICAgY29uc3QgcDMgPSBnZXROb2RlUG9zaXRpb24oYU5vZGUsIHRoaXMubGF5b3V0KTtcbiAgICAgIGNvbnN0IGQgPSBkaXN0YW5jZVRvUmF5KHgsIHksIHAwLCBwMywgdGhpcy5sYXlvdXQuZGl2aWRlclkpO1xuICAgICAgaWYgKGQgPD0gYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gcmF5O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q2FudmFzUG9pbnQoZTogUG9pbnRlckV2ZW50KTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgIHk6IGUuY2xpZW50WSAtIHJlY3QudG9wLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGlzTm9kZVZlcmlmaWVkKG5vZGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucmF5cy5zb21lKFxuICAgICAgKHIpID0+IHIudmVyaWZpZWQgJiYgKHIuc3VyZmFjZUlkID09PSBub2RlSWQgfHwgci5hbGxlZ29yeUlkID09PSBub2RlSWQpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlckRvd24gPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jb2RleE9wZW4gfHwgdGhpcy5tYXBDb21wbGV0ZU9wZW4pIHJldHVybjtcbiAgICBpZiAoZS5wb2ludGVyVHlwZSA9PT0gJ3RvdWNoJykgdGhpcy5pc1RvdWNoRGV2aWNlID0gdHJ1ZTtcblxuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBwdCA9IHRoaXMuZ2V0Q2FudmFzUG9pbnQoZSk7XG4gICAgdGhpcy5wb2ludGVyRG93blBvcyA9IHB0O1xuICAgIHRoaXMuZGlkRHJhZ01vdmUgPSBmYWxzZTtcblxuICAgIGNvbnN0IGhpdE5vZGUgPSB0aGlzLmhpdFRlc3ROb2RlKHB0LngsIHB0LnkpO1xuICAgIGlmIChoaXROb2RlKSB7XG4gICAgICBpZiAoIXRoaXMuaXNOb2RlVmVyaWZpZWQoaGl0Tm9kZS5pZCkpIHtcbiAgICAgICAgdGhpcy5kcmFnU291cmNlSWQgPSBoaXROb2RlLmlkO1xuICAgICAgICB0aGlzLmRyYWdQb2ludCA9IHB0O1xuICAgICAgfVxuICAgICAgdGhpcy5ob3ZlcmVkTm9kZUlkID0gaGl0Tm9kZS5pZDtcbiAgICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDbGlja2luZyBhbiB1bnZlcmlmaWVkIHJheSByZW1vdmVzIGl0XG4gICAgY29uc3QgaGl0UmF5ID0gdGhpcy5oaXRUZXN0VW52ZXJpZmllZFJheShwdC54LCBwdC55KTtcbiAgICBpZiAoaGl0UmF5KSB7XG4gICAgICB0aGlzLnJheXMgPSB0aGlzLnJheXMuZmlsdGVyKChyKSA9PiByLmlkICE9PSBoaXRSYXkuaWQpO1xuICAgICAgdGhpcy5ob3ZlcmVkUmF5SWQgPSBudWxsO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5UGFnZSgpO1xuICAgICAgdGhpcy5ub3RpZnlVaSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkTm9kZUlkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbnVsbDtcbiAgICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZSA9IChlOiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNvZGV4T3BlbiB8fCB0aGlzLm1hcENvbXBsZXRlT3BlbikgcmV0dXJuO1xuICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRDYW52YXNQb2ludChlKTtcblxuICAgIGlmICh0aGlzLmRyYWdTb3VyY2VJZCAmJiB0aGlzLnBvaW50ZXJEb3duUG9zKSB7XG4gICAgICBpZiAoTWF0aC5oeXBvdChwdC54IC0gdGhpcy5wb2ludGVyRG93blBvcy54LCBwdC55IC0gdGhpcy5wb2ludGVyRG93blBvcy55KSA+IDgpIHtcbiAgICAgICAgdGhpcy5kaWREcmFnTW92ZSA9IHRydWU7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdQb2ludCA9IHB0O1xuICAgIH0gZWxzZSBpZiAodGhpcy5zZWxlY3RlZE5vZGVJZCAmJiBlLnBvaW50ZXJUeXBlID09PSAnbW91c2UnKSB7XG4gICAgICB0aGlzLmRyYWdQb2ludCA9IHB0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYWdQb2ludCA9IG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgaGl0Tm9kZSA9IHRoaXMuaGl0VGVzdE5vZGUocHQueCwgcHQueSk7XG4gICAgY29uc3QgcHJldkhvdmVyTm9kZSA9IHRoaXMuaG92ZXJlZE5vZGVJZDtcbiAgICB0aGlzLmhvdmVyZWROb2RlSWQgPSBoaXROb2RlPy5pZCA/PyBudWxsO1xuXG4gICAgY29uc3QgaGl0UmF5ID0gaGl0Tm9kZSA/IG51bGwgOiB0aGlzLmhpdFRlc3RVbnZlcmlmaWVkUmF5KHB0LngsIHB0LnkpO1xuICAgIHRoaXMuaG92ZXJlZFJheUlkID0gaGl0UmF5Py5pZCA/PyBudWxsO1xuXG4gICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID1cbiAgICAgIGhpdE5vZGUgfHwgaGl0UmF5ID8gJ3BvaW50ZXInIDogdGhpcy5kcmFnU291cmNlSWQgPyAnY3Jvc3NoYWlyJyA6ICdkZWZhdWx0JztcblxuICAgIGlmIChwcmV2SG92ZXJOb2RlICE9PSB0aGlzLmhvdmVyZWROb2RlSWQpIHtcbiAgICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAgPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jb2RleE9wZW4gfHwgdGhpcy5tYXBDb21wbGV0ZU9wZW4pIHJldHVybjtcbiAgICBjb25zdCBwdCA9IHRoaXMuZ2V0Q2FudmFzUG9pbnQoZSk7XG4gICAgY29uc3QgaGl0Tm9kZSA9IHRoaXMuaGl0VGVzdE5vZGUocHQueCwgcHQueSk7XG5cbiAgICBpZiAodGhpcy5kcmFnU291cmNlSWQgJiYgdGhpcy5kaWREcmFnTW92ZSkge1xuICAgICAgaWYgKGhpdE5vZGUgJiYgaGl0Tm9kZS5pZCAhPT0gdGhpcy5kcmFnU291cmNlSWQpIHtcbiAgICAgICAgdGhpcy5saW5rTm9kZXModGhpcy5kcmFnU291cmNlSWQsIGhpdE5vZGUuaWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmFnU291cmNlSWQgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnUG9pbnQgPSBudWxsO1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duUG9zID0gbnVsbDtcbiAgICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDbGljayAvIHRhcCBiZWhhdmlvclxuICAgIHRoaXMuZHJhZ1NvdXJjZUlkID0gbnVsbDtcbiAgICB0aGlzLnBvaW50ZXJEb3duUG9zID0gbnVsbDtcblxuICAgIGlmICghaGl0Tm9kZSkge1xuICAgICAgdGhpcy5kcmFnUG9pbnQgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmlzTm9kZVZlcmlmaWVkKGhpdE5vZGUuaWQpKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZWxlY3QoKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBoaXROb2RlLmlkO1xuICAgICAgdGhpcy5kcmFnUG9pbnQgPSBudWxsO1xuICAgICAgdGhpcy5ub3RpZnlVaSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5zZWxlY3RlZE5vZGVJZCkge1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IGhpdE5vZGUuaWQ7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZWxlY3QoKTtcbiAgICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZE5vZGVJZCA9PT0gaGl0Tm9kZS5pZCkge1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLmRyYWdQb2ludCA9IG51bGw7XG4gICAgICB0aGlzLm5vdGlmeVVpKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcHJldk5vZGUgPSB0aGlzLmN1cnJlbnRNYXAubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gdGhpcy5zZWxlY3RlZE5vZGVJZCk7XG4gICAgaWYgKHByZXZOb2RlICYmIHByZXZOb2RlLnBsYW5lICE9PSBoaXROb2RlLnBsYW5lICYmICF0aGlzLmlzTm9kZVZlcmlmaWVkKHByZXZOb2RlLmlkKSkge1xuICAgICAgdGhpcy5saW5rTm9kZXMocHJldk5vZGUuaWQsIGhpdE5vZGUuaWQpO1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLmRyYWdQb2ludCA9IG51bGw7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFN3aXRjaCBzZWxlY3Rpb24gdG8gbmV3bHkgY2xpY2tlZCBub2RlIG9uIHNhbWUgcGxhbmVcbiAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBoaXROb2RlLmlkO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2VsZWN0KCk7XG4gICAgfVxuICAgIHRoaXMubm90aWZ5VWkoKTtcbiAgfTtcblxuICBwcml2YXRlIGhhbmRsZUtleURvd24gPSAoZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIGlmICh0aGlzLmNvZGV4T3Blbikge1xuICAgICAgICB0aGlzLmNsb3NlQ29kZXgoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tYXBDb21wbGV0ZU9wZW4pIHtcbiAgICAgICAgdGhpcy5jbG9zZU1hcENvbXBsZXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWROb2RlSWQpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuZHJhZ1BvaW50ID0gbnVsbDtcbiAgICAgICAgdGhpcy5ub3RpZnlVaSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgIXRoaXMuY29kZXhPcGVuICYmICF0aGlzLm1hcENvbXBsZXRlT3Blbikge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy52ZXJpZnlMaW5rcygpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2MnKSB7XG4gICAgICBpZiAodGhpcy5jb2RleE9wZW4pIHRoaXMuY2xvc2VDb2RleCgpO1xuICAgICAgZWxzZSB0aGlzLm9wZW5Db2RleCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScgfHwgZS5rZXkgPT09ICcyJyB8fCBlLmtleSA9PT0gJzMnKSB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgIGlmIChpZHggPCB0aGlzLnNhdmUudW5sb2NrZWRNYXBDb3VudCkge1xuICAgICAgICB0aGlzLnNlbGVjdE1hcChpZHgpO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICByZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHcgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt3fXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHtofXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICAgIHRoaXMubGF5b3V0ID0gY29tcHV0ZUxheW91dCh3LCBoKTtcbiAgfTtcblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZVBvaW50ZXJEb3duKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXApO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5oYW5kbGVLZXlEb3duKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemUpO1xuICB9XG5cbiAgcHJpdmF0ZSBub3RpZnlVaSgpOiB2b2lkIHtcbiAgICB0aGlzLm9uVWlDaGFuZ2U/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBzZWxmLnNpbShzZWNvbmRzKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TWFwKGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZWxlY3RNYXAoaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIHZlcmlmeUxpbmtzKCkge1xuICAgICAgICBzZWxmLnZlcmlmeUxpbmtzKCk7XG4gICAgICB9LFxuICAgICAgbGlua05vZGVzKHN1cmZhY2VJZDogc3RyaW5nLCBhbGxlZ29yeUlkOiBzdHJpbmcpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYubGlua05vZGVzKHN1cmZhY2VJZCwgYWxsZWdvcnlJZCk7XG4gICAgICB9LFxuICAgICAgb3BlbkNvZGV4KG1hcEluZGV4PzogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYub3BlbkNvZGV4KG1hcEluZGV4KTtcbiAgICAgIH0sXG4gICAgICBjbG9zZUNvZGV4KCkge1xuICAgICAgICBzZWxmLmNsb3NlQ29kZXgoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLmNhbnZhcy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24pO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLmhhbmRsZVBvaW50ZXJVcCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24pO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBBTExFR09SWV9NQVBTIH0gZnJvbSAnLi9kYXRhL21hcHMnO1xuaW1wb3J0IHR5cGUgeyBBbGxlZ29yeUdhbWUgfSBmcm9tICcuL2dhbWUnO1xuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBnYW1lOiBBbGxlZ29yeUdhbWU7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXBUYWJzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGludGVncml0eVZhbHVlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGludGVncml0eUZpbGxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGlua3NDb3VudGVyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvZGV4QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb2RleENvdW50RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbWFyZ2luYWxpYUJhZGdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1hcmdpbmFsaWFUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXJnaW5hbGlhQ2x1ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2ZXJpZnlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNsZWFyQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvZGV4TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvZGV4VGFic0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb2RleEJvZHlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29kZXhDbG9zZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVRpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlUmFua0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZUludGVncml0eUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVVubG9ja0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZUNvZGV4QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZU5leHRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGdhbWU6IEFsbGVnb3J5R2FtZSkge1xuICAgIHRoaXMuZ2FtZSA9IGdhbWU7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucmVxKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5zdGFydEJ0biA9IHRoaXMucmVxKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLnJlcSgnaHVkLXJvb3QnKTtcbiAgICB0aGlzLm1hcFRhYnNFbCA9IHRoaXMucmVxKCdtYXAtdGFicycpO1xuICAgIHRoaXMuaW50ZWdyaXR5VmFsdWVFbCA9IHRoaXMucmVxKCdpbnRlZ3JpdHktdmFsdWUnKTtcbiAgICB0aGlzLmludGVncml0eUZpbGxFbCA9IHRoaXMucmVxKCdpbnRlZ3JpdHktZmlsbCcpO1xuICAgIHRoaXMubGlua3NDb3VudGVyRWwgPSB0aGlzLnJlcSgnbGlua3MtY291bnRlcicpO1xuICAgIHRoaXMuY29kZXhCdG4gPSB0aGlzLnJlcSgnYnRuLWNvZGV4JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jb2RleENvdW50RWwgPSB0aGlzLnJlcSgnY29kZXgtY291bnQnKTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLnJlcSgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMubWFyZ2luYWxpYUJhZGdlRWwgPSB0aGlzLnJlcSgnbWFyZ2luYWxpYS1iYWRnZScpO1xuICAgIHRoaXMubWFyZ2luYWxpYVRpdGxlRWwgPSB0aGlzLnJlcSgnbWFyZ2luYWxpYS10aXRsZScpO1xuICAgIHRoaXMubWFyZ2luYWxpYUNsdWVFbCA9IHRoaXMucmVxKCdtYXJnaW5hbGlhLWNsdWUnKTtcbiAgICB0aGlzLnZlcmlmeUJ0biA9IHRoaXMucmVxKCdidG4tdmVyaWZ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jbGVhckJ0biA9IHRoaXMucmVxKCdidG4tY2xlYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29kZXhNb2RhbCA9IHRoaXMucmVxKCdjb2RleC1tb2RhbCcpO1xuICAgIHRoaXMuY29kZXhUYWJzRWwgPSB0aGlzLnJlcSgnY29kZXgtdGFicycpO1xuICAgIHRoaXMuY29kZXhCb2R5RWwgPSB0aGlzLnJlcSgnY29kZXgtYm9keScpO1xuICAgIHRoaXMuY29kZXhDbG9zZUJ0biA9IHRoaXMucmVxKCdidG4tY29kZXgtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29tcGxldGVNb2RhbCA9IHRoaXMucmVxKCdjb21wbGV0ZS1tb2RhbCcpO1xuICAgIHRoaXMuY29tcGxldGVUaXRsZUVsID0gdGhpcy5yZXEoJ2NvbXBsZXRlLXRpdGxlJyk7XG4gICAgdGhpcy5jb21wbGV0ZVJhbmtFbCA9IHRoaXMucmVxKCdjb21wbGV0ZS1yYW5rJyk7XG4gICAgdGhpcy5jb21wbGV0ZUludGVncml0eUVsID0gdGhpcy5yZXEoJ2NvbXBsZXRlLWludGVncml0eScpO1xuICAgIHRoaXMuY29tcGxldGVVbmxvY2tFbCA9IHRoaXMucmVxKCdjb21wbGV0ZS11bmxvY2snKTtcbiAgICB0aGlzLmNvbXBsZXRlQ29kZXhCdG4gPSB0aGlzLnJlcSgnYnRuLWNvbXBsZXRlLWNvZGV4JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jb21wbGV0ZU5leHRCdG4gPSB0aGlzLnJlcSgnYnRuLWNvbXBsZXRlLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZ2FtZS5zdGFydEdhbWUoKSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLmdhbWUuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvZGV4QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5nYW1lLm9wZW5Db2RleCgpKTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmdhbWUudG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLnZlcmlmeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZ2FtZS52ZXJpZnlMaW5rcygpKTtcbiAgICB0aGlzLmNsZWFyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5nYW1lLmNsZWFyVW52ZXJpZmllZFJheXMoKSk7XG5cbiAgICB0aGlzLmNvZGV4Q2xvc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmdhbWUuY2xvc2VDb2RleCgpKTtcbiAgICB0aGlzLmNvZGV4TW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmNvZGV4TW9kYWwpIHRoaXMuZ2FtZS5jbG9zZUNvZGV4KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbXBsZXRlQ29kZXhCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdhbWUub3BlbkNvZGV4KHRoaXMuZ2FtZS5nZXRTbmFwc2hvdCgpLm1hcEluZGV4KTtcbiAgICB9KTtcbiAgICB0aGlzLmNvbXBsZXRlTmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdhbWUuZ2V0U25hcHNob3QoKTtcbiAgICAgIGlmIChzbmFwLm1hcEluZGV4ICsgMSA8IEFMTEVHT1JZX01BUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuZ2FtZS5zZWxlY3RNYXAoc25hcC5tYXBJbmRleCArIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5nYW1lLnJlc2V0Q3VycmVudE1hcCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc3luYygpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nYW1lLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuZ2FtZS5nZXRTYXZlRGF0YSgpO1xuXG4gICAgLy8gVGl0bGUgdnMgUGxheWluZ1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gPT09ICd0aXRsZScpO1xuXG4gICAgLy8gTWFwIHNlbGVjdG9yIHBpbGxzXG4gICAgdGhpcy5tYXBUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtYXAgb2YgQUxMRUdPUllfTUFQUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBtYXAuaW5kZXggPCBzYXZlLnVubG9ja2VkTWFwQ291bnQ7XG4gICAgICBjb25zdCBjb21wbGV0ZWQgPSBCb29sZWFuKHNhdmUuY29tcGxldGVkTWFwc1ttYXAuaWRdPy5jb21wbGV0ZWQpO1xuICAgICAgY29uc3QgYWN0aXZlID0gbWFwLmluZGV4ID09PSBzbmFwLm1hcEluZGV4O1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYG1hcC1waWxsJHthY3RpdmUgPyAnIGFjdGl2ZScgOiAnJ30ke3VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9JHtcbiAgICAgICAgY29tcGxldGVkID8gJyBjb21wbGV0ZWQnIDogJydcbiAgICAgIH1gO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gY29tcGxldGVkXG4gICAgICAgID8gYFx1MjcxMyAke21hcC5zaG9ydFRpdGxlfWBcbiAgICAgICAgOiB1bmxvY2tlZFxuICAgICAgICA/IG1hcC5zaG9ydFRpdGxlXG4gICAgICAgIDogYFx1RDgzRFx1REQxMiAke21hcC5zaG9ydFRpdGxlfWA7XG4gICAgICBidG4udGl0bGUgPSB1bmxvY2tlZFxuICAgICAgICA/IG1hcC50aXRsZVxuICAgICAgICA6IGBDb21wbGV0ZSB0aGUgcHJldmlvdXMgbWFwIHRvIHVubG9jayAke21hcC50aXRsZX1gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5nYW1lLnNlbGVjdE1hcChtYXAuaW5kZXgpKTtcbiAgICAgIHRoaXMubWFwVGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gSW50ZWdyaXR5IGdhdWdlICYgbGlua3MgY291bnRlclxuICAgIHRoaXMuaW50ZWdyaXR5VmFsdWVFbC50ZXh0Q29udGVudCA9IGAke3NuYXAuaW50ZWdyaXR5fSVgO1xuICAgIHRoaXMuaW50ZWdyaXR5RmlsbEVsLnN0eWxlLndpZHRoID0gYCR7c25hcC5pbnRlZ3JpdHl9JWA7XG4gICAgdGhpcy5pbnRlZ3JpdHlGaWxsRWwuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsIHNuYXAuaW50ZWdyaXR5IDwgNzUgJiYgc25hcC5pbnRlZ3JpdHkgPj0gNTApO1xuICAgIHRoaXMuaW50ZWdyaXR5RmlsbEVsLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIHNuYXAuaW50ZWdyaXR5IDwgNTApO1xuICAgIHRoaXMubGlua3NDb3VudGVyRWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnZlcmlmaWVkQ291bnR9LyR7c25hcC50b3RhbFBhaXJzfWA7XG5cbiAgICAvLyBDb2RleCAmIE11dGVcbiAgICB0aGlzLmNvZGV4Q291bnRFbC50ZXh0Q29udGVudCA9IGAke3NuYXAudW5sb2NrZWRDb2RleH0vJHtBTExFR09SWV9NQVBTLmxlbmd0aH1gO1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHNuYXAubXV0ZWQgPyAnTXV0ZWQnIDogJ0F1ZGlvJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgc25hcC5tdXRlZCA/ICdVbm11dGUgYXVkaW8nIDogJ011dGUgYXVkaW8nKTtcblxuICAgIC8vIE1hcmdpbmFsaWEgc3RyaXBcbiAgICBjb25zdCBtYXJnID0gdGhpcy5nYW1lLmdldE1hcmdpbmFsaWEoKTtcbiAgICB0aGlzLm1hcmdpbmFsaWFCYWRnZUVsLnRleHRDb250ZW50ID0gYCR7bWFyZy5wbGFuZUxhYmVsfSBcdTAwQjcgJHttYXJnLmNhdGVnb3J5fWA7XG4gICAgdGhpcy5tYXJnaW5hbGlhQmFkZ2VFbC5jbGFzc05hbWUgPSBgbWFyZ2luYWxpYS1iYWRnZSB0b25lLSR7bWFyZy50b25lfWA7XG4gICAgdGhpcy5tYXJnaW5hbGlhVGl0bGVFbC50ZXh0Q29udGVudCA9IG1hcmcudGl0bGU7XG4gICAgdGhpcy5tYXJnaW5hbGlhQ2x1ZUVsLnRleHRDb250ZW50ID0gbWFyZy5jbHVlO1xuXG4gICAgLy8gVmVyaWZ5ICYgQ2xlYXIgYnV0dG9uc1xuICAgIHRoaXMudmVyaWZ5QnRuLmRpc2FibGVkID0gc25hcC5wZW5kaW5nQ291bnQgPT09IDA7XG4gICAgdGhpcy52ZXJpZnlCdG4udGV4dENvbnRlbnQgPVxuICAgICAgc25hcC5wZW5kaW5nQ291bnQgPiAwXG4gICAgICAgID8gYFZlcmlmeSBMaW5rcyAoJHtzbmFwLnBlbmRpbmdDb3VudH0pYFxuICAgICAgICA6ICdWZXJpZnkgTGlua3MnO1xuICAgIHRoaXMuY2xlYXJCdG4uZGlzYWJsZWQgPSBzbmFwLnBlbmRpbmdDb3VudCA9PT0gMDtcblxuICAgIC8vIENvZGV4IE1vZGFsXG4gICAgdGhpcy5jb2RleE1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzbmFwLmNvZGV4T3Blbik7XG4gICAgaWYgKHNuYXAuY29kZXhPcGVuKSB7XG4gICAgICB0aGlzLnJlbmRlckNvZGV4KCk7XG4gICAgfVxuXG4gICAgLy8gTWFwIENvbXBsZXRlIE1vZGFsXG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzbmFwLm1hcENvbXBsZXRlT3Blbik7XG4gICAgaWYgKHNuYXAubWFwQ29tcGxldGVPcGVuKSB7XG4gICAgICBjb25zdCBtYXAgPSB0aGlzLmdhbWUuY3VycmVudE1hcDtcbiAgICAgIHRoaXMuY29tcGxldGVUaXRsZUVsLnRleHRDb250ZW50ID0gYCR7bWFwLnRpdGxlfSBcdTIwMTQgQ2hhcnRlZGA7XG4gICAgICBjb25zdCByYW5rID1cbiAgICAgICAgc25hcC5pbnRlZ3JpdHkgPj0gOTVcbiAgICAgICAgICA/ICdNYXN0ZXIgQ2FydG9ncmFwaGVyJ1xuICAgICAgICAgIDogc25hcC5pbnRlZ3JpdHkgPj0gNzVcbiAgICAgICAgICA/ICdSb3lhbCBDYXJ0b2dyYXBoZXInXG4gICAgICAgICAgOiAnQXBwcmVudGljZSBTY3JpYmUnO1xuICAgICAgdGhpcy5jb21wbGV0ZVJhbmtFbC50ZXh0Q29udGVudCA9IHJhbms7XG4gICAgICB0aGlzLmNvbXBsZXRlSW50ZWdyaXR5RWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmludGVncml0eX0lIENvbmNlaXQgSW50ZWdyaXR5YDtcbiAgICAgIHRoaXMuY29tcGxldGVVbmxvY2tFbC50ZXh0Q29udGVudCA9IGBVbmxvY2tlZCBTb3VyY2UgVGV4dDogXHUyMDFDJHttYXAuY29kZXgudGl0bGV9XHUyMDFEYDtcbiAgICAgIHRoaXMuY29tcGxldGVOZXh0QnRuLnRleHRDb250ZW50ID1cbiAgICAgICAgc25hcC5tYXBJbmRleCArIDEgPCBBTExFR09SWV9NQVBTLmxlbmd0aCA/ICdOZXh0IE1hcCBcdTIxOTInIDogJ1JlcGxheSBNYXAnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29kZXgoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuZ2FtZS5nZXRTYXZlRGF0YSgpO1xuICAgIGNvbnN0IGFjdGl2ZVRhYiA9IHRoaXMuZ2FtZS5nZXRDb2RleFRhYkluZGV4KCk7XG5cbiAgICB0aGlzLmNvZGV4VGFic0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgbWFwIG9mIEFMTEVHT1JZX01BUFMpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc2F2ZS51bmxvY2tlZENvZGV4SWRzLmluY2x1ZGVzKG1hcC5pZCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGNvZGV4LXRhYiR7bWFwLmluZGV4ID09PSBhY3RpdmVUYWIgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gdW5sb2NrZWQgPyBtYXAuc2hvcnRUaXRsZSA6IGBcdUQ4M0RcdUREMTIgJHttYXAuc2hvcnRUaXRsZX1gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5nYW1lLnNldENvZGV4VGFiSW5kZXgobWFwLmluZGV4KSk7XG4gICAgICB0aGlzLmNvZGV4VGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgY29uc3QgbWFwID0gQUxMRUdPUllfTUFQU1thY3RpdmVUYWJdID8/IEFMTEVHT1JZX01BUFNbMF07XG4gICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlLnVubG9ja2VkQ29kZXhJZHMuaW5jbHVkZXMobWFwLmlkKTtcblxuICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuY29kZXhCb2R5RWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtbG9ja2VkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LXdheC1zZWFsXCI+U0VBTEVEIEZPTElPPC9kaXY+XG4gICAgICAgICAgPGgzPiR7bWFwLnRpdGxlfTwvaDM+XG4gICAgICAgICAgPHA+Q29tcGxldGUgYWxsIGFsbGVnb3JpY2FsIGNvcnJlc3BvbmRlbmNlcyBpbiA8c3Ryb25nPiR7bWFwLnRpdGxlfTwvc3Ryb25nPiB0byB1bnNlYWwgaXRzIGhpc3RvcmljYWwgc291cmNlIHRleHQgYW5kIGNvbXBhcmF0aXZlIHRyZWF0aXNlLjwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHBhaXJzSHRtbCA9IG1hcC5ub2Rlc1xuICAgICAgLmZpbHRlcigobikgPT4gbi5wbGFuZSA9PT0gJ3N1cmZhY2UnKVxuICAgICAgLm1hcCgocykgPT4ge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBtYXAubm9kZXMuZmluZCgoYSkgPT4gYS5pZCA9PT0gcy50YXJnZXRJZCk7XG4gICAgICAgIHJldHVybiBgPGxpPjxzcGFuIGNsYXNzPVwicGFpci1zdXJmYWNlXCI+JHtzLmxhYmVsfTwvc3Bhbj48c3BhbiBjbGFzcz1cInBhaXItYXJyb3dcIj5cdTIxOTQ8L3NwYW4+PHNwYW4gY2xhc3M9XCJwYWlyLWFsbGVnb3J5XCI+JHt0YXJnZXQ/LmxhYmVsID8/ICcnfTwvc3Bhbj48L2xpPmA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgY29uc3QgcGFyYWdyYXBoc0h0bWwgPSBtYXAuY29kZXgucGFyYWdyYXBocy5tYXAoKHApID0+IGA8cD4ke3B9PC9wPmApLmpvaW4oJycpO1xuXG4gICAgdGhpcy5jb2RleEJvZHlFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtZXJhXCI+JHttYXAuY29kZXguZXJhfTwvZGl2PlxuICAgICAgPGgzIGNsYXNzPVwiY29kZXgtZW50cnktdGl0bGVcIj4ke21hcC5jb2RleC50aXRsZX08L2gzPlxuICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LWVudHJ5LXN1YnRpdGxlXCI+JHttYXAuY29kZXguc3VidGl0bGV9PC9kaXY+XG4gICAgICA8YmxvY2txdW90ZSBjbGFzcz1cImNvZGV4LWVwaWdyYXBoXCI+JHttYXAuY29kZXguZXBpZ3JhcGh9PC9ibG9ja3F1b3RlPlxuICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LXByb3NlXCI+JHtwYXJhZ3JhcGhzSHRtbH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb2RleC1zdW1tYXJ5XCI+XG4gICAgICAgIDxzdHJvbmc+RXh0ZW5kZWQgTWV0YXBob3IgU3ludGhlc2lzOjwvc3Ryb25nPiAke21hcC5jb2RleC5jb25jZWl0U3VtbWFyeX1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNvZGV4LXBhaXJzLWhlYWRpbmdcIj5WZXJpZmllZCBBbGxlZ29yaWNhbCBDb3JyZXNwb25kZW5jZXM8L2Rpdj5cbiAgICAgIDx1bCBjbGFzcz1cImNvZGV4LXBhaXJzXCI+JHtwYWlyc0h0bWx9PC91bD5cbiAgICBgO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQWxsZWdvcnlHYW1lIH0gZnJvbSAnLi9nYW1lJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHR5cGUgeyBSZW5kZXJBc3NldHMgfSBmcm9tICcuL3JlbmRlcmVyJztcblxuZnVuY3Rpb24gbG9hZEltYWdlKHNyYzogc3RyaW5nKTogUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbD4ge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcub25sb2FkID0gKCkgPT4gcmVzb2x2ZShpbWcpO1xuICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVzb2x2ZShudWxsKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICB9KTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGlmICghY2FudmFzKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcyBlbGVtZW50Jyk7XG4gIH1cblxuICAvLyBXYWl0IGZvciBidW5kbGVkIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyB0eXBvZ3JhcGh5XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgYmFjayBncmFjZWZ1bGx5IGlmIGZvbnQgbG9hZGluZyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgW3BhcmNobWVudCwgYmx1ZXByaW50LCBjb21wYXNzXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wYXJjaG1lbnRfdG9wLnBuZycpLFxuICAgIGxvYWRJbWFnZSgnYXNzZXRzL2JhY2tncm91bmRzL2JsdWVwcmludF9ib3R0b20ucG5nJyksXG4gICAgbG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9jb21wYXNzX3NlYWwucG5nJyksXG4gIF0pO1xuXG4gIGNvbnN0IGFzc2V0czogUmVuZGVyQXNzZXRzID0geyBwYXJjaG1lbnQsIGJsdWVwcmludCwgY29tcGFzcyB9O1xuICBjb25zdCBnYW1lID0gbmV3IEFsbGVnb3J5R2FtZShjYW52YXMpO1xuICBjb25zdCB1aSA9IG5ldyBHYW1lVUkoZ2FtZSk7XG4gIGdhbWUuc2V0VWlDaGFuZ2VIYW5kbGVyKCgpID0+IHVpLnN5bmMoKSk7XG5cbiAgYXdhaXQgZ2FtZS5pbml0KGFzc2V0cyk7XG4gIHVpLnN5bmMoKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEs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QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQTtBQUFBLFFBR0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsUUFDUjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLEtBQUs7QUFBQSxRQUNMLFVBQVU7QUFBQSxRQUNWLGdCQUNFO0FBQUEsUUFDRixZQUFZO0FBQUEsVUFDVjtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsb0JBQW9CO0FBQUEsTUFDcEIsT0FBTztBQUFBO0FBQUEsUUFFTDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUE7QUFBQSxRQUdBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFFBQ1I7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixLQUFLO0FBQUEsUUFDTCxVQUFVO0FBQUEsUUFDVixnQkFDRTtBQUFBLFFBQ0YsWUFBWTtBQUFBLFVBQ1Y7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGNBQWM7QUFBQSxNQUNkLG1CQUFtQjtBQUFBLE1BQ25CLG9CQUFvQjtBQUFBLE1BQ3BCLE9BQU87QUFBQTtBQUFBLFFBRUw7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBO0FBQUEsUUFHQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxRQUNSO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsS0FBSztBQUFBLFFBQ0wsVUFBVTtBQUFBLFFBQ1YsZ0JBQ0U7QUFBQSxRQUNGLFlBQVk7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
