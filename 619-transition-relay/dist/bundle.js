(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-kS6ZHj/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-kS6ZHj/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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
  var RelayAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "transition-relay-muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_relay.mp3",
        tag: "assets/audio/sfx_tag_click.wav",
        trap: "assets/audio/sfx_trap_zap.wav",
        surge: "assets/audio/sfx_surge_lock.wav",
        glitch: "assets/audio/sfx_glitch.wav",
        branch: "assets/audio/sfx_branch_open.wav",
        gameover: "assets/audio/sfx_gameover.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playTagClick() {
      this.mgr.playSfx("tag", { volume: 0.7, jitter: 0.04 });
    }
    playTrapZap() {
      this.mgr.playSfx("trap", { volume: 0.65, jitter: 0.03 });
    }
    playSurgeLock(streak) {
      const rate = Math.min(1.28, 1 + (streak - 1) * 0.04);
      this.mgr.playSfx("surge", { volume: 0.85, rate });
    }
    playGlitch() {
      this.mgr.playSfx("glitch", { volume: 0.78, jitter: 0.05 });
    }
    playBranchOpen() {
      this.mgr.playSfx("branch", { volume: 0.75 });
    }
    playGameOver() {
      this.mgr.playSfx("gameover", { volume: 0.82 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/questions.ts
  var QUESTION_BANK = [
    // ===== CONTRAST (Pivot / Opposition) =====
    {
      id: "con-01",
      sentenceA: "Early critics dismissed impressionist brushwork as hasty and unfinished.",
      sentenceB: "curators today prize those very canvases for their luminous spontaneity.",
      relation: "contrast",
      choices: [
        { word: "Nevertheless", isCorrect: true, isSynonymTrap: false },
        { word: "Furthermore", isCorrect: false, isSynonymTrap: true },
        { word: "Moreover", isCorrect: false, isSynonymTrap: true },
        { word: "Consequently", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Furthermore & Moreover are exact synonyms \u2014 eliminated!",
      explanation: 'CONTRAST: "Nevertheless" pivots from early criticism to modern praise.'
    },
    {
      id: "con-02",
      sentenceA: "The alpine glacier receives heavy snowfall throughout the winter months.",
      sentenceB: "rising summer temperatures have caused its total mass to shrink each decade.",
      relation: "contrast",
      choices: [
        { word: "However", isCorrect: true, isSynonymTrap: false },
        { word: "Therefore", isCorrect: false, isSynonymTrap: true },
        { word: "Thus", isCorrect: false, isSynonymTrap: true },
        { word: "Specifically", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Therefore & Thus are exact synonyms \u2014 eliminated!",
      explanation: 'CONTRAST: "However" highlights the tension between heavy snow and shrinking ice.'
    },
    {
      id: "con-03",
      sentenceA: "Most desert reptiles rely on external sunlight to regulate their body heat.",
      sentenceB: "the leatherback sea turtle can generate metabolic warmth in frigid ocean currents.",
      relation: "contrast",
      choices: [
        { word: "By contrast", isCorrect: true, isSynonymTrap: false },
        { word: "For instance", isCorrect: false, isSynonymTrap: true },
        { word: "For example", isCorrect: false, isSynonymTrap: true },
        { word: "Accordingly", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "For instance & For example are exact synonyms \u2014 eliminated!",
      explanation: 'CONTRAST: "By contrast" sets the sea turtle apart from desert reptiles.'
    },
    {
      id: "con-04",
      sentenceA: "The prototype battery charges to full capacity in under four minutes.",
      sentenceB: "its high manufacturing cost currently prevents widespread commercial adoption.",
      relation: "contrast",
      choices: [
        { word: "Granted", isCorrect: true, isSynonymTrap: false },
        { word: "Likewise", isCorrect: false, isSynonymTrap: true },
        { word: "Similarly", isCorrect: false, isSynonymTrap: true },
        { word: "As a result", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Likewise & Similarly are exact synonyms \u2014 eliminated!",
      explanation: 'CONTRAST: "Granted" concedes a limitation after stating a breakthrough.'
    },
    {
      id: "con-05",
      sentenceA: "Economists predicted that automated kiosks would drastically cut library foot traffic.",
      sentenceB: "weekly visits actually climbed by eighteen percent after the renovation.",
      relation: "contrast",
      choices: [
        { word: "Instead", isCorrect: true, isSynonymTrap: false },
        { word: "In addition", isCorrect: false, isSynonymTrap: true },
        { word: "Additionally", isCorrect: false, isSynonymTrap: true },
        { word: "For example", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "In addition & Additionally are exact synonyms \u2014 eliminated!",
      explanation: 'CONTRAST: "Instead" replaces the expected drop with the opposite outcome.'
    },
    // ===== CAUSE (Cause-and-Effect / Consequence) =====
    {
      id: "cau-01",
      sentenceA: "Prolonged drought lowered reservoir levels across the river basin to historic lows.",
      sentenceB: "municipal planners enacted strict irrigation schedules for the summer.",
      relation: "cause",
      choices: [
        { word: "Consequently", isCorrect: true, isSynonymTrap: false },
        { word: "However", isCorrect: false, isSynonymTrap: true },
        { word: "Nevertheless", isCorrect: false, isSynonymTrap: true },
        { word: "Specifically", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "However & Nevertheless are exact synonyms \u2014 eliminated!",
      explanation: 'CAUSE: "Consequently" links the drought directly to the resulting water restrictions.'
    },
    {
      id: "cau-02",
      sentenceA: "The telescope mirror was polished to within ten nanometers of perfection.",
      sentenceB: "astronomers could resolve faint exoplanets orbiting distant dwarf stars.",
      relation: "cause",
      choices: [
        { word: "As a result", isCorrect: true, isSynonymTrap: false },
        { word: "For instance", isCorrect: false, isSynonymTrap: true },
        { word: "For example", isCorrect: false, isSynonymTrap: true },
        { word: "Meanwhile", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "For instance & For example are exact synonyms \u2014 eliminated!",
      explanation: 'CAUSE: "As a result" shows what the ultra-precise mirror enabled.'
    },
    {
      id: "cau-03",
      sentenceA: "The newly discovered soil fungus breaks down synthetic plastics in under three weeks.",
      sentenceB: "environmental engineers are racing to cultivate it at industrial scale.",
      relation: "cause",
      choices: [
        { word: "Therefore", isCorrect: true, isSynonymTrap: false },
        { word: "In contrast", isCorrect: false, isSynonymTrap: true },
        { word: "On the other hand", isCorrect: false, isSynonymTrap: true },
        { word: "Likewise", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "In contrast & On the other hand are exact synonyms \u2014 eliminated!",
      explanation: 'CAUSE: "Therefore" states the logical response to the fungus discovery.'
    },
    {
      id: "cau-04",
      sentenceA: "Volcanic ash drifted across northern Europe for months after the 1783 eruption.",
      sentenceB: "average summer temperatures plunged and regional harvests failed.",
      relation: "cause",
      choices: [
        { word: "Accordingly", isCorrect: true, isSynonymTrap: false },
        { word: "Moreover", isCorrect: false, isSynonymTrap: true },
        { word: "Furthermore", isCorrect: false, isSynonymTrap: true },
        { word: "By comparison", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Moreover & Furthermore are exact synonyms \u2014 eliminated!",
      explanation: 'CAUSE: "Accordingly" signals the direct climatic consequence of the ash cloud.'
    },
    {
      id: "cau-05",
      sentenceA: "Coral reefs buffer coastlines by absorbing up to ninety-seven percent of wave energy.",
      sentenceB: "restoring degraded reefs significantly reduces storm surge damage.",
      relation: "cause",
      choices: [
        { word: "Thus", isCorrect: true, isSynonymTrap: false },
        { word: "Still", isCorrect: false, isSynonymTrap: true },
        { word: "Yet", isCorrect: false, isSynonymTrap: true },
        { word: "Namely", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Still & Yet are exact synonyms \u2014 eliminated!",
      explanation: 'CAUSE: "Thus" draws the direct conclusion from how reefs absorb wave energy.'
    },
    // ===== CONTINUE (Addition / Similarity) =====
    {
      id: "add-01",
      sentenceA: "Urban tree canopies cool overheated asphalt streets during July heat waves.",
      sentenceB: "their root systems filter stormwater runoff before it reaches local rivers.",
      relation: "continue",
      choices: [
        { word: "Furthermore", isCorrect: true, isSynonymTrap: false },
        { word: "However", isCorrect: false, isSynonymTrap: true },
        { word: "Nonetheless", isCorrect: false, isSynonymTrap: true },
        { word: "Consequently", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "However & Nonetheless are exact synonyms \u2014 eliminated!",
      explanation: 'CONTINUE: "Furthermore" adds a second environmental benefit of urban trees.'
    },
    {
      id: "add-02",
      sentenceA: "Honeybees communicate the distance to nectar sources through rhythmic waggle dances.",
      sentenceB: "certain species of ants lay chemical trails to guide nestmates to food.",
      relation: "continue",
      choices: [
        { word: "Likewise", isCorrect: true, isSynonymTrap: false },
        { word: "Therefore", isCorrect: false, isSynonymTrap: true },
        { word: "Consequently", isCorrect: false, isSynonymTrap: true },
        { word: "Instead", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Therefore & Consequently are exact synonyms \u2014 eliminated!",
      explanation: 'CONTINUE: "Likewise" draws a parallel between bee and ant foraging signals.'
    },
    {
      id: "add-03",
      sentenceA: "The museum archive digitized over twelve thousand nineteenth-century maritime maps.",
      sentenceB: "curators uploaded high-resolution scans of captains\u2019 handwritten logbooks.",
      relation: "continue",
      choices: [
        { word: "In addition", isCorrect: true, isSynonymTrap: false },
        { word: "For example", isCorrect: false, isSynonymTrap: true },
        { word: "For instance", isCorrect: false, isSynonymTrap: true },
        { word: "Nevertheless", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "For example & For instance are exact synonyms \u2014 eliminated!",
      explanation: 'CONTINUE: "In addition" stacks a second parallel digitization effort.'
    },
    {
      id: "add-04",
      sentenceA: "Acoustic panels dampened the harsh echo inside the historic recital hall.",
      sentenceB: "recalibrated stage lighting improved visibility for musicians in the back rows.",
      relation: "continue",
      choices: [
        { word: "Moreover", isCorrect: true, isSynonymTrap: false },
        { word: "By contrast", isCorrect: false, isSynonymTrap: true },
        { word: "On the other hand", isCorrect: false, isSynonymTrap: true },
        { word: "Thus", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "By contrast & On the other hand are exact synonyms \u2014 eliminated!",
      explanation: 'CONTINUE: "Moreover" adds another upgrade made to the recital hall.'
    },
    {
      id: "add-05",
      sentenceA: "Ancient Mesopotamian scribes pressed wedge-shaped marks into wet clay tablets.",
      sentenceB: "Minoan administrators on Crete recorded inventory on clay using Linear A script.",
      relation: "continue",
      choices: [
        { word: "Similarly", isCorrect: true, isSynonymTrap: false },
        { word: "As a result", isCorrect: false, isSynonymTrap: true },
        { word: "Consequently", isCorrect: false, isSynonymTrap: true },
        { word: "However", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "As a result & Consequently are exact synonyms \u2014 eliminated!",
      explanation: 'CONTINUE: "Similarly" compares two parallel ancient clay-tablet traditions.'
    },
    // ===== EXAMPLE (Narrowing / Illustration) =====
    {
      id: "exa-01",
      sentenceA: "Several deep-sea organisms produce their own light to lure prey in total darkness.",
      sentenceB: "the anglerfish dangles a bioluminescent lure filled with glowing bacteria.",
      relation: "example",
      choices: [
        { word: "For instance", isCorrect: true, isSynonymTrap: false },
        { word: "However", isCorrect: false, isSynonymTrap: true },
        { word: "Nevertheless", isCorrect: false, isSynonymTrap: true },
        { word: "Therefore", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "However & Nevertheless are exact synonyms \u2014 eliminated!",
      explanation: 'EXAMPLE: "For instance" narrows from deep-sea organisms to the anglerfish.'
    },
    {
      id: "exa-02",
      sentenceA: "The composer wove traditional folk instruments into her modern orchestral score.",
      sentenceB: "she paired the Japanese koto with a driving percussion section in the finale.",
      relation: "example",
      choices: [
        { word: "Specifically", isCorrect: true, isSynonymTrap: false },
        { word: "Consequently", isCorrect: false, isSynonymTrap: true },
        { word: "As a result", isCorrect: false, isSynonymTrap: true },
        { word: "Likewise", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Consequently & As a result are exact synonyms \u2014 eliminated!",
      explanation: 'EXAMPLE: "Specifically" gives the exact concrete detail of the folk instrumentation.'
    },
    {
      id: "exa-03",
      sentenceA: "Biomimicry engineers often borrow structural designs directly from living creatures.",
      sentenceB: "high-speed bullet trains were reshaped after the streamlined beak of a kingfisher.",
      relation: "example",
      choices: [
        { word: "For example", isCorrect: true, isSynonymTrap: false },
        { word: "Furthermore", isCorrect: false, isSynonymTrap: true },
        { word: "Moreover", isCorrect: false, isSynonymTrap: true },
        { word: "In contrast", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Furthermore & Moreover are exact synonyms \u2014 eliminated!",
      explanation: 'EXAMPLE: "For example" illustrates biomimicry with the kingfisher bullet train.'
    },
    {
      id: "exa-04",
      sentenceA: "Linguists note that borrowed words often shift meaning after entering a new language.",
      sentenceB: 'the word "nice" once meant foolish or ignorant before evolving into a compliment.',
      relation: "example",
      choices: [
        { word: "In particular", isCorrect: true, isSynonymTrap: false },
        { word: "Therefore", isCorrect: false, isSynonymTrap: true },
        { word: "Thus", isCorrect: false, isSynonymTrap: true },
        { word: "Nonetheless", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Therefore & Thus are exact synonyms \u2014 eliminated!",
      explanation: 'EXAMPLE: "In particular" spotlights one concrete word-shift case.'
    },
    {
      id: "exa-05",
      sentenceA: "Early silent-film directors relied on bold visual metaphors to convey inner emotion.",
      sentenceB: "a rapidly ticking pocket watch cut between scenes signaled mounting dread.",
      relation: "example",
      choices: [
        { word: "To illustrate", isCorrect: true, isSynonymTrap: false },
        { word: "Similarly", isCorrect: false, isSynonymTrap: true },
        { word: "Likewise", isCorrect: false, isSynonymTrap: true },
        { word: "Accordingly", isCorrect: false, isSynonymTrap: false }
      ],
      trapNote: "Similarly & Likewise are exact synonyms \u2014 eliminated!",
      explanation: 'EXAMPLE: "To illustrate" introduces a concrete cinematic visual metaphor.'
    }
  ];

  // src/types.ts
  var RELATION_META = {
    continue: {
      label: "CONTINUE",
      glyph: "\u2192",
      colorHex: "#00f0ff",
      colorNum: 61695,
      shortDesc: "Addition / Similarity"
    },
    contrast: {
      label: "CONTRAST",
      glyph: "\u21C4",
      colorHex: "#ff3d8b",
      colorNum: 16727435,
      shortDesc: "Pivot / Opposition"
    },
    cause: {
      label: "CAUSE",
      glyph: "\u21D2",
      colorHex: "#ffb800",
      colorNum: 16758784,
      shortDesc: "Effect / Consequence"
    },
    example: {
      label: "EXAMPLE",
      glyph: "\u2198",
      colorHex: "#00ff88",
      colorNum: 65416,
      shortDesc: "Narrow / Illustrate"
    }
  };

  // src/gameController.ts
  var RELATIONS = ["continue", "contrast", "cause", "example"];
  var BEST_SCORE_KEY = "transition_relay_best_v1";
  var GameController = class {
    scene;
    audio;
    screen = "title";
    paused = false;
    score = 0;
    bestScore = 0;
    lives = 3;
    round = 1;
    streak = 0;
    maxStreak = 0;
    solvedCount = 0;
    buses = [];
    activeBusIndex = 0;
    jamTimer = 0;
    advanceDelay = 0;
    deck = [];
    deckCursor = 0;
    // Gamepad edge-detection state
    lastGamepadButtons = [];
    // DOM elements
    elHudBar;
    elPlayOverlay;
    elTitleScreen;
    elGameOverScreen;
    elBtnStart;
    elBtnRestart;
    elBtnMute;
    elHudRound;
    elHudBusMode;
    elHudScore;
    elHudStreak;
    elHudShields;
    elHudStabilityFill;
    elBridgePanel;
    elBusTabs;
    elSentenceDisplay;
    elFeedbackBanner;
    elFeedbackText;
    elStepBadge;
    elArrowStatusHint;
    elWordStatusHint;
    arrowButtons = [];
    wordButtons = [];
    elGoReason;
    elGoScore;
    elGoBest;
    elGoSolved;
    elGoStreak;
    rafId = 0;
    lastTickMs = 0;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.bindDom();
      this.setupInputs();
      this.hydrateBestScore();
      this.startLoop();
    }
    async hydrateBestScore() {
      const saved = await loadState(BEST_SCORE_KEY, { bestScore: 0 });
      this.bestScore = Math.max(this.bestScore, saved.bestScore || 0);
    }
    persistBestScore() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState(BEST_SCORE_KEY, { bestScore: this.bestScore });
      }
    }
    markSceneReady() {
      this.elBtnStart.disabled = false;
      this.elBtnStart.textContent = "START RELAY";
    }
    bindDom() {
      const req = (id) => {
        const el = document.getElementById(id);
        if (!el) throw new Error(`Missing DOM element #${id}`);
        return el;
      };
      this.elHudBar = req("hud-bar");
      this.elPlayOverlay = req("play-overlay");
      this.elTitleScreen = req("title-screen");
      this.elGameOverScreen = req("gameover-screen");
      this.elBtnStart = req("btn-start");
      this.elBtnRestart = req("btn-restart");
      this.elBtnMute = req("btn-mute");
      this.elHudRound = req("hud-round");
      this.elHudBusMode = req("hud-bus-mode");
      this.elHudScore = req("hud-score");
      this.elHudStreak = req("hud-streak");
      this.elHudShields = req("hud-shields");
      this.elHudStabilityFill = req("hud-stability-fill");
      this.elBridgePanel = req("bridge-panel");
      this.elBusTabs = req("bus-tabs");
      this.elSentenceDisplay = req("sentence-display");
      this.elFeedbackBanner = req("feedback-banner");
      this.elFeedbackText = req("feedback-text");
      this.elStepBadge = req("step-badge");
      this.elArrowStatusHint = req("arrow-status-hint");
      this.elWordStatusHint = req("word-status-hint");
      this.arrowButtons = Array.from(
        document.querySelectorAll("#arrow-row .arrow-btn")
      );
      this.wordButtons = Array.from(
        document.querySelectorAll("#word-row .word-btn")
      );
      this.elGoReason = req("gameover-reason");
      this.elGoScore = req("go-score");
      this.elGoBest = req("go-best");
      this.elGoSolved = req("go-solved");
      this.elGoStreak = req("go-streak");
      const hint = document.getElementById("title-control-hint");
      if (hint && window.matchMedia("(pointer: coarse)").matches) {
        hint.textContent = "Tap logic arrows & connector nodes to route power";
      }
      this.updateMuteLabel();
    }
    setupInputs() {
      this.elBtnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.start();
      });
      this.elBtnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.restart();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      for (const btn of this.arrowButtons) {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const rel = btn.dataset.rel;
          if (rel) this.selectArrow(rel);
        });
      }
      for (const btn of this.wordButtons) {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          const idx = Number(btn.dataset.idx);
          if (!Number.isNaN(idx)) this.selectWord(idx);
        });
      }
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          if (!this.elBtnStart.disabled) {
            this.audio.unlockAndStartBgm();
            this.start();
          }
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.restart();
          return;
        }
        if (e.key === "m" || e.key === "M") {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
          this.updateMuteLabel();
          return;
        }
        if (this.screen !== "playing" || this.paused) return;
        if (e.key === "Tab" || e.key === "q" || e.key === "Q" || e.key === "e" || e.key === "E") {
          if (this.buses.length > 1) {
            e.preventDefault();
            const dir = e.key === "q" || e.key === "Q" ? -1 : 1;
            this.switchBus((this.activeBusIndex + dir + this.buses.length) % this.buses.length);
          }
          return;
        }
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 4) {
          this.audio.unlockAndStartBgm();
          const bus = this.getActiveBus();
          if (!bus || bus.locked) return;
          if (bus.step === 1) {
            this.selectArrow(RELATIONS[num - 1]);
          } else {
            this.selectWord(num - 1);
          }
        }
      });
    }
    updateMuteLabel() {
      this.elBtnMute.textContent = this.audio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    startLoop() {
      this.lastTickMs = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - this.lastTickMs) / 1e3, 0.05);
        this.lastTickMs = now;
        if (!this.paused) {
          this.pollGamepad();
          this.stepGameplay(dt);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    pollGamepad() {
      if (!navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => Boolean(pressed[idx] && !this.lastGamepadButtons[idx]);
      if (this.screen === "title" && (justPressed(0) || justPressed(9))) {
        this.audio.unlockAndStartBgm();
        this.start();
      } else if (this.screen === "gameover" && (justPressed(0) || justPressed(9))) {
        this.audio.unlockAndStartBgm();
        this.restart();
      } else if (this.screen === "playing") {
        const mapIdx = [0, 1, 2, 3];
        for (let i = 0; i < 4; i++) {
          if (justPressed(mapIdx[i])) {
            const bus = this.getActiveBus();
            if (bus && !bus.locked) {
              if (bus.step === 1) this.selectArrow(RELATIONS[i]);
              else this.selectWord(i);
            }
          }
        }
        if (justPressed(4) && this.buses.length > 1) {
          this.switchBus((this.activeBusIndex - 1 + this.buses.length) % this.buses.length);
        }
        if (justPressed(5) && this.buses.length > 1) {
          this.switchBus((this.activeBusIndex + 1) % this.buses.length);
        }
      }
      this.lastGamepadButtons = pressed;
    }
    start() {
      this.resetRun();
      this.screen = "playing";
      this.elTitleScreen.classList.remove("active");
      this.elGameOverScreen.classList.remove("active");
      this.elHudBar.classList.add("visible");
      this.elPlayOverlay.classList.add("active");
      this.spawnRound(1);
      this.audio.playTagClick();
    }
    restart() {
      this.start();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.stepGameplay(dt);
        this.scene.stepSimulation(dt);
      }
    }
    resetRun() {
      this.score = 0;
      this.lives = 3;
      this.round = 1;
      this.streak = 0;
      this.maxStreak = 0;
      this.solvedCount = 0;
      this.jamTimer = 0;
      this.advanceDelay = 0;
      this.deck = this.shuffleArray([...QUESTION_BANK]);
      this.deckCursor = 0;
    }
    drawNextQuestion() {
      if (this.deckCursor >= this.deck.length) {
        this.deck = this.shuffleArray([...QUESTION_BANK]);
        this.deckCursor = 0;
      }
      return this.deck[this.deckCursor++];
    }
    shuffleArray(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }
    getBusCountForRound(round) {
      if (round >= 7) return 3;
      if (round >= 4) return 2;
      return 1;
    }
    spawnRound(round) {
      this.round = round;
      const prevBusCount = this.buses.length;
      const busCount = this.getBusCountForRound(round);
      const labels = ["BUS A", "BUS B", "BUS C"];
      const baseStability = busCount === 1 ? 26 : busCount === 2 ? 42 : 56;
      this.buses = [];
      for (let i = 0; i < busCount; i++) {
        const q = this.drawNextQuestion();
        const shuffledChoices = this.shuffleArray([...q.choices]);
        this.buses.push({
          index: i,
          label: labels[i],
          question: q,
          shuffledChoices,
          step: 1,
          taggedRelation: null,
          eliminatedIndices: [],
          wrongPickedIndices: [],
          locked: false,
          stability: baseStability,
          maxStability: baseStability
        });
      }
      this.activeBusIndex = 0;
      this.advanceDelay = 0;
      if (busCount > prevBusCount && round > 1) {
        this.audio.playBranchOpen();
        this.setFeedback(
          busCount === 2 ? "PARALLEL BRANCH OPEN: Route BUS A & BUS B before stability drains!" : "TRI-BUS OVERDRIVE: 3 parallel logic rails online!",
          "trap"
        );
      } else {
        this.setFeedback(
          "STEP 1: Tag the logical relationship arrow between Sentence A and Sentence B.",
          "normal"
        );
      }
      this.syncSceneState();
      this.renderUI();
    }
    getActiveBus() {
      return this.buses[this.activeBusIndex];
    }
    switchBus(index) {
      if (this.screen !== "playing") return;
      if (index < 0 || index >= this.buses.length) return;
      this.activeBusIndex = index;
      this.audio.playTagClick();
      this.syncSceneState();
      this.renderUI();
    }
    selectArrow(relation) {
      if (this.screen !== "playing" || this.advanceDelay > 0) return;
      const bus = this.getActiveBus();
      if (!bus || bus.locked || bus.step !== 1) return;
      if (this.jamTimer > 0) {
        this.setFeedback("PIPE JAMMED BY STATIC SPARKS \u2014 HOLD 1 SECOND!", "warn");
        return;
      }
      if (relation === bus.question.relation) {
        bus.step = 2;
        bus.taggedRelation = relation;
        bus.eliminatedIndices = [];
        bus.shuffledChoices.forEach((choice, idx) => {
          if (choice.isSynonymTrap) {
            bus.eliminatedIndices.push(idx);
          }
        });
        this.audio.playTagClick();
        this.audio.playTrapZap();
        this.scene.triggerTagPulse(relation);
        navigator.vibrate?.(12);
        this.setFeedback(`\u26A1 SYNONYM TRAP SHORTED: ${bus.question.trapNote}`, "trap");
        this.syncSceneState();
        this.renderUI();
      } else {
        this.triggerGlitchPenalty(
          `GLITCH OVERLOAD! Not ${RELATION_META[relation].label} \u2014 static sparks jammed the relay!`
        );
      }
    }
    selectWord(index) {
      if (this.screen !== "playing" || this.advanceDelay > 0) return;
      const bus = this.getActiveBus();
      if (!bus || bus.locked) return;
      if (this.jamTimer > 0) {
        this.setFeedback("PIPE JAMMED BY STATIC SPARKS \u2014 WAIT FOR CLEAR!", "warn");
        return;
      }
      if (bus.step === 1) {
        this.setFeedback("TAG THE LOGIC ARROW FIRST (STEP 1) TO SHORT-CIRCUIT TRAPS!", "warn");
        this.pulseArrowHint();
        this.audio.playTagClick();
        return;
      }
      if (bus.eliminatedIndices.includes(index) || bus.wrongPickedIndices.includes(index)) {
        return;
      }
      const chosen = bus.shuffledChoices[index];
      if (!chosen) return;
      if (chosen.isCorrect) {
        bus.locked = true;
        bus.stability = bus.maxStability;
        this.streak += 1;
        this.maxStreak = Math.max(this.maxStreak, this.streak);
        this.solvedCount += 1;
        const mult = Math.min(5, 1 + Math.floor(this.streak / 2));
        const speedBonus = Math.round(bus.stability / bus.maxStability * 50);
        const busBonus = this.buses.length * 40;
        this.score += (100 + speedBonus + busBonus) * mult;
        this.persistBestScore();
        this.audio.playSurgeLock(this.streak);
        this.scene.triggerPowerSurge(bus.question.relation);
        navigator.vibrate?.([15, 30, 15]);
        this.flashBridgePanel("surge");
        this.setFeedback(`\u2713 POWER SURGE LOCKED \xB7 ${bus.question.explanation}`, "good");
        const nextOpen = this.buses.findIndex((b) => !b.locked);
        if (nextOpen !== -1) {
          for (const b of this.buses) {
            if (!b.locked) {
              b.stability = Math.min(b.maxStability, b.stability + 4);
            }
          }
          this.activeBusIndex = nextOpen;
        } else {
          this.advanceDelay = 0.85;
        }
        this.syncSceneState();
        this.renderUI();
      } else {
        bus.wrongPickedIndices.push(index);
        this.triggerGlitchPenalty(
          `GLITCH OVERLOAD! "${chosen.word}" breaks the ${RELATION_META[bus.question.relation].label} bridge.`
        );
      }
    }
    triggerGlitchPenalty(message) {
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.jamTimer = 1.05;
      const bus = this.getActiveBus();
      if (bus) {
        bus.stability = Math.max(2, bus.stability - 4.5);
      }
      this.audio.playGlitch();
      this.scene.triggerGlitchOverload();
      navigator.vibrate?.(35);
      this.flashBridgePanel("glitch");
      this.setFeedback(message, "warn");
      if (this.lives <= 0) {
        this.triggerGameOver("SHIELDS DEPLETED \xB7 GLITCH OVERLOAD");
        return;
      }
      this.renderUI();
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.persistBestScore();
      this.audio.playGameOver();
      this.elPlayOverlay.classList.remove("active");
      this.elGameOverScreen.classList.add("active");
      this.elGoReason.textContent = reason;
      this.elGoScore.textContent = String(this.score);
      this.elGoBest.textContent = String(this.bestScore);
      this.elGoSolved.textContent = String(this.solvedCount);
      this.elGoStreak.textContent = `x${Math.max(1, this.maxStreak)}`;
      this.renderHud();
    }
    stepGameplay(dt) {
      if (this.screen !== "playing") return;
      if (this.jamTimer > 0) {
        this.jamTimer = Math.max(0, this.jamTimer - dt);
      }
      if (this.advanceDelay > 0) {
        this.advanceDelay -= dt;
        if (this.advanceDelay <= 0) {
          this.spawnRound(this.round + 1);
        }
        return;
      }
      const drainRate = this.buses.length === 1 ? 1 : this.buses.length === 2 ? 0.72 : 0.62;
      for (const bus of this.buses) {
        if (bus.locked) continue;
        bus.stability -= dt * drainRate;
        if (bus.stability <= 0) {
          bus.stability = 0;
          this.triggerGameOver(`${bus.label} STABILITY COLLAPSED`);
          return;
        }
      }
      this.updateStabilityBars();
    }
    flashBridgePanel(cls) {
      this.elBridgePanel.classList.remove("glitch", "surge");
      void this.elBridgePanel.offsetWidth;
      this.elBridgePanel.classList.add(cls);
      window.setTimeout(() => {
        this.elBridgePanel.classList.remove(cls);
      }, 520);
    }
    pulseArrowHint() {
      for (const btn of this.arrowButtons) {
        btn.classList.remove("pulse-hint");
        void btn.offsetWidth;
        btn.classList.add("pulse-hint");
      }
    }
    setFeedback(text, tone) {
      this.elFeedbackText.textContent = text;
      this.elFeedbackBanner.classList.remove("warn", "trap", "good");
      if (tone !== "normal") {
        this.elFeedbackBanner.classList.add(tone);
      }
    }
    syncSceneState() {
      const bus = this.getActiveBus();
      this.scene.setCircuitState(
        bus?.taggedRelation ?? null,
        this.buses.length,
        this.activeBusIndex,
        this.buses.map((b) => b.locked)
      );
    }
    renderUI() {
      this.renderHud();
      this.renderBusTabs();
      this.renderSentenceAndControls();
      this.updateStabilityBars();
    }
    renderHud() {
      this.elHudRound.textContent = String(this.round);
      const busCount = Math.max(1, this.buses.length);
      this.elHudBusMode.textContent = busCount === 1 ? "SINGLE" : busCount === 2 ? "DUAL \xD72" : "TRI-BUS \xD73";
      this.elHudScore.textContent = String(this.score);
      const mult = Math.min(5, 1 + Math.floor(this.streak / 2));
      this.elHudStreak.textContent = `${this.streak} (\xD7${mult})`;
      const pips = this.elHudShields.querySelectorAll(".shield-pip");
      pips.forEach((pip, idx) => {
        pip.classList.toggle("lost", idx >= this.lives);
      });
    }
    renderBusTabs() {
      if (this.buses.length <= 1) {
        this.elBusTabs.classList.remove("visible");
        this.elBusTabs.innerHTML = "";
        return;
      }
      this.elBusTabs.classList.add("visible");
      this.elBusTabs.innerHTML = "";
      for (const bus of this.buses) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bus-tab";
        if (bus.index === this.activeBusIndex) btn.classList.add("active");
        if (bus.locked) btn.classList.add("locked");
        const statusText = bus.locked ? "LOCKED \u2713" : bus.step === 2 ? "STEP 2" : "LIVE";
        const pct = Math.max(0, Math.min(100, bus.stability / bus.maxStability * 100));
        btn.innerHTML = `
        <span class="bus-tab-top">
          <span>${bus.label}</span>
          <span>${statusText}</span>
        </span>
        <span class="bus-mini-bar">
          <span class="bus-mini-fill" data-bus-fill="${bus.index}" style="width: ${pct}%"></span>
        </span>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.switchBus(bus.index);
        });
        this.elBusTabs.appendChild(btn);
      }
    }
    renderSentenceAndControls() {
      const bus = this.getActiveBus();
      if (!bus) return;
      const q = bus.question;
      let slotClass = "blank-slot";
      let slotContent = "______";
      if (bus.locked) {
        const correctChoice = bus.shuffledChoices.find((c) => c.isCorrect);
        slotClass += " locked";
        slotContent = `${correctChoice?.word ?? ""},`;
      } else if (bus.taggedRelation) {
        const meta = RELATION_META[bus.taggedRelation];
        slotClass += ` tagged-${bus.taggedRelation}`;
        slotContent = `${meta.glyph} ${meta.label} \xB7 ______`;
      }
      this.elSentenceDisplay.innerHTML = `${q.sentenceA} <span class="${slotClass}">${slotContent}</span> ${q.sentenceB}`;
      this.elStepBadge.textContent = bus.locked ? "LOCKED" : `STEP ${bus.step} / 2`;
      this.elArrowStatusHint.textContent = bus.step === 1 ? "SELECT LOGIC DIRECTION" : `LOCKED: ${RELATION_META[bus.taggedRelation].label}`;
      for (const btn of this.arrowButtons) {
        const rel = btn.dataset.rel;
        btn.classList.remove("selected", "dimmed", "pulse-hint");
        if (bus.step === 2 || bus.locked) {
          if (rel === bus.taggedRelation) {
            btn.classList.add("selected");
          } else {
            btn.classList.add("dimmed");
          }
        }
      }
      this.elWordStatusHint.textContent = bus.step === 1 ? "TAG ARROW FIRST" : bus.locked ? "CONNECTION LOCKED" : "SELECT UNIQUE MATCH";
      this.wordButtons.forEach((btn, idx) => {
        const choice = bus.shuffledChoices[idx];
        const labelEl = btn.querySelector(".word-label");
        const tagEl = btn.querySelector(".word-tag");
        if (!choice || !labelEl || !tagEl) return;
        labelEl.textContent = choice.word;
        btn.classList.remove(
          "step1-locked",
          "ready",
          "trap-eliminated",
          "wrong-picked",
          "correct-locked"
        );
        btn.disabled = false;
        if (bus.step === 1) {
          btn.classList.add("step1-locked");
          tagEl.textContent = "STEP 1 FIRST";
        } else if (bus.locked && choice.isCorrect) {
          btn.classList.add("correct-locked");
          tagEl.textContent = "LOCKED \u2713";
          btn.disabled = true;
        } else if (bus.eliminatedIndices.includes(idx)) {
          btn.classList.add("trap-eliminated");
          tagEl.textContent = "\u26A1 SYNONYM TRAP";
          btn.disabled = true;
        } else if (bus.wrongPickedIndices.includes(idx)) {
          btn.classList.add("wrong-picked");
          tagEl.textContent = "GLITCHED";
          btn.disabled = true;
        } else {
          btn.classList.add("ready");
          tagEl.textContent = "LOCK IN";
        }
      });
    }
    updateStabilityBars() {
      const bus = this.getActiveBus();
      if (!bus) return;
      const pct = Math.max(0, Math.min(100, bus.stability / bus.maxStability * 100));
      this.elHudStabilityFill.style.width = `${pct}%`;
      this.elHudStabilityFill.classList.toggle("warn", pct < 30);
      for (const b of this.buses) {
        const fill = this.elBusTabs.querySelector(`[data-bus-fill="${b.index}"]`);
        if (fill) {
          const bpct = Math.max(0, Math.min(100, b.stability / b.maxStability * 100));
          fill.style.width = `${bpct}%`;
        }
      }
    }
    getStateSnapshot() {
      const bus = this.getActiveBus();
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: this.lives,
        round: this.round,
        streak: this.streak,
        maxStreak: this.maxStreak,
        solvedCount: this.solvedCount,
        activeBusIndex: this.activeBusIndex,
        busCount: this.buses.length,
        step: bus?.step ?? 1,
        stability: bus ? Math.round(bus.stability / bus.maxStability * 100) : 100,
        jamTimer: Number(this.jamTimer.toFixed(2)),
        player: {
          shields: this.lives,
          combo: this.streak,
          activeRelation: bus?.taggedRelation ?? null
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
    }
  };

  // src/scenes/CircuitScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var RELATIONS2 = ["continue", "contrast", "cause", "example"];
  var CircuitScene = class extends import_phaser.default.Scene {
    bgTile;
    pipeGraphics;
    fxGraphics;
    centerHub;
    branchNodes = [];
    packets = [];
    sparks = [];
    shockwaves = [];
    activeRelation = null;
    lockedFlashTimer = 0;
    lockedColor = 2293672;
    jamTimer = 0;
    busCount = 1;
    busLockedStates = [false];
    activeBusIndex = 0;
    elapsed = 0;
    // Layout geometry in viewport pixels
    cx = 640;
    cy = 360;
    trunkPath = [];
    branchPaths = [[], [], [], []];
    onReadyCallback;
    constructor() {
      super({ key: "CircuitScene" });
    }
    setOnReady(cb) {
      this.onReadyCallback = cb;
    }
    preload() {
      this.load.image("circuit_board", "assets/backgrounds/circuit_board.png");
      this.load.image("relay_node", "assets/sprites/relay_node.png");
      this.load.image("energy_core", "assets/sprites/energy_core.png");
      this.load.image("glitch_spark", "assets/sprites/glitch_spark.png");
    }
    create() {
      this.packets = [];
      this.sparks = [];
      this.shockwaves = [];
      this.branchNodes = [];
      this.activeRelation = null;
      this.lockedFlashTimer = 0;
      this.jamTimer = 0;
      this.elapsed = 0;
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(w / 2, h / 2, w, h, "circuit_board");
      this.bgTile.setDepth(0);
      this.bgTile.setAlpha(0.86);
      this.pipeGraphics = this.add.graphics().setDepth(2);
      this.fxGraphics = this.add.graphics().setDepth(8);
      this.centerHub = this.add.image(w / 2, h / 2, "relay_node").setDepth(4);
      for (let i = 0; i < 4; i++) {
        const node = this.add.image(w / 2, h / 2, "relay_node").setDepth(4);
        node.setTint(RELATION_META[RELATIONS2[i]].colorNum);
        this.branchNodes.push(node);
      }
      for (let i = 0; i < 12; i++) {
        const branchIndex = i < 4 ? -1 : (i - 4) % 4;
        const color = branchIndex === -1 ? 61695 : RELATION_META[RELATIONS2[branchIndex]].colorNum;
        const sprite = this.add.image(w / 2, h / 2, "energy_core").setDepth(6).setBlendMode(import_phaser.default.BlendModes.ADD).setTint(color);
        this.packets.push({
          sprite,
          branchIndex,
          t: i * 0.23 % 1,
          speed: 0.42 + i % 3 * 0.08,
          color
        });
      }
      this.layoutBoard(w, h);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    handleResize(gameSize) {
      this.layoutBoard(gameSize.width, gameSize.height);
    }
    layoutBoard(w, h) {
      if (!this.bgTile || !this.centerHub) return;
      this.bgTile.setPosition(w / 2, h / 2);
      this.bgTile.setSize(w, h);
      this.cx = w / 2;
      this.cy = h * 0.5;
      const minDim = Math.min(w, h);
      const hubScale = import_phaser.default.Math.Clamp(minDim / 1850, 0.22, 0.38);
      const nodeScale = hubScale * 0.68;
      this.centerHub.setPosition(this.cx, this.cy).setScale(hubScale);
      const topY = Math.max(40, h * 0.2);
      this.trunkPath = [
        new import_phaser.default.Math.Vector2(this.cx, topY),
        new import_phaser.default.Math.Vector2(this.cx, this.cy)
      ];
      const spreadX = Math.min(w * 0.38, 390);
      const branchY = Math.min(h * 0.66, this.cy + Math.max(66, h * 0.14));
      const offsets = [-1, -0.34, 0.34, 1];
      for (let i = 0; i < 4; i++) {
        const targetX = this.cx + offsets[i] * spreadX;
        const midY = this.cy + (branchY - this.cy) * 0.45;
        const kneeX = this.cx + offsets[i] * spreadX * 0.55;
        this.branchPaths[i] = [
          new import_phaser.default.Math.Vector2(this.cx, this.cy),
          new import_phaser.default.Math.Vector2(kneeX, midY),
          new import_phaser.default.Math.Vector2(targetX, midY),
          new import_phaser.default.Math.Vector2(targetX, branchY)
        ];
        const node = this.branchNodes[i];
        if (node) {
          node.setPosition(targetX, branchY).setScale(nodeScale);
        }
      }
      const packetScale = import_phaser.default.Math.Clamp(minDim / 3600, 0.1, 0.18);
      for (const p of this.packets) {
        p.sprite.setScale(packetScale);
      }
    }
    setCircuitState(activeRelation, busCount, activeBusIndex, busLockedStates) {
      this.activeRelation = activeRelation;
      this.busCount = busCount;
      this.activeBusIndex = activeBusIndex;
      this.busLockedStates = [...busLockedStates];
      if (this.centerHub) {
        if (activeRelation) {
          this.centerHub.setTint(RELATION_META[activeRelation].colorNum);
        } else {
          this.centerHub.clearTint();
        }
      }
    }
    triggerTagPulse(relation) {
      const color = RELATION_META[relation].colorNum;
      this.shockwaves.push({
        x: this.cx,
        y: this.cy,
        radius: 20,
        maxRadius: Math.min(this.scale.width, this.scale.height) * 0.28,
        color,
        alpha: 0.9
      });
    }
    triggerPowerSurge(relation) {
      const color = RELATION_META[relation].colorNum;
      this.lockedColor = color;
      this.lockedFlashTimer = 0.65;
      this.cameras.main.shake(190, 55e-4);
      this.shockwaves.push(
        {
          x: this.cx,
          y: this.cy,
          radius: 16,
          maxRadius: Math.min(this.scale.width, this.scale.height) * 0.45,
          color: 2293672,
          alpha: 1
        },
        {
          x: this.cx,
          y: this.cy,
          radius: 8,
          maxRadius: Math.min(this.scale.width, this.scale.height) * 0.32,
          color,
          alpha: 0.9
        }
      );
    }
    triggerGlitchOverload() {
      this.jamTimer = 1.05;
      this.cameras.main.shake(220, 85e-4);
      const w = this.scale.width;
      const h = this.scale.height;
      const sparkScale = import_phaser.default.Math.Clamp(Math.min(w, h) / 2600, 0.16, 0.28);
      for (let i = 0; i < 5; i++) {
        const angle = Math.PI * 2 * i / 5 + (Math.random() - 0.5) * 0.4;
        const speed = 220 + Math.random() * 160;
        const sprite = this.add.image(this.cx, this.cy, "glitch_spark").setDepth(9).setScale(sparkScale).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.sparks.push({
          sprite,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.15,
          maxLife: 1.15
        });
      }
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.bgTile) {
        this.bgTile.tilePositionY -= dt * 12;
        this.bgTile.tilePositionX += dt * 4;
      }
      if (this.lockedFlashTimer > 0) {
        this.lockedFlashTimer = Math.max(0, this.lockedFlashTimer - dt);
      }
      if (this.jamTimer > 0) {
        this.jamTimer = Math.max(0, this.jamTimer - dt);
      }
      if (this.centerHub) {
        this.centerHub.rotation += dt * (this.jamTimer > 0 ? -1.8 : 0.35);
      }
      const activeBranchIdx = this.activeRelation ? RELATIONS2.indexOf(this.activeRelation) : -1;
      for (const p of this.packets) {
        const isBranchActive = p.branchIndex === -1 || activeBranchIdx === -1 || p.branchIndex === activeBranchIdx;
        const speedMult = this.jamTimer > 0 ? 0.25 : this.lockedFlashTimer > 0 ? 2.2 : p.branchIndex === activeBranchIdx ? 1.75 : 1;
        p.t = (p.t + dt * p.speed * speedMult) % 1;
        const path = p.branchIndex === -1 ? this.trunkPath : this.branchPaths[p.branchIndex];
        const pos = this.samplePath(path, p.t);
        p.sprite.setPosition(pos.x, pos.y);
        p.sprite.rotation += dt * 2.4;
        p.sprite.setAlpha(isBranchActive ? 0.95 : 0.16);
        if (this.jamTimer > 0) {
          p.sprite.setTint(16726101);
        } else if (this.lockedFlashTimer > 0) {
          p.sprite.setTint(2293672);
        } else {
          p.sprite.setTint(p.color);
        }
      }
      const w = this.scale.width;
      const h = this.scale.height;
      const minY = h * 0.22;
      const maxY = h * 0.72;
      const minX = Math.max(30, w * 0.08);
      const maxX = Math.min(w - 30, w * 0.92);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          s.sprite.destroy();
          this.sparks.splice(i, 1);
          continue;
        }
        s.sprite.x += s.vx * dt;
        s.sprite.y += s.vy * dt;
        if (s.sprite.x < minX || s.sprite.x > maxX) {
          s.vx = -s.vx;
          s.sprite.x = import_phaser.default.Math.Clamp(s.sprite.x, minX, maxX);
        }
        if (s.sprite.y < minY || s.sprite.y > maxY) {
          s.vy = -s.vy;
          s.sprite.y = import_phaser.default.Math.Clamp(s.sprite.y, minY, maxY);
        }
        s.sprite.rotation += dt * 11;
        s.sprite.setAlpha(import_phaser.default.Math.Clamp(s.life / s.maxLife, 0, 1));
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += dt * 420;
        sw.alpha -= dt * 1.6;
        if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      this.drawPipesAndFx();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    samplePath(points, t) {
      if (points.length === 0) return { x: this.cx, y: this.cy };
      if (points.length === 1) return { x: points[0].x, y: points[0].y };
      let totalLen = 0;
      const segLens = [];
      for (let i = 0; i < points.length - 1; i++) {
        const len = import_phaser.default.Math.Distance.Between(
          points[i].x,
          points[i].y,
          points[i + 1].x,
          points[i + 1].y
        );
        segLens.push(len);
        totalLen += len;
      }
      if (totalLen <= 1e-3) return { x: points[0].x, y: points[0].y };
      let dist = t * totalLen;
      for (let i = 0; i < segLens.length; i++) {
        if (dist <= segLens[i] || i === segLens.length - 1) {
          const localT = segLens[i] > 0 ? dist / segLens[i] : 0;
          return {
            x: import_phaser.default.Math.Linear(points[i].x, points[i + 1].x, localT),
            y: import_phaser.default.Math.Linear(points[i].y, points[i + 1].y, localT)
          };
        }
        dist -= segLens[i];
      }
      return { x: points[points.length - 1].x, y: points[points.length - 1].y };
    }
    drawPolyline(g, pts, width, color, alpha) {
      if (pts.length < 2) return;
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    }
    drawPipesAndFx() {
      const pg = this.pipeGraphics;
      const fg = this.fxGraphics;
      if (!pg || !fg) return;
      pg.clear();
      fg.clear();
      const pulse = 0.65 + Math.sin(this.elapsed * 4.5) * 0.2;
      const activeBranchIdx = this.activeRelation ? RELATIONS2.indexOf(this.activeRelation) : -1;
      const trunkColor = this.jamTimer > 0 ? 16726101 : this.lockedFlashTimer > 0 ? 2293672 : activeBranchIdx >= 0 ? RELATION_META[RELATIONS2[activeBranchIdx]].colorNum : 61695;
      this.drawPolyline(pg, this.trunkPath, 12, trunkColor, 0.16 * pulse);
      this.drawPolyline(pg, this.trunkPath, 4, trunkColor, 0.85);
      for (let i = 0; i < 4; i++) {
        const rel = RELATIONS2[i];
        const baseColor = this.jamTimer > 0 ? 16726101 : this.lockedFlashTimer > 0 && i === activeBranchIdx ? 2293672 : RELATION_META[rel].colorNum;
        const isActive = activeBranchIdx === -1 || activeBranchIdx === i;
        const glowAlpha = activeBranchIdx === i ? 0.32 * pulse : isActive ? 0.14 : 0.04;
        const coreAlpha = activeBranchIdx === i ? 0.96 : isActive ? 0.55 : 0.16;
        this.drawPolyline(pg, this.branchPaths[i], 11, baseColor, glowAlpha);
        this.drawPolyline(pg, this.branchPaths[i], 3.5, baseColor, coreAlpha);
        const node = this.branchNodes[i];
        if (node) {
          node.setAlpha(activeBranchIdx === i ? 1 : isActive ? 0.82 : 0.3);
        }
      }
      if (this.busCount > 1) {
        const w = this.scale.width;
        const h = this.scale.height;
        const railTop = h * 0.24;
        const railBot = h * 0.68;
        for (let b = 0; b < this.busCount; b++) {
          const sideX = b === 0 ? Math.max(24, w * 0.045) : b === 1 ? Math.min(w - 24, w * 0.955) : Math.max(46, w * 0.08);
          const isLocked = this.busLockedStates[b] === true;
          const isCurrent = b === this.activeBusIndex;
          const railColor = isLocked ? 2293672 : isCurrent ? 61695 : 3900150;
          const railPts = [
            new import_phaser.default.Math.Vector2(sideX, railTop),
            new import_phaser.default.Math.Vector2(sideX, railBot)
          ];
          this.drawPolyline(pg, railPts, isCurrent ? 10 : 6, railColor, isCurrent ? 0.28 : 0.14);
          this.drawPolyline(pg, railPts, 3, railColor, isLocked ? 0.95 : isCurrent ? 0.9 : 0.45);
        }
      }
      for (const sw of this.shockwaves) {
        fg.lineStyle(3.5, sw.color, Math.max(0, sw.alpha));
        fg.strokeCircle(sw.x, sw.y, sw.radius);
      }
      if (this.jamTimer > 0) {
        const flicker = Math.sin(this.elapsed * 45) > 0 ? 0.85 : 0.35;
        fg.lineStyle(3, 16726101, flicker);
        fg.strokeCircle(this.cx, this.cy, 44 + Math.sin(this.elapsed * 28) * 5);
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new RelayAudio();
    void audio.init();
    const circuitScene = new CircuitScene();
    const controller = new GameController(circuitScene, audio);
    circuitScene.setOnReady(() => {
      controller.markSceneReady();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#070b14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [circuitScene],
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (ev) => {
              ev.preventDefault();
            });
          }
        }
      }
    });
    window.game = {
      get state() {
        return controller.getStateSnapshot();
      },
      sim(seconds) {
        controller.sim(seconds);
      },
      pause() {
        controller.pause();
        game.loop.sleep();
      },
      resume() {
        controller.resume();
        game.loop.wake();
      },
      start() {
        controller.start();
      },
      restart() {
        controller.restart();
      },
      selectArrow(relation) {
        controller.selectArrow(relation);
      },
      selectWord(index) {
        controller.selectWord(index);
      },
      switchBus(index) {
        controller.switchBus(index);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWtTNlpIai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3F1ZXN0aW9ucy50cyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL2dhbWVDb250cm9sbGVyLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2lyY3VpdFNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJlbGF5QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9nYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgeyBDaXJjdWl0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9DaXJjdWl0U2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBncmFjZWZ1bGx5IGlmIGZvbnRzIEFQSSB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgUmVsYXlBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBjb25zdCBjaXJjdWl0U2NlbmUgPSBuZXcgQ2lyY3VpdFNjZW5lKCk7XG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgR2FtZUNvbnRyb2xsZXIoY2lyY3VpdFNjZW5lLCBhdWRpbyk7XG5cbiAgY2lyY3VpdFNjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgIGNvbnRyb2xsZXIubWFya1NjZW5lUmVhZHkoKTtcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBiMTQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbY2lyY3VpdFNjZW5lXSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoYm9vdGVkR2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoYm9vdGVkR2FtZSk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGJvb3RlZEdhbWUuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgfSk7XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGNvbnRyb2xsZXIuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29udHJvbGxlci5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGNvbnRyb2xsZXIucGF1c2UoKTtcbiAgICAgIGdhbWUubG9vcC5zbGVlcCgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY29udHJvbGxlci5yZXN1bWUoKTtcbiAgICAgIGdhbWUubG9vcC53YWtlKCk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIGNvbnRyb2xsZXIuc3RhcnQoKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBjb250cm9sbGVyLnJlc3RhcnQoKTtcbiAgICB9LFxuICAgIHNlbGVjdEFycm93KHJlbGF0aW9uKSB7XG4gICAgICBjb250cm9sbGVyLnNlbGVjdEFycm93KHJlbGF0aW9uKTtcbiAgICB9LFxuICAgIHNlbGVjdFdvcmQoaW5kZXgpIHtcbiAgICAgIGNvbnRyb2xsZXIuc2VsZWN0V29yZChpbmRleCk7XG4gICAgfSxcbiAgICBzd2l0Y2hCdXMoaW5kZXgpIHtcbiAgICAgIGNvbnRyb2xsZXIuc3dpdGNoQnVzKGluZGV4KTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBSZWxheUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3RyYW5zaXRpb24tcmVsYXktbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9yZWxheS5tcDMnLFxuICAgICAgdGFnOiAnYXNzZXRzL2F1ZGlvL3NmeF90YWdfY2xpY2sud2F2JyxcbiAgICAgIHRyYXA6ICdhc3NldHMvYXVkaW8vc2Z4X3RyYXBfemFwLndhdicsXG4gICAgICBzdXJnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3VyZ2VfbG9jay53YXYnLFxuICAgICAgZ2xpdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9nbGl0Y2gud2F2JyxcbiAgICAgIGJyYW5jaDogJ2Fzc2V0cy9hdWRpby9zZnhfYnJhbmNoX29wZW4ud2F2JyxcbiAgICAgIGdhbWVvdmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYW1lb3Zlci53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVRhZ0NsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RhZycsIHsgdm9sdW1lOiAwLjcsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlUcmFwWmFwKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RyYXAnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcGxheVN1cmdlTG9jayhzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjI4LCAxICsgKHN0cmVhayAtIDEpICogMC4wNCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3VyZ2UnLCB7IHZvbHVtZTogMC44NSwgcmF0ZSB9KTtcbiAgfVxuXG4gIHBsYXlHbGl0Y2goKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZ2xpdGNoJywgeyB2b2x1bWU6IDAuNzgsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlCcmFuY2hPcGVuKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2JyYW5jaCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheUdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2dhbWVvdmVyJywgeyB2b2x1bWU6IDAuODIgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBSZWxheVF1ZXN0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBRVUVTVElPTl9CQU5LOiBSZWxheVF1ZXN0aW9uW10gPSBbXG4gIC8vID09PT09IENPTlRSQVNUIChQaXZvdCAvIE9wcG9zaXRpb24pID09PT09XG4gIHtcbiAgICBpZDogJ2Nvbi0wMScsXG4gICAgc2VudGVuY2VBOiAnRWFybHkgY3JpdGljcyBkaXNtaXNzZWQgaW1wcmVzc2lvbmlzdCBicnVzaHdvcmsgYXMgaGFzdHkgYW5kIHVuZmluaXNoZWQuJyxcbiAgICBzZW50ZW5jZUI6ICdjdXJhdG9ycyB0b2RheSBwcml6ZSB0aG9zZSB2ZXJ5IGNhbnZhc2VzIGZvciB0aGVpciBsdW1pbm91cyBzcG9udGFuZWl0eS4nLFxuICAgIHJlbGF0aW9uOiAnY29udHJhc3QnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ05ldmVydGhlbGVzcycsIGlzQ29ycmVjdDogdHJ1ZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICAgIHsgd29yZDogJ0Z1cnRoZXJtb3JlJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnTW9yZW92ZXInLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdDb25zZXF1ZW50bHknLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdGdXJ0aGVybW9yZSAmIE1vcmVvdmVyIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ09OVFJBU1Q6IFwiTmV2ZXJ0aGVsZXNzXCIgcGl2b3RzIGZyb20gZWFybHkgY3JpdGljaXNtIHRvIG1vZGVybiBwcmFpc2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29uLTAyJyxcbiAgICBzZW50ZW5jZUE6ICdUaGUgYWxwaW5lIGdsYWNpZXIgcmVjZWl2ZXMgaGVhdnkgc25vd2ZhbGwgdGhyb3VnaG91dCB0aGUgd2ludGVyIG1vbnRocy4nLFxuICAgIHNlbnRlbmNlQjogJ3Jpc2luZyBzdW1tZXIgdGVtcGVyYXR1cmVzIGhhdmUgY2F1c2VkIGl0cyB0b3RhbCBtYXNzIHRvIHNocmluayBlYWNoIGRlY2FkZS4nLFxuICAgIHJlbGF0aW9uOiAnY29udHJhc3QnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0hvd2V2ZXInLCBpc0NvcnJlY3Q6IHRydWUsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgICB7IHdvcmQ6ICdUaGVyZWZvcmUnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdUaHVzJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnU3BlY2lmaWNhbGx5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICBdLFxuICAgIHRyYXBOb3RlOiAnVGhlcmVmb3JlICYgVGh1cyBhcmUgZXhhY3Qgc3lub255bXMgXHUyMDE0IGVsaW1pbmF0ZWQhJyxcbiAgICBleHBsYW5hdGlvbjogJ0NPTlRSQVNUOiBcIkhvd2V2ZXJcIiBoaWdobGlnaHRzIHRoZSB0ZW5zaW9uIGJldHdlZW4gaGVhdnkgc25vdyBhbmQgc2hyaW5raW5nIGljZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb24tMDMnLFxuICAgIHNlbnRlbmNlQTogJ01vc3QgZGVzZXJ0IHJlcHRpbGVzIHJlbHkgb24gZXh0ZXJuYWwgc3VubGlnaHQgdG8gcmVndWxhdGUgdGhlaXIgYm9keSBoZWF0LicsXG4gICAgc2VudGVuY2VCOiAndGhlIGxlYXRoZXJiYWNrIHNlYSB0dXJ0bGUgY2FuIGdlbmVyYXRlIG1ldGFib2xpYyB3YXJtdGggaW4gZnJpZ2lkIG9jZWFuIGN1cnJlbnRzLicsXG4gICAgcmVsYXRpb246ICdjb250cmFzdCcsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyB3b3JkOiAnQnkgY29udHJhc3QnLCBpc0NvcnJlY3Q6IHRydWUsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgICB7IHdvcmQ6ICdGb3IgaW5zdGFuY2UnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdGb3IgZXhhbXBsZScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ0FjY29yZGluZ2x5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICBdLFxuICAgIHRyYXBOb3RlOiAnRm9yIGluc3RhbmNlICYgRm9yIGV4YW1wbGUgYXJlIGV4YWN0IHN5bm9ueW1zIFx1MjAxNCBlbGltaW5hdGVkIScsXG4gICAgZXhwbGFuYXRpb246ICdDT05UUkFTVDogXCJCeSBjb250cmFzdFwiIHNldHMgdGhlIHNlYSB0dXJ0bGUgYXBhcnQgZnJvbSBkZXNlcnQgcmVwdGlsZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29uLTA0JyxcbiAgICBzZW50ZW5jZUE6ICdUaGUgcHJvdG90eXBlIGJhdHRlcnkgY2hhcmdlcyB0byBmdWxsIGNhcGFjaXR5IGluIHVuZGVyIGZvdXIgbWludXRlcy4nLFxuICAgIHNlbnRlbmNlQjogJ2l0cyBoaWdoIG1hbnVmYWN0dXJpbmcgY29zdCBjdXJyZW50bHkgcHJldmVudHMgd2lkZXNwcmVhZCBjb21tZXJjaWFsIGFkb3B0aW9uLicsXG4gICAgcmVsYXRpb246ICdjb250cmFzdCcsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyB3b3JkOiAnR3JhbnRlZCcsIGlzQ29ycmVjdDogdHJ1ZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICAgIHsgd29yZDogJ0xpa2V3aXNlJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnU2ltaWxhcmx5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnQXMgYSByZXN1bHQnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdMaWtld2lzZSAmIFNpbWlsYXJseSBhcmUgZXhhY3Qgc3lub255bXMgXHUyMDE0IGVsaW1pbmF0ZWQhJyxcbiAgICBleHBsYW5hdGlvbjogJ0NPTlRSQVNUOiBcIkdyYW50ZWRcIiBjb25jZWRlcyBhIGxpbWl0YXRpb24gYWZ0ZXIgc3RhdGluZyBhIGJyZWFrdGhyb3VnaC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb24tMDUnLFxuICAgIHNlbnRlbmNlQTogJ0Vjb25vbWlzdHMgcHJlZGljdGVkIHRoYXQgYXV0b21hdGVkIGtpb3NrcyB3b3VsZCBkcmFzdGljYWxseSBjdXQgbGlicmFyeSBmb290IHRyYWZmaWMuJyxcbiAgICBzZW50ZW5jZUI6ICd3ZWVrbHkgdmlzaXRzIGFjdHVhbGx5IGNsaW1iZWQgYnkgZWlnaHRlZW4gcGVyY2VudCBhZnRlciB0aGUgcmVub3ZhdGlvbi4nLFxuICAgIHJlbGF0aW9uOiAnY29udHJhc3QnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0luc3RlYWQnLCBpc0NvcnJlY3Q6IHRydWUsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgICB7IHdvcmQ6ICdJbiBhZGRpdGlvbicsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ0FkZGl0aW9uYWxseScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ0ZvciBleGFtcGxlJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICBdLFxuICAgIHRyYXBOb3RlOiAnSW4gYWRkaXRpb24gJiBBZGRpdGlvbmFsbHkgYXJlIGV4YWN0IHN5bm9ueW1zIFx1MjAxNCBlbGltaW5hdGVkIScsXG4gICAgZXhwbGFuYXRpb246ICdDT05UUkFTVDogXCJJbnN0ZWFkXCIgcmVwbGFjZXMgdGhlIGV4cGVjdGVkIGRyb3Agd2l0aCB0aGUgb3Bwb3NpdGUgb3V0Y29tZS4nLFxuICB9LFxuXG4gIC8vID09PT09IENBVVNFIChDYXVzZS1hbmQtRWZmZWN0IC8gQ29uc2VxdWVuY2UpID09PT09XG4gIHtcbiAgICBpZDogJ2NhdS0wMScsXG4gICAgc2VudGVuY2VBOiAnUHJvbG9uZ2VkIGRyb3VnaHQgbG93ZXJlZCByZXNlcnZvaXIgbGV2ZWxzIGFjcm9zcyB0aGUgcml2ZXIgYmFzaW4gdG8gaGlzdG9yaWMgbG93cy4nLFxuICAgIHNlbnRlbmNlQjogJ211bmljaXBhbCBwbGFubmVycyBlbmFjdGVkIHN0cmljdCBpcnJpZ2F0aW9uIHNjaGVkdWxlcyBmb3IgdGhlIHN1bW1lci4nLFxuICAgIHJlbGF0aW9uOiAnY2F1c2UnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0NvbnNlcXVlbnRseScsIGlzQ29ycmVjdDogdHJ1ZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICAgIHsgd29yZDogJ0hvd2V2ZXInLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdOZXZlcnRoZWxlc3MnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdTcGVjaWZpY2FsbHknLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdIb3dldmVyICYgTmV2ZXJ0aGVsZXNzIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ0FVU0U6IFwiQ29uc2VxdWVudGx5XCIgbGlua3MgdGhlIGRyb3VnaHQgZGlyZWN0bHkgdG8gdGhlIHJlc3VsdGluZyB3YXRlciByZXN0cmljdGlvbnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2F1LTAyJyxcbiAgICBzZW50ZW5jZUE6ICdUaGUgdGVsZXNjb3BlIG1pcnJvciB3YXMgcG9saXNoZWQgdG8gd2l0aGluIHRlbiBuYW5vbWV0ZXJzIG9mIHBlcmZlY3Rpb24uJyxcbiAgICBzZW50ZW5jZUI6ICdhc3Ryb25vbWVycyBjb3VsZCByZXNvbHZlIGZhaW50IGV4b3BsYW5ldHMgb3JiaXRpbmcgZGlzdGFudCBkd2FyZiBzdGFycy4nLFxuICAgIHJlbGF0aW9uOiAnY2F1c2UnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0FzIGEgcmVzdWx0JywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnRm9yIGluc3RhbmNlJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnRm9yIGV4YW1wbGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdNZWFud2hpbGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdGb3IgaW5zdGFuY2UgJiBGb3IgZXhhbXBsZSBhcmUgZXhhY3Qgc3lub255bXMgXHUyMDE0IGVsaW1pbmF0ZWQhJyxcbiAgICBleHBsYW5hdGlvbjogJ0NBVVNFOiBcIkFzIGEgcmVzdWx0XCIgc2hvd3Mgd2hhdCB0aGUgdWx0cmEtcHJlY2lzZSBtaXJyb3IgZW5hYmxlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXUtMDMnLFxuICAgIHNlbnRlbmNlQTogJ1RoZSBuZXdseSBkaXNjb3ZlcmVkIHNvaWwgZnVuZ3VzIGJyZWFrcyBkb3duIHN5bnRoZXRpYyBwbGFzdGljcyBpbiB1bmRlciB0aHJlZSB3ZWVrcy4nLFxuICAgIHNlbnRlbmNlQjogJ2Vudmlyb25tZW50YWwgZW5naW5lZXJzIGFyZSByYWNpbmcgdG8gY3VsdGl2YXRlIGl0IGF0IGluZHVzdHJpYWwgc2NhbGUuJyxcbiAgICByZWxhdGlvbjogJ2NhdXNlJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IHdvcmQ6ICdUaGVyZWZvcmUnLCBpc0NvcnJlY3Q6IHRydWUsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgICB7IHdvcmQ6ICdJbiBjb250cmFzdCcsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ09uIHRoZSBvdGhlciBoYW5kJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnTGlrZXdpc2UnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdJbiBjb250cmFzdCAmIE9uIHRoZSBvdGhlciBoYW5kIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ0FVU0U6IFwiVGhlcmVmb3JlXCIgc3RhdGVzIHRoZSBsb2dpY2FsIHJlc3BvbnNlIHRvIHRoZSBmdW5ndXMgZGlzY292ZXJ5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhdS0wNCcsXG4gICAgc2VudGVuY2VBOiAnVm9sY2FuaWMgYXNoIGRyaWZ0ZWQgYWNyb3NzIG5vcnRoZXJuIEV1cm9wZSBmb3IgbW9udGhzIGFmdGVyIHRoZSAxNzgzIGVydXB0aW9uLicsXG4gICAgc2VudGVuY2VCOiAnYXZlcmFnZSBzdW1tZXIgdGVtcGVyYXR1cmVzIHBsdW5nZWQgYW5kIHJlZ2lvbmFsIGhhcnZlc3RzIGZhaWxlZC4nLFxuICAgIHJlbGF0aW9uOiAnY2F1c2UnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0FjY29yZGluZ2x5JywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnTW9yZW92ZXInLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdGdXJ0aGVybW9yZScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ0J5IGNvbXBhcmlzb24nLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdNb3Jlb3ZlciAmIEZ1cnRoZXJtb3JlIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ0FVU0U6IFwiQWNjb3JkaW5nbHlcIiBzaWduYWxzIHRoZSBkaXJlY3QgY2xpbWF0aWMgY29uc2VxdWVuY2Ugb2YgdGhlIGFzaCBjbG91ZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXUtMDUnLFxuICAgIHNlbnRlbmNlQTogJ0NvcmFsIHJlZWZzIGJ1ZmZlciBjb2FzdGxpbmVzIGJ5IGFic29yYmluZyB1cCB0byBuaW5ldHktc2V2ZW4gcGVyY2VudCBvZiB3YXZlIGVuZXJneS4nLFxuICAgIHNlbnRlbmNlQjogJ3Jlc3RvcmluZyBkZWdyYWRlZCByZWVmcyBzaWduaWZpY2FudGx5IHJlZHVjZXMgc3Rvcm0gc3VyZ2UgZGFtYWdlLicsXG4gICAgcmVsYXRpb246ICdjYXVzZScsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyB3b3JkOiAnVGh1cycsIGlzQ29ycmVjdDogdHJ1ZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICAgIHsgd29yZDogJ1N0aWxsJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnWWV0JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnTmFtZWx5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICBdLFxuICAgIHRyYXBOb3RlOiAnU3RpbGwgJiBZZXQgYXJlIGV4YWN0IHN5bm9ueW1zIFx1MjAxNCBlbGltaW5hdGVkIScsXG4gICAgZXhwbGFuYXRpb246ICdDQVVTRTogXCJUaHVzXCIgZHJhd3MgdGhlIGRpcmVjdCBjb25jbHVzaW9uIGZyb20gaG93IHJlZWZzIGFic29yYiB3YXZlIGVuZXJneS4nLFxuICB9LFxuXG4gIC8vID09PT09IENPTlRJTlVFIChBZGRpdGlvbiAvIFNpbWlsYXJpdHkpID09PT09XG4gIHtcbiAgICBpZDogJ2FkZC0wMScsXG4gICAgc2VudGVuY2VBOiAnVXJiYW4gdHJlZSBjYW5vcGllcyBjb29sIG92ZXJoZWF0ZWQgYXNwaGFsdCBzdHJlZXRzIGR1cmluZyBKdWx5IGhlYXQgd2F2ZXMuJyxcbiAgICBzZW50ZW5jZUI6ICd0aGVpciByb290IHN5c3RlbXMgZmlsdGVyIHN0b3Jtd2F0ZXIgcnVub2ZmIGJlZm9yZSBpdCByZWFjaGVzIGxvY2FsIHJpdmVycy4nLFxuICAgIHJlbGF0aW9uOiAnY29udGludWUnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0Z1cnRoZXJtb3JlJywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnSG93ZXZlcicsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ05vbmV0aGVsZXNzJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnQ29uc2VxdWVudGx5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICBdLFxuICAgIHRyYXBOb3RlOiAnSG93ZXZlciAmIE5vbmV0aGVsZXNzIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ09OVElOVUU6IFwiRnVydGhlcm1vcmVcIiBhZGRzIGEgc2Vjb25kIGVudmlyb25tZW50YWwgYmVuZWZpdCBvZiB1cmJhbiB0cmVlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZGQtMDInLFxuICAgIHNlbnRlbmNlQTogJ0hvbmV5YmVlcyBjb21tdW5pY2F0ZSB0aGUgZGlzdGFuY2UgdG8gbmVjdGFyIHNvdXJjZXMgdGhyb3VnaCByaHl0aG1pYyB3YWdnbGUgZGFuY2VzLicsXG4gICAgc2VudGVuY2VCOiAnY2VydGFpbiBzcGVjaWVzIG9mIGFudHMgbGF5IGNoZW1pY2FsIHRyYWlscyB0byBndWlkZSBuZXN0bWF0ZXMgdG8gZm9vZC4nLFxuICAgIHJlbGF0aW9uOiAnY29udGludWUnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0xpa2V3aXNlJywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnVGhlcmVmb3JlJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnQ29uc2VxdWVudGx5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnSW5zdGVhZCcsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgXSxcbiAgICB0cmFwTm90ZTogJ1RoZXJlZm9yZSAmIENvbnNlcXVlbnRseSBhcmUgZXhhY3Qgc3lub255bXMgXHUyMDE0IGVsaW1pbmF0ZWQhJyxcbiAgICBleHBsYW5hdGlvbjogJ0NPTlRJTlVFOiBcIkxpa2V3aXNlXCIgZHJhd3MgYSBwYXJhbGxlbCBiZXR3ZWVuIGJlZSBhbmQgYW50IGZvcmFnaW5nIHNpZ25hbHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRkLTAzJyxcbiAgICBzZW50ZW5jZUE6ICdUaGUgbXVzZXVtIGFyY2hpdmUgZGlnaXRpemVkIG92ZXIgdHdlbHZlIHRob3VzYW5kIG5pbmV0ZWVudGgtY2VudHVyeSBtYXJpdGltZSBtYXBzLicsXG4gICAgc2VudGVuY2VCOiAnY3VyYXRvcnMgdXBsb2FkZWQgaGlnaC1yZXNvbHV0aW9uIHNjYW5zIG9mIGNhcHRhaW5zXHUyMDE5IGhhbmR3cml0dGVuIGxvZ2Jvb2tzLicsXG4gICAgcmVsYXRpb246ICdjb250aW51ZScsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyB3b3JkOiAnSW4gYWRkaXRpb24nLCBpc0NvcnJlY3Q6IHRydWUsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgICB7IHdvcmQ6ICdGb3IgZXhhbXBsZScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ0ZvciBpbnN0YW5jZScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ05ldmVydGhlbGVzcycsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgXSxcbiAgICB0cmFwTm90ZTogJ0ZvciBleGFtcGxlICYgRm9yIGluc3RhbmNlIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ09OVElOVUU6IFwiSW4gYWRkaXRpb25cIiBzdGFja3MgYSBzZWNvbmQgcGFyYWxsZWwgZGlnaXRpemF0aW9uIGVmZm9ydC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZGQtMDQnLFxuICAgIHNlbnRlbmNlQTogJ0Fjb3VzdGljIHBhbmVscyBkYW1wZW5lZCB0aGUgaGFyc2ggZWNobyBpbnNpZGUgdGhlIGhpc3RvcmljIHJlY2l0YWwgaGFsbC4nLFxuICAgIHNlbnRlbmNlQjogJ3JlY2FsaWJyYXRlZCBzdGFnZSBsaWdodGluZyBpbXByb3ZlZCB2aXNpYmlsaXR5IGZvciBtdXNpY2lhbnMgaW4gdGhlIGJhY2sgcm93cy4nLFxuICAgIHJlbGF0aW9uOiAnY29udGludWUnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ01vcmVvdmVyJywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnQnkgY29udHJhc3QnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdPbiB0aGUgb3RoZXIgaGFuZCcsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ1RodXMnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdCeSBjb250cmFzdCAmIE9uIHRoZSBvdGhlciBoYW5kIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ09OVElOVUU6IFwiTW9yZW92ZXJcIiBhZGRzIGFub3RoZXIgdXBncmFkZSBtYWRlIHRvIHRoZSByZWNpdGFsIGhhbGwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRkLTA1JyxcbiAgICBzZW50ZW5jZUE6ICdBbmNpZW50IE1lc29wb3RhbWlhbiBzY3JpYmVzIHByZXNzZWQgd2VkZ2Utc2hhcGVkIG1hcmtzIGludG8gd2V0IGNsYXkgdGFibGV0cy4nLFxuICAgIHNlbnRlbmNlQjogJ01pbm9hbiBhZG1pbmlzdHJhdG9ycyBvbiBDcmV0ZSByZWNvcmRlZCBpbnZlbnRvcnkgb24gY2xheSB1c2luZyBMaW5lYXIgQSBzY3JpcHQuJyxcbiAgICByZWxhdGlvbjogJ2NvbnRpbnVlJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IHdvcmQ6ICdTaW1pbGFybHknLCBpc0NvcnJlY3Q6IHRydWUsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgICB7IHdvcmQ6ICdBcyBhIHJlc3VsdCcsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ0NvbnNlcXVlbnRseScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ0hvd2V2ZXInLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdBcyBhIHJlc3VsdCAmIENvbnNlcXVlbnRseSBhcmUgZXhhY3Qgc3lub255bXMgXHUyMDE0IGVsaW1pbmF0ZWQhJyxcbiAgICBleHBsYW5hdGlvbjogJ0NPTlRJTlVFOiBcIlNpbWlsYXJseVwiIGNvbXBhcmVzIHR3byBwYXJhbGxlbCBhbmNpZW50IGNsYXktdGFibGV0IHRyYWRpdGlvbnMuJyxcbiAgfSxcblxuICAvLyA9PT09PSBFWEFNUExFIChOYXJyb3dpbmcgLyBJbGx1c3RyYXRpb24pID09PT09XG4gIHtcbiAgICBpZDogJ2V4YS0wMScsXG4gICAgc2VudGVuY2VBOiAnU2V2ZXJhbCBkZWVwLXNlYSBvcmdhbmlzbXMgcHJvZHVjZSB0aGVpciBvd24gbGlnaHQgdG8gbHVyZSBwcmV5IGluIHRvdGFsIGRhcmtuZXNzLicsXG4gICAgc2VudGVuY2VCOiAndGhlIGFuZ2xlcmZpc2ggZGFuZ2xlcyBhIGJpb2x1bWluZXNjZW50IGx1cmUgZmlsbGVkIHdpdGggZ2xvd2luZyBiYWN0ZXJpYS4nLFxuICAgIHJlbGF0aW9uOiAnZXhhbXBsZScsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyB3b3JkOiAnRm9yIGluc3RhbmNlJywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnSG93ZXZlcicsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ05ldmVydGhlbGVzcycsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IHRydWUgfSxcbiAgICAgIHsgd29yZDogJ1RoZXJlZm9yZScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgXSxcbiAgICB0cmFwTm90ZTogJ0hvd2V2ZXIgJiBOZXZlcnRoZWxlc3MgYXJlIGV4YWN0IHN5bm9ueW1zIFx1MjAxNCBlbGltaW5hdGVkIScsXG4gICAgZXhwbGFuYXRpb246ICdFWEFNUExFOiBcIkZvciBpbnN0YW5jZVwiIG5hcnJvd3MgZnJvbSBkZWVwLXNlYSBvcmdhbmlzbXMgdG8gdGhlIGFuZ2xlcmZpc2guJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhhLTAyJyxcbiAgICBzZW50ZW5jZUE6ICdUaGUgY29tcG9zZXIgd292ZSB0cmFkaXRpb25hbCBmb2xrIGluc3RydW1lbnRzIGludG8gaGVyIG1vZGVybiBvcmNoZXN0cmFsIHNjb3JlLicsXG4gICAgc2VudGVuY2VCOiAnc2hlIHBhaXJlZCB0aGUgSmFwYW5lc2Uga290byB3aXRoIGEgZHJpdmluZyBwZXJjdXNzaW9uIHNlY3Rpb24gaW4gdGhlIGZpbmFsZS4nLFxuICAgIHJlbGF0aW9uOiAnZXhhbXBsZScsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyB3b3JkOiAnU3BlY2lmaWNhbGx5JywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnQ29uc2VxdWVudGx5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnQXMgYSByZXN1bHQnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdMaWtld2lzZScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgXSxcbiAgICB0cmFwTm90ZTogJ0NvbnNlcXVlbnRseSAmIEFzIGEgcmVzdWx0IGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnRVhBTVBMRTogXCJTcGVjaWZpY2FsbHlcIiBnaXZlcyB0aGUgZXhhY3QgY29uY3JldGUgZGV0YWlsIG9mIHRoZSBmb2xrIGluc3RydW1lbnRhdGlvbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdleGEtMDMnLFxuICAgIHNlbnRlbmNlQTogJ0Jpb21pbWljcnkgZW5naW5lZXJzIG9mdGVuIGJvcnJvdyBzdHJ1Y3R1cmFsIGRlc2lnbnMgZGlyZWN0bHkgZnJvbSBsaXZpbmcgY3JlYXR1cmVzLicsXG4gICAgc2VudGVuY2VCOiAnaGlnaC1zcGVlZCBidWxsZXQgdHJhaW5zIHdlcmUgcmVzaGFwZWQgYWZ0ZXIgdGhlIHN0cmVhbWxpbmVkIGJlYWsgb2YgYSBraW5nZmlzaGVyLicsXG4gICAgcmVsYXRpb246ICdleGFtcGxlJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IHdvcmQ6ICdGb3IgZXhhbXBsZScsIGlzQ29ycmVjdDogdHJ1ZSwgaXNTeW5vbnltVHJhcDogZmFsc2UgfSxcbiAgICAgIHsgd29yZDogJ0Z1cnRoZXJtb3JlJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnTW9yZW92ZXInLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdJbiBjb250cmFzdCcsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgXSxcbiAgICB0cmFwTm90ZTogJ0Z1cnRoZXJtb3JlICYgTW9yZW92ZXIgYXJlIGV4YWN0IHN5bm9ueW1zIFx1MjAxNCBlbGltaW5hdGVkIScsXG4gICAgZXhwbGFuYXRpb246ICdFWEFNUExFOiBcIkZvciBleGFtcGxlXCIgaWxsdXN0cmF0ZXMgYmlvbWltaWNyeSB3aXRoIHRoZSBraW5nZmlzaGVyIGJ1bGxldCB0cmFpbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdleGEtMDQnLFxuICAgIHNlbnRlbmNlQTogJ0xpbmd1aXN0cyBub3RlIHRoYXQgYm9ycm93ZWQgd29yZHMgb2Z0ZW4gc2hpZnQgbWVhbmluZyBhZnRlciBlbnRlcmluZyBhIG5ldyBsYW5ndWFnZS4nLFxuICAgIHNlbnRlbmNlQjogJ3RoZSB3b3JkIFwibmljZVwiIG9uY2UgbWVhbnQgZm9vbGlzaCBvciBpZ25vcmFudCBiZWZvcmUgZXZvbHZpbmcgaW50byBhIGNvbXBsaW1lbnQuJyxcbiAgICByZWxhdGlvbjogJ2V4YW1wbGUnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgd29yZDogJ0luIHBhcnRpY3VsYXInLCBpc0NvcnJlY3Q6IHRydWUsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgICB7IHdvcmQ6ICdUaGVyZWZvcmUnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdUaHVzJywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnTm9uZXRoZWxlc3MnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgIF0sXG4gICAgdHJhcE5vdGU6ICdUaGVyZWZvcmUgJiBUaHVzIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnRVhBTVBMRTogXCJJbiBwYXJ0aWN1bGFyXCIgc3BvdGxpZ2h0cyBvbmUgY29uY3JldGUgd29yZC1zaGlmdCBjYXNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V4YS0wNScsXG4gICAgc2VudGVuY2VBOiAnRWFybHkgc2lsZW50LWZpbG0gZGlyZWN0b3JzIHJlbGllZCBvbiBib2xkIHZpc3VhbCBtZXRhcGhvcnMgdG8gY29udmV5IGlubmVyIGVtb3Rpb24uJyxcbiAgICBzZW50ZW5jZUI6ICdhIHJhcGlkbHkgdGlja2luZyBwb2NrZXQgd2F0Y2ggY3V0IGJldHdlZW4gc2NlbmVzIHNpZ25hbGVkIG1vdW50aW5nIGRyZWFkLicsXG4gICAgcmVsYXRpb246ICdleGFtcGxlJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IHdvcmQ6ICdUbyBpbGx1c3RyYXRlJywgaXNDb3JyZWN0OiB0cnVlLCBpc1N5bm9ueW1UcmFwOiBmYWxzZSB9LFxuICAgICAgeyB3b3JkOiAnU2ltaWxhcmx5JywgaXNDb3JyZWN0OiBmYWxzZSwgaXNTeW5vbnltVHJhcDogdHJ1ZSB9LFxuICAgICAgeyB3b3JkOiAnTGlrZXdpc2UnLCBpc0NvcnJlY3Q6IGZhbHNlLCBpc1N5bm9ueW1UcmFwOiB0cnVlIH0sXG4gICAgICB7IHdvcmQ6ICdBY2NvcmRpbmdseScsIGlzQ29ycmVjdDogZmFsc2UsIGlzU3lub255bVRyYXA6IGZhbHNlIH0sXG4gICAgXSxcbiAgICB0cmFwTm90ZTogJ1NpbWlsYXJseSAmIExpa2V3aXNlIGFyZSBleGFjdCBzeW5vbnltcyBcdTIwMTQgZWxpbWluYXRlZCEnLFxuICAgIGV4cGxhbmF0aW9uOiAnRVhBTVBMRTogXCJUbyBpbGx1c3RyYXRlXCIgaW50cm9kdWNlcyBhIGNvbmNyZXRlIGNpbmVtYXRpYyB2aXN1YWwgbWV0YXBob3IuJyxcbiAgfSxcbl07XG4iLCAiZXhwb3J0IHR5cGUgUmVsYXRpb25UeXBlID0gJ2NvbnRpbnVlJyB8ICdjb250cmFzdCcgfCAnY2F1c2UnIHwgJ2V4YW1wbGUnO1xuXG5leHBvcnQgdHlwZSBHYW1lU2NyZWVuID0gJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHJhbnNpdGlvbkNob2ljZSB7XG4gIHdvcmQ6IHN0cmluZztcbiAgaXNDb3JyZWN0OiBib29sZWFuO1xuICBpc1N5bm9ueW1UcmFwOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJlbGF5UXVlc3Rpb24ge1xuICBpZDogc3RyaW5nO1xuICBzZW50ZW5jZUE6IHN0cmluZztcbiAgc2VudGVuY2VCOiBzdHJpbmc7XG4gIHJlbGF0aW9uOiBSZWxhdGlvblR5cGU7XG4gIGNob2ljZXM6IFtUcmFuc2l0aW9uQ2hvaWNlLCBUcmFuc2l0aW9uQ2hvaWNlLCBUcmFuc2l0aW9uQ2hvaWNlLCBUcmFuc2l0aW9uQ2hvaWNlXTtcbiAgdHJhcE5vdGU6IHN0cmluZztcbiAgZXhwbGFuYXRpb246IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBCdXNDaGFubmVsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgbGFiZWw6IHN0cmluZztcbiAgcXVlc3Rpb246IFJlbGF5UXVlc3Rpb247XG4gIHNodWZmbGVkQ2hvaWNlczogVHJhbnNpdGlvbkNob2ljZVtdO1xuICBzdGVwOiAxIHwgMjtcbiAgdGFnZ2VkUmVsYXRpb246IFJlbGF0aW9uVHlwZSB8IG51bGw7XG4gIGVsaW1pbmF0ZWRJbmRpY2VzOiBudW1iZXJbXTtcbiAgd3JvbmdQaWNrZWRJbmRpY2VzOiBudW1iZXJbXTtcbiAgbG9ja2VkOiBib29sZWFuO1xuICBzdGFiaWxpdHk6IG51bWJlcjtcbiAgbWF4U3RhYmlsaXR5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46IEdhbWVTY3JlZW47XG4gIHNjb3JlOiBudW1iZXI7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBsaXZlczogbnVtYmVyO1xuICByb3VuZDogbnVtYmVyO1xuICBzdHJlYWs6IG51bWJlcjtcbiAgbWF4U3RyZWFrOiBudW1iZXI7XG4gIHNvbHZlZENvdW50OiBudW1iZXI7XG4gIGFjdGl2ZUJ1c0luZGV4OiBudW1iZXI7XG4gIGJ1c0NvdW50OiBudW1iZXI7XG4gIHN0ZXA6IDEgfCAyO1xuICBzdGFiaWxpdHk6IG51bWJlcjtcbiAgamFtVGltZXI6IG51bWJlcjtcbiAgcGxheWVyOiB7XG4gICAgc2hpZWxkczogbnVtYmVyO1xuICAgIGNvbWJvOiBudW1iZXI7XG4gICAgYWN0aXZlUmVsYXRpb246IFJlbGF0aW9uVHlwZSB8IG51bGw7XG4gIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzdGFydCgpOiB2b2lkO1xuICByZXN0YXJ0KCk6IHZvaWQ7XG4gIHNlbGVjdEFycm93KHJlbGF0aW9uOiBSZWxhdGlvblR5cGUpOiB2b2lkO1xuICBzZWxlY3RXb3JkKGluZGV4OiBudW1iZXIpOiB2b2lkO1xuICBzd2l0Y2hCdXMoaW5kZXg6IG51bWJlcik6IHZvaWQ7XG59XG5cbmV4cG9ydCBjb25zdCBSRUxBVElPTl9NRVRBOiBSZWNvcmQ8XG4gIFJlbGF0aW9uVHlwZSxcbiAgeyBsYWJlbDogc3RyaW5nOyBnbHlwaDogc3RyaW5nOyBjb2xvckhleDogc3RyaW5nOyBjb2xvck51bTogbnVtYmVyOyBzaG9ydERlc2M6IHN0cmluZyB9XG4+ID0ge1xuICBjb250aW51ZToge1xuICAgIGxhYmVsOiAnQ09OVElOVUUnLFxuICAgIGdseXBoOiAnXHUyMTkyJyxcbiAgICBjb2xvckhleDogJyMwMGYwZmYnLFxuICAgIGNvbG9yTnVtOiAweDAwZjBmZixcbiAgICBzaG9ydERlc2M6ICdBZGRpdGlvbiAvIFNpbWlsYXJpdHknLFxuICB9LFxuICBjb250cmFzdDoge1xuICAgIGxhYmVsOiAnQ09OVFJBU1QnLFxuICAgIGdseXBoOiAnXHUyMUM0JyxcbiAgICBjb2xvckhleDogJyNmZjNkOGInLFxuICAgIGNvbG9yTnVtOiAweGZmM2Q4YixcbiAgICBzaG9ydERlc2M6ICdQaXZvdCAvIE9wcG9zaXRpb24nLFxuICB9LFxuICBjYXVzZToge1xuICAgIGxhYmVsOiAnQ0FVU0UnLFxuICAgIGdseXBoOiAnXHUyMUQyJyxcbiAgICBjb2xvckhleDogJyNmZmI4MDAnLFxuICAgIGNvbG9yTnVtOiAweGZmYjgwMCxcbiAgICBzaG9ydERlc2M6ICdFZmZlY3QgLyBDb25zZXF1ZW5jZScsXG4gIH0sXG4gIGV4YW1wbGU6IHtcbiAgICBsYWJlbDogJ0VYQU1QTEUnLFxuICAgIGdseXBoOiAnXHUyMTk4JyxcbiAgICBjb2xvckhleDogJyMwMGZmODgnLFxuICAgIGNvbG9yTnVtOiAweDAwZmY4OCxcbiAgICBzaG9ydERlc2M6ICdOYXJyb3cgLyBJbGx1c3RyYXRlJyxcbiAgfSxcbn07XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUmVsYXlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgUVVFU1RJT05fQkFOSyB9IGZyb20gJy4vcXVlc3Rpb25zJztcbmltcG9ydCB7IENpcmN1aXRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NpcmN1aXRTY2VuZSc7XG5pbXBvcnQge1xuICBCdXNDaGFubmVsLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUkVMQVRJT05fTUVUQSxcbiAgUmVsYXRpb25UeXBlLFxuICBSZWxheVF1ZXN0aW9uLFxuICBUcmFuc2l0aW9uQ2hvaWNlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgUkVMQVRJT05TOiBSZWxhdGlvblR5cGVbXSA9IFsnY29udGludWUnLCAnY29udHJhc3QnLCAnY2F1c2UnLCAnZXhhbXBsZSddO1xuY29uc3QgQkVTVF9TQ09SRV9LRVkgPSAndHJhbnNpdGlvbl9yZWxheV9iZXN0X3YxJztcblxuaW50ZXJmYWNlIFNhdmVkU3RhdHMge1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogQ2lyY3VpdFNjZW5lO1xuICBwcml2YXRlIGF1ZGlvOiBSZWxheUF1ZGlvO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgcm91bmQgPSAxO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgbWF4U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBzb2x2ZWRDb3VudCA9IDA7XG5cbiAgcHJpdmF0ZSBidXNlczogQnVzQ2hhbm5lbFtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQnVzSW5kZXggPSAwO1xuICBwcml2YXRlIGphbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBhZHZhbmNlRGVsYXkgPSAwO1xuXG4gIHByaXZhdGUgZGVjazogUmVsYXlRdWVzdGlvbltdID0gW107XG4gIHByaXZhdGUgZGVja0N1cnNvciA9IDA7XG5cbiAgLy8gR2FtZXBhZCBlZGdlLWRldGVjdGlvbiBzdGF0ZVxuICBwcml2YXRlIGxhc3RHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgZWxIdWRCYXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBsYXlPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUaXRsZVNjcmVlbiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR2FtZU92ZXJTY3JlZW4hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blN0YXJ0ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5SZXN0YXJ0ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5NdXRlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEh1ZFJvdW5kITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRCdXNNb2RlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRTY29yZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkU3RyZWFrITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRTaGllbGRzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIdWRTdGFiaWxpdHlGaWxsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEJyaWRnZVBhbmVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdXNUYWJzITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTZW50ZW5jZURpc3BsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZlZWRiYWNrQmFubmVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxGZWVkYmFja1RleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0ZXBCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQXJyb3dTdGF0dXNIaW50ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxXb3JkU3RhdHVzSGludCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYXJyb3dCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG4gIHByaXZhdGUgd29yZEJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcblxuICBwcml2YXRlIGVsR29SZWFzb24hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvU2NvcmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvQmVzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29Tb2x2ZWQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvU3RyZWFrITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpY2tNcyA9IDA7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IENpcmN1aXRTY2VuZSwgYXVkaW86IFJlbGF5QXVkaW8pIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuYmluZERvbSgpO1xuICAgIHRoaXMuc2V0dXBJbnB1dHMoKTtcbiAgICB0aGlzLmh5ZHJhdGVCZXN0U2NvcmUoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlQmVzdFNjb3JlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkU3RhdHM+KEJFU1RfU0NPUkVfS0VZLCB7IGJlc3RTY29yZTogMCB9KTtcbiAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBzYXZlZC5iZXN0U2NvcmUgfHwgMCk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RCZXN0U2NvcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdm9pZCBzYXZlU3RhdGU8U2F2ZWRTdGF0cz4oQkVTVF9TQ09SRV9LRVksIHsgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbWFya1NjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5lbEJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5lbEJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ1NUQVJUIFJFTEFZJztcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbSgpOiB2b2lkIHtcbiAgICBjb25zdCByZXEgPSA8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCA9PiB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICAgIHJldHVybiBlbCBhcyBUO1xuICAgIH07XG5cbiAgICB0aGlzLmVsSHVkQmFyID0gcmVxKCdodWQtYmFyJyk7XG4gICAgdGhpcy5lbFBsYXlPdmVybGF5ID0gcmVxKCdwbGF5LW92ZXJsYXknKTtcbiAgICB0aGlzLmVsVGl0bGVTY3JlZW4gPSByZXEoJ3RpdGxlLXNjcmVlbicpO1xuICAgIHRoaXMuZWxHYW1lT3ZlclNjcmVlbiA9IHJlcSgnZ2FtZW92ZXItc2NyZWVuJyk7XG4gICAgdGhpcy5lbEJ0blN0YXJ0ID0gcmVxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0Jyk7XG4gICAgdGhpcy5lbEJ0blJlc3RhcnQgPSByZXE8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVzdGFydCcpO1xuICAgIHRoaXMuZWxCdG5NdXRlID0gcmVxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcblxuICAgIHRoaXMuZWxIdWRSb3VuZCA9IHJlcSgnaHVkLXJvdW5kJyk7XG4gICAgdGhpcy5lbEh1ZEJ1c01vZGUgPSByZXEoJ2h1ZC1idXMtbW9kZScpO1xuICAgIHRoaXMuZWxIdWRTY29yZSA9IHJlcSgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5lbEh1ZFN0cmVhayA9IHJlcSgnaHVkLXN0cmVhaycpO1xuICAgIHRoaXMuZWxIdWRTaGllbGRzID0gcmVxKCdodWQtc2hpZWxkcycpO1xuICAgIHRoaXMuZWxIdWRTdGFiaWxpdHlGaWxsID0gcmVxKCdodWQtc3RhYmlsaXR5LWZpbGwnKTtcblxuICAgIHRoaXMuZWxCcmlkZ2VQYW5lbCA9IHJlcSgnYnJpZGdlLXBhbmVsJyk7XG4gICAgdGhpcy5lbEJ1c1RhYnMgPSByZXEoJ2J1cy10YWJzJyk7XG4gICAgdGhpcy5lbFNlbnRlbmNlRGlzcGxheSA9IHJlcSgnc2VudGVuY2UtZGlzcGxheScpO1xuICAgIHRoaXMuZWxGZWVkYmFja0Jhbm5lciA9IHJlcSgnZmVlZGJhY2stYmFubmVyJyk7XG4gICAgdGhpcy5lbEZlZWRiYWNrVGV4dCA9IHJlcSgnZmVlZGJhY2stdGV4dCcpO1xuICAgIHRoaXMuZWxTdGVwQmFkZ2UgPSByZXEoJ3N0ZXAtYmFkZ2UnKTtcbiAgICB0aGlzLmVsQXJyb3dTdGF0dXNIaW50ID0gcmVxKCdhcnJvdy1zdGF0dXMtaGludCcpO1xuICAgIHRoaXMuZWxXb3JkU3RhdHVzSGludCA9IHJlcSgnd29yZC1zdGF0dXMtaGludCcpO1xuXG4gICAgdGhpcy5hcnJvd0J1dHRvbnMgPSBBcnJheS5mcm9tKFxuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJyNhcnJvdy1yb3cgLmFycm93LWJ0bicpXG4gICAgKTtcbiAgICB0aGlzLndvcmRCdXR0b25zID0gQXJyYXkuZnJvbShcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjd29yZC1yb3cgLndvcmQtYnRuJylcbiAgICApO1xuXG4gICAgdGhpcy5lbEdvUmVhc29uID0gcmVxKCdnYW1lb3Zlci1yZWFzb24nKTtcbiAgICB0aGlzLmVsR29TY29yZSA9IHJlcSgnZ28tc2NvcmUnKTtcbiAgICB0aGlzLmVsR29CZXN0ID0gcmVxKCdnby1iZXN0Jyk7XG4gICAgdGhpcy5lbEdvU29sdmVkID0gcmVxKCdnby1zb2x2ZWQnKTtcbiAgICB0aGlzLmVsR29TdHJlYWsgPSByZXEoJ2dvLXN0cmVhaycpO1xuXG4gICAgLy8gVXBkYXRlIGNvbnRyb2wgaGludCBmb3IgdG91Y2ggZGV2aWNlc1xuICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbC1oaW50Jyk7XG4gICAgaWYgKGhpbnQgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgaGludC50ZXh0Q29udGVudCA9ICdUYXAgbG9naWMgYXJyb3dzICYgY29ubmVjdG9yIG5vZGVzIHRvIHJvdXRlIHBvd2VyJztcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmFycm93QnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IHJlbCA9IGJ0bi5kYXRhc2V0LnJlbCBhcyBSZWxhdGlvblR5cGU7XG4gICAgICAgIGlmIChyZWwpIHRoaXMuc2VsZWN0QXJyb3cocmVsKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMud29yZEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoYnRuLmRhdGFzZXQuaWR4KTtcbiAgICAgICAgaWYgKCFOdW1iZXIuaXNOYU4oaWR4KSkgdGhpcy5zZWxlY3RXb3JkKGlkeCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5yZXBlYXQpIHJldHVybjtcblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICghdGhpcy5lbEJ0blN0YXJ0LmRpc2FibGVkKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc3RhcnQoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMucmVzdGFydCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPT09ICdUYWInIHx8IGUua2V5ID09PSAncScgfHwgZS5rZXkgPT09ICdRJyB8fCBlLmtleSA9PT0gJ2UnIHx8IGUua2V5ID09PSAnRScpIHtcbiAgICAgICAgaWYgKHRoaXMuYnVzZXMubGVuZ3RoID4gMSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBjb25zdCBkaXIgPSBlLmtleSA9PT0gJ3EnIHx8IGUua2V5ID09PSAnUScgPyAtMSA6IDE7XG4gICAgICAgICAgdGhpcy5zd2l0Y2hCdXMoKHRoaXMuYWN0aXZlQnVzSW5kZXggKyBkaXIgKyB0aGlzLmJ1c2VzLmxlbmd0aCkgJSB0aGlzLmJ1c2VzLmxlbmd0aCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBudW0gPSBwYXJzZUludChlLmtleSwgMTApO1xuICAgICAgaWYgKG51bSA+PSAxICYmIG51bSA8PSA0KSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgYnVzID0gdGhpcy5nZXRBY3RpdmVCdXMoKTtcbiAgICAgICAgaWYgKCFidXMgfHwgYnVzLmxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBpZiAoYnVzLnN0ZXAgPT09IDEpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdEFycm93KFJFTEFUSU9OU1tudW0gLSAxXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RXb3JkKG51bSAtIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsQnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RUaWNrTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSB0aGlzLmxhc3RUaWNrTXMpIC8gMTAwMCwgMC4wNSk7XG4gICAgICB0aGlzLmxhc3RUaWNrTXMgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICAgICAgdGhpcy5zdGVwR2FtZXBsYXkoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICghbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT5cbiAgICAgIEJvb2xlYW4ocHJlc3NlZFtpZHhdICYmICF0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpZHhdKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpKSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnJlc3RhcnQoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIC8vIEZhY2UgYnV0dG9ucyBBL0IvWC9ZIG1hcCB0byAwLi4zXG4gICAgICBjb25zdCBtYXBJZHggPSBbMCwgMSwgMiwgM107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBpZiAoanVzdFByZXNzZWQobWFwSWR4W2ldKSkge1xuICAgICAgICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QWN0aXZlQnVzKCk7XG4gICAgICAgICAgaWYgKGJ1cyAmJiAhYnVzLmxvY2tlZCkge1xuICAgICAgICAgICAgaWYgKGJ1cy5zdGVwID09PSAxKSB0aGlzLnNlbGVjdEFycm93KFJFTEFUSU9OU1tpXSk7XG4gICAgICAgICAgICBlbHNlIHRoaXMuc2VsZWN0V29yZChpKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIC8vIEwxL1IxIHN3aXRjaCBwYXJhbGxlbCBidXNcbiAgICAgIGlmIChqdXN0UHJlc3NlZCg0KSAmJiB0aGlzLmJ1c2VzLmxlbmd0aCA+IDEpIHtcbiAgICAgICAgdGhpcy5zd2l0Y2hCdXMoKHRoaXMuYWN0aXZlQnVzSW5kZXggLSAxICsgdGhpcy5idXNlcy5sZW5ndGgpICUgdGhpcy5idXNlcy5sZW5ndGgpO1xuICAgICAgfVxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDUpICYmIHRoaXMuYnVzZXMubGVuZ3RoID4gMSkge1xuICAgICAgICB0aGlzLnN3aXRjaEJ1cygodGhpcy5hY3RpdmVCdXNJbmRleCArIDEpICUgdGhpcy5idXNlcy5sZW5ndGgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gcHJlc3NlZDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0UnVuKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbFRpdGxlU2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIHRoaXMuZWxHYW1lT3ZlclNjcmVlbi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB0aGlzLmVsSHVkQmFyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmVsUGxheU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgdGhpcy5zcGF3blJvdW5kKDEpO1xuICAgIHRoaXMuYXVkaW8ucGxheVRhZ0NsaWNrKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0KCk7XG4gIH1cblxuICBwdWJsaWMgcGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHRoaXMuc3RlcEdhbWVwbGF5KGR0KTtcbiAgICAgIHRoaXMuc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5yb3VuZCA9IDE7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubWF4U3RyZWFrID0gMDtcbiAgICB0aGlzLnNvbHZlZENvdW50ID0gMDtcbiAgICB0aGlzLmphbVRpbWVyID0gMDtcbiAgICB0aGlzLmFkdmFuY2VEZWxheSA9IDA7XG4gICAgdGhpcy5kZWNrID0gdGhpcy5zaHVmZmxlQXJyYXkoWy4uLlFVRVNUSU9OX0JBTktdKTtcbiAgICB0aGlzLmRlY2tDdXJzb3IgPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TmV4dFF1ZXN0aW9uKCk6IFJlbGF5UXVlc3Rpb24ge1xuICAgIGlmICh0aGlzLmRlY2tDdXJzb3IgPj0gdGhpcy5kZWNrLmxlbmd0aCkge1xuICAgICAgdGhpcy5kZWNrID0gdGhpcy5zaHVmZmxlQXJyYXkoWy4uLlFVRVNUSU9OX0JBTktdKTtcbiAgICAgIHRoaXMuZGVja0N1cnNvciA9IDA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmRlY2tbdGhpcy5kZWNrQ3Vyc29yKytdO1xuICB9XG5cbiAgcHJpdmF0ZSBzaHVmZmxlQXJyYXk8VD4oYXJyOiBUW10pOiBUW10ge1xuICAgIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgICAgW2FycltpXSwgYXJyW2pdXSA9IFthcnJbal0sIGFycltpXV07XG4gICAgfVxuICAgIHJldHVybiBhcnI7XG4gIH1cblxuICBwcml2YXRlIGdldEJ1c0NvdW50Rm9yUm91bmQocm91bmQ6IG51bWJlcik6IG51bWJlciB7XG4gICAgaWYgKHJvdW5kID49IDcpIHJldHVybiAzOyAvLyBUcmktQnVzIE92ZXJkcml2ZVxuICAgIGlmIChyb3VuZCA+PSA0KSByZXR1cm4gMjsgLy8gRHVhbCBQYXJhbGxlbCBSZWxheVxuICAgIHJldHVybiAxOyAvLyBTaW5nbGUgUmVsYXlcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Sb3VuZChyb3VuZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZCA9IHJvdW5kO1xuICAgIGNvbnN0IHByZXZCdXNDb3VudCA9IHRoaXMuYnVzZXMubGVuZ3RoO1xuICAgIGNvbnN0IGJ1c0NvdW50ID0gdGhpcy5nZXRCdXNDb3VudEZvclJvdW5kKHJvdW5kKTtcbiAgICBjb25zdCBsYWJlbHMgPSBbJ0JVUyBBJywgJ0JVUyBCJywgJ0JVUyBDJ107XG5cbiAgICAvLyBTdGFiaWxpdHkgdGltZSBzY2FsZXMgZ2VuZXJvdXNseSBmb3IgcmVhZGluZyBTQVQvQUNUIHByb3NlIHdoaWxlIGtlZXBpbmcgdXJnZW5jeVxuICAgIGNvbnN0IGJhc2VTdGFiaWxpdHkgPSBidXNDb3VudCA9PT0gMSA/IDI2IDogYnVzQ291bnQgPT09IDIgPyA0MiA6IDU2O1xuXG4gICAgdGhpcy5idXNlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVzQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcSA9IHRoaXMuZHJhd05leHRRdWVzdGlvbigpO1xuICAgICAgY29uc3Qgc2h1ZmZsZWRDaG9pY2VzID0gdGhpcy5zaHVmZmxlQXJyYXkoWy4uLnEuY2hvaWNlc10pO1xuICAgICAgdGhpcy5idXNlcy5wdXNoKHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIGxhYmVsOiBsYWJlbHNbaV0sXG4gICAgICAgIHF1ZXN0aW9uOiBxLFxuICAgICAgICBzaHVmZmxlZENob2ljZXMsXG4gICAgICAgIHN0ZXA6IDEsXG4gICAgICAgIHRhZ2dlZFJlbGF0aW9uOiBudWxsLFxuICAgICAgICBlbGltaW5hdGVkSW5kaWNlczogW10sXG4gICAgICAgIHdyb25nUGlja2VkSW5kaWNlczogW10sXG4gICAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICAgIHN0YWJpbGl0eTogYmFzZVN0YWJpbGl0eSxcbiAgICAgICAgbWF4U3RhYmlsaXR5OiBiYXNlU3RhYmlsaXR5LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVCdXNJbmRleCA9IDA7XG4gICAgdGhpcy5hZHZhbmNlRGVsYXkgPSAwO1xuXG4gICAgaWYgKGJ1c0NvdW50ID4gcHJldkJ1c0NvdW50ICYmIHJvdW5kID4gMSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QnJhbmNoT3BlbigpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYnVzQ291bnQgPT09IDJcbiAgICAgICAgICA/ICdQQVJBTExFTCBCUkFOQ0ggT1BFTjogUm91dGUgQlVTIEEgJiBCVVMgQiBiZWZvcmUgc3RhYmlsaXR5IGRyYWlucyEnXG4gICAgICAgICAgOiAnVFJJLUJVUyBPVkVSRFJJVkU6IDMgcGFyYWxsZWwgbG9naWMgcmFpbHMgb25saW5lIScsXG4gICAgICAgICd0cmFwJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgJ1NURVAgMTogVGFnIHRoZSBsb2dpY2FsIHJlbGF0aW9uc2hpcCBhcnJvdyBiZXR3ZWVuIFNlbnRlbmNlIEEgYW5kIFNlbnRlbmNlIEIuJyxcbiAgICAgICAgJ25vcm1hbCdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jU2NlbmVTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlQnVzKCk6IEJ1c0NoYW5uZWwgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLmJ1c2VzW3RoaXMuYWN0aXZlQnVzSW5kZXhdO1xuICB9XG5cbiAgcHVibGljIHN3aXRjaEJ1cyhpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoaW5kZXggPCAwIHx8IGluZGV4ID49IHRoaXMuYnVzZXMubGVuZ3RoKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVCdXNJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuYXVkaW8ucGxheVRhZ0NsaWNrKCk7XG4gICAgdGhpcy5zeW5jU2NlbmVTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RBcnJvdyhyZWxhdGlvbjogUmVsYXRpb25UeXBlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hZHZhbmNlRGVsYXkgPiAwKSByZXR1cm47XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRBY3RpdmVCdXMoKTtcbiAgICBpZiAoIWJ1cyB8fCBidXMubG9ja2VkIHx8IGJ1cy5zdGVwICE9PSAxKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5qYW1UaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ1BJUEUgSkFNTUVEIEJZIFNUQVRJQyBTUEFSS1MgXHUyMDE0IEhPTEQgMSBTRUNPTkQhJywgJ3dhcm4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocmVsYXRpb24gPT09IGJ1cy5xdWVzdGlvbi5yZWxhdGlvbikge1xuICAgICAgLy8gQ29ycmVjdCBTdGVwIDE6IHJvdXRlIHBhY2tldHMgJiBlbGltaW5hdGUgc3lub255bS1wYWlyIHRyYXBzIVxuICAgICAgYnVzLnN0ZXAgPSAyO1xuICAgICAgYnVzLnRhZ2dlZFJlbGF0aW9uID0gcmVsYXRpb247XG4gICAgICBidXMuZWxpbWluYXRlZEluZGljZXMgPSBbXTtcbiAgICAgIGJ1cy5zaHVmZmxlZENob2ljZXMuZm9yRWFjaCgoY2hvaWNlOiBUcmFuc2l0aW9uQ2hvaWNlLCBpZHg6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAoY2hvaWNlLmlzU3lub255bVRyYXApIHtcbiAgICAgICAgICBidXMuZWxpbWluYXRlZEluZGljZXMucHVzaChpZHgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5hdWRpby5wbGF5VGFnQ2xpY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRyYXBaYXAoKTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlclRhZ1B1bHNlKHJlbGF0aW9uKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuXG4gICAgICB0aGlzLnNldEZlZWRiYWNrKGBcdTI2QTEgU1lOT05ZTSBUUkFQIFNIT1JURUQ6ICR7YnVzLnF1ZXN0aW9uLnRyYXBOb3RlfWAsICd0cmFwJyk7XG4gICAgICB0aGlzLnN5bmNTY2VuZVN0YXRlKCk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEluY29ycmVjdCBTdGVwIDE6IEdsaXRjaCBPdmVybG9hZCFcbiAgICAgIHRoaXMudHJpZ2dlckdsaXRjaFBlbmFsdHkoXG4gICAgICAgIGBHTElUQ0ggT1ZFUkxPQUQhIE5vdCAke1JFTEFUSU9OX01FVEFbcmVsYXRpb25dLmxhYmVsfSBcdTIwMTQgc3RhdGljIHNwYXJrcyBqYW1tZWQgdGhlIHJlbGF5IWBcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdFdvcmQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWR2YW5jZURlbGF5ID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QWN0aXZlQnVzKCk7XG4gICAgaWYgKCFidXMgfHwgYnVzLmxvY2tlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuamFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdQSVBFIEpBTU1FRCBCWSBTVEFUSUMgU1BBUktTIFx1MjAxNCBXQUlUIEZPUiBDTEVBUiEnLCAnd2FybicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE11c3QgY29tcGxldGUgU3RlcCAxIGZpcnN0XG4gICAgaWYgKGJ1cy5zdGVwID09PSAxKSB7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdUQUcgVEhFIExPR0lDIEFSUk9XIEZJUlNUIChTVEVQIDEpIFRPIFNIT1JULUNJUkNVSVQgVFJBUFMhJywgJ3dhcm4nKTtcbiAgICAgIHRoaXMucHVsc2VBcnJvd0hpbnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRhZ0NsaWNrKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGJ1cy5lbGltaW5hdGVkSW5kaWNlcy5pbmNsdWRlcyhpbmRleCkgfHwgYnVzLndyb25nUGlja2VkSW5kaWNlcy5pbmNsdWRlcyhpbmRleCkpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjaG9zZW4gPSBidXMuc2h1ZmZsZWRDaG9pY2VzW2luZGV4XTtcbiAgICBpZiAoIWNob3NlbikgcmV0dXJuO1xuXG4gICAgaWYgKGNob3Nlbi5pc0NvcnJlY3QpIHtcbiAgICAgIC8vIFBvd2VyIFN1cmdlIExvY2stSW4hXG4gICAgICBidXMubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGJ1cy5zdGFiaWxpdHkgPSBidXMubWF4U3RhYmlsaXR5O1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMubWF4U3RyZWFrID0gTWF0aC5tYXgodGhpcy5tYXhTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICAgIHRoaXMuc29sdmVkQ291bnQgKz0gMTtcblxuICAgICAgY29uc3QgbXVsdCA9IE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKHRoaXMuc3RyZWFrIC8gMikpO1xuICAgICAgY29uc3Qgc3BlZWRCb251cyA9IE1hdGgucm91bmQoKGJ1cy5zdGFiaWxpdHkgLyBidXMubWF4U3RhYmlsaXR5KSAqIDUwKTtcbiAgICAgIGNvbnN0IGJ1c0JvbnVzID0gdGhpcy5idXNlcy5sZW5ndGggKiA0MDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gKDEwMCArIHNwZWVkQm9udXMgKyBidXNCb251cykgKiBtdWx0O1xuICAgICAgdGhpcy5wZXJzaXN0QmVzdFNjb3JlKCk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1cmdlTG9jayh0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnNjZW5lLnRyaWdnZXJQb3dlclN1cmdlKGJ1cy5xdWVzdGlvbi5yZWxhdGlvbik7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsxNSwgMzAsIDE1XSk7XG5cbiAgICAgIHRoaXMuZmxhc2hCcmlkZ2VQYW5lbCgnc3VyZ2UnKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soYFx1MjcxMyBQT1dFUiBTVVJHRSBMT0NLRUQgXHUwMEI3ICR7YnVzLnF1ZXN0aW9uLmV4cGxhbmF0aW9ufWAsICdnb29kJyk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBwYXJhbGxlbCBidXMgaXMgc3RpbGwgb3BlblxuICAgICAgY29uc3QgbmV4dE9wZW4gPSB0aGlzLmJ1c2VzLmZpbmRJbmRleCgoYikgPT4gIWIubG9ja2VkKTtcbiAgICAgIGlmIChuZXh0T3BlbiAhPT0gLTEpIHtcbiAgICAgICAgLy8gUmVjaGFyZ2Ugb3BlbiBzaWJsaW5nIGJ1c2VzIHNsaWdodGx5IG9uIGxvY2staW5cbiAgICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVzZXMpIHtcbiAgICAgICAgICBpZiAoIWIubG9ja2VkKSB7XG4gICAgICAgICAgICBiLnN0YWJpbGl0eSA9IE1hdGgubWluKGIubWF4U3RhYmlsaXR5LCBiLnN0YWJpbGl0eSArIDQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICB0aGlzLmFjdGl2ZUJ1c0luZGV4ID0gbmV4dE9wZW47XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBBbGwgYnVzZXMgaW4gdGhpcyByb3VuZCBsb2NrZWQhIEJyaWVmIGJlYXQgYmVmb3JlIG5leHQgcm91bmRcbiAgICAgICAgdGhpcy5hZHZhbmNlRGVsYXkgPSAwLjg1O1xuICAgICAgfVxuXG4gICAgICB0aGlzLnN5bmNTY2VuZVN0YXRlKCk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJ1cy53cm9uZ1BpY2tlZEluZGljZXMucHVzaChpbmRleCk7XG4gICAgICB0aGlzLnRyaWdnZXJHbGl0Y2hQZW5hbHR5KFxuICAgICAgICBgR0xJVENIIE9WRVJMT0FEISBcIiR7Y2hvc2VuLndvcmR9XCIgYnJlYWtzIHRoZSAke1JFTEFUSU9OX01FVEFbYnVzLnF1ZXN0aW9uLnJlbGF0aW9uXS5sYWJlbH0gYnJpZGdlLmBcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2xpdGNoUGVuYWx0eShtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmphbVRpbWVyID0gMS4wNTtcblxuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QWN0aXZlQnVzKCk7XG4gICAgaWYgKGJ1cykge1xuICAgICAgYnVzLnN0YWJpbGl0eSA9IE1hdGgubWF4KDIsIGJ1cy5zdGFiaWxpdHkgLSA0LjUpO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheUdsaXRjaCgpO1xuICAgIHRoaXMuc2NlbmUudHJpZ2dlckdsaXRjaE92ZXJsb2FkKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigzNSk7XG4gICAgdGhpcy5mbGFzaEJyaWRnZVBhbmVsKCdnbGl0Y2gnKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKG1lc3NhZ2UsICd3YXJuJyk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignU0hJRUxEUyBERVBMRVRFRCBcdTAwQjcgR0xJVENIIE9WRVJMT0FEJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5wZXJzaXN0QmVzdFNjb3JlKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5R2FtZU92ZXIoKTtcblxuICAgIHRoaXMuZWxQbGF5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB0aGlzLmVsR2FtZU92ZXJTY3JlZW4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgdGhpcy5lbEdvUmVhc29uLnRleHRDb250ZW50ID0gcmVhc29uO1xuICAgIHRoaXMuZWxHb1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZWxHb0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5iZXN0U2NvcmUpO1xuICAgIHRoaXMuZWxHb1NvbHZlZC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNvbHZlZENvdW50KTtcbiAgICB0aGlzLmVsR29TdHJlYWsudGV4dENvbnRlbnQgPSBgeCR7TWF0aC5tYXgoMSwgdGhpcy5tYXhTdHJlYWspfWA7XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEdhbWVwbGF5KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuamFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmphbVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5qYW1UaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hZHZhbmNlRGVsYXkgPiAwKSB7XG4gICAgICB0aGlzLmFkdmFuY2VEZWxheSAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmFkdmFuY2VEZWxheSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25Sb3VuZCh0aGlzLnJvdW5kICsgMSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRHJhaW4gc3RhYmlsaXR5IG9uIHVubG9ja2VkIGJ1c2VzIChnZW50bGUgcGFjZSBzbyBwbGF5ZXJzIGNhbiByZWFkIGNhcmVmdWxseSlcbiAgICBjb25zdCBkcmFpblJhdGUgPSB0aGlzLmJ1c2VzLmxlbmd0aCA9PT0gMSA/IDEuMCA6IHRoaXMuYnVzZXMubGVuZ3RoID09PSAyID8gMC43MiA6IDAuNjI7XG4gICAgZm9yIChjb25zdCBidXMgb2YgdGhpcy5idXNlcykge1xuICAgICAgaWYgKGJ1cy5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgYnVzLnN0YWJpbGl0eSAtPSBkdCAqIGRyYWluUmF0ZTtcbiAgICAgIGlmIChidXMuc3RhYmlsaXR5IDw9IDApIHtcbiAgICAgICAgYnVzLnN0YWJpbGl0eSA9IDA7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKGAke2J1cy5sYWJlbH0gU1RBQklMSVRZIENPTExBUFNFRGApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVTdGFiaWxpdHlCYXJzKCk7XG4gIH1cblxuICBwcml2YXRlIGZsYXNoQnJpZGdlUGFuZWwoY2xzOiAnZ2xpdGNoJyB8ICdzdXJnZScpOiB2b2lkIHtcbiAgICB0aGlzLmVsQnJpZGdlUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnZ2xpdGNoJywgJ3N1cmdlJyk7XG4gICAgdm9pZCB0aGlzLmVsQnJpZGdlUGFuZWwub2Zmc2V0V2lkdGg7XG4gICAgdGhpcy5lbEJyaWRnZVBhbmVsLmNsYXNzTGlzdC5hZGQoY2xzKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmVsQnJpZGdlUGFuZWwuY2xhc3NMaXN0LnJlbW92ZShjbHMpO1xuICAgIH0sIDUyMCk7XG4gIH1cblxuICBwcml2YXRlIHB1bHNlQXJyb3dIaW50KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuYXJyb3dCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgncHVsc2UtaGludCcpO1xuICAgICAgdm9pZCBidG4ub2Zmc2V0V2lkdGg7XG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgncHVsc2UtaGludCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sodGV4dDogc3RyaW5nLCB0b25lOiAnbm9ybWFsJyB8ICd3YXJuJyB8ICd0cmFwJyB8ICdnb29kJyk6IHZvaWQge1xuICAgIHRoaXMuZWxGZWVkYmFja1RleHQudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZWxGZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd3YXJuJywgJ3RyYXAnLCAnZ29vZCcpO1xuICAgIGlmICh0b25lICE9PSAnbm9ybWFsJykge1xuICAgICAgdGhpcy5lbEZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQodG9uZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2NlbmVTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldEFjdGl2ZUJ1cygpO1xuICAgIHRoaXMuc2NlbmUuc2V0Q2lyY3VpdFN0YXRlKFxuICAgICAgYnVzPy50YWdnZWRSZWxhdGlvbiA/PyBudWxsLFxuICAgICAgdGhpcy5idXNlcy5sZW5ndGgsXG4gICAgICB0aGlzLmFjdGl2ZUJ1c0luZGV4LFxuICAgICAgdGhpcy5idXNlcy5tYXAoKGIpID0+IGIubG9ja2VkKVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVJKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG4gICAgdGhpcy5yZW5kZXJCdXNUYWJzKCk7XG4gICAgdGhpcy5yZW5kZXJTZW50ZW5jZUFuZENvbnRyb2xzKCk7XG4gICAgdGhpcy51cGRhdGVTdGFiaWxpdHlCYXJzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsSHVkUm91bmQudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5yb3VuZCk7XG4gICAgY29uc3QgYnVzQ291bnQgPSBNYXRoLm1heCgxLCB0aGlzLmJ1c2VzLmxlbmd0aCk7XG4gICAgdGhpcy5lbEh1ZEJ1c01vZGUudGV4dENvbnRlbnQgPVxuICAgICAgYnVzQ291bnQgPT09IDEgPyAnU0lOR0xFJyA6IGJ1c0NvdW50ID09PSAyID8gJ0RVQUwgXHUwMEQ3MicgOiAnVFJJLUJVUyBcdTAwRDczJztcbiAgICB0aGlzLmVsSHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgY29uc3QgbXVsdCA9IE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKHRoaXMuc3RyZWFrIC8gMikpO1xuICAgIHRoaXMuZWxIdWRTdHJlYWsudGV4dENvbnRlbnQgPSBgJHt0aGlzLnN0cmVha30gKFx1MDBENyR7bXVsdH0pYDtcblxuICAgIGNvbnN0IHBpcHMgPSB0aGlzLmVsSHVkU2hpZWxkcy5xdWVyeVNlbGVjdG9yQWxsKCcuc2hpZWxkLXBpcCcpO1xuICAgIHBpcHMuZm9yRWFjaCgocGlwLCBpZHgpID0+IHtcbiAgICAgIHBpcC5jbGFzc0xpc3QudG9nZ2xlKCdsb3N0JywgaWR4ID49IHRoaXMubGl2ZXMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCdXNUYWJzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJ1c2VzLmxlbmd0aCA8PSAxKSB7XG4gICAgICB0aGlzLmVsQnVzVGFicy5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmVsQnVzVGFicy5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmVsQnVzVGFicy5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5lbEJ1c1RhYnMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGJ1cyBvZiB0aGlzLmJ1c2VzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2J1cy10YWInO1xuICAgICAgaWYgKGJ1cy5pbmRleCA9PT0gdGhpcy5hY3RpdmVCdXNJbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgaWYgKGJ1cy5sb2NrZWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdsb2NrZWQnKTtcblxuICAgICAgY29uc3Qgc3RhdHVzVGV4dCA9IGJ1cy5sb2NrZWQgPyAnTE9DS0VEIFx1MjcxMycgOiBidXMuc3RlcCA9PT0gMiA/ICdTVEVQIDInIDogJ0xJVkUnO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoYnVzLnN0YWJpbGl0eSAvIGJ1cy5tYXhTdGFiaWxpdHkpICogMTAwKSk7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYnVzLXRhYi10b3BcIj5cbiAgICAgICAgICA8c3Bhbj4ke2J1cy5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4+JHtzdGF0dXNUZXh0fTwvc3Bhbj5cbiAgICAgICAgPC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImJ1cy1taW5pLWJhclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnVzLW1pbmktZmlsbFwiIGRhdGEtYnVzLWZpbGw9XCIke2J1cy5pbmRleH1cIiBzdHlsZT1cIndpZHRoOiAke3BjdH0lXCI+PC9zcGFuPlxuICAgICAgICA8L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3dpdGNoQnVzKGJ1cy5pbmRleCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxCdXNUYWJzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTZW50ZW5jZUFuZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QWN0aXZlQnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcblxuICAgIGNvbnN0IHEgPSBidXMucXVlc3Rpb247XG4gICAgbGV0IHNsb3RDbGFzcyA9ICdibGFuay1zbG90JztcbiAgICBsZXQgc2xvdENvbnRlbnQgPSAnX19fX19fJztcblxuICAgIGlmIChidXMubG9ja2VkKSB7XG4gICAgICBjb25zdCBjb3JyZWN0Q2hvaWNlID0gYnVzLnNodWZmbGVkQ2hvaWNlcy5maW5kKChjKSA9PiBjLmlzQ29ycmVjdCk7XG4gICAgICBzbG90Q2xhc3MgKz0gJyBsb2NrZWQnO1xuICAgICAgc2xvdENvbnRlbnQgPSBgJHtjb3JyZWN0Q2hvaWNlPy53b3JkID8/ICcnfSxgO1xuICAgIH0gZWxzZSBpZiAoYnVzLnRhZ2dlZFJlbGF0aW9uKSB7XG4gICAgICBjb25zdCBtZXRhID0gUkVMQVRJT05fTUVUQVtidXMudGFnZ2VkUmVsYXRpb25dO1xuICAgICAgc2xvdENsYXNzICs9IGAgdGFnZ2VkLSR7YnVzLnRhZ2dlZFJlbGF0aW9ufWA7XG4gICAgICBzbG90Q29udGVudCA9IGAke21ldGEuZ2x5cGh9ICR7bWV0YS5sYWJlbH0gXHUwMEI3IF9fX19fX2A7XG4gICAgfVxuXG4gICAgdGhpcy5lbFNlbnRlbmNlRGlzcGxheS5pbm5lckhUTUwgPSBgJHtxLnNlbnRlbmNlQX0gPHNwYW4gY2xhc3M9XCIke3Nsb3RDbGFzc31cIj4ke3Nsb3RDb250ZW50fTwvc3Bhbj4gJHtxLnNlbnRlbmNlQn1gO1xuICAgIHRoaXMuZWxTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBidXMubG9ja2VkID8gJ0xPQ0tFRCcgOiBgU1RFUCAke2J1cy5zdGVwfSAvIDJgO1xuXG4gICAgLy8gQXJyb3cgYnV0dG9ucyAoU3RlcCAxKVxuICAgIHRoaXMuZWxBcnJvd1N0YXR1c0hpbnQudGV4dENvbnRlbnQgPVxuICAgICAgYnVzLnN0ZXAgPT09IDEgPyAnU0VMRUNUIExPR0lDIERJUkVDVElPTicgOiBgTE9DS0VEOiAke1JFTEFUSU9OX01FVEFbYnVzLnRhZ2dlZFJlbGF0aW9uIV0ubGFiZWx9YDtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuYXJyb3dCdXR0b25zKSB7XG4gICAgICBjb25zdCByZWwgPSBidG4uZGF0YXNldC5yZWwgYXMgUmVsYXRpb25UeXBlO1xuICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJywgJ2RpbW1lZCcsICdwdWxzZS1oaW50Jyk7XG4gICAgICBpZiAoYnVzLnN0ZXAgPT09IDIgfHwgYnVzLmxvY2tlZCkge1xuICAgICAgICBpZiAocmVsID09PSBidXMudGFnZ2VkUmVsYXRpb24pIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnZGltbWVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXb3JkIGNvbm5lY3RvciBub2RlcyAoU3RlcCAyKVxuICAgIHRoaXMuZWxXb3JkU3RhdHVzSGludC50ZXh0Q29udGVudCA9XG4gICAgICBidXMuc3RlcCA9PT0gMVxuICAgICAgICA/ICdUQUcgQVJST1cgRklSU1QnXG4gICAgICAgIDogYnVzLmxvY2tlZFxuICAgICAgICAgID8gJ0NPTk5FQ1RJT04gTE9DS0VEJ1xuICAgICAgICAgIDogJ1NFTEVDVCBVTklRVUUgTUFUQ0gnO1xuXG4gICAgdGhpcy53b3JkQnV0dG9ucy5mb3JFYWNoKChidG4sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY2hvaWNlID0gYnVzLnNodWZmbGVkQ2hvaWNlc1tpZHhdO1xuICAgICAgY29uc3QgbGFiZWxFbCA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcud29yZC1sYWJlbCcpO1xuICAgICAgY29uc3QgdGFnRWwgPSBidG4ucXVlcnlTZWxlY3RvcignLndvcmQtdGFnJyk7XG4gICAgICBpZiAoIWNob2ljZSB8fCAhbGFiZWxFbCB8fCAhdGFnRWwpIHJldHVybjtcblxuICAgICAgbGFiZWxFbC50ZXh0Q29udGVudCA9IGNob2ljZS53b3JkO1xuICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoXG4gICAgICAgICdzdGVwMS1sb2NrZWQnLFxuICAgICAgICAncmVhZHknLFxuICAgICAgICAndHJhcC1lbGltaW5hdGVkJyxcbiAgICAgICAgJ3dyb25nLXBpY2tlZCcsXG4gICAgICAgICdjb3JyZWN0LWxvY2tlZCdcbiAgICAgICk7XG4gICAgICBidG4uZGlzYWJsZWQgPSBmYWxzZTtcblxuICAgICAgaWYgKGJ1cy5zdGVwID09PSAxKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzdGVwMS1sb2NrZWQnKTtcbiAgICAgICAgdGFnRWwudGV4dENvbnRlbnQgPSAnU1RFUCAxIEZJUlNUJztcbiAgICAgIH0gZWxzZSBpZiAoYnVzLmxvY2tlZCAmJiBjaG9pY2UuaXNDb3JyZWN0KSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0LWxvY2tlZCcpO1xuICAgICAgICB0YWdFbC50ZXh0Q29udGVudCA9ICdMT0NLRUQgXHUyNzEzJztcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoYnVzLmVsaW1pbmF0ZWRJbmRpY2VzLmluY2x1ZGVzKGlkeCkpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3RyYXAtZWxpbWluYXRlZCcpO1xuICAgICAgICB0YWdFbC50ZXh0Q29udGVudCA9ICdcdTI2QTEgU1lOT05ZTSBUUkFQJztcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoYnVzLndyb25nUGlja2VkSW5kaWNlcy5pbmNsdWRlcyhpZHgpKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZy1waWNrZWQnKTtcbiAgICAgICAgdGFnRWwudGV4dENvbnRlbnQgPSAnR0xJVENIRUQnO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3JlYWR5Jyk7XG4gICAgICAgIHRhZ0VsLnRleHRDb250ZW50ID0gJ0xPQ0sgSU4nO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdGFiaWxpdHlCYXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QWN0aXZlQnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChidXMuc3RhYmlsaXR5IC8gYnVzLm1heFN0YWJpbGl0eSkgKiAxMDApKTtcbiAgICB0aGlzLmVsSHVkU3RhYmlsaXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmVsSHVkU3RhYmlsaXR5RmlsbC5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgcGN0IDwgMzApO1xuXG4gICAgLy8gVXBkYXRlIG1pbmkgYmFycyBvbiBwYXJhbGxlbCB0YWJzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVzZXMpIHtcbiAgICAgIGNvbnN0IGZpbGwgPSB0aGlzLmVsQnVzVGFicy5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtYnVzLWZpbGw9XCIke2IuaW5kZXh9XCJdYCk7XG4gICAgICBpZiAoZmlsbCkge1xuICAgICAgICBjb25zdCBicGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoYi5zdGFiaWxpdHkgLyBiLm1heFN0YWJpbGl0eSkgKiAxMDApKTtcbiAgICAgICAgZmlsbC5zdHlsZS53aWR0aCA9IGAke2JwY3R9JWA7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0QWN0aXZlQnVzKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIG1heFN0cmVhazogdGhpcy5tYXhTdHJlYWssXG4gICAgICBzb2x2ZWRDb3VudDogdGhpcy5zb2x2ZWRDb3VudCxcbiAgICAgIGFjdGl2ZUJ1c0luZGV4OiB0aGlzLmFjdGl2ZUJ1c0luZGV4LFxuICAgICAgYnVzQ291bnQ6IHRoaXMuYnVzZXMubGVuZ3RoLFxuICAgICAgc3RlcDogYnVzPy5zdGVwID8/IDEsXG4gICAgICBzdGFiaWxpdHk6IGJ1cyA/IE1hdGgucm91bmQoKGJ1cy5zdGFiaWxpdHkgLyBidXMubWF4U3RhYmlsaXR5KSAqIDEwMCkgOiAxMDAsXG4gICAgICBqYW1UaW1lcjogTnVtYmVyKHRoaXMuamFtVGltZXIudG9GaXhlZCgyKSksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2hpZWxkczogdGhpcy5saXZlcyxcbiAgICAgICAgY29tYm86IHRoaXMuc3RyZWFrLFxuICAgICAgICBhY3RpdmVSZWxhdGlvbjogYnVzPy50YWdnZWRSZWxhdGlvbiA/PyBudWxsLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBSRUxBVElPTl9NRVRBLCBSZWxhdGlvblR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBFbmVyZ3lQYWNrZXQge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYnJhbmNoSW5kZXg6IG51bWJlcjsgLy8gLTEgPSBpbnB1dCB0cnVuaywgMC4uMyA9IHJlbGF0aW9uIGJyYW5jaFxuICB0OiBudW1iZXI7IC8vIDAuLjEgcHJvZ3Jlc3MgYWxvbmcgcG9seWxpbmVcbiAgc3BlZWQ6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEdsaXRjaFNwYXJrRW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2hvY2t3YXZlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmNvbnN0IFJFTEFUSU9OUzogUmVsYXRpb25UeXBlW10gPSBbJ2NvbnRpbnVlJywgJ2NvbnRyYXN0JywgJ2NhdXNlJywgJ2V4YW1wbGUnXTtcblxuZXhwb3J0IGNsYXNzIENpcmN1aXRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlPzogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcGlwZUdyYXBoaWNzPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3M/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBjZW50ZXJIdWI/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYnJhbmNoTm9kZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgcGFja2V0czogRW5lcmd5UGFja2V0W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IEdsaXRjaFNwYXJrRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVzOiBTaG9ja3dhdmVSaW5nW10gPSBbXTtcblxuICBwcml2YXRlIGFjdGl2ZVJlbGF0aW9uOiBSZWxhdGlvblR5cGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsb2NrZWRGbGFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsb2NrZWRDb2xvciA9IDB4MjJmZmE4O1xuICBwcml2YXRlIGphbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBidXNDb3VudCA9IDE7XG4gIHByaXZhdGUgYnVzTG9ja2VkU3RhdGVzOiBib29sZWFuW10gPSBbZmFsc2VdO1xuICBwcml2YXRlIGFjdGl2ZUJ1c0luZGV4ID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgaW4gdmlld3BvcnQgcGl4ZWxzXG4gIHByaXZhdGUgY3ggPSA2NDA7XG4gIHByaXZhdGUgY3kgPSAzNjA7XG4gIHByaXZhdGUgdHJ1bmtQYXRoOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10gPSBbXTtcbiAgcHJpdmF0ZSBicmFuY2hQYXRoczogUGhhc2VyLk1hdGguVmVjdG9yMltdW10gPSBbW10sIFtdLCBbXSwgW11dO1xuXG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NpcmN1aXRTY2VuZScgfSk7XG4gIH1cblxuICBzZXRPblJlYWR5KGNiOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2sgPSBjYjtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXJjdWl0X2JvYXJkJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jaXJjdWl0X2JvYXJkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVsYXlfbm9kZScsICdhc3NldHMvc3ByaXRlcy9yZWxheV9ub2RlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5lcmd5X2NvcmUnLCAnYXNzZXRzL3Nwcml0ZXMvZW5lcmd5X2NvcmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnbGl0Y2hfc3BhcmsnLCAnYXNzZXRzL3Nwcml0ZXMvZ2xpdGNoX3NwYXJrLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGFja2V0cyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5icmFuY2hOb2RlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlUmVsYXRpb24gPSBudWxsO1xuICAgIHRoaXMubG9ja2VkRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5qYW1UaW1lciA9IDA7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSh3IC8gMiwgaCAvIDIsIHcsIGgsICdjaXJjdWl0X2JvYXJkJyk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0QWxwaGEoMC44Nik7XG5cbiAgICB0aGlzLnBpcGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMuY2VudGVySHViID0gdGhpcy5hZGQuaW1hZ2UodyAvIDIsIGggLyAyLCAncmVsYXlfbm9kZScpLnNldERlcHRoKDQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBub2RlID0gdGhpcy5hZGQuaW1hZ2UodyAvIDIsIGggLyAyLCAncmVsYXlfbm9kZScpLnNldERlcHRoKDQpO1xuICAgICAgbm9kZS5zZXRUaW50KFJFTEFUSU9OX01FVEFbUkVMQVRJT05TW2ldXS5jb2xvck51bSk7XG4gICAgICB0aGlzLmJyYW5jaE5vZGVzLnB1c2gobm9kZSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gcG9vbCBvZiBhbmltYXRlZCBlbmVyZ3kgcGFja2V0c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYnJhbmNoSW5kZXggPSBpIDwgNCA/IC0xIDogKGkgLSA0KSAlIDQ7XG4gICAgICBjb25zdCBjb2xvciA9XG4gICAgICAgIGJyYW5jaEluZGV4ID09PSAtMSA/IDB4MDBmMGZmIDogUkVMQVRJT05fTUVUQVtSRUxBVElPTlNbYnJhbmNoSW5kZXhdXS5jb2xvck51bTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh3IC8gMiwgaCAvIDIsICdlbmVyZ3lfY29yZScpXG4gICAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldFRpbnQoY29sb3IpO1xuICAgICAgdGhpcy5wYWNrZXRzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGJyYW5jaEluZGV4LFxuICAgICAgICB0OiAoaSAqIDAuMjMpICUgMSxcbiAgICAgICAgc3BlZWQ6IDAuNDIgKyAoaSAlIDMpICogMC4wOCxcbiAgICAgICAgY29sb3IsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dEJvYXJkKHcsIGgpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLm9uUmVhZHlDYWxsYmFjaykge1xuICAgICAgdGhpcy5vblJlYWR5Q2FsbGJhY2soKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0Qm9hcmQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEJvYXJkKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnVGlsZSB8fCAhdGhpcy5jZW50ZXJIdWIpIHJldHVybjtcbiAgICB0aGlzLmJnVGlsZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgY2lyY3VpdCBodWIgY2xlYW5seSBpbiB0aGUgb3BlbiBiYW5kIGJldHdlZW4gdG9wIGJyaWRnZSBwYW5lbCBhbmQgYm90dG9tIGNvbnRyb2xzXG4gICAgdGhpcy5jeCA9IHcgLyAyO1xuICAgIHRoaXMuY3kgPSBoICogMC41MDtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuICAgIGNvbnN0IGh1YlNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAobWluRGltIC8gMTg1MCwgMC4yMiwgMC4zOCk7XG4gICAgY29uc3Qgbm9kZVNjYWxlID0gaHViU2NhbGUgKiAwLjY4O1xuXG4gICAgdGhpcy5jZW50ZXJIdWIuc2V0UG9zaXRpb24odGhpcy5jeCwgdGhpcy5jeSkuc2V0U2NhbGUoaHViU2NhbGUpO1xuXG4gICAgLy8gSW5wdXQgdHJ1bmsgZnJvbSB0b3AgY2VudGVyIGRvd24gaW50byBodWJcbiAgICBjb25zdCB0b3BZID0gTWF0aC5tYXgoNDAsIGggKiAwLjIwKTtcbiAgICB0aGlzLnRydW5rUGF0aCA9IFtcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHRoaXMuY3gsIHRvcFkpLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIodGhpcy5jeCwgdGhpcy5jeSksXG4gICAgXTtcblxuICAgIC8vIDQgZGlyZWN0aW9uYWwgYnJhbmNoIHBhdGhzIGZhbm5pbmcgb3V0d2FyZCBjbGVhbmx5IHRvIDQgbm9kZSBwb3NpdGlvbnNcbiAgICBjb25zdCBzcHJlYWRYID0gTWF0aC5taW4odyAqIDAuMzgsIDM5MCk7XG4gICAgY29uc3QgYnJhbmNoWSA9IE1hdGgubWluKGggKiAwLjY2LCB0aGlzLmN5ICsgTWF0aC5tYXgoNjYsIGggKiAwLjE0KSk7XG4gICAgY29uc3Qgb2Zmc2V0cyA9IFstMS4wLCAtMC4zNCwgMC4zNCwgMS4wXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5jeCArIG9mZnNldHNbaV0gKiBzcHJlYWRYO1xuICAgICAgY29uc3QgbWlkWSA9IHRoaXMuY3kgKyAoYnJhbmNoWSAtIHRoaXMuY3kpICogMC40NTtcbiAgICAgIGNvbnN0IGtuZWVYID0gdGhpcy5jeCArIG9mZnNldHNbaV0gKiBzcHJlYWRYICogMC41NTtcblxuICAgICAgdGhpcy5icmFuY2hQYXRoc1tpXSA9IFtcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIodGhpcy5jeCwgdGhpcy5jeSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGtuZWVYLCBtaWRZKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIodGFyZ2V0WCwgbWlkWSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHRhcmdldFgsIGJyYW5jaFkpLFxuICAgICAgXTtcblxuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuYnJhbmNoTm9kZXNbaV07XG4gICAgICBpZiAobm9kZSkge1xuICAgICAgICBub2RlLnNldFBvc2l0aW9uKHRhcmdldFgsIGJyYW5jaFkpLnNldFNjYWxlKG5vZGVTY2FsZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcGFja2V0U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyAzNjAwLCAwLjEwLCAwLjE4KTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYWNrZXRzKSB7XG4gICAgICBwLnNwcml0ZS5zZXRTY2FsZShwYWNrZXRTY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldENpcmN1aXRTdGF0ZShcbiAgICBhY3RpdmVSZWxhdGlvbjogUmVsYXRpb25UeXBlIHwgbnVsbCxcbiAgICBidXNDb3VudDogbnVtYmVyLFxuICAgIGFjdGl2ZUJ1c0luZGV4OiBudW1iZXIsXG4gICAgYnVzTG9ja2VkU3RhdGVzOiBib29sZWFuW11cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVSZWxhdGlvbiA9IGFjdGl2ZVJlbGF0aW9uO1xuICAgIHRoaXMuYnVzQ291bnQgPSBidXNDb3VudDtcbiAgICB0aGlzLmFjdGl2ZUJ1c0luZGV4ID0gYWN0aXZlQnVzSW5kZXg7XG4gICAgdGhpcy5idXNMb2NrZWRTdGF0ZXMgPSBbLi4uYnVzTG9ja2VkU3RhdGVzXTtcblxuICAgIGlmICh0aGlzLmNlbnRlckh1Yikge1xuICAgICAgaWYgKGFjdGl2ZVJlbGF0aW9uKSB7XG4gICAgICAgIHRoaXMuY2VudGVySHViLnNldFRpbnQoUkVMQVRJT05fTUVUQVthY3RpdmVSZWxhdGlvbl0uY29sb3JOdW0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jZW50ZXJIdWIuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJUYWdQdWxzZShyZWxhdGlvbjogUmVsYXRpb25UeXBlKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3IgPSBSRUxBVElPTl9NRVRBW3JlbGF0aW9uXS5jb2xvck51bTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4OiB0aGlzLmN4LFxuICAgICAgeTogdGhpcy5jeSxcbiAgICAgIHJhZGl1czogMjAsXG4gICAgICBtYXhSYWRpdXM6IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KSAqIDAuMjgsXG4gICAgICBjb2xvcixcbiAgICAgIGFscGhhOiAwLjksXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclBvd2VyU3VyZ2UocmVsYXRpb246IFJlbGF0aW9uVHlwZSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yID0gUkVMQVRJT05fTUVUQVtyZWxhdGlvbl0uY29sb3JOdW07XG4gICAgdGhpcy5sb2NrZWRDb2xvciA9IGNvbG9yO1xuICAgIHRoaXMubG9ja2VkRmxhc2hUaW1lciA9IDAuNjU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTkwLCAwLjAwNTUpO1xuXG4gICAgLy8gRG91YmxlIGV4cGFuZGluZyBuZW9uIHNob2Nrd2F2ZVxuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKFxuICAgICAge1xuICAgICAgICB4OiB0aGlzLmN4LFxuICAgICAgICB5OiB0aGlzLmN5LFxuICAgICAgICByYWRpdXM6IDE2LFxuICAgICAgICBtYXhSYWRpdXM6IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KSAqIDAuNDUsXG4gICAgICAgIGNvbG9yOiAweDIyZmZhOCxcbiAgICAgICAgYWxwaGE6IDEuMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHg6IHRoaXMuY3gsXG4gICAgICAgIHk6IHRoaXMuY3ksXG4gICAgICAgIHJhZGl1czogOCxcbiAgICAgICAgbWF4UmFkaXVzOiBNYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCkgKiAwLjMyLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIH1cbiAgICApO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJHbGl0Y2hPdmVybG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmphbVRpbWVyID0gMS4wNTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4NSk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3Qgc3BhcmtTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcsIGgpIC8gMjYwMCwgMC4xNiwgMC4yOCk7XG5cbiAgICAvLyBTcGF3biA1IGJvdW5jaW5nIHN0YXRpYyBzcGFya3MgYWNyb3NzIHRoZSBjaXJjdWl0IHBpcGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyA1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSAyMjAgKyBNYXRoLnJhbmRvbSgpICogMTYwO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHRoaXMuY3gsIHRoaXMuY3ksICdnbGl0Y2hfc3BhcmsnKVxuICAgICAgICAuc2V0RGVwdGgoOSlcbiAgICAgICAgLnNldFNjYWxlKHNwYXJrU2NhbGUpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IDEuMTUsXG4gICAgICAgIG1heExpZmU6IDEuMTUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSAtPSBkdCAqIDEyO1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDQ7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubG9ja2VkRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMubG9ja2VkRmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubG9ja2VkRmxhc2hUaW1lciAtIGR0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuamFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmphbVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5qYW1UaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jZW50ZXJIdWIpIHtcbiAgICAgIHRoaXMuY2VudGVySHViLnJvdGF0aW9uICs9IGR0ICogKHRoaXMuamFtVGltZXIgPiAwID8gLTEuOCA6IDAuMzUpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYWNrZXRzIGFsb25nIHBpcGVzXG4gICAgY29uc3QgYWN0aXZlQnJhbmNoSWR4ID0gdGhpcy5hY3RpdmVSZWxhdGlvbiA/IFJFTEFUSU9OUy5pbmRleE9mKHRoaXMuYWN0aXZlUmVsYXRpb24pIDogLTE7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFja2V0cykge1xuICAgICAgY29uc3QgaXNCcmFuY2hBY3RpdmUgPVxuICAgICAgICBwLmJyYW5jaEluZGV4ID09PSAtMSB8fFxuICAgICAgICBhY3RpdmVCcmFuY2hJZHggPT09IC0xIHx8XG4gICAgICAgIHAuYnJhbmNoSW5kZXggPT09IGFjdGl2ZUJyYW5jaElkeDtcblxuICAgICAgY29uc3Qgc3BlZWRNdWx0ID1cbiAgICAgICAgdGhpcy5qYW1UaW1lciA+IDBcbiAgICAgICAgICA/IDAuMjVcbiAgICAgICAgICA6IHRoaXMubG9ja2VkRmxhc2hUaW1lciA+IDBcbiAgICAgICAgICAgID8gMi4yXG4gICAgICAgICAgICA6IHAuYnJhbmNoSW5kZXggPT09IGFjdGl2ZUJyYW5jaElkeFxuICAgICAgICAgICAgICA/IDEuNzVcbiAgICAgICAgICAgICAgOiAxLjA7XG5cbiAgICAgIHAudCA9IChwLnQgKyBkdCAqIHAuc3BlZWQgKiBzcGVlZE11bHQpICUgMTtcbiAgICAgIGNvbnN0IHBhdGggPSBwLmJyYW5jaEluZGV4ID09PSAtMSA/IHRoaXMudHJ1bmtQYXRoIDogdGhpcy5icmFuY2hQYXRoc1twLmJyYW5jaEluZGV4XTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuc2FtcGxlUGF0aChwYXRoLCBwLnQpO1xuICAgICAgcC5zcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHAuc3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMi40O1xuICAgICAgcC5zcHJpdGUuc2V0QWxwaGEoaXNCcmFuY2hBY3RpdmUgPyAwLjk1IDogMC4xNik7XG4gICAgICBpZiAodGhpcy5qYW1UaW1lciA+IDApIHtcbiAgICAgICAgcC5zcHJpdGUuc2V0VGludCgweGZmMzg1NSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubG9ja2VkRmxhc2hUaW1lciA+IDApIHtcbiAgICAgICAgcC5zcHJpdGUuc2V0VGludCgweDIyZmZhOCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLnNwcml0ZS5zZXRUaW50KHAuY29sb3IpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBib3VuY2luZyBnbGl0Y2ggc3BhcmtzXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IG1pblkgPSBoICogMC4yMjtcbiAgICBjb25zdCBtYXhZID0gaCAqIDAuNzI7XG4gICAgY29uc3QgbWluWCA9IE1hdGgubWF4KDMwLCB3ICogMC4wOCk7XG4gICAgY29uc3QgbWF4WCA9IE1hdGgubWluKHcgLSAzMCwgdyAqIDAuOTIpO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy5zcHJpdGUueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnNwcml0ZS55ICs9IHMudnkgKiBkdDtcbiAgICAgIGlmIChzLnNwcml0ZS54IDwgbWluWCB8fCBzLnNwcml0ZS54ID4gbWF4WCkge1xuICAgICAgICBzLnZ4ID0gLXMudng7XG4gICAgICAgIHMuc3ByaXRlLnggPSBQaGFzZXIuTWF0aC5DbGFtcChzLnNwcml0ZS54LCBtaW5YLCBtYXhYKTtcbiAgICAgIH1cbiAgICAgIGlmIChzLnNwcml0ZS55IDwgbWluWSB8fCBzLnNwcml0ZS55ID4gbWF4WSkge1xuICAgICAgICBzLnZ5ID0gLXMudnk7XG4gICAgICAgIHMuc3ByaXRlLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChzLnNwcml0ZS55LCBtaW5ZLCBtYXhZKTtcbiAgICAgIH1cbiAgICAgIHMuc3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMTE7XG4gICAgICBzLnNwcml0ZS5zZXRBbHBoYShQaGFzZXIuTWF0aC5DbGFtcChzLmxpZmUgLyBzLm1heExpZmUsIDAsIDEpKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc2hvY2t3YXZlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgc3cucmFkaXVzICs9IGR0ICogNDIwO1xuICAgICAgc3cuYWxwaGEgLT0gZHQgKiAxLjY7XG4gICAgICBpZiAoc3cuYWxwaGEgPD0gMCB8fCBzdy5yYWRpdXMgPj0gc3cubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3UGlwZXNBbmRGeCgpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHNhbXBsZVBhdGgocG9pbnRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10sIHQ6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgaWYgKHBvaW50cy5sZW5ndGggPT09IDApIHJldHVybiB7IHg6IHRoaXMuY3gsIHk6IHRoaXMuY3kgfTtcbiAgICBpZiAocG9pbnRzLmxlbmd0aCA9PT0gMSkgcmV0dXJuIHsgeDogcG9pbnRzWzBdLngsIHk6IHBvaW50c1swXS55IH07XG5cbiAgICBsZXQgdG90YWxMZW4gPSAwO1xuICAgIGNvbnN0IHNlZ0xlbnM6IG51bWJlcltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb2ludHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBsZW4gPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgICBwb2ludHNbaV0ueCxcbiAgICAgICAgcG9pbnRzW2ldLnksXG4gICAgICAgIHBvaW50c1tpICsgMV0ueCxcbiAgICAgICAgcG9pbnRzW2kgKyAxXS55XG4gICAgICApO1xuICAgICAgc2VnTGVucy5wdXNoKGxlbik7XG4gICAgICB0b3RhbExlbiArPSBsZW47XG4gICAgfVxuXG4gICAgaWYgKHRvdGFsTGVuIDw9IDAuMDAxKSByZXR1cm4geyB4OiBwb2ludHNbMF0ueCwgeTogcG9pbnRzWzBdLnkgfTtcbiAgICBsZXQgZGlzdCA9IHQgKiB0b3RhbExlbjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ0xlbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChkaXN0IDw9IHNlZ0xlbnNbaV0gfHwgaSA9PT0gc2VnTGVucy5sZW5ndGggLSAxKSB7XG4gICAgICAgIGNvbnN0IGxvY2FsVCA9IHNlZ0xlbnNbaV0gPiAwID8gZGlzdCAvIHNlZ0xlbnNbaV0gOiAwO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHg6IFBoYXNlci5NYXRoLkxpbmVhcihwb2ludHNbaV0ueCwgcG9pbnRzW2kgKyAxXS54LCBsb2NhbFQpLFxuICAgICAgICAgIHk6IFBoYXNlci5NYXRoLkxpbmVhcihwb2ludHNbaV0ueSwgcG9pbnRzW2kgKyAxXS55LCBsb2NhbFQpLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgZGlzdCAtPSBzZWdMZW5zW2ldO1xuICAgIH1cbiAgICByZXR1cm4geyB4OiBwb2ludHNbcG9pbnRzLmxlbmd0aCAtIDFdLngsIHk6IHBvaW50c1twb2ludHMubGVuZ3RoIC0gMV0ueSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UG9seWxpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQaXBlc0FuZEZ4KCk6IHZvaWQge1xuICAgIGNvbnN0IHBnID0gdGhpcy5waXBlR3JhcGhpY3M7XG4gICAgY29uc3QgZmcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgaWYgKCFwZyB8fCAhZmcpIHJldHVybjtcblxuICAgIHBnLmNsZWFyKCk7XG4gICAgZmcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHB1bHNlID0gMC42NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuNSkgKiAwLjI7XG4gICAgY29uc3QgYWN0aXZlQnJhbmNoSWR4ID0gdGhpcy5hY3RpdmVSZWxhdGlvbiA/IFJFTEFUSU9OUy5pbmRleE9mKHRoaXMuYWN0aXZlUmVsYXRpb24pIDogLTE7XG5cbiAgICAvLyBJbnB1dCB0cnVuayBwaXBlXG4gICAgY29uc3QgdHJ1bmtDb2xvciA9XG4gICAgICB0aGlzLmphbVRpbWVyID4gMFxuICAgICAgICA/IDB4ZmYzODU1XG4gICAgICAgIDogdGhpcy5sb2NrZWRGbGFzaFRpbWVyID4gMFxuICAgICAgICAgID8gMHgyMmZmYThcbiAgICAgICAgICA6IGFjdGl2ZUJyYW5jaElkeCA+PSAwXG4gICAgICAgICAgICA/IFJFTEFUSU9OX01FVEFbUkVMQVRJT05TW2FjdGl2ZUJyYW5jaElkeF1dLmNvbG9yTnVtXG4gICAgICAgICAgICA6IDB4MDBmMGZmO1xuXG4gICAgdGhpcy5kcmF3UG9seWxpbmUocGcsIHRoaXMudHJ1bmtQYXRoLCAxMiwgdHJ1bmtDb2xvciwgMC4xNiAqIHB1bHNlKTtcbiAgICB0aGlzLmRyYXdQb2x5bGluZShwZywgdGhpcy50cnVua1BhdGgsIDQsIHRydW5rQ29sb3IsIDAuODUpO1xuXG4gICAgLy8gNCBEaXJlY3Rpb25hbCBsb2dpYyBicmFuY2ggcGlwZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgcmVsID0gUkVMQVRJT05TW2ldO1xuICAgICAgY29uc3QgYmFzZUNvbG9yID1cbiAgICAgICAgdGhpcy5qYW1UaW1lciA+IDBcbiAgICAgICAgICA/IDB4ZmYzODU1XG4gICAgICAgICAgOiB0aGlzLmxvY2tlZEZsYXNoVGltZXIgPiAwICYmIGkgPT09IGFjdGl2ZUJyYW5jaElkeFxuICAgICAgICAgICAgPyAweDIyZmZhOFxuICAgICAgICAgICAgOiBSRUxBVElPTl9NRVRBW3JlbF0uY29sb3JOdW07XG5cbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gYWN0aXZlQnJhbmNoSWR4ID09PSAtMSB8fCBhY3RpdmVCcmFuY2hJZHggPT09IGk7XG4gICAgICBjb25zdCBnbG93QWxwaGEgPSBhY3RpdmVCcmFuY2hJZHggPT09IGkgPyAwLjMyICogcHVsc2UgOiBpc0FjdGl2ZSA/IDAuMTQgOiAwLjA0O1xuICAgICAgY29uc3QgY29yZUFscGhhID0gYWN0aXZlQnJhbmNoSWR4ID09PSBpID8gMC45NiA6IGlzQWN0aXZlID8gMC41NSA6IDAuMTY7XG5cbiAgICAgIHRoaXMuZHJhd1BvbHlsaW5lKHBnLCB0aGlzLmJyYW5jaFBhdGhzW2ldLCAxMSwgYmFzZUNvbG9yLCBnbG93QWxwaGEpO1xuICAgICAgdGhpcy5kcmF3UG9seWxpbmUocGcsIHRoaXMuYnJhbmNoUGF0aHNbaV0sIDMuNSwgYmFzZUNvbG9yLCBjb3JlQWxwaGEpO1xuXG4gICAgICBjb25zdCBub2RlID0gdGhpcy5icmFuY2hOb2Rlc1tpXTtcbiAgICAgIGlmIChub2RlKSB7XG4gICAgICAgIG5vZGUuc2V0QWxwaGEoYWN0aXZlQnJhbmNoSWR4ID09PSBpID8gMS4wIDogaXNBY3RpdmUgPyAwLjgyIDogMC4zKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQYXJhbGxlbCBidXMgc2lkZS1yYWlscyB3aGVuIDIgb3IgMyBwYXJhbGxlbCBicmFuY2hlcyBhcmUgb3BlblxuICAgIGlmICh0aGlzLmJ1c0NvdW50ID4gMSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgICBjb25zdCByYWlsVG9wID0gaCAqIDAuMjQ7XG4gICAgICBjb25zdCByYWlsQm90ID0gaCAqIDAuNjg7XG4gICAgICBmb3IgKGxldCBiID0gMDsgYiA8IHRoaXMuYnVzQ291bnQ7IGIrKykge1xuICAgICAgICBjb25zdCBzaWRlWCA9IGIgPT09IDAgPyBNYXRoLm1heCgyNCwgdyAqIDAuMDQ1KSA6IGIgPT09IDEgPyBNYXRoLm1pbih3IC0gMjQsIHcgKiAwLjk1NSkgOiBNYXRoLm1heCg0NiwgdyAqIDAuMDgpO1xuICAgICAgICBjb25zdCBpc0xvY2tlZCA9IHRoaXMuYnVzTG9ja2VkU3RhdGVzW2JdID09PSB0cnVlO1xuICAgICAgICBjb25zdCBpc0N1cnJlbnQgPSBiID09PSB0aGlzLmFjdGl2ZUJ1c0luZGV4O1xuICAgICAgICBjb25zdCByYWlsQ29sb3IgPSBpc0xvY2tlZCA/IDB4MjJmZmE4IDogaXNDdXJyZW50ID8gMHgwMGYwZmYgOiAweDNiODJmNjtcbiAgICAgICAgY29uc3QgcmFpbFB0cyA9IFtcbiAgICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihzaWRlWCwgcmFpbFRvcCksXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoc2lkZVgsIHJhaWxCb3QpLFxuICAgICAgICBdO1xuICAgICAgICB0aGlzLmRyYXdQb2x5bGluZShwZywgcmFpbFB0cywgaXNDdXJyZW50ID8gMTAgOiA2LCByYWlsQ29sb3IsIGlzQ3VycmVudCA/IDAuMjggOiAwLjE0KTtcbiAgICAgICAgdGhpcy5kcmF3UG9seWxpbmUocGcsIHJhaWxQdHMsIDMsIHJhaWxDb2xvciwgaXNMb2NrZWQgPyAwLjk1IDogaXNDdXJyZW50ID8gMC45IDogMC40NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2hvY2t3YXZlIHJpbmdzXG4gICAgZm9yIChjb25zdCBzdyBvZiB0aGlzLnNob2Nrd2F2ZXMpIHtcbiAgICAgIGZnLmxpbmVTdHlsZSgzLjUsIHN3LmNvbG9yLCBNYXRoLm1heCgwLCBzdy5hbHBoYSkpO1xuICAgICAgZmcuc3Ryb2tlQ2lyY2xlKHN3LngsIHN3LnksIHN3LnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gR2xpdGNoIGphbSBoYXphcmQgcmluZyBhcm91bmQgaHViXG4gICAgaWYgKHRoaXMuamFtVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBmbGlja2VyID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNDUpID4gMCA/IDAuODUgOiAwLjM1O1xuICAgICAgZmcubGluZVN0eWxlKDMsIDB4ZmYzODU1LCBmbGlja2VyKTtcbiAgICAgIGZnLnN0cm9rZUNpcmNsZSh0aGlzLmN4LCB0aGlzLmN5LCA0NCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDI4KSAqIDUpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxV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Q3hCO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsTUFBTTtBQUNqQixhQUFLLEtBQUssTUFBTTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsbUJBQVcsT0FBTztBQUNsQixhQUFLLEtBQUssS0FBSztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsTUFBTTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVcsUUFBUTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxZQUFZLFVBQVU7QUFDcEIsbUJBQVcsWUFBWSxRQUFRO0FBQUEsTUFDakM7QUFBQSxNQUNBLFdBQVcsT0FBTztBQUNoQixtQkFBVyxXQUFXLEtBQUs7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsVUFBVSxPQUFPO0FBQ2YsbUJBQVcsVUFBVSxLQUFLO0FBQUEsTUFDNUI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJSRUxBVElPTlMiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
