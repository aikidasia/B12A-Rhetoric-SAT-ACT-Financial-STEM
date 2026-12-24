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
  var StudioAudio = class {
    audio;
    bgmStarted = false;
    bgmLoaded = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.72,
        muteStorageKey: "syntax-sculptor-muted"
      });
    }
    async init() {
      const res = await this.audio.load({
        bgm: "assets/audio/studio_bgm.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 400 });
      }
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    /** Crisp letterpress block snap on placement or swap */
    playSnap(pitchFactor = 1) {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(290 * pitchFactor, now);
      osc.frequency.exponentialRampToValueAtTime(115 * pitchFactor, now + 0.055);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.07);
      const click = ctx.createOscillator();
      const clickGain = ctx.createGain();
      click.type = "sine";
      click.frequency.setValueAtTime(1450 * pitchFactor, now);
      click.frequency.exponentialRampToValueAtTime(520, now + 0.018);
      clickGain.gain.setValueAtTime(0.11, now);
      clickGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.022);
      click.connect(clickGain);
      clickGain.connect(dest);
      click.start(now);
      click.stop(now + 0.025);
    }
    /** Soft paper lift / typewriter tick */
    playPick() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(410, now + 0.035);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.04);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.045);
    }
    /** Warm harmonic editorial chord on Climax Focus Zoom */
    playClimax() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const freqs = [293.66, 369.99, 440, 554.37, 659.25];
      freqs.forEach((freq, idx) => {
        const start = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-4, start);
        gain.gain.linearRampToValueAtTime(0.13, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(8e-4, start + 0.95);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 1);
      });
    }
    /** Gentle low double wood-tone on rhythm flaw */
    playFlaw() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      [220, 185].forEach((freq, idx) => {
        const start = now + idx * 0.095;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.92, start + 0.14);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.16);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + 0.17);
      });
    }
    /** Crisp escapement tick for final 10s of Deadline Rush */
    playTick(urgent = false) {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(urgent ? 1120 : 840, now);
      gain.gain.setValueAtTime(urgent ? 0.1 : 0.06, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.025);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.03);
    }
  };

  // src/dispatches.ts
  var DISPATCHES = [
    {
      id: "spore-whale",
      number: 1,
      title: "The Bioluminescent Spore-Whale",
      location: "PELAGIS IX \xB7 DEEP METHANE SEA",
      targetStyle: "periodic",
      targetLabel: "PERIODIC",
      targetGoal: "Build Suspense",
      brief: "Withhold the MAIN CLAUSE until the very last slot so modifiers build rising suspense before breaking on the climax.",
      climaxWord: "surfaced",
      rushSeconds: 45,
      clauses: [
        {
          id: "sw-m1",
          text: "beneath the violet methane clouds of Pelagis IX",
          role: "MODIFIER",
          subtag: "SETTING",
          weight: 0.42,
          idealIndex: 0
        },
        {
          id: "sw-m2",
          text: "trailing ribbons of luminous amber kelp",
          role: "MODIFIER",
          subtag: "IMAGERY",
          weight: 0.6,
          idealIndex: 1
        },
        {
          id: "sw-m3",
          text: "without a single ripple breaking the dark tide",
          role: "MODIFIER",
          subtag: "TENSION",
          weight: 0.78,
          idealIndex: 2
        },
        {
          id: "sw-main",
          text: "the blind spore-whale surfaced",
          role: "MAIN CLAUSE",
          subtag: "CLIMAX",
          weight: 1,
          climaxWord: "surfaced",
          idealIndex: 3
        }
      ],
      initialOrder: ["sw-main", "sw-m2", "sw-m1", "sw-m3"]
    },
    {
      id: "clockwork-vael",
      number: 2,
      title: "The Clockwork Ruins of Vael",
      location: "VAEL CITADEL \xB7 HIGH ASTROLABE",
      targetStyle: "cumulative",
      targetLabel: "CUMULATIVE",
      targetGoal: "Flowing Momentum",
      brief: "Lead with the MAIN CLAUSE upfront, then layer trailing modifiers that unspool the scene in a rolling, effortless rhythm.",
      climaxWord: "awake",
      rushSeconds: 45,
      clauses: [
        {
          id: "cv-main",
          text: "the brass observatory groaned awake",
          role: "MAIN CLAUSE",
          subtag: "ANCHOR",
          weight: 0.96,
          climaxWord: "awake",
          idealIndex: 0
        },
        {
          id: "cv-m1",
          text: "shedding centuries of gilded rust",
          role: "MODIFIER",
          subtag: "DETAIL",
          weight: 0.78,
          idealIndex: 1
        },
        {
          id: "cv-m2",
          text: "spinning its fractured astrolabe rings",
          role: "MODIFIER",
          subtag: "MOTION",
          weight: 0.74,
          idealIndex: 2
        },
        {
          id: "cv-m3",
          text: "whispering forgotten star-charts across the valley",
          role: "MODIFIER",
          subtag: "ECHO",
          weight: 0.68,
          idealIndex: 3
        }
      ],
      initialOrder: ["cv-m2", "cv-m3", "cv-main", "cv-m1"]
    },
    {
      id: "gravity-bazaar",
      number: 3,
      title: "The Gravity-Inverted Bazaar",
      location: "AEROS ARCH \xB7 SKY-MARKET",
      targetStyle: "antithetical",
      targetLabel: "ANTITHETICAL",
      targetGoal: "Sharp Contrast",
      brief: "Mirror two parallel halves across the contrast pivot so sky-merchants and stone-walkers strike with balanced twin peaks.",
      climaxWord: "dust",
      rushSeconds: 50,
      clauses: [
        {
          id: "gb-a1",
          text: "high among the drifting spires",
          role: "MODIFIER",
          subtag: "HALF A",
          weight: 0.54,
          idealIndex: 0,
          half: "A"
        },
        {
          id: "gb-a2",
          text: "sky-merchants barter in bottled thunder",
          role: "THESIS",
          subtag: "PEAK A",
          weight: 0.9,
          idealIndex: 1,
          half: "A"
        },
        {
          id: "gb-p",
          text: "whereas deep beneath the inverted arches",
          role: "PIVOT",
          subtag: "CONTRAST",
          weight: 0.45,
          idealIndex: 2,
          half: "PIVOT"
        },
        {
          id: "gb-b2",
          text: "stone-walkers bargain in silent dust",
          role: "ANTITHESIS",
          subtag: "PEAK B",
          weight: 0.98,
          climaxWord: "dust",
          idealIndex: 3,
          half: "B"
        }
      ],
      initialOrder: ["gb-p", "gb-b2", "gb-a1", "gb-a2"]
    },
    {
      id: "obsidian-monolith",
      number: 4,
      title: "The Whispering Obsidian Monolith",
      location: "SECTOR 4 \xB7 GLASS CANYON",
      targetStyle: "periodic",
      targetLabel: "PERIODIC",
      targetGoal: "Delayed Reveal",
      brief: "Stack three ominous sensory clauses first and lock the MAIN CLAUSE at the very end for maximum dramatic shock.",
      climaxWord: "names",
      rushSeconds: 45,
      clauses: [
        {
          id: "om-m1",
          text: "though our compass needles spun like frantic moths",
          role: "MODIFIER",
          subtag: "OMEN",
          weight: 0.46,
          idealIndex: 0
        },
        {
          id: "om-m2",
          text: "while hoarfrost webbed across every thermal visor",
          role: "MODIFIER",
          subtag: "CHILL",
          weight: 0.64,
          idealIndex: 1
        },
        {
          id: "om-m3",
          text: "just as the canyon wind fell dead",
          role: "MODIFIER",
          subtag: "HUSH",
          weight: 0.8,
          idealIndex: 2
        },
        {
          id: "om-main",
          text: "the obsidian monolith spoke our names",
          role: "MAIN CLAUSE",
          subtag: "CLIMAX",
          weight: 1,
          climaxWord: "names",
          idealIndex: 3
        }
      ],
      initialOrder: ["om-m3", "om-main", "om-m1", "om-m2"]
    },
    {
      id: "glass-moths",
      number: 5,
      title: "The Glass-Winged Moth Fleet",
      location: "CANOPY DELTA \xB7 MIDNIGHT GORGE",
      targetStyle: "cumulative",
      targetLabel: "CUMULATIVE",
      targetGoal: "Accelerating Tempo",
      brief: "Strike immediately with the MAIN CLAUSE, then cascade three kinetic participle phrases that widen the panorama.",
      climaxWord: "flare",
      rushSeconds: 45,
      clauses: [
        {
          id: "gm-main",
          text: "the surveyor fired the silver flare",
          role: "MAIN CLAUSE",
          subtag: "ANCHOR",
          weight: 0.95,
          climaxWord: "flare",
          idealIndex: 0
        },
        {
          id: "gm-m1",
          text: "startling a thousand glass-winged moths from the boughs",
          role: "MODIFIER",
          subtag: "BURST",
          weight: 0.8,
          idealIndex: 1
        },
        {
          id: "gm-m2",
          text: "turning the midnight gorge into a storm of prisms",
          role: "MODIFIER",
          subtag: "SWEEP",
          weight: 0.76,
          idealIndex: 2
        },
        {
          id: "gm-m3",
          text: "scattering emerald sparks across the expedition ledger",
          role: "MODIFIER",
          subtag: "TRAIL",
          weight: 0.7,
          idealIndex: 3
        }
      ],
      initialOrder: ["gm-m1", "gm-m3", "gm-m2", "gm-main"]
    },
    {
      id: "chrono-tide",
      number: 6,
      title: "The Chrono-Tide Archipelago",
      location: "TEMPORAL REEF \xB7 MERIDIAN 12",
      targetStyle: "antithetical",
      targetLabel: "ANTITHETICAL",
      targetGoal: "Mirrored Symmetry",
      brief: "Pair the eastern reef with its rapid bloom, then pivot to the western shoal so time\u2019s paradox rings in crisp symmetry.",
      climaxWord: "centuries",
      rushSeconds: 50,
      clauses: [
        {
          id: "ct-a1",
          text: "along the eastern reef",
          role: "MODIFIER",
          subtag: "HALF A",
          weight: 0.52,
          idealIndex: 0,
          half: "A"
        },
        {
          id: "ct-a2",
          text: "orchards bloom and wither in a single breath",
          role: "THESIS",
          subtag: "PEAK A",
          weight: 0.9,
          idealIndex: 1,
          half: "A"
        },
        {
          id: "ct-p",
          text: "yet upon the western shoal",
          role: "PIVOT",
          subtag: "CONTRAST",
          weight: 0.44,
          idealIndex: 2,
          half: "PIVOT"
        },
        {
          id: "ct-b2",
          text: "shipwrecks linger untouched for silent centuries",
          role: "ANTITHESIS",
          subtag: "PEAK B",
          weight: 0.98,
          climaxWord: "centuries",
          idealIndex: 3,
          half: "B"
        }
      ],
      initialOrder: ["ct-a2", "ct-p", "ct-a1", "ct-b2"]
    },
    {
      id: "fungal-cathedral",
      number: 7,
      title: "The Fungal Cathedral of Myra",
      location: "UNDER-MYRA \xB7 SPORE NAVE",
      targetStyle: "periodic",
      targetLabel: "PERIODIC",
      targetGoal: "Crescendo Suspense",
      brief: "A five-clause masterwork: thread four escalating spatial modifiers before unleashing the MAIN CLAUSE on the final beat.",
      climaxWord: "pulsed",
      rushSeconds: 55,
      clauses: [
        {
          id: "fc-m1",
          text: "past the singing amber arches",
          role: "MODIFIER",
          subtag: "ENTRY",
          weight: 0.36,
          idealIndex: 0
        },
        {
          id: "fc-m2",
          text: "through a slow snowfall of gold-veined spores",
          role: "MODIFIER",
          subtag: "DRIFT",
          weight: 0.52,
          idealIndex: 1
        },
        {
          id: "fc-m3",
          text: "beyond the sleeping lantern-beetles",
          role: "MODIFIER",
          subtag: "DEPTH",
          weight: 0.68,
          idealIndex: 2
        },
        {
          id: "fc-m4",
          text: "with every expedition torch guttering low",
          role: "MODIFIER",
          subtag: "BRINK",
          weight: 0.84,
          idealIndex: 3
        },
        {
          id: "fc-main",
          text: "the hollow crown finally pulsed",
          role: "MAIN CLAUSE",
          subtag: "CLIMAX",
          weight: 1,
          climaxWord: "pulsed",
          idealIndex: 4
        }
      ],
      initialOrder: ["fc-m2", "fc-main", "fc-m4", "fc-m1", "fc-m3"]
    },
    {
      id: "ember-leviathan",
      number: 8,
      title: "The Ember-Forged Leviathan",
      location: "CALDERA PRIME \xB7 ASH RIM",
      targetStyle: "cumulative",
      targetLabel: "CUMULATIVE",
      targetGoal: "Sweeping Panorama",
      brief: "Open with commanding authority in the MAIN CLAUSE, then let four vivid modifiers roll outward across the caldera.",
      climaxWord: "caldera",
      rushSeconds: 55,
      clauses: [
        {
          id: "el-main",
          text: "the ember-forged leviathan rose from the caldera",
          role: "MAIN CLAUSE",
          subtag: "ANCHOR",
          weight: 0.96,
          climaxWord: "caldera",
          idealIndex: 0
        },
        {
          id: "el-m1",
          text: "trailing curtains of molten basalt",
          role: "MODIFIER",
          subtag: "FIRE",
          weight: 0.82,
          idealIndex: 1
        },
        {
          id: "el-m2",
          text: "ringing like a struck cathedral bell",
          role: "MODIFIER",
          subtag: "SOUND",
          weight: 0.78,
          idealIndex: 2
        },
        {
          id: "el-m3",
          text: "veiling the twin moons in copper ash",
          role: "MODIFIER",
          subtag: "SKY",
          weight: 0.74,
          idealIndex: 3
        },
        {
          id: "el-m4",
          text: "carving a glowing trench toward the sea",
          role: "MODIFIER",
          subtag: "WAKE",
          weight: 0.7,
          idealIndex: 4
        }
      ],
      initialOrder: ["el-m3", "el-m1", "el-main", "el-m4", "el-m2"]
    }
  ];

  // src/evaluator.ts
  function targetCurveForStyle(style, count) {
    if (count <= 1) return [0.9];
    const curve = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      if (style === "periodic") {
        curve.push(0.32 + 0.68 * Math.pow(t, 1.55));
      } else if (style === "cumulative") {
        if (i === 0) {
          curve.push(0.95);
        } else {
          const wave = Math.sin(t * Math.PI * 1.5) * 0.05;
          curve.push(Math.max(0.62, 0.82 - t * 0.14 + wave));
        }
      } else {
        if (count === 4) {
          const template = [0.52, 0.9, 0.42, 0.96];
          curve.push(template[i]);
        } else {
          const halfPeak = Math.abs(Math.sin(t * Math.PI * 2)) * 0.5 + 0.42;
          curve.push(halfPeak);
        }
      }
    }
    return curve;
  }
  function assembleSentence(blocks) {
    const present = blocks.filter((b) => b !== null);
    if (present.length === 0) return "";
    const parts = [];
    for (let i = 0; i < present.length; i++) {
      const block = present[i];
      let text = block.text.trim();
      if (i === 0 && text.length > 0) {
        text = text.charAt(0).toUpperCase() + text.slice(1);
      }
      if (i > 0) {
        const prev = present[i - 1];
        const useSemicolon = block.role === "PIVOT" && (prev.role === "THESIS" || prev.role === "MAIN CLAUSE") && block.text.startsWith("yet ");
        parts.push(useSemicolon ? `; ${text}` : `, ${text}`);
      } else {
        parts.push(text);
      }
    }
    return `${parts.join("")}.`;
  }
  function evaluateArrangement(dispatch, placedIds) {
    const count = dispatch.clauses.length;
    const byId = new Map(
      dispatch.clauses.map((c) => [c.id, c])
    );
    const blocks = [];
    for (let i = 0; i < count; i++) {
      const id = placedIds[i] ?? null;
      blocks.push(id ? byId.get(id) ?? null : null);
    }
    const targetCurve = targetCurveForStyle(dispatch.targetStyle, count);
    const placedCount = blocks.filter((b) => b !== null).length;
    const isComplete = placedCount === count;
    const flawSlots = /* @__PURE__ */ new Set();
    const attentions = new Array(count).fill(0.14);
    for (let i = 0; i < count; i++) {
      const b = blocks[i];
      if (!b) {
        attentions[i] = 0.12;
        continue;
      }
      const t = count > 1 ? i / (count - 1) : 1;
      if (b.role === "MAIN CLAUSE") {
        if (dispatch.targetStyle === "periodic") {
          attentions[i] = i === count - 1 ? 0.98 : 0.78 - t * 0.12;
        } else {
          attentions[i] = i === 0 ? 0.96 : 0.72;
        }
      } else if (b.role === "THESIS") {
        attentions[i] = i === 1 ? 0.9 : 0.74;
      } else if (b.role === "ANTITHESIS") {
        attentions[i] = i === count - 1 ? 0.97 : 0.76;
      } else if (b.role === "PIVOT") {
        attentions[i] = 0.42;
      } else {
        if (dispatch.targetStyle === "periodic") {
          const mainIdx = blocks.findIndex((x) => x?.role === "MAIN CLAUSE");
          if (mainIdx !== -1 && mainIdx < i) {
            attentions[i] = Math.max(0.28, 0.56 - (i - mainIdx) * 0.11);
          } else {
            attentions[i] = 0.34 + 0.48 * t;
          }
        } else if (dispatch.targetStyle === "cumulative") {
          const mainIdx = blocks.findIndex((x) => x?.role === "MAIN CLAUSE");
          if (mainIdx === 0) {
            attentions[i] = Math.max(0.64, 0.82 - t * 0.14);
          } else if (mainIdx === -1 || i < mainIdx) {
            attentions[i] = 0.38 + i * 0.06;
          } else {
            attentions[i] = 0.58;
          }
        } else {
          attentions[i] = i === 0 ? 0.52 : 0.44;
        }
      }
    }
    let structureScore = 0;
    let rhythmScore = 0;
    let headline = "Draft in Progress";
    let feedback = `Place all ${count} clause blocks onto the workbench track.`;
    let isSuccess = false;
    if (placedCount === 0) {
      headline = "Blank Proof Sheet";
      feedback = dispatch.brief;
    } else if (dispatch.targetStyle === "periodic") {
      const mainIdx = blocks.findIndex((b) => b?.role === "MAIN CLAUSE");
      if (mainIdx === -1) {
        structureScore = Math.round(placedCount / count * 45);
        rhythmScore = 50;
        headline = "Missing Climax Clause";
        feedback = "Place the MAIN CLAUSE in the final slot to complete the periodic suspense arc.";
      } else if (mainIdx !== count - 1) {
        flawSlots.add(mainIdx);
        for (let j = mainIdx + 1; j < count; j++) {
          if (blocks[j]) flawSlots.add(j);
        }
        structureScore = 38;
        rhythmScore = 44;
        headline = "Suspense Broken Early";
        feedback = "Main clause arrived too early! Move the MAIN CLAUSE to the final slot so modifiers build tension first.";
      } else {
        structureScore = isComplete ? 100 : Math.round(55 + placedCount / count * 35);
        let orderMatches = 0;
        for (let i = 0; i < count - 1; i++) {
          const b = blocks[i];
          if (b && b.idealIndex === i) orderMatches++;
        }
        const orderBonus = Math.round(orderMatches / (count - 1) * 12);
        rhythmScore = isComplete ? 88 + orderBonus : 72;
        if (isComplete) {
          isSuccess = true;
          headline = "Masterful Periodic Crescendo";
          feedback = orderMatches === count - 1 ? "Flawless rising cadence! Every modifier tightens the tension until the final climax word." : "Strong periodic suspense! Withholding the main clause until the end delivers a crisp climax.";
        } else {
          headline = "Climax Anchored \u2014 Add Modifiers";
          feedback = "Your MAIN CLAUSE is locked at the end. Fill the preceding slots to build suspense.";
        }
      }
    } else if (dispatch.targetStyle === "cumulative") {
      const mainIdx = blocks.findIndex((b) => b?.role === "MAIN CLAUSE");
      if (mainIdx === -1) {
        structureScore = Math.round(placedCount / count * 45);
        rhythmScore = 48;
        headline = "Missing Opening Anchor";
        feedback = "Place the MAIN CLAUSE in Slot 1 to launch the sentence with immediate momentum.";
      } else if (mainIdx !== 0) {
        flawSlots.add(mainIdx);
        if (blocks[0]) flawSlots.add(0);
        structureScore = 40;
        rhythmScore = 46;
        headline = "Opening Stalled";
        feedback = "The main clause is delayed! Move the MAIN CLAUSE to Slot 1 so trailing modifiers can flow behind it.";
      } else {
        structureScore = isComplete ? 100 : Math.round(55 + placedCount / count * 35);
        let orderMatches = 0;
        for (let i = 1; i < count; i++) {
          const b = blocks[i];
          if (b && b.idealIndex === i) orderMatches++;
        }
        const orderBonus = Math.round(orderMatches / (count - 1) * 12);
        rhythmScore = isComplete ? 88 + orderBonus : 74;
        if (isComplete) {
          isSuccess = true;
          headline = "Effortless Cumulative Flow";
          feedback = orderMatches === count - 1 ? "Silky momentum! The opening anchor lands immediately and each trailing modifier deepens the scene." : "Great cumulative rhythm! Leading with the main clause gives the trailing details strong forward pull.";
        } else {
          headline = "Anchor Set \u2014 Layer Modifiers";
          feedback = "Great start! Add the remaining trailing modifiers to sustain the rolling rhythm.";
        }
      }
    } else {
      const pivotIdx = blocks.findIndex((b) => b?.role === "PIVOT");
      const thesisIdx = blocks.findIndex((b) => b?.role === "THESIS");
      const antiIdx = blocks.findIndex((b) => b?.role === "ANTITHESIS");
      const modIdx = blocks.findIndex((b) => b?.role === "MODIFIER");
      let correctSlots = 0;
      if (modIdx === 0) correctSlots++;
      else if (modIdx !== -1) flawSlots.add(modIdx);
      if (thesisIdx === 1) correctSlots++;
      else if (thesisIdx !== -1) flawSlots.add(thesisIdx);
      if (pivotIdx === 2) correctSlots++;
      else if (pivotIdx !== -1) flawSlots.add(pivotIdx);
      if (antiIdx === 3) correctSlots++;
      else if (antiIdx !== -1) flawSlots.add(antiIdx);
      if (!isComplete) {
        structureScore = Math.round(correctSlots / count * 75);
        rhythmScore = Math.round(40 + correctSlots / count * 40);
        headline = "Balancing the Halves";
        feedback = "Build Half A (Setting + Thesis), place the Contrast Pivot in Slot 3, then finish with the Antithesis.";
      } else if (correctSlots === count) {
        isSuccess = true;
        structureScore = 100;
        rhythmScore = 98;
        headline = "Razor-Sharp Antithesis";
        feedback = "Symmetrical perfection! Twin attention peaks mirror across the contrast pivot with crisp balance.";
      } else {
        structureScore = Math.round(correctSlots / count * 70);
        rhythmScore = Math.round(35 + correctSlots / count * 45);
        if (pivotIdx !== 2) {
          headline = "Off-Center Contrast Pivot";
          feedback = "Place the CONTRAST PIVOT in Slot 3 so it cleanly divides the opening thesis from the closing antithesis.";
        } else if (thesisIdx !== 1 || antiIdx !== 3) {
          headline = "Unbalanced Parallel Clauses";
          feedback = "Mirror the two claims: pair Half A setting + Thesis before the pivot, and place the Antithesis in the final slot.";
        } else {
          headline = "Clunky Parallel Rhythm";
          feedback = "Check the pairing of each setting with its matching claim so the two halves mirror cleanly.";
        }
      }
    }
    const score = Math.min(
      100,
      Math.round(structureScore * 0.6 + rhythmScore * 0.4)
    );
    let peakSlotIndex = 0;
    let peakVal = -1;
    for (let i = 0; i < count; i++) {
      if (blocks[i] && attentions[i] > peakVal) {
        peakVal = attentions[i];
        peakSlotIndex = i;
      }
    }
    const points = [];
    for (let i = 0; i < count; i++) {
      const b = blocks[i];
      points.push({
        slotIndex: i,
        clauseId: b ? b.id : null,
        label: b ? b.subtag : `SLOT ${i + 1}`,
        role: b ? b.role : null,
        attention: attentions[i],
        targetAttention: targetCurve[i],
        isPeak: b !== null && i === peakSlotIndex,
        isFlaw: flawSlots.has(i)
      });
    }
    const peakBlock = blocks[peakSlotIndex];
    const peakLabel = peakBlock ? peakBlock.climaxWord ? `Peak: "${peakBlock.climaxWord}"` : `Peak: Slot ${peakSlotIndex + 1} (${peakBlock.subtag})` : "Awaiting Clauses";
    return {
      isComplete,
      isSuccess,
      score,
      structureScore,
      rhythmScore,
      peakSlotIndex,
      peakLabel,
      headline,
      feedback,
      flawSlots: Array.from(flawSlots),
      points,
      assembledSentence: assembleSentence(blocks),
      climaxWord: dispatch.climaxWord
    };
  }

  // src/heatmapCanvas.ts
  var HeatmapRenderer = class {
    canvas;
    ctx;
    width = 1;
    height = 1;
    dpr = 1;
    displayedHeights = [];
    targetPoints = [];
    time = 0;
    isSuccess = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for heatmap canvas");
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(120, Math.round(rect.width || 600));
      this.height = Math.max(88, Math.round(rect.height || 124));
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setEvaluation(evalResult) {
      this.targetPoints = evalResult.points;
      this.isSuccess = evalResult.isSuccess;
      while (this.displayedHeights.length < evalResult.points.length) {
        this.displayedHeights.push(0.12);
      }
      if (this.displayedHeights.length > evalResult.points.length) {
        this.displayedHeights.length = evalResult.points.length;
      }
    }
    update(dt) {
      this.time += dt;
      const rate = Math.min(1, dt * 11);
      for (let i = 0; i < this.targetPoints.length; i++) {
        const target = this.targetPoints[i].attention;
        this.displayedHeights[i] += (target - this.displayedHeights[i]) * rate;
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const pts = this.targetPoints;
      const n = pts.length;
      ctx.clearRect(0, 0, w, h);
      if (n === 0) return;
      const padLeft = 18;
      const padRight = 18;
      const padTop = 22;
      const padBottom = 24;
      const plotW = Math.max(40, w - padLeft - padRight);
      const plotH = Math.max(36, h - padTop - padBottom);
      const baselineY = padTop + plotH;
      ctx.strokeStyle = "rgba(28, 27, 25, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const frac of [0.25, 0.5, 0.75, 1]) {
        const y = baselineY - plotH * frac + 0.5;
        ctx.moveTo(padLeft, y);
        ctx.lineTo(w - padRight, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(28, 27, 25, 0.25)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(padLeft, baselineY + 0.5);
      ctx.lineTo(w - padRight, baselineY + 0.5);
      ctx.stroke();
      const slotStep = plotW / n;
      const centers = [];
      for (let i = 0; i < n; i++) {
        const cx = padLeft + slotStep * (i + 0.5);
        const val = this.displayedHeights[i] ?? 0.12;
        const y = baselineY - val * plotH;
        const targetY = baselineY - pts[i].targetAttention * plotH;
        centers.push({ x: cx, y, targetY });
      }
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(28, 27, 25, 0.28)";
      ctx.lineWidth = 1.5;
      this.traceSmoothCurve(
        ctx,
        centers.map((c) => ({ x: c.x, y: c.targetY }))
      );
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        const val = this.displayedHeights[i] ?? 0.12;
        const barH = Math.max(4, val * plotH);
        const barW = Math.min(72, slotStep * 0.54);
        const x = centers[i].x - barW * 0.5;
        const y = baselineY - barH;
        if (!p.clauseId) {
          ctx.fillStyle = "rgba(28, 27, 25, 0.06)";
          ctx.fillRect(x, baselineY - 8, barW, 8);
        } else if (p.isFlaw) {
          const pulse = 0.78 + Math.sin(this.time * 6) * 0.16;
          const grad = ctx.createLinearGradient(x, y, x, baselineY);
          grad.addColorStop(0, `rgba(196, 54, 42, ${pulse})`);
          grad.addColorStop(1, "rgba(196, 54, 42, 0.18)");
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, barW, barH);
          ctx.fillStyle = "#B82E22";
          ctx.fillRect(x, y, barW, 3);
        } else {
          const grad = ctx.createLinearGradient(x, y, x, baselineY);
          if (p.isPeak) {
            grad.addColorStop(0, this.isSuccess ? "#C84B31" : "#D96B27");
            grad.addColorStop(0.5, "#E6A63E");
            grad.addColorStop(1, "rgba(230, 166, 62, 0.16)");
          } else {
            grad.addColorStop(0, "#DF9332");
            grad.addColorStop(0.65, "rgba(230, 166, 62, 0.45)");
            grad.addColorStop(1, "rgba(230, 166, 62, 0.1)");
          }
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, barW, barH);
          ctx.fillStyle = p.isPeak ? "#C84B31" : "#C97B24";
          ctx.fillRect(x, y, barW, 3);
        }
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = p.isFlaw ? "#B82E22" : p.clauseId ? "#3F3B34" : "rgba(28, 27, 25, 0.38)";
        ctx.fillText(p.label, centers[i].x, h - 7);
      }
      if (centers.length >= 2) {
        ctx.save();
        this.traceSmoothCurve(
          ctx,
          centers.map((c) => ({ x: c.x, y: c.y }))
        );
        ctx.strokeStyle = this.isSuccess ? "#C84B31" : "#B8621B";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        if (!p.clauseId) continue;
        const { x, y } = centers[i];
        if (p.isPeak && !p.isFlaw) {
          const ringR = 7 + Math.sin(this.time * 4.2) * 2.2;
          ctx.beginPath();
          ctx.arc(x, y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(200, 75, 49, 0.42)";
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.font = '700 10px "SpaceMono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = "#C84B31";
          ctx.fillText("PEAK", x, Math.max(11, y - 10));
        } else if (p.isFlaw) {
          ctx.font = '700 10px "SpaceMono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = "#B82E22";
          ctx.fillText("FLAW", x, Math.max(11, y - 9));
        }
        ctx.beginPath();
        ctx.arc(x, y, p.isPeak ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = p.isFlaw ? "#B82E22" : p.isPeak ? "#C84B31" : "#FFFDF9";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = p.isFlaw ? "#FFFDF9" : "#1B1A17";
        ctx.stroke();
      }
    }
    traceSmoothCurve(ctx, pts) {
      if (pts.length === 0) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 2) {
        ctx.lineTo(pts[1].x, pts[1].y);
        return;
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
    }
  };

  // src/studioCanvas.ts
  var StudioBackdrop = class {
    canvas;
    ctx;
    width = 1;
    height = 1;
    dpr = 1;
    time = 0;
    mode = "title";
    focusIntensity = 0;
    sparks = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for studio canvas");
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setMode(mode) {
      this.mode = mode;
    }
    burstClimax() {
      const cx = this.width * 0.5;
      const cy = this.height * 0.44;
      const palette = ["#D9822B", "#E6A63E", "#C84B31", "#1B1A17"];
      for (let i = 0; i < 36; i++) {
        const angle = Math.PI * 2 * i / 36 + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 190;
        this.sparks.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 2.5 + Math.random() * 4.5,
          alpha: 1,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.65,
          color: palette[i % palette.length]
        });
      }
    }
    update(dt) {
      this.time += dt;
      const targetFocus = this.mode === "climax" ? 1 : 0;
      this.focusIntensity += (targetFocus - this.focusIntensity) * Math.min(1, dt * 6);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.96;
        s.vy = s.vy * 0.96 + 90 * dt;
        s.alpha = 1 - s.life / s.maxLife;
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#F5EFE4";
      ctx.fillRect(0, 0, w, h);
      const lamp = ctx.createRadialGradient(
        w * 0.5,
        h * 0.22,
        20,
        w * 0.5,
        h * 0.45,
        Math.max(w, h) * 0.85
      );
      lamp.addColorStop(0, "rgba(255, 250, 238, 0.75)");
      lamp.addColorStop(1, "rgba(229, 217, 196, 0.28)");
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);
      const gridStep = w < 520 ? 28 : 36;
      ctx.strokeStyle = "rgba(28, 27, 25, 0.048)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gridStep; x < w; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = gridStep; y < h; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      this.drawRegistrationMarks(ctx, w, h);
      if (this.mode === "title") {
        this.drawTitleWave(ctx, w, h);
      }
      if (this.focusIntensity > 0.01) {
        const vig = ctx.createRadialGradient(
          w * 0.5,
          h * 0.45,
          Math.min(w, h) * 0.14,
          w * 0.5,
          h * 0.45,
          Math.max(w, h) * 0.72
        );
        vig.addColorStop(0, `rgba(230, 166, 62, ${0.14 * this.focusIntensity})`);
        vig.addColorStop(1, `rgba(27, 26, 23, ${0.28 * this.focusIntensity})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
      for (const s of this.sparks) {
        ctx.save();
        ctx.globalAlpha = s.alpha * 0.9;
        ctx.fillStyle = s.color;
        ctx.translate(s.x, s.y);
        ctx.rotate(s.life * 4);
        ctx.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size * 0.55);
        ctx.restore();
      }
    }
    drawRegistrationMarks(ctx, w, h) {
      const pad = 16;
      const arm = 8;
      ctx.strokeStyle = "rgba(28, 27, 25, 0.16)";
      ctx.lineWidth = 1;
      const corners = [
        [pad, pad],
        [w - pad, pad],
        [pad, h - pad],
        [w - pad, h - pad]
      ];
      ctx.beginPath();
      for (const [cx, cy] of corners) {
        ctx.moveTo(cx - arm, cy);
        ctx.lineTo(cx + arm, cy);
        ctx.moveTo(cx, cy - arm);
        ctx.lineTo(cx, cy + arm);
      }
      ctx.stroke();
    }
    drawTitleWave(ctx, w, h) {
      const bars = w < 520 ? 18 : 34;
      const marginX = w * 0.08;
      const spanW = w - marginX * 2;
      const baseY = h * 0.86;
      const maxBarH = h * 0.26;
      const barW = Math.max(6, spanW / bars * 0.56);
      ctx.save();
      for (let i = 0; i < bars; i++) {
        const t = i / (bars - 1);
        const periodic = 0.2 + 0.72 * Math.pow(t, 1.5);
        const wave = Math.sin(t * Math.PI * 3 - this.time * 1.15) * 0.12 + Math.cos(t * Math.PI * 1.5 + this.time * 0.65) * 0.08;
        const val = Math.max(0.12, Math.min(1, periodic + wave));
        const bh = val * maxBarH;
        const x = marginX + t * spanW - barW * 0.5;
        const grad = ctx.createLinearGradient(x, baseY - bh, x, baseY);
        grad.addColorStop(0, "rgba(200, 75, 49, 0.34)");
        grad.addColorStop(0.55, "rgba(217, 130, 43, 0.24)");
        grad.addColorStop(1, "rgba(230, 166, 62, 0.04)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, baseY - bh, barW, bh);
      }
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const periodic = 0.2 + 0.72 * Math.pow(t, 1.5);
        const wave = Math.sin(t * Math.PI * 3 - this.time * 1.15) * 0.12 + Math.cos(t * Math.PI * 1.5 + this.time * 0.65) * 0.08;
        const val = Math.max(0.12, Math.min(1, periodic + wave));
        const x = marginX + t * spanW;
        const y = baseY - val * maxBarH - 8;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(200, 75, 49, 0.42)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    highScoreStudio: 0,
    highScoreRush: 0,
    completedIds: [],
    bestScores: {}
  };
  var SyntaxSculptorGame = class {
    backdrop;
    heatmap;
    audio = new StudioAudio();
    screen = "title";
    mode = "studio";
    dispatchIndex = 0;
    placedIds = [];
    selectedClauseId = null;
    evaluation;
    score = 0;
    lives = 3;
    streak = 0;
    completedCount = 0;
    timeRemaining = 45;
    maxTime = 45;
    lastWholeSecond = 45;
    paused = false;
    hintUsed = false;
    saveData = { ...DEFAULT_SAVE };
    // Pointer drag state
    dragClauseId = null;
    dragFromSlot = null;
    dragGhost = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // Animation loop
    lastFrameMs = 0;
    rafId = 0;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    workbenchEl = document.getElementById("workbench");
    climaxOverlay = document.getElementById("climax-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    dispatchCounterEl = document.getElementById("dispatch-counter");
    scoreValueEl = document.getElementById("score-value");
    modeBadgeBtn = document.getElementById("mode-toggle-btn");
    muteBtn = document.getElementById("mute-btn");
    rushBarWrap = document.getElementById("rush-bar-wrap");
    rushBarFill = document.getElementById("rush-bar-fill");
    rushTimerText = document.getElementById("rush-timer-text");
    dispatchLocEl = document.getElementById("dispatch-location");
    dispatchTitleEl = document.getElementById("dispatch-title");
    targetPillEl = document.getElementById("target-style-pill");
    targetGoalEl = document.getElementById("target-goal-text");
    dispatchBriefEl = document.getElementById("dispatch-brief");
    liveSentenceEl = document.getElementById("live-sentence");
    attentionScoreEl = document.getElementById("attention-score");
    peakBadgeEl = document.getElementById("peak-badge");
    feedbackBannerEl = document.getElementById("feedback-banner");
    feedbackHeadlineEl = document.getElementById("feedback-headline");
    feedbackBodyEl = document.getElementById("feedback-body");
    trackSlotsEl = document.getElementById("track-slots");
    clauseTrayEl = document.getElementById("clause-tray");
    publishBtn = document.getElementById("publish-btn");
    resetBtn = document.getElementById("reset-btn");
    hintBtn = document.getElementById("hint-btn");
    // Climax modal refs
    climaxStyleTag = document.getElementById("climax-style-tag");
    climaxSentenceEl = document.getElementById("climax-sentence");
    climaxWordBadge = document.getElementById("climax-word-badge");
    climaxScoreEl = document.getElementById("climax-score-num");
    climaxBonusEl = document.getElementById("climax-bonus-text");
    climaxNextBtn = document.getElementById("climax-next-btn");
    // Game Over / Completion refs
    gameoverKickerEl = document.getElementById("gameover-kicker");
    gameoverTitleEl = document.getElementById("gameover-title");
    gameoverSummaryEl = document.getElementById("gameover-summary");
    gameoverScoreEl = document.getElementById("gameover-final-score");
    gameoverCountEl = document.getElementById("gameover-completed-count");
    gameoverBestEl = document.getElementById("gameover-best-score");
    constructor() {
      const studioCanvas = document.getElementById("studio-canvas");
      const heatmapCanvas = document.getElementById("heatmap-canvas");
      this.backdrop = new StudioBackdrop(studioCanvas);
      this.heatmap = new HeatmapRenderer(heatmapCanvas);
      this.evaluation = evaluateArrangement(this.currentDispatch(), []);
      this.bindEvents();
      this.registerWindowHandle();
      this.bootstrap();
    }
    async bootstrap() {
      await Promise.allSettled([
        document.fonts?.ready,
        this.audio.init(),
        loadState("syntax-sculptor-save-v1", DEFAULT_SAVE).then((d) => {
          if (d) this.saveData = { ...DEFAULT_SAVE, ...d };
        })
      ]);
      this.loadDispatch(0);
      this.updateMuteButton();
      this.syncScreenVisibility();
      this.lastFrameMs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    currentDispatch() {
      return DISPATCHES[this.dispatchIndex % DISPATCHES.length];
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.backdrop.resize();
        this.heatmap.resize();
      });
      document.getElementById("start-studio-btn")?.addEventListener("click", () => {
        this.startRun("studio");
      });
      document.getElementById("start-rush-btn")?.addEventListener("click", () => {
        this.startRun("rush");
      });
      this.modeBadgeBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPick();
        const nextMode = this.mode === "studio" ? "rush" : "studio";
        this.startRun(nextMode);
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.publishBtn.addEventListener("click", () => this.publishCurrent());
      this.resetBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPick();
        this.resetCurrentDispatch();
      });
      this.hintBtn.addEventListener("click", () => this.applyHint());
      this.climaxNextBtn.addEventListener("click", () => this.advanceDispatch());
      document.getElementById("retry-studio-btn")?.addEventListener("click", () => {
        this.startRun("studio");
      });
      document.getElementById("retry-rush-btn")?.addEventListener("click", () => {
        this.startRun("rush");
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.startRun("studio");
          }
          return;
        }
        if (this.screen === "climax") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.advanceDispatch();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.startRun(this.mode);
          }
          return;
        }
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.updateMuteButton();
        } else if (e.key === "r" || e.key === "R") {
          this.audio.playPick();
          this.resetCurrentDispatch();
        } else if (e.key === "Enter") {
          e.preventDefault();
          this.publishCurrent();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          if (!this.selectedClauseId && this.placedIds[0]) {
            this.selectedClauseId = this.placedIds[0];
          }
          if (this.selectedClauseId) {
            const idx = this.placedIds.indexOf(this.selectedClauseId);
            if (idx !== -1) {
              const target = e.key === "ArrowLeft" ? Math.max(0, idx - 1) : Math.min(this.placedIds.length - 1, idx + 1);
              if (target !== idx) {
                e.preventDefault();
                this.swapSlots(idx, target);
              }
            }
          }
        } else if (/^[1-5]$/.test(e.key)) {
          const num = parseInt(e.key, 10) - 1;
          const dispatch = this.currentDispatch();
          if (num < dispatch.clauses.length) {
            const trayClauses = this.getUnplacedClauses();
            if (trayClauses[num]) {
              this.placeInNextOpenSlot(trayClauses[num].id);
            } else if (this.placedIds[num]) {
              const clickedId = this.placedIds[num];
              if (this.selectedClauseId && this.selectedClauseId !== clickedId) {
                const prevIdx = this.placedIds.indexOf(this.selectedClauseId);
                if (prevIdx !== -1) {
                  this.swapSlots(prevIdx, num);
                  this.selectedClauseId = null;
                  this.renderWorkbench();
                }
              } else {
                this.selectedClauseId = clickedId;
                this.audio.playPick();
                this.renderWorkbench();
              }
            }
          }
        }
      });
      window.addEventListener("pointermove", this.onPointerMove);
      window.addEventListener("pointerup", this.onPointerUp);
      window.addEventListener("pointercancel", this.onPointerUp);
    }
    startRun(mode) {
      this.audio.unlockAndStartBgm();
      this.audio.playSnap(1.08);
      this.mode = mode;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.completedCount = 0;
      this.screen = "playing";
      this.backdrop.setMode("playing");
      this.loadDispatch(0);
      this.syncScreenVisibility();
      requestAnimationFrame(() => this.heatmap.resize());
    }
    loadDispatch(index) {
      this.dispatchIndex = index;
      const dispatch = this.currentDispatch();
      this.placedIds = [...dispatch.initialOrder];
      this.selectedClauseId = null;
      this.hintUsed = false;
      this.maxTime = dispatch.rushSeconds;
      this.timeRemaining = dispatch.rushSeconds;
      this.lastWholeSecond = Math.ceil(this.timeRemaining);
      this.recomputeEvaluation();
      this.renderWorkbench();
      this.updateHeaderHud();
    }
    resetCurrentDispatch() {
      const dispatch = this.currentDispatch();
      this.placedIds = [...dispatch.initialOrder];
      this.selectedClauseId = null;
      this.recomputeEvaluation();
      this.renderWorkbench();
    }
    getUnplacedClauses() {
      const dispatch = this.currentDispatch();
      const placedSet = new Set(this.placedIds.filter((id) => id !== null));
      const ordered = [];
      for (const id of dispatch.initialOrder) {
        if (!placedSet.has(id)) {
          const found = dispatch.clauses.find((c) => c.id === id);
          if (found) ordered.push(found);
        }
      }
      return ordered;
    }
    placeInNextOpenSlot(clauseId) {
      this.audio.unlockAndStartBgm();
      const openIdx = this.placedIds.indexOf(null);
      if (openIdx === -1) return;
      this.placedIds[openIdx] = clauseId;
      this.selectedClauseId = clauseId;
      this.audio.playSnap(0.95 + openIdx * 0.06);
      if (navigator.vibrate) navigator.vibrate(10);
      this.recomputeEvaluation();
      this.renderWorkbench();
    }
    placeInSpecificSlot(clauseId, targetSlot) {
      this.audio.unlockAndStartBgm();
      const existingSlot = this.placedIds.indexOf(clauseId);
      if (existingSlot === targetSlot) return;
      const displaced = this.placedIds[targetSlot];
      if (existingSlot !== -1) {
        this.placedIds[existingSlot] = displaced;
        this.placedIds[targetSlot] = clauseId;
      } else {
        this.placedIds[targetSlot] = clauseId;
        if (displaced) {
          const openIdx = this.placedIds.indexOf(null);
          if (openIdx !== -1) {
            this.placedIds[openIdx] = displaced;
          }
        }
      }
      this.selectedClauseId = clauseId;
      this.audio.playSnap(0.96 + targetSlot * 0.06);
      if (navigator.vibrate) navigator.vibrate(12);
      this.recomputeEvaluation();
      this.renderWorkbench();
    }
    removeFromSlot(slotIndex) {
      if (!this.placedIds[slotIndex]) return;
      this.audio.unlockAndStartBgm();
      if (this.selectedClauseId === this.placedIds[slotIndex]) {
        this.selectedClauseId = null;
      }
      this.placedIds[slotIndex] = null;
      this.audio.playPick();
      this.recomputeEvaluation();
      this.renderWorkbench();
    }
    swapSlots(a, b) {
      if (a === b) return;
      const tmp = this.placedIds[a];
      this.placedIds[a] = this.placedIds[b];
      this.placedIds[b] = tmp;
      this.audio.playSnap(1.04);
      this.recomputeEvaluation();
      this.renderWorkbench();
    }
    applyHint() {
      this.audio.unlockAndStartBgm();
      const dispatch = this.currentDispatch();
      for (let i = 0; i < dispatch.clauses.length; i++) {
        const ideal = dispatch.clauses.find((c) => c.idealIndex === i);
        if (ideal && this.placedIds[i] !== ideal.id) {
          this.hintUsed = true;
          this.placeInSpecificSlot(ideal.id, i);
          return;
        }
      }
    }
    solveCurrent() {
      const dispatch = this.currentDispatch();
      this.placedIds = dispatch.clauses.slice().sort((a, b) => a.idealIndex - b.idealIndex).map((c) => c.id);
      this.recomputeEvaluation();
      this.renderWorkbench();
    }
    publishCurrent() {
      this.audio.unlockAndStartBgm();
      const ev = this.evaluation;
      if (!ev.isComplete) {
        this.audio.playFlaw();
        this.pulseFeedbackBanner("flaw");
        return;
      }
      if (ev.isSuccess) {
        this.audio.playClimax();
        if (navigator.vibrate) navigator.vibrate([15, 30, 20]);
        const rushBonus = this.mode === "rush" ? Math.round(this.timeRemaining * 3) : 0;
        const hintPenalty = this.hintUsed ? 10 : 0;
        const earned = Math.max(50, ev.score * 2 + rushBonus - hintPenalty);
        this.score += earned;
        this.streak += 1;
        this.completedCount += 1;
        const dispatch = this.currentDispatch();
        if (!this.saveData.completedIds.includes(dispatch.id)) {
          this.saveData.completedIds.push(dispatch.id);
        }
        const prevBest = this.saveData.bestScores[dispatch.id] ?? 0;
        if (ev.score > prevBest) {
          this.saveData.bestScores[dispatch.id] = ev.score;
        }
        if (this.mode === "studio" && this.score > this.saveData.highScoreStudio) {
          this.saveData.highScoreStudio = this.score;
        }
        if (this.mode === "rush" && this.score > this.saveData.highScoreRush) {
          this.saveData.highScoreRush = this.score;
        }
        void saveState("syntax-sculptor-save-v1", this.saveData);
        this.showClimaxFocusZoom(dispatch, ev, earned, rushBonus);
      } else {
        this.audio.playFlaw();
        this.streak = 0;
        this.pulseFeedbackBanner("flaw");
        this.renderWorkbench();
      }
    }
    showClimaxFocusZoom(dispatch, ev, earned, rushBonus) {
      this.screen = "climax";
      this.backdrop.setMode("climax");
      this.backdrop.burstClimax();
      this.climaxStyleTag.textContent = `${dispatch.targetLabel} \xB7 ${dispatch.targetGoal.toUpperCase()}`;
      this.climaxWordBadge.textContent = `CLIMAX FOCUS: "${dispatch.climaxWord.toUpperCase()}"`;
      this.climaxScoreEl.textContent = `${ev.score}%`;
      const bonusParts = [`+${earned} PTS`];
      if (rushBonus > 0) bonusParts.push(`+${rushBonus} RUSH BONUS`);
      if (this.streak >= 2) bonusParts.push(`${this.streak}\xD7 STREAK`);
      this.climaxBonusEl.textContent = bonusParts.join(" \xB7 ");
      this.climaxSentenceEl.innerHTML = this.formatSentenceWithClimax(
        ev.assembledSentence,
        dispatch.climaxWord,
        true
      );
      const isLast = this.dispatchIndex >= DISPATCHES.length - 1;
      this.climaxNextBtn.textContent = isLast ? "View Press Edition \u2192" : "Next Dispatch \u2192";
      this.updateHeaderHud();
      this.syncScreenVisibility();
    }
    advanceDispatch() {
      this.audio.unlockAndStartBgm();
      this.audio.playSnap(1.1);
      if (this.dispatchIndex >= DISPATCHES.length - 1) {
        this.showGameOver(true);
        return;
      }
      this.screen = "playing";
      this.backdrop.setMode("playing");
      this.loadDispatch(this.dispatchIndex + 1);
      this.syncScreenVisibility();
      requestAnimationFrame(() => this.heatmap.resize());
    }
    showGameOver(completedAll) {
      this.screen = "gameover";
      this.backdrop.setMode("gameover");
      if (completedAll) {
        this.audio.playClimax();
        this.gameoverKickerEl.textContent = this.mode === "rush" ? "DEADLINE EDITION PUBLISHED" : "STUDIO FOLIO COMPLETE";
        this.gameoverTitleEl.textContent = "Master Prose Stylist";
        this.gameoverSummaryEl.textContent = "All 8 expedition dispatches sculpted with precision Periodic suspense, Cumulative flow, and Antithetical balance.";
      } else {
        this.audio.playFlaw();
        this.gameoverKickerEl.textContent = "PRESS DEADLINE MISSED";
        this.gameoverTitleEl.textContent = "Ticker Hit Zero";
        this.gameoverSummaryEl.textContent = "The press rolled before the final proof was locked. Sharpen your clause instinct and run another Deadline Rush.";
      }
      const best = this.mode === "rush" ? Math.max(this.score, this.saveData.highScoreRush) : Math.max(this.score, this.saveData.highScoreStudio);
      this.gameoverScoreEl.textContent = `${this.score}`;
      this.gameoverCountEl.textContent = `${this.completedCount} / ${DISPATCHES.length}`;
      this.gameoverBestEl.textContent = `${best}`;
      this.syncScreenVisibility();
    }
    recomputeEvaluation() {
      const dispatch = this.currentDispatch();
      this.evaluation = evaluateArrangement(dispatch, this.placedIds);
      this.heatmap.setEvaluation(this.evaluation);
    }
    renderWorkbench() {
      const dispatch = this.currentDispatch();
      const ev = this.evaluation;
      this.dispatchLocEl.textContent = dispatch.location;
      this.dispatchTitleEl.textContent = `Dispatch 0${dispatch.number}: ${dispatch.title}`;
      this.targetPillEl.textContent = dispatch.targetLabel;
      this.targetPillEl.dataset.style = dispatch.targetStyle;
      this.targetGoalEl.textContent = dispatch.targetGoal;
      this.dispatchBriefEl.textContent = dispatch.brief;
      if (ev.assembledSentence) {
        this.liveSentenceEl.classList.remove("is-empty");
        this.liveSentenceEl.innerHTML = this.formatSentenceWithClimax(
          ev.assembledSentence,
          dispatch.climaxWord,
          ev.isSuccess
        );
      } else {
        this.liveSentenceEl.classList.add("is-empty");
        this.liveSentenceEl.textContent = "Tap or drag clause blocks below onto the assembly track to sculpt your sentence\u2026";
      }
      this.attentionScoreEl.textContent = `${ev.score}%`;
      this.attentionScoreEl.dataset.tier = ev.isSuccess ? "high" : ev.flawSlots.length > 0 ? "flaw" : "mid";
      this.peakBadgeEl.textContent = ev.peakLabel;
      this.feedbackBannerEl.dataset.state = ev.isSuccess ? "success" : ev.flawSlots.length > 0 ? "flaw" : "neutral";
      this.feedbackHeadlineEl.textContent = ev.headline;
      this.feedbackBodyEl.textContent = ev.feedback;
      this.publishBtn.disabled = !ev.isComplete;
      this.publishBtn.textContent = ev.isComplete ? "Publish Dispatch" : `Place ${dispatch.clauses.length - this.placedIds.filter(Boolean).length} More`;
      this.trackSlotsEl.innerHTML = "";
      this.trackSlotsEl.style.setProperty(
        "--slot-count",
        String(dispatch.clauses.length)
      );
      const byId = new Map(dispatch.clauses.map((c) => [c.id, c]));
      for (let i = 0; i < dispatch.clauses.length; i++) {
        const slotEl = document.createElement("div");
        slotEl.className = "track-slot";
        slotEl.dataset.slotIndex = String(i);
        const isFlaw = ev.flawSlots.includes(i);
        const isPeak = ev.points[i]?.isPeak && Boolean(this.placedIds[i]);
        if (isFlaw) slotEl.classList.add("is-flaw");
        if (isPeak && !isFlaw) slotEl.classList.add("is-peak");
        const header = document.createElement("div");
        header.className = "slot-header";
        header.innerHTML = `<span class="slot-num">0${i + 1}</span><span class="slot-hint">${i === 0 ? "OPENING" : i === dispatch.clauses.length - 1 ? "CLOSING" : "BODY"}</span>`;
        slotEl.appendChild(header);
        const clauseId = this.placedIds[i];
        if (clauseId && byId.has(clauseId)) {
          const clause = byId.get(clauseId);
          const card = this.createClauseCard(clause, i);
          slotEl.appendChild(card);
          slotEl.classList.add("is-filled");
        } else {
          const emptyLabel = document.createElement("div");
          emptyLabel.className = "slot-empty-label";
          emptyLabel.textContent = this.selectedClauseId ? "Tap to place here" : "Drop clause";
          slotEl.appendChild(emptyLabel);
          slotEl.addEventListener("click", () => {
            if (this.selectedClauseId) {
              this.placeInSpecificSlot(this.selectedClauseId, i);
            }
          });
        }
        this.trackSlotsEl.appendChild(slotEl);
      }
      const traySection = document.getElementById("clause-tray-section");
      this.clauseTrayEl.innerHTML = "";
      const unplaced = this.getUnplacedClauses();
      if (traySection) {
        traySection.hidden = unplaced.length === 0;
      }
      for (const clause of unplaced) {
        const card = this.createClauseCard(clause, null);
        this.clauseTrayEl.appendChild(card);
      }
    }
    createClauseCard(clause, slotIndex) {
      const card = document.createElement("div");
      card.className = "clause-card";
      card.dataset.clauseId = clause.id;
      card.dataset.role = clause.role.toLowerCase().replace(/\s+/g, "-");
      if (this.selectedClauseId === clause.id) {
        card.classList.add("is-selected");
      }
      const topRow = document.createElement("div");
      topRow.className = "clause-card-top";
      const roleTag = document.createElement("span");
      roleTag.className = "clause-role-tag";
      roleTag.textContent = clause.role;
      topRow.appendChild(roleTag);
      if (slotIndex !== null) {
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "clause-remove-btn";
        removeBtn.title = "Return to tray";
        removeBtn.setAttribute("aria-label", "Return clause to tray");
        removeBtn.textContent = "\xD7";
        removeBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
        removeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.removeFromSlot(slotIndex);
        });
        topRow.appendChild(removeBtn);
      } else {
        const subTag = document.createElement("span");
        subTag.className = "clause-subtag";
        subTag.textContent = clause.subtag;
        topRow.appendChild(subTag);
      }
      const textEl = document.createElement("div");
      textEl.className = "clause-text";
      textEl.textContent = clause.text;
      card.appendChild(topRow);
      card.appendChild(textEl);
      card.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        this.audio.unlockAndStartBgm();
        this.dragClauseId = clause.id;
        this.dragFromSlot = slotIndex;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragMoved = false;
      });
      card.addEventListener("click", (e) => {
        if (this.dragMoved) return;
        e.stopPropagation();
        if (slotIndex === null) {
          this.placeInNextOpenSlot(clause.id);
        } else {
          if (this.selectedClauseId && this.selectedClauseId !== clause.id) {
            const prevIdx = this.placedIds.indexOf(this.selectedClauseId);
            if (prevIdx !== -1) {
              this.swapSlots(prevIdx, slotIndex);
              this.selectedClauseId = null;
              this.renderWorkbench();
              return;
            }
          }
          this.selectedClauseId = this.selectedClauseId === clause.id ? null : clause.id;
          this.audio.playPick();
          this.renderWorkbench();
        }
      });
      return card;
    }
    onPointerMove = (e) => {
      if (!this.dragClauseId) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        const clause = this.currentDispatch().clauses.find(
          (c) => c.id === this.dragClauseId
        );
        if (clause) {
          const ghost = document.createElement("div");
          ghost.className = "drag-ghost";
          ghost.dataset.role = clause.role.toLowerCase().replace(/\s+/g, "-");
          ghost.innerHTML = `<span class="clause-role-tag">${clause.role}</span><div class="clause-text">${clause.text}</div>`;
          document.body.appendChild(ghost);
          this.dragGhost = ghost;
        }
      }
      if (this.dragGhost) {
        this.dragGhost.style.transform = `translate(${e.clientX - 90}px, ${e.clientY - 34}px)`;
        const slots = this.trackSlotsEl.querySelectorAll(".track-slot");
        slots.forEach((s) => {
          const r = s.getBoundingClientRect();
          const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
          s.classList.toggle("is-drop-target", over);
        });
      }
    };
    onPointerUp = (e) => {
      if (!this.dragClauseId) return;
      const clauseId = this.dragClauseId;
      const fromSlot = this.dragFromSlot;
      const wasDrag = this.dragMoved;
      this.dragClauseId = null;
      this.dragFromSlot = null;
      if (this.dragGhost) {
        this.dragGhost.remove();
        this.dragGhost = null;
      }
      const slots = this.trackSlotsEl.querySelectorAll(".track-slot");
      let dropSlot = null;
      slots.forEach((s) => {
        s.classList.remove("is-drop-target");
        const r = s.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          dropSlot = Number(s.dataset.slotIndex);
        }
      });
      if (wasDrag) {
        if (dropSlot !== null) {
          this.placeInSpecificSlot(clauseId, dropSlot);
        } else if (fromSlot !== null) {
          const trayRect = this.clauseTrayEl.getBoundingClientRect();
          if (e.clientY >= trayRect.top - 16) {
            this.removeFromSlot(fromSlot);
          }
        }
        setTimeout(() => {
          this.dragMoved = false;
        }, 0);
      }
    };
    formatSentenceWithClimax(sentence, climaxWord, highlightClimax) {
      const escaped = sentence.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      if (!highlightClimax || !climaxWord) return escaped;
      const regex = new RegExp(`\\b(${climaxWord})\\b`, "i");
      return escaped.replace(
        regex,
        '<mark class="climax-word-mark">$1</mark>'
      );
    }
    pulseFeedbackBanner(kind) {
      this.feedbackBannerEl.classList.remove("pulse-shake");
      void this.feedbackBannerEl.offsetWidth;
      if (kind === "flaw") {
        this.feedbackBannerEl.classList.add("pulse-shake");
      }
    }
    updateHeaderHud() {
      this.dispatchCounterEl.textContent = `0${this.dispatchIndex + 1} / 0${DISPATCHES.length}`;
      this.scoreValueEl.textContent = `${this.score}`;
      this.modeBadgeBtn.textContent = this.mode === "rush" ? "RUSH MODE" : "STUDIO MODE";
      this.modeBadgeBtn.dataset.mode = this.mode;
      this.rushBarWrap.hidden = this.mode !== "rush";
      this.updateRushTimerUi();
    }
    updateRushTimerUi() {
      if (this.mode !== "rush") return;
      const pct = Math.max(0, Math.min(100, this.timeRemaining / this.maxTime * 100));
      this.rushBarFill.style.width = `${pct}%`;
      const urgent = this.timeRemaining <= 10;
      this.rushBarWrap.classList.toggle("is-urgent", urgent);
      this.rushTimerText.textContent = `${this.timeRemaining.toFixed(1)}s`;
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    syncScreenVisibility() {
      this.titleOverlay.hidden = this.screen !== "title";
      this.workbenchEl.hidden = this.screen === "title";
      this.climaxOverlay.hidden = this.screen !== "climax";
      this.gameoverOverlay.hidden = this.screen !== "gameover";
    }
    step(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.backdrop.update(clampedDt);
      this.heatmap.update(clampedDt);
      if (this.screen === "playing" && this.mode === "rush" && !this.paused) {
        this.timeRemaining = Math.max(0, this.timeRemaining - clampedDt);
        const whole = Math.ceil(this.timeRemaining);
        if (whole !== this.lastWholeSecond && whole <= 10 && whole > 0) {
          this.audio.playTick(whole <= 5);
        }
        this.lastWholeSecond = whole;
        this.updateRushTimerUi();
        if (this.timeRemaining <= 0) {
          this.lives = 0;
          this.showGameOver(false);
        }
      }
    }
    render() {
      this.backdrop.render();
      if (this.screen !== "title") {
        this.heatmap.render();
      }
    }
    loop = (nowMs) => {
      const dt = (nowMs - this.lastFrameMs) / 1e3;
      this.lastFrameMs = nowMs;
      this.step(dt);
      this.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      const dispatch = this.currentDispatch();
      return {
        screen: this.screen,
        mode: this.mode,
        score: this.score,
        lives: this.lives,
        dispatchIndex: this.dispatchIndex,
        totalDispatches: DISPATCHES.length,
        dispatchId: dispatch.id,
        targetStyle: dispatch.targetStyle,
        placedCount: this.placedIds.filter(Boolean).length,
        requiredCount: dispatch.clauses.length,
        attentionScore: this.evaluation.score,
        timeRemaining: Number(this.timeRemaining.toFixed(2)),
        maxTime: this.maxTime,
        completedCount: this.completedCount,
        streak: this.streak,
        muted: this.audio.isMuted(),
        player: {
          selectedClauseId: this.selectedClauseId,
          placedIds: [...this.placedIds]
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
          self.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        solveCurrent() {
          self.solveCurrent();
        },
        startMode(mode) {
          self.startRun(mode);
        }
      };
    }
  };
  new SyntaxSculptorGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGlzcGF0Y2hlcy50cyIsICIuLi9zcmMvZXZhbHVhdG9yLnRzIiwgIi4uL3NyYy9oZWF0bWFwQ2FudmFzLnRzIiwgIi4uL3NyYy9zdHVkaW9DYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzeW50YXgtc2N1bHB0b3ItbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWRpb19iZ20ubXAzJyxcbiAgICB9KTtcbiAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmICF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBsZXR0ZXJwcmVzcyBibG9jayBzbmFwIG9uIHBsYWNlbWVudCBvciBzd2FwICovXG4gIHBsYXlTbmFwKHBpdGNoRmFjdG9yID0gMSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgLy8gU2hvcnQgd29vZHkgY2xpY2sgKyBzdWJ0bGUgcmVzb25hbnQgYm9keVxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjkwICogcGl0Y2hGYWN0b3IsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExNSAqIHBpdGNoRmFjdG9yLCBub3cgKyAwLjA1NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDY1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNyk7XG5cbiAgICAvLyBDcmlzcCBtZWNoYW5pY2FsIGhpZ2ggdHJhbnNpZW50XG4gICAgY29uc3QgY2xpY2sgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGNsaWNrR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY2xpY2sudHlwZSA9ICdzaW5lJztcbiAgICBjbGljay5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQ1MCAqIHBpdGNoRmFjdG9yLCBub3cpO1xuICAgIGNsaWNrLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUyMCwgbm93ICsgMC4wMTgpO1xuICAgIGNsaWNrR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIG5vdyk7XG4gICAgY2xpY2tHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wMjIpO1xuICAgIGNsaWNrLmNvbm5lY3QoY2xpY2tHYWluKTtcbiAgICBjbGlja0dhaW4uY29ubmVjdChkZXN0KTtcbiAgICBjbGljay5zdGFydChub3cpO1xuICAgIGNsaWNrLnN0b3Aobm93ICsgMC4wMjUpO1xuICB9XG5cbiAgLyoqIFNvZnQgcGFwZXIgbGlmdCAvIHR5cGV3cml0ZXIgdGljayAqL1xuICBwbGF5UGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQxMCwgbm93ICsgMC4wMzUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDQpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA0NSk7XG4gIH1cblxuICAvKiogV2FybSBoYXJtb25pYyBlZGl0b3JpYWwgY2hvcmQgb24gQ2xpbWF4IEZvY3VzIFpvb20gKi9cbiAgcGxheUNsaW1heCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIFdhcm0gRG1hajkgYXJwZWdnaW8gYmxvb20gKEQ0LCBGIzQsIEE0LCBDIzUsIEU1KVxuICAgIGNvbnN0IGZyZXFzID0gWzI5My42NiwgMzY5Ljk5LCA0NDAuMCwgNTU0LjM3LCA2NTkuMjVdO1xuICAgIGZyZXFzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpZHggKiAwLjA0NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ICUgMiA9PT0gMCA/ICd0cmlhbmdsZScgOiAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTMsIHN0YXJ0ICsgMC4wMyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHN0YXJ0ICsgMC45NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMS4wKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBHZW50bGUgbG93IGRvdWJsZSB3b29kLXRvbmUgb24gcmh5dGhtIGZsYXcgKi9cbiAgcGxheUZsYXcoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBbMjIwLCAxODVdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpZHggKiAwLjA5NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGZyZXEgKiAwLjkyLCBzdGFydCArIDAuMTQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMTYpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjE3KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBlc2NhcGVtZW50IHRpY2sgZm9yIGZpbmFsIDEwcyBvZiBEZWFkbGluZSBSdXNoICovXG4gIHBsYXlUaWNrKHVyZ2VudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUodXJnZW50ID8gMTEyMCA6IDg0MCwgbm93KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodXJnZW50ID8gMC4xIDogMC4wNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wMjUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjAzKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRGlzcGF0Y2ggfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERJU1BBVENIRVM6IERpc3BhdGNoW10gPSBbXG4gIHtcbiAgICBpZDogJ3Nwb3JlLXdoYWxlJyxcbiAgICBudW1iZXI6IDEsXG4gICAgdGl0bGU6ICdUaGUgQmlvbHVtaW5lc2NlbnQgU3BvcmUtV2hhbGUnLFxuICAgIGxvY2F0aW9uOiAnUEVMQUdJUyBJWCBcdTAwQjcgREVFUCBNRVRIQU5FIFNFQScsXG4gICAgdGFyZ2V0U3R5bGU6ICdwZXJpb2RpYycsXG4gICAgdGFyZ2V0TGFiZWw6ICdQRVJJT0RJQycsXG4gICAgdGFyZ2V0R29hbDogJ0J1aWxkIFN1c3BlbnNlJyxcbiAgICBicmllZjpcbiAgICAgICdXaXRoaG9sZCB0aGUgTUFJTiBDTEFVU0UgdW50aWwgdGhlIHZlcnkgbGFzdCBzbG90IHNvIG1vZGlmaWVycyBidWlsZCByaXNpbmcgc3VzcGVuc2UgYmVmb3JlIGJyZWFraW5nIG9uIHRoZSBjbGltYXguJyxcbiAgICBjbGltYXhXb3JkOiAnc3VyZmFjZWQnLFxuICAgIHJ1c2hTZWNvbmRzOiA0NSxcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3ctbTEnLFxuICAgICAgICB0ZXh0OiAnYmVuZWF0aCB0aGUgdmlvbGV0IG1ldGhhbmUgY2xvdWRzIG9mIFBlbGFnaXMgSVgnLFxuICAgICAgICByb2xlOiAnTU9ESUZJRVInLFxuICAgICAgICBzdWJ0YWc6ICdTRVRUSU5HJyxcbiAgICAgICAgd2VpZ2h0OiAwLjQyLFxuICAgICAgICBpZGVhbEluZGV4OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdy1tMicsXG4gICAgICAgIHRleHQ6ICd0cmFpbGluZyByaWJib25zIG9mIGx1bWlub3VzIGFtYmVyIGtlbHAnLFxuICAgICAgICByb2xlOiAnTU9ESUZJRVInLFxuICAgICAgICBzdWJ0YWc6ICdJTUFHRVJZJyxcbiAgICAgICAgd2VpZ2h0OiAwLjYwLFxuICAgICAgICBpZGVhbEluZGV4OiAxLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdy1tMycsXG4gICAgICAgIHRleHQ6ICd3aXRob3V0IGEgc2luZ2xlIHJpcHBsZSBicmVha2luZyB0aGUgZGFyayB0aWRlJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnVEVOU0lPTicsXG4gICAgICAgIHdlaWdodDogMC43OCxcbiAgICAgICAgaWRlYWxJbmRleDogMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3ctbWFpbicsXG4gICAgICAgIHRleHQ6ICd0aGUgYmxpbmQgc3BvcmUtd2hhbGUgc3VyZmFjZWQnLFxuICAgICAgICByb2xlOiAnTUFJTiBDTEFVU0UnLFxuICAgICAgICBzdWJ0YWc6ICdDTElNQVgnLFxuICAgICAgICB3ZWlnaHQ6IDEuMCxcbiAgICAgICAgY2xpbWF4V29yZDogJ3N1cmZhY2VkJyxcbiAgICAgICAgaWRlYWxJbmRleDogMyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsT3JkZXI6IFsnc3ctbWFpbicsICdzdy1tMicsICdzdy1tMScsICdzdy1tMyddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbG9ja3dvcmstdmFlbCcsXG4gICAgbnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnVGhlIENsb2Nrd29yayBSdWlucyBvZiBWYWVsJyxcbiAgICBsb2NhdGlvbjogJ1ZBRUwgQ0lUQURFTCBcdTAwQjcgSElHSCBBU1RST0xBQkUnLFxuICAgIHRhcmdldFN0eWxlOiAnY3VtdWxhdGl2ZScsXG4gICAgdGFyZ2V0TGFiZWw6ICdDVU1VTEFUSVZFJyxcbiAgICB0YXJnZXRHb2FsOiAnRmxvd2luZyBNb21lbnR1bScsXG4gICAgYnJpZWY6XG4gICAgICAnTGVhZCB3aXRoIHRoZSBNQUlOIENMQVVTRSB1cGZyb250LCB0aGVuIGxheWVyIHRyYWlsaW5nIG1vZGlmaWVycyB0aGF0IHVuc3Bvb2wgdGhlIHNjZW5lIGluIGEgcm9sbGluZywgZWZmb3J0bGVzcyByaHl0aG0uJyxcbiAgICBjbGltYXhXb3JkOiAnYXdha2UnLFxuICAgIHJ1c2hTZWNvbmRzOiA0NSxcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY3YtbWFpbicsXG4gICAgICAgIHRleHQ6ICd0aGUgYnJhc3Mgb2JzZXJ2YXRvcnkgZ3JvYW5lZCBhd2FrZScsXG4gICAgICAgIHJvbGU6ICdNQUlOIENMQVVTRScsXG4gICAgICAgIHN1YnRhZzogJ0FOQ0hPUicsXG4gICAgICAgIHdlaWdodDogMC45NixcbiAgICAgICAgY2xpbWF4V29yZDogJ2F3YWtlJyxcbiAgICAgICAgaWRlYWxJbmRleDogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY3YtbTEnLFxuICAgICAgICB0ZXh0OiAnc2hlZGRpbmcgY2VudHVyaWVzIG9mIGdpbGRlZCBydXN0JyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnREVUQUlMJyxcbiAgICAgICAgd2VpZ2h0OiAwLjc4LFxuICAgICAgICBpZGVhbEluZGV4OiAxLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjdi1tMicsXG4gICAgICAgIHRleHQ6ICdzcGlubmluZyBpdHMgZnJhY3R1cmVkIGFzdHJvbGFiZSByaW5ncycsXG4gICAgICAgIHJvbGU6ICdNT0RJRklFUicsXG4gICAgICAgIHN1YnRhZzogJ01PVElPTicsXG4gICAgICAgIHdlaWdodDogMC43NCxcbiAgICAgICAgaWRlYWxJbmRleDogMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY3YtbTMnLFxuICAgICAgICB0ZXh0OiAnd2hpc3BlcmluZyBmb3Jnb3R0ZW4gc3Rhci1jaGFydHMgYWNyb3NzIHRoZSB2YWxsZXknLFxuICAgICAgICByb2xlOiAnTU9ESUZJRVInLFxuICAgICAgICBzdWJ0YWc6ICdFQ0hPJyxcbiAgICAgICAgd2VpZ2h0OiAwLjY4LFxuICAgICAgICBpZGVhbEluZGV4OiAzLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGluaXRpYWxPcmRlcjogWydjdi1tMicsICdjdi1tMycsICdjdi1tYWluJywgJ2N2LW0xJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyYXZpdHktYmF6YWFyJyxcbiAgICBudW1iZXI6IDMsXG4gICAgdGl0bGU6ICdUaGUgR3Jhdml0eS1JbnZlcnRlZCBCYXphYXInLFxuICAgIGxvY2F0aW9uOiAnQUVST1MgQVJDSCBcdTAwQjcgU0tZLU1BUktFVCcsXG4gICAgdGFyZ2V0U3R5bGU6ICdhbnRpdGhldGljYWwnLFxuICAgIHRhcmdldExhYmVsOiAnQU5USVRIRVRJQ0FMJyxcbiAgICB0YXJnZXRHb2FsOiAnU2hhcnAgQ29udHJhc3QnLFxuICAgIGJyaWVmOlxuICAgICAgJ01pcnJvciB0d28gcGFyYWxsZWwgaGFsdmVzIGFjcm9zcyB0aGUgY29udHJhc3QgcGl2b3Qgc28gc2t5LW1lcmNoYW50cyBhbmQgc3RvbmUtd2Fsa2VycyBzdHJpa2Ugd2l0aCBiYWxhbmNlZCB0d2luIHBlYWtzLicsXG4gICAgY2xpbWF4V29yZDogJ2R1c3QnLFxuICAgIHJ1c2hTZWNvbmRzOiA1MCxcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2ItYTEnLFxuICAgICAgICB0ZXh0OiAnaGlnaCBhbW9uZyB0aGUgZHJpZnRpbmcgc3BpcmVzJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnSEFMRiBBJyxcbiAgICAgICAgd2VpZ2h0OiAwLjU0LFxuICAgICAgICBpZGVhbEluZGV4OiAwLFxuICAgICAgICBoYWxmOiAnQScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2diLWEyJyxcbiAgICAgICAgdGV4dDogJ3NreS1tZXJjaGFudHMgYmFydGVyIGluIGJvdHRsZWQgdGh1bmRlcicsXG4gICAgICAgIHJvbGU6ICdUSEVTSVMnLFxuICAgICAgICBzdWJ0YWc6ICdQRUFLIEEnLFxuICAgICAgICB3ZWlnaHQ6IDAuOTAsXG4gICAgICAgIGlkZWFsSW5kZXg6IDEsXG4gICAgICAgIGhhbGY6ICdBJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2ItcCcsXG4gICAgICAgIHRleHQ6ICd3aGVyZWFzIGRlZXAgYmVuZWF0aCB0aGUgaW52ZXJ0ZWQgYXJjaGVzJyxcbiAgICAgICAgcm9sZTogJ1BJVk9UJyxcbiAgICAgICAgc3VidGFnOiAnQ09OVFJBU1QnLFxuICAgICAgICB3ZWlnaHQ6IDAuNDUsXG4gICAgICAgIGlkZWFsSW5kZXg6IDIsXG4gICAgICAgIGhhbGY6ICdQSVZPVCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2diLWIyJyxcbiAgICAgICAgdGV4dDogJ3N0b25lLXdhbGtlcnMgYmFyZ2FpbiBpbiBzaWxlbnQgZHVzdCcsXG4gICAgICAgIHJvbGU6ICdBTlRJVEhFU0lTJyxcbiAgICAgICAgc3VidGFnOiAnUEVBSyBCJyxcbiAgICAgICAgd2VpZ2h0OiAwLjk4LFxuICAgICAgICBjbGltYXhXb3JkOiAnZHVzdCcsXG4gICAgICAgIGlkZWFsSW5kZXg6IDMsXG4gICAgICAgIGhhbGY6ICdCJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsT3JkZXI6IFsnZ2ItcCcsICdnYi1iMicsICdnYi1hMScsICdnYi1hMiddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvYnNpZGlhbi1tb25vbGl0aCcsXG4gICAgbnVtYmVyOiA0LFxuICAgIHRpdGxlOiAnVGhlIFdoaXNwZXJpbmcgT2JzaWRpYW4gTW9ub2xpdGgnLFxuICAgIGxvY2F0aW9uOiAnU0VDVE9SIDQgXHUwMEI3IEdMQVNTIENBTllPTicsXG4gICAgdGFyZ2V0U3R5bGU6ICdwZXJpb2RpYycsXG4gICAgdGFyZ2V0TGFiZWw6ICdQRVJJT0RJQycsXG4gICAgdGFyZ2V0R29hbDogJ0RlbGF5ZWQgUmV2ZWFsJyxcbiAgICBicmllZjpcbiAgICAgICdTdGFjayB0aHJlZSBvbWlub3VzIHNlbnNvcnkgY2xhdXNlcyBmaXJzdCBhbmQgbG9jayB0aGUgTUFJTiBDTEFVU0UgYXQgdGhlIHZlcnkgZW5kIGZvciBtYXhpbXVtIGRyYW1hdGljIHNob2NrLicsXG4gICAgY2xpbWF4V29yZDogJ25hbWVzJyxcbiAgICBydXNoU2Vjb25kczogNDUsXG4gICAgY2xhdXNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29tLW0xJyxcbiAgICAgICAgdGV4dDogJ3Rob3VnaCBvdXIgY29tcGFzcyBuZWVkbGVzIHNwdW4gbGlrZSBmcmFudGljIG1vdGhzJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnT01FTicsXG4gICAgICAgIHdlaWdodDogMC40NixcbiAgICAgICAgaWRlYWxJbmRleDogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb20tbTInLFxuICAgICAgICB0ZXh0OiAnd2hpbGUgaG9hcmZyb3N0IHdlYmJlZCBhY3Jvc3MgZXZlcnkgdGhlcm1hbCB2aXNvcicsXG4gICAgICAgIHJvbGU6ICdNT0RJRklFUicsXG4gICAgICAgIHN1YnRhZzogJ0NISUxMJyxcbiAgICAgICAgd2VpZ2h0OiAwLjY0LFxuICAgICAgICBpZGVhbEluZGV4OiAxLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvbS1tMycsXG4gICAgICAgIHRleHQ6ICdqdXN0IGFzIHRoZSBjYW55b24gd2luZCBmZWxsIGRlYWQnLFxuICAgICAgICByb2xlOiAnTU9ESUZJRVInLFxuICAgICAgICBzdWJ0YWc6ICdIVVNIJyxcbiAgICAgICAgd2VpZ2h0OiAwLjgwLFxuICAgICAgICBpZGVhbEluZGV4OiAyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvbS1tYWluJyxcbiAgICAgICAgdGV4dDogJ3RoZSBvYnNpZGlhbiBtb25vbGl0aCBzcG9rZSBvdXIgbmFtZXMnLFxuICAgICAgICByb2xlOiAnTUFJTiBDTEFVU0UnLFxuICAgICAgICBzdWJ0YWc6ICdDTElNQVgnLFxuICAgICAgICB3ZWlnaHQ6IDEuMCxcbiAgICAgICAgY2xpbWF4V29yZDogJ25hbWVzJyxcbiAgICAgICAgaWRlYWxJbmRleDogMyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsT3JkZXI6IFsnb20tbTMnLCAnb20tbWFpbicsICdvbS1tMScsICdvbS1tMiddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbGFzcy1tb3RocycsXG4gICAgbnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnVGhlIEdsYXNzLVdpbmdlZCBNb3RoIEZsZWV0JyxcbiAgICBsb2NhdGlvbjogJ0NBTk9QWSBERUxUQSBcdTAwQjcgTUlETklHSFQgR09SR0UnLFxuICAgIHRhcmdldFN0eWxlOiAnY3VtdWxhdGl2ZScsXG4gICAgdGFyZ2V0TGFiZWw6ICdDVU1VTEFUSVZFJyxcbiAgICB0YXJnZXRHb2FsOiAnQWNjZWxlcmF0aW5nIFRlbXBvJyxcbiAgICBicmllZjpcbiAgICAgICdTdHJpa2UgaW1tZWRpYXRlbHkgd2l0aCB0aGUgTUFJTiBDTEFVU0UsIHRoZW4gY2FzY2FkZSB0aHJlZSBraW5ldGljIHBhcnRpY2lwbGUgcGhyYXNlcyB0aGF0IHdpZGVuIHRoZSBwYW5vcmFtYS4nLFxuICAgIGNsaW1heFdvcmQ6ICdmbGFyZScsXG4gICAgcnVzaFNlY29uZHM6IDQ1LFxuICAgIGNsYXVzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnbS1tYWluJyxcbiAgICAgICAgdGV4dDogJ3RoZSBzdXJ2ZXlvciBmaXJlZCB0aGUgc2lsdmVyIGZsYXJlJyxcbiAgICAgICAgcm9sZTogJ01BSU4gQ0xBVVNFJyxcbiAgICAgICAgc3VidGFnOiAnQU5DSE9SJyxcbiAgICAgICAgd2VpZ2h0OiAwLjk1LFxuICAgICAgICBjbGltYXhXb3JkOiAnZmxhcmUnLFxuICAgICAgICBpZGVhbEluZGV4OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnbS1tMScsXG4gICAgICAgIHRleHQ6ICdzdGFydGxpbmcgYSB0aG91c2FuZCBnbGFzcy13aW5nZWQgbW90aHMgZnJvbSB0aGUgYm91Z2hzJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnQlVSU1QnLFxuICAgICAgICB3ZWlnaHQ6IDAuODAsXG4gICAgICAgIGlkZWFsSW5kZXg6IDEsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dtLW0yJyxcbiAgICAgICAgdGV4dDogJ3R1cm5pbmcgdGhlIG1pZG5pZ2h0IGdvcmdlIGludG8gYSBzdG9ybSBvZiBwcmlzbXMnLFxuICAgICAgICByb2xlOiAnTU9ESUZJRVInLFxuICAgICAgICBzdWJ0YWc6ICdTV0VFUCcsXG4gICAgICAgIHdlaWdodDogMC43NixcbiAgICAgICAgaWRlYWxJbmRleDogMixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ20tbTMnLFxuICAgICAgICB0ZXh0OiAnc2NhdHRlcmluZyBlbWVyYWxkIHNwYXJrcyBhY3Jvc3MgdGhlIGV4cGVkaXRpb24gbGVkZ2VyJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnVFJBSUwnLFxuICAgICAgICB3ZWlnaHQ6IDAuNzAsXG4gICAgICAgIGlkZWFsSW5kZXg6IDMsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW5pdGlhbE9yZGVyOiBbJ2dtLW0xJywgJ2dtLW0zJywgJ2dtLW0yJywgJ2dtLW1haW4nXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hyb25vLXRpZGUnLFxuICAgIG51bWJlcjogNixcbiAgICB0aXRsZTogJ1RoZSBDaHJvbm8tVGlkZSBBcmNoaXBlbGFnbycsXG4gICAgbG9jYXRpb246ICdURU1QT1JBTCBSRUVGIFx1MDBCNyBNRVJJRElBTiAxMicsXG4gICAgdGFyZ2V0U3R5bGU6ICdhbnRpdGhldGljYWwnLFxuICAgIHRhcmdldExhYmVsOiAnQU5USVRIRVRJQ0FMJyxcbiAgICB0YXJnZXRHb2FsOiAnTWlycm9yZWQgU3ltbWV0cnknLFxuICAgIGJyaWVmOlxuICAgICAgJ1BhaXIgdGhlIGVhc3Rlcm4gcmVlZiB3aXRoIGl0cyByYXBpZCBibG9vbSwgdGhlbiBwaXZvdCB0byB0aGUgd2VzdGVybiBzaG9hbCBzbyB0aW1lXHUyMDE5cyBwYXJhZG94IHJpbmdzIGluIGNyaXNwIHN5bW1ldHJ5LicsXG4gICAgY2xpbWF4V29yZDogJ2NlbnR1cmllcycsXG4gICAgcnVzaFNlY29uZHM6IDUwLFxuICAgIGNsYXVzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjdC1hMScsXG4gICAgICAgIHRleHQ6ICdhbG9uZyB0aGUgZWFzdGVybiByZWVmJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnSEFMRiBBJyxcbiAgICAgICAgd2VpZ2h0OiAwLjUyLFxuICAgICAgICBpZGVhbEluZGV4OiAwLFxuICAgICAgICBoYWxmOiAnQScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2N0LWEyJyxcbiAgICAgICAgdGV4dDogJ29yY2hhcmRzIGJsb29tIGFuZCB3aXRoZXIgaW4gYSBzaW5nbGUgYnJlYXRoJyxcbiAgICAgICAgcm9sZTogJ1RIRVNJUycsXG4gICAgICAgIHN1YnRhZzogJ1BFQUsgQScsXG4gICAgICAgIHdlaWdodDogMC45MCxcbiAgICAgICAgaWRlYWxJbmRleDogMSxcbiAgICAgICAgaGFsZjogJ0EnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjdC1wJyxcbiAgICAgICAgdGV4dDogJ3lldCB1cG9uIHRoZSB3ZXN0ZXJuIHNob2FsJyxcbiAgICAgICAgcm9sZTogJ1BJVk9UJyxcbiAgICAgICAgc3VidGFnOiAnQ09OVFJBU1QnLFxuICAgICAgICB3ZWlnaHQ6IDAuNDQsXG4gICAgICAgIGlkZWFsSW5kZXg6IDIsXG4gICAgICAgIGhhbGY6ICdQSVZPVCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2N0LWIyJyxcbiAgICAgICAgdGV4dDogJ3NoaXB3cmVja3MgbGluZ2VyIHVudG91Y2hlZCBmb3Igc2lsZW50IGNlbnR1cmllcycsXG4gICAgICAgIHJvbGU6ICdBTlRJVEhFU0lTJyxcbiAgICAgICAgc3VidGFnOiAnUEVBSyBCJyxcbiAgICAgICAgd2VpZ2h0OiAwLjk4LFxuICAgICAgICBjbGltYXhXb3JkOiAnY2VudHVyaWVzJyxcbiAgICAgICAgaWRlYWxJbmRleDogMyxcbiAgICAgICAgaGFsZjogJ0InLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGluaXRpYWxPcmRlcjogWydjdC1hMicsICdjdC1wJywgJ2N0LWExJywgJ2N0LWIyJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Z1bmdhbC1jYXRoZWRyYWwnLFxuICAgIG51bWJlcjogNyxcbiAgICB0aXRsZTogJ1RoZSBGdW5nYWwgQ2F0aGVkcmFsIG9mIE15cmEnLFxuICAgIGxvY2F0aW9uOiAnVU5ERVItTVlSQSBcdTAwQjcgU1BPUkUgTkFWRScsXG4gICAgdGFyZ2V0U3R5bGU6ICdwZXJpb2RpYycsXG4gICAgdGFyZ2V0TGFiZWw6ICdQRVJJT0RJQycsXG4gICAgdGFyZ2V0R29hbDogJ0NyZXNjZW5kbyBTdXNwZW5zZScsXG4gICAgYnJpZWY6XG4gICAgICAnQSBmaXZlLWNsYXVzZSBtYXN0ZXJ3b3JrOiB0aHJlYWQgZm91ciBlc2NhbGF0aW5nIHNwYXRpYWwgbW9kaWZpZXJzIGJlZm9yZSB1bmxlYXNoaW5nIHRoZSBNQUlOIENMQVVTRSBvbiB0aGUgZmluYWwgYmVhdC4nLFxuICAgIGNsaW1heFdvcmQ6ICdwdWxzZWQnLFxuICAgIHJ1c2hTZWNvbmRzOiA1NSxcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMtbTEnLFxuICAgICAgICB0ZXh0OiAncGFzdCB0aGUgc2luZ2luZyBhbWJlciBhcmNoZXMnLFxuICAgICAgICByb2xlOiAnTU9ESUZJRVInLFxuICAgICAgICBzdWJ0YWc6ICdFTlRSWScsXG4gICAgICAgIHdlaWdodDogMC4zNixcbiAgICAgICAgaWRlYWxJbmRleDogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmMtbTInLFxuICAgICAgICB0ZXh0OiAndGhyb3VnaCBhIHNsb3cgc25vd2ZhbGwgb2YgZ29sZC12ZWluZWQgc3BvcmVzJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnRFJJRlQnLFxuICAgICAgICB3ZWlnaHQ6IDAuNTIsXG4gICAgICAgIGlkZWFsSW5kZXg6IDEsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZjLW0zJyxcbiAgICAgICAgdGV4dDogJ2JleW9uZCB0aGUgc2xlZXBpbmcgbGFudGVybi1iZWV0bGVzJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnREVQVEgnLFxuICAgICAgICB3ZWlnaHQ6IDAuNjgsXG4gICAgICAgIGlkZWFsSW5kZXg6IDIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZjLW00JyxcbiAgICAgICAgdGV4dDogJ3dpdGggZXZlcnkgZXhwZWRpdGlvbiB0b3JjaCBndXR0ZXJpbmcgbG93JyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnQlJJTksnLFxuICAgICAgICB3ZWlnaHQ6IDAuODQsXG4gICAgICAgIGlkZWFsSW5kZXg6IDMsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZjLW1haW4nLFxuICAgICAgICB0ZXh0OiAndGhlIGhvbGxvdyBjcm93biBmaW5hbGx5IHB1bHNlZCcsXG4gICAgICAgIHJvbGU6ICdNQUlOIENMQVVTRScsXG4gICAgICAgIHN1YnRhZzogJ0NMSU1BWCcsXG4gICAgICAgIHdlaWdodDogMS4wLFxuICAgICAgICBjbGltYXhXb3JkOiAncHVsc2VkJyxcbiAgICAgICAgaWRlYWxJbmRleDogNCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsT3JkZXI6IFsnZmMtbTInLCAnZmMtbWFpbicsICdmYy1tNCcsICdmYy1tMScsICdmYy1tMyddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbWJlci1sZXZpYXRoYW4nLFxuICAgIG51bWJlcjogOCxcbiAgICB0aXRsZTogJ1RoZSBFbWJlci1Gb3JnZWQgTGV2aWF0aGFuJyxcbiAgICBsb2NhdGlvbjogJ0NBTERFUkEgUFJJTUUgXHUwMEI3IEFTSCBSSU0nLFxuICAgIHRhcmdldFN0eWxlOiAnY3VtdWxhdGl2ZScsXG4gICAgdGFyZ2V0TGFiZWw6ICdDVU1VTEFUSVZFJyxcbiAgICB0YXJnZXRHb2FsOiAnU3dlZXBpbmcgUGFub3JhbWEnLFxuICAgIGJyaWVmOlxuICAgICAgJ09wZW4gd2l0aCBjb21tYW5kaW5nIGF1dGhvcml0eSBpbiB0aGUgTUFJTiBDTEFVU0UsIHRoZW4gbGV0IGZvdXIgdml2aWQgbW9kaWZpZXJzIHJvbGwgb3V0d2FyZCBhY3Jvc3MgdGhlIGNhbGRlcmEuJyxcbiAgICBjbGltYXhXb3JkOiAnY2FsZGVyYScsXG4gICAgcnVzaFNlY29uZHM6IDU1LFxuICAgIGNsYXVzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbC1tYWluJyxcbiAgICAgICAgdGV4dDogJ3RoZSBlbWJlci1mb3JnZWQgbGV2aWF0aGFuIHJvc2UgZnJvbSB0aGUgY2FsZGVyYScsXG4gICAgICAgIHJvbGU6ICdNQUlOIENMQVVTRScsXG4gICAgICAgIHN1YnRhZzogJ0FOQ0hPUicsXG4gICAgICAgIHdlaWdodDogMC45NixcbiAgICAgICAgY2xpbWF4V29yZDogJ2NhbGRlcmEnLFxuICAgICAgICBpZGVhbEluZGV4OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbC1tMScsXG4gICAgICAgIHRleHQ6ICd0cmFpbGluZyBjdXJ0YWlucyBvZiBtb2x0ZW4gYmFzYWx0JyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnRklSRScsXG4gICAgICAgIHdlaWdodDogMC44MixcbiAgICAgICAgaWRlYWxJbmRleDogMSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZWwtbTInLFxuICAgICAgICB0ZXh0OiAncmluZ2luZyBsaWtlIGEgc3RydWNrIGNhdGhlZHJhbCBiZWxsJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnU09VTkQnLFxuICAgICAgICB3ZWlnaHQ6IDAuNzgsXG4gICAgICAgIGlkZWFsSW5kZXg6IDIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VsLW0zJyxcbiAgICAgICAgdGV4dDogJ3ZlaWxpbmcgdGhlIHR3aW4gbW9vbnMgaW4gY29wcGVyIGFzaCcsXG4gICAgICAgIHJvbGU6ICdNT0RJRklFUicsXG4gICAgICAgIHN1YnRhZzogJ1NLWScsXG4gICAgICAgIHdlaWdodDogMC43NCxcbiAgICAgICAgaWRlYWxJbmRleDogMyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZWwtbTQnLFxuICAgICAgICB0ZXh0OiAnY2FydmluZyBhIGdsb3dpbmcgdHJlbmNoIHRvd2FyZCB0aGUgc2VhJyxcbiAgICAgICAgcm9sZTogJ01PRElGSUVSJyxcbiAgICAgICAgc3VidGFnOiAnV0FLRScsXG4gICAgICAgIHdlaWdodDogMC43MCxcbiAgICAgICAgaWRlYWxJbmRleDogNCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbml0aWFsT3JkZXI6IFsnZWwtbTMnLCAnZWwtbTEnLCAnZWwtbWFpbicsICdlbC1tNCcsICdlbC1tMiddLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIENsYXVzZUJsb2NrLFxuICBEaXNwYXRjaCxcbiAgRXZhbHVhdGlvblJlc3VsdCxcbiAgSGVhdG1hcFBvaW50LFxuICBUYXJnZXRTdHlsZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIHRhcmdldEN1cnZlRm9yU3R5bGUoc3R5bGU6IFRhcmdldFN0eWxlLCBjb3VudDogbnVtYmVyKTogbnVtYmVyW10ge1xuICBpZiAoY291bnQgPD0gMSkgcmV0dXJuIFswLjldO1xuICBjb25zdCBjdXJ2ZTogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgY29uc3QgdCA9IGkgLyAoY291bnQgLSAxKTtcbiAgICBpZiAoc3R5bGUgPT09ICdwZXJpb2RpYycpIHtcbiAgICAgIC8vIFNtb290aGx5IHJpc2luZyBzdXNwZW5zZSBjdXJ2ZSBwZWFraW5nIHNoYXJwbHkgYXQgdGhlIGZpbmFsIHNsb3RcbiAgICAgIGN1cnZlLnB1c2goMC4zMiArIDAuNjggKiBNYXRoLnBvdyh0LCAxLjU1KSk7XG4gICAgfSBlbHNlIGlmIChzdHlsZSA9PT0gJ2N1bXVsYXRpdmUnKSB7XG4gICAgICAvLyBJbW1lZGlhdGUgYXV0aG9yaXRhdGl2ZSBwZWFrIGF0IHNsb3QgMCwgdGhlbiB3YXJtIHJvbGxpbmcgc3VzdGFpblxuICAgICAgaWYgKGkgPT09IDApIHtcbiAgICAgICAgY3VydmUucHVzaCgwLjk1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0ICogTWF0aC5QSSAqIDEuNSkgKiAwLjA1O1xuICAgICAgICBjdXJ2ZS5wdXNoKE1hdGgubWF4KDAuNjIsIDAuODIgLSB0ICogMC4xNCArIHdhdmUpKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQW50aXRoZXRpY2FsOiBidWlsZCB0byBUaGVzaXMgcGVhaywgZGlwIG9uIFBpdm90LCBwZWFrIGhpZ2ggb24gQW50aXRoZXNpc1xuICAgICAgaWYgKGNvdW50ID09PSA0KSB7XG4gICAgICAgIGNvbnN0IHRlbXBsYXRlID0gWzAuNTIsIDAuOTAsIDAuNDIsIDAuOTZdO1xuICAgICAgICBjdXJ2ZS5wdXNoKHRlbXBsYXRlW2ldKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGhhbGZQZWFrID0gTWF0aC5hYnMoTWF0aC5zaW4odCAqIE1hdGguUEkgKiAyKSkgKiAwLjUgKyAwLjQyO1xuICAgICAgICBjdXJ2ZS5wdXNoKGhhbGZQZWFrKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIGN1cnZlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXNzZW1ibGVTZW50ZW5jZShibG9ja3M6IChDbGF1c2VCbG9jayB8IG51bGwpW10pOiBzdHJpbmcge1xuICBjb25zdCBwcmVzZW50ID0gYmxvY2tzLmZpbHRlcigoYik6IGIgaXMgQ2xhdXNlQmxvY2sgPT4gYiAhPT0gbnVsbCk7XG4gIGlmIChwcmVzZW50Lmxlbmd0aCA9PT0gMCkgcmV0dXJuICcnO1xuXG4gIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHByZXNlbnQubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBibG9jayA9IHByZXNlbnRbaV07XG4gICAgbGV0IHRleHQgPSBibG9jay50ZXh0LnRyaW0oKTtcbiAgICBpZiAoaSA9PT0gMCAmJiB0ZXh0Lmxlbmd0aCA+IDApIHtcbiAgICAgIHRleHQgPSB0ZXh0LmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgdGV4dC5zbGljZSgxKTtcbiAgICB9XG4gICAgaWYgKGkgPiAwKSB7XG4gICAgICBjb25zdCBwcmV2ID0gcHJlc2VudFtpIC0gMV07XG4gICAgICBjb25zdCB1c2VTZW1pY29sb24gPVxuICAgICAgICBibG9jay5yb2xlID09PSAnUElWT1QnICYmXG4gICAgICAgIChwcmV2LnJvbGUgPT09ICdUSEVTSVMnIHx8IHByZXYucm9sZSA9PT0gJ01BSU4gQ0xBVVNFJykgJiZcbiAgICAgICAgYmxvY2sudGV4dC5zdGFydHNXaXRoKCd5ZXQgJyk7XG4gICAgICBwYXJ0cy5wdXNoKHVzZVNlbWljb2xvbiA/IGA7ICR7dGV4dH1gIDogYCwgJHt0ZXh0fWApO1xuICAgIH0gZWxzZSB7XG4gICAgICBwYXJ0cy5wdXNoKHRleHQpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gYCR7cGFydHMuam9pbignJyl9LmA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUFycmFuZ2VtZW50KFxuICBkaXNwYXRjaDogRGlzcGF0Y2gsXG4gIHBsYWNlZElkczogKHN0cmluZyB8IG51bGwpW11cbik6IEV2YWx1YXRpb25SZXN1bHQge1xuICBjb25zdCBjb3VudCA9IGRpc3BhdGNoLmNsYXVzZXMubGVuZ3RoO1xuICBjb25zdCBieUlkID0gbmV3IE1hcDxzdHJpbmcsIENsYXVzZUJsb2NrPihcbiAgICBkaXNwYXRjaC5jbGF1c2VzLm1hcCgoYykgPT4gW2MuaWQsIGNdKVxuICApO1xuICBjb25zdCBibG9ja3M6IChDbGF1c2VCbG9jayB8IG51bGwpW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgY29uc3QgaWQgPSBwbGFjZWRJZHNbaV0gPz8gbnVsbDtcbiAgICBibG9ja3MucHVzaChpZCA/IGJ5SWQuZ2V0KGlkKSA/PyBudWxsIDogbnVsbCk7XG4gIH1cblxuICBjb25zdCB0YXJnZXRDdXJ2ZSA9IHRhcmdldEN1cnZlRm9yU3R5bGUoZGlzcGF0Y2gudGFyZ2V0U3R5bGUsIGNvdW50KTtcbiAgY29uc3QgcGxhY2VkQ291bnQgPSBibG9ja3MuZmlsdGVyKChiKSA9PiBiICE9PSBudWxsKS5sZW5ndGg7XG4gIGNvbnN0IGlzQ29tcGxldGUgPSBwbGFjZWRDb3VudCA9PT0gY291bnQ7XG5cbiAgY29uc3QgZmxhd1Nsb3RzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIGNvbnN0IGF0dGVudGlvbnM6IG51bWJlcltdID0gbmV3IEFycmF5KGNvdW50KS5maWxsKDAuMTQpO1xuXG4gIC8vIENvbXB1dGUgbGl2ZSByZWFkZXIgYXR0ZW50aW9uIHBlciBzbG90IGJhc2VkIG9uIGFjdHVhbCByaGV0b3JpY2FsIHBsYWNlbWVudFxuICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICBjb25zdCBiID0gYmxvY2tzW2ldO1xuICAgIGlmICghYikge1xuICAgICAgYXR0ZW50aW9uc1tpXSA9IDAuMTI7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgY29uc3QgdCA9IGNvdW50ID4gMSA/IGkgLyAoY291bnQgLSAxKSA6IDE7XG5cbiAgICBpZiAoYi5yb2xlID09PSAnTUFJTiBDTEFVU0UnKSB7XG4gICAgICBpZiAoZGlzcGF0Y2gudGFyZ2V0U3R5bGUgPT09ICdwZXJpb2RpYycpIHtcbiAgICAgICAgLy8gUGVyaW9kaWM6IHN0cm9uZyBvbmx5IGF0IHRoZSBlbmQ7IGVhcmx5IHBsYWNlbWVudCBkcm9wcyBsYXRlciBzdXNwZW5zZVxuICAgICAgICBhdHRlbnRpb25zW2ldID0gaSA9PT0gY291bnQgLSAxID8gMC45OCA6IDAuNzggLSB0ICogMC4xMjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEN1bXVsYXRpdmU6IGNvbW1hbmRpbmcgYXQgc2xvdCAwLCBtdWRkeSBpbiB0aGUgbWlkZGxlXG4gICAgICAgIGF0dGVudGlvbnNbaV0gPSBpID09PSAwID8gMC45NiA6IDAuNzI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChiLnJvbGUgPT09ICdUSEVTSVMnKSB7XG4gICAgICBhdHRlbnRpb25zW2ldID0gaSA9PT0gMSA/IDAuOTAgOiAwLjc0O1xuICAgIH0gZWxzZSBpZiAoYi5yb2xlID09PSAnQU5USVRIRVNJUycpIHtcbiAgICAgIGF0dGVudGlvbnNbaV0gPSBpID09PSBjb3VudCAtIDEgPyAwLjk3IDogMC43NjtcbiAgICB9IGVsc2UgaWYgKGIucm9sZSA9PT0gJ1BJVk9UJykge1xuICAgICAgYXR0ZW50aW9uc1tpXSA9IDAuNDI7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1PRElGSUVSXG4gICAgICBpZiAoZGlzcGF0Y2gudGFyZ2V0U3R5bGUgPT09ICdwZXJpb2RpYycpIHtcbiAgICAgICAgLy8gQ2hlY2sgaWYgbWFpbiBjbGF1c2UgYWxyZWFkeSBhcHBlYXJlZCBiZWZvcmUgdGhpcyBtb2RpZmllclxuICAgICAgICBjb25zdCBtYWluSWR4ID0gYmxvY2tzLmZpbmRJbmRleCgoeCkgPT4geD8ucm9sZSA9PT0gJ01BSU4gQ0xBVVNFJyk7XG4gICAgICAgIGlmIChtYWluSWR4ICE9PSAtMSAmJiBtYWluSWR4IDwgaSkge1xuICAgICAgICAgIC8vIFRyYWlsaW5nIGFmdGVyIHByZW1hdHVyZSBtYWluIGNsYXVzZSAtPiBhdHRlbnRpb24gc2FncyFcbiAgICAgICAgICBhdHRlbnRpb25zW2ldID0gTWF0aC5tYXgoMC4yOCwgMC41NiAtIChpIC0gbWFpbklkeCkgKiAwLjExKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSaXNpbmcgc3VzcGVuc2UgYmVmb3JlIG1haW4gY2xhdXNlXG4gICAgICAgICAgYXR0ZW50aW9uc1tpXSA9IDAuMzQgKyAwLjQ4ICogdDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChkaXNwYXRjaC50YXJnZXRTdHlsZSA9PT0gJ2N1bXVsYXRpdmUnKSB7XG4gICAgICAgIGNvbnN0IG1haW5JZHggPSBibG9ja3MuZmluZEluZGV4KCh4KSA9PiB4Py5yb2xlID09PSAnTUFJTiBDTEFVU0UnKTtcbiAgICAgICAgaWYgKG1haW5JZHggPT09IDApIHtcbiAgICAgICAgICAvLyBSb2xsaW5nIG1vbWVudHVtIHRyYWlsaW5nIHRoZSBvcGVuaW5nIG1haW4gY2xhdXNlXG4gICAgICAgICAgYXR0ZW50aW9uc1tpXSA9IE1hdGgubWF4KDAuNjQsIDAuODIgLSB0ICogMC4xNCk7XG4gICAgICAgIH0gZWxzZSBpZiAobWFpbklkeCA9PT0gLTEgfHwgaSA8IG1haW5JZHgpIHtcbiAgICAgICAgICAvLyBNb2RpZmllcnMgc3RhY2tlZCBiZWZvcmUgbWFpbiBjbGF1c2UgLT4gZmVlbHMgc3RhbGxlZCBmb3IgY3VtdWxhdGl2ZVxuICAgICAgICAgIGF0dGVudGlvbnNbaV0gPSAwLjM4ICsgaSAqIDAuMDY7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYXR0ZW50aW9uc1tpXSA9IDAuNTg7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEFudGl0aGV0aWNhbCBtb2RpZmllclxuICAgICAgICBhdHRlbnRpb25zW2ldID0gaSA9PT0gMCA/IDAuNTIgOiAwLjQ0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIFN0cnVjdHVyYWwgZGlhZ25vc3RpY3MgJiBzY29yaW5nXG4gIGxldCBzdHJ1Y3R1cmVTY29yZSA9IDA7XG4gIGxldCByaHl0aG1TY29yZSA9IDA7XG4gIGxldCBoZWFkbGluZSA9ICdEcmFmdCBpbiBQcm9ncmVzcyc7XG4gIGxldCBmZWVkYmFjayA9IGBQbGFjZSBhbGwgJHtjb3VudH0gY2xhdXNlIGJsb2NrcyBvbnRvIHRoZSB3b3JrYmVuY2ggdHJhY2suYDtcbiAgbGV0IGlzU3VjY2VzcyA9IGZhbHNlO1xuXG4gIGlmIChwbGFjZWRDb3VudCA9PT0gMCkge1xuICAgIGhlYWRsaW5lID0gJ0JsYW5rIFByb29mIFNoZWV0JztcbiAgICBmZWVkYmFjayA9IGRpc3BhdGNoLmJyaWVmO1xuICB9IGVsc2UgaWYgKGRpc3BhdGNoLnRhcmdldFN0eWxlID09PSAncGVyaW9kaWMnKSB7XG4gICAgY29uc3QgbWFpbklkeCA9IGJsb2Nrcy5maW5kSW5kZXgoKGIpID0+IGI/LnJvbGUgPT09ICdNQUlOIENMQVVTRScpO1xuICAgIGlmIChtYWluSWR4ID09PSAtMSkge1xuICAgICAgc3RydWN0dXJlU2NvcmUgPSBNYXRoLnJvdW5kKChwbGFjZWRDb3VudCAvIGNvdW50KSAqIDQ1KTtcbiAgICAgIHJoeXRobVNjb3JlID0gNTA7XG4gICAgICBoZWFkbGluZSA9ICdNaXNzaW5nIENsaW1heCBDbGF1c2UnO1xuICAgICAgZmVlZGJhY2sgPVxuICAgICAgICAnUGxhY2UgdGhlIE1BSU4gQ0xBVVNFIGluIHRoZSBmaW5hbCBzbG90IHRvIGNvbXBsZXRlIHRoZSBwZXJpb2RpYyBzdXNwZW5zZSBhcmMuJztcbiAgICB9IGVsc2UgaWYgKG1haW5JZHggIT09IGNvdW50IC0gMSkge1xuICAgICAgZmxhd1Nsb3RzLmFkZChtYWluSWR4KTtcbiAgICAgIGZvciAobGV0IGogPSBtYWluSWR4ICsgMTsgaiA8IGNvdW50OyBqKyspIHtcbiAgICAgICAgaWYgKGJsb2Nrc1tqXSkgZmxhd1Nsb3RzLmFkZChqKTtcbiAgICAgIH1cbiAgICAgIHN0cnVjdHVyZVNjb3JlID0gMzg7XG4gICAgICByaHl0aG1TY29yZSA9IDQ0O1xuICAgICAgaGVhZGxpbmUgPSAnU3VzcGVuc2UgQnJva2VuIEVhcmx5JztcbiAgICAgIGZlZWRiYWNrID1cbiAgICAgICAgJ01haW4gY2xhdXNlIGFycml2ZWQgdG9vIGVhcmx5ISBNb3ZlIHRoZSBNQUlOIENMQVVTRSB0byB0aGUgZmluYWwgc2xvdCBzbyBtb2RpZmllcnMgYnVpbGQgdGVuc2lvbiBmaXJzdC4nO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBNYWluIGNsYXVzZSBpcyBpbiB0aGUgZmluYWwgc2xvdCFcbiAgICAgIHN0cnVjdHVyZVNjb3JlID0gaXNDb21wbGV0ZSA/IDEwMCA6IE1hdGgucm91bmQoNTUgKyAocGxhY2VkQ291bnQgLyBjb3VudCkgKiAzNSk7XG4gICAgICAvLyBDaGVjayBzbW9vdGggZXNjYWxhdGlvbiBvZiBtb2RpZmllcnNcbiAgICAgIGxldCBvcmRlck1hdGNoZXMgPSAwO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBiID0gYmxvY2tzW2ldO1xuICAgICAgICBpZiAoYiAmJiBiLmlkZWFsSW5kZXggPT09IGkpIG9yZGVyTWF0Y2hlcysrO1xuICAgICAgfVxuICAgICAgY29uc3Qgb3JkZXJCb251cyA9IE1hdGgucm91bmQoKG9yZGVyTWF0Y2hlcyAvIChjb3VudCAtIDEpKSAqIDEyKTtcbiAgICAgIHJoeXRobVNjb3JlID0gaXNDb21wbGV0ZSA/IDg4ICsgb3JkZXJCb251cyA6IDcyO1xuICAgICAgaWYgKGlzQ29tcGxldGUpIHtcbiAgICAgICAgaXNTdWNjZXNzID0gdHJ1ZTtcbiAgICAgICAgaGVhZGxpbmUgPSAnTWFzdGVyZnVsIFBlcmlvZGljIENyZXNjZW5kbyc7XG4gICAgICAgIGZlZWRiYWNrID1cbiAgICAgICAgICBvcmRlck1hdGNoZXMgPT09IGNvdW50IC0gMVxuICAgICAgICAgICAgPyAnRmxhd2xlc3MgcmlzaW5nIGNhZGVuY2UhIEV2ZXJ5IG1vZGlmaWVyIHRpZ2h0ZW5zIHRoZSB0ZW5zaW9uIHVudGlsIHRoZSBmaW5hbCBjbGltYXggd29yZC4nXG4gICAgICAgICAgICA6ICdTdHJvbmcgcGVyaW9kaWMgc3VzcGVuc2UhIFdpdGhob2xkaW5nIHRoZSBtYWluIGNsYXVzZSB1bnRpbCB0aGUgZW5kIGRlbGl2ZXJzIGEgY3Jpc3AgY2xpbWF4Lic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBoZWFkbGluZSA9ICdDbGltYXggQW5jaG9yZWQgXHUyMDE0IEFkZCBNb2RpZmllcnMnO1xuICAgICAgICBmZWVkYmFjayA9XG4gICAgICAgICAgJ1lvdXIgTUFJTiBDTEFVU0UgaXMgbG9ja2VkIGF0IHRoZSBlbmQuIEZpbGwgdGhlIHByZWNlZGluZyBzbG90cyB0byBidWlsZCBzdXNwZW5zZS4nO1xuICAgICAgfVxuICAgIH1cbiAgfSBlbHNlIGlmIChkaXNwYXRjaC50YXJnZXRTdHlsZSA9PT0gJ2N1bXVsYXRpdmUnKSB7XG4gICAgY29uc3QgbWFpbklkeCA9IGJsb2Nrcy5maW5kSW5kZXgoKGIpID0+IGI/LnJvbGUgPT09ICdNQUlOIENMQVVTRScpO1xuICAgIGlmIChtYWluSWR4ID09PSAtMSkge1xuICAgICAgc3RydWN0dXJlU2NvcmUgPSBNYXRoLnJvdW5kKChwbGFjZWRDb3VudCAvIGNvdW50KSAqIDQ1KTtcbiAgICAgIHJoeXRobVNjb3JlID0gNDg7XG4gICAgICBoZWFkbGluZSA9ICdNaXNzaW5nIE9wZW5pbmcgQW5jaG9yJztcbiAgICAgIGZlZWRiYWNrID1cbiAgICAgICAgJ1BsYWNlIHRoZSBNQUlOIENMQVVTRSBpbiBTbG90IDEgdG8gbGF1bmNoIHRoZSBzZW50ZW5jZSB3aXRoIGltbWVkaWF0ZSBtb21lbnR1bS4nO1xuICAgIH0gZWxzZSBpZiAobWFpbklkeCAhPT0gMCkge1xuICAgICAgZmxhd1Nsb3RzLmFkZChtYWluSWR4KTtcbiAgICAgIGlmIChibG9ja3NbMF0pIGZsYXdTbG90cy5hZGQoMCk7XG4gICAgICBzdHJ1Y3R1cmVTY29yZSA9IDQwO1xuICAgICAgcmh5dGhtU2NvcmUgPSA0NjtcbiAgICAgIGhlYWRsaW5lID0gJ09wZW5pbmcgU3RhbGxlZCc7XG4gICAgICBmZWVkYmFjayA9XG4gICAgICAgICdUaGUgbWFpbiBjbGF1c2UgaXMgZGVsYXllZCEgTW92ZSB0aGUgTUFJTiBDTEFVU0UgdG8gU2xvdCAxIHNvIHRyYWlsaW5nIG1vZGlmaWVycyBjYW4gZmxvdyBiZWhpbmQgaXQuJztcbiAgICB9IGVsc2Uge1xuICAgICAgc3RydWN0dXJlU2NvcmUgPSBpc0NvbXBsZXRlID8gMTAwIDogTWF0aC5yb3VuZCg1NSArIChwbGFjZWRDb3VudCAvIGNvdW50KSAqIDM1KTtcbiAgICAgIGxldCBvcmRlck1hdGNoZXMgPSAwO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGIgPSBibG9ja3NbaV07XG4gICAgICAgIGlmIChiICYmIGIuaWRlYWxJbmRleCA9PT0gaSkgb3JkZXJNYXRjaGVzKys7XG4gICAgICB9XG4gICAgICBjb25zdCBvcmRlckJvbnVzID0gTWF0aC5yb3VuZCgob3JkZXJNYXRjaGVzIC8gKGNvdW50IC0gMSkpICogMTIpO1xuICAgICAgcmh5dGhtU2NvcmUgPSBpc0NvbXBsZXRlID8gODggKyBvcmRlckJvbnVzIDogNzQ7XG4gICAgICBpZiAoaXNDb21wbGV0ZSkge1xuICAgICAgICBpc1N1Y2Nlc3MgPSB0cnVlO1xuICAgICAgICBoZWFkbGluZSA9ICdFZmZvcnRsZXNzIEN1bXVsYXRpdmUgRmxvdyc7XG4gICAgICAgIGZlZWRiYWNrID1cbiAgICAgICAgICBvcmRlck1hdGNoZXMgPT09IGNvdW50IC0gMVxuICAgICAgICAgICAgPyAnU2lsa3kgbW9tZW50dW0hIFRoZSBvcGVuaW5nIGFuY2hvciBsYW5kcyBpbW1lZGlhdGVseSBhbmQgZWFjaCB0cmFpbGluZyBtb2RpZmllciBkZWVwZW5zIHRoZSBzY2VuZS4nXG4gICAgICAgICAgICA6ICdHcmVhdCBjdW11bGF0aXZlIHJoeXRobSEgTGVhZGluZyB3aXRoIHRoZSBtYWluIGNsYXVzZSBnaXZlcyB0aGUgdHJhaWxpbmcgZGV0YWlscyBzdHJvbmcgZm9yd2FyZCBwdWxsLic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBoZWFkbGluZSA9ICdBbmNob3IgU2V0IFx1MjAxNCBMYXllciBNb2RpZmllcnMnO1xuICAgICAgICBmZWVkYmFjayA9XG4gICAgICAgICAgJ0dyZWF0IHN0YXJ0ISBBZGQgdGhlIHJlbWFpbmluZyB0cmFpbGluZyBtb2RpZmllcnMgdG8gc3VzdGFpbiB0aGUgcm9sbGluZyByaHl0aG0uJztcbiAgICAgIH1cbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgLy8gQW50aXRoZXRpY2FsIC8gQmFsYW5jZWQgKDQgc2xvdHM6IFtNT0QgQSwgVEhFU0lTLCBQSVZPVCwgQU5USVRIRVNJU10pXG4gICAgY29uc3QgcGl2b3RJZHggPSBibG9ja3MuZmluZEluZGV4KChiKSA9PiBiPy5yb2xlID09PSAnUElWT1QnKTtcbiAgICBjb25zdCB0aGVzaXNJZHggPSBibG9ja3MuZmluZEluZGV4KChiKSA9PiBiPy5yb2xlID09PSAnVEhFU0lTJyk7XG4gICAgY29uc3QgYW50aUlkeCA9IGJsb2Nrcy5maW5kSW5kZXgoKGIpID0+IGI/LnJvbGUgPT09ICdBTlRJVEhFU0lTJyk7XG4gICAgY29uc3QgbW9kSWR4ID0gYmxvY2tzLmZpbmRJbmRleCgoYikgPT4gYj8ucm9sZSA9PT0gJ01PRElGSUVSJyk7XG5cbiAgICBsZXQgY29ycmVjdFNsb3RzID0gMDtcbiAgICBpZiAobW9kSWR4ID09PSAwKSBjb3JyZWN0U2xvdHMrKztcbiAgICBlbHNlIGlmIChtb2RJZHggIT09IC0xKSBmbGF3U2xvdHMuYWRkKG1vZElkeCk7XG5cbiAgICBpZiAodGhlc2lzSWR4ID09PSAxKSBjb3JyZWN0U2xvdHMrKztcbiAgICBlbHNlIGlmICh0aGVzaXNJZHggIT09IC0xKSBmbGF3U2xvdHMuYWRkKHRoZXNpc0lkeCk7XG5cbiAgICBpZiAocGl2b3RJZHggPT09IDIpIGNvcnJlY3RTbG90cysrO1xuICAgIGVsc2UgaWYgKHBpdm90SWR4ICE9PSAtMSkgZmxhd1Nsb3RzLmFkZChwaXZvdElkeCk7XG5cbiAgICBpZiAoYW50aUlkeCA9PT0gMykgY29ycmVjdFNsb3RzKys7XG4gICAgZWxzZSBpZiAoYW50aUlkeCAhPT0gLTEpIGZsYXdTbG90cy5hZGQoYW50aUlkeCk7XG5cbiAgICBpZiAoIWlzQ29tcGxldGUpIHtcbiAgICAgIHN0cnVjdHVyZVNjb3JlID0gTWF0aC5yb3VuZCgoY29ycmVjdFNsb3RzIC8gY291bnQpICogNzUpO1xuICAgICAgcmh5dGhtU2NvcmUgPSBNYXRoLnJvdW5kKDQwICsgKGNvcnJlY3RTbG90cyAvIGNvdW50KSAqIDQwKTtcbiAgICAgIGhlYWRsaW5lID0gJ0JhbGFuY2luZyB0aGUgSGFsdmVzJztcbiAgICAgIGZlZWRiYWNrID1cbiAgICAgICAgJ0J1aWxkIEhhbGYgQSAoU2V0dGluZyArIFRoZXNpcyksIHBsYWNlIHRoZSBDb250cmFzdCBQaXZvdCBpbiBTbG90IDMsIHRoZW4gZmluaXNoIHdpdGggdGhlIEFudGl0aGVzaXMuJztcbiAgICB9IGVsc2UgaWYgKGNvcnJlY3RTbG90cyA9PT0gY291bnQpIHtcbiAgICAgIGlzU3VjY2VzcyA9IHRydWU7XG4gICAgICBzdHJ1Y3R1cmVTY29yZSA9IDEwMDtcbiAgICAgIHJoeXRobVNjb3JlID0gOTg7XG4gICAgICBoZWFkbGluZSA9ICdSYXpvci1TaGFycCBBbnRpdGhlc2lzJztcbiAgICAgIGZlZWRiYWNrID1cbiAgICAgICAgJ1N5bW1ldHJpY2FsIHBlcmZlY3Rpb24hIFR3aW4gYXR0ZW50aW9uIHBlYWtzIG1pcnJvciBhY3Jvc3MgdGhlIGNvbnRyYXN0IHBpdm90IHdpdGggY3Jpc3AgYmFsYW5jZS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdHJ1Y3R1cmVTY29yZSA9IE1hdGgucm91bmQoKGNvcnJlY3RTbG90cyAvIGNvdW50KSAqIDcwKTtcbiAgICAgIHJoeXRobVNjb3JlID0gTWF0aC5yb3VuZCgzNSArIChjb3JyZWN0U2xvdHMgLyBjb3VudCkgKiA0NSk7XG4gICAgICBpZiAocGl2b3RJZHggIT09IDIpIHtcbiAgICAgICAgaGVhZGxpbmUgPSAnT2ZmLUNlbnRlciBDb250cmFzdCBQaXZvdCc7XG4gICAgICAgIGZlZWRiYWNrID1cbiAgICAgICAgICAnUGxhY2UgdGhlIENPTlRSQVNUIFBJVk9UIGluIFNsb3QgMyBzbyBpdCBjbGVhbmx5IGRpdmlkZXMgdGhlIG9wZW5pbmcgdGhlc2lzIGZyb20gdGhlIGNsb3NpbmcgYW50aXRoZXNpcy4nO1xuICAgICAgfSBlbHNlIGlmICh0aGVzaXNJZHggIT09IDEgfHwgYW50aUlkeCAhPT0gMykge1xuICAgICAgICBoZWFkbGluZSA9ICdVbmJhbGFuY2VkIFBhcmFsbGVsIENsYXVzZXMnO1xuICAgICAgICBmZWVkYmFjayA9XG4gICAgICAgICAgJ01pcnJvciB0aGUgdHdvIGNsYWltczogcGFpciBIYWxmIEEgc2V0dGluZyArIFRoZXNpcyBiZWZvcmUgdGhlIHBpdm90LCBhbmQgcGxhY2UgdGhlIEFudGl0aGVzaXMgaW4gdGhlIGZpbmFsIHNsb3QuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGhlYWRsaW5lID0gJ0NsdW5reSBQYXJhbGxlbCBSaHl0aG0nO1xuICAgICAgICBmZWVkYmFjayA9XG4gICAgICAgICAgJ0NoZWNrIHRoZSBwYWlyaW5nIG9mIGVhY2ggc2V0dGluZyB3aXRoIGl0cyBtYXRjaGluZyBjbGFpbSBzbyB0aGUgdHdvIGhhbHZlcyBtaXJyb3IgY2xlYW5seS4nO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNjb3JlID0gTWF0aC5taW4oXG4gICAgMTAwLFxuICAgIE1hdGgucm91bmQoc3RydWN0dXJlU2NvcmUgKiAwLjYgKyByaHl0aG1TY29yZSAqIDAuNClcbiAgKTtcblxuICAvLyBGaW5kIHBlYWsgc2xvdCBhbW9uZyBwbGFjZWQgY2xhdXNlc1xuICBsZXQgcGVha1Nsb3RJbmRleCA9IDA7XG4gIGxldCBwZWFrVmFsID0gLTE7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgIGlmIChibG9ja3NbaV0gJiYgYXR0ZW50aW9uc1tpXSA+IHBlYWtWYWwpIHtcbiAgICAgIHBlYWtWYWwgPSBhdHRlbnRpb25zW2ldO1xuICAgICAgcGVha1Nsb3RJbmRleCA9IGk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcG9pbnRzOiBIZWF0bWFwUG9pbnRbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICBjb25zdCBiID0gYmxvY2tzW2ldO1xuICAgIHBvaW50cy5wdXNoKHtcbiAgICAgIHNsb3RJbmRleDogaSxcbiAgICAgIGNsYXVzZUlkOiBiID8gYi5pZCA6IG51bGwsXG4gICAgICBsYWJlbDogYiA/IGIuc3VidGFnIDogYFNMT1QgJHtpICsgMX1gLFxuICAgICAgcm9sZTogYiA/IGIucm9sZSA6IG51bGwsXG4gICAgICBhdHRlbnRpb246IGF0dGVudGlvbnNbaV0sXG4gICAgICB0YXJnZXRBdHRlbnRpb246IHRhcmdldEN1cnZlW2ldLFxuICAgICAgaXNQZWFrOiBiICE9PSBudWxsICYmIGkgPT09IHBlYWtTbG90SW5kZXgsXG4gICAgICBpc0ZsYXc6IGZsYXdTbG90cy5oYXMoaSksXG4gICAgfSk7XG4gIH1cblxuICBjb25zdCBwZWFrQmxvY2sgPSBibG9ja3NbcGVha1Nsb3RJbmRleF07XG4gIGNvbnN0IHBlYWtMYWJlbCA9IHBlYWtCbG9ja1xuICAgID8gcGVha0Jsb2NrLmNsaW1heFdvcmRcbiAgICAgID8gYFBlYWs6IFwiJHtwZWFrQmxvY2suY2xpbWF4V29yZH1cImBcbiAgICAgIDogYFBlYWs6IFNsb3QgJHtwZWFrU2xvdEluZGV4ICsgMX0gKCR7cGVha0Jsb2NrLnN1YnRhZ30pYFxuICAgIDogJ0F3YWl0aW5nIENsYXVzZXMnO1xuXG4gIHJldHVybiB7XG4gICAgaXNDb21wbGV0ZSxcbiAgICBpc1N1Y2Nlc3MsXG4gICAgc2NvcmUsXG4gICAgc3RydWN0dXJlU2NvcmUsXG4gICAgcmh5dGhtU2NvcmUsXG4gICAgcGVha1Nsb3RJbmRleCxcbiAgICBwZWFrTGFiZWwsXG4gICAgaGVhZGxpbmUsXG4gICAgZmVlZGJhY2ssXG4gICAgZmxhd1Nsb3RzOiBBcnJheS5mcm9tKGZsYXdTbG90cyksXG4gICAgcG9pbnRzLFxuICAgIGFzc2VtYmxlZFNlbnRlbmNlOiBhc3NlbWJsZVNlbnRlbmNlKGJsb2NrcyksXG4gICAgY2xpbWF4V29yZDogZGlzcGF0Y2guY2xpbWF4V29yZCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IEV2YWx1YXRpb25SZXN1bHQsIEhlYXRtYXBQb2ludCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSGVhdG1hcFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAxO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgZGlzcGxheWVkSGVpZ2h0czogbnVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSB0YXJnZXRQb2ludHM6IEhlYXRtYXBQb2ludFtdID0gW107XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgaXNTdWNjZXNzID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIGhlYXRtYXAgY2FudmFzJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMTIwLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGggfHwgNjAwKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCg4OCwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCB8fCAxMjQpKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgc2V0RXZhbHVhdGlvbihldmFsUmVzdWx0OiBFdmFsdWF0aW9uUmVzdWx0KTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRQb2ludHMgPSBldmFsUmVzdWx0LnBvaW50cztcbiAgICB0aGlzLmlzU3VjY2VzcyA9IGV2YWxSZXN1bHQuaXNTdWNjZXNzO1xuICAgIHdoaWxlICh0aGlzLmRpc3BsYXllZEhlaWdodHMubGVuZ3RoIDwgZXZhbFJlc3VsdC5wb2ludHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmRpc3BsYXllZEhlaWdodHMucHVzaCgwLjEyKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZGlzcGxheWVkSGVpZ2h0cy5sZW5ndGggPiBldmFsUmVzdWx0LnBvaW50cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZGlzcGxheWVkSGVpZ2h0cy5sZW5ndGggPSBldmFsUmVzdWx0LnBvaW50cy5sZW5ndGg7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgY29uc3QgcmF0ZSA9IE1hdGgubWluKDEsIGR0ICogMTEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50YXJnZXRQb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMudGFyZ2V0UG9pbnRzW2ldLmF0dGVudGlvbjtcbiAgICAgIHRoaXMuZGlzcGxheWVkSGVpZ2h0c1tpXSArPSAodGFyZ2V0IC0gdGhpcy5kaXNwbGF5ZWRIZWlnaHRzW2ldKSAqIHJhdGU7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBjb25zdCBwdHMgPSB0aGlzLnRhcmdldFBvaW50cztcbiAgICBjb25zdCBuID0gcHRzLmxlbmd0aDtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gICAgaWYgKG4gPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHBhZExlZnQgPSAxODtcbiAgICBjb25zdCBwYWRSaWdodCA9IDE4O1xuICAgIGNvbnN0IHBhZFRvcCA9IDIyO1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDI0O1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoNDAsIHcgLSBwYWRMZWZ0IC0gcGFkUmlnaHQpO1xuICAgIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoMzYsIGggLSBwYWRUb3AgLSBwYWRCb3R0b20pO1xuICAgIGNvbnN0IGJhc2VsaW5lWSA9IHBhZFRvcCArIHBsb3RIO1xuXG4gICAgLy8gSG9yaXpvbnRhbCByZWZlcmVuY2UgcnVsZXMgKDI1JSwgNTAlLCA3NSUsIDEwMCUpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjgsIDI3LCAyNSwgMC4wOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGNvbnN0IGZyYWMgb2YgWzAuMjUsIDAuNSwgMC43NSwgMV0pIHtcbiAgICAgIGNvbnN0IHkgPSBiYXNlbGluZVkgLSBwbG90SCAqIGZyYWMgKyAwLjU7XG4gICAgICBjdHgubW92ZVRvKHBhZExlZnQsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkUmlnaHQsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBCYXNlbGluZSBydWxlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjgsIDI3LCAyNSwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZExlZnQsIGJhc2VsaW5lWSArIDAuNSk7XG4gICAgY3R4LmxpbmVUbyh3IC0gcGFkUmlnaHQsIGJhc2VsaW5lWSArIDAuNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3Qgc2xvdFN0ZXAgPSBwbG90VyAvIG47XG4gICAgY29uc3QgY2VudGVyczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdGFyZ2V0WTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gcGFkTGVmdCArIHNsb3RTdGVwICogKGkgKyAwLjUpO1xuICAgICAgY29uc3QgdmFsID0gdGhpcy5kaXNwbGF5ZWRIZWlnaHRzW2ldID8/IDAuMTI7XG4gICAgICBjb25zdCB5ID0gYmFzZWxpbmVZIC0gdmFsICogcGxvdEg7XG4gICAgICBjb25zdCB0YXJnZXRZID0gYmFzZWxpbmVZIC0gcHRzW2ldLnRhcmdldEF0dGVudGlvbiAqIHBsb3RIO1xuICAgICAgY2VudGVycy5wdXNoKHsgeDogY3gsIHksIHRhcmdldFkgfSk7XG4gICAgfVxuXG4gICAgLy8gMS4gVGFyZ2V0IHN0eWxpc3RpYyBjdXJ2ZSAoc3VidGxlIGRhc2hlZCBlZGl0b3JpYWwgZ3VpZGUpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDVdKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyOCwgMjcsIDI1LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICB0aGlzLnRyYWNlU21vb3RoQ3VydmUoXG4gICAgICBjdHgsXG4gICAgICBjZW50ZXJzLm1hcCgoYykgPT4gKHsgeDogYy54LCB5OiBjLnRhcmdldFkgfSkpXG4gICAgKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDIuIFdhcm0gaGlnaGxpZ2h0IGJhcnMgcGVyIHNsb3QgKG1vZGVybmlzdCBlcXVhbGl6ZXIgY29sdW1ucylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgcCA9IHB0c1tpXTtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMuZGlzcGxheWVkSGVpZ2h0c1tpXSA/PyAwLjEyO1xuICAgICAgY29uc3QgYmFySCA9IE1hdGgubWF4KDQsIHZhbCAqIHBsb3RIKTtcbiAgICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbig3Miwgc2xvdFN0ZXAgKiAwLjU0KTtcbiAgICAgIGNvbnN0IHggPSBjZW50ZXJzW2ldLnggLSBiYXJXICogMC41O1xuICAgICAgY29uc3QgeSA9IGJhc2VsaW5lWSAtIGJhckg7XG5cbiAgICAgIGlmICghcC5jbGF1c2VJZCkge1xuICAgICAgICAvLyBFbXB0eSBzbG90IHN1YnRsZSBwbGFjZWhvbGRlclxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjgsIDI3LCAyNSwgMC4wNiknO1xuICAgICAgICBjdHguZmlsbFJlY3QoeCwgYmFzZWxpbmVZIC0gOCwgYmFyVywgOCk7XG4gICAgICB9IGVsc2UgaWYgKHAuaXNGbGF3KSB7XG4gICAgICAgIC8vIFJoeXRobSBmbGF3IGRpYWdub3N0aWMgdGVycmFjb3R0YS1jcmltc29uIGJhclxuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNzggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiA2KSAqIDAuMTY7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoeCwgeSwgeCwgYmFzZWxpbmVZKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMTk2LCA1NCwgNDIsICR7cHVsc2V9KWApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxOTYsIDU0LCA0MiwgMC4xOCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCh4LCB5LCBiYXJXLCBiYXJIKTtcblxuICAgICAgICAvLyBUb3Agd2FybmluZyBjYXBcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjQjgyRTIyJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KHgsIHksIGJhclcsIDMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gV2FybSBhbWJlciAvIG9jaHJlIC8gdGVycmFjb3R0YSBncmFkaWVudCBoaWdobGlnaHQgYmFyXG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoeCwgeSwgeCwgYmFzZWxpbmVZKTtcbiAgICAgICAgaWYgKHAuaXNQZWFrKSB7XG4gICAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgdGhpcy5pc1N1Y2Nlc3MgPyAnI0M4NEIzMScgOiAnI0Q5NkIyNycpO1xuICAgICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyNFNkE2M0UnKTtcbiAgICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMzAsIDE2NiwgNjIsIDAuMTYpJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyNERjkzMzInKTtcbiAgICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjY1LCAncmdiYSgyMzAsIDE2NiwgNjIsIDAuNDUpJyk7XG4gICAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjMwLCAxNjYsIDYyLCAwLjEpJyk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCh4LCB5LCBiYXJXLCBiYXJIKTtcblxuICAgICAgICAvLyBDcmlzcCBtb2Rlcm5pc3QgdG9wIGFjY2VudCBiYXJcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuaXNQZWFrID8gJyNDODRCMzEnIDogJyNDOTdCMjQnO1xuICAgICAgICBjdHguZmlsbFJlY3QoeCwgeSwgYmFyVywgMyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNsb3QgbGFiZWwgYWxvbmcgYm90dG9tXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuaXNGbGF3XG4gICAgICAgID8gJyNCODJFMjInXG4gICAgICAgIDogcC5jbGF1c2VJZFxuICAgICAgICAgID8gJyMzRjNCMzQnXG4gICAgICAgICAgOiAncmdiYSgyOCwgMjcsIDI1LCAwLjM4KSc7XG4gICAgICBjdHguZmlsbFRleHQocC5sYWJlbCwgY2VudGVyc1tpXS54LCBoIC0gNyk7XG4gICAgfVxuXG4gICAgLy8gMy4gU21vb3RoIExpdmUgQXR0ZW50aW9uIEN1cnZlICsgc29mdCB3YXJtIHVuZGVyLWZpbGxcbiAgICBpZiAoY2VudGVycy5sZW5ndGggPj0gMikge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIHRoaXMudHJhY2VTbW9vdGhDdXJ2ZShcbiAgICAgICAgY3R4LFxuICAgICAgICBjZW50ZXJzLm1hcCgoYykgPT4gKHsgeDogYy54LCB5OiBjLnkgfSkpXG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5pc1N1Y2Nlc3MgPyAnI0M4NEIzMScgOiAnI0I4NjIxQic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBEYXRhIG5vZGVzICYgcHVsc2luZyBQZWFrIHJpbmdcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgcCA9IHB0c1tpXTtcbiAgICAgIGlmICghcC5jbGF1c2VJZCkgY29udGludWU7XG4gICAgICBjb25zdCB7IHgsIHkgfSA9IGNlbnRlcnNbaV07XG5cbiAgICAgIGlmIChwLmlzUGVhayAmJiAhcC5pc0ZsYXcpIHtcbiAgICAgICAgY29uc3QgcmluZ1IgPSA3ICsgTWF0aC5zaW4odGhpcy50aW1lICogNC4yKSAqIDIuMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgsIHksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwMCwgNzUsIDQ5LCAwLjQyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBQZWFrIHRhZyBhYm92ZSBub2RlXG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjQzg0QjMxJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdQRUFLJywgeCwgTWF0aC5tYXgoMTEsIHkgLSAxMCkpO1xuICAgICAgfSBlbHNlIGlmIChwLmlzRmxhdykge1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0I4MkUyMic7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnRkxBVycsIHgsIE1hdGgubWF4KDExLCB5IC0gOSkpO1xuICAgICAgfVxuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIHAuaXNQZWFrID8gNC41IDogMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcC5pc0ZsYXdcbiAgICAgICAgPyAnI0I4MkUyMidcbiAgICAgICAgOiBwLmlzUGVha1xuICAgICAgICAgID8gJyNDODRCMzEnXG4gICAgICAgICAgOiAnI0ZGRkRGOSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLmlzRmxhdyA/ICcjRkZGREY5JyA6ICcjMUIxQTE3JztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyYWNlU21vb3RoQ3VydmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcHRzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXVxuICApOiB2b2lkIHtcbiAgICBpZiAocHRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgaWYgKHB0cy5sZW5ndGggPT09IDIpIHtcbiAgICAgIGN0eC5saW5lVG8ocHRzWzFdLngsIHB0c1sxXS55KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBwMCA9IHB0c1tNYXRoLm1heCgwLCBpIC0gMSldO1xuICAgICAgY29uc3QgcDEgPSBwdHNbaV07XG4gICAgICBjb25zdCBwMiA9IHB0c1tpICsgMV07XG4gICAgICBjb25zdCBwMyA9IHB0c1tNYXRoLm1pbihwdHMubGVuZ3RoIC0gMSwgaSArIDIpXTtcbiAgICAgIGNvbnN0IGNwMXggPSBwMS54ICsgKHAyLnggLSBwMC54KSAvIDY7XG4gICAgICBjb25zdCBjcDF5ID0gcDEueSArIChwMi55IC0gcDAueSkgLyA2O1xuICAgICAgY29uc3QgY3AyeCA9IHAyLnggLSAocDMueCAtIHAxLngpIC8gNjtcbiAgICAgIGNvbnN0IGNwMnkgPSBwMi55IC0gKHAzLnkgLSBwMS55KSAvIDY7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyhjcDF4LCBjcDF5LCBjcDJ4LCBjcDJ5LCBwMi54LCBwMi55KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbnRlcmZhY2UgU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb0JhY2tkcm9wIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAxO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgbW9kZTogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdjbGltYXgnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgZm9jdXNJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciBzdHVkaW8gY2FudmFzJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBzZXRNb2RlKG1vZGU6ICd0aXRsZScgfCAncGxheWluZycgfCAnY2xpbWF4JyB8ICdnYW1lb3ZlcicpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICB9XG5cbiAgYnVyc3RDbGltYXgoKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjQ0O1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbJyNEOTgyMkInLCAnI0U2QTYzRScsICcjQzg0QjMxJywgJyMxQjFBMTcnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAzNiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGVlZCA9IDc1ICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQwLFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDM1LFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjY1LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgY29uc3QgdGFyZ2V0Rm9jdXMgPSB0aGlzLm1vZGUgPT09ICdjbGltYXgnID8gMSA6IDA7XG4gICAgdGhpcy5mb2N1c0ludGVuc2l0eSArPSAodGFyZ2V0Rm9jdXMgLSB0aGlzLmZvY3VzSW50ZW5zaXR5KSAqIE1hdGgubWluKDEsIGR0ICogNik7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnggKj0gMC45NjtcbiAgICAgIHMudnkgPSBzLnZ5ICogMC45NiArIDkwICogZHQ7XG4gICAgICBzLmFscGhhID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgLy8gV2FybSBhcmNoaXZhbCBjb3R0b24gcGFwZXIgYmFzZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y1RUZFNCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIHdhcm0gcmFkaWFsIHN0dWRpbyBsYW1wIHdhc2hcbiAgICBjb25zdCBsYW1wID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdyAqIDAuNSxcbiAgICAgIGggKiAwLjIyLFxuICAgICAgMjAsXG4gICAgICB3ICogMC41LFxuICAgICAgaCAqIDAuNDUsXG4gICAgICBNYXRoLm1heCh3LCBoKSAqIDAuODVcbiAgICApO1xuICAgIGxhbXAuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjUwLCAyMzgsIDAuNzUpJyk7XG4gICAgbGFtcC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjI5LCAyMTcsIDE5NiwgMC4yOCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGFtcDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTd2lzcyBtb2Rlcm5pc3QgYmFzZWxpbmUgZ3JpZFxuICAgIGNvbnN0IGdyaWRTdGVwID0gdyA8IDUyMCA/IDI4IDogMzY7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjgsIDI3LCAyNSwgMC4wNDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IGdyaWRTdGVwOyB4IDwgdzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgMC41LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDAuNSwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSBncmlkU3RlcDsgeSA8IGg7IHkgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSArIDAuNSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkgKyAwLjUpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgcmVnaXN0cmF0aW9uIG1hcmtzIGluIGNvcm5lcnNcbiAgICB0aGlzLmRyYXdSZWdpc3RyYXRpb25NYXJrcyhjdHgsIHcsIGgpO1xuXG4gICAgLy8gQW5pbWF0ZWQga2luZXRpYyBlbXBoYXNpcyB3YXZlIG9uIFRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd1RpdGxlV2F2ZShjdHgsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIENsaW1heCBmb2N1cyB6b29tIHNwb3RsaWdodCB2aWduZXR0ZVxuICAgIGlmICh0aGlzLmZvY3VzSW50ZW5zaXR5ID4gMC4wMSkge1xuICAgICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICB3ICogMC41LFxuICAgICAgICBoICogMC40NSxcbiAgICAgICAgTWF0aC5taW4odywgaCkgKiAwLjE0LFxuICAgICAgICB3ICogMC41LFxuICAgICAgICBoICogMC40NSxcbiAgICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjcyXG4gICAgICApO1xuICAgICAgdmlnLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyMzAsIDE2NiwgNjIsICR7MC4xNCAqIHRoaXMuZm9jdXNJbnRlbnNpdHl9KWApO1xuICAgICAgdmlnLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgyNywgMjYsIDIzLCAkezAuMjggKiB0aGlzLmZvY3VzSW50ZW5zaXR5fSlgKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gQ2xpbWF4IGNlbGVicmF0b3J5IGVkaXRvcmlhbCBzcGFya3NcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzLmFscGhhICogMC45O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHgudHJhbnNsYXRlKHMueCwgcy55KTtcbiAgICAgIGN0eC5yb3RhdGUocy5saWZlICogNCk7XG4gICAgICBjdHguZmlsbFJlY3QoLXMuc2l6ZSAqIDAuNSwgLXMuc2l6ZSAqIDAuNSwgcy5zaXplLCBzLnNpemUgKiAwLjU1KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmVnaXN0cmF0aW9uTWFya3MoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwYWQgPSAxNjtcbiAgICBjb25zdCBhcm0gPSA4O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI4LCAyNywgMjUsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBjb3JuZXJzID0gW1xuICAgICAgW3BhZCwgcGFkXSxcbiAgICAgIFt3IC0gcGFkLCBwYWRdLFxuICAgICAgW3BhZCwgaCAtIHBhZF0sXG4gICAgICBbdyAtIHBhZCwgaCAtIHBhZF0sXG4gICAgXTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChjb25zdCBbY3gsIGN5XSBvZiBjb3JuZXJzKSB7XG4gICAgICBjdHgubW92ZVRvKGN4IC0gYXJtLCBjeSk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgYXJtLCBjeSk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBjeSAtIGFybSk7XG4gICAgICBjdHgubGluZVRvKGN4LCBjeSArIGFybSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlV2F2ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJhcnMgPSB3IDwgNTIwID8gMTggOiAzNDtcbiAgICBjb25zdCBtYXJnaW5YID0gdyAqIDAuMDg7XG4gICAgY29uc3Qgc3BhblcgPSB3IC0gbWFyZ2luWCAqIDI7XG4gICAgY29uc3QgYmFzZVkgPSBoICogMC44NjtcbiAgICBjb25zdCBtYXhCYXJIID0gaCAqIDAuMjY7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWF4KDYsIChzcGFuVyAvIGJhcnMpICogMC41Nik7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmFyczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIChiYXJzIC0gMSk7XG4gICAgICAvLyBQZXJpb2RpYyByaXNpbmcgZW52ZWxvcGUgZ2VudGx5IGJyZWF0aGluZyBvdmVyIHRpbWVcbiAgICAgIGNvbnN0IHBlcmlvZGljID0gMC4yICsgMC43MiAqIE1hdGgucG93KHQsIDEuNSk7XG4gICAgICBjb25zdCB3YXZlID1cbiAgICAgICAgTWF0aC5zaW4odCAqIE1hdGguUEkgKiAzIC0gdGhpcy50aW1lICogMS4xNSkgKiAwLjEyICtcbiAgICAgICAgTWF0aC5jb3ModCAqIE1hdGguUEkgKiAxLjUgKyB0aGlzLnRpbWUgKiAwLjY1KSAqIDAuMDg7XG4gICAgICBjb25zdCB2YWwgPSBNYXRoLm1heCgwLjEyLCBNYXRoLm1pbigxLCBwZXJpb2RpYyArIHdhdmUpKTtcbiAgICAgIGNvbnN0IGJoID0gdmFsICogbWF4QmFySDtcbiAgICAgIGNvbnN0IHggPSBtYXJnaW5YICsgdCAqIHNwYW5XIC0gYmFyVyAqIDAuNTtcblxuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh4LCBiYXNlWSAtIGJoLCB4LCBiYXNlWSk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMDAsIDc1LCA0OSwgMC4zNCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDIxNywgMTMwLCA0MywgMC4yNCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzMCwgMTY2LCA2MiwgMC4wNCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KHgsIGJhc2VZIC0gYmgsIGJhclcsIGJoKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggYW1iZXIgZW1waGFzaXMgY3VydmUgcmlkaW5nIGFib3ZlIGJhcnNcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNjA7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyA2MDtcbiAgICAgIGNvbnN0IHBlcmlvZGljID0gMC4yICsgMC43MiAqIE1hdGgucG93KHQsIDEuNSk7XG4gICAgICBjb25zdCB3YXZlID1cbiAgICAgICAgTWF0aC5zaW4odCAqIE1hdGguUEkgKiAzIC0gdGhpcy50aW1lICogMS4xNSkgKiAwLjEyICtcbiAgICAgICAgTWF0aC5jb3ModCAqIE1hdGguUEkgKiAxLjUgKyB0aGlzLnRpbWUgKiAwLjY1KSAqIDAuMDg7XG4gICAgICBjb25zdCB2YWwgPSBNYXRoLm1heCgwLjEyLCBNYXRoLm1pbigxLCBwZXJpb2RpYyArIHdhdmUpKTtcbiAgICAgIGNvbnN0IHggPSBtYXJnaW5YICsgdCAqIHNwYW5XO1xuICAgICAgY29uc3QgeSA9IGJhc2VZIC0gdmFsICogbWF4QmFySCAtIDg7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjAwLCA3NSwgNDksIDAuNDIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTdHVkaW9BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRElTUEFUQ0hFUyB9IGZyb20gJy4vZGlzcGF0Y2hlcyc7XG5pbXBvcnQgeyBldmFsdWF0ZUFycmFuZ2VtZW50IH0gZnJvbSAnLi9ldmFsdWF0b3InO1xuaW1wb3J0IHsgSGVhdG1hcFJlbmRlcmVyIH0gZnJvbSAnLi9oZWF0bWFwQ2FudmFzJztcbmltcG9ydCB7IFN0dWRpb0JhY2tkcm9wIH0gZnJvbSAnLi9zdHVkaW9DYW52YXMnO1xuaW1wb3J0IHR5cGUge1xuICBDbGF1c2VCbG9jayxcbiAgRGlzcGF0Y2gsXG4gIEV2YWx1YXRpb25SZXN1bHQsXG4gIEdhbWVNb2RlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgaGlnaFNjb3JlU3R1ZGlvOiAwLFxuICBoaWdoU2NvcmVSdXNoOiAwLFxuICBjb21wbGV0ZWRJZHM6IFtdLFxuICBiZXN0U2NvcmVzOiB7fSxcbn07XG5cbmNsYXNzIFN5bnRheFNjdWxwdG9yR2FtZSB7XG4gIHByaXZhdGUgYmFja2Ryb3A6IFN0dWRpb0JhY2tkcm9wO1xuICBwcml2YXRlIGhlYXRtYXA6IEhlYXRtYXBSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBTdHVkaW9BdWRpbygpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAnc3R1ZGlvJztcbiAgcHJpdmF0ZSBkaXNwYXRjaEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBwbGFjZWRJZHM6IChzdHJpbmcgfCBudWxsKVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRDbGF1c2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZXZhbHVhdGlvbjogRXZhbHVhdGlvblJlc3VsdDtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IDQ1O1xuICBwcml2YXRlIG1heFRpbWUgPSA0NTtcbiAgcHJpdmF0ZSBsYXN0V2hvbGVTZWNvbmQgPSA0NTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoaW50VXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbiAgLy8gUG9pbnRlciBkcmFnIHN0YXRlXG4gIHByaXZhdGUgZHJhZ0NsYXVzZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnRnJvbVNsb3Q6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdHaG9zdDogSFRNTEVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICAvLyBBbmltYXRpb24gbG9vcFxuICBwcml2YXRlIGxhc3RGcmFtZU1zID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgd29ya2JlbmNoRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya2JlbmNoJykhO1xuICBwcml2YXRlIGNsaW1heE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xpbWF4LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSBkaXNwYXRjaENvdW50ZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNwYXRjaC1jb3VudGVyJykhO1xuICBwcml2YXRlIHNjb3JlVmFsdWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS12YWx1ZScpITtcbiAgcHJpdmF0ZSBtb2RlQmFkZ2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kZS10b2dnbGUtYnRuJykhO1xuICBwcml2YXRlIG11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSE7XG4gIHByaXZhdGUgcnVzaEJhcldyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncnVzaC1iYXItd3JhcCcpITtcbiAgcHJpdmF0ZSBydXNoQmFyRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydXNoLWJhci1maWxsJykhO1xuICBwcml2YXRlIHJ1c2hUaW1lclRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncnVzaC10aW1lci10ZXh0JykhO1xuXG4gIHByaXZhdGUgZGlzcGF0Y2hMb2NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNwYXRjaC1sb2NhdGlvbicpITtcbiAgcHJpdmF0ZSBkaXNwYXRjaFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzcGF0Y2gtdGl0bGUnKSE7XG4gIHByaXZhdGUgdGFyZ2V0UGlsbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1zdHlsZS1waWxsJykhO1xuICBwcml2YXRlIHRhcmdldEdvYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtZ29hbC10ZXh0JykhO1xuICBwcml2YXRlIGRpc3BhdGNoQnJpZWZFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNwYXRjaC1icmllZicpITtcblxuICBwcml2YXRlIGxpdmVTZW50ZW5jZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xpdmUtc2VudGVuY2UnKSE7XG4gIHByaXZhdGUgYXR0ZW50aW9uU2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdHRlbnRpb24tc2NvcmUnKSE7XG4gIHByaXZhdGUgcGVha0JhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGVhay1iYWRnZScpITtcbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBmZWVkYmFja0hlYWRsaW5lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2staGVhZGxpbmUnKSE7XG4gIHByaXZhdGUgZmVlZGJhY2tCb2R5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYm9keScpITtcblxuICBwcml2YXRlIHRyYWNrU2xvdHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmFjay1zbG90cycpITtcbiAgcHJpdmF0ZSBjbGF1c2VUcmF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xhdXNlLXRyYXknKSE7XG4gIHByaXZhdGUgcHVibGlzaEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdWJsaXNoLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlc2V0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc2V0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGhpbnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBDbGltYXggbW9kYWwgcmVmc1xuICBwcml2YXRlIGNsaW1heFN0eWxlVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsaW1heC1zdHlsZS10YWcnKSE7XG4gIHByaXZhdGUgY2xpbWF4U2VudGVuY2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGltYXgtc2VudGVuY2UnKSE7XG4gIHByaXZhdGUgY2xpbWF4V29yZEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsaW1heC13b3JkLWJhZGdlJykhO1xuICBwcml2YXRlIGNsaW1heFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xpbWF4LXNjb3JlLW51bScpITtcbiAgcHJpdmF0ZSBjbGltYXhCb251c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsaW1heC1ib251cy10ZXh0JykhO1xuICBwcml2YXRlIGNsaW1heE5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xpbWF4LW5leHQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gR2FtZSBPdmVyIC8gQ29tcGxldGlvbiByZWZzXG4gIHByaXZhdGUgZ2FtZW92ZXJLaWNrZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1raWNrZXInKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXRpdGxlJykhO1xuICBwcml2YXRlIGdhbWVvdmVyU3VtbWFyeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXN1bW1hcnknKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLWZpbmFsLXNjb3JlJykhO1xuICBwcml2YXRlIGdhbWVvdmVyQ291bnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1jb21wbGV0ZWQtY291bnQnKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJCZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItYmVzdC1zY29yZScpITtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBzdHVkaW9DYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3R1ZGlvLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGhlYXRtYXBDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVhdG1hcC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmJhY2tkcm9wID0gbmV3IFN0dWRpb0JhY2tkcm9wKHN0dWRpb0NhbnZhcyk7XG4gICAgdGhpcy5oZWF0bWFwID0gbmV3IEhlYXRtYXBSZW5kZXJlcihoZWF0bWFwQ2FudmFzKTtcbiAgICB0aGlzLmV2YWx1YXRpb24gPSBldmFsdWF0ZUFycmFuZ2VtZW50KHRoaXMuY3VycmVudERpc3BhdGNoKCksIFtdKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmJvb3RzdHJhcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGxTZXR0bGVkKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeSxcbiAgICAgIHRoaXMuYXVkaW8uaW5pdCgpLFxuICAgICAgbG9hZFN0YXRlPFNhdmVEYXRhPignc3ludGF4LXNjdWxwdG9yLXNhdmUtdjEnLCBERUZBVUxUX1NBVkUpLnRoZW4oKGQpID0+IHtcbiAgICAgICAgaWYgKGQpIHRoaXMuc2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgLi4uZCB9O1xuICAgICAgfSksXG4gICAgXSk7XG5cbiAgICB0aGlzLmxvYWREaXNwYXRjaCgwKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB0aGlzLnN5bmNTY3JlZW5WaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudERpc3BhdGNoKCk6IERpc3BhdGNoIHtcbiAgICByZXR1cm4gRElTUEFUQ0hFU1t0aGlzLmRpc3BhdGNoSW5kZXggJSBESVNQQVRDSEVTLmxlbmd0aF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMuYmFja2Ryb3AucmVzaXplKCk7XG4gICAgICB0aGlzLmhlYXRtYXAucmVzaXplKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUaXRsZSBDVEFzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LXN0dWRpby1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0UnVuKCdzdHVkaW8nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtcnVzaC1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0UnVuKCdydXNoJyk7XG4gICAgfSk7XG5cbiAgICAvLyBIZWFkZXIgY29udHJvbHNcbiAgICB0aGlzLm1vZGVCYWRnZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2soKTtcbiAgICAgIGNvbnN0IG5leHRNb2RlOiBHYW1lTW9kZSA9IHRoaXMubW9kZSA9PT0gJ3N0dWRpbycgPyAncnVzaCcgOiAnc3R1ZGlvJztcbiAgICAgIHRoaXMuc3RhcnRSdW4obmV4dE1vZGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIFdvcmtiZW5jaCBhY3Rpb24gYnV0dG9uc1xuICAgIHRoaXMucHVibGlzaEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMucHVibGlzaEN1cnJlbnQoKSk7XG4gICAgdGhpcy5yZXNldEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2soKTtcbiAgICAgIHRoaXMucmVzZXRDdXJyZW50RGlzcGF0Y2goKTtcbiAgICB9KTtcbiAgICB0aGlzLmhpbnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFwcGx5SGludCgpKTtcblxuICAgIC8vIENsaW1heCAmIEdhbWVvdmVyIENUQXNcbiAgICB0aGlzLmNsaW1heE5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkdmFuY2VEaXNwYXRjaCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV0cnktc3R1ZGlvLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRSdW4oJ3N0dWRpbycpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXRyeS1ydXNoLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRSdW4oJ3J1c2gnKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0UnVuKCdzdHVkaW8nKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdjbGltYXgnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZURpc3BhdGNoKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRSdW4odGhpcy5tb2RlKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UGljaygpO1xuICAgICAgICB0aGlzLnJlc2V0Q3VycmVudERpc3BhdGNoKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5wdWJsaXNoQ3VycmVudCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICBpZiAoIXRoaXMuc2VsZWN0ZWRDbGF1c2VJZCAmJiB0aGlzLnBsYWNlZElkc1swXSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9IHRoaXMucGxhY2VkSWRzWzBdO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhdXNlSWQpIHtcbiAgICAgICAgICBjb25zdCBpZHggPSB0aGlzLnBsYWNlZElkcy5pbmRleE9mKHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCk7XG4gICAgICAgICAgaWYgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgIGNvbnN0IHRhcmdldCA9XG4gICAgICAgICAgICAgIGUua2V5ID09PSAnQXJyb3dMZWZ0J1xuICAgICAgICAgICAgICAgID8gTWF0aC5tYXgoMCwgaWR4IC0gMSlcbiAgICAgICAgICAgICAgICA6IE1hdGgubWluKHRoaXMucGxhY2VkSWRzLmxlbmd0aCAtIDEsIGlkeCArIDEpO1xuICAgICAgICAgICAgaWYgKHRhcmdldCAhPT0gaWR4KSB7XG4gICAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICAgICAgdGhpcy5zd2FwU2xvdHMoaWR4LCB0YXJnZXQpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICgvXlsxLTVdJC8udGVzdChlLmtleSkpIHtcbiAgICAgICAgY29uc3QgbnVtID0gcGFyc2VJbnQoZS5rZXksIDEwKSAtIDE7XG4gICAgICAgIGNvbnN0IGRpc3BhdGNoID0gdGhpcy5jdXJyZW50RGlzcGF0Y2goKTtcbiAgICAgICAgaWYgKG51bSA8IGRpc3BhdGNoLmNsYXVzZXMubGVuZ3RoKSB7XG4gICAgICAgICAgY29uc3QgdHJheUNsYXVzZXMgPSB0aGlzLmdldFVucGxhY2VkQ2xhdXNlcygpO1xuICAgICAgICAgIGlmICh0cmF5Q2xhdXNlc1tudW1dKSB7XG4gICAgICAgICAgICB0aGlzLnBsYWNlSW5OZXh0T3BlblNsb3QodHJheUNsYXVzZXNbbnVtXS5pZCk7XG4gICAgICAgICAgfSBlbHNlIGlmICh0aGlzLnBsYWNlZElkc1tudW1dKSB7XG4gICAgICAgICAgICAvLyBTZWxlY3Qgb3Igc3dhcCB3aXRoIGN1cnJlbnRseSBzZWxlY3RlZCB0cmFjayBzbG90XG4gICAgICAgICAgICBjb25zdCBjbGlja2VkSWQgPSB0aGlzLnBsYWNlZElkc1tudW1dITtcbiAgICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgJiYgdGhpcy5zZWxlY3RlZENsYXVzZUlkICE9PSBjbGlja2VkSWQpIHtcbiAgICAgICAgICAgICAgY29uc3QgcHJldklkeCA9IHRoaXMucGxhY2VkSWRzLmluZGV4T2YodGhpcy5zZWxlY3RlZENsYXVzZUlkKTtcbiAgICAgICAgICAgICAgaWYgKHByZXZJZHggIT09IC0xKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5zd2FwU2xvdHMocHJldklkeCwgbnVtKTtcbiAgICAgICAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPSBudWxsO1xuICAgICAgICAgICAgICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9IGNsaWNrZWRJZDtcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5UGljaygpO1xuICAgICAgICAgICAgICB0aGlzLnJlbmRlcldvcmtiZW5jaCgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZS91cCBmb3Igc21vb3RoIGRyYWcgJiBkcm9wXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCB0aGlzLm9uUG9pbnRlclVwKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bihtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTbmFwKDEuMDgpO1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuY29tcGxldGVkQ291bnQgPSAwO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYmFja2Ryb3Auc2V0TW9kZSgncGxheWluZycpO1xuICAgIHRoaXMubG9hZERpc3BhdGNoKDApO1xuICAgIHRoaXMuc3luY1NjcmVlblZpc2liaWxpdHkoKTtcbiAgICAvLyBFbnN1cmUgaGVhdG1hcCBjYW52YXMgcmVzaXplcyBhY2N1cmF0ZWx5IG9uY2Ugd29ya2JlbmNoIGlzIHZpc2libGVcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5oZWF0bWFwLnJlc2l6ZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZERpc3BhdGNoKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRpc3BhdGNoSW5kZXggPSBpbmRleDtcbiAgICBjb25zdCBkaXNwYXRjaCA9IHRoaXMuY3VycmVudERpc3BhdGNoKCk7XG4gICAgLy8gUHJlLWxvYWQgdGhlIHJhdyBzaHVmZmxlZCBleHBlZGl0aW9uIGRyYWZ0IGRpcmVjdGx5IG9udG8gdGhlIGFzc2VtYmx5IHRyYWNrXG4gICAgLy8gc28gdGhlIGxpdmUgcHJvc2UgYW5kIFJlYWRlciBBdHRlbnRpb24gSGVhdG1hcCBhcmUgaW1tZWRpYXRlbHkgdmlzaWJsZSFcbiAgICB0aGlzLnBsYWNlZElkcyA9IFsuLi5kaXNwYXRjaC5pbml0aWFsT3JkZXJdO1xuICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9IG51bGw7XG4gICAgdGhpcy5oaW50VXNlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5tYXhUaW1lID0gZGlzcGF0Y2gucnVzaFNlY29uZHM7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gZGlzcGF0Y2gucnVzaFNlY29uZHM7XG4gICAgdGhpcy5sYXN0V2hvbGVTZWNvbmQgPSBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKTtcblxuICAgIHRoaXMucmVjb21wdXRlRXZhbHVhdGlvbigpO1xuICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKCk7XG4gICAgdGhpcy51cGRhdGVIZWFkZXJIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDdXJyZW50RGlzcGF0Y2goKTogdm9pZCB7XG4gICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmN1cnJlbnREaXNwYXRjaCgpO1xuICAgIHRoaXMucGxhY2VkSWRzID0gWy4uLmRpc3BhdGNoLmluaXRpYWxPcmRlcl07XG4gICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkID0gbnVsbDtcbiAgICB0aGlzLnJlY29tcHV0ZUV2YWx1YXRpb24oKTtcbiAgICB0aGlzLnJlbmRlcldvcmtiZW5jaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRVbnBsYWNlZENsYXVzZXMoKTogQ2xhdXNlQmxvY2tbXSB7XG4gICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmN1cnJlbnREaXNwYXRjaCgpO1xuICAgIGNvbnN0IHBsYWNlZFNldCA9IG5ldyBTZXQodGhpcy5wbGFjZWRJZHMuZmlsdGVyKChpZCk6IGlkIGlzIHN0cmluZyA9PiBpZCAhPT0gbnVsbCkpO1xuICAgIGNvbnN0IG9yZGVyZWQ6IENsYXVzZUJsb2NrW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIGRpc3BhdGNoLmluaXRpYWxPcmRlcikge1xuICAgICAgaWYgKCFwbGFjZWRTZXQuaGFzKGlkKSkge1xuICAgICAgICBjb25zdCBmb3VuZCA9IGRpc3BhdGNoLmNsYXVzZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gaWQpO1xuICAgICAgICBpZiAoZm91bmQpIG9yZGVyZWQucHVzaChmb3VuZCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBvcmRlcmVkO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZUluTmV4dE9wZW5TbG90KGNsYXVzZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3Qgb3BlbklkeCA9IHRoaXMucGxhY2VkSWRzLmluZGV4T2YobnVsbCk7XG4gICAgaWYgKG9wZW5JZHggPT09IC0xKSByZXR1cm47XG4gICAgdGhpcy5wbGFjZWRJZHNbb3BlbklkeF0gPSBjbGF1c2VJZDtcbiAgICB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPSBjbGF1c2VJZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTbmFwKDAuOTUgKyBvcGVuSWR4ICogMC4wNik7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxMCk7XG4gICAgdGhpcy5yZWNvbXB1dGVFdmFsdWF0aW9uKCk7XG4gICAgdGhpcy5yZW5kZXJXb3JrYmVuY2goKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VJblNwZWNpZmljU2xvdChjbGF1c2VJZDogc3RyaW5nLCB0YXJnZXRTbG90OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgZXhpc3RpbmdTbG90ID0gdGhpcy5wbGFjZWRJZHMuaW5kZXhPZihjbGF1c2VJZCk7XG4gICAgaWYgKGV4aXN0aW5nU2xvdCA9PT0gdGFyZ2V0U2xvdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZGlzcGxhY2VkID0gdGhpcy5wbGFjZWRJZHNbdGFyZ2V0U2xvdF07XG4gICAgaWYgKGV4aXN0aW5nU2xvdCAhPT0gLTEpIHtcbiAgICAgIHRoaXMucGxhY2VkSWRzW2V4aXN0aW5nU2xvdF0gPSBkaXNwbGFjZWQ7XG4gICAgICB0aGlzLnBsYWNlZElkc1t0YXJnZXRTbG90XSA9IGNsYXVzZUlkO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYWNlZElkc1t0YXJnZXRTbG90XSA9IGNsYXVzZUlkO1xuICAgICAgLy8gSWYgc2xvdCBoYWQgYW5vdGhlciBjbGF1c2UsIG1vdmUgZGlzcGxhY2VkIHRvIG5leHQgb3BlbiBzbG90IGlmIGFueVxuICAgICAgaWYgKGRpc3BsYWNlZCkge1xuICAgICAgICBjb25zdCBvcGVuSWR4ID0gdGhpcy5wbGFjZWRJZHMuaW5kZXhPZihudWxsKTtcbiAgICAgICAgaWYgKG9wZW5JZHggIT09IC0xKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZWRJZHNbb3BlbklkeF0gPSBkaXNwbGFjZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPSBjbGF1c2VJZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTbmFwKDAuOTYgKyB0YXJnZXRTbG90ICogMC4wNik7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxMik7XG4gICAgdGhpcy5yZWNvbXB1dGVFdmFsdWF0aW9uKCk7XG4gICAgdGhpcy5yZW5kZXJXb3JrYmVuY2goKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlRnJvbVNsb3Qoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGxhY2VkSWRzW3Nsb3RJbmRleF0pIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9PT0gdGhpcy5wbGFjZWRJZHNbc2xvdEluZGV4XSkge1xuICAgICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5wbGFjZWRJZHNbc2xvdEluZGV4XSA9IG51bGw7XG4gICAgdGhpcy5hdWRpby5wbGF5UGljaygpO1xuICAgIHRoaXMucmVjb21wdXRlRXZhbHVhdGlvbigpO1xuICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKCk7XG4gIH1cblxuICBwcml2YXRlIHN3YXBTbG90cyhhOiBudW1iZXIsIGI6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChhID09PSBiKSByZXR1cm47XG4gICAgY29uc3QgdG1wID0gdGhpcy5wbGFjZWRJZHNbYV07XG4gICAgdGhpcy5wbGFjZWRJZHNbYV0gPSB0aGlzLnBsYWNlZElkc1tiXTtcbiAgICB0aGlzLnBsYWNlZElkc1tiXSA9IHRtcDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTbmFwKDEuMDQpO1xuICAgIHRoaXMucmVjb21wdXRlRXZhbHVhdGlvbigpO1xuICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5SGludCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmN1cnJlbnREaXNwYXRjaCgpO1xuICAgIC8vIEZpbmQgZmlyc3QgbWlzcGxhY2VkIG9yIGVtcHR5IHNsb3QgYW5kIHNuYXAgaXRzIGlkZWFsIGNsYXVzZSB0aGVyZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZGlzcGF0Y2guY2xhdXNlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgaWRlYWwgPSBkaXNwYXRjaC5jbGF1c2VzLmZpbmQoKGMpID0+IGMuaWRlYWxJbmRleCA9PT0gaSk7XG4gICAgICBpZiAoaWRlYWwgJiYgdGhpcy5wbGFjZWRJZHNbaV0gIT09IGlkZWFsLmlkKSB7XG4gICAgICAgIHRoaXMuaGludFVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnBsYWNlSW5TcGVjaWZpY1Nsb3QoaWRlYWwuaWQsIGkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNvbHZlQ3VycmVudCgpOiB2b2lkIHtcbiAgICBjb25zdCBkaXNwYXRjaCA9IHRoaXMuY3VycmVudERpc3BhdGNoKCk7XG4gICAgdGhpcy5wbGFjZWRJZHMgPSBkaXNwYXRjaC5jbGF1c2VzXG4gICAgICAuc2xpY2UoKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGEuaWRlYWxJbmRleCAtIGIuaWRlYWxJbmRleClcbiAgICAgIC5tYXAoKGMpID0+IGMuaWQpO1xuICAgIHRoaXMucmVjb21wdXRlRXZhbHVhdGlvbigpO1xuICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKCk7XG4gIH1cblxuICBwcml2YXRlIHB1Ymxpc2hDdXJyZW50KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBldiA9IHRoaXMuZXZhbHVhdGlvbjtcbiAgICBpZiAoIWV2LmlzQ29tcGxldGUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZsYXcoKTtcbiAgICAgIHRoaXMucHVsc2VGZWVkYmFja0Jhbm5lcignZmxhdycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChldi5pc1N1Y2Nlc3MpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaW1heCgpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZShbMTUsIDMwLCAyMF0pO1xuXG4gICAgICBjb25zdCBydXNoQm9udXMgPVxuICAgICAgICB0aGlzLm1vZGUgPT09ICdydXNoJyA/IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogMykgOiAwO1xuICAgICAgY29uc3QgaGludFBlbmFsdHkgPSB0aGlzLmhpbnRVc2VkID8gMTAgOiAwO1xuICAgICAgY29uc3QgZWFybmVkID0gTWF0aC5tYXgoNTAsIGV2LnNjb3JlICogMiArIHJ1c2hCb251cyAtIGhpbnRQZW5hbHR5KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuY29tcGxldGVkQ291bnQgKz0gMTtcblxuICAgICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmN1cnJlbnREaXNwYXRjaCgpO1xuICAgICAgaWYgKCF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZElkcy5pbmNsdWRlcyhkaXNwYXRjaC5pZCkpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRJZHMucHVzaChkaXNwYXRjaC5pZCk7XG4gICAgICB9XG4gICAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1tkaXNwYXRjaC5pZF0gPz8gMDtcbiAgICAgIGlmIChldi5zY29yZSA+IHByZXZCZXN0KSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1tkaXNwYXRjaC5pZF0gPSBldi5zY29yZTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdzdHVkaW8nICYmIHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZVN0dWRpbykge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZVN0dWRpbyA9IHRoaXMuc2NvcmU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAncnVzaCcgJiYgdGhpcy5zY29yZSA+IHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlUnVzaCkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZVJ1c2ggPSB0aGlzLnNjb3JlO1xuICAgICAgfVxuICAgICAgdm9pZCBzYXZlU3RhdGUoJ3N5bnRheC1zY3VscHRvci1zYXZlLXYxJywgdGhpcy5zYXZlRGF0YSk7XG5cbiAgICAgIHRoaXMuc2hvd0NsaW1heEZvY3VzWm9vbShkaXNwYXRjaCwgZXYsIGVhcm5lZCwgcnVzaEJvbnVzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmh5dGhtIGZsYXcgXHUyMDE0IGhpZ2hsaWdodCBvZmZlbmRpbmcgYmxvY2tzICYgbGV0IHBsYXllciBpbW1lZGlhdGVseSByZXRyeSFcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZsYXcoKTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMucHVsc2VGZWVkYmFja0Jhbm5lcignZmxhdycpO1xuICAgICAgdGhpcy5yZW5kZXJXb3JrYmVuY2goKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dDbGltYXhGb2N1c1pvb20oXG4gICAgZGlzcGF0Y2g6IERpc3BhdGNoLFxuICAgIGV2OiBFdmFsdWF0aW9uUmVzdWx0LFxuICAgIGVhcm5lZDogbnVtYmVyLFxuICAgIHJ1c2hCb251czogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2NsaW1heCc7XG4gICAgdGhpcy5iYWNrZHJvcC5zZXRNb2RlKCdjbGltYXgnKTtcbiAgICB0aGlzLmJhY2tkcm9wLmJ1cnN0Q2xpbWF4KCk7XG5cbiAgICB0aGlzLmNsaW1heFN0eWxlVGFnLnRleHRDb250ZW50ID0gYCR7ZGlzcGF0Y2gudGFyZ2V0TGFiZWx9IFx1MDBCNyAke2Rpc3BhdGNoLnRhcmdldEdvYWwudG9VcHBlckNhc2UoKX1gO1xuICAgIHRoaXMuY2xpbWF4V29yZEJhZGdlLnRleHRDb250ZW50ID0gYENMSU1BWCBGT0NVUzogXCIke2Rpc3BhdGNoLmNsaW1heFdvcmQudG9VcHBlckNhc2UoKX1cImA7XG4gICAgdGhpcy5jbGltYXhTY29yZUVsLnRleHRDb250ZW50ID0gYCR7ZXYuc2NvcmV9JWA7XG5cbiAgICBjb25zdCBib251c1BhcnRzID0gW2ArJHtlYXJuZWR9IFBUU2BdO1xuICAgIGlmIChydXNoQm9udXMgPiAwKSBib251c1BhcnRzLnB1c2goYCske3J1c2hCb251c30gUlVTSCBCT05VU2ApO1xuICAgIGlmICh0aGlzLnN0cmVhayA+PSAyKSBib251c1BhcnRzLnB1c2goYCR7dGhpcy5zdHJlYWt9XHUwMEQ3IFNUUkVBS2ApO1xuICAgIHRoaXMuY2xpbWF4Qm9udXNFbC50ZXh0Q29udGVudCA9IGJvbnVzUGFydHMuam9pbignIFx1MDBCNyAnKTtcblxuICAgIC8vIEJ1aWxkIHNlbnRlbmNlIEhUTUwgd2l0aCB6b29tZWQgY2xpbWF4IHdvcmQgaGlnaGxpZ2h0XG4gICAgdGhpcy5jbGltYXhTZW50ZW5jZUVsLmlubmVySFRNTCA9IHRoaXMuZm9ybWF0U2VudGVuY2VXaXRoQ2xpbWF4KFxuICAgICAgZXYuYXNzZW1ibGVkU2VudGVuY2UsXG4gICAgICBkaXNwYXRjaC5jbGltYXhXb3JkLFxuICAgICAgdHJ1ZVxuICAgICk7XG5cbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmRpc3BhdGNoSW5kZXggPj0gRElTUEFUQ0hFUy5sZW5ndGggLSAxO1xuICAgIHRoaXMuY2xpbWF4TmV4dEJ0bi50ZXh0Q29udGVudCA9IGlzTGFzdFxuICAgICAgPyAnVmlldyBQcmVzcyBFZGl0aW9uIFx1MjE5MidcbiAgICAgIDogJ05leHQgRGlzcGF0Y2ggXHUyMTkyJztcblxuICAgIHRoaXMudXBkYXRlSGVhZGVySHVkKCk7XG4gICAgdGhpcy5zeW5jU2NyZWVuVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlRGlzcGF0Y2goKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNuYXAoMS4xKTtcbiAgICBpZiAodGhpcy5kaXNwYXRjaEluZGV4ID49IERJU1BBVENIRVMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5zaG93R2FtZU92ZXIodHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYmFja2Ryb3Auc2V0TW9kZSgncGxheWluZycpO1xuICAgIHRoaXMubG9hZERpc3BhdGNoKHRoaXMuZGlzcGF0Y2hJbmRleCArIDEpO1xuICAgIHRoaXMuc3luY1NjcmVlblZpc2liaWxpdHkoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5oZWF0bWFwLnJlc2l6ZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyKGNvbXBsZXRlZEFsbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmJhY2tkcm9wLnNldE1vZGUoJ2dhbWVvdmVyJyk7XG4gICAgaWYgKGNvbXBsZXRlZEFsbCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpbWF4KCk7XG4gICAgICB0aGlzLmdhbWVvdmVyS2lja2VyRWwudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLm1vZGUgPT09ICdydXNoJyA/ICdERUFETElORSBFRElUSU9OIFBVQkxJU0hFRCcgOiAnU1RVRElPIEZPTElPIENPTVBMRVRFJztcbiAgICAgIHRoaXMuZ2FtZW92ZXJUaXRsZUVsLnRleHRDb250ZW50ID0gJ01hc3RlciBQcm9zZSBTdHlsaXN0JztcbiAgICAgIHRoaXMuZ2FtZW92ZXJTdW1tYXJ5RWwudGV4dENvbnRlbnQgPVxuICAgICAgICAnQWxsIDggZXhwZWRpdGlvbiBkaXNwYXRjaGVzIHNjdWxwdGVkIHdpdGggcHJlY2lzaW9uIFBlcmlvZGljIHN1c3BlbnNlLCBDdW11bGF0aXZlIGZsb3csIGFuZCBBbnRpdGhldGljYWwgYmFsYW5jZS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlGbGF3KCk7XG4gICAgICB0aGlzLmdhbWVvdmVyS2lja2VyRWwudGV4dENvbnRlbnQgPSAnUFJFU1MgREVBRExJTkUgTUlTU0VEJztcbiAgICAgIHRoaXMuZ2FtZW92ZXJUaXRsZUVsLnRleHRDb250ZW50ID0gJ1RpY2tlciBIaXQgWmVybyc7XG4gICAgICB0aGlzLmdhbWVvdmVyU3VtbWFyeUVsLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RoZSBwcmVzcyByb2xsZWQgYmVmb3JlIHRoZSBmaW5hbCBwcm9vZiB3YXMgbG9ja2VkLiBTaGFycGVuIHlvdXIgY2xhdXNlIGluc3RpbmN0IGFuZCBydW4gYW5vdGhlciBEZWFkbGluZSBSdXNoLic7XG4gICAgfVxuXG4gICAgY29uc3QgYmVzdCA9XG4gICAgICB0aGlzLm1vZGUgPT09ICdydXNoJ1xuICAgICAgICA/IE1hdGgubWF4KHRoaXMuc2NvcmUsIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlUnVzaClcbiAgICAgICAgOiBNYXRoLm1heCh0aGlzLnNjb3JlLCB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZVN0dWRpbyk7XG5cbiAgICB0aGlzLmdhbWVvdmVyU2NvcmVFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2NvcmV9YDtcbiAgICB0aGlzLmdhbWVvdmVyQ291bnRFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuY29tcGxldGVkQ291bnR9IC8gJHtESVNQQVRDSEVTLmxlbmd0aH1gO1xuICAgIHRoaXMuZ2FtZW92ZXJCZXN0RWwudGV4dENvbnRlbnQgPSBgJHtiZXN0fWA7XG5cbiAgICB0aGlzLnN5bmNTY3JlZW5WaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUV2YWx1YXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmN1cnJlbnREaXNwYXRjaCgpO1xuICAgIHRoaXMuZXZhbHVhdGlvbiA9IGV2YWx1YXRlQXJyYW5nZW1lbnQoZGlzcGF0Y2gsIHRoaXMucGxhY2VkSWRzKTtcbiAgICB0aGlzLmhlYXRtYXAuc2V0RXZhbHVhdGlvbih0aGlzLmV2YWx1YXRpb24pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3JrYmVuY2goKTogdm9pZCB7XG4gICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmN1cnJlbnREaXNwYXRjaCgpO1xuICAgIGNvbnN0IGV2ID0gdGhpcy5ldmFsdWF0aW9uO1xuXG4gICAgLy8gRGlzcGF0Y2ggaGVhZGVyICYgYnJpZWZcbiAgICB0aGlzLmRpc3BhdGNoTG9jRWwudGV4dENvbnRlbnQgPSBkaXNwYXRjaC5sb2NhdGlvbjtcbiAgICB0aGlzLmRpc3BhdGNoVGl0bGVFbC50ZXh0Q29udGVudCA9IGBEaXNwYXRjaCAwJHtkaXNwYXRjaC5udW1iZXJ9OiAke2Rpc3BhdGNoLnRpdGxlfWA7XG4gICAgdGhpcy50YXJnZXRQaWxsRWwudGV4dENvbnRlbnQgPSBkaXNwYXRjaC50YXJnZXRMYWJlbDtcbiAgICB0aGlzLnRhcmdldFBpbGxFbC5kYXRhc2V0LnN0eWxlID0gZGlzcGF0Y2gudGFyZ2V0U3R5bGU7XG4gICAgdGhpcy50YXJnZXRHb2FsRWwudGV4dENvbnRlbnQgPSBkaXNwYXRjaC50YXJnZXRHb2FsO1xuICAgIHRoaXMuZGlzcGF0Y2hCcmllZkVsLnRleHRDb250ZW50ID0gZGlzcGF0Y2guYnJpZWY7XG5cbiAgICAvLyBMaXZlIGFzc2VtYmxlZCBlZGl0b3JpYWwgc2VudGVuY2VcbiAgICBpZiAoZXYuYXNzZW1ibGVkU2VudGVuY2UpIHtcbiAgICAgIHRoaXMubGl2ZVNlbnRlbmNlRWwuY2xhc3NMaXN0LnJlbW92ZSgnaXMtZW1wdHknKTtcbiAgICAgIHRoaXMubGl2ZVNlbnRlbmNlRWwuaW5uZXJIVE1MID0gdGhpcy5mb3JtYXRTZW50ZW5jZVdpdGhDbGltYXgoXG4gICAgICAgIGV2LmFzc2VtYmxlZFNlbnRlbmNlLFxuICAgICAgICBkaXNwYXRjaC5jbGltYXhXb3JkLFxuICAgICAgICBldi5pc1N1Y2Nlc3NcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGl2ZVNlbnRlbmNlRWwuY2xhc3NMaXN0LmFkZCgnaXMtZW1wdHknKTtcbiAgICAgIHRoaXMubGl2ZVNlbnRlbmNlRWwudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIG9yIGRyYWcgY2xhdXNlIGJsb2NrcyBiZWxvdyBvbnRvIHRoZSBhc3NlbWJseSB0cmFjayB0byBzY3VscHQgeW91ciBzZW50ZW5jZVx1MjAyNic7XG4gICAgfVxuXG4gICAgLy8gTGl2ZSBtZXRyaWNzXG4gICAgdGhpcy5hdHRlbnRpb25TY29yZUVsLnRleHRDb250ZW50ID0gYCR7ZXYuc2NvcmV9JWA7XG4gICAgdGhpcy5hdHRlbnRpb25TY29yZUVsLmRhdGFzZXQudGllciA9XG4gICAgICBldi5pc1N1Y2Nlc3MgPyAnaGlnaCcgOiBldi5mbGF3U2xvdHMubGVuZ3RoID4gMCA/ICdmbGF3JyA6ICdtaWQnO1xuICAgIHRoaXMucGVha0JhZGdlRWwudGV4dENvbnRlbnQgPSBldi5wZWFrTGFiZWw7XG5cbiAgICAvLyBGZWVkYmFjayBzdHJpcFxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXJFbC5kYXRhc2V0LnN0YXRlID0gZXYuaXNTdWNjZXNzXG4gICAgICA/ICdzdWNjZXNzJ1xuICAgICAgOiBldi5mbGF3U2xvdHMubGVuZ3RoID4gMFxuICAgICAgICA/ICdmbGF3J1xuICAgICAgICA6ICduZXV0cmFsJztcbiAgICB0aGlzLmZlZWRiYWNrSGVhZGxpbmVFbC50ZXh0Q29udGVudCA9IGV2LmhlYWRsaW5lO1xuICAgIHRoaXMuZmVlZGJhY2tCb2R5RWwudGV4dENvbnRlbnQgPSBldi5mZWVkYmFjaztcblxuICAgIC8vIFB1Ymxpc2ggQ1RBIHN0YXRlXG4gICAgdGhpcy5wdWJsaXNoQnRuLmRpc2FibGVkID0gIWV2LmlzQ29tcGxldGU7XG4gICAgdGhpcy5wdWJsaXNoQnRuLnRleHRDb250ZW50ID0gZXYuaXNDb21wbGV0ZVxuICAgICAgPyAnUHVibGlzaCBEaXNwYXRjaCdcbiAgICAgIDogYFBsYWNlICR7ZGlzcGF0Y2guY2xhdXNlcy5sZW5ndGggLSB0aGlzLnBsYWNlZElkcy5maWx0ZXIoQm9vbGVhbikubGVuZ3RofSBNb3JlYDtcblxuICAgIC8vIFJlbmRlciBUcmFjayBTbG90c1xuICAgIHRoaXMudHJhY2tTbG90c0VsLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMudHJhY2tTbG90c0VsLnN0eWxlLnNldFByb3BlcnR5KFxuICAgICAgJy0tc2xvdC1jb3VudCcsXG4gICAgICBTdHJpbmcoZGlzcGF0Y2guY2xhdXNlcy5sZW5ndGgpXG4gICAgKTtcblxuICAgIGNvbnN0IGJ5SWQgPSBuZXcgTWFwKGRpc3BhdGNoLmNsYXVzZXMubWFwKChjKSA9PiBbYy5pZCwgY10pKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRpc3BhdGNoLmNsYXVzZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNsb3RFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2xvdEVsLmNsYXNzTmFtZSA9ICd0cmFjay1zbG90JztcbiAgICAgIHNsb3RFbC5kYXRhc2V0LnNsb3RJbmRleCA9IFN0cmluZyhpKTtcbiAgICAgIGNvbnN0IGlzRmxhdyA9IGV2LmZsYXdTbG90cy5pbmNsdWRlcyhpKTtcbiAgICAgIGNvbnN0IGlzUGVhayA9IGV2LnBvaW50c1tpXT8uaXNQZWFrICYmIEJvb2xlYW4odGhpcy5wbGFjZWRJZHNbaV0pO1xuICAgICAgaWYgKGlzRmxhdykgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ2lzLWZsYXcnKTtcbiAgICAgIGlmIChpc1BlYWsgJiYgIWlzRmxhdykgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ2lzLXBlYWsnKTtcblxuICAgICAgY29uc3QgaGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkZXIuY2xhc3NOYW1lID0gJ3Nsb3QtaGVhZGVyJztcbiAgICAgIGhlYWRlci5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJzbG90LW51bVwiPjAke2kgKyAxfTwvc3Bhbj48c3BhbiBjbGFzcz1cInNsb3QtaGludFwiPiR7XG4gICAgICAgIGkgPT09IDBcbiAgICAgICAgICA/ICdPUEVOSU5HJ1xuICAgICAgICAgIDogaSA9PT0gZGlzcGF0Y2guY2xhdXNlcy5sZW5ndGggLSAxXG4gICAgICAgICAgICA/ICdDTE9TSU5HJ1xuICAgICAgICAgICAgOiAnQk9EWSdcbiAgICAgIH08L3NwYW4+YDtcbiAgICAgIHNsb3RFbC5hcHBlbmRDaGlsZChoZWFkZXIpO1xuXG4gICAgICBjb25zdCBjbGF1c2VJZCA9IHRoaXMucGxhY2VkSWRzW2ldO1xuICAgICAgaWYgKGNsYXVzZUlkICYmIGJ5SWQuaGFzKGNsYXVzZUlkKSkge1xuICAgICAgICBjb25zdCBjbGF1c2UgPSBieUlkLmdldChjbGF1c2VJZCkhO1xuICAgICAgICBjb25zdCBjYXJkID0gdGhpcy5jcmVhdGVDbGF1c2VDYXJkKGNsYXVzZSwgaSk7XG4gICAgICAgIHNsb3RFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ2lzLWZpbGxlZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZW1wdHlMYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBlbXB0eUxhYmVsLmNsYXNzTmFtZSA9ICdzbG90LWVtcHR5LWxhYmVsJztcbiAgICAgICAgZW1wdHlMYWJlbC50ZXh0Q29udGVudCA9IHRoaXMuc2VsZWN0ZWRDbGF1c2VJZFxuICAgICAgICAgID8gJ1RhcCB0byBwbGFjZSBoZXJlJ1xuICAgICAgICAgIDogJ0Ryb3AgY2xhdXNlJztcbiAgICAgICAgc2xvdEVsLmFwcGVuZENoaWxkKGVtcHR5TGFiZWwpO1xuICAgICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCkge1xuICAgICAgICAgICAgdGhpcy5wbGFjZUluU3BlY2lmaWNTbG90KHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCwgaSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy50cmFja1Nsb3RzRWwuYXBwZW5kQ2hpbGQoc2xvdEVsKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgVW5wbGFjZWQgQ2xhdXNlIFRyYXkgKGhpZGUgd2hlbiBhbGwgY2xhdXNlcyBhcmUgb24gdHJhY2spXG4gICAgY29uc3QgdHJheVNlY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xhdXNlLXRyYXktc2VjdGlvbicpO1xuICAgIHRoaXMuY2xhdXNlVHJheUVsLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHVucGxhY2VkID0gdGhpcy5nZXRVbnBsYWNlZENsYXVzZXMoKTtcbiAgICBpZiAodHJheVNlY3Rpb24pIHtcbiAgICAgIHRyYXlTZWN0aW9uLmhpZGRlbiA9IHVucGxhY2VkLmxlbmd0aCA9PT0gMDtcbiAgICB9XG4gICAgZm9yIChjb25zdCBjbGF1c2Ugb2YgdW5wbGFjZWQpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNyZWF0ZUNsYXVzZUNhcmQoY2xhdXNlLCBudWxsKTtcbiAgICAgIHRoaXMuY2xhdXNlVHJheUVsLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ2xhdXNlQ2FyZChcbiAgICBjbGF1c2U6IENsYXVzZUJsb2NrLFxuICAgIHNsb3RJbmRleDogbnVtYmVyIHwgbnVsbFxuICApOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGNhcmQuY2xhc3NOYW1lID0gJ2NsYXVzZS1jYXJkJztcbiAgICBjYXJkLmRhdGFzZXQuY2xhdXNlSWQgPSBjbGF1c2UuaWQ7XG4gICAgY2FyZC5kYXRhc2V0LnJvbGUgPSBjbGF1c2Uucm9sZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoL1xccysvZywgJy0nKTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZENsYXVzZUlkID09PSBjbGF1c2UuaWQpIHtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnaXMtc2VsZWN0ZWQnKTtcbiAgICB9XG5cbiAgICBjb25zdCB0b3BSb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0b3BSb3cuY2xhc3NOYW1lID0gJ2NsYXVzZS1jYXJkLXRvcCc7XG5cbiAgICBjb25zdCByb2xlVGFnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHJvbGVUYWcuY2xhc3NOYW1lID0gJ2NsYXVzZS1yb2xlLXRhZyc7XG4gICAgcm9sZVRhZy50ZXh0Q29udGVudCA9IGNsYXVzZS5yb2xlO1xuICAgIHRvcFJvdy5hcHBlbmRDaGlsZChyb2xlVGFnKTtcblxuICAgIGlmIChzbG90SW5kZXggIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHJlbW92ZUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgcmVtb3ZlQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHJlbW92ZUJ0bi5jbGFzc05hbWUgPSAnY2xhdXNlLXJlbW92ZS1idG4nO1xuICAgICAgcmVtb3ZlQnRuLnRpdGxlID0gJ1JldHVybiB0byB0cmF5JztcbiAgICAgIHJlbW92ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCAnUmV0dXJuIGNsYXVzZSB0byB0cmF5Jyk7XG4gICAgICByZW1vdmVCdG4udGV4dENvbnRlbnQgPSAnXHUwMEQ3JztcbiAgICAgIHJlbW92ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiBlLnN0b3BQcm9wYWdhdGlvbigpKTtcbiAgICAgIHJlbW92ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMucmVtb3ZlRnJvbVNsb3Qoc2xvdEluZGV4KTtcbiAgICAgIH0pO1xuICAgICAgdG9wUm93LmFwcGVuZENoaWxkKHJlbW92ZUJ0bik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHN1YlRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHN1YlRhZy5jbGFzc05hbWUgPSAnY2xhdXNlLXN1YnRhZyc7XG4gICAgICBzdWJUYWcudGV4dENvbnRlbnQgPSBjbGF1c2Uuc3VidGFnO1xuICAgICAgdG9wUm93LmFwcGVuZENoaWxkKHN1YlRhZyk7XG4gICAgfVxuXG4gICAgY29uc3QgdGV4dEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGV4dEVsLmNsYXNzTmFtZSA9ICdjbGF1c2UtdGV4dCc7XG4gICAgdGV4dEVsLnRleHRDb250ZW50ID0gY2xhdXNlLnRleHQ7XG5cbiAgICBjYXJkLmFwcGVuZENoaWxkKHRvcFJvdyk7XG4gICAgY2FyZC5hcHBlbmRDaGlsZCh0ZXh0RWwpO1xuXG4gICAgLy8gUG9pbnRlciBkb3duIHN0YXJ0cyBwb3RlbnRpYWwgZHJhZyBvciBjbGlja1xuICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUuYnV0dG9uICE9PSAwICYmIGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuZHJhZ0NsYXVzZUlkID0gY2xhdXNlLmlkO1xuICAgICAgdGhpcy5kcmFnRnJvbVNsb3QgPSBzbG90SW5kZXg7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBlLmNsaWVudFk7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHJldHVybjtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBpZiAoc2xvdEluZGV4ID09PSBudWxsKSB7XG4gICAgICAgIC8vIEZyb20gdHJheSAtPiBzbmFwIGltbWVkaWF0ZWx5IGludG8gbmV4dCBvcGVuIHNsb3RcbiAgICAgICAgdGhpcy5wbGFjZUluTmV4dE9wZW5TbG90KGNsYXVzZS5pZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBPbiB0cmFjayAtPiBzZWxlY3Qgb3Igc3dhcCB3aXRoIHByZXZpb3VzbHkgc2VsZWN0ZWQgdHJhY2sgY2FyZFxuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZENsYXVzZUlkICYmIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCAhPT0gY2xhdXNlLmlkKSB7XG4gICAgICAgICAgY29uc3QgcHJldklkeCA9IHRoaXMucGxhY2VkSWRzLmluZGV4T2YodGhpcy5zZWxlY3RlZENsYXVzZUlkKTtcbiAgICAgICAgICBpZiAocHJldklkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgIHRoaXMuc3dhcFNsb3RzKHByZXZJZHgsIHNsb3RJbmRleCk7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPSBudWxsO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXJXb3JrYmVuY2goKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkID1cbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgPT09IGNsYXVzZS5pZCA/IG51bGwgOiBjbGF1c2UuaWQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2soKTtcbiAgICAgICAgdGhpcy5yZW5kZXJXb3JrYmVuY2goKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHJldHVybiBjYXJkO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5kcmFnQ2xhdXNlSWQpIHJldHVybjtcbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICBpZiAoIXRoaXMuZHJhZ01vdmVkICYmIE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGNsYXVzZSA9IHRoaXMuY3VycmVudERpc3BhdGNoKCkuY2xhdXNlcy5maW5kKFxuICAgICAgICAoYykgPT4gYy5pZCA9PT0gdGhpcy5kcmFnQ2xhdXNlSWRcbiAgICAgICk7XG4gICAgICBpZiAoY2xhdXNlKSB7XG4gICAgICAgIGNvbnN0IGdob3N0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGdob3N0LmNsYXNzTmFtZSA9ICdkcmFnLWdob3N0JztcbiAgICAgICAgZ2hvc3QuZGF0YXNldC5yb2xlID0gY2xhdXNlLnJvbGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKC9cXHMrL2csICctJyk7XG4gICAgICAgIGdob3N0LmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNsYXVzZS1yb2xlLXRhZ1wiPiR7Y2xhdXNlLnJvbGV9PC9zcGFuPjxkaXYgY2xhc3M9XCJjbGF1c2UtdGV4dFwiPiR7Y2xhdXNlLnRleHR9PC9kaXY+YDtcbiAgICAgICAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZChnaG9zdCk7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0ID0gZ2hvc3Q7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZHJhZ0dob3N0KSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlKCR7ZS5jbGllbnRYIC0gOTB9cHgsICR7XG4gICAgICAgIGUuY2xpZW50WSAtIDM0XG4gICAgICB9cHgpYDtcbiAgICAgIC8vIEhpZ2hsaWdodCBob3ZlcmVkIHRyYWNrIHNsb3RcbiAgICAgIGNvbnN0IHNsb3RzID0gdGhpcy50cmFja1Nsb3RzRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy50cmFjay1zbG90Jyk7XG4gICAgICBzbG90cy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICAgIGNvbnN0IHIgPSBzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBjb25zdCBvdmVyID1cbiAgICAgICAgICBlLmNsaWVudFggPj0gci5sZWZ0ICYmXG4gICAgICAgICAgZS5jbGllbnRYIDw9IHIucmlnaHQgJiZcbiAgICAgICAgICBlLmNsaWVudFkgPj0gci50b3AgJiZcbiAgICAgICAgICBlLmNsaWVudFkgPD0gci5ib3R0b207XG4gICAgICAgIHMuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtZHJvcC10YXJnZXQnLCBvdmVyKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIG9uUG9pbnRlclVwID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5kcmFnQ2xhdXNlSWQpIHJldHVybjtcbiAgICBjb25zdCBjbGF1c2VJZCA9IHRoaXMuZHJhZ0NsYXVzZUlkO1xuICAgIGNvbnN0IGZyb21TbG90ID0gdGhpcy5kcmFnRnJvbVNsb3Q7XG4gICAgY29uc3Qgd2FzRHJhZyA9IHRoaXMuZHJhZ01vdmVkO1xuXG4gICAgdGhpcy5kcmFnQ2xhdXNlSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ0Zyb21TbG90ID0gbnVsbDtcblxuICAgIGlmICh0aGlzLmRyYWdHaG9zdCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3QucmVtb3ZlKCk7XG4gICAgICB0aGlzLmRyYWdHaG9zdCA9IG51bGw7XG4gICAgfVxuXG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLnRyYWNrU2xvdHNFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnRyYWNrLXNsb3QnKTtcbiAgICBsZXQgZHJvcFNsb3Q6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIHNsb3RzLmZvckVhY2goKHMpID0+IHtcbiAgICAgIHMuY2xhc3NMaXN0LnJlbW92ZSgnaXMtZHJvcC10YXJnZXQnKTtcbiAgICAgIGNvbnN0IHIgPSBzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKFxuICAgICAgICBlLmNsaWVudFggPj0gci5sZWZ0ICYmXG4gICAgICAgIGUuY2xpZW50WCA8PSByLnJpZ2h0ICYmXG4gICAgICAgIGUuY2xpZW50WSA+PSByLnRvcCAmJlxuICAgICAgICBlLmNsaWVudFkgPD0gci5ib3R0b21cbiAgICAgICkge1xuICAgICAgICBkcm9wU2xvdCA9IE51bWJlcihzLmRhdGFzZXQuc2xvdEluZGV4KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGlmICh3YXNEcmFnKSB7XG4gICAgICBpZiAoZHJvcFNsb3QgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5wbGFjZUluU3BlY2lmaWNTbG90KGNsYXVzZUlkLCBkcm9wU2xvdCk7XG4gICAgICB9IGVsc2UgaWYgKGZyb21TbG90ICE9PSBudWxsKSB7XG4gICAgICAgIC8vIERyb3BwZWQgb3V0c2lkZSB0cmFjayAtPiByZXR1cm4gdG8gdHJheVxuICAgICAgICBjb25zdCB0cmF5UmVjdCA9IHRoaXMuY2xhdXNlVHJheUVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBpZiAoZS5jbGllbnRZID49IHRyYXlSZWN0LnRvcCAtIDE2KSB7XG4gICAgICAgICAgdGhpcy5yZW1vdmVGcm9tU2xvdChmcm9tU2xvdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIC8vIFJlc2V0IGRyYWdNb3ZlZCBvbiBuZXh0IHRpY2sgc28gY2xpY2sgaGFuZGxlciBpZ25vcmVzIGRyYWcgZW5kXG4gICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIH0sIDApO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIGZvcm1hdFNlbnRlbmNlV2l0aENsaW1heChcbiAgICBzZW50ZW5jZTogc3RyaW5nLFxuICAgIGNsaW1heFdvcmQ6IHN0cmluZyxcbiAgICBoaWdobGlnaHRDbGltYXg6IGJvb2xlYW5cbiAgKTogc3RyaW5nIHtcbiAgICBjb25zdCBlc2NhcGVkID0gc2VudGVuY2VcbiAgICAgIC5yZXBsYWNlKC8mL2csICcmYW1wOycpXG4gICAgICAucmVwbGFjZSgvPC9nLCAnJmx0OycpXG4gICAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpO1xuICAgIGlmICghaGlnaGxpZ2h0Q2xpbWF4IHx8ICFjbGltYXhXb3JkKSByZXR1cm4gZXNjYXBlZDtcbiAgICBjb25zdCByZWdleCA9IG5ldyBSZWdFeHAoYFxcXFxiKCR7Y2xpbWF4V29yZH0pXFxcXGJgLCAnaScpO1xuICAgIHJldHVybiBlc2NhcGVkLnJlcGxhY2UoXG4gICAgICByZWdleCxcbiAgICAgICc8bWFyayBjbGFzcz1cImNsaW1heC13b3JkLW1hcmtcIj4kMTwvbWFyaz4nXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVsc2VGZWVkYmFja0Jhbm5lcihraW5kOiAnZmxhdycpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyRWwuY2xhc3NMaXN0LnJlbW92ZSgncHVsc2Utc2hha2UnKTtcbiAgICB2b2lkIHRoaXMuZmVlZGJhY2tCYW5uZXJFbC5vZmZzZXRXaWR0aDtcbiAgICBpZiAoa2luZCA9PT0gJ2ZsYXcnKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyRWwuY2xhc3NMaXN0LmFkZCgncHVsc2Utc2hha2UnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhlYWRlckh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmRpc3BhdGNoQ291bnRlckVsLnRleHRDb250ZW50ID0gYDAke3RoaXMuZGlzcGF0Y2hJbmRleCArIDF9IC8gMCR7RElTUEFUQ0hFUy5sZW5ndGh9YDtcbiAgICB0aGlzLnNjb3JlVmFsdWVFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2NvcmV9YDtcbiAgICB0aGlzLm1vZGVCYWRnZUJ0bi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLm1vZGUgPT09ICdydXNoJyA/ICdSVVNIIE1PREUnIDogJ1NUVURJTyBNT0RFJztcbiAgICB0aGlzLm1vZGVCYWRnZUJ0bi5kYXRhc2V0Lm1vZGUgPSB0aGlzLm1vZGU7XG4gICAgdGhpcy5ydXNoQmFyV3JhcC5oaWRkZW4gPSB0aGlzLm1vZGUgIT09ICdydXNoJztcbiAgICB0aGlzLnVwZGF0ZVJ1c2hUaW1lclVpKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJ1c2hUaW1lclVpKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgIT09ICdydXNoJykgcmV0dXJuO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHRoaXMudGltZVJlbWFpbmluZyAvIHRoaXMubWF4VGltZSkgKiAxMDApKTtcbiAgICB0aGlzLnJ1c2hCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIGNvbnN0IHVyZ2VudCA9IHRoaXMudGltZVJlbWFpbmluZyA8PSAxMDtcbiAgICB0aGlzLnJ1c2hCYXJXcmFwLmNsYXNzTGlzdC50b2dnbGUoJ2lzLXVyZ2VudCcsIHVyZ2VudCk7XG4gICAgdGhpcy5ydXNoVGltZXJUZXh0LnRleHRDb250ZW50ID0gYCR7dGhpcy50aW1lUmVtYWluaW5nLnRvRml4ZWQoMSl9c2A7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBVURJTyBPRkYnIDogJ0FVRElPIE9OJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1NjcmVlblZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuaGlkZGVuID0gdGhpcy5zY3JlZW4gIT09ICd0aXRsZSc7XG4gICAgdGhpcy53b3JrYmVuY2hFbC5oaWRkZW4gPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLmNsaW1heE92ZXJsYXkuaGlkZGVuID0gdGhpcy5zY3JlZW4gIT09ICdjbGltYXgnO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmhpZGRlbiA9IHRoaXMuc2NyZWVuICE9PSAnZ2FtZW92ZXInO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5iYWNrZHJvcC51cGRhdGUoY2xhbXBlZER0KTtcbiAgICB0aGlzLmhlYXRtYXAudXBkYXRlKGNsYW1wZWREdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm1vZGUgPT09ICdydXNoJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGNsYW1wZWREdCk7XG4gICAgICBjb25zdCB3aG9sZSA9IE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgICAgaWYgKHdob2xlICE9PSB0aGlzLmxhc3RXaG9sZVNlY29uZCAmJiB3aG9sZSA8PSAxMCAmJiB3aG9sZSA+IDApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VGljayh3aG9sZSA8PSA1KTtcbiAgICAgIH1cbiAgICAgIHRoaXMubGFzdFdob2xlU2Vjb25kID0gd2hvbGU7XG4gICAgICB0aGlzLnVwZGF0ZVJ1c2hUaW1lclVpKCk7XG5cbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmxpdmVzID0gMDtcbiAgICAgICAgdGhpcy5zaG93R2FtZU92ZXIoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMuYmFja2Ryb3AucmVuZGVyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmhlYXRtYXAucmVuZGVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vd01zOiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IChub3dNcyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RGcmFtZU1zID0gbm93TXM7XG4gICAgdGhpcy5zdGVwKGR0KTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGRpc3BhdGNoID0gdGhpcy5jdXJyZW50RGlzcGF0Y2goKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBkaXNwYXRjaEluZGV4OiB0aGlzLmRpc3BhdGNoSW5kZXgsXG4gICAgICB0b3RhbERpc3BhdGNoZXM6IERJU1BBVENIRVMubGVuZ3RoLFxuICAgICAgZGlzcGF0Y2hJZDogZGlzcGF0Y2guaWQsXG4gICAgICB0YXJnZXRTdHlsZTogZGlzcGF0Y2gudGFyZ2V0U3R5bGUsXG4gICAgICBwbGFjZWRDb3VudDogdGhpcy5wbGFjZWRJZHMuZmlsdGVyKEJvb2xlYW4pLmxlbmd0aCxcbiAgICAgIHJlcXVpcmVkQ291bnQ6IGRpc3BhdGNoLmNsYXVzZXMubGVuZ3RoLFxuICAgICAgYXR0ZW50aW9uU2NvcmU6IHRoaXMuZXZhbHVhdGlvbi5zY29yZSxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE51bWJlcih0aGlzLnRpbWVSZW1haW5pbmcudG9GaXhlZCgyKSksXG4gICAgICBtYXhUaW1lOiB0aGlzLm1heFRpbWUsXG4gICAgICBjb21wbGV0ZWRDb3VudDogdGhpcy5jb21wbGV0ZWRDb3VudCxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2VsZWN0ZWRDbGF1c2VJZDogdGhpcy5zZWxlY3RlZENsYXVzZUlkLFxuICAgICAgICBwbGFjZWRJZHM6IFsuLi50aGlzLnBsYWNlZElkc10sXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYucmVuZGVyKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc29sdmVDdXJyZW50KCk6IHZvaWQge1xuICAgICAgICBzZWxmLnNvbHZlQ3VycmVudCgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TW9kZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0UnVuKG1vZGUpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbm5ldyBTeW50YXhTY3VscHRvckdhbWUoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFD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QSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLFlBQVk7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLE1BQ0EsY0FBYyxDQUFDLFNBQVMsU0FBUyxXQUFXLE9BQU87QUFBQSxJQUNyRDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFlBQVk7QUFBQSxNQUNaLE9BQ0U7QUFBQSxNQUNGLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixZQUFZO0FBQUEsVUFDWixNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLFlBQVk7QUFBQSxVQUNaLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsWUFBWTtBQUFBLFVBQ1osTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixNQUFNO0FBQUEsUUFDUjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGNBQWMsQ0FBQyxRQUFRLFNBQVMsU0FBUyxPQUFPO0FBQUEsSUFDbEQ7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixZQUFZO0FBQUEsTUFDWixPQUNFO0FBQUEsTUFDRixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixTQUFTO0FBQUEsUUFDUDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsWUFBWTtBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixZQUFZO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLFlBQVk7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBQUEsTUFDQSxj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
