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

  // src/audio/SoundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "twin-mirror-verse-lab-muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/gallery_ambient.mp3",
          flip: "assets/audio/sfx_flip.wav",
          chime: "assets/audio/sfx_chime.wav",
          ink: "assets/audio/sfx_ink.wav",
          resonance: "assets/audio/sfx_resonance.wav",
          stamp: "assets/audio/sfx_stamp.wav",
          error: "assets/audio/sfx_error.wav",
          complete: "assets/audio/sfx_complete.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      void this.audio.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
        }
      });
    }
    play(key, opts) {
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.75,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.03
      });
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
    dispose() {
      this.audio.dispose();
    }
  };

  // src/canvas/GalleryCanvas.ts
  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  var GalleryCanvas = class {
    canvas;
    ctx;
    bgImage;
    bgReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    currentMood = [44, 74, 107];
    targetMood = [44, 74, 107];
    moodFlash = 0;
    blooms = [];
    waves = [];
    motes = [];
    resizeHandler;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D gallery canvas context");
      }
      this.ctx = ctx;
      this.bgImage = new Image();
      this.bgImage.onload = () => {
        this.bgReady = true;
      };
      this.bgImage.src = "assets/backgrounds/gallery_wall.png";
      this.initMotes();
      this.seedAmbientWash();
      this.resizeHandler = () => this.resize();
      window.addEventListener("resize", this.resizeHandler);
      this.resize();
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 34; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          size: 1.2 + Math.random() * 2.4,
          alpha: 0.16 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    seedAmbientWash() {
      this.blooms = [];
      this.addInkBloom(0.12, 0.22, "#2c4a6b", 0.24, 0.14);
      this.addInkBloom(0.88, 0.78, "#704966", 0.26, 0.14);
    }
    resetGallery() {
      this.waves = [];
      this.moodFlash = 0;
      this.setMood("#2c4a6b");
      this.seedAmbientWash();
    }
    setMood(hexColor) {
      this.targetMood = hexToRgb(hexColor);
    }
    addInkBloom(xNorm, yNorm, color, radiusFactor = 0.26, targetAlpha = 0.22) {
      const lobes = [];
      const lobeCount = 7;
      for (let i = 0; i < lobeCount; i++) {
        lobes.push({
          angle: i / lobeCount * Math.PI * 2 + (Math.random() - 0.5) * 0.4,
          dist: 0.24 + Math.random() * 0.32,
          radiusRatio: 0.52 + Math.random() * 0.36,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.blooms.push({
        xNorm,
        yNorm,
        color,
        targetRadius: radiusFactor,
        currentRadius: 0.02,
        alpha: 0.01,
        targetAlpha,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() < 0.5 ? -1 : 1) * (0.04 + Math.random() * 0.05),
        age: 0,
        lobes
      });
      if (this.blooms.length > 18) {
        this.blooms.shift();
      }
    }
    triggerResonanceShock(color, goldColor = "#c99b44", xNorm = 0.5, yNorm = 0.5, strong = true) {
      this.setMood(color);
      this.moodFlash = strong ? 0.28 : 0.14;
      const ringCount = strong ? 3 : 2;
      for (let i = 0; i < ringCount; i++) {
        this.waves.push({
          xNorm,
          yNorm,
          color,
          goldColor,
          radius: 10 + i * 18,
          maxRadius: Math.hypot(this.width, this.height) * (strong ? 0.72 : 0.48),
          alpha: strong ? 0.65 - i * 0.14 : 0.42 - i * 0.12,
          age: -i * 0.12,
          duration: strong ? 1.55 : 1.05
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.time += clamped;
      const lerp = 1 - Math.exp(-clamped * 2.4);
      for (let i = 0; i < 3; i++) {
        this.currentMood[i] += (this.targetMood[i] - this.currentMood[i]) * lerp;
      }
      this.moodFlash = Math.max(0, this.moodFlash - clamped * 0.45);
      for (const b of this.blooms) {
        b.age += clamped;
        b.rotation += b.spin * clamped;
        b.currentRadius += (b.targetRadius - b.currentRadius) * (1 - Math.exp(-clamped * 1.9));
        b.alpha += (b.targetAlpha - b.alpha) * (1 - Math.exp(-clamped * 2.2));
      }
      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.age += clamped;
        if (w.age >= w.duration) {
          this.waves.splice(i, 1);
        }
      }
      for (const m of this.motes) {
        m.x += (m.vx + Math.sin(this.time * 0.6 + m.phase) * 3e-3) * clamped;
        m.y += m.vy * clamped;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const minDim = Math.min(w, h);
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.fillStyle = "#f5eee0";
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady && this.bgImage.naturalWidth > 0) {
        const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let drawX = 0;
        let drawY = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          drawY = (h - drawH) * 0.5;
        } else {
          drawW = h * imgAspect;
          drawX = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
      }
      for (const b of this.blooms) {
        const [r, g, bl] = hexToRgb(b.color);
        const cx = b.xNorm * w;
        const cy = b.yNorm * h;
        const baseR = b.currentRadius * Math.max(w, h) * 0.72;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(b.rotation);
        for (const lobe of b.lobes) {
          const wobble = Math.sin(this.time * 0.55 + lobe.phase) * 0.06;
          const lx = Math.cos(lobe.angle) * baseR * (lobe.dist + wobble);
          const ly = Math.sin(lobe.angle) * baseR * (lobe.dist + wobble);
          const lr = baseR * lobe.radiusRatio;
          const grad = ctx.createRadialGradient(lx, ly, lr * 0.08, lx, ly, lr);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${b.alpha * 0.85})`);
          grad.addColorStop(0.6, `rgba(${r}, ${g}, ${bl}, ${b.alpha * 0.42})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      const [mr, mg, mb] = this.currentMood;
      const moodGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, minDim * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      moodGrad.addColorStop(0, `rgba(${Math.round(mr)}, ${Math.round(mg)}, ${Math.round(mb)}, ${0.02 + this.moodFlash * 0.25})`);
      moodGrad.addColorStop(1, `rgba(${Math.round(mr)}, ${Math.round(mg)}, ${Math.round(mb)}, ${0.14 + this.moodFlash * 0.3})`);
      ctx.fillStyle = moodGrad;
      ctx.fillRect(0, 0, w, h);
      for (const wave of this.waves) {
        if (wave.age < 0) continue;
        const t = Math.min(1, wave.age / wave.duration);
        const easeOut = 1 - Math.pow(1 - t, 3);
        const radius = 24 + easeOut * wave.maxRadius;
        const fade = (1 - t) * wave.alpha;
        const cx = wave.xNorm * w;
        const cy = wave.yNorm * h;
        const [wr, wg, wb] = hexToRgb(wave.color);
        const [gr, gg, gb] = hexToRgb(wave.goldColor);
        ctx.strokeStyle = `rgba(${wr}, ${wg}, ${wb}, ${fade * 0.6})`;
        ctx.lineWidth = Math.max(1.5, (1 - t) * 10);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(${gr}, ${gg}, ${gb}, ${fade * 0.9})`;
        ctx.lineWidth = Math.max(1, (1 - t) * 3);
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.96, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const m of this.motes) {
        const twinkle = 0.55 + 0.45 * Math.sin(this.time * 1.4 + m.phase);
        ctx.fillStyle = `rgba(196, 154, 72, ${m.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    dispose() {
      window.removeEventListener("resize", this.resizeHandler);
    }
  };

  // src/data/exhibits.ts
  var LITERARY_DEVICES = [
    {
      id: "paradox",
      label: "Paradox",
      shortHint: "Self-contradicting truth"
    },
    {
      id: "oxymoron",
      label: "Oxymoron",
      shortHint: "Paired opposite words"
    },
    {
      id: "synecdoche",
      label: "Synecdoche",
      shortHint: "Part stands for whole"
    },
    {
      id: "metonymy",
      label: "Metonymy",
      shortHint: "Associated symbol"
    },
    {
      id: "conceit",
      label: "Conceit",
      shortHint: "Extended witty metaphor"
    }
  ];
  var EXHIBITS = [
    {
      id: "child-father",
      roman: "EXHIBIT I",
      title: "Origin of the Self",
      line: "\u201CThe child is father of the man\u201D",
      source: "\u2014 Lyrical Reflection on Memory & Growth",
      device: "paradox",
      deviceExplanation: "A full clause that defies literal biology yet expresses how early wonder shapes mature identity.",
      moodColors: ["#2c4a6b", "#704966", "#c99b44"],
      literalOptions: [
        "Youth and age share identical physical strength.",
        "A young child literally sires and raises his own father.",
        "Fathers always obey their youngest children."
      ],
      correctLiteralIndex: 1,
      figurativeOptions: [
        "Only biological lineage determines human wisdom.",
        "Time runs backward whenever someone recalls the past.",
        "Childhood curiosity and values quietly shape the adult we become."
      ],
      correctFigurativeIndex: 2,
      mirrorFeedback: "Biological impossibility yields to psychological lineage: who we are early on authors who we become.",
      themes: [
        {
          id: "continuity",
          title: "Continuity of Identity",
          description: "Early sensibilities quietly author our mature moral and emotional selves.",
          isCorrect: true,
          feedback: "Exact resonance: the paradox binds childhood wonder directly to adult character."
        },
        {
          id: "decay",
          title: "Inevitability of Decay",
          description: "Passage of time erases every trace of youthful imagination.",
          isCorrect: false,
          feedback: "Close, but the line celebrates endurance rather than erasure of youth."
        },
        {
          id: "rebellion",
          title: "Severing Heritage",
          description: "Each generation must break completely from its earlier self.",
          isCorrect: false,
          feedback: "Reconsider: the verse emphasizes kinship across time, not rupture."
        }
      ],
      curatorNote: "By reversing parent and child, this paradox proves that maturity is not the opposite of youth\u2014it is youth\u2019s enduring heir."
    },
    {
      id: "cruel-kindness",
      roman: "EXHIBIT II",
      title: "The Edge of Mercy",
      line: "\u201CI must be cruel, only to be kind\u201D",
      source: "\u2014 Tragic Monologue (\u201CCruel Kindness\u201D)",
      device: "oxymoron",
      deviceExplanation: "Two opposing concepts (\u201Ccruel\u201D and \u201Ckind\u201D) collide directly to capture a painful moral necessity.",
      moodColors: ["#693b5c", "#365266", "#d19c4d"],
      literalOptions: [
        "Deliberate harm and tender mercy cannot occupy the same act.",
        "Kindness means speaking softly even during a crisis.",
        "Cruelty is simply forgetting a polite greeting."
      ],
      correctLiteralIndex: 0,
      figurativeOptions: [
        "Harshness is always justified whenever one loses patience.",
        "Painful honesty can shield someone from a far deeper ruin.",
        "Compassion should be hidden behind complete silence."
      ],
      correctFigurativeIndex: 1,
      mirrorFeedback: "Surface opposition snaps into moral clarity: temporary sting prevents lasting harm.",
      themes: [
        {
          id: "severity",
          title: "Mercy Through Severity",
          description: "Genuine care sometimes requires a hard intervention to avert greater tragedy.",
          isCorrect: true,
          feedback: "Resonance locked: the fused opposites reveal compassionate urgency beneath harshness."
        },
        {
          id: "indifference",
          title: "Cold Detachment",
          description: "Emotional distance is the safest shelter from human error.",
          isCorrect: false,
          feedback: "Look closer: the speaker acts out of fierce concern, not detachment."
        },
        {
          id: "vengeance",
          title: "Cycle of Retaliation",
          description: "Every injury must be answered with an equal wound.",
          isCorrect: false,
          feedback: "The motive here is rescue (\u201Cto be kind\u201D), not revenge."
        }
      ],
      curatorNote: "Compressing \u201Ccruel\u201D and \u201Ckind\u201D into one breath exposes the sharp dilemma of loving someone enough to confront them."
    },
    {
      id: "all-hands",
      roman: "EXHIBIT III",
      title: "Squall on the Horizon",
      line: "\u201CAll hands on deck before the squall breaks!\u201D",
      source: "\u2014 Maritime Ballad & Sea Idiom",
      device: "synecdoche",
      deviceExplanation: "A physical part of the body (\u201Chands\u201D) stands directly for each whole sailor\u2014classic part-for-whole synecdoche.",
      moodColors: ["#215861", "#2c3d59", "#c79a46"],
      literalOptions: [
        "Sailors must wave their gloves toward the horizon.",
        "The ship\u2019s rudder steers itself without a crew.",
        "Disembodied human hands are summoned onto wooden planks."
      ],
      correctLiteralIndex: 2,
      figurativeOptions: [
        "Every crew member\u2019s whole person and urgent labor is needed.",
        "Only the ship\u2019s carpenters must report during rough weather.",
        "Ocean waves resemble reaching palms against the hull."
      ],
      correctFigurativeIndex: 0,
      mirrorFeedback: "Part stands for whole: reducing crewmates to \u201Chands\u201D foregrounds immediate physical action.",
      themes: [
        {
          id: "solitude",
          title: "Solitary Endurance",
          description: "A captain must weather every tempest completely alone.",
          isCorrect: false,
          feedback: "Notice the word \u201CAll\u201D\u2014the figure gathers the entire crew together."
        },
        {
          id: "collective",
          title: "Collective Labor & Urgency",
          description: "In shared peril, individual roles merge into unified, decisive action.",
          isCorrect: true,
          feedback: "Exact match: synecdoche strips away rank to spotlight united human effort."
        },
        {
          id: "vanity",
          title: "Illusion of Control",
          description: "Human vessels can never resist the whims of the sea.",
          isCorrect: false,
          feedback: "The call is galvanizing and resolute rather than fatalistic."
        }
      ],
      curatorNote: "Synecdoche works by physical inclusion: a hand is literally part of a sailor, focusing the reader on the labor that saves the ship."
    },
    {
      id: "the-crown",
      roman: "EXHIBIT IV",
      title: "Decree at Noon",
      line: "\u201CThe crown decided before the bells struck noon.\u201D",
      source: "\u2014 Courtly Chronicle & Civic Elegy",
      device: "metonymy",
      deviceExplanation: "An associated royal emblem (\u201Cthe crown\u201D) substitutes for sovereign authority\u2014association rather than a body part.",
      moodColors: ["#363b6e", "#6b425c", "#d4a33b"],
      literalOptions: [
        "An inanimate jeweled headpiece debated and issued a ruling.",
        "A court goldsmith finished engraving a circlet at midday.",
        "Every citizen wore a golden diadem into the chamber."
      ],
      correctLiteralIndex: 0,
      figurativeOptions: [
        "The kingdom\u2019s treasury ran out of gold before lunch.",
        "Sovereign royal authority\u2014embodied by its emblem\u2014enacted the decree.",
        "The monarch\u2019s private doubts outweighed written law."
      ],
      correctFigurativeIndex: 1,
      mirrorFeedback: "Object stands for institution: the crown is not a part of the monarch\u2019s body, but a symbol bound to state power.",
      themes: [
        {
          id: "intimacy",
          title: "Personal Confession",
          description: "Power softens when leaders speak in private vulnerability.",
          isCorrect: false,
          feedback: "Quite the opposite\u2014calling the ruler \u201Cthe crown\u201D removes personal intimacy."
        },
        {
          id: "institutional",
          title: "Power & Institutional Distance",
          description: "Replacing a person with an emblem reveals how authority overshadows the individual.",
          isCorrect: true,
          feedback: "Pure resonance: metonymy turns a human ruler into an impersonal office."
        },
        {
          id: "commerce",
          title: "Material Prosperity",
          description: "Precious metals determine the cultural value of an empire.",
          isCorrect: false,
          feedback: "Here gold is a sign of governance, not economic wealth."
        }
      ],
      curatorNote: "Unlike synecdoche (part-for-whole), metonymy swaps a thing for a closely linked symbol\u2014making authority feel monolithic and distant."
    },
    {
      id: "twin-compass",
      roman: "EXHIBIT V",
      title: "Geometry of Devotion",
      line: "\u201CIf they be two, they are two so / As stiff twin compasses are two\u201D",
      source: "\u2014 Metaphysical Lyric on Parting",
      device: "conceit",
      deviceExplanation: "A metaphysical conceit yokes romantic fidelity to a brass drafting compass through an extended, ingenious logic.",
      moodColors: ["#254e5c", "#4e3c6b", "#cfa144"],
      literalOptions: [
        "A navigator misplaced his brass tools on a sea voyage.",
        "Two parted lovers are literally a mechanical drafting compass.",
        "Geometry proofs are more musical than love sonnets."
      ],
      correctLiteralIndex: 1,
      figurativeOptions: [
        "Separation permanently fractures any bond into rival halves.",
        "Lovers must never travel beyond sight of home.",
        "Even across distance, one steadfast center anchors the other\u2019s orbit home."
      ],
      correctFigurativeIndex: 2,
      mirrorFeedback: "Mechanical precision illuminates spiritual fidelity: the roaming leg leans toward its fixed center and completes the circle.",
      themes: [
        {
          id: "unity",
          title: "Enduring Unity Across Distance",
          description: "True devotion flexes gracefully with absence and curves reliably back to its center.",
          isCorrect: true,
          feedback: "Resonant alignment: the drafting compass turns parting into a perfect circle."
        },
        {
          id: "estrangement",
          title: "Inevitable Estrangement",
          description: "Physical distance gradually cools every emotional attachment.",
          isCorrect: false,
          feedback: "The compass image argues the exact opposite: distance proves their linkage."
        },
        {
          id: "obsession",
          title: "Mechanical Conformity",
          description: "Modern instruments strip away human spontaneity.",
          isCorrect: false,
          feedback: "In metaphysical verse, the instrument elevates love rather than flattening it."
        }
      ],
      curatorNote: "Metaphysical conceits surprise the intellect first so the heart follows\u2014transforming cold brass legs into a living map of faithfulness."
    },
    {
      id: "less-is-more",
      roman: "EXHIBIT VI",
      title: "Architecture of Silence",
      line: "\u201CLess is more, when silence holds the room\u201D",
      source: "\u2014 Minimalist Poetics & Aesthetic Maxim",
      device: "paradox",
      deviceExplanation: "A crisp aphoristic paradox overturning arithmetic logic to reveal how deliberate omission deepens artistic resonance.",
      moodColors: ["#365952", "#5e415c", "#cca049"],
      literalOptions: [
        "Removing lines makes a printed folio physically heavier.",
        "A smaller quantity is arithmetically greater than a larger one.",
        "Empty rooms always echo louder than crowded halls."
      ],
      correctLiteralIndex: 1,
      figurativeOptions: [
        "Restraint and negative space amplify meaning far more than excess.",
        "Brief poems require less craft than long epics.",
        "Writers should omit imagery to avoid ambiguity."
      ],
      correctFigurativeIndex: 0,
      mirrorFeedback: "Numerical contradiction dissolves into craft: what is left unsaid invites the reader\u2019s imagination into the frame.",
      themes: [
        {
          id: "scarcity",
          title: "Fear of Scarcity",
          description: "Limited resources force artists to settle for incomplete work.",
          isCorrect: false,
          feedback: "Here brevity is chosen mastery, not accidental lack."
        },
        {
          id: "noise",
          title: "Spectacle & Abundance",
          description: "Ornamentation and grandeur leave the strongest impression.",
          isCorrect: false,
          feedback: "The maxim explicitly counters excess in favor of quiet precision."
        },
        {
          id: "restraint",
          title: "Power of Restraint",
          description: "Intentional silence and economy concentrate emotional weight and clarity.",
          isCorrect: true,
          feedback: "Final resonance achieved: restraint turns quiet paper into living meaning."
        }
      ],
      curatorNote: "Like negative space in a gallery print, poetic restraint lets a single well-placed line reverberate long after the ink dries."
    }
  ];

  // src/main.ts
  var STORAGE_KEY = "twin-mirror-verse-lab-progress-v1";
  var TwinMirrorVerseLab = class {
    canvasEngine;
    sound;
    screen = "title";
    exhibitIndex = 0;
    step = 1;
    score = 0;
    resonance = 0;
    // 0..100
    lives = 3;
    attempts = 0;
    correctActions = 0;
    leftIdx = 0;
    rightIdx = 0;
    leftFlipping = false;
    rightFlipping = false;
    solvedExhibits = /* @__PURE__ */ new Set();
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    isCoarsePointer = false;
    progress = { bestScore: 0, completedRuns: 0 };
    lastGamepadButtons = [];
    // DOM Elements
    hudEl = document.getElementById("hud");
    hudExhibitEl = document.getElementById("hud-exhibit");
    hudDotsEl = document.getElementById("hud-dots");
    hudResonanceFillEl = document.getElementById("hud-resonance-fill");
    hudScoreEl = document.getElementById("hud-score");
    btnGuide = document.getElementById("btn-guide");
    btnMute = document.getElementById("btn-mute");
    muteIconEl = document.getElementById("mute-icon");
    titleScreenEl = document.getElementById("title-screen");
    btnStart = document.getElementById("btn-start");
    btnTitleGuide = document.getElementById("btn-title-guide");
    titleBestScoreEl = document.getElementById("title-best-score");
    playStageEl = document.getElementById("play-stage");
    exhibitFrameEl = document.getElementById("exhibit-frame");
    exhibitRomanEl = document.getElementById("exhibit-roman");
    verseLineEl = document.getElementById("verse-line");
    verseSourceEl = document.getElementById("verse-source");
    stepChips = Array.from(document.querySelectorAll(".step-chip"));
    stepMirrorEl = document.getElementById("step-mirror");
    mirrorPromptEl = document.getElementById("mirror-prompt");
    mirrorLeftBtn = document.getElementById("mirror-left");
    mirrorRightBtn = document.getElementById("mirror-right");
    mirrorLeftInner = document.getElementById("mirror-left-inner");
    mirrorRightInner = document.getElementById("mirror-right-inner");
    mirrorLeftCount = document.getElementById("mirror-left-count");
    mirrorRightCount = document.getElementById("mirror-right-count");
    mirrorLeftText = document.getElementById("mirror-left-text");
    mirrorRightText = document.getElementById("mirror-right-text");
    mirrorLeftHint = document.getElementById("mirror-left-hint");
    mirrorRightHint = document.getElementById("mirror-right-hint");
    btnAlign = document.getElementById("btn-align");
    stepClassifyEl = document.getElementById("step-classify");
    classifyRibbonEl = document.getElementById("classify-ribbon");
    stampGridEl = document.getElementById("stamp-grid");
    stepThemeEl = document.getElementById("step-theme");
    themeRibbonEl = document.getElementById("theme-ribbon");
    plaqueGridEl = document.getElementById("plaque-grid");
    stepResolvedEl = document.getElementById("step-resolved");
    resolvedDeviceEl = document.getElementById("resolved-device");
    resolvedThemeEl = document.getElementById("resolved-theme");
    resolvedNoteEl = document.getElementById("resolved-note");
    btnNextExhibit = document.getElementById("btn-next-exhibit");
    feedbackBarEl = document.getElementById("feedback-bar");
    feedbackTextEl = document.getElementById("feedback-text");
    completeScreenEl = document.getElementById("complete-screen");
    completeRankEl = document.getElementById("complete-rank");
    completeScoreEl = document.getElementById("complete-score");
    completeAccuracyEl = document.getElementById("complete-accuracy");
    galleryRecapEl = document.getElementById("gallery-recap");
    btnReplay = document.getElementById("btn-replay");
    btnCompleteGuide = document.getElementById("btn-complete-guide");
    guideModalEl = document.getElementById("guide-modal");
    btnCloseGuide = document.getElementById("btn-close-guide");
    btnGuideOk = document.getElementById("btn-guide-ok");
    constructor() {
      const canvasEl = document.getElementById("gallery-canvas");
      this.canvasEngine = new GalleryCanvas(canvasEl);
      this.sound = new SoundManager();
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindEvents();
      this.updatePointerCopy();
      this.updateMuteButton();
      this.exposeWindowGame();
      void this.sound.preload();
      void this.hydrateProgress();
      this.startLoop();
    }
    async hydrateProgress() {
      this.progress = await loadState(STORAGE_KEY, {
        bestScore: 0,
        completedRuns: 0
      });
      if (this.progress.bestScore > 0) {
        this.titleBestScoreEl.textContent = `Highest Resonance: ${this.progress.bestScore}`;
        this.titleBestScoreEl.classList.remove("hidden");
      }
    }
    updatePointerCopy() {
      const verb = this.isCoarsePointer ? "Tap" : "Click";
      this.mirrorPromptEl.innerHTML = `${verb} each mirror half to align the <strong>Literal Surface</strong> with its <strong>Figurative Resolution</strong>.`;
      this.mirrorLeftHint.textContent = `${verb} to reflect \u21BB`;
      this.mirrorRightHint.textContent = `${verb} to reflect \u21BB`;
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.startStudio());
      this.btnReplay.addEventListener("click", () => this.startStudio());
      this.btnGuide.addEventListener("click", () => this.openGuide());
      this.btnTitleGuide.addEventListener("click", () => this.openGuide());
      this.btnCompleteGuide.addEventListener("click", () => this.openGuide());
      this.btnCloseGuide.addEventListener("click", () => this.closeGuide());
      this.btnGuideOk.addEventListener("click", () => this.closeGuide());
      this.guideModalEl.addEventListener("click", (e) => {
        if (e.target === this.guideModalEl) this.closeGuide();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      this.mirrorLeftBtn.addEventListener("click", () => this.flipMirror("left"));
      this.mirrorRightBtn.addEventListener("click", () => this.flipMirror("right"));
      this.btnAlign.addEventListener("click", () => this.checkMirrorAlignment());
      this.btnNextExhibit.addEventListener("click", () => this.advanceExhibit());
      window.addEventListener("keydown", (e) => this.handleKeyDown(e));
      window.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch" && !this.isCoarsePointer) {
          this.isCoarsePointer = true;
          this.updatePointerCopy();
        }
      });
    }
    handleKeyDown(e) {
      if (!this.guideModalEl.classList.contains("hidden")) {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.closeGuide();
        }
        return;
      }
      if (e.key === "m" || e.key === "M") {
        this.sound.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (e.key === "g" || e.key === "G") {
        this.openGuide();
        return;
      }
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startStudio();
        return;
      }
      if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startStudio();
        return;
      }
      if (this.screen !== "playing") return;
      if (this.step === 1) {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          this.flipMirror("left");
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          this.flipMirror("right");
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.checkMirrorAlignment();
        }
      } else if (this.step === 2) {
        const idx = parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < LITERARY_DEVICES.length) {
          this.selectDevice(LITERARY_DEVICES[idx].id);
        }
      } else if (this.step === 3) {
        const idx = parseInt(e.key, 10) - 1;
        const exhibit = this.currentExhibit();
        if (idx >= 0 && idx < exhibit.themes.length) {
          this.selectTheme(exhibit.themes[idx]);
        }
      } else if (this.step === 4 && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.advanceExhibit();
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => {
        const now = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.lastGamepadButtons[idx]);
        this.lastGamepadButtons[idx] = now;
        return now && !prev;
      };
      if (pressed(0)) {
        if (this.screen === "title" || this.screen === "gameover") {
          this.startStudio();
        } else if (this.step === 1) {
          this.checkMirrorAlignment();
        } else if (this.step === 4) {
          this.advanceExhibit();
        }
      }
      if (this.screen === "playing" && this.step === 1) {
        if (pressed(14)) this.flipMirror("left");
        if (pressed(15)) this.flipMirror("right");
      }
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.btnMute.setAttribute("aria-pressed", String(muted));
      this.btnMute.classList.toggle("is-muted", muted);
      this.muteIconEl.textContent = muted ? "\u2715\u266A" : "\u266A";
    }
    openGuide() {
      this.sound.play("flip", { volume: 0.45 });
      this.guideModalEl.classList.remove("hidden");
    }
    closeGuide() {
      this.sound.play("flip", { volume: 0.35, rate: 1.1 });
      this.guideModalEl.classList.add("hidden");
    }
    currentExhibit() {
      return EXHIBITS[this.exhibitIndex];
    }
    startStudio() {
      this.sound.unlockAndStartBgm();
      this.sound.play("chime", { volume: 0.65 });
      this.screen = "playing";
      this.exhibitIndex = 0;
      this.step = 1;
      this.score = 0;
      this.resonance = 0;
      this.lives = 3;
      this.attempts = 0;
      this.correctActions = 0;
      this.solvedExhibits.clear();
      this.canvasEngine.resetGallery();
      this.canvasEngine.addInkBloom(0.18, 0.72, EXHIBITS[0].moodColors[0], 0.28, 0.18);
      this.titleScreenEl.classList.add("hidden");
      this.completeScreenEl.classList.add("hidden");
      this.hudEl.classList.remove("hidden");
      this.playStageEl.classList.remove("hidden");
      this.loadExhibit(0);
      this.syncWindowState();
    }
    loadExhibit(index) {
      this.exhibitIndex = index;
      this.step = 1;
      const ex = this.currentExhibit();
      this.leftIdx = (ex.correctLiteralIndex + 1) % ex.literalOptions.length;
      this.rightIdx = (ex.correctFigurativeIndex + 1) % ex.figurativeOptions.length;
      this.leftFlipping = false;
      this.rightFlipping = false;
      this.canvasEngine.setMood(ex.moodColors[0]);
      this.exhibitRomanEl.textContent = `${ex.roman} \xB7 ${ex.title.toUpperCase()}`;
      this.verseLineEl.textContent = ex.line;
      this.verseSourceEl.textContent = ex.source;
      this.mirrorLeftBtn.classList.remove("aligned", "misaligned");
      this.mirrorRightBtn.classList.remove("aligned", "misaligned");
      this.renderMirrorTexts();
      this.setStepVisibility(1);
      this.setFeedback(
        "Flip both mirror halves until the literal contradiction meets its deeper figurative truth.",
        "neutral"
      );
      this.updateHud();
      this.syncWindowState();
    }
    renderMirrorTexts() {
      const ex = this.currentExhibit();
      this.mirrorLeftText.textContent = ex.literalOptions[this.leftIdx];
      this.mirrorLeftCount.textContent = `${this.leftIdx + 1} / ${ex.literalOptions.length}`;
      this.mirrorRightText.textContent = ex.figurativeOptions[this.rightIdx];
      this.mirrorRightCount.textContent = `${this.rightIdx + 1} / ${ex.figurativeOptions.length}`;
    }
    flipMirror(side) {
      if (this.screen !== "playing" || this.step !== 1) return;
      const ex = this.currentExhibit();
      if (side === "left") {
        if (this.leftFlipping) return;
        this.leftFlipping = true;
        this.mirrorLeftBtn.classList.remove("aligned", "misaligned");
        this.mirrorLeftInner.classList.add("is-flipping");
        this.sound.play("flip", { volume: 0.68, rate: 0.96 });
        window.setTimeout(() => {
          this.leftIdx = (this.leftIdx + 1) % ex.literalOptions.length;
          this.renderMirrorTexts();
        }, 130);
        window.setTimeout(() => {
          this.mirrorLeftInner.classList.remove("is-flipping");
          this.leftFlipping = false;
        }, 270);
      } else {
        if (this.rightFlipping) return;
        this.rightFlipping = true;
        this.mirrorRightBtn.classList.remove("aligned", "misaligned");
        this.mirrorRightInner.classList.add("is-flipping");
        this.sound.play("flip", { volume: 0.68, rate: 1.05 });
        window.setTimeout(() => {
          this.rightIdx = (this.rightIdx + 1) % ex.figurativeOptions.length;
          this.renderMirrorTexts();
        }, 130);
        window.setTimeout(() => {
          this.mirrorRightInner.classList.remove("is-flipping");
          this.rightFlipping = false;
        }, 270);
      }
    }
    checkMirrorAlignment() {
      if (this.screen !== "playing" || this.step !== 1) return;
      const ex = this.currentExhibit();
      this.attempts += 1;
      const leftOk = this.leftIdx === ex.correctLiteralIndex;
      const rightOk = this.rightIdx === ex.correctFigurativeIndex;
      this.mirrorLeftBtn.classList.toggle("aligned", leftOk);
      this.mirrorLeftBtn.classList.toggle("misaligned", !leftOk);
      this.mirrorRightBtn.classList.toggle("aligned", rightOk);
      this.mirrorRightBtn.classList.toggle("misaligned", !rightOk);
      if (leftOk && rightOk) {
        this.correctActions += 1;
        this.addScore(100, 6);
        this.sound.play("chime", { volume: 0.8 });
        this.canvasEngine.triggerResonanceShock(ex.moodColors[0], ex.moodColors[2], 0.5, 0.48, false);
        this.setFeedback(ex.mirrorFeedback, "success");
        this.pulseFrame();
        this.buildClassifyStep();
        this.setStepVisibility(2);
        this.syncWindowState();
      } else {
        this.sound.play("error", { volume: 0.6 });
        if (leftOk && !rightOk) {
          this.setFeedback(
            "Left mirror holds the true literal contradiction! Keep flipping the right mirror for the deeper figurative truth.",
            "warn"
          );
        } else if (!leftOk && rightOk) {
          this.setFeedback(
            "Right mirror captures the figurative resolution! Flip the left mirror to isolate the literal surface.",
            "warn"
          );
        } else {
          this.setFeedback(
            "Neither reflection aligns yet. Separate what the words claim literally from what they mean figuratively.",
            "warn"
          );
        }
      }
    }
    buildClassifyStep() {
      const ex = this.currentExhibit();
      this.classifyRibbonEl.innerHTML = `
      <span class="ribbon-pill"><strong>Literal:</strong> ${ex.literalOptions[ex.correctLiteralIndex]}</span>
      <span class="ribbon-arrow" aria-hidden="true">\u21C4</span>
      <span class="ribbon-pill truth"><strong>Figurative:</strong> ${ex.figurativeOptions[ex.correctFigurativeIndex]}</span>
    `;
      this.stampGridEl.innerHTML = "";
      for (const dev of LITERARY_DEVICES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stamp-btn";
        btn.dataset.device = dev.id;
        btn.innerHTML = `
        <span class="stamp-name">${dev.label}</span>
        <span class="stamp-hint">${dev.shortHint}</span>
      `;
        btn.addEventListener("click", () => this.selectDevice(dev.id));
        this.stampGridEl.appendChild(btn);
      }
    }
    selectDevice(device) {
      if (this.screen !== "playing" || this.step !== 2) return;
      const ex = this.currentExhibit();
      this.attempts += 1;
      const btn = this.stampGridEl.querySelector(`[data-device="${device}"]`);
      if (device === ex.device) {
        this.correctActions += 1;
        this.addScore(120, 6);
        btn?.classList.add("is-correct");
        this.sound.play("stamp", { volume: 0.8 });
        this.sound.play("ink", { volume: 0.55 });
        const inkX = this.exhibitIndex % 2 === 0 ? 0.14 + Math.random() * 0.14 : 0.72 + Math.random() * 0.16;
        const inkY = 0.2 + Math.random() * 0.6;
        this.canvasEngine.addInkBloom(inkX, inkY, ex.moodColors[1], 0.3, 0.22);
        this.setFeedback(ex.deviceExplanation, "success");
        this.buildThemeStep();
        this.setStepVisibility(3);
        this.syncWindowState();
      } else {
        btn?.classList.add("is-wrong");
        this.sound.play("error", { volume: 0.6 });
        this.setFeedback(this.getDeviceMissHint(device, ex.device), "warn");
      }
    }
    getDeviceMissHint(chosen, target) {
      if (chosen === "metonymy" && target === "synecdoche") {
        return "Not quite Metonymy\u2014check whether the term is a physical part of the whole (Synecdoche) rather than an external symbol.";
      }
      if (chosen === "synecdoche" && target === "metonymy") {
        return "Not quite Synecdoche\u2014the emblem is not a physical part of the ruler\u2019s body, but an associated symbol (Metonymy).";
      }
      if (chosen === "paradox" && target === "oxymoron") {
        return "Very close! Notice how two directly opposing words (\u201Ccruel\u201D and \u201Ckind\u201D) fuse tightly together\u2014look for the compressed pair.";
      }
      if (chosen === "oxymoron" && target === "paradox") {
        return "Close! Instead of two adjacent opposite words, this is a complete self-contradictory statement.";
      }
      return "Examine how the image operates\u2014consult the Lab Guide (top right) for quick distinctions between all five figures.";
    }
    buildThemeStep() {
      const ex = this.currentExhibit();
      const deviceMeta = LITERARY_DEVICES.find((d) => d.id === ex.device);
      this.themeRibbonEl.innerHTML = `
      <span class="device-badge">${deviceMeta?.label ?? ex.device}</span>
      <span class="ribbon-note">${ex.deviceExplanation}</span>
    `;
      this.plaqueGridEl.innerHTML = "";
      for (const theme of ex.themes) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "plaque-btn";
        btn.dataset.themeId = theme.id;
        btn.innerHTML = `
        <span class="plaque-title">${theme.title}</span>
        <span class="plaque-desc">${theme.description}</span>
      `;
        btn.addEventListener("click", () => this.selectTheme(theme));
        this.plaqueGridEl.appendChild(btn);
      }
    }
    selectTheme(theme) {
      if (this.screen !== "playing" || this.step !== 3) return;
      const ex = this.currentExhibit();
      this.attempts += 1;
      const btn = this.plaqueGridEl.querySelector(`[data-theme-id="${theme.id}"]`);
      if (theme.isCorrect) {
        this.correctActions += 1;
        this.addScore(150, 5);
        this.solvedExhibits.add(this.exhibitIndex);
        btn?.classList.add("is-correct");
        this.sound.play("resonance", { volume: 0.82 });
        this.sound.play("ink", { volume: 0.6 });
        this.canvasEngine.triggerResonanceShock(ex.moodColors[0], ex.moodColors[2], 0.5, 0.5, true);
        this.canvasEngine.addInkBloom(0.16 + this.exhibitIndex * 0.13, 0.24 + this.exhibitIndex % 2 * 0.48, ex.moodColors[0], 0.34, 0.22);
        this.canvasEngine.addInkBloom(0.84 - this.exhibitIndex * 0.11, 0.72 - this.exhibitIndex % 2 * 0.42, ex.moodColors[1], 0.28, 0.18);
        const deviceMeta = LITERARY_DEVICES.find((d) => d.id === ex.device);
        this.resolvedDeviceEl.textContent = deviceMeta?.label ?? ex.device;
        this.resolvedThemeEl.textContent = theme.title;
        this.resolvedNoteEl.textContent = ex.curatorNote;
        this.btnNextExhibit.textContent = this.exhibitIndex < EXHIBITS.length - 1 ? "Next Exhibit \u2192" : "View Curated Gallery \u2192";
        this.pulseFrame();
        this.setFeedback(theme.feedback, "success");
        this.setStepVisibility(4);
        this.updateHud();
        this.syncWindowState();
      } else {
        btn?.classList.add("is-wrong");
        this.sound.play("error", { volume: 0.6 });
        this.setFeedback(theme.feedback, "warn");
      }
    }
    advanceExhibit() {
      if (this.screen !== "playing" || this.step !== 4) return;
      if (this.exhibitIndex < EXHIBITS.length - 1) {
        this.sound.play("flip", { volume: 0.55 });
        this.loadExhibit(this.exhibitIndex + 1);
      } else {
        this.finishExhibition();
      }
    }
    finishExhibition() {
      this.screen = "gameover";
      this.resonance = 100;
      this.updateHud();
      this.sound.play("complete", { volume: 0.85 });
      this.canvasEngine.triggerResonanceShock("#2c4a6b", "#d4a33b", 0.5, 0.5, true);
      const accuracy = this.attempts > 0 ? Math.round(this.correctActions / this.attempts * 100) : 100;
      const rank = accuracy >= 92 ? "Master Poetic-Logic Curator" : accuracy >= 75 ? "Senior Verse Archivist" : "Apprentice Mirror Curator";
      this.completeRankEl.textContent = rank;
      this.completeScoreEl.textContent = String(this.score);
      this.completeAccuracyEl.textContent = `${accuracy}%`;
      this.galleryRecapEl.innerHTML = EXHIBITS.map((ex) => {
        const dev = LITERARY_DEVICES.find((d) => d.id === ex.device)?.label ?? ex.device;
        const theme = ex.themes.find((t) => t.isCorrect)?.title ?? "";
        return `
        <div class="recap-plate" style="--plate-accent: ${ex.moodColors[0]};">
          <div class="recap-top">
            <span class="recap-roman">${ex.roman}</span>
            <span class="recap-device">${dev}</span>
          </div>
          <p class="recap-line">${ex.line}</p>
          <span class="recap-theme">Theme: ${theme}</span>
        </div>
      `;
      }).join("");
      this.playStageEl.classList.add("hidden");
      this.hudEl.classList.add("hidden");
      this.completeScreenEl.classList.remove("hidden");
      this.progress = {
        bestScore: Math.max(this.progress.bestScore, this.score),
        completedRuns: this.progress.completedRuns + 1
      };
      void saveState(STORAGE_KEY, this.progress);
      this.titleBestScoreEl.textContent = `Highest Resonance: ${this.progress.bestScore}`;
      this.titleBestScoreEl.classList.remove("hidden");
      this.syncWindowState();
    }
    addScore(points, resonanceDelta) {
      this.score += points;
      this.resonance = Math.min(100, this.resonance + resonanceDelta);
      this.updateHud();
    }
    setStepVisibility(step) {
      this.step = step;
      this.stepMirrorEl.classList.toggle("hidden", step !== 1);
      this.stepClassifyEl.classList.toggle("hidden", step !== 2);
      this.stepThemeEl.classList.toggle("hidden", step !== 3);
      this.stepResolvedEl.classList.toggle("hidden", step !== 4);
      for (const chip of this.stepChips) {
        const chipStep = Number(chip.dataset.step);
        chip.classList.toggle("is-active", chipStep === step);
        chip.classList.toggle("is-done", chipStep < step || step === 4);
      }
    }
    setFeedback(message, tone) {
      this.feedbackTextEl.textContent = message;
      this.feedbackBarEl.classList.remove("tone-success", "tone-warn");
      if (tone === "success") this.feedbackBarEl.classList.add("tone-success");
      if (tone === "warn") this.feedbackBarEl.classList.add("tone-warn");
    }
    pulseFrame() {
      this.exhibitFrameEl.classList.remove("resonance-pulse");
      void this.exhibitFrameEl.offsetWidth;
      this.exhibitFrameEl.classList.add("resonance-pulse");
    }
    updateHud() {
      this.hudExhibitEl.textContent = `Exhibit ${this.exhibitIndex + 1} / ${EXHIBITS.length}`;
      this.hudScoreEl.textContent = String(this.score);
      this.hudResonanceFillEl.style.width = `${Math.max(4, this.resonance)}%`;
      this.hudDotsEl.innerHTML = EXHIBITS.map((ex, i) => {
        const done = this.solvedExhibits.has(i);
        const active = i === this.exhibitIndex && this.screen === "playing";
        const cls = done ? "dot is-done" : active ? "dot is-active" : "dot";
        return `<span class="${cls}" title="${ex.roman}: ${ex.title}" aria-label="${ex.roman}"></span>`;
      }).join("");
    }
    buildStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        resonance: this.resonance,
        lives: this.lives,
        exhibitIndex: this.exhibitIndex,
        totalExhibits: EXHIBITS.length,
        step: this.step,
        attempts: this.attempts,
        correctActions: this.correctActions,
        muted: this.sound.isMuted(),
        player: { x: 0.5, y: 0.5 }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    exposeWindowGame() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.canvasEngine.step(dt);
          }
          this.canvasEngine.render();
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTimestamp = performance.now();
        }
      };
    }
    startLoop() {
      const tick = (now) => {
        this.rafId = requestAnimationFrame(tick);
        if (!this.lastTimestamp) this.lastTimestamp = now;
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1e3));
        this.lastTimestamp = now;
        if (!this.paused) {
          this.pollGamepad();
          this.canvasEngine.step(dt);
          this.canvasEngine.render();
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.canvasEngine.dispose();
      this.sound.dispose();
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready.then(() => {
      new TwinMirrorVerseLab();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9Tb3VuZE1hbmFnZXIudHMiLCAiLi4vc3JjL2NhbnZhcy9HYWxsZXJ5Q2FudmFzLnRzIiwgIi4uL3NyYy9kYXRhL2V4aGliaXRzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2ZsaXAnXG4gIHwgJ2NoaW1lJ1xuICB8ICdpbmsnXG4gIHwgJ3Jlc29uYW5jZSdcbiAgfCAnc3RhbXAnXG4gIHwgJ2Vycm9yJ1xuICB8ICdjb21wbGV0ZSc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3R3aW4tbWlycm9yLXZlcnNlLWxhYi1tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vZ2FsbGVyeV9hbWJpZW50Lm1wMycsXG4gICAgICAgIGZsaXA6ICdhc3NldHMvYXVkaW8vc2Z4X2ZsaXAud2F2JyxcbiAgICAgICAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gICAgICAgIGluazogJ2Fzc2V0cy9hdWRpby9zZnhfaW5rLndhdicsXG4gICAgICAgIHJlc29uYW5jZTogJ2Fzc2V0cy9hdWRpby9zZnhfcmVzb25hbmNlLndhdicsXG4gICAgICAgIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcC53YXYnLFxuICAgICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgICAgICAgY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbXBsZXRlLndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIGxvYWRpbmcgZmFpbHVyZXMgc2hvdWxkIG5ldmVyIGJsb2NrIGdhbWVwbGF5XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2soKS50aGVuKCgpID0+IHtcbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjc1LFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wMyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW50ZXJmYWNlIElua0xvYmUge1xuICBhbmdsZTogbnVtYmVyO1xuICBkaXN0OiBudW1iZXI7XG4gIHJhZGl1c1JhdGlvOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBJbmtCbG9vbSB7XG4gIHhOb3JtOiBudW1iZXI7XG4gIHlOb3JtOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHRhcmdldFJhZGl1czogbnVtYmVyO1xuICBjdXJyZW50UmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHRhcmdldEFscGhhOiBudW1iZXI7XG4gIHJvdGF0aW9uOiBudW1iZXI7XG4gIHNwaW46IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIGxvYmVzOiBJbmtMb2JlW107XG59XG5cbmludGVyZmFjZSBSZXNvbmFuY2VXYXZlIHtcbiAgeE5vcm06IG51bWJlcjtcbiAgeU5vcm06IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgZ29sZENvbG9yOiBzdHJpbmc7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIGhleFRvUmdiKGhleDogc3RyaW5nKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgY2xlYW4gPSBoZXgucmVwbGFjZSgnIycsICcnKTtcbiAgY29uc3QgbiA9IHBhcnNlSW50KGNsZWFuLCAxNik7XG4gIHJldHVybiBbKG4gPj4gMTYpICYgMjU1LCAobiA+PiA4KSAmIDI1NSwgbiAmIDI1NV07XG59XG5cbmV4cG9ydCBjbGFzcyBHYWxsZXJ5Q2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuXG4gIHByaXZhdGUgY3VycmVudE1vb2Q6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFs0NCwgNzQsIDEwN107XG4gIHByaXZhdGUgdGFyZ2V0TW9vZDogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gWzQ0LCA3NCwgMTA3XTtcbiAgcHJpdmF0ZSBtb29kRmxhc2ggPSAwO1xuXG4gIHByaXZhdGUgYmxvb21zOiBJbmtCbG9vbVtdID0gW107XG4gIHByaXZhdGUgd2F2ZXM6IFJlc29uYW5jZVdhdmVbXSA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBnYWxsZXJ5IGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltYWdlLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnSW1hZ2Uuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9nYWxsZXJ5X3dhbGwucG5nJztcblxuICAgIHRoaXMuaW5pdE1vdGVzKCk7XG4gICAgdGhpcy5zZWVkQW1iaWVudFdhc2goKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMucmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM0OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOCxcbiAgICAgICAgc2l6ZTogMS4yICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgICAgYWxwaGE6IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC4zNCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZEFtYmllbnRXYXNoKCk6IHZvaWQge1xuICAgIHRoaXMuYmxvb21zID0gW107XG4gICAgdGhpcy5hZGRJbmtCbG9vbSgwLjEyLCAwLjIyLCAnIzJjNGE2YicsIDAuMjQsIDAuMTQpO1xuICAgIHRoaXMuYWRkSW5rQmxvb20oMC44OCwgMC43OCwgJyM3MDQ5NjYnLCAwLjI2LCAwLjE0KTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEdhbGxlcnkoKTogdm9pZCB7XG4gICAgdGhpcy53YXZlcyA9IFtdO1xuICAgIHRoaXMubW9vZEZsYXNoID0gMDtcbiAgICB0aGlzLnNldE1vb2QoJyMyYzRhNmInKTtcbiAgICB0aGlzLnNlZWRBbWJpZW50V2FzaCgpO1xuICB9XG5cbiAgcHVibGljIHNldE1vb2QoaGV4Q29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0TW9vZCA9IGhleFRvUmdiKGhleENvbG9yKTtcbiAgfVxuXG4gIHB1YmxpYyBhZGRJbmtCbG9vbShcbiAgICB4Tm9ybTogbnVtYmVyLFxuICAgIHlOb3JtOiBudW1iZXIsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICByYWRpdXNGYWN0b3IgPSAwLjI2LFxuICAgIHRhcmdldEFscGhhID0gMC4yMlxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsb2JlczogSW5rTG9iZVtdID0gW107XG4gICAgY29uc3QgbG9iZUNvdW50ID0gNztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxvYmVDb3VudDsgaSsrKSB7XG4gICAgICBsb2Jlcy5wdXNoKHtcbiAgICAgICAgYW5nbGU6IChpIC8gbG9iZUNvdW50KSAqIE1hdGguUEkgKiAyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40LFxuICAgICAgICBkaXN0OiAwLjI0ICsgTWF0aC5yYW5kb20oKSAqIDAuMzIsXG4gICAgICAgIHJhZGl1c1JhdGlvOiAwLjUyICsgTWF0aC5yYW5kb20oKSAqIDAuMzYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJsb29tcy5wdXNoKHtcbiAgICAgIHhOb3JtLFxuICAgICAgeU5vcm0sXG4gICAgICBjb2xvcixcbiAgICAgIHRhcmdldFJhZGl1czogcmFkaXVzRmFjdG9yLFxuICAgICAgY3VycmVudFJhZGl1czogMC4wMixcbiAgICAgIGFscGhhOiAwLjAxLFxuICAgICAgdGFyZ2V0QWxwaGEsXG4gICAgICByb3RhdGlvbjogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgc3BpbjogKE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDEpICogKDAuMDQgKyBNYXRoLnJhbmRvbSgpICogMC4wNSksXG4gICAgICBhZ2U6IDAsXG4gICAgICBsb2JlcyxcbiAgICB9KTtcblxuICAgIC8vIENhcCB0b3RhbCBwZXJzaXN0ZW50IGJsb29tcyBzbyByZW5kZXJpbmcgc3RheXMgY3Jpc3AgYW5kIGZhc3Qgb24gbW9iaWxlXG4gICAgaWYgKHRoaXMuYmxvb21zLmxlbmd0aCA+IDE4KSB7XG4gICAgICB0aGlzLmJsb29tcy5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUmVzb25hbmNlU2hvY2soXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBnb2xkQ29sb3IgPSAnI2M5OWI0NCcsXG4gICAgeE5vcm0gPSAwLjUsXG4gICAgeU5vcm0gPSAwLjUsXG4gICAgc3Ryb25nID0gdHJ1ZVxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNldE1vb2QoY29sb3IpO1xuICAgIHRoaXMubW9vZEZsYXNoID0gc3Ryb25nID8gMC4yOCA6IDAuMTQ7XG5cbiAgICBjb25zdCByaW5nQ291bnQgPSBzdHJvbmcgPyAzIDogMjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJpbmdDb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLndhdmVzLnB1c2goe1xuICAgICAgICB4Tm9ybSxcbiAgICAgICAgeU5vcm0sXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBnb2xkQ29sb3IsXG4gICAgICAgIHJhZGl1czogMTAgKyBpICogMTgsXG4gICAgICAgIG1heFJhZGl1czogTWF0aC5oeXBvdCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAoc3Ryb25nID8gMC43MiA6IDAuNDgpLFxuICAgICAgICBhbHBoYTogc3Ryb25nID8gMC42NSAtIGkgKiAwLjE0IDogMC40MiAtIGkgKiAwLjEyLFxuICAgICAgICBhZ2U6IC1pICogMC4xMixcbiAgICAgICAgZHVyYXRpb246IHN0cm9uZyA/IDEuNTUgOiAxLjA1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZDtcblxuICAgIC8vIFNtb290aGx5IGludGVycG9sYXRlIGdhbGxlcnkgbW9vZCBsaWdodGluZ1xuICAgIGNvbnN0IGxlcnAgPSAxIC0gTWF0aC5leHAoLWNsYW1wZWQgKiAyLjQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLmN1cnJlbnRNb29kW2ldICs9ICh0aGlzLnRhcmdldE1vb2RbaV0gLSB0aGlzLmN1cnJlbnRNb29kW2ldKSAqIGxlcnA7XG4gICAgfVxuICAgIHRoaXMubW9vZEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5tb29kRmxhc2ggLSBjbGFtcGVkICogMC40NSk7XG5cbiAgICAvLyBVcGRhdGUgc3dpcmxpbmcgaW5rIGJsb29tc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJsb29tcykge1xuICAgICAgYi5hZ2UgKz0gY2xhbXBlZDtcbiAgICAgIGIucm90YXRpb24gKz0gYi5zcGluICogY2xhbXBlZDtcbiAgICAgIGIuY3VycmVudFJhZGl1cyArPSAoYi50YXJnZXRSYWRpdXMgLSBiLmN1cnJlbnRSYWRpdXMpICogKDEgLSBNYXRoLmV4cCgtY2xhbXBlZCAqIDEuOSkpO1xuICAgICAgYi5hbHBoYSArPSAoYi50YXJnZXRBbHBoYSAtIGIuYWxwaGEpICogKDEgLSBNYXRoLmV4cCgtY2xhbXBlZCAqIDIuMikpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSByZXNvbmFuY2Ugc2hvY2t3YXZlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLndhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB3ID0gdGhpcy53YXZlc1tpXTtcbiAgICAgIHcuYWdlICs9IGNsYW1wZWQ7XG4gICAgICBpZiAody5hZ2UgPj0gdy5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLndhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZHJpZnRpbmcgZ29sZC1sZWFmIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IChtLnZ4ICsgTWF0aC5zaW4odGhpcy50aW1lICogMC42ICsgbS5waGFzZSkgKiAwLjAwMykgKiBjbGFtcGVkO1xuICAgICAgbS55ICs9IG0udnkgKiBjbGFtcGVkO1xuICAgICAgaWYgKG0ueSA8IC0wLjA1KSB7XG4gICAgICAgIG0ueSA9IDEuMDU7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTAuMDUpIG0ueCA9IDEuMDU7XG4gICAgICBpZiAobS54ID4gMS4wNSkgbS54ID0gLTAuMDU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4odywgaCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcblxuICAgIC8vIEJhc2Ugd2FybSBhcmNoaXZhbCBwYXJjaG1lbnQgZmlsbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZWVlMCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRHJhdyBnZW5lcmF0ZWQgZ2FsbGVyeSB3YWxsIGJhY2tncm91bmQgKGNvdmVyIGZpdClcbiAgICBpZiAodGhpcy5iZ1JlYWR5ICYmIHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltYWdlLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdyAvIGg7XG4gICAgICBsZXQgZHJhd1cgPSB3O1xuICAgICAgbGV0IGRyYXdIID0gaDtcbiAgICAgIGxldCBkcmF3WCA9IDA7XG4gICAgICBsZXQgZHJhd1kgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSBoICogaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WCA9ICh3IC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIGRyYXdYLCBkcmF3WSwgZHJhd1csIGRyYXdIKTtcbiAgICB9XG5cbiAgICAvLyBTd2lybGluZyBwcm9jZWR1cmFsIGluay1ibGVlZCB3YXNoZXMgb24gZ2FsbGVyeSB3YWxsc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJsb29tcykge1xuICAgICAgY29uc3QgW3IsIGcsIGJsXSA9IGhleFRvUmdiKGIuY29sb3IpO1xuICAgICAgY29uc3QgY3ggPSBiLnhOb3JtICogdztcbiAgICAgIGNvbnN0IGN5ID0gYi55Tm9ybSAqIGg7XG4gICAgICBjb25zdCBiYXNlUiA9IGIuY3VycmVudFJhZGl1cyAqIE1hdGgubWF4KHcsIGgpICogMC43MjtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgIGN0eC5yb3RhdGUoYi5yb3RhdGlvbik7XG5cbiAgICAgIGZvciAoY29uc3QgbG9iZSBvZiBiLmxvYmVzKSB7XG4gICAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHRoaXMudGltZSAqIDAuNTUgKyBsb2JlLnBoYXNlKSAqIDAuMDY7XG4gICAgICAgIGNvbnN0IGx4ID0gTWF0aC5jb3MobG9iZS5hbmdsZSkgKiBiYXNlUiAqIChsb2JlLmRpc3QgKyB3b2JibGUpO1xuICAgICAgICBjb25zdCBseSA9IE1hdGguc2luKGxvYmUuYW5nbGUpICogYmFzZVIgKiAobG9iZS5kaXN0ICsgd29iYmxlKTtcbiAgICAgICAgY29uc3QgbHIgPSBiYXNlUiAqIGxvYmUucmFkaXVzUmF0aW87XG5cbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChseCwgbHksIGxyICogMC4wOCwgbHgsIGx5LCBscik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKCR7cn0sICR7Z30sICR7Ymx9LCAke2IuYWxwaGEgKiAwLjg1fSlgKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCBgcmdiYSgke3J9LCAke2d9LCAke2JsfSwgJHtiLmFscGhhICogMC40Mn0pYCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKCR7cn0sICR7Z30sICR7Ymx9LCAwKWApO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGx4LCBseSwgbHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGF0bW9zcGhlcmljIG1vb2Qgd2FzaCBhcm91bmQgZWRnZXNcbiAgICBjb25zdCBbbXIsIG1nLCBtYl0gPSB0aGlzLmN1cnJlbnRNb29kO1xuICAgIGNvbnN0IG1vb2RHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjUsIG1pbkRpbSAqIDAuMiwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjc4KTtcbiAgICBtb29kR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHtNYXRoLnJvdW5kKG1yKX0sICR7TWF0aC5yb3VuZChtZyl9LCAke01hdGgucm91bmQobWIpfSwgJHswLjAyICsgdGhpcy5tb29kRmxhc2ggKiAwLjI1fSlgKTtcbiAgICBtb29kR3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoJHtNYXRoLnJvdW5kKG1yKX0sICR7TWF0aC5yb3VuZChtZyl9LCAke01hdGgucm91bmQobWIpfSwgJHswLjE0ICsgdGhpcy5tb29kRmxhc2ggKiAwLjN9KWApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBtb29kR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBSZXNvbmFuY2UgU2hvY2t3YXZlIGNvbmNlbnRyaWMgcmluZ3NcbiAgICBmb3IgKGNvbnN0IHdhdmUgb2YgdGhpcy53YXZlcykge1xuICAgICAgaWYgKHdhdmUuYWdlIDwgMCkgY29udGludWU7XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgd2F2ZS5hZ2UgLyB3YXZlLmR1cmF0aW9uKTtcbiAgICAgIGNvbnN0IGVhc2VPdXQgPSAxIC0gTWF0aC5wb3coMSAtIHQsIDMpO1xuICAgICAgY29uc3QgcmFkaXVzID0gMjQgKyBlYXNlT3V0ICogd2F2ZS5tYXhSYWRpdXM7XG4gICAgICBjb25zdCBmYWRlID0gKDEgLSB0KSAqIHdhdmUuYWxwaGE7XG4gICAgICBjb25zdCBjeCA9IHdhdmUueE5vcm0gKiB3O1xuICAgICAgY29uc3QgY3kgPSB3YXZlLnlOb3JtICogaDtcbiAgICAgIGNvbnN0IFt3ciwgd2csIHdiXSA9IGhleFRvUmdiKHdhdmUuY29sb3IpO1xuICAgICAgY29uc3QgW2dyLCBnZywgZ2JdID0gaGV4VG9SZ2Iod2F2ZS5nb2xkQ29sb3IpO1xuXG4gICAgICAvLyBTb2Z0IHBpZ21lbnQgaGFsbyByaW5nXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke3dyfSwgJHt3Z30sICR7d2J9LCAke2ZhZGUgKiAwLjZ9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMS41LCAoMSAtIHQpICogMTApO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBDcmlzcCBnb2xkLWxlYWYgaGFybW9uaWMgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoJHtncn0sICR7Z2d9LCAke2difSwgJHtmYWRlICogMC45fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEsICgxIC0gdCkgKiAzKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMgKiAwLjk2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCBnb2xkLWxlYWYgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjQgKyBtLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxOTYsIDE1NCwgNzIsICR7bS5hbHBoYSAqIHR3aW5rbGV9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIG0uc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERldmljZU1ldGEsIEV4aGliaXREYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTElURVJBUllfREVWSUNFUzogRGV2aWNlTWV0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdwYXJhZG94JyxcbiAgICBsYWJlbDogJ1BhcmFkb3gnLFxuICAgIHNob3J0SGludDogJ1NlbGYtY29udHJhZGljdGluZyB0cnV0aCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ294eW1vcm9uJyxcbiAgICBsYWJlbDogJ094eW1vcm9uJyxcbiAgICBzaG9ydEhpbnQ6ICdQYWlyZWQgb3Bwb3NpdGUgd29yZHMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzeW5lY2RvY2hlJyxcbiAgICBsYWJlbDogJ1N5bmVjZG9jaGUnLFxuICAgIHNob3J0SGludDogJ1BhcnQgc3RhbmRzIGZvciB3aG9sZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21ldG9ueW15JyxcbiAgICBsYWJlbDogJ01ldG9ueW15JyxcbiAgICBzaG9ydEhpbnQ6ICdBc3NvY2lhdGVkIHN5bWJvbCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbmNlaXQnLFxuICAgIGxhYmVsOiAnQ29uY2VpdCcsXG4gICAgc2hvcnRIaW50OiAnRXh0ZW5kZWQgd2l0dHkgbWV0YXBob3InLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVYSElCSVRTOiBFeGhpYml0RGF0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdjaGlsZC1mYXRoZXInLFxuICAgIHJvbWFuOiAnRVhISUJJVCBJJyxcbiAgICB0aXRsZTogJ09yaWdpbiBvZiB0aGUgU2VsZicsXG4gICAgbGluZTogJ1x1MjAxQ1RoZSBjaGlsZCBpcyBmYXRoZXIgb2YgdGhlIG1hblx1MjAxRCcsXG4gICAgc291cmNlOiAnXHUyMDE0IEx5cmljYWwgUmVmbGVjdGlvbiBvbiBNZW1vcnkgJiBHcm93dGgnLFxuICAgIGRldmljZTogJ3BhcmFkb3gnLFxuICAgIGRldmljZUV4cGxhbmF0aW9uOlxuICAgICAgJ0EgZnVsbCBjbGF1c2UgdGhhdCBkZWZpZXMgbGl0ZXJhbCBiaW9sb2d5IHlldCBleHByZXNzZXMgaG93IGVhcmx5IHdvbmRlciBzaGFwZXMgbWF0dXJlIGlkZW50aXR5LicsXG4gICAgbW9vZENvbG9yczogWycjMmM0YTZiJywgJyM3MDQ5NjYnLCAnI2M5OWI0NCddLFxuICAgIGxpdGVyYWxPcHRpb25zOiBbXG4gICAgICAnWW91dGggYW5kIGFnZSBzaGFyZSBpZGVudGljYWwgcGh5c2ljYWwgc3RyZW5ndGguJyxcbiAgICAgICdBIHlvdW5nIGNoaWxkIGxpdGVyYWxseSBzaXJlcyBhbmQgcmFpc2VzIGhpcyBvd24gZmF0aGVyLicsXG4gICAgICAnRmF0aGVycyBhbHdheXMgb2JleSB0aGVpciB5b3VuZ2VzdCBjaGlsZHJlbi4nLFxuICAgIF0sXG4gICAgY29ycmVjdExpdGVyYWxJbmRleDogMSxcbiAgICBmaWd1cmF0aXZlT3B0aW9uczogW1xuICAgICAgJ09ubHkgYmlvbG9naWNhbCBsaW5lYWdlIGRldGVybWluZXMgaHVtYW4gd2lzZG9tLicsXG4gICAgICAnVGltZSBydW5zIGJhY2t3YXJkIHdoZW5ldmVyIHNvbWVvbmUgcmVjYWxscyB0aGUgcGFzdC4nLFxuICAgICAgJ0NoaWxkaG9vZCBjdXJpb3NpdHkgYW5kIHZhbHVlcyBxdWlldGx5IHNoYXBlIHRoZSBhZHVsdCB3ZSBiZWNvbWUuJyxcbiAgICBdLFxuICAgIGNvcnJlY3RGaWd1cmF0aXZlSW5kZXg6IDIsXG4gICAgbWlycm9yRmVlZGJhY2s6XG4gICAgICAnQmlvbG9naWNhbCBpbXBvc3NpYmlsaXR5IHlpZWxkcyB0byBwc3ljaG9sb2dpY2FsIGxpbmVhZ2U6IHdobyB3ZSBhcmUgZWFybHkgb24gYXV0aG9ycyB3aG8gd2UgYmVjb21lLicsXG4gICAgdGhlbWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29udGludWl0eScsXG4gICAgICAgIHRpdGxlOiAnQ29udGludWl0eSBvZiBJZGVudGl0eScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnRWFybHkgc2Vuc2liaWxpdGllcyBxdWlldGx5IGF1dGhvciBvdXIgbWF0dXJlIG1vcmFsIGFuZCBlbW90aW9uYWwgc2VsdmVzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCByZXNvbmFuY2U6IHRoZSBwYXJhZG94IGJpbmRzIGNoaWxkaG9vZCB3b25kZXIgZGlyZWN0bHkgdG8gYWR1bHQgY2hhcmFjdGVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2RlY2F5JyxcbiAgICAgICAgdGl0bGU6ICdJbmV2aXRhYmlsaXR5IG9mIERlY2F5JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQYXNzYWdlIG9mIHRpbWUgZXJhc2VzIGV2ZXJ5IHRyYWNlIG9mIHlvdXRoZnVsIGltYWdpbmF0aW9uLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnQ2xvc2UsIGJ1dCB0aGUgbGluZSBjZWxlYnJhdGVzIGVuZHVyYW5jZSByYXRoZXIgdGhhbiBlcmFzdXJlIG9mIHlvdXRoLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JlYmVsbGlvbicsXG4gICAgICAgIHRpdGxlOiAnU2V2ZXJpbmcgSGVyaXRhZ2UnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0VhY2ggZ2VuZXJhdGlvbiBtdXN0IGJyZWFrIGNvbXBsZXRlbHkgZnJvbSBpdHMgZWFybGllciBzZWxmLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnUmVjb25zaWRlcjogdGhlIHZlcnNlIGVtcGhhc2l6ZXMga2luc2hpcCBhY3Jvc3MgdGltZSwgbm90IHJ1cHR1cmUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdCeSByZXZlcnNpbmcgcGFyZW50IGFuZCBjaGlsZCwgdGhpcyBwYXJhZG94IHByb3ZlcyB0aGF0IG1hdHVyaXR5IGlzIG5vdCB0aGUgb3Bwb3NpdGUgb2YgeW91dGhcdTIwMTRpdCBpcyB5b3V0aFx1MjAxOXMgZW5kdXJpbmcgaGVpci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcnVlbC1raW5kbmVzcycsXG4gICAgcm9tYW46ICdFWEhJQklUIElJJyxcbiAgICB0aXRsZTogJ1RoZSBFZGdlIG9mIE1lcmN5JyxcbiAgICBsaW5lOiAnXHUyMDFDSSBtdXN0IGJlIGNydWVsLCBvbmx5IHRvIGJlIGtpbmRcdTIwMUQnLFxuICAgIHNvdXJjZTogJ1x1MjAxNCBUcmFnaWMgTW9ub2xvZ3VlIChcdTIwMUNDcnVlbCBLaW5kbmVzc1x1MjAxRCknLFxuICAgIGRldmljZTogJ294eW1vcm9uJyxcbiAgICBkZXZpY2VFeHBsYW5hdGlvbjpcbiAgICAgICdUd28gb3Bwb3NpbmcgY29uY2VwdHMgKFx1MjAxQ2NydWVsXHUyMDFEIGFuZCBcdTIwMUNraW5kXHUyMDFEKSBjb2xsaWRlIGRpcmVjdGx5IHRvIGNhcHR1cmUgYSBwYWluZnVsIG1vcmFsIG5lY2Vzc2l0eS4nLFxuICAgIG1vb2RDb2xvcnM6IFsnIzY5M2I1YycsICcjMzY1MjY2JywgJyNkMTljNGQnXSxcbiAgICBsaXRlcmFsT3B0aW9uczogW1xuICAgICAgJ0RlbGliZXJhdGUgaGFybSBhbmQgdGVuZGVyIG1lcmN5IGNhbm5vdCBvY2N1cHkgdGhlIHNhbWUgYWN0LicsXG4gICAgICAnS2luZG5lc3MgbWVhbnMgc3BlYWtpbmcgc29mdGx5IGV2ZW4gZHVyaW5nIGEgY3Jpc2lzLicsXG4gICAgICAnQ3J1ZWx0eSBpcyBzaW1wbHkgZm9yZ2V0dGluZyBhIHBvbGl0ZSBncmVldGluZy4nLFxuICAgIF0sXG4gICAgY29ycmVjdExpdGVyYWxJbmRleDogMCxcbiAgICBmaWd1cmF0aXZlT3B0aW9uczogW1xuICAgICAgJ0hhcnNobmVzcyBpcyBhbHdheXMganVzdGlmaWVkIHdoZW5ldmVyIG9uZSBsb3NlcyBwYXRpZW5jZS4nLFxuICAgICAgJ1BhaW5mdWwgaG9uZXN0eSBjYW4gc2hpZWxkIHNvbWVvbmUgZnJvbSBhIGZhciBkZWVwZXIgcnVpbi4nLFxuICAgICAgJ0NvbXBhc3Npb24gc2hvdWxkIGJlIGhpZGRlbiBiZWhpbmQgY29tcGxldGUgc2lsZW5jZS4nLFxuICAgIF0sXG4gICAgY29ycmVjdEZpZ3VyYXRpdmVJbmRleDogMSxcbiAgICBtaXJyb3JGZWVkYmFjazpcbiAgICAgICdTdXJmYWNlIG9wcG9zaXRpb24gc25hcHMgaW50byBtb3JhbCBjbGFyaXR5OiB0ZW1wb3Jhcnkgc3RpbmcgcHJldmVudHMgbGFzdGluZyBoYXJtLicsXG4gICAgdGhlbWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2V2ZXJpdHknLFxuICAgICAgICB0aXRsZTogJ01lcmN5IFRocm91Z2ggU2V2ZXJpdHknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0dlbnVpbmUgY2FyZSBzb21ldGltZXMgcmVxdWlyZXMgYSBoYXJkIGludGVydmVudGlvbiB0byBhdmVydCBncmVhdGVyIHRyYWdlZHkuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1Jlc29uYW5jZSBsb2NrZWQ6IHRoZSBmdXNlZCBvcHBvc2l0ZXMgcmV2ZWFsIGNvbXBhc3Npb25hdGUgdXJnZW5jeSBiZW5lYXRoIGhhcnNobmVzcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbmRpZmZlcmVuY2UnLFxuICAgICAgICB0aXRsZTogJ0NvbGQgRGV0YWNobWVudCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnRW1vdGlvbmFsIGRpc3RhbmNlIGlzIHRoZSBzYWZlc3Qgc2hlbHRlciBmcm9tIGh1bWFuIGVycm9yLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnTG9vayBjbG9zZXI6IHRoZSBzcGVha2VyIGFjdHMgb3V0IG9mIGZpZXJjZSBjb25jZXJuLCBub3QgZGV0YWNobWVudC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2ZW5nZWFuY2UnLFxuICAgICAgICB0aXRsZTogJ0N5Y2xlIG9mIFJldGFsaWF0aW9uJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdFdmVyeSBpbmp1cnkgbXVzdCBiZSBhbnN3ZXJlZCB3aXRoIGFuIGVxdWFsIHdvdW5kLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhlIG1vdGl2ZSBoZXJlIGlzIHJlc2N1ZSAoXHUyMDFDdG8gYmUga2luZFx1MjAxRCksIG5vdCByZXZlbmdlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY3VyYXRvck5vdGU6XG4gICAgICAnQ29tcHJlc3NpbmcgXHUyMDFDY3J1ZWxcdTIwMUQgYW5kIFx1MjAxQ2tpbmRcdTIwMUQgaW50byBvbmUgYnJlYXRoIGV4cG9zZXMgdGhlIHNoYXJwIGRpbGVtbWEgb2YgbG92aW5nIHNvbWVvbmUgZW5vdWdoIHRvIGNvbmZyb250IHRoZW0uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWxsLWhhbmRzJyxcbiAgICByb21hbjogJ0VYSElCSVQgSUlJJyxcbiAgICB0aXRsZTogJ1NxdWFsbCBvbiB0aGUgSG9yaXpvbicsXG4gICAgbGluZTogJ1x1MjAxQ0FsbCBoYW5kcyBvbiBkZWNrIGJlZm9yZSB0aGUgc3F1YWxsIGJyZWFrcyFcdTIwMUQnLFxuICAgIHNvdXJjZTogJ1x1MjAxNCBNYXJpdGltZSBCYWxsYWQgJiBTZWEgSWRpb20nLFxuICAgIGRldmljZTogJ3N5bmVjZG9jaGUnLFxuICAgIGRldmljZUV4cGxhbmF0aW9uOlxuICAgICAgJ0EgcGh5c2ljYWwgcGFydCBvZiB0aGUgYm9keSAoXHUyMDFDaGFuZHNcdTIwMUQpIHN0YW5kcyBkaXJlY3RseSBmb3IgZWFjaCB3aG9sZSBzYWlsb3JcdTIwMTRjbGFzc2ljIHBhcnQtZm9yLXdob2xlIHN5bmVjZG9jaGUuJyxcbiAgICBtb29kQ29sb3JzOiBbJyMyMTU4NjEnLCAnIzJjM2Q1OScsICcjYzc5YTQ2J10sXG4gICAgbGl0ZXJhbE9wdGlvbnM6IFtcbiAgICAgICdTYWlsb3JzIG11c3Qgd2F2ZSB0aGVpciBnbG92ZXMgdG93YXJkIHRoZSBob3Jpem9uLicsXG4gICAgICAnVGhlIHNoaXBcdTIwMTlzIHJ1ZGRlciBzdGVlcnMgaXRzZWxmIHdpdGhvdXQgYSBjcmV3LicsXG4gICAgICAnRGlzZW1ib2RpZWQgaHVtYW4gaGFuZHMgYXJlIHN1bW1vbmVkIG9udG8gd29vZGVuIHBsYW5rcy4nLFxuICAgIF0sXG4gICAgY29ycmVjdExpdGVyYWxJbmRleDogMixcbiAgICBmaWd1cmF0aXZlT3B0aW9uczogW1xuICAgICAgJ0V2ZXJ5IGNyZXcgbWVtYmVyXHUyMDE5cyB3aG9sZSBwZXJzb24gYW5kIHVyZ2VudCBsYWJvciBpcyBuZWVkZWQuJyxcbiAgICAgICdPbmx5IHRoZSBzaGlwXHUyMDE5cyBjYXJwZW50ZXJzIG11c3QgcmVwb3J0IGR1cmluZyByb3VnaCB3ZWF0aGVyLicsXG4gICAgICAnT2NlYW4gd2F2ZXMgcmVzZW1ibGUgcmVhY2hpbmcgcGFsbXMgYWdhaW5zdCB0aGUgaHVsbC4nLFxuICAgIF0sXG4gICAgY29ycmVjdEZpZ3VyYXRpdmVJbmRleDogMCxcbiAgICBtaXJyb3JGZWVkYmFjazpcbiAgICAgICdQYXJ0IHN0YW5kcyBmb3Igd2hvbGU6IHJlZHVjaW5nIGNyZXdtYXRlcyB0byBcdTIwMUNoYW5kc1x1MjAxRCBmb3JlZ3JvdW5kcyBpbW1lZGlhdGUgcGh5c2ljYWwgYWN0aW9uLicsXG4gICAgdGhlbWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc29saXR1ZGUnLFxuICAgICAgICB0aXRsZTogJ1NvbGl0YXJ5IEVuZHVyYW5jZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQSBjYXB0YWluIG11c3Qgd2VhdGhlciBldmVyeSB0ZW1wZXN0IGNvbXBsZXRlbHkgYWxvbmUuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdOb3RpY2UgdGhlIHdvcmQgXHUyMDFDQWxsXHUyMDFEXHUyMDE0dGhlIGZpZ3VyZSBnYXRoZXJzIHRoZSBlbnRpcmUgY3JldyB0b2dldGhlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb2xsZWN0aXZlJyxcbiAgICAgICAgdGl0bGU6ICdDb2xsZWN0aXZlIExhYm9yICYgVXJnZW5jeScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSW4gc2hhcmVkIHBlcmlsLCBpbmRpdmlkdWFsIHJvbGVzIG1lcmdlIGludG8gdW5pZmllZCwgZGVjaXNpdmUgYWN0aW9uLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGFjdCBtYXRjaDogc3luZWNkb2NoZSBzdHJpcHMgYXdheSByYW5rIHRvIHNwb3RsaWdodCB1bml0ZWQgaHVtYW4gZWZmb3J0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Zhbml0eScsXG4gICAgICAgIHRpdGxlOiAnSWxsdXNpb24gb2YgQ29udHJvbCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnSHVtYW4gdmVzc2VscyBjYW4gbmV2ZXIgcmVzaXN0IHRoZSB3aGltcyBvZiB0aGUgc2VhLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhlIGNhbGwgaXMgZ2FsdmFuaXppbmcgYW5kIHJlc29sdXRlIHJhdGhlciB0aGFuIGZhdGFsaXN0aWMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdTeW5lY2RvY2hlIHdvcmtzIGJ5IHBoeXNpY2FsIGluY2x1c2lvbjogYSBoYW5kIGlzIGxpdGVyYWxseSBwYXJ0IG9mIGEgc2FpbG9yLCBmb2N1c2luZyB0aGUgcmVhZGVyIG9uIHRoZSBsYWJvciB0aGF0IHNhdmVzIHRoZSBzaGlwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RoZS1jcm93bicsXG4gICAgcm9tYW46ICdFWEhJQklUIElWJyxcbiAgICB0aXRsZTogJ0RlY3JlZSBhdCBOb29uJyxcbiAgICBsaW5lOiAnXHUyMDFDVGhlIGNyb3duIGRlY2lkZWQgYmVmb3JlIHRoZSBiZWxscyBzdHJ1Y2sgbm9vbi5cdTIwMUQnLFxuICAgIHNvdXJjZTogJ1x1MjAxNCBDb3VydGx5IENocm9uaWNsZSAmIENpdmljIEVsZWd5JyxcbiAgICBkZXZpY2U6ICdtZXRvbnlteScsXG4gICAgZGV2aWNlRXhwbGFuYXRpb246XG4gICAgICAnQW4gYXNzb2NpYXRlZCByb3lhbCBlbWJsZW0gKFx1MjAxQ3RoZSBjcm93blx1MjAxRCkgc3Vic3RpdHV0ZXMgZm9yIHNvdmVyZWlnbiBhdXRob3JpdHlcdTIwMTRhc3NvY2lhdGlvbiByYXRoZXIgdGhhbiBhIGJvZHkgcGFydC4nLFxuICAgIG1vb2RDb2xvcnM6IFsnIzM2M2I2ZScsICcjNmI0MjVjJywgJyNkNGEzM2InXSxcbiAgICBsaXRlcmFsT3B0aW9uczogW1xuICAgICAgJ0FuIGluYW5pbWF0ZSBqZXdlbGVkIGhlYWRwaWVjZSBkZWJhdGVkIGFuZCBpc3N1ZWQgYSBydWxpbmcuJyxcbiAgICAgICdBIGNvdXJ0IGdvbGRzbWl0aCBmaW5pc2hlZCBlbmdyYXZpbmcgYSBjaXJjbGV0IGF0IG1pZGRheS4nLFxuICAgICAgJ0V2ZXJ5IGNpdGl6ZW4gd29yZSBhIGdvbGRlbiBkaWFkZW0gaW50byB0aGUgY2hhbWJlci4nLFxuICAgIF0sXG4gICAgY29ycmVjdExpdGVyYWxJbmRleDogMCxcbiAgICBmaWd1cmF0aXZlT3B0aW9uczogW1xuICAgICAgJ1RoZSBraW5nZG9tXHUyMDE5cyB0cmVhc3VyeSByYW4gb3V0IG9mIGdvbGQgYmVmb3JlIGx1bmNoLicsXG4gICAgICAnU292ZXJlaWduIHJveWFsIGF1dGhvcml0eVx1MjAxNGVtYm9kaWVkIGJ5IGl0cyBlbWJsZW1cdTIwMTRlbmFjdGVkIHRoZSBkZWNyZWUuJyxcbiAgICAgICdUaGUgbW9uYXJjaFx1MjAxOXMgcHJpdmF0ZSBkb3VidHMgb3V0d2VpZ2hlZCB3cml0dGVuIGxhdy4nLFxuICAgIF0sXG4gICAgY29ycmVjdEZpZ3VyYXRpdmVJbmRleDogMSxcbiAgICBtaXJyb3JGZWVkYmFjazpcbiAgICAgICdPYmplY3Qgc3RhbmRzIGZvciBpbnN0aXR1dGlvbjogdGhlIGNyb3duIGlzIG5vdCBhIHBhcnQgb2YgdGhlIG1vbmFyY2hcdTIwMTlzIGJvZHksIGJ1dCBhIHN5bWJvbCBib3VuZCB0byBzdGF0ZSBwb3dlci4nLFxuICAgIHRoZW1lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ludGltYWN5JyxcbiAgICAgICAgdGl0bGU6ICdQZXJzb25hbCBDb25mZXNzaW9uJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdQb3dlciBzb2Z0ZW5zIHdoZW4gbGVhZGVycyBzcGVhayBpbiBwcml2YXRlIHZ1bG5lcmFiaWxpdHkuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdRdWl0ZSB0aGUgb3Bwb3NpdGVcdTIwMTRjYWxsaW5nIHRoZSBydWxlciBcdTIwMUN0aGUgY3Jvd25cdTIwMUQgcmVtb3ZlcyBwZXJzb25hbCBpbnRpbWFjeS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbnN0aXR1dGlvbmFsJyxcbiAgICAgICAgdGl0bGU6ICdQb3dlciAmIEluc3RpdHV0aW9uYWwgRGlzdGFuY2UnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1JlcGxhY2luZyBhIHBlcnNvbiB3aXRoIGFuIGVtYmxlbSByZXZlYWxzIGhvdyBhdXRob3JpdHkgb3ZlcnNoYWRvd3MgdGhlIGluZGl2aWR1YWwuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1B1cmUgcmVzb25hbmNlOiBtZXRvbnlteSB0dXJucyBhIGh1bWFuIHJ1bGVyIGludG8gYW4gaW1wZXJzb25hbCBvZmZpY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29tbWVyY2UnLFxuICAgICAgICB0aXRsZTogJ01hdGVyaWFsIFByb3NwZXJpdHknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1ByZWNpb3VzIG1ldGFscyBkZXRlcm1pbmUgdGhlIGN1bHR1cmFsIHZhbHVlIG9mIGFuIGVtcGlyZS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ0hlcmUgZ29sZCBpcyBhIHNpZ24gb2YgZ292ZXJuYW5jZSwgbm90IGVjb25vbWljIHdlYWx0aC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGN1cmF0b3JOb3RlOlxuICAgICAgJ1VubGlrZSBzeW5lY2RvY2hlIChwYXJ0LWZvci13aG9sZSksIG1ldG9ueW15IHN3YXBzIGEgdGhpbmcgZm9yIGEgY2xvc2VseSBsaW5rZWQgc3ltYm9sXHUyMDE0bWFraW5nIGF1dGhvcml0eSBmZWVsIG1vbm9saXRoaWMgYW5kIGRpc3RhbnQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHdpbi1jb21wYXNzJyxcbiAgICByb21hbjogJ0VYSElCSVQgVicsXG4gICAgdGl0bGU6ICdHZW9tZXRyeSBvZiBEZXZvdGlvbicsXG4gICAgbGluZTogJ1x1MjAxQ0lmIHRoZXkgYmUgdHdvLCB0aGV5IGFyZSB0d28gc28gLyBBcyBzdGlmZiB0d2luIGNvbXBhc3NlcyBhcmUgdHdvXHUyMDFEJyxcbiAgICBzb3VyY2U6ICdcdTIwMTQgTWV0YXBoeXNpY2FsIEx5cmljIG9uIFBhcnRpbmcnLFxuICAgIGRldmljZTogJ2NvbmNlaXQnLFxuICAgIGRldmljZUV4cGxhbmF0aW9uOlxuICAgICAgJ0EgbWV0YXBoeXNpY2FsIGNvbmNlaXQgeW9rZXMgcm9tYW50aWMgZmlkZWxpdHkgdG8gYSBicmFzcyBkcmFmdGluZyBjb21wYXNzIHRocm91Z2ggYW4gZXh0ZW5kZWQsIGluZ2VuaW91cyBsb2dpYy4nLFxuICAgIG1vb2RDb2xvcnM6IFsnIzI1NGU1YycsICcjNGUzYzZiJywgJyNjZmExNDQnXSxcbiAgICBsaXRlcmFsT3B0aW9uczogW1xuICAgICAgJ0EgbmF2aWdhdG9yIG1pc3BsYWNlZCBoaXMgYnJhc3MgdG9vbHMgb24gYSBzZWEgdm95YWdlLicsXG4gICAgICAnVHdvIHBhcnRlZCBsb3ZlcnMgYXJlIGxpdGVyYWxseSBhIG1lY2hhbmljYWwgZHJhZnRpbmcgY29tcGFzcy4nLFxuICAgICAgJ0dlb21ldHJ5IHByb29mcyBhcmUgbW9yZSBtdXNpY2FsIHRoYW4gbG92ZSBzb25uZXRzLicsXG4gICAgXSxcbiAgICBjb3JyZWN0TGl0ZXJhbEluZGV4OiAxLFxuICAgIGZpZ3VyYXRpdmVPcHRpb25zOiBbXG4gICAgICAnU2VwYXJhdGlvbiBwZXJtYW5lbnRseSBmcmFjdHVyZXMgYW55IGJvbmQgaW50byByaXZhbCBoYWx2ZXMuJyxcbiAgICAgICdMb3ZlcnMgbXVzdCBuZXZlciB0cmF2ZWwgYmV5b25kIHNpZ2h0IG9mIGhvbWUuJyxcbiAgICAgICdFdmVuIGFjcm9zcyBkaXN0YW5jZSwgb25lIHN0ZWFkZmFzdCBjZW50ZXIgYW5jaG9ycyB0aGUgb3RoZXJcdTIwMTlzIG9yYml0IGhvbWUuJyxcbiAgICBdLFxuICAgIGNvcnJlY3RGaWd1cmF0aXZlSW5kZXg6IDIsXG4gICAgbWlycm9yRmVlZGJhY2s6XG4gICAgICAnTWVjaGFuaWNhbCBwcmVjaXNpb24gaWxsdW1pbmF0ZXMgc3Bpcml0dWFsIGZpZGVsaXR5OiB0aGUgcm9hbWluZyBsZWcgbGVhbnMgdG93YXJkIGl0cyBmaXhlZCBjZW50ZXIgYW5kIGNvbXBsZXRlcyB0aGUgY2lyY2xlLicsXG4gICAgdGhlbWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndW5pdHknLFxuICAgICAgICB0aXRsZTogJ0VuZHVyaW5nIFVuaXR5IEFjcm9zcyBEaXN0YW5jZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnVHJ1ZSBkZXZvdGlvbiBmbGV4ZXMgZ3JhY2VmdWxseSB3aXRoIGFic2VuY2UgYW5kIGN1cnZlcyByZWxpYWJseSBiYWNrIHRvIGl0cyBjZW50ZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1Jlc29uYW50IGFsaWdubWVudDogdGhlIGRyYWZ0aW5nIGNvbXBhc3MgdHVybnMgcGFydGluZyBpbnRvIGEgcGVyZmVjdCBjaXJjbGUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXN0cmFuZ2VtZW50JyxcbiAgICAgICAgdGl0bGU6ICdJbmV2aXRhYmxlIEVzdHJhbmdlbWVudCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnUGh5c2ljYWwgZGlzdGFuY2UgZ3JhZHVhbGx5IGNvb2xzIGV2ZXJ5IGVtb3Rpb25hbCBhdHRhY2htZW50LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhlIGNvbXBhc3MgaW1hZ2UgYXJndWVzIHRoZSBleGFjdCBvcHBvc2l0ZTogZGlzdGFuY2UgcHJvdmVzIHRoZWlyIGxpbmthZ2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb2JzZXNzaW9uJyxcbiAgICAgICAgdGl0bGU6ICdNZWNoYW5pY2FsIENvbmZvcm1pdHknLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ01vZGVybiBpbnN0cnVtZW50cyBzdHJpcCBhd2F5IGh1bWFuIHNwb250YW5laXR5LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnSW4gbWV0YXBoeXNpY2FsIHZlcnNlLCB0aGUgaW5zdHJ1bWVudCBlbGV2YXRlcyBsb3ZlIHJhdGhlciB0aGFuIGZsYXR0ZW5pbmcgaXQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjdXJhdG9yTm90ZTpcbiAgICAgICdNZXRhcGh5c2ljYWwgY29uY2VpdHMgc3VycHJpc2UgdGhlIGludGVsbGVjdCBmaXJzdCBzbyB0aGUgaGVhcnQgZm9sbG93c1x1MjAxNHRyYW5zZm9ybWluZyBjb2xkIGJyYXNzIGxlZ3MgaW50byBhIGxpdmluZyBtYXAgb2YgZmFpdGhmdWxuZXNzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xlc3MtaXMtbW9yZScsXG4gICAgcm9tYW46ICdFWEhJQklUIFZJJyxcbiAgICB0aXRsZTogJ0FyY2hpdGVjdHVyZSBvZiBTaWxlbmNlJyxcbiAgICBsaW5lOiAnXHUyMDFDTGVzcyBpcyBtb3JlLCB3aGVuIHNpbGVuY2UgaG9sZHMgdGhlIHJvb21cdTIwMUQnLFxuICAgIHNvdXJjZTogJ1x1MjAxNCBNaW5pbWFsaXN0IFBvZXRpY3MgJiBBZXN0aGV0aWMgTWF4aW0nLFxuICAgIGRldmljZTogJ3BhcmFkb3gnLFxuICAgIGRldmljZUV4cGxhbmF0aW9uOlxuICAgICAgJ0EgY3Jpc3AgYXBob3Jpc3RpYyBwYXJhZG94IG92ZXJ0dXJuaW5nIGFyaXRobWV0aWMgbG9naWMgdG8gcmV2ZWFsIGhvdyBkZWxpYmVyYXRlIG9taXNzaW9uIGRlZXBlbnMgYXJ0aXN0aWMgcmVzb25hbmNlLicsXG4gICAgbW9vZENvbG9yczogWycjMzY1OTUyJywgJyM1ZTQxNWMnLCAnI2NjYTA0OSddLFxuICAgIGxpdGVyYWxPcHRpb25zOiBbXG4gICAgICAnUmVtb3ZpbmcgbGluZXMgbWFrZXMgYSBwcmludGVkIGZvbGlvIHBoeXNpY2FsbHkgaGVhdmllci4nLFxuICAgICAgJ0Egc21hbGxlciBxdWFudGl0eSBpcyBhcml0aG1ldGljYWxseSBncmVhdGVyIHRoYW4gYSBsYXJnZXIgb25lLicsXG4gICAgICAnRW1wdHkgcm9vbXMgYWx3YXlzIGVjaG8gbG91ZGVyIHRoYW4gY3Jvd2RlZCBoYWxscy4nLFxuICAgIF0sXG4gICAgY29ycmVjdExpdGVyYWxJbmRleDogMSxcbiAgICBmaWd1cmF0aXZlT3B0aW9uczogW1xuICAgICAgJ1Jlc3RyYWludCBhbmQgbmVnYXRpdmUgc3BhY2UgYW1wbGlmeSBtZWFuaW5nIGZhciBtb3JlIHRoYW4gZXhjZXNzLicsXG4gICAgICAnQnJpZWYgcG9lbXMgcmVxdWlyZSBsZXNzIGNyYWZ0IHRoYW4gbG9uZyBlcGljcy4nLFxuICAgICAgJ1dyaXRlcnMgc2hvdWxkIG9taXQgaW1hZ2VyeSB0byBhdm9pZCBhbWJpZ3VpdHkuJyxcbiAgICBdLFxuICAgIGNvcnJlY3RGaWd1cmF0aXZlSW5kZXg6IDAsXG4gICAgbWlycm9yRmVlZGJhY2s6XG4gICAgICAnTnVtZXJpY2FsIGNvbnRyYWRpY3Rpb24gZGlzc29sdmVzIGludG8gY3JhZnQ6IHdoYXQgaXMgbGVmdCB1bnNhaWQgaW52aXRlcyB0aGUgcmVhZGVyXHUyMDE5cyBpbWFnaW5hdGlvbiBpbnRvIHRoZSBmcmFtZS4nLFxuICAgIHRoZW1lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NjYXJjaXR5JyxcbiAgICAgICAgdGl0bGU6ICdGZWFyIG9mIFNjYXJjaXR5JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdMaW1pdGVkIHJlc291cmNlcyBmb3JjZSBhcnRpc3RzIHRvIHNldHRsZSBmb3IgaW5jb21wbGV0ZSB3b3JrLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnSGVyZSBicmV2aXR5IGlzIGNob3NlbiBtYXN0ZXJ5LCBub3QgYWNjaWRlbnRhbCBsYWNrLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ25vaXNlJyxcbiAgICAgICAgdGl0bGU6ICdTcGVjdGFjbGUgJiBBYnVuZGFuY2UnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ09ybmFtZW50YXRpb24gYW5kIGdyYW5kZXVyIGxlYXZlIHRoZSBzdHJvbmdlc3QgaW1wcmVzc2lvbi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ1RoZSBtYXhpbSBleHBsaWNpdGx5IGNvdW50ZXJzIGV4Y2VzcyBpbiBmYXZvciBvZiBxdWlldCBwcmVjaXNpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncmVzdHJhaW50JyxcbiAgICAgICAgdGl0bGU6ICdQb3dlciBvZiBSZXN0cmFpbnQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ludGVudGlvbmFsIHNpbGVuY2UgYW5kIGVjb25vbXkgY29uY2VudHJhdGUgZW1vdGlvbmFsIHdlaWdodCBhbmQgY2xhcml0eS4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnRmluYWwgcmVzb25hbmNlIGFjaGlldmVkOiByZXN0cmFpbnQgdHVybnMgcXVpZXQgcGFwZXIgaW50byBsaXZpbmcgbWVhbmluZy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGN1cmF0b3JOb3RlOlxuICAgICAgJ0xpa2UgbmVnYXRpdmUgc3BhY2UgaW4gYSBnYWxsZXJ5IHByaW50LCBwb2V0aWMgcmVzdHJhaW50IGxldHMgYSBzaW5nbGUgd2VsbC1wbGFjZWQgbGluZSByZXZlcmJlcmF0ZSBsb25nIGFmdGVyIHRoZSBpbmsgZHJpZXMuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8vU291bmRNYW5hZ2VyJztcbmltcG9ydCB7IEdhbGxlcnlDYW52YXMgfSBmcm9tICcuL2NhbnZhcy9HYWxsZXJ5Q2FudmFzJztcbmltcG9ydCB7IEVYSElCSVRTLCBMSVRFUkFSWV9ERVZJQ0VTIH0gZnJvbSAnLi9kYXRhL2V4aGliaXRzJztcbmltcG9ydCB0eXBlIHtcbiAgRXhoaWJpdERhdGEsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMYWJTdGVwLFxuICBMaXRlcmFyeURldmljZSxcbiAgUGVyc2lzdGVkUHJvZ3Jlc3MsXG4gIFNjcmVlblN0YXRlLFxuICBUaGVtZU9wdGlvbixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3R3aW4tbWlycm9yLXZlcnNlLWxhYi1wcm9ncmVzcy12MSc7XG5cbmNsYXNzIFR3aW5NaXJyb3JWZXJzZUxhYiB7XG4gIHByaXZhdGUgY2FudmFzRW5naW5lOiBHYWxsZXJ5Q2FudmFzO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZE1hbmFnZXI7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBleGhpYml0SW5kZXggPSAwO1xuICBwcml2YXRlIHN0ZXA6IExhYlN0ZXAgPSAxO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSByZXNvbmFuY2UgPSAwOyAvLyAwLi4xMDBcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgYXR0ZW1wdHMgPSAwO1xuICBwcml2YXRlIGNvcnJlY3RBY3Rpb25zID0gMDtcblxuICBwcml2YXRlIGxlZnRJZHggPSAwO1xuICBwcml2YXRlIHJpZ2h0SWR4ID0gMDtcbiAgcHJpdmF0ZSBsZWZ0RmxpcHBpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSByaWdodEZsaXBwaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgc29sdmVkRXhoaWJpdHM6IFNldDxudW1iZXI+ID0gbmV3IFNldCgpO1xuXG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaW1lc3RhbXAgPSAwO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuICBwcml2YXRlIHByb2dyZXNzOiBQZXJzaXN0ZWRQcm9ncmVzcyA9IHsgYmVzdFNjb3JlOiAwLCBjb21wbGV0ZWRSdW5zOiAwIH07XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSBodWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRFeGhpYml0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWV4aGliaXQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWREb3RzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRvdHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSZXNvbmFuY2VGaWxsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlc29uYW5jZS1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUljb25FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWljb24nKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlU2NyZWVuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGl0bGVHdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHBsYXlTdGFnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktc3RhZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBleGhpYml0RnJhbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleGhpYml0LWZyYW1lJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXhoaWJpdFJvbWFuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXhoaWJpdC1yb21hbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZlcnNlTGluZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlcnNlLWxpbmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2ZXJzZVNvdXJjZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlcnNlLXNvdXJjZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0ZXBDaGlwcyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5zdGVwLWNoaXAnKSk7XG5cbiAgcHJpdmF0ZSBzdGVwTWlycm9yRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlcC1taXJyb3InKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXJyb3JQcm9tcHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXJyb3ItcHJvbXB0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlycm9yTGVmdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXJyb3ItbGVmdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG1pcnJvclJpZ2h0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pcnJvci1yaWdodCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG1pcnJvckxlZnRJbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXJyb3ItbGVmdC1pbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pcnJvclJpZ2h0SW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlycm9yLXJpZ2h0LWlubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlycm9yTGVmdENvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pcnJvci1sZWZ0LWNvdW50JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlycm9yUmlnaHRDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXJyb3ItcmlnaHQtY291bnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXJyb3JMZWZ0VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXJyb3ItbGVmdC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlycm9yUmlnaHRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pcnJvci1yaWdodC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlycm9yTGVmdEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlycm9yLWxlZnQtaGludCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pcnJvclJpZ2h0SGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXJyb3ItcmlnaHQtaGludCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkFsaWduID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hbGlnbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3RlcENsYXNzaWZ5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlcC1jbGFzc2lmeScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsYXNzaWZ5UmliYm9uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xhc3NpZnktcmliYm9uJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhbXBHcmlkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhbXAtZ3JpZCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc3RlcFRoZW1lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlcC10aGVtZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRoZW1lUmliYm9uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGhlbWUtcmliYm9uJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGxhcXVlR3JpZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXF1ZS1ncmlkJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGVwUmVzb2x2ZWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLXJlc29sdmVkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzb2x2ZWREZXZpY2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNvbHZlZC1kZXZpY2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNvbHZlZFRoZW1lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzb2x2ZWQtdGhlbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXNvbHZlZE5vdGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNvbHZlZC1ub3RlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dEV4aGliaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtZXhoaWJpdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZmVlZGJhY2tCYXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVNjcmVlbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXNjcmVlbicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlUmFua0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXJhbmsnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZUFjY3VyYWN5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtYWNjdXJhY3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYWxsZXJ5UmVjYXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYWxsZXJ5LXJlY2FwJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Db21wbGV0ZUd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb21wbGV0ZS1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ3VpZGVNb2RhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xvc2VHdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZU9rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZS1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5jYW52YXNFbmdpbmUgPSBuZXcgR2FsbGVyeUNhbnZhcyhjYW52YXNFbCk7XG4gICAgdGhpcy5zb3VuZCA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlUG9pbnRlckNvcHkoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0dhbWUoKTtcblxuICAgIHZvaWQgdGhpcy5zb3VuZC5wcmVsb2FkKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVQcm9ncmVzcygpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVQcm9ncmVzcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnByb2dyZXNzID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwge1xuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgY29tcGxldGVkUnVuczogMCxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5wcm9ncmVzcy5iZXN0U2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFNjb3JlRWwudGV4dENvbnRlbnQgPSBgSGlnaGVzdCBSZXNvbmFuY2U6ICR7dGhpcy5wcm9ncmVzcy5iZXN0U2NvcmV9YDtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmVFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IHZlcmIgPSB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICdUYXAnIDogJ0NsaWNrJztcbiAgICB0aGlzLm1pcnJvclByb21wdEVsLmlubmVySFRNTCA9IGAke3ZlcmJ9IGVhY2ggbWlycm9yIGhhbGYgdG8gYWxpZ24gdGhlIDxzdHJvbmc+TGl0ZXJhbCBTdXJmYWNlPC9zdHJvbmc+IHdpdGggaXRzIDxzdHJvbmc+RmlndXJhdGl2ZSBSZXNvbHV0aW9uPC9zdHJvbmc+LmA7XG4gICAgdGhpcy5taXJyb3JMZWZ0SGludC50ZXh0Q29udGVudCA9IGAke3ZlcmJ9IHRvIHJlZmxlY3QgXHUyMUJCYDtcbiAgICB0aGlzLm1pcnJvclJpZ2h0SGludC50ZXh0Q29udGVudCA9IGAke3ZlcmJ9IHRvIHJlZmxlY3QgXHUyMUJCYDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydFN0dWRpbygpKTtcbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRTdHVkaW8oKSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR3VpZGUoKSk7XG4gICAgdGhpcy5idG5UaXRsZUd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR3VpZGUoKSk7XG4gICAgdGhpcy5idG5Db21wbGV0ZUd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR3VpZGUoKSk7XG4gICAgdGhpcy5idG5DbG9zZUd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZUd1aWRlKCkpO1xuICAgIHRoaXMuYnRuR3VpZGVPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VHdWlkZSgpKTtcbiAgICB0aGlzLmd1aWRlTW9kYWxFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZ3VpZGVNb2RhbEVsKSB0aGlzLmNsb3NlR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1pcnJvckxlZnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmZsaXBNaXJyb3IoJ2xlZnQnKSk7XG4gICAgdGhpcy5taXJyb3JSaWdodEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZmxpcE1pcnJvcigncmlnaHQnKSk7XG4gICAgdGhpcy5idG5BbGlnbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2hlY2tNaXJyb3JBbGlnbm1lbnQoKSk7XG4gICAgdGhpcy5idG5OZXh0RXhoaWJpdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWR2YW5jZUV4aGliaXQoKSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5wb2ludGVyVHlwZSA9PT0gJ3RvdWNoJyAmJiAhdGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB0cnVlO1xuICAgICAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleURvd24oZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5ndWlkZU1vZGFsRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyB8fCBlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jbG9zZUd1aWRlKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZS5rZXkgPT09ICdnJyB8fCBlLmtleSA9PT0gJ0cnKSB7XG4gICAgICB0aGlzLm9wZW5HdWlkZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc3RhcnRTdHVkaW8oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnN0YXJ0U3R1ZGlvKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnN0ZXAgPT09IDEpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5mbGlwTWlycm9yKCdsZWZ0Jyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5mbGlwTWlycm9yKCdyaWdodCcpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jaGVja01pcnJvckFsaWdubWVudCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAyKSB7XG4gICAgICBjb25zdCBpZHggPSBwYXJzZUludChlLmtleSwgMTApIC0gMTtcbiAgICAgIGlmIChpZHggPj0gMCAmJiBpZHggPCBMSVRFUkFSWV9ERVZJQ0VTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnNlbGVjdERldmljZShMSVRFUkFSWV9ERVZJQ0VTW2lkeF0uaWQpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAzKSB7XG4gICAgICBjb25zdCBpZHggPSBwYXJzZUludChlLmtleSwgMTApIC0gMTtcbiAgICAgIGNvbnN0IGV4aGliaXQgPSB0aGlzLmN1cnJlbnRFeGhpYml0KCk7XG4gICAgICBpZiAoaWR4ID49IDAgJiYgaWR4IDwgZXhoaWJpdC50aGVtZXMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0VGhlbWUoZXhoaWJpdC50aGVtZXNbaWR4XSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnN0ZXAgPT09IDQgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmFkdmFuY2VFeGhpYml0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBjb25zdCBub3cgPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgcHJldiA9IEJvb2xlYW4odGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XSk7XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpZHhdID0gbm93O1xuICAgICAgcmV0dXJuIG5vdyAmJiAhcHJldjtcbiAgICB9O1xuXG4gICAgaWYgKHByZXNzZWQoMCkpIHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0U3R1ZGlvKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RlcCA9PT0gMSkge1xuICAgICAgICB0aGlzLmNoZWNrTWlycm9yQWxpZ25tZW50KCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RlcCA9PT0gNCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VFeGhpYml0KCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc3RlcCA9PT0gMSkge1xuICAgICAgaWYgKHByZXNzZWQoMTQpKSB0aGlzLmZsaXBNaXJyb3IoJ2xlZnQnKTtcbiAgICAgIGlmIChwcmVzc2VkKDE1KSkgdGhpcy5mbGlwTWlycm9yKCdyaWdodCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQuaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tdXRlZCcsIG11dGVkKTtcbiAgICB0aGlzLm11dGVJY29uRWwudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdTI3MTVcdTI2NkEnIDogJ1x1MjY2QSc7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ2ZsaXAnLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB0aGlzLmd1aWRlTW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ2ZsaXAnLCB7IHZvbHVtZTogMC4zNSwgcmF0ZTogMS4xIH0pO1xuICAgIHRoaXMuZ3VpZGVNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50RXhoaWJpdCgpOiBFeGhpYml0RGF0YSB7XG4gICAgcmV0dXJuIEVYSElCSVRTW3RoaXMuZXhoaWJpdEluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRTdHVkaW8oKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheSgnY2hpbWUnLCB7IHZvbHVtZTogMC42NSB9KTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZXhoaWJpdEluZGV4ID0gMDtcbiAgICB0aGlzLnN0ZXAgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucmVzb25hbmNlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvcnJlY3RBY3Rpb25zID0gMDtcbiAgICB0aGlzLnNvbHZlZEV4aGliaXRzLmNsZWFyKCk7XG5cbiAgICB0aGlzLmNhbnZhc0VuZ2luZS5yZXNldEdhbGxlcnkoKTtcbiAgICB0aGlzLmNhbnZhc0VuZ2luZS5hZGRJbmtCbG9vbSgwLjE4LCAwLjcyLCBFWEhJQklUU1swXS5tb29kQ29sb3JzWzBdLCAwLjI4LCAwLjE4KTtcblxuICAgIHRoaXMudGl0bGVTY3JlZW5FbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbXBsZXRlU2NyZWVuRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnBsYXlTdGFnZUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5sb2FkRXhoaWJpdCgwKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkRXhoaWJpdChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5leGhpYml0SW5kZXggPSBpbmRleDtcbiAgICB0aGlzLnN0ZXAgPSAxO1xuICAgIGNvbnN0IGV4ID0gdGhpcy5jdXJyZW50RXhoaWJpdCgpO1xuXG4gICAgLy8gU3RhcnQgbWlycm9ycyBvbiBub24tbWF0Y2hpbmcgaW5kaWNlcyBzbyB0aGUgcGxheWVyIGFjdGl2ZWx5IHJlZmxlY3RzIHRoZW1cbiAgICB0aGlzLmxlZnRJZHggPSAoZXguY29ycmVjdExpdGVyYWxJbmRleCArIDEpICUgZXgubGl0ZXJhbE9wdGlvbnMubGVuZ3RoO1xuICAgIHRoaXMucmlnaHRJZHggPSAoZXguY29ycmVjdEZpZ3VyYXRpdmVJbmRleCArIDEpICUgZXguZmlndXJhdGl2ZU9wdGlvbnMubGVuZ3RoO1xuICAgIHRoaXMubGVmdEZsaXBwaW5nID0gZmFsc2U7XG4gICAgdGhpcy5yaWdodEZsaXBwaW5nID0gZmFsc2U7XG5cbiAgICB0aGlzLmNhbnZhc0VuZ2luZS5zZXRNb29kKGV4Lm1vb2RDb2xvcnNbMF0pO1xuICAgIHRoaXMuZXhoaWJpdFJvbWFuRWwudGV4dENvbnRlbnQgPSBgJHtleC5yb21hbn0gXHUwMEI3ICR7ZXgudGl0bGUudG9VcHBlckNhc2UoKX1gO1xuICAgIHRoaXMudmVyc2VMaW5lRWwudGV4dENvbnRlbnQgPSBleC5saW5lO1xuICAgIHRoaXMudmVyc2VTb3VyY2VFbC50ZXh0Q29udGVudCA9IGV4LnNvdXJjZTtcblxuICAgIHRoaXMubWlycm9yTGVmdEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhbGlnbmVkJywgJ21pc2FsaWduZWQnKTtcbiAgICB0aGlzLm1pcnJvclJpZ2h0QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2FsaWduZWQnLCAnbWlzYWxpZ25lZCcpO1xuXG4gICAgdGhpcy5yZW5kZXJNaXJyb3JUZXh0cygpO1xuICAgIHRoaXMuc2V0U3RlcFZpc2liaWxpdHkoMSk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICdGbGlwIGJvdGggbWlycm9yIGhhbHZlcyB1bnRpbCB0aGUgbGl0ZXJhbCBjb250cmFkaWN0aW9uIG1lZXRzIGl0cyBkZWVwZXIgZmlndXJhdGl2ZSB0cnV0aC4nLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1pcnJvclRleHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGV4ID0gdGhpcy5jdXJyZW50RXhoaWJpdCgpO1xuICAgIHRoaXMubWlycm9yTGVmdFRleHQudGV4dENvbnRlbnQgPSBleC5saXRlcmFsT3B0aW9uc1t0aGlzLmxlZnRJZHhdO1xuICAgIHRoaXMubWlycm9yTGVmdENvdW50LnRleHRDb250ZW50ID0gYCR7dGhpcy5sZWZ0SWR4ICsgMX0gLyAke2V4LmxpdGVyYWxPcHRpb25zLmxlbmd0aH1gO1xuICAgIHRoaXMubWlycm9yUmlnaHRUZXh0LnRleHRDb250ZW50ID0gZXguZmlndXJhdGl2ZU9wdGlvbnNbdGhpcy5yaWdodElkeF07XG4gICAgdGhpcy5taXJyb3JSaWdodENvdW50LnRleHRDb250ZW50ID0gYCR7dGhpcy5yaWdodElkeCArIDF9IC8gJHtleC5maWd1cmF0aXZlT3B0aW9ucy5sZW5ndGh9YDtcbiAgfVxuXG4gIHByaXZhdGUgZmxpcE1pcnJvcihzaWRlOiAnbGVmdCcgfCAncmlnaHQnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGVwICE9PSAxKSByZXR1cm47XG4gICAgY29uc3QgZXggPSB0aGlzLmN1cnJlbnRFeGhpYml0KCk7XG5cbiAgICBpZiAoc2lkZSA9PT0gJ2xlZnQnKSB7XG4gICAgICBpZiAodGhpcy5sZWZ0RmxpcHBpbmcpIHJldHVybjtcbiAgICAgIHRoaXMubGVmdEZsaXBwaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMubWlycm9yTGVmdEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhbGlnbmVkJywgJ21pc2FsaWduZWQnKTtcbiAgICAgIHRoaXMubWlycm9yTGVmdElubmVyLmNsYXNzTGlzdC5hZGQoJ2lzLWZsaXBwaW5nJyk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2ZsaXAnLCB7IHZvbHVtZTogMC42OCwgcmF0ZTogMC45NiB9KTtcblxuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmxlZnRJZHggPSAodGhpcy5sZWZ0SWR4ICsgMSkgJSBleC5saXRlcmFsT3B0aW9ucy5sZW5ndGg7XG4gICAgICAgIHRoaXMucmVuZGVyTWlycm9yVGV4dHMoKTtcbiAgICAgIH0sIDEzMCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIHRoaXMubWlycm9yTGVmdElubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWZsaXBwaW5nJyk7XG4gICAgICAgIHRoaXMubGVmdEZsaXBwaW5nID0gZmFsc2U7XG4gICAgICB9LCAyNzApO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5yaWdodEZsaXBwaW5nKSByZXR1cm47XG4gICAgICB0aGlzLnJpZ2h0RmxpcHBpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5taXJyb3JSaWdodEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdhbGlnbmVkJywgJ21pc2FsaWduZWQnKTtcbiAgICAgIHRoaXMubWlycm9yUmlnaHRJbm5lci5jbGFzc0xpc3QuYWRkKCdpcy1mbGlwcGluZycpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdmbGlwJywgeyB2b2x1bWU6IDAuNjgsIHJhdGU6IDEuMDUgfSk7XG5cbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy5yaWdodElkeCA9ICh0aGlzLnJpZ2h0SWR4ICsgMSkgJSBleC5maWd1cmF0aXZlT3B0aW9ucy5sZW5ndGg7XG4gICAgICAgIHRoaXMucmVuZGVyTWlycm9yVGV4dHMoKTtcbiAgICAgIH0sIDEzMCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIHRoaXMubWlycm9yUmlnaHRJbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdpcy1mbGlwcGluZycpO1xuICAgICAgICB0aGlzLnJpZ2h0RmxpcHBpbmcgPSBmYWxzZTtcbiAgICAgIH0sIDI3MCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pcnJvckFsaWdubWVudCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0ZXAgIT09IDEpIHJldHVybjtcbiAgICBjb25zdCBleCA9IHRoaXMuY3VycmVudEV4aGliaXQoKTtcbiAgICB0aGlzLmF0dGVtcHRzICs9IDE7XG5cbiAgICBjb25zdCBsZWZ0T2sgPSB0aGlzLmxlZnRJZHggPT09IGV4LmNvcnJlY3RMaXRlcmFsSW5kZXg7XG4gICAgY29uc3QgcmlnaHRPayA9IHRoaXMucmlnaHRJZHggPT09IGV4LmNvcnJlY3RGaWd1cmF0aXZlSW5kZXg7XG5cbiAgICB0aGlzLm1pcnJvckxlZnRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWxpZ25lZCcsIGxlZnRPayk7XG4gICAgdGhpcy5taXJyb3JMZWZ0QnRuLmNsYXNzTGlzdC50b2dnbGUoJ21pc2FsaWduZWQnLCAhbGVmdE9rKTtcbiAgICB0aGlzLm1pcnJvclJpZ2h0QnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FsaWduZWQnLCByaWdodE9rKTtcbiAgICB0aGlzLm1pcnJvclJpZ2h0QnRuLmNsYXNzTGlzdC50b2dnbGUoJ21pc2FsaWduZWQnLCAhcmlnaHRPayk7XG5cbiAgICBpZiAobGVmdE9rICYmIHJpZ2h0T2spIHtcbiAgICAgIHRoaXMuY29ycmVjdEFjdGlvbnMgKz0gMTtcbiAgICAgIHRoaXMuYWRkU2NvcmUoMTAwLCA2KTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2hpbWUnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgdGhpcy5jYW52YXNFbmdpbmUudHJpZ2dlclJlc29uYW5jZVNob2NrKGV4Lm1vb2RDb2xvcnNbMF0sIGV4Lm1vb2RDb2xvcnNbMl0sIDAuNSwgMC40OCwgZmFsc2UpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhleC5taXJyb3JGZWVkYmFjaywgJ3N1Y2Nlc3MnKTtcblxuICAgICAgdGhpcy5wdWxzZUZyYW1lKCk7XG4gICAgICB0aGlzLmJ1aWxkQ2xhc3NpZnlTdGVwKCk7XG4gICAgICB0aGlzLnNldFN0ZXBWaXNpYmlsaXR5KDIpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdlcnJvcicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICBpZiAobGVmdE9rICYmICFyaWdodE9rKSB7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgJ0xlZnQgbWlycm9yIGhvbGRzIHRoZSB0cnVlIGxpdGVyYWwgY29udHJhZGljdGlvbiEgS2VlcCBmbGlwcGluZyB0aGUgcmlnaHQgbWlycm9yIGZvciB0aGUgZGVlcGVyIGZpZ3VyYXRpdmUgdHJ1dGguJyxcbiAgICAgICAgICAnd2FybidcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAoIWxlZnRPayAmJiByaWdodE9rKSB7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgJ1JpZ2h0IG1pcnJvciBjYXB0dXJlcyB0aGUgZmlndXJhdGl2ZSByZXNvbHV0aW9uISBGbGlwIHRoZSBsZWZ0IG1pcnJvciB0byBpc29sYXRlIHRoZSBsaXRlcmFsIHN1cmZhY2UuJyxcbiAgICAgICAgICAnd2FybidcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgJ05laXRoZXIgcmVmbGVjdGlvbiBhbGlnbnMgeWV0LiBTZXBhcmF0ZSB3aGF0IHRoZSB3b3JkcyBjbGFpbSBsaXRlcmFsbHkgZnJvbSB3aGF0IHRoZXkgbWVhbiBmaWd1cmF0aXZlbHkuJyxcbiAgICAgICAgICAnd2FybidcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ2xhc3NpZnlTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IGV4ID0gdGhpcy5jdXJyZW50RXhoaWJpdCgpO1xuICAgIHRoaXMuY2xhc3NpZnlSaWJib25FbC5pbm5lckhUTUwgPSBgXG4gICAgICA8c3BhbiBjbGFzcz1cInJpYmJvbi1waWxsXCI+PHN0cm9uZz5MaXRlcmFsOjwvc3Ryb25nPiAke2V4LmxpdGVyYWxPcHRpb25zW2V4LmNvcnJlY3RMaXRlcmFsSW5kZXhdfTwvc3Bhbj5cbiAgICAgIDxzcGFuIGNsYXNzPVwicmliYm9uLWFycm93XCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XHUyMUM0PC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJyaWJib24tcGlsbCB0cnV0aFwiPjxzdHJvbmc+RmlndXJhdGl2ZTo8L3N0cm9uZz4gJHtleC5maWd1cmF0aXZlT3B0aW9uc1tleC5jb3JyZWN0RmlndXJhdGl2ZUluZGV4XX08L3NwYW4+XG4gICAgYDtcblxuICAgIHRoaXMuc3RhbXBHcmlkRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBkZXYgb2YgTElURVJBUllfREVWSUNFUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzdGFtcC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQuZGV2aWNlID0gZGV2LmlkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGFtcC1uYW1lXCI+JHtkZXYubGFiZWx9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInN0YW1wLWhpbnRcIj4ke2Rldi5zaG9ydEhpbnR9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0RGV2aWNlKGRldi5pZCkpO1xuICAgICAgdGhpcy5zdGFtcEdyaWRFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0RGV2aWNlKGRldmljZTogTGl0ZXJhcnlEZXZpY2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0ZXAgIT09IDIpIHJldHVybjtcbiAgICBjb25zdCBleCA9IHRoaXMuY3VycmVudEV4aGliaXQoKTtcbiAgICB0aGlzLmF0dGVtcHRzICs9IDE7XG5cbiAgICBjb25zdCBidG4gPSB0aGlzLnN0YW1wR3JpZEVsLnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KGBbZGF0YS1kZXZpY2U9XCIke2RldmljZX1cIl1gKTtcblxuICAgIGlmIChkZXZpY2UgPT09IGV4LmRldmljZSkge1xuICAgICAgdGhpcy5jb3JyZWN0QWN0aW9ucyArPSAxO1xuICAgICAgdGhpcy5hZGRTY29yZSgxMjAsIDYpO1xuICAgICAgYnRuPy5jbGFzc0xpc3QuYWRkKCdpcy1jb3JyZWN0Jyk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3N0YW1wJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnaW5rJywgeyB2b2x1bWU6IDAuNTUgfSk7XG5cbiAgICAgIC8vIEJsb29tIHN3aXJsaW5nIGluayBzdGFpbiBvbnRvIGdhbGxlcnkgd2FsbFxuICAgICAgY29uc3QgaW5rWCA9IHRoaXMuZXhoaWJpdEluZGV4ICUgMiA9PT0gMCA/IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC4xNCA6IDAuNzIgKyBNYXRoLnJhbmRvbSgpICogMC4xNjtcbiAgICAgIGNvbnN0IGlua1kgPSAwLjIgKyBNYXRoLnJhbmRvbSgpICogMC42O1xuICAgICAgdGhpcy5jYW52YXNFbmdpbmUuYWRkSW5rQmxvb20oaW5rWCwgaW5rWSwgZXgubW9vZENvbG9yc1sxXSwgMC4zLCAwLjIyKTtcblxuICAgICAgdGhpcy5zZXRGZWVkYmFjayhleC5kZXZpY2VFeHBsYW5hdGlvbiwgJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMuYnVpbGRUaGVtZVN0ZXAoKTtcbiAgICAgIHRoaXMuc2V0U3RlcFZpc2liaWxpdHkoMyk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBidG4/LmNsYXNzTGlzdC5hZGQoJ2lzLXdyb25nJyk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2Vycm9yJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2sodGhpcy5nZXREZXZpY2VNaXNzSGludChkZXZpY2UsIGV4LmRldmljZSksICd3YXJuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXREZXZpY2VNaXNzSGludChjaG9zZW46IExpdGVyYXJ5RGV2aWNlLCB0YXJnZXQ6IExpdGVyYXJ5RGV2aWNlKTogc3RyaW5nIHtcbiAgICBpZiAoY2hvc2VuID09PSAnbWV0b255bXknICYmIHRhcmdldCA9PT0gJ3N5bmVjZG9jaGUnKSB7XG4gICAgICByZXR1cm4gJ05vdCBxdWl0ZSBNZXRvbnlteVx1MjAxNGNoZWNrIHdoZXRoZXIgdGhlIHRlcm0gaXMgYSBwaHlzaWNhbCBwYXJ0IG9mIHRoZSB3aG9sZSAoU3luZWNkb2NoZSkgcmF0aGVyIHRoYW4gYW4gZXh0ZXJuYWwgc3ltYm9sLic7XG4gICAgfVxuICAgIGlmIChjaG9zZW4gPT09ICdzeW5lY2RvY2hlJyAmJiB0YXJnZXQgPT09ICdtZXRvbnlteScpIHtcbiAgICAgIHJldHVybiAnTm90IHF1aXRlIFN5bmVjZG9jaGVcdTIwMTR0aGUgZW1ibGVtIGlzIG5vdCBhIHBoeXNpY2FsIHBhcnQgb2YgdGhlIHJ1bGVyXHUyMDE5cyBib2R5LCBidXQgYW4gYXNzb2NpYXRlZCBzeW1ib2wgKE1ldG9ueW15KS4nO1xuICAgIH1cbiAgICBpZiAoY2hvc2VuID09PSAncGFyYWRveCcgJiYgdGFyZ2V0ID09PSAnb3h5bW9yb24nKSB7XG4gICAgICByZXR1cm4gJ1ZlcnkgY2xvc2UhIE5vdGljZSBob3cgdHdvIGRpcmVjdGx5IG9wcG9zaW5nIHdvcmRzIChcdTIwMUNjcnVlbFx1MjAxRCBhbmQgXHUyMDFDa2luZFx1MjAxRCkgZnVzZSB0aWdodGx5IHRvZ2V0aGVyXHUyMDE0bG9vayBmb3IgdGhlIGNvbXByZXNzZWQgcGFpci4nO1xuICAgIH1cbiAgICBpZiAoY2hvc2VuID09PSAnb3h5bW9yb24nICYmIHRhcmdldCA9PT0gJ3BhcmFkb3gnKSB7XG4gICAgICByZXR1cm4gJ0Nsb3NlISBJbnN0ZWFkIG9mIHR3byBhZGphY2VudCBvcHBvc2l0ZSB3b3JkcywgdGhpcyBpcyBhIGNvbXBsZXRlIHNlbGYtY29udHJhZGljdG9yeSBzdGF0ZW1lbnQuJztcbiAgICB9XG4gICAgcmV0dXJuICdFeGFtaW5lIGhvdyB0aGUgaW1hZ2Ugb3BlcmF0ZXNcdTIwMTRjb25zdWx0IHRoZSBMYWIgR3VpZGUgKHRvcCByaWdodCkgZm9yIHF1aWNrIGRpc3RpbmN0aW9ucyBiZXR3ZWVuIGFsbCBmaXZlIGZpZ3VyZXMuJztcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaGVtZVN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3QgZXggPSB0aGlzLmN1cnJlbnRFeGhpYml0KCk7XG4gICAgY29uc3QgZGV2aWNlTWV0YSA9IExJVEVSQVJZX0RFVklDRVMuZmluZCgoZCkgPT4gZC5pZCA9PT0gZXguZGV2aWNlKTtcbiAgICB0aGlzLnRoZW1lUmliYm9uRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPHNwYW4gY2xhc3M9XCJkZXZpY2UtYmFkZ2VcIj4ke2RldmljZU1ldGE/LmxhYmVsID8/IGV4LmRldmljZX08L3NwYW4+XG4gICAgICA8c3BhbiBjbGFzcz1cInJpYmJvbi1ub3RlXCI+JHtleC5kZXZpY2VFeHBsYW5hdGlvbn08L3NwYW4+XG4gICAgYDtcblxuICAgIHRoaXMucGxhcXVlR3JpZEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdGhlbWUgb2YgZXgudGhlbWVzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3BsYXF1ZS1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQudGhlbWVJZCA9IHRoZW1lLmlkO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJwbGFxdWUtdGl0bGVcIj4ke3RoZW1lLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJwbGFxdWUtZGVzY1wiPiR7dGhlbWUuZGVzY3JpcHRpb259PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0VGhlbWUodGhlbWUpKTtcbiAgICAgIHRoaXMucGxhcXVlR3JpZEVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RUaGVtZSh0aGVtZTogVGhlbWVPcHRpb24pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0ZXAgIT09IDMpIHJldHVybjtcbiAgICBjb25zdCBleCA9IHRoaXMuY3VycmVudEV4aGliaXQoKTtcbiAgICB0aGlzLmF0dGVtcHRzICs9IDE7XG5cbiAgICBjb25zdCBidG4gPSB0aGlzLnBsYXF1ZUdyaWRFbC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PihgW2RhdGEtdGhlbWUtaWQ9XCIke3RoZW1lLmlkfVwiXWApO1xuXG4gICAgaWYgKHRoZW1lLmlzQ29ycmVjdCkge1xuICAgICAgdGhpcy5jb3JyZWN0QWN0aW9ucyArPSAxO1xuICAgICAgdGhpcy5hZGRTY29yZSgxNTAsIDUpO1xuICAgICAgdGhpcy5zb2x2ZWRFeGhpYml0cy5hZGQodGhpcy5leGhpYml0SW5kZXgpO1xuICAgICAgYnRuPy5jbGFzc0xpc3QuYWRkKCdpcy1jb3JyZWN0Jyk7XG5cbiAgICAgIC8vIEZ1bGwgUmVzb25hbmNlIFNob2NrICsgRHVhbCBJbmsgQmxlZWQgdHJhbnNmb3JtYXRpb25cbiAgICAgIHRoaXMuc291bmQucGxheSgncmVzb25hbmNlJywgeyB2b2x1bWU6IDAuODIgfSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2luaycsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICB0aGlzLmNhbnZhc0VuZ2luZS50cmlnZ2VyUmVzb25hbmNlU2hvY2soZXgubW9vZENvbG9yc1swXSwgZXgubW9vZENvbG9yc1syXSwgMC41LCAwLjUsIHRydWUpO1xuICAgICAgdGhpcy5jYW52YXNFbmdpbmUuYWRkSW5rQmxvb20oMC4xNiArIHRoaXMuZXhoaWJpdEluZGV4ICogMC4xMywgMC4yNCArICh0aGlzLmV4aGliaXRJbmRleCAlIDIpICogMC40OCwgZXgubW9vZENvbG9yc1swXSwgMC4zNCwgMC4yMik7XG4gICAgICB0aGlzLmNhbnZhc0VuZ2luZS5hZGRJbmtCbG9vbSgwLjg0IC0gdGhpcy5leGhpYml0SW5kZXggKiAwLjExLCAwLjcyIC0gKHRoaXMuZXhoaWJpdEluZGV4ICUgMikgKiAwLjQyLCBleC5tb29kQ29sb3JzWzFdLCAwLjI4LCAwLjE4KTtcblxuICAgICAgY29uc3QgZGV2aWNlTWV0YSA9IExJVEVSQVJZX0RFVklDRVMuZmluZCgoZCkgPT4gZC5pZCA9PT0gZXguZGV2aWNlKTtcbiAgICAgIHRoaXMucmVzb2x2ZWREZXZpY2VFbC50ZXh0Q29udGVudCA9IGRldmljZU1ldGE/LmxhYmVsID8/IGV4LmRldmljZTtcbiAgICAgIHRoaXMucmVzb2x2ZWRUaGVtZUVsLnRleHRDb250ZW50ID0gdGhlbWUudGl0bGU7XG4gICAgICB0aGlzLnJlc29sdmVkTm90ZUVsLnRleHRDb250ZW50ID0gZXguY3VyYXRvck5vdGU7XG4gICAgICB0aGlzLmJ0bk5leHRFeGhpYml0LnRleHRDb250ZW50ID1cbiAgICAgICAgdGhpcy5leGhpYml0SW5kZXggPCBFWEhJQklUUy5sZW5ndGggLSAxID8gJ05leHQgRXhoaWJpdCBcdTIxOTInIDogJ1ZpZXcgQ3VyYXRlZCBHYWxsZXJ5IFx1MjE5Mic7XG5cbiAgICAgIHRoaXMucHVsc2VGcmFtZSgpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayh0aGVtZS5mZWVkYmFjaywgJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMuc2V0U3RlcFZpc2liaWxpdHkoNCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYnRuPy5jbGFzc0xpc3QuYWRkKCdpcy13cm9uZycpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdlcnJvcicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKHRoZW1lLmZlZWRiYWNrLCAnd2FybicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUV4aGliaXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGVwICE9PSA0KSByZXR1cm47XG4gICAgaWYgKHRoaXMuZXhoaWJpdEluZGV4IDwgRVhISUJJVFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdmbGlwJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICB0aGlzLmxvYWRFeGhpYml0KHRoaXMuZXhoaWJpdEluZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmluaXNoRXhoaWJpdGlvbigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoRXhoaWJpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5yZXNvbmFuY2UgPSAxMDA7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIHRoaXMuc291bmQucGxheSgnY29tcGxldGUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICB0aGlzLmNhbnZhc0VuZ2luZS50cmlnZ2VyUmVzb25hbmNlU2hvY2soJyMyYzRhNmInLCAnI2Q0YTMzYicsIDAuNSwgMC41LCB0cnVlKTtcblxuICAgIGNvbnN0IGFjY3VyYWN5ID0gdGhpcy5hdHRlbXB0cyA+IDAgPyBNYXRoLnJvdW5kKCh0aGlzLmNvcnJlY3RBY3Rpb25zIC8gdGhpcy5hdHRlbXB0cykgKiAxMDApIDogMTAwO1xuICAgIGNvbnN0IHJhbmsgPVxuICAgICAgYWNjdXJhY3kgPj0gOTJcbiAgICAgICAgPyAnTWFzdGVyIFBvZXRpYy1Mb2dpYyBDdXJhdG9yJ1xuICAgICAgICA6IGFjY3VyYWN5ID49IDc1XG4gICAgICAgICAgPyAnU2VuaW9yIFZlcnNlIEFyY2hpdmlzdCdcbiAgICAgICAgICA6ICdBcHByZW50aWNlIE1pcnJvciBDdXJhdG9yJztcblxuICAgIHRoaXMuY29tcGxldGVSYW5rRWwudGV4dENvbnRlbnQgPSByYW5rO1xuICAgIHRoaXMuY29tcGxldGVTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuY29tcGxldGVBY2N1cmFjeUVsLnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG5cbiAgICB0aGlzLmdhbGxlcnlSZWNhcEVsLmlubmVySFRNTCA9IEVYSElCSVRTLm1hcCgoZXgpID0+IHtcbiAgICAgIGNvbnN0IGRldiA9IExJVEVSQVJZX0RFVklDRVMuZmluZCgoZCkgPT4gZC5pZCA9PT0gZXguZGV2aWNlKT8ubGFiZWwgPz8gZXguZGV2aWNlO1xuICAgICAgY29uc3QgdGhlbWUgPSBleC50aGVtZXMuZmluZCgodCkgPT4gdC5pc0NvcnJlY3QpPy50aXRsZSA/PyAnJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZWNhcC1wbGF0ZVwiIHN0eWxlPVwiLS1wbGF0ZS1hY2NlbnQ6ICR7ZXgubW9vZENvbG9yc1swXX07XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlY2FwLXRvcFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJyZWNhcC1yb21hblwiPiR7ZXgucm9tYW59PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJyZWNhcC1kZXZpY2VcIj4ke2Rldn08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJyZWNhcC1saW5lXCI+JHtleC5saW5lfTwvcD5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInJlY2FwLXRoZW1lXCI+VGhlbWU6ICR7dGhlbWV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLnBsYXlTdGFnZUVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZVNjcmVlbkVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5wcm9ncmVzcyA9IHtcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5wcm9ncmVzcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgY29tcGxldGVkUnVuczogdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRSdW5zICsgMSxcbiAgICB9O1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCB0aGlzLnByb2dyZXNzKTtcbiAgICB0aGlzLnRpdGxlQmVzdFNjb3JlRWwudGV4dENvbnRlbnQgPSBgSGlnaGVzdCBSZXNvbmFuY2U6ICR7dGhpcy5wcm9ncmVzcy5iZXN0U2NvcmV9YDtcbiAgICB0aGlzLnRpdGxlQmVzdFNjb3JlRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRTY29yZShwb2ludHM6IG51bWJlciwgcmVzb25hbmNlRGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIHRoaXMucmVzb25hbmNlID0gTWF0aC5taW4oMTAwLCB0aGlzLnJlc29uYW5jZSArIHJlc29uYW5jZURlbHRhKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTdGVwVmlzaWJpbGl0eShzdGVwOiBMYWJTdGVwKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwID0gc3RlcDtcbiAgICB0aGlzLnN0ZXBNaXJyb3JFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGVwICE9PSAxKTtcbiAgICB0aGlzLnN0ZXBDbGFzc2lmeUVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0ZXAgIT09IDIpO1xuICAgIHRoaXMuc3RlcFRoZW1lRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RlcCAhPT0gMyk7XG4gICAgdGhpcy5zdGVwUmVzb2x2ZWRFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGVwICE9PSA0KTtcblxuICAgIGZvciAoY29uc3QgY2hpcCBvZiB0aGlzLnN0ZXBDaGlwcykge1xuICAgICAgY29uc3QgY2hpcFN0ZXAgPSBOdW1iZXIoY2hpcC5kYXRhc2V0LnN0ZXApO1xuICAgICAgY2hpcC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1hY3RpdmUnLCBjaGlwU3RlcCA9PT0gc3RlcCk7XG4gICAgICBjaGlwLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWRvbmUnLCBjaGlwU3RlcCA8IHN0ZXAgfHwgc3RlcCA9PT0gNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayhtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICduZXV0cmFsJyB8ICdzdWNjZXNzJyB8ICd3YXJuJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0RWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tCYXJFbC5jbGFzc0xpc3QucmVtb3ZlKCd0b25lLXN1Y2Nlc3MnLCAndG9uZS13YXJuJyk7XG4gICAgaWYgKHRvbmUgPT09ICdzdWNjZXNzJykgdGhpcy5mZWVkYmFja0JhckVsLmNsYXNzTGlzdC5hZGQoJ3RvbmUtc3VjY2VzcycpO1xuICAgIGlmICh0b25lID09PSAnd2FybicpIHRoaXMuZmVlZGJhY2tCYXJFbC5jbGFzc0xpc3QuYWRkKCd0b25lLXdhcm4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVsc2VGcmFtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmV4aGliaXRGcmFtZUVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Jlc29uYW5jZS1wdWxzZScpO1xuICAgIHZvaWQgdGhpcy5leGhpYml0RnJhbWVFbC5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmV4aGliaXRGcmFtZUVsLmNsYXNzTGlzdC5hZGQoJ3Jlc29uYW5jZS1wdWxzZScpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRFeGhpYml0RWwudGV4dENvbnRlbnQgPSBgRXhoaWJpdCAke3RoaXMuZXhoaWJpdEluZGV4ICsgMX0gLyAke0VYSElCSVRTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkU2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFJlc29uYW5jZUZpbGxFbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDQsIHRoaXMucmVzb25hbmNlKX0lYDtcblxuICAgIHRoaXMuaHVkRG90c0VsLmlubmVySFRNTCA9IEVYSElCSVRTLm1hcCgoZXgsIGkpID0+IHtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNvbHZlZEV4aGliaXRzLmhhcyhpKTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGkgPT09IHRoaXMuZXhoaWJpdEluZGV4ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCBjbHMgPSBkb25lID8gJ2RvdCBpcy1kb25lJyA6IGFjdGl2ZSA/ICdkb3QgaXMtYWN0aXZlJyA6ICdkb3QnO1xuICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cIiR7Y2xzfVwiIHRpdGxlPVwiJHtleC5yb21hbn06ICR7ZXgudGl0bGV9XCIgYXJpYS1sYWJlbD1cIiR7ZXgucm9tYW59XCI+PC9zcGFuPmA7XG4gICAgfSkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHJlc29uYW5jZTogdGhpcy5yZXNvbmFuY2UsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGV4aGliaXRJbmRleDogdGhpcy5leGhpYml0SW5kZXgsXG4gICAgICB0b3RhbEV4aGliaXRzOiBFWEhJQklUUy5sZW5ndGgsXG4gICAgICBzdGVwOiB0aGlzLnN0ZXAsXG4gICAgICBhdHRlbXB0czogdGhpcy5hdHRlbXB0cyxcbiAgICAgIGNvcnJlY3RBY3Rpb25zOiB0aGlzLmNvcnJlY3RBY3Rpb25zLFxuICAgICAgbXV0ZWQ6IHRoaXMuc291bmQuaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7IHg6IDAuNSwgeTogMC41IH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5jYW52YXNFbmdpbmUuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYW52YXNFbmdpbmUucmVuZGVyKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgICBpZiAoIXRoaXMubGFzdFRpbWVzdGFtcCkgdGhpcy5sYXN0VGltZXN0YW1wID0gbm93O1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDApKTtcbiAgICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IG5vdztcblxuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgICAgIHRoaXMuY2FudmFzRW5naW5lLnN0ZXAoZHQpO1xuICAgICAgICB0aGlzLmNhbnZhc0VuZ2luZS5yZW5kZXIoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLmNhbnZhc0VuZ2luZS5kaXNwb3NlKCk7XG4gICAgdGhpcy5zb3VuZC5kaXNwb3NlKCk7XG4gIH1cbn1cblxuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgdm9pZCBkb2N1bWVudC5mb250cz8ucmVhZHkudGhlbigoKSA9PiB7XG4gICAgbmV3IFR3aW5NaXJyb3JWZXJzZUxhYigpO1xuICB9KTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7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
