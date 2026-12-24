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
    manager;
    unlocked = false;
    loaded = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.65,
        muteStorageKey: "literary_lens_lab_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        ambience: "assets/audio/lab_ambience.mp3"
      });
    }
    unlockAndStartAmbience() {
      this.manager.unlock();
      if (!this.unlocked) {
        this.unlocked = true;
        void this.init().then(() => {
          this.manager.playBgm("ambience", { loop: true, volume: 0.42, fadeMs: 900 });
        });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    /** Mechanical brass turret detent click + optical glass sweep */
    playLensClick(lensIndex) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.045);
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1650 + lensIndex * 240, now);
      bp.Q.setValueAtTime(3.2, now);
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.32, now);
      clickGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      noise.connect(bp);
      bp.connect(clickGain);
      clickGain.connect(bus);
      noise.start(now);
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      const freqs = [293.66, 349.23, 392];
      const baseFreq = freqs[lensIndex % freqs.length];
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq * 0.92, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.09);
      oscGain.gain.setValueAtTime(1e-3, now);
      oscGain.gain.linearRampToValueAtTime(0.11, now + 0.015);
      oscGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(oscGain);
      oscGain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.17);
    }
    /** Warm golden optic chime on matching evidence highlight */
    playEvidenceMatch(matchCount) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880];
      const freq = pentatonic[Math.min(matchCount, pentatonic.length - 1)];
      const ratios = [1, 1.5];
      ratios.forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq * ratio, now);
        const peak = idx === 0 ? 0.18 : 0.06;
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.48);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc.stop(now + 0.5);
      });
    }
    /** Subtle muted buzz on lens mismatch or neutral distractor */
    playEvidenceMismatch() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc1.type = "sawtooth";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(148, now);
      osc1.frequency.linearRampToValueAtTime(124, now + 0.14);
      osc2.frequency.setValueAtTime(155, now);
      osc2.frequency.linearRampToValueAtTime(131, now + 0.14);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.17);
      osc1.connect(lp);
      osc2.connect(lp);
      lp.connect(gain);
      gain.connect(bus);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.18);
      osc2.stop(now + 0.18);
    }
    /** Resonant chord on locking in a thesis */
    playThesisLock(isCoherent) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const notes = isCoherent ? [261.63, 329.63, 392, 493.88, 587.33] : [261.63, 293.66, 369.99, 440];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        const start = now + i * 0.045;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(isCoherent ? 0.1 : 0.075, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(8e-4, start + (isCoherent ? 1.15 : 0.65));
        osc.connect(gain);
        gain.connect(bus);
        osc.start(start);
        osc.stop(start + (isCoherent ? 1.2 : 0.7));
      });
    }
    playUiTick() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.035);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.04);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.045);
    }
  };

  // src/data/excerpts.ts
  var LENS_ORDER = ["historical", "psychological", "socioeconomic"];
  var LENSES = {
    historical: {
      id: "historical",
      index: 0,
      name: "Historical Context",
      shortName: "Historical",
      badgeCode: "OPT-01 \xB7 HIST",
      color: "#f2a93b",
      glowColor: "rgba(242, 169, 59, 0.55)",
      tintBg: "rgba(242, 169, 59, 0.08)",
      tintBorder: "rgba(242, 169, 59, 0.36)",
      socketBaseAngle: -Math.PI / 2,
      // 12 o'clock on the turret texture
      waveFreq: 2.4,
      promptQuestion: "Which era-specific laws, technologies, or cultural shifts anchor this passage in its historical moment?",
      focusMarkers: "Period norms \xB7 Material technology \xB7 Contemporary events"
    },
    psychological: {
      id: "psychological",
      index: 1,
      name: "Character Psychology",
      shortName: "Psychological",
      badgeCode: "OPT-02 \xB7 PSYC",
      color: "#38d9f5",
      glowColor: "rgba(56, 217, 245, 0.52)",
      tintBg: "rgba(56, 217, 245, 0.08)",
      tintBorder: "rgba(56, 217, 245, 0.36)",
      socketBaseAngle: Math.PI / 6,
      // 4 o'clock on the turret texture
      waveFreq: 4.1,
      promptQuestion: "Which involuntary habits, defense mechanisms, or inner fractures expose the character\u2019s hidden state of mind?",
      focusMarkers: "Repression \xB7 Compulsive rituals \xB7 Internal conflict"
    },
    socioeconomic: {
      id: "socioeconomic",
      index: 2,
      name: "Social/Class Power",
      shortName: "Social/Class",
      badgeCode: "OPT-03 \xB7 SOCIO",
      color: "#c06cff",
      glowColor: "rgba(192, 108, 255, 0.52)",
      tintBg: "rgba(192, 108, 255, 0.08)",
      tintBorder: "rgba(192, 108, 255, 0.36)",
      socketBaseAngle: 5 * Math.PI / 6,
      // 8 o'clock on the turret texture
      waveFreq: 3.1,
      promptQuestion: "Which rules of access, labor hierarchies, or status markers reveal who holds economic and social leverage?",
      focusMarkers: "Labor & debt \xB7 Spatial hierarchy \xB7 Gatekeeping status"
    }
  };
  var EXCERPTS = [
    {
      id: "foundry-ledger",
      index: 0,
      title: "The Foundry Ledger",
      author: "Clara Vance",
      yearSetting: "1894 \xB7 Industrial Mill Town",
      featuredLens: "historical",
      contextBrief: "In an 1894 ironworks town during a nationwide rail recession, clerk Arthur Halden audits the night-shift payroll while the factory whistle echoes across the valley.",
      lines: [
        {
          id: "fl-1",
          text: "At six o\u2019clock, the company telegraph chattered out the Chicago pig-iron tariff before the morning bell had even finished ringing.",
          primaryLens: "historical",
          calloutTag: "Telegraph & Industrial Tariffs",
          lensNote: "Grounds the scene in late-19th-century telegraph commerce and volatile industrial commodity pricing.",
          mismatchHint: "This line foregrounds 1890s telegraph trade networks \u2014 try inspecting it under Historical Context."
        },
        {
          id: "fl-2",
          text: "Rain blurred the soot along the high arched windows of the counting house.",
          primaryLens: "neutral",
          calloutTag: "Atmospheric Setting",
          lensNote: "Purely atmospheric imagery without a direct analytical claim.",
          mismatchHint: "Atmospheric description \u2014 look for lines carrying historical, psychological, or class-power evidence."
        },
        {
          id: "fl-3",
          text: "Arthur aligned his brass inkwell three times to the ledger margin, convinced that one crooked numeral would summon the same ruin that took his father\u2019s shop.",
          primaryLens: "psychological",
          calloutTag: "Compulsive Control Ritual",
          lensNote: "Reveals an obsessive coping ritual rooted in inherited dread and fear of sudden collapse.",
          mismatchHint: "Arthur\u2019s repetitive alignment and dread point to Character Psychology rather than this lens."
        },
        {
          id: "fl-4",
          text: "Every dockhand\u2019s wage was paid in brass mill scrip redeemable only at the superintendent\u2019s dry-goods store on Meridian Lane.",
          primaryLens: "socioeconomic",
          calloutTag: "Company Scrip Dependency",
          lensNote: "Exposes a closed economic system that traps laborers in perpetual dependence on their employer.",
          mismatchHint: "Company scrip binding workers to an employer\u2019s store is prime Social/Class Power evidence."
        },
        {
          id: "fl-5",
          text: "Since the Panic of \u201993 shuttered the river yards, three hundred displaced boilermakers slept along the coal barges waiting for day-tickets.",
          primaryLens: "historical",
          calloutTag: "1893 Economic Panic",
          lensNote: "Anchors the characters\u2019 desperation in a concrete historical depression and mass industrial unemployment.",
          mismatchHint: "The reference to the Panic of \u201993 and displaced boilermakers belongs to Historical Context."
        },
        {
          id: "fl-6",
          text: "Whenever the foreman\u2019s boots crossed the upper gallery, Arthur\u2019s throat tightened and he stared harder at the ink until the footsteps vanished.",
          primaryLens: "psychological",
          calloutTag: "Somatic Avoidance Response",
          lensNote: "Shows involuntary physical anxiety and hyper-fixation used to suppress fear of authority.",
          mismatchHint: "Arthur\u2019s physical tension and gaze avoidance signal Character Psychology."
        },
        {
          id: "fl-7",
          text: "The new electric arc lamps hissed overhead, allowing the mill syndicate to run twelve-hour night shifts regardless of winter dusk.",
          primaryLens: "historical",
          calloutTag: "Industrial Electrification",
          lensNote: "Illustrates how early electric lighting reshaped 1890s factory schedules and severed labor from daylight.",
          mismatchHint: "Electric arc lamps extending industrial shifts is era-specific Historical Context evidence."
        },
        {
          id: "fl-8",
          text: "Upstairs, the board members signed the dividend warrants on linen parchment while forbidding clerks from sitting in their presence.",
          primaryLens: "socioeconomic",
          calloutTag: "Spatial & Ritual Hierarchy",
          lensNote: "Contrasts executive profit-taking with enforced physical deference to dramatize class stratification.",
          mismatchHint: "Executive dividends paired with enforced standing deference belong to Social/Class Power."
        }
      ],
      theses: {
        historical: [
          {
            id: "fl-h-1",
            text: "Vance situates the mill within the 1893 economic downturn and rapid electrification, showing how telegraph markets and arc-lit shifts reorganized daily life around industrial speed.",
            quality: "coherent",
            feedback: "Sharp, unified Historical Context thesis: synthesizes telegraph tariffs, the Panic of \u201993, and electric arc lamps without drifting into unsupported claims.",
            baseScore: 100
          },
          {
            id: "fl-h-2",
            text: "Vance uses the Panic of \u201993 to prove that Arthur\u2019s compulsive inkwell ritual is caused by his resentment of the board members\u2019 linen parchment.",
            quality: "mixed",
            mixedLens: "psychological",
            feedback: "Mixed-Lens Trap: conflates Historical Context with Character Psychology and Class Power without a single coherent analytical frame.",
            baseScore: 54
          },
          {
            id: "fl-h-3",
            text: "Because the mill uses electric lights, the passage argues that all modern technology inevitably destroys human empathy across every century.",
            quality: "overgeneralized",
            feedback: "Overgeneralized Claim: leaps from specific 1890s industrial machinery to an unsupported universal claim about all technology.",
            baseScore: 62
          },
          {
            id: "fl-h-4",
            text: "In this excerpt, Arthur works in a rainy counting house where a telegraph rings and workers wait outside by the river.",
            quality: "summary",
            feedback: "Plot Summary: restates surface details instead of advancing an interpretive historical argument.",
            baseScore: 48
          }
        ],
        psychological: [
          {
            id: "fl-p-1",
            text: "Through Arthur\u2019s meticulous inkwell ritual and somatic freeze beneath the foreman\u2019s footsteps, Vance portrays hyper-orderliness as a fragile defense against inherited dread.",
            quality: "coherent",
            feedback: "Focused Psychological thesis: links concrete behavioral cues directly to Arthur\u2019s underlying anxiety and coping mechanism.",
            baseScore: 100
          },
          {
            id: "fl-p-2",
            text: "Arthur\u2019s anxiety about the inkwell directly explains why the mill syndicate adopted electric arc lamps and brass company scrip.",
            quality: "mixed",
            mixedLens: "socioeconomic",
            feedback: "Mixed-Lens Trap: treats one clerk\u2019s internal psychology as the cause of structural industrial and economic systems.",
            baseScore: 52
          },
          {
            id: "fl-p-3",
            text: "Arthur secretly plans to burn down the counting house because he hates every single worker at the foundry.",
            quality: "overgeneralized",
            feedback: "Unsupported Inference: invents hostile intent that contradicts Arthur\u2019s fearful, avoidant behavior in the text.",
            baseScore: 58
          },
          {
            id: "fl-p-4",
            text: "Arthur straightens his brass inkwell and looks down at his ledger when the foreman walks past upstairs.",
            quality: "summary",
            feedback: "Surface Summary: describes Arthur\u2019s actions without interpreting their psychological significance.",
            baseScore: 48
          }
        ],
        socioeconomic: [
          {
            id: "fl-s-1",
            text: "Vance exposes an extractive class hierarchy in which company scrip traps workers economically while upstairs spatial rituals enforce daily deference from subordinate clerks.",
            quality: "coherent",
            feedback: "Coherent Social/Class Power thesis: connects material wage control (scrip) with symbolic status policing (standing deference).",
            baseScore: 100
          },
          {
            id: "fl-s-2",
            text: "The board members\u2019 linen parchment proves that Arthur\u2019s childhood trauma over his father\u2019s shop was caused by telegraph tariffs.",
            quality: "mixed",
            mixedLens: "historical",
            feedback: "Mixed-Lens Trap: mashes together class symbols, personal trauma, and historical technology into an incoherent causal chain.",
            baseScore: 52
          },
          {
            id: "fl-s-3",
            text: "The passage demonstrates that every factory worker in the town is guaranteed to become a board member through disciplined bookkeeping.",
            quality: "overgeneralized",
            feedback: "Contradicts Textual Evidence: the scrip system and rigid upstairs/downstairs boundary depict immobility, not upward mobility.",
            baseScore: 56
          },
          {
            id: "fl-s-4",
            text: "Dockhands receive brass coins for the company store, and board members sign papers on the upper floor.",
            quality: "summary",
            feedback: "Surface Summary: lists economic facts without analyzing how they sustain power imbalances.",
            baseScore: 48
          }
        ]
      },
      takeaways: {
        historical: "Reading through Historical Context reveals how 1890s telegraph markets, the Panic of \u201993, and electric arc lighting transformed labor into a relentless, weatherless schedule.",
        psychological: "Reading through Character Psychology shifts attention from the machinery to Arthur\u2019s internal defense rituals\u2014turning a neat desk into a symptom of unspoken dread.",
        socioeconomic: "Reading through Social/Class Power highlights how company scrip and enforced physical deference operate together to keep wealth and authority concentrated upstairs."
      }
    },
    {
      id: "glass-harbor",
      index: 1,
      title: "Glass Harbor",
      author: "Julian Mercer",
      yearSetting: "1927 \xB7 Post-War Coastal Estate",
      featuredLens: "psychological",
      contextBrief: "Nearly a decade after the armistice, former cartographer Evelyn Marsh hosts a summer garden tea at her family\u2019s cliffside conservatory while avoiding the sealed crate in the study.",
      lines: [
        {
          id: "gh-1",
          text: "Evelyn laughed a fraction of a second too brightly whenever the gramophone paused, filling every silence before anyone could ask about her brother\u2019s compass.",
          primaryLens: "psychological",
          calloutTag: "Performative Deflection",
          lensNote: "Exposes compulsive cheerfulness used to police conversation and ward off unresolved grief.",
          mismatchHint: "Evelyn\u2019s forced laughter to block painful memories is Character Psychology evidence."
        },
        {
          id: "gh-2",
          text: "Salt mist drifted across the hydrangea beds as the afternoon ferry rounded the breakwater.",
          primaryLens: "neutral",
          calloutTag: "Coastal Atmosphere",
          lensNote: "Scenic backdrop detail that establishes mood rather than a specific critical lens.",
          mismatchHint: "This line is coastal scenery \u2014 search for lines carrying psychological, historical, or class signals."
        },
        {
          id: "gh-3",
          text: "In her pocket, she rolled a smooth brass tunic button until her thumb ached, stopping only when she caught her reflection in the silver teapot.",
          primaryLens: "psychological",
          calloutTag: "Tactile Grounding & Self-Surveillance",
          lensNote: "Reveals private grief channeled into a concealed physical habit, immediately hidden under social scrutiny.",
          mismatchHint: "Hidden fidgeting and self-monitoring in a reflection point directly to Character Psychology."
        },
        {
          id: "gh-4",
          text: "The guests spoke casually of wireless broadcasts from London and the new coastal motor-road, eager to prove the trenches belonged to another century.",
          primaryLens: "historical",
          calloutTag: "1920s Post-War Modernity",
          lensNote: "Captures interwar cultural fascination with radio and motoring as an escape from recent war memory.",
          mismatchHint: "Interwar wireless broadcasts and post-trench escapism belong to Historical Context."
        },
        {
          id: "gh-5",
          text: "Through the hedges, the seasonal groundskeepers ate in the tool shed because the estate covenant barred hired staff from the terrace sightlines.",
          primaryLens: "socioeconomic",
          calloutTag: "Invisible Labor Covenant",
          lensNote: "Shows how property rules erase working-class labor from view to preserve an illusion of effortless leisure.",
          mismatchHint: "Estate covenants hiding groundskeepers from terrace view are Social/Class Power evidence."
        },
        {
          id: "gh-6",
          text: "She had memorized every crack in the conservatory ceiling so her eyes would never drift toward the unopened Red Cross parcel on the cedar chest.",
          primaryLens: "psychological",
          calloutTag: "Deliberate Cognitive Avoidance",
          lensNote: "Demonstrates active mental choreography designed to prevent confronting a tangible reminder of loss.",
          mismatchHint: "Memorizing ceiling cracks to avoid an unopened parcel is classic Character Psychology evidence."
        },
        {
          id: "gh-7",
          text: "On the side table lay a folded newspaper announcing the transatlantic flight, its ink still damp beside a stack of war-bond certificates.",
          primaryLens: "historical",
          calloutTag: "1927 Aviation & War Bonds",
          lensNote: "Juxtaposes 1927 technological optimism with lingering financial artifacts of the Great War.",
          mismatchHint: "Transatlantic flight headlines beside war-bond certificates anchor Historical Context."
        },
        {
          id: "gh-8",
          text: "Only families whose deeds predated the harbor rail line received embossed invitations to the conservatory\u2019s solstice salon.",
          primaryLens: "socioeconomic",
          calloutTag: "Old-Money Gatekeeping",
          lensNote: "Highlights hereditary land tenure used to restrict social prestige and exclude newcomers.",
          mismatchHint: "Restricting salon invitations by hereditary land deeds belongs to Social/Class Power."
        }
      ],
      theses: {
        psychological: [
          {
            id: "gh-p-1",
            text: "Mercer depicts Evelyn\u2019s grief not as visible weeping, but as exhausting hyper-vigilance\u2014using timed laughter, concealed tactile habits, and visual avoidance to hold painful memory at bay.",
            quality: "coherent",
            feedback: "Exemplary Psychological thesis: synthesizes Evelyn\u2019s vocal deflection, hidden button ritual, and ceiling-gazing into one tight claim.",
            baseScore: 100
          },
          {
            id: "gh-p-2",
            text: "Evelyn\u2019s avoidance of the Red Cross parcel proves that the estate covenant\u2019s exclusion of groundskeepers was designed to promote wireless radio.",
            quality: "mixed",
            mixedLens: "socioeconomic",
            feedback: "Mixed-Lens Trap: fuses Evelyn\u2019s private mourning with class covenants and 1920s technology without logical grounding.",
            baseScore: 52
          },
          {
            id: "gh-p-3",
            text: "Because Evelyn laughs during the tea party, she has completely recovered from the war and feels no lingering sorrow.",
            quality: "overgeneralized",
            feedback: "Misreads Subtext: takes Evelyn\u2019s performative laughter at face value while ignoring the brass button and unopened parcel.",
            baseScore: 55
          },
          {
            id: "gh-p-4",
            text: "Evelyn hosts a summer tea in her conservatory, rolls a button in her pocket, and avoids looking at a box on the chest.",
            quality: "summary",
            feedback: "Surface Summary: catalogues events without analyzing what they reveal about Evelyn\u2019s inner life.",
            baseScore: 48
          }
        ],
        historical: [
          {
            id: "gh-h-1",
            text: "By pairing wireless broadcasts and transatlantic flight news with lingering war-bond certificates, Mercer captures an interwar society straining to outrun the shadow of the trenches.",
            quality: "coherent",
            feedback: "Strong Historical Context thesis: reads the contrast between 1927 modernity and war artifacts as a cultural snapshot of the interwar era.",
            baseScore: 100
          },
          {
            id: "gh-h-2",
            text: "The 1927 transatlantic flight headline directly causes Evelyn to roll a brass button in her pocket and hide from the groundskeepers.",
            quality: "mixed",
            mixedLens: "psychological",
            feedback: "Mixed-Lens Trap: forces a false cause-and-effect link between historical news and unrelated personal/class details.",
            baseScore: 54
          },
          {
            id: "gh-h-3",
            text: "The excerpt proves that 1920s radio broadcasts eliminated all memory of World War I across every social group.",
            quality: "overgeneralized",
            feedback: "Overgeneralized Claim: the guests\u2019 eagerness to move on actually underscores how present the war\u2019s memory remains.",
            baseScore: 60
          },
          {
            id: "gh-h-4",
            text: "Guests talk about London radio and a coastal road while a newspaper sits next to old certificates on a table.",
            quality: "summary",
            feedback: "Surface Summary: lists period props without interpreting their historical tension.",
            baseScore: 48
          }
        ],
        socioeconomic: [
          {
            id: "gh-s-1",
            text: "Through sightline covenants that conceal hired groundskeepers and salon invitations tied to ancestral deeds, Mercer shows how elite leisure depends on both invisible labor and hereditary exclusion.",
            quality: "coherent",
            feedback: "Sharp Social/Class Power thesis: unifies spatial erasure of workers with old-money gatekeeping.",
            baseScore: 100
          },
          {
            id: "gh-s-2",
            text: "The conservatory\u2019s embossed invitations explain why Evelyn refuses to open her brother\u2019s Red Cross parcel after the armistice.",
            quality: "mixed",
            mixedLens: "psychological",
            feedback: "Mixed-Lens Trap: mistakes class gatekeeping for the root of Evelyn\u2019s personal bereavement.",
            baseScore: 52
          },
          {
            id: "gh-s-3",
            text: "The estate\u2019s rules prove that coastal groundskeepers preferred eating in the tool shed to avoid hearing the gramophone.",
            quality: "overgeneralized",
            feedback: "Unsupported Distortion: ignores that the covenant explicitly barred hired staff from the terrace.",
            baseScore: 54
          },
          {
            id: "gh-s-4",
            text: "Groundskeepers eat inside a shed behind the hedges while long-established families receive invitations to the salon.",
            quality: "summary",
            feedback: "Surface Summary: describes the seating arrangement without analyzing the class power behind it.",
            baseScore: 48
          }
        ]
      },
      takeaways: {
        psychological: "The Psychological lens turns a polite garden tea into a tense choreography of grief, showing how silence, objects, and gaze reveal unspoken trauma.",
        historical: "The Historical lens reframes the tea party as a 1927 cultural crossroads\u2014caught between exuberant wireless-age modernity and the unresolved shadow of the trenches.",
        socioeconomic: "The Social/Class lens exposes the hidden architecture of the estate, where hereditary deeds and sightline rules manufacture effortless upper-class poise."
      }
    },
    {
      id: "velvet-stair",
      index: 2,
      title: "The Velvet Stair",
      author: "Nadia Okafor",
      yearSetting: "1908 \xB7 Metropolitan Opera House",
      featuredLens: "socioeconomic",
      contextBrief: "On opening night at the gilded Grand Lyric Hall, seamstress Miriam Thorne delivers a repaired cape to the patron\u2019s box while the orchestra tunes below.",
      lines: [
        {
          id: "vs-1",
          text: "Miriam climbed the narrow iron service stair behind the plaster wall, where the air smelled of boiler steam instead of imported bergamot.",
          primaryLens: "socioeconomic",
          calloutTag: "Segregated Architectural Access",
          lensNote: "Uses dual staircases and sensory contrast to spatialize the boundary between serving labor and wealthy patrons.",
          mismatchHint: "The hidden iron service stair contrasting with patron luxury is Social/Class Power evidence."
        },
        {
          id: "vs-2",
          text: "Beneath the dome, cellists drew long amber notes as silk curtains swayed in the draft.",
          primaryLens: "neutral",
          calloutTag: "Stage Atmosphere",
          lensNote: "Sensory backdrop detail that sets the venue\u2019s mood without anchoring a specific critical argument.",
          mismatchHint: "Atmospheric opera-house imagery \u2014 look for lines revealing class power, era context, or inner psychology."
        },
        {
          id: "vs-3",
          text: "Her patron paid six hundred dollars for a single tier box yet docked Miriam two days\u2019 wages for a loose hem discovered before curtain.",
          primaryLens: "socioeconomic",
          calloutTag: "Asymmetric Wage & Luxury",
          lensNote: "Juxtaposes extravagant display spending with punitive wage deductions to expose stark economic leverage.",
          mismatchHint: "Contrasting a $600 box with docked seamstress wages is direct Social/Class Power evidence."
        },
        {
          id: "vs-4",
          text: "Outside, electric broughams queued beneath the marquee, their drivers arguing over the newly passed municipal curfew for garment workshops.",
          primaryLens: "historical",
          calloutTag: "1908 Urban Transit & Labor Law",
          lensNote: "Locates the night in early-20th-century urban modernization and contested Progressive-era workshop regulations.",
          mismatchHint: "Electric broughams and municipal workshop curfews belong to Historical Context."
        },
        {
          id: "vs-5",
          text: "Miriam practiced her polite downward smile in the service mirror, startled by how quickly anger vanished behind a face she barely recognized.",
          primaryLens: "psychological",
          calloutTag: "Self-Alienation & Masking",
          lensNote: "Reveals emotional dissociation as habitual self-suppression alienates Miriam from her own reflection.",
          mismatchHint: "Miriam\u2019s alienation from her rehearsed smile in the mirror points to Character Psychology."
        },
        {
          id: "vs-6",
          text: "The gallery ushers checked every sleeve cuff for the guild crest, turning away any tradesperson who stepped onto the crimson carpet unescorted.",
          primaryLens: "socioeconomic",
          calloutTag: "Policed Status Borders",
          lensNote: "Demonstrates institutional gatekeeping where dress codes and ushers actively patrol class boundaries.",
          mismatchHint: "Ushers policing crimson carpet access by guild crests is Social/Class Power evidence."
        },
        {
          id: "vs-7",
          text: "A folded suffrage pamphlet sat wedged inside the coatroom ledger, hastily tucked beneath the evening\u2019s playbills before the inspector arrived.",
          primaryLens: "historical",
          calloutTag: "Early-1900s Suffrage Mobilization",
          lensNote: "Embeds the quiet circulation of early-20th-century civic activism within a glittering cultural venue.",
          mismatchHint: "The concealed suffrage pamphlet reflects early-1900s Historical Context."
        },
        {
          id: "vs-8",
          text: "Even after stepping back into the hallway, Miriam\u2019s fingers kept mimicking the stitch rhythm against her palm to keep her voice from trembling.",
          primaryLens: "psychological",
          calloutTag: "Motor Habit as Emotional Anchor",
          lensNote: "Shows how repetitive muscle memory becomes an involuntary self-soothing mechanism under humiliation.",
          mismatchHint: "Mimicking stitch rhythms to steady a trembling voice is Character Psychology evidence."
        }
      ],
      theses: {
        socioeconomic: [
          {
            id: "vs-s-1",
            text: "Okafor constructs the opera house as a machine of class boundary-keeping, pairing hidden iron service stairs and usher inspections with punitive wage control to keep luxury visibly separate from the labor that sustains it.",
            quality: "coherent",
            feedback: "Incisive Social/Class Power thesis: weaves architectural division, economic asymmetry, and status policing into one unified argument.",
            baseScore: 100
          },
          {
            id: "vs-s-2",
            text: "The iron service stair proves that the municipal curfew and Miriam\u2019s trembling voice were caused by cellists tuning in the pit.",
            quality: "mixed",
            mixedLens: "historical",
            feedback: "Mixed-Lens Trap: tangles class architecture with unrelated historical regulation and psychological cues.",
            baseScore: 50
          },
          {
            id: "vs-s-3",
            text: "Because Miriam delivers a cape to the tier box, the passage argues that seamstresses enjoyed equal access to metropolitan high society.",
            quality: "overgeneralized",
            feedback: "Contradicts Textual Evidence: Miriam is restricted to the service stair and barred from the crimson carpet.",
            baseScore: 54
          },
          {
            id: "vs-s-4",
            text: "Miriam climbs a narrow iron stair to bring a repaired cape to a wealthy patron whose box costs six hundred dollars.",
            quality: "summary",
            feedback: "Surface Summary: recounts the plot beat without interpreting the structural power dynamics.",
            baseScore: 48
          }
        ],
        historical: [
          {
            id: "vs-h-1",
            text: "By placing municipal garment-workshop debates and a concealed suffrage pamphlet right beneath the opera marquee, Okafor situates Gilded-Age spectacle amid rising early-20th-century reform movements.",
            quality: "coherent",
            feedback: "Coherent Historical Context thesis: connects urban labor laws and covert suffrage literature to the 1908 historical moment.",
            baseScore: 100
          },
          {
            id: "vs-h-2",
            text: "The hidden suffrage pamphlet explains why Miriam\u2019s patron docked her two days\u2019 wages and why Miriam smiled in the mirror.",
            quality: "mixed",
            mixedLens: "socioeconomic",
            feedback: "Mixed-Lens Trap: forces an unsupported link across historical activism, wage exploitation, and inner masking.",
            baseScore: 54
          },
          {
            id: "vs-h-3",
            text: "The arrival of electric broughams proves that 1908 municipal laws had completely solved unfair conditions in garment workshops.",
            quality: "overgeneralized",
            feedback: "Overgeneralized Claim: the text shows drivers arguing over a curfew and inspectors patrolling, not resolved labor justice.",
            baseScore: 58
          },
          {
            id: "vs-h-4",
            text: "Electric cars line up outside the opera house while a suffrage pamphlet is hidden inside the coatroom ledger.",
            quality: "summary",
            feedback: "Surface Summary: catalogs historical objects without arguing what their juxtaposition means.",
            baseScore: 48
          }
        ],
        psychological: [
          {
            id: "vs-p-1",
            text: "Okafor captures the internal cost of enforced composure: Miriam\u2019s rehearsed mirror smile alienates her from her own anger, forcing her hands to channel distress into phantom stitching.",
            quality: "coherent",
            feedback: "Compelling Psychological thesis: traces how suppressed resentment surfaces as self-alienation and motor self-soothing.",
            baseScore: 100
          },
          {
            id: "vs-p-2",
            text: "Miriam\u2019s phantom stitching directly demonstrates that electric broughams and guild crests are symbols of her childhood nostalgia.",
            quality: "mixed",
            mixedLens: "historical",
            feedback: "Mixed-Lens Trap: projects psychological nostalgia onto historical vehicles and class gatekeeping without textual warrant.",
            baseScore: 52
          },
          {
            id: "vs-p-3",
            text: "Miriam feels proud and serene while practicing her smile because she genuinely enjoys being corrected by her patron.",
            quality: "overgeneralized",
            feedback: "Misreads Subtext: ignores her startled alienation and trembling voice.",
            baseScore: 54
          },
          {
            id: "vs-p-4",
            text: "Miriam smiles at herself in a hallway mirror and moves her fingers as if she were sewing.",
            quality: "summary",
            feedback: "Surface Summary: observes physical gestures without analyzing their emotional meaning.",
            baseScore: 48
          }
        ]
      },
      takeaways: {
        socioeconomic: "The Social/Class lens reveals how architecture, wage penalties, and policed carpets work in concert to preserve elite prestige on top of invisible labor.",
        historical: "The Historical lens uncovers 1908 civic ferment\u2014garment curfews, electric transit, and covert suffrage pamphlets\u2014pulsing just beneath the opera\u2019s gilded facade.",
        psychological: "The Psychological lens illuminates the quiet interior cost of deference: self-estrangement in the mirror and fingers stitching air to steady a trembling voice."
      }
    },
    {
      id: "salt-line",
      index: 3,
      title: "Letters from the Salt Line",
      author: "Tomas Herrera",
      yearSetting: "1936 \xB7 Dust-Belt Rail Depot",
      featuredLens: "historical",
      contextBrief: "At a sun-bleached freight depot during the fourth dry summer, station clerk Mateo Alvarez sorts federal relief vouchers while a westbound freight pauses for water.",
      lines: [
        {
          id: "sl-1",
          text: "Red alkali dust drifted through the ticket grill, coating the Resettlement Administration forms that had arrived by the Tuesday mail train.",
          primaryLens: "historical",
          calloutTag: "1930s Dust Bowl & Relief Agencies",
          lensNote: "Anchors the scene directly in 1936 drought devastation and New Deal federal resettlement bureaucracy.",
          mismatchHint: "Alkali dust and Resettlement Administration forms belong to Historical Context."
        },
        {
          id: "sl-2",
          text: "Heat shimmered off the iron water tower as a hawk wheeled slowly above the dry creek bed.",
          primaryLens: "neutral",
          calloutTag: "Landscape Mood",
          lensNote: "Evocative environmental detail that establishes heat and stillness without carrying a lens-specific claim.",
          mismatchHint: "Pure landscape atmosphere \u2014 look for lines carrying historical, psychological, or class-power evidence."
        },
        {
          id: "sl-3",
          text: "Mateo kept his mother\u2019s unmailed orchard map folded inside his breast pocket, unfolding it only after dark so no one would see him tracing roads that no longer existed.",
          primaryLens: "psychological",
          calloutTag: "Clinging to Lost Identity",
          lensNote: "Reveals private longing and protective shame as Mateo preserves an obsolete map to anchor his sense of home.",
          mismatchHint: "Secretly tracing a vanished orchard map after dark is Character Psychology evidence."
        },
        {
          id: "sl-4",
          text: "While county bankers boarded the Pullman sleeper with cold lemonade, tenant families queued at the siding for stamped transit passes.",
          primaryLens: "socioeconomic",
          calloutTag: "Class Divide in Mobility",
          lensNote: "Contrasts effortless paid travel with bureaucratic scrutiny to show how crisis deepens class inequality.",
          mismatchHint: "Bankers boarding Pullman sleepers while tenants queue for transit passes is Social/Class Power evidence."
        },
        {
          id: "sl-5",
          text: "On the depot wall, a blistered poster announced highway grading quotas and radio farm bulletins from the capital.",
          primaryLens: "historical",
          calloutTag: "Public Works & Broadcast Era",
          lensNote: "Reflects 1930s public-works employment programs and the rise of centralized radio agricultural broadcasts.",
          mismatchHint: "Highway grading quotas and capital radio bulletins anchor Historical Context."
        },
        {
          id: "sl-6",
          text: "Whenever the westbound whistle sounded, Mateo counted every boxcar aloud under his breath, fearing that if he lost track he might step onto the running board himself.",
          primaryLens: "psychological",
          calloutTag: "Restraining Impulse to Flee",
          lensNote: "Exposes the fragile tension between duty and an overwhelming urge to abandon the stagnant depot.",
          mismatchHint: "Counting boxcars aloud to restrain an impulse to flee signals Character Psychology."
        },
        {
          id: "sl-7",
          text: "Foreclosure notices clipped to the bulletin board listed three generations of smallholdings now consolidated under a single out-of-state land trust.",
          primaryLens: "socioeconomic",
          calloutTag: "Land Consolidation & Dispossession",
          lensNote: "Illustrates how economic crisis transfers generational family property into distant corporate ownership.",
          mismatchHint: "Foreclosures consolidating family farms under an out-of-state land trust belong to Social/Class Power."
        },
        {
          id: "sl-8",
          text: "Families traded rusted plowshares for crankcase oil and canvas tarps, rigging their Model A sedans for the long highway west.",
          primaryLens: "historical",
          calloutTag: "Depression-Era Westward Migration",
          lensNote: "Captures the material improvisation of 1930s Dust Bowl families converting farm gear for highway migration.",
          mismatchHint: "Trading plowshares to rig Model A sedans for westward migration is Historical Context evidence."
        }
      ],
      theses: {
        historical: [
          {
            id: "sl-h-1",
            text: "Herrera grounds the depot in the lived texture of 1936\u2014where alkali dust, federal resettlement forms, public-works posters, and rigged Model A sedans document a rural society remade by drought and migration.",
            quality: "coherent",
            feedback: "Masterful Historical Context thesis: unites environmental crisis, New Deal administration, and westward migration artifacts cleanly.",
            baseScore: 100
          },
          {
            id: "sl-h-2",
            text: "The Resettlement Administration forms prove that Mateo counts boxcars because out-of-state land trusts banned orchard maps.",
            quality: "mixed",
            mixedLens: "psychological",
            feedback: "Mixed-Lens Trap: scrambles New Deal history, Mateo\u2019s inner restlessness, and corporate land trusts into an unsupported claim.",
            baseScore: 52
          },
          {
            id: "sl-h-3",
            text: "The radio farm bulletins show that 1930s drought migration was an effortless holiday enjoyed equally by everyone in the county.",
            quality: "overgeneralized",
            feedback: "Contradicts Textual Evidence: rusted plowshares, foreclosures, and blistered posters convey hardship and displacement.",
            baseScore: 54
          },
          {
            id: "sl-h-4",
            text: "Dust blows into a rail depot where posters hang on the wall and families trade parts to pack their cars.",
            quality: "summary",
            feedback: "Surface Summary: lists visual facts without framing an interpretive historical argument.",
            baseScore: 48
          }
        ],
        psychological: [
          {
            id: "sl-p-1",
            text: "Herrera portrays Mateo\u2019s divided psyche through two quiet rituals: tracing a vanished orchard map to preserve memory, while counting boxcars aloud to restrain his own urge to flee.",
            quality: "coherent",
            feedback: "Nuanced Psychological thesis: balances Mateo\u2019s attachment to the past with his suppressed desire for escape.",
            baseScore: 100
          },
          {
            id: "sl-p-2",
            text: "Mateo\u2019s secret orchard map explains why county bankers ride Pullman sleepers and why Model A sedans need crankcase oil.",
            quality: "mixed",
            mixedLens: "socioeconomic",
            feedback: "Mixed-Lens Trap: conflates Mateo\u2019s private memory object with unrelated class privilege and historical transit.",
            baseScore: 52
          },
          {
            id: "sl-p-3",
            text: "Mateo counts boxcars simply because he hopes to become a wealthy railroad executive by memorizing freight schedules.",
            quality: "overgeneralized",
            feedback: "Unsupported Inference: the text explicitly links his counting to suppressing the impulse to jump aboard and flee.",
            baseScore: 56
          },
          {
            id: "sl-p-4",
            text: "Mateo keeps an old map in his pocket and whispers numbers as the westbound freight train passes the depot.",
            quality: "summary",
            feedback: "Surface Summary: recounts Mateo\u2019s habits without analyzing the emotional conflict driving them.",
            baseScore: 48
          }
        ],
        socioeconomic: [
          {
            id: "sl-s-1",
            text: "By contrasting Pullman-car privilege with tenant transit queues and corporate land-trust foreclosures, Herrera demonstrates how drought accelerates the transfer of wealth and mobility upward.",
            quality: "coherent",
            feedback: "Sharp Social/Class Power thesis: connects unequal travel comfort with systemic dispossession of generational farms.",
            baseScore: 100
          },
          {
            id: "sl-s-2",
            text: "The out-of-state land trust foreclosures prove that Mateo\u2019s orchard map was printed by the Resettlement Administration.",
            quality: "mixed",
            mixedLens: "historical",
            feedback: "Mixed-Lens Trap: merges corporate dispossession, personal sentiment, and federal bureaucracy into a muddled claim.",
            baseScore: 52
          },
          {
            id: "sl-s-3",
            text: "Because both bankers and tenants visit the same rail depot, the passage argues that economic crisis erased class divisions in the county.",
            quality: "overgeneralized",
            feedback: "Contradicts Textual Evidence: sharing one depot highlights the stark contrast between Pullman sleepers and stamped transit queues.",
            baseScore: 55
          },
          {
            id: "sl-s-4",
            text: "Bankers get on a sleeper car with lemonade while tenant families wait in line and foreclosure notices hang on a board.",
            quality: "summary",
            feedback: "Surface Summary: describes the scene without analyzing how crisis restructures class power.",
            baseScore: 48
          }
        ]
      },
      takeaways: {
        historical: "The Historical lens anchors the depot in 1936 Dust Bowl reality\u2014connecting New Deal forms, public works, and improvised Model A migrations.",
        psychological: "The Psychological lens reveals Mateo\u2019s private tug-of-war between clinging to a vanished home and resisting the pull of the westbound freight.",
        socioeconomic: "The Social/Class lens exposes how environmental catastrophe is never neutral: it hands Pullman mobility and foreclosed land to capital while reducing tenants to queues."
      }
    }
  ];

  // src/labCanvas.ts
  var LabCanvas = class {
    canvas;
    ctx;
    bgImg = null;
    turretImg = null;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    activeLens = "historical";
    turretAngle = 0;
    // Current rotation in radians
    targetAngle = 0;
    angularVel = 0;
    aperturePulse = 0;
    // 0..1 pulse when switching lenses
    matchFlash = 0;
    // 0..1 golden optic glow pulse
    mismatchJitter = 0;
    // 0..1 chromatic aberration wave jitter
    mode = "title";
    turretRect = {
      cx: 320,
      cy: 360,
      radius: 140,
      slideLeft: 520,
      slideCy: 360
    };
    motes = [];
    sparks = [];
    onLensClick = null;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.loadImages();
      this.initMotes();
      this.resize();
    }
    loadImages() {
      const bg = new Image();
      bg.src = "assets/backgrounds/lab_table.png";
      bg.onload = () => {
        this.bgImg = bg;
      };
      const turret = new Image();
      turret.src = "assets/sprites/microscope_turret.png";
      turret.onload = () => {
        this.turretImg = turret;
      };
    }
    initMotes() {
      this.motes.length = 0;
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          r: 1 + Math.random() * 1.8,
          alpha: 0.12 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    setOnLensClick(cb) {
      this.onLensClick = cb;
    }
    setMode(mode) {
      this.mode = mode;
    }
    setTurretRect(rect) {
      this.turretRect = rect;
    }
    setActiveLens(lens, immediate = false) {
      this.activeLens = lens;
      const desired = -Math.PI / 2 - LENSES[lens].socketBaseAngle;
      if (immediate) {
        this.targetAngle = desired;
        this.turretAngle = desired;
        this.angularVel = 0;
        return;
      }
      let delta = desired - this.targetAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.targetAngle += delta;
      this.aperturePulse = 1;
    }
    triggerMatchGlow(screenX, screenY) {
      this.matchFlash = 1;
      const originX = screenX ?? this.turretRect.cx;
      const originY = screenY ?? this.turretRect.cy - this.turretRect.radius * 0.57;
      const count = 22;
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.3;
        const spd = 48 + Math.random() * 115;
        this.sparks.push({
          x: originX,
          y: originY,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          color: i % 3 === 0 ? "#fff3c4" : "#ffd166",
          size: 1.8 + Math.random() * 2.4
        });
      }
    }
    triggerMismatchJitter() {
      this.mismatchJitter = 1;
    }
    handlePointerDown(clientX, clientY) {
      if (this.mode !== "playing" || !this.onLensClick) return false;
      const { cx, cy, radius } = this.turretRect;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > radius * 1.12) return false;
      const orbitR = radius * 0.575;
      const socketR = radius * 0.28;
      for (const lensId of LENS_ORDER) {
        const a = LENSES[lensId].socketBaseAngle + this.turretAngle;
        const sx = cx + Math.cos(a) * orbitR;
        const sy = cy + Math.sin(a) * orbitR;
        if (Math.hypot(clientX - sx, clientY - sy) <= socketR * 1.15) {
          this.onLensClick(lensId);
          return true;
        }
      }
      const idx = LENS_ORDER.indexOf(this.activeLens);
      const nextLens = LENS_ORDER[(idx + 1) % LENS_ORDER.length];
      this.onLensClick(nextLens);
      return true;
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.05);
      this.time += clampedDt;
      if (this.mode === "title") {
        this.turretAngle += clampedDt * 0.14;
      } else {
        const stiffness = 135;
        const damping = 18.5;
        const diff = this.targetAngle - this.turretAngle;
        this.angularVel += (diff * stiffness - this.angularVel * damping) * clampedDt;
        this.turretAngle += this.angularVel * clampedDt;
      }
      this.aperturePulse = Math.max(0, this.aperturePulse - clampedDt * 2.4);
      this.matchFlash = Math.max(0, this.matchFlash - clampedDt * 1.5);
      this.mismatchJitter = Math.max(0, this.mismatchJitter - clampedDt * 3);
      for (const m of this.motes) {
        m.x += m.vx * clampedDt;
        m.y += m.vy * clampedDt;
        if (m.y < -0.02) m.y = 1.02;
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += clampedDt;
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackground(ctx);
      this.drawDustMotes(ctx);
      if (this.mode === "title") {
        const cx = this.width * 0.5;
        const cy = this.height * 0.27;
        const r = Math.min(this.width * 0.19, this.height * 0.21, 146);
        this.drawTurret(ctx, cx, cy, r, true);
      } else {
        const { cx, cy, radius, slideLeft, slideCy } = this.turretRect;
        if (radius > 24) {
          this.drawOpticalBeam(ctx, cx, cy, radius, slideLeft, slideCy);
          this.drawTurret(ctx, cx, cy, radius, false);
          this.drawOscilloscopeTrace(ctx, cx, cy + radius + Math.min(26, radius * 0.22), radius * 1.85);
        }
      }
      this.drawSparks(ctx);
      ctx.restore();
    }
    drawBackground(ctx) {
      ctx.fillStyle = "#0c1017";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
        const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewRatio = this.width / this.height;
        let dw = this.width;
        let dh = this.height;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dh = this.width / imgRatio;
          dy = (this.height - dh) * 0.5;
        } else {
          dw = this.height * imgRatio;
          dx = (this.width - dw) * 0.5;
        }
        ctx.globalAlpha = 0.88;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      const lens = LENSES[this.activeLens];
      const grad = ctx.createRadialGradient(
        this.mode === "title" ? this.width * 0.5 : this.turretRect.cx,
        this.mode === "title" ? this.height * 0.42 : this.turretRect.cy,
        20,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, lens.tintBg);
      grad.addColorStop(1, "rgba(8, 11, 16, 0.55)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawOpticalBeam(ctx, cx, cy, radius, slideLeft, slideCy) {
      if (slideLeft <= cx + radius * 0.5) return;
      const lens = LENSES[this.activeLens];
      ctx.save();
      const grad = ctx.createLinearGradient(cx + radius * 0.4, cy, slideLeft + 40, slideCy);
      grad.addColorStop(0, this.matchFlash > 0.05 ? "rgba(255, 209, 102, 0.22)" : lens.tintBg);
      grad.addColorStop(0.55, "rgba(255, 255, 255, 0.02)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx + radius * 0.2, cy - radius * 0.62);
      ctx.lineTo(slideLeft + 24, slideCy - Math.min(220, this.height * 0.34));
      ctx.lineTo(slideLeft + 24, slideCy + Math.min(220, this.height * 0.34));
      ctx.lineTo(cx + radius * 0.2, cy + radius * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawTurret(ctx, cx, cy, radius, isTitle) {
      const activeCfg = LENSES[this.activeLens];
      const jitterX = this.mismatchJitter > 0 ? Math.sin(this.time * 58) * 3.5 * this.mismatchJitter : 0;
      const drawCx = cx + jitterX;
      ctx.save();
      const halo = ctx.createRadialGradient(drawCx, cy, radius * 0.65, drawCx, cy, radius * 1.28);
      halo.addColorStop(0, this.matchFlash > 0.05 ? "rgba(255, 209, 102, 0.28)" : activeCfg.tintBg);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(drawCx, cy, radius * 1.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(214, 185, 130, 0.24)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(drawCx, cy, radius * 1.07, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.translate(drawCx, cy);
      ctx.rotate(this.turretAngle);
      if (this.turretImg && this.turretImg.complete && this.turretImg.naturalWidth > 0) {
        ctx.drawImage(this.turretImg, -radius, -radius, radius * 2, radius * 2);
      } else {
        ctx.fillStyle = "#1b2029";
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#c9a66b";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      const orbitR = radius * 0.573;
      const lensR = radius * 0.215;
      for (const lensId of LENS_ORDER) {
        const cfg = LENSES[lensId];
        const isSelected = !isTitle && lensId === this.activeLens;
        const sx = Math.cos(cfg.socketBaseAngle) * orbitR;
        const sy = Math.sin(cfg.socketBaseAngle) * orbitR;
        ctx.save();
        ctx.translate(sx, sy);
        const glassGrad = ctx.createRadialGradient(-lensR * 0.28, -lensR * 0.28, lensR * 0.1, 0, 0, lensR);
        glassGrad.addColorStop(0, "#ffffff");
        glassGrad.addColorStop(0.22, cfg.color);
        glassGrad.addColorStop(0.85, isSelected ? cfg.color : "rgba(22, 27, 36, 0.82)");
        glassGrad.addColorStop(1, "rgba(10, 14, 20, 0.95)");
        ctx.globalAlpha = isSelected ? 0.92 : 0.64;
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.arc(0, 0, lensR, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = isSelected ? 0.85 : 0.45;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, lensR * 0.56, 0, Math.PI * 2);
        ctx.moveTo(-lensR * 0.72, 0);
        ctx.lineTo(-lensR * 0.25, 0);
        ctx.moveTo(lensR * 0.25, 0);
        ctx.lineTo(lensR * 0.72, 0);
        ctx.moveTo(0, -lensR * 0.72);
        ctx.lineTo(0, -lensR * 0.25);
        ctx.moveTo(0, lensR * 0.25);
        ctx.lineTo(0, lensR * 0.72);
        ctx.stroke();
        ctx.globalAlpha = isSelected ? 0.52 : 0.25;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-lensR * 0.3, -lensR * 0.32, lensR * 0.32, lensR * 0.15, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isSelected ? this.matchFlash > 0.1 ? "#ffd166" : cfg.color : "rgba(214, 185, 130, 0.45)";
        ctx.lineWidth = isSelected ? 2.6 : 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, lensR + 1.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const hubR = radius * 0.16;
      const hubGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, hubR);
      hubGrad.addColorStop(0, this.matchFlash > 0.1 ? "#ffd166" : activeCfg.color);
      hubGrad.addColorStop(1, "rgba(12, 16, 23, 0.9)");
      ctx.globalAlpha = 0.55 + Math.sin(this.time * 2.4) * 0.15;
      ctx.fillStyle = hubGrad;
      ctx.beginPath();
      ctx.arc(0, 0, hubR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (!isTitle) {
        const focalY = cy - radius * 0.573;
        const irisR = radius * (0.265 + this.aperturePulse * 0.045);
        ctx.strokeStyle = this.matchFlash > 0.08 ? "#ffd166" : activeCfg.color;
        ctx.lineWidth = 2 + this.matchFlash * 2;
        ctx.shadowColor = this.matchFlash > 0.08 ? "#ffd166" : activeCfg.color;
        ctx.shadowBlur = 12 + this.matchFlash * 16;
        ctx.beginPath();
        ctx.arc(drawCx, focalY, irisR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        const tipY = cy - radius * 1.03;
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.moveTo(drawCx, tipY + 8);
        ctx.lineTo(drawCx - 6, tipY - 3);
        ctx.lineTo(drawCx + 6, tipY - 3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    drawOscilloscopeTrace(ctx, cx, cy, spanW) {
      const lens = LENSES[this.activeLens];
      const halfW = spanW * 0.5;
      const amp = 7 + this.aperturePulse * 8 + this.matchFlash * 9;
      ctx.save();
      ctx.strokeStyle = "rgba(214, 185, 130, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, cy);
      ctx.lineTo(cx + halfW, cy);
      ctx.stroke();
      const strokeColor = this.mismatchJitter > 0.15 ? "#ff6b6b" : this.matchFlash > 0.12 ? "#ffd166" : lens.color;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = cx - halfW + t * spanW;
        const env = Math.sin(t * Math.PI);
        const phase = t * Math.PI * 2 * lens.waveFreq - this.time * 3.4;
        const jitter = this.mismatchJitter > 0.05 ? Math.sin(t * 47 + this.time * 40) * 6 * this.mismatchJitter : 0;
        const y = cy + (Math.sin(phase) * amp + Math.sin(phase * 2.1) * (amp * 0.25) + jitter) * env;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    drawDustMotes(ctx) {
      ctx.save();
      for (const m of this.motes) {
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 1.6 + m.phase);
        ctx.fillStyle = `rgba(255, 226, 173, ${m.alpha * pulse})`;
        ctx.beginPath();
        ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawSparks(ctx) {
      if (this.sparks.length === 0) return;
      ctx.save();
      for (const s of this.sparks) {
        const a = 1 - s.life / s.maxLife;
        ctx.fillStyle = s.color;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    totalScore: 0,
    completedAnalyses: {},
    lastExcerptIndex: 0
  };
  var LiteraryLensLab = class {
    canvas;
    audio;
    screen = "title";
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    lastGamepadPoll = 0;
    prevGamepadButtons = [];
    excerptIndex = 0;
    activeLens = "historical";
    matchedLineIds = /* @__PURE__ */ new Set();
    mismatchAttempts = 0;
    selectedThesisId = null;
    activeStep = "inspect";
    showingBreakdown = false;
    sessionScore = 0;
    progress = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    startBtn = document.getElementById("start-btn");
    titleProgressNote = document.getElementById("title-progress-note");
    gameShell = document.getElementById("game-shell");
    excerptTabsEl = document.getElementById("excerpt-tabs");
    hudScoreEl = document.getElementById("hud-score");
    hudStudiesEl = document.getElementById("hud-studies");
    muteBtn = document.getElementById("mute-btn");
    tabInspectBtn = document.getElementById("tab-inspect");
    tabThesisBtn = document.getElementById("tab-thesis");
    gotoThesisBtn = document.getElementById("goto-thesis-btn");
    specimenSlideEl = document.getElementById("specimen-slide");
    thesisPanelEl = document.getElementById("thesis-panel");
    collectedTrayEl = document.getElementById("collected-evidence-tray");
    turretAnchorEl = document.getElementById("turret-stage-anchor");
    stageActiveCodeEl = document.getElementById("stage-active-code");
    stageHintEl = document.getElementById("stage-hint");
    lensSelectorRowEl = document.getElementById("lens-selector-row");
    lensPromptTitleEl = document.getElementById("lens-prompt-title");
    lensPromptTextEl = document.getElementById("lens-prompt-text");
    lensMarkersEl = document.getElementById("lens-markers");
    specimenTitleEl = document.getElementById("specimen-title");
    specimenMetaEl = document.getElementById("specimen-meta");
    specimenBriefEl = document.getElementById("specimen-brief");
    evidenceMeterEl = document.getElementById("evidence-meter");
    excerptLinesEl = document.getElementById("excerpt-lines");
    opticFeedbackEl = document.getElementById("optic-feedback");
    thesisOptionsEl = document.getElementById("thesis-options");
    thesisReadyHintEl = document.getElementById("thesis-ready-hint");
    lockThesisBtn = document.getElementById("lock-thesis-btn");
    breakdownModalEl = document.getElementById("breakdown-modal");
    bdGradeEl = document.getElementById("bd-grade");
    bdEyebrowEl = document.getElementById("bd-eyebrow");
    bdTitleEl = document.getElementById("bd-title");
    bdMetricsEl = document.getElementById("bd-metrics");
    bdVerdictEl = document.getElementById("bd-verdict");
    bdEvidenceListEl = document.getElementById("bd-evidence-list");
    bdTakeawayEl = document.getElementById("bd-takeaway");
    bdTryLensBtn = document.getElementById("bd-try-lens-btn");
    bdNextBtn = document.getElementById("bd-next-btn");
    constructor() {
      const canvasEl = document.getElementById("lab-canvas");
      this.canvas = new LabCanvas(canvasEl);
      this.audio = new LabAudio();
      this.canvas.setOnLensClick((lens) => {
        this.audio.unlockAndStartAmbience();
        this.setActiveLens(lens);
      });
      this.bindEvents(canvasEl);
      this.updatePointerHint();
      this.registerWindowHandle();
      void this.hydrateProgress();
      this.lastTimestamp = performance.now();
      this.loop(this.lastTimestamp);
    }
    async hydrateProgress() {
      const raw = await loadState("literary_lens_lab_save", DEFAULT_SAVE);
      const completed = raw && typeof raw.completedAnalyses === "object" && raw.completedAnalyses !== null ? raw.completedAnalyses : {};
      this.progress = {
        schemaVersion: 1,
        bestScore: Number.isFinite(raw?.bestScore) ? Number(raw.bestScore) : 0,
        totalScore: Number.isFinite(raw?.totalScore) ? Number(raw.totalScore) : 0,
        completedAnalyses: { ...completed },
        lastExcerptIndex: Number.isFinite(raw?.lastExcerptIndex) && Number(raw.lastExcerptIndex) >= 0 && Number(raw.lastExcerptIndex) < EXCERPTS.length ? Number(raw.lastExcerptIndex) : 0
      };
      this.sessionScore = this.progress.totalScore;
      const completedCount = Object.keys(this.progress.completedAnalyses).length;
      if (completedCount > 0) {
        this.titleProgressNote.textContent = `${completedCount}/12 Lens Studies Completed \xB7 Total Score ${this.progress.totalScore}`;
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          literary_lens_lab_save: {
            ...this.progress,
            totalScore: this.sessionScore,
            bestScore: Math.max(this.progress.bestScore, this.sessionScore),
            lastExcerptIndex: this.excerptIndex
          }
        }),
        { intervalMs: 12e3 }
      );
    }
    bindEvents(canvasEl) {
      this.startBtn.addEventListener("click", () => this.startLab());
      this.titleOverlay.addEventListener("pointerdown", (e) => {
        if (e.target === this.titleOverlay) {
          this.startLab();
        }
      });
      canvasEl.addEventListener("pointerdown", (e) => {
        this.canvas.handlePointerDown(e.clientX, e.clientY);
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.tabInspectBtn.addEventListener("click", () => {
        this.audio.playUiTick();
        this.setStep("inspect");
      });
      this.tabThesisBtn.addEventListener("click", () => {
        this.audio.playUiTick();
        this.setStep("thesis");
      });
      this.gotoThesisBtn.addEventListener("click", () => {
        this.audio.playUiTick();
        this.setStep("thesis");
      });
      this.lockThesisBtn.addEventListener("click", () => this.lockInThesis());
      this.bdTryLensBtn.addEventListener("click", () => {
        this.audio.playUiTick();
        this.closeBreakdown();
        const idx = LENS_ORDER.indexOf(this.activeLens);
        const nextLens = LENS_ORDER[(idx + 1) % LENS_ORDER.length];
        this.setActiveLens(nextLens);
      });
      this.bdNextBtn.addEventListener("click", () => {
        this.audio.playUiTick();
        this.closeBreakdown();
        const nextIdx = (this.excerptIndex + 1) % EXCERPTS.length;
        this.loadExcerpt(nextIdx);
      });
      window.addEventListener("resize", () => {
        this.canvas.resize();
        this.syncTurretGeometry();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startLab();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.syncMuteButton();
          return;
        }
        if (this.showingBreakdown) {
          if (e.key === "Escape") this.closeBreakdown();
          return;
        }
        if (e.key === "1") this.setActiveLens("historical");
        else if (e.key === "2") this.setActiveLens("psychological");
        else if (e.key === "3") this.setActiveLens("socioeconomic");
        else if (e.key === "ArrowRight") {
          const idx = LENS_ORDER.indexOf(this.activeLens);
          this.setActiveLens(LENS_ORDER[(idx + 1) % LENS_ORDER.length]);
        } else if (e.key === "ArrowLeft") {
          const idx = LENS_ORDER.indexOf(this.activeLens);
          this.setActiveLens(LENS_ORDER[(idx + LENS_ORDER.length - 1) % LENS_ORDER.length]);
        }
      });
      window.addEventListener("beforeunload", () => {
        this.unsubscribeAutoSave?.();
      });
    }
    setStep(step) {
      this.activeStep = step;
      const isInspect = step === "inspect";
      this.specimenSlideEl.classList.toggle("hidden", !isInspect);
      this.thesisPanelEl.classList.toggle("hidden", isInspect);
      this.tabInspectBtn.classList.toggle("active", isInspect);
      this.tabThesisBtn.classList.toggle("active", !isInspect);
      this.tabInspectBtn.ariaSelected = String(isInspect);
      this.tabThesisBtn.ariaSelected = String(!isInspect);
      this.gotoThesisBtn.style.visibility = isInspect ? "visible" : "hidden";
      if (!isInspect) {
        this.renderCollectedTray();
      }
    }
    renderCollectedTray() {
      const excerpt = EXCERPTS[this.excerptIndex];
      this.collectedTrayEl.innerHTML = "";
      const matched = excerpt.lines.filter((l) => this.matchedLineIds.has(l.id));
      if (matched.length === 0) {
        const note = document.createElement("span");
        note.className = "thesis-sub";
        note.textContent = "No evidence highlighted yet \u2014 return to Step 1 to illuminate matching lines.";
        this.collectedTrayEl.appendChild(note);
        return;
      }
      matched.forEach((line) => {
        const chip = document.createElement("span");
        chip.className = "evidence-chip";
        chip.textContent = `\u2726 ${line.calloutTag}`;
        this.collectedTrayEl.appendChild(chip);
      });
    }
    updatePointerHint() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      this.stageHintEl.textContent = isTouch ? "Tap any lens ring to rotate" : "Click lens ring or press 1 \xB7 2 \xB7 3";
    }
    startLab() {
      if (this.screen === "playing") return;
      this.audio.unlockAndStartAmbience();
      this.audio.playUiTick();
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.gameShell.classList.add("active");
      this.canvas.setMode("playing");
      this.renderLensButtons();
      this.loadExcerpt(this.progress.lastExcerptIndex || 0);
      this.syncMuteButton();
      this.syncWindowState();
      requestAnimationFrame(() => this.syncTurretGeometry());
    }
    loadExcerpt(index) {
      const safeIdx = (index % EXCERPTS.length + EXCERPTS.length) % EXCERPTS.length;
      this.excerptIndex = safeIdx;
      const excerpt = EXCERPTS[safeIdx];
      this.activeLens = excerpt.featuredLens;
      this.matchedLineIds.clear();
      this.mismatchAttempts = 0;
      this.selectedThesisId = null;
      this.canvas.setActiveLens(this.activeLens, false);
      this.applyLensTheme(this.activeLens);
      this.setStep("inspect");
      this.renderExcerptTabs();
      this.renderLensButtons();
      this.renderSpecimen();
      this.renderThesisOptions();
      this.syncHud();
      this.setFeedback(
        `Inspect "${excerpt.title}" under the ${LENSES[this.activeLens].name} lens and select matching evidence lines.`,
        "neutral"
      );
      this.syncWindowState();
      requestAnimationFrame(() => this.syncTurretGeometry());
    }
    setActiveLens(lens) {
      if (this.activeLens === lens && this.screen === "playing") return;
      this.activeLens = lens;
      this.matchedLineIds.clear();
      this.mismatchAttempts = 0;
      this.selectedThesisId = null;
      this.audio.playLensClick(LENSES[lens].index);
      this.canvas.setActiveLens(lens, false);
      this.applyLensTheme(lens);
      this.setStep("inspect");
      this.renderLensButtons();
      this.renderSpecimen();
      this.renderThesisOptions();
      this.setFeedback(
        `Switched filter to ${LENSES[lens].name}. Highlight textual details that this lens prioritizes.`,
        "neutral"
      );
      this.syncWindowState();
    }
    applyLensTheme(lens) {
      const cfg = LENSES[lens];
      const root = document.documentElement.style;
      root.setProperty("--lens-color", cfg.color);
      root.setProperty("--lens-tint", cfg.tintBg);
      root.setProperty("--lens-border", cfg.tintBorder);
      this.stageActiveCodeEl.textContent = cfg.badgeCode;
      this.lensPromptTitleEl.textContent = `${cfg.name} Lens`;
      this.lensPromptTextEl.textContent = cfg.promptQuestion;
      this.lensMarkersEl.textContent = cfg.focusMarkers;
    }
    renderExcerptTabs() {
      this.excerptTabsEl.innerHTML = "";
      EXCERPTS.forEach((ex, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const anyDone = LENS_ORDER.some((l) => Boolean(this.progress.completedAnalyses[`${ex.id}:${l}`]));
        btn.className = `excerpt-tab${idx === this.excerptIndex ? " active" : ""}${anyDone ? " done" : ""}`;
        btn.textContent = `0${idx + 1}`;
        btn.title = ex.title;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartAmbience();
          this.audio.playUiTick();
          this.loadExcerpt(idx);
        });
        this.excerptTabsEl.appendChild(btn);
      });
    }
    renderLensButtons() {
      this.lensSelectorRowEl.innerHTML = "";
      LENS_ORDER.forEach((lensId, i) => {
        const cfg = LENSES[lensId];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        btn.ariaSelected = String(lensId === this.activeLens);
        btn.className = `lens-btn${lensId === this.activeLens ? " active" : ""}`;
        btn.style.setProperty("--btn-color", cfg.color);
        btn.innerHTML = `<span class="chip-dot" style="background:${cfg.color}"></span><span>${cfg.shortName}</span><span class="lens-key">[${i + 1}]</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartAmbience();
          this.setActiveLens(lensId);
        });
        this.lensSelectorRowEl.appendChild(btn);
      });
    }
    getKeyLinesForActiveLens() {
      const excerpt = EXCERPTS[this.excerptIndex];
      return excerpt.lines.filter((line) => line.primaryLens === this.activeLens);
    }
    renderSpecimen() {
      const excerpt = EXCERPTS[this.excerptIndex];
      const keyLines = this.getKeyLinesForActiveLens();
      this.specimenTitleEl.textContent = excerpt.title;
      this.specimenMetaEl.textContent = `${excerpt.author} \xB7 ${excerpt.yearSetting}`;
      this.specimenBriefEl.textContent = excerpt.contextBrief;
      this.evidenceMeterEl.innerHTML = `Evidence <strong>${this.matchedLineIds.size}/${keyLines.length}</strong>`;
      this.excerptLinesEl.innerHTML = "";
      excerpt.lines.forEach((line) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isMatched = this.matchedLineIds.has(line.id);
        btn.className = `excerpt-line${isMatched ? " matched" : ""}`;
        btn.dataset.lineId = line.id;
        const textSpan = document.createElement("span");
        textSpan.textContent = line.text;
        btn.appendChild(textSpan);
        if (isMatched) {
          const callout = document.createElement("div");
          callout.className = "line-callout";
          callout.innerHTML = `<span class="line-callout-pill">\u2726 ${line.calloutTag}</span><span class="line-callout-note">${line.lensNote}</span>`;
          btn.appendChild(callout);
        }
        btn.addEventListener("click", (ev) => this.handleLineClick(line.id, btn, ev));
        this.excerptLinesEl.appendChild(btn);
      });
    }
    handleLineClick(lineId, btnEl, ev) {
      this.audio.unlockAndStartAmbience();
      const excerpt = EXCERPTS[this.excerptIndex];
      const line = excerpt.lines.find((l) => l.id === lineId);
      if (!line) return;
      if (this.matchedLineIds.has(line.id)) {
        this.audio.playUiTick();
        this.setFeedback(`Verified evidence: ${line.calloutTag} \u2014 ${line.lensNote}`, "positive");
        return;
      }
      if (line.primaryLens === this.activeLens) {
        this.matchedLineIds.add(line.id);
        this.audio.playEvidenceMatch(this.matchedLineIds.size - 1);
        this.canvas.triggerMatchGlow(ev.clientX, ev.clientY);
        navigator.vibrate?.(15);
        const keyCount = this.getKeyLinesForActiveLens().length;
        this.renderSpecimen();
        this.syncLockButton();
        if (this.matchedLineIds.size >= keyCount) {
          this.setFeedback(
            `All ${keyCount} key ${LENSES[this.activeLens].name} evidence lines illuminated! Select a coherent thesis below to lock in.`,
            "positive"
          );
        } else {
          this.setFeedback(`Optic match: ${line.calloutTag} \u2014 ${line.lensNote}`, "positive");
        }
      } else {
        this.mismatchAttempts += 1;
        this.audio.playEvidenceMismatch();
        this.canvas.triggerMismatchJitter();
        btnEl.classList.remove("mismatch-shake");
        void btnEl.offsetWidth;
        btnEl.classList.add("mismatch-shake");
        this.setFeedback(line.mismatchHint, "warn");
      }
      this.syncWindowState();
    }
    renderThesisOptions() {
      const excerpt = EXCERPTS[this.excerptIndex];
      const options = excerpt.theses[this.activeLens];
      const letters = ["A", "B", "C", "D"];
      this.thesisOptionsEl.innerHTML = "";
      options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `thesis-card${this.selectedThesisId === opt.id ? " selected" : ""}`;
        btn.innerHTML = `<span class="thesis-letter">${letters[idx]}</span><span>${opt.text}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartAmbience();
          this.audio.playUiTick();
          this.selectedThesisId = opt.id;
          this.renderThesisOptions();
          this.syncLockButton();
          this.syncWindowState();
        });
        this.thesisOptionsEl.appendChild(btn);
      });
      this.syncLockButton();
    }
    syncLockButton() {
      const keyCount = this.getKeyLinesForActiveLens().length;
      const hasEvidence = this.matchedLineIds.size > 0;
      const hasThesis = this.selectedThesisId !== null;
      this.lockThesisBtn.disabled = !(hasEvidence && hasThesis);
      this.gotoThesisBtn.disabled = !hasEvidence;
      this.gotoThesisBtn.textContent = hasEvidence ? `Build Thesis (${this.matchedLineIds.size}/${keyCount}) \u2192` : "Build Thesis \u2192";
      if (!hasEvidence) {
        this.thesisReadyHintEl.textContent = `Highlight at least 1 ${LENSES[this.activeLens].shortName} line in Step 1 (${this.matchedLineIds.size}/${keyCount} found).`;
      } else if (!hasThesis) {
        this.thesisReadyHintEl.textContent = `${this.matchedLineIds.size}/${keyCount} evidence lines collected \u2014 select a thesis claim to lock in.`;
      } else if (this.matchedLineIds.size < keyCount) {
        this.thesisReadyHintEl.textContent = `Ready to lock in (${this.matchedLineIds.size}/${keyCount} lines \u2014 find remaining evidence for full coherence).`;
      } else {
        this.thesisReadyHintEl.textContent = `Full evidence set locked (${keyCount}/${keyCount}). Ready to verify thesis coherence!`;
      }
    }
    lockInThesis() {
      if (!this.selectedThesisId || this.matchedLineIds.size === 0) return;
      const excerpt = EXCERPTS[this.excerptIndex];
      const thesis = excerpt.theses[this.activeLens].find((t) => t.id === this.selectedThesisId);
      if (!thesis) return;
      const keyLines = this.getKeyLinesForActiveLens();
      const evidenceItems = keyLines.map((line) => ({
        lineId: line.id,
        text: line.text,
        calloutTag: line.calloutTag,
        status: this.matchedLineIds.has(line.id) ? "strong" : "missed",
        explanation: line.lensNote
      }));
      const foundCount = evidenceItems.filter((item) => item.status === "strong").length;
      const evidenceRatio = keyLines.length > 0 ? foundCount / keyLines.length : 1;
      const precisionPenalty = Math.min(12, this.mismatchAttempts * 3);
      const rawScore = Math.round(thesis.baseScore * (0.55 + 0.45 * evidenceRatio) - precisionPenalty);
      const coherenceScore = Math.max(25, Math.min(100, rawScore));
      const grade = coherenceScore >= 92 ? "S" : coherenceScore >= 80 ? "A" : coherenceScore >= 65 ? "B" : "C";
      const report = {
        excerptId: excerpt.id,
        excerptTitle: excerpt.title,
        lensId: this.activeLens,
        thesis,
        evidenceItems,
        foundCount,
        totalKeyCount: keyLines.length,
        mismatchAttempts: this.mismatchAttempts,
        mixedLensDetected: thesis.quality === "mixed",
        coherenceScore,
        grade,
        takeaway: excerpt.takeaways[this.activeLens]
      };
      const isCoherent = thesis.quality === "coherent";
      this.audio.playThesisLock(isCoherent);
      if (isCoherent) {
        this.canvas.triggerMatchGlow();
      }
      const studyKey = `${excerpt.id}:${this.activeLens}`;
      const prev = this.progress.completedAnalyses[studyKey];
      if (!prev || coherenceScore > prev.score) {
        const delta = coherenceScore - (prev?.score ?? 0);
        this.sessionScore += delta;
        this.progress.completedAnalyses[studyKey] = { grade, score: coherenceScore };
        this.progress.totalScore = this.sessionScore;
        this.progress.bestScore = Math.max(this.progress.bestScore, this.sessionScore);
        void saveState("literary_lens_lab_save", this.progress);
      }
      this.syncHud();
      this.renderExcerptTabs();
      this.openBreakdown(report);
    }
    openBreakdown(report) {
      this.showingBreakdown = true;
      this.bdGradeEl.textContent = report.grade;
      this.bdEyebrowEl.textContent = `${LENSES[report.lensId].name} \xB7 Coherence ${report.coherenceScore}%`;
      this.bdTitleEl.textContent = report.excerptTitle;
      this.bdMetricsEl.textContent = `Evidence Found: ${report.foundCount}/${report.totalKeyCount} \xB7 Mismatch Detections: ${report.mismatchAttempts} \xB7 Lens Purity: ${report.mixedLensDetected ? "Mixed Claims Detected" : "Pure Focus"}`;
      this.bdVerdictEl.className = `breakdown-verdict-box ${report.thesis.quality === "coherent" ? "coherent" : "mixed"}`;
      const verdictLabel = report.thesis.quality === "coherent" ? "Coherent Analytical Thesis" : report.thesis.quality === "mixed" ? "Incompatible Mixed-Lens Claim" : report.thesis.quality === "overgeneralized" ? "Unsupported Overgeneralization" : "Surface Plot Summary";
      this.bdVerdictEl.innerHTML = `
      <div style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:${report.thesis.quality === "coherent" ? "#4ade80" : "#fca5a5"};margin-bottom:4px;">
        ${verdictLabel}
      </div>
      <div style="font-size:15px;color:#f8fafc;margin-bottom:6px;">\u201C${report.thesis.text}\u201D</div>
      <div style="font-size:13.5px;color:#cbd5e1;">${report.thesis.feedback}</div>
    `;
      this.bdEvidenceListEl.innerHTML = "";
      report.evidenceItems.forEach((item) => {
        const row = document.createElement("div");
        row.className = `breakdown-item ${item.status}`;
        row.innerHTML = `
        <div class="breakdown-item-head">
          <span style="color:var(--gold);font-weight:700;">\u2726 ${item.calloutTag}</span>
          <span class="status-pill ${item.status}">${item.status === "strong" ? "Strong Support" : "Missed Key Evidence"}</span>
        </div>
        <div style="font-size:14px;color:#e2e8f0;">\u201C${item.text}\u201D</div>
        <div style="font-size:13px;color:#a5b4c8;">${item.explanation}</div>
      `;
        this.bdEvidenceListEl.appendChild(row);
      });
      this.bdTakeawayEl.textContent = `Lab Takeaway: ${report.takeaway}`;
      this.breakdownModalEl.classList.add("open");
      this.syncWindowState();
    }
    closeBreakdown() {
      this.showingBreakdown = false;
      this.breakdownModalEl.classList.remove("open");
      this.syncWindowState();
    }
    setFeedback(message, tone) {
      this.opticFeedbackEl.textContent = message;
      this.opticFeedbackEl.className = `optic-feedback${tone === "neutral" ? "" : ` ${tone}`}`;
    }
    syncHud() {
      this.hudScoreEl.textContent = String(this.sessionScore);
      const doneCount = Object.keys(this.progress.completedAnalyses).length;
      this.hudStudiesEl.textContent = `${doneCount}/${EXCERPTS.length * LENS_ORDER.length}`;
    }
    syncMuteButton() {
      this.muteBtn.textContent = this.audio.isMuted() ? "Sound Off" : "Sound On";
    }
    syncTurretGeometry() {
      if (this.screen !== "playing") return;
      const anchorRect = this.turretAnchorEl.getBoundingClientRect();
      if (anchorRect.width < 10 || anchorRect.height < 10) return;
      const cx = anchorRect.left + anchorRect.width * 0.5;
      const cy = anchorRect.top + anchorRect.height * 0.48;
      const radius = Math.max(36, Math.min(anchorRect.width * 0.41, anchorRect.height * 0.37, 128));
      const slideEl = document.querySelector(".specimen-slide");
      const slideRect = slideEl?.getBoundingClientRect();
      this.canvas.setTurretRect({
        cx,
        cy,
        radius,
        slideLeft: slideRect ? slideRect.left : cx + radius * 1.4,
        slideCy: slideRect ? slideRect.top + slideRect.height * 0.4 : cy
      });
    }
    pollGamepad(now) {
      if (now - this.lastGamepadPoll < 80) return;
      this.lastGamepadPoll = now;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        const lb = Boolean(pad.buttons[4]?.pressed || pad.buttons[14]?.pressed);
        const rb = Boolean(pad.buttons[5]?.pressed || pad.buttons[15]?.pressed);
        const a = Boolean(pad.buttons[0]?.pressed);
        if (a && !this.prevGamepadButtons[0] && this.screen === "title") {
          this.startLab();
        } else if (this.screen === "playing" && !this.showingBreakdown) {
          if (rb && !this.prevGamepadButtons[1]) {
            const idx = LENS_ORDER.indexOf(this.activeLens);
            this.setActiveLens(LENS_ORDER[(idx + 1) % LENS_ORDER.length]);
          } else if (lb && !this.prevGamepadButtons[2]) {
            const idx = LENS_ORDER.indexOf(this.activeLens);
            this.setActiveLens(LENS_ORDER[(idx + LENS_ORDER.length - 1) % LENS_ORDER.length]);
          }
        }
        this.prevGamepadButtons = [a, rb, lb];
        break;
      }
    }
    loop = (timestamp) => {
      const dt = Math.min((timestamp - this.lastTimestamp) / 1e3, 0.05);
      this.lastTimestamp = timestamp;
      if (!this.paused) {
        this.pollGamepad(timestamp);
        this.syncTurretGeometry();
        this.canvas.step(dt);
        this.canvas.render();
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    registerWindowHandle() {
      window.game = {
        state: this.buildSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.canvas.step(dt);
          }
          this.canvas.render();
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTimestamp = performance.now();
        },
        setLens: (lens) => {
          this.setActiveLens(lens);
        },
        selectExcerpt: (index) => {
          this.loadExcerpt(index);
        }
      };
    }
    buildSnapshot() {
      const keyLines = this.getKeyLinesForActiveLens();
      return {
        screen: this.screen,
        score: this.sessionScore,
        lives: 3,
        player: {
          excerptIndex: this.excerptIndex,
          activeLens: this.activeLens,
          selectedEvidenceCount: this.matchedLineIds.size,
          requiredEvidenceCount: keyLines.length,
          selectedThesisId: this.selectedThesisId,
          showingBreakdown: this.showingBreakdown,
          completedCount: Object.keys(this.progress.completedAnalyses).length
        }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildSnapshot();
      }
    }
  };
  void document.fonts.ready.then(() => {
    new LiteraryLensLab();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9leGNlcnB0cy50cyIsICIuLi9zcmMvbGFiQ2FudmFzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdsaXRlcmFyeV9sZW5zX2xhYl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGFtYmllbmNlOiAnYXNzZXRzL2F1ZGlvL2xhYl9hbWJpZW5jZS5tcDMnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QW1iaWVuY2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMuaW5pdCgpLnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYW1iaWVuY2UnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIC8qKiBNZWNoYW5pY2FsIGJyYXNzIHR1cnJldCBkZXRlbnQgY2xpY2sgKyBvcHRpY2FsIGdsYXNzIHN3ZWVwICovXG4gIHB1YmxpYyBwbGF5TGVuc0NsaWNrKGxlbnNJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyAxLiBDcmlzcCBtZWNoYW5pY2FsIGJyYXNzIGNsaWNrIChzaG9ydCBmaWx0ZXJlZCBub2lzZSBidXJzdClcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMDQ1KTtcbiAgICBjb25zdCBub2lzZUJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBub2lzZUJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogTWF0aC5leHAoLWkgLyAoYnVmZmVyU2l6ZSAqIDAuMjIpKTtcbiAgICB9XG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gbm9pc2VCdWY7XG5cbiAgICBjb25zdCBicCA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBicC50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBicC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTY1MCArIGxlbnNJbmRleCAqIDI0MCwgbm93KTtcbiAgICBicC5RLnNldFZhbHVlQXRUaW1lKDMuMiwgbm93KTtcblxuICAgIGNvbnN0IGNsaWNrR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY2xpY2tHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zMiwgbm93KTtcbiAgICBjbGlja0dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0NSk7XG5cbiAgICBub2lzZS5jb25uZWN0KGJwKTtcbiAgICBicC5jb25uZWN0KGNsaWNrR2Fpbik7XG4gICAgY2xpY2tHYWluLmNvbm5lY3QoYnVzKTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuXG4gICAgLy8gMi4gU3VidGxlIG9wdGljYWwgcmVzb25hbmNlIHRvbmVcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zY0dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGNvbnN0IGZyZXFzID0gWzI5My42NiwgMzQ5LjIzLCAzOTIuMF07IC8vIEQ0LCBGNCwgRzRcbiAgICBjb25zdCBiYXNlRnJlcSA9IGZyZXFzW2xlbnNJbmRleCAlIGZyZXFzLmxlbmd0aF07XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAwLjkyLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93ICsgMC4wOSk7XG5cbiAgICBvc2NHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgb3NjR2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIG5vdyArIDAuMDE1KTtcbiAgICBvc2NHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNik7XG5cbiAgICBvc2MuY29ubmVjdChvc2NHYWluKTtcbiAgICBvc2NHYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE3KTtcbiAgfVxuXG4gIC8qKiBXYXJtIGdvbGRlbiBvcHRpYyBjaGltZSBvbiBtYXRjaGluZyBldmlkZW5jZSBoaWdobGlnaHQgKi9cbiAgcHVibGljIHBsYXlFdmlkZW5jZU1hdGNoKG1hdGNoQ291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHBlbnRhdG9uaWMgPSBbNTIzLjI1LCA1ODcuMzMsIDY1OS4yNSwgNzgzLjk5LCA4ODAuMF07IC8vIEM1IEQ1IEU1IEc1IEE1XG4gICAgY29uc3QgZnJlcSA9IHBlbnRhdG9uaWNbTWF0aC5taW4obWF0Y2hDb3VudCwgcGVudGF0b25pYy5sZW5ndGggLSAxKV07XG5cbiAgICAvLyBGdW5kYW1lbnRhbCArIHNvZnQgZmlmdGggc2hpbW1lclxuICAgIGNvbnN0IHJhdGlvcyA9IFsxLCAxLjVdO1xuICAgIHJhdGlvcy5mb3JFYWNoKChyYXRpbywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGlkeCA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEgKiByYXRpbywgbm93KTtcblxuICAgICAgY29uc3QgcGVhayA9IGlkeCA9PT0gMCA/IDAuMTggOiAwLjA2O1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWssIG5vdyArIDAuMDE4KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgMC40OCk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuNSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogU3VidGxlIG11dGVkIGJ1enogb24gbGVucyBtaXNtYXRjaCBvciBuZXV0cmFsIGRpc3RyYWN0b3IgKi9cbiAgcHVibGljIHBsYXlFdmlkZW5jZU1pc21hdGNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYzEgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGxwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgb3NjMS50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzEuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0OCwgbm93KTtcbiAgICBvc2MxLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxMjQsIG5vdyArIDAuMTQpO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE1NSwgbm93KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxMzEsIG5vdyArIDAuMTQpO1xuXG4gICAgbHAudHlwZSA9ICdsb3dwYXNzJztcbiAgICBscC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjAxNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTcpO1xuXG4gICAgb3NjMS5jb25uZWN0KGxwKTtcbiAgICBvc2MyLmNvbm5lY3QobHApO1xuICAgIGxwLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG5cbiAgICBvc2MxLnN0YXJ0KG5vdyk7XG4gICAgb3NjMi5zdGFydChub3cpO1xuICAgIG9zYzEuc3RvcChub3cgKyAwLjE4KTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC4xOCk7XG4gIH1cblxuICAvKiogUmVzb25hbnQgY2hvcmQgb24gbG9ja2luZyBpbiBhIHRoZXNpcyAqL1xuICBwdWJsaWMgcGxheVRoZXNpc0xvY2soaXNDb2hlcmVudDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gaXNDb2hlcmVudFxuICAgICAgPyBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA0OTMuODgsIDU4Ny4zM10gLy8gQ21hajlcbiAgICAgIDogWzI2MS42MywgMjkzLjY2LCAzNjkuOTksIDQ0MC4wXTsgLy8gVW5yZXNvbHZlZCBzdXNwZW5kZWQgdGVuc2lvblxuXG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpICUgMiA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCBzdGFydCA9IG5vdyArIGkgKiAwLjA0NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShpc0NvaGVyZW50ID8gMC4xIDogMC4wNzUsIHN0YXJ0ICsgMC4wNCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHN0YXJ0ICsgKGlzQ29oZXJlbnQgPyAxLjE1IDogMC42NSkpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgKGlzQ29oZXJlbnQgPyAxLjIgOiAwLjcpKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VWlUaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ4MCwgbm93ICsgMC4wMzUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDYsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDQpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNDUpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBFeGNlcnB0RGF0YSwgTGVuc0NvbmZpZywgTGVuc0lkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVOU19PUkRFUjogTGVuc0lkW10gPSBbJ2hpc3RvcmljYWwnLCAncHN5Y2hvbG9naWNhbCcsICdzb2Npb2Vjb25vbWljJ107XG5cbmV4cG9ydCBjb25zdCBMRU5TRVM6IFJlY29yZDxMZW5zSWQsIExlbnNDb25maWc+ID0ge1xuICBoaXN0b3JpY2FsOiB7XG4gICAgaWQ6ICdoaXN0b3JpY2FsJyxcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnSGlzdG9yaWNhbCBDb250ZXh0JyxcbiAgICBzaG9ydE5hbWU6ICdIaXN0b3JpY2FsJyxcbiAgICBiYWRnZUNvZGU6ICdPUFQtMDEgXHUwMEI3IEhJU1QnLFxuICAgIGNvbG9yOiAnI2YyYTkzYicsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSgyNDIsIDE2OSwgNTksIDAuNTUpJyxcbiAgICB0aW50Qmc6ICdyZ2JhKDI0MiwgMTY5LCA1OSwgMC4wOCknLFxuICAgIHRpbnRCb3JkZXI6ICdyZ2JhKDI0MiwgMTY5LCA1OSwgMC4zNiknLFxuICAgIHNvY2tldEJhc2VBbmdsZTogLU1hdGguUEkgLyAyLCAvLyAxMiBvJ2Nsb2NrIG9uIHRoZSB0dXJyZXQgdGV4dHVyZVxuICAgIHdhdmVGcmVxOiAyLjQsXG4gICAgcHJvbXB0UXVlc3Rpb246ICdXaGljaCBlcmEtc3BlY2lmaWMgbGF3cywgdGVjaG5vbG9naWVzLCBvciBjdWx0dXJhbCBzaGlmdHMgYW5jaG9yIHRoaXMgcGFzc2FnZSBpbiBpdHMgaGlzdG9yaWNhbCBtb21lbnQ/JyxcbiAgICBmb2N1c01hcmtlcnM6ICdQZXJpb2Qgbm9ybXMgXHUwMEI3IE1hdGVyaWFsIHRlY2hub2xvZ3kgXHUwMEI3IENvbnRlbXBvcmFyeSBldmVudHMnLFxuICB9LFxuICBwc3ljaG9sb2dpY2FsOiB7XG4gICAgaWQ6ICdwc3ljaG9sb2dpY2FsJyxcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnQ2hhcmFjdGVyIFBzeWNob2xvZ3knLFxuICAgIHNob3J0TmFtZTogJ1BzeWNob2xvZ2ljYWwnLFxuICAgIGJhZGdlQ29kZTogJ09QVC0wMiBcdTAwQjcgUFNZQycsXG4gICAgY29sb3I6ICcjMzhkOWY1JyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDU2LCAyMTcsIDI0NSwgMC41MiknLFxuICAgIHRpbnRCZzogJ3JnYmEoNTYsIDIxNywgMjQ1LCAwLjA4KScsXG4gICAgdGludEJvcmRlcjogJ3JnYmEoNTYsIDIxNywgMjQ1LCAwLjM2KScsXG4gICAgc29ja2V0QmFzZUFuZ2xlOiBNYXRoLlBJIC8gNiwgLy8gNCBvJ2Nsb2NrIG9uIHRoZSB0dXJyZXQgdGV4dHVyZVxuICAgIHdhdmVGcmVxOiA0LjEsXG4gICAgcHJvbXB0UXVlc3Rpb246ICdXaGljaCBpbnZvbHVudGFyeSBoYWJpdHMsIGRlZmVuc2UgbWVjaGFuaXNtcywgb3IgaW5uZXIgZnJhY3R1cmVzIGV4cG9zZSB0aGUgY2hhcmFjdGVyXHUyMDE5cyBoaWRkZW4gc3RhdGUgb2YgbWluZD8nLFxuICAgIGZvY3VzTWFya2VyczogJ1JlcHJlc3Npb24gXHUwMEI3IENvbXB1bHNpdmUgcml0dWFscyBcdTAwQjcgSW50ZXJuYWwgY29uZmxpY3QnLFxuICB9LFxuICBzb2Npb2Vjb25vbWljOiB7XG4gICAgaWQ6ICdzb2Npb2Vjb25vbWljJyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnU29jaWFsL0NsYXNzIFBvd2VyJyxcbiAgICBzaG9ydE5hbWU6ICdTb2NpYWwvQ2xhc3MnLFxuICAgIGJhZGdlQ29kZTogJ09QVC0wMyBcdTAwQjcgU09DSU8nLFxuICAgIGNvbG9yOiAnI2MwNmNmZicsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSgxOTIsIDEwOCwgMjU1LCAwLjUyKScsXG4gICAgdGludEJnOiAncmdiYSgxOTIsIDEwOCwgMjU1LCAwLjA4KScsXG4gICAgdGludEJvcmRlcjogJ3JnYmEoMTkyLCAxMDgsIDI1NSwgMC4zNiknLFxuICAgIHNvY2tldEJhc2VBbmdsZTogKDUgKiBNYXRoLlBJKSAvIDYsIC8vIDggbydjbG9jayBvbiB0aGUgdHVycmV0IHRleHR1cmVcbiAgICB3YXZlRnJlcTogMy4xLFxuICAgIHByb21wdFF1ZXN0aW9uOiAnV2hpY2ggcnVsZXMgb2YgYWNjZXNzLCBsYWJvciBoaWVyYXJjaGllcywgb3Igc3RhdHVzIG1hcmtlcnMgcmV2ZWFsIHdobyBob2xkcyBlY29ub21pYyBhbmQgc29jaWFsIGxldmVyYWdlPycsXG4gICAgZm9jdXNNYXJrZXJzOiAnTGFib3IgJiBkZWJ0IFx1MDBCNyBTcGF0aWFsIGhpZXJhcmNoeSBcdTAwQjcgR2F0ZWtlZXBpbmcgc3RhdHVzJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBFWENFUlBUUzogRXhjZXJwdERhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAnZm91bmRyeS1sZWRnZXInLFxuICAgIGluZGV4OiAwLFxuICAgIHRpdGxlOiAnVGhlIEZvdW5kcnkgTGVkZ2VyJyxcbiAgICBhdXRob3I6ICdDbGFyYSBWYW5jZScsXG4gICAgeWVhclNldHRpbmc6ICcxODk0IFx1MDBCNyBJbmR1c3RyaWFsIE1pbGwgVG93bicsXG4gICAgZmVhdHVyZWRMZW5zOiAnaGlzdG9yaWNhbCcsXG4gICAgY29udGV4dEJyaWVmOlxuICAgICAgJ0luIGFuIDE4OTQgaXJvbndvcmtzIHRvd24gZHVyaW5nIGEgbmF0aW9ud2lkZSByYWlsIHJlY2Vzc2lvbiwgY2xlcmsgQXJ0aHVyIEhhbGRlbiBhdWRpdHMgdGhlIG5pZ2h0LXNoaWZ0IHBheXJvbGwgd2hpbGUgdGhlIGZhY3Rvcnkgd2hpc3RsZSBlY2hvZXMgYWNyb3NzIHRoZSB2YWxsZXkuJyxcbiAgICBsaW5lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ZsLTEnLFxuICAgICAgICB0ZXh0OiAnQXQgc2l4IG9cdTIwMTljbG9jaywgdGhlIGNvbXBhbnkgdGVsZWdyYXBoIGNoYXR0ZXJlZCBvdXQgdGhlIENoaWNhZ28gcGlnLWlyb24gdGFyaWZmIGJlZm9yZSB0aGUgbW9ybmluZyBiZWxsIGhhZCBldmVuIGZpbmlzaGVkIHJpbmdpbmcuJyxcbiAgICAgICAgcHJpbWFyeUxlbnM6ICdoaXN0b3JpY2FsJyxcbiAgICAgICAgY2FsbG91dFRhZzogJ1RlbGVncmFwaCAmIEluZHVzdHJpYWwgVGFyaWZmcycsXG4gICAgICAgIGxlbnNOb3RlOiAnR3JvdW5kcyB0aGUgc2NlbmUgaW4gbGF0ZS0xOXRoLWNlbnR1cnkgdGVsZWdyYXBoIGNvbW1lcmNlIGFuZCB2b2xhdGlsZSBpbmR1c3RyaWFsIGNvbW1vZGl0eSBwcmljaW5nLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ1RoaXMgbGluZSBmb3JlZ3JvdW5kcyAxODkwcyB0ZWxlZ3JhcGggdHJhZGUgbmV0d29ya3MgXHUyMDE0IHRyeSBpbnNwZWN0aW5nIGl0IHVuZGVyIEhpc3RvcmljYWwgQ29udGV4dC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmbC0yJyxcbiAgICAgICAgdGV4dDogJ1JhaW4gYmx1cnJlZCB0aGUgc29vdCBhbG9uZyB0aGUgaGlnaCBhcmNoZWQgd2luZG93cyBvZiB0aGUgY291bnRpbmcgaG91c2UuJyxcbiAgICAgICAgcHJpbWFyeUxlbnM6ICduZXV0cmFsJyxcbiAgICAgICAgY2FsbG91dFRhZzogJ0F0bW9zcGhlcmljIFNldHRpbmcnLFxuICAgICAgICBsZW5zTm90ZTogJ1B1cmVseSBhdG1vc3BoZXJpYyBpbWFnZXJ5IHdpdGhvdXQgYSBkaXJlY3QgYW5hbHl0aWNhbCBjbGFpbS4nLFxuICAgICAgICBtaXNtYXRjaEhpbnQ6ICdBdG1vc3BoZXJpYyBkZXNjcmlwdGlvbiBcdTIwMTQgbG9vayBmb3IgbGluZXMgY2FycnlpbmcgaGlzdG9yaWNhbCwgcHN5Y2hvbG9naWNhbCwgb3IgY2xhc3MtcG93ZXIgZXZpZGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmwtMycsXG4gICAgICAgIHRleHQ6ICdBcnRodXIgYWxpZ25lZCBoaXMgYnJhc3MgaW5rd2VsbCB0aHJlZSB0aW1lcyB0byB0aGUgbGVkZ2VyIG1hcmdpbiwgY29udmluY2VkIHRoYXQgb25lIGNyb29rZWQgbnVtZXJhbCB3b3VsZCBzdW1tb24gdGhlIHNhbWUgcnVpbiB0aGF0IHRvb2sgaGlzIGZhdGhlclx1MjAxOXMgc2hvcC4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ3BzeWNob2xvZ2ljYWwnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnQ29tcHVsc2l2ZSBDb250cm9sIFJpdHVhbCcsXG4gICAgICAgIGxlbnNOb3RlOiAnUmV2ZWFscyBhbiBvYnNlc3NpdmUgY29waW5nIHJpdHVhbCByb290ZWQgaW4gaW5oZXJpdGVkIGRyZWFkIGFuZCBmZWFyIG9mIHN1ZGRlbiBjb2xsYXBzZS4nLFxuICAgICAgICBtaXNtYXRjaEhpbnQ6ICdBcnRodXJcdTIwMTlzIHJlcGV0aXRpdmUgYWxpZ25tZW50IGFuZCBkcmVhZCBwb2ludCB0byBDaGFyYWN0ZXIgUHN5Y2hvbG9neSByYXRoZXIgdGhhbiB0aGlzIGxlbnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZmwtNCcsXG4gICAgICAgIHRleHQ6ICdFdmVyeSBkb2NraGFuZFx1MjAxOXMgd2FnZSB3YXMgcGFpZCBpbiBicmFzcyBtaWxsIHNjcmlwIHJlZGVlbWFibGUgb25seSBhdCB0aGUgc3VwZXJpbnRlbmRlbnRcdTIwMTlzIGRyeS1nb29kcyBzdG9yZSBvbiBNZXJpZGlhbiBMYW5lLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdDb21wYW55IFNjcmlwIERlcGVuZGVuY3knLFxuICAgICAgICBsZW5zTm90ZTogJ0V4cG9zZXMgYSBjbG9zZWQgZWNvbm9taWMgc3lzdGVtIHRoYXQgdHJhcHMgbGFib3JlcnMgaW4gcGVycGV0dWFsIGRlcGVuZGVuY2Ugb24gdGhlaXIgZW1wbG95ZXIuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnQ29tcGFueSBzY3JpcCBiaW5kaW5nIHdvcmtlcnMgdG8gYW4gZW1wbG95ZXJcdTIwMTlzIHN0b3JlIGlzIHByaW1lIFNvY2lhbC9DbGFzcyBQb3dlciBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmbC01JyxcbiAgICAgICAgdGV4dDogJ1NpbmNlIHRoZSBQYW5pYyBvZiBcdTIwMTk5MyBzaHV0dGVyZWQgdGhlIHJpdmVyIHlhcmRzLCB0aHJlZSBodW5kcmVkIGRpc3BsYWNlZCBib2lsZXJtYWtlcnMgc2xlcHQgYWxvbmcgdGhlIGNvYWwgYmFyZ2VzIHdhaXRpbmcgZm9yIGRheS10aWNrZXRzLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnaGlzdG9yaWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICcxODkzIEVjb25vbWljIFBhbmljJyxcbiAgICAgICAgbGVuc05vdGU6ICdBbmNob3JzIHRoZSBjaGFyYWN0ZXJzXHUyMDE5IGRlc3BlcmF0aW9uIGluIGEgY29uY3JldGUgaGlzdG9yaWNhbCBkZXByZXNzaW9uIGFuZCBtYXNzIGluZHVzdHJpYWwgdW5lbXBsb3ltZW50LicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ1RoZSByZWZlcmVuY2UgdG8gdGhlIFBhbmljIG9mIFx1MjAxOTkzIGFuZCBkaXNwbGFjZWQgYm9pbGVybWFrZXJzIGJlbG9uZ3MgdG8gSGlzdG9yaWNhbCBDb250ZXh0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZsLTYnLFxuICAgICAgICB0ZXh0OiAnV2hlbmV2ZXIgdGhlIGZvcmVtYW5cdTIwMTlzIGJvb3RzIGNyb3NzZWQgdGhlIHVwcGVyIGdhbGxlcnksIEFydGh1clx1MjAxOXMgdGhyb2F0IHRpZ2h0ZW5lZCBhbmQgaGUgc3RhcmVkIGhhcmRlciBhdCB0aGUgaW5rIHVudGlsIHRoZSBmb290c3RlcHMgdmFuaXNoZWQuJyxcbiAgICAgICAgcHJpbWFyeUxlbnM6ICdwc3ljaG9sb2dpY2FsJyxcbiAgICAgICAgY2FsbG91dFRhZzogJ1NvbWF0aWMgQXZvaWRhbmNlIFJlc3BvbnNlJyxcbiAgICAgICAgbGVuc05vdGU6ICdTaG93cyBpbnZvbHVudGFyeSBwaHlzaWNhbCBhbnhpZXR5IGFuZCBoeXBlci1maXhhdGlvbiB1c2VkIHRvIHN1cHByZXNzIGZlYXIgb2YgYXV0aG9yaXR5LicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ0FydGh1clx1MjAxOXMgcGh5c2ljYWwgdGVuc2lvbiBhbmQgZ2F6ZSBhdm9pZGFuY2Ugc2lnbmFsIENoYXJhY3RlciBQc3ljaG9sb2d5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZsLTcnLFxuICAgICAgICB0ZXh0OiAnVGhlIG5ldyBlbGVjdHJpYyBhcmMgbGFtcHMgaGlzc2VkIG92ZXJoZWFkLCBhbGxvd2luZyB0aGUgbWlsbCBzeW5kaWNhdGUgdG8gcnVuIHR3ZWx2ZS1ob3VyIG5pZ2h0IHNoaWZ0cyByZWdhcmRsZXNzIG9mIHdpbnRlciBkdXNrLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnaGlzdG9yaWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdJbmR1c3RyaWFsIEVsZWN0cmlmaWNhdGlvbicsXG4gICAgICAgIGxlbnNOb3RlOiAnSWxsdXN0cmF0ZXMgaG93IGVhcmx5IGVsZWN0cmljIGxpZ2h0aW5nIHJlc2hhcGVkIDE4OTBzIGZhY3Rvcnkgc2NoZWR1bGVzIGFuZCBzZXZlcmVkIGxhYm9yIGZyb20gZGF5bGlnaHQuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnRWxlY3RyaWMgYXJjIGxhbXBzIGV4dGVuZGluZyBpbmR1c3RyaWFsIHNoaWZ0cyBpcyBlcmEtc3BlY2lmaWMgSGlzdG9yaWNhbCBDb250ZXh0IGV2aWRlbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZsLTgnLFxuICAgICAgICB0ZXh0OiAnVXBzdGFpcnMsIHRoZSBib2FyZCBtZW1iZXJzIHNpZ25lZCB0aGUgZGl2aWRlbmQgd2FycmFudHMgb24gbGluZW4gcGFyY2htZW50IHdoaWxlIGZvcmJpZGRpbmcgY2xlcmtzIGZyb20gc2l0dGluZyBpbiB0aGVpciBwcmVzZW5jZS4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ3NvY2lvZWNvbm9taWMnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnU3BhdGlhbCAmIFJpdHVhbCBIaWVyYXJjaHknLFxuICAgICAgICBsZW5zTm90ZTogJ0NvbnRyYXN0cyBleGVjdXRpdmUgcHJvZml0LXRha2luZyB3aXRoIGVuZm9yY2VkIHBoeXNpY2FsIGRlZmVyZW5jZSB0byBkcmFtYXRpemUgY2xhc3Mgc3RyYXRpZmljYXRpb24uJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnRXhlY3V0aXZlIGRpdmlkZW5kcyBwYWlyZWQgd2l0aCBlbmZvcmNlZCBzdGFuZGluZyBkZWZlcmVuY2UgYmVsb25nIHRvIFNvY2lhbC9DbGFzcyBQb3dlci4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRoZXNlczoge1xuICAgICAgaGlzdG9yaWNhbDogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdmbC1oLTEnLFxuICAgICAgICAgIHRleHQ6ICdWYW5jZSBzaXR1YXRlcyB0aGUgbWlsbCB3aXRoaW4gdGhlIDE4OTMgZWNvbm9taWMgZG93bnR1cm4gYW5kIHJhcGlkIGVsZWN0cmlmaWNhdGlvbiwgc2hvd2luZyBob3cgdGVsZWdyYXBoIG1hcmtldHMgYW5kIGFyYy1saXQgc2hpZnRzIHJlb3JnYW5pemVkIGRhaWx5IGxpZmUgYXJvdW5kIGluZHVzdHJpYWwgc3BlZWQuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnY29oZXJlbnQnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnU2hhcnAsIHVuaWZpZWQgSGlzdG9yaWNhbCBDb250ZXh0IHRoZXNpczogc3ludGhlc2l6ZXMgdGVsZWdyYXBoIHRhcmlmZnMsIHRoZSBQYW5pYyBvZiBcdTIwMTk5MywgYW5kIGVsZWN0cmljIGFyYyBsYW1wcyB3aXRob3V0IGRyaWZ0aW5nIGludG8gdW5zdXBwb3J0ZWQgY2xhaW1zLicsXG4gICAgICAgICAgYmFzZVNjb3JlOiAxMDAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2ZsLWgtMicsXG4gICAgICAgICAgdGV4dDogJ1ZhbmNlIHVzZXMgdGhlIFBhbmljIG9mIFx1MjAxOTkzIHRvIHByb3ZlIHRoYXQgQXJ0aHVyXHUyMDE5cyBjb21wdWxzaXZlIGlua3dlbGwgcml0dWFsIGlzIGNhdXNlZCBieSBoaXMgcmVzZW50bWVudCBvZiB0aGUgYm9hcmQgbWVtYmVyc1x1MjAxOSBsaW5lbiBwYXJjaG1lbnQuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnbWl4ZWQnLFxuICAgICAgICAgIG1peGVkTGVuczogJ3BzeWNob2xvZ2ljYWwnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnTWl4ZWQtTGVucyBUcmFwOiBjb25mbGF0ZXMgSGlzdG9yaWNhbCBDb250ZXh0IHdpdGggQ2hhcmFjdGVyIFBzeWNob2xvZ3kgYW5kIENsYXNzIFBvd2VyIHdpdGhvdXQgYSBzaW5nbGUgY29oZXJlbnQgYW5hbHl0aWNhbCBmcmFtZS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTQsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2ZsLWgtMycsXG4gICAgICAgICAgdGV4dDogJ0JlY2F1c2UgdGhlIG1pbGwgdXNlcyBlbGVjdHJpYyBsaWdodHMsIHRoZSBwYXNzYWdlIGFyZ3VlcyB0aGF0IGFsbCBtb2Rlcm4gdGVjaG5vbG9neSBpbmV2aXRhYmx5IGRlc3Ryb3lzIGh1bWFuIGVtcGF0aHkgYWNyb3NzIGV2ZXJ5IGNlbnR1cnkuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ092ZXJnZW5lcmFsaXplZCBDbGFpbTogbGVhcHMgZnJvbSBzcGVjaWZpYyAxODkwcyBpbmR1c3RyaWFsIG1hY2hpbmVyeSB0byBhbiB1bnN1cHBvcnRlZCB1bml2ZXJzYWwgY2xhaW0gYWJvdXQgYWxsIHRlY2hub2xvZ3kuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDYyLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdmbC1oLTQnLFxuICAgICAgICAgIHRleHQ6ICdJbiB0aGlzIGV4Y2VycHQsIEFydGh1ciB3b3JrcyBpbiBhIHJhaW55IGNvdW50aW5nIGhvdXNlIHdoZXJlIGEgdGVsZWdyYXBoIHJpbmdzIGFuZCB3b3JrZXJzIHdhaXQgb3V0c2lkZSBieSB0aGUgcml2ZXIuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdQbG90IFN1bW1hcnk6IHJlc3RhdGVzIHN1cmZhY2UgZGV0YWlscyBpbnN0ZWFkIG9mIGFkdmFuY2luZyBhbiBpbnRlcnByZXRpdmUgaGlzdG9yaWNhbCBhcmd1bWVudC4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNDgsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgcHN5Y2hvbG9naWNhbDogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdmbC1wLTEnLFxuICAgICAgICAgIHRleHQ6ICdUaHJvdWdoIEFydGh1clx1MjAxOXMgbWV0aWN1bG91cyBpbmt3ZWxsIHJpdHVhbCBhbmQgc29tYXRpYyBmcmVlemUgYmVuZWF0aCB0aGUgZm9yZW1hblx1MjAxOXMgZm9vdHN0ZXBzLCBWYW5jZSBwb3J0cmF5cyBoeXBlci1vcmRlcmxpbmVzcyBhcyBhIGZyYWdpbGUgZGVmZW5zZSBhZ2FpbnN0IGluaGVyaXRlZCBkcmVhZC4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdjb2hlcmVudCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdGb2N1c2VkIFBzeWNob2xvZ2ljYWwgdGhlc2lzOiBsaW5rcyBjb25jcmV0ZSBiZWhhdmlvcmFsIGN1ZXMgZGlyZWN0bHkgdG8gQXJ0aHVyXHUyMDE5cyB1bmRlcmx5aW5nIGFueGlldHkgYW5kIGNvcGluZyBtZWNoYW5pc20uJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDEwMCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZmwtcC0yJyxcbiAgICAgICAgICB0ZXh0OiAnQXJ0aHVyXHUyMDE5cyBhbnhpZXR5IGFib3V0IHRoZSBpbmt3ZWxsIGRpcmVjdGx5IGV4cGxhaW5zIHdoeSB0aGUgbWlsbCBzeW5kaWNhdGUgYWRvcHRlZCBlbGVjdHJpYyBhcmMgbGFtcHMgYW5kIGJyYXNzIGNvbXBhbnkgc2NyaXAuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnbWl4ZWQnLFxuICAgICAgICAgIG1peGVkTGVuczogJ3NvY2lvZWNvbm9taWMnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnTWl4ZWQtTGVucyBUcmFwOiB0cmVhdHMgb25lIGNsZXJrXHUyMDE5cyBpbnRlcm5hbCBwc3ljaG9sb2d5IGFzIHRoZSBjYXVzZSBvZiBzdHJ1Y3R1cmFsIGluZHVzdHJpYWwgYW5kIGVjb25vbWljIHN5c3RlbXMuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDUyLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdmbC1wLTMnLFxuICAgICAgICAgIHRleHQ6ICdBcnRodXIgc2VjcmV0bHkgcGxhbnMgdG8gYnVybiBkb3duIHRoZSBjb3VudGluZyBob3VzZSBiZWNhdXNlIGhlIGhhdGVzIGV2ZXJ5IHNpbmdsZSB3b3JrZXIgYXQgdGhlIGZvdW5kcnkuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ1Vuc3VwcG9ydGVkIEluZmVyZW5jZTogaW52ZW50cyBob3N0aWxlIGludGVudCB0aGF0IGNvbnRyYWRpY3RzIEFydGh1clx1MjAxOXMgZmVhcmZ1bCwgYXZvaWRhbnQgYmVoYXZpb3IgaW4gdGhlIHRleHQuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDU4LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdmbC1wLTQnLFxuICAgICAgICAgIHRleHQ6ICdBcnRodXIgc3RyYWlnaHRlbnMgaGlzIGJyYXNzIGlua3dlbGwgYW5kIGxvb2tzIGRvd24gYXQgaGlzIGxlZGdlciB3aGVuIHRoZSBmb3JlbWFuIHdhbGtzIHBhc3QgdXBzdGFpcnMuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdXJmYWNlIFN1bW1hcnk6IGRlc2NyaWJlcyBBcnRodXJcdTIwMTlzIGFjdGlvbnMgd2l0aG91dCBpbnRlcnByZXRpbmcgdGhlaXIgcHN5Y2hvbG9naWNhbCBzaWduaWZpY2FuY2UuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDQ4LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHNvY2lvZWNvbm9taWM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZmwtcy0xJyxcbiAgICAgICAgICB0ZXh0OiAnVmFuY2UgZXhwb3NlcyBhbiBleHRyYWN0aXZlIGNsYXNzIGhpZXJhcmNoeSBpbiB3aGljaCBjb21wYW55IHNjcmlwIHRyYXBzIHdvcmtlcnMgZWNvbm9taWNhbGx5IHdoaWxlIHVwc3RhaXJzIHNwYXRpYWwgcml0dWFscyBlbmZvcmNlIGRhaWx5IGRlZmVyZW5jZSBmcm9tIHN1Ym9yZGluYXRlIGNsZXJrcy4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdjb2hlcmVudCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDb2hlcmVudCBTb2NpYWwvQ2xhc3MgUG93ZXIgdGhlc2lzOiBjb25uZWN0cyBtYXRlcmlhbCB3YWdlIGNvbnRyb2wgKHNjcmlwKSB3aXRoIHN5bWJvbGljIHN0YXR1cyBwb2xpY2luZyAoc3RhbmRpbmcgZGVmZXJlbmNlKS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogMTAwLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdmbC1zLTInLFxuICAgICAgICAgIHRleHQ6ICdUaGUgYm9hcmQgbWVtYmVyc1x1MjAxOSBsaW5lbiBwYXJjaG1lbnQgcHJvdmVzIHRoYXQgQXJ0aHVyXHUyMDE5cyBjaGlsZGhvb2QgdHJhdW1hIG92ZXIgaGlzIGZhdGhlclx1MjAxOXMgc2hvcCB3YXMgY2F1c2VkIGJ5IHRlbGVncmFwaCB0YXJpZmZzLicsXG4gICAgICAgICAgcXVhbGl0eTogJ21peGVkJyxcbiAgICAgICAgICBtaXhlZExlbnM6ICdoaXN0b3JpY2FsJyxcbiAgICAgICAgICBmZWVkYmFjazogJ01peGVkLUxlbnMgVHJhcDogbWFzaGVzIHRvZ2V0aGVyIGNsYXNzIHN5bWJvbHMsIHBlcnNvbmFsIHRyYXVtYSwgYW5kIGhpc3RvcmljYWwgdGVjaG5vbG9neSBpbnRvIGFuIGluY29oZXJlbnQgY2F1c2FsIGNoYWluLicsXG4gICAgICAgICAgYmFzZVNjb3JlOiA1MixcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZmwtcy0zJyxcbiAgICAgICAgICB0ZXh0OiAnVGhlIHBhc3NhZ2UgZGVtb25zdHJhdGVzIHRoYXQgZXZlcnkgZmFjdG9yeSB3b3JrZXIgaW4gdGhlIHRvd24gaXMgZ3VhcmFudGVlZCB0byBiZWNvbWUgYSBib2FyZCBtZW1iZXIgdGhyb3VnaCBkaXNjaXBsaW5lZCBib29ra2VlcGluZy4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdvdmVyZ2VuZXJhbGl6ZWQnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQ29udHJhZGljdHMgVGV4dHVhbCBFdmlkZW5jZTogdGhlIHNjcmlwIHN5c3RlbSBhbmQgcmlnaWQgdXBzdGFpcnMvZG93bnN0YWlycyBib3VuZGFyeSBkZXBpY3QgaW1tb2JpbGl0eSwgbm90IHVwd2FyZCBtb2JpbGl0eS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTYsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2ZsLXMtNCcsXG4gICAgICAgICAgdGV4dDogJ0RvY2toYW5kcyByZWNlaXZlIGJyYXNzIGNvaW5zIGZvciB0aGUgY29tcGFueSBzdG9yZSwgYW5kIGJvYXJkIG1lbWJlcnMgc2lnbiBwYXBlcnMgb24gdGhlIHVwcGVyIGZsb29yLicsXG4gICAgICAgICAgcXVhbGl0eTogJ3N1bW1hcnknLFxuICAgICAgICAgIGZlZWRiYWNrOiAnU3VyZmFjZSBTdW1tYXJ5OiBsaXN0cyBlY29ub21pYyBmYWN0cyB3aXRob3V0IGFuYWx5emluZyBob3cgdGhleSBzdXN0YWluIHBvd2VyIGltYmFsYW5jZXMuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDQ4LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHRha2Vhd2F5czoge1xuICAgICAgaGlzdG9yaWNhbDogJ1JlYWRpbmcgdGhyb3VnaCBIaXN0b3JpY2FsIENvbnRleHQgcmV2ZWFscyBob3cgMTg5MHMgdGVsZWdyYXBoIG1hcmtldHMsIHRoZSBQYW5pYyBvZiBcdTIwMTk5MywgYW5kIGVsZWN0cmljIGFyYyBsaWdodGluZyB0cmFuc2Zvcm1lZCBsYWJvciBpbnRvIGEgcmVsZW50bGVzcywgd2VhdGhlcmxlc3Mgc2NoZWR1bGUuJyxcbiAgICAgIHBzeWNob2xvZ2ljYWw6ICdSZWFkaW5nIHRocm91Z2ggQ2hhcmFjdGVyIFBzeWNob2xvZ3kgc2hpZnRzIGF0dGVudGlvbiBmcm9tIHRoZSBtYWNoaW5lcnkgdG8gQXJ0aHVyXHUyMDE5cyBpbnRlcm5hbCBkZWZlbnNlIHJpdHVhbHNcdTIwMTR0dXJuaW5nIGEgbmVhdCBkZXNrIGludG8gYSBzeW1wdG9tIG9mIHVuc3Bva2VuIGRyZWFkLicsXG4gICAgICBzb2Npb2Vjb25vbWljOiAnUmVhZGluZyB0aHJvdWdoIFNvY2lhbC9DbGFzcyBQb3dlciBoaWdobGlnaHRzIGhvdyBjb21wYW55IHNjcmlwIGFuZCBlbmZvcmNlZCBwaHlzaWNhbCBkZWZlcmVuY2Ugb3BlcmF0ZSB0b2dldGhlciB0byBrZWVwIHdlYWx0aCBhbmQgYXV0aG9yaXR5IGNvbmNlbnRyYXRlZCB1cHN0YWlycy4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dsYXNzLWhhcmJvcicsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICdHbGFzcyBIYXJib3InLFxuICAgIGF1dGhvcjogJ0p1bGlhbiBNZXJjZXInLFxuICAgIHllYXJTZXR0aW5nOiAnMTkyNyBcdTAwQjcgUG9zdC1XYXIgQ29hc3RhbCBFc3RhdGUnLFxuICAgIGZlYXR1cmVkTGVuczogJ3BzeWNob2xvZ2ljYWwnLFxuICAgIGNvbnRleHRCcmllZjpcbiAgICAgICdOZWFybHkgYSBkZWNhZGUgYWZ0ZXIgdGhlIGFybWlzdGljZSwgZm9ybWVyIGNhcnRvZ3JhcGhlciBFdmVseW4gTWFyc2ggaG9zdHMgYSBzdW1tZXIgZ2FyZGVuIHRlYSBhdCBoZXIgZmFtaWx5XHUyMDE5cyBjbGlmZnNpZGUgY29uc2VydmF0b3J5IHdoaWxlIGF2b2lkaW5nIHRoZSBzZWFsZWQgY3JhdGUgaW4gdGhlIHN0dWR5LicsXG4gICAgbGluZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnaC0xJyxcbiAgICAgICAgdGV4dDogJ0V2ZWx5biBsYXVnaGVkIGEgZnJhY3Rpb24gb2YgYSBzZWNvbmQgdG9vIGJyaWdodGx5IHdoZW5ldmVyIHRoZSBncmFtb3Bob25lIHBhdXNlZCwgZmlsbGluZyBldmVyeSBzaWxlbmNlIGJlZm9yZSBhbnlvbmUgY291bGQgYXNrIGFib3V0IGhlciBicm90aGVyXHUyMDE5cyBjb21wYXNzLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAncHN5Y2hvbG9naWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdQZXJmb3JtYXRpdmUgRGVmbGVjdGlvbicsXG4gICAgICAgIGxlbnNOb3RlOiAnRXhwb3NlcyBjb21wdWxzaXZlIGNoZWVyZnVsbmVzcyB1c2VkIHRvIHBvbGljZSBjb252ZXJzYXRpb24gYW5kIHdhcmQgb2ZmIHVucmVzb2x2ZWQgZ3JpZWYuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnRXZlbHluXHUyMDE5cyBmb3JjZWQgbGF1Z2h0ZXIgdG8gYmxvY2sgcGFpbmZ1bCBtZW1vcmllcyBpcyBDaGFyYWN0ZXIgUHN5Y2hvbG9neSBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnaC0yJyxcbiAgICAgICAgdGV4dDogJ1NhbHQgbWlzdCBkcmlmdGVkIGFjcm9zcyB0aGUgaHlkcmFuZ2VhIGJlZHMgYXMgdGhlIGFmdGVybm9vbiBmZXJyeSByb3VuZGVkIHRoZSBicmVha3dhdGVyLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnbmV1dHJhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdDb2FzdGFsIEF0bW9zcGhlcmUnLFxuICAgICAgICBsZW5zTm90ZTogJ1NjZW5pYyBiYWNrZHJvcCBkZXRhaWwgdGhhdCBlc3RhYmxpc2hlcyBtb29kIHJhdGhlciB0aGFuIGEgc3BlY2lmaWMgY3JpdGljYWwgbGVucy4nLFxuICAgICAgICBtaXNtYXRjaEhpbnQ6ICdUaGlzIGxpbmUgaXMgY29hc3RhbCBzY2VuZXJ5IFx1MjAxNCBzZWFyY2ggZm9yIGxpbmVzIGNhcnJ5aW5nIHBzeWNob2xvZ2ljYWwsIGhpc3RvcmljYWwsIG9yIGNsYXNzIHNpZ25hbHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2gtMycsXG4gICAgICAgIHRleHQ6ICdJbiBoZXIgcG9ja2V0LCBzaGUgcm9sbGVkIGEgc21vb3RoIGJyYXNzIHR1bmljIGJ1dHRvbiB1bnRpbCBoZXIgdGh1bWIgYWNoZWQsIHN0b3BwaW5nIG9ubHkgd2hlbiBzaGUgY2F1Z2h0IGhlciByZWZsZWN0aW9uIGluIHRoZSBzaWx2ZXIgdGVhcG90LicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAncHN5Y2hvbG9naWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdUYWN0aWxlIEdyb3VuZGluZyAmIFNlbGYtU3VydmVpbGxhbmNlJyxcbiAgICAgICAgbGVuc05vdGU6ICdSZXZlYWxzIHByaXZhdGUgZ3JpZWYgY2hhbm5lbGVkIGludG8gYSBjb25jZWFsZWQgcGh5c2ljYWwgaGFiaXQsIGltbWVkaWF0ZWx5IGhpZGRlbiB1bmRlciBzb2NpYWwgc2NydXRpbnkuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnSGlkZGVuIGZpZGdldGluZyBhbmQgc2VsZi1tb25pdG9yaW5nIGluIGEgcmVmbGVjdGlvbiBwb2ludCBkaXJlY3RseSB0byBDaGFyYWN0ZXIgUHN5Y2hvbG9neS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnaC00JyxcbiAgICAgICAgdGV4dDogJ1RoZSBndWVzdHMgc3Bva2UgY2FzdWFsbHkgb2Ygd2lyZWxlc3MgYnJvYWRjYXN0cyBmcm9tIExvbmRvbiBhbmQgdGhlIG5ldyBjb2FzdGFsIG1vdG9yLXJvYWQsIGVhZ2VyIHRvIHByb3ZlIHRoZSB0cmVuY2hlcyBiZWxvbmdlZCB0byBhbm90aGVyIGNlbnR1cnkuJyxcbiAgICAgICAgcHJpbWFyeUxlbnM6ICdoaXN0b3JpY2FsJyxcbiAgICAgICAgY2FsbG91dFRhZzogJzE5MjBzIFBvc3QtV2FyIE1vZGVybml0eScsXG4gICAgICAgIGxlbnNOb3RlOiAnQ2FwdHVyZXMgaW50ZXJ3YXIgY3VsdHVyYWwgZmFzY2luYXRpb24gd2l0aCByYWRpbyBhbmQgbW90b3JpbmcgYXMgYW4gZXNjYXBlIGZyb20gcmVjZW50IHdhciBtZW1vcnkuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnSW50ZXJ3YXIgd2lyZWxlc3MgYnJvYWRjYXN0cyBhbmQgcG9zdC10cmVuY2ggZXNjYXBpc20gYmVsb25nIHRvIEhpc3RvcmljYWwgQ29udGV4dC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnaC01JyxcbiAgICAgICAgdGV4dDogJ1Rocm91Z2ggdGhlIGhlZGdlcywgdGhlIHNlYXNvbmFsIGdyb3VuZHNrZWVwZXJzIGF0ZSBpbiB0aGUgdG9vbCBzaGVkIGJlY2F1c2UgdGhlIGVzdGF0ZSBjb3ZlbmFudCBiYXJyZWQgaGlyZWQgc3RhZmYgZnJvbSB0aGUgdGVycmFjZSBzaWdodGxpbmVzLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdJbnZpc2libGUgTGFib3IgQ292ZW5hbnQnLFxuICAgICAgICBsZW5zTm90ZTogJ1Nob3dzIGhvdyBwcm9wZXJ0eSBydWxlcyBlcmFzZSB3b3JraW5nLWNsYXNzIGxhYm9yIGZyb20gdmlldyB0byBwcmVzZXJ2ZSBhbiBpbGx1c2lvbiBvZiBlZmZvcnRsZXNzIGxlaXN1cmUuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnRXN0YXRlIGNvdmVuYW50cyBoaWRpbmcgZ3JvdW5kc2tlZXBlcnMgZnJvbSB0ZXJyYWNlIHZpZXcgYXJlIFNvY2lhbC9DbGFzcyBQb3dlciBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnaC02JyxcbiAgICAgICAgdGV4dDogJ1NoZSBoYWQgbWVtb3JpemVkIGV2ZXJ5IGNyYWNrIGluIHRoZSBjb25zZXJ2YXRvcnkgY2VpbGluZyBzbyBoZXIgZXllcyB3b3VsZCBuZXZlciBkcmlmdCB0b3dhcmQgdGhlIHVub3BlbmVkIFJlZCBDcm9zcyBwYXJjZWwgb24gdGhlIGNlZGFyIGNoZXN0LicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAncHN5Y2hvbG9naWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdEZWxpYmVyYXRlIENvZ25pdGl2ZSBBdm9pZGFuY2UnLFxuICAgICAgICBsZW5zTm90ZTogJ0RlbW9uc3RyYXRlcyBhY3RpdmUgbWVudGFsIGNob3Jlb2dyYXBoeSBkZXNpZ25lZCB0byBwcmV2ZW50IGNvbmZyb250aW5nIGEgdGFuZ2libGUgcmVtaW5kZXIgb2YgbG9zcy4nLFxuICAgICAgICBtaXNtYXRjaEhpbnQ6ICdNZW1vcml6aW5nIGNlaWxpbmcgY3JhY2tzIHRvIGF2b2lkIGFuIHVub3BlbmVkIHBhcmNlbCBpcyBjbGFzc2ljIENoYXJhY3RlciBQc3ljaG9sb2d5IGV2aWRlbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2doLTcnLFxuICAgICAgICB0ZXh0OiAnT24gdGhlIHNpZGUgdGFibGUgbGF5IGEgZm9sZGVkIG5ld3NwYXBlciBhbm5vdW5jaW5nIHRoZSB0cmFuc2F0bGFudGljIGZsaWdodCwgaXRzIGluayBzdGlsbCBkYW1wIGJlc2lkZSBhIHN0YWNrIG9mIHdhci1ib25kIGNlcnRpZmljYXRlcy4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ2hpc3RvcmljYWwnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnMTkyNyBBdmlhdGlvbiAmIFdhciBCb25kcycsXG4gICAgICAgIGxlbnNOb3RlOiAnSnV4dGFwb3NlcyAxOTI3IHRlY2hub2xvZ2ljYWwgb3B0aW1pc20gd2l0aCBsaW5nZXJpbmcgZmluYW5jaWFsIGFydGlmYWN0cyBvZiB0aGUgR3JlYXQgV2FyLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ1RyYW5zYXRsYW50aWMgZmxpZ2h0IGhlYWRsaW5lcyBiZXNpZGUgd2FyLWJvbmQgY2VydGlmaWNhdGVzIGFuY2hvciBIaXN0b3JpY2FsIENvbnRleHQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2gtOCcsXG4gICAgICAgIHRleHQ6ICdPbmx5IGZhbWlsaWVzIHdob3NlIGRlZWRzIHByZWRhdGVkIHRoZSBoYXJib3IgcmFpbCBsaW5lIHJlY2VpdmVkIGVtYm9zc2VkIGludml0YXRpb25zIHRvIHRoZSBjb25zZXJ2YXRvcnlcdTIwMTlzIHNvbHN0aWNlIHNhbG9uLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdPbGQtTW9uZXkgR2F0ZWtlZXBpbmcnLFxuICAgICAgICBsZW5zTm90ZTogJ0hpZ2hsaWdodHMgaGVyZWRpdGFyeSBsYW5kIHRlbnVyZSB1c2VkIHRvIHJlc3RyaWN0IHNvY2lhbCBwcmVzdGlnZSBhbmQgZXhjbHVkZSBuZXdjb21lcnMuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnUmVzdHJpY3Rpbmcgc2Fsb24gaW52aXRhdGlvbnMgYnkgaGVyZWRpdGFyeSBsYW5kIGRlZWRzIGJlbG9uZ3MgdG8gU29jaWFsL0NsYXNzIFBvd2VyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGhlc2VzOiB7XG4gICAgICBwc3ljaG9sb2dpY2FsOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2doLXAtMScsXG4gICAgICAgICAgdGV4dDogJ01lcmNlciBkZXBpY3RzIEV2ZWx5blx1MjAxOXMgZ3JpZWYgbm90IGFzIHZpc2libGUgd2VlcGluZywgYnV0IGFzIGV4aGF1c3RpbmcgaHlwZXItdmlnaWxhbmNlXHUyMDE0dXNpbmcgdGltZWQgbGF1Z2h0ZXIsIGNvbmNlYWxlZCB0YWN0aWxlIGhhYml0cywgYW5kIHZpc3VhbCBhdm9pZGFuY2UgdG8gaG9sZCBwYWluZnVsIG1lbW9yeSBhdCBiYXkuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnY29oZXJlbnQnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnRXhlbXBsYXJ5IFBzeWNob2xvZ2ljYWwgdGhlc2lzOiBzeW50aGVzaXplcyBFdmVseW5cdTIwMTlzIHZvY2FsIGRlZmxlY3Rpb24sIGhpZGRlbiBidXR0b24gcml0dWFsLCBhbmQgY2VpbGluZy1nYXppbmcgaW50byBvbmUgdGlnaHQgY2xhaW0uJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDEwMCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZ2gtcC0yJyxcbiAgICAgICAgICB0ZXh0OiAnRXZlbHluXHUyMDE5cyBhdm9pZGFuY2Ugb2YgdGhlIFJlZCBDcm9zcyBwYXJjZWwgcHJvdmVzIHRoYXQgdGhlIGVzdGF0ZSBjb3ZlbmFudFx1MjAxOXMgZXhjbHVzaW9uIG9mIGdyb3VuZHNrZWVwZXJzIHdhcyBkZXNpZ25lZCB0byBwcm9tb3RlIHdpcmVsZXNzIHJhZGlvLicsXG4gICAgICAgICAgcXVhbGl0eTogJ21peGVkJyxcbiAgICAgICAgICBtaXhlZExlbnM6ICdzb2Npb2Vjb25vbWljJyxcbiAgICAgICAgICBmZWVkYmFjazogJ01peGVkLUxlbnMgVHJhcDogZnVzZXMgRXZlbHluXHUyMDE5cyBwcml2YXRlIG1vdXJuaW5nIHdpdGggY2xhc3MgY292ZW5hbnRzIGFuZCAxOTIwcyB0ZWNobm9sb2d5IHdpdGhvdXQgbG9naWNhbCBncm91bmRpbmcuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDUyLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdnaC1wLTMnLFxuICAgICAgICAgIHRleHQ6ICdCZWNhdXNlIEV2ZWx5biBsYXVnaHMgZHVyaW5nIHRoZSB0ZWEgcGFydHksIHNoZSBoYXMgY29tcGxldGVseSByZWNvdmVyZWQgZnJvbSB0aGUgd2FyIGFuZCBmZWVscyBubyBsaW5nZXJpbmcgc29ycm93LicsXG4gICAgICAgICAgcXVhbGl0eTogJ292ZXJnZW5lcmFsaXplZCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNaXNyZWFkcyBTdWJ0ZXh0OiB0YWtlcyBFdmVseW5cdTIwMTlzIHBlcmZvcm1hdGl2ZSBsYXVnaHRlciBhdCBmYWNlIHZhbHVlIHdoaWxlIGlnbm9yaW5nIHRoZSBicmFzcyBidXR0b24gYW5kIHVub3BlbmVkIHBhcmNlbC4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTUsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2doLXAtNCcsXG4gICAgICAgICAgdGV4dDogJ0V2ZWx5biBob3N0cyBhIHN1bW1lciB0ZWEgaW4gaGVyIGNvbnNlcnZhdG9yeSwgcm9sbHMgYSBidXR0b24gaW4gaGVyIHBvY2tldCwgYW5kIGF2b2lkcyBsb29raW5nIGF0IGEgYm94IG9uIHRoZSBjaGVzdC4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdzdW1tYXJ5JyxcbiAgICAgICAgICBmZWVkYmFjazogJ1N1cmZhY2UgU3VtbWFyeTogY2F0YWxvZ3VlcyBldmVudHMgd2l0aG91dCBhbmFseXppbmcgd2hhdCB0aGV5IHJldmVhbCBhYm91dCBFdmVseW5cdTIwMTlzIGlubmVyIGxpZmUuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDQ4LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIGhpc3RvcmljYWw6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZ2gtaC0xJyxcbiAgICAgICAgICB0ZXh0OiAnQnkgcGFpcmluZyB3aXJlbGVzcyBicm9hZGNhc3RzIGFuZCB0cmFuc2F0bGFudGljIGZsaWdodCBuZXdzIHdpdGggbGluZ2VyaW5nIHdhci1ib25kIGNlcnRpZmljYXRlcywgTWVyY2VyIGNhcHR1cmVzIGFuIGludGVyd2FyIHNvY2lldHkgc3RyYWluaW5nIHRvIG91dHJ1biB0aGUgc2hhZG93IG9mIHRoZSB0cmVuY2hlcy4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdjb2hlcmVudCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdHJvbmcgSGlzdG9yaWNhbCBDb250ZXh0IHRoZXNpczogcmVhZHMgdGhlIGNvbnRyYXN0IGJldHdlZW4gMTkyNyBtb2Rlcm5pdHkgYW5kIHdhciBhcnRpZmFjdHMgYXMgYSBjdWx0dXJhbCBzbmFwc2hvdCBvZiB0aGUgaW50ZXJ3YXIgZXJhLicsXG4gICAgICAgICAgYmFzZVNjb3JlOiAxMDAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2doLWgtMicsXG4gICAgICAgICAgdGV4dDogJ1RoZSAxOTI3IHRyYW5zYXRsYW50aWMgZmxpZ2h0IGhlYWRsaW5lIGRpcmVjdGx5IGNhdXNlcyBFdmVseW4gdG8gcm9sbCBhIGJyYXNzIGJ1dHRvbiBpbiBoZXIgcG9ja2V0IGFuZCBoaWRlIGZyb20gdGhlIGdyb3VuZHNrZWVwZXJzLicsXG4gICAgICAgICAgcXVhbGl0eTogJ21peGVkJyxcbiAgICAgICAgICBtaXhlZExlbnM6ICdwc3ljaG9sb2dpY2FsJyxcbiAgICAgICAgICBmZWVkYmFjazogJ01peGVkLUxlbnMgVHJhcDogZm9yY2VzIGEgZmFsc2UgY2F1c2UtYW5kLWVmZmVjdCBsaW5rIGJldHdlZW4gaGlzdG9yaWNhbCBuZXdzIGFuZCB1bnJlbGF0ZWQgcGVyc29uYWwvY2xhc3MgZGV0YWlscy4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTQsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2doLWgtMycsXG4gICAgICAgICAgdGV4dDogJ1RoZSBleGNlcnB0IHByb3ZlcyB0aGF0IDE5MjBzIHJhZGlvIGJyb2FkY2FzdHMgZWxpbWluYXRlZCBhbGwgbWVtb3J5IG9mIFdvcmxkIFdhciBJIGFjcm9zcyBldmVyeSBzb2NpYWwgZ3JvdXAuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ092ZXJnZW5lcmFsaXplZCBDbGFpbTogdGhlIGd1ZXN0c1x1MjAxOSBlYWdlcm5lc3MgdG8gbW92ZSBvbiBhY3R1YWxseSB1bmRlcnNjb3JlcyBob3cgcHJlc2VudCB0aGUgd2FyXHUyMDE5cyBtZW1vcnkgcmVtYWlucy4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNjAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2doLWgtNCcsXG4gICAgICAgICAgdGV4dDogJ0d1ZXN0cyB0YWxrIGFib3V0IExvbmRvbiByYWRpbyBhbmQgYSBjb2FzdGFsIHJvYWQgd2hpbGUgYSBuZXdzcGFwZXIgc2l0cyBuZXh0IHRvIG9sZCBjZXJ0aWZpY2F0ZXMgb24gYSB0YWJsZS4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdzdW1tYXJ5JyxcbiAgICAgICAgICBmZWVkYmFjazogJ1N1cmZhY2UgU3VtbWFyeTogbGlzdHMgcGVyaW9kIHByb3BzIHdpdGhvdXQgaW50ZXJwcmV0aW5nIHRoZWlyIGhpc3RvcmljYWwgdGVuc2lvbi4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNDgsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgc29jaW9lY29ub21pYzogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdnaC1zLTEnLFxuICAgICAgICAgIHRleHQ6ICdUaHJvdWdoIHNpZ2h0bGluZSBjb3ZlbmFudHMgdGhhdCBjb25jZWFsIGhpcmVkIGdyb3VuZHNrZWVwZXJzIGFuZCBzYWxvbiBpbnZpdGF0aW9ucyB0aWVkIHRvIGFuY2VzdHJhbCBkZWVkcywgTWVyY2VyIHNob3dzIGhvdyBlbGl0ZSBsZWlzdXJlIGRlcGVuZHMgb24gYm90aCBpbnZpc2libGUgbGFib3IgYW5kIGhlcmVkaXRhcnkgZXhjbHVzaW9uLicsXG4gICAgICAgICAgcXVhbGl0eTogJ2NvaGVyZW50JyxcbiAgICAgICAgICBmZWVkYmFjazogJ1NoYXJwIFNvY2lhbC9DbGFzcyBQb3dlciB0aGVzaXM6IHVuaWZpZXMgc3BhdGlhbCBlcmFzdXJlIG9mIHdvcmtlcnMgd2l0aCBvbGQtbW9uZXkgZ2F0ZWtlZXBpbmcuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDEwMCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZ2gtcy0yJyxcbiAgICAgICAgICB0ZXh0OiAnVGhlIGNvbnNlcnZhdG9yeVx1MjAxOXMgZW1ib3NzZWQgaW52aXRhdGlvbnMgZXhwbGFpbiB3aHkgRXZlbHluIHJlZnVzZXMgdG8gb3BlbiBoZXIgYnJvdGhlclx1MjAxOXMgUmVkIENyb3NzIHBhcmNlbCBhZnRlciB0aGUgYXJtaXN0aWNlLicsXG4gICAgICAgICAgcXVhbGl0eTogJ21peGVkJyxcbiAgICAgICAgICBtaXhlZExlbnM6ICdwc3ljaG9sb2dpY2FsJyxcbiAgICAgICAgICBmZWVkYmFjazogJ01peGVkLUxlbnMgVHJhcDogbWlzdGFrZXMgY2xhc3MgZ2F0ZWtlZXBpbmcgZm9yIHRoZSByb290IG9mIEV2ZWx5blx1MjAxOXMgcGVyc29uYWwgYmVyZWF2ZW1lbnQuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDUyLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdnaC1zLTMnLFxuICAgICAgICAgIHRleHQ6ICdUaGUgZXN0YXRlXHUyMDE5cyBydWxlcyBwcm92ZSB0aGF0IGNvYXN0YWwgZ3JvdW5kc2tlZXBlcnMgcHJlZmVycmVkIGVhdGluZyBpbiB0aGUgdG9vbCBzaGVkIHRvIGF2b2lkIGhlYXJpbmcgdGhlIGdyYW1vcGhvbmUuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ1Vuc3VwcG9ydGVkIERpc3RvcnRpb246IGlnbm9yZXMgdGhhdCB0aGUgY292ZW5hbnQgZXhwbGljaXRseSBiYXJyZWQgaGlyZWQgc3RhZmYgZnJvbSB0aGUgdGVycmFjZS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTQsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2doLXMtNCcsXG4gICAgICAgICAgdGV4dDogJ0dyb3VuZHNrZWVwZXJzIGVhdCBpbnNpZGUgYSBzaGVkIGJlaGluZCB0aGUgaGVkZ2VzIHdoaWxlIGxvbmctZXN0YWJsaXNoZWQgZmFtaWxpZXMgcmVjZWl2ZSBpbnZpdGF0aW9ucyB0byB0aGUgc2Fsb24uJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdXJmYWNlIFN1bW1hcnk6IGRlc2NyaWJlcyB0aGUgc2VhdGluZyBhcnJhbmdlbWVudCB3aXRob3V0IGFuYWx5emluZyB0aGUgY2xhc3MgcG93ZXIgYmVoaW5kIGl0LicsXG4gICAgICAgICAgYmFzZVNjb3JlOiA0OCxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICB0YWtlYXdheXM6IHtcbiAgICAgIHBzeWNob2xvZ2ljYWw6ICdUaGUgUHN5Y2hvbG9naWNhbCBsZW5zIHR1cm5zIGEgcG9saXRlIGdhcmRlbiB0ZWEgaW50byBhIHRlbnNlIGNob3Jlb2dyYXBoeSBvZiBncmllZiwgc2hvd2luZyBob3cgc2lsZW5jZSwgb2JqZWN0cywgYW5kIGdhemUgcmV2ZWFsIHVuc3Bva2VuIHRyYXVtYS4nLFxuICAgICAgaGlzdG9yaWNhbDogJ1RoZSBIaXN0b3JpY2FsIGxlbnMgcmVmcmFtZXMgdGhlIHRlYSBwYXJ0eSBhcyBhIDE5MjcgY3VsdHVyYWwgY3Jvc3Nyb2Fkc1x1MjAxNGNhdWdodCBiZXR3ZWVuIGV4dWJlcmFudCB3aXJlbGVzcy1hZ2UgbW9kZXJuaXR5IGFuZCB0aGUgdW5yZXNvbHZlZCBzaGFkb3cgb2YgdGhlIHRyZW5jaGVzLicsXG4gICAgICBzb2Npb2Vjb25vbWljOiAnVGhlIFNvY2lhbC9DbGFzcyBsZW5zIGV4cG9zZXMgdGhlIGhpZGRlbiBhcmNoaXRlY3R1cmUgb2YgdGhlIGVzdGF0ZSwgd2hlcmUgaGVyZWRpdGFyeSBkZWVkcyBhbmQgc2lnaHRsaW5lIHJ1bGVzIG1hbnVmYWN0dXJlIGVmZm9ydGxlc3MgdXBwZXItY2xhc3MgcG9pc2UuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZWx2ZXQtc3RhaXInLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnVGhlIFZlbHZldCBTdGFpcicsXG4gICAgYXV0aG9yOiAnTmFkaWEgT2thZm9yJyxcbiAgICB5ZWFyU2V0dGluZzogJzE5MDggXHUwMEI3IE1ldHJvcG9saXRhbiBPcGVyYSBIb3VzZScsXG4gICAgZmVhdHVyZWRMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgY29udGV4dEJyaWVmOlxuICAgICAgJ09uIG9wZW5pbmcgbmlnaHQgYXQgdGhlIGdpbGRlZCBHcmFuZCBMeXJpYyBIYWxsLCBzZWFtc3RyZXNzIE1pcmlhbSBUaG9ybmUgZGVsaXZlcnMgYSByZXBhaXJlZCBjYXBlIHRvIHRoZSBwYXRyb25cdTIwMTlzIGJveCB3aGlsZSB0aGUgb3JjaGVzdHJhIHR1bmVzIGJlbG93LicsXG4gICAgbGluZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2cy0xJyxcbiAgICAgICAgdGV4dDogJ01pcmlhbSBjbGltYmVkIHRoZSBuYXJyb3cgaXJvbiBzZXJ2aWNlIHN0YWlyIGJlaGluZCB0aGUgcGxhc3RlciB3YWxsLCB3aGVyZSB0aGUgYWlyIHNtZWxsZWQgb2YgYm9pbGVyIHN0ZWFtIGluc3RlYWQgb2YgaW1wb3J0ZWQgYmVyZ2Ftb3QuJyxcbiAgICAgICAgcHJpbWFyeUxlbnM6ICdzb2Npb2Vjb25vbWljJyxcbiAgICAgICAgY2FsbG91dFRhZzogJ1NlZ3JlZ2F0ZWQgQXJjaGl0ZWN0dXJhbCBBY2Nlc3MnLFxuICAgICAgICBsZW5zTm90ZTogJ1VzZXMgZHVhbCBzdGFpcmNhc2VzIGFuZCBzZW5zb3J5IGNvbnRyYXN0IHRvIHNwYXRpYWxpemUgdGhlIGJvdW5kYXJ5IGJldHdlZW4gc2VydmluZyBsYWJvciBhbmQgd2VhbHRoeSBwYXRyb25zLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ1RoZSBoaWRkZW4gaXJvbiBzZXJ2aWNlIHN0YWlyIGNvbnRyYXN0aW5nIHdpdGggcGF0cm9uIGx1eHVyeSBpcyBTb2NpYWwvQ2xhc3MgUG93ZXIgZXZpZGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndnMtMicsXG4gICAgICAgIHRleHQ6ICdCZW5lYXRoIHRoZSBkb21lLCBjZWxsaXN0cyBkcmV3IGxvbmcgYW1iZXIgbm90ZXMgYXMgc2lsayBjdXJ0YWlucyBzd2F5ZWQgaW4gdGhlIGRyYWZ0LicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnbmV1dHJhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdTdGFnZSBBdG1vc3BoZXJlJyxcbiAgICAgICAgbGVuc05vdGU6ICdTZW5zb3J5IGJhY2tkcm9wIGRldGFpbCB0aGF0IHNldHMgdGhlIHZlbnVlXHUyMDE5cyBtb29kIHdpdGhvdXQgYW5jaG9yaW5nIGEgc3BlY2lmaWMgY3JpdGljYWwgYXJndW1lbnQuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnQXRtb3NwaGVyaWMgb3BlcmEtaG91c2UgaW1hZ2VyeSBcdTIwMTQgbG9vayBmb3IgbGluZXMgcmV2ZWFsaW5nIGNsYXNzIHBvd2VyLCBlcmEgY29udGV4dCwgb3IgaW5uZXIgcHN5Y2hvbG9neS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2cy0zJyxcbiAgICAgICAgdGV4dDogJ0hlciBwYXRyb24gcGFpZCBzaXggaHVuZHJlZCBkb2xsYXJzIGZvciBhIHNpbmdsZSB0aWVyIGJveCB5ZXQgZG9ja2VkIE1pcmlhbSB0d28gZGF5c1x1MjAxOSB3YWdlcyBmb3IgYSBsb29zZSBoZW0gZGlzY292ZXJlZCBiZWZvcmUgY3VydGFpbi4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ3NvY2lvZWNvbm9taWMnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnQXN5bW1ldHJpYyBXYWdlICYgTHV4dXJ5JyxcbiAgICAgICAgbGVuc05vdGU6ICdKdXh0YXBvc2VzIGV4dHJhdmFnYW50IGRpc3BsYXkgc3BlbmRpbmcgd2l0aCBwdW5pdGl2ZSB3YWdlIGRlZHVjdGlvbnMgdG8gZXhwb3NlIHN0YXJrIGVjb25vbWljIGxldmVyYWdlLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ0NvbnRyYXN0aW5nIGEgJDYwMCBib3ggd2l0aCBkb2NrZWQgc2VhbXN0cmVzcyB3YWdlcyBpcyBkaXJlY3QgU29jaWFsL0NsYXNzIFBvd2VyIGV2aWRlbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3ZzLTQnLFxuICAgICAgICB0ZXh0OiAnT3V0c2lkZSwgZWxlY3RyaWMgYnJvdWdoYW1zIHF1ZXVlZCBiZW5lYXRoIHRoZSBtYXJxdWVlLCB0aGVpciBkcml2ZXJzIGFyZ3Vpbmcgb3ZlciB0aGUgbmV3bHkgcGFzc2VkIG11bmljaXBhbCBjdXJmZXcgZm9yIGdhcm1lbnQgd29ya3Nob3BzLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnaGlzdG9yaWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICcxOTA4IFVyYmFuIFRyYW5zaXQgJiBMYWJvciBMYXcnLFxuICAgICAgICBsZW5zTm90ZTogJ0xvY2F0ZXMgdGhlIG5pZ2h0IGluIGVhcmx5LTIwdGgtY2VudHVyeSB1cmJhbiBtb2Rlcm5pemF0aW9uIGFuZCBjb250ZXN0ZWQgUHJvZ3Jlc3NpdmUtZXJhIHdvcmtzaG9wIHJlZ3VsYXRpb25zLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ0VsZWN0cmljIGJyb3VnaGFtcyBhbmQgbXVuaWNpcGFsIHdvcmtzaG9wIGN1cmZld3MgYmVsb25nIHRvIEhpc3RvcmljYWwgQ29udGV4dC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2cy01JyxcbiAgICAgICAgdGV4dDogJ01pcmlhbSBwcmFjdGljZWQgaGVyIHBvbGl0ZSBkb3dud2FyZCBzbWlsZSBpbiB0aGUgc2VydmljZSBtaXJyb3IsIHN0YXJ0bGVkIGJ5IGhvdyBxdWlja2x5IGFuZ2VyIHZhbmlzaGVkIGJlaGluZCBhIGZhY2Ugc2hlIGJhcmVseSByZWNvZ25pemVkLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAncHN5Y2hvbG9naWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdTZWxmLUFsaWVuYXRpb24gJiBNYXNraW5nJyxcbiAgICAgICAgbGVuc05vdGU6ICdSZXZlYWxzIGVtb3Rpb25hbCBkaXNzb2NpYXRpb24gYXMgaGFiaXR1YWwgc2VsZi1zdXBwcmVzc2lvbiBhbGllbmF0ZXMgTWlyaWFtIGZyb20gaGVyIG93biByZWZsZWN0aW9uLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ01pcmlhbVx1MjAxOXMgYWxpZW5hdGlvbiBmcm9tIGhlciByZWhlYXJzZWQgc21pbGUgaW4gdGhlIG1pcnJvciBwb2ludHMgdG8gQ2hhcmFjdGVyIFBzeWNob2xvZ3kuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndnMtNicsXG4gICAgICAgIHRleHQ6ICdUaGUgZ2FsbGVyeSB1c2hlcnMgY2hlY2tlZCBldmVyeSBzbGVldmUgY3VmZiBmb3IgdGhlIGd1aWxkIGNyZXN0LCB0dXJuaW5nIGF3YXkgYW55IHRyYWRlc3BlcnNvbiB3aG8gc3RlcHBlZCBvbnRvIHRoZSBjcmltc29uIGNhcnBldCB1bmVzY29ydGVkLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdQb2xpY2VkIFN0YXR1cyBCb3JkZXJzJyxcbiAgICAgICAgbGVuc05vdGU6ICdEZW1vbnN0cmF0ZXMgaW5zdGl0dXRpb25hbCBnYXRla2VlcGluZyB3aGVyZSBkcmVzcyBjb2RlcyBhbmQgdXNoZXJzIGFjdGl2ZWx5IHBhdHJvbCBjbGFzcyBib3VuZGFyaWVzLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ1VzaGVycyBwb2xpY2luZyBjcmltc29uIGNhcnBldCBhY2Nlc3MgYnkgZ3VpbGQgY3Jlc3RzIGlzIFNvY2lhbC9DbGFzcyBQb3dlciBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2cy03JyxcbiAgICAgICAgdGV4dDogJ0EgZm9sZGVkIHN1ZmZyYWdlIHBhbXBobGV0IHNhdCB3ZWRnZWQgaW5zaWRlIHRoZSBjb2F0cm9vbSBsZWRnZXIsIGhhc3RpbHkgdHVja2VkIGJlbmVhdGggdGhlIGV2ZW5pbmdcdTIwMTlzIHBsYXliaWxscyBiZWZvcmUgdGhlIGluc3BlY3RvciBhcnJpdmVkLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnaGlzdG9yaWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdFYXJseS0xOTAwcyBTdWZmcmFnZSBNb2JpbGl6YXRpb24nLFxuICAgICAgICBsZW5zTm90ZTogJ0VtYmVkcyB0aGUgcXVpZXQgY2lyY3VsYXRpb24gb2YgZWFybHktMjB0aC1jZW50dXJ5IGNpdmljIGFjdGl2aXNtIHdpdGhpbiBhIGdsaXR0ZXJpbmcgY3VsdHVyYWwgdmVudWUuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnVGhlIGNvbmNlYWxlZCBzdWZmcmFnZSBwYW1waGxldCByZWZsZWN0cyBlYXJseS0xOTAwcyBIaXN0b3JpY2FsIENvbnRleHQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndnMtOCcsXG4gICAgICAgIHRleHQ6ICdFdmVuIGFmdGVyIHN0ZXBwaW5nIGJhY2sgaW50byB0aGUgaGFsbHdheSwgTWlyaWFtXHUyMDE5cyBmaW5nZXJzIGtlcHQgbWltaWNraW5nIHRoZSBzdGl0Y2ggcmh5dGhtIGFnYWluc3QgaGVyIHBhbG0gdG8ga2VlcCBoZXIgdm9pY2UgZnJvbSB0cmVtYmxpbmcuJyxcbiAgICAgICAgcHJpbWFyeUxlbnM6ICdwc3ljaG9sb2dpY2FsJyxcbiAgICAgICAgY2FsbG91dFRhZzogJ01vdG9yIEhhYml0IGFzIEVtb3Rpb25hbCBBbmNob3InLFxuICAgICAgICBsZW5zTm90ZTogJ1Nob3dzIGhvdyByZXBldGl0aXZlIG11c2NsZSBtZW1vcnkgYmVjb21lcyBhbiBpbnZvbHVudGFyeSBzZWxmLXNvb3RoaW5nIG1lY2hhbmlzbSB1bmRlciBodW1pbGlhdGlvbi4nLFxuICAgICAgICBtaXNtYXRjaEhpbnQ6ICdNaW1pY2tpbmcgc3RpdGNoIHJoeXRobXMgdG8gc3RlYWR5IGEgdHJlbWJsaW5nIHZvaWNlIGlzIENoYXJhY3RlciBQc3ljaG9sb2d5IGV2aWRlbmNlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdGhlc2VzOiB7XG4gICAgICBzb2Npb2Vjb25vbWljOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3ZzLXMtMScsXG4gICAgICAgICAgdGV4dDogJ09rYWZvciBjb25zdHJ1Y3RzIHRoZSBvcGVyYSBob3VzZSBhcyBhIG1hY2hpbmUgb2YgY2xhc3MgYm91bmRhcnkta2VlcGluZywgcGFpcmluZyBoaWRkZW4gaXJvbiBzZXJ2aWNlIHN0YWlycyBhbmQgdXNoZXIgaW5zcGVjdGlvbnMgd2l0aCBwdW5pdGl2ZSB3YWdlIGNvbnRyb2wgdG8ga2VlcCBsdXh1cnkgdmlzaWJseSBzZXBhcmF0ZSBmcm9tIHRoZSBsYWJvciB0aGF0IHN1c3RhaW5zIGl0LicsXG4gICAgICAgICAgcXVhbGl0eTogJ2NvaGVyZW50JyxcbiAgICAgICAgICBmZWVkYmFjazogJ0luY2lzaXZlIFNvY2lhbC9DbGFzcyBQb3dlciB0aGVzaXM6IHdlYXZlcyBhcmNoaXRlY3R1cmFsIGRpdmlzaW9uLCBlY29ub21pYyBhc3ltbWV0cnksIGFuZCBzdGF0dXMgcG9saWNpbmcgaW50byBvbmUgdW5pZmllZCBhcmd1bWVudC4nLFxuICAgICAgICAgIGJhc2VTY29yZTogMTAwLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd2cy1zLTInLFxuICAgICAgICAgIHRleHQ6ICdUaGUgaXJvbiBzZXJ2aWNlIHN0YWlyIHByb3ZlcyB0aGF0IHRoZSBtdW5pY2lwYWwgY3VyZmV3IGFuZCBNaXJpYW1cdTIwMTlzIHRyZW1ibGluZyB2b2ljZSB3ZXJlIGNhdXNlZCBieSBjZWxsaXN0cyB0dW5pbmcgaW4gdGhlIHBpdC4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdtaXhlZCcsXG4gICAgICAgICAgbWl4ZWRMZW5zOiAnaGlzdG9yaWNhbCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNaXhlZC1MZW5zIFRyYXA6IHRhbmdsZXMgY2xhc3MgYXJjaGl0ZWN0dXJlIHdpdGggdW5yZWxhdGVkIGhpc3RvcmljYWwgcmVndWxhdGlvbiBhbmQgcHN5Y2hvbG9naWNhbCBjdWVzLicsXG4gICAgICAgICAgYmFzZVNjb3JlOiA1MCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAndnMtcy0zJyxcbiAgICAgICAgICB0ZXh0OiAnQmVjYXVzZSBNaXJpYW0gZGVsaXZlcnMgYSBjYXBlIHRvIHRoZSB0aWVyIGJveCwgdGhlIHBhc3NhZ2UgYXJndWVzIHRoYXQgc2VhbXN0cmVzc2VzIGVuam95ZWQgZXF1YWwgYWNjZXNzIHRvIG1ldHJvcG9saXRhbiBoaWdoIHNvY2lldHkuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ0NvbnRyYWRpY3RzIFRleHR1YWwgRXZpZGVuY2U6IE1pcmlhbSBpcyByZXN0cmljdGVkIHRvIHRoZSBzZXJ2aWNlIHN0YWlyIGFuZCBiYXJyZWQgZnJvbSB0aGUgY3JpbXNvbiBjYXJwZXQuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDU0LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd2cy1zLTQnLFxuICAgICAgICAgIHRleHQ6ICdNaXJpYW0gY2xpbWJzIGEgbmFycm93IGlyb24gc3RhaXIgdG8gYnJpbmcgYSByZXBhaXJlZCBjYXBlIHRvIGEgd2VhbHRoeSBwYXRyb24gd2hvc2UgYm94IGNvc3RzIHNpeCBodW5kcmVkIGRvbGxhcnMuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdXJmYWNlIFN1bW1hcnk6IHJlY291bnRzIHRoZSBwbG90IGJlYXQgd2l0aG91dCBpbnRlcnByZXRpbmcgdGhlIHN0cnVjdHVyYWwgcG93ZXIgZHluYW1pY3MuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDQ4LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIGhpc3RvcmljYWw6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAndnMtaC0xJyxcbiAgICAgICAgICB0ZXh0OiAnQnkgcGxhY2luZyBtdW5pY2lwYWwgZ2FybWVudC13b3Jrc2hvcCBkZWJhdGVzIGFuZCBhIGNvbmNlYWxlZCBzdWZmcmFnZSBwYW1waGxldCByaWdodCBiZW5lYXRoIHRoZSBvcGVyYSBtYXJxdWVlLCBPa2Fmb3Igc2l0dWF0ZXMgR2lsZGVkLUFnZSBzcGVjdGFjbGUgYW1pZCByaXNpbmcgZWFybHktMjB0aC1jZW50dXJ5IHJlZm9ybSBtb3ZlbWVudHMuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnY29oZXJlbnQnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQ29oZXJlbnQgSGlzdG9yaWNhbCBDb250ZXh0IHRoZXNpczogY29ubmVjdHMgdXJiYW4gbGFib3IgbGF3cyBhbmQgY292ZXJ0IHN1ZmZyYWdlIGxpdGVyYXR1cmUgdG8gdGhlIDE5MDggaGlzdG9yaWNhbCBtb21lbnQuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDEwMCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAndnMtaC0yJyxcbiAgICAgICAgICB0ZXh0OiAnVGhlIGhpZGRlbiBzdWZmcmFnZSBwYW1waGxldCBleHBsYWlucyB3aHkgTWlyaWFtXHUyMDE5cyBwYXRyb24gZG9ja2VkIGhlciB0d28gZGF5c1x1MjAxOSB3YWdlcyBhbmQgd2h5IE1pcmlhbSBzbWlsZWQgaW4gdGhlIG1pcnJvci4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdtaXhlZCcsXG4gICAgICAgICAgbWl4ZWRMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNaXhlZC1MZW5zIFRyYXA6IGZvcmNlcyBhbiB1bnN1cHBvcnRlZCBsaW5rIGFjcm9zcyBoaXN0b3JpY2FsIGFjdGl2aXNtLCB3YWdlIGV4cGxvaXRhdGlvbiwgYW5kIGlubmVyIG1hc2tpbmcuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDU0LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd2cy1oLTMnLFxuICAgICAgICAgIHRleHQ6ICdUaGUgYXJyaXZhbCBvZiBlbGVjdHJpYyBicm91Z2hhbXMgcHJvdmVzIHRoYXQgMTkwOCBtdW5pY2lwYWwgbGF3cyBoYWQgY29tcGxldGVseSBzb2x2ZWQgdW5mYWlyIGNvbmRpdGlvbnMgaW4gZ2FybWVudCB3b3Jrc2hvcHMuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ092ZXJnZW5lcmFsaXplZCBDbGFpbTogdGhlIHRleHQgc2hvd3MgZHJpdmVycyBhcmd1aW5nIG92ZXIgYSBjdXJmZXcgYW5kIGluc3BlY3RvcnMgcGF0cm9sbGluZywgbm90IHJlc29sdmVkIGxhYm9yIGp1c3RpY2UuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDU4LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd2cy1oLTQnLFxuICAgICAgICAgIHRleHQ6ICdFbGVjdHJpYyBjYXJzIGxpbmUgdXAgb3V0c2lkZSB0aGUgb3BlcmEgaG91c2Ugd2hpbGUgYSBzdWZmcmFnZSBwYW1waGxldCBpcyBoaWRkZW4gaW5zaWRlIHRoZSBjb2F0cm9vbSBsZWRnZXIuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdXJmYWNlIFN1bW1hcnk6IGNhdGFsb2dzIGhpc3RvcmljYWwgb2JqZWN0cyB3aXRob3V0IGFyZ3Vpbmcgd2hhdCB0aGVpciBqdXh0YXBvc2l0aW9uIG1lYW5zLicsXG4gICAgICAgICAgYmFzZVNjb3JlOiA0OCxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBwc3ljaG9sb2dpY2FsOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3ZzLXAtMScsXG4gICAgICAgICAgdGV4dDogJ09rYWZvciBjYXB0dXJlcyB0aGUgaW50ZXJuYWwgY29zdCBvZiBlbmZvcmNlZCBjb21wb3N1cmU6IE1pcmlhbVx1MjAxOXMgcmVoZWFyc2VkIG1pcnJvciBzbWlsZSBhbGllbmF0ZXMgaGVyIGZyb20gaGVyIG93biBhbmdlciwgZm9yY2luZyBoZXIgaGFuZHMgdG8gY2hhbm5lbCBkaXN0cmVzcyBpbnRvIHBoYW50b20gc3RpdGNoaW5nLicsXG4gICAgICAgICAgcXVhbGl0eTogJ2NvaGVyZW50JyxcbiAgICAgICAgICBmZWVkYmFjazogJ0NvbXBlbGxpbmcgUHN5Y2hvbG9naWNhbCB0aGVzaXM6IHRyYWNlcyBob3cgc3VwcHJlc3NlZCByZXNlbnRtZW50IHN1cmZhY2VzIGFzIHNlbGYtYWxpZW5hdGlvbiBhbmQgbW90b3Igc2VsZi1zb290aGluZy4nLFxuICAgICAgICAgIGJhc2VTY29yZTogMTAwLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd2cy1wLTInLFxuICAgICAgICAgIHRleHQ6ICdNaXJpYW1cdTIwMTlzIHBoYW50b20gc3RpdGNoaW5nIGRpcmVjdGx5IGRlbW9uc3RyYXRlcyB0aGF0IGVsZWN0cmljIGJyb3VnaGFtcyBhbmQgZ3VpbGQgY3Jlc3RzIGFyZSBzeW1ib2xzIG9mIGhlciBjaGlsZGhvb2Qgbm9zdGFsZ2lhLicsXG4gICAgICAgICAgcXVhbGl0eTogJ21peGVkJyxcbiAgICAgICAgICBtaXhlZExlbnM6ICdoaXN0b3JpY2FsJyxcbiAgICAgICAgICBmZWVkYmFjazogJ01peGVkLUxlbnMgVHJhcDogcHJvamVjdHMgcHN5Y2hvbG9naWNhbCBub3N0YWxnaWEgb250byBoaXN0b3JpY2FsIHZlaGljbGVzIGFuZCBjbGFzcyBnYXRla2VlcGluZyB3aXRob3V0IHRleHR1YWwgd2FycmFudC4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTIsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3ZzLXAtMycsXG4gICAgICAgICAgdGV4dDogJ01pcmlhbSBmZWVscyBwcm91ZCBhbmQgc2VyZW5lIHdoaWxlIHByYWN0aWNpbmcgaGVyIHNtaWxlIGJlY2F1c2Ugc2hlIGdlbnVpbmVseSBlbmpveXMgYmVpbmcgY29ycmVjdGVkIGJ5IGhlciBwYXRyb24uJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ01pc3JlYWRzIFN1YnRleHQ6IGlnbm9yZXMgaGVyIHN0YXJ0bGVkIGFsaWVuYXRpb24gYW5kIHRyZW1ibGluZyB2b2ljZS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTQsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3ZzLXAtNCcsXG4gICAgICAgICAgdGV4dDogJ01pcmlhbSBzbWlsZXMgYXQgaGVyc2VsZiBpbiBhIGhhbGx3YXkgbWlycm9yIGFuZCBtb3ZlcyBoZXIgZmluZ2VycyBhcyBpZiBzaGUgd2VyZSBzZXdpbmcuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdXJmYWNlIFN1bW1hcnk6IG9ic2VydmVzIHBoeXNpY2FsIGdlc3R1cmVzIHdpdGhvdXQgYW5hbHl6aW5nIHRoZWlyIGVtb3Rpb25hbCBtZWFuaW5nLicsXG4gICAgICAgICAgYmFzZVNjb3JlOiA0OCxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICB0YWtlYXdheXM6IHtcbiAgICAgIHNvY2lvZWNvbm9taWM6ICdUaGUgU29jaWFsL0NsYXNzIGxlbnMgcmV2ZWFscyBob3cgYXJjaGl0ZWN0dXJlLCB3YWdlIHBlbmFsdGllcywgYW5kIHBvbGljZWQgY2FycGV0cyB3b3JrIGluIGNvbmNlcnQgdG8gcHJlc2VydmUgZWxpdGUgcHJlc3RpZ2Ugb24gdG9wIG9mIGludmlzaWJsZSBsYWJvci4nLFxuICAgICAgaGlzdG9yaWNhbDogJ1RoZSBIaXN0b3JpY2FsIGxlbnMgdW5jb3ZlcnMgMTkwOCBjaXZpYyBmZXJtZW50XHUyMDE0Z2FybWVudCBjdXJmZXdzLCBlbGVjdHJpYyB0cmFuc2l0LCBhbmQgY292ZXJ0IHN1ZmZyYWdlIHBhbXBobGV0c1x1MjAxNHB1bHNpbmcganVzdCBiZW5lYXRoIHRoZSBvcGVyYVx1MjAxOXMgZ2lsZGVkIGZhY2FkZS4nLFxuICAgICAgcHN5Y2hvbG9naWNhbDogJ1RoZSBQc3ljaG9sb2dpY2FsIGxlbnMgaWxsdW1pbmF0ZXMgdGhlIHF1aWV0IGludGVyaW9yIGNvc3Qgb2YgZGVmZXJlbmNlOiBzZWxmLWVzdHJhbmdlbWVudCBpbiB0aGUgbWlycm9yIGFuZCBmaW5nZXJzIHN0aXRjaGluZyBhaXIgdG8gc3RlYWR5IGEgdHJlbWJsaW5nIHZvaWNlLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FsdC1saW5lJyxcbiAgICBpbmRleDogMyxcbiAgICB0aXRsZTogJ0xldHRlcnMgZnJvbSB0aGUgU2FsdCBMaW5lJyxcbiAgICBhdXRob3I6ICdUb21hcyBIZXJyZXJhJyxcbiAgICB5ZWFyU2V0dGluZzogJzE5MzYgXHUwMEI3IER1c3QtQmVsdCBSYWlsIERlcG90JyxcbiAgICBmZWF0dXJlZExlbnM6ICdoaXN0b3JpY2FsJyxcbiAgICBjb250ZXh0QnJpZWY6XG4gICAgICAnQXQgYSBzdW4tYmxlYWNoZWQgZnJlaWdodCBkZXBvdCBkdXJpbmcgdGhlIGZvdXJ0aCBkcnkgc3VtbWVyLCBzdGF0aW9uIGNsZXJrIE1hdGVvIEFsdmFyZXogc29ydHMgZmVkZXJhbCByZWxpZWYgdm91Y2hlcnMgd2hpbGUgYSB3ZXN0Ym91bmQgZnJlaWdodCBwYXVzZXMgZm9yIHdhdGVyLicsXG4gICAgbGluZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzbC0xJyxcbiAgICAgICAgdGV4dDogJ1JlZCBhbGthbGkgZHVzdCBkcmlmdGVkIHRocm91Z2ggdGhlIHRpY2tldCBncmlsbCwgY29hdGluZyB0aGUgUmVzZXR0bGVtZW50IEFkbWluaXN0cmF0aW9uIGZvcm1zIHRoYXQgaGFkIGFycml2ZWQgYnkgdGhlIFR1ZXNkYXkgbWFpbCB0cmFpbi4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ2hpc3RvcmljYWwnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnMTkzMHMgRHVzdCBCb3dsICYgUmVsaWVmIEFnZW5jaWVzJyxcbiAgICAgICAgbGVuc05vdGU6ICdBbmNob3JzIHRoZSBzY2VuZSBkaXJlY3RseSBpbiAxOTM2IGRyb3VnaHQgZGV2YXN0YXRpb24gYW5kIE5ldyBEZWFsIGZlZGVyYWwgcmVzZXR0bGVtZW50IGJ1cmVhdWNyYWN5LicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ0Fsa2FsaSBkdXN0IGFuZCBSZXNldHRsZW1lbnQgQWRtaW5pc3RyYXRpb24gZm9ybXMgYmVsb25nIHRvIEhpc3RvcmljYWwgQ29udGV4dC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzbC0yJyxcbiAgICAgICAgdGV4dDogJ0hlYXQgc2hpbW1lcmVkIG9mZiB0aGUgaXJvbiB3YXRlciB0b3dlciBhcyBhIGhhd2sgd2hlZWxlZCBzbG93bHkgYWJvdmUgdGhlIGRyeSBjcmVlayBiZWQuJyxcbiAgICAgICAgcHJpbWFyeUxlbnM6ICduZXV0cmFsJyxcbiAgICAgICAgY2FsbG91dFRhZzogJ0xhbmRzY2FwZSBNb29kJyxcbiAgICAgICAgbGVuc05vdGU6ICdFdm9jYXRpdmUgZW52aXJvbm1lbnRhbCBkZXRhaWwgdGhhdCBlc3RhYmxpc2hlcyBoZWF0IGFuZCBzdGlsbG5lc3Mgd2l0aG91dCBjYXJyeWluZyBhIGxlbnMtc3BlY2lmaWMgY2xhaW0uJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnUHVyZSBsYW5kc2NhcGUgYXRtb3NwaGVyZSBcdTIwMTQgbG9vayBmb3IgbGluZXMgY2FycnlpbmcgaGlzdG9yaWNhbCwgcHN5Y2hvbG9naWNhbCwgb3IgY2xhc3MtcG93ZXIgZXZpZGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2wtMycsXG4gICAgICAgIHRleHQ6ICdNYXRlbyBrZXB0IGhpcyBtb3RoZXJcdTIwMTlzIHVubWFpbGVkIG9yY2hhcmQgbWFwIGZvbGRlZCBpbnNpZGUgaGlzIGJyZWFzdCBwb2NrZXQsIHVuZm9sZGluZyBpdCBvbmx5IGFmdGVyIGRhcmsgc28gbm8gb25lIHdvdWxkIHNlZSBoaW0gdHJhY2luZyByb2FkcyB0aGF0IG5vIGxvbmdlciBleGlzdGVkLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAncHN5Y2hvbG9naWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdDbGluZ2luZyB0byBMb3N0IElkZW50aXR5JyxcbiAgICAgICAgbGVuc05vdGU6ICdSZXZlYWxzIHByaXZhdGUgbG9uZ2luZyBhbmQgcHJvdGVjdGl2ZSBzaGFtZSBhcyBNYXRlbyBwcmVzZXJ2ZXMgYW4gb2Jzb2xldGUgbWFwIHRvIGFuY2hvciBoaXMgc2Vuc2Ugb2YgaG9tZS4nLFxuICAgICAgICBtaXNtYXRjaEhpbnQ6ICdTZWNyZXRseSB0cmFjaW5nIGEgdmFuaXNoZWQgb3JjaGFyZCBtYXAgYWZ0ZXIgZGFyayBpcyBDaGFyYWN0ZXIgUHN5Y2hvbG9neSBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzbC00JyxcbiAgICAgICAgdGV4dDogJ1doaWxlIGNvdW50eSBiYW5rZXJzIGJvYXJkZWQgdGhlIFB1bGxtYW4gc2xlZXBlciB3aXRoIGNvbGQgbGVtb25hZGUsIHRlbmFudCBmYW1pbGllcyBxdWV1ZWQgYXQgdGhlIHNpZGluZyBmb3Igc3RhbXBlZCB0cmFuc2l0IHBhc3Nlcy4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ3NvY2lvZWNvbm9taWMnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnQ2xhc3MgRGl2aWRlIGluIE1vYmlsaXR5JyxcbiAgICAgICAgbGVuc05vdGU6ICdDb250cmFzdHMgZWZmb3J0bGVzcyBwYWlkIHRyYXZlbCB3aXRoIGJ1cmVhdWNyYXRpYyBzY3J1dGlueSB0byBzaG93IGhvdyBjcmlzaXMgZGVlcGVucyBjbGFzcyBpbmVxdWFsaXR5LicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ0JhbmtlcnMgYm9hcmRpbmcgUHVsbG1hbiBzbGVlcGVycyB3aGlsZSB0ZW5hbnRzIHF1ZXVlIGZvciB0cmFuc2l0IHBhc3NlcyBpcyBTb2NpYWwvQ2xhc3MgUG93ZXIgZXZpZGVuY2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2wtNScsXG4gICAgICAgIHRleHQ6ICdPbiB0aGUgZGVwb3Qgd2FsbCwgYSBibGlzdGVyZWQgcG9zdGVyIGFubm91bmNlZCBoaWdod2F5IGdyYWRpbmcgcXVvdGFzIGFuZCByYWRpbyBmYXJtIGJ1bGxldGlucyBmcm9tIHRoZSBjYXBpdGFsLicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnaGlzdG9yaWNhbCcsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdQdWJsaWMgV29ya3MgJiBCcm9hZGNhc3QgRXJhJyxcbiAgICAgICAgbGVuc05vdGU6ICdSZWZsZWN0cyAxOTMwcyBwdWJsaWMtd29ya3MgZW1wbG95bWVudCBwcm9ncmFtcyBhbmQgdGhlIHJpc2Ugb2YgY2VudHJhbGl6ZWQgcmFkaW8gYWdyaWN1bHR1cmFsIGJyb2FkY2FzdHMuJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50OiAnSGlnaHdheSBncmFkaW5nIHF1b3RhcyBhbmQgY2FwaXRhbCByYWRpbyBidWxsZXRpbnMgYW5jaG9yIEhpc3RvcmljYWwgQ29udGV4dC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzbC02JyxcbiAgICAgICAgdGV4dDogJ1doZW5ldmVyIHRoZSB3ZXN0Ym91bmQgd2hpc3RsZSBzb3VuZGVkLCBNYXRlbyBjb3VudGVkIGV2ZXJ5IGJveGNhciBhbG91ZCB1bmRlciBoaXMgYnJlYXRoLCBmZWFyaW5nIHRoYXQgaWYgaGUgbG9zdCB0cmFjayBoZSBtaWdodCBzdGVwIG9udG8gdGhlIHJ1bm5pbmcgYm9hcmQgaGltc2VsZi4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ3BzeWNob2xvZ2ljYWwnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnUmVzdHJhaW5pbmcgSW1wdWxzZSB0byBGbGVlJyxcbiAgICAgICAgbGVuc05vdGU6ICdFeHBvc2VzIHRoZSBmcmFnaWxlIHRlbnNpb24gYmV0d2VlbiBkdXR5IGFuZCBhbiBvdmVyd2hlbG1pbmcgdXJnZSB0byBhYmFuZG9uIHRoZSBzdGFnbmFudCBkZXBvdC4nLFxuICAgICAgICBtaXNtYXRjaEhpbnQ6ICdDb3VudGluZyBib3hjYXJzIGFsb3VkIHRvIHJlc3RyYWluIGFuIGltcHVsc2UgdG8gZmxlZSBzaWduYWxzIENoYXJhY3RlciBQc3ljaG9sb2d5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NsLTcnLFxuICAgICAgICB0ZXh0OiAnRm9yZWNsb3N1cmUgbm90aWNlcyBjbGlwcGVkIHRvIHRoZSBidWxsZXRpbiBib2FyZCBsaXN0ZWQgdGhyZWUgZ2VuZXJhdGlvbnMgb2Ygc21hbGxob2xkaW5ncyBub3cgY29uc29saWRhdGVkIHVuZGVyIGEgc2luZ2xlIG91dC1vZi1zdGF0ZSBsYW5kIHRydXN0LicsXG4gICAgICAgIHByaW1hcnlMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgICAgIGNhbGxvdXRUYWc6ICdMYW5kIENvbnNvbGlkYXRpb24gJiBEaXNwb3NzZXNzaW9uJyxcbiAgICAgICAgbGVuc05vdGU6ICdJbGx1c3RyYXRlcyBob3cgZWNvbm9taWMgY3Jpc2lzIHRyYW5zZmVycyBnZW5lcmF0aW9uYWwgZmFtaWx5IHByb3BlcnR5IGludG8gZGlzdGFudCBjb3Jwb3JhdGUgb3duZXJzaGlwLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ0ZvcmVjbG9zdXJlcyBjb25zb2xpZGF0aW5nIGZhbWlseSBmYXJtcyB1bmRlciBhbiBvdXQtb2Ytc3RhdGUgbGFuZCB0cnVzdCBiZWxvbmcgdG8gU29jaWFsL0NsYXNzIFBvd2VyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NsLTgnLFxuICAgICAgICB0ZXh0OiAnRmFtaWxpZXMgdHJhZGVkIHJ1c3RlZCBwbG93c2hhcmVzIGZvciBjcmFua2Nhc2Ugb2lsIGFuZCBjYW52YXMgdGFycHMsIHJpZ2dpbmcgdGhlaXIgTW9kZWwgQSBzZWRhbnMgZm9yIHRoZSBsb25nIGhpZ2h3YXkgd2VzdC4nLFxuICAgICAgICBwcmltYXJ5TGVuczogJ2hpc3RvcmljYWwnLFxuICAgICAgICBjYWxsb3V0VGFnOiAnRGVwcmVzc2lvbi1FcmEgV2VzdHdhcmQgTWlncmF0aW9uJyxcbiAgICAgICAgbGVuc05vdGU6ICdDYXB0dXJlcyB0aGUgbWF0ZXJpYWwgaW1wcm92aXNhdGlvbiBvZiAxOTMwcyBEdXN0IEJvd2wgZmFtaWxpZXMgY29udmVydGluZyBmYXJtIGdlYXIgZm9yIGhpZ2h3YXkgbWlncmF0aW9uLicsXG4gICAgICAgIG1pc21hdGNoSGludDogJ1RyYWRpbmcgcGxvd3NoYXJlcyB0byByaWcgTW9kZWwgQSBzZWRhbnMgZm9yIHdlc3R3YXJkIG1pZ3JhdGlvbiBpcyBIaXN0b3JpY2FsIENvbnRleHQgZXZpZGVuY2UuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0aGVzZXM6IHtcbiAgICAgIGhpc3RvcmljYWw6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc2wtaC0xJyxcbiAgICAgICAgICB0ZXh0OiAnSGVycmVyYSBncm91bmRzIHRoZSBkZXBvdCBpbiB0aGUgbGl2ZWQgdGV4dHVyZSBvZiAxOTM2XHUyMDE0d2hlcmUgYWxrYWxpIGR1c3QsIGZlZGVyYWwgcmVzZXR0bGVtZW50IGZvcm1zLCBwdWJsaWMtd29ya3MgcG9zdGVycywgYW5kIHJpZ2dlZCBNb2RlbCBBIHNlZGFucyBkb2N1bWVudCBhIHJ1cmFsIHNvY2lldHkgcmVtYWRlIGJ5IGRyb3VnaHQgYW5kIG1pZ3JhdGlvbi4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdjb2hlcmVudCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNYXN0ZXJmdWwgSGlzdG9yaWNhbCBDb250ZXh0IHRoZXNpczogdW5pdGVzIGVudmlyb25tZW50YWwgY3Jpc2lzLCBOZXcgRGVhbCBhZG1pbmlzdHJhdGlvbiwgYW5kIHdlc3R3YXJkIG1pZ3JhdGlvbiBhcnRpZmFjdHMgY2xlYW5seS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogMTAwLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzbC1oLTInLFxuICAgICAgICAgIHRleHQ6ICdUaGUgUmVzZXR0bGVtZW50IEFkbWluaXN0cmF0aW9uIGZvcm1zIHByb3ZlIHRoYXQgTWF0ZW8gY291bnRzIGJveGNhcnMgYmVjYXVzZSBvdXQtb2Ytc3RhdGUgbGFuZCB0cnVzdHMgYmFubmVkIG9yY2hhcmQgbWFwcy4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdtaXhlZCcsXG4gICAgICAgICAgbWl4ZWRMZW5zOiAncHN5Y2hvbG9naWNhbCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNaXhlZC1MZW5zIFRyYXA6IHNjcmFtYmxlcyBOZXcgRGVhbCBoaXN0b3J5LCBNYXRlb1x1MjAxOXMgaW5uZXIgcmVzdGxlc3NuZXNzLCBhbmQgY29ycG9yYXRlIGxhbmQgdHJ1c3RzIGludG8gYW4gdW5zdXBwb3J0ZWQgY2xhaW0uJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDUyLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzbC1oLTMnLFxuICAgICAgICAgIHRleHQ6ICdUaGUgcmFkaW8gZmFybSBidWxsZXRpbnMgc2hvdyB0aGF0IDE5MzBzIGRyb3VnaHQgbWlncmF0aW9uIHdhcyBhbiBlZmZvcnRsZXNzIGhvbGlkYXkgZW5qb3llZCBlcXVhbGx5IGJ5IGV2ZXJ5b25lIGluIHRoZSBjb3VudHkuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnb3ZlcmdlbmVyYWxpemVkJyxcbiAgICAgICAgICBmZWVkYmFjazogJ0NvbnRyYWRpY3RzIFRleHR1YWwgRXZpZGVuY2U6IHJ1c3RlZCBwbG93c2hhcmVzLCBmb3JlY2xvc3VyZXMsIGFuZCBibGlzdGVyZWQgcG9zdGVycyBjb252ZXkgaGFyZHNoaXAgYW5kIGRpc3BsYWNlbWVudC4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTQsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NsLWgtNCcsXG4gICAgICAgICAgdGV4dDogJ0R1c3QgYmxvd3MgaW50byBhIHJhaWwgZGVwb3Qgd2hlcmUgcG9zdGVycyBoYW5nIG9uIHRoZSB3YWxsIGFuZCBmYW1pbGllcyB0cmFkZSBwYXJ0cyB0byBwYWNrIHRoZWlyIGNhcnMuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdXJmYWNlIFN1bW1hcnk6IGxpc3RzIHZpc3VhbCBmYWN0cyB3aXRob3V0IGZyYW1pbmcgYW4gaW50ZXJwcmV0aXZlIGhpc3RvcmljYWwgYXJndW1lbnQuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDQ4LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHBzeWNob2xvZ2ljYWw6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc2wtcC0xJyxcbiAgICAgICAgICB0ZXh0OiAnSGVycmVyYSBwb3J0cmF5cyBNYXRlb1x1MjAxOXMgZGl2aWRlZCBwc3ljaGUgdGhyb3VnaCB0d28gcXVpZXQgcml0dWFsczogdHJhY2luZyBhIHZhbmlzaGVkIG9yY2hhcmQgbWFwIHRvIHByZXNlcnZlIG1lbW9yeSwgd2hpbGUgY291bnRpbmcgYm94Y2FycyBhbG91ZCB0byByZXN0cmFpbiBoaXMgb3duIHVyZ2UgdG8gZmxlZS4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdjb2hlcmVudCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdOdWFuY2VkIFBzeWNob2xvZ2ljYWwgdGhlc2lzOiBiYWxhbmNlcyBNYXRlb1x1MjAxOXMgYXR0YWNobWVudCB0byB0aGUgcGFzdCB3aXRoIGhpcyBzdXBwcmVzc2VkIGRlc2lyZSBmb3IgZXNjYXBlLicsXG4gICAgICAgICAgYmFzZVNjb3JlOiAxMDAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NsLXAtMicsXG4gICAgICAgICAgdGV4dDogJ01hdGVvXHUyMDE5cyBzZWNyZXQgb3JjaGFyZCBtYXAgZXhwbGFpbnMgd2h5IGNvdW50eSBiYW5rZXJzIHJpZGUgUHVsbG1hbiBzbGVlcGVycyBhbmQgd2h5IE1vZGVsIEEgc2VkYW5zIG5lZWQgY3JhbmtjYXNlIG9pbC4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdtaXhlZCcsXG4gICAgICAgICAgbWl4ZWRMZW5zOiAnc29jaW9lY29ub21pYycsXG4gICAgICAgICAgZmVlZGJhY2s6ICdNaXhlZC1MZW5zIFRyYXA6IGNvbmZsYXRlcyBNYXRlb1x1MjAxOXMgcHJpdmF0ZSBtZW1vcnkgb2JqZWN0IHdpdGggdW5yZWxhdGVkIGNsYXNzIHByaXZpbGVnZSBhbmQgaGlzdG9yaWNhbCB0cmFuc2l0LicsXG4gICAgICAgICAgYmFzZVNjb3JlOiA1MixcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnc2wtcC0zJyxcbiAgICAgICAgICB0ZXh0OiAnTWF0ZW8gY291bnRzIGJveGNhcnMgc2ltcGx5IGJlY2F1c2UgaGUgaG9wZXMgdG8gYmVjb21lIGEgd2VhbHRoeSByYWlscm9hZCBleGVjdXRpdmUgYnkgbWVtb3JpemluZyBmcmVpZ2h0IHNjaGVkdWxlcy4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdvdmVyZ2VuZXJhbGl6ZWQnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnVW5zdXBwb3J0ZWQgSW5mZXJlbmNlOiB0aGUgdGV4dCBleHBsaWNpdGx5IGxpbmtzIGhpcyBjb3VudGluZyB0byBzdXBwcmVzc2luZyB0aGUgaW1wdWxzZSB0byBqdW1wIGFib2FyZCBhbmQgZmxlZS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNTYsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NsLXAtNCcsXG4gICAgICAgICAgdGV4dDogJ01hdGVvIGtlZXBzIGFuIG9sZCBtYXAgaW4gaGlzIHBvY2tldCBhbmQgd2hpc3BlcnMgbnVtYmVycyBhcyB0aGUgd2VzdGJvdW5kIGZyZWlnaHQgdHJhaW4gcGFzc2VzIHRoZSBkZXBvdC4nLFxuICAgICAgICAgIHF1YWxpdHk6ICdzdW1tYXJ5JyxcbiAgICAgICAgICBmZWVkYmFjazogJ1N1cmZhY2UgU3VtbWFyeTogcmVjb3VudHMgTWF0ZW9cdTIwMTlzIGhhYml0cyB3aXRob3V0IGFuYWx5emluZyB0aGUgZW1vdGlvbmFsIGNvbmZsaWN0IGRyaXZpbmcgdGhlbS4nLFxuICAgICAgICAgIGJhc2VTY29yZTogNDgsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgICAgc29jaW9lY29ub21pYzogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzbC1zLTEnLFxuICAgICAgICAgIHRleHQ6ICdCeSBjb250cmFzdGluZyBQdWxsbWFuLWNhciBwcml2aWxlZ2Ugd2l0aCB0ZW5hbnQgdHJhbnNpdCBxdWV1ZXMgYW5kIGNvcnBvcmF0ZSBsYW5kLXRydXN0IGZvcmVjbG9zdXJlcywgSGVycmVyYSBkZW1vbnN0cmF0ZXMgaG93IGRyb3VnaHQgYWNjZWxlcmF0ZXMgdGhlIHRyYW5zZmVyIG9mIHdlYWx0aCBhbmQgbW9iaWxpdHkgdXB3YXJkLicsXG4gICAgICAgICAgcXVhbGl0eTogJ2NvaGVyZW50JyxcbiAgICAgICAgICBmZWVkYmFjazogJ1NoYXJwIFNvY2lhbC9DbGFzcyBQb3dlciB0aGVzaXM6IGNvbm5lY3RzIHVuZXF1YWwgdHJhdmVsIGNvbWZvcnQgd2l0aCBzeXN0ZW1pYyBkaXNwb3NzZXNzaW9uIG9mIGdlbmVyYXRpb25hbCBmYXJtcy4nLFxuICAgICAgICAgIGJhc2VTY29yZTogMTAwLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzbC1zLTInLFxuICAgICAgICAgIHRleHQ6ICdUaGUgb3V0LW9mLXN0YXRlIGxhbmQgdHJ1c3QgZm9yZWNsb3N1cmVzIHByb3ZlIHRoYXQgTWF0ZW9cdTIwMTlzIG9yY2hhcmQgbWFwIHdhcyBwcmludGVkIGJ5IHRoZSBSZXNldHRsZW1lbnQgQWRtaW5pc3RyYXRpb24uJyxcbiAgICAgICAgICBxdWFsaXR5OiAnbWl4ZWQnLFxuICAgICAgICAgIG1peGVkTGVuczogJ2hpc3RvcmljYWwnLFxuICAgICAgICAgIGZlZWRiYWNrOiAnTWl4ZWQtTGVucyBUcmFwOiBtZXJnZXMgY29ycG9yYXRlIGRpc3Bvc3Nlc3Npb24sIHBlcnNvbmFsIHNlbnRpbWVudCwgYW5kIGZlZGVyYWwgYnVyZWF1Y3JhY3kgaW50byBhIG11ZGRsZWQgY2xhaW0uJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDUyLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzbC1zLTMnLFxuICAgICAgICAgIHRleHQ6ICdCZWNhdXNlIGJvdGggYmFua2VycyBhbmQgdGVuYW50cyB2aXNpdCB0aGUgc2FtZSByYWlsIGRlcG90LCB0aGUgcGFzc2FnZSBhcmd1ZXMgdGhhdCBlY29ub21pYyBjcmlzaXMgZXJhc2VkIGNsYXNzIGRpdmlzaW9ucyBpbiB0aGUgY291bnR5LicsXG4gICAgICAgICAgcXVhbGl0eTogJ292ZXJnZW5lcmFsaXplZCcsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDb250cmFkaWN0cyBUZXh0dWFsIEV2aWRlbmNlOiBzaGFyaW5nIG9uZSBkZXBvdCBoaWdobGlnaHRzIHRoZSBzdGFyayBjb250cmFzdCBiZXR3ZWVuIFB1bGxtYW4gc2xlZXBlcnMgYW5kIHN0YW1wZWQgdHJhbnNpdCBxdWV1ZXMuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDU1LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdzbC1zLTQnLFxuICAgICAgICAgIHRleHQ6ICdCYW5rZXJzIGdldCBvbiBhIHNsZWVwZXIgY2FyIHdpdGggbGVtb25hZGUgd2hpbGUgdGVuYW50IGZhbWlsaWVzIHdhaXQgaW4gbGluZSBhbmQgZm9yZWNsb3N1cmUgbm90aWNlcyBoYW5nIG9uIGEgYm9hcmQuJyxcbiAgICAgICAgICBxdWFsaXR5OiAnc3VtbWFyeScsXG4gICAgICAgICAgZmVlZGJhY2s6ICdTdXJmYWNlIFN1bW1hcnk6IGRlc2NyaWJlcyB0aGUgc2NlbmUgd2l0aG91dCBhbmFseXppbmcgaG93IGNyaXNpcyByZXN0cnVjdHVyZXMgY2xhc3MgcG93ZXIuJyxcbiAgICAgICAgICBiYXNlU2NvcmU6IDQ4LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICAgIHRha2Vhd2F5czoge1xuICAgICAgaGlzdG9yaWNhbDogJ1RoZSBIaXN0b3JpY2FsIGxlbnMgYW5jaG9ycyB0aGUgZGVwb3QgaW4gMTkzNiBEdXN0IEJvd2wgcmVhbGl0eVx1MjAxNGNvbm5lY3RpbmcgTmV3IERlYWwgZm9ybXMsIHB1YmxpYyB3b3JrcywgYW5kIGltcHJvdmlzZWQgTW9kZWwgQSBtaWdyYXRpb25zLicsXG4gICAgICBwc3ljaG9sb2dpY2FsOiAnVGhlIFBzeWNob2xvZ2ljYWwgbGVucyByZXZlYWxzIE1hdGVvXHUyMDE5cyBwcml2YXRlIHR1Zy1vZi13YXIgYmV0d2VlbiBjbGluZ2luZyB0byBhIHZhbmlzaGVkIGhvbWUgYW5kIHJlc2lzdGluZyB0aGUgcHVsbCBvZiB0aGUgd2VzdGJvdW5kIGZyZWlnaHQuJyxcbiAgICAgIHNvY2lvZWNvbm9taWM6ICdUaGUgU29jaWFsL0NsYXNzIGxlbnMgZXhwb3NlcyBob3cgZW52aXJvbm1lbnRhbCBjYXRhc3Ryb3BoZSBpcyBuZXZlciBuZXV0cmFsOiBpdCBoYW5kcyBQdWxsbWFuIG1vYmlsaXR5IGFuZCBmb3JlY2xvc2VkIGxhbmQgdG8gY2FwaXRhbCB3aGlsZSByZWR1Y2luZyB0ZW5hbnRzIHRvIHF1ZXVlcy4nLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IExFTlNfT1JERVIsIExFTlNFUyB9IGZyb20gJy4vZGF0YS9leGNlcnB0cyc7XG5pbXBvcnQgdHlwZSB7IExlbnNJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgT3B0aWNTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFR1cnJldFJlY3Qge1xuICBjeDogbnVtYmVyO1xuICBjeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgc2xpZGVMZWZ0OiBudW1iZXI7XG4gIHNsaWRlQ3k6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYkNhbnZhcyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHR1cnJldEltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuXG4gIHByaXZhdGUgYWN0aXZlTGVuczogTGVuc0lkID0gJ2hpc3RvcmljYWwnO1xuICBwcml2YXRlIHR1cnJldEFuZ2xlID0gMDsgLy8gQ3VycmVudCByb3RhdGlvbiBpbiByYWRpYW5zXG4gIHByaXZhdGUgdGFyZ2V0QW5nbGUgPSAwO1xuICBwcml2YXRlIGFuZ3VsYXJWZWwgPSAwO1xuXG4gIHByaXZhdGUgYXBlcnR1cmVQdWxzZSA9IDA7IC8vIDAuLjEgcHVsc2Ugd2hlbiBzd2l0Y2hpbmcgbGVuc2VzXG4gIHByaXZhdGUgbWF0Y2hGbGFzaCA9IDA7IC8vIDAuLjEgZ29sZGVuIG9wdGljIGdsb3cgcHVsc2VcbiAgcHJpdmF0ZSBtaXNtYXRjaEppdHRlciA9IDA7IC8vIDAuLjEgY2hyb21hdGljIGFiZXJyYXRpb24gd2F2ZSBqaXR0ZXJcbiAgcHJpdmF0ZSBtb2RlOiAndGl0bGUnIHwgJ3BsYXlpbmcnID0gJ3RpdGxlJztcblxuICBwcml2YXRlIHR1cnJldFJlY3Q6IFR1cnJldFJlY3QgPSB7XG4gICAgY3g6IDMyMCxcbiAgICBjeTogMzYwLFxuICAgIHJhZGl1czogMTQwLFxuICAgIHNsaWRlTGVmdDogNTIwLFxuICAgIHNsaWRlQ3k6IDM2MCxcbiAgfTtcblxuICBwcml2YXRlIHJlYWRvbmx5IG1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgcmVhZG9ubHkgc3BhcmtzOiBPcHRpY1NwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBvbkxlbnNDbGljazogKChsZW5zOiBMZW5zSWQpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5sb2FkSW1hZ2VzKCk7XG4gICAgdGhpcy5pbml0TW90ZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJnID0gbmV3IEltYWdlKCk7XG4gICAgYmcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfdGFibGUucG5nJztcbiAgICBiZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnSW1nID0gYmc7XG4gICAgfTtcblxuICAgIGNvbnN0IHR1cnJldCA9IG5ldyBJbWFnZSgpO1xuICAgIHR1cnJldC5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvbWljcm9zY29wZV90dXJyZXQucG5nJztcbiAgICB0dXJyZXQub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy50dXJyZXRJbWcgPSB0dXJyZXQ7XG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMubGVuZ3RoID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOCxcbiAgICAgICAgcjogMSArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIGFscGhhOiAwLjEyICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0T25MZW5zQ2xpY2soY2I6IChsZW5zOiBMZW5zSWQpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uTGVuc0NsaWNrID0gY2I7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZShtb2RlOiAndGl0bGUnIHwgJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbW9kZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUdXJyZXRSZWN0KHJlY3Q6IFR1cnJldFJlY3QpOiB2b2lkIHtcbiAgICB0aGlzLnR1cnJldFJlY3QgPSByZWN0O1xuICB9XG5cbiAgcHVibGljIHNldEFjdGl2ZUxlbnMobGVuczogTGVuc0lkLCBpbW1lZGlhdGUgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTGVucyA9IGxlbnM7XG4gICAgLy8gUm90YXRlIHR1cnJldCBzbyB0aGUgY2hvc2VuIGxlbnMgc29ja2V0IGFsaWducyB0byAxMiBvJ2Nsb2NrICgtUEkvMilcbiAgICBjb25zdCBkZXNpcmVkID0gLU1hdGguUEkgLyAyIC0gTEVOU0VTW2xlbnNdLnNvY2tldEJhc2VBbmdsZTtcbiAgICBpZiAoaW1tZWRpYXRlKSB7XG4gICAgICB0aGlzLnRhcmdldEFuZ2xlID0gZGVzaXJlZDtcbiAgICAgIHRoaXMudHVycmV0QW5nbGUgPSBkZXNpcmVkO1xuICAgICAgdGhpcy5hbmd1bGFyVmVsID0gMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTaG9ydGVzdCBhbmd1bGFyIGRlbHRhIGZyb20gY3VycmVudCB0YXJnZXRcbiAgICBsZXQgZGVsdGEgPSBkZXNpcmVkIC0gdGhpcy50YXJnZXRBbmdsZTtcbiAgICB3aGlsZSAoZGVsdGEgPiBNYXRoLlBJKSBkZWx0YSAtPSBNYXRoLlBJICogMjtcbiAgICB3aGlsZSAoZGVsdGEgPCAtTWF0aC5QSSkgZGVsdGEgKz0gTWF0aC5QSSAqIDI7XG4gICAgdGhpcy50YXJnZXRBbmdsZSArPSBkZWx0YTtcbiAgICB0aGlzLmFwZXJ0dXJlUHVsc2UgPSAxO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJNYXRjaEdsb3coc2NyZWVuWD86IG51bWJlciwgc2NyZWVuWT86IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubWF0Y2hGbGFzaCA9IDE7XG4gICAgY29uc3Qgb3JpZ2luWCA9IHNjcmVlblggPz8gdGhpcy50dXJyZXRSZWN0LmN4O1xuICAgIGNvbnN0IG9yaWdpblkgPSBzY3JlZW5ZID8/IHRoaXMudHVycmV0UmVjdC5jeSAtIHRoaXMudHVycmV0UmVjdC5yYWRpdXMgKiAwLjU3O1xuICAgIGNvbnN0IGNvdW50ID0gMjI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjM7XG4gICAgICBjb25zdCBzcGQgPSA0OCArIE1hdGgucmFuZG9tKCkgKiAxMTU7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogb3JpZ2luWCxcbiAgICAgICAgeTogb3JpZ2luWSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gJyNmZmYzYzQnIDogJyNmZmQxNjYnLFxuICAgICAgICBzaXplOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMi40LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJNaXNtYXRjaEppdHRlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1pc21hdGNoSml0dGVyID0gMTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVQb2ludGVyRG93bihjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm1vZGUgIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5vbkxlbnNDbGljaykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHsgY3gsIGN5LCByYWRpdXMgfSA9IHRoaXMudHVycmV0UmVjdDtcbiAgICBjb25zdCBkeCA9IGNsaWVudFggLSBjeDtcbiAgICBjb25zdCBkeSA9IGNsaWVudFkgLSBjeTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGlmIChkaXN0ID4gcmFkaXVzICogMS4xMikgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gQ2hlY2sgaW5kaXZpZHVhbCBsZW5zIHNvY2tldHMgZmlyc3RcbiAgICBjb25zdCBvcmJpdFIgPSByYWRpdXMgKiAwLjU3NTtcbiAgICBjb25zdCBzb2NrZXRSID0gcmFkaXVzICogMC4yODtcbiAgICBmb3IgKGNvbnN0IGxlbnNJZCBvZiBMRU5TX09SREVSKSB7XG4gICAgICBjb25zdCBhID0gTEVOU0VTW2xlbnNJZF0uc29ja2V0QmFzZUFuZ2xlICsgdGhpcy50dXJyZXRBbmdsZTtcbiAgICAgIGNvbnN0IHN4ID0gY3ggKyBNYXRoLmNvcyhhKSAqIG9yYml0UjtcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyBNYXRoLnNpbihhKSAqIG9yYml0UjtcbiAgICAgIGlmIChNYXRoLmh5cG90KGNsaWVudFggLSBzeCwgY2xpZW50WSAtIHN5KSA8PSBzb2NrZXRSICogMS4xNSkge1xuICAgICAgICB0aGlzLm9uTGVuc0NsaWNrKGxlbnNJZCk7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsaWNraW5nIGh1YiBvciBvdXRlciByaW5nIGN5Y2xlcyB0byBuZXh0IGxlbnNcbiAgICBjb25zdCBpZHggPSBMRU5TX09SREVSLmluZGV4T2YodGhpcy5hY3RpdmVMZW5zKTtcbiAgICBjb25zdCBuZXh0TGVucyA9IExFTlNfT1JERVJbKGlkeCArIDEpICUgTEVOU19PUkRFUi5sZW5ndGhdO1xuICAgIHRoaXMub25MZW5zQ2xpY2sobmV4dExlbnMpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjA1KTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIGNlcmVtb25pYWwgcm90YXRpb24gb24gdGhlIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy50dXJyZXRBbmdsZSArPSBjbGFtcGVkRHQgKiAwLjE0O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDcml0aWNhbGx5LWRhbXBlZCBzcHJpbmcgcm90YXRpb24gdG93YXJkIGFjdGl2ZSBsZW5zIGRldGVudFxuICAgICAgY29uc3Qgc3RpZmZuZXNzID0gMTM1O1xuICAgICAgY29uc3QgZGFtcGluZyA9IDE4LjU7XG4gICAgICBjb25zdCBkaWZmID0gdGhpcy50YXJnZXRBbmdsZSAtIHRoaXMudHVycmV0QW5nbGU7XG4gICAgICB0aGlzLmFuZ3VsYXJWZWwgKz0gKGRpZmYgKiBzdGlmZm5lc3MgLSB0aGlzLmFuZ3VsYXJWZWwgKiBkYW1waW5nKSAqIGNsYW1wZWREdDtcbiAgICAgIHRoaXMudHVycmV0QW5nbGUgKz0gdGhpcy5hbmd1bGFyVmVsICogY2xhbXBlZER0O1xuICAgIH1cblxuICAgIHRoaXMuYXBlcnR1cmVQdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMuYXBlcnR1cmVQdWxzZSAtIGNsYW1wZWREdCAqIDIuNCk7XG4gICAgdGhpcy5tYXRjaEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5tYXRjaEZsYXNoIC0gY2xhbXBlZER0ICogMS41KTtcbiAgICB0aGlzLm1pc21hdGNoSml0dGVyID0gTWF0aC5tYXgoMCwgdGhpcy5taXNtYXRjaEppdHRlciAtIGNsYW1wZWREdCAqIDMuMCk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBjbGFtcGVkRHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChtLnkgPCAtMC4wMikgbS55ID0gMS4wMjtcbiAgICAgIGlmIChtLnggPCAtMC4wMikgbS54ID0gMS4wMjtcbiAgICAgIGlmIChtLnggPiAxLjAyKSBtLnggPSAtMC4wMjtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGNsYW1wZWREdDtcbiAgICAgIHMueSArPSBzLnZ5ICogY2xhbXBlZER0O1xuICAgICAgcy52eCAqPSAwLjk0O1xuICAgICAgcy52eSAqPSAwLjk0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIHRoaXMuZHJhd0JhY2tncm91bmQoY3R4KTtcbiAgICB0aGlzLmRyYXdEdXN0TW90ZXMoY3R4KTtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjI3O1xuICAgICAgY29uc3QgciA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjE5LCB0aGlzLmhlaWdodCAqIDAuMjEsIDE0Nik7XG4gICAgICB0aGlzLmRyYXdUdXJyZXQoY3R4LCBjeCwgY3ksIHIsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzLCBzbGlkZUxlZnQsIHNsaWRlQ3kgfSA9IHRoaXMudHVycmV0UmVjdDtcbiAgICAgIGlmIChyYWRpdXMgPiAyNCkge1xuICAgICAgICB0aGlzLmRyYXdPcHRpY2FsQmVhbShjdHgsIGN4LCBjeSwgcmFkaXVzLCBzbGlkZUxlZnQsIHNsaWRlQ3kpO1xuICAgICAgICB0aGlzLmRyYXdUdXJyZXQoY3R4LCBjeCwgY3ksIHJhZGl1cywgZmFsc2UpO1xuICAgICAgICB0aGlzLmRyYXdPc2NpbGxvc2NvcGVUcmFjZShjdHgsIGN4LCBjeSArIHJhZGl1cyArIE1hdGgubWluKDI2LCByYWRpdXMgKiAwLjIyKSwgcmFkaXVzICogMS44NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3U3BhcmtzKGN0eCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tncm91bmQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwYzEwMTcnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ0ltZyAmJiB0aGlzLmJnSW1nLmNvbXBsZXRlICYmIHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCAvIHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHRoaXMud2lkdGggLyB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkdyA9IHRoaXMud2lkdGg7XG4gICAgICBsZXQgZGggPSB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHZpZXdSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICAgIGRoID0gdGhpcy53aWR0aCAvIGltZ1JhdGlvO1xuICAgICAgICBkeSA9ICh0aGlzLmhlaWdodCAtIGRoKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGR3ID0gdGhpcy5oZWlnaHQgKiBpbWdSYXRpbztcbiAgICAgICAgZHggPSAodGhpcy53aWR0aCAtIGR3KSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODg7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFjdGl2ZSBsZW5zIGFtYmllbnQgYXRtb3NwaGVyaWMgd2FzaFxuICAgIGNvbnN0IGxlbnMgPSBMRU5TRVNbdGhpcy5hY3RpdmVMZW5zXTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy5tb2RlID09PSAndGl0bGUnID8gdGhpcy53aWR0aCAqIDAuNSA6IHRoaXMudHVycmV0UmVjdC5jeCxcbiAgICAgIHRoaXMubW9kZSA9PT0gJ3RpdGxlJyA/IHRoaXMuaGVpZ2h0ICogMC40MiA6IHRoaXMudHVycmV0UmVjdC5jeSxcbiAgICAgIDIwLFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43MlxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgbGVucy50aW50QmcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgsIDExLCAxNiwgMC41NSknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3B0aWNhbEJlYW0oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIHNsaWRlTGVmdDogbnVtYmVyLFxuICAgIHNsaWRlQ3k6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAoc2xpZGVMZWZ0IDw9IGN4ICsgcmFkaXVzICogMC41KSByZXR1cm47XG4gICAgY29uc3QgbGVucyA9IExFTlNFU1t0aGlzLmFjdGl2ZUxlbnNdO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCArIHJhZGl1cyAqIDAuNCwgY3ksIHNsaWRlTGVmdCArIDQwLCBzbGlkZUN5KTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCB0aGlzLm1hdGNoRmxhc2ggPiAwLjA1ID8gJ3JnYmEoMjU1LCAyMDksIDEwMiwgMC4yMiknIDogbGVucy50aW50QmcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDIpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIHJhZGl1cyAqIDAuMiwgY3kgLSByYWRpdXMgKiAwLjYyKTtcbiAgICBjdHgubGluZVRvKHNsaWRlTGVmdCArIDI0LCBzbGlkZUN5IC0gTWF0aC5taW4oMjIwLCB0aGlzLmhlaWdodCAqIDAuMzQpKTtcbiAgICBjdHgubGluZVRvKHNsaWRlTGVmdCArIDI0LCBzbGlkZUN5ICsgTWF0aC5taW4oMjIwLCB0aGlzLmhlaWdodCAqIDAuMzQpKTtcbiAgICBjdHgubGluZVRvKGN4ICsgcmFkaXVzICogMC4yLCBjeSArIHJhZGl1cyAqIDAuNjIpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUdXJyZXQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGlzVGl0bGU6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlQ2ZnID0gTEVOU0VTW3RoaXMuYWN0aXZlTGVuc107XG4gICAgY29uc3Qgaml0dGVyWCA9IHRoaXMubWlzbWF0Y2hKaXR0ZXIgPiAwID8gTWF0aC5zaW4odGhpcy50aW1lICogNTgpICogMy41ICogdGhpcy5taXNtYXRjaEppdHRlciA6IDA7XG4gICAgY29uc3QgZHJhd0N4ID0gY3ggKyBqaXR0ZXJYO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIE91dGVyIG9wdGljYWwgY2FsaWJyYXRpb24gaGFsb1xuICAgIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoZHJhd0N4LCBjeSwgcmFkaXVzICogMC42NSwgZHJhd0N4LCBjeSwgcmFkaXVzICogMS4yOCk7XG4gICAgaGFsby5hZGRDb2xvclN0b3AoMCwgdGhpcy5tYXRjaEZsYXNoID4gMC4wNSA/ICdyZ2JhKDI1NSwgMjA5LCAxMDIsIDAuMjgpJyA6IGFjdGl2ZUNmZy50aW50QmcpO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZHJhd0N4LCBjeSwgcmFkaXVzICogMS4yOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBPdXRlciBkZWdyZWUgcmluZyAoZml4ZWQgdG8gbGFiIGJlbmNoKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIxNCwgMTg1LCAxMzAsIDAuMjQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGRyYXdDeCwgY3ksIHJhZGl1cyAqIDEuMDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBSb3RhdGluZyB0dXJyZXQgc3ByaXRlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGRyYXdDeCwgY3kpO1xuICAgIGN0eC5yb3RhdGUodGhpcy50dXJyZXRBbmdsZSk7XG5cbiAgICBpZiAodGhpcy50dXJyZXRJbWcgJiYgdGhpcy50dXJyZXRJbWcuY29tcGxldGUgJiYgdGhpcy50dXJyZXRJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnR1cnJldEltZywgLXJhZGl1cywgLXJhZGl1cywgcmFkaXVzICogMiwgcmFkaXVzICogMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEZhbGxiYWNrIG1ldGFsbGljIGJlemVsIGJlZm9yZSBpbWFnZSBmaW5pc2hlcyBkZWNvZGluZ1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMWIyMDI5JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNjOWE2NmInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHRoZSAzIGNvbG9yLXRpbnRlZCBvcHRpY2FsIGdsYXNzIGxlbnNlcyBpbnNpZGUgdGhlIHR1cnJldCBzb2NrZXRzXG4gICAgY29uc3Qgb3JiaXRSID0gcmFkaXVzICogMC41NzM7XG4gICAgY29uc3QgbGVuc1IgPSByYWRpdXMgKiAwLjIxNTtcblxuICAgIGZvciAoY29uc3QgbGVuc0lkIG9mIExFTlNfT1JERVIpIHtcbiAgICAgIGNvbnN0IGNmZyA9IExFTlNFU1tsZW5zSWRdO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9ICFpc1RpdGxlICYmIGxlbnNJZCA9PT0gdGhpcy5hY3RpdmVMZW5zO1xuICAgICAgY29uc3Qgc3ggPSBNYXRoLmNvcyhjZmcuc29ja2V0QmFzZUFuZ2xlKSAqIG9yYml0UjtcbiAgICAgIGNvbnN0IHN5ID0gTWF0aC5zaW4oY2ZnLnNvY2tldEJhc2VBbmdsZSkgKiBvcmJpdFI7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHN4LCBzeSk7XG5cbiAgICAgIC8vIE9wdGljYWwgZ2xhc3MgcmFkaWFsIGZpbGxcbiAgICAgIGNvbnN0IGdsYXNzR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgtbGVuc1IgKiAwLjI4LCAtbGVuc1IgKiAwLjI4LCBsZW5zUiAqIDAuMSwgMCwgMCwgbGVuc1IpO1xuICAgICAgZ2xhc3NHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmZmZicpO1xuICAgICAgZ2xhc3NHcmFkLmFkZENvbG9yU3RvcCgwLjIyLCBjZmcuY29sb3IpO1xuICAgICAgZ2xhc3NHcmFkLmFkZENvbG9yU3RvcCgwLjg1LCBpc1NlbGVjdGVkID8gY2ZnLmNvbG9yIDogJ3JnYmEoMjIsIDI3LCAzNiwgMC44MiknKTtcbiAgICAgIGdsYXNzR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTAsIDE0LCAyMCwgMC45NSknKTtcblxuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gaXNTZWxlY3RlZCA/IDAuOTIgOiAwLjY0O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdsYXNzR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgbGVuc1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIElubmVyIG9wdGljYWwgY3Jvc3NoYWlyIGluc2lkZSBlYWNoIGxlbnNcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGlzU2VsZWN0ZWQgPyAwLjg1IDogMC40NTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCBsZW5zUiAqIDAuNTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5tb3ZlVG8oLWxlbnNSICogMC43MiwgMCk7XG4gICAgICBjdHgubGluZVRvKC1sZW5zUiAqIDAuMjUsIDApO1xuICAgICAgY3R4Lm1vdmVUbyhsZW5zUiAqIDAuMjUsIDApO1xuICAgICAgY3R4LmxpbmVUbyhsZW5zUiAqIDAuNzIsIDApO1xuICAgICAgY3R4Lm1vdmVUbygwLCAtbGVuc1IgKiAwLjcyKTtcbiAgICAgIGN0eC5saW5lVG8oMCwgLWxlbnNSICogMC4yNSk7XG4gICAgICBjdHgubW92ZVRvKDAsIGxlbnNSICogMC4yNSk7XG4gICAgICBjdHgubGluZVRvKDAsIGxlbnNSICogMC43Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEdsYXNzIHNwZWN1bGFyIGNyZXNjZW50IGdsaW50XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBpc1NlbGVjdGVkID8gMC41MiA6IDAuMjU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoLWxlbnNSICogMC4zLCAtbGVuc1IgKiAwLjMyLCBsZW5zUiAqIDAuMzIsIGxlbnNSICogMC4xNSwgLU1hdGguUEkgLyA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBSaW0gZ2xvd1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2VsZWN0ZWQgPyAodGhpcy5tYXRjaEZsYXNoID4gMC4xID8gJyNmZmQxNjYnIDogY2ZnLmNvbG9yKSA6ICdyZ2JhKDIxNCwgMTg1LCAxMzAsIDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMi42IDogMS40O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCBsZW5zUiArIDEuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIENlbnRyYWwgYXBlcnR1cmUgaHViIGdsb3dcbiAgICBjb25zdCBodWJSID0gcmFkaXVzICogMC4xNjtcbiAgICBjb25zdCBodWJHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDAsIDAsIDEsIDAsIDAsIGh1YlIpO1xuICAgIGh1YkdyYWQuYWRkQ29sb3JTdG9wKDAsIHRoaXMubWF0Y2hGbGFzaCA+IDAuMSA/ICcjZmZkMTY2JyA6IGFjdGl2ZUNmZy5jb2xvcik7XG4gICAgaHViR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTIsIDE2LCAyMywgMC45KScpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNTUgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjQpICogMC4xNTtcbiAgICBjdHguZmlsbFN0eWxlID0gaHViR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBodWJSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCByb3RhdGluZyB0dXJyZXQgdHJhbnNmb3JtXG5cbiAgICAvLyBGaXhlZCB0b3AgZm9jYWwgcmV0aWNsZSBpbmRpY2F0b3IgKDEyIG8nY2xvY2spIGR1cmluZyBnYW1lcGxheVxuICAgIGlmICghaXNUaXRsZSkge1xuICAgICAgY29uc3QgZm9jYWxZID0gY3kgLSByYWRpdXMgKiAwLjU3MztcbiAgICAgIGNvbnN0IGlyaXNSID0gcmFkaXVzICogKDAuMjY1ICsgdGhpcy5hcGVydHVyZVB1bHNlICogMC4wNDUpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGlzLm1hdGNoRmxhc2ggPiAwLjA4ID8gJyNmZmQxNjYnIDogYWN0aXZlQ2ZnLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIgKyB0aGlzLm1hdGNoRmxhc2ggKiAyO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gdGhpcy5tYXRjaEZsYXNoID4gMC4wOCA/ICcjZmZkMTY2JyA6IGFjdGl2ZUNmZy5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTIgKyB0aGlzLm1hdGNoRmxhc2ggKiAxNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZHJhd0N4LCBmb2NhbFksIGlyaXNSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAgIC8vIEJyYXNzIHBvaW50ZXIgdHJpYW5nbGUgYWJvdmUgMTIgbydjbG9ja1xuICAgICAgY29uc3QgdGlwWSA9IGN5IC0gcmFkaXVzICogMS4wMztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDE2Nic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGRyYXdDeCwgdGlwWSArIDgpO1xuICAgICAgY3R4LmxpbmVUbyhkcmF3Q3ggLSA2LCB0aXBZIC0gMyk7XG4gICAgICBjdHgubGluZVRvKGRyYXdDeCArIDYsIHRpcFkgLSAzKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09zY2lsbG9zY29wZVRyYWNlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzcGFuVzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxlbnMgPSBMRU5TRVNbdGhpcy5hY3RpdmVMZW5zXTtcbiAgICBjb25zdCBoYWxmVyA9IHNwYW5XICogMC41O1xuICAgIGNvbnN0IGFtcCA9IDcgKyB0aGlzLmFwZXJ0dXJlUHVsc2UgKiA4ICsgdGhpcy5tYXRjaEZsYXNoICogOTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gU3VidGxlIGJhc2VsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjE0LCAxODUsIDEzMCwgMC4xOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gaGFsZlcsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgaGFsZlcsIGN5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBY3RpdmUgb3B0aWNhbCB3YXZlZm9ybVxuICAgIGNvbnN0IHN0cm9rZUNvbG9yID1cbiAgICAgIHRoaXMubWlzbWF0Y2hKaXR0ZXIgPiAwLjE1XG4gICAgICAgID8gJyNmZjZiNmInXG4gICAgICAgIDogdGhpcy5tYXRjaEZsYXNoID4gMC4xMlxuICAgICAgICAgID8gJyNmZmQxNjYnXG4gICAgICAgICAgOiBsZW5zLmNvbG9yO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBzdHJva2VDb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHN0ZXBzID0gNDg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHggPSBjeCAtIGhhbGZXICsgdCAqIHNwYW5XO1xuICAgICAgY29uc3QgZW52ID0gTWF0aC5zaW4odCAqIE1hdGguUEkpOyAvLyBUYXBlciBhdCBlbmRzXG4gICAgICBjb25zdCBwaGFzZSA9IHQgKiBNYXRoLlBJICogMiAqIGxlbnMud2F2ZUZyZXEgLSB0aGlzLnRpbWUgKiAzLjQ7XG4gICAgICBjb25zdCBqaXR0ZXIgPVxuICAgICAgICB0aGlzLm1pc21hdGNoSml0dGVyID4gMC4wNVxuICAgICAgICAgID8gKE1hdGguc2luKHQgKiA0NyArIHRoaXMudGltZSAqIDQwKSAqIDYgKiB0aGlzLm1pc21hdGNoSml0dGVyKVxuICAgICAgICAgIDogMDtcbiAgICAgIGNvbnN0IHkgPSBjeSArIChNYXRoLnNpbihwaGFzZSkgKiBhbXAgKyBNYXRoLnNpbihwaGFzZSAqIDIuMSkgKiAoYW1wICogMC4yNSkgKyBqaXR0ZXIpICogZW52O1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHVzdE1vdGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDEuNiArIG0ucGhhc2UpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjI2LCAxNzMsICR7bS5hbHBoYSAqIHB1bHNlfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLnggKiB0aGlzLndpZHRoLCBtLnkgKiB0aGlzLmhlaWdodCwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BhcmtzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3BhcmtzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54LCBzLnksIHMuc2l6ZSAqIGEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEVYQ0VSUFRTLCBMRU5TX09SREVSLCBMRU5TRVMgfSBmcm9tICcuL2RhdGEvZXhjZXJwdHMnO1xuaW1wb3J0IHsgTGFiQ2FudmFzIH0gZnJvbSAnLi9sYWJDYW52YXMnO1xuaW1wb3J0IHR5cGUge1xuICBCcmVha2Rvd25SZXBvcnQsXG4gIEV2aWRlbmNlQnJlYWtkb3duSXRlbSxcbiAgR2FtZVNjcmVlbixcbiAgTGVuc0lkLFxuICBTYXZlZFByb2dyZXNzLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlZFByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIHRvdGFsU2NvcmU6IDAsXG4gIGNvbXBsZXRlZEFuYWx5c2VzOiB7fSxcbiAgbGFzdEV4Y2VycHRJbmRleDogMCxcbn07XG5cbmNsYXNzIExpdGVyYXJ5TGVuc0xhYiB7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2FudmFzOiBMYWJDYW52YXM7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXVkaW86IExhYkF1ZGlvO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRQb2xsID0gMDtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIHByaXZhdGUgZXhjZXJwdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVMZW5zOiBMZW5zSWQgPSAnaGlzdG9yaWNhbCc7XG4gIHByaXZhdGUgbWF0Y2hlZExpbmVJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBtaXNtYXRjaEF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRoZXNpc0lkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVTdGVwOiAnaW5zcGVjdCcgfCAndGhlc2lzJyA9ICdpbnNwZWN0JztcbiAgcHJpdmF0ZSBzaG93aW5nQnJlYWtkb3duID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzZXNzaW9uU2NvcmUgPSAwO1xuICBwcml2YXRlIHByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZVByb2dyZXNzTm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1wcm9ncmVzcy1ub3RlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ2FtZVNoZWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtc2hlbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBleGNlcnB0VGFic0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4Y2VycHQtdGFicycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkU3R1ZGllc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHVkaWVzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdGFiSW5zcGVjdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItaW5zcGVjdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHRhYlRoZXNpc0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItdGhlc2lzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ290b1RoZXNpc0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb3RvLXRoZXNpcy1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzcGVjaW1lblNsaWRlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY2ltZW4tc2xpZGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0aGVzaXNQYW5lbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RoZXNpcy1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbGxlY3RlZFRyYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2xsZWN0ZWQtZXZpZGVuY2UtdHJheScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdHVycmV0QW5jaG9yRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHVycmV0LXN0YWdlLWFuY2hvcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YWdlQWN0aXZlQ29kZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLWFjdGl2ZS1jb2RlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhZ2VIaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtaGludCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGxlbnNTZWxlY3RvclJvd0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlbnMtc2VsZWN0b3Itcm93JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbGVuc1Byb21wdFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVucy1wcm9tcHQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBsZW5zUHJvbXB0VGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlbnMtcHJvbXB0LXRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBsZW5zTWFya2Vyc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlbnMtbWFya2VycycpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgc3BlY2ltZW5UaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWNpbWVuLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3BlY2ltZW5NZXRhRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY2ltZW4tbWV0YScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHNwZWNpbWVuQnJpZWZFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjaW1lbi1icmllZicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGV2aWRlbmNlTWV0ZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmlkZW5jZS1tZXRlcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGV4Y2VycHRMaW5lc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V4Y2VycHQtbGluZXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBvcHRpY0ZlZWRiYWNrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3B0aWMtZmVlZGJhY2snKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IHRoZXNpc09wdGlvbnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aGVzaXMtb3B0aW9ucycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHRoZXNpc1JlYWR5SGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RoZXNpcy1yZWFkeS1oaW50JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbG9ja1RoZXNpc0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrLXRoZXNpcy1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJyZWFrZG93bk1vZGFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnJlYWtkb3duLW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmRHcmFkZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JkLWdyYWRlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmRFeWVicm93RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmQtZXllYnJvdycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJkVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZC10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJkTWV0cmljc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JkLW1ldHJpY3MnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBiZFZlcmRpY3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZC12ZXJkaWN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmRFdmlkZW5jZUxpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZC1ldmlkZW5jZS1saXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmRUYWtlYXdheUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JkLXRha2Vhd2F5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmRUcnlMZW5zQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JkLXRyeS1sZW5zLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJkTmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZC1uZXh0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmNhbnZhcyA9IG5ldyBMYWJDYW52YXMoY2FudmFzRWwpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcblxuICAgIHRoaXMuY2FudmFzLnNldE9uTGVuc0NsaWNrKChsZW5zKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QW1iaWVuY2UoKTtcbiAgICAgIHRoaXMuc2V0QWN0aXZlTGVucyhsZW5zKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZEV2ZW50cyhjYW52YXNFbCk7XG4gICAgdGhpcy51cGRhdGVQb2ludGVySGludCgpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVByb2dyZXNzKCk7XG5cbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLmxvb3AodGhpcy5sYXN0VGltZXN0YW1wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVByb2dyZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+PignbGl0ZXJhcnlfbGVuc19sYWJfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgY29uc3QgY29tcGxldGVkID1cbiAgICAgIHJhdyAmJiB0eXBlb2YgcmF3LmNvbXBsZXRlZEFuYWx5c2VzID09PSAnb2JqZWN0JyAmJiByYXcuY29tcGxldGVkQW5hbHlzZXMgIT09IG51bGxcbiAgICAgICAgPyByYXcuY29tcGxldGVkQW5hbHlzZXNcbiAgICAgICAgOiB7fTtcbiAgICB0aGlzLnByb2dyZXNzID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdFNjb3JlKSA/IE51bWJlcihyYXcuYmVzdFNjb3JlKSA6IDAsXG4gICAgICB0b3RhbFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py50b3RhbFNjb3JlKSA/IE51bWJlcihyYXcudG90YWxTY29yZSkgOiAwLFxuICAgICAgY29tcGxldGVkQW5hbHlzZXM6IHsgLi4uY29tcGxldGVkIH0sXG4gICAgICBsYXN0RXhjZXJwdEluZGV4OlxuICAgICAgICBOdW1iZXIuaXNGaW5pdGUocmF3Py5sYXN0RXhjZXJwdEluZGV4KSAmJlxuICAgICAgICBOdW1iZXIocmF3Lmxhc3RFeGNlcnB0SW5kZXgpID49IDAgJiZcbiAgICAgICAgTnVtYmVyKHJhdy5sYXN0RXhjZXJwdEluZGV4KSA8IEVYQ0VSUFRTLmxlbmd0aFxuICAgICAgICAgID8gTnVtYmVyKHJhdy5sYXN0RXhjZXJwdEluZGV4KVxuICAgICAgICAgIDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy5zZXNzaW9uU2NvcmUgPSB0aGlzLnByb2dyZXNzLnRvdGFsU2NvcmU7XG4gICAgY29uc3QgY29tcGxldGVkQ291bnQgPSBPYmplY3Qua2V5cyh0aGlzLnByb2dyZXNzLmNvbXBsZXRlZEFuYWx5c2VzKS5sZW5ndGg7XG4gICAgaWYgKGNvbXBsZXRlZENvdW50ID4gMCkge1xuICAgICAgdGhpcy50aXRsZVByb2dyZXNzTm90ZS50ZXh0Q29udGVudCA9IGAke2NvbXBsZXRlZENvdW50fS8xMiBMZW5zIFN0dWRpZXMgQ29tcGxldGVkIFx1MDBCNyBUb3RhbCBTY29yZSAke3RoaXMucHJvZ3Jlc3MudG90YWxTY29yZX1gO1xuICAgIH1cblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBsaXRlcmFyeV9sZW5zX2xhYl9zYXZlOiB7XG4gICAgICAgICAgLi4udGhpcy5wcm9ncmVzcyxcbiAgICAgICAgICB0b3RhbFNjb3JlOiB0aGlzLnNlc3Npb25TY29yZSxcbiAgICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlLCB0aGlzLnNlc3Npb25TY29yZSksXG4gICAgICAgICAgbGFzdEV4Y2VycHRJbmRleDogdGhpcy5leGNlcnB0SW5kZXgsXG4gICAgICAgIH0sXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoY2FudmFzRWw6IEhUTUxDYW52YXNFbGVtZW50KTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRMYWIoKSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuc3RhcnRMYWIoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNhbnZhc0VsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMuY2FudmFzLmhhbmRsZVBvaW50ZXJEb3duKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50YWJJbnNwZWN0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlUaWNrKCk7XG4gICAgICB0aGlzLnNldFN0ZXAoJ2luc3BlY3QnKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGFiVGhlc2lzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlUaWNrKCk7XG4gICAgICB0aGlzLnNldFN0ZXAoJ3RoZXNpcycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nb3RvVGhlc2lzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlUaWNrKCk7XG4gICAgICB0aGlzLnNldFN0ZXAoJ3RoZXNpcycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2NrVGhlc2lzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5sb2NrSW5UaGVzaXMoKSk7XG5cbiAgICB0aGlzLmJkVHJ5TGVuc0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpVGljaygpO1xuICAgICAgdGhpcy5jbG9zZUJyZWFrZG93bigpO1xuICAgICAgY29uc3QgaWR4ID0gTEVOU19PUkRFUi5pbmRleE9mKHRoaXMuYWN0aXZlTGVucyk7XG4gICAgICBjb25zdCBuZXh0TGVucyA9IExFTlNfT1JERVJbKGlkeCArIDEpICUgTEVOU19PUkRFUi5sZW5ndGhdO1xuICAgICAgdGhpcy5zZXRBY3RpdmVMZW5zKG5leHRMZW5zKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYmROZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlUaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlQnJlYWtkb3duKCk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuZXhjZXJwdEluZGV4ICsgMSkgJSBFWENFUlBUUy5sZW5ndGg7XG4gICAgICB0aGlzLmxvYWRFeGNlcnB0KG5leHRJZHgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMuY2FudmFzLnJlc2l6ZSgpO1xuICAgICAgdGhpcy5zeW5jVHVycmV0R2VvbWV0cnkoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TGFiKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2hvd2luZ0JyZWFrZG93bikge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB0aGlzLmNsb3NlQnJlYWtkb3duKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnNldEFjdGl2ZUxlbnMoJ2hpc3RvcmljYWwnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuc2V0QWN0aXZlTGVucygncHN5Y2hvbG9naWNhbCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5zZXRBY3RpdmVMZW5zKCdzb2Npb2Vjb25vbWljJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IExFTlNfT1JERVIuaW5kZXhPZih0aGlzLmFjdGl2ZUxlbnMpO1xuICAgICAgICB0aGlzLnNldEFjdGl2ZUxlbnMoTEVOU19PUkRFUlsoaWR4ICsgMSkgJSBMRU5TX09SREVSLmxlbmd0aF0pO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gTEVOU19PUkRFUi5pbmRleE9mKHRoaXMuYWN0aXZlTGVucyk7XG4gICAgICAgIHRoaXMuc2V0QWN0aXZlTGVucyhMRU5TX09SREVSWyhpZHggKyBMRU5TX09SREVSLmxlbmd0aCAtIDEpICUgTEVOU19PUkRFUi5sZW5ndGhdKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTdGVwKHN0ZXA6ICdpbnNwZWN0JyB8ICd0aGVzaXMnKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVTdGVwID0gc3RlcDtcbiAgICBjb25zdCBpc0luc3BlY3QgPSBzdGVwID09PSAnaW5zcGVjdCc7XG4gICAgdGhpcy5zcGVjaW1lblNsaWRlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzSW5zcGVjdCk7XG4gICAgdGhpcy50aGVzaXNQYW5lbEVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzSW5zcGVjdCk7XG4gICAgdGhpcy50YWJJbnNwZWN0QnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlzSW5zcGVjdCk7XG4gICAgdGhpcy50YWJUaGVzaXNCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIWlzSW5zcGVjdCk7XG4gICAgdGhpcy50YWJJbnNwZWN0QnRuLmFyaWFTZWxlY3RlZCA9IFN0cmluZyhpc0luc3BlY3QpO1xuICAgIHRoaXMudGFiVGhlc2lzQnRuLmFyaWFTZWxlY3RlZCA9IFN0cmluZyghaXNJbnNwZWN0KTtcbiAgICB0aGlzLmdvdG9UaGVzaXNCdG4uc3R5bGUudmlzaWJpbGl0eSA9IGlzSW5zcGVjdCA/ICd2aXNpYmxlJyA6ICdoaWRkZW4nO1xuICAgIGlmICghaXNJbnNwZWN0KSB7XG4gICAgICB0aGlzLnJlbmRlckNvbGxlY3RlZFRyYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbGxlY3RlZFRyYXkoKTogdm9pZCB7XG4gICAgY29uc3QgZXhjZXJwdCA9IEVYQ0VSUFRTW3RoaXMuZXhjZXJwdEluZGV4XTtcbiAgICB0aGlzLmNvbGxlY3RlZFRyYXlFbC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBtYXRjaGVkID0gZXhjZXJwdC5saW5lcy5maWx0ZXIoKGwpID0+IHRoaXMubWF0Y2hlZExpbmVJZHMuaGFzKGwuaWQpKTtcbiAgICBpZiAobWF0Y2hlZC5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IG5vdGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBub3RlLmNsYXNzTmFtZSA9ICd0aGVzaXMtc3ViJztcbiAgICAgIG5vdGUudGV4dENvbnRlbnQgPSAnTm8gZXZpZGVuY2UgaGlnaGxpZ2h0ZWQgeWV0IFx1MjAxNCByZXR1cm4gdG8gU3RlcCAxIHRvIGlsbHVtaW5hdGUgbWF0Y2hpbmcgbGluZXMuJztcbiAgICAgIHRoaXMuY29sbGVjdGVkVHJheUVsLmFwcGVuZENoaWxkKG5vdGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBtYXRjaGVkLmZvckVhY2goKGxpbmUpID0+IHtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9ICdldmlkZW5jZS1jaGlwJztcbiAgICAgIGNoaXAudGV4dENvbnRlbnQgPSBgXHUyNzI2ICR7bGluZS5jYWxsb3V0VGFnfWA7XG4gICAgICB0aGlzLmNvbGxlY3RlZFRyYXlFbC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUG9pbnRlckhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLnN0YWdlSGludEVsLnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgPyAnVGFwIGFueSBsZW5zIHJpbmcgdG8gcm90YXRlJ1xuICAgICAgOiAnQ2xpY2sgbGVucyByaW5nIG9yIHByZXNzIDEgXHUwMEI3IDIgXHUwMEI3IDMnO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExhYigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRBbWJpZW5jZSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVVpVGljaygpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYW1lU2hlbGwuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgdGhpcy5jYW52YXMuc2V0TW9kZSgncGxheWluZycpO1xuXG4gICAgdGhpcy5yZW5kZXJMZW5zQnV0dG9ucygpO1xuICAgIHRoaXMubG9hZEV4Y2VycHQodGhpcy5wcm9ncmVzcy5sYXN0RXhjZXJwdEluZGV4IHx8IDApO1xuICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnN5bmNUdXJyZXRHZW9tZXRyeSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEV4Y2VycHQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVJZHggPSAoKGluZGV4ICUgRVhDRVJQVFMubGVuZ3RoKSArIEVYQ0VSUFRTLmxlbmd0aCkgJSBFWENFUlBUUy5sZW5ndGg7XG4gICAgdGhpcy5leGNlcnB0SW5kZXggPSBzYWZlSWR4O1xuICAgIGNvbnN0IGV4Y2VycHQgPSBFWENFUlBUU1tzYWZlSWR4XTtcbiAgICB0aGlzLmFjdGl2ZUxlbnMgPSBleGNlcnB0LmZlYXR1cmVkTGVucztcbiAgICB0aGlzLm1hdGNoZWRMaW5lSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5taXNtYXRjaEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkVGhlc2lzSWQgPSBudWxsO1xuXG4gICAgdGhpcy5jYW52YXMuc2V0QWN0aXZlTGVucyh0aGlzLmFjdGl2ZUxlbnMsIGZhbHNlKTtcbiAgICB0aGlzLmFwcGx5TGVuc1RoZW1lKHRoaXMuYWN0aXZlTGVucyk7XG4gICAgdGhpcy5zZXRTdGVwKCdpbnNwZWN0Jyk7XG4gICAgdGhpcy5yZW5kZXJFeGNlcnB0VGFicygpO1xuICAgIHRoaXMucmVuZGVyTGVuc0J1dHRvbnMoKTtcbiAgICB0aGlzLnJlbmRlclNwZWNpbWVuKCk7XG4gICAgdGhpcy5yZW5kZXJUaGVzaXNPcHRpb25zKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgIGBJbnNwZWN0IFwiJHtleGNlcnB0LnRpdGxlfVwiIHVuZGVyIHRoZSAke0xFTlNFU1t0aGlzLmFjdGl2ZUxlbnNdLm5hbWV9IGxlbnMgYW5kIHNlbGVjdCBtYXRjaGluZyBldmlkZW5jZSBsaW5lcy5gLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnN5bmNUdXJyZXRHZW9tZXRyeSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0QWN0aXZlTGVucyhsZW5zOiBMZW5zSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVMZW5zID09PSBsZW5zICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZUxlbnMgPSBsZW5zO1xuICAgIHRoaXMubWF0Y2hlZExpbmVJZHMuY2xlYXIoKTtcbiAgICB0aGlzLm1pc21hdGNoQXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRUaGVzaXNJZCA9IG51bGw7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlMZW5zQ2xpY2soTEVOU0VTW2xlbnNdLmluZGV4KTtcbiAgICB0aGlzLmNhbnZhcy5zZXRBY3RpdmVMZW5zKGxlbnMsIGZhbHNlKTtcbiAgICB0aGlzLmFwcGx5TGVuc1RoZW1lKGxlbnMpO1xuICAgIHRoaXMuc2V0U3RlcCgnaW5zcGVjdCcpO1xuICAgIHRoaXMucmVuZGVyTGVuc0J1dHRvbnMoKTtcbiAgICB0aGlzLnJlbmRlclNwZWNpbWVuKCk7XG4gICAgdGhpcy5yZW5kZXJUaGVzaXNPcHRpb25zKCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgIGBTd2l0Y2hlZCBmaWx0ZXIgdG8gJHtMRU5TRVNbbGVuc10ubmFtZX0uIEhpZ2hsaWdodCB0ZXh0dWFsIGRldGFpbHMgdGhhdCB0aGlzIGxlbnMgcHJpb3JpdGl6ZXMuYCxcbiAgICAgICduZXV0cmFsJ1xuICAgICk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMZW5zVGhlbWUobGVuczogTGVuc0lkKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gTEVOU0VTW2xlbnNdO1xuICAgIGNvbnN0IHJvb3QgPSBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQuc3R5bGU7XG4gICAgcm9vdC5zZXRQcm9wZXJ0eSgnLS1sZW5zLWNvbG9yJywgY2ZnLmNvbG9yKTtcbiAgICByb290LnNldFByb3BlcnR5KCctLWxlbnMtdGludCcsIGNmZy50aW50QmcpO1xuICAgIHJvb3Quc2V0UHJvcGVydHkoJy0tbGVucy1ib3JkZXInLCBjZmcudGludEJvcmRlcik7XG5cbiAgICB0aGlzLnN0YWdlQWN0aXZlQ29kZUVsLnRleHRDb250ZW50ID0gY2ZnLmJhZGdlQ29kZTtcbiAgICB0aGlzLmxlbnNQcm9tcHRUaXRsZUVsLnRleHRDb250ZW50ID0gYCR7Y2ZnLm5hbWV9IExlbnNgO1xuICAgIHRoaXMubGVuc1Byb21wdFRleHRFbC50ZXh0Q29udGVudCA9IGNmZy5wcm9tcHRRdWVzdGlvbjtcbiAgICB0aGlzLmxlbnNNYXJrZXJzRWwudGV4dENvbnRlbnQgPSBjZmcuZm9jdXNNYXJrZXJzO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFeGNlcnB0VGFicygpOiB2b2lkIHtcbiAgICB0aGlzLmV4Y2VycHRUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgRVhDRVJQVFMuZm9yRWFjaCgoZXgsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgY29uc3QgYW55RG9uZSA9IExFTlNfT1JERVIuc29tZSgobCkgPT4gQm9vbGVhbih0aGlzLnByb2dyZXNzLmNvbXBsZXRlZEFuYWx5c2VzW2Ake2V4LmlkfToke2x9YF0pKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgZXhjZXJwdC10YWIke2lkeCA9PT0gdGhpcy5leGNlcnB0SW5kZXggPyAnIGFjdGl2ZScgOiAnJ30ke2FueURvbmUgPyAnIGRvbmUnIDogJyd9YDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGAwJHtpZHggKyAxfWA7XG4gICAgICBidG4udGl0bGUgPSBleC50aXRsZTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEFtYmllbmNlKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpVGljaygpO1xuICAgICAgICB0aGlzLmxvYWRFeGNlcnB0KGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZXhjZXJwdFRhYnNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMZW5zQnV0dG9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmxlbnNTZWxlY3RvclJvd0VsLmlubmVySFRNTCA9ICcnO1xuICAgIExFTlNfT1JERVIuZm9yRWFjaCgobGVuc0lkLCBpKSA9PiB7XG4gICAgICBjb25zdCBjZmcgPSBMRU5TRVNbbGVuc0lkXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5yb2xlID0gJ3RhYic7XG4gICAgICBidG4uYXJpYVNlbGVjdGVkID0gU3RyaW5nKGxlbnNJZCA9PT0gdGhpcy5hY3RpdmVMZW5zKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgbGVucy1idG4ke2xlbnNJZCA9PT0gdGhpcy5hY3RpdmVMZW5zID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1idG4tY29sb3InLCBjZmcuY29sb3IpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNoaXAtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2ZnLmNvbG9yfVwiPjwvc3Bhbj48c3Bhbj4ke2NmZy5zaG9ydE5hbWV9PC9zcGFuPjxzcGFuIGNsYXNzPVwibGVucy1rZXlcIj5bJHtpICsgMX1dPC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRBbWJpZW5jZSgpO1xuICAgICAgICB0aGlzLnNldEFjdGl2ZUxlbnMobGVuc0lkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5sZW5zU2VsZWN0b3JSb3dFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRLZXlMaW5lc0ZvckFjdGl2ZUxlbnMoKSB7XG4gICAgY29uc3QgZXhjZXJwdCA9IEVYQ0VSUFRTW3RoaXMuZXhjZXJwdEluZGV4XTtcbiAgICByZXR1cm4gZXhjZXJwdC5saW5lcy5maWx0ZXIoKGxpbmUpID0+IGxpbmUucHJpbWFyeUxlbnMgPT09IHRoaXMuYWN0aXZlTGVucyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNwZWNpbWVuKCk6IHZvaWQge1xuICAgIGNvbnN0IGV4Y2VycHQgPSBFWENFUlBUU1t0aGlzLmV4Y2VycHRJbmRleF07XG4gICAgY29uc3Qga2V5TGluZXMgPSB0aGlzLmdldEtleUxpbmVzRm9yQWN0aXZlTGVucygpO1xuXG4gICAgdGhpcy5zcGVjaW1lblRpdGxlRWwudGV4dENvbnRlbnQgPSBleGNlcnB0LnRpdGxlO1xuICAgIHRoaXMuc3BlY2ltZW5NZXRhRWwudGV4dENvbnRlbnQgPSBgJHtleGNlcnB0LmF1dGhvcn0gXHUwMEI3ICR7ZXhjZXJwdC55ZWFyU2V0dGluZ31gO1xuICAgIHRoaXMuc3BlY2ltZW5CcmllZkVsLnRleHRDb250ZW50ID0gZXhjZXJwdC5jb250ZXh0QnJpZWY7XG4gICAgdGhpcy5ldmlkZW5jZU1ldGVyRWwuaW5uZXJIVE1MID0gYEV2aWRlbmNlIDxzdHJvbmc+JHt0aGlzLm1hdGNoZWRMaW5lSWRzLnNpemV9LyR7a2V5TGluZXMubGVuZ3RofTwvc3Ryb25nPmA7XG5cbiAgICB0aGlzLmV4Y2VycHRMaW5lc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGV4Y2VycHQubGluZXMuZm9yRWFjaCgobGluZSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgY29uc3QgaXNNYXRjaGVkID0gdGhpcy5tYXRjaGVkTGluZUlkcy5oYXMobGluZS5pZCk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGV4Y2VycHQtbGluZSR7aXNNYXRjaGVkID8gJyBtYXRjaGVkJyA6ICcnfWA7XG4gICAgICBidG4uZGF0YXNldC5saW5lSWQgPSBsaW5lLmlkO1xuXG4gICAgICBjb25zdCB0ZXh0U3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHRleHRTcGFuLnRleHRDb250ZW50ID0gbGluZS50ZXh0O1xuICAgICAgYnRuLmFwcGVuZENoaWxkKHRleHRTcGFuKTtcblxuICAgICAgaWYgKGlzTWF0Y2hlZCkge1xuICAgICAgICBjb25zdCBjYWxsb3V0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGNhbGxvdXQuY2xhc3NOYW1lID0gJ2xpbmUtY2FsbG91dCc7XG4gICAgICAgIGNhbGxvdXQuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwibGluZS1jYWxsb3V0LXBpbGxcIj5cdTI3MjYgJHtsaW5lLmNhbGxvdXRUYWd9PC9zcGFuPjxzcGFuIGNsYXNzPVwibGluZS1jYWxsb3V0LW5vdGVcIj4ke2xpbmUubGVuc05vdGV9PC9zcGFuPmA7XG4gICAgICAgIGJ0bi5hcHBlbmRDaGlsZChjYWxsb3V0KTtcbiAgICAgIH1cblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGV2KSA9PiB0aGlzLmhhbmRsZUxpbmVDbGljayhsaW5lLmlkLCBidG4sIGV2KSk7XG4gICAgICB0aGlzLmV4Y2VycHRMaW5lc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxpbmVDbGljayhsaW5lSWQ6IHN0cmluZywgYnRuRWw6IEhUTUxCdXR0b25FbGVtZW50LCBldjogTW91c2VFdmVudCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRBbWJpZW5jZSgpO1xuICAgIGNvbnN0IGV4Y2VycHQgPSBFWENFUlBUU1t0aGlzLmV4Y2VycHRJbmRleF07XG4gICAgY29uc3QgbGluZSA9IGV4Y2VycHQubGluZXMuZmluZCgobCkgPT4gbC5pZCA9PT0gbGluZUlkKTtcbiAgICBpZiAoIWxpbmUpIHJldHVybjtcblxuICAgIGlmICh0aGlzLm1hdGNoZWRMaW5lSWRzLmhhcyhsaW5lLmlkKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlUaWNrKCk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKGBWZXJpZmllZCBldmlkZW5jZTogJHtsaW5lLmNhbGxvdXRUYWd9IFx1MjAxNCAke2xpbmUubGVuc05vdGV9YCwgJ3Bvc2l0aXZlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGxpbmUucHJpbWFyeUxlbnMgPT09IHRoaXMuYWN0aXZlTGVucykge1xuICAgICAgdGhpcy5tYXRjaGVkTGluZUlkcy5hZGQobGluZS5pZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFdmlkZW5jZU1hdGNoKHRoaXMubWF0Y2hlZExpbmVJZHMuc2l6ZSAtIDEpO1xuICAgICAgdGhpcy5jYW52YXMudHJpZ2dlck1hdGNoR2xvdyhldi5jbGllbnRYLCBldi5jbGllbnRZKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuXG4gICAgICBjb25zdCBrZXlDb3VudCA9IHRoaXMuZ2V0S2V5TGluZXNGb3JBY3RpdmVMZW5zKCkubGVuZ3RoO1xuICAgICAgdGhpcy5yZW5kZXJTcGVjaW1lbigpO1xuICAgICAgdGhpcy5zeW5jTG9ja0J1dHRvbigpO1xuICAgICAgaWYgKHRoaXMubWF0Y2hlZExpbmVJZHMuc2l6ZSA+PSBrZXlDb3VudCkge1xuICAgICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAgIGBBbGwgJHtrZXlDb3VudH0ga2V5ICR7TEVOU0VTW3RoaXMuYWN0aXZlTGVuc10ubmFtZX0gZXZpZGVuY2UgbGluZXMgaWxsdW1pbmF0ZWQhIFNlbGVjdCBhIGNvaGVyZW50IHRoZXNpcyBiZWxvdyB0byBsb2NrIGluLmAsXG4gICAgICAgICAgJ3Bvc2l0aXZlJ1xuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjayhgT3B0aWMgbWF0Y2g6ICR7bGluZS5jYWxsb3V0VGFnfSBcdTIwMTQgJHtsaW5lLmxlbnNOb3RlfWAsICdwb3NpdGl2ZScpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1pc21hdGNoQXR0ZW1wdHMgKz0gMTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUV2aWRlbmNlTWlzbWF0Y2goKTtcbiAgICAgIHRoaXMuY2FudmFzLnRyaWdnZXJNaXNtYXRjaEppdHRlcigpO1xuICAgICAgYnRuRWwuY2xhc3NMaXN0LnJlbW92ZSgnbWlzbWF0Y2gtc2hha2UnKTtcbiAgICAgIHZvaWQgYnRuRWwub2Zmc2V0V2lkdGg7XG4gICAgICBidG5FbC5jbGFzc0xpc3QuYWRkKCdtaXNtYXRjaC1zaGFrZScpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhsaW5lLm1pc21hdGNoSGludCwgJ3dhcm4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaGVzaXNPcHRpb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IGV4Y2VycHQgPSBFWENFUlBUU1t0aGlzLmV4Y2VycHRJbmRleF07XG4gICAgY29uc3Qgb3B0aW9ucyA9IGV4Y2VycHQudGhlc2VzW3RoaXMuYWN0aXZlTGVuc107XG4gICAgY29uc3QgbGV0dGVycyA9IFsnQScsICdCJywgJ0MnLCAnRCddO1xuXG4gICAgdGhpcy50aGVzaXNPcHRpb25zRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgb3B0aW9ucy5mb3JFYWNoKChvcHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGB0aGVzaXMtY2FyZCR7dGhpcy5zZWxlY3RlZFRoZXNpc0lkID09PSBvcHQuaWQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwidGhlc2lzLWxldHRlclwiPiR7bGV0dGVyc1tpZHhdfTwvc3Bhbj48c3Bhbj4ke29wdC50ZXh0fTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QW1iaWVuY2UoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlUaWNrKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRUaGVzaXNJZCA9IG9wdC5pZDtcbiAgICAgICAgdGhpcy5yZW5kZXJUaGVzaXNPcHRpb25zKCk7XG4gICAgICAgIHRoaXMuc3luY0xvY2tCdXR0b24oKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy50aGVzaXNPcHRpb25zRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0xvY2tCdXR0b24oKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0xvY2tCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3Qga2V5Q291bnQgPSB0aGlzLmdldEtleUxpbmVzRm9yQWN0aXZlTGVucygpLmxlbmd0aDtcbiAgICBjb25zdCBoYXNFdmlkZW5jZSA9IHRoaXMubWF0Y2hlZExpbmVJZHMuc2l6ZSA+IDA7XG4gICAgY29uc3QgaGFzVGhlc2lzID0gdGhpcy5zZWxlY3RlZFRoZXNpc0lkICE9PSBudWxsO1xuICAgIHRoaXMubG9ja1RoZXNpc0J0bi5kaXNhYmxlZCA9ICEoaGFzRXZpZGVuY2UgJiYgaGFzVGhlc2lzKTtcbiAgICB0aGlzLmdvdG9UaGVzaXNCdG4uZGlzYWJsZWQgPSAhaGFzRXZpZGVuY2U7XG4gICAgdGhpcy5nb3RvVGhlc2lzQnRuLnRleHRDb250ZW50ID0gaGFzRXZpZGVuY2VcbiAgICAgID8gYEJ1aWxkIFRoZXNpcyAoJHt0aGlzLm1hdGNoZWRMaW5lSWRzLnNpemV9LyR7a2V5Q291bnR9KSBcdTIxOTJgXG4gICAgICA6ICdCdWlsZCBUaGVzaXMgXHUyMTkyJztcblxuICAgIGlmICghaGFzRXZpZGVuY2UpIHtcbiAgICAgIHRoaXMudGhlc2lzUmVhZHlIaW50RWwudGV4dENvbnRlbnQgPSBgSGlnaGxpZ2h0IGF0IGxlYXN0IDEgJHtMRU5TRVNbdGhpcy5hY3RpdmVMZW5zXS5zaG9ydE5hbWV9IGxpbmUgaW4gU3RlcCAxICgke3RoaXMubWF0Y2hlZExpbmVJZHMuc2l6ZX0vJHtrZXlDb3VudH0gZm91bmQpLmA7XG4gICAgfSBlbHNlIGlmICghaGFzVGhlc2lzKSB7XG4gICAgICB0aGlzLnRoZXNpc1JlYWR5SGludEVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5tYXRjaGVkTGluZUlkcy5zaXplfS8ke2tleUNvdW50fSBldmlkZW5jZSBsaW5lcyBjb2xsZWN0ZWQgXHUyMDE0IHNlbGVjdCBhIHRoZXNpcyBjbGFpbSB0byBsb2NrIGluLmA7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoZWRMaW5lSWRzLnNpemUgPCBrZXlDb3VudCkge1xuICAgICAgdGhpcy50aGVzaXNSZWFkeUhpbnRFbC50ZXh0Q29udGVudCA9IGBSZWFkeSB0byBsb2NrIGluICgke3RoaXMubWF0Y2hlZExpbmVJZHMuc2l6ZX0vJHtrZXlDb3VudH0gbGluZXMgXHUyMDE0IGZpbmQgcmVtYWluaW5nIGV2aWRlbmNlIGZvciBmdWxsIGNvaGVyZW5jZSkuYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aGVzaXNSZWFkeUhpbnRFbC50ZXh0Q29udGVudCA9IGBGdWxsIGV2aWRlbmNlIHNldCBsb2NrZWQgKCR7a2V5Q291bnR9LyR7a2V5Q291bnR9KS4gUmVhZHkgdG8gdmVyaWZ5IHRoZXNpcyBjb2hlcmVuY2UhYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvY2tJblRoZXNpcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRUaGVzaXNJZCB8fCB0aGlzLm1hdGNoZWRMaW5lSWRzLnNpemUgPT09IDApIHJldHVybjtcbiAgICBjb25zdCBleGNlcnB0ID0gRVhDRVJQVFNbdGhpcy5leGNlcnB0SW5kZXhdO1xuICAgIGNvbnN0IHRoZXNpcyA9IGV4Y2VycHQudGhlc2VzW3RoaXMuYWN0aXZlTGVuc10uZmluZCgodCkgPT4gdC5pZCA9PT0gdGhpcy5zZWxlY3RlZFRoZXNpc0lkKTtcbiAgICBpZiAoIXRoZXNpcykgcmV0dXJuO1xuXG4gICAgY29uc3Qga2V5TGluZXMgPSB0aGlzLmdldEtleUxpbmVzRm9yQWN0aXZlTGVucygpO1xuICAgIGNvbnN0IGV2aWRlbmNlSXRlbXM6IEV2aWRlbmNlQnJlYWtkb3duSXRlbVtdID0ga2V5TGluZXMubWFwKChsaW5lKSA9PiAoe1xuICAgICAgbGluZUlkOiBsaW5lLmlkLFxuICAgICAgdGV4dDogbGluZS50ZXh0LFxuICAgICAgY2FsbG91dFRhZzogbGluZS5jYWxsb3V0VGFnLFxuICAgICAgc3RhdHVzOiB0aGlzLm1hdGNoZWRMaW5lSWRzLmhhcyhsaW5lLmlkKSA/ICdzdHJvbmcnIDogJ21pc3NlZCcsXG4gICAgICBleHBsYW5hdGlvbjogbGluZS5sZW5zTm90ZSxcbiAgICB9KSk7XG5cbiAgICBjb25zdCBmb3VuZENvdW50ID0gZXZpZGVuY2VJdGVtcy5maWx0ZXIoKGl0ZW0pID0+IGl0ZW0uc3RhdHVzID09PSAnc3Ryb25nJykubGVuZ3RoO1xuICAgIGNvbnN0IGV2aWRlbmNlUmF0aW8gPSBrZXlMaW5lcy5sZW5ndGggPiAwID8gZm91bmRDb3VudCAvIGtleUxpbmVzLmxlbmd0aCA6IDE7XG4gICAgY29uc3QgcHJlY2lzaW9uUGVuYWx0eSA9IE1hdGgubWluKDEyLCB0aGlzLm1pc21hdGNoQXR0ZW1wdHMgKiAzKTtcbiAgICBjb25zdCByYXdTY29yZSA9IE1hdGgucm91bmQodGhlc2lzLmJhc2VTY29yZSAqICgwLjU1ICsgMC40NSAqIGV2aWRlbmNlUmF0aW8pIC0gcHJlY2lzaW9uUGVuYWx0eSk7XG4gICAgY29uc3QgY29oZXJlbmNlU2NvcmUgPSBNYXRoLm1heCgyNSwgTWF0aC5taW4oMTAwLCByYXdTY29yZSkpO1xuXG4gICAgY29uc3QgZ3JhZGU6IEJyZWFrZG93blJlcG9ydFsnZ3JhZGUnXSA9XG4gICAgICBjb2hlcmVuY2VTY29yZSA+PSA5MiA/ICdTJyA6IGNvaGVyZW5jZVNjb3JlID49IDgwID8gJ0EnIDogY29oZXJlbmNlU2NvcmUgPj0gNjUgPyAnQicgOiAnQyc7XG5cbiAgICBjb25zdCByZXBvcnQ6IEJyZWFrZG93blJlcG9ydCA9IHtcbiAgICAgIGV4Y2VycHRJZDogZXhjZXJwdC5pZCxcbiAgICAgIGV4Y2VycHRUaXRsZTogZXhjZXJwdC50aXRsZSxcbiAgICAgIGxlbnNJZDogdGhpcy5hY3RpdmVMZW5zLFxuICAgICAgdGhlc2lzLFxuICAgICAgZXZpZGVuY2VJdGVtcyxcbiAgICAgIGZvdW5kQ291bnQsXG4gICAgICB0b3RhbEtleUNvdW50OiBrZXlMaW5lcy5sZW5ndGgsXG4gICAgICBtaXNtYXRjaEF0dGVtcHRzOiB0aGlzLm1pc21hdGNoQXR0ZW1wdHMsXG4gICAgICBtaXhlZExlbnNEZXRlY3RlZDogdGhlc2lzLnF1YWxpdHkgPT09ICdtaXhlZCcsXG4gICAgICBjb2hlcmVuY2VTY29yZSxcbiAgICAgIGdyYWRlLFxuICAgICAgdGFrZWF3YXk6IGV4Y2VycHQudGFrZWF3YXlzW3RoaXMuYWN0aXZlTGVuc10sXG4gICAgfTtcblxuICAgIGNvbnN0IGlzQ29oZXJlbnQgPSB0aGVzaXMucXVhbGl0eSA9PT0gJ2NvaGVyZW50JztcbiAgICB0aGlzLmF1ZGlvLnBsYXlUaGVzaXNMb2NrKGlzQ29oZXJlbnQpO1xuICAgIGlmIChpc0NvaGVyZW50KSB7XG4gICAgICB0aGlzLmNhbnZhcy50cmlnZ2VyTWF0Y2hHbG93KCk7XG4gICAgfVxuXG4gICAgLy8gUmVjb3JkIGJlc3Qgc2NvcmUgcGVyIGV4Y2VycHQrbGVucyBzdHVkeVxuICAgIGNvbnN0IHN0dWR5S2V5ID0gYCR7ZXhjZXJwdC5pZH06JHt0aGlzLmFjdGl2ZUxlbnN9YDtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRBbmFseXNlc1tzdHVkeUtleV07XG4gICAgaWYgKCFwcmV2IHx8IGNvaGVyZW5jZVNjb3JlID4gcHJldi5zY29yZSkge1xuICAgICAgY29uc3QgZGVsdGEgPSBjb2hlcmVuY2VTY29yZSAtIChwcmV2Py5zY29yZSA/PyAwKTtcbiAgICAgIHRoaXMuc2Vzc2lvblNjb3JlICs9IGRlbHRhO1xuICAgICAgdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRBbmFseXNlc1tzdHVkeUtleV0gPSB7IGdyYWRlLCBzY29yZTogY29oZXJlbmNlU2NvcmUgfTtcbiAgICAgIHRoaXMucHJvZ3Jlc3MudG90YWxTY29yZSA9IHRoaXMuc2Vzc2lvblNjb3JlO1xuICAgICAgdGhpcy5wcm9ncmVzcy5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnByb2dyZXNzLmJlc3RTY29yZSwgdGhpcy5zZXNzaW9uU2NvcmUpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2xpdGVyYXJ5X2xlbnNfbGFiX3NhdmUnLCB0aGlzLnByb2dyZXNzKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB0aGlzLnJlbmRlckV4Y2VycHRUYWJzKCk7XG4gICAgdGhpcy5vcGVuQnJlYWtkb3duKHJlcG9ydCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5CcmVha2Rvd24ocmVwb3J0OiBCcmVha2Rvd25SZXBvcnQpOiB2b2lkIHtcbiAgICB0aGlzLnNob3dpbmdCcmVha2Rvd24gPSB0cnVlO1xuICAgIHRoaXMuYmRHcmFkZUVsLnRleHRDb250ZW50ID0gcmVwb3J0LmdyYWRlO1xuICAgIHRoaXMuYmRFeWVicm93RWwudGV4dENvbnRlbnQgPSBgJHtMRU5TRVNbcmVwb3J0LmxlbnNJZF0ubmFtZX0gXHUwMEI3IENvaGVyZW5jZSAke3JlcG9ydC5jb2hlcmVuY2VTY29yZX0lYDtcbiAgICB0aGlzLmJkVGl0bGVFbC50ZXh0Q29udGVudCA9IHJlcG9ydC5leGNlcnB0VGl0bGU7XG4gICAgdGhpcy5iZE1ldHJpY3NFbC50ZXh0Q29udGVudCA9IGBFdmlkZW5jZSBGb3VuZDogJHtyZXBvcnQuZm91bmRDb3VudH0vJHtyZXBvcnQudG90YWxLZXlDb3VudH0gXHUwMEI3IE1pc21hdGNoIERldGVjdGlvbnM6ICR7cmVwb3J0Lm1pc21hdGNoQXR0ZW1wdHN9IFx1MDBCNyBMZW5zIFB1cml0eTogJHtyZXBvcnQubWl4ZWRMZW5zRGV0ZWN0ZWQgPyAnTWl4ZWQgQ2xhaW1zIERldGVjdGVkJyA6ICdQdXJlIEZvY3VzJ31gO1xuXG4gICAgdGhpcy5iZFZlcmRpY3RFbC5jbGFzc05hbWUgPSBgYnJlYWtkb3duLXZlcmRpY3QtYm94ICR7cmVwb3J0LnRoZXNpcy5xdWFsaXR5ID09PSAnY29oZXJlbnQnID8gJ2NvaGVyZW50JyA6ICdtaXhlZCd9YDtcbiAgICBjb25zdCB2ZXJkaWN0TGFiZWwgPVxuICAgICAgcmVwb3J0LnRoZXNpcy5xdWFsaXR5ID09PSAnY29oZXJlbnQnXG4gICAgICAgID8gJ0NvaGVyZW50IEFuYWx5dGljYWwgVGhlc2lzJ1xuICAgICAgICA6IHJlcG9ydC50aGVzaXMucXVhbGl0eSA9PT0gJ21peGVkJ1xuICAgICAgICAgID8gJ0luY29tcGF0aWJsZSBNaXhlZC1MZW5zIENsYWltJ1xuICAgICAgICAgIDogcmVwb3J0LnRoZXNpcy5xdWFsaXR5ID09PSAnb3ZlcmdlbmVyYWxpemVkJ1xuICAgICAgICAgICAgPyAnVW5zdXBwb3J0ZWQgT3ZlcmdlbmVyYWxpemF0aW9uJ1xuICAgICAgICAgICAgOiAnU3VyZmFjZSBQbG90IFN1bW1hcnknO1xuXG4gICAgdGhpcy5iZFZlcmRpY3RFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IHN0eWxlPVwiZm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTtmb250LXNpemU6MTJweDtmb250LXdlaWdodDo3MDA7Y29sb3I6JHtyZXBvcnQudGhlc2lzLnF1YWxpdHkgPT09ICdjb2hlcmVudCcgPyAnIzRhZGU4MCcgOiAnI2ZjYTVhNSd9O21hcmdpbi1ib3R0b206NHB4O1wiPlxuICAgICAgICAke3ZlcmRpY3RMYWJlbH1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxNXB4O2NvbG9yOiNmOGZhZmM7bWFyZ2luLWJvdHRvbTo2cHg7XCI+XHUyMDFDJHtyZXBvcnQudGhlc2lzLnRleHR9XHUyMDFEPC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEzLjVweDtjb2xvcjojY2JkNWUxO1wiPiR7cmVwb3J0LnRoZXNpcy5mZWVkYmFja308L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5iZEV2aWRlbmNlTGlzdEVsLmlubmVySFRNTCA9ICcnO1xuICAgIHJlcG9ydC5ldmlkZW5jZUl0ZW1zLmZvckVhY2goKGl0ZW0pID0+IHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9IGBicmVha2Rvd24taXRlbSAke2l0ZW0uc3RhdHVzfWA7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnJlYWtkb3duLWl0ZW0taGVhZFwiPlxuICAgICAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6dmFyKC0tZ29sZCk7Zm9udC13ZWlnaHQ6NzAwO1wiPlx1MjcyNiAke2l0ZW0uY2FsbG91dFRhZ308L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0dXMtcGlsbCAke2l0ZW0uc3RhdHVzfVwiPiR7aXRlbS5zdGF0dXMgPT09ICdzdHJvbmcnID8gJ1N0cm9uZyBTdXBwb3J0JyA6ICdNaXNzZWQgS2V5IEV2aWRlbmNlJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjE0cHg7Y29sb3I6I2UyZThmMDtcIj5cdTIwMUMke2l0ZW0udGV4dH1cdTIwMUQ8L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4O2NvbG9yOiNhNWI0Yzg7XCI+JHtpdGVtLmV4cGxhbmF0aW9ufTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuYmRFdmlkZW5jZUxpc3RFbC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5iZFRha2Vhd2F5RWwudGV4dENvbnRlbnQgPSBgTGFiIFRha2Vhd2F5OiAke3JlcG9ydC50YWtlYXdheX1gO1xuICAgIHRoaXMuYnJlYWtkb3duTW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VCcmVha2Rvd24oKTogdm9pZCB7XG4gICAgdGhpcy5zaG93aW5nQnJlYWtkb3duID0gZmFsc2U7XG4gICAgdGhpcy5icmVha2Rvd25Nb2RhbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayhtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICduZXV0cmFsJyB8ICdwb3NpdGl2ZScgfCAnd2FybicpOiB2b2lkIHtcbiAgICB0aGlzLm9wdGljRmVlZGJhY2tFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5vcHRpY0ZlZWRiYWNrRWwuY2xhc3NOYW1lID0gYG9wdGljLWZlZWRiYWNrJHt0b25lID09PSAnbmV1dHJhbCcgPyAnJyA6IGAgJHt0b25lfWB9YDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zZXNzaW9uU2NvcmUpO1xuICAgIGNvbnN0IGRvbmVDb3VudCA9IE9iamVjdC5rZXlzKHRoaXMucHJvZ3Jlc3MuY29tcGxldGVkQW5hbHlzZXMpLmxlbmd0aDtcbiAgICB0aGlzLmh1ZFN0dWRpZXNFbC50ZXh0Q29udGVudCA9IGAke2RvbmVDb3VudH0vJHtFWENFUlBUUy5sZW5ndGggKiBMRU5TX09SREVSLmxlbmd0aH1gO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZCBPZmYnIDogJ1NvdW5kIE9uJztcbiAgfVxuXG4gIHByaXZhdGUgc3luY1R1cnJldEdlb21ldHJ5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgYW5jaG9yUmVjdCA9IHRoaXMudHVycmV0QW5jaG9yRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKGFuY2hvclJlY3Qud2lkdGggPCAxMCB8fCBhbmNob3JSZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG5cbiAgICBjb25zdCBjeCA9IGFuY2hvclJlY3QubGVmdCArIGFuY2hvclJlY3Qud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBhbmNob3JSZWN0LnRvcCArIGFuY2hvclJlY3QuaGVpZ2h0ICogMC40ODtcbiAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1heCgzNiwgTWF0aC5taW4oYW5jaG9yUmVjdC53aWR0aCAqIDAuNDEsIGFuY2hvclJlY3QuaGVpZ2h0ICogMC4zNywgMTI4KSk7XG5cbiAgICBjb25zdCBzbGlkZUVsID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcignLnNwZWNpbWVuLXNsaWRlJyk7XG4gICAgY29uc3Qgc2xpZGVSZWN0ID0gc2xpZGVFbD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG5cbiAgICB0aGlzLmNhbnZhcy5zZXRUdXJyZXRSZWN0KHtcbiAgICAgIGN4LFxuICAgICAgY3ksXG4gICAgICByYWRpdXMsXG4gICAgICBzbGlkZUxlZnQ6IHNsaWRlUmVjdCA/IHNsaWRlUmVjdC5sZWZ0IDogY3ggKyByYWRpdXMgKiAxLjQsXG4gICAgICBzbGlkZUN5OiBzbGlkZVJlY3QgPyBzbGlkZVJlY3QudG9wICsgc2xpZGVSZWN0LmhlaWdodCAqIDAuNCA6IGN5LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RHYW1lcGFkUG9sbCA8IDgwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0R2FtZXBhZFBvbGwgPSBub3c7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBjb25zdCBsYiA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbNF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKTtcbiAgICAgIGNvbnN0IHJiID0gQm9vbGVhbihwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgYSA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuXG4gICAgICBpZiAoYSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbMF0gJiYgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydExhYigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnNob3dpbmdCcmVha2Rvd24pIHtcbiAgICAgICAgaWYgKHJiICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1sxXSkge1xuICAgICAgICAgIGNvbnN0IGlkeCA9IExFTlNfT1JERVIuaW5kZXhPZih0aGlzLmFjdGl2ZUxlbnMpO1xuICAgICAgICAgIHRoaXMuc2V0QWN0aXZlTGVucyhMRU5TX09SREVSWyhpZHggKyAxKSAlIExFTlNfT1JERVIubGVuZ3RoXSk7XG4gICAgICAgIH0gZWxzZSBpZiAobGIgJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zWzJdKSB7XG4gICAgICAgICAgY29uc3QgaWR4ID0gTEVOU19PUkRFUi5pbmRleE9mKHRoaXMuYWN0aXZlTGVucyk7XG4gICAgICAgICAgdGhpcy5zZXRBY3RpdmVMZW5zKExFTlNfT1JERVJbKGlkeCArIExFTlNfT1JERVIubGVuZ3RoIC0gMSkgJSBMRU5TX09SREVSLmxlbmd0aF0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IFthLCByYiwgbGJdO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKHRpbWVzdGFtcDogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigodGltZXN0YW1wIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHRpbWVzdGFtcDtcblxuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMucG9sbEdhbWVwYWQodGltZXN0YW1wKTtcbiAgICAgIHRoaXMuc3luY1R1cnJldEdlb21ldHJ5KCk7XG4gICAgICB0aGlzLmNhbnZhcy5zdGVwKGR0KTtcbiAgICAgIHRoaXMuY2FudmFzLnJlbmRlcigpO1xuICAgIH1cblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuYnVpbGRTbmFwc2hvdCgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5jYW52YXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYW52YXMucmVuZGVyKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzZXRMZW5zOiAobGVuczogTGVuc0lkKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0QWN0aXZlTGVucyhsZW5zKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RFeGNlcnB0OiAoaW5kZXg6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLmxvYWRFeGNlcnB0KGluZGV4KTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTbmFwc2hvdCgpIHtcbiAgICBjb25zdCBrZXlMaW5lcyA9IHRoaXMuZ2V0S2V5TGluZXNGb3JBY3RpdmVMZW5zKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zZXNzaW9uU2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBleGNlcnB0SW5kZXg6IHRoaXMuZXhjZXJwdEluZGV4LFxuICAgICAgICBhY3RpdmVMZW5zOiB0aGlzLmFjdGl2ZUxlbnMsXG4gICAgICAgIHNlbGVjdGVkRXZpZGVuY2VDb3VudDogdGhpcy5tYXRjaGVkTGluZUlkcy5zaXplLFxuICAgICAgICByZXF1aXJlZEV2aWRlbmNlQ291bnQ6IGtleUxpbmVzLmxlbmd0aCxcbiAgICAgICAgc2VsZWN0ZWRUaGVzaXNJZDogdGhpcy5zZWxlY3RlZFRoZXNpc0lkLFxuICAgICAgICBzaG93aW5nQnJlYWtkb3duOiB0aGlzLnNob3dpbmdCcmVha2Rvd24sXG4gICAgICAgIGNvbXBsZXRlZENvdW50OiBPYmplY3Qua2V5cyh0aGlzLnByb2dyZXNzLmNvbXBsZXRlZEFuYWx5c2VzKS5sZW5ndGgsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG59XG5cbnZvaWQgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbigoKSA9PiB7XG4gIG5ldyBMaXRlcmFyeUxlbnNMYWIoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FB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QUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sWUFBWTtBQUFBLFVBQ1Y7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsV0FBVztBQUFBLFlBQ1gsVUFBVTtBQUFBLFlBQ1YsV0FBVztBQUFBLFVBQ2I7QUFBQSxVQUNBO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxVQUFVO0FBQUEsWUFDVixXQUFXO0FBQUEsVUFDYjtBQUFBLFVBQ0E7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsUUFDRjtBQUFBLFFBQ0EsZUFBZTtBQUFBLFVBQ2I7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsV0FBVztBQUFBLFlBQ1gsVUFBVTtBQUFBLFlBQ1YsV0FBVztBQUFBLFVBQ2I7QUFBQSxVQUNBO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxVQUFVO0FBQUEsWUFDVixXQUFXO0FBQUEsVUFDYjtBQUFBLFVBQ0E7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsUUFDRjtBQUFBLFFBQ0EsZUFBZTtBQUFBLFVBQ2I7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsV0FBVztBQUFBLFlBQ1gsVUFBVTtBQUFBLFlBQ1YsV0FBVztBQUFBLFVBQ2I7QUFBQSxVQUNBO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixNQUFNO0FBQUEsWUFDTixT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QUFRO0FBQUEsTUFDUixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxjQUNFO0FBQUEsTUFDRixPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFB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SUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sYUFBYTtBQUFBLFVBQ2IsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsY0FBYztBQUFBLFFBQ2hCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sWUFBWTtBQUFBLFVBQ1Y7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsV0FBVztBQUFBLFlBQ1gsVUFBVTtBQUFBLFlBQ1YsV0FBVztBQUFBLFVBQ2I7QUFBQSxVQUNBO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxVQUFVO0FBQUEsWUFDVixXQUFXO0FBQUEsVUFDYjtBQUFBLFVBQ0E7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsUUFDRjtBQUFBLFFBQ0EsZUFBZTtBQUFBLFVBQ2I7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsV0FBVztBQUFBLFlBQ1gsVUFBVTtBQUFBLFlBQ1YsV0FBVztBQUFBLFVBQ2I7QUFBQSxVQUNBO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxVQUFVO0FBQUEsWUFDVixXQUFXO0FBQUEsVUFDYjtBQUFBLFVBQ0E7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsUUFDRjtBQUFBLFFBQ0EsZUFBZTtBQUFBLFVBQ2I7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osTUFBTTtBQUFBLFlBQ04sU0FBUztBQUFBLFlBQ1QsV0FBVztBQUFBLFlBQ1gsVUFBVTtBQUFBLFlBQ1YsV0FBVztBQUFBLFVBQ2I7QUFBQSxVQUNBO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxVQUFVO0FBQUEsWUFDVixXQUFXO0FBQUEsVUFDYjtBQUFBLFVBQ0E7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE1BQU07QUFBQSxZQUNOLFNBQVM7QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxVQUNiO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFlBQVk7QUFBQSxRQUNaLGVBQWU7QUFBQSxRQUNmLGVBQWU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUNydEJPLE1BQU0sWUFBTixNQUFnQjtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsSUFDVCxRQUFpQztBQUFBLElBQ2pDLFlBQXFDO0FBQUEsSUFFckMsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLElBRVAsYUFBcUI7QUFBQSxJQUNyQixjQUFjO0FBQUE7QUFBQSxJQUNkLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUViLGdCQUFnQjtBQUFBO0FBQUEsSUFDaEIsYUFBYTtBQUFBO0FBQUEsSUFDYixpQkFBaUI7QUFBQTtBQUFBLElBQ2pCLE9BQTRCO0FBQUEsSUFFNUIsYUFBeUI7QUFBQSxNQUMvQixJQUFJO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxTQUFTO0FBQUEsSUFDWDtBQUFBLElBRWlCLFFBQW9CLENBQUM7QUFBQSxJQUNyQixTQUF1QixDQUFDO0FBQUEsSUFDakMsY0FBK0M7QUFBQSxJQUV2RCxZQUFZLFFBQTJCO0FBQ3JDLFdBQUssU0FBUztBQUNkLFlBQU0sTUFBTSxPQUFPLFdBQVcsSUFBSTtBQUNsQyxVQUFJLENBQUMsS0FBSztBQUNSLGNBQU0sSUFBSSxNQUFNLHdDQUF3QztBQUFBLE1BQzFEO0FBQ0EsV0FBSyxNQUFNO0FBRVgsV0FBSyxXQUFXO0FBQ2hCLFdBQUssVUFBVTtBQUNmLFdBQUssT0FBTztBQUFBLElBQ2Q7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFlBQU0sS0FBSyxJQUFJLE1BQU07QUFDckIsU0FBRyxNQUFNO0FBQ1QsU0FBRyxTQUFTLE1BQU07QUFDaEIsYUFBSyxRQUFRO0FBQUEsTUFDZjtBQUVBLFlBQU0sU0FBUyxJQUFJLE1BQU07QUFDekIsYUFBTyxNQUFNO0FBQ2IsYUFBTyxTQUFTLE1BQU07QUFDcEIsYUFBSyxZQUFZO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUFrQjtBQUN4QixXQUFLLE1BQU0sU0FBUztBQUNwQixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixhQUFLLE1BQU0sS0FBSztBQUFBLFVBQ2QsR0FBRyxLQUFLLE9BQU87QUFBQSxVQUNmLEdBQUcsS0FBSyxPQUFPO0FBQUEsVUFDZixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUM1QixJQUFJLFFBQVMsS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM3QixHQUFHLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUN2QixPQUFPLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM5QixPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFFBQ25DLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8sZUFBZSxJQUFrQztBQUN0RCxXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRU8sUUFBUSxNQUFpQztBQUM5QyxXQUFLLE9BQU87QUFBQSxJQUNkO0FBQUEsSUFFTyxjQUFjLE1BQXdCO0FBQzNDLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFTyxjQUFjLE1BQWMsWUFBWSxPQUFhO0FBQzFELFdBQUssYUFBYTtBQUVsQixZQUFNLFVBQVUsQ0FBQyxLQUFLLEtBQUssSUFBSSxPQUFPLElBQUksRUFBRTtBQUM1QyxVQUFJLFdBQVc7QUFDYixhQUFLLGNBQWM7QUFDbkIsYUFBSyxjQUFjO0FBQ25CLGFBQUssYUFBYTtBQUNsQjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLFFBQVEsVUFBVSxLQUFLO0FBQzNCLGFBQU8sUUFBUSxLQUFLLEdBQUksVUFBUyxLQUFLLEtBQUs7QUFDM0MsYUFBTyxRQUFRLENBQUMsS0FBSyxHQUFJLFVBQVMsS0FBSyxLQUFLO0FBQzVDLFdBQUssZUFBZTtBQUNwQixXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFTyxpQkFBaUIsU0FBa0IsU0FBd0I7QUFDaEUsV0FBSyxhQUFhO0FBQ2xCLFlBQU0sVUFBVSxXQUFXLEtBQUssV0FBVztBQUMzQyxZQUFNLFVBQVUsV0FBVyxLQUFLLFdBQVcsS0FBSyxLQUFLLFdBQVcsU0FBUztBQUN6RSxZQUFNLFFBQVE7QUFDZCxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFNLElBQUssS0FBSyxLQUFLLElBQUksSUFBSyxRQUFRLEtBQUssT0FBTyxJQUFJO0FBQ3RELGNBQU0sTUFBTSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ2pDLGFBQUssT0FBTyxLQUFLO0FBQUEsVUFDZixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUk7QUFBQSxVQUNsQixJQUFJLEtBQUssSUFBSSxDQUFDLElBQUk7QUFBQSxVQUNsQixNQUFNO0FBQUEsVUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQyxPQUFPLElBQUksTUFBTSxJQUFJLFlBQVk7QUFBQSxVQUNqQyxNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxRQUM5QixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLHdCQUE4QjtBQUNuQyxXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFTyxrQkFBa0IsU0FBaUIsU0FBMEI7QUFDbEUsVUFBSSxLQUFLLFNBQVMsYUFBYSxDQUFDLEtBQUssWUFBYSxRQUFPO0FBQ3pELFlBQU0sRUFBRSxJQUFJLElBQUksT0FBTyxJQUFJLEtBQUs7QUFDaEMsWUFBTSxLQUFLLFVBQVU7QUFDckIsWUFBTSxLQUFLLFVBQVU7QUFDckIsWUFBTSxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDOUIsVUFBSSxPQUFPLFNBQVMsS0FBTSxRQUFPO0FBR2pDLFlBQU0sU0FBUyxTQUFTO0FBQ3hCLFlBQU0sVUFBVSxTQUFTO0FBQ3pCLGlCQUFXLFVBQVUsWUFBWTtBQUMvQixjQUFNLElBQUksT0FBTyxNQUFNLEVBQUUsa0JBQWtCLEtBQUs7QUFDaEQsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLENBQUMsSUFBSTtBQUM5QixjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQzlCLFlBQUksS0FBSyxNQUFNLFVBQVUsSUFBSSxVQUFVLEVBQUUsS0FBSyxVQUFVLE1BQU07QUFDNUQsZUFBSyxZQUFZLE1BQU07QUFDdkIsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUdBLFlBQU0sTUFBTSxXQUFXLFFBQVEsS0FBSyxVQUFVO0FBQzlDLFlBQU0sV0FBVyxZQUFZLE1BQU0sS0FBSyxXQUFXLE1BQU07QUFDekQsV0FBSyxZQUFZLFFBQVE7QUFDekIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDbkQsV0FBSyxRQUFRLE9BQU87QUFDcEIsV0FBSyxTQUFTLE9BQU87QUFDckIsV0FBSyxPQUFPLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLEdBQUcsQ0FBQztBQUNqRSxXQUFLLE9BQU8sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSyxTQUFTLEtBQUssR0FBRyxDQUFDO0FBQ25FLFdBQUssT0FBTyxNQUFNLFFBQVEsR0FBRyxLQUFLLEtBQUs7QUFDdkMsV0FBSyxPQUFPLE1BQU0sU0FBUyxHQUFHLEtBQUssTUFBTTtBQUFBLElBQzNDO0FBQUEsSUFFTyxLQUFLLElBQWtCO0FBQzVCLFlBQU0sWUFBWSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksQ0FBQyxHQUFHLElBQUk7QUFDaEQsV0FBSyxRQUFRO0FBRWIsVUFBSSxLQUFLLFNBQVMsU0FBUztBQUV6QixhQUFLLGVBQWUsWUFBWTtBQUFBLE1BQ2xDLE9BQU87QUFFTCxjQUFNLFlBQVk7QUFDbEIsY0FBTSxVQUFVO0FBQ2hCLGNBQU0sT0FBTyxLQUFLLGNBQWMsS0FBSztBQUNyQyxhQUFLLGVBQWUsT0FBTyxZQUFZLEtBQUssYUFBYSxXQUFXO0FBQ3BFLGFBQUssZUFBZSxLQUFLLGFBQWE7QUFBQSxNQUN4QztBQUVBLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLFlBQVksR0FBRztBQUNyRSxXQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxhQUFhLFlBQVksR0FBRztBQUMvRCxXQUFLLGlCQUFpQixLQUFLLElBQUksR0FBRyxLQUFLLGlCQUFpQixZQUFZLENBQUc7QUFFdkUsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxZQUFJLEVBQUUsSUFBSSxNQUFPLEdBQUUsSUFBSTtBQUN2QixZQUFJLEVBQUUsSUFBSSxNQUFPLEdBQUUsSUFBSTtBQUN2QixZQUFJLEVBQUUsSUFBSSxLQUFNLEdBQUUsSUFBSTtBQUFBLE1BQ3hCO0FBRUEsZUFBUyxJQUFJLEtBQUssT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEQsY0FBTSxJQUFJLEtBQUssT0FBTyxDQUFDO0FBQ3ZCLFVBQUUsUUFBUTtBQUNWLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNO0FBQ1IsVUFBRSxNQUFNO0FBQ1IsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGVBQUssT0FBTyxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFNBQWU7QUFDcEIsWUFBTSxNQUFNLEtBQUs7QUFDakIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxNQUFNLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFFNUIsV0FBSyxlQUFlLEdBQUc7QUFDdkIsV0FBSyxjQUFjLEdBQUc7QUFFdEIsVUFBSSxLQUFLLFNBQVMsU0FBUztBQUN6QixjQUFNLEtBQUssS0FBSyxRQUFRO0FBQ3hCLGNBQU0sS0FBSyxLQUFLLFNBQVM7QUFDekIsY0FBTSxJQUFJLEtBQUssSUFBSSxLQUFLLFFBQVEsTUFBTSxLQUFLLFNBQVMsTUFBTSxHQUFHO0FBQzdELGFBQUssV0FBVyxLQUFLLElBQUksSUFBSSxHQUFHLElBQUk7QUFBQSxNQUN0QyxPQUFPO0FBQ0wsY0FBTSxFQUFFLElBQUksSUFBSSxRQUFRLFdBQVcsUUFBUSxJQUFJLEtBQUs7QUFDcEQsWUFBSSxTQUFTLElBQUk7QUFDZixlQUFLLGdCQUFnQixLQUFLLElBQUksSUFBSSxRQUFRLFdBQVcsT0FBTztBQUM1RCxlQUFLLFdBQVcsS0FBSyxJQUFJLElBQUksUUFBUSxLQUFLO0FBQzFDLGVBQUssc0JBQXNCLEtBQUssSUFBSSxLQUFLLFNBQVMsS0FBSyxJQUFJLElBQUksU0FBUyxJQUFJLEdBQUcsU0FBUyxJQUFJO0FBQUEsUUFDOUY7QUFBQSxNQUNGO0FBRUEsV0FBSyxXQUFXLEdBQUc7QUFDbkIsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsZUFBZSxLQUFxQztBQUMxRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEdBQUcsR0FBRyxLQUFLLE9BQU8sS0FBSyxNQUFNO0FBRTFDLFVBQUksS0FBSyxTQUFTLEtBQUssTUFBTSxZQUFZLEtBQUssTUFBTSxlQUFlLEdBQUc7QUFDcEUsY0FBTSxXQUFXLEtBQUssTUFBTSxlQUFlLEtBQUssTUFBTTtBQUN0RCxjQUFNLFlBQVksS0FBSyxRQUFRLEtBQUs7QUFDcEMsWUFBSSxLQUFLLEtBQUs7QUFDZCxZQUFJLEtBQUssS0FBSztBQUNkLFlBQUksS0FBSztBQUNULFlBQUksS0FBSztBQUNULFlBQUksWUFBWSxVQUFVO0FBQ3hCLGVBQUssS0FBSyxRQUFRO0FBQ2xCLGdCQUFNLEtBQUssU0FBUyxNQUFNO0FBQUEsUUFDNUIsT0FBTztBQUNMLGVBQUssS0FBSyxTQUFTO0FBQ25CLGdCQUFNLEtBQUssUUFBUSxNQUFNO0FBQUEsUUFDM0I7QUFDQSxZQUFJLGNBQWM7QUFDbEIsWUFBSSxVQUFVLEtBQUssT0FBTyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3hDLFlBQUksY0FBYztBQUFBLE1BQ3BCO0FBR0EsWUFBTSxPQUFPLE9BQU8sS0FBSyxVQUFVO0FBQ25DLFlBQU0sT0FBTyxJQUFJO0FBQUEsUUFDZixLQUFLLFNBQVMsVUFBVSxLQUFLLFFBQVEsTUFBTSxLQUFLLFdBQVc7QUFBQSxRQUMzRCxLQUFLLFNBQVMsVUFBVSxLQUFLLFNBQVMsT0FBTyxLQUFLLFdBQVc7QUFBQSxRQUM3RDtBQUFBLFFBQ0EsS0FBSyxRQUFRO0FBQUEsUUFDYixLQUFLLFNBQVM7QUFBQSxRQUNkLEtBQUssSUFBSSxLQUFLLE9BQU8sS0FBSyxNQUFNLElBQUk7QUFBQSxNQUN0QztBQUNBLFdBQUssYUFBYSxHQUFHLEtBQUssTUFBTTtBQUNoQyxXQUFLLGFBQWEsR0FBRyx1QkFBdUI7QUFDNUMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsS0FBSyxPQUFPLEtBQUssTUFBTTtBQUFBLElBQzVDO0FBQUEsSUFFUSxnQkFDTixLQUNBLElBQ0EsSUFDQSxRQUNBLFdBQ0EsU0FDTTtBQUNOLFVBQUksYUFBYSxLQUFLLFNBQVMsSUFBSztBQUNwQyxZQUFNLE9BQU8sT0FBTyxLQUFLLFVBQVU7QUFDbkMsVUFBSSxLQUFLO0FBQ1QsWUFBTSxPQUFPLElBQUkscUJBQXFCLEtBQUssU0FBUyxLQUFLLElBQUksWUFBWSxJQUFJLE9BQU87QUFDcEYsV0FBSyxhQUFhLEdBQUcsS0FBSyxhQUFhLE9BQU8sOEJBQThCLEtBQUssTUFBTTtBQUN2RixXQUFLLGFBQWEsTUFBTSwyQkFBMkI7QUFDbkQsV0FBSyxhQUFhLEdBQUcsa0JBQWtCO0FBQ3ZDLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sS0FBSyxTQUFTLEtBQUssS0FBSyxTQUFTLElBQUk7QUFDaEQsVUFBSSxPQUFPLFlBQVksSUFBSSxVQUFVLEtBQUssSUFBSSxLQUFLLEtBQUssU0FBUyxJQUFJLENBQUM7QUFDdEUsVUFBSSxPQUFPLFlBQVksSUFBSSxVQUFVLEtBQUssSUFBSSxLQUFLLEtBQUssU0FBUyxJQUFJLENBQUM7QUFDdEUsVUFBSSxPQUFPLEtBQUssU0FBUyxLQUFLLEtBQUssU0FBUyxJQUFJO0FBQ2hELFVBQUksVUFBVTtBQUNkLFVBQUksS0FBSztBQUNULFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLFdBQ04sS0FDQSxJQUNBLElBQ0EsUUFDQSxTQUNNO0FBQ04sWUFBTSxZQUFZLE9BQU8sS0FBSyxVQUFVO0FBQ3hDLFlBQU0sVUFBVSxLQUFLLGlCQUFpQixJQUFJLEtBQUssSUFBSSxLQUFLLE9BQU8sRUFBRSxJQUFJLE1BQU0sS0FBSyxpQkFBaUI7QUFDakcsWUFBTSxTQUFTLEtBQUs7QUFFcEIsVUFBSSxLQUFLO0FBR1QsWUFBTSxPQUFPLElBQUkscUJBQXFCLFFBQVEsSUFBSSxTQUFTLE1BQU0sUUFBUSxJQUFJLFNBQVMsSUFBSTtBQUMxRixXQUFLLGFBQWEsR0FBRyxLQUFLLGFBQWEsT0FBTyw4QkFBOEIsVUFBVSxNQUFNO0FBQzVGLFdBQUssYUFBYSxHQUFHLGtCQUFrQjtBQUN2QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLFFBQVEsSUFBSSxTQUFTLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNqRCxVQUFJLEtBQUs7QUFHVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxRQUFRLElBQUksU0FBUyxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDakQsVUFBSSxPQUFPO0FBR1gsVUFBSSxLQUFLO0FBQ1QsVUFBSSxVQUFVLFFBQVEsRUFBRTtBQUN4QixVQUFJLE9BQU8sS0FBSyxXQUFXO0FBRTNCLFVBQUksS0FBSyxhQUFhLEtBQUssVUFBVSxZQUFZLEtBQUssVUFBVSxlQUFlLEdBQUc7QUFDaEYsWUFBSSxVQUFVLEtBQUssV0FBVyxDQUFDLFFBQVEsQ0FBQyxRQUFRLFNBQVMsR0FBRyxTQUFTLENBQUM7QUFBQSxNQUN4RSxPQUFPO0FBRUwsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxHQUFHLEdBQUcsUUFBUSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3BDLFlBQUksS0FBSztBQUNULFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUdBLFlBQU0sU0FBUyxTQUFTO0FBQ3hCLFlBQU0sUUFBUSxTQUFTO0FBRXZCLGlCQUFXLFVBQVUsWUFBWTtBQUMvQixjQUFNLE1BQU0sT0FBTyxNQUFNO0FBQ3pCLGNBQU0sYUFBYSxDQUFDLFdBQVcsV0FBVyxLQUFLO0FBQy9DLGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxlQUFlLElBQUk7QUFDM0MsY0FBTSxLQUFLLEtBQUssSUFBSSxJQUFJLGVBQWUsSUFBSTtBQUUzQyxZQUFJLEtBQUs7QUFDVCxZQUFJLFVBQVUsSUFBSSxFQUFFO0FBR3BCLGNBQU0sWUFBWSxJQUFJLHFCQUFxQixDQUFDLFFBQVEsTUFBTSxDQUFDLFFBQVEsTUFBTSxRQUFRLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFDakcsa0JBQVUsYUFBYSxHQUFHLFNBQVM7QUFDbkMsa0JBQVUsYUFBYSxNQUFNLElBQUksS0FBSztBQUN0QyxrQkFBVSxhQUFhLE1BQU0sYUFBYSxJQUFJLFFBQVEsd0JBQXdCO0FBQzlFLGtCQUFVLGFBQWEsR0FBRyx3QkFBd0I7QUFFbEQsWUFBSSxjQUFjLGFBQWEsT0FBTztBQUN0QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLEdBQUcsR0FBRyxPQUFPLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbkMsWUFBSSxLQUFLO0FBR1QsWUFBSSxjQUFjLGFBQWEsT0FBTztBQUN0QyxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxHQUFHLEdBQUcsUUFBUSxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDMUMsWUFBSSxPQUFPLENBQUMsUUFBUSxNQUFNLENBQUM7QUFDM0IsWUFBSSxPQUFPLENBQUMsUUFBUSxNQUFNLENBQUM7QUFDM0IsWUFBSSxPQUFPLFFBQVEsTUFBTSxDQUFDO0FBQzFCLFlBQUksT0FBTyxRQUFRLE1BQU0sQ0FBQztBQUMxQixZQUFJLE9BQU8sR0FBRyxDQUFDLFFBQVEsSUFBSTtBQUMzQixZQUFJLE9BQU8sR0FBRyxDQUFDLFFBQVEsSUFBSTtBQUMzQixZQUFJLE9BQU8sR0FBRyxRQUFRLElBQUk7QUFDMUIsWUFBSSxPQUFPLEdBQUcsUUFBUSxJQUFJO0FBQzFCLFlBQUksT0FBTztBQUdYLFlBQUksY0FBYyxhQUFhLE9BQU87QUFDdEMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksUUFBUSxDQUFDLFFBQVEsS0FBSyxDQUFDLFFBQVEsTUFBTSxRQUFRLE1BQU0sUUFBUSxNQUFNLENBQUMsS0FBSyxLQUFLLEdBQUcsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNqRyxZQUFJLEtBQUs7QUFHVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxjQUFjLGFBQWMsS0FBSyxhQUFhLE1BQU0sWUFBWSxJQUFJLFFBQVM7QUFDakYsWUFBSSxZQUFZLGFBQWEsTUFBTTtBQUNuQyxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksR0FBRyxHQUFHLFFBQVEsS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3pDLFlBQUksT0FBTztBQUVYLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxZQUFNLE9BQU8sU0FBUztBQUN0QixZQUFNLFVBQVUsSUFBSSxxQkFBcUIsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFDNUQsY0FBUSxhQUFhLEdBQUcsS0FBSyxhQUFhLE1BQU0sWUFBWSxVQUFVLEtBQUs7QUFDM0UsY0FBUSxhQUFhLEdBQUcsdUJBQXVCO0FBQy9DLFVBQUksY0FBYyxPQUFPLEtBQUssSUFBSSxLQUFLLE9BQU8sR0FBRyxJQUFJO0FBQ3JELFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksR0FBRyxHQUFHLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNsQyxVQUFJLEtBQUs7QUFFVCxVQUFJLFFBQVE7QUFHWixVQUFJLENBQUMsU0FBUztBQUNaLGNBQU0sU0FBUyxLQUFLLFNBQVM7QUFDN0IsY0FBTSxRQUFRLFVBQVUsUUFBUSxLQUFLLGdCQUFnQjtBQUVyRCxZQUFJLGNBQWMsS0FBSyxhQUFhLE9BQU8sWUFBWSxVQUFVO0FBQ2pFLFlBQUksWUFBWSxJQUFJLEtBQUssYUFBYTtBQUN0QyxZQUFJLGNBQWMsS0FBSyxhQUFhLE9BQU8sWUFBWSxVQUFVO0FBQ2pFLFlBQUksYUFBYSxLQUFLLEtBQUssYUFBYTtBQUN4QyxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksUUFBUSxRQUFRLE9BQU8sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM3QyxZQUFJLE9BQU87QUFDWCxZQUFJLGFBQWE7QUFHakIsY0FBTSxPQUFPLEtBQUssU0FBUztBQUMzQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLFFBQVEsT0FBTyxDQUFDO0FBQzNCLFlBQUksT0FBTyxTQUFTLEdBQUcsT0FBTyxDQUFDO0FBQy9CLFlBQUksT0FBTyxTQUFTLEdBQUcsT0FBTyxDQUFDO0FBQy9CLFlBQUksVUFBVTtBQUNkLFlBQUksS0FBSztBQUFBLE1BQ1g7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxzQkFDTixLQUNBLElBQ0EsSUFDQSxPQUNNO0FBQ04sWUFBTSxPQUFPLE9BQU8sS0FBSyxVQUFVO0FBQ25DLFlBQU0sUUFBUSxRQUFRO0FBQ3RCLFlBQU0sTUFBTSxJQUFJLEtBQUssZ0JBQWdCLElBQUksS0FBSyxhQUFhO0FBRTNELFVBQUksS0FBSztBQUVULFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssT0FBTyxFQUFFO0FBQ3pCLFVBQUksT0FBTyxLQUFLLE9BQU8sRUFBRTtBQUN6QixVQUFJLE9BQU87QUFHWCxZQUFNLGNBQ0osS0FBSyxpQkFBaUIsT0FDbEIsWUFDQSxLQUFLLGFBQWEsT0FDaEIsWUFDQSxLQUFLO0FBRWIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWM7QUFDbEIsVUFBSSxhQUFhO0FBQ2pCLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQy9CLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQzNCLGNBQU0sTUFBTSxLQUFLLElBQUksSUFBSSxLQUFLLEVBQUU7QUFDaEMsY0FBTSxRQUFRLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssT0FBTztBQUM1RCxjQUFNLFNBQ0osS0FBSyxpQkFBaUIsT0FDakIsS0FBSyxJQUFJLElBQUksS0FBSyxLQUFLLE9BQU8sRUFBRSxJQUFJLElBQUksS0FBSyxpQkFDOUM7QUFDTixjQUFNLElBQUksTUFBTSxLQUFLLElBQUksS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLFFBQVEsR0FBRyxLQUFLLE1BQU0sUUFBUSxVQUFVO0FBQ3pGLFlBQUksTUFBTSxFQUFHLEtBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxZQUN2QixLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsTUFDdEI7QUFDQSxVQUFJLE9BQU87QUFDWCxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxjQUFjLEtBQXFDO0FBQ3pELFVBQUksS0FBSztBQUNULGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGNBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssT0FBTyxNQUFNLEVBQUUsS0FBSztBQUM5RCxZQUFJLFlBQVksdUJBQXVCLEVBQUUsUUFBUSxLQUFLO0FBQ3RELFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxFQUFFLElBQUksS0FBSyxPQUFPLEVBQUUsSUFBSSxLQUFLLFFBQVEsRUFBRSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDaEUsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUNBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLFdBQVcsS0FBcUM7QUFDdEQsVUFBSSxLQUFLLE9BQU8sV0FBVyxFQUFHO0FBQzlCLFVBQUksS0FBSztBQUNULGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sSUFBSSxJQUFJLEVBQUUsT0FBTyxFQUFFO0FBQ3pCLFlBQUksWUFBWSxFQUFFO0FBQ2xCLFlBQUksY0FBYztBQUNsQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLE9BQU8sR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzVDLFlBQUksS0FBSztBQUFBLE1BQ1g7QUFDQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsRUFDRjs7O0FDaGlCQSxNQUFNLGVBQThCO0FBQUEsSUFDbEMsZUFBZTtBQUFBLElBQ2YsV0FBVztBQUFBLElBQ1gsWUFBWTtBQUFBLElBQ1osbUJBQW1CLENBQUM7QUFBQSxJQUNwQixrQkFBa0I7QUFBQSxFQUNwQjtBQUVBLE1BQU0sa0JBQU4sTUFBc0I7QUFBQSxJQUNIO0FBQUEsSUFDQTtBQUFBLElBRVQsU0FBcUI7QUFBQSxJQUNyQixTQUFTO0FBQUEsSUFDVCxRQUFRO0FBQUEsSUFDUixnQkFBZ0I7QUFBQSxJQUNoQixrQkFBa0I7QUFBQSxJQUNsQixxQkFBZ0MsQ0FBQztBQUFBLElBRWpDLGVBQWU7QUFBQSxJQUNmLGFBQXFCO0FBQUEsSUFDckIsaUJBQWlCLG9CQUFJLElBQVk7QUFBQSxJQUNqQyxtQkFBbUI7QUFBQSxJQUNuQixtQkFBa0M7QUFBQSxJQUNsQyxhQUFtQztBQUFBLElBQ25DLG1CQUFtQjtBQUFBLElBRW5CLGVBQWU7QUFBQSxJQUNmLFdBQTBCLGdCQUFnQixZQUFZO0FBQUEsSUFDdEQsc0JBQTJDO0FBQUE7QUFBQSxJQUdsQyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLG9CQUFvQixTQUFTLGVBQWUscUJBQXFCO0FBQUEsSUFDakUsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3RELGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUNoRCxlQUFlLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDcEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBRTVDLGdCQUFnQixTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ3JELGVBQWUsU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNuRCxnQkFBZ0IsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQ3pELGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDMUQsZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDdEQsa0JBQWtCLFNBQVMsZUFBZSx5QkFBeUI7QUFBQSxJQUVuRSxpQkFBaUIsU0FBUyxlQUFlLHFCQUFxQjtBQUFBLElBQzlELG9CQUFvQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFDL0QsY0FBYyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2xELG9CQUFvQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFDL0Qsb0JBQW9CLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUMvRCxtQkFBbUIsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzdELGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUFBLElBRXRELGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDMUQsaUJBQWlCLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDeEQsa0JBQWtCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUMxRCxrQkFBa0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQzFELGlCQUFpQixTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3hELGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFFMUQsa0JBQWtCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUMxRCxvQkFBb0IsU0FBUyxlQUFlLG1CQUFtQjtBQUFBLElBQy9ELGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFFekQsbUJBQW1CLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUM1RCxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsY0FBYyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2xELFlBQVksU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM5QyxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDbEQsY0FBYyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2xELG1CQUFtQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFDN0QsZUFBZSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ3BELGVBQWUsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQ3hELFlBQVksU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUVsRSxjQUFjO0FBQ1osWUFBTSxXQUFXLFNBQVMsZUFBZSxZQUFZO0FBQ3JELFdBQUssU0FBUyxJQUFJLFVBQVUsUUFBUTtBQUNwQyxXQUFLLFFBQVEsSUFBSSxTQUFTO0FBRTFCLFdBQUssT0FBTyxlQUFlLENBQUMsU0FBUztBQUNuQyxhQUFLLE1BQU0sdUJBQXVCO0FBQ2xDLGFBQUssY0FBYyxJQUFJO0FBQUEsTUFDekIsQ0FBQztBQUVELFdBQUssV0FBVyxRQUFRO0FBQ3hCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssS0FBSyxnQkFBZ0I7QUFFMUIsV0FBSyxnQkFBZ0IsWUFBWSxJQUFJO0FBQ3JDLFdBQUssS0FBSyxLQUFLLGFBQWE7QUFBQSxJQUM5QjtBQUFBLElBRUEsTUFBYyxrQkFBaUM7QUFDN0MsWUFBTSxNQUFNLE1BQU0sVUFBa0MsMEJBQTBCLFlBQVk7QUFDMUYsWUFBTSxZQUNKLE9BQU8sT0FBTyxJQUFJLHNCQUFzQixZQUFZLElBQUksc0JBQXNCLE9BQzFFLElBQUksb0JBQ0osQ0FBQztBQUNQLFdBQUssV0FBVztBQUFBLFFBQ2QsZUFBZTtBQUFBLFFBQ2YsV0FBVyxPQUFPLFNBQVMsS0FBSyxTQUFTLElBQUksT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUFBLFFBQ3JFLFlBQVksT0FBTyxTQUFTLEtBQUssVUFBVSxJQUFJLE9BQU8sSUFBSSxVQUFVLElBQUk7QUFBQSxRQUN4RSxtQkFBbUIsRUFBRSxHQUFHLFVBQVU7QUFBQSxRQUNsQyxrQkFDRSxPQUFPLFNBQVMsS0FBSyxnQkFBZ0IsS0FDckMsT0FBTyxJQUFJLGdCQUFnQixLQUFLLEtBQ2hDLE9BQU8sSUFBSSxnQkFBZ0IsSUFBSSxTQUFTLFNBQ3BDLE9BQU8sSUFBSSxnQkFBZ0IsSUFDM0I7QUFBQSxNQUNSO0FBRUEsV0FBSyxlQUFlLEtBQUssU0FBUztBQUNsQyxZQUFNLGlCQUFpQixPQUFPLEtBQUssS0FBSyxTQUFTLGlCQUFpQixFQUFFO0FBQ3BFLFVBQUksaUJBQWlCLEdBQUc7QUFDdEIsYUFBSyxrQkFBa0IsY0FBYyxHQUFHLGNBQWMsK0NBQTRDLEtBQUssU0FBUyxVQUFVO0FBQUEsTUFDNUg7QUFFQSxXQUFLLHNCQUFzQjtBQUFBLFFBQ3pCLE9BQU87QUFBQSxVQUNMLHdCQUF3QjtBQUFBLFlBQ3RCLEdBQUcsS0FBSztBQUFBLFlBQ1IsWUFBWSxLQUFLO0FBQUEsWUFDakIsV0FBVyxLQUFLLElBQUksS0FBSyxTQUFTLFdBQVcsS0FBSyxZQUFZO0FBQUEsWUFDOUQsa0JBQWtCLEtBQUs7QUFBQSxVQUN6QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLEVBQUUsWUFBWSxLQUFNO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQUEsSUFFUSxXQUFXLFVBQW1DO0FBQ3BELFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssU0FBUyxDQUFDO0FBRTdELFdBQUssYUFBYSxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDdkQsWUFBSSxFQUFFLFdBQVcsS0FBSyxjQUFjO0FBQ2xDLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsTUFDRixDQUFDO0FBRUQsZUFBUyxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDOUMsYUFBSyxPQUFPLGtCQUFrQixFQUFFLFNBQVMsRUFBRSxPQUFPO0FBQUEsTUFDcEQsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssZUFBZTtBQUFBLE1BQ3RCLENBQUM7QUFFRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLFFBQVEsU0FBUztBQUFBLE1BQ3hCLENBQUM7QUFFRCxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLFFBQVEsUUFBUTtBQUFBLE1BQ3ZCLENBQUM7QUFFRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLFFBQVEsUUFBUTtBQUFBLE1BQ3ZCLENBQUM7QUFFRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLGFBQWEsQ0FBQztBQUV0RSxXQUFLLGFBQWEsaUJBQWlCLFNBQVMsTUFBTTtBQUNoRCxhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLGVBQWU7QUFDcEIsY0FBTSxNQUFNLFdBQVcsUUFBUSxLQUFLLFVBQVU7QUFDOUMsY0FBTSxXQUFXLFlBQVksTUFBTSxLQUFLLFdBQVcsTUFBTTtBQUN6RCxhQUFLLGNBQWMsUUFBUTtBQUFBLE1BQzdCLENBQUM7QUFFRCxXQUFLLFVBQVUsaUJBQWlCLFNBQVMsTUFBTTtBQUM3QyxhQUFLLE1BQU0sV0FBVztBQUN0QixhQUFLLGVBQWU7QUFDcEIsY0FBTSxXQUFXLEtBQUssZUFBZSxLQUFLLFNBQVM7QUFDbkQsYUFBSyxZQUFZLE9BQU87QUFBQSxNQUMxQixDQUFDO0FBRUQsYUFBTyxpQkFBaUIsVUFBVSxNQUFNO0FBQ3RDLGFBQUssT0FBTyxPQUFPO0FBQ25CLGFBQUssbUJBQW1CO0FBQUEsTUFDMUIsQ0FBQztBQUVELGFBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLFlBQUksS0FBSyxXQUFXLFlBQVksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLE1BQU07QUFDbkUsWUFBRSxlQUFlO0FBQ2pCLGVBQUssU0FBUztBQUNkO0FBQUEsUUFDRjtBQUNBLFlBQUksS0FBSyxXQUFXLFVBQVc7QUFFL0IsWUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNsQyxlQUFLLE1BQU0sV0FBVztBQUN0QixlQUFLLGVBQWU7QUFDcEI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxLQUFLLGtCQUFrQjtBQUN6QixjQUFJLEVBQUUsUUFBUSxTQUFVLE1BQUssZUFBZTtBQUM1QztBQUFBLFFBQ0Y7QUFDQSxZQUFJLEVBQUUsUUFBUSxJQUFLLE1BQUssY0FBYyxZQUFZO0FBQUEsaUJBQ3pDLEVBQUUsUUFBUSxJQUFLLE1BQUssY0FBYyxlQUFlO0FBQUEsaUJBQ2pELEVBQUUsUUFBUSxJQUFLLE1BQUssY0FBYyxlQUFlO0FBQUEsaUJBQ2pELEVBQUUsUUFBUSxjQUFjO0FBQy9CLGdCQUFNLE1BQU0sV0FBVyxRQUFRLEtBQUssVUFBVTtBQUM5QyxlQUFLLGNBQWMsWUFBWSxNQUFNLEtBQUssV0FBVyxNQUFNLENBQUM7QUFBQSxRQUM5RCxXQUFXLEVBQUUsUUFBUSxhQUFhO0FBQ2hDLGdCQUFNLE1BQU0sV0FBVyxRQUFRLEtBQUssVUFBVTtBQUM5QyxlQUFLLGNBQWMsWUFBWSxNQUFNLFdBQVcsU0FBUyxLQUFLLFdBQVcsTUFBTSxDQUFDO0FBQUEsUUFDbEY7QUFBQSxNQUNGLENBQUM7QUFFRCxhQUFPLGlCQUFpQixnQkFBZ0IsTUFBTTtBQUM1QyxhQUFLLHNCQUFzQjtBQUFBLE1BQzdCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxRQUFRLE1BQWtDO0FBQ2hELFdBQUssYUFBYTtBQUNsQixZQUFNLFlBQVksU0FBUztBQUMzQixXQUFLLGdCQUFnQixVQUFVLE9BQU8sVUFBVSxDQUFDLFNBQVM7QUFDMUQsV0FBSyxjQUFjLFVBQVUsT0FBTyxVQUFVLFNBQVM7QUFDdkQsV0FBSyxjQUFjLFVBQVUsT0FBTyxVQUFVLFNBQVM7QUFDdkQsV0FBSyxhQUFhLFVBQVUsT0FBTyxVQUFVLENBQUMsU0FBUztBQUN2RCxXQUFLLGNBQWMsZUFBZSxPQUFPLFNBQVM7QUFDbEQsV0FBSyxhQUFhLGVBQWUsT0FBTyxDQUFDLFNBQVM7QUFDbEQsV0FBSyxjQUFjLE1BQU0sYUFBYSxZQUFZLFlBQVk7QUFDOUQsVUFBSSxDQUFDLFdBQVc7QUFDZCxhQUFLLG9CQUFvQjtBQUFBLE1BQzNCO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sVUFBVSxTQUFTLEtBQUssWUFBWTtBQUMxQyxXQUFLLGdCQUFnQixZQUFZO0FBQ2pDLFlBQU0sVUFBVSxRQUFRLE1BQU0sT0FBTyxDQUFDLE1BQU0sS0FBSyxlQUFlLElBQUksRUFBRSxFQUFFLENBQUM7QUFDekUsVUFBSSxRQUFRLFdBQVcsR0FBRztBQUN4QixjQUFNLE9BQU8sU0FBUyxjQUFjLE1BQU07QUFDMUMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssY0FBYztBQUNuQixhQUFLLGdCQUFnQixZQUFZLElBQUk7QUFDckM7QUFBQSxNQUNGO0FBQ0EsY0FBUSxRQUFRLENBQUMsU0FBUztBQUN4QixjQUFNLE9BQU8sU0FBUyxjQUFjLE1BQU07QUFDMUMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssY0FBYyxVQUFLLEtBQUssVUFBVTtBQUN2QyxhQUFLLGdCQUFnQixZQUFZLElBQUk7QUFBQSxNQUN2QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFlBQU0sVUFBVSxPQUFPLGFBQWEsbUJBQW1CLEVBQUU7QUFDekQsV0FBSyxZQUFZLGNBQWMsVUFDM0IsZ0NBQ0E7QUFBQSxJQUNOO0FBQUEsSUFFUSxXQUFpQjtBQUN2QixVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFdBQUssTUFBTSx1QkFBdUI7QUFDbEMsV0FBSyxNQUFNLFdBQVc7QUFFdEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLFdBQUssVUFBVSxVQUFVLElBQUksUUFBUTtBQUNyQyxXQUFLLE9BQU8sUUFBUSxTQUFTO0FBRTdCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssWUFBWSxLQUFLLFNBQVMsb0JBQW9CLENBQUM7QUFDcEQsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZ0JBQWdCO0FBQ3JCLDRCQUFzQixNQUFNLEtBQUssbUJBQW1CLENBQUM7QUFBQSxJQUN2RDtBQUFBLElBRVEsWUFBWSxPQUFxQjtBQUN2QyxZQUFNLFdBQVksUUFBUSxTQUFTLFNBQVUsU0FBUyxVQUFVLFNBQVM7QUFDekUsV0FBSyxlQUFlO0FBQ3BCLFlBQU0sVUFBVSxTQUFTLE9BQU87QUFDaEMsV0FBSyxhQUFhLFFBQVE7QUFDMUIsV0FBSyxlQUFlLE1BQU07QUFDMUIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxtQkFBbUI7QUFFeEIsV0FBSyxPQUFPLGNBQWMsS0FBSyxZQUFZLEtBQUs7QUFDaEQsV0FBSyxlQUFlLEtBQUssVUFBVTtBQUNuQyxXQUFLLFFBQVEsU0FBUztBQUN0QixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxRQUFRO0FBQ2IsV0FBSztBQUFBLFFBQ0gsWUFBWSxRQUFRLEtBQUssZUFBZSxPQUFPLEtBQUssVUFBVSxFQUFFLElBQUk7QUFBQSxRQUNwRTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGdCQUFnQjtBQUNyQiw0QkFBc0IsTUFBTSxLQUFLLG1CQUFtQixDQUFDO0FBQUEsSUFDdkQ7QUFBQSxJQUVRLGNBQWMsTUFBb0I7QUFDeEMsVUFBSSxLQUFLLGVBQWUsUUFBUSxLQUFLLFdBQVcsVUFBVztBQUMzRCxXQUFLLGFBQWE7QUFDbEIsV0FBSyxlQUFlLE1BQU07QUFDMUIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxtQkFBbUI7QUFFeEIsV0FBSyxNQUFNLGNBQWMsT0FBTyxJQUFJLEVBQUUsS0FBSztBQUMzQyxXQUFLLE9BQU8sY0FBYyxNQUFNLEtBQUs7QUFDckMsV0FBSyxlQUFlLElBQUk7QUFDeEIsV0FBSyxRQUFRLFNBQVM7QUFDdEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUs7QUFBQSxRQUNILHNCQUFzQixPQUFPLElBQUksRUFBRSxJQUFJO0FBQUEsUUFDdkM7QUFBQSxNQUNGO0FBQ0EsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRVEsZUFBZSxNQUFvQjtBQUN6QyxZQUFNLE1BQU0sT0FBTyxJQUFJO0FBQ3ZCLFlBQU0sT0FBTyxTQUFTLGdCQUFnQjtBQUN0QyxXQUFLLFlBQVksZ0JBQWdCLElBQUksS0FBSztBQUMxQyxXQUFLLFlBQVksZUFBZSxJQUFJLE1BQU07QUFDMUMsV0FBSyxZQUFZLGlCQUFpQixJQUFJLFVBQVU7QUFFaEQsV0FBSyxrQkFBa0IsY0FBYyxJQUFJO0FBQ3pDLFdBQUssa0JBQWtCLGNBQWMsR0FBRyxJQUFJLElBQUk7QUFDaEQsV0FBSyxpQkFBaUIsY0FBYyxJQUFJO0FBQ3hDLFdBQUssY0FBYyxjQUFjLElBQUk7QUFBQSxJQUN2QztBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFdBQUssY0FBYyxZQUFZO0FBQy9CLGVBQVMsUUFBUSxDQUFDLElBQUksUUFBUTtBQUM1QixjQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsWUFBSSxPQUFPO0FBQ1gsY0FBTSxVQUFVLFdBQVcsS0FBSyxDQUFDLE1BQU0sUUFBUSxLQUFLLFNBQVMsa0JBQWtCLEdBQUcsR0FBRyxFQUFFLElBQUksQ0FBQyxFQUFFLENBQUMsQ0FBQztBQUNoRyxZQUFJLFlBQVksY0FBYyxRQUFRLEtBQUssZUFBZSxZQUFZLEVBQUUsR0FBRyxVQUFVLFVBQVUsRUFBRTtBQUNqRyxZQUFJLGNBQWMsSUFBSSxNQUFNLENBQUM7QUFDN0IsWUFBSSxRQUFRLEdBQUc7QUFDZixZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZUFBSyxNQUFNLHVCQUF1QjtBQUNsQyxlQUFLLE1BQU0sV0FBVztBQUN0QixlQUFLLFlBQVksR0FBRztBQUFBLFFBQ3RCLENBQUM7QUFDRCxhQUFLLGNBQWMsWUFBWSxHQUFHO0FBQUEsTUFDcEMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxXQUFLLGtCQUFrQixZQUFZO0FBQ25DLGlCQUFXLFFBQVEsQ0FBQyxRQUFRLE1BQU07QUFDaEMsY0FBTSxNQUFNLE9BQU8sTUFBTTtBQUN6QixjQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsWUFBSSxPQUFPO0FBQ1gsWUFBSSxPQUFPO0FBQ1gsWUFBSSxlQUFlLE9BQU8sV0FBVyxLQUFLLFVBQVU7QUFDcEQsWUFBSSxZQUFZLFdBQVcsV0FBVyxLQUFLLGFBQWEsWUFBWSxFQUFFO0FBQ3RFLFlBQUksTUFBTSxZQUFZLGVBQWUsSUFBSSxLQUFLO0FBQzlDLFlBQUksWUFBWSw0Q0FBNEMsSUFBSSxLQUFLLGtCQUFrQixJQUFJLFNBQVMsa0NBQWtDLElBQUksQ0FBQztBQUMzSSxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZUFBSyxNQUFNLHVCQUF1QjtBQUNsQyxlQUFLLGNBQWMsTUFBTTtBQUFBLFFBQzNCLENBQUM7QUFDRCxhQUFLLGtCQUFrQixZQUFZLEdBQUc7QUFBQSxNQUN4QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsMkJBQTJCO0FBQ2pDLFlBQU0sVUFBVSxTQUFTLEtBQUssWUFBWTtBQUMxQyxhQUFPLFFBQVEsTUFBTSxPQUFPLENBQUMsU0FBUyxLQUFLLGdCQUFnQixLQUFLLFVBQVU7QUFBQSxJQUM1RTtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFlBQU0sVUFBVSxTQUFTLEtBQUssWUFBWTtBQUMxQyxZQUFNLFdBQVcsS0FBSyx5QkFBeUI7QUFFL0MsV0FBSyxnQkFBZ0IsY0FBYyxRQUFRO0FBQzNDLFdBQUssZUFBZSxjQUFjLEdBQUcsUUFBUSxNQUFNLFNBQU0sUUFBUSxXQUFXO0FBQzVFLFdBQUssZ0JBQWdCLGNBQWMsUUFBUTtBQUMzQyxXQUFLLGdCQUFnQixZQUFZLG9CQUFvQixLQUFLLGVBQWUsSUFBSSxJQUFJLFNBQVMsTUFBTTtBQUVoRyxXQUFLLGVBQWUsWUFBWTtBQUNoQyxjQUFRLE1BQU0sUUFBUSxDQUFDLFNBQVM7QUFDOUIsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLGNBQU0sWUFBWSxLQUFLLGVBQWUsSUFBSSxLQUFLLEVBQUU7QUFDakQsWUFBSSxZQUFZLGVBQWUsWUFBWSxhQUFhLEVBQUU7QUFDMUQsWUFBSSxRQUFRLFNBQVMsS0FBSztBQUUxQixjQUFNLFdBQVcsU0FBUyxjQUFjLE1BQU07QUFDOUMsaUJBQVMsY0FBYyxLQUFLO0FBQzVCLFlBQUksWUFBWSxRQUFRO0FBRXhCLFlBQUksV0FBVztBQUNiLGdCQUFNLFVBQVUsU0FBUyxjQUFjLEtBQUs7QUFDNUMsa0JBQVEsWUFBWTtBQUNwQixrQkFBUSxZQUFZLDBDQUFxQyxLQUFLLFVBQVUsMENBQTBDLEtBQUssUUFBUTtBQUMvSCxjQUFJLFlBQVksT0FBTztBQUFBLFFBQ3pCO0FBRUEsWUFBSSxpQkFBaUIsU0FBUyxDQUFDLE9BQU8sS0FBSyxnQkFBZ0IsS0FBSyxJQUFJLEtBQUssRUFBRSxDQUFDO0FBQzVFLGFBQUssZUFBZSxZQUFZLEdBQUc7QUFBQSxNQUNyQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQWdCLFFBQWdCLE9BQTBCLElBQXNCO0FBQ3RGLFdBQUssTUFBTSx1QkFBdUI7QUFDbEMsWUFBTSxVQUFVLFNBQVMsS0FBSyxZQUFZO0FBQzFDLFlBQU0sT0FBTyxRQUFRLE1BQU0sS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLE1BQU07QUFDdEQsVUFBSSxDQUFDLEtBQU07QUFFWCxVQUFJLEtBQUssZUFBZSxJQUFJLEtBQUssRUFBRSxHQUFHO0FBQ3BDLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssWUFBWSxzQkFBc0IsS0FBSyxVQUFVLFdBQU0sS0FBSyxRQUFRLElBQUksVUFBVTtBQUN2RjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssZ0JBQWdCLEtBQUssWUFBWTtBQUN4QyxhQUFLLGVBQWUsSUFBSSxLQUFLLEVBQUU7QUFDL0IsYUFBSyxNQUFNLGtCQUFrQixLQUFLLGVBQWUsT0FBTyxDQUFDO0FBQ3pELGFBQUssT0FBTyxpQkFBaUIsR0FBRyxTQUFTLEdBQUcsT0FBTztBQUNuRCxrQkFBVSxVQUFVLEVBQUU7QUFFdEIsY0FBTSxXQUFXLEtBQUsseUJBQXlCLEVBQUU7QUFDakQsYUFBSyxlQUFlO0FBQ3BCLGFBQUssZUFBZTtBQUNwQixZQUFJLEtBQUssZUFBZSxRQUFRLFVBQVU7QUFDeEMsZUFBSztBQUFBLFlBQ0gsT0FBTyxRQUFRLFFBQVEsT0FBTyxLQUFLLFVBQVUsRUFBRSxJQUFJO0FBQUEsWUFDbkQ7QUFBQSxVQUNGO0FBQUEsUUFDRixPQUFPO0FBQ0wsZUFBSyxZQUFZLGdCQUFnQixLQUFLLFVBQVUsV0FBTSxLQUFLLFFBQVEsSUFBSSxVQUFVO0FBQUEsUUFDbkY7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLG9CQUFvQjtBQUN6QixhQUFLLE1BQU0scUJBQXFCO0FBQ2hDLGFBQUssT0FBTyxzQkFBc0I7QUFDbEMsY0FBTSxVQUFVLE9BQU8sZ0JBQWdCO0FBQ3ZDLGFBQUssTUFBTTtBQUNYLGNBQU0sVUFBVSxJQUFJLGdCQUFnQjtBQUNwQyxhQUFLLFlBQVksS0FBSyxjQUFjLE1BQU07QUFBQSxNQUM1QztBQUVBLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxZQUFNLFVBQVUsU0FBUyxLQUFLLFlBQVk7QUFDMUMsWUFBTSxVQUFVLFFBQVEsT0FBTyxLQUFLLFVBQVU7QUFDOUMsWUFBTSxVQUFVLENBQUMsS0FBSyxLQUFLLEtBQUssR0FBRztBQUVuQyxXQUFLLGdCQUFnQixZQUFZO0FBQ2pDLGNBQVEsUUFBUSxDQUFDLEtBQUssUUFBUTtBQUM1QixjQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZLGNBQWMsS0FBSyxxQkFBcUIsSUFBSSxLQUFLLGNBQWMsRUFBRTtBQUNqRixZQUFJLFlBQVksK0JBQStCLFFBQVEsR0FBRyxDQUFDLGdCQUFnQixJQUFJLElBQUk7QUFDbkYsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGVBQUssTUFBTSx1QkFBdUI7QUFDbEMsZUFBSyxNQUFNLFdBQVc7QUFDdEIsZUFBSyxtQkFBbUIsSUFBSTtBQUM1QixlQUFLLG9CQUFvQjtBQUN6QixlQUFLLGVBQWU7QUFDcEIsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QixDQUFDO0FBQ0QsYUFBSyxnQkFBZ0IsWUFBWSxHQUFHO0FBQUEsTUFDdEMsQ0FBQztBQUVELFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsWUFBTSxXQUFXLEtBQUsseUJBQXlCLEVBQUU7QUFDakQsWUFBTSxjQUFjLEtBQUssZUFBZSxPQUFPO0FBQy9DLFlBQU0sWUFBWSxLQUFLLHFCQUFxQjtBQUM1QyxXQUFLLGNBQWMsV0FBVyxFQUFFLGVBQWU7QUFDL0MsV0FBSyxjQUFjLFdBQVcsQ0FBQztBQUMvQixXQUFLLGNBQWMsY0FBYyxjQUM3QixpQkFBaUIsS0FBSyxlQUFlLElBQUksSUFBSSxRQUFRLGFBQ3JEO0FBRUosVUFBSSxDQUFDLGFBQWE7QUFDaEIsYUFBSyxrQkFBa0IsY0FBYyx3QkFBd0IsT0FBTyxLQUFLLFVBQVUsRUFBRSxTQUFTLG9CQUFvQixLQUFLLGVBQWUsSUFBSSxJQUFJLFFBQVE7QUFBQSxNQUN4SixXQUFXLENBQUMsV0FBVztBQUNyQixhQUFLLGtCQUFrQixjQUFjLEdBQUcsS0FBSyxlQUFlLElBQUksSUFBSSxRQUFRO0FBQUEsTUFDOUUsV0FBVyxLQUFLLGVBQWUsT0FBTyxVQUFVO0FBQzlDLGFBQUssa0JBQWtCLGNBQWMscUJBQXFCLEtBQUssZUFBZSxJQUFJLElBQUksUUFBUTtBQUFBLE1BQ2hHLE9BQU87QUFDTCxhQUFLLGtCQUFrQixjQUFjLDZCQUE2QixRQUFRLElBQUksUUFBUTtBQUFBLE1BQ3hGO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFBcUI7QUFDM0IsVUFBSSxDQUFDLEtBQUssb0JBQW9CLEtBQUssZUFBZSxTQUFTLEVBQUc7QUFDOUQsWUFBTSxVQUFVLFNBQVMsS0FBSyxZQUFZO0FBQzFDLFlBQU0sU0FBUyxRQUFRLE9BQU8sS0FBSyxVQUFVLEVBQUUsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEtBQUssZ0JBQWdCO0FBQ3pGLFVBQUksQ0FBQyxPQUFRO0FBRWIsWUFBTSxXQUFXLEtBQUsseUJBQXlCO0FBQy9DLFlBQU0sZ0JBQXlDLFNBQVMsSUFBSSxDQUFDLFVBQVU7QUFBQSxRQUNyRSxRQUFRLEtBQUs7QUFBQSxRQUNiLE1BQU0sS0FBSztBQUFBLFFBQ1gsWUFBWSxLQUFLO0FBQUEsUUFDakIsUUFBUSxLQUFLLGVBQWUsSUFBSSxLQUFLLEVBQUUsSUFBSSxXQUFXO0FBQUEsUUFDdEQsYUFBYSxLQUFLO0FBQUEsTUFDcEIsRUFBRTtBQUVGLFlBQU0sYUFBYSxjQUFjLE9BQU8sQ0FBQyxTQUFTLEtBQUssV0FBVyxRQUFRLEVBQUU7QUFDNUUsWUFBTSxnQkFBZ0IsU0FBUyxTQUFTLElBQUksYUFBYSxTQUFTLFNBQVM7QUFDM0UsWUFBTSxtQkFBbUIsS0FBSyxJQUFJLElBQUksS0FBSyxtQkFBbUIsQ0FBQztBQUMvRCxZQUFNLFdBQVcsS0FBSyxNQUFNLE9BQU8sYUFBYSxPQUFPLE9BQU8saUJBQWlCLGdCQUFnQjtBQUMvRixZQUFNLGlCQUFpQixLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxRQUFRLENBQUM7QUFFM0QsWUFBTSxRQUNKLGtCQUFrQixLQUFLLE1BQU0sa0JBQWtCLEtBQUssTUFBTSxrQkFBa0IsS0FBSyxNQUFNO0FBRXpGLFlBQU0sU0FBMEI7QUFBQSxRQUM5QixXQUFXLFFBQVE7QUFBQSxRQUNuQixjQUFjLFFBQVE7QUFBQSxRQUN0QixRQUFRLEtBQUs7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLGVBQWUsU0FBUztBQUFBLFFBQ3hCLGtCQUFrQixLQUFLO0FBQUEsUUFDdkIsbUJBQW1CLE9BQU8sWUFBWTtBQUFBLFFBQ3RDO0FBQUEsUUFDQTtBQUFBLFFBQ0EsVUFBVSxRQUFRLFVBQVUsS0FBSyxVQUFVO0FBQUEsTUFDN0M7QUFFQSxZQUFNLGFBQWEsT0FBTyxZQUFZO0FBQ3RDLFdBQUssTUFBTSxlQUFlLFVBQVU7QUFDcEMsVUFBSSxZQUFZO0FBQ2QsYUFBSyxPQUFPLGlCQUFpQjtBQUFBLE1BQy9CO0FBR0EsWUFBTSxXQUFXLEdBQUcsUUFBUSxFQUFFLElBQUksS0FBSyxVQUFVO0FBQ2pELFlBQU0sT0FBTyxLQUFLLFNBQVMsa0JBQWtCLFFBQVE7QUFDckQsVUFBSSxDQUFDLFFBQVEsaUJBQWlCLEtBQUssT0FBTztBQUN4QyxjQUFNLFFBQVEsa0JBQWtCLE1BQU0sU0FBUztBQUMvQyxhQUFLLGdCQUFnQjtBQUNyQixhQUFLLFNBQVMsa0JBQWtCLFFBQVEsSUFBSSxFQUFFLE9BQU8sT0FBTyxlQUFlO0FBQzNFLGFBQUssU0FBUyxhQUFhLEtBQUs7QUFDaEMsYUFBSyxTQUFTLFlBQVksS0FBSyxJQUFJLEtBQUssU0FBUyxXQUFXLEtBQUssWUFBWTtBQUM3RSxhQUFLLFVBQVUsMEJBQTBCLEtBQUssUUFBUTtBQUFBLE1BQ3hEO0FBRUEsV0FBSyxRQUFRO0FBQ2IsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxjQUFjLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBRVEsY0FBYyxRQUErQjtBQUNuRCxXQUFLLG1CQUFtQjtBQUN4QixXQUFLLFVBQVUsY0FBYyxPQUFPO0FBQ3BDLFdBQUssWUFBWSxjQUFjLEdBQUcsT0FBTyxPQUFPLE1BQU0sRUFBRSxJQUFJLG1CQUFnQixPQUFPLGNBQWM7QUFDakcsV0FBSyxVQUFVLGNBQWMsT0FBTztBQUNwQyxXQUFLLFlBQVksY0FBYyxtQkFBbUIsT0FBTyxVQUFVLElBQUksT0FBTyxhQUFhLDhCQUEyQixPQUFPLGdCQUFnQixzQkFBbUIsT0FBTyxvQkFBb0IsMEJBQTBCLFlBQVk7QUFFak8sV0FBSyxZQUFZLFlBQVkseUJBQXlCLE9BQU8sT0FBTyxZQUFZLGFBQWEsYUFBYSxPQUFPO0FBQ2pILFlBQU0sZUFDSixPQUFPLE9BQU8sWUFBWSxhQUN0QiwrQkFDQSxPQUFPLE9BQU8sWUFBWSxVQUN4QixrQ0FDQSxPQUFPLE9BQU8sWUFBWSxvQkFDeEIsbUNBQ0E7QUFFVixXQUFLLFlBQVksWUFBWTtBQUFBLHNGQUNxRCxPQUFPLE9BQU8sWUFBWSxhQUFhLFlBQVksU0FBUztBQUFBLFVBQ3hJLFlBQVk7QUFBQTtBQUFBLDJFQUVnRCxPQUFPLE9BQU8sSUFBSTtBQUFBLHFEQUNuQyxPQUFPLE9BQU8sUUFBUTtBQUFBO0FBR3ZFLFdBQUssaUJBQWlCLFlBQVk7QUFDbEMsYUFBTyxjQUFjLFFBQVEsQ0FBQyxTQUFTO0FBQ3JDLGNBQU0sTUFBTSxTQUFTLGNBQWMsS0FBSztBQUN4QyxZQUFJLFlBQVksa0JBQWtCLEtBQUssTUFBTTtBQUM3QyxZQUFJLFlBQVk7QUFBQTtBQUFBLG9FQUV5QyxLQUFLLFVBQVU7QUFBQSxxQ0FDekMsS0FBSyxNQUFNLEtBQUssS0FBSyxXQUFXLFdBQVcsbUJBQW1CLHFCQUFxQjtBQUFBO0FBQUEsMkRBRWxFLEtBQUssSUFBSTtBQUFBLHFEQUNWLEtBQUssV0FBVztBQUFBO0FBRS9ELGFBQUssaUJBQWlCLFlBQVksR0FBRztBQUFBLE1BQ3ZDLENBQUM7QUFFRCxXQUFLLGFBQWEsY0FBYyxpQkFBaUIsT0FBTyxRQUFRO0FBQ2hFLFdBQUssaUJBQWlCLFVBQVUsSUFBSSxNQUFNO0FBQzFDLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGlCQUFpQixVQUFVLE9BQU8sTUFBTTtBQUM3QyxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFUSxZQUFZLFNBQWlCLE1BQTZDO0FBQ2hGLFdBQUssZ0JBQWdCLGNBQWM7QUFDbkMsV0FBSyxnQkFBZ0IsWUFBWSxpQkFBaUIsU0FBUyxZQUFZLEtBQUssSUFBSSxJQUFJLEVBQUU7QUFBQSxJQUN4RjtBQUFBLElBRVEsVUFBZ0I7QUFDdEIsV0FBSyxXQUFXLGNBQWMsT0FBTyxLQUFLLFlBQVk7QUFDdEQsWUFBTSxZQUFZLE9BQU8sS0FBSyxLQUFLLFNBQVMsaUJBQWlCLEVBQUU7QUFDL0QsV0FBSyxhQUFhLGNBQWMsR0FBRyxTQUFTLElBQUksU0FBUyxTQUFTLFdBQVcsTUFBTTtBQUFBLElBQ3JGO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsV0FBSyxRQUFRLGNBQWMsS0FBSyxNQUFNLFFBQVEsSUFBSSxjQUFjO0FBQUEsSUFDbEU7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFlBQU0sYUFBYSxLQUFLLGVBQWUsc0JBQXNCO0FBQzdELFVBQUksV0FBVyxRQUFRLE1BQU0sV0FBVyxTQUFTLEdBQUk7QUFFckQsWUFBTSxLQUFLLFdBQVcsT0FBTyxXQUFXLFFBQVE7QUFDaEQsWUFBTSxLQUFLLFdBQVcsTUFBTSxXQUFXLFNBQVM7QUFDaEQsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxXQUFXLFFBQVEsTUFBTSxXQUFXLFNBQVMsTUFBTSxHQUFHLENBQUM7QUFFNUYsWUFBTSxVQUFVLFNBQVMsY0FBYyxpQkFBaUI7QUFDeEQsWUFBTSxZQUFZLFNBQVMsc0JBQXNCO0FBRWpELFdBQUssT0FBTyxjQUFjO0FBQUEsUUFDeEI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsV0FBVyxZQUFZLFVBQVUsT0FBTyxLQUFLLFNBQVM7QUFBQSxRQUN0RCxTQUFTLFlBQVksVUFBVSxNQUFNLFVBQVUsU0FBUyxNQUFNO0FBQUEsTUFDaEUsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFlBQVksS0FBbUI7QUFDckMsVUFBSSxNQUFNLEtBQUssa0JBQWtCLEdBQUk7QUFDckMsV0FBSyxrQkFBa0I7QUFDdkIsWUFBTSxPQUFPLFVBQVUsY0FBYztBQUNyQyxVQUFJLENBQUMsS0FBTTtBQUVYLGlCQUFXLE9BQU8sTUFBTTtBQUN0QixZQUFJLENBQUMsSUFBSztBQUNWLGNBQU0sS0FBSyxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsV0FBVyxJQUFJLFFBQVEsRUFBRSxHQUFHLE9BQU87QUFDdEUsY0FBTSxLQUFLLFFBQVEsSUFBSSxRQUFRLENBQUMsR0FBRyxXQUFXLElBQUksUUFBUSxFQUFFLEdBQUcsT0FBTztBQUN0RSxjQUFNLElBQUksUUFBUSxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFFekMsWUFBSSxLQUFLLENBQUMsS0FBSyxtQkFBbUIsQ0FBQyxLQUFLLEtBQUssV0FBVyxTQUFTO0FBQy9ELGVBQUssU0FBUztBQUFBLFFBQ2hCLFdBQVcsS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLGtCQUFrQjtBQUM5RCxjQUFJLE1BQU0sQ0FBQyxLQUFLLG1CQUFtQixDQUFDLEdBQUc7QUFDckMsa0JBQU0sTUFBTSxXQUFXLFFBQVEsS0FBSyxVQUFVO0FBQzlDLGlCQUFLLGNBQWMsWUFBWSxNQUFNLEtBQUssV0FBVyxNQUFNLENBQUM7QUFBQSxVQUM5RCxXQUFXLE1BQU0sQ0FBQyxLQUFLLG1CQUFtQixDQUFDLEdBQUc7QUFDNUMsa0JBQU0sTUFBTSxXQUFXLFFBQVEsS0FBSyxVQUFVO0FBQzlDLGlCQUFLLGNBQWMsWUFBWSxNQUFNLFdBQVcsU0FBUyxLQUFLLFdBQVcsTUFBTSxDQUFDO0FBQUEsVUFDbEY7QUFBQSxRQUNGO0FBQ0EsYUFBSyxxQkFBcUIsQ0FBQyxHQUFHLElBQUksRUFBRTtBQUNwQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxPQUFPLENBQUMsY0FBNEI7QUFDMUMsWUFBTSxLQUFLLEtBQUssS0FBSyxZQUFZLEtBQUssaUJBQWlCLEtBQU0sSUFBSTtBQUNqRSxXQUFLLGdCQUFnQjtBQUVyQixVQUFJLENBQUMsS0FBSyxRQUFRO0FBQ2hCLGFBQUssWUFBWSxTQUFTO0FBQzFCLGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssT0FBTyxLQUFLLEVBQUU7QUFDbkIsYUFBSyxPQUFPLE9BQU87QUFBQSxNQUNyQjtBQUVBLFdBQUssUUFBUSxzQkFBc0IsS0FBSyxJQUFJO0FBQUEsSUFDOUM7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxhQUFPLE9BQU87QUFBQSxRQUNaLE9BQU8sS0FBSyxjQUFjO0FBQUEsUUFDMUIsS0FBSyxDQUFDLFlBQW9CO0FBQ3hCLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFdBQVcsSUFBSSxHQUFHLENBQUM7QUFDdkQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxPQUFPLEtBQUssRUFBRTtBQUFBLFVBQ3JCO0FBQ0EsZUFBSyxPQUFPLE9BQU87QUFDbkIsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUFBLFFBQ0EsT0FBTyxNQUFNO0FBQ1gsZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFFBQVEsTUFBTTtBQUNaLGVBQUssU0FBUztBQUNkLGVBQUssZ0JBQWdCLFlBQVksSUFBSTtBQUFBLFFBQ3ZDO0FBQUEsUUFDQSxTQUFTLENBQUMsU0FBaUI7QUFDekIsZUFBSyxjQUFjLElBQUk7QUFBQSxRQUN6QjtBQUFBLFFBQ0EsZUFBZSxDQUFDLFVBQWtCO0FBQ2hDLGVBQUssWUFBWSxLQUFLO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCO0FBQ3RCLFlBQU0sV0FBVyxLQUFLLHlCQUF5QjtBQUMvQyxhQUFPO0FBQUEsUUFDTCxRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFVBQ04sY0FBYyxLQUFLO0FBQUEsVUFDbkIsWUFBWSxLQUFLO0FBQUEsVUFDakIsdUJBQXVCLEtBQUssZUFBZTtBQUFBLFVBQzNDLHVCQUF1QixTQUFTO0FBQUEsVUFDaEMsa0JBQWtCLEtBQUs7QUFBQSxVQUN2QixrQkFBa0IsS0FBSztBQUFBLFVBQ3ZCLGdCQUFnQixPQUFPLEtBQUssS0FBSyxTQUFTLGlCQUFpQixFQUFFO0FBQUEsUUFDL0Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLFFBQVEsS0FBSyxjQUFjO0FBQUEsTUFDekM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssU0FBUyxNQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ25DLFFBQUksZ0JBQWdCO0FBQUEsRUFDdEIsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
