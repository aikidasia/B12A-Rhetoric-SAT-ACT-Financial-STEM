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
  var SoundController = class {
    audio;
    loaded = false;
    bgmLoaded = false;
    bgmPlaying = false;
    fallbackPulseTimer = null;
    fallbackStep = 0;
    constructor(initialMuted = false) {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muted: initialMuted,
        muteStorageKey: "deadline_blueprint_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/bgm_focus.mp3",
          click: "assets/audio/sfx_click.wav",
          snap: "assets/audio/sfx_snap.wav",
          token: "assets/audio/sfx_token.wav",
          jam: "assets/audio/sfx_jam.wav",
          swap: "assets/audio/sfx_swap.wav",
          tick: "assets/audio/sfx_tick.wav",
          submit: "assets/audio/sfx_submit.wav"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmPlaying) {
        this.bgmPlaying = true;
        if (this.bgmLoaded) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        } else {
          this.startFallbackAmbient();
        }
      }
    }
    startFallbackAmbient() {
      if (this.fallbackPulseTimer !== null) return;
      const notes = [146.83, 174.61, 220, 196];
      this.fallbackPulseTimer = window.setInterval(() => {
        if (this.audio.isMuted() || !this.audio.context || !this.audio.bgmGain) return;
        if (this.audio.context.state !== "running") return;
        const ctx = this.audio.context;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(520, now);
        osc.type = "triangle";
        const freq = notes[this.fallbackStep % notes.length];
        this.fallbackStep++;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(1e-4, now);
        gain.gain.exponentialRampToValueAtTime(0.09, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 1.05);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.audio.bgmGain);
        osc.start(now);
        osc.stop(now + 1.1);
      }, 1150);
    }
    play(key, volume = 0.85) {
      this.audio.unlock();
      this.audio.playSfx(key, { volume, jitter: 0.03 });
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmPlaying) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    dispose() {
      if (this.fallbackPulseTimer !== null) {
        window.clearInterval(this.fallbackPulseTimer);
        this.fallbackPulseTimer = null;
      }
      this.audio.dispose();
    }
  };

  // src/bgCanvas.ts
  var BlueprintCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    particles = [];
    alertIntensity = 0;
    graceMode = false;
    progressRatio = 1;
    // 1 = full time, 0 = empty
    onResizeBound;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D context for blueprint canvas");
      this.ctx = ctx;
      this.onResizeBound = () => this.resize();
      window.addEventListener("resize", this.onResizeBound);
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    setMood(progressRatio, hasJam, graceMode) {
      this.progressRatio = Math.max(0, Math.min(1, progressRatio));
      this.graceMode = graceMode;
      const targetAlert = graceMode ? 1 : hasJam ? 0.72 : progressRatio < 0.2 ? 0.45 : 0;
      this.alertIntensity += (targetAlert - this.alertIntensity) * 0.12;
    }
    burst(x, y, color, count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const speed = 55 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3.2,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color
        });
      }
      if (this.particles.length > 160) {
        this.particles.splice(0, this.particles.length - 160);
      }
    }
    update(dt) {
      const safeDt = Math.min(0.1, Math.max(0, dt));
      this.elapsed += safeDt;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += safeDt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha = 1 - p.life / p.maxLife;
      }
    }
    render() {
      const { ctx, width, height } = this;
      const bgGrad = ctx.createRadialGradient(
        width * 0.52,
        height * 0.28,
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, "#121b2d");
      bgGrad.addColorStop(0.55, "#0b1120");
      bgGrad.addColorStop(1, "#060a14");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      const minor = 32;
      const major = 128;
      const driftY = this.elapsed * 6 % minor;
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.042)";
      ctx.beginPath();
      for (let x = 0; x <= width; x += minor) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = driftY; y <= height; y += minor) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.085)";
      ctx.beginPath();
      for (let x = 0; x <= width; x += major) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = this.elapsed * 6 % major; y <= height; y += major) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();
      const scanX = this.elapsed * 92 % (width + 260) - 130;
      const scanGrad = ctx.createLinearGradient(scanX - 110, 0, scanX + 110, 0);
      scanGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      scanGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.045)");
      scanGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(scanX - 110, 0, 220, height);
      const barColor = this.graceMode ? "rgba(244, 63, 94, 0.7)" : this.progressRatio < 0.25 ? "rgba(251, 191, 36, 0.65)" : "rgba(56, 189, 248, 0.55)";
      ctx.fillStyle = barColor;
      ctx.fillRect(0, 0, width * (this.graceMode ? 1 : this.progressRatio), 2.5);
      if (this.alertIntensity > 0.02) {
        const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * (this.graceMode ? 5.5 : 4.2));
        const a = this.alertIntensity * pulse * 0.22;
        const edgeGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          Math.min(width, height) * 0.35,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.72
        );
        edgeGrad.addColorStop(0, "rgba(244, 63, 94, 0)");
        edgeGrad.addColorStop(1, `rgba(244, 63, 94, ${a.toFixed(3)})`);
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, width, height);
      }
      for (const p of this.particles) {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    dispose() {
      window.removeEventListener("resize", this.onResizeBound);
    }
  };

  // src/prompts.ts
  var TOTAL_EXAM_MINUTES = 40;
  var SPRINT_DURATION_SECONDS = 300;
  var STARTING_REVISION_TOKENS = 3;
  var STARTING_BACKUP_TOKENS = 2;
  var SLOT_SPECS = [
    {
      id: "thesis",
      label: "Thesis",
      shortLabel: "THESIS",
      color: "#38bdf8",
      colorSoft: "rgba(56, 189, 248, 0.16)",
      defaultMinutes: 5,
      minMinutes: 2,
      maxMinutes: 10,
      idealMin: 4,
      idealMax: 6
    },
    {
      id: "body1",
      label: "Body Evidence 1",
      shortLabel: "BODY 1",
      color: "#34d399",
      colorSoft: "rgba(52, 211, 153, 0.16)",
      defaultMinutes: 11,
      minMinutes: 5,
      maxMinutes: 18,
      idealMin: 10,
      idealMax: 12
    },
    {
      id: "body2",
      label: "Body Evidence 2",
      shortLabel: "BODY 2",
      color: "#818cf8",
      colorSoft: "rgba(129, 140, 248, 0.16)",
      defaultMinutes: 11,
      minMinutes: 5,
      maxMinutes: 18,
      idealMin: 10,
      idealMax: 12
    },
    {
      id: "counterclaim",
      label: "Counterclaim",
      shortLabel: "COUNTER",
      color: "#fbbf24",
      colorSoft: "rgba(251, 191, 36, 0.16)",
      defaultMinutes: 9,
      minMinutes: 4,
      maxMinutes: 14,
      idealMin: 7,
      idealMax: 10
    },
    {
      id: "proofread",
      label: "3-Min Proofread",
      shortLabel: "PROOFREAD",
      color: "#fb7185",
      colorSoft: "rgba(251, 113, 133, 0.16)",
      defaultMinutes: 4,
      minMinutes: 1,
      maxMinutes: 8,
      idealMin: 3,
      idealMax: 5
    }
  ];
  var ESSAY_PROMPTS = [
    {
      id: "urban-transit",
      examTag: "AP LANG \xB7 ARGUMENT",
      title: "Car-Free Urban Corridors",
      promptText: "Many metropolitan planners propose converting downtown private-vehicle lanes into dedicated bus-rapid-transit and protected bike corridors. Argue a defensible position on whether cities should prioritize transit corridors over private car capacity.",
      cards: [
        {
          id: "ut-t1",
          slotType: "thesis",
          title: "Nuanced Throughput Thesis",
          snippet: "Prioritizing dedicated transit corridors over private lanes accelerates commuter throughput and curbs emissions, provided cities pair reallocated streets with off-peak freight access.",
          improvedSnippet: "Reallocating downtown lanes to rapid transit and micro-mobility multiplies commuter throughput and cuts particulate emissions, provided cities safeguard off-peak freight and ADA curb access.",
          quality: "strong",
          qualityNote: "Defensible line of reasoning with a clear qualifier.",
          weakness: {
            id: "w-ut-t1",
            label: "Passive Claim",
            detail: "Sharpen verb agency and name ADA accessibility in qualifier.",
            impact: "MED",
            points: 45,
            fixedSummary: "Active verb + precise ADA/freight scope locked in."
          }
        },
        {
          id: "ut-t2",
          slotType: "thesis",
          title: "Broad Opinion Thesis",
          snippet: "Public transit is good for cities and cars cause traffic, so downtown streets should probably have more buses and bikes.",
          improvedSnippet: "Public transit reduces congestion compared to private cars, so downtown streets should expand bus and bike lanes.",
          quality: "weak",
          qualityNote: "Vague claim lacks a structured line of reasoning."
        },
        {
          id: "ut-b1",
          slotType: "body1",
          title: "Lane-Capacity Metrics",
          snippet: "Source A demonstrates a single dedicated bus lane moves 4,200 commuters per hour versus 900 in single-occupancy sedans during peak rush.",
          improvedSnippet: "Source A proves a dedicated bus lane carries 4,200 riders/hr versus 900 in solo cars\u2014establishing that lane conversion expands, rather than restricts, economic access.",
          quality: "strong",
          qualityNote: "Concrete quantitative evidence tied to throughput.",
          weakness: {
            id: "w-ut-b1",
            label: "Missing Warrant",
            detail: "Connect the 4,200 riders/hr figure directly back to economic access.",
            impact: "HIGH",
            points: 75,
            fixedSummary: "Explicit warrant links throughput directly to downtown commerce."
          }
        },
        {
          id: "ut-b2",
          slotType: "body2",
          title: "Retail Foot-Traffic Study",
          snippet: "After 14th Street restricted private through-traffic, local storefront receipts rose 14% while bus speeds climbed 24% across six quarters.",
          improvedSnippet: "Furthermore, when 14th Street prioritized transit, storefront receipts rose 14% alongside 24% faster buses\u2014rebutting fears of retail decline.",
          quality: "strong",
          qualityNote: "Empirical case study reinforcing real-world viability.",
          weakness: {
            id: "w-ut-b2",
            label: "Weak Transition",
            detail: "Add a causal bridge from Body 1 capacity to retail vitality.",
            impact: "MED",
            points: 50,
            fixedSummary: "Causal transition bridges commuter capacity to merchant revenue."
          }
        },
        {
          id: "ut-b2-weak",
          slotType: "body2",
          title: "Personal Commute Anecdote",
          snippet: "Last summer I rode a bus downtown and it felt faster than parking, which shows most drivers would prefer bikes.",
          improvedSnippet: "Commuters who try rapid buses often prefer avoiding downtown parking fees.",
          quality: "weak",
          qualityNote: "Unsupported anecdote overgeneralizes to all drivers."
        },
        {
          id: "ut-c1",
          slotType: "counterclaim",
          title: "Suburban & Freight Concession",
          snippet: "Critics warn outer-ring commuters and delivery vans face longer detours; yet timed loading windows and park-and-ride hubs absorb 82% of displaced trips.",
          improvedSnippet: "Although suburban commuters and delivery fleets fear detours, timed off-peak loading windows and rail park-and-ride hubs absorb 82% of displaced trips without gridlock.",
          quality: "strong",
          qualityNote: "Acknowledges real constraint and refutes with concrete policy.",
          weakness: {
            id: "w-ut-c1",
            label: "Unsourced Stat",
            detail: "Attribute the 82% mode-shift figure to Source C municipal audit.",
            impact: "HIGH",
            points: 70,
            fixedSummary: "Source C audit citation added to anchor rebuttal."
          }
        },
        {
          id: "ut-c2-weak",
          slotType: "counterclaim",
          title: "Dismissive Rebuttal",
          snippet: "Some people still like driving their cars, but they are simply wrong because climate change is more important.",
          improvedSnippet: "Drivers value convenience, yet environmental goals outweigh private lane demand.",
          quality: "weak",
          qualityNote: "Strawman dismissal weakens rhetorical credibility."
        },
        {
          id: "ut-p1",
          slotType: "proofread",
          title: "3-Min Syntax & Rubric Sweep",
          snippet: "Verify thesis-to-topic alignment, tighten passive verbs, check Source A/C citations, and confirm concluding implication avoids mere summary.",
          improvedSnippet: "Final pass: verify thesis-topic echo, prune passive verbs, audit Source A/C citations, and sharpen closing policy implication.",
          quality: "strong",
          qualityNote: "Targeted high-yield proofreading checklist.",
          weakness: {
            id: "w-ut-p1",
            label: "Run-On Syntax",
            detail: "Tighten closing checklist clause for crisp parallel structure.",
            impact: "LOW",
            points: 30,
            fixedSummary: "Parallel imperative checklist finalized."
          }
        }
      ],
      backupQuotes: [
        {
          id: "bq-ut-1",
          sourceTag: "SRC D \xB7 METRO AUDIT",
          quote: "Dedicated BRT corridors cut corridor crash rates by 31% and stabilized on-time reliability at 94%.",
          targetSlots: ["body1", "body2", "counterclaim"]
        },
        {
          id: "bq-ut-2",
          sourceTag: "SRC E \xB7 CHAMBER DATA",
          quote: "Pedestrian-priority blocks generated $1.4M more annual sales tax per mile than adjacent arterial roads.",
          targetSlots: ["body1", "body2", "counterclaim"]
        },
        {
          id: "bq-ut-3",
          sourceTag: "SRC F \xB7 FREIGHT LOG",
          quote: "Nighttime curb-reservation zones reduced commercial delivery idling by 41% across pilot districts.",
          targetSlots: ["body1", "body2", "counterclaim"]
        }
      ]
    },
    {
      id: "algo-news",
      examTag: "SAT \xB7 ANALYTICAL",
      title: "Algorithmic News & Civic Literacy",
      promptText: "Engagement-ranked feeds now serve as the primary news gateway for a majority of young voters. Analyze whether algorithmic curation degrades civic literacy or can be redesigned to broaden informed public debate.",
      cards: [
        {
          id: "an-t1",
          slotType: "thesis",
          title: "Incentive-Design Thesis",
          snippet: "Engagement-driven feeds erode civic literacy by rewarding outrage over context, yet transparent bridging-rank algorithms can restore cross-partisan exposure.",
          improvedSnippet: "Because engagement feeds monetize outrage over nuance, they erode civic literacy\u2014requiring transparent bridging-rank defaults to restore cross-partisan debate.",
          quality: "strong",
          qualityNote: "Causal thesis linking platform incentives to a testable remedy.",
          weakness: {
            id: "w-an-t1",
            label: "Passive Claim",
            detail: "Clarify the causal link between monetization and outrage.",
            impact: "MED",
            points: 45,
            fixedSummary: "Causal monetization link sharpened in thesis."
          }
        },
        {
          id: "an-t2",
          slotType: "thesis",
          title: "Generic Tech Thesis",
          snippet: "Social media has both pros and cons for news readers, so everyone should try to read more carefully online.",
          improvedSnippet: "Social media shapes news habits in mixed ways, making careful reading essential.",
          quality: "weak",
          qualityNote: "Fence-sitting claim avoids taking an analytical stance."
        },
        {
          id: "an-b1",
          slotType: "body1",
          title: "Retention vs. Verification Data",
          snippet: "Field experiments show emotionally charged headlines earn 2.6x higher reshare velocity than corrected policy explainers.",
          improvedSnippet: "Field experiments show outrage-framed headlines travel 2.6x faster than policy explainers, proving ranking weights structurally starve nuanced civic reporting.",
          quality: "strong",
          qualityNote: "Empirical contrast exposing structural amplification bias.",
          weakness: {
            id: "w-an-b1",
            label: "Missing Warrant",
            detail: "Explain how reshare velocity alters newsroom editorial incentives.",
            impact: "HIGH",
            points: 75,
            fixedSummary: "Warrant ties velocity metrics to newsroom coverage shifts."
          }
        },
        {
          id: "an-b2",
          slotType: "body2",
          title: "Bridging-Rank Pilot Results",
          snippet: "Platforms testing consensus-weighted replies saw a 38% drop in partisan hostility without lowering weekly active readership.",
          improvedSnippet: "By contrast, pilots weighting cross-group consensus cut hostile replies 38% while preserving retention\u2014demonstrating literacy and viability can coexist.",
          quality: "strong",
          qualityNote: "Shows actionable redesign evidence rather than fatalism.",
          weakness: {
            id: "w-an-b2",
            label: "Weak Transition",
            detail: "Add contrastive pivot from outrage problem to redesign proof.",
            impact: "MED",
            points: 50,
            fixedSummary: "Contrastive pivot smoothly links diagnosis to solution."
          }
        },
        {
          id: "an-b2-weak",
          slotType: "body2",
          title: "Nostalgic Print Comparison",
          snippet: "In the past, newspapers were always completely objective and nobody argued about politics at dinner.",
          improvedSnippet: "Traditional print newspapers offered a shared civic baseline for readers.",
          quality: "weak",
          qualityNote: "Historically inaccurate romanticization weakens ethos."
        },
        {
          id: "an-c1",
          slotType: "counterclaim",
          title: "Self-Selection Counterargument",
          snippet: "Skeptics argue users self-select into partisan silos regardless of code; however, chronological-feed audits still reveal 29% wider source diversity.",
          improvedSnippet: "While skeptics note readers self-select into ideological silos, Stanford chronological-feed audits confirm removing engagement boosts widens source diversity by 29%.",
          quality: "strong",
          qualityNote: "Engages strongest counter-evidence with controlled audit data.",
          weakness: {
            id: "w-an-c1",
            label: "Unsourced Stat",
            detail: "Cite the Stanford chronological-feed audit for the 29% figure.",
            impact: "HIGH",
            points: 70,
            fixedSummary: "Audit provenance anchored to substantiate rebuttal."
          }
        },
        {
          id: "an-c2-weak",
          slotType: "counterclaim",
          title: "Ban-All-Phones Rebuttal",
          snippet: "Some claim algorithms help discovery, so the only solution is banning smartphones for anyone under 25.",
          improvedSnippet: "Algorithms aid discovery, yet strict age limits remain debated.",
          quality: "weak",
          qualityNote: "Extreme policy leap disconnected from thesis."
        },
        {
          id: "an-p1",
          slotType: "proofread",
          title: "3-Min Precision & Tone Check",
          snippet: "Eliminate loaded adjectives, verify data attribution in Body 1 and Counterclaim, and tighten concluding civic-design takeaway.",
          improvedSnippet: "Final pass: neutralize loaded phrasing, verify study citations, and ensure closing takeaway echoes bridging-rank thesis.",
          quality: "strong",
          qualityNote: "Preserves analytical objectivity and rubric alignment.",
          weakness: {
            id: "w-an-p1",
            label: "Run-On Syntax",
            detail: "Streamline checklist verbs into crisp parallel items.",
            impact: "LOW",
            points: 30,
            fixedSummary: "Concise parallel proofreading checklist locked."
          }
        }
      ],
      backupQuotes: [
        {
          id: "bq-an-1",
          sourceTag: "SRC D \xB7 PEW BRIEF",
          quote: "Readers exposed to context-label prompts were 44% less likely to share unverified election claims.",
          targetSlots: ["body1", "body2", "counterclaim"]
        },
        {
          id: "bq-an-2",
          sourceTag: "SRC E \xB7 LAB STUDY",
          quote: "Downranking high-anger keywords reduced affective polarization scores by 0.4 standard deviations in four weeks.",
          targetSlots: ["body1", "body2", "counterclaim"]
        },
        {
          id: "bq-an-3",
          sourceTag: "SRC F \xB7 NEWS AUDIT",
          quote: "Local civic-budget explainers gained 61% higher completion rates when surfaced via topic-balance tabs.",
          targetSlots: ["body1", "body2", "counterclaim"]
        }
      ]
    },
    {
      id: "right-to-repair",
      examTag: "GED \xB7 EXTENDED RESPONSE",
      title: "Right-to-Repair Electronics Mandate",
      promptText: "Lawmakers are debating whether electronics manufacturers must supply independent repair shops and consumers with official parts, manuals, and diagnostic tools. Evaluate the economic and environmental stakes and defend a clear stance.",
      cards: [
        {
          id: "rr-t1",
          slotType: "thesis",
          title: "Lifecycle-Value Thesis",
          snippet: "Mandating right-to-repair access extends device lifespans and lowers household costs while curbing e-waste, as long as safety-critical batteries keep certification standards.",
          improvedSnippet: "Enacting right-to-repair laws cuts household replacement costs and toxic e-waste by extending device lifespans, provided high-voltage batteries retain safety certification.",
          quality: "strong",
          qualityNote: "Balances economic, environmental, and safety dimensions.",
          weakness: {
            id: "w-rr-t1",
            label: "Passive Claim",
            detail: "Lead with stronger policy action verb and explicit cost-waste pairing.",
            impact: "MED",
            points: 45,
            fixedSummary: "Active thesis framing pairs household savings with e-waste cut."
          }
        },
        {
          id: "rr-t2",
          slotType: "thesis",
          title: "One-Sided Slogan Thesis",
          snippet: "Tech companies are greedy and phones break too fast, so every device should be free to fix forever.",
          improvedSnippet: "Repair restrictions raise consumer costs and shorten phone lifespans.",
          quality: "weak",
          qualityNote: "Inflammatory tone lacks realistic policy framing."
        },
        {
          id: "rr-b1",
          slotType: "body1",
          title: "E-Waste Lifecycle Impact",
          snippet: "Extending smartphone service life by just 18 months prevents 4.2 million metric tons of annual CO2-equivalent emissions.",
          improvedSnippet: "Extending smartphone lifespans by 18 months prevents 4.2M metric tons of CO2e yearly\u2014making parts availability the fastest lever to curb consumer e-waste.",
          quality: "strong",
          qualityNote: "Quantifies environmental upside with clear causal mechanism.",
          weakness: {
            id: "w-rr-b1",
            label: "Missing Warrant",
            detail: "Link the 18-month lifespan stat directly to independent parts access.",
            impact: "HIGH",
            points: 75,
            fixedSummary: "Warrant connects independent parts availability to emissions drop."
          }
        },
        {
          id: "rr-b2",
          slotType: "body2",
          title: "Household & Small-Shop Savings",
          snippet: "Independent repair competition lowered screen and battery replacement bills by 34% in states with parts-access laws.",
          improvedSnippet: "Beyond environmental gains, open parts competition slashed screen and battery repair bills by 34%, revitalizing neighborhood repair shops.",
          quality: "strong",
          qualityNote: "Direct economic evidence supporting consumers and local shops.",
          weakness: {
            id: "w-rr-b2",
            label: "Weak Transition",
            detail: "Bridge from environmental impact in Body 1 to household economics.",
            impact: "MED",
            points: 50,
            fixedSummary: "Additive transition bridges ecology to consumer savings."
          }
        },
        {
          id: "rr-b2-weak",
          slotType: "body2",
          title: "Unverified Rumor Card",
          snippet: "Everyone online says companies secretly slow down old devices on purpose every September.",
          improvedSnippet: "Many consumers suspect software updates shorten older hardware lifespans.",
          quality: "weak",
          qualityNote: "Hearsay weakens formal evidentiary standards."
        },
        {
          id: "rr-c1",
          slotType: "counterclaim",
          title: "IP & Security Rebuttal",
          snippet: "Manufacturers warn open diagnostics risk trade secrets and malware; yet auto-industry OBD-II standards prove modular diagnostics protect IP safely.",
          improvedSnippet: "Though manufacturers warn open diagnostics risk IP leaks, three decades of automotive OBD-II standards prove standardized repair access protects security.",
          quality: "strong",
          qualityNote: "Powerful real-world analogy refuting industry objection.",
          weakness: {
            id: "w-rr-c1",
            label: "Unsourced Stat",
            detail: "Anchor the OBD-II precedent with its 30-year regulatory track record.",
            impact: "HIGH",
            points: 70,
            fixedSummary: "30-year automotive OBD-II regulatory precedent cited."
          }
        },
        {
          id: "rr-c2-weak",
          slotType: "counterclaim",
          title: "Off-Topic Counterclaim",
          snippet: "Some people prefer laptops over tablets, which shows electronics markets are complicated.",
          improvedSnippet: "Consumer hardware preferences vary widely across product categories.",
          quality: "weak",
          qualityNote: "Does not address the opposition\u2019s actual argument."
        },
        {
          id: "rr-p1",
          slotType: "proofread",
          title: "3-Min Clarity & Citation Pass",
          snippet: "Confirm thesis qualifier matches Counterclaim, check metric units (CO2e), and tighten sentence variety in conclusion.",
          improvedSnippet: "Final pass: align thesis qualifier with rebuttal, verify CO2e units, and polish concluding synthesis.",
          quality: "strong",
          qualityNote: "High-value final review for exam rubric mastery.",
          weakness: {
            id: "w-rr-p1",
            label: "Run-On Syntax",
            detail: "Tighten final checklist wording for fast exam execution.",
            impact: "LOW",
            points: 30,
            fixedSummary: "Crisp three-point proofread sequence confirmed."
          }
        }
      ],
      backupQuotes: [
        {
          id: "bq-rr-1",
          sourceTag: "SRC D \xB7 FTC REPORT",
          quote: "The FTC found scant evidence that independent hardware repairs compromise consumer cybersecurity.",
          targetSlots: ["body1", "body2", "counterclaim"]
        },
        {
          id: "bq-rr-2",
          sourceTag: "SRC E \xB7 EPA BRIEF",
          quote: "Over 78% of discarded consumer electronics remain repairable with sub-$40 modular components.",
          targetSlots: ["body1", "body2", "counterclaim"]
        },
        {
          id: "bq-rr-3",
          sourceTag: "SRC F \xB7 STATE AUDIT",
          quote: "Mandatory parts-availability rules added 1,800 certified technician jobs across pilot counties in two years.",
          targetSlots: ["body1", "body2", "counterclaim"]
        }
      ]
    }
  ];

  // src/scoring.ts
  function computeScoreBreakdown(prompt, slots, timeRemainingSeconds, inGracePeriod, graceSeconds) {
    let outlineScore = 0;
    const outlineMax = 400;
    const outlineDetails = [];
    let filledCount = 0;
    let strongCount = 0;
    for (const spec of SLOT_SPECS) {
      const slot = slots[spec.id];
      if (!slot || !slot.cardId) {
        outlineDetails.push(`Missing ${spec.label} (-80)`);
        continue;
      }
      filledCount++;
      const card = prompt.cards.find((c) => c.id === slot.cardId);
      if (card?.quality === "strong") {
        strongCount++;
        outlineScore += 80;
      } else {
        outlineScore += 44;
        outlineDetails.push(`${spec.shortLabel}: Weak/generic card (+44/80)`);
      }
    }
    if (filledCount === SLOT_SPECS.length && strongCount === SLOT_SPECS.length) {
      outlineDetails.unshift("All 5 skeleton sections locked with high-impact arguments");
    } else if (filledCount === SLOT_SPECS.length) {
      outlineDetails.unshift(`All 5 sections placed (${strongCount}/5 strong picks)`);
    }
    let pacingScore = 0;
    const pacingMax = 250;
    const pacingDetails = [];
    const totalMins = SLOT_SPECS.reduce((acc, s) => acc + (slots[s.id]?.minutes ?? 0), 0);
    const diffFrom40 = Math.abs(totalMins - TOTAL_EXAM_MINUTES);
    if (diffFrom40 === 0) {
      pacingScore += 100;
      pacingDetails.push("Exact 40-minute exam budget balanced (+100)");
    } else if (diffFrom40 <= 2) {
      pacingScore += 75;
      pacingDetails.push(`Total budget ${totalMins}m (off by ${diffFrom40}m, +75/100)`);
    } else if (diffFrom40 <= 5) {
      pacingScore += 45;
      pacingDetails.push(`Total budget ${totalMins}m (off by ${diffFrom40}m, +45/100)`);
    } else {
      pacingScore += 15;
      pacingDetails.push(`Total budget ${totalMins}m severely off 40m target (+15/100)`);
    }
    let idealHits = 0;
    for (const spec of SLOT_SPECS) {
      const mins = slots[spec.id]?.minutes ?? 0;
      const hasCard = Boolean(slots[spec.id]?.cardId);
      if (!hasCard) continue;
      if (mins >= spec.idealMin && mins <= spec.idealMax) {
        pacingScore += 30;
        idealHits++;
      } else if (Math.abs(mins - spec.idealMin) <= 2 || Math.abs(mins - spec.idealMax) <= 2) {
        pacingScore += 18;
        pacingDetails.push(`${spec.shortLabel} (${mins}m) slightly outside ${spec.idealMin}-${spec.idealMax}m band`);
      } else {
        pacingScore += 6;
        pacingDetails.push(`${spec.shortLabel} (${mins}m) imbalanced vs ${spec.idealMin}-${spec.idealMax}m ideal`);
      }
    }
    if (idealHits === SLOT_SPECS.length) {
      pacingDetails.push("All 5 sections inside optimal exam pacing bands (+150)");
    }
    const proofMins = slots["proofread"]?.minutes ?? 0;
    if (proofMins < 3) {
      pacingScore = Math.max(0, pacingScore - 25);
      pacingDetails.push("Proofread under 3-minute minimum (-25)");
    }
    let revisionScore = 100;
    const revisionMax = 350;
    const revisionDetails = [];
    let fixedCount = 0;
    let totalWeaknesses = 0;
    let unresolvedJams = 0;
    let resolvedJams = 0;
    for (const spec of SLOT_SPECS) {
      const slot = slots[spec.id];
      if (!slot || !slot.cardId) continue;
      if (slot.weakness) {
        totalWeaknesses++;
        if (slot.weakness.fixed) {
          fixedCount++;
          revisionScore += slot.weakness.points;
        } else {
          revisionDetails.push(`Unfixed ${slot.weakness.label} on ${spec.shortLabel}`);
        }
      }
      if (slot.jammed) {
        unresolvedJams++;
        revisionScore -= 90;
        revisionDetails.push(`Unresolved Evidence Jam on ${spec.shortLabel} (-90)`);
      } else if (slot.jamResolvedWith) {
        resolvedJams++;
        revisionScore += 55;
        revisionDetails.push(`Evidence Jam swapped cleanly on ${spec.shortLabel} (+55)`);
      }
    }
    if (fixedCount > 0) {
      revisionDetails.unshift(`Patched ${fixedCount}/${totalWeaknesses} structural weaknesses with Revision Tokens`);
    } else if (totalWeaknesses > 0) {
      revisionDetails.unshift("No Revision Tokens spent on structural weaknesses");
    }
    if (resolvedJams === 0 && unresolvedJams === 0) {
      revisionScore += 25;
    }
    revisionScore = Math.max(0, Math.min(revisionMax, revisionScore));
    const baseTotal = outlineScore + pacingScore + revisionScore;
    let multiplier = 1;
    let multiplierLabel = "1.00\xD7 On-Time Finish";
    if (inGracePeriod) {
      const penalty = Math.min(0.5, 0.2 + graceSeconds * 5e-3);
      multiplier = Number((1 - penalty).toFixed(2));
      multiplierLabel = `${multiplier.toFixed(2)}\xD7 Grace Penalty (+${Math.ceil(graceSeconds)}s overtime)`;
    } else if (timeRemainingSeconds >= 180) {
      multiplier = 1.25;
      multiplierLabel = "1.25\xD7 Lightning Architect Bonus";
    } else if (timeRemainingSeconds >= 120) {
      multiplier = 1.18;
      multiplierLabel = "1.18\xD7 Ahead-of-Pace Bonus";
    } else if (timeRemainingSeconds >= 60) {
      multiplier = 1.1;
      multiplierLabel = "1.10\xD7 Buffer Time Bonus";
    } else if (timeRemainingSeconds > 0) {
      multiplier = 1.04;
      multiplierLabel = "1.04\xD7 Clutch Finish Bonus";
    }
    const finalScore = Math.round(baseTotal * multiplier);
    let grade = "D";
    let gradeColor = "#f87171";
    if (finalScore >= 1020) {
      grade = "S";
      gradeColor = "#38bdf8";
    } else if (finalScore >= 900) {
      grade = "A+";
      gradeColor = "#34d399";
    } else if (finalScore >= 800) {
      grade = "A";
      gradeColor = "#4ade80";
    } else if (finalScore >= 700) {
      grade = "B+";
      gradeColor = "#a78bfa";
    } else if (finalScore >= 600) {
      grade = "B";
      gradeColor = "#fbbf24";
    } else if (finalScore >= 460) {
      grade = "C";
      gradeColor = "#fb923c";
    }
    return {
      outlineScore,
      outlineMax,
      outlineDetails,
      pacingScore,
      pacingMax,
      pacingDetails,
      revisionScore,
      revisionMax,
      revisionDetails,
      baseTotal,
      multiplier,
      multiplierLabel,
      inGracePeriod,
      graceSeconds,
      timeRemainingSeconds,
      finalScore,
      grade,
      gradeColor
    };
  }

  // src/main.ts
  var DEFAULT_PROFILE = {
    schemaVersion: 1,
    bestScore: 0,
    sprintsCompleted: 0,
    bestGrade: "\u2014",
    muted: false
  };
  var JAM_REASONS = [
    "Source quote flagged as misattributed \u2014 swap in a verified Backup Quote!",
    "Dataset citation invalidated by rubric check \u2014 replace with Scratchpad Backup!"
  ];
  var DeadlineBlueprintApp = class {
    bg;
    sound;
    profile = { ...DEFAULT_PROFILE };
    screen = "title";
    paused = false;
    promptIndex = 0;
    prompt = ESSAY_PROMPTS[0];
    timeRemaining = SPRINT_DURATION_SECONDS;
    graceSeconds = 0;
    inGracePeriod = false;
    elapsedSprint = 0;
    lastTickSecond = -1;
    revisionTokens = STARTING_REVISION_TOKENS;
    backupTokens = STARTING_BACKUP_TOKENS;
    slots = this.createInitialSlots();
    backupQuotes = [];
    selectedCardId = null;
    draggingCardId = null;
    draggingBackupId = null;
    jamsTriggered = 0;
    nextJamAt = 32;
    // triggers ~32s into sprint once eligible slot is filled
    lastBreakdown = null;
    lastScore = 0;
    rafId = 0;
    lastFrameTs = 0;
    toastTimer = null;
    // DOM references
    elApp = document.getElementById("app");
    elExamTag = document.getElementById("hud-exam-tag");
    elClockPill = document.getElementById("clock-pill");
    elClockLabel = document.getElementById("clock-label");
    elClockValue = document.getElementById("clock-value");
    elMultPill = document.getElementById("mult-pill");
    elRevCount = document.getElementById("rev-count");
    elBakCount = document.getElementById("bak-count");
    elMuteBtn = document.getElementById("mute-btn");
    elLockInBtn = document.getElementById("lockin-btn");
    elPromptText = document.getElementById("prompt-text");
    elBudgetBadge = document.getElementById("budget-badge");
    elDeckList = document.getElementById("deck-list");
    elDeckHint = document.getElementById("deck-hint");
    elScratchpadPanel = document.getElementById("scratchpad-panel");
    elScratchpadHint = document.getElementById("scratchpad-hint");
    elScratchpadList = document.getElementById("scratchpad-list");
    elTimelineStatus = document.getElementById("timeline-status");
    elStackedBar = document.getElementById("stacked-bar");
    elJamBanner = document.getElementById("jam-banner");
    elJamBannerText = document.getElementById("jam-banner-text");
    elTimelineSlots = document.getElementById("timeline-slots");
    elTitleOverlay = document.getElementById("title-overlay");
    elPromptOptions = document.getElementById("prompt-options");
    elBestRecord = document.getElementById("best-record");
    elStartBtn = document.getElementById("start-btn");
    elScoreOverlay = document.getElementById("score-overlay");
    elScoreGrade = document.getElementById("score-grade");
    elScoreFinal = document.getElementById("score-final");
    elScoreMult = document.getElementById("score-mult");
    elScoreBest = document.getElementById("score-best");
    elBreakdownGrid = document.getElementById("breakdown-grid");
    elInspectBtn = document.getElementById("inspect-btn");
    elNewSprintBtn = document.getElementById("new-sprint-btn");
    elToast = document.getElementById("toast");
    constructor() {
      const canvas = document.getElementById("bg-canvas");
      this.bg = new BlueprintCanvas(canvas);
      this.sound = new SoundController(false);
      this.bindEvents();
      this.registerWindowHandle();
      this.renderPromptOptions();
      this.loadPrompt(0);
      this.renderAll();
      if (window.matchMedia("(pointer: coarse)").matches) {
        this.elDeckHint.textContent = "Tap card to place on track";
      }
      void this.initAsync();
      this.startLoop();
    }
    async initAsync() {
      await this.sound.preload();
      try {
        const saved = await loadState("deadline_blueprint_profile", DEFAULT_PROFILE);
        if (saved && typeof saved === "object") {
          this.profile = {
            ...DEFAULT_PROFILE,
            ...saved,
            bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
            sprintsCompleted: Number.isFinite(saved.sprintsCompleted) ? saved.sprintsCompleted : 0
          };
        }
      } catch {
        this.profile = { ...DEFAULT_PROFILE };
      }
      this.updateBestDisplays();
      this.updateMuteButton();
    }
    createInitialSlots() {
      const out = {};
      for (const spec of SLOT_SPECS) {
        out[spec.id] = {
          slotId: spec.id,
          cardId: null,
          minutes: spec.defaultMinutes,
          weakness: null,
          jammed: false,
          jamReason: null,
          jamResolvedWith: null
        };
      }
      return out;
    }
    loadPrompt(index) {
      this.promptIndex = (index % ESSAY_PROMPTS.length + ESSAY_PROMPTS.length) % ESSAY_PROMPTS.length;
      this.prompt = ESSAY_PROMPTS[this.promptIndex];
      this.slots = this.createInitialSlots();
      this.backupQuotes = this.prompt.backupQuotes.map((q) => ({ ...q, used: false }));
      this.revisionTokens = STARTING_REVISION_TOKENS;
      this.backupTokens = STARTING_BACKUP_TOKENS;
      this.timeRemaining = SPRINT_DURATION_SECONDS;
      this.graceSeconds = 0;
      this.inGracePeriod = false;
      this.elapsedSprint = 0;
      this.lastTickSecond = -1;
      this.jamsTriggered = 0;
      this.nextJamAt = 32;
      this.selectedCardId = null;
      this.lastBreakdown = null;
    }
    bindEvents() {
      this.elStartBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("snap", 0.8);
        this.startSprint(this.promptIndex);
      });
      this.elLockInBtn.addEventListener("click", () => {
        if (this.screen === "playing") {
          this.lockInBlueprint();
        } else if (this.screen === "gameover" && this.lastBreakdown) {
          this.elScoreOverlay.classList.remove("hidden");
        }
      });
      this.elMuteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.profile.muted = muted;
        this.updateMuteButton();
        void saveState("deadline_blueprint_profile", this.profile);
      });
      this.elInspectBtn.addEventListener("click", () => {
        this.sound.play("click", 0.7);
        this.elScoreOverlay.classList.add("hidden");
      });
      this.elNewSprintBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("snap", 0.8);
        this.startSprint(this.promptIndex + 1);
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.elMuteBtn.click();
        } else if (e.key === "Enter" && this.screen === "title") {
          this.elStartBtn.click();
        }
      });
    }
    startSprint(promptIdx) {
      if (typeof promptIdx === "number") {
        this.loadPrompt(promptIdx);
      } else {
        this.loadPrompt(this.promptIndex);
      }
      this.screen = "playing";
      this.paused = false;
      this.elApp.classList.remove("app-hidden");
      this.elTitleOverlay.classList.add("hidden");
      this.elScoreOverlay.classList.add("hidden");
      this.elLockInBtn.textContent = "Lock In Blueprint";
      this.renderPromptOptions();
      this.renderAll();
      this.bg.burst(window.innerWidth * 0.5, window.innerHeight * 0.12, "#38bdf8", 22);
    }
    getPlacedCount() {
      return SLOT_SPECS.reduce((acc, s) => acc + (this.slots[s.id].cardId ? 1 : 0), 0);
    }
    getTotalMinutes() {
      return SLOT_SPECS.reduce((acc, s) => acc + this.slots[s.id].minutes, 0);
    }
    getActiveJamSlot() {
      for (const s of SLOT_SPECS) {
        if (this.slots[s.id].jammed) return s.id;
      }
      return null;
    }
    placeCard(cardId, targetSlotId, clientX, clientY) {
      if (this.screen !== "playing") return;
      const card = this.prompt.cards.find((c) => c.id === cardId);
      if (!card) return;
      const slotId = targetSlotId ?? card.slotType;
      if (slotId !== card.slotType) {
        const targetSpec = SLOT_SPECS.find((s) => s.id === card.slotType);
        this.showToast(`That card belongs in ${targetSpec?.label ?? card.slotType}!`);
        return;
      }
      const slot = this.slots[slotId];
      if (slot.cardId === card.id) {
        this.selectedCardId = null;
        this.renderAll();
        return;
      }
      slot.cardId = card.id;
      slot.weakness = card.weakness ? { ...card.weakness, fixed: false } : null;
      slot.jammed = false;
      slot.jamReason = null;
      slot.jamResolvedWith = null;
      this.selectedCardId = null;
      this.sound.play("snap", 0.85);
      const spec = SLOT_SPECS.find((s) => s.id === slotId);
      this.bg.burst(
        clientX ?? window.innerWidth * 0.65,
        clientY ?? window.innerHeight * 0.45,
        spec?.color ?? "#38bdf8",
        18
      );
      this.renderAll();
    }
    clearSlot(slotId) {
      if (this.screen !== "playing") return;
      const slot = this.slots[slotId];
      if (!slot.cardId) return;
      slot.cardId = null;
      slot.weakness = null;
      slot.jammed = false;
      slot.jamReason = null;
      slot.jamResolvedWith = null;
      this.sound.play("click", 0.7);
      this.renderAll();
    }
    adjustMinutes(slotId, delta) {
      if (this.screen !== "playing") return;
      const spec = SLOT_SPECS.find((s) => s.id === slotId);
      if (!spec) return;
      const slot = this.slots[slotId];
      const next = Math.max(spec.minMinutes, Math.min(spec.maxMinutes, slot.minutes + delta));
      if (next === slot.minutes) return;
      slot.minutes = next;
      this.sound.play("click", 0.65);
      this.renderHudAndMeter();
      this.renderTimelineSlots();
    }
    fixWeakness(slotId, clientX, clientY) {
      if (this.screen !== "playing") return;
      const slot = this.slots[slotId];
      if (!slot.weakness || slot.weakness.fixed) return;
      if (this.revisionTokens <= 0) {
        this.showToast("No Revision Tokens left!");
        return;
      }
      this.revisionTokens--;
      slot.weakness.fixed = true;
      this.sound.play("token", 0.9);
      this.bg.burst(
        clientX ?? window.innerWidth * 0.68,
        clientY ?? window.innerHeight * 0.48,
        "#34d399",
        24
      );
      this.showToast(`Patched: ${slot.weakness.label} (+${slot.weakness.points} pts)`);
      this.renderAll();
    }
    triggerEvidenceJam() {
      if (this.screen !== "playing") return false;
      if (this.getActiveJamSlot()) return false;
      const candidates = ["body1", "body2", "counterclaim"].filter(
        (id) => Boolean(this.slots[id].cardId) && !this.slots[id].jamResolvedWith
      );
      if (candidates.length === 0) return false;
      const chosen = candidates[this.jamsTriggered % candidates.length];
      const slot = this.slots[chosen];
      slot.jammed = true;
      slot.jamReason = JAM_REASONS[this.jamsTriggered % JAM_REASONS.length];
      this.jamsTriggered++;
      this.sound.play("jam", 0.9);
      this.bg.burst(window.innerWidth * 0.55, window.innerHeight * 0.35, "#f43f5e", 26);
      const spec = SLOT_SPECS.find((s) => s.id === chosen);
      this.showToast(`EVIDENCE JAM on ${spec?.label ?? chosen}! Swap a Backup Quote.`);
      this.renderAll();
      return true;
    }
    resolveJamWithBackup(backupId, clientX, clientY) {
      if (this.screen !== "playing") return;
      const jammedSlotId = this.getActiveJamSlot();
      if (!jammedSlotId) {
        this.showToast("No active Evidence Jam right now.");
        return;
      }
      if (this.backupTokens <= 0) {
        this.showToast("No Backup Tokens remaining!");
        return;
      }
      const quote = backupId ? this.backupQuotes.find((b) => b.id === backupId && !b.used) : this.backupQuotes.find((b) => !b.used);
      if (!quote) {
        this.showToast("No unused Backup Quotes available.");
        return;
      }
      quote.used = true;
      this.backupTokens--;
      const slot = this.slots[jammedSlotId];
      slot.jammed = false;
      slot.jamReason = null;
      slot.jamResolvedWith = `${quote.sourceTag}: ${quote.quote}`;
      this.sound.play("swap", 0.92);
      this.bg.burst(
        clientX ?? window.innerWidth * 0.65,
        clientY ?? window.innerHeight * 0.45,
        "#fbbf24",
        24
      );
      this.showToast(`Evidence Jam cleared with ${quote.sourceTag}!`);
      this.renderAll();
    }
    lockInBlueprint() {
      if (this.screen !== "playing") return;
      const breakdown = computeScoreBreakdown(
        this.prompt,
        this.slots,
        this.timeRemaining,
        this.inGracePeriod,
        this.graceSeconds
      );
      this.lastBreakdown = breakdown;
      this.lastScore = breakdown.finalScore;
      this.screen = "gameover";
      this.sound.play("submit", 0.95);
      this.bg.burst(window.innerWidth * 0.5, window.innerHeight * 0.45, breakdown.gradeColor, 38);
      this.profile.sprintsCompleted++;
      if (breakdown.finalScore > this.profile.bestScore) {
        this.profile.bestScore = breakdown.finalScore;
        this.profile.bestGrade = breakdown.grade;
      }
      void saveState("deadline_blueprint_profile", this.profile);
      this.updateBestDisplays();
      this.elLockInBtn.textContent = "View Audit";
      this.renderScoreModal(breakdown);
      this.elScoreOverlay.classList.remove("hidden");
      this.syncWindowState();
    }
    stepSimulation(dt) {
      this.bg.update(dt);
      if (this.screen === "playing" && !this.paused) {
        this.elapsedSprint += dt;
        if (!this.inGracePeriod) {
          this.timeRemaining = Math.max(0, this.timeRemaining - dt);
          const sec = Math.ceil(this.timeRemaining);
          if (sec <= 20 && sec > 0 && sec !== this.lastTickSecond) {
            this.lastTickSecond = sec;
            this.sound.play("tick", 0.45);
          }
          if (this.timeRemaining <= 0) {
            this.inGracePeriod = true;
            this.graceSeconds = 0;
            this.sound.play("jam", 0.85);
            this.showToast("Time expired! Entered GRACE PERIOD (score penalty active).");
          }
        } else {
          this.graceSeconds += dt;
          const gSec = Math.floor(this.graceSeconds);
          if (gSec !== this.lastTickSecond) {
            this.lastTickSecond = gSec;
            if (gSec % 5 === 0) this.sound.play("tick", 0.35);
          }
        }
        if (this.jamsTriggered < 2 && this.elapsedSprint >= this.nextJamAt && !this.getActiveJamSlot()) {
          if (this.getPlacedCount() >= 2) {
            const fired = this.triggerEvidenceJam();
            if (fired) {
              this.nextJamAt = this.elapsedSprint + 68;
            }
          }
        }
        this.updateClockDisplay();
      }
      const ratio = this.inGracePeriod ? 0 : this.timeRemaining / SPRINT_DURATION_SECONDS;
      this.bg.setMood(ratio, Boolean(this.getActiveJamSlot()), this.inGracePeriod);
      this.syncWindowState();
    }
    startLoop() {
      const tick = (ts) => {
        if (!this.lastFrameTs) this.lastFrameTs = ts;
        const dt = Math.min(0.1, Math.max(0, (ts - this.lastFrameTs) / 1e3));
        this.lastFrameTs = ts;
        this.stepSimulation(dt);
        this.bg.render();
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }
    // ---------------- RENDERING ----------------
    renderAll() {
      this.elExamTag.textContent = this.prompt.examTag;
      this.elPromptText.textContent = this.prompt.promptText;
      this.updateClockDisplay();
      this.renderHudAndMeter();
      this.renderDeck();
      this.renderScratchpad();
      this.renderTimelineSlots();
      this.syncWindowState();
    }
    formatClock(seconds) {
      const clamped = Math.max(0, Math.ceil(seconds));
      const m = Math.floor(clamped / 60);
      const s = clamped % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    updateClockDisplay() {
      if (this.inGracePeriod) {
        this.elClockPill.classList.remove("warning");
        this.elClockPill.classList.add("grace");
        this.elClockLabel.textContent = "GRACE";
        this.elClockValue.textContent = `+${this.formatClock(this.graceSeconds)}`;
        const penalty = Math.min(0.5, 0.2 + this.graceSeconds * 5e-3);
        const mult = (1 - penalty).toFixed(2);
        this.elMultPill.textContent = `${mult}\xD7 PENALTY`;
        this.elMultPill.classList.add("penalty");
      } else {
        this.elClockPill.classList.remove("grace");
        this.elClockPill.classList.toggle("warning", this.timeRemaining <= 60);
        this.elClockLabel.textContent = "SPRINT";
        this.elClockValue.textContent = this.formatClock(this.timeRemaining);
        let multText = "1.04\xD7 CLUTCH";
        if (this.timeRemaining >= 180) multText = "1.25\xD7 BONUS";
        else if (this.timeRemaining >= 120) multText = "1.18\xD7 BONUS";
        else if (this.timeRemaining >= 60) multText = "1.10\xD7 BONUS";
        this.elMultPill.textContent = multText;
        this.elMultPill.classList.remove("penalty");
      }
    }
    renderHudAndMeter() {
      this.elRevCount.textContent = String(this.revisionTokens);
      this.elBakCount.textContent = String(this.backupTokens);
      const total = this.getTotalMinutes();
      this.elBudgetBadge.classList.remove("over", "under");
      if (total === TOTAL_EXAM_MINUTES) {
        this.elBudgetBadge.textContent = `${total} / 40m BALANCED`;
      } else if (total > TOTAL_EXAM_MINUTES) {
        this.elBudgetBadge.textContent = `${total} / 40m OVER (+${total - 40}m)`;
        this.elBudgetBadge.classList.add("over");
      } else {
        this.elBudgetBadge.textContent = `${total} / 40m UNDER (-${40 - total}m)`;
        this.elBudgetBadge.classList.add("under");
      }
      this.elTimelineStatus.textContent = `${this.getPlacedCount()} / ${SLOT_SPECS.length} sections placed`;
      const denom = Math.max(TOTAL_EXAM_MINUTES, total);
      this.elStackedBar.innerHTML = "";
      for (const spec of SLOT_SPECS) {
        const slot = this.slots[spec.id];
        const seg = document.createElement("div");
        seg.className = `stacked-seg${slot.cardId ? "" : " empty"}`;
        seg.style.width = `${slot.minutes / denom * 100}%`;
        seg.style.background = spec.color;
        seg.textContent = `${spec.shortLabel.slice(0, 1)} ${slot.minutes}m`;
        seg.title = `${spec.label}: ${slot.minutes}m`;
        this.elStackedBar.appendChild(seg);
      }
      const jammedSlotId = this.getActiveJamSlot();
      if (jammedSlotId) {
        const spec = SLOT_SPECS.find((s) => s.id === jammedSlotId);
        this.elJamBanner.classList.add("visible");
        this.elJamBannerText.textContent = `EVIDENCE JAM [${spec?.label}]: ${this.slots[jammedSlotId].jamReason ?? ""}`;
        this.elScratchpadPanel.classList.add("jam-alert");
        this.elScratchpadHint.textContent = "TAP QUOTE TO SWAP!";
      } else {
        this.elJamBanner.classList.remove("visible");
        this.elScratchpadPanel.classList.remove("jam-alert");
        this.elScratchpadHint.textContent = "Swap in during Evidence Jam";
      }
    }
    renderDeck() {
      this.elDeckList.innerHTML = "";
      const placedIds = new Set(Object.values(this.slots).map((s) => s.cardId).filter(Boolean));
      for (const card of this.prompt.cards) {
        const spec = SLOT_SPECS.find((s) => s.id === card.slotType);
        const isPlaced = placedIds.has(card.id);
        const isSelected = this.selectedCardId === card.id;
        const el = document.createElement("div");
        el.className = `deck-card${isPlaced ? " placed" : ""}${isSelected ? " selected" : ""}`;
        el.style.setProperty("--slot-color", spec.color);
        el.style.setProperty("--slot-soft", spec.colorSoft);
        el.draggable = true;
        el.innerHTML = `
        <div class="deck-card-top">
          <span class="slot-tag">${spec.shortLabel}</span>
          <span class="deck-card-title">${card.title}</span>
          <span class="deck-card-action">${isPlaced ? "PLACED" : "+ PLACE"}</span>
        </div>
        <div class="deck-card-snippet">${card.snippet}</div>
      `;
        el.addEventListener("dragstart", (e) => {
          this.draggingCardId = card.id;
          this.draggingBackupId = null;
          e.dataTransfer?.setData("text/plain", `card:${card.id}`);
        });
        el.addEventListener("dragend", () => {
          this.draggingCardId = null;
        });
        el.addEventListener("click", (e) => {
          this.placeCard(card.id, card.slotType, e.clientX, e.clientY);
        });
        this.elDeckList.appendChild(el);
      }
    }
    renderScratchpad() {
      this.elScratchpadList.innerHTML = "";
      const hasJam = Boolean(this.getActiveJamSlot());
      for (const bq of this.backupQuotes) {
        const el = document.createElement("div");
        el.className = `backup-card${bq.used ? " used" : ""}`;
        el.draggable = !bq.used;
        el.innerHTML = `
        <div class="backup-top">
          <span class="backup-tag">${bq.sourceTag}</span>
          <span class="backup-cta">${bq.used ? "DEPLOYED \u2713" : hasJam ? "TAP TO SWAP \u2192" : "READY"}</span>
        </div>
        <div class="backup-quote">${bq.quote}</div>
      `;
        if (!bq.used) {
          el.addEventListener("dragstart", (e) => {
            this.draggingBackupId = bq.id;
            this.draggingCardId = null;
            e.dataTransfer?.setData("text/plain", `backup:${bq.id}`);
          });
          el.addEventListener("dragend", () => {
            this.draggingBackupId = null;
          });
          el.addEventListener("click", (e) => {
            this.resolveJamWithBackup(bq.id, e.clientX, e.clientY);
          });
        }
        this.elScratchpadList.appendChild(el);
      }
    }
    renderTimelineSlots() {
      this.elTimelineSlots.innerHTML = "";
      for (const spec of SLOT_SPECS) {
        const slot = this.slots[spec.id];
        const card = slot.cardId ? this.prompt.cards.find((c) => c.id === slot.cardId) ?? null : null;
        const outBand = slot.minutes < spec.idealMin || slot.minutes > spec.idealMax;
        const row = document.createElement("div");
        row.className = `slot-row${slot.jammed ? " jammed" : ""}`;
        row.style.setProperty("--slot-color", spec.color);
        row.dataset.slotId = spec.id;
        row.addEventListener("dragover", (e) => {
          e.preventDefault();
          row.classList.add("drag-over");
        });
        row.addEventListener("dragleave", () => {
          row.classList.remove("drag-over");
        });
        row.addEventListener("drop", (e) => {
          e.preventDefault();
          row.classList.remove("drag-over");
          const payload = e.dataTransfer?.getData("text/plain") || "";
          if (this.draggingCardId || payload.startsWith("card:")) {
            const id = this.draggingCardId ?? payload.slice(5);
            this.placeCard(id, spec.id, e.clientX, e.clientY);
          } else if (this.draggingBackupId || payload.startsWith("backup:")) {
            const id = this.draggingBackupId ?? payload.slice(7);
            if (slot.jammed) {
              this.resolveJamWithBackup(id, e.clientX, e.clientY);
            }
          }
        });
        const head = document.createElement("div");
        head.className = "slot-head";
        head.innerHTML = `
        <div class="slot-meta">
          <span class="slot-name">${spec.label}</span>
          <span class="slot-ideal">Ideal ${spec.idealMin}\u2013${spec.idealMax}m</span>
        </div>
        <div class="slot-stepper">
          <button class="step-btn" data-act="dec" type="button" aria-label="Decrease minutes">\u2212</button>
          <span class="step-val${outBand ? " out-band" : ""}">${slot.minutes}m</span>
          <button class="step-btn" data-act="inc" type="button" aria-label="Increase minutes">+</button>
        </div>
      `;
        head.querySelector('[data-act="dec"]')?.addEventListener("click", () => this.adjustMinutes(spec.id, -1));
        head.querySelector('[data-act="inc"]')?.addEventListener("click", () => this.adjustMinutes(spec.id, 1));
        row.appendChild(head);
        if (!card) {
          const drop = document.createElement("div");
          drop.className = "slot-empty-drop";
          drop.textContent = `Drop or tap a ${spec.shortLabel} card from the Outline Deck`;
          row.appendChild(drop);
        } else {
          const body = document.createElement("div");
          body.className = "slot-body";
          const content = document.createElement("div");
          content.className = "slot-card-content";
          const displaySnippet = slot.weakness?.fixed ? card.improvedSnippet : card.snippet;
          content.innerHTML = `
          <div class="slot-card-title">${card.title}</div>
          <div class="slot-card-text">${slot.jamResolvedWith ? `${displaySnippet} \u2014 [${slot.jamResolvedWith}]` : displaySnippet}</div>
        `;
          body.appendChild(content);
          row.appendChild(body);
          const actions = document.createElement("div");
          actions.className = "slot-actions";
          if (slot.weakness) {
            if (slot.weakness.fixed) {
              const badge = document.createElement("span");
              badge.className = "patched-badge";
              badge.textContent = `\u2713 Fixed: ${slot.weakness.label}`;
              actions.appendChild(badge);
            } else {
              const fixBtn = document.createElement("button");
              fixBtn.type = "button";
              fixBtn.className = "weakness-btn";
              fixBtn.disabled = this.revisionTokens <= 0;
              fixBtn.title = slot.weakness.detail;
              fixBtn.innerHTML = `<span class="impact-pill ${slot.weakness.impact}">${slot.weakness.impact}</span> Fix ${slot.weakness.label} (\u22121 Token)`;
              fixBtn.addEventListener("click", (e) => this.fixWeakness(spec.id, e.clientX, e.clientY));
              actions.appendChild(fixBtn);
            }
          }
          if (slot.jammed) {
            const jamBtn = document.createElement("button");
            jamBtn.type = "button";
            jamBtn.className = "jam-fix-btn";
            jamBtn.disabled = this.backupTokens <= 0;
            jamBtn.textContent = "\u26A0 Swap Backup Quote (\u22121 Backup)";
            jamBtn.addEventListener("click", (e) => this.resolveJamWithBackup(void 0, e.clientX, e.clientY));
            actions.appendChild(jamBtn);
          } else if (slot.jamResolvedWith) {
            const ok = document.createElement("span");
            ok.className = "patched-badge";
            ok.textContent = "\u2713 Backup Quote Verified";
            actions.appendChild(ok);
          }
          const clearBtn = document.createElement("button");
          clearBtn.type = "button";
          clearBtn.className = "clear-slot-btn";
          clearBtn.textContent = "Remove";
          clearBtn.addEventListener("click", () => this.clearSlot(spec.id));
          actions.appendChild(clearBtn);
          row.appendChild(actions);
        }
        this.elTimelineSlots.appendChild(row);
      }
    }
    renderPromptOptions() {
      this.elPromptOptions.innerHTML = "";
      ESSAY_PROMPTS.forEach((p, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `prompt-opt${idx === this.promptIndex ? " active" : ""}`;
        btn.innerHTML = `
        <div class="prompt-opt-tag">${p.examTag}</div>
        <div class="prompt-opt-name">${p.title}</div>
      `;
        btn.addEventListener("click", () => {
          this.sound.play("click", 0.7);
          this.loadPrompt(idx);
          this.renderPromptOptions();
          this.renderAll();
        });
        this.elPromptOptions.appendChild(btn);
      });
    }
    renderScoreModal(bd) {
      this.elScoreGrade.textContent = bd.grade;
      this.elScoreGrade.style.color = bd.gradeColor;
      this.elScoreFinal.textContent = `${bd.finalScore} PTS`;
      this.elScoreMult.textContent = bd.multiplierLabel;
      this.elScoreMult.classList.toggle("penalty", bd.inGracePeriod);
      this.elScoreBest.textContent = `BEST: ${this.profile.bestScore}`;
      const rows = [
        {
          title: "Outline Completeness & Quality",
          score: bd.outlineScore,
          max: bd.outlineMax,
          color: "#38bdf8",
          notes: bd.outlineDetails
        },
        {
          title: "40-Minute Time Budget Balance",
          score: bd.pacingScore,
          max: bd.pacingMax,
          color: "#34d399",
          notes: bd.pacingDetails
        },
        {
          title: "Weaknesses Patched & Jam Defense",
          score: bd.revisionScore,
          max: bd.revisionMax,
          color: "#a78bfa",
          notes: bd.revisionDetails
        }
      ];
      this.elBreakdownGrid.innerHTML = "";
      for (const r of rows) {
        const pct = Math.max(0, Math.min(100, Math.round(r.score / r.max * 100)));
        const div = document.createElement("div");
        div.className = "bd-row";
        div.innerHTML = `
        <div class="bd-top">
          <span>${r.title}</span>
          <span class="bd-score">${r.score} / ${r.max}</span>
        </div>
        <div class="bd-bar"><div class="bd-fill" style="width:${pct}%;background:${r.color}"></div></div>
        <ul class="bd-notes">${r.notes.map((n) => `<li>${n}</li>`).join("")}</ul>
      `;
        this.elBreakdownGrid.appendChild(div);
      }
    }
    updateBestDisplays() {
      if (this.profile.bestScore > 0) {
        this.elBestRecord.textContent = `BEST SCORE: ${this.profile.bestScore} (${this.profile.bestGrade})`;
      } else {
        this.elBestRecord.textContent = "BEST SCORE: \u2014";
      }
    }
    updateMuteButton() {
      this.elMuteBtn.textContent = this.sound.isMuted() ? "MUTED" : "AUDIO ON";
    }
    showToast(msg) {
      this.elToast.textContent = msg;
      this.elToast.classList.add("show");
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.elToast.classList.remove("show");
      }, 2600);
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: this.lastScore,
          lives: this.revisionTokens,
          timeRemaining: this.timeRemaining,
          graceSeconds: this.graceSeconds,
          inGracePeriod: this.inGracePeriod,
          revisionTokens: this.revisionTokens,
          backupTokens: this.backupTokens,
          placedCount: this.getPlacedCount(),
          totalMinutes: this.getTotalMinutes(),
          activeJamSlot: this.getActiveJamSlot(),
          promptId: this.prompt.id,
          player: { x: 0, y: 0, placedCount: this.getPlacedCount() }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.1));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.bg.render();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startSprint: (promptIndex) => {
          this.startSprint(promptIndex);
        },
        lockInBlueprint: () => {
          this.lockInBlueprint();
        }
      };
    }
    syncWindowState() {
      if (!window.game) return;
      const placedCount = this.getPlacedCount();
      window.game.state.screen = this.screen;
      window.game.state.score = this.lastScore;
      window.game.state.lives = this.revisionTokens;
      window.game.state.timeRemaining = Number(this.timeRemaining.toFixed(2));
      window.game.state.graceSeconds = Number(this.graceSeconds.toFixed(2));
      window.game.state.inGracePeriod = this.inGracePeriod;
      window.game.state.revisionTokens = this.revisionTokens;
      window.game.state.backupTokens = this.backupTokens;
      window.game.state.placedCount = placedCount;
      window.game.state.totalMinutes = this.getTotalMinutes();
      window.game.state.activeJamSlot = this.getActiveJamSlot();
      window.game.state.promptId = this.prompt.id;
      window.game.state.player.placedCount = placedCount;
    }
  };
  void document.fonts.ready.then(() => {
    new DeadlineBlueprintApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvYmdDYW52YXMudHMiLCAiLi4vc3JjL3Byb21wdHMudHMiLCAiLi4vc3JjL3Njb3JpbmcudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID0gJ2NsaWNrJyB8ICdzbmFwJyB8ICd0b2tlbicgfCAnamFtJyB8ICdzd2FwJyB8ICd0aWNrJyB8ICdzdWJtaXQnO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVBsYXlpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmYWxsYmFja1B1bHNlVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZhbGxiYWNrU3RlcCA9IDA7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZWQ6IGluaXRpYWxNdXRlZCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZGVhZGxpbmVfYmx1ZXByaW50X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9mb2N1cy5tcDMnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgc25hcDogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnLFxuICAgICAgICB0b2tlbjogJ2Fzc2V0cy9hdWRpby9zZnhfdG9rZW4ud2F2JyxcbiAgICAgICAgamFtOiAnYXNzZXRzL2F1ZGlvL3NmeF9qYW0ud2F2JyxcbiAgICAgICAgc3dhcDogJ2Fzc2V0cy9hdWRpby9zZnhfc3dhcC53YXYnLFxuICAgICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICAgIHN1Ym1pdDogJ2Fzc2V0cy9hdWRpby9zZnhfc3VibWl0LndhdicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVBsYXlpbmcpIHtcbiAgICAgIHRoaXMuYmdtUGxheWluZyA9IHRydWU7XG4gICAgICBpZiAodGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YXJ0RmFsbGJhY2tBbWJpZW50KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEZhbGxiYWNrQW1iaWVudCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mYWxsYmFja1B1bHNlVGltZXIgIT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCBub3RlcyA9IFsxNDYuODMsIDE3NC42MSwgMjIwLjAsIDE5Ni4wXTsgLy8gRDMsIEYzLCBBMywgRzNcbiAgICB0aGlzLmZhbGxiYWNrUHVsc2VUaW1lciA9IHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB7XG4gICAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkgfHwgIXRoaXMuYXVkaW8uY29udGV4dCB8fCAhdGhpcy5hdWRpby5iZ21HYWluKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5hdWRpby5jb250ZXh0LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCBmcmVxID0gbm90ZXNbdGhpcy5mYWxsYmFja1N0ZXAgJSBub3Rlcy5sZW5ndGhdO1xuICAgICAgdGhpcy5mYWxsYmFja1N0ZXArKztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCBub3cgKyAwLjA4KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMS4wNSk7XG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5hdWRpby5iZ21HYWluKTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMS4xKTtcbiAgICB9LCAxMTUwKTtcbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuODUpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgdm9sdW1lLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtUGxheWluZykge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZhbGxiYWNrUHVsc2VUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFySW50ZXJ2YWwodGhpcy5mYWxsYmFja1B1bHNlVGltZXIpO1xuICAgICAgdGhpcy5mYWxsYmFja1B1bHNlVGltZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgQmx1ZXByaW50Q2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbGVydEludGVuc2l0eSA9IDA7XG4gIHByaXZhdGUgZ3JhY2VNb2RlID0gZmFsc2U7XG4gIHByaXZhdGUgcHJvZ3Jlc3NSYXRpbyA9IDE7IC8vIDEgPSBmdWxsIHRpbWUsIDAgPSBlbXB0eVxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNvbnRleHQgZm9yIGJsdWVwcmludCBjYW52YXMnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHNldE1vb2QocHJvZ3Jlc3NSYXRpbzogbnVtYmVyLCBoYXNKYW06IGJvb2xlYW4sIGdyYWNlTW9kZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucHJvZ3Jlc3NSYXRpbyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHByb2dyZXNzUmF0aW8pKTtcbiAgICB0aGlzLmdyYWNlTW9kZSA9IGdyYWNlTW9kZTtcbiAgICBjb25zdCB0YXJnZXRBbGVydCA9IGdyYWNlTW9kZSA/IDEgOiBoYXNKYW0gPyAwLjcyIDogcHJvZ3Jlc3NSYXRpbyA8IDAuMiA/IDAuNDUgOiAwO1xuICAgIHRoaXMuYWxlcnRJbnRlbnNpdHkgKz0gKHRhcmdldEFsZXJ0IC0gdGhpcy5hbGVydEludGVuc2l0eSkgKiAwLjEyO1xuICB9XG5cbiAgYnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGNvdW50ID0gMTgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDU7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDE0NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAzLjIsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPiAxNjApIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZSgwLCB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxNjApO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBzYWZlRHQ7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBzYWZlRHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBzYWZlRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIHNhZmVEdDtcbiAgICAgIHAudnggKj0gMC45NDtcbiAgICAgIHAudnkgKj0gMC45NDtcbiAgICAgIHAuYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN0eCwgd2lkdGgsIGhlaWdodCB9ID0gdGhpcztcblxuICAgIC8vIERlZXAgZGFyay1tb2RlIHNsYXRlL2NoYXJjb2FsIHJhZGlhbCBiYWNrZHJvcFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHdpZHRoICogMC41MixcbiAgICAgIGhlaWdodCAqIDAuMjgsXG4gICAgICA0MCxcbiAgICAgIHdpZHRoICogMC41LFxuICAgICAgaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgod2lkdGgsIGhlaWdodCkgKiAwLjg1XG4gICAgKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTIxYjJkJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzBiMTEyMCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwNjBhMTQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmdHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBhcmNoaXRlY3R1cmFsIGJsdWVwcmludCBncmlkIChtaW5vciAzMnB4LCBtYWpvciAxMjhweClcbiAgICBjb25zdCBtaW5vciA9IDMyO1xuICAgIGNvbnN0IG1ham9yID0gMTI4O1xuICAgIGNvbnN0IGRyaWZ0WSA9ICh0aGlzLmVsYXBzZWQgKiA2KSAlIG1pbm9yO1xuXG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA0MiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3aWR0aDsgeCArPSBtaW5vcikge1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgMC41LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDAuNSwgaGVpZ2h0KTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IGRyaWZ0WTsgeSA8PSBoZWlnaHQ7IHkgKz0gbWlub3IpIHtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSArIDAuNSk7XG4gICAgICBjdHgubGluZVRvKHdpZHRoLCB5ICsgMC41KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA4NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3aWR0aDsgeCArPSBtYWpvcikge1xuICAgICAgY3R4Lm1vdmVUbyh4ICsgMC41LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDAuNSwgaGVpZ2h0KTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9ICh0aGlzLmVsYXBzZWQgKiA2KSAlIG1ham9yOyB5IDw9IGhlaWdodDsgeSArPSBtYWpvcikge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICAgIGN0eC5saW5lVG8od2lkdGgsIHkgKyAwLjUpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBHZW50bGUgc3dlZXBpbmcgYmx1ZXByaW50IHNjYW5uZXIgd2F2ZVxuICAgIGNvbnN0IHNjYW5YID0gKCh0aGlzLmVsYXBzZWQgKiA5MikgJSAod2lkdGggKyAyNjApKSAtIDEzMDtcbiAgICBjb25zdCBzY2FuR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChzY2FuWCAtIDExMCwgMCwgc2NhblggKyAxMTAsIDApO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgc2NhbkdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA0NSknKTtcbiAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzY2FuR3JhZDtcbiAgICBjdHguZmlsbFJlY3Qoc2NhblggLSAxMTAsIDAsIDIyMCwgaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSB0b3AgcHJvZ3Jlc3MgYmFyIGdsb3cgYWxvbmcgdG9wIGVkZ2VcbiAgICBjb25zdCBiYXJDb2xvciA9IHRoaXMuZ3JhY2VNb2RlXG4gICAgICA/ICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjcpJ1xuICAgICAgOiB0aGlzLnByb2dyZXNzUmF0aW8gPCAwLjI1XG4gICAgICAgID8gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjY1KSdcbiAgICAgICAgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNTUpJztcbiAgICBjdHguZmlsbFN0eWxlID0gYmFyQ29sb3I7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHdpZHRoICogKHRoaXMuZ3JhY2VNb2RlID8gMSA6IHRoaXMucHJvZ3Jlc3NSYXRpbyksIDIuNSk7XG5cbiAgICAvLyBDcmlzaXMgLyBHcmFjZSBhbWJpZW50IGVkZ2UgdmlnbmV0dGVcbiAgICBpZiAodGhpcy5hbGVydEludGVuc2l0eSA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAodGhpcy5ncmFjZU1vZGUgPyA1LjUgOiA0LjIpKTtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmFsZXJ0SW50ZW5zaXR5ICogcHVsc2UgKiAwLjIyO1xuICAgICAgY29uc3QgZWRnZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICAgIHdpZHRoICogMC41LFxuICAgICAgICBoZWlnaHQgKiAwLjUsXG4gICAgICAgIE1hdGgubWluKHdpZHRoLCBoZWlnaHQpICogMC4zNSxcbiAgICAgICAgd2lkdGggKiAwLjUsXG4gICAgICAgIGhlaWdodCAqIDAuNSxcbiAgICAgICAgTWF0aC5tYXgod2lkdGgsIGhlaWdodCkgKiAwLjcyXG4gICAgICApO1xuICAgICAgZWRnZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0NCwgNjMsIDk0LCAwKScpO1xuICAgICAgZWRnZUdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDI0NCwgNjMsIDk0LCAke2EudG9GaXhlZCgzKX0pYCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZWRnZUdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgZmxvYXRpbmcgYmx1ZXByaW50IHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcC5hbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRXNzYXlQcm9tcHQsIFNsb3RTcGVjIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUT1RBTF9FWEFNX01JTlVURVMgPSA0MDtcbmV4cG9ydCBjb25zdCBTUFJJTlRfRFVSQVRJT05fU0VDT05EUyA9IDMwMDsgLy8gNS1taW51dGUgc3ByaW50XG5leHBvcnQgY29uc3QgU1RBUlRJTkdfUkVWSVNJT05fVE9LRU5TID0gMztcbmV4cG9ydCBjb25zdCBTVEFSVElOR19CQUNLVVBfVE9LRU5TID0gMjtcblxuZXhwb3J0IGNvbnN0IFNMT1RfU1BFQ1M6IFNsb3RTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ3RoZXNpcycsXG4gICAgbGFiZWw6ICdUaGVzaXMnLFxuICAgIHNob3J0TGFiZWw6ICdUSEVTSVMnLFxuICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgY29sb3JTb2Z0OiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTYpJyxcbiAgICBkZWZhdWx0TWludXRlczogNSxcbiAgICBtaW5NaW51dGVzOiAyLFxuICAgIG1heE1pbnV0ZXM6IDEwLFxuICAgIGlkZWFsTWluOiA0LFxuICAgIGlkZWFsTWF4OiA2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdib2R5MScsXG4gICAgbGFiZWw6ICdCb2R5IEV2aWRlbmNlIDEnLFxuICAgIHNob3J0TGFiZWw6ICdCT0RZIDEnLFxuICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgY29sb3JTb2Z0OiAncmdiYSg1MiwgMjExLCAxNTMsIDAuMTYpJyxcbiAgICBkZWZhdWx0TWludXRlczogMTEsXG4gICAgbWluTWludXRlczogNSxcbiAgICBtYXhNaW51dGVzOiAxOCxcbiAgICBpZGVhbE1pbjogMTAsXG4gICAgaWRlYWxNYXg6IDEyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdib2R5MicsXG4gICAgbGFiZWw6ICdCb2R5IEV2aWRlbmNlIDInLFxuICAgIHNob3J0TGFiZWw6ICdCT0RZIDInLFxuICAgIGNvbG9yOiAnIzgxOGNmOCcsXG4gICAgY29sb3JTb2Z0OiAncmdiYSgxMjksIDE0MCwgMjQ4LCAwLjE2KScsXG4gICAgZGVmYXVsdE1pbnV0ZXM6IDExLFxuICAgIG1pbk1pbnV0ZXM6IDUsXG4gICAgbWF4TWludXRlczogMTgsXG4gICAgaWRlYWxNaW46IDEwLFxuICAgIGlkZWFsTWF4OiAxMixcbiAgfSxcbiAge1xuICAgIGlkOiAnY291bnRlcmNsYWltJyxcbiAgICBsYWJlbDogJ0NvdW50ZXJjbGFpbScsXG4gICAgc2hvcnRMYWJlbDogJ0NPVU5URVInLFxuICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgY29sb3JTb2Z0OiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMTYpJyxcbiAgICBkZWZhdWx0TWludXRlczogOSxcbiAgICBtaW5NaW51dGVzOiA0LFxuICAgIG1heE1pbnV0ZXM6IDE0LFxuICAgIGlkZWFsTWluOiA3LFxuICAgIGlkZWFsTWF4OiAxMCxcbiAgfSxcbiAge1xuICAgIGlkOiAncHJvb2ZyZWFkJyxcbiAgICBsYWJlbDogJzMtTWluIFByb29mcmVhZCcsXG4gICAgc2hvcnRMYWJlbDogJ1BST09GUkVBRCcsXG4gICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICBjb2xvclNvZnQ6ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuMTYpJyxcbiAgICBkZWZhdWx0TWludXRlczogNCxcbiAgICBtaW5NaW51dGVzOiAxLFxuICAgIG1heE1pbnV0ZXM6IDgsXG4gICAgaWRlYWxNaW46IDMsXG4gICAgaWRlYWxNYXg6IDUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRVNTQVlfUFJPTVBUUzogRXNzYXlQcm9tcHRbXSA9IFtcbiAge1xuICAgIGlkOiAndXJiYW4tdHJhbnNpdCcsXG4gICAgZXhhbVRhZzogJ0FQIExBTkcgXHUwMEI3IEFSR1VNRU5UJyxcbiAgICB0aXRsZTogJ0Nhci1GcmVlIFVyYmFuIENvcnJpZG9ycycsXG4gICAgcHJvbXB0VGV4dDpcbiAgICAgICdNYW55IG1ldHJvcG9saXRhbiBwbGFubmVycyBwcm9wb3NlIGNvbnZlcnRpbmcgZG93bnRvd24gcHJpdmF0ZS12ZWhpY2xlIGxhbmVzIGludG8gZGVkaWNhdGVkIGJ1cy1yYXBpZC10cmFuc2l0IGFuZCBwcm90ZWN0ZWQgYmlrZSBjb3JyaWRvcnMuIEFyZ3VlIGEgZGVmZW5zaWJsZSBwb3NpdGlvbiBvbiB3aGV0aGVyIGNpdGllcyBzaG91bGQgcHJpb3JpdGl6ZSB0cmFuc2l0IGNvcnJpZG9ycyBvdmVyIHByaXZhdGUgY2FyIGNhcGFjaXR5LicsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1dC10MScsXG4gICAgICAgIHNsb3RUeXBlOiAndGhlc2lzJyxcbiAgICAgICAgdGl0bGU6ICdOdWFuY2VkIFRocm91Z2hwdXQgVGhlc2lzJyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnUHJpb3JpdGl6aW5nIGRlZGljYXRlZCB0cmFuc2l0IGNvcnJpZG9ycyBvdmVyIHByaXZhdGUgbGFuZXMgYWNjZWxlcmF0ZXMgY29tbXV0ZXIgdGhyb3VnaHB1dCBhbmQgY3VyYnMgZW1pc3Npb25zLCBwcm92aWRlZCBjaXRpZXMgcGFpciByZWFsbG9jYXRlZCBzdHJlZXRzIHdpdGggb2ZmLXBlYWsgZnJlaWdodCBhY2Nlc3MuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdSZWFsbG9jYXRpbmcgZG93bnRvd24gbGFuZXMgdG8gcmFwaWQgdHJhbnNpdCBhbmQgbWljcm8tbW9iaWxpdHkgbXVsdGlwbGllcyBjb21tdXRlciB0aHJvdWdocHV0IGFuZCBjdXRzIHBhcnRpY3VsYXRlIGVtaXNzaW9ucywgcHJvdmlkZWQgY2l0aWVzIHNhZmVndWFyZCBvZmYtcGVhayBmcmVpZ2h0IGFuZCBBREEgY3VyYiBhY2Nlc3MuJyxcbiAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnRGVmZW5zaWJsZSBsaW5lIG9mIHJlYXNvbmluZyB3aXRoIGEgY2xlYXIgcXVhbGlmaWVyLicsXG4gICAgICAgIHdlYWtuZXNzOiB7XG4gICAgICAgICAgaWQ6ICd3LXV0LXQxJyxcbiAgICAgICAgICBsYWJlbDogJ1Bhc3NpdmUgQ2xhaW0nLFxuICAgICAgICAgIGRldGFpbDogJ1NoYXJwZW4gdmVyYiBhZ2VuY3kgYW5kIG5hbWUgQURBIGFjY2Vzc2liaWxpdHkgaW4gcXVhbGlmaWVyLicsXG4gICAgICAgICAgaW1wYWN0OiAnTUVEJyxcbiAgICAgICAgICBwb2ludHM6IDQ1LFxuICAgICAgICAgIGZpeGVkU3VtbWFyeTogJ0FjdGl2ZSB2ZXJiICsgcHJlY2lzZSBBREEvZnJlaWdodCBzY29wZSBsb2NrZWQgaW4uJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndXQtdDInLFxuICAgICAgICBzbG90VHlwZTogJ3RoZXNpcycsXG4gICAgICAgIHRpdGxlOiAnQnJvYWQgT3BpbmlvbiBUaGVzaXMnLFxuICAgICAgICBzbmlwcGV0OlxuICAgICAgICAgICdQdWJsaWMgdHJhbnNpdCBpcyBnb29kIGZvciBjaXRpZXMgYW5kIGNhcnMgY2F1c2UgdHJhZmZpYywgc28gZG93bnRvd24gc3RyZWV0cyBzaG91bGQgcHJvYmFibHkgaGF2ZSBtb3JlIGJ1c2VzIGFuZCBiaWtlcy4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ1B1YmxpYyB0cmFuc2l0IHJlZHVjZXMgY29uZ2VzdGlvbiBjb21wYXJlZCB0byBwcml2YXRlIGNhcnMsIHNvIGRvd250b3duIHN0cmVldHMgc2hvdWxkIGV4cGFuZCBidXMgYW5kIGJpa2UgbGFuZXMuJyxcbiAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICBxdWFsaXR5Tm90ZTogJ1ZhZ3VlIGNsYWltIGxhY2tzIGEgc3RydWN0dXJlZCBsaW5lIG9mIHJlYXNvbmluZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1dC1iMScsXG4gICAgICAgIHNsb3RUeXBlOiAnYm9keTEnLFxuICAgICAgICB0aXRsZTogJ0xhbmUtQ2FwYWNpdHkgTWV0cmljcycsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ1NvdXJjZSBBIGRlbW9uc3RyYXRlcyBhIHNpbmdsZSBkZWRpY2F0ZWQgYnVzIGxhbmUgbW92ZXMgNCwyMDAgY29tbXV0ZXJzIHBlciBob3VyIHZlcnN1cyA5MDAgaW4gc2luZ2xlLW9jY3VwYW5jeSBzZWRhbnMgZHVyaW5nIHBlYWsgcnVzaC4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ1NvdXJjZSBBIHByb3ZlcyBhIGRlZGljYXRlZCBidXMgbGFuZSBjYXJyaWVzIDQsMjAwIHJpZGVycy9ociB2ZXJzdXMgOTAwIGluIHNvbG8gY2Fyc1x1MjAxNGVzdGFibGlzaGluZyB0aGF0IGxhbmUgY29udmVyc2lvbiBleHBhbmRzLCByYXRoZXIgdGhhbiByZXN0cmljdHMsIGVjb25vbWljIGFjY2Vzcy4nLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdDb25jcmV0ZSBxdWFudGl0YXRpdmUgZXZpZGVuY2UgdGllZCB0byB0aHJvdWdocHV0LicsXG4gICAgICAgIHdlYWtuZXNzOiB7XG4gICAgICAgICAgaWQ6ICd3LXV0LWIxJyxcbiAgICAgICAgICBsYWJlbDogJ01pc3NpbmcgV2FycmFudCcsXG4gICAgICAgICAgZGV0YWlsOiAnQ29ubmVjdCB0aGUgNCwyMDAgcmlkZXJzL2hyIGZpZ3VyZSBkaXJlY3RseSBiYWNrIHRvIGVjb25vbWljIGFjY2Vzcy4nLFxuICAgICAgICAgIGltcGFjdDogJ0hJR0gnLFxuICAgICAgICAgIHBvaW50czogNzUsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnRXhwbGljaXQgd2FycmFudCBsaW5rcyB0aHJvdWdocHV0IGRpcmVjdGx5IHRvIGRvd250b3duIGNvbW1lcmNlLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3V0LWIyJyxcbiAgICAgICAgc2xvdFR5cGU6ICdib2R5MicsXG4gICAgICAgIHRpdGxlOiAnUmV0YWlsIEZvb3QtVHJhZmZpYyBTdHVkeScsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ0FmdGVyIDE0dGggU3RyZWV0IHJlc3RyaWN0ZWQgcHJpdmF0ZSB0aHJvdWdoLXRyYWZmaWMsIGxvY2FsIHN0b3JlZnJvbnQgcmVjZWlwdHMgcm9zZSAxNCUgd2hpbGUgYnVzIHNwZWVkcyBjbGltYmVkIDI0JSBhY3Jvc3Mgc2l4IHF1YXJ0ZXJzLicsXG4gICAgICAgIGltcHJvdmVkU25pcHBldDpcbiAgICAgICAgICAnRnVydGhlcm1vcmUsIHdoZW4gMTR0aCBTdHJlZXQgcHJpb3JpdGl6ZWQgdHJhbnNpdCwgc3RvcmVmcm9udCByZWNlaXB0cyByb3NlIDE0JSBhbG9uZ3NpZGUgMjQlIGZhc3RlciBidXNlc1x1MjAxNHJlYnV0dGluZyBmZWFycyBvZiByZXRhaWwgZGVjbGluZS4nLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdFbXBpcmljYWwgY2FzZSBzdHVkeSByZWluZm9yY2luZyByZWFsLXdvcmxkIHZpYWJpbGl0eS4nLFxuICAgICAgICB3ZWFrbmVzczoge1xuICAgICAgICAgIGlkOiAndy11dC1iMicsXG4gICAgICAgICAgbGFiZWw6ICdXZWFrIFRyYW5zaXRpb24nLFxuICAgICAgICAgIGRldGFpbDogJ0FkZCBhIGNhdXNhbCBicmlkZ2UgZnJvbSBCb2R5IDEgY2FwYWNpdHkgdG8gcmV0YWlsIHZpdGFsaXR5LicsXG4gICAgICAgICAgaW1wYWN0OiAnTUVEJyxcbiAgICAgICAgICBwb2ludHM6IDUwLFxuICAgICAgICAgIGZpeGVkU3VtbWFyeTogJ0NhdXNhbCB0cmFuc2l0aW9uIGJyaWRnZXMgY29tbXV0ZXIgY2FwYWNpdHkgdG8gbWVyY2hhbnQgcmV2ZW51ZS4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1dC1iMi13ZWFrJyxcbiAgICAgICAgc2xvdFR5cGU6ICdib2R5MicsXG4gICAgICAgIHRpdGxlOiAnUGVyc29uYWwgQ29tbXV0ZSBBbmVjZG90ZScsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ0xhc3Qgc3VtbWVyIEkgcm9kZSBhIGJ1cyBkb3dudG93biBhbmQgaXQgZmVsdCBmYXN0ZXIgdGhhbiBwYXJraW5nLCB3aGljaCBzaG93cyBtb3N0IGRyaXZlcnMgd291bGQgcHJlZmVyIGJpa2VzLicsXG4gICAgICAgIGltcHJvdmVkU25pcHBldDpcbiAgICAgICAgICAnQ29tbXV0ZXJzIHdobyB0cnkgcmFwaWQgYnVzZXMgb2Z0ZW4gcHJlZmVyIGF2b2lkaW5nIGRvd250b3duIHBhcmtpbmcgZmVlcy4nLFxuICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnVW5zdXBwb3J0ZWQgYW5lY2RvdGUgb3ZlcmdlbmVyYWxpemVzIHRvIGFsbCBkcml2ZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3V0LWMxJyxcbiAgICAgICAgc2xvdFR5cGU6ICdjb3VudGVyY2xhaW0nLFxuICAgICAgICB0aXRsZTogJ1N1YnVyYmFuICYgRnJlaWdodCBDb25jZXNzaW9uJyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnQ3JpdGljcyB3YXJuIG91dGVyLXJpbmcgY29tbXV0ZXJzIGFuZCBkZWxpdmVyeSB2YW5zIGZhY2UgbG9uZ2VyIGRldG91cnM7IHlldCB0aW1lZCBsb2FkaW5nIHdpbmRvd3MgYW5kIHBhcmstYW5kLXJpZGUgaHVicyBhYnNvcmIgODIlIG9mIGRpc3BsYWNlZCB0cmlwcy4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ0FsdGhvdWdoIHN1YnVyYmFuIGNvbW11dGVycyBhbmQgZGVsaXZlcnkgZmxlZXRzIGZlYXIgZGV0b3VycywgdGltZWQgb2ZmLXBlYWsgbG9hZGluZyB3aW5kb3dzIGFuZCByYWlsIHBhcmstYW5kLXJpZGUgaHVicyBhYnNvcmIgODIlIG9mIGRpc3BsYWNlZCB0cmlwcyB3aXRob3V0IGdyaWRsb2NrLicsXG4gICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICBxdWFsaXR5Tm90ZTogJ0Fja25vd2xlZGdlcyByZWFsIGNvbnN0cmFpbnQgYW5kIHJlZnV0ZXMgd2l0aCBjb25jcmV0ZSBwb2xpY3kuJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctdXQtYzEnLFxuICAgICAgICAgIGxhYmVsOiAnVW5zb3VyY2VkIFN0YXQnLFxuICAgICAgICAgIGRldGFpbDogJ0F0dHJpYnV0ZSB0aGUgODIlIG1vZGUtc2hpZnQgZmlndXJlIHRvIFNvdXJjZSBDIG11bmljaXBhbCBhdWRpdC4nLFxuICAgICAgICAgIGltcGFjdDogJ0hJR0gnLFxuICAgICAgICAgIHBvaW50czogNzAsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnU291cmNlIEMgYXVkaXQgY2l0YXRpb24gYWRkZWQgdG8gYW5jaG9yIHJlYnV0dGFsLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3V0LWMyLXdlYWsnLFxuICAgICAgICBzbG90VHlwZTogJ2NvdW50ZXJjbGFpbScsXG4gICAgICAgIHRpdGxlOiAnRGlzbWlzc2l2ZSBSZWJ1dHRhbCcsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ1NvbWUgcGVvcGxlIHN0aWxsIGxpa2UgZHJpdmluZyB0aGVpciBjYXJzLCBidXQgdGhleSBhcmUgc2ltcGx5IHdyb25nIGJlY2F1c2UgY2xpbWF0ZSBjaGFuZ2UgaXMgbW9yZSBpbXBvcnRhbnQuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdEcml2ZXJzIHZhbHVlIGNvbnZlbmllbmNlLCB5ZXQgZW52aXJvbm1lbnRhbCBnb2FscyBvdXR3ZWlnaCBwcml2YXRlIGxhbmUgZGVtYW5kLicsXG4gICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdTdHJhd21hbiBkaXNtaXNzYWwgd2Vha2VucyByaGV0b3JpY2FsIGNyZWRpYmlsaXR5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3V0LXAxJyxcbiAgICAgICAgc2xvdFR5cGU6ICdwcm9vZnJlYWQnLFxuICAgICAgICB0aXRsZTogJzMtTWluIFN5bnRheCAmIFJ1YnJpYyBTd2VlcCcsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ1ZlcmlmeSB0aGVzaXMtdG8tdG9waWMgYWxpZ25tZW50LCB0aWdodGVuIHBhc3NpdmUgdmVyYnMsIGNoZWNrIFNvdXJjZSBBL0MgY2l0YXRpb25zLCBhbmQgY29uZmlybSBjb25jbHVkaW5nIGltcGxpY2F0aW9uIGF2b2lkcyBtZXJlIHN1bW1hcnkuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdGaW5hbCBwYXNzOiB2ZXJpZnkgdGhlc2lzLXRvcGljIGVjaG8sIHBydW5lIHBhc3NpdmUgdmVyYnMsIGF1ZGl0IFNvdXJjZSBBL0MgY2l0YXRpb25zLCBhbmQgc2hhcnBlbiBjbG9zaW5nIHBvbGljeSBpbXBsaWNhdGlvbi4nLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdUYXJnZXRlZCBoaWdoLXlpZWxkIHByb29mcmVhZGluZyBjaGVja2xpc3QuJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctdXQtcDEnLFxuICAgICAgICAgIGxhYmVsOiAnUnVuLU9uIFN5bnRheCcsXG4gICAgICAgICAgZGV0YWlsOiAnVGlnaHRlbiBjbG9zaW5nIGNoZWNrbGlzdCBjbGF1c2UgZm9yIGNyaXNwIHBhcmFsbGVsIHN0cnVjdHVyZS4nLFxuICAgICAgICAgIGltcGFjdDogJ0xPVycsXG4gICAgICAgICAgcG9pbnRzOiAzMCxcbiAgICAgICAgICBmaXhlZFN1bW1hcnk6ICdQYXJhbGxlbCBpbXBlcmF0aXZlIGNoZWNrbGlzdCBmaW5hbGl6ZWQuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBiYWNrdXBRdW90ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicS11dC0xJyxcbiAgICAgICAgc291cmNlVGFnOiAnU1JDIEQgXHUwMEI3IE1FVFJPIEFVRElUJyxcbiAgICAgICAgcXVvdGU6ICdEZWRpY2F0ZWQgQlJUIGNvcnJpZG9ycyBjdXQgY29ycmlkb3IgY3Jhc2ggcmF0ZXMgYnkgMzElIGFuZCBzdGFiaWxpemVkIG9uLXRpbWUgcmVsaWFiaWxpdHkgYXQgOTQlLicsXG4gICAgICAgIHRhcmdldFNsb3RzOiBbJ2JvZHkxJywgJ2JvZHkyJywgJ2NvdW50ZXJjbGFpbSddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicS11dC0yJyxcbiAgICAgICAgc291cmNlVGFnOiAnU1JDIEUgXHUwMEI3IENIQU1CRVIgREFUQScsXG4gICAgICAgIHF1b3RlOiAnUGVkZXN0cmlhbi1wcmlvcml0eSBibG9ja3MgZ2VuZXJhdGVkICQxLjRNIG1vcmUgYW5udWFsIHNhbGVzIHRheCBwZXIgbWlsZSB0aGFuIGFkamFjZW50IGFydGVyaWFsIHJvYWRzLicsXG4gICAgICAgIHRhcmdldFNsb3RzOiBbJ2JvZHkxJywgJ2JvZHkyJywgJ2NvdW50ZXJjbGFpbSddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicS11dC0zJyxcbiAgICAgICAgc291cmNlVGFnOiAnU1JDIEYgXHUwMEI3IEZSRUlHSFQgTE9HJyxcbiAgICAgICAgcXVvdGU6ICdOaWdodHRpbWUgY3VyYi1yZXNlcnZhdGlvbiB6b25lcyByZWR1Y2VkIGNvbW1lcmNpYWwgZGVsaXZlcnkgaWRsaW5nIGJ5IDQxJSBhY3Jvc3MgcGlsb3QgZGlzdHJpY3RzLicsXG4gICAgICAgIHRhcmdldFNsb3RzOiBbJ2JvZHkxJywgJ2JvZHkyJywgJ2NvdW50ZXJjbGFpbSddLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbGdvLW5ld3MnLFxuICAgIGV4YW1UYWc6ICdTQVQgXHUwMEI3IEFOQUxZVElDQUwnLFxuICAgIHRpdGxlOiAnQWxnb3JpdGhtaWMgTmV3cyAmIENpdmljIExpdGVyYWN5JyxcbiAgICBwcm9tcHRUZXh0OlxuICAgICAgJ0VuZ2FnZW1lbnQtcmFua2VkIGZlZWRzIG5vdyBzZXJ2ZSBhcyB0aGUgcHJpbWFyeSBuZXdzIGdhdGV3YXkgZm9yIGEgbWFqb3JpdHkgb2YgeW91bmcgdm90ZXJzLiBBbmFseXplIHdoZXRoZXIgYWxnb3JpdGhtaWMgY3VyYXRpb24gZGVncmFkZXMgY2l2aWMgbGl0ZXJhY3kgb3IgY2FuIGJlIHJlZGVzaWduZWQgdG8gYnJvYWRlbiBpbmZvcm1lZCBwdWJsaWMgZGViYXRlLicsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhbi10MScsXG4gICAgICAgIHNsb3RUeXBlOiAndGhlc2lzJyxcbiAgICAgICAgdGl0bGU6ICdJbmNlbnRpdmUtRGVzaWduIFRoZXNpcycsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ0VuZ2FnZW1lbnQtZHJpdmVuIGZlZWRzIGVyb2RlIGNpdmljIGxpdGVyYWN5IGJ5IHJld2FyZGluZyBvdXRyYWdlIG92ZXIgY29udGV4dCwgeWV0IHRyYW5zcGFyZW50IGJyaWRnaW5nLXJhbmsgYWxnb3JpdGhtcyBjYW4gcmVzdG9yZSBjcm9zcy1wYXJ0aXNhbiBleHBvc3VyZS4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ0JlY2F1c2UgZW5nYWdlbWVudCBmZWVkcyBtb25ldGl6ZSBvdXRyYWdlIG92ZXIgbnVhbmNlLCB0aGV5IGVyb2RlIGNpdmljIGxpdGVyYWN5XHUyMDE0cmVxdWlyaW5nIHRyYW5zcGFyZW50IGJyaWRnaW5nLXJhbmsgZGVmYXVsdHMgdG8gcmVzdG9yZSBjcm9zcy1wYXJ0aXNhbiBkZWJhdGUuJyxcbiAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnQ2F1c2FsIHRoZXNpcyBsaW5raW5nIHBsYXRmb3JtIGluY2VudGl2ZXMgdG8gYSB0ZXN0YWJsZSByZW1lZHkuJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctYW4tdDEnLFxuICAgICAgICAgIGxhYmVsOiAnUGFzc2l2ZSBDbGFpbScsXG4gICAgICAgICAgZGV0YWlsOiAnQ2xhcmlmeSB0aGUgY2F1c2FsIGxpbmsgYmV0d2VlbiBtb25ldGl6YXRpb24gYW5kIG91dHJhZ2UuJyxcbiAgICAgICAgICBpbXBhY3Q6ICdNRUQnLFxuICAgICAgICAgIHBvaW50czogNDUsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnQ2F1c2FsIG1vbmV0aXphdGlvbiBsaW5rIHNoYXJwZW5lZCBpbiB0aGVzaXMuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYW4tdDInLFxuICAgICAgICBzbG90VHlwZTogJ3RoZXNpcycsXG4gICAgICAgIHRpdGxlOiAnR2VuZXJpYyBUZWNoIFRoZXNpcycsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ1NvY2lhbCBtZWRpYSBoYXMgYm90aCBwcm9zIGFuZCBjb25zIGZvciBuZXdzIHJlYWRlcnMsIHNvIGV2ZXJ5b25lIHNob3VsZCB0cnkgdG8gcmVhZCBtb3JlIGNhcmVmdWxseSBvbmxpbmUuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdTb2NpYWwgbWVkaWEgc2hhcGVzIG5ld3MgaGFiaXRzIGluIG1peGVkIHdheXMsIG1ha2luZyBjYXJlZnVsIHJlYWRpbmcgZXNzZW50aWFsLicsXG4gICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdGZW5jZS1zaXR0aW5nIGNsYWltIGF2b2lkcyB0YWtpbmcgYW4gYW5hbHl0aWNhbCBzdGFuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYW4tYjEnLFxuICAgICAgICBzbG90VHlwZTogJ2JvZHkxJyxcbiAgICAgICAgdGl0bGU6ICdSZXRlbnRpb24gdnMuIFZlcmlmaWNhdGlvbiBEYXRhJyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnRmllbGQgZXhwZXJpbWVudHMgc2hvdyBlbW90aW9uYWxseSBjaGFyZ2VkIGhlYWRsaW5lcyBlYXJuIDIuNnggaGlnaGVyIHJlc2hhcmUgdmVsb2NpdHkgdGhhbiBjb3JyZWN0ZWQgcG9saWN5IGV4cGxhaW5lcnMuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdGaWVsZCBleHBlcmltZW50cyBzaG93IG91dHJhZ2UtZnJhbWVkIGhlYWRsaW5lcyB0cmF2ZWwgMi42eCBmYXN0ZXIgdGhhbiBwb2xpY3kgZXhwbGFpbmVycywgcHJvdmluZyByYW5raW5nIHdlaWdodHMgc3RydWN0dXJhbGx5IHN0YXJ2ZSBudWFuY2VkIGNpdmljIHJlcG9ydGluZy4nLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdFbXBpcmljYWwgY29udHJhc3QgZXhwb3Npbmcgc3RydWN0dXJhbCBhbXBsaWZpY2F0aW9uIGJpYXMuJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctYW4tYjEnLFxuICAgICAgICAgIGxhYmVsOiAnTWlzc2luZyBXYXJyYW50JyxcbiAgICAgICAgICBkZXRhaWw6ICdFeHBsYWluIGhvdyByZXNoYXJlIHZlbG9jaXR5IGFsdGVycyBuZXdzcm9vbSBlZGl0b3JpYWwgaW5jZW50aXZlcy4nLFxuICAgICAgICAgIGltcGFjdDogJ0hJR0gnLFxuICAgICAgICAgIHBvaW50czogNzUsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnV2FycmFudCB0aWVzIHZlbG9jaXR5IG1ldHJpY3MgdG8gbmV3c3Jvb20gY292ZXJhZ2Ugc2hpZnRzLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FuLWIyJyxcbiAgICAgICAgc2xvdFR5cGU6ICdib2R5MicsXG4gICAgICAgIHRpdGxlOiAnQnJpZGdpbmctUmFuayBQaWxvdCBSZXN1bHRzJyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnUGxhdGZvcm1zIHRlc3RpbmcgY29uc2Vuc3VzLXdlaWdodGVkIHJlcGxpZXMgc2F3IGEgMzglIGRyb3AgaW4gcGFydGlzYW4gaG9zdGlsaXR5IHdpdGhvdXQgbG93ZXJpbmcgd2Vla2x5IGFjdGl2ZSByZWFkZXJzaGlwLicsXG4gICAgICAgIGltcHJvdmVkU25pcHBldDpcbiAgICAgICAgICAnQnkgY29udHJhc3QsIHBpbG90cyB3ZWlnaHRpbmcgY3Jvc3MtZ3JvdXAgY29uc2Vuc3VzIGN1dCBob3N0aWxlIHJlcGxpZXMgMzglIHdoaWxlIHByZXNlcnZpbmcgcmV0ZW50aW9uXHUyMDE0ZGVtb25zdHJhdGluZyBsaXRlcmFjeSBhbmQgdmlhYmlsaXR5IGNhbiBjb2V4aXN0LicsXG4gICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICBxdWFsaXR5Tm90ZTogJ1Nob3dzIGFjdGlvbmFibGUgcmVkZXNpZ24gZXZpZGVuY2UgcmF0aGVyIHRoYW4gZmF0YWxpc20uJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctYW4tYjInLFxuICAgICAgICAgIGxhYmVsOiAnV2VhayBUcmFuc2l0aW9uJyxcbiAgICAgICAgICBkZXRhaWw6ICdBZGQgY29udHJhc3RpdmUgcGl2b3QgZnJvbSBvdXRyYWdlIHByb2JsZW0gdG8gcmVkZXNpZ24gcHJvb2YuJyxcbiAgICAgICAgICBpbXBhY3Q6ICdNRUQnLFxuICAgICAgICAgIHBvaW50czogNTAsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnQ29udHJhc3RpdmUgcGl2b3Qgc21vb3RobHkgbGlua3MgZGlhZ25vc2lzIHRvIHNvbHV0aW9uLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FuLWIyLXdlYWsnLFxuICAgICAgICBzbG90VHlwZTogJ2JvZHkyJyxcbiAgICAgICAgdGl0bGU6ICdOb3N0YWxnaWMgUHJpbnQgQ29tcGFyaXNvbicsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ0luIHRoZSBwYXN0LCBuZXdzcGFwZXJzIHdlcmUgYWx3YXlzIGNvbXBsZXRlbHkgb2JqZWN0aXZlIGFuZCBub2JvZHkgYXJndWVkIGFib3V0IHBvbGl0aWNzIGF0IGRpbm5lci4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ1RyYWRpdGlvbmFsIHByaW50IG5ld3NwYXBlcnMgb2ZmZXJlZCBhIHNoYXJlZCBjaXZpYyBiYXNlbGluZSBmb3IgcmVhZGVycy4nLFxuICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnSGlzdG9yaWNhbGx5IGluYWNjdXJhdGUgcm9tYW50aWNpemF0aW9uIHdlYWtlbnMgZXRob3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYW4tYzEnLFxuICAgICAgICBzbG90VHlwZTogJ2NvdW50ZXJjbGFpbScsXG4gICAgICAgIHRpdGxlOiAnU2VsZi1TZWxlY3Rpb24gQ291bnRlcmFyZ3VtZW50JyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnU2tlcHRpY3MgYXJndWUgdXNlcnMgc2VsZi1zZWxlY3QgaW50byBwYXJ0aXNhbiBzaWxvcyByZWdhcmRsZXNzIG9mIGNvZGU7IGhvd2V2ZXIsIGNocm9ub2xvZ2ljYWwtZmVlZCBhdWRpdHMgc3RpbGwgcmV2ZWFsIDI5JSB3aWRlciBzb3VyY2UgZGl2ZXJzaXR5LicsXG4gICAgICAgIGltcHJvdmVkU25pcHBldDpcbiAgICAgICAgICAnV2hpbGUgc2tlcHRpY3Mgbm90ZSByZWFkZXJzIHNlbGYtc2VsZWN0IGludG8gaWRlb2xvZ2ljYWwgc2lsb3MsIFN0YW5mb3JkIGNocm9ub2xvZ2ljYWwtZmVlZCBhdWRpdHMgY29uZmlybSByZW1vdmluZyBlbmdhZ2VtZW50IGJvb3N0cyB3aWRlbnMgc291cmNlIGRpdmVyc2l0eSBieSAyOSUuJyxcbiAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnRW5nYWdlcyBzdHJvbmdlc3QgY291bnRlci1ldmlkZW5jZSB3aXRoIGNvbnRyb2xsZWQgYXVkaXQgZGF0YS4nLFxuICAgICAgICB3ZWFrbmVzczoge1xuICAgICAgICAgIGlkOiAndy1hbi1jMScsXG4gICAgICAgICAgbGFiZWw6ICdVbnNvdXJjZWQgU3RhdCcsXG4gICAgICAgICAgZGV0YWlsOiAnQ2l0ZSB0aGUgU3RhbmZvcmQgY2hyb25vbG9naWNhbC1mZWVkIGF1ZGl0IGZvciB0aGUgMjklIGZpZ3VyZS4nLFxuICAgICAgICAgIGltcGFjdDogJ0hJR0gnLFxuICAgICAgICAgIHBvaW50czogNzAsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnQXVkaXQgcHJvdmVuYW5jZSBhbmNob3JlZCB0byBzdWJzdGFudGlhdGUgcmVidXR0YWwuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYW4tYzItd2VhaycsXG4gICAgICAgIHNsb3RUeXBlOiAnY291bnRlcmNsYWltJyxcbiAgICAgICAgdGl0bGU6ICdCYW4tQWxsLVBob25lcyBSZWJ1dHRhbCcsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ1NvbWUgY2xhaW0gYWxnb3JpdGhtcyBoZWxwIGRpc2NvdmVyeSwgc28gdGhlIG9ubHkgc29sdXRpb24gaXMgYmFubmluZyBzbWFydHBob25lcyBmb3IgYW55b25lIHVuZGVyIDI1LicsXG4gICAgICAgIGltcHJvdmVkU25pcHBldDpcbiAgICAgICAgICAnQWxnb3JpdGhtcyBhaWQgZGlzY292ZXJ5LCB5ZXQgc3RyaWN0IGFnZSBsaW1pdHMgcmVtYWluIGRlYmF0ZWQuJyxcbiAgICAgICAgcXVhbGl0eTogJ3dlYWsnLFxuICAgICAgICBxdWFsaXR5Tm90ZTogJ0V4dHJlbWUgcG9saWN5IGxlYXAgZGlzY29ubmVjdGVkIGZyb20gdGhlc2lzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FuLXAxJyxcbiAgICAgICAgc2xvdFR5cGU6ICdwcm9vZnJlYWQnLFxuICAgICAgICB0aXRsZTogJzMtTWluIFByZWNpc2lvbiAmIFRvbmUgQ2hlY2snLFxuICAgICAgICBzbmlwcGV0OlxuICAgICAgICAgICdFbGltaW5hdGUgbG9hZGVkIGFkamVjdGl2ZXMsIHZlcmlmeSBkYXRhIGF0dHJpYnV0aW9uIGluIEJvZHkgMSBhbmQgQ291bnRlcmNsYWltLCBhbmQgdGlnaHRlbiBjb25jbHVkaW5nIGNpdmljLWRlc2lnbiB0YWtlYXdheS4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ0ZpbmFsIHBhc3M6IG5ldXRyYWxpemUgbG9hZGVkIHBocmFzaW5nLCB2ZXJpZnkgc3R1ZHkgY2l0YXRpb25zLCBhbmQgZW5zdXJlIGNsb3NpbmcgdGFrZWF3YXkgZWNob2VzIGJyaWRnaW5nLXJhbmsgdGhlc2lzLicsXG4gICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICBxdWFsaXR5Tm90ZTogJ1ByZXNlcnZlcyBhbmFseXRpY2FsIG9iamVjdGl2aXR5IGFuZCBydWJyaWMgYWxpZ25tZW50LicsXG4gICAgICAgIHdlYWtuZXNzOiB7XG4gICAgICAgICAgaWQ6ICd3LWFuLXAxJyxcbiAgICAgICAgICBsYWJlbDogJ1J1bi1PbiBTeW50YXgnLFxuICAgICAgICAgIGRldGFpbDogJ1N0cmVhbWxpbmUgY2hlY2tsaXN0IHZlcmJzIGludG8gY3Jpc3AgcGFyYWxsZWwgaXRlbXMuJyxcbiAgICAgICAgICBpbXBhY3Q6ICdMT1cnLFxuICAgICAgICAgIHBvaW50czogMzAsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnQ29uY2lzZSBwYXJhbGxlbCBwcm9vZnJlYWRpbmcgY2hlY2tsaXN0IGxvY2tlZC4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJhY2t1cFF1b3RlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2JxLWFuLTEnLFxuICAgICAgICBzb3VyY2VUYWc6ICdTUkMgRCBcdTAwQjcgUEVXIEJSSUVGJyxcbiAgICAgICAgcXVvdGU6ICdSZWFkZXJzIGV4cG9zZWQgdG8gY29udGV4dC1sYWJlbCBwcm9tcHRzIHdlcmUgNDQlIGxlc3MgbGlrZWx5IHRvIHNoYXJlIHVudmVyaWZpZWQgZWxlY3Rpb24gY2xhaW1zLicsXG4gICAgICAgIHRhcmdldFNsb3RzOiBbJ2JvZHkxJywgJ2JvZHkyJywgJ2NvdW50ZXJjbGFpbSddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicS1hbi0yJyxcbiAgICAgICAgc291cmNlVGFnOiAnU1JDIEUgXHUwMEI3IExBQiBTVFVEWScsXG4gICAgICAgIHF1b3RlOiAnRG93bnJhbmtpbmcgaGlnaC1hbmdlciBrZXl3b3JkcyByZWR1Y2VkIGFmZmVjdGl2ZSBwb2xhcml6YXRpb24gc2NvcmVzIGJ5IDAuNCBzdGFuZGFyZCBkZXZpYXRpb25zIGluIGZvdXIgd2Vla3MuJyxcbiAgICAgICAgdGFyZ2V0U2xvdHM6IFsnYm9keTEnLCAnYm9keTInLCAnY291bnRlcmNsYWltJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JxLWFuLTMnLFxuICAgICAgICBzb3VyY2VUYWc6ICdTUkMgRiBcdTAwQjcgTkVXUyBBVURJVCcsXG4gICAgICAgIHF1b3RlOiAnTG9jYWwgY2l2aWMtYnVkZ2V0IGV4cGxhaW5lcnMgZ2FpbmVkIDYxJSBoaWdoZXIgY29tcGxldGlvbiByYXRlcyB3aGVuIHN1cmZhY2VkIHZpYSB0b3BpYy1iYWxhbmNlIHRhYnMuJyxcbiAgICAgICAgdGFyZ2V0U2xvdHM6IFsnYm9keTEnLCAnYm9keTInLCAnY291bnRlcmNsYWltJ10sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JpZ2h0LXRvLXJlcGFpcicsXG4gICAgZXhhbVRhZzogJ0dFRCBcdTAwQjcgRVhURU5ERUQgUkVTUE9OU0UnLFxuICAgIHRpdGxlOiAnUmlnaHQtdG8tUmVwYWlyIEVsZWN0cm9uaWNzIE1hbmRhdGUnLFxuICAgIHByb21wdFRleHQ6XG4gICAgICAnTGF3bWFrZXJzIGFyZSBkZWJhdGluZyB3aGV0aGVyIGVsZWN0cm9uaWNzIG1hbnVmYWN0dXJlcnMgbXVzdCBzdXBwbHkgaW5kZXBlbmRlbnQgcmVwYWlyIHNob3BzIGFuZCBjb25zdW1lcnMgd2l0aCBvZmZpY2lhbCBwYXJ0cywgbWFudWFscywgYW5kIGRpYWdub3N0aWMgdG9vbHMuIEV2YWx1YXRlIHRoZSBlY29ub21pYyBhbmQgZW52aXJvbm1lbnRhbCBzdGFrZXMgYW5kIGRlZmVuZCBhIGNsZWFyIHN0YW5jZS4nLFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncnItdDEnLFxuICAgICAgICBzbG90VHlwZTogJ3RoZXNpcycsXG4gICAgICAgIHRpdGxlOiAnTGlmZWN5Y2xlLVZhbHVlIFRoZXNpcycsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ01hbmRhdGluZyByaWdodC10by1yZXBhaXIgYWNjZXNzIGV4dGVuZHMgZGV2aWNlIGxpZmVzcGFucyBhbmQgbG93ZXJzIGhvdXNlaG9sZCBjb3N0cyB3aGlsZSBjdXJiaW5nIGUtd2FzdGUsIGFzIGxvbmcgYXMgc2FmZXR5LWNyaXRpY2FsIGJhdHRlcmllcyBrZWVwIGNlcnRpZmljYXRpb24gc3RhbmRhcmRzLicsXG4gICAgICAgIGltcHJvdmVkU25pcHBldDpcbiAgICAgICAgICAnRW5hY3RpbmcgcmlnaHQtdG8tcmVwYWlyIGxhd3MgY3V0cyBob3VzZWhvbGQgcmVwbGFjZW1lbnQgY29zdHMgYW5kIHRveGljIGUtd2FzdGUgYnkgZXh0ZW5kaW5nIGRldmljZSBsaWZlc3BhbnMsIHByb3ZpZGVkIGhpZ2gtdm9sdGFnZSBiYXR0ZXJpZXMgcmV0YWluIHNhZmV0eSBjZXJ0aWZpY2F0aW9uLicsXG4gICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICBxdWFsaXR5Tm90ZTogJ0JhbGFuY2VzIGVjb25vbWljLCBlbnZpcm9ubWVudGFsLCBhbmQgc2FmZXR5IGRpbWVuc2lvbnMuJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctcnItdDEnLFxuICAgICAgICAgIGxhYmVsOiAnUGFzc2l2ZSBDbGFpbScsXG4gICAgICAgICAgZGV0YWlsOiAnTGVhZCB3aXRoIHN0cm9uZ2VyIHBvbGljeSBhY3Rpb24gdmVyYiBhbmQgZXhwbGljaXQgY29zdC13YXN0ZSBwYWlyaW5nLicsXG4gICAgICAgICAgaW1wYWN0OiAnTUVEJyxcbiAgICAgICAgICBwb2ludHM6IDQ1LFxuICAgICAgICAgIGZpeGVkU3VtbWFyeTogJ0FjdGl2ZSB0aGVzaXMgZnJhbWluZyBwYWlycyBob3VzZWhvbGQgc2F2aW5ncyB3aXRoIGUtd2FzdGUgY3V0LicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JyLXQyJyxcbiAgICAgICAgc2xvdFR5cGU6ICd0aGVzaXMnLFxuICAgICAgICB0aXRsZTogJ09uZS1TaWRlZCBTbG9nYW4gVGhlc2lzJyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnVGVjaCBjb21wYW5pZXMgYXJlIGdyZWVkeSBhbmQgcGhvbmVzIGJyZWFrIHRvbyBmYXN0LCBzbyBldmVyeSBkZXZpY2Ugc2hvdWxkIGJlIGZyZWUgdG8gZml4IGZvcmV2ZXIuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdSZXBhaXIgcmVzdHJpY3Rpb25zIHJhaXNlIGNvbnN1bWVyIGNvc3RzIGFuZCBzaG9ydGVuIHBob25lIGxpZmVzcGFucy4nLFxuICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnSW5mbGFtbWF0b3J5IHRvbmUgbGFja3MgcmVhbGlzdGljIHBvbGljeSBmcmFtaW5nLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JyLWIxJyxcbiAgICAgICAgc2xvdFR5cGU6ICdib2R5MScsXG4gICAgICAgIHRpdGxlOiAnRS1XYXN0ZSBMaWZlY3ljbGUgSW1wYWN0JyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnRXh0ZW5kaW5nIHNtYXJ0cGhvbmUgc2VydmljZSBsaWZlIGJ5IGp1c3QgMTggbW9udGhzIHByZXZlbnRzIDQuMiBtaWxsaW9uIG1ldHJpYyB0b25zIG9mIGFubnVhbCBDTzItZXF1aXZhbGVudCBlbWlzc2lvbnMuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdFeHRlbmRpbmcgc21hcnRwaG9uZSBsaWZlc3BhbnMgYnkgMTggbW9udGhzIHByZXZlbnRzIDQuMk0gbWV0cmljIHRvbnMgb2YgQ08yZSB5ZWFybHlcdTIwMTRtYWtpbmcgcGFydHMgYXZhaWxhYmlsaXR5IHRoZSBmYXN0ZXN0IGxldmVyIHRvIGN1cmIgY29uc3VtZXIgZS13YXN0ZS4nLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdRdWFudGlmaWVzIGVudmlyb25tZW50YWwgdXBzaWRlIHdpdGggY2xlYXIgY2F1c2FsIG1lY2hhbmlzbS4nLFxuICAgICAgICB3ZWFrbmVzczoge1xuICAgICAgICAgIGlkOiAndy1yci1iMScsXG4gICAgICAgICAgbGFiZWw6ICdNaXNzaW5nIFdhcnJhbnQnLFxuICAgICAgICAgIGRldGFpbDogJ0xpbmsgdGhlIDE4LW1vbnRoIGxpZmVzcGFuIHN0YXQgZGlyZWN0bHkgdG8gaW5kZXBlbmRlbnQgcGFydHMgYWNjZXNzLicsXG4gICAgICAgICAgaW1wYWN0OiAnSElHSCcsXG4gICAgICAgICAgcG9pbnRzOiA3NSxcbiAgICAgICAgICBmaXhlZFN1bW1hcnk6ICdXYXJyYW50IGNvbm5lY3RzIGluZGVwZW5kZW50IHBhcnRzIGF2YWlsYWJpbGl0eSB0byBlbWlzc2lvbnMgZHJvcC4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyci1iMicsXG4gICAgICAgIHNsb3RUeXBlOiAnYm9keTInLFxuICAgICAgICB0aXRsZTogJ0hvdXNlaG9sZCAmIFNtYWxsLVNob3AgU2F2aW5ncycsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ0luZGVwZW5kZW50IHJlcGFpciBjb21wZXRpdGlvbiBsb3dlcmVkIHNjcmVlbiBhbmQgYmF0dGVyeSByZXBsYWNlbWVudCBiaWxscyBieSAzNCUgaW4gc3RhdGVzIHdpdGggcGFydHMtYWNjZXNzIGxhd3MuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdCZXlvbmQgZW52aXJvbm1lbnRhbCBnYWlucywgb3BlbiBwYXJ0cyBjb21wZXRpdGlvbiBzbGFzaGVkIHNjcmVlbiBhbmQgYmF0dGVyeSByZXBhaXIgYmlsbHMgYnkgMzQlLCByZXZpdGFsaXppbmcgbmVpZ2hib3Job29kIHJlcGFpciBzaG9wcy4nLFxuICAgICAgICBxdWFsaXR5OiAnc3Ryb25nJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdEaXJlY3QgZWNvbm9taWMgZXZpZGVuY2Ugc3VwcG9ydGluZyBjb25zdW1lcnMgYW5kIGxvY2FsIHNob3BzLicsXG4gICAgICAgIHdlYWtuZXNzOiB7XG4gICAgICAgICAgaWQ6ICd3LXJyLWIyJyxcbiAgICAgICAgICBsYWJlbDogJ1dlYWsgVHJhbnNpdGlvbicsXG4gICAgICAgICAgZGV0YWlsOiAnQnJpZGdlIGZyb20gZW52aXJvbm1lbnRhbCBpbXBhY3QgaW4gQm9keSAxIHRvIGhvdXNlaG9sZCBlY29ub21pY3MuJyxcbiAgICAgICAgICBpbXBhY3Q6ICdNRUQnLFxuICAgICAgICAgIHBvaW50czogNTAsXG4gICAgICAgICAgZml4ZWRTdW1tYXJ5OiAnQWRkaXRpdmUgdHJhbnNpdGlvbiBicmlkZ2VzIGVjb2xvZ3kgdG8gY29uc3VtZXIgc2F2aW5ncy4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyci1iMi13ZWFrJyxcbiAgICAgICAgc2xvdFR5cGU6ICdib2R5MicsXG4gICAgICAgIHRpdGxlOiAnVW52ZXJpZmllZCBSdW1vciBDYXJkJyxcbiAgICAgICAgc25pcHBldDpcbiAgICAgICAgICAnRXZlcnlvbmUgb25saW5lIHNheXMgY29tcGFuaWVzIHNlY3JldGx5IHNsb3cgZG93biBvbGQgZGV2aWNlcyBvbiBwdXJwb3NlIGV2ZXJ5IFNlcHRlbWJlci4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ01hbnkgY29uc3VtZXJzIHN1c3BlY3Qgc29mdHdhcmUgdXBkYXRlcyBzaG9ydGVuIG9sZGVyIGhhcmR3YXJlIGxpZmVzcGFucy4nLFxuICAgICAgICBxdWFsaXR5OiAnd2VhaycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnSGVhcnNheSB3ZWFrZW5zIGZvcm1hbCBldmlkZW50aWFyeSBzdGFuZGFyZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncnItYzEnLFxuICAgICAgICBzbG90VHlwZTogJ2NvdW50ZXJjbGFpbScsXG4gICAgICAgIHRpdGxlOiAnSVAgJiBTZWN1cml0eSBSZWJ1dHRhbCcsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ01hbnVmYWN0dXJlcnMgd2FybiBvcGVuIGRpYWdub3N0aWNzIHJpc2sgdHJhZGUgc2VjcmV0cyBhbmQgbWFsd2FyZTsgeWV0IGF1dG8taW5kdXN0cnkgT0JELUlJIHN0YW5kYXJkcyBwcm92ZSBtb2R1bGFyIGRpYWdub3N0aWNzIHByb3RlY3QgSVAgc2FmZWx5LicsXG4gICAgICAgIGltcHJvdmVkU25pcHBldDpcbiAgICAgICAgICAnVGhvdWdoIG1hbnVmYWN0dXJlcnMgd2FybiBvcGVuIGRpYWdub3N0aWNzIHJpc2sgSVAgbGVha3MsIHRocmVlIGRlY2FkZXMgb2YgYXV0b21vdGl2ZSBPQkQtSUkgc3RhbmRhcmRzIHByb3ZlIHN0YW5kYXJkaXplZCByZXBhaXIgYWNjZXNzIHByb3RlY3RzIHNlY3VyaXR5LicsXG4gICAgICAgIHF1YWxpdHk6ICdzdHJvbmcnLFxuICAgICAgICBxdWFsaXR5Tm90ZTogJ1Bvd2VyZnVsIHJlYWwtd29ybGQgYW5hbG9neSByZWZ1dGluZyBpbmR1c3RyeSBvYmplY3Rpb24uJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctcnItYzEnLFxuICAgICAgICAgIGxhYmVsOiAnVW5zb3VyY2VkIFN0YXQnLFxuICAgICAgICAgIGRldGFpbDogJ0FuY2hvciB0aGUgT0JELUlJIHByZWNlZGVudCB3aXRoIGl0cyAzMC15ZWFyIHJlZ3VsYXRvcnkgdHJhY2sgcmVjb3JkLicsXG4gICAgICAgICAgaW1wYWN0OiAnSElHSCcsXG4gICAgICAgICAgcG9pbnRzOiA3MCxcbiAgICAgICAgICBmaXhlZFN1bW1hcnk6ICczMC15ZWFyIGF1dG9tb3RpdmUgT0JELUlJIHJlZ3VsYXRvcnkgcHJlY2VkZW50IGNpdGVkLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JyLWMyLXdlYWsnLFxuICAgICAgICBzbG90VHlwZTogJ2NvdW50ZXJjbGFpbScsXG4gICAgICAgIHRpdGxlOiAnT2ZmLVRvcGljIENvdW50ZXJjbGFpbScsXG4gICAgICAgIHNuaXBwZXQ6XG4gICAgICAgICAgJ1NvbWUgcGVvcGxlIHByZWZlciBsYXB0b3BzIG92ZXIgdGFibGV0cywgd2hpY2ggc2hvd3MgZWxlY3Ryb25pY3MgbWFya2V0cyBhcmUgY29tcGxpY2F0ZWQuJyxcbiAgICAgICAgaW1wcm92ZWRTbmlwcGV0OlxuICAgICAgICAgICdDb25zdW1lciBoYXJkd2FyZSBwcmVmZXJlbmNlcyB2YXJ5IHdpZGVseSBhY3Jvc3MgcHJvZHVjdCBjYXRlZ29yaWVzLicsXG4gICAgICAgIHF1YWxpdHk6ICd3ZWFrJyxcbiAgICAgICAgcXVhbGl0eU5vdGU6ICdEb2VzIG5vdCBhZGRyZXNzIHRoZSBvcHBvc2l0aW9uXHUyMDE5cyBhY3R1YWwgYXJndW1lbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncnItcDEnLFxuICAgICAgICBzbG90VHlwZTogJ3Byb29mcmVhZCcsXG4gICAgICAgIHRpdGxlOiAnMy1NaW4gQ2xhcml0eSAmIENpdGF0aW9uIFBhc3MnLFxuICAgICAgICBzbmlwcGV0OlxuICAgICAgICAgICdDb25maXJtIHRoZXNpcyBxdWFsaWZpZXIgbWF0Y2hlcyBDb3VudGVyY2xhaW0sIGNoZWNrIG1ldHJpYyB1bml0cyAoQ08yZSksIGFuZCB0aWdodGVuIHNlbnRlbmNlIHZhcmlldHkgaW4gY29uY2x1c2lvbi4nLFxuICAgICAgICBpbXByb3ZlZFNuaXBwZXQ6XG4gICAgICAgICAgJ0ZpbmFsIHBhc3M6IGFsaWduIHRoZXNpcyBxdWFsaWZpZXIgd2l0aCByZWJ1dHRhbCwgdmVyaWZ5IENPMmUgdW5pdHMsIGFuZCBwb2xpc2ggY29uY2x1ZGluZyBzeW50aGVzaXMuJyxcbiAgICAgICAgcXVhbGl0eTogJ3N0cm9uZycsXG4gICAgICAgIHF1YWxpdHlOb3RlOiAnSGlnaC12YWx1ZSBmaW5hbCByZXZpZXcgZm9yIGV4YW0gcnVicmljIG1hc3RlcnkuJyxcbiAgICAgICAgd2Vha25lc3M6IHtcbiAgICAgICAgICBpZDogJ3ctcnItcDEnLFxuICAgICAgICAgIGxhYmVsOiAnUnVuLU9uIFN5bnRheCcsXG4gICAgICAgICAgZGV0YWlsOiAnVGlnaHRlbiBmaW5hbCBjaGVja2xpc3Qgd29yZGluZyBmb3IgZmFzdCBleGFtIGV4ZWN1dGlvbi4nLFxuICAgICAgICAgIGltcGFjdDogJ0xPVycsXG4gICAgICAgICAgcG9pbnRzOiAzMCxcbiAgICAgICAgICBmaXhlZFN1bW1hcnk6ICdDcmlzcCB0aHJlZS1wb2ludCBwcm9vZnJlYWQgc2VxdWVuY2UgY29uZmlybWVkLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgYmFja3VwUXVvdGVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnEtcnItMScsXG4gICAgICAgIHNvdXJjZVRhZzogJ1NSQyBEIFx1MDBCNyBGVEMgUkVQT1JUJyxcbiAgICAgICAgcXVvdGU6ICdUaGUgRlRDIGZvdW5kIHNjYW50IGV2aWRlbmNlIHRoYXQgaW5kZXBlbmRlbnQgaGFyZHdhcmUgcmVwYWlycyBjb21wcm9taXNlIGNvbnN1bWVyIGN5YmVyc2VjdXJpdHkuJyxcbiAgICAgICAgdGFyZ2V0U2xvdHM6IFsnYm9keTEnLCAnYm9keTInLCAnY291bnRlcmNsYWltJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JxLXJyLTInLFxuICAgICAgICBzb3VyY2VUYWc6ICdTUkMgRSBcdTAwQjcgRVBBIEJSSUVGJyxcbiAgICAgICAgcXVvdGU6ICdPdmVyIDc4JSBvZiBkaXNjYXJkZWQgY29uc3VtZXIgZWxlY3Ryb25pY3MgcmVtYWluIHJlcGFpcmFibGUgd2l0aCBzdWItJDQwIG1vZHVsYXIgY29tcG9uZW50cy4nLFxuICAgICAgICB0YXJnZXRTbG90czogWydib2R5MScsICdib2R5MicsICdjb3VudGVyY2xhaW0nXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnEtcnItMycsXG4gICAgICAgIHNvdXJjZVRhZzogJ1NSQyBGIFx1MDBCNyBTVEFURSBBVURJVCcsXG4gICAgICAgIHF1b3RlOiAnTWFuZGF0b3J5IHBhcnRzLWF2YWlsYWJpbGl0eSBydWxlcyBhZGRlZCAxLDgwMCBjZXJ0aWZpZWQgdGVjaG5pY2lhbiBqb2JzIGFjcm9zcyBwaWxvdCBjb3VudGllcyBpbiB0d28geWVhcnMuJyxcbiAgICAgICAgdGFyZ2V0U2xvdHM6IFsnYm9keTEnLCAnYm9keTInLCAnY291bnRlcmNsYWltJ10sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNMT1RfU1BFQ1MsIFRPVEFMX0VYQU1fTUlOVVRFUyB9IGZyb20gJy4vcHJvbXB0cyc7XG5pbXBvcnQgdHlwZSB7IEVzc2F5UHJvbXB0LCBQbGFjZWRTbG90U3RhdGUsIFNjb3JlQnJlYWtkb3duIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlU2NvcmVCcmVha2Rvd24oXG4gIHByb21wdDogRXNzYXlQcm9tcHQsXG4gIHNsb3RzOiBSZWNvcmQ8c3RyaW5nLCBQbGFjZWRTbG90U3RhdGU+LFxuICB0aW1lUmVtYWluaW5nU2Vjb25kczogbnVtYmVyLFxuICBpbkdyYWNlUGVyaW9kOiBib29sZWFuLFxuICBncmFjZVNlY29uZHM6IG51bWJlclxuKTogU2NvcmVCcmVha2Rvd24ge1xuICAvLyAxLiBPdXRsaW5lIENvbXBsZXRlbmVzcyAmIFF1YWxpdHkgKG1heCA0MDApXG4gIGxldCBvdXRsaW5lU2NvcmUgPSAwO1xuICBjb25zdCBvdXRsaW5lTWF4ID0gNDAwO1xuICBjb25zdCBvdXRsaW5lRGV0YWlsczogc3RyaW5nW10gPSBbXTtcbiAgbGV0IGZpbGxlZENvdW50ID0gMDtcbiAgbGV0IHN0cm9uZ0NvdW50ID0gMDtcblxuICBmb3IgKGNvbnN0IHNwZWMgb2YgU0xPVF9TUEVDUykge1xuICAgIGNvbnN0IHNsb3QgPSBzbG90c1tzcGVjLmlkXTtcbiAgICBpZiAoIXNsb3QgfHwgIXNsb3QuY2FyZElkKSB7XG4gICAgICBvdXRsaW5lRGV0YWlscy5wdXNoKGBNaXNzaW5nICR7c3BlYy5sYWJlbH0gKC04MClgKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICBmaWxsZWRDb3VudCsrO1xuICAgIGNvbnN0IGNhcmQgPSBwcm9tcHQuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gc2xvdC5jYXJkSWQpO1xuICAgIGlmIChjYXJkPy5xdWFsaXR5ID09PSAnc3Ryb25nJykge1xuICAgICAgc3Ryb25nQ291bnQrKztcbiAgICAgIG91dGxpbmVTY29yZSArPSA4MDtcbiAgICB9IGVsc2Uge1xuICAgICAgb3V0bGluZVNjb3JlICs9IDQ0O1xuICAgICAgb3V0bGluZURldGFpbHMucHVzaChgJHtzcGVjLnNob3J0TGFiZWx9OiBXZWFrL2dlbmVyaWMgY2FyZCAoKzQ0LzgwKWApO1xuICAgIH1cbiAgfVxuICBpZiAoZmlsbGVkQ291bnQgPT09IFNMT1RfU1BFQ1MubGVuZ3RoICYmIHN0cm9uZ0NvdW50ID09PSBTTE9UX1NQRUNTLmxlbmd0aCkge1xuICAgIG91dGxpbmVEZXRhaWxzLnVuc2hpZnQoJ0FsbCA1IHNrZWxldG9uIHNlY3Rpb25zIGxvY2tlZCB3aXRoIGhpZ2gtaW1wYWN0IGFyZ3VtZW50cycpO1xuICB9IGVsc2UgaWYgKGZpbGxlZENvdW50ID09PSBTTE9UX1NQRUNTLmxlbmd0aCkge1xuICAgIG91dGxpbmVEZXRhaWxzLnVuc2hpZnQoYEFsbCA1IHNlY3Rpb25zIHBsYWNlZCAoJHtzdHJvbmdDb3VudH0vNSBzdHJvbmcgcGlja3MpYCk7XG4gIH1cblxuICAvLyAyLiBUaW1lIEJ1ZGdldCBCYWxhbmNlIChtYXggMjUwKVxuICBsZXQgcGFjaW5nU2NvcmUgPSAwO1xuICBjb25zdCBwYWNpbmdNYXggPSAyNTA7XG4gIGNvbnN0IHBhY2luZ0RldGFpbHM6IHN0cmluZ1tdID0gW107XG5cbiAgY29uc3QgdG90YWxNaW5zID0gU0xPVF9TUEVDUy5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgKHNsb3RzW3MuaWRdPy5taW51dGVzID8/IDApLCAwKTtcbiAgY29uc3QgZGlmZkZyb200MCA9IE1hdGguYWJzKHRvdGFsTWlucyAtIFRPVEFMX0VYQU1fTUlOVVRFUyk7XG5cbiAgLy8gVG90YWwgNDBtIGFjY3VyYWN5ICh1cCB0byAxMDAgcHRzKVxuICBpZiAoZGlmZkZyb200MCA9PT0gMCkge1xuICAgIHBhY2luZ1Njb3JlICs9IDEwMDtcbiAgICBwYWNpbmdEZXRhaWxzLnB1c2goJ0V4YWN0IDQwLW1pbnV0ZSBleGFtIGJ1ZGdldCBiYWxhbmNlZCAoKzEwMCknKTtcbiAgfSBlbHNlIGlmIChkaWZmRnJvbTQwIDw9IDIpIHtcbiAgICBwYWNpbmdTY29yZSArPSA3NTtcbiAgICBwYWNpbmdEZXRhaWxzLnB1c2goYFRvdGFsIGJ1ZGdldCAke3RvdGFsTWluc31tIChvZmYgYnkgJHtkaWZmRnJvbTQwfW0sICs3NS8xMDApYCk7XG4gIH0gZWxzZSBpZiAoZGlmZkZyb200MCA8PSA1KSB7XG4gICAgcGFjaW5nU2NvcmUgKz0gNDU7XG4gICAgcGFjaW5nRGV0YWlscy5wdXNoKGBUb3RhbCBidWRnZXQgJHt0b3RhbE1pbnN9bSAob2ZmIGJ5ICR7ZGlmZkZyb200MH1tLCArNDUvMTAwKWApO1xuICB9IGVsc2Uge1xuICAgIHBhY2luZ1Njb3JlICs9IDE1O1xuICAgIHBhY2luZ0RldGFpbHMucHVzaChgVG90YWwgYnVkZ2V0ICR7dG90YWxNaW5zfW0gc2V2ZXJlbHkgb2ZmIDQwbSB0YXJnZXQgKCsxNS8xMDApYCk7XG4gIH1cblxuICAvLyBQZXItc2VjdGlvbiBpZGVhbCBiYW5kICh1cCB0byAzMCBwdHMgeCA1ID0gMTUwIHB0cylcbiAgbGV0IGlkZWFsSGl0cyA9IDA7XG4gIGZvciAoY29uc3Qgc3BlYyBvZiBTTE9UX1NQRUNTKSB7XG4gICAgY29uc3QgbWlucyA9IHNsb3RzW3NwZWMuaWRdPy5taW51dGVzID8/IDA7XG4gICAgY29uc3QgaGFzQ2FyZCA9IEJvb2xlYW4oc2xvdHNbc3BlYy5pZF0/LmNhcmRJZCk7XG4gICAgaWYgKCFoYXNDYXJkKSBjb250aW51ZTtcbiAgICBpZiAobWlucyA+PSBzcGVjLmlkZWFsTWluICYmIG1pbnMgPD0gc3BlYy5pZGVhbE1heCkge1xuICAgICAgcGFjaW5nU2NvcmUgKz0gMzA7XG4gICAgICBpZGVhbEhpdHMrKztcbiAgICB9IGVsc2UgaWYgKE1hdGguYWJzKG1pbnMgLSBzcGVjLmlkZWFsTWluKSA8PSAyIHx8IE1hdGguYWJzKG1pbnMgLSBzcGVjLmlkZWFsTWF4KSA8PSAyKSB7XG4gICAgICBwYWNpbmdTY29yZSArPSAxODtcbiAgICAgIHBhY2luZ0RldGFpbHMucHVzaChgJHtzcGVjLnNob3J0TGFiZWx9ICgke21pbnN9bSkgc2xpZ2h0bHkgb3V0c2lkZSAke3NwZWMuaWRlYWxNaW59LSR7c3BlYy5pZGVhbE1heH1tIGJhbmRgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcGFjaW5nU2NvcmUgKz0gNjtcbiAgICAgIHBhY2luZ0RldGFpbHMucHVzaChgJHtzcGVjLnNob3J0TGFiZWx9ICgke21pbnN9bSkgaW1iYWxhbmNlZCB2cyAke3NwZWMuaWRlYWxNaW59LSR7c3BlYy5pZGVhbE1heH1tIGlkZWFsYCk7XG4gICAgfVxuICB9XG4gIGlmIChpZGVhbEhpdHMgPT09IFNMT1RfU1BFQ1MubGVuZ3RoKSB7XG4gICAgcGFjaW5nRGV0YWlscy5wdXNoKCdBbGwgNSBzZWN0aW9ucyBpbnNpZGUgb3B0aW1hbCBleGFtIHBhY2luZyBiYW5kcyAoKzE1MCknKTtcbiAgfVxuXG4gIGNvbnN0IHByb29mTWlucyA9IHNsb3RzWydwcm9vZnJlYWQnXT8ubWludXRlcyA/PyAwO1xuICBpZiAocHJvb2ZNaW5zIDwgMykge1xuICAgIHBhY2luZ1Njb3JlID0gTWF0aC5tYXgoMCwgcGFjaW5nU2NvcmUgLSAyNSk7XG4gICAgcGFjaW5nRGV0YWlscy5wdXNoKCdQcm9vZnJlYWQgdW5kZXIgMy1taW51dGUgbWluaW11bSAoLTI1KScpO1xuICB9XG5cbiAgLy8gMy4gV2Vha25lc3NlcyBGaXhlZCAmIEV2aWRlbmNlIEphbSBSZXNvbHV0aW9uIChtYXggMzUwKVxuICBsZXQgcmV2aXNpb25TY29yZSA9IDEwMDsgLy8gYmFzZWxpbmUgc3RydWN0dXJhbCBpbnRlZ3JpdHlcbiAgY29uc3QgcmV2aXNpb25NYXggPSAzNTA7XG4gIGNvbnN0IHJldmlzaW9uRGV0YWlsczogc3RyaW5nW10gPSBbXTtcbiAgbGV0IGZpeGVkQ291bnQgPSAwO1xuICBsZXQgdG90YWxXZWFrbmVzc2VzID0gMDtcbiAgbGV0IHVucmVzb2x2ZWRKYW1zID0gMDtcbiAgbGV0IHJlc29sdmVkSmFtcyA9IDA7XG5cbiAgZm9yIChjb25zdCBzcGVjIG9mIFNMT1RfU1BFQ1MpIHtcbiAgICBjb25zdCBzbG90ID0gc2xvdHNbc3BlYy5pZF07XG4gICAgaWYgKCFzbG90IHx8ICFzbG90LmNhcmRJZCkgY29udGludWU7XG4gICAgaWYgKHNsb3Qud2Vha25lc3MpIHtcbiAgICAgIHRvdGFsV2Vha25lc3NlcysrO1xuICAgICAgaWYgKHNsb3Qud2Vha25lc3MuZml4ZWQpIHtcbiAgICAgICAgZml4ZWRDb3VudCsrO1xuICAgICAgICByZXZpc2lvblNjb3JlICs9IHNsb3Qud2Vha25lc3MucG9pbnRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV2aXNpb25EZXRhaWxzLnB1c2goYFVuZml4ZWQgJHtzbG90LndlYWtuZXNzLmxhYmVsfSBvbiAke3NwZWMuc2hvcnRMYWJlbH1gKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHNsb3QuamFtbWVkKSB7XG4gICAgICB1bnJlc29sdmVkSmFtcysrO1xuICAgICAgcmV2aXNpb25TY29yZSAtPSA5MDtcbiAgICAgIHJldmlzaW9uRGV0YWlscy5wdXNoKGBVbnJlc29sdmVkIEV2aWRlbmNlIEphbSBvbiAke3NwZWMuc2hvcnRMYWJlbH0gKC05MClgKTtcbiAgICB9IGVsc2UgaWYgKHNsb3QuamFtUmVzb2x2ZWRXaXRoKSB7XG4gICAgICByZXNvbHZlZEphbXMrKztcbiAgICAgIHJldmlzaW9uU2NvcmUgKz0gNTU7XG4gICAgICByZXZpc2lvbkRldGFpbHMucHVzaChgRXZpZGVuY2UgSmFtIHN3YXBwZWQgY2xlYW5seSBvbiAke3NwZWMuc2hvcnRMYWJlbH0gKCs1NSlgKTtcbiAgICB9XG4gIH1cblxuICBpZiAoZml4ZWRDb3VudCA+IDApIHtcbiAgICByZXZpc2lvbkRldGFpbHMudW5zaGlmdChgUGF0Y2hlZCAke2ZpeGVkQ291bnR9LyR7dG90YWxXZWFrbmVzc2VzfSBzdHJ1Y3R1cmFsIHdlYWtuZXNzZXMgd2l0aCBSZXZpc2lvbiBUb2tlbnNgKTtcbiAgfSBlbHNlIGlmICh0b3RhbFdlYWtuZXNzZXMgPiAwKSB7XG4gICAgcmV2aXNpb25EZXRhaWxzLnVuc2hpZnQoJ05vIFJldmlzaW9uIFRva2VucyBzcGVudCBvbiBzdHJ1Y3R1cmFsIHdlYWtuZXNzZXMnKTtcbiAgfVxuICBpZiAocmVzb2x2ZWRKYW1zID09PSAwICYmIHVucmVzb2x2ZWRKYW1zID09PSAwKSB7XG4gICAgcmV2aXNpb25TY29yZSArPSAyNTtcbiAgfVxuXG4gIHJldmlzaW9uU2NvcmUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihyZXZpc2lvbk1heCwgcmV2aXNpb25TY29yZSkpO1xuXG4gIC8vIDQuIE11bHRpcGxpZXIgb3IgR3JhY2UgUGVuYWx0eVxuICBjb25zdCBiYXNlVG90YWwgPSBvdXRsaW5lU2NvcmUgKyBwYWNpbmdTY29yZSArIHJldmlzaW9uU2NvcmU7XG4gIGxldCBtdWx0aXBsaWVyID0gMS4wO1xuICBsZXQgbXVsdGlwbGllckxhYmVsID0gJzEuMDBcdTAwRDcgT24tVGltZSBGaW5pc2gnO1xuXG4gIGlmIChpbkdyYWNlUGVyaW9kKSB7XG4gICAgY29uc3QgcGVuYWx0eSA9IE1hdGgubWluKDAuNSwgMC4yICsgZ3JhY2VTZWNvbmRzICogMC4wMDUpO1xuICAgIG11bHRpcGxpZXIgPSBOdW1iZXIoKDEgLSBwZW5hbHR5KS50b0ZpeGVkKDIpKTtcbiAgICBtdWx0aXBsaWVyTGFiZWwgPSBgJHttdWx0aXBsaWVyLnRvRml4ZWQoMil9XHUwMEQ3IEdyYWNlIFBlbmFsdHkgKCske01hdGguY2VpbChncmFjZVNlY29uZHMpfXMgb3ZlcnRpbWUpYDtcbiAgfSBlbHNlIGlmICh0aW1lUmVtYWluaW5nU2Vjb25kcyA+PSAxODApIHtcbiAgICBtdWx0aXBsaWVyID0gMS4yNTtcbiAgICBtdWx0aXBsaWVyTGFiZWwgPSAnMS4yNVx1MDBENyBMaWdodG5pbmcgQXJjaGl0ZWN0IEJvbnVzJztcbiAgfSBlbHNlIGlmICh0aW1lUmVtYWluaW5nU2Vjb25kcyA+PSAxMjApIHtcbiAgICBtdWx0aXBsaWVyID0gMS4xODtcbiAgICBtdWx0aXBsaWVyTGFiZWwgPSAnMS4xOFx1MDBENyBBaGVhZC1vZi1QYWNlIEJvbnVzJztcbiAgfSBlbHNlIGlmICh0aW1lUmVtYWluaW5nU2Vjb25kcyA+PSA2MCkge1xuICAgIG11bHRpcGxpZXIgPSAxLjE7XG4gICAgbXVsdGlwbGllckxhYmVsID0gJzEuMTBcdTAwRDcgQnVmZmVyIFRpbWUgQm9udXMnO1xuICB9IGVsc2UgaWYgKHRpbWVSZW1haW5pbmdTZWNvbmRzID4gMCkge1xuICAgIG11bHRpcGxpZXIgPSAxLjA0O1xuICAgIG11bHRpcGxpZXJMYWJlbCA9ICcxLjA0XHUwMEQ3IENsdXRjaCBGaW5pc2ggQm9udXMnO1xuICB9XG5cbiAgY29uc3QgZmluYWxTY29yZSA9IE1hdGgucm91bmQoYmFzZVRvdGFsICogbXVsdGlwbGllcik7XG5cbiAgbGV0IGdyYWRlID0gJ0QnO1xuICBsZXQgZ3JhZGVDb2xvciA9ICcjZjg3MTcxJztcbiAgaWYgKGZpbmFsU2NvcmUgPj0gMTAyMCkge1xuICAgIGdyYWRlID0gJ1MnO1xuICAgIGdyYWRlQ29sb3IgPSAnIzM4YmRmOCc7XG4gIH0gZWxzZSBpZiAoZmluYWxTY29yZSA+PSA5MDApIHtcbiAgICBncmFkZSA9ICdBKyc7XG4gICAgZ3JhZGVDb2xvciA9ICcjMzRkMzk5JztcbiAgfSBlbHNlIGlmIChmaW5hbFNjb3JlID49IDgwMCkge1xuICAgIGdyYWRlID0gJ0EnO1xuICAgIGdyYWRlQ29sb3IgPSAnIzRhZGU4MCc7XG4gIH0gZWxzZSBpZiAoZmluYWxTY29yZSA+PSA3MDApIHtcbiAgICBncmFkZSA9ICdCKyc7XG4gICAgZ3JhZGVDb2xvciA9ICcjYTc4YmZhJztcbiAgfSBlbHNlIGlmIChmaW5hbFNjb3JlID49IDYwMCkge1xuICAgIGdyYWRlID0gJ0InO1xuICAgIGdyYWRlQ29sb3IgPSAnI2ZiYmYyNCc7XG4gIH0gZWxzZSBpZiAoZmluYWxTY29yZSA+PSA0NjApIHtcbiAgICBncmFkZSA9ICdDJztcbiAgICBncmFkZUNvbG9yID0gJyNmYjkyM2MnO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBvdXRsaW5lU2NvcmUsXG4gICAgb3V0bGluZU1heCxcbiAgICBvdXRsaW5lRGV0YWlscyxcbiAgICBwYWNpbmdTY29yZSxcbiAgICBwYWNpbmdNYXgsXG4gICAgcGFjaW5nRGV0YWlscyxcbiAgICByZXZpc2lvblNjb3JlLFxuICAgIHJldmlzaW9uTWF4LFxuICAgIHJldmlzaW9uRGV0YWlscyxcbiAgICBiYXNlVG90YWwsXG4gICAgbXVsdGlwbGllcixcbiAgICBtdWx0aXBsaWVyTGFiZWwsXG4gICAgaW5HcmFjZVBlcmlvZCxcbiAgICBncmFjZVNlY29uZHMsXG4gICAgdGltZVJlbWFpbmluZ1NlY29uZHMsXG4gICAgZmluYWxTY29yZSxcbiAgICBncmFkZSxcbiAgICBncmFkZUNvbG9yLFxuICB9O1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEJsdWVwcmludENhbnZhcyB9IGZyb20gJy4vYmdDYW52YXMnO1xuaW1wb3J0IHtcbiAgRVNTQVlfUFJPTVBUUyxcbiAgU0xPVF9TUEVDUyxcbiAgU1BSSU5UX0RVUkFUSU9OX1NFQ09ORFMsXG4gIFNUQVJUSU5HX0JBQ0tVUF9UT0tFTlMsXG4gIFNUQVJUSU5HX1JFVklTSU9OX1RPS0VOUyxcbiAgVE9UQUxfRVhBTV9NSU5VVEVTLFxufSBmcm9tICcuL3Byb21wdHMnO1xuaW1wb3J0IHsgY29tcHV0ZVNjb3JlQnJlYWtkb3duIH0gZnJvbSAnLi9zY29yaW5nJztcbmltcG9ydCB0eXBlIHtcbiAgQmFja3VwUXVvdGUsXG4gIEVzc2F5UHJvbXB0LFxuICBQbGFjZWRTbG90U3RhdGUsXG4gIFNhdmVkUHJvZmlsZSxcbiAgU2NvcmVCcmVha2Rvd24sXG4gIFNjcmVlblN0YXRlLFxuICBTbG90SWQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1BST0ZJTEU6IFNhdmVkUHJvZmlsZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBzcHJpbnRzQ29tcGxldGVkOiAwLFxuICBiZXN0R3JhZGU6ICdcdTIwMTQnLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBKQU1fUkVBU09OUyA9IFtcbiAgJ1NvdXJjZSBxdW90ZSBmbGFnZ2VkIGFzIG1pc2F0dHJpYnV0ZWQgXHUyMDE0IHN3YXAgaW4gYSB2ZXJpZmllZCBCYWNrdXAgUXVvdGUhJyxcbiAgJ0RhdGFzZXQgY2l0YXRpb24gaW52YWxpZGF0ZWQgYnkgcnVicmljIGNoZWNrIFx1MjAxNCByZXBsYWNlIHdpdGggU2NyYXRjaHBhZCBCYWNrdXAhJyxcbl07XG5cbmNsYXNzIERlYWRsaW5lQmx1ZXByaW50QXBwIHtcbiAgcHJpdmF0ZSBiZzogQmx1ZXByaW50Q2FudmFzO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgcHJvZmlsZTogU2F2ZWRQcm9maWxlID0geyAuLi5ERUZBVUxUX1BST0ZJTEUgfTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHByb21wdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBwcm9tcHQ6IEVzc2F5UHJvbXB0ID0gRVNTQVlfUFJPTVBUU1swXTtcblxuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSBTUFJJTlRfRFVSQVRJT05fU0VDT05EUztcbiAgcHJpdmF0ZSBncmFjZVNlY29uZHMgPSAwO1xuICBwcml2YXRlIGluR3JhY2VQZXJpb2QgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkU3ByaW50ID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGlja1NlY29uZCA9IC0xO1xuXG4gIHByaXZhdGUgcmV2aXNpb25Ub2tlbnMgPSBTVEFSVElOR19SRVZJU0lPTl9UT0tFTlM7XG4gIHByaXZhdGUgYmFja3VwVG9rZW5zID0gU1RBUlRJTkdfQkFDS1VQX1RPS0VOUztcbiAgcHJpdmF0ZSBzbG90czogUmVjb3JkPFNsb3RJZCwgUGxhY2VkU2xvdFN0YXRlPiA9IHRoaXMuY3JlYXRlSW5pdGlhbFNsb3RzKCk7XG4gIHByaXZhdGUgYmFja3VwUXVvdGVzOiBCYWNrdXBRdW90ZVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nQ2FyZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0JhY2t1cElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGphbXNUcmlnZ2VyZWQgPSAwO1xuICBwcml2YXRlIG5leHRKYW1BdCA9IDMyOyAvLyB0cmlnZ2VycyB+MzJzIGludG8gc3ByaW50IG9uY2UgZWxpZ2libGUgc2xvdCBpcyBmaWxsZWRcbiAgcHJpdmF0ZSBsYXN0QnJlYWtkb3duOiBTY29yZUJyZWFrZG93biB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RTY29yZSA9IDA7XG5cbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lVHMgPSAwO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgZWxBcHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFeGFtVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1leGFtLXRhZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2xvY2tQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nsb2NrLXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENsb2NrTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvY2stbGFiZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENsb2NrVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvY2stdmFsdWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE11bHRQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211bHQtcGlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmV2Q291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV2LWNvdW50JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCYWtDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWstY291bnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbExvY2tJbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NraW4tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcm9tcHRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb21wdC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdWRnZXRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWRnZXQtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbERlY2tMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlY2stbGlzdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRGVja0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVjay1oaW50JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTY3JhdGNocGFkUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NyYXRjaHBhZC1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU2NyYXRjaHBhZEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NyYXRjaHBhZC1oaW50JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTY3JhdGNocGFkTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JhdGNocGFkLWxpc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpbWVsaW5lU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLXN0YXR1cycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RhY2tlZEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFja2VkLWJhcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSmFtQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2phbS1iYW5uZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEphbUJhbm5lclRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnamFtLWJhbm5lci10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUaW1lbGluZVNsb3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLXNsb3RzJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcm9tcHRPcHRpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb21wdC1vcHRpb25zJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCZXN0UmVjb3JkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jlc3QtcmVjb3JkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsU2NvcmVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNjb3JlR3JhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtZ3JhZGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNjb3JlRmluYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtZmluYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNjb3JlTXVsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS1tdWx0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxTY29yZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtYmVzdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnJlYWtkb3duR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdicmVha2Rvd24tZ3JpZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSW5zcGVjdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsTmV3U3ByaW50QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25ldy1zcHJpbnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmJnID0gbmV3IEJsdWVwcmludENhbnZhcyhjYW52YXMpO1xuICAgIHRoaXMuc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKGZhbHNlKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnJlbmRlclByb21wdE9wdGlvbnMoKTtcbiAgICB0aGlzLmxvYWRQcm9tcHQoMCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcblxuICAgIC8vIFVwZGF0ZSBjb250cm9sIGhpbnQgZm9yIHRvdWNoIGRldmljZXNcbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgdGhpcy5lbERlY2tIaW50LnRleHRDb250ZW50ID0gJ1RhcCBjYXJkIHRvIHBsYWNlIG9uIHRyYWNrJztcbiAgICB9XG5cbiAgICB2b2lkIHRoaXMuaW5pdEFzeW5jKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaW5pdEFzeW5jKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMuc291bmQucHJlbG9hZCgpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2ZpbGU+KCdkZWFkbGluZV9ibHVlcHJpbnRfcHJvZmlsZScsIERFRkFVTFRfUFJPRklMRSk7XG4gICAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnByb2ZpbGUgPSB7XG4gICAgICAgICAgLi4uREVGQVVMVF9QUk9GSUxFLFxuICAgICAgICAgIC4uLnNhdmVkLFxuICAgICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmJlc3RTY29yZSkgPyBzYXZlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgICAgIHNwcmludHNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5zcHJpbnRzQ29tcGxldGVkKSA/IHNhdmVkLnNwcmludHNDb21wbGV0ZWQgOiAwLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5wcm9maWxlID0geyAuLi5ERUZBVUxUX1BST0ZJTEUgfTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVCZXN0RGlzcGxheXMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFNsb3RzKCk6IFJlY29yZDxTbG90SWQsIFBsYWNlZFNsb3RTdGF0ZT4ge1xuICAgIGNvbnN0IG91dCA9IHt9IGFzIFJlY29yZDxTbG90SWQsIFBsYWNlZFNsb3RTdGF0ZT47XG4gICAgZm9yIChjb25zdCBzcGVjIG9mIFNMT1RfU1BFQ1MpIHtcbiAgICAgIG91dFtzcGVjLmlkXSA9IHtcbiAgICAgICAgc2xvdElkOiBzcGVjLmlkLFxuICAgICAgICBjYXJkSWQ6IG51bGwsXG4gICAgICAgIG1pbnV0ZXM6IHNwZWMuZGVmYXVsdE1pbnV0ZXMsXG4gICAgICAgIHdlYWtuZXNzOiBudWxsLFxuICAgICAgICBqYW1tZWQ6IGZhbHNlLFxuICAgICAgICBqYW1SZWFzb246IG51bGwsXG4gICAgICAgIGphbVJlc29sdmVkV2l0aDogbnVsbCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIGxvYWRQcm9tcHQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHJvbXB0SW5kZXggPSAoKGluZGV4ICUgRVNTQVlfUFJPTVBUUy5sZW5ndGgpICsgRVNTQVlfUFJPTVBUUy5sZW5ndGgpICUgRVNTQVlfUFJPTVBUUy5sZW5ndGg7XG4gICAgdGhpcy5wcm9tcHQgPSBFU1NBWV9QUk9NUFRTW3RoaXMucHJvbXB0SW5kZXhdO1xuICAgIHRoaXMuc2xvdHMgPSB0aGlzLmNyZWF0ZUluaXRpYWxTbG90cygpO1xuICAgIHRoaXMuYmFja3VwUXVvdGVzID0gdGhpcy5wcm9tcHQuYmFja3VwUXVvdGVzLm1hcCgocSkgPT4gKHsgLi4ucSwgdXNlZDogZmFsc2UgfSkpO1xuICAgIHRoaXMucmV2aXNpb25Ub2tlbnMgPSBTVEFSVElOR19SRVZJU0lPTl9UT0tFTlM7XG4gICAgdGhpcy5iYWNrdXBUb2tlbnMgPSBTVEFSVElOR19CQUNLVVBfVE9LRU5TO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IFNQUklOVF9EVVJBVElPTl9TRUNPTkRTO1xuICAgIHRoaXMuZ3JhY2VTZWNvbmRzID0gMDtcbiAgICB0aGlzLmluR3JhY2VQZXJpb2QgPSBmYWxzZTtcbiAgICB0aGlzLmVsYXBzZWRTcHJpbnQgPSAwO1xuICAgIHRoaXMubGFzdFRpY2tTZWNvbmQgPSAtMTtcbiAgICB0aGlzLmphbXNUcmlnZ2VyZWQgPSAwO1xuICAgIHRoaXMubmV4dEphbUF0ID0gMzI7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5sYXN0QnJlYWtkb3duID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmVsU3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3NuYXAnLCAwLjgpO1xuICAgICAgdGhpcy5zdGFydFNwcmludCh0aGlzLnByb21wdEluZGV4KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxMb2NrSW5CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmxvY2tJbkJsdWVwcmludCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiB0aGlzLmxhc3RCcmVha2Rvd24pIHtcbiAgICAgICAgdGhpcy5lbFNjb3JlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZWxNdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucHJvZmlsZS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnZGVhZGxpbmVfYmx1ZXByaW50X3Byb2ZpbGUnLCB0aGlzLnByb2ZpbGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEluc3BlY3RCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJywgMC43KTtcbiAgICAgIHRoaXMuZWxTY29yZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsTmV3U3ByaW50QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdzbmFwJywgMC44KTtcbiAgICAgIHRoaXMuc3RhcnRTcHJpbnQodGhpcy5wcm9tcHRJbmRleCArIDEpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLmVsTXV0ZUJ0bi5jbGljaygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLmVsU3RhcnRCdG4uY2xpY2soKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNwcmludChwcm9tcHRJZHg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIHByb21wdElkeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHRoaXMubG9hZFByb21wdChwcm9tcHRJZHgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRQcm9tcHQodGhpcy5wcm9tcHRJbmRleCk7XG4gICAgfVxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbEFwcC5jbGFzc0xpc3QucmVtb3ZlKCdhcHAtaGlkZGVuJyk7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsU2NvcmVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxMb2NrSW5CdG4udGV4dENvbnRlbnQgPSAnTG9jayBJbiBCbHVlcHJpbnQnO1xuICAgIHRoaXMucmVuZGVyUHJvbXB0T3B0aW9ucygpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgdGhpcy5iZy5idXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC4xMiwgJyMzOGJkZjgnLCAyMik7XG4gIH1cblxuICBwcml2YXRlIGdldFBsYWNlZENvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIFNMT1RfU1BFQ1MucmVkdWNlKChhY2MsIHMpID0+IGFjYyArICh0aGlzLnNsb3RzW3MuaWRdLmNhcmRJZCA/IDEgOiAwKSwgMCk7XG4gIH1cblxuICBwcml2YXRlIGdldFRvdGFsTWludXRlcygpOiBudW1iZXIge1xuICAgIHJldHVybiBTTE9UX1NQRUNTLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyB0aGlzLnNsb3RzW3MuaWRdLm1pbnV0ZXMsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVKYW1TbG90KCk6IFNsb3RJZCB8IG51bGwge1xuICAgIGZvciAoY29uc3QgcyBvZiBTTE9UX1NQRUNTKSB7XG4gICAgICBpZiAodGhpcy5zbG90c1tzLmlkXS5qYW1tZWQpIHJldHVybiBzLmlkO1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VDYXJkKGNhcmRJZDogc3RyaW5nLCB0YXJnZXRTbG90SWQ/OiBTbG90SWQsIGNsaWVudFg/OiBudW1iZXIsIGNsaWVudFk/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLnByb21wdC5jYXJkcy5maW5kKChjKSA9PiBjLmlkID09PSBjYXJkSWQpO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2xvdElkID0gdGFyZ2V0U2xvdElkID8/IGNhcmQuc2xvdFR5cGU7XG4gICAgaWYgKHNsb3RJZCAhPT0gY2FyZC5zbG90VHlwZSkge1xuICAgICAgY29uc3QgdGFyZ2V0U3BlYyA9IFNMT1RfU1BFQ1MuZmluZCgocykgPT4gcy5pZCA9PT0gY2FyZC5zbG90VHlwZSk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgVGhhdCBjYXJkIGJlbG9uZ3MgaW4gJHt0YXJnZXRTcGVjPy5sYWJlbCA/PyBjYXJkLnNsb3RUeXBlfSFgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tzbG90SWRdO1xuICAgIC8vIFJlZnVuZCB0b2tlbiBpZiByZXBsYWNpbmcgYW4gYWxyZWFkeS1maXhlZCBjYXJkIGluIHRoZSBzYW1lIHNsb3Q/IEtlZXAgc2ltcGxlOiBkb24ndCBsb3NlIHdvcmsgdW5sZXNzIHJlcGxhY2luZy5cbiAgICBpZiAoc2xvdC5jYXJkSWQgPT09IGNhcmQuaWQpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzbG90LmNhcmRJZCA9IGNhcmQuaWQ7XG4gICAgc2xvdC53ZWFrbmVzcyA9IGNhcmQud2Vha25lc3MgPyB7IC4uLmNhcmQud2Vha25lc3MsIGZpeGVkOiBmYWxzZSB9IDogbnVsbDtcbiAgICBzbG90LmphbW1lZCA9IGZhbHNlO1xuICAgIHNsb3QuamFtUmVhc29uID0gbnVsbDtcbiAgICBzbG90LmphbVJlc29sdmVkV2l0aCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG5cbiAgICB0aGlzLnNvdW5kLnBsYXkoJ3NuYXAnLCAwLjg1KTtcbiAgICBjb25zdCBzcGVjID0gU0xPVF9TUEVDUy5maW5kKChzKSA9PiBzLmlkID09PSBzbG90SWQpO1xuICAgIHRoaXMuYmcuYnVyc3QoXG4gICAgICBjbGllbnRYID8/IHdpbmRvdy5pbm5lcldpZHRoICogMC42NSxcbiAgICAgIGNsaWVudFkgPz8gd2luZG93LmlubmVySGVpZ2h0ICogMC40NSxcbiAgICAgIHNwZWM/LmNvbG9yID8/ICcjMzhiZGY4JyxcbiAgICAgIDE4XG4gICAgKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNsb3Qoc2xvdElkOiBTbG90SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3Nsb3RJZF07XG4gICAgaWYgKCFzbG90LmNhcmRJZCkgcmV0dXJuO1xuICAgIHNsb3QuY2FyZElkID0gbnVsbDtcbiAgICBzbG90LndlYWtuZXNzID0gbnVsbDtcbiAgICBzbG90LmphbW1lZCA9IGZhbHNlO1xuICAgIHNsb3QuamFtUmVhc29uID0gbnVsbDtcbiAgICBzbG90LmphbVJlc29sdmVkV2l0aCA9IG51bGw7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycsIDAuNyk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRqdXN0TWludXRlcyhzbG90SWQ6IFNsb3RJZCwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3Qgc3BlYyA9IFNMT1RfU1BFQ1MuZmluZCgocykgPT4gcy5pZCA9PT0gc2xvdElkKTtcbiAgICBpZiAoIXNwZWMpIHJldHVybjtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tzbG90SWRdO1xuICAgIGNvbnN0IG5leHQgPSBNYXRoLm1heChzcGVjLm1pbk1pbnV0ZXMsIE1hdGgubWluKHNwZWMubWF4TWludXRlcywgc2xvdC5taW51dGVzICsgZGVsdGEpKTtcbiAgICBpZiAobmV4dCA9PT0gc2xvdC5taW51dGVzKSByZXR1cm47XG4gICAgc2xvdC5taW51dGVzID0gbmV4dDtcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJywgMC42NSk7XG4gICAgdGhpcy5yZW5kZXJIdWRBbmRNZXRlcigpO1xuICAgIHRoaXMucmVuZGVyVGltZWxpbmVTbG90cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXhXZWFrbmVzcyhzbG90SWQ6IFNsb3RJZCwgY2xpZW50WD86IG51bWJlciwgY2xpZW50WT86IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbc2xvdElkXTtcbiAgICBpZiAoIXNsb3Qud2Vha25lc3MgfHwgc2xvdC53ZWFrbmVzcy5maXhlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnJldmlzaW9uVG9rZW5zIDw9IDApIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdObyBSZXZpc2lvbiBUb2tlbnMgbGVmdCEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnJldmlzaW9uVG9rZW5zLS07XG4gICAgc2xvdC53ZWFrbmVzcy5maXhlZCA9IHRydWU7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCd0b2tlbicsIDAuOSk7XG4gICAgdGhpcy5iZy5idXJzdChcbiAgICAgIGNsaWVudFggPz8gd2luZG93LmlubmVyV2lkdGggKiAwLjY4LFxuICAgICAgY2xpZW50WSA/PyB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjQ4LFxuICAgICAgJyMzNGQzOTknLFxuICAgICAgMjRcbiAgICApO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBQYXRjaGVkOiAke3Nsb3Qud2Vha25lc3MubGFiZWx9ICgrJHtzbG90LndlYWtuZXNzLnBvaW50c30gcHRzKWApO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJFdmlkZW5jZUphbSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmdldEFjdGl2ZUphbVNsb3QoKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgY2FuZGlkYXRlczogU2xvdElkW10gPSBbJ2JvZHkxJywgJ2JvZHkyJywgJ2NvdW50ZXJjbGFpbSddLmZpbHRlcihcbiAgICAgIChpZCkgPT4gQm9vbGVhbih0aGlzLnNsb3RzW2lkIGFzIFNsb3RJZF0uY2FyZElkKSAmJiAhdGhpcy5zbG90c1tpZCBhcyBTbG90SWRdLmphbVJlc29sdmVkV2l0aFxuICAgICkgYXMgU2xvdElkW107XG5cbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjaG9zZW4gPSBjYW5kaWRhdGVzW3RoaXMuamFtc1RyaWdnZXJlZCAlIGNhbmRpZGF0ZXMubGVuZ3RoXTtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tjaG9zZW5dO1xuICAgIHNsb3QuamFtbWVkID0gdHJ1ZTtcbiAgICBzbG90LmphbVJlYXNvbiA9IEpBTV9SRUFTT05TW3RoaXMuamFtc1RyaWdnZXJlZCAlIEpBTV9SRUFTT05TLmxlbmd0aF07XG4gICAgdGhpcy5qYW1zVHJpZ2dlcmVkKys7XG5cbiAgICB0aGlzLnNvdW5kLnBsYXkoJ2phbScsIDAuOSk7XG4gICAgdGhpcy5iZy5idXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNTUsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuMzUsICcjZjQzZjVlJywgMjYpO1xuICAgIGNvbnN0IHNwZWMgPSBTTE9UX1NQRUNTLmZpbmQoKHMpID0+IHMuaWQgPT09IGNob3Nlbik7XG4gICAgdGhpcy5zaG93VG9hc3QoYEVWSURFTkNFIEpBTSBvbiAke3NwZWM/LmxhYmVsID8/IGNob3Nlbn0hIFN3YXAgYSBCYWNrdXAgUXVvdGUuYCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUphbVdpdGhCYWNrdXAoYmFja3VwSWQ/OiBzdHJpbmcsIGNsaWVudFg/OiBudW1iZXIsIGNsaWVudFk/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGphbW1lZFNsb3RJZCA9IHRoaXMuZ2V0QWN0aXZlSmFtU2xvdCgpO1xuICAgIGlmICghamFtbWVkU2xvdElkKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTm8gYWN0aXZlIEV2aWRlbmNlIEphbSByaWdodCBub3cuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmJhY2t1cFRva2VucyA8PSAwKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTm8gQmFja3VwIFRva2VucyByZW1haW5pbmchJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcXVvdGUgPSBiYWNrdXBJZFxuICAgICAgPyB0aGlzLmJhY2t1cFF1b3Rlcy5maW5kKChiKSA9PiBiLmlkID09PSBiYWNrdXBJZCAmJiAhYi51c2VkKVxuICAgICAgOiB0aGlzLmJhY2t1cFF1b3Rlcy5maW5kKChiKSA9PiAhYi51c2VkKTtcblxuICAgIGlmICghcXVvdGUpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdObyB1bnVzZWQgQmFja3VwIFF1b3RlcyBhdmFpbGFibGUuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgcXVvdGUudXNlZCA9IHRydWU7XG4gICAgdGhpcy5iYWNrdXBUb2tlbnMtLTtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tqYW1tZWRTbG90SWRdO1xuICAgIHNsb3QuamFtbWVkID0gZmFsc2U7XG4gICAgc2xvdC5qYW1SZWFzb24gPSBudWxsO1xuICAgIHNsb3QuamFtUmVzb2x2ZWRXaXRoID0gYCR7cXVvdGUuc291cmNlVGFnfTogJHtxdW90ZS5xdW90ZX1gO1xuXG4gICAgdGhpcy5zb3VuZC5wbGF5KCdzd2FwJywgMC45Mik7XG4gICAgdGhpcy5iZy5idXJzdChcbiAgICAgIGNsaWVudFggPz8gd2luZG93LmlubmVyV2lkdGggKiAwLjY1LFxuICAgICAgY2xpZW50WSA/PyB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjQ1LFxuICAgICAgJyNmYmJmMjQnLFxuICAgICAgMjRcbiAgICApO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBFdmlkZW5jZSBKYW0gY2xlYXJlZCB3aXRoICR7cXVvdGUuc291cmNlVGFnfSFgKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHVibGljIGxvY2tJbkJsdWVwcmludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgYnJlYWtkb3duID0gY29tcHV0ZVNjb3JlQnJlYWtkb3duKFxuICAgICAgdGhpcy5wcm9tcHQsXG4gICAgICB0aGlzLnNsb3RzLFxuICAgICAgdGhpcy50aW1lUmVtYWluaW5nLFxuICAgICAgdGhpcy5pbkdyYWNlUGVyaW9kLFxuICAgICAgdGhpcy5ncmFjZVNlY29uZHNcbiAgICApO1xuICAgIHRoaXMubGFzdEJyZWFrZG93biA9IGJyZWFrZG93bjtcbiAgICB0aGlzLmxhc3RTY29yZSA9IGJyZWFrZG93bi5maW5hbFNjb3JlO1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMuc291bmQucGxheSgnc3VibWl0JywgMC45NSk7XG4gICAgdGhpcy5iZy5idXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC40NSwgYnJlYWtkb3duLmdyYWRlQ29sb3IsIDM4KTtcblxuICAgIHRoaXMucHJvZmlsZS5zcHJpbnRzQ29tcGxldGVkKys7XG4gICAgaWYgKGJyZWFrZG93bi5maW5hbFNjb3JlID4gdGhpcy5wcm9maWxlLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5wcm9maWxlLmJlc3RTY29yZSA9IGJyZWFrZG93bi5maW5hbFNjb3JlO1xuICAgICAgdGhpcy5wcm9maWxlLmJlc3RHcmFkZSA9IGJyZWFrZG93bi5ncmFkZTtcbiAgICB9XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2RlYWRsaW5lX2JsdWVwcmludF9wcm9maWxlJywgdGhpcy5wcm9maWxlKTtcbiAgICB0aGlzLnVwZGF0ZUJlc3REaXNwbGF5cygpO1xuXG4gICAgdGhpcy5lbExvY2tJbkJ0bi50ZXh0Q29udGVudCA9ICdWaWV3IEF1ZGl0JztcbiAgICB0aGlzLnJlbmRlclNjb3JlTW9kYWwoYnJlYWtkb3duKTtcbiAgICB0aGlzLmVsU2NvcmVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmcudXBkYXRlKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5lbGFwc2VkU3ByaW50ICs9IGR0O1xuXG4gICAgICBpZiAoIXRoaXMuaW5HcmFjZVBlcmlvZCkge1xuICAgICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVSZW1haW5pbmcgLSBkdCk7XG4gICAgICAgIGNvbnN0IHNlYyA9IE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgICAgICBpZiAoc2VjIDw9IDIwICYmIHNlYyA+IDAgJiYgc2VjICE9PSB0aGlzLmxhc3RUaWNrU2Vjb25kKSB7XG4gICAgICAgICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IHNlYztcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ3RpY2snLCAwLjQ1KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmluR3JhY2VQZXJpb2QgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuZ3JhY2VTZWNvbmRzID0gMDtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2phbScsIDAuODUpO1xuICAgICAgICAgIHRoaXMuc2hvd1RvYXN0KCdUaW1lIGV4cGlyZWQhIEVudGVyZWQgR1JBQ0UgUEVSSU9EIChzY29yZSBwZW5hbHR5IGFjdGl2ZSkuJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ3JhY2VTZWNvbmRzICs9IGR0O1xuICAgICAgICBjb25zdCBnU2VjID0gTWF0aC5mbG9vcih0aGlzLmdyYWNlU2Vjb25kcyk7XG4gICAgICAgIGlmIChnU2VjICE9PSB0aGlzLmxhc3RUaWNrU2Vjb25kKSB7XG4gICAgICAgICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IGdTZWM7XG4gICAgICAgICAgaWYgKGdTZWMgJSA1ID09PSAwKSB0aGlzLnNvdW5kLnBsYXkoJ3RpY2snLCAwLjM1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBTY2hlZHVsZSBtaWQtc3ByaW50IEV2aWRlbmNlIEphbXMgb25jZSBwbGF5ZXIgaGFzIHBsYWNlZCBhdCBsZWFzdCAyIHNlY3Rpb25zXG4gICAgICBpZiAodGhpcy5qYW1zVHJpZ2dlcmVkIDwgMiAmJiB0aGlzLmVsYXBzZWRTcHJpbnQgPj0gdGhpcy5uZXh0SmFtQXQgJiYgIXRoaXMuZ2V0QWN0aXZlSmFtU2xvdCgpKSB7XG4gICAgICAgIGlmICh0aGlzLmdldFBsYWNlZENvdW50KCkgPj0gMikge1xuICAgICAgICAgIGNvbnN0IGZpcmVkID0gdGhpcy50cmlnZ2VyRXZpZGVuY2VKYW0oKTtcbiAgICAgICAgICBpZiAoZmlyZWQpIHtcbiAgICAgICAgICAgIHRoaXMubmV4dEphbUF0ID0gdGhpcy5lbGFwc2VkU3ByaW50ICsgNjg7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMudXBkYXRlQ2xvY2tEaXNwbGF5KCk7XG4gICAgfVxuXG4gICAgY29uc3QgcmF0aW8gPSB0aGlzLmluR3JhY2VQZXJpb2QgPyAwIDogdGhpcy50aW1lUmVtYWluaW5nIC8gU1BSSU5UX0RVUkFUSU9OX1NFQ09ORFM7XG4gICAgdGhpcy5iZy5zZXRNb29kKHJhdGlvLCBCb29sZWFuKHRoaXMuZ2V0QWN0aXZlSmFtU2xvdCgpKSwgdGhpcy5pbkdyYWNlUGVyaW9kKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgdGljayA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMubGFzdEZyYW1lVHMpIHRoaXMubGFzdEZyYW1lVHMgPSB0cztcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAodHMgLSB0aGlzLmxhc3RGcmFtZVRzKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdEZyYW1lVHMgPSB0cztcblxuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB0aGlzLmJnLnJlbmRlcigpO1xuXG4gICAgICB0aGlzLnJhZklkID0gd2luZG93LnJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLSBSRU5ERVJJTkcgLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIHRoaXMuZWxFeGFtVGFnLnRleHRDb250ZW50ID0gdGhpcy5wcm9tcHQuZXhhbVRhZztcbiAgICB0aGlzLmVsUHJvbXB0VGV4dC50ZXh0Q29udGVudCA9IHRoaXMucHJvbXB0LnByb21wdFRleHQ7XG4gICAgdGhpcy51cGRhdGVDbG9ja0Rpc3BsYXkoKTtcbiAgICB0aGlzLnJlbmRlckh1ZEFuZE1ldGVyKCk7XG4gICAgdGhpcy5yZW5kZXJEZWNrKCk7XG4gICAgdGhpcy5yZW5kZXJTY3JhdGNocGFkKCk7XG4gICAgdGhpcy5yZW5kZXJUaW1lbGluZVNsb3RzKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZm9ybWF0Q2xvY2soc2Vjb25kczogbnVtYmVyKTogc3RyaW5nIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHNlY29uZHMpKTtcbiAgICBjb25zdCBtID0gTWF0aC5mbG9vcihjbGFtcGVkIC8gNjApO1xuICAgIGNvbnN0IHMgPSBjbGFtcGVkICUgNjA7XG4gICAgcmV0dXJuIGAke1N0cmluZyhtKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNsb2NrRGlzcGxheSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbkdyYWNlUGVyaW9kKSB7XG4gICAgICB0aGlzLmVsQ2xvY2tQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm5pbmcnKTtcbiAgICAgIHRoaXMuZWxDbG9ja1BpbGwuY2xhc3NMaXN0LmFkZCgnZ3JhY2UnKTtcbiAgICAgIHRoaXMuZWxDbG9ja0xhYmVsLnRleHRDb250ZW50ID0gJ0dSQUNFJztcbiAgICAgIHRoaXMuZWxDbG9ja1ZhbHVlLnRleHRDb250ZW50ID0gYCske3RoaXMuZm9ybWF0Q2xvY2sodGhpcy5ncmFjZVNlY29uZHMpfWA7XG4gICAgICBjb25zdCBwZW5hbHR5ID0gTWF0aC5taW4oMC41LCAwLjIgKyB0aGlzLmdyYWNlU2Vjb25kcyAqIDAuMDA1KTtcbiAgICAgIGNvbnN0IG11bHQgPSAoMSAtIHBlbmFsdHkpLnRvRml4ZWQoMik7XG4gICAgICB0aGlzLmVsTXVsdFBpbGwudGV4dENvbnRlbnQgPSBgJHttdWx0fVx1MDBENyBQRU5BTFRZYDtcbiAgICAgIHRoaXMuZWxNdWx0UGlsbC5jbGFzc0xpc3QuYWRkKCdwZW5hbHR5Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxDbG9ja1BpbGwuY2xhc3NMaXN0LnJlbW92ZSgnZ3JhY2UnKTtcbiAgICAgIHRoaXMuZWxDbG9ja1BpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybmluZycsIHRoaXMudGltZVJlbWFpbmluZyA8PSA2MCk7XG4gICAgICB0aGlzLmVsQ2xvY2tMYWJlbC50ZXh0Q29udGVudCA9ICdTUFJJTlQnO1xuICAgICAgdGhpcy5lbENsb2NrVmFsdWUudGV4dENvbnRlbnQgPSB0aGlzLmZvcm1hdENsb2NrKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgICBsZXQgbXVsdFRleHQgPSAnMS4wNFx1MDBENyBDTFVUQ0gnO1xuICAgICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA+PSAxODApIG11bHRUZXh0ID0gJzEuMjVcdTAwRDcgQk9OVVMnO1xuICAgICAgZWxzZSBpZiAodGhpcy50aW1lUmVtYWluaW5nID49IDEyMCkgbXVsdFRleHQgPSAnMS4xOFx1MDBENyBCT05VUyc7XG4gICAgICBlbHNlIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPj0gNjApIG11bHRUZXh0ID0gJzEuMTBcdTAwRDcgQk9OVVMnO1xuICAgICAgdGhpcy5lbE11bHRQaWxsLnRleHRDb250ZW50ID0gbXVsdFRleHQ7XG4gICAgICB0aGlzLmVsTXVsdFBpbGwuY2xhc3NMaXN0LnJlbW92ZSgncGVuYWx0eScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkQW5kTWV0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5lbFJldkNvdW50LnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMucmV2aXNpb25Ub2tlbnMpO1xuICAgIHRoaXMuZWxCYWtDb3VudC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmJhY2t1cFRva2Vucyk7XG5cbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuZ2V0VG90YWxNaW51dGVzKCk7XG4gICAgdGhpcy5lbEJ1ZGdldEJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ292ZXInLCAndW5kZXInKTtcbiAgICBpZiAodG90YWwgPT09IFRPVEFMX0VYQU1fTUlOVVRFUykge1xuICAgICAgdGhpcy5lbEJ1ZGdldEJhZGdlLnRleHRDb250ZW50ID0gYCR7dG90YWx9IC8gNDBtIEJBTEFOQ0VEYDtcbiAgICB9IGVsc2UgaWYgKHRvdGFsID4gVE9UQUxfRVhBTV9NSU5VVEVTKSB7XG4gICAgICB0aGlzLmVsQnVkZ2V0QmFkZ2UudGV4dENvbnRlbnQgPSBgJHt0b3RhbH0gLyA0MG0gT1ZFUiAoKyR7dG90YWwgLSA0MH1tKWA7XG4gICAgICB0aGlzLmVsQnVkZ2V0QmFkZ2UuY2xhc3NMaXN0LmFkZCgnb3ZlcicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQnVkZ2V0QmFkZ2UudGV4dENvbnRlbnQgPSBgJHt0b3RhbH0gLyA0MG0gVU5ERVIgKC0kezQwIC0gdG90YWx9bSlgO1xuICAgICAgdGhpcy5lbEJ1ZGdldEJhZGdlLmNsYXNzTGlzdC5hZGQoJ3VuZGVyJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbFRpbWVsaW5lU3RhdHVzLnRleHRDb250ZW50ID0gYCR7dGhpcy5nZXRQbGFjZWRDb3VudCgpfSAvICR7U0xPVF9TUEVDUy5sZW5ndGh9IHNlY3Rpb25zIHBsYWNlZGA7XG5cbiAgICAvLyBTdGFja2VkIDQwbSBiYXJcbiAgICBjb25zdCBkZW5vbSA9IE1hdGgubWF4KFRPVEFMX0VYQU1fTUlOVVRFUywgdG90YWwpO1xuICAgIHRoaXMuZWxTdGFja2VkQmFyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc3BlYyBvZiBTTE9UX1NQRUNTKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tzcGVjLmlkXTtcbiAgICAgIGNvbnN0IHNlZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2VnLmNsYXNzTmFtZSA9IGBzdGFja2VkLXNlZyR7c2xvdC5jYXJkSWQgPyAnJyA6ICcgZW1wdHknfWA7XG4gICAgICBzZWcuc3R5bGUud2lkdGggPSBgJHsoc2xvdC5taW51dGVzIC8gZGVub20pICogMTAwfSVgO1xuICAgICAgc2VnLnN0eWxlLmJhY2tncm91bmQgPSBzcGVjLmNvbG9yO1xuICAgICAgc2VnLnRleHRDb250ZW50ID0gYCR7c3BlYy5zaG9ydExhYmVsLnNsaWNlKDAsIDEpfSAke3Nsb3QubWludXRlc31tYDtcbiAgICAgIHNlZy50aXRsZSA9IGAke3NwZWMubGFiZWx9OiAke3Nsb3QubWludXRlc31tYDtcbiAgICAgIHRoaXMuZWxTdGFja2VkQmFyLmFwcGVuZENoaWxkKHNlZyk7XG4gICAgfVxuXG4gICAgY29uc3QgamFtbWVkU2xvdElkID0gdGhpcy5nZXRBY3RpdmVKYW1TbG90KCk7XG4gICAgaWYgKGphbW1lZFNsb3RJZCkge1xuICAgICAgY29uc3Qgc3BlYyA9IFNMT1RfU1BFQ1MuZmluZCgocykgPT4gcy5pZCA9PT0gamFtbWVkU2xvdElkKTtcbiAgICAgIHRoaXMuZWxKYW1CYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy5lbEphbUJhbm5lclRleHQudGV4dENvbnRlbnQgPSBgRVZJREVOQ0UgSkFNIFske3NwZWM/LmxhYmVsfV06ICR7dGhpcy5zbG90c1tqYW1tZWRTbG90SWRdLmphbVJlYXNvbiA/PyAnJ31gO1xuICAgICAgdGhpcy5lbFNjcmF0Y2hwYWRQYW5lbC5jbGFzc0xpc3QuYWRkKCdqYW0tYWxlcnQnKTtcbiAgICAgIHRoaXMuZWxTY3JhdGNocGFkSGludC50ZXh0Q29udGVudCA9ICdUQVAgUVVPVEUgVE8gU1dBUCEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsSmFtQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuZWxTY3JhdGNocGFkUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnamFtLWFsZXJ0Jyk7XG4gICAgICB0aGlzLmVsU2NyYXRjaHBhZEhpbnQudGV4dENvbnRlbnQgPSAnU3dhcCBpbiBkdXJpbmcgRXZpZGVuY2UgSmFtJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRlY2soKTogdm9pZCB7XG4gICAgdGhpcy5lbERlY2tMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHBsYWNlZElkcyA9IG5ldyBTZXQoT2JqZWN0LnZhbHVlcyh0aGlzLnNsb3RzKS5tYXAoKHMpID0+IHMuY2FyZElkKS5maWx0ZXIoQm9vbGVhbikpO1xuXG4gICAgZm9yIChjb25zdCBjYXJkIG9mIHRoaXMucHJvbXB0LmNhcmRzKSB7XG4gICAgICBjb25zdCBzcGVjID0gU0xPVF9TUEVDUy5maW5kKChzKSA9PiBzLmlkID09PSBjYXJkLnNsb3RUeXBlKSE7XG4gICAgICBjb25zdCBpc1BsYWNlZCA9IHBsYWNlZElkcy5oYXMoY2FyZC5pZCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZENhcmRJZCA9PT0gY2FyZC5pZDtcblxuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGVsLmNsYXNzTmFtZSA9IGBkZWNrLWNhcmQke2lzUGxhY2VkID8gJyBwbGFjZWQnIDogJyd9JHtpc1NlbGVjdGVkID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tc2xvdC1jb2xvcicsIHNwZWMuY29sb3IpO1xuICAgICAgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tc2xvdC1zb2Z0Jywgc3BlYy5jb2xvclNvZnQpO1xuICAgICAgZWwuZHJhZ2dhYmxlID0gdHJ1ZTtcblxuICAgICAgZWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjay1jYXJkLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xvdC10YWdcIj4ke3NwZWMuc2hvcnRMYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJkZWNrLWNhcmQtdGl0bGVcIj4ke2NhcmQudGl0bGV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGVjay1jYXJkLWFjdGlvblwiPiR7aXNQbGFjZWQgPyAnUExBQ0VEJyA6ICcrIFBMQUNFJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjay1jYXJkLXNuaXBwZXRcIj4ke2NhcmQuc25pcHBldH08L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsIChlKSA9PiB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdDYXJkSWQgPSBjYXJkLmlkO1xuICAgICAgICB0aGlzLmRyYWdnaW5nQmFja3VwSWQgPSBudWxsO1xuICAgICAgICBlLmRhdGFUcmFuc2Zlcj8uc2V0RGF0YSgndGV4dC9wbGFpbicsIGBjYXJkOiR7Y2FyZC5pZH1gKTtcbiAgICAgIH0pO1xuXG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdkcmFnZW5kJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmRyYWdnaW5nQ2FyZElkID0gbnVsbDtcbiAgICAgIH0pO1xuXG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIHRoaXMucGxhY2VDYXJkKGNhcmQuaWQsIGNhcmQuc2xvdFR5cGUsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmVsRGVja0xpc3QuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NyYXRjaHBhZCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsU2NyYXRjaHBhZExpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgaGFzSmFtID0gQm9vbGVhbih0aGlzLmdldEFjdGl2ZUphbVNsb3QoKSk7XG5cbiAgICBmb3IgKGNvbnN0IGJxIG9mIHRoaXMuYmFja3VwUXVvdGVzKSB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZWwuY2xhc3NOYW1lID0gYGJhY2t1cC1jYXJkJHticS51c2VkID8gJyB1c2VkJyA6ICcnfWA7XG4gICAgICBlbC5kcmFnZ2FibGUgPSAhYnEudXNlZDtcblxuICAgICAgZWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmFja3VwLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFja3VwLXRhZ1wiPiR7YnEuc291cmNlVGFnfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJhY2t1cC1jdGFcIj4ke2JxLnVzZWQgPyAnREVQTE9ZRUQgXHUyNzEzJyA6IGhhc0phbSA/ICdUQVAgVE8gU1dBUCBcdTIxOTInIDogJ1JFQURZJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmFja3VwLXF1b3RlXCI+JHticS5xdW90ZX08L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGlmICghYnEudXNlZCkge1xuICAgICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdkcmFnc3RhcnQnLCAoZSkgPT4ge1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdCYWNrdXBJZCA9IGJxLmlkO1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdDYXJkSWQgPSBudWxsO1xuICAgICAgICAgIGUuZGF0YVRyYW5zZmVyPy5zZXREYXRhKCd0ZXh0L3BsYWluJywgYGJhY2t1cDoke2JxLmlkfWApO1xuICAgICAgICB9KTtcbiAgICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nQmFja3VwSWQgPSBudWxsO1xuICAgICAgICB9KTtcbiAgICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICAgIHRoaXMucmVzb2x2ZUphbVdpdGhCYWNrdXAoYnEuaWQsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZWxTY3JhdGNocGFkTGlzdC5hcHBlbmRDaGlsZChlbCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaW1lbGluZVNsb3RzKCk6IHZvaWQge1xuICAgIHRoaXMuZWxUaW1lbGluZVNsb3RzLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBzcGVjIG9mIFNMT1RfU1BFQ1MpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3NwZWMuaWRdO1xuICAgICAgY29uc3QgY2FyZCA9IHNsb3QuY2FyZElkID8gdGhpcy5wcm9tcHQuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gc2xvdC5jYXJkSWQpID8/IG51bGwgOiBudWxsO1xuICAgICAgY29uc3Qgb3V0QmFuZCA9IHNsb3QubWludXRlcyA8IHNwZWMuaWRlYWxNaW4gfHwgc2xvdC5taW51dGVzID4gc3BlYy5pZGVhbE1heDtcblxuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gYHNsb3Qtcm93JHtzbG90LmphbW1lZCA/ICcgamFtbWVkJyA6ICcnfWA7XG4gICAgICByb3cuc3R5bGUuc2V0UHJvcGVydHkoJy0tc2xvdC1jb2xvcicsIHNwZWMuY29sb3IpO1xuICAgICAgcm93LmRhdGFzZXQuc2xvdElkID0gc3BlYy5pZDtcblxuICAgICAgLy8gRHJhZy1hbmQtZHJvcCBoYW5kbGVyc1xuICAgICAgcm93LmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdvdmVyJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICByb3cuY2xhc3NMaXN0LmFkZCgnZHJhZy1vdmVyJyk7XG4gICAgICB9KTtcbiAgICAgIHJvdy5hZGRFdmVudExpc3RlbmVyKCdkcmFnbGVhdmUnLCAoKSA9PiB7XG4gICAgICAgIHJvdy5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKTtcbiAgICAgIH0pO1xuICAgICAgcm93LmFkZEV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHJvdy5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKTtcbiAgICAgICAgY29uc3QgcGF5bG9hZCA9IGUuZGF0YVRyYW5zZmVyPy5nZXREYXRhKCd0ZXh0L3BsYWluJykgfHwgJyc7XG4gICAgICAgIGlmICh0aGlzLmRyYWdnaW5nQ2FyZElkIHx8IHBheWxvYWQuc3RhcnRzV2l0aCgnY2FyZDonKSkge1xuICAgICAgICAgIGNvbnN0IGlkID0gdGhpcy5kcmFnZ2luZ0NhcmRJZCA/PyBwYXlsb2FkLnNsaWNlKDUpO1xuICAgICAgICAgIHRoaXMucGxhY2VDYXJkKGlkLCBzcGVjLmlkLCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnZ2luZ0JhY2t1cElkIHx8IHBheWxvYWQuc3RhcnRzV2l0aCgnYmFja3VwOicpKSB7XG4gICAgICAgICAgY29uc3QgaWQgPSB0aGlzLmRyYWdnaW5nQmFja3VwSWQgPz8gcGF5bG9hZC5zbGljZSg3KTtcbiAgICAgICAgICBpZiAoc2xvdC5qYW1tZWQpIHtcbiAgICAgICAgICAgIHRoaXMucmVzb2x2ZUphbVdpdGhCYWNrdXAoaWQsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBoZWFkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkLmNsYXNzTmFtZSA9ICdzbG90LWhlYWQnO1xuICAgICAgaGVhZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbG90LW1ldGFcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsb3QtbmFtZVwiPiR7c3BlYy5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbG90LWlkZWFsXCI+SWRlYWwgJHtzcGVjLmlkZWFsTWlufVx1MjAxMyR7c3BlYy5pZGVhbE1heH1tPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsb3Qtc3RlcHBlclwiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzdGVwLWJ0blwiIGRhdGEtYWN0PVwiZGVjXCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJEZWNyZWFzZSBtaW51dGVzXCI+XHUyMjEyPC9idXR0b24+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGVwLXZhbCR7b3V0QmFuZCA/ICcgb3V0LWJhbmQnIDogJyd9XCI+JHtzbG90Lm1pbnV0ZXN9bTwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3RlcC1idG5cIiBkYXRhLWFjdD1cImluY1wiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiSW5jcmVhc2UgbWludXRlc1wiPis8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBoZWFkLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdD1cImRlY1wiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWRqdXN0TWludXRlcyhzcGVjLmlkLCAtMSkpO1xuICAgICAgaGVhZC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Q9XCJpbmNcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkanVzdE1pbnV0ZXMoc3BlYy5pZCwgMSkpO1xuICAgICAgcm93LmFwcGVuZENoaWxkKGhlYWQpO1xuXG4gICAgICBpZiAoIWNhcmQpIHtcbiAgICAgICAgY29uc3QgZHJvcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBkcm9wLmNsYXNzTmFtZSA9ICdzbG90LWVtcHR5LWRyb3AnO1xuICAgICAgICBkcm9wLnRleHRDb250ZW50ID0gYERyb3Agb3IgdGFwIGEgJHtzcGVjLnNob3J0TGFiZWx9IGNhcmQgZnJvbSB0aGUgT3V0bGluZSBEZWNrYDtcbiAgICAgICAgcm93LmFwcGVuZENoaWxkKGRyb3ApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYm9keSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBib2R5LmNsYXNzTmFtZSA9ICdzbG90LWJvZHknO1xuXG4gICAgICAgIGNvbnN0IGNvbnRlbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgY29udGVudC5jbGFzc05hbWUgPSAnc2xvdC1jYXJkLWNvbnRlbnQnO1xuICAgICAgICBjb25zdCBkaXNwbGF5U25pcHBldCA9IHNsb3Qud2Vha25lc3M/LmZpeGVkID8gY2FyZC5pbXByb3ZlZFNuaXBwZXQgOiBjYXJkLnNuaXBwZXQ7XG5cbiAgICAgICAgY29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsb3QtY2FyZC10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xvdC1jYXJkLXRleHRcIj4ke1xuICAgICAgICAgICAgc2xvdC5qYW1SZXNvbHZlZFdpdGggPyBgJHtkaXNwbGF5U25pcHBldH0gXHUyMDE0IFske3Nsb3QuamFtUmVzb2x2ZWRXaXRofV1gIDogZGlzcGxheVNuaXBwZXRcbiAgICAgICAgICB9PC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGJvZHkuYXBwZW5kQ2hpbGQoY29udGVudCk7XG4gICAgICAgIHJvdy5hcHBlbmRDaGlsZChib2R5KTtcblxuICAgICAgICBjb25zdCBhY3Rpb25zID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGFjdGlvbnMuY2xhc3NOYW1lID0gJ3Nsb3QtYWN0aW9ucyc7XG5cbiAgICAgICAgaWYgKHNsb3Qud2Vha25lc3MpIHtcbiAgICAgICAgICBpZiAoc2xvdC53ZWFrbmVzcy5maXhlZCkge1xuICAgICAgICAgICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgICBiYWRnZS5jbGFzc05hbWUgPSAncGF0Y2hlZC1iYWRnZSc7XG4gICAgICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGBcdTI3MTMgRml4ZWQ6ICR7c2xvdC53ZWFrbmVzcy5sYWJlbH1gO1xuICAgICAgICAgICAgYWN0aW9ucy5hcHBlbmRDaGlsZChiYWRnZSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IGZpeEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICAgICAgZml4QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgICAgIGZpeEJ0bi5jbGFzc05hbWUgPSAnd2Vha25lc3MtYnRuJztcbiAgICAgICAgICAgIGZpeEJ0bi5kaXNhYmxlZCA9IHRoaXMucmV2aXNpb25Ub2tlbnMgPD0gMDtcbiAgICAgICAgICAgIGZpeEJ0bi50aXRsZSA9IHNsb3Qud2Vha25lc3MuZGV0YWlsO1xuICAgICAgICAgICAgZml4QnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImltcGFjdC1waWxsICR7c2xvdC53ZWFrbmVzcy5pbXBhY3R9XCI+JHtzbG90LndlYWtuZXNzLmltcGFjdH08L3NwYW4+IEZpeCAke3Nsb3Qud2Vha25lc3MubGFiZWx9IChcdTIyMTIxIFRva2VuKWA7XG4gICAgICAgICAgICBmaXhCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4gdGhpcy5maXhXZWFrbmVzcyhzcGVjLmlkLCBlLmNsaWVudFgsIGUuY2xpZW50WSkpO1xuICAgICAgICAgICAgYWN0aW9ucy5hcHBlbmRDaGlsZChmaXhCdG4pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzbG90LmphbW1lZCkge1xuICAgICAgICAgIGNvbnN0IGphbUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICAgIGphbUJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgICAgamFtQnRuLmNsYXNzTmFtZSA9ICdqYW0tZml4LWJ0bic7XG4gICAgICAgICAgamFtQnRuLmRpc2FibGVkID0gdGhpcy5iYWNrdXBUb2tlbnMgPD0gMDtcbiAgICAgICAgICBqYW1CdG4udGV4dENvbnRlbnQgPSAnXHUyNkEwIFN3YXAgQmFja3VwIFF1b3RlIChcdTIyMTIxIEJhY2t1cCknO1xuICAgICAgICAgIGphbUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB0aGlzLnJlc29sdmVKYW1XaXRoQmFja3VwKHVuZGVmaW5lZCwgZS5jbGllbnRYLCBlLmNsaWVudFkpKTtcbiAgICAgICAgICBhY3Rpb25zLmFwcGVuZENoaWxkKGphbUJ0bik7XG4gICAgICAgIH0gZWxzZSBpZiAoc2xvdC5qYW1SZXNvbHZlZFdpdGgpIHtcbiAgICAgICAgICBjb25zdCBvayA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICBvay5jbGFzc05hbWUgPSAncGF0Y2hlZC1iYWRnZSc7XG4gICAgICAgICAgb2sudGV4dENvbnRlbnQgPSAnXHUyNzEzIEJhY2t1cCBRdW90ZSBWZXJpZmllZCc7XG4gICAgICAgICAgYWN0aW9ucy5hcHBlbmRDaGlsZChvayk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBjbGVhckJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBjbGVhckJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGNsZWFyQnRuLmNsYXNzTmFtZSA9ICdjbGVhci1zbG90LWJ0bic7XG4gICAgICAgIGNsZWFyQnRuLnRleHRDb250ZW50ID0gJ1JlbW92ZSc7XG4gICAgICAgIGNsZWFyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbGVhclNsb3Qoc3BlYy5pZCkpO1xuICAgICAgICBhY3Rpb25zLmFwcGVuZENoaWxkKGNsZWFyQnRuKTtcblxuICAgICAgICByb3cuYXBwZW5kQ2hpbGQoYWN0aW9ucyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZWxUaW1lbGluZVNsb3RzLmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQcm9tcHRPcHRpb25zKCk6IHZvaWQge1xuICAgIHRoaXMuZWxQcm9tcHRPcHRpb25zLmlubmVySFRNTCA9ICcnO1xuICAgIEVTU0FZX1BST01QVFMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHByb21wdC1vcHQke2lkeCA9PT0gdGhpcy5wcm9tcHRJbmRleCA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwicHJvbXB0LW9wdC10YWdcIj4ke3AuZXhhbVRhZ308L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInByb21wdC1vcHQtbmFtZVwiPiR7cC50aXRsZX08L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snLCAwLjcpO1xuICAgICAgICB0aGlzLmxvYWRQcm9tcHQoaWR4KTtcbiAgICAgICAgdGhpcy5yZW5kZXJQcm9tcHRPcHRpb25zKCk7XG4gICAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxQcm9tcHRPcHRpb25zLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjb3JlTW9kYWwoYmQ6IFNjb3JlQnJlYWtkb3duKTogdm9pZCB7XG4gICAgdGhpcy5lbFNjb3JlR3JhZGUudGV4dENvbnRlbnQgPSBiZC5ncmFkZTtcbiAgICB0aGlzLmVsU2NvcmVHcmFkZS5zdHlsZS5jb2xvciA9IGJkLmdyYWRlQ29sb3I7XG4gICAgdGhpcy5lbFNjb3JlRmluYWwudGV4dENvbnRlbnQgPSBgJHtiZC5maW5hbFNjb3JlfSBQVFNgO1xuICAgIHRoaXMuZWxTY29yZU11bHQudGV4dENvbnRlbnQgPSBiZC5tdWx0aXBsaWVyTGFiZWw7XG4gICAgdGhpcy5lbFNjb3JlTXVsdC5jbGFzc0xpc3QudG9nZ2xlKCdwZW5hbHR5JywgYmQuaW5HcmFjZVBlcmlvZCk7XG4gICAgdGhpcy5lbFNjb3JlQmVzdC50ZXh0Q29udGVudCA9IGBCRVNUOiAke3RoaXMucHJvZmlsZS5iZXN0U2NvcmV9YDtcblxuICAgIGNvbnN0IHJvd3MgPSBbXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnT3V0bGluZSBDb21wbGV0ZW5lc3MgJiBRdWFsaXR5JyxcbiAgICAgICAgc2NvcmU6IGJkLm91dGxpbmVTY29yZSxcbiAgICAgICAgbWF4OiBiZC5vdXRsaW5lTWF4LFxuICAgICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgICAgICBub3RlczogYmQub3V0bGluZURldGFpbHMsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJzQwLU1pbnV0ZSBUaW1lIEJ1ZGdldCBCYWxhbmNlJyxcbiAgICAgICAgc2NvcmU6IGJkLnBhY2luZ1Njb3JlLFxuICAgICAgICBtYXg6IGJkLnBhY2luZ01heCxcbiAgICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgICAgbm90ZXM6IGJkLnBhY2luZ0RldGFpbHMsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ1dlYWtuZXNzZXMgUGF0Y2hlZCAmIEphbSBEZWZlbnNlJyxcbiAgICAgICAgc2NvcmU6IGJkLnJldmlzaW9uU2NvcmUsXG4gICAgICAgIG1heDogYmQucmV2aXNpb25NYXgsXG4gICAgICAgIGNvbG9yOiAnI2E3OGJmYScsXG4gICAgICAgIG5vdGVzOiBiZC5yZXZpc2lvbkRldGFpbHMsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICB0aGlzLmVsQnJlYWtkb3duR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHIgb2Ygcm93cykge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChyLnNjb3JlIC8gci5tYXgpICogMTAwKSkpO1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2JkLXJvdyc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmQtdG9wXCI+XG4gICAgICAgICAgPHNwYW4+JHtyLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJkLXNjb3JlXCI+JHtyLnNjb3JlfSAvICR7ci5tYXh9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJkLWJhclwiPjxkaXYgY2xhc3M9XCJiZC1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3BjdH0lO2JhY2tncm91bmQ6JHtyLmNvbG9yfVwiPjwvZGl2PjwvZGl2PlxuICAgICAgICA8dWwgY2xhc3M9XCJiZC1ub3Rlc1wiPiR7ci5ub3Rlcy5tYXAoKG4pID0+IGA8bGk+JHtufTwvbGk+YCkuam9pbignJyl9PC91bD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmVsQnJlYWtkb3duR3JpZC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmVzdERpc3BsYXlzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnByb2ZpbGUuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy5lbEJlc3RSZWNvcmQudGV4dENvbnRlbnQgPSBgQkVTVCBTQ09SRTogJHt0aGlzLnByb2ZpbGUuYmVzdFNjb3JlfSAoJHt0aGlzLnByb2ZpbGUuYmVzdEdyYWRlfSlgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQmVzdFJlY29yZC50ZXh0Q29udGVudCA9ICdCRVNUIFNDT1JFOiBcdTIwMTQnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmVsTXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ01VVEVEJyA6ICdBVURJTyBPTic7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZWxUb2FzdC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDI2MDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiB0aGlzLmxhc3RTY29yZSxcbiAgICAgICAgbGl2ZXM6IHRoaXMucmV2aXNpb25Ub2tlbnMsXG4gICAgICAgIHRpbWVSZW1haW5pbmc6IHRoaXMudGltZVJlbWFpbmluZyxcbiAgICAgICAgZ3JhY2VTZWNvbmRzOiB0aGlzLmdyYWNlU2Vjb25kcyxcbiAgICAgICAgaW5HcmFjZVBlcmlvZDogdGhpcy5pbkdyYWNlUGVyaW9kLFxuICAgICAgICByZXZpc2lvblRva2VuczogdGhpcy5yZXZpc2lvblRva2VucyxcbiAgICAgICAgYmFja3VwVG9rZW5zOiB0aGlzLmJhY2t1cFRva2VucyxcbiAgICAgICAgcGxhY2VkQ291bnQ6IHRoaXMuZ2V0UGxhY2VkQ291bnQoKSxcbiAgICAgICAgdG90YWxNaW51dGVzOiB0aGlzLmdldFRvdGFsTWludXRlcygpLFxuICAgICAgICBhY3RpdmVKYW1TbG90OiB0aGlzLmdldEFjdGl2ZUphbVNsb3QoKSxcbiAgICAgICAgcHJvbXB0SWQ6IHRoaXMucHJvbXB0LmlkLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgcGxhY2VkQ291bnQ6IHRoaXMuZ2V0UGxhY2VkQ291bnQoKSB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4xKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmJnLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydFNwcmludDogKHByb21wdEluZGV4PzogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRTcHJpbnQocHJvbXB0SW5kZXgpO1xuICAgICAgfSxcbiAgICAgIGxvY2tJbkJsdWVwcmludDogKCkgPT4ge1xuICAgICAgICB0aGlzLmxvY2tJbkJsdWVwcmludCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHBsYWNlZENvdW50ID0gdGhpcy5nZXRQbGFjZWRDb3VudCgpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5sYXN0U2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSB0aGlzLnJldmlzaW9uVG9rZW5zO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRpbWVSZW1haW5pbmcgPSBOdW1iZXIodGhpcy50aW1lUmVtYWluaW5nLnRvRml4ZWQoMikpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmdyYWNlU2Vjb25kcyA9IE51bWJlcih0aGlzLmdyYWNlU2Vjb25kcy50b0ZpeGVkKDIpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5pbkdyYWNlUGVyaW9kID0gdGhpcy5pbkdyYWNlUGVyaW9kO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnJldmlzaW9uVG9rZW5zID0gdGhpcy5yZXZpc2lvblRva2VucztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5iYWNrdXBUb2tlbnMgPSB0aGlzLmJhY2t1cFRva2VucztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGFjZWRDb3VudCA9IHBsYWNlZENvdW50O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRvdGFsTWludXRlcyA9IHRoaXMuZ2V0VG90YWxNaW51dGVzKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYWN0aXZlSmFtU2xvdCA9IHRoaXMuZ2V0QWN0aXZlSmFtU2xvdCgpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnByb21wdElkID0gdGhpcy5wcm9tcHQuaWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyLnBsYWNlZENvdW50ID0gcGxhY2VkQ291bnQ7XG4gIH1cbn1cblxudm9pZCBkb2N1bWVudC5mb250cy5yZWFkeS50aGVuKCgpID0+IHtcbiAgbmV3IERlYWRsaW5lQmx1ZXByaW50QXBwKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJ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
