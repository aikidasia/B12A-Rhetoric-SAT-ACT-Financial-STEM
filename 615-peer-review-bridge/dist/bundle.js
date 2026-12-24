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
  var ScholarAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    lastTickAt = 0;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "peer_review_bridge_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initAndUnlock() {
      try {
        await this.mgr.unlock();
        if (!this.bgmLoaded) {
          const res = await this.mgr.load({
            bgm: "assets/audio/bgm_library.mp3"
          });
          this.bgmLoaded = res.loaded.includes("bgm");
        }
        if (this.bgmLoaded && !this.bgmStarted) {
          this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
          this.bgmStarted = true;
        }
      } catch {
      }
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    getCtx() {
      if (this.mgr.isMuted()) return null;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playPaperRustle() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.14);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin(i / len * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.22;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1700, now);
      filter.Q.setValueAtTime(1.4, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      src.connect(filter).connect(gain).connect(out);
      src.start(now);
    }
    playHighlight(isScope = false) {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const base = isScope ? 587.33 : 523.25;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.09);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.17);
    }
    playSliderTick(value) {
      const nowMs = performance.now();
      if (nowMs - this.lastTickAt < 55) return;
      this.lastTickAt = nowMs;
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const freq = 340 + (value + 100) / 200 * 320;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.05);
    }
    playDataLink() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const freqs = [440, 659.25];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.15, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.055 + 0.18);
        osc.connect(gain).connect(out);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.19);
      });
    }
    playDiscardWhoosh() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const tGain = ctx.createGain();
      thud.type = "triangle";
      thud.frequency.setValueAtTime(165, now);
      thud.frequency.exponentialRampToValueAtTime(58, now + 0.11);
      tGain.gain.setValueAtTime(0.28, now);
      tGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      thud.connect(tGain).connect(out);
      thud.start(now);
      thud.stop(now + 0.14);
      this.playPaperRustle();
    }
    playBridgeSnap() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const chord = [392, 493.88, 587.33, 783.99];
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.035);
        gain.gain.setValueAtTime(0.16, now + i * 0.035);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.035 + 0.42);
        osc.connect(gain).connect(out);
        osc.start(now + i * 0.035);
        osc.stop(now + i * 0.035 + 0.45);
      });
    }
    playRebuttalAlert() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      [622.25, 554.37, 622.25].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1500, now);
        osc.frequency.setValueAtTime(f, now + i * 0.09);
        gain.gain.setValueAtTime(0.14, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.09 + 0.14);
        osc.connect(filter).connect(gain).connect(out);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.16);
      });
    }
    playError() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.linearRampToValueAtTime(145, now + 0.16);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    playCaseFanfare() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.08;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/canvasBench.ts
  var CanvasBench = class {
    canvas;
    ctx;
    overlayCanvas;
    overlayCtx;
    bgImg;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    motes = [];
    sparks = [];
    links = [];
    rebuttalIntensity = 0;
    onResizeBound;
    constructor(canvas, overlayCanvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.overlayCanvas = overlayCanvas ?? null;
      this.overlayCtx = this.overlayCanvas ? this.overlayCanvas.getContext("2d") : null;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/desk_bench.png";
      for (let i = 0; i < 34; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          alpha: 0.12 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.onResizeBound = () => this.resize();
      window.addEventListener("resize", this.onResizeBound);
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.overlayCanvas && this.overlayCtx) {
        this.overlayCanvas.width = Math.floor(this.width * this.dpr);
        this.overlayCanvas.height = Math.floor(this.height * this.dpr);
        this.overlayCanvas.style.width = `${this.width}px`;
        this.overlayCanvas.style.height = `${this.height}px`;
        this.overlayCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }
    setLinks(links) {
      this.links = links;
    }
    setRebuttalIntensity(intensity) {
      this.rebuttalIntensity = Math.max(0, Math.min(1, intensity));
    }
    spawnBurst(x, y, color = "#d9a441", count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 45 + Math.random() * 140;
        const maxLife = 0.45 + Math.random() * 0.45;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.2 + Math.random() * 3.5,
          color,
          life: maxLife,
          maxLife
        });
      }
    }
    step(dt) {
      const safeDt = Math.min(dt, 0.1);
      this.time += safeDt;
      for (const m of this.motes) {
        m.x += m.vx * safeDt;
        m.y += m.vy * safeDt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= safeDt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * safeDt;
        s.y += s.vy * safeDt;
        s.vx *= 0.94;
        s.vy = s.vy * 0.94 + 35 * safeDt;
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let offsetX = 0;
        let offsetY = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          offsetY = (h - drawH) * 0.5;
        } else {
          drawW = h * imgAspect;
          offsetX = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
      } else {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 60, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
        grad.addColorStop(0, "#2a4a37");
        grad.addColorStop(1, "#14261c");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const lampGrad = ctx.createRadialGradient(w * 0.5, h * 0.14, 20, w * 0.5, h * 0.42, Math.max(w, h) * 0.65);
      lampGrad.addColorStop(0, "rgba(255, 228, 168, 0.13)");
      lampGrad.addColorStop(0.5, "rgba(255, 214, 140, 0.04)");
      lampGrad.addColorStop(1, "rgba(8, 14, 11, 0.34)");
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.motes) {
        const twinkle = 0.6 + 0.4 * Math.sin(this.time * 1.8 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 232, 180, ${(m.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }
      const fxCtx = this.overlayCtx ?? ctx;
      if (this.overlayCtx) {
        this.overlayCtx.clearRect(0, 0, w, h);
      }
      for (const link of this.links) {
        if (!link.fromEl.isConnected || !link.toEl.isConnected) continue;
        const r1 = link.fromEl.getBoundingClientRect();
        const r2 = link.toEl.getBoundingClientRect();
        if (r1.width === 0 || r2.width === 0) continue;
        const x1 = r1.left + (r1.left > r2.left ? 4 : r1.width - 4);
        const y1 = r1.top + r1.height * 0.5;
        const x2 = r2.left + (r2.left > r1.left ? 4 : r2.width - 4);
        const y2 = r2.top + r2.height * 0.5;
        const midX = (x1 + x2) * 0.5;
        const curveLift = Math.min(54, Math.abs(x2 - x1) * 0.16);
        const cy1 = y1 - curveLift;
        const cy2 = y2 - curveLift;
        fxCtx.save();
        fxCtx.beginPath();
        fxCtx.moveTo(x1, y1);
        fxCtx.bezierCurveTo(midX, cy1, midX, cy2, x2, y2);
        fxCtx.strokeStyle = link.color;
        fxCtx.globalAlpha = 0.22 * link.strength;
        fxCtx.lineWidth = 7;
        fxCtx.stroke();
        fxCtx.beginPath();
        fxCtx.moveTo(x1, y1);
        fxCtx.bezierCurveTo(midX, cy1, midX, cy2, x2, y2);
        fxCtx.strokeStyle = link.color;
        fxCtx.globalAlpha = 0.85 * link.strength;
        fxCtx.lineWidth = 2.4;
        if (link.dashed) {
          fxCtx.setLineDash([7, 6]);
          fxCtx.lineDashOffset = -this.time * 28;
        }
        fxCtx.stroke();
        const t = this.time * 0.55 % 1;
        const inv = 1 - t;
        const px = inv * inv * inv * x1 + 3 * inv * inv * t * midX + 3 * inv * t * t * midX + t * t * t * x2;
        const py = inv * inv * inv * y1 + 3 * inv * inv * t * cy1 + 3 * inv * t * t * cy2 + t * t * t * y2;
        fxCtx.setLineDash([]);
        fxCtx.beginPath();
        fxCtx.arc(px, py, 4, 0, Math.PI * 2);
        fxCtx.fillStyle = "#fff5d6";
        fxCtx.globalAlpha = 0.95;
        fxCtx.fill();
        fxCtx.strokeStyle = link.color;
        fxCtx.lineWidth = 1.6;
        fxCtx.stroke();
        fxCtx.beginPath();
        fxCtx.arc(x1, y1, 3.8, 0, Math.PI * 2);
        fxCtx.arc(x2, y2, 3.8, 0, Math.PI * 2);
        fxCtx.fillStyle = link.color;
        fxCtx.fill();
        fxCtx.restore();
      }
      if (this.rebuttalIntensity > 0.01) {
        const pulse = 0.55 + 0.45 * Math.sin(this.time * 7);
        const alpha = this.rebuttalIntensity * (0.14 + 0.1 * pulse);
        const vig = fxCtx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        vig.addColorStop(0, "rgba(139, 38, 53, 0)");
        vig.addColorStop(1, `rgba(165, 34, 52, ${alpha.toFixed(3)})`);
        fxCtx.fillStyle = vig;
        fxCtx.fillRect(0, 0, w, h);
      }
      for (const s of this.sparks) {
        const ratio = Math.max(0, s.life / s.maxLife);
        fxCtx.save();
        fxCtx.globalAlpha = ratio;
        fxCtx.fillStyle = s.color;
        fxCtx.beginPath();
        fxCtx.arc(s.x, s.y, s.size * ratio, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
    }
    dispose() {
      window.removeEventListener("resize", this.onResizeBound);
    }
  };

  // src/data/cases.ts
  var CASES = [
    {
      id: "pollinators",
      number: 1,
      title: "Urban Meadow Pollinators",
      discipline: "Urban Ecology",
      difficulty: "Introductory",
      author1: {
        author: "Dr. Mara Lindholm",
        journal: "Journal of Urban Ecology",
        year: 2024,
        methodTag: "2-Year Suburban Park Survey",
        segments: [
          { id: "a1_0", text: "Converting mowed city turf into native wildflower meadows ", role: "neutral" },
          { id: "a1_thesis", text: "universally restores native bee diversity within two growing seasons", role: "thesis" },
          { id: "a1_1", text: ". Our team tracked floral visitation across ", role: "neutral" },
          { id: "a1_scope", text: "18 suburban parks in northern Europe over two summers", role: "scope" },
          { id: "a1_2", text: ", recording a 64% rise in overall bee sightings.", role: "neutral" }
        ]
      },
      author2: {
        author: "Dr. Kenji Takahashi",
        journal: "Applied Entomology Review",
        year: 2025,
        methodTag: "4-Year Taxonomic & Corridor Study",
        segments: [
          { id: "a2_0", text: "Monitoring ", role: "neutral" },
          { id: "a2_scope", text: "34 city-center and suburban meadow plots across four years", role: "scope" },
          { id: "a2_1", text: ", we found that ", role: "neutral" },
          { id: "a2_thesis", text: "generalist bumblebees rebounded rapidly, whereas specialist solitary bees recovered only within 400 m of woodland corridors", role: "thesis" },
          { id: "a2_2", text: ". Isolated downtown meadows remained species-poor despite lush blooms.", role: "neutral" }
        ]
      },
      claimSlots: [
        {
          id: "c1_universal",
          label: "A1 Claim: Universal Bee Recovery",
          shortText: '"Universally restores native bee diversity"',
          expectedDataId: "d1_specialist"
        },
        {
          id: "c1_speed",
          label: "A1 Claim: Rapid 2-Year Rebound",
          shortText: '"64% rise in overall sightings within two seasons"',
          expectedDataId: "d1_generalist"
        }
      ],
      dataPoints: [
        {
          id: "d1_generalist",
          label: "A2 Data: Generalist Rebound",
          shortText: "Generalist bumblebees rebounded rapidly across all plots",
          targetClaimId: "c1_speed",
          effect: "supports"
        },
        {
          id: "d1_specialist",
          label: "A2 Data: Woodland Limit",
          shortText: "Specialist bees recovered only within 400 m of woodlands",
          targetClaimId: "c1_universal",
          effect: "qualifies"
        }
      ],
      methodologyClash: {
        title: "Taxonomic Scope Clash",
        badge: "All Bees vs. Guild Split",
        description: "Author 1 counted total bee sightings in suburban parks; Author 2 separated generalists from specialists across dense city cores. Overlap narrows to partial qualification.",
        sliderShift: -18,
        targetRange: [-35, 35],
        calibrationHint: 'Set the slider near the middle ("Qualifies Scope", -35% to +35%): Author 2 confirms generalists but restricts specialists.'
      },
      candidates: [
        {
          id: "cand_1_ok",
          text: "Wildflower meadows rapidly aid generalist bees, but restoring specialist bees also depends on nearby woodland corridors.",
          isExtreme: false,
          rejectReason: "Wait \u2014 this accurately reflects both halves of Author 2\u2019s data without going beyond the text."
        },
        {
          id: "cand_1_ext1",
          text: "Planting wildflower meadows is a waste of municipal funds because native bees cannot survive inside cities.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 never called meadows a waste and explicitly found generalists rebounded rapidly."
        },
        {
          id: "cand_1_ext2",
          text: "Author 1 fabricated the suburban park counts by misidentifying wasps as native bumblebees.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 never questioned Author 1\u2019s species identification or integrity."
        },
        {
          id: "cand_1_ext3",
          text: "Pesticide runoff from nearby highways is the sole reason downtown specialist bees failed to recover.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 tested woodland proximity, not highway pesticide runoff."
        }
      ],
      correctBridge: "partial_qualification",
      bridgeExplanation: 'Author 2 confirms that generalist bumblebees rebound quickly in planted meadows, but qualifies Author 1\u2019s claim of "universal" recovery by showing specialist solitary bees require woodland corridors within 400 m.',
      rebuttal: {
        prompt: 'Reviewer 3 objects: "Takahashi\u2019s isolated downtown plots stayed species-poor! Doesn\u2019t that completely refute Lindholm\u2019s meadow policy?"',
        timeLimitSec: 22,
        options: [
          {
            id: "reb1_a",
            text: "No \u2014 Takahashi confirmed rapid generalist rebound, so the data qualifies scope rather than refuting meadows outright.",
            isCorrect: true,
            feedback: "Sharp editorial ruling! Partial qualification preserves what both studies agree on."
          },
          {
            id: "reb1_b",
            text: "Yes \u2014 any exception in downtown plots invalidates all suburban park data.",
            isCorrect: false,
            feedback: "Too extreme: an exception narrows the scope of a claim rather than erasing valid suburban results."
          },
          {
            id: "reb1_c",
            text: "No \u2014 Takahashi actually proved specialist bees prefer concrete rooftops.",
            isCorrect: false,
            feedback: "Unsupported! Takahashi found specialists needed woodland corridors, not rooftops."
          }
        ]
      }
    },
    {
      id: "cool_roofs",
      number: 2,
      title: "Cool Roofs & Street Heat",
      discipline: "Urban Microclimates",
      difficulty: "Intermediate",
      author1: {
        author: "Dr. Evelyn Sato",
        journal: "Metropolitan Climate Quarterly",
        year: 2023,
        methodTag: "Rooftop Thermal Imagery",
        segments: [
          { id: "a1_0", text: "Coating dark commercial roofs with high-albedo white paint ", role: "neutral" },
          { id: "a1_thesis", text: "lowers street-level pedestrian heat exposure by at least 2.5\xB0C across dense downtown corridors", role: "thesis" },
          { id: "a1_1", text: ". This estimate draws on ", role: "neutral" },
          { id: "a1_scope", text: "infrared rooftop thermal readings from 12 mid-rise buildings", role: "scope" },
          { id: "a1_2", text: " during peak July afternoons.", role: "neutral" }
        ]
      },
      author2: {
        author: "Dr. David Okafor",
        journal: "Boundary-Layer Atmospheric Studies",
        year: 2025,
        methodTag: "Mobile Street-Level Sensors",
        segments: [
          { id: "a2_0", text: "Using ", role: "neutral" },
          { id: "a2_scope", text: "street-level mobile air sensors across 40 dense downtown blocks with coated white roofs", role: "scope" },
          { id: "a2_1", text: ", we observed that while roof surfaces cooled sharply, ", role: "neutral" },
          { id: "a2_thesis", text: "canyon-level pedestrian air temperatures changed by less than 0.2\xB0C", role: "thesis" },
          { id: "a2_2", text: " because high-rise wind shear isolated rooftop air from sidewalks.", role: "neutral" }
        ]
      },
      claimSlots: [
        {
          id: "c2_street",
          label: "A1 Claim: 2.5\xB0C Street Cooling",
          shortText: '"Lowers street-level pedestrian heat by >= 2.5\xB0C"',
          expectedDataId: "d2_canyon"
        },
        {
          id: "c2_roof",
          label: "A1 Evidence: Rooftop Thermal Drop",
          shortText: '"Infrared rooftop readings from 12 mid-rise buildings"',
          expectedDataId: "d2_shear"
        }
      ],
      dataPoints: [
        {
          id: "d2_canyon",
          label: "A2 Data: < 0.2\xB0C Sidewalk Shift",
          shortText: "Pedestrian air temperature changed by less than 0.2\xB0C",
          targetClaimId: "c2_street",
          effect: "contradicts"
        },
        {
          id: "d2_shear",
          label: "A2 Data: Wind-Shear Decoupling",
          shortText: "High-rise wind shear trapped rooftop cooling above street canyons",
          targetClaimId: "c2_roof",
          effect: "contradicts"
        }
      ],
      methodologyClash: {
        title: "Sensor Elevation Clash",
        badge: "Rooftop IR vs. Sidewalk Air",
        description: "Author 1 extrapolated street comfort from rooftop infrared cameras; Author 2 measured actual sidewalk air. This clash shifts the overlap sharply into Direct Refutation!",
        sliderShift: -32,
        targetRange: [-100, -45],
        calibrationHint: 'Slide left into "Direct Contradiction" (-100% to -45%): street-level sensors directly refute the 2.5\xB0C pedestrian claim.'
      },
      candidates: [
        {
          id: "cand_2_ok",
          text: "Even though white coatings cool roof surfaces, direct sidewalk measurements show they fail to achieve the claimed 2.5\xB0C pedestrian cooling in dense downtowns.",
          isExtreme: false,
          rejectReason: "Hold on \u2014 this directly reflects Author 2\u2019s sidewalk sensor findings."
        },
        {
          id: "cand_2_ext1",
          text: "White roof coatings increase indoor air-conditioning bills and should be banned nationwide.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 never measured indoor energy bills or advocated a ban."
        },
        {
          id: "cand_2_ext2",
          text: "Urban street trees are the only effective method for cooling downtown sidewalks.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 did not test or mention urban street trees."
        },
        {
          id: "cand_2_ext3",
          text: "Reflective paint actually heats up rooftop membranes by trapping infrared energy.",
          isExtreme: true,
          rejectReason: "Contradicts Author 2: Author 2 explicitly noted that roof surfaces cooled sharply."
        }
      ],
      correctBridge: "direct_refutation",
      bridgeExplanation: "Author 2\u2019s street-level measurements across 40 coated blocks (<0.2\xB0C change) directly refute Author 1\u2019s claim that white roofs cut pedestrian heat by at least 2.5\xB0C, pinpointing rooftop-to-street wind-shear decoupling.",
      rebuttal: {
        prompt: 'Reviewer 3 challenges: "Okafor admits roof surfaces cooled sharply. Why shouldn\u2019t this be a Partial Qualification instead of Direct Refutation?"',
        timeLimitSec: 20,
        options: [
          {
            id: "reb2_a",
            text: "Because Sato\u2019s core thesis specifically claimed >= 2.5\xB0C street-level pedestrian cooling, which Okafor\u2019s sidewalk data directly contradicts.",
            isCorrect: true,
            feedback: "Exact match! Always anchor the bridge to Author 1\u2019s specific central claim."
          },
          {
            id: "reb2_b",
            text: "Because Okafor proved rooftop infrared cameras never work in July.",
            isCorrect: false,
            feedback: "Overstated: Okafor confirmed roofs cooled, just that cooling did not reach sidewalks."
          },
          {
            id: "reb2_c",
            text: "Because Okafor studied 40 blocks, and larger sample sizes always mean refutation.",
            isCorrect: false,
            feedback: "Methodological fallacy: sample size alone never determines agreement or refutation."
          }
        ]
      }
    },
    {
      id: "bronze_glaze",
      number: 3,
      title: "Bronze Age Amphora Glazes",
      discipline: "Archaeometry",
      difficulty: "Nuanced",
      author1: {
        author: "Dr. Priya Nair",
        journal: "Mediterranean Material Culture",
        year: 2022,
        methodTag: "Coastal Kiln Slag Analysis",
        segments: [
          { id: "a1_0", text: "The metallic iridescence on 14th-century BCE coastal amphorae ", role: "neutral" },
          { id: "a1_thesis", text: "resulted from intentional two-stage reduction firing rather than accidental seawater salt deposition", role: "thesis" },
          { id: "a1_1", text: ". Our conclusion rests on ", role: "neutral" },
          { id: "a1_scope", text: "oxygen-starved wood-ash slag recovered from two kilns at Port Kalyx", role: "scope" },
          { id: "a1_2", text: ".", role: "neutral" }
        ]
      },
      author2: {
        author: "Dr. Thomas Albers",
        journal: "Archaeometry & Ceramic Science",
        year: 2025,
        methodTag: "Microscopy & Lab Replication",
        segments: [
          { id: "a2_0", text: "Scanning ", role: "neutral" },
          { id: "a2_scope", text: "62 amphora shards from dry inland mountain burials and running lab kiln replications", role: "scope" },
          { id: "a2_1", text: ", we verified that ", role: "neutral" },
          { id: "a2_thesis", text: "identical crystalline iron-oxide sheen formed under controlled reduction firing without any marine salts", role: "thesis" },
          { id: "a2_2", text: ".", role: "neutral" }
        ]
      },
      claimSlots: [
        {
          id: "c3_intentional",
          label: "A1 Claim: Reduction Firing",
          shortText: '"Intentional two-stage reduction firing"',
          expectedDataId: "d3_lab"
        },
        {
          id: "c3_nosalt",
          label: "A1 Claim: Not Seawater Salt",
          shortText: '"Rather than accidental seawater salt deposition"',
          expectedDataId: "d3_inland"
        }
      ],
      dataPoints: [
        {
          id: "d3_inland",
          label: "A2 Data: Inland Burials",
          shortText: "62 shards from dry mountain burials show the same sheen",
          targetClaimId: "c3_nosalt",
          effect: "supports"
        },
        {
          id: "d3_lab",
          label: "A2 Data: Salt-Free Lab Kiln",
          shortText: "Lab reduction firing reproduced the iron-oxide crystal layer",
          targetClaimId: "c3_intentional",
          effect: "supports"
        }
      ],
      methodologyClash: {
        title: "Convergent Methods Check",
        badge: "Field Slag + Lab Replication",
        description: "Author 1 used coastal kiln excavations; Author 2 used inland burial microscopy and salt-free lab replication. Independent methods converge strongly!",
        sliderShift: 24,
        targetRange: [50, 100],
        calibrationHint: 'Slide right into "Independent Confirmation" (+50% to +100%): inland shards and lab replication converge with Author 1.'
      },
      candidates: [
        {
          id: "cand_3_ok",
          text: "Inland shard microscopy and salt-free kiln replications independently bolster the claim that reduction firing, not seawater, produced the metallic glaze.",
          isExtreme: false,
          rejectReason: "Keep this one! It accurately synthesizes Author 2\u2019s independent confirmation."
        },
        {
          id: "cand_3_ext1",
          text: "Port Kalyx potters exported amphorae exclusively to mountain royalty as religious offerings.",
          isExtreme: true,
          rejectReason: "Beyond the text: neither author discusses trade monopolies or royal religious offerings."
        },
        {
          id: "cand_3_ext2",
          text: "Albers proved that coastal potters burned olive-wood charcoal at precisely 1,100\xB0C.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 never specified olive-wood fuel or exact historical firing temperatures."
        },
        {
          id: "cand_3_ext3",
          text: "All Bronze Age Mediterranean ceramics used identical iron-oxide reduction glazes.",
          isExtreme: true,
          rejectReason: "Overgeneralization: Author 2 studied 62 amphora shards, not all Bronze Age ceramics."
        }
      ],
      correctBridge: "independent_confirmation",
      bridgeExplanation: "Using completely independent evidence (inland mountain shards untouched by seawater plus salt-free experimental kiln runs), Author 2 confirms Author 1\u2019s reduction-firing mechanism.",
      rebuttal: {
        prompt: 'Reviewer 3 probes: "Albers didn\u2019t excavate Port Kalyx! Can an inland lab study truly confirm Nair\u2019s coastal kiln hypothesis?"',
        timeLimitSec: 20,
        options: [
          {
            id: "reb3_a",
            text: "Yes \u2014 ruling out seawater via inland shards and replicating the crystal structure independently confirms the reduction mechanism.",
            isCorrect: true,
            feedback: "Spot on! Independent lines of evidence are the hallmark of Independent Confirmation."
          },
          {
            id: "reb3_b",
            text: "No \u2014 laboratory replication always invalidates field archaeology.",
            isCorrect: false,
            feedback: "Incorrect: experimental replication complements field evidence rather than invalidating it."
          },
          {
            id: "reb3_c",
            text: "Yes \u2014 because Albers proved the inland shards were made in Port Kalyx\u2019s exact two kilns.",
            isCorrect: false,
            feedback: "Beyond the text: Albers confirmed the firing mechanism, not the exact workshop origin."
          }
        ]
      }
    },
    {
      id: "sleep_memory",
      number: 4,
      title: "Slow-Wave Sleep & Motor Memory",
      discipline: "Cognitive Neuroscience",
      difficulty: "Advanced",
      author1: {
        author: "Dr. Hannah Kowalski",
        journal: "Neurobiology of Learning",
        year: 2024,
        methodTag: "Overnight Deprivation Trial",
        segments: [
          { id: "a1_0", text: "Our overnight deprivation trials indicate that ", role: "neutral" },
          { id: "a1_thesis", text: "uninterrupted 90-minute slow-wave sleep bouts are strictly required to consolidate newly learned finger-tapping sequences", role: "thesis" },
          { id: "a1_1", text: ". We tested ", role: "neutral" },
          { id: "a1_scope", text: "48 college students on complex irregular key sequences", role: "scope" },
          { id: "a1_2", text: " after sleep or continuous awake distraction.", role: "neutral" }
        ]
      },
      author2: {
        author: "Dr. Mateo Alvarez",
        journal: "Experimental Sleep Medicine",
        year: 2025,
        methodTag: "Quiet-Wake vs. Nap Crossover",
        segments: [
          { id: "a2_0", text: "Comparing ", role: "neutral" },
          { id: "a2_scope", text: "96 adults (ages 20\u201365) across 20-minute quiet-wakefulness rests and full naps", role: "scope" },
          { id: "a2_1", text: ", we observed that ", role: "neutral" },
          { id: "a2_thesis", text: "slow-wave sleep still boosted complex irregular sequences, but simple rhythmic sequences consolidated equally well during quiet wakefulness", role: "thesis" },
          { id: "a2_2", text: ".", role: "neutral" }
        ]
      },
      claimSlots: [
        {
          id: "c4_strict",
          label: "A1 Claim: Strictly Required for All Sequences",
          shortText: '"Strictly required to consolidate newly learned sequences"',
          expectedDataId: "d4_simple"
        },
        {
          id: "c4_complex",
          label: "A1 Scope: Complex Irregular Sequences",
          shortText: '"Complex irregular key sequences after sleep"',
          expectedDataId: "d4_complex"
        }
      ],
      dataPoints: [
        {
          id: "d4_complex",
          label: "A2 Data: Complex Task Boost",
          shortText: "Slow-wave sleep boosted complex irregular sequence gains",
          targetClaimId: "c4_complex",
          effect: "supports"
        },
        {
          id: "d4_simple",
          label: "A2 Data: Quiet-Wake Equivalence",
          shortText: "Simple rhythmic sequences consolidated equally in quiet rest",
          targetClaimId: "c4_strict",
          effect: "qualifies"
        }
      ],
      methodologyClash: {
        title: "Task Complexity Clash",
        badge: "Complex-Only vs. Split Difficulty",
        description: "Author 1 only tested complex irregular sequences against distracted wakefulness; Author 2 added quiet-wakefulness and simple rhythmic tasks. Overlap narrows to Partial Qualification!",
        sliderShift: -20,
        targetRange: [-35, 35],
        calibrationHint: 'Calibrate near the center ("Partial Qualification", -35% to +35%): sleep still helps complex tasks, but isn\u2019t strictly required for simple ones.'
      },
      candidates: [
        {
          id: "cand_4_ok",
          text: "Slow-wave sleep remains beneficial for complex irregular motor sequences, but it is not strictly necessary when sequences are simple and rhythmic.",
          isExtreme: false,
          rejectReason: "Keep this card! It captures both the agreement on complex tasks and the qualification on simple tasks."
        },
        {
          id: "cand_4_ext1",
          text: "Quiet wakefulness can completely replace nightly sleep for athletes and musicians.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 never claimed quiet rest replaces sleep, and noted sleep still boosted complex tasks."
        },
        {
          id: "cand_4_ext2",
          text: "Older adults aged 60\u201365 cannot consolidate motor memories during slow-wave sleep.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 included ages 20\u201365 in the sample but did not report age-related consolidation failure."
        },
        {
          id: "cand_4_ext3",
          text: "REM dream sleep is the true driver of finger-tapping memory rather than slow-wave sleep.",
          isExtreme: true,
          rejectReason: "Beyond the text: neither abstract attributes consolidation to REM dream sleep."
        }
      ],
      correctBridge: "partial_qualification",
      bridgeExplanation: 'Author 2 agrees that slow-wave sleep boosts complex irregular sequences (matching Author 1\u2019s test task), but qualifies the sweeping "strictly required" claim by showing quiet wakefulness consolidates simple rhythmic sequences just as well.',
      rebuttal: {
        prompt: 'Reviewer 3 snaps: "Alvarez showed quiet wakefulness matched naps on simple sequences \u2014 doesn\u2019t that make Kowalski\u2019s slow-wave sleep effect an artifact?"',
        timeLimitSec: 18,
        options: [
          {
            id: "reb4_a",
            text: "No \u2014 Alvarez replicated the slow-wave boost on complex irregular sequences, so the effect is real but task-dependent.",
            isCorrect: true,
            feedback: "Precision editorial judgment! Task complexity defines the boundary condition."
          },
          {
            id: "reb4_b",
            text: "Yes \u2014 Kowalski\u2019s students were simply tired from college exams.",
            isCorrect: false,
            feedback: "Speculation beyond the text! Stay strictly anchored to reported experimental variables."
          },
          {
            id: "reb4_c",
            text: "No \u2014 Alvarez proved naps last 90 minutes while quiet rest lasts 20 minutes, so they cannot be compared.",
            isCorrect: false,
            feedback: "Misreads the study: Alvarez explicitly compared both conditions in a crossover design."
          }
        ]
      }
    },
    {
      id: "deep_sea_flash",
      number: 5,
      title: "Deep-Sea Bioluminescent Flashes",
      discipline: "Marine Biology",
      difficulty: "Master",
      author1: {
        author: "Dr. Claire Beaulieu",
        journal: "Bathypelagic Ecology",
        year: 2023,
        methodTag: "Tethered ROV Video Captures",
        segments: [
          { id: "a1_0", text: "Synchronized blue-green flashes in mesopelagic lanternfish ", role: "neutral" },
          { id: "a1_thesis", text: "primarily serve as burglar alarms that summon larger secondary predators to drive away attacking squid", role: "thesis" },
          { id: "a1_1", text: ". We inferred this defense from ", role: "neutral" },
          { id: "a1_scope", text: "three tethered ROV dives where bright spotlights illuminated nearby apex fish", role: "scope" },
          { id: "a1_2", text: ".", role: "neutral" }
        ]
      },
      author2: {
        author: "Dr. Samuel Mensah",
        journal: "Deep-Ocean Behavioral Science",
        year: 2025,
        methodTag: "110 Untethered Camera Traps",
        segments: [
          { id: "a2_0", text: "Across ", role: "neutral" },
          { id: "a2_scope", text: "110 untethered red-light camera-trap encounters and controlled flume assays", role: "scope" },
          { id: "a2_1", text: ", ", role: "neutral" },
          { id: "a2_thesis", text: "synchronized flashes disrupted squid strike accuracy via brief visual dazzling, while zero secondary predators arrived within 90 seconds", role: "thesis" },
          { id: "a2_2", text: " of any flash event.", role: "neutral" }
        ]
      },
      claimSlots: [
        {
          id: "c5_alarm",
          label: "A1 Claim: Summons Secondary Predators",
          shortText: '"Burglar alarms that summon larger secondary predators"',
          expectedDataId: "d5_zero"
        },
        {
          id: "c5_mechanism",
          label: "A1 Mechanism: Drives Away Squid via Apex Fish",
          shortText: '"Apex fish drive away attacking squid"',
          expectedDataId: "d5_dazzle"
        }
      ],
      dataPoints: [
        {
          id: "d5_zero",
          label: "A2 Data: Zero Apex Arrivals",
          shortText: "Zero secondary predators arrived within 90s in 110 natural bouts",
          targetClaimId: "c5_alarm",
          effect: "contradicts"
        },
        {
          id: "d5_dazzle",
          label: "A2 Data: Direct Visual Dazzling",
          shortText: "Flashes directly disrupted squid strike accuracy in flume assays",
          targetClaimId: "c5_mechanism",
          effect: "contradicts"
        }
      ],
      methodologyClash: {
        title: "Observer Artifact Clash",
        badge: "ROV Spotlights vs. Red-Light Traps",
        description: "Author 1\u2019s tethered ROV spotlights may have attracted apex fish artificially; Author 2\u2019s 110 unobtrusive camera traps recorded zero arrivals. Direct Refutation!",
        sliderShift: -36,
        targetRange: [-100, -45],
        calibrationHint: 'Slide left into "Direct Contradiction" (-100% to -45%): zero secondary predators arrived across 110 undisturbed encounters.'
      },
      candidates: [
        {
          id: "cand_5_ok",
          text: "Rather than summoning secondary predators, lanternfish flashes directly deter attacking squid by temporarily dazzling their vision.",
          isExtreme: false,
          rejectReason: "Keep this card! It strictly matches Author 2\u2019s zero-arrival and dazzling findings."
        },
        {
          id: "cand_5_ext1",
          text: "The burglar-alarm hypothesis has been disproven for every bioluminescent organism in the ocean.",
          isExtreme: true,
          rejectReason: "Overgeneralization: Author 2 studied mesopelagic lanternfish, not every bioluminescent organism."
        },
        {
          id: "cand_5_ext2",
          text: "Mesopelagic squid are completely blind to red wavelengths and therefore cannot hunt in deep water.",
          isExtreme: true,
          rejectReason: "Beyond the text: Author 2 used red light to avoid disturbance, not to prove squid cannot hunt."
        },
        {
          id: "cand_5_ext3",
          text: "Lanternfish only flash to attract mates during winter spawning migrations.",
          isExtreme: true,
          rejectReason: "Contradicts Author 2: Author 2 documented predator-deterrence dazzling during squid attacks."
        }
      ],
      correctBridge: "direct_refutation",
      bridgeExplanation: "Author 2\u2019s 110 undisturbed encounters recorded zero secondary predators arriving within 90 seconds, directly refuting Author 1\u2019s burglar-alarm claim and demonstrating direct visual dazzling instead.",
      rebuttal: {
        prompt: 'Reviewer 3 challenges: "Mensah\u2019s data is compelling \u2014 should our editorial note declare the burglar-alarm theory dead across all marine biology?"',
        timeLimitSec: 18,
        options: [
          {
            id: "reb5_a",
            text: "No \u2014 Mensah strictly refuted the mechanism in mesopelagic lanternfish-squid encounters, not across all marine taxa.",
            isCorrect: true,
            feedback: "Masterful peer review! Even a direct refutation stays bound to the evidence scope."
          },
          {
            id: "reb5_b",
            text: "Yes \u2014 110 encounters is enough to generalize to every deep-sea phylum.",
            isCorrect: false,
            feedback: "Extreme leap! Never extrapolate one species interaction to all phyla."
          },
          {
            id: "reb5_c",
            text: "No \u2014 Mensah actually confirmed Beaulieu\u2019s ROV spotlights worked well.",
            isCorrect: false,
            feedback: "Incorrect: Mensah avoided spotlights entirely by using untethered red-light traps."
          }
        ]
      }
    }
  ];

  // src/gameController.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    casesCompleted: [],
    bestAccuracy: 0
  };
  var BRIDGE_LABELS = {
    direct_refutation: {
      title: "Direct Refutation",
      sub: "Author 2 directly contradicts Author 1\u2019s central claim"
    },
    partial_qualification: {
      title: "Partial Qualification",
      sub: "Author 2 confirms part, but narrows scope or conditions"
    },
    independent_confirmation: {
      title: "Independent Confirmation",
      sub: "Author 2 bolsters Author 1 via independent evidence"
    }
  };
  var GameController = class {
    uiRoot;
    bench;
    audio;
    screen = "title";
    phase = "map";
    caseIndex = 0;
    score = 0;
    bestScore = 0;
    lives = 3;
    maxLives = 3;
    totalActions = 0;
    correctActions = 0;
    streak = 0;
    // Per-case working state
    mappedIds = /* @__PURE__ */ new Set();
    linkedMap = /* @__PURE__ */ new Map();
    // claimId -> dataId
    selectedDataId = null;
    sliderValue = 0;
    clashActive = false;
    discardedIds = /* @__PURE__ */ new Set();
    selectedBridge = null;
    rebuttalTimer = 0;
    lastFeedback = "";
    lastFeedbackGood = false;
    lastRebuttalResult = "";
    lastCaseScore = 0;
    savedProgress = { ...DEFAULT_SAVE };
    unsubscribeAutoSave = null;
    paused = false;
    onKeyDownBound;
    constructor(uiRoot, bench, audio) {
      this.uiRoot = uiRoot;
      this.bench = bench;
      this.audio = audio;
      this.onKeyDownBound = (e) => this.handleKeyDown(e);
      window.addEventListener("keydown", this.onKeyDownBound);
      this.hydrateSave();
      this.render();
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("peer_review_progress", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.savedProgress = {
            ...DEFAULT_SAVE,
            ...loaded,
            bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
            bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
            casesCompleted: Array.isArray(loaded.casesCompleted) ? loaded.casesCompleted : []
          };
          this.bestScore = this.savedProgress.bestScore;
          if (this.screen === "title") {
            this.render();
          }
        }
        this.unsubscribeAutoSave = registerAutoSave(
          () => ({
            peer_review_progress: {
              ...this.savedProgress,
              bestScore: Math.max(this.savedProgress.bestScore, this.score),
              bestAccuracy: Math.max(this.savedProgress.bestAccuracy, this.getAccuracy())
            }
          }),
          { intervalMs: 12e3 }
        );
      } catch {
      }
    }
    persistProgress(completedCaseNum) {
      this.bestScore = Math.max(this.bestScore, this.score);
      const set = new Set(this.savedProgress.casesCompleted);
      if (completedCaseNum !== void 0) set.add(completedCaseNum);
      this.savedProgress = {
        schemaVersion: 1,
        bestScore: this.bestScore,
        casesCompleted: Array.from(set).sort((a, b) => a - b),
        bestAccuracy: Math.max(this.savedProgress.bestAccuracy, this.getAccuracy())
      };
      saveState("peer_review_progress", this.savedProgress).catch(() => {
      });
    }
    getPublicState() {
      return {
        screen: this.screen,
        phase: this.phase,
        caseIndex: this.caseIndex,
        totalCases: CASES.length,
        score: this.score,
        bestScore: this.bestScore,
        lives: this.lives,
        maxLives: this.maxLives,
        accuracy: this.getAccuracy(),
        rebuttalTimer: Math.round(this.rebuttalTimer * 10) / 10,
        sliderValue: this.sliderValue,
        clashActive: this.clashActive,
        mappedCount: this.mappedIds.size,
        linkedCount: this.linkedMap.size,
        discardedExtremeCount: this.discardedIds.size,
        selectedBridge: this.selectedBridge,
        player: {
          credibility: this.lives,
          streak: this.streak
        }
      };
    }
    get currentCase() {
      return CASES[Math.max(0, Math.min(this.caseIndex, CASES.length - 1))];
    }
    getAccuracy() {
      if (this.totalActions === 0) return 100;
      return Math.round(this.correctActions / this.totalActions * 100);
    }
    recordAction(correct) {
      this.totalActions += 1;
      if (correct) {
        this.correctActions += 1;
        this.streak += 1;
      } else {
        this.streak = 0;
      }
    }
    startNewGame() {
      this.audio.initAndUnlock();
      this.audio.playPaperRustle();
      this.score = 0;
      this.lives = this.maxLives;
      this.totalActions = 0;
      this.correctActions = 0;
      this.streak = 0;
      this.startCase(0);
    }
    startCase(index) {
      this.caseIndex = Math.max(0, Math.min(index, CASES.length - 1));
      this.screen = "playing";
      this.phase = "map";
      this.mappedIds.clear();
      this.linkedMap.clear();
      this.selectedDataId = null;
      this.sliderValue = 0;
      this.clashActive = false;
      this.discardedIds.clear();
      this.selectedBridge = null;
      this.rebuttalTimer = 0;
      this.lastFeedback = this.caseIndex === 0 ? "Tutorial: Click each author\u2019s core thesis and study scope directly inside the abstracts." : "Map both authors\u2019 Thesis and Evidence Scope to unlock the comparison bench.";
      this.lastFeedbackGood = true;
      this.lastRebuttalResult = "";
      this.lastCaseScore = 0;
      this.bench.setRebuttalIntensity(0);
      this.render();
    }
    step(dt) {
      if (this.paused) return;
      this.bench.step(dt);
      if (this.screen === "playing" && this.phase === "rebuttal" && this.rebuttalTimer > 0) {
        this.rebuttalTimer = Math.max(0, this.rebuttalTimer - dt);
        const ratio = 1 - this.rebuttalTimer / this.currentCase.rebuttal.timeLimitSec;
        this.bench.setRebuttalIntensity(0.35 + ratio * 0.65);
        const timerEl = this.uiRoot.querySelector(".rebuttal-timer");
        if (timerEl) {
          timerEl.textContent = `${Math.ceil(this.rebuttalTimer)}s`;
          timerEl.classList.toggle("urgent", this.rebuttalTimer <= 6);
        }
        if (this.rebuttalTimer <= 0) {
          this.handleRebuttalTimeout();
        }
      }
      this.bench.render();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    handleKeyDown(e) {
      if (e.key === "m" || e.key === "M") {
        this.audio.toggleMute();
        this.updateMuteBtn();
        return;
      }
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startNewGame();
        return;
      }
      if (this.screen === "summary" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.advanceFromSummary();
        return;
      }
      if (this.screen === "playing" && this.phase === "bridge") {
        if (e.key === "1") this.selectBridge("direct_refutation");
        if (e.key === "2") this.selectBridge("partial_qualification");
        if (e.key === "3") this.selectBridge("independent_confirmation");
        if (e.key === "Enter" && this.selectedBridge) this.submitBridge();
      } else if (this.screen === "playing" && this.phase === "rebuttal") {
        const idx = e.key === "1" ? 0 : e.key === "2" ? 1 : e.key === "3" ? 2 : -1;
        if (idx >= 0 && this.currentCase.rebuttal.options[idx]) {
          this.answerRebuttal(this.currentCase.rebuttal.options[idx].id);
        }
      } else if (this.screen === "playing") {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          const next = Math.max(-100, this.sliderValue - 5);
          this.handleSliderInput(next);
          const sliderEl = this.uiRoot.querySelector('[data-action="slider"]');
          if (sliderEl) sliderEl.value = String(next);
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          const next = Math.min(100, this.sliderValue + 5);
          this.handleSliderInput(next);
          const sliderEl = this.uiRoot.querySelector('[data-action="slider"]');
          if (sliderEl) sliderEl.value = String(next);
        }
      }
    }
    // ==================== PHASE 1: MAP THESIS & SCOPE ====================
    handleSegmentClick(segId, role, el) {
      this.audio.initAndUnlock();
      if (this.phase !== "map") return;
      if (this.mappedIds.has(segId)) return;
      if (role === "thesis" || role === "scope") {
        this.mappedIds.add(segId);
        this.recordAction(true);
        this.score += 35;
        this.lastCaseScore += 35;
        this.audio.playHighlight(role === "scope");
        const rect = el.getBoundingClientRect();
        this.bench.spawnBurst(
          rect.left + rect.width * 0.5,
          rect.top + rect.height * 0.5,
          role === "thesis" ? "#1d4e89" : "#146c6e",
          12
        );
        if (this.mappedIds.size >= 4) {
          this.phase = "link";
          this.lastFeedback = "Bench unlocked! Link Author 2\u2019s data points onto Author 1\u2019s claims, then calibrate the overlap slider.";
          this.lastFeedbackGood = true;
          this.audio.playDataLink();
        } else {
          this.lastFeedback = role === "thesis" ? "Core thesis highlighted! Find the remaining highlights." : "Evidence scope highlighted! Find the remaining highlights.";
          this.lastFeedbackGood = true;
        }
        this.render();
      } else {
        this.recordAction(false);
        this.audio.playError();
        el.classList.remove("wrong-flash");
        void el.offsetWidth;
        el.classList.add("wrong-flash");
        this.lastFeedback = "That\u2019s framing text \u2014 look for the author\u2019s main claim (Thesis) or sample/method (Evidence Scope).";
        this.lastFeedbackGood = false;
        this.updateFeedbackBanner();
      }
    }
    // ==================== PHASE 2: DATA LINKING & OVERLAP SLIDER ====================
    selectDataChip(dataId) {
      this.audio.initAndUnlock();
      if (this.phase !== "link") return;
      if (Array.from(this.linkedMap.values()).includes(dataId)) return;
      this.selectedDataId = this.selectedDataId === dataId ? null : dataId;
      this.audio.playHighlight(true);
      this.render();
    }
    tryLinkDataToClaim(dataId, claimId, targetEl) {
      this.audio.initAndUnlock();
      if (this.phase !== "link") return;
      if (this.linkedMap.has(claimId)) return;
      const claim = this.currentCase.claimSlots.find((c) => c.id === claimId);
      if (!claim) return;
      if (claim.expectedDataId === dataId) {
        this.linkedMap.set(claimId, dataId);
        this.selectedDataId = null;
        this.recordAction(true);
        this.score += 60;
        this.lastCaseScore += 60;
        this.audio.playDataLink();
        if (targetEl) {
          const rect = targetEl.getBoundingClientRect();
          this.bench.spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#d9a441", 16);
        }
        if (!this.clashActive && this.linkedMap.size >= 1) {
          this.clashActive = true;
          this.sliderValue = Math.max(-100, Math.min(100, this.currentCase.methodologyClash.sliderShift));
          this.audio.playPaperRustle();
          this.lastFeedback = `Methodology Clash detected (${this.currentCase.methodologyClash.badge})! Link the remaining data and calibrate the slider.`;
          this.lastFeedbackGood = true;
        } else {
          this.lastFeedback = "Data link snapped! Now set the Evidence Overlap Slider and click Lock Evidence Links.";
          this.lastFeedbackGood = true;
        }
        this.render();
      } else {
        this.recordAction(false);
        this.audio.playError();
        this.lastFeedback = "Mismatch \u2014 match Author 2\u2019s finding to the specific Author 1 claim it directly addresses.";
        this.lastFeedbackGood = false;
        this.updateFeedbackBanner();
      }
    }
    handleSliderInput(val) {
      this.sliderValue = val;
      this.audio.playSliderTick(val);
      const valEl = this.uiRoot.querySelector(".slider-num");
      const zoneEl = this.uiRoot.querySelector(".slider-zone-label");
      if (valEl) valEl.textContent = `${val > 0 ? "+" : ""}${val}%`;
      if (zoneEl) zoneEl.textContent = this.describeSliderZone(val);
    }
    describeSliderZone(val) {
      if (val <= -40) return "Direct Contradiction";
      if (val >= 45) return "Strong Confirmation";
      return "Partial Qualification";
    }
    lockEvidenceLinks() {
      this.audio.initAndUnlock();
      if (this.phase !== "link") return;
      if (this.linkedMap.size < this.currentCase.claimSlots.length) {
        this.audio.playError();
        this.lastFeedback = "Link both of Author 2\u2019s data points onto Author 1\u2019s claim slots first.";
        this.lastFeedbackGood = false;
        this.updateFeedbackBanner();
        return;
      }
      const [minR, maxR] = this.currentCase.methodologyClash.targetRange;
      if (this.sliderValue < minR || this.sliderValue > maxR) {
        this.recordAction(false);
        this.audio.playError();
        this.lastFeedback = this.currentCase.methodologyClash.calibrationHint;
        this.lastFeedbackGood = false;
        this.updateFeedbackBanner();
        return;
      }
      this.recordAction(true);
      this.score += 80;
      this.lastCaseScore += 80;
      this.audio.playBridgeSnap();
      this.phase = "filter";
      this.lastFeedback = 'Evidence overlap calibrated! Now discard every "Beyond the Text" extreme card into the Reject Tray.';
      this.lastFeedbackGood = true;
      this.render();
    }
    // ==================== PHASE 3: DISCARD EXTREME CHOICES ====================
    discardCandidate(cardId) {
      this.audio.initAndUnlock();
      if (this.phase !== "filter") return;
      if (this.discardedIds.has(cardId)) return;
      const card = this.currentCase.candidates.find((c) => c.id === cardId);
      if (!card) return;
      if (card.isExtreme) {
        this.discardedIds.add(cardId);
        this.recordAction(true);
        this.score += 50;
        this.lastCaseScore += 50;
        this.audio.playDiscardWhoosh();
        const trayEl = this.uiRoot.querySelector(".reject-tray");
        if (trayEl) {
          const rect = trayEl.getBoundingClientRect();
          this.bench.spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#8b2635", 16);
        }
        const extremeTotal = this.currentCase.candidates.filter((c) => c.isExtreme).length;
        if (this.discardedIds.size >= extremeTotal) {
          this.phase = "bridge";
          this.lastFeedback = "All extreme distractors rejected! Snap the exact Relationship Bridge in the center spine and Stamp Ruling.";
          this.lastFeedbackGood = true;
        } else {
          this.lastFeedback = `Rejected! ${card.rejectReason}`;
          this.lastFeedbackGood = true;
        }
        this.render();
      } else {
        this.recordAction(false);
        this.audio.playError();
        this.lastFeedback = card.rejectReason;
        this.lastFeedbackGood = false;
        this.updateFeedbackBanner();
      }
    }
    // ==================== PHASE 4: SNAP RELATIONSHIP BRIDGE ====================
    selectBridge(bridge) {
      this.audio.initAndUnlock();
      if (this.phase !== "bridge") return;
      this.selectedBridge = bridge;
      this.audio.playHighlight(false);
      this.render();
    }
    submitBridge() {
      this.audio.initAndUnlock();
      if (this.phase !== "bridge" || !this.selectedBridge) return;
      if (this.selectedBridge === this.currentCase.correctBridge) {
        this.recordAction(true);
        const bonus = 220 + this.streak * 15;
        this.score += bonus;
        this.lastCaseScore += bonus;
        this.audio.playBridgeSnap();
        const sealEl = this.uiRoot.querySelector(".seal-img");
        if (sealEl) {
          const rect = sealEl.getBoundingClientRect();
          this.bench.spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#e5c377", 28);
        }
        this.phase = "rebuttal";
        this.rebuttalTimer = this.currentCase.rebuttal.timeLimitSec;
        this.audio.playRebuttalAlert();
        this.bench.setRebuttalIntensity(0.4);
        this.render();
      } else {
        this.recordAction(false);
        this.lives = Math.max(0, this.lives - 1);
        this.audio.playError();
        if (this.lives <= 0) {
          this.triggerGameOver();
          return;
        }
        this.lastFeedback = `Credibility Seal lost! Re-check the overlap slider (${this.describeSliderZone(
          this.sliderValue
        )}) and the grounded response card.`;
        this.lastFeedbackGood = false;
        this.render();
      }
    }
    // ==================== PHASE 5: TIMED REBUTTAL ROUND ====================
    answerRebuttal(optionId) {
      this.audio.initAndUnlock();
      if (this.phase !== "rebuttal") return;
      const opt = this.currentCase.rebuttal.options.find((o) => o.id === optionId);
      if (!opt) return;
      this.bench.setRebuttalIntensity(0);
      if (opt.isCorrect) {
        this.recordAction(true);
        const timeBonus = Math.round(this.rebuttalTimer * 8);
        const totalGain = 150 + timeBonus;
        this.score += totalGain;
        this.lastCaseScore += totalGain;
        this.lastRebuttalResult = `Rebuttal Defended (+${totalGain} pts): ${opt.feedback}`;
        this.audio.playCaseFanfare();
        this.bench.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, "#e5c377", 34);
        this.persistProgress(this.currentCase.number);
        this.screen = "summary";
        this.render();
      } else {
        this.recordAction(false);
        this.lives = Math.max(0, this.lives - 1);
        this.audio.playError();
        if (this.lives <= 0) {
          this.triggerGameOver();
          return;
        }
        this.lastRebuttalResult = `Reviewer 3 scored a point (-1 Credibility Seal): ${opt.feedback}`;
        this.persistProgress(this.currentCase.number);
        this.screen = "summary";
        this.render();
      }
    }
    handleRebuttalTimeout() {
      this.bench.setRebuttalIntensity(0);
      this.recordAction(false);
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playError();
      if (this.lives <= 0) {
        this.triggerGameOver();
        return;
      }
      this.lastRebuttalResult = "Rebuttal timer expired (-1 Credibility Seal). Review the editorial note below before advancing.";
      this.persistProgress(this.currentCase.number);
      this.screen = "summary";
      this.render();
    }
    triggerGameOver() {
      this.bench.setRebuttalIntensity(0);
      this.persistProgress();
      this.screen = "gameover";
      this.render();
    }
    advanceFromSummary() {
      this.audio.playPaperRustle();
      if (this.caseIndex + 1 < CASES.length) {
        this.startCase(this.caseIndex + 1);
      } else {
        this.persistProgress(this.currentCase.number);
        this.screen = "victory";
        this.audio.playCaseFanfare();
        this.render();
      }
    }
    // ==================== LINK ARC SYNC ====================
    syncCanvasLinks() {
      const pairs = [];
      if (this.screen !== "playing" || this.phase === "rebuttal") {
        this.bench.setLinks([]);
        return;
      }
      if (this.mappedIds.has("a1_thesis") && this.mappedIds.has("a2_thesis")) {
        const a1 = this.uiRoot.querySelector('[data-seg-id="a1_thesis"]');
        const a2 = this.uiRoot.querySelector('[data-seg-id="a2_thesis"]');
        if (a1 && a2) {
          pairs.push({
            fromEl: a1,
            toEl: a2,
            color: "#e5c377",
            dashed: this.phase === "map" || this.phase === "link",
            strength: 0.78
          });
        }
      }
      for (const [claimId, dataId] of this.linkedMap.entries()) {
        const claimEl = this.uiRoot.querySelector(`[data-claim-id="${claimId}"]`);
        const chipEl = this.uiRoot.querySelector(`[data-chip-id="${dataId}"]`);
        const chip = this.currentCase.dataPoints.find((d) => d.id === dataId);
        if (claimEl && chipEl && chip) {
          const color = chip.effect === "supports" ? "#38b37c" : chip.effect === "qualifies" ? "#e5c377" : "#d9485b";
          pairs.push({
            fromEl: chipEl,
            toEl: claimEl,
            color,
            dashed: false,
            strength: 1
          });
        }
      }
      this.bench.setLinks(pairs);
    }
    updateFeedbackBanner() {
      const el = this.uiRoot.querySelector(".dock-feedback");
      if (!el) return;
      el.textContent = this.lastFeedback;
      el.classList.toggle("good", this.lastFeedbackGood);
    }
    updateMuteBtn() {
      const btn = this.uiRoot.querySelector('[data-action="mute"]');
      if (btn) btn.textContent = this.audio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    // ==================== RENDERING ====================
    render() {
      const c = this.currentCase;
      const phases = [
        { key: "map", label: "1. Map" },
        { key: "link", label: "2. Link" },
        { key: "filter", label: "3. Filter" },
        { key: "bridge", label: "4. Bridge" },
        { key: "rebuttal", label: "5. Rebuttal" }
      ];
      const phaseIdx = phases.findIndex((p) => p.key === this.phase);
      const hudHtml = `
      <header class="hud-bar interactive">
        <div class="hud-left">
          <span class="hud-case-pill">CASE ${c.number}/${CASES.length}</span>
          <span class="hud-discipline">${c.title}</span>
        </div>
        <div class="hud-center">
          <div class="phase-stepper" aria-label="Case phases">
            ${phases.map(
        (p, i) => `<span class="phase-step ${i === phaseIdx ? "active" : i < phaseIdx ? "done" : ""}">${p.label}</span>`
      ).join("")}
          </div>
        </div>
        <div class="hud-right">
          <div class="hud-stat">
            <span class="hud-stat-label">Score</span>
            <span class="hud-stat-val">${this.score}</span>
          </div>
          <div class="hud-stat">
            <span class="hud-stat-label">Accuracy</span>
            <span class="hud-stat-val">${this.getAccuracy()}%</span>
          </div>
          <div class="cred-seals" title="Editorial Credibility Seals">
            ${Array.from({ length: this.maxLives }).map((_, i) => `<span class="cred-seal ${i >= this.lives ? "lost" : ""}"></span>`).join("")}
          </div>
          <button class="icon-btn" data-action="mute" aria-label="Toggle audio">${this.audio.isMuted() ? "SFX OFF" : "SFX ON"}</button>
        </div>
      </header>
    `;
      const renderSegments = (segments) => {
        let lineNo = 0;
        return segments.filter((s) => s.text.trim().length > 1).map((s) => {
          lineNo += 1;
          const isMapped = this.mappedIds.has(s.id);
          const mappedClass = isMapped ? s.role === "thesis" ? "mapped-thesis" : "mapped-scope" : "";
          const clickClass = this.phase === "map" && !isMapped ? "clickable" : "";
          const cleanText = s.text.trim().replace(/^[.,;]\s*/, "");
          return `<div class="seg-span ${clickClass} ${mappedClass}" data-seg-id="${s.id}" data-seg-role="${s.role}"><span class="seg-line-no">${String(lineNo).padStart(2, "0")}</span><span>${cleanText}</span></div>`;
        }).join("");
      };
      const benchHtml = `
      <main class="bench-stage">
        <!-- LEFT FOLIO: AUTHOR 1 -->
        <section class="folio-card author1 interactive">
          <div class="folio-header">
            <div>
              <div class="folio-tag">Author 1 &middot; Primary Claim</div>
              <div class="folio-author">${c.author1.author}</div>
              <div class="folio-journal">${c.author1.journal} (${c.author1.year})</div>
            </div>
            <span class="method-pill">${c.author1.methodTag}</span>
          </div>
          <p class="abstract-body">${renderSegments(c.author1.segments)}</p>
          <div class="folio-subzone">
            <div class="subzone-title">Author 1 Claim Targets ${this.phase === "link" ? "(Drop or tap linked data here)" : ""}</div>
            ${c.claimSlots.map((slot) => {
        const linkedDataId = this.linkedMap.get(slot.id);
        const linkedChip = c.dataPoints.find((d) => d.id === linkedDataId);
        const ready = this.phase === "link" && !linkedDataId && Boolean(this.selectedDataId);
        return `
                  <div class="claim-slot ${linkedDataId ? "linked" : ""} ${ready ? "drop-ready" : ""}" data-claim-id="${slot.id}">
                    <div class="claim-label">${slot.label}</div>
                    <div class="claim-text">${slot.shortText}</div>
                    ${linkedChip ? `<div class="linked-tag">&#10003; Linked: ${linkedChip.label} (${linkedChip.effect})</div>` : ""}
                  </div>
                `;
      }).join("")}
          </div>
        </section>

        <!-- CENTER BRIDGE SPINE -->
        <aside class="bridge-spine interactive">
          <div class="spine-title">Comparison Bridge</div>
          <div class="slider-panel">
            <div class="slider-readout">
              <span class="slider-zone-label">${this.describeSliderZone(this.sliderValue)}</span>
              <span class="slider-num">${this.sliderValue > 0 ? "+" : ""}${this.sliderValue}%</span>
            </div>
            <input
              type="range"
              min="-100"
              max="100"
              step="5"
              value="${this.sliderValue}"
              class="overlap-slider"
              data-action="slider"
              ${this.phase !== "link" ? "disabled" : ""}
              aria-label="Evidence overlap slider"
            />
            <div class="slider-ticks">
              <span>Refutes</span>
              <span>Qualifies</span>
              <span>Confirms</span>
            </div>
          </div>

          ${this.clashActive ? `
            <div class="clash-box">
              <div class="clash-badge">&#9888; ${c.methodologyClash.title}</div>
              <div>${c.methodologyClash.description}</div>
            </div>
          ` : `
            <div class="slider-panel" style="font-size:12px; color:rgba(248,243,230,0.78); text-align:center;">
              ${this.phase === "map" ? "Highlight Thesis & Scope on both folios to unlock data linking." : "Link Author 2\u2019s data points to test for Methodology Clashes."}
            </div>
          `}

          <div class="bridge-options">
            ${Object.keys(BRIDGE_LABELS).map((key) => {
        const info = BRIDGE_LABELS[key];
        const disabled = this.phase !== "bridge";
        const selected = this.selectedBridge === key;
        return `
                  <button class="bridge-btn ${selected ? "selected" : ""}" data-bridge="${key}" ${disabled ? "disabled" : ""}>
                    <span class="bridge-btn-title">${info.title}</span>
                    <span class="bridge-btn-sub">${info.sub}</span>
                  </button>
                `;
      }).join("")}
          </div>

          <div class="seal-wrap">
            <img src="assets/sprites/bridge_seal.png" alt="Editorial Bridge Seal" class="seal-img ${this.selectedBridge ? "stamped" : ""}" />
            <button class="primary-btn" data-action="stamp-ruling" ${this.phase !== "bridge" || !this.selectedBridge ? "disabled" : ""}>Stamp Ruling</button>
          </div>
        </aside>

        <!-- RIGHT FOLIO: AUTHOR 2 -->
        <section class="folio-card author2 interactive">
          <div class="folio-header">
            <div>
              <div class="folio-tag">Author 2 &middot; Responding Evidence</div>
              <div class="folio-author">${c.author2.author}</div>
              <div class="folio-journal">${c.author2.journal} (${c.author2.year})</div>
            </div>
            <span class="method-pill">${c.author2.methodTag}</span>
          </div>
          <div class="abstract-body">${renderSegments(c.author2.segments)}</div>
          <div class="folio-subzone">
            <div class="subzone-title">Author 2 Data Points ${this.phase === "link" ? "(Drag or tap to select)" : ""}</div>
            ${c.dataPoints.map((chip) => {
        const used = Array.from(this.linkedMap.values()).includes(chip.id);
        const selected = this.selectedDataId === chip.id;
        return `
                  <div
                    class="data-chip ${used ? "used" : ""} ${selected ? "selected" : ""}"
                    data-chip-id="${chip.id}"
                    draggable="${this.phase === "link" && !used ? "true" : "false"}"
                  >
                    <div class="chip-label">${chip.label}</div>
                    <div class="chip-text">${chip.shortText}</div>
                  </div>
                `;
      }).join("")}
          </div>
        </section>
      </main>
    `;
      const dockHtml = this.renderActionDock(c);
      const overlayHtml = this.renderOverlay(c);
      this.uiRoot.innerHTML = this.screen === "title" ? overlayHtml : `${hudHtml}${benchHtml}${dockHtml}${overlayHtml}`;
      this.bindEvents();
      requestAnimationFrame(() => this.syncCanvasLinks());
    }
    renderActionDock(c) {
      const feedbackHtml = `<span class="dock-feedback ${this.lastFeedbackGood ? "good" : ""}">${this.lastFeedback}</span>`;
      if (this.phase === "map") {
        const pills = [
          { id: "a1_thesis", label: "A1 Thesis", cls: "found-thesis" },
          { id: "a1_scope", label: "A1 Scope", cls: "found-scope" },
          { id: "a2_thesis", label: "A2 Thesis", cls: "found-thesis" },
          { id: "a2_scope", label: "A2 Scope", cls: "found-scope" }
        ];
        return `
        <section class="action-dock interactive">
          <div class="dock-top">
            <span class="dock-cue">Step 1: Highlight Thesis (Blue) &amp; Evidence Scope (Teal)</span>
            ${feedbackHtml}
          </div>
          <div class="map-pills">
            ${pills.map(
          (p) => `<span class="map-pill ${this.mappedIds.has(p.id) ? p.cls : ""}">${this.mappedIds.has(p.id) ? "&#10003; " : ""}${p.label}</span>`
        ).join("")}
          </div>
        </section>
      `;
      }
      if (this.phase === "link") {
        const allLinked = this.linkedMap.size >= c.claimSlots.length;
        return `
        <section class="action-dock interactive">
          <div class="dock-top">
            <span class="dock-cue">Step 2: Link Author 2\u2019s Data onto Author 1\u2019s Claims &amp; Calibrate Overlap</span>
            <button class="primary-btn emerald" data-action="lock-links" ${allLinked ? "" : "disabled"}>
              Lock Evidence Links
            </button>
          </div>
          ${feedbackHtml}
        </section>
      `;
      }
      if (this.phase === "filter") {
        const extremeTotal = c.candidates.filter((x) => x.isExtreme).length;
        return `
        <section class="action-dock interactive">
          <div class="dock-top">
            <span class="dock-cue">Step 3: Discard All ${extremeTotal} Extreme / Beyond-the-Text Cards</span>
            ${feedbackHtml}
          </div>
          <div class="filter-layout">
            <div class="candidate-grid">
              ${c.candidates.map((card) => {
          const discarded = this.discardedIds.has(card.id);
          return `
                    <div
                      class="cand-card ${discarded ? "discarded" : ""}"
                      data-cand-id="${card.id}"
                      draggable="${discarded ? "false" : "true"}"
                    >
                      <div class="cand-text">${card.text}</div>
                      <div class="cand-actions">
                        ${discarded ? '<span style="font-family:SpaceMono,monospace;font-size:10px;color:#8b2635;">REJECTED</span>' : `<button class="reject-mini-btn" data-reject-id="${card.id}">Reject &rarr;</button>`}
                      </div>
                    </div>
                  `;
        }).join("")}
            </div>
            <div class="reject-tray" data-drop="reject-tray">
              <img src="assets/sprites/reject_stamp.png" alt="Beyond the Text Reject Stamp" />
              <div class="reject-tray-title">Beyond the Text / Reject</div>
              <div class="reject-tray-count">${this.discardedIds.size} / ${extremeTotal} Discarded</div>
            </div>
          </div>
        </section>
      `;
      }
      const grounded = c.candidates.find((x) => !x.isExtreme);
      return `
      <section class="action-dock interactive">
        <div class="dock-top">
          <span class="dock-cue">Step 4: Snap the Exact Relationship Bridge &amp; Stamp Ruling</span>
          ${feedbackHtml}
        </div>
        ${grounded ? `<div class="cand-card grounded-win" style="cursor:default;"><div class="cand-text"><strong>Grounded Response:</strong> ${grounded.text}</div></div>` : ""}
      </section>
    `;
    }
    renderOverlay(c) {
      if (this.screen === "title") {
        return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="title-hero">
              <img src="assets/sprites/bridge_seal.png" alt="Peer Review Bridge Seal" class="title-seal" />
              <div>
                <div class="title-kicker">Cross-Text Scholarly Bench &middot; 5 Paired Cases</div>
                <h1 class="title-h1">Peer Review Bridge</h1>
                <p class="title-sub">
                  Two scholarly abstracts sit face to face on your editorial desk. Map each author\u2019s thesis and evidence scope, test methodology clashes, discard beyond-the-text claims, and snap the exact relationship bridge.
                </p>
              </div>
            </div>
            <div class="title-steps">
              <div class="title-step-card">
                <strong>1. Map Thesis &amp; Scope</strong>
                Click each author\u2019s main claim and evidence scope directly in the abstracts.
              </div>
              <div class="title-step-card">
                <strong>2. Link &amp; Calibrate</strong>
                Connect Author 2\u2019s findings to Author 1\u2019s claims and adjust for methodology clashes.
              </div>
              <div class="title-step-card">
                <strong>3. Reject Extremes</strong>
                Drag or stamp out beyond-the-text distractors into the Reject Tray.
              </div>
              <div class="title-step-card">
                <strong>4. Bridge &amp; Rebuttal</strong>
                Snap the exact bridge and defend your ruling against Reviewer 3\u2019s timed challenge.
              </div>
            </div>
            <div class="modal-footer">
              <div style="font-family:SpaceMono,monospace;font-size:12px;color:#545d66;">
                Best Score: ${this.bestScore} &middot; Cases Cleared: ${this.savedProgress.casesCompleted.length}/${CASES.length}
              </div>
              <button class="primary-btn" data-action="start-game">Open Editorial Bench</button>
            </div>
          </div>
        </div>
      `;
      }
      if (this.screen === "playing" && this.phase === "rebuttal") {
        return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="rebuttal-header">
              <img src="assets/sprites/reviewer_badge.png" alt="Reviewer 3" class="rebuttal-owl" />
              <div>
                <div class="title-kicker">Timed Rebuttal Round</div>
                <h2 style="font-size:22px;line-height:1.15;">Reviewer 3 Challenges Your Link!</h2>
              </div>
              <div class="rebuttal-timer ${this.rebuttalTimer <= 6 ? "urgent" : ""}">${Math.ceil(
          this.rebuttalTimer
        )}s</div>
            </div>
            <div class="rebuttal-prompt">${c.rebuttal.prompt}</div>
            <div class="rebuttal-options">
              ${c.rebuttal.options.map(
          (opt, idx) => `
                  <button class="rebuttal-opt-btn" data-rebuttal-id="${opt.id}">
                    <strong>[${idx + 1}]</strong> ${opt.text}
                  </button>
                `
        ).join("")}
            </div>
          </div>
        </div>
      `;
      }
      if (this.screen === "summary") {
        const bridgeInfo = BRIDGE_LABELS[c.correctBridge];
        const hasNext = this.caseIndex + 1 < CASES.length;
        return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="title-hero">
              <img src="assets/sprites/bridge_seal.png" alt="Sealed Ruling" class="title-seal" style="width:72px;height:72px;" />
              <div>
                <div class="title-kicker">Case ${c.number} Ruling Published</div>
                <h2 style="font-size:24px;line-height:1.15;">${bridgeInfo.title}</h2>
                <div style="font-size:13px;color:#545d66;margin-top:3px;">${this.lastRebuttalResult}</div>
              </div>
            </div>
            <div class="summary-callout">
              <strong>Why this bridge fits strictly based on Author 2\u2019s findings:</strong><br />
              ${c.bridgeExplanation}
            </div>
            <div class="summary-stats">
              <div class="summary-stat-box"><span>Case Points</span><strong>+${this.lastCaseScore}</strong></div>
              <div class="summary-stat-box"><span>Total Score</span><strong>${this.score}</strong></div>
              <div class="summary-stat-box"><span>Accuracy</span><strong>${this.getAccuracy()}%</strong></div>
            </div>
            <div class="modal-footer">
              <span style="font-family:SpaceMono,monospace;font-size:11px;color:#545d66;">
                Credibility Seals Remaining: ${this.lives}/${this.maxLives}
              </span>
              <button class="primary-btn emerald" data-action="next-case">
                ${hasNext ? `Next Case (${this.caseIndex + 2}/${CASES.length})` : "View Editorial Honors"}
              </button>
            </div>
          </div>
        </div>
      `;
      }
      if (this.screen === "victory" || this.screen === "gameover") {
        const isWin = this.screen === "victory";
        return `
        <div class="overlay-backdrop">
          <div class="modal-folio">
            <div class="title-hero">
              <img src="${isWin ? "assets/sprites/bridge_seal.png" : "assets/sprites/reviewer_badge.png"}" alt="Final Editorial Emblem" class="title-seal" />
              <div>
                <div class="title-kicker">${isWin ? "Issue Volume Complete" : "Editorial Bench Closed"}</div>
                <h2 style="font-size:28px;line-height:1.12;">
                  ${isWin ? "Senior Peer-Review Editor!" : "Credibility Depleted"}
                </h2>
                <p class="title-sub">
                  ${isWin ? "You synthesized all 5 paired scholarly abstracts, navigated methodology clashes, and defended your rulings against Reviewer 3." : "Reviewer 3 overturned your final credibility seal. Reset the bench to sharpen your cross-text precision."}
                </p>
              </div>
            </div>
            <div class="summary-stats">
              <div class="summary-stat-box"><span>Final Score</span><strong>${this.score}</strong></div>
              <div class="summary-stat-box"><span>Best Score</span><strong>${this.bestScore}</strong></div>
              <div class="summary-stat-box"><span>Accuracy</span><strong>${this.getAccuracy()}%</strong></div>
            </div>
            <div class="modal-footer">
              <span style="font-family:SpaceMono,monospace;font-size:11px;color:#545d66;">
                Cases Reviewed: ${this.caseIndex + (isWin ? 1 : 0)}/${CASES.length}
              </span>
              <button class="primary-btn" data-action="restart-game">Play Again</button>
            </div>
          </div>
        </div>
      `;
      }
      return "";
    }
    bindEvents() {
      this.uiRoot.querySelector('[data-action="start-game"]')?.addEventListener("click", () => {
        this.startNewGame();
      });
      this.uiRoot.querySelector('[data-action="restart-game"]')?.addEventListener("click", () => {
        this.startNewGame();
      });
      this.uiRoot.querySelector('[data-action="next-case"]')?.addEventListener("click", () => {
        this.advanceFromSummary();
      });
      this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener("click", () => {
        this.audio.initAndUnlock();
        this.audio.toggleMute();
        this.updateMuteBtn();
      });
      this.uiRoot.querySelector('[data-action="lock-links"]')?.addEventListener("click", () => {
        this.lockEvidenceLinks();
      });
      this.uiRoot.querySelector('[data-action="stamp-ruling"]')?.addEventListener("click", () => {
        this.submitBridge();
      });
      this.uiRoot.querySelectorAll("[data-seg-id]").forEach((el) => {
        el.addEventListener("click", () => {
          const segId = el.dataset.segId || "";
          const role = el.dataset.segRole || "neutral";
          this.handleSegmentClick(segId, role, el);
        });
      });
      this.uiRoot.querySelectorAll("[data-chip-id]").forEach((chipEl) => {
        const chipId = chipEl.dataset.chipId || "";
        chipEl.addEventListener("click", () => this.selectDataChip(chipId));
        chipEl.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("text/plain", `chip:${chipId}`);
          this.selectedDataId = chipId;
        });
      });
      this.uiRoot.querySelectorAll("[data-claim-id]").forEach((slotEl) => {
        const claimId = slotEl.dataset.claimId || "";
        slotEl.addEventListener("click", () => {
          if (this.selectedDataId) {
            this.tryLinkDataToClaim(this.selectedDataId, claimId, slotEl);
          }
        });
        slotEl.addEventListener("dragover", (e) => {
          if (this.phase === "link") {
            e.preventDefault();
            slotEl.classList.add("drag-over");
          }
        });
        slotEl.addEventListener("dragleave", () => slotEl.classList.remove("drag-over"));
        slotEl.addEventListener("drop", (e) => {
          e.preventDefault();
          slotEl.classList.remove("drag-over");
          const payload = e.dataTransfer?.getData("text/plain") || "";
          const dataId = payload.startsWith("chip:") ? payload.slice(5) : this.selectedDataId;
          if (dataId) this.tryLinkDataToClaim(dataId, claimId, slotEl);
        });
      });
      const slider = this.uiRoot.querySelector('[data-action="slider"]');
      slider?.addEventListener("input", () => {
        this.handleSliderInput(Number(slider.value));
      });
      this.uiRoot.querySelectorAll("[data-cand-id]").forEach((cardEl) => {
        const cardId = cardEl.dataset.candId || "";
        cardEl.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("text/plain", `cand:${cardId}`);
        });
      });
      this.uiRoot.querySelectorAll("[data-reject-id]").forEach((btnEl) => {
        btnEl.addEventListener("click", (e) => {
          e.stopPropagation();
          const cardId = btnEl.dataset.rejectId || "";
          this.discardCandidate(cardId);
        });
      });
      const trayEl = this.uiRoot.querySelector('[data-drop="reject-tray"]');
      trayEl?.addEventListener("dragover", (e) => {
        e.preventDefault();
        trayEl.classList.add("drag-over");
      });
      trayEl?.addEventListener("dragleave", () => trayEl.classList.remove("drag-over"));
      trayEl?.addEventListener("drop", (e) => {
        e.preventDefault();
        trayEl.classList.remove("drag-over");
        const payload = e.dataTransfer?.getData("text/plain") || "";
        if (payload.startsWith("cand:")) {
          this.discardCandidate(payload.slice(5));
        }
      });
      this.uiRoot.querySelectorAll("[data-bridge]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const b = btn.dataset.bridge;
          if (b) this.selectBridge(b);
        });
      });
      this.uiRoot.querySelectorAll("[data-rebuttal-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.rebuttalId || "";
          this.answerRebuttal(id);
        });
      });
    }
    dispose() {
      window.removeEventListener("keydown", this.onKeyDownBound);
      this.unsubscribeAutoSave?.();
    }
  };

  // src/main.ts
  async function bootstrap() {
    const canvas = document.getElementById("bench-canvas");
    const linkCanvas = document.getElementById("link-canvas");
    const uiRoot = document.getElementById("ui-root");
    if (!canvas || !uiRoot) {
      throw new Error("Missing #bench-canvas or #ui-root");
    }
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const audio = new ScholarAudio();
    const bench = new CanvasBench(canvas, linkCanvas);
    const controller = new GameController(uiRoot, bench, audio);
    const unlockOnce = () => {
      audio.initAndUnlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    let lastTs = performance.now();
    let rafId = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1e3));
      lastTs = now;
      controller.step(dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    const handle = {
      get state() {
        return controller.getPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
        }
      },
      pause() {
        controller.pause();
      },
      resume() {
        controller.resume();
      },
      startCase(index) {
        controller.startCase(index);
      }
    };
    window.game = handle;
    window.addEventListener("beforeunload", () => {
      cancelAnimationFrame(rafId);
      controller.dispose();
      bench.dispose();
      audio.dispose();
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bootstrap();
    });
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FudmFzQmVuY2gudHMiLCAiLi4vc3JjL2RhdGEvY2FzZXMudHMiLCAiLi4vc3JjL2dhbWVDb250cm9sbGVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTY2hvbGFyQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGlja0F0ID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGVlcl9yZXZpZXdfYnJpZGdlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdEFuZFVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbGlicmFyeS5tcDMnLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnMgaW4gaGVhZGxlc3MgLyByZXN0cmljdGVkIGNvbnRleHRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGFwZXJSdXN0bGUoKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgbGVuID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMTQpO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoaSAvIGxlbikgKiBNYXRoLlBJKTtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGVudiAqIDAuMjI7XG4gICAgfVxuICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNzAwLCBub3cpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDEuNCwgbm93KTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zNSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNCk7XG4gICAgc3JjLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5SGlnaGxpZ2h0KGlzU2NvcGUgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGJhc2UgPSBpc1Njb3BlID8gNTg3LjMzIDogNTIzLjI1O1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZSAqIDEuMjUsIG5vdyArIDAuMDkpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNsaWRlclRpY2sodmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG5vd01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0VGlja0F0IDwgNTUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RUaWNrQXQgPSBub3dNcztcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGF1ZGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIGNvbnN0IGZyZXEgPSAzNDAgKyAoKHZhbHVlICsgMTAwKSAvIDIwMCkgKiAzMjA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEYXRhTGluaygpOiB2b2lkIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGF1ZGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs0NDAsIDY1OS4yNV07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93ICsgaWR4ICogMC4wNTUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTUsIG5vdyArIGlkeCAqIDAuMDU1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpZHggKiAwLjA1NSArIDAuMTgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGlkeCAqIDAuMDU1KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGlkeCAqIDAuMDU1ICsgMC4xOSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURpc2NhcmRXaG9vc2goKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgLy8gU3RhbXAgdGh1ZCArIHNob3J0IHBhcGVyIHN3ZWVwXG4gICAgY29uc3QgdGh1ZCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgdEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRodWQudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgdGh1ZC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTY1LCBub3cpO1xuICAgIHRodWQuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTgsIG5vdyArIDAuMTEpO1xuICAgIHRHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yOCwgbm93KTtcbiAgICB0R2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTMpO1xuICAgIHRodWQuY29ubmVjdCh0R2FpbikuY29ubmVjdChvdXQpO1xuICAgIHRodWQuc3RhcnQobm93KTtcbiAgICB0aHVkLnN0b3Aobm93ICsgMC4xNCk7XG5cbiAgICB0aGlzLnBsYXlQYXBlclJ1c3RsZSgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCcmlkZ2VTbmFwKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzM5Mi4wLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5XTtcbiAgICBjaG9yZC5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGkgPT09IDAgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCBub3cgKyBpICogMC4wMzUpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyArIGkgKiAwLjAzNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaSAqIDAuMDM1ICsgMC40Mik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaSAqIDAuMDM1KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGkgKiAwLjAzNSArIDAuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSZWJ1dHRhbEFsZXJ0KCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFs2MjIuMjUsIDU1NC4zNywgNjIyLjI1XS5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTUwMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93ICsgaSAqIDAuMDkpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIGkgKiAwLjA5KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpICogMC4wOSArIDAuMTQpO1xuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wOSk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpICogMC4wOSArIDAuMTYpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFcnJvcigpOiB2b2lkIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGF1ZGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE5NSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDE0NSwgbm93ICsgMC4xNik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTgpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE5KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2FzZUZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDg7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTGlua0FuY2hvclBhaXIgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENhbnZhc0JlbmNoIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIG92ZXJsYXlDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgcHJpdmF0ZSBvdmVybGF5Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBsaW5rczogTGlua0FuY2hvclBhaXJbXSA9IFtdO1xuICBwcml2YXRlIHJlYnV0dGFsSW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kOiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIG92ZXJsYXlDYW52YXM/OiBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGwpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLm92ZXJsYXlDYW52YXMgPSBvdmVybGF5Q2FudmFzID8/IG51bGw7XG4gICAgdGhpcy5vdmVybGF5Q3R4ID0gdGhpcy5vdmVybGF5Q2FudmFzID8gdGhpcy5vdmVybGF5Q2FudmFzLmdldENvbnRleHQoJzJkJykgOiBudWxsO1xuXG4gICAgdGhpcy5iZ0ltZyA9IG5ldyBJbWFnZSgpO1xuICAgIHRoaXMuYmdJbWcub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvZGVza19iZW5jaC5wbmcnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNDsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMDgsXG4gICAgICAgIHZ5OiAtMC4wMDQgLSBNYXRoLnJhbmRvbSgpICogMC4wMDgsXG4gICAgICAgIGFscGhhOiAwLjEyICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgICBpZiAodGhpcy5vdmVybGF5Q2FudmFzICYmIHRoaXMub3ZlcmxheUN0eCkge1xuICAgICAgdGhpcy5vdmVybGF5Q2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgICAgdGhpcy5vdmVybGF5Q2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgICB0aGlzLm92ZXJsYXlDYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICAgIHRoaXMub3ZlcmxheUNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgICB0aGlzLm92ZXJsYXlDdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldExpbmtzKGxpbmtzOiBMaW5rQW5jaG9yUGFpcltdKTogdm9pZCB7XG4gICAgdGhpcy5saW5rcyA9IGxpbmtzO1xuICB9XG5cbiAgcHVibGljIHNldFJlYnV0dGFsSW50ZW5zaXR5KGludGVuc2l0eTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yZWJ1dHRhbEludGVuc2l0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGludGVuc2l0eSkpO1xuICB9XG5cbiAgcHVibGljIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yID0gJyNkOWE0NDEnLCBjb3VudCA9IDE4KTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDU7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBsaWZlOiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIHRoaXMudGltZSArPSBzYWZlRHQ7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBzYWZlRHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIHNhZmVEdDtcbiAgICAgIGlmIChtLnkgPCAtMC4wNSkge1xuICAgICAgICBtLnkgPSAxLjA1O1xuICAgICAgICBtLnggPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgfVxuICAgICAgaWYgKG0ueCA8IC0wLjA1KSBtLnggPSAxLjA1O1xuICAgICAgaWYgKG0ueCA+IDEuMDUpIG0ueCA9IC0wLjA1O1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlIC09IHNhZmVEdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy54ICs9IHMudnggKiBzYWZlRHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIHNhZmVEdDtcbiAgICAgIHMudnggKj0gMC45NDtcbiAgICAgIHMudnkgPSBzLnZ5ICogMC45NCArIDM1ICogc2FmZUR0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBkZXNrIGJsb3R0ZXJcbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld0FzcGVjdCA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb2Zmc2V0WCA9IDA7XG4gICAgICBsZXQgb2Zmc2V0WSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkcmF3SCA9IHcgLyBpbWdBc3BlY3Q7XG4gICAgICAgIG9mZnNldFkgPSAoaCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gaCAqIGltZ0FzcGVjdDtcbiAgICAgICAgb2Zmc2V0WCA9ICh3IC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCBvZmZzZXRYLCBvZmZzZXRZLCBkcmF3VywgZHJhd0gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjM1LCA2MCwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjc1KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMmE0YTM3Jyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzE0MjYxYycpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gMi4gV2FybSBzdHVkeSBsYW1wIGdsb3dcbiAgICBjb25zdCBsYW1wR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC4xNCwgMjAsIHcgKiAwLjUsIGggKiAwLjQyLCBNYXRoLm1heCh3LCBoKSAqIDAuNjUpO1xuICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIyOCwgMTY4LCAwLjEzKScpO1xuICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI1NSwgMjE0LCAxNDAsIDAuMDQpJyk7XG4gICAgbGFtcEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgsIDE0LCAxMSwgMC4zNCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGFtcEdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMy4gRmxvYXRpbmcgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC42ICsgMC40ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgbS5waGFzZSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjMyLCAxODAsICR7KG0uYWxwaGEgKiB0d2lua2xlKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyA0LTYuIEZvcmVncm91bmQgb3ZlcmxheTogc3BsaXQtY29sdW1uIGhpZ2hsaWdodCBsaW5rIGFyY3MsIHJlYnV0dGFsIHB1bHNlLCBhbmQgc3BhcmtzXG4gICAgY29uc3QgZnhDdHggPSB0aGlzLm92ZXJsYXlDdHggPz8gY3R4O1xuICAgIGlmICh0aGlzLm92ZXJsYXlDdHgpIHtcbiAgICAgIHRoaXMub3ZlcmxheUN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBsaW5rIG9mIHRoaXMubGlua3MpIHtcbiAgICAgIGlmICghbGluay5mcm9tRWwuaXNDb25uZWN0ZWQgfHwgIWxpbmsudG9FbC5pc0Nvbm5lY3RlZCkgY29udGludWU7XG4gICAgICBjb25zdCByMSA9IGxpbmsuZnJvbUVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgcjIgPSBsaW5rLnRvRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAocjEud2lkdGggPT09IDAgfHwgcjIud2lkdGggPT09IDApIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB4MSA9IHIxLmxlZnQgKyAocjEubGVmdCA+IHIyLmxlZnQgPyA0IDogcjEud2lkdGggLSA0KTtcbiAgICAgIGNvbnN0IHkxID0gcjEudG9wICsgcjEuaGVpZ2h0ICogMC41O1xuICAgICAgY29uc3QgeDIgPSByMi5sZWZ0ICsgKHIyLmxlZnQgPiByMS5sZWZ0ID8gNCA6IHIyLndpZHRoIC0gNCk7XG4gICAgICBjb25zdCB5MiA9IHIyLnRvcCArIHIyLmhlaWdodCAqIDAuNTtcbiAgICAgIGNvbnN0IG1pZFggPSAoeDEgKyB4MikgKiAwLjU7XG4gICAgICBjb25zdCBjdXJ2ZUxpZnQgPSBNYXRoLm1pbig1NCwgTWF0aC5hYnMoeDIgLSB4MSkgKiAwLjE2KTtcbiAgICAgIGNvbnN0IGN5MSA9IHkxIC0gY3VydmVMaWZ0O1xuICAgICAgY29uc3QgY3kyID0geTIgLSBjdXJ2ZUxpZnQ7XG5cbiAgICAgIGZ4Q3R4LnNhdmUoKTtcbiAgICAgIC8vIFNvZnQgaGFsb1xuICAgICAgZnhDdHguYmVnaW5QYXRoKCk7XG4gICAgICBmeEN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgIGZ4Q3R4LmJlemllckN1cnZlVG8obWlkWCwgY3kxLCBtaWRYLCBjeTIsIHgyLCB5Mik7XG4gICAgICBmeEN0eC5zdHJva2VTdHlsZSA9IGxpbmsuY29sb3I7XG4gICAgICBmeEN0eC5nbG9iYWxBbHBoYSA9IDAuMjIgKiBsaW5rLnN0cmVuZ3RoO1xuICAgICAgZnhDdHgubGluZVdpZHRoID0gNztcbiAgICAgIGZ4Q3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBDb3JlIGluay1hbmQtYnJhc3MgbGluZVxuICAgICAgZnhDdHguYmVnaW5QYXRoKCk7XG4gICAgICBmeEN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgIGZ4Q3R4LmJlemllckN1cnZlVG8obWlkWCwgY3kxLCBtaWRYLCBjeTIsIHgyLCB5Mik7XG4gICAgICBmeEN0eC5zdHJva2VTdHlsZSA9IGxpbmsuY29sb3I7XG4gICAgICBmeEN0eC5nbG9iYWxBbHBoYSA9IDAuODUgKiBsaW5rLnN0cmVuZ3RoO1xuICAgICAgZnhDdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgaWYgKGxpbmsuZGFzaGVkKSB7XG4gICAgICAgIGZ4Q3R4LnNldExpbmVEYXNoKFs3LCA2XSk7XG4gICAgICAgIGZ4Q3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRoaXMudGltZSAqIDI4O1xuICAgICAgfVxuICAgICAgZnhDdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIHB1bHNlIGJlYWQgdHJhdmVsbGluZyBhbG9uZyBCZXppZXJcbiAgICAgIGNvbnN0IHQgPSAodGhpcy50aW1lICogMC41NSkgJSAxO1xuICAgICAgY29uc3QgaW52ID0gMSAtIHQ7XG4gICAgICBjb25zdCBweCA9XG4gICAgICAgIGludiAqIGludiAqIGludiAqIHgxICtcbiAgICAgICAgMyAqIGludiAqIGludiAqIHQgKiBtaWRYICtcbiAgICAgICAgMyAqIGludiAqIHQgKiB0ICogbWlkWCArXG4gICAgICAgIHQgKiB0ICogdCAqIHgyO1xuICAgICAgY29uc3QgcHkgPVxuICAgICAgICBpbnYgKiBpbnYgKiBpbnYgKiB5MSArXG4gICAgICAgIDMgKiBpbnYgKiBpbnYgKiB0ICogY3kxICtcbiAgICAgICAgMyAqIGludiAqIHQgKiB0ICogY3kyICtcbiAgICAgICAgdCAqIHQgKiB0ICogeTI7XG5cbiAgICAgIGZ4Q3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgIGZ4Q3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZnhDdHguYXJjKHB4LCBweSwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZnhDdHguZmlsbFN0eWxlID0gJyNmZmY1ZDYnO1xuICAgICAgZnhDdHguZ2xvYmFsQWxwaGEgPSAwLjk1O1xuICAgICAgZnhDdHguZmlsbCgpO1xuICAgICAgZnhDdHguc3Ryb2tlU3R5bGUgPSBsaW5rLmNvbG9yO1xuICAgICAgZnhDdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgZnhDdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEVuZHBvaW50IG5vZGVzXG4gICAgICBmeEN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZ4Q3R4LmFyYyh4MSwgeTEsIDMuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZnhDdHguYXJjKHgyLCB5MiwgMy44LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBmeEN0eC5maWxsU3R5bGUgPSBsaW5rLmNvbG9yO1xuICAgICAgZnhDdHguZmlsbCgpO1xuICAgICAgZnhDdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDUuIFJlYnV0dGFsIHVyZ2VuY3kgdmlnbmV0dGVcbiAgICBpZiAodGhpcy5yZWJ1dHRhbEludGVuc2l0eSA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiA3KTtcbiAgICAgIGNvbnN0IGFscGhhID0gdGhpcy5yZWJ1dHRhbEludGVuc2l0eSAqICgwLjE0ICsgMC4xICogcHVsc2UpO1xuICAgICAgY29uc3QgdmlnID0gZnhDdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5taW4odywgaCkgKiAwLjMsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDEzOSwgMzgsIDUzLCAwKScpO1xuICAgICAgdmlnLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgxNjUsIDM0LCA1MiwgJHthbHBoYS50b0ZpeGVkKDMpfSlgKTtcbiAgICAgIGZ4Q3R4LmZpbGxTdHlsZSA9IHZpZztcbiAgICAgIGZ4Q3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIC8vIDYuIFNwYXJrIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgZnhDdHguc2F2ZSgpO1xuICAgICAgZnhDdHguZ2xvYmFsQWxwaGEgPSByYXRpbztcbiAgICAgIGZ4Q3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBmeEN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZ4Q3R4LmFyYyhzLngsIHMueSwgcy5zaXplICogcmF0aW8sIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGZ4Q3R4LmZpbGwoKTtcbiAgICAgIGZ4Q3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2FzZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDQVNFUzogQ2FzZURhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAncG9sbGluYXRvcnMnLFxuICAgIG51bWJlcjogMSxcbiAgICB0aXRsZTogJ1VyYmFuIE1lYWRvdyBQb2xsaW5hdG9ycycsXG4gICAgZGlzY2lwbGluZTogJ1VyYmFuIEVjb2xvZ3knLFxuICAgIGRpZmZpY3VsdHk6ICdJbnRyb2R1Y3RvcnknLFxuICAgIGF1dGhvcjE6IHtcbiAgICAgIGF1dGhvcjogJ0RyLiBNYXJhIExpbmRob2xtJyxcbiAgICAgIGpvdXJuYWw6ICdKb3VybmFsIG9mIFVyYmFuIEVjb2xvZ3knLFxuICAgICAgeWVhcjogMjAyNCxcbiAgICAgIG1ldGhvZFRhZzogJzItWWVhciBTdWJ1cmJhbiBQYXJrIFN1cnZleScsXG4gICAgICBzZWdtZW50czogW1xuICAgICAgICB7IGlkOiAnYTFfMCcsIHRleHQ6ICdDb252ZXJ0aW5nIG1vd2VkIGNpdHkgdHVyZiBpbnRvIG5hdGl2ZSB3aWxkZmxvd2VyIG1lYWRvd3MgJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV90aGVzaXMnLCB0ZXh0OiAndW5pdmVyc2FsbHkgcmVzdG9yZXMgbmF0aXZlIGJlZSBkaXZlcnNpdHkgd2l0aGluIHR3byBncm93aW5nIHNlYXNvbnMnLCByb2xlOiAndGhlc2lzJyB9LFxuICAgICAgICB7IGlkOiAnYTFfMScsIHRleHQ6ICcuIE91ciB0ZWFtIHRyYWNrZWQgZmxvcmFsIHZpc2l0YXRpb24gYWNyb3NzICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTFfc2NvcGUnLCB0ZXh0OiAnMTggc3VidXJiYW4gcGFya3MgaW4gbm9ydGhlcm4gRXVyb3BlIG92ZXIgdHdvIHN1bW1lcnMnLCByb2xlOiAnc2NvcGUnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV8yJywgdGV4dDogJywgcmVjb3JkaW5nIGEgNjQlIHJpc2UgaW4gb3ZlcmFsbCBiZWUgc2lnaHRpbmdzLicsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGF1dGhvcjI6IHtcbiAgICAgIGF1dGhvcjogJ0RyLiBLZW5qaSBUYWthaGFzaGknLFxuICAgICAgam91cm5hbDogJ0FwcGxpZWQgRW50b21vbG9neSBSZXZpZXcnLFxuICAgICAgeWVhcjogMjAyNSxcbiAgICAgIG1ldGhvZFRhZzogJzQtWWVhciBUYXhvbm9taWMgJiBDb3JyaWRvciBTdHVkeScsXG4gICAgICBzZWdtZW50czogW1xuICAgICAgICB7IGlkOiAnYTJfMCcsIHRleHQ6ICdNb25pdG9yaW5nICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTJfc2NvcGUnLCB0ZXh0OiAnMzQgY2l0eS1jZW50ZXIgYW5kIHN1YnVyYmFuIG1lYWRvdyBwbG90cyBhY3Jvc3MgZm91ciB5ZWFycycsIHJvbGU6ICdzY29wZScgfSxcbiAgICAgICAgeyBpZDogJ2EyXzEnLCB0ZXh0OiAnLCB3ZSBmb3VuZCB0aGF0ICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTJfdGhlc2lzJywgdGV4dDogJ2dlbmVyYWxpc3QgYnVtYmxlYmVlcyByZWJvdW5kZWQgcmFwaWRseSwgd2hlcmVhcyBzcGVjaWFsaXN0IHNvbGl0YXJ5IGJlZXMgcmVjb3ZlcmVkIG9ubHkgd2l0aGluIDQwMCBtIG9mIHdvb2RsYW5kIGNvcnJpZG9ycycsIHJvbGU6ICd0aGVzaXMnIH0sXG4gICAgICAgIHsgaWQ6ICdhMl8yJywgdGV4dDogJy4gSXNvbGF0ZWQgZG93bnRvd24gbWVhZG93cyByZW1haW5lZCBzcGVjaWVzLXBvb3IgZGVzcGl0ZSBsdXNoIGJsb29tcy4nLCByb2xlOiAnbmV1dHJhbCcgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBjbGFpbVNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzFfdW5pdmVyc2FsJyxcbiAgICAgICAgbGFiZWw6ICdBMSBDbGFpbTogVW5pdmVyc2FsIEJlZSBSZWNvdmVyeScsXG4gICAgICAgIHNob3J0VGV4dDogJ1wiVW5pdmVyc2FsbHkgcmVzdG9yZXMgbmF0aXZlIGJlZSBkaXZlcnNpdHlcIicsXG4gICAgICAgIGV4cGVjdGVkRGF0YUlkOiAnZDFfc3BlY2lhbGlzdCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxX3NwZWVkJyxcbiAgICAgICAgbGFiZWw6ICdBMSBDbGFpbTogUmFwaWQgMi1ZZWFyIFJlYm91bmQnLFxuICAgICAgICBzaG9ydFRleHQ6ICdcIjY0JSByaXNlIGluIG92ZXJhbGwgc2lnaHRpbmdzIHdpdGhpbiB0d28gc2Vhc29uc1wiJyxcbiAgICAgICAgZXhwZWN0ZWREYXRhSWQ6ICdkMV9nZW5lcmFsaXN0JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDFfZ2VuZXJhbGlzdCcsXG4gICAgICAgIGxhYmVsOiAnQTIgRGF0YTogR2VuZXJhbGlzdCBSZWJvdW5kJyxcbiAgICAgICAgc2hvcnRUZXh0OiAnR2VuZXJhbGlzdCBidW1ibGViZWVzIHJlYm91bmRlZCByYXBpZGx5IGFjcm9zcyBhbGwgcGxvdHMnLFxuICAgICAgICB0YXJnZXRDbGFpbUlkOiAnYzFfc3BlZWQnLFxuICAgICAgICBlZmZlY3Q6ICdzdXBwb3J0cycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QxX3NwZWNpYWxpc3QnLFxuICAgICAgICBsYWJlbDogJ0EyIERhdGE6IFdvb2RsYW5kIExpbWl0JyxcbiAgICAgICAgc2hvcnRUZXh0OiAnU3BlY2lhbGlzdCBiZWVzIHJlY292ZXJlZCBvbmx5IHdpdGhpbiA0MDAgbSBvZiB3b29kbGFuZHMnLFxuICAgICAgICB0YXJnZXRDbGFpbUlkOiAnYzFfdW5pdmVyc2FsJyxcbiAgICAgICAgZWZmZWN0OiAncXVhbGlmaWVzJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBtZXRob2RvbG9neUNsYXNoOiB7XG4gICAgICB0aXRsZTogJ1RheG9ub21pYyBTY29wZSBDbGFzaCcsXG4gICAgICBiYWRnZTogJ0FsbCBCZWVzIHZzLiBHdWlsZCBTcGxpdCcsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ0F1dGhvciAxIGNvdW50ZWQgdG90YWwgYmVlIHNpZ2h0aW5ncyBpbiBzdWJ1cmJhbiBwYXJrczsgQXV0aG9yIDIgc2VwYXJhdGVkIGdlbmVyYWxpc3RzIGZyb20gc3BlY2lhbGlzdHMgYWNyb3NzIGRlbnNlIGNpdHkgY29yZXMuIE92ZXJsYXAgbmFycm93cyB0byBwYXJ0aWFsIHF1YWxpZmljYXRpb24uJyxcbiAgICAgIHNsaWRlclNoaWZ0OiAtMTgsXG4gICAgICB0YXJnZXRSYW5nZTogWy0zNSwgMzVdLFxuICAgICAgY2FsaWJyYXRpb25IaW50OiAnU2V0IHRoZSBzbGlkZXIgbmVhciB0aGUgbWlkZGxlIChcIlF1YWxpZmllcyBTY29wZVwiLCAtMzUlIHRvICszNSUpOiBBdXRob3IgMiBjb25maXJtcyBnZW5lcmFsaXN0cyBidXQgcmVzdHJpY3RzIHNwZWNpYWxpc3RzLicsXG4gICAgfSxcbiAgICBjYW5kaWRhdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FuZF8xX29rJyxcbiAgICAgICAgdGV4dDogJ1dpbGRmbG93ZXIgbWVhZG93cyByYXBpZGx5IGFpZCBnZW5lcmFsaXN0IGJlZXMsIGJ1dCByZXN0b3Jpbmcgc3BlY2lhbGlzdCBiZWVzIGFsc28gZGVwZW5kcyBvbiBuZWFyYnkgd29vZGxhbmQgY29ycmlkb3JzLicsXG4gICAgICAgIGlzRXh0cmVtZTogZmFsc2UsXG4gICAgICAgIHJlamVjdFJlYXNvbjogJ1dhaXQgXHUyMDE0IHRoaXMgYWNjdXJhdGVseSByZWZsZWN0cyBib3RoIGhhbHZlcyBvZiBBdXRob3IgMlx1MjAxOXMgZGF0YSB3aXRob3V0IGdvaW5nIGJleW9uZCB0aGUgdGV4dC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzFfZXh0MScsXG4gICAgICAgIHRleHQ6ICdQbGFudGluZyB3aWxkZmxvd2VyIG1lYWRvd3MgaXMgYSB3YXN0ZSBvZiBtdW5pY2lwYWwgZnVuZHMgYmVjYXVzZSBuYXRpdmUgYmVlcyBjYW5ub3Qgc3Vydml2ZSBpbnNpZGUgY2l0aWVzLicsXG4gICAgICAgIGlzRXh0cmVtZTogdHJ1ZSxcbiAgICAgICAgcmVqZWN0UmVhc29uOiAnQmV5b25kIHRoZSB0ZXh0OiBBdXRob3IgMiBuZXZlciBjYWxsZWQgbWVhZG93cyBhIHdhc3RlIGFuZCBleHBsaWNpdGx5IGZvdW5kIGdlbmVyYWxpc3RzIHJlYm91bmRlZCByYXBpZGx5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhbmRfMV9leHQyJyxcbiAgICAgICAgdGV4dDogJ0F1dGhvciAxIGZhYnJpY2F0ZWQgdGhlIHN1YnVyYmFuIHBhcmsgY291bnRzIGJ5IG1pc2lkZW50aWZ5aW5nIHdhc3BzIGFzIG5hdGl2ZSBidW1ibGViZWVzLicsXG4gICAgICAgIGlzRXh0cmVtZTogdHJ1ZSxcbiAgICAgICAgcmVqZWN0UmVhc29uOiAnQmV5b25kIHRoZSB0ZXh0OiBBdXRob3IgMiBuZXZlciBxdWVzdGlvbmVkIEF1dGhvciAxXHUyMDE5cyBzcGVjaWVzIGlkZW50aWZpY2F0aW9uIG9yIGludGVncml0eS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzFfZXh0MycsXG4gICAgICAgIHRleHQ6ICdQZXN0aWNpZGUgcnVub2ZmIGZyb20gbmVhcmJ5IGhpZ2h3YXlzIGlzIHRoZSBzb2xlIHJlYXNvbiBkb3dudG93biBzcGVjaWFsaXN0IGJlZXMgZmFpbGVkIHRvIHJlY292ZXIuJyxcbiAgICAgICAgaXNFeHRyZW1lOiB0cnVlLFxuICAgICAgICByZWplY3RSZWFzb246ICdCZXlvbmQgdGhlIHRleHQ6IEF1dGhvciAyIHRlc3RlZCB3b29kbGFuZCBwcm94aW1pdHksIG5vdCBoaWdod2F5IHBlc3RpY2lkZSBydW5vZmYuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0QnJpZGdlOiAncGFydGlhbF9xdWFsaWZpY2F0aW9uJyxcbiAgICBicmlkZ2VFeHBsYW5hdGlvbjpcbiAgICAgICdBdXRob3IgMiBjb25maXJtcyB0aGF0IGdlbmVyYWxpc3QgYnVtYmxlYmVlcyByZWJvdW5kIHF1aWNrbHkgaW4gcGxhbnRlZCBtZWFkb3dzLCBidXQgcXVhbGlmaWVzIEF1dGhvciAxXHUyMDE5cyBjbGFpbSBvZiBcInVuaXZlcnNhbFwiIHJlY292ZXJ5IGJ5IHNob3dpbmcgc3BlY2lhbGlzdCBzb2xpdGFyeSBiZWVzIHJlcXVpcmUgd29vZGxhbmQgY29ycmlkb3JzIHdpdGhpbiA0MDAgbS4nLFxuICAgIHJlYnV0dGFsOiB7XG4gICAgICBwcm9tcHQ6XG4gICAgICAgICdSZXZpZXdlciAzIG9iamVjdHM6IFwiVGFrYWhhc2hpXHUyMDE5cyBpc29sYXRlZCBkb3dudG93biBwbG90cyBzdGF5ZWQgc3BlY2llcy1wb29yISBEb2Vzblx1MjAxOXQgdGhhdCBjb21wbGV0ZWx5IHJlZnV0ZSBMaW5kaG9sbVx1MjAxOXMgbWVhZG93IHBvbGljeT9cIicsXG4gICAgICB0aW1lTGltaXRTZWM6IDIyLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWIxX2EnLFxuICAgICAgICAgIHRleHQ6ICdObyBcdTIwMTQgVGFrYWhhc2hpIGNvbmZpcm1lZCByYXBpZCBnZW5lcmFsaXN0IHJlYm91bmQsIHNvIHRoZSBkYXRhIHF1YWxpZmllcyBzY29wZSByYXRoZXIgdGhhbiByZWZ1dGluZyBtZWFkb3dzIG91dHJpZ2h0LicsXG4gICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnU2hhcnAgZWRpdG9yaWFsIHJ1bGluZyEgUGFydGlhbCBxdWFsaWZpY2F0aW9uIHByZXNlcnZlcyB3aGF0IGJvdGggc3R1ZGllcyBhZ3JlZSBvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWIxX2InLFxuICAgICAgICAgIHRleHQ6ICdZZXMgXHUyMDE0IGFueSBleGNlcHRpb24gaW4gZG93bnRvd24gcGxvdHMgaW52YWxpZGF0ZXMgYWxsIHN1YnVyYmFuIHBhcmsgZGF0YS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdUb28gZXh0cmVtZTogYW4gZXhjZXB0aW9uIG5hcnJvd3MgdGhlIHNjb3BlIG9mIGEgY2xhaW0gcmF0aGVyIHRoYW4gZXJhc2luZyB2YWxpZCBzdWJ1cmJhbiByZXN1bHRzLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3JlYjFfYycsXG4gICAgICAgICAgdGV4dDogJ05vIFx1MjAxNCBUYWthaGFzaGkgYWN0dWFsbHkgcHJvdmVkIHNwZWNpYWxpc3QgYmVlcyBwcmVmZXIgY29uY3JldGUgcm9vZnRvcHMuJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnVW5zdXBwb3J0ZWQhIFRha2FoYXNoaSBmb3VuZCBzcGVjaWFsaXN0cyBuZWVkZWQgd29vZGxhbmQgY29ycmlkb3JzLCBub3Qgcm9vZnRvcHMuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29vbF9yb29mcycsXG4gICAgbnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnQ29vbCBSb29mcyAmIFN0cmVldCBIZWF0JyxcbiAgICBkaXNjaXBsaW5lOiAnVXJiYW4gTWljcm9jbGltYXRlcycsXG4gICAgZGlmZmljdWx0eTogJ0ludGVybWVkaWF0ZScsXG4gICAgYXV0aG9yMToge1xuICAgICAgYXV0aG9yOiAnRHIuIEV2ZWx5biBTYXRvJyxcbiAgICAgIGpvdXJuYWw6ICdNZXRyb3BvbGl0YW4gQ2xpbWF0ZSBRdWFydGVybHknLFxuICAgICAgeWVhcjogMjAyMyxcbiAgICAgIG1ldGhvZFRhZzogJ1Jvb2Z0b3AgVGhlcm1hbCBJbWFnZXJ5JyxcbiAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgIHsgaWQ6ICdhMV8wJywgdGV4dDogJ0NvYXRpbmcgZGFyayBjb21tZXJjaWFsIHJvb2ZzIHdpdGggaGlnaC1hbGJlZG8gd2hpdGUgcGFpbnQgJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV90aGVzaXMnLCB0ZXh0OiAnbG93ZXJzIHN0cmVldC1sZXZlbCBwZWRlc3RyaWFuIGhlYXQgZXhwb3N1cmUgYnkgYXQgbGVhc3QgMi41XHUwMEIwQyBhY3Jvc3MgZGVuc2UgZG93bnRvd24gY29ycmlkb3JzJywgcm9sZTogJ3RoZXNpcycgfSxcbiAgICAgICAgeyBpZDogJ2ExXzEnLCB0ZXh0OiAnLiBUaGlzIGVzdGltYXRlIGRyYXdzIG9uICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTFfc2NvcGUnLCB0ZXh0OiAnaW5mcmFyZWQgcm9vZnRvcCB0aGVybWFsIHJlYWRpbmdzIGZyb20gMTIgbWlkLXJpc2UgYnVpbGRpbmdzJywgcm9sZTogJ3Njb3BlJyB9LFxuICAgICAgICB7IGlkOiAnYTFfMicsIHRleHQ6ICcgZHVyaW5nIHBlYWsgSnVseSBhZnRlcm5vb25zLicsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGF1dGhvcjI6IHtcbiAgICAgIGF1dGhvcjogJ0RyLiBEYXZpZCBPa2Fmb3InLFxuICAgICAgam91cm5hbDogJ0JvdW5kYXJ5LUxheWVyIEF0bW9zcGhlcmljIFN0dWRpZXMnLFxuICAgICAgeWVhcjogMjAyNSxcbiAgICAgIG1ldGhvZFRhZzogJ01vYmlsZSBTdHJlZXQtTGV2ZWwgU2Vuc29ycycsXG4gICAgICBzZWdtZW50czogW1xuICAgICAgICB7IGlkOiAnYTJfMCcsIHRleHQ6ICdVc2luZyAnLCByb2xlOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgeyBpZDogJ2EyX3Njb3BlJywgdGV4dDogJ3N0cmVldC1sZXZlbCBtb2JpbGUgYWlyIHNlbnNvcnMgYWNyb3NzIDQwIGRlbnNlIGRvd250b3duIGJsb2NrcyB3aXRoIGNvYXRlZCB3aGl0ZSByb29mcycsIHJvbGU6ICdzY29wZScgfSxcbiAgICAgICAgeyBpZDogJ2EyXzEnLCB0ZXh0OiAnLCB3ZSBvYnNlcnZlZCB0aGF0IHdoaWxlIHJvb2Ygc3VyZmFjZXMgY29vbGVkIHNoYXJwbHksICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTJfdGhlc2lzJywgdGV4dDogJ2Nhbnlvbi1sZXZlbCBwZWRlc3RyaWFuIGFpciB0ZW1wZXJhdHVyZXMgY2hhbmdlZCBieSBsZXNzIHRoYW4gMC4yXHUwMEIwQycsIHJvbGU6ICd0aGVzaXMnIH0sXG4gICAgICAgIHsgaWQ6ICdhMl8yJywgdGV4dDogJyBiZWNhdXNlIGhpZ2gtcmlzZSB3aW5kIHNoZWFyIGlzb2xhdGVkIHJvb2Z0b3AgYWlyIGZyb20gc2lkZXdhbGtzLicsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNsYWltU2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMl9zdHJlZXQnLFxuICAgICAgICBsYWJlbDogJ0ExIENsYWltOiAyLjVcdTAwQjBDIFN0cmVldCBDb29saW5nJyxcbiAgICAgICAgc2hvcnRUZXh0OiAnXCJMb3dlcnMgc3RyZWV0LWxldmVsIHBlZGVzdHJpYW4gaGVhdCBieSA+PSAyLjVcdTAwQjBDXCInLFxuICAgICAgICBleHBlY3RlZERhdGFJZDogJ2QyX2NhbnlvbicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyX3Jvb2YnLFxuICAgICAgICBsYWJlbDogJ0ExIEV2aWRlbmNlOiBSb29mdG9wIFRoZXJtYWwgRHJvcCcsXG4gICAgICAgIHNob3J0VGV4dDogJ1wiSW5mcmFyZWQgcm9vZnRvcCByZWFkaW5ncyBmcm9tIDEyIG1pZC1yaXNlIGJ1aWxkaW5nc1wiJyxcbiAgICAgICAgZXhwZWN0ZWREYXRhSWQ6ICdkMl9zaGVhcicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGF0YVBvaW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2QyX2NhbnlvbicsXG4gICAgICAgIGxhYmVsOiAnQTIgRGF0YTogPCAwLjJcdTAwQjBDIFNpZGV3YWxrIFNoaWZ0JyxcbiAgICAgICAgc2hvcnRUZXh0OiAnUGVkZXN0cmlhbiBhaXIgdGVtcGVyYXR1cmUgY2hhbmdlZCBieSBsZXNzIHRoYW4gMC4yXHUwMEIwQycsXG4gICAgICAgIHRhcmdldENsYWltSWQ6ICdjMl9zdHJlZXQnLFxuICAgICAgICBlZmZlY3Q6ICdjb250cmFkaWN0cycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QyX3NoZWFyJyxcbiAgICAgICAgbGFiZWw6ICdBMiBEYXRhOiBXaW5kLVNoZWFyIERlY291cGxpbmcnLFxuICAgICAgICBzaG9ydFRleHQ6ICdIaWdoLXJpc2Ugd2luZCBzaGVhciB0cmFwcGVkIHJvb2Z0b3AgY29vbGluZyBhYm92ZSBzdHJlZXQgY2FueW9ucycsXG4gICAgICAgIHRhcmdldENsYWltSWQ6ICdjMl9yb29mJyxcbiAgICAgICAgZWZmZWN0OiAnY29udHJhZGljdHMnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1ldGhvZG9sb2d5Q2xhc2g6IHtcbiAgICAgIHRpdGxlOiAnU2Vuc29yIEVsZXZhdGlvbiBDbGFzaCcsXG4gICAgICBiYWRnZTogJ1Jvb2Z0b3AgSVIgdnMuIFNpZGV3YWxrIEFpcicsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ0F1dGhvciAxIGV4dHJhcG9sYXRlZCBzdHJlZXQgY29tZm9ydCBmcm9tIHJvb2Z0b3AgaW5mcmFyZWQgY2FtZXJhczsgQXV0aG9yIDIgbWVhc3VyZWQgYWN0dWFsIHNpZGV3YWxrIGFpci4gVGhpcyBjbGFzaCBzaGlmdHMgdGhlIG92ZXJsYXAgc2hhcnBseSBpbnRvIERpcmVjdCBSZWZ1dGF0aW9uIScsXG4gICAgICBzbGlkZXJTaGlmdDogLTMyLFxuICAgICAgdGFyZ2V0UmFuZ2U6IFstMTAwLCAtNDVdLFxuICAgICAgY2FsaWJyYXRpb25IaW50OiAnU2xpZGUgbGVmdCBpbnRvIFwiRGlyZWN0IENvbnRyYWRpY3Rpb25cIiAoLTEwMCUgdG8gLTQ1JSk6IHN0cmVldC1sZXZlbCBzZW5zb3JzIGRpcmVjdGx5IHJlZnV0ZSB0aGUgMi41XHUwMEIwQyBwZWRlc3RyaWFuIGNsYWltLicsXG4gICAgfSxcbiAgICBjYW5kaWRhdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FuZF8yX29rJyxcbiAgICAgICAgdGV4dDogJ0V2ZW4gdGhvdWdoIHdoaXRlIGNvYXRpbmdzIGNvb2wgcm9vZiBzdXJmYWNlcywgZGlyZWN0IHNpZGV3YWxrIG1lYXN1cmVtZW50cyBzaG93IHRoZXkgZmFpbCB0byBhY2hpZXZlIHRoZSBjbGFpbWVkIDIuNVx1MDBCMEMgcGVkZXN0cmlhbiBjb29saW5nIGluIGRlbnNlIGRvd250b3ducy4nLFxuICAgICAgICBpc0V4dHJlbWU6IGZhbHNlLFxuICAgICAgICByZWplY3RSZWFzb246ICdIb2xkIG9uIFx1MjAxNCB0aGlzIGRpcmVjdGx5IHJlZmxlY3RzIEF1dGhvciAyXHUyMDE5cyBzaWRld2FsayBzZW5zb3IgZmluZGluZ3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FuZF8yX2V4dDEnLFxuICAgICAgICB0ZXh0OiAnV2hpdGUgcm9vZiBjb2F0aW5ncyBpbmNyZWFzZSBpbmRvb3IgYWlyLWNvbmRpdGlvbmluZyBiaWxscyBhbmQgc2hvdWxkIGJlIGJhbm5lZCBuYXRpb253aWRlLicsXG4gICAgICAgIGlzRXh0cmVtZTogdHJ1ZSxcbiAgICAgICAgcmVqZWN0UmVhc29uOiAnQmV5b25kIHRoZSB0ZXh0OiBBdXRob3IgMiBuZXZlciBtZWFzdXJlZCBpbmRvb3IgZW5lcmd5IGJpbGxzIG9yIGFkdm9jYXRlZCBhIGJhbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzJfZXh0MicsXG4gICAgICAgIHRleHQ6ICdVcmJhbiBzdHJlZXQgdHJlZXMgYXJlIHRoZSBvbmx5IGVmZmVjdGl2ZSBtZXRob2QgZm9yIGNvb2xpbmcgZG93bnRvd24gc2lkZXdhbGtzLicsXG4gICAgICAgIGlzRXh0cmVtZTogdHJ1ZSxcbiAgICAgICAgcmVqZWN0UmVhc29uOiAnQmV5b25kIHRoZSB0ZXh0OiBBdXRob3IgMiBkaWQgbm90IHRlc3Qgb3IgbWVudGlvbiB1cmJhbiBzdHJlZXQgdHJlZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FuZF8yX2V4dDMnLFxuICAgICAgICB0ZXh0OiAnUmVmbGVjdGl2ZSBwYWludCBhY3R1YWxseSBoZWF0cyB1cCByb29mdG9wIG1lbWJyYW5lcyBieSB0cmFwcGluZyBpbmZyYXJlZCBlbmVyZ3kuJyxcbiAgICAgICAgaXNFeHRyZW1lOiB0cnVlLFxuICAgICAgICByZWplY3RSZWFzb246ICdDb250cmFkaWN0cyBBdXRob3IgMjogQXV0aG9yIDIgZXhwbGljaXRseSBub3RlZCB0aGF0IHJvb2Ygc3VyZmFjZXMgY29vbGVkIHNoYXJwbHkuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0QnJpZGdlOiAnZGlyZWN0X3JlZnV0YXRpb24nLFxuICAgIGJyaWRnZUV4cGxhbmF0aW9uOlxuICAgICAgJ0F1dGhvciAyXHUyMDE5cyBzdHJlZXQtbGV2ZWwgbWVhc3VyZW1lbnRzIGFjcm9zcyA0MCBjb2F0ZWQgYmxvY2tzICg8MC4yXHUwMEIwQyBjaGFuZ2UpIGRpcmVjdGx5IHJlZnV0ZSBBdXRob3IgMVx1MjAxOXMgY2xhaW0gdGhhdCB3aGl0ZSByb29mcyBjdXQgcGVkZXN0cmlhbiBoZWF0IGJ5IGF0IGxlYXN0IDIuNVx1MDBCMEMsIHBpbnBvaW50aW5nIHJvb2Z0b3AtdG8tc3RyZWV0IHdpbmQtc2hlYXIgZGVjb3VwbGluZy4nLFxuICAgIHJlYnV0dGFsOiB7XG4gICAgICBwcm9tcHQ6XG4gICAgICAgICdSZXZpZXdlciAzIGNoYWxsZW5nZXM6IFwiT2thZm9yIGFkbWl0cyByb29mIHN1cmZhY2VzIGNvb2xlZCBzaGFycGx5LiBXaHkgc2hvdWxkblx1MjAxOXQgdGhpcyBiZSBhIFBhcnRpYWwgUXVhbGlmaWNhdGlvbiBpbnN0ZWFkIG9mIERpcmVjdCBSZWZ1dGF0aW9uP1wiJyxcbiAgICAgIHRpbWVMaW1pdFNlYzogMjAsXG4gICAgICBvcHRpb25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3JlYjJfYScsXG4gICAgICAgICAgdGV4dDogJ0JlY2F1c2UgU2F0b1x1MjAxOXMgY29yZSB0aGVzaXMgc3BlY2lmaWNhbGx5IGNsYWltZWQgPj0gMi41XHUwMEIwQyBzdHJlZXQtbGV2ZWwgcGVkZXN0cmlhbiBjb29saW5nLCB3aGljaCBPa2Fmb3JcdTIwMTlzIHNpZGV3YWxrIGRhdGEgZGlyZWN0bHkgY29udHJhZGljdHMuJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCBtYXRjaCEgQWx3YXlzIGFuY2hvciB0aGUgYnJpZGdlIHRvIEF1dGhvciAxXHUyMDE5cyBzcGVjaWZpYyBjZW50cmFsIGNsYWltLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3JlYjJfYicsXG4gICAgICAgICAgdGV4dDogJ0JlY2F1c2UgT2thZm9yIHByb3ZlZCByb29mdG9wIGluZnJhcmVkIGNhbWVyYXMgbmV2ZXIgd29yayBpbiBKdWx5LicsXG4gICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ092ZXJzdGF0ZWQ6IE9rYWZvciBjb25maXJtZWQgcm9vZnMgY29vbGVkLCBqdXN0IHRoYXQgY29vbGluZyBkaWQgbm90IHJlYWNoIHNpZGV3YWxrcy4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWIyX2MnLFxuICAgICAgICAgIHRleHQ6ICdCZWNhdXNlIE9rYWZvciBzdHVkaWVkIDQwIGJsb2NrcywgYW5kIGxhcmdlciBzYW1wbGUgc2l6ZXMgYWx3YXlzIG1lYW4gcmVmdXRhdGlvbi4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNZXRob2RvbG9naWNhbCBmYWxsYWN5OiBzYW1wbGUgc2l6ZSBhbG9uZSBuZXZlciBkZXRlcm1pbmVzIGFncmVlbWVudCBvciByZWZ1dGF0aW9uLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Jyb256ZV9nbGF6ZScsXG4gICAgbnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnQnJvbnplIEFnZSBBbXBob3JhIEdsYXplcycsXG4gICAgZGlzY2lwbGluZTogJ0FyY2hhZW9tZXRyeScsXG4gICAgZGlmZmljdWx0eTogJ051YW5jZWQnLFxuICAgIGF1dGhvcjE6IHtcbiAgICAgIGF1dGhvcjogJ0RyLiBQcml5YSBOYWlyJyxcbiAgICAgIGpvdXJuYWw6ICdNZWRpdGVycmFuZWFuIE1hdGVyaWFsIEN1bHR1cmUnLFxuICAgICAgeWVhcjogMjAyMixcbiAgICAgIG1ldGhvZFRhZzogJ0NvYXN0YWwgS2lsbiBTbGFnIEFuYWx5c2lzJyxcbiAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgIHsgaWQ6ICdhMV8wJywgdGV4dDogJ1RoZSBtZXRhbGxpYyBpcmlkZXNjZW5jZSBvbiAxNHRoLWNlbnR1cnkgQkNFIGNvYXN0YWwgYW1waG9yYWUgJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV90aGVzaXMnLCB0ZXh0OiAncmVzdWx0ZWQgZnJvbSBpbnRlbnRpb25hbCB0d28tc3RhZ2UgcmVkdWN0aW9uIGZpcmluZyByYXRoZXIgdGhhbiBhY2NpZGVudGFsIHNlYXdhdGVyIHNhbHQgZGVwb3NpdGlvbicsIHJvbGU6ICd0aGVzaXMnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV8xJywgdGV4dDogJy4gT3VyIGNvbmNsdXNpb24gcmVzdHMgb24gJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV9zY29wZScsIHRleHQ6ICdveHlnZW4tc3RhcnZlZCB3b29kLWFzaCBzbGFnIHJlY292ZXJlZCBmcm9tIHR3byBraWxucyBhdCBQb3J0IEthbHl4Jywgcm9sZTogJ3Njb3BlJyB9LFxuICAgICAgICB7IGlkOiAnYTFfMicsIHRleHQ6ICcuJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgYXV0aG9yMjoge1xuICAgICAgYXV0aG9yOiAnRHIuIFRob21hcyBBbGJlcnMnLFxuICAgICAgam91cm5hbDogJ0FyY2hhZW9tZXRyeSAmIENlcmFtaWMgU2NpZW5jZScsXG4gICAgICB5ZWFyOiAyMDI1LFxuICAgICAgbWV0aG9kVGFnOiAnTWljcm9zY29weSAmIExhYiBSZXBsaWNhdGlvbicsXG4gICAgICBzZWdtZW50czogW1xuICAgICAgICB7IGlkOiAnYTJfMCcsIHRleHQ6ICdTY2FubmluZyAnLCByb2xlOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgeyBpZDogJ2EyX3Njb3BlJywgdGV4dDogJzYyIGFtcGhvcmEgc2hhcmRzIGZyb20gZHJ5IGlubGFuZCBtb3VudGFpbiBidXJpYWxzIGFuZCBydW5uaW5nIGxhYiBraWxuIHJlcGxpY2F0aW9ucycsIHJvbGU6ICdzY29wZScgfSxcbiAgICAgICAgeyBpZDogJ2EyXzEnLCB0ZXh0OiAnLCB3ZSB2ZXJpZmllZCB0aGF0ICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTJfdGhlc2lzJywgdGV4dDogJ2lkZW50aWNhbCBjcnlzdGFsbGluZSBpcm9uLW94aWRlIHNoZWVuIGZvcm1lZCB1bmRlciBjb250cm9sbGVkIHJlZHVjdGlvbiBmaXJpbmcgd2l0aG91dCBhbnkgbWFyaW5lIHNhbHRzJywgcm9sZTogJ3RoZXNpcycgfSxcbiAgICAgICAgeyBpZDogJ2EyXzInLCB0ZXh0OiAnLicsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNsYWltU2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjM19pbnRlbnRpb25hbCcsXG4gICAgICAgIGxhYmVsOiAnQTEgQ2xhaW06IFJlZHVjdGlvbiBGaXJpbmcnLFxuICAgICAgICBzaG9ydFRleHQ6ICdcIkludGVudGlvbmFsIHR3by1zdGFnZSByZWR1Y3Rpb24gZmlyaW5nXCInLFxuICAgICAgICBleHBlY3RlZERhdGFJZDogJ2QzX2xhYicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzX25vc2FsdCcsXG4gICAgICAgIGxhYmVsOiAnQTEgQ2xhaW06IE5vdCBTZWF3YXRlciBTYWx0JyxcbiAgICAgICAgc2hvcnRUZXh0OiAnXCJSYXRoZXIgdGhhbiBhY2NpZGVudGFsIHNlYXdhdGVyIHNhbHQgZGVwb3NpdGlvblwiJyxcbiAgICAgICAgZXhwZWN0ZWREYXRhSWQ6ICdkM19pbmxhbmQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRhdGFQb2ludHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkM19pbmxhbmQnLFxuICAgICAgICBsYWJlbDogJ0EyIERhdGE6IElubGFuZCBCdXJpYWxzJyxcbiAgICAgICAgc2hvcnRUZXh0OiAnNjIgc2hhcmRzIGZyb20gZHJ5IG1vdW50YWluIGJ1cmlhbHMgc2hvdyB0aGUgc2FtZSBzaGVlbicsXG4gICAgICAgIHRhcmdldENsYWltSWQ6ICdjM19ub3NhbHQnLFxuICAgICAgICBlZmZlY3Q6ICdzdXBwb3J0cycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QzX2xhYicsXG4gICAgICAgIGxhYmVsOiAnQTIgRGF0YTogU2FsdC1GcmVlIExhYiBLaWxuJyxcbiAgICAgICAgc2hvcnRUZXh0OiAnTGFiIHJlZHVjdGlvbiBmaXJpbmcgcmVwcm9kdWNlZCB0aGUgaXJvbi1veGlkZSBjcnlzdGFsIGxheWVyJyxcbiAgICAgICAgdGFyZ2V0Q2xhaW1JZDogJ2MzX2ludGVudGlvbmFsJyxcbiAgICAgICAgZWZmZWN0OiAnc3VwcG9ydHMnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1ldGhvZG9sb2d5Q2xhc2g6IHtcbiAgICAgIHRpdGxlOiAnQ29udmVyZ2VudCBNZXRob2RzIENoZWNrJyxcbiAgICAgIGJhZGdlOiAnRmllbGQgU2xhZyArIExhYiBSZXBsaWNhdGlvbicsXG4gICAgICBkZXNjcmlwdGlvbjpcbiAgICAgICAgJ0F1dGhvciAxIHVzZWQgY29hc3RhbCBraWxuIGV4Y2F2YXRpb25zOyBBdXRob3IgMiB1c2VkIGlubGFuZCBidXJpYWwgbWljcm9zY29weSBhbmQgc2FsdC1mcmVlIGxhYiByZXBsaWNhdGlvbi4gSW5kZXBlbmRlbnQgbWV0aG9kcyBjb252ZXJnZSBzdHJvbmdseSEnLFxuICAgICAgc2xpZGVyU2hpZnQ6IDI0LFxuICAgICAgdGFyZ2V0UmFuZ2U6IFs1MCwgMTAwXSxcbiAgICAgIGNhbGlicmF0aW9uSGludDogJ1NsaWRlIHJpZ2h0IGludG8gXCJJbmRlcGVuZGVudCBDb25maXJtYXRpb25cIiAoKzUwJSB0byArMTAwJSk6IGlubGFuZCBzaGFyZHMgYW5kIGxhYiByZXBsaWNhdGlvbiBjb252ZXJnZSB3aXRoIEF1dGhvciAxLicsXG4gICAgfSxcbiAgICBjYW5kaWRhdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FuZF8zX29rJyxcbiAgICAgICAgdGV4dDogJ0lubGFuZCBzaGFyZCBtaWNyb3Njb3B5IGFuZCBzYWx0LWZyZWUga2lsbiByZXBsaWNhdGlvbnMgaW5kZXBlbmRlbnRseSBib2xzdGVyIHRoZSBjbGFpbSB0aGF0IHJlZHVjdGlvbiBmaXJpbmcsIG5vdCBzZWF3YXRlciwgcHJvZHVjZWQgdGhlIG1ldGFsbGljIGdsYXplLicsXG4gICAgICAgIGlzRXh0cmVtZTogZmFsc2UsXG4gICAgICAgIHJlamVjdFJlYXNvbjogJ0tlZXAgdGhpcyBvbmUhIEl0IGFjY3VyYXRlbHkgc3ludGhlc2l6ZXMgQXV0aG9yIDJcdTIwMTlzIGluZGVwZW5kZW50IGNvbmZpcm1hdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzNfZXh0MScsXG4gICAgICAgIHRleHQ6ICdQb3J0IEthbHl4IHBvdHRlcnMgZXhwb3J0ZWQgYW1waG9yYWUgZXhjbHVzaXZlbHkgdG8gbW91bnRhaW4gcm95YWx0eSBhcyByZWxpZ2lvdXMgb2ZmZXJpbmdzLicsXG4gICAgICAgIGlzRXh0cmVtZTogdHJ1ZSxcbiAgICAgICAgcmVqZWN0UmVhc29uOiAnQmV5b25kIHRoZSB0ZXh0OiBuZWl0aGVyIGF1dGhvciBkaXNjdXNzZXMgdHJhZGUgbW9ub3BvbGllcyBvciByb3lhbCByZWxpZ2lvdXMgb2ZmZXJpbmdzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhbmRfM19leHQyJyxcbiAgICAgICAgdGV4dDogJ0FsYmVycyBwcm92ZWQgdGhhdCBjb2FzdGFsIHBvdHRlcnMgYnVybmVkIG9saXZlLXdvb2QgY2hhcmNvYWwgYXQgcHJlY2lzZWx5IDEsMTAwXHUwMEIwQy4nLFxuICAgICAgICBpc0V4dHJlbWU6IHRydWUsXG4gICAgICAgIHJlamVjdFJlYXNvbjogJ0JleW9uZCB0aGUgdGV4dDogQXV0aG9yIDIgbmV2ZXIgc3BlY2lmaWVkIG9saXZlLXdvb2QgZnVlbCBvciBleGFjdCBoaXN0b3JpY2FsIGZpcmluZyB0ZW1wZXJhdHVyZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2FuZF8zX2V4dDMnLFxuICAgICAgICB0ZXh0OiAnQWxsIEJyb256ZSBBZ2UgTWVkaXRlcnJhbmVhbiBjZXJhbWljcyB1c2VkIGlkZW50aWNhbCBpcm9uLW94aWRlIHJlZHVjdGlvbiBnbGF6ZXMuJyxcbiAgICAgICAgaXNFeHRyZW1lOiB0cnVlLFxuICAgICAgICByZWplY3RSZWFzb246ICdPdmVyZ2VuZXJhbGl6YXRpb246IEF1dGhvciAyIHN0dWRpZWQgNjIgYW1waG9yYSBzaGFyZHMsIG5vdCBhbGwgQnJvbnplIEFnZSBjZXJhbWljcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvcnJlY3RCcmlkZ2U6ICdpbmRlcGVuZGVudF9jb25maXJtYXRpb24nLFxuICAgIGJyaWRnZUV4cGxhbmF0aW9uOlxuICAgICAgJ1VzaW5nIGNvbXBsZXRlbHkgaW5kZXBlbmRlbnQgZXZpZGVuY2UgKGlubGFuZCBtb3VudGFpbiBzaGFyZHMgdW50b3VjaGVkIGJ5IHNlYXdhdGVyIHBsdXMgc2FsdC1mcmVlIGV4cGVyaW1lbnRhbCBraWxuIHJ1bnMpLCBBdXRob3IgMiBjb25maXJtcyBBdXRob3IgMVx1MjAxOXMgcmVkdWN0aW9uLWZpcmluZyBtZWNoYW5pc20uJyxcbiAgICByZWJ1dHRhbDoge1xuICAgICAgcHJvbXB0OlxuICAgICAgICAnUmV2aWV3ZXIgMyBwcm9iZXM6IFwiQWxiZXJzIGRpZG5cdTIwMTl0IGV4Y2F2YXRlIFBvcnQgS2FseXghIENhbiBhbiBpbmxhbmQgbGFiIHN0dWR5IHRydWx5IGNvbmZpcm0gTmFpclx1MjAxOXMgY29hc3RhbCBraWxuIGh5cG90aGVzaXM/XCInLFxuICAgICAgdGltZUxpbWl0U2VjOiAyMCxcbiAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncmViM19hJyxcbiAgICAgICAgICB0ZXh0OiAnWWVzIFx1MjAxNCBydWxpbmcgb3V0IHNlYXdhdGVyIHZpYSBpbmxhbmQgc2hhcmRzIGFuZCByZXBsaWNhdGluZyB0aGUgY3J5c3RhbCBzdHJ1Y3R1cmUgaW5kZXBlbmRlbnRseSBjb25maXJtcyB0aGUgcmVkdWN0aW9uIG1lY2hhbmlzbS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ1Nwb3Qgb24hIEluZGVwZW5kZW50IGxpbmVzIG9mIGV2aWRlbmNlIGFyZSB0aGUgaGFsbG1hcmsgb2YgSW5kZXBlbmRlbnQgQ29uZmlybWF0aW9uLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3JlYjNfYicsXG4gICAgICAgICAgdGV4dDogJ05vIFx1MjAxNCBsYWJvcmF0b3J5IHJlcGxpY2F0aW9uIGFsd2F5cyBpbnZhbGlkYXRlcyBmaWVsZCBhcmNoYWVvbG9neS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdJbmNvcnJlY3Q6IGV4cGVyaW1lbnRhbCByZXBsaWNhdGlvbiBjb21wbGVtZW50cyBmaWVsZCBldmlkZW5jZSByYXRoZXIgdGhhbiBpbnZhbGlkYXRpbmcgaXQuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncmViM19jJyxcbiAgICAgICAgICB0ZXh0OiAnWWVzIFx1MjAxNCBiZWNhdXNlIEFsYmVycyBwcm92ZWQgdGhlIGlubGFuZCBzaGFyZHMgd2VyZSBtYWRlIGluIFBvcnQgS2FseXhcdTIwMTlzIGV4YWN0IHR3byBraWxucy4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdCZXlvbmQgdGhlIHRleHQ6IEFsYmVycyBjb25maXJtZWQgdGhlIGZpcmluZyBtZWNoYW5pc20sIG5vdCB0aGUgZXhhY3Qgd29ya3Nob3Agb3JpZ2luLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NsZWVwX21lbW9yeScsXG4gICAgbnVtYmVyOiA0LFxuICAgIHRpdGxlOiAnU2xvdy1XYXZlIFNsZWVwICYgTW90b3IgTWVtb3J5JyxcbiAgICBkaXNjaXBsaW5lOiAnQ29nbml0aXZlIE5ldXJvc2NpZW5jZScsXG4gICAgZGlmZmljdWx0eTogJ0FkdmFuY2VkJyxcbiAgICBhdXRob3IxOiB7XG4gICAgICBhdXRob3I6ICdEci4gSGFubmFoIEtvd2Fsc2tpJyxcbiAgICAgIGpvdXJuYWw6ICdOZXVyb2Jpb2xvZ3kgb2YgTGVhcm5pbmcnLFxuICAgICAgeWVhcjogMjAyNCxcbiAgICAgIG1ldGhvZFRhZzogJ092ZXJuaWdodCBEZXByaXZhdGlvbiBUcmlhbCcsXG4gICAgICBzZWdtZW50czogW1xuICAgICAgICB7IGlkOiAnYTFfMCcsIHRleHQ6ICdPdXIgb3Zlcm5pZ2h0IGRlcHJpdmF0aW9uIHRyaWFscyBpbmRpY2F0ZSB0aGF0ICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTFfdGhlc2lzJywgdGV4dDogJ3VuaW50ZXJydXB0ZWQgOTAtbWludXRlIHNsb3ctd2F2ZSBzbGVlcCBib3V0cyBhcmUgc3RyaWN0bHkgcmVxdWlyZWQgdG8gY29uc29saWRhdGUgbmV3bHkgbGVhcm5lZCBmaW5nZXItdGFwcGluZyBzZXF1ZW5jZXMnLCByb2xlOiAndGhlc2lzJyB9LFxuICAgICAgICB7IGlkOiAnYTFfMScsIHRleHQ6ICcuIFdlIHRlc3RlZCAnLCByb2xlOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgeyBpZDogJ2ExX3Njb3BlJywgdGV4dDogJzQ4IGNvbGxlZ2Ugc3R1ZGVudHMgb24gY29tcGxleCBpcnJlZ3VsYXIga2V5IHNlcXVlbmNlcycsIHJvbGU6ICdzY29wZScgfSxcbiAgICAgICAgeyBpZDogJ2ExXzInLCB0ZXh0OiAnIGFmdGVyIHNsZWVwIG9yIGNvbnRpbnVvdXMgYXdha2UgZGlzdHJhY3Rpb24uJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgYXV0aG9yMjoge1xuICAgICAgYXV0aG9yOiAnRHIuIE1hdGVvIEFsdmFyZXonLFxuICAgICAgam91cm5hbDogJ0V4cGVyaW1lbnRhbCBTbGVlcCBNZWRpY2luZScsXG4gICAgICB5ZWFyOiAyMDI1LFxuICAgICAgbWV0aG9kVGFnOiAnUXVpZXQtV2FrZSB2cy4gTmFwIENyb3Nzb3ZlcicsXG4gICAgICBzZWdtZW50czogW1xuICAgICAgICB7IGlkOiAnYTJfMCcsIHRleHQ6ICdDb21wYXJpbmcgJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICAgIHsgaWQ6ICdhMl9zY29wZScsIHRleHQ6ICc5NiBhZHVsdHMgKGFnZXMgMjBcdTIwMTM2NSkgYWNyb3NzIDIwLW1pbnV0ZSBxdWlldC13YWtlZnVsbmVzcyByZXN0cyBhbmQgZnVsbCBuYXBzJywgcm9sZTogJ3Njb3BlJyB9LFxuICAgICAgICB7IGlkOiAnYTJfMScsIHRleHQ6ICcsIHdlIG9ic2VydmVkIHRoYXQgJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICAgIHsgaWQ6ICdhMl90aGVzaXMnLCB0ZXh0OiAnc2xvdy13YXZlIHNsZWVwIHN0aWxsIGJvb3N0ZWQgY29tcGxleCBpcnJlZ3VsYXIgc2VxdWVuY2VzLCBidXQgc2ltcGxlIHJoeXRobWljIHNlcXVlbmNlcyBjb25zb2xpZGF0ZWQgZXF1YWxseSB3ZWxsIGR1cmluZyBxdWlldCB3YWtlZnVsbmVzcycsIHJvbGU6ICd0aGVzaXMnIH0sXG4gICAgICAgIHsgaWQ6ICdhMl8yJywgdGV4dDogJy4nLCByb2xlOiAnbmV1dHJhbCcgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBjbGFpbVNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzRfc3RyaWN0JyxcbiAgICAgICAgbGFiZWw6ICdBMSBDbGFpbTogU3RyaWN0bHkgUmVxdWlyZWQgZm9yIEFsbCBTZXF1ZW5jZXMnLFxuICAgICAgICBzaG9ydFRleHQ6ICdcIlN0cmljdGx5IHJlcXVpcmVkIHRvIGNvbnNvbGlkYXRlIG5ld2x5IGxlYXJuZWQgc2VxdWVuY2VzXCInLFxuICAgICAgICBleHBlY3RlZERhdGFJZDogJ2Q0X3NpbXBsZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M0X2NvbXBsZXgnLFxuICAgICAgICBsYWJlbDogJ0ExIFNjb3BlOiBDb21wbGV4IElycmVndWxhciBTZXF1ZW5jZXMnLFxuICAgICAgICBzaG9ydFRleHQ6ICdcIkNvbXBsZXggaXJyZWd1bGFyIGtleSBzZXF1ZW5jZXMgYWZ0ZXIgc2xlZXBcIicsXG4gICAgICAgIGV4cGVjdGVkRGF0YUlkOiAnZDRfY29tcGxleCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGF0YVBvaW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Q0X2NvbXBsZXgnLFxuICAgICAgICBsYWJlbDogJ0EyIERhdGE6IENvbXBsZXggVGFzayBCb29zdCcsXG4gICAgICAgIHNob3J0VGV4dDogJ1Nsb3ctd2F2ZSBzbGVlcCBib29zdGVkIGNvbXBsZXggaXJyZWd1bGFyIHNlcXVlbmNlIGdhaW5zJyxcbiAgICAgICAgdGFyZ2V0Q2xhaW1JZDogJ2M0X2NvbXBsZXgnLFxuICAgICAgICBlZmZlY3Q6ICdzdXBwb3J0cycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Q0X3NpbXBsZScsXG4gICAgICAgIGxhYmVsOiAnQTIgRGF0YTogUXVpZXQtV2FrZSBFcXVpdmFsZW5jZScsXG4gICAgICAgIHNob3J0VGV4dDogJ1NpbXBsZSByaHl0aG1pYyBzZXF1ZW5jZXMgY29uc29saWRhdGVkIGVxdWFsbHkgaW4gcXVpZXQgcmVzdCcsXG4gICAgICAgIHRhcmdldENsYWltSWQ6ICdjNF9zdHJpY3QnLFxuICAgICAgICBlZmZlY3Q6ICdxdWFsaWZpZXMnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1ldGhvZG9sb2d5Q2xhc2g6IHtcbiAgICAgIHRpdGxlOiAnVGFzayBDb21wbGV4aXR5IENsYXNoJyxcbiAgICAgIGJhZGdlOiAnQ29tcGxleC1Pbmx5IHZzLiBTcGxpdCBEaWZmaWN1bHR5JyxcbiAgICAgIGRlc2NyaXB0aW9uOlxuICAgICAgICAnQXV0aG9yIDEgb25seSB0ZXN0ZWQgY29tcGxleCBpcnJlZ3VsYXIgc2VxdWVuY2VzIGFnYWluc3QgZGlzdHJhY3RlZCB3YWtlZnVsbmVzczsgQXV0aG9yIDIgYWRkZWQgcXVpZXQtd2FrZWZ1bG5lc3MgYW5kIHNpbXBsZSByaHl0aG1pYyB0YXNrcy4gT3ZlcmxhcCBuYXJyb3dzIHRvIFBhcnRpYWwgUXVhbGlmaWNhdGlvbiEnLFxuICAgICAgc2xpZGVyU2hpZnQ6IC0yMCxcbiAgICAgIHRhcmdldFJhbmdlOiBbLTM1LCAzNV0sXG4gICAgICBjYWxpYnJhdGlvbkhpbnQ6ICdDYWxpYnJhdGUgbmVhciB0aGUgY2VudGVyIChcIlBhcnRpYWwgUXVhbGlmaWNhdGlvblwiLCAtMzUlIHRvICszNSUpOiBzbGVlcCBzdGlsbCBoZWxwcyBjb21wbGV4IHRhc2tzLCBidXQgaXNuXHUyMDE5dCBzdHJpY3RseSByZXF1aXJlZCBmb3Igc2ltcGxlIG9uZXMuJyxcbiAgICB9LFxuICAgIGNhbmRpZGF0ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzRfb2snLFxuICAgICAgICB0ZXh0OiAnU2xvdy13YXZlIHNsZWVwIHJlbWFpbnMgYmVuZWZpY2lhbCBmb3IgY29tcGxleCBpcnJlZ3VsYXIgbW90b3Igc2VxdWVuY2VzLCBidXQgaXQgaXMgbm90IHN0cmljdGx5IG5lY2Vzc2FyeSB3aGVuIHNlcXVlbmNlcyBhcmUgc2ltcGxlIGFuZCByaHl0aG1pYy4nLFxuICAgICAgICBpc0V4dHJlbWU6IGZhbHNlLFxuICAgICAgICByZWplY3RSZWFzb246ICdLZWVwIHRoaXMgY2FyZCEgSXQgY2FwdHVyZXMgYm90aCB0aGUgYWdyZWVtZW50IG9uIGNvbXBsZXggdGFza3MgYW5kIHRoZSBxdWFsaWZpY2F0aW9uIG9uIHNpbXBsZSB0YXNrcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzRfZXh0MScsXG4gICAgICAgIHRleHQ6ICdRdWlldCB3YWtlZnVsbmVzcyBjYW4gY29tcGxldGVseSByZXBsYWNlIG5pZ2h0bHkgc2xlZXAgZm9yIGF0aGxldGVzIGFuZCBtdXNpY2lhbnMuJyxcbiAgICAgICAgaXNFeHRyZW1lOiB0cnVlLFxuICAgICAgICByZWplY3RSZWFzb246ICdCZXlvbmQgdGhlIHRleHQ6IEF1dGhvciAyIG5ldmVyIGNsYWltZWQgcXVpZXQgcmVzdCByZXBsYWNlcyBzbGVlcCwgYW5kIG5vdGVkIHNsZWVwIHN0aWxsIGJvb3N0ZWQgY29tcGxleCB0YXNrcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzRfZXh0MicsXG4gICAgICAgIHRleHQ6ICdPbGRlciBhZHVsdHMgYWdlZCA2MFx1MjAxMzY1IGNhbm5vdCBjb25zb2xpZGF0ZSBtb3RvciBtZW1vcmllcyBkdXJpbmcgc2xvdy13YXZlIHNsZWVwLicsXG4gICAgICAgIGlzRXh0cmVtZTogdHJ1ZSxcbiAgICAgICAgcmVqZWN0UmVhc29uOiAnQmV5b25kIHRoZSB0ZXh0OiBBdXRob3IgMiBpbmNsdWRlZCBhZ2VzIDIwXHUyMDEzNjUgaW4gdGhlIHNhbXBsZSBidXQgZGlkIG5vdCByZXBvcnQgYWdlLXJlbGF0ZWQgY29uc29saWRhdGlvbiBmYWlsdXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhbmRfNF9leHQzJyxcbiAgICAgICAgdGV4dDogJ1JFTSBkcmVhbSBzbGVlcCBpcyB0aGUgdHJ1ZSBkcml2ZXIgb2YgZmluZ2VyLXRhcHBpbmcgbWVtb3J5IHJhdGhlciB0aGFuIHNsb3ctd2F2ZSBzbGVlcC4nLFxuICAgICAgICBpc0V4dHJlbWU6IHRydWUsXG4gICAgICAgIHJlamVjdFJlYXNvbjogJ0JleW9uZCB0aGUgdGV4dDogbmVpdGhlciBhYnN0cmFjdCBhdHRyaWJ1dGVzIGNvbnNvbGlkYXRpb24gdG8gUkVNIGRyZWFtIHNsZWVwLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29ycmVjdEJyaWRnZTogJ3BhcnRpYWxfcXVhbGlmaWNhdGlvbicsXG4gICAgYnJpZGdlRXhwbGFuYXRpb246XG4gICAgICAnQXV0aG9yIDIgYWdyZWVzIHRoYXQgc2xvdy13YXZlIHNsZWVwIGJvb3N0cyBjb21wbGV4IGlycmVndWxhciBzZXF1ZW5jZXMgKG1hdGNoaW5nIEF1dGhvciAxXHUyMDE5cyB0ZXN0IHRhc2spLCBidXQgcXVhbGlmaWVzIHRoZSBzd2VlcGluZyBcInN0cmljdGx5IHJlcXVpcmVkXCIgY2xhaW0gYnkgc2hvd2luZyBxdWlldCB3YWtlZnVsbmVzcyBjb25zb2xpZGF0ZXMgc2ltcGxlIHJoeXRobWljIHNlcXVlbmNlcyBqdXN0IGFzIHdlbGwuJyxcbiAgICByZWJ1dHRhbDoge1xuICAgICAgcHJvbXB0OlxuICAgICAgICAnUmV2aWV3ZXIgMyBzbmFwczogXCJBbHZhcmV6IHNob3dlZCBxdWlldCB3YWtlZnVsbmVzcyBtYXRjaGVkIG5hcHMgb24gc2ltcGxlIHNlcXVlbmNlcyBcdTIwMTQgZG9lc25cdTIwMTl0IHRoYXQgbWFrZSBLb3dhbHNraVx1MjAxOXMgc2xvdy13YXZlIHNsZWVwIGVmZmVjdCBhbiBhcnRpZmFjdD9cIicsXG4gICAgICB0aW1lTGltaXRTZWM6IDE4LFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWI0X2EnLFxuICAgICAgICAgIHRleHQ6ICdObyBcdTIwMTQgQWx2YXJleiByZXBsaWNhdGVkIHRoZSBzbG93LXdhdmUgYm9vc3Qgb24gY29tcGxleCBpcnJlZ3VsYXIgc2VxdWVuY2VzLCBzbyB0aGUgZWZmZWN0IGlzIHJlYWwgYnV0IHRhc2stZGVwZW5kZW50LicsXG4gICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnUHJlY2lzaW9uIGVkaXRvcmlhbCBqdWRnbWVudCEgVGFzayBjb21wbGV4aXR5IGRlZmluZXMgdGhlIGJvdW5kYXJ5IGNvbmRpdGlvbi4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWI0X2InLFxuICAgICAgICAgIHRleHQ6ICdZZXMgXHUyMDE0IEtvd2Fsc2tpXHUyMDE5cyBzdHVkZW50cyB3ZXJlIHNpbXBseSB0aXJlZCBmcm9tIGNvbGxlZ2UgZXhhbXMuJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnU3BlY3VsYXRpb24gYmV5b25kIHRoZSB0ZXh0ISBTdGF5IHN0cmljdGx5IGFuY2hvcmVkIHRvIHJlcG9ydGVkIGV4cGVyaW1lbnRhbCB2YXJpYWJsZXMuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAncmViNF9jJyxcbiAgICAgICAgICB0ZXh0OiAnTm8gXHUyMDE0IEFsdmFyZXogcHJvdmVkIG5hcHMgbGFzdCA5MCBtaW51dGVzIHdoaWxlIHF1aWV0IHJlc3QgbGFzdHMgMjAgbWludXRlcywgc28gdGhleSBjYW5ub3QgYmUgY29tcGFyZWQuJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnTWlzcmVhZHMgdGhlIHN0dWR5OiBBbHZhcmV6IGV4cGxpY2l0bHkgY29tcGFyZWQgYm90aCBjb25kaXRpb25zIGluIGEgY3Jvc3NvdmVyIGRlc2lnbi4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkZWVwX3NlYV9mbGFzaCcsXG4gICAgbnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnRGVlcC1TZWEgQmlvbHVtaW5lc2NlbnQgRmxhc2hlcycsXG4gICAgZGlzY2lwbGluZTogJ01hcmluZSBCaW9sb2d5JyxcbiAgICBkaWZmaWN1bHR5OiAnTWFzdGVyJyxcbiAgICBhdXRob3IxOiB7XG4gICAgICBhdXRob3I6ICdEci4gQ2xhaXJlIEJlYXVsaWV1JyxcbiAgICAgIGpvdXJuYWw6ICdCYXRoeXBlbGFnaWMgRWNvbG9neScsXG4gICAgICB5ZWFyOiAyMDIzLFxuICAgICAgbWV0aG9kVGFnOiAnVGV0aGVyZWQgUk9WIFZpZGVvIENhcHR1cmVzJyxcbiAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgIHsgaWQ6ICdhMV8wJywgdGV4dDogJ1N5bmNocm9uaXplZCBibHVlLWdyZWVuIGZsYXNoZXMgaW4gbWVzb3BlbGFnaWMgbGFudGVybmZpc2ggJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV90aGVzaXMnLCB0ZXh0OiAncHJpbWFyaWx5IHNlcnZlIGFzIGJ1cmdsYXIgYWxhcm1zIHRoYXQgc3VtbW9uIGxhcmdlciBzZWNvbmRhcnkgcHJlZGF0b3JzIHRvIGRyaXZlIGF3YXkgYXR0YWNraW5nIHNxdWlkJywgcm9sZTogJ3RoZXNpcycgfSxcbiAgICAgICAgeyBpZDogJ2ExXzEnLCB0ZXh0OiAnLiBXZSBpbmZlcnJlZCB0aGlzIGRlZmVuc2UgZnJvbSAnLCByb2xlOiAnbmV1dHJhbCcgfSxcbiAgICAgICAgeyBpZDogJ2ExX3Njb3BlJywgdGV4dDogJ3RocmVlIHRldGhlcmVkIFJPViBkaXZlcyB3aGVyZSBicmlnaHQgc3BvdGxpZ2h0cyBpbGx1bWluYXRlZCBuZWFyYnkgYXBleCBmaXNoJywgcm9sZTogJ3Njb3BlJyB9LFxuICAgICAgICB7IGlkOiAnYTFfMicsIHRleHQ6ICcuJywgcm9sZTogJ25ldXRyYWwnIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgYXV0aG9yMjoge1xuICAgICAgYXV0aG9yOiAnRHIuIFNhbXVlbCBNZW5zYWgnLFxuICAgICAgam91cm5hbDogJ0RlZXAtT2NlYW4gQmVoYXZpb3JhbCBTY2llbmNlJyxcbiAgICAgIHllYXI6IDIwMjUsXG4gICAgICBtZXRob2RUYWc6ICcxMTAgVW50ZXRoZXJlZCBDYW1lcmEgVHJhcHMnLFxuICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgeyBpZDogJ2EyXzAnLCB0ZXh0OiAnQWNyb3NzICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTJfc2NvcGUnLCB0ZXh0OiAnMTEwIHVudGV0aGVyZWQgcmVkLWxpZ2h0IGNhbWVyYS10cmFwIGVuY291bnRlcnMgYW5kIGNvbnRyb2xsZWQgZmx1bWUgYXNzYXlzJywgcm9sZTogJ3Njb3BlJyB9LFxuICAgICAgICB7IGlkOiAnYTJfMScsIHRleHQ6ICcsICcsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgICB7IGlkOiAnYTJfdGhlc2lzJywgdGV4dDogJ3N5bmNocm9uaXplZCBmbGFzaGVzIGRpc3J1cHRlZCBzcXVpZCBzdHJpa2UgYWNjdXJhY3kgdmlhIGJyaWVmIHZpc3VhbCBkYXp6bGluZywgd2hpbGUgemVybyBzZWNvbmRhcnkgcHJlZGF0b3JzIGFycml2ZWQgd2l0aGluIDkwIHNlY29uZHMnLCByb2xlOiAndGhlc2lzJyB9LFxuICAgICAgICB7IGlkOiAnYTJfMicsIHRleHQ6ICcgb2YgYW55IGZsYXNoIGV2ZW50LicsIHJvbGU6ICduZXV0cmFsJyB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIGNsYWltU2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNV9hbGFybScsXG4gICAgICAgIGxhYmVsOiAnQTEgQ2xhaW06IFN1bW1vbnMgU2Vjb25kYXJ5IFByZWRhdG9ycycsXG4gICAgICAgIHNob3J0VGV4dDogJ1wiQnVyZ2xhciBhbGFybXMgdGhhdCBzdW1tb24gbGFyZ2VyIHNlY29uZGFyeSBwcmVkYXRvcnNcIicsXG4gICAgICAgIGV4cGVjdGVkRGF0YUlkOiAnZDVfemVybycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M1X21lY2hhbmlzbScsXG4gICAgICAgIGxhYmVsOiAnQTEgTWVjaGFuaXNtOiBEcml2ZXMgQXdheSBTcXVpZCB2aWEgQXBleCBGaXNoJyxcbiAgICAgICAgc2hvcnRUZXh0OiAnXCJBcGV4IGZpc2ggZHJpdmUgYXdheSBhdHRhY2tpbmcgc3F1aWRcIicsXG4gICAgICAgIGV4cGVjdGVkRGF0YUlkOiAnZDVfZGF6emxlJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDVfemVybycsXG4gICAgICAgIGxhYmVsOiAnQTIgRGF0YTogWmVybyBBcGV4IEFycml2YWxzJyxcbiAgICAgICAgc2hvcnRUZXh0OiAnWmVybyBzZWNvbmRhcnkgcHJlZGF0b3JzIGFycml2ZWQgd2l0aGluIDkwcyBpbiAxMTAgbmF0dXJhbCBib3V0cycsXG4gICAgICAgIHRhcmdldENsYWltSWQ6ICdjNV9hbGFybScsXG4gICAgICAgIGVmZmVjdDogJ2NvbnRyYWRpY3RzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDVfZGF6emxlJyxcbiAgICAgICAgbGFiZWw6ICdBMiBEYXRhOiBEaXJlY3QgVmlzdWFsIERhenpsaW5nJyxcbiAgICAgICAgc2hvcnRUZXh0OiAnRmxhc2hlcyBkaXJlY3RseSBkaXNydXB0ZWQgc3F1aWQgc3RyaWtlIGFjY3VyYWN5IGluIGZsdW1lIGFzc2F5cycsXG4gICAgICAgIHRhcmdldENsYWltSWQ6ICdjNV9tZWNoYW5pc20nLFxuICAgICAgICBlZmZlY3Q6ICdjb250cmFkaWN0cycsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbWV0aG9kb2xvZ3lDbGFzaDoge1xuICAgICAgdGl0bGU6ICdPYnNlcnZlciBBcnRpZmFjdCBDbGFzaCcsXG4gICAgICBiYWRnZTogJ1JPViBTcG90bGlnaHRzIHZzLiBSZWQtTGlnaHQgVHJhcHMnLFxuICAgICAgZGVzY3JpcHRpb246XG4gICAgICAgICdBdXRob3IgMVx1MjAxOXMgdGV0aGVyZWQgUk9WIHNwb3RsaWdodHMgbWF5IGhhdmUgYXR0cmFjdGVkIGFwZXggZmlzaCBhcnRpZmljaWFsbHk7IEF1dGhvciAyXHUyMDE5cyAxMTAgdW5vYnRydXNpdmUgY2FtZXJhIHRyYXBzIHJlY29yZGVkIHplcm8gYXJyaXZhbHMuIERpcmVjdCBSZWZ1dGF0aW9uIScsXG4gICAgICBzbGlkZXJTaGlmdDogLTM2LFxuICAgICAgdGFyZ2V0UmFuZ2U6IFstMTAwLCAtNDVdLFxuICAgICAgY2FsaWJyYXRpb25IaW50OiAnU2xpZGUgbGVmdCBpbnRvIFwiRGlyZWN0IENvbnRyYWRpY3Rpb25cIiAoLTEwMCUgdG8gLTQ1JSk6IHplcm8gc2Vjb25kYXJ5IHByZWRhdG9ycyBhcnJpdmVkIGFjcm9zcyAxMTAgdW5kaXN0dXJiZWQgZW5jb3VudGVycy4nLFxuICAgIH0sXG4gICAgY2FuZGlkYXRlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NhbmRfNV9vaycsXG4gICAgICAgIHRleHQ6ICdSYXRoZXIgdGhhbiBzdW1tb25pbmcgc2Vjb25kYXJ5IHByZWRhdG9ycywgbGFudGVybmZpc2ggZmxhc2hlcyBkaXJlY3RseSBkZXRlciBhdHRhY2tpbmcgc3F1aWQgYnkgdGVtcG9yYXJpbHkgZGF6emxpbmcgdGhlaXIgdmlzaW9uLicsXG4gICAgICAgIGlzRXh0cmVtZTogZmFsc2UsXG4gICAgICAgIHJlamVjdFJlYXNvbjogJ0tlZXAgdGhpcyBjYXJkISBJdCBzdHJpY3RseSBtYXRjaGVzIEF1dGhvciAyXHUyMDE5cyB6ZXJvLWFycml2YWwgYW5kIGRhenpsaW5nIGZpbmRpbmdzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhbmRfNV9leHQxJyxcbiAgICAgICAgdGV4dDogJ1RoZSBidXJnbGFyLWFsYXJtIGh5cG90aGVzaXMgaGFzIGJlZW4gZGlzcHJvdmVuIGZvciBldmVyeSBiaW9sdW1pbmVzY2VudCBvcmdhbmlzbSBpbiB0aGUgb2NlYW4uJyxcbiAgICAgICAgaXNFeHRyZW1lOiB0cnVlLFxuICAgICAgICByZWplY3RSZWFzb246ICdPdmVyZ2VuZXJhbGl6YXRpb246IEF1dGhvciAyIHN0dWRpZWQgbWVzb3BlbGFnaWMgbGFudGVybmZpc2gsIG5vdCBldmVyeSBiaW9sdW1pbmVzY2VudCBvcmdhbmlzbS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW5kXzVfZXh0MicsXG4gICAgICAgIHRleHQ6ICdNZXNvcGVsYWdpYyBzcXVpZCBhcmUgY29tcGxldGVseSBibGluZCB0byByZWQgd2F2ZWxlbmd0aHMgYW5kIHRoZXJlZm9yZSBjYW5ub3QgaHVudCBpbiBkZWVwIHdhdGVyLicsXG4gICAgICAgIGlzRXh0cmVtZTogdHJ1ZSxcbiAgICAgICAgcmVqZWN0UmVhc29uOiAnQmV5b25kIHRoZSB0ZXh0OiBBdXRob3IgMiB1c2VkIHJlZCBsaWdodCB0byBhdm9pZCBkaXN0dXJiYW5jZSwgbm90IHRvIHByb3ZlIHNxdWlkIGNhbm5vdCBodW50LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhbmRfNV9leHQzJyxcbiAgICAgICAgdGV4dDogJ0xhbnRlcm5maXNoIG9ubHkgZmxhc2ggdG8gYXR0cmFjdCBtYXRlcyBkdXJpbmcgd2ludGVyIHNwYXduaW5nIG1pZ3JhdGlvbnMuJyxcbiAgICAgICAgaXNFeHRyZW1lOiB0cnVlLFxuICAgICAgICByZWplY3RSZWFzb246ICdDb250cmFkaWN0cyBBdXRob3IgMjogQXV0aG9yIDIgZG9jdW1lbnRlZCBwcmVkYXRvci1kZXRlcnJlbmNlIGRhenpsaW5nIGR1cmluZyBzcXVpZCBhdHRhY2tzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29ycmVjdEJyaWRnZTogJ2RpcmVjdF9yZWZ1dGF0aW9uJyxcbiAgICBicmlkZ2VFeHBsYW5hdGlvbjpcbiAgICAgICdBdXRob3IgMlx1MjAxOXMgMTEwIHVuZGlzdHVyYmVkIGVuY291bnRlcnMgcmVjb3JkZWQgemVybyBzZWNvbmRhcnkgcHJlZGF0b3JzIGFycml2aW5nIHdpdGhpbiA5MCBzZWNvbmRzLCBkaXJlY3RseSByZWZ1dGluZyBBdXRob3IgMVx1MjAxOXMgYnVyZ2xhci1hbGFybSBjbGFpbSBhbmQgZGVtb25zdHJhdGluZyBkaXJlY3QgdmlzdWFsIGRhenpsaW5nIGluc3RlYWQuJyxcbiAgICByZWJ1dHRhbDoge1xuICAgICAgcHJvbXB0OlxuICAgICAgICAnUmV2aWV3ZXIgMyBjaGFsbGVuZ2VzOiBcIk1lbnNhaFx1MjAxOXMgZGF0YSBpcyBjb21wZWxsaW5nIFx1MjAxNCBzaG91bGQgb3VyIGVkaXRvcmlhbCBub3RlIGRlY2xhcmUgdGhlIGJ1cmdsYXItYWxhcm0gdGhlb3J5IGRlYWQgYWNyb3NzIGFsbCBtYXJpbmUgYmlvbG9neT9cIicsXG4gICAgICB0aW1lTGltaXRTZWM6IDE4LFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWI1X2EnLFxuICAgICAgICAgIHRleHQ6ICdObyBcdTIwMTQgTWVuc2FoIHN0cmljdGx5IHJlZnV0ZWQgdGhlIG1lY2hhbmlzbSBpbiBtZXNvcGVsYWdpYyBsYW50ZXJuZmlzaC1zcXVpZCBlbmNvdW50ZXJzLCBub3QgYWNyb3NzIGFsbCBtYXJpbmUgdGF4YS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ01hc3RlcmZ1bCBwZWVyIHJldmlldyEgRXZlbiBhIGRpcmVjdCByZWZ1dGF0aW9uIHN0YXlzIGJvdW5kIHRvIHRoZSBldmlkZW5jZSBzY29wZS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWI1X2InLFxuICAgICAgICAgIHRleHQ6ICdZZXMgXHUyMDE0IDExMCBlbmNvdW50ZXJzIGlzIGVub3VnaCB0byBnZW5lcmFsaXplIHRvIGV2ZXJ5IGRlZXAtc2VhIHBoeWx1bS4nLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdFeHRyZW1lIGxlYXAhIE5ldmVyIGV4dHJhcG9sYXRlIG9uZSBzcGVjaWVzIGludGVyYWN0aW9uIHRvIGFsbCBwaHlsYS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdyZWI1X2MnLFxuICAgICAgICAgIHRleHQ6ICdObyBcdTIwMTQgTWVuc2FoIGFjdHVhbGx5IGNvbmZpcm1lZCBCZWF1bGlldVx1MjAxOXMgUk9WIHNwb3RsaWdodHMgd29ya2VkIHdlbGwuJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnSW5jb3JyZWN0OiBNZW5zYWggYXZvaWRlZCBzcG90bGlnaHRzIGVudGlyZWx5IGJ5IHVzaW5nIHVudGV0aGVyZWQgcmVkLWxpZ2h0IHRyYXBzLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTY2hvbGFyQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENhbnZhc0JlbmNoIH0gZnJvbSAnLi9jYW52YXNCZW5jaCc7XG5pbXBvcnQgeyBDQVNFUyB9IGZyb20gJy4vZGF0YS9jYXNlcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEJyaWRnZVR5cGUsXG4gIENhc2VEYXRhLFxuICBDYXNlUGhhc2UsXG4gIEdhbWVQdWJsaWNTdGF0ZSxcbiAgTGlua0FuY2hvclBhaXIsXG4gIFNhdmVkUHJvZ3Jlc3MsXG4gIFNjcmVlbk1vZGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgY2FzZXNDb21wbGV0ZWQ6IFtdLFxuICBiZXN0QWNjdXJhY3k6IDAsXG59O1xuXG5jb25zdCBCUklER0VfTEFCRUxTOiBSZWNvcmQ8QnJpZGdlVHlwZSwgeyB0aXRsZTogc3RyaW5nOyBzdWI6IHN0cmluZyB9PiA9IHtcbiAgZGlyZWN0X3JlZnV0YXRpb246IHtcbiAgICB0aXRsZTogJ0RpcmVjdCBSZWZ1dGF0aW9uJyxcbiAgICBzdWI6ICdBdXRob3IgMiBkaXJlY3RseSBjb250cmFkaWN0cyBBdXRob3IgMVx1MjAxOXMgY2VudHJhbCBjbGFpbScsXG4gIH0sXG4gIHBhcnRpYWxfcXVhbGlmaWNhdGlvbjoge1xuICAgIHRpdGxlOiAnUGFydGlhbCBRdWFsaWZpY2F0aW9uJyxcbiAgICBzdWI6ICdBdXRob3IgMiBjb25maXJtcyBwYXJ0LCBidXQgbmFycm93cyBzY29wZSBvciBjb25kaXRpb25zJyxcbiAgfSxcbiAgaW5kZXBlbmRlbnRfY29uZmlybWF0aW9uOiB7XG4gICAgdGl0bGU6ICdJbmRlcGVuZGVudCBDb25maXJtYXRpb24nLFxuICAgIHN1YjogJ0F1dGhvciAyIGJvbHN0ZXJzIEF1dGhvciAxIHZpYSBpbmRlcGVuZGVudCBldmlkZW5jZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHVpUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmVuY2g6IENhbnZhc0JlbmNoO1xuICBwcml2YXRlIGF1ZGlvOiBTY2hvbGFyQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBDYXNlUGhhc2UgPSAnbWFwJztcbiAgcHJpdmF0ZSBjYXNlSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSByZWFkb25seSBtYXhMaXZlcyA9IDM7XG4gIHByaXZhdGUgdG90YWxBY3Rpb25zID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0QWN0aW9ucyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcblxuICAvLyBQZXItY2FzZSB3b3JraW5nIHN0YXRlXG4gIHByaXZhdGUgbWFwcGVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgbGlua2VkTWFwID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTsgLy8gY2xhaW1JZCAtPiBkYXRhSWRcbiAgcHJpdmF0ZSBzZWxlY3RlZERhdGFJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2xpZGVyVmFsdWUgPSAwO1xuICBwcml2YXRlIGNsYXNoQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZGlzY2FyZGVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2VsZWN0ZWRCcmlkZ2U6IEJyaWRnZVR5cGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZWJ1dHRhbFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsYXN0RmVlZGJhY2sgPSAnJztcbiAgcHJpdmF0ZSBsYXN0RmVlZGJhY2tHb29kID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJlYnV0dGFsUmVzdWx0ID0gJyc7XG4gIHByaXZhdGUgbGFzdENhc2VTY29yZSA9IDA7XG5cbiAgcHJpdmF0ZSBzYXZlZFByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvbktleURvd25Cb3VuZDogKGU6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IodWlSb290OiBIVE1MRWxlbWVudCwgYmVuY2g6IENhbnZhc0JlbmNoLCBhdWRpbzogU2Nob2xhckF1ZGlvKSB7XG4gICAgdGhpcy51aVJvb3QgPSB1aVJvb3Q7XG4gICAgdGhpcy5iZW5jaCA9IGJlbmNoO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMub25LZXlEb3duQm91bmQgPSAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdGhpcy5oYW5kbGVLZXlEb3duKGUpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd25Cb3VuZCk7XG5cbiAgICB0aGlzLmh5ZHJhdGVTYXZlKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPigncGVlcl9yZXZpZXdfcHJvZ3Jlc3MnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmVkUHJvZ3Jlc3MgPSB7XG4gICAgICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgICAgIC4uLmxvYWRlZCxcbiAgICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdFNjb3JlKSA/IGxvYWRlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgICAgIGJlc3RBY2N1cmFjeTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0QWNjdXJhY3kpID8gbG9hZGVkLmJlc3RBY2N1cmFjeSA6IDAsXG4gICAgICAgICAgY2FzZXNDb21wbGV0ZWQ6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNhc2VzQ29tcGxldGVkKSA/IGxvYWRlZC5jYXNlc0NvbXBsZXRlZCA6IFtdLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2F2ZWRQcm9ncmVzcy5iZXN0U2NvcmU7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAgICgpID0+ICh7XG4gICAgICAgICAgcGVlcl9yZXZpZXdfcHJvZ3Jlc3M6IHtcbiAgICAgICAgICAgIC4uLnRoaXMuc2F2ZWRQcm9ncmVzcyxcbiAgICAgICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlZFByb2dyZXNzLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICAgICAgICBiZXN0QWNjdXJhY3k6IE1hdGgubWF4KHRoaXMuc2F2ZWRQcm9ncmVzcy5iZXN0QWNjdXJhY3ksIHRoaXMuZ2V0QWNjdXJhY3koKSksXG4gICAgICAgICAgfSxcbiAgICAgICAgfSksXG4gICAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICAgKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcyhjb21wbGV0ZWRDYXNlTnVtPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgY29uc3Qgc2V0ID0gbmV3IFNldCh0aGlzLnNhdmVkUHJvZ3Jlc3MuY2FzZXNDb21wbGV0ZWQpO1xuICAgIGlmIChjb21wbGV0ZWRDYXNlTnVtICE9PSB1bmRlZmluZWQpIHNldC5hZGQoY29tcGxldGVkQ2FzZU51bSk7XG4gICAgdGhpcy5zYXZlZFByb2dyZXNzID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBjYXNlc0NvbXBsZXRlZDogQXJyYXkuZnJvbShzZXQpLnNvcnQoKGEsIGIpID0+IGEgLSBiKSxcbiAgICAgIGJlc3RBY2N1cmFjeTogTWF0aC5tYXgodGhpcy5zYXZlZFByb2dyZXNzLmJlc3RBY2N1cmFjeSwgdGhpcy5nZXRBY2N1cmFjeSgpKSxcbiAgICB9O1xuICAgIHNhdmVTdGF0ZSgncGVlcl9yZXZpZXdfcHJvZ3Jlc3MnLCB0aGlzLnNhdmVkUHJvZ3Jlc3MpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQdWJsaWNTdGF0ZSgpOiBHYW1lUHVibGljU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBjYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgdG90YWxDYXNlczogQ0FTRVMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIGFjY3VyYWN5OiB0aGlzLmdldEFjY3VyYWN5KCksXG4gICAgICByZWJ1dHRhbFRpbWVyOiBNYXRoLnJvdW5kKHRoaXMucmVidXR0YWxUaW1lciAqIDEwKSAvIDEwLFxuICAgICAgc2xpZGVyVmFsdWU6IHRoaXMuc2xpZGVyVmFsdWUsXG4gICAgICBjbGFzaEFjdGl2ZTogdGhpcy5jbGFzaEFjdGl2ZSxcbiAgICAgIG1hcHBlZENvdW50OiB0aGlzLm1hcHBlZElkcy5zaXplLFxuICAgICAgbGlua2VkQ291bnQ6IHRoaXMubGlua2VkTWFwLnNpemUsXG4gICAgICBkaXNjYXJkZWRFeHRyZW1lQ291bnQ6IHRoaXMuZGlzY2FyZGVkSWRzLnNpemUsXG4gICAgICBzZWxlY3RlZEJyaWRnZTogdGhpcy5zZWxlY3RlZEJyaWRnZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBjcmVkaWJpbGl0eTogdGhpcy5saXZlcyxcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGN1cnJlbnRDYXNlKCk6IENhc2VEYXRhIHtcbiAgICByZXR1cm4gQ0FTRVNbTWF0aC5tYXgoMCwgTWF0aC5taW4odGhpcy5jYXNlSW5kZXgsIENBU0VTLmxlbmd0aCAtIDEpKV07XG4gIH1cblxuICBwcml2YXRlIGdldEFjY3VyYWN5KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMudG90YWxBY3Rpb25zID09PSAwKSByZXR1cm4gMTAwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKCh0aGlzLmNvcnJlY3RBY3Rpb25zIC8gdGhpcy50b3RhbEFjdGlvbnMpICogMTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkQWN0aW9uKGNvcnJlY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRvdGFsQWN0aW9ucyArPSAxO1xuICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICB0aGlzLmNvcnJlY3RBY3Rpb25zICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlQYXBlclJ1c3RsZSgpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMudG90YWxBY3Rpb25zID0gMDtcbiAgICB0aGlzLmNvcnJlY3RBY3Rpb25zID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGFydENhc2UoMCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRDYXNlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNhc2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGluZGV4LCBDQVNFUy5sZW5ndGggLSAxKSk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5waGFzZSA9ICdtYXAnO1xuICAgIHRoaXMubWFwcGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5saW5rZWRNYXAuY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGVkRGF0YUlkID0gbnVsbDtcbiAgICB0aGlzLnNsaWRlclZhbHVlID0gMDtcbiAgICB0aGlzLmNsYXNoQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5kaXNjYXJkZWRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGVkQnJpZGdlID0gbnVsbDtcbiAgICB0aGlzLnJlYnV0dGFsVGltZXIgPSAwO1xuICAgIHRoaXMubGFzdEZlZWRiYWNrID1cbiAgICAgIHRoaXMuY2FzZUluZGV4ID09PSAwXG4gICAgICAgID8gJ1R1dG9yaWFsOiBDbGljayBlYWNoIGF1dGhvclx1MjAxOXMgY29yZSB0aGVzaXMgYW5kIHN0dWR5IHNjb3BlIGRpcmVjdGx5IGluc2lkZSB0aGUgYWJzdHJhY3RzLidcbiAgICAgICAgOiAnTWFwIGJvdGggYXV0aG9yc1x1MjAxOSBUaGVzaXMgYW5kIEV2aWRlbmNlIFNjb3BlIHRvIHVubG9jayB0aGUgY29tcGFyaXNvbiBiZW5jaC4nO1xuICAgIHRoaXMubGFzdEZlZWRiYWNrR29vZCA9IHRydWU7XG4gICAgdGhpcy5sYXN0UmVidXR0YWxSZXN1bHQgPSAnJztcbiAgICB0aGlzLmxhc3RDYXNlU2NvcmUgPSAwO1xuICAgIHRoaXMuYmVuY2guc2V0UmVidXR0YWxJbnRlbnNpdHkoMCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmJlbmNoLnN0ZXAoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ3JlYnV0dGFsJyAmJiB0aGlzLnJlYnV0dGFsVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnJlYnV0dGFsVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnJlYnV0dGFsVGltZXIgLSBkdCk7XG4gICAgICBjb25zdCByYXRpbyA9IDEgLSB0aGlzLnJlYnV0dGFsVGltZXIgLyB0aGlzLmN1cnJlbnRDYXNlLnJlYnV0dGFsLnRpbWVMaW1pdFNlYztcbiAgICAgIHRoaXMuYmVuY2guc2V0UmVidXR0YWxJbnRlbnNpdHkoMC4zNSArIHJhdGlvICogMC42NSk7XG5cbiAgICAgIGNvbnN0IHRpbWVyRWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcucmVidXR0YWwtdGltZXInKTtcbiAgICAgIGlmICh0aW1lckVsKSB7XG4gICAgICAgIHRpbWVyRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwodGhpcy5yZWJ1dHRhbFRpbWVyKX1zYDtcbiAgICAgICAgdGltZXJFbC5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCB0aGlzLnJlYnV0dGFsVGltZXIgPD0gNik7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnJlYnV0dGFsVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmhhbmRsZVJlYnV0dGFsVGltZW91dCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYmVuY2gucmVuZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgcGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ0bigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc3VtbWFyeScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmFkdmFuY2VGcm9tU3VtbWFyeSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdicmlkZ2UnKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy5zZWxlY3RCcmlkZ2UoJ2RpcmVjdF9yZWZ1dGF0aW9uJyk7XG4gICAgICBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zZWxlY3RCcmlkZ2UoJ3BhcnRpYWxfcXVhbGlmaWNhdGlvbicpO1xuICAgICAgaWYgKGUua2V5ID09PSAnMycpIHRoaXMuc2VsZWN0QnJpZGdlKCdpbmRlcGVuZGVudF9jb25maXJtYXRpb24nKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiB0aGlzLnNlbGVjdGVkQnJpZGdlKSB0aGlzLnN1Ym1pdEJyaWRnZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAncmVidXR0YWwnKSB7XG4gICAgICBjb25zdCBpZHggPSBlLmtleSA9PT0gJzEnID8gMCA6IGUua2V5ID09PSAnMicgPyAxIDogZS5rZXkgPT09ICczJyA/IDIgOiAtMTtcbiAgICAgIGlmIChpZHggPj0gMCAmJiB0aGlzLmN1cnJlbnRDYXNlLnJlYnV0dGFsLm9wdGlvbnNbaWR4XSkge1xuICAgICAgICB0aGlzLmFuc3dlclJlYnV0dGFsKHRoaXMuY3VycmVudENhc2UucmVidXR0YWwub3B0aW9uc1tpZHhdLmlkKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heCgtMTAwLCB0aGlzLnNsaWRlclZhbHVlIC0gNSk7XG4gICAgICAgIHRoaXMuaGFuZGxlU2xpZGVySW5wdXQobmV4dCk7XG4gICAgICAgIGNvbnN0IHNsaWRlckVsID0gdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignW2RhdGEtYWN0aW9uPVwic2xpZGVyXCJdJyk7XG4gICAgICAgIGlmIChzbGlkZXJFbCkgc2xpZGVyRWwudmFsdWUgPSBTdHJpbmcobmV4dCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2xpZGVyVmFsdWUgKyA1KTtcbiAgICAgICAgdGhpcy5oYW5kbGVTbGlkZXJJbnB1dChuZXh0KTtcbiAgICAgICAgY29uc3Qgc2xpZGVyRWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxJbnB1dEVsZW1lbnQ+KCdbZGF0YS1hY3Rpb249XCJzbGlkZXJcIl0nKTtcbiAgICAgICAgaWYgKHNsaWRlckVsKSBzbGlkZXJFbC52YWx1ZSA9IFN0cmluZyhuZXh0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBQSEFTRSAxOiBNQVAgVEhFU0lTICYgU0NPUEUgPT09PT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSBoYW5kbGVTZWdtZW50Q2xpY2soc2VnSWQ6IHN0cmluZywgcm9sZTogc3RyaW5nLCBlbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ21hcCcpIHJldHVybjtcbiAgICBpZiAodGhpcy5tYXBwZWRJZHMuaGFzKHNlZ0lkKSkgcmV0dXJuO1xuXG4gICAgaWYgKHJvbGUgPT09ICd0aGVzaXMnIHx8IHJvbGUgPT09ICdzY29wZScpIHtcbiAgICAgIHRoaXMubWFwcGVkSWRzLmFkZChzZWdJZCk7XG4gICAgICB0aGlzLnJlY29yZEFjdGlvbih0cnVlKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgICB0aGlzLmxhc3RDYXNlU2NvcmUgKz0gMzU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlIaWdobGlnaHQocm9sZSA9PT0gJ3Njb3BlJyk7XG5cbiAgICAgIGNvbnN0IHJlY3QgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMuYmVuY2guc3Bhd25CdXJzdChcbiAgICAgICAgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSxcbiAgICAgICAgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSxcbiAgICAgICAgcm9sZSA9PT0gJ3RoZXNpcycgPyAnIzFkNGU4OScgOiAnIzE0NmM2ZScsXG4gICAgICAgIDEyXG4gICAgICApO1xuXG4gICAgICBpZiAodGhpcy5tYXBwZWRJZHMuc2l6ZSA+PSA0KSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnbGluayc7XG4gICAgICAgIHRoaXMubGFzdEZlZWRiYWNrID1cbiAgICAgICAgICAnQmVuY2ggdW5sb2NrZWQhIExpbmsgQXV0aG9yIDJcdTIwMTlzIGRhdGEgcG9pbnRzIG9udG8gQXV0aG9yIDFcdTIwMTlzIGNsYWltcywgdGhlbiBjYWxpYnJhdGUgdGhlIG92ZXJsYXAgc2xpZGVyLic7XG4gICAgICAgIHRoaXMubGFzdEZlZWRiYWNrR29vZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheURhdGFMaW5rKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxhc3RGZWVkYmFjayA9XG4gICAgICAgICAgcm9sZSA9PT0gJ3RoZXNpcydcbiAgICAgICAgICAgID8gJ0NvcmUgdGhlc2lzIGhpZ2hsaWdodGVkISBGaW5kIHRoZSByZW1haW5pbmcgaGlnaGxpZ2h0cy4nXG4gICAgICAgICAgICA6ICdFdmlkZW5jZSBzY29wZSBoaWdobGlnaHRlZCEgRmluZCB0aGUgcmVtYWluaW5nIGhpZ2hsaWdodHMuJztcbiAgICAgICAgdGhpcy5sYXN0RmVlZGJhY2tHb29kID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVjb3JkQWN0aW9uKGZhbHNlKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCd3cm9uZy1mbGFzaCcpO1xuICAgICAgdm9pZCBlbC5vZmZzZXRXaWR0aDtcbiAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ3dyb25nLWZsYXNoJyk7XG4gICAgICB0aGlzLmxhc3RGZWVkYmFjayA9XG4gICAgICAgICdUaGF0XHUyMDE5cyBmcmFtaW5nIHRleHQgXHUyMDE0IGxvb2sgZm9yIHRoZSBhdXRob3JcdTIwMTlzIG1haW4gY2xhaW0gKFRoZXNpcykgb3Igc2FtcGxlL21ldGhvZCAoRXZpZGVuY2UgU2NvcGUpLic7XG4gICAgICB0aGlzLmxhc3RGZWVkYmFja0dvb2QgPSBmYWxzZTtcbiAgICAgIHRoaXMudXBkYXRlRmVlZGJhY2tCYW5uZXIoKTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBQSEFTRSAyOiBEQVRBIExJTktJTkcgJiBPVkVSTEFQIFNMSURFUiA9PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHNlbGVjdERhdGFDaGlwKGRhdGFJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdsaW5rJykgcmV0dXJuO1xuICAgIGlmIChBcnJheS5mcm9tKHRoaXMubGlua2VkTWFwLnZhbHVlcygpKS5pbmNsdWRlcyhkYXRhSWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZERhdGFJZCA9IHRoaXMuc2VsZWN0ZWREYXRhSWQgPT09IGRhdGFJZCA/IG51bGwgOiBkYXRhSWQ7XG4gICAgdGhpcy5hdWRpby5wbGF5SGlnaGxpZ2h0KHRydWUpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHRyeUxpbmtEYXRhVG9DbGFpbShkYXRhSWQ6IHN0cmluZywgY2xhaW1JZDogc3RyaW5nLCB0YXJnZXRFbD86IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdsaW5rJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmxpbmtlZE1hcC5oYXMoY2xhaW1JZCkpIHJldHVybjtcblxuICAgIGNvbnN0IGNsYWltID0gdGhpcy5jdXJyZW50Q2FzZS5jbGFpbVNsb3RzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNsYWltSWQpO1xuICAgIGlmICghY2xhaW0pIHJldHVybjtcblxuICAgIGlmIChjbGFpbS5leHBlY3RlZERhdGFJZCA9PT0gZGF0YUlkKSB7XG4gICAgICB0aGlzLmxpbmtlZE1hcC5zZXQoY2xhaW1JZCwgZGF0YUlkKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWREYXRhSWQgPSBudWxsO1xuICAgICAgdGhpcy5yZWNvcmRBY3Rpb24odHJ1ZSk7XG4gICAgICB0aGlzLnNjb3JlICs9IDYwO1xuICAgICAgdGhpcy5sYXN0Q2FzZVNjb3JlICs9IDYwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGF0YUxpbmsoKTtcblxuICAgICAgaWYgKHRhcmdldEVsKSB7XG4gICAgICAgIGNvbnN0IHJlY3QgPSB0YXJnZXRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgdGhpcy5iZW5jaC5zcGF3bkJ1cnN0KHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUsIHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjUsICcjZDlhNDQxJywgMTYpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuY2xhc2hBY3RpdmUgJiYgdGhpcy5saW5rZWRNYXAuc2l6ZSA+PSAxKSB7XG4gICAgICAgIHRoaXMuY2xhc2hBY3RpdmUgPSB0cnVlO1xuICAgICAgICAvLyBNZXRob2RvbG9neSBjbGFzaCBzaGlmdHMgdGhlIHJhdyBzbGlkZXIgc28gcGxheWVyIG11c3QgYWN0aXZlbHkgY2FsaWJyYXRlXG4gICAgICAgIHRoaXMuc2xpZGVyVmFsdWUgPSBNYXRoLm1heCgtMTAwLCBNYXRoLm1pbigxMDAsIHRoaXMuY3VycmVudENhc2UubWV0aG9kb2xvZ3lDbGFzaC5zbGlkZXJTaGlmdCkpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQYXBlclJ1c3RsZSgpO1xuICAgICAgICB0aGlzLmxhc3RGZWVkYmFjayA9IGBNZXRob2RvbG9neSBDbGFzaCBkZXRlY3RlZCAoJHt0aGlzLmN1cnJlbnRDYXNlLm1ldGhvZG9sb2d5Q2xhc2guYmFkZ2V9KSEgTGluayB0aGUgcmVtYWluaW5nIGRhdGEgYW5kIGNhbGlicmF0ZSB0aGUgc2xpZGVyLmA7XG4gICAgICAgIHRoaXMubGFzdEZlZWRiYWNrR29vZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxhc3RGZWVkYmFjayA9XG4gICAgICAgICAgJ0RhdGEgbGluayBzbmFwcGVkISBOb3cgc2V0IHRoZSBFdmlkZW5jZSBPdmVybGFwIFNsaWRlciBhbmQgY2xpY2sgTG9jayBFdmlkZW5jZSBMaW5rcy4nO1xuICAgICAgICB0aGlzLmxhc3RGZWVkYmFja0dvb2QgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWNvcmRBY3Rpb24oZmFsc2UpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMubGFzdEZlZWRiYWNrID0gJ01pc21hdGNoIFx1MjAxNCBtYXRjaCBBdXRob3IgMlx1MjAxOXMgZmluZGluZyB0byB0aGUgc3BlY2lmaWMgQXV0aG9yIDEgY2xhaW0gaXQgZGlyZWN0bHkgYWRkcmVzc2VzLic7XG4gICAgICB0aGlzLmxhc3RGZWVkYmFja0dvb2QgPSBmYWxzZTtcbiAgICAgIHRoaXMudXBkYXRlRmVlZGJhY2tCYW5uZXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNsaWRlcklucHV0KHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zbGlkZXJWYWx1ZSA9IHZhbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTbGlkZXJUaWNrKHZhbCk7XG4gICAgY29uc3QgdmFsRWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcuc2xpZGVyLW51bScpO1xuICAgIGNvbnN0IHpvbmVFbCA9IHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJy5zbGlkZXItem9uZS1sYWJlbCcpO1xuICAgIGlmICh2YWxFbCkgdmFsRWwudGV4dENvbnRlbnQgPSBgJHt2YWwgPiAwID8gJysnIDogJyd9JHt2YWx9JWA7XG4gICAgaWYgKHpvbmVFbCkgem9uZUVsLnRleHRDb250ZW50ID0gdGhpcy5kZXNjcmliZVNsaWRlclpvbmUodmFsKTtcbiAgfVxuXG4gIHByaXZhdGUgZGVzY3JpYmVTbGlkZXJab25lKHZhbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgICBpZiAodmFsIDw9IC00MCkgcmV0dXJuICdEaXJlY3QgQ29udHJhZGljdGlvbic7XG4gICAgaWYgKHZhbCA+PSA0NSkgcmV0dXJuICdTdHJvbmcgQ29uZmlybWF0aW9uJztcbiAgICByZXR1cm4gJ1BhcnRpYWwgUXVhbGlmaWNhdGlvbic7XG4gIH1cblxuICBwcml2YXRlIGxvY2tFdmlkZW5jZUxpbmtzKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbGluaycpIHJldHVybjtcbiAgICBpZiAodGhpcy5saW5rZWRNYXAuc2l6ZSA8IHRoaXMuY3VycmVudENhc2UuY2xhaW1TbG90cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICB0aGlzLmxhc3RGZWVkYmFjayA9ICdMaW5rIGJvdGggb2YgQXV0aG9yIDJcdTIwMTlzIGRhdGEgcG9pbnRzIG9udG8gQXV0aG9yIDFcdTIwMTlzIGNsYWltIHNsb3RzIGZpcnN0Lic7XG4gICAgICB0aGlzLmxhc3RGZWVkYmFja0dvb2QgPSBmYWxzZTtcbiAgICAgIHRoaXMudXBkYXRlRmVlZGJhY2tCYW5uZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBbbWluUiwgbWF4Ul0gPSB0aGlzLmN1cnJlbnRDYXNlLm1ldGhvZG9sb2d5Q2xhc2gudGFyZ2V0UmFuZ2U7XG4gICAgaWYgKHRoaXMuc2xpZGVyVmFsdWUgPCBtaW5SIHx8IHRoaXMuc2xpZGVyVmFsdWUgPiBtYXhSKSB7XG4gICAgICB0aGlzLnJlY29yZEFjdGlvbihmYWxzZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgdGhpcy5sYXN0RmVlZGJhY2sgPSB0aGlzLmN1cnJlbnRDYXNlLm1ldGhvZG9sb2d5Q2xhc2guY2FsaWJyYXRpb25IaW50O1xuICAgICAgdGhpcy5sYXN0RmVlZGJhY2tHb29kID0gZmFsc2U7XG4gICAgICB0aGlzLnVwZGF0ZUZlZWRiYWNrQmFubmVyKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvcmRBY3Rpb24odHJ1ZSk7XG4gICAgdGhpcy5zY29yZSArPSA4MDtcbiAgICB0aGlzLmxhc3RDYXNlU2NvcmUgKz0gODA7XG4gICAgdGhpcy5hdWRpby5wbGF5QnJpZGdlU25hcCgpO1xuICAgIHRoaXMucGhhc2UgPSAnZmlsdGVyJztcbiAgICB0aGlzLmxhc3RGZWVkYmFjayA9XG4gICAgICAnRXZpZGVuY2Ugb3ZlcmxhcCBjYWxpYnJhdGVkISBOb3cgZGlzY2FyZCBldmVyeSBcIkJleW9uZCB0aGUgVGV4dFwiIGV4dHJlbWUgY2FyZCBpbnRvIHRoZSBSZWplY3QgVHJheS4nO1xuICAgIHRoaXMubGFzdEZlZWRiYWNrR29vZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFBIQVNFIDM6IERJU0NBUkQgRVhUUkVNRSBDSE9JQ0VTID09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgZGlzY2FyZENhbmRpZGF0ZShjYXJkSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZmlsdGVyJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmRpc2NhcmRlZElkcy5oYXMoY2FyZElkKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuY3VycmVudENhc2UuY2FuZGlkYXRlcy5maW5kKChjKSA9PiBjLmlkID09PSBjYXJkSWQpO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuXG4gICAgaWYgKGNhcmQuaXNFeHRyZW1lKSB7XG4gICAgICB0aGlzLmRpc2NhcmRlZElkcy5hZGQoY2FyZElkKTtcbiAgICAgIHRoaXMucmVjb3JkQWN0aW9uKHRydWUpO1xuICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgIHRoaXMubGFzdENhc2VTY29yZSArPSA1MDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpc2NhcmRXaG9vc2goKTtcblxuICAgICAgY29uc3QgdHJheUVsID0gdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignLnJlamVjdC10cmF5Jyk7XG4gICAgICBpZiAodHJheUVsKSB7XG4gICAgICAgIGNvbnN0IHJlY3QgPSB0cmF5RWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIHRoaXMuYmVuY2guc3Bhd25CdXJzdChyZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LCByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41LCAnIzhiMjYzNScsIDE2KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZXh0cmVtZVRvdGFsID0gdGhpcy5jdXJyZW50Q2FzZS5jYW5kaWRhdGVzLmZpbHRlcigoYykgPT4gYy5pc0V4dHJlbWUpLmxlbmd0aDtcbiAgICAgIGlmICh0aGlzLmRpc2NhcmRlZElkcy5zaXplID49IGV4dHJlbWVUb3RhbCkge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ2JyaWRnZSc7XG4gICAgICAgIHRoaXMubGFzdEZlZWRiYWNrID1cbiAgICAgICAgICAnQWxsIGV4dHJlbWUgZGlzdHJhY3RvcnMgcmVqZWN0ZWQhIFNuYXAgdGhlIGV4YWN0IFJlbGF0aW9uc2hpcCBCcmlkZ2UgaW4gdGhlIGNlbnRlciBzcGluZSBhbmQgU3RhbXAgUnVsaW5nLic7XG4gICAgICAgIHRoaXMubGFzdEZlZWRiYWNrR29vZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxhc3RGZWVkYmFjayA9IGBSZWplY3RlZCEgJHtjYXJkLnJlamVjdFJlYXNvbn1gO1xuICAgICAgICB0aGlzLmxhc3RGZWVkYmFja0dvb2QgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWNvcmRBY3Rpb24oZmFsc2UpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMubGFzdEZlZWRiYWNrID0gY2FyZC5yZWplY3RSZWFzb247XG4gICAgICB0aGlzLmxhc3RGZWVkYmFja0dvb2QgPSBmYWxzZTtcbiAgICAgIHRoaXMudXBkYXRlRmVlZGJhY2tCYW5uZXIoKTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBQSEFTRSA0OiBTTkFQIFJFTEFUSU9OU0hJUCBCUklER0UgPT09PT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSBzZWxlY3RCcmlkZ2UoYnJpZGdlOiBCcmlkZ2VUeXBlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdicmlkZ2UnKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZEJyaWRnZSA9IGJyaWRnZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlIaWdobGlnaHQoZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHN1Ym1pdEJyaWRnZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2JyaWRnZScgfHwgIXRoaXMuc2VsZWN0ZWRCcmlkZ2UpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkQnJpZGdlID09PSB0aGlzLmN1cnJlbnRDYXNlLmNvcnJlY3RCcmlkZ2UpIHtcbiAgICAgIHRoaXMucmVjb3JkQWN0aW9uKHRydWUpO1xuICAgICAgY29uc3QgYm9udXMgPSAyMjAgKyB0aGlzLnN0cmVhayAqIDE1O1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICAgIHRoaXMubGFzdENhc2VTY29yZSArPSBib251cztcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJyaWRnZVNuYXAoKTtcblxuICAgICAgY29uc3Qgc2VhbEVsID0gdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignLnNlYWwtaW1nJyk7XG4gICAgICBpZiAoc2VhbEVsKSB7XG4gICAgICAgIGNvbnN0IHJlY3QgPSBzZWFsRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIHRoaXMuYmVuY2guc3Bhd25CdXJzdChyZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LCByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41LCAnI2U1YzM3NycsIDI4KTtcbiAgICAgIH1cblxuICAgICAgLy8gVHJpZ2dlciBQaGFzZSA1OiBUaW1lZCBSZXZpZXdlciAzIFJlYnV0dGFsIFJvdW5kXG4gICAgICB0aGlzLnBoYXNlID0gJ3JlYnV0dGFsJztcbiAgICAgIHRoaXMucmVidXR0YWxUaW1lciA9IHRoaXMuY3VycmVudENhc2UucmVidXR0YWwudGltZUxpbWl0U2VjO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UmVidXR0YWxBbGVydCgpO1xuICAgICAgdGhpcy5iZW5jaC5zZXRSZWJ1dHRhbEludGVuc2l0eSgwLjQpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWNvcmRBY3Rpb24oZmFsc2UpO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMubGFzdEZlZWRiYWNrID0gYENyZWRpYmlsaXR5IFNlYWwgbG9zdCEgUmUtY2hlY2sgdGhlIG92ZXJsYXAgc2xpZGVyICgke3RoaXMuZGVzY3JpYmVTbGlkZXJab25lKFxuICAgICAgICB0aGlzLnNsaWRlclZhbHVlXG4gICAgICApfSkgYW5kIHRoZSBncm91bmRlZCByZXNwb25zZSBjYXJkLmA7XG4gICAgICB0aGlzLmxhc3RGZWVkYmFja0dvb2QgPSBmYWxzZTtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gUEhBU0UgNTogVElNRUQgUkVCVVRUQUwgUk9VTkQgPT09PT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSBhbnN3ZXJSZWJ1dHRhbChvcHRpb25JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdyZWJ1dHRhbCcpIHJldHVybjtcbiAgICBjb25zdCBvcHQgPSB0aGlzLmN1cnJlbnRDYXNlLnJlYnV0dGFsLm9wdGlvbnMuZmluZCgobykgPT4gby5pZCA9PT0gb3B0aW9uSWQpO1xuICAgIGlmICghb3B0KSByZXR1cm47XG5cbiAgICB0aGlzLmJlbmNoLnNldFJlYnV0dGFsSW50ZW5zaXR5KDApO1xuICAgIGlmIChvcHQuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLnJlY29yZEFjdGlvbih0cnVlKTtcbiAgICAgIGNvbnN0IHRpbWVCb251cyA9IE1hdGgucm91bmQodGhpcy5yZWJ1dHRhbFRpbWVyICogOCk7XG4gICAgICBjb25zdCB0b3RhbEdhaW4gPSAxNTAgKyB0aW1lQm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IHRvdGFsR2FpbjtcbiAgICAgIHRoaXMubGFzdENhc2VTY29yZSArPSB0b3RhbEdhaW47XG4gICAgICB0aGlzLmxhc3RSZWJ1dHRhbFJlc3VsdCA9IGBSZWJ1dHRhbCBEZWZlbmRlZCAoKyR7dG90YWxHYWlufSBwdHMpOiAke29wdC5mZWVkYmFja31gO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2FzZUZhbmZhcmUoKTtcbiAgICAgIHRoaXMuYmVuY2guc3Bhd25CdXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC40NSwgJyNlNWMzNzcnLCAzNCk7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcyh0aGlzLmN1cnJlbnRDYXNlLm51bWJlcik7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdzdW1tYXJ5JztcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVjb3JkQWN0aW9uKGZhbHNlKTtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmxhc3RSZWJ1dHRhbFJlc3VsdCA9IGBSZXZpZXdlciAzIHNjb3JlZCBhIHBvaW50ICgtMSBDcmVkaWJpbGl0eSBTZWFsKTogJHtvcHQuZmVlZGJhY2t9YDtcbiAgICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKHRoaXMuY3VycmVudENhc2UubnVtYmVyKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3N1bW1hcnknO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlYnV0dGFsVGltZW91dCgpOiB2b2lkIHtcbiAgICB0aGlzLmJlbmNoLnNldFJlYnV0dGFsSW50ZW5zaXR5KDApO1xuICAgIHRoaXMucmVjb3JkQWN0aW9uKGZhbHNlKTtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5sYXN0UmVidXR0YWxSZXN1bHQgPVxuICAgICAgJ1JlYnV0dGFsIHRpbWVyIGV4cGlyZWQgKC0xIENyZWRpYmlsaXR5IFNlYWwpLiBSZXZpZXcgdGhlIGVkaXRvcmlhbCBub3RlIGJlbG93IGJlZm9yZSBhZHZhbmNpbmcuJztcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcyh0aGlzLmN1cnJlbnRDYXNlLm51bWJlcik7XG4gICAgdGhpcy5zY3JlZW4gPSAnc3VtbWFyeSc7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuYmVuY2guc2V0UmVidXR0YWxJbnRlbnNpdHkoMCk7XG4gICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUZyb21TdW1tYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVBhcGVyUnVzdGxlKCk7XG4gICAgaWYgKHRoaXMuY2FzZUluZGV4ICsgMSA8IENBU0VTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGFydENhc2UodGhpcy5jYXNlSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3ModGhpcy5jdXJyZW50Q2FzZS5udW1iZXIpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDYXNlRmFuZmFyZSgpO1xuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBMSU5LIEFSQyBTWU5DID09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgc3luY0NhbnZhc0xpbmtzKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXJzOiBMaW5rQW5jaG9yUGFpcltdID0gW107XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSA9PT0gJ3JlYnV0dGFsJykge1xuICAgICAgdGhpcy5iZW5jaC5zZXRMaW5rcyhbXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVGhlc2lzLXRvLXRoZXNpcyBicmlkZ2Ugb25jZSBtYXBwZWRcbiAgICBpZiAodGhpcy5tYXBwZWRJZHMuaGFzKCdhMV90aGVzaXMnKSAmJiB0aGlzLm1hcHBlZElkcy5oYXMoJ2EyX3RoZXNpcycpKSB7XG4gICAgICBjb25zdCBhMSA9IHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXNlZy1pZD1cImExX3RoZXNpc1wiXScpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGNvbnN0IGEyID0gdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtc2VnLWlkPVwiYTJfdGhlc2lzXCJdJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKGExICYmIGEyKSB7XG4gICAgICAgIHBhaXJzLnB1c2goe1xuICAgICAgICAgIGZyb21FbDogYTEsXG4gICAgICAgICAgdG9FbDogYTIsXG4gICAgICAgICAgY29sb3I6ICcjZTVjMzc3JyxcbiAgICAgICAgICBkYXNoZWQ6IHRoaXMucGhhc2UgPT09ICdtYXAnIHx8IHRoaXMucGhhc2UgPT09ICdsaW5rJyxcbiAgICAgICAgICBzdHJlbmd0aDogMC43OCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTGlua2VkIGRhdGEgcG9pbnRzIC0+IGNsYWltIHNsb3RzXG4gICAgZm9yIChjb25zdCBbY2xhaW1JZCwgZGF0YUlkXSBvZiB0aGlzLmxpbmtlZE1hcC5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IGNsYWltRWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1jbGFpbS1pZD1cIiR7Y2xhaW1JZH1cIl1gKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBjb25zdCBjaGlwRWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1jaGlwLWlkPVwiJHtkYXRhSWR9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgY29uc3QgY2hpcCA9IHRoaXMuY3VycmVudENhc2UuZGF0YVBvaW50cy5maW5kKChkKSA9PiBkLmlkID09PSBkYXRhSWQpO1xuICAgICAgaWYgKGNsYWltRWwgJiYgY2hpcEVsICYmIGNoaXApIHtcbiAgICAgICAgY29uc3QgY29sb3IgPVxuICAgICAgICAgIGNoaXAuZWZmZWN0ID09PSAnc3VwcG9ydHMnXG4gICAgICAgICAgICA/ICcjMzhiMzdjJ1xuICAgICAgICAgICAgOiBjaGlwLmVmZmVjdCA9PT0gJ3F1YWxpZmllcydcbiAgICAgICAgICAgICAgPyAnI2U1YzM3NydcbiAgICAgICAgICAgICAgOiAnI2Q5NDg1Yic7XG4gICAgICAgIHBhaXJzLnB1c2goe1xuICAgICAgICAgIGZyb21FbDogY2hpcEVsLFxuICAgICAgICAgIHRvRWw6IGNsYWltRWwsXG4gICAgICAgICAgY29sb3IsXG4gICAgICAgICAgZGFzaGVkOiBmYWxzZSxcbiAgICAgICAgICBzdHJlbmd0aDogMSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5iZW5jaC5zZXRMaW5rcyhwYWlycyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZlZWRiYWNrQmFubmVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignLmRvY2stZmVlZGJhY2snKTtcbiAgICBpZiAoIWVsKSByZXR1cm47XG4gICAgZWwudGV4dENvbnRlbnQgPSB0aGlzLmxhc3RGZWVkYmFjaztcbiAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdnb29kJywgdGhpcy5sYXN0RmVlZGJhY2tHb29kKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ0bigpOiB2b2lkIHtcbiAgICBjb25zdCBidG4gPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJtdXRlXCJdJyk7XG4gICAgaWYgKGJ0bikgYnRuLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFJFTkRFUklORyA9PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5jdXJyZW50Q2FzZTtcbiAgICBjb25zdCBwaGFzZXM6IHsga2V5OiBDYXNlUGhhc2U7IGxhYmVsOiBzdHJpbmcgfVtdID0gW1xuICAgICAgeyBrZXk6ICdtYXAnLCBsYWJlbDogJzEuIE1hcCcgfSxcbiAgICAgIHsga2V5OiAnbGluaycsIGxhYmVsOiAnMi4gTGluaycgfSxcbiAgICAgIHsga2V5OiAnZmlsdGVyJywgbGFiZWw6ICczLiBGaWx0ZXInIH0sXG4gICAgICB7IGtleTogJ2JyaWRnZScsIGxhYmVsOiAnNC4gQnJpZGdlJyB9LFxuICAgICAgeyBrZXk6ICdyZWJ1dHRhbCcsIGxhYmVsOiAnNS4gUmVidXR0YWwnIH0sXG4gICAgXTtcbiAgICBjb25zdCBwaGFzZUlkeCA9IHBoYXNlcy5maW5kSW5kZXgoKHApID0+IHAua2V5ID09PSB0aGlzLnBoYXNlKTtcblxuICAgIGNvbnN0IGh1ZEh0bWwgPSBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwiaHVkLWJhciBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxlZnRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1jYXNlLXBpbGxcIj5DQVNFICR7Yy5udW1iZXJ9LyR7Q0FTRVMubGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1kaXNjaXBsaW5lXCI+JHtjLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtY2VudGVyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBoYXNlLXN0ZXBwZXJcIiBhcmlhLWxhYmVsPVwiQ2FzZSBwaGFzZXNcIj5cbiAgICAgICAgICAgICR7cGhhc2VzXG4gICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgKHAsIGkpID0+XG4gICAgICAgICAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJwaGFzZS1zdGVwICR7aSA9PT0gcGhhc2VJZHggPyAnYWN0aXZlJyA6IGkgPCBwaGFzZUlkeCA/ICdkb25lJyA6ICcnfVwiPiR7cC5sYWJlbH08L3NwYW4+YFxuICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcmlnaHRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YXRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXN0YXQtbGFiZWxcIj5TY29yZTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXN0YXQtdmFsXCI+JHt0aGlzLnNjb3JlfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YXRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXN0YXQtbGFiZWxcIj5BY2N1cmFjeTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXN0YXQtdmFsXCI+JHt0aGlzLmdldEFjY3VyYWN5KCl9JTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3JlZC1zZWFsc1wiIHRpdGxlPVwiRWRpdG9yaWFsIENyZWRpYmlsaXR5IFNlYWxzXCI+XG4gICAgICAgICAgICAke0FycmF5LmZyb20oeyBsZW5ndGg6IHRoaXMubWF4TGl2ZXMgfSlcbiAgICAgICAgICAgICAgLm1hcCgoXywgaSkgPT4gYDxzcGFuIGNsYXNzPVwiY3JlZC1zZWFsICR7aSA+PSB0aGlzLmxpdmVzID8gJ2xvc3QnIDogJyd9XCI+PC9zcGFuPmApXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cIm11dGVcIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIGF1ZGlvXCI+JHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NGWCBPRkYnIDogJ1NGWCBPTidcbiAgICAgICAgICB9PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG4gICAgYDtcblxuICAgIGNvbnN0IHJlbmRlclNlZ21lbnRzID0gKHNlZ21lbnRzOiBDYXNlRGF0YVsnYXV0aG9yMSddWydzZWdtZW50cyddKSA9PiB7XG4gICAgICBsZXQgbGluZU5vID0gMDtcbiAgICAgIHJldHVybiBzZWdtZW50c1xuICAgICAgICAuZmlsdGVyKChzKSA9PiBzLnRleHQudHJpbSgpLmxlbmd0aCA+IDEpXG4gICAgICAgIC5tYXAoKHMpID0+IHtcbiAgICAgICAgICBsaW5lTm8gKz0gMTtcbiAgICAgICAgICBjb25zdCBpc01hcHBlZCA9IHRoaXMubWFwcGVkSWRzLmhhcyhzLmlkKTtcbiAgICAgICAgICBjb25zdCBtYXBwZWRDbGFzcyA9IGlzTWFwcGVkXG4gICAgICAgICAgICA/IHMucm9sZSA9PT0gJ3RoZXNpcydcbiAgICAgICAgICAgICAgPyAnbWFwcGVkLXRoZXNpcydcbiAgICAgICAgICAgICAgOiAnbWFwcGVkLXNjb3BlJ1xuICAgICAgICAgICAgOiAnJztcbiAgICAgICAgICBjb25zdCBjbGlja0NsYXNzID0gdGhpcy5waGFzZSA9PT0gJ21hcCcgJiYgIWlzTWFwcGVkID8gJ2NsaWNrYWJsZScgOiAnJztcbiAgICAgICAgICBjb25zdCBjbGVhblRleHQgPSBzLnRleHQudHJpbSgpLnJlcGxhY2UoL15bLiw7XVxccyovLCAnJyk7XG4gICAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwic2VnLXNwYW4gJHtjbGlja0NsYXNzfSAke21hcHBlZENsYXNzfVwiIGRhdGEtc2VnLWlkPVwiJHtzLmlkfVwiIGRhdGEtc2VnLXJvbGU9XCIke3Mucm9sZX1cIj48c3BhbiBjbGFzcz1cInNlZy1saW5lLW5vXCI+JHtTdHJpbmcobGluZU5vKS5wYWRTdGFydCgyLCAnMCcpfTwvc3Bhbj48c3Bhbj4ke2NsZWFuVGV4dH08L3NwYW4+PC9kaXY+YDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuICAgIH07XG5cbiAgICBjb25zdCBiZW5jaEh0bWwgPSBgXG4gICAgICA8bWFpbiBjbGFzcz1cImJlbmNoLXN0YWdlXCI+XG4gICAgICAgIDwhLS0gTEVGVCBGT0xJTzogQVVUSE9SIDEgLS0+XG4gICAgICAgIDxzZWN0aW9uIGNsYXNzPVwiZm9saW8tY2FyZCBhdXRob3IxIGludGVyYWN0aXZlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWhlYWRlclwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLXRhZ1wiPkF1dGhvciAxICZtaWRkb3Q7IFByaW1hcnkgQ2xhaW08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWF1dGhvclwiPiR7Yy5hdXRob3IxLmF1dGhvcn08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWpvdXJuYWxcIj4ke2MuYXV0aG9yMS5qb3VybmFsfSAoJHtjLmF1dGhvcjEueWVhcn0pPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0aG9kLXBpbGxcIj4ke2MuYXV0aG9yMS5tZXRob2RUYWd9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwiYWJzdHJhY3QtYm9keVwiPiR7cmVuZGVyU2VnbWVudHMoYy5hdXRob3IxLnNlZ21lbnRzKX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLXN1YnpvbmVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdWJ6b25lLXRpdGxlXCI+QXV0aG9yIDEgQ2xhaW0gVGFyZ2V0cyAke1xuICAgICAgICAgICAgICB0aGlzLnBoYXNlID09PSAnbGluaycgPyAnKERyb3Agb3IgdGFwIGxpbmtlZCBkYXRhIGhlcmUpJyA6ICcnXG4gICAgICAgICAgICB9PC9kaXY+XG4gICAgICAgICAgICAke2MuY2xhaW1TbG90c1xuICAgICAgICAgICAgICAubWFwKChzbG90KSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgbGlua2VkRGF0YUlkID0gdGhpcy5saW5rZWRNYXAuZ2V0KHNsb3QuaWQpO1xuICAgICAgICAgICAgICAgIGNvbnN0IGxpbmtlZENoaXAgPSBjLmRhdGFQb2ludHMuZmluZCgoZCkgPT4gZC5pZCA9PT0gbGlua2VkRGF0YUlkKTtcbiAgICAgICAgICAgICAgICBjb25zdCByZWFkeSA9IHRoaXMucGhhc2UgPT09ICdsaW5rJyAmJiAhbGlua2VkRGF0YUlkICYmIEJvb2xlYW4odGhpcy5zZWxlY3RlZERhdGFJZCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjbGFpbS1zbG90ICR7bGlua2VkRGF0YUlkID8gJ2xpbmtlZCcgOiAnJ30gJHtyZWFkeSA/ICdkcm9wLXJlYWR5JyA6ICcnfVwiIGRhdGEtY2xhaW0taWQ9XCIke3Nsb3QuaWR9XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjbGFpbS1sYWJlbFwiPiR7c2xvdC5sYWJlbH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNsYWltLXRleHRcIj4ke3Nsb3Quc2hvcnRUZXh0fTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgICAgIGxpbmtlZENoaXBcbiAgICAgICAgICAgICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJsaW5rZWQtdGFnXCI+JiMxMDAwMzsgTGlua2VkOiAke2xpbmtlZENoaXAubGFiZWx9ICgke2xpbmtlZENoaXAuZWZmZWN0fSk8L2Rpdj5gXG4gICAgICAgICAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICAgIDwhLS0gQ0VOVEVSIEJSSURHRSBTUElORSAtLT5cbiAgICAgICAgPGFzaWRlIGNsYXNzPVwiYnJpZGdlLXNwaW5lIGludGVyYWN0aXZlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNwaW5lLXRpdGxlXCI+Q29tcGFyaXNvbiBCcmlkZ2U8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXBhbmVsXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXJlYWRvdXRcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItem9uZS1sYWJlbFwiPiR7dGhpcy5kZXNjcmliZVNsaWRlclpvbmUodGhpcy5zbGlkZXJWYWx1ZSl9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1udW1cIj4ke3RoaXMuc2xpZGVyVmFsdWUgPiAwID8gJysnIDogJyd9JHt0aGlzLnNsaWRlclZhbHVlfSU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICB0eXBlPVwicmFuZ2VcIlxuICAgICAgICAgICAgICBtaW49XCItMTAwXCJcbiAgICAgICAgICAgICAgbWF4PVwiMTAwXCJcbiAgICAgICAgICAgICAgc3RlcD1cIjVcIlxuICAgICAgICAgICAgICB2YWx1ZT1cIiR7dGhpcy5zbGlkZXJWYWx1ZX1cIlxuICAgICAgICAgICAgICBjbGFzcz1cIm92ZXJsYXAtc2xpZGVyXCJcbiAgICAgICAgICAgICAgZGF0YS1hY3Rpb249XCJzbGlkZXJcIlxuICAgICAgICAgICAgICAke3RoaXMucGhhc2UgIT09ICdsaW5rJyA/ICdkaXNhYmxlZCcgOiAnJ31cbiAgICAgICAgICAgICAgYXJpYS1sYWJlbD1cIkV2aWRlbmNlIG92ZXJsYXAgc2xpZGVyXCJcbiAgICAgICAgICAgIC8+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXRpY2tzXCI+XG4gICAgICAgICAgICAgIDxzcGFuPlJlZnV0ZXM8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuPlF1YWxpZmllczwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4+Q29uZmlybXM8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICR7XG4gICAgICAgICAgICB0aGlzLmNsYXNoQWN0aXZlXG4gICAgICAgICAgICAgID8gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNsYXNoLWJveFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2xhc2gtYmFkZ2VcIj4mIzk4ODg7ICR7Yy5tZXRob2RvbG9neUNsYXNoLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2PiR7Yy5tZXRob2RvbG9neUNsYXNoLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYFxuICAgICAgICAgICAgICA6IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcGFuZWxcIiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4OyBjb2xvcjpyZ2JhKDI0OCwyNDMsMjMwLDAuNzgpOyB0ZXh0LWFsaWduOmNlbnRlcjtcIj5cbiAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICB0aGlzLnBoYXNlID09PSAnbWFwJ1xuICAgICAgICAgICAgICAgICAgPyAnSGlnaGxpZ2h0IFRoZXNpcyAmIFNjb3BlIG9uIGJvdGggZm9saW9zIHRvIHVubG9jayBkYXRhIGxpbmtpbmcuJ1xuICAgICAgICAgICAgICAgICAgOiAnTGluayBBdXRob3IgMlx1MjAxOXMgZGF0YSBwb2ludHMgdG8gdGVzdCBmb3IgTWV0aG9kb2xvZ3kgQ2xhc2hlcy4nXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGBcbiAgICAgICAgICB9XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJpZGdlLW9wdGlvbnNcIj5cbiAgICAgICAgICAgICR7KE9iamVjdC5rZXlzKEJSSURHRV9MQUJFTFMpIGFzIEJyaWRnZVR5cGVbXSlcbiAgICAgICAgICAgICAgLm1hcCgoa2V5KSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgaW5mbyA9IEJSSURHRV9MQUJFTFNba2V5XTtcbiAgICAgICAgICAgICAgICBjb25zdCBkaXNhYmxlZCA9IHRoaXMucGhhc2UgIT09ICdicmlkZ2UnO1xuICAgICAgICAgICAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5zZWxlY3RlZEJyaWRnZSA9PT0ga2V5O1xuICAgICAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnJpZGdlLWJ0biAke3NlbGVjdGVkID8gJ3NlbGVjdGVkJyA6ICcnfVwiIGRhdGEtYnJpZGdlPVwiJHtrZXl9XCIgJHtcbiAgICAgICAgICAgICAgICAgICAgZGlzYWJsZWQgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICAgICAgICAgIH0+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnJpZGdlLWJ0bi10aXRsZVwiPiR7aW5mby50aXRsZX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnJpZGdlLWJ0bi1zdWJcIj4ke2luZm8uc3VifTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWFsLXdyYXBcIj5cbiAgICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvYnJpZGdlX3NlYWwucG5nXCIgYWx0PVwiRWRpdG9yaWFsIEJyaWRnZSBTZWFsXCIgY2xhc3M9XCJzZWFsLWltZyAke1xuICAgICAgICAgICAgICB0aGlzLnNlbGVjdGVkQnJpZGdlID8gJ3N0YW1wZWQnIDogJydcbiAgICAgICAgICAgIH1cIiAvPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuXCIgZGF0YS1hY3Rpb249XCJzdGFtcC1ydWxpbmdcIiAke1xuICAgICAgICAgICAgICB0aGlzLnBoYXNlICE9PSAnYnJpZGdlJyB8fCAhdGhpcy5zZWxlY3RlZEJyaWRnZSA/ICdkaXNhYmxlZCcgOiAnJ1xuICAgICAgICAgICAgfT5TdGFtcCBSdWxpbmc8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9hc2lkZT5cblxuICAgICAgICA8IS0tIFJJR0hUIEZPTElPOiBBVVRIT1IgMiAtLT5cbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJmb2xpby1jYXJkIGF1dGhvcjIgaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9saW8taGVhZGVyXCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tdGFnXCI+QXV0aG9yIDIgJm1pZGRvdDsgUmVzcG9uZGluZyBFdmlkZW5jZTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tYXV0aG9yXCI+JHtjLmF1dGhvcjIuYXV0aG9yfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tam91cm5hbFwiPiR7Yy5hdXRob3IyLmpvdXJuYWx9ICgke2MuYXV0aG9yMi55ZWFyfSk8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtZXRob2QtcGlsbFwiPiR7Yy5hdXRob3IyLm1ldGhvZFRhZ308L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImFic3RyYWN0LWJvZHlcIj4ke3JlbmRlclNlZ21lbnRzKGMuYXV0aG9yMi5zZWdtZW50cyl9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLXN1YnpvbmVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdWJ6b25lLXRpdGxlXCI+QXV0aG9yIDIgRGF0YSBQb2ludHMgJHtcbiAgICAgICAgICAgICAgdGhpcy5waGFzZSA9PT0gJ2xpbmsnID8gJyhEcmFnIG9yIHRhcCB0byBzZWxlY3QpJyA6ICcnXG4gICAgICAgICAgICB9PC9kaXY+XG4gICAgICAgICAgICAke2MuZGF0YVBvaW50c1xuICAgICAgICAgICAgICAubWFwKChjaGlwKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgdXNlZCA9IEFycmF5LmZyb20odGhpcy5saW5rZWRNYXAudmFsdWVzKCkpLmluY2x1ZGVzKGNoaXAuaWQpO1xuICAgICAgICAgICAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5zZWxlY3RlZERhdGFJZCA9PT0gY2hpcC5pZDtcbiAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGRpdlxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cImRhdGEtY2hpcCAke3VzZWQgPyAndXNlZCcgOiAnJ30gJHtzZWxlY3RlZCA/ICdzZWxlY3RlZCcgOiAnJ31cIlxuICAgICAgICAgICAgICAgICAgICBkYXRhLWNoaXAtaWQ9XCIke2NoaXAuaWR9XCJcbiAgICAgICAgICAgICAgICAgICAgZHJhZ2dhYmxlPVwiJHt0aGlzLnBoYXNlID09PSAnbGluaycgJiYgIXVzZWQgPyAndHJ1ZScgOiAnZmFsc2UnfVwiXG4gICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGlwLWxhYmVsXCI+JHtjaGlwLmxhYmVsfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hpcC10ZXh0XCI+JHtjaGlwLnNob3J0VGV4dH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9zZWN0aW9uPlxuICAgICAgPC9tYWluPlxuICAgIGA7XG5cbiAgICBjb25zdCBkb2NrSHRtbCA9IHRoaXMucmVuZGVyQWN0aW9uRG9jayhjKTtcbiAgICBjb25zdCBvdmVybGF5SHRtbCA9IHRoaXMucmVuZGVyT3ZlcmxheShjKTtcblxuICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJ1xuICAgICAgICA/IG92ZXJsYXlIdG1sXG4gICAgICAgIDogYCR7aHVkSHRtbH0ke2JlbmNoSHRtbH0ke2RvY2tIdG1sfSR7b3ZlcmxheUh0bWx9YDtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnN5bmNDYW52YXNMaW5rcygpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWN0aW9uRG9jayhjOiBDYXNlRGF0YSk6IHN0cmluZyB7XG4gICAgY29uc3QgZmVlZGJhY2tIdG1sID0gYDxzcGFuIGNsYXNzPVwiZG9jay1mZWVkYmFjayAke3RoaXMubGFzdEZlZWRiYWNrR29vZCA/ICdnb29kJyA6ICcnfVwiPiR7dGhpcy5sYXN0RmVlZGJhY2t9PC9zcGFuPmA7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ21hcCcpIHtcbiAgICAgIGNvbnN0IHBpbGxzID0gW1xuICAgICAgICB7IGlkOiAnYTFfdGhlc2lzJywgbGFiZWw6ICdBMSBUaGVzaXMnLCBjbHM6ICdmb3VuZC10aGVzaXMnIH0sXG4gICAgICAgIHsgaWQ6ICdhMV9zY29wZScsIGxhYmVsOiAnQTEgU2NvcGUnLCBjbHM6ICdmb3VuZC1zY29wZScgfSxcbiAgICAgICAgeyBpZDogJ2EyX3RoZXNpcycsIGxhYmVsOiAnQTIgVGhlc2lzJywgY2xzOiAnZm91bmQtdGhlc2lzJyB9LFxuICAgICAgICB7IGlkOiAnYTJfc2NvcGUnLCBsYWJlbDogJ0EyIFNjb3BlJywgY2xzOiAnZm91bmQtc2NvcGUnIH0sXG4gICAgICBdO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJhY3Rpb24tZG9jayBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb2NrLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkb2NrLWN1ZVwiPlN0ZXAgMTogSGlnaGxpZ2h0IFRoZXNpcyAoQmx1ZSkgJmFtcDsgRXZpZGVuY2UgU2NvcGUgKFRlYWwpPC9zcGFuPlxuICAgICAgICAgICAgJHtmZWVkYmFja0h0bWx9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hcC1waWxsc1wiPlxuICAgICAgICAgICAgJHtwaWxsc1xuICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgIChwKSA9PlxuICAgICAgICAgICAgICAgICAgYDxzcGFuIGNsYXNzPVwibWFwLXBpbGwgJHt0aGlzLm1hcHBlZElkcy5oYXMocC5pZCkgPyBwLmNscyA6ICcnfVwiPiR7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMubWFwcGVkSWRzLmhhcyhwLmlkKSA/ICcmIzEwMDAzOyAnIDogJydcbiAgICAgICAgICAgICAgICAgIH0ke3AubGFiZWx9PC9zcGFuPmBcbiAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvc2VjdGlvbj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsaW5rJykge1xuICAgICAgY29uc3QgYWxsTGlua2VkID0gdGhpcy5saW5rZWRNYXAuc2l6ZSA+PSBjLmNsYWltU2xvdHMubGVuZ3RoO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJhY3Rpb24tZG9jayBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb2NrLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkb2NrLWN1ZVwiPlN0ZXAgMjogTGluayBBdXRob3IgMlx1MjAxOXMgRGF0YSBvbnRvIEF1dGhvciAxXHUyMDE5cyBDbGFpbXMgJmFtcDsgQ2FsaWJyYXRlIE92ZXJsYXA8L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG4gZW1lcmFsZFwiIGRhdGEtYWN0aW9uPVwibG9jay1saW5rc1wiICR7YWxsTGlua2VkID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICAgTG9jayBFdmlkZW5jZSBMaW5rc1xuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHtmZWVkYmFja0h0bWx9XG4gICAgICAgIDwvc2VjdGlvbj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdmaWx0ZXInKSB7XG4gICAgICBjb25zdCBleHRyZW1lVG90YWwgPSBjLmNhbmRpZGF0ZXMuZmlsdGVyKCh4KSA9PiB4LmlzRXh0cmVtZSkubGVuZ3RoO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJhY3Rpb24tZG9jayBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkb2NrLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkb2NrLWN1ZVwiPlN0ZXAgMzogRGlzY2FyZCBBbGwgJHtleHRyZW1lVG90YWx9IEV4dHJlbWUgLyBCZXlvbmQtdGhlLVRleHQgQ2FyZHM8L3NwYW4+XG4gICAgICAgICAgICAke2ZlZWRiYWNrSHRtbH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmlsdGVyLWxheW91dFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhbmRpZGF0ZS1ncmlkXCI+XG4gICAgICAgICAgICAgICR7Yy5jYW5kaWRhdGVzXG4gICAgICAgICAgICAgICAgLm1hcCgoY2FyZCkgPT4ge1xuICAgICAgICAgICAgICAgICAgY29uc3QgZGlzY2FyZGVkID0gdGhpcy5kaXNjYXJkZWRJZHMuaGFzKGNhcmQuaWQpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgICAgPGRpdlxuICAgICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiY2FuZC1jYXJkICR7ZGlzY2FyZGVkID8gJ2Rpc2NhcmRlZCcgOiAnJ31cIlxuICAgICAgICAgICAgICAgICAgICAgIGRhdGEtY2FuZC1pZD1cIiR7Y2FyZC5pZH1cIlxuICAgICAgICAgICAgICAgICAgICAgIGRyYWdnYWJsZT1cIiR7ZGlzY2FyZGVkID8gJ2ZhbHNlJyA6ICd0cnVlJ31cIlxuICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhbmQtdGV4dFwiPiR7Y2FyZC50ZXh0fTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYW5kLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgICAgICAgICAgICAgIGRpc2NhcmRlZFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgID8gJzxzcGFuIHN0eWxlPVwiZm9udC1mYW1pbHk6U3BhY2VNb25vLG1vbm9zcGFjZTtmb250LXNpemU6MTBweDtjb2xvcjojOGIyNjM1O1wiPlJFSkVDVEVEPC9zcGFuPidcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA6IGA8YnV0dG9uIGNsYXNzPVwicmVqZWN0LW1pbmktYnRuXCIgZGF0YS1yZWplY3QtaWQ9XCIke2NhcmQuaWR9XCI+UmVqZWN0ICZyYXJyOzwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVqZWN0LXRyYXlcIiBkYXRhLWRyb3A9XCJyZWplY3QtdHJheVwiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3JlamVjdF9zdGFtcC5wbmdcIiBhbHQ9XCJCZXlvbmQgdGhlIFRleHQgUmVqZWN0IFN0YW1wXCIgLz5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlamVjdC10cmF5LXRpdGxlXCI+QmV5b25kIHRoZSBUZXh0IC8gUmVqZWN0PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWplY3QtdHJheS1jb3VudFwiPiR7dGhpcy5kaXNjYXJkZWRJZHMuc2l6ZX0gLyAke2V4dHJlbWVUb3RhbH0gRGlzY2FyZGVkPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9zZWN0aW9uPlxuICAgICAgYDtcbiAgICB9XG5cbiAgICBjb25zdCBncm91bmRlZCA9IGMuY2FuZGlkYXRlcy5maW5kKCh4KSA9PiAheC5pc0V4dHJlbWUpO1xuICAgIHJldHVybiBgXG4gICAgICA8c2VjdGlvbiBjbGFzcz1cImFjdGlvbi1kb2NrIGludGVyYWN0aXZlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkb2NrLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZG9jay1jdWVcIj5TdGVwIDQ6IFNuYXAgdGhlIEV4YWN0IFJlbGF0aW9uc2hpcCBCcmlkZ2UgJmFtcDsgU3RhbXAgUnVsaW5nPC9zcGFuPlxuICAgICAgICAgICR7ZmVlZGJhY2tIdG1sfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHtcbiAgICAgICAgICBncm91bmRlZFxuICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNhbmQtY2FyZCBncm91bmRlZC13aW5cIiBzdHlsZT1cImN1cnNvcjpkZWZhdWx0O1wiPjxkaXYgY2xhc3M9XCJjYW5kLXRleHRcIj48c3Ryb25nPkdyb3VuZGVkIFJlc3BvbnNlOjwvc3Ryb25nPiAke2dyb3VuZGVkLnRleHR9PC9kaXY+PC9kaXY+YFxuICAgICAgICAgICAgOiAnJ1xuICAgICAgICB9XG4gICAgICA8L3NlY3Rpb24+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyT3ZlcmxheShjOiBDYXNlRGF0YSk6IHN0cmluZyB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwib3ZlcmxheS1iYWNrZHJvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb2xpb1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWhlcm9cIj5cbiAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9icmlkZ2Vfc2VhbC5wbmdcIiBhbHQ9XCJQZWVyIFJldmlldyBCcmlkZ2UgU2VhbFwiIGNsYXNzPVwidGl0bGUtc2VhbFwiIC8+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiPkNyb3NzLVRleHQgU2Nob2xhcmx5IEJlbmNoICZtaWRkb3Q7IDUgUGFpcmVkIENhc2VzPC9kaXY+XG4gICAgICAgICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaDFcIj5QZWVyIFJldmlldyBCcmlkZ2U8L2gxPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3ViXCI+XG4gICAgICAgICAgICAgICAgICBUd28gc2Nob2xhcmx5IGFic3RyYWN0cyBzaXQgZmFjZSB0byBmYWNlIG9uIHlvdXIgZWRpdG9yaWFsIGRlc2suIE1hcCBlYWNoIGF1dGhvclx1MjAxOXMgdGhlc2lzIGFuZCBldmlkZW5jZSBzY29wZSwgdGVzdCBtZXRob2RvbG9neSBjbGFzaGVzLCBkaXNjYXJkIGJleW9uZC10aGUtdGV4dCBjbGFpbXMsIGFuZCBzbmFwIHRoZSBleGFjdCByZWxhdGlvbnNoaXAgYnJpZGdlLlxuICAgICAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zdGVwc1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3RlcC1jYXJkXCI+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz4xLiBNYXAgVGhlc2lzICZhbXA7IFNjb3BlPC9zdHJvbmc+XG4gICAgICAgICAgICAgICAgQ2xpY2sgZWFjaCBhdXRob3JcdTIwMTlzIG1haW4gY2xhaW0gYW5kIGV2aWRlbmNlIHNjb3BlIGRpcmVjdGx5IGluIHRoZSBhYnN0cmFjdHMuXG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3RlcC1jYXJkXCI+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz4yLiBMaW5rICZhbXA7IENhbGlicmF0ZTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIENvbm5lY3QgQXV0aG9yIDJcdTIwMTlzIGZpbmRpbmdzIHRvIEF1dGhvciAxXHUyMDE5cyBjbGFpbXMgYW5kIGFkanVzdCBmb3IgbWV0aG9kb2xvZ3kgY2xhc2hlcy5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zdGVwLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8c3Ryb25nPjMuIFJlamVjdCBFeHRyZW1lczwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIERyYWcgb3Igc3RhbXAgb3V0IGJleW9uZC10aGUtdGV4dCBkaXN0cmFjdG9ycyBpbnRvIHRoZSBSZWplY3QgVHJheS5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zdGVwLWNhcmRcIj5cbiAgICAgICAgICAgICAgICA8c3Ryb25nPjQuIEJyaWRnZSAmYW1wOyBSZWJ1dHRhbDwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIFNuYXAgdGhlIGV4YWN0IGJyaWRnZSBhbmQgZGVmZW5kIHlvdXIgcnVsaW5nIGFnYWluc3QgUmV2aWV3ZXIgM1x1MjAxOXMgdGltZWQgY2hhbGxlbmdlLlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1mYW1pbHk6U3BhY2VNb25vLG1vbm9zcGFjZTtmb250LXNpemU6MTJweDtjb2xvcjojNTQ1ZDY2O1wiPlxuICAgICAgICAgICAgICAgIEJlc3QgU2NvcmU6ICR7dGhpcy5iZXN0U2NvcmV9ICZtaWRkb3Q7IENhc2VzIENsZWFyZWQ6ICR7dGhpcy5zYXZlZFByb2dyZXNzLmNhc2VzQ29tcGxldGVkLmxlbmd0aH0vJHtDQVNFUy5sZW5ndGh9XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG5cIiBkYXRhLWFjdGlvbj1cInN0YXJ0LWdhbWVcIj5PcGVuIEVkaXRvcmlhbCBCZW5jaDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAncmVidXR0YWwnKSB7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwib3ZlcmxheS1iYWNrZHJvcFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb2xpb1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlYnV0dGFsLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3Jldmlld2VyX2JhZGdlLnBuZ1wiIGFsdD1cIlJldmlld2VyIDNcIiBjbGFzcz1cInJlYnV0dGFsLW93bFwiIC8+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiPlRpbWVkIFJlYnV0dGFsIFJvdW5kPC9kaXY+XG4gICAgICAgICAgICAgICAgPGgyIHN0eWxlPVwiZm9udC1zaXplOjIycHg7bGluZS1oZWlnaHQ6MS4xNTtcIj5SZXZpZXdlciAzIENoYWxsZW5nZXMgWW91ciBMaW5rITwvaDI+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVidXR0YWwtdGltZXIgJHt0aGlzLnJlYnV0dGFsVGltZXIgPD0gNiA/ICd1cmdlbnQnIDogJyd9XCI+JHtNYXRoLmNlaWwoXG4gICAgICAgICAgICAgICAgdGhpcy5yZWJ1dHRhbFRpbWVyXG4gICAgICAgICAgICAgICl9czwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVidXR0YWwtcHJvbXB0XCI+JHtjLnJlYnV0dGFsLnByb21wdH08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZWJ1dHRhbC1vcHRpb25zXCI+XG4gICAgICAgICAgICAgICR7Yy5yZWJ1dHRhbC5vcHRpb25zXG4gICAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAgIChvcHQsIGlkeCkgPT4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInJlYnV0dGFsLW9wdC1idG5cIiBkYXRhLXJlYnV0dGFsLWlkPVwiJHtvcHQuaWR9XCI+XG4gICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+WyR7aWR4ICsgMX1dPC9zdHJvbmc+ICR7b3B0LnRleHR9XG4gICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICBgXG4gICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc3VtbWFyeScpIHtcbiAgICAgIGNvbnN0IGJyaWRnZUluZm8gPSBCUklER0VfTEFCRUxTW2MuY29ycmVjdEJyaWRnZV07XG4gICAgICBjb25zdCBoYXNOZXh0ID0gdGhpcy5jYXNlSW5kZXggKyAxIDwgQ0FTRVMubGVuZ3RoO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm92ZXJsYXktYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9saW9cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1oZXJvXCI+XG4gICAgICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvYnJpZGdlX3NlYWwucG5nXCIgYWx0PVwiU2VhbGVkIFJ1bGluZ1wiIGNsYXNzPVwidGl0bGUtc2VhbFwiIHN0eWxlPVwid2lkdGg6NzJweDtoZWlnaHQ6NzJweDtcIiAvPlxuICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5DYXNlICR7Yy5udW1iZXJ9IFJ1bGluZyBQdWJsaXNoZWQ8L2Rpdj5cbiAgICAgICAgICAgICAgICA8aDIgc3R5bGU9XCJmb250LXNpemU6MjRweDtsaW5lLWhlaWdodDoxLjE1O1wiPiR7YnJpZGdlSW5mby50aXRsZX08L2gyPlxuICAgICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjojNTQ1ZDY2O21hcmdpbi10b3A6M3B4O1wiPiR7dGhpcy5sYXN0UmVidXR0YWxSZXN1bHR9PC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1jYWxsb3V0XCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+V2h5IHRoaXMgYnJpZGdlIGZpdHMgc3RyaWN0bHkgYmFzZWQgb24gQXV0aG9yIDJcdTIwMTlzIGZpbmRpbmdzOjwvc3Ryb25nPjxiciAvPlxuICAgICAgICAgICAgICAke2MuYnJpZGdlRXhwbGFuYXRpb259XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRzXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtYm94XCI+PHNwYW4+Q2FzZSBQb2ludHM8L3NwYW4+PHN0cm9uZz4rJHt0aGlzLmxhc3RDYXNlU2NvcmV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtYm94XCI+PHNwYW4+VG90YWwgU2NvcmU8L3NwYW4+PHN0cm9uZz4ke3RoaXMuc2NvcmV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXQtYm94XCI+PHNwYW4+QWNjdXJhY3k8L3NwYW4+PHN0cm9uZz4ke3RoaXMuZ2V0QWNjdXJhY3koKX0lPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTpTcGFjZU1vbm8sbW9ub3NwYWNlO2ZvbnQtc2l6ZToxMXB4O2NvbG9yOiM1NDVkNjY7XCI+XG4gICAgICAgICAgICAgICAgQ3JlZGliaWxpdHkgU2VhbHMgUmVtYWluaW5nOiAke3RoaXMubGl2ZXN9LyR7dGhpcy5tYXhMaXZlc31cbiAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG4gZW1lcmFsZFwiIGRhdGEtYWN0aW9uPVwibmV4dC1jYXNlXCI+XG4gICAgICAgICAgICAgICAgJHtoYXNOZXh0ID8gYE5leHQgQ2FzZSAoJHt0aGlzLmNhc2VJbmRleCArIDJ9LyR7Q0FTRVMubGVuZ3RofSlgIDogJ1ZpZXcgRWRpdG9yaWFsIEhvbm9ycyd9XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3QgaXNXaW4gPSB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm92ZXJsYXktYmFja2Ryb3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9saW9cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1oZXJvXCI+XG4gICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtcbiAgICAgICAgICAgICAgICBpc1dpbiA/ICdhc3NldHMvc3ByaXRlcy9icmlkZ2Vfc2VhbC5wbmcnIDogJ2Fzc2V0cy9zcHJpdGVzL3Jldmlld2VyX2JhZGdlLnBuZydcbiAgICAgICAgICAgICAgfVwiIGFsdD1cIkZpbmFsIEVkaXRvcmlhbCBFbWJsZW1cIiBjbGFzcz1cInRpdGxlLXNlYWxcIiAvPlxuICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj4ke2lzV2luID8gJ0lzc3VlIFZvbHVtZSBDb21wbGV0ZScgOiAnRWRpdG9yaWFsIEJlbmNoIENsb3NlZCd9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGgyIHN0eWxlPVwiZm9udC1zaXplOjI4cHg7bGluZS1oZWlnaHQ6MS4xMjtcIj5cbiAgICAgICAgICAgICAgICAgICR7aXNXaW4gPyAnU2VuaW9yIFBlZXItUmV2aWV3IEVkaXRvciEnIDogJ0NyZWRpYmlsaXR5IERlcGxldGVkJ31cbiAgICAgICAgICAgICAgICA8L2gyPlxuICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3ViXCI+XG4gICAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgICBpc1dpblxuICAgICAgICAgICAgICAgICAgICAgID8gJ1lvdSBzeW50aGVzaXplZCBhbGwgNSBwYWlyZWQgc2Nob2xhcmx5IGFic3RyYWN0cywgbmF2aWdhdGVkIG1ldGhvZG9sb2d5IGNsYXNoZXMsIGFuZCBkZWZlbmRlZCB5b3VyIHJ1bGluZ3MgYWdhaW5zdCBSZXZpZXdlciAzLidcbiAgICAgICAgICAgICAgICAgICAgICA6ICdSZXZpZXdlciAzIG92ZXJ0dXJuZWQgeW91ciBmaW5hbCBjcmVkaWJpbGl0eSBzZWFsLiBSZXNldCB0aGUgYmVuY2ggdG8gc2hhcnBlbiB5b3VyIGNyb3NzLXRleHQgcHJlY2lzaW9uLidcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICA8L3A+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0c1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWJveFwiPjxzcGFuPkZpbmFsIFNjb3JlPC9zcGFuPjxzdHJvbmc+JHt0aGlzLnNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWJveFwiPjxzcGFuPkJlc3QgU2NvcmU8L3NwYW4+PHN0cm9uZz4ke3RoaXMuYmVzdFNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0LWJveFwiPjxzcGFuPkFjY3VyYWN5PC9zcGFuPjxzdHJvbmc+JHt0aGlzLmdldEFjY3VyYWN5KCl9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1mYW1pbHk6U3BhY2VNb25vLG1vbm9zcGFjZTtmb250LXNpemU6MTFweDtjb2xvcjojNTQ1ZDY2O1wiPlxuICAgICAgICAgICAgICAgIENhc2VzIFJldmlld2VkOiAke3RoaXMuY2FzZUluZGV4ICsgKGlzV2luID8gMSA6IDApfS8ke0NBU0VTLmxlbmd0aH1cbiAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG5cIiBkYXRhLWFjdGlvbj1cInJlc3RhcnQtZ2FtZVwiPlBsYXkgQWdhaW48L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgcmV0dXJuICcnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFByaW1hcnkgYWN0aW9uIGJ1dHRvbnNcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJzdGFydC1nYW1lXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJyZXN0YXJ0LWdhbWVcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cIm5leHQtY2FzZVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWR2YW5jZUZyb21TdW1tYXJ5KCk7XG4gICAgfSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwibXV0ZVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdG4oKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJsb2NrLWxpbmtzXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5sb2NrRXZpZGVuY2VMaW5rcygpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cInN0YW1wLXJ1bGluZ1wiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3VibWl0QnJpZGdlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBQaGFzZSAxOiBBYnN0cmFjdCBjbGlja2FibGUgc3BhbnNcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtc2VnLWlkXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3Qgc2VnSWQgPSBlbC5kYXRhc2V0LnNlZ0lkIHx8ICcnO1xuICAgICAgICBjb25zdCByb2xlID0gZWwuZGF0YXNldC5zZWdSb2xlIHx8ICduZXV0cmFsJztcbiAgICAgICAgdGhpcy5oYW5kbGVTZWdtZW50Q2xpY2soc2VnSWQsIHJvbGUsIGVsKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gUGhhc2UgMjogRGF0YSBjaGlwcyAoZHJhZyArIHRhcCkgJiBDbGFpbSBzbG90cyAoZHJvcCArIHRhcClcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtY2hpcC1pZF0nKS5mb3JFYWNoKChjaGlwRWwpID0+IHtcbiAgICAgIGNvbnN0IGNoaXBJZCA9IGNoaXBFbC5kYXRhc2V0LmNoaXBJZCB8fCAnJztcbiAgICAgIGNoaXBFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0RGF0YUNoaXAoY2hpcElkKSk7XG4gICAgICBjaGlwRWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ3N0YXJ0JywgKGUpID0+IHtcbiAgICAgICAgZS5kYXRhVHJhbnNmZXI/LnNldERhdGEoJ3RleHQvcGxhaW4nLCBgY2hpcDoke2NoaXBJZH1gKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZERhdGFJZCA9IGNoaXBJZDtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWNsYWltLWlkXScpLmZvckVhY2goKHNsb3RFbCkgPT4ge1xuICAgICAgY29uc3QgY2xhaW1JZCA9IHNsb3RFbC5kYXRhc2V0LmNsYWltSWQgfHwgJyc7XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkRGF0YUlkKSB7XG4gICAgICAgICAgdGhpcy50cnlMaW5rRGF0YVRvQ2xhaW0odGhpcy5zZWxlY3RlZERhdGFJZCwgY2xhaW1JZCwgc2xvdEVsKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xpbmsnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdkcmFnLW92ZXInKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2xlYXZlJywgKCkgPT4gc2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpKTtcbiAgICAgIHNsb3RFbC5hZGRFdmVudExpc3RlbmVyKCdkcm9wJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LnJlbW92ZSgnZHJhZy1vdmVyJyk7XG4gICAgICAgIGNvbnN0IHBheWxvYWQgPSBlLmRhdGFUcmFuc2Zlcj8uZ2V0RGF0YSgndGV4dC9wbGFpbicpIHx8ICcnO1xuICAgICAgICBjb25zdCBkYXRhSWQgPSBwYXlsb2FkLnN0YXJ0c1dpdGgoJ2NoaXA6JykgPyBwYXlsb2FkLnNsaWNlKDUpIDogdGhpcy5zZWxlY3RlZERhdGFJZDtcbiAgICAgICAgaWYgKGRhdGFJZCkgdGhpcy50cnlMaW5rRGF0YVRvQ2xhaW0oZGF0YUlkLCBjbGFpbUlkLCBzbG90RWwpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBFdmlkZW5jZSBvdmVybGFwIHNsaWRlclxuICAgIGNvbnN0IHNsaWRlciA9IHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3I8SFRNTElucHV0RWxlbWVudD4oJ1tkYXRhLWFjdGlvbj1cInNsaWRlclwiXScpO1xuICAgIHNsaWRlcj8uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZVNsaWRlcklucHV0KE51bWJlcihzbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIC8vIFBoYXNlIDM6IENhbmRpZGF0ZSBjYXJkcyAmIFJlamVjdCB0cmF5XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWNhbmQtaWRdJykuZm9yRWFjaCgoY2FyZEVsKSA9PiB7XG4gICAgICBjb25zdCBjYXJkSWQgPSBjYXJkRWwuZGF0YXNldC5jYW5kSWQgfHwgJyc7XG4gICAgICBjYXJkRWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ3N0YXJ0JywgKGUpID0+IHtcbiAgICAgICAgZS5kYXRhVHJhbnNmZXI/LnNldERhdGEoJ3RleHQvcGxhaW4nLCBgY2FuZDoke2NhcmRJZH1gKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXJlamVjdC1pZF0nKS5mb3JFYWNoKChidG5FbCkgPT4ge1xuICAgICAgYnRuRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBjb25zdCBjYXJkSWQgPSBidG5FbC5kYXRhc2V0LnJlamVjdElkIHx8ICcnO1xuICAgICAgICB0aGlzLmRpc2NhcmRDYW5kaWRhdGUoY2FyZElkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgdHJheUVsID0gdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJ1tkYXRhLWRyb3A9XCJyZWplY3QtdHJheVwiXScpO1xuICAgIHRyYXlFbD8uYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdHJheUVsLmNsYXNzTGlzdC5hZGQoJ2RyYWctb3ZlcicpO1xuICAgIH0pO1xuICAgIHRyYXlFbD8uYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2xlYXZlJywgKCkgPT4gdHJheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpKTtcbiAgICB0cmF5RWw/LmFkZEV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdHJheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWctb3ZlcicpO1xuICAgICAgY29uc3QgcGF5bG9hZCA9IGUuZGF0YVRyYW5zZmVyPy5nZXREYXRhKCd0ZXh0L3BsYWluJykgfHwgJyc7XG4gICAgICBpZiAocGF5bG9hZC5zdGFydHNXaXRoKCdjYW5kOicpKSB7XG4gICAgICAgIHRoaXMuZGlzY2FyZENhbmRpZGF0ZShwYXlsb2FkLnNsaWNlKDUpKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFBoYXNlIDQ6IFJlbGF0aW9uc2hpcCBCcmlkZ2UgYnV0dG9uc1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1icmlkZ2VdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGIgPSBidG4uZGF0YXNldC5icmlkZ2UgYXMgQnJpZGdlVHlwZSB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKGIpIHRoaXMuc2VsZWN0QnJpZGdlKGIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBQaGFzZSA1OiBSZWJ1dHRhbCBvcHRpb25zXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXJlYnV0dGFsLWlkXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LnJlYnV0dGFsSWQgfHwgJyc7XG4gICAgICAgIHRoaXMuYW5zd2VyUmVidXR0YWwoaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMub25LZXlEb3duQm91bmQpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTY2hvbGFyQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENhbnZhc0JlbmNoIH0gZnJvbSAnLi9jYW52YXNCZW5jaCc7XG5pbXBvcnQgeyBHYW1lQ29udHJvbGxlciB9IGZyb20gJy4vZ2FtZUNvbnRyb2xsZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JlbmNoLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgbGlua0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaW5rLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKCFjYW52YXMgfHwgIXVpUm9vdCkge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjYmVuY2gtY2FudmFzIG9yICN1aS1yb290Jyk7XG4gIH1cblxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgU2Nob2xhckF1ZGlvKCk7XG4gIGNvbnN0IGJlbmNoID0gbmV3IENhbnZhc0JlbmNoKGNhbnZhcywgbGlua0NhbnZhcyk7XG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgR2FtZUNvbnRyb2xsZXIodWlSb290LCBiZW5jaCwgYXVkaW8pO1xuXG4gIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleWJvYXJkIGdlc3R1cmVcbiAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICBhdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBBbmltYXRpb24gbG9vcFxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGxldCByYWZJZCA9IDA7XG5cbiAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIGxhc3RUcykgLyAxMDAwKSk7XG4gICAgbGFzdFRzID0gbm93O1xuICAgIGNvbnRyb2xsZXIuc3RlcChkdCk7XG4gICAgcmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH07XG4gIHJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5nZXRQdWJsaWNTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBjb250cm9sbGVyLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjb250cm9sbGVyLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBjb250cm9sbGVyLnJlc3VtZSgpO1xuICAgIH0sXG4gICAgc3RhcnRDYXNlKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGNvbnRyb2xsZXIuc3RhcnRDYXNlKGluZGV4KTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgKCkgPT4ge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHJhZklkKTtcbiAgICBjb250cm9sbGVyLmRpc3Bvc2UoKTtcbiAgICBiZW5jaC5kaXNwb3NlKCk7XG4gICAgYXVkaW8uZGlzcG9zZSgpO1xuICB9KTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICAgIGJvb3RzdHJhcCgpO1xuICB9KTtcbn0gZWxzZSB7XG4gIGJvb3RzdHJhcCgpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pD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
