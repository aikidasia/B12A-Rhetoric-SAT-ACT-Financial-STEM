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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/bgm_newsroom.mp3",
    paper: "assets/audio/sfx_paper.wav",
    typewriter: "assets/audio/sfx_typewriter.wav",
    error: "assets/audio/sfx_error.wav",
    alert: "assets/audio/sfx_alert.wav",
    bot: "assets/audio/sfx_bot.wav",
    publish: "assets/audio/sfx_publish.wav"
  };
  var NewsroomAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.72,
        muteStorageKey: "data_spin_detector_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager.load(AUDIO_TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted && !this.manager.isMuted()) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted && !this.manager.isMuted()) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 400 });
      }
    }
    play(name, rate = 1) {
      if (this.manager.isMuted()) return;
      if (!this.loaded) {
        this.unlockAndStartBgm();
        return;
      }
      this.manager.playSfx(name, {
        volume: name === "alert" ? 0.85 : 0.72,
        rate,
        jitter: name === "typewriter" ? 0.06 : 0.03
      });
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/ambient.ts
  var NewsroomCanvas = class {
    canvas;
    ctx;
    bgImg;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    sparks = [];
    scanProgress = -1;
    // 0..1 when Fact-Check Bot scans
    crashFlash = 0;
    // 0..1 red urgency vignette
    lowTimePulse = 0;
    time = 0;
    rafId = null;
    lastTs = 0;
    paused = false;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/bg_newsroom.png";
      this.resize();
      window.addEventListener("resize", this.handleResize);
      this.startLoop();
    }
    handleResize = () => {
      this.resize();
    };
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setPaused(paused) {
      this.paused = paused;
    }
    setLowTimeUrgency(urgency) {
      this.lowTimePulse = Math.max(0, Math.min(1, urgency));
    }
    triggerBotScan() {
      this.scanProgress = 0;
    }
    triggerCrashFlash() {
      this.crashFlash = 1;
    }
    burst(x, y, color, count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 70 + Math.random() * 170;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.35,
          size: 2.5 + Math.random() * 3.5,
          color
        });
      }
      if (this.sparks.length > 140) {
        this.sparks.splice(0, this.sparks.length - 140);
      }
    }
    step(dt) {
      this.time += dt;
      if (this.scanProgress >= 0) {
        this.scanProgress += dt * 1.45;
        if (this.scanProgress > 1.05) {
          this.scanProgress = -1;
        }
      }
      if (this.crashFlash > 0) {
        this.crashFlash = Math.max(0, this.crashFlash - dt * 1.1);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 320 * dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const iw = this.bgImg.naturalWidth;
        const ih = this.bgImg.naturalHeight;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (w - dw) * 0.5;
        const dy = (h - dh) * 0.5;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = "#131A22";
        ctx.fillRect(0, 0, w, h);
      }
      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        Math.min(w, h) * 0.12,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.78
      );
      grad.addColorStop(0, "rgba(15, 22, 30, 0.42)");
      grad.addColorStop(1, "rgba(10, 15, 22, 0.84)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.strokeStyle = "rgba(16, 185, 129, 0.10)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const baseY = h * 0.24;
      for (let x = 0; x <= w; x += 28) {
        const wave = Math.sin(x * 0.012 + this.time * 0.7) * 14 + Math.cos(x * 0.029 - this.time * 0.4) * 7;
        if (x === 0) ctx.moveTo(x, baseY + wave);
        else ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
      ctx.restore();
      if (this.scanProgress >= 0 && this.scanProgress <= 1) {
        const scanY = this.scanProgress * h;
        const scanGrad = ctx.createLinearGradient(0, scanY - 46, 0, scanY + 12);
        scanGrad.addColorStop(0, "rgba(16, 185, 129, 0)");
        scanGrad.addColorStop(0.75, "rgba(16, 185, 129, 0.22)");
        scanGrad.addColorStop(1, "rgba(52, 211, 153, 0.65)");
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 46, w, 58);
        ctx.fillStyle = "rgba(110, 231, 183, 0.9)";
        ctx.fillRect(0, scanY, w, 2.5);
      }
      const redIntensity = Math.max(
        this.crashFlash * 0.42,
        this.lowTimePulse * (0.14 + 0.12 * Math.sin(this.time * 7.5))
      );
      if (redIntensity > 0.01) {
        const edgeGrad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.5,
          Math.min(w, h) * 0.3,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        edgeGrad.addColorStop(0, "rgba(220, 38, 38, 0)");
        edgeGrad.addColorStop(1, `rgba(220, 38, 38, ${redIntensity.toFixed(3)})`);
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, w, h);
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
      }
      ctx.globalAlpha = 1;
    }
    startLoop() {
      const tick = (ts) => {
        if (!this.lastTs) this.lastTs = ts;
        const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastTs) / 1e3));
        this.lastTs = ts;
        if (!this.paused) {
          this.step(dt);
        }
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    dispose() {
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.handleResize);
    }
  };

  // src/cases.ts
  var SPIN_META = {
    relative_vs_absolute: {
      key: "1",
      shortLabel: "Rel vs. Abs %",
      label: "Relative vs. Absolute %",
      colorClass: "tag-rel",
      desc: "Distorting scale with huge % on a tiny base or minimizing real shifts."
    },
    cherry_picked_dates: {
      key: "2",
      shortLabel: "Cherry-Picked Dates",
      label: "Cherry-Picked Dates",
      colorClass: "tag-date",
      desc: "Slicing the start or end date to hide the full baseline trend."
    },
    loaded_verbs: {
      key: "3",
      shortLabel: "Loaded Framing",
      label: "Loaded Framing Verbs",
      colorClass: "tag-verb",
      desc: "Emotionally charged verbs or adjectives replacing neutral measurement."
    }
  };
  var SHIFT_CONFIG = {
    0: {
      title: "NEWSROOM BRIEFING",
      subtitle: "Tutorial Case \u2014 Untimed Practice",
      timeLimitSec: 0,
      botCharges: 1
    },
    1: {
      title: "SHIFT 1: METRO & LABOR DESK",
      subtitle: "3 Policy Briefs \u2022 Timed Deadline",
      timeLimitSec: 135,
      botCharges: 2
    },
    2: {
      title: "SHIFT 2: MACRO & MARKETS DESK",
      subtitle: "3 Policy Briefs \u2022 Market Volatility",
      timeLimitSec: 125,
      botCharges: 2
    },
    3: {
      title: "SHIFT 3: SENIOR INVESTIGATIVE DESK",
      subtitle: "3 Policy Briefs \u2022 Front-Page Deadline",
      timeLimitSec: 115,
      botCharges: 2
    }
  };
  var ALL_CASES = [
    // =========================================================================
    // TUTORIAL CASE (SHIFT 0 — UNTIMED)
    // =========================================================================
    {
      id: "tut-2-to-3",
      shift: 0,
      caseNumberLabel: "TUTORIAL CASE",
      topic: "Regional Green-Transit Startups (Q1\u2013Q4)",
      unit: "startups",
      rawYMin: 0,
      rawYMax: 8,
      isTutorial: true,
      dataPoints: [
        { label: "Q1", value: 2 },
        { label: "Q2", value: 2 },
        { label: "Q3", value: 2 },
        { label: "Q4", value: 3 }
      ],
      briefs: [
        {
          side: "left",
          outlet: "THE BULLISH BULLETIN",
          stanceLabel: "OPTIMIST BRIEF",
          accent: "bullish",
          framedStartIdx: 0,
          framedEndIdx: 3,
          framedYMin: 1.8,
          framedYMax: 3.2,
          chartCaptionFramed: "Y-axis cropped to 1.8\u20133.2 exaggerates a +1 step.",
          chartDistortionHint: "Truncated Y-Axis (starts at 1.8)",
          headlineSegments: [
            {
              id: "t-l-1",
              text: "Green-Transit Startups",
              kind: "neutral",
              explanation: "Plain subject noun \u2014 factual and neutral."
            },
            {
              id: "t-l-2",
              text: "Skyrocket",
              kind: "loaded_verbs",
              neutralReplacement: "increase",
              explanation: '"Skyrocket" is a loaded verb exaggerating a single new company.'
            },
            {
              id: "t-l-3",
              text: "in",
              kind: "neutral",
              explanation: "Standard preposition."
            },
            {
              id: "t-l-4",
              text: "50% Surge!",
              kind: "relative_vs_absolute",
              neutralReplacement: "rise from 2 to 3",
              explanation: "A 50% relative jump hides that the actual base grew from just 2 to 3."
            }
          ],
          bodySegments: [
            {
              id: "t-l-5",
              text: "New filings rose",
              kind: "neutral",
              explanation: "Factual reporting statement."
            },
            {
              id: "t-l-6",
              text: "from 2 to 3 startups",
              kind: "neutral",
              explanation: "Exact raw baseline numbers \u2014 keep factual data intact!"
            },
            {
              id: "t-l-7",
              text: "across Q1 through Q4.",
              kind: "neutral",
              explanation: "Full reporting period."
            }
          ]
        },
        {
          side: "right",
          outlet: "THE BEARISH BRIEF",
          stanceLabel: "ALARMIST BRIEF",
          accent: "bearish",
          framedStartIdx: 0,
          framedEndIdx: 2,
          framedYMin: 0,
          framedYMax: 8,
          chartCaptionFramed: "Chart stops at Q3, hiding the Q4 uptick.",
          chartDistortionHint: "Cherry-Picked Range (omits Q4)",
          headlineSegments: [
            {
              id: "t-r-1",
              text: "Stagnant",
              kind: "loaded_verbs",
              neutralReplacement: "Small-scale",
              explanation: '"Stagnant" injects negative editorial judgment.'
            },
            {
              id: "t-r-2",
              text: "Transit Sector Crawls on",
              kind: "neutral",
              explanation: "Context framing."
            },
            {
              id: "t-r-3",
              text: "Mere 1-Unit Gain",
              kind: "relative_vs_absolute",
              neutralReplacement: "1-startup increase",
              explanation: 'Downplaying "mere 1-unit gain" frames the exact same 2\u21923 data as failure.'
            }
          ],
          bodySegments: [
            {
              id: "t-r-4",
              text: "Analysts cite zero growth",
              kind: "neutral",
              explanation: "Attribution phrase."
            },
            {
              id: "t-r-5",
              text: "looking strictly at Q1\u2013Q3",
              kind: "cherry_picked_dates",
              neutralReplacement: "across the full Q1\u2013Q4 year",
              explanation: "Stopping at Q3 cherry-picks the flat stretch and omits Q4."
            },
            {
              id: "t-r-6",
              text: "in regional mobility permits.",
              kind: "neutral",
              explanation: "Neutral closing context."
            }
          ]
        }
      ],
      frontPageHeadline: "Regional Green-Transit Startups Edge Up From 2 to 3 in Q4",
      frontPageSubhead: "Full-year ledger shows modest 1-firm addition after three flat quarters.",
      frontPageLead: 'Stripping away both "50% surge" hype and "stagnant" gloom, municipal filings confirm the sector held at 2 startups from Q1 through Q3 before adding a third firm in Q4.'
    },
    // =========================================================================
    // SHIFT 1 — METRO & LABOR DESK
    // =========================================================================
    {
      id: "s1-c1-apprenticeships",
      shift: 1,
      caseNumberLabel: "CASE 1 / 3",
      topic: "Metro Clean-Tech Apprenticeships (2021\u20132025)",
      unit: "slots",
      rawYMin: 0,
      rawYMax: 20,
      dataPoints: [
        { label: "2021", value: 8 },
        { label: "2022", value: 9 },
        { label: "2023", value: 4 },
        { label: "2024", value: 5 },
        { label: "2025", value: 6 }
      ],
      briefs: [
        {
          side: "left",
          outlet: "CIVIC GROWTH WIRE",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 2,
          framedEndIdx: 4,
          framedYMin: 3.5,
          framedYMax: 6.5,
          chartCaptionFramed: "Starts at the 2023 trough (4) and crops y-axis.",
          chartDistortionHint: "Starts at 2023 dip + truncated axis",
          headlineSegments: [
            {
              id: "s1c1-l1",
              text: "Apprenticeships",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s1c1-l2",
              text: "Explode by 50%",
              kind: "relative_vs_absolute",
              neutralReplacement: "rise by 2 slots",
              explanation: "Going from 4 to 6 is 50% only on a tiny base of 4 slots."
            },
            {
              id: "s1c1-l3",
              text: "Since 2023 Low!",
              kind: "cherry_picked_dates",
              neutralReplacement: "after falling from 8 in 2021",
              explanation: "Starting at the 2023 trough hides that 2025 (6) is still below 2021 (8)."
            }
          ],
          bodySegments: [
            {
              id: "s1c1-l4",
              text: "Program directors hail a",
              kind: "neutral",
              explanation: "Attribution."
            },
            {
              id: "s1c1-l5",
              text: "roaring comeback",
              kind: "loaded_verbs",
              neutralReplacement: "partial recovery",
              explanation: '"Roaring comeback" uses hype instead of neutral measurement.'
            },
            {
              id: "s1c1-l6",
              text: "reaching 6 paid slots in 2025.",
              kind: "neutral",
              explanation: "Accurate 2025 raw count."
            }
          ]
        },
        {
          side: "right",
          outlet: "METRO WATCHDOG",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 1,
          framedEndIdx: 4,
          framedYMin: 0,
          framedYMax: 20,
          chartCaptionFramed: "Starts at the 2022 peak (9) to maximize decline.",
          chartDistortionHint: "Starts at 2022 peak",
          headlineSegments: [
            {
              id: "s1c1-r1",
              text: "Training Pipeline",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s1c1-r2",
              text: "Collapses by a Third",
              kind: "loaded_verbs",
              neutralReplacement: "declines by 3 slots",
              explanation: '"Collapses" dramatizes a 3-slot change.'
            },
            {
              id: "s1c1-r3",
              text: "From 2022 Peak",
              kind: "cherry_picked_dates",
              neutralReplacement: "over the 5-year span",
              explanation: "Anchoring at the 2022 high (9) exaggerates the net drop."
            }
          ],
          bodySegments: [
            {
              id: "s1c1-r4",
              text: "City records list 8 slots in 2021",
              kind: "neutral",
              explanation: "Factual baseline figure."
            },
            {
              id: "s1c1-r5",
              text: "and 6 slots in 2025.",
              kind: "neutral",
              explanation: "Factual endpoint figure."
            }
          ]
        }
      ],
      frontPageHeadline: "Clean-Tech Apprenticeships Recover to 6 Slots, Still Below 2021 Level",
      frontPageSubhead: "Five-year count moved from 8 in 2021 to a 2023 dip of 4 before rising to 6.",
      frontPageLead: "Viewed on a full 2021\u20132025 baseline, metro apprenticeship slots added 2 seats over the past two years while remaining 2 seats shy of 2021 capacity."
    },
    {
      id: "s1-c2-freight",
      shift: 1,
      caseNumberLabel: "CASE 2 / 3",
      topic: "Coastal Freight Volume Index (Q1\u2013Q5)",
      unit: "pts",
      rawYMin: 0,
      rawYMax: 130,
      dataPoints: [
        { label: "Q1", value: 100 },
        { label: "Q2", value: 104 },
        { label: "Q3", value: 98 },
        { label: "Q4", value: 106 },
        { label: "Q5", value: 108 }
      ],
      crashEvent: {
        headline: "BREAKING: PORT STRIKE HALTS COASTAL FREIGHT!",
        subhead: "Q6 index plunges from 108 to 74 overnight \u2014 active briefs updated live!",
        shockPoint: { label: "Q6!", value: 74, isShock: true },
        targetSide: "left",
        injectedSegment: {
          id: "s1c2-crash",
          text: "ignoring Q6 as a mere 34-point blip",
          kind: "relative_vs_absolute",
          neutralReplacement: "following a 31.5% Q6 drop to 74",
          explanation: 'Calling a 31.5% index crash (108\u219274) a "mere blip" minimizes a huge drop!',
          isCrashInjection: true
        },
        updatedCaptionFramed: "LIVE SHOCK: Q6 plunged to 74 (-31.5%)!"
      },
      briefs: [
        {
          side: "left",
          outlet: "HARBOR LEDGER",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 2,
          framedEndIdx: 4,
          framedYMin: 95,
          framedYMax: 110,
          chartCaptionFramed: "Crops y-axis to 95\u2013110 and starts at Q3 dip.",
          chartDistortionHint: "Truncated axis + Q3 start",
          headlineSegments: [
            {
              id: "s1c2-l1",
              text: "Port Volume",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s1c2-l2",
              text: "Soars Unstoppably",
              kind: "loaded_verbs",
              neutralReplacement: "rises modestly",
              explanation: '"Soars unstoppably" is loaded promotional language.'
            },
            {
              id: "s1c2-l3",
              text: "Since Q3 Slump",
              kind: "cherry_picked_dates",
              neutralReplacement: "from Q1 through Q5",
              explanation: "Starting at the Q3 dip (98) inflates the apparent gain."
            }
          ],
          bodySegments: [
            {
              id: "s1c2-l4",
              text: "Index climbed from 100 in Q1",
              kind: "neutral",
              explanation: "Factual baseline."
            },
            {
              id: "s1c2-l5",
              text: "to 108 in Q5.",
              kind: "neutral",
              explanation: "Factual Q5 level."
            }
          ]
        },
        {
          side: "right",
          outlet: "TRADE SKEPTIC",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 1,
          framedEndIdx: 2,
          framedYMin: 94,
          framedYMax: 106,
          chartCaptionFramed: "Zooms strictly on Q2\u2192Q3 dip.",
          chartDistortionHint: "Cherry-picked Q2\u2013Q3 drop",
          headlineSegments: [
            {
              id: "s1c2-r1",
              text: "Freight Corridors",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s1c2-r2",
              text: "Hemorrhage Cargo",
              kind: "loaded_verbs",
              neutralReplacement: "dip temporarily",
              explanation: '"Hemorrhage" is alarmist loaded framing.'
            },
            {
              id: "s1c2-r3",
              text: "in Brutal Q2\u2013Q3 Slide",
              kind: "cherry_picked_dates",
              neutralReplacement: "before rebounding in Q4\u2013Q5",
              explanation: "Isolating Q2\u2013Q3 omits the subsequent recovery."
            }
          ],
          bodySegments: [
            {
              id: "s1c2-r4",
              text: "Mid-year index slipped 6 points",
              kind: "neutral",
              explanation: "Accurate Q2\u2192Q3 difference."
            },
            {
              id: "s1c2-r5",
              text: "from 104 to 98.",
              kind: "neutral",
              explanation: "Accurate raw numbers."
            }
          ]
        }
      ],
      frontPageHeadline: "Port Strike Sends Coastal Freight Index Down 31.5% After Steady Year",
      frontPageSubhead: "Index rose gradually from 100 to 108 before plunging to 74 in Q6.",
      frontPageLead: "Before the Q6 port stoppage dropped the index to 74, coastal freight had tracked within an 8-point range from Q1 to Q5."
    },
    {
      id: "s1-c3-batteries",
      shift: 1,
      caseNumberLabel: "CASE 3 / 3",
      topic: "Home Battery Rebates Claimed (Thousands)",
      unit: "k claims",
      rawYMin: 0,
      rawYMax: 25,
      dataPoints: [
        { label: "2021", value: 12 },
        { label: "2022", value: 18 },
        { label: "2023", value: 16 },
        { label: "2024", value: 15 },
        { label: "2025", value: 17 }
      ],
      briefs: [
        {
          side: "left",
          outlet: "GRID FUTURES DAILY",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 0,
          framedEndIdx: 4,
          framedYMin: 11,
          framedYMax: 19,
          chartCaptionFramed: "Truncates y-axis at 11k to amplify 2021\u20132025 slope.",
          chartDistortionHint: "Truncated Y-Axis (11\u201319k)",
          headlineSegments: [
            {
              id: "s1c3-l1",
              text: "Battery Rebates",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s1c3-l2",
              text: "Skyrocket 42%",
              kind: "loaded_verbs",
              neutralReplacement: "increase 42% (from 12k to 17k)",
              explanation: '"Skyrocket" injects hype into a steady 5-year gain.'
            },
            {
              id: "s1c3-l3",
              text: "in Five-Year Run",
              kind: "neutral",
              explanation: "Full 5-year reporting window."
            }
          ],
          bodySegments: [
            {
              id: "s1c3-l4",
              text: "Claims rose from 12k in 2021",
              kind: "neutral",
              explanation: "Factual start value."
            },
            {
              id: "s1c3-l5",
              text: "with a massive 13.3% surge since 2024",
              kind: "cherry_picked_dates",
              neutralReplacement: "rebounding 2k from 2024 to 17k",
              explanation: "Spotlighting only 2024\u21922025 ignores the 2022 peak of 18k."
            }
          ]
        },
        {
          side: "right",
          outlet: "TAXPAYER AUDIT",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 1,
          framedEndIdx: 3,
          framedYMin: 14,
          framedYMax: 18.5,
          chartCaptionFramed: "Slices 2022\u20132024 only, omitting 2021 and 2025.",
          chartDistortionHint: "Cherry-Picked 2022\u20132024 window",
          headlineSegments: [
            {
              id: "s1c3-r1",
              text: "Rebate Program",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s1c3-r2",
              text: "Plummets",
              kind: "loaded_verbs",
              neutralReplacement: "dips",
              explanation: '"Plummets" overstates a mild pullback.'
            },
            {
              id: "s1c3-r3",
              text: "From 2022 to 2024",
              kind: "cherry_picked_dates",
              neutralReplacement: "before rebounding in 2025",
              explanation: "Cutting off 2021 and 2025 manufactures a downward-only chart."
            }
          ],
          bodySegments: [
            {
              id: "s1c3-r4",
              text: "Critics dismiss the 2025 rebound as",
              kind: "neutral",
              explanation: "Attribution."
            },
            {
              id: "s1c3-r5",
              text: "a trivial 2-unit bump",
              kind: "relative_vs_absolute",
              neutralReplacement: "a 2,000-claim increase",
              explanation: 'Calling 2,000 households a "trivial 2-unit bump" strips away the thousands scale.'
            }
          ]
        }
      ],
      frontPageHeadline: "Home Battery Rebates Reach 17,000 Claims, Up 5,000 Since 2021",
      frontPageSubhead: "Annual demand remains near its 2022 high of 18,000 after a mild two-year dip.",
      frontPageLead: "Complete five-year utility records show household battery claims climbed from 12,000 in 2021 to 17,000 in 2025."
    },
    // =========================================================================
    // SHIFT 2 — MACRO & MARKETS DESK
    // =========================================================================
    {
      id: "s2-c1-microloans",
      shift: 2,
      caseNumberLabel: "CASE 1 / 3",
      topic: "Small-Business Microloan Default Rate (%)",
      unit: "%",
      rawYMin: 0,
      rawYMax: 5,
      dataPoints: [
        { label: "Q1", value: 1 },
        { label: "Q2", value: 1.1 },
        { label: "Q3", value: 1.2 },
        { label: "Q4", value: 1.5 }
      ],
      briefs: [
        {
          side: "left",
          outlet: "CREDIT OPTIMIST",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 0,
          framedEndIdx: 3,
          framedYMin: 0,
          framedYMax: 10,
          chartCaptionFramed: "Stretches y-axis to 10% so 1.0%\u21921.5% looks flat.",
          chartDistortionHint: "Overscaled Y-Axis (0\u201310%)",
          headlineSegments: [
            {
              id: "s2c1-l1",
              text: "Microloan Defaults Stay",
              kind: "neutral",
              explanation: "Neutral lead."
            },
            {
              id: "s2c1-l2",
              text: "Virtually Frozen",
              kind: "loaded_verbs",
              neutralReplacement: "low at 1.5%",
              explanation: '"Virtually frozen" glosses over a steady upward drift.'
            },
            {
              id: "s2c1-l3",
              text: "With Tiny 0.5-Point Tick",
              kind: "relative_vs_absolute",
              neutralReplacement: "rising from 1.0% to 1.5%",
              explanation: 'Calling a 50% relative rise in defaults a "tiny 0.5-point tick" downplays credit risk.'
            }
          ],
          bodySegments: [
            {
              id: "s2c1-l4",
              text: "98.5% of borrowers remain current",
              kind: "neutral",
              explanation: "Factual complement of 1.5% default rate."
            },
            {
              id: "s2c1-l5",
              text: "at Q4 close.",
              kind: "neutral",
              explanation: "Neutral timestamp."
            }
          ]
        },
        {
          side: "right",
          outlet: "RISK ALARM DAILY",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 0,
          framedEndIdx: 3,
          framedYMin: 0.9,
          framedYMax: 1.6,
          chartCaptionFramed: "Crops y-axis to 0.9%\u20131.6% to create a steep cliff.",
          chartDistortionHint: "Truncated Y-Axis (0.9%\u20131.6%)",
          headlineSegments: [
            {
              id: "s2c1-r1",
              text: "Default Rate",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s2c1-r2",
              text: "Explodes 50%",
              kind: "relative_vs_absolute",
              neutralReplacement: "rises 0.5 percentage points",
              explanation: 'Saying "50%" without the 1.0% base makes 1.5% sound like half of all loans failed.'
            },
            {
              id: "s2c1-r3",
              text: "in Crippling Wave!",
              kind: "loaded_verbs",
              neutralReplacement: "over four quarters",
              explanation: '"Crippling wave" is fear-inducing loaded framing.'
            }
          ],
          bodySegments: [
            {
              id: "s2c1-r4",
              text: "Quarterly filings rose from 1.0%",
              kind: "neutral",
              explanation: "Accurate Q1 rate."
            },
            {
              id: "s2c1-r5",
              text: "to 1.5% by Q4.",
              kind: "neutral",
              explanation: "Accurate Q4 rate."
            }
          ]
        }
      ],
      frontPageHeadline: "Microloan Defaults Edge From 1.0% to 1.5% Over Four Quarters",
      frontPageSubhead: "A 0.5-percentage-point rise represents a 50% relative increase on a low base.",
      frontPageLead: "Both relative and absolute figures matter: while 98.5% of microloans remain current, lenders note defaults ticked up each quarter from 1.0% to 1.5%."
    },
    {
      id: "s2-c2-semis",
      shift: 2,
      caseNumberLabel: "CASE 2 / 3",
      topic: "Semiconductor Export Index (Jan\u2013May)",
      unit: "idx",
      rawYMin: 0,
      rawYMax: 140,
      dataPoints: [
        { label: "Jan", value: 112 },
        { label: "Feb", value: 115 },
        { label: "Mar", value: 109 },
        { label: "Apr", value: 118 },
        { label: "May", value: 120 }
      ],
      crashEvent: {
        headline: "BREAKING: EMERGENCY CHIP TARIFF SHOCK!",
        subhead: "June export index plunges from 120 to 82 \u2014 re-evaluate active briefs!",
        shockPoint: { label: "Jun!", value: 82, isShock: true },
        targetSide: "right",
        injectedSegment: {
          id: "s2c2-crash",
          text: "proving chip trade is obliterated forever",
          kind: "loaded_verbs",
          neutralReplacement: "dropping 31.7% in June to 82",
          explanation: '"Obliterated forever" is extreme loaded panic instead of reporting the June drop.',
          isCrashInjection: true
        },
        updatedCaptionFramed: "LIVE SHOCK: June dropped to 82 (-31.7%)!"
      },
      briefs: [
        {
          side: "left",
          outlet: "SILICON DISPATCH",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 2,
          framedEndIdx: 4,
          framedYMin: 106,
          framedYMax: 122,
          chartCaptionFramed: "Starts at March dip (109) with cropped axis.",
          chartDistortionHint: "Starts at Mar dip + cropped axis",
          headlineSegments: [
            {
              id: "s2c2-l1",
              text: "Chip Exports",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s2c2-l2",
              text: "Rocket 10% Higher",
              kind: "loaded_verbs",
              neutralReplacement: "gain 11 points",
              explanation: '"Rocket" is loaded celebratory rhetoric.'
            },
            {
              id: "s2c2-l3",
              text: "Since March Trough",
              kind: "cherry_picked_dates",
              neutralReplacement: "from Jan through May",
              explanation: "Starting at March (109) exaggerates the Jan\u2013May gain (112\u2192120)."
            }
          ],
          bodySegments: [
            {
              id: "s2c2-l4",
              text: "Customs data reached 120 in May",
              kind: "neutral",
              explanation: "Factual May reading."
            },
            {
              id: "s2c2-l5",
              text: "up from 112 in January.",
              kind: "neutral",
              explanation: "Factual Jan baseline."
            }
          ]
        },
        {
          side: "right",
          outlet: "SUPPLY CHAIN BEAR",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 1,
          framedEndIdx: 2,
          framedYMin: 105,
          framedYMax: 117,
          chartCaptionFramed: "Isolates Feb\u2192Mar 6-point pullback.",
          chartDistortionHint: "Cherry-Picked Feb\u2013Mar slice",
          headlineSegments: [
            {
              id: "s2c2-r1",
              text: "Export Momentum",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s2c2-r2",
              text: "Crashes in Feb\u2013Mar",
              kind: "cherry_picked_dates",
              neutralReplacement: "dipped briefly in March",
              explanation: "Focusing only on Feb\u2013Mar ignores the April\u2013May rebound."
            },
            {
              id: "s2c2-r3",
              text: "With Mere 8-Point Gain All Spring",
              kind: "relative_vs_absolute",
              neutralReplacement: "before the June tariff shock",
              explanation: 'Dismissing a steady 7.1% index gain as "mere" underplays the baseline.'
            }
          ],
          bodySegments: [
            {
              id: "s2c2-r4",
              text: "March dipped to 109",
              kind: "neutral",
              explanation: "Factual March value."
            },
            {
              id: "s2c2-r5",
              text: "after 115 in February.",
              kind: "neutral",
              explanation: "Factual February value."
            }
          ]
        }
      ],
      frontPageHeadline: "Tariff Shock Cuts Chip Export Index to 82 After Steady 112\u2013120 Spring",
      frontPageSubhead: "June drop of 38 points reverses five months of gradual export gains.",
      frontPageLead: "Semiconductor exports climbed modestly from 112 in January to 120 in May before emergency tariffs pulled the June index down 31.7% to 82."
    },
    {
      id: "s2-c3-housing",
      shift: 2,
      caseNumberLabel: "CASE 3 / 3",
      topic: "Urban Housing Permits Issued (Hundreds)",
      unit: "\xD7100",
      rawYMin: 0,
      rawYMax: 40,
      dataPoints: [
        { label: "2021", value: 24 },
        { label: "2022", value: 16 },
        { label: "2023", value: 32 },
        { label: "2024", value: 29 },
        { label: "2025", value: 28 }
      ],
      briefs: [
        {
          side: "left",
          outlet: "URBAN BUILDER",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 1,
          framedEndIdx: 4,
          framedYMin: 14,
          framedYMax: 34,
          chartCaptionFramed: "Starts at 2022 slump (16) to claim a 75% boom.",
          chartDistortionHint: "Starts at 2022 trough",
          headlineSegments: [
            {
              id: "s2c3-l1",
              text: "Housing Permits",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s2c3-l2",
              text: "Boom 75% Higher",
              kind: "loaded_verbs",
              neutralReplacement: "stand 16.7% above 2021",
              explanation: '"Boom" is loaded hype.'
            },
            {
              id: "s2c3-l3",
              text: "Since 2022 Low!",
              kind: "cherry_picked_dates",
              neutralReplacement: "across 2021\u20132025",
              explanation: "Using the unusual 2022 trough (16) inflates the 5-year trend (24\u219228)."
            }
          ],
          bodySegments: [
            {
              id: "s2c3-l4",
              text: "City planners logged 2,800 permits",
              kind: "neutral",
              explanation: "Factual 2025 count."
            },
            {
              id: "s2c3-l5",
              text: "across metro districts in 2025.",
              kind: "neutral",
              explanation: "Neutral context."
            }
          ]
        },
        {
          side: "right",
          outlet: "RENTERS CHRONICLE",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 2,
          framedEndIdx: 4,
          framedYMin: 26,
          framedYMax: 33,
          chartCaptionFramed: "Starts at 2023 peak (32) with cropped y-axis.",
          chartDistortionHint: "Starts at 2023 peak + cropped axis",
          headlineSegments: [
            {
              id: "s2c3-r1",
              text: "Permit Pipeline in",
              kind: "neutral",
              explanation: "Neutral lead."
            },
            {
              id: "s2c3-r2",
              text: "Alarming Freefall",
              kind: "loaded_verbs",
              neutralReplacement: "gradual pullback",
              explanation: '"Alarming freefall" exaggerates a drop from 32 to 28.'
            },
            {
              id: "s2c3-r3",
              text: "Every Year Since 2023",
              kind: "cherry_picked_dates",
              neutralReplacement: "after the 2023 peak of 3,200",
              explanation: "Starting at the 2023 peak conceals that 2025 is still above 2021."
            }
          ],
          bodySegments: [
            {
              id: "s2c3-r4",
              text: "Permits fell from 3,200 in 2023",
              kind: "neutral",
              explanation: "Accurate 2023 figure."
            },
            {
              id: "s2c3-r5",
              text: "to 2,800 in 2025.",
              kind: "neutral",
              explanation: "Accurate 2025 figure."
            }
          ]
        }
      ],
      frontPageHeadline: "Urban Housing Permits Settle at 2,800, Above 2021 Baseline Yet Below 2023 Peak",
      frontPageSubhead: "Five-year filings show volatility in 2022\u20132023 before stabilizing.",
      frontPageLead: "Viewed over the full 2021\u20132025 window, housing permits rose from 2,400 to 2,800, moderating gently from a 2023 spike of 3,200."
    },
    // =========================================================================
    // SHIFT 3 — SENIOR INVESTIGATIVE DESK
    // =========================================================================
    {
      id: "s3-c1-evchargers",
      shift: 3,
      caseNumberLabel: "CASE 1 / 3",
      topic: "District 9 Fast-Charging Stations (Q1\u2013Q4)",
      unit: "stations",
      rawYMin: 0,
      rawYMax: 12,
      dataPoints: [
        { label: "Q1", value: 3 },
        { label: "Q2", value: 3 },
        { label: "Q3", value: 4 },
        { label: "Q4", value: 5 }
      ],
      briefs: [
        {
          side: "left",
          outlet: "VOLT PROGRESS",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 0,
          framedEndIdx: 3,
          framedYMin: 2.6,
          framedYMax: 5.3,
          chartCaptionFramed: "Truncates y-axis to 2.6\u20135.3 to dramatize +2 stations.",
          chartDistortionHint: "Truncated Y-Axis (2.6\u20135.3)",
          headlineSegments: [
            {
              id: "s3c1-l1",
              text: "District 9 Chargers",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s3c1-l2",
              text: "Detonate in 67% Boom!",
              kind: "relative_vs_absolute",
              neutralReplacement: "grow from 3 to 5 stations",
              explanation: "A 67% relative jump masks that only 2 physical stations were added."
            }
          ],
          bodySegments: [
            {
              id: "s3c1-l3",
              text: "Installations",
              kind: "neutral",
              explanation: "Neutral noun."
            },
            {
              id: "s3c1-l4",
              text: "surged relentlessly",
              kind: "loaded_verbs",
              neutralReplacement: "increased by one per quarter",
              explanation: '"Surged relentlessly" uses dramatic hype for 2 stations.'
            },
            {
              id: "s3c1-l5",
              text: "from 3 to 5 by Q4.",
              kind: "neutral",
              explanation: "Accurate raw counts."
            }
          ]
        },
        {
          side: "right",
          outlet: "MOTORIST REALIST",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 0,
          framedEndIdx: 1,
          framedYMin: 0,
          framedYMax: 12,
          chartCaptionFramed: "Shows only Q1\u2013Q2 flatline, hiding Q3\u2013Q4 builds.",
          chartDistortionHint: "Cherry-Picked Q1\u2013Q2 only",
          headlineSegments: [
            {
              id: "s3c1-r1",
              text: "Charger Rollout",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s3c1-r2",
              text: "Stalls Completely",
              kind: "loaded_verbs",
              neutralReplacement: "remains small",
              explanation: '"Stalls completely" contradicts the Q3\u2013Q4 additions.'
            },
            {
              id: "s3c1-r3",
              text: "Through First Half of Year",
              kind: "cherry_picked_dates",
              neutralReplacement: "before adding 2 stations in H2",
              explanation: "Stopping at Q2 hides both new stations opened in Q3 and Q4."
            }
          ],
          bodySegments: [
            {
              id: "s3c1-r4",
              text: "Drivers saw",
              kind: "neutral",
              explanation: "Neutral lead."
            },
            {
              id: "s3c1-r5",
              text: "barely two plugs added",
              kind: "relative_vs_absolute",
              neutralReplacement: "two stations added (a 67% expansion)",
              explanation: 'Belittling a 67% local network expansion as "barely two plugs" spins scale downward.'
            }
          ]
        }
      ],
      frontPageHeadline: "District 9 Adds Two Fast-Charging Stations, Expanding Network From 3 to 5",
      frontPageSubhead: "Second-half installations lifted total capacity 67% off a small 3-station base.",
      frontPageLead: "After holding steady at 3 stations in Q1\u2013Q2, District 9 opened one station in Q3 and one in Q4 to finish the year at 5."
    },
    {
      id: "s3-c2-grain",
      shift: 3,
      caseNumberLabel: "CASE 2 / 3",
      topic: "Agri-Futures Grain Index (W1\u2013W5)",
      unit: "pts",
      rawYMin: 0,
      rawYMax: 150,
      dataPoints: [
        { label: "W1", value: 102 },
        { label: "W2", value: 105 },
        { label: "W3", value: 101 },
        { label: "W4", value: 107 },
        { label: "W5", value: 109 }
      ],
      crashEvent: {
        headline: "BREAKING: FLASH DROUGHT & RAIL HALT HIT GRAIN FUTURES!",
        subhead: "W6 index drops from 109 to 68 in panic sell-off \u2014 briefs updated live!",
        shockPoint: { label: "W6!", value: 68, isShock: true },
        targetSide: "left",
        injectedSegment: {
          id: "s3c2-crash",
          text: "brushing off W6 as a routine 41-point dip",
          kind: "relative_vs_absolute",
          neutralReplacement: "following a steep 37.6% W6 drop to 68",
          explanation: 'Downplaying a 37.6% crash (109\u219268) as a "routine dip" hides a historic market shock.',
          isCrashInjection: true
        },
        updatedCaptionFramed: "LIVE SHOCK: W6 plunged to 68 (-37.6%)!"
      },
      briefs: [
        {
          side: "left",
          outlet: "HARVEST BULL",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 2,
          framedEndIdx: 4,
          framedYMin: 99,
          framedYMax: 111,
          chartCaptionFramed: "Starts at W3 dip (101) with narrow 99\u2013111 axis.",
          chartDistortionHint: "W3 start + truncated axis",
          headlineSegments: [
            {
              id: "s3c2-l1",
              text: "Grain Futures",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s3c2-l2",
              text: "Roar Higher",
              kind: "loaded_verbs",
              neutralReplacement: "edge up",
              explanation: '"Roar higher" is loaded bullish framing.'
            },
            {
              id: "s3c2-l3",
              text: "Since Week 3 Bottom",
              kind: "cherry_picked_dates",
              neutralReplacement: "across Weeks 1 to 5",
              explanation: "Starting at W3 (101) exaggerates a modest 102\u2192109 climb."
            }
          ],
          bodySegments: [
            {
              id: "s3c2-l4",
              text: "Contracts closed at 109 in W5",
              kind: "neutral",
              explanation: "Factual W5 close."
            },
            {
              id: "s3c2-l5",
              text: "compared with 102 in W1.",
              kind: "neutral",
              explanation: "Factual W1 baseline."
            }
          ]
        },
        {
          side: "right",
          outlet: "COMMODITY CRASH",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 1,
          framedEndIdx: 2,
          framedYMin: 98,
          framedYMax: 107,
          chartCaptionFramed: "Zooms in solely on W2\u2192W3 4-point slide.",
          chartDistortionHint: "Cherry-Picked W2\u2013W3 slide",
          headlineSegments: [
            {
              id: "s3c2-r1",
              text: "Grain Prices",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s3c2-r2",
              text: "Crater Violently",
              kind: "loaded_verbs",
              neutralReplacement: "slip 4 points",
              explanation: '"Crater violently" dramatizes a 3.8% dip.'
            },
            {
              id: "s3c2-r3",
              text: "Between W2 and W3",
              kind: "cherry_picked_dates",
              neutralReplacement: "before rebounding in W4\u2013W5",
              explanation: "Slicing W2\u2013W3 hides the immediate recovery."
            }
          ],
          bodySegments: [
            {
              id: "s3c2-r4",
              text: "Index moved from 105 to 101",
              kind: "neutral",
              explanation: "Accurate W2\u2192W3 numbers."
            },
            {
              id: "s3c2-r5",
              text: "during mid-month trading.",
              kind: "neutral",
              explanation: "Neutral timeframe."
            }
          ]
        }
      ],
      frontPageHeadline: "Rail & Drought Shock Pulls Grain Futures Down 37.6% to 68 in Week 6",
      frontPageSubhead: "Index had traded steadily between 101 and 109 prior to the sudden disruption.",
      frontPageLead: "After five calm weeks near the 105 mark, an abrupt Week 6 supply disruption cut the Agri-Futures index by 41 points to 68."
    },
    {
      id: "s3-c3-ridership",
      shift: 3,
      caseNumberLabel: "CASE 3 / 3",
      topic: "Metro Rail Daily Ridership (Thousands)",
      unit: "k riders",
      rawYMin: 0,
      rawYMax: 120,
      dataPoints: [
        { label: "Q1", value: 82 },
        { label: "Q2", value: 88 },
        { label: "Q3", value: 76 },
        { label: "Q4", value: 85 },
        { label: "Q5", value: 90 }
      ],
      briefs: [
        {
          side: "left",
          outlet: "TRANSIT TODAY",
          stanceLabel: "BULLISH BRIEF",
          accent: "bullish",
          framedStartIdx: 2,
          framedEndIdx: 4,
          framedYMin: 74,
          framedYMax: 92,
          chartCaptionFramed: "Starts at Q3 winter low (76k) with cropped axis.",
          chartDistortionHint: "Starts at Q3 dip + cropped axis",
          headlineSegments: [
            {
              id: "s3c3-l1",
              text: "Rail Ridership",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s3c3-l2",
              text: "Soars Nearly 18.5%",
              kind: "loaded_verbs",
              neutralReplacement: "rises 9.8% since Q1",
              explanation: '"Soars" adds promotional spin on top of a rebound.'
            },
            {
              id: "s3c3-l3",
              text: "Since Q3 Slump!",
              kind: "cherry_picked_dates",
              neutralReplacement: "over the full Q1\u2013Q5 period",
              explanation: "Measuring from the Q3 trough (76k) doubles the apparent growth vs. Q1 (82k)."
            }
          ],
          bodySegments: [
            {
              id: "s3c3-l4",
              text: "Daily boardings averaged 90k",
              kind: "neutral",
              explanation: "Accurate Q5 average."
            },
            {
              id: "s3c3-l5",
              text: "in Q5 across all lines.",
              kind: "neutral",
              explanation: "Neutral context."
            }
          ]
        },
        {
          side: "right",
          outlet: "COMMUTER CRITIC",
          stanceLabel: "BEARISH BRIEF",
          accent: "bearish",
          framedStartIdx: 1,
          framedEndIdx: 3,
          framedYMin: 72,
          framedYMax: 90,
          chartCaptionFramed: "Slices Q2\u2013Q4, hiding the Q5 high of 90k.",
          chartDistortionHint: "Cherry-Picked Q2\u2013Q4 window",
          headlineSegments: [
            {
              id: "s3c3-r1",
              text: "Metro Rail",
              kind: "neutral",
              explanation: "Neutral subject."
            },
            {
              id: "s3c3-r2",
              text: "Hemorrhages Commuters",
              kind: "loaded_verbs",
              neutralReplacement: "experienced a Q3 dip",
              explanation: '"Hemorrhages" is severe alarmist framing.'
            },
            {
              id: "s3c3-r3",
              text: "Across Q2\u2013Q4 Window",
              kind: "cherry_picked_dates",
              neutralReplacement: "before reaching 90k in Q5",
              explanation: "Ending at Q4 omits the Q5 peak of 90k riders."
            }
          ],
          bodySegments: [
            {
              id: "s3c3-r4",
              text: "Critics dismiss the full-year gain as",
              kind: "neutral",
              explanation: "Attribution."
            },
            {
              id: "s3c3-r5",
              text: "a measly 8-unit crawl",
              kind: "relative_vs_absolute",
              neutralReplacement: "8,000 additional daily riders",
              explanation: 'Calling 8,000 daily commuters an "8-unit crawl" conceals the thousands scale.'
            }
          ]
        }
      ],
      frontPageHeadline: "Metro Rail Reaches 90,000 Daily Riders, Up 9.8% From Q1 Baseline",
      frontPageSubhead: "Ridership recovered from a Q3 dip of 76,000 to add 8,000 net daily trips.",
      frontPageLead: "Full five-quarter transit tallies show steady long-term growth from 82,000 daily riders in Q1 to 90,000 in Q5, weathering a single-quarter dip in Q3."
    }
  ];
  function getCasesForShift(shift) {
    return ALL_CASES.filter((c) => c.shift === shift);
  }

  // src/charts.ts
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function formatVal(val) {
    if (Math.abs(val) >= 100) return String(Math.round(val));
    return Number.isInteger(val) ? String(val) : val.toFixed(1);
  }
  function renderComparisonChartSVG(caseData, brief, points, viewMode) {
    const isRaw = viewMode === "raw";
    const startIdx = isRaw ? 0 : Math.max(0, Math.min(brief.framedStartIdx, points.length - 1));
    const endIdx = isRaw ? points.length - 1 : Math.max(startIdx, Math.min(brief.framedEndIdx, points.length - 1));
    const hasShockAtEnd = points.length > 0 && Boolean(points[points.length - 1].isShock);
    const visibleEndIdx = hasShockAtEnd ? points.length - 1 : endIdx;
    const visiblePoints = points.slice(startIdx, visibleEndIdx + 1);
    let yMin = isRaw ? caseData.rawYMin : brief.framedYMin;
    let yMax = isRaw ? caseData.rawYMax : brief.framedYMax;
    for (const p of visiblePoints) {
      if (p.value < yMin) yMin = Math.floor(Math.max(0, p.value * 0.85));
      if (p.value > yMax) yMax = Math.ceil(p.value * 1.1);
    }
    if (yMax <= yMin) yMax = yMin + 1;
    const W = 400;
    const H = 148;
    const padL = 42;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xOf = (i) => {
      if (visiblePoints.length <= 1) return padL + plotW * 0.5;
      return padL + i / (visiblePoints.length - 1) * plotW;
    };
    const yOf = (val) => {
      const t = (val - yMin) / (yMax - yMin);
      return padT + plotH * (1 - Math.max(0, Math.min(1, t)));
    };
    const strokeColor = isRaw ? "#1E3A5F" : brief.accent === "bullish" ? "#0F766E" : "#B91C1C";
    const fillColor = isRaw ? "rgba(30, 58, 95, 0.11)" : brief.accent === "bullish" ? "rgba(15, 118, 110, 0.14)" : "rgba(185, 28, 28, 0.13)";
    const ticks = 4;
    let gridSvg = "";
    for (let i = 0; i <= ticks; i++) {
      const val = yMin + (yMax - yMin) * i / ticks;
      const y = yOf(val);
      gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(20,24,29,0.12)" stroke-dasharray="${i === 0 ? "" : "3 3"}" />`;
      gridSvg += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="SpaceMono, monospace" font-size="9.5" fill="#475569">${formatVal(val)}</text>`;
    }
    let axisBreakSvg = "";
    if (!isRaw && yMin > caseData.rawYMin) {
      const by = padT + plotH - 8;
      axisBreakSvg = `
      <path d="M ${padL - 5} ${by} L ${padL + 4} ${by - 4} L ${padL - 4} ${by - 8} L ${padL + 5} ${by - 12}"
            fill="none" stroke="#C92A2A" stroke-width="1.8" />
    `;
    }
    const coords = visiblePoints.map((p, i) => ({
      x: xOf(i),
      y: yOf(p.value),
      p
    }));
    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
    const areaPath = coords.length > 0 ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z` : "";
    let dotsSvg = "";
    for (let i = 0; i < coords.length; i++) {
      const c = coords[i];
      const isShock = Boolean(c.p.isShock);
      const dotColor = isShock ? "#DC2626" : strokeColor;
      const r = isShock ? 5 : 3.6;
      dotsSvg += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${r}" fill="${isShock ? "#FEE2E2" : "#FFFDF8"}" stroke="${dotColor}" stroke-width="2.2" />`;
      const labelY = c.y < padT + 18 ? c.y + 13 : c.y - 7;
      const labelX = i === 0 ? c.x + 8 : i === coords.length - 1 ? c.x - 6 : c.x;
      dotsSvg += `<text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9.5" font-weight="700" fill="${isShock ? "#B91C1C" : "#14181D"}">${formatVal(c.p.value)}</text>`;
      dotsSvg += `<text x="${c.x.toFixed(1)}" y="${H - 7}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9" fill="${isShock ? "#B91C1C" : "#475569"}">${escapeHtml(c.p.label)}</text>`;
    }
    const isDateSliced = brief.framedStartIdx > 0 || brief.framedEndIdx < points.length - 1;
    const isAxisTruncated = brief.framedYMin > caseData.rawYMin || brief.framedYMax < caseData.rawYMax * 0.72;
    let badgeText = "";
    let badgeBg = "";
    if (isRaw) {
      badgeText = `RAW BASELINE: 0\u2013${formatVal(yMax)} ${caseData.unit.toUpperCase()}`;
      badgeBg = "#1E3A5F";
    } else if (isAxisTruncated && isDateSliced) {
      badgeText = `FRAMED: ZOOMED AXIS & SLICED DATES`;
      badgeBg = "#92400E";
    } else if (isAxisTruncated) {
      badgeText = `FRAMED Y-AXIS: ${formatVal(yMin)}\u2013${formatVal(yMax)}`;
      badgeBg = brief.accent === "bullish" ? "#0F766E" : "#991B1B";
    } else if (isDateSliced) {
      badgeText = `FRAMED RANGE: ${visiblePoints[0]?.label ?? ""}\u2013${visiblePoints[visiblePoints.length - 1]?.label ?? ""}`;
      badgeBg = "#92400E";
    } else {
      badgeText = `FRAMED VIEW (${caseData.unit.toUpperCase()})`;
      badgeBg = "#334155";
    }
    return `
    <svg class="brief-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(brief.outlet)} chart">
      <rect x="0" y="0" width="${W}" height="${H}" rx="4" fill="${isRaw ? "#F1F5F9" : "#FAF6EC"}" />
      ${gridSvg}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#334155" stroke-width="1.2" />
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#334155" stroke-width="1.2" />
      ${axisBreakSvg}
      <path d="${areaPath}" fill="${fillColor}" />
      <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      ${dotsSvg}
      <rect x="${W - 196}" y="4" width="188" height="15" rx="3" fill="${badgeBg}" opacity="0.92" />
      <text x="${W - 102}" y="14.5" text-anchor="middle" font-family="SpaceMono, monospace" font-size="8.2" font-weight="700" fill="#FFFFFF">${escapeHtml(badgeText)}</text>
    </svg>
  `;
  }
  function renderRawBaselineStrip(caseData, points) {
    if (points.length < 2) return "";
    const first = points[0];
    const last = points[points.length - 1];
    const diff = last.value - first.value;
    const pct = first.value !== 0 ? diff / first.value * 100 : 0;
    const sign = diff >= 0 ? "+" : "";
    return `
    <div class="raw-stats-strip">
      <span><strong>RAW BASELINE</strong> (${escapeHtml(first.label)}\u2192${escapeHtml(last.label)})</span>
      <span>START: <strong>${formatVal(first.value)}</strong></span>
      <span>END: <strong>${formatVal(last.value)}</strong></span>
      <span>\u0394 ABS: <strong>${sign}${formatVal(diff)} ${escapeHtml(caseData.unit)}</strong></span>
      <span>\u0394 REL: <strong>${sign}${pct.toFixed(1)}%</strong></span>
    </div>
  `;
  }

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestAccuracy: 0,
    highestShiftCleared: 0,
    casesPublished: 0
  };
  function escapeHtml2(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function computeByline(accuracy, shift, outcome) {
    if (outcome === "timeout") return "NIGHT DESK COPY EDITOR";
    if (accuracy >= 95 && shift >= 3) return "PULITZER-TRACK DATA EDITOR";
    if (accuracy >= 90) return "CHIEF DATA-LITERACY EDITOR";
    if (accuracy >= 75) return "SENIOR FINANCIAL EDITOR";
    return "METRO FACT-CHECK DESK";
  }
  var DataSpinDetectorGame = class {
    audio;
    bgCanvas;
    save = { ...DEFAULT_SAVE };
    // Screens & Shift State
    screen = "title";
    shift = 0;
    // 0 = tutorial, 1..3 = timed shifts
    shiftCases = [];
    caseIndex = 0;
    viewMode = "framed";
    // Active Case State
    activePoints = [];
    activeBriefs = null;
    flaggedIds = /* @__PURE__ */ new Set();
    revealedByBotId = null;
    selectedSegmentId = null;
    crashTriggered = false;
    crashBannerVisible = false;
    caseCleared = false;
    shiftOutcome = "none";
    // Scoring & Timer
    score = 0;
    totalAttempts = 0;
    correctFlags = 0;
    mistakes = 0;
    streak = 0;
    timeLeft = 0;
    maxTime = 0;
    botCharges = 1;
    paused = false;
    lastTickTs = 0;
    rafId = null;
    lastFeedback = "";
    lastFeedbackTone = "info";
    tutorialStep = 0;
    // 0: toggle raw, 1: flag spin, 2: complete
    hasToggledRawInTutorial = false;
    // DOM Elements
    titleOverlay;
    deskShell;
    frontPageOverlay;
    crashOverlay;
    pickerEl;
    toastEl;
    isCoarsePointer = false;
    constructor() {
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.audio = new NewsroomAudio();
      const canvas = document.getElementById("desk-canvas");
      this.bgCanvas = new NewsroomCanvas(canvas);
      this.titleOverlay = document.getElementById("title-overlay");
      this.deskShell = document.getElementById("desk-shell");
      this.frontPageOverlay = document.getElementById("frontpage-overlay");
      this.crashOverlay = document.getElementById("crash-overlay");
      this.pickerEl = document.getElementById("spin-picker");
      this.toastEl = document.getElementById("editor-feedback");
      this.bindStaticEvents();
      this.hydrateSave();
      this.registerWindowHandle();
      this.renderTitleStats();
      this.startTimerLoop();
    }
    async hydrateSave() {
      const raw = await loadState("data_spin_save_v1", DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        this.save = {
          ...DEFAULT_SAVE,
          bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
          bestAccuracy: Number.isFinite(raw.bestAccuracy) ? Number(raw.bestAccuracy) : 0,
          highestShiftCleared: Number.isFinite(raw.highestShiftCleared) ? Number(raw.highestShiftCleared) : 0,
          casesPublished: Number.isFinite(raw.casesPublished) ? Number(raw.casesPublished) : 0
        };
      }
      this.renderTitleStats();
      registerAutoSave(() => ({ data_spin_save_v1: this.save }), { intervalMs: 15e3 });
    }
    persistSave() {
      saveState("data_spin_save_v1", this.save).catch(() => {
      });
    }
    bindStaticEvents() {
      const unlockOnce = () => {
        this.audio.unlockAndStartBgm();
      };
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      document.getElementById("btn-start-tutorial")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("paper");
        this.startShift(0);
      });
      document.getElementById("btn-start-shift1")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("paper");
        this.startShift(1);
      });
      document.getElementById("btn-toggle-view")?.addEventListener("click", () => this.toggleView());
      document.getElementById("btn-fact-bot")?.addEventListener("click", () => this.useFactCheckBot());
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        const btn = document.getElementById("btn-mute");
        if (btn) btn.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
      });
      document.getElementById("btn-next-case")?.addEventListener("click", () => this.advanceCase());
      document.getElementById("btn-dismiss-crash")?.addEventListener("click", () => {
        this.dismissCrashBanner();
      });
      document.getElementById("btn-fp-next")?.addEventListener("click", () => {
        this.audio.play("paper");
        if (this.shiftOutcome === "timeout") {
          this.startShift(this.shift);
        } else if (this.shift < 3) {
          this.startShift(this.shift + 1);
        } else {
          this.startShift(1);
        }
      });
      document.getElementById("btn-fp-title")?.addEventListener("click", () => {
        this.audio.play("paper");
        this.showTitle();
      });
      this.pickerEl.querySelectorAll("[data-category]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cat = btn.dataset.category;
          if (this.selectedSegmentId && cat) {
            this.submitFlag(this.selectedSegmentId, cat, e.clientX, e.clientY);
          }
        });
      });
      document.getElementById("btn-picker-close")?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.closePicker();
      });
      document.addEventListener("click", (e) => {
        const target = e.target;
        if (this.selectedSegmentId && target && !target.closest("#spin-picker") && !target.closest(".phrase-chip")) {
          this.closePicker();
        }
      });
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    }
    handleKeyDown(e) {
      if (this.screen === "title") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.play("paper");
          this.startShift(0);
        }
        return;
      }
      if (this.screen === "gameover") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          document.getElementById("btn-fp-next")?.click();
        }
        return;
      }
      if (this.crashBannerVisible) {
        if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
          e.preventDefault();
          this.dismissCrashBanner();
        }
        return;
      }
      if (this.caseCleared) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.advanceCase();
        }
        return;
      }
      if (e.key === " " || e.key === "Tab") {
        e.preventDefault();
        this.toggleView();
        return;
      }
      if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        this.useFactCheckBot();
        return;
      }
      if (e.key === "Escape") {
        if (this.selectedSegmentId) {
          e.preventDefault();
          this.closePicker();
        }
        return;
      }
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        if (this.selectedSegmentId) {
          e.preventDefault();
          const map = {
            "1": "relative_vs_absolute",
            "2": "cherry_picked_dates",
            "3": "loaded_verbs"
          };
          const chipEl = document.querySelector(
            `.phrase-chip[data-seg-id="${this.selectedSegmentId}"]`
          );
          const rect = chipEl?.getBoundingClientRect();
          this.submitFlag(
            this.selectedSegmentId,
            map[e.key],
            rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5,
            rect ? rect.top + rect.height * 0.5 : window.innerHeight * 0.5
          );
        }
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "d" || e.key === "a") {
        e.preventDefault();
        this.cycleSelectedPhrase(e.key === "ArrowRight" || e.key === "d" ? 1 : -1);
      }
    }
    cycleSelectedPhrase(dir) {
      const chips = Array.from(
        document.querySelectorAll(".phrase-chip:not(.is-flagged)")
      );
      if (chips.length === 0) return;
      let idx = chips.findIndex((c) => c.dataset.segId === this.selectedSegmentId);
      if (idx === -1) idx = dir > 0 ? 0 : chips.length - 1;
      else idx = (idx + dir + chips.length) % chips.length;
      const chosen = chips[idx];
      const segId = chosen.dataset.segId;
      if (segId) {
        this.openPickerForSegment(segId, chosen);
      }
    }
    showTitle() {
      this.screen = "title";
      this.closePicker();
      this.titleOverlay.classList.remove("hidden");
      this.deskShell.classList.add("hidden");
      this.frontPageOverlay.classList.add("hidden");
      this.crashOverlay.classList.add("hidden");
      this.bgCanvas.setLowTimeUrgency(0);
      this.renderTitleStats();
    }
    renderTitleStats() {
      const statsEl = document.getElementById("title-record-strip");
      if (!statsEl) return;
      if (this.save.bestScore > 0) {
        statsEl.innerHTML = `
        <span>BEST SCORE: <strong>${this.save.bestScore}</strong></span>
        <span>\u2022</span>
        <span>TOP ACCURACY: <strong>${this.save.bestAccuracy}%</strong></span>
        <span>\u2022</span>
        <span>CASES PUBLISHED: <strong>${this.save.casesPublished}</strong></span>
      `;
      } else {
        statsEl.innerHTML = `<span>SENIOR DATA-LITERACY DESK \u2022 EDITION NO. 628</span>`;
      }
      const hintEl = document.getElementById("title-controls-hint");
      if (hintEl) {
        hintEl.textContent = this.isCoarsePointer ? "Tap RAW DATA to compare axes \u2022 Tap highlighted phrases to strip spin" : "SPACE / TAB: Raw Data View \u2022 Click Phrase + 1 / 2 / 3: Flag Spin \u2022 B: Fact-Check Bot";
      }
    }
    startShift(shiftNum = 0) {
      this.shift = Math.max(0, Math.min(3, shiftNum));
      this.shiftCases = getCasesForShift(this.shift);
      if (this.shiftCases.length === 0) {
        this.shiftCases = [ALL_CASES[0]];
      }
      const cfg = SHIFT_CONFIG[this.shift] ?? SHIFT_CONFIG[1];
      this.screen = "playing";
      this.caseIndex = 0;
      this.score = 0;
      this.totalAttempts = 0;
      this.correctFlags = 0;
      this.mistakes = 0;
      this.streak = 0;
      this.maxTime = cfg.timeLimitSec;
      this.timeLeft = cfg.timeLimitSec;
      this.botCharges = cfg.botCharges;
      this.shiftOutcome = "none";
      this.tutorialStep = 0;
      this.hasToggledRawInTutorial = false;
      this.titleOverlay.classList.add("hidden");
      this.frontPageOverlay.classList.add("hidden");
      this.crashOverlay.classList.add("hidden");
      this.deskShell.classList.remove("hidden");
      this.loadCase(0);
    }
    loadCase(index) {
      this.caseIndex = index;
      const c = this.currentCase();
      this.activePoints = c.dataPoints.map((p) => ({ ...p }));
      this.activeBriefs = [
        {
          ...c.briefs[0],
          headlineSegments: c.briefs[0].headlineSegments.map((s) => ({ ...s })),
          bodySegments: c.briefs[0].bodySegments.map((s) => ({ ...s }))
        },
        {
          ...c.briefs[1],
          headlineSegments: c.briefs[1].headlineSegments.map((s) => ({ ...s })),
          bodySegments: c.briefs[1].bodySegments.map((s) => ({ ...s }))
        }
      ];
      this.viewMode = "framed";
      this.flaggedIds.clear();
      this.revealedByBotId = null;
      this.selectedSegmentId = null;
      this.crashTriggered = false;
      this.crashBannerVisible = false;
      this.caseCleared = false;
      this.closePicker();
      if (c.isTutorial) {
        this.setFeedback(
          "STEP 1: Toggle RAW DATA (Space/Tab or top button) to expose how both charts distort the exact same 2\u21923 dataset.",
          "info"
        );
      } else {
        this.setFeedback(
          `Inspect both briefs on "${c.topic}". Toggle RAW DATA to verify axes & dates, then flag every spin phrase.`,
          "info"
        );
      }
      this.renderWorkspace();
    }
    currentCase() {
      return this.shiftCases[this.caseIndex] ?? ALL_CASES[0];
    }
    getAllSegments() {
      if (!this.activeBriefs) return [];
      return [
        ...this.activeBriefs[0].headlineSegments,
        ...this.activeBriefs[0].bodySegments,
        ...this.activeBriefs[1].headlineSegments,
        ...this.activeBriefs[1].bodySegments
      ];
    }
    getSpinSegments() {
      return this.getAllSegments().filter((s) => s.kind !== "neutral");
    }
    findSegmentById(id) {
      return this.getAllSegments().find((s) => s.id === id);
    }
    toggleView() {
      if (this.screen !== "playing" || this.crashBannerVisible) return;
      this.viewMode = this.viewMode === "framed" ? "raw" : "framed";
      this.audio.play("paper", this.viewMode === "raw" ? 1.08 : 0.94);
      if (this.currentCase().isTutorial && !this.hasToggledRawInTutorial && this.viewMode === "raw") {
        this.hasToggledRawInTutorial = true;
        this.tutorialStep = 1;
        this.setFeedback(
          "GREAT! Notice the true 0\u20138 baseline: both briefs describe 2\u21923 startups. Now click any underlined phrase and tag its spin (1, 2, or 3)!",
          "good"
        );
      }
      this.renderWorkspace();
    }
    useFactCheckBot() {
      if (this.screen !== "playing" || this.crashBannerVisible || this.caseCleared) return;
      if (this.botCharges <= 0) {
        this.audio.play("error");
        this.setFeedback("Fact-Check Bot battery depleted for this shift.", "bad");
        return;
      }
      const unflagged = this.getSpinSegments().filter((s) => !this.flaggedIds.has(s.id));
      if (unflagged.length === 0) return;
      this.botCharges--;
      const target = unflagged[0];
      this.revealedByBotId = target.id;
      this.audio.play("bot");
      this.bgCanvas.triggerBotScan();
      const meta = SPIN_META[target.kind];
      this.setFeedback(
        `FACT-CHECK BOT LOCK: "${target.text}" \u2192 Flag as [${meta.key}] ${meta.label}!`,
        "bot"
      );
      this.renderWorkspace();
      const chip = document.querySelector(`.phrase-chip[data-seg-id="${target.id}"]`);
      if (chip) {
        this.openPickerForSegment(target.id, chip);
      }
    }
    openPickerForSegment(segId, anchorEl) {
      if (this.caseCleared || this.crashBannerVisible) return;
      const seg = this.findSegmentById(segId);
      if (!seg || this.flaggedIds.has(segId)) return;
      this.selectedSegmentId = segId;
      document.querySelectorAll(".phrase-chip.is-selected").forEach((el) => {
        el.classList.remove("is-selected");
      });
      anchorEl.classList.add("is-selected");
      const phrasePreview = document.getElementById("picker-phrase-preview");
      if (phrasePreview) {
        phrasePreview.textContent = `"${seg.text}"`;
      }
      document.getElementById("btn-picker-close")?.classList.remove("hidden");
      this.pickerEl.classList.add("is-active");
      this.pickerEl.querySelectorAll("[data-category]").forEach((btn) => {
        btn.disabled = false;
      });
    }
    closePicker() {
      this.selectedSegmentId = null;
      this.pickerEl.classList.remove("is-active");
      document.getElementById("btn-picker-close")?.classList.add("hidden");
      const phrasePreview = document.getElementById("picker-phrase-preview");
      if (phrasePreview) {
        phrasePreview.textContent = "Select any underlined phrase above";
      }
      this.pickerEl.querySelectorAll("[data-category]").forEach((btn) => {
        btn.disabled = true;
      });
      document.querySelectorAll(".phrase-chip.is-selected").forEach((el) => {
        el.classList.remove("is-selected");
      });
    }
    submitFlag(segId, chosenCategory, fxX, fxY) {
      const seg = this.findSegmentById(segId);
      if (!seg || this.flaggedIds.has(segId)) return;
      this.totalAttempts++;
      this.closePicker();
      if (seg.kind === chosenCategory) {
        this.flaggedIds.add(segId);
        if (this.revealedByBotId === segId) this.revealedByBotId = null;
        this.correctFlags++;
        this.streak++;
        const gained = 150 + Math.min(4, this.streak - 1) * 50;
        this.score += gained;
        this.audio.play("typewriter", 1 + Math.min(0.24, (this.streak - 1) * 0.04));
        this.bgCanvas.burst(fxX, fxY, "#10B981", 20);
        if (navigator.vibrate) navigator.vibrate(15);
        this.setFeedback(
          `STRIPPED! +${gained} pts \u2014 ${seg.explanation}`,
          "good"
        );
        const c = this.currentCase();
        if (c.crashEvent && !this.crashTriggered && this.flaggedIds.size >= 2) {
          this.triggerMarketCrash();
        } else {
          this.checkCaseCompletion();
        }
      } else {
        this.mistakes++;
        this.streak = 0;
        if (this.maxTime > 0) {
          this.timeLeft = Math.max(1, this.timeLeft - 5);
        }
        this.audio.play("error");
        this.bgCanvas.burst(fxX, fxY, "#EF4444", 14);
        if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
        const chip = document.querySelector(`.phrase-chip[data-seg-id="${segId}"]`);
        if (chip) {
          chip.classList.remove("shake-error");
          void chip.offsetWidth;
          chip.classList.add("shake-error");
        }
        if (seg.kind === "neutral") {
          this.setFeedback(
            `RED-PEN PENALTY${this.maxTime > 0 ? " (-5s)" : ""}: "${seg.text}" is factual reporting, not spin! ${seg.explanation}`,
            "bad"
          );
        } else {
          const chosenMeta = SPIN_META[chosenCategory];
          this.setFeedback(
            `NOT ${chosenMeta.shortLabel.toUpperCase()}${this.maxTime > 0 ? " (-5s)" : ""}: Re-check the phrasing and Raw Data view for "${seg.text}".`,
            "bad"
          );
        }
      }
      this.renderWorkspace();
    }
    triggerMarketCrash() {
      const c = this.currentCase();
      const ev = c.crashEvent;
      if (!ev || !this.activeBriefs) return;
      this.crashTriggered = true;
      this.crashBannerVisible = true;
      this.activePoints.push({ ...ev.shockPoint });
      const targetBrief = ev.targetSide === "left" ? this.activeBriefs[0] : this.activeBriefs[1];
      targetBrief.bodySegments.push({ ...ev.injectedSegment });
      targetBrief.chartCaptionFramed = ev.updatedCaptionFramed;
      this.audio.play("alert");
      this.bgCanvas.triggerCrashFlash();
      const hl = document.getElementById("crash-headline");
      const sub = document.getElementById("crash-subhead");
      if (hl) hl.textContent = ev.headline;
      if (sub) sub.textContent = ev.subhead;
      this.crashOverlay.classList.remove("hidden");
    }
    dismissCrashBanner() {
      if (!this.crashBannerVisible) return;
      this.crashBannerVisible = false;
      this.crashOverlay.classList.add("hidden");
      this.audio.play("paper");
      this.setFeedback(
        "LIVE UPDATE INJECTED! Re-evaluate the updated chart and flag the new breaking-news spin!",
        "bad"
      );
      this.renderWorkspace();
    }
    checkCaseCompletion() {
      const spins = this.getSpinSegments();
      const allCleared = spins.every((s) => this.flaggedIds.has(s.id));
      if (!allCleared) return;
      this.caseCleared = true;
      this.tutorialStep = 2;
      this.audio.play("publish");
      this.bgCanvas.burst(window.innerWidth * 0.5, window.innerHeight * 0.35, "#D97706", 28);
      const c = this.currentCase();
      this.save.casesPublished++;
      this.persistSave();
      this.setFeedback(
        `CLEAN COPY VERIFIED! "${c.frontPageHeadline}"`,
        "good"
      );
    }
    advanceCase() {
      if (!this.caseCleared) return;
      this.audio.play("paper");
      if (this.caseIndex + 1 < this.shiftCases.length) {
        this.loadCase(this.caseIndex + 1);
      } else {
        this.finishShift("cleared");
      }
    }
    finishShift(outcome) {
      this.screen = "gameover";
      this.shiftOutcome = outcome;
      this.closePicker();
      this.crashOverlay.classList.add("hidden");
      this.bgCanvas.setLowTimeUrgency(0);
      const accuracy = this.totalAttempts > 0 ? Math.round(this.correctFlags / this.totalAttempts * 100) : 100;
      const timeBonus = outcome === "cleared" && this.maxTime > 0 ? Math.round(this.timeLeft * 8) : 0;
      this.score += timeBonus;
      if (outcome === "cleared") {
        this.audio.play("publish");
        this.save.bestScore = Math.max(this.save.bestScore, this.score);
        this.save.bestAccuracy = Math.max(this.save.bestAccuracy, accuracy);
        this.save.highestShiftCleared = Math.max(this.save.highestShiftCleared, this.shift);
        this.persistSave();
      } else {
        this.audio.play("error");
      }
      const featuredCase = this.shiftCases[this.caseIndex] ?? this.shiftCases[0];
      const byline = computeByline(accuracy, this.shift, outcome);
      const editionTag = document.getElementById("fp-edition-tag");
      const headlineEl = document.getElementById("fp-headline");
      const subheadEl = document.getElementById("fp-subhead");
      const leadEl = document.getElementById("fp-lead");
      const bylineEl = document.getElementById("fp-byline");
      const statsEl = document.getElementById("fp-stats");
      const nextBtn = document.getElementById("btn-fp-next");
      const sealImg = document.getElementById("fp-seal-img");
      if (editionTag) {
        editionTag.textContent = outcome === "cleared" ? `THE DAILY BASELINE \u2022 ${SHIFT_CONFIG[this.shift]?.title ?? "SPECIAL EDITION"} CLEARED` : `DEADLINE MISSED \u2022 PRESSES STOPPED`;
        editionTag.classList.toggle("is-timeout", outcome === "timeout");
      }
      if (headlineEl) {
        headlineEl.textContent = outcome === "cleared" ? featuredCase.frontPageHeadline : "Unchecked Spin Slipped Past Deadline \u2014 Desk Requests Re-Edit";
      }
      if (subheadEl) {
        subheadEl.textContent = outcome === "cleared" ? featuredCase.frontPageSubhead : `You stripped ${this.correctFlags} spin claims before the clock ran out.`;
      }
      if (leadEl) {
        leadEl.textContent = outcome === "cleared" ? featuredCase.frontPageLead : "Toggle Raw Data early to spot truncated y-axes and cherry-picked date ranges before flagging headlines.";
      }
      if (bylineEl) {
        bylineEl.textContent = `BYLINE: ${byline}`;
      }
      if (statsEl) {
        statsEl.innerHTML = `
        <div class="fp-stat"><span>SCORE</span><strong>${this.score}</strong></div>
        <div class="fp-stat"><span>ACCURACY</span><strong>${accuracy}%</strong></div>
        <div class="fp-stat"><span>SPIN STRIPPED</span><strong>${this.correctFlags}</strong></div>
        <div class="fp-stat"><span>TIME BONUS</span><strong>+${timeBonus}</strong></div>
      `;
      }
      if (nextBtn) {
        if (outcome === "timeout") {
          nextBtn.textContent = `RETRY SHIFT ${this.shift}`;
        } else if (this.shift === 0) {
          nextBtn.textContent = "START SHIFT 1 \u2192";
        } else if (this.shift < 3) {
          nextBtn.textContent = `NEXT: SHIFT ${this.shift + 1} \u2192`;
        } else {
          nextBtn.textContent = "PLAY NEW SHIFT 1 \u2192";
        }
      }
      if (sealImg) {
        sealImg.classList.toggle("hidden", outcome === "timeout");
      }
      this.deskShell.classList.add("hidden");
      this.frontPageOverlay.classList.remove("hidden");
    }
    setFeedback(msg, tone) {
      this.lastFeedback = msg;
      this.lastFeedbackTone = tone;
      this.toastEl.textContent = msg;
      this.toastEl.className = `editor-feedback tone-${tone}`;
    }
    renderWorkspace() {
      if (!this.activeBriefs) return;
      const c = this.currentCase();
      const cfg = SHIFT_CONFIG[this.shift] ?? SHIFT_CONFIG[1];
      const spins = this.getSpinSegments();
      const remaining = spins.filter((s) => !this.flaggedIds.has(s.id)).length;
      const shiftBadge = document.getElementById("hud-shift-label");
      const topicEl = document.getElementById("hud-topic");
      const scoreEl = document.getElementById("hud-score");
      const flagsEl = document.getElementById("hud-flags");
      const timerEl = document.getElementById("hud-timer");
      const botBtn = document.getElementById("btn-fact-bot");
      const toggleBtn = document.getElementById("btn-toggle-view");
      const nextCaseBanner = document.getElementById("case-cleared-bar");
      const nextCaseBtn = document.getElementById("btn-next-case");
      if (shiftBadge) shiftBadge.textContent = `${cfg.title} \u2022 ${c.caseNumberLabel}`;
      if (topicEl) topicEl.textContent = c.topic;
      if (scoreEl) scoreEl.textContent = `${this.score}`;
      if (flagsEl) {
        flagsEl.textContent = `${this.flaggedIds.size}/${spins.length}`;
      }
      if (timerEl) {
        if (this.maxTime <= 0) {
          timerEl.textContent = "UNTIMED";
          timerEl.classList.remove("is-urgent");
        } else {
          const secs = Math.ceil(this.timeLeft);
          const mins = Math.floor(secs / 60);
          const rem = secs % 60;
          timerEl.textContent = `${mins}:${rem.toString().padStart(2, "0")}`;
          timerEl.classList.toggle("is-urgent", this.timeLeft <= 25);
        }
      }
      if (botBtn) {
        botBtn.disabled = this.botCharges <= 0 || this.caseCleared;
        const chargeSpan = botBtn.querySelector(".bot-count");
        if (chargeSpan) chargeSpan.textContent = `\xD7${this.botCharges}`;
      }
      if (toggleBtn) {
        const isRaw = this.viewMode === "raw";
        toggleBtn.classList.toggle("is-raw", isRaw);
        toggleBtn.innerHTML = isRaw ? `<span class="toggle-dot"></span> RAW DATA VIEW <kbd>SPACE</kbd>` : `<span class="toggle-dot"></span> FRAMED VIEW <kbd>SPACE</kbd>`;
      }
      if (nextCaseBanner && nextCaseBtn) {
        nextCaseBanner.classList.toggle("hidden", !this.caseCleared);
        if (this.caseCleared) {
          const isLast = this.caseIndex + 1 >= this.shiftCases.length;
          nextCaseBtn.textContent = c.isTutorial ? "PUBLISH TUTORIAL \u2192" : isLast ? "PRINT FRONT PAGE \u2192" : `NEXT BRIEF (${this.caseIndex + 2}/${this.shiftCases.length}) \u2192`;
        }
      }
      const rawRibbon = document.getElementById("raw-baseline-ribbon");
      if (rawRibbon) {
        if (this.viewMode === "raw") {
          rawRibbon.innerHTML = renderRawBaselineStrip(c, this.activePoints);
          rawRibbon.classList.remove("hidden");
        } else {
          rawRibbon.classList.add("hidden");
        }
      }
      this.renderBriefPanel("brief-left", c, this.activeBriefs[0]);
      this.renderBriefPanel("brief-right", c, this.activeBriefs[1]);
      if (this.maxTime > 0 && this.timeLeft <= 25 && !this.caseCleared) {
        this.bgCanvas.setLowTimeUrgency(1 - this.timeLeft / 25);
      } else {
        this.bgCanvas.setLowTimeUrgency(0);
      }
      this.toastEl.textContent = this.lastFeedback;
      this.toastEl.className = `editor-feedback tone-${this.lastFeedbackTone}`;
      toggleBtn?.classList.toggle(
        "pulse-guide",
        Boolean(c.isTutorial && this.tutorialStep === 0 && remaining > 0)
      );
    }
    renderBriefPanel(containerId, c, brief) {
      const el = document.getElementById(containerId);
      if (!el) return;
      const chartHtml = renderComparisonChartSVG(c, brief, this.activePoints, this.viewMode);
      const caption = this.viewMode === "raw" ? `UNSPUN: Full 0\u2013${c.rawYMax} ${c.unit} baseline \u2022 Spotting: ${brief.chartDistortionHint}` : brief.chartCaptionFramed;
      const renderSegs = (segs) => segs.map((seg) => {
        const flagged = this.flaggedIds.has(seg.id);
        const isBotTarget = this.revealedByBotId === seg.id;
        const isSelected = this.selectedSegmentId === seg.id;
        if (flagged && seg.kind !== "neutral") {
          const meta = SPIN_META[seg.kind];
          return `<span class="phrase-chip is-flagged ${meta.colorClass}" title="${escapeHtml2(seg.explanation)}"><del>${escapeHtml2(seg.text)}</del> <ins>${escapeHtml2(seg.neutralReplacement ?? seg.text)}</ins><em class="chip-tag">${meta.shortLabel}</em></span>`;
        }
        const classes = [
          "phrase-chip",
          isSelected ? "is-selected" : "",
          isBotTarget ? "is-bot-target" : "",
          seg.isCrashInjection ? "is-crash-chip" : ""
        ].filter(Boolean).join(" ");
        return `<button type="button" class="${classes}" data-seg-id="${escapeHtml2(seg.id)}">${escapeHtml2(seg.text)}</button>`;
      }).join(" ");
      el.innerHTML = `
      <div class="brief-header accent-${brief.accent}">
        <span class="brief-outlet">${escapeHtml2(brief.outlet)}</span>
        <span class="brief-stance">${escapeHtml2(brief.stanceLabel)}</span>
      </div>
      <div class="brief-chart-wrap ${this.viewMode === "raw" ? "is-raw" : ""}">
        ${chartHtml}
        <div class="brief-chart-caption">${escapeHtml2(caption)}</div>
      </div>
      <div class="brief-copy">
        <h3 class="brief-headline">${renderSegs(brief.headlineSegments)}</h3>
        <p class="brief-body">${renderSegs(brief.bodySegments)}</p>
      </div>
    `;
      el.querySelectorAll(".phrase-chip[data-seg-id]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const segId = btn.dataset.segId;
          if (segId) this.openPickerForSegment(segId, btn);
        });
      });
    }
    stepSimulation(dt) {
      if (this.paused || this.screen !== "playing") return;
      if (this.crashBannerVisible || this.caseCleared) return;
      if (this.maxTime <= 0) return;
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      const timerEl = document.getElementById("hud-timer");
      if (timerEl) {
        const secs = Math.ceil(this.timeLeft);
        const mins = Math.floor(secs / 60);
        const rem = secs % 60;
        timerEl.textContent = `${mins}:${rem.toString().padStart(2, "0")}`;
        timerEl.classList.toggle("is-urgent", this.timeLeft <= 25);
      }
      if (this.timeLeft <= 25) {
        this.bgCanvas.setLowTimeUrgency(1 - this.timeLeft / 25);
      }
      if (this.timeLeft <= 0) {
        this.finishShift("timeout");
      }
    }
    startTimerLoop() {
      const tick = (ts) => {
        if (!this.lastTickTs) this.lastTickTs = ts;
        const dt = Math.min(0.1, Math.max(0, (ts - this.lastTickTs) / 1e3));
        this.lastTickTs = ts;
        this.stepSimulation(dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getSnapshot() {
      const accuracy = this.totalAttempts > 0 ? Math.round(this.correctFlags / this.totalAttempts * 100) : 100;
      const totalSpin = this.getSpinSegments().length;
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, Math.ceil(this.timeLeft)),
        timeLeft: Math.round(this.timeLeft * 10) / 10,
        maxTime: this.maxTime,
        shift: this.shift,
        caseIndex: this.caseIndex,
        totalCasesInShift: this.shiftCases.length,
        viewMode: this.viewMode,
        flaggedCount: this.flaggedIds.size,
        totalSpinCount: totalSpin,
        mistakes: this.mistakes,
        streak: this.streak,
        botCharges: this.botCharges,
        crashActive: this.crashBannerVisible,
        crashTriggered: this.crashTriggered,
        caseCleared: this.caseCleared,
        shiftOutcome: this.shiftOutcome,
        player: {
          selectedSegmentId: this.selectedSegmentId,
          accuracy,
          byline: computeByline(
            accuracy,
            this.shift,
            this.shiftOutcome === "timeout" ? "timeout" : "cleared"
          )
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
            self.bgCanvas.step(dt);
          }
          self.bgCanvas.render();
        },
        pause() {
          self.paused = true;
          self.bgCanvas.setPaused(true);
        },
        resume() {
          self.paused = false;
          self.bgCanvas.setPaused(false);
        },
        startShift(shiftNum = 0) {
          self.startShift(shiftNum);
        },
        toggleView() {
          self.toggleView();
        },
        useBot() {
          self.useFactCheckBot();
        }
      };
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    new DataSpinDetectorGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvYW1iaWVudC50cyIsICIuLi9zcmMvY2FzZXMudHMiLCAiLi4vc3JjL2NoYXJ0cy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAncGFwZXInXG4gIHwgJ3R5cGV3cml0ZXInXG4gIHwgJ2Vycm9yJ1xuICB8ICdhbGVydCdcbiAgfCAnYm90J1xuICB8ICdwdWJsaXNoJztcblxuY29uc3QgQVVESU9fVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX25ld3Nyb29tLm1wMycsXG4gIHBhcGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXBlci53YXYnLFxuICB0eXBld3JpdGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF90eXBld3JpdGVyLndhdicsXG4gIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICBhbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxlcnQud2F2JyxcbiAgYm90OiAnYXNzZXRzL2F1ZGlvL3NmeF9ib3Qud2F2JyxcbiAgcHVibGlzaDogJ2Fzc2V0cy9hdWRpby9zZnhfcHVibGlzaC53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIE5ld3Nyb29tQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2RhdGFfc3Bpbl9kZXRlY3Rvcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLm1hbmFnZXJcbiAgICAgICAgLmxvYWQoQVVESU9fVFJBQ0tTKVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSB7XG4gICAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgLy8gSWdub3JlIGF1ZGlvIGxvYWQgZmFpbHVyZSBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkICYmICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KG5hbWUsIHtcbiAgICAgIHZvbHVtZTogbmFtZSA9PT0gJ2FsZXJ0JyA/IDAuODUgOiAwLjcyLFxuICAgICAgcmF0ZSxcbiAgICAgIGppdHRlcjogbmFtZSA9PT0gJ3R5cGV3cml0ZXInID8gMC4wNiA6IDAuMDMsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNCwgZmFkZU1zOiAzMDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW50ZXJmYWNlIFNwYXJrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBOZXdzcm9vbUNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ0xvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBzY2FuUHJvZ3Jlc3MgPSAtMTsgLy8gMC4uMSB3aGVuIEZhY3QtQ2hlY2sgQm90IHNjYW5zXG4gIHByaXZhdGUgY3Jhc2hGbGFzaCA9IDA7IC8vIDAuLjEgcmVkIHVyZ2VuY3kgdmlnbmV0dGVcbiAgcHJpdmF0ZSBsb3dUaW1lUHVsc2UgPSAwO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHJhZklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWcuc3JjID0gJ2Fzc2V0cy9iZ19uZXdzcm9vbS5wbmcnO1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9O1xuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TG93VGltZVVyZ2VuY3kodXJnZW5jeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sb3dUaW1lUHVsc2UgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB1cmdlbmN5KSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJvdFNjYW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY2FuUHJvZ3Jlc3MgPSAwO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDcmFzaEZsYXNoKCk6IHZvaWQge1xuICAgIHRoaXMuY3Jhc2hGbGFzaCA9IDEuMDtcbiAgfVxuXG4gIHB1YmxpYyBidXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQgPSAxOCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40MiArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICBjb2xvcixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5zcGFya3MubGVuZ3RoID4gMTQwKSB7XG4gICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoMCwgdGhpcy5zcGFya3MubGVuZ3RoIC0gMTQwKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGlmICh0aGlzLnNjYW5Qcm9ncmVzcyA+PSAwKSB7XG4gICAgICB0aGlzLnNjYW5Qcm9ncmVzcyArPSBkdCAqIDEuNDU7XG4gICAgICBpZiAodGhpcy5zY2FuUHJvZ3Jlc3MgPiAxLjA1KSB7XG4gICAgICAgIHRoaXMuc2NhblByb2dyZXNzID0gLTE7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmNyYXNoRmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLmNyYXNoRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmNyYXNoRmxhc2ggLSBkdCAqIDEuMSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlICs9IGR0O1xuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBzLnZ5ICs9IDMyMCAqIGR0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIDEuIE5ld3Nyb29tIGRlc2sgaWxsdXN0cmF0aW9uIGJhY2tncm91bmQgKGNvdmVyLWZpdClcbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGl3ID0gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGg7XG4gICAgICBjb25zdCBpaCA9IHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIGl3LCBoIC8gaWgpO1xuICAgICAgY29uc3QgZHcgPSBpdyAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSBpaCAqIHNjYWxlO1xuICAgICAgY29uc3QgZHggPSAodyAtIGR3KSAqIDAuNTtcbiAgICAgIGNvbnN0IGR5ID0gKGggLSBkaCkgKiAwLjU7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMTMxQTIyJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBFZGl0b3JpYWwgc2xhdGUgdmlnbmV0dGUgb3ZlcmxheSBmb3IgaGlnaCBjb250cmFzdCBVSSBsZWdpYmlsaXR5XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC40NSxcbiAgICAgIE1hdGgubWluKHcsIGgpICogMC4xMixcbiAgICAgIHcgKiAwLjUsXG4gICAgICBoICogMC41LFxuICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjc4XG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNSwgMjIsIDMwLCAwLjQyKScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEwLCAxNSwgMjIsIDAuODQpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMy4gU3VidGxlIGFuaW1hdGVkIGZpbmFuY2lhbCBiYXNlbGluZSBncmlkIGxpbmUgcHVsc2UgaW4gdGhlIHVwcGVyIGJhY2tncm91bmRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4xMCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IGJhc2VZID0gaCAqIDAuMjQ7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdzsgeCArPSAyOCkge1xuICAgICAgY29uc3Qgd2F2ZSA9XG4gICAgICAgIE1hdGguc2luKHggKiAwLjAxMiArIHRoaXMudGltZSAqIDAuNykgKiAxNCArXG4gICAgICAgIE1hdGguY29zKHggKiAwLjAyOSAtIHRoaXMudGltZSAqIDAuNCkgKiA3O1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgYmFzZVkgKyB3YXZlKTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCBiYXNlWSArIHdhdmUpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDQuIEZhY3QtQ2hlY2sgQm90IHN3ZWVwaW5nIGVtZXJhbGQgbGFzZXIgYmVhbVxuICAgIGlmICh0aGlzLnNjYW5Qcm9ncmVzcyA+PSAwICYmIHRoaXMuc2NhblByb2dyZXNzIDw9IDEpIHtcbiAgICAgIGNvbnN0IHNjYW5ZID0gdGhpcy5zY2FuUHJvZ3Jlc3MgKiBoO1xuICAgICAgY29uc3Qgc2NhbkdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgc2NhblkgLSA0NiwgMCwgc2NhblkgKyAxMik7XG4gICAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTYsIDE4NSwgMTI5LCAwKScpO1xuICAgICAgc2NhbkdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4yMiknKTtcbiAgICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1MiwgMjExLCAxNTMsIDAuNjUpJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2NhbkdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgc2NhblkgLSA0NiwgdywgNTgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEwLCAyMzEsIDE4MywgMC45KSc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgc2NhblksIHcsIDIuNSk7XG4gICAgfVxuXG4gICAgLy8gNS4gTG93LXRpbWUgcmVkIHdhcm5pbmcgYm9yZGVyIHB1bHNlIG9yIE1hcmtldCBDcmFzaCBmbGFzaFxuICAgIGNvbnN0IHJlZEludGVuc2l0eSA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5jcmFzaEZsYXNoICogMC40MixcbiAgICAgIHRoaXMubG93VGltZVB1bHNlICogKDAuMTQgKyAwLjEyICogTWF0aC5zaW4odGhpcy50aW1lICogNy41KSlcbiAgICApO1xuICAgIGlmIChyZWRJbnRlbnNpdHkgPiAwLjAxKSB7XG4gICAgICBjb25zdCBlZGdlR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdyAqIDAuNSxcbiAgICAgICAgaCAqIDAuNSxcbiAgICAgICAgTWF0aC5taW4odywgaCkgKiAwLjMsXG4gICAgICAgIHcgKiAwLjUsXG4gICAgICAgIGggKiAwLjUsXG4gICAgICAgIE1hdGgubWF4KHcsIGgpICogMC43MlxuICAgICAgKTtcbiAgICAgIGVkZ2VHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMjAsIDM4LCAzOCwgMCknKTtcbiAgICAgIGVkZ2VHcmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgyMjAsIDM4LCAzOCwgJHtyZWRJbnRlbnNpdHkudG9GaXhlZCgzKX0pYCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZWRnZUdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gNi4gSW5rICYgZ29sZCBwYXJ0aWNsZSBidXJzdHNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgY3R4LmZpbGxSZWN0KHMueCAtIHMuc2l6ZSAqIDAuNSwgcy55IC0gcy5zaXplICogMC41LCBzLnNpemUsIHMuc2l6ZSk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWNrID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5sYXN0VHMpIHRoaXMubGFzdFRzID0gdHM7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RUcyA9IHRzO1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucmFmSWQgIT09IG51bGwpIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENhc2VEYXRhLCBTcGluQ2F0ZWdvcnkgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNQSU5fTUVUQTogUmVjb3JkPFxuICBTcGluQ2F0ZWdvcnksXG4gIHsga2V5OiBzdHJpbmc7IHNob3J0TGFiZWw6IHN0cmluZzsgbGFiZWw6IHN0cmluZzsgY29sb3JDbGFzczogc3RyaW5nOyBkZXNjOiBzdHJpbmcgfVxuPiA9IHtcbiAgcmVsYXRpdmVfdnNfYWJzb2x1dGU6IHtcbiAgICBrZXk6ICcxJyxcbiAgICBzaG9ydExhYmVsOiAnUmVsIHZzLiBBYnMgJScsXG4gICAgbGFiZWw6ICdSZWxhdGl2ZSB2cy4gQWJzb2x1dGUgJScsXG4gICAgY29sb3JDbGFzczogJ3RhZy1yZWwnLFxuICAgIGRlc2M6ICdEaXN0b3J0aW5nIHNjYWxlIHdpdGggaHVnZSAlIG9uIGEgdGlueSBiYXNlIG9yIG1pbmltaXppbmcgcmVhbCBzaGlmdHMuJyxcbiAgfSxcbiAgY2hlcnJ5X3BpY2tlZF9kYXRlczoge1xuICAgIGtleTogJzInLFxuICAgIHNob3J0TGFiZWw6ICdDaGVycnktUGlja2VkIERhdGVzJyxcbiAgICBsYWJlbDogJ0NoZXJyeS1QaWNrZWQgRGF0ZXMnLFxuICAgIGNvbG9yQ2xhc3M6ICd0YWctZGF0ZScsXG4gICAgZGVzYzogJ1NsaWNpbmcgdGhlIHN0YXJ0IG9yIGVuZCBkYXRlIHRvIGhpZGUgdGhlIGZ1bGwgYmFzZWxpbmUgdHJlbmQuJyxcbiAgfSxcbiAgbG9hZGVkX3ZlcmJzOiB7XG4gICAga2V5OiAnMycsXG4gICAgc2hvcnRMYWJlbDogJ0xvYWRlZCBGcmFtaW5nJyxcbiAgICBsYWJlbDogJ0xvYWRlZCBGcmFtaW5nIFZlcmJzJyxcbiAgICBjb2xvckNsYXNzOiAndGFnLXZlcmInLFxuICAgIGRlc2M6ICdFbW90aW9uYWxseSBjaGFyZ2VkIHZlcmJzIG9yIGFkamVjdGl2ZXMgcmVwbGFjaW5nIG5ldXRyYWwgbWVhc3VyZW1lbnQuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTSElGVF9DT05GSUc6IFJlY29yZDxcbiAgbnVtYmVyLFxuICB7IHRpdGxlOiBzdHJpbmc7IHN1YnRpdGxlOiBzdHJpbmc7IHRpbWVMaW1pdFNlYzogbnVtYmVyOyBib3RDaGFyZ2VzOiBudW1iZXIgfVxuPiA9IHtcbiAgMDoge1xuICAgIHRpdGxlOiAnTkVXU1JPT00gQlJJRUZJTkcnLFxuICAgIHN1YnRpdGxlOiAnVHV0b3JpYWwgQ2FzZSBcdTIwMTQgVW50aW1lZCBQcmFjdGljZScsXG4gICAgdGltZUxpbWl0U2VjOiAwLFxuICAgIGJvdENoYXJnZXM6IDEsXG4gIH0sXG4gIDE6IHtcbiAgICB0aXRsZTogJ1NISUZUIDE6IE1FVFJPICYgTEFCT1IgREVTSycsXG4gICAgc3VidGl0bGU6ICczIFBvbGljeSBCcmllZnMgXHUyMDIyIFRpbWVkIERlYWRsaW5lJyxcbiAgICB0aW1lTGltaXRTZWM6IDEzNSxcbiAgICBib3RDaGFyZ2VzOiAyLFxuICB9LFxuICAyOiB7XG4gICAgdGl0bGU6ICdTSElGVCAyOiBNQUNSTyAmIE1BUktFVFMgREVTSycsXG4gICAgc3VidGl0bGU6ICczIFBvbGljeSBCcmllZnMgXHUyMDIyIE1hcmtldCBWb2xhdGlsaXR5JyxcbiAgICB0aW1lTGltaXRTZWM6IDEyNSxcbiAgICBib3RDaGFyZ2VzOiAyLFxuICB9LFxuICAzOiB7XG4gICAgdGl0bGU6ICdTSElGVCAzOiBTRU5JT1IgSU5WRVNUSUdBVElWRSBERVNLJyxcbiAgICBzdWJ0aXRsZTogJzMgUG9saWN5IEJyaWVmcyBcdTIwMjIgRnJvbnQtUGFnZSBEZWFkbGluZScsXG4gICAgdGltZUxpbWl0U2VjOiAxMTUsXG4gICAgYm90Q2hhcmdlczogMixcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBBTExfQ0FTRVM6IENhc2VEYXRhW10gPSBbXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVFVUT1JJQUwgQ0FTRSAoU0hJRlQgMCBcdTIwMTQgVU5USU1FRClcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICd0dXQtMi10by0zJyxcbiAgICBzaGlmdDogMCxcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdUVVRPUklBTCBDQVNFJyxcbiAgICB0b3BpYzogJ1JlZ2lvbmFsIEdyZWVuLVRyYW5zaXQgU3RhcnR1cHMgKFExXHUyMDEzUTQpJyxcbiAgICB1bml0OiAnc3RhcnR1cHMnLFxuICAgIHJhd1lNaW46IDAsXG4gICAgcmF3WU1heDogOCxcbiAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICAgIGRhdGFQb2ludHM6IFtcbiAgICAgIHsgbGFiZWw6ICdRMScsIHZhbHVlOiAyIH0sXG4gICAgICB7IGxhYmVsOiAnUTInLCB2YWx1ZTogMiB9LFxuICAgICAgeyBsYWJlbDogJ1EzJywgdmFsdWU6IDIgfSxcbiAgICAgIHsgbGFiZWw6ICdRNCcsIHZhbHVlOiAzIH0sXG4gICAgXSxcbiAgICBicmllZnM6IFtcbiAgICAgIHtcbiAgICAgICAgc2lkZTogJ2xlZnQnLFxuICAgICAgICBvdXRsZXQ6ICdUSEUgQlVMTElTSCBCVUxMRVRJTicsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnT1BUSU1JU1QgQlJJRUYnLFxuICAgICAgICBhY2NlbnQ6ICdidWxsaXNoJyxcbiAgICAgICAgZnJhbWVkU3RhcnRJZHg6IDAsXG4gICAgICAgIGZyYW1lZEVuZElkeDogMyxcbiAgICAgICAgZnJhbWVkWU1pbjogMS44LFxuICAgICAgICBmcmFtZWRZTWF4OiAzLjIsXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ1ktYXhpcyBjcm9wcGVkIHRvIDEuOFx1MjAxMzMuMiBleGFnZ2VyYXRlcyBhICsxIHN0ZXAuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ1RydW5jYXRlZCBZLUF4aXMgKHN0YXJ0cyBhdCAxLjgpJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndC1sLTEnLFxuICAgICAgICAgICAgdGV4dDogJ0dyZWVuLVRyYW5zaXQgU3RhcnR1cHMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdQbGFpbiBzdWJqZWN0IG5vdW4gXHUyMDE0IGZhY3R1YWwgYW5kIG5ldXRyYWwuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndC1sLTInLFxuICAgICAgICAgICAgdGV4dDogJ1NreXJvY2tldCcsXG4gICAgICAgICAgICBraW5kOiAnbG9hZGVkX3ZlcmJzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2luY3JlYXNlJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJTa3lyb2NrZXRcIiBpcyBhIGxvYWRlZCB2ZXJiIGV4YWdnZXJhdGluZyBhIHNpbmdsZSBuZXcgY29tcGFueS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0LWwtMycsXG4gICAgICAgICAgICB0ZXh0OiAnaW4nLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdTdGFuZGFyZCBwcmVwb3NpdGlvbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0LWwtNCcsXG4gICAgICAgICAgICB0ZXh0OiAnNTAlIFN1cmdlIScsXG4gICAgICAgICAgICBraW5kOiAncmVsYXRpdmVfdnNfYWJzb2x1dGUnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAncmlzZSBmcm9tIDIgdG8gMycsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0EgNTAlIHJlbGF0aXZlIGp1bXAgaGlkZXMgdGhhdCB0aGUgYWN0dWFsIGJhc2UgZ3JldyBmcm9tIGp1c3QgMiB0byAzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgYm9keVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0LWwtNScsXG4gICAgICAgICAgICB0ZXh0OiAnTmV3IGZpbGluZ3Mgcm9zZScsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0ZhY3R1YWwgcmVwb3J0aW5nIHN0YXRlbWVudC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0LWwtNicsXG4gICAgICAgICAgICB0ZXh0OiAnZnJvbSAyIHRvIDMgc3RhcnR1cHMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdFeGFjdCByYXcgYmFzZWxpbmUgbnVtYmVycyBcdTIwMTQga2VlcCBmYWN0dWFsIGRhdGEgaW50YWN0IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3QtbC03JyxcbiAgICAgICAgICAgIHRleHQ6ICdhY3Jvc3MgUTEgdGhyb3VnaCBRNC4nLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGdWxsIHJlcG9ydGluZyBwZXJpb2QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2lkZTogJ3JpZ2h0JyxcbiAgICAgICAgb3V0bGV0OiAnVEhFIEJFQVJJU0ggQlJJRUYnLFxuICAgICAgICBzdGFuY2VMYWJlbDogJ0FMQVJNSVNUIEJSSUVGJyxcbiAgICAgICAgYWNjZW50OiAnYmVhcmlzaCcsXG4gICAgICAgIGZyYW1lZFN0YXJ0SWR4OiAwLFxuICAgICAgICBmcmFtZWRFbmRJZHg6IDIsXG4gICAgICAgIGZyYW1lZFlNaW46IDAsXG4gICAgICAgIGZyYW1lZFlNYXg6IDgsXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ0NoYXJ0IHN0b3BzIGF0IFEzLCBoaWRpbmcgdGhlIFE0IHVwdGljay4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnQ2hlcnJ5LVBpY2tlZCBSYW5nZSAob21pdHMgUTQpJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndC1yLTEnLFxuICAgICAgICAgICAgdGV4dDogJ1N0YWduYW50JyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnU21hbGwtc2NhbGUnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdcIlN0YWduYW50XCIgaW5qZWN0cyBuZWdhdGl2ZSBlZGl0b3JpYWwganVkZ21lbnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndC1yLTInLFxuICAgICAgICAgICAgdGV4dDogJ1RyYW5zaXQgU2VjdG9yIENyYXdscyBvbicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0NvbnRleHQgZnJhbWluZy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICd0LXItMycsXG4gICAgICAgICAgICB0ZXh0OiAnTWVyZSAxLVVuaXQgR2FpbicsXG4gICAgICAgICAgICBraW5kOiAncmVsYXRpdmVfdnNfYWJzb2x1dGUnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnMS1zdGFydHVwIGluY3JlYXNlJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnRG93bnBsYXlpbmcgXCJtZXJlIDEtdW5pdCBnYWluXCIgZnJhbWVzIHRoZSBleGFjdCBzYW1lIDJcdTIxOTIzIGRhdGEgYXMgZmFpbHVyZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndC1yLTQnLFxuICAgICAgICAgICAgdGV4dDogJ0FuYWx5c3RzIGNpdGUgemVybyBncm93dGgnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdBdHRyaWJ1dGlvbiBwaHJhc2UuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAndC1yLTUnLFxuICAgICAgICAgICAgdGV4dDogJ2xvb2tpbmcgc3RyaWN0bHkgYXQgUTFcdTIwMTNRMycsXG4gICAgICAgICAgICBraW5kOiAnY2hlcnJ5X3BpY2tlZF9kYXRlcycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdhY3Jvc3MgdGhlIGZ1bGwgUTFcdTIwMTNRNCB5ZWFyJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnU3RvcHBpbmcgYXQgUTMgY2hlcnJ5LXBpY2tzIHRoZSBmbGF0IHN0cmV0Y2ggYW5kIG9taXRzIFE0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3Qtci02JyxcbiAgICAgICAgICAgIHRleHQ6ICdpbiByZWdpb25hbCBtb2JpbGl0eSBwZXJtaXRzLicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgY2xvc2luZyBjb250ZXh0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcm9udFBhZ2VIZWFkbGluZTogJ1JlZ2lvbmFsIEdyZWVuLVRyYW5zaXQgU3RhcnR1cHMgRWRnZSBVcCBGcm9tIDIgdG8gMyBpbiBRNCcsXG4gICAgZnJvbnRQYWdlU3ViaGVhZDogJ0Z1bGwteWVhciBsZWRnZXIgc2hvd3MgbW9kZXN0IDEtZmlybSBhZGRpdGlvbiBhZnRlciB0aHJlZSBmbGF0IHF1YXJ0ZXJzLicsXG4gICAgZnJvbnRQYWdlTGVhZDpcbiAgICAgICdTdHJpcHBpbmcgYXdheSBib3RoIFwiNTAlIHN1cmdlXCIgaHlwZSBhbmQgXCJzdGFnbmFudFwiIGdsb29tLCBtdW5pY2lwYWwgZmlsaW5ncyBjb25maXJtIHRoZSBzZWN0b3IgaGVsZCBhdCAyIHN0YXJ0dXBzIGZyb20gUTEgdGhyb3VnaCBRMyBiZWZvcmUgYWRkaW5nIGEgdGhpcmQgZmlybSBpbiBRNC4nLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gU0hJRlQgMSBcdTIwMTQgTUVUUk8gJiBMQUJPUiBERVNLXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnczEtYzEtYXBwcmVudGljZXNoaXBzJyxcbiAgICBzaGlmdDogMSxcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdDQVNFIDEgLyAzJyxcbiAgICB0b3BpYzogJ01ldHJvIENsZWFuLVRlY2ggQXBwcmVudGljZXNoaXBzICgyMDIxXHUyMDEzMjAyNSknLFxuICAgIHVuaXQ6ICdzbG90cycsXG4gICAgcmF3WU1pbjogMCxcbiAgICByYXdZTWF4OiAyMCxcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7IGxhYmVsOiAnMjAyMScsIHZhbHVlOiA4IH0sXG4gICAgICB7IGxhYmVsOiAnMjAyMicsIHZhbHVlOiA5IH0sXG4gICAgICB7IGxhYmVsOiAnMjAyMycsIHZhbHVlOiA0IH0sXG4gICAgICB7IGxhYmVsOiAnMjAyNCcsIHZhbHVlOiA1IH0sXG4gICAgICB7IGxhYmVsOiAnMjAyNScsIHZhbHVlOiA2IH0sXG4gICAgXSxcbiAgICBicmllZnM6IFtcbiAgICAgIHtcbiAgICAgICAgc2lkZTogJ2xlZnQnLFxuICAgICAgICBvdXRsZXQ6ICdDSVZJQyBHUk9XVEggV0lSRScsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnQlVMTElTSCBCUklFRicsXG4gICAgICAgIGFjY2VudDogJ2J1bGxpc2gnLFxuICAgICAgICBmcmFtZWRTdGFydElkeDogMixcbiAgICAgICAgZnJhbWVkRW5kSWR4OiA0LFxuICAgICAgICBmcmFtZWRZTWluOiAzLjUsXG4gICAgICAgIGZyYW1lZFlNYXg6IDYuNSxcbiAgICAgICAgY2hhcnRDYXB0aW9uRnJhbWVkOiAnU3RhcnRzIGF0IHRoZSAyMDIzIHRyb3VnaCAoNCkgYW5kIGNyb3BzIHktYXhpcy4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnU3RhcnRzIGF0IDIwMjMgZGlwICsgdHJ1bmNhdGVkIGF4aXMnLFxuICAgICAgICBoZWFkbGluZVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMxLWwxJyxcbiAgICAgICAgICAgIHRleHQ6ICdBcHByZW50aWNlc2hpcHMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdOZXV0cmFsIHN1YmplY3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMS1sMicsXG4gICAgICAgICAgICB0ZXh0OiAnRXhwbG9kZSBieSA1MCUnLFxuICAgICAgICAgICAga2luZDogJ3JlbGF0aXZlX3ZzX2Fic29sdXRlJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ3Jpc2UgYnkgMiBzbG90cycsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0dvaW5nIGZyb20gNCB0byA2IGlzIDUwJSBvbmx5IG9uIGEgdGlueSBiYXNlIG9mIDQgc2xvdHMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMS1sMycsXG4gICAgICAgICAgICB0ZXh0OiAnU2luY2UgMjAyMyBMb3chJyxcbiAgICAgICAgICAgIGtpbmQ6ICdjaGVycnlfcGlja2VkX2RhdGVzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2FmdGVyIGZhbGxpbmcgZnJvbSA4IGluIDIwMjEnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdTdGFydGluZyBhdCB0aGUgMjAyMyB0cm91Z2ggaGlkZXMgdGhhdCAyMDI1ICg2KSBpcyBzdGlsbCBiZWxvdyAyMDIxICg4KS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMS1sNCcsXG4gICAgICAgICAgICB0ZXh0OiAnUHJvZ3JhbSBkaXJlY3RvcnMgaGFpbCBhJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnQXR0cmlidXRpb24uJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMS1sNScsXG4gICAgICAgICAgICB0ZXh0OiAncm9hcmluZyBjb21lYmFjaycsXG4gICAgICAgICAgICBraW5kOiAnbG9hZGVkX3ZlcmJzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ3BhcnRpYWwgcmVjb3ZlcnknLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdcIlJvYXJpbmcgY29tZWJhY2tcIiB1c2VzIGh5cGUgaW5zdGVhZCBvZiBuZXV0cmFsIG1lYXN1cmVtZW50LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxYzEtbDYnLFxuICAgICAgICAgICAgdGV4dDogJ3JlYWNoaW5nIDYgcGFpZCBzbG90cyBpbiAyMDI1LicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0FjY3VyYXRlIDIwMjUgcmF3IGNvdW50LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICAgIG91dGxldDogJ01FVFJPIFdBVENIRE9HJyxcbiAgICAgICAgc3RhbmNlTGFiZWw6ICdCRUFSSVNIIEJSSUVGJyxcbiAgICAgICAgYWNjZW50OiAnYmVhcmlzaCcsXG4gICAgICAgIGZyYW1lZFN0YXJ0SWR4OiAxLFxuICAgICAgICBmcmFtZWRFbmRJZHg6IDQsXG4gICAgICAgIGZyYW1lZFlNaW46IDAsXG4gICAgICAgIGZyYW1lZFlNYXg6IDIwLFxuICAgICAgICBjaGFydENhcHRpb25GcmFtZWQ6ICdTdGFydHMgYXQgdGhlIDIwMjIgcGVhayAoOSkgdG8gbWF4aW1pemUgZGVjbGluZS4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnU3RhcnRzIGF0IDIwMjIgcGVhaycsXG4gICAgICAgIGhlYWRsaW5lU2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxYzEtcjEnLFxuICAgICAgICAgICAgdGV4dDogJ1RyYWluaW5nIFBpcGVsaW5lJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnTmV1dHJhbCBzdWJqZWN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxYzEtcjInLFxuICAgICAgICAgICAgdGV4dDogJ0NvbGxhcHNlcyBieSBhIFRoaXJkJyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnZGVjbGluZXMgYnkgMyBzbG90cycsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1wiQ29sbGFwc2VzXCIgZHJhbWF0aXplcyBhIDMtc2xvdCBjaGFuZ2UuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMS1yMycsXG4gICAgICAgICAgICB0ZXh0OiAnRnJvbSAyMDIyIFBlYWsnLFxuICAgICAgICAgICAga2luZDogJ2NoZXJyeV9waWNrZWRfZGF0ZXMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnb3ZlciB0aGUgNS15ZWFyIHNwYW4nLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdBbmNob3JpbmcgYXQgdGhlIDIwMjIgaGlnaCAoOSkgZXhhZ2dlcmF0ZXMgdGhlIG5ldCBkcm9wLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgYm9keVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMxLXI0JyxcbiAgICAgICAgICAgIHRleHQ6ICdDaXR5IHJlY29yZHMgbGlzdCA4IHNsb3RzIGluIDIwMjEnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIGJhc2VsaW5lIGZpZ3VyZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMxLXI1JyxcbiAgICAgICAgICAgIHRleHQ6ICdhbmQgNiBzbG90cyBpbiAyMDI1LicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0ZhY3R1YWwgZW5kcG9pbnQgZmlndXJlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcm9udFBhZ2VIZWFkbGluZTogJ0NsZWFuLVRlY2ggQXBwcmVudGljZXNoaXBzIFJlY292ZXIgdG8gNiBTbG90cywgU3RpbGwgQmVsb3cgMjAyMSBMZXZlbCcsXG4gICAgZnJvbnRQYWdlU3ViaGVhZDogJ0ZpdmUteWVhciBjb3VudCBtb3ZlZCBmcm9tIDggaW4gMjAyMSB0byBhIDIwMjMgZGlwIG9mIDQgYmVmb3JlIHJpc2luZyB0byA2LicsXG4gICAgZnJvbnRQYWdlTGVhZDpcbiAgICAgICdWaWV3ZWQgb24gYSBmdWxsIDIwMjFcdTIwMTMyMDI1IGJhc2VsaW5lLCBtZXRybyBhcHByZW50aWNlc2hpcCBzbG90cyBhZGRlZCAyIHNlYXRzIG92ZXIgdGhlIHBhc3QgdHdvIHllYXJzIHdoaWxlIHJlbWFpbmluZyAyIHNlYXRzIHNoeSBvZiAyMDIxIGNhcGFjaXR5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3MxLWMyLWZyZWlnaHQnLFxuICAgIHNoaWZ0OiAxLFxuICAgIGNhc2VOdW1iZXJMYWJlbDogJ0NBU0UgMiAvIDMnLFxuICAgIHRvcGljOiAnQ29hc3RhbCBGcmVpZ2h0IFZvbHVtZSBJbmRleCAoUTFcdTIwMTNRNSknLFxuICAgIHVuaXQ6ICdwdHMnLFxuICAgIHJhd1lNaW46IDAsXG4gICAgcmF3WU1heDogMTMwLFxuICAgIGRhdGFQb2ludHM6IFtcbiAgICAgIHsgbGFiZWw6ICdRMScsIHZhbHVlOiAxMDAgfSxcbiAgICAgIHsgbGFiZWw6ICdRMicsIHZhbHVlOiAxMDQgfSxcbiAgICAgIHsgbGFiZWw6ICdRMycsIHZhbHVlOiA5OCB9LFxuICAgICAgeyBsYWJlbDogJ1E0JywgdmFsdWU6IDEwNiB9LFxuICAgICAgeyBsYWJlbDogJ1E1JywgdmFsdWU6IDEwOCB9LFxuICAgIF0sXG4gICAgY3Jhc2hFdmVudDoge1xuICAgICAgaGVhZGxpbmU6ICdCUkVBS0lORzogUE9SVCBTVFJJS0UgSEFMVFMgQ09BU1RBTCBGUkVJR0hUIScsXG4gICAgICBzdWJoZWFkOiAnUTYgaW5kZXggcGx1bmdlcyBmcm9tIDEwOCB0byA3NCBvdmVybmlnaHQgXHUyMDE0IGFjdGl2ZSBicmllZnMgdXBkYXRlZCBsaXZlIScsXG4gICAgICBzaG9ja1BvaW50OiB7IGxhYmVsOiAnUTYhJywgdmFsdWU6IDc0LCBpc1Nob2NrOiB0cnVlIH0sXG4gICAgICB0YXJnZXRTaWRlOiAnbGVmdCcsXG4gICAgICBpbmplY3RlZFNlZ21lbnQ6IHtcbiAgICAgICAgaWQ6ICdzMWMyLWNyYXNoJyxcbiAgICAgICAgdGV4dDogJ2lnbm9yaW5nIFE2IGFzIGEgbWVyZSAzNC1wb2ludCBibGlwJyxcbiAgICAgICAga2luZDogJ3JlbGF0aXZlX3ZzX2Fic29sdXRlJyxcbiAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnZm9sbG93aW5nIGEgMzEuNSUgUTYgZHJvcCB0byA3NCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQ2FsbGluZyBhIDMxLjUlIGluZGV4IGNyYXNoICgxMDhcdTIxOTI3NCkgYSBcIm1lcmUgYmxpcFwiIG1pbmltaXplcyBhIGh1Z2UgZHJvcCEnLFxuICAgICAgICBpc0NyYXNoSW5qZWN0aW9uOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHVwZGF0ZWRDYXB0aW9uRnJhbWVkOiAnTElWRSBTSE9DSzogUTYgcGx1bmdlZCB0byA3NCAoLTMxLjUlKSEnLFxuICAgIH0sXG4gICAgYnJpZWZzOiBbXG4gICAgICB7XG4gICAgICAgIHNpZGU6ICdsZWZ0JyxcbiAgICAgICAgb3V0bGV0OiAnSEFSQk9SIExFREdFUicsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnQlVMTElTSCBCUklFRicsXG4gICAgICAgIGFjY2VudDogJ2J1bGxpc2gnLFxuICAgICAgICBmcmFtZWRTdGFydElkeDogMixcbiAgICAgICAgZnJhbWVkRW5kSWR4OiA0LFxuICAgICAgICBmcmFtZWRZTWluOiA5NSxcbiAgICAgICAgZnJhbWVkWU1heDogMTEwLFxuICAgICAgICBjaGFydENhcHRpb25GcmFtZWQ6ICdDcm9wcyB5LWF4aXMgdG8gOTVcdTIwMTMxMTAgYW5kIHN0YXJ0cyBhdCBRMyBkaXAuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ1RydW5jYXRlZCBheGlzICsgUTMgc3RhcnQnLFxuICAgICAgICBoZWFkbGluZVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMyLWwxJyxcbiAgICAgICAgICAgIHRleHQ6ICdQb3J0IFZvbHVtZScsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMyLWwyJyxcbiAgICAgICAgICAgIHRleHQ6ICdTb2FycyBVbnN0b3BwYWJseScsXG4gICAgICAgICAgICBraW5kOiAnbG9hZGVkX3ZlcmJzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ3Jpc2VzIG1vZGVzdGx5JyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJTb2FycyB1bnN0b3BwYWJseVwiIGlzIGxvYWRlZCBwcm9tb3Rpb25hbCBsYW5ndWFnZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMyLWwzJyxcbiAgICAgICAgICAgIHRleHQ6ICdTaW5jZSBRMyBTbHVtcCcsXG4gICAgICAgICAgICBraW5kOiAnY2hlcnJ5X3BpY2tlZF9kYXRlcycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdmcm9tIFExIHRocm91Z2ggUTUnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdTdGFydGluZyBhdCB0aGUgUTMgZGlwICg5OCkgaW5mbGF0ZXMgdGhlIGFwcGFyZW50IGdhaW4uJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxYzItbDQnLFxuICAgICAgICAgICAgdGV4dDogJ0luZGV4IGNsaW1iZWQgZnJvbSAxMDAgaW4gUTEnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIGJhc2VsaW5lLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxYzItbDUnLFxuICAgICAgICAgICAgdGV4dDogJ3RvIDEwOCBpbiBRNS4nLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIFE1IGxldmVsLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICAgIG91dGxldDogJ1RSQURFIFNLRVBUSUMnLFxuICAgICAgICBzdGFuY2VMYWJlbDogJ0JFQVJJU0ggQlJJRUYnLFxuICAgICAgICBhY2NlbnQ6ICdiZWFyaXNoJyxcbiAgICAgICAgZnJhbWVkU3RhcnRJZHg6IDEsXG4gICAgICAgIGZyYW1lZEVuZElkeDogMixcbiAgICAgICAgZnJhbWVkWU1pbjogOTQsXG4gICAgICAgIGZyYW1lZFlNYXg6IDEwNixcbiAgICAgICAgY2hhcnRDYXB0aW9uRnJhbWVkOiAnWm9vbXMgc3RyaWN0bHkgb24gUTJcdTIxOTJRMyBkaXAuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ0NoZXJyeS1waWNrZWQgUTJcdTIwMTNRMyBkcm9wJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMi1yMScsXG4gICAgICAgICAgICB0ZXh0OiAnRnJlaWdodCBDb3JyaWRvcnMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdOZXV0cmFsIHN1YmplY3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMi1yMicsXG4gICAgICAgICAgICB0ZXh0OiAnSGVtb3JyaGFnZSBDYXJnbycsXG4gICAgICAgICAgICBraW5kOiAnbG9hZGVkX3ZlcmJzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2RpcCB0ZW1wb3JhcmlseScsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1wiSGVtb3JyaGFnZVwiIGlzIGFsYXJtaXN0IGxvYWRlZCBmcmFtaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxYzItcjMnLFxuICAgICAgICAgICAgdGV4dDogJ2luIEJydXRhbCBRMlx1MjAxM1EzIFNsaWRlJyxcbiAgICAgICAgICAgIGtpbmQ6ICdjaGVycnlfcGlja2VkX2RhdGVzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2JlZm9yZSByZWJvdW5kaW5nIGluIFE0XHUyMDEzUTUnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdJc29sYXRpbmcgUTJcdTIwMTNRMyBvbWl0cyB0aGUgc3Vic2VxdWVudCByZWNvdmVyeS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMi1yNCcsXG4gICAgICAgICAgICB0ZXh0OiAnTWlkLXllYXIgaW5kZXggc2xpcHBlZCA2IHBvaW50cycsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0FjY3VyYXRlIFEyXHUyMTkyUTMgZGlmZmVyZW5jZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMyLXI1JyxcbiAgICAgICAgICAgIHRleHQ6ICdmcm9tIDEwNCB0byA5OC4nLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdBY2N1cmF0ZSByYXcgbnVtYmVycy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgZnJvbnRQYWdlSGVhZGxpbmU6ICdQb3J0IFN0cmlrZSBTZW5kcyBDb2FzdGFsIEZyZWlnaHQgSW5kZXggRG93biAzMS41JSBBZnRlciBTdGVhZHkgWWVhcicsXG4gICAgZnJvbnRQYWdlU3ViaGVhZDogJ0luZGV4IHJvc2UgZ3JhZHVhbGx5IGZyb20gMTAwIHRvIDEwOCBiZWZvcmUgcGx1bmdpbmcgdG8gNzQgaW4gUTYuJyxcbiAgICBmcm9udFBhZ2VMZWFkOlxuICAgICAgJ0JlZm9yZSB0aGUgUTYgcG9ydCBzdG9wcGFnZSBkcm9wcGVkIHRoZSBpbmRleCB0byA3NCwgY29hc3RhbCBmcmVpZ2h0IGhhZCB0cmFja2VkIHdpdGhpbiBhbiA4LXBvaW50IHJhbmdlIGZyb20gUTEgdG8gUTUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnczEtYzMtYmF0dGVyaWVzJyxcbiAgICBzaGlmdDogMSxcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdDQVNFIDMgLyAzJyxcbiAgICB0b3BpYzogJ0hvbWUgQmF0dGVyeSBSZWJhdGVzIENsYWltZWQgKFRob3VzYW5kcyknLFxuICAgIHVuaXQ6ICdrIGNsYWltcycsXG4gICAgcmF3WU1pbjogMCxcbiAgICByYXdZTWF4OiAyNSxcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7IGxhYmVsOiAnMjAyMScsIHZhbHVlOiAxMiB9LFxuICAgICAgeyBsYWJlbDogJzIwMjInLCB2YWx1ZTogMTggfSxcbiAgICAgIHsgbGFiZWw6ICcyMDIzJywgdmFsdWU6IDE2IH0sXG4gICAgICB7IGxhYmVsOiAnMjAyNCcsIHZhbHVlOiAxNSB9LFxuICAgICAgeyBsYWJlbDogJzIwMjUnLCB2YWx1ZTogMTcgfSxcbiAgICBdLFxuICAgIGJyaWVmczogW1xuICAgICAge1xuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIG91dGxldDogJ0dSSUQgRlVUVVJFUyBEQUlMWScsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnQlVMTElTSCBCUklFRicsXG4gICAgICAgIGFjY2VudDogJ2J1bGxpc2gnLFxuICAgICAgICBmcmFtZWRTdGFydElkeDogMCxcbiAgICAgICAgZnJhbWVkRW5kSWR4OiA0LFxuICAgICAgICBmcmFtZWRZTWluOiAxMSxcbiAgICAgICAgZnJhbWVkWU1heDogMTksXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ1RydW5jYXRlcyB5LWF4aXMgYXQgMTFrIHRvIGFtcGxpZnkgMjAyMVx1MjAxMzIwMjUgc2xvcGUuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ1RydW5jYXRlZCBZLUF4aXMgKDExXHUyMDEzMTlrKScsXG4gICAgICAgIGhlYWRsaW5lU2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MxYzMtbDEnLFxuICAgICAgICAgICAgdGV4dDogJ0JhdHRlcnkgUmViYXRlcycsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMzLWwyJyxcbiAgICAgICAgICAgIHRleHQ6ICdTa3lyb2NrZXQgNDIlJyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnaW5jcmVhc2UgNDIlIChmcm9tIDEyayB0byAxN2spJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJTa3lyb2NrZXRcIiBpbmplY3RzIGh5cGUgaW50byBhIHN0ZWFkeSA1LXllYXIgZ2Fpbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMzLWwzJyxcbiAgICAgICAgICAgIHRleHQ6ICdpbiBGaXZlLVllYXIgUnVuJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnRnVsbCA1LXllYXIgcmVwb3J0aW5nIHdpbmRvdy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMy1sNCcsXG4gICAgICAgICAgICB0ZXh0OiAnQ2xhaW1zIHJvc2UgZnJvbSAxMmsgaW4gMjAyMScsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0ZhY3R1YWwgc3RhcnQgdmFsdWUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMy1sNScsXG4gICAgICAgICAgICB0ZXh0OiAnd2l0aCBhIG1hc3NpdmUgMTMuMyUgc3VyZ2Ugc2luY2UgMjAyNCcsXG4gICAgICAgICAgICBraW5kOiAnY2hlcnJ5X3BpY2tlZF9kYXRlcycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdyZWJvdW5kaW5nIDJrIGZyb20gMjAyNCB0byAxN2snLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdTcG90bGlnaHRpbmcgb25seSAyMDI0XHUyMTkyMjAyNSBpZ25vcmVzIHRoZSAyMDIyIHBlYWsgb2YgMThrLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICAgIG91dGxldDogJ1RBWFBBWUVSIEFVRElUJyxcbiAgICAgICAgc3RhbmNlTGFiZWw6ICdCRUFSSVNIIEJSSUVGJyxcbiAgICAgICAgYWNjZW50OiAnYmVhcmlzaCcsXG4gICAgICAgIGZyYW1lZFN0YXJ0SWR4OiAxLFxuICAgICAgICBmcmFtZWRFbmRJZHg6IDMsXG4gICAgICAgIGZyYW1lZFlNaW46IDE0LFxuICAgICAgICBmcmFtZWRZTWF4OiAxOC41LFxuICAgICAgICBjaGFydENhcHRpb25GcmFtZWQ6ICdTbGljZXMgMjAyMlx1MjAxMzIwMjQgb25seSwgb21pdHRpbmcgMjAyMSBhbmQgMjAyNS4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnQ2hlcnJ5LVBpY2tlZCAyMDIyXHUyMDEzMjAyNCB3aW5kb3cnLFxuICAgICAgICBoZWFkbGluZVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMzLXIxJyxcbiAgICAgICAgICAgIHRleHQ6ICdSZWJhdGUgUHJvZ3JhbScsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMzLXIyJyxcbiAgICAgICAgICAgIHRleHQ6ICdQbHVtbWV0cycsXG4gICAgICAgICAgICBraW5kOiAnbG9hZGVkX3ZlcmJzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2RpcHMnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdcIlBsdW1tZXRzXCIgb3ZlcnN0YXRlcyBhIG1pbGQgcHVsbGJhY2suJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMy1yMycsXG4gICAgICAgICAgICB0ZXh0OiAnRnJvbSAyMDIyIHRvIDIwMjQnLFxuICAgICAgICAgICAga2luZDogJ2NoZXJyeV9waWNrZWRfZGF0ZXMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnYmVmb3JlIHJlYm91bmRpbmcgaW4gMjAyNScsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0N1dHRpbmcgb2ZmIDIwMjEgYW5kIDIwMjUgbWFudWZhY3R1cmVzIGEgZG93bndhcmQtb25seSBjaGFydC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczFjMy1yNCcsXG4gICAgICAgICAgICB0ZXh0OiAnQ3JpdGljcyBkaXNtaXNzIHRoZSAyMDI1IHJlYm91bmQgYXMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdBdHRyaWJ1dGlvbi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMWMzLXI1JyxcbiAgICAgICAgICAgIHRleHQ6ICdhIHRyaXZpYWwgMi11bml0IGJ1bXAnLFxuICAgICAgICAgICAga2luZDogJ3JlbGF0aXZlX3ZzX2Fic29sdXRlJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2EgMiwwMDAtY2xhaW0gaW5jcmVhc2UnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdDYWxsaW5nIDIsMDAwIGhvdXNlaG9sZHMgYSBcInRyaXZpYWwgMi11bml0IGJ1bXBcIiBzdHJpcHMgYXdheSB0aGUgdGhvdXNhbmRzIHNjYWxlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcm9udFBhZ2VIZWFkbGluZTogJ0hvbWUgQmF0dGVyeSBSZWJhdGVzIFJlYWNoIDE3LDAwMCBDbGFpbXMsIFVwIDUsMDAwIFNpbmNlIDIwMjEnLFxuICAgIGZyb250UGFnZVN1YmhlYWQ6ICdBbm51YWwgZGVtYW5kIHJlbWFpbnMgbmVhciBpdHMgMjAyMiBoaWdoIG9mIDE4LDAwMCBhZnRlciBhIG1pbGQgdHdvLXllYXIgZGlwLicsXG4gICAgZnJvbnRQYWdlTGVhZDpcbiAgICAgICdDb21wbGV0ZSBmaXZlLXllYXIgdXRpbGl0eSByZWNvcmRzIHNob3cgaG91c2Vob2xkIGJhdHRlcnkgY2xhaW1zIGNsaW1iZWQgZnJvbSAxMiwwMDAgaW4gMjAyMSB0byAxNywwMDAgaW4gMjAyNS4nLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gU0hJRlQgMiBcdTIwMTQgTUFDUk8gJiBNQVJLRVRTIERFU0tcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdzMi1jMS1taWNyb2xvYW5zJyxcbiAgICBzaGlmdDogMixcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdDQVNFIDEgLyAzJyxcbiAgICB0b3BpYzogJ1NtYWxsLUJ1c2luZXNzIE1pY3JvbG9hbiBEZWZhdWx0IFJhdGUgKCUpJyxcbiAgICB1bml0OiAnJScsXG4gICAgcmF3WU1pbjogMCxcbiAgICByYXdZTWF4OiA1LFxuICAgIGRhdGFQb2ludHM6IFtcbiAgICAgIHsgbGFiZWw6ICdRMScsIHZhbHVlOiAxLjAgfSxcbiAgICAgIHsgbGFiZWw6ICdRMicsIHZhbHVlOiAxLjEgfSxcbiAgICAgIHsgbGFiZWw6ICdRMycsIHZhbHVlOiAxLjIgfSxcbiAgICAgIHsgbGFiZWw6ICdRNCcsIHZhbHVlOiAxLjUgfSxcbiAgICBdLFxuICAgIGJyaWVmczogW1xuICAgICAge1xuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIG91dGxldDogJ0NSRURJVCBPUFRJTUlTVCcsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnQlVMTElTSCBCUklFRicsXG4gICAgICAgIGFjY2VudDogJ2J1bGxpc2gnLFxuICAgICAgICBmcmFtZWRTdGFydElkeDogMCxcbiAgICAgICAgZnJhbWVkRW5kSWR4OiAzLFxuICAgICAgICBmcmFtZWRZTWluOiAwLFxuICAgICAgICBmcmFtZWRZTWF4OiAxMCxcbiAgICAgICAgY2hhcnRDYXB0aW9uRnJhbWVkOiAnU3RyZXRjaGVzIHktYXhpcyB0byAxMCUgc28gMS4wJVx1MjE5MjEuNSUgbG9va3MgZmxhdC4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnT3ZlcnNjYWxlZCBZLUF4aXMgKDBcdTIwMTMxMCUpJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMS1sMScsXG4gICAgICAgICAgICB0ZXh0OiAnTWljcm9sb2FuIERlZmF1bHRzIFN0YXknLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdOZXV0cmFsIGxlYWQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMS1sMicsXG4gICAgICAgICAgICB0ZXh0OiAnVmlydHVhbGx5IEZyb3plbicsXG4gICAgICAgICAgICBraW5kOiAnbG9hZGVkX3ZlcmJzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2xvdyBhdCAxLjUlJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJWaXJ0dWFsbHkgZnJvemVuXCIgZ2xvc3NlcyBvdmVyIGEgc3RlYWR5IHVwd2FyZCBkcmlmdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMmMxLWwzJyxcbiAgICAgICAgICAgIHRleHQ6ICdXaXRoIFRpbnkgMC41LVBvaW50IFRpY2snLFxuICAgICAgICAgICAga2luZDogJ3JlbGF0aXZlX3ZzX2Fic29sdXRlJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ3Jpc2luZyBmcm9tIDEuMCUgdG8gMS41JScsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0NhbGxpbmcgYSA1MCUgcmVsYXRpdmUgcmlzZSBpbiBkZWZhdWx0cyBhIFwidGlueSAwLjUtcG9pbnQgdGlja1wiIGRvd25wbGF5cyBjcmVkaXQgcmlzay4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMS1sNCcsXG4gICAgICAgICAgICB0ZXh0OiAnOTguNSUgb2YgYm9ycm93ZXJzIHJlbWFpbiBjdXJyZW50JyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnRmFjdHVhbCBjb21wbGVtZW50IG9mIDEuNSUgZGVmYXVsdCByYXRlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzEtbDUnLFxuICAgICAgICAgICAgdGV4dDogJ2F0IFE0IGNsb3NlLicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgdGltZXN0YW1wLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICAgIG91dGxldDogJ1JJU0sgQUxBUk0gREFJTFknLFxuICAgICAgICBzdGFuY2VMYWJlbDogJ0JFQVJJU0ggQlJJRUYnLFxuICAgICAgICBhY2NlbnQ6ICdiZWFyaXNoJyxcbiAgICAgICAgZnJhbWVkU3RhcnRJZHg6IDAsXG4gICAgICAgIGZyYW1lZEVuZElkeDogMyxcbiAgICAgICAgZnJhbWVkWU1pbjogMC45LFxuICAgICAgICBmcmFtZWRZTWF4OiAxLjYsXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ0Nyb3BzIHktYXhpcyB0byAwLjklXHUyMDEzMS42JSB0byBjcmVhdGUgYSBzdGVlcCBjbGlmZi4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnVHJ1bmNhdGVkIFktQXhpcyAoMC45JVx1MjAxMzEuNiUpJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMS1yMScsXG4gICAgICAgICAgICB0ZXh0OiAnRGVmYXVsdCBSYXRlJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnTmV1dHJhbCBzdWJqZWN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzEtcjInLFxuICAgICAgICAgICAgdGV4dDogJ0V4cGxvZGVzIDUwJScsXG4gICAgICAgICAgICBraW5kOiAncmVsYXRpdmVfdnNfYWJzb2x1dGUnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAncmlzZXMgMC41IHBlcmNlbnRhZ2UgcG9pbnRzJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnU2F5aW5nIFwiNTAlXCIgd2l0aG91dCB0aGUgMS4wJSBiYXNlIG1ha2VzIDEuNSUgc291bmQgbGlrZSBoYWxmIG9mIGFsbCBsb2FucyBmYWlsZWQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMS1yMycsXG4gICAgICAgICAgICB0ZXh0OiAnaW4gQ3JpcHBsaW5nIFdhdmUhJyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnb3ZlciBmb3VyIHF1YXJ0ZXJzJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJDcmlwcGxpbmcgd2F2ZVwiIGlzIGZlYXItaW5kdWNpbmcgbG9hZGVkIGZyYW1pbmcuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzEtcjQnLFxuICAgICAgICAgICAgdGV4dDogJ1F1YXJ0ZXJseSBmaWxpbmdzIHJvc2UgZnJvbSAxLjAlJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnQWNjdXJhdGUgUTEgcmF0ZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMmMxLXI1JyxcbiAgICAgICAgICAgIHRleHQ6ICd0byAxLjUlIGJ5IFE0LicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0FjY3VyYXRlIFE0IHJhdGUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZyb250UGFnZUhlYWRsaW5lOiAnTWljcm9sb2FuIERlZmF1bHRzIEVkZ2UgRnJvbSAxLjAlIHRvIDEuNSUgT3ZlciBGb3VyIFF1YXJ0ZXJzJyxcbiAgICBmcm9udFBhZ2VTdWJoZWFkOiAnQSAwLjUtcGVyY2VudGFnZS1wb2ludCByaXNlIHJlcHJlc2VudHMgYSA1MCUgcmVsYXRpdmUgaW5jcmVhc2Ugb24gYSBsb3cgYmFzZS4nLFxuICAgIGZyb250UGFnZUxlYWQ6XG4gICAgICAnQm90aCByZWxhdGl2ZSBhbmQgYWJzb2x1dGUgZmlndXJlcyBtYXR0ZXI6IHdoaWxlIDk4LjUlIG9mIG1pY3JvbG9hbnMgcmVtYWluIGN1cnJlbnQsIGxlbmRlcnMgbm90ZSBkZWZhdWx0cyB0aWNrZWQgdXAgZWFjaCBxdWFydGVyIGZyb20gMS4wJSB0byAxLjUlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3MyLWMyLXNlbWlzJyxcbiAgICBzaGlmdDogMixcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdDQVNFIDIgLyAzJyxcbiAgICB0b3BpYzogJ1NlbWljb25kdWN0b3IgRXhwb3J0IEluZGV4IChKYW5cdTIwMTNNYXkpJyxcbiAgICB1bml0OiAnaWR4JyxcbiAgICByYXdZTWluOiAwLFxuICAgIHJhd1lNYXg6IDE0MCxcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7IGxhYmVsOiAnSmFuJywgdmFsdWU6IDExMiB9LFxuICAgICAgeyBsYWJlbDogJ0ZlYicsIHZhbHVlOiAxMTUgfSxcbiAgICAgIHsgbGFiZWw6ICdNYXInLCB2YWx1ZTogMTA5IH0sXG4gICAgICB7IGxhYmVsOiAnQXByJywgdmFsdWU6IDExOCB9LFxuICAgICAgeyBsYWJlbDogJ01heScsIHZhbHVlOiAxMjAgfSxcbiAgICBdLFxuICAgIGNyYXNoRXZlbnQ6IHtcbiAgICAgIGhlYWRsaW5lOiAnQlJFQUtJTkc6IEVNRVJHRU5DWSBDSElQIFRBUklGRiBTSE9DSyEnLFxuICAgICAgc3ViaGVhZDogJ0p1bmUgZXhwb3J0IGluZGV4IHBsdW5nZXMgZnJvbSAxMjAgdG8gODIgXHUyMDE0IHJlLWV2YWx1YXRlIGFjdGl2ZSBicmllZnMhJyxcbiAgICAgIHNob2NrUG9pbnQ6IHsgbGFiZWw6ICdKdW4hJywgdmFsdWU6IDgyLCBpc1Nob2NrOiB0cnVlIH0sXG4gICAgICB0YXJnZXRTaWRlOiAncmlnaHQnLFxuICAgICAgaW5qZWN0ZWRTZWdtZW50OiB7XG4gICAgICAgIGlkOiAnczJjMi1jcmFzaCcsXG4gICAgICAgIHRleHQ6ICdwcm92aW5nIGNoaXAgdHJhZGUgaXMgb2JsaXRlcmF0ZWQgZm9yZXZlcicsXG4gICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdkcm9wcGluZyAzMS43JSBpbiBKdW5lIHRvIDgyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIk9ibGl0ZXJhdGVkIGZvcmV2ZXJcIiBpcyBleHRyZW1lIGxvYWRlZCBwYW5pYyBpbnN0ZWFkIG9mIHJlcG9ydGluZyB0aGUgSnVuZSBkcm9wLicsXG4gICAgICAgIGlzQ3Jhc2hJbmplY3Rpb246IHRydWUsXG4gICAgICB9LFxuICAgICAgdXBkYXRlZENhcHRpb25GcmFtZWQ6ICdMSVZFIFNIT0NLOiBKdW5lIGRyb3BwZWQgdG8gODIgKC0zMS43JSkhJyxcbiAgICB9LFxuICAgIGJyaWVmczogW1xuICAgICAge1xuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIG91dGxldDogJ1NJTElDT04gRElTUEFUQ0gnLFxuICAgICAgICBzdGFuY2VMYWJlbDogJ0JVTExJU0ggQlJJRUYnLFxuICAgICAgICBhY2NlbnQ6ICdidWxsaXNoJyxcbiAgICAgICAgZnJhbWVkU3RhcnRJZHg6IDIsXG4gICAgICAgIGZyYW1lZEVuZElkeDogNCxcbiAgICAgICAgZnJhbWVkWU1pbjogMTA2LFxuICAgICAgICBmcmFtZWRZTWF4OiAxMjIsXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ1N0YXJ0cyBhdCBNYXJjaCBkaXAgKDEwOSkgd2l0aCBjcm9wcGVkIGF4aXMuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ1N0YXJ0cyBhdCBNYXIgZGlwICsgY3JvcHBlZCBheGlzJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMi1sMScsXG4gICAgICAgICAgICB0ZXh0OiAnQ2hpcCBFeHBvcnRzJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnTmV1dHJhbCBzdWJqZWN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzItbDInLFxuICAgICAgICAgICAgdGV4dDogJ1JvY2tldCAxMCUgSGlnaGVyJyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnZ2FpbiAxMSBwb2ludHMnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdcIlJvY2tldFwiIGlzIGxvYWRlZCBjZWxlYnJhdG9yeSByaGV0b3JpYy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMmMyLWwzJyxcbiAgICAgICAgICAgIHRleHQ6ICdTaW5jZSBNYXJjaCBUcm91Z2gnLFxuICAgICAgICAgICAga2luZDogJ2NoZXJyeV9waWNrZWRfZGF0ZXMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnZnJvbSBKYW4gdGhyb3VnaCBNYXknLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdTdGFydGluZyBhdCBNYXJjaCAoMTA5KSBleGFnZ2VyYXRlcyB0aGUgSmFuXHUyMDEzTWF5IGdhaW4gKDExMlx1MjE5MjEyMCkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzItbDQnLFxuICAgICAgICAgICAgdGV4dDogJ0N1c3RvbXMgZGF0YSByZWFjaGVkIDEyMCBpbiBNYXknLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIE1heSByZWFkaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzItbDUnLFxuICAgICAgICAgICAgdGV4dDogJ3VwIGZyb20gMTEyIGluIEphbnVhcnkuJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnRmFjdHVhbCBKYW4gYmFzZWxpbmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2lkZTogJ3JpZ2h0JyxcbiAgICAgICAgb3V0bGV0OiAnU1VQUExZIENIQUlOIEJFQVInLFxuICAgICAgICBzdGFuY2VMYWJlbDogJ0JFQVJJU0ggQlJJRUYnLFxuICAgICAgICBhY2NlbnQ6ICdiZWFyaXNoJyxcbiAgICAgICAgZnJhbWVkU3RhcnRJZHg6IDEsXG4gICAgICAgIGZyYW1lZEVuZElkeDogMixcbiAgICAgICAgZnJhbWVkWU1pbjogMTA1LFxuICAgICAgICBmcmFtZWRZTWF4OiAxMTcsXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ0lzb2xhdGVzIEZlYlx1MjE5Mk1hciA2LXBvaW50IHB1bGxiYWNrLicsXG4gICAgICAgIGNoYXJ0RGlzdG9ydGlvbkhpbnQ6ICdDaGVycnktUGlja2VkIEZlYlx1MjAxM01hciBzbGljZScsXG4gICAgICAgIGhlYWRsaW5lU2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzItcjEnLFxuICAgICAgICAgICAgdGV4dDogJ0V4cG9ydCBNb21lbnR1bScsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMmMyLXIyJyxcbiAgICAgICAgICAgIHRleHQ6ICdDcmFzaGVzIGluIEZlYlx1MjAxM01hcicsXG4gICAgICAgICAgICBraW5kOiAnY2hlcnJ5X3BpY2tlZF9kYXRlcycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdkaXBwZWQgYnJpZWZseSBpbiBNYXJjaCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0ZvY3VzaW5nIG9ubHkgb24gRmViXHUyMDEzTWFyIGlnbm9yZXMgdGhlIEFwcmlsXHUyMDEzTWF5IHJlYm91bmQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMi1yMycsXG4gICAgICAgICAgICB0ZXh0OiAnV2l0aCBNZXJlIDgtUG9pbnQgR2FpbiBBbGwgU3ByaW5nJyxcbiAgICAgICAgICAgIGtpbmQ6ICdyZWxhdGl2ZV92c19hYnNvbHV0ZScsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdiZWZvcmUgdGhlIEp1bmUgdGFyaWZmIHNob2NrJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnRGlzbWlzc2luZyBhIHN0ZWFkeSA3LjElIGluZGV4IGdhaW4gYXMgXCJtZXJlXCIgdW5kZXJwbGF5cyB0aGUgYmFzZWxpbmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzItcjQnLFxuICAgICAgICAgICAgdGV4dDogJ01hcmNoIGRpcHBlZCB0byAxMDknLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIE1hcmNoIHZhbHVlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzItcjUnLFxuICAgICAgICAgICAgdGV4dDogJ2FmdGVyIDExNSBpbiBGZWJydWFyeS4nLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIEZlYnJ1YXJ5IHZhbHVlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcm9udFBhZ2VIZWFkbGluZTogJ1RhcmlmZiBTaG9jayBDdXRzIENoaXAgRXhwb3J0IEluZGV4IHRvIDgyIEFmdGVyIFN0ZWFkeSAxMTJcdTIwMTMxMjAgU3ByaW5nJyxcbiAgICBmcm9udFBhZ2VTdWJoZWFkOiAnSnVuZSBkcm9wIG9mIDM4IHBvaW50cyByZXZlcnNlcyBmaXZlIG1vbnRocyBvZiBncmFkdWFsIGV4cG9ydCBnYWlucy4nLFxuICAgIGZyb250UGFnZUxlYWQ6XG4gICAgICAnU2VtaWNvbmR1Y3RvciBleHBvcnRzIGNsaW1iZWQgbW9kZXN0bHkgZnJvbSAxMTIgaW4gSmFudWFyeSB0byAxMjAgaW4gTWF5IGJlZm9yZSBlbWVyZ2VuY3kgdGFyaWZmcyBwdWxsZWQgdGhlIEp1bmUgaW5kZXggZG93biAzMS43JSB0byA4Mi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzMi1jMy1ob3VzaW5nJyxcbiAgICBzaGlmdDogMixcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdDQVNFIDMgLyAzJyxcbiAgICB0b3BpYzogJ1VyYmFuIEhvdXNpbmcgUGVybWl0cyBJc3N1ZWQgKEh1bmRyZWRzKScsXG4gICAgdW5pdDogJ1x1MDBENzEwMCcsXG4gICAgcmF3WU1pbjogMCxcbiAgICByYXdZTWF4OiA0MCxcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7IGxhYmVsOiAnMjAyMScsIHZhbHVlOiAyNCB9LFxuICAgICAgeyBsYWJlbDogJzIwMjInLCB2YWx1ZTogMTYgfSxcbiAgICAgIHsgbGFiZWw6ICcyMDIzJywgdmFsdWU6IDMyIH0sXG4gICAgICB7IGxhYmVsOiAnMjAyNCcsIHZhbHVlOiAyOSB9LFxuICAgICAgeyBsYWJlbDogJzIwMjUnLCB2YWx1ZTogMjggfSxcbiAgICBdLFxuICAgIGJyaWVmczogW1xuICAgICAge1xuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIG91dGxldDogJ1VSQkFOIEJVSUxERVInLFxuICAgICAgICBzdGFuY2VMYWJlbDogJ0JVTExJU0ggQlJJRUYnLFxuICAgICAgICBhY2NlbnQ6ICdidWxsaXNoJyxcbiAgICAgICAgZnJhbWVkU3RhcnRJZHg6IDEsXG4gICAgICAgIGZyYW1lZEVuZElkeDogNCxcbiAgICAgICAgZnJhbWVkWU1pbjogMTQsXG4gICAgICAgIGZyYW1lZFlNYXg6IDM0LFxuICAgICAgICBjaGFydENhcHRpb25GcmFtZWQ6ICdTdGFydHMgYXQgMjAyMiBzbHVtcCAoMTYpIHRvIGNsYWltIGEgNzUlIGJvb20uJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ1N0YXJ0cyBhdCAyMDIyIHRyb3VnaCcsXG4gICAgICAgIGhlYWRsaW5lU2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzMtbDEnLFxuICAgICAgICAgICAgdGV4dDogJ0hvdXNpbmcgUGVybWl0cycsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMmMzLWwyJyxcbiAgICAgICAgICAgIHRleHQ6ICdCb29tIDc1JSBIaWdoZXInLFxuICAgICAgICAgICAga2luZDogJ2xvYWRlZF92ZXJicycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdzdGFuZCAxNi43JSBhYm92ZSAyMDIxJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJCb29tXCIgaXMgbG9hZGVkIGh5cGUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMy1sMycsXG4gICAgICAgICAgICB0ZXh0OiAnU2luY2UgMjAyMiBMb3chJyxcbiAgICAgICAgICAgIGtpbmQ6ICdjaGVycnlfcGlja2VkX2RhdGVzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2Fjcm9zcyAyMDIxXHUyMDEzMjAyNScsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1VzaW5nIHRoZSB1bnVzdWFsIDIwMjIgdHJvdWdoICgxNikgaW5mbGF0ZXMgdGhlIDUteWVhciB0cmVuZCAoMjRcdTIxOTIyOCkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzMtbDQnLFxuICAgICAgICAgICAgdGV4dDogJ0NpdHkgcGxhbm5lcnMgbG9nZ2VkIDIsODAwIHBlcm1pdHMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIDIwMjUgY291bnQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMy1sNScsXG4gICAgICAgICAgICB0ZXh0OiAnYWNyb3NzIG1ldHJvIGRpc3RyaWN0cyBpbiAyMDI1LicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgY29udGV4dC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBzaWRlOiAncmlnaHQnLFxuICAgICAgICBvdXRsZXQ6ICdSRU5URVJTIENIUk9OSUNMRScsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnQkVBUklTSCBCUklFRicsXG4gICAgICAgIGFjY2VudDogJ2JlYXJpc2gnLFxuICAgICAgICBmcmFtZWRTdGFydElkeDogMixcbiAgICAgICAgZnJhbWVkRW5kSWR4OiA0LFxuICAgICAgICBmcmFtZWRZTWluOiAyNixcbiAgICAgICAgZnJhbWVkWU1heDogMzMsXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ1N0YXJ0cyBhdCAyMDIzIHBlYWsgKDMyKSB3aXRoIGNyb3BwZWQgeS1heGlzLicsXG4gICAgICAgIGNoYXJ0RGlzdG9ydGlvbkhpbnQ6ICdTdGFydHMgYXQgMjAyMyBwZWFrICsgY3JvcHBlZCBheGlzJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczJjMy1yMScsXG4gICAgICAgICAgICB0ZXh0OiAnUGVybWl0IFBpcGVsaW5lIGluJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnTmV1dHJhbCBsZWFkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzMtcjInLFxuICAgICAgICAgICAgdGV4dDogJ0FsYXJtaW5nIEZyZWVmYWxsJyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnZ3JhZHVhbCBwdWxsYmFjaycsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1wiQWxhcm1pbmcgZnJlZWZhbGxcIiBleGFnZ2VyYXRlcyBhIGRyb3AgZnJvbSAzMiB0byAyOC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMmMzLXIzJyxcbiAgICAgICAgICAgIHRleHQ6ICdFdmVyeSBZZWFyIFNpbmNlIDIwMjMnLFxuICAgICAgICAgICAga2luZDogJ2NoZXJyeV9waWNrZWRfZGF0ZXMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnYWZ0ZXIgdGhlIDIwMjMgcGVhayBvZiAzLDIwMCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1N0YXJ0aW5nIGF0IHRoZSAyMDIzIHBlYWsgY29uY2VhbHMgdGhhdCAyMDI1IGlzIHN0aWxsIGFib3ZlIDIwMjEuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MyYzMtcjQnLFxuICAgICAgICAgICAgdGV4dDogJ1Blcm1pdHMgZmVsbCBmcm9tIDMsMjAwIGluIDIwMjMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdBY2N1cmF0ZSAyMDIzIGZpZ3VyZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzMmMzLXI1JyxcbiAgICAgICAgICAgIHRleHQ6ICd0byAyLDgwMCBpbiAyMDI1LicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0FjY3VyYXRlIDIwMjUgZmlndXJlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcm9udFBhZ2VIZWFkbGluZTogJ1VyYmFuIEhvdXNpbmcgUGVybWl0cyBTZXR0bGUgYXQgMiw4MDAsIEFib3ZlIDIwMjEgQmFzZWxpbmUgWWV0IEJlbG93IDIwMjMgUGVhaycsXG4gICAgZnJvbnRQYWdlU3ViaGVhZDogJ0ZpdmUteWVhciBmaWxpbmdzIHNob3cgdm9sYXRpbGl0eSBpbiAyMDIyXHUyMDEzMjAyMyBiZWZvcmUgc3RhYmlsaXppbmcuJyxcbiAgICBmcm9udFBhZ2VMZWFkOlxuICAgICAgJ1ZpZXdlZCBvdmVyIHRoZSBmdWxsIDIwMjFcdTIwMTMyMDI1IHdpbmRvdywgaG91c2luZyBwZXJtaXRzIHJvc2UgZnJvbSAyLDQwMCB0byAyLDgwMCwgbW9kZXJhdGluZyBnZW50bHkgZnJvbSBhIDIwMjMgc3Bpa2Ugb2YgMywyMDAuJyxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFNISUZUIDMgXHUyMDE0IFNFTklPUiBJTlZFU1RJR0FUSVZFIERFU0tcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdzMy1jMS1ldmNoYXJnZXJzJyxcbiAgICBzaGlmdDogMyxcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdDQVNFIDEgLyAzJyxcbiAgICB0b3BpYzogJ0Rpc3RyaWN0IDkgRmFzdC1DaGFyZ2luZyBTdGF0aW9ucyAoUTFcdTIwMTNRNCknLFxuICAgIHVuaXQ6ICdzdGF0aW9ucycsXG4gICAgcmF3WU1pbjogMCxcbiAgICByYXdZTWF4OiAxMixcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7IGxhYmVsOiAnUTEnLCB2YWx1ZTogMyB9LFxuICAgICAgeyBsYWJlbDogJ1EyJywgdmFsdWU6IDMgfSxcbiAgICAgIHsgbGFiZWw6ICdRMycsIHZhbHVlOiA0IH0sXG4gICAgICB7IGxhYmVsOiAnUTQnLCB2YWx1ZTogNSB9LFxuICAgIF0sXG4gICAgYnJpZWZzOiBbXG4gICAgICB7XG4gICAgICAgIHNpZGU6ICdsZWZ0JyxcbiAgICAgICAgb3V0bGV0OiAnVk9MVCBQUk9HUkVTUycsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnQlVMTElTSCBCUklFRicsXG4gICAgICAgIGFjY2VudDogJ2J1bGxpc2gnLFxuICAgICAgICBmcmFtZWRTdGFydElkeDogMCxcbiAgICAgICAgZnJhbWVkRW5kSWR4OiAzLFxuICAgICAgICBmcmFtZWRZTWluOiAyLjYsXG4gICAgICAgIGZyYW1lZFlNYXg6IDUuMyxcbiAgICAgICAgY2hhcnRDYXB0aW9uRnJhbWVkOiAnVHJ1bmNhdGVzIHktYXhpcyB0byAyLjZcdTIwMTM1LjMgdG8gZHJhbWF0aXplICsyIHN0YXRpb25zLicsXG4gICAgICAgIGNoYXJ0RGlzdG9ydGlvbkhpbnQ6ICdUcnVuY2F0ZWQgWS1BeGlzICgyLjZcdTIwMTM1LjMpJyxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMS1sMScsXG4gICAgICAgICAgICB0ZXh0OiAnRGlzdHJpY3QgOSBDaGFyZ2VycycsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MxLWwyJyxcbiAgICAgICAgICAgIHRleHQ6ICdEZXRvbmF0ZSBpbiA2NyUgQm9vbSEnLFxuICAgICAgICAgICAga2luZDogJ3JlbGF0aXZlX3ZzX2Fic29sdXRlJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2dyb3cgZnJvbSAzIHRvIDUgc3RhdGlvbnMnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdBIDY3JSByZWxhdGl2ZSBqdW1wIG1hc2tzIHRoYXQgb25seSAyIHBoeXNpY2FsIHN0YXRpb25zIHdlcmUgYWRkZWQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzEtbDMnLFxuICAgICAgICAgICAgdGV4dDogJ0luc3RhbGxhdGlvbnMnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdOZXV0cmFsIG5vdW4uJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMS1sNCcsXG4gICAgICAgICAgICB0ZXh0OiAnc3VyZ2VkIHJlbGVudGxlc3NseScsXG4gICAgICAgICAgICBraW5kOiAnbG9hZGVkX3ZlcmJzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2luY3JlYXNlZCBieSBvbmUgcGVyIHF1YXJ0ZXInLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdcIlN1cmdlZCByZWxlbnRsZXNzbHlcIiB1c2VzIGRyYW1hdGljIGh5cGUgZm9yIDIgc3RhdGlvbnMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMS1sNScsXG4gICAgICAgICAgICB0ZXh0OiAnZnJvbSAzIHRvIDUgYnkgUTQuJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnQWNjdXJhdGUgcmF3IGNvdW50cy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBzaWRlOiAncmlnaHQnLFxuICAgICAgICBvdXRsZXQ6ICdNT1RPUklTVCBSRUFMSVNUJyxcbiAgICAgICAgc3RhbmNlTGFiZWw6ICdCRUFSSVNIIEJSSUVGJyxcbiAgICAgICAgYWNjZW50OiAnYmVhcmlzaCcsXG4gICAgICAgIGZyYW1lZFN0YXJ0SWR4OiAwLFxuICAgICAgICBmcmFtZWRFbmRJZHg6IDEsXG4gICAgICAgIGZyYW1lZFlNaW46IDAsXG4gICAgICAgIGZyYW1lZFlNYXg6IDEyLFxuICAgICAgICBjaGFydENhcHRpb25GcmFtZWQ6ICdTaG93cyBvbmx5IFExXHUyMDEzUTIgZmxhdGxpbmUsIGhpZGluZyBRM1x1MjAxM1E0IGJ1aWxkcy4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnQ2hlcnJ5LVBpY2tlZCBRMVx1MjAxM1EyIG9ubHknLFxuICAgICAgICBoZWFkbGluZVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MxLXIxJyxcbiAgICAgICAgICAgIHRleHQ6ICdDaGFyZ2VyIFJvbGxvdXQnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdOZXV0cmFsIHN1YmplY3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMS1yMicsXG4gICAgICAgICAgICB0ZXh0OiAnU3RhbGxzIENvbXBsZXRlbHknLFxuICAgICAgICAgICAga2luZDogJ2xvYWRlZF92ZXJicycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdyZW1haW5zIHNtYWxsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJTdGFsbHMgY29tcGxldGVseVwiIGNvbnRyYWRpY3RzIHRoZSBRM1x1MjAxM1E0IGFkZGl0aW9ucy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MxLXIzJyxcbiAgICAgICAgICAgIHRleHQ6ICdUaHJvdWdoIEZpcnN0IEhhbGYgb2YgWWVhcicsXG4gICAgICAgICAgICBraW5kOiAnY2hlcnJ5X3BpY2tlZF9kYXRlcycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdiZWZvcmUgYWRkaW5nIDIgc3RhdGlvbnMgaW4gSDInLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdTdG9wcGluZyBhdCBRMiBoaWRlcyBib3RoIG5ldyBzdGF0aW9ucyBvcGVuZWQgaW4gUTMgYW5kIFE0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgYm9keVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MxLXI0JyxcbiAgICAgICAgICAgIHRleHQ6ICdEcml2ZXJzIHNhdycsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgbGVhZC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MxLXI1JyxcbiAgICAgICAgICAgIHRleHQ6ICdiYXJlbHkgdHdvIHBsdWdzIGFkZGVkJyxcbiAgICAgICAgICAgIGtpbmQ6ICdyZWxhdGl2ZV92c19hYnNvbHV0ZScsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICd0d28gc3RhdGlvbnMgYWRkZWQgKGEgNjclIGV4cGFuc2lvbiknLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdCZWxpdHRsaW5nIGEgNjclIGxvY2FsIG5ldHdvcmsgZXhwYW5zaW9uIGFzIFwiYmFyZWx5IHR3byBwbHVnc1wiIHNwaW5zIHNjYWxlIGRvd253YXJkLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcm9udFBhZ2VIZWFkbGluZTogJ0Rpc3RyaWN0IDkgQWRkcyBUd28gRmFzdC1DaGFyZ2luZyBTdGF0aW9ucywgRXhwYW5kaW5nIE5ldHdvcmsgRnJvbSAzIHRvIDUnLFxuICAgIGZyb250UGFnZVN1YmhlYWQ6ICdTZWNvbmQtaGFsZiBpbnN0YWxsYXRpb25zIGxpZnRlZCB0b3RhbCBjYXBhY2l0eSA2NyUgb2ZmIGEgc21hbGwgMy1zdGF0aW9uIGJhc2UuJyxcbiAgICBmcm9udFBhZ2VMZWFkOlxuICAgICAgJ0FmdGVyIGhvbGRpbmcgc3RlYWR5IGF0IDMgc3RhdGlvbnMgaW4gUTFcdTIwMTNRMiwgRGlzdHJpY3QgOSBvcGVuZWQgb25lIHN0YXRpb24gaW4gUTMgYW5kIG9uZSBpbiBRNCB0byBmaW5pc2ggdGhlIHllYXIgYXQgNS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzMy1jMi1ncmFpbicsXG4gICAgc2hpZnQ6IDMsXG4gICAgY2FzZU51bWJlckxhYmVsOiAnQ0FTRSAyIC8gMycsXG4gICAgdG9waWM6ICdBZ3JpLUZ1dHVyZXMgR3JhaW4gSW5kZXggKFcxXHUyMDEzVzUpJyxcbiAgICB1bml0OiAncHRzJyxcbiAgICByYXdZTWluOiAwLFxuICAgIHJhd1lNYXg6IDE1MCxcbiAgICBkYXRhUG9pbnRzOiBbXG4gICAgICB7IGxhYmVsOiAnVzEnLCB2YWx1ZTogMTAyIH0sXG4gICAgICB7IGxhYmVsOiAnVzInLCB2YWx1ZTogMTA1IH0sXG4gICAgICB7IGxhYmVsOiAnVzMnLCB2YWx1ZTogMTAxIH0sXG4gICAgICB7IGxhYmVsOiAnVzQnLCB2YWx1ZTogMTA3IH0sXG4gICAgICB7IGxhYmVsOiAnVzUnLCB2YWx1ZTogMTA5IH0sXG4gICAgXSxcbiAgICBjcmFzaEV2ZW50OiB7XG4gICAgICBoZWFkbGluZTogJ0JSRUFLSU5HOiBGTEFTSCBEUk9VR0hUICYgUkFJTCBIQUxUIEhJVCBHUkFJTiBGVVRVUkVTIScsXG4gICAgICBzdWJoZWFkOiAnVzYgaW5kZXggZHJvcHMgZnJvbSAxMDkgdG8gNjggaW4gcGFuaWMgc2VsbC1vZmYgXHUyMDE0IGJyaWVmcyB1cGRhdGVkIGxpdmUhJyxcbiAgICAgIHNob2NrUG9pbnQ6IHsgbGFiZWw6ICdXNiEnLCB2YWx1ZTogNjgsIGlzU2hvY2s6IHRydWUgfSxcbiAgICAgIHRhcmdldFNpZGU6ICdsZWZ0JyxcbiAgICAgIGluamVjdGVkU2VnbWVudDoge1xuICAgICAgICBpZDogJ3MzYzItY3Jhc2gnLFxuICAgICAgICB0ZXh0OiAnYnJ1c2hpbmcgb2ZmIFc2IGFzIGEgcm91dGluZSA0MS1wb2ludCBkaXAnLFxuICAgICAgICBraW5kOiAncmVsYXRpdmVfdnNfYWJzb2x1dGUnLFxuICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdmb2xsb3dpbmcgYSBzdGVlcCAzNy42JSBXNiBkcm9wIHRvIDY4JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEb3ducGxheWluZyBhIDM3LjYlIGNyYXNoICgxMDlcdTIxOTI2OCkgYXMgYSBcInJvdXRpbmUgZGlwXCIgaGlkZXMgYSBoaXN0b3JpYyBtYXJrZXQgc2hvY2suJyxcbiAgICAgICAgaXNDcmFzaEluamVjdGlvbjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB1cGRhdGVkQ2FwdGlvbkZyYW1lZDogJ0xJVkUgU0hPQ0s6IFc2IHBsdW5nZWQgdG8gNjggKC0zNy42JSkhJyxcbiAgICB9LFxuICAgIGJyaWVmczogW1xuICAgICAge1xuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIG91dGxldDogJ0hBUlZFU1QgQlVMTCcsXG4gICAgICAgIHN0YW5jZUxhYmVsOiAnQlVMTElTSCBCUklFRicsXG4gICAgICAgIGFjY2VudDogJ2J1bGxpc2gnLFxuICAgICAgICBmcmFtZWRTdGFydElkeDogMixcbiAgICAgICAgZnJhbWVkRW5kSWR4OiA0LFxuICAgICAgICBmcmFtZWRZTWluOiA5OSxcbiAgICAgICAgZnJhbWVkWU1heDogMTExLFxuICAgICAgICBjaGFydENhcHRpb25GcmFtZWQ6ICdTdGFydHMgYXQgVzMgZGlwICgxMDEpIHdpdGggbmFycm93IDk5XHUyMDEzMTExIGF4aXMuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ1czIHN0YXJ0ICsgdHJ1bmNhdGVkIGF4aXMnLFxuICAgICAgICBoZWFkbGluZVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MyLWwxJyxcbiAgICAgICAgICAgIHRleHQ6ICdHcmFpbiBGdXR1cmVzJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnTmV1dHJhbCBzdWJqZWN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzItbDInLFxuICAgICAgICAgICAgdGV4dDogJ1JvYXIgSGlnaGVyJyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnZWRnZSB1cCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1wiUm9hciBoaWdoZXJcIiBpcyBsb2FkZWQgYnVsbGlzaCBmcmFtaW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzItbDMnLFxuICAgICAgICAgICAgdGV4dDogJ1NpbmNlIFdlZWsgMyBCb3R0b20nLFxuICAgICAgICAgICAga2luZDogJ2NoZXJyeV9waWNrZWRfZGF0ZXMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnYWNyb3NzIFdlZWtzIDEgdG8gNScsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1N0YXJ0aW5nIGF0IFczICgxMDEpIGV4YWdnZXJhdGVzIGEgbW9kZXN0IDEwMlx1MjE5MjEwOSBjbGltYi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMi1sNCcsXG4gICAgICAgICAgICB0ZXh0OiAnQ29udHJhY3RzIGNsb3NlZCBhdCAxMDkgaW4gVzUnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdGYWN0dWFsIFc1IGNsb3NlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzItbDUnLFxuICAgICAgICAgICAgdGV4dDogJ2NvbXBhcmVkIHdpdGggMTAyIGluIFcxLicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0ZhY3R1YWwgVzEgYmFzZWxpbmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgc2lkZTogJ3JpZ2h0JyxcbiAgICAgICAgb3V0bGV0OiAnQ09NTU9ESVRZIENSQVNIJyxcbiAgICAgICAgc3RhbmNlTGFiZWw6ICdCRUFSSVNIIEJSSUVGJyxcbiAgICAgICAgYWNjZW50OiAnYmVhcmlzaCcsXG4gICAgICAgIGZyYW1lZFN0YXJ0SWR4OiAxLFxuICAgICAgICBmcmFtZWRFbmRJZHg6IDIsXG4gICAgICAgIGZyYW1lZFlNaW46IDk4LFxuICAgICAgICBmcmFtZWRZTWF4OiAxMDcsXG4gICAgICAgIGNoYXJ0Q2FwdGlvbkZyYW1lZDogJ1pvb21zIGluIHNvbGVseSBvbiBXMlx1MjE5MlczIDQtcG9pbnQgc2xpZGUuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ0NoZXJyeS1QaWNrZWQgVzJcdTIwMTNXMyBzbGlkZScsXG4gICAgICAgIGhlYWRsaW5lU2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzItcjEnLFxuICAgICAgICAgICAgdGV4dDogJ0dyYWluIFByaWNlcycsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MyLXIyJyxcbiAgICAgICAgICAgIHRleHQ6ICdDcmF0ZXIgVmlvbGVudGx5JyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnc2xpcCA0IHBvaW50cycsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ1wiQ3JhdGVyIHZpb2xlbnRseVwiIGRyYW1hdGl6ZXMgYSAzLjglIGRpcC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MyLXIzJyxcbiAgICAgICAgICAgIHRleHQ6ICdCZXR3ZWVuIFcyIGFuZCBXMycsXG4gICAgICAgICAgICBraW5kOiAnY2hlcnJ5X3BpY2tlZF9kYXRlcycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdiZWZvcmUgcmVib3VuZGluZyBpbiBXNFx1MjAxM1c1JyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnU2xpY2luZyBXMlx1MjAxM1czIGhpZGVzIHRoZSBpbW1lZGlhdGUgcmVjb3ZlcnkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBib2R5U2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzItcjQnLFxuICAgICAgICAgICAgdGV4dDogJ0luZGV4IG1vdmVkIGZyb20gMTA1IHRvIDEwMScsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0FjY3VyYXRlIFcyXHUyMTkyVzMgbnVtYmVycy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MyLXI1JyxcbiAgICAgICAgICAgIHRleHQ6ICdkdXJpbmcgbWlkLW1vbnRoIHRyYWRpbmcuJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnTmV1dHJhbCB0aW1lZnJhbWUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZyb250UGFnZUhlYWRsaW5lOiAnUmFpbCAmIERyb3VnaHQgU2hvY2sgUHVsbHMgR3JhaW4gRnV0dXJlcyBEb3duIDM3LjYlIHRvIDY4IGluIFdlZWsgNicsXG4gICAgZnJvbnRQYWdlU3ViaGVhZDogJ0luZGV4IGhhZCB0cmFkZWQgc3RlYWRpbHkgYmV0d2VlbiAxMDEgYW5kIDEwOSBwcmlvciB0byB0aGUgc3VkZGVuIGRpc3J1cHRpb24uJyxcbiAgICBmcm9udFBhZ2VMZWFkOlxuICAgICAgJ0FmdGVyIGZpdmUgY2FsbSB3ZWVrcyBuZWFyIHRoZSAxMDUgbWFyaywgYW4gYWJydXB0IFdlZWsgNiBzdXBwbHkgZGlzcnVwdGlvbiBjdXQgdGhlIEFncmktRnV0dXJlcyBpbmRleCBieSA0MSBwb2ludHMgdG8gNjguJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnczMtYzMtcmlkZXJzaGlwJyxcbiAgICBzaGlmdDogMyxcbiAgICBjYXNlTnVtYmVyTGFiZWw6ICdDQVNFIDMgLyAzJyxcbiAgICB0b3BpYzogJ01ldHJvIFJhaWwgRGFpbHkgUmlkZXJzaGlwIChUaG91c2FuZHMpJyxcbiAgICB1bml0OiAnayByaWRlcnMnLFxuICAgIHJhd1lNaW46IDAsXG4gICAgcmF3WU1heDogMTIwLFxuICAgIGRhdGFQb2ludHM6IFtcbiAgICAgIHsgbGFiZWw6ICdRMScsIHZhbHVlOiA4MiB9LFxuICAgICAgeyBsYWJlbDogJ1EyJywgdmFsdWU6IDg4IH0sXG4gICAgICB7IGxhYmVsOiAnUTMnLCB2YWx1ZTogNzYgfSxcbiAgICAgIHsgbGFiZWw6ICdRNCcsIHZhbHVlOiA4NSB9LFxuICAgICAgeyBsYWJlbDogJ1E1JywgdmFsdWU6IDkwIH0sXG4gICAgXSxcbiAgICBicmllZnM6IFtcbiAgICAgIHtcbiAgICAgICAgc2lkZTogJ2xlZnQnLFxuICAgICAgICBvdXRsZXQ6ICdUUkFOU0lUIFRPREFZJyxcbiAgICAgICAgc3RhbmNlTGFiZWw6ICdCVUxMSVNIIEJSSUVGJyxcbiAgICAgICAgYWNjZW50OiAnYnVsbGlzaCcsXG4gICAgICAgIGZyYW1lZFN0YXJ0SWR4OiAyLFxuICAgICAgICBmcmFtZWRFbmRJZHg6IDQsXG4gICAgICAgIGZyYW1lZFlNaW46IDc0LFxuICAgICAgICBmcmFtZWRZTWF4OiA5MixcbiAgICAgICAgY2hhcnRDYXB0aW9uRnJhbWVkOiAnU3RhcnRzIGF0IFEzIHdpbnRlciBsb3cgKDc2aykgd2l0aCBjcm9wcGVkIGF4aXMuJyxcbiAgICAgICAgY2hhcnREaXN0b3J0aW9uSGludDogJ1N0YXJ0cyBhdCBRMyBkaXAgKyBjcm9wcGVkIGF4aXMnLFxuICAgICAgICBoZWFkbGluZVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MzLWwxJyxcbiAgICAgICAgICAgIHRleHQ6ICdSYWlsIFJpZGVyc2hpcCcsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgc3ViamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MzLWwyJyxcbiAgICAgICAgICAgIHRleHQ6ICdTb2FycyBOZWFybHkgMTguNSUnLFxuICAgICAgICAgICAga2luZDogJ2xvYWRlZF92ZXJicycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdyaXNlcyA5LjglIHNpbmNlIFExJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnXCJTb2Fyc1wiIGFkZHMgcHJvbW90aW9uYWwgc3BpbiBvbiB0b3Agb2YgYSByZWJvdW5kLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzMtbDMnLFxuICAgICAgICAgICAgdGV4dDogJ1NpbmNlIFEzIFNsdW1wIScsXG4gICAgICAgICAgICBraW5kOiAnY2hlcnJ5X3BpY2tlZF9kYXRlcycsXG4gICAgICAgICAgICBuZXV0cmFsUmVwbGFjZW1lbnQ6ICdvdmVyIHRoZSBmdWxsIFExXHUyMDEzUTUgcGVyaW9kJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnTWVhc3VyaW5nIGZyb20gdGhlIFEzIHRyb3VnaCAoNzZrKSBkb3VibGVzIHRoZSBhcHBhcmVudCBncm93dGggdnMuIFExICg4MmspLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgYm9keVNlZ21lbnRzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MzLWw0JyxcbiAgICAgICAgICAgIHRleHQ6ICdEYWlseSBib2FyZGluZ3MgYXZlcmFnZWQgOTBrJyxcbiAgICAgICAgICAgIGtpbmQ6ICduZXV0cmFsJyxcbiAgICAgICAgICAgIGV4cGxhbmF0aW9uOiAnQWNjdXJhdGUgUTUgYXZlcmFnZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdzM2MzLWw1JyxcbiAgICAgICAgICAgIHRleHQ6ICdpbiBRNSBhY3Jvc3MgYWxsIGxpbmVzLicsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ05ldXRyYWwgY29udGV4dC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBzaWRlOiAncmlnaHQnLFxuICAgICAgICBvdXRsZXQ6ICdDT01NVVRFUiBDUklUSUMnLFxuICAgICAgICBzdGFuY2VMYWJlbDogJ0JFQVJJU0ggQlJJRUYnLFxuICAgICAgICBhY2NlbnQ6ICdiZWFyaXNoJyxcbiAgICAgICAgZnJhbWVkU3RhcnRJZHg6IDEsXG4gICAgICAgIGZyYW1lZEVuZElkeDogMyxcbiAgICAgICAgZnJhbWVkWU1pbjogNzIsXG4gICAgICAgIGZyYW1lZFlNYXg6IDkwLFxuICAgICAgICBjaGFydENhcHRpb25GcmFtZWQ6ICdTbGljZXMgUTJcdTIwMTNRNCwgaGlkaW5nIHRoZSBRNSBoaWdoIG9mIDkway4nLFxuICAgICAgICBjaGFydERpc3RvcnRpb25IaW50OiAnQ2hlcnJ5LVBpY2tlZCBRMlx1MjAxM1E0IHdpbmRvdycsXG4gICAgICAgIGhlYWRsaW5lU2VnbWVudHM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzMtcjEnLFxuICAgICAgICAgICAgdGV4dDogJ01ldHJvIFJhaWwnLFxuICAgICAgICAgICAga2luZDogJ25ldXRyYWwnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdOZXV0cmFsIHN1YmplY3QuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMy1yMicsXG4gICAgICAgICAgICB0ZXh0OiAnSGVtb3JyaGFnZXMgQ29tbXV0ZXJzJyxcbiAgICAgICAgICAgIGtpbmQ6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnZXhwZXJpZW5jZWQgYSBRMyBkaXAnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdcIkhlbW9ycmhhZ2VzXCIgaXMgc2V2ZXJlIGFsYXJtaXN0IGZyYW1pbmcuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMy1yMycsXG4gICAgICAgICAgICB0ZXh0OiAnQWNyb3NzIFEyXHUyMDEzUTQgV2luZG93JyxcbiAgICAgICAgICAgIGtpbmQ6ICdjaGVycnlfcGlja2VkX2RhdGVzJyxcbiAgICAgICAgICAgIG5ldXRyYWxSZXBsYWNlbWVudDogJ2JlZm9yZSByZWFjaGluZyA5MGsgaW4gUTUnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdFbmRpbmcgYXQgUTQgb21pdHMgdGhlIFE1IHBlYWsgb2YgOTBrIHJpZGVycy4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGJvZHlTZWdtZW50czogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnczNjMy1yNCcsXG4gICAgICAgICAgICB0ZXh0OiAnQ3JpdGljcyBkaXNtaXNzIHRoZSBmdWxsLXllYXIgZ2FpbiBhcycsXG4gICAgICAgICAgICBraW5kOiAnbmV1dHJhbCcsXG4gICAgICAgICAgICBleHBsYW5hdGlvbjogJ0F0dHJpYnV0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ3MzYzMtcjUnLFxuICAgICAgICAgICAgdGV4dDogJ2EgbWVhc2x5IDgtdW5pdCBjcmF3bCcsXG4gICAgICAgICAgICBraW5kOiAncmVsYXRpdmVfdnNfYWJzb2x1dGUnLFxuICAgICAgICAgICAgbmV1dHJhbFJlcGxhY2VtZW50OiAnOCwwMDAgYWRkaXRpb25hbCBkYWlseSByaWRlcnMnLFxuICAgICAgICAgICAgZXhwbGFuYXRpb246ICdDYWxsaW5nIDgsMDAwIGRhaWx5IGNvbW11dGVycyBhbiBcIjgtdW5pdCBjcmF3bFwiIGNvbmNlYWxzIHRoZSB0aG91c2FuZHMgc2NhbGUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZyb250UGFnZUhlYWRsaW5lOiAnTWV0cm8gUmFpbCBSZWFjaGVzIDkwLDAwMCBEYWlseSBSaWRlcnMsIFVwIDkuOCUgRnJvbSBRMSBCYXNlbGluZScsXG4gICAgZnJvbnRQYWdlU3ViaGVhZDogJ1JpZGVyc2hpcCByZWNvdmVyZWQgZnJvbSBhIFEzIGRpcCBvZiA3NiwwMDAgdG8gYWRkIDgsMDAwIG5ldCBkYWlseSB0cmlwcy4nLFxuICAgIGZyb250UGFnZUxlYWQ6XG4gICAgICAnRnVsbCBmaXZlLXF1YXJ0ZXIgdHJhbnNpdCB0YWxsaWVzIHNob3cgc3RlYWR5IGxvbmctdGVybSBncm93dGggZnJvbSA4MiwwMDAgZGFpbHkgcmlkZXJzIGluIFExIHRvIDkwLDAwMCBpbiBRNSwgd2VhdGhlcmluZyBhIHNpbmdsZS1xdWFydGVyIGRpcCBpbiBRMy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldENhc2VzRm9yU2hpZnQoc2hpZnQ6IG51bWJlcik6IENhc2VEYXRhW10ge1xuICByZXR1cm4gQUxMX0NBU0VTLmZpbHRlcigoYykgPT4gYy5zaGlmdCA9PT0gc2hpZnQpO1xufVxuIiwgImltcG9ydCB0eXBlIHsgQ2FzZURhdGEsIERhdGFQb2ludCwgUG9saWN5QnJpZWYsIFZpZXdNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVzY2FwZUh0bWwodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpXG4gICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbn1cblxuZnVuY3Rpb24gZm9ybWF0VmFsKHZhbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKE1hdGguYWJzKHZhbCkgPj0gMTAwKSByZXR1cm4gU3RyaW5nKE1hdGgucm91bmQodmFsKSk7XG4gIHJldHVybiBOdW1iZXIuaXNJbnRlZ2VyKHZhbCkgPyBTdHJpbmcodmFsKSA6IHZhbC50b0ZpeGVkKDEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyQ29tcGFyaXNvbkNoYXJ0U1ZHKFxuICBjYXNlRGF0YTogQ2FzZURhdGEsXG4gIGJyaWVmOiBQb2xpY3lCcmllZixcbiAgcG9pbnRzOiBEYXRhUG9pbnRbXSxcbiAgdmlld01vZGU6IFZpZXdNb2RlXG4pOiBzdHJpbmcge1xuICBjb25zdCBpc1JhdyA9IHZpZXdNb2RlID09PSAncmF3JztcblxuICBjb25zdCBzdGFydElkeCA9IGlzUmF3ID8gMCA6IE1hdGgubWF4KDAsIE1hdGgubWluKGJyaWVmLmZyYW1lZFN0YXJ0SWR4LCBwb2ludHMubGVuZ3RoIC0gMSkpO1xuICBjb25zdCBlbmRJZHggPSBpc1Jhd1xuICAgID8gcG9pbnRzLmxlbmd0aCAtIDFcbiAgICA6IE1hdGgubWF4KHN0YXJ0SWR4LCBNYXRoLm1pbihicmllZi5mcmFtZWRFbmRJZHgsIHBvaW50cy5sZW5ndGggLSAxKSk7XG5cbiAgLy8gSWYgYSBtYXJrZXQgY3Jhc2ggc2hvY2sgcG9pbnQgd2FzIGFwcGVuZGVkIGF0IHRoZSBlbmQsIGFsd2F5cyBpbmNsdWRlIGl0IHNvIHBsYXllciBzZWVzIHRoZSBzaG9ja1xuICBjb25zdCBoYXNTaG9ja0F0RW5kID0gcG9pbnRzLmxlbmd0aCA+IDAgJiYgQm9vbGVhbihwb2ludHNbcG9pbnRzLmxlbmd0aCAtIDFdLmlzU2hvY2spO1xuICBjb25zdCB2aXNpYmxlRW5kSWR4ID0gaGFzU2hvY2tBdEVuZCA/IHBvaW50cy5sZW5ndGggLSAxIDogZW5kSWR4O1xuICBjb25zdCB2aXNpYmxlUG9pbnRzID0gcG9pbnRzLnNsaWNlKHN0YXJ0SWR4LCB2aXNpYmxlRW5kSWR4ICsgMSk7XG5cbiAgbGV0IHlNaW4gPSBpc1JhdyA/IGNhc2VEYXRhLnJhd1lNaW4gOiBicmllZi5mcmFtZWRZTWluO1xuICBsZXQgeU1heCA9IGlzUmF3ID8gY2FzZURhdGEucmF3WU1heCA6IGJyaWVmLmZyYW1lZFlNYXg7XG5cbiAgLy8gRW5zdXJlIHNob2NrIHBvaW50cyBzdGF5IGluc2lkZSBjaGFydCBib3VuZHNcbiAgZm9yIChjb25zdCBwIG9mIHZpc2libGVQb2ludHMpIHtcbiAgICBpZiAocC52YWx1ZSA8IHlNaW4pIHlNaW4gPSBNYXRoLmZsb29yKE1hdGgubWF4KDAsIHAudmFsdWUgKiAwLjg1KSk7XG4gICAgaWYgKHAudmFsdWUgPiB5TWF4KSB5TWF4ID0gTWF0aC5jZWlsKHAudmFsdWUgKiAxLjEpO1xuICB9XG4gIGlmICh5TWF4IDw9IHlNaW4pIHlNYXggPSB5TWluICsgMTtcblxuICBjb25zdCBXID0gNDAwO1xuICBjb25zdCBIID0gMTQ4O1xuICBjb25zdCBwYWRMID0gNDI7XG4gIGNvbnN0IHBhZFIgPSAxNjtcbiAgY29uc3QgcGFkVCA9IDE2O1xuICBjb25zdCBwYWRCID0gMjY7XG4gIGNvbnN0IHBsb3RXID0gVyAtIHBhZEwgLSBwYWRSO1xuICBjb25zdCBwbG90SCA9IEggLSBwYWRUIC0gcGFkQjtcblxuICBjb25zdCB4T2YgPSAoaTogbnVtYmVyKTogbnVtYmVyID0+IHtcbiAgICBpZiAodmlzaWJsZVBvaW50cy5sZW5ndGggPD0gMSkgcmV0dXJuIHBhZEwgKyBwbG90VyAqIDAuNTtcbiAgICByZXR1cm4gcGFkTCArIChpIC8gKHZpc2libGVQb2ludHMubGVuZ3RoIC0gMSkpICogcGxvdFc7XG4gIH07XG4gIGNvbnN0IHlPZiA9ICh2YWw6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgY29uc3QgdCA9ICh2YWwgLSB5TWluKSAvICh5TWF4IC0geU1pbik7XG4gICAgcmV0dXJuIHBhZFQgKyBwbG90SCAqICgxIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdCkpKTtcbiAgfTtcblxuICBjb25zdCBzdHJva2VDb2xvciA9IGlzUmF3XG4gICAgPyAnIzFFM0E1RidcbiAgICA6IGJyaWVmLmFjY2VudCA9PT0gJ2J1bGxpc2gnXG4gICAgICA/ICcjMEY3NjZFJ1xuICAgICAgOiAnI0I5MUMxQyc7XG5cbiAgY29uc3QgZmlsbENvbG9yID0gaXNSYXdcbiAgICA/ICdyZ2JhKDMwLCA1OCwgOTUsIDAuMTEpJ1xuICAgIDogYnJpZWYuYWNjZW50ID09PSAnYnVsbGlzaCdcbiAgICAgID8gJ3JnYmEoMTUsIDExOCwgMTEwLCAwLjE0KSdcbiAgICAgIDogJ3JnYmEoMTg1LCAyOCwgMjgsIDAuMTMpJztcblxuICAvLyBHcmlkbGluZXMgKDQgaG9yaXpvbnRhbCB0aWNrcylcbiAgY29uc3QgdGlja3MgPSA0O1xuICBsZXQgZ3JpZFN2ZyA9ICcnO1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSB0aWNrczsgaSsrKSB7XG4gICAgY29uc3QgdmFsID0geU1pbiArICgoeU1heCAtIHlNaW4pICogaSkgLyB0aWNrcztcbiAgICBjb25zdCB5ID0geU9mKHZhbCk7XG4gICAgZ3JpZFN2ZyArPSBgPGxpbmUgeDE9XCIke3BhZEx9XCIgeTE9XCIke3kudG9GaXhlZCgxKX1cIiB4Mj1cIiR7VyAtIHBhZFJ9XCIgeTI9XCIke3kudG9GaXhlZCgxKX1cIiBzdHJva2U9XCJyZ2JhKDIwLDI0LDI5LDAuMTIpXCIgc3Ryb2tlLWRhc2hhcnJheT1cIiR7aSA9PT0gMCA/ICcnIDogJzMgMyd9XCIgLz5gO1xuICAgIGdyaWRTdmcgKz0gYDx0ZXh0IHg9XCIke3BhZEwgLSA2fVwiIHk9XCIkeyh5ICsgMy41KS50b0ZpeGVkKDEpfVwiIHRleHQtYW5jaG9yPVwiZW5kXCIgZm9udC1mYW1pbHk9XCJTcGFjZU1vbm8sIG1vbm9zcGFjZVwiIGZvbnQtc2l6ZT1cIjkuNVwiIGZpbGw9XCIjNDc1NTY5XCI+JHtmb3JtYXRWYWwodmFsKX08L3RleHQ+YDtcbiAgfVxuXG4gIC8vIEF4aXMgdHJ1bmNhdGlvbiB6aWd6YWcgaW5kaWNhdG9yIGluIGZyYW1lZCBtb2RlIHdoZW4geU1pbiA+IDBcbiAgbGV0IGF4aXNCcmVha1N2ZyA9ICcnO1xuICBpZiAoIWlzUmF3ICYmIHlNaW4gPiBjYXNlRGF0YS5yYXdZTWluKSB7XG4gICAgY29uc3QgYnkgPSBwYWRUICsgcGxvdEggLSA4O1xuICAgIGF4aXNCcmVha1N2ZyA9IGBcbiAgICAgIDxwYXRoIGQ9XCJNICR7cGFkTCAtIDV9ICR7Ynl9IEwgJHtwYWRMICsgNH0gJHtieSAtIDR9IEwgJHtwYWRMIC0gNH0gJHtieSAtIDh9IEwgJHtwYWRMICsgNX0gJHtieSAtIDEyfVwiXG4gICAgICAgICAgICBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNDOTJBMkFcIiBzdHJva2Utd2lkdGg9XCIxLjhcIiAvPlxuICAgIGA7XG4gIH1cblxuICAvLyBQb2x5bGluZSAmIEFyZWEgcGF0aFxuICBjb25zdCBjb29yZHMgPSB2aXNpYmxlUG9pbnRzLm1hcCgocCwgaSkgPT4gKHtcbiAgICB4OiB4T2YoaSksXG4gICAgeTogeU9mKHAudmFsdWUpLFxuICAgIHAsXG4gIH0pKTtcblxuICBjb25zdCBsaW5lUGF0aCA9IGNvb3Jkc1xuICAgIC5tYXAoKGMsIGkpID0+IGAke2kgPT09IDAgPyAnTScgOiAnTCd9ICR7Yy54LnRvRml4ZWQoMSl9ICR7Yy55LnRvRml4ZWQoMSl9YClcbiAgICAuam9pbignICcpO1xuICBjb25zdCBhcmVhUGF0aCA9XG4gICAgY29vcmRzLmxlbmd0aCA+IDBcbiAgICAgID8gYCR7bGluZVBhdGh9IEwgJHtjb29yZHNbY29vcmRzLmxlbmd0aCAtIDFdLngudG9GaXhlZCgxKX0gJHsocGFkVCArIHBsb3RIKS50b0ZpeGVkKDEpfSBMICR7Y29vcmRzWzBdLngudG9GaXhlZCgxKX0gJHsocGFkVCArIHBsb3RIKS50b0ZpeGVkKDEpfSBaYFxuICAgICAgOiAnJztcblxuICAvLyBQb2ludHMgJiBsYWJlbHNcbiAgbGV0IGRvdHNTdmcgPSAnJztcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb29yZHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBjID0gY29vcmRzW2ldO1xuICAgIGNvbnN0IGlzU2hvY2sgPSBCb29sZWFuKGMucC5pc1Nob2NrKTtcbiAgICBjb25zdCBkb3RDb2xvciA9IGlzU2hvY2sgPyAnI0RDMjYyNicgOiBzdHJva2VDb2xvcjtcbiAgICBjb25zdCByID0gaXNTaG9jayA/IDUgOiAzLjY7XG4gICAgZG90c1N2ZyArPSBgPGNpcmNsZSBjeD1cIiR7Yy54LnRvRml4ZWQoMSl9XCIgY3k9XCIke2MueS50b0ZpeGVkKDEpfVwiIHI9XCIke3J9XCIgZmlsbD1cIiR7aXNTaG9jayA/ICcjRkVFMkUyJyA6ICcjRkZGREY4J31cIiBzdHJva2U9XCIke2RvdENvbG9yfVwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIC8+YDtcbiAgICBjb25zdCBsYWJlbFkgPSBjLnkgPCBwYWRUICsgMTggPyBjLnkgKyAxMyA6IGMueSAtIDc7XG4gICAgY29uc3QgbGFiZWxYID0gaSA9PT0gMCA/IGMueCArIDggOiBpID09PSBjb29yZHMubGVuZ3RoIC0gMSA/IGMueCAtIDYgOiBjLng7XG4gICAgZG90c1N2ZyArPSBgPHRleHQgeD1cIiR7bGFiZWxYLnRvRml4ZWQoMSl9XCIgeT1cIiR7bGFiZWxZLnRvRml4ZWQoMSl9XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LWZhbWlseT1cIlNwYWNlTW9ubywgbW9ub3NwYWNlXCIgZm9udC1zaXplPVwiOS41XCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmaWxsPVwiJHtpc1Nob2NrID8gJyNCOTFDMUMnIDogJyMxNDE4MUQnfVwiPiR7Zm9ybWF0VmFsKGMucC52YWx1ZSl9PC90ZXh0PmA7XG4gICAgZG90c1N2ZyArPSBgPHRleHQgeD1cIiR7Yy54LnRvRml4ZWQoMSl9XCIgeT1cIiR7SCAtIDd9XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LWZhbWlseT1cIlNwYWNlTW9ubywgbW9ub3NwYWNlXCIgZm9udC1zaXplPVwiOVwiIGZpbGw9XCIke2lzU2hvY2sgPyAnI0I5MUMxQycgOiAnIzQ3NTU2OSd9XCI+JHtlc2NhcGVIdG1sKGMucC5sYWJlbCl9PC90ZXh0PmA7XG4gIH1cblxuICAvLyBSYXcgYmFzZWxpbmUgYmFkZ2UgdnMgRnJhbWVkIGRpc3RvcnRpb24gYmFkZ2VcbiAgY29uc3QgaXNEYXRlU2xpY2VkID0gYnJpZWYuZnJhbWVkU3RhcnRJZHggPiAwIHx8IGJyaWVmLmZyYW1lZEVuZElkeCA8IHBvaW50cy5sZW5ndGggLSAxO1xuICBjb25zdCBpc0F4aXNUcnVuY2F0ZWQgPSBicmllZi5mcmFtZWRZTWluID4gY2FzZURhdGEucmF3WU1pbiB8fCBicmllZi5mcmFtZWRZTWF4IDwgY2FzZURhdGEucmF3WU1heCAqIDAuNzI7XG4gIGxldCBiYWRnZVRleHQgPSAnJztcbiAgbGV0IGJhZGdlQmcgPSAnJztcbiAgaWYgKGlzUmF3KSB7XG4gICAgYmFkZ2VUZXh0ID0gYFJBVyBCQVNFTElORTogMFx1MjAxMyR7Zm9ybWF0VmFsKHlNYXgpfSAke2Nhc2VEYXRhLnVuaXQudG9VcHBlckNhc2UoKX1gO1xuICAgIGJhZGdlQmcgPSAnIzFFM0E1Ric7XG4gIH0gZWxzZSBpZiAoaXNBeGlzVHJ1bmNhdGVkICYmIGlzRGF0ZVNsaWNlZCkge1xuICAgIGJhZGdlVGV4dCA9IGBGUkFNRUQ6IFpPT01FRCBBWElTICYgU0xJQ0VEIERBVEVTYDtcbiAgICBiYWRnZUJnID0gJyM5MjQwMEUnO1xuICB9IGVsc2UgaWYgKGlzQXhpc1RydW5jYXRlZCkge1xuICAgIGJhZGdlVGV4dCA9IGBGUkFNRUQgWS1BWElTOiAke2Zvcm1hdFZhbCh5TWluKX1cdTIwMTMke2Zvcm1hdFZhbCh5TWF4KX1gO1xuICAgIGJhZGdlQmcgPSBicmllZi5hY2NlbnQgPT09ICdidWxsaXNoJyA/ICcjMEY3NjZFJyA6ICcjOTkxQjFCJztcbiAgfSBlbHNlIGlmIChpc0RhdGVTbGljZWQpIHtcbiAgICBiYWRnZVRleHQgPSBgRlJBTUVEIFJBTkdFOiAke3Zpc2libGVQb2ludHNbMF0/LmxhYmVsID8/ICcnfVx1MjAxMyR7dmlzaWJsZVBvaW50c1t2aXNpYmxlUG9pbnRzLmxlbmd0aCAtIDFdPy5sYWJlbCA/PyAnJ31gO1xuICAgIGJhZGdlQmcgPSAnIzkyNDAwRSc7XG4gIH0gZWxzZSB7XG4gICAgYmFkZ2VUZXh0ID0gYEZSQU1FRCBWSUVXICgke2Nhc2VEYXRhLnVuaXQudG9VcHBlckNhc2UoKX0pYDtcbiAgICBiYWRnZUJnID0gJyMzMzQxNTUnO1xuICB9XG5cbiAgcmV0dXJuIGBcbiAgICA8c3ZnIGNsYXNzPVwiYnJpZWYtY2hhcnQtc3ZnXCIgdmlld0JveD1cIjAgMCAke1d9ICR7SH1cIiByb2xlPVwiaW1nXCIgYXJpYS1sYWJlbD1cIiR7ZXNjYXBlSHRtbChicmllZi5vdXRsZXQpfSBjaGFydFwiPlxuICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiMFwiIHdpZHRoPVwiJHtXfVwiIGhlaWdodD1cIiR7SH1cIiByeD1cIjRcIiBmaWxsPVwiJHtpc1JhdyA/ICcjRjFGNUY5JyA6ICcjRkFGNkVDJ31cIiAvPlxuICAgICAgJHtncmlkU3ZnfVxuICAgICAgPGxpbmUgeDE9XCIke3BhZEx9XCIgeTE9XCIke3BhZFR9XCIgeDI9XCIke3BhZEx9XCIgeTI9XCIke3BhZFQgKyBwbG90SH1cIiBzdHJva2U9XCIjMzM0MTU1XCIgc3Ryb2tlLXdpZHRoPVwiMS4yXCIgLz5cbiAgICAgIDxsaW5lIHgxPVwiJHtwYWRMfVwiIHkxPVwiJHtwYWRUICsgcGxvdEh9XCIgeDI9XCIke1cgLSBwYWRSfVwiIHkyPVwiJHtwYWRUICsgcGxvdEh9XCIgc3Ryb2tlPVwiIzMzNDE1NVwiIHN0cm9rZS13aWR0aD1cIjEuMlwiIC8+XG4gICAgICAke2F4aXNCcmVha1N2Z31cbiAgICAgIDxwYXRoIGQ9XCIke2FyZWFQYXRofVwiIGZpbGw9XCIke2ZpbGxDb2xvcn1cIiAvPlxuICAgICAgPHBhdGggZD1cIiR7bGluZVBhdGh9XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIke3N0cm9rZUNvbG9yfVwiIHN0cm9rZS13aWR0aD1cIjIuNFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIC8+XG4gICAgICAke2RvdHNTdmd9XG4gICAgICA8cmVjdCB4PVwiJHtXIC0gMTk2fVwiIHk9XCI0XCIgd2lkdGg9XCIxODhcIiBoZWlnaHQ9XCIxNVwiIHJ4PVwiM1wiIGZpbGw9XCIke2JhZGdlQmd9XCIgb3BhY2l0eT1cIjAuOTJcIiAvPlxuICAgICAgPHRleHQgeD1cIiR7VyAtIDEwMn1cIiB5PVwiMTQuNVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1mYW1pbHk9XCJTcGFjZU1vbm8sIG1vbm9zcGFjZVwiIGZvbnQtc2l6ZT1cIjguMlwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cIiNGRkZGRkZcIj4ke2VzY2FwZUh0bWwoYmFkZ2VUZXh0KX08L3RleHQ+XG4gICAgPC9zdmc+XG4gIGA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJSYXdCYXNlbGluZVN0cmlwKGNhc2VEYXRhOiBDYXNlRGF0YSwgcG9pbnRzOiBEYXRhUG9pbnRbXSk6IHN0cmluZyB7XG4gIGlmIChwb2ludHMubGVuZ3RoIDwgMikgcmV0dXJuICcnO1xuICBjb25zdCBmaXJzdCA9IHBvaW50c1swXTtcbiAgY29uc3QgbGFzdCA9IHBvaW50c1twb2ludHMubGVuZ3RoIC0gMV07XG4gIGNvbnN0IGRpZmYgPSBsYXN0LnZhbHVlIC0gZmlyc3QudmFsdWU7XG4gIGNvbnN0IHBjdCA9IGZpcnN0LnZhbHVlICE9PSAwID8gKGRpZmYgLyBmaXJzdC52YWx1ZSkgKiAxMDAgOiAwO1xuICBjb25zdCBzaWduID0gZGlmZiA+PSAwID8gJysnIDogJyc7XG4gIHJldHVybiBgXG4gICAgPGRpdiBjbGFzcz1cInJhdy1zdGF0cy1zdHJpcFwiPlxuICAgICAgPHNwYW4+PHN0cm9uZz5SQVcgQkFTRUxJTkU8L3N0cm9uZz4gKCR7ZXNjYXBlSHRtbChmaXJzdC5sYWJlbCl9XHUyMTkyJHtlc2NhcGVIdG1sKGxhc3QubGFiZWwpfSk8L3NwYW4+XG4gICAgICA8c3Bhbj5TVEFSVDogPHN0cm9uZz4ke2Zvcm1hdFZhbChmaXJzdC52YWx1ZSl9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgPHNwYW4+RU5EOiA8c3Ryb25nPiR7Zm9ybWF0VmFsKGxhc3QudmFsdWUpfTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgIDxzcGFuPlx1MDM5NCBBQlM6IDxzdHJvbmc+JHtzaWdufSR7Zm9ybWF0VmFsKGRpZmYpfSAke2VzY2FwZUh0bWwoY2FzZURhdGEudW5pdCl9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgPHNwYW4+XHUwMzk0IFJFTDogPHN0cm9uZz4ke3NpZ259JHtwY3QudG9GaXhlZCgxKX0lPC9zdHJvbmc+PC9zcGFuPlxuICAgIDwvZGl2PlxuICBgO1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBOZXdzcm9vbUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBOZXdzcm9vbUNhbnZhcyB9IGZyb20gJy4vYW1iaWVudCc7XG5pbXBvcnQgeyBBTExfQ0FTRVMsIFNISUZUX0NPTkZJRywgU1BJTl9NRVRBLCBnZXRDYXNlc0ZvclNoaWZ0IH0gZnJvbSAnLi9jYXNlcyc7XG5pbXBvcnQgeyByZW5kZXJDb21wYXJpc29uQ2hhcnRTVkcsIHJlbmRlclJhd0Jhc2VsaW5lU3RyaXAgfSBmcm9tICcuL2NoYXJ0cyc7XG5pbXBvcnQgdHlwZSB7XG4gIEJyaWVmU2VnbWVudCxcbiAgQ2FzZURhdGEsXG4gIERhdGFQb2ludCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBvbGljeUJyaWVmLFxuICBTYXZlUmVjb3JkLFxuICBTY3JlZW5Nb2RlLFxuICBTcGluQ2F0ZWdvcnksXG4gIFZpZXdNb2RlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlUmVjb3JkID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RBY2N1cmFjeTogMCxcbiAgaGlnaGVzdFNoaWZ0Q2xlYXJlZDogMCxcbiAgY2FzZXNQdWJsaXNoZWQ6IDAsXG59O1xuXG5mdW5jdGlvbiBlc2NhcGVIdG1sKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAucmVwbGFjZSgvPC9nLCAnJmx0OycpXG4gICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG59XG5cbmZ1bmN0aW9uIGNvbXB1dGVCeWxpbmUoYWNjdXJhY3k6IG51bWJlciwgc2hpZnQ6IG51bWJlciwgb3V0Y29tZTogJ2NsZWFyZWQnIHwgJ3RpbWVvdXQnKTogc3RyaW5nIHtcbiAgaWYgKG91dGNvbWUgPT09ICd0aW1lb3V0JykgcmV0dXJuICdOSUdIVCBERVNLIENPUFkgRURJVE9SJztcbiAgaWYgKGFjY3VyYWN5ID49IDk1ICYmIHNoaWZ0ID49IDMpIHJldHVybiAnUFVMSVRaRVItVFJBQ0sgREFUQSBFRElUT1InO1xuICBpZiAoYWNjdXJhY3kgPj0gOTApIHJldHVybiAnQ0hJRUYgREFUQS1MSVRFUkFDWSBFRElUT1InO1xuICBpZiAoYWNjdXJhY3kgPj0gNzUpIHJldHVybiAnU0VOSU9SIEZJTkFOQ0lBTCBFRElUT1InO1xuICByZXR1cm4gJ01FVFJPIEZBQ1QtQ0hFQ0sgREVTSyc7XG59XG5cbmNsYXNzIERhdGFTcGluRGV0ZWN0b3JHYW1lIHtcbiAgcHJpdmF0ZSBhdWRpbzogTmV3c3Jvb21BdWRpbztcbiAgcHJpdmF0ZSBiZ0NhbnZhczogTmV3c3Jvb21DYW52YXM7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZVJlY29yZCA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbiAgLy8gU2NyZWVucyAmIFNoaWZ0IFN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzaGlmdCA9IDA7IC8vIDAgPSB0dXRvcmlhbCwgMS4uMyA9IHRpbWVkIHNoaWZ0c1xuICBwcml2YXRlIHNoaWZ0Q2FzZXM6IENhc2VEYXRhW10gPSBbXTtcbiAgcHJpdmF0ZSBjYXNlSW5kZXggPSAwO1xuICBwcml2YXRlIHZpZXdNb2RlOiBWaWV3TW9kZSA9ICdmcmFtZWQnO1xuXG4gIC8vIEFjdGl2ZSBDYXNlIFN0YXRlXG4gIHByaXZhdGUgYWN0aXZlUG9pbnRzOiBEYXRhUG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUJyaWVmczogW1BvbGljeUJyaWVmLCBQb2xpY3lCcmllZl0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmbGFnZ2VkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgcmV2ZWFsZWRCeUJvdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFNlZ21lbnRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3Jhc2hUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjcmFzaEJhbm5lclZpc2libGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjYXNlQ2xlYXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNoaWZ0T3V0Y29tZTogJ25vbmUnIHwgJ2NsZWFyZWQnIHwgJ3RpbWVvdXQnID0gJ25vbmUnO1xuXG4gIC8vIFNjb3JpbmcgJiBUaW1lclxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0b3RhbEF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0RmxhZ3MgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHRpbWVMZWZ0ID0gMDtcbiAgcHJpdmF0ZSBtYXhUaW1lID0gMDtcbiAgcHJpdmF0ZSBib3RDaGFyZ2VzID0gMTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGlja1RzID0gMDtcbiAgcHJpdmF0ZSByYWZJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdEZlZWRiYWNrID0gJyc7XG4gIHByaXZhdGUgbGFzdEZlZWRiYWNrVG9uZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ2JhZCcgfCAnYm90JyA9ICdpbmZvJztcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwOiB0b2dnbGUgcmF3LCAxOiBmbGFnIHNwaW4sIDI6IGNvbXBsZXRlXG4gIHByaXZhdGUgaGFzVG9nZ2xlZFJhd0luVHV0b3JpYWwgPSBmYWxzZTtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlc2tTaGVsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZnJvbnRQYWdlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY3Jhc2hPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaWNrZXJFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBOZXdzcm9vbUF1ZGlvKCk7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rlc2stY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5iZ0NhbnZhcyA9IG5ldyBOZXdzcm9vbUNhbnZhcyhjYW52YXMpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmRlc2tTaGVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXNrLXNoZWxsJykhO1xuICAgIHRoaXMuZnJvbnRQYWdlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcm9udHBhZ2Utb3ZlcmxheScpITtcbiAgICB0aGlzLmNyYXNoT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmFzaC1vdmVybGF5JykhO1xuICAgIHRoaXMucGlja2VyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Bpbi1waWNrZXInKSE7XG4gICAgdGhpcy50b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkaXRvci1mZWVkYmFjaycpITtcblxuICAgIHRoaXMuYmluZFN0YXRpY0V2ZW50cygpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5yZW5kZXJUaXRsZVN0YXRzKCk7XG4gICAgdGhpcy5zdGFydFRpbWVyTG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlUmVjb3JkPj4oJ2RhdGFfc3Bpbl9zYXZlX3YxJywgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyBOdW1iZXIocmF3LmJlc3RTY29yZSkgOiAwLFxuICAgICAgICBiZXN0QWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdEFjY3VyYWN5KSA/IE51bWJlcihyYXcuYmVzdEFjY3VyYWN5KSA6IDAsXG4gICAgICAgIGhpZ2hlc3RTaGlmdENsZWFyZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaGVzdFNoaWZ0Q2xlYXJlZClcbiAgICAgICAgICA/IE51bWJlcihyYXcuaGlnaGVzdFNoaWZ0Q2xlYXJlZClcbiAgICAgICAgICA6IDAsXG4gICAgICAgIGNhc2VzUHVibGlzaGVkOiBOdW1iZXIuaXNGaW5pdGUocmF3LmNhc2VzUHVibGlzaGVkKSA/IE51bWJlcihyYXcuY2FzZXNQdWJsaXNoZWQpIDogMCxcbiAgICAgIH07XG4gICAgfVxuICAgIHRoaXMucmVuZGVyVGl0bGVTdGF0cygpO1xuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgZGF0YV9zcGluX3NhdmVfdjE6IHRoaXMuc2F2ZSB9KSwgeyBpbnRlcnZhbE1zOiAxNTAwMCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgc2F2ZVN0YXRlKCdkYXRhX3NwaW5fc2F2ZV92MScsIHRoaXMuc2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlLCB7IG9uY2U6IHRydWUgfSk7XG5cbiAgICAvLyBUaXRsZSBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC10dXRvcmlhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXInKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgwKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXNoaWZ0MScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXInKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgxKTtcbiAgICB9KTtcblxuICAgIC8vIEhVRCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtdmlldycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlVmlldygpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZhY3QtYm90Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy51c2VGYWN0Q2hlY2tCb3QoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpO1xuICAgICAgaWYgKGJ0bikgYnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU09VTkQ6IE9GRicgOiAnU09VTkQ6IE9OJztcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtY2FzZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWR2YW5jZUNhc2UoKSk7XG5cbiAgICAvLyBDcmFzaCBkaXNtaXNzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kaXNtaXNzLWNyYXNoJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5kaXNtaXNzQ3Jhc2hCYW5uZXIoKTtcbiAgICB9KTtcblxuICAgIC8vIEZyb250IFBhZ2UgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZnAtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXInKTtcbiAgICAgIGlmICh0aGlzLnNoaWZ0T3V0Y29tZSA9PT0gJ3RpbWVvdXQnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zaGlmdCA8IDMpIHtcbiAgICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2hpZnQgKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCgxKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZwLXRpdGxlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdwYXBlcicpO1xuICAgICAgdGhpcy5zaG93VGl0bGUoKTtcbiAgICB9KTtcblxuICAgIC8vIFNwaW4gcGlja2VyIGNhdGVnb3J5IGJ1dHRvbnNcbiAgICB0aGlzLnBpY2tlckVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jYXRlZ29yeV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IGNhdCA9IGJ0bi5kYXRhc2V0LmNhdGVnb3J5IGFzIFNwaW5DYXRlZ29yeTtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRTZWdtZW50SWQgJiYgY2F0KSB7XG4gICAgICAgICAgdGhpcy5zdWJtaXRGbGFnKHRoaXMuc2VsZWN0ZWRTZWdtZW50SWQsIGNhdCwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBpY2tlci1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jbG9zZVBpY2tlcigpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xpY2sgb3V0c2lkZSBjbG9zZXMgcGlja2VyXG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKFxuICAgICAgICB0aGlzLnNlbGVjdGVkU2VnbWVudElkICYmXG4gICAgICAgIHRhcmdldCAmJlxuICAgICAgICAhdGFyZ2V0LmNsb3Nlc3QoJyNzcGluLXBpY2tlcicpICYmXG4gICAgICAgICF0YXJnZXQuY2xvc2VzdCgnLnBocmFzZS1jaGlwJylcbiAgICAgICkge1xuICAgICAgICB0aGlzLmNsb3NlUGlja2VyKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyJyk7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCgwKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mcC1uZXh0Jyk/LmNsaWNrKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUGxheWluZyBzY3JlZW5cbiAgICBpZiAodGhpcy5jcmFzaEJhbm5lclZpc2libGUpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZGlzbWlzc0NyYXNoQmFubmVyKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2FzZUNsZWFyZWQpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlQ2FzZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnVGFiJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy50b2dnbGVWaWV3KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGUua2V5ID09PSAnYicgfHwgZS5rZXkgPT09ICdCJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy51c2VGYWN0Q2hlY2tCb3QoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFNlZ21lbnRJZCkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2xvc2VQaWNrZXIoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICcxJyB8fCBlLmtleSA9PT0gJzInIHx8IGUua2V5ID09PSAnMycpIHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkU2VnbWVudElkKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgY29uc3QgbWFwOiBSZWNvcmQ8c3RyaW5nLCBTcGluQ2F0ZWdvcnk+ID0ge1xuICAgICAgICAgICcxJzogJ3JlbGF0aXZlX3ZzX2Fic29sdXRlJyxcbiAgICAgICAgICAnMic6ICdjaGVycnlfcGlja2VkX2RhdGVzJyxcbiAgICAgICAgICAnMyc6ICdsb2FkZWRfdmVyYnMnLFxuICAgICAgICB9O1xuICAgICAgICBjb25zdCBjaGlwRWwgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihcbiAgICAgICAgICBgLnBocmFzZS1jaGlwW2RhdGEtc2VnLWlkPVwiJHt0aGlzLnNlbGVjdGVkU2VnbWVudElkfVwiXWBcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3QgcmVjdCA9IGNoaXBFbD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIHRoaXMuc3VibWl0RmxhZyhcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkU2VnbWVudElkLFxuICAgICAgICAgIG1hcFtlLmtleV0sXG4gICAgICAgICAgcmVjdCA/IHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUgOiB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSxcbiAgICAgICAgICByZWN0ID8gcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSA6IHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNVxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnYScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY3ljbGVTZWxlY3RlZFBocmFzZShlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgPyAxIDogLTEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3ljbGVTZWxlY3RlZFBocmFzZShkaXI6IDEgfCAtMSk6IHZvaWQge1xuICAgIGNvbnN0IGNoaXBzID0gQXJyYXkuZnJvbShcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcucGhyYXNlLWNoaXA6bm90KC5pcy1mbGFnZ2VkKScpXG4gICAgKTtcbiAgICBpZiAoY2hpcHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgbGV0IGlkeCA9IGNoaXBzLmZpbmRJbmRleCgoYykgPT4gYy5kYXRhc2V0LnNlZ0lkID09PSB0aGlzLnNlbGVjdGVkU2VnbWVudElkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgaWR4ID0gZGlyID4gMCA/IDAgOiBjaGlwcy5sZW5ndGggLSAxO1xuICAgIGVsc2UgaWR4ID0gKGlkeCArIGRpciArIGNoaXBzLmxlbmd0aCkgJSBjaGlwcy5sZW5ndGg7XG4gICAgY29uc3QgY2hvc2VuID0gY2hpcHNbaWR4XTtcbiAgICBjb25zdCBzZWdJZCA9IGNob3Nlbi5kYXRhc2V0LnNlZ0lkO1xuICAgIGlmIChzZWdJZCkge1xuICAgICAgdGhpcy5vcGVuUGlja2VyRm9yU2VnbWVudChzZWdJZCwgY2hvc2VuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmNsb3NlUGlja2VyKCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5kZXNrU2hlbGwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mcm9udFBhZ2VPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY3Jhc2hPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYmdDYW52YXMuc2V0TG93VGltZVVyZ2VuY3koMCk7XG4gICAgdGhpcy5yZW5kZXJUaXRsZVN0YXRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlU3RhdHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1yZWNvcmQtc3RyaXAnKTtcbiAgICBpZiAoIXN0YXRzRWwpIHJldHVybjtcbiAgICBpZiAodGhpcy5zYXZlLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIHN0YXRzRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3Bhbj5CRVNUIFNDT1JFOiA8c3Ryb25nPiR7dGhpcy5zYXZlLmJlc3RTY29yZX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgIDxzcGFuPlx1MjAyMjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+VE9QIEFDQ1VSQUNZOiA8c3Ryb25nPiR7dGhpcy5zYXZlLmJlc3RBY2N1cmFjeX0lPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICA8c3Bhbj5cdTIwMjI8L3NwYW4+XG4gICAgICAgIDxzcGFuPkNBU0VTIFBVQkxJU0hFRDogPHN0cm9uZz4ke3RoaXMuc2F2ZS5jYXNlc1B1Ymxpc2hlZH08L3N0cm9uZz48L3NwYW4+XG4gICAgICBgO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGF0c0VsLmlubmVySFRNTCA9IGA8c3Bhbj5TRU5JT1IgREFUQS1MSVRFUkFDWSBERVNLIFx1MjAyMiBFRElUSU9OIE5PLiA2Mjg8L3NwYW4+YDtcbiAgICB9XG4gICAgY29uc3QgaGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKTtcbiAgICBpZiAoaGludEVsKSB7XG4gICAgICBoaW50RWwudGV4dENvbnRlbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgICA/ICdUYXAgUkFXIERBVEEgdG8gY29tcGFyZSBheGVzIFx1MjAyMiBUYXAgaGlnaGxpZ2h0ZWQgcGhyYXNlcyB0byBzdHJpcCBzcGluJ1xuICAgICAgICA6ICdTUEFDRSAvIFRBQjogUmF3IERhdGEgVmlldyBcdTIwMjIgQ2xpY2sgUGhyYXNlICsgMSAvIDIgLyAzOiBGbGFnIFNwaW4gXHUyMDIyIEI6IEZhY3QtQ2hlY2sgQm90JztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaGlmdChzaGlmdE51bSA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnNoaWZ0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgc2hpZnROdW0pKTtcbiAgICB0aGlzLnNoaWZ0Q2FzZXMgPSBnZXRDYXNlc0ZvclNoaWZ0KHRoaXMuc2hpZnQpO1xuICAgIGlmICh0aGlzLnNoaWZ0Q2FzZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNoaWZ0Q2FzZXMgPSBbQUxMX0NBU0VTWzBdXTtcbiAgICB9XG4gICAgY29uc3QgY2ZnID0gU0hJRlRfQ09ORklHW3RoaXMuc2hpZnRdID8/IFNISUZUX0NPTkZJR1sxXTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY2FzZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuY29ycmVjdEZsYWdzID0gMDtcbiAgICB0aGlzLm1pc3Rha2VzID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5tYXhUaW1lID0gY2ZnLnRpbWVMaW1pdFNlYztcbiAgICB0aGlzLnRpbWVMZWZ0ID0gY2ZnLnRpbWVMaW1pdFNlYztcbiAgICB0aGlzLmJvdENoYXJnZXMgPSBjZmcuYm90Q2hhcmdlcztcbiAgICB0aGlzLnNoaWZ0T3V0Y29tZSA9ICdub25lJztcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5oYXNUb2dnbGVkUmF3SW5UdXRvcmlhbCA9IGZhbHNlO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mcm9udFBhZ2VPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY3Jhc2hPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZGVza1NoZWxsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5sb2FkQ2FzZSgwKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZENhc2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2FzZUluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgYyA9IHRoaXMuY3VycmVudENhc2UoKTtcbiAgICB0aGlzLmFjdGl2ZVBvaW50cyA9IGMuZGF0YVBvaW50cy5tYXAoKHApID0+ICh7IC4uLnAgfSkpO1xuICAgIC8vIERlZXAgY2xvbmUgYnJpZWZzIHNvIGNyYXNoIGluamVjdGlvbnMgbmV2ZXIgbXV0YXRlIG1hc3RlciBkZWZpbml0aW9uc1xuICAgIHRoaXMuYWN0aXZlQnJpZWZzID0gW1xuICAgICAge1xuICAgICAgICAuLi5jLmJyaWVmc1swXSxcbiAgICAgICAgaGVhZGxpbmVTZWdtZW50czogYy5icmllZnNbMF0uaGVhZGxpbmVTZWdtZW50cy5tYXAoKHMpID0+ICh7IC4uLnMgfSkpLFxuICAgICAgICBib2R5U2VnbWVudHM6IGMuYnJpZWZzWzBdLmJvZHlTZWdtZW50cy5tYXAoKHMpID0+ICh7IC4uLnMgfSkpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgLi4uYy5icmllZnNbMV0sXG4gICAgICAgIGhlYWRsaW5lU2VnbWVudHM6IGMuYnJpZWZzWzFdLmhlYWRsaW5lU2VnbWVudHMubWFwKChzKSA9PiAoeyAuLi5zIH0pKSxcbiAgICAgICAgYm9keVNlZ21lbnRzOiBjLmJyaWVmc1sxXS5ib2R5U2VnbWVudHMubWFwKChzKSA9PiAoeyAuLi5zIH0pKSxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIHRoaXMudmlld01vZGUgPSAnZnJhbWVkJztcbiAgICB0aGlzLmZsYWdnZWRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnJldmVhbGVkQnlCb3RJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFNlZ21lbnRJZCA9IG51bGw7XG4gICAgdGhpcy5jcmFzaFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuY3Jhc2hCYW5uZXJWaXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5jYXNlQ2xlYXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2xvc2VQaWNrZXIoKTtcblxuICAgIGlmIChjLmlzVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICdTVEVQIDE6IFRvZ2dsZSBSQVcgREFUQSAoU3BhY2UvVGFiIG9yIHRvcCBidXR0b24pIHRvIGV4cG9zZSBob3cgYm90aCBjaGFydHMgZGlzdG9ydCB0aGUgZXhhY3Qgc2FtZSAyXHUyMTkyMyBkYXRhc2V0LicsXG4gICAgICAgICdpbmZvJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYEluc3BlY3QgYm90aCBicmllZnMgb24gXCIke2MudG9waWN9XCIuIFRvZ2dsZSBSQVcgREFUQSB0byB2ZXJpZnkgYXhlcyAmIGRhdGVzLCB0aGVuIGZsYWcgZXZlcnkgc3BpbiBwaHJhc2UuYCxcbiAgICAgICAgJ2luZm8nXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyV29ya3NwYWNlKCk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRDYXNlKCk6IENhc2VEYXRhIHtcbiAgICByZXR1cm4gdGhpcy5zaGlmdENhc2VzW3RoaXMuY2FzZUluZGV4XSA/PyBBTExfQ0FTRVNbMF07XG4gIH1cblxuICBwcml2YXRlIGdldEFsbFNlZ21lbnRzKCk6IEJyaWVmU2VnbWVudFtdIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQnJpZWZzKSByZXR1cm4gW107XG4gICAgcmV0dXJuIFtcbiAgICAgIC4uLnRoaXMuYWN0aXZlQnJpZWZzWzBdLmhlYWRsaW5lU2VnbWVudHMsXG4gICAgICAuLi50aGlzLmFjdGl2ZUJyaWVmc1swXS5ib2R5U2VnbWVudHMsXG4gICAgICAuLi50aGlzLmFjdGl2ZUJyaWVmc1sxXS5oZWFkbGluZVNlZ21lbnRzLFxuICAgICAgLi4udGhpcy5hY3RpdmVCcmllZnNbMV0uYm9keVNlZ21lbnRzLFxuICAgIF07XG4gIH1cblxuICBwcml2YXRlIGdldFNwaW5TZWdtZW50cygpOiBCcmllZlNlZ21lbnRbXSB7XG4gICAgcmV0dXJuIHRoaXMuZ2V0QWxsU2VnbWVudHMoKS5maWx0ZXIoKHMpID0+IHMua2luZCAhPT0gJ25ldXRyYWwnKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFNlZ21lbnRCeUlkKGlkOiBzdHJpbmcpOiBCcmllZlNlZ21lbnQgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLmdldEFsbFNlZ21lbnRzKCkuZmluZCgocykgPT4gcy5pZCA9PT0gaWQpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVZpZXcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jcmFzaEJhbm5lclZpc2libGUpIHJldHVybjtcbiAgICB0aGlzLnZpZXdNb2RlID0gdGhpcy52aWV3TW9kZSA9PT0gJ2ZyYW1lZCcgPyAncmF3JyA6ICdmcmFtZWQnO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXInLCB0aGlzLnZpZXdNb2RlID09PSAncmF3JyA/IDEuMDggOiAwLjk0KTtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRDYXNlKCkuaXNUdXRvcmlhbCAmJiAhdGhpcy5oYXNUb2dnbGVkUmF3SW5UdXRvcmlhbCAmJiB0aGlzLnZpZXdNb2RlID09PSAncmF3Jykge1xuICAgICAgdGhpcy5oYXNUb2dnbGVkUmF3SW5UdXRvcmlhbCA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAnR1JFQVQhIE5vdGljZSB0aGUgdHJ1ZSAwXHUyMDEzOCBiYXNlbGluZTogYm90aCBicmllZnMgZGVzY3JpYmUgMlx1MjE5MjMgc3RhcnR1cHMuIE5vdyBjbGljayBhbnkgdW5kZXJsaW5lZCBwaHJhc2UgYW5kIHRhZyBpdHMgc3BpbiAoMSwgMiwgb3IgMykhJyxcbiAgICAgICAgJ2dvb2QnXG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcldvcmtzcGFjZSgpO1xuICB9XG5cbiAgcHVibGljIHVzZUZhY3RDaGVja0JvdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNyYXNoQmFubmVyVmlzaWJsZSB8fCB0aGlzLmNhc2VDbGVhcmVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYm90Q2hhcmdlcyA8PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdGYWN0LUNoZWNrIEJvdCBiYXR0ZXJ5IGRlcGxldGVkIGZvciB0aGlzIHNoaWZ0LicsICdiYWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB1bmZsYWdnZWQgPSB0aGlzLmdldFNwaW5TZWdtZW50cygpLmZpbHRlcigocykgPT4gIXRoaXMuZmxhZ2dlZElkcy5oYXMocy5pZCkpO1xuICAgIGlmICh1bmZsYWdnZWQubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICB0aGlzLmJvdENoYXJnZXMtLTtcbiAgICBjb25zdCB0YXJnZXQgPSB1bmZsYWdnZWRbMF07XG4gICAgdGhpcy5yZXZlYWxlZEJ5Qm90SWQgPSB0YXJnZXQuaWQ7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdib3QnKTtcbiAgICB0aGlzLmJnQ2FudmFzLnRyaWdnZXJCb3RTY2FuKCk7XG5cbiAgICBjb25zdCBtZXRhID0gU1BJTl9NRVRBW3RhcmdldC5raW5kIGFzIFNwaW5DYXRlZ29yeV07XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgIGBGQUNULUNIRUNLIEJPVCBMT0NLOiBcIiR7dGFyZ2V0LnRleHR9XCIgXHUyMTkyIEZsYWcgYXMgWyR7bWV0YS5rZXl9XSAke21ldGEubGFiZWx9IWAsXG4gICAgICAnYm90J1xuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlcldvcmtzcGFjZSgpO1xuXG4gICAgLy8gQXV0by1zZWxlY3QgdGhlIHNjYW5uZWQgcGhyYXNlIHNvIHBsYXllciBjYW4gY29uZmlybSB3aXRoIDEgY2xpY2sgb3IgMSBrZXlwcmVzc1xuICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgLnBocmFzZS1jaGlwW2RhdGEtc2VnLWlkPVwiJHt0YXJnZXQuaWR9XCJdYCk7XG4gICAgaWYgKGNoaXApIHtcbiAgICAgIHRoaXMub3BlblBpY2tlckZvclNlZ21lbnQodGFyZ2V0LmlkLCBjaGlwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5QaWNrZXJGb3JTZWdtZW50KHNlZ0lkOiBzdHJpbmcsIGFuY2hvckVsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNhc2VDbGVhcmVkIHx8IHRoaXMuY3Jhc2hCYW5uZXJWaXNpYmxlKSByZXR1cm47XG4gICAgY29uc3Qgc2VnID0gdGhpcy5maW5kU2VnbWVudEJ5SWQoc2VnSWQpO1xuICAgIGlmICghc2VnIHx8IHRoaXMuZmxhZ2dlZElkcy5oYXMoc2VnSWQpKSByZXR1cm47XG5cbiAgICB0aGlzLnNlbGVjdGVkU2VnbWVudElkID0gc2VnSWQ7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnBocmFzZS1jaGlwLmlzLXNlbGVjdGVkJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLXNlbGVjdGVkJyk7XG4gICAgfSk7XG4gICAgYW5jaG9yRWwuY2xhc3NMaXN0LmFkZCgnaXMtc2VsZWN0ZWQnKTtcblxuICAgIGNvbnN0IHBocmFzZVByZXZpZXcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlja2VyLXBocmFzZS1wcmV2aWV3Jyk7XG4gICAgaWYgKHBocmFzZVByZXZpZXcpIHtcbiAgICAgIHBocmFzZVByZXZpZXcudGV4dENvbnRlbnQgPSBgXCIke3NlZy50ZXh0fVwiYDtcbiAgICB9XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1waWNrZXItY2xvc2UnKT8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5waWNrZXJFbC5jbGFzc0xpc3QuYWRkKCdpcy1hY3RpdmUnKTtcbiAgICB0aGlzLnBpY2tlckVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jYXRlZ29yeV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZVBpY2tlcigpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkU2VnbWVudElkID0gbnVsbDtcbiAgICB0aGlzLnBpY2tlckVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWFjdGl2ZScpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGlja2VyLWNsb3NlJyk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGNvbnN0IHBocmFzZVByZXZpZXcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlja2VyLXBocmFzZS1wcmV2aWV3Jyk7XG4gICAgaWYgKHBocmFzZVByZXZpZXcpIHtcbiAgICAgIHBocmFzZVByZXZpZXcudGV4dENvbnRlbnQgPSAnU2VsZWN0IGFueSB1bmRlcmxpbmVkIHBocmFzZSBhYm92ZSc7XG4gICAgfVxuICAgIHRoaXMucGlja2VyRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWNhdGVnb3J5XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcucGhyYXNlLWNoaXAuaXMtc2VsZWN0ZWQnKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgnaXMtc2VsZWN0ZWQnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3VibWl0RmxhZyhzZWdJZDogc3RyaW5nLCBjaG9zZW5DYXRlZ29yeTogU3BpbkNhdGVnb3J5LCBmeFg6IG51bWJlciwgZnhZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzZWcgPSB0aGlzLmZpbmRTZWdtZW50QnlJZChzZWdJZCk7XG4gICAgaWYgKCFzZWcgfHwgdGhpcy5mbGFnZ2VkSWRzLmhhcyhzZWdJZCkpIHJldHVybjtcblxuICAgIHRoaXMudG90YWxBdHRlbXB0cysrO1xuICAgIHRoaXMuY2xvc2VQaWNrZXIoKTtcblxuICAgIGlmIChzZWcua2luZCA9PT0gY2hvc2VuQ2F0ZWdvcnkpIHtcbiAgICAgIC8vIENvcnJlY3Qgc3BpbiBkZXRlY3RlZCFcbiAgICAgIHRoaXMuZmxhZ2dlZElkcy5hZGQoc2VnSWQpO1xuICAgICAgaWYgKHRoaXMucmV2ZWFsZWRCeUJvdElkID09PSBzZWdJZCkgdGhpcy5yZXZlYWxlZEJ5Qm90SWQgPSBudWxsO1xuICAgICAgdGhpcy5jb3JyZWN0RmxhZ3MrKztcbiAgICAgIHRoaXMuc3RyZWFrKys7XG4gICAgICBjb25zdCBnYWluZWQgPSAxNTAgKyBNYXRoLm1pbig0LCB0aGlzLnN0cmVhayAtIDEpICogNTA7XG4gICAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcblxuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0eXBld3JpdGVyJywgMSArIE1hdGgubWluKDAuMjQsICh0aGlzLnN0cmVhayAtIDEpICogMC4wNCkpO1xuICAgICAgdGhpcy5iZ0NhbnZhcy5idXJzdChmeFgsIGZ4WSwgJyMxMEI5ODEnLCAyMCk7XG4gICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDE1KTtcblxuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYFNUUklQUEVEISArJHtnYWluZWR9IHB0cyBcdTIwMTQgJHtzZWcuZXhwbGFuYXRpb259YCxcbiAgICAgICAgJ2dvb2QnXG4gICAgICApO1xuXG4gICAgICAvLyBDaGVjayBmb3IgQnJlYWtpbmcgTWFya2V0IENyYXNoIGluamVjdGlvbiBtaWQtY2FzZSFcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRDYXNlKCk7XG4gICAgICBpZiAoYy5jcmFzaEV2ZW50ICYmICF0aGlzLmNyYXNoVHJpZ2dlcmVkICYmIHRoaXMuZmxhZ2dlZElkcy5zaXplID49IDIpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyTWFya2V0Q3Jhc2goKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2hlY2tDYXNlQ29tcGxldGlvbigpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBJbmNvcnJlY3QgZmxhZyAod3JvbmcgY2F0ZWdvcnkgb3IgbmV1dHJhbCBmYWN0KVxuICAgICAgdGhpcy5taXN0YWtlcysrO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgaWYgKHRoaXMubWF4VGltZSA+IDApIHtcbiAgICAgICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWF4KDEsIHRoaXMudGltZUxlZnQgLSA1KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgIHRoaXMuYmdDYW52YXMuYnVyc3QoZnhYLCBmeFksICcjRUY0NDQ0JywgMTQpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZShbMjAsIDMwLCAyMF0pO1xuXG4gICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYC5waHJhc2UtY2hpcFtkYXRhLXNlZy1pZD1cIiR7c2VnSWR9XCJdYCk7XG4gICAgICBpZiAoY2hpcCkge1xuICAgICAgICBjaGlwLmNsYXNzTGlzdC5yZW1vdmUoJ3NoYWtlLWVycm9yJyk7XG4gICAgICAgIHZvaWQgY2hpcC5vZmZzZXRXaWR0aDtcbiAgICAgICAgY2hpcC5jbGFzc0xpc3QuYWRkKCdzaGFrZS1lcnJvcicpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VnLmtpbmQgPT09ICduZXV0cmFsJykge1xuICAgICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAgIGBSRUQtUEVOIFBFTkFMVFkke3RoaXMubWF4VGltZSA+IDAgPyAnICgtNXMpJyA6ICcnfTogXCIke3NlZy50ZXh0fVwiIGlzIGZhY3R1YWwgcmVwb3J0aW5nLCBub3Qgc3BpbiEgJHtzZWcuZXhwbGFuYXRpb259YCxcbiAgICAgICAgICAnYmFkJ1xuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY2hvc2VuTWV0YSA9IFNQSU5fTUVUQVtjaG9zZW5DYXRlZ29yeV07XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgYE5PVCAke2Nob3Nlbk1ldGEuc2hvcnRMYWJlbC50b1VwcGVyQ2FzZSgpfSR7dGhpcy5tYXhUaW1lID4gMCA/ICcgKC01cyknIDogJyd9OiBSZS1jaGVjayB0aGUgcGhyYXNpbmcgYW5kIFJhdyBEYXRhIHZpZXcgZm9yIFwiJHtzZWcudGV4dH1cIi5gLFxuICAgICAgICAgICdiYWQnXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJXb3Jrc3BhY2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck1hcmtldENyYXNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgZXYgPSBjLmNyYXNoRXZlbnQ7XG4gICAgaWYgKCFldiB8fCAhdGhpcy5hY3RpdmVCcmllZnMpIHJldHVybjtcblxuICAgIHRoaXMuY3Jhc2hUcmlnZ2VyZWQgPSB0cnVlO1xuICAgIHRoaXMuY3Jhc2hCYW5uZXJWaXNpYmxlID0gdHJ1ZTtcblxuICAgIC8vIE11dGF0ZSBhY3RpdmUgZGF0YXNldCAmIHRhcmdldCBicmllZiBkeW5hbWljYWxseVxuICAgIHRoaXMuYWN0aXZlUG9pbnRzLnB1c2goeyAuLi5ldi5zaG9ja1BvaW50IH0pO1xuICAgIGNvbnN0IHRhcmdldEJyaWVmID0gZXYudGFyZ2V0U2lkZSA9PT0gJ2xlZnQnID8gdGhpcy5hY3RpdmVCcmllZnNbMF0gOiB0aGlzLmFjdGl2ZUJyaWVmc1sxXTtcbiAgICB0YXJnZXRCcmllZi5ib2R5U2VnbWVudHMucHVzaCh7IC4uLmV2LmluamVjdGVkU2VnbWVudCB9KTtcbiAgICB0YXJnZXRCcmllZi5jaGFydENhcHRpb25GcmFtZWQgPSBldi51cGRhdGVkQ2FwdGlvbkZyYW1lZDtcblxuICAgIHRoaXMuYXVkaW8ucGxheSgnYWxlcnQnKTtcbiAgICB0aGlzLmJnQ2FudmFzLnRyaWdnZXJDcmFzaEZsYXNoKCk7XG5cbiAgICBjb25zdCBobCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmFzaC1oZWFkbGluZScpO1xuICAgIGNvbnN0IHN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmFzaC1zdWJoZWFkJyk7XG4gICAgaWYgKGhsKSBobC50ZXh0Q29udGVudCA9IGV2LmhlYWRsaW5lO1xuICAgIGlmIChzdWIpIHN1Yi50ZXh0Q29udGVudCA9IGV2LnN1YmhlYWQ7XG4gICAgdGhpcy5jcmFzaE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NDcmFzaEJhbm5lcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3Jhc2hCYW5uZXJWaXNpYmxlKSByZXR1cm47XG4gICAgdGhpcy5jcmFzaEJhbm5lclZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLmNyYXNoT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BhcGVyJyk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICdMSVZFIFVQREFURSBJTkpFQ1RFRCEgUmUtZXZhbHVhdGUgdGhlIHVwZGF0ZWQgY2hhcnQgYW5kIGZsYWcgdGhlIG5ldyBicmVha2luZy1uZXdzIHNwaW4hJyxcbiAgICAgICdiYWQnXG4gICAgKTtcbiAgICB0aGlzLnJlbmRlcldvcmtzcGFjZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0Nhc2VDb21wbGV0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHNwaW5zID0gdGhpcy5nZXRTcGluU2VnbWVudHMoKTtcbiAgICBjb25zdCBhbGxDbGVhcmVkID0gc3BpbnMuZXZlcnkoKHMpID0+IHRoaXMuZmxhZ2dlZElkcy5oYXMocy5pZCkpO1xuICAgIGlmICghYWxsQ2xlYXJlZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5jYXNlQ2xlYXJlZCA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncHVibGlzaCcpO1xuICAgIHRoaXMuYmdDYW52YXMuYnVyc3Qod2luZG93LmlubmVyV2lkdGggKiAwLjUsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMzUsICcjRDk3NzA2JywgMjgpO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuY3VycmVudENhc2UoKTtcbiAgICB0aGlzLnNhdmUuY2FzZXNQdWJsaXNoZWQrKztcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgYENMRUFOIENPUFkgVkVSSUZJRUQhIFwiJHtjLmZyb250UGFnZUhlYWRsaW5lfVwiYCxcbiAgICAgICdnb29kJ1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VDYXNlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYXNlQ2xlYXJlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncGFwZXInKTtcbiAgICBpZiAodGhpcy5jYXNlSW5kZXggKyAxIDwgdGhpcy5zaGlmdENhc2VzLmxlbmd0aCkge1xuICAgICAgdGhpcy5sb2FkQ2FzZSh0aGlzLmNhc2VJbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZpbmlzaFNoaWZ0KCdjbGVhcmVkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTaGlmdChvdXRjb21lOiAnY2xlYXJlZCcgfCAndGltZW91dCcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zaGlmdE91dGNvbWUgPSBvdXRjb21lO1xuICAgIHRoaXMuY2xvc2VQaWNrZXIoKTtcbiAgICB0aGlzLmNyYXNoT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJnQ2FudmFzLnNldExvd1RpbWVVcmdlbmN5KDApO1xuXG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgdGhpcy50b3RhbEF0dGVtcHRzID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHRoaXMuY29ycmVjdEZsYWdzIC8gdGhpcy50b3RhbEF0dGVtcHRzKSAqIDEwMClcbiAgICAgICAgOiAxMDA7XG4gICAgY29uc3QgdGltZUJvbnVzID0gb3V0Y29tZSA9PT0gJ2NsZWFyZWQnICYmIHRoaXMubWF4VGltZSA+IDAgPyBNYXRoLnJvdW5kKHRoaXMudGltZUxlZnQgKiA4KSA6IDA7XG4gICAgdGhpcy5zY29yZSArPSB0aW1lQm9udXM7XG5cbiAgICBpZiAob3V0Y29tZSA9PT0gJ2NsZWFyZWQnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3B1Ymxpc2gnKTtcbiAgICAgIHRoaXMuc2F2ZS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuc2F2ZS5iZXN0QWNjdXJhY3kgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdEFjY3VyYWN5LCBhY2N1cmFjeSk7XG4gICAgICB0aGlzLnNhdmUuaGlnaGVzdFNoaWZ0Q2xlYXJlZCA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoZXN0U2hpZnRDbGVhcmVkLCB0aGlzLnNoaWZ0KTtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuICAgIH1cblxuICAgIGNvbnN0IGZlYXR1cmVkQ2FzZSA9IHRoaXMuc2hpZnRDYXNlc1t0aGlzLmNhc2VJbmRleF0gPz8gdGhpcy5zaGlmdENhc2VzWzBdO1xuICAgIGNvbnN0IGJ5bGluZSA9IGNvbXB1dGVCeWxpbmUoYWNjdXJhY3ksIHRoaXMuc2hpZnQsIG91dGNvbWUpO1xuXG4gICAgY29uc3QgZWRpdGlvblRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcC1lZGl0aW9uLXRhZycpO1xuICAgIGNvbnN0IGhlYWRsaW5lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnAtaGVhZGxpbmUnKTtcbiAgICBjb25zdCBzdWJoZWFkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnAtc3ViaGVhZCcpO1xuICAgIGNvbnN0IGxlYWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcC1sZWFkJyk7XG4gICAgY29uc3QgYnlsaW5lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnAtYnlsaW5lJyk7XG4gICAgY29uc3Qgc3RhdHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcC1zdGF0cycpO1xuICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZwLW5leHQnKTtcbiAgICBjb25zdCBzZWFsSW1nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZwLXNlYWwtaW1nJyk7XG5cbiAgICBpZiAoZWRpdGlvblRhZykge1xuICAgICAgZWRpdGlvblRhZy50ZXh0Q29udGVudCA9XG4gICAgICAgIG91dGNvbWUgPT09ICdjbGVhcmVkJ1xuICAgICAgICAgID8gYFRIRSBEQUlMWSBCQVNFTElORSBcdTIwMjIgJHtTSElGVF9DT05GSUdbdGhpcy5zaGlmdF0/LnRpdGxlID8/ICdTUEVDSUFMIEVESVRJT04nfSBDTEVBUkVEYFxuICAgICAgICAgIDogYERFQURMSU5FIE1JU1NFRCBcdTIwMjIgUFJFU1NFUyBTVE9QUEVEYDtcbiAgICAgIGVkaXRpb25UYWcuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtdGltZW91dCcsIG91dGNvbWUgPT09ICd0aW1lb3V0Jyk7XG4gICAgfVxuICAgIGlmIChoZWFkbGluZUVsKSB7XG4gICAgICBoZWFkbGluZUVsLnRleHRDb250ZW50ID1cbiAgICAgICAgb3V0Y29tZSA9PT0gJ2NsZWFyZWQnXG4gICAgICAgICAgPyBmZWF0dXJlZENhc2UuZnJvbnRQYWdlSGVhZGxpbmVcbiAgICAgICAgICA6ICdVbmNoZWNrZWQgU3BpbiBTbGlwcGVkIFBhc3QgRGVhZGxpbmUgXHUyMDE0IERlc2sgUmVxdWVzdHMgUmUtRWRpdCc7XG4gICAgfVxuICAgIGlmIChzdWJoZWFkRWwpIHtcbiAgICAgIHN1YmhlYWRFbC50ZXh0Q29udGVudCA9XG4gICAgICAgIG91dGNvbWUgPT09ICdjbGVhcmVkJ1xuICAgICAgICAgID8gZmVhdHVyZWRDYXNlLmZyb250UGFnZVN1YmhlYWRcbiAgICAgICAgICA6IGBZb3Ugc3RyaXBwZWQgJHt0aGlzLmNvcnJlY3RGbGFnc30gc3BpbiBjbGFpbXMgYmVmb3JlIHRoZSBjbG9jayByYW4gb3V0LmA7XG4gICAgfVxuICAgIGlmIChsZWFkRWwpIHtcbiAgICAgIGxlYWRFbC50ZXh0Q29udGVudCA9XG4gICAgICAgIG91dGNvbWUgPT09ICdjbGVhcmVkJ1xuICAgICAgICAgID8gZmVhdHVyZWRDYXNlLmZyb250UGFnZUxlYWRcbiAgICAgICAgICA6ICdUb2dnbGUgUmF3IERhdGEgZWFybHkgdG8gc3BvdCB0cnVuY2F0ZWQgeS1heGVzIGFuZCBjaGVycnktcGlja2VkIGRhdGUgcmFuZ2VzIGJlZm9yZSBmbGFnZ2luZyBoZWFkbGluZXMuJztcbiAgICB9XG4gICAgaWYgKGJ5bGluZUVsKSB7XG4gICAgICBieWxpbmVFbC50ZXh0Q29udGVudCA9IGBCWUxJTkU6ICR7YnlsaW5lfWA7XG4gICAgfVxuICAgIGlmIChzdGF0c0VsKSB7XG4gICAgICBzdGF0c0VsLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImZwLXN0YXRcIj48c3Bhbj5TQ09SRTwvc3Bhbj48c3Ryb25nPiR7dGhpcy5zY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZwLXN0YXRcIj48c3Bhbj5BQ0NVUkFDWTwvc3Bhbj48c3Ryb25nPiR7YWNjdXJhY3l9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZnAtc3RhdFwiPjxzcGFuPlNQSU4gU1RSSVBQRUQ8L3NwYW4+PHN0cm9uZz4ke3RoaXMuY29ycmVjdEZsYWdzfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZnAtc3RhdFwiPjxzcGFuPlRJTUUgQk9OVVM8L3NwYW4+PHN0cm9uZz4rJHt0aW1lQm9udXN9PC9zdHJvbmc+PC9kaXY+XG4gICAgICBgO1xuICAgIH1cbiAgICBpZiAobmV4dEJ0bikge1xuICAgICAgaWYgKG91dGNvbWUgPT09ICd0aW1lb3V0Jykge1xuICAgICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gYFJFVFJZIFNISUZUICR7dGhpcy5zaGlmdH1gO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNoaWZ0ID09PSAwKSB7XG4gICAgICAgIG5leHRCdG4udGV4dENvbnRlbnQgPSAnU1RBUlQgU0hJRlQgMSBcdTIxOTInO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNoaWZ0IDwgMykge1xuICAgICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gYE5FWFQ6IFNISUZUICR7dGhpcy5zaGlmdCArIDF9IFx1MjE5MmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gJ1BMQVkgTkVXIFNISUZUIDEgXHUyMTkyJztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHNlYWxJbWcpIHtcbiAgICAgIHNlYWxJbWcuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgb3V0Y29tZSA9PT0gJ3RpbWVvdXQnKTtcbiAgICB9XG5cbiAgICB0aGlzLmRlc2tTaGVsbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmZyb250UGFnZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNldEZlZWRiYWNrKG1zZzogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnZ29vZCcgfCAnYmFkJyB8ICdib3QnKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0RmVlZGJhY2sgPSBtc2c7XG4gICAgdGhpcy5sYXN0RmVlZGJhY2tUb25lID0gdG9uZTtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTmFtZSA9IGBlZGl0b3ItZmVlZGJhY2sgdG9uZS0ke3RvbmV9YDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ya3NwYWNlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVCcmllZnMpIHJldHVybjtcbiAgICBjb25zdCBjID0gdGhpcy5jdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IGNmZyA9IFNISUZUX0NPTkZJR1t0aGlzLnNoaWZ0XSA/PyBTSElGVF9DT05GSUdbMV07XG4gICAgY29uc3Qgc3BpbnMgPSB0aGlzLmdldFNwaW5TZWdtZW50cygpO1xuICAgIGNvbnN0IHJlbWFpbmluZyA9IHNwaW5zLmZpbHRlcigocykgPT4gIXRoaXMuZmxhZ2dlZElkcy5oYXMocy5pZCkpLmxlbmd0aDtcblxuICAgIC8vIFRvcCBIVURcbiAgICBjb25zdCBzaGlmdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGlmdC1sYWJlbCcpO1xuICAgIGNvbnN0IHRvcGljRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcGljJyk7XG4gICAgY29uc3Qgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKTtcbiAgICBjb25zdCBmbGFnc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mbGFncycpO1xuICAgIGNvbnN0IHRpbWVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyJyk7XG4gICAgY29uc3QgYm90QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mYWN0LWJvdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICBjb25zdCB0b2dnbGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvZ2dsZS12aWV3Jyk7XG4gICAgY29uc3QgbmV4dENhc2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FzZS1jbGVhcmVkLWJhcicpO1xuICAgIGNvbnN0IG5leHRDYXNlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWNhc2UnKTtcblxuICAgIGlmIChzaGlmdEJhZGdlKSBzaGlmdEJhZGdlLnRleHRDb250ZW50ID0gYCR7Y2ZnLnRpdGxlfSBcdTIwMjIgJHtjLmNhc2VOdW1iZXJMYWJlbH1gO1xuICAgIGlmICh0b3BpY0VsKSB0b3BpY0VsLnRleHRDb250ZW50ID0gYy50b3BpYztcbiAgICBpZiAoc2NvcmVFbCkgc2NvcmVFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2NvcmV9YDtcbiAgICBpZiAoZmxhZ3NFbCkge1xuICAgICAgZmxhZ3NFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuZmxhZ2dlZElkcy5zaXplfS8ke3NwaW5zLmxlbmd0aH1gO1xuICAgIH1cbiAgICBpZiAodGltZXJFbCkge1xuICAgICAgaWYgKHRoaXMubWF4VGltZSA8PSAwKSB7XG4gICAgICAgIHRpbWVyRWwudGV4dENvbnRlbnQgPSAnVU5USU1FRCc7XG4gICAgICAgIHRpbWVyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaXMtdXJnZW50Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzZWNzID0gTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpO1xuICAgICAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcihzZWNzIC8gNjApO1xuICAgICAgICBjb25zdCByZW0gPSBzZWNzICUgNjA7XG4gICAgICAgIHRpbWVyRWwudGV4dENvbnRlbnQgPSBgJHttaW5zfToke3JlbS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbiAgICAgICAgdGltZXJFbC5jbGFzc0xpc3QudG9nZ2xlKCdpcy11cmdlbnQnLCB0aGlzLnRpbWVMZWZ0IDw9IDI1KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJvdEJ0bikge1xuICAgICAgYm90QnRuLmRpc2FibGVkID0gdGhpcy5ib3RDaGFyZ2VzIDw9IDAgfHwgdGhpcy5jYXNlQ2xlYXJlZDtcbiAgICAgIGNvbnN0IGNoYXJnZVNwYW4gPSBib3RCdG4ucXVlcnlTZWxlY3RvcignLmJvdC1jb3VudCcpO1xuICAgICAgaWYgKGNoYXJnZVNwYW4pIGNoYXJnZVNwYW4udGV4dENvbnRlbnQgPSBgXHUwMEQ3JHt0aGlzLmJvdENoYXJnZXN9YDtcbiAgICB9XG4gICAgaWYgKHRvZ2dsZUJ0bikge1xuICAgICAgY29uc3QgaXNSYXcgPSB0aGlzLnZpZXdNb2RlID09PSAncmF3JztcbiAgICAgIHRvZ2dsZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdpcy1yYXcnLCBpc1Jhdyk7XG4gICAgICB0b2dnbGVCdG4uaW5uZXJIVE1MID0gaXNSYXdcbiAgICAgICAgPyBgPHNwYW4gY2xhc3M9XCJ0b2dnbGUtZG90XCI+PC9zcGFuPiBSQVcgREFUQSBWSUVXIDxrYmQ+U1BBQ0U8L2tiZD5gXG4gICAgICAgIDogYDxzcGFuIGNsYXNzPVwidG9nZ2xlLWRvdFwiPjwvc3Bhbj4gRlJBTUVEIFZJRVcgPGtiZD5TUEFDRTwva2JkPmA7XG4gICAgfVxuXG4gICAgaWYgKG5leHRDYXNlQmFubmVyICYmIG5leHRDYXNlQnRuKSB7XG4gICAgICBuZXh0Q2FzZUJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGhpcy5jYXNlQ2xlYXJlZCk7XG4gICAgICBpZiAodGhpcy5jYXNlQ2xlYXJlZCkge1xuICAgICAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmNhc2VJbmRleCArIDEgPj0gdGhpcy5zaGlmdENhc2VzLmxlbmd0aDtcbiAgICAgICAgbmV4dENhc2VCdG4udGV4dENvbnRlbnQgPSBjLmlzVHV0b3JpYWxcbiAgICAgICAgICA/ICdQVUJMSVNIIFRVVE9SSUFMIFx1MjE5MidcbiAgICAgICAgICA6IGlzTGFzdFxuICAgICAgICAgICAgPyAnUFJJTlQgRlJPTlQgUEFHRSBcdTIxOTInXG4gICAgICAgICAgICA6IGBORVhUIEJSSUVGICgke3RoaXMuY2FzZUluZGV4ICsgMn0vJHt0aGlzLnNoaWZ0Q2FzZXMubGVuZ3RofSkgXHUyMTkyYDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSYXcgYmFzZWxpbmUgYmFyICh2aXNpYmxlIGluIFJhdyBEYXRhIG1vZGUpXG4gICAgY29uc3QgcmF3UmliYm9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jhdy1iYXNlbGluZS1yaWJib24nKTtcbiAgICBpZiAocmF3UmliYm9uKSB7XG4gICAgICBpZiAodGhpcy52aWV3TW9kZSA9PT0gJ3JhdycpIHtcbiAgICAgICAgcmF3UmliYm9uLmlubmVySFRNTCA9IHJlbmRlclJhd0Jhc2VsaW5lU3RyaXAoYywgdGhpcy5hY3RpdmVQb2ludHMpO1xuICAgICAgICByYXdSaWJib24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByYXdSaWJib24uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIExlZnQgJiBSaWdodCBQb2xpY3kgQnJpZWZzXG4gICAgdGhpcy5yZW5kZXJCcmllZlBhbmVsKCdicmllZi1sZWZ0JywgYywgdGhpcy5hY3RpdmVCcmllZnNbMF0pO1xuICAgIHRoaXMucmVuZGVyQnJpZWZQYW5lbCgnYnJpZWYtcmlnaHQnLCBjLCB0aGlzLmFjdGl2ZUJyaWVmc1sxXSk7XG5cbiAgICAvLyBVcGRhdGUgdXJnZW50IGdsb3dcbiAgICBpZiAodGhpcy5tYXhUaW1lID4gMCAmJiB0aGlzLnRpbWVMZWZ0IDw9IDI1ICYmICF0aGlzLmNhc2VDbGVhcmVkKSB7XG4gICAgICB0aGlzLmJnQ2FudmFzLnNldExvd1RpbWVVcmdlbmN5KDEgLSB0aGlzLnRpbWVMZWZ0IC8gMjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJnQ2FudmFzLnNldExvd1RpbWVVcmdlbmN5KDApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmZWVkYmFjayBiYXJcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSB0aGlzLmxhc3RGZWVkYmFjaztcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NOYW1lID0gYGVkaXRvci1mZWVkYmFjayB0b25lLSR7dGhpcy5sYXN0RmVlZGJhY2tUb25lfWA7XG5cbiAgICAvLyBUdXRvcmlhbCBzdGVwIGhpZ2hsaWdodCBvbiBSQVcgdG9nZ2xlIGJ1dHRvblxuICAgIHRvZ2dsZUJ0bj8uY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdwdWxzZS1ndWlkZScsXG4gICAgICBCb29sZWFuKGMuaXNUdXRvcmlhbCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMCAmJiByZW1haW5pbmcgPiAwKVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJyaWVmUGFuZWwoY29udGFpbmVySWQ6IHN0cmluZywgYzogQ2FzZURhdGEsIGJyaWVmOiBQb2xpY3lCcmllZik6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoY29udGFpbmVySWQpO1xuICAgIGlmICghZWwpIHJldHVybjtcblxuICAgIGNvbnN0IGNoYXJ0SHRtbCA9IHJlbmRlckNvbXBhcmlzb25DaGFydFNWRyhjLCBicmllZiwgdGhpcy5hY3RpdmVQb2ludHMsIHRoaXMudmlld01vZGUpO1xuICAgIGNvbnN0IGNhcHRpb24gPVxuICAgICAgdGhpcy52aWV3TW9kZSA9PT0gJ3JhdydcbiAgICAgICAgPyBgVU5TUFVOOiBGdWxsIDBcdTIwMTMke2MucmF3WU1heH0gJHtjLnVuaXR9IGJhc2VsaW5lIFx1MjAyMiBTcG90dGluZzogJHticmllZi5jaGFydERpc3RvcnRpb25IaW50fWBcbiAgICAgICAgOiBicmllZi5jaGFydENhcHRpb25GcmFtZWQ7XG5cbiAgICBjb25zdCByZW5kZXJTZWdzID0gKHNlZ3M6IEJyaWVmU2VnbWVudFtdKSA9PlxuICAgICAgc2Vnc1xuICAgICAgICAubWFwKChzZWcpID0+IHtcbiAgICAgICAgICBjb25zdCBmbGFnZ2VkID0gdGhpcy5mbGFnZ2VkSWRzLmhhcyhzZWcuaWQpO1xuICAgICAgICAgIGNvbnN0IGlzQm90VGFyZ2V0ID0gdGhpcy5yZXZlYWxlZEJ5Qm90SWQgPT09IHNlZy5pZDtcbiAgICAgICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFNlZ21lbnRJZCA9PT0gc2VnLmlkO1xuICAgICAgICAgIGlmIChmbGFnZ2VkICYmIHNlZy5raW5kICE9PSAnbmV1dHJhbCcpIHtcbiAgICAgICAgICAgIGNvbnN0IG1ldGEgPSBTUElOX01FVEFbc2VnLmtpbmRdO1xuICAgICAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cInBocmFzZS1jaGlwIGlzLWZsYWdnZWQgJHttZXRhLmNvbG9yQ2xhc3N9XCIgdGl0bGU9XCIke2VzY2FwZUh0bWwoc2VnLmV4cGxhbmF0aW9uKX1cIj48ZGVsPiR7ZXNjYXBlSHRtbChzZWcudGV4dCl9PC9kZWw+IDxpbnM+JHtlc2NhcGVIdG1sKHNlZy5uZXV0cmFsUmVwbGFjZW1lbnQgPz8gc2VnLnRleHQpfTwvaW5zPjxlbSBjbGFzcz1cImNoaXAtdGFnXCI+JHttZXRhLnNob3J0TGFiZWx9PC9lbT48L3NwYW4+YDtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgY2xhc3NlcyA9IFtcbiAgICAgICAgICAgICdwaHJhc2UtY2hpcCcsXG4gICAgICAgICAgICBpc1NlbGVjdGVkID8gJ2lzLXNlbGVjdGVkJyA6ICcnLFxuICAgICAgICAgICAgaXNCb3RUYXJnZXQgPyAnaXMtYm90LXRhcmdldCcgOiAnJyxcbiAgICAgICAgICAgIHNlZy5pc0NyYXNoSW5qZWN0aW9uID8gJ2lzLWNyYXNoLWNoaXAnIDogJycsXG4gICAgICAgICAgXVxuICAgICAgICAgICAgLmZpbHRlcihCb29sZWFuKVxuICAgICAgICAgICAgLmpvaW4oJyAnKTtcbiAgICAgICAgICByZXR1cm4gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiJHtjbGFzc2VzfVwiIGRhdGEtc2VnLWlkPVwiJHtlc2NhcGVIdG1sKHNlZy5pZCl9XCI+JHtlc2NhcGVIdG1sKHNlZy50ZXh0KX08L2J1dHRvbj5gO1xuICAgICAgICB9KVxuICAgICAgICAuam9pbignICcpO1xuXG4gICAgZWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImJyaWVmLWhlYWRlciBhY2NlbnQtJHticmllZi5hY2NlbnR9XCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiYnJpZWYtb3V0bGV0XCI+JHtlc2NhcGVIdG1sKGJyaWVmLm91dGxldCl9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImJyaWVmLXN0YW5jZVwiPiR7ZXNjYXBlSHRtbChicmllZi5zdGFuY2VMYWJlbCl9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiYnJpZWYtY2hhcnQtd3JhcCAke3RoaXMudmlld01vZGUgPT09ICdyYXcnID8gJ2lzLXJhdycgOiAnJ31cIj5cbiAgICAgICAgJHtjaGFydEh0bWx9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJicmllZi1jaGFydC1jYXB0aW9uXCI+JHtlc2NhcGVIdG1sKGNhcHRpb24pfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiYnJpZWYtY29weVwiPlxuICAgICAgICA8aDMgY2xhc3M9XCJicmllZi1oZWFkbGluZVwiPiR7cmVuZGVyU2VncyhicmllZi5oZWFkbGluZVNlZ21lbnRzKX08L2gzPlxuICAgICAgICA8cCBjbGFzcz1cImJyaWVmLWJvZHlcIj4ke3JlbmRlclNlZ3MoYnJpZWYuYm9keVNlZ21lbnRzKX08L3A+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5waHJhc2UtY2hpcFtkYXRhLXNlZy1pZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IHNlZ0lkID0gYnRuLmRhdGFzZXQuc2VnSWQ7XG4gICAgICAgIGlmIChzZWdJZCkgdGhpcy5vcGVuUGlja2VyRm9yU2VnbWVudChzZWdJZCwgYnRuKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5jcmFzaEJhbm5lclZpc2libGUgfHwgdGhpcy5jYXNlQ2xlYXJlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLm1heFRpbWUgPD0gMCkgcmV0dXJuOyAvLyB1bnRpbWVkIHR1dG9yaWFsXG5cbiAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGR0KTtcbiAgICBjb25zdCB0aW1lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lcicpO1xuICAgIGlmICh0aW1lckVsKSB7XG4gICAgICBjb25zdCBzZWNzID0gTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpO1xuICAgICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3Ioc2VjcyAvIDYwKTtcbiAgICAgIGNvbnN0IHJlbSA9IHNlY3MgJSA2MDtcbiAgICAgIHRpbWVyRWwudGV4dENvbnRlbnQgPSBgJHttaW5zfToke3JlbS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbiAgICAgIHRpbWVyRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtdXJnZW50JywgdGhpcy50aW1lTGVmdCA8PSAyNSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnRpbWVMZWZ0IDw9IDI1KSB7XG4gICAgICB0aGlzLmJnQ2FudmFzLnNldExvd1RpbWVVcmdlbmN5KDEgLSB0aGlzLnRpbWVMZWZ0IC8gMjUpO1xuICAgIH1cbiAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaFNoaWZ0KCd0aW1lb3V0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFRpbWVyTG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWNrID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5sYXN0VGlja1RzKSB0aGlzLmxhc3RUaWNrVHMgPSB0cztcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAodHMgLSB0aGlzLmxhc3RUaWNrVHMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0VGlja1RzID0gdHM7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgdGhpcy50b3RhbEF0dGVtcHRzID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHRoaXMuY29ycmVjdEZsYWdzIC8gdGhpcy50b3RhbEF0dGVtcHRzKSAqIDEwMClcbiAgICAgICAgOiAxMDA7XG4gICAgY29uc3QgdG90YWxTcGluID0gdGhpcy5nZXRTcGluU2VnbWVudHMoKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCkpLFxuICAgICAgdGltZUxlZnQ6IE1hdGgucm91bmQodGhpcy50aW1lTGVmdCAqIDEwKSAvIDEwLFxuICAgICAgbWF4VGltZTogdGhpcy5tYXhUaW1lLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnQsXG4gICAgICBjYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgdG90YWxDYXNlc0luU2hpZnQ6IHRoaXMuc2hpZnRDYXNlcy5sZW5ndGgsXG4gICAgICB2aWV3TW9kZTogdGhpcy52aWV3TW9kZSxcbiAgICAgIGZsYWdnZWRDb3VudDogdGhpcy5mbGFnZ2VkSWRzLnNpemUsXG4gICAgICB0b3RhbFNwaW5Db3VudDogdG90YWxTcGluLFxuICAgICAgbWlzdGFrZXM6IHRoaXMubWlzdGFrZXMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYm90Q2hhcmdlczogdGhpcy5ib3RDaGFyZ2VzLFxuICAgICAgY3Jhc2hBY3RpdmU6IHRoaXMuY3Jhc2hCYW5uZXJWaXNpYmxlLFxuICAgICAgY3Jhc2hUcmlnZ2VyZWQ6IHRoaXMuY3Jhc2hUcmlnZ2VyZWQsXG4gICAgICBjYXNlQ2xlYXJlZDogdGhpcy5jYXNlQ2xlYXJlZCxcbiAgICAgIHNoaWZ0T3V0Y29tZTogdGhpcy5zaGlmdE91dGNvbWUsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2VsZWN0ZWRTZWdtZW50SWQ6IHRoaXMuc2VsZWN0ZWRTZWdtZW50SWQsXG4gICAgICAgIGFjY3VyYWN5LFxuICAgICAgICBieWxpbmU6IGNvbXB1dGVCeWxpbmUoXG4gICAgICAgICAgYWNjdXJhY3ksXG4gICAgICAgICAgdGhpcy5zaGlmdCxcbiAgICAgICAgICB0aGlzLnNoaWZ0T3V0Y29tZSA9PT0gJ3RpbWVvdXQnID8gJ3RpbWVvdXQnIDogJ2NsZWFyZWQnXG4gICAgICAgICksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICAgIHNlbGYuYmdDYW52YXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5iZ0NhbnZhcy5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLmJnQ2FudmFzLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNlbGYuYmdDYW52YXMuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzdGFydFNoaWZ0KHNoaWZ0TnVtID0gMCkge1xuICAgICAgICBzZWxmLnN0YXJ0U2hpZnQoc2hpZnROdW0pO1xuICAgICAgfSxcbiAgICAgIHRvZ2dsZVZpZXcoKSB7XG4gICAgICAgIHNlbGYudG9nZ2xlVmlldygpO1xuICAgICAgfSxcbiAgICAgIHVzZUJvdCgpIHtcbiAgICAgICAgc2VsZi51c2VGYWN0Q2hlY2tCb3QoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBuZXcgRGF0YVNwaW5EZXRlY3RvckdhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7QUFvQkEsV0FBUyw2QkFDUCxNQUNBLFNBQ007QUFDTixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZix3QkFBa0IsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNyQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUErQixHQUFHO0FBQ3BFLFlBQUksTUFBTSxPQUFXLG1CQUFrQixHQUFHLENBQUM7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsc0JBQ2IsTUFDQSxTQUNlO0FBQ2YsUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDbkMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsWUFBTSxRQUFRO0FBQUEsUUFDWixPQUFPLFFBQVEsSUFBK0IsRUFDM0MsT0FBTyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sTUFBTSxNQUFTLEVBQ2pDLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLFVBQVUsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBT08sV0FBUyxpQkFDZCxVQUNBLFVBQTJCLENBQUMsR0FDaEI7QUFDWixVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxjQUFjLENBQUMsaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ3pELGFBQU8sUUFBUSxXQUFXLE9BQU8sV0FBVztBQUMxQyxjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsWUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsZ0JBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFJQSxxQ0FBNkIsTUFBTSxPQUFPO0FBQzFDLGVBQU87QUFBQSxNQUNULEdBQUcsT0FBTztBQUFBLElBQ1o7QUFFQSxRQUFJLFdBQVc7QUFDZixVQUFNLE1BQU0sT0FBTyxXQUFtQjtBQUNwQyxVQUFJLFNBQVU7QUFDZCxVQUFJO0FBQ0YsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLGNBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUFBLE1BQzNDLFNBQVMsT0FBTztBQUNkLGdCQUFRLE1BQU0sd0JBQXdCLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxlQUFlLEVBQUMsUUFBUSxNQUFNLE9BQU07QUFDMUMsVUFBTSxNQUFPLFdBQXFDO0FBQ2xELFVBQU0sTUFBTyxXQUFpQztBQUM5QyxTQUFLO0FBQUEsTUFDSDtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksS0FBSyxvQkFBb0IsU0FBVSxNQUFLLElBQUksa0JBQWtCO0FBQUEsTUFDcEU7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUNBLFNBQUssaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVk7QUFFMUUsVUFBTSxjQUFjLFFBQVEsY0FBYztBQUMxQyxRQUFJLFFBQStDO0FBQ25ELFFBQUksT0FBTyxTQUFTLFdBQVcsS0FBSyxjQUFjLEdBQUc7QUFDbkQsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFNLFdBQVc7QUFDNUMsY0FBUSxZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxTQUFTO0FBQUEsSUFDM0Q7QUFFQSxXQUFPLE1BQU07QUFDWCxpQkFBVztBQUNYLFlBQU0sTUFBTTtBQUNaLFVBQUksVUFBVSxLQUFNLGVBQWMsS0FBSztBQUFBLElBQ3pDO0FBQUEsRUFDRjs7O0FDdk1BLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2xiQSxNQUFNLGVBQXVDO0FBQUEsSUFDM0MsS0FBSztBQUFBLElBQ0wsT0FBTztBQUFBLElBQ1AsWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLElBQ1AsT0FBTztBQUFBLElBQ1AsS0FBSztBQUFBLElBQ0wsU0FBUztBQUFBLEVBQ1g7QUFFTyxNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDakI7QUFBQSxJQUNBLFNBQVM7QUFBQSxJQUNULGlCQUF1QztBQUFBLElBQ3ZDLGFBQWE7QUFBQSxJQUVyQixjQUFjO0FBQ1osV0FBSyxVQUFVLFlBQVk7QUFBQSxRQUN6QixXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxnQkFBZ0I7QUFBQSxRQUNoQixvQkFBb0I7QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssUUFBUSxPQUFPO0FBQ3BCLFVBQUksQ0FBQyxLQUFLLGdCQUFnQjtBQUN4QixhQUFLLGlCQUFpQixLQUFLLFFBQ3hCLEtBQUssWUFBWSxFQUNqQixLQUFLLE1BQU07QUFDVixlQUFLLFNBQVM7QUFDZCxjQUFJLENBQUMsS0FBSyxjQUFjLENBQUMsS0FBSyxRQUFRLFFBQVEsR0FBRztBQUMvQyxpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFFBQVEsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLFVBQ3ZFO0FBQUEsUUFDRixDQUFDLEVBQ0EsTUFBTSxNQUFNO0FBQUEsUUFFYixDQUFDO0FBQUEsTUFDTCxXQUFXLEtBQUssVUFBVSxDQUFDLEtBQUssY0FBYyxDQUFDLEtBQUssUUFBUSxRQUFRLEdBQUc7QUFDckUsYUFBSyxhQUFhO0FBQ2xCLGFBQUssUUFBUSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDdkU7QUFBQSxJQUNGO0FBQUEsSUFFTyxLQUFLLE1BQWUsT0FBTyxHQUFXO0FBQzNDLFVBQUksS0FBSyxRQUFRLFFBQVEsRUFBRztBQUM1QixVQUFJLENBQUMsS0FBSyxRQUFRO0FBQ2hCLGFBQUssa0JBQWtCO0FBQ3ZCO0FBQUEsTUFDRjtBQUNBLFdBQUssUUFBUSxRQUFRLE1BQU07QUFBQSxRQUN6QixRQUFRLFNBQVMsVUFBVSxPQUFPO0FBQUEsUUFDbEM7QUFBQSxRQUNBLFFBQVEsU0FBUyxlQUFlLE9BQU87QUFBQSxNQUN6QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxRQUFRLE9BQU87QUFDcEIsWUFBTSxRQUFRLEtBQUssUUFBUSxXQUFXO0FBQ3RDLFVBQUksQ0FBQyxTQUFTLEtBQUssVUFBVSxDQUFDLEtBQUssWUFBWTtBQUM3QyxhQUFLLGFBQWE7QUFDbEIsYUFBSyxRQUFRLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxNQUN2RTtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssUUFBUSxRQUFRO0FBQUEsSUFDOUI7QUFBQSxFQUNGOzs7QUN2RU8sTUFBTSxpQkFBTixNQUFxQjtBQUFBLElBQ2xCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLFNBQVM7QUFBQSxJQUNULE1BQU07QUFBQSxJQUNOLFNBQWtCLENBQUM7QUFBQSxJQUNuQixlQUFlO0FBQUE7QUFBQSxJQUNmLGFBQWE7QUFBQTtBQUFBLElBQ2IsZUFBZTtBQUFBLElBQ2YsT0FBTztBQUFBLElBQ1AsUUFBdUI7QUFBQSxJQUN2QixTQUFTO0FBQUEsSUFDVCxTQUFTO0FBQUEsSUFFakIsWUFBWSxRQUEyQjtBQUNyQyxXQUFLLFNBQVM7QUFDZCxZQUFNLE1BQU0sT0FBTyxXQUFXLElBQUk7QUFDbEMsVUFBSSxDQUFDLElBQUssT0FBTSxJQUFJLE1BQU0sd0JBQXdCO0FBQ2xELFdBQUssTUFBTTtBQUVYLFdBQUssUUFBUSxJQUFJLE1BQU07QUFDdkIsV0FBSyxNQUFNLFNBQVMsTUFBTTtBQUN4QixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFdBQUssTUFBTSxNQUFNO0FBRWpCLFdBQUssT0FBTztBQUNaLGFBQU8saUJBQWlCLFVBQVUsS0FBSyxZQUFZO0FBQ25ELFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFUSxlQUFlLE1BQVk7QUFDakMsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixXQUFLLE1BQU0sS0FBSyxJQUFJLE9BQU8sb0JBQW9CLEdBQUcsQ0FBQztBQUNuRCxXQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssT0FBTyxVQUFVO0FBQzVDLFdBQUssU0FBUyxLQUFLLElBQUksS0FBSyxPQUFPLFdBQVc7QUFDOUMsV0FBSyxPQUFPLFFBQVEsS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLEdBQUc7QUFDcEQsV0FBSyxPQUFPLFNBQVMsS0FBSyxNQUFNLEtBQUssU0FBUyxLQUFLLEdBQUc7QUFDdEQsV0FBSyxJQUFJLGFBQWEsS0FBSyxLQUFLLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRyxDQUFDO0FBQUEsSUFDdEQ7QUFBQSxJQUVPLFVBQVUsUUFBdUI7QUFDdEMsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLGtCQUFrQixTQUF1QjtBQUM5QyxXQUFLLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsT0FBTyxDQUFDO0FBQUEsSUFDdEQ7QUFBQSxJQUVPLGlCQUF1QjtBQUM1QixXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFTyxNQUFNLEdBQVcsR0FBVyxPQUFlLFFBQVEsSUFBVTtBQUNsRSxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFNLFFBQVMsS0FBSyxLQUFLLElBQUksSUFBSyxTQUFTLEtBQUssT0FBTyxJQUFJLE9BQU87QUFDbEUsY0FBTSxRQUFRLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDbkMsYUFBSyxPQUFPLEtBQUs7QUFBQSxVQUNmO0FBQUEsVUFDQTtBQUFBLFVBQ0EsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsVUFDdEIsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLFFBQVE7QUFBQSxVQUM5QixNQUFNO0FBQUEsVUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQyxNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM1QjtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFDQSxVQUFJLEtBQUssT0FBTyxTQUFTLEtBQUs7QUFDNUIsYUFBSyxPQUFPLE9BQU8sR0FBRyxLQUFLLE9BQU8sU0FBUyxHQUFHO0FBQUEsTUFDaEQ7QUFBQSxJQUNGO0FBQUEsSUFFTyxLQUFLLElBQWtCO0FBQzVCLFdBQUssUUFBUTtBQUNiLFVBQUksS0FBSyxnQkFBZ0IsR0FBRztBQUMxQixhQUFLLGdCQUFnQixLQUFLO0FBQzFCLFlBQUksS0FBSyxlQUFlLE1BQU07QUFDNUIsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLGFBQWEsR0FBRztBQUN2QixhQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxhQUFhLEtBQUssR0FBRztBQUFBLE1BQzFEO0FBQ0EsZUFBUyxJQUFJLEtBQUssT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEQsY0FBTSxJQUFJLEtBQUssT0FBTyxDQUFDO0FBQ3ZCLFVBQUUsUUFBUTtBQUNWLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNLE1BQU07QUFDZCxZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsZUFBSyxPQUFPLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sU0FBZTtBQUNwQixZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBRWYsVUFBSSxVQUFVLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFHeEIsVUFBSSxLQUFLLFlBQVksS0FBSyxNQUFNLGVBQWUsR0FBRztBQUNoRCxjQUFNLEtBQUssS0FBSyxNQUFNO0FBQ3RCLGNBQU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3JDLGNBQU0sS0FBSyxLQUFLO0FBQ2hCLGNBQU0sS0FBSyxLQUFLO0FBQ2hCLGNBQU0sTUFBTSxJQUFJLE1BQU07QUFDdEIsY0FBTSxNQUFNLElBQUksTUFBTTtBQUN0QixZQUFJLFVBQVUsS0FBSyxPQUFPLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxNQUMxQyxPQUFPO0FBQ0wsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDekI7QUFHQSxZQUFNLE9BQU8sSUFBSTtBQUFBLFFBQ2YsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQUEsUUFDakIsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQUEsTUFDbkI7QUFDQSxXQUFLLGFBQWEsR0FBRyx3QkFBd0I7QUFDN0MsV0FBSyxhQUFhLEdBQUcsd0JBQXdCO0FBQzdDLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd2QixVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxJQUFJO0FBQ2xCLGVBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLElBQUk7QUFDL0IsY0FBTSxPQUNKLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxPQUFPLEdBQUcsSUFBSSxLQUN4QyxLQUFLLElBQUksSUFBSSxRQUFRLEtBQUssT0FBTyxHQUFHLElBQUk7QUFDMUMsWUFBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLEdBQUcsUUFBUSxJQUFJO0FBQUEsWUFDbEMsS0FBSSxPQUFPLEdBQUcsUUFBUSxJQUFJO0FBQUEsTUFDakM7QUFDQSxVQUFJLE9BQU87QUFDWCxVQUFJLFFBQVE7QUFHWixVQUFJLEtBQUssZ0JBQWdCLEtBQUssS0FBSyxnQkFBZ0IsR0FBRztBQUNwRCxjQUFNLFFBQVEsS0FBSyxlQUFlO0FBQ2xDLGNBQU0sV0FBVyxJQUFJLHFCQUFxQixHQUFHLFFBQVEsSUFBSSxHQUFHLFFBQVEsRUFBRTtBQUN0RSxpQkFBUyxhQUFhLEdBQUcsdUJBQXVCO0FBQ2hELGlCQUFTLGFBQWEsTUFBTSwwQkFBMEI7QUFDdEQsaUJBQVMsYUFBYSxHQUFHLDBCQUEwQjtBQUNuRCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLEdBQUcsUUFBUSxJQUFJLEdBQUcsRUFBRTtBQUVqQyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLEdBQUcsT0FBTyxHQUFHLEdBQUc7QUFBQSxNQUMvQjtBQUdBLFlBQU0sZUFBZSxLQUFLO0FBQUEsUUFDeEIsS0FBSyxhQUFhO0FBQUEsUUFDbEIsS0FBSyxnQkFBZ0IsT0FBTyxPQUFPLEtBQUssSUFBSSxLQUFLLE9BQU8sR0FBRztBQUFBLE1BQzdEO0FBQ0EsVUFBSSxlQUFlLE1BQU07QUFDdkIsY0FBTSxXQUFXLElBQUk7QUFBQSxVQUNuQixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixLQUFLLElBQUksR0FBRyxDQUFDLElBQUk7QUFBQSxVQUNqQixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixLQUFLLElBQUksR0FBRyxDQUFDLElBQUk7QUFBQSxRQUNuQjtBQUNBLGlCQUFTLGFBQWEsR0FBRyxzQkFBc0I7QUFDL0MsaUJBQVMsYUFBYSxHQUFHLHFCQUFxQixhQUFhLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDeEUsWUFBSSxZQUFZO0FBQ2hCLFlBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDekI7QUFHQSxpQkFBVyxLQUFLLEtBQUssUUFBUTtBQUMzQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsSUFBSSxFQUFFLE9BQU8sRUFBRSxPQUFPO0FBQ2hELFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVksRUFBRTtBQUNsQixZQUFJLFNBQVMsRUFBRSxJQUFJLEVBQUUsT0FBTyxLQUFLLEVBQUUsSUFBSSxFQUFFLE9BQU8sS0FBSyxFQUFFLE1BQU0sRUFBRSxJQUFJO0FBQUEsTUFDckU7QUFDQSxVQUFJLGNBQWM7QUFBQSxJQUNwQjtBQUFBLElBRVEsWUFBa0I7QUFDeEIsWUFBTSxPQUFPLENBQUMsT0FBZTtBQUMzQixZQUFJLENBQUMsS0FBSyxPQUFRLE1BQUssU0FBUztBQUNoQyxjQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE9BQVEsS0FBSyxLQUFLLFVBQVUsR0FBSSxDQUFDO0FBQ3BFLGFBQUssU0FBUztBQUNkLFlBQUksQ0FBQyxLQUFLLFFBQVE7QUFDaEIsZUFBSyxLQUFLLEVBQUU7QUFBQSxRQUNkO0FBQ0EsYUFBSyxPQUFPO0FBQ1osYUFBSyxRQUFRLHNCQUFzQixJQUFJO0FBQUEsTUFDekM7QUFDQSxXQUFLLFFBQVEsc0JBQXNCLElBQUk7QUFBQSxJQUN6QztBQUFBLElBRU8sVUFBZ0I7QUFDckIsVUFBSSxLQUFLLFVBQVUsS0FBTSxzQkFBcUIsS0FBSyxLQUFLO0FBQ3hELGFBQU8sb0JBQW9CLFVBQVUsS0FBSyxZQUFZO0FBQUEsSUFDeEQ7QUFBQSxFQUNGOzs7QUNyT08sTUFBTSxZQUdUO0FBQUEsSUFDRixzQkFBc0I7QUFBQSxNQUNwQixLQUFLO0FBQUEsTUFDTCxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0EscUJBQXFCO0FBQUEsTUFDbkIsS0FBSztBQUFBLE1BQ0wsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBLGNBQWM7QUFBQSxNQUNaLEtBQUs7QUFBQSxNQUNMLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxJQUNSO0FBQUEsRUFDRjtBQUVPLE1BQU0sZUFHVDtBQUFBLElBQ0YsR0FBRztBQUFBLE1BQ0QsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsY0FBYztBQUFBLE1BQ2QsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBLEdBQUc7QUFBQSxNQUNELE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLGNBQWM7QUFBQSxNQUNkLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQSxHQUFHO0FBQUEsTUFDRCxPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0EsR0FBRztBQUFBLE1BQ0QsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsY0FBYztBQUFBLE1BQ2QsWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBRU8sTUFBTSxZQUF3QjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBSW5DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsUUFDVixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxRQUN4QixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxRQUN4QixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxRQUN4QixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxjQUFjO0FBQUEsWUFDWjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixlQUNFO0FBQUEsSUFDSjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxRQUNWLEVBQUUsT0FBTyxRQUFRLE9BQU8sRUFBRTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxRQUFRLE9BQU8sRUFBRTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxRQUFRLE9BQU8sRUFBRTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxRQUFRLE9BQU8sRUFBRTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxRQUFRLE9BQU8sRUFBRTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsZ0JBQWdCO0FBQUEsVUFDaEIsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIscUJBQXFCO0FBQUEsVUFDckIsa0JBQWtCO0FBQUEsWUFDaEI7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxjQUFjO0FBQUEsWUFDWjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsUUFDVixFQUFFLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUMxQixFQUFFLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUMxQixFQUFFLE9BQU8sTUFBTSxPQUFPLEdBQUc7QUFBQSxRQUN6QixFQUFFLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxRQUMxQixFQUFFLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsWUFBWSxFQUFFLE9BQU8sT0FBTyxPQUFPLElBQUksU0FBUyxLQUFLO0FBQUEsUUFDckQsWUFBWTtBQUFBLFFBQ1osaUJBQWlCO0FBQUEsVUFDZixJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixvQkFBb0I7QUFBQSxVQUNwQixhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxRQUNwQjtBQUFBLFFBQ0Esc0JBQXNCO0FBQUEsTUFDeEI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixnQkFBZ0I7QUFBQSxVQUNoQixjQUFjO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixvQkFBb0I7QUFBQSxVQUNwQixxQkFBcUI7QUFBQSxVQUNyQixrQkFBa0I7QUFBQSxZQUNoQjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFVBQ0EsY0FBYztBQUFBLFlBQ1o7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxjQUFjO0FBQUEsWUFDWjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsZUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsUUFDVixFQUFFLE9BQU8sUUFBUSxPQUFPLEdBQUc7QUFBQSxRQUMzQixFQUFFLE9BQU8sUUFBUSxPQUFPLEdBQUc7QUFBQSxRQUMzQixFQUFFLE9BQU8sUUFBUSxPQUFPLEdBQUc7QUFBQSxRQUMzQixFQUFFLE9BQU8sUUFBUSxPQUFPLEdBQUc7QUFBQSxRQUMzQixFQUFFLE9BQU8sUUFBUSxPQUFPLEdBQUc7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxjQUFjO0FBQUEsWUFDWjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsZ0JBQWdCO0FBQUEsVUFDaEIsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIscUJBQXFCO0FBQUEsVUFDckIsa0JBQWtCO0FBQUEsWUFDaEI7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixlQUNFO0FBQUEsSUFDSjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxRQUNWLEVBQUUsT0FBTyxNQUFNLE9BQU8sRUFBSTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsZ0JBQWdCO0FBQUEsVUFDaEIsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIscUJBQXFCO0FBQUEsVUFDckIsa0JBQWtCO0FBQUEsWUFDaEI7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixnQkFBZ0I7QUFBQSxVQUNoQixjQUFjO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixvQkFBb0I7QUFBQSxVQUNwQixxQkFBcUI7QUFBQSxVQUNyQixrQkFBa0I7QUFBQSxZQUNoQjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFVBQ0EsY0FBYztBQUFBLFlBQ1o7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLG1CQUFtQjtBQUFBLE1BQ25CLGtCQUFrQjtBQUFBLE1BQ2xCLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsWUFBWTtBQUFBLFFBQ1YsRUFBRSxPQUFPLE9BQU8sT0FBTyxJQUFJO0FBQUEsUUFDM0IsRUFBRSxPQUFPLE9BQU8sT0FBTyxJQUFJO0FBQUEsUUFDM0IsRUFBRSxPQUFPLE9BQU8sT0FBTyxJQUFJO0FBQUEsUUFDM0IsRUFBRSxPQUFPLE9BQU8sT0FBTyxJQUFJO0FBQUEsUUFDM0IsRUFBRSxPQUFPLE9BQU8sT0FBTyxJQUFJO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFlBQVksRUFBRSxPQUFPLFFBQVEsT0FBTyxJQUFJLFNBQVMsS0FBSztBQUFBLFFBQ3RELFlBQVk7QUFBQSxRQUNaLGlCQUFpQjtBQUFBLFVBQ2YsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sb0JBQW9CO0FBQUEsVUFDcEIsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsUUFDcEI7QUFBQSxRQUNBLHNCQUFzQjtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsZ0JBQWdCO0FBQUEsVUFDaEIsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIscUJBQXFCO0FBQUEsVUFDckIsa0JBQWtCO0FBQUEsWUFDaEI7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixnQkFBZ0I7QUFBQSxVQUNoQixjQUFjO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixvQkFBb0I7QUFBQSxVQUNwQixxQkFBcUI7QUFBQSxVQUNyQixrQkFBa0I7QUFBQSxZQUNoQjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFVBQ0EsY0FBYztBQUFBLFlBQ1o7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLG1CQUFtQjtBQUFBLE1BQ25CLGtCQUFrQjtBQUFBLE1BQ2xCLGVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsWUFBWTtBQUFBLFFBQ1YsRUFBRSxPQUFPLFFBQVEsT0FBTyxHQUFHO0FBQUEsUUFDM0IsRUFBRSxPQUFPLFFBQVEsT0FBTyxHQUFHO0FBQUEsUUFDM0IsRUFBRSxPQUFPLFFBQVEsT0FBTyxHQUFHO0FBQUEsUUFDM0IsRUFBRSxPQUFPLFFBQVEsT0FBTyxHQUFHO0FBQUEsUUFDM0IsRUFBRSxPQUFPLFFBQVEsT0FBTyxHQUFHO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixnQkFBZ0I7QUFBQSxVQUNoQixjQUFjO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixvQkFBb0I7QUFBQSxVQUNwQixxQkFBcUI7QUFBQSxVQUNyQixrQkFBa0I7QUFBQSxZQUNoQjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFVBQ0EsY0FBYztBQUFBLFlBQ1o7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxjQUFjO0FBQUEsWUFDWjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsZUFDRTtBQUFBLElBQ0o7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUtBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsUUFDVixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxRQUN4QixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxRQUN4QixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxRQUN4QixFQUFFLE9BQU8sTUFBTSxPQUFPLEVBQUU7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFVBQ0EsY0FBYztBQUFBLFlBQ1o7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsZ0JBQWdCO0FBQUEsVUFDaEIsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIscUJBQXFCO0FBQUEsVUFDckIsa0JBQWtCO0FBQUEsWUFDaEI7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixlQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxRQUNWLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLFFBQzFCLEVBQUUsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxZQUFZLEVBQUUsT0FBTyxPQUFPLE9BQU8sSUFBSSxTQUFTLEtBQUs7QUFBQSxRQUNyRCxZQUFZO0FBQUEsUUFDWixpQkFBaUI7QUFBQSxVQUNmLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLG9CQUFvQjtBQUFBLFVBQ3BCLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFFBQ3BCO0FBQUEsUUFDQSxzQkFBc0I7QUFBQSxNQUN4QjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFFBQVE7QUFBQSxVQUNSLGdCQUFnQjtBQUFBLFVBQ2hCLGNBQWM7QUFBQSxVQUNkLFlBQVk7QUFBQSxVQUNaLFlBQVk7QUFBQSxVQUNaLG9CQUFvQjtBQUFBLFVBQ3BCLHFCQUFxQjtBQUFBLFVBQ3JCLGtCQUFrQjtBQUFBLFlBQ2hCO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsVUFDQSxjQUFjO0FBQUEsWUFDWjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsZ0JBQWdCO0FBQUEsVUFDaEIsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIscUJBQXFCO0FBQUEsVUFDckIsa0JBQWtCO0FBQUEsWUFDaEI7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixlQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxRQUNWLEVBQUUsT0FBTyxNQUFNLE9BQU8sR0FBRztBQUFBLFFBQ3pCLEVBQUUsT0FBTyxNQUFNLE9BQU8sR0FBRztBQUFBLFFBQ3pCLEVBQUUsT0FBTyxNQUFNLE9BQU8sR0FBRztBQUFBLFFBQ3pCLEVBQUUsT0FBTyxNQUFNLE9BQU8sR0FBRztBQUFBLFFBQ3pCLEVBQUUsT0FBTyxNQUFNLE9BQU8sR0FBRztBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFVBQ0UsTUFBTTtBQUFBLFVBQ04sUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsZ0JBQWdCO0FBQUEsVUFDaEIsY0FBYztBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osWUFBWTtBQUFBLFVBQ1osb0JBQW9CO0FBQUEsVUFDcEIscUJBQXFCO0FBQUEsVUFDckIsa0JBQWtCO0FBQUEsWUFDaEI7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLGNBQWM7QUFBQSxZQUNaO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixRQUFRO0FBQUEsVUFDUixnQkFBZ0I7QUFBQSxVQUNoQixjQUFjO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixvQkFBb0I7QUFBQSxVQUNwQixxQkFBcUI7QUFBQSxVQUNyQixrQkFBa0I7QUFBQSxZQUNoQjtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sYUFBYTtBQUFBLFlBQ2Y7QUFBQSxZQUNBO0FBQUEsY0FDRSxJQUFJO0FBQUEsY0FDSixNQUFNO0FBQUEsY0FDTixNQUFNO0FBQUEsY0FDTixvQkFBb0I7QUFBQSxjQUNwQixhQUFhO0FBQUEsWUFDZjtBQUFBLFlBQ0E7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLG9CQUFvQjtBQUFBLGNBQ3BCLGFBQWE7QUFBQSxZQUNmO0FBQUEsVUFDRjtBQUFBLFVBQ0EsY0FBYztBQUFBLFlBQ1o7QUFBQSxjQUNFLElBQUk7QUFBQSxjQUNKLE1BQU07QUFBQSxjQUNOLE1BQU07QUFBQSxjQUNOLGFBQWE7QUFBQSxZQUNmO0FBQUEsWUFDQTtBQUFBLGNBQ0UsSUFBSTtBQUFBLGNBQ0osTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sb0JBQW9CO0FBQUEsY0FDcEIsYUFBYTtBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLG1CQUFtQjtBQUFBLE1BQ25CLGtCQUFrQjtBQUFBLE1BQ2xCLGVBQ0U7QUFBQSxJQUNKO0FBQUEsRUFDRjtBQUVPLFdBQVMsaUJBQWlCLE9BQTJCO0FBQzFELFdBQU8sVUFBVSxPQUFPLENBQUMsTUFBTSxFQUFFLFVBQVUsS0FBSztBQUFBLEVBQ2xEOzs7QUNqekNBLFdBQVMsV0FBVyxNQUFzQjtBQUN4QyxXQUFPLEtBQ0osUUFBUSxNQUFNLE9BQU8sRUFDckIsUUFBUSxNQUFNLE1BQU0sRUFDcEIsUUFBUSxNQUFNLE1BQU0sRUFDcEIsUUFBUSxNQUFNLFFBQVE7QUFBQSxFQUMzQjtBQUVBLFdBQVMsVUFBVSxLQUFxQjtBQUN0QyxRQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSyxRQUFPLE9BQU8sS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUN2RCxXQUFPLE9BQU8sVUFBVSxHQUFHLElBQUksT0FBTyxHQUFHLElBQUksSUFBSSxRQUFRLENBQUM7QUFBQSxFQUM1RDtBQUVPLFdBQVMseUJBQ2QsVUFDQSxPQUNBLFFBQ0EsVUFDUTtBQUNSLFVBQU0sUUFBUSxhQUFhO0FBRTNCLFVBQU0sV0FBVyxRQUFRLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE1BQU0sZ0JBQWdCLE9BQU8sU0FBUyxDQUFDLENBQUM7QUFDMUYsVUFBTSxTQUFTLFFBQ1gsT0FBTyxTQUFTLElBQ2hCLEtBQUssSUFBSSxVQUFVLEtBQUssSUFBSSxNQUFNLGNBQWMsT0FBTyxTQUFTLENBQUMsQ0FBQztBQUd0RSxVQUFNLGdCQUFnQixPQUFPLFNBQVMsS0FBSyxRQUFRLE9BQU8sT0FBTyxTQUFTLENBQUMsRUFBRSxPQUFPO0FBQ3BGLFVBQU0sZ0JBQWdCLGdCQUFnQixPQUFPLFNBQVMsSUFBSTtBQUMxRCxVQUFNLGdCQUFnQixPQUFPLE1BQU0sVUFBVSxnQkFBZ0IsQ0FBQztBQUU5RCxRQUFJLE9BQU8sUUFBUSxTQUFTLFVBQVUsTUFBTTtBQUM1QyxRQUFJLE9BQU8sUUFBUSxTQUFTLFVBQVUsTUFBTTtBQUc1QyxlQUFXLEtBQUssZUFBZTtBQUM3QixVQUFJLEVBQUUsUUFBUSxLQUFNLFFBQU8sS0FBSyxNQUFNLEtBQUssSUFBSSxHQUFHLEVBQUUsUUFBUSxJQUFJLENBQUM7QUFDakUsVUFBSSxFQUFFLFFBQVEsS0FBTSxRQUFPLEtBQUssS0FBSyxFQUFFLFFBQVEsR0FBRztBQUFBLElBQ3BEO0FBQ0EsUUFBSSxRQUFRLEtBQU0sUUFBTyxPQUFPO0FBRWhDLFVBQU0sSUFBSTtBQUNWLFVBQU0sSUFBSTtBQUNWLFVBQU0sT0FBTztBQUNiLFVBQU0sT0FBTztBQUNiLFVBQU0sT0FBTztBQUNiLFVBQU0sT0FBTztBQUNiLFVBQU0sUUFBUSxJQUFJLE9BQU87QUFDekIsVUFBTSxRQUFRLElBQUksT0FBTztBQUV6QixVQUFNLE1BQU0sQ0FBQyxNQUFzQjtBQUNqQyxVQUFJLGNBQWMsVUFBVSxFQUFHLFFBQU8sT0FBTyxRQUFRO0FBQ3JELGFBQU8sT0FBUSxLQUFLLGNBQWMsU0FBUyxLQUFNO0FBQUEsSUFDbkQ7QUFDQSxVQUFNLE1BQU0sQ0FBQyxRQUF3QjtBQUNuQyxZQUFNLEtBQUssTUFBTSxTQUFTLE9BQU87QUFDakMsYUFBTyxPQUFPLFNBQVMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUM7QUFBQSxJQUN2RDtBQUVBLFVBQU0sY0FBYyxRQUNoQixZQUNBLE1BQU0sV0FBVyxZQUNmLFlBQ0E7QUFFTixVQUFNLFlBQVksUUFDZCwyQkFDQSxNQUFNLFdBQVcsWUFDZiw2QkFDQTtBQUdOLFVBQU0sUUFBUTtBQUNkLFFBQUksVUFBVTtBQUNkLGFBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQy9CLFlBQU0sTUFBTSxRQUFTLE9BQU8sUUFBUSxJQUFLO0FBQ3pDLFlBQU0sSUFBSSxJQUFJLEdBQUc7QUFDakIsaUJBQVcsYUFBYSxJQUFJLFNBQVMsRUFBRSxRQUFRLENBQUMsQ0FBQyxTQUFTLElBQUksSUFBSSxTQUFTLEVBQUUsUUFBUSxDQUFDLENBQUMsb0RBQW9ELE1BQU0sSUFBSSxLQUFLLEtBQUs7QUFDL0osaUJBQVcsWUFBWSxPQUFPLENBQUMsU0FBUyxJQUFJLEtBQUssUUFBUSxDQUFDLENBQUMseUZBQXlGLFVBQVUsR0FBRyxDQUFDO0FBQUEsSUFDcEs7QUFHQSxRQUFJLGVBQWU7QUFDbkIsUUFBSSxDQUFDLFNBQVMsT0FBTyxTQUFTLFNBQVM7QUFDckMsWUFBTSxLQUFLLE9BQU8sUUFBUTtBQUMxQixxQkFBZTtBQUFBLG1CQUNBLE9BQU8sQ0FBQyxJQUFJLEVBQUUsTUFBTSxPQUFPLENBQUMsSUFBSSxLQUFLLENBQUMsTUFBTSxPQUFPLENBQUMsSUFBSSxLQUFLLENBQUMsTUFBTSxPQUFPLENBQUMsSUFBSSxLQUFLLEVBQUU7QUFBQTtBQUFBO0FBQUEsSUFHeEc7QUFHQSxVQUFNLFNBQVMsY0FBYyxJQUFJLENBQUMsR0FBRyxPQUFPO0FBQUEsTUFDMUMsR0FBRyxJQUFJLENBQUM7QUFBQSxNQUNSLEdBQUcsSUFBSSxFQUFFLEtBQUs7QUFBQSxNQUNkO0FBQUEsSUFDRixFQUFFO0FBRUYsVUFBTSxXQUFXLE9BQ2QsSUFBSSxDQUFDLEdBQUcsTUFBTSxHQUFHLE1BQU0sSUFBSSxNQUFNLEdBQUcsSUFBSSxFQUFFLEVBQUUsUUFBUSxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUUsUUFBUSxDQUFDLENBQUMsRUFBRSxFQUMxRSxLQUFLLEdBQUc7QUFDWCxVQUFNLFdBQ0osT0FBTyxTQUFTLElBQ1osR0FBRyxRQUFRLE1BQU0sT0FBTyxPQUFPLFNBQVMsQ0FBQyxFQUFFLEVBQUUsUUFBUSxDQUFDLENBQUMsS0FBSyxPQUFPLE9BQU8sUUFBUSxDQUFDLENBQUMsTUFBTSxPQUFPLENBQUMsRUFBRSxFQUFFLFFBQVEsQ0FBQyxDQUFDLEtBQUssT0FBTyxPQUFPLFFBQVEsQ0FBQyxDQUFDLE9BQzdJO0FBR04sUUFBSSxVQUFVO0FBQ2QsYUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLFFBQVEsS0FBSztBQUN0QyxZQUFNLElBQUksT0FBTyxDQUFDO0FBQ2xCLFlBQU0sVUFBVSxRQUFRLEVBQUUsRUFBRSxPQUFPO0FBQ25DLFlBQU0sV0FBVyxVQUFVLFlBQVk7QUFDdkMsWUFBTSxJQUFJLFVBQVUsSUFBSTtBQUN4QixpQkFBVyxlQUFlLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQyxTQUFTLEVBQUUsRUFBRSxRQUFRLENBQUMsQ0FBQyxRQUFRLENBQUMsV0FBVyxVQUFVLFlBQVksU0FBUyxhQUFhLFFBQVE7QUFDdkksWUFBTSxTQUFTLEVBQUUsSUFBSSxPQUFPLEtBQUssRUFBRSxJQUFJLEtBQUssRUFBRSxJQUFJO0FBQ2xELFlBQU0sU0FBUyxNQUFNLElBQUksRUFBRSxJQUFJLElBQUksTUFBTSxPQUFPLFNBQVMsSUFBSSxFQUFFLElBQUksSUFBSSxFQUFFO0FBQ3pFLGlCQUFXLFlBQVksT0FBTyxRQUFRLENBQUMsQ0FBQyxRQUFRLE9BQU8sUUFBUSxDQUFDLENBQUMscUdBQXFHLFVBQVUsWUFBWSxTQUFTLEtBQUssVUFBVSxFQUFFLEVBQUUsS0FBSyxDQUFDO0FBQzlOLGlCQUFXLFlBQVksRUFBRSxFQUFFLFFBQVEsQ0FBQyxDQUFDLFFBQVEsSUFBSSxDQUFDLGlGQUFpRixVQUFVLFlBQVksU0FBUyxLQUFLLFdBQVcsRUFBRSxFQUFFLEtBQUssQ0FBQztBQUFBLElBQzlMO0FBR0EsVUFBTSxlQUFlLE1BQU0saUJBQWlCLEtBQUssTUFBTSxlQUFlLE9BQU8sU0FBUztBQUN0RixVQUFNLGtCQUFrQixNQUFNLGFBQWEsU0FBUyxXQUFXLE1BQU0sYUFBYSxTQUFTLFVBQVU7QUFDckcsUUFBSSxZQUFZO0FBQ2hCLFFBQUksVUFBVTtBQUNkLFFBQUksT0FBTztBQUNULGtCQUFZLHdCQUFtQixVQUFVLElBQUksQ0FBQyxJQUFJLFNBQVMsS0FBSyxZQUFZLENBQUM7QUFDN0UsZ0JBQVU7QUFBQSxJQUNaLFdBQVcsbUJBQW1CLGNBQWM7QUFDMUMsa0JBQVk7QUFDWixnQkFBVTtBQUFBLElBQ1osV0FBVyxpQkFBaUI7QUFDMUIsa0JBQVksa0JBQWtCLFVBQVUsSUFBSSxDQUFDLFNBQUksVUFBVSxJQUFJLENBQUM7QUFDaEUsZ0JBQVUsTUFBTSxXQUFXLFlBQVksWUFBWTtBQUFBLElBQ3JELFdBQVcsY0FBYztBQUN2QixrQkFBWSxpQkFBaUIsY0FBYyxDQUFDLEdBQUcsU0FBUyxFQUFFLFNBQUksY0FBYyxjQUFjLFNBQVMsQ0FBQyxHQUFHLFNBQVMsRUFBRTtBQUNsSCxnQkFBVTtBQUFBLElBQ1osT0FBTztBQUNMLGtCQUFZLGdCQUFnQixTQUFTLEtBQUssWUFBWSxDQUFDO0FBQ3ZELGdCQUFVO0FBQUEsSUFDWjtBQUVBLFdBQU87QUFBQSxnREFDdUMsQ0FBQyxJQUFJLENBQUMsNEJBQTRCLFdBQVcsTUFBTSxNQUFNLENBQUM7QUFBQSxpQ0FDekUsQ0FBQyxhQUFhLENBQUMsa0JBQWtCLFFBQVEsWUFBWSxTQUFTO0FBQUEsUUFDdkYsT0FBTztBQUFBLGtCQUNHLElBQUksU0FBUyxJQUFJLFNBQVMsSUFBSSxTQUFTLE9BQU8sS0FBSztBQUFBLGtCQUNuRCxJQUFJLFNBQVMsT0FBTyxLQUFLLFNBQVMsSUFBSSxJQUFJLFNBQVMsT0FBTyxLQUFLO0FBQUEsUUFDekUsWUFBWTtBQUFBLGlCQUNILFFBQVEsV0FBVyxTQUFTO0FBQUEsaUJBQzVCLFFBQVEseUJBQXlCLFdBQVc7QUFBQSxRQUNyRCxPQUFPO0FBQUEsaUJBQ0UsSUFBSSxHQUFHLGdEQUFnRCxPQUFPO0FBQUEsaUJBQzlELElBQUksR0FBRyx1SEFBdUgsV0FBVyxTQUFTLENBQUM7QUFBQTtBQUFBO0FBQUEsRUFHcEs7QUFFTyxXQUFTLHVCQUF1QixVQUFvQixRQUE2QjtBQUN0RixRQUFJLE9BQU8sU0FBUyxFQUFHLFFBQU87QUFDOUIsVUFBTSxRQUFRLE9BQU8sQ0FBQztBQUN0QixVQUFNLE9BQU8sT0FBTyxPQUFPLFNBQVMsQ0FBQztBQUNyQyxVQUFNLE9BQU8sS0FBSyxRQUFRLE1BQU07QUFDaEMsVUFBTSxNQUFNLE1BQU0sVUFBVSxJQUFLLE9BQU8sTUFBTSxRQUFTLE1BQU07QUFDN0QsVUFBTSxPQUFPLFFBQVEsSUFBSSxNQUFNO0FBQy9CLFdBQU87QUFBQTtBQUFBLDZDQUVvQyxXQUFXLE1BQU0sS0FBSyxDQUFDLFNBQUksV0FBVyxLQUFLLEtBQUssQ0FBQztBQUFBLDZCQUNqRSxVQUFVLE1BQU0sS0FBSyxDQUFDO0FBQUEsMkJBQ3hCLFVBQVUsS0FBSyxLQUFLLENBQUM7QUFBQSxrQ0FDbkIsSUFBSSxHQUFHLFVBQVUsSUFBSSxDQUFDLElBQUksV0FBVyxTQUFTLElBQUksQ0FBQztBQUFBLGtDQUNuRCxJQUFJLEdBQUcsSUFBSSxRQUFRLENBQUMsQ0FBQztBQUFBO0FBQUE7QUFBQSxFQUdsRDs7O0FDL0pBLE1BQU0sZUFBMkI7QUFBQSxJQUMvQixlQUFlO0FBQUEsSUFDZixXQUFXO0FBQUEsSUFDWCxjQUFjO0FBQUEsSUFDZCxxQkFBcUI7QUFBQSxJQUNyQixnQkFBZ0I7QUFBQSxFQUNsQjtBQUVBLFdBQVNBLFlBQVcsTUFBc0I7QUFDeEMsV0FBTyxLQUNKLFFBQVEsTUFBTSxPQUFPLEVBQ3JCLFFBQVEsTUFBTSxNQUFNLEVBQ3BCLFFBQVEsTUFBTSxNQUFNLEVBQ3BCLFFBQVEsTUFBTSxRQUFRO0FBQUEsRUFDM0I7QUFFQSxXQUFTLGNBQWMsVUFBa0IsT0FBZSxTQUF3QztBQUM5RixRQUFJLFlBQVksVUFBVyxRQUFPO0FBQ2xDLFFBQUksWUFBWSxNQUFNLFNBQVMsRUFBRyxRQUFPO0FBQ3pDLFFBQUksWUFBWSxHQUFJLFFBQU87QUFDM0IsUUFBSSxZQUFZLEdBQUksUUFBTztBQUMzQixXQUFPO0FBQUEsRUFDVDtBQUVBLE1BQU0sdUJBQU4sTUFBMkI7QUFBQSxJQUNqQjtBQUFBLElBQ0E7QUFBQSxJQUNBLE9BQW1CLEVBQUUsR0FBRyxhQUFhO0FBQUE7QUFBQSxJQUdyQyxTQUFxQjtBQUFBLElBQ3JCLFFBQVE7QUFBQTtBQUFBLElBQ1IsYUFBeUIsQ0FBQztBQUFBLElBQzFCLFlBQVk7QUFBQSxJQUNaLFdBQXFCO0FBQUE7QUFBQSxJQUdyQixlQUE0QixDQUFDO0FBQUEsSUFDN0IsZUFBa0Q7QUFBQSxJQUNsRCxhQUFhLG9CQUFJLElBQVk7QUFBQSxJQUM3QixrQkFBaUM7QUFBQSxJQUNqQyxvQkFBbUM7QUFBQSxJQUNuQyxpQkFBaUI7QUFBQSxJQUNqQixxQkFBcUI7QUFBQSxJQUNyQixjQUFjO0FBQUEsSUFDZCxlQUErQztBQUFBO0FBQUEsSUFHL0MsUUFBUTtBQUFBLElBQ1IsZ0JBQWdCO0FBQUEsSUFDaEIsZUFBZTtBQUFBLElBQ2YsV0FBVztBQUFBLElBQ1gsU0FBUztBQUFBLElBQ1QsV0FBVztBQUFBLElBQ1gsVUFBVTtBQUFBLElBQ1YsYUFBYTtBQUFBLElBQ2IsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBQ2IsUUFBdUI7QUFBQSxJQUN2QixlQUFlO0FBQUEsSUFDZixtQkFBb0Q7QUFBQSxJQUNwRCxlQUFlO0FBQUE7QUFBQSxJQUNmLDBCQUEwQjtBQUFBO0FBQUEsSUFHMUI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0Esa0JBQWtCO0FBQUEsSUFFMUIsY0FBYztBQUNaLFdBQUssa0JBQWtCLE9BQU8sYUFBYSxtQkFBbUIsRUFBRSxXQUFXO0FBQzNFLFdBQUssUUFBUSxJQUFJLGNBQWM7QUFDL0IsWUFBTSxTQUFTLFNBQVMsZUFBZSxhQUFhO0FBQ3BELFdBQUssV0FBVyxJQUFJLGVBQWUsTUFBTTtBQUV6QyxXQUFLLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFDM0QsV0FBSyxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQ3JELFdBQUssbUJBQW1CLFNBQVMsZUFBZSxtQkFBbUI7QUFDbkUsV0FBSyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzNELFdBQUssV0FBVyxTQUFTLGVBQWUsYUFBYTtBQUNyRCxXQUFLLFVBQVUsU0FBUyxlQUFlLGlCQUFpQjtBQUV4RCxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFlBQVk7QUFDakIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVBLE1BQWMsY0FBNkI7QUFDekMsWUFBTSxNQUFNLE1BQU0sVUFBK0IscUJBQXFCLFlBQVk7QUFDbEYsVUFBSSxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ2xDLGFBQUssT0FBTztBQUFBLFVBQ1YsR0FBRztBQUFBLFVBQ0gsV0FBVyxPQUFPLFNBQVMsSUFBSSxTQUFTLElBQUksT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUFBLFVBQ3BFLGNBQWMsT0FBTyxTQUFTLElBQUksWUFBWSxJQUFJLE9BQU8sSUFBSSxZQUFZLElBQUk7QUFBQSxVQUM3RSxxQkFBcUIsT0FBTyxTQUFTLElBQUksbUJBQW1CLElBQ3hELE9BQU8sSUFBSSxtQkFBbUIsSUFDOUI7QUFBQSxVQUNKLGdCQUFnQixPQUFPLFNBQVMsSUFBSSxjQUFjLElBQUksT0FBTyxJQUFJLGNBQWMsSUFBSTtBQUFBLFFBQ3JGO0FBQUEsTUFDRjtBQUNBLFdBQUssaUJBQWlCO0FBQ3RCLHVCQUFpQixPQUFPLEVBQUUsbUJBQW1CLEtBQUssS0FBSyxJQUFJLEVBQUUsWUFBWSxLQUFNLENBQUM7QUFBQSxJQUNsRjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsZ0JBQVUscUJBQXFCLEtBQUssSUFBSSxFQUFFLE1BQU0sTUFBTTtBQUFBLE1BQUMsQ0FBQztBQUFBLElBQzFEO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxhQUFhLE1BQU07QUFDdkIsYUFBSyxNQUFNLGtCQUFrQjtBQUFBLE1BQy9CO0FBQ0EsYUFBTyxpQkFBaUIsZUFBZSxZQUFZLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDakUsYUFBTyxpQkFBaUIsV0FBVyxZQUFZLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFHN0QsZUFBUyxlQUFlLG9CQUFvQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDN0UsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssV0FBVyxDQUFDO0FBQUEsTUFDbkIsQ0FBQztBQUNELGVBQVMsZUFBZSxrQkFBa0IsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzNFLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLEtBQUssT0FBTztBQUN2QixhQUFLLFdBQVcsQ0FBQztBQUFBLE1BQ25CLENBQUM7QUFHRCxlQUFTLGVBQWUsaUJBQWlCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUM3RixlQUFTLGVBQWUsY0FBYyxHQUFHLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxnQkFBZ0IsQ0FBQztBQUMvRixlQUFTLGVBQWUsVUFBVSxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkUsY0FBTSxRQUFRLEtBQUssTUFBTSxXQUFXO0FBQ3BDLGNBQU0sTUFBTSxTQUFTLGVBQWUsVUFBVTtBQUM5QyxZQUFJLElBQUssS0FBSSxjQUFjLFFBQVEsZUFBZTtBQUFBLE1BQ3BELENBQUM7QUFDRCxlQUFTLGVBQWUsZUFBZSxHQUFHLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxZQUFZLENBQUM7QUFHNUYsZUFBUyxlQUFlLG1CQUFtQixHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDNUUsYUFBSyxtQkFBbUI7QUFBQSxNQUMxQixDQUFDO0FBR0QsZUFBUyxlQUFlLGFBQWEsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3RFLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsWUFBSSxLQUFLLGlCQUFpQixXQUFXO0FBQ25DLGVBQUssV0FBVyxLQUFLLEtBQUs7QUFBQSxRQUM1QixXQUFXLEtBQUssUUFBUSxHQUFHO0FBQ3pCLGVBQUssV0FBVyxLQUFLLFFBQVEsQ0FBQztBQUFBLFFBQ2hDLE9BQU87QUFDTCxlQUFLLFdBQVcsQ0FBQztBQUFBLFFBQ25CO0FBQUEsTUFDRixDQUFDO0FBQ0QsZUFBUyxlQUFlLGNBQWMsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZFLGFBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsYUFBSyxVQUFVO0FBQUEsTUFDakIsQ0FBQztBQUdELFdBQUssU0FBUyxpQkFBb0MsaUJBQWlCLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDcEYsWUFBSSxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDbkMsWUFBRSxnQkFBZ0I7QUFDbEIsZ0JBQU0sTUFBTSxJQUFJLFFBQVE7QUFDeEIsY0FBSSxLQUFLLHFCQUFxQixLQUFLO0FBQ2pDLGlCQUFLLFdBQVcsS0FBSyxtQkFBbUIsS0FBSyxFQUFFLFNBQVMsRUFBRSxPQUFPO0FBQUEsVUFDbkU7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILENBQUM7QUFDRCxlQUFTLGVBQWUsa0JBQWtCLEdBQUcsaUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQzVFLFVBQUUsZ0JBQWdCO0FBQ2xCLGFBQUssWUFBWTtBQUFBLE1BQ25CLENBQUM7QUFHRCxlQUFTLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUN4QyxjQUFNLFNBQVMsRUFBRTtBQUNqQixZQUNFLEtBQUsscUJBQ0wsVUFDQSxDQUFDLE9BQU8sUUFBUSxjQUFjLEtBQzlCLENBQUMsT0FBTyxRQUFRLGNBQWMsR0FDOUI7QUFDQSxlQUFLLFlBQVk7QUFBQSxRQUNuQjtBQUFBLE1BQ0YsQ0FBQztBQUdELGFBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNLEtBQUssY0FBYyxDQUFDLENBQUM7QUFBQSxJQUNqRTtBQUFBLElBRVEsY0FBYyxHQUF3QjtBQUM1QyxVQUFJLEtBQUssV0FBVyxTQUFTO0FBQzNCLFlBQUksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLEtBQUs7QUFDdEMsWUFBRSxlQUFlO0FBQ2pCLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxNQUFNLEtBQUssT0FBTztBQUN2QixlQUFLLFdBQVcsQ0FBQztBQUFBLFFBQ25CO0FBQ0E7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFdBQVcsWUFBWTtBQUM5QixZQUFJLEVBQUUsUUFBUSxXQUFXLEVBQUUsUUFBUSxLQUFLO0FBQ3RDLFlBQUUsZUFBZTtBQUNqQixtQkFBUyxlQUFlLGFBQWEsR0FBRyxNQUFNO0FBQUEsUUFDaEQ7QUFDQTtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssb0JBQW9CO0FBQzNCLFlBQUksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLFVBQVU7QUFDNUQsWUFBRSxlQUFlO0FBQ2pCLGVBQUssbUJBQW1CO0FBQUEsUUFDMUI7QUFDQTtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssYUFBYTtBQUNwQixZQUFJLEVBQUUsUUFBUSxXQUFXLEVBQUUsUUFBUSxLQUFLO0FBQ3RDLFlBQUUsZUFBZTtBQUNqQixlQUFLLFlBQVk7QUFBQSxRQUNuQjtBQUNBO0FBQUEsTUFDRjtBQUVBLFVBQUksRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLE9BQU87QUFDcEMsVUFBRSxlQUFlO0FBQ2pCLGFBQUssV0FBVztBQUNoQjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ2xDLFVBQUUsZUFBZTtBQUNqQixhQUFLLGdCQUFnQjtBQUNyQjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEVBQUUsUUFBUSxVQUFVO0FBQ3RCLFlBQUksS0FBSyxtQkFBbUI7QUFDMUIsWUFBRSxlQUFlO0FBQ2pCLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQ0E7QUFBQSxNQUNGO0FBRUEsVUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNuRCxZQUFJLEtBQUssbUJBQW1CO0FBQzFCLFlBQUUsZUFBZTtBQUNqQixnQkFBTSxNQUFvQztBQUFBLFlBQ3hDLEtBQUs7QUFBQSxZQUNMLEtBQUs7QUFBQSxZQUNMLEtBQUs7QUFBQSxVQUNQO0FBQ0EsZ0JBQU0sU0FBUyxTQUFTO0FBQUEsWUFDdEIsNkJBQTZCLEtBQUssaUJBQWlCO0FBQUEsVUFDckQ7QUFDQSxnQkFBTSxPQUFPLFFBQVEsc0JBQXNCO0FBQzNDLGVBQUs7QUFBQSxZQUNILEtBQUs7QUFBQSxZQUNMLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDVCxPQUFPLEtBQUssT0FBTyxLQUFLLFFBQVEsTUFBTSxPQUFPLGFBQWE7QUFBQSxZQUMxRCxPQUFPLEtBQUssTUFBTSxLQUFLLFNBQVMsTUFBTSxPQUFPLGNBQWM7QUFBQSxVQUM3RDtBQUFBLFFBQ0Y7QUFDQTtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEVBQUUsUUFBUSxnQkFBZ0IsRUFBRSxRQUFRLGVBQWUsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDckYsVUFBRSxlQUFlO0FBQ2pCLGFBQUssb0JBQW9CLEVBQUUsUUFBUSxnQkFBZ0IsRUFBRSxRQUFRLE1BQU0sSUFBSSxFQUFFO0FBQUEsTUFDM0U7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBb0IsS0FBbUI7QUFDN0MsWUFBTSxRQUFRLE1BQU07QUFBQSxRQUNsQixTQUFTLGlCQUE4QiwrQkFBK0I7QUFBQSxNQUN4RTtBQUNBLFVBQUksTUFBTSxXQUFXLEVBQUc7QUFDeEIsVUFBSSxNQUFNLE1BQU0sVUFBVSxDQUFDLE1BQU0sRUFBRSxRQUFRLFVBQVUsS0FBSyxpQkFBaUI7QUFDM0UsVUFBSSxRQUFRLEdBQUksT0FBTSxNQUFNLElBQUksSUFBSSxNQUFNLFNBQVM7QUFBQSxVQUM5QyxRQUFPLE1BQU0sTUFBTSxNQUFNLFVBQVUsTUFBTTtBQUM5QyxZQUFNLFNBQVMsTUFBTSxHQUFHO0FBQ3hCLFlBQU0sUUFBUSxPQUFPLFFBQVE7QUFDN0IsVUFBSSxPQUFPO0FBQ1QsYUFBSyxxQkFBcUIsT0FBTyxNQUFNO0FBQUEsTUFDekM7QUFBQSxJQUNGO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLFNBQVM7QUFDZCxXQUFLLFlBQVk7QUFDakIsV0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzNDLFdBQUssVUFBVSxVQUFVLElBQUksUUFBUTtBQUNyQyxXQUFLLGlCQUFpQixVQUFVLElBQUksUUFBUTtBQUM1QyxXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxTQUFTLGtCQUFrQixDQUFDO0FBQ2pDLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixZQUFNLFVBQVUsU0FBUyxlQUFlLG9CQUFvQjtBQUM1RCxVQUFJLENBQUMsUUFBUztBQUNkLFVBQUksS0FBSyxLQUFLLFlBQVksR0FBRztBQUMzQixnQkFBUSxZQUFZO0FBQUEsb0NBQ1UsS0FBSyxLQUFLLFNBQVM7QUFBQTtBQUFBLHNDQUVqQixLQUFLLEtBQUssWUFBWTtBQUFBO0FBQUEseUNBRW5CLEtBQUssS0FBSyxjQUFjO0FBQUE7QUFBQSxNQUU3RCxPQUFPO0FBQ0wsZ0JBQVEsWUFBWTtBQUFBLE1BQ3RCO0FBQ0EsWUFBTSxTQUFTLFNBQVMsZUFBZSxxQkFBcUI7QUFDNUQsVUFBSSxRQUFRO0FBQ1YsZUFBTyxjQUFjLEtBQUssa0JBQ3RCLDhFQUNBO0FBQUEsTUFDTjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFdBQVcsV0FBVyxHQUFTO0FBQ3BDLFdBQUssUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxRQUFRLENBQUM7QUFDOUMsV0FBSyxhQUFhLGlCQUFpQixLQUFLLEtBQUs7QUFDN0MsVUFBSSxLQUFLLFdBQVcsV0FBVyxHQUFHO0FBQ2hDLGFBQUssYUFBYSxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBQUEsTUFDakM7QUFDQSxZQUFNLE1BQU0sYUFBYSxLQUFLLEtBQUssS0FBSyxhQUFhLENBQUM7QUFFdEQsV0FBSyxTQUFTO0FBQ2QsV0FBSyxZQUFZO0FBQ2pCLFdBQUssUUFBUTtBQUNiLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZUFBZTtBQUNwQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxVQUFVLElBQUk7QUFDbkIsV0FBSyxXQUFXLElBQUk7QUFDcEIsV0FBSyxhQUFhLElBQUk7QUFDdEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZTtBQUNwQixXQUFLLDBCQUEwQjtBQUUvQixXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxpQkFBaUIsVUFBVSxJQUFJLFFBQVE7QUFDNUMsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLFdBQUssVUFBVSxVQUFVLE9BQU8sUUFBUTtBQUV4QyxXQUFLLFNBQVMsQ0FBQztBQUFBLElBQ2pCO0FBQUEsSUFFUSxTQUFTLE9BQXFCO0FBQ3BDLFdBQUssWUFBWTtBQUNqQixZQUFNLElBQUksS0FBSyxZQUFZO0FBQzNCLFdBQUssZUFBZSxFQUFFLFdBQVcsSUFBSSxDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRTtBQUV0RCxXQUFLLGVBQWU7QUFBQSxRQUNsQjtBQUFBLFVBQ0UsR0FBRyxFQUFFLE9BQU8sQ0FBQztBQUFBLFVBQ2Isa0JBQWtCLEVBQUUsT0FBTyxDQUFDLEVBQUUsaUJBQWlCLElBQUksQ0FBQyxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFBQSxVQUNwRSxjQUFjLEVBQUUsT0FBTyxDQUFDLEVBQUUsYUFBYSxJQUFJLENBQUMsT0FBTyxFQUFFLEdBQUcsRUFBRSxFQUFFO0FBQUEsUUFDOUQ7QUFBQSxRQUNBO0FBQUEsVUFDRSxHQUFHLEVBQUUsT0FBTyxDQUFDO0FBQUEsVUFDYixrQkFBa0IsRUFBRSxPQUFPLENBQUMsRUFBRSxpQkFBaUIsSUFBSSxDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRTtBQUFBLFVBQ3BFLGNBQWMsRUFBRSxPQUFPLENBQUMsRUFBRSxhQUFhLElBQUksQ0FBQyxPQUFPLEVBQUUsR0FBRyxFQUFFLEVBQUU7QUFBQSxRQUM5RDtBQUFBLE1BQ0Y7QUFFQSxXQUFLLFdBQVc7QUFDaEIsV0FBSyxXQUFXLE1BQU07QUFDdEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxjQUFjO0FBQ25CLFdBQUssWUFBWTtBQUVqQixVQUFJLEVBQUUsWUFBWTtBQUNoQixhQUFLO0FBQUEsVUFDSDtBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRixPQUFPO0FBQ0wsYUFBSztBQUFBLFVBQ0gsMkJBQTJCLEVBQUUsS0FBSztBQUFBLFVBQ2xDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFUSxjQUF3QjtBQUM5QixhQUFPLEtBQUssV0FBVyxLQUFLLFNBQVMsS0FBSyxVQUFVLENBQUM7QUFBQSxJQUN2RDtBQUFBLElBRVEsaUJBQWlDO0FBQ3ZDLFVBQUksQ0FBQyxLQUFLLGFBQWMsUUFBTyxDQUFDO0FBQ2hDLGFBQU87QUFBQSxRQUNMLEdBQUcsS0FBSyxhQUFhLENBQUMsRUFBRTtBQUFBLFFBQ3hCLEdBQUcsS0FBSyxhQUFhLENBQUMsRUFBRTtBQUFBLFFBQ3hCLEdBQUcsS0FBSyxhQUFhLENBQUMsRUFBRTtBQUFBLFFBQ3hCLEdBQUcsS0FBSyxhQUFhLENBQUMsRUFBRTtBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtDO0FBQ3hDLGFBQU8sS0FBSyxlQUFlLEVBQUUsT0FBTyxDQUFDLE1BQU0sRUFBRSxTQUFTLFNBQVM7QUFBQSxJQUNqRTtBQUFBLElBRVEsZ0JBQWdCLElBQXNDO0FBQzVELGFBQU8sS0FBSyxlQUFlLEVBQUUsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUU7QUFBQSxJQUN0RDtBQUFBLElBRU8sYUFBbUI7QUFDeEIsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLG1CQUFvQjtBQUMxRCxXQUFLLFdBQVcsS0FBSyxhQUFhLFdBQVcsUUFBUTtBQUNyRCxXQUFLLE1BQU0sS0FBSyxTQUFTLEtBQUssYUFBYSxRQUFRLE9BQU8sSUFBSTtBQUU5RCxVQUFJLEtBQUssWUFBWSxFQUFFLGNBQWMsQ0FBQyxLQUFLLDJCQUEyQixLQUFLLGFBQWEsT0FBTztBQUM3RixhQUFLLDBCQUEwQjtBQUMvQixhQUFLLGVBQWU7QUFDcEIsYUFBSztBQUFBLFVBQ0g7QUFBQSxVQUNBO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFTyxrQkFBd0I7QUFDN0IsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLHNCQUFzQixLQUFLLFlBQWE7QUFDOUUsVUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssWUFBWSxtREFBbUQsS0FBSztBQUN6RTtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFlBQVksS0FBSyxnQkFBZ0IsRUFBRSxPQUFPLENBQUMsTUFBTSxDQUFDLEtBQUssV0FBVyxJQUFJLEVBQUUsRUFBRSxDQUFDO0FBQ2pGLFVBQUksVUFBVSxXQUFXLEVBQUc7QUFFNUIsV0FBSztBQUNMLFlBQU0sU0FBUyxVQUFVLENBQUM7QUFDMUIsV0FBSyxrQkFBa0IsT0FBTztBQUM5QixXQUFLLE1BQU0sS0FBSyxLQUFLO0FBQ3JCLFdBQUssU0FBUyxlQUFlO0FBRTdCLFlBQU0sT0FBTyxVQUFVLE9BQU8sSUFBb0I7QUFDbEQsV0FBSztBQUFBLFFBQ0gseUJBQXlCLE9BQU8sSUFBSSxxQkFBZ0IsS0FBSyxHQUFHLEtBQUssS0FBSyxLQUFLO0FBQUEsUUFDM0U7QUFBQSxNQUNGO0FBRUEsV0FBSyxnQkFBZ0I7QUFHckIsWUFBTSxPQUFPLFNBQVMsY0FBMkIsNkJBQTZCLE9BQU8sRUFBRSxJQUFJO0FBQzNGLFVBQUksTUFBTTtBQUNSLGFBQUsscUJBQXFCLE9BQU8sSUFBSSxJQUFJO0FBQUEsTUFDM0M7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBcUIsT0FBZSxVQUE2QjtBQUN2RSxVQUFJLEtBQUssZUFBZSxLQUFLLG1CQUFvQjtBQUNqRCxZQUFNLE1BQU0sS0FBSyxnQkFBZ0IsS0FBSztBQUN0QyxVQUFJLENBQUMsT0FBTyxLQUFLLFdBQVcsSUFBSSxLQUFLLEVBQUc7QUFFeEMsV0FBSyxvQkFBb0I7QUFDekIsZUFBUyxpQkFBaUIsMEJBQTBCLEVBQUUsUUFBUSxDQUFDLE9BQU87QUFDcEUsV0FBRyxVQUFVLE9BQU8sYUFBYTtBQUFBLE1BQ25DLENBQUM7QUFDRCxlQUFTLFVBQVUsSUFBSSxhQUFhO0FBRXBDLFlBQU0sZ0JBQWdCLFNBQVMsZUFBZSx1QkFBdUI7QUFDckUsVUFBSSxlQUFlO0FBQ2pCLHNCQUFjLGNBQWMsSUFBSSxJQUFJLElBQUk7QUFBQSxNQUMxQztBQUNBLGVBQVMsZUFBZSxrQkFBa0IsR0FBRyxVQUFVLE9BQU8sUUFBUTtBQUN0RSxXQUFLLFNBQVMsVUFBVSxJQUFJLFdBQVc7QUFDdkMsV0FBSyxTQUFTLGlCQUFvQyxpQkFBaUIsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUNwRixZQUFJLFdBQVc7QUFBQSxNQUNqQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxTQUFTLFVBQVUsT0FBTyxXQUFXO0FBQzFDLGVBQVMsZUFBZSxrQkFBa0IsR0FBRyxVQUFVLElBQUksUUFBUTtBQUNuRSxZQUFNLGdCQUFnQixTQUFTLGVBQWUsdUJBQXVCO0FBQ3JFLFVBQUksZUFBZTtBQUNqQixzQkFBYyxjQUFjO0FBQUEsTUFDOUI7QUFDQSxXQUFLLFNBQVMsaUJBQW9DLGlCQUFpQixFQUFFLFFBQVEsQ0FBQyxRQUFRO0FBQ3BGLFlBQUksV0FBVztBQUFBLE1BQ2pCLENBQUM7QUFDRCxlQUFTLGlCQUFpQiwwQkFBMEIsRUFBRSxRQUFRLENBQUMsT0FBTztBQUNwRSxXQUFHLFVBQVUsT0FBTyxhQUFhO0FBQUEsTUFDbkMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFdBQVcsT0FBZSxnQkFBOEIsS0FBYSxLQUFtQjtBQUM5RixZQUFNLE1BQU0sS0FBSyxnQkFBZ0IsS0FBSztBQUN0QyxVQUFJLENBQUMsT0FBTyxLQUFLLFdBQVcsSUFBSSxLQUFLLEVBQUc7QUFFeEMsV0FBSztBQUNMLFdBQUssWUFBWTtBQUVqQixVQUFJLElBQUksU0FBUyxnQkFBZ0I7QUFFL0IsYUFBSyxXQUFXLElBQUksS0FBSztBQUN6QixZQUFJLEtBQUssb0JBQW9CLE1BQU8sTUFBSyxrQkFBa0I7QUFDM0QsYUFBSztBQUNMLGFBQUs7QUFDTCxjQUFNLFNBQVMsTUFBTSxLQUFLLElBQUksR0FBRyxLQUFLLFNBQVMsQ0FBQyxJQUFJO0FBQ3BELGFBQUssU0FBUztBQUVkLGFBQUssTUFBTSxLQUFLLGNBQWMsSUFBSSxLQUFLLElBQUksT0FBTyxLQUFLLFNBQVMsS0FBSyxJQUFJLENBQUM7QUFDMUUsYUFBSyxTQUFTLE1BQU0sS0FBSyxLQUFLLFdBQVcsRUFBRTtBQUMzQyxZQUFJLFVBQVUsUUFBUyxXQUFVLFFBQVEsRUFBRTtBQUUzQyxhQUFLO0FBQUEsVUFDSCxjQUFjLE1BQU0sZUFBVSxJQUFJLFdBQVc7QUFBQSxVQUM3QztBQUFBLFFBQ0Y7QUFHQSxjQUFNLElBQUksS0FBSyxZQUFZO0FBQzNCLFlBQUksRUFBRSxjQUFjLENBQUMsS0FBSyxrQkFBa0IsS0FBSyxXQUFXLFFBQVEsR0FBRztBQUNyRSxlQUFLLG1CQUFtQjtBQUFBLFFBQzFCLE9BQU87QUFDTCxlQUFLLG9CQUFvQjtBQUFBLFFBQzNCO0FBQUEsTUFDRixPQUFPO0FBRUwsYUFBSztBQUNMLGFBQUssU0FBUztBQUNkLFlBQUksS0FBSyxVQUFVLEdBQUc7QUFDcEIsZUFBSyxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssV0FBVyxDQUFDO0FBQUEsUUFDL0M7QUFDQSxhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3ZCLGFBQUssU0FBUyxNQUFNLEtBQUssS0FBSyxXQUFXLEVBQUU7QUFDM0MsWUFBSSxVQUFVLFFBQVMsV0FBVSxRQUFRLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUVyRCxjQUFNLE9BQU8sU0FBUyxjQUEyQiw2QkFBNkIsS0FBSyxJQUFJO0FBQ3ZGLFlBQUksTUFBTTtBQUNSLGVBQUssVUFBVSxPQUFPLGFBQWE7QUFDbkMsZUFBSyxLQUFLO0FBQ1YsZUFBSyxVQUFVLElBQUksYUFBYTtBQUFBLFFBQ2xDO0FBRUEsWUFBSSxJQUFJLFNBQVMsV0FBVztBQUMxQixlQUFLO0FBQUEsWUFDSCxrQkFBa0IsS0FBSyxVQUFVLElBQUksV0FBVyxFQUFFLE1BQU0sSUFBSSxJQUFJLHFDQUFxQyxJQUFJLFdBQVc7QUFBQSxZQUNwSDtBQUFBLFVBQ0Y7QUFBQSxRQUNGLE9BQU87QUFDTCxnQkFBTSxhQUFhLFVBQVUsY0FBYztBQUMzQyxlQUFLO0FBQUEsWUFDSCxPQUFPLFdBQVcsV0FBVyxZQUFZLENBQUMsR0FBRyxLQUFLLFVBQVUsSUFBSSxXQUFXLEVBQUUsa0RBQWtELElBQUksSUFBSTtBQUFBLFlBQ3ZJO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sSUFBSSxLQUFLLFlBQVk7QUFDM0IsWUFBTSxLQUFLLEVBQUU7QUFDYixVQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssYUFBYztBQUUvQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLHFCQUFxQjtBQUcxQixXQUFLLGFBQWEsS0FBSyxFQUFFLEdBQUcsR0FBRyxXQUFXLENBQUM7QUFDM0MsWUFBTSxjQUFjLEdBQUcsZUFBZSxTQUFTLEtBQUssYUFBYSxDQUFDLElBQUksS0FBSyxhQUFhLENBQUM7QUFDekYsa0JBQVksYUFBYSxLQUFLLEVBQUUsR0FBRyxHQUFHLGdCQUFnQixDQUFDO0FBQ3ZELGtCQUFZLHFCQUFxQixHQUFHO0FBRXBDLFdBQUssTUFBTSxLQUFLLE9BQU87QUFDdkIsV0FBSyxTQUFTLGtCQUFrQjtBQUVoQyxZQUFNLEtBQUssU0FBUyxlQUFlLGdCQUFnQjtBQUNuRCxZQUFNLE1BQU0sU0FBUyxlQUFlLGVBQWU7QUFDbkQsVUFBSSxHQUFJLElBQUcsY0FBYyxHQUFHO0FBQzVCLFVBQUksSUFBSyxLQUFJLGNBQWMsR0FBRztBQUM5QixXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUM3QztBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFVBQUksQ0FBQyxLQUFLLG1CQUFvQjtBQUM5QixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxNQUFNLEtBQUssT0FBTztBQUN2QixXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sUUFBUSxLQUFLLGdCQUFnQjtBQUNuQyxZQUFNLGFBQWEsTUFBTSxNQUFNLENBQUMsTUFBTSxLQUFLLFdBQVcsSUFBSSxFQUFFLEVBQUUsQ0FBQztBQUMvRCxVQUFJLENBQUMsV0FBWTtBQUVqQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssTUFBTSxLQUFLLFNBQVM7QUFDekIsV0FBSyxTQUFTLE1BQU0sT0FBTyxhQUFhLEtBQUssT0FBTyxjQUFjLE1BQU0sV0FBVyxFQUFFO0FBRXJGLFlBQU0sSUFBSSxLQUFLLFlBQVk7QUFDM0IsV0FBSyxLQUFLO0FBQ1YsV0FBSyxZQUFZO0FBRWpCLFdBQUs7QUFBQSxRQUNILHlCQUF5QixFQUFFLGlCQUFpQjtBQUFBLFFBQzVDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFVBQUksQ0FBQyxLQUFLLFlBQWE7QUFDdkIsV0FBSyxNQUFNLEtBQUssT0FBTztBQUN2QixVQUFJLEtBQUssWUFBWSxJQUFJLEtBQUssV0FBVyxRQUFRO0FBQy9DLGFBQUssU0FBUyxLQUFLLFlBQVksQ0FBQztBQUFBLE1BQ2xDLE9BQU87QUFDTCxhQUFLLFlBQVksU0FBUztBQUFBLE1BQzVCO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxTQUFzQztBQUN4RCxXQUFLLFNBQVM7QUFDZCxXQUFLLGVBQWU7QUFDcEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxXQUFLLFNBQVMsa0JBQWtCLENBQUM7QUFFakMsWUFBTSxXQUNKLEtBQUssZ0JBQWdCLElBQ2pCLEtBQUssTUFBTyxLQUFLLGVBQWUsS0FBSyxnQkFBaUIsR0FBRyxJQUN6RDtBQUNOLFlBQU0sWUFBWSxZQUFZLGFBQWEsS0FBSyxVQUFVLElBQUksS0FBSyxNQUFNLEtBQUssV0FBVyxDQUFDLElBQUk7QUFDOUYsV0FBSyxTQUFTO0FBRWQsVUFBSSxZQUFZLFdBQVc7QUFDekIsYUFBSyxNQUFNLEtBQUssU0FBUztBQUN6QixhQUFLLEtBQUssWUFBWSxLQUFLLElBQUksS0FBSyxLQUFLLFdBQVcsS0FBSyxLQUFLO0FBQzlELGFBQUssS0FBSyxlQUFlLEtBQUssSUFBSSxLQUFLLEtBQUssY0FBYyxRQUFRO0FBQ2xFLGFBQUssS0FBSyxzQkFBc0IsS0FBSyxJQUFJLEtBQUssS0FBSyxxQkFBcUIsS0FBSyxLQUFLO0FBQ2xGLGFBQUssWUFBWTtBQUFBLE1BQ25CLE9BQU87QUFDTCxhQUFLLE1BQU0sS0FBSyxPQUFPO0FBQUEsTUFDekI7QUFFQSxZQUFNLGVBQWUsS0FBSyxXQUFXLEtBQUssU0FBUyxLQUFLLEtBQUssV0FBVyxDQUFDO0FBQ3pFLFlBQU0sU0FBUyxjQUFjLFVBQVUsS0FBSyxPQUFPLE9BQU87QUFFMUQsWUFBTSxhQUFhLFNBQVMsZUFBZSxnQkFBZ0I7QUFDM0QsWUFBTSxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQ3hELFlBQU0sWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUN0RCxZQUFNLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFDaEQsWUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ3BELFlBQU0sVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNsRCxZQUFNLFVBQVUsU0FBUyxlQUFlLGFBQWE7QUFDckQsWUFBTSxVQUFVLFNBQVMsZUFBZSxhQUFhO0FBRXJELFVBQUksWUFBWTtBQUNkLG1CQUFXLGNBQ1QsWUFBWSxZQUNSLDZCQUF3QixhQUFhLEtBQUssS0FBSyxHQUFHLFNBQVMsaUJBQWlCLGFBQzVFO0FBQ04sbUJBQVcsVUFBVSxPQUFPLGNBQWMsWUFBWSxTQUFTO0FBQUEsTUFDakU7QUFDQSxVQUFJLFlBQVk7QUFDZCxtQkFBVyxjQUNULFlBQVksWUFDUixhQUFhLG9CQUNiO0FBQUEsTUFDUjtBQUNBLFVBQUksV0FBVztBQUNiLGtCQUFVLGNBQ1IsWUFBWSxZQUNSLGFBQWEsbUJBQ2IsZ0JBQWdCLEtBQUssWUFBWTtBQUFBLE1BQ3pDO0FBQ0EsVUFBSSxRQUFRO0FBQ1YsZUFBTyxjQUNMLFlBQVksWUFDUixhQUFhLGdCQUNiO0FBQUEsTUFDUjtBQUNBLFVBQUksVUFBVTtBQUNaLGlCQUFTLGNBQWMsV0FBVyxNQUFNO0FBQUEsTUFDMUM7QUFDQSxVQUFJLFNBQVM7QUFDWCxnQkFBUSxZQUFZO0FBQUEseURBQytCLEtBQUssS0FBSztBQUFBLDREQUNQLFFBQVE7QUFBQSxpRUFDSCxLQUFLLFlBQVk7QUFBQSwrREFDbkIsU0FBUztBQUFBO0FBQUEsTUFFcEU7QUFDQSxVQUFJLFNBQVM7QUFDWCxZQUFJLFlBQVksV0FBVztBQUN6QixrQkFBUSxjQUFjLGVBQWUsS0FBSyxLQUFLO0FBQUEsUUFDakQsV0FBVyxLQUFLLFVBQVUsR0FBRztBQUMzQixrQkFBUSxjQUFjO0FBQUEsUUFDeEIsV0FBVyxLQUFLLFFBQVEsR0FBRztBQUN6QixrQkFBUSxjQUFjLGVBQWUsS0FBSyxRQUFRLENBQUM7QUFBQSxRQUNyRCxPQUFPO0FBQ0wsa0JBQVEsY0FBYztBQUFBLFFBQ3hCO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUztBQUNYLGdCQUFRLFVBQVUsT0FBTyxVQUFVLFlBQVksU0FBUztBQUFBLE1BQzFEO0FBRUEsV0FBSyxVQUFVLFVBQVUsSUFBSSxRQUFRO0FBQ3JDLFdBQUssaUJBQWlCLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDakQ7QUFBQSxJQUVRLFlBQVksS0FBYSxNQUE2QztBQUM1RSxXQUFLLGVBQWU7QUFDcEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxRQUFRLGNBQWM7QUFDM0IsV0FBSyxRQUFRLFlBQVksd0JBQXdCLElBQUk7QUFBQSxJQUN2RDtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFVBQUksQ0FBQyxLQUFLLGFBQWM7QUFDeEIsWUFBTSxJQUFJLEtBQUssWUFBWTtBQUMzQixZQUFNLE1BQU0sYUFBYSxLQUFLLEtBQUssS0FBSyxhQUFhLENBQUM7QUFDdEQsWUFBTSxRQUFRLEtBQUssZ0JBQWdCO0FBQ25DLFlBQU0sWUFBWSxNQUFNLE9BQU8sQ0FBQyxNQUFNLENBQUMsS0FBSyxXQUFXLElBQUksRUFBRSxFQUFFLENBQUMsRUFBRTtBQUdsRSxZQUFNLGFBQWEsU0FBUyxlQUFlLGlCQUFpQjtBQUM1RCxZQUFNLFVBQVUsU0FBUyxlQUFlLFdBQVc7QUFDbkQsWUFBTSxVQUFVLFNBQVMsZUFBZSxXQUFXO0FBQ25ELFlBQU0sVUFBVSxTQUFTLGVBQWUsV0FBVztBQUNuRCxZQUFNLFVBQVUsU0FBUyxlQUFlLFdBQVc7QUFDbkQsWUFBTSxTQUFTLFNBQVMsZUFBZSxjQUFjO0FBQ3JELFlBQU0sWUFBWSxTQUFTLGVBQWUsaUJBQWlCO0FBQzNELFlBQU0saUJBQWlCLFNBQVMsZUFBZSxrQkFBa0I7QUFDakUsWUFBTSxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBRTNELFVBQUksV0FBWSxZQUFXLGNBQWMsR0FBRyxJQUFJLEtBQUssV0FBTSxFQUFFLGVBQWU7QUFDNUUsVUFBSSxRQUFTLFNBQVEsY0FBYyxFQUFFO0FBQ3JDLFVBQUksUUFBUyxTQUFRLGNBQWMsR0FBRyxLQUFLLEtBQUs7QUFDaEQsVUFBSSxTQUFTO0FBQ1gsZ0JBQVEsY0FBYyxHQUFHLEtBQUssV0FBVyxJQUFJLElBQUksTUFBTSxNQUFNO0FBQUEsTUFDL0Q7QUFDQSxVQUFJLFNBQVM7QUFDWCxZQUFJLEtBQUssV0FBVyxHQUFHO0FBQ3JCLGtCQUFRLGNBQWM7QUFDdEIsa0JBQVEsVUFBVSxPQUFPLFdBQVc7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsZ0JBQU0sT0FBTyxLQUFLLEtBQUssS0FBSyxRQUFRO0FBQ3BDLGdCQUFNLE9BQU8sS0FBSyxNQUFNLE9BQU8sRUFBRTtBQUNqQyxnQkFBTSxNQUFNLE9BQU87QUFDbkIsa0JBQVEsY0FBYyxHQUFHLElBQUksSUFBSSxJQUFJLFNBQVMsRUFBRSxTQUFTLEdBQUcsR0FBRyxDQUFDO0FBQ2hFLGtCQUFRLFVBQVUsT0FBTyxhQUFhLEtBQUssWUFBWSxFQUFFO0FBQUEsUUFDM0Q7QUFBQSxNQUNGO0FBQ0EsVUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXLEtBQUssY0FBYyxLQUFLLEtBQUs7QUFDL0MsY0FBTSxhQUFhLE9BQU8sY0FBYyxZQUFZO0FBQ3BELFlBQUksV0FBWSxZQUFXLGNBQWMsT0FBSSxLQUFLLFVBQVU7QUFBQSxNQUM5RDtBQUNBLFVBQUksV0FBVztBQUNiLGNBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsa0JBQVUsVUFBVSxPQUFPLFVBQVUsS0FBSztBQUMxQyxrQkFBVSxZQUFZLFFBQ2xCLG9FQUNBO0FBQUEsTUFDTjtBQUVBLFVBQUksa0JBQWtCLGFBQWE7QUFDakMsdUJBQWUsVUFBVSxPQUFPLFVBQVUsQ0FBQyxLQUFLLFdBQVc7QUFDM0QsWUFBSSxLQUFLLGFBQWE7QUFDcEIsZ0JBQU0sU0FBUyxLQUFLLFlBQVksS0FBSyxLQUFLLFdBQVc7QUFDckQsc0JBQVksY0FBYyxFQUFFLGFBQ3hCLDRCQUNBLFNBQ0UsNEJBQ0EsZUFBZSxLQUFLLFlBQVksQ0FBQyxJQUFJLEtBQUssV0FBVyxNQUFNO0FBQUEsUUFDbkU7QUFBQSxNQUNGO0FBR0EsWUFBTSxZQUFZLFNBQVMsZUFBZSxxQkFBcUI7QUFDL0QsVUFBSSxXQUFXO0FBQ2IsWUFBSSxLQUFLLGFBQWEsT0FBTztBQUMzQixvQkFBVSxZQUFZLHVCQUF1QixHQUFHLEtBQUssWUFBWTtBQUNqRSxvQkFBVSxVQUFVLE9BQU8sUUFBUTtBQUFBLFFBQ3JDLE9BQU87QUFDTCxvQkFBVSxVQUFVLElBQUksUUFBUTtBQUFBLFFBQ2xDO0FBQUEsTUFDRjtBQUdBLFdBQUssaUJBQWlCLGNBQWMsR0FBRyxLQUFLLGFBQWEsQ0FBQyxDQUFDO0FBQzNELFdBQUssaUJBQWlCLGVBQWUsR0FBRyxLQUFLLGFBQWEsQ0FBQyxDQUFDO0FBRzVELFVBQUksS0FBSyxVQUFVLEtBQUssS0FBSyxZQUFZLE1BQU0sQ0FBQyxLQUFLLGFBQWE7QUFDaEUsYUFBSyxTQUFTLGtCQUFrQixJQUFJLEtBQUssV0FBVyxFQUFFO0FBQUEsTUFDeEQsT0FBTztBQUNMLGFBQUssU0FBUyxrQkFBa0IsQ0FBQztBQUFBLE1BQ25DO0FBR0EsV0FBSyxRQUFRLGNBQWMsS0FBSztBQUNoQyxXQUFLLFFBQVEsWUFBWSx3QkFBd0IsS0FBSyxnQkFBZ0I7QUFHdEUsaUJBQVcsVUFBVTtBQUFBLFFBQ25CO0FBQUEsUUFDQSxRQUFRLEVBQUUsY0FBYyxLQUFLLGlCQUFpQixLQUFLLFlBQVksQ0FBQztBQUFBLE1BQ2xFO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQWlCLGFBQXFCLEdBQWEsT0FBMEI7QUFDbkYsWUFBTSxLQUFLLFNBQVMsZUFBZSxXQUFXO0FBQzlDLFVBQUksQ0FBQyxHQUFJO0FBRVQsWUFBTSxZQUFZLHlCQUF5QixHQUFHLE9BQU8sS0FBSyxjQUFjLEtBQUssUUFBUTtBQUNyRixZQUFNLFVBQ0osS0FBSyxhQUFhLFFBQ2QsdUJBQWtCLEVBQUUsT0FBTyxJQUFJLEVBQUUsSUFBSSw4QkFBeUIsTUFBTSxtQkFBbUIsS0FDdkYsTUFBTTtBQUVaLFlBQU0sYUFBYSxDQUFDLFNBQ2xCLEtBQ0csSUFBSSxDQUFDLFFBQVE7QUFDWixjQUFNLFVBQVUsS0FBSyxXQUFXLElBQUksSUFBSSxFQUFFO0FBQzFDLGNBQU0sY0FBYyxLQUFLLG9CQUFvQixJQUFJO0FBQ2pELGNBQU0sYUFBYSxLQUFLLHNCQUFzQixJQUFJO0FBQ2xELFlBQUksV0FBVyxJQUFJLFNBQVMsV0FBVztBQUNyQyxnQkFBTSxPQUFPLFVBQVUsSUFBSSxJQUFJO0FBQy9CLGlCQUFPLHVDQUF1QyxLQUFLLFVBQVUsWUFBWUEsWUFBVyxJQUFJLFdBQVcsQ0FBQyxVQUFVQSxZQUFXLElBQUksSUFBSSxDQUFDLGVBQWVBLFlBQVcsSUFBSSxzQkFBc0IsSUFBSSxJQUFJLENBQUMsOEJBQThCLEtBQUssVUFBVTtBQUFBLFFBQzlPO0FBQ0EsY0FBTSxVQUFVO0FBQUEsVUFDZDtBQUFBLFVBQ0EsYUFBYSxnQkFBZ0I7QUFBQSxVQUM3QixjQUFjLGtCQUFrQjtBQUFBLFVBQ2hDLElBQUksbUJBQW1CLGtCQUFrQjtBQUFBLFFBQzNDLEVBQ0csT0FBTyxPQUFPLEVBQ2QsS0FBSyxHQUFHO0FBQ1gsZUFBTyxnQ0FBZ0MsT0FBTyxrQkFBa0JBLFlBQVcsSUFBSSxFQUFFLENBQUMsS0FBS0EsWUFBVyxJQUFJLElBQUksQ0FBQztBQUFBLE1BQzdHLENBQUMsRUFDQSxLQUFLLEdBQUc7QUFFYixTQUFHLFlBQVk7QUFBQSx3Q0FDcUIsTUFBTSxNQUFNO0FBQUEscUNBQ2ZBLFlBQVcsTUFBTSxNQUFNLENBQUM7QUFBQSxxQ0FDeEJBLFlBQVcsTUFBTSxXQUFXLENBQUM7QUFBQTtBQUFBLHFDQUU3QixLQUFLLGFBQWEsUUFBUSxXQUFXLEVBQUU7QUFBQSxVQUNsRSxTQUFTO0FBQUEsMkNBQ3dCQSxZQUFXLE9BQU8sQ0FBQztBQUFBO0FBQUE7QUFBQSxxQ0FHekIsV0FBVyxNQUFNLGdCQUFnQixDQUFDO0FBQUEsZ0NBQ3ZDLFdBQVcsTUFBTSxZQUFZLENBQUM7QUFBQTtBQUFBO0FBSTFELFNBQUcsaUJBQW9DLDJCQUEyQixFQUFFLFFBQVEsQ0FBQyxRQUFRO0FBQ25GLFlBQUksaUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ25DLFlBQUUsZ0JBQWdCO0FBQ2xCLGdCQUFNLFFBQVEsSUFBSSxRQUFRO0FBQzFCLGNBQUksTUFBTyxNQUFLLHFCQUFxQixPQUFPLEdBQUc7QUFBQSxRQUNqRCxDQUFDO0FBQUEsTUFDSCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZUFBZSxJQUFrQjtBQUN2QyxVQUFJLEtBQUssVUFBVSxLQUFLLFdBQVcsVUFBVztBQUM5QyxVQUFJLEtBQUssc0JBQXNCLEtBQUssWUFBYTtBQUNqRCxVQUFJLEtBQUssV0FBVyxFQUFHO0FBRXZCLFdBQUssV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLFdBQVcsRUFBRTtBQUM5QyxZQUFNLFVBQVUsU0FBUyxlQUFlLFdBQVc7QUFDbkQsVUFBSSxTQUFTO0FBQ1gsY0FBTSxPQUFPLEtBQUssS0FBSyxLQUFLLFFBQVE7QUFDcEMsY0FBTSxPQUFPLEtBQUssTUFBTSxPQUFPLEVBQUU7QUFDakMsY0FBTSxNQUFNLE9BQU87QUFDbkIsZ0JBQVEsY0FBYyxHQUFHLElBQUksSUFBSSxJQUFJLFNBQVMsRUFBRSxTQUFTLEdBQUcsR0FBRyxDQUFDO0FBQ2hFLGdCQUFRLFVBQVUsT0FBTyxhQUFhLEtBQUssWUFBWSxFQUFFO0FBQUEsTUFDM0Q7QUFDQSxVQUFJLEtBQUssWUFBWSxJQUFJO0FBQ3ZCLGFBQUssU0FBUyxrQkFBa0IsSUFBSSxLQUFLLFdBQVcsRUFBRTtBQUFBLE1BQ3hEO0FBQ0EsVUFBSSxLQUFLLFlBQVksR0FBRztBQUN0QixhQUFLLFlBQVksU0FBUztBQUFBLE1BQzVCO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFlBQU0sT0FBTyxDQUFDLE9BQWU7QUFDM0IsWUFBSSxDQUFDLEtBQUssV0FBWSxNQUFLLGFBQWE7QUFDeEMsY0FBTSxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxjQUFjLEdBQUksQ0FBQztBQUNuRSxhQUFLLGFBQWE7QUFDbEIsYUFBSyxlQUFlLEVBQUU7QUFDdEIsYUFBSyxRQUFRLHNCQUFzQixJQUFJO0FBQUEsTUFDekM7QUFDQSxXQUFLLFFBQVEsc0JBQXNCLElBQUk7QUFBQSxJQUN6QztBQUFBLElBRVEsY0FBaUM7QUFDdkMsWUFBTSxXQUNKLEtBQUssZ0JBQWdCLElBQ2pCLEtBQUssTUFBTyxLQUFLLGVBQWUsS0FBSyxnQkFBaUIsR0FBRyxJQUN6RDtBQUNOLFlBQU0sWUFBWSxLQUFLLGdCQUFnQixFQUFFO0FBQ3pDLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLLFFBQVEsQ0FBQztBQUFBLFFBQzNDLFVBQVUsS0FBSyxNQUFNLEtBQUssV0FBVyxFQUFFLElBQUk7QUFBQSxRQUMzQyxTQUFTLEtBQUs7QUFBQSxRQUNkLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLO0FBQUEsUUFDaEIsbUJBQW1CLEtBQUssV0FBVztBQUFBLFFBQ25DLFVBQVUsS0FBSztBQUFBLFFBQ2YsY0FBYyxLQUFLLFdBQVc7QUFBQSxRQUM5QixnQkFBZ0I7QUFBQSxRQUNoQixVQUFVLEtBQUs7QUFBQSxRQUNmLFFBQVEsS0FBSztBQUFBLFFBQ2IsWUFBWSxLQUFLO0FBQUEsUUFDakIsYUFBYSxLQUFLO0FBQUEsUUFDbEIsZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixhQUFhLEtBQUs7QUFBQSxRQUNsQixjQUFjLEtBQUs7QUFBQSxRQUNuQixRQUFRO0FBQUEsVUFDTixtQkFBbUIsS0FBSztBQUFBLFVBQ3hCO0FBQUEsVUFDQSxRQUFRO0FBQUEsWUFDTjtBQUFBLFlBQ0EsS0FBSztBQUFBLFlBQ0wsS0FBSyxpQkFBaUIsWUFBWSxZQUFZO0FBQUEsVUFDaEQ7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLE9BQU87QUFDYixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBUTtBQUNWLGlCQUFPLEtBQUssWUFBWTtBQUFBLFFBQzFCO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssZUFBZSxFQUFFO0FBQ3RCLGlCQUFLLFNBQVMsS0FBSyxFQUFFO0FBQUEsVUFDdkI7QUFDQSxlQUFLLFNBQVMsT0FBTztBQUFBLFFBQ3ZCO0FBQUEsUUFDQSxRQUFRO0FBQ04sZUFBSyxTQUFTO0FBQ2QsZUFBSyxTQUFTLFVBQVUsSUFBSTtBQUFBLFFBQzlCO0FBQUEsUUFDQSxTQUFTO0FBQ1AsZUFBSyxTQUFTO0FBQ2QsZUFBSyxTQUFTLFVBQVUsS0FBSztBQUFBLFFBQy9CO0FBQUEsUUFDQSxXQUFXLFdBQVcsR0FBRztBQUN2QixlQUFLLFdBQVcsUUFBUTtBQUFBLFFBQzFCO0FBQUEsUUFDQSxhQUFhO0FBQ1gsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsV0FBUyxpQkFBaUIsb0JBQW9CLE1BQU07QUFDbEQsUUFBSSxxQkFBcUI7QUFBQSxFQUMzQixDQUFDOyIsCiAgIm5hbWVzIjogWyJlc2NhcGVIdG1sIl0KfQo=
