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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "clause_cartographer_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/bgm_drafting.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const next = this.audio.toggleMute();
      if (!next && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
      return next;
    }
    withSfxContext(fn) {
      if (this.audio.isMuted()) return;
      this.audio.unlock();
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest) return;
      fn(ctx, dest, ctx.currentTime);
    }
    playClick() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.055);
      });
    }
    playDetach() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.08);
      });
    }
    playSnap() {
      this.withSfxContext((ctx, dest, now) => {
        const notes = [523.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 0 ? "triangle" : "sine";
          const t = now + idx * 0.032;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.16 / (idx * 0.4 + 1), t + 0.012);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.26);
        });
      });
    }
    playError() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.16);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.19);
      });
    }
    playRepair() {
      this.withSfxContext((ctx, dest, now) => {
        const freqs = [440, 554.37, 659.25, 880];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const t = now + i * 0.045;
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.14, t + 0.012);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.36);
        });
      });
    }
    playStamp() {
      this.withSfxContext((ctx, dest, now) => {
        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(150, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        subGain.gain.setValueAtTime(0.42, now);
        subGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
        sub.connect(subGain);
        subGain.connect(dest);
        sub.start(now);
        sub.stop(now + 0.24);
        const bufferSize = Math.floor(ctx.sampleRate * 0.07);
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(950, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(dest);
        noise.start(now);
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          const t = now + 0.06 + i * 0.025;
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.58);
        });
      });
    }
    playVictory() {
      this.withSfxContext((ctx, dest, now) => {
        const arp = [392, 493.88, 587.33, 783.99, 987.77];
        arp.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          const t = now + idx * 0.075;
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.65);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.68);
        });
      });
    }
  };

  // src/canvasRenderer.ts
  var DraftingCanvasRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    screen = "title";
    phase = "strip";
    trussLinks = [];
    shockwaves = [];
    particles = [];
    shakeTime = 0;
    shakeMagnitude = 0;
    stamp = {
      active: false,
      label: "DECODED",
      sublabel: "VERIFIED // ARCHIVE",
      elapsed: 0,
      x: 0,
      y: 0,
      angle: -0.14
    };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for drafting canvas.");
      }
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth || 1280;
      this.height = window.innerHeight || 720;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setMode(screen, phase) {
      this.screen = screen;
      this.phase = phase;
      if (phase !== "verified") {
        this.stamp.active = false;
      }
    }
    setTrussLinks(links) {
      this.trussLinks = links;
    }
    spawnSnapFlash(x, y, color = "#10b981") {
      this.shockwaves.push({
        x,
        y,
        radius: 12,
        maxRadius: 95,
        alpha: 0.9,
        color
      });
      for (let i = 0; i < 14; i++) {
        const ang = Math.PI * 2 * i / 14 + (Math.random() - 0.5) * 0.3;
        const spd = 70 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2.5 + Math.random() * 3,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          color
        });
      }
    }
    triggerStamp(label, sublabel) {
      this.stamp = {
        active: true,
        label,
        sublabel,
        elapsed: 0,
        x: this.width * 0.78,
        y: this.height * 0.46,
        angle: -0.15
      };
      this.shakeTime = 0.22;
      this.shakeMagnitude = 6;
      this.spawnSnapFlash(this.stamp.x, this.stamp.y, "#34d399");
      for (let i = 0; i < 24; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 210;
        this.particles.push({
          x: this.stamp.x,
          y: this.stamp.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2 + Math.random() * 3.5,
          alpha: 0.95,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          color: i % 3 === 0 ? "#fbbf24" : "#34d399"
        });
      }
    }
    update(dt) {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      this.time += safeDt;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - safeDt);
      }
      if (this.stamp.active) {
        this.stamp.elapsed += safeDt;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, safeDt * 9);
        sw.alpha -= safeDt * 1.9;
        if (sw.alpha <= 0.02) {
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += safeDt;
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      if (this.shakeTime > 0) {
        const intensity = this.shakeTime / 0.22 * this.shakeMagnitude;
        const ox = (Math.random() - 0.5) * intensity * 2;
        const oy = (Math.random() - 0.5) * intensity * 2;
        ctx.translate(ox, oy);
      }
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      bgGrad.addColorStop(0, "#132238");
      bgGrad.addColorStop(0.55, "#0d1727");
      bgGrad.addColorStop(1, "#070d17");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      this.drawBlueprintGrid(ctx, w, h);
      this.drawDraftingDecor(ctx, w, h);
      if (this.screen === "title" || this.screen === "gameover") {
        this.drawAmbientTitleTruss(ctx, w, h);
      }
      if (this.screen === "playing" && this.trussLinks.length > 0) {
        this.drawActiveTrussLinks(ctx);
      }
      for (const sw of this.shockwaves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawBlueprintGrid(ctx, w, h) {
      const minor = 32;
      const major = 128;
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
      ctx.beginPath();
      for (let x = 0; x <= w; x += minor) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += minor) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.13)";
      ctx.beginPath();
      for (let x = 0; x <= w; x += major) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += major) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      ctx.fillStyle = "rgba(148, 197, 255, 0.22)";
      ctx.font = '10px "Space Mono", monospace';
      const cols = Math.ceil(w / major);
      for (let c = 1; c < cols; c++) {
        ctx.fillText(`X${c}`, c * major + 4, h - 8);
      }
      const rows = Math.ceil(h / major);
      for (let r = 1; r < rows; r++) {
        ctx.fillText(`Y${r}`, 6, r * major - 4);
      }
    }
    drawDraftingDecor(ctx, w, h) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.09)";
      ctx.lineWidth = 1;
      const cx = w * 0.88;
      const cy = h * 0.16;
      const r = Math.min(w, h) * 0.22;
      ctx.beginPath();
      ctx.arc(cx, cy, r, this.time * 0.06, this.time * 0.06 + Math.PI * 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.setLineDash([4, 6]);
      ctx.arc(cx, cy, r * 0.72, -this.time * 0.09, -this.time * 0.09 + Math.PI * 1.6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const sweepY = this.time * 42 % (h + 160) - 80;
      const grad = ctx.createLinearGradient(0, sweepY - 36, 0, sweepY + 36);
      grad.addColorStop(0, "rgba(56, 189, 248, 0)");
      grad.addColorStop(0.5, this.phase === "repair" ? "rgba(251, 113, 133, 0.06)" : "rgba(56, 189, 248, 0.065)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, sweepY - 36, w, 72);
    }
    drawAmbientTitleTruss(ctx, w, h) {
      const nodes = [
        { x: w * 0.12, y: h * 0.28, color: "#f59e0b", label: "PARTICIPIAL" },
        { x: w * 0.16, y: h * 0.72, color: "#a78bfa", label: "ABSOLUTE" },
        { x: w * 0.5, y: h * 0.16, color: "#10b981", label: "CORE SPINE" },
        { x: w * 0.86, y: h * 0.3, color: "#fb7185", label: "APPOSITIVE" },
        { x: w * 0.84, y: h * 0.74, color: "#38bdf8", label: "SUBORDINATE" }
      ];
      const animated = nodes.map((n, i) => ({
        ...n,
        x: n.x + Math.sin(this.time * 0.7 + i * 1.4) * 14,
        y: n.y + Math.cos(this.time * 0.6 + i * 1.1) * 10
      }));
      ctx.save();
      const pairs = [
        [0, 2],
        [1, 2],
        [2, 3],
        [2, 4],
        [0, 1],
        [3, 4]
      ];
      for (const [aIdx, bIdx] of pairs) {
        const a = animated[aIdx];
        const b = animated[bIdx];
        ctx.strokeStyle = "rgba(148, 197, 255, 0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        const t = (this.time * 0.28 + aIdx * 0.21) % 1;
        const bx = a.x + (b.x - a.x) * t;
        const by = a.y + (b.y - a.y) * t;
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      for (const n of animated) {
        ctx.fillStyle = "rgba(12, 21, 36, 0.9)";
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = n.color;
        ctx.globalAlpha = 0.7;
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.fillText(n.label, n.x + 12, n.y + 4);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    drawActiveTrussLinks(ctx) {
      ctx.save();
      for (let i = 0; i < this.trussLinks.length; i++) {
        const link = this.trussLinks[i];
        const midY = (link.y1 + link.y2) * 0.5;
        ctx.strokeStyle = link.color;
        ctx.lineWidth = link.active ? 2.2 : 1.4;
        ctx.globalAlpha = link.active ? 0.85 : 0.42;
        if (link.dashed) {
          ctx.setLineDash([6, 5]);
          ctx.lineDashOffset = -this.time * 28;
        } else {
          ctx.setLineDash([]);
        }
        ctx.beginPath();
        ctx.moveTo(link.x1, link.y1);
        ctx.bezierCurveTo(link.x1, midY, link.x2, midY, link.x2, link.y2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = link.color;
        ctx.beginPath();
        ctx.arc(link.x1, link.y1, 3.5, 0, Math.PI * 2);
        ctx.arc(link.x2, link.y2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawGlowingStamp(ctx) {
      const t = this.stamp.elapsed;
      const slam = Math.min(1, t / 0.16);
      const eased = 1 - Math.pow(1 - slam, 3);
      const scale = 2.1 - 1.1 * eased;
      const alpha = Math.min(1, t / 0.08);
      ctx.save();
      ctx.translate(this.stamp.x, this.stamp.y);
      ctx.rotate(this.stamp.angle);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha * 0.94;
      ctx.shadowColor = "rgba(16, 185, 129, 0.75)";
      ctx.shadowBlur = 22;
      const w = 220;
      const h = 84;
      ctx.fillStyle = "rgba(6, 44, 34, 0.84)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 4;
      this.roundRect(ctx, -w / 2, -h / 2, w, h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(110, 231, 183, 0.7)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 6);
      ctx.stroke();
      ctx.fillStyle = "#6ee7b7";
      ctx.font = '700 30px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.stamp.label, 0, -8);
      ctx.fillStyle = "#a7f3d0";
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillText(this.stamp.sublabel, 0, 20);
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/data/levels.ts
  var LEVELS = [
    {
      id: "maritime-ledger",
      index: 0,
      title: "The Maritime Ledger",
      sourceMeta: "ARCHIVE 01 // 1847 CUSTOMS CHRONICLE",
      skeletonPreview: "The weathered ledgers reveal a clandestine trade route.",
      segments: [
        {
          id: "l1-s1",
          type: "spine",
          text: "The weathered ledgers,"
        },
        {
          id: "l1-m1",
          type: "appositive",
          text: "a seven-volume chronicle of East India spice tariffs and coastal tolls,",
          shortLabel: "APPOSITIVE",
          hint: 'Renames "The weathered ledgers" as a seven-volume chronicle.'
        },
        {
          id: "l1-m2",
          type: "participial",
          text: "discovered beneath the floorboards of the abandoned customs house,",
          shortLabel: "PARTICIPIAL",
          hint: 'Begins with the past participle "discovered" to modify "ledgers".'
        },
        {
          id: "l1-m3",
          type: "absolute",
          text: "their crimson wax seals still intact after a century,",
          shortLabel: "ABSOLUTE",
          hint: 'Noun ("their crimson wax seals") + modifier describing the whole scene.'
        },
        {
          id: "l1-s2",
          type: "spine",
          text: "{repair} a clandestine trade route",
          repair: {
            id: "l1-r1",
            wrongText: "reveals",
            correctText: "reveal",
            options: ["reveals", "reveal", "has revealed"],
            prompt: 'Match the verb to the distant Core Subject ("The weathered ledgers"):',
            ruleExplanation: 'Long-span Subject-Verb Agreement: Plural subject "The weathered ledgers" requires plural verb "reveal" across 26 intervening words.'
          }
        },
        {
          id: "l1-m4",
          type: "subordinate",
          text: "that the admiralty had officially denied.",
          shortLabel: "SUBORDINATE",
          hint: 'Dependent relative clause introduced by "that" with subject "the admiralty".'
        }
      ],
      paraphrases: [
        {
          id: "l1-p1",
          text: "Old customs ledgers found with unbroken seals prove that a secret trade route existed despite the navy\u2019s official denials.",
          isCorrect: true,
          feedback: "Exact match: preserves the core claim, the unbroken seals, and the admiralty\u2019s denial."
        },
        {
          id: "l1-p2",
          text: "The admiralty discovered seven hidden spice ledgers and used them to shut down coastal tolls for a century.",
          isCorrect: false,
          feedback: "Misattributes the action: the admiralty denied the route rather than discovering the ledgers."
        },
        {
          id: "l1-p3",
          text: "Because their wax seals were broken, the customs ledgers could not confirm any secret spice tariffs.",
          isCorrect: false,
          feedback: "Contradicts the absolute phrase: the seals were intact, and the ledgers do reveal the route."
        }
      ]
    },
    {
      id: "observatory-dome",
      index: 1,
      title: "The Observatory Dome",
      sourceMeta: "ARCHIVE 02 // 1882 ASTRONOMICAL NOTES",
      skeletonPreview: "The astronomer and her two assistants were documenting a subtle orbital drift.",
      segments: [
        {
          id: "l2-m1",
          type: "participial",
          text: "Charting faint nebulae through the winter frost,",
          shortLabel: "PARTICIPIAL",
          hint: 'Begins with the present participle "Charting" to describe the observers.'
        },
        {
          id: "l2-s1",
          type: "spine",
          text: "the astronomer and her two assistants,"
        },
        {
          id: "l2-m2",
          type: "appositive",
          text: "a trio of self-taught mathematicians from Edinburgh,",
          shortLabel: "APPOSITIVE",
          hint: 'Noun phrase renaming "the astronomer and her two assistants".'
        },
        {
          id: "l2-m3",
          type: "absolute",
          text: "the brass telescope calibrated to the freezing meridian,",
          shortLabel: "ABSOLUTE",
          hint: 'Independent noun ("the brass telescope") + participle ("calibrated").'
        },
        {
          id: "l2-s2",
          type: "spine",
          text: "{repair} documenting a subtle orbital drift",
          repair: {
            id: "l2-r1",
            wrongText: "was",
            correctText: "were",
            options: ["was", "were", "is"],
            prompt: 'Check the compound Core Subject ("the astronomer and her two assistants"):',
            ruleExplanation: 'Compound Subject Agreement: Two subjects joined by "and" form a plural subject requiring "were" (not singular "was").'
          }
        },
        {
          id: "l2-m4",
          type: "subordinate",
          text: "which contradicted every published almanac of the decade.",
          shortLabel: "SUBORDINATE",
          hint: 'Dependent clause introduced by "which" with its own verb "contradicted".'
        }
      ],
      paraphrases: [
        {
          id: "l2-p1",
          text: "Published almanacs from Edinburgh forced the astronomer to recalibrate her brass telescope during winter.",
          isCorrect: false,
          feedback: "Flips cause and effect: the orbital drift contradicted the almanacs, not vice versa."
        },
        {
          id: "l2-p2",
          text: "With their telescope carefully aligned, the astronomer and her two assistants recorded a slight orbital shift that disproved existing star charts.",
          isCorrect: true,
          feedback: "Crystal clear: accurately conveys the team, the calibrated instrument, and the contradictory finding."
        },
        {
          id: "l2-p3",
          text: "Three mathematicians confirmed that every almanac of the decade accurately predicted the winter nebulae.",
          isCorrect: false,
          feedback: "Reverses the meaning: their observations contradicted the published almanacs."
        }
      ]
    },
    {
      id: "botanical-treatise",
      index: 2,
      title: "The Alpine Lichens",
      sourceMeta: "ARCHIVE 03 // 1859 BOTANICAL TREATISE",
      skeletonPreview: "The alpine lichens thrive without soil.",
      segments: [
        {
          id: "l3-m1",
          type: "subordinate",
          text: "Although the glacial winds scoured the volcanic ridge,",
          shortLabel: "SUBORDINATE",
          hint: 'Adverbial dependent clause starting with the subordinating conjunction "Although".'
        },
        {
          id: "l3-s1",
          type: "spine",
          text: "the alpine lichens,"
        },
        {
          id: "l3-m2",
          type: "appositive",
          text: "delicate symbiotic organisms of fungus and algae,",
          shortLabel: "APPOSITIVE",
          hint: 'Defines and renames "the alpine lichens".'
        },
        {
          id: "l3-m3",
          type: "participial",
          text: "clinging tenaciously to iron-rich basalt,",
          shortLabel: "PARTICIPIAL",
          hint: 'Present participle "clinging" modifying the lichens.'
        },
        {
          id: "l3-s2",
          type: "spine",
          text: "{repair} without soil,",
          repair: {
            id: "l3-r1",
            wrongText: "thrives",
            correctText: "thrive",
            options: ["thrives", "thrive", "has thrived"],
            prompt: 'Align the main verb with plural subject "the alpine lichens":',
            ruleExplanation: 'Subject-Verb Agreement: Plural subject "the alpine lichens" takes the plural verb "thrive".'
          }
        },
        {
          id: "l3-m4",
          type: "absolute",
          text: "{repair} pale filaments absorbing mist directly from the clouds.",
          shortLabel: "ABSOLUTE",
          hint: 'Noun ("pale filaments") + participle ("absorbing") adding atmospheric detail.',
          repair: {
            id: "l3-r2",
            wrongText: "its",
            correctText: "their",
            options: ["its", "their", "his"],
            prompt: 'Repair the pronoun in the absolute phrase to match "the alpine lichens":',
            ruleExplanation: 'Pronoun-Antecedent Agreement: Plural antecedent "the alpine lichens" requires plural possessive "their".'
          }
        }
      ],
      paraphrases: [
        {
          id: "l3-p1",
          text: "Despite fierce mountain winds, alpine lichens survive without soil on volcanic rock by drawing moisture straight from the clouds.",
          isCorrect: true,
          feedback: "Spot on: captures the concession, core survival without soil, and mist absorption."
        },
        {
          id: "l3-p2",
          text: "Glacial winds stripped the alpine lichens off the basalt ridge until fresh soil formed from volcanic clouds.",
          isCorrect: false,
          feedback: "Distorts the core spine: the lichens cling tightly and thrive without soil."
        },
        {
          id: "l3-p3",
          text: "Because fungus and algae cannot share moisture, alpine lichens only grow in sheltered valleys.",
          isCorrect: false,
          feedback: 'Contradicts both "symbiotic" and the volcanic ridge setting.'
        }
      ]
    },
    {
      id: "civic-aqueduct",
      index: 3,
      title: "The Civic Aqueduct",
      sourceMeta: "ARCHIVE 04 // ENGINEERING MONOGRAPH",
      skeletonPreview: "The series of vaulted stone arches has outlasted the empire.",
      segments: [
        {
          id: "l4-m1",
          type: "participial",
          text: "Engineered to carry mountain spring water across forty miles of arid limestone,",
          shortLabel: "PARTICIPIAL",
          hint: 'Past participle "Engineered" modifying the aqueduct structure.'
        },
        {
          id: "l4-s1",
          type: "spine",
          text: "the series of vaulted stone arches,"
        },
        {
          id: "l4-m2",
          type: "appositive",
          text: "a monument to provincial surveying and hydraulic calculus,",
          shortLabel: "APPOSITIVE",
          hint: 'Renames "the series of vaulted stone arches" as a monument.'
        },
        {
          id: "l4-s2",
          type: "spine",
          text: "{repair} outlasted the empire",
          repair: {
            id: "l4-r1",
            wrongText: "have",
            correctText: "has",
            options: ["have", "has", "were"],
            prompt: 'Identify the true singular head noun in "the series of vaulted stone arches":',
            ruleExplanation: 'Prepositional Trap: The head subject is singular "series" (not the object of the preposition "arches"), so it requires singular "has".'
          }
        },
        {
          id: "l4-m3",
          type: "subordinate",
          text: "that commissioned {repair},",
          shortLabel: "SUBORDINATE",
          hint: 'Relative clause ("that commissioned...") defining "the empire".',
          repair: {
            id: "l4-r2",
            wrongText: "them",
            correctText: "it",
            options: ["them", "it", "those"],
            prompt: 'Match the pronoun to the singular head noun "the series":',
            ruleExplanation: 'Pronoun Agreement: Since "the series" is singular, the pronoun referring back to it must be singular "it".'
          }
        },
        {
          id: "l4-m4",
          type: "absolute",
          text: "its mortar hardened into artificial stone by volcanic ash.",
          shortLabel: "ABSOLUTE",
          hint: 'Noun ("its mortar") + participle ("hardened") explaining its durability.'
        }
      ],
      paraphrases: [
        {
          id: "l4-p1",
          text: "Volcanic ash destroyed forty miles of limestone arches shortly after the empire collapsed.",
          isCorrect: false,
          feedback: "Opposite meaning: volcanic ash hardened the mortar, helping the aqueduct outlast the empire."
        },
        {
          id: "l4-p2",
          text: "Built to carry spring water forty miles using volcanic-ash mortar, the vaulted stone aqueduct has survived longer than the empire that built it.",
          isCorrect: true,
          feedback: "Accurate and concise: preserves the engineering purpose, durability, and survival."
        },
        {
          id: "l4-p3",
          text: "Provincial surveyors abandoned the stone arches because mountain spring water could not cross arid limestone.",
          isCorrect: false,
          feedback: "Contradicts the text: the arches were engineered specifically to carry water across limestone."
        }
      ]
    },
    {
      id: "constitutional-debate",
      index: 4,
      title: "The Assembly Deadlock",
      sourceMeta: "ARCHIVE 05 // 1868 PARLIAMENTARY RECORD",
      skeletonPreview: "Neither the senior magistrate nor the provincial envoy was willing to endorse the tariff.",
      segments: [
        {
          id: "l5-m1",
          type: "participial",
          text: "Assembled inside the candlelit chamber after weeks of deadlock,",
          shortLabel: "PARTICIPIAL",
          hint: 'Past participle "Assembled" describing the officials.'
        },
        {
          id: "l5-s1",
          type: "spine",
          text: "neither the senior magistrate nor the provincial envoy,"
        },
        {
          id: "l5-m2",
          type: "appositive",
          text: "seasoned veterans of parliamentary compromise,",
          shortLabel: "APPOSITIVE",
          hint: 'Renames both officials as "seasoned veterans".'
        },
        {
          id: "l5-s2",
          type: "spine",
          text: "{repair} willing to endorse the tariff",
          repair: {
            id: "l5-r1",
            wrongText: "were",
            correctText: "was",
            options: ["were", "was", "are"],
            prompt: 'Apply the "neither...nor" proximity rule with singular "the provincial envoy":',
            ruleExplanation: 'Correlative Conjunction Rule: With "neither X nor Y", the verb matches the nearer subject ("the provincial envoy" \u2192 singular "was").'
          }
        },
        {
          id: "l5-m3",
          type: "subordinate",
          text: "that the treasury board {repair} drafted in secret,",
          shortLabel: "SUBORDINATE",
          hint: 'Relative clause ("that the treasury board...") modifying "the tariff".',
          repair: {
            id: "l5-r2",
            wrongText: "have",
            correctText: "had",
            options: ["have", "had", "are"],
            prompt: 'Match past-tense sequence and singular subject "the treasury board":',
            ruleExplanation: 'Tense & Number Agreement: Singular "treasury board" in a past-time sequence takes past perfect "had drafted".'
          }
        },
        {
          id: "l5-m4",
          type: "absolute",
          text: "the public galleries leaning forward in hushed suspense.",
          shortLabel: "ABSOLUTE",
          hint: 'Noun ("the public galleries") + participle ("leaning") setting the atmosphere.'
        }
      ],
      paraphrases: [
        {
          id: "l5-p1",
          text: "After weeks of stalemate, neither the magistrate nor the envoy would back the treasury board\u2019s secretly drafted tariff while the crowd watched intently.",
          isCorrect: true,
          feedback: "Exact translation: captures the refusal by both officials, the secret tariff, and the tense audience."
        },
        {
          id: "l5-p2",
          text: "Both the magistrate and the envoy secretly drafted a compromise tariff that delighted the public galleries.",
          isCorrect: false,
          feedback: "Reverses who drafted the tariff and whether they endorsed it."
        },
        {
          id: "l5-p3",
          text: "The treasury board forced the hushed galleries to vote on the tariff after the magistrate resigned.",
          isCorrect: false,
          feedback: "Invents events not present in the original syntax tree."
        }
      ]
    },
    {
      id: "acoustic-treatise",
      index: 5,
      title: "The Acoustic Treatise",
      sourceMeta: "ARCHIVE 06 // 1874 PHYSICS LECTURE",
      skeletonPreview: "Each of the resonance experiments demonstrates with mathematical clarity.",
      segments: [
        {
          id: "l6-m1",
          type: "absolute",
          text: "The iron tuning forks struck in rapid succession,",
          shortLabel: "ABSOLUTE",
          hint: 'Noun ("The iron tuning forks") + past participle ("struck") framing the experiment.'
        },
        {
          id: "l6-s1",
          type: "spine",
          text: "each of the resonance experiments,"
        },
        {
          id: "l6-m2",
          type: "appositive",
          text: "a meticulous inquiry into harmonic overtones and sympathetic vibration,",
          shortLabel: "APPOSITIVE",
          hint: 'Renames each experiment as "a meticulous inquiry...".'
        },
        {
          id: "l6-m3",
          type: "participial",
          text: "conducted within the oak-paneled lecture theater,",
          shortLabel: "PARTICIPIAL",
          hint: 'Past participle "conducted" giving the experiment\u2019s setting.'
        },
        {
          id: "l6-s2",
          type: "spine",
          text: "{repair} with mathematical clarity",
          repair: {
            id: "l6-r1",
            wrongText: "demonstrate",
            correctText: "demonstrates",
            options: ["demonstrate", "demonstrates", "are demonstrating"],
            prompt: 'Check the indefinite pronoun head subject ("Each of the resonance experiments"):',
            ruleExplanation: 'Indefinite Pronoun Rule: "Each" is always singular, so it requires the singular verb "demonstrates".'
          }
        },
        {
          id: "l6-m4",
          type: "subordinate",
          text: "that invisible sound waves obey ratios as strict as {repair} geometric counterparts.",
          shortLabel: "SUBORDINATE",
          hint: 'Noun clause introduced by "that" acting as the direct object of "demonstrates".',
          repair: {
            id: "l6-r2",
            wrongText: "its",
            correctText: "their",
            options: ["its", "their", "his"],
            prompt: 'Align the possessive pronoun with plural "invisible sound waves":',
            ruleExplanation: 'Pronoun-Antecedent Agreement: Plural noun "sound waves" requires plural possessive "their".'
          }
        }
      ],
      paraphrases: [
        {
          id: "l6-p1",
          text: "Oak-paneled lecture halls distort iron tuning forks so that sound waves cannot follow geometric ratios.",
          isCorrect: false,
          feedback: "Contradicts the core finding: the experiments prove sound waves obey strict ratios."
        },
        {
          id: "l6-p2",
          text: "Using struck tuning forks in a lecture hall, every resonance experiment clearly proves that sound waves follow strict mathematical ratios just like geometry.",
          isCorrect: true,
          feedback: "Masterful paraphrase: captures the apparatus, clarity, and mathematical thesis."
        },
        {
          id: "l6-p3",
          text: "Only one of the harmonic experiments succeeded in producing sympathetic vibration in iron forks.",
          isCorrect: false,
          feedback: 'Misreads "each of the experiments": every experiment demonstrated the principle.'
        }
      ]
    }
  ];

  // src/gameController.ts
  var SAVE_KEY = "clause_cartographer_save_v1";
  var HIGH_SCORE_KEY = "clause_cartographer_high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevelIndex: 0,
    score: 0,
    totalAttempts: 0,
    correctAttempts: 0,
    completedLevels: []
  };
  var SLOT_COLORS = {
    participial: "#f59e0b",
    absolute: "#a78bfa",
    appositive: "#fb7185",
    subordinate: "#38bdf8"
  };
  var SLOT_LABELS = {
    participial: "Participial",
    absolute: "Absolute",
    appositive: "Appositive",
    subordinate: "Subordinate"
  };
  var GameController = class {
    renderer;
    sound;
    screen = "title";
    phase = "strip";
    levelIndex = 0;
    score = 0;
    highScore = 0;
    totalAttempts = 0;
    correctAttempts = 0;
    completedLevels = [];
    paused = false;
    // Per-level runtime state
    strippedIds = /* @__PURE__ */ new Set();
    hintedIds = /* @__PURE__ */ new Set();
    repairedIds = /* @__PURE__ */ new Set();
    selectedClauseId = null;
    activeRepairSegmentId = null;
    precisionBonus = 200;
    // Drag-and-drop state
    draggingClauseId = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // DOM References
    elHudBar = document.getElementById("hud-bar");
    elPlayStage = document.getElementById("play-stage");
    elTitleOverlay = document.getElementById("title-overlay");
    elCompleteOverlay = document.getElementById("complete-overlay");
    elDragGhost = document.getElementById("drag-ghost");
    elHudLevelBadge = document.getElementById("hud-level-badge");
    elHudLevelTitle = document.getElementById("hud-level-title");
    elHudScore = document.getElementById("hud-score");
    elHudAccuracy = document.getElementById("hud-accuracy");
    elBtnHint = document.getElementById("btn-hint");
    elBtnMute = document.getElementById("btn-mute");
    elMuteIcon = document.getElementById("mute-icon");
    elStageBanner = document.getElementById("stage-banner");
    elBannerTag = document.getElementById("banner-tag");
    elBannerText = document.getElementById("banner-text");
    elPrecisionWrap = document.getElementById("precision-meter-wrap");
    elPrecisionFill = document.getElementById("precision-fill");
    elPrecisionVal = document.getElementById("precision-val");
    elTrussBoard = document.getElementById("truss-board");
    elTrussSource = document.getElementById("truss-source");
    elTrussStatus = document.getElementById("truss-status");
    elSentenceFlow = document.getElementById("sentence-flow");
    elRuleCallout = document.getElementById("rule-callout");
    elInkStamp = document.getElementById("ink-stamp");
    elInkStampSub = document.getElementById("ink-stamp-sub");
    elSlotsDock = document.getElementById("slots-dock");
    elRepairPanel = document.getElementById("repair-panel");
    elRepairPrompt = document.getElementById("repair-prompt");
    elRepairOptions = document.getElementById("repair-options");
    elParaphrasePanel = document.getElementById("paraphrase-panel");
    elParaphraseGrid = document.getElementById("paraphrase-grid");
    elVerifiedBar = document.getElementById("verified-bar");
    elVerifiedSummary = document.getElementById("verified-summary");
    elBtnNextLevel = document.getElementById("btn-next-level");
    elBtnStart = document.getElementById("btn-start");
    elBtnContinue = document.getElementById("btn-continue");
    elTitleBestScore = document.getElementById("title-best-score");
    elBtnReplay = document.getElementById("btn-replay");
    elFinalScore = document.getElementById("final-score");
    elFinalAccuracy = document.getElementById("final-accuracy");
    elFinalBest = document.getElementById("final-best");
    savedRun = null;
    unsubscribeAutoSave = null;
    constructor(renderer, sound) {
      this.renderer = renderer;
      this.sound = sound;
      this.bindEvents();
      this.updateMuteButton();
    }
    async init() {
      await this.sound.preload();
      await this.hydrateSave();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [HIGH_SCORE_KEY]: Math.max(this.highScore, this.score),
          [SAVE_KEY]: this.buildSaveSnapshot()
        }),
        { intervalMs: 12e3 }
      );
    }
    async hydrateSave() {
      try {
        const hs = await loadState(HIGH_SCORE_KEY, 0);
        this.highScore = Number.isFinite(hs) ? hs : 0;
        const raw = await loadState(SAVE_KEY, null);
        if (raw && typeof raw === "object" && Number.isFinite(raw.currentLevelIndex)) {
          const idx = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(raw.currentLevelIndex)));
          this.savedRun = {
            ...DEFAULT_SAVE,
            ...raw,
            currentLevelIndex: idx,
            score: Number.isFinite(raw.score) ? raw.score : 0,
            totalAttempts: Number.isFinite(raw.totalAttempts) ? raw.totalAttempts : 0,
            correctAttempts: Number.isFinite(raw.correctAttempts) ? raw.correctAttempts : 0,
            completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : []
          };
          if (this.savedRun.currentLevelIndex > 0 || this.savedRun.score > 0) {
            this.elBtnContinue.classList.remove("hidden");
            this.elBtnContinue.textContent = `Continue Blueprint ${this.savedRun.currentLevelIndex + 1}`;
          }
        }
        if (this.highScore > 0) {
          this.elTitleBestScore.textContent = `6 ARCHIVAL BLUEPRINTS // BEST SCORE: ${this.highScore}`;
        }
      } catch {
      }
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        currentLevelIndex: this.levelIndex,
        score: this.score,
        totalAttempts: this.totalAttempts,
        correctAttempts: this.correctAttempts,
        completedLevels: [...this.completedLevels]
      };
    }
    persistCheckpoint() {
      this.highScore = Math.max(this.highScore, this.score);
      void saveState(HIGH_SCORE_KEY, this.highScore);
      void saveState(SAVE_KEY, this.buildSaveSnapshot());
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    getAccuracy() {
      if (this.totalAttempts === 0) return 100;
      return Math.round(this.correctAttempts / this.totalAttempts * 100);
    }
    getStateSnapshot() {
      const level = this.getCurrentLevel();
      const remainingModifiers = level.segments.filter(
        (s) => s.type !== "spine" && !this.strippedIds.has(s.id)
      ).length;
      const remainingRepairs = level.segments.filter(
        (s) => s.repair && !this.repairedIds.has(s.id)
      ).length;
      return {
        screen: this.screen,
        phase: this.phase,
        levelIndex: this.levelIndex,
        totalLevels: LEVELS.length,
        score: this.score,
        lives: 3,
        accuracy: this.getAccuracy(),
        remainingModifiers,
        remainingRepairs,
        precisionBonus: Math.round(this.precisionBonus),
        player: {
          levelTitle: level.title,
          selectedClauseId: this.selectedClauseId
        }
      };
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
      this.renderer.render();
    }
    stepSimulation(dt) {
      if (this.paused) return;
      if (this.screen === "playing" && this.phase === "repair" && this.precisionBonus > 40) {
        this.precisionBonus = Math.max(40, this.precisionBonus - dt * 6.5);
        this.updatePrecisionMeterUI();
      }
      this.renderer.update(dt);
      this.syncTrussGeometry();
    }
    startNewGame() {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.levelIndex = 0;
      this.score = 0;
      this.totalAttempts = 0;
      this.correctAttempts = 0;
      this.completedLevels = [];
      void deleteState(SAVE_KEY);
      this.enterPlaying();
    }
    continueSavedGame() {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      if (this.savedRun) {
        this.levelIndex = this.savedRun.currentLevelIndex;
        this.score = this.savedRun.score;
        this.totalAttempts = this.savedRun.totalAttempts;
        this.correctAttempts = this.savedRun.correctAttempts;
        this.completedLevels = [...this.savedRun.completedLevels];
      }
      this.enterPlaying();
    }
    enterPlaying() {
      this.screen = "playing";
      this.elTitleOverlay.classList.add("hidden");
      this.elCompleteOverlay.classList.add("hidden");
      this.elHudBar.classList.remove("hidden");
      this.elPlayStage.classList.remove("hidden");
      this.loadLevel(this.levelIndex);
    }
    loadLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.phase = "strip";
      this.strippedIds.clear();
      this.hintedIds.clear();
      this.repairedIds.clear();
      this.selectedClauseId = null;
      this.activeRepairSegmentId = null;
      this.precisionBonus = 200;
      this.renderer.setMode("playing", "strip");
      this.elRuleCallout.classList.add("hidden");
      this.elRuleCallout.textContent = "";
      this.renderAll();
    }
    bindEvents() {
      this.elBtnStart.addEventListener("click", () => this.startNewGame());
      this.elBtnContinue.addEventListener("click", () => this.continueSavedGame());
      this.elBtnReplay.addEventListener("click", () => this.startNewGame());
      this.elBtnHint.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.triggerHint();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      this.elBtnNextLevel.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.advanceToNextLevel();
      });
      const slotButtons = this.elSlotsDock.querySelectorAll(".clause-slot");
      slotButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          const slotType = btn.dataset.slot;
          if (this.phase === "strip" && this.selectedClauseId) {
            this.attemptStripToSlot(this.selectedClauseId, slotType, btn);
          } else if (this.phase === "strip") {
            this.setBanner(
              "PHASE 1 // X-RAY STRIP",
              `First select a modifying clause in the sentence above, then tap ${SLOT_LABELS[slotType]} (or drag it directly here).`,
              "normal"
            );
          }
        });
      });
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startNewGame();
          return;
        }
        if (this.screen !== "playing") return;
        const key = e.key.toLowerCase();
        if (key === "m") {
          this.sound.toggleMute();
          this.updateMuteButton();
        } else if (key === "h") {
          this.triggerHint();
        } else if (this.phase === "strip" && this.selectedClauseId) {
          const map = {
            "1": "participial",
            "2": "absolute",
            "3": "appositive",
            "4": "subordinate"
          };
          if (map[key]) {
            const slotBtn = this.elSlotsDock.querySelector(`[data-slot="${map[key]}"]`);
            if (slotBtn) {
              this.attemptStripToSlot(this.selectedClauseId, map[key], slotBtn);
            }
          }
        } else if (this.phase === "verified" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceToNextLevel();
        }
      });
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.elMuteIcon.textContent = muted ? "\u2715" : "\u266A";
      this.elBtnMute.classList.toggle("muted", muted);
      this.elBtnMute.setAttribute("aria-pressed", String(muted));
    }
    setBanner(tag, text, tone) {
      this.elBannerTag.textContent = tag;
      this.elBannerText.textContent = text;
      this.elStageBanner.classList.remove("banner-warn", "banner-success");
      if (tone === "warn") this.elStageBanner.classList.add("banner-warn");
      if (tone === "success") this.elStageBanner.classList.add("banner-success");
    }
    renderAll() {
      const level = this.getCurrentLevel();
      this.renderer.setMode(this.screen, this.phase);
      this.elHudLevelBadge.textContent = `BLUEPRINT ${this.levelIndex + 1} / ${LEVELS.length}`;
      this.elHudLevelTitle.textContent = level.title;
      this.elHudScore.textContent = String(this.score);
      this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
      this.elTrussSource.textContent = level.sourceMeta;
      const steps = document.querySelectorAll(".phase-step");
      const order = ["strip", "repair", "paraphrase", "verified"];
      const curIdx = order.indexOf(this.phase);
      steps.forEach((stepEl) => {
        const p = stepEl.dataset.phase;
        const pIdx = order.indexOf(p);
        stepEl.classList.toggle("active", p === this.phase);
        stepEl.classList.toggle("done", pIdx < curIdx || this.phase === "verified");
      });
      this.elSlotsDock.classList.toggle("hidden", this.phase !== "strip");
      this.elRepairPanel.classList.toggle("hidden", this.phase !== "repair");
      this.elParaphrasePanel.classList.toggle("hidden", this.phase !== "paraphrase");
      this.elVerifiedBar.classList.toggle("hidden", this.phase !== "verified");
      this.elPrecisionWrap.classList.toggle("hidden", this.phase !== "repair");
      this.elInkStamp.classList.toggle("hidden", this.phase !== "verified");
      this.elInkStampSub.textContent = `ARCHIVE 0${this.levelIndex + 1} // VERIFIED`;
      const spineIsolated = this.phase !== "strip";
      this.elTrussBoard.classList.toggle("spine-isolated", spineIsolated);
      this.renderSentenceNodes(level);
      if (this.phase === "strip") {
        const remaining = level.segments.filter((s) => s.type !== "spine" && !this.strippedIds.has(s.id)).length;
        this.elTrussStatus.textContent = `${remaining} MODIFIER${remaining === 1 ? "" : "S"} REMAINING`;
        this.setBanner(
          "PHASE 1 // X-RAY STRIP",
          "Select or drag modifying clauses into their matching classification slots to isolate the Core Spine.",
          "normal"
        );
        this.renderSlotsDock(level);
      } else if (this.phase === "repair") {
        const remainingRepairs = level.segments.filter((s) => s.repair && !this.repairedIds.has(s.id));
        this.elTrussStatus.textContent = `CORE SPINE ISOLATED // ${remainingRepairs.length} ERROR${remainingRepairs.length === 1 ? "" : "S"} DETECTED`;
        if (!this.activeRepairSegmentId || this.repairedIds.has(this.activeRepairSegmentId)) {
          this.activeRepairSegmentId = remainingRepairs[0]?.id ?? null;
        }
        this.setBanner(
          "PHASE 2 // SYNTAX SURGEON",
          "Long-span agreement anomaly detected! Inspect the pulsing node and select the grammatical repair.",
          "warn"
        );
        this.updatePrecisionMeterUI();
        this.renderRepairPanel(level);
      } else if (this.phase === "paraphrase") {
        this.elTrussStatus.textContent = "SYNTAX REPAIRED // READY TO TRANSLATE";
        this.setBanner(
          "PHASE 3 // MODERN PARAPHRASE",
          "Choose the crystal-clear modern English paraphrase that faithfully preserves the repaired syntax tree.",
          "success"
        );
        this.renderParaphrasePanel(level);
      } else if (this.phase === "verified") {
        this.elTrussStatus.textContent = "BLUEPRINT VERIFIED // STAMPED";
        this.setBanner(
          "BLUEPRINT DECODED",
          `Skeleton isolated & verified: "${level.skeletonPreview}"`,
          "success"
        );
        this.elVerifiedSummary.textContent = `Core Spine: "${level.skeletonPreview}"`;
        this.elBtnNextLevel.textContent = this.levelIndex < LEVELS.length - 1 ? "Next Blueprint \u2192" : "Complete Archive \u2192";
      }
      this.syncTrussGeometry();
    }
    renderSentenceNodes(level) {
      this.elSentenceFlow.innerHTML = "";
      for (const seg of level.segments) {
        const node = document.createElement("span");
        node.className = "clause-node";
        node.dataset.clauseId = seg.id;
        const isStripped = this.strippedIds.has(seg.id);
        const needsRepairInPhase2 = this.phase === "repair" && Boolean(seg.repair) && !this.repairedIds.has(seg.id);
        const isRepaired = Boolean(seg.repair) && this.repairedIds.has(seg.id);
        if (seg.type !== "spine" && isStripped && !needsRepairInPhase2 && !(this.phase === "repair" && isRepaired)) {
          node.classList.add("collapsed", `type-${seg.type}`);
          node.textContent = `[${seg.shortLabel ?? seg.type.toUpperCase()}]`;
          this.elSentenceFlow.appendChild(node);
          continue;
        }
        if (seg.type === "spine" && this.phase !== "strip") {
          node.classList.add("spine-locked");
        }
        if (this.phase === "strip" && this.hintedIds.has(seg.id) && seg.type !== "spine") {
          node.classList.add(`hinted-${seg.type}`);
        }
        if (this.phase === "strip" && this.selectedClauseId === seg.id) {
          node.classList.add("selected");
        }
        this.populateSegmentContent(node, seg);
        if (this.phase === "strip") {
          node.addEventListener("pointerdown", (e) => this.onClausePointerDown(e, seg, node));
        }
        this.elSentenceFlow.appendChild(node);
      }
    }
    populateSegmentContent(container, seg) {
      if (!seg.repair || !seg.text.includes("{repair}")) {
        container.textContent = seg.text;
        return;
      }
      const [before, after] = seg.text.split("{repair}");
      if (before) container.appendChild(document.createTextNode(before));
      const token = document.createElement("span");
      token.className = "repair-token";
      const isRepaired = this.repairedIds.has(seg.id);
      token.textContent = isRepaired ? seg.repair.correctText : seg.repair.wrongText;
      if (this.phase === "repair") {
        if (isRepaired) {
          token.classList.add("repaired");
        } else {
          token.classList.add("active-error");
          if (this.activeRepairSegmentId === seg.id) {
            token.classList.add("focused-error");
          }
          token.addEventListener("click", (e) => {
            e.stopPropagation();
            this.sound.unlockAndStartBgm();
            this.sound.playClick();
            this.activeRepairSegmentId = seg.id;
            this.renderAll();
          });
        }
      } else if (isRepaired) {
        token.classList.add("repaired");
      }
      container.appendChild(token);
      if (after) container.appendChild(document.createTextNode(after));
    }
    renderSlotsDock(level) {
      const types = ["participial", "absolute", "appositive", "subordinate"];
      for (const t of types) {
        const container = this.elSlotsDock.querySelector(`[data-slot-items="${t}"]`);
        if (!container) continue;
        container.innerHTML = "";
        const slotted = level.segments.filter((s) => s.type === t && this.strippedIds.has(s.id));
        for (const seg of slotted) {
          const chip = document.createElement("div");
          chip.className = "slotted-chip";
          const cleanText = seg.repair ? seg.text.replace("{repair}", seg.repair.wrongText) : seg.text;
          chip.textContent = cleanText.replace(/^,\s*/, "").replace(/,\s*$/, "");
          container.appendChild(chip);
        }
      }
    }
    onClausePointerDown(e, seg, node) {
      if (this.phase !== "strip") return;
      this.sound.unlockAndStartBgm();
      if (seg.type === "spine") {
        this.totalAttempts += 1;
        this.sound.playError();
        node.classList.remove("shake");
        void node.offsetWidth;
        node.classList.add("shake");
        this.setBanner(
          "CORE SPINE ANCHOR",
          "That segment is part of the Core Spine (Subject + Main Verb). Leave it anchored and strip the modifying clauses around it!",
          "warn"
        );
        this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
        return;
      }
      this.draggingClauseId = seg.id;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
      this.selectedClauseId = seg.id;
      this.sound.playDetach();
      this.renderSentenceNodes(this.getCurrentLevel());
      this.syncTrussGeometry();
    }
    onPointerMove(e) {
      if (!this.draggingClauseId || this.phase !== "strip") return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 10) {
        this.dragMoved = true;
        const seg = this.getCurrentLevel().segments.find((s) => s.id === this.draggingClauseId);
        if (seg) {
          const cleanText = seg.repair ? seg.text.replace("{repair}", seg.repair.wrongText) : seg.text;
          this.elDragGhost.textContent = cleanText;
          this.elDragGhost.classList.remove("hidden");
        }
        const origNode = this.elSentenceFlow.querySelector(
          `[data-clause-id="${this.draggingClauseId}"]`
        );
        origNode?.classList.add("dragging");
      }
      if (this.dragMoved) {
        this.elDragGhost.style.left = `${e.clientX}px`;
        this.elDragGhost.style.top = `${e.clientY}px`;
        this.highlightHoveredSlot(e.clientX, e.clientY);
      }
    }
    onPointerUp(e) {
      if (!this.draggingClauseId) return;
      const clauseId = this.draggingClauseId;
      const wasDrag = this.dragMoved;
      this.cancelDrag();
      if (wasDrag) {
        const slotBtn = this.findSlotUnderPoint(e.clientX, e.clientY);
        if (slotBtn) {
          const slotType = slotBtn.dataset.slot;
          this.attemptStripToSlot(clauseId, slotType, slotBtn);
        }
      }
    }
    cancelDrag() {
      this.draggingClauseId = null;
      this.dragMoved = false;
      this.elDragGhost.classList.add("hidden");
      this.elSlotsDock.querySelectorAll(".clause-slot.drop-hover").forEach((el) => el.classList.remove("drop-hover"));
      this.elSentenceFlow.querySelectorAll(".clause-node.dragging").forEach((el) => el.classList.remove("dragging"));
    }
    findSlotUnderPoint(x, y) {
      const slots = this.elSlotsDock.querySelectorAll(".clause-slot");
      for (const slot of slots) {
        const r = slot.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
          return slot;
        }
      }
      return null;
    }
    highlightHoveredSlot(x, y) {
      const slots = this.elSlotsDock.querySelectorAll(".clause-slot");
      slots.forEach((slot) => {
        const r = slot.getBoundingClientRect();
        const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        slot.classList.toggle("drop-hover", inside);
      });
    }
    attemptStripToSlot(clauseId, slotType, slotEl) {
      const level = this.getCurrentLevel();
      const seg = level.segments.find((s) => s.id === clauseId);
      if (!seg || seg.type === "spine") return;
      this.totalAttempts += 1;
      if (seg.type === slotType) {
        this.correctAttempts += 1;
        this.strippedIds.add(seg.id);
        this.selectedClauseId = null;
        this.score += 100;
        this.sound.playSnap();
        navigator.vibrate?.(15);
        const rect = slotEl.getBoundingClientRect();
        this.renderer.spawnSnapFlash(rect.left + rect.width / 2, rect.top + rect.height / 2, "#10b981");
        slotEl.classList.remove("slot-snap");
        void slotEl.offsetWidth;
        slotEl.classList.add("slot-snap");
        const remaining = level.segments.filter(
          (s) => s.type !== "spine" && !this.strippedIds.has(s.id)
        ).length;
        if (remaining === 0) {
          this.phase = "repair";
          this.precisionBonus = 200;
          this.persistCheckpoint();
        }
        this.renderAll();
      } else {
        this.sound.playError();
        slotEl.classList.remove("slot-error");
        void slotEl.offsetWidth;
        slotEl.classList.add("slot-error");
        this.setBanner(
          "MISMATCHED BRANCH",
          `Not a ${SLOT_LABELS[slotType]} clause. Hint: ${seg.hint ?? "Examine how this phrase connects to the Core Spine."}`,
          "warn"
        );
        this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
      }
    }
    renderRepairPanel(level) {
      const seg = level.segments.find((s) => s.id === this.activeRepairSegmentId);
      if (!seg || !seg.repair) return;
      this.elRepairPrompt.textContent = seg.repair.prompt;
      this.elRepairOptions.innerHTML = "";
      for (const opt of seg.repair.options) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "repair-choice-btn";
        btn.textContent = opt;
        btn.addEventListener("click", () => this.attemptRepair(seg, opt, btn));
        this.elRepairOptions.appendChild(btn);
      }
    }
    attemptRepair(seg, chosen, btn) {
      if (!seg.repair || this.phase !== "repair") return;
      this.sound.unlockAndStartBgm();
      this.totalAttempts += 1;
      if (chosen === seg.repair.correctText) {
        this.correctAttempts += 1;
        this.repairedIds.add(seg.id);
        const bonus = Math.round(this.precisionBonus);
        this.score += 150 + bonus;
        this.sound.playRepair();
        navigator.vibrate?.(20);
        const rect = btn.getBoundingClientRect();
        this.renderer.spawnSnapFlash(rect.left + rect.width / 2, rect.top + rect.height / 2, "#10b981");
        this.elRuleCallout.textContent = `\u2713 ${seg.repair.ruleExplanation}`;
        this.elRuleCallout.classList.remove("hidden");
        const level = this.getCurrentLevel();
        const nextRepair = level.segments.find((s) => s.repair && !this.repairedIds.has(s.id));
        if (nextRepair) {
          this.activeRepairSegmentId = nextRepair.id;
          this.precisionBonus = Math.min(200, this.precisionBonus + 60);
        } else {
          this.activeRepairSegmentId = null;
          this.phase = "paraphrase";
          this.persistCheckpoint();
        }
        this.renderAll();
      } else {
        this.sound.playError();
        this.precisionBonus = Math.max(40, this.precisionBonus - 35);
        btn.classList.remove("wrong");
        void btn.offsetWidth;
        btn.classList.add("wrong");
        this.setBanner(
          "AGREEMENT ERROR PERSISTS",
          `"${chosen}" does not agree with the governing subject/antecedent. Re-read the Core Spine carefully!`,
          "warn"
        );
        this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
        this.updatePrecisionMeterUI();
      }
    }
    renderParaphrasePanel(level) {
      this.elParaphraseGrid.innerHTML = "";
      const letters = ["A", "B", "C"];
      level.paraphrases.forEach((opt, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "paraphrase-card";
        card.innerHTML = `<span class="para-letter">OPTION ${letters[idx]}</span><span>${opt.text}</span>`;
        card.addEventListener("click", () => {
          if (this.phase !== "paraphrase") return;
          this.sound.unlockAndStartBgm();
          this.totalAttempts += 1;
          if (opt.isCorrect) {
            this.correctAttempts += 1;
            this.score += 250;
            card.classList.add("correct");
            if (!this.completedLevels.includes(level.id)) {
              this.completedLevels.push(level.id);
            }
            this.phase = "verified";
            this.sound.playStamp();
            navigator.vibrate?.(35);
            this.renderer.triggerStamp("DECODED", `ARCHIVE 0${this.levelIndex + 1} // VERIFIED`);
            this.persistCheckpoint();
            this.renderAll();
          } else {
            this.sound.playError();
            card.classList.remove("wrong");
            void card.offsetWidth;
            card.classList.add("wrong");
            this.setBanner("PARAPHRASE DRIFT", opt.feedback, "warn");
            this.elHudAccuracy.textContent = `${this.getAccuracy()}%`;
          }
        });
        this.elParaphraseGrid.appendChild(card);
      });
    }
    advanceToNextLevel() {
      if (this.levelIndex < LEVELS.length - 1) {
        this.levelIndex += 1;
        this.persistCheckpoint();
        this.loadLevel(this.levelIndex);
      } else {
        this.completeAllBlueprints();
      }
    }
    completeAllBlueprints() {
      this.screen = "gameover";
      this.highScore = Math.max(this.highScore, this.score);
      void saveState(HIGH_SCORE_KEY, this.highScore);
      void deleteState(SAVE_KEY);
      this.sound.playVictory();
      this.renderer.setMode("gameover", "verified");
      this.elHudBar.classList.add("hidden");
      this.elPlayStage.classList.add("hidden");
      this.elCompleteOverlay.classList.remove("hidden");
      this.elFinalScore.textContent = String(this.score);
      this.elFinalAccuracy.textContent = `${this.getAccuracy()}%`;
      this.elFinalBest.textContent = String(this.highScore);
    }
    triggerHint() {
      if (this.screen !== "playing") return;
      const level = this.getCurrentLevel();
      if (this.phase === "strip") {
        const target = this.selectedClauseId && level.segments.find(
          (s) => s.id === this.selectedClauseId && s.type !== "spine" && !this.strippedIds.has(s.id)
        ) || level.segments.find((s) => s.type !== "spine" && !this.strippedIds.has(s.id));
        if (target && target.type !== "spine") {
          this.hintedIds.add(target.id);
          this.selectedClauseId = target.id;
          this.sound.playClick();
          this.renderSentenceNodes(level);
          this.setBanner(
            `X-RAY HINT // ${SLOT_LABELS[target.type].toUpperCase()}`,
            target.hint ?? `Classify this clause as ${SLOT_LABELS[target.type]}.`,
            "normal"
          );
          this.syncTrussGeometry();
        }
      } else if (this.phase === "repair") {
        const seg = level.segments.find((s) => s.id === this.activeRepairSegmentId);
        if (seg?.repair) {
          this.sound.playClick();
          this.setBanner("SURGEON HINT", seg.repair.prompt, "normal");
        }
      } else if (this.phase === "paraphrase") {
        this.sound.playClick();
        this.setBanner(
          "PARAPHRASE HINT",
          `Match the core skeleton: "${level.skeletonPreview}" without reversing cause or effect.`,
          "normal"
        );
      }
    }
    updatePrecisionMeterUI() {
      const pct = Math.max(0, Math.min(100, (this.precisionBonus - 40) / 160 * 100));
      this.elPrecisionFill.style.width = `${pct}%`;
      this.elPrecisionVal.textContent = `+${Math.round(this.precisionBonus)}`;
    }
    syncTrussGeometry() {
      if (this.screen !== "playing") {
        this.renderer.setTrussLinks([]);
        return;
      }
      const links = [];
      const level = this.getCurrentLevel();
      if (this.phase === "strip") {
        for (const seg of level.segments) {
          if (seg.type === "spine") continue;
          const nodeEl = this.elSentenceFlow.querySelector(`[data-clause-id="${seg.id}"]`);
          const slotEl = this.elSlotsDock.querySelector(`[data-slot="${seg.type}"]`);
          if (!nodeEl || !slotEl) continue;
          const nr = nodeEl.getBoundingClientRect();
          const sr = slotEl.getBoundingClientRect();
          if (nr.width === 0 || sr.width === 0) continue;
          if (this.strippedIds.has(seg.id)) {
            links.push({
              x1: nr.left + nr.width / 2,
              y1: nr.bottom,
              x2: sr.left + sr.width / 2,
              y2: sr.top,
              color: SLOT_COLORS[seg.type],
              dashed: false,
              active: false
            });
          } else if (this.selectedClauseId === seg.id) {
            const allSlots = this.elSlotsDock.querySelectorAll(".clause-slot");
            allSlots.forEach((cand) => {
              const cr = cand.getBoundingClientRect();
              links.push({
                x1: nr.left + nr.width / 2,
                y1: nr.bottom,
                x2: cr.left + cr.width / 2,
                y2: cr.top,
                color: "#38bdf8",
                dashed: true,
                active: true
              });
            });
          }
        }
      } else if (this.phase === "repair") {
        const errorEl = this.elSentenceFlow.querySelector(".repair-token.focused-error");
        const panelRect = this.elRepairPanel.getBoundingClientRect();
        if (errorEl && panelRect.width > 0) {
          const er = errorEl.getBoundingClientRect();
          links.push({
            x1: er.left + er.width / 2,
            y1: er.bottom,
            x2: panelRect.left + panelRect.width / 2,
            y2: panelRect.top,
            color: "#fb7185",
            dashed: true,
            active: true
          });
        }
      }
      this.renderer.setTrussLinks(links);
    }
    dispose() {
      this.unsubscribeAutoSave?.();
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const canvas = document.getElementById("drafting-canvas");
    if (!canvas) {
      throw new Error("Missing #drafting-canvas element.");
    }
    const renderer = new DraftingCanvasRenderer(canvas);
    const sound = new SoundEngine();
    const controller = new GameController(renderer, sound);
    await controller.init();
    const handleResize = () => {
      renderer.resize();
    };
    window.addEventListener("resize", handleResize);
    window.game = {
      get state() {
        return controller.getStateSnapshot();
      },
      sim(seconds) {
        controller.sim(seconds);
      },
      pause() {
        controller.pause();
      },
      resume() {
        controller.resume();
      },
      startNewGame() {
        controller.startNewGame();
      }
    };
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      controller.stepSimulation(dt);
      renderer.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FudmFzUmVuZGVyZXIudHMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIiwgIi4uL3NyYy9nYW1lQ29udHJvbGxlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NsYXVzZV9jYXJ0b2dyYXBoZXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2RyYWZ0aW5nLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwcml2YXRlIHdpdGhTZnhDb250ZXh0KGZuOiAoY3R4OiBBdWRpb0NvbnRleHQsIGRlc3Q6IEdhaW5Ob2RlLCBub3c6IG51bWJlcikgPT4gdm9pZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QpIHJldHVybjtcbiAgICBmbihjdHgsIGRlc3QsIGN0eC5jdXJyZW50VGltZSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY4MCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzMjAsIG5vdyArIDAuMDQ1KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjA1NSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURldGFjaCgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZnhDb250ZXh0KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg2NDAsIG5vdyArIDAuMDYpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjA4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U25hcCgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZnhDb250ZXh0KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gaWR4ID09PSAwID8gJ3RyaWFuZ2xlJyA6ICdzaW5lJztcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDMyO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuXG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2IC8gKGlkeCAqIDAuNCArIDEpLCB0ICsgMC4wMTIpO1xuICAgICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjQpO1xuXG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMjYpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVycm9yKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE5NSwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTQwLCBub3cgKyAwLjE2KTtcblxuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOCk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4xOSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJlcGFpcigpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZnhDb250ZXh0KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3QgZnJlcXMgPSBbNDQwLCA1NTQuMzcsIDY1OS4yNSwgODgwXTtcbiAgICAgIGZyZXFzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDQ1O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuXG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgMC4wMTIpO1xuICAgICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzQpO1xuXG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMzYpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN0YW1wKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICAvLyBMb3cgcGh5c2ljYWwgc3RhbXAgdGh1ZFxuICAgICAgY29uc3Qgc3ViID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IHN1YkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3ViLnR5cGUgPSAnc2luZSc7XG4gICAgICBzdWIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE1MCwgbm93KTtcbiAgICAgIHN1Yi5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0Miwgbm93ICsgMC4xNik7XG5cbiAgICAgIHN1YkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjQyLCBub3cpO1xuICAgICAgc3ViR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjIpO1xuXG4gICAgICBzdWIuY29ubmVjdChzdWJHYWluKTtcbiAgICAgIHN1YkdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIHN1Yi5zdGFydChub3cpO1xuICAgICAgc3ViLnN0b3Aobm93ICsgMC4yNCk7XG5cbiAgICAgIC8vIFBhcGVyIHNsYXAgbm9pc2UgYnVyc3RcbiAgICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4wNyk7XG4gICAgICBjb25zdCBub2lzZUJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgY29uc3QgZGF0YSA9IG5vaXNlQnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmZmVyU2l6ZSAqIDAuMjgpKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgbm9pc2UuYnVmZmVyID0gbm9pc2VCdWZmZXI7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk1MCwgbm93KTtcbiAgICAgIGNvbnN0IG5HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICAgIG5HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNyk7XG5cbiAgICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICAgIG5HYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBub2lzZS5zdGFydChub3cpO1xuXG4gICAgICAvLyBMdW1pbm91cyBzZWFsIHNoaW1tZXIgY2hvcmRcbiAgICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgICBjaG9yZC5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjA2ICsgaSAqIDAuMDI1O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuXG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEsIHQgKyAwLjAyKTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjU1KTtcblxuICAgICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjU4KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBhcnAgPSBbMzkyLjAsIDQ5My44OCwgNTg3LjMzLCA3ODMuOTksIDk4Ny43N107XG4gICAgICBhcnAuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA3NTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAyKTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjY1KTtcblxuICAgICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjY4KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHYW1lUGhhc2UsIEdhbWVTY3JlZW4gfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFNob2Nrd2F2ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFRydXNzTGluayB7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIHgyOiBudW1iZXI7XG4gIHkyOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGRhc2hlZD86IGJvb2xlYW47XG4gIGFjdGl2ZT86IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTdGFtcFN0YXRlIHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBsYWJlbDogc3RyaW5nO1xuICBzdWJsYWJlbDogc3RyaW5nO1xuICBlbGFwc2VkOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRHJhZnRpbmdDYW52YXNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBHYW1lUGhhc2UgPSAnc3RyaXAnO1xuICBwcml2YXRlIHRydXNzTGlua3M6IFRydXNzTGlua1tdID0gW107XG4gIHByaXZhdGUgc2hvY2t3YXZlczogU2hvY2t3YXZlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGFrZVRpbWUgPSAwO1xuICBwcml2YXRlIHNoYWtlTWFnbml0dWRlID0gMDtcblxuICBwcml2YXRlIHN0YW1wOiBTdGFtcFN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgbGFiZWw6ICdERUNPREVEJyxcbiAgICBzdWJsYWJlbDogJ1ZFUklGSUVEIC8vIEFSQ0hJVkUnLFxuICAgIGVsYXBzZWQ6IDAsXG4gICAgeDogMCxcbiAgICB5OiAwLFxuICAgIGFuZ2xlOiAtMC4xNCxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCBmb3IgZHJhZnRpbmcgY2FudmFzLicpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIHNldE1vZGUoc2NyZWVuOiBHYW1lU2NyZWVuLCBwaGFzZTogR2FtZVBoYXNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy5waGFzZSA9IHBoYXNlO1xuICAgIGlmIChwaGFzZSAhPT0gJ3ZlcmlmaWVkJykge1xuICAgICAgdGhpcy5zdGFtcC5hY3RpdmUgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0VHJ1c3NMaW5rcyhsaW5rczogVHJ1c3NMaW5rW10pOiB2b2lkIHtcbiAgICB0aGlzLnRydXNzTGlua3MgPSBsaW5rcztcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blNuYXBGbGFzaCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3IgPSAnIzEwYjk4MScpOiB2b2lkIHtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTIsXG4gICAgICBtYXhSYWRpdXM6IDk1LFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGNvbG9yLFxuICAgIH0pO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxNCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBjb2xvcixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU3RhbXAobGFiZWw6IHN0cmluZywgc3VibGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhbXAgPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBsYWJlbCxcbiAgICAgIHN1YmxhYmVsLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIHg6IHRoaXMud2lkdGggKiAwLjc4LFxuICAgICAgeTogdGhpcy5oZWlnaHQgKiAwLjQ2LFxuICAgICAgYW5nbGU6IC0wLjE1LFxuICAgIH07XG4gICAgdGhpcy5zaGFrZVRpbWUgPSAwLjIyO1xuICAgIHRoaXMuc2hha2VNYWduaXR1ZGUgPSA2O1xuICAgIHRoaXMuc3Bhd25TbmFwRmxhc2godGhpcy5zdGFtcC54LCB0aGlzLnN0YW1wLnksICcjMzRkMzk5Jyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAyMTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5zdGFtcC54LFxuICAgICAgICB5OiB0aGlzLnN0YW1wLnksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjZmJiZjI0JyA6ICcjMzRkMzk5JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gc2FmZUR0O1xuXG4gICAgaWYgKHRoaXMuc2hha2VUaW1lID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWUgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZSAtIHNhZmVEdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhbXAuYWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YW1wLmVsYXBzZWQgKz0gc2FmZUR0O1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgc3cucmFkaXVzICs9IChzdy5tYXhSYWRpdXMgLSBzdy5yYWRpdXMpICogTWF0aC5taW4oMSwgc2FmZUR0ICogOSk7XG4gICAgICBzdy5hbHBoYSAtPSBzYWZlRHQgKiAxLjk7XG4gICAgICBpZiAoc3cuYWxwaGEgPD0gMC4wMikge1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IHNhZmVEdDtcbiAgICAgIHAueCArPSBwLnZ4ICogc2FmZUR0O1xuICAgICAgcC55ICs9IHAudnkgKiBzYWZlRHQ7XG4gICAgICBwLnZ4ICo9IDAuOTQ7XG4gICAgICBwLnZ5ICo9IDAuOTQ7XG4gICAgICBwLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gU2NyZWVuIG1pY3JvLXNoYWtlIG9uIHN0YW1wIHNsYW1cbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICBjb25zdCBpbnRlbnNpdHkgPSAodGhpcy5zaGFrZVRpbWUgLyAwLjIyKSAqIHRoaXMuc2hha2VNYWduaXR1ZGU7XG4gICAgICBjb25zdCBveCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGludGVuc2l0eSAqIDI7XG4gICAgICBjb25zdCBveSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGludGVuc2l0eSAqIDI7XG4gICAgICBjdHgudHJhbnNsYXRlKG94LCBveSk7XG4gICAgfVxuXG4gICAgLy8gMS4gRGVlcCBQcnVzc2lhbiBCbHVlcHJpbnQgUGFwZXIgQmFzZSArIFJhZGlhbCBEcmFmdGluZyBMYW1wIEdsb3dcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuMzYsIDQwLCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuODUpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxMzIyMzgnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjMGQxNzI3Jyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzA3MGQxNycpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMi4gQ3Jpc3AgQXJjaGl0ZWN0dXJhbCBCbHVlcHJpbnQgR3JpZFxuICAgIHRoaXMuZHJhd0JsdWVwcmludEdyaWQoY3R4LCB3LCBoKTtcblxuICAgIC8vIDMuIERyYWZ0aW5nIENvbXBhc3MgQXJjcyAmIFgtUmF5IFNjYW5saW5lXG4gICAgdGhpcy5kcmF3RHJhZnRpbmdEZWNvcihjdHgsIHcsIGgpO1xuXG4gICAgLy8gNC4gVGl0bGUtU2NyZWVuIExpdmUgQW5pbWF0ZWQgU3ludGF4IFRydXNzIEJhY2tncm91bmRcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuZHJhd0FtYmllbnRUaXRsZVRydXNzKGN0eCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gNS4gQWN0aXZlIEdhbWVwbGF5IEdlb21ldHJpYyBUcnVzcyBDb25uZWN0b3JzXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy50cnVzc0xpbmtzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZHJhd0FjdGl2ZVRydXNzTGlua3MoY3R4KTtcbiAgICB9XG5cbiAgICAvLyA2LiBTaG9ja3dhdmVzICYgSW5rIFBhcnRpY2xlc1xuICAgIGZvciAoY29uc3Qgc3cgb2YgdGhpcy5zaG9ja3dhdmVzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgc3cuYWxwaGEpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3cuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzdy54LCBzdy55LCBzdy5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcC5hbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qmx1ZXByaW50R3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtaW5vciA9IDMyO1xuICAgIGNvbnN0IG1ham9yID0gMTI4O1xuXG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA1NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IG1pbm9yKSB7XG4gICAgICBjdHgubW92ZVRvKHggKyAwLjUsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgMC41LCBoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gaDsgeSArPSBtaW5vcikge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xMyknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IG1ham9yKSB7XG4gICAgICBjdHgubW92ZVRvKHggKyAwLjUsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4ICsgMC41LCBoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPD0gaDsgeSArPSBtYWpvcikge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1YnRsZSBjb29yZGluYXRlIHRpY2tzIGFsb25nIHRvcC9sZWZ0IG1hcmdpbnNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxOTcsIDI1NSwgMC4yMiknO1xuICAgIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgY29scyA9IE1hdGguY2VpbCh3IC8gbWFqb3IpO1xuICAgIGZvciAobGV0IGMgPSAxOyBjIDwgY29sczsgYysrKSB7XG4gICAgICBjdHguZmlsbFRleHQoYFgke2N9YCwgYyAqIG1ham9yICsgNCwgaCAtIDgpO1xuICAgIH1cbiAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKGggLyBtYWpvcik7XG4gICAgZm9yIChsZXQgciA9IDE7IHIgPCByb3dzOyByKyspIHtcbiAgICAgIGN0eC5maWxsVGV4dChgWSR7cn1gLCA2LCByICogbWFqb3IgLSA0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcmFmdGluZ0RlY29yKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFJvdGF0aW5nIHN1YnRsZSBkcmFmdGluZyBjb21wYXNzIHJpbmdzIGluIGNvcm5lcnNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wOSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuODg7XG4gICAgY29uc3QgY3kgPSBoICogMC4xNjtcbiAgICBjb25zdCByID0gTWF0aC5taW4odywgaCkgKiAwLjIyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgciwgdGhpcy50aW1lICogMC4wNiwgdGhpcy50aW1lICogMC4wNiArIE1hdGguUEkgKiAxLjQpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA2XSk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIgKiAwLjcyLCAtdGhpcy50aW1lICogMC4wOSwgLXRoaXMudGltZSAqIDAuMDkgKyBNYXRoLlBJICogMS42KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU3VidGxlIFgtcmF5IGhvcml6b250YWwgc3dlZXAgYmVhbVxuICAgIGNvbnN0IHN3ZWVwWSA9ICgodGhpcy50aW1lICogNDIpICUgKGggKyAxNjApKSAtIDgwO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgc3dlZXBZIC0gMzYsIDAsIHN3ZWVwWSArIDM2KTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCB0aGlzLnBoYXNlID09PSAncmVwYWlyJyA/ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuMDYpJyA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wNjUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCBzd2VlcFkgLSAzNiwgdywgNzIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QW1iaWVudFRpdGxlVHJ1c3MoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSBbXG4gICAgICB7IHg6IHcgKiAwLjEyLCB5OiBoICogMC4yOCwgY29sb3I6ICcjZjU5ZTBiJywgbGFiZWw6ICdQQVJUSUNJUElBTCcgfSxcbiAgICAgIHsgeDogdyAqIDAuMTYsIHk6IGggKiAwLjcyLCBjb2xvcjogJyNhNzhiZmEnLCBsYWJlbDogJ0FCU09MVVRFJyB9LFxuICAgICAgeyB4OiB3ICogMC41LCB5OiBoICogMC4xNiwgY29sb3I6ICcjMTBiOTgxJywgbGFiZWw6ICdDT1JFIFNQSU5FJyB9LFxuICAgICAgeyB4OiB3ICogMC44NiwgeTogaCAqIDAuMywgY29sb3I6ICcjZmI3MTg1JywgbGFiZWw6ICdBUFBPU0lUSVZFJyB9LFxuICAgICAgeyB4OiB3ICogMC44NCwgeTogaCAqIDAuNzQsIGNvbG9yOiAnIzM4YmRmOCcsIGxhYmVsOiAnU1VCT1JESU5BVEUnIH0sXG4gICAgXTtcblxuICAgIGNvbnN0IGFuaW1hdGVkID0gbm9kZXMubWFwKChuLCBpKSA9PiAoe1xuICAgICAgLi4ubixcbiAgICAgIHg6IG4ueCArIE1hdGguc2luKHRoaXMudGltZSAqIDAuNyArIGkgKiAxLjQpICogMTQsXG4gICAgICB5OiBuLnkgKyBNYXRoLmNvcyh0aGlzLnRpbWUgKiAwLjYgKyBpICogMS4xKSAqIDEwLFxuICAgIH0pKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gVHJ1c3MgdHJpYW5ndWxhdGlvbiBzdHJ1dHNcbiAgICBjb25zdCBwYWlycyA9IFtcbiAgICAgIFswLCAyXSxcbiAgICAgIFsxLCAyXSxcbiAgICAgIFsyLCAzXSxcbiAgICAgIFsyLCA0XSxcbiAgICAgIFswLCAxXSxcbiAgICAgIFszLCA0XSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW2FJZHgsIGJJZHhdIG9mIHBhaXJzKSB7XG4gICAgICBjb25zdCBhID0gYW5pbWF0ZWRbYUlkeF07XG4gICAgICBjb25zdCBiID0gYW5pbWF0ZWRbYklkeF07XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE5NywgMjU1LCAwLjE4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgICBjdHgubGluZVRvKGIueCwgYi55KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gVHJhdmVsaW5nIHB1bHNlIGJlYWQgYWxvbmcgc3RydXRcbiAgICAgIGNvbnN0IHQgPSAodGhpcy50aW1lICogMC4yOCArIGFJZHggKiAwLjIxKSAlIDE7XG4gICAgICBjb25zdCBieCA9IGEueCArIChiLnggLSBhLngpICogdDtcbiAgICAgIGNvbnN0IGJ5ID0gYS55ICsgKGIueSAtIGEueSkgKiB0O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGIuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjY1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhieCwgYnksIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIE5vZGUgam9pbnRzXG4gICAgZm9yIChjb25zdCBuIG9mIGFuaW1hdGVkKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTIsIDIxLCAzNiwgMC45KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBuLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG4ueCwgbi55LCA3LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gbi5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxUZXh0KG4ubGFiZWwsIG4ueCArIDEyLCBuLnkgKyA0KTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBY3RpdmVUcnVzc0xpbmtzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMudHJ1c3NMaW5rcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbGluayA9IHRoaXMudHJ1c3NMaW5rc1tpXTtcbiAgICAgIGNvbnN0IG1pZFkgPSAobGluay55MSArIGxpbmsueTIpICogMC41O1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBsaW5rLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGxpbmsuYWN0aXZlID8gMi4yIDogMS40O1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gbGluay5hY3RpdmUgPyAwLjg1IDogMC40MjtcblxuICAgICAgaWYgKGxpbmsuZGFzaGVkKSB7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNV0pO1xuICAgICAgICBjdHgubGluZURhc2hPZmZzZXQgPSAtdGhpcy50aW1lICogMjg7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgfVxuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGxpbmsueDEsIGxpbmsueTEpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8obGluay54MSwgbWlkWSwgbGluay54MiwgbWlkWSwgbGluay54MiwgbGluay55Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFJpdmV0ZWQgam9pbnQgZG90cyBhdCBlbmRzXG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGxpbmsuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGxpbmsueDEsIGxpbmsueTEsIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYyhsaW5rLngyLCBsaW5rLnkyLCAzLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHbG93aW5nU3RhbXAoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5zdGFtcC5lbGFwc2VkO1xuICAgIC8vIFNwcmluZyBzbGFtIGN1cnZlOiBkcm9wcyBmcm9tIHNjYWxlIDIuMiAtPiAxLjAgaW4gMC4xNnNcbiAgICBjb25zdCBzbGFtID0gTWF0aC5taW4oMSwgdCAvIDAuMTYpO1xuICAgIGNvbnN0IGVhc2VkID0gMSAtIE1hdGgucG93KDEgLSBzbGFtLCAzKTtcbiAgICBjb25zdCBzY2FsZSA9IDIuMSAtIDEuMSAqIGVhc2VkO1xuICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgdCAvIDAuMDgpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMuc3RhbXAueCwgdGhpcy5zdGFtcC55KTtcbiAgICBjdHgucm90YXRlKHRoaXMuc3RhbXAuYW5nbGUpO1xuICAgIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhICogMC45NDtcblxuICAgIC8vIE91dGVyIGx1bWlub3VzIGdsb3dcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgxNiwgMTg1LCAxMjksIDAuNzUpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDIyO1xuXG4gICAgY29uc3QgdyA9IDIyMDtcbiAgICBjb25zdCBoID0gODQ7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDQ0LCAzNCwgMC44NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzRkMzk5JztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBibHVlcHJpbnQgYm9yZGVyXG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgMjMxLCAxODMsIDAuNyknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtdyAvIDIgKyA3LCAtaCAvIDIgKyA3LCB3IC0gMTQsIGggLSAxNCwgNik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWFpbiBzdGFtcCB0aXRsZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZlZTdiNyc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDMwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGhpcy5zdGFtcC5sYWJlbCwgMCwgLTgpO1xuXG4gICAgLy8gU3VibGFiZWxcbiAgICBjdHguZmlsbFN0eWxlID0gJyNhN2YzZDAnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dCh0aGlzLnN0YW1wLnN1YmxhYmVsLCAwLCAyMCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHIsIHkpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyB3LCB5LCB4ICsgdywgeSArIHIpO1xuICAgIGN0eC5saW5lVG8oeCArIHcsIHkgKyBoIC0gcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHIsIHkgKyBoKTtcbiAgICBjdHgubGluZVRvKHggKyByLCB5ICsgaCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSArIGgsIHgsIHkgKyBoIC0gcik7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCwgeSwgeCArIHIsIHkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTGV2ZWxEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAnbWFyaXRpbWUtbGVkZ2VyJyxcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ1RoZSBNYXJpdGltZSBMZWRnZXInLFxuICAgIHNvdXJjZU1ldGE6ICdBUkNISVZFIDAxIC8vIDE4NDcgQ1VTVE9NUyBDSFJPTklDTEUnLFxuICAgIHNrZWxldG9uUHJldmlldzogJ1RoZSB3ZWF0aGVyZWQgbGVkZ2VycyByZXZlYWwgYSBjbGFuZGVzdGluZSB0cmFkZSByb3V0ZS4nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDEtczEnLFxuICAgICAgICB0eXBlOiAnc3BpbmUnLFxuICAgICAgICB0ZXh0OiAnVGhlIHdlYXRoZXJlZCBsZWRnZXJzLCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wxLW0xJyxcbiAgICAgICAgdHlwZTogJ2FwcG9zaXRpdmUnLFxuICAgICAgICB0ZXh0OiAnYSBzZXZlbi12b2x1bWUgY2hyb25pY2xlIG9mIEVhc3QgSW5kaWEgc3BpY2UgdGFyaWZmcyBhbmQgY29hc3RhbCB0b2xscywnLFxuICAgICAgICBzaG9ydExhYmVsOiAnQVBQT1NJVElWRScsXG4gICAgICAgIGhpbnQ6ICdSZW5hbWVzIFwiVGhlIHdlYXRoZXJlZCBsZWRnZXJzXCIgYXMgYSBzZXZlbi12b2x1bWUgY2hyb25pY2xlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wxLW0yJyxcbiAgICAgICAgdHlwZTogJ3BhcnRpY2lwaWFsJyxcbiAgICAgICAgdGV4dDogJ2Rpc2NvdmVyZWQgYmVuZWF0aCB0aGUgZmxvb3Jib2FyZHMgb2YgdGhlIGFiYW5kb25lZCBjdXN0b21zIGhvdXNlLCcsXG4gICAgICAgIHNob3J0TGFiZWw6ICdQQVJUSUNJUElBTCcsXG4gICAgICAgIGhpbnQ6ICdCZWdpbnMgd2l0aCB0aGUgcGFzdCBwYXJ0aWNpcGxlIFwiZGlzY292ZXJlZFwiIHRvIG1vZGlmeSBcImxlZGdlcnNcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMS1tMycsXG4gICAgICAgIHR5cGU6ICdhYnNvbHV0ZScsXG4gICAgICAgIHRleHQ6ICd0aGVpciBjcmltc29uIHdheCBzZWFscyBzdGlsbCBpbnRhY3QgYWZ0ZXIgYSBjZW50dXJ5LCcsXG4gICAgICAgIHNob3J0TGFiZWw6ICdBQlNPTFVURScsXG4gICAgICAgIGhpbnQ6ICdOb3VuIChcInRoZWlyIGNyaW1zb24gd2F4IHNlYWxzXCIpICsgbW9kaWZpZXIgZGVzY3JpYmluZyB0aGUgd2hvbGUgc2NlbmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDEtczInLFxuICAgICAgICB0eXBlOiAnc3BpbmUnLFxuICAgICAgICB0ZXh0OiAne3JlcGFpcn0gYSBjbGFuZGVzdGluZSB0cmFkZSByb3V0ZScsXG4gICAgICAgIHJlcGFpcjoge1xuICAgICAgICAgIGlkOiAnbDEtcjEnLFxuICAgICAgICAgIHdyb25nVGV4dDogJ3JldmVhbHMnLFxuICAgICAgICAgIGNvcnJlY3RUZXh0OiAncmV2ZWFsJyxcbiAgICAgICAgICBvcHRpb25zOiBbJ3JldmVhbHMnLCAncmV2ZWFsJywgJ2hhcyByZXZlYWxlZCddLFxuICAgICAgICAgIHByb21wdDogJ01hdGNoIHRoZSB2ZXJiIHRvIHRoZSBkaXN0YW50IENvcmUgU3ViamVjdCAoXCJUaGUgd2VhdGhlcmVkIGxlZGdlcnNcIik6JyxcbiAgICAgICAgICBydWxlRXhwbGFuYXRpb246XG4gICAgICAgICAgICAnTG9uZy1zcGFuIFN1YmplY3QtVmVyYiBBZ3JlZW1lbnQ6IFBsdXJhbCBzdWJqZWN0IFwiVGhlIHdlYXRoZXJlZCBsZWRnZXJzXCIgcmVxdWlyZXMgcGx1cmFsIHZlcmIgXCJyZXZlYWxcIiBhY3Jvc3MgMjYgaW50ZXJ2ZW5pbmcgd29yZHMuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDEtbTQnLFxuICAgICAgICB0eXBlOiAnc3Vib3JkaW5hdGUnLFxuICAgICAgICB0ZXh0OiAndGhhdCB0aGUgYWRtaXJhbHR5IGhhZCBvZmZpY2lhbGx5IGRlbmllZC4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnU1VCT1JESU5BVEUnLFxuICAgICAgICBoaW50OiAnRGVwZW5kZW50IHJlbGF0aXZlIGNsYXVzZSBpbnRyb2R1Y2VkIGJ5IFwidGhhdFwiIHdpdGggc3ViamVjdCBcInRoZSBhZG1pcmFsdHlcIi4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHBhcmFwaHJhc2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDEtcDEnLFxuICAgICAgICB0ZXh0OiAnT2xkIGN1c3RvbXMgbGVkZ2VycyBmb3VuZCB3aXRoIHVuYnJva2VuIHNlYWxzIHByb3ZlIHRoYXQgYSBzZWNyZXQgdHJhZGUgcm91dGUgZXhpc3RlZCBkZXNwaXRlIHRoZSBuYXZ5XHUyMDE5cyBvZmZpY2lhbCBkZW5pYWxzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCBtYXRjaDogcHJlc2VydmVzIHRoZSBjb3JlIGNsYWltLCB0aGUgdW5icm9rZW4gc2VhbHMsIGFuZCB0aGUgYWRtaXJhbHR5XHUyMDE5cyBkZW5pYWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDEtcDInLFxuICAgICAgICB0ZXh0OiAnVGhlIGFkbWlyYWx0eSBkaXNjb3ZlcmVkIHNldmVuIGhpZGRlbiBzcGljZSBsZWRnZXJzIGFuZCB1c2VkIHRoZW0gdG8gc2h1dCBkb3duIGNvYXN0YWwgdG9sbHMgZm9yIGEgY2VudHVyeS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ01pc2F0dHJpYnV0ZXMgdGhlIGFjdGlvbjogdGhlIGFkbWlyYWx0eSBkZW5pZWQgdGhlIHJvdXRlIHJhdGhlciB0aGFuIGRpc2NvdmVyaW5nIHRoZSBsZWRnZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wxLXAzJyxcbiAgICAgICAgdGV4dDogJ0JlY2F1c2UgdGhlaXIgd2F4IHNlYWxzIHdlcmUgYnJva2VuLCB0aGUgY3VzdG9tcyBsZWRnZXJzIGNvdWxkIG5vdCBjb25maXJtIGFueSBzZWNyZXQgc3BpY2UgdGFyaWZmcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ0NvbnRyYWRpY3RzIHRoZSBhYnNvbHV0ZSBwaHJhc2U6IHRoZSBzZWFscyB3ZXJlIGludGFjdCwgYW5kIHRoZSBsZWRnZXJzIGRvIHJldmVhbCB0aGUgcm91dGUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICB7XG4gICAgaWQ6ICdvYnNlcnZhdG9yeS1kb21lJyxcbiAgICBpbmRleDogMSxcbiAgICB0aXRsZTogJ1RoZSBPYnNlcnZhdG9yeSBEb21lJyxcbiAgICBzb3VyY2VNZXRhOiAnQVJDSElWRSAwMiAvLyAxODgyIEFTVFJPTk9NSUNBTCBOT1RFUycsXG4gICAgc2tlbGV0b25QcmV2aWV3OiAnVGhlIGFzdHJvbm9tZXIgYW5kIGhlciB0d28gYXNzaXN0YW50cyB3ZXJlIGRvY3VtZW50aW5nIGEgc3VidGxlIG9yYml0YWwgZHJpZnQuJyxcbiAgICBzZWdtZW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wyLW0xJyxcbiAgICAgICAgdHlwZTogJ3BhcnRpY2lwaWFsJyxcbiAgICAgICAgdGV4dDogJ0NoYXJ0aW5nIGZhaW50IG5lYnVsYWUgdGhyb3VnaCB0aGUgd2ludGVyIGZyb3N0LCcsXG4gICAgICAgIHNob3J0TGFiZWw6ICdQQVJUSUNJUElBTCcsXG4gICAgICAgIGhpbnQ6ICdCZWdpbnMgd2l0aCB0aGUgcHJlc2VudCBwYXJ0aWNpcGxlIFwiQ2hhcnRpbmdcIiB0byBkZXNjcmliZSB0aGUgb2JzZXJ2ZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wyLXMxJyxcbiAgICAgICAgdHlwZTogJ3NwaW5lJyxcbiAgICAgICAgdGV4dDogJ3RoZSBhc3Ryb25vbWVyIGFuZCBoZXIgdHdvIGFzc2lzdGFudHMsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDItbTInLFxuICAgICAgICB0eXBlOiAnYXBwb3NpdGl2ZScsXG4gICAgICAgIHRleHQ6ICdhIHRyaW8gb2Ygc2VsZi10YXVnaHQgbWF0aGVtYXRpY2lhbnMgZnJvbSBFZGluYnVyZ2gsJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0FQUE9TSVRJVkUnLFxuICAgICAgICBoaW50OiAnTm91biBwaHJhc2UgcmVuYW1pbmcgXCJ0aGUgYXN0cm9ub21lciBhbmQgaGVyIHR3byBhc3Npc3RhbnRzXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDItbTMnLFxuICAgICAgICB0eXBlOiAnYWJzb2x1dGUnLFxuICAgICAgICB0ZXh0OiAndGhlIGJyYXNzIHRlbGVzY29wZSBjYWxpYnJhdGVkIHRvIHRoZSBmcmVlemluZyBtZXJpZGlhbiwnLFxuICAgICAgICBzaG9ydExhYmVsOiAnQUJTT0xVVEUnLFxuICAgICAgICBoaW50OiAnSW5kZXBlbmRlbnQgbm91biAoXCJ0aGUgYnJhc3MgdGVsZXNjb3BlXCIpICsgcGFydGljaXBsZSAoXCJjYWxpYnJhdGVkXCIpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wyLXMyJyxcbiAgICAgICAgdHlwZTogJ3NwaW5lJyxcbiAgICAgICAgdGV4dDogJ3tyZXBhaXJ9IGRvY3VtZW50aW5nIGEgc3VidGxlIG9yYml0YWwgZHJpZnQnLFxuICAgICAgICByZXBhaXI6IHtcbiAgICAgICAgICBpZDogJ2wyLXIxJyxcbiAgICAgICAgICB3cm9uZ1RleHQ6ICd3YXMnLFxuICAgICAgICAgIGNvcnJlY3RUZXh0OiAnd2VyZScsXG4gICAgICAgICAgb3B0aW9uczogWyd3YXMnLCAnd2VyZScsICdpcyddLFxuICAgICAgICAgIHByb21wdDogJ0NoZWNrIHRoZSBjb21wb3VuZCBDb3JlIFN1YmplY3QgKFwidGhlIGFzdHJvbm9tZXIgYW5kIGhlciB0d28gYXNzaXN0YW50c1wiKTonLFxuICAgICAgICAgIHJ1bGVFeHBsYW5hdGlvbjpcbiAgICAgICAgICAgICdDb21wb3VuZCBTdWJqZWN0IEFncmVlbWVudDogVHdvIHN1YmplY3RzIGpvaW5lZCBieSBcImFuZFwiIGZvcm0gYSBwbHVyYWwgc3ViamVjdCByZXF1aXJpbmcgXCJ3ZXJlXCIgKG5vdCBzaW5ndWxhciBcIndhc1wiKS4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMi1tNCcsXG4gICAgICAgIHR5cGU6ICdzdWJvcmRpbmF0ZScsXG4gICAgICAgIHRleHQ6ICd3aGljaCBjb250cmFkaWN0ZWQgZXZlcnkgcHVibGlzaGVkIGFsbWFuYWMgb2YgdGhlIGRlY2FkZS4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnU1VCT1JESU5BVEUnLFxuICAgICAgICBoaW50OiAnRGVwZW5kZW50IGNsYXVzZSBpbnRyb2R1Y2VkIGJ5IFwid2hpY2hcIiB3aXRoIGl0cyBvd24gdmVyYiBcImNvbnRyYWRpY3RlZFwiLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGFyYXBocmFzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMi1wMScsXG4gICAgICAgIHRleHQ6ICdQdWJsaXNoZWQgYWxtYW5hY3MgZnJvbSBFZGluYnVyZ2ggZm9yY2VkIHRoZSBhc3Ryb25vbWVyIHRvIHJlY2FsaWJyYXRlIGhlciBicmFzcyB0ZWxlc2NvcGUgZHVyaW5nIHdpbnRlci4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ0ZsaXBzIGNhdXNlIGFuZCBlZmZlY3Q6IHRoZSBvcmJpdGFsIGRyaWZ0IGNvbnRyYWRpY3RlZCB0aGUgYWxtYW5hY3MsIG5vdCB2aWNlIHZlcnNhLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wyLXAyJyxcbiAgICAgICAgdGV4dDogJ1dpdGggdGhlaXIgdGVsZXNjb3BlIGNhcmVmdWxseSBhbGlnbmVkLCB0aGUgYXN0cm9ub21lciBhbmQgaGVyIHR3byBhc3Npc3RhbnRzIHJlY29yZGVkIGEgc2xpZ2h0IG9yYml0YWwgc2hpZnQgdGhhdCBkaXNwcm92ZWQgZXhpc3Rpbmcgc3RhciBjaGFydHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ0NyeXN0YWwgY2xlYXI6IGFjY3VyYXRlbHkgY29udmV5cyB0aGUgdGVhbSwgdGhlIGNhbGlicmF0ZWQgaW5zdHJ1bWVudCwgYW5kIHRoZSBjb250cmFkaWN0b3J5IGZpbmRpbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDItcDMnLFxuICAgICAgICB0ZXh0OiAnVGhyZWUgbWF0aGVtYXRpY2lhbnMgY29uZmlybWVkIHRoYXQgZXZlcnkgYWxtYW5hYyBvZiB0aGUgZGVjYWRlIGFjY3VyYXRlbHkgcHJlZGljdGVkIHRoZSB3aW50ZXIgbmVidWxhZS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ1JldmVyc2VzIHRoZSBtZWFuaW5nOiB0aGVpciBvYnNlcnZhdGlvbnMgY29udHJhZGljdGVkIHRoZSBwdWJsaXNoZWQgYWxtYW5hY3MuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICB7XG4gICAgaWQ6ICdib3RhbmljYWwtdHJlYXRpc2UnLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnVGhlIEFscGluZSBMaWNoZW5zJyxcbiAgICBzb3VyY2VNZXRhOiAnQVJDSElWRSAwMyAvLyAxODU5IEJPVEFOSUNBTCBUUkVBVElTRScsXG4gICAgc2tlbGV0b25QcmV2aWV3OiAnVGhlIGFscGluZSBsaWNoZW5zIHRocml2ZSB3aXRob3V0IHNvaWwuJyxcbiAgICBzZWdtZW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wzLW0xJyxcbiAgICAgICAgdHlwZTogJ3N1Ym9yZGluYXRlJyxcbiAgICAgICAgdGV4dDogJ0FsdGhvdWdoIHRoZSBnbGFjaWFsIHdpbmRzIHNjb3VyZWQgdGhlIHZvbGNhbmljIHJpZGdlLCcsXG4gICAgICAgIHNob3J0TGFiZWw6ICdTVUJPUkRJTkFURScsXG4gICAgICAgIGhpbnQ6ICdBZHZlcmJpYWwgZGVwZW5kZW50IGNsYXVzZSBzdGFydGluZyB3aXRoIHRoZSBzdWJvcmRpbmF0aW5nIGNvbmp1bmN0aW9uIFwiQWx0aG91Z2hcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMy1zMScsXG4gICAgICAgIHR5cGU6ICdzcGluZScsXG4gICAgICAgIHRleHQ6ICd0aGUgYWxwaW5lIGxpY2hlbnMsJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDMtbTInLFxuICAgICAgICB0eXBlOiAnYXBwb3NpdGl2ZScsXG4gICAgICAgIHRleHQ6ICdkZWxpY2F0ZSBzeW1iaW90aWMgb3JnYW5pc21zIG9mIGZ1bmd1cyBhbmQgYWxnYWUsJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0FQUE9TSVRJVkUnLFxuICAgICAgICBoaW50OiAnRGVmaW5lcyBhbmQgcmVuYW1lcyBcInRoZSBhbHBpbmUgbGljaGVuc1wiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wzLW0zJyxcbiAgICAgICAgdHlwZTogJ3BhcnRpY2lwaWFsJyxcbiAgICAgICAgdGV4dDogJ2NsaW5naW5nIHRlbmFjaW91c2x5IHRvIGlyb24tcmljaCBiYXNhbHQsJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1BBUlRJQ0lQSUFMJyxcbiAgICAgICAgaGludDogJ1ByZXNlbnQgcGFydGljaXBsZSBcImNsaW5naW5nXCIgbW9kaWZ5aW5nIHRoZSBsaWNoZW5zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wzLXMyJyxcbiAgICAgICAgdHlwZTogJ3NwaW5lJyxcbiAgICAgICAgdGV4dDogJ3tyZXBhaXJ9IHdpdGhvdXQgc29pbCwnLFxuICAgICAgICByZXBhaXI6IHtcbiAgICAgICAgICBpZDogJ2wzLXIxJyxcbiAgICAgICAgICB3cm9uZ1RleHQ6ICd0aHJpdmVzJyxcbiAgICAgICAgICBjb3JyZWN0VGV4dDogJ3Rocml2ZScsXG4gICAgICAgICAgb3B0aW9uczogWyd0aHJpdmVzJywgJ3Rocml2ZScsICdoYXMgdGhyaXZlZCddLFxuICAgICAgICAgIHByb21wdDogJ0FsaWduIHRoZSBtYWluIHZlcmIgd2l0aCBwbHVyYWwgc3ViamVjdCBcInRoZSBhbHBpbmUgbGljaGVuc1wiOicsXG4gICAgICAgICAgcnVsZUV4cGxhbmF0aW9uOlxuICAgICAgICAgICAgJ1N1YmplY3QtVmVyYiBBZ3JlZW1lbnQ6IFBsdXJhbCBzdWJqZWN0IFwidGhlIGFscGluZSBsaWNoZW5zXCIgdGFrZXMgdGhlIHBsdXJhbCB2ZXJiIFwidGhyaXZlXCIuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDMtbTQnLFxuICAgICAgICB0eXBlOiAnYWJzb2x1dGUnLFxuICAgICAgICB0ZXh0OiAne3JlcGFpcn0gcGFsZSBmaWxhbWVudHMgYWJzb3JiaW5nIG1pc3QgZGlyZWN0bHkgZnJvbSB0aGUgY2xvdWRzLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdBQlNPTFVURScsXG4gICAgICAgIGhpbnQ6ICdOb3VuIChcInBhbGUgZmlsYW1lbnRzXCIpICsgcGFydGljaXBsZSAoXCJhYnNvcmJpbmdcIikgYWRkaW5nIGF0bW9zcGhlcmljIGRldGFpbC4nLFxuICAgICAgICByZXBhaXI6IHtcbiAgICAgICAgICBpZDogJ2wzLXIyJyxcbiAgICAgICAgICB3cm9uZ1RleHQ6ICdpdHMnLFxuICAgICAgICAgIGNvcnJlY3RUZXh0OiAndGhlaXInLFxuICAgICAgICAgIG9wdGlvbnM6IFsnaXRzJywgJ3RoZWlyJywgJ2hpcyddLFxuICAgICAgICAgIHByb21wdDogJ1JlcGFpciB0aGUgcHJvbm91biBpbiB0aGUgYWJzb2x1dGUgcGhyYXNlIHRvIG1hdGNoIFwidGhlIGFscGluZSBsaWNoZW5zXCI6JyxcbiAgICAgICAgICBydWxlRXhwbGFuYXRpb246XG4gICAgICAgICAgICAnUHJvbm91bi1BbnRlY2VkZW50IEFncmVlbWVudDogUGx1cmFsIGFudGVjZWRlbnQgXCJ0aGUgYWxwaW5lIGxpY2hlbnNcIiByZXF1aXJlcyBwbHVyYWwgcG9zc2Vzc2l2ZSBcInRoZWlyXCIuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwYXJhcGhyYXNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wzLXAxJyxcbiAgICAgICAgdGV4dDogJ0Rlc3BpdGUgZmllcmNlIG1vdW50YWluIHdpbmRzLCBhbHBpbmUgbGljaGVucyBzdXJ2aXZlIHdpdGhvdXQgc29pbCBvbiB2b2xjYW5pYyByb2NrIGJ5IGRyYXdpbmcgbW9pc3R1cmUgc3RyYWlnaHQgZnJvbSB0aGUgY2xvdWRzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTcG90IG9uOiBjYXB0dXJlcyB0aGUgY29uY2Vzc2lvbiwgY29yZSBzdXJ2aXZhbCB3aXRob3V0IHNvaWwsIGFuZCBtaXN0IGFic29ycHRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDMtcDInLFxuICAgICAgICB0ZXh0OiAnR2xhY2lhbCB3aW5kcyBzdHJpcHBlZCB0aGUgYWxwaW5lIGxpY2hlbnMgb2ZmIHRoZSBiYXNhbHQgcmlkZ2UgdW50aWwgZnJlc2ggc29pbCBmb3JtZWQgZnJvbSB2b2xjYW5pYyBjbG91ZHMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdEaXN0b3J0cyB0aGUgY29yZSBzcGluZTogdGhlIGxpY2hlbnMgY2xpbmcgdGlnaHRseSBhbmQgdGhyaXZlIHdpdGhvdXQgc29pbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMy1wMycsXG4gICAgICAgIHRleHQ6ICdCZWNhdXNlIGZ1bmd1cyBhbmQgYWxnYWUgY2Fubm90IHNoYXJlIG1vaXN0dXJlLCBhbHBpbmUgbGljaGVucyBvbmx5IGdyb3cgaW4gc2hlbHRlcmVkIHZhbGxleXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdDb250cmFkaWN0cyBib3RoIFwic3ltYmlvdGljXCIgYW5kIHRoZSB2b2xjYW5pYyByaWRnZSBzZXR0aW5nLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnY2l2aWMtYXF1ZWR1Y3QnLFxuICAgIGluZGV4OiAzLFxuICAgIHRpdGxlOiAnVGhlIENpdmljIEFxdWVkdWN0JyxcbiAgICBzb3VyY2VNZXRhOiAnQVJDSElWRSAwNCAvLyBFTkdJTkVFUklORyBNT05PR1JBUEgnLFxuICAgIHNrZWxldG9uUHJldmlldzogJ1RoZSBzZXJpZXMgb2YgdmF1bHRlZCBzdG9uZSBhcmNoZXMgaGFzIG91dGxhc3RlZCB0aGUgZW1waXJlLicsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNC1tMScsXG4gICAgICAgIHR5cGU6ICdwYXJ0aWNpcGlhbCcsXG4gICAgICAgIHRleHQ6ICdFbmdpbmVlcmVkIHRvIGNhcnJ5IG1vdW50YWluIHNwcmluZyB3YXRlciBhY3Jvc3MgZm9ydHkgbWlsZXMgb2YgYXJpZCBsaW1lc3RvbmUsJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1BBUlRJQ0lQSUFMJyxcbiAgICAgICAgaGludDogJ1Bhc3QgcGFydGljaXBsZSBcIkVuZ2luZWVyZWRcIiBtb2RpZnlpbmcgdGhlIGFxdWVkdWN0IHN0cnVjdHVyZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNC1zMScsXG4gICAgICAgIHR5cGU6ICdzcGluZScsXG4gICAgICAgIHRleHQ6ICd0aGUgc2VyaWVzIG9mIHZhdWx0ZWQgc3RvbmUgYXJjaGVzLCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w0LW0yJyxcbiAgICAgICAgdHlwZTogJ2FwcG9zaXRpdmUnLFxuICAgICAgICB0ZXh0OiAnYSBtb251bWVudCB0byBwcm92aW5jaWFsIHN1cnZleWluZyBhbmQgaHlkcmF1bGljIGNhbGN1bHVzLCcsXG4gICAgICAgIHNob3J0TGFiZWw6ICdBUFBPU0lUSVZFJyxcbiAgICAgICAgaGludDogJ1JlbmFtZXMgXCJ0aGUgc2VyaWVzIG9mIHZhdWx0ZWQgc3RvbmUgYXJjaGVzXCIgYXMgYSBtb251bWVudC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNC1zMicsXG4gICAgICAgIHR5cGU6ICdzcGluZScsXG4gICAgICAgIHRleHQ6ICd7cmVwYWlyfSBvdXRsYXN0ZWQgdGhlIGVtcGlyZScsXG4gICAgICAgIHJlcGFpcjoge1xuICAgICAgICAgIGlkOiAnbDQtcjEnLFxuICAgICAgICAgIHdyb25nVGV4dDogJ2hhdmUnLFxuICAgICAgICAgIGNvcnJlY3RUZXh0OiAnaGFzJyxcbiAgICAgICAgICBvcHRpb25zOiBbJ2hhdmUnLCAnaGFzJywgJ3dlcmUnXSxcbiAgICAgICAgICBwcm9tcHQ6ICdJZGVudGlmeSB0aGUgdHJ1ZSBzaW5ndWxhciBoZWFkIG5vdW4gaW4gXCJ0aGUgc2VyaWVzIG9mIHZhdWx0ZWQgc3RvbmUgYXJjaGVzXCI6JyxcbiAgICAgICAgICBydWxlRXhwbGFuYXRpb246XG4gICAgICAgICAgICAnUHJlcG9zaXRpb25hbCBUcmFwOiBUaGUgaGVhZCBzdWJqZWN0IGlzIHNpbmd1bGFyIFwic2VyaWVzXCIgKG5vdCB0aGUgb2JqZWN0IG9mIHRoZSBwcmVwb3NpdGlvbiBcImFyY2hlc1wiKSwgc28gaXQgcmVxdWlyZXMgc2luZ3VsYXIgXCJoYXNcIi4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNC1tMycsXG4gICAgICAgIHR5cGU6ICdzdWJvcmRpbmF0ZScsXG4gICAgICAgIHRleHQ6ICd0aGF0IGNvbW1pc3Npb25lZCB7cmVwYWlyfSwnLFxuICAgICAgICBzaG9ydExhYmVsOiAnU1VCT1JESU5BVEUnLFxuICAgICAgICBoaW50OiAnUmVsYXRpdmUgY2xhdXNlIChcInRoYXQgY29tbWlzc2lvbmVkLi4uXCIpIGRlZmluaW5nIFwidGhlIGVtcGlyZVwiLicsXG4gICAgICAgIHJlcGFpcjoge1xuICAgICAgICAgIGlkOiAnbDQtcjInLFxuICAgICAgICAgIHdyb25nVGV4dDogJ3RoZW0nLFxuICAgICAgICAgIGNvcnJlY3RUZXh0OiAnaXQnLFxuICAgICAgICAgIG9wdGlvbnM6IFsndGhlbScsICdpdCcsICd0aG9zZSddLFxuICAgICAgICAgIHByb21wdDogJ01hdGNoIHRoZSBwcm9ub3VuIHRvIHRoZSBzaW5ndWxhciBoZWFkIG5vdW4gXCJ0aGUgc2VyaWVzXCI6JyxcbiAgICAgICAgICBydWxlRXhwbGFuYXRpb246XG4gICAgICAgICAgICAnUHJvbm91biBBZ3JlZW1lbnQ6IFNpbmNlIFwidGhlIHNlcmllc1wiIGlzIHNpbmd1bGFyLCB0aGUgcHJvbm91biByZWZlcnJpbmcgYmFjayB0byBpdCBtdXN0IGJlIHNpbmd1bGFyIFwiaXRcIi4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNC1tNCcsXG4gICAgICAgIHR5cGU6ICdhYnNvbHV0ZScsXG4gICAgICAgIHRleHQ6ICdpdHMgbW9ydGFyIGhhcmRlbmVkIGludG8gYXJ0aWZpY2lhbCBzdG9uZSBieSB2b2xjYW5pYyBhc2guJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0FCU09MVVRFJyxcbiAgICAgICAgaGludDogJ05vdW4gKFwiaXRzIG1vcnRhclwiKSArIHBhcnRpY2lwbGUgKFwiaGFyZGVuZWRcIikgZXhwbGFpbmluZyBpdHMgZHVyYWJpbGl0eS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHBhcmFwaHJhc2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDQtcDEnLFxuICAgICAgICB0ZXh0OiAnVm9sY2FuaWMgYXNoIGRlc3Ryb3llZCBmb3J0eSBtaWxlcyBvZiBsaW1lc3RvbmUgYXJjaGVzIHNob3J0bHkgYWZ0ZXIgdGhlIGVtcGlyZSBjb2xsYXBzZWQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdPcHBvc2l0ZSBtZWFuaW5nOiB2b2xjYW5pYyBhc2ggaGFyZGVuZWQgdGhlIG1vcnRhciwgaGVscGluZyB0aGUgYXF1ZWR1Y3Qgb3V0bGFzdCB0aGUgZW1waXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w0LXAyJyxcbiAgICAgICAgdGV4dDogJ0J1aWx0IHRvIGNhcnJ5IHNwcmluZyB3YXRlciBmb3J0eSBtaWxlcyB1c2luZyB2b2xjYW5pYy1hc2ggbW9ydGFyLCB0aGUgdmF1bHRlZCBzdG9uZSBhcXVlZHVjdCBoYXMgc3Vydml2ZWQgbG9uZ2VyIHRoYW4gdGhlIGVtcGlyZSB0aGF0IGJ1aWx0IGl0LicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdBY2N1cmF0ZSBhbmQgY29uY2lzZTogcHJlc2VydmVzIHRoZSBlbmdpbmVlcmluZyBwdXJwb3NlLCBkdXJhYmlsaXR5LCBhbmQgc3Vydml2YWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDQtcDMnLFxuICAgICAgICB0ZXh0OiAnUHJvdmluY2lhbCBzdXJ2ZXlvcnMgYWJhbmRvbmVkIHRoZSBzdG9uZSBhcmNoZXMgYmVjYXVzZSBtb3VudGFpbiBzcHJpbmcgd2F0ZXIgY291bGQgbm90IGNyb3NzIGFyaWQgbGltZXN0b25lLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnQ29udHJhZGljdHMgdGhlIHRleHQ6IHRoZSBhcmNoZXMgd2VyZSBlbmdpbmVlcmVkIHNwZWNpZmljYWxseSB0byBjYXJyeSB3YXRlciBhY3Jvc3MgbGltZXN0b25lLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnY29uc3RpdHV0aW9uYWwtZGViYXRlJyxcbiAgICBpbmRleDogNCxcbiAgICB0aXRsZTogJ1RoZSBBc3NlbWJseSBEZWFkbG9jaycsXG4gICAgc291cmNlTWV0YTogJ0FSQ0hJVkUgMDUgLy8gMTg2OCBQQVJMSUFNRU5UQVJZIFJFQ09SRCcsXG4gICAgc2tlbGV0b25QcmV2aWV3OiAnTmVpdGhlciB0aGUgc2VuaW9yIG1hZ2lzdHJhdGUgbm9yIHRoZSBwcm92aW5jaWFsIGVudm95IHdhcyB3aWxsaW5nIHRvIGVuZG9yc2UgdGhlIHRhcmlmZi4nLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDUtbTEnLFxuICAgICAgICB0eXBlOiAncGFydGljaXBpYWwnLFxuICAgICAgICB0ZXh0OiAnQXNzZW1ibGVkIGluc2lkZSB0aGUgY2FuZGxlbGl0IGNoYW1iZXIgYWZ0ZXIgd2Vla3Mgb2YgZGVhZGxvY2ssJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1BBUlRJQ0lQSUFMJyxcbiAgICAgICAgaGludDogJ1Bhc3QgcGFydGljaXBsZSBcIkFzc2VtYmxlZFwiIGRlc2NyaWJpbmcgdGhlIG9mZmljaWFscy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNS1zMScsXG4gICAgICAgIHR5cGU6ICdzcGluZScsXG4gICAgICAgIHRleHQ6ICduZWl0aGVyIHRoZSBzZW5pb3IgbWFnaXN0cmF0ZSBub3IgdGhlIHByb3ZpbmNpYWwgZW52b3ksJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDUtbTInLFxuICAgICAgICB0eXBlOiAnYXBwb3NpdGl2ZScsXG4gICAgICAgIHRleHQ6ICdzZWFzb25lZCB2ZXRlcmFucyBvZiBwYXJsaWFtZW50YXJ5IGNvbXByb21pc2UsJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0FQUE9TSVRJVkUnLFxuICAgICAgICBoaW50OiAnUmVuYW1lcyBib3RoIG9mZmljaWFscyBhcyBcInNlYXNvbmVkIHZldGVyYW5zXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDUtczInLFxuICAgICAgICB0eXBlOiAnc3BpbmUnLFxuICAgICAgICB0ZXh0OiAne3JlcGFpcn0gd2lsbGluZyB0byBlbmRvcnNlIHRoZSB0YXJpZmYnLFxuICAgICAgICByZXBhaXI6IHtcbiAgICAgICAgICBpZDogJ2w1LXIxJyxcbiAgICAgICAgICB3cm9uZ1RleHQ6ICd3ZXJlJyxcbiAgICAgICAgICBjb3JyZWN0VGV4dDogJ3dhcycsXG4gICAgICAgICAgb3B0aW9uczogWyd3ZXJlJywgJ3dhcycsICdhcmUnXSxcbiAgICAgICAgICBwcm9tcHQ6ICdBcHBseSB0aGUgXCJuZWl0aGVyLi4ubm9yXCIgcHJveGltaXR5IHJ1bGUgd2l0aCBzaW5ndWxhciBcInRoZSBwcm92aW5jaWFsIGVudm95XCI6JyxcbiAgICAgICAgICBydWxlRXhwbGFuYXRpb246XG4gICAgICAgICAgICAnQ29ycmVsYXRpdmUgQ29uanVuY3Rpb24gUnVsZTogV2l0aCBcIm5laXRoZXIgWCBub3IgWVwiLCB0aGUgdmVyYiBtYXRjaGVzIHRoZSBuZWFyZXIgc3ViamVjdCAoXCJ0aGUgcHJvdmluY2lhbCBlbnZveVwiIFx1MjE5MiBzaW5ndWxhciBcIndhc1wiKS4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNS1tMycsXG4gICAgICAgIHR5cGU6ICdzdWJvcmRpbmF0ZScsXG4gICAgICAgIHRleHQ6ICd0aGF0IHRoZSB0cmVhc3VyeSBib2FyZCB7cmVwYWlyfSBkcmFmdGVkIGluIHNlY3JldCwnLFxuICAgICAgICBzaG9ydExhYmVsOiAnU1VCT1JESU5BVEUnLFxuICAgICAgICBoaW50OiAnUmVsYXRpdmUgY2xhdXNlIChcInRoYXQgdGhlIHRyZWFzdXJ5IGJvYXJkLi4uXCIpIG1vZGlmeWluZyBcInRoZSB0YXJpZmZcIi4nLFxuICAgICAgICByZXBhaXI6IHtcbiAgICAgICAgICBpZDogJ2w1LXIyJyxcbiAgICAgICAgICB3cm9uZ1RleHQ6ICdoYXZlJyxcbiAgICAgICAgICBjb3JyZWN0VGV4dDogJ2hhZCcsXG4gICAgICAgICAgb3B0aW9uczogWydoYXZlJywgJ2hhZCcsICdhcmUnXSxcbiAgICAgICAgICBwcm9tcHQ6ICdNYXRjaCBwYXN0LXRlbnNlIHNlcXVlbmNlIGFuZCBzaW5ndWxhciBzdWJqZWN0IFwidGhlIHRyZWFzdXJ5IGJvYXJkXCI6JyxcbiAgICAgICAgICBydWxlRXhwbGFuYXRpb246XG4gICAgICAgICAgICAnVGVuc2UgJiBOdW1iZXIgQWdyZWVtZW50OiBTaW5ndWxhciBcInRyZWFzdXJ5IGJvYXJkXCIgaW4gYSBwYXN0LXRpbWUgc2VxdWVuY2UgdGFrZXMgcGFzdCBwZXJmZWN0IFwiaGFkIGRyYWZ0ZWRcIi4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNS1tNCcsXG4gICAgICAgIHR5cGU6ICdhYnNvbHV0ZScsXG4gICAgICAgIHRleHQ6ICd0aGUgcHVibGljIGdhbGxlcmllcyBsZWFuaW5nIGZvcndhcmQgaW4gaHVzaGVkIHN1c3BlbnNlLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdBQlNPTFVURScsXG4gICAgICAgIGhpbnQ6ICdOb3VuIChcInRoZSBwdWJsaWMgZ2FsbGVyaWVzXCIpICsgcGFydGljaXBsZSAoXCJsZWFuaW5nXCIpIHNldHRpbmcgdGhlIGF0bW9zcGhlcmUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwYXJhcGhyYXNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2w1LXAxJyxcbiAgICAgICAgdGV4dDogJ0FmdGVyIHdlZWtzIG9mIHN0YWxlbWF0ZSwgbmVpdGhlciB0aGUgbWFnaXN0cmF0ZSBub3IgdGhlIGVudm95IHdvdWxkIGJhY2sgdGhlIHRyZWFzdXJ5IGJvYXJkXHUyMDE5cyBzZWNyZXRseSBkcmFmdGVkIHRhcmlmZiB3aGlsZSB0aGUgY3Jvd2Qgd2F0Y2hlZCBpbnRlbnRseS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnRXhhY3QgdHJhbnNsYXRpb246IGNhcHR1cmVzIHRoZSByZWZ1c2FsIGJ5IGJvdGggb2ZmaWNpYWxzLCB0aGUgc2VjcmV0IHRhcmlmZiwgYW5kIHRoZSB0ZW5zZSBhdWRpZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNS1wMicsXG4gICAgICAgIHRleHQ6ICdCb3RoIHRoZSBtYWdpc3RyYXRlIGFuZCB0aGUgZW52b3kgc2VjcmV0bHkgZHJhZnRlZCBhIGNvbXByb21pc2UgdGFyaWZmIHRoYXQgZGVsaWdodGVkIHRoZSBwdWJsaWMgZ2FsbGVyaWVzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnUmV2ZXJzZXMgd2hvIGRyYWZ0ZWQgdGhlIHRhcmlmZiBhbmQgd2hldGhlciB0aGV5IGVuZG9yc2VkIGl0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w1LXAzJyxcbiAgICAgICAgdGV4dDogJ1RoZSB0cmVhc3VyeSBib2FyZCBmb3JjZWQgdGhlIGh1c2hlZCBnYWxsZXJpZXMgdG8gdm90ZSBvbiB0aGUgdGFyaWZmIGFmdGVyIHRoZSBtYWdpc3RyYXRlIHJlc2lnbmVkLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnSW52ZW50cyBldmVudHMgbm90IHByZXNlbnQgaW4gdGhlIG9yaWdpbmFsIHN5bnRheCB0cmVlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnYWNvdXN0aWMtdHJlYXRpc2UnLFxuICAgIGluZGV4OiA1LFxuICAgIHRpdGxlOiAnVGhlIEFjb3VzdGljIFRyZWF0aXNlJyxcbiAgICBzb3VyY2VNZXRhOiAnQVJDSElWRSAwNiAvLyAxODc0IFBIWVNJQ1MgTEVDVFVSRScsXG4gICAgc2tlbGV0b25QcmV2aWV3OiAnRWFjaCBvZiB0aGUgcmVzb25hbmNlIGV4cGVyaW1lbnRzIGRlbW9uc3RyYXRlcyB3aXRoIG1hdGhlbWF0aWNhbCBjbGFyaXR5LicsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNi1tMScsXG4gICAgICAgIHR5cGU6ICdhYnNvbHV0ZScsXG4gICAgICAgIHRleHQ6ICdUaGUgaXJvbiB0dW5pbmcgZm9ya3Mgc3RydWNrIGluIHJhcGlkIHN1Y2Nlc3Npb24sJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0FCU09MVVRFJyxcbiAgICAgICAgaGludDogJ05vdW4gKFwiVGhlIGlyb24gdHVuaW5nIGZvcmtzXCIpICsgcGFzdCBwYXJ0aWNpcGxlIChcInN0cnVja1wiKSBmcmFtaW5nIHRoZSBleHBlcmltZW50LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w2LXMxJyxcbiAgICAgICAgdHlwZTogJ3NwaW5lJyxcbiAgICAgICAgdGV4dDogJ2VhY2ggb2YgdGhlIHJlc29uYW5jZSBleHBlcmltZW50cywnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNi1tMicsXG4gICAgICAgIHR5cGU6ICdhcHBvc2l0aXZlJyxcbiAgICAgICAgdGV4dDogJ2EgbWV0aWN1bG91cyBpbnF1aXJ5IGludG8gaGFybW9uaWMgb3ZlcnRvbmVzIGFuZCBzeW1wYXRoZXRpYyB2aWJyYXRpb24sJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0FQUE9TSVRJVkUnLFxuICAgICAgICBoaW50OiAnUmVuYW1lcyBlYWNoIGV4cGVyaW1lbnQgYXMgXCJhIG1ldGljdWxvdXMgaW5xdWlyeS4uLlwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w2LW0zJyxcbiAgICAgICAgdHlwZTogJ3BhcnRpY2lwaWFsJyxcbiAgICAgICAgdGV4dDogJ2NvbmR1Y3RlZCB3aXRoaW4gdGhlIG9hay1wYW5lbGVkIGxlY3R1cmUgdGhlYXRlciwnLFxuICAgICAgICBzaG9ydExhYmVsOiAnUEFSVElDSVBJQUwnLFxuICAgICAgICBoaW50OiAnUGFzdCBwYXJ0aWNpcGxlIFwiY29uZHVjdGVkXCIgZ2l2aW5nIHRoZSBleHBlcmltZW50XHUyMDE5cyBzZXR0aW5nLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w2LXMyJyxcbiAgICAgICAgdHlwZTogJ3NwaW5lJyxcbiAgICAgICAgdGV4dDogJ3tyZXBhaXJ9IHdpdGggbWF0aGVtYXRpY2FsIGNsYXJpdHknLFxuICAgICAgICByZXBhaXI6IHtcbiAgICAgICAgICBpZDogJ2w2LXIxJyxcbiAgICAgICAgICB3cm9uZ1RleHQ6ICdkZW1vbnN0cmF0ZScsXG4gICAgICAgICAgY29ycmVjdFRleHQ6ICdkZW1vbnN0cmF0ZXMnLFxuICAgICAgICAgIG9wdGlvbnM6IFsnZGVtb25zdHJhdGUnLCAnZGVtb25zdHJhdGVzJywgJ2FyZSBkZW1vbnN0cmF0aW5nJ10sXG4gICAgICAgICAgcHJvbXB0OiAnQ2hlY2sgdGhlIGluZGVmaW5pdGUgcHJvbm91biBoZWFkIHN1YmplY3QgKFwiRWFjaCBvZiB0aGUgcmVzb25hbmNlIGV4cGVyaW1lbnRzXCIpOicsXG4gICAgICAgICAgcnVsZUV4cGxhbmF0aW9uOlxuICAgICAgICAgICAgJ0luZGVmaW5pdGUgUHJvbm91biBSdWxlOiBcIkVhY2hcIiBpcyBhbHdheXMgc2luZ3VsYXIsIHNvIGl0IHJlcXVpcmVzIHRoZSBzaW5ndWxhciB2ZXJiIFwiZGVtb25zdHJhdGVzXCIuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDYtbTQnLFxuICAgICAgICB0eXBlOiAnc3Vib3JkaW5hdGUnLFxuICAgICAgICB0ZXh0OiAndGhhdCBpbnZpc2libGUgc291bmQgd2F2ZXMgb2JleSByYXRpb3MgYXMgc3RyaWN0IGFzIHtyZXBhaXJ9IGdlb21ldHJpYyBjb3VudGVycGFydHMuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1NVQk9SRElOQVRFJyxcbiAgICAgICAgaGludDogJ05vdW4gY2xhdXNlIGludHJvZHVjZWQgYnkgXCJ0aGF0XCIgYWN0aW5nIGFzIHRoZSBkaXJlY3Qgb2JqZWN0IG9mIFwiZGVtb25zdHJhdGVzXCIuJyxcbiAgICAgICAgcmVwYWlyOiB7XG4gICAgICAgICAgaWQ6ICdsNi1yMicsXG4gICAgICAgICAgd3JvbmdUZXh0OiAnaXRzJyxcbiAgICAgICAgICBjb3JyZWN0VGV4dDogJ3RoZWlyJyxcbiAgICAgICAgICBvcHRpb25zOiBbJ2l0cycsICd0aGVpcicsICdoaXMnXSxcbiAgICAgICAgICBwcm9tcHQ6ICdBbGlnbiB0aGUgcG9zc2Vzc2l2ZSBwcm9ub3VuIHdpdGggcGx1cmFsIFwiaW52aXNpYmxlIHNvdW5kIHdhdmVzXCI6JyxcbiAgICAgICAgICBydWxlRXhwbGFuYXRpb246XG4gICAgICAgICAgICAnUHJvbm91bi1BbnRlY2VkZW50IEFncmVlbWVudDogUGx1cmFsIG5vdW4gXCJzb3VuZCB3YXZlc1wiIHJlcXVpcmVzIHBsdXJhbCBwb3NzZXNzaXZlIFwidGhlaXJcIi4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICBdLFxuICAgIHBhcmFwaHJhc2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDYtcDEnLFxuICAgICAgICB0ZXh0OiAnT2FrLXBhbmVsZWQgbGVjdHVyZSBoYWxscyBkaXN0b3J0IGlyb24gdHVuaW5nIGZvcmtzIHNvIHRoYXQgc291bmQgd2F2ZXMgY2Fubm90IGZvbGxvdyBnZW9tZXRyaWMgcmF0aW9zLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnQ29udHJhZGljdHMgdGhlIGNvcmUgZmluZGluZzogdGhlIGV4cGVyaW1lbnRzIHByb3ZlIHNvdW5kIHdhdmVzIG9iZXkgc3RyaWN0IHJhdGlvcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNi1wMicsXG4gICAgICAgIHRleHQ6ICdVc2luZyBzdHJ1Y2sgdHVuaW5nIGZvcmtzIGluIGEgbGVjdHVyZSBoYWxsLCBldmVyeSByZXNvbmFuY2UgZXhwZXJpbWVudCBjbGVhcmx5IHByb3ZlcyB0aGF0IHNvdW5kIHdhdmVzIGZvbGxvdyBzdHJpY3QgbWF0aGVtYXRpY2FsIHJhdGlvcyBqdXN0IGxpa2UgZ2VvbWV0cnkuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ01hc3RlcmZ1bCBwYXJhcGhyYXNlOiBjYXB0dXJlcyB0aGUgYXBwYXJhdHVzLCBjbGFyaXR5LCBhbmQgbWF0aGVtYXRpY2FsIHRoZXNpcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNi1wMycsXG4gICAgICAgIHRleHQ6ICdPbmx5IG9uZSBvZiB0aGUgaGFybW9uaWMgZXhwZXJpbWVudHMgc3VjY2VlZGVkIGluIHByb2R1Y2luZyBzeW1wYXRoZXRpYyB2aWJyYXRpb24gaW4gaXJvbiBmb3Jrcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ01pc3JlYWRzIFwiZWFjaCBvZiB0aGUgZXhwZXJpbWVudHNcIjogZXZlcnkgZXhwZXJpbWVudCBkZW1vbnN0cmF0ZWQgdGhlIHByaW5jaXBsZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQge1xuICBkZWxldGVTdGF0ZSxcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERyYWZ0aW5nQ2FudmFzUmVuZGVyZXIsIHR5cGUgVHJ1c3NMaW5rIH0gZnJvbSAnLi9jYW52YXNSZW5kZXJlcic7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2RhdGEvbGV2ZWxzJztcbmltcG9ydCB0eXBlIHtcbiAgQ2xhdXNlU2VnbWVudCxcbiAgR2FtZVBoYXNlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGV2ZWxEYXRhLFxuICBNb2RpZmllclR5cGUsXG4gIFNhdmVEYXRhLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY2xhdXNlX2NhcnRvZ3JhcGhlcl9zYXZlX3YxJztcbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2NsYXVzZV9jYXJ0b2dyYXBoZXJfaGlnaF9zY29yZSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGN1cnJlbnRMZXZlbEluZGV4OiAwLFxuICBzY29yZTogMCxcbiAgdG90YWxBdHRlbXB0czogMCxcbiAgY29ycmVjdEF0dGVtcHRzOiAwLFxuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxufTtcblxuY29uc3QgU0xPVF9DT0xPUlM6IFJlY29yZDxNb2RpZmllclR5cGUsIHN0cmluZz4gPSB7XG4gIHBhcnRpY2lwaWFsOiAnI2Y1OWUwYicsXG4gIGFic29sdXRlOiAnI2E3OGJmYScsXG4gIGFwcG9zaXRpdmU6ICcjZmI3MTg1JyxcbiAgc3Vib3JkaW5hdGU6ICcjMzhiZGY4Jyxcbn07XG5cbmNvbnN0IFNMT1RfTEFCRUxTOiBSZWNvcmQ8TW9kaWZpZXJUeXBlLCBzdHJpbmc+ID0ge1xuICBwYXJ0aWNpcGlhbDogJ1BhcnRpY2lwaWFsJyxcbiAgYWJzb2x1dGU6ICdBYnNvbHV0ZScsXG4gIGFwcG9zaXRpdmU6ICdBcHBvc2l0aXZlJyxcbiAgc3Vib3JkaW5hdGU6ICdTdWJvcmRpbmF0ZScsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHJlbmRlcmVyOiBEcmFmdGluZ0NhbnZhc1JlbmRlcmVyO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZEVuZ2luZTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IEdhbWVQaGFzZSA9ICdzdHJpcCc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgdG90YWxBdHRlbXB0cyA9IDA7XG4gIHByaXZhdGUgY29ycmVjdEF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRMZXZlbHM6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gUGVyLWxldmVsIHJ1bnRpbWUgc3RhdGVcbiAgcHJpdmF0ZSBzdHJpcHBlZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGhpbnRlZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHJlcGFpcmVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2VsZWN0ZWRDbGF1c2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlUmVwYWlyU2VnbWVudElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwcmVjaXNpb25Cb251cyA9IDIwMDtcblxuICAvLyBEcmFnLWFuZC1kcm9wIHN0YXRlXG4gIHByaXZhdGUgZHJhZ2dpbmdDbGF1c2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgLy8gRE9NIFJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbEh1ZEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmFyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQbGF5U3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheS1zdGFnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbXBsZXRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxEcmFnR2hvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZy1naG9zdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxIdWRMZXZlbEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkTGV2ZWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSHVkQWNjdXJhY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFjY3VyYWN5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNdXRlSWNvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWljb24nKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsU3RhZ2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCYW5uZXJUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFubmVyLXRhZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQmFubmVyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUHJlY2lzaW9uV3JhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVjaXNpb24tbWV0ZXItd3JhcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUHJlY2lzaW9uRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVjaXNpb24tZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUHJlY2lzaW9uVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZWNpc2lvbi12YWwnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsVHJ1c3NCb2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cnVzcy1ib2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHJ1c3NTb3VyY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJ1c3Mtc291cmNlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUcnVzc1N0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cnVzcy1zdGF0dXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNlbnRlbmNlRmxvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZW50ZW5jZS1mbG93JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSdWxlQ2FsbG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdydWxlLWNhbGxvdXQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbElua1N0YW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luay1zdGFtcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSW5rU3RhbXBTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5rLXN0YW1wLXN1YicpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZWxTbG90c0RvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xvdHMtZG9jaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVwYWlyUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwYWlyLXBhbmVsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXBhaXJQcm9tcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwYWlyLXByb21wdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVwYWlyT3B0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBhaXItb3B0aW9ucycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUGFyYXBocmFzZVBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhcmFwaHJhc2UtcGFuZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBhcmFwaHJhc2VHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhcmFwaHJhc2UtZ3JpZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVmVyaWZpZWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVyaWZpZWQtYmFyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxWZXJpZmllZFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVyaWZpZWQtc3VtbWFyeScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUaXRsZUJlc3RTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsRmluYWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmluYWxBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC1hY2N1cmFjeScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmluYWxCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLWJlc3QnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNhdmVkUnVuOiBTYXZlRGF0YSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHJlbmRlcmVyOiBEcmFmdGluZ0NhbnZhc1JlbmRlcmVyLCBzb3VuZDogU291bmRFbmdpbmUpIHtcbiAgICB0aGlzLnJlbmRlcmVyID0gcmVuZGVyZXI7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5zb3VuZC5wcmVsb2FkKCk7XG4gICAgYXdhaXQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtISUdIX1NDT1JFX0tFWV06IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgICAgW1NBVkVfS0VZXTogdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaHMgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCk7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShocykgPyBocyA6IDA7XG5cbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YSB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcgJiYgTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50TGV2ZWxJbmRleCkpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIE1hdGguZmxvb3IocmF3LmN1cnJlbnRMZXZlbEluZGV4KSkpO1xuICAgICAgICB0aGlzLnNhdmVkUnVuID0ge1xuICAgICAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgICAgICAuLi5yYXcsXG4gICAgICAgICAgY3VycmVudExldmVsSW5kZXg6IGlkeCxcbiAgICAgICAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5zY29yZSkgPyByYXcuc2NvcmUgOiAwLFxuICAgICAgICAgIHRvdGFsQXR0ZW1wdHM6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxBdHRlbXB0cykgPyByYXcudG90YWxBdHRlbXB0cyA6IDAsXG4gICAgICAgICAgY29ycmVjdEF0dGVtcHRzOiBOdW1iZXIuaXNGaW5pdGUocmF3LmNvcnJlY3RBdHRlbXB0cykgPyByYXcuY29ycmVjdEF0dGVtcHRzIDogMCxcbiAgICAgICAgICBjb21wbGV0ZWRMZXZlbHM6IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZExldmVscykgPyByYXcuY29tcGxldGVkTGV2ZWxzIDogW10sXG4gICAgICAgIH07XG4gICAgICAgIGlmICh0aGlzLnNhdmVkUnVuLmN1cnJlbnRMZXZlbEluZGV4ID4gMCB8fCB0aGlzLnNhdmVkUnVuLnNjb3JlID4gMCkge1xuICAgICAgICAgIHRoaXMuZWxCdG5Db250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLmVsQnRuQ29udGludWUudGV4dENvbnRlbnQgPSBgQ29udGludWUgQmx1ZXByaW50ICR7dGhpcy5zYXZlZFJ1bi5jdXJyZW50TGV2ZWxJbmRleCArIDF9YDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaGlnaFNjb3JlID4gMCkge1xuICAgICAgICB0aGlzLmVsVGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSBgNiBBUkNISVZBTCBCTFVFUFJJTlRTIC8vIEJFU1QgU0NPUkU6ICR7dGhpcy5oaWdoU2NvcmV9YDtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgZmFsbGJhY2sgdG8gZGVmYXVsdHNcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZVNuYXBzaG90KCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGN1cnJlbnRMZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHRvdGFsQXR0ZW1wdHM6IHRoaXMudG90YWxBdHRlbXB0cyxcbiAgICAgIGNvcnJlY3RBdHRlbXB0czogdGhpcy5jb3JyZWN0QXR0ZW1wdHMsXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IFsuLi50aGlzLmNvbXBsZXRlZExldmVsc10sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdENoZWNrcG9pbnQoKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIHRoaXMuaGlnaFNjb3JlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50TGV2ZWwoKTogTGV2ZWxEYXRhIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF0gPz8gTEVWRUxTWzBdO1xuICB9XG5cbiAgcHVibGljIGdldEFjY3VyYWN5KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMudG90YWxBdHRlbXB0cyA9PT0gMCkgcmV0dXJuIDEwMDtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCgodGhpcy5jb3JyZWN0QXR0ZW1wdHMgLyB0aGlzLnRvdGFsQXR0ZW1wdHMpICogMTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgcmVtYWluaW5nTW9kaWZpZXJzID0gbGV2ZWwuc2VnbWVudHMuZmlsdGVyKFxuICAgICAgKHMpID0+IHMudHlwZSAhPT0gJ3NwaW5lJyAmJiAhdGhpcy5zdHJpcHBlZElkcy5oYXMocy5pZClcbiAgICApLmxlbmd0aDtcbiAgICBjb25zdCByZW1haW5pbmdSZXBhaXJzID0gbGV2ZWwuc2VnbWVudHMuZmlsdGVyKFxuICAgICAgKHMpID0+IHMucmVwYWlyICYmICF0aGlzLnJlcGFpcmVkSWRzLmhhcyhzLmlkKVxuICAgICkubGVuZ3RoO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIHRvdGFsTGV2ZWxzOiBMRVZFTFMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGFjY3VyYWN5OiB0aGlzLmdldEFjY3VyYWN5KCksXG4gICAgICByZW1haW5pbmdNb2RpZmllcnMsXG4gICAgICByZW1haW5pbmdSZXBhaXJzLFxuICAgICAgcHJlY2lzaW9uQm9udXM6IE1hdGgucm91bmQodGhpcy5wcmVjaXNpb25Cb251cyksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbGV2ZWxUaXRsZTogbGV2ZWwudGl0bGUsXG4gICAgICAgIHNlbGVjdGVkQ2xhdXNlSWQ6IHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIC8vIFBoYXNlIDIgY2FsbSBwcmVjaXNpb24gYm9udXMgZGVjYXlcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAncmVwYWlyJyAmJiB0aGlzLnByZWNpc2lvbkJvbnVzID4gNDApIHtcbiAgICAgIHRoaXMucHJlY2lzaW9uQm9udXMgPSBNYXRoLm1heCg0MCwgdGhpcy5wcmVjaXNpb25Cb251cyAtIGR0ICogNi41KTtcbiAgICAgIHRoaXMudXBkYXRlUHJlY2lzaW9uTWV0ZXJVSSgpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlKGR0KTtcbiAgICB0aGlzLnN5bmNUcnVzc0dlb21ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvcnJlY3RBdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb21wbGV0ZWRMZXZlbHMgPSBbXTtcbiAgICB2b2lkIGRlbGV0ZVN0YXRlKFNBVkVfS0VZKTtcbiAgICB0aGlzLmVudGVyUGxheWluZygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb250aW51ZVNhdmVkR2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICBpZiAodGhpcy5zYXZlZFJ1bikge1xuICAgICAgdGhpcy5sZXZlbEluZGV4ID0gdGhpcy5zYXZlZFJ1bi5jdXJyZW50TGV2ZWxJbmRleDtcbiAgICAgIHRoaXMuc2NvcmUgPSB0aGlzLnNhdmVkUnVuLnNjb3JlO1xuICAgICAgdGhpcy50b3RhbEF0dGVtcHRzID0gdGhpcy5zYXZlZFJ1bi50b3RhbEF0dGVtcHRzO1xuICAgICAgdGhpcy5jb3JyZWN0QXR0ZW1wdHMgPSB0aGlzLnNhdmVkUnVuLmNvcnJlY3RBdHRlbXB0cztcbiAgICAgIHRoaXMuY29tcGxldGVkTGV2ZWxzID0gWy4uLnRoaXMuc2F2ZWRSdW4uY29tcGxldGVkTGV2ZWxzXTtcbiAgICB9XG4gICAgdGhpcy5lbnRlclBsYXlpbmcoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbENvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsSHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxQbGF5U3RhZ2UuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLnBoYXNlID0gJ3N0cmlwJztcbiAgICB0aGlzLnN0cmlwcGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5oaW50ZWRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnJlcGFpcmVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxlY3RlZENsYXVzZUlkID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZVJlcGFpclNlZ21lbnRJZCA9IG51bGw7XG4gICAgdGhpcy5wcmVjaXNpb25Cb251cyA9IDIwMDtcblxuICAgIHRoaXMucmVuZGVyZXIuc2V0TW9kZSgncGxheWluZycsICdzdHJpcCcpO1xuICAgIHRoaXMuZWxSdWxlQ2FsbG91dC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsUnVsZUNhbGxvdXQudGV4dENvbnRlbnQgPSAnJztcblxuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5lbEJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSk7XG4gICAgdGhpcy5lbEJ0bkNvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250aW51ZVNhdmVkR2FtZSgpKTtcbiAgICB0aGlzLmVsQnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSk7XG5cbiAgICB0aGlzLmVsQnRuSGludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHJpZ2dlckhpbnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5OZXh0TGV2ZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIENsYXNzaWZpY2F0aW9uIFNsb3QgY2xpY2tzXG4gICAgY29uc3Qgc2xvdEJ1dHRvbnMgPSB0aGlzLmVsU2xvdHNEb2NrLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2xhdXNlLXNsb3QnKTtcbiAgICBzbG90QnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBjb25zdCBzbG90VHlwZSA9IGJ0bi5kYXRhc2V0LnNsb3QgYXMgTW9kaWZpZXJUeXBlO1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3N0cmlwJyAmJiB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQpIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRTdHJpcFRvU2xvdCh0aGlzLnNlbGVjdGVkQ2xhdXNlSWQsIHNsb3RUeXBlLCBidG4pO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzdHJpcCcpIHtcbiAgICAgICAgICB0aGlzLnNldEJhbm5lcihcbiAgICAgICAgICAgICdQSEFTRSAxIC8vIFgtUkFZIFNUUklQJyxcbiAgICAgICAgICAgIGBGaXJzdCBzZWxlY3QgYSBtb2RpZnlpbmcgY2xhdXNlIGluIHRoZSBzZW50ZW5jZSBhYm92ZSwgdGhlbiB0YXAgJHtTTE9UX0xBQkVMU1tzbG90VHlwZV19IChvciBkcmFnIGl0IGRpcmVjdGx5IGhlcmUpLmAsXG4gICAgICAgICAgICAnbm9ybWFsJ1xuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIFBvaW50ZXIgTW92ZSAvIFVwIGZvciBzbW9vdGggRHJhZy1hbmQtRHJvcFxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB0aGlzLm9uUG9pbnRlck1vdmUoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4gdGhpcy5vblBvaW50ZXJVcChlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCAoKSA9PiB0aGlzLmNhbmNlbERyYWcoKSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2gnKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckhpbnQoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3N0cmlwJyAmJiB0aGlzLnNlbGVjdGVkQ2xhdXNlSWQpIHtcbiAgICAgICAgY29uc3QgbWFwOiBSZWNvcmQ8c3RyaW5nLCBNb2RpZmllclR5cGU+ID0ge1xuICAgICAgICAgICcxJzogJ3BhcnRpY2lwaWFsJyxcbiAgICAgICAgICAnMic6ICdhYnNvbHV0ZScsXG4gICAgICAgICAgJzMnOiAnYXBwb3NpdGl2ZScsXG4gICAgICAgICAgJzQnOiAnc3Vib3JkaW5hdGUnLFxuICAgICAgICB9O1xuICAgICAgICBpZiAobWFwW2tleV0pIHtcbiAgICAgICAgICBjb25zdCBzbG90QnRuID0gdGhpcy5lbFNsb3RzRG9jay5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PihgW2RhdGEtc2xvdD1cIiR7bWFwW2tleV19XCJdYCk7XG4gICAgICAgICAgaWYgKHNsb3RCdG4pIHtcbiAgICAgICAgICAgIHRoaXMuYXR0ZW1wdFN0cmlwVG9TbG90KHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCwgbWFwW2tleV0sIHNsb3RCdG4pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndmVyaWZpZWQnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dExldmVsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmVsTXV0ZUljb24udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdTI3MTUnIDogJ1x1MjY2QSc7XG4gICAgdGhpcy5lbEJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnbXV0ZWQnLCBtdXRlZCk7XG4gICAgdGhpcy5lbEJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0QmFubmVyKHRhZzogc3RyaW5nLCB0ZXh0OiBzdHJpbmcsIHRvbmU6ICdub3JtYWwnIHwgJ3dhcm4nIHwgJ3N1Y2Nlc3MnKTogdm9pZCB7XG4gICAgdGhpcy5lbEJhbm5lclRhZy50ZXh0Q29udGVudCA9IHRhZztcbiAgICB0aGlzLmVsQmFubmVyVGV4dC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5lbFN0YWdlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2Jhbm5lci13YXJuJywgJ2Jhbm5lci1zdWNjZXNzJyk7XG4gICAgaWYgKHRvbmUgPT09ICd3YXJuJykgdGhpcy5lbFN0YWdlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2Jhbm5lci13YXJuJyk7XG4gICAgaWYgKHRvbmUgPT09ICdzdWNjZXNzJykgdGhpcy5lbFN0YWdlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2Jhbm5lci1zdWNjZXNzJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRNb2RlKHRoaXMuc2NyZWVuLCB0aGlzLnBoYXNlKTtcblxuICAgIC8vIEhVRFxuICAgIHRoaXMuZWxIdWRMZXZlbEJhZGdlLnRleHRDb250ZW50ID0gYEJMVUVQUklOVCAke3RoaXMubGV2ZWxJbmRleCArIDF9IC8gJHtMRVZFTFMubGVuZ3RofWA7XG4gICAgdGhpcy5lbEh1ZExldmVsVGl0bGUudGV4dENvbnRlbnQgPSBsZXZlbC50aXRsZTtcbiAgICB0aGlzLmVsSHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5lbEh1ZEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7dGhpcy5nZXRBY2N1cmFjeSgpfSVgO1xuICAgIHRoaXMuZWxUcnVzc1NvdXJjZS50ZXh0Q29udGVudCA9IGxldmVsLnNvdXJjZU1ldGE7XG5cbiAgICAvLyBQaGFzZSBTdGVwcGVyXG4gICAgY29uc3Qgc3RlcHMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnBoYXNlLXN0ZXAnKTtcbiAgICBjb25zdCBvcmRlcjogR2FtZVBoYXNlW10gPSBbJ3N0cmlwJywgJ3JlcGFpcicsICdwYXJhcGhyYXNlJywgJ3ZlcmlmaWVkJ107XG4gICAgY29uc3QgY3VySWR4ID0gb3JkZXIuaW5kZXhPZih0aGlzLnBoYXNlKTtcbiAgICBzdGVwcy5mb3JFYWNoKChzdGVwRWwpID0+IHtcbiAgICAgIGNvbnN0IHAgPSBzdGVwRWwuZGF0YXNldC5waGFzZSBhcyBHYW1lUGhhc2U7XG4gICAgICBjb25zdCBwSWR4ID0gb3JkZXIuaW5kZXhPZihwKTtcbiAgICAgIHN0ZXBFbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwID09PSB0aGlzLnBoYXNlKTtcbiAgICAgIHN0ZXBFbC5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgcElkeCA8IGN1cklkeCB8fCB0aGlzLnBoYXNlID09PSAndmVyaWZpZWQnKTtcbiAgICB9KTtcblxuICAgIC8vIFBhbmVscyB2aXNpYmlsaXR5XG4gICAgdGhpcy5lbFNsb3RzRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnBoYXNlICE9PSAnc3RyaXAnKTtcbiAgICB0aGlzLmVsUmVwYWlyUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5waGFzZSAhPT0gJ3JlcGFpcicpO1xuICAgIHRoaXMuZWxQYXJhcGhyYXNlUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5waGFzZSAhPT0gJ3BhcmFwaHJhc2UnKTtcbiAgICB0aGlzLmVsVmVyaWZpZWRCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5waGFzZSAhPT0gJ3ZlcmlmaWVkJyk7XG4gICAgdGhpcy5lbFByZWNpc2lvbldyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5waGFzZSAhPT0gJ3JlcGFpcicpO1xuICAgIHRoaXMuZWxJbmtTdGFtcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnBoYXNlICE9PSAndmVyaWZpZWQnKTtcbiAgICB0aGlzLmVsSW5rU3RhbXBTdWIudGV4dENvbnRlbnQgPSBgQVJDSElWRSAwJHt0aGlzLmxldmVsSW5kZXggKyAxfSAvLyBWRVJJRklFRGA7XG5cbiAgICBjb25zdCBzcGluZUlzb2xhdGVkID0gdGhpcy5waGFzZSAhPT0gJ3N0cmlwJztcbiAgICB0aGlzLmVsVHJ1c3NCb2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdzcGluZS1pc29sYXRlZCcsIHNwaW5lSXNvbGF0ZWQpO1xuXG4gICAgLy8gUmVuZGVyIHNlbnRlbmNlIHRydXNzIG5vZGVzXG4gICAgdGhpcy5yZW5kZXJTZW50ZW5jZU5vZGVzKGxldmVsKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc3RyaXAnKSB7XG4gICAgICBjb25zdCByZW1haW5pbmcgPSBsZXZlbC5zZWdtZW50cy5maWx0ZXIoKHMpID0+IHMudHlwZSAhPT0gJ3NwaW5lJyAmJiAhdGhpcy5zdHJpcHBlZElkcy5oYXMocy5pZCkpLmxlbmd0aDtcbiAgICAgIHRoaXMuZWxUcnVzc1N0YXR1cy50ZXh0Q29udGVudCA9IGAke3JlbWFpbmluZ30gTU9ESUZJRVIke3JlbWFpbmluZyA9PT0gMSA/ICcnIDogJ1MnfSBSRU1BSU5JTkdgO1xuICAgICAgdGhpcy5zZXRCYW5uZXIoXG4gICAgICAgICdQSEFTRSAxIC8vIFgtUkFZIFNUUklQJyxcbiAgICAgICAgJ1NlbGVjdCBvciBkcmFnIG1vZGlmeWluZyBjbGF1c2VzIGludG8gdGhlaXIgbWF0Y2hpbmcgY2xhc3NpZmljYXRpb24gc2xvdHMgdG8gaXNvbGF0ZSB0aGUgQ29yZSBTcGluZS4nLFxuICAgICAgICAnbm9ybWFsJ1xuICAgICAgKTtcbiAgICAgIHRoaXMucmVuZGVyU2xvdHNEb2NrKGxldmVsKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdyZXBhaXInKSB7XG4gICAgICBjb25zdCByZW1haW5pbmdSZXBhaXJzID0gbGV2ZWwuc2VnbWVudHMuZmlsdGVyKChzKSA9PiBzLnJlcGFpciAmJiAhdGhpcy5yZXBhaXJlZElkcy5oYXMocy5pZCkpO1xuICAgICAgdGhpcy5lbFRydXNzU3RhdHVzLnRleHRDb250ZW50ID0gYENPUkUgU1BJTkUgSVNPTEFURUQgLy8gJHtyZW1haW5pbmdSZXBhaXJzLmxlbmd0aH0gRVJST1Ike3JlbWFpbmluZ1JlcGFpcnMubGVuZ3RoID09PSAxID8gJycgOiAnUyd9IERFVEVDVEVEYDtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVSZXBhaXJTZWdtZW50SWQgfHwgdGhpcy5yZXBhaXJlZElkcy5oYXModGhpcy5hY3RpdmVSZXBhaXJTZWdtZW50SWQpKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlUmVwYWlyU2VnbWVudElkID0gcmVtYWluaW5nUmVwYWlyc1swXT8uaWQgPz8gbnVsbDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2V0QmFubmVyKFxuICAgICAgICAnUEhBU0UgMiAvLyBTWU5UQVggU1VSR0VPTicsXG4gICAgICAgICdMb25nLXNwYW4gYWdyZWVtZW50IGFub21hbHkgZGV0ZWN0ZWQhIEluc3BlY3QgdGhlIHB1bHNpbmcgbm9kZSBhbmQgc2VsZWN0IHRoZSBncmFtbWF0aWNhbCByZXBhaXIuJyxcbiAgICAgICAgJ3dhcm4nXG4gICAgICApO1xuICAgICAgdGhpcy51cGRhdGVQcmVjaXNpb25NZXRlclVJKCk7XG4gICAgICB0aGlzLnJlbmRlclJlcGFpclBhbmVsKGxldmVsKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwYXJhcGhyYXNlJykge1xuICAgICAgdGhpcy5lbFRydXNzU3RhdHVzLnRleHRDb250ZW50ID0gJ1NZTlRBWCBSRVBBSVJFRCAvLyBSRUFEWSBUTyBUUkFOU0xBVEUnO1xuICAgICAgdGhpcy5zZXRCYW5uZXIoXG4gICAgICAgICdQSEFTRSAzIC8vIE1PREVSTiBQQVJBUEhSQVNFJyxcbiAgICAgICAgJ0Nob29zZSB0aGUgY3J5c3RhbC1jbGVhciBtb2Rlcm4gRW5nbGlzaCBwYXJhcGhyYXNlIHRoYXQgZmFpdGhmdWxseSBwcmVzZXJ2ZXMgdGhlIHJlcGFpcmVkIHN5bnRheCB0cmVlLicsXG4gICAgICAgICdzdWNjZXNzJ1xuICAgICAgKTtcbiAgICAgIHRoaXMucmVuZGVyUGFyYXBocmFzZVBhbmVsKGxldmVsKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd2ZXJpZmllZCcpIHtcbiAgICAgIHRoaXMuZWxUcnVzc1N0YXR1cy50ZXh0Q29udGVudCA9ICdCTFVFUFJJTlQgVkVSSUZJRUQgLy8gU1RBTVBFRCc7XG4gICAgICB0aGlzLnNldEJhbm5lcihcbiAgICAgICAgJ0JMVUVQUklOVCBERUNPREVEJyxcbiAgICAgICAgYFNrZWxldG9uIGlzb2xhdGVkICYgdmVyaWZpZWQ6IFwiJHtsZXZlbC5za2VsZXRvblByZXZpZXd9XCJgLFxuICAgICAgICAnc3VjY2VzcydcbiAgICAgICk7XG4gICAgICB0aGlzLmVsVmVyaWZpZWRTdW1tYXJ5LnRleHRDb250ZW50ID0gYENvcmUgU3BpbmU6IFwiJHtsZXZlbC5za2VsZXRvblByZXZpZXd9XCJgO1xuICAgICAgdGhpcy5lbEJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMubGV2ZWxJbmRleCA8IExFVkVMUy5sZW5ndGggLSAxID8gJ05leHQgQmx1ZXByaW50IFx1MjE5MicgOiAnQ29tcGxldGUgQXJjaGl2ZSBcdTIxOTInO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1RydXNzR2VvbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2VudGVuY2VOb2RlcyhsZXZlbDogTGV2ZWxEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5lbFNlbnRlbmNlRmxvdy5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3Qgc2VnIG9mIGxldmVsLnNlZ21lbnRzKSB7XG4gICAgICBjb25zdCBub2RlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbm9kZS5jbGFzc05hbWUgPSAnY2xhdXNlLW5vZGUnO1xuICAgICAgbm9kZS5kYXRhc2V0LmNsYXVzZUlkID0gc2VnLmlkO1xuXG4gICAgICBjb25zdCBpc1N0cmlwcGVkID0gdGhpcy5zdHJpcHBlZElkcy5oYXMoc2VnLmlkKTtcbiAgICAgIGNvbnN0IG5lZWRzUmVwYWlySW5QaGFzZTIgPVxuICAgICAgICB0aGlzLnBoYXNlID09PSAncmVwYWlyJyAmJiBCb29sZWFuKHNlZy5yZXBhaXIpICYmICF0aGlzLnJlcGFpcmVkSWRzLmhhcyhzZWcuaWQpO1xuICAgICAgY29uc3QgaXNSZXBhaXJlZCA9IEJvb2xlYW4oc2VnLnJlcGFpcikgJiYgdGhpcy5yZXBhaXJlZElkcy5oYXMoc2VnLmlkKTtcblxuICAgICAgLy8gU2hvdyBjb2xsYXBzZWQgdGFnIGZvciBzdHJpcHBlZCBtb2RpZmllcnMgVU5MRVNTIFBoYXNlIDIgbmVlZHMgdG8gcmVwYWlyIGEgd29yZCBpbnNpZGUgdGhhdCBtb2RpZmllclxuICAgICAgaWYgKHNlZy50eXBlICE9PSAnc3BpbmUnICYmIGlzU3RyaXBwZWQgJiYgIW5lZWRzUmVwYWlySW5QaGFzZTIgJiYgISh0aGlzLnBoYXNlID09PSAncmVwYWlyJyAmJiBpc1JlcGFpcmVkKSkge1xuICAgICAgICBub2RlLmNsYXNzTGlzdC5hZGQoJ2NvbGxhcHNlZCcsIGB0eXBlLSR7c2VnLnR5cGV9YCk7XG4gICAgICAgIG5vZGUudGV4dENvbnRlbnQgPSBgWyR7c2VnLnNob3J0TGFiZWwgPz8gc2VnLnR5cGUudG9VcHBlckNhc2UoKX1dYDtcbiAgICAgICAgdGhpcy5lbFNlbnRlbmNlRmxvdy5hcHBlbmRDaGlsZChub2RlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0eWxpbmcgZm9yIENvcmUgU3BpbmUgb25jZSBpc29sYXRlZFxuICAgICAgaWYgKHNlZy50eXBlID09PSAnc3BpbmUnICYmIHRoaXMucGhhc2UgIT09ICdzdHJpcCcpIHtcbiAgICAgICAgbm9kZS5jbGFzc0xpc3QuYWRkKCdzcGluZS1sb2NrZWQnKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGludCBoaWdobGlnaHQgaW4gUGhhc2UgMVxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdzdHJpcCcgJiYgdGhpcy5oaW50ZWRJZHMuaGFzKHNlZy5pZCkgJiYgc2VnLnR5cGUgIT09ICdzcGluZScpIHtcbiAgICAgICAgbm9kZS5jbGFzc0xpc3QuYWRkKGBoaW50ZWQtJHtzZWcudHlwZX1gKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdzdHJpcCcgJiYgdGhpcy5zZWxlY3RlZENsYXVzZUlkID09PSBzZWcuaWQpIHtcbiAgICAgICAgbm9kZS5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW5kZXIgc2VnbWVudCB0ZXh0ICh3aXRoIGlubGluZSByZXBhaXIgdG9rZW4gaWYgYXBwbGljYWJsZSlcbiAgICAgIHRoaXMucG9wdWxhdGVTZWdtZW50Q29udGVudChub2RlLCBzZWcpO1xuXG4gICAgICAvLyBQaGFzZSAxIGludGVyYWN0aW9uIChjbGljayArIGRyYWcpXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3N0cmlwJykge1xuICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHRoaXMub25DbGF1c2VQb2ludGVyRG93bihlLCBzZWcsIG5vZGUpKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5lbFNlbnRlbmNlRmxvdy5hcHBlbmRDaGlsZChub2RlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvcHVsYXRlU2VnbWVudENvbnRlbnQoY29udGFpbmVyOiBIVE1MRWxlbWVudCwgc2VnOiBDbGF1c2VTZWdtZW50KTogdm9pZCB7XG4gICAgaWYgKCFzZWcucmVwYWlyIHx8ICFzZWcudGV4dC5pbmNsdWRlcygne3JlcGFpcn0nKSkge1xuICAgICAgY29udGFpbmVyLnRleHRDb250ZW50ID0gc2VnLnRleHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgW2JlZm9yZSwgYWZ0ZXJdID0gc2VnLnRleHQuc3BsaXQoJ3tyZXBhaXJ9Jyk7XG4gICAgaWYgKGJlZm9yZSkgY29udGFpbmVyLmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGJlZm9yZSkpO1xuXG4gICAgY29uc3QgdG9rZW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgdG9rZW4uY2xhc3NOYW1lID0gJ3JlcGFpci10b2tlbic7XG4gICAgY29uc3QgaXNSZXBhaXJlZCA9IHRoaXMucmVwYWlyZWRJZHMuaGFzKHNlZy5pZCk7XG4gICAgdG9rZW4udGV4dENvbnRlbnQgPSBpc1JlcGFpcmVkID8gc2VnLnJlcGFpci5jb3JyZWN0VGV4dCA6IHNlZy5yZXBhaXIud3JvbmdUZXh0O1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdyZXBhaXInKSB7XG4gICAgICBpZiAoaXNSZXBhaXJlZCkge1xuICAgICAgICB0b2tlbi5jbGFzc0xpc3QuYWRkKCdyZXBhaXJlZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdG9rZW4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlLWVycm9yJyk7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZVJlcGFpclNlZ21lbnRJZCA9PT0gc2VnLmlkKSB7XG4gICAgICAgICAgdG9rZW4uY2xhc3NMaXN0LmFkZCgnZm9jdXNlZC1lcnJvcicpO1xuICAgICAgICB9XG4gICAgICAgIHRva2VuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuYWN0aXZlUmVwYWlyU2VnbWVudElkID0gc2VnLmlkO1xuICAgICAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaXNSZXBhaXJlZCkge1xuICAgICAgdG9rZW4uY2xhc3NMaXN0LmFkZCgncmVwYWlyZWQnKTtcbiAgICB9XG5cbiAgICBjb250YWluZXIuYXBwZW5kQ2hpbGQodG9rZW4pO1xuICAgIGlmIChhZnRlcikgY29udGFpbmVyLmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGFmdGVyKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNsb3RzRG9jayhsZXZlbDogTGV2ZWxEYXRhKTogdm9pZCB7XG4gICAgY29uc3QgdHlwZXM6IE1vZGlmaWVyVHlwZVtdID0gWydwYXJ0aWNpcGlhbCcsICdhYnNvbHV0ZScsICdhcHBvc2l0aXZlJywgJ3N1Ym9yZGluYXRlJ107XG4gICAgZm9yIChjb25zdCB0IG9mIHR5cGVzKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmVsU2xvdHNEb2NrLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1zbG90LWl0ZW1zPVwiJHt0fVwiXWApO1xuICAgICAgaWYgKCFjb250YWluZXIpIGNvbnRpbnVlO1xuICAgICAgY29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuXG4gICAgICBjb25zdCBzbG90dGVkID0gbGV2ZWwuc2VnbWVudHMuZmlsdGVyKChzKSA9PiBzLnR5cGUgPT09IHQgJiYgdGhpcy5zdHJpcHBlZElkcy5oYXMocy5pZCkpO1xuICAgICAgZm9yIChjb25zdCBzZWcgb2Ygc2xvdHRlZCkge1xuICAgICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ3Nsb3R0ZWQtY2hpcCc7XG4gICAgICAgIGNvbnN0IGNsZWFuVGV4dCA9IHNlZy5yZXBhaXJcbiAgICAgICAgICA/IHNlZy50ZXh0LnJlcGxhY2UoJ3tyZXBhaXJ9Jywgc2VnLnJlcGFpci53cm9uZ1RleHQpXG4gICAgICAgICAgOiBzZWcudGV4dDtcbiAgICAgICAgY2hpcC50ZXh0Q29udGVudCA9IGNsZWFuVGV4dC5yZXBsYWNlKC9eLFxccyovLCAnJykucmVwbGFjZSgvLFxccyokLywgJycpO1xuICAgICAgICBjb250YWluZXIuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkNsYXVzZVBvaW50ZXJEb3duKGU6IFBvaW50ZXJFdmVudCwgc2VnOiBDbGF1c2VTZWdtZW50LCBub2RlOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnc3RyaXAnKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgLy8gQ2xpY2tpbmcgYSBDb3JlIFNwaW5lIHNlZ21lbnQgZ2l2ZXMgaW1tZWRpYXRlIGVkdWNhdGlvbmFsIGZlZWRiYWNrXG4gICAgaWYgKHNlZy50eXBlID09PSAnc3BpbmUnKSB7XG4gICAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgKz0gMTtcbiAgICAgIHRoaXMuc291bmQucGxheUVycm9yKCk7XG4gICAgICBub2RlLmNsYXNzTGlzdC5yZW1vdmUoJ3NoYWtlJyk7XG4gICAgICB2b2lkIG5vZGUub2Zmc2V0V2lkdGg7XG4gICAgICBub2RlLmNsYXNzTGlzdC5hZGQoJ3NoYWtlJyk7XG4gICAgICB0aGlzLnNldEJhbm5lcihcbiAgICAgICAgJ0NPUkUgU1BJTkUgQU5DSE9SJyxcbiAgICAgICAgJ1RoYXQgc2VnbWVudCBpcyBwYXJ0IG9mIHRoZSBDb3JlIFNwaW5lIChTdWJqZWN0ICsgTWFpbiBWZXJiKS4gTGVhdmUgaXQgYW5jaG9yZWQgYW5kIHN0cmlwIHRoZSBtb2RpZnlpbmcgY2xhdXNlcyBhcm91bmQgaXQhJyxcbiAgICAgICAgJ3dhcm4nXG4gICAgICApO1xuICAgICAgdGhpcy5lbEh1ZEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7dGhpcy5nZXRBY2N1cmFjeSgpfSVgO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEJlZ2luIHBvdGVudGlhbCBkcmFnICsgc2VsZWN0XG4gICAgdGhpcy5kcmFnZ2luZ0NsYXVzZUlkID0gc2VnLmlkO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IGUuY2xpZW50WDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSBlLmNsaWVudFk7XG4gICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcblxuICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9IHNlZy5pZDtcbiAgICB0aGlzLnNvdW5kLnBsYXlEZXRhY2goKTtcbiAgICB0aGlzLnJlbmRlclNlbnRlbmNlTm9kZXModGhpcy5nZXRDdXJyZW50TGV2ZWwoKSk7XG4gICAgdGhpcy5zeW5jVHJ1c3NHZW9tZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0NsYXVzZUlkIHx8IHRoaXMucGhhc2UgIT09ICdzdHJpcCcpIHJldHVybjtcbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICBpZiAoIXRoaXMuZHJhZ01vdmVkICYmIE1hdGguaHlwb3QoZHgsIGR5KSA+IDEwKSB7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICBjb25zdCBzZWcgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpLnNlZ21lbnRzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRoaXMuZHJhZ2dpbmdDbGF1c2VJZCk7XG4gICAgICBpZiAoc2VnKSB7XG4gICAgICAgIGNvbnN0IGNsZWFuVGV4dCA9IHNlZy5yZXBhaXIgPyBzZWcudGV4dC5yZXBsYWNlKCd7cmVwYWlyfScsIHNlZy5yZXBhaXIud3JvbmdUZXh0KSA6IHNlZy50ZXh0O1xuICAgICAgICB0aGlzLmVsRHJhZ0dob3N0LnRleHRDb250ZW50ID0gY2xlYW5UZXh0O1xuICAgICAgICB0aGlzLmVsRHJhZ0dob3N0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgICAgY29uc3Qgb3JpZ05vZGUgPSB0aGlzLmVsU2VudGVuY2VGbG93LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KFxuICAgICAgICBgW2RhdGEtY2xhdXNlLWlkPVwiJHt0aGlzLmRyYWdnaW5nQ2xhdXNlSWR9XCJdYFxuICAgICAgKTtcbiAgICAgIG9yaWdOb2RlPy5jbGFzc0xpc3QuYWRkKCdkcmFnZ2luZycpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgdGhpcy5lbERyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZWxEcmFnR2hvc3Quc3R5bGUudG9wID0gYCR7ZS5jbGllbnRZfXB4YDtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0SG92ZXJlZFNsb3QoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nQ2xhdXNlSWQpIHJldHVybjtcbiAgICBjb25zdCBjbGF1c2VJZCA9IHRoaXMuZHJhZ2dpbmdDbGF1c2VJZDtcbiAgICBjb25zdCB3YXNEcmFnID0gdGhpcy5kcmFnTW92ZWQ7XG4gICAgdGhpcy5jYW5jZWxEcmFnKCk7XG5cbiAgICBpZiAod2FzRHJhZykge1xuICAgICAgY29uc3Qgc2xvdEJ0biA9IHRoaXMuZmluZFNsb3RVbmRlclBvaW50KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGlmIChzbG90QnRuKSB7XG4gICAgICAgIGNvbnN0IHNsb3RUeXBlID0gc2xvdEJ0bi5kYXRhc2V0LnNsb3QgYXMgTW9kaWZpZXJUeXBlO1xuICAgICAgICB0aGlzLmF0dGVtcHRTdHJpcFRvU2xvdChjbGF1c2VJZCwgc2xvdFR5cGUsIHNsb3RCdG4pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2FuY2VsRHJhZygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdnaW5nQ2xhdXNlSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5lbERyYWdHaG9zdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsU2xvdHNEb2NrXG4gICAgICAucXVlcnlTZWxlY3RvckFsbCgnLmNsYXVzZS1zbG90LmRyb3AtaG92ZXInKVxuICAgICAgLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJykpO1xuICAgIHRoaXMuZWxTZW50ZW5jZUZsb3dcbiAgICAgIC5xdWVyeVNlbGVjdG9yQWxsKCcuY2xhdXNlLW5vZGUuZHJhZ2dpbmcnKVxuICAgICAgLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnZ2luZycpKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFNsb3RVbmRlclBvaW50KHg6IG51bWJlciwgeTogbnVtYmVyKTogSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsIHtcbiAgICBjb25zdCBzbG90cyA9IHRoaXMuZWxTbG90c0RvY2sucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jbGF1c2Utc2xvdCcpO1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiBzbG90cykge1xuICAgICAgY29uc3QgciA9IHNsb3QuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoeCA+PSByLmxlZnQgJiYgeCA8PSByLnJpZ2h0ICYmIHkgPj0gci50b3AgJiYgeSA8PSByLmJvdHRvbSkge1xuICAgICAgICByZXR1cm4gc2xvdDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodEhvdmVyZWRTbG90KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLmVsU2xvdHNEb2NrLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2xhdXNlLXNsb3QnKTtcbiAgICBzbG90cy5mb3JFYWNoKChzbG90KSA9PiB7XG4gICAgICBjb25zdCByID0gc2xvdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGluc2lkZSA9IHggPj0gci5sZWZ0ICYmIHggPD0gci5yaWdodCAmJiB5ID49IHIudG9wICYmIHkgPD0gci5ib3R0b207XG4gICAgICBzbG90LmNsYXNzTGlzdC50b2dnbGUoJ2Ryb3AtaG92ZXInLCBpbnNpZGUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0U3RyaXBUb1Nsb3QoXG4gICAgY2xhdXNlSWQ6IHN0cmluZyxcbiAgICBzbG90VHlwZTogTW9kaWZpZXJUeXBlLFxuICAgIHNsb3RFbDogSFRNTEJ1dHRvbkVsZW1lbnRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IHNlZyA9IGxldmVsLnNlZ21lbnRzLmZpbmQoKHMpID0+IHMuaWQgPT09IGNsYXVzZUlkKTtcbiAgICBpZiAoIXNlZyB8fCBzZWcudHlwZSA9PT0gJ3NwaW5lJykgcmV0dXJuO1xuXG4gICAgdGhpcy50b3RhbEF0dGVtcHRzICs9IDE7XG5cbiAgICBpZiAoc2VnLnR5cGUgPT09IHNsb3RUeXBlKSB7XG4gICAgICB0aGlzLmNvcnJlY3RBdHRlbXB0cyArPSAxO1xuICAgICAgdGhpcy5zdHJpcHBlZElkcy5hZGQoc2VnLmlkKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9IG51bGw7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgIHRoaXMuc291bmQucGxheVNuYXAoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuXG4gICAgICBjb25zdCByZWN0ID0gc2xvdEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blNuYXBGbGFzaChyZWN0LmxlZnQgKyByZWN0LndpZHRoIC8gMiwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAvIDIsICcjMTBiOTgxJyk7XG4gICAgICBzbG90RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2xvdC1zbmFwJyk7XG4gICAgICB2b2lkIHNsb3RFbC5vZmZzZXRXaWR0aDtcbiAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdzbG90LXNuYXAnKTtcblxuICAgICAgY29uc3QgcmVtYWluaW5nID0gbGV2ZWwuc2VnbWVudHMuZmlsdGVyKFxuICAgICAgICAocykgPT4gcy50eXBlICE9PSAnc3BpbmUnICYmICF0aGlzLnN0cmlwcGVkSWRzLmhhcyhzLmlkKVxuICAgICAgKS5sZW5ndGg7XG5cbiAgICAgIGlmIChyZW1haW5pbmcgPT09IDApIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdyZXBhaXInO1xuICAgICAgICB0aGlzLnByZWNpc2lvbkJvbnVzID0gMjAwO1xuICAgICAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlFcnJvcigpO1xuICAgICAgc2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Nsb3QtZXJyb3InKTtcbiAgICAgIHZvaWQgc2xvdEVsLm9mZnNldFdpZHRoO1xuICAgICAgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ3Nsb3QtZXJyb3InKTtcbiAgICAgIHRoaXMuc2V0QmFubmVyKFxuICAgICAgICAnTUlTTUFUQ0hFRCBCUkFOQ0gnLFxuICAgICAgICBgTm90IGEgJHtTTE9UX0xBQkVMU1tzbG90VHlwZV19IGNsYXVzZS4gSGludDogJHtzZWcuaGludCA/PyAnRXhhbWluZSBob3cgdGhpcyBwaHJhc2UgY29ubmVjdHMgdG8gdGhlIENvcmUgU3BpbmUuJ31gLFxuICAgICAgICAnd2FybidcbiAgICAgICk7XG4gICAgICB0aGlzLmVsSHVkQWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHt0aGlzLmdldEFjY3VyYWN5KCl9JWA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZXBhaXJQYW5lbChsZXZlbDogTGV2ZWxEYXRhKTogdm9pZCB7XG4gICAgY29uc3Qgc2VnID0gbGV2ZWwuc2VnbWVudHMuZmluZCgocykgPT4gcy5pZCA9PT0gdGhpcy5hY3RpdmVSZXBhaXJTZWdtZW50SWQpO1xuICAgIGlmICghc2VnIHx8ICFzZWcucmVwYWlyKSByZXR1cm47XG5cbiAgICB0aGlzLmVsUmVwYWlyUHJvbXB0LnRleHRDb250ZW50ID0gc2VnLnJlcGFpci5wcm9tcHQ7XG4gICAgdGhpcy5lbFJlcGFpck9wdGlvbnMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IG9wdCBvZiBzZWcucmVwYWlyLm9wdGlvbnMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncmVwYWlyLWNob2ljZS1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gb3B0O1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hdHRlbXB0UmVwYWlyKHNlZywgb3B0LCBidG4pKTtcbiAgICAgIHRoaXMuZWxSZXBhaXJPcHRpb25zLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0UmVwYWlyKHNlZzogQ2xhdXNlU2VnbWVudCwgY2hvc2VuOiBzdHJpbmcsIGJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQpOiB2b2lkIHtcbiAgICBpZiAoIXNlZy5yZXBhaXIgfHwgdGhpcy5waGFzZSAhPT0gJ3JlcGFpcicpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy50b3RhbEF0dGVtcHRzICs9IDE7XG5cbiAgICBpZiAoY2hvc2VuID09PSBzZWcucmVwYWlyLmNvcnJlY3RUZXh0KSB7XG4gICAgICB0aGlzLmNvcnJlY3RBdHRlbXB0cyArPSAxO1xuICAgICAgdGhpcy5yZXBhaXJlZElkcy5hZGQoc2VnLmlkKTtcbiAgICAgIGNvbnN0IGJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnByZWNpc2lvbkJvbnVzKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwICsgYm9udXM7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlSZXBhaXIoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjApO1xuXG4gICAgICBjb25zdCByZWN0ID0gYnRuLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blNuYXBGbGFzaChyZWN0LmxlZnQgKyByZWN0LndpZHRoIC8gMiwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAvIDIsICcjMTBiOTgxJyk7XG5cbiAgICAgIHRoaXMuZWxSdWxlQ2FsbG91dC50ZXh0Q29udGVudCA9IGBcdTI3MTMgJHtzZWcucmVwYWlyLnJ1bGVFeHBsYW5hdGlvbn1gO1xuICAgICAgdGhpcy5lbFJ1bGVDYWxsb3V0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgICBjb25zdCBuZXh0UmVwYWlyID0gbGV2ZWwuc2VnbWVudHMuZmluZCgocykgPT4gcy5yZXBhaXIgJiYgIXRoaXMucmVwYWlyZWRJZHMuaGFzKHMuaWQpKTtcbiAgICAgIGlmIChuZXh0UmVwYWlyKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlUmVwYWlyU2VnbWVudElkID0gbmV4dFJlcGFpci5pZDtcbiAgICAgICAgdGhpcy5wcmVjaXNpb25Cb251cyA9IE1hdGgubWluKDIwMCwgdGhpcy5wcmVjaXNpb25Cb251cyArIDYwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWN0aXZlUmVwYWlyU2VnbWVudElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdwYXJhcGhyYXNlJztcbiAgICAgICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMucHJlY2lzaW9uQm9udXMgPSBNYXRoLm1heCg0MCwgdGhpcy5wcmVjaXNpb25Cb251cyAtIDM1KTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCd3cm9uZycpO1xuICAgICAgdm9pZCBidG4ub2Zmc2V0V2lkdGg7XG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgnd3JvbmcnKTtcbiAgICAgIHRoaXMuc2V0QmFubmVyKFxuICAgICAgICAnQUdSRUVNRU5UIEVSUk9SIFBFUlNJU1RTJyxcbiAgICAgICAgYFwiJHtjaG9zZW59XCIgZG9lcyBub3QgYWdyZWUgd2l0aCB0aGUgZ292ZXJuaW5nIHN1YmplY3QvYW50ZWNlZGVudC4gUmUtcmVhZCB0aGUgQ29yZSBTcGluZSBjYXJlZnVsbHkhYCxcbiAgICAgICAgJ3dhcm4nXG4gICAgICApO1xuICAgICAgdGhpcy5lbEh1ZEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7dGhpcy5nZXRBY2N1cmFjeSgpfSVgO1xuICAgICAgdGhpcy51cGRhdGVQcmVjaXNpb25NZXRlclVJKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQYXJhcGhyYXNlUGFuZWwobGV2ZWw6IExldmVsRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuZWxQYXJhcGhyYXNlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBsZXR0ZXJzID0gWydBJywgJ0InLCAnQyddO1xuXG4gICAgbGV2ZWwucGFyYXBocmFzZXMuZm9yRWFjaCgob3B0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAncGFyYXBocmFzZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwicGFyYS1sZXR0ZXJcIj5PUFRJT04gJHtsZXR0ZXJzW2lkeF19PC9zcGFuPjxzcGFuPiR7b3B0LnRleHR9PC9zcGFuPmA7XG5cbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGFyYXBocmFzZScpIHJldHVybjtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgKz0gMTtcblxuICAgICAgICBpZiAob3B0LmlzQ29ycmVjdCkge1xuICAgICAgICAgIHRoaXMuY29ycmVjdEF0dGVtcHRzICs9IDE7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICAgICAgaWYgKCF0aGlzLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsZXZlbC5pZCkpIHtcbiAgICAgICAgICAgIHRoaXMuY29tcGxldGVkTGV2ZWxzLnB1c2gobGV2ZWwuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ3ZlcmlmaWVkJztcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlTdGFtcCgpO1xuICAgICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgICAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclN0YW1wKCdERUNPREVEJywgYEFSQ0hJVkUgMCR7dGhpcy5sZXZlbEluZGV4ICsgMX0gLy8gVkVSSUZJRURgKTtcbiAgICAgICAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlFcnJvcigpO1xuICAgICAgICAgIGNhcmQuY2xhc3NMaXN0LnJlbW92ZSgnd3JvbmcnKTtcbiAgICAgICAgICB2b2lkIGNhcmQub2Zmc2V0V2lkdGg7XG4gICAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICAgIHRoaXMuc2V0QmFubmVyKCdQQVJBUEhSQVNFIERSSUZUJywgb3B0LmZlZWRiYWNrLCAnd2FybicpO1xuICAgICAgICAgIHRoaXMuZWxIdWRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke3RoaXMuZ2V0QWNjdXJhY3koKX0lYDtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZWxQYXJhcGhyYXNlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvTmV4dExldmVsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggPCBMRVZFTFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5sZXZlbEluZGV4ICs9IDE7XG4gICAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbXBsZXRlQWxsQmx1ZXByaW50cygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVBbGxCbHVlcHJpbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgdGhpcy5oaWdoU2NvcmUpO1xuICAgIHZvaWQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuXG4gICAgdGhpcy5zb3VuZC5wbGF5VmljdG9yeSgpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0TW9kZSgnZ2FtZW92ZXInLCAndmVyaWZpZWQnKTtcblxuICAgIHRoaXMuZWxIdWRCYXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbFBsYXlTdGFnZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsQ29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5lbEZpbmFsU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5lbEZpbmFsQWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHt0aGlzLmdldEFjY3VyYWN5KCl9JWA7XG4gICAgdGhpcy5lbEZpbmFsQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmhpZ2hTY29yZSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJIaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzdHJpcCcpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9XG4gICAgICAgICh0aGlzLnNlbGVjdGVkQ2xhdXNlSWQgJiZcbiAgICAgICAgICBsZXZlbC5zZWdtZW50cy5maW5kKFxuICAgICAgICAgICAgKHMpID0+IHMuaWQgPT09IHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCAmJiBzLnR5cGUgIT09ICdzcGluZScgJiYgIXRoaXMuc3RyaXBwZWRJZHMuaGFzKHMuaWQpXG4gICAgICAgICAgKSkgfHxcbiAgICAgICAgbGV2ZWwuc2VnbWVudHMuZmluZCgocykgPT4gcy50eXBlICE9PSAnc3BpbmUnICYmICF0aGlzLnN0cmlwcGVkSWRzLmhhcyhzLmlkKSk7XG5cbiAgICAgIGlmICh0YXJnZXQgJiYgdGFyZ2V0LnR5cGUgIT09ICdzcGluZScpIHtcbiAgICAgICAgdGhpcy5oaW50ZWRJZHMuYWRkKHRhcmdldC5pZCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9IHRhcmdldC5pZDtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5yZW5kZXJTZW50ZW5jZU5vZGVzKGxldmVsKTtcbiAgICAgICAgdGhpcy5zZXRCYW5uZXIoXG4gICAgICAgICAgYFgtUkFZIEhJTlQgLy8gJHtTTE9UX0xBQkVMU1t0YXJnZXQudHlwZV0udG9VcHBlckNhc2UoKX1gLFxuICAgICAgICAgIHRhcmdldC5oaW50ID8/IGBDbGFzc2lmeSB0aGlzIGNsYXVzZSBhcyAke1NMT1RfTEFCRUxTW3RhcmdldC50eXBlXX0uYCxcbiAgICAgICAgICAnbm9ybWFsJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLnN5bmNUcnVzc0dlb21ldHJ5KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncmVwYWlyJykge1xuICAgICAgY29uc3Qgc2VnID0gbGV2ZWwuc2VnbWVudHMuZmluZCgocykgPT4gcy5pZCA9PT0gdGhpcy5hY3RpdmVSZXBhaXJTZWdtZW50SWQpO1xuICAgICAgaWYgKHNlZz8ucmVwYWlyKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2V0QmFubmVyKCdTVVJHRU9OIEhJTlQnLCBzZWcucmVwYWlyLnByb21wdCwgJ25vcm1hbCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3BhcmFwaHJhc2UnKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zZXRCYW5uZXIoXG4gICAgICAgICdQQVJBUEhSQVNFIEhJTlQnLFxuICAgICAgICBgTWF0Y2ggdGhlIGNvcmUgc2tlbGV0b246IFwiJHtsZXZlbC5za2VsZXRvblByZXZpZXd9XCIgd2l0aG91dCByZXZlcnNpbmcgY2F1c2Ugb3IgZWZmZWN0LmAsXG4gICAgICAgICdub3JtYWwnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUHJlY2lzaW9uTWV0ZXJVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICgodGhpcy5wcmVjaXNpb25Cb251cyAtIDQwKSAvIDE2MCkgKiAxMDApKTtcbiAgICB0aGlzLmVsUHJlY2lzaW9uRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmVsUHJlY2lzaW9uVmFsLnRleHRDb250ZW50ID0gYCske01hdGgucm91bmQodGhpcy5wcmVjaXNpb25Cb251cyl9YDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1RydXNzR2VvbWV0cnkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVuZGVyZXIuc2V0VHJ1c3NMaW5rcyhbXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbGlua3M6IFRydXNzTGlua1tdID0gW107XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzdHJpcCcpIHtcbiAgICAgIC8vIENvbm5lY3QgY29sbGFwc2VkIG1vZGlmaWVyIGJhZGdlcyBpbiBzZW50ZW5jZSB0byB0aGVpciBjb3JyZXNwb25kaW5nIHNsb3RzXG4gICAgICBmb3IgKGNvbnN0IHNlZyBvZiBsZXZlbC5zZWdtZW50cykge1xuICAgICAgICBpZiAoc2VnLnR5cGUgPT09ICdzcGluZScpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBub2RlRWwgPSB0aGlzLmVsU2VudGVuY2VGbG93LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1jbGF1c2UtaWQ9XCIke3NlZy5pZH1cIl1gKTtcbiAgICAgICAgY29uc3Qgc2xvdEVsID0gdGhpcy5lbFNsb3RzRG9jay5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtc2xvdD1cIiR7c2VnLnR5cGV9XCJdYCk7XG4gICAgICAgIGlmICghbm9kZUVsIHx8ICFzbG90RWwpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IG5yID0gbm9kZUVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBjb25zdCBzciA9IHNsb3RFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgaWYgKG5yLndpZHRoID09PSAwIHx8IHNyLndpZHRoID09PSAwKSBjb250aW51ZTtcblxuICAgICAgICBpZiAodGhpcy5zdHJpcHBlZElkcy5oYXMoc2VnLmlkKSkge1xuICAgICAgICAgIGxpbmtzLnB1c2goe1xuICAgICAgICAgICAgeDE6IG5yLmxlZnQgKyBuci53aWR0aCAvIDIsXG4gICAgICAgICAgICB5MTogbnIuYm90dG9tLFxuICAgICAgICAgICAgeDI6IHNyLmxlZnQgKyBzci53aWR0aCAvIDIsXG4gICAgICAgICAgICB5Mjogc3IudG9wLFxuICAgICAgICAgICAgY29sb3I6IFNMT1RfQ09MT1JTW3NlZy50eXBlXSxcbiAgICAgICAgICAgIGRhc2hlZDogZmFsc2UsXG4gICAgICAgICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRDbGF1c2VJZCA9PT0gc2VnLmlkKSB7XG4gICAgICAgICAgLy8gQWN0aXZlIFgtcmF5IHByb2plY3Rpb24gbGluZXMgdG8gYWxsIDQgY2FuZGlkYXRlIHNsb3RzXG4gICAgICAgICAgY29uc3QgYWxsU2xvdHMgPSB0aGlzLmVsU2xvdHNEb2NrLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuY2xhdXNlLXNsb3QnKTtcbiAgICAgICAgICBhbGxTbG90cy5mb3JFYWNoKChjYW5kKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBjciA9IGNhbmQuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgICAgICBsaW5rcy5wdXNoKHtcbiAgICAgICAgICAgICAgeDE6IG5yLmxlZnQgKyBuci53aWR0aCAvIDIsXG4gICAgICAgICAgICAgIHkxOiBuci5ib3R0b20sXG4gICAgICAgICAgICAgIHgyOiBjci5sZWZ0ICsgY3Iud2lkdGggLyAyLFxuICAgICAgICAgICAgICB5MjogY3IudG9wLFxuICAgICAgICAgICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgICAgICAgICAgICBkYXNoZWQ6IHRydWUsXG4gICAgICAgICAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncmVwYWlyJykge1xuICAgICAgY29uc3QgZXJyb3JFbCA9IHRoaXMuZWxTZW50ZW5jZUZsb3cucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJy5yZXBhaXItdG9rZW4uZm9jdXNlZC1lcnJvcicpO1xuICAgICAgY29uc3QgcGFuZWxSZWN0ID0gdGhpcy5lbFJlcGFpclBhbmVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKGVycm9yRWwgJiYgcGFuZWxSZWN0LndpZHRoID4gMCkge1xuICAgICAgICBjb25zdCBlciA9IGVycm9yRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGxpbmtzLnB1c2goe1xuICAgICAgICAgIHgxOiBlci5sZWZ0ICsgZXIud2lkdGggLyAyLFxuICAgICAgICAgIHkxOiBlci5ib3R0b20sXG4gICAgICAgICAgeDI6IHBhbmVsUmVjdC5sZWZ0ICsgcGFuZWxSZWN0LndpZHRoIC8gMixcbiAgICAgICAgICB5MjogcGFuZWxSZWN0LnRvcCxcbiAgICAgICAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgICAgICAgIGRhc2hlZDogdHJ1ZSxcbiAgICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIuc2V0VHJ1c3NMaW5rcyhsaW5rcyk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERyYWZ0aW5nQ2FudmFzUmVuZGVyZXIgfSBmcm9tICcuL2NhbnZhc1JlbmRlcmVyJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9nYW1lQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBpZiBmb250IGxvYWRpbmcgZmFpbHMgaW4gaGVhZGxlc3MgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZnRpbmctY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICBpZiAoIWNhbnZhcykge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZHJhZnRpbmctY2FudmFzIGVsZW1lbnQuJyk7XG4gIH1cblxuICBjb25zdCByZW5kZXJlciA9IG5ldyBEcmFmdGluZ0NhbnZhc1JlbmRlcmVyKGNhbnZhcyk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgR2FtZUNvbnRyb2xsZXIocmVuZGVyZXIsIHNvdW5kKTtcbiAgYXdhaXQgY29udHJvbGxlci5pbml0KCk7XG5cbiAgY29uc3QgaGFuZGxlUmVzaXplID0gKCk6IHZvaWQgPT4ge1xuICAgIHJlbmRlcmVyLnJlc2l6ZSgpO1xuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgaGFuZGxlUmVzaXplKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy90ZXN0IGhhbmRsZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb250cm9sbGVyLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY29udHJvbGxlci5wYXVzZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY29udHJvbGxlci5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0TmV3R2FtZSgpIHtcbiAgICAgIGNvbnRyb2xsZXIuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgfTtcblxuICBsZXQgbGFzdFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgbG9vcCA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIGxhc3RUaW1lKSAvIDEwMDApKTtcbiAgICBsYXN0VGltZSA9IG5vdztcbiAgICBjb250cm9sbGVyLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICByZW5kZXJlci5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1Qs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
