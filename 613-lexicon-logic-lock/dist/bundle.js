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
  var LabAudio = class {
    manager;
    bgmTimer = null;
    bgmRunning = false;
    stepIndex = 0;
    // Calm focused lo-fi/synth pulse progression (D minor 9 -> Bb maj7 -> G min9 -> A7sus4)
    chords = [
      [146.83, 220, 261.63, 329.63],
      // Dm9
      [116.54, 174.61, 220, 293.66],
      // BbMaj7
      [98, 146.83, 174.61, 220],
      // Gm9
      [110, 164.81, 196, 293.66]
      // A7sus4
    ];
    arpNotes = [
      293.66,
      329.63,
      349.23,
      440,
      349.23,
      329.63,
      293.66,
      261.63
    ];
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.55,
        muteStorageKey: "lexicon_logic_lock_muted",
        defaultSfxMinGapMs: 35
      });
    }
    unlock() {
      this.manager.unlock();
      if (!this.bgmRunning) {
        this.startBgm();
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      const next = this.manager.toggleMute();
      if (!next && !this.bgmRunning) {
        this.unlock();
      }
      return next;
    }
    startBgm() {
      if (this.bgmRunning) return;
      const ctx = this.manager.context;
      const bgmGain = this.manager.bgmGain;
      if (!ctx || !bgmGain) return;
      this.bgmRunning = true;
      const scheduleStep = () => {
        if (!this.bgmRunning || !this.manager.context || !this.manager.bgmGain) return;
        const c = this.manager.context;
        const dest = this.manager.bgmGain;
        if (c.state !== "running" || this.manager.isMuted()) return;
        const now = c.currentTime;
        const beat = this.stepIndex % 16;
        const chordIdx = Math.floor(this.stepIndex % 64 / 16);
        const chord = this.chords[chordIdx];
        if (beat === 0) {
          chord.forEach((freq, i) => {
            const osc = c.createOscillator();
            const filter = c.createBiquadFilter();
            const env = c.createGain();
            osc.type = i === 0 ? "triangle" : "sine";
            osc.frequency.setValueAtTime(freq, now);
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(620, now);
            env.gain.setValueAtTime(1e-4, now);
            env.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.065, now + 0.35);
            env.gain.exponentialRampToValueAtTime(8e-4, now + 3.4);
            osc.connect(filter);
            filter.connect(env);
            env.connect(dest);
            osc.start(now);
            osc.stop(now + 3.5);
          });
        }
        if (beat % 2 === 0) {
          const note = this.arpNotes[(this.stepIndex >> 1) % this.arpNotes.length];
          const osc = c.createOscillator();
          const filter = c.createBiquadFilter();
          const env = c.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(note * 0.5, now);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(900, now);
          filter.frequency.exponentialRampToValueAtTime(280, now + 0.25);
          const peak = beat % 4 === 0 ? 0.055 : 0.032;
          env.gain.setValueAtTime(1e-4, now);
          env.gain.linearRampToValueAtTime(peak, now + 0.015);
          env.gain.exponentialRampToValueAtTime(8e-4, now + 0.28);
          osc.connect(filter);
          filter.connect(env);
          env.connect(dest);
          osc.start(now);
          osc.stop(now + 0.3);
        }
        if (beat === 4 || beat === 12) {
          this.triggerSoftNoise(c, dest, now, 0.025, 1600, 0.045);
        }
        this.stepIndex++;
      };
      scheduleStep();
      this.bgmTimer = window.setInterval(scheduleStep, 230);
    }
    stopBgm() {
      this.bgmRunning = false;
      if (this.bgmTimer !== null) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
    triggerSoftNoise(ctx, dest, now, gainPeak, freq, dur) {
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.setValueAtTime(1.8, now);
      const env = ctx.createGain();
      env.gain.setValueAtTime(gainPeak, now);
      env.gain.exponentialRampToValueAtTime(5e-4, now + dur);
      noise.connect(filter);
      filter.connect(env);
      env.connect(dest);
      noise.start(now);
    }
    withSfx(fn) {
      if (this.manager.isMuted()) return;
      if (!this.manager.context) {
        this.manager.unlock();
      }
      const ctx = this.manager.context;
      const dest = this.manager.sfxGain;
      if (!ctx || !dest) return;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      fn(ctx, dest, ctx.currentTime);
    }
    playClueLock() {
      this.withSfx((ctx, dest, now) => {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.045);
          env.gain.setValueAtTime(1e-4, now + idx * 0.045);
          env.gain.linearRampToValueAtTime(0.18, now + idx * 0.045 + 0.015);
          env.gain.exponentialRampToValueAtTime(8e-4, now + idx * 0.045 + 0.28);
          osc.connect(env);
          env.connect(dest);
          osc.start(now + idx * 0.045);
          osc.stop(now + idx * 0.045 + 0.3);
        });
        const sweep = ctx.createOscillator();
        const sEnv = ctx.createGain();
        sweep.type = "triangle";
        sweep.frequency.setValueAtTime(320, now + 0.06);
        sweep.frequency.exponentialRampToValueAtTime(1180, now + 0.24);
        sEnv.gain.setValueAtTime(1e-4, now + 0.06);
        sEnv.gain.linearRampToValueAtTime(0.09, now + 0.1);
        sEnv.gain.exponentialRampToValueAtTime(8e-4, now + 0.26);
        sweep.connect(sEnv);
        sEnv.connect(dest);
        sweep.start(now + 0.06);
        sweep.stop(now + 0.28);
      });
    }
    playDirectionLock() {
      this.withSfx((ctx, dest, now) => {
        [440, 659.25].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.055);
          env.gain.setValueAtTime(1e-4, now + i * 0.055);
          env.gain.linearRampToValueAtTime(0.17, now + i * 0.055 + 0.012);
          env.gain.exponentialRampToValueAtTime(8e-4, now + i * 0.055 + 0.22);
          osc.connect(env);
          env.connect(dest);
          osc.start(now + i * 0.055);
          osc.stop(now + i * 0.055 + 0.24);
        });
      });
    }
    playTrapEliminate() {
      this.withSfx((ctx, dest, now) => {
        this.triggerSoftNoise(ctx, dest, now, 0.14, 2400, 0.07);
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.11);
        env.gain.setValueAtTime(0.11, now);
        env.gain.exponentialRampToValueAtTime(8e-4, now + 0.12);
        osc.connect(env);
        env.connect(dest);
        osc.start(now);
        osc.stop(now + 0.13);
      });
    }
    playPrecisionLock() {
      this.withSfx((ctx, dest, now) => {
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = idx === 3 ? "triangle" : "sine";
          const t = now + idx * 0.05;
          osc.frequency.setValueAtTime(freq, t);
          env.gain.setValueAtTime(1e-4, t);
          env.gain.linearRampToValueAtTime(0.19, t + 0.02);
          env.gain.exponentialRampToValueAtTime(8e-4, t + 0.55);
          osc.connect(env);
          env.connect(dest);
          osc.start(t);
          osc.stop(t + 0.58);
        });
      });
    }
    playMagnifierPulse() {
      this.withSfx((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.18);
        env.gain.setValueAtTime(1e-4, now);
        env.gain.linearRampToValueAtTime(0.13, now + 0.025);
        env.gain.exponentialRampToValueAtTime(8e-4, now + 0.28);
        osc.connect(env);
        env.connect(dest);
        osc.start(now);
        osc.stop(now + 0.3);
      });
    }
    playErrorNudge() {
      this.withSfx((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.linearRampToValueAtTime(155, now + 0.14);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(650, now);
        env.gain.setValueAtTime(0.13, now);
        env.gain.exponentialRampToValueAtTime(8e-4, now + 0.16);
        osc.connect(filter);
        filter.connect(env);
        env.connect(dest);
        osc.start(now);
        osc.stop(now + 0.18);
      });
    }
    playClockTick(urgent) {
      this.withSfx((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(urgent ? 940 : 620, now);
        env.gain.setValueAtTime(urgent ? 0.09 : 0.04, now);
        env.gain.exponentialRampToValueAtTime(8e-4, now + 0.045);
        osc.connect(env);
        env.connect(dest);
        osc.start(now);
        osc.stop(now + 0.05);
      });
    }
    playTimeoutBuzz() {
      this.withSfx((ctx, dest, now) => {
        [180, 142].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = "sawtooth";
          const t = now + i * 0.14;
          osc.frequency.setValueAtTime(freq, t);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(520, t);
          env.gain.setValueAtTime(0.16, t);
          env.gain.exponentialRampToValueAtTime(8e-4, t + 0.22);
          osc.connect(filter);
          filter.connect(env);
          env.connect(dest);
          osc.start(t);
          osc.stop(t + 0.24);
        });
      });
    }
    dispose() {
      this.stopBgm();
      this.manager.dispose();
    }
  };

  // src/canvasFx.ts
  var LabCanvasFx = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    ambientNodes = [];
    particles = [];
    rings = [];
    labels = [];
    arrow = null;
    urgencyLevel = 0;
    // 0..1 for low-time border glow
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.resize();
      this.seedAmbientNodes();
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
    }
    seedAmbientNodes() {
      this.ambientNodes = [];
      const count = 26;
      for (let i = 0; i < count; i++) {
        this.ambientNodes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 14,
          vy: (Math.random() - 0.5) * 14,
          radius: 1.2 + Math.random() * 1.8,
          alpha: 0.14 + Math.random() * 0.24
        });
      }
    }
    setUrgency(level) {
      this.urgencyLevel = Math.max(0, Math.min(1, level));
    }
    setLogicArrow(fromEl, toEl, direction, animate = false) {
      if (!fromEl || !toEl) {
        this.arrow = null;
        return;
      }
      const r1 = fromEl.getBoundingClientRect();
      const r2 = toEl.getBoundingClientRect();
      if (r1.width === 0 || r2.width === 0) return;
      const color = direction === "positive" ? "#10B981" : direction === "negative" ? "#F59E0B" : direction === "neutral" ? "#38BDF8" : "#22D3EE";
      const prevProgress = this.arrow && !animate ? this.arrow.progress : 0;
      this.arrow = {
        fromX: r1.left + r1.width * 0.5,
        fromY: r1.top + 2,
        toX: r2.left + r2.width * 0.5,
        toY: r2.top + 2,
        color,
        progress: animate ? 0 : Math.max(prevProgress, 1)
      };
    }
    clearLogicArrow() {
      this.arrow = null;
    }
    spawnMagnifierPulse(x, y, color = "#22D3EE") {
      for (let i = 0; i < 3; i++) {
        this.rings.push({
          x,
          y,
          radius: 8 + i * 6,
          maxRadius: 68 + i * 22,
          life: 0,
          maxLife: 0.75 + i * 0.16,
          color
        });
      }
    }
    spawnScoreBurst(x, y, labelText, color = "#10B981") {
      this.rings.push({
        x,
        y,
        radius: 10,
        maxRadius: 110,
        life: 0,
        maxLife: 0.65,
        color
      });
      const palette = [color, "#34D399", "#22D3EE", "#A7F3D0"];
      for (let i = 0; i < 28; i++) {
        const angle = Math.PI * 2 * i / 28 + (Math.random() - 0.5) * 0.25;
        const speed = 70 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.4,
          size: 2.2 + Math.random() * 3.2,
          color: palette[i % palette.length]
        });
      }
      if (labelText) {
        this.labels.push({
          x,
          y: y - 10,
          vy: -52,
          text: labelText,
          color,
          life: 0,
          maxLife: 1.15
        });
      }
    }
    spawnStrikeSparks(x, y) {
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 45 + Math.random() * 110;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.2,
          size: 1.8 + Math.random() * 2,
          color: i % 2 === 0 ? "#F59E0B" : "#94A3B8"
        });
      }
    }
    update(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += clamped;
      for (const node of this.ambientNodes) {
        node.x += node.vx * clamped;
        node.y += node.vy * clamped;
        if (node.x < -10) node.x = this.width + 10;
        if (node.x > this.width + 10) node.x = -10;
        if (node.y < -10) node.y = this.height + 10;
        if (node.y > this.height + 10) node.y = -10;
      }
      if (this.arrow && this.arrow.progress < 1) {
        this.arrow.progress = Math.min(1, this.arrow.progress + clamped * 2.8);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clamped;
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 90 * clamped;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += clamped;
        if (r.life >= r.maxLife) {
          this.rings.splice(i, 1);
        }
      }
      for (let i = this.labels.length - 1; i >= 0; i--) {
        const l = this.labels[i];
        l.life += clamped;
        l.y += l.vy * clamped;
        if (l.life >= l.maxLife) {
          this.labels.splice(i, 1);
        }
      }
    }
    renderBackground() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      const bg = ctx.createRadialGradient(
        this.width * 0.35,
        this.height * 0.25,
        40,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.85
      );
      bg.addColorStop(0, "#111A2E");
      bg.addColorStop(0.55, "#0B101B");
      bg.addColorStop(1, "#070B13");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.width, this.height);
      const gridStep = 44;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = this.elapsed * 4 % gridStep; x < this.width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = this.elapsed * 2 % gridStep; y < this.height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
      for (let i = 0; i < this.ambientNodes.length; i++) {
        const a = this.ambientNodes[i];
        ctx.fillStyle = `rgba(34, 211, 238, ${a.alpha})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fill();
        for (let j = i + 1; j < this.ambientNodes.length; j++) {
          const b = this.ambientNodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 19e3) {
            const alpha = (1 - distSq / 19e3) * 0.08;
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      if (this.urgencyLevel > 0) {
        const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 9);
        const edgeAlpha = this.urgencyLevel * 0.24 * pulse;
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.5,
          Math.min(this.width, this.height) * 0.34,
          this.width * 0.5,
          this.height * 0.5,
          Math.max(this.width, this.height) * 0.65
        );
        grad.addColorStop(0, "rgba(239, 68, 68, 0)");
        grad.addColorStop(1, `rgba(239, 68, 68, ${edgeAlpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }
    renderOverlay(overlayCtx) {
      overlayCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      overlayCtx.clearRect(0, 0, this.width, this.height);
      if (this.arrow) {
        this.drawLogicArrow(overlayCtx, this.arrow);
      }
      for (const r of this.rings) {
        const t = r.life / r.maxLife;
        const radius = r.radius + (r.maxRadius - r.radius) * (1 - Math.pow(1 - t, 2));
        const alpha = (1 - t) * 0.85;
        overlayCtx.save();
        overlayCtx.strokeStyle = r.color;
        overlayCtx.globalAlpha = alpha;
        overlayCtx.lineWidth = 2.5 * (1 - t * 0.5);
        overlayCtx.shadowColor = r.color;
        overlayCtx.shadowBlur = 12;
        overlayCtx.beginPath();
        overlayCtx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        overlayCtx.stroke();
        overlayCtx.restore();
      }
      for (const p of this.particles) {
        const t = p.life / p.maxLife;
        overlayCtx.save();
        overlayCtx.globalAlpha = 1 - t;
        overlayCtx.fillStyle = p.color;
        overlayCtx.shadowColor = p.color;
        overlayCtx.shadowBlur = 8;
        overlayCtx.beginPath();
        overlayCtx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
        overlayCtx.fill();
        overlayCtx.restore();
      }
      for (const l of this.labels) {
        const t = l.life / l.maxLife;
        overlayCtx.save();
        overlayCtx.globalAlpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
        overlayCtx.font = '700 18px "SpaceMono", monospace';
        overlayCtx.textAlign = "center";
        overlayCtx.fillStyle = l.color;
        overlayCtx.shadowColor = "rgba(0, 0, 0, 0.85)";
        overlayCtx.shadowBlur = 6;
        overlayCtx.fillText(l.text, l.x, l.y);
        overlayCtx.restore();
      }
    }
    drawLogicArrow(ctx, arrow) {
      const { fromX, fromY, toX, toY, color, progress } = arrow;
      const dx = toX - fromX;
      const dy = toY - fromY;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) return;
      const midX = (fromX + toX) * 0.5;
      const lift = Math.min(72, Math.max(28, dist * 0.22));
      const ctrlX = midX;
      const ctrlY = Math.min(fromY, toY) - lift;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.lineCap = "round";
      const steps = 32;
      const maxStep = Math.max(1, Math.floor(steps * progress));
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      for (let i = 0; i <= maxStep; i++) {
        const t = i / steps;
        const omt = 1 - t;
        const x = omt * omt * fromX + 2 * omt * t * ctrlX + t * t * toX;
        const y = omt * omt * fromY + 2 * omt * t * ctrlY + t * t * toY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(fromX, fromY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (progress >= 0.95) {
        const pulseT = this.elapsed * 0.85 % 1;
        const omt = 1 - pulseT;
        const px = omt * omt * fromX + 2 * omt * pulseT * ctrlX + pulseT * pulseT * toX;
        const py = omt * omt * fromY + 2 * omt * pulseT * ctrlY + pulseT * pulseT * toY;
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      const endT = maxStep / steps;
      const endOmt = 1 - endT;
      const tipX = endOmt * endOmt * fromX + 2 * endOmt * endT * ctrlX + endT * endT * toX;
      const tipY = endOmt * endOmt * fromY + 2 * endOmt * endT * ctrlY + endT * endT * toY;
      const tanX = 2 * endOmt * (ctrlX - fromX) + 2 * endT * (toX - ctrlX);
      const tanY = 2 * endOmt * (ctrlY - fromY) + 2 * endT * (toY - ctrlY);
      const angle = Math.atan2(tanY, tanX);
      const headLen = 11;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - headLen * Math.cos(angle - 0.45), tipY - headLen * Math.sin(angle - 0.45));
      ctx.lineTo(tipX - headLen * Math.cos(angle + 0.45), tipY - headLen * Math.sin(angle + 0.45));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  };

  // src/passages.ts
  var PASSAGES = [
    {
      id: "astro-exoplanet",
      domain: "Astrophysics",
      title: "Atmospheric Biosignatures",
      difficulty: "Standard",
      segments: [
        {
          type: "text",
          text: "Early spectroscopic models predicted that rocky exoplanets orbiting red dwarfs would lose their atmospheres rapidly under intense stellar flares. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Recent infrared observations",
          isTargetClue: false,
          distractorHint: "This names the evidence source, not the logical hinge governing the blank."
        },
        {
          type: "text",
          text: ", "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "yet",
          isTargetClue: true
        },
        {
          type: "text",
          text: " reveal dense carbon-dioxide envelopes persisting on several temperate worlds. Rather than confirming total atmospheric stripping, these measurements "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " the assumption that M-dwarf systems are uniformly sterile. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "Consequently",
          isTargetClue: false,
          distractorHint: "This connects the final sentence to the outcome, not the contrast before the blank."
        },
        {
          type: "text",
          text: ", mission planners have begun recalibrating telescope priorities toward nearby red-dwarf targets."
        }
      ],
      clueExplanation: '"yet" pivots from predicted atmospheric loss to persistent envelopes, opposing the old sterile assumption.',
      direction: "negative",
      directionReason: "Contrast (-): the new measurements oppose or challenge the earlier assumption.",
      choices: [
        {
          id: "a",
          word: "corroborate",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: 'Means "confirm or support," which reverses the contrast signaled by "yet" and "Rather than."'
        },
        {
          id: "b",
          word: "undermine",
          partOfSpeech: "v.",
          isCorrect: true,
          reason: 'Precise collocation: evidence "undermines an assumption" by weakening its foundation.'
        },
        {
          id: "c",
          word: "fabricate",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Collocation Trap",
          reason: 'Means "invent deceitfully"\u2014measurements cannot "fabricate" an existing assumption.'
        },
        {
          id: "d",
          word: "exacerbate",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Nuance Mismatch",
          reason: 'Means "make a problem worse," not weaken or challenge an intellectual assumption.'
        }
      ],
      precisionExplanation: '"Undermine" pairs idiomatically with "assumption" and matches the contrast set up by "yet."'
    },
    {
      id: "marine-kelp",
      domain: "Marine Ecology",
      title: "Trophic Cascades in Kelp Forests",
      difficulty: "Standard",
      segments: [
        {
          type: "text",
          text: "When sea otters were reintroduced to coastal estuaries, ecologists tracked urchin populations across thirty rocky reefs. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Over five seasons",
          isTargetClue: false,
          distractorHint: "This gives timeframe context, not the logical relationship to the blank."
        },
        {
          type: "text",
          text: ", otter predation cut grazing pressure by nearly eighty percent. "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "Unsurprisingly",
          isTargetClue: true
        },
        {
          type: "text",
          text: ", the giant kelp canopy\u2014long reduced to barren stubble\u2014began to "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " across the sheltered coves. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "In turn",
          isTargetClue: false,
          distractorHint: "This follows the blank to describe secondary effects on juvenile fish."
        },
        {
          type: "text",
          text: ", juvenile rockfish returned in dense schools to the restored underwater shelter."
        }
      ],
      clueExplanation: '"Unsurprisingly" signals a direct, expected positive outcome of sharply reduced grazing pressure.',
      direction: "positive",
      directionReason: "Support (+): removing kelp-eating urchins naturally allows the kelp canopy to recover and thrive.",
      choices: [
        {
          id: "a",
          word: "stagnate",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: "Signals a halt in growth, contradicting the expected recovery after grazing drops."
        },
        {
          id: "b",
          word: "proliferate",
          partOfSpeech: "v.",
          isCorrect: true,
          reason: 'Precise ecological fit: "proliferate" captures rapid biological regrowth across the coves.'
        },
        {
          id: "c",
          word: "dwindle",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: 'Means "shrink gradually," the exact opposite of a restored underwater shelter.'
        },
        {
          id: "d",
          word: "persuade",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Collocation Trap",
          reason: "Requires an intentional agent convincing someone\u2014cannot describe kelp growth."
        }
      ],
      precisionExplanation: '"Proliferate" precisely conveys rapid, expected biological recovery signaled by "Unsurprisingly."'
    },
    {
      id: "art-fresco",
      domain: "Art History",
      title: "Pigment Analysis of Renaissance Frescoes",
      difficulty: "Honors",
      segments: [
        {
          type: "text",
          text: "For decades, art historians debated whether the chapel ceiling had been painted by a single master or divided among workshop apprentices. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Microscopic binder assays",
          isTargetClue: false,
          distractorHint: "This identifies the test method rather than the logical signal phrase."
        },
        {
          type: "text",
          text: " recently uncovered four distinct mineral recipes across adjacent plaster sections. "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "Bolstered by",
          isTargetClue: true
        },
        {
          type: "text",
          text: " newly translated guild ledgers listing five paid assistants, these chemical findings "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " the collaborative-workshop hypothesis. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "Still",
          isTargetClue: false,
          distractorHint: "This introduces a closing caveat after the blank has already been resolved."
        },
        {
          type: "text",
          text: ", curators emphasize that the master likely drafted every compositional cartoon himself."
        }
      ],
      clueExplanation: '"Bolstered by" indicates converging evidence reinforcing the same conclusion.',
      direction: "positive",
      directionReason: "Support (+): both chemical assays and guild ledgers reinforce the collaborative hypothesis.",
      choices: [
        {
          id: "a",
          word: "substantiate",
          partOfSpeech: "v.",
          isCorrect: true,
          reason: 'Exact academic collocation: converging empirical evidence "substantiates a hypothesis."'
        },
        {
          id: "b",
          word: "circumvent",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Nuance Mismatch",
          reason: 'Means "bypass or evade," which does not match reinforcing a scholarly claim.'
        },
        {
          id: "c",
          word: "embellish",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Off-Register",
          reason: "Implies decorating or exaggerating a story, undermining scientific objectivity."
        },
        {
          id: "d",
          word: "repudiate",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: 'Means "reject completely," reversing the reinforcing logic of "Bolstered by."'
        }
      ],
      precisionExplanation: '"Substantiate" locks cleanly with "hypothesis" to show strong empirical support.'
    },
    {
      id: "econ-nudge",
      domain: "Behavioral Economics",
      title: "Default Options & Retirement Savings",
      difficulty: "Honors",
      segments: [
        {
          type: "text",
          text: "Policy analysts initially assumed that offering employees twenty customizable pension funds would boost participation through greater freedom of choice. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Paradoxically",
          isTargetClue: true
        },
        {
          type: "text",
          text: ", enrollment rates fell sharply whenever the menu expanded beyond four straightforward options. "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "Survey interviews",
          isTargetClue: false,
          distractorHint: "This names the follow-up method, not the contrast clue governing the outcome."
        },
        {
          type: "text",
          text: " revealed that the abundance of near-identical plans tended to "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " prospective savers rather than empower them. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "As a result",
          isTargetClue: false,
          distractorHint: "This points to the policy redesign that followed, not the core contrast."
        },
        {
          type: "text",
          text: ", firms that adopted automatic enrollment saw participation climb above ninety percent."
        }
      ],
      clueExplanation: '"Paradoxically" signals an unexpected reversal: more choice harmed rather than empowered savers.',
      direction: "negative",
      directionReason: "Contrast (-): instead of empowering savers, excess options overwhelmed or deterred them.",
      choices: [
        {
          id: "a",
          word: "galvanize",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: 'Means "spur into energetic action," which contradicts falling enrollment rates.'
        },
        {
          id: "b",
          word: "daunt",
          partOfSpeech: "v.",
          isCorrect: true,
          reason: 'Exact nuance: "daunt" means intimidate or overwhelm into inaction, contrasting with "empower."'
        },
        {
          id: "c",
          word: "appease",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Collocation Trap",
          reason: 'Means "pacify someone who is angry," which does not fit decision-overload in savers.'
        },
        {
          id: "d",
          word: "vindicate",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Nuance Mismatch",
          reason: 'Means "clear of blame or prove right," unrelated to discouraging enrollment.'
        }
      ],
      precisionExplanation: '"Daunt" contrasts crisply with "empower" to capture choice paralysis.'
    },
    {
      id: "climate-cores",
      domain: "Paleoclimatology",
      title: "Antarctic Ice-Core Precision",
      difficulty: "Honors",
      segments: [
        {
          type: "text",
          text: "Trapped air bubbles inside deep Antarctic ice cores preserve direct samples of prehistoric atmospheres spanning eight hundred millennia. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Because snow compacts slowly",
          isTargetClue: false,
          distractorHint: "This gives the physical mechanism, whereas the blank hinges on the qualifying connector."
        },
        {
          type: "text",
          text: ", gases can diffuse through upper firn layers for centuries before sealing shut. "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "Accordingly, researchers treat",
          isTargetClue: true
        },
        {
          type: "text",
          text: " single-decade spikes with "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " precision, neither dismissing the signal outright nor claiming exact year-by-year dating. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "By cross-referencing",
          isTargetClue: false,
          distractorHint: "This introduces a separate calibration technique in the closing sentence."
        },
        {
          type: "text",
          text: " volcanic ash horizons, labs narrow those uncertainty windows without overstating resolution."
        }
      ],
      clueExplanation: '"Accordingly, researchers treat" pairs with "neither dismissing... nor claiming exact" to demand a balanced, qualified term.',
      direction: "neutral",
      directionReason: "Nuance (=): the blank sits between two extremes\u2014neither dismissive nor overconfident.",
      choices: [
        {
          id: "a",
          word: "calibrated",
          partOfSpeech: "adj.",
          isCorrect: true,
          reason: 'Balanced, measured nuance: "calibrated precision" respects uncertainty without rejecting the data.'
        },
        {
          id: "b",
          word: "unequivocal",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Too Extreme",
          reason: 'Claims absolute certainty, violating "nor claiming exact year-by-year dating."'
        },
        {
          id: "c",
          word: "negligent",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: "Implies carelessness, contradicting the rigorous cross-referencing described."
        },
        {
          id: "d",
          word: "capricious",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Collocation Trap",
          reason: 'Means "unpredictably whimsical," which never collocates with scientific precision.'
        }
      ],
      precisionExplanation: '"Calibrated" captures measured scientific nuance between dismissal and overclaiming.'
    },
    {
      id: "lit-diaries",
      domain: "Literary Criticism",
      title: "Ephemeral Pamphlets of the 1790s",
      difficulty: "Standard",
      segments: [
        {
          type: "text",
          text: "Nineteenth-century anthologists prized bound novels and formal essays while overlooking cheap four-page broadsheets sold at city docks. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Far from being",
          isTargetClue: true
        },
        {
          type: "text",
          text: " merely "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " curiosities discarded within a week, these pamphlets shaped parliamentary debates for decades. "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "Archival marginalia",
          isTargetClue: false,
          distractorHint: "This provides supporting evidence in sentence 3, not the direct contrast framing the blank."
        },
        {
          type: "text",
          text: " show readers copying passages into personal notebooks and mailing them across provinces. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "Today",
          isTargetClue: false,
          distractorHint: "A temporal shift introducing the concluding sentence."
        },
        {
          type: "text",
          text: ", digital repositories preserve thousands of these once-marginalized political tracts."
        }
      ],
      clueExplanation: '"Far from being" sets up a contrast between being short-lived ("discarded within a week") and lasting for decades.',
      direction: "negative",
      directionReason: 'Contrast (-): the blank must describe the dismissed, short-lived status ("discarded within a week") that the author rejects.',
      choices: [
        {
          id: "a",
          word: "ephemeral",
          partOfSpeech: "adj.",
          isCorrect: true,
          reason: 'Exact precision: "ephemeral" means short-lived, echoing "discarded within a week."'
        },
        {
          id: "b",
          word: "ubiquitous",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Nuance Mismatch",
          reason: 'Means "present everywhere," which does not match "discarded within a week."'
        },
        {
          id: "c",
          word: "clandestine",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Off-Context",
          reason: 'Means "kept secret," whereas broadsheets were sold openly at city docks.'
        },
        {
          id: "d",
          word: "perennial",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: 'Means "enduring year after year," which matches decades of influence rather than the rejected label.'
        }
      ],
      precisionExplanation: '"Ephemeral" matches "discarded within a week" inside the "Far from being" contrast frame.'
    },
    {
      id: "arch-passive",
      domain: "Urban Architecture",
      title: "Passive Thermal Courtyards",
      difficulty: "Master",
      segments: [
        {
          type: "text",
          text: "Glass-curtain skyscrapers in arid cities rely heavily on mechanical chillers that strain municipal power grids during summer heatwaves. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Conversely",
          isTargetClue: true
        },
        {
          type: "text",
          text: ", vernacular adobe courtyards pair thick thermal-mass walls with shaded water basins to "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " midday heat without a single kilowatt of electricity. "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "Thermal imaging",
          isTargetClue: false,
          distractorHint: "This names the measurement tool in sentence 3, not the pivot word."
        },
        {
          type: "text",
          text: " confirms indoor temperatures staying twelve degrees cooler than surrounding asphalt streets. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "Inspired by this efficiency",
          isTargetClue: false,
          distractorHint: "Connects the finding to modern civic codes in the final sentence."
        },
        {
          type: "text",
          text: ", contemporary transit hubs increasingly integrate recessed wind-catchers into steel frames."
        }
      ],
      clueExplanation: '"Conversely" contrasts grid-straining chillers with passive architecture that reduces midday heat naturally.',
      direction: "negative",
      directionReason: "Contrast (-): passive courtyards lessen or soften intense midday heat without mechanical cooling.",
      choices: [
        {
          id: "a",
          word: "ameliorate",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Collocation Trap",
          reason: 'Usually pairs with social conditions or problems, less idiomatic for physical thermal load than "mitigate."'
        },
        {
          id: "b",
          word: "mitigate",
          partOfSpeech: "v.",
          isCorrect: true,
          reason: 'Exact technical collocation: architecture "mitigates midday heat" by reducing its severity.'
        },
        {
          id: "c",
          word: "amplify",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: 'Means "increase intensity," contradicting the twelve-degree cooling effect.'
        },
        {
          id: "d",
          word: "conscript",
          partOfSpeech: "v.",
          isCorrect: false,
          trapType: "Off-Register",
          reason: 'Means "enlist compulsorily," completely unrelated to thermal engineering.'
        }
      ],
      precisionExplanation: '"Mitigate" is the gold-standard SAT/ACT verb for reducing environmental stress or heat.'
    },
    {
      id: "neuro-sleep",
      domain: "Neurobiology",
      title: "Synaptic Pruning During Deep Sleep",
      difficulty: "Master",
      segments: [
        {
          type: "text",
          text: "During waking hours, learning new motor skills strengthens thousands of cortical synapses simultaneously, consuming substantial metabolic energy. "
        },
        {
          type: "clue",
          clueId: "c1",
          text: "Rather than",
          isTargetClue: false,
          distractorHint: "Check the exact modifier framing the nuanced role of slow-wave sleep in sentence 2."
        },
        {
          type: "text",
          text: " erasing all daytime gains, slow-wave sleep plays a "
        },
        {
          type: "clue",
          clueId: "c2",
          text: "delicately selective",
          isTargetClue: true
        },
        {
          type: "text",
          text: " role, trimming weak background connections so vital pathways remain "
        },
        {
          type: "blank"
        },
        {
          type: "text",
          text: " without overloading neural circuits. "
        },
        {
          type: "clue",
          clueId: "c3",
          text: "In rodent imaging studies",
          isTargetClue: false,
          distractorHint: "Introduces experimental evidence after the blank."
        },
        {
          type: "text",
          text: ", dendritic spines tied to practiced tasks stayed intact while noisy neighbors shrank by twenty percent."
        }
      ],
      clueExplanation: '"delicately selective" signals a balanced, nuanced preservation of essential pathways alongside pruning.',
      direction: "neutral",
      directionReason: "Nuance (=): sleep neither erases everything nor keeps everything\u2014vital pathways stay distinct and functional.",
      choices: [
        {
          id: "a",
          word: "salient",
          partOfSpeech: "adj.",
          isCorrect: true,
          reason: 'Exact neurobiology nuance: "salient" means prominent and distinct against pruned background noise.'
        },
        {
          id: "b",
          word: "obsolete",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: 'Means "outdated or discarded," contradicting "stayed intact."'
        },
        {
          id: "c",
          word: "superfluous",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Wrong Polarity",
          reason: "Describes the noisy background connections being trimmed, not the vital pathways."
        },
        {
          id: "d",
          word: "boisterous",
          partOfSpeech: "adj.",
          isCorrect: false,
          trapType: "Off-Register",
          reason: 'Means "rowdy and noisy"\u2014wrong register for cortical neural pathways.'
        }
      ],
      precisionExplanation: '"Salient" precisely conveys how vital neural pathways stand out cleanly after selective pruning.'
    }
  ];

  // src/main.ts
  var PACE_SECONDS = {
    calm: 65,
    standard: 50,
    blitz: 35
  };
  var DEFAULT_SAVED = {
    highScore: 0,
    sessionsCompleted: 0,
    bestAccuracy: 0
  };
  var LexiconLogicLockGame = class {
    audio;
    fx;
    fxCanvas;
    fxCtx;
    // Game state
    screen = "title";
    paceMode = "standard";
    deck = [];
    roundIndex = 0;
    step = "clue";
    score = 0;
    confidence = 70;
    streak = 0;
    maxStreak = 0;
    timeLeft = 50;
    maxTime = 50;
    paused = false;
    saved = { ...DEFAULT_SAVED };
    // Per-round tracking
    roundMistakes = 0;
    eliminatedIds = /* @__PURE__ */ new Set();
    revealedReasons = /* @__PURE__ */ new Map();
    lockedClueId = null;
    chosenDirection = null;
    lockedChoiceId = null;
    step1IdleTime = 0;
    autoPulseTriggered = false;
    lastTickSecond = -1;
    records = [];
    // DOM references
    hudBar = document.getElementById("hud-bar");
    screenTitle = document.getElementById("screen-title");
    screenPlay = document.getElementById("screen-play");
    screenSummary = document.getElementById("screen-summary");
    hudRound = document.getElementById("hud-round");
    hudConfidencePct = document.getElementById("hud-confidence-pct");
    hudBoostBadge = document.getElementById("hud-boost-badge");
    confidenceFill = document.getElementById("confidence-fill");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudTimer = document.getElementById("hud-timer");
    clockPill = document.getElementById("clock-pill");
    btnMute = document.getElementById("btn-mute");
    muteIcon = document.getElementById("mute-icon");
    stepPills = [
      document.getElementById("step-pill-1"),
      document.getElementById("step-pill-2"),
      document.getElementById("step-pill-3")
    ];
    passageDomain = document.getElementById("passage-domain");
    passageDifficulty = document.getElementById("passage-difficulty");
    passageTitle = document.getElementById("passage-title");
    passageBody = document.getElementById("passage-body");
    btnMagnifier = document.getElementById("btn-magnifier");
    feedbackBar = document.getElementById("feedback-bar");
    feedbackBadge = document.getElementById("feedback-badge");
    feedbackText = document.getElementById("feedback-text");
    btnNext = document.getElementById("btn-next");
    directionPanel = document.getElementById("direction-panel");
    dirStatus = document.getElementById("dir-status");
    dirButtons = Array.from(document.querySelectorAll(".dir-btn"));
    vocabPanel = document.getElementById("vocab-panel");
    vocabStatus = document.getElementById("vocab-status");
    vocabGrid = document.getElementById("vocab-grid");
    titleRecords = document.getElementById("title-records");
    recHighScore = document.getElementById("rec-high-score");
    recBestAcc = document.getElementById("rec-best-acc");
    sumScore = document.getElementById("sum-score");
    sumAccuracy = document.getElementById("sum-accuracy");
    sumPace = document.getElementById("sum-pace");
    sumStreak = document.getElementById("sum-streak");
    sumNewBest = document.getElementById("sum-new-best");
    summaryLog = document.getElementById("summary-log");
    rafId = 0;
    lastTimestamp = 0;
    constructor() {
      const bgCanvas = document.getElementById("bg-canvas");
      this.fxCanvas = document.getElementById("fx-canvas");
      const fxCtx = this.fxCanvas.getContext("2d");
      if (!fxCtx) throw new Error("Could not initialize overlay FX canvas context");
      this.fxCtx = fxCtx;
      this.audio = new LabAudio();
      this.fx = new LabCanvasFx(bgCanvas);
      this.syncOverlayCanvasSize();
      this.bindEvents();
      this.hydrateSavedStats();
      this.registerWindowHandle();
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateSavedStats() {
      const raw = await loadState("lexicon_logic_stats", DEFAULT_SAVED);
      this.saved = {
        highScore: Number.isFinite(raw?.highScore) ? raw.highScore : 0,
        sessionsCompleted: Number.isFinite(raw?.sessionsCompleted) ? raw.sessionsCompleted : 0,
        bestAccuracy: Number.isFinite(raw?.bestAccuracy) ? raw.bestAccuracy : 0
      };
      this.updateTitleRecords();
      this.updateMuteButton();
    }
    updateTitleRecords() {
      if (this.saved.highScore > 0) {
        this.titleRecords.classList.remove("hidden");
        this.recHighScore.textContent = String(this.saved.highScore);
        this.recBestAcc.textContent = `${this.saved.bestAccuracy}%`;
      }
    }
    syncOverlayCanvasSize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      this.fxCanvas.width = Math.floor(w * dpr);
      this.fxCanvas.height = Math.floor(h * dpr);
      this.fxCanvas.style.width = `${w}px`;
      this.fxCanvas.style.height = `${h}px`;
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.fx.resize();
        this.syncOverlayCanvasSize();
        this.refreshLogicArrow(false);
      });
      this.passageBody.addEventListener("scroll", () => {
        this.refreshLogicArrow(false);
      });
      document.getElementById("app")?.addEventListener("scroll", () => {
        this.refreshLogicArrow(false);
      });
      document.querySelectorAll(".pace-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          const mode = btn.dataset.pace;
          if (mode && PACE_SECONDS[mode]) {
            this.paceMode = mode;
            document.querySelectorAll(".pace-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
          }
        });
      });
      document.getElementById("btn-start")?.addEventListener("click", () => {
        this.audio.unlock();
        this.startSession(this.paceMode);
      });
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        this.audio.unlock();
        this.startSession(this.paceMode);
      });
      document.getElementById("btn-back-title")?.addEventListener("click", () => {
        this.audio.unlock();
        this.showTitle();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.btnMagnifier.addEventListener("click", () => {
        this.audio.unlock();
        this.triggerMagnifierPulse(true);
      });
      this.dirButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          const dir = btn.dataset.dir;
          if (dir) this.handleDirectionChoice(dir, btn);
        });
      });
      this.btnNext.addEventListener("click", () => {
        this.audio.unlock();
        this.advanceRound();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlock();
          this.startSession(this.paceMode);
          return;
        }
        if (this.screen !== "playing") return;
        if (this.step === "clue" && (e.key === "m" || e.key === "M")) {
          this.audio.unlock();
          this.triggerMagnifierPulse(true);
        } else if (this.step === "direction") {
          if (e.key === "1" || e.key === "+") {
            this.handleDirectionChoice("positive", this.dirButtons[0]);
          } else if (e.key === "2" || e.key === "-") {
            this.handleDirectionChoice("negative", this.dirButtons[1]);
          } else if (e.key === "3" || e.key === "=") {
            this.handleDirectionChoice("neutral", this.dirButtons[2]);
          }
        } else if ((this.step === "resolved" || this.step === "timeout") && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceRound();
        }
      });
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMute.classList.toggle("muted", muted);
      this.muteIcon.textContent = muted ? "MUTED" : "SFX ON";
    }
    showTitle() {
      this.screen = "title";
      this.fx.clearLogicArrow();
      this.fx.setUrgency(0);
      this.hudBar.classList.add("hidden");
      this.screenPlay.classList.add("hidden");
      this.screenSummary.classList.add("hidden");
      this.screenTitle.classList.remove("hidden");
      this.updateTitleRecords();
    }
    startSession(mode = this.paceMode) {
      this.paceMode = mode;
      this.maxTime = PACE_SECONDS[mode];
      this.deck = [...PASSAGES];
      this.roundIndex = 0;
      this.score = 0;
      this.confidence = 70;
      this.streak = 0;
      this.maxStreak = 0;
      this.records = [];
      this.paused = false;
      this.screen = "playing";
      this.screenTitle.classList.add("hidden");
      this.screenSummary.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.screenPlay.classList.remove("hidden");
      this.loadRound(0);
    }
    currentPassage() {
      return this.deck[Math.min(this.roundIndex, this.deck.length - 1)];
    }
    loadRound(index) {
      this.roundIndex = index;
      const item = this.currentPassage();
      this.step = "clue";
      this.timeLeft = this.maxTime;
      this.lastTickSecond = Math.ceil(this.timeLeft);
      this.roundMistakes = 0;
      this.eliminatedIds.clear();
      this.revealedReasons.clear();
      this.lockedClueId = null;
      this.chosenDirection = null;
      this.lockedChoiceId = null;
      this.step1IdleTime = 0;
      this.autoPulseTriggered = false;
      this.fx.clearLogicArrow();
      this.fx.setUrgency(0);
      this.passageDomain.textContent = item.domain;
      this.passageDifficulty.textContent = item.difficulty;
      this.passageTitle.textContent = item.title;
      this.btnMagnifier.disabled = false;
      this.btnNext.classList.add("hidden");
      this.renderPassage(item);
      this.resetDirectionPanel();
      this.renderVocabPanel(item);
      this.updateStepUI();
      this.setFeedback(
        "info",
        "STEP 1",
        "Click the exact contrast or support clue in the passage that controls the blank."
      );
      this.updateHud();
    }
    renderPassage(item) {
      this.passageBody.innerHTML = "";
      for (const seg of item.segments) {
        if (seg.type === "text" && seg.text) {
          this.passageBody.appendChild(document.createTextNode(seg.text));
        } else if (seg.type === "clue" && seg.clueId && seg.text) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "clue-token";
          btn.dataset.clueId = seg.clueId;
          btn.textContent = seg.text;
          btn.addEventListener("click", () => {
            this.audio.unlock();
            this.handleClueClick(seg.clueId, Boolean(seg.isTargetClue), seg.distractorHint, btn);
          });
          this.passageBody.appendChild(btn);
        } else if (seg.type === "blank") {
          const span = document.createElement("span");
          span.id = "target-blank";
          span.className = "blank-slot";
          span.textContent = "[ _____ ]";
          this.passageBody.appendChild(span);
        }
      }
    }
    handleClueClick(clueId, isTarget, distractorHint, el) {
      if (this.step !== "clue") return;
      if (isTarget) {
        this.lockedClueId = clueId;
        this.step = "direction";
        this.btnMagnifier.disabled = true;
        this.passageBody.querySelectorAll(".clue-token").forEach((tok) => {
          tok.classList.remove("pulsing", "wrong-clue");
          if (tok.dataset.clueId === clueId) {
            tok.classList.add("locked-clue");
          } else {
            tok.classList.add("inactive");
          }
        });
        this.audio.playClueLock();
        this.adjustConfidence(4, "+4%");
        this.score += 100;
        this.refreshLogicArrow(true);
        const rect = el.getBoundingClientRect();
        this.fx.spawnMagnifierPulse(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#10B981");
        const item = this.currentPassage();
        this.setFeedback("success", "CLUE LOCKED", `${item.clueExplanation} Now predict the blank's direction.`);
        this.unlockDirectionPanel();
        this.updateStepUI();
        this.updateHud();
      } else {
        this.roundMistakes++;
        this.audio.playErrorNudge();
        this.adjustConfidence(-4);
        el.classList.remove("wrong-clue");
        void el.offsetWidth;
        el.classList.add("wrong-clue");
        this.setFeedback(
          "warn",
          "CHECK SIGNAL",
          distractorHint || "Not the primary logical hinge for the blank\u2014scan for a contrast or support connector."
        );
        this.updateHud();
      }
    }
    triggerMagnifierPulse(userInitiated) {
      if (this.step !== "clue") return;
      const item = this.currentPassage();
      const targetSeg = item.segments.find((s) => s.type === "clue" && s.isTargetClue);
      if (!targetSeg?.clueId) return;
      const targetEl = this.passageBody.querySelector(`[data-clue-id="${targetSeg.clueId}"]`);
      if (!targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      this.fx.spawnMagnifierPulse(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#22D3EE");
      targetEl.classList.add("pulsing");
      window.setTimeout(() => targetEl.classList.remove("pulsing"), 2200);
      if (userInitiated) {
        this.audio.playMagnifierPulse();
        this.setFeedback("info", "MAGNIFIER PULSE", "Signal connector highlighted\u2014click it to anchor the logic arrow.");
      }
    }
    resetDirectionPanel() {
      this.directionPanel.classList.add("locked");
      this.directionPanel.classList.remove("active-step");
      this.dirStatus.textContent = "LOCKED \xB7 STEP 1";
      this.dirStatus.className = "lock-tag";
      this.dirButtons.forEach((btn) => {
        btn.disabled = true;
        btn.classList.remove("selected-correct", "selected-wrong");
      });
    }
    unlockDirectionPanel() {
      this.directionPanel.classList.remove("locked");
      this.directionPanel.classList.add("active-step");
      this.dirStatus.textContent = "ACTIVE \xB7 PREDICT";
      this.dirStatus.className = "lock-tag unlocked";
      this.dirButtons.forEach((btn) => {
        btn.disabled = false;
      });
    }
    handleDirectionChoice(dir, btn) {
      if (this.step !== "direction") return;
      const item = this.currentPassage();
      if (dir === item.direction) {
        this.chosenDirection = dir;
        this.step = "vocab";
        btn.classList.add("selected-correct");
        this.dirButtons.forEach((b) => b.disabled = true);
        this.directionPanel.classList.remove("active-step");
        this.dirStatus.textContent = "LOCKED IN";
        this.dirStatus.className = "lock-tag done";
        this.audio.playDirectionLock();
        this.adjustConfidence(4, "+4%");
        this.score += 100;
        this.refreshLogicArrow(false);
        this.unlockVocabPanel();
        this.setFeedback("success", "POLARITY LOCKED", `${item.directionReason} Eliminate nuance traps or lock the precision word.`);
        this.updateStepUI();
        this.updateHud();
      } else {
        this.roundMistakes++;
        this.audio.playErrorNudge();
        this.adjustConfidence(-5);
        btn.classList.remove("selected-wrong");
        void btn.offsetWidth;
        btn.classList.add("selected-wrong");
        this.setFeedback(
          "warn",
          "RECHECK LOGIC",
          "Re-read the locked signal clue\u2014does it reinforce (+), reverse (\u2212), or qualify (=) the idea?"
        );
        this.updateHud();
      }
    }
    renderVocabPanel(item) {
      this.vocabPanel.classList.add("locked");
      this.vocabPanel.classList.remove("active-step");
      this.vocabStatus.textContent = "LOCKED \xB7 STEP 2";
      this.vocabStatus.className = "lock-tag";
      this.vocabGrid.innerHTML = "";
      for (const choice of item.choices) {
        const card = document.createElement("div");
        card.className = "vocab-card";
        card.dataset.choiceId = choice.id;
        const mainRow = document.createElement("div");
        mainRow.className = "vocab-card-main";
        const wordBtn = document.createElement("button");
        wordBtn.type = "button";
        wordBtn.className = "vocab-lock-area";
        wordBtn.disabled = true;
        wordBtn.innerHTML = `<span class="vocab-word">${choice.word}</span><span class="vocab-pos">${choice.partOfSpeech}</span>`;
        wordBtn.addEventListener("click", () => {
          this.audio.unlock();
          this.handleLockChoice(choice, card);
        });
        const actions = document.createElement("div");
        actions.className = "vocab-actions";
        const elimBtn = document.createElement("button");
        elimBtn.type = "button";
        elimBtn.className = "elim-btn";
        elimBtn.textContent = "\u2715";
        elimBtn.title = "Eliminate Trap";
        elimBtn.disabled = true;
        elimBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.audio.unlock();
          this.handleEliminateChoice(choice, card);
        });
        const lockBtn = document.createElement("button");
        lockBtn.type = "button";
        lockBtn.className = "lock-choice-btn";
        lockBtn.textContent = "Lock";
        lockBtn.disabled = true;
        lockBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.audio.unlock();
          this.handleLockChoice(choice, card);
        });
        card.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          if (this.step === "vocab" && !this.eliminatedIds.has(choice.id)) {
            this.audio.unlock();
            this.handleEliminateChoice(choice, card);
          }
        });
        actions.appendChild(elimBtn);
        actions.appendChild(lockBtn);
        mainRow.appendChild(wordBtn);
        mainRow.appendChild(actions);
        card.appendChild(mainRow);
        const reasonEl = document.createElement("div");
        reasonEl.className = "vocab-reason hidden";
        card.appendChild(reasonEl);
        this.vocabGrid.appendChild(card);
      }
    }
    unlockVocabPanel() {
      this.vocabPanel.classList.remove("locked");
      this.vocabPanel.classList.add("active-step");
      this.vocabStatus.textContent = "ACTIVE \xB7 ELIMINATE OR LOCK";
      this.vocabStatus.className = "lock-tag unlocked";
      this.vocabGrid.querySelectorAll("button").forEach((b) => {
        b.disabled = false;
      });
    }
    handleEliminateChoice(choice, card) {
      if (this.step !== "vocab" || this.eliminatedIds.has(choice.id)) return;
      if (!choice.isCorrect) {
        this.eliminatedIds.add(choice.id);
        this.score += 50;
        this.audio.playTrapEliminate();
        card.classList.add("eliminated");
        card.querySelectorAll("button").forEach((b) => b.disabled = true);
        this.showChoiceReason(card, choice);
        const rect = card.getBoundingClientRect();
        this.fx.spawnStrikeSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
        const remaining = this.currentPassage().choices.filter((c) => !this.eliminatedIds.has(c.id));
        if (remaining.length === 1 && remaining[0].isCorrect) {
          const finalCard = this.vocabGrid.querySelector(`[data-choice-id="${remaining[0].id}"]`);
          if (finalCard) {
            this.completePrecisionLock(remaining[0], finalCard);
            return;
          }
        } else {
          this.setFeedback(
            "info",
            "TRAP ELIMINATED",
            `Struck "${choice.word}" (+50). ${remaining.length} options remain.`
          );
        }
        this.updateHud();
      } else {
        this.roundMistakes++;
        this.audio.playErrorNudge();
        this.adjustConfidence(-5);
        card.classList.remove("shield-deflect");
        void card.offsetWidth;
        card.classList.add("shield-deflect");
        this.setFeedback(
          "warn",
          "LOCK SHIELD",
          `Hold on\u2014"${choice.word}" actually aligns with the passage logic! Check the other traps first.`
        );
        this.updateHud();
      }
    }
    handleLockChoice(choice, card) {
      if (this.step !== "vocab" || this.eliminatedIds.has(choice.id)) return;
      if (choice.isCorrect) {
        this.completePrecisionLock(choice, card);
      } else {
        this.roundMistakes++;
        this.eliminatedIds.add(choice.id);
        this.audio.playErrorNudge();
        this.adjustConfidence(-8);
        card.classList.add("eliminated", "shield-deflect");
        card.querySelectorAll("button").forEach((b) => b.disabled = true);
        this.showChoiceReason(card, choice);
        this.setFeedback(
          "warn",
          choice.trapType ? choice.trapType.toUpperCase() : "NUANCE TRAP",
          `"${choice.word}" fails precision lock: ${choice.reason}`
        );
        this.updateHud();
      }
    }
    showChoiceReason(card, choice) {
      const reasonEl = card.querySelector(".vocab-reason");
      if (!reasonEl) return;
      reasonEl.classList.remove("hidden");
      if (choice.isCorrect) {
        reasonEl.innerHTML = `<span class="trap-tag" style="background:rgba(16,185,129,0.25);color:#6EE7B7;">PRECISION LOCK</span>${choice.reason}`;
      } else {
        reasonEl.innerHTML = `<span class="trap-tag">${choice.trapType || "TRAP"}</span>${choice.reason}`;
      }
    }
    completePrecisionLock(choice, card) {
      this.step = "resolved";
      this.lockedChoiceId = choice.id;
      this.fx.setUrgency(0);
      this.streak++;
      this.maxStreak = Math.max(this.maxStreak, this.streak);
      const multiplier = Math.min(4, 1 + Math.floor(this.streak / 2));
      const speedBonus = Math.round(this.timeLeft * 6);
      const cleanBonus = this.roundMistakes === 0 ? 150 : 0;
      const roundPoints = (300 + speedBonus + cleanBonus) * multiplier;
      this.score += roundPoints;
      this.audio.playPrecisionLock();
      const confBoost = this.roundMistakes === 0 ? 12 : 7;
      this.adjustConfidence(confBoost, `+${confBoost}%`);
      const blankEl = document.getElementById("target-blank");
      if (blankEl) {
        blankEl.textContent = choice.word;
        blankEl.classList.add("filled");
        const br = blankEl.getBoundingClientRect();
        this.fx.spawnScoreBurst(br.left + br.width * 0.5, br.top + br.height * 0.5, `+${roundPoints} PTS`, "#10B981");
      }
      card.classList.add("locked-win");
      this.showChoiceReason(card, choice);
      this.vocabGrid.querySelectorAll("button").forEach((b) => b.disabled = true);
      this.vocabPanel.classList.remove("active-step");
      this.vocabStatus.textContent = "PRECISION LOCKED";
      this.vocabStatus.className = "lock-tag done";
      const cardRect = card.getBoundingClientRect();
      this.fx.spawnScoreBurst(cardRect.left + cardRect.width * 0.5, cardRect.top + cardRect.height * 0.5, void 0, "#34D399");
      const item = this.currentPassage();
      this.records.push({
        passageId: item.id,
        title: item.title,
        domain: item.domain,
        solved: true,
        timedOut: false,
        timeUsed: Math.max(1, this.maxTime - this.timeLeft),
        mistakes: this.roundMistakes,
        eliminatedCount: this.eliminatedIds.size,
        pointsEarned: roundPoints,
        correctWord: choice.word
      });
      this.setFeedback("success", "PRECISION LOCKED", item.precisionExplanation);
      this.btnNext.textContent = this.roundIndex >= this.deck.length - 1 ? "View Report \u2192" : "Next Passage \u2192";
      this.btnNext.classList.remove("hidden");
      this.updateStepUI();
      this.updateHud();
      this.refreshLogicArrow(false);
    }
    handleTimeout() {
      if (this.step === "resolved" || this.step === "timeout") return;
      this.step = "timeout";
      this.timeLeft = 0;
      this.streak = 0;
      this.fx.setUrgency(0);
      this.audio.playTimeoutBuzz();
      this.adjustConfidence(-15);
      const item = this.currentPassage();
      const correctChoice = item.choices.find((c) => c.isCorrect);
      this.btnMagnifier.disabled = true;
      this.dirButtons.forEach((b) => b.disabled = true);
      this.vocabPanel.classList.remove("locked", "active-step");
      this.vocabStatus.textContent = "TIME EXPIRED \xB7 LOCKED";
      this.vocabStatus.className = "lock-tag";
      const targetSeg = item.segments.find((s) => s.type === "clue" && s.isTargetClue);
      if (targetSeg?.clueId) {
        this.lockedClueId = targetSeg.clueId;
        this.passageBody.querySelectorAll(".clue-token").forEach((tok) => {
          if (tok.dataset.clueId === targetSeg.clueId) {
            tok.classList.add("locked-clue");
          } else {
            tok.classList.add("inactive");
          }
        });
      }
      const blankEl = document.getElementById("target-blank");
      if (blankEl) {
        blankEl.textContent = correctChoice.word;
        blankEl.classList.add("missed");
      }
      const cards = Array.from(this.vocabGrid.querySelectorAll(".vocab-card"));
      const uneliminated = cards.filter((c) => !c.classList.contains("eliminated"));
      for (let i = uneliminated.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [uneliminated[i], uneliminated[j]] = [uneliminated[j], uneliminated[i]];
      }
      uneliminated.forEach((card) => {
        this.vocabGrid.appendChild(card);
        card.classList.add("scrambled");
        card.querySelectorAll("button").forEach((b) => b.disabled = true);
        const ch = item.choices.find((c) => c.id === card.dataset.choiceId);
        if (ch && ch.isCorrect) {
          this.showChoiceReason(card, ch);
        }
      });
      this.records.push({
        passageId: item.id,
        title: item.title,
        domain: item.domain,
        solved: false,
        timedOut: true,
        timeUsed: this.maxTime,
        mistakes: this.roundMistakes,
        eliminatedCount: this.eliminatedIds.size,
        pointsEarned: 0,
        correctWord: correctChoice.word
      });
      this.setFeedback(
        "danger",
        "CLOCK EXPIRED",
        `Options locked & scrambled. Precision answer: "${correctChoice.word}" \u2014 ${item.precisionExplanation}`
      );
      this.btnNext.textContent = this.roundIndex >= this.deck.length - 1 ? "View Report \u2192" : "Next Passage \u2192";
      this.btnNext.classList.remove("hidden");
      this.updateStepUI();
      this.updateHud();
      this.refreshLogicArrow(true);
    }
    advanceRound() {
      if (this.roundIndex + 1 < this.deck.length) {
        this.loadRound(this.roundIndex + 1);
      } else {
        this.finishSession();
      }
    }
    finishSession() {
      this.screen = "gameover";
      this.fx.clearLogicArrow();
      this.fx.setUrgency(0);
      this.hudBar.classList.add("hidden");
      this.screenPlay.classList.add("hidden");
      this.screenSummary.classList.remove("hidden");
      const total = Math.max(1, this.records.length);
      const solvedCount = this.records.filter((r) => r.solved).length;
      const accuracy = Math.round(solvedCount / total * 100);
      const avgPace = this.records.reduce((acc, r) => acc + r.timeUsed, 0) / total;
      this.sumScore.textContent = String(this.score);
      this.sumAccuracy.textContent = `${accuracy}%`;
      this.sumPace.textContent = `${avgPace.toFixed(1)}s`;
      this.sumStreak.textContent = String(this.maxStreak);
      const isNewBest = this.score > this.saved.highScore && this.score > 0;
      this.sumNewBest.classList.toggle("hidden", !isNewBest);
      this.saved = {
        highScore: Math.max(this.saved.highScore, this.score),
        sessionsCompleted: this.saved.sessionsCompleted + 1,
        bestAccuracy: Math.max(this.saved.bestAccuracy, accuracy)
      };
      void saveState("lexicon_logic_stats", this.saved);
      this.summaryLog.innerHTML = "";
      this.records.forEach((rec, idx) => {
        const row = document.createElement("div");
        row.className = `log-row ${rec.solved ? "win" : "miss"}`;
        row.innerHTML = `
        <span><strong>#${idx + 1}</strong> ${rec.title}</span>
        <span>
          <span class="log-word">${rec.correctWord}</span>
          \xB7 ${rec.timedOut ? "TIMEOUT" : `${rec.timeUsed.toFixed(1)}s`}
        </span>
      `;
        this.summaryLog.appendChild(row);
      });
    }
    adjustConfidence(delta, boostLabel) {
      this.confidence = Math.max(10, Math.min(100, this.confidence + delta));
      if (delta > 0) {
        this.confidenceFill.classList.remove("surge");
        void this.confidenceFill.offsetWidth;
        this.confidenceFill.classList.add("surge");
        window.setTimeout(() => this.confidenceFill.classList.remove("surge"), 500);
        if (boostLabel) {
          this.hudBoostBadge.textContent = boostLabel;
          this.hudBoostBadge.classList.remove("hidden");
          this.hudBoostBadge.style.animation = "none";
          void this.hudBoostBadge.offsetWidth;
          this.hudBoostBadge.style.animation = "";
        }
      }
    }
    setFeedback(tone, badge, text) {
      this.feedbackBar.className = `feedback-bar ${tone}`;
      this.feedbackBadge.textContent = badge;
      this.feedbackText.textContent = text;
    }
    updateStepUI() {
      const activeIdx = this.step === "clue" ? 0 : this.step === "direction" ? 1 : this.step === "vocab" ? 2 : 3;
      this.stepPills.forEach((pill, idx) => {
        pill.classList.remove("active", "done");
        if (idx < activeIdx) pill.classList.add("done");
        else if (idx === activeIdx) pill.classList.add("active");
      });
    }
    updateHud() {
      this.hudRound.textContent = `PASSAGE ${this.roundIndex + 1} / ${this.deck.length}`;
      this.hudConfidencePct.textContent = `${this.confidence}%`;
      this.confidenceFill.style.width = `${this.confidence}%`;
      this.hudScore.textContent = String(this.score);
      const mult = Math.min(4, 1 + Math.floor(this.streak / 2));
      this.hudStreak.textContent = `\xD7${mult}`;
      const secs = Math.max(0, Math.ceil(this.timeLeft));
      const mm = String(Math.floor(secs / 60)).padStart(2, "0");
      const ss = String(secs % 60).padStart(2, "0");
      this.hudTimer.textContent = `${mm}:${ss}`;
      this.clockPill.classList.remove("warning", "danger");
      if (this.step !== "resolved" && this.step !== "timeout") {
        if (secs <= 8) this.clockPill.classList.add("danger");
        else if (secs <= 16) this.clockPill.classList.add("warning");
      }
    }
    refreshLogicArrow(animate) {
      if (!this.lockedClueId || this.screen !== "playing") {
        this.fx.clearLogicArrow();
        return;
      }
      const fromEl = this.passageBody.querySelector(`[data-clue-id="${this.lockedClueId}"]`);
      const toEl = document.getElementById("target-blank");
      this.fx.setLogicArrow(fromEl, toEl, this.chosenDirection, animate);
    }
    stepSimulation(dt) {
      this.fx.update(dt);
      if (this.screen === "playing" && !this.paused) {
        const isClockActive = this.step === "clue" || this.step === "direction" || this.step === "vocab";
        if (isClockActive) {
          this.timeLeft = Math.max(0, this.timeLeft - dt);
          const secs = Math.ceil(this.timeLeft);
          if (secs <= 10 && secs > 0) {
            this.fx.setUrgency((10 - this.timeLeft) / 10);
            if (secs !== this.lastTickSecond) {
              this.lastTickSecond = secs;
              this.audio.playClockTick(secs <= 5);
            }
          } else {
            this.fx.setUrgency(0);
            this.lastTickSecond = secs;
          }
          if (this.step === "clue") {
            this.step1IdleTime += dt;
            if (!this.autoPulseTriggered && this.step1IdleTime >= 12) {
              this.autoPulseTriggered = true;
              this.triggerMagnifierPulse(false);
            }
          }
          this.updateHud();
          if (this.timeLeft <= 0) {
            this.handleTimeout();
          }
        }
      }
    }
    loop = (timestamp) => {
      const dt = Math.min(0.1, Math.max(0, (timestamp - this.lastTimestamp) / 1e3));
      this.lastTimestamp = timestamp;
      this.stepSimulation(dt);
      this.fx.renderBackground();
      this.fx.renderOverlay(this.fxCtx);
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.saved.highScore,
        lives: Math.max(1, Math.round(this.confidence / 20)),
        confidence: this.confidence,
        streak: this.streak,
        maxStreak: this.maxStreak,
        round: this.roundIndex + 1,
        totalRounds: this.deck.length || PASSAGES.length,
        step: this.step,
        paceMode: this.paceMode,
        timeLeft: Number(this.timeLeft.toFixed(2)),
        maxTime: this.maxTime,
        muted: this.audio.isMuted(),
        paused: this.paused,
        player: {
          confidence: this.confidence,
          streak: this.streak,
          solved: this.records.filter((r) => r.solved).length,
          total: this.records.length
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
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
          self.fx.renderBackground();
          self.fx.renderOverlay(self.fxCtx);
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startSession(mode) {
          self.startSession(mode);
        }
      };
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new LexiconLogicLockGame();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot());
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2FudmFzRngudHMiLCAiLi4vc3JjL3Bhc3NhZ2VzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbVRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21SdW5uaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgc3RlcEluZGV4ID0gMDtcblxuICAvLyBDYWxtIGZvY3VzZWQgbG8tZmkvc3ludGggcHVsc2UgcHJvZ3Jlc3Npb24gKEQgbWlub3IgOSAtPiBCYiBtYWo3IC0+IEcgbWluOSAtPiBBN3N1czQpXG4gIHByaXZhdGUgcmVhZG9ubHkgY2hvcmRzOiBudW1iZXJbXVtdID0gW1xuICAgIFsxNDYuODMsIDIyMC4wLCAyNjEuNjMsIDMyOS42M10sIC8vIERtOVxuICAgIFsxMTYuNTQsIDE3NC42MSwgMjIwLjAsIDI5My42Nl0sIC8vIEJiTWFqN1xuICAgIFs5OC4wLCAxNDYuODMsIDE3NC42MSwgMjIwLjBdLCAgIC8vIEdtOVxuICAgIFsxMTAuMCwgMTY0LjgxLCAxOTYuMCwgMjkzLjY2XSwgIC8vIEE3c3VzNFxuICBdO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgYXJwTm90ZXM6IG51bWJlcltdID0gW1xuICAgIDI5My42NiwgMzI5LjYzLCAzNDkuMjMsIDQ0MC4wLFxuICAgIDM0OS4yMywgMzI5LjYzLCAyOTMuNjYsIDI2MS42MyxcbiAgXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2xleGljb25fbG9naWNfbG9ja19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVJ1bm5pbmcpIHtcbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCAmJiAhdGhpcy5iZ21SdW5uaW5nKSB7XG4gICAgICB0aGlzLnVubG9jaygpO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21SdW5uaW5nKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYmdtR2FpbiA9IHRoaXMubWFuYWdlci5iZ21HYWluO1xuICAgIGlmICghY3R4IHx8ICFiZ21HYWluKSByZXR1cm47XG5cbiAgICB0aGlzLmJnbVJ1bm5pbmcgPSB0cnVlO1xuICAgIGNvbnN0IHNjaGVkdWxlU3RlcCA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5iZ21SdW5uaW5nIHx8ICF0aGlzLm1hbmFnZXIuY29udGV4dCB8fCAhdGhpcy5tYW5hZ2VyLmJnbUdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1hbmFnZXIuYmdtR2FpbjtcbiAgICAgIGlmIChjLnN0YXRlICE9PSAncnVubmluZycgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBub3cgPSBjLmN1cnJlbnRUaW1lO1xuICAgICAgY29uc3QgYmVhdCA9IHRoaXMuc3RlcEluZGV4ICUgMTY7XG4gICAgICBjb25zdCBjaG9yZElkeCA9IE1hdGguZmxvb3IoKHRoaXMuc3RlcEluZGV4ICUgNjQpIC8gMTYpO1xuICAgICAgY29uc3QgY2hvcmQgPSB0aGlzLmNob3Jkc1tjaG9yZElkeF07XG5cbiAgICAgIC8vIFdhcm0gbG8tZmkgcGFkIGNob3JkIG9uIGJhciBkb3duYmVhdFxuICAgICAgaWYgKGJlYXQgPT09IDApIHtcbiAgICAgICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IG9zYyA9IGMuY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICAgIGNvbnN0IGZpbHRlciA9IGMuY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgICAgY29uc3QgZW52ID0gYy5jcmVhdGVHYWluKCk7XG5cbiAgICAgICAgICBvc2MudHlwZSA9IGkgPT09IDAgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcblxuICAgICAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjIwLCBub3cpO1xuXG4gICAgICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgICAgICAgIGVudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGkgPT09IDAgPyAwLjE0IDogMC4wNjUsIG5vdyArIDAuMzUpO1xuICAgICAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBub3cgKyAzLjQpO1xuXG4gICAgICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgICAgICBmaWx0ZXIuY29ubmVjdChlbnYpO1xuICAgICAgICAgIGVudi5jb25uZWN0KGRlc3QpO1xuXG4gICAgICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICAgICAgb3NjLnN0b3Aobm93ICsgMy41KTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNvZnQgbXV0ZWQgcHVsc2UgcGx1Y2sgb24gb2ZmYmVhdHNcbiAgICAgIGlmIChiZWF0ICUgMiA9PT0gMCkge1xuICAgICAgICBjb25zdCBub3RlID0gdGhpcy5hcnBOb3Rlc1sodGhpcy5zdGVwSW5kZXggPj4gMSkgJSB0aGlzLmFycE5vdGVzLmxlbmd0aF07XG4gICAgICAgIGNvbnN0IG9zYyA9IGMuY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBmaWx0ZXIgPSBjLmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgICBjb25zdCBlbnYgPSBjLmNyZWF0ZUdhaW4oKTtcblxuICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUobm90ZSAqIDAuNSwgbm93KTtcblxuICAgICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MDAsIG5vdyk7XG4gICAgICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyODAsIG5vdyArIDAuMjUpO1xuXG4gICAgICAgIGNvbnN0IHBlYWsgPSBiZWF0ICUgNCA9PT0gMCA/IDAuMDU1IDogMC4wMzI7XG4gICAgICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICAgICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVhaywgbm93ICsgMC4wMTUpO1xuICAgICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgMC4yOCk7XG5cbiAgICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgICAgZmlsdGVyLmNvbm5lY3QoZW52KTtcbiAgICAgICAgZW52LmNvbm5lY3QoZGVzdCk7XG5cbiAgICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICAgIG9zYy5zdG9wKG5vdyArIDAuMyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN1YnRsZSBsby1maSBicnVzaCB0aWNrIG9uIGJlYXRzIDQgJiAxMlxuICAgICAgaWYgKGJlYXQgPT09IDQgfHwgYmVhdCA9PT0gMTIpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyU29mdE5vaXNlKGMsIGRlc3QsIG5vdywgMC4wMjUsIDE2MDAsIDAuMDQ1KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zdGVwSW5kZXgrKztcbiAgICB9O1xuXG4gICAgc2NoZWR1bGVTdGVwKCk7XG4gICAgdGhpcy5iZ21UaW1lciA9IHdpbmRvdy5zZXRJbnRlcnZhbChzY2hlZHVsZVN0ZXAsIDIzMCk7XG4gIH1cblxuICBwdWJsaWMgc3RvcEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnbVJ1bm5pbmcgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5iZ21UaW1lciAhPT0gbnVsbCkge1xuICAgICAgY2xlYXJJbnRlcnZhbCh0aGlzLmJnbVRpbWVyKTtcbiAgICAgIHRoaXMuYmdtVGltZXIgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNvZnROb2lzZShcbiAgICBjdHg6IEF1ZGlvQ29udGV4dCxcbiAgICBkZXN0OiBBdWRpb05vZGUsXG4gICAgbm93OiBudW1iZXIsXG4gICAgZ2FpblBlYWs6IG51bWJlcixcbiAgICBmcmVxOiBudW1iZXIsXG4gICAgZHVyOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyKSk7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmZmVyU2l6ZSAqIDAuMzUpKTtcbiAgICB9XG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMS44LCBub3cpO1xuXG4gICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZShnYWluUGVhaywgbm93KTtcbiAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwNSwgbm93ICsgZHVyKTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChlbnYpO1xuICAgIGVudi5jb25uZWN0KGRlc3QpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gIH1cblxuICBwcml2YXRlIHdpdGhTZngoZm46IChjdHg6IEF1ZGlvQ29udGV4dCwgZGVzdDogR2Fpbk5vZGUsIG5vdzogbnVtYmVyKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMubWFuYWdlci5jb250ZXh0KSB7XG4gICAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgfVxuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCkgcmV0dXJuO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIGN0eC5yZXN1bWUoKTtcbiAgICB9XG4gICAgZm4oY3R4LCBkZXN0LCBjdHguY3VycmVudFRpbWUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbHVlTG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZngoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICAvLyBDcmlzcCBjaGltZSArIGxvZ2ljLWFycm93IGVuZXJneSB6YXBcbiAgICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTldO1xuICAgICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDQ1KTtcbiAgICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBpZHggKiAwLjA0NSk7XG4gICAgICAgIGVudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIG5vdyArIGlkeCAqIDAuMDQ1ICsgMC4wMTUpO1xuICAgICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgaWR4ICogMC4wNDUgKyAwLjI4KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZW52KTtcbiAgICAgICAgZW52LmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydChub3cgKyBpZHggKiAwLjA0NSk7XG4gICAgICAgIG9zYy5zdG9wKG5vdyArIGlkeCAqIDAuMDQ1ICsgMC4zKTtcbiAgICAgIH0pO1xuXG4gICAgICAvLyBTdWJ0bGUgc3ludGggc3dlZXAgZm9yIGxvZ2ljIGFycm93XG4gICAgICBjb25zdCBzd2VlcCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBzRW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHN3ZWVwLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgc3dlZXAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMyMCwgbm93ICsgMC4wNik7XG4gICAgICBzd2VlcC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMTgwLCBub3cgKyAwLjI0KTtcbiAgICAgIHNFbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMDYpO1xuICAgICAgc0Vudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDksIG5vdyArIDAuMSk7XG4gICAgICBzRW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIDAuMjYpO1xuICAgICAgc3dlZXAuY29ubmVjdChzRW52KTtcbiAgICAgIHNFbnYuY29ubmVjdChkZXN0KTtcbiAgICAgIHN3ZWVwLnN0YXJ0KG5vdyArIDAuMDYpO1xuICAgICAgc3dlZXAuc3RvcChub3cgKyAwLjI4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGlyZWN0aW9uTG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZngoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBbNDQwLCA2NTkuMjVdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGkgKiAwLjA1NSk7XG4gICAgICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgaSAqIDAuMDU1KTtcbiAgICAgICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNywgbm93ICsgaSAqIDAuMDU1ICsgMC4wMTIpO1xuICAgICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgaSAqIDAuMDU1ICsgMC4yMik7XG4gICAgICAgIG9zYy5jb25uZWN0KGVudik7XG4gICAgICAgIGVudi5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQobm93ICsgaSAqIDAuMDU1KTtcbiAgICAgICAgb3NjLnN0b3Aobm93ICsgaSAqIDAuMDU1ICsgMC4yNCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VHJhcEVsaW1pbmF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZngoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICAvLyBDcmlzcCBtZWNoYW5pY2FsIHNsYXNoICsgbG93IGNvbmZpcm1hdGlvbiB0aWNrXG4gICAgICB0aGlzLnRyaWdnZXJTb2Z0Tm9pc2UoY3R4LCBkZXN0LCBub3csIDAuMTQsIDI0MDAsIDAuMDcpO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxODAsIG5vdyArIDAuMTEpO1xuICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgbm93KTtcbiAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBub3cgKyAwLjEyKTtcbiAgICAgIG9zYy5jb25uZWN0KGVudik7XG4gICAgICBlbnYuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4xMyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVByZWNpc2lvbkxvY2soKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgLy8gQ2VsZWJyYXRvcnkgYXNjZW5kaW5nIGVtZXJhbGQgY2hvcmQgYnVyc3RcbiAgICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgICBjaG9yZC5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSBpZHggPT09IDMgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOSwgdCArIDAuMDIpO1xuICAgICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdCArIDAuNTUpO1xuICAgICAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgICAgICBlbnYuY29ubmVjdChkZXN0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC41OCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWFnbmlmaWVyUHVsc2UoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjgwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDk4MCwgbm93ICsgMC4xOCk7XG4gICAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgICBlbnYuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEzLCBub3cgKyAwLjAyNSk7XG4gICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgMC4yOCk7XG4gICAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgICAgZW52LmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVycm9yTnVkZ2UoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIxMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTU1LCBub3cgKyAwLjE0KTtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NTAsIG5vdyk7XG4gICAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEzLCBub3cpO1xuICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIDAuMTYpO1xuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGVudik7XG4gICAgICBlbnYuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4xOCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsb2NrVGljayh1cmdlbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZngoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSh1cmdlbnQgPyA5NDAgOiA2MjAsIG5vdyk7XG4gICAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh1cmdlbnQgPyAwLjA5IDogMC4wNCwgbm93KTtcbiAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBub3cgKyAwLjA0NSk7XG4gICAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgICAgZW52LmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMDUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlUaW1lb3V0QnV6eigpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZngoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBbMTgwLCAxNDJdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMTQ7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCB0KTtcbiAgICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgdCk7XG4gICAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCB0ICsgMC4yMik7XG4gICAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICAgIGZpbHRlci5jb25uZWN0KGVudik7XG4gICAgICAgIGVudi5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjI0KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdG9wQmdtKCk7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTG9naWNEaXJlY3Rpb24gfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBTb25hclJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nTGFiZWwge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdGV4dDogc3RyaW5nO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFtYmllbnROb2RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEFycm93RW5kcG9pbnRzIHtcbiAgZnJvbVg6IG51bWJlcjtcbiAgZnJvbVk6IG51bWJlcjtcbiAgdG9YOiBudW1iZXI7XG4gIHRvWTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBwcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xIGRyYXctaW5cbn1cblxuZXhwb3J0IGNsYXNzIExhYkNhbnZhc0Z4IHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBwcml2YXRlIGFtYmllbnROb2RlczogQW1iaWVudE5vZGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBTb25hclJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGxhYmVsczogRmxvYXRpbmdMYWJlbFtdID0gW107XG5cbiAgcHJpdmF0ZSBhcnJvdzogQXJyb3dFbmRwb2ludHMgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1cmdlbmN5TGV2ZWwgPSAwOyAvLyAwLi4xIGZvciBsb3ctdGltZSBib3JkZXIgZ2xvd1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHRoaXMuc2VlZEFtYmllbnROb2RlcygpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRBbWJpZW50Tm9kZXMoKTogdm9pZCB7XG4gICAgdGhpcy5hbWJpZW50Tm9kZXMgPSBbXTtcbiAgICBjb25zdCBjb3VudCA9IDI2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5hbWJpZW50Tm9kZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICByYWRpdXM6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0VXJnZW5jeShsZXZlbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy51cmdlbmN5TGV2ZWwgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBsZXZlbCkpO1xuICB9XG5cbiAgcHVibGljIHNldExvZ2ljQXJyb3coXG4gICAgZnJvbUVsOiBIVE1MRWxlbWVudCB8IG51bGwsXG4gICAgdG9FbDogSFRNTEVsZW1lbnQgfCBudWxsLFxuICAgIGRpcmVjdGlvbj86IExvZ2ljRGlyZWN0aW9uIHwgbnVsbCxcbiAgICBhbmltYXRlID0gZmFsc2UsXG4gICk6IHZvaWQge1xuICAgIGlmICghZnJvbUVsIHx8ICF0b0VsKSB7XG4gICAgICB0aGlzLmFycm93ID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcjEgPSBmcm9tRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgcjIgPSB0b0VsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyMS53aWR0aCA9PT0gMCB8fCByMi53aWR0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY29sb3IgPVxuICAgICAgZGlyZWN0aW9uID09PSAncG9zaXRpdmUnXG4gICAgICAgID8gJyMxMEI5ODEnXG4gICAgICAgIDogZGlyZWN0aW9uID09PSAnbmVnYXRpdmUnXG4gICAgICAgICAgPyAnI0Y1OUUwQidcbiAgICAgICAgICA6IGRpcmVjdGlvbiA9PT0gJ25ldXRyYWwnXG4gICAgICAgICAgICA/ICcjMzhCREY4J1xuICAgICAgICAgICAgOiAnIzIyRDNFRSc7XG5cbiAgICBjb25zdCBwcmV2UHJvZ3Jlc3MgPSB0aGlzLmFycm93ICYmICFhbmltYXRlID8gdGhpcy5hcnJvdy5wcm9ncmVzcyA6IDA7XG4gICAgdGhpcy5hcnJvdyA9IHtcbiAgICAgIGZyb21YOiByMS5sZWZ0ICsgcjEud2lkdGggKiAwLjUsXG4gICAgICBmcm9tWTogcjEudG9wICsgMixcbiAgICAgIHRvWDogcjIubGVmdCArIHIyLndpZHRoICogMC41LFxuICAgICAgdG9ZOiByMi50b3AgKyAyLFxuICAgICAgY29sb3IsXG4gICAgICBwcm9ncmVzczogYW5pbWF0ZSA/IDAgOiBNYXRoLm1heChwcmV2UHJvZ3Jlc3MsIDEpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgY2xlYXJMb2dpY0Fycm93KCk6IHZvaWQge1xuICAgIHRoaXMuYXJyb3cgPSBudWxsO1xuICB9XG5cbiAgcHVibGljIHNwYXduTWFnbmlmaWVyUHVsc2UoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yID0gJyMyMkQzRUUnKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHJhZGl1czogOCArIGkgKiA2LFxuICAgICAgICBtYXhSYWRpdXM6IDY4ICsgaSAqIDIyLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjc1ICsgaSAqIDAuMTYsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduU2NvcmVCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWxUZXh0Pzogc3RyaW5nLCBjb2xvciA9ICcjMTBCOTgxJyk6IHZvaWQge1xuICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgICBtYXhSYWRpdXM6IDExMCxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAwLjY1LFxuICAgICAgY29sb3IsXG4gICAgfSk7XG5cbiAgICBjb25zdCBwYWxldHRlID0gW2NvbG9yLCAnIzM0RDM5OScsICcjMjJEM0VFJywgJyNBN0YzRDAnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAyOCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDI1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgc2l6ZTogMi4yICsgTWF0aC5yYW5kb20oKSAqIDMuMixcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChsYWJlbFRleHQpIHtcbiAgICAgIHRoaXMubGFiZWxzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5OiB5IC0gMTAsXG4gICAgICAgIHZ5OiAtNTIsXG4gICAgICAgIHRleHQ6IGxhYmVsVGV4dCxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuMTUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25TdHJpa2VTcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiAxMTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgICBzaXplOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMi4wLFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAnI0Y1OUUwQicgOiAnIzk0QTNCOCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkO1xuXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuYW1iaWVudE5vZGVzKSB7XG4gICAgICBub2RlLnggKz0gbm9kZS52eCAqIGNsYW1wZWQ7XG4gICAgICBub2RlLnkgKz0gbm9kZS52eSAqIGNsYW1wZWQ7XG4gICAgICBpZiAobm9kZS54IDwgLTEwKSBub2RlLnggPSB0aGlzLndpZHRoICsgMTA7XG4gICAgICBpZiAobm9kZS54ID4gdGhpcy53aWR0aCArIDEwKSBub2RlLnggPSAtMTA7XG4gICAgICBpZiAobm9kZS55IDwgLTEwKSBub2RlLnkgPSB0aGlzLmhlaWdodCArIDEwO1xuICAgICAgaWYgKG5vZGUueSA+IHRoaXMuaGVpZ2h0ICsgMTApIG5vZGUueSA9IC0xMDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hcnJvdyAmJiB0aGlzLmFycm93LnByb2dyZXNzIDwgMSkge1xuICAgICAgdGhpcy5hcnJvdy5wcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuYXJyb3cucHJvZ3Jlc3MgKyBjbGFtcGVkICogMi44KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkO1xuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkO1xuICAgICAgcC55ICs9IHAudnkgKiBjbGFtcGVkO1xuICAgICAgcC52eCAqPSAwLjk2O1xuICAgICAgcC52eSA9IHAudnkgKiAwLjk2ICsgOTAgKiBjbGFtcGVkO1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaW5nc1tpXTtcbiAgICAgIHIubGlmZSArPSBjbGFtcGVkO1xuICAgICAgaWYgKHIubGlmZSA+PSByLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubGFiZWxzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBsID0gdGhpcy5sYWJlbHNbaV07XG4gICAgICBsLmxpZmUgKz0gY2xhbXBlZDtcbiAgICAgIGwueSArPSBsLnZ5ICogY2xhbXBlZDtcbiAgICAgIGlmIChsLmxpZmUgPj0gbC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMubGFiZWxzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIERlZXAgc2xhdGUvbmF2eSByYWRpYWwgZ3JhZGllbnRcbiAgICBjb25zdCBiZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjM1LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjI1LFxuICAgICAgNDAsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjg1LFxuICAgICk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAsICcjMTExQTJFJyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAuNTUsICcjMEIxMDFCJyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjMDcwQjEzJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgZW5naW5lZXJpbmcgZ3JpZFxuICAgIGNvbnN0IGdyaWRTdGVwID0gNDQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA0NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gKHRoaXMuZWxhcHNlZCAqIDQpICUgZ3JpZFN0ZXA7IHggPCB0aGlzLndpZHRoOyB4ICs9IGdyaWRTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCB0aGlzLmhlaWdodCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAodGhpcy5lbGFwc2VkICogMikgJSBncmlkU3RlcDsgeSA8IHRoaXMuaGVpZ2h0OyB5ICs9IGdyaWRTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRmxvYXRpbmcgdGVsZW1ldHJ5IG5vZGVzICYgc29mdCBwcm94aW1pdHkgbGlua3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYW1iaWVudE5vZGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5hbWJpZW50Tm9kZXNbaV07XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMzQsIDIxMSwgMjM4LCAke2EuYWxwaGF9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGEueCwgYS55LCBhLnJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgdGhpcy5hbWJpZW50Tm9kZXMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuYW1iaWVudE5vZGVzW2pdO1xuICAgICAgICBjb25zdCBkeCA9IGEueCAtIGIueDtcbiAgICAgICAgY29uc3QgZHkgPSBhLnkgLSBiLnk7XG4gICAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgICBpZiAoZGlzdFNxIDwgMTkwMDApIHtcbiAgICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gZGlzdFNxIC8gMTkwMDApICogMC4wODtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgzNCwgMjExLCAyMzgsICR7YWxwaGF9KWA7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgICAgIGN0eC5saW5lVG8oYi54LCBiLnkpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExvdy10aW1lIHVyZ2VuY3kgZWRnZSB2aWduZXR0ZVxuICAgIGlmICh0aGlzLnVyZ2VuY3lMZXZlbCA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA5KTtcbiAgICAgIGNvbnN0IGVkZ2VBbHBoYSA9IHRoaXMudXJnZW5jeUxldmVsICogMC4yNCAqIHB1bHNlO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICAgIE1hdGgubWluKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuMzQsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjY1LFxuICAgICAgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIzOSwgNjgsIDY4LCAwKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoMjM5LCA2OCwgNjgsICR7ZWRnZUFscGhhfSlgKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyT3ZlcmxheShvdmVybGF5Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBvdmVybGF5Q3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICAgIG92ZXJsYXlDdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDEuIEdsb3dpbmcgbG9naWMtYXJyb3cgY29ubmVjdG9yIGZyb20gbG9ja2VkIGNsdWUgdG8gYmxhbmtcbiAgICBpZiAodGhpcy5hcnJvdykge1xuICAgICAgdGhpcy5kcmF3TG9naWNBcnJvdyhvdmVybGF5Q3R4LCB0aGlzLmFycm93KTtcbiAgICB9XG5cbiAgICAvLyAyLiBTb25hciBtYWduaWZpZXIgcmluZ3NcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaW5ncykge1xuICAgICAgY29uc3QgdCA9IHIubGlmZSAvIHIubWF4TGlmZTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IHIucmFkaXVzICsgKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogKDEgLSBNYXRoLnBvdygxIC0gdCwgMikpO1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHQpICogMC44NTtcbiAgICAgIG92ZXJsYXlDdHguc2F2ZSgpO1xuICAgICAgb3ZlcmxheUN0eC5zdHJva2VTdHlsZSA9IHIuY29sb3I7XG4gICAgICBvdmVybGF5Q3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBvdmVybGF5Q3R4LmxpbmVXaWR0aCA9IDIuNSAqICgxIC0gdCAqIDAuNSk7XG4gICAgICBvdmVybGF5Q3R4LnNoYWRvd0NvbG9yID0gci5jb2xvcjtcbiAgICAgIG92ZXJsYXlDdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgb3ZlcmxheUN0eC5iZWdpblBhdGgoKTtcbiAgICAgIG92ZXJsYXlDdHguYXJjKHIueCwgci55LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIG92ZXJsYXlDdHguc3Ryb2tlKCk7XG4gICAgICBvdmVybGF5Q3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBTY29yZSBidXJzdCAmIHN0cmlrZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBvdmVybGF5Q3R4LnNhdmUoKTtcbiAgICAgIG92ZXJsYXlDdHguZ2xvYmFsQWxwaGEgPSAxIC0gdDtcbiAgICAgIG92ZXJsYXlDdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICAgIG92ZXJsYXlDdHguc2hhZG93Q29sb3IgPSBwLmNvbG9yO1xuICAgICAgb3ZlcmxheUN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIG92ZXJsYXlDdHguYmVnaW5QYXRoKCk7XG4gICAgICBvdmVybGF5Q3R4LmFyYyhwLngsIHAueSwgcC5zaXplICogKDEgLSB0ICogMC40KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgb3ZlcmxheUN0eC5maWxsKCk7XG4gICAgICBvdmVybGF5Q3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBGbG9hdGluZyBzY29yZSBidXJzdCBsYWJlbHNcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5sYWJlbHMpIHtcbiAgICAgIGNvbnN0IHQgPSBsLmxpZmUgLyBsLm1heExpZmU7XG4gICAgICBvdmVybGF5Q3R4LnNhdmUoKTtcbiAgICAgIG92ZXJsYXlDdHguZ2xvYmFsQWxwaGEgPSB0IDwgMC4yID8gdCAvIDAuMiA6IDEgLSAodCAtIDAuMikgLyAwLjg7XG4gICAgICBvdmVybGF5Q3R4LmZvbnQgPSAnNzAwIDE4cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIG92ZXJsYXlDdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBvdmVybGF5Q3R4LmZpbGxTdHlsZSA9IGwuY29sb3I7XG4gICAgICBvdmVybGF5Q3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMCwgMCwgMCwgMC44NSknO1xuICAgICAgb3ZlcmxheUN0eC5zaGFkb3dCbHVyID0gNjtcbiAgICAgIG92ZXJsYXlDdHguZmlsbFRleHQobC50ZXh0LCBsLngsIGwueSk7XG4gICAgICBvdmVybGF5Q3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMb2dpY0Fycm93KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBhcnJvdzogQXJyb3dFbmRwb2ludHMpOiB2b2lkIHtcbiAgICBjb25zdCB7IGZyb21YLCBmcm9tWSwgdG9YLCB0b1ksIGNvbG9yLCBwcm9ncmVzcyB9ID0gYXJyb3c7XG4gICAgY29uc3QgZHggPSB0b1ggLSBmcm9tWDtcbiAgICBjb25zdCBkeSA9IHRvWSAtIGZyb21ZO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGRpc3QgPCAxMCkgcmV0dXJuO1xuXG4gICAgLy8gR2VudGxlIHVwd2FyZCBhcmMgc28gdGhlIGNvbm5lY3RvciBzd2VlcHMgY2xlYW5seSBvdmVyIHRoZSBwYXNzYWdlIGxpbmVzXG4gICAgY29uc3QgbWlkWCA9IChmcm9tWCArIHRvWCkgKiAwLjU7XG4gICAgY29uc3QgbGlmdCA9IE1hdGgubWluKDcyLCBNYXRoLm1heCgyOCwgZGlzdCAqIDAuMjIpKTtcbiAgICBjb25zdCBjdHJsWCA9IG1pZFg7XG4gICAgY29uc3QgY3RybFkgPSBNYXRoLm1pbihmcm9tWSwgdG9ZKSAtIGxpZnQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuXG4gICAgLy8gU2FtcGxlIHF1YWRyYXRpYyBjdXJ2ZSB1cCB0byBwcm9ncmVzc1xuICAgIGNvbnN0IHN0ZXBzID0gMzI7XG4gICAgY29uc3QgbWF4U3RlcCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3Ioc3RlcHMgKiBwcm9ncmVzcykpO1xuXG4gICAgLy8gT3V0ZXIgZ2xvdyBzdHJva2VcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg4O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBtYXhTdGVwOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBvbXQgPSAxIC0gdDtcbiAgICAgIGNvbnN0IHggPSBvbXQgKiBvbXQgKiBmcm9tWCArIDIgKiBvbXQgKiB0ICogY3RybFggKyB0ICogdCAqIHRvWDtcbiAgICAgIGNvbnN0IHkgPSBvbXQgKiBvbXQgKiBmcm9tWSArIDIgKiBvbXQgKiB0ICogY3RybFkgKyB0ICogdCAqIHRvWTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBbmNob3Igbm9kZSBhdCBjbHVlXG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGZyb21YLCBmcm9tWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFRyYXZlbGluZyBwdWxzZSBiZWFkIGFsb25nIHRoZSBjdXJ2ZVxuICAgIGlmIChwcm9ncmVzcyA+PSAwLjk1KSB7XG4gICAgICBjb25zdCBwdWxzZVQgPSAodGhpcy5lbGFwc2VkICogMC44NSkgJSAxO1xuICAgICAgY29uc3Qgb210ID0gMSAtIHB1bHNlVDtcbiAgICAgIGNvbnN0IHB4ID0gb210ICogb210ICogZnJvbVggKyAyICogb210ICogcHVsc2VUICogY3RybFggKyBwdWxzZVQgKiBwdWxzZVQgKiB0b1g7XG4gICAgICBjb25zdCBweSA9IG9tdCAqIG9tdCAqIGZyb21ZICsgMiAqIG9tdCAqIHB1bHNlVCAqIGN0cmxZICsgcHVsc2VUICogcHVsc2VUICogdG9ZO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCAzLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gQXJyb3doZWFkIGF0IHRpcFxuICAgIGNvbnN0IGVuZFQgPSBtYXhTdGVwIC8gc3RlcHM7XG4gICAgY29uc3QgZW5kT210ID0gMSAtIGVuZFQ7XG4gICAgY29uc3QgdGlwWCA9IGVuZE9tdCAqIGVuZE9tdCAqIGZyb21YICsgMiAqIGVuZE9tdCAqIGVuZFQgKiBjdHJsWCArIGVuZFQgKiBlbmRUICogdG9YO1xuICAgIGNvbnN0IHRpcFkgPSBlbmRPbXQgKiBlbmRPbXQgKiBmcm9tWSArIDIgKiBlbmRPbXQgKiBlbmRUICogY3RybFkgKyBlbmRUICogZW5kVCAqIHRvWTtcbiAgICBjb25zdCB0YW5YID0gMiAqIGVuZE9tdCAqIChjdHJsWCAtIGZyb21YKSArIDIgKiBlbmRUICogKHRvWCAtIGN0cmxYKTtcbiAgICBjb25zdCB0YW5ZID0gMiAqIGVuZE9tdCAqIChjdHJsWSAtIGZyb21ZKSArIDIgKiBlbmRUICogKHRvWSAtIGN0cmxZKTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIodGFuWSwgdGFuWCk7XG5cbiAgICBjb25zdCBoZWFkTGVuID0gMTE7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRpcFgsIHRpcFkpO1xuICAgIGN0eC5saW5lVG8odGlwWCAtIGhlYWRMZW4gKiBNYXRoLmNvcyhhbmdsZSAtIDAuNDUpLCB0aXBZIC0gaGVhZExlbiAqIE1hdGguc2luKGFuZ2xlIC0gMC40NSkpO1xuICAgIGN0eC5saW5lVG8odGlwWCAtIGhlYWRMZW4gKiBNYXRoLmNvcyhhbmdsZSArIDAuNDUpLCB0aXBZIC0gaGVhZExlbiAqIE1hdGguc2luKGFuZ2xlICsgMC40NSkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUGFzc2FnZUl0ZW0gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBBU1NBR0VTOiBQYXNzYWdlSXRlbVtdID0gW1xuICB7XG4gICAgaWQ6ICdhc3Ryby1leG9wbGFuZXQnLFxuICAgIGRvbWFpbjogJ0FzdHJvcGh5c2ljcycsXG4gICAgdGl0bGU6ICdBdG1vc3BoZXJpYyBCaW9zaWduYXR1cmVzJyxcbiAgICBkaWZmaWN1bHR5OiAnU3RhbmRhcmQnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJ0Vhcmx5IHNwZWN0cm9zY29waWMgbW9kZWxzIHByZWRpY3RlZCB0aGF0IHJvY2t5IGV4b3BsYW5ldHMgb3JiaXRpbmcgcmVkIGR3YXJmcyB3b3VsZCBsb3NlIHRoZWlyIGF0bW9zcGhlcmVzIHJhcGlkbHkgdW5kZXIgaW50ZW5zZSBzdGVsbGFyIGZsYXJlcy4gJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdjbHVlJyxcbiAgICAgICAgY2x1ZUlkOiAnYzEnLFxuICAgICAgICB0ZXh0OiAnUmVjZW50IGluZnJhcmVkIG9ic2VydmF0aW9ucycsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogZmFsc2UsXG4gICAgICAgIGRpc3RyYWN0b3JIaW50OiAnVGhpcyBuYW1lcyB0aGUgZXZpZGVuY2Ugc291cmNlLCBub3QgdGhlIGxvZ2ljYWwgaGluZ2UgZ292ZXJuaW5nIHRoZSBibGFuay4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnLCAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMicsXG4gICAgICAgIHRleHQ6ICd5ZXQnLFxuICAgICAgICBpc1RhcmdldENsdWU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcgcmV2ZWFsIGRlbnNlIGNhcmJvbi1kaW94aWRlIGVudmVsb3BlcyBwZXJzaXN0aW5nIG9uIHNldmVyYWwgdGVtcGVyYXRlIHdvcmxkcy4gUmF0aGVyIHRoYW4gY29uZmlybWluZyB0b3RhbCBhdG1vc3BoZXJpYyBzdHJpcHBpbmcsIHRoZXNlIG1lYXN1cmVtZW50cyAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2JsYW5rJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyB0aGUgYXNzdW1wdGlvbiB0aGF0IE0tZHdhcmYgc3lzdGVtcyBhcmUgdW5pZm9ybWx5IHN0ZXJpbGUuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MzJyxcbiAgICAgICAgdGV4dDogJ0NvbnNlcXVlbnRseScsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogZmFsc2UsXG4gICAgICAgIGRpc3RyYWN0b3JIaW50OiAnVGhpcyBjb25uZWN0cyB0aGUgZmluYWwgc2VudGVuY2UgdG8gdGhlIG91dGNvbWUsIG5vdCB0aGUgY29udHJhc3QgYmVmb3JlIHRoZSBibGFuay4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnLCBtaXNzaW9uIHBsYW5uZXJzIGhhdmUgYmVndW4gcmVjYWxpYnJhdGluZyB0ZWxlc2NvcGUgcHJpb3JpdGllcyB0b3dhcmQgbmVhcmJ5IHJlZC1kd2FyZiB0YXJnZXRzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2x1ZUV4cGxhbmF0aW9uOiAnXCJ5ZXRcIiBwaXZvdHMgZnJvbSBwcmVkaWN0ZWQgYXRtb3NwaGVyaWMgbG9zcyB0byBwZXJzaXN0ZW50IGVudmVsb3Blcywgb3Bwb3NpbmcgdGhlIG9sZCBzdGVyaWxlIGFzc3VtcHRpb24uJyxcbiAgICBkaXJlY3Rpb246ICduZWdhdGl2ZScsXG4gICAgZGlyZWN0aW9uUmVhc29uOiAnQ29udHJhc3QgKC0pOiB0aGUgbmV3IG1lYXN1cmVtZW50cyBvcHBvc2Ugb3IgY2hhbGxlbmdlIHRoZSBlYXJsaWVyIGFzc3VtcHRpb24uJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYScsXG4gICAgICAgIHdvcmQ6ICdjb3Jyb2JvcmF0ZScsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ3YuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdHJhcFR5cGU6ICdXcm9uZyBQb2xhcml0eScsXG4gICAgICAgIHJlYXNvbjogJ01lYW5zIFwiY29uZmlybSBvciBzdXBwb3J0LFwiIHdoaWNoIHJldmVyc2VzIHRoZSBjb250cmFzdCBzaWduYWxlZCBieSBcInlldFwiIGFuZCBcIlJhdGhlciB0aGFuLlwiJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHdvcmQ6ICd1bmRlcm1pbmUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnUHJlY2lzZSBjb2xsb2NhdGlvbjogZXZpZGVuY2UgXCJ1bmRlcm1pbmVzIGFuIGFzc3VtcHRpb25cIiBieSB3ZWFrZW5pbmcgaXRzIGZvdW5kYXRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIHdvcmQ6ICdmYWJyaWNhdGUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnQ29sbG9jYXRpb24gVHJhcCcsXG4gICAgICAgIHJlYXNvbjogJ01lYW5zIFwiaW52ZW50IGRlY2VpdGZ1bGx5XCJcdTIwMTRtZWFzdXJlbWVudHMgY2Fubm90IFwiZmFicmljYXRlXCIgYW4gZXhpc3RpbmcgYXNzdW1wdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkJyxcbiAgICAgICAgd29yZDogJ2V4YWNlcmJhdGUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnTnVhbmNlIE1pc21hdGNoJyxcbiAgICAgICAgcmVhc29uOiAnTWVhbnMgXCJtYWtlIGEgcHJvYmxlbSB3b3JzZSxcIiBub3Qgd2Vha2VuIG9yIGNoYWxsZW5nZSBhbiBpbnRlbGxlY3R1YWwgYXNzdW1wdGlvbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHByZWNpc2lvbkV4cGxhbmF0aW9uOiAnXCJVbmRlcm1pbmVcIiBwYWlycyBpZGlvbWF0aWNhbGx5IHdpdGggXCJhc3N1bXB0aW9uXCIgYW5kIG1hdGNoZXMgdGhlIGNvbnRyYXN0IHNldCB1cCBieSBcInlldC5cIicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcmluZS1rZWxwJyxcbiAgICBkb21haW46ICdNYXJpbmUgRWNvbG9neScsXG4gICAgdGl0bGU6ICdUcm9waGljIENhc2NhZGVzIGluIEtlbHAgRm9yZXN0cycsXG4gICAgZGlmZmljdWx0eTogJ1N0YW5kYXJkJyxcbiAgICBzZWdtZW50czogW1xuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICdXaGVuIHNlYSBvdHRlcnMgd2VyZSByZWludHJvZHVjZWQgdG8gY29hc3RhbCBlc3R1YXJpZXMsIGVjb2xvZ2lzdHMgdHJhY2tlZCB1cmNoaW4gcG9wdWxhdGlvbnMgYWNyb3NzIHRoaXJ0eSByb2NreSByZWVmcy4gJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdjbHVlJyxcbiAgICAgICAgY2x1ZUlkOiAnYzEnLFxuICAgICAgICB0ZXh0OiAnT3ZlciBmaXZlIHNlYXNvbnMnLFxuICAgICAgICBpc1RhcmdldENsdWU6IGZhbHNlLFxuICAgICAgICBkaXN0cmFjdG9ySGludDogJ1RoaXMgZ2l2ZXMgdGltZWZyYW1lIGNvbnRleHQsIG5vdCB0aGUgbG9naWNhbCByZWxhdGlvbnNoaXAgdG8gdGhlIGJsYW5rLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcsIG90dGVyIHByZWRhdGlvbiBjdXQgZ3JhemluZyBwcmVzc3VyZSBieSBuZWFybHkgZWlnaHR5IHBlcmNlbnQuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MyJyxcbiAgICAgICAgdGV4dDogJ1Vuc3VycHJpc2luZ2x5JyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnLCB0aGUgZ2lhbnQga2VscCBjYW5vcHlcdTIwMTRsb25nIHJlZHVjZWQgdG8gYmFycmVuIHN0dWJibGVcdTIwMTRiZWdhbiB0byAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2JsYW5rJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyBhY3Jvc3MgdGhlIHNoZWx0ZXJlZCBjb3Zlcy4gJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdjbHVlJyxcbiAgICAgICAgY2x1ZUlkOiAnYzMnLFxuICAgICAgICB0ZXh0OiAnSW4gdHVybicsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogZmFsc2UsXG4gICAgICAgIGRpc3RyYWN0b3JIaW50OiAnVGhpcyBmb2xsb3dzIHRoZSBibGFuayB0byBkZXNjcmliZSBzZWNvbmRhcnkgZWZmZWN0cyBvbiBqdXZlbmlsZSBmaXNoLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcsIGp1dmVuaWxlIHJvY2tmaXNoIHJldHVybmVkIGluIGRlbnNlIHNjaG9vbHMgdG8gdGhlIHJlc3RvcmVkIHVuZGVyd2F0ZXIgc2hlbHRlci4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNsdWVFeHBsYW5hdGlvbjogJ1wiVW5zdXJwcmlzaW5nbHlcIiBzaWduYWxzIGEgZGlyZWN0LCBleHBlY3RlZCBwb3NpdGl2ZSBvdXRjb21lIG9mIHNoYXJwbHkgcmVkdWNlZCBncmF6aW5nIHByZXNzdXJlLicsXG4gICAgZGlyZWN0aW9uOiAncG9zaXRpdmUnLFxuICAgIGRpcmVjdGlvblJlYXNvbjogJ1N1cHBvcnQgKCspOiByZW1vdmluZyBrZWxwLWVhdGluZyB1cmNoaW5zIG5hdHVyYWxseSBhbGxvd3MgdGhlIGtlbHAgY2Fub3B5IHRvIHJlY292ZXIgYW5kIHRocml2ZS4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgd29yZDogJ3N0YWduYXRlJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAndi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ1dyb25nIFBvbGFyaXR5JyxcbiAgICAgICAgcmVhc29uOiAnU2lnbmFscyBhIGhhbHQgaW4gZ3Jvd3RoLCBjb250cmFkaWN0aW5nIHRoZSBleHBlY3RlZCByZWNvdmVyeSBhZnRlciBncmF6aW5nIGRyb3BzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2InLFxuICAgICAgICB3b3JkOiAncHJvbGlmZXJhdGUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnUHJlY2lzZSBlY29sb2dpY2FsIGZpdDogXCJwcm9saWZlcmF0ZVwiIGNhcHR1cmVzIHJhcGlkIGJpb2xvZ2ljYWwgcmVncm93dGggYWNyb3NzIHRoZSBjb3Zlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjJyxcbiAgICAgICAgd29yZDogJ2R3aW5kbGUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnV3JvbmcgUG9sYXJpdHknLFxuICAgICAgICByZWFzb246ICdNZWFucyBcInNocmluayBncmFkdWFsbHksXCIgdGhlIGV4YWN0IG9wcG9zaXRlIG9mIGEgcmVzdG9yZWQgdW5kZXJ3YXRlciBzaGVsdGVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QnLFxuICAgICAgICB3b3JkOiAncGVyc3VhZGUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnQ29sbG9jYXRpb24gVHJhcCcsXG4gICAgICAgIHJlYXNvbjogJ1JlcXVpcmVzIGFuIGludGVudGlvbmFsIGFnZW50IGNvbnZpbmNpbmcgc29tZW9uZVx1MjAxNGNhbm5vdCBkZXNjcmliZSBrZWxwIGdyb3d0aC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHByZWNpc2lvbkV4cGxhbmF0aW9uOiAnXCJQcm9saWZlcmF0ZVwiIHByZWNpc2VseSBjb252ZXlzIHJhcGlkLCBleHBlY3RlZCBiaW9sb2dpY2FsIHJlY292ZXJ5IHNpZ25hbGVkIGJ5IFwiVW5zdXJwcmlzaW5nbHkuXCInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhcnQtZnJlc2NvJyxcbiAgICBkb21haW46ICdBcnQgSGlzdG9yeScsXG4gICAgdGl0bGU6ICdQaWdtZW50IEFuYWx5c2lzIG9mIFJlbmFpc3NhbmNlIEZyZXNjb2VzJyxcbiAgICBkaWZmaWN1bHR5OiAnSG9ub3JzJyxcbiAgICBzZWdtZW50czogW1xuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICdGb3IgZGVjYWRlcywgYXJ0IGhpc3RvcmlhbnMgZGViYXRlZCB3aGV0aGVyIHRoZSBjaGFwZWwgY2VpbGluZyBoYWQgYmVlbiBwYWludGVkIGJ5IGEgc2luZ2xlIG1hc3RlciBvciBkaXZpZGVkIGFtb25nIHdvcmtzaG9wIGFwcHJlbnRpY2VzLiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMScsXG4gICAgICAgIHRleHQ6ICdNaWNyb3Njb3BpYyBiaW5kZXIgYXNzYXlzJyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiBmYWxzZSxcbiAgICAgICAgZGlzdHJhY3RvckhpbnQ6ICdUaGlzIGlkZW50aWZpZXMgdGhlIHRlc3QgbWV0aG9kIHJhdGhlciB0aGFuIHRoZSBsb2dpY2FsIHNpZ25hbCBwaHJhc2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyByZWNlbnRseSB1bmNvdmVyZWQgZm91ciBkaXN0aW5jdCBtaW5lcmFsIHJlY2lwZXMgYWNyb3NzIGFkamFjZW50IHBsYXN0ZXIgc2VjdGlvbnMuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MyJyxcbiAgICAgICAgdGV4dDogJ0JvbHN0ZXJlZCBieScsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyBuZXdseSB0cmFuc2xhdGVkIGd1aWxkIGxlZGdlcnMgbGlzdGluZyBmaXZlIHBhaWQgYXNzaXN0YW50cywgdGhlc2UgY2hlbWljYWwgZmluZGluZ3MgJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdibGFuaycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcgdGhlIGNvbGxhYm9yYXRpdmUtd29ya3Nob3AgaHlwb3RoZXNpcy4gJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdjbHVlJyxcbiAgICAgICAgY2x1ZUlkOiAnYzMnLFxuICAgICAgICB0ZXh0OiAnU3RpbGwnLFxuICAgICAgICBpc1RhcmdldENsdWU6IGZhbHNlLFxuICAgICAgICBkaXN0cmFjdG9ySGludDogJ1RoaXMgaW50cm9kdWNlcyBhIGNsb3NpbmcgY2F2ZWF0IGFmdGVyIHRoZSBibGFuayBoYXMgYWxyZWFkeSBiZWVuIHJlc29sdmVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcsIGN1cmF0b3JzIGVtcGhhc2l6ZSB0aGF0IHRoZSBtYXN0ZXIgbGlrZWx5IGRyYWZ0ZWQgZXZlcnkgY29tcG9zaXRpb25hbCBjYXJ0b29uIGhpbXNlbGYuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjbHVlRXhwbGFuYXRpb246ICdcIkJvbHN0ZXJlZCBieVwiIGluZGljYXRlcyBjb252ZXJnaW5nIGV2aWRlbmNlIHJlaW5mb3JjaW5nIHRoZSBzYW1lIGNvbmNsdXNpb24uJyxcbiAgICBkaXJlY3Rpb246ICdwb3NpdGl2ZScsXG4gICAgZGlyZWN0aW9uUmVhc29uOiAnU3VwcG9ydCAoKyk6IGJvdGggY2hlbWljYWwgYXNzYXlzIGFuZCBndWlsZCBsZWRnZXJzIHJlaW5mb3JjZSB0aGUgY29sbGFib3JhdGl2ZSBoeXBvdGhlc2lzLicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICB3b3JkOiAnc3Vic3RhbnRpYXRlJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAndi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0V4YWN0IGFjYWRlbWljIGNvbGxvY2F0aW9uOiBjb252ZXJnaW5nIGVtcGlyaWNhbCBldmlkZW5jZSBcInN1YnN0YW50aWF0ZXMgYSBoeXBvdGhlc2lzLlwiJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHdvcmQ6ICdjaXJjdW12ZW50JyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAndi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ051YW5jZSBNaXNtYXRjaCcsXG4gICAgICAgIHJlYXNvbjogJ01lYW5zIFwiYnlwYXNzIG9yIGV2YWRlLFwiIHdoaWNoIGRvZXMgbm90IG1hdGNoIHJlaW5mb3JjaW5nIGEgc2Nob2xhcmx5IGNsYWltLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MnLFxuICAgICAgICB3b3JkOiAnZW1iZWxsaXNoJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAndi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ09mZi1SZWdpc3RlcicsXG4gICAgICAgIHJlYXNvbjogJ0ltcGxpZXMgZGVjb3JhdGluZyBvciBleGFnZ2VyYXRpbmcgYSBzdG9yeSwgdW5kZXJtaW5pbmcgc2NpZW50aWZpYyBvYmplY3Rpdml0eS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkJyxcbiAgICAgICAgd29yZDogJ3JlcHVkaWF0ZScsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ3YuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdHJhcFR5cGU6ICdXcm9uZyBQb2xhcml0eScsXG4gICAgICAgIHJlYXNvbjogJ01lYW5zIFwicmVqZWN0IGNvbXBsZXRlbHksXCIgcmV2ZXJzaW5nIHRoZSByZWluZm9yY2luZyBsb2dpYyBvZiBcIkJvbHN0ZXJlZCBieS5cIicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcHJlY2lzaW9uRXhwbGFuYXRpb246ICdcIlN1YnN0YW50aWF0ZVwiIGxvY2tzIGNsZWFubHkgd2l0aCBcImh5cG90aGVzaXNcIiB0byBzaG93IHN0cm9uZyBlbXBpcmljYWwgc3VwcG9ydC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlY29uLW51ZGdlJyxcbiAgICBkb21haW46ICdCZWhhdmlvcmFsIEVjb25vbWljcycsXG4gICAgdGl0bGU6ICdEZWZhdWx0IE9wdGlvbnMgJiBSZXRpcmVtZW50IFNhdmluZ3MnLFxuICAgIGRpZmZpY3VsdHk6ICdIb25vcnMnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJ1BvbGljeSBhbmFseXN0cyBpbml0aWFsbHkgYXNzdW1lZCB0aGF0IG9mZmVyaW5nIGVtcGxveWVlcyB0d2VudHkgY3VzdG9taXphYmxlIHBlbnNpb24gZnVuZHMgd291bGQgYm9vc3QgcGFydGljaXBhdGlvbiB0aHJvdWdoIGdyZWF0ZXIgZnJlZWRvbSBvZiBjaG9pY2UuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MxJyxcbiAgICAgICAgdGV4dDogJ1BhcmFkb3hpY2FsbHknLFxuICAgICAgICBpc1RhcmdldENsdWU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcsIGVucm9sbG1lbnQgcmF0ZXMgZmVsbCBzaGFycGx5IHdoZW5ldmVyIHRoZSBtZW51IGV4cGFuZGVkIGJleW9uZCBmb3VyIHN0cmFpZ2h0Zm9yd2FyZCBvcHRpb25zLiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMicsXG4gICAgICAgIHRleHQ6ICdTdXJ2ZXkgaW50ZXJ2aWV3cycsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogZmFsc2UsXG4gICAgICAgIGRpc3RyYWN0b3JIaW50OiAnVGhpcyBuYW1lcyB0aGUgZm9sbG93LXVwIG1ldGhvZCwgbm90IHRoZSBjb250cmFzdCBjbHVlIGdvdmVybmluZyB0aGUgb3V0Y29tZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnIHJldmVhbGVkIHRoYXQgdGhlIGFidW5kYW5jZSBvZiBuZWFyLWlkZW50aWNhbCBwbGFucyB0ZW5kZWQgdG8gJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdibGFuaycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcgcHJvc3BlY3RpdmUgc2F2ZXJzIHJhdGhlciB0aGFuIGVtcG93ZXIgdGhlbS4gJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdjbHVlJyxcbiAgICAgICAgY2x1ZUlkOiAnYzMnLFxuICAgICAgICB0ZXh0OiAnQXMgYSByZXN1bHQnLFxuICAgICAgICBpc1RhcmdldENsdWU6IGZhbHNlLFxuICAgICAgICBkaXN0cmFjdG9ySGludDogJ1RoaXMgcG9pbnRzIHRvIHRoZSBwb2xpY3kgcmVkZXNpZ24gdGhhdCBmb2xsb3dlZCwgbm90IHRoZSBjb3JlIGNvbnRyYXN0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcsIGZpcm1zIHRoYXQgYWRvcHRlZCBhdXRvbWF0aWMgZW5yb2xsbWVudCBzYXcgcGFydGljaXBhdGlvbiBjbGltYiBhYm92ZSBuaW5ldHkgcGVyY2VudC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNsdWVFeHBsYW5hdGlvbjogJ1wiUGFyYWRveGljYWxseVwiIHNpZ25hbHMgYW4gdW5leHBlY3RlZCByZXZlcnNhbDogbW9yZSBjaG9pY2UgaGFybWVkIHJhdGhlciB0aGFuIGVtcG93ZXJlZCBzYXZlcnMuJyxcbiAgICBkaXJlY3Rpb246ICduZWdhdGl2ZScsXG4gICAgZGlyZWN0aW9uUmVhc29uOiAnQ29udHJhc3QgKC0pOiBpbnN0ZWFkIG9mIGVtcG93ZXJpbmcgc2F2ZXJzLCBleGNlc3Mgb3B0aW9ucyBvdmVyd2hlbG1lZCBvciBkZXRlcnJlZCB0aGVtLicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICB3b3JkOiAnZ2FsdmFuaXplJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAndi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ1dyb25nIFBvbGFyaXR5JyxcbiAgICAgICAgcmVhc29uOiAnTWVhbnMgXCJzcHVyIGludG8gZW5lcmdldGljIGFjdGlvbixcIiB3aGljaCBjb250cmFkaWN0cyBmYWxsaW5nIGVucm9sbG1lbnQgcmF0ZXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYicsXG4gICAgICAgIHdvcmQ6ICdkYXVudCcsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ3YuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICByZWFzb246ICdFeGFjdCBudWFuY2U6IFwiZGF1bnRcIiBtZWFucyBpbnRpbWlkYXRlIG9yIG92ZXJ3aGVsbSBpbnRvIGluYWN0aW9uLCBjb250cmFzdGluZyB3aXRoIFwiZW1wb3dlci5cIicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MnLFxuICAgICAgICB3b3JkOiAnYXBwZWFzZScsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ3YuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdHJhcFR5cGU6ICdDb2xsb2NhdGlvbiBUcmFwJyxcbiAgICAgICAgcmVhc29uOiAnTWVhbnMgXCJwYWNpZnkgc29tZW9uZSB3aG8gaXMgYW5ncnksXCIgd2hpY2ggZG9lcyBub3QgZml0IGRlY2lzaW9uLW92ZXJsb2FkIGluIHNhdmVycy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkJyxcbiAgICAgICAgd29yZDogJ3ZpbmRpY2F0ZScsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ3YuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdHJhcFR5cGU6ICdOdWFuY2UgTWlzbWF0Y2gnLFxuICAgICAgICByZWFzb246ICdNZWFucyBcImNsZWFyIG9mIGJsYW1lIG9yIHByb3ZlIHJpZ2h0LFwiIHVucmVsYXRlZCB0byBkaXNjb3VyYWdpbmcgZW5yb2xsbWVudC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHByZWNpc2lvbkV4cGxhbmF0aW9uOiAnXCJEYXVudFwiIGNvbnRyYXN0cyBjcmlzcGx5IHdpdGggXCJlbXBvd2VyXCIgdG8gY2FwdHVyZSBjaG9pY2UgcGFyYWx5c2lzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NsaW1hdGUtY29yZXMnLFxuICAgIGRvbWFpbjogJ1BhbGVvY2xpbWF0b2xvZ3knLFxuICAgIHRpdGxlOiAnQW50YXJjdGljIEljZS1Db3JlIFByZWNpc2lvbicsXG4gICAgZGlmZmljdWx0eTogJ0hvbm9ycycsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnVHJhcHBlZCBhaXIgYnViYmxlcyBpbnNpZGUgZGVlcCBBbnRhcmN0aWMgaWNlIGNvcmVzIHByZXNlcnZlIGRpcmVjdCBzYW1wbGVzIG9mIHByZWhpc3RvcmljIGF0bW9zcGhlcmVzIHNwYW5uaW5nIGVpZ2h0IGh1bmRyZWQgbWlsbGVubmlhLiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMScsXG4gICAgICAgIHRleHQ6ICdCZWNhdXNlIHNub3cgY29tcGFjdHMgc2xvd2x5JyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiBmYWxzZSxcbiAgICAgICAgZGlzdHJhY3RvckhpbnQ6ICdUaGlzIGdpdmVzIHRoZSBwaHlzaWNhbCBtZWNoYW5pc20sIHdoZXJlYXMgdGhlIGJsYW5rIGhpbmdlcyBvbiB0aGUgcXVhbGlmeWluZyBjb25uZWN0b3IuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJywgZ2FzZXMgY2FuIGRpZmZ1c2UgdGhyb3VnaCB1cHBlciBmaXJuIGxheWVycyBmb3IgY2VudHVyaWVzIGJlZm9yZSBzZWFsaW5nIHNodXQuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MyJyxcbiAgICAgICAgdGV4dDogJ0FjY29yZGluZ2x5LCByZXNlYXJjaGVycyB0cmVhdCcsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyBzaW5nbGUtZGVjYWRlIHNwaWtlcyB3aXRoICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnYmxhbmsnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnIHByZWNpc2lvbiwgbmVpdGhlciBkaXNtaXNzaW5nIHRoZSBzaWduYWwgb3V0cmlnaHQgbm9yIGNsYWltaW5nIGV4YWN0IHllYXItYnkteWVhciBkYXRpbmcuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MzJyxcbiAgICAgICAgdGV4dDogJ0J5IGNyb3NzLXJlZmVyZW5jaW5nJyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiBmYWxzZSxcbiAgICAgICAgZGlzdHJhY3RvckhpbnQ6ICdUaGlzIGludHJvZHVjZXMgYSBzZXBhcmF0ZSBjYWxpYnJhdGlvbiB0ZWNobmlxdWUgaW4gdGhlIGNsb3Npbmcgc2VudGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyB2b2xjYW5pYyBhc2ggaG9yaXpvbnMsIGxhYnMgbmFycm93IHRob3NlIHVuY2VydGFpbnR5IHdpbmRvd3Mgd2l0aG91dCBvdmVyc3RhdGluZyByZXNvbHV0aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2x1ZUV4cGxhbmF0aW9uOiAnXCJBY2NvcmRpbmdseSwgcmVzZWFyY2hlcnMgdHJlYXRcIiBwYWlycyB3aXRoIFwibmVpdGhlciBkaXNtaXNzaW5nLi4uIG5vciBjbGFpbWluZyBleGFjdFwiIHRvIGRlbWFuZCBhIGJhbGFuY2VkLCBxdWFsaWZpZWQgdGVybS4nLFxuICAgIGRpcmVjdGlvbjogJ25ldXRyYWwnLFxuICAgIGRpcmVjdGlvblJlYXNvbjogJ051YW5jZSAoPSk6IHRoZSBibGFuayBzaXRzIGJldHdlZW4gdHdvIGV4dHJlbWVzXHUyMDE0bmVpdGhlciBkaXNtaXNzaXZlIG5vciBvdmVyY29uZmlkZW50LicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICB3b3JkOiAnY2FsaWJyYXRlZCcsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2Fkai4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0JhbGFuY2VkLCBtZWFzdXJlZCBudWFuY2U6IFwiY2FsaWJyYXRlZCBwcmVjaXNpb25cIiByZXNwZWN0cyB1bmNlcnRhaW50eSB3aXRob3V0IHJlamVjdGluZyB0aGUgZGF0YS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiJyxcbiAgICAgICAgd29yZDogJ3VuZXF1aXZvY2FsJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnVG9vIEV4dHJlbWUnLFxuICAgICAgICByZWFzb246ICdDbGFpbXMgYWJzb2x1dGUgY2VydGFpbnR5LCB2aW9sYXRpbmcgXCJub3IgY2xhaW1pbmcgZXhhY3QgeWVhci1ieS15ZWFyIGRhdGluZy5cIicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MnLFxuICAgICAgICB3b3JkOiAnbmVnbGlnZW50JyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnV3JvbmcgUG9sYXJpdHknLFxuICAgICAgICByZWFzb246ICdJbXBsaWVzIGNhcmVsZXNzbmVzcywgY29udHJhZGljdGluZyB0aGUgcmlnb3JvdXMgY3Jvc3MtcmVmZXJlbmNpbmcgZGVzY3JpYmVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QnLFxuICAgICAgICB3b3JkOiAnY2FwcmljaW91cycsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2Fkai4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ0NvbGxvY2F0aW9uIFRyYXAnLFxuICAgICAgICByZWFzb246ICdNZWFucyBcInVucHJlZGljdGFibHkgd2hpbXNpY2FsLFwiIHdoaWNoIG5ldmVyIGNvbGxvY2F0ZXMgd2l0aCBzY2llbnRpZmljIHByZWNpc2lvbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHByZWNpc2lvbkV4cGxhbmF0aW9uOiAnXCJDYWxpYnJhdGVkXCIgY2FwdHVyZXMgbWVhc3VyZWQgc2NpZW50aWZpYyBudWFuY2UgYmV0d2VlbiBkaXNtaXNzYWwgYW5kIG92ZXJjbGFpbWluZy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaXQtZGlhcmllcycsXG4gICAgZG9tYWluOiAnTGl0ZXJhcnkgQ3JpdGljaXNtJyxcbiAgICB0aXRsZTogJ0VwaGVtZXJhbCBQYW1waGxldHMgb2YgdGhlIDE3OTBzJyxcbiAgICBkaWZmaWN1bHR5OiAnU3RhbmRhcmQnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJ05pbmV0ZWVudGgtY2VudHVyeSBhbnRob2xvZ2lzdHMgcHJpemVkIGJvdW5kIG5vdmVscyBhbmQgZm9ybWFsIGVzc2F5cyB3aGlsZSBvdmVybG9va2luZyBjaGVhcCBmb3VyLXBhZ2UgYnJvYWRzaGVldHMgc29sZCBhdCBjaXR5IGRvY2tzLiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMScsXG4gICAgICAgIHRleHQ6ICdGYXIgZnJvbSBiZWluZycsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyBtZXJlbHkgJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdibGFuaycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcgY3VyaW9zaXRpZXMgZGlzY2FyZGVkIHdpdGhpbiBhIHdlZWssIHRoZXNlIHBhbXBobGV0cyBzaGFwZWQgcGFybGlhbWVudGFyeSBkZWJhdGVzIGZvciBkZWNhZGVzLiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMicsXG4gICAgICAgIHRleHQ6ICdBcmNoaXZhbCBtYXJnaW5hbGlhJyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiBmYWxzZSxcbiAgICAgICAgZGlzdHJhY3RvckhpbnQ6ICdUaGlzIHByb3ZpZGVzIHN1cHBvcnRpbmcgZXZpZGVuY2UgaW4gc2VudGVuY2UgMywgbm90IHRoZSBkaXJlY3QgY29udHJhc3QgZnJhbWluZyB0aGUgYmxhbmsuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyBzaG93IHJlYWRlcnMgY29weWluZyBwYXNzYWdlcyBpbnRvIHBlcnNvbmFsIG5vdGVib29rcyBhbmQgbWFpbGluZyB0aGVtIGFjcm9zcyBwcm92aW5jZXMuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MzJyxcbiAgICAgICAgdGV4dDogJ1RvZGF5JyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiBmYWxzZSxcbiAgICAgICAgZGlzdHJhY3RvckhpbnQ6ICdBIHRlbXBvcmFsIHNoaWZ0IGludHJvZHVjaW5nIHRoZSBjb25jbHVkaW5nIHNlbnRlbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcsIGRpZ2l0YWwgcmVwb3NpdG9yaWVzIHByZXNlcnZlIHRob3VzYW5kcyBvZiB0aGVzZSBvbmNlLW1hcmdpbmFsaXplZCBwb2xpdGljYWwgdHJhY3RzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2x1ZUV4cGxhbmF0aW9uOiAnXCJGYXIgZnJvbSBiZWluZ1wiIHNldHMgdXAgYSBjb250cmFzdCBiZXR3ZWVuIGJlaW5nIHNob3J0LWxpdmVkIChcImRpc2NhcmRlZCB3aXRoaW4gYSB3ZWVrXCIpIGFuZCBsYXN0aW5nIGZvciBkZWNhZGVzLicsXG4gICAgZGlyZWN0aW9uOiAnbmVnYXRpdmUnLFxuICAgIGRpcmVjdGlvblJlYXNvbjogJ0NvbnRyYXN0ICgtKTogdGhlIGJsYW5rIG11c3QgZGVzY3JpYmUgdGhlIGRpc21pc3NlZCwgc2hvcnQtbGl2ZWQgc3RhdHVzIChcImRpc2NhcmRlZCB3aXRoaW4gYSB3ZWVrXCIpIHRoYXQgdGhlIGF1dGhvciByZWplY3RzLicsXG4gICAgY2hvaWNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2EnLFxuICAgICAgICB3b3JkOiAnZXBoZW1lcmFsJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnRXhhY3QgcHJlY2lzaW9uOiBcImVwaGVtZXJhbFwiIG1lYW5zIHNob3J0LWxpdmVkLCBlY2hvaW5nIFwiZGlzY2FyZGVkIHdpdGhpbiBhIHdlZWsuXCInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiJyxcbiAgICAgICAgd29yZDogJ3ViaXF1aXRvdXMnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdhZGouJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdHJhcFR5cGU6ICdOdWFuY2UgTWlzbWF0Y2gnLFxuICAgICAgICByZWFzb246ICdNZWFucyBcInByZXNlbnQgZXZlcnl3aGVyZSxcIiB3aGljaCBkb2VzIG5vdCBtYXRjaCBcImRpc2NhcmRlZCB3aXRoaW4gYSB3ZWVrLlwiJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIHdvcmQ6ICdjbGFuZGVzdGluZScsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2Fkai4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ09mZi1Db250ZXh0JyxcbiAgICAgICAgcmVhc29uOiAnTWVhbnMgXCJrZXB0IHNlY3JldCxcIiB3aGVyZWFzIGJyb2Fkc2hlZXRzIHdlcmUgc29sZCBvcGVubHkgYXQgY2l0eSBkb2Nrcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkJyxcbiAgICAgICAgd29yZDogJ3BlcmVubmlhbCcsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2Fkai4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ1dyb25nIFBvbGFyaXR5JyxcbiAgICAgICAgcmVhc29uOiAnTWVhbnMgXCJlbmR1cmluZyB5ZWFyIGFmdGVyIHllYXIsXCIgd2hpY2ggbWF0Y2hlcyBkZWNhZGVzIG9mIGluZmx1ZW5jZSByYXRoZXIgdGhhbiB0aGUgcmVqZWN0ZWQgbGFiZWwuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVjaXNpb25FeHBsYW5hdGlvbjogJ1wiRXBoZW1lcmFsXCIgbWF0Y2hlcyBcImRpc2NhcmRlZCB3aXRoaW4gYSB3ZWVrXCIgaW5zaWRlIHRoZSBcIkZhciBmcm9tIGJlaW5nXCIgY29udHJhc3QgZnJhbWUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXJjaC1wYXNzaXZlJyxcbiAgICBkb21haW46ICdVcmJhbiBBcmNoaXRlY3R1cmUnLFxuICAgIHRpdGxlOiAnUGFzc2l2ZSBUaGVybWFsIENvdXJ0eWFyZHMnLFxuICAgIGRpZmZpY3VsdHk6ICdNYXN0ZXInLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJ0dsYXNzLWN1cnRhaW4gc2t5c2NyYXBlcnMgaW4gYXJpZCBjaXRpZXMgcmVseSBoZWF2aWx5IG9uIG1lY2hhbmljYWwgY2hpbGxlcnMgdGhhdCBzdHJhaW4gbXVuaWNpcGFsIHBvd2VyIGdyaWRzIGR1cmluZyBzdW1tZXIgaGVhdHdhdmVzLiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMScsXG4gICAgICAgIHRleHQ6ICdDb252ZXJzZWx5JyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnLCB2ZXJuYWN1bGFyIGFkb2JlIGNvdXJ0eWFyZHMgcGFpciB0aGljayB0aGVybWFsLW1hc3Mgd2FsbHMgd2l0aCBzaGFkZWQgd2F0ZXIgYmFzaW5zIHRvICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnYmxhbmsnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICB0ZXh0OiAnIG1pZGRheSBoZWF0IHdpdGhvdXQgYSBzaW5nbGUga2lsb3dhdHQgb2YgZWxlY3RyaWNpdHkuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MyJyxcbiAgICAgICAgdGV4dDogJ1RoZXJtYWwgaW1hZ2luZycsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogZmFsc2UsXG4gICAgICAgIGRpc3RyYWN0b3JIaW50OiAnVGhpcyBuYW1lcyB0aGUgbWVhc3VyZW1lbnQgdG9vbCBpbiBzZW50ZW5jZSAzLCBub3QgdGhlIHBpdm90IHdvcmQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyBjb25maXJtcyBpbmRvb3IgdGVtcGVyYXR1cmVzIHN0YXlpbmcgdHdlbHZlIGRlZ3JlZXMgY29vbGVyIHRoYW4gc3Vycm91bmRpbmcgYXNwaGFsdCBzdHJlZXRzLiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2NsdWUnLFxuICAgICAgICBjbHVlSWQ6ICdjMycsXG4gICAgICAgIHRleHQ6ICdJbnNwaXJlZCBieSB0aGlzIGVmZmljaWVuY3knLFxuICAgICAgICBpc1RhcmdldENsdWU6IGZhbHNlLFxuICAgICAgICBkaXN0cmFjdG9ySGludDogJ0Nvbm5lY3RzIHRoZSBmaW5kaW5nIHRvIG1vZGVybiBjaXZpYyBjb2RlcyBpbiB0aGUgZmluYWwgc2VudGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJywgY29udGVtcG9yYXJ5IHRyYW5zaXQgaHVicyBpbmNyZWFzaW5nbHkgaW50ZWdyYXRlIHJlY2Vzc2VkIHdpbmQtY2F0Y2hlcnMgaW50byBzdGVlbCBmcmFtZXMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjbHVlRXhwbGFuYXRpb246ICdcIkNvbnZlcnNlbHlcIiBjb250cmFzdHMgZ3JpZC1zdHJhaW5pbmcgY2hpbGxlcnMgd2l0aCBwYXNzaXZlIGFyY2hpdGVjdHVyZSB0aGF0IHJlZHVjZXMgbWlkZGF5IGhlYXQgbmF0dXJhbGx5LicsXG4gICAgZGlyZWN0aW9uOiAnbmVnYXRpdmUnLFxuICAgIGRpcmVjdGlvblJlYXNvbjogJ0NvbnRyYXN0ICgtKTogcGFzc2l2ZSBjb3VydHlhcmRzIGxlc3NlbiBvciBzb2Z0ZW4gaW50ZW5zZSBtaWRkYXkgaGVhdCB3aXRob3V0IG1lY2hhbmljYWwgY29vbGluZy4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhJyxcbiAgICAgICAgd29yZDogJ2FtZWxpb3JhdGUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnQ29sbG9jYXRpb24gVHJhcCcsXG4gICAgICAgIHJlYXNvbjogJ1VzdWFsbHkgcGFpcnMgd2l0aCBzb2NpYWwgY29uZGl0aW9ucyBvciBwcm9ibGVtcywgbGVzcyBpZGlvbWF0aWMgZm9yIHBoeXNpY2FsIHRoZXJtYWwgbG9hZCB0aGFuIFwibWl0aWdhdGUuXCInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiJyxcbiAgICAgICAgd29yZDogJ21pdGlnYXRlJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAndi4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0V4YWN0IHRlY2huaWNhbCBjb2xsb2NhdGlvbjogYXJjaGl0ZWN0dXJlIFwibWl0aWdhdGVzIG1pZGRheSBoZWF0XCIgYnkgcmVkdWNpbmcgaXRzIHNldmVyaXR5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MnLFxuICAgICAgICB3b3JkOiAnYW1wbGlmeScsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ3YuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdHJhcFR5cGU6ICdXcm9uZyBQb2xhcml0eScsXG4gICAgICAgIHJlYXNvbjogJ01lYW5zIFwiaW5jcmVhc2UgaW50ZW5zaXR5LFwiIGNvbnRyYWRpY3RpbmcgdGhlIHR3ZWx2ZS1kZWdyZWUgY29vbGluZyBlZmZlY3QuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZCcsXG4gICAgICAgIHdvcmQ6ICdjb25zY3JpcHQnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICd2LicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnT2ZmLVJlZ2lzdGVyJyxcbiAgICAgICAgcmVhc29uOiAnTWVhbnMgXCJlbmxpc3QgY29tcHVsc29yaWx5LFwiIGNvbXBsZXRlbHkgdW5yZWxhdGVkIHRvIHRoZXJtYWwgZW5naW5lZXJpbmcuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVjaXNpb25FeHBsYW5hdGlvbjogJ1wiTWl0aWdhdGVcIiBpcyB0aGUgZ29sZC1zdGFuZGFyZCBTQVQvQUNUIHZlcmIgZm9yIHJlZHVjaW5nIGVudmlyb25tZW50YWwgc3RyZXNzIG9yIGhlYXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmV1cm8tc2xlZXAnLFxuICAgIGRvbWFpbjogJ05ldXJvYmlvbG9neScsXG4gICAgdGl0bGU6ICdTeW5hcHRpYyBQcnVuaW5nIER1cmluZyBEZWVwIFNsZWVwJyxcbiAgICBkaWZmaWN1bHR5OiAnTWFzdGVyJyxcbiAgICBzZWdtZW50czogW1xuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICdEdXJpbmcgd2FraW5nIGhvdXJzLCBsZWFybmluZyBuZXcgbW90b3Igc2tpbGxzIHN0cmVuZ3RoZW5zIHRob3VzYW5kcyBvZiBjb3J0aWNhbCBzeW5hcHNlcyBzaW11bHRhbmVvdXNseSwgY29uc3VtaW5nIHN1YnN0YW50aWFsIG1ldGFib2xpYyBlbmVyZ3kuICcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnY2x1ZScsXG4gICAgICAgIGNsdWVJZDogJ2MxJyxcbiAgICAgICAgdGV4dDogJ1JhdGhlciB0aGFuJyxcbiAgICAgICAgaXNUYXJnZXRDbHVlOiBmYWxzZSxcbiAgICAgICAgZGlzdHJhY3RvckhpbnQ6ICdDaGVjayB0aGUgZXhhY3QgbW9kaWZpZXIgZnJhbWluZyB0aGUgbnVhbmNlZCByb2xlIG9mIHNsb3ctd2F2ZSBzbGVlcCBpbiBzZW50ZW5jZSAyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcgZXJhc2luZyBhbGwgZGF5dGltZSBnYWlucywgc2xvdy13YXZlIHNsZWVwIHBsYXlzIGEgJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdjbHVlJyxcbiAgICAgICAgY2x1ZUlkOiAnYzInLFxuICAgICAgICB0ZXh0OiAnZGVsaWNhdGVseSBzZWxlY3RpdmUnLFxuICAgICAgICBpc1RhcmdldENsdWU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcgcm9sZSwgdHJpbW1pbmcgd2VhayBiYWNrZ3JvdW5kIGNvbm5lY3Rpb25zIHNvIHZpdGFsIHBhdGh3YXlzIHJlbWFpbiAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2JsYW5rJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd0ZXh0JyxcbiAgICAgICAgdGV4dDogJyB3aXRob3V0IG92ZXJsb2FkaW5nIG5ldXJhbCBjaXJjdWl0cy4gJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdjbHVlJyxcbiAgICAgICAgY2x1ZUlkOiAnYzMnLFxuICAgICAgICB0ZXh0OiAnSW4gcm9kZW50IGltYWdpbmcgc3R1ZGllcycsXG4gICAgICAgIGlzVGFyZ2V0Q2x1ZTogZmFsc2UsXG4gICAgICAgIGRpc3RyYWN0b3JIaW50OiAnSW50cm9kdWNlcyBleHBlcmltZW50YWwgZXZpZGVuY2UgYWZ0ZXIgdGhlIGJsYW5rLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAndGV4dCcsXG4gICAgICAgIHRleHQ6ICcsIGRlbmRyaXRpYyBzcGluZXMgdGllZCB0byBwcmFjdGljZWQgdGFza3Mgc3RheWVkIGludGFjdCB3aGlsZSBub2lzeSBuZWlnaGJvcnMgc2hyYW5rIGJ5IHR3ZW50eSBwZXJjZW50LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2x1ZUV4cGxhbmF0aW9uOiAnXCJkZWxpY2F0ZWx5IHNlbGVjdGl2ZVwiIHNpZ25hbHMgYSBiYWxhbmNlZCwgbnVhbmNlZCBwcmVzZXJ2YXRpb24gb2YgZXNzZW50aWFsIHBhdGh3YXlzIGFsb25nc2lkZSBwcnVuaW5nLicsXG4gICAgZGlyZWN0aW9uOiAnbmV1dHJhbCcsXG4gICAgZGlyZWN0aW9uUmVhc29uOiAnTnVhbmNlICg9KTogc2xlZXAgbmVpdGhlciBlcmFzZXMgZXZlcnl0aGluZyBub3Iga2VlcHMgZXZlcnl0aGluZ1x1MjAxNHZpdGFsIHBhdGh3YXlzIHN0YXkgZGlzdGluY3QgYW5kIGZ1bmN0aW9uYWwuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYScsXG4gICAgICAgIHdvcmQ6ICdzYWxpZW50JyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnRXhhY3QgbmV1cm9iaW9sb2d5IG51YW5jZTogXCJzYWxpZW50XCIgbWVhbnMgcHJvbWluZW50IGFuZCBkaXN0aW5jdCBhZ2FpbnN0IHBydW5lZCBiYWNrZ3JvdW5kIG5vaXNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2InLFxuICAgICAgICB3b3JkOiAnb2Jzb2xldGUnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdhZGouJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgdHJhcFR5cGU6ICdXcm9uZyBQb2xhcml0eScsXG4gICAgICAgIHJlYXNvbjogJ01lYW5zIFwib3V0ZGF0ZWQgb3IgZGlzY2FyZGVkLFwiIGNvbnRyYWRpY3RpbmcgXCJzdGF5ZWQgaW50YWN0LlwiJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYycsXG4gICAgICAgIHdvcmQ6ICdzdXBlcmZsdW91cycsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2Fkai4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICB0cmFwVHlwZTogJ1dyb25nIFBvbGFyaXR5JyxcbiAgICAgICAgcmVhc29uOiAnRGVzY3JpYmVzIHRoZSBub2lzeSBiYWNrZ3JvdW5kIGNvbm5lY3Rpb25zIGJlaW5nIHRyaW1tZWQsIG5vdCB0aGUgdml0YWwgcGF0aHdheXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZCcsXG4gICAgICAgIHdvcmQ6ICdib2lzdGVyb3VzJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIHRyYXBUeXBlOiAnT2ZmLVJlZ2lzdGVyJyxcbiAgICAgICAgcmVhc29uOiAnTWVhbnMgXCJyb3dkeSBhbmQgbm9pc3lcIlx1MjAxNHdyb25nIHJlZ2lzdGVyIGZvciBjb3J0aWNhbCBuZXVyYWwgcGF0aHdheXMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwcmVjaXNpb25FeHBsYW5hdGlvbjogJ1wiU2FsaWVudFwiIHByZWNpc2VseSBjb252ZXlzIGhvdyB2aXRhbCBuZXVyYWwgcGF0aHdheXMgc3RhbmQgb3V0IGNsZWFubHkgYWZ0ZXIgc2VsZWN0aXZlIHBydW5pbmcuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMYWJDYW52YXNGeCB9IGZyb20gJy4vY2FudmFzRngnO1xuaW1wb3J0IHsgUEFTU0FHRVMgfSBmcm9tICcuL3Bhc3NhZ2VzJztcbmltcG9ydCB0eXBlIHtcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExvZ2ljRGlyZWN0aW9uLFxuICBQYWNlTW9kZSxcbiAgUGFzc2FnZUl0ZW0sXG4gIFJvdW5kUmVjb3JkLFxuICBTYXZlZFN0YXRzLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3RlcFBoYXNlLFxuICBWb2NhYkNob2ljZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFBBQ0VfU0VDT05EUzogUmVjb3JkPFBhY2VNb2RlLCBudW1iZXI+ID0ge1xuICBjYWxtOiA2NSxcbiAgc3RhbmRhcmQ6IDUwLFxuICBibGl0ejogMzUsXG59O1xuXG5jb25zdCBERUZBVUxUX1NBVkVEOiBTYXZlZFN0YXRzID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIHNlc3Npb25zQ29tcGxldGVkOiAwLFxuICBiZXN0QWNjdXJhY3k6IDAsXG59O1xuXG5jbGFzcyBMZXhpY29uTG9naWNMb2NrR2FtZSB7XG4gIHByaXZhdGUgYXVkaW86IExhYkF1ZGlvO1xuICBwcml2YXRlIGZ4OiBMYWJDYW52YXNGeDtcbiAgcHJpdmF0ZSBmeENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZnhDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGFjZU1vZGU6IFBhY2VNb2RlID0gJ3N0YW5kYXJkJztcbiAgcHJpdmF0ZSBkZWNrOiBQYXNzYWdlSXRlbVtdID0gW107XG4gIHByaXZhdGUgcm91bmRJbmRleCA9IDA7XG4gIHByaXZhdGUgc3RlcDogU3RlcFBoYXNlID0gJ2NsdWUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjb25maWRlbmNlID0gNzA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBtYXhTdHJlYWsgPSAwO1xuICBwcml2YXRlIHRpbWVMZWZ0ID0gNTA7XG4gIHByaXZhdGUgbWF4VGltZSA9IDUwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNhdmVkOiBTYXZlZFN0YXRzID0geyAuLi5ERUZBVUxUX1NBVkVEIH07XG5cbiAgLy8gUGVyLXJvdW5kIHRyYWNraW5nXG4gIHByaXZhdGUgcm91bmRNaXN0YWtlcyA9IDA7XG4gIHByaXZhdGUgZWxpbWluYXRlZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHJldmVhbGVkUmVhc29ucyA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG4gIHByaXZhdGUgbG9ja2VkQ2x1ZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjaG9zZW5EaXJlY3Rpb246IExvZ2ljRGlyZWN0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbG9ja2VkQ2hvaWNlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0ZXAxSWRsZVRpbWUgPSAwO1xuICBwcml2YXRlIGF1dG9QdWxzZVRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUaWNrU2Vjb25kID0gLTE7XG4gIHByaXZhdGUgcmVjb3JkczogUm91bmRSZWNvcmRbXSA9IFtdO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY3JlZW5UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JlZW4tdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY3JlZW5QbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmVlbi1wbGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NyZWVuU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JlZW4tc3VtbWFyeScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkUm91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQ29uZmlkZW5jZVBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29uZmlkZW5jZS1wY3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRCb29zdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib29zdC1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmZpZGVuY2VGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmZpZGVuY2UtZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xvY2tQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nsb2NrLXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGVwUGlsbHMgPSBbXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtcGlsbC0xJykgYXMgSFRNTEVsZW1lbnQsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtcGlsbC0yJykgYXMgSFRNTEVsZW1lbnQsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0ZXAtcGlsbC0zJykgYXMgSFRNTEVsZW1lbnQsXG4gIF07XG5cbiAgcHJpdmF0ZSBwYXNzYWdlRG9tYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhc3NhZ2UtZG9tYWluJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFzc2FnZURpZmZpY3VsdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFzc2FnZS1kaWZmaWN1bHR5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFzc2FnZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhc3NhZ2UtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXNzYWdlQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXNzYWdlLWJvZHknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NYWduaWZpZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1hZ25pZmllcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRpcmVjdGlvblBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpcmVjdGlvbi1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRpclN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXItc3RhdHVzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGlyQnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5kaXItYnRuJykpO1xuXG4gIHByaXZhdGUgdm9jYWJQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZvY2FiU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZvY2FiLXN0YXR1cycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZvY2FiR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi1ncmlkJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aXRsZVJlY29yZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtcmVjb3JkcycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlY0hpZ2hTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWMtaGlnaC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlY0Jlc3RBY2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVjLWJlc3QtYWNjJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdW1TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1BY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tYWNjdXJhY3knKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1QYWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1wYWNlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zdHJlYWsnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1OZXdCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1uZXctYmVzdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlMb2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1sb2cnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBiZ0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmZ4Q2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z4LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGZ4Q3R4ID0gdGhpcy5meENhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghZnhDdHgpIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgb3ZlcmxheSBGWCBjYW52YXMgY29udGV4dCcpO1xuICAgIHRoaXMuZnhDdHggPSBmeEN0eDtcblxuICAgIHRoaXMuYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiAgICB0aGlzLmZ4ID0gbmV3IExhYkNhbnZhc0Z4KGJnQ2FudmFzKTtcbiAgICB0aGlzLnN5bmNPdmVybGF5Q2FudmFzU2l6ZSgpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5oeWRyYXRlU2F2ZWRTdGF0cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmVkU3RhdHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkU3RhdHM+KCdsZXhpY29uX2xvZ2ljX3N0YXRzJywgREVGQVVMVF9TQVZFRCk7XG4gICAgdGhpcy5zYXZlZCA9IHtcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdz8uaGlnaFNjb3JlKSA/IHJhdy5oaWdoU2NvcmUgOiAwLFxuICAgICAgc2Vzc2lvbnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXc/LnNlc3Npb25zQ29tcGxldGVkKSA/IHJhdy5zZXNzaW9uc0NvbXBsZXRlZCA6IDAsXG4gICAgICBiZXN0QWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShyYXc/LmJlc3RBY2N1cmFjeSkgPyByYXcuYmVzdEFjY3VyYWN5IDogMCxcbiAgICB9O1xuICAgIHRoaXMudXBkYXRlVGl0bGVSZWNvcmRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpdGxlUmVjb3JkcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlZC5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlUmVjb3Jkcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVjSGlnaFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2F2ZWQuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMucmVjQmVzdEFjYy50ZXh0Q29udGVudCA9IGAke3RoaXMuc2F2ZWQuYmVzdEFjY3VyYWN5fSVgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY092ZXJsYXlDYW52YXNTaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5meENhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodyAqIGRwcik7XG4gICAgdGhpcy5meENhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGggKiBkcHIpO1xuICAgIHRoaXMuZnhDYW52YXMuc3R5bGUud2lkdGggPSBgJHt3fXB4YDtcbiAgICB0aGlzLmZ4Q2FudmFzLnN0eWxlLmhlaWdodCA9IGAke2h9cHhgO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLmZ4LnJlc2l6ZSgpO1xuICAgICAgdGhpcy5zeW5jT3ZlcmxheUNhbnZhc1NpemUoKTtcbiAgICAgIHRoaXMucmVmcmVzaExvZ2ljQXJyb3coZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYXNzYWdlQm9keS5hZGRFdmVudExpc3RlbmVyKCdzY3JvbGwnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlZnJlc2hMb2dpY0Fycm93KGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHAnKT8uYWRkRXZlbnRMaXN0ZW5lcignc2Nyb2xsJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZWZyZXNoTG9naWNBcnJvdyhmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBQYWNlIHNlbGVjdG9yXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5wYWNlLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBjb25zdCBtb2RlID0gYnRuLmRhdGFzZXQucGFjZSBhcyBQYWNlTW9kZSB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKG1vZGUgJiYgUEFDRV9TRUNPTkRTW21vZGVdKSB7XG4gICAgICAgICAgdGhpcy5wYWNlTW9kZSA9IG1vZGU7XG4gICAgICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnBhY2UtYnRuJykuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKSk7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgLyBQbGF5IEFnYWluIC8gVGl0bGUgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zdGFydFNlc3Npb24odGhpcy5wYWNlTW9kZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zdGFydFNlc3Npb24odGhpcy5wYWNlTW9kZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhY2stdGl0bGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zaG93VGl0bGUoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIE1hZ25pZmllciBwdWxzZSBoaW50XG4gICAgdGhpcy5idG5NYWduaWZpZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy50cmlnZ2VyTWFnbmlmaWVyUHVsc2UodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBEaXJlY3Rpb24gcHJlZGljdGlvbiBidXR0b25zXG4gICAgdGhpcy5kaXJCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBjb25zdCBkaXIgPSBidG4uZGF0YXNldC5kaXIgYXMgTG9naWNEaXJlY3Rpb24gfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChkaXIpIHRoaXMuaGFuZGxlRGlyZWN0aW9uQ2hvaWNlKGRpciwgYnRuKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gTmV4dCBwYXNzYWdlIGJ1dHRvblxuICAgIHRoaXMuYnRuTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmFkdmFuY2VSb3VuZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRTZXNzaW9uKHRoaXMucGFjZU1vZGUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLnN0ZXAgPT09ICdjbHVlJyAmJiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnRyaWdnZXJNYWduaWZpZXJQdWxzZSh0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGVwID09PSAnZGlyZWN0aW9uJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICcxJyB8fCBlLmtleSA9PT0gJysnKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVEaXJlY3Rpb25DaG9pY2UoJ3Bvc2l0aXZlJywgdGhpcy5kaXJCdXR0b25zWzBdKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInIHx8IGUua2V5ID09PSAnLScpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZURpcmVjdGlvbkNob2ljZSgnbmVnYXRpdmUnLCB0aGlzLmRpckJ1dHRvbnNbMV0pO1xuICAgICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMycgfHwgZS5rZXkgPT09ICc9Jykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlRGlyZWN0aW9uQ2hvaWNlKCduZXV0cmFsJywgdGhpcy5kaXJCdXR0b25zWzJdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICgodGhpcy5zdGVwID09PSAncmVzb2x2ZWQnIHx8IHRoaXMuc3RlcCA9PT0gJ3RpbWVvdXQnKSAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFkdmFuY2VSb3VuZCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ211dGVkJywgbXV0ZWQpO1xuICAgIHRoaXMubXV0ZUljb24udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmZ4LmNsZWFyTG9naWNBcnJvdygpO1xuICAgIHRoaXMuZnguc2V0VXJnZW5jeSgwKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjcmVlblBsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zY3JlZW5TdW1tYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NyZWVuVGl0bGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51cGRhdGVUaXRsZVJlY29yZHMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNlc3Npb24obW9kZTogUGFjZU1vZGUgPSB0aGlzLnBhY2VNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5wYWNlTW9kZSA9IG1vZGU7XG4gICAgdGhpcy5tYXhUaW1lID0gUEFDRV9TRUNPTkRTW21vZGVdO1xuICAgIHRoaXMuZGVjayA9IFsuLi5QQVNTQUdFU107XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNvbmZpZGVuY2UgPSA3MDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5tYXhTdHJlYWsgPSAwO1xuICAgIHRoaXMucmVjb3JkcyA9IFtdO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG5cbiAgICB0aGlzLnNjcmVlblRpdGxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NyZWVuU3VtbWFyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjcmVlblBsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmxvYWRSb3VuZCgwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudFBhc3NhZ2UoKTogUGFzc2FnZUl0ZW0ge1xuICAgIHJldHVybiB0aGlzLmRlY2tbTWF0aC5taW4odGhpcy5yb3VuZEluZGV4LCB0aGlzLmRlY2subGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUm91bmQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm91bmRJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRQYXNzYWdlKCk7XG5cbiAgICB0aGlzLnN0ZXAgPSAnY2x1ZSc7XG4gICAgdGhpcy50aW1lTGVmdCA9IHRoaXMubWF4VGltZTtcbiAgICB0aGlzLmxhc3RUaWNrU2Vjb25kID0gTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpO1xuICAgIHRoaXMucm91bmRNaXN0YWtlcyA9IDA7XG4gICAgdGhpcy5lbGltaW5hdGVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5yZXZlYWxlZFJlYXNvbnMuY2xlYXIoKTtcbiAgICB0aGlzLmxvY2tlZENsdWVJZCA9IG51bGw7XG4gICAgdGhpcy5jaG9zZW5EaXJlY3Rpb24gPSBudWxsO1xuICAgIHRoaXMubG9ja2VkQ2hvaWNlSWQgPSBudWxsO1xuICAgIHRoaXMuc3RlcDFJZGxlVGltZSA9IDA7XG4gICAgdGhpcy5hdXRvUHVsc2VUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAgIHRoaXMuZnguY2xlYXJMb2dpY0Fycm93KCk7XG4gICAgdGhpcy5meC5zZXRVcmdlbmN5KDApO1xuXG4gICAgLy8gSGVhZGVyIG1ldGFkYXRhXG4gICAgdGhpcy5wYXNzYWdlRG9tYWluLnRleHRDb250ZW50ID0gaXRlbS5kb21haW47XG4gICAgdGhpcy5wYXNzYWdlRGlmZmljdWx0eS50ZXh0Q29udGVudCA9IGl0ZW0uZGlmZmljdWx0eTtcbiAgICB0aGlzLnBhc3NhZ2VUaXRsZS50ZXh0Q29udGVudCA9IGl0ZW0udGl0bGU7XG4gICAgdGhpcy5idG5NYWduaWZpZXIuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0bk5leHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICAvLyBSZW5kZXIgNC1zZW50ZW5jZSBwYXNzYWdlXG4gICAgdGhpcy5yZW5kZXJQYXNzYWdlKGl0ZW0pO1xuXG4gICAgLy8gUmVzZXQgU3RlcCAyICYgU3RlcCAzIHBhbmVsc1xuICAgIHRoaXMucmVzZXREaXJlY3Rpb25QYW5lbCgpO1xuICAgIHRoaXMucmVuZGVyVm9jYWJQYW5lbChpdGVtKTtcbiAgICB0aGlzLnVwZGF0ZVN0ZXBVSSgpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAnaW5mbycsXG4gICAgICAnU1RFUCAxJyxcbiAgICAgICdDbGljayB0aGUgZXhhY3QgY29udHJhc3Qgb3Igc3VwcG9ydCBjbHVlIGluIHRoZSBwYXNzYWdlIHRoYXQgY29udHJvbHMgdGhlIGJsYW5rLicsXG4gICAgKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQYXNzYWdlKGl0ZW06IFBhc3NhZ2VJdGVtKTogdm9pZCB7XG4gICAgdGhpcy5wYXNzYWdlQm9keS5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiBpdGVtLnNlZ21lbnRzKSB7XG4gICAgICBpZiAoc2VnLnR5cGUgPT09ICd0ZXh0JyAmJiBzZWcudGV4dCkge1xuICAgICAgICB0aGlzLnBhc3NhZ2VCb2R5LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKHNlZy50ZXh0KSk7XG4gICAgICB9IGVsc2UgaWYgKHNlZy50eXBlID09PSAnY2x1ZScgJiYgc2VnLmNsdWVJZCAmJiBzZWcudGV4dCkge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjbHVlLXRva2VuJztcbiAgICAgICAgYnRuLmRhdGFzZXQuY2x1ZUlkID0gc2VnLmNsdWVJZDtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gc2VnLnRleHQ7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlQ2x1ZUNsaWNrKHNlZy5jbHVlSWQhLCBCb29sZWFuKHNlZy5pc1RhcmdldENsdWUpLCBzZWcuZGlzdHJhY3RvckhpbnQsIGJ0bik7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnBhc3NhZ2VCb2R5LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9IGVsc2UgaWYgKHNlZy50eXBlID09PSAnYmxhbmsnKSB7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHNwYW4uaWQgPSAndGFyZ2V0LWJsYW5rJztcbiAgICAgICAgc3Bhbi5jbGFzc05hbWUgPSAnYmxhbmstc2xvdCc7XG4gICAgICAgIHNwYW4udGV4dENvbnRlbnQgPSAnWyBfX19fXyBdJztcbiAgICAgICAgdGhpcy5wYXNzYWdlQm9keS5hcHBlbmRDaGlsZChzcGFuKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNsdWVDbGljayhcbiAgICBjbHVlSWQ6IHN0cmluZyxcbiAgICBpc1RhcmdldDogYm9vbGVhbixcbiAgICBkaXN0cmFjdG9ySGludDogc3RyaW5nIHwgdW5kZWZpbmVkLFxuICAgIGVsOiBIVE1MQnV0dG9uRWxlbWVudCxcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ2NsdWUnKSByZXR1cm47XG5cbiAgICBpZiAoaXNUYXJnZXQpIHtcbiAgICAgIHRoaXMubG9ja2VkQ2x1ZUlkID0gY2x1ZUlkO1xuICAgICAgdGhpcy5zdGVwID0gJ2RpcmVjdGlvbic7XG4gICAgICB0aGlzLmJ0bk1hZ25pZmllci5kaXNhYmxlZCA9IHRydWU7XG5cbiAgICAgIC8vIFN0eWxlIHRva2Vuc1xuICAgICAgdGhpcy5wYXNzYWdlQm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNsdWUtdG9rZW4nKS5mb3JFYWNoKCh0b2spID0+IHtcbiAgICAgICAgdG9rLmNsYXNzTGlzdC5yZW1vdmUoJ3B1bHNpbmcnLCAnd3JvbmctY2x1ZScpO1xuICAgICAgICBpZiAodG9rLmRhdGFzZXQuY2x1ZUlkID09PSBjbHVlSWQpIHtcbiAgICAgICAgICB0b2suY2xhc3NMaXN0LmFkZCgnbG9ja2VkLWNsdWUnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0b2suY2xhc3NMaXN0LmFkZCgnaW5hY3RpdmUnKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsdWVMb2NrKCk7XG4gICAgICB0aGlzLmFkanVzdENvbmZpZGVuY2UoNCwgJys0JScpO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLnJlZnJlc2hMb2dpY0Fycm93KHRydWUpO1xuXG4gICAgICBjb25zdCByZWN0ID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLmZ4LnNwYXduTWFnbmlmaWVyUHVsc2UocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSwgJyMxMEI5ODEnKTtcblxuICAgICAgY29uc3QgaXRlbSA9IHRoaXMuY3VycmVudFBhc3NhZ2UoKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ3N1Y2Nlc3MnLCAnQ0xVRSBMT0NLRUQnLCBgJHtpdGVtLmNsdWVFeHBsYW5hdGlvbn0gTm93IHByZWRpY3QgdGhlIGJsYW5rJ3MgZGlyZWN0aW9uLmApO1xuICAgICAgdGhpcy51bmxvY2tEaXJlY3Rpb25QYW5lbCgpO1xuICAgICAgdGhpcy51cGRhdGVTdGVwVUkoKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm91bmRNaXN0YWtlcysrO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3JOdWRnZSgpO1xuICAgICAgdGhpcy5hZGp1c3RDb25maWRlbmNlKC00KTtcbiAgICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nLWNsdWUnKTtcbiAgICAgIHZvaWQgZWwub2Zmc2V0V2lkdGg7IC8vIHRyaWdnZXIgcmVmbG93IGZvciBhbmltYXRpb25cbiAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ3dyb25nLWNsdWUnKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgJ0NIRUNLIFNJR05BTCcsXG4gICAgICAgIGRpc3RyYWN0b3JIaW50IHx8ICdOb3QgdGhlIHByaW1hcnkgbG9naWNhbCBoaW5nZSBmb3IgdGhlIGJsYW5rXHUyMDE0c2NhbiBmb3IgYSBjb250cmFzdCBvciBzdXBwb3J0IGNvbm5lY3Rvci4nLFxuICAgICAgKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTWFnbmlmaWVyUHVsc2UodXNlckluaXRpYXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0ZXAgIT09ICdjbHVlJykgcmV0dXJuO1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRQYXNzYWdlKCk7XG4gICAgY29uc3QgdGFyZ2V0U2VnID0gaXRlbS5zZWdtZW50cy5maW5kKChzKSA9PiBzLnR5cGUgPT09ICdjbHVlJyAmJiBzLmlzVGFyZ2V0Q2x1ZSk7XG4gICAgaWYgKCF0YXJnZXRTZWc/LmNsdWVJZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdGFyZ2V0RWwgPSB0aGlzLnBhc3NhZ2VCb2R5LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1jbHVlLWlkPVwiJHt0YXJnZXRTZWcuY2x1ZUlkfVwiXWApO1xuICAgIGlmICghdGFyZ2V0RWwpIHJldHVybjtcblxuICAgIGNvbnN0IHJlY3QgPSB0YXJnZXRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLmZ4LnNwYXduTWFnbmlmaWVyUHVsc2UocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSwgJyMyMkQzRUUnKTtcbiAgICB0YXJnZXRFbC5jbGFzc0xpc3QuYWRkKCdwdWxzaW5nJyk7XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGFyZ2V0RWwuY2xhc3NMaXN0LnJlbW92ZSgncHVsc2luZycpLCAyMjAwKTtcblxuICAgIGlmICh1c2VySW5pdGlhdGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlNYWduaWZpZXJQdWxzZSgpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjaygnaW5mbycsICdNQUdOSUZJRVIgUFVMU0UnLCAnU2lnbmFsIGNvbm5lY3RvciBoaWdobGlnaHRlZFx1MjAxNGNsaWNrIGl0IHRvIGFuY2hvciB0aGUgbG9naWMgYXJyb3cuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldERpcmVjdGlvblBhbmVsKCk6IHZvaWQge1xuICAgIHRoaXMuZGlyZWN0aW9uUGFuZWwuY2xhc3NMaXN0LmFkZCgnbG9ja2VkJyk7XG4gICAgdGhpcy5kaXJlY3Rpb25QYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUtc3RlcCcpO1xuICAgIHRoaXMuZGlyU3RhdHVzLnRleHRDb250ZW50ID0gJ0xPQ0tFRCBcdTAwQjcgU1RFUCAxJztcbiAgICB0aGlzLmRpclN0YXR1cy5jbGFzc05hbWUgPSAnbG9jay10YWcnO1xuICAgIHRoaXMuZGlyQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQtY29ycmVjdCcsICdzZWxlY3RlZC13cm9uZycpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tEaXJlY3Rpb25QYW5lbCgpOiB2b2lkIHtcbiAgICB0aGlzLmRpcmVjdGlvblBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2xvY2tlZCcpO1xuICAgIHRoaXMuZGlyZWN0aW9uUGFuZWwuY2xhc3NMaXN0LmFkZCgnYWN0aXZlLXN0ZXAnKTtcbiAgICB0aGlzLmRpclN0YXR1cy50ZXh0Q29udGVudCA9ICdBQ1RJVkUgXHUwMEI3IFBSRURJQ1QnO1xuICAgIHRoaXMuZGlyU3RhdHVzLmNsYXNzTmFtZSA9ICdsb2NrLXRhZyB1bmxvY2tlZCc7XG4gICAgdGhpcy5kaXJCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURpcmVjdGlvbkNob2ljZShkaXI6IExvZ2ljRGlyZWN0aW9uLCBidG46IEhUTUxCdXR0b25FbGVtZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ2RpcmVjdGlvbicpIHJldHVybjtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50UGFzc2FnZSgpO1xuXG4gICAgaWYgKGRpciA9PT0gaXRlbS5kaXJlY3Rpb24pIHtcbiAgICAgIHRoaXMuY2hvc2VuRGlyZWN0aW9uID0gZGlyO1xuICAgICAgdGhpcy5zdGVwID0gJ3ZvY2FiJztcbiAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZC1jb3JyZWN0Jyk7XG4gICAgICB0aGlzLmRpckJ1dHRvbnMuZm9yRWFjaCgoYikgPT4gKGIuZGlzYWJsZWQgPSB0cnVlKSk7XG4gICAgICB0aGlzLmRpcmVjdGlvblBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZS1zdGVwJyk7XG4gICAgICB0aGlzLmRpclN0YXR1cy50ZXh0Q29udGVudCA9ICdMT0NLRUQgSU4nO1xuICAgICAgdGhpcy5kaXJTdGF0dXMuY2xhc3NOYW1lID0gJ2xvY2stdGFnIGRvbmUnO1xuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaXJlY3Rpb25Mb2NrKCk7XG4gICAgICB0aGlzLmFkanVzdENvbmZpZGVuY2UoNCwgJys0JScpO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLnJlZnJlc2hMb2dpY0Fycm93KGZhbHNlKTtcblxuICAgICAgdGhpcy51bmxvY2tWb2NhYlBhbmVsKCk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdzdWNjZXNzJywgJ1BPTEFSSVRZIExPQ0tFRCcsIGAke2l0ZW0uZGlyZWN0aW9uUmVhc29ufSBFbGltaW5hdGUgbnVhbmNlIHRyYXBzIG9yIGxvY2sgdGhlIHByZWNpc2lvbiB3b3JkLmApO1xuICAgICAgdGhpcy51cGRhdGVTdGVwVUkoKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm91bmRNaXN0YWtlcysrO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3JOdWRnZSgpO1xuICAgICAgdGhpcy5hZGp1c3RDb25maWRlbmNlKC01KTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZC13cm9uZycpO1xuICAgICAgdm9pZCBidG4ub2Zmc2V0V2lkdGg7XG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQtd3JvbmcnKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgJ1JFQ0hFQ0sgTE9HSUMnLFxuICAgICAgICAnUmUtcmVhZCB0aGUgbG9ja2VkIHNpZ25hbCBjbHVlXHUyMDE0ZG9lcyBpdCByZWluZm9yY2UgKCspLCByZXZlcnNlIChcdTIyMTIpLCBvciBxdWFsaWZ5ICg9KSB0aGUgaWRlYT8nLFxuICAgICAgKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJWb2NhYlBhbmVsKGl0ZW06IFBhc3NhZ2VJdGVtKTogdm9pZCB7XG4gICAgdGhpcy52b2NhYlBhbmVsLmNsYXNzTGlzdC5hZGQoJ2xvY2tlZCcpO1xuICAgIHRoaXMudm9jYWJQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUtc3RlcCcpO1xuICAgIHRoaXMudm9jYWJTdGF0dXMudGV4dENvbnRlbnQgPSAnTE9DS0VEIFx1MDBCNyBTVEVQIDInO1xuICAgIHRoaXMudm9jYWJTdGF0dXMuY2xhc3NOYW1lID0gJ2xvY2stdGFnJztcbiAgICB0aGlzLnZvY2FiR3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgY2hvaWNlIG9mIGl0ZW0uY2hvaWNlcykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndm9jYWItY2FyZCc7XG4gICAgICBjYXJkLmRhdGFzZXQuY2hvaWNlSWQgPSBjaG9pY2UuaWQ7XG5cbiAgICAgIGNvbnN0IG1haW5Sb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG1haW5Sb3cuY2xhc3NOYW1lID0gJ3ZvY2FiLWNhcmQtbWFpbic7XG5cbiAgICAgIGNvbnN0IHdvcmRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHdvcmRCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgd29yZEJ0bi5jbGFzc05hbWUgPSAndm9jYWItbG9jay1hcmVhJztcbiAgICAgIHdvcmRCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgd29yZEJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJ2b2NhYi13b3JkXCI+JHtjaG9pY2Uud29yZH08L3NwYW4+PHNwYW4gY2xhc3M9XCJ2b2NhYi1wb3NcIj4ke2Nob2ljZS5wYXJ0T2ZTcGVlY2h9PC9zcGFuPmA7XG4gICAgICB3b3JkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmhhbmRsZUxvY2tDaG9pY2UoY2hvaWNlLCBjYXJkKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBhY3Rpb25zID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBhY3Rpb25zLmNsYXNzTmFtZSA9ICd2b2NhYi1hY3Rpb25zJztcblxuICAgICAgY29uc3QgZWxpbUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgZWxpbUJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBlbGltQnRuLmNsYXNzTmFtZSA9ICdlbGltLWJ0bic7XG4gICAgICBlbGltQnRuLnRleHRDb250ZW50ID0gJ1x1MjcxNSc7XG4gICAgICBlbGltQnRuLnRpdGxlID0gJ0VsaW1pbmF0ZSBUcmFwJztcbiAgICAgIGVsaW1CdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgZWxpbUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlRWxpbWluYXRlQ2hvaWNlKGNob2ljZSwgY2FyZCk7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgbG9ja0J0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgbG9ja0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBsb2NrQnRuLmNsYXNzTmFtZSA9ICdsb2NrLWNob2ljZS1idG4nO1xuICAgICAgbG9ja0J0bi50ZXh0Q29udGVudCA9ICdMb2NrJztcbiAgICAgIGxvY2tCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgbG9ja0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlTG9ja0Nob2ljZShjaG9pY2UsIGNhcmQpO1xuICAgICAgfSk7XG5cbiAgICAgIC8vIFJpZ2h0LWNsaWNrIG9uIGNhcmQgZWxpbWluYXRlcyB0cmFwXG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NvbnRleHRtZW51JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAodGhpcy5zdGVwID09PSAndm9jYWInICYmICF0aGlzLmVsaW1pbmF0ZWRJZHMuaGFzKGNob2ljZS5pZCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlRWxpbWluYXRlQ2hvaWNlKGNob2ljZSwgY2FyZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBhY3Rpb25zLmFwcGVuZENoaWxkKGVsaW1CdG4pO1xuICAgICAgYWN0aW9ucy5hcHBlbmRDaGlsZChsb2NrQnRuKTtcbiAgICAgIG1haW5Sb3cuYXBwZW5kQ2hpbGQod29yZEJ0bik7XG4gICAgICBtYWluUm93LmFwcGVuZENoaWxkKGFjdGlvbnMpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChtYWluUm93KTtcblxuICAgICAgY29uc3QgcmVhc29uRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJlYXNvbkVsLmNsYXNzTmFtZSA9ICd2b2NhYi1yZWFzb24gaGlkZGVuJztcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQocmVhc29uRWwpO1xuXG4gICAgICB0aGlzLnZvY2FiR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVubG9ja1ZvY2FiUGFuZWwoKTogdm9pZCB7XG4gICAgdGhpcy52b2NhYlBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2xvY2tlZCcpO1xuICAgIHRoaXMudm9jYWJQYW5lbC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUtc3RlcCcpO1xuICAgIHRoaXMudm9jYWJTdGF0dXMudGV4dENvbnRlbnQgPSAnQUNUSVZFIFx1MDBCNyBFTElNSU5BVEUgT1IgTE9DSyc7XG4gICAgdGhpcy52b2NhYlN0YXR1cy5jbGFzc05hbWUgPSAnbG9jay10YWcgdW5sb2NrZWQnO1xuICAgIHRoaXMudm9jYWJHcmlkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidXR0b24nKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBiLmRpc2FibGVkID0gZmFsc2U7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUVsaW1pbmF0ZUNob2ljZShjaG9pY2U6IFZvY2FiQ2hvaWNlLCBjYXJkOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0ZXAgIT09ICd2b2NhYicgfHwgdGhpcy5lbGltaW5hdGVkSWRzLmhhcyhjaG9pY2UuaWQpKSByZXR1cm47XG5cbiAgICBpZiAoIWNob2ljZS5pc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuZWxpbWluYXRlZElkcy5hZGQoY2hvaWNlLmlkKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlUcmFwRWxpbWluYXRlKCk7XG5cbiAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnZWxpbWluYXRlZCcpO1xuICAgICAgY2FyZC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignYnV0dG9uJykuZm9yRWFjaCgoYikgPT4gKGIuZGlzYWJsZWQgPSB0cnVlKSk7XG4gICAgICB0aGlzLnNob3dDaG9pY2VSZWFzb24oY2FyZCwgY2hvaWNlKTtcblxuICAgICAgY29uc3QgcmVjdCA9IGNhcmQuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLmZ4LnNwYXduU3RyaWtlU3BhcmtzKHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUsIHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjUpO1xuXG4gICAgICBjb25zdCByZW1haW5pbmcgPSB0aGlzLmN1cnJlbnRQYXNzYWdlKCkuY2hvaWNlcy5maWx0ZXIoKGMpID0+ICF0aGlzLmVsaW1pbmF0ZWRJZHMuaGFzKGMuaWQpKTtcbiAgICAgIGlmIChyZW1haW5pbmcubGVuZ3RoID09PSAxICYmIHJlbWFpbmluZ1swXS5pc0NvcnJlY3QpIHtcbiAgICAgICAgY29uc3QgZmluYWxDYXJkID0gdGhpcy52b2NhYkdyaWQucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYFtkYXRhLWNob2ljZS1pZD1cIiR7cmVtYWluaW5nWzBdLmlkfVwiXWApO1xuICAgICAgICBpZiAoZmluYWxDYXJkKSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZVByZWNpc2lvbkxvY2socmVtYWluaW5nWzBdLCBmaW5hbENhcmQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgICAnaW5mbycsXG4gICAgICAgICAgJ1RSQVAgRUxJTUlOQVRFRCcsXG4gICAgICAgICAgYFN0cnVjayBcIiR7Y2hvaWNlLndvcmR9XCIgKCs1MCkuICR7cmVtYWluaW5nLmxlbmd0aH0gb3B0aW9ucyByZW1haW4uYCxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERlZmxlY3QgZWxpbWluYXRpbmcgdGhlIHRydWUgcHJlY2lzaW9uIHdvcmRcbiAgICAgIHRoaXMucm91bmRNaXN0YWtlcysrO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3JOdWRnZSgpO1xuICAgICAgdGhpcy5hZGp1c3RDb25maWRlbmNlKC01KTtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnJlbW92ZSgnc2hpZWxkLWRlZmxlY3QnKTtcbiAgICAgIHZvaWQgY2FyZC5vZmZzZXRXaWR0aDtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc2hpZWxkLWRlZmxlY3QnKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgJ0xPQ0sgU0hJRUxEJyxcbiAgICAgICAgYEhvbGQgb25cdTIwMTRcIiR7Y2hvaWNlLndvcmR9XCIgYWN0dWFsbHkgYWxpZ25zIHdpdGggdGhlIHBhc3NhZ2UgbG9naWMhIENoZWNrIHRoZSBvdGhlciB0cmFwcyBmaXJzdC5gLFxuICAgICAgKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMb2NrQ2hvaWNlKGNob2ljZTogVm9jYWJDaG9pY2UsIGNhcmQ6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCAhPT0gJ3ZvY2FiJyB8fCB0aGlzLmVsaW1pbmF0ZWRJZHMuaGFzKGNob2ljZS5pZCkpIHJldHVybjtcblxuICAgIGlmIChjaG9pY2UuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmNvbXBsZXRlUHJlY2lzaW9uTG9jayhjaG9pY2UsIGNhcmQpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2NraW5nIGEgdHJhcCBhdXRvLWVsaW1pbmF0ZXMgaXQgYW5kIHNob3dzIHdoeSBpdCBmYWlscyBjb2xsb2NhdGlvbi9udWFuY2VcbiAgICAgIHRoaXMucm91bmRNaXN0YWtlcysrO1xuICAgICAgdGhpcy5lbGltaW5hdGVkSWRzLmFkZChjaG9pY2UuaWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3JOdWRnZSgpO1xuICAgICAgdGhpcy5hZGp1c3RDb25maWRlbmNlKC04KTtcblxuICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdlbGltaW5hdGVkJywgJ3NoaWVsZC1kZWZsZWN0Jyk7XG4gICAgICBjYXJkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidXR0b24nKS5mb3JFYWNoKChiKSA9PiAoYi5kaXNhYmxlZCA9IHRydWUpKTtcbiAgICAgIHRoaXMuc2hvd0Nob2ljZVJlYXNvbihjYXJkLCBjaG9pY2UpO1xuXG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAnd2FybicsXG4gICAgICAgIGNob2ljZS50cmFwVHlwZSA/IGNob2ljZS50cmFwVHlwZS50b1VwcGVyQ2FzZSgpIDogJ05VQU5DRSBUUkFQJyxcbiAgICAgICAgYFwiJHtjaG9pY2Uud29yZH1cIiBmYWlscyBwcmVjaXNpb24gbG9jazogJHtjaG9pY2UucmVhc29ufWAsXG4gICAgICApO1xuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dDaG9pY2VSZWFzb24oY2FyZDogSFRNTEVsZW1lbnQsIGNob2ljZTogVm9jYWJDaG9pY2UpOiB2b2lkIHtcbiAgICBjb25zdCByZWFzb25FbCA9IGNhcmQucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oJy52b2NhYi1yZWFzb24nKTtcbiAgICBpZiAoIXJlYXNvbkVsKSByZXR1cm47XG4gICAgcmVhc29uRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKGNob2ljZS5pc0NvcnJlY3QpIHtcbiAgICAgIHJlYXNvbkVsLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInRyYXAtdGFnXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOnJnYmEoMTYsMTg1LDEyOSwwLjI1KTtjb2xvcjojNkVFN0I3O1wiPlBSRUNJU0lPTiBMT0NLPC9zcGFuPiR7Y2hvaWNlLnJlYXNvbn1gO1xuICAgIH0gZWxzZSB7XG4gICAgICByZWFzb25FbC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJ0cmFwLXRhZ1wiPiR7Y2hvaWNlLnRyYXBUeXBlIHx8ICdUUkFQJ308L3NwYW4+JHtjaG9pY2UucmVhc29ufWA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVByZWNpc2lvbkxvY2soY2hvaWNlOiBWb2NhYkNob2ljZSwgY2FyZDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXAgPSAncmVzb2x2ZWQnO1xuICAgIHRoaXMubG9ja2VkQ2hvaWNlSWQgPSBjaG9pY2UuaWQ7XG4gICAgdGhpcy5meC5zZXRVcmdlbmN5KDApO1xuXG4gICAgdGhpcy5zdHJlYWsrKztcbiAgICB0aGlzLm1heFN0cmVhayA9IE1hdGgubWF4KHRoaXMubWF4U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgY29uc3QgbXVsdGlwbGllciA9IE1hdGgubWluKDQsIDEgKyBNYXRoLmZsb29yKHRoaXMuc3RyZWFrIC8gMikpO1xuICAgIGNvbnN0IHNwZWVkQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMudGltZUxlZnQgKiA2KTtcbiAgICBjb25zdCBjbGVhbkJvbnVzID0gdGhpcy5yb3VuZE1pc3Rha2VzID09PSAwID8gMTUwIDogMDtcbiAgICBjb25zdCByb3VuZFBvaW50cyA9ICgzMDAgKyBzcGVlZEJvbnVzICsgY2xlYW5Cb251cykgKiBtdWx0aXBsaWVyO1xuICAgIHRoaXMuc2NvcmUgKz0gcm91bmRQb2ludHM7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlQcmVjaXNpb25Mb2NrKCk7XG4gICAgY29uc3QgY29uZkJvb3N0ID0gdGhpcy5yb3VuZE1pc3Rha2VzID09PSAwID8gMTIgOiA3O1xuICAgIHRoaXMuYWRqdXN0Q29uZmlkZW5jZShjb25mQm9vc3QsIGArJHtjb25mQm9vc3R9JWApO1xuXG4gICAgLy8gRmlsbCBibGFuayBpbiBnbG93aW5nIGVtZXJhbGRcbiAgICBjb25zdCBibGFua0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1ibGFuaycpO1xuICAgIGlmIChibGFua0VsKSB7XG4gICAgICBibGFua0VsLnRleHRDb250ZW50ID0gY2hvaWNlLndvcmQ7XG4gICAgICBibGFua0VsLmNsYXNzTGlzdC5hZGQoJ2ZpbGxlZCcpO1xuICAgICAgY29uc3QgYnIgPSBibGFua0VsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5meC5zcGF3blNjb3JlQnVyc3QoYnIubGVmdCArIGJyLndpZHRoICogMC41LCBici50b3AgKyBici5oZWlnaHQgKiAwLjUsIGArJHtyb3VuZFBvaW50c30gUFRTYCwgJyMxMEI5ODEnKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgd2lubmluZyBjYXJkICYgZGlzYWJsZSBhbGwgdm9jYWIgYnV0dG9uc1xuICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnbG9ja2VkLXdpbicpO1xuICAgIHRoaXMuc2hvd0Nob2ljZVJlYXNvbihjYXJkLCBjaG9pY2UpO1xuICAgIHRoaXMudm9jYWJHcmlkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidXR0b24nKS5mb3JFYWNoKChiKSA9PiAoYi5kaXNhYmxlZCA9IHRydWUpKTtcbiAgICB0aGlzLnZvY2FiUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlLXN0ZXAnKTtcbiAgICB0aGlzLnZvY2FiU3RhdHVzLnRleHRDb250ZW50ID0gJ1BSRUNJU0lPTiBMT0NLRUQnO1xuICAgIHRoaXMudm9jYWJTdGF0dXMuY2xhc3NOYW1lID0gJ2xvY2stdGFnIGRvbmUnO1xuXG4gICAgY29uc3QgY2FyZFJlY3QgPSBjYXJkLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMuZnguc3Bhd25TY29yZUJ1cnN0KGNhcmRSZWN0LmxlZnQgKyBjYXJkUmVjdC53aWR0aCAqIDAuNSwgY2FyZFJlY3QudG9wICsgY2FyZFJlY3QuaGVpZ2h0ICogMC41LCB1bmRlZmluZWQsICcjMzREMzk5Jyk7XG5cbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50UGFzc2FnZSgpO1xuICAgIHRoaXMucmVjb3Jkcy5wdXNoKHtcbiAgICAgIHBhc3NhZ2VJZDogaXRlbS5pZCxcbiAgICAgIHRpdGxlOiBpdGVtLnRpdGxlLFxuICAgICAgZG9tYWluOiBpdGVtLmRvbWFpbixcbiAgICAgIHNvbHZlZDogdHJ1ZSxcbiAgICAgIHRpbWVkT3V0OiBmYWxzZSxcbiAgICAgIHRpbWVVc2VkOiBNYXRoLm1heCgxLCB0aGlzLm1heFRpbWUgLSB0aGlzLnRpbWVMZWZ0KSxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLnJvdW5kTWlzdGFrZXMsXG4gICAgICBlbGltaW5hdGVkQ291bnQ6IHRoaXMuZWxpbWluYXRlZElkcy5zaXplLFxuICAgICAgcG9pbnRzRWFybmVkOiByb3VuZFBvaW50cyxcbiAgICAgIGNvcnJlY3RXb3JkOiBjaG9pY2Uud29yZCxcbiAgICB9KTtcblxuICAgIHRoaXMuc2V0RmVlZGJhY2soJ3N1Y2Nlc3MnLCAnUFJFQ0lTSU9OIExPQ0tFRCcsIGl0ZW0ucHJlY2lzaW9uRXhwbGFuYXRpb24pO1xuICAgIHRoaXMuYnRuTmV4dC50ZXh0Q29udGVudCA9IHRoaXMucm91bmRJbmRleCA+PSB0aGlzLmRlY2subGVuZ3RoIC0gMSA/ICdWaWV3IFJlcG9ydCBcdTIxOTInIDogJ05leHQgUGFzc2FnZSBcdTIxOTInO1xuICAgIHRoaXMuYnRuTmV4dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVwZGF0ZVN0ZXBVSSgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5yZWZyZXNoTG9naWNBcnJvdyhmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRpbWVvdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RlcCA9PT0gJ3Jlc29sdmVkJyB8fCB0aGlzLnN0ZXAgPT09ICd0aW1lb3V0JykgcmV0dXJuO1xuICAgIHRoaXMuc3RlcCA9ICd0aW1lb3V0JztcbiAgICB0aGlzLnRpbWVMZWZ0ID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5meC5zZXRVcmdlbmN5KDApO1xuICAgIHRoaXMuYXVkaW8ucGxheVRpbWVvdXRCdXp6KCk7XG4gICAgdGhpcy5hZGp1c3RDb25maWRlbmNlKC0xNSk7XG5cbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50UGFzc2FnZSgpO1xuICAgIGNvbnN0IGNvcnJlY3RDaG9pY2UgPSBpdGVtLmNob2ljZXMuZmluZCgoYykgPT4gYy5pc0NvcnJlY3QpITtcblxuICAgIC8vIExvY2sgYWxsIGNvbnRyb2xzXG4gICAgdGhpcy5idG5NYWduaWZpZXIuZGlzYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMuZGlyQnV0dG9ucy5mb3JFYWNoKChiKSA9PiAoYi5kaXNhYmxlZCA9IHRydWUpKTtcbiAgICB0aGlzLnZvY2FiUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnbG9ja2VkJywgJ2FjdGl2ZS1zdGVwJyk7XG4gICAgdGhpcy52b2NhYlN0YXR1cy50ZXh0Q29udGVudCA9ICdUSU1FIEVYUElSRUQgXHUwMEI3IExPQ0tFRCc7XG4gICAgdGhpcy52b2NhYlN0YXR1cy5jbGFzc05hbWUgPSAnbG9jay10YWcnO1xuXG4gICAgLy8gUmV2ZWFsIHRoZSB0YXJnZXQgY2x1ZSBhbmQgYXJyb3dcbiAgICBjb25zdCB0YXJnZXRTZWcgPSBpdGVtLnNlZ21lbnRzLmZpbmQoKHMpID0+IHMudHlwZSA9PT0gJ2NsdWUnICYmIHMuaXNUYXJnZXRDbHVlKTtcbiAgICBpZiAodGFyZ2V0U2VnPy5jbHVlSWQpIHtcbiAgICAgIHRoaXMubG9ja2VkQ2x1ZUlkID0gdGFyZ2V0U2VnLmNsdWVJZDtcbiAgICAgIHRoaXMucGFzc2FnZUJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jbHVlLXRva2VuJykuZm9yRWFjaCgodG9rKSA9PiB7XG4gICAgICAgIGlmICh0b2suZGF0YXNldC5jbHVlSWQgPT09IHRhcmdldFNlZy5jbHVlSWQpIHtcbiAgICAgICAgICB0b2suY2xhc3NMaXN0LmFkZCgnbG9ja2VkLWNsdWUnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0b2suY2xhc3NMaXN0LmFkZCgnaW5hY3RpdmUnKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRmlsbCBibGFuayB3aXRoIG1pc3NlZCBzdHlsZVxuICAgIGNvbnN0IGJsYW5rRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWJsYW5rJyk7XG4gICAgaWYgKGJsYW5rRWwpIHtcbiAgICAgIGJsYW5rRWwudGV4dENvbnRlbnQgPSBjb3JyZWN0Q2hvaWNlLndvcmQ7XG4gICAgICBibGFua0VsLmNsYXNzTGlzdC5hZGQoJ21pc3NlZCcpO1xuICAgIH1cblxuICAgIC8vIFZpc3VhbGx5IHNjcmFtYmxlICYgc2hha2UgcmVtYWluaW5nIHVuLWVsaW1pbmF0ZWQgY2hvaWNlc1xuICAgIGNvbnN0IGNhcmRzID0gQXJyYXkuZnJvbSh0aGlzLnZvY2FiR3JpZC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnZvY2FiLWNhcmQnKSk7XG4gICAgY29uc3QgdW5lbGltaW5hdGVkID0gY2FyZHMuZmlsdGVyKChjKSA9PiAhYy5jbGFzc0xpc3QuY29udGFpbnMoJ2VsaW1pbmF0ZWQnKSk7XG4gICAgZm9yIChsZXQgaSA9IHVuZWxpbWluYXRlZC5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbdW5lbGltaW5hdGVkW2ldLCB1bmVsaW1pbmF0ZWRbal1dID0gW3VuZWxpbWluYXRlZFtqXSwgdW5lbGltaW5hdGVkW2ldXTtcbiAgICB9XG4gICAgdW5lbGltaW5hdGVkLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgIHRoaXMudm9jYWJHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdzY3JhbWJsZWQnKTtcbiAgICAgIGNhcmQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J1dHRvbicpLmZvckVhY2goKGIpID0+IChiLmRpc2FibGVkID0gdHJ1ZSkpO1xuICAgICAgY29uc3QgY2ggPSBpdGVtLmNob2ljZXMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2FyZC5kYXRhc2V0LmNob2ljZUlkKTtcbiAgICAgIGlmIChjaCAmJiBjaC5pc0NvcnJlY3QpIHtcbiAgICAgICAgdGhpcy5zaG93Q2hvaWNlUmVhc29uKGNhcmQsIGNoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucmVjb3Jkcy5wdXNoKHtcbiAgICAgIHBhc3NhZ2VJZDogaXRlbS5pZCxcbiAgICAgIHRpdGxlOiBpdGVtLnRpdGxlLFxuICAgICAgZG9tYWluOiBpdGVtLmRvbWFpbixcbiAgICAgIHNvbHZlZDogZmFsc2UsXG4gICAgICB0aW1lZE91dDogdHJ1ZSxcbiAgICAgIHRpbWVVc2VkOiB0aGlzLm1heFRpbWUsXG4gICAgICBtaXN0YWtlczogdGhpcy5yb3VuZE1pc3Rha2VzLFxuICAgICAgZWxpbWluYXRlZENvdW50OiB0aGlzLmVsaW1pbmF0ZWRJZHMuc2l6ZSxcbiAgICAgIHBvaW50c0Vhcm5lZDogMCxcbiAgICAgIGNvcnJlY3RXb3JkOiBjb3JyZWN0Q2hvaWNlLndvcmQsXG4gICAgfSk7XG5cbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgJ2RhbmdlcicsXG4gICAgICAnQ0xPQ0sgRVhQSVJFRCcsXG4gICAgICBgT3B0aW9ucyBsb2NrZWQgJiBzY3JhbWJsZWQuIFByZWNpc2lvbiBhbnN3ZXI6IFwiJHtjb3JyZWN0Q2hvaWNlLndvcmR9XCIgXHUyMDE0ICR7aXRlbS5wcmVjaXNpb25FeHBsYW5hdGlvbn1gLFxuICAgICk7XG4gICAgdGhpcy5idG5OZXh0LnRleHRDb250ZW50ID0gdGhpcy5yb3VuZEluZGV4ID49IHRoaXMuZGVjay5sZW5ndGggLSAxID8gJ1ZpZXcgUmVwb3J0IFx1MjE5MicgOiAnTmV4dCBQYXNzYWdlIFx1MjE5Mic7XG4gICAgdGhpcy5idG5OZXh0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudXBkYXRlU3RlcFVJKCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnJlZnJlc2hMb2dpY0Fycm93KHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlUm91bmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucm91bmRJbmRleCArIDEgPCB0aGlzLmRlY2subGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnJvdW5kSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5maW5pc2hTZXNzaW9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTZXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmZ4LmNsZWFyTG9naWNBcnJvdygpO1xuICAgIHRoaXMuZnguc2V0VXJnZW5jeSgwKTtcblxuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NyZWVuUGxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjcmVlblN1bW1hcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCB0b3RhbCA9IE1hdGgubWF4KDEsIHRoaXMucmVjb3Jkcy5sZW5ndGgpO1xuICAgIGNvbnN0IHNvbHZlZENvdW50ID0gdGhpcy5yZWNvcmRzLmZpbHRlcigocikgPT4gci5zb2x2ZWQpLmxlbmd0aDtcbiAgICBjb25zdCBhY2N1cmFjeSA9IE1hdGgucm91bmQoKHNvbHZlZENvdW50IC8gdG90YWwpICogMTAwKTtcbiAgICBjb25zdCBhdmdQYWNlID0gdGhpcy5yZWNvcmRzLnJlZHVjZSgoYWNjLCByKSA9PiBhY2MgKyByLnRpbWVVc2VkLCAwKSAvIHRvdGFsO1xuXG4gICAgdGhpcy5zdW1TY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnN1bUFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgdGhpcy5zdW1QYWNlLnRleHRDb250ZW50ID0gYCR7YXZnUGFjZS50b0ZpeGVkKDEpfXNgO1xuICAgIHRoaXMuc3VtU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMubWF4U3RyZWFrKTtcblxuICAgIGNvbnN0IGlzTmV3QmVzdCA9IHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVkLmhpZ2hTY29yZSAmJiB0aGlzLnNjb3JlID4gMDtcbiAgICB0aGlzLnN1bU5ld0Jlc3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzTmV3QmVzdCk7XG5cbiAgICB0aGlzLnNhdmVkID0ge1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVkLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBzZXNzaW9uc0NvbXBsZXRlZDogdGhpcy5zYXZlZC5zZXNzaW9uc0NvbXBsZXRlZCArIDEsXG4gICAgICBiZXN0QWNjdXJhY3k6IE1hdGgubWF4KHRoaXMuc2F2ZWQuYmVzdEFjY3VyYWN5LCBhY2N1cmFjeSksXG4gICAgfTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnbGV4aWNvbl9sb2dpY19zdGF0cycsIHRoaXMuc2F2ZWQpO1xuXG4gICAgdGhpcy5zdW1tYXJ5TG9nLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMucmVjb3Jkcy5mb3JFYWNoKChyZWMsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gYGxvZy1yb3cgJHtyZWMuc29sdmVkID8gJ3dpbicgOiAnbWlzcyd9YDtcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuPjxzdHJvbmc+IyR7aWR4ICsgMX08L3N0cm9uZz4gJHtyZWMudGl0bGV9PC9zcGFuPlxuICAgICAgICA8c3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImxvZy13b3JkXCI+JHtyZWMuY29ycmVjdFdvcmR9PC9zcGFuPlxuICAgICAgICAgIFx1MDBCNyAke3JlYy50aW1lZE91dCA/ICdUSU1FT1VUJyA6IGAke3JlYy50aW1lVXNlZC50b0ZpeGVkKDEpfXNgfVxuICAgICAgICA8L3NwYW4+XG4gICAgICBgO1xuICAgICAgdGhpcy5zdW1tYXJ5TG9nLmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFkanVzdENvbmZpZGVuY2UoZGVsdGE6IG51bWJlciwgYm9vc3RMYWJlbD86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuY29uZmlkZW5jZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMDAsIHRoaXMuY29uZmlkZW5jZSArIGRlbHRhKSk7XG4gICAgaWYgKGRlbHRhID4gMCkge1xuICAgICAgdGhpcy5jb25maWRlbmNlRmlsbC5jbGFzc0xpc3QucmVtb3ZlKCdzdXJnZScpO1xuICAgICAgdm9pZCB0aGlzLmNvbmZpZGVuY2VGaWxsLm9mZnNldFdpZHRoO1xuICAgICAgdGhpcy5jb25maWRlbmNlRmlsbC5jbGFzc0xpc3QuYWRkKCdzdXJnZScpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGhpcy5jb25maWRlbmNlRmlsbC5jbGFzc0xpc3QucmVtb3ZlKCdzdXJnZScpLCA1MDApO1xuXG4gICAgICBpZiAoYm9vc3RMYWJlbCkge1xuICAgICAgICB0aGlzLmh1ZEJvb3N0QmFkZ2UudGV4dENvbnRlbnQgPSBib29zdExhYmVsO1xuICAgICAgICB0aGlzLmh1ZEJvb3N0QmFkZ2UuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuaHVkQm9vc3RCYWRnZS5zdHlsZS5hbmltYXRpb24gPSAnbm9uZSc7XG4gICAgICAgIHZvaWQgdGhpcy5odWRCb29zdEJhZGdlLm9mZnNldFdpZHRoO1xuICAgICAgICB0aGlzLmh1ZEJvb3N0QmFkZ2Uuc3R5bGUuYW5pbWF0aW9uID0gJyc7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayh0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnd2FybicgfCAnZGFuZ2VyJywgYmFkZ2U6IHN0cmluZywgdGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0Jhci5jbGFzc05hbWUgPSBgZmVlZGJhY2stYmFyICR7dG9uZX1gO1xuICAgIHRoaXMuZmVlZGJhY2tCYWRnZS50ZXh0Q29udGVudCA9IGJhZGdlO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID0gdGV4dDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RlcFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkeCA9XG4gICAgICB0aGlzLnN0ZXAgPT09ICdjbHVlJyA/IDAgOiB0aGlzLnN0ZXAgPT09ICdkaXJlY3Rpb24nID8gMSA6IHRoaXMuc3RlcCA9PT0gJ3ZvY2FiJyA/IDIgOiAzO1xuICAgIHRoaXMuc3RlcFBpbGxzLmZvckVhY2goKHBpbGwsIGlkeCkgPT4ge1xuICAgICAgcGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnLCAnZG9uZScpO1xuICAgICAgaWYgKGlkeCA8IGFjdGl2ZUlkeCkgcGlsbC5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG4gICAgICBlbHNlIGlmIChpZHggPT09IGFjdGl2ZUlkeCkgcGlsbC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkUm91bmQudGV4dENvbnRlbnQgPSBgUEFTU0FHRSAke3RoaXMucm91bmRJbmRleCArIDF9IC8gJHt0aGlzLmRlY2subGVuZ3RofWA7XG4gICAgdGhpcy5odWRDb25maWRlbmNlUGN0LnRleHRDb250ZW50ID0gYCR7dGhpcy5jb25maWRlbmNlfSVgO1xuICAgIHRoaXMuY29uZmlkZW5jZUZpbGwuc3R5bGUud2lkdGggPSBgJHt0aGlzLmNvbmZpZGVuY2V9JWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICBjb25zdCBtdWx0ID0gTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3IodGhpcy5zdHJlYWsgLyAyKSk7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgXHUwMEQ3JHttdWx0fWA7XG5cbiAgICBjb25zdCBzZWNzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpKTtcbiAgICBjb25zdCBtbSA9IFN0cmluZyhNYXRoLmZsb29yKHNlY3MgLyA2MCkpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgY29uc3Qgc3MgPSBTdHJpbmcoc2VjcyAlIDYwKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIHRoaXMuaHVkVGltZXIudGV4dENvbnRlbnQgPSBgJHttbX06JHtzc31gO1xuXG4gICAgdGhpcy5jbG9ja1BpbGwuY2xhc3NMaXN0LnJlbW92ZSgnd2FybmluZycsICdkYW5nZXInKTtcbiAgICBpZiAodGhpcy5zdGVwICE9PSAncmVzb2x2ZWQnICYmIHRoaXMuc3RlcCAhPT0gJ3RpbWVvdXQnKSB7XG4gICAgICBpZiAoc2VjcyA8PSA4KSB0aGlzLmNsb2NrUGlsbC5jbGFzc0xpc3QuYWRkKCdkYW5nZXInKTtcbiAgICAgIGVsc2UgaWYgKHNlY3MgPD0gMTYpIHRoaXMuY2xvY2tQaWxsLmNsYXNzTGlzdC5hZGQoJ3dhcm5pbmcnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hMb2dpY0Fycm93KGFuaW1hdGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9ja2VkQ2x1ZUlkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZnguY2xlYXJMb2dpY0Fycm93KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGZyb21FbCA9IHRoaXMucGFzc2FnZUJvZHkucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYFtkYXRhLWNsdWUtaWQ9XCIke3RoaXMubG9ja2VkQ2x1ZUlkfVwiXWApO1xuICAgIGNvbnN0IHRvRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWJsYW5rJyk7XG4gICAgdGhpcy5meC5zZXRMb2dpY0Fycm93KGZyb21FbCwgdG9FbCwgdGhpcy5jaG9zZW5EaXJlY3Rpb24sIGFuaW1hdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5meC51cGRhdGUoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICBjb25zdCBpc0Nsb2NrQWN0aXZlID0gdGhpcy5zdGVwID09PSAnY2x1ZScgfHwgdGhpcy5zdGVwID09PSAnZGlyZWN0aW9uJyB8fCB0aGlzLnN0ZXAgPT09ICd2b2NhYic7XG4gICAgICBpZiAoaXNDbG9ja0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGR0KTtcblxuICAgICAgICAvLyBMb3ctdGltZSB1cmdlbmN5IGdsb3cgJiBzb2Z0IGNsb2NrIHRpY2tzXG4gICAgICAgIGNvbnN0IHNlY3MgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCk7XG4gICAgICAgIGlmIChzZWNzIDw9IDEwICYmIHNlY3MgPiAwKSB7XG4gICAgICAgICAgdGhpcy5meC5zZXRVcmdlbmN5KCgxMCAtIHRoaXMudGltZUxlZnQpIC8gMTApO1xuICAgICAgICAgIGlmIChzZWNzICE9PSB0aGlzLmxhc3RUaWNrU2Vjb25kKSB7XG4gICAgICAgICAgICB0aGlzLmxhc3RUaWNrU2Vjb25kID0gc2VjcztcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUNsb2NrVGljayhzZWNzIDw9IDUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmZ4LnNldFVyZ2VuY3koMCk7XG4gICAgICAgICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IHNlY3M7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBHZW50bGUgYXV0b21hdGljIG1hZ25pZmllciBwdWxzZSBpZiBwbGF5ZXIgaGVzaXRhdGVzID4xMnMgaW4gU3RlcCAxXG4gICAgICAgIGlmICh0aGlzLnN0ZXAgPT09ICdjbHVlJykge1xuICAgICAgICAgIHRoaXMuc3RlcDFJZGxlVGltZSArPSBkdDtcbiAgICAgICAgICBpZiAoIXRoaXMuYXV0b1B1bHNlVHJpZ2dlcmVkICYmIHRoaXMuc3RlcDFJZGxlVGltZSA+PSAxMikge1xuICAgICAgICAgICAgdGhpcy5hdXRvUHVsc2VUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyTWFnbmlmaWVyUHVsc2UoZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICAgICAgaWYgKHRoaXMudGltZUxlZnQgPD0gMCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlVGltZW91dCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKHRpbWVzdGFtcDogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsICh0aW1lc3RhbXAgLSB0aGlzLmxhc3RUaW1lc3RhbXApIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHRpbWVzdGFtcDtcblxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMuZngucmVuZGVyQmFja2dyb3VuZCgpO1xuICAgIHRoaXMuZngucmVuZGVyT3ZlcmxheSh0aGlzLmZ4Q3R4KTtcblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuc2F2ZWQuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDEsIE1hdGgucm91bmQodGhpcy5jb25maWRlbmNlIC8gMjApKSxcbiAgICAgIGNvbmZpZGVuY2U6IHRoaXMuY29uZmlkZW5jZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBtYXhTdHJlYWs6IHRoaXMubWF4U3RyZWFrLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmRJbmRleCArIDEsXG4gICAgICB0b3RhbFJvdW5kczogdGhpcy5kZWNrLmxlbmd0aCB8fCBQQVNTQUdFUy5sZW5ndGgsXG4gICAgICBzdGVwOiB0aGlzLnN0ZXAsXG4gICAgICBwYWNlTW9kZTogdGhpcy5wYWNlTW9kZSxcbiAgICAgIHRpbWVMZWZ0OiBOdW1iZXIodGhpcy50aW1lTGVmdC50b0ZpeGVkKDIpKSxcbiAgICAgIG1heFRpbWU6IHRoaXMubWF4VGltZSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgY29uZmlkZW5jZTogdGhpcy5jb25maWRlbmNlLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgICBzb2x2ZWQ6IHRoaXMucmVjb3Jkcy5maWx0ZXIoKHIpID0+IHIuc29sdmVkKS5sZW5ndGgsXG4gICAgICAgIHRvdGFsOiB0aGlzLnJlY29yZHMubGVuZ3RoLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLmZ4LnJlbmRlckJhY2tncm91bmQoKTtcbiAgICAgICAgc2VsZi5meC5yZW5kZXJPdmVybGF5KHNlbGYuZnhDdHgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U2Vzc2lvbihtb2RlPzogUGFjZU1vZGUpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydFNlc3Npb24obW9kZSk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIHNhZmVseSBpZiBmb250IEFQSSByZWplY3RzXG4gICAgfVxuICB9XG4gIG5ldyBMZXhpY29uTG9naWNMb2NrR2FtZSgpO1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQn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
