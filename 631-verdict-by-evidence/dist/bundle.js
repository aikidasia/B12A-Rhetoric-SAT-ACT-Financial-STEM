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
  var TRACKS = {
    bgm: "assets/audio/courtroom_bgm.mp3",
    paper_flip: "assets/audio/paper_flip.wav",
    scale_tick: "assets/audio/scale_tick.wav",
    quote_lock: "assets/audio/quote_lock.wav",
    gavel_slam: "assets/audio/gavel_slam.wav",
    case_closed: "assets/audio/case_closed.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var CourtroomAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.72,
        muteStorageKey: "verdict_by_evidence_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.loaded) {
        void this.preload().then(() => {
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.mgr.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
          }
        });
        return;
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.78,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/canvasDesk.ts
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  }
  var CourtroomCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    paused = false;
    bgImg = null;
    gavelImg = null;
    sealImg = null;
    motes = [];
    particles = [];
    shakeTime = 0;
    shakeIntensity = 0;
    gavel = {
      active: false,
      elapsed: 0,
      duration: 1.25,
      impactFired: false
    };
    resizeHandler;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.initMotes();
      this.resizeHandler = () => this.resize();
      window.addEventListener("resize", this.resizeHandler);
      this.resize();
      void this.loadAssets();
    }
    async loadAssets() {
      const [bg, gavel, seal] = await Promise.allSettled([
        loadImage("assets/backgrounds/courtroom_desk.png"),
        loadImage("assets/sprites/gavel.png"),
        loadImage("assets/sprites/verdict_seal.png")
      ]);
      if (bg.status === "fulfilled") this.bgImg = bg.value;
      if (gavel.status === "fulfilled") this.gavelImg = gavel.value;
      if (seal.status === "fulfilled") this.sealImg = seal.value;
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          alpha: 0.14 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || window.innerWidth));
      const h = Math.max(240, Math.round(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setPaused(p) {
      this.paused = p;
    }
    isGavelAnimating() {
      return this.gavel.active;
    }
    triggerGavelSlam(onImpact, onComplete) {
      this.gavel = {
        active: true,
        elapsed: 0,
        duration: 1.25,
        impactFired: false,
        onImpact,
        onComplete
      };
      this.particles = [];
    }
    spawnImpactBurst(cx, cy) {
      const colors = ["#f5d27a", "#d8a645", "#fff0c2", "#c83e48"];
      for (let i = 0; i < 36; i++) {
        const angle = Math.PI * 2 * i / 36 + (Math.random() - 0.5) * 0.16;
        const speed = 95 + Math.random() * 220;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 4.5,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          color: colors[i % colors.length]
        });
      }
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      for (const m of this.motes) {
        m.x += m.vx * clampedDt;
        m.y += m.vy * clampedDt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - clampedDt);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.92;
        p.vy *= 0.92;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
      if (this.gavel.active) {
        this.gavel.elapsed += clampedDt;
        const impactAt = 0.36;
        if (!this.gavel.impactFired && this.gavel.elapsed >= impactAt) {
          this.gavel.impactFired = true;
          this.shakeTime = 0.32;
          this.shakeIntensity = 9;
          this.spawnImpactBurst(this.width * 0.5, this.height * 0.5);
          this.gavel.onImpact?.();
        }
        if (this.gavel.elapsed >= this.gavel.duration) {
          this.gavel.active = false;
          const cb = this.gavel.onComplete;
          this.gavel.onComplete = void 0;
          cb?.();
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      if (this.shakeTime > 0) {
        const mag = this.shakeTime / 0.32 * this.shakeIntensity;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }
      if (this.bgImg && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let offsetX = 0;
        let offsetY = 0;
        if (viewAspect > imgAspect) {
          drawW = w;
          drawH = w / imgAspect;
          offsetY = (h - drawH) * 0.5;
        } else {
          drawH = h;
          drawW = h * imgAspect;
          offsetX = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
      } else {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
        grad.addColorStop(0, "#3a2417");
        grad.addColorStop(1, "#1c100a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const pulse = 0.08 + Math.sin(this.time * 1.4) * 0.025;
      const lampLeft = ctx.createRadialGradient(w * 0.08, h * 0.08, 10, w * 0.08, h * 0.08, w * 0.38);
      lampLeft.addColorStop(0, `rgba(255, 214, 132, ${pulse})`);
      lampLeft.addColorStop(1, "rgba(255, 214, 132, 0)");
      ctx.fillStyle = lampLeft;
      ctx.fillRect(0, 0, w, h);
      const lampRight = ctx.createRadialGradient(w * 0.92, h * 0.08, 10, w * 0.92, h * 0.08, w * 0.38);
      lampRight.addColorStop(0, `rgba(255, 214, 132, ${pulse})`);
      lampRight.addColorStop(1, "rgba(255, 214, 132, 0)");
      ctx.fillStyle = lampRight;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.motes) {
        const a = m.alpha * (0.65 + 0.35 * Math.sin(this.time * 1.8 + m.phase));
        ctx.fillStyle = `rgba(248, 223, 165, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.gavel.active) {
        this.renderGavelOverlay(ctx, w, h);
      }
      ctx.restore();
    }
    renderGavelOverlay(ctx, w, h) {
      const t = this.gavel.elapsed;
      const impactAt = 0.36;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const veilAlpha = Math.min(0.68, t * 2.4) * (t > 1.05 ? Math.max(0, 1 - (t - 1.05) / 0.2) : 1);
      ctx.fillStyle = `rgba(10, 16, 28, ${veilAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      if (t >= impactAt) {
        const post = t - impactAt;
        const popScale = post < 0.14 ? 1.38 - post / 0.14 * 0.38 : 1;
        const sealSize = Math.min(w, h) * 0.42 * popScale;
        if (post < 0.55) {
          const ringProg = post / 0.55;
          ctx.strokeStyle = `rgba(245, 210, 122, ${(1 - ringProg) * 0.85})`;
          ctx.lineWidth = 6 * (1 - ringProg);
          ctx.beginPath();
          ctx.arc(cx, cy, sealSize * 0.45 + ringProg * Math.min(w, h) * 0.28, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (this.sealImg && this.sealImg.naturalWidth > 0) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.08);
          ctx.drawImage(this.sealImg, -sealSize * 0.5, -sealSize * 0.5, sealSize, sealSize);
          ctx.restore();
        }
        ctx.save();
        ctx.font = `700 ${Math.max(20, Math.round(Math.min(w, h) * 0.048))}px "Spectral", Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = "#f8e6bd";
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 10;
        ctx.fillText("VERDICT RECORDED", cx, cy + sealSize * 0.58 + 18);
        ctx.restore();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (this.gavelImg && this.gavelImg.naturalWidth > 0) {
        const gavelSize = Math.min(w, h) * 0.44;
        let rot = 0;
        let offsetY = 0;
        let alpha = 1;
        if (t < 0.18) {
          const p = t / 0.18;
          rot = -0.55 * p;
          offsetY = -44 * p;
        } else if (t < impactAt) {
          const p = (t - 0.18) / (impactAt - 0.18);
          const ease = p * p * p;
          rot = -0.55 + ease * 0.92;
          offsetY = -44 + ease * 58;
        } else if (t < 0.78) {
          const p = (t - impactAt) / 0.42;
          rot = 0.37 - Math.sin(p * Math.PI) * 0.14;
          offsetY = 14 - Math.sin(p * Math.PI) * 16;
        } else {
          const p = (t - 0.78) / 0.47;
          rot = 0.28 - p * 0.22;
          offsetY = -p * 30;
          alpha = Math.max(0, 1 - p * 1.4);
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx + gavelSize * 0.34, cy - gavelSize * 0.08 + offsetY);
        ctx.rotate(rot);
        ctx.drawImage(this.gavelImg, -gavelSize * 0.65, -gavelSize * 0.55, gavelSize, gavelSize);
        ctx.restore();
      }
    }
    dispose() {
      window.removeEventListener("resize", this.resizeHandler);
    }
  };
  var BalanceScaleRenderer = class {
    currentAngle = 0;
    // radians: negative = A heavier (left down), positive = B heavier (right down)
    velocity = 0;
    targetAngle = 0;
    setScores(scoreA, scoreB) {
      const diff = scoreB - scoreA;
      const clamped = Math.max(-10, Math.min(10, diff));
      this.targetAngle = clamped / 10 * 0.28;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      const stiffness = 68;
      const damping = 9.5;
      const force = (this.targetAngle - this.currentAngle) * stiffness;
      this.velocity += force * clampedDt;
      this.velocity *= Math.exp(-damping * clampedDt);
      this.currentAngle += this.velocity * clampedDt;
    }
    drawTo(canvas, scoreA, scoreB) {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(220, Math.round(rect.width || 360));
      const h = Math.max(110, Math.round(rect.height || 135));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const baseBottom = h - 10;
      const pivotY = 28;
      const beamHalf = Math.min(w * 0.34, 132);
      const brassGrad = ctx.createLinearGradient(cx - 38, pivotY, cx + 38, baseBottom);
      brassGrad.addColorStop(0, "#f3d484");
      brassGrad.addColorStop(0.5, "#c7963d");
      brassGrad.addColorStop(1, "#7a571c");
      ctx.fillStyle = brassGrad;
      ctx.beginPath();
      ctx.roundRect(cx - 34, baseBottom - 10, 68, 10, 4);
      ctx.fill();
      ctx.fillRect(cx - 5, pivotY + 4, 10, baseBottom - pivotY - 12);
      ctx.beginPath();
      ctx.arc(cx, pivotY - 4, 7, 0, Math.PI * 2);
      ctx.fill();
      const angle = this.currentAngle;
      const leftX = cx - Math.cos(angle) * beamHalf;
      const leftY = pivotY - Math.sin(angle) * beamHalf;
      const rightX = cx + Math.cos(angle) * beamHalf;
      const rightY = pivotY + Math.sin(angle) * beamHalf;
      ctx.strokeStyle = "#e7c16a";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(leftX, leftY);
      ctx.lineTo(rightX, rightY);
      ctx.stroke();
      ctx.fillStyle = "#fff0c2";
      ctx.beginPath();
      ctx.arc(cx, pivotY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      const chainLen = Math.min(46, h * 0.34);
      const drawPan = (px, py, label, score, accent) => {
        const panY = py + chainLen;
        ctx.strokeStyle = "rgba(232, 198, 118, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 22, panY);
        ctx.moveTo(px, py);
        ctx.lineTo(px + 22, panY);
        ctx.stroke();
        ctx.fillStyle = "#d4a64a";
        ctx.beginPath();
        ctx.moveTo(px - 26, panY);
        ctx.quadraticCurveTo(px, panY + 18, px + 26, panY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#f8df9c";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(px - 22, panY - 22, 44, 20, 6);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = '700 12px "Spectral", Georgia, serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${label}: ${score}`, px, panY - 12);
      };
      drawPan(leftX, leftY, "A", scoreA, scoreA > scoreB ? "#1f7a53" : "#2c4669");
      drawPan(rightX, rightY, "B", scoreB, scoreB > scoreA ? "#1f7a53" : "#2c4669");
    }
  };

  // src/cases.ts
  var CASES = [
    {
      id: "plastic-bag-ban",
      caseNumber: 1,
      docketNumber: "DOCKET #2026-01",
      title: "Municipal Plastic Bag Ban",
      topicTag: "Civic Sanitation & Commerce",
      promptSummary: "Weigh both briefs on whether the city should phase out single-use plastic checkout bags in favor of reusable bags and a five-cent paper alternative.",
      passageA: {
        id: "A",
        authorTitle: "Brief A \u2014 Civic Environmental Policy Council",
        stanceLabel: "Supports Phase-Out",
        headline: "Measurable Relief for Waterways and Taxpayers",
        paragraphs: [
          {
            before: "Single-use plastic bags impose a recurring municipal cleanup cost that taxpayers rarely see on a grocery receipt. ",
            quoteId: "c1-a1",
            after: " Removing lightweight film bags from checkout lanes directly targets the single largest source of clogged catch basins."
          },
          {
            before: "Critics often warn that merchants cannot absorb the switch to paper or reusable alternatives. However, ",
            quoteId: "c1-a2",
            after: " Many regional grocers offset that minor difference within two quarters by ordering fewer plastic bundles."
          },
          {
            before: "Equitable rollout matters just as much as environmental impact. ",
            quoteId: "c1-a3",
            after: " A phased six-month timeline gives both residents and independent corner stores ample time to adjust."
          }
        ]
      },
      passageB: {
        id: "B",
        authorTitle: "Brief B \u2014 Citizens Against Checkout Mandates",
        stanceLabel: "Opposes Phase-Out",
        headline: "An Unnecessary Burden on Working Families",
        paragraphs: [
          {
            before: "City hall loves passing symbolic rules while ignoring how ordinary people actually shop. ",
            quoteId: "c1-b1",
            after: " Lawmakers should listen to neighborhood residents instead of lecturing them about what belongs in their trunk."
          },
          {
            before: "Local business owners are already worried about what happens the moment this ordinance takes effect. ",
            quoteId: "c1-b2",
            after: " Forcing shoppers to remember cloth totes on every errand is simply unrealistic for busy parents."
          },
          {
            before: "Worse still, banning one everyday item sets a dangerous precedent for municipal overreach. ",
            quoteId: "c1-b3",
            after: " The council should drop this mandate immediately before retail foot traffic disappears."
          }
        ]
      },
      quotes: [
        {
          id: "c1-a1",
          passage: "A",
          text: "A three-year audit across 14 mid-sized cities found that bag ordinances reduced storm-drain plastic litter by 62% and cut drainage-clearing costs by $180,000 annually.",
          category: "strong_evidence",
          idealSlots: ["strongest_evidence", "comparative_point"],
          explanation: "Provides verifiable multi-city, multi-year empirical audit data with specific percentages and dollar savings."
        },
        {
          id: "c1-a2",
          passage: "A",
          text: "a 2024 Retail Economics Institute study measured the net packaging shift at just $0.04 per checkout transaction.",
          category: "strong_evidence",
          idealSlots: ["strongest_evidence", "comparative_point"],
          explanation: "Directly addresses the economic counterargument with a cited, quantified cost study."
        },
        {
          id: "c1-a3",
          passage: "A",
          text: "Under the draft ordinance, households enrolled in SNAP or WIC receive six free reusable totes and are fully exempt from the five-cent paper bag fee.",
          category: "strong_evidence",
          idealSlots: ["comparative_point", "strongest_evidence"],
          explanation: "Demonstrates sound policy reasoning by citing concrete statutory protections for low-income families."
        },
        {
          id: "c1-b1",
          passage: "B",
          text: "This ordinance is clearly pushed by out-of-touch activists who never carry groceries for a family of four.",
          category: "fallacy",
          fallacyName: "Ad Hominem",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: "Ad Hominem fallacy: attacks the supposed character and lifestyle of policy supporters instead of refuting their evidence."
        },
        {
          id: "c1-b2",
          passage: "B",
          text: "My cousin who manages a deli on Fourth Street says half his customers forgot their reusable bags last Tuesday and left annoyed.",
          category: "weak_anecdote",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: "Weak anecdotal evidence: relies on a single relative\u2019s informal observation from one day rather than representative data."
        },
        {
          id: "c1-b3",
          passage: "B",
          text: "If the city bans plastic bags today, next year they will outlaw cardboard delivery boxes and paper coffee cups altogether.",
          category: "fallacy",
          fallacyName: "Slippery Slope",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: "Slippery Slope fallacy: predicts an extreme chain of future bans without offering any evidence that one ordinance leads to the others."
        }
      ],
      winner: "A",
      expertScores: {
        A: { evidence: 5, logic: 5, fallacy: 5 },
        B: { evidence: 1, logic: 2, fallacy: 1 }
      },
      expertSummary: "Brief A is substantially better supported because every major claim rests on verifiable multi-city audits, quantified cost studies, and concrete statutory provisions.",
      winnerRationale: "Brief A cites a 14-city three-year sanitation audit (62% litter drop, $180,000 savings), counters retail cost concerns with a $0.04/transaction study, and directly mitigates equity concerns via SNAP/WIC exemptions.",
      loserWeakness: 'Brief B supplies zero verifiable data, leaning instead on a single deli anecdote, an Ad Hominem attack ("out-of-touch activists"), and a Slippery Slope warning about banning cardboard boxes.'
    },
    {
      id: "remote-work-city-staff",
      caseNumber: 2,
      docketNumber: "DOCKET #2026-02",
      title: "Remote Work Mandates for City Staff",
      topicTag: "Municipal Operations & Budget",
      promptSummary: "Evaluate which brief better supports its position on whether non-public-facing municipal employees should remain eligible for structured hybrid remote work.",
      passageA: {
        id: "A",
        authorTitle: "Brief A \u2014 Committee for Full In-Person Governance",
        stanceLabel: "Opposes Remote Work",
        headline: "Empty Desks Mean Broken Public Service",
        paragraphs: [
          {
            before: "Taxpayers fund civic buildings because government works best when every employee is physically visible under one roof. ",
            quoteId: "c2-a1",
            after: " You cannot build civic accountability over a webcam from someone\u2019s kitchen table."
          },
          {
            before: "Residents are already feeling the consequences of relaxed attendance rules. ",
            quoteId: "c2-a2",
            after: " That alone proves that remote schedules are causing widespread neglect across every city agency."
          },
          {
            before: "The council faces a stark choice about the future of our municipality. ",
            quoteId: "c2-a3",
            after: " Ending remote work across all departments is the only responsible path forward."
          }
        ]
      },
      passageB: {
        id: "B",
        authorTitle: "Brief B \u2014 Municipal Efficiency & Workforce Taskforce",
        stanceLabel: "Supports Structured Hybrid",
        headline: "Data-Driven Flexibility Strengthens City Delivery",
        paragraphs: [
          {
            before: "Rather than guessing whether hybrid schedules help or hinder city services, the council can review two full years of operational metrics. ",
            quoteId: "c2-b1",
            after: " Measurable output\u2014not chair time\u2014should anchor public-sector management."
          },
          {
            before: "Fiscal discipline also favors retaining structured remote work for back-office analysts and clerks. ",
            quoteId: "c2-b2",
            after: " Those recurring savings were redirected to road repairs and extended library hours."
          },
          {
            before: "Supporters of in-person service rightly emphasize walk-in access for residents. ",
            quoteId: "c2-b3",
            after: " Separating front-desk coverage from back-office processing preserves accessibility while capturing efficiency gains."
          }
        ]
      },
      quotes: [
        {
          id: "c2-a1",
          passage: "A",
          text: "For over a century, city clerks worked five days a week at City Hall, and what worked for our grandparents should remain the rule today.",
          category: "fallacy",
          fallacyName: "Appeal to Tradition",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: "Appeal to Tradition fallacy: assumes a policy is superior solely because it has been done that way historically, ignoring modern data."
        },
        {
          id: "c2-a2",
          passage: "A",
          text: "Last month, two permit emails in the zoning office went unanswered for four days while staff were working from home.",
          category: "weak_anecdote",
          fallacyName: "Hasty Generalization",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: 'Hasty Generalization / Weak Anecdote: extrapolates two delayed emails in one office into "widespread neglect across every city agency."'
        },
        {
          id: "c2-a3",
          passage: "A",
          text: "Either every municipal worker reports to City Hall five days a week, or public trust in local government will collapse completely.",
          category: "fallacy",
          fallacyName: "False Dilemma",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: "False Dilemma fallacy: presents only two extreme outcomes while ignoring balanced middle-ground options like structured hybrid schedules."
        },
        {
          id: "c2-b1",
          passage: "B",
          text: "A 24-month productivity audit of 1,200 clerical staff showed that hybrid teams processed building permits 11% faster and logged 18% fewer sick days.",
          category: "strong_evidence",
          idealSlots: ["strongest_evidence", "comparative_point"],
          explanation: "Strong verifiable evidence: cites a large-scale (1,200-worker), 24-month municipal audit with concrete performance metrics."
        },
        {
          id: "c2-b2",
          passage: "B",
          text: "According to the City Comptroller\u2019s audited ledger, consolidating leased annex space saved $1.4 million per year in rent and utilities.",
          category: "strong_evidence",
          idealSlots: ["strongest_evidence", "comparative_point"],
          explanation: "Verifiable fiscal evidence from an authoritative independent office (the City Comptroller\u2019s audited ledger)."
        },
        {
          id: "c2-b3",
          passage: "B",
          text: "The hybrid policy requires 100% in-person staffing at all public-facing service counters Monday through Friday while limiting remote days to back-office roles.",
          category: "strong_evidence",
          idealSlots: ["comparative_point", "strongest_evidence"],
          explanation: "Directly addresses the opposing concern about walk-in resident access with a specific operational safeguard."
        }
      ],
      winner: "B",
      expertScores: {
        A: { evidence: 1, logic: 1, fallacy: 1 },
        B: { evidence: 5, logic: 5, fallacy: 5 }
      },
      expertSummary: "Brief B is far better supported, grounding its hybrid-work case in a 24-month workforce audit, Comptroller-verified savings, and clear front-desk service guarantees.",
      winnerRationale: "Brief B backs its claim with a 1,200-employee productivity audit (+11% permit speed), $1.4M in Comptroller-audited lease savings, and explicitly refutes service concerns by mandating full front-desk staffing.",
      loserWeakness: 'Brief A offers no system-wide data, relying on an Appeal to Tradition ("worked for our grandparents"), a Hasty Generalization from two delayed emails, and a False Dilemma ("either 5 days in-office or trust collapses").'
    },
    {
      id: "year-round-schooling",
      caseNumber: 3,
      docketNumber: "DOCKET #2026-03",
      title: "Year-Round Schooling Pilot",
      topicTag: "Public Education Policy",
      promptSummary: "Determine which brief presents stronger evidence and sounder logic regarding a balanced-calendar pilot (shorter summer break paired with regular two-week intersessions).",
      passageA: {
        id: "A",
        authorTitle: "Brief A \u2014 State Education Research Consortium",
        stanceLabel: "Supports Balanced Calendar",
        headline: "Shorter Gaps Protect Learning Gains",
        paragraphs: [
          {
            before: "Long ten-week summer breaks create measurable academic regression, especially in early literacy. ",
            quoteId: "c3-a1",
            after: " Distributing the same 180 instructional days across four quarters keeps foundational skills active."
          },
          {
            before: "District trustees rightly ask whether running buildings in July will strain utility budgets. ",
            quoteId: "c3-a2",
            after: " Careful scheduling prevents the calendar shift from becoming an unfunded mandate."
          },
          {
            before: "Staff burnout is another factor that directly affects classroom quality. ",
            quoteId: "c3-a3",
            after: " Piloting the schedule in three volunteer schools lets the district measure local outcomes before expanding."
          }
        ]
      },
      passageB: {
        id: "B",
        authorTitle: "Brief B \u2014 Save Our Traditional Summer Coalition",
        stanceLabel: "Opposes Balanced Calendar",
        headline: "Keep Summer Intact for Families and Youth",
        paragraphs: [
          {
            before: "Childhood should not be engineered by spreadsheets. ",
            quoteId: "c3-b1",
            after: " Families cherish those long summer months, and disrupting them will divide the entire community."
          },
          {
            before: "Supporters claim a balanced calendar helps students, yet their real agenda is deeply troubling. ",
            quoteId: "c3-b2",
            after: " Parents deserve the freedom to plan trips without bureaucrats dictating every week of the year."
          },
          {
            before: "Local youth programs would also suffer under an unfamiliar schedule. ",
            quoteId: "c3-b3",
            after: " Why tamper with a school calendar that communities have enjoyed for generations?"
          }
        ]
      },
      quotes: [
        {
          id: "c3-a1",
          passage: "A",
          text: "Longitudinal state assessment data from 18 balanced-calendar districts recorded a 14% reduction in summer reading loss among Title I elementary students.",
          category: "strong_evidence",
          idealSlots: ["strongest_evidence", "comparative_point"],
          explanation: "High-quality longitudinal state assessment data across 18 districts with a measurable academic outcome."
        },
        {
          id: "c3-a2",
          passage: "A",
          text: "A controlled facilities audit across four neighboring districts found annual HVAC costs remained within 1.2% of traditional calendars because buildings closed during peak autumn and spring weeks.",
          category: "strong_evidence",
          idealSlots: ["strongest_evidence", "comparative_point"],
          explanation: "Proactively addresses the budget/utility counterargument using a controlled multi-district facilities audit."
        },
        {
          id: "c3-a3",
          passage: "A",
          text: "In a survey of 840 educators who taught under both calendars, 71% reported lower mid-year fatigue due to scheduled two-week intersession breaks.",
          category: "strong_evidence",
          idealSlots: ["comparative_point", "strongest_evidence"],
          explanation: "Uses a substantial sample size (840 educators with direct comparative experience) to support workforce sustainability."
        },
        {
          id: "c3-b1",
          passage: "B",
          text: "Everyone in town already knows that kids need three straight months off to decompress and enjoy being kids.",
          category: "fallacy",
          fallacyName: "Bandwagon",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: 'Bandwagon fallacy ("Everyone in town knows"): treats assumed popular opinion as proof instead of citing developmental or academic research.'
        },
        {
          id: "c3-b2",
          passage: "B",
          text: "Proponents of year-round schooling want to trap children in classrooms 365 days a year and cancel family vacations altogether.",
          category: "fallacy",
          fallacyName: "Strawman",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: 'Strawman fallacy: distorts a 180-day balanced calendar with two-week intersessions into "365 days a year" with no vacations.'
        },
        {
          id: "c3-b3",
          passage: "B",
          text: "The director of Pine Creek Day Camp told me he worries his July enrollment could dip if the pilot moves forward.",
          category: "weak_anecdote",
          idealSlots: ["weakest_reasoning", "comparative_point"],
          explanation: "Weak anecdotal evidence: cites one camp director\u2019s speculative worry rather than broader community or economic impact data."
        }
      ],
      winner: "A",
      expertScores: {
        A: { evidence: 5, logic: 5, fallacy: 5 },
        B: { evidence: 1, logic: 1, fallacy: 1 }
      },
      expertSummary: "Brief A delivers a rigorous, evidence-backed case using longitudinal reading data, controlled utility audits, and a large educator survey, while Brief B distorts the proposal.",
      winnerRationale: "Brief A cites 18-district longitudinal data (14% less summer reading loss), addresses HVAC cost objections with a controlled audit (1.2% variance), and backs teacher well-being with an 840-educator survey.",
      loserWeakness: 'Brief B relies on a Strawman distortion ("365 days a year" despite identical 180 instructional days), a Bandwagon appeal ("Everyone in town knows"), and a single speculative camp director anecdote.'
    }
  ];

  // src/scoring.ts
  var OUTLINE_SLOT_META = {
    strongest_evidence: {
      label: "Strongest Verifiable Evidence",
      shortLabel: "Strongest Evidence",
      hint: "Cite a quote backed by verifiable data, audits, or studies."
    },
    weakest_reasoning: {
      label: "Weakest Reasoning / Fallacy",
      shortLabel: "Fallacy / Weak Claim",
      hint: "Cite a quote exposing a logical fallacy or unsupported anecdote."
    },
    comparative_point: {
      label: "Key Comparative Point",
      shortLabel: "Comparative Point",
      hint: "Cite a second quote that contrasts evidence quality or policy rigor."
    }
  };
  function totalPassageScore(scores) {
    return scores.evidence + scores.logic + scores.fallacy;
  }
  function getRankTitle(score) {
    if (score >= 90) return "Supreme Evidence Jurist";
    if (score >= 75) return "Senior RLA Evaluator";
    if (score >= 55) return "Associate Bench Clerk";
    return "Junior Reviewer";
  }
  function formatCategoryLabel(cat) {
    switch (cat) {
      case "strong_evidence":
        return "Strong Evidence";
      case "weak_anecdote":
        return "Weak / Anecdotal";
      case "fallacy":
        return "Logical Fallacy";
    }
  }
  function evaluateCase(caseData, work) {
    const playerWinner = work.selectedVerdict ?? "A";
    const verdictCorrect = playerWinner === caseData.winner;
    const verdictPoints = verdictCorrect ? 40 : 0;
    const diffs = [
      Math.abs(work.scores.A.evidence - caseData.expertScores.A.evidence),
      Math.abs(work.scores.A.logic - caseData.expertScores.A.logic),
      Math.abs(work.scores.A.fallacy - caseData.expertScores.A.fallacy),
      Math.abs(work.scores.B.evidence - caseData.expertScores.B.evidence),
      Math.abs(work.scores.B.logic - caseData.expertScores.B.logic),
      Math.abs(work.scores.B.fallacy - caseData.expertScores.B.fallacy)
    ];
    const totalDiff = diffs.reduce((acc, d) => acc + d, 0);
    const rubricPoints = Math.max(0, Math.min(30, Math.round(30 - Math.max(0, totalDiff - 3) * 2)));
    const quoteAudits = caseData.quotes.map((q) => {
      const lockedEntry = work.lockedQuotes[q.id];
      const locked = Boolean(lockedEntry);
      const playerCategory = lockedEntry ? lockedEntry.playerCategory : null;
      const categoryCorrect = locked && (playerCategory === q.category || q.fallacyName != null && (playerCategory === "fallacy" || playerCategory === "weak_anecdote"));
      return {
        quote: q,
        locked,
        playerCategory,
        categoryCorrect
      };
    });
    const correctTagged = quoteAudits.filter((a) => a.categoryCorrect).length;
    const lockedCount = quoteAudits.filter((a) => a.locked).length;
    const lockerPoints = Math.min(
      15,
      Math.round(correctTagged * 2.5 + Math.max(0, lockedCount - correctTagged) * 0.75)
    );
    const slotOrder = [
      "strongest_evidence",
      "weakest_reasoning",
      "comparative_point"
    ];
    let outlinePoints = 0;
    const usedIds = /* @__PURE__ */ new Set();
    const outlineAudits = slotOrder.map((slot) => {
      const qId = work.outline[slot];
      const meta = OUTLINE_SLOT_META[slot];
      if (!qId) {
        return {
          slot,
          label: meta.label,
          quoteId: null,
          strongMatch: false,
          feedback: "No quote cited for this outline section."
        };
      }
      const quote = caseData.quotes.find((q) => q.id === qId);
      if (!quote) {
        return {
          slot,
          label: meta.label,
          quoteId: qId,
          strongMatch: false,
          feedback: "Invalid quote citation."
        };
      }
      const duplicate = usedIds.has(qId);
      usedIds.add(qId);
      const ideal = quote.idealSlots.includes(slot) && !duplicate;
      if (ideal) {
        outlinePoints += 5;
        return {
          slot,
          label: meta.label,
          quoteId: qId,
          strongMatch: true,
          feedback: `Strong citation from Brief ${quote.passage}: ${quote.explanation}`
        };
      }
      outlinePoints += duplicate ? 1 : 2;
      return {
        slot,
        label: meta.label,
        quoteId: qId,
        strongMatch: false,
        feedback: duplicate ? "Repeated the same quote\u2014citing distinct passages strengthens a GED response." : `This quote from Brief ${quote.passage} fits better as ${formatCategoryLabel(quote.category)}.`
      };
    });
    const totalScore = Math.max(
      0,
      Math.min(100, verdictPoints + rubricPoints + lockerPoints + outlinePoints)
    );
    return {
      caseId: caseData.id,
      totalScore,
      verdictPoints,
      rubricPoints,
      lockerPoints,
      outlinePoints,
      verdictCorrect,
      rankTitle: getRankTitle(totalScore),
      playerWinner,
      expertWinner: caseData.winner,
      quoteAudits,
      outlineAudits
    };
  }

  // src/storage.ts
  var STORAGE_KEY = "verdict_by_evidence_progress_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    completedCaseIds: [],
    bestScores: {},
    highestTotalScore: 0
  };
  var VALID_CASE_IDS = new Set(CASES.map((c) => c.id));
  async function loadProgress() {
    const raw = await loadState(STORAGE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_PROGRESS);
    }
    const completedCaseIds = Array.isArray(raw.completedCaseIds) ? raw.completedCaseIds.filter((id) => typeof id === "string" && VALID_CASE_IDS.has(id)) : [];
    const bestScores = {};
    if (raw.bestScores && typeof raw.bestScores === "object") {
      for (const [k, v] of Object.entries(raw.bestScores)) {
        if (VALID_CASE_IDS.has(k) && Number.isFinite(v)) {
          bestScores[k] = Math.max(0, Math.min(100, Math.round(v)));
        }
      }
    }
    const highestTotalScore = Number.isFinite(raw.highestTotalScore) ? Math.max(0, Math.round(raw.highestTotalScore)) : Object.values(bestScores).reduce((a, b) => a + b, 0);
    return {
      schemaVersion: 1,
      completedCaseIds,
      bestScores,
      highestTotalScore
    };
  }
  async function persistProgress(progress) {
    await saveState(STORAGE_KEY, progress);
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({
        [STORAGE_KEY]: getSnapshot()
      }),
      { intervalMs: 15e3 }
    );
  }

  // src/main.ts
  function createInitialWork(caseIndex) {
    return {
      caseIndex,
      phase: "briefs",
      scores: {
        A: { evidence: 3, logic: 3, fallacy: 3 },
        B: { evidence: 3, logic: 3, fallacy: 3 }
      },
      lockedQuotes: {},
      outline: {
        strongest_evidence: null,
        weakest_reasoning: null,
        comparative_point: null
      },
      selectedVerdict: null,
      activeQuotePopoverId: null,
      activeOutlineSlot: "strongest_evidence"
    };
  }
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var VerdictByEvidenceApp = class {
    canvasDesk;
    scaleRenderer = new BalanceScaleRenderer();
    audio = new CourtroomAudio();
    uiRoot;
    screen = "title";
    selectedTitleCase = 0;
    work = createInitialWork(0);
    currentEval = null;
    sessionEvals = {};
    progress = {
      schemaVersion: 1,
      completedCaseIds: [],
      bestScores: {},
      highestTotalScore: 0
    };
    paused = false;
    lastRafTime = 0;
    rafId = 0;
    unsubscribeAutoSave = null;
    gamepadCooldown = 0;
    constructor() {
      const canvas = document.getElementById("courtroom-canvas");
      const uiRoot = document.getElementById("ui-root");
      if (!canvas || !uiRoot) {
        throw new Error("Missing #courtroom-canvas or #ui-root");
      }
      this.uiRoot = uiRoot;
      this.canvasDesk = new CourtroomCanvas(canvas);
      this.bindGlobalEvents();
      this.registerWindowHandle();
      void this.initAsync();
      this.renderUI();
      this.lastRafTime = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    async initAsync() {
      await this.audio.preload();
      this.progress = await loadProgress();
      this.unsubscribeAutoSave = attachAutoSave(() => this.progress);
      this.syncHandleState();
      if (this.screen === "title") {
        this.renderUI();
      }
    }
    bindGlobalEvents() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startCase(this.selectedTitleCase);
          return;
        }
        if (this.screen === "playing" && !this.currentEval && !this.canvasDesk.isGavelAnimating()) {
          if (e.key === "1") this.setPhase("briefs");
          else if (e.key === "2") this.setPhase("scales");
          else if (e.key === "3") this.setPhase("outline");
        }
      });
      window.addEventListener("pagehide", () => {
        this.unsubscribeAutoSave?.();
      });
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: 0,
          lives: 3,
          player: {
            caseIndex: this.work.caseIndex,
            phase: this.work.phase,
            lockedCount: 0,
            outlineCount: 0,
            verdict: null
          },
          casesCompleted: 0,
          muted: this.audio.isMuted()
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.canvasDesk.render();
          this.drawLiveScaleIfMounted();
        },
        pause: () => {
          this.paused = true;
          this.canvasDesk.setPaused(true);
        },
        resume: () => {
          this.paused = false;
          this.canvasDesk.setPaused(false);
        },
        selectCase: (index) => {
          const safe = Math.max(0, Math.min(CASES.length - 1, Math.floor(index)));
          this.startCase(safe);
        }
      };
    }
    syncHandleState() {
      if (!window.game) return;
      const totalScore = Object.values(this.sessionEvals).reduce((a, b) => a + b.totalScore, 0);
      const lockedCount = Object.keys(this.work.lockedQuotes).length;
      const outlineCount = Object.values(this.work.outline).filter(Boolean).length;
      window.game.state = {
        screen: this.screen,
        score: totalScore || this.progress.highestTotalScore,
        lives: 3,
        player: {
          caseIndex: this.work.caseIndex,
          phase: this.work.phase,
          lockedCount,
          outlineCount,
          verdict: this.work.selectedVerdict
        },
        casesCompleted: this.progress.completedCaseIds.length,
        muted: this.audio.isMuted()
      };
    }
    get currentCase() {
      return CASES[this.work.caseIndex];
    }
    startCase(caseIndex) {
      this.audio.unlockAndStartBgm();
      this.audio.play("paper_flip");
      this.screen = "playing";
      this.currentEval = null;
      this.work = createInitialWork(caseIndex);
      this.scaleRenderer.setScores(9, 9);
      this.syncHandleState();
      this.renderUI();
    }
    setPhase(phase) {
      if (this.work.phase === phase) return;
      this.audio.play("paper_flip", { volume: 0.55 });
      this.work.phase = phase;
      this.work.activeQuotePopoverId = null;
      if (phase === "scales") {
        this.scaleRenderer.setScores(
          totalPassageScore(this.work.scores.A),
          totalPassageScore(this.work.scores.B)
        );
      }
      this.syncHandleState();
      this.renderUI();
      this.drawLiveScaleIfMounted();
    }
    setCriterionScore(passage, key, value) {
      this.audio.play("scale_tick");
      this.work.scores[passage][key] = Math.max(1, Math.min(5, value));
      this.scaleRenderer.setScores(
        totalPassageScore(this.work.scores.A),
        totalPassageScore(this.work.scores.B)
      );
      this.syncHandleState();
      this.renderUI();
      this.drawLiveScaleIfMounted();
    }
    lockQuote(quoteId, category) {
      this.audio.play("quote_lock");
      this.work.lockedQuotes[quoteId] = { quoteId, playerCategory: category };
      this.work.activeQuotePopoverId = null;
      this.syncHandleState();
      this.renderUI();
    }
    unlockQuote(quoteId) {
      this.audio.play("ui_click");
      delete this.work.lockedQuotes[quoteId];
      Object.keys(this.work.outline).forEach((slot) => {
        if (this.work.outline[slot] === quoteId) {
          this.work.outline[slot] = null;
        }
      });
      this.work.activeQuotePopoverId = null;
      this.syncHandleState();
      this.renderUI();
    }
    assignOutlineQuote(slot, quoteId) {
      this.audio.play("quote_lock", { volume: 0.7 });
      this.work.outline[slot] = quoteId;
      const order = ["strongest_evidence", "weakest_reasoning", "comparative_point"];
      const nextEmpty = order.find((s) => !this.work.outline[s]);
      this.work.activeOutlineSlot = nextEmpty ?? slot;
      this.syncHandleState();
      this.renderUI();
    }
    deliverVerdict() {
      if (!this.work.selectedVerdict || this.canvasDesk.isGavelAnimating()) return;
      this.audio.unlockAndStartBgm();
      this.uiRoot.innerHTML = "";
      const evaluation = evaluateCase(this.currentCase, this.work);
      this.sessionEvals[this.currentCase.id] = evaluation;
      if (!this.progress.completedCaseIds.includes(this.currentCase.id)) {
        this.progress.completedCaseIds.push(this.currentCase.id);
      }
      const prevBest = this.progress.bestScores[this.currentCase.id] ?? 0;
      this.progress.bestScores[this.currentCase.id] = Math.max(prevBest, evaluation.totalScore);
      const totalBest = Object.values(this.progress.bestScores).reduce((a, b) => a + b, 0);
      this.progress.highestTotalScore = Math.max(this.progress.highestTotalScore, totalBest);
      void persistProgress(this.progress);
      this.canvasDesk.triggerGavelSlam(
        () => {
          this.audio.play("gavel_slam", { volume: 0.95 });
          navigator.vibrate?.(25);
        },
        () => {
          this.audio.play("case_closed", { volume: 0.72 });
          this.currentEval = evaluation;
          this.syncHandleState();
          this.renderUI();
        }
      );
    }
    showFinalSummary() {
      this.audio.play("case_closed", { volume: 0.65 });
      this.screen = "gameover";
      this.currentEval = null;
      this.syncHandleState();
      this.renderUI();
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      if (this.screen === "title" && (pressed(0) || pressed(9))) {
        this.gamepadCooldown = 0.35;
        this.startCase(this.selectedTitleCase);
      } else if (this.screen === "playing" && !this.currentEval) {
        if (pressed(4)) {
          this.gamepadCooldown = 0.25;
          const order = ["briefs", "scales", "outline"];
          const i = order.indexOf(this.work.phase);
          if (i > 0) this.setPhase(order[i - 1]);
        } else if (pressed(5)) {
          this.gamepadCooldown = 0.25;
          const order = ["briefs", "scales", "outline"];
          const i = order.indexOf(this.work.phase);
          if (i < order.length - 1) this.setPhase(order[i + 1]);
        }
      }
    }
    step(dt) {
      this.canvasDesk.step(dt);
      this.scaleRenderer.step(dt);
      this.pollGamepad(dt);
    }
    drawLiveScaleIfMounted() {
      const scaleCanvas = document.getElementById("balance-scale-canvas");
      if (scaleCanvas) {
        this.scaleRenderer.drawTo(
          scaleCanvas,
          totalPassageScore(this.work.scores.A),
          totalPassageScore(this.work.scores.B)
        );
      }
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastRafTime) / 1e3));
      this.lastRafTime = ts;
      if (!this.paused) {
        this.step(dt);
      }
      this.canvasDesk.render();
      this.drawLiveScaleIfMounted();
      this.rafId = requestAnimationFrame((next) => this.loop(next));
    }
    // ==================== UI RENDERING ====================
    renderUI() {
      if (this.canvasDesk.isGavelAnimating()) {
        this.uiRoot.innerHTML = "";
        return;
      }
      if (this.screen === "title") {
        this.renderTitleScreen();
      } else if (this.screen === "gameover") {
        this.renderGameOverScreen();
      } else if (this.currentEval) {
        this.renderRubricModal(this.currentEval);
      } else {
        this.renderDeskWorkspace();
      }
    }
    renderTitleScreen() {
      const pillsHtml = CASES.map((c, idx) => {
        const best = this.progress.bestScores[c.id];
        const badge = best != null ? `Best ${best}/100` : `Case ${c.caseNumber}`;
        return `
        <button class="case-pill ${idx === this.selectedTitleCase ? "selected" : ""}" data-select-case="${idx}">
          <div class="case-pill-top">
            <span>${escapeHtml(c.docketNumber)}</span>
            <span>${escapeHtml(badge)}</span>
          </div>
          <div class="case-pill-title">${escapeHtml(c.title)}</div>
        </button>
      `;
      }).join("");
      this.uiRoot.innerHTML = `
      <div class="title-screen">
        <div class="title-plaque">
          <img class="title-emblem" src="assets/sprites/scales_emblem.png" alt="Scales of Justice" />
          <div class="title-kicker">GED Reasoning Through Language Arts \u2022 Evidence Arena</div>
          <h1 class="title-heading">Verdict by Evidence</h1>
          <p class="title-subtitle">
            Weigh opposing policy briefs strictly on <strong>verifiable evidence</strong>,
            <strong>logical soundness</strong>, and <strong>fallacy avoidance</strong>\u2014not personal opinion.
            Lock key quotes, balance the scales, build your comparative outline, and slam the gavel.
          </p>
          <div class="case-pills">${pillsHtml}</div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-start-bench">Take the Bench</button>
            <button class="btn-secondary" id="btn-title-mute">${this.audio.isMuted() ? "Audio: Muted" : "Audio: On"}</button>
          </div>
        </div>
      </div>
    `;
      this.uiRoot.querySelectorAll("[data-select-case]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("ui_click");
          this.selectedTitleCase = Number(btn.dataset.selectCase || 0);
          this.renderTitleScreen();
        });
      });
      this.uiRoot.querySelector("#btn-start-bench")?.addEventListener("click", () => {
        this.startCase(this.selectedTitleCase);
      });
      this.uiRoot.querySelector("#btn-title-mute")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncHandleState();
        this.renderTitleScreen();
      });
    }
    renderDeskWorkspace() {
      const c = this.currentCase;
      const scoreA = totalPassageScore(this.work.scores.A);
      const scoreB = totalPassageScore(this.work.scores.B);
      const lockedCount = Object.keys(this.work.lockedQuotes).length;
      const outlineCount = Object.values(this.work.outline).filter(Boolean).length;
      const topBar = `
      <header class="topbar">
        <div class="topbar-case">
          <span class="docket-badge">${escapeHtml(c.docketNumber)}</span>
          <span class="topbar-title">${escapeHtml(c.title)}</span>
        </div>
        <nav class="phase-tabs" aria-label="Evaluation steps">
          <button class="phase-tab ${this.work.phase === "briefs" ? "active" : ""}" data-phase="briefs">
            1. Briefs &amp; Quotes <span class="tab-count">${lockedCount}/6</span>
          </button>
          <button class="phase-tab ${this.work.phase === "scales" ? "active" : ""}" data-phase="scales">
            2. Scoring Scales
          </button>
          <button class="phase-tab ${this.work.phase === "outline" ? "active" : ""}" data-phase="outline">
            3. Outline &amp; Verdict <span class="tab-count">${outlineCount}/3</span>
          </button>
        </nav>
        <div class="topbar-actions">
          <span class="balance-pill">Scale A ${scoreA} \u2022 B ${scoreB}</span>
          <button class="btn-secondary" id="btn-mute">${this.audio.isMuted() ? "Unmute" : "Mute"}</button>
          <button class="btn-secondary" id="btn-docket-menu">Cases</button>
        </div>
      </header>
    `;
      let bodyHtml = "";
      if (this.work.phase === "briefs") {
        bodyHtml = this.buildBriefsPhaseHtml(c);
      } else if (this.work.phase === "scales") {
        bodyHtml = this.buildScalesPhaseHtml(c, scoreA, scoreB);
      } else {
        bodyHtml = this.buildOutlinePhaseHtml(c, scoreA, scoreB);
      }
      this.uiRoot.innerHTML = `
      <div class="desk-shell">
        ${topBar}
        <main class="desk-body">
          ${bodyHtml}
        </main>
      </div>
    `;
      this.bindDeskListeners();
    }
    buildBriefsPhaseHtml(c) {
      const renderPassage = (p) => {
        const paras = p.paragraphs.map((para) => {
          const q = c.quotes.find((item) => item.id === para.quoteId);
          const locked = this.work.lockedQuotes[q.id];
          const isActive = this.work.activeQuotePopoverId === q.id;
          const lockedClass = locked ? `locked-${locked.playerCategory}` : "";
          const badge = locked ? `<span class="quote-tag-badge badge-${locked.playerCategory}">${escapeHtml(formatCategoryLabel(locked.playerCategory))}</span>` : "";
          return `
            <p class="brief-para">
              ${escapeHtml(para.before)}<span class="quote-span ${lockedClass} ${isActive ? "active" : ""}" data-quote-id="${q.id}" role="button" tabindex="0">\u201C${escapeHtml(q.text)}\u201D${badge}</span>${escapeHtml(para.after)}
            </p>
          `;
        }).join("");
        return `
        <article class="brief-card">
          <div class="brief-header">
            <span class="brief-author">${escapeHtml(p.authorTitle)}</span>
            <span class="brief-stance">${escapeHtml(p.stanceLabel)}</span>
          </div>
          <div class="brief-scroll">
            <h2 class="brief-headline">${escapeHtml(p.headline)}</h2>
            ${paras}
          </div>
        </article>
      `;
      };
      const activeQuote = this.work.activeQuotePopoverId ? c.quotes.find((q) => q.id === this.work.activeQuotePopoverId) ?? null : null;
      const lockedEntries = Object.values(this.work.lockedQuotes);
      const chipsHtml = lockedEntries.length > 0 ? lockedEntries.map((entry) => {
        const q = c.quotes.find((item) => item.id === entry.quoteId);
        if (!q) return "";
        return `<button class="locker-chip cat-${entry.playerCategory}" data-inspect-quote="${q.id}" title="Click to re-tag">Brief ${q.passage}: \u201C${escapeHtml(q.text.slice(0, 42))}\u2026\u201D</button>`;
      }).join("") : `<span class="locker-hint">Click any highlighted quote above to classify and lock it into your Quote Locker.</span>`;
      const taggerHtml = activeQuote ? `
        <div class="tagger-bar">
          <span class="tagger-excerpt">Brief ${activeQuote.passage}: \u201C${escapeHtml(activeQuote.text)}\u201D</span>
          <button class="tag-btn strong" data-tag-cat="strong_evidence">Strong Evidence</button>
          <button class="tag-btn weak" data-tag-cat="weak_anecdote">Weak / Anecdotal</button>
          <button class="tag-btn fallacy" data-tag-cat="fallacy">Logical Fallacy</button>
          ${this.work.lockedQuotes[activeQuote.id] ? `<button class="tag-btn remove" data-unlock-quote="${activeQuote.id}">Remove</button>` : ""}
        </div>
      ` : "";
      return `
      <div class="briefs-grid">
        ${renderPassage(c.passageA)}
        ${renderPassage(c.passageB)}
      </div>
      <section class="locker-dock">
        <div class="locker-left">
          <div class="locker-header-row">
            <span class="locker-title">Quote Locker (${lockedEntries.length}/6 Locked)</span>
            <span class="locker-hint">${escapeHtml(c.promptSummary)}</span>
          </div>
          ${taggerHtml}
          <div class="locker-chips">${chipsHtml}</div>
        </div>
        <button class="btn-primary" id="btn-next-scales">Score Passages \u2192</button>
      </section>
    `;
    }
    buildScalesPhaseHtml(c, scoreA, scoreB) {
      const leanText = scoreA === scoreB ? "Scales are currently even. Adjust the 1\u20135 criteria below based on evidence and logic." : scoreA > scoreB ? `Scales tilt toward Brief A (${scoreA} vs. ${scoreB}).` : `Scales tilt toward Brief B (${scoreB} vs. ${scoreA}).`;
      const criteria = [
        {
          key: "evidence",
          name: "Evidence Quality",
          desc: "1 = unsupported opinion \u2022 5 = verifiable audits, studies & statistics"
        },
        {
          key: "logic",
          name: "Logical Soundness",
          desc: "1 = leaps & gaps \u2022 5 = coherent reasoning that addresses counterpoints"
        },
        {
          key: "fallacy",
          name: "Bias & Fallacy Avoidance",
          desc: "1 = heavy fallacies/attacks \u2022 5 = objective, fallacy-free tone"
        }
      ];
      const renderScoreCard = (pid, title, total) => {
        const s = this.work.scores[pid];
        const rows = criteria.map((cr) => {
          const val = s[cr.key];
          const pips = [1, 2, 3, 4, 5].map(
            (n) => `<button class="pip-btn ${n <= val ? "filled" : ""}" data-score-p="${pid}" data-score-k="${cr.key}" data-score-v="${n}">${n}</button>`
          ).join("");
          return `
            <div class="criterion-row">
              <div class="criterion-label-row">
                <span class="criterion-name">${cr.name}</span>
                <span class="criterion-desc">${cr.desc}</span>
              </div>
              <div class="pip-group">${pips}</div>
            </div>
          `;
        }).join("");
        return `
        <section class="score-card">
          <div class="score-card-head">
            <h3 class="score-card-title">${escapeHtml(title)}</h3>
            <span class="score-total-badge">${total} / 15</span>
          </div>
          ${rows}
        </section>
      `;
      };
      return `
      <div class="scales-layout">
        <div class="scale-stage">
          <div class="scale-canvas-wrap">
            <canvas id="balance-scale-canvas" aria-label="Dynamic Brass Balance Scales"></canvas>
          </div>
          <div class="scale-status">
            <div class="scale-status-title">Live Courtroom Evidence Scales</div>
            <p class="scale-status-sub">${escapeHtml(leanText)}</p>
          </div>
          <button class="btn-primary" id="btn-next-outline">Build Outline \u2192</button>
        </div>
        <div class="scales-grid">
          ${renderScoreCard("A", c.passageA.authorTitle, scoreA)}
          ${renderScoreCard("B", c.passageB.authorTitle, scoreB)}
        </div>
      </div>
    `;
    }
    buildOutlinePhaseHtml(c, scoreA, scoreB) {
      const slots = ["strongest_evidence", "weakest_reasoning", "comparative_point"];
      const slotsHtml = slots.map((slot) => {
        const meta = OUTLINE_SLOT_META[slot];
        const qId = this.work.outline[slot];
        const q = qId ? c.quotes.find((item) => item.id === qId) : null;
        const active = this.work.activeOutlineSlot === slot;
        return `
          <div class="outline-slot ${active ? "active" : ""}" data-outline-slot="${slot}">
            <div class="slot-head">
              <span class="slot-label">${escapeHtml(meta.label)}</span>
              ${q ? `<button class="slot-clear" data-clear-slot="${slot}">Clear</button>` : `<span class="slot-placeholder">${active ? "Select a quote \u2192" : "Click to fill"}</span>`}
            </div>
            ${q ? `<div class="slot-content"><strong>Brief ${q.passage}:</strong> \u201C${escapeHtml(q.text)}\u201D</div>` : `<div class="slot-placeholder">${escapeHtml(meta.hint)}</div>`}
          </div>
        `;
      }).join("");
      const lockedEntries = Object.values(this.work.lockedQuotes);
      const availableQuotes = lockedEntries.length > 0 ? lockedEntries.map((entry) => ({
        quote: c.quotes.find((q) => q.id === entry.quoteId),
        cat: entry.playerCategory
      })) : [];
      const lockerPickHtml = availableQuotes.length > 0 ? availableQuotes.map(
        ({ quote, cat }) => `
            <button class="locker-pick-item cat-${cat}" data-assign-quote="${quote.id}">
              <strong>Brief ${quote.passage} \u2022 ${escapeHtml(formatCategoryLabel(cat))}:</strong>
              \u201C${escapeHtml(quote.text)}\u201D
            </button>
          `
      ).join("") : `
          <div class="slot-placeholder" style="padding: 8px 0;">
            Your Quote Locker is empty! Return to <strong>1. Briefs &amp; Quotes</strong> to lock quotes from both passages, or deliver your verdict directly.
          </div>
          <button class="btn-secondary" id="btn-back-briefs">\u2190 Return to Briefs</button>
        `;
      const verdictReady = this.work.selectedVerdict !== null;
      return `
      <div class="outline-layout">
        <section class="outline-panel">
          <h3 class="panel-heading">Structured Comparative Outline</h3>
          ${slotsHtml}
          <h3 class="panel-heading" style="margin-top: 4px;">Your Quote Locker (Click to Cite in Active Slot)</h3>
          <div class="locker-pick-list">${lockerPickHtml}</div>
        </section>

        <section class="verdict-panel">
          <h3 class="panel-heading">Deliver Final GED-RLA Verdict</h3>
          <p class="scale-status-sub">
            Based strictly on verifiable evidence, logical soundness, and fallacy avoidance\u2014which brief is better supported?
          </p>
          <div class="verdict-choices">
            <button class="verdict-choice-btn ${this.work.selectedVerdict === "A" ? "selected" : ""}" data-pick-verdict="A">
              <span class="verdict-choice-title">Passage A Wins</span>
              <span class="verdict-choice-sub">${escapeHtml(c.passageA.stanceLabel)} \u2022 Your Score: ${scoreA}/15</span>
            </button>
            <button class="verdict-choice-btn ${this.work.selectedVerdict === "B" ? "selected" : ""}" data-pick-verdict="B">
              <span class="verdict-choice-title">Passage B Wins</span>
              <span class="verdict-choice-sub">${escapeHtml(c.passageB.stanceLabel)} \u2022 Your Score: ${scoreB}/15</span>
            </button>
          </div>
          <div class="readiness-card">
            <img class="readiness-emblem" src="assets/sprites/scales_emblem.png" alt="" />
            <div class="readiness-stats">
              <div class="readiness-title">Case Bench Checklist</div>
              <div class="readiness-row">
                <span>Quotes Locked:</span>
                <strong>${lockedEntries.length} / 6</strong>
              </div>
              <div class="readiness-row">
                <span>Scales Tally:</span>
                <strong>Brief A ${scoreA}/15 vs. Brief B ${scoreB}/15</strong>
              </div>
              <div class="readiness-row">
                <span>Outline Citations:</span>
                <strong>${Object.values(this.work.outline).filter(Boolean).length} / 3</strong>
              </div>
            </div>
          </div>
          <div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px; align-items: stretch;">
            <button class="btn-verdict" id="btn-deliver-verdict" ${verdictReady ? "" : "disabled"}>
              <img src="assets/sprites/gavel.png" alt="" />
              <span>${verdictReady ? `DELIVER VERDICT: PASSAGE ${this.work.selectedVerdict}` : "SELECT A PASSAGE ABOVE"}</span>
            </button>
          </div>
        </section>
      </div>
    `;
    }
    renderRubricModal(ev) {
      const c = this.currentCase;
      const isLastCase = this.work.caseIndex >= CASES.length - 1;
      const pA = totalPassageScore(this.work.scores.A);
      const pB = totalPassageScore(this.work.scores.B);
      const eA = totalPassageScore(c.expertScores.A);
      const eB = totalPassageScore(c.expertScores.B);
      const auditsHtml = ev.quoteAudits.map((a) => {
        const tagInfo = a.locked ? `Your Tag: ${formatCategoryLabel(a.playerCategory)} ${a.categoryCorrect ? "\u2713" : "\u2717"}` : "Not locked";
        const fallacyTag = a.quote.fallacyName ? ` (${a.quote.fallacyName})` : "";
        return `
          <div class="audit-item cat-${a.quote.category}">
            <strong>Brief ${a.quote.passage} \u2014 ${escapeHtml(formatCategoryLabel(a.quote.category))}${escapeHtml(fallacyTag)}</strong>
            <span style="float:right; font-family:system-ui,sans-serif; font-size:11px; font-weight:700;">${escapeHtml(tagInfo)}</span>
            <div style="margin-top:3px; color:#364152;">${escapeHtml(a.quote.explanation)}</div>
          </div>
        `;
      }).join("");
      this.uiRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="rubric-card">
          <div class="rubric-head">
            <div class="rubric-head-left">
              <img class="rubric-seal-img" src="assets/sprites/verdict_seal.png" alt="Case Closed Seal" />
              <div>
                <div class="rubric-banner">
                  Case Closed: ${ev.verdictCorrect ? "Verdict Upheld!" : `Expert Panel Ruled for Passage ${ev.expertWinner}`}
                </div>
                <div class="rubric-rank">
                  Rank Earned: ${escapeHtml(ev.rankTitle)} \u2022 ${escapeHtml(c.title)}
                </div>
              </div>
            </div>
            <div class="rubric-score-box">
              <div class="rubric-big-score">${ev.totalScore} / 100</div>
              <div class="rubric-score-sub">
                Verdict ${ev.verdictPoints}/40 \u2022 Rubric ${ev.rubricPoints}/30 \u2022 Quotes ${ev.lockerPoints}/15 \u2022 Outline ${ev.outlinePoints}/15
              </div>
            </div>
          </div>

          <div class="rubric-body">
            <div class="rubric-summary-grid">
              <div class="rubric-box">
                <h4>Why Passage ${ev.expertWinner} Is Better Supported</h4>
                <p>${escapeHtml(c.winnerRationale)}</p>
              </div>
              <div class="rubric-box">
                <h4>Fallacies &amp; Flaws in Passage ${ev.expertWinner === "A" ? "B" : "A"}</h4>
                <p>${escapeHtml(c.loserWeakness)}</p>
              </div>
            </div>

            <div class="rubric-box">
              <h4>Your Scoring Scales vs. Expert GED Rubric</h4>
              <p>
                <strong>Passage A:</strong> Your Score ${pA}/15 (Evidence ${this.work.scores.A.evidence}, Logic ${this.work.scores.A.logic}, Fallacy Avoidance ${this.work.scores.A.fallacy})
                vs. Expert ${eA}/15 &nbsp;|&nbsp;
                <strong>Passage B:</strong> Your Score ${pB}/15 (Evidence ${this.work.scores.B.evidence}, Logic ${this.work.scores.B.logic}, Fallacy Avoidance ${this.work.scores.B.fallacy})
                vs. Expert ${eB}/15
              </p>
            </div>

            <div class="audit-list">${auditsHtml}</div>
          </div>

          <div class="rubric-footer">
            <button class="btn-secondary" id="btn-replay-case">Replay Case</button>
            <div style="display:flex; gap:8px;">
              <button class="btn-secondary" id="btn-return-title">Docket Menu</button>
              <button class="btn-primary" id="btn-next-case">
                ${isLastCase ? "View Final Bench Summary \u2192" : `Next Case: ${escapeHtml(CASES[this.work.caseIndex + 1].title)} \u2192`}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
      this.uiRoot.querySelector("#btn-replay-case")?.addEventListener("click", () => {
        this.startCase(this.work.caseIndex);
      });
      this.uiRoot.querySelector("#btn-return-title")?.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.screen = "title";
        this.currentEval = null;
        this.syncHandleState();
        this.renderUI();
      });
      this.uiRoot.querySelector("#btn-next-case")?.addEventListener("click", () => {
        if (isLastCase) {
          this.showFinalSummary();
        } else {
          this.startCase(this.work.caseIndex + 1);
        }
      });
    }
    renderGameOverScreen() {
      const scores = CASES.map((c) => this.sessionEvals[c.id]?.totalScore ?? this.progress.bestScores[c.id] ?? 0);
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / CASES.length);
      const overallRank = getRankTitle(avg);
      const rows = CASES.map((c, i) => `
      <div class="rubric-box">
        <h4>${escapeHtml(c.docketNumber)} \u2014 ${escapeHtml(c.title)}</h4>
        <p><strong>Score: ${scores[i]} / 100</strong> \u2022 Winner: Passage ${c.winner}</p>
      </div>
    `).join("");
      this.uiRoot.innerHTML = `
      <div class="title-screen">
        <div class="title-plaque">
          <img class="title-emblem" src="assets/sprites/verdict_seal.png" alt="Courtroom Seal" />
          <div class="title-kicker">Docket Complete \u2022 GED RLA Evidence Arena</div>
          <h1 class="title-heading">${escapeHtml(overallRank)}</h1>
          <p class="title-subtitle">
            Average Evaluation Score: <strong>${avg} / 100</strong> across all ${CASES.length} civic policy cases.
          </p>
          <div class="rubric-summary-grid" style="width:100%; grid-template-columns: repeat(3, 1fr);">
            ${rows}
          </div>
          <div class="title-actions">
            <button class="btn-primary" id="btn-play-again">Start New Docket</button>
            <button class="btn-secondary" id="btn-summary-menu">Return to Title</button>
          </div>
        </div>
      </div>
    `;
      this.uiRoot.querySelector("#btn-play-again")?.addEventListener("click", () => {
        this.sessionEvals = {};
        this.startCase(0);
      });
      this.uiRoot.querySelector("#btn-summary-menu")?.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.screen = "title";
        this.syncHandleState();
        this.renderUI();
      });
    }
    bindDeskListeners() {
      this.uiRoot.querySelectorAll("[data-phase]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.setPhase(btn.dataset.phase);
        });
      });
      this.uiRoot.querySelector("#btn-mute")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncHandleState();
        this.renderUI();
      });
      this.uiRoot.querySelector("#btn-docket-menu")?.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.screen = "title";
        this.syncHandleState();
        this.renderUI();
      });
      this.uiRoot.querySelectorAll("[data-quote-id]").forEach((el) => {
        const open = () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("ui_click");
          const qId = el.dataset.quoteId;
          this.work.activeQuotePopoverId = this.work.activeQuotePopoverId === qId ? null : qId;
          this.renderUI();
        };
        el.addEventListener("click", open);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        });
      });
      this.uiRoot.querySelectorAll("[data-inspect-quote]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.play("ui_click");
          this.work.activeQuotePopoverId = btn.dataset.inspectQuote;
          this.renderUI();
        });
      });
      this.uiRoot.querySelectorAll("[data-tag-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!this.work.activeQuotePopoverId) return;
          this.lockQuote(this.work.activeQuotePopoverId, btn.dataset.tagCat);
        });
      });
      this.uiRoot.querySelectorAll("[data-unlock-quote]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.unlockQuote(btn.dataset.unlockQuote);
        });
      });
      this.uiRoot.querySelector("#btn-next-scales")?.addEventListener("click", () => {
        this.setPhase("scales");
      });
      this.uiRoot.querySelectorAll("[data-score-p]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.setCriterionScore(
            btn.dataset.scoreP,
            btn.dataset.scoreK,
            Number(btn.dataset.scoreV)
          );
        });
      });
      this.uiRoot.querySelector("#btn-next-outline")?.addEventListener("click", () => {
        this.setPhase("outline");
      });
      this.uiRoot.querySelectorAll("[data-outline-slot]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.play("ui_click");
          this.work.activeOutlineSlot = el.dataset.outlineSlot;
          this.renderUI();
        });
      });
      this.uiRoot.querySelectorAll("[data-clear-slot]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.audio.play("ui_click");
          const slot = btn.dataset.clearSlot;
          this.work.outline[slot] = null;
          this.work.activeOutlineSlot = slot;
          this.syncHandleState();
          this.renderUI();
        });
      });
      this.uiRoot.querySelectorAll("[data-assign-quote]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const slot = this.work.activeOutlineSlot ?? "strongest_evidence";
          this.assignOutlineQuote(slot, btn.dataset.assignQuote);
        });
      });
      this.uiRoot.querySelector("#btn-back-briefs")?.addEventListener("click", () => {
        this.setPhase("briefs");
      });
      this.uiRoot.querySelectorAll("[data-pick-verdict]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.play("scale_tick");
          this.work.selectedVerdict = btn.dataset.pickVerdict;
          this.syncHandleState();
          this.renderUI();
        });
      });
      this.uiRoot.querySelector("#btn-deliver-verdict")?.addEventListener("click", () => {
        this.deliverVerdict();
      });
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready.catch(() => void 0);
    new VerdictByEvidenceApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FudmFzRGVzay50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vc3JjL3Njb3JpbmcudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGFwZXJfZmxpcCdcbiAgfCAnc2NhbGVfdGljaydcbiAgfCAncXVvdGVfbG9jaydcbiAgfCAnZ2F2ZWxfc2xhbSdcbiAgfCAnY2FzZV9jbG9zZWQnXG4gIHwgJ3VpX2NsaWNrJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vY291cnRyb29tX2JnbS5tcDMnLFxuICBwYXBlcl9mbGlwOiAnYXNzZXRzL2F1ZGlvL3BhcGVyX2ZsaXAud2F2JyxcbiAgc2NhbGVfdGljazogJ2Fzc2V0cy9hdWRpby9zY2FsZV90aWNrLndhdicsXG4gIHF1b3RlX2xvY2s6ICdhc3NldHMvYXVkaW8vcXVvdGVfbG9jay53YXYnLFxuICBnYXZlbF9zbGFtOiAnYXNzZXRzL2F1ZGlvL2dhdmVsX3NsYW0ud2F2JyxcbiAgY2FzZV9jbG9zZWQ6ICdhc3NldHMvYXVkaW8vY2FzZV9jbG9zZWQud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBDb3VydHJvb21BdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd2ZXJkaWN0X2J5X2V2aWRlbmNlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGxvYWQgZmFpbHVyZSBpbiBoZWFkbGVzcyBvciByZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIHZvaWQgdGhpcy5wcmVsb2FkKCkudGhlbigoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNzgsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA0LFxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBJbXBhY3RQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgR2F2ZWxBbmltIHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBlbGFwc2VkOiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG4gIGltcGFjdEZpcmVkOiBib29sZWFuO1xuICBvbkltcGFjdD86ICgpID0+IHZvaWQ7XG4gIG9uQ29tcGxldGU/OiAoKSA9PiB2b2lkO1xufVxuXG5mdW5jdGlvbiBsb2FkSW1hZ2Uoc3JjOiBzdHJpbmcpOiBQcm9taXNlPEhUTUxJbWFnZUVsZW1lbnQ+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcub25sb2FkID0gKCkgPT4gcmVzb2x2ZShpbWcpO1xuICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVqZWN0KG5ldyBFcnJvcihgRmFpbGVkIHRvIGxvYWQgaW1hZ2U6ICR7c3JjfWApKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICB9KTtcbn1cblxuZXhwb3J0IGNsYXNzIENvdXJ0cm9vbUNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGdhdmVsSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VhbEltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEltcGFjdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGFrZVRpbWUgPSAwO1xuICBwcml2YXRlIHNoYWtlSW50ZW5zaXR5ID0gMDtcblxuICBwcml2YXRlIGdhdmVsOiBHYXZlbEFuaW0gPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBlbGFwc2VkOiAwLFxuICAgIGR1cmF0aW9uOiAxLjI1LFxuICAgIGltcGFjdEZpcmVkOiBmYWxzZSxcbiAgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMuaW5pdE1vdGVzKCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5yZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHZvaWQgdGhpcy5sb2FkQXNzZXRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRBc3NldHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgW2JnLCBnYXZlbCwgc2VhbF0gPSBhd2FpdCBQcm9taXNlLmFsbFNldHRsZWQoW1xuICAgICAgbG9hZEltYWdlKCdhc3NldHMvYmFja2dyb3VuZHMvY291cnRyb29tX2Rlc2sucG5nJyksXG4gICAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL2dhdmVsLnBuZycpLFxuICAgICAgbG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy92ZXJkaWN0X3NlYWwucG5nJyksXG4gICAgXSk7XG4gICAgaWYgKGJnLnN0YXR1cyA9PT0gJ2Z1bGZpbGxlZCcpIHRoaXMuYmdJbWcgPSBiZy52YWx1ZTtcbiAgICBpZiAoZ2F2ZWwuc3RhdHVzID09PSAnZnVsZmlsbGVkJykgdGhpcy5nYXZlbEltZyA9IGdhdmVsLnZhbHVlO1xuICAgIGlmIChzZWFsLnN0YXR1cyA9PT0gJ2Z1bGZpbGxlZCcpIHRoaXMuc2VhbEltZyA9IHNlYWwudmFsdWU7XG4gIH1cblxuICBwcml2YXRlIGluaXRNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4xLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMDgsXG4gICAgICAgIHZ5OiAtMC4wMDQgLSBNYXRoLnJhbmRvbSgpICogMC4wMDgsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIE1hdGgucm91bmQocmVjdC53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIE1hdGgucm91bmQocmVjdC5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0KSk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gdztcbiAgICB0aGlzLmhlaWdodCA9IGg7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHcgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBpc0dhdmVsQW5pbWF0aW5nKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmdhdmVsLmFjdGl2ZTtcbiAgfVxuXG4gIHRyaWdnZXJHYXZlbFNsYW0ob25JbXBhY3Q6ICgpID0+IHZvaWQsIG9uQ29tcGxldGU6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLmdhdmVsID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIGR1cmF0aW9uOiAxLjI1LFxuICAgICAgaW1wYWN0RmlyZWQ6IGZhbHNlLFxuICAgICAgb25JbXBhY3QsXG4gICAgICBvbkNvbXBsZXRlLFxuICAgIH07XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25JbXBhY3RCdXJzdChjeDogbnVtYmVyLCBjeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWycjZjVkMjdhJywgJyNkOGE2NDUnLCAnI2ZmZjBjMicsICcjYzgzZTQ4J107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMzYgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjE2O1xuICAgICAgY29uc3Qgc3BlZWQgPSA5NSArIE1hdGgucmFuZG9tKCkgKiAyMjA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogY2xhbXBlZER0O1xuICAgICAgbS55ICs9IG0udnkgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAobS55IDwgLTAuMDUpIHtcbiAgICAgICAgbS55ID0gMS4wNTtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMC4wNSkgbS54ID0gMS4wNTtcbiAgICAgIGlmIChtLnggPiAxLjA1KSBtLnggPSAtMC4wNTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lIC0gY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGNsYW1wZWREdDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZER0O1xuICAgICAgcC52eCAqPSAwLjkyO1xuICAgICAgcC52eSAqPSAwLjkyO1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmdhdmVsLmFjdGl2ZSkge1xuICAgICAgdGhpcy5nYXZlbC5lbGFwc2VkICs9IGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IGltcGFjdEF0ID0gMC4zNjtcbiAgICAgIGlmICghdGhpcy5nYXZlbC5pbXBhY3RGaXJlZCAmJiB0aGlzLmdhdmVsLmVsYXBzZWQgPj0gaW1wYWN0QXQpIHtcbiAgICAgICAgdGhpcy5nYXZlbC5pbXBhY3RGaXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc2hha2VUaW1lID0gMC4zMjtcbiAgICAgICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IDk7XG4gICAgICAgIHRoaXMuc3Bhd25JbXBhY3RCdXJzdCh0aGlzLndpZHRoICogMC41LCB0aGlzLmhlaWdodCAqIDAuNSk7XG4gICAgICAgIHRoaXMuZ2F2ZWwub25JbXBhY3Q/LigpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZ2F2ZWwuZWxhcHNlZCA+PSB0aGlzLmdhdmVsLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuZ2F2ZWwuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIGNvbnN0IGNiID0gdGhpcy5nYXZlbC5vbkNvbXBsZXRlO1xuICAgICAgICB0aGlzLmdhdmVsLm9uQ29tcGxldGUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGNiPy4oKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICBjb25zdCBtYWcgPSAodGhpcy5zaGFrZVRpbWUgLyAwLjMyKSAqIHRoaXMuc2hha2VJbnRlbnNpdHk7XG4gICAgICBjdHgudHJhbnNsYXRlKChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZyAqIDIsIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZyAqIDIpO1xuICAgIH1cblxuICAgIC8vIEJhY2tncm91bmQgbWFob2dhbnkgY291cnRyb29tIGRlc2tcbiAgICBpZiAodGhpcy5iZ0ltZyAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld0FzcGVjdCA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb2Zmc2V0WCA9IDA7XG4gICAgICBsZXQgb2Zmc2V0WSA9IDA7XG4gICAgICBpZiAodmlld0FzcGVjdCA+IGltZ0FzcGVjdCkge1xuICAgICAgICBkcmF3VyA9IHc7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ0FzcGVjdDtcbiAgICAgICAgb2Zmc2V0WSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd0ggPSBoO1xuICAgICAgICBkcmF3VyA9IGggKiBpbWdBc3BlY3Q7XG4gICAgICAgIG9mZnNldFggPSAodyAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgb2Zmc2V0WCwgb2Zmc2V0WSwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC40LCA4MCwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMzYTI0MTcnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMWMxMDBhJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBsYW1wIGJyZWF0aGluZyBnbG93IGF0IHRvcCBjb3JuZXJzXG4gICAgY29uc3QgcHVsc2UgPSAwLjA4ICsgTWF0aC5zaW4odGhpcy50aW1lICogMS40KSAqIDAuMDI1O1xuICAgIGNvbnN0IGxhbXBMZWZ0ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjA4LCBoICogMC4wOCwgMTAsIHcgKiAwLjA4LCBoICogMC4wOCwgdyAqIDAuMzgpO1xuICAgIGxhbXBMZWZ0LmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIxNCwgMTMyLCAke3B1bHNlfSlgKTtcbiAgICBsYW1wTGVmdC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyMTQsIDEzMiwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGFtcExlZnQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgbGFtcFJpZ2h0ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjkyLCBoICogMC4wOCwgMTAsIHcgKiAwLjkyLCBoICogMC4wOCwgdyAqIDAuMzgpO1xuICAgIGxhbXBSaWdodC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMTQsIDEzMiwgJHtwdWxzZX0pYCk7XG4gICAgbGFtcFJpZ2h0LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDIxNCwgMTMyLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsYW1wUmlnaHQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRmxvYXRpbmcgd2FybSBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IGEgPSBtLmFscGhhICogKDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgbS5waGFzZSkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0OCwgMjIzLCAxNjUsICR7YS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLnggKiB3LCBtLnkgKiBoLCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gR2F2ZWwgU2xhbSAmIFZlcmRpY3QgU2VhbCBvdmVybGF5IGFuaW1hdGlvblxuICAgIGlmICh0aGlzLmdhdmVsLmFjdGl2ZSkge1xuICAgICAgdGhpcy5yZW5kZXJHYXZlbE92ZXJsYXkoY3R4LCB3LCBoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHYXZlbE92ZXJsYXkoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuZ2F2ZWwuZWxhcHNlZDtcbiAgICBjb25zdCBpbXBhY3RBdCA9IDAuMzY7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTtcblxuICAgIC8vIERyYW1hdGljIGRhcmsgdmlnbmV0dGUgYmVoaW5kIHRoZSBzbGFtXG4gICAgY29uc3QgdmVpbEFscGhhID0gTWF0aC5taW4oMC42OCwgdCAqIDIuNCkgKiAodCA+IDEuMDUgPyBNYXRoLm1heCgwLCAxIC0gKHQgLSAxLjA1KSAvIDAuMikgOiAxKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTAsIDE2LCAyOCwgJHt2ZWlsQWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBXYXggdmVyZGljdCBzZWFsIGFwcGVhcnMgdXBvbiBpbXBhY3RcbiAgICBpZiAodCA+PSBpbXBhY3RBdCkge1xuICAgICAgY29uc3QgcG9zdCA9IHQgLSBpbXBhY3RBdDtcbiAgICAgIGNvbnN0IHBvcFNjYWxlID0gcG9zdCA8IDAuMTQgPyAxLjM4IC0gKHBvc3QgLyAwLjE0KSAqIDAuMzggOiAxLjA7XG4gICAgICBjb25zdCBzZWFsU2l6ZSA9IE1hdGgubWluKHcsIGgpICogMC40MiAqIHBvcFNjYWxlO1xuXG4gICAgICAvLyBTaG9ja3dhdmUgcmluZ1xuICAgICAgaWYgKHBvc3QgPCAwLjU1KSB7XG4gICAgICAgIGNvbnN0IHJpbmdQcm9nID0gcG9zdCAvIDAuNTU7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI0NSwgMjEwLCAxMjIsICR7KDEgLSByaW5nUHJvZykgKiAwLjg1fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNiAqICgxIC0gcmluZ1Byb2cpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoY3gsIGN5LCBzZWFsU2l6ZSAqIDAuNDUgKyByaW5nUHJvZyAqIE1hdGgubWluKHcsIGgpICogMC4yOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNlYWxJbWcgJiYgdGhpcy5zZWFsSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgICBjdHgucm90YXRlKC0wLjA4KTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnNlYWxJbWcsIC1zZWFsU2l6ZSAqIDAuNSwgLXNlYWxTaXplICogMC41LCBzZWFsU2l6ZSwgc2VhbFNpemUpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmlzcCBzdGFtcGVkIGNhcHRpb24gYmVsb3cgc2VhbFxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDIwLCBNYXRoLnJvdW5kKE1hdGgubWluKHcsIGgpICogMC4wNDgpKX1weCBcIlNwZWN0cmFsXCIsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZTZiZCc7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLDAsMCwwLjgpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICBjdHguZmlsbFRleHQoJ1ZFUkRJQ1QgUkVDT1JERUQnLCBjeCwgY3kgKyBzZWFsU2l6ZSAqIDAuNTggKyAxOCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEltcGFjdCBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gR2F2ZWwgc3ByaXRlIHN3aW5nIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLmdhdmVsSW1nICYmIHRoaXMuZ2F2ZWxJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgZ2F2ZWxTaXplID0gTWF0aC5taW4odywgaCkgKiAwLjQ0O1xuICAgICAgbGV0IHJvdCA9IDA7XG4gICAgICBsZXQgb2Zmc2V0WSA9IDA7XG4gICAgICBsZXQgYWxwaGEgPSAxO1xuXG4gICAgICBpZiAodCA8IDAuMTgpIHtcbiAgICAgICAgLy8gV2luZC11cCBhbnRpY2lwYXRpb25cbiAgICAgICAgY29uc3QgcCA9IHQgLyAwLjE4O1xuICAgICAgICByb3QgPSAtMC41NSAqIHA7XG4gICAgICAgIG9mZnNldFkgPSAtNDQgKiBwO1xuICAgICAgfSBlbHNlIGlmICh0IDwgaW1wYWN0QXQpIHtcbiAgICAgICAgLy8gRmFzdCBkb3dud2FyZCBzbGFtXG4gICAgICAgIGNvbnN0IHAgPSAodCAtIDAuMTgpIC8gKGltcGFjdEF0IC0gMC4xOCk7XG4gICAgICAgIGNvbnN0IGVhc2UgPSBwICogcCAqIHA7XG4gICAgICAgIHJvdCA9IC0wLjU1ICsgZWFzZSAqIDAuOTI7XG4gICAgICAgIG9mZnNldFkgPSAtNDQgKyBlYXNlICogNTg7XG4gICAgICB9IGVsc2UgaWYgKHQgPCAwLjc4KSB7XG4gICAgICAgIC8vIFNsaWdodCB3b29kIHJlYm91bmQgYW5kIGhvbGRcbiAgICAgICAgY29uc3QgcCA9ICh0IC0gaW1wYWN0QXQpIC8gMC40MjtcbiAgICAgICAgcm90ID0gMC4zNyAtIE1hdGguc2luKHAgKiBNYXRoLlBJKSAqIDAuMTQ7XG4gICAgICAgIG9mZnNldFkgPSAxNCAtIE1hdGguc2luKHAgKiBNYXRoLlBJKSAqIDE2O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU21vb3RoIGV4aXQgZmFkZVxuICAgICAgICBjb25zdCBwID0gKHQgLSAwLjc4KSAvIDAuNDc7XG4gICAgICAgIHJvdCA9IDAuMjggLSBwICogMC4yMjtcbiAgICAgICAgb2Zmc2V0WSA9IC1wICogMzA7XG4gICAgICAgIGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAgKiAxLjQpO1xuICAgICAgfVxuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHgudHJhbnNsYXRlKGN4ICsgZ2F2ZWxTaXplICogMC4zNCwgY3kgLSBnYXZlbFNpemUgKiAwLjA4ICsgb2Zmc2V0WSk7XG4gICAgICBjdHgucm90YXRlKHJvdCk7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuZ2F2ZWxJbWcsIC1nYXZlbFNpemUgKiAwLjY1LCAtZ2F2ZWxTaXplICogMC41NSwgZ2F2ZWxTaXplLCBnYXZlbFNpemUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICB9XG59XG5cbi8qKlxuICogTGl2ZSB0aWx0aW5nIGJyYXNzIGJhbGFuY2Ugc2NhbGUgcmVuZGVyZXIgZm9yIHRoZSBTY29yaW5nIFNjYWxlcyBwaGFzZS5cbiAqIFVzZXMgc21vb3RoIHNwcmluZyBwaHlzaWNzIHRvIHRpbHQgdGhlIGJlYW0gdG93YXJkIHRoZSBoaWdoZXItc2NvcmluZyBwYXNzYWdlLlxuICovXG5leHBvcnQgY2xhc3MgQmFsYW5jZVNjYWxlUmVuZGVyZXIge1xuICBwcml2YXRlIGN1cnJlbnRBbmdsZSA9IDA7IC8vIHJhZGlhbnM6IG5lZ2F0aXZlID0gQSBoZWF2aWVyIChsZWZ0IGRvd24pLCBwb3NpdGl2ZSA9IEIgaGVhdmllciAocmlnaHQgZG93bilcbiAgcHJpdmF0ZSB2ZWxvY2l0eSA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0QW5nbGUgPSAwO1xuXG4gIHNldFNjb3JlcyhzY29yZUE6IG51bWJlciwgc2NvcmVCOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkaWZmID0gc2NvcmVCIC0gc2NvcmVBOyAvLyAtMTIuLisxMlxuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgtMTAsIE1hdGgubWluKDEwLCBkaWZmKSk7XG4gICAgdGhpcy50YXJnZXRBbmdsZSA9IChjbGFtcGVkIC8gMTApICogMC4yODsgLy8gbWF4IH4xNiBkZWdyZWVzIHRpbHRcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICBjb25zdCBzdGlmZm5lc3MgPSA2ODtcbiAgICBjb25zdCBkYW1waW5nID0gOS41O1xuICAgIGNvbnN0IGZvcmNlID0gKHRoaXMudGFyZ2V0QW5nbGUgLSB0aGlzLmN1cnJlbnRBbmdsZSkgKiBzdGlmZm5lc3M7XG4gICAgdGhpcy52ZWxvY2l0eSArPSBmb3JjZSAqIGNsYW1wZWREdDtcbiAgICB0aGlzLnZlbG9jaXR5ICo9IE1hdGguZXhwKC1kYW1waW5nICogY2xhbXBlZER0KTtcbiAgICB0aGlzLmN1cnJlbnRBbmdsZSArPSB0aGlzLnZlbG9jaXR5ICogY2xhbXBlZER0O1xuICB9XG5cbiAgZHJhd1RvKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIHNjb3JlQTogbnVtYmVyLCBzY29yZUI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSBjYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDIyMCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IDM2MCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxMTAsIE1hdGgucm91bmQocmVjdC5oZWlnaHQgfHwgMTM1KSk7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgaWYgKGNhbnZhcy53aWR0aCAhPT0gTWF0aC5yb3VuZCh3ICogZHByKSB8fCBjYW52YXMuaGVpZ2h0ICE9PSBNYXRoLnJvdW5kKGggKiBkcHIpKSB7XG4gICAgICBjYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHcgKiBkcHIpO1xuICAgICAgY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIGRwcik7XG4gICAgfVxuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGJhc2VCb3R0b20gPSBoIC0gMTA7XG4gICAgY29uc3QgcGl2b3RZID0gMjg7XG4gICAgY29uc3QgYmVhbUhhbGYgPSBNYXRoLm1pbih3ICogMC4zNCwgMTMyKTtcblxuICAgIC8vIFBlZGVzdGFsIGJhc2VcbiAgICBjb25zdCBicmFzc0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3ggLSAzOCwgcGl2b3RZLCBjeCArIDM4LCBiYXNlQm90dG9tKTtcbiAgICBicmFzc0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjZjNkNDg0Jyk7XG4gICAgYnJhc3NHcmFkLmFkZENvbG9yU3RvcCgwLjUsICcjYzc5NjNkJyk7XG4gICAgYnJhc3NHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzdhNTcxYycpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGJyYXNzR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChjeCAtIDM0LCBiYXNlQm90dG9tIC0gMTAsIDY4LCAxMCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENlbnRyYWwgY29sdW1uXG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gNSwgcGl2b3RZICsgNCwgMTAsIGJhc2VCb3R0b20gLSBwaXZvdFkgLSAxMik7XG5cbiAgICAvLyBGaW5pYWwgdG9wXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIHBpdm90WSAtIDQsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gVGlsdGluZyBiZWFtIGVuZHBvaW50c1xuICAgIGNvbnN0IGFuZ2xlID0gdGhpcy5jdXJyZW50QW5nbGU7XG4gICAgY29uc3QgbGVmdFggPSBjeCAtIE1hdGguY29zKGFuZ2xlKSAqIGJlYW1IYWxmO1xuICAgIGNvbnN0IGxlZnRZID0gcGl2b3RZIC0gTWF0aC5zaW4oYW5nbGUpICogYmVhbUhhbGY7XG4gICAgY29uc3QgcmlnaHRYID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiBiZWFtSGFsZjtcbiAgICBjb25zdCByaWdodFkgPSBwaXZvdFkgKyBNYXRoLnNpbihhbmdsZSkgKiBiZWFtSGFsZjtcblxuICAgIC8vIENyb3NzYmVhbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTdjMTZhJztcbiAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obGVmdFgsIGxlZnRZKTtcbiAgICBjdHgubGluZVRvKHJpZ2h0WCwgcmlnaHRZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBQaXZvdCBqZXdlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjBjMic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIHBpdm90WSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEhhbmdpbmcgcGFucyAoYWx3YXlzIHZlcnRpY2FsIHVuZGVyIGdyYXZpdHkpXG4gICAgY29uc3QgY2hhaW5MZW4gPSBNYXRoLm1pbig0NiwgaCAqIDAuMzQpO1xuICAgIGNvbnN0IGRyYXdQYW4gPSAocHg6IG51bWJlciwgcHk6IG51bWJlciwgbGFiZWw6IHN0cmluZywgc2NvcmU6IG51bWJlciwgYWNjZW50OiBzdHJpbmcpID0+IHtcbiAgICAgIGNvbnN0IHBhblkgPSBweSArIGNoYWluTGVuO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMyLCAxOTgsIDExOCwgMC44NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGN0eC5saW5lVG8ocHggLSAyMiwgcGFuWSk7XG4gICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBjdHgubGluZVRvKHB4ICsgMjIsIHBhblkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBCcmFzcyBib3dsXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkNGE2NGEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhweCAtIDI2LCBwYW5ZKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHB4LCBwYW5ZICsgMTgsIHB4ICsgMjYsIHBhblkpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjhkZjljJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFNjb3JlIGJhZGdlIHNpdHRpbmcgb24gcGFuXG4gICAgICBjdHguZmlsbFN0eWxlID0gYWNjZW50O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdChweCAtIDIyLCBwYW5ZIC0gMjIsIDQ0LCAyMCwgNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMnB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke2xhYmVsfTogJHtzY29yZX1gLCBweCwgcGFuWSAtIDEyKTtcbiAgICB9O1xuXG4gICAgZHJhd1BhbihsZWZ0WCwgbGVmdFksICdBJywgc2NvcmVBLCBzY29yZUEgPiBzY29yZUIgPyAnIzFmN2E1MycgOiAnIzJjNDY2OScpO1xuICAgIGRyYXdQYW4ocmlnaHRYLCByaWdodFksICdCJywgc2NvcmVCLCBzY29yZUIgPiBzY29yZUEgPyAnIzFmN2E1MycgOiAnIzJjNDY2OScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2FzZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENBU0VTOiBDYXNlRGF0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdwbGFzdGljLWJhZy1iYW4nLFxuICAgIGNhc2VOdW1iZXI6IDEsXG4gICAgZG9ja2V0TnVtYmVyOiAnRE9DS0VUICMyMDI2LTAxJyxcbiAgICB0aXRsZTogJ011bmljaXBhbCBQbGFzdGljIEJhZyBCYW4nLFxuICAgIHRvcGljVGFnOiAnQ2l2aWMgU2FuaXRhdGlvbiAmIENvbW1lcmNlJyxcbiAgICBwcm9tcHRTdW1tYXJ5OlxuICAgICAgJ1dlaWdoIGJvdGggYnJpZWZzIG9uIHdoZXRoZXIgdGhlIGNpdHkgc2hvdWxkIHBoYXNlIG91dCBzaW5nbGUtdXNlIHBsYXN0aWMgY2hlY2tvdXQgYmFncyBpbiBmYXZvciBvZiByZXVzYWJsZSBiYWdzIGFuZCBhIGZpdmUtY2VudCBwYXBlciBhbHRlcm5hdGl2ZS4nLFxuICAgIHBhc3NhZ2VBOiB7XG4gICAgICBpZDogJ0EnLFxuICAgICAgYXV0aG9yVGl0bGU6ICdCcmllZiBBIFx1MjAxNCBDaXZpYyBFbnZpcm9ubWVudGFsIFBvbGljeSBDb3VuY2lsJyxcbiAgICAgIHN0YW5jZUxhYmVsOiAnU3VwcG9ydHMgUGhhc2UtT3V0JyxcbiAgICAgIGhlYWRsaW5lOiAnTWVhc3VyYWJsZSBSZWxpZWYgZm9yIFdhdGVyd2F5cyBhbmQgVGF4cGF5ZXJzJyxcbiAgICAgIHBhcmFncmFwaHM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ1NpbmdsZS11c2UgcGxhc3RpYyBiYWdzIGltcG9zZSBhIHJlY3VycmluZyBtdW5pY2lwYWwgY2xlYW51cCBjb3N0IHRoYXQgdGF4cGF5ZXJzIHJhcmVseSBzZWUgb24gYSBncm9jZXJ5IHJlY2VpcHQuICcsXG4gICAgICAgICAgcXVvdGVJZDogJ2MxLWExJyxcbiAgICAgICAgICBhZnRlcjogJyBSZW1vdmluZyBsaWdodHdlaWdodCBmaWxtIGJhZ3MgZnJvbSBjaGVja291dCBsYW5lcyBkaXJlY3RseSB0YXJnZXRzIHRoZSBzaW5nbGUgbGFyZ2VzdCBzb3VyY2Ugb2YgY2xvZ2dlZCBjYXRjaCBiYXNpbnMuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ0NyaXRpY3Mgb2Z0ZW4gd2FybiB0aGF0IG1lcmNoYW50cyBjYW5ub3QgYWJzb3JiIHRoZSBzd2l0Y2ggdG8gcGFwZXIgb3IgcmV1c2FibGUgYWx0ZXJuYXRpdmVzLiBIb3dldmVyLCAnLFxuICAgICAgICAgIHF1b3RlSWQ6ICdjMS1hMicsXG4gICAgICAgICAgYWZ0ZXI6ICcgTWFueSByZWdpb25hbCBncm9jZXJzIG9mZnNldCB0aGF0IG1pbm9yIGRpZmZlcmVuY2Ugd2l0aGluIHR3byBxdWFydGVycyBieSBvcmRlcmluZyBmZXdlciBwbGFzdGljIGJ1bmRsZXMuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ0VxdWl0YWJsZSByb2xsb3V0IG1hdHRlcnMganVzdCBhcyBtdWNoIGFzIGVudmlyb25tZW50YWwgaW1wYWN0LiAnLFxuICAgICAgICAgIHF1b3RlSWQ6ICdjMS1hMycsXG4gICAgICAgICAgYWZ0ZXI6ICcgQSBwaGFzZWQgc2l4LW1vbnRoIHRpbWVsaW5lIGdpdmVzIGJvdGggcmVzaWRlbnRzIGFuZCBpbmRlcGVuZGVudCBjb3JuZXIgc3RvcmVzIGFtcGxlIHRpbWUgdG8gYWRqdXN0LicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgcGFzc2FnZUI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICBhdXRob3JUaXRsZTogJ0JyaWVmIEIgXHUyMDE0IENpdGl6ZW5zIEFnYWluc3QgQ2hlY2tvdXQgTWFuZGF0ZXMnLFxuICAgICAgc3RhbmNlTGFiZWw6ICdPcHBvc2VzIFBoYXNlLU91dCcsXG4gICAgICBoZWFkbGluZTogJ0FuIFVubmVjZXNzYXJ5IEJ1cmRlbiBvbiBXb3JraW5nIEZhbWlsaWVzJyxcbiAgICAgIHBhcmFncmFwaHM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ0NpdHkgaGFsbCBsb3ZlcyBwYXNzaW5nIHN5bWJvbGljIHJ1bGVzIHdoaWxlIGlnbm9yaW5nIGhvdyBvcmRpbmFyeSBwZW9wbGUgYWN0dWFsbHkgc2hvcC4gJyxcbiAgICAgICAgICBxdW90ZUlkOiAnYzEtYjEnLFxuICAgICAgICAgIGFmdGVyOiAnIExhd21ha2VycyBzaG91bGQgbGlzdGVuIHRvIG5laWdoYm9yaG9vZCByZXNpZGVudHMgaW5zdGVhZCBvZiBsZWN0dXJpbmcgdGhlbSBhYm91dCB3aGF0IGJlbG9uZ3MgaW4gdGhlaXIgdHJ1bmsuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ0xvY2FsIGJ1c2luZXNzIG93bmVycyBhcmUgYWxyZWFkeSB3b3JyaWVkIGFib3V0IHdoYXQgaGFwcGVucyB0aGUgbW9tZW50IHRoaXMgb3JkaW5hbmNlIHRha2VzIGVmZmVjdC4gJyxcbiAgICAgICAgICBxdW90ZUlkOiAnYzEtYjInLFxuICAgICAgICAgIGFmdGVyOiAnIEZvcmNpbmcgc2hvcHBlcnMgdG8gcmVtZW1iZXIgY2xvdGggdG90ZXMgb24gZXZlcnkgZXJyYW5kIGlzIHNpbXBseSB1bnJlYWxpc3RpYyBmb3IgYnVzeSBwYXJlbnRzLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBiZWZvcmU6ICdXb3JzZSBzdGlsbCwgYmFubmluZyBvbmUgZXZlcnlkYXkgaXRlbSBzZXRzIGEgZGFuZ2Vyb3VzIHByZWNlZGVudCBmb3IgbXVuaWNpcGFsIG92ZXJyZWFjaC4gJyxcbiAgICAgICAgICBxdW90ZUlkOiAnYzEtYjMnLFxuICAgICAgICAgIGFmdGVyOiAnIFRoZSBjb3VuY2lsIHNob3VsZCBkcm9wIHRoaXMgbWFuZGF0ZSBpbW1lZGlhdGVseSBiZWZvcmUgcmV0YWlsIGZvb3QgdHJhZmZpYyBkaXNhcHBlYXJzLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgcXVvdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEtYTEnLFxuICAgICAgICBwYXNzYWdlOiAnQScsXG4gICAgICAgIHRleHQ6ICdBIHRocmVlLXllYXIgYXVkaXQgYWNyb3NzIDE0IG1pZC1zaXplZCBjaXRpZXMgZm91bmQgdGhhdCBiYWcgb3JkaW5hbmNlcyByZWR1Y2VkIHN0b3JtLWRyYWluIHBsYXN0aWMgbGl0dGVyIGJ5IDYyJSBhbmQgY3V0IGRyYWluYWdlLWNsZWFyaW5nIGNvc3RzIGJ5ICQxODAsMDAwIGFubnVhbGx5LicsXG4gICAgICAgIGNhdGVnb3J5OiAnc3Ryb25nX2V2aWRlbmNlJyxcbiAgICAgICAgaWRlYWxTbG90czogWydzdHJvbmdlc3RfZXZpZGVuY2UnLCAnY29tcGFyYXRpdmVfcG9pbnQnXSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdQcm92aWRlcyB2ZXJpZmlhYmxlIG11bHRpLWNpdHksIG11bHRpLXllYXIgZW1waXJpY2FsIGF1ZGl0IGRhdGEgd2l0aCBzcGVjaWZpYyBwZXJjZW50YWdlcyBhbmQgZG9sbGFyIHNhdmluZ3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEtYTInLFxuICAgICAgICBwYXNzYWdlOiAnQScsXG4gICAgICAgIHRleHQ6ICdhIDIwMjQgUmV0YWlsIEVjb25vbWljcyBJbnN0aXR1dGUgc3R1ZHkgbWVhc3VyZWQgdGhlIG5ldCBwYWNrYWdpbmcgc2hpZnQgYXQganVzdCAkMC4wNCBwZXIgY2hlY2tvdXQgdHJhbnNhY3Rpb24uJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzdHJvbmdfZXZpZGVuY2UnLFxuICAgICAgICBpZGVhbFNsb3RzOiBbJ3N0cm9uZ2VzdF9ldmlkZW5jZScsICdjb21wYXJhdGl2ZV9wb2ludCddLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0RpcmVjdGx5IGFkZHJlc3NlcyB0aGUgZWNvbm9taWMgY291bnRlcmFyZ3VtZW50IHdpdGggYSBjaXRlZCwgcXVhbnRpZmllZCBjb3N0IHN0dWR5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLWEzJyxcbiAgICAgICAgcGFzc2FnZTogJ0EnLFxuICAgICAgICB0ZXh0OiAnVW5kZXIgdGhlIGRyYWZ0IG9yZGluYW5jZSwgaG91c2Vob2xkcyBlbnJvbGxlZCBpbiBTTkFQIG9yIFdJQyByZWNlaXZlIHNpeCBmcmVlIHJldXNhYmxlIHRvdGVzIGFuZCBhcmUgZnVsbHkgZXhlbXB0IGZyb20gdGhlIGZpdmUtY2VudCBwYXBlciBiYWcgZmVlLicsXG4gICAgICAgIGNhdGVnb3J5OiAnc3Ryb25nX2V2aWRlbmNlJyxcbiAgICAgICAgaWRlYWxTbG90czogWydjb21wYXJhdGl2ZV9wb2ludCcsICdzdHJvbmdlc3RfZXZpZGVuY2UnXSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEZW1vbnN0cmF0ZXMgc291bmQgcG9saWN5IHJlYXNvbmluZyBieSBjaXRpbmcgY29uY3JldGUgc3RhdHV0b3J5IHByb3RlY3Rpb25zIGZvciBsb3ctaW5jb21lIGZhbWlsaWVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLWIxJyxcbiAgICAgICAgcGFzc2FnZTogJ0InLFxuICAgICAgICB0ZXh0OiAnVGhpcyBvcmRpbmFuY2UgaXMgY2xlYXJseSBwdXNoZWQgYnkgb3V0LW9mLXRvdWNoIGFjdGl2aXN0cyB3aG8gbmV2ZXIgY2FycnkgZ3JvY2VyaWVzIGZvciBhIGZhbWlseSBvZiBmb3VyLicsXG4gICAgICAgIGNhdGVnb3J5OiAnZmFsbGFjeScsXG4gICAgICAgIGZhbGxhY3lOYW1lOiAnQWQgSG9taW5lbScsXG4gICAgICAgIGlkZWFsU2xvdHM6IFsnd2Vha2VzdF9yZWFzb25pbmcnLCAnY29tcGFyYXRpdmVfcG9pbnQnXSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdBZCBIb21pbmVtIGZhbGxhY3k6IGF0dGFja3MgdGhlIHN1cHBvc2VkIGNoYXJhY3RlciBhbmQgbGlmZXN0eWxlIG9mIHBvbGljeSBzdXBwb3J0ZXJzIGluc3RlYWQgb2YgcmVmdXRpbmcgdGhlaXIgZXZpZGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEtYjInLFxuICAgICAgICBwYXNzYWdlOiAnQicsXG4gICAgICAgIHRleHQ6ICdNeSBjb3VzaW4gd2hvIG1hbmFnZXMgYSBkZWxpIG9uIEZvdXJ0aCBTdHJlZXQgc2F5cyBoYWxmIGhpcyBjdXN0b21lcnMgZm9yZ290IHRoZWlyIHJldXNhYmxlIGJhZ3MgbGFzdCBUdWVzZGF5IGFuZCBsZWZ0IGFubm95ZWQuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICd3ZWFrX2FuZWNkb3RlJyxcbiAgICAgICAgaWRlYWxTbG90czogWyd3ZWFrZXN0X3JlYXNvbmluZycsICdjb21wYXJhdGl2ZV9wb2ludCddLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1dlYWsgYW5lY2RvdGFsIGV2aWRlbmNlOiByZWxpZXMgb24gYSBzaW5nbGUgcmVsYXRpdmVcdTIwMTlzIGluZm9ybWFsIG9ic2VydmF0aW9uIGZyb20gb25lIGRheSByYXRoZXIgdGhhbiByZXByZXNlbnRhdGl2ZSBkYXRhLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLWIzJyxcbiAgICAgICAgcGFzc2FnZTogJ0InLFxuICAgICAgICB0ZXh0OiAnSWYgdGhlIGNpdHkgYmFucyBwbGFzdGljIGJhZ3MgdG9kYXksIG5leHQgeWVhciB0aGV5IHdpbGwgb3V0bGF3IGNhcmRib2FyZCBkZWxpdmVyeSBib3hlcyBhbmQgcGFwZXIgY29mZmVlIGN1cHMgYWx0b2dldGhlci4nLFxuICAgICAgICBjYXRlZ29yeTogJ2ZhbGxhY3knLFxuICAgICAgICBmYWxsYWN5TmFtZTogJ1NsaXBwZXJ5IFNsb3BlJyxcbiAgICAgICAgaWRlYWxTbG90czogWyd3ZWFrZXN0X3JlYXNvbmluZycsICdjb21wYXJhdGl2ZV9wb2ludCddLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1NsaXBwZXJ5IFNsb3BlIGZhbGxhY3k6IHByZWRpY3RzIGFuIGV4dHJlbWUgY2hhaW4gb2YgZnV0dXJlIGJhbnMgd2l0aG91dCBvZmZlcmluZyBhbnkgZXZpZGVuY2UgdGhhdCBvbmUgb3JkaW5hbmNlIGxlYWRzIHRvIHRoZSBvdGhlcnMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB3aW5uZXI6ICdBJyxcbiAgICBleHBlcnRTY29yZXM6IHtcbiAgICAgIEE6IHsgZXZpZGVuY2U6IDUsIGxvZ2ljOiA1LCBmYWxsYWN5OiA1IH0sXG4gICAgICBCOiB7IGV2aWRlbmNlOiAxLCBsb2dpYzogMiwgZmFsbGFjeTogMSB9LFxuICAgIH0sXG4gICAgZXhwZXJ0U3VtbWFyeTpcbiAgICAgICdCcmllZiBBIGlzIHN1YnN0YW50aWFsbHkgYmV0dGVyIHN1cHBvcnRlZCBiZWNhdXNlIGV2ZXJ5IG1ham9yIGNsYWltIHJlc3RzIG9uIHZlcmlmaWFibGUgbXVsdGktY2l0eSBhdWRpdHMsIHF1YW50aWZpZWQgY29zdCBzdHVkaWVzLCBhbmQgY29uY3JldGUgc3RhdHV0b3J5IHByb3Zpc2lvbnMuJyxcbiAgICB3aW5uZXJSYXRpb25hbGU6XG4gICAgICAnQnJpZWYgQSBjaXRlcyBhIDE0LWNpdHkgdGhyZWUteWVhciBzYW5pdGF0aW9uIGF1ZGl0ICg2MiUgbGl0dGVyIGRyb3AsICQxODAsMDAwIHNhdmluZ3MpLCBjb3VudGVycyByZXRhaWwgY29zdCBjb25jZXJucyB3aXRoIGEgJDAuMDQvdHJhbnNhY3Rpb24gc3R1ZHksIGFuZCBkaXJlY3RseSBtaXRpZ2F0ZXMgZXF1aXR5IGNvbmNlcm5zIHZpYSBTTkFQL1dJQyBleGVtcHRpb25zLicsXG4gICAgbG9zZXJXZWFrbmVzczpcbiAgICAgICdCcmllZiBCIHN1cHBsaWVzIHplcm8gdmVyaWZpYWJsZSBkYXRhLCBsZWFuaW5nIGluc3RlYWQgb24gYSBzaW5nbGUgZGVsaSBhbmVjZG90ZSwgYW4gQWQgSG9taW5lbSBhdHRhY2sgKFwib3V0LW9mLXRvdWNoIGFjdGl2aXN0c1wiKSwgYW5kIGEgU2xpcHBlcnkgU2xvcGUgd2FybmluZyBhYm91dCBiYW5uaW5nIGNhcmRib2FyZCBib3hlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZW1vdGUtd29yay1jaXR5LXN0YWZmJyxcbiAgICBjYXNlTnVtYmVyOiAyLFxuICAgIGRvY2tldE51bWJlcjogJ0RPQ0tFVCAjMjAyNi0wMicsXG4gICAgdGl0bGU6ICdSZW1vdGUgV29yayBNYW5kYXRlcyBmb3IgQ2l0eSBTdGFmZicsXG4gICAgdG9waWNUYWc6ICdNdW5pY2lwYWwgT3BlcmF0aW9ucyAmIEJ1ZGdldCcsXG4gICAgcHJvbXB0U3VtbWFyeTpcbiAgICAgICdFdmFsdWF0ZSB3aGljaCBicmllZiBiZXR0ZXIgc3VwcG9ydHMgaXRzIHBvc2l0aW9uIG9uIHdoZXRoZXIgbm9uLXB1YmxpYy1mYWNpbmcgbXVuaWNpcGFsIGVtcGxveWVlcyBzaG91bGQgcmVtYWluIGVsaWdpYmxlIGZvciBzdHJ1Y3R1cmVkIGh5YnJpZCByZW1vdGUgd29yay4nLFxuICAgIHBhc3NhZ2VBOiB7XG4gICAgICBpZDogJ0EnLFxuICAgICAgYXV0aG9yVGl0bGU6ICdCcmllZiBBIFx1MjAxNCBDb21taXR0ZWUgZm9yIEZ1bGwgSW4tUGVyc29uIEdvdmVybmFuY2UnLFxuICAgICAgc3RhbmNlTGFiZWw6ICdPcHBvc2VzIFJlbW90ZSBXb3JrJyxcbiAgICAgIGhlYWRsaW5lOiAnRW1wdHkgRGVza3MgTWVhbiBCcm9rZW4gUHVibGljIFNlcnZpY2UnLFxuICAgICAgcGFyYWdyYXBoczogW1xuICAgICAgICB7XG4gICAgICAgICAgYmVmb3JlOiAnVGF4cGF5ZXJzIGZ1bmQgY2l2aWMgYnVpbGRpbmdzIGJlY2F1c2UgZ292ZXJubWVudCB3b3JrcyBiZXN0IHdoZW4gZXZlcnkgZW1wbG95ZWUgaXMgcGh5c2ljYWxseSB2aXNpYmxlIHVuZGVyIG9uZSByb29mLiAnLFxuICAgICAgICAgIHF1b3RlSWQ6ICdjMi1hMScsXG4gICAgICAgICAgYWZ0ZXI6ICcgWW91IGNhbm5vdCBidWlsZCBjaXZpYyBhY2NvdW50YWJpbGl0eSBvdmVyIGEgd2ViY2FtIGZyb20gc29tZW9uZVx1MjAxOXMga2l0Y2hlbiB0YWJsZS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgYmVmb3JlOiAnUmVzaWRlbnRzIGFyZSBhbHJlYWR5IGZlZWxpbmcgdGhlIGNvbnNlcXVlbmNlcyBvZiByZWxheGVkIGF0dGVuZGFuY2UgcnVsZXMuICcsXG4gICAgICAgICAgcXVvdGVJZDogJ2MyLWEyJyxcbiAgICAgICAgICBhZnRlcjogJyBUaGF0IGFsb25lIHByb3ZlcyB0aGF0IHJlbW90ZSBzY2hlZHVsZXMgYXJlIGNhdXNpbmcgd2lkZXNwcmVhZCBuZWdsZWN0IGFjcm9zcyBldmVyeSBjaXR5IGFnZW5jeS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgYmVmb3JlOiAnVGhlIGNvdW5jaWwgZmFjZXMgYSBzdGFyayBjaG9pY2UgYWJvdXQgdGhlIGZ1dHVyZSBvZiBvdXIgbXVuaWNpcGFsaXR5LiAnLFxuICAgICAgICAgIHF1b3RlSWQ6ICdjMi1hMycsXG4gICAgICAgICAgYWZ0ZXI6ICcgRW5kaW5nIHJlbW90ZSB3b3JrIGFjcm9zcyBhbGwgZGVwYXJ0bWVudHMgaXMgdGhlIG9ubHkgcmVzcG9uc2libGUgcGF0aCBmb3J3YXJkLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgcGFzc2FnZUI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICBhdXRob3JUaXRsZTogJ0JyaWVmIEIgXHUyMDE0IE11bmljaXBhbCBFZmZpY2llbmN5ICYgV29ya2ZvcmNlIFRhc2tmb3JjZScsXG4gICAgICBzdGFuY2VMYWJlbDogJ1N1cHBvcnRzIFN0cnVjdHVyZWQgSHlicmlkJyxcbiAgICAgIGhlYWRsaW5lOiAnRGF0YS1Ecml2ZW4gRmxleGliaWxpdHkgU3RyZW5ndGhlbnMgQ2l0eSBEZWxpdmVyeScsXG4gICAgICBwYXJhZ3JhcGhzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBiZWZvcmU6ICdSYXRoZXIgdGhhbiBndWVzc2luZyB3aGV0aGVyIGh5YnJpZCBzY2hlZHVsZXMgaGVscCBvciBoaW5kZXIgY2l0eSBzZXJ2aWNlcywgdGhlIGNvdW5jaWwgY2FuIHJldmlldyB0d28gZnVsbCB5ZWFycyBvZiBvcGVyYXRpb25hbCBtZXRyaWNzLiAnLFxuICAgICAgICAgIHF1b3RlSWQ6ICdjMi1iMScsXG4gICAgICAgICAgYWZ0ZXI6ICcgTWVhc3VyYWJsZSBvdXRwdXRcdTIwMTRub3QgY2hhaXIgdGltZVx1MjAxNHNob3VsZCBhbmNob3IgcHVibGljLXNlY3RvciBtYW5hZ2VtZW50LicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBiZWZvcmU6ICdGaXNjYWwgZGlzY2lwbGluZSBhbHNvIGZhdm9ycyByZXRhaW5pbmcgc3RydWN0dXJlZCByZW1vdGUgd29yayBmb3IgYmFjay1vZmZpY2UgYW5hbHlzdHMgYW5kIGNsZXJrcy4gJyxcbiAgICAgICAgICBxdW90ZUlkOiAnYzItYjInLFxuICAgICAgICAgIGFmdGVyOiAnIFRob3NlIHJlY3VycmluZyBzYXZpbmdzIHdlcmUgcmVkaXJlY3RlZCB0byByb2FkIHJlcGFpcnMgYW5kIGV4dGVuZGVkIGxpYnJhcnkgaG91cnMuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ1N1cHBvcnRlcnMgb2YgaW4tcGVyc29uIHNlcnZpY2UgcmlnaHRseSBlbXBoYXNpemUgd2Fsay1pbiBhY2Nlc3MgZm9yIHJlc2lkZW50cy4gJyxcbiAgICAgICAgICBxdW90ZUlkOiAnYzItYjMnLFxuICAgICAgICAgIGFmdGVyOiAnIFNlcGFyYXRpbmcgZnJvbnQtZGVzayBjb3ZlcmFnZSBmcm9tIGJhY2stb2ZmaWNlIHByb2Nlc3NpbmcgcHJlc2VydmVzIGFjY2Vzc2liaWxpdHkgd2hpbGUgY2FwdHVyaW5nIGVmZmljaWVuY3kgZ2FpbnMuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICBxdW90ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1hMScsXG4gICAgICAgIHBhc3NhZ2U6ICdBJyxcbiAgICAgICAgdGV4dDogJ0ZvciBvdmVyIGEgY2VudHVyeSwgY2l0eSBjbGVya3Mgd29ya2VkIGZpdmUgZGF5cyBhIHdlZWsgYXQgQ2l0eSBIYWxsLCBhbmQgd2hhdCB3b3JrZWQgZm9yIG91ciBncmFuZHBhcmVudHMgc2hvdWxkIHJlbWFpbiB0aGUgcnVsZSB0b2RheS4nLFxuICAgICAgICBjYXRlZ29yeTogJ2ZhbGxhY3knLFxuICAgICAgICBmYWxsYWN5TmFtZTogJ0FwcGVhbCB0byBUcmFkaXRpb24nLFxuICAgICAgICBpZGVhbFNsb3RzOiBbJ3dlYWtlc3RfcmVhc29uaW5nJywgJ2NvbXBhcmF0aXZlX3BvaW50J10sXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQXBwZWFsIHRvIFRyYWRpdGlvbiBmYWxsYWN5OiBhc3N1bWVzIGEgcG9saWN5IGlzIHN1cGVyaW9yIHNvbGVseSBiZWNhdXNlIGl0IGhhcyBiZWVuIGRvbmUgdGhhdCB3YXkgaGlzdG9yaWNhbGx5LCBpZ25vcmluZyBtb2Rlcm4gZGF0YS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1hMicsXG4gICAgICAgIHBhc3NhZ2U6ICdBJyxcbiAgICAgICAgdGV4dDogJ0xhc3QgbW9udGgsIHR3byBwZXJtaXQgZW1haWxzIGluIHRoZSB6b25pbmcgb2ZmaWNlIHdlbnQgdW5hbnN3ZXJlZCBmb3IgZm91ciBkYXlzIHdoaWxlIHN0YWZmIHdlcmUgd29ya2luZyBmcm9tIGhvbWUuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICd3ZWFrX2FuZWNkb3RlJyxcbiAgICAgICAgZmFsbGFjeU5hbWU6ICdIYXN0eSBHZW5lcmFsaXphdGlvbicsXG4gICAgICAgIGlkZWFsU2xvdHM6IFsnd2Vha2VzdF9yZWFzb25pbmcnLCAnY29tcGFyYXRpdmVfcG9pbnQnXSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdIYXN0eSBHZW5lcmFsaXphdGlvbiAvIFdlYWsgQW5lY2RvdGU6IGV4dHJhcG9sYXRlcyB0d28gZGVsYXllZCBlbWFpbHMgaW4gb25lIG9mZmljZSBpbnRvIFwid2lkZXNwcmVhZCBuZWdsZWN0IGFjcm9zcyBldmVyeSBjaXR5IGFnZW5jeS5cIicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLWEzJyxcbiAgICAgICAgcGFzc2FnZTogJ0EnLFxuICAgICAgICB0ZXh0OiAnRWl0aGVyIGV2ZXJ5IG11bmljaXBhbCB3b3JrZXIgcmVwb3J0cyB0byBDaXR5IEhhbGwgZml2ZSBkYXlzIGEgd2Vlaywgb3IgcHVibGljIHRydXN0IGluIGxvY2FsIGdvdmVybm1lbnQgd2lsbCBjb2xsYXBzZSBjb21wbGV0ZWx5LicsXG4gICAgICAgIGNhdGVnb3J5OiAnZmFsbGFjeScsXG4gICAgICAgIGZhbGxhY3lOYW1lOiAnRmFsc2UgRGlsZW1tYScsXG4gICAgICAgIGlkZWFsU2xvdHM6IFsnd2Vha2VzdF9yZWFzb25pbmcnLCAnY29tcGFyYXRpdmVfcG9pbnQnXSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdGYWxzZSBEaWxlbW1hIGZhbGxhY3k6IHByZXNlbnRzIG9ubHkgdHdvIGV4dHJlbWUgb3V0Y29tZXMgd2hpbGUgaWdub3JpbmcgYmFsYW5jZWQgbWlkZGxlLWdyb3VuZCBvcHRpb25zIGxpa2Ugc3RydWN0dXJlZCBoeWJyaWQgc2NoZWR1bGVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLWIxJyxcbiAgICAgICAgcGFzc2FnZTogJ0InLFxuICAgICAgICB0ZXh0OiAnQSAyNC1tb250aCBwcm9kdWN0aXZpdHkgYXVkaXQgb2YgMSwyMDAgY2xlcmljYWwgc3RhZmYgc2hvd2VkIHRoYXQgaHlicmlkIHRlYW1zIHByb2Nlc3NlZCBidWlsZGluZyBwZXJtaXRzIDExJSBmYXN0ZXIgYW5kIGxvZ2dlZCAxOCUgZmV3ZXIgc2ljayBkYXlzLicsXG4gICAgICAgIGNhdGVnb3J5OiAnc3Ryb25nX2V2aWRlbmNlJyxcbiAgICAgICAgaWRlYWxTbG90czogWydzdHJvbmdlc3RfZXZpZGVuY2UnLCAnY29tcGFyYXRpdmVfcG9pbnQnXSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdTdHJvbmcgdmVyaWZpYWJsZSBldmlkZW5jZTogY2l0ZXMgYSBsYXJnZS1zY2FsZSAoMSwyMDAtd29ya2VyKSwgMjQtbW9udGggbXVuaWNpcGFsIGF1ZGl0IHdpdGggY29uY3JldGUgcGVyZm9ybWFuY2UgbWV0cmljcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1iMicsXG4gICAgICAgIHBhc3NhZ2U6ICdCJyxcbiAgICAgICAgdGV4dDogJ0FjY29yZGluZyB0byB0aGUgQ2l0eSBDb21wdHJvbGxlclx1MjAxOXMgYXVkaXRlZCBsZWRnZXIsIGNvbnNvbGlkYXRpbmcgbGVhc2VkIGFubmV4IHNwYWNlIHNhdmVkICQxLjQgbWlsbGlvbiBwZXIgeWVhciBpbiByZW50IGFuZCB1dGlsaXRpZXMuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzdHJvbmdfZXZpZGVuY2UnLFxuICAgICAgICBpZGVhbFNsb3RzOiBbJ3N0cm9uZ2VzdF9ldmlkZW5jZScsICdjb21wYXJhdGl2ZV9wb2ludCddLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1ZlcmlmaWFibGUgZmlzY2FsIGV2aWRlbmNlIGZyb20gYW4gYXV0aG9yaXRhdGl2ZSBpbmRlcGVuZGVudCBvZmZpY2UgKHRoZSBDaXR5IENvbXB0cm9sbGVyXHUyMDE5cyBhdWRpdGVkIGxlZGdlcikuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzItYjMnLFxuICAgICAgICBwYXNzYWdlOiAnQicsXG4gICAgICAgIHRleHQ6ICdUaGUgaHlicmlkIHBvbGljeSByZXF1aXJlcyAxMDAlIGluLXBlcnNvbiBzdGFmZmluZyBhdCBhbGwgcHVibGljLWZhY2luZyBzZXJ2aWNlIGNvdW50ZXJzIE1vbmRheSB0aHJvdWdoIEZyaWRheSB3aGlsZSBsaW1pdGluZyByZW1vdGUgZGF5cyB0byBiYWNrLW9mZmljZSByb2xlcy4nLFxuICAgICAgICBjYXRlZ29yeTogJ3N0cm9uZ19ldmlkZW5jZScsXG4gICAgICAgIGlkZWFsU2xvdHM6IFsnY29tcGFyYXRpdmVfcG9pbnQnLCAnc3Ryb25nZXN0X2V2aWRlbmNlJ10sXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRGlyZWN0bHkgYWRkcmVzc2VzIHRoZSBvcHBvc2luZyBjb25jZXJuIGFib3V0IHdhbGstaW4gcmVzaWRlbnQgYWNjZXNzIHdpdGggYSBzcGVjaWZpYyBvcGVyYXRpb25hbCBzYWZlZ3VhcmQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB3aW5uZXI6ICdCJyxcbiAgICBleHBlcnRTY29yZXM6IHtcbiAgICAgIEE6IHsgZXZpZGVuY2U6IDEsIGxvZ2ljOiAxLCBmYWxsYWN5OiAxIH0sXG4gICAgICBCOiB7IGV2aWRlbmNlOiA1LCBsb2dpYzogNSwgZmFsbGFjeTogNSB9LFxuICAgIH0sXG4gICAgZXhwZXJ0U3VtbWFyeTpcbiAgICAgICdCcmllZiBCIGlzIGZhciBiZXR0ZXIgc3VwcG9ydGVkLCBncm91bmRpbmcgaXRzIGh5YnJpZC13b3JrIGNhc2UgaW4gYSAyNC1tb250aCB3b3JrZm9yY2UgYXVkaXQsIENvbXB0cm9sbGVyLXZlcmlmaWVkIHNhdmluZ3MsIGFuZCBjbGVhciBmcm9udC1kZXNrIHNlcnZpY2UgZ3VhcmFudGVlcy4nLFxuICAgIHdpbm5lclJhdGlvbmFsZTpcbiAgICAgICdCcmllZiBCIGJhY2tzIGl0cyBjbGFpbSB3aXRoIGEgMSwyMDAtZW1wbG95ZWUgcHJvZHVjdGl2aXR5IGF1ZGl0ICgrMTElIHBlcm1pdCBzcGVlZCksICQxLjRNIGluIENvbXB0cm9sbGVyLWF1ZGl0ZWQgbGVhc2Ugc2F2aW5ncywgYW5kIGV4cGxpY2l0bHkgcmVmdXRlcyBzZXJ2aWNlIGNvbmNlcm5zIGJ5IG1hbmRhdGluZyBmdWxsIGZyb250LWRlc2sgc3RhZmZpbmcuJyxcbiAgICBsb3NlcldlYWtuZXNzOlxuICAgICAgJ0JyaWVmIEEgb2ZmZXJzIG5vIHN5c3RlbS13aWRlIGRhdGEsIHJlbHlpbmcgb24gYW4gQXBwZWFsIHRvIFRyYWRpdGlvbiAoXCJ3b3JrZWQgZm9yIG91ciBncmFuZHBhcmVudHNcIiksIGEgSGFzdHkgR2VuZXJhbGl6YXRpb24gZnJvbSB0d28gZGVsYXllZCBlbWFpbHMsIGFuZCBhIEZhbHNlIERpbGVtbWEgKFwiZWl0aGVyIDUgZGF5cyBpbi1vZmZpY2Ugb3IgdHJ1c3QgY29sbGFwc2VzXCIpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3llYXItcm91bmQtc2Nob29saW5nJyxcbiAgICBjYXNlTnVtYmVyOiAzLFxuICAgIGRvY2tldE51bWJlcjogJ0RPQ0tFVCAjMjAyNi0wMycsXG4gICAgdGl0bGU6ICdZZWFyLVJvdW5kIFNjaG9vbGluZyBQaWxvdCcsXG4gICAgdG9waWNUYWc6ICdQdWJsaWMgRWR1Y2F0aW9uIFBvbGljeScsXG4gICAgcHJvbXB0U3VtbWFyeTpcbiAgICAgICdEZXRlcm1pbmUgd2hpY2ggYnJpZWYgcHJlc2VudHMgc3Ryb25nZXIgZXZpZGVuY2UgYW5kIHNvdW5kZXIgbG9naWMgcmVnYXJkaW5nIGEgYmFsYW5jZWQtY2FsZW5kYXIgcGlsb3QgKHNob3J0ZXIgc3VtbWVyIGJyZWFrIHBhaXJlZCB3aXRoIHJlZ3VsYXIgdHdvLXdlZWsgaW50ZXJzZXNzaW9ucykuJyxcbiAgICBwYXNzYWdlQToge1xuICAgICAgaWQ6ICdBJyxcbiAgICAgIGF1dGhvclRpdGxlOiAnQnJpZWYgQSBcdTIwMTQgU3RhdGUgRWR1Y2F0aW9uIFJlc2VhcmNoIENvbnNvcnRpdW0nLFxuICAgICAgc3RhbmNlTGFiZWw6ICdTdXBwb3J0cyBCYWxhbmNlZCBDYWxlbmRhcicsXG4gICAgICBoZWFkbGluZTogJ1Nob3J0ZXIgR2FwcyBQcm90ZWN0IExlYXJuaW5nIEdhaW5zJyxcbiAgICAgIHBhcmFncmFwaHM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ0xvbmcgdGVuLXdlZWsgc3VtbWVyIGJyZWFrcyBjcmVhdGUgbWVhc3VyYWJsZSBhY2FkZW1pYyByZWdyZXNzaW9uLCBlc3BlY2lhbGx5IGluIGVhcmx5IGxpdGVyYWN5LiAnLFxuICAgICAgICAgIHF1b3RlSWQ6ICdjMy1hMScsXG4gICAgICAgICAgYWZ0ZXI6ICcgRGlzdHJpYnV0aW5nIHRoZSBzYW1lIDE4MCBpbnN0cnVjdGlvbmFsIGRheXMgYWNyb3NzIGZvdXIgcXVhcnRlcnMga2VlcHMgZm91bmRhdGlvbmFsIHNraWxscyBhY3RpdmUuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ0Rpc3RyaWN0IHRydXN0ZWVzIHJpZ2h0bHkgYXNrIHdoZXRoZXIgcnVubmluZyBidWlsZGluZ3MgaW4gSnVseSB3aWxsIHN0cmFpbiB1dGlsaXR5IGJ1ZGdldHMuICcsXG4gICAgICAgICAgcXVvdGVJZDogJ2MzLWEyJyxcbiAgICAgICAgICBhZnRlcjogJyBDYXJlZnVsIHNjaGVkdWxpbmcgcHJldmVudHMgdGhlIGNhbGVuZGFyIHNoaWZ0IGZyb20gYmVjb21pbmcgYW4gdW5mdW5kZWQgbWFuZGF0ZS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgYmVmb3JlOiAnU3RhZmYgYnVybm91dCBpcyBhbm90aGVyIGZhY3RvciB0aGF0IGRpcmVjdGx5IGFmZmVjdHMgY2xhc3Nyb29tIHF1YWxpdHkuICcsXG4gICAgICAgICAgcXVvdGVJZDogJ2MzLWEzJyxcbiAgICAgICAgICBhZnRlcjogJyBQaWxvdGluZyB0aGUgc2NoZWR1bGUgaW4gdGhyZWUgdm9sdW50ZWVyIHNjaG9vbHMgbGV0cyB0aGUgZGlzdHJpY3QgbWVhc3VyZSBsb2NhbCBvdXRjb21lcyBiZWZvcmUgZXhwYW5kaW5nLicsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgcGFzc2FnZUI6IHtcbiAgICAgIGlkOiAnQicsXG4gICAgICBhdXRob3JUaXRsZTogJ0JyaWVmIEIgXHUyMDE0IFNhdmUgT3VyIFRyYWRpdGlvbmFsIFN1bW1lciBDb2FsaXRpb24nLFxuICAgICAgc3RhbmNlTGFiZWw6ICdPcHBvc2VzIEJhbGFuY2VkIENhbGVuZGFyJyxcbiAgICAgIGhlYWRsaW5lOiAnS2VlcCBTdW1tZXIgSW50YWN0IGZvciBGYW1pbGllcyBhbmQgWW91dGgnLFxuICAgICAgcGFyYWdyYXBoczogW1xuICAgICAgICB7XG4gICAgICAgICAgYmVmb3JlOiAnQ2hpbGRob29kIHNob3VsZCBub3QgYmUgZW5naW5lZXJlZCBieSBzcHJlYWRzaGVldHMuICcsXG4gICAgICAgICAgcXVvdGVJZDogJ2MzLWIxJyxcbiAgICAgICAgICBhZnRlcjogJyBGYW1pbGllcyBjaGVyaXNoIHRob3NlIGxvbmcgc3VtbWVyIG1vbnRocywgYW5kIGRpc3J1cHRpbmcgdGhlbSB3aWxsIGRpdmlkZSB0aGUgZW50aXJlIGNvbW11bml0eS4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgYmVmb3JlOiAnU3VwcG9ydGVycyBjbGFpbSBhIGJhbGFuY2VkIGNhbGVuZGFyIGhlbHBzIHN0dWRlbnRzLCB5ZXQgdGhlaXIgcmVhbCBhZ2VuZGEgaXMgZGVlcGx5IHRyb3VibGluZy4gJyxcbiAgICAgICAgICBxdW90ZUlkOiAnYzMtYjInLFxuICAgICAgICAgIGFmdGVyOiAnIFBhcmVudHMgZGVzZXJ2ZSB0aGUgZnJlZWRvbSB0byBwbGFuIHRyaXBzIHdpdGhvdXQgYnVyZWF1Y3JhdHMgZGljdGF0aW5nIGV2ZXJ5IHdlZWsgb2YgdGhlIHllYXIuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGJlZm9yZTogJ0xvY2FsIHlvdXRoIHByb2dyYW1zIHdvdWxkIGFsc28gc3VmZmVyIHVuZGVyIGFuIHVuZmFtaWxpYXIgc2NoZWR1bGUuICcsXG4gICAgICAgICAgcXVvdGVJZDogJ2MzLWIzJyxcbiAgICAgICAgICBhZnRlcjogJyBXaHkgdGFtcGVyIHdpdGggYSBzY2hvb2wgY2FsZW5kYXIgdGhhdCBjb21tdW5pdGllcyBoYXZlIGVuam95ZWQgZm9yIGdlbmVyYXRpb25zPycsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAgcXVvdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMtYTEnLFxuICAgICAgICBwYXNzYWdlOiAnQScsXG4gICAgICAgIHRleHQ6ICdMb25naXR1ZGluYWwgc3RhdGUgYXNzZXNzbWVudCBkYXRhIGZyb20gMTggYmFsYW5jZWQtY2FsZW5kYXIgZGlzdHJpY3RzIHJlY29yZGVkIGEgMTQlIHJlZHVjdGlvbiBpbiBzdW1tZXIgcmVhZGluZyBsb3NzIGFtb25nIFRpdGxlIEkgZWxlbWVudGFyeSBzdHVkZW50cy4nLFxuICAgICAgICBjYXRlZ29yeTogJ3N0cm9uZ19ldmlkZW5jZScsXG4gICAgICAgIGlkZWFsU2xvdHM6IFsnc3Ryb25nZXN0X2V2aWRlbmNlJywgJ2NvbXBhcmF0aXZlX3BvaW50J10sXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnSGlnaC1xdWFsaXR5IGxvbmdpdHVkaW5hbCBzdGF0ZSBhc3Nlc3NtZW50IGRhdGEgYWNyb3NzIDE4IGRpc3RyaWN0cyB3aXRoIGEgbWVhc3VyYWJsZSBhY2FkZW1pYyBvdXRjb21lLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLWEyJyxcbiAgICAgICAgcGFzc2FnZTogJ0EnLFxuICAgICAgICB0ZXh0OiAnQSBjb250cm9sbGVkIGZhY2lsaXRpZXMgYXVkaXQgYWNyb3NzIGZvdXIgbmVpZ2hib3JpbmcgZGlzdHJpY3RzIGZvdW5kIGFubnVhbCBIVkFDIGNvc3RzIHJlbWFpbmVkIHdpdGhpbiAxLjIlIG9mIHRyYWRpdGlvbmFsIGNhbGVuZGFycyBiZWNhdXNlIGJ1aWxkaW5ncyBjbG9zZWQgZHVyaW5nIHBlYWsgYXV0dW1uIGFuZCBzcHJpbmcgd2Vla3MuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzdHJvbmdfZXZpZGVuY2UnLFxuICAgICAgICBpZGVhbFNsb3RzOiBbJ3N0cm9uZ2VzdF9ldmlkZW5jZScsICdjb21wYXJhdGl2ZV9wb2ludCddLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1Byb2FjdGl2ZWx5IGFkZHJlc3NlcyB0aGUgYnVkZ2V0L3V0aWxpdHkgY291bnRlcmFyZ3VtZW50IHVzaW5nIGEgY29udHJvbGxlZCBtdWx0aS1kaXN0cmljdCBmYWNpbGl0aWVzIGF1ZGl0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLWEzJyxcbiAgICAgICAgcGFzc2FnZTogJ0EnLFxuICAgICAgICB0ZXh0OiAnSW4gYSBzdXJ2ZXkgb2YgODQwIGVkdWNhdG9ycyB3aG8gdGF1Z2h0IHVuZGVyIGJvdGggY2FsZW5kYXJzLCA3MSUgcmVwb3J0ZWQgbG93ZXIgbWlkLXllYXIgZmF0aWd1ZSBkdWUgdG8gc2NoZWR1bGVkIHR3by13ZWVrIGludGVyc2Vzc2lvbiBicmVha3MuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdzdHJvbmdfZXZpZGVuY2UnLFxuICAgICAgICBpZGVhbFNsb3RzOiBbJ2NvbXBhcmF0aXZlX3BvaW50JywgJ3N0cm9uZ2VzdF9ldmlkZW5jZSddLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1VzZXMgYSBzdWJzdGFudGlhbCBzYW1wbGUgc2l6ZSAoODQwIGVkdWNhdG9ycyB3aXRoIGRpcmVjdCBjb21wYXJhdGl2ZSBleHBlcmllbmNlKSB0byBzdXBwb3J0IHdvcmtmb3JjZSBzdXN0YWluYWJpbGl0eS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMy1iMScsXG4gICAgICAgIHBhc3NhZ2U6ICdCJyxcbiAgICAgICAgdGV4dDogJ0V2ZXJ5b25lIGluIHRvd24gYWxyZWFkeSBrbm93cyB0aGF0IGtpZHMgbmVlZCB0aHJlZSBzdHJhaWdodCBtb250aHMgb2ZmIHRvIGRlY29tcHJlc3MgYW5kIGVuam95IGJlaW5nIGtpZHMuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdmYWxsYWN5JyxcbiAgICAgICAgZmFsbGFjeU5hbWU6ICdCYW5kd2Fnb24nLFxuICAgICAgICBpZGVhbFNsb3RzOiBbJ3dlYWtlc3RfcmVhc29uaW5nJywgJ2NvbXBhcmF0aXZlX3BvaW50J10sXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQmFuZHdhZ29uIGZhbGxhY3kgKFwiRXZlcnlvbmUgaW4gdG93biBrbm93c1wiKTogdHJlYXRzIGFzc3VtZWQgcG9wdWxhciBvcGluaW9uIGFzIHByb29mIGluc3RlYWQgb2YgY2l0aW5nIGRldmVsb3BtZW50YWwgb3IgYWNhZGVtaWMgcmVzZWFyY2guJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMtYjInLFxuICAgICAgICBwYXNzYWdlOiAnQicsXG4gICAgICAgIHRleHQ6ICdQcm9wb25lbnRzIG9mIHllYXItcm91bmQgc2Nob29saW5nIHdhbnQgdG8gdHJhcCBjaGlsZHJlbiBpbiBjbGFzc3Jvb21zIDM2NSBkYXlzIGEgeWVhciBhbmQgY2FuY2VsIGZhbWlseSB2YWNhdGlvbnMgYWx0b2dldGhlci4nLFxuICAgICAgICBjYXRlZ29yeTogJ2ZhbGxhY3knLFxuICAgICAgICBmYWxsYWN5TmFtZTogJ1N0cmF3bWFuJyxcbiAgICAgICAgaWRlYWxTbG90czogWyd3ZWFrZXN0X3JlYXNvbmluZycsICdjb21wYXJhdGl2ZV9wb2ludCddLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1N0cmF3bWFuIGZhbGxhY3k6IGRpc3RvcnRzIGEgMTgwLWRheSBiYWxhbmNlZCBjYWxlbmRhciB3aXRoIHR3by13ZWVrIGludGVyc2Vzc2lvbnMgaW50byBcIjM2NSBkYXlzIGEgeWVhclwiIHdpdGggbm8gdmFjYXRpb25zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLWIzJyxcbiAgICAgICAgcGFzc2FnZTogJ0InLFxuICAgICAgICB0ZXh0OiAnVGhlIGRpcmVjdG9yIG9mIFBpbmUgQ3JlZWsgRGF5IENhbXAgdG9sZCBtZSBoZSB3b3JyaWVzIGhpcyBKdWx5IGVucm9sbG1lbnQgY291bGQgZGlwIGlmIHRoZSBwaWxvdCBtb3ZlcyBmb3J3YXJkLicsXG4gICAgICAgIGNhdGVnb3J5OiAnd2Vha19hbmVjZG90ZScsXG4gICAgICAgIGlkZWFsU2xvdHM6IFsnd2Vha2VzdF9yZWFzb25pbmcnLCAnY29tcGFyYXRpdmVfcG9pbnQnXSxcbiAgICAgICAgZXhwbGFuYXRpb246ICdXZWFrIGFuZWNkb3RhbCBldmlkZW5jZTogY2l0ZXMgb25lIGNhbXAgZGlyZWN0b3JcdTIwMTlzIHNwZWN1bGF0aXZlIHdvcnJ5IHJhdGhlciB0aGFuIGJyb2FkZXIgY29tbXVuaXR5IG9yIGVjb25vbWljIGltcGFjdCBkYXRhLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgd2lubmVyOiAnQScsXG4gICAgZXhwZXJ0U2NvcmVzOiB7XG4gICAgICBBOiB7IGV2aWRlbmNlOiA1LCBsb2dpYzogNSwgZmFsbGFjeTogNSB9LFxuICAgICAgQjogeyBldmlkZW5jZTogMSwgbG9naWM6IDEsIGZhbGxhY3k6IDEgfSxcbiAgICB9LFxuICAgIGV4cGVydFN1bW1hcnk6XG4gICAgICAnQnJpZWYgQSBkZWxpdmVycyBhIHJpZ29yb3VzLCBldmlkZW5jZS1iYWNrZWQgY2FzZSB1c2luZyBsb25naXR1ZGluYWwgcmVhZGluZyBkYXRhLCBjb250cm9sbGVkIHV0aWxpdHkgYXVkaXRzLCBhbmQgYSBsYXJnZSBlZHVjYXRvciBzdXJ2ZXksIHdoaWxlIEJyaWVmIEIgZGlzdG9ydHMgdGhlIHByb3Bvc2FsLicsXG4gICAgd2lubmVyUmF0aW9uYWxlOlxuICAgICAgJ0JyaWVmIEEgY2l0ZXMgMTgtZGlzdHJpY3QgbG9uZ2l0dWRpbmFsIGRhdGEgKDE0JSBsZXNzIHN1bW1lciByZWFkaW5nIGxvc3MpLCBhZGRyZXNzZXMgSFZBQyBjb3N0IG9iamVjdGlvbnMgd2l0aCBhIGNvbnRyb2xsZWQgYXVkaXQgKDEuMiUgdmFyaWFuY2UpLCBhbmQgYmFja3MgdGVhY2hlciB3ZWxsLWJlaW5nIHdpdGggYW4gODQwLWVkdWNhdG9yIHN1cnZleS4nLFxuICAgIGxvc2VyV2Vha25lc3M6XG4gICAgICAnQnJpZWYgQiByZWxpZXMgb24gYSBTdHJhd21hbiBkaXN0b3J0aW9uIChcIjM2NSBkYXlzIGEgeWVhclwiIGRlc3BpdGUgaWRlbnRpY2FsIDE4MCBpbnN0cnVjdGlvbmFsIGRheXMpLCBhIEJhbmR3YWdvbiBhcHBlYWwgKFwiRXZlcnlvbmUgaW4gdG93biBrbm93c1wiKSwgYW5kIGEgc2luZ2xlIHNwZWN1bGF0aXZlIGNhbXAgZGlyZWN0b3IgYW5lY2RvdGUuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHtcbiAgQ2FzZURhdGEsXG4gIENhc2VFdmFsdWF0aW9uLFxuICBDYXNlV29ya1N0YXRlLFxuICBDcml0ZXJpb25TY29yZXMsXG4gIE91dGxpbmVTbG90S2V5LFxuICBRdW90ZUNhdGVnb3J5LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE9VVExJTkVfU0xPVF9NRVRBOiBSZWNvcmQ8XG4gIE91dGxpbmVTbG90S2V5LFxuICB7IGxhYmVsOiBzdHJpbmc7IHNob3J0TGFiZWw6IHN0cmluZzsgaGludDogc3RyaW5nIH1cbj4gPSB7XG4gIHN0cm9uZ2VzdF9ldmlkZW5jZToge1xuICAgIGxhYmVsOiAnU3Ryb25nZXN0IFZlcmlmaWFibGUgRXZpZGVuY2UnLFxuICAgIHNob3J0TGFiZWw6ICdTdHJvbmdlc3QgRXZpZGVuY2UnLFxuICAgIGhpbnQ6ICdDaXRlIGEgcXVvdGUgYmFja2VkIGJ5IHZlcmlmaWFibGUgZGF0YSwgYXVkaXRzLCBvciBzdHVkaWVzLicsXG4gIH0sXG4gIHdlYWtlc3RfcmVhc29uaW5nOiB7XG4gICAgbGFiZWw6ICdXZWFrZXN0IFJlYXNvbmluZyAvIEZhbGxhY3knLFxuICAgIHNob3J0TGFiZWw6ICdGYWxsYWN5IC8gV2VhayBDbGFpbScsXG4gICAgaGludDogJ0NpdGUgYSBxdW90ZSBleHBvc2luZyBhIGxvZ2ljYWwgZmFsbGFjeSBvciB1bnN1cHBvcnRlZCBhbmVjZG90ZS4nLFxuICB9LFxuICBjb21wYXJhdGl2ZV9wb2ludDoge1xuICAgIGxhYmVsOiAnS2V5IENvbXBhcmF0aXZlIFBvaW50JyxcbiAgICBzaG9ydExhYmVsOiAnQ29tcGFyYXRpdmUgUG9pbnQnLFxuICAgIGhpbnQ6ICdDaXRlIGEgc2Vjb25kIHF1b3RlIHRoYXQgY29udHJhc3RzIGV2aWRlbmNlIHF1YWxpdHkgb3IgcG9saWN5IHJpZ29yLicsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gdG90YWxQYXNzYWdlU2NvcmUoc2NvcmVzOiBDcml0ZXJpb25TY29yZXMpOiBudW1iZXIge1xuICByZXR1cm4gc2NvcmVzLmV2aWRlbmNlICsgc2NvcmVzLmxvZ2ljICsgc2NvcmVzLmZhbGxhY3k7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSYW5rVGl0bGUoc2NvcmU6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChzY29yZSA+PSA5MCkgcmV0dXJuICdTdXByZW1lIEV2aWRlbmNlIEp1cmlzdCc7XG4gIGlmIChzY29yZSA+PSA3NSkgcmV0dXJuICdTZW5pb3IgUkxBIEV2YWx1YXRvcic7XG4gIGlmIChzY29yZSA+PSA1NSkgcmV0dXJuICdBc3NvY2lhdGUgQmVuY2ggQ2xlcmsnO1xuICByZXR1cm4gJ0p1bmlvciBSZXZpZXdlcic7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRDYXRlZ29yeUxhYmVsKGNhdDogUXVvdGVDYXRlZ29yeSk6IHN0cmluZyB7XG4gIHN3aXRjaCAoY2F0KSB7XG4gICAgY2FzZSAnc3Ryb25nX2V2aWRlbmNlJzpcbiAgICAgIHJldHVybiAnU3Ryb25nIEV2aWRlbmNlJztcbiAgICBjYXNlICd3ZWFrX2FuZWNkb3RlJzpcbiAgICAgIHJldHVybiAnV2VhayAvIEFuZWNkb3RhbCc7XG4gICAgY2FzZSAnZmFsbGFjeSc6XG4gICAgICByZXR1cm4gJ0xvZ2ljYWwgRmFsbGFjeSc7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQ2FzZShjYXNlRGF0YTogQ2FzZURhdGEsIHdvcms6IENhc2VXb3JrU3RhdGUpOiBDYXNlRXZhbHVhdGlvbiB7XG4gIGNvbnN0IHBsYXllcldpbm5lciA9IHdvcmsuc2VsZWN0ZWRWZXJkaWN0ID8/ICdBJztcbiAgY29uc3QgdmVyZGljdENvcnJlY3QgPSBwbGF5ZXJXaW5uZXIgPT09IGNhc2VEYXRhLndpbm5lcjtcbiAgY29uc3QgdmVyZGljdFBvaW50cyA9IHZlcmRpY3RDb3JyZWN0ID8gNDAgOiAwO1xuXG4gIC8vIFJ1YnJpYyBhbGlnbm1lbnQgKDAuLjMwKTogY29tcGFyZSBhbGwgNiBzbGlkZXJzIChtYXggZGlmZiA9IDQgZWFjaCAtPiAyNCB0b3RhbClcbiAgLy8gQWxzbyByZXdhcmQgY29ycmVjdCByZWxhdGl2ZSBkaXJlY3Rpb24gKHdpbm5lciBzY29yZWQgaGlnaGVyIHRoYW4gbG9zZXIpXG4gIGNvbnN0IGRpZmZzID0gW1xuICAgIE1hdGguYWJzKHdvcmsuc2NvcmVzLkEuZXZpZGVuY2UgLSBjYXNlRGF0YS5leHBlcnRTY29yZXMuQS5ldmlkZW5jZSksXG4gICAgTWF0aC5hYnMod29yay5zY29yZXMuQS5sb2dpYyAtIGNhc2VEYXRhLmV4cGVydFNjb3Jlcy5BLmxvZ2ljKSxcbiAgICBNYXRoLmFicyh3b3JrLnNjb3Jlcy5BLmZhbGxhY3kgLSBjYXNlRGF0YS5leHBlcnRTY29yZXMuQS5mYWxsYWN5KSxcbiAgICBNYXRoLmFicyh3b3JrLnNjb3Jlcy5CLmV2aWRlbmNlIC0gY2FzZURhdGEuZXhwZXJ0U2NvcmVzLkIuZXZpZGVuY2UpLFxuICAgIE1hdGguYWJzKHdvcmsuc2NvcmVzLkIubG9naWMgLSBjYXNlRGF0YS5leHBlcnRTY29yZXMuQi5sb2dpYyksXG4gICAgTWF0aC5hYnMod29yay5zY29yZXMuQi5mYWxsYWN5IC0gY2FzZURhdGEuZXhwZXJ0U2NvcmVzLkIuZmFsbGFjeSksXG4gIF07XG4gIGNvbnN0IHRvdGFsRGlmZiA9IGRpZmZzLnJlZHVjZSgoYWNjLCBkKSA9PiBhY2MgKyBkLCAwKTtcbiAgLy8gR2VuZXJvdXMgY3VydmU6IGRpZmYgPD0gMyBnZXRzIGZ1bGwgMzAgcHRzLCBkZWdyYWRlcyBzbW9vdGhseVxuICBjb25zdCBydWJyaWNQb2ludHMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzMCwgTWF0aC5yb3VuZCgzMCAtIE1hdGgubWF4KDAsIHRvdGFsRGlmZiAtIDMpICogMi4wKSkpO1xuXG4gIC8vIFF1b3RlIGxvY2tlciBhY2N1cmFjeSAoMC4uMTUpXG4gIGNvbnN0IHF1b3RlQXVkaXRzID0gY2FzZURhdGEucXVvdGVzLm1hcCgocSkgPT4ge1xuICAgIGNvbnN0IGxvY2tlZEVudHJ5ID0gd29yay5sb2NrZWRRdW90ZXNbcS5pZF07XG4gICAgY29uc3QgbG9ja2VkID0gQm9vbGVhbihsb2NrZWRFbnRyeSk7XG4gICAgY29uc3QgcGxheWVyQ2F0ZWdvcnkgPSBsb2NrZWRFbnRyeSA/IGxvY2tlZEVudHJ5LnBsYXllckNhdGVnb3J5IDogbnVsbDtcbiAgICAvLyBBbGxvdyBtaW5vciBudWFuY2U6IHdlYWtfYW5lY2RvdGUgd2l0aCBhIGZhbGxhY3lOYW1lIChsaWtlIEhhc3R5IEdlbmVyYWxpemF0aW9uKSBhY2NlcHRzIGVpdGhlciB3ZWFrX2FuZWNkb3RlIG9yIGZhbGxhY3lcbiAgICBjb25zdCBjYXRlZ29yeUNvcnJlY3QgPVxuICAgICAgbG9ja2VkICYmXG4gICAgICAocGxheWVyQ2F0ZWdvcnkgPT09IHEuY2F0ZWdvcnkgfHxcbiAgICAgICAgKHEuZmFsbGFjeU5hbWUgIT0gbnVsbCAmJlxuICAgICAgICAgIChwbGF5ZXJDYXRlZ29yeSA9PT0gJ2ZhbGxhY3knIHx8IHBsYXllckNhdGVnb3J5ID09PSAnd2Vha19hbmVjZG90ZScpKSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHF1b3RlOiBxLFxuICAgICAgbG9ja2VkLFxuICAgICAgcGxheWVyQ2F0ZWdvcnksXG4gICAgICBjYXRlZ29yeUNvcnJlY3QsXG4gICAgfTtcbiAgfSk7XG5cbiAgY29uc3QgY29ycmVjdFRhZ2dlZCA9IHF1b3RlQXVkaXRzLmZpbHRlcigoYSkgPT4gYS5jYXRlZ29yeUNvcnJlY3QpLmxlbmd0aDtcbiAgY29uc3QgbG9ja2VkQ291bnQgPSBxdW90ZUF1ZGl0cy5maWx0ZXIoKGEpID0+IGEubG9ja2VkKS5sZW5ndGg7XG4gIC8vIDIuNSBwdHMgcGVyIGFjY3VyYXRlbHkgdGFnZ2VkIHF1b3RlICh1cCB0byAxNSksIHBsdXMgc21hbGwgY3JlZGl0IGlmIGxvY2tlZCB3aXRoIGNsb3NlIHRhZ1xuICBjb25zdCBsb2NrZXJQb2ludHMgPSBNYXRoLm1pbihcbiAgICAxNSxcbiAgICBNYXRoLnJvdW5kKGNvcnJlY3RUYWdnZWQgKiAyLjUgKyBNYXRoLm1heCgwLCBsb2NrZWRDb3VudCAtIGNvcnJlY3RUYWdnZWQpICogMC43NSlcbiAgKTtcblxuICAvLyBDb21wYXJhdGl2ZSBvdXRsaW5lIHF1YWxpdHkgKDAuLjE1LCA1IHB0cyBwZXIgc2xvdClcbiAgY29uc3Qgc2xvdE9yZGVyOiBPdXRsaW5lU2xvdEtleVtdID0gW1xuICAgICdzdHJvbmdlc3RfZXZpZGVuY2UnLFxuICAgICd3ZWFrZXN0X3JlYXNvbmluZycsXG4gICAgJ2NvbXBhcmF0aXZlX3BvaW50JyxcbiAgXTtcbiAgbGV0IG91dGxpbmVQb2ludHMgPSAwO1xuICBjb25zdCB1c2VkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IG91dGxpbmVBdWRpdHMgPSBzbG90T3JkZXIubWFwKChzbG90KSA9PiB7XG4gICAgY29uc3QgcUlkID0gd29yay5vdXRsaW5lW3Nsb3RdO1xuICAgIGNvbnN0IG1ldGEgPSBPVVRMSU5FX1NMT1RfTUVUQVtzbG90XTtcbiAgICBpZiAoIXFJZCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2xvdCxcbiAgICAgICAgbGFiZWw6IG1ldGEubGFiZWwsXG4gICAgICAgIHF1b3RlSWQ6IG51bGwsXG4gICAgICAgIHN0cm9uZ01hdGNoOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdObyBxdW90ZSBjaXRlZCBmb3IgdGhpcyBvdXRsaW5lIHNlY3Rpb24uJyxcbiAgICAgIH07XG4gICAgfVxuICAgIGNvbnN0IHF1b3RlID0gY2FzZURhdGEucXVvdGVzLmZpbmQoKHEpID0+IHEuaWQgPT09IHFJZCk7XG4gICAgaWYgKCFxdW90ZSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2xvdCxcbiAgICAgICAgbGFiZWw6IG1ldGEubGFiZWwsXG4gICAgICAgIHF1b3RlSWQ6IHFJZCxcbiAgICAgICAgc3Ryb25nTWF0Y2g6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ0ludmFsaWQgcXVvdGUgY2l0YXRpb24uJyxcbiAgICAgIH07XG4gICAgfVxuICAgIGNvbnN0IGR1cGxpY2F0ZSA9IHVzZWRJZHMuaGFzKHFJZCk7XG4gICAgdXNlZElkcy5hZGQocUlkKTtcblxuICAgIGNvbnN0IGlkZWFsID0gcXVvdGUuaWRlYWxTbG90cy5pbmNsdWRlcyhzbG90KSAmJiAhZHVwbGljYXRlO1xuICAgIGlmIChpZGVhbCkge1xuICAgICAgb3V0bGluZVBvaW50cyArPSA1O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2xvdCxcbiAgICAgICAgbGFiZWw6IG1ldGEubGFiZWwsXG4gICAgICAgIHF1b3RlSWQ6IHFJZCxcbiAgICAgICAgc3Ryb25nTWF0Y2g6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiBgU3Ryb25nIGNpdGF0aW9uIGZyb20gQnJpZWYgJHtxdW90ZS5wYXNzYWdlfTogJHtxdW90ZS5leHBsYW5hdGlvbn1gLFxuICAgICAgfTtcbiAgICB9XG4gICAgb3V0bGluZVBvaW50cyArPSBkdXBsaWNhdGUgPyAxIDogMjtcbiAgICByZXR1cm4ge1xuICAgICAgc2xvdCxcbiAgICAgIGxhYmVsOiBtZXRhLmxhYmVsLFxuICAgICAgcXVvdGVJZDogcUlkLFxuICAgICAgc3Ryb25nTWF0Y2g6IGZhbHNlLFxuICAgICAgZmVlZGJhY2s6IGR1cGxpY2F0ZVxuICAgICAgICA/ICdSZXBlYXRlZCB0aGUgc2FtZSBxdW90ZVx1MjAxNGNpdGluZyBkaXN0aW5jdCBwYXNzYWdlcyBzdHJlbmd0aGVucyBhIEdFRCByZXNwb25zZS4nXG4gICAgICAgIDogYFRoaXMgcXVvdGUgZnJvbSBCcmllZiAke3F1b3RlLnBhc3NhZ2V9IGZpdHMgYmV0dGVyIGFzICR7Zm9ybWF0Q2F0ZWdvcnlMYWJlbChxdW90ZS5jYXRlZ29yeSl9LmAsXG4gICAgfTtcbiAgfSk7XG5cbiAgY29uc3QgdG90YWxTY29yZSA9IE1hdGgubWF4KFxuICAgIDAsXG4gICAgTWF0aC5taW4oMTAwLCB2ZXJkaWN0UG9pbnRzICsgcnVicmljUG9pbnRzICsgbG9ja2VyUG9pbnRzICsgb3V0bGluZVBvaW50cylcbiAgKTtcblxuICByZXR1cm4ge1xuICAgIGNhc2VJZDogY2FzZURhdGEuaWQsXG4gICAgdG90YWxTY29yZSxcbiAgICB2ZXJkaWN0UG9pbnRzLFxuICAgIHJ1YnJpY1BvaW50cyxcbiAgICBsb2NrZXJQb2ludHMsXG4gICAgb3V0bGluZVBvaW50cyxcbiAgICB2ZXJkaWN0Q29ycmVjdCxcbiAgICByYW5rVGl0bGU6IGdldFJhbmtUaXRsZSh0b3RhbFNjb3JlKSxcbiAgICBwbGF5ZXJXaW5uZXIsXG4gICAgZXhwZXJ0V2lubmVyOiBjYXNlRGF0YS53aW5uZXIsXG4gICAgcXVvdGVBdWRpdHMsXG4gICAgb3V0bGluZUF1ZGl0cyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgQ0FTRVMgfSBmcm9tICcuL2Nhc2VzJztcbmltcG9ydCB7IFNhdmVkUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAndmVyZGljdF9ieV9ldmlkZW5jZV9wcm9ncmVzc192MSc7XG5cbmNvbnN0IERFRkFVTFRfUFJPR1JFU1M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNvbXBsZXRlZENhc2VJZHM6IFtdLFxuICBiZXN0U2NvcmVzOiB7fSxcbiAgaGlnaGVzdFRvdGFsU2NvcmU6IDAsXG59O1xuXG5jb25zdCBWQUxJRF9DQVNFX0lEUyA9IG5ldyBTZXQoQ0FTRVMubWFwKChjKSA9PiBjLmlkKSk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+IHwgbnVsbD4oU1RPUkFHRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9QUk9HUkVTUyk7XG4gIH1cbiAgY29uc3QgY29tcGxldGVkQ2FzZUlkcyA9IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZENhc2VJZHMpXG4gICAgPyByYXcuY29tcGxldGVkQ2FzZUlkcy5maWx0ZXIoKGlkKTogaWQgaXMgc3RyaW5nID0+IHR5cGVvZiBpZCA9PT0gJ3N0cmluZycgJiYgVkFMSURfQ0FTRV9JRFMuaGFzKGlkKSlcbiAgICA6IFtdO1xuICBjb25zdCBiZXN0U2NvcmVzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGlmIChyYXcuYmVzdFNjb3JlcyAmJiB0eXBlb2YgcmF3LmJlc3RTY29yZXMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMocmF3LmJlc3RTY29yZXMpKSB7XG4gICAgICBpZiAoVkFMSURfQ0FTRV9JRFMuaGFzKGspICYmIE51bWJlci5pc0Zpbml0ZSh2KSkge1xuICAgICAgICBiZXN0U2NvcmVzW2tdID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHYpKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGNvbnN0IGhpZ2hlc3RUb3RhbFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0VG90YWxTY29yZSlcbiAgICA/IE1hdGgubWF4KDAsIE1hdGgucm91bmQocmF3LmhpZ2hlc3RUb3RhbFNjb3JlISkpXG4gICAgOiBPYmplY3QudmFsdWVzKGJlc3RTY29yZXMpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjb21wbGV0ZWRDYXNlSWRzLFxuICAgIGJlc3RTY29yZXMsXG4gICAgaGlnaGVzdFRvdGFsU2NvcmUsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCBwcm9ncmVzcyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhdHRhY2hBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZWRQcm9ncmVzcyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgW1NUT1JBR0VfS0VZXTogZ2V0U25hcHNob3QoKSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH1cbiAgKTtcbn1cbiIsICJpbXBvcnQgeyBDb3VydHJvb21BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQmFsYW5jZVNjYWxlUmVuZGVyZXIsIENvdXJ0cm9vbUNhbnZhcyB9IGZyb20gJy4vY2FudmFzRGVzayc7XG5pbXBvcnQgeyBDQVNFUyB9IGZyb20gJy4vY2FzZXMnO1xuaW1wb3J0IHtcbiAgZXZhbHVhdGVDYXNlLFxuICBmb3JtYXRDYXRlZ29yeUxhYmVsLFxuICBnZXRSYW5rVGl0bGUsXG4gIE9VVExJTkVfU0xPVF9NRVRBLFxuICB0b3RhbFBhc3NhZ2VTY29yZSxcbn0gZnJvbSAnLi9zY29yaW5nJztcbmltcG9ydCB7IGF0dGFjaEF1dG9TYXZlLCBsb2FkUHJvZ3Jlc3MsIHBlcnNpc3RQcm9ncmVzcyB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQge1xuICBDYXNlRGF0YSxcbiAgQ2FzZUV2YWx1YXRpb24sXG4gIENhc2VXb3JrU3RhdGUsXG4gIENyaXRlcmlvblNjb3JlcyxcbiAgRGVza1BoYXNlLFxuICBPdXRsaW5lU2xvdEtleSxcbiAgUGFzc2FnZUlkLFxuICBRdW90ZUNhdGVnb3J5LFxuICBTYXZlZFByb2dyZXNzLFxuICBTY3JlZW5Nb2RlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFdvcmsoY2FzZUluZGV4OiBudW1iZXIpOiBDYXNlV29ya1N0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBjYXNlSW5kZXgsXG4gICAgcGhhc2U6ICdicmllZnMnLFxuICAgIHNjb3Jlczoge1xuICAgICAgQTogeyBldmlkZW5jZTogMywgbG9naWM6IDMsIGZhbGxhY3k6IDMgfSxcbiAgICAgIEI6IHsgZXZpZGVuY2U6IDMsIGxvZ2ljOiAzLCBmYWxsYWN5OiAzIH0sXG4gICAgfSxcbiAgICBsb2NrZWRRdW90ZXM6IHt9LFxuICAgIG91dGxpbmU6IHtcbiAgICAgIHN0cm9uZ2VzdF9ldmlkZW5jZTogbnVsbCxcbiAgICAgIHdlYWtlc3RfcmVhc29uaW5nOiBudWxsLFxuICAgICAgY29tcGFyYXRpdmVfcG9pbnQ6IG51bGwsXG4gICAgfSxcbiAgICBzZWxlY3RlZFZlcmRpY3Q6IG51bGwsXG4gICAgYWN0aXZlUXVvdGVQb3BvdmVySWQ6IG51bGwsXG4gICAgYWN0aXZlT3V0bGluZVNsb3Q6ICdzdHJvbmdlc3RfZXZpZGVuY2UnLFxuICB9O1xufVxuXG5mdW5jdGlvbiBlc2NhcGVIdG1sKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAucmVwbGFjZSgvPC9nLCAnJmx0OycpXG4gICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG59XG5cbmNsYXNzIFZlcmRpY3RCeUV2aWRlbmNlQXBwIHtcbiAgcHJpdmF0ZSBjYW52YXNEZXNrOiBDb3VydHJvb21DYW52YXM7XG4gIHByaXZhdGUgc2NhbGVSZW5kZXJlciA9IG5ldyBCYWxhbmNlU2NhbGVSZW5kZXJlcigpO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IENvdXJ0cm9vbUF1ZGlvKCk7XG4gIHByaXZhdGUgdWlSb290OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2VsZWN0ZWRUaXRsZUNhc2UgPSAwO1xuICBwcml2YXRlIHdvcms6IENhc2VXb3JrU3RhdGUgPSBjcmVhdGVJbml0aWFsV29yaygwKTtcbiAgcHJpdmF0ZSBjdXJyZW50RXZhbDogQ2FzZUV2YWx1YXRpb24gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZXNzaW9uRXZhbHM6IFJlY29yZDxzdHJpbmcsIENhc2VFdmFsdWF0aW9uPiA9IHt9O1xuICBwcml2YXRlIHByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkQ2FzZUlkczogW10sXG4gICAgYmVzdFNjb3Jlczoge30sXG4gICAgaGlnaGVzdFRvdGFsU2NvcmU6IDAsXG4gIH07XG5cbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UmFmVGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdXJ0cm9vbS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgICBpZiAoIWNhbnZhcyB8fCAhdWlSb290KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI2NvdXJ0cm9vbS1jYW52YXMgb3IgI3VpLXJvb3QnKTtcbiAgICB9XG4gICAgdGhpcy51aVJvb3QgPSB1aVJvb3Q7XG4gICAgdGhpcy5jYW52YXNEZXNrID0gbmV3IENvdXJ0cm9vbUNhbnZhcyhjYW52YXMpO1xuXG4gICAgdGhpcy5iaW5kR2xvYmFsRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5pbml0QXN5bmMoKTtcblxuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgodHMpID0+IHRoaXMubG9vcCh0cykpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0QXN5bmMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG4gICAgdGhpcy5wcm9ncmVzcyA9IGF3YWl0IGxvYWRQcm9ncmVzcygpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IGF0dGFjaEF1dG9TYXZlKCgpID0+IHRoaXMucHJvZ3Jlc3MpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2xvYmFsRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0Q2FzZSh0aGlzLnNlbGVjdGVkVGl0bGVDYXNlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuY3VycmVudEV2YWwgJiYgIXRoaXMuY2FudmFzRGVzay5pc0dhdmVsQW5pbWF0aW5nKCkpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuc2V0UGhhc2UoJ2JyaWVmcycpO1xuICAgICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB0aGlzLnNldFBoYXNlKCdzY2FsZXMnKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5zZXRQaGFzZSgnb3V0bGluZScpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4ge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIGNhc2VJbmRleDogdGhpcy53b3JrLmNhc2VJbmRleCxcbiAgICAgICAgICBwaGFzZTogdGhpcy53b3JrLnBoYXNlLFxuICAgICAgICAgIGxvY2tlZENvdW50OiAwLFxuICAgICAgICAgIG91dGxpbmVDb3VudDogMCxcbiAgICAgICAgICB2ZXJkaWN0OiBudWxsLFxuICAgICAgICB9LFxuICAgICAgICBjYXNlc0NvbXBsZXRlZDogMCxcbiAgICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYW52YXNEZXNrLnJlbmRlcigpO1xuICAgICAgICB0aGlzLmRyYXdMaXZlU2NhbGVJZk1vdW50ZWQoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FudmFzRGVzay5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuY2FudmFzRGVzay5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdENhc2U6IChpbmRleDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHNhZmUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihDQVNFUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKGluZGV4KSkpO1xuICAgICAgICB0aGlzLnN0YXJ0Q2FzZShzYWZlKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hhbmRsZVN0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCB0b3RhbFNjb3JlID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNlc3Npb25FdmFscykucmVkdWNlKChhLCBiKSA9PiBhICsgYi50b3RhbFNjb3JlLCAwKTtcbiAgICBjb25zdCBsb2NrZWRDb3VudCA9IE9iamVjdC5rZXlzKHRoaXMud29yay5sb2NrZWRRdW90ZXMpLmxlbmd0aDtcbiAgICBjb25zdCBvdXRsaW5lQ291bnQgPSBPYmplY3QudmFsdWVzKHRoaXMud29yay5vdXRsaW5lKS5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0b3RhbFNjb3JlIHx8IHRoaXMucHJvZ3Jlc3MuaGlnaGVzdFRvdGFsU2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBjYXNlSW5kZXg6IHRoaXMud29yay5jYXNlSW5kZXgsXG4gICAgICAgIHBoYXNlOiB0aGlzLndvcmsucGhhc2UsXG4gICAgICAgIGxvY2tlZENvdW50LFxuICAgICAgICBvdXRsaW5lQ291bnQsXG4gICAgICAgIHZlcmRpY3Q6IHRoaXMud29yay5zZWxlY3RlZFZlcmRpY3QsXG4gICAgICB9LFxuICAgICAgY2FzZXNDb21wbGV0ZWQ6IHRoaXMucHJvZ3Jlc3MuY29tcGxldGVkQ2FzZUlkcy5sZW5ndGgsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGN1cnJlbnRDYXNlKCk6IENhc2VEYXRhIHtcbiAgICByZXR1cm4gQ0FTRVNbdGhpcy53b3JrLmNhc2VJbmRleF07XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0Q2FzZShjYXNlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyX2ZsaXAnKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmN1cnJlbnRFdmFsID0gbnVsbDtcbiAgICB0aGlzLndvcmsgPSBjcmVhdGVJbml0aWFsV29yayhjYXNlSW5kZXgpO1xuICAgIHRoaXMuc2NhbGVSZW5kZXJlci5zZXRTY29yZXMoOSwgOSk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIHNldFBoYXNlKHBoYXNlOiBEZXNrUGhhc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy53b3JrLnBoYXNlID09PSBwaGFzZSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXJfZmxpcCcsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIHRoaXMud29yay5waGFzZSA9IHBoYXNlO1xuICAgIHRoaXMud29yay5hY3RpdmVRdW90ZVBvcG92ZXJJZCA9IG51bGw7XG4gICAgaWYgKHBoYXNlID09PSAnc2NhbGVzJykge1xuICAgICAgdGhpcy5zY2FsZVJlbmRlcmVyLnNldFNjb3JlcyhcbiAgICAgICAgdG90YWxQYXNzYWdlU2NvcmUodGhpcy53b3JrLnNjb3Jlcy5BKSxcbiAgICAgICAgdG90YWxQYXNzYWdlU2NvcmUodGhpcy53b3JrLnNjb3Jlcy5CKVxuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgdGhpcy5kcmF3TGl2ZVNjYWxlSWZNb3VudGVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNldENyaXRlcmlvblNjb3JlKHBhc3NhZ2U6IFBhc3NhZ2VJZCwga2V5OiBrZXlvZiBDcml0ZXJpb25TY29yZXMsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NjYWxlX3RpY2snKTtcbiAgICB0aGlzLndvcmsuc2NvcmVzW3Bhc3NhZ2VdW2tleV0gPSBNYXRoLm1heCgxLCBNYXRoLm1pbig1LCB2YWx1ZSkpO1xuICAgIHRoaXMuc2NhbGVSZW5kZXJlci5zZXRTY29yZXMoXG4gICAgICB0b3RhbFBhc3NhZ2VTY29yZSh0aGlzLndvcmsuc2NvcmVzLkEpLFxuICAgICAgdG90YWxQYXNzYWdlU2NvcmUodGhpcy53b3JrLnNjb3Jlcy5CKVxuICAgICk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgdGhpcy5kcmF3TGl2ZVNjYWxlSWZNb3VudGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGxvY2tRdW90ZShxdW90ZUlkOiBzdHJpbmcsIGNhdGVnb3J5OiBRdW90ZUNhdGVnb3J5KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdxdW90ZV9sb2NrJyk7XG4gICAgdGhpcy53b3JrLmxvY2tlZFF1b3Rlc1txdW90ZUlkXSA9IHsgcXVvdGVJZCwgcGxheWVyQ2F0ZWdvcnk6IGNhdGVnb3J5IH07XG4gICAgdGhpcy53b3JrLmFjdGl2ZVF1b3RlUG9wb3ZlcklkID0gbnVsbDtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrUXVvdGUocXVvdGVJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIGRlbGV0ZSB0aGlzLndvcmsubG9ja2VkUXVvdGVzW3F1b3RlSWRdO1xuICAgIC8vIENsZWFyIGZyb20gb3V0bGluZSBpZiBhc3NpZ25lZFxuICAgIChPYmplY3Qua2V5cyh0aGlzLndvcmsub3V0bGluZSkgYXMgT3V0bGluZVNsb3RLZXlbXSkuZm9yRWFjaCgoc2xvdCkgPT4ge1xuICAgICAgaWYgKHRoaXMud29yay5vdXRsaW5lW3Nsb3RdID09PSBxdW90ZUlkKSB7XG4gICAgICAgIHRoaXMud29yay5vdXRsaW5lW3Nsb3RdID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLndvcmsuYWN0aXZlUXVvdGVQb3BvdmVySWQgPSBudWxsO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3NpZ25PdXRsaW5lUXVvdGUoc2xvdDogT3V0bGluZVNsb3RLZXksIHF1b3RlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgncXVvdGVfbG9jaycsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgdGhpcy53b3JrLm91dGxpbmVbc2xvdF0gPSBxdW90ZUlkO1xuICAgIC8vIEFkdmFuY2UgYWN0aXZlIHNsb3QgdG8gbmV4dCBlbXB0eSBzbG90IGZvciBzbW9vdGggVVhcbiAgICBjb25zdCBvcmRlcjogT3V0bGluZVNsb3RLZXlbXSA9IFsnc3Ryb25nZXN0X2V2aWRlbmNlJywgJ3dlYWtlc3RfcmVhc29uaW5nJywgJ2NvbXBhcmF0aXZlX3BvaW50J107XG4gICAgY29uc3QgbmV4dEVtcHR5ID0gb3JkZXIuZmluZCgocykgPT4gIXRoaXMud29yay5vdXRsaW5lW3NdKTtcbiAgICB0aGlzLndvcmsuYWN0aXZlT3V0bGluZVNsb3QgPSBuZXh0RW1wdHkgPz8gc2xvdDtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZGVsaXZlclZlcmRpY3QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLndvcmsuc2VsZWN0ZWRWZXJkaWN0IHx8IHRoaXMuY2FudmFzRGVzay5pc0dhdmVsQW5pbWF0aW5nKCkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy51aVJvb3QuaW5uZXJIVE1MID0gJyc7IC8vIENsZWFyIGRlc2sgcGFuZWxzIGNsZWFubHkgc28gdGhlIGdhdmVsIHNsYW0gc2hpbmVzIVxuICAgIGNvbnN0IGV2YWx1YXRpb24gPSBldmFsdWF0ZUNhc2UodGhpcy5jdXJyZW50Q2FzZSwgdGhpcy53b3JrKTtcbiAgICB0aGlzLnNlc3Npb25FdmFsc1t0aGlzLmN1cnJlbnRDYXNlLmlkXSA9IGV2YWx1YXRpb247XG5cbiAgICAvLyBVcGRhdGUgcGVyc2lzdGVudCBwcm9ncmVzc1xuICAgIGlmICghdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRDYXNlSWRzLmluY2x1ZGVzKHRoaXMuY3VycmVudENhc2UuaWQpKSB7XG4gICAgICB0aGlzLnByb2dyZXNzLmNvbXBsZXRlZENhc2VJZHMucHVzaCh0aGlzLmN1cnJlbnRDYXNlLmlkKTtcbiAgICB9XG4gICAgY29uc3QgcHJldkJlc3QgPSB0aGlzLnByb2dyZXNzLmJlc3RTY29yZXNbdGhpcy5jdXJyZW50Q2FzZS5pZF0gPz8gMDtcbiAgICB0aGlzLnByb2dyZXNzLmJlc3RTY29yZXNbdGhpcy5jdXJyZW50Q2FzZS5pZF0gPSBNYXRoLm1heChwcmV2QmVzdCwgZXZhbHVhdGlvbi50b3RhbFNjb3JlKTtcbiAgICBjb25zdCB0b3RhbEJlc3QgPSBPYmplY3QudmFsdWVzKHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlcykucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgdGhpcy5wcm9ncmVzcy5oaWdoZXN0VG90YWxTY29yZSA9IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3MuaGlnaGVzdFRvdGFsU2NvcmUsIHRvdGFsQmVzdCk7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3ModGhpcy5wcm9ncmVzcyk7XG5cbiAgICB0aGlzLmNhbnZhc0Rlc2sudHJpZ2dlckdhdmVsU2xhbShcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdnYXZlbF9zbGFtJywgeyB2b2x1bWU6IDAuOTUgfSk7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgfSxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjYXNlX2Nsb3NlZCcsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgICAgICB0aGlzLmN1cnJlbnRFdmFsID0gZXZhbHVhdGlvbjtcbiAgICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGaW5hbFN1bW1hcnkoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjYXNlX2Nsb3NlZCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmN1cnJlbnRFdmFsID0gbnVsbDtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgdGhpcy5zdGFydENhc2UodGhpcy5zZWxlY3RlZFRpdGxlQ2FzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmN1cnJlbnRFdmFsKSB7XG4gICAgICBpZiAocHJlc3NlZCg0KSkge1xuICAgICAgICAvLyBMQiBwcmV2aW91cyBwaGFzZVxuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgICAgIGNvbnN0IG9yZGVyOiBEZXNrUGhhc2VbXSA9IFsnYnJpZWZzJywgJ3NjYWxlcycsICdvdXRsaW5lJ107XG4gICAgICAgIGNvbnN0IGkgPSBvcmRlci5pbmRleE9mKHRoaXMud29yay5waGFzZSk7XG4gICAgICAgIGlmIChpID4gMCkgdGhpcy5zZXRQaGFzZShvcmRlcltpIC0gMV0pO1xuICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDUpKSB7XG4gICAgICAgIC8vIFJCIG5leHQgcGhhc2VcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgICAgICBjb25zdCBvcmRlcjogRGVza1BoYXNlW10gPSBbJ2JyaWVmcycsICdzY2FsZXMnLCAnb3V0bGluZSddO1xuICAgICAgICBjb25zdCBpID0gb3JkZXIuaW5kZXhPZih0aGlzLndvcmsucGhhc2UpO1xuICAgICAgICBpZiAoaSA8IG9yZGVyLmxlbmd0aCAtIDEpIHRoaXMuc2V0UGhhc2Uob3JkZXJbaSArIDFdKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2FudmFzRGVzay5zdGVwKGR0KTtcbiAgICB0aGlzLnNjYWxlUmVuZGVyZXIuc3RlcChkdCk7XG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMaXZlU2NhbGVJZk1vdW50ZWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGVDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFsYW5jZS1zY2FsZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKHNjYWxlQ2FudmFzKSB7XG4gICAgICB0aGlzLnNjYWxlUmVuZGVyZXIuZHJhd1RvKFxuICAgICAgICBzY2FsZUNhbnZhcyxcbiAgICAgICAgdG90YWxQYXNzYWdlU2NvcmUodGhpcy53b3JrLnNjb3Jlcy5BKSxcbiAgICAgICAgdG90YWxQYXNzYWdlU2NvcmUodGhpcy53b3JrLnNjb3Jlcy5CKVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0UmFmVGltZSkgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IHRzO1xuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgfVxuICAgIHRoaXMuY2FudmFzRGVzay5yZW5kZXIoKTtcbiAgICB0aGlzLmRyYXdMaXZlU2NhbGVJZk1vdW50ZWQoKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0KSA9PiB0aGlzLmxvb3AobmV4dCkpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVUkgUkVOREVSSU5HID09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgcmVuZGVyVUkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY2FudmFzRGVzay5pc0dhdmVsQW5pbWF0aW5nKCkpIHtcbiAgICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9ICcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVuZGVyVGl0bGVTY3JlZW4oKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnJlbmRlckdhbWVPdmVyU2NyZWVuKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmN1cnJlbnRFdmFsKSB7XG4gICAgICB0aGlzLnJlbmRlclJ1YnJpY01vZGFsKHRoaXMuY3VycmVudEV2YWwpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlckRlc2tXb3Jrc3BhY2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlU2NyZWVuKCk6IHZvaWQge1xuICAgIGNvbnN0IHBpbGxzSHRtbCA9IENBU0VTLm1hcCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBiZXN0ID0gdGhpcy5wcm9ncmVzcy5iZXN0U2NvcmVzW2MuaWRdO1xuICAgICAgY29uc3QgYmFkZ2UgPSBiZXN0ICE9IG51bGwgPyBgQmVzdCAke2Jlc3R9LzEwMGAgOiBgQ2FzZSAke2MuY2FzZU51bWJlcn1gO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNhc2UtcGlsbCAke2lkeCA9PT0gdGhpcy5zZWxlY3RlZFRpdGxlQ2FzZSA/ICdzZWxlY3RlZCcgOiAnJ31cIiBkYXRhLXNlbGVjdC1jYXNlPVwiJHtpZHh9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhc2UtcGlsbC10b3BcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7ZXNjYXBlSHRtbChjLmRvY2tldE51bWJlcil9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+JHtlc2NhcGVIdG1sKGJhZGdlKX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNhc2UtcGlsbC10aXRsZVwiPiR7ZXNjYXBlSHRtbChjLnRpdGxlKX08L2Rpdj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy51aVJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXNjcmVlblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGxhcXVlXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cInRpdGxlLWVtYmxlbVwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3NjYWxlc19lbWJsZW0ucG5nXCIgYWx0PVwiU2NhbGVzIG9mIEp1c3RpY2VcIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5HRUQgUmVhc29uaW5nIFRocm91Z2ggTGFuZ3VhZ2UgQXJ0cyBcdTIwMjIgRXZpZGVuY2UgQXJlbmE8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+VmVyZGljdCBieSBFdmlkZW5jZTwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ0aXRsZS1zdWJ0aXRsZVwiPlxuICAgICAgICAgICAgV2VpZ2ggb3Bwb3NpbmcgcG9saWN5IGJyaWVmcyBzdHJpY3RseSBvbiA8c3Ryb25nPnZlcmlmaWFibGUgZXZpZGVuY2U8L3N0cm9uZz4sXG4gICAgICAgICAgICA8c3Ryb25nPmxvZ2ljYWwgc291bmRuZXNzPC9zdHJvbmc+LCBhbmQgPHN0cm9uZz5mYWxsYWN5IGF2b2lkYW5jZTwvc3Ryb25nPlx1MjAxNG5vdCBwZXJzb25hbCBvcGluaW9uLlxuICAgICAgICAgICAgTG9jayBrZXkgcXVvdGVzLCBiYWxhbmNlIHRoZSBzY2FsZXMsIGJ1aWxkIHlvdXIgY29tcGFyYXRpdmUgb3V0bGluZSwgYW5kIHNsYW0gdGhlIGdhdmVsLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FzZS1waWxsc1wiPiR7cGlsbHNIdG1sfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1zdGFydC1iZW5jaFwiPlRha2UgdGhlIEJlbmNoPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGlkPVwiYnRuLXRpdGxlLW11dGVcIj4ke3RoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0F1ZGlvOiBNdXRlZCcgOiAnQXVkaW86IE9uJ308L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXNlbGVjdC1jYXNlXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRpdGxlQ2FzZSA9IE51bWJlcihidG4uZGF0YXNldC5zZWxlY3RDYXNlIHx8IDApO1xuICAgICAgICB0aGlzLnJlbmRlclRpdGxlU2NyZWVuKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQtYmVuY2gnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0Q2FzZSh0aGlzLnNlbGVjdGVkVGl0bGVDYXNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tdGl0bGUtbXV0ZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgIHRoaXMucmVuZGVyVGl0bGVTY3JlZW4oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGVza1dvcmtzcGFjZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5jdXJyZW50Q2FzZTtcbiAgICBjb25zdCBzY29yZUEgPSB0b3RhbFBhc3NhZ2VTY29yZSh0aGlzLndvcmsuc2NvcmVzLkEpO1xuICAgIGNvbnN0IHNjb3JlQiA9IHRvdGFsUGFzc2FnZVNjb3JlKHRoaXMud29yay5zY29yZXMuQik7XG4gICAgY29uc3QgbG9ja2VkQ291bnQgPSBPYmplY3Qua2V5cyh0aGlzLndvcmsubG9ja2VkUXVvdGVzKS5sZW5ndGg7XG4gICAgY29uc3Qgb3V0bGluZUNvdW50ID0gT2JqZWN0LnZhbHVlcyh0aGlzLndvcmsub3V0bGluZSkuZmlsdGVyKEJvb2xlYW4pLmxlbmd0aDtcblxuICAgIGNvbnN0IHRvcEJhciA9IGBcbiAgICAgIDxoZWFkZXIgY2xhc3M9XCJ0b3BiYXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvcGJhci1jYXNlXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJkb2NrZXQtYmFkZ2VcIj4ke2VzY2FwZUh0bWwoYy5kb2NrZXROdW1iZXIpfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRvcGJhci10aXRsZVwiPiR7ZXNjYXBlSHRtbChjLnRpdGxlKX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8bmF2IGNsYXNzPVwicGhhc2UtdGFic1wiIGFyaWEtbGFiZWw9XCJFdmFsdWF0aW9uIHN0ZXBzXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInBoYXNlLXRhYiAke3RoaXMud29yay5waGFzZSA9PT0gJ2JyaWVmcycgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtcGhhc2U9XCJicmllZnNcIj5cbiAgICAgICAgICAgIDEuIEJyaWVmcyAmYW1wOyBRdW90ZXMgPHNwYW4gY2xhc3M9XCJ0YWItY291bnRcIj4ke2xvY2tlZENvdW50fS82PC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwaGFzZS10YWIgJHt0aGlzLndvcmsucGhhc2UgPT09ICdzY2FsZXMnID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLXBoYXNlPVwic2NhbGVzXCI+XG4gICAgICAgICAgICAyLiBTY29yaW5nIFNjYWxlc1xuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwaGFzZS10YWIgJHt0aGlzLndvcmsucGhhc2UgPT09ICdvdXRsaW5lJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1waGFzZT1cIm91dGxpbmVcIj5cbiAgICAgICAgICAgIDMuIE91dGxpbmUgJmFtcDsgVmVyZGljdCA8c3BhbiBjbGFzcz1cInRhYi1jb3VudFwiPiR7b3V0bGluZUNvdW50fS8zPC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L25hdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvcGJhci1hY3Rpb25zXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWxhbmNlLXBpbGxcIj5TY2FsZSBBICR7c2NvcmVBfSBcdTIwMjIgQiAke3Njb3JlQn08L3NwYW4+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1tdXRlXCI+JHt0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdVbm11dGUnIDogJ011dGUnfTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tZG9ja2V0LW1lbnVcIj5DYXNlczwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvaGVhZGVyPlxuICAgIGA7XG5cbiAgICBsZXQgYm9keUh0bWwgPSAnJztcbiAgICBpZiAodGhpcy53b3JrLnBoYXNlID09PSAnYnJpZWZzJykge1xuICAgICAgYm9keUh0bWwgPSB0aGlzLmJ1aWxkQnJpZWZzUGhhc2VIdG1sKGMpO1xuICAgIH0gZWxzZSBpZiAodGhpcy53b3JrLnBoYXNlID09PSAnc2NhbGVzJykge1xuICAgICAgYm9keUh0bWwgPSB0aGlzLmJ1aWxkU2NhbGVzUGhhc2VIdG1sKGMsIHNjb3JlQSwgc2NvcmVCKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYm9keUh0bWwgPSB0aGlzLmJ1aWxkT3V0bGluZVBoYXNlSHRtbChjLCBzY29yZUEsIHNjb3JlQik7XG4gICAgfVxuXG4gICAgdGhpcy51aVJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImRlc2stc2hlbGxcIj5cbiAgICAgICAgJHt0b3BCYXJ9XG4gICAgICAgIDxtYWluIGNsYXNzPVwiZGVzay1ib2R5XCI+XG4gICAgICAgICAgJHtib2R5SHRtbH1cbiAgICAgICAgPC9tYWluPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuYmluZERlc2tMaXN0ZW5lcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCcmllZnNQaGFzZUh0bWwoYzogQ2FzZURhdGEpOiBzdHJpbmcge1xuICAgIGNvbnN0IHJlbmRlclBhc3NhZ2UgPSAocDogQ2FzZURhdGFbJ3Bhc3NhZ2VBJ10pID0+IHtcbiAgICAgIGNvbnN0IHBhcmFzID0gcC5wYXJhZ3JhcGhzXG4gICAgICAgIC5tYXAoKHBhcmEpID0+IHtcbiAgICAgICAgICBjb25zdCBxID0gYy5xdW90ZXMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gcGFyYS5xdW90ZUlkKSE7XG4gICAgICAgICAgY29uc3QgbG9ja2VkID0gdGhpcy53b3JrLmxvY2tlZFF1b3Rlc1txLmlkXTtcbiAgICAgICAgICBjb25zdCBpc0FjdGl2ZSA9IHRoaXMud29yay5hY3RpdmVRdW90ZVBvcG92ZXJJZCA9PT0gcS5pZDtcbiAgICAgICAgICBjb25zdCBsb2NrZWRDbGFzcyA9IGxvY2tlZCA/IGBsb2NrZWQtJHtsb2NrZWQucGxheWVyQ2F0ZWdvcnl9YCA6ICcnO1xuICAgICAgICAgIGNvbnN0IGJhZGdlID0gbG9ja2VkXG4gICAgICAgICAgICA/IGA8c3BhbiBjbGFzcz1cInF1b3RlLXRhZy1iYWRnZSBiYWRnZS0ke2xvY2tlZC5wbGF5ZXJDYXRlZ29yeX1cIj4ke2VzY2FwZUh0bWwoZm9ybWF0Q2F0ZWdvcnlMYWJlbChsb2NrZWQucGxheWVyQ2F0ZWdvcnkpKX08L3NwYW4+YFxuICAgICAgICAgICAgOiAnJztcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPHAgY2xhc3M9XCJicmllZi1wYXJhXCI+XG4gICAgICAgICAgICAgICR7ZXNjYXBlSHRtbChwYXJhLmJlZm9yZSl9PHNwYW4gY2xhc3M9XCJxdW90ZS1zcGFuICR7bG9ja2VkQ2xhc3N9ICR7aXNBY3RpdmUgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtcXVvdGUtaWQ9XCIke3EuaWR9XCIgcm9sZT1cImJ1dHRvblwiIHRhYmluZGV4PVwiMFwiPlx1MjAxQyR7ZXNjYXBlSHRtbChxLnRleHQpfVx1MjAxRCR7YmFkZ2V9PC9zcGFuPiR7ZXNjYXBlSHRtbChwYXJhLmFmdGVyKX1cbiAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICBgO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxhcnRpY2xlIGNsYXNzPVwiYnJpZWYtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJicmllZi1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnJpZWYtYXV0aG9yXCI+JHtlc2NhcGVIdG1sKHAuYXV0aG9yVGl0bGUpfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnJpZWYtc3RhbmNlXCI+JHtlc2NhcGVIdG1sKHAuc3RhbmNlTGFiZWwpfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYnJpZWYtc2Nyb2xsXCI+XG4gICAgICAgICAgICA8aDIgY2xhc3M9XCJicmllZi1oZWFkbGluZVwiPiR7ZXNjYXBlSHRtbChwLmhlYWRsaW5lKX08L2gyPlxuICAgICAgICAgICAgJHtwYXJhc31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9hcnRpY2xlPlxuICAgICAgYDtcbiAgICB9O1xuXG4gICAgY29uc3QgYWN0aXZlUXVvdGUgPSB0aGlzLndvcmsuYWN0aXZlUXVvdGVQb3BvdmVySWRcbiAgICAgID8gYy5xdW90ZXMuZmluZCgocSkgPT4gcS5pZCA9PT0gdGhpcy53b3JrLmFjdGl2ZVF1b3RlUG9wb3ZlcklkKSA/PyBudWxsXG4gICAgICA6IG51bGw7XG5cbiAgICBjb25zdCBsb2NrZWRFbnRyaWVzID0gT2JqZWN0LnZhbHVlcyh0aGlzLndvcmsubG9ja2VkUXVvdGVzKTtcbiAgICBjb25zdCBjaGlwc0h0bWwgPVxuICAgICAgbG9ja2VkRW50cmllcy5sZW5ndGggPiAwXG4gICAgICAgID8gbG9ja2VkRW50cmllc1xuICAgICAgICAgICAgLm1hcCgoZW50cnkpID0+IHtcbiAgICAgICAgICAgICAgY29uc3QgcSA9IGMucXVvdGVzLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IGVudHJ5LnF1b3RlSWQpO1xuICAgICAgICAgICAgICBpZiAoIXEpIHJldHVybiAnJztcbiAgICAgICAgICAgICAgcmV0dXJuIGA8YnV0dG9uIGNsYXNzPVwibG9ja2VyLWNoaXAgY2F0LSR7ZW50cnkucGxheWVyQ2F0ZWdvcnl9XCIgZGF0YS1pbnNwZWN0LXF1b3RlPVwiJHtxLmlkfVwiIHRpdGxlPVwiQ2xpY2sgdG8gcmUtdGFnXCI+QnJpZWYgJHtxLnBhc3NhZ2V9OiBcdTIwMUMke2VzY2FwZUh0bWwocS50ZXh0LnNsaWNlKDAsIDQyKSl9XHUyMDI2XHUyMDFEPC9idXR0b24+YDtcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuam9pbignJylcbiAgICAgICAgOiBgPHNwYW4gY2xhc3M9XCJsb2NrZXItaGludFwiPkNsaWNrIGFueSBoaWdobGlnaHRlZCBxdW90ZSBhYm92ZSB0byBjbGFzc2lmeSBhbmQgbG9jayBpdCBpbnRvIHlvdXIgUXVvdGUgTG9ja2VyLjwvc3Bhbj5gO1xuXG4gICAgY29uc3QgdGFnZ2VySHRtbCA9IGFjdGl2ZVF1b3RlXG4gICAgICA/IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInRhZ2dlci1iYXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInRhZ2dlci1leGNlcnB0XCI+QnJpZWYgJHthY3RpdmVRdW90ZS5wYXNzYWdlfTogXHUyMDFDJHtlc2NhcGVIdG1sKGFjdGl2ZVF1b3RlLnRleHQpfVx1MjAxRDwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFnLWJ0biBzdHJvbmdcIiBkYXRhLXRhZy1jYXQ9XCJzdHJvbmdfZXZpZGVuY2VcIj5TdHJvbmcgRXZpZGVuY2U8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFnLWJ0biB3ZWFrXCIgZGF0YS10YWctY2F0PVwid2Vha19hbmVjZG90ZVwiPldlYWsgLyBBbmVjZG90YWw8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGFnLWJ0biBmYWxsYWN5XCIgZGF0YS10YWctY2F0PVwiZmFsbGFjeVwiPkxvZ2ljYWwgRmFsbGFjeTwvYnV0dG9uPlxuICAgICAgICAgICR7dGhpcy53b3JrLmxvY2tlZFF1b3Rlc1thY3RpdmVRdW90ZS5pZF0gPyBgPGJ1dHRvbiBjbGFzcz1cInRhZy1idG4gcmVtb3ZlXCIgZGF0YS11bmxvY2stcXVvdGU9XCIke2FjdGl2ZVF1b3RlLmlkfVwiPlJlbW92ZTwvYnV0dG9uPmAgOiAnJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICA6ICcnO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJicmllZnMtZ3JpZFwiPlxuICAgICAgICAke3JlbmRlclBhc3NhZ2UoYy5wYXNzYWdlQSl9XG4gICAgICAgICR7cmVuZGVyUGFzc2FnZShjLnBhc3NhZ2VCKX1cbiAgICAgIDwvZGl2PlxuICAgICAgPHNlY3Rpb24gY2xhc3M9XCJsb2NrZXItZG9ja1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibG9ja2VyLWxlZnRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibG9ja2VyLWhlYWRlci1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibG9ja2VyLXRpdGxlXCI+UXVvdGUgTG9ja2VyICgke2xvY2tlZEVudHJpZXMubGVuZ3RofS82IExvY2tlZCk8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImxvY2tlci1oaW50XCI+JHtlc2NhcGVIdG1sKGMucHJvbXB0U3VtbWFyeSl9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7dGFnZ2VySHRtbH1cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibG9ja2VyLWNoaXBzXCI+JHtjaGlwc0h0bWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1uZXh0LXNjYWxlc1wiPlNjb3JlIFBhc3NhZ2VzIFx1MjE5MjwvYnV0dG9uPlxuICAgICAgPC9zZWN0aW9uPlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2NhbGVzUGhhc2VIdG1sKGM6IENhc2VEYXRhLCBzY29yZUE6IG51bWJlciwgc2NvcmVCOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGNvbnN0IGxlYW5UZXh0ID1cbiAgICAgIHNjb3JlQSA9PT0gc2NvcmVCXG4gICAgICAgID8gJ1NjYWxlcyBhcmUgY3VycmVudGx5IGV2ZW4uIEFkanVzdCB0aGUgMVx1MjAxMzUgY3JpdGVyaWEgYmVsb3cgYmFzZWQgb24gZXZpZGVuY2UgYW5kIGxvZ2ljLidcbiAgICAgICAgOiBzY29yZUEgPiBzY29yZUJcbiAgICAgICAgPyBgU2NhbGVzIHRpbHQgdG93YXJkIEJyaWVmIEEgKCR7c2NvcmVBfSB2cy4gJHtzY29yZUJ9KS5gXG4gICAgICAgIDogYFNjYWxlcyB0aWx0IHRvd2FyZCBCcmllZiBCICgke3Njb3JlQn0gdnMuICR7c2NvcmVBfSkuYDtcblxuICAgIGNvbnN0IGNyaXRlcmlhOiBBcnJheTx7IGtleToga2V5b2YgQ3JpdGVyaW9uU2NvcmVzOyBuYW1lOiBzdHJpbmc7IGRlc2M6IHN0cmluZyB9PiA9IFtcbiAgICAgIHtcbiAgICAgICAga2V5OiAnZXZpZGVuY2UnLFxuICAgICAgICBuYW1lOiAnRXZpZGVuY2UgUXVhbGl0eScsXG4gICAgICAgIGRlc2M6ICcxID0gdW5zdXBwb3J0ZWQgb3BpbmlvbiBcdTIwMjIgNSA9IHZlcmlmaWFibGUgYXVkaXRzLCBzdHVkaWVzICYgc3RhdGlzdGljcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdsb2dpYycsXG4gICAgICAgIG5hbWU6ICdMb2dpY2FsIFNvdW5kbmVzcycsXG4gICAgICAgIGRlc2M6ICcxID0gbGVhcHMgJiBnYXBzIFx1MjAyMiA1ID0gY29oZXJlbnQgcmVhc29uaW5nIHRoYXQgYWRkcmVzc2VzIGNvdW50ZXJwb2ludHMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAnZmFsbGFjeScsXG4gICAgICAgIG5hbWU6ICdCaWFzICYgRmFsbGFjeSBBdm9pZGFuY2UnLFxuICAgICAgICBkZXNjOiAnMSA9IGhlYXZ5IGZhbGxhY2llcy9hdHRhY2tzIFx1MjAyMiA1ID0gb2JqZWN0aXZlLCBmYWxsYWN5LWZyZWUgdG9uZScsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICBjb25zdCByZW5kZXJTY29yZUNhcmQgPSAocGlkOiBQYXNzYWdlSWQsIHRpdGxlOiBzdHJpbmcsIHRvdGFsOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLndvcmsuc2NvcmVzW3BpZF07XG4gICAgICBjb25zdCByb3dzID0gY3JpdGVyaWFcbiAgICAgICAgLm1hcCgoY3IpID0+IHtcbiAgICAgICAgICBjb25zdCB2YWwgPSBzW2NyLmtleV07XG4gICAgICAgICAgY29uc3QgcGlwcyA9IFsxLCAyLCAzLCA0LCA1XVxuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKG4pID0+XG4gICAgICAgICAgICAgICAgYDxidXR0b24gY2xhc3M9XCJwaXAtYnRuICR7biA8PSB2YWwgPyAnZmlsbGVkJyA6ICcnfVwiIGRhdGEtc2NvcmUtcD1cIiR7cGlkfVwiIGRhdGEtc2NvcmUtaz1cIiR7Y3Iua2V5fVwiIGRhdGEtc2NvcmUtdj1cIiR7bn1cIj4ke259PC9idXR0b24+YFxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLmpvaW4oJycpO1xuICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3JpdGVyaW9uLXJvd1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3JpdGVyaW9uLWxhYmVsLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY3JpdGVyaW9uLW5hbWVcIj4ke2NyLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY3JpdGVyaW9uLWRlc2NcIj4ke2NyLmRlc2N9PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBpcC1ncm91cFwiPiR7cGlwc308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPHNlY3Rpb24gY2xhc3M9XCJzY29yZS1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLWNhcmQtaGVhZFwiPlxuICAgICAgICAgICAgPGgzIGNsYXNzPVwic2NvcmUtY2FyZC10aXRsZVwiPiR7ZXNjYXBlSHRtbCh0aXRsZSl9PC9oMz5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NvcmUtdG90YWwtYmFkZ2VcIj4ke3RvdGFsfSAvIDE1PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7cm93c31cbiAgICAgICAgPC9zZWN0aW9uPlxuICAgICAgYDtcbiAgICB9O1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzY2FsZXMtbGF5b3V0XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzY2FsZS1zdGFnZVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY2FsZS1jYW52YXMtd3JhcFwiPlxuICAgICAgICAgICAgPGNhbnZhcyBpZD1cImJhbGFuY2Utc2NhbGUtY2FudmFzXCIgYXJpYS1sYWJlbD1cIkR5bmFtaWMgQnJhc3MgQmFsYW5jZSBTY2FsZXNcIj48L2NhbnZhcz5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NhbGUtc3RhdHVzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NhbGUtc3RhdHVzLXRpdGxlXCI+TGl2ZSBDb3VydHJvb20gRXZpZGVuY2UgU2NhbGVzPC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cInNjYWxlLXN0YXR1cy1zdWJcIj4ke2VzY2FwZUh0bWwobGVhblRleHQpfTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1uZXh0LW91dGxpbmVcIj5CdWlsZCBPdXRsaW5lIFx1MjE5MjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNjYWxlcy1ncmlkXCI+XG4gICAgICAgICAgJHtyZW5kZXJTY29yZUNhcmQoJ0EnLCBjLnBhc3NhZ2VBLmF1dGhvclRpdGxlLCBzY29yZUEpfVxuICAgICAgICAgICR7cmVuZGVyU2NvcmVDYXJkKCdCJywgYy5wYXNzYWdlQi5hdXRob3JUaXRsZSwgc2NvcmVCKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZE91dGxpbmVQaGFzZUh0bWwoYzogQ2FzZURhdGEsIHNjb3JlQTogbnVtYmVyLCBzY29yZUI6IG51bWJlcik6IHN0cmluZyB7XG4gICAgY29uc3Qgc2xvdHM6IE91dGxpbmVTbG90S2V5W10gPSBbJ3N0cm9uZ2VzdF9ldmlkZW5jZScsICd3ZWFrZXN0X3JlYXNvbmluZycsICdjb21wYXJhdGl2ZV9wb2ludCddO1xuICAgIGNvbnN0IHNsb3RzSHRtbCA9IHNsb3RzXG4gICAgICAubWFwKChzbG90KSA9PiB7XG4gICAgICAgIGNvbnN0IG1ldGEgPSBPVVRMSU5FX1NMT1RfTUVUQVtzbG90XTtcbiAgICAgICAgY29uc3QgcUlkID0gdGhpcy53b3JrLm91dGxpbmVbc2xvdF07XG4gICAgICAgIGNvbnN0IHEgPSBxSWQgPyBjLnF1b3Rlcy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSBxSWQpIDogbnVsbDtcbiAgICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy53b3JrLmFjdGl2ZU91dGxpbmVTbG90ID09PSBzbG90O1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJvdXRsaW5lLXNsb3QgJHthY3RpdmUgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtb3V0bGluZS1zbG90PVwiJHtzbG90fVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsb3QtaGVhZFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsb3QtbGFiZWxcIj4ke2VzY2FwZUh0bWwobWV0YS5sYWJlbCl9PC9zcGFuPlxuICAgICAgICAgICAgICAke3EgPyBgPGJ1dHRvbiBjbGFzcz1cInNsb3QtY2xlYXJcIiBkYXRhLWNsZWFyLXNsb3Q9XCIke3Nsb3R9XCI+Q2xlYXI8L2J1dHRvbj5gIDogYDxzcGFuIGNsYXNzPVwic2xvdC1wbGFjZWhvbGRlclwiPiR7YWN0aXZlID8gJ1NlbGVjdCBhIHF1b3RlIFx1MjE5MicgOiAnQ2xpY2sgdG8gZmlsbCd9PC9zcGFuPmB9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIHFcbiAgICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwic2xvdC1jb250ZW50XCI+PHN0cm9uZz5CcmllZiAke3EucGFzc2FnZX06PC9zdHJvbmc+IFx1MjAxQyR7ZXNjYXBlSHRtbChxLnRleHQpfVx1MjAxRDwvZGl2PmBcbiAgICAgICAgICAgICAgICA6IGA8ZGl2IGNsYXNzPVwic2xvdC1wbGFjZWhvbGRlclwiPiR7ZXNjYXBlSHRtbChtZXRhLmhpbnQpfTwvZGl2PmBcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBsb2NrZWRFbnRyaWVzID0gT2JqZWN0LnZhbHVlcyh0aGlzLndvcmsubG9ja2VkUXVvdGVzKTtcbiAgICBjb25zdCBhdmFpbGFibGVRdW90ZXMgPVxuICAgICAgbG9ja2VkRW50cmllcy5sZW5ndGggPiAwXG4gICAgICAgID8gbG9ja2VkRW50cmllcy5tYXAoKGVudHJ5KSA9PiAoe1xuICAgICAgICAgICAgcXVvdGU6IGMucXVvdGVzLmZpbmQoKHEpID0+IHEuaWQgPT09IGVudHJ5LnF1b3RlSWQpISxcbiAgICAgICAgICAgIGNhdDogZW50cnkucGxheWVyQ2F0ZWdvcnksXG4gICAgICAgICAgfSkpXG4gICAgICAgIDogW107XG5cbiAgICBjb25zdCBsb2NrZXJQaWNrSHRtbCA9XG4gICAgICBhdmFpbGFibGVRdW90ZXMubGVuZ3RoID4gMFxuICAgICAgICA/IGF2YWlsYWJsZVF1b3Rlc1xuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKHsgcXVvdGUsIGNhdCB9KSA9PiBgXG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibG9ja2VyLXBpY2staXRlbSBjYXQtJHtjYXR9XCIgZGF0YS1hc3NpZ24tcXVvdGU9XCIke3F1b3RlLmlkfVwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPkJyaWVmICR7cXVvdGUucGFzc2FnZX0gXHUyMDIyICR7ZXNjYXBlSHRtbChmb3JtYXRDYXRlZ29yeUxhYmVsKGNhdCkpfTo8L3N0cm9uZz5cbiAgICAgICAgICAgICAgXHUyMDFDJHtlc2NhcGVIdG1sKHF1b3RlLnRleHQpfVx1MjAxRFxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgYFxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLmpvaW4oJycpXG4gICAgICAgIDogYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbG90LXBsYWNlaG9sZGVyXCIgc3R5bGU9XCJwYWRkaW5nOiA4cHggMDtcIj5cbiAgICAgICAgICAgIFlvdXIgUXVvdGUgTG9ja2VyIGlzIGVtcHR5ISBSZXR1cm4gdG8gPHN0cm9uZz4xLiBCcmllZnMgJmFtcDsgUXVvdGVzPC9zdHJvbmc+IHRvIGxvY2sgcXVvdGVzIGZyb20gYm90aCBwYXNzYWdlcywgb3IgZGVsaXZlciB5b3VyIHZlcmRpY3QgZGlyZWN0bHkuXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1iYWNrLWJyaWVmc1wiPlx1MjE5MCBSZXR1cm4gdG8gQnJpZWZzPC9idXR0b24+XG4gICAgICAgIGA7XG5cbiAgICBjb25zdCB2ZXJkaWN0UmVhZHkgPSB0aGlzLndvcmsuc2VsZWN0ZWRWZXJkaWN0ICE9PSBudWxsO1xuXG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJvdXRsaW5lLWxheW91dFwiPlxuICAgICAgICA8c2VjdGlvbiBjbGFzcz1cIm91dGxpbmUtcGFuZWxcIj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJwYW5lbC1oZWFkaW5nXCI+U3RydWN0dXJlZCBDb21wYXJhdGl2ZSBPdXRsaW5lPC9oMz5cbiAgICAgICAgICAke3Nsb3RzSHRtbH1cbiAgICAgICAgICA8aDMgY2xhc3M9XCJwYW5lbC1oZWFkaW5nXCIgc3R5bGU9XCJtYXJnaW4tdG9wOiA0cHg7XCI+WW91ciBRdW90ZSBMb2NrZXIgKENsaWNrIHRvIENpdGUgaW4gQWN0aXZlIFNsb3QpPC9oMz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibG9ja2VyLXBpY2stbGlzdFwiPiR7bG9ja2VyUGlja0h0bWx9PC9kaXY+XG4gICAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgICA8c2VjdGlvbiBjbGFzcz1cInZlcmRpY3QtcGFuZWxcIj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJwYW5lbC1oZWFkaW5nXCI+RGVsaXZlciBGaW5hbCBHRUQtUkxBIFZlcmRpY3Q8L2gzPlxuICAgICAgICAgIDxwIGNsYXNzPVwic2NhbGUtc3RhdHVzLXN1YlwiPlxuICAgICAgICAgICAgQmFzZWQgc3RyaWN0bHkgb24gdmVyaWZpYWJsZSBldmlkZW5jZSwgbG9naWNhbCBzb3VuZG5lc3MsIGFuZCBmYWxsYWN5IGF2b2lkYW5jZVx1MjAxNHdoaWNoIGJyaWVmIGlzIGJldHRlciBzdXBwb3J0ZWQ/XG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ2ZXJkaWN0LWNob2ljZXNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ2ZXJkaWN0LWNob2ljZS1idG4gJHt0aGlzLndvcmsuc2VsZWN0ZWRWZXJkaWN0ID09PSAnQScgPyAnc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS1waWNrLXZlcmRpY3Q9XCJBXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidmVyZGljdC1jaG9pY2UtdGl0bGVcIj5QYXNzYWdlIEEgV2luczwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ2ZXJkaWN0LWNob2ljZS1zdWJcIj4ke2VzY2FwZUh0bWwoYy5wYXNzYWdlQS5zdGFuY2VMYWJlbCl9IFx1MjAyMiBZb3VyIFNjb3JlOiAke3Njb3JlQX0vMTU8L3NwYW4+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ2ZXJkaWN0LWNob2ljZS1idG4gJHt0aGlzLndvcmsuc2VsZWN0ZWRWZXJkaWN0ID09PSAnQicgPyAnc2VsZWN0ZWQnIDogJyd9XCIgZGF0YS1waWNrLXZlcmRpY3Q9XCJCXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidmVyZGljdC1jaG9pY2UtdGl0bGVcIj5QYXNzYWdlIEIgV2luczwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ2ZXJkaWN0LWNob2ljZS1zdWJcIj4ke2VzY2FwZUh0bWwoYy5wYXNzYWdlQi5zdGFuY2VMYWJlbCl9IFx1MjAyMiBZb3VyIFNjb3JlOiAke3Njb3JlQn0vMTU8L3NwYW4+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVhZGluZXNzLWNhcmRcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJyZWFkaW5lc3MtZW1ibGVtXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvc2NhbGVzX2VtYmxlbS5wbmdcIiBhbHQ9XCJcIiAvPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlYWRpbmVzcy1zdGF0c1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVhZGluZXNzLXRpdGxlXCI+Q2FzZSBCZW5jaCBDaGVja2xpc3Q8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlYWRpbmVzcy1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj5RdW90ZXMgTG9ja2VkOjwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3Ryb25nPiR7bG9ja2VkRW50cmllcy5sZW5ndGh9IC8gNjwvc3Ryb25nPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJlYWRpbmVzcy1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj5TY2FsZXMgVGFsbHk6PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzdHJvbmc+QnJpZWYgQSAke3Njb3JlQX0vMTUgdnMuIEJyaWVmIEIgJHtzY29yZUJ9LzE1PC9zdHJvbmc+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVhZGluZXNzLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuPk91dGxpbmUgQ2l0YXRpb25zOjwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3Ryb25nPiR7T2JqZWN0LnZhbHVlcyh0aGlzLndvcmsub3V0bGluZSkuZmlsdGVyKEJvb2xlYW4pLmxlbmd0aH0gLyAzPC9zdHJvbmc+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6IGF1dG87IGRpc3BsYXk6IGZsZXg7IGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47IGdhcDogOHB4OyBhbGlnbi1pdGVtczogc3RyZXRjaDtcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tdmVyZGljdFwiIGlkPVwiYnRuLWRlbGl2ZXItdmVyZGljdFwiICR7dmVyZGljdFJlYWR5ID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9nYXZlbC5wbmdcIiBhbHQ9XCJcIiAvPlxuICAgICAgICAgICAgICA8c3Bhbj4ke3ZlcmRpY3RSZWFkeSA/IGBERUxJVkVSIFZFUkRJQ1Q6IFBBU1NBR0UgJHt0aGlzLndvcmsuc2VsZWN0ZWRWZXJkaWN0fWAgOiAnU0VMRUNUIEEgUEFTU0FHRSBBQk9WRSd9PC9zcGFuPlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvc2VjdGlvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJ1YnJpY01vZGFsKGV2OiBDYXNlRXZhbHVhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRDYXNlO1xuICAgIGNvbnN0IGlzTGFzdENhc2UgPSB0aGlzLndvcmsuY2FzZUluZGV4ID49IENBU0VTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgcEEgPSB0b3RhbFBhc3NhZ2VTY29yZSh0aGlzLndvcmsuc2NvcmVzLkEpO1xuICAgIGNvbnN0IHBCID0gdG90YWxQYXNzYWdlU2NvcmUodGhpcy53b3JrLnNjb3Jlcy5CKTtcbiAgICBjb25zdCBlQSA9IHRvdGFsUGFzc2FnZVNjb3JlKGMuZXhwZXJ0U2NvcmVzLkEpO1xuICAgIGNvbnN0IGVCID0gdG90YWxQYXNzYWdlU2NvcmUoYy5leHBlcnRTY29yZXMuQik7XG5cbiAgICBjb25zdCBhdWRpdHNIdG1sID0gZXYucXVvdGVBdWRpdHNcbiAgICAgIC5tYXAoKGEpID0+IHtcbiAgICAgICAgY29uc3QgdGFnSW5mbyA9IGEubG9ja2VkXG4gICAgICAgICAgPyBgWW91ciBUYWc6ICR7Zm9ybWF0Q2F0ZWdvcnlMYWJlbChhLnBsYXllckNhdGVnb3J5ISl9ICR7YS5jYXRlZ29yeUNvcnJlY3QgPyAnXHUyNzEzJyA6ICdcdTI3MTcnfWBcbiAgICAgICAgICA6ICdOb3QgbG9ja2VkJztcbiAgICAgICAgY29uc3QgZmFsbGFjeVRhZyA9IGEucXVvdGUuZmFsbGFjeU5hbWUgPyBgICgke2EucXVvdGUuZmFsbGFjeU5hbWV9KWAgOiAnJztcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYXVkaXQtaXRlbSBjYXQtJHthLnF1b3RlLmNhdGVnb3J5fVwiPlxuICAgICAgICAgICAgPHN0cm9uZz5CcmllZiAke2EucXVvdGUucGFzc2FnZX0gXHUyMDE0ICR7ZXNjYXBlSHRtbChmb3JtYXRDYXRlZ29yeUxhYmVsKGEucXVvdGUuY2F0ZWdvcnkpKX0ke2VzY2FwZUh0bWwoZmFsbGFjeVRhZyl9PC9zdHJvbmc+XG4gICAgICAgICAgICA8c3BhbiBzdHlsZT1cImZsb2F0OnJpZ2h0OyBmb250LWZhbWlseTpzeXN0ZW0tdWksc2Fucy1zZXJpZjsgZm9udC1zaXplOjExcHg7IGZvbnQtd2VpZ2h0OjcwMDtcIj4ke2VzY2FwZUh0bWwodGFnSW5mbyl9PC9zcGFuPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6M3B4OyBjb2xvcjojMzY0MTUyO1wiPiR7ZXNjYXBlSHRtbChhLnF1b3RlLmV4cGxhbmF0aW9uKX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLnVpUm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1oZWFkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicnVicmljLWhlYWQtbGVmdFwiPlxuICAgICAgICAgICAgICA8aW1nIGNsYXNzPVwicnVicmljLXNlYWwtaW1nXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvdmVyZGljdF9zZWFsLnBuZ1wiIGFsdD1cIkNhc2UgQ2xvc2VkIFNlYWxcIiAvPlxuICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJydWJyaWMtYmFubmVyXCI+XG4gICAgICAgICAgICAgICAgICBDYXNlIENsb3NlZDogJHtldi52ZXJkaWN0Q29ycmVjdCA/ICdWZXJkaWN0IFVwaGVsZCEnIDogYEV4cGVydCBQYW5lbCBSdWxlZCBmb3IgUGFzc2FnZSAke2V2LmV4cGVydFdpbm5lcn1gfVxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJydWJyaWMtcmFua1wiPlxuICAgICAgICAgICAgICAgICAgUmFuayBFYXJuZWQ6ICR7ZXNjYXBlSHRtbChldi5yYW5rVGl0bGUpfSBcdTIwMjIgJHtlc2NhcGVIdG1sKGMudGl0bGUpfVxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1zY29yZS1ib3hcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1iaWctc2NvcmVcIj4ke2V2LnRvdGFsU2NvcmV9IC8gMTAwPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJydWJyaWMtc2NvcmUtc3ViXCI+XG4gICAgICAgICAgICAgICAgVmVyZGljdCAke2V2LnZlcmRpY3RQb2ludHN9LzQwIFx1MjAyMiBSdWJyaWMgJHtldi5ydWJyaWNQb2ludHN9LzMwIFx1MjAyMiBRdW90ZXMgJHtldi5sb2NrZXJQb2ludHN9LzE1IFx1MjAyMiBPdXRsaW5lICR7ZXYub3V0bGluZVBvaW50c30vMTVcbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJydWJyaWMtYm9keVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1zdW1tYXJ5LWdyaWRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1ib3hcIj5cbiAgICAgICAgICAgICAgICA8aDQ+V2h5IFBhc3NhZ2UgJHtldi5leHBlcnRXaW5uZXJ9IElzIEJldHRlciBTdXBwb3J0ZWQ8L2g0PlxuICAgICAgICAgICAgICAgIDxwPiR7ZXNjYXBlSHRtbChjLndpbm5lclJhdGlvbmFsZSl9PC9wPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1ib3hcIj5cbiAgICAgICAgICAgICAgICA8aDQ+RmFsbGFjaWVzICZhbXA7IEZsYXdzIGluIFBhc3NhZ2UgJHtldi5leHBlcnRXaW5uZXIgPT09ICdBJyA/ICdCJyA6ICdBJ308L2g0PlxuICAgICAgICAgICAgICAgIDxwPiR7ZXNjYXBlSHRtbChjLmxvc2VyV2Vha25lc3MpfTwvcD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1ib3hcIj5cbiAgICAgICAgICAgICAgPGg0PllvdXIgU2NvcmluZyBTY2FsZXMgdnMuIEV4cGVydCBHRUQgUnVicmljPC9oND5cbiAgICAgICAgICAgICAgPHA+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz5QYXNzYWdlIEE6PC9zdHJvbmc+IFlvdXIgU2NvcmUgJHtwQX0vMTUgKEV2aWRlbmNlICR7dGhpcy53b3JrLnNjb3Jlcy5BLmV2aWRlbmNlfSwgTG9naWMgJHt0aGlzLndvcmsuc2NvcmVzLkEubG9naWN9LCBGYWxsYWN5IEF2b2lkYW5jZSAke3RoaXMud29yay5zY29yZXMuQS5mYWxsYWN5fSlcbiAgICAgICAgICAgICAgICB2cy4gRXhwZXJ0ICR7ZUF9LzE1ICZuYnNwO3wmbmJzcDtcbiAgICAgICAgICAgICAgICA8c3Ryb25nPlBhc3NhZ2UgQjo8L3N0cm9uZz4gWW91ciBTY29yZSAke3BCfS8xNSAoRXZpZGVuY2UgJHt0aGlzLndvcmsuc2NvcmVzLkIuZXZpZGVuY2V9LCBMb2dpYyAke3RoaXMud29yay5zY29yZXMuQi5sb2dpY30sIEZhbGxhY3kgQXZvaWRhbmNlICR7dGhpcy53b3JrLnNjb3Jlcy5CLmZhbGxhY3l9KVxuICAgICAgICAgICAgICAgIHZzLiBFeHBlcnQgJHtlQn0vMTVcbiAgICAgICAgICAgICAgPC9wPlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhdWRpdC1saXN0XCI+JHthdWRpdHNIdG1sfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1mb290ZXJcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tcmVwbGF5LWNhc2VcIj5SZXBsYXkgQ2FzZTwvYnV0dG9uPlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjhweDtcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1yZXR1cm4tdGl0bGVcIj5Eb2NrZXQgTWVudTwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1uZXh0LWNhc2VcIj5cbiAgICAgICAgICAgICAgICAke2lzTGFzdENhc2UgPyAnVmlldyBGaW5hbCBCZW5jaCBTdW1tYXJ5IFx1MjE5MicgOiBgTmV4dCBDYXNlOiAke2VzY2FwZUh0bWwoQ0FTRVNbdGhpcy53b3JrLmNhc2VJbmRleCArIDFdLnRpdGxlKX0gXHUyMTkyYH1cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1yZXBsYXktY2FzZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRDYXNlKHRoaXMud29yay5jYXNlSW5kZXgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcmV0dXJuLXRpdGxlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgdGhpcy5jdXJyZW50RXZhbCA9IG51bGw7XG4gICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tbmV4dC1jYXNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKGlzTGFzdENhc2UpIHtcbiAgICAgICAgdGhpcy5zaG93RmluYWxTdW1tYXJ5KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YXJ0Q2FzZSh0aGlzLndvcmsuY2FzZUluZGV4ICsgMSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhbWVPdmVyU2NyZWVuKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjb3JlcyA9IENBU0VTLm1hcCgoYykgPT4gdGhpcy5zZXNzaW9uRXZhbHNbYy5pZF0/LnRvdGFsU2NvcmUgPz8gdGhpcy5wcm9ncmVzcy5iZXN0U2NvcmVzW2MuaWRdID8/IDApO1xuICAgIGNvbnN0IGF2ZyA9IE1hdGgucm91bmQoc2NvcmVzLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApIC8gQ0FTRVMubGVuZ3RoKTtcbiAgICBjb25zdCBvdmVyYWxsUmFuayA9IGdldFJhbmtUaXRsZShhdmcpO1xuXG4gICAgY29uc3Qgcm93cyA9IENBU0VTLm1hcCgoYywgaSkgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cInJ1YnJpYy1ib3hcIj5cbiAgICAgICAgPGg0PiR7ZXNjYXBlSHRtbChjLmRvY2tldE51bWJlcil9IFx1MjAxNCAke2VzY2FwZUh0bWwoYy50aXRsZSl9PC9oND5cbiAgICAgICAgPHA+PHN0cm9uZz5TY29yZTogJHtzY29yZXNbaV19IC8gMTAwPC9zdHJvbmc+IFx1MjAyMiBXaW5uZXI6IFBhc3NhZ2UgJHtjLndpbm5lcn08L3A+XG4gICAgICA8L2Rpdj5cbiAgICBgKS5qb2luKCcnKTtcblxuICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1zY3JlZW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXBsYXF1ZVwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJ0aXRsZS1lbWJsZW1cIiBzcmM9XCJhc3NldHMvc3ByaXRlcy92ZXJkaWN0X3NlYWwucG5nXCIgYWx0PVwiQ291cnRyb29tIFNlYWxcIiAvPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5Eb2NrZXQgQ29tcGxldGUgXHUyMDIyIEdFRCBSTEEgRXZpZGVuY2UgQXJlbmE8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+JHtlc2NhcGVIdG1sKG92ZXJhbGxSYW5rKX08L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICAgIEF2ZXJhZ2UgRXZhbHVhdGlvbiBTY29yZTogPHN0cm9uZz4ke2F2Z30gLyAxMDA8L3N0cm9uZz4gYWNyb3NzIGFsbCAke0NBU0VTLmxlbmd0aH0gY2l2aWMgcG9saWN5IGNhc2VzLlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicnVicmljLXN1bW1hcnktZ3JpZFwiIHN0eWxlPVwid2lkdGg6MTAwJTsgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiByZXBlYXQoMywgMWZyKTtcIj5cbiAgICAgICAgICAgICR7cm93c31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJidG4tcGxheS1hZ2FpblwiPlN0YXJ0IE5ldyBEb2NrZXQ8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tc3VtbWFyeS1tZW51XCI+UmV0dXJuIHRvIFRpdGxlPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcGxheS1hZ2FpbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2Vzc2lvbkV2YWxzID0ge307XG4gICAgICB0aGlzLnN0YXJ0Q2FzZSgwKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXN1bW1hcnktbWVudScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREZXNrTGlzdGVuZXJzKCk6IHZvaWQge1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1waGFzZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRQaGFzZShidG4uZGF0YXNldC5waGFzZSBhcyBEZXNrUGhhc2UpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWRvY2tldC1tZW51Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB9KTtcblxuICAgIC8vIEJyaWVmcyBwaGFzZSBsaXN0ZW5lcnNcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtcXVvdGUtaWRdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IG9wZW4gPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBjb25zdCBxSWQgPSBlbC5kYXRhc2V0LnF1b3RlSWQhO1xuICAgICAgICB0aGlzLndvcmsuYWN0aXZlUXVvdGVQb3BvdmVySWQgPSB0aGlzLndvcmsuYWN0aXZlUXVvdGVQb3BvdmVySWQgPT09IHFJZCA/IG51bGwgOiBxSWQ7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgIH07XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIG9wZW4pO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIG9wZW4oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtaW5zcGVjdC1xdW90ZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLndvcmsuYWN0aXZlUXVvdGVQb3BvdmVySWQgPSBidG4uZGF0YXNldC5pbnNwZWN0UXVvdGUhO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS10YWctY2F0XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMud29yay5hY3RpdmVRdW90ZVBvcG92ZXJJZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmxvY2tRdW90ZSh0aGlzLndvcmsuYWN0aXZlUXVvdGVQb3BvdmVySWQsIGJ0bi5kYXRhc2V0LnRhZ0NhdCBhcyBRdW90ZUNhdGVnb3J5KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXVubG9jay1xdW90ZV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy51bmxvY2tRdW90ZShidG4uZGF0YXNldC51bmxvY2tRdW90ZSEpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLW5leHQtc2NhbGVzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZXRQaGFzZSgnc2NhbGVzJyk7XG4gICAgfSk7XG5cbiAgICAvLyBTY2FsZXMgcGhhc2UgbGlzdGVuZXJzXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXNjb3JlLXBdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0Q3JpdGVyaW9uU2NvcmUoXG4gICAgICAgICAgYnRuLmRhdGFzZXQuc2NvcmVQIGFzIFBhc3NhZ2VJZCxcbiAgICAgICAgICBidG4uZGF0YXNldC5zY29yZUsgYXMga2V5b2YgQ3JpdGVyaW9uU2NvcmVzLFxuICAgICAgICAgIE51bWJlcihidG4uZGF0YXNldC5zY29yZVYpXG4gICAgICAgICk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tbmV4dC1vdXRsaW5lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZXRQaGFzZSgnb3V0bGluZScpO1xuICAgIH0pO1xuXG4gICAgLy8gT3V0bGluZSAmIFZlcmRpY3QgcGhhc2UgbGlzdGVuZXJzXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLW91dGxpbmUtc2xvdF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy53b3JrLmFjdGl2ZU91dGxpbmVTbG90ID0gZWwuZGF0YXNldC5vdXRsaW5lU2xvdCBhcyBPdXRsaW5lU2xvdEtleTtcbiAgICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtY2xlYXItc2xvdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgY29uc3Qgc2xvdCA9IGJ0bi5kYXRhc2V0LmNsZWFyU2xvdCBhcyBPdXRsaW5lU2xvdEtleTtcbiAgICAgICAgdGhpcy53b3JrLm91dGxpbmVbc2xvdF0gPSBudWxsO1xuICAgICAgICB0aGlzLndvcmsuYWN0aXZlT3V0bGluZVNsb3QgPSBzbG90O1xuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1hc3NpZ24tcXVvdGVdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLndvcmsuYWN0aXZlT3V0bGluZVNsb3QgPz8gJ3N0cm9uZ2VzdF9ldmlkZW5jZSc7XG4gICAgICAgIHRoaXMuYXNzaWduT3V0bGluZVF1b3RlKHNsb3QsIGJ0bi5kYXRhc2V0LmFzc2lnblF1b3RlISk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tYmFjay1icmllZnMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldFBoYXNlKCdicmllZnMnKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1waWNrLXZlcmRpY3RdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2NhbGVfdGljaycpO1xuICAgICAgICB0aGlzLndvcmsuc2VsZWN0ZWRWZXJkaWN0ID0gYnRuLmRhdGFzZXQucGlja1ZlcmRpY3QgYXMgUGFzc2FnZUlkO1xuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tZGVsaXZlci12ZXJkaWN0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5kZWxpdmVyVmVyZGljdCgpO1xuICAgIH0pO1xuICB9XG59XG5cbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIHZvaWQgZG9jdW1lbnQuZm9udHM/LnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gIG5ldyBWZXJkaWN0QnlFdmlkZW5jZUFwcCgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FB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
