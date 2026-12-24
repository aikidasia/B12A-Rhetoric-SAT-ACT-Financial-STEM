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
  var LabAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.72,
        muteStorageKey: "prose_flow_circuit_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      const res = await this.mgr.load({
        bgm: "assets/audio/bgm_lab.mp3"
      });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted && !this.mgr.isMuted()) {
        this.startBgmIfReady();
      }
    }
    startBgmIfReady() {
      if (this.bgmStarted) return;
      if (this.bgmLoaded) {
        this.mgr.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
        this.bgmStarted = true;
      } else {
        this.mgr.playBgm("assets/audio/bgm_lab.mp3", { loop: true, volume: 0.24, fadeMs: 600 });
        this.bgmStarted = true;
      }
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      if (!muted) {
        this.mgr.unlock();
        this.startBgmIfReady();
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    getCtxAndOut() {
      if (this.mgr.isMuted()) return null;
      if (!this.mgr.context || !this.mgr.sfxGain) {
        this.mgr.unlock();
      }
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out) return null;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      return { ctx, out };
    }
    /** Soft mechanical relay click when flipping clause order */
    playFlip() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 6e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    /** Crisp metallic typewriter bell chime when a Known -> New bridge locks */
    playBridgeLock(stepIndex) {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const semitoneOffsets = [0, 2, 4, 5, 7, 9];
      const semi = semitoneOffsets[Math.max(0, Math.min(semitoneOffsets.length - 1, stepIndex))];
      const baseFreq = 1280 * Math.pow(2, semi / 12);
      const partials = [
        { mult: 1, amp: 0.24, decay: 0.62 },
        { mult: 2.756, amp: 0.11, decay: 0.34 },
        { mult: 5.404, amp: 0.05, decay: 0.16 }
      ];
      for (const p of partials) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq * p.mult, now);
        gain.gain.setValueAtTime(1e-4, now);
        gain.gain.linearRampToValueAtTime(p.amp, now + 4e-3);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + p.decay);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + p.decay + 0.02);
      }
    }
    /** Low electrical buzz/hum when flow stalls in red light */
    playStall() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(340, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      filter.connect(gain);
      gain.connect(out);
      for (const freq of [108, 113]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + 0.26);
      }
    }
    /** Static glitch stutter sound for unstable academic terms */
    playGlitch() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const gate = Math.floor(i / 650) % 2 === 0 ? 1 : 0.2;
        data[i] = (Math.random() * 2 - 1) * gate;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.setValueAtTime(1900, now);
      band.Q.setValueAtTime(2.4, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      noise.connect(band);
      band.connect(gain);
      gain.connect(out);
      noise.start(now);
    }
    /** Upward confirmation chime when stabilizing an unstable term */
    playStabilize() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const freqs = [660, 990];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.065;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.18);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    }
    /** Celebratory thermal printer feed + radiant harmonic chord for the certificate */
    playCertificatePrint() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      for (let i = 0; i < 4; i++) {
        const t = now + i * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(880 + i * 80, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 5e-3);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.04);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.045);
      }
      const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
      chord.forEach((freq, idx) => {
        const t = now + 0.28 + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.95);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.98);
      });
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/circuitCanvas.ts
  var CircuitCanvas = class {
    canvas;
    ctx;
    bgImage;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    sparks = [];
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImage.src = "assets/bg_circuit_board.png";
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    spawnBurst(x, y, color, count = 14) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 45 + Math.random() * 130;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.36,
          color,
          size: 1.8 + Math.random() * 2.4
        });
      }
    }
    spawnCelebration() {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      for (let i = 0; i < 42; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 80 + Math.random() * 260;
        this.sparks.push({
          x: cx + (Math.random() - 0.5) * 260,
          y: cy + (Math.random() - 0.5) * 140,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.6,
          color: i % 2 === 0 ? "#38e8ff" : "#ffb84d",
          size: 2.2 + Math.random() * 2.8
        });
      }
    }
    getPortCenter(selector) {
      const el = document.querySelector(selector);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return null;
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5
      };
    }
    buildTracePoints(from, to) {
      const dy = Math.abs(to.y - from.y);
      if (dy < 36 && to.x > from.x) {
        const midX = (from.x + to.x) * 0.5;
        return [
          from,
          { x: midX, y: from.y },
          { x: midX, y: to.y },
          to
        ];
      }
      const rightStub = Math.min(this.width - 10, from.x + 18);
      const leftStub = Math.max(10, to.x - 18);
      const midY = (from.y + to.y) * 0.5;
      return [
        from,
        { x: rightStub, y: from.y },
        { x: rightStub, y: midY },
        { x: leftStub, y: midY },
        { x: leftStub, y: to.y },
        to
      ];
    }
    samplePolyline(points, t) {
      let totalLen = 0;
      const segLens = [];
      for (let i = 0; i < points.length - 1; i++) {
        const dx = points[i + 1].x - points[i].x;
        const dy = points[i + 1].y - points[i].y;
        const len = Math.hypot(dx, dy);
        segLens.push(len);
        totalLen += len;
      }
      if (totalLen <= 1e-3) return points[0];
      let target = Math.max(0, Math.min(1, t)) * totalLen;
      for (let i = 0; i < segLens.length; i++) {
        if (target <= segLens[i] || i === segLens.length - 1) {
          const localT = segLens[i] > 0 ? target / segLens[i] : 0;
          return {
            x: points[i].x + (points[i + 1].x - points[i].x) * localT,
            y: points[i].y + (points[i + 1].y - points[i].y) * localT
          };
        }
        target -= segLens[i];
      }
      return points[points.length - 1];
    }
    drawTrace(points, mode, pulsePhase) {
      if (points.length < 2) return;
      const ctx = this.ctx;
      const start = points[0];
      const end = points[points.length - 1];
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const tracePath = () => {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i].x, points[i].y);
        }
      };
      if (mode === "active") {
        const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
        grad.addColorStop(0, "#38e8ff");
        grad.addColorStop(1, "#ffb84d");
        tracePath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 7;
        ctx.globalAlpha = 0.24;
        ctx.stroke();
        tracePath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = 0.95;
        ctx.stroke();
        for (let p = 0; p < 2; p++) {
          const u = (pulsePhase + p * 0.5) % 1;
          const pt = this.samplePolyline(points, u);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = u < 0.5 ? "#8ff6ff" : "#ffd584";
          ctx.shadowColor = u < 0.5 ? "#38e8ff" : "#ffb84d";
          ctx.shadowBlur = 12;
          ctx.globalAlpha = 1;
          ctx.fill();
        }
      } else if (mode === "stalled") {
        const pulse = 0.55 + 0.45 * Math.sin(this.time * 7.5);
        tracePath();
        ctx.strokeStyle = "#ff4757";
        ctx.lineWidth = 6;
        ctx.globalAlpha = 0.2 + 0.16 * pulse;
        ctx.stroke();
        tracePath();
        ctx.strokeStyle = "#ff5c6c";
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        const pt = this.samplePolyline(points, 0.84 + 0.06 * Math.sin(this.time * 9));
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = "#ff6b78";
        ctx.shadowColor = "#ff4757";
        ctx.shadowBlur = 14;
        ctx.fill();
      } else if (mode === "local") {
        tracePath();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(56, 232, 255, 0.5)";
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        tracePath();
        ctx.strokeStyle = "rgba(116, 152, 184, 0.24)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
    updateAndRender(dt, evalState) {
      this.time += dt;
      const ctx = this.ctx;
      ctx.fillStyle = "#0b1118";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded) {
        const imgRatio = this.bgImage.width / this.bgImage.height;
        const viewRatio = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let offsetX = 0;
        let offsetY = 0;
        if (viewRatio > imgRatio) {
          drawH = this.width / imgRatio;
          offsetY = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgRatio;
          offsetX = (this.width - drawW) * 0.5;
        }
        ctx.globalAlpha = 0.92;
        ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
      if (evalState.isComplete) {
        const sheen = ctx.createLinearGradient(0, 0, this.width, this.height);
        sheen.addColorStop(0, "rgba(56, 232, 255, 0.08)");
        sheen.addColorStop(1, "rgba(255, 184, 77, 0.1)");
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const topicOut = this.getPortCenter('[data-port="topic-out"]');
      const s1In = this.getPortCenter('[data-port="in-0"]');
      if (topicOut && s1In) {
        const s1Mode = evalState.nodeLinked[0] ? "active" : evalState.firstStallIndex === 0 ? "stalled" : "idle";
        const topicTrace = [
          topicOut,
          { x: topicOut.x, y: topicOut.y + 20 },
          { x: Math.max(12, s1In.x - 16), y: topicOut.y + 20 },
          { x: Math.max(12, s1In.x - 16), y: s1In.y },
          s1In
        ];
        this.drawTrace(topicTrace, s1Mode, this.time * 0.72 % 1);
      }
      for (let i = 0; i < 5; i++) {
        const outPt = this.getPortCenter(`[data-port="out-${i}"]`);
        const inPt = this.getPortCenter(`[data-port="in-${i + 1}"]`);
        if (!outPt || !inPt) continue;
        let mode = "idle";
        if (evalState.bridgeActive[i]) {
          mode = "active";
        } else if (evalState.firstStallIndex === i + 1) {
          mode = "stalled";
        } else if (evalState.bridgeLocalMatch[i]) {
          mode = "local";
        }
        const points = this.buildTracePoints(outPt, inPt);
        this.drawTrace(points, mode, (this.time * 0.62 + i * 0.17) % 1);
      }
      if (evalState.firstStallIndex >= 0 && Math.random() < dt * 7) {
        const stallPort = this.getPortCenter(`[data-port="in-${evalState.firstStallIndex}"]`);
        if (stallPort) {
          this.sparks.push({
            x: stallPort.x,
            y: stallPort.y,
            vx: (Math.random() - 0.5) * 70,
            vy: (Math.random() - 0.5) * 70,
            life: 0,
            maxLife: 0.28 + Math.random() * 0.2,
            color: "#ff4757",
            size: 1.8
          });
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        const alpha = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // src/paragraphs.ts
  var PARAGRAPHS = [
    {
      id: "kelp-ecology",
      shortTitle: "01 \u2022 Ecology",
      title: "Marine Ecosystems & Kelp Forests",
      discipline: "Environmental Science",
      topicConcept: "upwelling",
      topicDisplay: "Coastal Upwelling",
      sentences: [
        {
          id: 1,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "upwelling",
              oldDisplay: "Coastal Upwelling",
              newConcept: "kelp_canopies",
              newDisplay: "Kelp Canopies",
              segments: [
                { text: "Cold " },
                { text: "coastal upwelling", role: "old" },
                { text: " delivers nutrient-rich water that fuels towering " },
                { text: "kelp canopies", role: "new" },
                { text: " along temperate shorelines." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "kelp_canopies",
              oldDisplay: "Kelp Canopies",
              newConcept: "upwelling",
              newDisplay: "Coastal Upwelling",
              segments: [
                { text: "Towering " },
                { text: "kelp canopies", role: "old" },
                { text: " along temperate shorelines are fueled by nutrient-rich water from cold " },
                { text: "coastal upwelling", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 2,
          correctVariant: 0,
          initialVariant: 0,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "kelp_canopies",
              oldDisplay: "Kelp Canopies",
              newConcept: "sea_urchins",
              newDisplay: "Sea Urchins",
              segments: [
                { text: "These dense " },
                { text: "kelp canopies", role: "old" },
                { text: " provide vital shelter and food for grazing " },
                { text: "sea urchins", role: "new" },
                { text: " across the rocky reef." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "sea_urchins",
              oldDisplay: "Sea Urchins",
              newConcept: "kelp_canopies",
              newDisplay: "Kelp Canopies",
              segments: [
                { text: "Grazing " },
                { text: "sea urchins", role: "old" },
                { text: " across the rocky reef are sheltered and fed by these dense " },
                { text: "kelp canopies", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 3,
          correctVariant: 0,
          initialVariant: 1,
          unstableTerm: "sea urchins",
          unstableIntervalSec: 11.5,
          variants: [
            {
              voiceLabel: "PASSIVE",
              oldConcept: "sea_urchins",
              oldDisplay: "Sea Urchins",
              newConcept: "sea_otters",
              newDisplay: "Sea Otters",
              segments: [
                { text: "Left unchecked, voracious " },
                { text: "sea urchins", role: "old", unstable: true },
                { text: " are kept in ecological balance by predatory " },
                { text: "sea otters", role: "new" },
                { text: "." }
              ]
            },
            {
              voiceLabel: "ACTIVE",
              oldConcept: "sea_otters",
              oldDisplay: "Sea Otters",
              newConcept: "sea_urchins",
              newDisplay: "Sea Urchins",
              segments: [
                { text: "Predatory " },
                { text: "sea otters", role: "old" },
                { text: " keep voracious " },
                { text: "sea urchins", role: "new", unstable: true },
                { text: " in ecological balance when populations surge." }
              ]
            }
          ]
        },
        {
          id: 4,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "sea_otters",
              oldDisplay: "Sea Otters",
              newConcept: "carbon_storage",
              newDisplay: "Carbon Storage",
              segments: [
                { text: "By protecting the forest, " },
                { text: "sea otters", role: "old" },
                { text: " dramatically expand long-term " },
                { text: "carbon storage", role: "new" },
                { text: " within underwater biomass." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "carbon_storage",
              oldDisplay: "Carbon Storage",
              newConcept: "sea_otters",
              newDisplay: "Sea Otters",
              segments: [
                { text: "Long-term " },
                { text: "carbon storage", role: "old" },
                { text: " within underwater biomass is dramatically expanded by " },
                { text: "sea otters", role: "new" },
                { text: " protecting the forest." }
              ]
            }
          ]
        },
        {
          id: 5,
          correctVariant: 0,
          initialVariant: 1,
          unstableTerm: "ocean acidification",
          unstableIntervalSec: 14.5,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "carbon_storage",
              oldDisplay: "Carbon Storage",
              newConcept: "ocean_acidification",
              newDisplay: "Ocean Acidification",
              segments: [
                { text: "Accelerated " },
                { text: "carbon storage", role: "old" },
                { text: " draws down dissolved CO2, locally buffering reefs against " },
                { text: "ocean acidification", role: "new", unstable: true },
                { text: "." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "ocean_acidification",
              oldDisplay: "Ocean Acidification",
              newConcept: "carbon_storage",
              newDisplay: "Carbon Storage",
              segments: [
                { text: "Reefs are locally buffered against " },
                { text: "ocean acidification", role: "old", unstable: true },
                { text: " when dissolved CO2 is drawn down by accelerated " },
                { text: "carbon storage", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 6,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "FRONTED",
              oldConcept: "ocean_acidification",
              oldDisplay: "Ocean Acidification",
              newConcept: "coastal_resilience",
              newDisplay: "Coastal Resilience",
              segments: [
                { text: "Mitigating " },
                { text: "ocean acidification", role: "old" },
                { text: " ultimately strengthens " },
                { text: "coastal resilience", role: "new" },
                { text: " for marine biodiversity and fisheries." }
              ]
            },
            {
              voiceLabel: "INVERTED",
              oldConcept: "coastal_resilience",
              oldDisplay: "Coastal Resilience",
              newConcept: "ocean_acidification",
              newDisplay: "Ocean Acidification",
              segments: [
                { text: "Strengthening " },
                { text: "coastal resilience", role: "old" },
                { text: " for marine biodiversity and fisheries depends on mitigating " },
                { text: "ocean acidification", role: "new" },
                { text: "." }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "neural-attention",
      shortTitle: "02 \u2022 Neural AI",
      title: "Neural Networks & Attention Mechanisms",
      discipline: "Computer Science",
      topicConcept: "sequential_models",
      topicDisplay: "Sequential Models",
      sentences: [
        {
          id: 1,
          correctVariant: 0,
          initialVariant: 0,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "sequential_models",
              oldDisplay: "Sequential Models",
              newConcept: "vanishing_gradients",
              newDisplay: "Vanishing Gradients",
              segments: [
                { text: "Early " },
                { text: "sequential models", role: "old" },
                { text: " processed text token by token, frequently suffering from " },
                { text: "vanishing gradients", role: "new" },
                { text: "." }
              ]
            },
            {
              voiceLabel: "INVERTED",
              oldConcept: "vanishing_gradients",
              oldDisplay: "Vanishing Gradients",
              newConcept: "sequential_models",
              newDisplay: "Sequential Models",
              segments: [
                { text: "Frequent " },
                { text: "vanishing gradients", role: "old" },
                { text: " plagued early " },
                { text: "sequential models", role: "new" },
                { text: " that processed text token by token." }
              ]
            }
          ]
        },
        {
          id: 2,
          correctVariant: 0,
          initialVariant: 1,
          unstableTerm: "attention mechanisms",
          unstableIntervalSec: 10.5,
          variants: [
            {
              voiceLabel: "PASSIVE",
              oldConcept: "vanishing_gradients",
              oldDisplay: "Vanishing Gradients",
              newConcept: "attention_mechanisms",
              newDisplay: "Attention Mechanisms",
              segments: [
                { text: "These crippling " },
                { text: "vanishing gradients", role: "old" },
                { text: " were overcome when researchers introduced dynamic " },
                { text: "attention mechanisms", role: "new", unstable: true },
                { text: "." }
              ]
            },
            {
              voiceLabel: "ACTIVE",
              oldConcept: "attention_mechanisms",
              oldDisplay: "Attention Mechanisms",
              newConcept: "vanishing_gradients",
              newDisplay: "Vanishing Gradients",
              segments: [
                { text: "Researchers introduced dynamic " },
                { text: "attention mechanisms", role: "old", unstable: true },
                { text: " to overcome these crippling " },
                { text: "vanishing gradients", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 3,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "attention_mechanisms",
              oldDisplay: "Attention Mechanisms",
              newConcept: "context_vectors",
              newDisplay: "Context Vectors",
              segments: [
                { text: "By weighting every token at once, " },
                { text: "attention mechanisms", role: "old" },
                { text: " assemble rich " },
                { text: "context vectors", role: "new" },
                { text: " across long passages." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "context_vectors",
              oldDisplay: "Context Vectors",
              newConcept: "attention_mechanisms",
              newDisplay: "Attention Mechanisms",
              segments: [
                { text: "Rich " },
                { text: "context vectors", role: "old" },
                { text: " across long passages are assembled by " },
                { text: "attention mechanisms", role: "new" },
                { text: " weighting every token at once." }
              ]
            }
          ]
        },
        {
          id: 4,
          correctVariant: 0,
          initialVariant: 1,
          unstableTerm: "parallel training",
          unstableIntervalSec: 13,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "context_vectors",
              oldDisplay: "Context Vectors",
              newConcept: "parallel_training",
              newDisplay: "Parallel Training",
              segments: [
                { text: "Because " },
                { text: "context vectors", role: "old" },
                { text: " avoid step-by-step recurrence, they unlock massive " },
                { text: "parallel training", role: "new", unstable: true },
                { text: " on GPU clusters." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "parallel_training",
              oldDisplay: "Parallel Training",
              newConcept: "context_vectors",
              newDisplay: "Context Vectors",
              segments: [
                { text: "Massive " },
                { text: "parallel training", role: "old", unstable: true },
                { text: " on GPU clusters is unlocked once " },
                { text: "context vectors", role: "new" },
                { text: " avoid step-by-step recurrence." }
              ]
            }
          ]
        },
        {
          id: 5,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "parallel_training",
              oldDisplay: "Parallel Training",
              newConcept: "foundation_models",
              newDisplay: "Foundation Models",
              segments: [
                { text: "High-throughput " },
                { text: "parallel training", role: "old" },
                { text: " enabled engineers to scale datasets into versatile " },
                { text: "foundation models", role: "new" },
                { text: "." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "foundation_models",
              oldDisplay: "Foundation Models",
              newConcept: "parallel_training",
              newDisplay: "Parallel Training",
              segments: [
                { text: "Versatile " },
                { text: "foundation models", role: "old" },
                { text: " were scaled from vast datasets through high-throughput " },
                { text: "parallel training", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 6,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "foundation_models",
              oldDisplay: "Foundation Models",
              newConcept: "emergent_reasoning",
              newDisplay: "Emergent Reasoning",
              segments: [
                { text: "At sufficient scale, these " },
                { text: "foundation models", role: "old" },
                { text: " exhibit surprising " },
                { text: "emergent reasoning", role: "new" },
                { text: " across unfamiliar tasks." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "emergent_reasoning",
              oldDisplay: "Emergent Reasoning",
              newConcept: "foundation_models",
              newDisplay: "Foundation Models",
              segments: [
                { text: "Surprising " },
                { text: "emergent reasoning", role: "old" },
                { text: " across unfamiliar tasks is exhibited by these " },
                { text: "foundation models", role: "new" },
                { text: " at sufficient scale." }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "biophilic-cities",
      shortTitle: "03 \u2022 Urbanism",
      title: "Biophilic Urban Architecture",
      discipline: "Urban Design",
      topicConcept: "heat_islands",
      topicDisplay: "Heat Islands",
      sentences: [
        {
          id: 1,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "heat_islands",
              oldDisplay: "Heat Islands",
              newConcept: "thermal_mass",
              newDisplay: "Thermal Mass",
              segments: [
                { text: "Dense urban " },
                { text: "heat islands", role: "old" },
                { text: " trap solar radiation within dark asphalt and high " },
                { text: "thermal mass", role: "new" },
                { text: "." }
              ]
            },
            {
              voiceLabel: "INVERTED",
              oldConcept: "thermal_mass",
              oldDisplay: "Thermal Mass",
              newConcept: "heat_islands",
              newDisplay: "Heat Islands",
              segments: [
                { text: "Dark asphalt and high " },
                { text: "thermal mass", role: "old" },
                { text: " trap solar radiation inside dense urban " },
                { text: "heat islands", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 2,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "PASSIVE",
              oldConcept: "thermal_mass",
              oldDisplay: "Thermal Mass",
              newConcept: "vegetated_facades",
              newDisplay: "Vegetated Facades",
              segments: [
                { text: "This excess " },
                { text: "thermal mass", role: "old" },
                { text: " can be shielded from direct afternoon sun by living " },
                { text: "vegetated facades", role: "new" },
                { text: "." }
              ]
            },
            {
              voiceLabel: "ACTIVE",
              oldConcept: "vegetated_facades",
              oldDisplay: "Vegetated Facades",
              newConcept: "thermal_mass",
              newDisplay: "Thermal Mass",
              segments: [
                { text: "Living " },
                { text: "vegetated facades", role: "old" },
                { text: " can shield this excess " },
                { text: "thermal mass", role: "new" },
                { text: " from direct afternoon sun." }
              ]
            }
          ]
        },
        {
          id: 3,
          correctVariant: 0,
          initialVariant: 1,
          unstableTerm: "evaporative cooling",
          unstableIntervalSec: 10,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "vegetated_facades",
              oldDisplay: "Vegetated Facades",
              newConcept: "evaporative_cooling",
              newDisplay: "Evaporative Cooling",
              segments: [
                { text: "Through plant transpiration, " },
                { text: "vegetated facades", role: "old" },
                { text: " generate continuous " },
                { text: "evaporative cooling", role: "new", unstable: true },
                { text: " along street corridors." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "evaporative_cooling",
              oldDisplay: "Evaporative Cooling",
              newConcept: "vegetated_facades",
              newDisplay: "Vegetated Facades",
              segments: [
                { text: "Continuous " },
                { text: "evaporative cooling", role: "old", unstable: true },
                { text: " along street corridors is generated by " },
                { text: "vegetated facades", role: "new" },
                { text: " via plant transpiration." }
              ]
            }
          ]
        },
        {
          id: 4,
          correctVariant: 0,
          initialVariant: 0,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "evaporative_cooling",
              oldDisplay: "Evaporative Cooling",
              newConcept: "energy_demand",
              newDisplay: "Energy Demand",
              segments: [
                { text: "Natural " },
                { text: "evaporative cooling", role: "old" },
                { text: " lowers ambient temperatures, sharply reducing peak " },
                { text: "energy demand", role: "new" },
                { text: " for cooling." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "energy_demand",
              oldDisplay: "Energy Demand",
              newConcept: "evaporative_cooling",
              newDisplay: "Evaporative Cooling",
              segments: [
                { text: "Peak " },
                { text: "energy demand", role: "old" },
                { text: " for cooling is sharply reduced when ambient temperatures fall via natural " },
                { text: "evaporative cooling", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 5,
          correctVariant: 0,
          initialVariant: 1,
          unstableTerm: "microgrid stability",
          unstableIntervalSec: 12.5,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "energy_demand",
              oldDisplay: "Energy Demand",
              newConcept: "microgrid_stability",
              newDisplay: "Microgrid Stability",
              segments: [
                { text: "Slashing summer " },
                { text: "energy demand", role: "old" },
                { text: " relieves stressed transformers and fortifies neighborhood " },
                { text: "microgrid stability", role: "new", unstable: true },
                { text: "." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "microgrid_stability",
              oldDisplay: "Microgrid Stability",
              newConcept: "energy_demand",
              newDisplay: "Energy Demand",
              segments: [
                { text: "Neighborhood " },
                { text: "microgrid stability", role: "old", unstable: true },
                { text: " is fortified and transformers are relieved by slashing summer " },
                { text: "energy demand", role: "new" },
                { text: "." }
              ]
            }
          ]
        },
        {
          id: 6,
          correctVariant: 0,
          initialVariant: 1,
          variants: [
            {
              voiceLabel: "ACTIVE",
              oldConcept: "microgrid_stability",
              oldDisplay: "Microgrid Stability",
              newConcept: "civic_wellbeing",
              newDisplay: "Civic Wellbeing",
              segments: [
                { text: "Reliable " },
                { text: "microgrid stability", role: "old" },
                { text: ", paired with shaded green corridors, elevates long-term " },
                { text: "civic wellbeing", role: "new" },
                { text: "." }
              ]
            },
            {
              voiceLabel: "PASSIVE",
              oldConcept: "civic_wellbeing",
              oldDisplay: "Civic Wellbeing",
              newConcept: "microgrid_stability",
              newDisplay: "Microgrid Stability",
              segments: [
                { text: "Long-term " },
                { text: "civic wellbeing", role: "old" },
                { text: " is elevated by shaded green corridors paired with reliable " },
                { text: "microgrid stability", role: "new" },
                { text: "." }
              ]
            }
          ]
        }
      ]
    }
  ];

  // src/game.ts
  var STORAGE_KEY = "prose_flow_circuit_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    completedIds: [],
    lastParagraphIndex: 0
  };
  var GLITCH_CHARS = "!#$%&*+/?<>@~01";
  function glitchifyText(text) {
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch !== " " && Math.random() < 0.24) {
        out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      } else {
        out += ch;
      }
    }
    return out;
  }
  var ProseFlowGame = class {
    audio;
    canvasRenderer;
    paragraphIndex = 0;
    variants = [];
    unstableStates = [];
    evalState;
    screen = "title";
    paused = false;
    flips = 0;
    score = 0;
    bonusScore = 0;
    elapsedSec = 0;
    glitchVisualTick = 0;
    toastTimer = 0;
    save = { ...DEFAULT_SAVE };
    unsubscribeAutoSave = null;
    // DOM references
    gridEl;
    tabsEl;
    hudFlowEl;
    hudFlipsEl;
    hudScoreEl;
    topicTermEl;
    instBarEl;
    instTextEl;
    defaultInstruction = "Click any sentence to flip its clause order and link Old \u2192 New from 1 to 6";
    titleOverlayEl;
    certOverlayEl;
    certPaperEl;
    muteBtnEl;
    muteIconEl;
    rafId = 0;
    lastFrameMs = 0;
    constructor() {
      this.audio = new LabAudio();
      const canvas = document.getElementById("circuit-canvas");
      this.canvasRenderer = new CircuitCanvas(canvas);
      this.gridEl = document.getElementById("circuit-grid");
      this.tabsEl = document.getElementById("paragraph-tabs");
      this.hudFlowEl = document.getElementById("hud-flow");
      this.hudFlipsEl = document.getElementById("hud-flips");
      this.hudScoreEl = document.getElementById("hud-score");
      this.topicTermEl = document.getElementById("topic-term");
      this.instBarEl = document.getElementById("instruction-bar");
      this.instTextEl = document.getElementById("inst-text");
      this.titleOverlayEl = document.getElementById("title-overlay");
      this.certOverlayEl = document.getElementById("cert-overlay");
      this.certPaperEl = document.getElementById("cert-paper");
      this.muteBtnEl = document.getElementById("btn-mute");
      this.muteIconEl = document.getElementById("mute-icon");
      this.evalState = this.createEmptyEval();
      this.bindEvents();
      this.loadParagraph(0, false);
      this.updateDeviceInstructionCopy();
      this.syncMuteUI();
    }
    async init() {
      await this.audio.preload();
      const loaded = await loadState(STORAGE_KEY, DEFAULT_SAVE);
      if (loaded && typeof loaded === "object") {
        this.save = {
          ...DEFAULT_SAVE,
          ...loaded,
          highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
          completedIds: Array.isArray(loaded.completedIds) ? loaded.completedIds : [],
          lastParagraphIndex: Number.isFinite(loaded.lastParagraphIndex) && loaded.lastParagraphIndex >= 0 && loaded.lastParagraphIndex < PARAGRAPHS.length ? loaded.lastParagraphIndex : 0
        };
      }
      this.renderTabs();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [STORAGE_KEY]: {
            ...this.save,
            highScore: Math.max(this.save.highScore, this.score),
            lastParagraphIndex: this.paragraphIndex
          }
        }),
        { intervalMs: 12e3 }
      );
      this.lastFrameMs = performance.now();
      this.loop(this.lastFrameMs);
    }
    createEmptyEval() {
      return {
        nodeLinked: [false, false, false, false, false, false],
        nodeStalled: [false, false, false, false, false, false],
        bridgeActive: [false, false, false, false, false],
        bridgeLocalMatch: [false, false, false, false, false],
        connectedCount: 0,
        isComplete: false,
        firstStallIndex: 0
      };
    }
    getCurrentParagraph() {
      return PARAGRAPHS[this.paragraphIndex];
    }
    updateDeviceInstructionCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.defaultInstruction = isCoarse ? "Tap any sentence to flip its clause order and link Old \u2192 New from 1 to 6" : "Click any sentence to flip its clause order and link Old \u2192 New from 1 to 6";
      this.instTextEl.textContent = this.defaultInstruction;
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => {
        this.start();
      });
      this.titleOverlayEl.addEventListener("click", (e) => {
        if (e.target === this.titleOverlayEl) {
          this.start();
        }
      });
      this.muteBtnEl.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteUI();
      });
      document.getElementById("btn-next-paragraph").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const nextIdx = (this.paragraphIndex + 1) % PARAGRAPHS.length;
        this.selectParagraph(nextIdx);
      });
      document.getElementById("btn-replay").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.selectParagraph(this.paragraphIndex);
      });
      window.addEventListener("resize", () => {
        this.canvasRenderer.resize();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.start();
          return;
        }
        if (this.screen === "playing") {
          const num = parseInt(e.key, 10);
          if (num >= 1 && num <= 6) {
            e.preventDefault();
            this.flipSentence(num - 1);
          } else if (e.key.toLowerCase() === "m") {
            this.audio.toggleMute();
            this.syncMuteUI();
          }
        } else if (this.screen === "gameover") {
          if (e.key === "Enter" || e.key.toLowerCase() === "n") {
            e.preventDefault();
            this.selectParagraph((this.paragraphIndex + 1) % PARAGRAPHS.length);
          } else if (e.key.toLowerCase() === "r") {
            e.preventDefault();
            this.selectParagraph(this.paragraphIndex);
          }
        }
      });
    }
    syncMuteUI() {
      const muted = this.audio.isMuted();
      this.muteIconEl.textContent = muted ? "SFX OFF" : "SFX ON";
      this.muteBtnEl.classList.toggle("muted", muted);
    }
    start() {
      this.audio.unlockAndStartBgm();
      this.screen = "playing";
      document.body.classList.remove("screen-title");
      this.titleOverlayEl.classList.remove("overlay-visible");
      this.titleOverlayEl.hidden = true;
      this.certOverlayEl.classList.remove("overlay-visible");
      this.certOverlayEl.hidden = true;
      this.audio.playFlip();
      this.showToast(this.defaultInstruction, "info");
    }
    selectParagraph(index) {
      const clamped = (index % PARAGRAPHS.length + PARAGRAPHS.length) % PARAGRAPHS.length;
      document.body.classList.remove("screen-title");
      this.certOverlayEl.classList.remove("overlay-visible");
      this.certOverlayEl.hidden = true;
      this.titleOverlayEl.classList.remove("overlay-visible");
      this.titleOverlayEl.hidden = true;
      this.screen = "playing";
      this.loadParagraph(clamped, true);
    }
    loadParagraph(index, announce) {
      this.paragraphIndex = index;
      const para = this.getCurrentParagraph();
      this.variants = para.sentences.map((s) => s.initialVariant);
      this.flips = 0;
      this.bonusScore = 0;
      this.elapsedSec = 0;
      this.unstableStates = [];
      para.sentences.forEach((s, idx) => {
        if (s.unstableTerm && s.unstableIntervalSec) {
          this.unstableStates.push({
            nodeIndex: idx,
            timerSec: 0,
            intervalSec: s.unstableIntervalSec,
            warningSec: 2.2,
            isWarning: false,
            lastFlippedAtSec: -10
          });
        }
      });
      this.topicTermEl.textContent = para.topicDisplay;
      this.evalState = this.evaluateCircuit();
      this.recomputeScore();
      this.renderTabs();
      this.renderBoard();
      this.updateHud();
      if (announce) {
        this.audio.playFlip();
        this.showToast(`Loaded: ${para.title}`, "info");
      }
    }
    evaluateCircuit() {
      const para = this.getCurrentParagraph();
      const nodeLinked = [false, false, false, false, false, false];
      const nodeStalled = [false, false, false, false, false, false];
      const bridgeActive = [false, false, false, false, false];
      const bridgeLocalMatch = [false, false, false, false, false];
      for (let i = 0; i < 5; i++) {
        const currVar = para.sentences[i].variants[this.variants[i]];
        const nextVar = para.sentences[i + 1].variants[this.variants[i + 1]];
        bridgeLocalMatch[i] = currVar.newConcept === nextVar.oldConcept;
      }
      let connectedCount = 0;
      let firstStallIndex = -1;
      const s0Var = para.sentences[0].variants[this.variants[0]];
      if (s0Var.oldConcept === para.topicConcept) {
        nodeLinked[0] = true;
        connectedCount = 1;
        for (let i = 0; i < 5; i++) {
          if (bridgeLocalMatch[i]) {
            bridgeActive[i] = true;
            nodeLinked[i + 1] = true;
            connectedCount = i + 2;
          } else {
            nodeStalled[i + 1] = true;
            firstStallIndex = i + 1;
            break;
          }
        }
      } else {
        nodeStalled[0] = true;
        firstStallIndex = 0;
      }
      return {
        nodeLinked,
        nodeStalled,
        bridgeActive,
        bridgeLocalMatch,
        connectedCount,
        isComplete: connectedCount === 6,
        firstStallIndex
      };
    }
    recomputeScore() {
      const base = this.evalState.connectedCount * 150;
      const completionBonus = this.evalState.isComplete ? 400 : 0;
      const efficiencyBonus = this.evalState.isComplete ? Math.max(0, 300 - this.flips * 20) : 0;
      this.score = Math.max(0, base + completionBonus + efficiencyBonus + this.bonusScore);
    }
    flipSentence(index) {
      if (index < 0 || index >= 6) return;
      if (this.screen === "title") {
        this.start();
      }
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      const prevEval = this.evalState;
      this.variants[index] = this.variants[index] === 0 ? 1 : 0;
      this.flips += 1;
      const unstable = this.unstableStates.find((u) => u.nodeIndex === index);
      if (unstable) {
        unstable.lastFlippedAtSec = this.elapsedSec;
        if (unstable.isWarning) {
          unstable.isWarning = false;
          unstable.timerSec = 0;
          this.bonusScore += 50;
          this.audio.playStabilize();
          this.showToast(`S${index + 1} UNSTABLE TERM STABILIZED +50`, "info");
        }
      }
      this.evalState = this.evaluateCircuit();
      this.recomputeScore();
      if (this.evalState.connectedCount > prevEval.connectedCount) {
        this.audio.playBridgeLock(this.evalState.connectedCount - 1);
        const portEl = document.querySelector(`[data-port="out-${index}"]`);
        if (portEl) {
          const r = portEl.getBoundingClientRect();
          this.canvasRenderer.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, "#38e8ff", 14);
        }
      } else if (this.evalState.nodeStalled[index]) {
        this.audio.playFlip();
        this.audio.playStall();
        this.showToast(`Current stalled at S${index + 1} \u2014 match Old anchor to previous New payload`, "stall");
      } else {
        this.audio.playFlip();
      }
      this.renderBoard(index);
      this.updateHud();
      if (this.evalState.isComplete) {
        this.handleVictory();
      }
    }
    solveCurrent() {
      if (this.screen === "title") {
        this.start();
      }
      if (this.screen !== "playing") return;
      const para = this.getCurrentParagraph();
      this.variants = para.sentences.map((s) => s.correctVariant);
      this.evalState = this.evaluateCircuit();
      this.recomputeScore();
      this.renderBoard();
      this.updateHud();
      if (this.evalState.isComplete) {
        this.handleVictory();
      }
    }
    handleVictory() {
      this.screen = "gameover";
      const para = this.getCurrentParagraph();
      for (const u of this.unstableStates) {
        u.isWarning = false;
      }
      this.save.highScore = Math.max(this.save.highScore, this.score);
      if (!this.save.completedIds.includes(para.id)) {
        this.save.completedIds.push(para.id);
      }
      this.save.lastParagraphIndex = this.paragraphIndex;
      void saveState(STORAGE_KEY, this.save);
      this.renderTabs();
      this.renderBoard();
      this.canvasRenderer.spawnCelebration();
      this.audio.playCertificatePrint();
      document.getElementById("cert-topic").textContent = `${para.title} (${para.discipline})`;
      document.getElementById("cert-cohesion").textContent = "100%";
      document.getElementById("cert-flips").textContent = String(this.flips);
      document.getElementById("cert-time").textContent = `${Math.max(1, Math.round(this.elapsedSec))}s`;
      document.getElementById("cert-score").textContent = String(this.score);
      const assembled = para.sentences.map((s) => s.variants[s.correctVariant].segments.map((seg) => seg.text).join("")).join(" ");
      document.getElementById("cert-preview").textContent = assembled;
      this.certOverlayEl.hidden = false;
      this.certPaperEl.classList.remove("printing");
      void this.certPaperEl.offsetWidth;
      this.certPaperEl.classList.add("printing");
      requestAnimationFrame(() => {
        this.certOverlayEl.classList.add("overlay-visible");
      });
    }
    showToast(msg, tone) {
      this.instTextEl.textContent = msg;
      this.instBarEl.classList.remove("tone-warn", "tone-stall");
      if (tone === "warn") this.instBarEl.classList.add("tone-warn");
      if (tone === "stall") this.instBarEl.classList.add("tone-stall");
      this.toastTimer = tone === "info" ? 2.2 : 2.8;
    }
    renderTabs() {
      this.tabsEl.innerHTML = "";
      PARAGRAPHS.forEach((p, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "para-tab";
        if (idx === this.paragraphIndex) btn.classList.add("active");
        if (this.save.completedIds.includes(p.id)) btn.classList.add("completed");
        btn.textContent = p.shortTitle;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(idx === this.paragraphIndex));
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.selectParagraph(idx);
        });
        this.tabsEl.appendChild(btn);
      });
    }
    renderBoard(flippedIndex = -1) {
      const para = this.getCurrentParagraph();
      this.gridEl.innerHTML = "";
      para.sentences.forEach((sent, idx) => {
        const variant = sent.variants[this.variants[idx]];
        const isLinked = this.evalState.nodeLinked[idx];
        const isStalled = this.evalState.nodeStalled[idx];
        const unstable = this.unstableStates.find((u) => u.nodeIndex === idx);
        const isGlitching = Boolean(unstable && unstable.isWarning && !this.evalState.isComplete);
        const card = document.createElement("div");
        card.className = "sentence-node";
        card.setAttribute("role", "listitem");
        card.setAttribute("tabindex", "0");
        card.dataset.nodeIndex = String(idx);
        if (this.evalState.isComplete) {
          card.classList.add("state-complete");
        } else if (isLinked) {
          card.classList.add("state-linked");
        } else if (isStalled) {
          card.classList.add("state-stalled");
        }
        if (isGlitching) {
          card.classList.add("state-glitching");
        }
        if (idx === flippedIndex) {
          card.classList.add("just-flipped");
        }
        const portIn = document.createElement("span");
        portIn.className = "node-port node-port-in";
        portIn.dataset.port = `in-${idx}`;
        const portOut = document.createElement("span");
        portOut.className = "node-port node-port-out";
        portOut.dataset.port = `out-${idx}`;
        const header = document.createElement("div");
        header.className = "node-header";
        const meta = document.createElement("div");
        meta.className = "node-meta";
        const idxBadge = document.createElement("span");
        idxBadge.className = "node-index";
        idxBadge.textContent = `S${sent.id}`;
        const voiceBadge = document.createElement("span");
        voiceBadge.className = "voice-tag";
        voiceBadge.textContent = variant.voiceLabel;
        const statusTag = document.createElement("span");
        statusTag.className = "status-tag";
        if (isGlitching) {
          statusTag.classList.add("tag-glitch");
          statusTag.textContent = "[!] UNSTABLE";
        } else if (isLinked) {
          statusTag.classList.add("tag-linked");
          statusTag.textContent = "LINKED";
        } else if (isStalled) {
          statusTag.classList.add("tag-stalled");
          statusTag.textContent = "STALLED";
        } else {
          statusTag.classList.add("tag-waiting");
          statusTag.textContent = unstable ? "UNSTABLE NODE" : "STANDBY";
        }
        meta.append(idxBadge, voiceBadge, statusTag);
        const flipBtn = document.createElement("button");
        flipBtn.type = "button";
        flipBtn.className = "flip-btn";
        flipBtn.textContent = "\u21C4 FLIP";
        flipBtn.setAttribute("aria-label", `Flip clause order of Sentence ${sent.id}`);
        flipBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.flipSentence(idx);
        });
        header.append(meta, flipBtn);
        const prose = document.createElement("p");
        prose.className = "node-prose";
        for (const seg of variant.segments) {
          if (!seg.role) {
            prose.appendChild(document.createTextNode(seg.text));
          } else {
            const span = document.createElement("span");
            span.className = seg.role === "old" ? "term-old" : "term-new";
            if (seg.unstable) {
              span.classList.add("term-unstable");
              if (isGlitching) {
                span.classList.add("is-glitching");
                span.textContent = glitchifyText(seg.text);
              } else {
                span.textContent = seg.text;
              }
            } else {
              span.textContent = seg.text;
            }
            prose.appendChild(span);
          }
        }
        const slots = document.createElement("div");
        slots.className = "node-slots";
        const oldChip = document.createElement("span");
        oldChip.className = "slot-chip slot-old";
        oldChip.textContent = `OLD: ${variant.oldDisplay}`;
        const arrow = document.createElement("span");
        arrow.className = "slot-arrow";
        arrow.textContent = "\u2192";
        const newChip = document.createElement("span");
        newChip.className = "slot-chip slot-new";
        newChip.textContent = `NEW: ${variant.newDisplay}`;
        slots.append(oldChip, arrow, newChip);
        card.append(portIn, portOut, header, prose, slots);
        card.addEventListener("click", () => {
          this.flipSentence(idx);
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.flipSentence(idx);
          }
        });
        this.gridEl.appendChild(card);
      });
    }
    updateHud() {
      this.hudFlowEl.textContent = `${this.evalState.connectedCount} / 6`;
      this.hudFlipsEl.textContent = String(this.flips);
      this.hudScoreEl.textContent = String(this.score);
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (this.toastTimer > 0) {
        this.toastTimer -= clampedDt;
        if (this.toastTimer <= 0) {
          this.instBarEl.classList.remove("tone-warn", "tone-stall");
          this.instTextEl.textContent = this.defaultInstruction;
        }
      }
      if (this.screen === "playing" && !this.paused && !this.evalState.isComplete) {
        this.elapsedSec += clampedDt;
        this.glitchVisualTick += clampedDt;
        let needsBoardRefresh = false;
        for (const u of this.unstableStates) {
          u.timerSec += clampedDt;
          const timeLeft = u.intervalSec - u.timerSec;
          if (!u.isWarning && timeLeft <= u.warningSec && timeLeft > 0) {
            u.isWarning = true;
            needsBoardRefresh = true;
            this.audio.playGlitch();
            this.showToast(`\u26A1 S${u.nodeIndex + 1} academic term destabilizing!`, "warn");
          } else if (u.timerSec >= u.intervalSec) {
            u.timerSec = 0;
            u.isWarning = false;
            if (this.elapsedSec - u.lastFlippedAtSec >= 2.5) {
              this.variants[u.nodeIndex] = this.variants[u.nodeIndex] === 0 ? 1 : 0;
              this.evalState = this.evaluateCircuit();
              this.recomputeScore();
              this.audio.playGlitch();
              this.showToast(`S${u.nodeIndex + 1} term shuffled \u2014 re-align clause!`, "warn");
              this.updateHud();
              if (this.evalState.isComplete) {
                this.handleVictory();
                return;
              }
            }
            needsBoardRefresh = true;
          }
        }
        if (this.glitchVisualTick >= 0.14) {
          this.glitchVisualTick = 0;
          if (this.unstableStates.some((u) => u.isWarning)) {
            needsBoardRefresh = true;
          }
        }
        if (needsBoardRefresh) {
          this.renderBoard();
        }
      }
      this.canvasRenderer.updateAndRender(clampedDt, this.evalState);
    }
    loop = (nowMs) => {
      const dt = Math.min((nowMs - this.lastFrameMs) / 1e3, 0.1);
      this.lastFrameMs = nowMs;
      this.step(dt);
      this.rafId = requestAnimationFrame(this.loop);
    };
    getPublicState() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: Math.max(this.save.highScore, this.score),
        lives: 3,
        paragraphIndex: this.paragraphIndex,
        paragraphTitle: this.getCurrentParagraph().title,
        connectedCount: this.evalState.connectedCount,
        flips: this.flips,
        elapsedSec: Math.round(this.elapsedSec * 100) / 100,
        isComplete: this.evalState.isComplete,
        firstStallIndex: this.evalState.firstStallIndex,
        variants: [...this.variants],
        player: {
          x: this.evalState.connectedCount,
          y: this.paragraphIndex,
          connectedCount: this.evalState.connectedCount
        }
      };
    }
    createHandle() {
      const gameRef = this;
      return {
        get state() {
          return gameRef.getPublicState();
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(stepDt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        start: () => this.start(),
        flipSentence: (idx) => this.flipSentence(idx),
        selectParagraph: (idx) => this.selectParagraph(idx),
        solveCurrent: () => this.solveCurrent()
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.audio.dispose();
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const game = new ProseFlowGame();
    window.game = game.createHandle();
    await game.init();
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2lyY3VpdENhbnZhcy50cyIsICIuLi9zcmMvcGFyYWdyYXBocy50cyIsICIuLi9zcmMvZ2FtZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncHJvc2VfZmxvd19jaXJjdWl0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycsXG4gICAgfSk7XG4gICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiAhdGhpcy5tZ3IuaXNNdXRlZCgpKSB7XG4gICAgICB0aGlzLnN0YXJ0QmdtSWZSZWFkeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRCZ21JZlJlYWR5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCkge1xuICAgICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgICB0aGlzLnN0YXJ0QmdtSWZSZWFkeSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdHhBbmRPdXQoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgaWYgKCF0aGlzLm1nci5jb250ZXh0IHx8ICF0aGlzLm1nci5zZnhHYWluKSB7XG4gICAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB9XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIGN0eC5yZXN1bWUoKTtcbiAgICB9XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIC8qKiBTb2Z0IG1lY2hhbmljYWwgcmVsYXkgY2xpY2sgd2hlbiBmbGlwcGluZyBjbGF1c2Ugb3JkZXIgKi9cbiAgcHVibGljIHBsYXlGbGlwKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE5MCwgbm93ICsgMC4wNTUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCBub3cgKyAwLjAwNik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDY1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDcpO1xuICB9XG5cbiAgLyoqIENyaXNwIG1ldGFsbGljIHR5cGV3cml0ZXIgYmVsbCBjaGltZSB3aGVuIGEgS25vd24gLT4gTmV3IGJyaWRnZSBsb2NrcyAqL1xuICBwdWJsaWMgcGxheUJyaWRnZUxvY2soc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGF1ZGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFN1YnRsZSBhc2NlbmRpbmcgYmVsbCBwaXRjaCBhcyBsaW5rcyBwcm9ncmVzcyAxIC0+IDZcbiAgICBjb25zdCBzZW1pdG9uZU9mZnNldHMgPSBbMCwgMiwgNCwgNSwgNywgOV07XG4gICAgY29uc3Qgc2VtaSA9IHNlbWl0b25lT2Zmc2V0c1tNYXRoLm1heCgwLCBNYXRoLm1pbihzZW1pdG9uZU9mZnNldHMubGVuZ3RoIC0gMSwgc3RlcEluZGV4KSldO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gMTI4MCAqIE1hdGgucG93KDIsIHNlbWkgLyAxMik7XG5cbiAgICAvLyBNZXRhbGxpYyBiZWxsIHBhcnRpYWxzXG4gICAgY29uc3QgcGFydGlhbHMgPSBbXG4gICAgICB7IG11bHQ6IDEuMCwgYW1wOiAwLjI0LCBkZWNheTogMC42MiB9LFxuICAgICAgeyBtdWx0OiAyLjc1NiwgYW1wOiAwLjExLCBkZWNheTogMC4zNCB9LFxuICAgICAgeyBtdWx0OiA1LjQwNCwgYW1wOiAwLjA1LCBkZWNheTogMC4xNiB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgcGFydGlhbHMpIHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIHAubXVsdCwgbm93KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwLmFtcCwgbm93ICsgMC4wMDQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBwLmRlY2F5KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgcC5kZWNheSArIDAuMDIpO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBMb3cgZWxlY3RyaWNhbCBidXp6L2h1bSB3aGVuIGZsb3cgc3RhbGxzIGluIHJlZCBsaWdodCAqL1xuICBwdWJsaWMgcGxheVN0YWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBub3cgKyAwLjAyNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjQpO1xuXG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG5cbiAgICBmb3IgKGNvbnN0IGZyZXEgb2YgWzEwOCwgMTEzXSkge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMjYpO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBTdGF0aWMgZ2xpdGNoIHN0dXR0ZXIgc291bmQgZm9yIHVuc3RhYmxlIGFjYWRlbWljIHRlcm1zICovXG4gIHB1YmxpYyBwbGF5R2xpdGNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjE0KTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICAvLyBDaG9wcHkgZ2F0ZWQgc3RhdGljXG4gICAgICBjb25zdCBnYXRlID0gTWF0aC5mbG9vcihpIC8gNjUwKSAlIDIgPT09IDAgPyAxIDogMC4yO1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogZ2F0ZTtcbiAgICB9XG5cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBiYW5kID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGJhbmQudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgYmFuZC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTkwMCwgbm93KTtcbiAgICBiYW5kLlEuc2V0VmFsdWVBdFRpbWUoMi40LCBub3cpO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTQpO1xuXG4gICAgbm9pc2UuY29ubmVjdChiYW5kKTtcbiAgICBiYW5kLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgfVxuXG4gIC8qKiBVcHdhcmQgY29uZmlybWF0aW9uIGNoaW1lIHdoZW4gc3RhYmlsaXppbmcgYW4gdW5zdGFibGUgdGVybSAqL1xuICBwdWJsaWMgcGxheVN0YWJpbGl6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGF1ZGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGZyZXFzID0gWzY2MCwgOTkwXTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA2NTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgdCArIDAuMDEpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBDZWxlYnJhdG9yeSB0aGVybWFsIHByaW50ZXIgZmVlZCArIHJhZGlhbnQgaGFybW9uaWMgY2hvcmQgZm9yIHRoZSBjZXJ0aWZpY2F0ZSAqL1xuICBwdWJsaWMgcGxheUNlcnRpZmljYXRlUHJpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyA0IGNyaXNwIHBhcGVyLWZlZWQgdGlja3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA3NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDg4MCArIGkgKiA4MCwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDgsIHQgKyAwLjAwNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMDQpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjA0NSk7XG4gICAgfVxuXG4gICAgLy8gUmFkaWFudCBDbWFqOSBhcnBlZ2dpbyBjaG9yZFxuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDk4Ny43NywgMTE3NC42Nl07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgMC4yOCArIGlkeCAqIDAuMDY1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjk1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC45OCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENpcmN1aXRFdmFsdWF0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBQb2ludCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENpcmN1aXRDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ0xvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmJnSW1hZ2Uub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iZ19jaXJjdWl0X2JvYXJkLnBuZyc7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGNvdW50ID0gMTQpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZWVkID0gNDUgKyBNYXRoLnJhbmRvbSgpICogMTMwO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQyICsgTWF0aC5yYW5kb20oKSAqIDAuMzYsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMi40LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduQ2VsZWJyYXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZWVkID0gODAgKyBNYXRoLnJhbmRvbSgpICogMjYwO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHg6IGN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYwLFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0MCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0MCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/ICcjMzhlOGZmJyA6ICcjZmZiODRkJyxcbiAgICAgICAgc2l6ZTogMi4yICsgTWF0aC5yYW5kb20oKSAqIDIuOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UG9ydENlbnRlcihzZWxlY3Rvcjogc3RyaW5nKTogUG9pbnQgfCBudWxsIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3Ioc2VsZWN0b3IpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIWVsKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCByZWN0ID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPT09IDAgJiYgcmVjdC5oZWlnaHQgPT09IDApIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7XG4gICAgICB4OiByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41LFxuICAgICAgeTogcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRyYWNlUG9pbnRzKGZyb206IFBvaW50LCB0bzogUG9pbnQpOiBQb2ludFtdIHtcbiAgICBjb25zdCBkeSA9IE1hdGguYWJzKHRvLnkgLSBmcm9tLnkpO1xuICAgIC8vIFNhbWUgaG9yaXpvbnRhbCByb3csIGxlZnQtdG8tcmlnaHRcbiAgICBpZiAoZHkgPCAzNiAmJiB0by54ID4gZnJvbS54KSB7XG4gICAgICBjb25zdCBtaWRYID0gKGZyb20ueCArIHRvLngpICogMC41O1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgZnJvbSxcbiAgICAgICAgeyB4OiBtaWRYLCB5OiBmcm9tLnkgfSxcbiAgICAgICAgeyB4OiBtaWRYLCB5OiB0by55IH0sXG4gICAgICAgIHRvLFxuICAgICAgXTtcbiAgICB9XG5cbiAgICAvLyBXcmFwcGluZyB0byB0aGUgbmV4dCByb3cgKG9ydGhvZ29uYWwgUENCIGJ1cyByb3V0ZSlcbiAgICBjb25zdCByaWdodFN0dWIgPSBNYXRoLm1pbih0aGlzLndpZHRoIC0gMTAsIGZyb20ueCArIDE4KTtcbiAgICBjb25zdCBsZWZ0U3R1YiA9IE1hdGgubWF4KDEwLCB0by54IC0gMTgpO1xuICAgIGNvbnN0IG1pZFkgPSAoZnJvbS55ICsgdG8ueSkgKiAwLjU7XG4gICAgcmV0dXJuIFtcbiAgICAgIGZyb20sXG4gICAgICB7IHg6IHJpZ2h0U3R1YiwgeTogZnJvbS55IH0sXG4gICAgICB7IHg6IHJpZ2h0U3R1YiwgeTogbWlkWSB9LFxuICAgICAgeyB4OiBsZWZ0U3R1YiwgeTogbWlkWSB9LFxuICAgICAgeyB4OiBsZWZ0U3R1YiwgeTogdG8ueSB9LFxuICAgICAgdG8sXG4gICAgXTtcbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUG9seWxpbmUocG9pbnRzOiBQb2ludFtdLCB0OiBudW1iZXIpOiBQb2ludCB7XG4gICAgbGV0IHRvdGFsTGVuID0gMDtcbiAgICBjb25zdCBzZWdMZW5zOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9pbnRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgZHggPSBwb2ludHNbaSArIDFdLnggLSBwb2ludHNbaV0ueDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRzW2kgKyAxXS55IC0gcG9pbnRzW2ldLnk7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBzZWdMZW5zLnB1c2gobGVuKTtcbiAgICAgIHRvdGFsTGVuICs9IGxlbjtcbiAgICB9XG4gICAgaWYgKHRvdGFsTGVuIDw9IDAuMDAxKSByZXR1cm4gcG9pbnRzWzBdO1xuICAgIGxldCB0YXJnZXQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0KSkgKiB0b3RhbExlbjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ0xlbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0YXJnZXQgPD0gc2VnTGVuc1tpXSB8fCBpID09PSBzZWdMZW5zLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgY29uc3QgbG9jYWxUID0gc2VnTGVuc1tpXSA+IDAgPyB0YXJnZXQgLyBzZWdMZW5zW2ldIDogMDtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB4OiBwb2ludHNbaV0ueCArIChwb2ludHNbaSArIDFdLnggLSBwb2ludHNbaV0ueCkgKiBsb2NhbFQsXG4gICAgICAgICAgeTogcG9pbnRzW2ldLnkgKyAocG9pbnRzW2kgKyAxXS55IC0gcG9pbnRzW2ldLnkpICogbG9jYWxULFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgdGFyZ2V0IC09IHNlZ0xlbnNbaV07XG4gICAgfVxuICAgIHJldHVybiBwb2ludHNbcG9pbnRzLmxlbmd0aCAtIDFdO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhY2UoXG4gICAgcG9pbnRzOiBQb2ludFtdLFxuICAgIG1vZGU6ICdhY3RpdmUnIHwgJ2xvY2FsJyB8ICdzdGFsbGVkJyB8ICdpZGxlJyxcbiAgICBwdWxzZVBoYXNlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmIChwb2ludHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHN0YXJ0ID0gcG9pbnRzWzBdO1xuICAgIGNvbnN0IGVuZCA9IHBvaW50c1twb2ludHMubGVuZ3RoIC0gMV07XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgY29uc3QgdHJhY2VQYXRoID0gKCkgPT4ge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwb2ludHNbMF0ueCwgcG9pbnRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY3R4LmxpbmVUbyhwb2ludHNbaV0ueCwgcG9pbnRzW2ldLnkpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBpZiAobW9kZSA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoc3RhcnQueCwgc3RhcnQueSwgZW5kLngsIGVuZC55KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMzhlOGZmJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnI2ZmYjg0ZCcpO1xuXG4gICAgICAvLyBPdXRlciBnbG93XG4gICAgICB0cmFjZVBhdGgoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHgubGluZVdpZHRoID0gNztcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIENvcmUgd2lyZVxuICAgICAgdHJhY2VQYXRoKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuOTU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGVuZXJneSBwYWNrZXRzIHN0cmVhbWluZyBPbGQgLT4gTmV3XG4gICAgICBmb3IgKGxldCBwID0gMDsgcCA8IDI7IHArKykge1xuICAgICAgICBjb25zdCB1ID0gKHB1bHNlUGhhc2UgKyBwICogMC41KSAlIDE7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5zYW1wbGVQb2x5bGluZShwb2ludHMsIHUpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHQueCwgcHQueSwgNC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB1IDwgMC41ID8gJyM4ZmY2ZmYnIDogJyNmZmQ1ODQnO1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSB1IDwgMC41ID8gJyMzOGU4ZmYnIDogJyNmZmI4NGQnO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ3N0YWxsZWQnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy50aW1lICogNy41KTtcbiAgICAgIHRyYWNlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjQ3NTcnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjIgKyAwLjE2ICogcHVsc2U7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIHRyYWNlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjVjNmMnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFN0YWxsZWQgcGFja2V0IHB1bHNpbmcgbmVhciBkZXN0aW5hdGlvblxuICAgICAgY29uc3QgcHQgPSB0aGlzLnNhbXBsZVBvbHlsaW5lKHBvaW50cywgMC44NCArIDAuMDYgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiA5KSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB0LngsIHB0LnksIDMuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY2Yjc4JztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZmY0NzU3JztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2xvY2FsJykge1xuICAgICAgdHJhY2VQYXRoKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAyMzIsIDI1NSwgMC41KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdHJhY2VQYXRoKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTYsIDE1MiwgMTg0LCAwLjI0KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUFuZFJlbmRlcihkdDogbnVtYmVyLCBldmFsU3RhdGU6IENpcmN1aXRFdmFsdWF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBmaWxsICYgYmx1ZXByaW50IGltYWdlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGIxMTE4JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuYmdMb2FkZWQpIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iZ0ltYWdlLndpZHRoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHRoaXMud2lkdGggLyB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkcmF3VyA9IHRoaXMud2lkdGg7XG4gICAgICBsZXQgZHJhd0ggPSB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBvZmZzZXRYID0gMDtcbiAgICAgIGxldCBvZmZzZXRZID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3SCA9IHRoaXMud2lkdGggLyBpbWdSYXRpbztcbiAgICAgICAgb2Zmc2V0WSA9ICh0aGlzLmhlaWdodCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gdGhpcy5oZWlnaHQgKiBpbWdSYXRpbztcbiAgICAgICAgb2Zmc2V0WCA9ICh0aGlzLndpZHRoIC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC45MjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltYWdlLCBvZmZzZXRYLCBvZmZzZXRZLCBkcmF3VywgZHJhd0gpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgYW5pbWF0ZWQgZWRpdG9yaWFsIHJhZGFyIHNoZWVuIHdoZW4gY29tcGxldGVcbiAgICBpZiAoZXZhbFN0YXRlLmlzQ29tcGxldGUpIHtcbiAgICAgIGNvbnN0IHNoZWVuID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICAgIHNoZWVuLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMjMyLCAyNTUsIDAuMDgpJyk7XG4gICAgICBzaGVlbi5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxODQsIDc3LCAwLjEpJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2hlZW47XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIH1cblxuICAgIC8vIDIuIERyYXcgVG9waWMgU291cmNlIC0+IFNlbnRlbmNlIDEgaW5wdXQgdHJhY2VcbiAgICBjb25zdCB0b3BpY091dCA9IHRoaXMuZ2V0UG9ydENlbnRlcignW2RhdGEtcG9ydD1cInRvcGljLW91dFwiXScpO1xuICAgIGNvbnN0IHMxSW4gPSB0aGlzLmdldFBvcnRDZW50ZXIoJ1tkYXRhLXBvcnQ9XCJpbi0wXCJdJyk7XG4gICAgaWYgKHRvcGljT3V0ICYmIHMxSW4pIHtcbiAgICAgIGNvbnN0IHMxTW9kZSA9IGV2YWxTdGF0ZS5ub2RlTGlua2VkWzBdXG4gICAgICAgID8gJ2FjdGl2ZSdcbiAgICAgICAgOiBldmFsU3RhdGUuZmlyc3RTdGFsbEluZGV4ID09PSAwXG4gICAgICAgICAgPyAnc3RhbGxlZCdcbiAgICAgICAgICA6ICdpZGxlJztcbiAgICAgIGNvbnN0IHRvcGljVHJhY2U6IFBvaW50W10gPSBbXG4gICAgICAgIHRvcGljT3V0LFxuICAgICAgICB7IHg6IHRvcGljT3V0LngsIHk6IHRvcGljT3V0LnkgKyAyMCB9LFxuICAgICAgICB7IHg6IE1hdGgubWF4KDEyLCBzMUluLnggLSAxNiksIHk6IHRvcGljT3V0LnkgKyAyMCB9LFxuICAgICAgICB7IHg6IE1hdGgubWF4KDEyLCBzMUluLnggLSAxNiksIHk6IHMxSW4ueSB9LFxuICAgICAgICBzMUluLFxuICAgICAgXTtcbiAgICAgIHRoaXMuZHJhd1RyYWNlKHRvcGljVHJhY2UsIHMxTW9kZSwgKHRoaXMudGltZSAqIDAuNzIpICUgMSk7XG4gICAgfVxuXG4gICAgLy8gMy4gRHJhdyBTZW50ZW5jZSBrIC0+IFNlbnRlbmNlIGsrMSBjaXJjdWl0IGJyaWRnZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3Qgb3V0UHQgPSB0aGlzLmdldFBvcnRDZW50ZXIoYFtkYXRhLXBvcnQ9XCJvdXQtJHtpfVwiXWApO1xuICAgICAgY29uc3QgaW5QdCA9IHRoaXMuZ2V0UG9ydENlbnRlcihgW2RhdGEtcG9ydD1cImluLSR7aSArIDF9XCJdYCk7XG4gICAgICBpZiAoIW91dFB0IHx8ICFpblB0KSBjb250aW51ZTtcblxuICAgICAgbGV0IG1vZGU6ICdhY3RpdmUnIHwgJ2xvY2FsJyB8ICdzdGFsbGVkJyB8ICdpZGxlJyA9ICdpZGxlJztcbiAgICAgIGlmIChldmFsU3RhdGUuYnJpZGdlQWN0aXZlW2ldKSB7XG4gICAgICAgIG1vZGUgPSAnYWN0aXZlJztcbiAgICAgIH0gZWxzZSBpZiAoZXZhbFN0YXRlLmZpcnN0U3RhbGxJbmRleCA9PT0gaSArIDEpIHtcbiAgICAgICAgbW9kZSA9ICdzdGFsbGVkJztcbiAgICAgIH0gZWxzZSBpZiAoZXZhbFN0YXRlLmJyaWRnZUxvY2FsTWF0Y2hbaV0pIHtcbiAgICAgICAgbW9kZSA9ICdsb2NhbCc7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHBvaW50cyA9IHRoaXMuYnVpbGRUcmFjZVBvaW50cyhvdXRQdCwgaW5QdCk7XG4gICAgICB0aGlzLmRyYXdUcmFjZShwb2ludHMsIG1vZGUsICh0aGlzLnRpbWUgKiAwLjYyICsgaSAqIDAuMTcpICUgMSk7XG4gICAgfVxuXG4gICAgLy8gNC4gUGVyaW9kaWMgcmVkIHN0YWxsIHNwYXJrcyBhdCB0aGUgc3RhbGxlZCBwb3J0XG4gICAgaWYgKGV2YWxTdGF0ZS5maXJzdFN0YWxsSW5kZXggPj0gMCAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiA3KSB7XG4gICAgICBjb25zdCBzdGFsbFBvcnQgPSB0aGlzLmdldFBvcnRDZW50ZXIoYFtkYXRhLXBvcnQ9XCJpbi0ke2V2YWxTdGF0ZS5maXJzdFN0YWxsSW5kZXh9XCJdYCk7XG4gICAgICBpZiAoc3RhbGxQb3J0KSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHg6IHN0YWxsUG9ydC54LFxuICAgICAgICAgIHk6IHN0YWxsUG9ydC55LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3MCxcbiAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzAsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMixcbiAgICAgICAgICBjb2xvcjogJyNmZjQ3NTcnLFxuICAgICAgICAgIHNpemU6IDEuOCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gVXBkYXRlICYgZHJhdyBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnggKj0gMC45NDtcbiAgICAgIHMudnkgKj0gMC45NDtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcy5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54LCBzLnksIHMuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQYXJhZ3JhcGhEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQQVJBR1JBUEhTOiBQYXJhZ3JhcGhEYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ2tlbHAtZWNvbG9neScsXG4gICAgc2hvcnRUaXRsZTogJzAxIFx1MjAyMiBFY29sb2d5JyxcbiAgICB0aXRsZTogJ01hcmluZSBFY29zeXN0ZW1zICYgS2VscCBGb3Jlc3RzJyxcbiAgICBkaXNjaXBsaW5lOiAnRW52aXJvbm1lbnRhbCBTY2llbmNlJyxcbiAgICB0b3BpY0NvbmNlcHQ6ICd1cHdlbGxpbmcnLFxuICAgIHRvcGljRGlzcGxheTogJ0NvYXN0YWwgVXB3ZWxsaW5nJyxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6IDEsXG4gICAgICAgIGNvcnJlY3RWYXJpYW50OiAwLFxuICAgICAgICBpbml0aWFsVmFyaWFudDogMSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICd1cHdlbGxpbmcnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ0NvYXN0YWwgVXB3ZWxsaW5nJyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdrZWxwX2Nhbm9waWVzJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdLZWxwIENhbm9waWVzJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0NvbGQgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdjb2FzdGFsIHVwd2VsbGluZycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBkZWxpdmVycyBudXRyaWVudC1yaWNoIHdhdGVyIHRoYXQgZnVlbHMgdG93ZXJpbmcgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdrZWxwIGNhbm9waWVzJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGFsb25nIHRlbXBlcmF0ZSBzaG9yZWxpbmVzLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnUEFTU0lWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAna2VscF9jYW5vcGllcycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnS2VscCBDYW5vcGllcycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAndXB3ZWxsaW5nJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdDb2FzdGFsIFVwd2VsbGluZycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdUb3dlcmluZyAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2tlbHAgY2Fub3BpZXMnLCByb2xlOiAnb2xkJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgYWxvbmcgdGVtcGVyYXRlIHNob3JlbGluZXMgYXJlIGZ1ZWxlZCBieSBudXRyaWVudC1yaWNoIHdhdGVyIGZyb20gY29sZCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NvYXN0YWwgdXB3ZWxsaW5nJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAyLFxuICAgICAgICBjb3JyZWN0VmFyaWFudDogMCxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnQ6IDAsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ0FDVElWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAna2VscF9jYW5vcGllcycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnS2VscCBDYW5vcGllcycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnc2VhX3VyY2hpbnMnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ1NlYSBVcmNoaW5zJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ1RoZXNlIGRlbnNlICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAna2VscCBjYW5vcGllcycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBwcm92aWRlIHZpdGFsIHNoZWx0ZXIgYW5kIGZvb2QgZm9yIGdyYXppbmcgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdzZWEgdXJjaGlucycsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBhY3Jvc3MgdGhlIHJvY2t5IHJlZWYuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdQQVNTSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdzZWFfdXJjaGlucycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnU2VhIFVyY2hpbnMnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2tlbHBfY2Fub3BpZXMnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ0tlbHAgQ2Fub3BpZXMnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnR3JhemluZyAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3NlYSB1cmNoaW5zJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGFjcm9zcyB0aGUgcm9ja3kgcmVlZiBhcmUgc2hlbHRlcmVkIGFuZCBmZWQgYnkgdGhlc2UgZGVuc2UgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdrZWxwIGNhbm9waWVzJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAzLFxuICAgICAgICBjb3JyZWN0VmFyaWFudDogMCxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnQ6IDEsXG4gICAgICAgIHVuc3RhYmxlVGVybTogJ3NlYSB1cmNoaW5zJyxcbiAgICAgICAgdW5zdGFibGVJbnRlcnZhbFNlYzogMTEuNSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnUEFTU0lWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAnc2VhX3VyY2hpbnMnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ1NlYSBVcmNoaW5zJyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdzZWFfb3R0ZXJzJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdTZWEgT3R0ZXJzJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0xlZnQgdW5jaGVja2VkLCB2b3JhY2lvdXMgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdzZWEgdXJjaGlucycsIHJvbGU6ICdvbGQnLCB1bnN0YWJsZTogdHJ1ZSB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgYXJlIGtlcHQgaW4gZWNvbG9naWNhbCBiYWxhbmNlIGJ5IHByZWRhdG9yeSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3NlYSBvdHRlcnMnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdBQ1RJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ3NlYV9vdHRlcnMnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ1NlYSBPdHRlcnMnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ3NlYV91cmNoaW5zJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdTZWEgVXJjaGlucycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdQcmVkYXRvcnkgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdzZWEgb3R0ZXJzJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGtlZXAgdm9yYWNpb3VzICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnc2VhIHVyY2hpbnMnLCByb2xlOiAnbmV3JywgdW5zdGFibGU6IHRydWUgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGluIGVjb2xvZ2ljYWwgYmFsYW5jZSB3aGVuIHBvcHVsYXRpb25zIHN1cmdlLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiA0LFxuICAgICAgICBjb3JyZWN0VmFyaWFudDogMCxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnQ6IDEsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ0FDVElWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAnc2VhX290dGVycycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnU2VhIE90dGVycycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnY2FyYm9uX3N0b3JhZ2UnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ0NhcmJvbiBTdG9yYWdlJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0J5IHByb3RlY3RpbmcgdGhlIGZvcmVzdCwgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdzZWEgb3R0ZXJzJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGRyYW1hdGljYWxseSBleHBhbmQgbG9uZy10ZXJtICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnY2FyYm9uIHN0b3JhZ2UnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgd2l0aGluIHVuZGVyd2F0ZXIgYmlvbWFzcy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ1BBU1NJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2NhcmJvbl9zdG9yYWdlJyxcbiAgICAgICAgICAgIG9sZERpc3BsYXk6ICdDYXJib24gU3RvcmFnZScsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnc2VhX290dGVycycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnU2VhIE90dGVycycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdMb25nLXRlcm0gJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdjYXJib24gc3RvcmFnZScsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyB3aXRoaW4gdW5kZXJ3YXRlciBiaW9tYXNzIGlzIGRyYW1hdGljYWxseSBleHBhbmRlZCBieSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3NlYSBvdHRlcnMnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgcHJvdGVjdGluZyB0aGUgZm9yZXN0LicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiA1LFxuICAgICAgICBjb3JyZWN0VmFyaWFudDogMCxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnQ6IDEsXG4gICAgICAgIHVuc3RhYmxlVGVybTogJ29jZWFuIGFjaWRpZmljYXRpb24nLFxuICAgICAgICB1bnN0YWJsZUludGVydmFsU2VjOiAxNC41LFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdBQ1RJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2NhcmJvbl9zdG9yYWdlJyxcbiAgICAgICAgICAgIG9sZERpc3BsYXk6ICdDYXJib24gU3RvcmFnZScsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnb2NlYW5fYWNpZGlmaWNhdGlvbicsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnT2NlYW4gQWNpZGlmaWNhdGlvbicsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdBY2NlbGVyYXRlZCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NhcmJvbiBzdG9yYWdlJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGRyYXdzIGRvd24gZGlzc29sdmVkIENPMiwgbG9jYWxseSBidWZmZXJpbmcgcmVlZnMgYWdhaW5zdCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ29jZWFuIGFjaWRpZmljYXRpb24nLCByb2xlOiAnbmV3JywgdW5zdGFibGU6IHRydWUgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnUEFTU0lWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAnb2NlYW5fYWNpZGlmaWNhdGlvbicsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnT2NlYW4gQWNpZGlmaWNhdGlvbicsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnY2FyYm9uX3N0b3JhZ2UnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ0NhcmJvbiBTdG9yYWdlJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ1JlZWZzIGFyZSBsb2NhbGx5IGJ1ZmZlcmVkIGFnYWluc3QgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdvY2VhbiBhY2lkaWZpY2F0aW9uJywgcm9sZTogJ29sZCcsIHVuc3RhYmxlOiB0cnVlIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyB3aGVuIGRpc3NvbHZlZCBDTzIgaXMgZHJhd24gZG93biBieSBhY2NlbGVyYXRlZCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NhcmJvbiBzdG9yYWdlJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiA2LFxuICAgICAgICBjb3JyZWN0VmFyaWFudDogMCxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnQ6IDEsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ0ZST05URUQnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ29jZWFuX2FjaWRpZmljYXRpb24nLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ09jZWFuIEFjaWRpZmljYXRpb24nLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2NvYXN0YWxfcmVzaWxpZW5jZScsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnQ29hc3RhbCBSZXNpbGllbmNlJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ01pdGlnYXRpbmcgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdvY2VhbiBhY2lkaWZpY2F0aW9uJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIHVsdGltYXRlbHkgc3RyZW5ndGhlbnMgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdjb2FzdGFsIHJlc2lsaWVuY2UnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgZm9yIG1hcmluZSBiaW9kaXZlcnNpdHkgYW5kIGZpc2hlcmllcy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ0lOVkVSVEVEJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdjb2FzdGFsX3Jlc2lsaWVuY2UnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ0NvYXN0YWwgUmVzaWxpZW5jZScsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnb2NlYW5fYWNpZGlmaWNhdGlvbicsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnT2NlYW4gQWNpZGlmaWNhdGlvbicsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdTdHJlbmd0aGVuaW5nICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnY29hc3RhbCByZXNpbGllbmNlJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGZvciBtYXJpbmUgYmlvZGl2ZXJzaXR5IGFuZCBmaXNoZXJpZXMgZGVwZW5kcyBvbiBtaXRpZ2F0aW5nICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnb2NlYW4gYWNpZGlmaWNhdGlvbicsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ25ldXJhbC1hdHRlbnRpb24nLFxuICAgIHNob3J0VGl0bGU6ICcwMiBcdTIwMjIgTmV1cmFsIEFJJyxcbiAgICB0aXRsZTogJ05ldXJhbCBOZXR3b3JrcyAmIEF0dGVudGlvbiBNZWNoYW5pc21zJyxcbiAgICBkaXNjaXBsaW5lOiAnQ29tcHV0ZXIgU2NpZW5jZScsXG4gICAgdG9waWNDb25jZXB0OiAnc2VxdWVudGlhbF9tb2RlbHMnLFxuICAgIHRvcGljRGlzcGxheTogJ1NlcXVlbnRpYWwgTW9kZWxzJyxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6IDEsXG4gICAgICAgIGNvcnJlY3RWYXJpYW50OiAwLFxuICAgICAgICBpbml0aWFsVmFyaWFudDogMCxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdzZXF1ZW50aWFsX21vZGVscycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnU2VxdWVudGlhbCBNb2RlbHMnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ3ZhbmlzaGluZ19ncmFkaWVudHMnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ1ZhbmlzaGluZyBHcmFkaWVudHMnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnRWFybHkgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdzZXF1ZW50aWFsIG1vZGVscycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBwcm9jZXNzZWQgdGV4dCB0b2tlbiBieSB0b2tlbiwgZnJlcXVlbnRseSBzdWZmZXJpbmcgZnJvbSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3ZhbmlzaGluZyBncmFkaWVudHMnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdJTlZFUlRFRCcsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAndmFuaXNoaW5nX2dyYWRpZW50cycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnVmFuaXNoaW5nIEdyYWRpZW50cycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnc2VxdWVudGlhbF9tb2RlbHMnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ1NlcXVlbnRpYWwgTW9kZWxzJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0ZyZXF1ZW50ICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAndmFuaXNoaW5nIGdyYWRpZW50cycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBwbGFndWVkIGVhcmx5ICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnc2VxdWVudGlhbCBtb2RlbHMnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgdGhhdCBwcm9jZXNzZWQgdGV4dCB0b2tlbiBieSB0b2tlbi4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogMixcbiAgICAgICAgY29ycmVjdFZhcmlhbnQ6IDAsXG4gICAgICAgIGluaXRpYWxWYXJpYW50OiAxLFxuICAgICAgICB1bnN0YWJsZVRlcm06ICdhdHRlbnRpb24gbWVjaGFuaXNtcycsXG4gICAgICAgIHVuc3RhYmxlSW50ZXJ2YWxTZWM6IDEwLjUsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ1BBU1NJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ3ZhbmlzaGluZ19ncmFkaWVudHMnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ1ZhbmlzaGluZyBHcmFkaWVudHMnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2F0dGVudGlvbl9tZWNoYW5pc21zJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdBdHRlbnRpb24gTWVjaGFuaXNtcycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdUaGVzZSBjcmlwcGxpbmcgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICd2YW5pc2hpbmcgZ3JhZGllbnRzJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIHdlcmUgb3ZlcmNvbWUgd2hlbiByZXNlYXJjaGVycyBpbnRyb2R1Y2VkIGR5bmFtaWMgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdhdHRlbnRpb24gbWVjaGFuaXNtcycsIHJvbGU6ICduZXcnLCB1bnN0YWJsZTogdHJ1ZSB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdBQ1RJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2F0dGVudGlvbl9tZWNoYW5pc21zJyxcbiAgICAgICAgICAgIG9sZERpc3BsYXk6ICdBdHRlbnRpb24gTWVjaGFuaXNtcycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAndmFuaXNoaW5nX2dyYWRpZW50cycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnVmFuaXNoaW5nIEdyYWRpZW50cycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdSZXNlYXJjaGVycyBpbnRyb2R1Y2VkIGR5bmFtaWMgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdhdHRlbnRpb24gbWVjaGFuaXNtcycsIHJvbGU6ICdvbGQnLCB1bnN0YWJsZTogdHJ1ZSB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgdG8gb3ZlcmNvbWUgdGhlc2UgY3JpcHBsaW5nICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAndmFuaXNoaW5nIGdyYWRpZW50cycsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogMyxcbiAgICAgICAgY29ycmVjdFZhcmlhbnQ6IDAsXG4gICAgICAgIGluaXRpYWxWYXJpYW50OiAxLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdBQ1RJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2F0dGVudGlvbl9tZWNoYW5pc21zJyxcbiAgICAgICAgICAgIG9sZERpc3BsYXk6ICdBdHRlbnRpb24gTWVjaGFuaXNtcycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnY29udGV4dF92ZWN0b3JzJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdDb250ZXh0IFZlY3RvcnMnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnQnkgd2VpZ2h0aW5nIGV2ZXJ5IHRva2VuIGF0IG9uY2UsICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnYXR0ZW50aW9uIG1lY2hhbmlzbXMnLCByb2xlOiAnb2xkJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgYXNzZW1ibGUgcmljaCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NvbnRleHQgdmVjdG9ycycsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBhY3Jvc3MgbG9uZyBwYXNzYWdlcy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ1BBU1NJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2NvbnRleHRfdmVjdG9ycycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnQ29udGV4dCBWZWN0b3JzJyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdhdHRlbnRpb25fbWVjaGFuaXNtcycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnQXR0ZW50aW9uIE1lY2hhbmlzbXMnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnUmljaCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NvbnRleHQgdmVjdG9ycycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBhY3Jvc3MgbG9uZyBwYXNzYWdlcyBhcmUgYXNzZW1ibGVkIGJ5ICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnYXR0ZW50aW9uIG1lY2hhbmlzbXMnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgd2VpZ2h0aW5nIGV2ZXJ5IHRva2VuIGF0IG9uY2UuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6IDQsXG4gICAgICAgIGNvcnJlY3RWYXJpYW50OiAwLFxuICAgICAgICBpbml0aWFsVmFyaWFudDogMSxcbiAgICAgICAgdW5zdGFibGVUZXJtOiAncGFyYWxsZWwgdHJhaW5pbmcnLFxuICAgICAgICB1bnN0YWJsZUludGVydmFsU2VjOiAxMy4wLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdBQ1RJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2NvbnRleHRfdmVjdG9ycycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnQ29udGV4dCBWZWN0b3JzJyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdwYXJhbGxlbF90cmFpbmluZycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnUGFyYWxsZWwgVHJhaW5pbmcnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnQmVjYXVzZSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NvbnRleHQgdmVjdG9ycycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBhdm9pZCBzdGVwLWJ5LXN0ZXAgcmVjdXJyZW5jZSwgdGhleSB1bmxvY2sgbWFzc2l2ZSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3BhcmFsbGVsIHRyYWluaW5nJywgcm9sZTogJ25ldycsIHVuc3RhYmxlOiB0cnVlIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBvbiBHUFUgY2x1c3RlcnMuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdQQVNTSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdwYXJhbGxlbF90cmFpbmluZycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnUGFyYWxsZWwgVHJhaW5pbmcnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2NvbnRleHRfdmVjdG9ycycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnQ29udGV4dCBWZWN0b3JzJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ01hc3NpdmUgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdwYXJhbGxlbCB0cmFpbmluZycsIHJvbGU6ICdvbGQnLCB1bnN0YWJsZTogdHJ1ZSB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgb24gR1BVIGNsdXN0ZXJzIGlzIHVubG9ja2VkIG9uY2UgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdjb250ZXh0IHZlY3RvcnMnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgYXZvaWQgc3RlcC1ieS1zdGVwIHJlY3VycmVuY2UuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6IDUsXG4gICAgICAgIGNvcnJlY3RWYXJpYW50OiAwLFxuICAgICAgICBpbml0aWFsVmFyaWFudDogMSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdwYXJhbGxlbF90cmFpbmluZycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnUGFyYWxsZWwgVHJhaW5pbmcnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2ZvdW5kYXRpb25fbW9kZWxzJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdGb3VuZGF0aW9uIE1vZGVscycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdIaWdoLXRocm91Z2hwdXQgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdwYXJhbGxlbCB0cmFpbmluZycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBlbmFibGVkIGVuZ2luZWVycyB0byBzY2FsZSBkYXRhc2V0cyBpbnRvIHZlcnNhdGlsZSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2ZvdW5kYXRpb24gbW9kZWxzJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnUEFTU0lWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAnZm91bmRhdGlvbl9tb2RlbHMnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ0ZvdW5kYXRpb24gTW9kZWxzJyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdwYXJhbGxlbF90cmFpbmluZycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnUGFyYWxsZWwgVHJhaW5pbmcnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnVmVyc2F0aWxlICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnZm91bmRhdGlvbiBtb2RlbHMnLCByb2xlOiAnb2xkJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgd2VyZSBzY2FsZWQgZnJvbSB2YXN0IGRhdGFzZXRzIHRocm91Z2ggaGlnaC10aHJvdWdocHV0ICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAncGFyYWxsZWwgdHJhaW5pbmcnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6IDYsXG4gICAgICAgIGNvcnJlY3RWYXJpYW50OiAwLFxuICAgICAgICBpbml0aWFsVmFyaWFudDogMSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdmb3VuZGF0aW9uX21vZGVscycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnRm91bmRhdGlvbiBNb2RlbHMnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2VtZXJnZW50X3JlYXNvbmluZycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnRW1lcmdlbnQgUmVhc29uaW5nJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0F0IHN1ZmZpY2llbnQgc2NhbGUsIHRoZXNlICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnZm91bmRhdGlvbiBtb2RlbHMnLCByb2xlOiAnb2xkJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgZXhoaWJpdCBzdXJwcmlzaW5nICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnZW1lcmdlbnQgcmVhc29uaW5nJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGFjcm9zcyB1bmZhbWlsaWFyIHRhc2tzLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnUEFTU0lWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAnZW1lcmdlbnRfcmVhc29uaW5nJyxcbiAgICAgICAgICAgIG9sZERpc3BsYXk6ICdFbWVyZ2VudCBSZWFzb25pbmcnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2ZvdW5kYXRpb25fbW9kZWxzJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdGb3VuZGF0aW9uIE1vZGVscycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdTdXJwcmlzaW5nICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnZW1lcmdlbnQgcmVhc29uaW5nJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGFjcm9zcyB1bmZhbWlsaWFyIHRhc2tzIGlzIGV4aGliaXRlZCBieSB0aGVzZSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2ZvdW5kYXRpb24gbW9kZWxzJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGF0IHN1ZmZpY2llbnQgc2NhbGUuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaW9waGlsaWMtY2l0aWVzJyxcbiAgICBzaG9ydFRpdGxlOiAnMDMgXHUyMDIyIFVyYmFuaXNtJyxcbiAgICB0aXRsZTogJ0Jpb3BoaWxpYyBVcmJhbiBBcmNoaXRlY3R1cmUnLFxuICAgIGRpc2NpcGxpbmU6ICdVcmJhbiBEZXNpZ24nLFxuICAgIHRvcGljQ29uY2VwdDogJ2hlYXRfaXNsYW5kcycsXG4gICAgdG9waWNEaXNwbGF5OiAnSGVhdCBJc2xhbmRzJyxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6IDEsXG4gICAgICAgIGNvcnJlY3RWYXJpYW50OiAwLFxuICAgICAgICBpbml0aWFsVmFyaWFudDogMSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdoZWF0X2lzbGFuZHMnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ0hlYXQgSXNsYW5kcycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAndGhlcm1hbF9tYXNzJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdUaGVybWFsIE1hc3MnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnRGVuc2UgdXJiYW4gJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdoZWF0IGlzbGFuZHMnLCByb2xlOiAnb2xkJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgdHJhcCBzb2xhciByYWRpYXRpb24gd2l0aGluIGRhcmsgYXNwaGFsdCBhbmQgaGlnaCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3RoZXJtYWwgbWFzcycsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ0lOVkVSVEVEJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICd0aGVybWFsX21hc3MnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ1RoZXJtYWwgTWFzcycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnaGVhdF9pc2xhbmRzJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdIZWF0IElzbGFuZHMnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnRGFyayBhc3BoYWx0IGFuZCBoaWdoICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAndGhlcm1hbCBtYXNzJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIHRyYXAgc29sYXIgcmFkaWF0aW9uIGluc2lkZSBkZW5zZSB1cmJhbiAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2hlYXQgaXNsYW5kcycsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogMixcbiAgICAgICAgY29ycmVjdFZhcmlhbnQ6IDAsXG4gICAgICAgIGluaXRpYWxWYXJpYW50OiAxLFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdQQVNTSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICd0aGVybWFsX21hc3MnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ1RoZXJtYWwgTWFzcycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAndmVnZXRhdGVkX2ZhY2FkZXMnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ1ZlZ2V0YXRlZCBGYWNhZGVzJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ1RoaXMgZXhjZXNzICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAndGhlcm1hbCBtYXNzJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGNhbiBiZSBzaGllbGRlZCBmcm9tIGRpcmVjdCBhZnRlcm5vb24gc3VuIGJ5IGxpdmluZyAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3ZlZ2V0YXRlZCBmYWNhZGVzJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICd2ZWdldGF0ZWRfZmFjYWRlcycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnVmVnZXRhdGVkIEZhY2FkZXMnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ3RoZXJtYWxfbWFzcycsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnVGhlcm1hbCBNYXNzJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0xpdmluZyAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3ZlZ2V0YXRlZCBmYWNhZGVzJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGNhbiBzaGllbGQgdGhpcyBleGNlc3MgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICd0aGVybWFsIG1hc3MnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgZnJvbSBkaXJlY3QgYWZ0ZXJub29uIHN1bi4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogMyxcbiAgICAgICAgY29ycmVjdFZhcmlhbnQ6IDAsXG4gICAgICAgIGluaXRpYWxWYXJpYW50OiAxLFxuICAgICAgICB1bnN0YWJsZVRlcm06ICdldmFwb3JhdGl2ZSBjb29saW5nJyxcbiAgICAgICAgdW5zdGFibGVJbnRlcnZhbFNlYzogMTAuMCxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICd2ZWdldGF0ZWRfZmFjYWRlcycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnVmVnZXRhdGVkIEZhY2FkZXMnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2V2YXBvcmF0aXZlX2Nvb2xpbmcnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ0V2YXBvcmF0aXZlIENvb2xpbmcnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnVGhyb3VnaCBwbGFudCB0cmFuc3BpcmF0aW9uLCAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3ZlZ2V0YXRlZCBmYWNhZGVzJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGdlbmVyYXRlIGNvbnRpbnVvdXMgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdldmFwb3JhdGl2ZSBjb29saW5nJywgcm9sZTogJ25ldycsIHVuc3RhYmxlOiB0cnVlIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBhbG9uZyBzdHJlZXQgY29ycmlkb3JzLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnUEFTU0lWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAnZXZhcG9yYXRpdmVfY29vbGluZycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnRXZhcG9yYXRpdmUgQ29vbGluZycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAndmVnZXRhdGVkX2ZhY2FkZXMnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ1ZlZ2V0YXRlZCBGYWNhZGVzJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0NvbnRpbnVvdXMgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdldmFwb3JhdGl2ZSBjb29saW5nJywgcm9sZTogJ29sZCcsIHVuc3RhYmxlOiB0cnVlIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBhbG9uZyBzdHJlZXQgY29ycmlkb3JzIGlzIGdlbmVyYXRlZCBieSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ3ZlZ2V0YXRlZCBmYWNhZGVzJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIHZpYSBwbGFudCB0cmFuc3BpcmF0aW9uLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiA0LFxuICAgICAgICBjb3JyZWN0VmFyaWFudDogMCxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnQ6IDAsXG4gICAgICAgIHZhcmlhbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ0FDVElWRScsXG4gICAgICAgICAgICBvbGRDb25jZXB0OiAnZXZhcG9yYXRpdmVfY29vbGluZycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnRXZhcG9yYXRpdmUgQ29vbGluZycsXG4gICAgICAgICAgICBuZXdDb25jZXB0OiAnZW5lcmd5X2RlbWFuZCcsXG4gICAgICAgICAgICBuZXdEaXNwbGF5OiAnRW5lcmd5IERlbWFuZCcsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdOYXR1cmFsICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnZXZhcG9yYXRpdmUgY29vbGluZycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBsb3dlcnMgYW1iaWVudCB0ZW1wZXJhdHVyZXMsIHNoYXJwbHkgcmVkdWNpbmcgcGVhayAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2VuZXJneSBkZW1hbmQnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgZm9yIGNvb2xpbmcuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdQQVNTSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdlbmVyZ3lfZGVtYW5kJyxcbiAgICAgICAgICAgIG9sZERpc3BsYXk6ICdFbmVyZ3kgRGVtYW5kJyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdldmFwb3JhdGl2ZV9jb29saW5nJyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdFdmFwb3JhdGl2ZSBDb29saW5nJyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ1BlYWsgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdlbmVyZ3kgZGVtYW5kJywgcm9sZTogJ29sZCcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnIGZvciBjb29saW5nIGlzIHNoYXJwbHkgcmVkdWNlZCB3aGVuIGFtYmllbnQgdGVtcGVyYXR1cmVzIGZhbGwgdmlhIG5hdHVyYWwgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdldmFwb3JhdGl2ZSBjb29saW5nJywgcm9sZTogJ25ldycgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnLicgfSxcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiA1LFxuICAgICAgICBjb3JyZWN0VmFyaWFudDogMCxcbiAgICAgICAgaW5pdGlhbFZhcmlhbnQ6IDEsXG4gICAgICAgIHVuc3RhYmxlVGVybTogJ21pY3JvZ3JpZCBzdGFiaWxpdHknLFxuICAgICAgICB1bnN0YWJsZUludGVydmFsU2VjOiAxMi41LFxuICAgICAgICB2YXJpYW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHZvaWNlTGFiZWw6ICdBQ1RJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2VuZXJneV9kZW1hbmQnLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ0VuZXJneSBEZW1hbmQnLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ21pY3JvZ3JpZF9zdGFiaWxpdHknLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ01pY3JvZ3JpZCBTdGFiaWxpdHknLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnU2xhc2hpbmcgc3VtbWVyICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnZW5lcmd5IGRlbWFuZCcsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyByZWxpZXZlcyBzdHJlc3NlZCB0cmFuc2Zvcm1lcnMgYW5kIGZvcnRpZmllcyBuZWlnaGJvcmhvb2QgJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICdtaWNyb2dyaWQgc3RhYmlsaXR5Jywgcm9sZTogJ25ldycsIHVuc3RhYmxlOiB0cnVlIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ1BBU1NJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ21pY3JvZ3JpZF9zdGFiaWxpdHknLFxuICAgICAgICAgICAgb2xkRGlzcGxheTogJ01pY3JvZ3JpZCBTdGFiaWxpdHknLFxuICAgICAgICAgICAgbmV3Q29uY2VwdDogJ2VuZXJneV9kZW1hbmQnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ0VuZXJneSBEZW1hbmQnLFxuICAgICAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnTmVpZ2hib3Job29kICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnbWljcm9ncmlkIHN0YWJpbGl0eScsIHJvbGU6ICdvbGQnLCB1bnN0YWJsZTogdHJ1ZSB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcgaXMgZm9ydGlmaWVkIGFuZCB0cmFuc2Zvcm1lcnMgYXJlIHJlbGlldmVkIGJ5IHNsYXNoaW5nIHN1bW1lciAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2VuZXJneSBkZW1hbmQnLCByb2xlOiAnbmV3JyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcuJyB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6IDYsXG4gICAgICAgIGNvcnJlY3RWYXJpYW50OiAwLFxuICAgICAgICBpbml0aWFsVmFyaWFudDogMSxcbiAgICAgICAgdmFyaWFudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB2b2ljZUxhYmVsOiAnQUNUSVZFJyxcbiAgICAgICAgICAgIG9sZENvbmNlcHQ6ICdtaWNyb2dyaWRfc3RhYmlsaXR5JyxcbiAgICAgICAgICAgIG9sZERpc3BsYXk6ICdNaWNyb2dyaWQgU3RhYmlsaXR5JyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdjaXZpY193ZWxsYmVpbmcnLFxuICAgICAgICAgICAgbmV3RGlzcGxheTogJ0NpdmljIFdlbGxiZWluZycsXG4gICAgICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgICAgICB7IHRleHQ6ICdSZWxpYWJsZSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ21pY3JvZ3JpZCBzdGFiaWxpdHknLCByb2xlOiAnb2xkJyB9LFxuICAgICAgICAgICAgICB7IHRleHQ6ICcsIHBhaXJlZCB3aXRoIHNoYWRlZCBncmVlbiBjb3JyaWRvcnMsIGVsZXZhdGVzIGxvbmctdGVybSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NpdmljIHdlbGxiZWluZycsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgdm9pY2VMYWJlbDogJ1BBU1NJVkUnLFxuICAgICAgICAgICAgb2xkQ29uY2VwdDogJ2NpdmljX3dlbGxiZWluZycsXG4gICAgICAgICAgICBvbGREaXNwbGF5OiAnQ2l2aWMgV2VsbGJlaW5nJyxcbiAgICAgICAgICAgIG5ld0NvbmNlcHQ6ICdtaWNyb2dyaWRfc3RhYmlsaXR5JyxcbiAgICAgICAgICAgIG5ld0Rpc3BsYXk6ICdNaWNyb2dyaWQgU3RhYmlsaXR5JyxcbiAgICAgICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgICAgIHsgdGV4dDogJ0xvbmctdGVybSAnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJ2NpdmljIHdlbGxiZWluZycsIHJvbGU6ICdvbGQnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJyBpcyBlbGV2YXRlZCBieSBzaGFkZWQgZ3JlZW4gY29ycmlkb3JzIHBhaXJlZCB3aXRoIHJlbGlhYmxlICcgfSxcbiAgICAgICAgICAgICAgeyB0ZXh0OiAnbWljcm9ncmlkIHN0YWJpbGl0eScsIHJvbGU6ICduZXcnIH0sXG4gICAgICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgICAgICBdLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ2lyY3VpdENhbnZhcyB9IGZyb20gJy4vY2lyY3VpdENhbnZhcyc7XG5pbXBvcnQgeyBQQVJBR1JBUEhTIH0gZnJvbSAnLi9wYXJhZ3JhcGhzJztcbmltcG9ydCB0eXBlIHtcbiAgQ2lyY3VpdEV2YWx1YXRpb24sXG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVQdWJsaWNTdGF0ZSxcbiAgUGFyYWdyYXBoRGF0YSxcbiAgU2F2ZWRQcm9ncmVzcyxcbiAgU2NyZWVuU3RhdGUsXG4gIFVuc3RhYmxlUnVudGltZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3Byb3NlX2Zsb3dfY2lyY3VpdF92MSc7XG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgY29tcGxldGVkSWRzOiBbXSxcbiAgbGFzdFBhcmFncmFwaEluZGV4OiAwLFxufTtcblxuY29uc3QgR0xJVENIX0NIQVJTID0gJyEjJCUmKisvPzw+QH4wMSc7XG5cbmZ1bmN0aW9uIGdsaXRjaGlmeVRleHQodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgbGV0IG91dCA9ICcnO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHRleHQubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBjaCA9IHRleHRbaV07XG4gICAgaWYgKGNoICE9PSAnICcgJiYgTWF0aC5yYW5kb20oKSA8IDAuMjQpIHtcbiAgICAgIG91dCArPSBHTElUQ0hfQ0hBUlNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogR0xJVENIX0NIQVJTLmxlbmd0aCldO1xuICAgIH0gZWxzZSB7XG4gICAgICBvdXQgKz0gY2g7XG4gICAgfVxuICB9XG4gIHJldHVybiBvdXQ7XG59XG5cbmV4cG9ydCBjbGFzcyBQcm9zZUZsb3dHYW1lIHtcbiAgcHJpdmF0ZSBhdWRpbzogTGFiQXVkaW87XG4gIHByaXZhdGUgY2FudmFzUmVuZGVyZXI6IENpcmN1aXRDYW52YXM7XG5cbiAgcHJpdmF0ZSBwYXJhZ3JhcGhJbmRleCA9IDA7XG4gIHByaXZhdGUgdmFyaWFudHM6ICgwIHwgMSlbXSA9IFtdO1xuICBwcml2YXRlIHVuc3RhYmxlU3RhdGVzOiBVbnN0YWJsZVJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIGV2YWxTdGF0ZTogQ2lyY3VpdEV2YWx1YXRpb247XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmbGlwcyA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJvbnVzU2NvcmUgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIGdsaXRjaFZpc3VhbFRpY2sgPSAwO1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuXG4gIHByaXZhdGUgc2F2ZTogU2F2ZWRQcm9ncmVzcyA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBncmlkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhYnNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRmxvd0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRGbGlwc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b3BpY1Rlcm1FbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zdEJhckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnN0VGV4dEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZWZhdWx0SW5zdHJ1Y3Rpb24gPSAnQ2xpY2sgYW55IHNlbnRlbmNlIHRvIGZsaXAgaXRzIGNsYXVzZSBvcmRlciBhbmQgbGluayBPbGQgXHUyMTkyIE5ldyBmcm9tIDEgdG8gNic7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNlcnRPdmVybGF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNlcnRQYXBlckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuRWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVJY29uRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RGcmFtZU1zID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NpcmN1aXQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5jYW52YXNSZW5kZXJlciA9IG5ldyBDaXJjdWl0Q2FudmFzKGNhbnZhcyk7XG5cbiAgICB0aGlzLmdyaWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaXJjdWl0LWdyaWQnKSE7XG4gICAgdGhpcy50YWJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFyYWdyYXBoLXRhYnMnKSE7XG4gICAgdGhpcy5odWRGbG93RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZsb3cnKSE7XG4gICAgdGhpcy5odWRGbGlwc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mbGlwcycpITtcbiAgICB0aGlzLmh1ZFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMudG9waWNUZXJtRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9waWMtdGVybScpITtcbiAgICB0aGlzLmluc3RCYXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnN0cnVjdGlvbi1iYXInKSE7XG4gICAgdGhpcy5pbnN0VGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3QtdGV4dCcpITtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5jZXJ0T3ZlcmxheUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlcnQtb3ZlcmxheScpITtcbiAgICB0aGlzLmNlcnRQYXBlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlcnQtcGFwZXInKSE7XG4gICAgdGhpcy5tdXRlQnRuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVJY29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uJykhO1xuXG4gICAgdGhpcy5ldmFsU3RhdGUgPSB0aGlzLmNyZWF0ZUVtcHR5RXZhbCgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMubG9hZFBhcmFncmFwaCgwLCBmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VJbnN0cnVjdGlvbkNvcHkoKTtcbiAgICB0aGlzLnN5bmNNdXRlVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuXG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgICAuLi5sb2FkZWQsXG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgIGNvbXBsZXRlZElkczogQXJyYXkuaXNBcnJheShsb2FkZWQuY29tcGxldGVkSWRzKSA/IGxvYWRlZC5jb21wbGV0ZWRJZHMgOiBbXSxcbiAgICAgICAgbGFzdFBhcmFncmFwaEluZGV4OlxuICAgICAgICAgIE51bWJlci5pc0Zpbml0ZShsb2FkZWQubGFzdFBhcmFncmFwaEluZGV4KSAmJlxuICAgICAgICAgIGxvYWRlZC5sYXN0UGFyYWdyYXBoSW5kZXggPj0gMCAmJlxuICAgICAgICAgIGxvYWRlZC5sYXN0UGFyYWdyYXBoSW5kZXggPCBQQVJBR1JBUEhTLmxlbmd0aFxuICAgICAgICAgICAgPyBsb2FkZWQubGFzdFBhcmFncmFwaEluZGV4XG4gICAgICAgICAgICA6IDAsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyVGFicygpO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTVE9SQUdFX0tFWV06IHtcbiAgICAgICAgICAuLi50aGlzLnNhdmUsXG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgICAgICBsYXN0UGFyYWdyYXBoSW5kZXg6IHRoaXMucGFyYWdyYXBoSW5kZXgsXG4gICAgICAgIH0sXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgICApO1xuXG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMubG9vcCh0aGlzLmxhc3RGcmFtZU1zKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRW1wdHlFdmFsKCk6IENpcmN1aXRFdmFsdWF0aW9uIHtcbiAgICByZXR1cm4ge1xuICAgICAgbm9kZUxpbmtlZDogW2ZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2VdLFxuICAgICAgbm9kZVN0YWxsZWQ6IFtmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlXSxcbiAgICAgIGJyaWRnZUFjdGl2ZTogW2ZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZV0sXG4gICAgICBicmlkZ2VMb2NhbE1hdGNoOiBbZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlXSxcbiAgICAgIGNvbm5lY3RlZENvdW50OiAwLFxuICAgICAgaXNDb21wbGV0ZTogZmFsc2UsXG4gICAgICBmaXJzdFN0YWxsSW5kZXg6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudFBhcmFncmFwaCgpOiBQYXJhZ3JhcGhEYXRhIHtcbiAgICByZXR1cm4gUEFSQUdSQVBIU1t0aGlzLnBhcmFncmFwaEluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlSW5zdHJ1Y3Rpb25Db3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuZGVmYXVsdEluc3RydWN0aW9uID0gaXNDb2Fyc2VcbiAgICAgID8gJ1RhcCBhbnkgc2VudGVuY2UgdG8gZmxpcCBpdHMgY2xhdXNlIG9yZGVyIGFuZCBsaW5rIE9sZCBcdTIxOTIgTmV3IGZyb20gMSB0byA2J1xuICAgICAgOiAnQ2xpY2sgYW55IHNlbnRlbmNlIHRvIGZsaXAgaXRzIGNsYXVzZSBvcmRlciBhbmQgbGluayBPbGQgXHUyMTkyIE5ldyBmcm9tIDEgdG8gNic7XG4gICAgdGhpcy5pbnN0VGV4dEVsLnRleHRDb250ZW50ID0gdGhpcy5kZWZhdWx0SW5zdHJ1Y3Rpb247XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBvdmVybGF5IGJhY2tncm91bmQgdG8gc3RhcnRcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXlFbCkge1xuICAgICAgICB0aGlzLnN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZVVJKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtcGFyYWdyYXBoJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLnBhcmFncmFwaEluZGV4ICsgMSkgJSBQQVJBR1JBUEhTLmxlbmd0aDtcbiAgICAgIHRoaXMuc2VsZWN0UGFyYWdyYXBoKG5leHRJZHgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNlbGVjdFBhcmFncmFwaCh0aGlzLnBhcmFncmFwaEluZGV4KTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3QgbnVtID0gcGFyc2VJbnQoZS5rZXksIDEwKTtcbiAgICAgICAgaWYgKG51bSA+PSAxICYmIG51bSA8PSA2KSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZmxpcFNlbnRlbmNlKG51bSAtIDEpO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICAgIHRoaXMuc3luY011dGVVSSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RQYXJhZ3JhcGgoKHRoaXMucGFyYWdyYXBoSW5kZXggKyAxKSAlIFBBUkFHUkFQSFMubGVuZ3RoKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAncicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RQYXJhZ3JhcGgodGhpcy5wYXJhZ3JhcGhJbmRleCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUljb25FbC50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gICAgdGhpcy5tdXRlQnRuRWwuY2xhc3NMaXN0LnRvZ2dsZSgnbXV0ZWQnLCBtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnc2NyZWVuLXRpdGxlJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXlFbC5jbGFzc0xpc3QucmVtb3ZlKCdvdmVybGF5LXZpc2libGUnKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5jZXJ0T3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ292ZXJsYXktdmlzaWJsZScpO1xuICAgIHRoaXMuY2VydE92ZXJsYXlFbC5oaWRkZW4gPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8ucGxheUZsaXAoKTtcbiAgICB0aGlzLnNob3dUb2FzdCh0aGlzLmRlZmF1bHRJbnN0cnVjdGlvbiwgJ2luZm8nKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RQYXJhZ3JhcGgoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSAoKGluZGV4ICUgUEFSQUdSQVBIUy5sZW5ndGgpICsgUEFSQUdSQVBIUy5sZW5ndGgpICUgUEFSQUdSQVBIUy5sZW5ndGg7XG4gICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QucmVtb3ZlKCdzY3JlZW4tdGl0bGUnKTtcbiAgICB0aGlzLmNlcnRPdmVybGF5RWwuY2xhc3NMaXN0LnJlbW92ZSgnb3ZlcmxheS12aXNpYmxlJyk7XG4gICAgdGhpcy5jZXJ0T3ZlcmxheUVsLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy50aXRsZU92ZXJsYXlFbC5jbGFzc0xpc3QucmVtb3ZlKCdvdmVybGF5LXZpc2libGUnKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkUGFyYWdyYXBoKGNsYW1wZWQsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUGFyYWdyYXBoKGluZGV4OiBudW1iZXIsIGFubm91bmNlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXJhZ3JhcGhJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IHBhcmEgPSB0aGlzLmdldEN1cnJlbnRQYXJhZ3JhcGgoKTtcbiAgICB0aGlzLnZhcmlhbnRzID0gcGFyYS5zZW50ZW5jZXMubWFwKChzKSA9PiBzLmluaXRpYWxWYXJpYW50KTtcbiAgICB0aGlzLmZsaXBzID0gMDtcbiAgICB0aGlzLmJvbnVzU2NvcmUgPSAwO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG5cbiAgICB0aGlzLnVuc3RhYmxlU3RhdGVzID0gW107XG4gICAgcGFyYS5zZW50ZW5jZXMuZm9yRWFjaCgocywgaWR4KSA9PiB7XG4gICAgICBpZiAocy51bnN0YWJsZVRlcm0gJiYgcy51bnN0YWJsZUludGVydmFsU2VjKSB7XG4gICAgICAgIHRoaXMudW5zdGFibGVTdGF0ZXMucHVzaCh7XG4gICAgICAgICAgbm9kZUluZGV4OiBpZHgsXG4gICAgICAgICAgdGltZXJTZWM6IDAsXG4gICAgICAgICAgaW50ZXJ2YWxTZWM6IHMudW5zdGFibGVJbnRlcnZhbFNlYyxcbiAgICAgICAgICB3YXJuaW5nU2VjOiAyLjIsXG4gICAgICAgICAgaXNXYXJuaW5nOiBmYWxzZSxcbiAgICAgICAgICBsYXN0RmxpcHBlZEF0U2VjOiAtMTAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy50b3BpY1Rlcm1FbC50ZXh0Q29udGVudCA9IHBhcmEudG9waWNEaXNwbGF5O1xuICAgIHRoaXMuZXZhbFN0YXRlID0gdGhpcy5ldmFsdWF0ZUNpcmN1aXQoKTtcbiAgICB0aGlzLnJlY29tcHV0ZVNjb3JlKCk7XG4gICAgdGhpcy5yZW5kZXJUYWJzKCk7XG4gICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICBpZiAoYW5ub3VuY2UpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZsaXAoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBMb2FkZWQ6ICR7cGFyYS50aXRsZX1gLCAnaW5mbycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVDaXJjdWl0KCk6IENpcmN1aXRFdmFsdWF0aW9uIHtcbiAgICBjb25zdCBwYXJhID0gdGhpcy5nZXRDdXJyZW50UGFyYWdyYXBoKCk7XG4gICAgY29uc3Qgbm9kZUxpbmtlZCA9IFtmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlXTtcbiAgICBjb25zdCBub2RlU3RhbGxlZCA9IFtmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlXTtcbiAgICBjb25zdCBicmlkZ2VBY3RpdmUgPSBbZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlXTtcbiAgICBjb25zdCBicmlkZ2VMb2NhbE1hdGNoID0gW2ZhbHNlLCBmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZV07XG5cbiAgICAvLyBMb2NhbCBtYXRjaGVzIGJldHdlZW4gYWRqYWNlbnQgc2VudGVuY2VzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIGNvbnN0IGN1cnJWYXIgPSBwYXJhLnNlbnRlbmNlc1tpXS52YXJpYW50c1t0aGlzLnZhcmlhbnRzW2ldXTtcbiAgICAgIGNvbnN0IG5leHRWYXIgPSBwYXJhLnNlbnRlbmNlc1tpICsgMV0udmFyaWFudHNbdGhpcy52YXJpYW50c1tpICsgMV1dO1xuICAgICAgYnJpZGdlTG9jYWxNYXRjaFtpXSA9IGN1cnJWYXIubmV3Q29uY2VwdCA9PT0gbmV4dFZhci5vbGRDb25jZXB0O1xuICAgIH1cblxuICAgIC8vIENvbnRpbnVvdXMgZmxvdyBmcm9tIFRvcGljIFNvdXJjZSAtPiBTMSAtPiBTMiAtPiAuLi4gLT4gUzZcbiAgICBsZXQgY29ubmVjdGVkQ291bnQgPSAwO1xuICAgIGxldCBmaXJzdFN0YWxsSW5kZXggPSAtMTtcblxuICAgIGNvbnN0IHMwVmFyID0gcGFyYS5zZW50ZW5jZXNbMF0udmFyaWFudHNbdGhpcy52YXJpYW50c1swXV07XG4gICAgaWYgKHMwVmFyLm9sZENvbmNlcHQgPT09IHBhcmEudG9waWNDb25jZXB0KSB7XG4gICAgICBub2RlTGlua2VkWzBdID0gdHJ1ZTtcbiAgICAgIGNvbm5lY3RlZENvdW50ID0gMTtcblxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgICAgaWYgKGJyaWRnZUxvY2FsTWF0Y2hbaV0pIHtcbiAgICAgICAgICBicmlkZ2VBY3RpdmVbaV0gPSB0cnVlO1xuICAgICAgICAgIG5vZGVMaW5rZWRbaSArIDFdID0gdHJ1ZTtcbiAgICAgICAgICBjb25uZWN0ZWRDb3VudCA9IGkgKyAyO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG5vZGVTdGFsbGVkW2kgKyAxXSA9IHRydWU7XG4gICAgICAgICAgZmlyc3RTdGFsbEluZGV4ID0gaSArIDE7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgbm9kZVN0YWxsZWRbMF0gPSB0cnVlO1xuICAgICAgZmlyc3RTdGFsbEluZGV4ID0gMDtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgbm9kZUxpbmtlZCxcbiAgICAgIG5vZGVTdGFsbGVkLFxuICAgICAgYnJpZGdlQWN0aXZlLFxuICAgICAgYnJpZGdlTG9jYWxNYXRjaCxcbiAgICAgIGNvbm5lY3RlZENvdW50LFxuICAgICAgaXNDb21wbGV0ZTogY29ubmVjdGVkQ291bnQgPT09IDYsXG4gICAgICBmaXJzdFN0YWxsSW5kZXgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlU2NvcmUoKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZSA9IHRoaXMuZXZhbFN0YXRlLmNvbm5lY3RlZENvdW50ICogMTUwO1xuICAgIGNvbnN0IGNvbXBsZXRpb25Cb251cyA9IHRoaXMuZXZhbFN0YXRlLmlzQ29tcGxldGUgPyA0MDAgOiAwO1xuICAgIGNvbnN0IGVmZmljaWVuY3lCb251cyA9IHRoaXMuZXZhbFN0YXRlLmlzQ29tcGxldGVcbiAgICAgID8gTWF0aC5tYXgoMCwgMzAwIC0gdGhpcy5mbGlwcyAqIDIwKVxuICAgICAgOiAwO1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCBiYXNlICsgY29tcGxldGlvbkJvbnVzICsgZWZmaWNpZW5jeUJvbnVzICsgdGhpcy5ib251c1Njb3JlKTtcbiAgfVxuXG4gIHB1YmxpYyBmbGlwU2VudGVuY2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChpbmRleCA8IDAgfHwgaW5kZXggPj0gNikgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zdGFydCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgcHJldkV2YWwgPSB0aGlzLmV2YWxTdGF0ZTtcbiAgICB0aGlzLnZhcmlhbnRzW2luZGV4XSA9IHRoaXMudmFyaWFudHNbaW5kZXhdID09PSAwID8gMSA6IDA7XG4gICAgdGhpcy5mbGlwcyArPSAxO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhpcyBub2RlIGlzIHVuc3RhYmxlIGFuZCBjdXJyZW50bHkgd2FybmluZyAtPiBzdGFiaWxpemUhXG4gICAgY29uc3QgdW5zdGFibGUgPSB0aGlzLnVuc3RhYmxlU3RhdGVzLmZpbmQoKHUpID0+IHUubm9kZUluZGV4ID09PSBpbmRleCk7XG4gICAgaWYgKHVuc3RhYmxlKSB7XG4gICAgICB1bnN0YWJsZS5sYXN0RmxpcHBlZEF0U2VjID0gdGhpcy5lbGFwc2VkU2VjO1xuICAgICAgaWYgKHVuc3RhYmxlLmlzV2FybmluZykge1xuICAgICAgICB1bnN0YWJsZS5pc1dhcm5pbmcgPSBmYWxzZTtcbiAgICAgICAgdW5zdGFibGUudGltZXJTZWMgPSAwO1xuICAgICAgICB0aGlzLmJvbnVzU2NvcmUgKz0gNTA7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVN0YWJpbGl6ZSgpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgUyR7aW5kZXggKyAxfSBVTlNUQUJMRSBURVJNIFNUQUJJTElaRUQgKzUwYCwgJ2luZm8nKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmV2YWxTdGF0ZSA9IHRoaXMuZXZhbHVhdGVDaXJjdWl0KCk7XG4gICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuXG4gICAgLy8gQXVkaW8gJiBwYXJ0aWNsZSBmZWVkYmFja1xuICAgIGlmICh0aGlzLmV2YWxTdGF0ZS5jb25uZWN0ZWRDb3VudCA+IHByZXZFdmFsLmNvbm5lY3RlZENvdW50KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCcmlkZ2VMb2NrKHRoaXMuZXZhbFN0YXRlLmNvbm5lY3RlZENvdW50IC0gMSk7XG4gICAgICBjb25zdCBwb3J0RWwgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGBbZGF0YS1wb3J0PVwib3V0LSR7aW5kZXh9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHBvcnRFbCkge1xuICAgICAgICBjb25zdCByID0gcG9ydEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnNwYXduQnVyc3Qoci5sZWZ0ICsgci53aWR0aCAvIDIsIHIudG9wICsgci5oZWlnaHQgLyAyLCAnIzM4ZThmZicsIDE0KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuZXZhbFN0YXRlLm5vZGVTdGFsbGVkW2luZGV4XSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RmxpcCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3RhbGwoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBDdXJyZW50IHN0YWxsZWQgYXQgUyR7aW5kZXggKyAxfSBcdTIwMTQgbWF0Y2ggT2xkIGFuY2hvciB0byBwcmV2aW91cyBOZXcgcGF5bG9hZGAsICdzdGFsbCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlGbGlwKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJCb2FyZChpbmRleCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIGlmICh0aGlzLmV2YWxTdGF0ZS5pc0NvbXBsZXRlKSB7XG4gICAgICB0aGlzLmhhbmRsZVZpY3RvcnkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc29sdmVDdXJyZW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zdGFydCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHBhcmEgPSB0aGlzLmdldEN1cnJlbnRQYXJhZ3JhcGgoKTtcbiAgICB0aGlzLnZhcmlhbnRzID0gcGFyYS5zZW50ZW5jZXMubWFwKChzKSA9PiBzLmNvcnJlY3RWYXJpYW50KTtcbiAgICB0aGlzLmV2YWxTdGF0ZSA9IHRoaXMuZXZhbHVhdGVDaXJjdWl0KCk7XG4gICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIGlmICh0aGlzLmV2YWxTdGF0ZS5pc0NvbXBsZXRlKSB7XG4gICAgICB0aGlzLmhhbmRsZVZpY3RvcnkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGNvbnN0IHBhcmEgPSB0aGlzLmdldEN1cnJlbnRQYXJhZ3JhcGgoKTtcblxuICAgIC8vIENsZWFyIGFsbCBnbGl0Y2ggd2FybmluZ3NcbiAgICBmb3IgKGNvbnN0IHUgb2YgdGhpcy51bnN0YWJsZVN0YXRlcykge1xuICAgICAgdS5pc1dhcm5pbmcgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGVyc2lzdGVudCByZWNvcmRzXG4gICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIGlmICghdGhpcy5zYXZlLmNvbXBsZXRlZElkcy5pbmNsdWRlcyhwYXJhLmlkKSkge1xuICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZElkcy5wdXNoKHBhcmEuaWQpO1xuICAgIH1cbiAgICB0aGlzLnNhdmUubGFzdFBhcmFncmFwaEluZGV4ID0gdGhpcy5wYXJhZ3JhcGhJbmRleDtcbiAgICB2b2lkIHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgdGhpcy5zYXZlKTtcblxuICAgIHRoaXMucmVuZGVyVGFicygpO1xuICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgICB0aGlzLmNhbnZhc1JlbmRlcmVyLnNwYXduQ2VsZWJyYXRpb24oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDZXJ0aWZpY2F0ZVByaW50KCk7XG5cbiAgICAvLyBQb3B1bGF0ZSBnbG93aW5nIEFjYWRlbWljIENlcnRpZmljYXRlXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlcnQtdG9waWMnKSEudGV4dENvbnRlbnQgPSBgJHtwYXJhLnRpdGxlfSAoJHtwYXJhLmRpc2NpcGxpbmV9KWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlcnQtY29oZXNpb24nKSEudGV4dENvbnRlbnQgPSAnMTAwJSc7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlcnQtZmxpcHMnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5mbGlwcyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlcnQtdGltZScpIS50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KDEsIE1hdGgucm91bmQodGhpcy5lbGFwc2VkU2VjKSl9c2A7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlcnQtc2NvcmUnKSEudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG5cbiAgICBjb25zdCBhc3NlbWJsZWQgPSBwYXJhLnNlbnRlbmNlc1xuICAgICAgLm1hcCgocykgPT4gcy52YXJpYW50c1tzLmNvcnJlY3RWYXJpYW50XS5zZWdtZW50cy5tYXAoKHNlZykgPT4gc2VnLnRleHQpLmpvaW4oJycpKVxuICAgICAgLmpvaW4oJyAnKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2VydC1wcmV2aWV3JykhLnRleHRDb250ZW50ID0gYXNzZW1ibGVkO1xuXG4gICAgLy8gU2hvdyAmIHRyaWdnZXIgdGhlcm1hbCBwcmludG91dCBhbmltYXRpb25cbiAgICB0aGlzLmNlcnRPdmVybGF5RWwuaGlkZGVuID0gZmFsc2U7XG4gICAgdGhpcy5jZXJ0UGFwZXJFbC5jbGFzc0xpc3QucmVtb3ZlKCdwcmludGluZycpO1xuICAgIHZvaWQgdGhpcy5jZXJ0UGFwZXJFbC5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmNlcnRQYXBlckVsLmNsYXNzTGlzdC5hZGQoJ3ByaW50aW5nJyk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHtcbiAgICAgIHRoaXMuY2VydE92ZXJsYXlFbC5jbGFzc0xpc3QuYWRkKCdvdmVybGF5LXZpc2libGUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnd2FybicgfCAnc3RhbGwnKTogdm9pZCB7XG4gICAgdGhpcy5pbnN0VGV4dEVsLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuaW5zdEJhckVsLmNsYXNzTGlzdC5yZW1vdmUoJ3RvbmUtd2FybicsICd0b25lLXN0YWxsJyk7XG4gICAgaWYgKHRvbmUgPT09ICd3YXJuJykgdGhpcy5pbnN0QmFyRWwuY2xhc3NMaXN0LmFkZCgndG9uZS13YXJuJyk7XG4gICAgaWYgKHRvbmUgPT09ICdzdGFsbCcpIHRoaXMuaW5zdEJhckVsLmNsYXNzTGlzdC5hZGQoJ3RvbmUtc3RhbGwnKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB0b25lID09PSAnaW5mbycgPyAyLjIgOiAyLjg7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRhYnMoKTogdm9pZCB7XG4gICAgdGhpcy50YWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgUEFSQUdSQVBIUy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncGFyYS10YWInO1xuICAgICAgaWYgKGlkeCA9PT0gdGhpcy5wYXJhZ3JhcGhJbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgaWYgKHRoaXMuc2F2ZS5jb21wbGV0ZWRJZHMuaW5jbHVkZXMocC5pZCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb21wbGV0ZWQnKTtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IHAuc2hvcnRUaXRsZTtcbiAgICAgIGJ0bi5zZXRBdHRyaWJ1dGUoJ3JvbGUnLCAndGFiJyk7XG4gICAgICBidG4uc2V0QXR0cmlidXRlKCdhcmlhLXNlbGVjdGVkJywgU3RyaW5nKGlkeCA9PT0gdGhpcy5wYXJhZ3JhcGhJbmRleCkpO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0UGFyYWdyYXBoKGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJvYXJkKGZsaXBwZWRJbmRleCA9IC0xKTogdm9pZCB7XG4gICAgY29uc3QgcGFyYSA9IHRoaXMuZ2V0Q3VycmVudFBhcmFncmFwaCgpO1xuICAgIHRoaXMuZ3JpZEVsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgcGFyYS5zZW50ZW5jZXMuZm9yRWFjaCgoc2VudCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB2YXJpYW50ID0gc2VudC52YXJpYW50c1t0aGlzLnZhcmlhbnRzW2lkeF1dO1xuICAgICAgY29uc3QgaXNMaW5rZWQgPSB0aGlzLmV2YWxTdGF0ZS5ub2RlTGlua2VkW2lkeF07XG4gICAgICBjb25zdCBpc1N0YWxsZWQgPSB0aGlzLmV2YWxTdGF0ZS5ub2RlU3RhbGxlZFtpZHhdO1xuICAgICAgY29uc3QgdW5zdGFibGUgPSB0aGlzLnVuc3RhYmxlU3RhdGVzLmZpbmQoKHUpID0+IHUubm9kZUluZGV4ID09PSBpZHgpO1xuICAgICAgY29uc3QgaXNHbGl0Y2hpbmcgPSBCb29sZWFuKHVuc3RhYmxlICYmIHVuc3RhYmxlLmlzV2FybmluZyAmJiAhdGhpcy5ldmFsU3RhdGUuaXNDb21wbGV0ZSk7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3NlbnRlbmNlLW5vZGUnO1xuICAgICAgY2FyZC5zZXRBdHRyaWJ1dGUoJ3JvbGUnLCAnbGlzdGl0ZW0nKTtcbiAgICAgIGNhcmQuc2V0QXR0cmlidXRlKCd0YWJpbmRleCcsICcwJyk7XG4gICAgICBjYXJkLmRhdGFzZXQubm9kZUluZGV4ID0gU3RyaW5nKGlkeCk7XG5cbiAgICAgIGlmICh0aGlzLmV2YWxTdGF0ZS5pc0NvbXBsZXRlKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc3RhdGUtY29tcGxldGUnKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNMaW5rZWQpIHtcbiAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdzdGF0ZS1saW5rZWQnKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNTdGFsbGVkKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc3RhdGUtc3RhbGxlZCcpO1xuICAgICAgfVxuICAgICAgaWYgKGlzR2xpdGNoaW5nKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc3RhdGUtZ2xpdGNoaW5nJyk7XG4gICAgICB9XG4gICAgICBpZiAoaWR4ID09PSBmbGlwcGVkSW5kZXgpIHtcbiAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdqdXN0LWZsaXBwZWQnKTtcbiAgICAgIH1cblxuICAgICAgLy8gTGVmdCBJbnB1dCBQb3J0IChPTEQpICYgUmlnaHQgT3V0cHV0IFBvcnQgKE5FVylcbiAgICAgIGNvbnN0IHBvcnRJbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHBvcnRJbi5jbGFzc05hbWUgPSAnbm9kZS1wb3J0IG5vZGUtcG9ydC1pbic7XG4gICAgICBwb3J0SW4uZGF0YXNldC5wb3J0ID0gYGluLSR7aWR4fWA7XG5cbiAgICAgIGNvbnN0IHBvcnRPdXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBwb3J0T3V0LmNsYXNzTmFtZSA9ICdub2RlLXBvcnQgbm9kZS1wb3J0LW91dCc7XG4gICAgICBwb3J0T3V0LmRhdGFzZXQucG9ydCA9IGBvdXQtJHtpZHh9YDtcblxuICAgICAgLy8gSGVhZGVyXG4gICAgICBjb25zdCBoZWFkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGhlYWRlci5jbGFzc05hbWUgPSAnbm9kZS1oZWFkZXInO1xuXG4gICAgICBjb25zdCBtZXRhID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBtZXRhLmNsYXNzTmFtZSA9ICdub2RlLW1ldGEnO1xuXG4gICAgICBjb25zdCBpZHhCYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGlkeEJhZGdlLmNsYXNzTmFtZSA9ICdub2RlLWluZGV4JztcbiAgICAgIGlkeEJhZGdlLnRleHRDb250ZW50ID0gYFMke3NlbnQuaWR9YDtcblxuICAgICAgY29uc3Qgdm9pY2VCYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHZvaWNlQmFkZ2UuY2xhc3NOYW1lID0gJ3ZvaWNlLXRhZyc7XG4gICAgICB2b2ljZUJhZGdlLnRleHRDb250ZW50ID0gdmFyaWFudC52b2ljZUxhYmVsO1xuXG4gICAgICBjb25zdCBzdGF0dXNUYWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBzdGF0dXNUYWcuY2xhc3NOYW1lID0gJ3N0YXR1cy10YWcnO1xuICAgICAgaWYgKGlzR2xpdGNoaW5nKSB7XG4gICAgICAgIHN0YXR1c1RhZy5jbGFzc0xpc3QuYWRkKCd0YWctZ2xpdGNoJyk7XG4gICAgICAgIHN0YXR1c1RhZy50ZXh0Q29udGVudCA9ICdbIV0gVU5TVEFCTEUnO1xuICAgICAgfSBlbHNlIGlmIChpc0xpbmtlZCkge1xuICAgICAgICBzdGF0dXNUYWcuY2xhc3NMaXN0LmFkZCgndGFnLWxpbmtlZCcpO1xuICAgICAgICBzdGF0dXNUYWcudGV4dENvbnRlbnQgPSAnTElOS0VEJztcbiAgICAgIH0gZWxzZSBpZiAoaXNTdGFsbGVkKSB7XG4gICAgICAgIHN0YXR1c1RhZy5jbGFzc0xpc3QuYWRkKCd0YWctc3RhbGxlZCcpO1xuICAgICAgICBzdGF0dXNUYWcudGV4dENvbnRlbnQgPSAnU1RBTExFRCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdGF0dXNUYWcuY2xhc3NMaXN0LmFkZCgndGFnLXdhaXRpbmcnKTtcbiAgICAgICAgc3RhdHVzVGFnLnRleHRDb250ZW50ID0gdW5zdGFibGUgPyAnVU5TVEFCTEUgTk9ERScgOiAnU1RBTkRCWSc7XG4gICAgICB9XG5cbiAgICAgIG1ldGEuYXBwZW5kKGlkeEJhZGdlLCB2b2ljZUJhZGdlLCBzdGF0dXNUYWcpO1xuXG4gICAgICBjb25zdCBmbGlwQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBmbGlwQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGZsaXBCdG4uY2xhc3NOYW1lID0gJ2ZsaXAtYnRuJztcbiAgICAgIGZsaXBCdG4udGV4dENvbnRlbnQgPSAnXHUyMUM0IEZMSVAnO1xuICAgICAgZmxpcEJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgRmxpcCBjbGF1c2Ugb3JkZXIgb2YgU2VudGVuY2UgJHtzZW50LmlkfWApO1xuICAgICAgZmxpcEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuZmxpcFNlbnRlbmNlKGlkeCk7XG4gICAgICB9KTtcblxuICAgICAgaGVhZGVyLmFwcGVuZChtZXRhLCBmbGlwQnRuKTtcblxuICAgICAgLy8gUHJvc2UgcGFyYWdyYXBoIHRleHRcbiAgICAgIGNvbnN0IHByb3NlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgncCcpO1xuICAgICAgcHJvc2UuY2xhc3NOYW1lID0gJ25vZGUtcHJvc2UnO1xuICAgICAgZm9yIChjb25zdCBzZWcgb2YgdmFyaWFudC5zZWdtZW50cykge1xuICAgICAgICBpZiAoIXNlZy5yb2xlKSB7XG4gICAgICAgICAgcHJvc2UuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoc2VnLnRleHQpKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICAgIHNwYW4uY2xhc3NOYW1lID0gc2VnLnJvbGUgPT09ICdvbGQnID8gJ3Rlcm0tb2xkJyA6ICd0ZXJtLW5ldyc7XG4gICAgICAgICAgaWYgKHNlZy51bnN0YWJsZSkge1xuICAgICAgICAgICAgc3Bhbi5jbGFzc0xpc3QuYWRkKCd0ZXJtLXVuc3RhYmxlJyk7XG4gICAgICAgICAgICBpZiAoaXNHbGl0Y2hpbmcpIHtcbiAgICAgICAgICAgICAgc3Bhbi5jbGFzc0xpc3QuYWRkKCdpcy1nbGl0Y2hpbmcnKTtcbiAgICAgICAgICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IGdsaXRjaGlmeVRleHQoc2VnLnRleHQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IHNlZy50ZXh0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzcGFuLnRleHRDb250ZW50ID0gc2VnLnRleHQ7XG4gICAgICAgICAgfVxuICAgICAgICAgIHByb3NlLmFwcGVuZENoaWxkKHNwYW4pO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEZvb3RlciBPbGQgLT4gTmV3IHNsb3QgYmFkZ2VzXG4gICAgICBjb25zdCBzbG90cyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2xvdHMuY2xhc3NOYW1lID0gJ25vZGUtc2xvdHMnO1xuXG4gICAgICBjb25zdCBvbGRDaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgb2xkQ2hpcC5jbGFzc05hbWUgPSAnc2xvdC1jaGlwIHNsb3Qtb2xkJztcbiAgICAgIG9sZENoaXAudGV4dENvbnRlbnQgPSBgT0xEOiAke3ZhcmlhbnQub2xkRGlzcGxheX1gO1xuXG4gICAgICBjb25zdCBhcnJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGFycm93LmNsYXNzTmFtZSA9ICdzbG90LWFycm93JztcbiAgICAgIGFycm93LnRleHRDb250ZW50ID0gJ1x1MjE5Mic7XG5cbiAgICAgIGNvbnN0IG5ld0NoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBuZXdDaGlwLmNsYXNzTmFtZSA9ICdzbG90LWNoaXAgc2xvdC1uZXcnO1xuICAgICAgbmV3Q2hpcC50ZXh0Q29udGVudCA9IGBORVc6ICR7dmFyaWFudC5uZXdEaXNwbGF5fWA7XG5cbiAgICAgIHNsb3RzLmFwcGVuZChvbGRDaGlwLCBhcnJvdywgbmV3Q2hpcCk7XG5cbiAgICAgIGNhcmQuYXBwZW5kKHBvcnRJbiwgcG9ydE91dCwgaGVhZGVyLCBwcm9zZSwgc2xvdHMpO1xuXG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmZsaXBTZW50ZW5jZShpZHgpO1xuICAgICAgfSk7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmZsaXBTZW50ZW5jZShpZHgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5ncmlkRWwuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEZsb3dFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuZXZhbFN0YXRlLmNvbm5lY3RlZENvdW50fSAvIDZgO1xuICAgIHRoaXMuaHVkRmxpcHNFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmZsaXBzKTtcbiAgICB0aGlzLmh1ZFNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5pbnN0QmFyRWwuY2xhc3NMaXN0LnJlbW92ZSgndG9uZS13YXJuJywgJ3RvbmUtc3RhbGwnKTtcbiAgICAgICAgdGhpcy5pbnN0VGV4dEVsLnRleHRDb250ZW50ID0gdGhpcy5kZWZhdWx0SW5zdHJ1Y3Rpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkICYmICF0aGlzLmV2YWxTdGF0ZS5pc0NvbXBsZXRlKSB7XG4gICAgICB0aGlzLmVsYXBzZWRTZWMgKz0gY2xhbXBlZER0O1xuICAgICAgdGhpcy5nbGl0Y2hWaXN1YWxUaWNrICs9IGNsYW1wZWREdDtcblxuICAgICAgbGV0IG5lZWRzQm9hcmRSZWZyZXNoID0gZmFsc2U7XG5cbiAgICAgIGZvciAoY29uc3QgdSBvZiB0aGlzLnVuc3RhYmxlU3RhdGVzKSB7XG4gICAgICAgIHUudGltZXJTZWMgKz0gY2xhbXBlZER0O1xuICAgICAgICBjb25zdCB0aW1lTGVmdCA9IHUuaW50ZXJ2YWxTZWMgLSB1LnRpbWVyU2VjO1xuXG4gICAgICAgIGlmICghdS5pc1dhcm5pbmcgJiYgdGltZUxlZnQgPD0gdS53YXJuaW5nU2VjICYmIHRpbWVMZWZ0ID4gMCkge1xuICAgICAgICAgIHUuaXNXYXJuaW5nID0gdHJ1ZTtcbiAgICAgICAgICBuZWVkc0JvYXJkUmVmcmVzaCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5R2xpdGNoKCk7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoYFx1MjZBMSBTJHt1Lm5vZGVJbmRleCArIDF9IGFjYWRlbWljIHRlcm0gZGVzdGFiaWxpemluZyFgLCAnd2FybicpO1xuICAgICAgICB9IGVsc2UgaWYgKHUudGltZXJTZWMgPj0gdS5pbnRlcnZhbFNlYykge1xuICAgICAgICAgIHUudGltZXJTZWMgPSAwO1xuICAgICAgICAgIHUuaXNXYXJuaW5nID0gZmFsc2U7XG5cbiAgICAgICAgICAvLyBGYWlyIGd1YXJkOiBkb24ndCBzaHVmZmxlIGEgbm9kZSB0aGUgcGxheWVyIGp1c3QgZmxpcHBlZCB3aXRoaW4gMi41c1xuICAgICAgICAgIGlmICh0aGlzLmVsYXBzZWRTZWMgLSB1Lmxhc3RGbGlwcGVkQXRTZWMgPj0gMi41KSB7XG4gICAgICAgICAgICB0aGlzLnZhcmlhbnRzW3Uubm9kZUluZGV4XSA9IHRoaXMudmFyaWFudHNbdS5ub2RlSW5kZXhdID09PSAwID8gMSA6IDA7XG4gICAgICAgICAgICB0aGlzLmV2YWxTdGF0ZSA9IHRoaXMuZXZhbHVhdGVDaXJjdWl0KCk7XG4gICAgICAgICAgICB0aGlzLnJlY29tcHV0ZVNjb3JlKCk7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHbGl0Y2goKTtcbiAgICAgICAgICAgIHRoaXMuc2hvd1RvYXN0KGBTJHt1Lm5vZGVJbmRleCArIDF9IHRlcm0gc2h1ZmZsZWQgXHUyMDE0IHJlLWFsaWduIGNsYXVzZSFgLCAnd2FybicpO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgICAgICAgIGlmICh0aGlzLmV2YWxTdGF0ZS5pc0NvbXBsZXRlKSB7XG4gICAgICAgICAgICAgIHRoaXMuaGFuZGxlVmljdG9yeSgpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIG5lZWRzQm9hcmRSZWZyZXNoID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQZXJpb2RpY2FsbHkgZmxpY2tlciBzY3JhbWJsZWQgY2hhcmFjdGVycyB3aGlsZSBhbnkgdW5zdGFibGUgdGVybSBpcyBpbiB3YXJuaW5nIHBoYXNlXG4gICAgICBpZiAodGhpcy5nbGl0Y2hWaXN1YWxUaWNrID49IDAuMTQpIHtcbiAgICAgICAgdGhpcy5nbGl0Y2hWaXN1YWxUaWNrID0gMDtcbiAgICAgICAgaWYgKHRoaXMudW5zdGFibGVTdGF0ZXMuc29tZSgodSkgPT4gdS5pc1dhcm5pbmcpKSB7XG4gICAgICAgICAgbmVlZHNCb2FyZFJlZnJlc2ggPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChuZWVkc0JvYXJkUmVmcmVzaCkge1xuICAgICAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jYW52YXNSZW5kZXJlci51cGRhdGVBbmRSZW5kZXIoY2xhbXBlZER0LCB0aGlzLmV2YWxTdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93TXM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKG5vd01zIC0gdGhpcy5sYXN0RnJhbWVNcykgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBub3dNcztcbiAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwdWJsaWMgZ2V0UHVibGljU3RhdGUoKTogR2FtZVB1YmxpY1N0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGFyYWdyYXBoSW5kZXg6IHRoaXMucGFyYWdyYXBoSW5kZXgsXG4gICAgICBwYXJhZ3JhcGhUaXRsZTogdGhpcy5nZXRDdXJyZW50UGFyYWdyYXBoKCkudGl0bGUsXG4gICAgICBjb25uZWN0ZWRDb3VudDogdGhpcy5ldmFsU3RhdGUuY29ubmVjdGVkQ291bnQsXG4gICAgICBmbGlwczogdGhpcy5mbGlwcyxcbiAgICAgIGVsYXBzZWRTZWM6IE1hdGgucm91bmQodGhpcy5lbGFwc2VkU2VjICogMTAwKSAvIDEwMCxcbiAgICAgIGlzQ29tcGxldGU6IHRoaXMuZXZhbFN0YXRlLmlzQ29tcGxldGUsXG4gICAgICBmaXJzdFN0YWxsSW5kZXg6IHRoaXMuZXZhbFN0YXRlLmZpcnN0U3RhbGxJbmRleCxcbiAgICAgIHZhcmlhbnRzOiBbLi4udGhpcy52YXJpYW50c10sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogdGhpcy5ldmFsU3RhdGUuY29ubmVjdGVkQ291bnQsXG4gICAgICAgIHk6IHRoaXMucGFyYWdyYXBoSW5kZXgsXG4gICAgICAgIGNvbm5lY3RlZENvdW50OiB0aGlzLmV2YWxTdGF0ZS5jb25uZWN0ZWRDb3VudCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGVIYW5kbGUoKTogR2FtZUhhbmRsZSB7XG4gICAgY29uc3QgZ2FtZVJlZiA9IHRoaXM7XG4gICAgcmV0dXJuIHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIGdhbWVSZWYuZ2V0UHVibGljU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0KCksXG4gICAgICBmbGlwU2VudGVuY2U6IChpZHg6IG51bWJlcikgPT4gdGhpcy5mbGlwU2VudGVuY2UoaWR4KSxcbiAgICAgIHNlbGVjdFBhcmFncmFwaDogKGlkeDogbnVtYmVyKSA9PiB0aGlzLnNlbGVjdFBhcmFncmFwaChpZHgpLFxuICAgICAgc29sdmVDdXJyZW50OiAoKSA9PiB0aGlzLnNvbHZlQ3VycmVudCgpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUHJvc2VGbG93R2FtZSB9IGZyb20gJy4vZ2FtZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG4gIGNvbnN0IGdhbWUgPSBuZXcgUHJvc2VGbG93R2FtZSgpO1xuICB3aW5kb3cuZ2FtZSA9IGdhbWUuY3JlYXRlSGFuZGxlKCk7XG4gIGF3YWl0IGdhbWUuaW5pdCgpO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFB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
