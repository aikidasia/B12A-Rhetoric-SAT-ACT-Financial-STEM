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
  var SFX_PATHS = {
    bgm: "assets/audio/newsroom_bgm.mp3",
    stamp: "assets/audio/sfx_stamp.wav",
    confetti: "assets/audio/sfx_confetti.wav",
    reject: "assets/audio/sfx_reject.wav",
    paper: "assets/audio/sfx_paper.wav",
    hover: "assets/audio/sfx_hover.wav",
    tick: "assets/audio/sfx_tick.wav",
    shiftEnd: "assets/audio/sfx_shift_end.wav"
  };
  var DeskAudio = class {
    mgr;
    loaded = false;
    loadingPromise = null;
    bgmPlaying = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "brevity_fulcrum_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndLoad() {
      this.mgr.unlock();
      if (this.loaded || this.loadingPromise) return;
      this.loadingPromise = this.mgr.load(SFX_PATHS).then(() => {
        this.loaded = true;
        if (this.bgmPlaying) {
          this.mgr.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 450 });
        }
      }).catch(() => {
      });
    }
    startBgm() {
      this.bgmPlaying = true;
      this.unlockAndLoad();
      if (this.loaded) {
        this.mgr.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 450 });
      }
    }
    stopBgm() {
      this.bgmPlaying = false;
      this.mgr.stopBgm(350);
    }
    playStamp() {
      this.mgr.playSfx("stamp", { volume: 0.9, jitter: 0.04, minGapMs: 60 });
    }
    playConfetti() {
      this.mgr.playSfx("confetti", { volume: 0.65, jitter: 0.05, minGapMs: 80 });
    }
    playReject() {
      this.mgr.playSfx("reject", { volume: 0.68, jitter: 0.03, minGapMs: 80 });
    }
    playPaper() {
      this.mgr.playSfx("paper", { volume: 0.55, jitter: 0.08, minGapMs: 60 });
    }
    playHover() {
      this.mgr.playSfx("hover", { volume: 0.28, jitter: 0.06, minGapMs: 55 });
    }
    playTick() {
      this.mgr.playSfx("tick", { volume: 0.48, rate: 1.05, minGapMs: 250 });
    }
    playShiftEnd() {
      this.mgr.playSfx("shiftEnd", { volume: 0.78, minGapMs: 200 });
    }
    toggleMute() {
      this.unlockAndLoad();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/puzzles.ts
  function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }
  var PUZZLE_BANK = [
    {
      id: "annual-yearly",
      journalTag: "ECONOMICS",
      category: "Redundancy",
      original: "The committee published its annual yearly report on municipal transit funding.",
      redundantSpans: ["yearly"],
      trimmedWords: ["yearly"],
      options: [
        {
          id: "opt-best",
          text: "The committee published its annual report on municipal transit funding.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Cut "yearly" \u2014 "annual" already means once a year.'
        },
        {
          id: "opt-red",
          text: "The committee published its yearly annual report on municipal transit funding.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: 'Swapping "yearly annual" keeps the exact same redundancy.'
        },
        {
          id: "opt-drop",
          text: "The committee published its annual report on transit.",
          isOptimal: false,
          meaningScore: 55,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "municipal" and "funding", changing the report topic.'
        },
        {
          id: "opt-gram",
          text: "Committee published annual report municipal transit funding.",
          isOptimal: false,
          meaningScore: 45,
          failureTag: "Broken grammar",
          explanation: "Missing required articles and prepositions."
        }
      ]
    },
    {
      id: "returned-back",
      journalTag: "ASTROPHYSICS",
      category: "Redundancy",
      original: "The orbital probe returned back again to the lunar transfer corridor.",
      redundantSpans: ["back", "again"],
      trimmedWords: ["back", "again"],
      options: [
        {
          id: "opt-best",
          text: "The orbital probe returned to the lunar transfer corridor.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Returned" already implies going back again.'
        },
        {
          id: "opt-red",
          text: "The orbital probe returned back to the lunar transfer corridor.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Returned back" is still a classic pleonasm.'
        },
        {
          id: "opt-drop",
          text: "The probe returned to the corridor.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "orbital" and "lunar transfer" specifics.'
        },
        {
          id: "opt-gram",
          text: "The orbital probe returning to the lunar transfer corridor.",
          isOptimal: false,
          meaningScore: 48,
          failureTag: "Broken grammar",
          explanation: "Sentence fragment \u2014 lacks a finite main verb."
        }
      ]
    },
    {
      id: "due-to-fact",
      journalTag: "CLIMATE DATA",
      category: "Wordy Preposition",
      original: "Glacial melt accelerated due to the fact that ocean temperatures rose.",
      redundantSpans: ["due to the fact that"],
      trimmedWords: ["due", "to", "the", "fact", "that"],
      options: [
        {
          id: "opt-best",
          text: "Glacial melt accelerated because ocean temperatures rose.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Replaced 5-word filler "due to the fact that" with "because".'
        },
        {
          id: "opt-wordy",
          text: "Glacial melt accelerated owing to the fact that ocean temperatures rose.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"Owing to the fact that" is just as bloated.'
        },
        {
          id: "opt-drop",
          text: "Glacial melt accelerated as temperatures changed.",
          isOptimal: false,
          meaningScore: 55,
          failureTag: "Dropped key meaning",
          explanation: 'Lost "ocean" and the direction ("rose") of the change.'
        },
        {
          id: "opt-gram",
          text: "Glacial melt accelerated because of ocean temperatures rose.",
          isOptimal: false,
          meaningScore: 48,
          failureTag: "Broken grammar",
          explanation: '"Because of" cannot introduce a full clause ("temperatures rose").'
        }
      ]
    },
    {
      id: "passive-analysis",
      journalTag: "BIOMEDICAL",
      category: "Passive Bloat",
      original: "An analysis of the tissue samples was conducted by the pathology team.",
      redundantSpans: ["An analysis of", "was conducted by"],
      trimmedWords: ["An", "analysis", "of", "was", "conducted", "by"],
      options: [
        {
          id: "opt-best",
          text: "The pathology team analyzed the tissue samples.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: "Converted passive nominalization into a crisp active verb."
        },
        {
          id: "opt-pass",
          text: "The tissue samples were analyzed by the pathology team.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Passive bloat",
          explanation: "Shorter, but still uses unnecessary passive voice."
        },
        {
          id: "opt-drop",
          text: "The team analyzed the samples.",
          isOptimal: false,
          meaningScore: 54,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "pathology" and "tissue" details.'
        },
        {
          id: "opt-gram",
          text: "The pathology team analysis the tissue samples.",
          isOptimal: false,
          meaningScore: 42,
          failureTag: "Broken grammar",
          explanation: '"Analysis" is a noun, not a verb.'
        }
      ]
    },
    {
      id: "in-order-to",
      journalTag: "MATERIALS",
      category: "Wordy Preposition",
      original: "Engineers cooled the alloy rapidly in order to prevent brittle fractures.",
      redundantSpans: ["in order"],
      trimmedWords: ["in", "order"],
      options: [
        {
          id: "opt-best",
          text: "Engineers cooled the alloy rapidly to prevent brittle fractures.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"To" alone expresses purpose cleanly without "in order".'
        },
        {
          id: "opt-wordy",
          text: "Engineers cooled the alloy rapidly so as to prevent brittle fractures.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"So as to" is still padded phrasing for "to".'
        },
        {
          id: "opt-drop",
          text: "Engineers cooled the alloy to prevent fractures.",
          isOptimal: false,
          meaningScore: 56,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "rapidly" and "brittle", both key technical qualifiers.'
        },
        {
          id: "opt-gram",
          text: "Engineers cooled the alloy rapidly preventing brittle fractures.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Broken grammar",
          explanation: "Dangling participle loses the causal purpose and comma."
        }
      ]
    },
    {
      id: "past-history",
      journalTag: "SEISMOLOGY",
      category: "Redundancy",
      original: "Geologists reviewed the past history of fault movement along the ridge.",
      redundantSpans: ["past"],
      trimmedWords: ["past"],
      options: [
        {
          id: "opt-best",
          text: "Geologists reviewed the history of fault movement along the ridge.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'All history is in the past; "past" is redundant.'
        },
        {
          id: "opt-red",
          text: "Geologists reviewed the previous history of fault movement along the ridge.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Previous history" repeats the same redundancy.'
        },
        {
          id: "opt-drop",
          text: "Geologists reviewed fault movement along the ridge.",
          isOptimal: false,
          meaningScore: 58,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "history", losing the historical timeframe.'
        },
        {
          id: "opt-gram",
          text: "Geologists reviewed history of fault moving along the ridge.",
          isOptimal: false,
          meaningScore: 46,
          failureTag: "Broken grammar",
          explanation: "Awkward article omission and gerund mismatch."
        }
      ]
    },
    {
      id: "free-gift",
      journalTag: "PUBLISHING",
      category: "Redundancy",
      original: "Subscribers received a free complimentary gift with the winter monograph.",
      redundantSpans: ["free", "complimentary"],
      trimmedWords: ["free", "complimentary"],
      options: [
        {
          id: "opt-best",
          text: "Subscribers received a gift with the winter monograph.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: "A gift is free and complimentary by definition."
        },
        {
          id: "opt-red",
          text: "Subscribers received a free gift with the winter monograph.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Free gift" is still redundant.'
        },
        {
          id: "opt-drop",
          text: "Subscribers received a gift with the monograph.",
          isOptimal: false,
          meaningScore: 60,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "winter", omitting which issue included it.'
        },
        {
          id: "opt-gram",
          text: "Subscribers receiving a gift with the winter monograph.",
          isOptimal: false,
          meaningScore: 45,
          failureTag: "Broken grammar",
          explanation: "Fragment \u2014 missing a conjugated main verb."
        }
      ]
    },
    {
      id: "collaborate-together",
      journalTag: "GENETICS",
      category: "Redundancy",
      original: "Three European labs will collaborate together jointly on the genome atlas.",
      redundantSpans: ["together", "jointly"],
      trimmedWords: ["together", "jointly"],
      options: [
        {
          id: "opt-best",
          text: "Three European labs will collaborate on the genome atlas.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Collaborate" already means working together jointly.'
        },
        {
          id: "opt-red",
          text: "Three European labs will collaborate together on the genome atlas.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Collaborate together" is still redundant.'
        },
        {
          id: "opt-drop",
          text: "Three labs will collaborate on the atlas.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "European" and "genome".'
        },
        {
          id: "opt-gram",
          text: "Three European labs collaborate on genome atlas will.",
          isOptimal: false,
          meaningScore: 35,
          failureTag: "Broken grammar",
          explanation: "Broken word order and missing article."
        }
      ]
    },
    {
      id: "passive-decision",
      journalTag: "POLICY",
      category: "Passive Bloat",
      original: "A decision was made by the review board to extend the clinical trial.",
      redundantSpans: ["A decision was made by"],
      trimmedWords: ["A", "decision", "was", "made", "by"],
      options: [
        {
          id: "opt-best",
          text: "The review board decided to extend the clinical trial.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Replaced passive "decision was made by" with active "decided".'
        },
        {
          id: "opt-pass",
          text: "It was decided by the review board to extend the clinical trial.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Passive bloat",
          explanation: 'Dummy "It was decided by" remains passive and wordy.'
        },
        {
          id: "opt-drop",
          text: "The board extended the trial.",
          isOptimal: false,
          meaningScore: 55,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "review", "clinical", and the fact they decided to extend it.'
        },
        {
          id: "opt-gram",
          text: "The review board decided extending the clinical trial.",
          isOptimal: false,
          meaningScore: 50,
          failureTag: "Broken grammar",
          explanation: '"Decide" takes an infinitive ("to extend"), not a gerund.'
        }
      ]
    },
    {
      id: "at-this-point",
      journalTag: "ROBOTICS",
      category: "Wordy Preposition",
      original: "The bipedal actuator is currently operating at maximum torque at this point in time.",
      redundantSpans: ["currently", "at this point in time"],
      trimmedWords: ["currently", "at", "this", "point", "in", "time"],
      options: [
        {
          id: "opt-best",
          text: "The bipedal actuator now operates at maximum torque.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Now" replaces both "currently" and "at this point in time".'
        },
        {
          id: "opt-wordy",
          text: "The bipedal actuator is currently operating at maximum torque right now.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Currently ... right now" still doubles up the time marker.'
        },
        {
          id: "opt-drop",
          text: "The actuator now operates at torque.",
          isOptimal: false,
          meaningScore: 48,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "bipedal" and "maximum".'
        },
        {
          id: "opt-gram",
          text: "The bipedal actuator now operating at maximum torque.",
          isOptimal: false,
          meaningScore: 46,
          failureTag: "Broken grammar",
          explanation: 'Missing auxiliary verb "is" for progressive tense.'
        }
      ]
    },
    {
      id: "unexpected-surprise",
      journalTag: "OPTICS",
      category: "Redundancy",
      original: "The laser interference pattern was an unexpected surprise to the physicists.",
      redundantSpans: ["unexpected"],
      trimmedWords: ["unexpected"],
      options: [
        {
          id: "opt-best",
          text: "The laser interference pattern surprised the physicists.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Cut "unexpected" and turned "was a surprise" into the active verb "surprised".'
        },
        {
          id: "opt-red",
          text: "The laser interference pattern was a surprise to the physicists.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: 'Cleaner, but "was a surprise to" is still wordier than "surprised".'
        },
        {
          id: "opt-drop",
          text: "The laser pattern surprised the physicists.",
          isOptimal: false,
          meaningScore: 58,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "interference", which specifies the optical phenomenon.'
        },
        {
          id: "opt-gram",
          text: "The laser interference pattern surprising the physicists.",
          isOptimal: false,
          meaningScore: 44,
          failureTag: "Broken grammar",
          explanation: "Sentence fragment lacking a main verb."
        }
      ]
    },
    {
      id: "in-spite-of",
      journalTag: "AERODYNAMICS",
      category: "Wordy Preposition",
      original: "In spite of the fact that wind shear intensified, the glider held altitude.",
      redundantSpans: ["In spite of the fact that"],
      trimmedWords: ["In", "spite", "of", "the", "fact", "that"],
      options: [
        {
          id: "opt-best",
          text: "Although wind shear intensified, the glider held altitude.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'One crisp conjunction ("Although") replaces six filler words.'
        },
        {
          id: "opt-wordy",
          text: "Despite the fact that wind shear intensified, the glider held altitude.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"Despite the fact that" is still a 4-word filler phrase.'
        },
        {
          id: "opt-drop",
          text: "Although wind intensified, the glider flew.",
          isOptimal: false,
          meaningScore: 50,
          failureTag: "Dropped key meaning",
          explanation: 'Lost "shear" and the specific achievement ("held altitude").'
        },
        {
          id: "opt-gram",
          text: "Despite wind shear intensified, the glider held altitude.",
          isOptimal: false,
          meaningScore: 46,
          failureTag: "Broken grammar",
          explanation: '"Despite" is a preposition and cannot take a full clause.'
        }
      ]
    },
    {
      id: "end-result",
      journalTag: "CHEMISTRY",
      category: "Redundancy",
      original: "The final end result of the catalytic reaction was pure ethanol.",
      redundantSpans: ["final", "end"],
      trimmedWords: ["final", "end"],
      options: [
        {
          id: "opt-best",
          text: "The catalytic reaction yielded pure ethanol.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Eliminated "final end result" and tightened into a direct verb.'
        },
        {
          id: "opt-red",
          text: "The final result of the catalytic reaction was pure ethanol.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: 'Still keeps redundant "final" + weak "was" construction.'
        },
        {
          id: "opt-drop",
          text: "The reaction yielded ethanol.",
          isOptimal: false,
          meaningScore: 54,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "catalytic" and "pure".'
        },
        {
          id: "opt-gram",
          text: "The catalytic reaction yielding pure ethanol.",
          isOptimal: false,
          meaningScore: 44,
          failureTag: "Broken grammar",
          explanation: "Incomplete sentence \u2014 lacks a finite verb."
        }
      ]
    },
    {
      id: "completely-unanimous",
      journalTag: "ETHICS",
      category: "Modifier Bloat",
      original: "The peer-review panel reached a completely unanimous consensus on data privacy.",
      redundantSpans: ["completely", "unanimous"],
      trimmedWords: ["completely", "unanimous"],
      options: [
        {
          id: "opt-best",
          text: "The peer-review panel reached unanimous agreement on data privacy.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Unanimous" is absolute \u2014 it needs neither "completely" nor double-consensus.'
        },
        {
          id: "opt-red",
          text: "The peer-review panel reached a totally unanimous consensus on data privacy.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Totally unanimous consensus" stacks three overlapping words.'
        },
        {
          id: "opt-drop",
          text: "The panel reached agreement on privacy.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "peer-review", "unanimous", and "data".'
        },
        {
          id: "opt-gram",
          text: "The peer-review panel unanimous agreed on data privacy.",
          isOptimal: false,
          meaningScore: 45,
          failureTag: "Broken grammar",
          explanation: 'Adjective "unanimous" used where adverb "unanimously" is needed.'
        }
      ]
    },
    {
      id: "for-the-purpose",
      journalTag: "OCEANOLOGY",
      category: "Wordy Preposition",
      original: "Sonar buoys were deployed for the purpose of tracking deep-sea currents.",
      redundantSpans: ["for the purpose of"],
      trimmedWords: ["for", "the", "purpose", "of"],
      options: [
        {
          id: "opt-best",
          text: "Sonar buoys were deployed to track deep-sea currents.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Replaced 4-word "for the purpose of tracking" with "to track".'
        },
        {
          id: "opt-wordy",
          text: "Sonar buoys were deployed with the aim of tracking deep-sea currents.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"With the aim of" is equally wordy filler.'
        },
        {
          id: "opt-drop",
          text: "Buoys were deployed to track currents.",
          isOptimal: false,
          meaningScore: 54,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "Sonar" and "deep-sea".'
        },
        {
          id: "opt-gram",
          text: "Sonar buoys deployed for track deep-sea currents.",
          isOptimal: false,
          meaningScore: 40,
          failureTag: "Broken grammar",
          explanation: 'Incorrect preposition ("for track") and missing auxiliary.'
        }
      ]
    },
    {
      id: "has-ability",
      journalTag: "COMPUTING",
      category: "Passive Bloat",
      original: "The quantum compiler has the ability to optimize circuits in milliseconds.",
      redundantSpans: ["has the ability to"],
      trimmedWords: ["has", "the", "ability", "to"],
      options: [
        {
          id: "opt-best",
          text: "The quantum compiler can optimize circuits in milliseconds.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Can" replaces four bloated words ("has the ability to").'
        },
        {
          id: "opt-wordy",
          text: "The quantum compiler is capable of optimizing circuits in milliseconds.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"Is capable of optimizing" is still unnecessarily wordy.'
        },
        {
          id: "opt-drop",
          text: "The compiler can optimize circuits quickly.",
          isOptimal: false,
          meaningScore: 58,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "quantum" and exact unit "milliseconds".'
        },
        {
          id: "opt-gram",
          text: "The quantum compiler can optimizing circuits in milliseconds.",
          isOptimal: false,
          meaningScore: 44,
          failureTag: "Broken grammar",
          explanation: 'Modal "can" must be followed by base verb "optimize".'
        }
      ]
    },
    {
      id: "advance-forward",
      journalTag: "ENGINEERING",
      category: "Redundancy",
      original: "The boring machine slowly advanced forward through dense basalt bedrock.",
      redundantSpans: ["forward"],
      trimmedWords: ["forward"],
      options: [
        {
          id: "opt-best",
          text: "The boring machine slowly advanced through dense basalt bedrock.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Advance" already means moving forward.'
        },
        {
          id: "opt-red",
          text: "The boring machine slowly moved forward ahead through dense basalt bedrock.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Forward ahead" doubles down on the redundancy.'
        },
        {
          id: "opt-drop",
          text: "The machine advanced through bedrock.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "boring", "slowly", "dense", and "basalt".'
        },
        {
          id: "opt-gram",
          text: "The boring machine slow advanced through dense basalt bedrock.",
          isOptimal: false,
          meaningScore: 48,
          failureTag: "Broken grammar",
          explanation: 'Needs adverb "slowly" to modify the verb "advanced".'
        }
      ]
    },
    {
      id: "exact-same",
      journalTag: "PHYSICS",
      category: "Modifier Bloat",
      original: "Both spectrometers recorded the exact same identical wavelength shift.",
      redundantSpans: ["exact", "same"],
      trimmedWords: ["exact", "same"],
      options: [
        {
          id: "opt-best",
          text: "Both spectrometers recorded an identical wavelength shift.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Identical" already means the exact same.'
        },
        {
          id: "opt-red",
          text: "Both spectrometers recorded the exact same wavelength shift.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Exact same" is still redundant.'
        },
        {
          id: "opt-drop",
          text: "Spectrometers recorded a wavelength shift.",
          isOptimal: false,
          meaningScore: 50,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "Both" and "identical" \u2014 the core finding!'
        },
        {
          id: "opt-gram",
          text: "Both spectrometers recorded identical wavelength shift.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Broken grammar",
          explanation: 'Singular countable noun "shift" requires an article ("an").'
        }
      ]
    },
    {
      id: "passive-observations",
      journalTag: "ECOLOGY",
      category: "Passive Bloat",
      original: "Detailed observations of migratory patterns were recorded by field biologists.",
      redundantSpans: ["were recorded by"],
      trimmedWords: ["were", "recorded", "by"],
      options: [
        {
          id: "opt-best",
          text: "Field biologists recorded detailed observations of migratory patterns.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Active subject ("Field biologists") eliminates passive bloat.'
        },
        {
          id: "opt-pass",
          text: "Migratory patterns had detailed observations recorded by field biologists.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Passive bloat",
          explanation: "Even more convoluted passive construction."
        },
        {
          id: "opt-drop",
          text: "Biologists recorded migratory patterns.",
          isOptimal: false,
          meaningScore: 58,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "Field" and "detailed observations".'
        },
        {
          id: "opt-gram",
          text: "Field biologists recording detailed observations of migratory patterns.",
          isOptimal: false,
          meaningScore: 46,
          failureTag: "Broken grammar",
          explanation: "Fragment \u2014 lacks a finite past-tense verb."
        }
      ]
    },
    {
      id: "brief-summary",
      journalTag: "EDITORIAL",
      category: "Redundancy",
      original: "The appendix opens with a brief summary overview of the calibration steps.",
      redundantSpans: ["brief", "overview"],
      trimmedWords: ["brief", "overview"],
      options: [
        {
          id: "opt-best",
          text: "The appendix opens with a summary of the calibration steps.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'A "summary" is already a brief overview.'
        },
        {
          id: "opt-red",
          text: "The appendix opens with a short summary of the calibration steps.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Short summary" still repeats the idea of brevity.'
        },
        {
          id: "opt-drop",
          text: "The appendix summarizes the steps.",
          isOptimal: false,
          meaningScore: 54,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "opens with" and "calibration".'
        },
        {
          id: "opt-gram",
          text: "The appendix open with a summary of the calibration steps.",
          isOptimal: false,
          meaningScore: 44,
          failureTag: "Broken grammar",
          explanation: 'Subject-verb disagreement ("appendix open" vs. "opens").'
        }
      ]
    },
    {
      id: "make-determination",
      journalTag: "FORENSICS",
      category: "Passive Bloat",
      original: "Auditors must make a determination regarding the origin of the ledger error.",
      redundantSpans: ["make a determination regarding"],
      trimmedWords: ["make", "a", "determination", "regarding"],
      options: [
        {
          id: "opt-best",
          text: "Auditors must determine the origin of the ledger error.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'Replaced bureaucratic nominalization with the verb "determine".'
        },
        {
          id: "opt-wordy",
          text: "Auditors must reach a determination on the origin of the ledger error.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"Reach a determination on" is still nominalized bloat.'
        },
        {
          id: "opt-drop",
          text: "Auditors must find the error.",
          isOptimal: false,
          meaningScore: 50,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "origin" and "ledger", changing the task.'
        },
        {
          id: "opt-gram",
          text: "Auditors must determines the origin of the ledger error.",
          isOptimal: false,
          meaningScore: 42,
          failureTag: "Broken grammar",
          explanation: 'Modal "must" takes base verb "determine", not "determines".'
        }
      ]
    },
    {
      id: "new-innovation",
      journalTag: "ENERGY",
      category: "Redundancy",
      original: "This new innovation in solid-state batteries doubles cold-weather range.",
      redundantSpans: ["new"],
      trimmedWords: ["new"],
      options: [
        {
          id: "opt-best",
          text: "This innovation in solid-state batteries doubles cold-weather range.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: "An innovation is inherently new."
        },
        {
          id: "opt-red",
          text: "This novel innovation in solid-state batteries doubles cold-weather range.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Novel innovation" is still redundant.'
        },
        {
          id: "opt-drop",
          text: "This battery innovation doubles range.",
          isOptimal: false,
          meaningScore: 54,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "solid-state" and "cold-weather".'
        },
        {
          id: "opt-gram",
          text: "This innovation in solid-state batteries double cold-weather range.",
          isOptimal: false,
          meaningScore: 45,
          failureTag: "Broken grammar",
          explanation: 'Singular subject "innovation" requires "doubles".'
        }
      ]
    },
    {
      id: "in-event-that",
      journalTag: "AVIATION",
      category: "Wordy Preposition",
      original: "In the event that cabin pressure drops, backup valves open automatically.",
      redundantSpans: ["In the event that"],
      trimmedWords: ["In", "the", "event", "that"],
      options: [
        {
          id: "opt-best",
          text: "If cabin pressure drops, backup valves open automatically.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: 'One word ("If") replaces four words ("In the event that").'
        },
        {
          id: "opt-wordy",
          text: "In case that cabin pressure drops, backup valves open automatically.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"In case that" is wordy and unidiomatic.'
        },
        {
          id: "opt-drop",
          text: "If pressure drops, valves open.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "cabin", "backup", and "automatically".'
        },
        {
          id: "opt-gram",
          text: "If cabin pressure drop, backup valves open automatically.",
          isOptimal: false,
          meaningScore: 46,
          failureTag: "Broken grammar",
          explanation: 'Singular "pressure" requires "drops".'
        }
      ]
    },
    {
      id: "added-bonus",
      journalTag: "AGRONOMY",
      category: "Redundancy",
      original: "Cover crops provide an added bonus by curbing winter topsoil erosion.",
      redundantSpans: ["added"],
      trimmedWords: ["added"],
      options: [
        {
          id: "opt-best",
          text: "Cover crops provide a bonus by curbing winter topsoil erosion.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: "A bonus is already something added."
        },
        {
          id: "opt-red",
          text: "Cover crops provide an extra bonus by curbing winter topsoil erosion.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: '"Extra bonus" is still redundant.'
        },
        {
          id: "opt-drop",
          text: "Cover crops curb erosion.",
          isOptimal: false,
          meaningScore: 55,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "bonus", "winter", and "topsoil".'
        },
        {
          id: "opt-gram",
          text: "Cover crops provides a bonus by curbing winter topsoil erosion.",
          isOptimal: false,
          meaningScore: 45,
          failureTag: "Broken grammar",
          explanation: 'Plural "Cover crops" requires "provide", not "provides".'
        }
      ]
    },
    {
      id: "prior-to-start",
      journalTag: "ACOUSTICS",
      category: "Wordy Preposition",
      original: "Technicians calibrated every microphone prior to the start of the chamber test.",
      redundantSpans: ["prior to the start of"],
      trimmedWords: ["prior", "to", "the", "start", "of"],
      options: [
        {
          id: "opt-best",
          text: "Technicians calibrated every microphone before the chamber test.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Before" replaces five words ("prior to the start of").'
        },
        {
          id: "opt-wordy",
          text: "Technicians calibrated every microphone previous to the chamber test.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still wordy",
          explanation: '"Previous to" is stiff and wordier than "before".'
        },
        {
          id: "opt-drop",
          text: "Technicians calibrated microphones before the test.",
          isOptimal: false,
          meaningScore: 56,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "every" and "chamber".'
        },
        {
          id: "opt-gram",
          text: "Technicians calibrated every microphones before the chamber test.",
          isOptimal: false,
          meaningScore: 46,
          failureTag: "Broken grammar",
          explanation: '"Every" must pair with singular "microphone".'
        }
      ]
    },
    {
      id: "revert-back",
      journalTag: "NETWORKS",
      category: "Redundancy",
      original: "The router automatically reverted back to factory firmware after the outage.",
      redundantSpans: ["back"],
      trimmedWords: ["back"],
      options: [
        {
          id: "opt-best",
          text: "The router automatically reverted to factory firmware after the outage.",
          isOptimal: true,
          meaningScore: 100,
          failureTag: "Optimal",
          explanation: '"Revert" already means return to a previous state.'
        },
        {
          id: "opt-red",
          text: "The router automatically reverted back again to factory firmware after the outage.",
          isOptimal: false,
          meaningScore: 100,
          failureTag: "Still redundant",
          explanation: 'Added even more redundancy ("back again").'
        },
        {
          id: "opt-drop",
          text: "The router reverted to firmware after the outage.",
          isOptimal: false,
          meaningScore: 52,
          failureTag: "Dropped key meaning",
          explanation: 'Dropped "automatically" and "factory".'
        },
        {
          id: "opt-gram",
          text: "The router automatic reverted to factory firmware after the outage.",
          isOptimal: false,
          meaningScore: 46,
          failureTag: "Broken grammar",
          explanation: 'Needs adverb "automatically" rather than adjective "automatic".'
        }
      ]
    }
  ];

  // src/scaleCanvas.ts
  var CONFETTI_COLORS = [
    { text: "#FAF6EE", bg: "#B91C1C" },
    // editorial crimson
    { text: "#1C1917", bg: "#EAB308" },
    // brass gold
    { text: "#FAF6EE", bg: "#1C1917" },
    // newsprint ink
    { text: "#1C1917", bg: "#E7DFD1" },
    // archival paper
    { text: "#FAF6EE", bg: "#0F766E" }
    // proofreader teal
  ];
  var ScaleCanvasRenderer = class {
    canvas;
    ctx;
    bgImage = null;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    // Stage rectangle where the balance scale sits (updated from DOM #scale-stage)
    stageRect = { x: 0, y: 210, width: 1280, height: 220 };
    // Spring physics for the balance beam
    angle = 0.08;
    angularVel = 0;
    targetAngle = 0.08;
    idleTime = 0;
    shakeTime = 0;
    balanceGlow = 0;
    flashColor = "";
    flashAlpha = 0;
    visualState = {
      originalWords: 12,
      previewWords: null,
      previewLabel: null,
      verdict: "idle",
      verdictText: "",
      meaningPct: null,
      wordCountDisplay: 12
    };
    confetti = [];
    splatters = [];
    callouts = [];
    stamp = {
      active: false,
      label: "APPROVED",
      sublabel: "CONCISE",
      elapsed: 0,
      duration: 1.05,
      x: 640,
      y: 320,
      rotation: -0.14,
      color: "#B91C1C"
    };
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      const img = new Image();
      img.src = "assets/backgrounds/copy_desk.png";
      img.onload = () => {
        this.bgImage = img;
        this.bgLoaded = true;
      };
      this.resize();
    }
    resize(stageEl) {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        if (rect.width > 40 && rect.height > 40) {
          this.stageRect = {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height
          };
          return;
        }
      }
      this.stageRect = {
        x: 0,
        y: this.height * 0.28,
        width: this.width,
        height: this.height * 0.3
      };
    }
    setStageRect(rect) {
      if (rect.width > 40 && rect.height > 40) {
        this.stageRect = rect;
      }
    }
    setScaleState(state) {
      this.visualState = state;
      if (state.verdict === "balanced") {
        this.targetAngle = 0;
        this.balanceGlow = 1;
      } else if (state.verdict === "overweight") {
        this.targetAngle = 0.29;
        this.shakeTime = 0.34;
        this.flashColor = "#B91C1C";
        this.flashAlpha = 0.16;
      } else if (state.verdict === "underweight") {
        this.targetAngle = -0.29;
        this.shakeTime = 0.34;
        this.flashColor = "#B91C1C";
        this.flashAlpha = 0.16;
      } else if (state.verdict === "preview" && state.previewWords !== null) {
        const ratio = (state.previewWords - state.originalWords) / Math.max(1, state.originalWords);
        this.targetAngle = Math.max(-0.16, Math.min(0.22, 0.14 + ratio * 0.55));
      } else {
        this.targetAngle = 0.14;
      }
    }
    triggerStamp(label, sublabel, color = "#B91C1C") {
      const cx = this.stageRect.x + this.stageRect.width * 0.5;
      const cy = this.stageRect.y + this.stageRect.height * 0.48;
      this.stamp = {
        active: true,
        label,
        sublabel,
        elapsed: 0,
        duration: 1.05,
        x: cx,
        y: cy,
        rotation: -0.14 + (Math.random() - 0.5) * 0.08,
        color
      };
      this.flashColor = "#15803D";
      this.flashAlpha = 0.12;
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 210;
        this.splatters.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 36,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 35,
          radius: 2 + Math.random() * 4.5,
          alpha: 0.85,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35
        });
      }
    }
    spawnConfettiLetters(words, originY) {
      const rawChars = words.join(" ").replace(/[^A-Za-z0-9]/g, "").toUpperCase().split("");
      const chars = rawChars.length > 0 ? rawChars : ["C", "U", "T", "!"];
      const count = Math.min(34, Math.max(14, chars.length * 2));
      const cx = this.stageRect.x + this.stageRect.width * 0.5;
      const startY = originY ?? Math.max(96, this.stageRect.y - 16);
      for (let i = 0; i < count; i++) {
        const char = chars[i % chars.length];
        const palette = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const spreadX = (Math.random() - 0.5) * Math.min(360, this.width * 0.45);
        this.confetti.push({
          char,
          x: cx + spreadX,
          y: startY + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 260,
          vy: -140 - Math.random() * 220,
          rotation: (Math.random() - 0.5) * 0.8,
          vRot: (Math.random() - 0.5) * 7.5,
          size: 16 + Math.random() * 10,
          color: palette.text,
          bgColor: palette.bg,
          alpha: 1,
          life: 0,
          maxLife: 1.35 + Math.random() * 0.65,
          flutterPhase: Math.random() * Math.PI * 2
        });
      }
    }
    spawnCallout(text, color, offsetX = 0, offsetY = 0) {
      const cx = this.stageRect.x + this.stageRect.width * 0.5 + offsetX;
      const cy = this.stageRect.y + this.stageRect.height * 0.35 + offsetY;
      this.callouts.push({
        text,
        x: cx,
        y: cy,
        vy: -58,
        color,
        alpha: 1,
        life: 0,
        maxLife: 1.15,
        scale: 1
      });
    }
    clearEffects() {
      this.confetti = [];
      this.splatters = [];
      this.callouts = [];
      this.stamp.active = false;
      this.balanceGlow = 0;
      this.flashAlpha = 0;
      this.shakeTime = 0;
    }
    update(dt) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      this.idleTime += clampedDt;
      const breathe = this.visualState.verdict === "idle" || this.visualState.verdict === "preview" ? Math.sin(this.idleTime * 2.1) * 0.014 : 0;
      const desired = this.targetAngle + breathe;
      const stiffness = 135;
      const damping = 13.5;
      const force = (desired - this.angle) * stiffness;
      this.angularVel += (force - this.angularVel * damping) * clampedDt;
      this.angle += this.angularVel * clampedDt;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - clampedDt);
      }
      if (this.balanceGlow > 0) {
        this.balanceGlow = Math.max(0, this.balanceGlow - clampedDt * 1.1);
      }
      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - clampedDt * 0.55);
      }
      if (this.stamp.active) {
        this.stamp.elapsed += clampedDt;
        if (this.stamp.elapsed >= this.stamp.duration) {
          this.stamp.active = false;
        }
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += clampedDt;
        if (c.life >= c.maxLife) {
          this.confetti.splice(i, 1);
          continue;
        }
        c.vy += 420 * clampedDt;
        c.vx *= 1 - 0.85 * clampedDt;
        c.x += (c.vx + Math.sin(this.idleTime * 7 + c.flutterPhase) * 32) * clampedDt;
        c.y += c.vy * clampedDt;
        c.rotation += c.vRot * clampedDt;
        const t = c.life / c.maxLife;
        c.alpha = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
      }
      for (let i = this.splatters.length - 1; i >= 0; i--) {
        const s = this.splatters[i];
        s.life += clampedDt;
        if (s.life >= s.maxLife) {
          this.splatters.splice(i, 1);
          continue;
        }
        s.vx *= 1 - 4.2 * clampedDt;
        s.vy = s.vy * (1 - 4.2 * clampedDt) + 180 * clampedDt;
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.alpha = Math.max(0, 0.85 * (1 - s.life / s.maxLife));
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const f = this.callouts[i];
        f.life += clampedDt;
        if (f.life >= f.maxLife) {
          this.callouts.splice(i, 1);
          continue;
        }
        f.y += f.vy * clampedDt;
        f.vy *= 1 - 1.5 * clampedDt;
        const t = f.life / f.maxLife;
        f.alpha = t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.45) : 1;
        f.scale = t < 0.14 ? 0.85 + t / 0.14 * 0.22 : 1.02;
      }
    }
    render(showScale) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackground(ctx);
      if (showScale) {
        this.drawBalanceScale(ctx);
      }
      if (this.flashAlpha > 2e-3) {
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillRect(0, 0, this.width, this.height);
        ctx.globalAlpha = 1;
      }
      this.drawSplatters(ctx);
      this.drawStamp(ctx);
      this.drawConfetti(ctx);
      this.drawCallouts(ctx);
      ctx.restore();
    }
    drawBackground(ctx) {
      ctx.fillStyle = "#F3ECE0";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgLoaded && this.bgImage) {
        const iw = this.bgImage.naturalWidth || 2048;
        const ih = this.bgImage.naturalHeight || 1024;
        const scale = Math.max(this.width / iw, this.height / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (this.width - dw) * 0.5;
        const dy = (this.height - dh) * 0.5;
        ctx.drawImage(this.bgImage, dx, dy, dw, dh);
      }
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.45,
        Math.min(this.width, this.height) * 0.25,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.78
      );
      grad.addColorStop(0, "rgba(255, 250, 240, 0.08)");
      grad.addColorStop(1, "rgba(42, 31, 21, 0.16)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawBalanceScale(ctx) {
      const r = this.stageRect;
      const cx = r.x + r.width * 0.5;
      const compact = r.height < 155 || this.width < 680;
      const scaleFactor = Math.min(
        1.15,
        Math.max(0.56, Math.min(r.width / 560, r.height / 185))
      );
      const shakeX = this.shakeTime > 0 ? Math.sin(this.shakeTime * 55) * 6 * (this.shakeTime / 0.34) : 0;
      const baseY = r.y + r.height * 0.86;
      const pivotY = baseY - 104 * scaleFactor;
      const beamHalf = 158 * scaleFactor;
      const chainLen = 58 * scaleFactor;
      const panWidth = 108 * scaleFactor;
      ctx.save();
      ctx.translate(cx + shakeX, 0);
      ctx.strokeStyle = "rgba(28, 25, 23, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-beamHalf * 1.35, baseY + 6 * scaleFactor);
      ctx.lineTo(beamHalf * 1.35, baseY + 6 * scaleFactor);
      ctx.stroke();
      const dialRadius = 46 * scaleFactor;
      ctx.save();
      ctx.translate(0, pivotY);
      ctx.strokeStyle = "rgba(28, 25, 23, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, dialRadius, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        const a = -Math.PI * 0.5 + i * 0.13;
        const inner = i === 0 ? dialRadius - 9 * scaleFactor : dialRadius - 5 * scaleFactor;
        ctx.strokeStyle = i === 0 ? "#B91C1C" : "rgba(28, 25, 23, 0.35)";
        ctx.lineWidth = i === 0 ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * (dialRadius + 2), Math.sin(a) * (dialRadius + 2));
        ctx.stroke();
      }
      if (this.balanceGlow > 0.01) {
        ctx.fillStyle = `rgba(21, 128, 61, ${this.balanceGlow * 0.22})`;
        ctx.beginPath();
        ctx.arc(0, 0, dialRadius * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const baseW = 112 * scaleFactor;
      const baseH = 14 * scaleFactor;
      ctx.fillStyle = "#292524";
      ctx.beginPath();
      ctx.roundRect(-baseW * 0.5, baseY - baseH * 0.5, baseW, baseH, 5 * scaleFactor);
      ctx.fill();
      ctx.fillStyle = "#B48A3C";
      ctx.fillRect(-baseW * 0.42, baseY - baseH * 0.5, baseW * 0.84, 3 * scaleFactor);
      ctx.fillStyle = "#1C1917";
      ctx.beginPath();
      ctx.moveTo(-12 * scaleFactor, baseY - baseH * 0.5);
      ctx.lineTo(-5.5 * scaleFactor, pivotY);
      ctx.lineTo(5.5 * scaleFactor, pivotY);
      ctx.lineTo(12 * scaleFactor, baseY - baseH * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#C99E4B";
      ctx.beginPath();
      ctx.moveTo(0, pivotY - 12 * scaleFactor);
      ctx.lineTo(-10 * scaleFactor, pivotY + 8 * scaleFactor);
      ctx.lineTo(10 * scaleFactor, pivotY + 8 * scaleFactor);
      ctx.closePath();
      ctx.fill();
      const cosA = Math.cos(this.angle);
      const sinA = Math.sin(this.angle);
      const leftX = -beamHalf * cosA;
      const leftY = pivotY - beamHalf * sinA;
      const rightX = beamHalf * cosA;
      const rightY = pivotY + beamHalf * sinA;
      ctx.save();
      ctx.translate(0, pivotY);
      ctx.rotate(this.angle);
      const needleColor = this.visualState.verdict === "balanced" ? "#15803D" : this.visualState.verdict === "overweight" || this.visualState.verdict === "underweight" ? "#B91C1C" : "#1C1917";
      ctx.strokeStyle = needleColor;
      ctx.lineWidth = 2.6 * scaleFactor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -dialRadius + 4 * scaleFactor);
      ctx.stroke();
      const beamGrad = ctx.createLinearGradient(0, -5 * scaleFactor, 0, 5 * scaleFactor);
      beamGrad.addColorStop(0, "#D4AF5A");
      beamGrad.addColorStop(0.5, "#A1792E");
      beamGrad.addColorStop(1, "#6E501B");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.roundRect(-beamHalf - 6 * scaleFactor, -4.5 * scaleFactor, (beamHalf + 6 * scaleFactor) * 2, 9 * scaleFactor, 4 * scaleFactor);
      ctx.fill();
      ctx.strokeStyle = "#1C1917";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#1C1917";
      ctx.beginPath();
      ctx.arc(-beamHalf, 0, 5.5 * scaleFactor, 0, Math.PI * 2);
      ctx.arc(beamHalf, 0, 5.5 * scaleFactor, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#FAF6EE";
      ctx.strokeStyle = "#1C1917";
      ctx.lineWidth = 2.2 * scaleFactor;
      ctx.beginPath();
      ctx.arc(0, pivotY, 7.5 * scaleFactor, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      this.drawPan(
        ctx,
        leftX,
        leftY,
        chainLen,
        panWidth,
        scaleFactor,
        "left",
        compact
      );
      this.drawPan(
        ctx,
        rightX,
        rightY,
        chainLen,
        panWidth,
        scaleFactor,
        "right",
        compact
      );
      const statusText = this.visualState.verdictText;
      if (statusText) {
        const pillFontSize = Math.max(11, Math.round(11.5 * scaleFactor));
        ctx.font = `700 ${pillFontSize}px "Space Mono", monospace`;
        const tw = ctx.measureText(statusText).width;
        const pw = tw + 22 * scaleFactor;
        const ph = 22 * scaleFactor;
        const py = baseY + 12 * scaleFactor;
        let pillBg = "#292524";
        let pillFg = "#FAF6EE";
        if (this.visualState.verdict === "balanced") {
          pillBg = "#15803D";
        } else if (this.visualState.verdict === "overweight" || this.visualState.verdict === "underweight") {
          pillBg = "#B91C1C";
        } else if (this.visualState.verdict === "preview") {
          pillBg = "#78350F";
        }
        ctx.fillStyle = pillBg;
        ctx.beginPath();
        ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 4);
        ctx.fill();
        ctx.fillStyle = pillFg;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(statusText, 0, py + 0.5);
      }
      ctx.restore();
    }
    drawPan(ctx, anchorX, anchorY, chainLen, panWidth, s, side, compact) {
      const sway = -this.angularVel * 0.045;
      const panY = anchorY + chainLen;
      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.rotate(sway);
      ctx.strokeStyle = "#57534E";
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-panWidth * 0.42, chainLen);
      ctx.moveTo(0, 0);
      ctx.lineTo(panWidth * 0.42, chainLen);
      ctx.stroke();
      if (side === "left") {
        this.drawMeaningWeights(ctx, 0, chainLen, panWidth, s);
      } else {
        this.drawWordWeights(ctx, 0, chainLen, panWidth, s);
      }
      const trayGrad = ctx.createLinearGradient(0, chainLen - 2, 0, chainLen + 11 * s);
      trayGrad.addColorStop(0, "#D4AF5A");
      trayGrad.addColorStop(1, "#8C6621");
      ctx.fillStyle = trayGrad;
      ctx.strokeStyle = "#1C1917";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-panWidth * 0.5, chainLen);
      ctx.lineTo(panWidth * 0.5, chainLen);
      ctx.quadraticCurveTo(panWidth * 0.38, chainLen + 12 * s, 0, chainLen + 12 * s);
      ctx.quadraticCurveTo(-panWidth * 0.38, chainLen + 12 * s, -panWidth * 0.5, chainLen);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const labelFont = Math.max(10, Math.round((compact ? 10 : 11.5) * s));
      ctx.font = `700 ${labelFont}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#1C1917";
      if (side === "left") {
        const mText = this.visualState.meaningPct !== null ? `MEANING ${this.visualState.meaningPct}%` : "MEANING";
        ctx.fillText(mText, 0, chainLen + 15 * s);
      } else {
        const wCount = this.visualState.previewWords ?? this.visualState.wordCountDisplay;
        ctx.fillText(`${wCount} WORDS`, 0, chainLen + 15 * s);
      }
      ctx.restore();
      void panY;
    }
    drawMeaningWeights(ctx, cx, trayY, panWidth, s) {
      const pct = this.visualState.meaningPct;
      const isLost = this.visualState.verdict === "underweight";
      const isBalanced = this.visualState.verdict === "balanced";
      const sealW = panWidth * 0.52;
      const sealH = 26 * s;
      ctx.fillStyle = isLost ? "#FEE2E2" : isBalanced ? "#DCFCE7" : "#FAF6EE";
      ctx.strokeStyle = isLost ? "#B91C1C" : isBalanced ? "#15803D" : "#1C1917";
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.roundRect(cx - sealW * 0.5, trayY - sealH, sealW, sealH, 4 * s);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#A1792E";
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(cx, trayY - sealH - 3 * s, 5 * s, Math.PI, 0);
      ctx.stroke();
      const fontSz = Math.max(10, Math.round(12 * s));
      ctx.font = `700 ${fontSz}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isLost ? "#B91C1C" : isBalanced ? "#15803D" : "#292524";
      const label = pct === null ? "100%?" : `${pct}%`;
      ctx.fillText(label, cx, trayY - sealH * 0.5 + 1);
    }
    drawWordWeights(ctx, cx, trayY, panWidth, s) {
      const words = this.visualState.previewWords ?? this.visualState.wordCountDisplay;
      const orig = Math.max(1, this.visualState.originalWords);
      const blocks = Math.max(2, Math.min(8, Math.round(words / orig * 6)));
      const isHeavy = this.visualState.verdict === "overweight";
      const isBalanced = this.visualState.verdict === "balanced";
      const cols = 3;
      const bw = panWidth * 0.72 / cols;
      const bh = 9 * s;
      const gap = 2 * s;
      for (let i = 0; i < blocks; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const bx = cx - (cols * bw + (cols - 1) * gap) * 0.5 + col * (bw + gap);
        const by = trayY - (row + 1) * (bh + gap);
        ctx.fillStyle = isHeavy ? "#B91C1C" : isBalanced ? "#15803D" : row >= 1 ? "#57534E" : "#292524";
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 2 * s);
        ctx.fill();
      }
    }
    drawStamp(ctx) {
      if (!this.stamp.active) return;
      const t = this.stamp.elapsed / this.stamp.duration;
      let scale = 1;
      let alpha = 0.94;
      if (t < 0.14) {
        const p = t / 0.14;
        scale = 1.9 - 0.96 * (1 - Math.pow(1 - p, 3));
        alpha = Math.min(0.95, p * 1.4);
      } else if (t < 0.22) {
        const p = (t - 0.14) / 0.08;
        scale = 0.94 + 0.06 * p;
      } else if (t > 0.72) {
        alpha = Math.max(0, 0.94 * (1 - (t - 0.72) / 0.28));
      }
      ctx.save();
      ctx.translate(this.stamp.x, this.stamp.y);
      ctx.rotate(this.stamp.rotation);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      const w = 232;
      const h = 76;
      ctx.fillStyle = "rgba(250, 246, 238, 0.9)";
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 8);
      ctx.fill();
      ctx.strokeStyle = this.stamp.color;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 8);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-w * 0.5 + 6, -h * 0.5 + 6, w - 12, h - 12, 4);
      ctx.stroke();
      ctx.fillStyle = this.stamp.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '700 30px "Space Mono", monospace';
      ctx.fillText(this.stamp.label, 0, -7);
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillText(this.stamp.sublabel, 0, 20);
      ctx.restore();
    }
    drawSplatters(ctx) {
      for (const s of this.splatters) {
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = "#B91C1C";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawConfetti(ctx) {
      for (const c of this.confetti) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.globalAlpha = c.alpha;
        const box = c.size * 1.38;
        ctx.fillStyle = c.bgColor;
        ctx.strokeStyle = "rgba(28, 25, 23, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-box * 0.5, -box * 0.5, box, box, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c.color;
        ctx.font = `700 ${Math.round(c.size)}px "Space Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(c.char, 0, 1);
        ctx.restore();
      }
    }
    drawCallouts(ctx) {
      for (const f of this.callouts) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.scale, f.scale);
        ctx.globalAlpha = f.alpha;
        ctx.font = '700 22px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(250, 246, 238, 0.92)";
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
      }
    }
  };

  // src/main.ts
  var SHIFT_DURATION = 60;
  var TIME_BONUS_BASE = 3;
  var TIME_BONUS_STREAK = 4;
  var TIME_PENALTY = 3;
  var CORRECT_ADVANCE_DELAY = 1.08;
  var WRONG_COOLDOWN_DELAY = 0.85;
  var DEFAULT_STATS = {
    highScore: 0,
    bestStreak: 0,
    totalEdited: 0,
    totalWordsTrimmed: 0
  };
  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function highlightOriginalDiff(original, spans) {
    let html = escapeHtml(original);
    for (const span of spans) {
      const escapedSpan = escapeHtml(span);
      const pattern = new RegExp(`(${escapedSpan.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "i");
      html = html.replace(pattern, '<del class="diff-cut">$1</del>');
    }
    return html;
  }
  var BrevityFulcrumGame = class {
    renderer;
    audio;
    // DOM references
    stageEl;
    titleOverlay;
    gameoverOverlay;
    hudBar;
    deskMain;
    timerValueEl;
    scoreValueEl;
    accuracyValueEl;
    streakValueEl;
    muteBtn;
    journalTagEl;
    categoryTagEl;
    originalWordsEl;
    originalSentenceEl;
    feedbackBannerEl;
    optionsGridEl;
    optionButtons = [];
    titleBestEl;
    titleControlHintEl;
    startBtn;
    restartBtn;
    summaryScoreEl;
    summaryRecordBadgeEl;
    summaryEditedEl;
    summaryAccuracyEl;
    summaryStreakEl;
    summaryWordsEl;
    // Game state
    screen = "title";
    paused = false;
    timeLeft = SHIFT_DURATION;
    lastWholeSecond = SHIFT_DURATION;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    attemptsCount = 0;
    wordsTrimmed = 0;
    deck = [];
    puzzleIndex = 0;
    currentPuzzle = PUZZLE_BANK[0];
    currentOptions = [];
    locked = false;
    pendingAdvanceTimer = 0;
    pendingUnlockTimer = 0;
    hoveredIndex = null;
    gamepadIndex = 0;
    prevGamepadButtons = [];
    isTouchDevice = false;
    lifetime = { ...DEFAULT_STATS };
    lastRafTime = 0;
    rafId = 0;
    constructor() {
      const canvas = document.getElementById("desk-canvas");
      this.renderer = new ScaleCanvasRenderer(canvas);
      this.audio = new DeskAudio();
      this.stageEl = document.getElementById("scale-stage");
      this.titleOverlay = document.getElementById("title-overlay");
      this.gameoverOverlay = document.getElementById("gameover-overlay");
      this.hudBar = document.getElementById("hud-bar");
      this.deskMain = document.getElementById("desk-main");
      this.timerValueEl = document.getElementById("hud-timer");
      this.scoreValueEl = document.getElementById("hud-score");
      this.accuracyValueEl = document.getElementById("hud-accuracy");
      this.streakValueEl = document.getElementById("hud-streak");
      this.muteBtn = document.getElementById("btn-mute");
      this.journalTagEl = document.getElementById("journal-tag");
      this.categoryTagEl = document.getElementById("category-tag");
      this.originalWordsEl = document.getElementById("original-words");
      this.originalSentenceEl = document.getElementById("original-sentence");
      this.feedbackBannerEl = document.getElementById("feedback-banner");
      this.optionsGridEl = document.getElementById("options-grid");
      this.titleBestEl = document.getElementById("title-best");
      this.titleControlHintEl = document.getElementById("title-control-hint");
      this.startBtn = document.getElementById("btn-start");
      this.restartBtn = document.getElementById("btn-restart");
      this.summaryScoreEl = document.getElementById("summary-score");
      this.summaryRecordBadgeEl = document.getElementById("summary-record");
      this.summaryEditedEl = document.getElementById("summary-edited");
      this.summaryAccuracyEl = document.getElementById("summary-accuracy");
      this.summaryStreakEl = document.getElementById("summary-streak");
      this.summaryWordsEl = document.getElementById("summary-words");
      this.isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      if (this.isTouchDevice) {
        this.titleControlHintEl.textContent = "Tap the sharpest phrasing to balance the scale";
      }
      this.optionButtons = Array.from(
        this.optionsGridEl.querySelectorAll(".option-card")
      );
      this.bindEvents();
      this.hydrateStorage();
      this.syncStageLayout();
      this.updateMuteButton();
      this.registerWindowHandle();
      this.lastRafTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateStorage() {
      try {
        const saved = await loadState("brevity_stats", DEFAULT_STATS);
        if (saved && typeof saved === "object") {
          this.lifetime = {
            highScore: Number.isFinite(saved.highScore) ? saved.highScore : 0,
            bestStreak: Number.isFinite(saved.bestStreak) ? saved.bestStreak : 0,
            totalEdited: Number.isFinite(saved.totalEdited) ? saved.totalEdited : 0,
            totalWordsTrimmed: Number.isFinite(saved.totalWordsTrimmed) ? saved.totalWordsTrimmed : 0
          };
          this.renderTitleBest();
        }
      } catch {
      }
    }
    renderTitleBest() {
      if (this.lifetime.highScore > 0) {
        this.titleBestEl.textContent = `DESK RECORD: ${this.lifetime.highScore} PTS  \u2022  BEST STREAK: ${this.lifetime.bestStreak}`;
        this.titleBestEl.classList.remove("hidden");
      } else {
        this.titleBestEl.classList.add("hidden");
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.startShift();
      });
      this.titleOverlay.addEventListener("click", () => {
        this.startShift();
      });
      this.restartBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.startShift();
      });
      this.muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.optionButtons.forEach((btn, idx) => {
        btn.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "mouse" && this.screen === "playing" && !this.locked) {
            this.previewOption(idx);
          }
        });
        btn.addEventListener("pointerleave", (e) => {
          if (e.pointerType === "mouse" && this.screen === "playing" && !this.locked) {
            this.clearPreview();
          }
        });
        btn.addEventListener("click", () => {
          if (this.screen === "playing") {
            this.selectOption(idx);
          }
        });
      });
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("orientationchange", this.handleResize);
    }
    handleResize = () => {
      this.syncStageLayout();
    };
    syncStageLayout() {
      this.renderer.resize(this.stageEl);
      if (this.screen === "playing") {
        const rect = this.stageEl.getBoundingClientRect();
        this.renderer.setStageRect({
          x: rect.left,
          y: rect.top,
          width: rect.width,
          height: rect.height
        });
      } else {
        this.renderer.setStageRect({
          x: 0,
          y: window.innerHeight * 0.05,
          width: window.innerWidth,
          height: window.innerHeight * 0.34
        });
      }
    }
    handleKeyDown = (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === "m") {
        this.audio.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.screen === "title" || this.screen === "gameover") {
        if (key === "enter" || key === " ") {
          e.preventDefault();
          this.startShift();
        }
        return;
      }
      if (this.screen === "playing") {
        const map = {
          "1": 0,
          a: 0,
          "2": 1,
          b: 1,
          "3": 2,
          c: 2,
          "4": 3,
          d: 3
        };
        if (key in map) {
          e.preventDefault();
          this.selectOption(map[key]);
        }
      }
    };
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (this.screen === "title" || this.screen === "gameover") {
        if (justPressed(0) || justPressed(9)) {
          this.startShift();
        }
      } else if (this.screen === "playing" && !this.locked) {
        let moved = false;
        if (justPressed(12)) {
          this.gamepadIndex = (this.gamepadIndex + 2) % 4;
          moved = true;
        } else if (justPressed(13)) {
          this.gamepadIndex = (this.gamepadIndex + 2) % 4;
          moved = true;
        } else if (justPressed(14)) {
          this.gamepadIndex = this.gamepadIndex % 2 === 1 ? this.gamepadIndex - 1 : this.gamepadIndex + 1;
          moved = true;
        } else if (justPressed(15)) {
          this.gamepadIndex = this.gamepadIndex % 2 === 0 ? this.gamepadIndex + 1 : this.gamepadIndex - 1;
          moved = true;
        }
        if (moved) {
          this.optionButtons[this.gamepadIndex]?.focus();
          this.previewOption(this.gamepadIndex);
        }
        if (justPressed(0)) {
          this.selectOption(this.gamepadIndex);
        }
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    startShift() {
      this.audio.startBgm();
      this.audio.playPaper();
      this.screen = "playing";
      this.paused = false;
      this.timeLeft = SHIFT_DURATION;
      this.lastWholeSecond = SHIFT_DURATION;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.correctCount = 0;
      this.attemptsCount = 0;
      this.wordsTrimmed = 0;
      this.locked = false;
      this.pendingAdvanceTimer = 0;
      this.pendingUnlockTimer = 0;
      this.hoveredIndex = null;
      this.deck = shuffleArray(PUZZLE_BANK);
      this.puzzleIndex = 0;
      this.renderer.clearEffects();
      this.titleOverlay.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.deskMain.classList.remove("hidden");
      this.loadPuzzle(0);
      this.updateHud();
      requestAnimationFrame(() => this.syncStageLayout());
      this.syncStageLayout();
    }
    loadPuzzle(index) {
      if (index >= this.deck.length) {
        const lastId = this.currentPuzzle.id;
        this.deck = shuffleArray(PUZZLE_BANK);
        if (this.deck[0].id === lastId && this.deck.length > 1) {
          [this.deck[0], this.deck[1]] = [this.deck[1], this.deck[0]];
        }
        this.puzzleIndex = 0;
      } else {
        this.puzzleIndex = index;
      }
      this.currentPuzzle = this.deck[this.puzzleIndex];
      const letters = ["A", "B", "C", "D"];
      const shuffledOpts = shuffleArray(this.currentPuzzle.options);
      this.currentOptions = shuffledOpts.map((opt, idx) => ({
        ...opt,
        letter: letters[idx],
        wordCount: countWords(opt.text)
      }));
      const origWords = countWords(this.currentPuzzle.original);
      this.journalTagEl.textContent = this.currentPuzzle.journalTag;
      this.categoryTagEl.textContent = this.currentPuzzle.category.toUpperCase();
      this.originalWordsEl.textContent = `${origWords} WORDS`;
      this.originalSentenceEl.textContent = this.currentPuzzle.original;
      this.feedbackBannerEl.className = "feedback-banner idle";
      this.feedbackBannerEl.textContent = this.isTouchDevice ? "Tap the shortest complete phrasing that keeps 100% meaning" : "Hover to weigh word count \u2022 Click or press 1\u20134 to stamp your edit";
      this.optionButtons.forEach((btn, idx) => {
        const opt = this.currentOptions[idx];
        btn.className = "option-card";
        btn.disabled = false;
        const keyBadge = btn.querySelector(".opt-key");
        const countBadge = btn.querySelector(".opt-words");
        const textEl = btn.querySelector(".opt-text");
        keyBadge.textContent = this.isTouchDevice ? opt.letter : `${opt.letter} \xB7 ${idx + 1}`;
        countBadge.textContent = `${opt.wordCount} words`;
        textEl.textContent = opt.text;
      });
      this.hoveredIndex = null;
      this.renderer.setScaleState({
        originalWords: origWords,
        previewWords: null,
        previewLabel: null,
        verdict: "idle",
        verdictText: `ORIGINAL: ${origWords} WORDS (BLOATED)`,
        meaningPct: null,
        wordCountDisplay: origWords
      });
    }
    previewOption(index) {
      if (this.locked || this.screen !== "playing") return;
      const opt = this.currentOptions[index];
      if (!opt) return;
      if (this.hoveredIndex !== index) {
        this.hoveredIndex = index;
        this.audio.playHover();
      }
      const origWords = countWords(this.currentPuzzle.original);
      const diff = origWords - opt.wordCount;
      const diffStr = diff > 0 ? `-${diff} WORDS` : diff === 0 ? "SAME LENGTH" : `+${Math.abs(diff)} WORDS`;
      this.renderer.setScaleState({
        originalWords: origWords,
        previewWords: opt.wordCount,
        previewLabel: opt.letter,
        verdict: "preview",
        verdictText: `OPTION ${opt.letter}: ${opt.wordCount} WORDS (${diffStr})`,
        meaningPct: null,
        wordCountDisplay: opt.wordCount
      });
    }
    clearPreview() {
      if (this.locked || this.screen !== "playing") return;
      this.hoveredIndex = null;
      const origWords = countWords(this.currentPuzzle.original);
      this.renderer.setScaleState({
        originalWords: origWords,
        previewWords: null,
        previewLabel: null,
        verdict: "idle",
        verdictText: `ORIGINAL: ${origWords} WORDS (BLOATED)`,
        meaningPct: null,
        wordCountDisplay: origWords
      });
    }
    selectOption(index) {
      if (this.screen !== "playing" || this.locked) return;
      const opt = this.currentOptions[index];
      if (!opt) return;
      this.audio.unlockAndLoad();
      this.attemptsCount += 1;
      const origWords = countWords(this.currentPuzzle.original);
      const btn = this.optionButtons[index];
      if (opt.isOptimal) {
        this.locked = true;
        this.correctCount += 1;
        this.streak += 1;
        if (this.streak > this.bestStreak) {
          this.bestStreak = this.streak;
        }
        const trimmedCount = Math.max(1, origWords - opt.wordCount);
        this.wordsTrimmed += trimmedCount;
        const timeBonus = this.streak >= 3 ? TIME_BONUS_STREAK : TIME_BONUS_BASE;
        this.timeLeft = Math.min(99, this.timeLeft + timeBonus);
        const streakMult = Math.min(4, 1 + Math.floor((this.streak - 1) / 2) * 0.5);
        const pts = Math.round((100 + trimmedCount * 20) * streakMult);
        this.score += pts;
        btn.classList.add("correct");
        this.optionButtons.forEach((b, i) => {
          if (i !== index) b.classList.add("dimmed");
        });
        this.originalSentenceEl.innerHTML = highlightOriginalDiff(
          this.currentPuzzle.original,
          this.currentPuzzle.redundantSpans
        );
        this.feedbackBannerEl.className = "feedback-banner success";
        this.feedbackBannerEl.textContent = `TRIMMED ${trimmedCount} WORD${trimmedCount === 1 ? "" : "S"} (+${timeBonus}s) \u2014 ${opt.explanation}`;
        this.renderer.setScaleState({
          originalWords: origWords,
          previewWords: opt.wordCount,
          previewLabel: opt.letter,
          verdict: "balanced",
          verdictText: `BALANCED! ${opt.wordCount} WORDS \xB7 100% MEANING`,
          meaningPct: 100,
          wordCountDisplay: opt.wordCount
        });
        const stampWord = this.streak >= 3 ? "CONCISE!" : "APPROVED";
        const stampSub = `TRIMMED ${trimmedCount} WORD${trimmedCount === 1 ? "" : "S"} \xB7 +${timeBonus}s`;
        this.renderer.triggerStamp(stampWord, stampSub, "#B91C1C");
        const sentenceRect = this.originalSentenceEl.getBoundingClientRect();
        this.renderer.spawnConfettiLetters(
          this.currentPuzzle.trimmedWords,
          sentenceRect.bottom > 0 ? sentenceRect.bottom : void 0
        );
        this.renderer.spawnCallout(`+${timeBonus}s`, "#15803D", -78, -14);
        this.renderer.spawnCallout(`+${pts}`, "#B91C1C", 78, -14);
        this.audio.playStamp();
        this.audio.playConfetti();
        navigator.vibrate?.(18);
        this.pendingAdvanceTimer = CORRECT_ADVANCE_DELAY;
      } else {
        this.locked = true;
        this.streak = 0;
        this.timeLeft = Math.max(0, this.timeLeft - TIME_PENALTY);
        btn.classList.add("wrong");
        btn.disabled = true;
        const isOverweight = opt.meaningScore >= 90;
        this.feedbackBannerEl.className = "feedback-banner error";
        this.feedbackBannerEl.textContent = `${opt.failureTag.toUpperCase()} (-${TIME_PENALTY}s) \u2014 ${opt.explanation}`;
        this.renderer.setScaleState({
          originalWords: origWords,
          previewWords: opt.wordCount,
          previewLabel: opt.letter,
          verdict: isOverweight ? "overweight" : "underweight",
          verdictText: isOverweight ? `OVERWEIGHT: ${opt.failureTag.toUpperCase()}` : `${opt.failureTag.toUpperCase()}!`,
          meaningPct: opt.meaningScore,
          wordCountDisplay: opt.wordCount
        });
        this.renderer.spawnCallout(`-${TIME_PENALTY}s`, "#B91C1C", 0, -10);
        this.audio.playReject();
        navigator.vibrate?.([12, 30, 12]);
        if (this.timeLeft <= 0) {
          this.finishShift();
        } else {
          this.pendingUnlockTimer = WRONG_COOLDOWN_DELAY;
        }
      }
      this.updateHud();
    }
    finishShift() {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      this.locked = true;
      this.timeLeft = 0;
      this.pendingAdvanceTimer = 0;
      this.pendingUnlockTimer = 0;
      this.audio.stopBgm();
      this.audio.playShiftEnd();
      const isNewRecord = this.score > this.lifetime.highScore && this.score > 0;
      this.lifetime = {
        highScore: Math.max(this.lifetime.highScore, this.score),
        bestStreak: Math.max(this.lifetime.bestStreak, this.bestStreak),
        totalEdited: this.lifetime.totalEdited + this.correctCount,
        totalWordsTrimmed: this.lifetime.totalWordsTrimmed + this.wordsTrimmed
      };
      saveState("brevity_stats", this.lifetime).catch(() => {
      });
      const acc = this.getAccuracy();
      this.summaryScoreEl.textContent = String(this.score);
      this.summaryEditedEl.textContent = String(this.correctCount);
      this.summaryAccuracyEl.textContent = `${acc}%`;
      this.summaryStreakEl.textContent = `${this.bestStreak}\xD7`;
      this.summaryWordsEl.textContent = String(this.wordsTrimmed);
      this.summaryRecordBadgeEl.classList.toggle("hidden", !isNewRecord);
      this.gameoverOverlay.classList.remove("hidden");
      this.renderTitleBest();
      this.updateHud();
    }
    getAccuracy() {
      if (this.attemptsCount === 0) return 100;
      return Math.round(this.correctCount / this.attemptsCount * 100);
    }
    updateHud() {
      const secs = Math.max(0, this.timeLeft);
      this.timerValueEl.textContent = `${secs.toFixed(1)}s`;
      this.timerValueEl.classList.toggle("urgent", secs <= 10 && this.screen === "playing");
      this.scoreValueEl.textContent = String(this.score);
      this.accuracyValueEl.textContent = `${this.getAccuracy()}%`;
      this.streakValueEl.textContent = `${this.streak}\xD7`;
      this.streakValueEl.classList.toggle("hot", this.streak >= 3);
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    step(dt) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      if (this.screen === "playing" && !this.paused) {
        if (this.pendingAdvanceTimer > 0) {
          this.pendingAdvanceTimer -= clampedDt;
          if (this.pendingAdvanceTimer <= 0) {
            this.pendingAdvanceTimer = 0;
            this.locked = false;
            this.audio.playPaper();
            this.loadPuzzle(this.puzzleIndex + 1);
          }
        } else {
          this.timeLeft = Math.max(0, this.timeLeft - clampedDt);
          const whole = Math.ceil(this.timeLeft);
          if (whole <= 10 && whole > 0 && whole < this.lastWholeSecond) {
            this.audio.playTick();
          }
          this.lastWholeSecond = whole;
          if (this.pendingUnlockTimer > 0) {
            this.pendingUnlockTimer -= clampedDt;
            if (this.pendingUnlockTimer <= 0) {
              this.pendingUnlockTimer = 0;
              this.locked = false;
            }
          }
          if (this.timeLeft <= 0) {
            this.finishShift();
          }
        }
        this.updateHud();
      }
      this.renderer.update(clampedDt);
    }
    loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastRafTime) / 1e3));
      this.lastRafTime = now;
      this.pollGamepad();
      this.step(dt);
      this.renderer.render(true);
      this.rafId = requestAnimationFrame(this.loop);
    };
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        timeLeft: Math.round(this.timeLeft * 10) / 10,
        streak: this.streak,
        bestStreak: this.bestStreak,
        correctCount: this.correctCount,
        attemptsCount: this.attemptsCount,
        accuracy: this.getAccuracy(),
        wordsTrimmed: this.wordsTrimmed,
        puzzleIndex: this.puzzleIndex,
        puzzleId: this.currentPuzzle.id,
        highScore: this.lifetime.highScore,
        muted: this.audio.isMuted(),
        lives: this.screen === "gameover" ? 0 : 1,
        player: {
          streak: this.streak,
          score: this.score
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
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
          self.renderer.render(true);
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectOption(index) {
          self.selectOption(index);
        },
        startShift() {
          self.startShift();
        }
      };
    }
    destroy() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("keydown", this.handleKeyDown);
      window.removeEventListener("resize", this.handleResize);
      window.removeEventListener("orientationchange", this.handleResize);
      this.audio.dispose();
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    new BrevityFulcrumGame();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcHV6emxlcy50cyIsICIuLi9zcmMvc2NhbGVDYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vbmV3c3Jvb21fYmdtLm1wMycsXG4gIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcC53YXYnLFxuICBjb25mZXR0aTogJ2Fzc2V0cy9hdWRpby9zZnhfY29uZmV0dGkud2F2JyxcbiAgcmVqZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9yZWplY3Qud2F2JyxcbiAgcGFwZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3BhcGVyLndhdicsXG4gIGhvdmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9ob3Zlci53YXYnLFxuICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gIHNoaWZ0RW5kOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGlmdF9lbmQud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBEZXNrQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtUGxheWluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdicmV2aXR5X2Z1bGNydW1fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRMb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmxvYWRlZCB8fCB0aGlzLmxvYWRpbmdQcm9taXNlKSByZXR1cm47XG4gICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWdyXG4gICAgICAubG9hZChTRlhfUEFUSFMpXG4gICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgaWYgKHRoaXMuYmdtUGxheWluZykge1xuICAgICAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDQ1MCB9KTtcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgIC8vIElnbm9yZSBhdWRpbyBsb2FkIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHMgd2l0aG91dCBjb2RlY3NcbiAgICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYmdtUGxheWluZyA9IHRydWU7XG4gICAgdGhpcy51bmxvY2tBbmRMb2FkKCk7XG4gICAgaWYgKHRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA0NTAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0b3BCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5iZ21QbGF5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5tZ3Iuc3RvcEJnbSgzNTApO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdGFtcCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzdGFtcCcsIHsgdm9sdW1lOiAwLjksIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDYwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb25mZXR0aSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjb25mZXR0aScsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDUsIG1pbkdhcE1zOiA4MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UmVqZWN0KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3JlamVjdCcsIHsgdm9sdW1lOiAwLjY4LCBqaXR0ZXI6IDAuMDMsIG1pbkdhcE1zOiA4MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGFwZXIoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncGFwZXInLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogNjAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhvdmVyKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2hvdmVyJywgeyB2b2x1bWU6IDAuMjgsIGppdHRlcjogMC4wNiwgbWluR2FwTXM6IDU1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC40OCwgcmF0ZTogMS4wNSwgbWluR2FwTXM6IDI1MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hpZnRFbmQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc2hpZnRFbmQnLCB7IHZvbHVtZTogMC43OCwgbWluR2FwTXM6IDIwMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMudW5sb2NrQW5kTG9hZCgpO1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQdXp6bGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNvdW50V29yZHModGV4dDogc3RyaW5nKTogbnVtYmVyIHtcbiAgY29uc3QgdHJpbW1lZCA9IHRleHQudHJpbSgpO1xuICBpZiAoIXRyaW1tZWQpIHJldHVybiAwO1xuICByZXR1cm4gdHJpbW1lZC5zcGxpdCgvXFxzKy8pLmxlbmd0aDtcbn1cblxuZXhwb3J0IGNvbnN0IFBVWlpMRV9CQU5LOiBQdXp6bGVbXSA9IFtcbiAge1xuICAgIGlkOiAnYW5udWFsLXllYXJseScsXG4gICAgam91cm5hbFRhZzogJ0VDT05PTUlDUycsXG4gICAgY2F0ZWdvcnk6ICdSZWR1bmRhbmN5JyxcbiAgICBvcmlnaW5hbDogJ1RoZSBjb21taXR0ZWUgcHVibGlzaGVkIGl0cyBhbm51YWwgeWVhcmx5IHJlcG9ydCBvbiBtdW5pY2lwYWwgdHJhbnNpdCBmdW5kaW5nLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsneWVhcmx5J10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ3llYXJseSddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdUaGUgY29tbWl0dGVlIHB1Ymxpc2hlZCBpdHMgYW5udWFsIHJlcG9ydCBvbiBtdW5pY2lwYWwgdHJhbnNpdCBmdW5kaW5nLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdDdXQgXCJ5ZWFybHlcIiBcdTIwMTQgXCJhbm51YWxcIiBhbHJlYWR5IG1lYW5zIG9uY2UgYSB5ZWFyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1yZWQnLFxuICAgICAgICB0ZXh0OiAnVGhlIGNvbW1pdHRlZSBwdWJsaXNoZWQgaXRzIHllYXJseSBhbm51YWwgcmVwb3J0IG9uIG11bmljaXBhbCB0cmFuc2l0IGZ1bmRpbmcuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdTdGlsbCByZWR1bmRhbnQnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1N3YXBwaW5nIFwieWVhcmx5IGFubnVhbFwiIGtlZXBzIHRoZSBleGFjdCBzYW1lIHJlZHVuZGFuY3kuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnVGhlIGNvbW1pdHRlZSBwdWJsaXNoZWQgaXRzIGFubnVhbCByZXBvcnQgb24gdHJhbnNpdC4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDU1LFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcIm11bmljaXBhbFwiIGFuZCBcImZ1bmRpbmdcIiwgY2hhbmdpbmcgdGhlIHJlcG9ydCB0b3BpYy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZ3JhbScsXG4gICAgICAgIHRleHQ6ICdDb21taXR0ZWUgcHVibGlzaGVkIGFubnVhbCByZXBvcnQgbXVuaWNpcGFsIHRyYW5zaXQgZnVuZGluZy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ1LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ01pc3NpbmcgcmVxdWlyZWQgYXJ0aWNsZXMgYW5kIHByZXBvc2l0aW9ucy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZXR1cm5lZC1iYWNrJyxcbiAgICBqb3VybmFsVGFnOiAnQVNUUk9QSFlTSUNTJyxcbiAgICBjYXRlZ29yeTogJ1JlZHVuZGFuY3knLFxuICAgIG9yaWdpbmFsOiAnVGhlIG9yYml0YWwgcHJvYmUgcmV0dXJuZWQgYmFjayBhZ2FpbiB0byB0aGUgbHVuYXIgdHJhbnNmZXIgY29ycmlkb3IuJyxcbiAgICByZWR1bmRhbnRTcGFuczogWydiYWNrJywgJ2FnYWluJ10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ2JhY2snLCAnYWdhaW4nXSxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWJlc3QnLFxuICAgICAgICB0ZXh0OiAnVGhlIG9yYml0YWwgcHJvYmUgcmV0dXJuZWQgdG8gdGhlIGx1bmFyIHRyYW5zZmVyIGNvcnJpZG9yLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIlJldHVybmVkXCIgYWxyZWFkeSBpbXBsaWVzIGdvaW5nIGJhY2sgYWdhaW4uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXJlZCcsXG4gICAgICAgIHRleHQ6ICdUaGUgb3JiaXRhbCBwcm9iZSByZXR1cm5lZCBiYWNrIHRvIHRoZSBsdW5hciB0cmFuc2ZlciBjb3JyaWRvci4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHJlZHVuZGFudCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJSZXR1cm5lZCBiYWNrXCIgaXMgc3RpbGwgYSBjbGFzc2ljIHBsZW9uYXNtLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1kcm9wJyxcbiAgICAgICAgdGV4dDogJ1RoZSBwcm9iZSByZXR1cm5lZCB0byB0aGUgY29ycmlkb3IuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1MixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJvcmJpdGFsXCIgYW5kIFwibHVuYXIgdHJhbnNmZXJcIiBzcGVjaWZpY3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnVGhlIG9yYml0YWwgcHJvYmUgcmV0dXJuaW5nIHRvIHRoZSBsdW5hciB0cmFuc2ZlciBjb3JyaWRvci4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ4LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1NlbnRlbmNlIGZyYWdtZW50IFx1MjAxNCBsYWNrcyBhIGZpbml0ZSBtYWluIHZlcmIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZHVlLXRvLWZhY3QnLFxuICAgIGpvdXJuYWxUYWc6ICdDTElNQVRFIERBVEEnLFxuICAgIGNhdGVnb3J5OiAnV29yZHkgUHJlcG9zaXRpb24nLFxuICAgIG9yaWdpbmFsOiAnR2xhY2lhbCBtZWx0IGFjY2VsZXJhdGVkIGR1ZSB0byB0aGUgZmFjdCB0aGF0IG9jZWFuIHRlbXBlcmF0dXJlcyByb3NlLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnZHVlIHRvIHRoZSBmYWN0IHRoYXQnXSxcbiAgICB0cmltbWVkV29yZHM6IFsnZHVlJywgJ3RvJywgJ3RoZScsICdmYWN0JywgJ3RoYXQnXSxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWJlc3QnLFxuICAgICAgICB0ZXh0OiAnR2xhY2lhbCBtZWx0IGFjY2VsZXJhdGVkIGJlY2F1c2Ugb2NlYW4gdGVtcGVyYXR1cmVzIHJvc2UuJyxcbiAgICAgICAgaXNPcHRpbWFsOiB0cnVlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ09wdGltYWwnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1JlcGxhY2VkIDUtd29yZCBmaWxsZXIgXCJkdWUgdG8gdGhlIGZhY3QgdGhhdFwiIHdpdGggXCJiZWNhdXNlXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXdvcmR5JyxcbiAgICAgICAgdGV4dDogJ0dsYWNpYWwgbWVsdCBhY2NlbGVyYXRlZCBvd2luZyB0byB0aGUgZmFjdCB0aGF0IG9jZWFuIHRlbXBlcmF0dXJlcyByb3NlLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnU3RpbGwgd29yZHknLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiT3dpbmcgdG8gdGhlIGZhY3QgdGhhdFwiIGlzIGp1c3QgYXMgYmxvYXRlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdHbGFjaWFsIG1lbHQgYWNjZWxlcmF0ZWQgYXMgdGVtcGVyYXR1cmVzIGNoYW5nZWQuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1NSxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0xvc3QgXCJvY2VhblwiIGFuZCB0aGUgZGlyZWN0aW9uIChcInJvc2VcIikgb2YgdGhlIGNoYW5nZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZ3JhbScsXG4gICAgICAgIHRleHQ6ICdHbGFjaWFsIG1lbHQgYWNjZWxlcmF0ZWQgYmVjYXVzZSBvZiBvY2VhbiB0ZW1wZXJhdHVyZXMgcm9zZS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ4LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiQmVjYXVzZSBvZlwiIGNhbm5vdCBpbnRyb2R1Y2UgYSBmdWxsIGNsYXVzZSAoXCJ0ZW1wZXJhdHVyZXMgcm9zZVwiKS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYXNzaXZlLWFuYWx5c2lzJyxcbiAgICBqb3VybmFsVGFnOiAnQklPTUVESUNBTCcsXG4gICAgY2F0ZWdvcnk6ICdQYXNzaXZlIEJsb2F0JyxcbiAgICBvcmlnaW5hbDogJ0FuIGFuYWx5c2lzIG9mIHRoZSB0aXNzdWUgc2FtcGxlcyB3YXMgY29uZHVjdGVkIGJ5IHRoZSBwYXRob2xvZ3kgdGVhbS4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ0FuIGFuYWx5c2lzIG9mJywgJ3dhcyBjb25kdWN0ZWQgYnknXSxcbiAgICB0cmltbWVkV29yZHM6IFsnQW4nLCAnYW5hbHlzaXMnLCAnb2YnLCAnd2FzJywgJ2NvbmR1Y3RlZCcsICdieSddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdUaGUgcGF0aG9sb2d5IHRlYW0gYW5hbHl6ZWQgdGhlIHRpc3N1ZSBzYW1wbGVzLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdDb252ZXJ0ZWQgcGFzc2l2ZSBub21pbmFsaXphdGlvbiBpbnRvIGEgY3Jpc3AgYWN0aXZlIHZlcmIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXBhc3MnLFxuICAgICAgICB0ZXh0OiAnVGhlIHRpc3N1ZSBzYW1wbGVzIHdlcmUgYW5hbHl6ZWQgYnkgdGhlIHBhdGhvbG9neSB0ZWFtLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnUGFzc2l2ZSBibG9hdCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnU2hvcnRlciwgYnV0IHN0aWxsIHVzZXMgdW5uZWNlc3NhcnkgcGFzc2l2ZSB2b2ljZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdUaGUgdGVhbSBhbmFseXplZCB0aGUgc2FtcGxlcy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDU0LFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcInBhdGhvbG9neVwiIGFuZCBcInRpc3N1ZVwiIGRldGFpbHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnVGhlIHBhdGhvbG9neSB0ZWFtIGFuYWx5c2lzIHRoZSB0aXNzdWUgc2FtcGxlcy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQyLFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiQW5hbHlzaXNcIiBpcyBhIG5vdW4sIG5vdCBhIHZlcmIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW4tb3JkZXItdG8nLFxuICAgIGpvdXJuYWxUYWc6ICdNQVRFUklBTFMnLFxuICAgIGNhdGVnb3J5OiAnV29yZHkgUHJlcG9zaXRpb24nLFxuICAgIG9yaWdpbmFsOiAnRW5naW5lZXJzIGNvb2xlZCB0aGUgYWxsb3kgcmFwaWRseSBpbiBvcmRlciB0byBwcmV2ZW50IGJyaXR0bGUgZnJhY3R1cmVzLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnaW4gb3JkZXInXSxcbiAgICB0cmltbWVkV29yZHM6IFsnaW4nLCAnb3JkZXInXSxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWJlc3QnLFxuICAgICAgICB0ZXh0OiAnRW5naW5lZXJzIGNvb2xlZCB0aGUgYWxsb3kgcmFwaWRseSB0byBwcmV2ZW50IGJyaXR0bGUgZnJhY3R1cmVzLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIlRvXCIgYWxvbmUgZXhwcmVzc2VzIHB1cnBvc2UgY2xlYW5seSB3aXRob3V0IFwiaW4gb3JkZXJcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtd29yZHknLFxuICAgICAgICB0ZXh0OiAnRW5naW5lZXJzIGNvb2xlZCB0aGUgYWxsb3kgcmFwaWRseSBzbyBhcyB0byBwcmV2ZW50IGJyaXR0bGUgZnJhY3R1cmVzLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnU3RpbGwgd29yZHknLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiU28gYXMgdG9cIiBpcyBzdGlsbCBwYWRkZWQgcGhyYXNpbmcgZm9yIFwidG9cIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdFbmdpbmVlcnMgY29vbGVkIHRoZSBhbGxveSB0byBwcmV2ZW50IGZyYWN0dXJlcy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDU2LFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcInJhcGlkbHlcIiBhbmQgXCJicml0dGxlXCIsIGJvdGgga2V5IHRlY2huaWNhbCBxdWFsaWZpZXJzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ncmFtJyxcbiAgICAgICAgdGV4dDogJ0VuZ2luZWVycyBjb29sZWQgdGhlIGFsbG95IHJhcGlkbHkgcHJldmVudGluZyBicml0dGxlIGZyYWN0dXJlcy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDUyLFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0RhbmdsaW5nIHBhcnRpY2lwbGUgbG9zZXMgdGhlIGNhdXNhbCBwdXJwb3NlIGFuZCBjb21tYS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYXN0LWhpc3RvcnknLFxuICAgIGpvdXJuYWxUYWc6ICdTRUlTTU9MT0dZJyxcbiAgICBjYXRlZ29yeTogJ1JlZHVuZGFuY3knLFxuICAgIG9yaWdpbmFsOiAnR2VvbG9naXN0cyByZXZpZXdlZCB0aGUgcGFzdCBoaXN0b3J5IG9mIGZhdWx0IG1vdmVtZW50IGFsb25nIHRoZSByaWRnZS4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ3Bhc3QnXSxcbiAgICB0cmltbWVkV29yZHM6IFsncGFzdCddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdHZW9sb2dpc3RzIHJldmlld2VkIHRoZSBoaXN0b3J5IG9mIGZhdWx0IG1vdmVtZW50IGFsb25nIHRoZSByaWRnZS4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQWxsIGhpc3RvcnkgaXMgaW4gdGhlIHBhc3Q7IFwicGFzdFwiIGlzIHJlZHVuZGFudC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcmVkJyxcbiAgICAgICAgdGV4dDogJ0dlb2xvZ2lzdHMgcmV2aWV3ZWQgdGhlIHByZXZpb3VzIGhpc3Rvcnkgb2YgZmF1bHQgbW92ZW1lbnQgYWxvbmcgdGhlIHJpZGdlLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnU3RpbGwgcmVkdW5kYW50JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIlByZXZpb3VzIGhpc3RvcnlcIiByZXBlYXRzIHRoZSBzYW1lIHJlZHVuZGFuY3kuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnR2VvbG9naXN0cyByZXZpZXdlZCBmYXVsdCBtb3ZlbWVudCBhbG9uZyB0aGUgcmlkZ2UuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1OCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJoaXN0b3J5XCIsIGxvc2luZyB0aGUgaGlzdG9yaWNhbCB0aW1lZnJhbWUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnR2VvbG9naXN0cyByZXZpZXdlZCBoaXN0b3J5IG9mIGZhdWx0IG1vdmluZyBhbG9uZyB0aGUgcmlkZ2UuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0NixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdBd2t3YXJkIGFydGljbGUgb21pc3Npb24gYW5kIGdlcnVuZCBtaXNtYXRjaC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmcmVlLWdpZnQnLFxuICAgIGpvdXJuYWxUYWc6ICdQVUJMSVNISU5HJyxcbiAgICBjYXRlZ29yeTogJ1JlZHVuZGFuY3knLFxuICAgIG9yaWdpbmFsOiAnU3Vic2NyaWJlcnMgcmVjZWl2ZWQgYSBmcmVlIGNvbXBsaW1lbnRhcnkgZ2lmdCB3aXRoIHRoZSB3aW50ZXIgbW9ub2dyYXBoLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnZnJlZScsICdjb21wbGltZW50YXJ5J10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ2ZyZWUnLCAnY29tcGxpbWVudGFyeSddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdTdWJzY3JpYmVycyByZWNlaXZlZCBhIGdpZnQgd2l0aCB0aGUgd2ludGVyIG1vbm9ncmFwaC4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQSBnaWZ0IGlzIGZyZWUgYW5kIGNvbXBsaW1lbnRhcnkgYnkgZGVmaW5pdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcmVkJyxcbiAgICAgICAgdGV4dDogJ1N1YnNjcmliZXJzIHJlY2VpdmVkIGEgZnJlZSBnaWZ0IHdpdGggdGhlIHdpbnRlciBtb25vZ3JhcGguJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdTdGlsbCByZWR1bmRhbnQnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiRnJlZSBnaWZ0XCIgaXMgc3RpbGwgcmVkdW5kYW50LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1kcm9wJyxcbiAgICAgICAgdGV4dDogJ1N1YnNjcmliZXJzIHJlY2VpdmVkIGEgZ2lmdCB3aXRoIHRoZSBtb25vZ3JhcGguJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA2MCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJ3aW50ZXJcIiwgb21pdHRpbmcgd2hpY2ggaXNzdWUgaW5jbHVkZWQgaXQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnU3Vic2NyaWJlcnMgcmVjZWl2aW5nIGEgZ2lmdCB3aXRoIHRoZSB3aW50ZXIgbW9ub2dyYXBoLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNDUsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdCcm9rZW4gZ3JhbW1hcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRnJhZ21lbnQgXHUyMDE0IG1pc3NpbmcgYSBjb25qdWdhdGVkIG1haW4gdmVyYi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb2xsYWJvcmF0ZS10b2dldGhlcicsXG4gICAgam91cm5hbFRhZzogJ0dFTkVUSUNTJyxcbiAgICBjYXRlZ29yeTogJ1JlZHVuZGFuY3knLFxuICAgIG9yaWdpbmFsOiAnVGhyZWUgRXVyb3BlYW4gbGFicyB3aWxsIGNvbGxhYm9yYXRlIHRvZ2V0aGVyIGpvaW50bHkgb24gdGhlIGdlbm9tZSBhdGxhcy4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ3RvZ2V0aGVyJywgJ2pvaW50bHknXSxcbiAgICB0cmltbWVkV29yZHM6IFsndG9nZXRoZXInLCAnam9pbnRseSddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdUaHJlZSBFdXJvcGVhbiBsYWJzIHdpbGwgY29sbGFib3JhdGUgb24gdGhlIGdlbm9tZSBhdGxhcy4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJDb2xsYWJvcmF0ZVwiIGFscmVhZHkgbWVhbnMgd29ya2luZyB0b2dldGhlciBqb2ludGx5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1yZWQnLFxuICAgICAgICB0ZXh0OiAnVGhyZWUgRXVyb3BlYW4gbGFicyB3aWxsIGNvbGxhYm9yYXRlIHRvZ2V0aGVyIG9uIHRoZSBnZW5vbWUgYXRsYXMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdTdGlsbCByZWR1bmRhbnQnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiQ29sbGFib3JhdGUgdG9nZXRoZXJcIiBpcyBzdGlsbCByZWR1bmRhbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnVGhyZWUgbGFicyB3aWxsIGNvbGxhYm9yYXRlIG9uIHRoZSBhdGxhcy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDUyLFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcIkV1cm9wZWFuXCIgYW5kIFwiZ2Vub21lXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnVGhyZWUgRXVyb3BlYW4gbGFicyBjb2xsYWJvcmF0ZSBvbiBnZW5vbWUgYXRsYXMgd2lsbC4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDM1LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Jyb2tlbiB3b3JkIG9yZGVyIGFuZCBtaXNzaW5nIGFydGljbGUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncGFzc2l2ZS1kZWNpc2lvbicsXG4gICAgam91cm5hbFRhZzogJ1BPTElDWScsXG4gICAgY2F0ZWdvcnk6ICdQYXNzaXZlIEJsb2F0JyxcbiAgICBvcmlnaW5hbDogJ0EgZGVjaXNpb24gd2FzIG1hZGUgYnkgdGhlIHJldmlldyBib2FyZCB0byBleHRlbmQgdGhlIGNsaW5pY2FsIHRyaWFsLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnQSBkZWNpc2lvbiB3YXMgbWFkZSBieSddLFxuICAgIHRyaW1tZWRXb3JkczogWydBJywgJ2RlY2lzaW9uJywgJ3dhcycsICdtYWRlJywgJ2J5J10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ1RoZSByZXZpZXcgYm9hcmQgZGVjaWRlZCB0byBleHRlbmQgdGhlIGNsaW5pY2FsIHRyaWFsLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdSZXBsYWNlZCBwYXNzaXZlIFwiZGVjaXNpb24gd2FzIG1hZGUgYnlcIiB3aXRoIGFjdGl2ZSBcImRlY2lkZWRcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcGFzcycsXG4gICAgICAgIHRleHQ6ICdJdCB3YXMgZGVjaWRlZCBieSB0aGUgcmV2aWV3IGJvYXJkIHRvIGV4dGVuZCB0aGUgY2xpbmljYWwgdHJpYWwuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdQYXNzaXZlIGJsb2F0JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEdW1teSBcIkl0IHdhcyBkZWNpZGVkIGJ5XCIgcmVtYWlucyBwYXNzaXZlIGFuZCB3b3JkeS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdUaGUgYm9hcmQgZXh0ZW5kZWQgdGhlIHRyaWFsLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNTUsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdEcm9wcGVkIGtleSBtZWFuaW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEcm9wcGVkIFwicmV2aWV3XCIsIFwiY2xpbmljYWxcIiwgYW5kIHRoZSBmYWN0IHRoZXkgZGVjaWRlZCB0byBleHRlbmQgaXQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnVGhlIHJldmlldyBib2FyZCBkZWNpZGVkIGV4dGVuZGluZyB0aGUgY2xpbmljYWwgdHJpYWwuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1MCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIkRlY2lkZVwiIHRha2VzIGFuIGluZmluaXRpdmUgKFwidG8gZXh0ZW5kXCIpLCBub3QgYSBnZXJ1bmQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXQtdGhpcy1wb2ludCcsXG4gICAgam91cm5hbFRhZzogJ1JPQk9USUNTJyxcbiAgICBjYXRlZ29yeTogJ1dvcmR5IFByZXBvc2l0aW9uJyxcbiAgICBvcmlnaW5hbDogJ1RoZSBiaXBlZGFsIGFjdHVhdG9yIGlzIGN1cnJlbnRseSBvcGVyYXRpbmcgYXQgbWF4aW11bSB0b3JxdWUgYXQgdGhpcyBwb2ludCBpbiB0aW1lLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnY3VycmVudGx5JywgJ2F0IHRoaXMgcG9pbnQgaW4gdGltZSddLFxuICAgIHRyaW1tZWRXb3JkczogWydjdXJyZW50bHknLCAnYXQnLCAndGhpcycsICdwb2ludCcsICdpbicsICd0aW1lJ10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ1RoZSBiaXBlZGFsIGFjdHVhdG9yIG5vdyBvcGVyYXRlcyBhdCBtYXhpbXVtIHRvcnF1ZS4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJOb3dcIiByZXBsYWNlcyBib3RoIFwiY3VycmVudGx5XCIgYW5kIFwiYXQgdGhpcyBwb2ludCBpbiB0aW1lXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXdvcmR5JyxcbiAgICAgICAgdGV4dDogJ1RoZSBiaXBlZGFsIGFjdHVhdG9yIGlzIGN1cnJlbnRseSBvcGVyYXRpbmcgYXQgbWF4aW11bSB0b3JxdWUgcmlnaHQgbm93LicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnU3RpbGwgcmVkdW5kYW50JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIkN1cnJlbnRseSAuLi4gcmlnaHQgbm93XCIgc3RpbGwgZG91YmxlcyB1cCB0aGUgdGltZSBtYXJrZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnVGhlIGFjdHVhdG9yIG5vdyBvcGVyYXRlcyBhdCB0b3JxdWUuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0OCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJiaXBlZGFsXCIgYW5kIFwibWF4aW11bVwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ncmFtJyxcbiAgICAgICAgdGV4dDogJ1RoZSBiaXBlZGFsIGFjdHVhdG9yIG5vdyBvcGVyYXRpbmcgYXQgbWF4aW11bSB0b3JxdWUuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0NixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdNaXNzaW5nIGF1eGlsaWFyeSB2ZXJiIFwiaXNcIiBmb3IgcHJvZ3Jlc3NpdmUgdGVuc2UuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAndW5leHBlY3RlZC1zdXJwcmlzZScsXG4gICAgam91cm5hbFRhZzogJ09QVElDUycsXG4gICAgY2F0ZWdvcnk6ICdSZWR1bmRhbmN5JyxcbiAgICBvcmlnaW5hbDogJ1RoZSBsYXNlciBpbnRlcmZlcmVuY2UgcGF0dGVybiB3YXMgYW4gdW5leHBlY3RlZCBzdXJwcmlzZSB0byB0aGUgcGh5c2ljaXN0cy4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ3VuZXhwZWN0ZWQnXSxcbiAgICB0cmltbWVkV29yZHM6IFsndW5leHBlY3RlZCddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdUaGUgbGFzZXIgaW50ZXJmZXJlbmNlIHBhdHRlcm4gc3VycHJpc2VkIHRoZSBwaHlzaWNpc3RzLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdDdXQgXCJ1bmV4cGVjdGVkXCIgYW5kIHR1cm5lZCBcIndhcyBhIHN1cnByaXNlXCIgaW50byB0aGUgYWN0aXZlIHZlcmIgXCJzdXJwcmlzZWRcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcmVkJyxcbiAgICAgICAgdGV4dDogJ1RoZSBsYXNlciBpbnRlcmZlcmVuY2UgcGF0dGVybiB3YXMgYSBzdXJwcmlzZSB0byB0aGUgcGh5c2ljaXN0cy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHdvcmR5JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdDbGVhbmVyLCBidXQgXCJ3YXMgYSBzdXJwcmlzZSB0b1wiIGlzIHN0aWxsIHdvcmRpZXIgdGhhbiBcInN1cnByaXNlZFwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1kcm9wJyxcbiAgICAgICAgdGV4dDogJ1RoZSBsYXNlciBwYXR0ZXJuIHN1cnByaXNlZCB0aGUgcGh5c2ljaXN0cy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDU4LFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcImludGVyZmVyZW5jZVwiLCB3aGljaCBzcGVjaWZpZXMgdGhlIG9wdGljYWwgcGhlbm9tZW5vbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZ3JhbScsXG4gICAgICAgIHRleHQ6ICdUaGUgbGFzZXIgaW50ZXJmZXJlbmNlIHBhdHRlcm4gc3VycHJpc2luZyB0aGUgcGh5c2ljaXN0cy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ0LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1NlbnRlbmNlIGZyYWdtZW50IGxhY2tpbmcgYSBtYWluIHZlcmIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW4tc3BpdGUtb2YnLFxuICAgIGpvdXJuYWxUYWc6ICdBRVJPRFlOQU1JQ1MnLFxuICAgIGNhdGVnb3J5OiAnV29yZHkgUHJlcG9zaXRpb24nLFxuICAgIG9yaWdpbmFsOiAnSW4gc3BpdGUgb2YgdGhlIGZhY3QgdGhhdCB3aW5kIHNoZWFyIGludGVuc2lmaWVkLCB0aGUgZ2xpZGVyIGhlbGQgYWx0aXR1ZGUuJyxcbiAgICByZWR1bmRhbnRTcGFuczogWydJbiBzcGl0ZSBvZiB0aGUgZmFjdCB0aGF0J10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ0luJywgJ3NwaXRlJywgJ29mJywgJ3RoZScsICdmYWN0JywgJ3RoYXQnXSxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWJlc3QnLFxuICAgICAgICB0ZXh0OiAnQWx0aG91Z2ggd2luZCBzaGVhciBpbnRlbnNpZmllZCwgdGhlIGdsaWRlciBoZWxkIGFsdGl0dWRlLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdPbmUgY3Jpc3AgY29uanVuY3Rpb24gKFwiQWx0aG91Z2hcIikgcmVwbGFjZXMgc2l4IGZpbGxlciB3b3Jkcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtd29yZHknLFxuICAgICAgICB0ZXh0OiAnRGVzcGl0ZSB0aGUgZmFjdCB0aGF0IHdpbmQgc2hlYXIgaW50ZW5zaWZpZWQsIHRoZSBnbGlkZXIgaGVsZCBhbHRpdHVkZS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHdvcmR5JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIkRlc3BpdGUgdGhlIGZhY3QgdGhhdFwiIGlzIHN0aWxsIGEgNC13b3JkIGZpbGxlciBwaHJhc2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnQWx0aG91Z2ggd2luZCBpbnRlbnNpZmllZCwgdGhlIGdsaWRlciBmbGV3LicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNTAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdEcm9wcGVkIGtleSBtZWFuaW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdMb3N0IFwic2hlYXJcIiBhbmQgdGhlIHNwZWNpZmljIGFjaGlldmVtZW50IChcImhlbGQgYWx0aXR1ZGVcIikuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnRGVzcGl0ZSB3aW5kIHNoZWFyIGludGVuc2lmaWVkLCB0aGUgZ2xpZGVyIGhlbGQgYWx0aXR1ZGUuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0NixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIkRlc3BpdGVcIiBpcyBhIHByZXBvc2l0aW9uIGFuZCBjYW5ub3QgdGFrZSBhIGZ1bGwgY2xhdXNlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VuZC1yZXN1bHQnLFxuICAgIGpvdXJuYWxUYWc6ICdDSEVNSVNUUlknLFxuICAgIGNhdGVnb3J5OiAnUmVkdW5kYW5jeScsXG4gICAgb3JpZ2luYWw6ICdUaGUgZmluYWwgZW5kIHJlc3VsdCBvZiB0aGUgY2F0YWx5dGljIHJlYWN0aW9uIHdhcyBwdXJlIGV0aGFub2wuJyxcbiAgICByZWR1bmRhbnRTcGFuczogWydmaW5hbCcsICdlbmQnXSxcbiAgICB0cmltbWVkV29yZHM6IFsnZmluYWwnLCAnZW5kJ10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ1RoZSBjYXRhbHl0aWMgcmVhY3Rpb24geWllbGRlZCBwdXJlIGV0aGFub2wuJyxcbiAgICAgICAgaXNPcHRpbWFsOiB0cnVlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ09wdGltYWwnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0VsaW1pbmF0ZWQgXCJmaW5hbCBlbmQgcmVzdWx0XCIgYW5kIHRpZ2h0ZW5lZCBpbnRvIGEgZGlyZWN0IHZlcmIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXJlZCcsXG4gICAgICAgIHRleHQ6ICdUaGUgZmluYWwgcmVzdWx0IG9mIHRoZSBjYXRhbHl0aWMgcmVhY3Rpb24gd2FzIHB1cmUgZXRoYW5vbC4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHdvcmR5JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdTdGlsbCBrZWVwcyByZWR1bmRhbnQgXCJmaW5hbFwiICsgd2VhayBcIndhc1wiIGNvbnN0cnVjdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdUaGUgcmVhY3Rpb24geWllbGRlZCBldGhhbm9sLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNTQsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdEcm9wcGVkIGtleSBtZWFuaW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEcm9wcGVkIFwiY2F0YWx5dGljXCIgYW5kIFwicHVyZVwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ncmFtJyxcbiAgICAgICAgdGV4dDogJ1RoZSBjYXRhbHl0aWMgcmVhY3Rpb24geWllbGRpbmcgcHVyZSBldGhhbm9sLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNDQsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdCcm9rZW4gZ3JhbW1hcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnSW5jb21wbGV0ZSBzZW50ZW5jZSBcdTIwMTQgbGFja3MgYSBmaW5pdGUgdmVyYi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb21wbGV0ZWx5LXVuYW5pbW91cycsXG4gICAgam91cm5hbFRhZzogJ0VUSElDUycsXG4gICAgY2F0ZWdvcnk6ICdNb2RpZmllciBCbG9hdCcsXG4gICAgb3JpZ2luYWw6ICdUaGUgcGVlci1yZXZpZXcgcGFuZWwgcmVhY2hlZCBhIGNvbXBsZXRlbHkgdW5hbmltb3VzIGNvbnNlbnN1cyBvbiBkYXRhIHByaXZhY3kuJyxcbiAgICByZWR1bmRhbnRTcGFuczogWydjb21wbGV0ZWx5JywgJ3VuYW5pbW91cyddLFxuICAgIHRyaW1tZWRXb3JkczogWydjb21wbGV0ZWx5JywgJ3VuYW5pbW91cyddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdUaGUgcGVlci1yZXZpZXcgcGFuZWwgcmVhY2hlZCB1bmFuaW1vdXMgYWdyZWVtZW50IG9uIGRhdGEgcHJpdmFjeS4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJVbmFuaW1vdXNcIiBpcyBhYnNvbHV0ZSBcdTIwMTQgaXQgbmVlZHMgbmVpdGhlciBcImNvbXBsZXRlbHlcIiBub3IgZG91YmxlLWNvbnNlbnN1cy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcmVkJyxcbiAgICAgICAgdGV4dDogJ1RoZSBwZWVyLXJldmlldyBwYW5lbCByZWFjaGVkIGEgdG90YWxseSB1bmFuaW1vdXMgY29uc2Vuc3VzIG9uIGRhdGEgcHJpdmFjeS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHJlZHVuZGFudCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJUb3RhbGx5IHVuYW5pbW91cyBjb25zZW5zdXNcIiBzdGFja3MgdGhyZWUgb3ZlcmxhcHBpbmcgd29yZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnVGhlIHBhbmVsIHJlYWNoZWQgYWdyZWVtZW50IG9uIHByaXZhY3kuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1MixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJwZWVyLXJldmlld1wiLCBcInVuYW5pbW91c1wiLCBhbmQgXCJkYXRhXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnVGhlIHBlZXItcmV2aWV3IHBhbmVsIHVuYW5pbW91cyBhZ3JlZWQgb24gZGF0YSBwcml2YWN5LicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNDUsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdCcm9rZW4gZ3JhbW1hcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQWRqZWN0aXZlIFwidW5hbmltb3VzXCIgdXNlZCB3aGVyZSBhZHZlcmIgXCJ1bmFuaW1vdXNseVwiIGlzIG5lZWRlZC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmb3ItdGhlLXB1cnBvc2UnLFxuICAgIGpvdXJuYWxUYWc6ICdPQ0VBTk9MT0dZJyxcbiAgICBjYXRlZ29yeTogJ1dvcmR5IFByZXBvc2l0aW9uJyxcbiAgICBvcmlnaW5hbDogJ1NvbmFyIGJ1b3lzIHdlcmUgZGVwbG95ZWQgZm9yIHRoZSBwdXJwb3NlIG9mIHRyYWNraW5nIGRlZXAtc2VhIGN1cnJlbnRzLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnZm9yIHRoZSBwdXJwb3NlIG9mJ10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ2ZvcicsICd0aGUnLCAncHVycG9zZScsICdvZiddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdTb25hciBidW95cyB3ZXJlIGRlcGxveWVkIHRvIHRyYWNrIGRlZXAtc2VhIGN1cnJlbnRzLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdSZXBsYWNlZCA0LXdvcmQgXCJmb3IgdGhlIHB1cnBvc2Ugb2YgdHJhY2tpbmdcIiB3aXRoIFwidG8gdHJhY2tcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtd29yZHknLFxuICAgICAgICB0ZXh0OiAnU29uYXIgYnVveXMgd2VyZSBkZXBsb3llZCB3aXRoIHRoZSBhaW0gb2YgdHJhY2tpbmcgZGVlcC1zZWEgY3VycmVudHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdTdGlsbCB3b3JkeScsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJXaXRoIHRoZSBhaW0gb2ZcIiBpcyBlcXVhbGx5IHdvcmR5IGZpbGxlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdCdW95cyB3ZXJlIGRlcGxveWVkIHRvIHRyYWNrIGN1cnJlbnRzLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNTQsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdEcm9wcGVkIGtleSBtZWFuaW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEcm9wcGVkIFwiU29uYXJcIiBhbmQgXCJkZWVwLXNlYVwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ncmFtJyxcbiAgICAgICAgdGV4dDogJ1NvbmFyIGJ1b3lzIGRlcGxveWVkIGZvciB0cmFjayBkZWVwLXNlYSBjdXJyZW50cy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0luY29ycmVjdCBwcmVwb3NpdGlvbiAoXCJmb3IgdHJhY2tcIikgYW5kIG1pc3NpbmcgYXV4aWxpYXJ5LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hhcy1hYmlsaXR5JyxcbiAgICBqb3VybmFsVGFnOiAnQ09NUFVUSU5HJyxcbiAgICBjYXRlZ29yeTogJ1Bhc3NpdmUgQmxvYXQnLFxuICAgIG9yaWdpbmFsOiAnVGhlIHF1YW50dW0gY29tcGlsZXIgaGFzIHRoZSBhYmlsaXR5IHRvIG9wdGltaXplIGNpcmN1aXRzIGluIG1pbGxpc2Vjb25kcy4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ2hhcyB0aGUgYWJpbGl0eSB0byddLFxuICAgIHRyaW1tZWRXb3JkczogWydoYXMnLCAndGhlJywgJ2FiaWxpdHknLCAndG8nXSxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWJlc3QnLFxuICAgICAgICB0ZXh0OiAnVGhlIHF1YW50dW0gY29tcGlsZXIgY2FuIG9wdGltaXplIGNpcmN1aXRzIGluIG1pbGxpc2Vjb25kcy4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJDYW5cIiByZXBsYWNlcyBmb3VyIGJsb2F0ZWQgd29yZHMgKFwiaGFzIHRoZSBhYmlsaXR5IHRvXCIpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC13b3JkeScsXG4gICAgICAgIHRleHQ6ICdUaGUgcXVhbnR1bSBjb21waWxlciBpcyBjYXBhYmxlIG9mIG9wdGltaXppbmcgY2lyY3VpdHMgaW4gbWlsbGlzZWNvbmRzLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnU3RpbGwgd29yZHknLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiSXMgY2FwYWJsZSBvZiBvcHRpbWl6aW5nXCIgaXMgc3RpbGwgdW5uZWNlc3NhcmlseSB3b3JkeS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdUaGUgY29tcGlsZXIgY2FuIG9wdGltaXplIGNpcmN1aXRzIHF1aWNrbHkuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1OCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJxdWFudHVtXCIgYW5kIGV4YWN0IHVuaXQgXCJtaWxsaXNlY29uZHNcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZ3JhbScsXG4gICAgICAgIHRleHQ6ICdUaGUgcXVhbnR1bSBjb21waWxlciBjYW4gb3B0aW1pemluZyBjaXJjdWl0cyBpbiBtaWxsaXNlY29uZHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0NCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdNb2RhbCBcImNhblwiIG11c3QgYmUgZm9sbG93ZWQgYnkgYmFzZSB2ZXJiIFwib3B0aW1pemVcIi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZHZhbmNlLWZvcndhcmQnLFxuICAgIGpvdXJuYWxUYWc6ICdFTkdJTkVFUklORycsXG4gICAgY2F0ZWdvcnk6ICdSZWR1bmRhbmN5JyxcbiAgICBvcmlnaW5hbDogJ1RoZSBib3JpbmcgbWFjaGluZSBzbG93bHkgYWR2YW5jZWQgZm9yd2FyZCB0aHJvdWdoIGRlbnNlIGJhc2FsdCBiZWRyb2NrLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnZm9yd2FyZCddLFxuICAgIHRyaW1tZWRXb3JkczogWydmb3J3YXJkJ10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ1RoZSBib3JpbmcgbWFjaGluZSBzbG93bHkgYWR2YW5jZWQgdGhyb3VnaCBkZW5zZSBiYXNhbHQgYmVkcm9jay4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJBZHZhbmNlXCIgYWxyZWFkeSBtZWFucyBtb3ZpbmcgZm9yd2FyZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcmVkJyxcbiAgICAgICAgdGV4dDogJ1RoZSBib3JpbmcgbWFjaGluZSBzbG93bHkgbW92ZWQgZm9yd2FyZCBhaGVhZCB0aHJvdWdoIGRlbnNlIGJhc2FsdCBiZWRyb2NrLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnU3RpbGwgcmVkdW5kYW50JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIkZvcndhcmQgYWhlYWRcIiBkb3VibGVzIGRvd24gb24gdGhlIHJlZHVuZGFuY3kuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnVGhlIG1hY2hpbmUgYWR2YW5jZWQgdGhyb3VnaCBiZWRyb2NrLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNTIsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdEcm9wcGVkIGtleSBtZWFuaW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEcm9wcGVkIFwiYm9yaW5nXCIsIFwic2xvd2x5XCIsIFwiZGVuc2VcIiwgYW5kIFwiYmFzYWx0XCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnVGhlIGJvcmluZyBtYWNoaW5lIHNsb3cgYWR2YW5jZWQgdGhyb3VnaCBkZW5zZSBiYXNhbHQgYmVkcm9jay4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ4LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ05lZWRzIGFkdmVyYiBcInNsb3dseVwiIHRvIG1vZGlmeSB0aGUgdmVyYiBcImFkdmFuY2VkXCIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXhhY3Qtc2FtZScsXG4gICAgam91cm5hbFRhZzogJ1BIWVNJQ1MnLFxuICAgIGNhdGVnb3J5OiAnTW9kaWZpZXIgQmxvYXQnLFxuICAgIG9yaWdpbmFsOiAnQm90aCBzcGVjdHJvbWV0ZXJzIHJlY29yZGVkIHRoZSBleGFjdCBzYW1lIGlkZW50aWNhbCB3YXZlbGVuZ3RoIHNoaWZ0LicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnZXhhY3QnLCAnc2FtZSddLFxuICAgIHRyaW1tZWRXb3JkczogWydleGFjdCcsICdzYW1lJ10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ0JvdGggc3BlY3Ryb21ldGVycyByZWNvcmRlZCBhbiBpZGVudGljYWwgd2F2ZWxlbmd0aCBzaGlmdC4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJJZGVudGljYWxcIiBhbHJlYWR5IG1lYW5zIHRoZSBleGFjdCBzYW1lLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1yZWQnLFxuICAgICAgICB0ZXh0OiAnQm90aCBzcGVjdHJvbWV0ZXJzIHJlY29yZGVkIHRoZSBleGFjdCBzYW1lIHdhdmVsZW5ndGggc2hpZnQuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdTdGlsbCByZWR1bmRhbnQnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiRXhhY3Qgc2FtZVwiIGlzIHN0aWxsIHJlZHVuZGFudC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdTcGVjdHJvbWV0ZXJzIHJlY29yZGVkIGEgd2F2ZWxlbmd0aCBzaGlmdC4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDUwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcIkJvdGhcIiBhbmQgXCJpZGVudGljYWxcIiBcdTIwMTQgdGhlIGNvcmUgZmluZGluZyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZ3JhbScsXG4gICAgICAgIHRleHQ6ICdCb3RoIHNwZWN0cm9tZXRlcnMgcmVjb3JkZWQgaWRlbnRpY2FsIHdhdmVsZW5ndGggc2hpZnQuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1MixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdTaW5ndWxhciBjb3VudGFibGUgbm91biBcInNoaWZ0XCIgcmVxdWlyZXMgYW4gYXJ0aWNsZSAoXCJhblwiKS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYXNzaXZlLW9ic2VydmF0aW9ucycsXG4gICAgam91cm5hbFRhZzogJ0VDT0xPR1knLFxuICAgIGNhdGVnb3J5OiAnUGFzc2l2ZSBCbG9hdCcsXG4gICAgb3JpZ2luYWw6ICdEZXRhaWxlZCBvYnNlcnZhdGlvbnMgb2YgbWlncmF0b3J5IHBhdHRlcm5zIHdlcmUgcmVjb3JkZWQgYnkgZmllbGQgYmlvbG9naXN0cy4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ3dlcmUgcmVjb3JkZWQgYnknXSxcbiAgICB0cmltbWVkV29yZHM6IFsnd2VyZScsICdyZWNvcmRlZCcsICdieSddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdGaWVsZCBiaW9sb2dpc3RzIHJlY29yZGVkIGRldGFpbGVkIG9ic2VydmF0aW9ucyBvZiBtaWdyYXRvcnkgcGF0dGVybnMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiB0cnVlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ09wdGltYWwnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0FjdGl2ZSBzdWJqZWN0IChcIkZpZWxkIGJpb2xvZ2lzdHNcIikgZWxpbWluYXRlcyBwYXNzaXZlIGJsb2F0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1wYXNzJyxcbiAgICAgICAgdGV4dDogJ01pZ3JhdG9yeSBwYXR0ZXJucyBoYWQgZGV0YWlsZWQgb2JzZXJ2YXRpb25zIHJlY29yZGVkIGJ5IGZpZWxkIGJpb2xvZ2lzdHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdQYXNzaXZlIGJsb2F0JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdFdmVuIG1vcmUgY29udm9sdXRlZCBwYXNzaXZlIGNvbnN0cnVjdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdCaW9sb2dpc3RzIHJlY29yZGVkIG1pZ3JhdG9yeSBwYXR0ZXJucy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDU4LFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcIkZpZWxkXCIgYW5kIFwiZGV0YWlsZWQgb2JzZXJ2YXRpb25zXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnRmllbGQgYmlvbG9naXN0cyByZWNvcmRpbmcgZGV0YWlsZWQgb2JzZXJ2YXRpb25zIG9mIG1pZ3JhdG9yeSBwYXR0ZXJucy4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ2LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0ZyYWdtZW50IFx1MjAxNCBsYWNrcyBhIGZpbml0ZSBwYXN0LXRlbnNlIHZlcmIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnJpZWYtc3VtbWFyeScsXG4gICAgam91cm5hbFRhZzogJ0VESVRPUklBTCcsXG4gICAgY2F0ZWdvcnk6ICdSZWR1bmRhbmN5JyxcbiAgICBvcmlnaW5hbDogJ1RoZSBhcHBlbmRpeCBvcGVucyB3aXRoIGEgYnJpZWYgc3VtbWFyeSBvdmVydmlldyBvZiB0aGUgY2FsaWJyYXRpb24gc3RlcHMuJyxcbiAgICByZWR1bmRhbnRTcGFuczogWydicmllZicsICdvdmVydmlldyddLFxuICAgIHRyaW1tZWRXb3JkczogWydicmllZicsICdvdmVydmlldyddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdUaGUgYXBwZW5kaXggb3BlbnMgd2l0aCBhIHN1bW1hcnkgb2YgdGhlIGNhbGlicmF0aW9uIHN0ZXBzLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdBIFwic3VtbWFyeVwiIGlzIGFscmVhZHkgYSBicmllZiBvdmVydmlldy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcmVkJyxcbiAgICAgICAgdGV4dDogJ1RoZSBhcHBlbmRpeCBvcGVucyB3aXRoIGEgc2hvcnQgc3VtbWFyeSBvZiB0aGUgY2FsaWJyYXRpb24gc3RlcHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdTdGlsbCByZWR1bmRhbnQnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiU2hvcnQgc3VtbWFyeVwiIHN0aWxsIHJlcGVhdHMgdGhlIGlkZWEgb2YgYnJldml0eS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdUaGUgYXBwZW5kaXggc3VtbWFyaXplcyB0aGUgc3RlcHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1NCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJvcGVucyB3aXRoXCIgYW5kIFwiY2FsaWJyYXRpb25cIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZ3JhbScsXG4gICAgICAgIHRleHQ6ICdUaGUgYXBwZW5kaXggb3BlbiB3aXRoIGEgc3VtbWFyeSBvZiB0aGUgY2FsaWJyYXRpb24gc3RlcHMuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0NCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdTdWJqZWN0LXZlcmIgZGlzYWdyZWVtZW50IChcImFwcGVuZGl4IG9wZW5cIiB2cy4gXCJvcGVuc1wiKS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYWtlLWRldGVybWluYXRpb24nLFxuICAgIGpvdXJuYWxUYWc6ICdGT1JFTlNJQ1MnLFxuICAgIGNhdGVnb3J5OiAnUGFzc2l2ZSBCbG9hdCcsXG4gICAgb3JpZ2luYWw6ICdBdWRpdG9ycyBtdXN0IG1ha2UgYSBkZXRlcm1pbmF0aW9uIHJlZ2FyZGluZyB0aGUgb3JpZ2luIG9mIHRoZSBsZWRnZXIgZXJyb3IuJyxcbiAgICByZWR1bmRhbnRTcGFuczogWydtYWtlIGEgZGV0ZXJtaW5hdGlvbiByZWdhcmRpbmcnXSxcbiAgICB0cmltbWVkV29yZHM6IFsnbWFrZScsICdhJywgJ2RldGVybWluYXRpb24nLCAncmVnYXJkaW5nJ10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ0F1ZGl0b3JzIG11c3QgZGV0ZXJtaW5lIHRoZSBvcmlnaW4gb2YgdGhlIGxlZGdlciBlcnJvci4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnUmVwbGFjZWQgYnVyZWF1Y3JhdGljIG5vbWluYWxpemF0aW9uIHdpdGggdGhlIHZlcmIgXCJkZXRlcm1pbmVcIi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtd29yZHknLFxuICAgICAgICB0ZXh0OiAnQXVkaXRvcnMgbXVzdCByZWFjaCBhIGRldGVybWluYXRpb24gb24gdGhlIG9yaWdpbiBvZiB0aGUgbGVkZ2VyIGVycm9yLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnU3RpbGwgd29yZHknLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiUmVhY2ggYSBkZXRlcm1pbmF0aW9uIG9uXCIgaXMgc3RpbGwgbm9taW5hbGl6ZWQgYmxvYXQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWRyb3AnLFxuICAgICAgICB0ZXh0OiAnQXVkaXRvcnMgbXVzdCBmaW5kIHRoZSBlcnJvci4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDUwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnRHJvcHBlZCBrZXkgbWVhbmluZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnRHJvcHBlZCBcIm9yaWdpblwiIGFuZCBcImxlZGdlclwiLCBjaGFuZ2luZyB0aGUgdGFzay4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZ3JhbScsXG4gICAgICAgIHRleHQ6ICdBdWRpdG9ycyBtdXN0IGRldGVybWluZXMgdGhlIG9yaWdpbiBvZiB0aGUgbGVkZ2VyIGVycm9yLicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNDIsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdCcm9rZW4gZ3JhbW1hcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnTW9kYWwgXCJtdXN0XCIgdGFrZXMgYmFzZSB2ZXJiIFwiZGV0ZXJtaW5lXCIsIG5vdCBcImRldGVybWluZXNcIi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICduZXctaW5ub3ZhdGlvbicsXG4gICAgam91cm5hbFRhZzogJ0VORVJHWScsXG4gICAgY2F0ZWdvcnk6ICdSZWR1bmRhbmN5JyxcbiAgICBvcmlnaW5hbDogJ1RoaXMgbmV3IGlubm92YXRpb24gaW4gc29saWQtc3RhdGUgYmF0dGVyaWVzIGRvdWJsZXMgY29sZC13ZWF0aGVyIHJhbmdlLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnbmV3J10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ25ldyddLFxuICAgIG9wdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtYmVzdCcsXG4gICAgICAgIHRleHQ6ICdUaGlzIGlubm92YXRpb24gaW4gc29saWQtc3RhdGUgYmF0dGVyaWVzIGRvdWJsZXMgY29sZC13ZWF0aGVyIHJhbmdlLicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdBbiBpbm5vdmF0aW9uIGlzIGluaGVyZW50bHkgbmV3LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1yZWQnLFxuICAgICAgICB0ZXh0OiAnVGhpcyBub3ZlbCBpbm5vdmF0aW9uIGluIHNvbGlkLXN0YXRlIGJhdHRlcmllcyBkb3VibGVzIGNvbGQtd2VhdGhlciByYW5nZS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHJlZHVuZGFudCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJOb3ZlbCBpbm5vdmF0aW9uXCIgaXMgc3RpbGwgcmVkdW5kYW50LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1kcm9wJyxcbiAgICAgICAgdGV4dDogJ1RoaXMgYmF0dGVyeSBpbm5vdmF0aW9uIGRvdWJsZXMgcmFuZ2UuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1NCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJzb2xpZC1zdGF0ZVwiIGFuZCBcImNvbGQtd2VhdGhlclwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ncmFtJyxcbiAgICAgICAgdGV4dDogJ1RoaXMgaW5ub3ZhdGlvbiBpbiBzb2xpZC1zdGF0ZSBiYXR0ZXJpZXMgZG91YmxlIGNvbGQtd2VhdGhlciByYW5nZS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ1LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1Npbmd1bGFyIHN1YmplY3QgXCJpbm5vdmF0aW9uXCIgcmVxdWlyZXMgXCJkb3VibGVzXCIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW4tZXZlbnQtdGhhdCcsXG4gICAgam91cm5hbFRhZzogJ0FWSUFUSU9OJyxcbiAgICBjYXRlZ29yeTogJ1dvcmR5IFByZXBvc2l0aW9uJyxcbiAgICBvcmlnaW5hbDogJ0luIHRoZSBldmVudCB0aGF0IGNhYmluIHByZXNzdXJlIGRyb3BzLCBiYWNrdXAgdmFsdmVzIG9wZW4gYXV0b21hdGljYWxseS4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ0luIHRoZSBldmVudCB0aGF0J10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ0luJywgJ3RoZScsICdldmVudCcsICd0aGF0J10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ0lmIGNhYmluIHByZXNzdXJlIGRyb3BzLCBiYWNrdXAgdmFsdmVzIG9wZW4gYXV0b21hdGljYWxseS4nLFxuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIG1lYW5pbmdTY29yZTogMTAwLFxuICAgICAgICBmYWlsdXJlVGFnOiAnT3B0aW1hbCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnT25lIHdvcmQgKFwiSWZcIikgcmVwbGFjZXMgZm91ciB3b3JkcyAoXCJJbiB0aGUgZXZlbnQgdGhhdFwiKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtd29yZHknLFxuICAgICAgICB0ZXh0OiAnSW4gY2FzZSB0aGF0IGNhYmluIHByZXNzdXJlIGRyb3BzLCBiYWNrdXAgdmFsdmVzIG9wZW4gYXV0b21hdGljYWxseS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHdvcmR5JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIkluIGNhc2UgdGhhdFwiIGlzIHdvcmR5IGFuZCB1bmlkaW9tYXRpYy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdJZiBwcmVzc3VyZSBkcm9wcywgdmFsdmVzIG9wZW4uJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1MixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJjYWJpblwiLCBcImJhY2t1cFwiLCBhbmQgXCJhdXRvbWF0aWNhbGx5XCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnSWYgY2FiaW4gcHJlc3N1cmUgZHJvcCwgYmFja3VwIHZhbHZlcyBvcGVuIGF1dG9tYXRpY2FsbHkuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0NixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdTaW5ndWxhciBcInByZXNzdXJlXCIgcmVxdWlyZXMgXCJkcm9wc1wiLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FkZGVkLWJvbnVzJyxcbiAgICBqb3VybmFsVGFnOiAnQUdST05PTVknLFxuICAgIGNhdGVnb3J5OiAnUmVkdW5kYW5jeScsXG4gICAgb3JpZ2luYWw6ICdDb3ZlciBjcm9wcyBwcm92aWRlIGFuIGFkZGVkIGJvbnVzIGJ5IGN1cmJpbmcgd2ludGVyIHRvcHNvaWwgZXJvc2lvbi4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ2FkZGVkJ10sXG4gICAgdHJpbW1lZFdvcmRzOiBbJ2FkZGVkJ10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ0NvdmVyIGNyb3BzIHByb3ZpZGUgYSBib251cyBieSBjdXJiaW5nIHdpbnRlciB0b3Bzb2lsIGVyb3Npb24uJyxcbiAgICAgICAgaXNPcHRpbWFsOiB0cnVlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ09wdGltYWwnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0EgYm9udXMgaXMgYWxyZWFkeSBzb21ldGhpbmcgYWRkZWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LXJlZCcsXG4gICAgICAgIHRleHQ6ICdDb3ZlciBjcm9wcyBwcm92aWRlIGFuIGV4dHJhIGJvbnVzIGJ5IGN1cmJpbmcgd2ludGVyIHRvcHNvaWwgZXJvc2lvbi4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHJlZHVuZGFudCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnXCJFeHRyYSBib251c1wiIGlzIHN0aWxsIHJlZHVuZGFudC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdDb3ZlciBjcm9wcyBjdXJiIGVyb3Npb24uJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1NSxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJib251c1wiLCBcIndpbnRlclwiLCBhbmQgXCJ0b3Bzb2lsXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnQ292ZXIgY3JvcHMgcHJvdmlkZXMgYSBib251cyBieSBjdXJiaW5nIHdpbnRlciB0b3Bzb2lsIGVyb3Npb24uJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA0NSxcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Jyb2tlbiBncmFtbWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdQbHVyYWwgXCJDb3ZlciBjcm9wc1wiIHJlcXVpcmVzIFwicHJvdmlkZVwiLCBub3QgXCJwcm92aWRlc1wiLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ByaW9yLXRvLXN0YXJ0JyxcbiAgICBqb3VybmFsVGFnOiAnQUNPVVNUSUNTJyxcbiAgICBjYXRlZ29yeTogJ1dvcmR5IFByZXBvc2l0aW9uJyxcbiAgICBvcmlnaW5hbDogJ1RlY2huaWNpYW5zIGNhbGlicmF0ZWQgZXZlcnkgbWljcm9waG9uZSBwcmlvciB0byB0aGUgc3RhcnQgb2YgdGhlIGNoYW1iZXIgdGVzdC4nLFxuICAgIHJlZHVuZGFudFNwYW5zOiBbJ3ByaW9yIHRvIHRoZSBzdGFydCBvZiddLFxuICAgIHRyaW1tZWRXb3JkczogWydwcmlvcicsICd0bycsICd0aGUnLCAnc3RhcnQnLCAnb2YnXSxcbiAgICBvcHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWJlc3QnLFxuICAgICAgICB0ZXh0OiAnVGVjaG5pY2lhbnMgY2FsaWJyYXRlZCBldmVyeSBtaWNyb3Bob25lIGJlZm9yZSB0aGUgY2hhbWJlciB0ZXN0LicsXG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiAxMDAsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdPcHRpbWFsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIkJlZm9yZVwiIHJlcGxhY2VzIGZpdmUgd29yZHMgKFwicHJpb3IgdG8gdGhlIHN0YXJ0IG9mXCIpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC13b3JkeScsXG4gICAgICAgIHRleHQ6ICdUZWNobmljaWFucyBjYWxpYnJhdGVkIGV2ZXJ5IG1pY3JvcGhvbmUgcHJldmlvdXMgdG8gdGhlIGNoYW1iZXIgdGVzdC4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHdvcmR5JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdcIlByZXZpb3VzIHRvXCIgaXMgc3RpZmYgYW5kIHdvcmRpZXIgdGhhbiBcImJlZm9yZVwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1kcm9wJyxcbiAgICAgICAgdGV4dDogJ1RlY2huaWNpYW5zIGNhbGlicmF0ZWQgbWljcm9waG9uZXMgYmVmb3JlIHRoZSB0ZXN0LicsXG4gICAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICAgIG1lYW5pbmdTY29yZTogNTYsXG4gICAgICAgIGZhaWx1cmVUYWc6ICdEcm9wcGVkIGtleSBtZWFuaW5nJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdEcm9wcGVkIFwiZXZlcnlcIiBhbmQgXCJjaGFtYmVyXCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3B0LWdyYW0nLFxuICAgICAgICB0ZXh0OiAnVGVjaG5pY2lhbnMgY2FsaWJyYXRlZCBldmVyeSBtaWNyb3Bob25lcyBiZWZvcmUgdGhlIGNoYW1iZXIgdGVzdC4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ2LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiRXZlcnlcIiBtdXN0IHBhaXIgd2l0aCBzaW5ndWxhciBcIm1pY3JvcGhvbmVcIi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZXZlcnQtYmFjaycsXG4gICAgam91cm5hbFRhZzogJ05FVFdPUktTJyxcbiAgICBjYXRlZ29yeTogJ1JlZHVuZGFuY3knLFxuICAgIG9yaWdpbmFsOiAnVGhlIHJvdXRlciBhdXRvbWF0aWNhbGx5IHJldmVydGVkIGJhY2sgdG8gZmFjdG9yeSBmaXJtd2FyZSBhZnRlciB0aGUgb3V0YWdlLicsXG4gICAgcmVkdW5kYW50U3BhbnM6IFsnYmFjayddLFxuICAgIHRyaW1tZWRXb3JkczogWydiYWNrJ10sXG4gICAgb3B0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ29wdC1iZXN0JyxcbiAgICAgICAgdGV4dDogJ1RoZSByb3V0ZXIgYXV0b21hdGljYWxseSByZXZlcnRlZCB0byBmYWN0b3J5IGZpcm13YXJlIGFmdGVyIHRoZSBvdXRhZ2UuJyxcbiAgICAgICAgaXNPcHRpbWFsOiB0cnVlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ09wdGltYWwnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1wiUmV2ZXJ0XCIgYWxyZWFkeSBtZWFucyByZXR1cm4gdG8gYSBwcmV2aW91cyBzdGF0ZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtcmVkJyxcbiAgICAgICAgdGV4dDogJ1RoZSByb3V0ZXIgYXV0b21hdGljYWxseSByZXZlcnRlZCBiYWNrIGFnYWluIHRvIGZhY3RvcnkgZmlybXdhcmUgYWZ0ZXIgdGhlIG91dGFnZS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDEwMCxcbiAgICAgICAgZmFpbHVyZVRhZzogJ1N0aWxsIHJlZHVuZGFudCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnQWRkZWQgZXZlbiBtb3JlIHJlZHVuZGFuY3kgKFwiYmFjayBhZ2FpblwiKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvcHQtZHJvcCcsXG4gICAgICAgIHRleHQ6ICdUaGUgcm91dGVyIHJldmVydGVkIHRvIGZpcm13YXJlIGFmdGVyIHRoZSBvdXRhZ2UuJyxcbiAgICAgICAgaXNPcHRpbWFsOiBmYWxzZSxcbiAgICAgICAgbWVhbmluZ1Njb3JlOiA1MixcbiAgICAgICAgZmFpbHVyZVRhZzogJ0Ryb3BwZWQga2V5IG1lYW5pbmcnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ0Ryb3BwZWQgXCJhdXRvbWF0aWNhbGx5XCIgYW5kIFwiZmFjdG9yeVwiLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ29wdC1ncmFtJyxcbiAgICAgICAgdGV4dDogJ1RoZSByb3V0ZXIgYXV0b21hdGljIHJldmVydGVkIHRvIGZhY3RvcnkgZmlybXdhcmUgYWZ0ZXIgdGhlIG91dGFnZS4nLFxuICAgICAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgICAgICBtZWFuaW5nU2NvcmU6IDQ2LFxuICAgICAgICBmYWlsdXJlVGFnOiAnQnJva2VuIGdyYW1tYXInLFxuICAgICAgICBleHBsYW5hdGlvbjogJ05lZWRzIGFkdmVyYiBcImF1dG9tYXRpY2FsbHlcIiByYXRoZXIgdGhhbiBhZGplY3RpdmUgXCJhdXRvbWF0aWNcIi4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIENvbmZldHRpTGV0dGVyLFxuICBGbG9hdGluZ0NhbGxvdXQsXG4gIElua1NwbGF0dGVyLFxuICBTY2FsZVZpc3VhbFN0YXRlLFxuICBTdGFtcEVmZmVjdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IENPTkZFVFRJX0NPTE9SUyA9IFtcbiAgeyB0ZXh0OiAnI0ZBRjZFRScsIGJnOiAnI0I5MUMxQycgfSwgLy8gZWRpdG9yaWFsIGNyaW1zb25cbiAgeyB0ZXh0OiAnIzFDMTkxNycsIGJnOiAnI0VBQjMwOCcgfSwgLy8gYnJhc3MgZ29sZFxuICB7IHRleHQ6ICcjRkFGNkVFJywgYmc6ICcjMUMxOTE3JyB9LCAvLyBuZXdzcHJpbnQgaW5rXG4gIHsgdGV4dDogJyMxQzE5MTcnLCBiZzogJyNFN0RGRDEnIH0sIC8vIGFyY2hpdmFsIHBhcGVyXG4gIHsgdGV4dDogJyNGQUY2RUUnLCBiZzogJyMwRjc2NkUnIH0sIC8vIHByb29mcmVhZGVyIHRlYWxcbl07XG5cbmV4cG9ydCBjbGFzcyBTY2FsZUNhbnZhc1JlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ0xvYWRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIC8vIFN0YWdlIHJlY3RhbmdsZSB3aGVyZSB0aGUgYmFsYW5jZSBzY2FsZSBzaXRzICh1cGRhdGVkIGZyb20gRE9NICNzY2FsZS1zdGFnZSlcbiAgcHJpdmF0ZSBzdGFnZVJlY3QgPSB7IHg6IDAsIHk6IDIxMCwgd2lkdGg6IDEyODAsIGhlaWdodDogMjIwIH07XG5cbiAgLy8gU3ByaW5nIHBoeXNpY3MgZm9yIHRoZSBiYWxhbmNlIGJlYW1cbiAgcHJpdmF0ZSBhbmdsZSA9IDAuMDg7XG4gIHByaXZhdGUgYW5ndWxhclZlbCA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0QW5nbGUgPSAwLjA4O1xuICBwcml2YXRlIGlkbGVUaW1lID0gMDtcbiAgcHJpdmF0ZSBzaGFrZVRpbWUgPSAwO1xuICBwcml2YXRlIGJhbGFuY2VHbG93ID0gMDtcbiAgcHJpdmF0ZSBmbGFzaENvbG9yID0gJyc7XG4gIHByaXZhdGUgZmxhc2hBbHBoYSA9IDA7XG5cbiAgcHJpdmF0ZSB2aXN1YWxTdGF0ZTogU2NhbGVWaXN1YWxTdGF0ZSA9IHtcbiAgICBvcmlnaW5hbFdvcmRzOiAxMixcbiAgICBwcmV2aWV3V29yZHM6IG51bGwsXG4gICAgcHJldmlld0xhYmVsOiBudWxsLFxuICAgIHZlcmRpY3Q6ICdpZGxlJyxcbiAgICB2ZXJkaWN0VGV4dDogJycsXG4gICAgbWVhbmluZ1BjdDogbnVsbCxcbiAgICB3b3JkQ291bnREaXNwbGF5OiAxMixcbiAgfTtcblxuICBwcml2YXRlIGNvbmZldHRpOiBDb25mZXR0aUxldHRlcltdID0gW107XG4gIHByaXZhdGUgc3BsYXR0ZXJzOiBJbmtTcGxhdHRlcltdID0gW107XG4gIHByaXZhdGUgY2FsbG91dHM6IEZsb2F0aW5nQ2FsbG91dFtdID0gW107XG4gIHByaXZhdGUgc3RhbXA6IFN0YW1wRWZmZWN0ID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgbGFiZWw6ICdBUFBST1ZFRCcsXG4gICAgc3VibGFiZWw6ICdDT05DSVNFJyxcbiAgICBlbGFwc2VkOiAwLFxuICAgIGR1cmF0aW9uOiAxLjA1LFxuICAgIHg6IDY0MCxcbiAgICB5OiAzMjAsXG4gICAgcm90YXRpb246IC0wLjE0LFxuICAgIGNvbG9yOiAnI0I5MUMxQycsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuXG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvY29weV9kZXNrLnBuZyc7XG4gICAgaW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuYmdJbWFnZSA9IGltZztcbiAgICAgIHRoaXMuYmdMb2FkZWQgPSB0cnVlO1xuICAgIH07XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZShzdGFnZUVsPzogSFRNTEVsZW1lbnQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuXG4gICAgaWYgKHN0YWdlRWwpIHtcbiAgICAgIGNvbnN0IHJlY3QgPSBzdGFnZUVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHJlY3Qud2lkdGggPiA0MCAmJiByZWN0LmhlaWdodCA+IDQwKSB7XG4gICAgICAgIHRoaXMuc3RhZ2VSZWN0ID0ge1xuICAgICAgICAgIHg6IHJlY3QubGVmdCxcbiAgICAgICAgICB5OiByZWN0LnRvcCxcbiAgICAgICAgICB3aWR0aDogcmVjdC53aWR0aCxcbiAgICAgICAgICBoZWlnaHQ6IHJlY3QuaGVpZ2h0LFxuICAgICAgICB9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zdGFnZVJlY3QgPSB7XG4gICAgICB4OiAwLFxuICAgICAgeTogdGhpcy5oZWlnaHQgKiAwLjI4LFxuICAgICAgd2lkdGg6IHRoaXMud2lkdGgsXG4gICAgICBoZWlnaHQ6IHRoaXMuaGVpZ2h0ICogMC4zLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhZ2VSZWN0KHJlY3Q6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHdpZHRoOiBudW1iZXI7IGhlaWdodDogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAocmVjdC53aWR0aCA+IDQwICYmIHJlY3QuaGVpZ2h0ID4gNDApIHtcbiAgICAgIHRoaXMuc3RhZ2VSZWN0ID0gcmVjdDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0U2NhbGVTdGF0ZShzdGF0ZTogU2NhbGVWaXN1YWxTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMudmlzdWFsU3RhdGUgPSBzdGF0ZTtcblxuICAgIGlmIChzdGF0ZS52ZXJkaWN0ID09PSAnYmFsYW5jZWQnKSB7XG4gICAgICB0aGlzLnRhcmdldEFuZ2xlID0gMDtcbiAgICAgIHRoaXMuYmFsYW5jZUdsb3cgPSAxO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUudmVyZGljdCA9PT0gJ292ZXJ3ZWlnaHQnKSB7XG4gICAgICAvLyBSaWdodCBwYW4gKHdvcmQgY291bnQpIHNpbmtzIGhlYXZpbHlcbiAgICAgIHRoaXMudGFyZ2V0QW5nbGUgPSAwLjI5O1xuICAgICAgdGhpcy5zaGFrZVRpbWUgPSAwLjM0O1xuICAgICAgdGhpcy5mbGFzaENvbG9yID0gJyNCOTFDMUMnO1xuICAgICAgdGhpcy5mbGFzaEFscGhhID0gMC4xNjtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnZlcmRpY3QgPT09ICd1bmRlcndlaWdodCcpIHtcbiAgICAgIC8vIExlZnQgcGFuIChtZWFuaW5nKSBzaG9vdHMgdXAgYmVjYXVzZSBtZWFuaW5nL2dyYW1tYXIgZHJvcHBlZFxuICAgICAgdGhpcy50YXJnZXRBbmdsZSA9IC0wLjI5O1xuICAgICAgdGhpcy5zaGFrZVRpbWUgPSAwLjM0O1xuICAgICAgdGhpcy5mbGFzaENvbG9yID0gJyNCOTFDMUMnO1xuICAgICAgdGhpcy5mbGFzaEFscGhhID0gMC4xNjtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnZlcmRpY3QgPT09ICdwcmV2aWV3JyAmJiBzdGF0ZS5wcmV2aWV3V29yZHMgIT09IG51bGwpIHtcbiAgICAgIC8vIEdlbnRseSByZXNwb25kIHRvIHdvcmQtY291bnQgZGlmZmVyZW5jZSB3aXRob3V0IHNwb2lsaW5nIG1lYW5pbmdcbiAgICAgIGNvbnN0IHJhdGlvID0gKHN0YXRlLnByZXZpZXdXb3JkcyAtIHN0YXRlLm9yaWdpbmFsV29yZHMpIC8gTWF0aC5tYXgoMSwgc3RhdGUub3JpZ2luYWxXb3Jkcyk7XG4gICAgICAvLyBTaG9ydGVyIG9wdGlvbnMgbGlmdCB0aGUgcmlnaHQgcGFuIHNsaWdodGx5OyBsb25nZXIgb3B0aW9ucyBzaW5rIHRoZSByaWdodCBwYW5cbiAgICAgIHRoaXMudGFyZ2V0QW5nbGUgPSBNYXRoLm1heCgtMC4xNiwgTWF0aC5taW4oMC4yMiwgMC4xNCArIHJhdGlvICogMC41NSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBJZGxlOiBvcmlnaW5hbCBzZW50ZW5jZSBpcyBibG9hdGVkLCBzbyByaWdodCBwYW4gdGlsdHMgZG93biBzbGlnaHRseVxuICAgICAgdGhpcy50YXJnZXRBbmdsZSA9IDAuMTQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTdGFtcChsYWJlbDogc3RyaW5nLCBzdWJsYWJlbDogc3RyaW5nLCBjb2xvciA9ICcjQjkxQzFDJyk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zdGFnZVJlY3QueCArIHRoaXMuc3RhZ2VSZWN0LndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5zdGFnZVJlY3QueSArIHRoaXMuc3RhZ2VSZWN0LmhlaWdodCAqIDAuNDg7XG4gICAgdGhpcy5zdGFtcCA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIGxhYmVsLFxuICAgICAgc3VibGFiZWwsXG4gICAgICBlbGFwc2VkOiAwLFxuICAgICAgZHVyYXRpb246IDEuMDUsXG4gICAgICB4OiBjeCxcbiAgICAgIHk6IGN5LFxuICAgICAgcm90YXRpb246IC0wLjE0ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wOCxcbiAgICAgIGNvbG9yLFxuICAgIH07XG4gICAgdGhpcy5mbGFzaENvbG9yID0gJyMxNTgwM0QnO1xuICAgIHRoaXMuZmxhc2hBbHBoYSA9IDAuMTI7XG5cbiAgICAvLyBTcGF3biBjcmlzcCBpbmsgc3BsYXR0ZXIgZHJvcGxldHMgYXJvdW5kIHRoZSBzdGFtcFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDkwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIHRoaXMuc3BsYXR0ZXJzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwLFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM2LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCAtIDM1LFxuICAgICAgICByYWRpdXM6IDIgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduQ29uZmV0dGlMZXR0ZXJzKHdvcmRzOiBzdHJpbmdbXSwgb3JpZ2luWT86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhd0NoYXJzID0gd29yZHNcbiAgICAgIC5qb2luKCcgJylcbiAgICAgIC5yZXBsYWNlKC9bXkEtWmEtejAtOV0vZywgJycpXG4gICAgICAudG9VcHBlckNhc2UoKVxuICAgICAgLnNwbGl0KCcnKTtcblxuICAgIGNvbnN0IGNoYXJzID0gcmF3Q2hhcnMubGVuZ3RoID4gMCA/IHJhd0NoYXJzIDogWydDJywgJ1UnLCAnVCcsICchJ107XG4gICAgLy8gRW5zdXJlIGF0IGxlYXN0IDE0IGNvbmZldHRpIGxldHRlciB0aWxlcyBmb3IgYSBqb3lmdWwgYnVyc3RcbiAgICBjb25zdCBjb3VudCA9IE1hdGgubWluKDM0LCBNYXRoLm1heCgxNCwgY2hhcnMubGVuZ3RoICogMikpO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zdGFnZVJlY3QueCArIHRoaXMuc3RhZ2VSZWN0LndpZHRoICogMC41O1xuICAgIGNvbnN0IHN0YXJ0WSA9IG9yaWdpblkgPz8gTWF0aC5tYXgoOTYsIHRoaXMuc3RhZ2VSZWN0LnkgLSAxNik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGNoYXIgPSBjaGFyc1tpICUgY2hhcnMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHBhbGV0dGUgPSBDT05GRVRUSV9DT0xPUlNbaSAlIENPTkZFVFRJX0NPTE9SUy5sZW5ndGhdO1xuICAgICAgY29uc3Qgc3ByZWFkWCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIE1hdGgubWluKDM2MCwgdGhpcy53aWR0aCAqIDAuNDUpO1xuICAgICAgdGhpcy5jb25mZXR0aS5wdXNoKHtcbiAgICAgICAgY2hhcixcbiAgICAgICAgeDogY3ggKyBzcHJlYWRYLFxuICAgICAgICB5OiBzdGFydFkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2MCxcbiAgICAgICAgdnk6IC0xNDAgLSBNYXRoLnJhbmRvbSgpICogMjIwLFxuICAgICAgICByb3RhdGlvbjogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC44LFxuICAgICAgICB2Um90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3LjUsXG4gICAgICAgIHNpemU6IDE2ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICBjb2xvcjogcGFsZXR0ZS50ZXh0LFxuICAgICAgICBiZ0NvbG9yOiBwYWxldHRlLmJnLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjY1LFxuICAgICAgICBmbHV0dGVyUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkNhbGxvdXQodGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nLCBvZmZzZXRYID0gMCwgb2Zmc2V0WSA9IDApOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuc3RhZ2VSZWN0LnggKyB0aGlzLnN0YWdlUmVjdC53aWR0aCAqIDAuNSArIG9mZnNldFg7XG4gICAgY29uc3QgY3kgPSB0aGlzLnN0YWdlUmVjdC55ICsgdGhpcy5zdGFnZVJlY3QuaGVpZ2h0ICogMC4zNSArIG9mZnNldFk7XG4gICAgdGhpcy5jYWxsb3V0cy5wdXNoKHtcbiAgICAgIHRleHQsXG4gICAgICB4OiBjeCxcbiAgICAgIHk6IGN5LFxuICAgICAgdnk6IC01OCxcbiAgICAgIGNvbG9yLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4xNSxcbiAgICAgIHNjYWxlOiAxLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNsZWFyRWZmZWN0cygpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmZldHRpID0gW107XG4gICAgdGhpcy5zcGxhdHRlcnMgPSBbXTtcbiAgICB0aGlzLmNhbGxvdXRzID0gW107XG4gICAgdGhpcy5zdGFtcC5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmJhbGFuY2VHbG93ID0gMDtcbiAgICB0aGlzLmZsYXNoQWxwaGEgPSAwO1xuICAgIHRoaXMuc2hha2VUaW1lID0gMDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIGR0KSk7XG4gICAgdGhpcy5pZGxlVGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBTbW9vdGggc3ByaW5nLWRhbXBlciBwaHlzaWNzIG9uIHRoZSBmdWxjcnVtIGJlYW1cbiAgICBjb25zdCBicmVhdGhlID1cbiAgICAgIHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ2lkbGUnIHx8IHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ3ByZXZpZXcnXG4gICAgICAgID8gTWF0aC5zaW4odGhpcy5pZGxlVGltZSAqIDIuMSkgKiAwLjAxNFxuICAgICAgICA6IDA7XG4gICAgY29uc3QgZGVzaXJlZCA9IHRoaXMudGFyZ2V0QW5nbGUgKyBicmVhdGhlO1xuICAgIGNvbnN0IHN0aWZmbmVzcyA9IDEzNTtcbiAgICBjb25zdCBkYW1waW5nID0gMTMuNTtcbiAgICBjb25zdCBmb3JjZSA9IChkZXNpcmVkIC0gdGhpcy5hbmdsZSkgKiBzdGlmZm5lc3M7XG4gICAgdGhpcy5hbmd1bGFyVmVsICs9IChmb3JjZSAtIHRoaXMuYW5ndWxhclZlbCAqIGRhbXBpbmcpICogY2xhbXBlZER0O1xuICAgIHRoaXMuYW5nbGUgKz0gdGhpcy5hbmd1bGFyVmVsICogY2xhbXBlZER0O1xuXG4gICAgaWYgKHRoaXMuc2hha2VUaW1lID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWUgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZSAtIGNsYW1wZWREdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJhbGFuY2VHbG93ID4gMCkge1xuICAgICAgdGhpcy5iYWxhbmNlR2xvdyA9IE1hdGgubWF4KDAsIHRoaXMuYmFsYW5jZUdsb3cgLSBjbGFtcGVkRHQgKiAxLjEpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5mbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5mbGFzaEFscGhhIC0gY2xhbXBlZER0ICogMC41NSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0YW1wXG4gICAgaWYgKHRoaXMuc3RhbXAuYWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YW1wLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMuc3RhbXAuZWxhcHNlZCA+PSB0aGlzLnN0YW1wLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuc3RhbXAuYWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNvbmZldHRpIGxldHRlcnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBjLmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgYy52eSArPSA0MjAgKiBjbGFtcGVkRHQ7IC8vIGdlbnRsZSBwYXBlciBncmF2aXR5XG4gICAgICBjLnZ4ICo9IDEgLSAwLjg1ICogY2xhbXBlZER0O1xuICAgICAgYy54ICs9IChjLnZ4ICsgTWF0aC5zaW4odGhpcy5pZGxlVGltZSAqIDcgKyBjLmZsdXR0ZXJQaGFzZSkgKiAzMikgKiBjbGFtcGVkRHQ7XG4gICAgICBjLnkgKz0gYy52eSAqIGNsYW1wZWREdDtcbiAgICAgIGMucm90YXRpb24gKz0gYy52Um90ICogY2xhbXBlZER0O1xuICAgICAgY29uc3QgdCA9IGMubGlmZSAvIGMubWF4TGlmZTtcbiAgICAgIGMuYWxwaGEgPSB0ID4gMC42NSA/IE1hdGgubWF4KDAsIDEgLSAodCAtIDAuNjUpIC8gMC4zNSkgOiAxO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBpbmsgc3BsYXR0ZXJzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BsYXR0ZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGxhdHRlcnNbaV07XG4gICAgICBzLmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGxhdHRlcnMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMudnggKj0gMSAtIDQuMiAqIGNsYW1wZWREdDtcbiAgICAgIHMudnkgPSBzLnZ5ICogKDEgLSA0LjIgKiBjbGFtcGVkRHQpICsgMTgwICogY2xhbXBlZER0O1xuICAgICAgcy54ICs9IHMudnggKiBjbGFtcGVkRHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGNsYW1wZWREdDtcbiAgICAgIHMuYWxwaGEgPSBNYXRoLm1heCgwLCAwLjg1ICogKDEgLSBzLmxpZmUgLyBzLm1heExpZmUpKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgY2FsbG91dHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jYWxsb3V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuY2FsbG91dHNbaV07XG4gICAgICBmLmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKGYubGlmZSA+PSBmLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgZi55ICs9IGYudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBmLnZ5ICo9IDEgLSAxLjUgKiBjbGFtcGVkRHQ7XG4gICAgICBjb25zdCB0ID0gZi5saWZlIC8gZi5tYXhMaWZlO1xuICAgICAgZi5hbHBoYSA9IHQgPiAwLjU1ID8gTWF0aC5tYXgoMCwgMSAtICh0IC0gMC41NSkgLyAwLjQ1KSA6IDE7XG4gICAgICBmLnNjYWxlID0gdCA8IDAuMTQgPyAwLjg1ICsgKHQgLyAwLjE0KSAqIDAuMjIgOiAxLjAyO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc2hvd1NjYWxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIHRoaXMuZHJhd0JhY2tncm91bmQoY3R4KTtcblxuICAgIGlmIChzaG93U2NhbGUpIHtcbiAgICAgIHRoaXMuZHJhd0JhbGFuY2VTY2FsZShjdHgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmZsYXNoQWxwaGEgPiAwLjAwMikge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMuZmxhc2hDb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHRoaXMuZmxhc2hBbHBoYTtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1NwbGF0dGVycyhjdHgpO1xuICAgIHRoaXMuZHJhd1N0YW1wKGN0eCk7XG4gICAgdGhpcy5kcmF3Q29uZmV0dGkoY3R4KTtcbiAgICB0aGlzLmRyYXdDYWxsb3V0cyhjdHgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tncm91bmQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICAvLyBXYXJtIGZhbGxiYWNrIGZpbGxcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGM0VDRTAnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGNvbnN0IGl3ID0gdGhpcy5iZ0ltYWdlLm5hdHVyYWxXaWR0aCB8fCAyMDQ4O1xuICAgICAgY29uc3QgaWggPSB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodCB8fCAxMDI0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh0aGlzLndpZHRoIC8gaXcsIHRoaXMuaGVpZ2h0IC8gaWgpO1xuICAgICAgY29uc3QgZHcgPSBpdyAqIHNjYWxlO1xuICAgICAgY29uc3QgZGggPSBpaCAqIHNjYWxlO1xuICAgICAgY29uc3QgZHggPSAodGhpcy53aWR0aCAtIGR3KSAqIDAuNTtcbiAgICAgIGNvbnN0IGR5ID0gKHRoaXMuaGVpZ2h0IC0gZGgpICogMC41O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1hZ2UsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZWRpdG9yaWFsIHZpZ25ldHRlIGZvciBsZWdpYmlsaXR5XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDUsXG4gICAgICBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjI1LFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC43OFxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTAsIDI0MCwgMC4wOCknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg0MiwgMzEsIDIxLCAwLjE2KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCYWxhbmNlU2NhbGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5zdGFnZVJlY3Q7XG4gICAgY29uc3QgY3ggPSByLnggKyByLndpZHRoICogMC41O1xuICAgIGNvbnN0IGNvbXBhY3QgPSByLmhlaWdodCA8IDE1NSB8fCB0aGlzLndpZHRoIDwgNjgwO1xuXG4gICAgLy8gRml0IGdlb21ldHJ5IGNsZWFubHkgaW5zaWRlIHN0YWdlUmVjdFxuICAgIGNvbnN0IHNjYWxlRmFjdG9yID0gTWF0aC5taW4oXG4gICAgICAxLjE1LFxuICAgICAgTWF0aC5tYXgoMC41NiwgTWF0aC5taW4oci53aWR0aCAvIDU2MCwgci5oZWlnaHQgLyAxODUpKVxuICAgICk7XG5cbiAgICBjb25zdCBzaGFrZVggPVxuICAgICAgdGhpcy5zaGFrZVRpbWUgPiAwID8gTWF0aC5zaW4odGhpcy5zaGFrZVRpbWUgKiA1NSkgKiA2ICogKHRoaXMuc2hha2VUaW1lIC8gMC4zNCkgOiAwO1xuXG4gICAgY29uc3QgYmFzZVkgPSByLnkgKyByLmhlaWdodCAqIDAuODY7XG4gICAgY29uc3QgcGl2b3RZID0gYmFzZVkgLSAxMDQgKiBzY2FsZUZhY3RvcjtcbiAgICBjb25zdCBiZWFtSGFsZiA9IDE1OCAqIHNjYWxlRmFjdG9yO1xuICAgIGNvbnN0IGNoYWluTGVuID0gNTggKiBzY2FsZUZhY3RvcjtcbiAgICBjb25zdCBwYW5XaWR0aCA9IDEwOCAqIHNjYWxlRmFjdG9yO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4ICsgc2hha2VYLCAwKTtcblxuICAgIC8vIFN1YnRsZSBydWxlZCBiYXNlbGluZSBvbiBwYXBlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI4LCAyNSwgMjMsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygtYmVhbUhhbGYgKiAxLjM1LCBiYXNlWSArIDYgKiBzY2FsZUZhY3Rvcik7XG4gICAgY3R4LmxpbmVUbyhiZWFtSGFsZiAqIDEuMzUsIGJhc2VZICsgNiAqIHNjYWxlRmFjdG9yKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFcXVpbGlicml1bSBkaWFsIGFyYyBiZWhpbmQgcGl2b3RcbiAgICBjb25zdCBkaWFsUmFkaXVzID0gNDYgKiBzY2FsZUZhY3RvcjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoMCwgcGl2b3RZKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyOCwgMjUsIDIzLCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBkaWFsUmFkaXVzLCAtTWF0aC5QSSAqIDAuNzUsIC1NYXRoLlBJICogMC4yNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVGljayBtYXJrcyBhbG9uZyB0b3AgZGlhbFxuICAgIGZvciAobGV0IGkgPSAtMzsgaSA8PSAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAtTWF0aC5QSSAqIDAuNSArIGkgKiAwLjEzO1xuICAgICAgY29uc3QgaW5uZXIgPSBpID09PSAwID8gZGlhbFJhZGl1cyAtIDkgKiBzY2FsZUZhY3RvciA6IGRpYWxSYWRpdXMgLSA1ICogc2NhbGVGYWN0b3I7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpID09PSAwID8gJyNCOTFDMUMnIDogJ3JnYmEoMjgsIDI1LCAyMywgMC4zNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGkgPT09IDAgPyAyLjIgOiAxLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKE1hdGguY29zKGEpICogaW5uZXIsIE1hdGguc2luKGEpICogaW5uZXIpO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIChkaWFsUmFkaXVzICsgMiksIE1hdGguc2luKGEpICogKGRpYWxSYWRpdXMgKyAyKSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQmFsYW5jZSBnbG93IGhhbG8gd2hlbiBlcXVpbGlicml1bSBoaXRcbiAgICBpZiAodGhpcy5iYWxhbmNlR2xvdyA+IDAuMDEpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMSwgMTI4LCA2MSwgJHt0aGlzLmJhbGFuY2VHbG93ICogMC4yMn0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgZGlhbFJhZGl1cyAqIDEuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBQZWRlc3RhbCBiYXNlICYgY2VudHJhbCBwaWxsYXIgKGVkaXRvcmlhbCBpbmstYmxhY2sgJiBicnVzaGVkIGJyYXNzKVxuICAgIGNvbnN0IGJhc2VXID0gMTEyICogc2NhbGVGYWN0b3I7XG4gICAgY29uc3QgYmFzZUggPSAxNCAqIHNjYWxlRmFjdG9yO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzI5MjUyNCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoLWJhc2VXICogMC41LCBiYXNlWSAtIGJhc2VIICogMC41LCBiYXNlVywgYmFzZUgsIDUgKiBzY2FsZUZhY3Rvcik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEJyYXNzIGFjY2VudCB0cmltIG9uIHBlZGVzdGFsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjQjQ4QTNDJztcbiAgICBjdHguZmlsbFJlY3QoLWJhc2VXICogMC40MiwgYmFzZVkgLSBiYXNlSCAqIDAuNSwgYmFzZVcgKiAwLjg0LCAzICogc2NhbGVGYWN0b3IpO1xuXG4gICAgLy8gVGFwZXJlZCBmdWxjcnVtIHBpbGxhclxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFDMTkxNyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLTEyICogc2NhbGVGYWN0b3IsIGJhc2VZIC0gYmFzZUggKiAwLjUpO1xuICAgIGN0eC5saW5lVG8oLTUuNSAqIHNjYWxlRmFjdG9yLCBwaXZvdFkpO1xuICAgIGN0eC5saW5lVG8oNS41ICogc2NhbGVGYWN0b3IsIHBpdm90WSk7XG4gICAgY3R4LmxpbmVUbygxMiAqIHNjYWxlRmFjdG9yLCBiYXNlWSAtIGJhc2VIICogMC41KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEZ1bGNydW0gdHJpYW5nbGUgaGlnaGxpZ2h0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjQzk5RTRCJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBwaXZvdFkgLSAxMiAqIHNjYWxlRmFjdG9yKTtcbiAgICBjdHgubGluZVRvKC0xMCAqIHNjYWxlRmFjdG9yLCBwaXZvdFkgKyA4ICogc2NhbGVGYWN0b3IpO1xuICAgIGN0eC5saW5lVG8oMTAgKiBzY2FsZUZhY3RvciwgcGl2b3RZICsgOCAqIHNjYWxlRmFjdG9yKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENvbXB1dGUgcm90YXRlZCBiZWFtIGVuZHBvaW50c1xuICAgIGNvbnN0IGNvc0EgPSBNYXRoLmNvcyh0aGlzLmFuZ2xlKTtcbiAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4odGhpcy5hbmdsZSk7XG4gICAgY29uc3QgbGVmdFggPSAtYmVhbUhhbGYgKiBjb3NBO1xuICAgIGNvbnN0IGxlZnRZID0gcGl2b3RZIC0gYmVhbUhhbGYgKiBzaW5BO1xuICAgIGNvbnN0IHJpZ2h0WCA9IGJlYW1IYWxmICogY29zQTtcbiAgICBjb25zdCByaWdodFkgPSBwaXZvdFkgKyBiZWFtSGFsZiAqIHNpbkE7XG5cbiAgICAvLyBCZWFtIG5lZWRsZSBwb2ludGluZyB1cCBpbnRvIHRoZSBkaWFsXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKDAsIHBpdm90WSk7XG4gICAgY3R4LnJvdGF0ZSh0aGlzLmFuZ2xlKTtcblxuICAgIGNvbnN0IG5lZWRsZUNvbG9yID1cbiAgICAgIHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ2JhbGFuY2VkJ1xuICAgICAgICA/ICcjMTU4MDNEJ1xuICAgICAgICA6IHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ292ZXJ3ZWlnaHQnIHx8IHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ3VuZGVyd2VpZ2h0J1xuICAgICAgICAgID8gJyNCOTFDMUMnXG4gICAgICAgICAgOiAnIzFDMTkxNyc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbmVlZGxlQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNiAqIHNjYWxlRmFjdG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgIGN0eC5saW5lVG8oMCwgLWRpYWxSYWRpdXMgKyA0ICogc2NhbGVGYWN0b3IpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyb3NzYmVhbSBiYXJcbiAgICBjb25zdCBiZWFtR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAtNSAqIHNjYWxlRmFjdG9yLCAwLCA1ICogc2NhbGVGYWN0b3IpO1xuICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLCAnI0Q0QUY1QScpO1xuICAgIGJlYW1HcmFkLmFkZENvbG9yU3RvcCgwLjUsICcjQTE3OTJFJyk7XG4gICAgYmVhbUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjNkU1MDFCJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJlYW1HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KC1iZWFtSGFsZiAtIDYgKiBzY2FsZUZhY3RvciwgLTQuNSAqIHNjYWxlRmFjdG9yLCAoYmVhbUhhbGYgKyA2ICogc2NhbGVGYWN0b3IpICogMiwgOSAqIHNjYWxlRmFjdG9yLCA0ICogc2NhbGVGYWN0b3IpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQzE5MTcnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRW5kIGZpbmlhbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxQzE5MTcnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKC1iZWFtSGFsZiwgMCwgNS41ICogc2NhbGVGYWN0b3IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKGJlYW1IYWxmLCAwLCA1LjUgKiBzY2FsZUZhY3RvciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ2VudHJhbCBwaXZvdCByaXZldFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZBRjZFRSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQzE5MTcnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjIgKiBzY2FsZUZhY3RvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCBwaXZvdFksIDcuNSAqIHNjYWxlRmFjdG9yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBMZWZ0IFBhbjogTUVBTklOR1xuICAgIHRoaXMuZHJhd1BhbihcbiAgICAgIGN0eCxcbiAgICAgIGxlZnRYLFxuICAgICAgbGVmdFksXG4gICAgICBjaGFpbkxlbixcbiAgICAgIHBhbldpZHRoLFxuICAgICAgc2NhbGVGYWN0b3IsXG4gICAgICAnbGVmdCcsXG4gICAgICBjb21wYWN0XG4gICAgKTtcblxuICAgIC8vIFJpZ2h0IFBhbjogV09SRCBDT1VOVFxuICAgIHRoaXMuZHJhd1BhbihcbiAgICAgIGN0eCxcbiAgICAgIHJpZ2h0WCxcbiAgICAgIHJpZ2h0WSxcbiAgICAgIGNoYWluTGVuLFxuICAgICAgcGFuV2lkdGgsXG4gICAgICBzY2FsZUZhY3RvcixcbiAgICAgICdyaWdodCcsXG4gICAgICBjb21wYWN0XG4gICAgKTtcblxuICAgIC8vIFN0YXR1cyB2ZXJkaWN0IHBpbGwgY2VudGVyZWQgb24gcGVkZXN0YWwgYmFzZVxuICAgIGNvbnN0IHN0YXR1c1RleHQgPSB0aGlzLnZpc3VhbFN0YXRlLnZlcmRpY3RUZXh0O1xuICAgIGlmIChzdGF0dXNUZXh0KSB7XG4gICAgICBjb25zdCBwaWxsRm9udFNpemUgPSBNYXRoLm1heCgxMSwgTWF0aC5yb3VuZCgxMS41ICogc2NhbGVGYWN0b3IpKTtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke3BpbGxGb250U2l6ZX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHN0YXR1c1RleHQpLndpZHRoO1xuICAgICAgY29uc3QgcHcgPSB0dyArIDIyICogc2NhbGVGYWN0b3I7XG4gICAgICBjb25zdCBwaCA9IDIyICogc2NhbGVGYWN0b3I7XG4gICAgICBjb25zdCBweSA9IGJhc2VZICsgMTIgKiBzY2FsZUZhY3RvcjtcblxuICAgICAgbGV0IHBpbGxCZyA9ICcjMjkyNTI0JztcbiAgICAgIGxldCBwaWxsRmcgPSAnI0ZBRjZFRSc7XG4gICAgICBpZiAodGhpcy52aXN1YWxTdGF0ZS52ZXJkaWN0ID09PSAnYmFsYW5jZWQnKSB7XG4gICAgICAgIHBpbGxCZyA9ICcjMTU4MDNEJztcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ292ZXJ3ZWlnaHQnIHx8XG4gICAgICAgIHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ3VuZGVyd2VpZ2h0J1xuICAgICAgKSB7XG4gICAgICAgIHBpbGxCZyA9ICcjQjkxQzFDJztcbiAgICAgIH0gZWxzZSBpZiAodGhpcy52aXN1YWxTdGF0ZS52ZXJkaWN0ID09PSAncHJldmlldycpIHtcbiAgICAgICAgcGlsbEJnID0gJyM3ODM1MEYnO1xuICAgICAgfVxuXG4gICAgICBjdHguZmlsbFN0eWxlID0gcGlsbEJnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdCgtcHcgKiAwLjUsIHB5IC0gcGggKiAwLjUsIHB3LCBwaCwgNCk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gcGlsbEZnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHN0YXR1c1RleHQsIDAsIHB5ICsgMC41KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFuKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGFuY2hvclg6IG51bWJlcixcbiAgICBhbmNob3JZOiBudW1iZXIsXG4gICAgY2hhaW5MZW46IG51bWJlcixcbiAgICBwYW5XaWR0aDogbnVtYmVyLFxuICAgIHM6IG51bWJlcixcbiAgICBzaWRlOiAnbGVmdCcgfCAncmlnaHQnLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3dheSA9IC10aGlzLmFuZ3VsYXJWZWwgKiAwLjA0NTtcbiAgICBjb25zdCBwYW5ZID0gYW5jaG9yWSArIGNoYWluTGVuO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGFuY2hvclgsIGFuY2hvclkpO1xuICAgIGN0eC5yb3RhdGUoc3dheSk7XG5cbiAgICAvLyBDaGFpbnNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzU3NTM0RSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNiAqIHM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgMCk7XG4gICAgY3R4LmxpbmVUbygtcGFuV2lkdGggKiAwLjQyLCBjaGFpbkxlbik7XG4gICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICBjdHgubGluZVRvKHBhbldpZHRoICogMC40MiwgY2hhaW5MZW4pO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFBhbiB3ZWlnaHRzIHNpdHRpbmcgb24gdGhlIHRyYXlcbiAgICBpZiAoc2lkZSA9PT0gJ2xlZnQnKSB7XG4gICAgICB0aGlzLmRyYXdNZWFuaW5nV2VpZ2h0cyhjdHgsIDAsIGNoYWluTGVuLCBwYW5XaWR0aCwgcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhd1dvcmRXZWlnaHRzKGN0eCwgMCwgY2hhaW5MZW4sIHBhbldpZHRoLCBzKTtcbiAgICB9XG5cbiAgICAvLyBCcmFzcyB0cmF5IGRpc2hcbiAgICBjb25zdCB0cmF5R3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBjaGFpbkxlbiAtIDIsIDAsIGNoYWluTGVuICsgMTEgKiBzKTtcbiAgICB0cmF5R3JhZC5hZGRDb2xvclN0b3AoMCwgJyNENEFGNUEnKTtcbiAgICB0cmF5R3JhZC5hZGRDb2xvclN0b3AoMSwgJyM4QzY2MjEnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdHJheUdyYWQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQzE5MTcnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oLXBhbldpZHRoICogMC41LCBjaGFpbkxlbik7XG4gICAgY3R4LmxpbmVUbyhwYW5XaWR0aCAqIDAuNSwgY2hhaW5MZW4pO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHBhbldpZHRoICogMC4zOCwgY2hhaW5MZW4gKyAxMiAqIHMsIDAsIGNoYWluTGVuICsgMTIgKiBzKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygtcGFuV2lkdGggKiAwLjM4LCBjaGFpbkxlbiArIDEyICogcywgLXBhbldpZHRoICogMC41LCBjaGFpbkxlbik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUGFuIGxhYmVsIHVuZGVybmVhdGggdHJheVxuICAgIGNvbnN0IGxhYmVsRm9udCA9IE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKChjb21wYWN0ID8gMTAgOiAxMS41KSAqIHMpKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtsYWJlbEZvbnR9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxQzE5MTcnO1xuXG4gICAgaWYgKHNpZGUgPT09ICdsZWZ0Jykge1xuICAgICAgY29uc3QgbVRleHQgPVxuICAgICAgICB0aGlzLnZpc3VhbFN0YXRlLm1lYW5pbmdQY3QgIT09IG51bGxcbiAgICAgICAgICA/IGBNRUFOSU5HICR7dGhpcy52aXN1YWxTdGF0ZS5tZWFuaW5nUGN0fSVgXG4gICAgICAgICAgOiAnTUVBTklORyc7XG4gICAgICBjdHguZmlsbFRleHQobVRleHQsIDAsIGNoYWluTGVuICsgMTUgKiBzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgd0NvdW50ID0gdGhpcy52aXN1YWxTdGF0ZS5wcmV2aWV3V29yZHMgPz8gdGhpcy52aXN1YWxTdGF0ZS53b3JkQ291bnREaXNwbGF5O1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3dDb3VudH0gV09SRFNgLCAwLCBjaGFpbkxlbiArIDE1ICogcyk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgICB2b2lkIHBhblk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNZWFuaW5nV2VpZ2h0cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIHRyYXlZOiBudW1iZXIsXG4gICAgcGFuV2lkdGg6IG51bWJlcixcbiAgICBzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcGN0ID0gdGhpcy52aXN1YWxTdGF0ZS5tZWFuaW5nUGN0O1xuICAgIGNvbnN0IGlzTG9zdCA9IHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ3VuZGVyd2VpZ2h0JztcbiAgICBjb25zdCBpc0JhbGFuY2VkID0gdGhpcy52aXN1YWxTdGF0ZS52ZXJkaWN0ID09PSAnYmFsYW5jZWQnO1xuXG4gICAgY29uc3Qgc2VhbFcgPSBwYW5XaWR0aCAqIDAuNTI7XG4gICAgY29uc3Qgc2VhbEggPSAyNiAqIHM7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gaXNMb3N0ID8gJyNGRUUyRTInIDogaXNCYWxhbmNlZCA/ICcjRENGQ0U3JyA6ICcjRkFGNkVFJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0xvc3QgPyAnI0I5MUMxQycgOiBpc0JhbGFuY2VkID8gJyMxNTgwM0QnIDogJyMxQzE5MTcnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjggKiBzO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoY3ggLSBzZWFsVyAqIDAuNSwgdHJheVkgLSBzZWFsSCwgc2VhbFcsIHNlYWxILCA0ICogcyk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBCcmFzcyBoYW5kbGUgcmluZyBvbiB0b3Agb2Ygd2VpZ2h0XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNBMTc5MkUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyICogcztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgdHJheVkgLSBzZWFsSCAtIDMgKiBzLCA1ICogcywgTWF0aC5QSSwgMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3QgZm9udFN6ID0gTWF0aC5tYXgoMTAsIE1hdGgucm91bmQoMTIgKiBzKSk7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Zm9udFN6fXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzTG9zdCA/ICcjQjkxQzFDJyA6IGlzQmFsYW5jZWQgPyAnIzE1ODAzRCcgOiAnIzI5MjUyNCc7XG4gICAgY29uc3QgbGFiZWwgPSBwY3QgPT09IG51bGwgPyAnMTAwJT8nIDogYCR7cGN0fSVgO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgY3gsIHRyYXlZIC0gc2VhbEggKiAwLjUgKyAxKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dvcmRXZWlnaHRzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgdHJheVk6IG51bWJlcixcbiAgICBwYW5XaWR0aDogbnVtYmVyLFxuICAgIHM6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCB3b3JkcyA9IHRoaXMudmlzdWFsU3RhdGUucHJldmlld1dvcmRzID8/IHRoaXMudmlzdWFsU3RhdGUud29yZENvdW50RGlzcGxheTtcbiAgICBjb25zdCBvcmlnID0gTWF0aC5tYXgoMSwgdGhpcy52aXN1YWxTdGF0ZS5vcmlnaW5hbFdvcmRzKTtcbiAgICBjb25zdCBibG9ja3MgPSBNYXRoLm1heCgyLCBNYXRoLm1pbig4LCBNYXRoLnJvdW5kKCh3b3JkcyAvIG9yaWcpICogNikpKTtcbiAgICBjb25zdCBpc0hlYXZ5ID0gdGhpcy52aXN1YWxTdGF0ZS52ZXJkaWN0ID09PSAnb3ZlcndlaWdodCc7XG4gICAgY29uc3QgaXNCYWxhbmNlZCA9IHRoaXMudmlzdWFsU3RhdGUudmVyZGljdCA9PT0gJ2JhbGFuY2VkJztcblxuICAgIGNvbnN0IGNvbHMgPSAzO1xuICAgIGNvbnN0IGJ3ID0gKHBhbldpZHRoICogMC43MikgLyBjb2xzO1xuICAgIGNvbnN0IGJoID0gOSAqIHM7XG4gICAgY29uc3QgZ2FwID0gMiAqIHM7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJsb2NrczsgaSsrKSB7XG4gICAgICBjb25zdCBjb2wgPSBpICUgY29scztcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgY29uc3QgYnggPSBjeCAtIChjb2xzICogYncgKyAoY29scyAtIDEpICogZ2FwKSAqIDAuNSArIGNvbCAqIChidyArIGdhcCk7XG4gICAgICBjb25zdCBieSA9IHRyYXlZIC0gKHJvdyArIDEpICogKGJoICsgZ2FwKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSGVhdnlcbiAgICAgICAgPyAnI0I5MUMxQydcbiAgICAgICAgOiBpc0JhbGFuY2VkXG4gICAgICAgICAgPyAnIzE1ODAzRCdcbiAgICAgICAgICA6IHJvdyA+PSAxXG4gICAgICAgICAgICA/ICcjNTc1MzRFJ1xuICAgICAgICAgICAgOiAnIzI5MjUyNCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGJ4LCBieSwgYncsIGJoLCAyICogcyk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YW1wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YW1wLmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdCA9IHRoaXMuc3RhbXAuZWxhcHNlZCAvIHRoaXMuc3RhbXAuZHVyYXRpb247XG4gICAgLy8gRmFzdCBzbGFtIGluICgwLi4wLjE0KSwgaG9sZCAoMC4xNC4uMC43MiksIGZhZGUgb3V0ICgwLjcyLi4xLjApXG4gICAgbGV0IHNjYWxlID0gMTtcbiAgICBsZXQgYWxwaGEgPSAwLjk0O1xuICAgIGlmICh0IDwgMC4xNCkge1xuICAgICAgY29uc3QgcCA9IHQgLyAwLjE0O1xuICAgICAgc2NhbGUgPSAxLjkgLSAwLjk2ICogKDEgLSBNYXRoLnBvdygxIC0gcCwgMykpO1xuICAgICAgYWxwaGEgPSBNYXRoLm1pbigwLjk1LCBwICogMS40KTtcbiAgICB9IGVsc2UgaWYgKHQgPCAwLjIyKSB7XG4gICAgICBjb25zdCBwID0gKHQgLSAwLjE0KSAvIDAuMDg7XG4gICAgICBzY2FsZSA9IDAuOTQgKyAwLjA2ICogcDtcbiAgICB9IGVsc2UgaWYgKHQgPiAwLjcyKSB7XG4gICAgICBhbHBoYSA9IE1hdGgubWF4KDAsIDAuOTQgKiAoMSAtICh0IC0gMC43MikgLyAwLjI4KSk7XG4gICAgfVxuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHRoaXMuc3RhbXAueCwgdGhpcy5zdGFtcC55KTtcbiAgICBjdHgucm90YXRlKHRoaXMuc3RhbXAucm90YXRpb24pO1xuICAgIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuXG4gICAgY29uc3QgdyA9IDIzMjtcbiAgICBjb25zdCBoID0gNzY7XG5cbiAgICAvLyBQYXBlci10aW50IGluayBiYWNraW5nIHNvIHN0YW1wIHBvcHMgY3Jpc3BseSBvdmVyIHRoZSBzY2FsZVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTAsIDI0NiwgMjM4LCAwLjkpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCgtdyAqIDAuNSwgLWggKiAwLjUsIHcsIGgsIDgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBPdXRlciBkb3VibGUgcnViYmVyLXN0YW1wIGJvcmRlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuc3RhbXAuY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCgtdyAqIDAuNSwgLWggKiAwLjUsIHcsIGgsIDgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoLXcgKiAwLjUgKyA2LCAtaCAqIDAuNSArIDYsIHcgLSAxMiwgaCAtIDEyLCA0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNYWluIHN0YW1wIHRleHRcbiAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5zdGFtcC5jb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5mb250ID0gJzcwMCAzMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dCh0aGlzLnN0YW1wLmxhYmVsLCAwLCAtNyk7XG5cbiAgICAvLyBTdWItbGFiZWxcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQodGhpcy5zdGFtcC5zdWJsYWJlbCwgMCwgMjApO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwbGF0dGVycyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwbGF0dGVycykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHMuYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNCOTFDMUMnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLngsIHMueSwgcy5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbmZldHRpKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29uZmV0dGkpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGMueCwgYy55KTtcbiAgICAgIGN0eC5yb3RhdGUoYy5yb3RhdGlvbik7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBjLmFscGhhO1xuXG4gICAgICBjb25zdCBib3ggPSBjLnNpemUgKiAxLjM4O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGMuYmdDb2xvcjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI4LCAyNSwgMjMsIDAuMjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdCgtYm94ICogMC41LCAtYm94ICogMC41LCBib3gsIGJveCwgMyk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gYy5jb2xvcjtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoYy5zaXplKX1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChjLmNoYXIsIDAsIDEpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhbGxvdXRzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuY2FsbG91dHMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGYueCwgZi55KTtcbiAgICAgIGN0eC5zY2FsZShmLnNjYWxlLCBmLnNjYWxlKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGYuYWxwaGE7XG5cbiAgICAgIGN0eC5mb250ID0gJzcwMCAyMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgICAvLyBDcmlzcCBjcmVhbSBoYWxvIGJlaGluZCB0ZXh0IGZvciBoaWdoIGNvbnRyYXN0XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MCwgMjQ2LCAyMzgsIDAuOTIpJztcbiAgICAgIGN0eC5zdHJva2VUZXh0KGYudGV4dCwgMCwgMCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmLmNvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGYudGV4dCwgMCwgMCk7XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IERlc2tBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgY291bnRXb3JkcywgUFVaWkxFX0JBTksgfSBmcm9tICcuL3B1enpsZXMnO1xuaW1wb3J0IHsgU2NhbGVDYW52YXNSZW5kZXJlciB9IGZyb20gJy4vc2NhbGVDYW52YXMnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVPcHRpb24sXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMaWZldGltZVN0YXRzLFxuICBQdXp6bGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTSElGVF9EVVJBVElPTiA9IDYwO1xuY29uc3QgVElNRV9CT05VU19CQVNFID0gMztcbmNvbnN0IFRJTUVfQk9OVVNfU1RSRUFLID0gNDtcbmNvbnN0IFRJTUVfUEVOQUxUWSA9IDM7XG5jb25zdCBDT1JSRUNUX0FEVkFOQ0VfREVMQVkgPSAxLjA4O1xuY29uc3QgV1JPTkdfQ09PTERPV05fREVMQVkgPSAwLjg1O1xuXG5jb25zdCBERUZBVUxUX1NUQVRTOiBMaWZldGltZVN0YXRzID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIHRvdGFsRWRpdGVkOiAwLFxuICB0b3RhbFdvcmRzVHJpbW1lZDogMCxcbn07XG5cbmZ1bmN0aW9uIHNodWZmbGVBcnJheTxUPihpdGVtczogVFtdKTogVFtdIHtcbiAgY29uc3QgYXJyID0gWy4uLml0ZW1zXTtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICB9XG4gIHJldHVybiBhcnI7XG59XG5cbmZ1bmN0aW9uIGVzY2FwZUh0bWwodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpXG4gICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbn1cblxuZnVuY3Rpb24gaGlnaGxpZ2h0T3JpZ2luYWxEaWZmKG9yaWdpbmFsOiBzdHJpbmcsIHNwYW5zOiBzdHJpbmdbXSk6IHN0cmluZyB7XG4gIGxldCBodG1sID0gZXNjYXBlSHRtbChvcmlnaW5hbCk7XG4gIGZvciAoY29uc3Qgc3BhbiBvZiBzcGFucykge1xuICAgIGNvbnN0IGVzY2FwZWRTcGFuID0gZXNjYXBlSHRtbChzcGFuKTtcbiAgICBjb25zdCBwYXR0ZXJuID0gbmV3IFJlZ0V4cChgKCR7ZXNjYXBlZFNwYW4ucmVwbGFjZSgvWy4qKz9eJHt9KCl8W1xcXVxcXFxdL2csICdcXFxcJCYnKX0pYCwgJ2knKTtcbiAgICBodG1sID0gaHRtbC5yZXBsYWNlKHBhdHRlcm4sICc8ZGVsIGNsYXNzPVwiZGlmZi1jdXRcIj4kMTwvZGVsPicpO1xuICB9XG4gIHJldHVybiBodG1sO1xufVxuXG5jbGFzcyBCcmV2aXR5RnVsY3J1bUdhbWUge1xuICBwcml2YXRlIHJlbmRlcmVyOiBTY2FsZUNhbnZhc1JlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBEZXNrQXVkaW87XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBzdGFnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXNrTWFpbjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aW1lclZhbHVlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsdWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWNjdXJhY3lWYWx1ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdHJlYWtWYWx1ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGpvdXJuYWxUYWdFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2F0ZWdvcnlUYWdFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3JpZ2luYWxXb3Jkc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvcmlnaW5hbFNlbnRlbmNlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQmFubmVyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9wdGlvbnNHcmlkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9wdGlvbkJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcblxuICBwcml2YXRlIHRpdGxlQmVzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRyb2xIaW50RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlTY29yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5UmVjb3JkQmFkZ2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeUVkaXRlZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5QWNjdXJhY3lFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVN0cmVha0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5V29yZHNFbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZUxlZnQgPSBTSElGVF9EVVJBVElPTjtcbiAgcHJpdmF0ZSBsYXN0V2hvbGVTZWNvbmQgPSBTSElGVF9EVVJBVElPTjtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0Q291bnQgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzQ291bnQgPSAwO1xuICBwcml2YXRlIHdvcmRzVHJpbW1lZCA9IDA7XG5cbiAgcHJpdmF0ZSBkZWNrOiBQdXp6bGVbXSA9IFtdO1xuICBwcml2YXRlIHB1enpsZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50UHV6emxlOiBQdXp6bGUgPSBQVVpaTEVfQkFOS1swXTtcbiAgcHJpdmF0ZSBjdXJyZW50T3B0aW9uczogQWN0aXZlT3B0aW9uW10gPSBbXTtcblxuICBwcml2YXRlIGxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBlbmRpbmdBZHZhbmNlVGltZXIgPSAwO1xuICBwcml2YXRlIHBlbmRpbmdVbmxvY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgaG92ZXJlZEluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnYW1lcGFkSW5kZXggPSAwO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbGlmZXRpbWU6IExpZmV0aW1lU3RhdHMgPSB7IC4uLkRFRkFVTFRfU1RBVFMgfTtcbiAgcHJpdmF0ZSBsYXN0UmFmVGltZSA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXNrLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgU2NhbGVDYW52YXNSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgRGVza0F1ZGlvKCk7XG5cbiAgICB0aGlzLnN0YWdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NhbGUtc3RhZ2UnKSE7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSE7XG4gICAgdGhpcy5kZXNrTWFpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXNrLW1haW4nKSE7XG5cbiAgICB0aGlzLnRpbWVyVmFsdWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSE7XG4gICAgdGhpcy5zY29yZVZhbHVlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuYWNjdXJhY3lWYWx1ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hY2N1cmFjeScpITtcbiAgICB0aGlzLnN0cmVha1ZhbHVlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpITtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuam91cm5hbFRhZ0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtdGFnJykhO1xuICAgIHRoaXMuY2F0ZWdvcnlUYWdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXRlZ29yeS10YWcnKSE7XG4gICAgdGhpcy5vcmlnaW5hbFdvcmRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JpZ2luYWwtd29yZHMnKSE7XG4gICAgdGhpcy5vcmlnaW5hbFNlbnRlbmNlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JpZ2luYWwtc2VudGVuY2UnKSE7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhbm5lcicpITtcbiAgICB0aGlzLm9wdGlvbnNHcmlkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3B0aW9ucy1ncmlkJykhO1xuXG4gICAgdGhpcy50aXRsZUJlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0JykhO1xuICAgIHRoaXMudGl0bGVDb250cm9sSGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2wtaGludCcpITtcbiAgICB0aGlzLnN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucmVzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5zdW1tYXJ5U2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXNjb3JlJykhO1xuICAgIHRoaXMuc3VtbWFyeVJlY29yZEJhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1yZWNvcmQnKSE7XG4gICAgdGhpcy5zdW1tYXJ5RWRpdGVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1lZGl0ZWQnKSE7XG4gICAgdGhpcy5zdW1tYXJ5QWNjdXJhY3lFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWFjY3VyYWN5JykhO1xuICAgIHRoaXMuc3VtbWFyeVN0cmVha0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3RyZWFrJykhO1xuICAgIHRoaXMuc3VtbWFyeVdvcmRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS13b3JkcycpITtcblxuICAgIHRoaXMuaXNUb3VjaERldmljZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICBpZiAodGhpcy5pc1RvdWNoRGV2aWNlKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnRFbC50ZXh0Q29udGVudCA9ICdUYXAgdGhlIHNoYXJwZXN0IHBocmFzaW5nIHRvIGJhbGFuY2UgdGhlIHNjYWxlJztcbiAgICB9XG5cbiAgICB0aGlzLm9wdGlvbkJ1dHRvbnMgPSBBcnJheS5mcm9tKFxuICAgICAgdGhpcy5vcHRpb25zR3JpZEVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcub3B0aW9uLWNhcmQnKVxuICAgICk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmh5ZHJhdGVTdG9yYWdlKCk7XG4gICAgdGhpcy5zeW5jU3RhZ2VMYXlvdXQoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBTdGFydCBsaXZlIGFuaW1hdGlvbiBsb29wXG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVN0b3JhZ2UoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8TGlmZXRpbWVTdGF0cz4+KCdicmV2aXR5X3N0YXRzJywgREVGQVVMVF9TVEFUUyk7XG4gICAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLmxpZmV0aW1lID0ge1xuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyAoc2F2ZWQuaGlnaFNjb3JlIGFzIG51bWJlcikgOiAwLFxuICAgICAgICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5iZXN0U3RyZWFrKSA/IChzYXZlZC5iZXN0U3RyZWFrIGFzIG51bWJlcikgOiAwLFxuICAgICAgICAgIHRvdGFsRWRpdGVkOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQudG90YWxFZGl0ZWQpID8gKHNhdmVkLnRvdGFsRWRpdGVkIGFzIG51bWJlcikgOiAwLFxuICAgICAgICAgIHRvdGFsV29yZHNUcmltbWVkOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQudG90YWxXb3Jkc1RyaW1tZWQpXG4gICAgICAgICAgICA/IChzYXZlZC50b3RhbFdvcmRzVHJpbW1lZCBhcyBudW1iZXIpXG4gICAgICAgICAgICA6IDAsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMucmVuZGVyVGl0bGVCZXN0KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayB0byBkZWZhdWx0IHN0YXRzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZUJlc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGlmZXRpbWUuaGlnaFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC50ZXh0Q29udGVudCA9IGBERVNLIFJFQ09SRDogJHt0aGlzLmxpZmV0aW1lLmhpZ2hTY29yZX0gUFRTICBcdTIwMjIgIEJFU1QgU1RSRUFLOiAke3RoaXMubGlmZXRpbWUuYmVzdFN0cmVha31gO1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRoZSB0aXRsZSBvdmVybGF5IHRvIHN0YXJ0IGNsZWFubHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMub3B0aW9uQnV0dG9ucy5mb3JFYWNoKChidG4sIGlkeCkgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJlbnRlcicsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLnBvaW50ZXJUeXBlID09PSAnbW91c2UnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMubG9ja2VkKSB7XG4gICAgICAgICAgdGhpcy5wcmV2aWV3T3B0aW9uKGlkeCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKGUpID0+IHtcbiAgICAgICAgaWYgKGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5sb2NrZWQpIHtcbiAgICAgICAgICB0aGlzLmNsZWFyUHJldmlldygpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuc2VsZWN0T3B0aW9uKGlkeCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ29yaWVudGF0aW9uY2hhbmdlJywgdGhpcy5oYW5kbGVSZXNpemUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5zeW5jU3RhZ2VMYXlvdXQoKTtcbiAgfTtcblxuICBwcml2YXRlIHN5bmNTdGFnZUxheW91dCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSh0aGlzLnN0YWdlRWwpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5zdGFnZUVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXRTdGFnZVJlY3Qoe1xuICAgICAgICB4OiByZWN0LmxlZnQsXG4gICAgICAgIHk6IHJlY3QudG9wLFxuICAgICAgICB3aWR0aDogcmVjdC53aWR0aCxcbiAgICAgICAgaGVpZ2h0OiByZWN0LmhlaWdodCxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGcmFtZSB0aGUgbGl2ZSBicmFzcyBzY2FsZSBwcm91ZGx5IGluIHRoZSB1cHBlciBiYW5kIGFib3ZlIHRoZSB0aXRsZSBzaGVldFxuICAgICAgdGhpcy5yZW5kZXJlci5zZXRTdGFnZVJlY3Qoe1xuICAgICAgICB4OiAwLFxuICAgICAgICB5OiB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjA1LFxuICAgICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0ICogMC4zNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93biA9IChlOiBLZXlib2FyZEV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcblxuICAgIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgbWFwOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge1xuICAgICAgICAnMSc6IDAsXG4gICAgICAgIGE6IDAsXG4gICAgICAgICcyJzogMSxcbiAgICAgICAgYjogMSxcbiAgICAgICAgJzMnOiAyLFxuICAgICAgICBjOiAyLFxuICAgICAgICAnNCc6IDMsXG4gICAgICAgIGQ6IDMsXG4gICAgICB9O1xuICAgICAgaWYgKGtleSBpbiBtYXApIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNlbGVjdE9wdGlvbihtYXBba2V5XSk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT5cbiAgICAgIHByZXNzZWQoaWR4KSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5sb2NrZWQpIHtcbiAgICAgIGxldCBtb3ZlZCA9IGZhbHNlO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEyKSkge1xuICAgICAgICAvLyBVcFxuICAgICAgICB0aGlzLmdhbWVwYWRJbmRleCA9ICh0aGlzLmdhbWVwYWRJbmRleCArIDIpICUgNDtcbiAgICAgICAgbW92ZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgxMykpIHtcbiAgICAgICAgLy8gRG93blxuICAgICAgICB0aGlzLmdhbWVwYWRJbmRleCA9ICh0aGlzLmdhbWVwYWRJbmRleCArIDIpICUgNDtcbiAgICAgICAgbW92ZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgxNCkpIHtcbiAgICAgICAgLy8gTGVmdFxuICAgICAgICB0aGlzLmdhbWVwYWRJbmRleCA9IHRoaXMuZ2FtZXBhZEluZGV4ICUgMiA9PT0gMSA/IHRoaXMuZ2FtZXBhZEluZGV4IC0gMSA6IHRoaXMuZ2FtZXBhZEluZGV4ICsgMTtcbiAgICAgICAgbW92ZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgxNSkpIHtcbiAgICAgICAgLy8gUmlnaHRcbiAgICAgICAgdGhpcy5nYW1lcGFkSW5kZXggPSB0aGlzLmdhbWVwYWRJbmRleCAlIDIgPT09IDAgPyB0aGlzLmdhbWVwYWRJbmRleCArIDEgOiB0aGlzLmdhbWVwYWRJbmRleCAtIDE7XG4gICAgICAgIG1vdmVkID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKG1vdmVkKSB7XG4gICAgICAgIHRoaXMub3B0aW9uQnV0dG9uc1t0aGlzLmdhbWVwYWRJbmRleF0/LmZvY3VzKCk7XG4gICAgICAgIHRoaXMucHJldmlld09wdGlvbih0aGlzLmdhbWVwYWRJbmRleCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSkge1xuICAgICAgICB0aGlzLnNlbGVjdE9wdGlvbih0aGlzLmdhbWVwYWRJbmRleCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYj8ucHJlc3NlZCkpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5zdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVBhcGVyKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudGltZUxlZnQgPSBTSElGVF9EVVJBVElPTjtcbiAgICB0aGlzLmxhc3RXaG9sZVNlY29uZCA9IFNISUZUX0RVUkFUSU9OO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuY29ycmVjdENvdW50ID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzQ291bnQgPSAwO1xuICAgIHRoaXMud29yZHNUcmltbWVkID0gMDtcbiAgICB0aGlzLmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucGVuZGluZ0FkdmFuY2VUaW1lciA9IDA7XG4gICAgdGhpcy5wZW5kaW5nVW5sb2NrVGltZXIgPSAwO1xuICAgIHRoaXMuaG92ZXJlZEluZGV4ID0gbnVsbDtcblxuICAgIHRoaXMuZGVjayA9IHNodWZmbGVBcnJheShQVVpaTEVfQkFOSyk7XG4gICAgdGhpcy5wdXp6bGVJbmRleCA9IDA7XG5cbiAgICB0aGlzLnJlbmRlcmVyLmNsZWFyRWZmZWN0cygpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZGVza01haW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmxvYWRQdXp6bGUoMCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIC8vIFN5bmMgc3RhZ2UgbGF5b3V0IGFmdGVyIERPTSBiZWNvbWVzIHZpc2libGVcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5zeW5jU3RhZ2VMYXlvdXQoKSk7XG4gICAgdGhpcy5zeW5jU3RhZ2VMYXlvdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFB1enpsZShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4ID49IHRoaXMuZGVjay5sZW5ndGgpIHtcbiAgICAgIC8vIFJlc2h1ZmZsZSBmb3IgZW5kbGVzcyBoaWdoLXNwZWVkIHNoaWZ0c1xuICAgICAgY29uc3QgbGFzdElkID0gdGhpcy5jdXJyZW50UHV6emxlLmlkO1xuICAgICAgdGhpcy5kZWNrID0gc2h1ZmZsZUFycmF5KFBVWlpMRV9CQU5LKTtcbiAgICAgIGlmICh0aGlzLmRlY2tbMF0uaWQgPT09IGxhc3RJZCAmJiB0aGlzLmRlY2subGVuZ3RoID4gMSkge1xuICAgICAgICBbdGhpcy5kZWNrWzBdLCB0aGlzLmRlY2tbMV1dID0gW3RoaXMuZGVja1sxXSwgdGhpcy5kZWNrWzBdXTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHV6emxlSW5kZXggPSAwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnB1enpsZUluZGV4ID0gaW5kZXg7XG4gICAgfVxuXG4gICAgdGhpcy5jdXJyZW50UHV6emxlID0gdGhpcy5kZWNrW3RoaXMucHV6emxlSW5kZXhdO1xuICAgIGNvbnN0IGxldHRlcnM6IEFycmF5PCdBJyB8ICdCJyB8ICdDJyB8ICdEJz4gPSBbJ0EnLCAnQicsICdDJywgJ0QnXTtcbiAgICBjb25zdCBzaHVmZmxlZE9wdHMgPSBzaHVmZmxlQXJyYXkodGhpcy5jdXJyZW50UHV6emxlLm9wdGlvbnMpO1xuXG4gICAgdGhpcy5jdXJyZW50T3B0aW9ucyA9IHNodWZmbGVkT3B0cy5tYXAoKG9wdCwgaWR4KSA9PiAoe1xuICAgICAgLi4ub3B0LFxuICAgICAgbGV0dGVyOiBsZXR0ZXJzW2lkeF0sXG4gICAgICB3b3JkQ291bnQ6IGNvdW50V29yZHMob3B0LnRleHQpLFxuICAgIH0pKTtcblxuICAgIGNvbnN0IG9yaWdXb3JkcyA9IGNvdW50V29yZHModGhpcy5jdXJyZW50UHV6emxlLm9yaWdpbmFsKTtcbiAgICB0aGlzLmpvdXJuYWxUYWdFbC50ZXh0Q29udGVudCA9IHRoaXMuY3VycmVudFB1enpsZS5qb3VybmFsVGFnO1xuICAgIHRoaXMuY2F0ZWdvcnlUYWdFbC50ZXh0Q29udGVudCA9IHRoaXMuY3VycmVudFB1enpsZS5jYXRlZ29yeS50b1VwcGVyQ2FzZSgpO1xuICAgIHRoaXMub3JpZ2luYWxXb3Jkc0VsLnRleHRDb250ZW50ID0gYCR7b3JpZ1dvcmRzfSBXT1JEU2A7XG4gICAgdGhpcy5vcmlnaW5hbFNlbnRlbmNlRWwudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRQdXp6bGUub3JpZ2luYWw7XG5cbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyRWwuY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJhbm5lciBpZGxlJztcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyRWwudGV4dENvbnRlbnQgPSB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgID8gJ1RhcCB0aGUgc2hvcnRlc3QgY29tcGxldGUgcGhyYXNpbmcgdGhhdCBrZWVwcyAxMDAlIG1lYW5pbmcnXG4gICAgICA6ICdIb3ZlciB0byB3ZWlnaCB3b3JkIGNvdW50IFx1MjAyMiBDbGljayBvciBwcmVzcyAxXHUyMDEzNCB0byBzdGFtcCB5b3VyIGVkaXQnO1xuXG4gICAgdGhpcy5vcHRpb25CdXR0b25zLmZvckVhY2goKGJ0biwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvcHQgPSB0aGlzLmN1cnJlbnRPcHRpb25zW2lkeF07XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ29wdGlvbi1jYXJkJztcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuXG4gICAgICBjb25zdCBrZXlCYWRnZSA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcub3B0LWtleScpIGFzIEhUTUxFbGVtZW50O1xuICAgICAgY29uc3QgY291bnRCYWRnZSA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcub3B0LXdvcmRzJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBjb25zdCB0ZXh0RWwgPSBidG4ucXVlcnlTZWxlY3RvcignLm9wdC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICAgIGtleUJhZGdlLnRleHRDb250ZW50ID0gdGhpcy5pc1RvdWNoRGV2aWNlID8gb3B0LmxldHRlciA6IGAke29wdC5sZXR0ZXJ9IFx1MDBCNyAke2lkeCArIDF9YDtcbiAgICAgIGNvdW50QmFkZ2UudGV4dENvbnRlbnQgPSBgJHtvcHQud29yZENvdW50fSB3b3Jkc2A7XG4gICAgICB0ZXh0RWwudGV4dENvbnRlbnQgPSBvcHQudGV4dDtcbiAgICB9KTtcblxuICAgIHRoaXMuaG92ZXJlZEluZGV4ID0gbnVsbDtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFNjYWxlU3RhdGUoe1xuICAgICAgb3JpZ2luYWxXb3Jkczogb3JpZ1dvcmRzLFxuICAgICAgcHJldmlld1dvcmRzOiBudWxsLFxuICAgICAgcHJldmlld0xhYmVsOiBudWxsLFxuICAgICAgdmVyZGljdDogJ2lkbGUnLFxuICAgICAgdmVyZGljdFRleHQ6IGBPUklHSU5BTDogJHtvcmlnV29yZHN9IFdPUkRTIChCTE9BVEVEKWAsXG4gICAgICBtZWFuaW5nUGN0OiBudWxsLFxuICAgICAgd29yZENvdW50RGlzcGxheTogb3JpZ1dvcmRzLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmV2aWV3T3B0aW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2NrZWQgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG9wdCA9IHRoaXMuY3VycmVudE9wdGlvbnNbaW5kZXhdO1xuICAgIGlmICghb3B0KSByZXR1cm47XG4gICAgaWYgKHRoaXMuaG92ZXJlZEluZGV4ICE9PSBpbmRleCkge1xuICAgICAgdGhpcy5ob3ZlcmVkSW5kZXggPSBpbmRleDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUhvdmVyKCk7XG4gICAgfVxuXG4gICAgY29uc3Qgb3JpZ1dvcmRzID0gY291bnRXb3Jkcyh0aGlzLmN1cnJlbnRQdXp6bGUub3JpZ2luYWwpO1xuICAgIGNvbnN0IGRpZmYgPSBvcmlnV29yZHMgLSBvcHQud29yZENvdW50O1xuICAgIGNvbnN0IGRpZmZTdHIgPSBkaWZmID4gMCA/IGAtJHtkaWZmfSBXT1JEU2AgOiBkaWZmID09PSAwID8gJ1NBTUUgTEVOR1RIJyA6IGArJHtNYXRoLmFicyhkaWZmKX0gV09SRFNgO1xuXG4gICAgdGhpcy5yZW5kZXJlci5zZXRTY2FsZVN0YXRlKHtcbiAgICAgIG9yaWdpbmFsV29yZHM6IG9yaWdXb3JkcyxcbiAgICAgIHByZXZpZXdXb3Jkczogb3B0LndvcmRDb3VudCxcbiAgICAgIHByZXZpZXdMYWJlbDogb3B0LmxldHRlcixcbiAgICAgIHZlcmRpY3Q6ICdwcmV2aWV3JyxcbiAgICAgIHZlcmRpY3RUZXh0OiBgT1BUSU9OICR7b3B0LmxldHRlcn06ICR7b3B0LndvcmRDb3VudH0gV09SRFMgKCR7ZGlmZlN0cn0pYCxcbiAgICAgIG1lYW5pbmdQY3Q6IG51bGwsXG4gICAgICB3b3JkQ291bnREaXNwbGF5OiBvcHQud29yZENvdW50LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclByZXZpZXcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubG9ja2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmhvdmVyZWRJbmRleCA9IG51bGw7XG4gICAgY29uc3Qgb3JpZ1dvcmRzID0gY291bnRXb3Jkcyh0aGlzLmN1cnJlbnRQdXp6bGUub3JpZ2luYWwpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2NhbGVTdGF0ZSh7XG4gICAgICBvcmlnaW5hbFdvcmRzOiBvcmlnV29yZHMsXG4gICAgICBwcmV2aWV3V29yZHM6IG51bGwsXG4gICAgICBwcmV2aWV3TGFiZWw6IG51bGwsXG4gICAgICB2ZXJkaWN0OiAnaWRsZScsXG4gICAgICB2ZXJkaWN0VGV4dDogYE9SSUdJTkFMOiAke29yaWdXb3Jkc30gV09SRFMgKEJMT0FURUQpYCxcbiAgICAgIG1lYW5pbmdQY3Q6IG51bGwsXG4gICAgICB3b3JkQ291bnREaXNwbGF5OiBvcmlnV29yZHMsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0T3B0aW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG9wdCA9IHRoaXMuY3VycmVudE9wdGlvbnNbaW5kZXhdO1xuICAgIGlmICghb3B0KSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZExvYWQoKTtcbiAgICB0aGlzLmF0dGVtcHRzQ291bnQgKz0gMTtcblxuICAgIGNvbnN0IG9yaWdXb3JkcyA9IGNvdW50V29yZHModGhpcy5jdXJyZW50UHV6emxlLm9yaWdpbmFsKTtcbiAgICBjb25zdCBidG4gPSB0aGlzLm9wdGlvbkJ1dHRvbnNbaW5kZXhdO1xuXG4gICAgaWYgKG9wdC5pc09wdGltYWwpIHtcbiAgICAgIHRoaXMubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY29ycmVjdENvdW50ICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB7XG4gICAgICAgIHRoaXMuYmVzdFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0cmltbWVkQ291bnQgPSBNYXRoLm1heCgxLCBvcmlnV29yZHMgLSBvcHQud29yZENvdW50KTtcbiAgICAgIHRoaXMud29yZHNUcmltbWVkICs9IHRyaW1tZWRDb3VudDtcblxuICAgICAgY29uc3QgdGltZUJvbnVzID0gdGhpcy5zdHJlYWsgPj0gMyA/IFRJTUVfQk9OVVNfU1RSRUFLIDogVElNRV9CT05VU19CQVNFO1xuICAgICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWluKDk5LCB0aGlzLnRpbWVMZWZ0ICsgdGltZUJvbnVzKTtcblxuICAgICAgY29uc3Qgc3RyZWFrTXVsdCA9IE1hdGgubWluKDQsIDEgKyBNYXRoLmZsb29yKCh0aGlzLnN0cmVhayAtIDEpIC8gMikgKiAwLjUpO1xuICAgICAgY29uc3QgcHRzID0gTWF0aC5yb3VuZCgoMTAwICsgdHJpbW1lZENvdW50ICogMjApICogc3RyZWFrTXVsdCk7XG4gICAgICB0aGlzLnNjb3JlICs9IHB0cztcblxuICAgICAgLy8gVmlzdWFsICYgYXVkaW8gY2VsZWJyYXRpb25cbiAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICB0aGlzLm9wdGlvbkJ1dHRvbnMuZm9yRWFjaCgoYiwgaSkgPT4ge1xuICAgICAgICBpZiAoaSAhPT0gaW5kZXgpIGIuY2xhc3NMaXN0LmFkZCgnZGltbWVkJyk7XG4gICAgICB9KTtcblxuICAgICAgLy8gQ3Jpc3Agd29yZC1kaWZmIGhpZ2hsaWdodCBvbiB0aGUgb3JpZ2luYWwgc2VudGVuY2VcbiAgICAgIHRoaXMub3JpZ2luYWxTZW50ZW5jZUVsLmlubmVySFRNTCA9IGhpZ2hsaWdodE9yaWdpbmFsRGlmZihcbiAgICAgICAgdGhpcy5jdXJyZW50UHV6emxlLm9yaWdpbmFsLFxuICAgICAgICB0aGlzLmN1cnJlbnRQdXp6bGUucmVkdW5kYW50U3BhbnNcbiAgICAgICk7XG5cbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXJFbC5jbGFzc05hbWUgPSAnZmVlZGJhY2stYmFubmVyIHN1Y2Nlc3MnO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lckVsLnRleHRDb250ZW50ID0gYFRSSU1NRUQgJHt0cmltbWVkQ291bnR9IFdPUkQke3RyaW1tZWRDb3VudCA9PT0gMSA/ICcnIDogJ1MnfSAoKyR7dGltZUJvbnVzfXMpIFx1MjAxNCAke29wdC5leHBsYW5hdGlvbn1gO1xuXG4gICAgICB0aGlzLnJlbmRlcmVyLnNldFNjYWxlU3RhdGUoe1xuICAgICAgICBvcmlnaW5hbFdvcmRzOiBvcmlnV29yZHMsXG4gICAgICAgIHByZXZpZXdXb3Jkczogb3B0LndvcmRDb3VudCxcbiAgICAgICAgcHJldmlld0xhYmVsOiBvcHQubGV0dGVyLFxuICAgICAgICB2ZXJkaWN0OiAnYmFsYW5jZWQnLFxuICAgICAgICB2ZXJkaWN0VGV4dDogYEJBTEFOQ0VEISAke29wdC53b3JkQ291bnR9IFdPUkRTIFx1MDBCNyAxMDAlIE1FQU5JTkdgLFxuICAgICAgICBtZWFuaW5nUGN0OiAxMDAsXG4gICAgICAgIHdvcmRDb3VudERpc3BsYXk6IG9wdC53b3JkQ291bnQsXG4gICAgICB9KTtcblxuICAgICAgY29uc3Qgc3RhbXBXb3JkID0gdGhpcy5zdHJlYWsgPj0gMyA/ICdDT05DSVNFIScgOiAnQVBQUk9WRUQnO1xuICAgICAgY29uc3Qgc3RhbXBTdWIgPSBgVFJJTU1FRCAke3RyaW1tZWRDb3VudH0gV09SRCR7dHJpbW1lZENvdW50ID09PSAxID8gJycgOiAnUyd9IFx1MDBCNyArJHt0aW1lQm9udXN9c2A7XG4gICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJTdGFtcChzdGFtcFdvcmQsIHN0YW1wU3ViLCAnI0I5MUMxQycpO1xuXG4gICAgICBjb25zdCBzZW50ZW5jZVJlY3QgPSB0aGlzLm9yaWdpbmFsU2VudGVuY2VFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25Db25mZXR0aUxldHRlcnMoXG4gICAgICAgIHRoaXMuY3VycmVudFB1enpsZS50cmltbWVkV29yZHMsXG4gICAgICAgIHNlbnRlbmNlUmVjdC5ib3R0b20gPiAwID8gc2VudGVuY2VSZWN0LmJvdHRvbSA6IHVuZGVmaW5lZFxuICAgICAgKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25DYWxsb3V0KGArJHt0aW1lQm9udXN9c2AsICcjMTU4MDNEJywgLTc4LCAtMTQpO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3bkNhbGxvdXQoYCske3B0c31gLCAnI0I5MUMxQycsIDc4LCAtMTQpO1xuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdGFtcCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q29uZmV0dGkoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuXG4gICAgICB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPSBDT1JSRUNUX0FEVkFOQ0VfREVMQVk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEluY29ycmVjdCBjaG9pY2U6IHBvbGl0ZSByZWplY3Rpb24sIG1pbm9yIHRpbWUgcGVuYWx0eSwgcmVzZXQgc3RyZWFrLCBlZHVjYXRpb25hbCAxLWxpbmUgZXhwbGFuYXRpb25cbiAgICAgIHRoaXMubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0IC0gVElNRV9QRU5BTFRZKTtcblxuICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nJyk7XG4gICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuXG4gICAgICBjb25zdCBpc092ZXJ3ZWlnaHQgPSBvcHQubWVhbmluZ1Njb3JlID49IDkwO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lckVsLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1iYW5uZXIgZXJyb3InO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lckVsLnRleHRDb250ZW50ID0gYCR7b3B0LmZhaWx1cmVUYWcudG9VcHBlckNhc2UoKX0gKC0ke1RJTUVfUEVOQUxUWX1zKSBcdTIwMTQgJHtvcHQuZXhwbGFuYXRpb259YDtcblxuICAgICAgdGhpcy5yZW5kZXJlci5zZXRTY2FsZVN0YXRlKHtcbiAgICAgICAgb3JpZ2luYWxXb3Jkczogb3JpZ1dvcmRzLFxuICAgICAgICBwcmV2aWV3V29yZHM6IG9wdC53b3JkQ291bnQsXG4gICAgICAgIHByZXZpZXdMYWJlbDogb3B0LmxldHRlcixcbiAgICAgICAgdmVyZGljdDogaXNPdmVyd2VpZ2h0ID8gJ292ZXJ3ZWlnaHQnIDogJ3VuZGVyd2VpZ2h0JyxcbiAgICAgICAgdmVyZGljdFRleHQ6IGlzT3ZlcndlaWdodFxuICAgICAgICAgID8gYE9WRVJXRUlHSFQ6ICR7b3B0LmZhaWx1cmVUYWcudG9VcHBlckNhc2UoKX1gXG4gICAgICAgICAgOiBgJHtvcHQuZmFpbHVyZVRhZy50b1VwcGVyQ2FzZSgpfSFgLFxuICAgICAgICBtZWFuaW5nUGN0OiBvcHQubWVhbmluZ1Njb3JlLFxuICAgICAgICB3b3JkQ291bnREaXNwbGF5OiBvcHQud29yZENvdW50LFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25DYWxsb3V0KGAtJHtUSU1FX1BFTkFMVFl9c2AsICcjQjkxQzFDJywgMCwgLTEwKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVJlamVjdCgpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTIsIDMwLCAxMl0pO1xuXG4gICAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoU2hpZnQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGVuZGluZ1VubG9ja1RpbWVyID0gV1JPTkdfQ09PTERPV05fREVMQVk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU2hpZnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnRpbWVMZWZ0ID0gMDtcbiAgICB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPSAwO1xuICAgIHRoaXMucGVuZGluZ1VubG9ja1RpbWVyID0gMDtcblxuICAgIHRoaXMuYXVkaW8uc3RvcEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNoaWZ0RW5kKCk7XG5cbiAgICBjb25zdCBpc05ld1JlY29yZCA9IHRoaXMuc2NvcmUgPiB0aGlzLmxpZmV0aW1lLmhpZ2hTY29yZSAmJiB0aGlzLnNjb3JlID4gMDtcbiAgICB0aGlzLmxpZmV0aW1lID0ge1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmxpZmV0aW1lLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0U3RyZWFrOiBNYXRoLm1heCh0aGlzLmxpZmV0aW1lLmJlc3RTdHJlYWssIHRoaXMuYmVzdFN0cmVhayksXG4gICAgICB0b3RhbEVkaXRlZDogdGhpcy5saWZldGltZS50b3RhbEVkaXRlZCArIHRoaXMuY29ycmVjdENvdW50LFxuICAgICAgdG90YWxXb3Jkc1RyaW1tZWQ6IHRoaXMubGlmZXRpbWUudG90YWxXb3Jkc1RyaW1tZWQgKyB0aGlzLndvcmRzVHJpbW1lZCxcbiAgICB9O1xuICAgIHNhdmVTdGF0ZSgnYnJldml0eV9zdGF0cycsIHRoaXMubGlmZXRpbWUpLmNhdGNoKCgpID0+IHt9KTtcblxuICAgIGNvbnN0IGFjYyA9IHRoaXMuZ2V0QWNjdXJhY3koKTtcbiAgICB0aGlzLnN1bW1hcnlTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc3VtbWFyeUVkaXRlZEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuY29ycmVjdENvdW50KTtcbiAgICB0aGlzLnN1bW1hcnlBY2N1cmFjeUVsLnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgIHRoaXMuc3VtbWFyeVN0cmVha0VsLnRleHRDb250ZW50ID0gYCR7dGhpcy5iZXN0U3RyZWFrfVx1MDBEN2A7XG4gICAgdGhpcy5zdW1tYXJ5V29yZHNFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLndvcmRzVHJpbW1lZCk7XG4gICAgdGhpcy5zdW1tYXJ5UmVjb3JkQmFkZ2VFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNOZXdSZWNvcmQpO1xuXG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJUaXRsZUJlc3QoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY2N1cmFjeSgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLmF0dGVtcHRzQ291bnQgPT09IDApIHJldHVybiAxMDA7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHRoaXMuY29ycmVjdENvdW50IC8gdGhpcy5hdHRlbXB0c0NvdW50KSAqIDEwMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWNzID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCk7XG4gICAgdGhpcy50aW1lclZhbHVlRWwudGV4dENvbnRlbnQgPSBgJHtzZWNzLnRvRml4ZWQoMSl9c2A7XG4gICAgdGhpcy50aW1lclZhbHVlRWwuY2xhc3NMaXN0LnRvZ2dsZSgndXJnZW50Jywgc2VjcyA8PSAxMCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcblxuICAgIHRoaXMuc2NvcmVWYWx1ZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuYWNjdXJhY3lWYWx1ZUVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5nZXRBY2N1cmFjeSgpfSVgO1xuICAgIHRoaXMuc3RyZWFrVmFsdWVFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RyZWFrfVx1MDBEN2A7XG4gICAgdGhpcy5zdHJlYWtWYWx1ZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2hvdCcsIHRoaXMuc3RyZWFrID49IDMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU09VTkQ6IE9GRicgOiAnU09VTkQ6IE9OJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdCkpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAvLyBDb3VudGRvd24gdGltZXIgcGF1c2VzIGJyaWVmbHkgZHVyaW5nIHRoZSBjZWxlYnJhdG9yeSBzdGFtcCB0cmFuc2l0aW9uIHNvIGJvbnVzIGZlZWxzIGdyZWF0XG4gICAgICBpZiAodGhpcy5wZW5kaW5nQWR2YW5jZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5wZW5kaW5nQWR2YW5jZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPSAwO1xuICAgICAgICAgIHRoaXMubG9ja2VkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5UGFwZXIoKTtcbiAgICAgICAgICB0aGlzLmxvYWRQdXp6bGUodGhpcy5wdXp6bGVJbmRleCArIDEpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGNsYW1wZWREdCk7XG5cbiAgICAgICAgLy8gTG93LXRpbWUgbWVjaGFuaWNhbCB0aWNrIHVuZGVyIDEwIHNlY29uZHNcbiAgICAgICAgY29uc3Qgd2hvbGUgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCk7XG4gICAgICAgIGlmICh3aG9sZSA8PSAxMCAmJiB3aG9sZSA+IDAgJiYgd2hvbGUgPCB0aGlzLmxhc3RXaG9sZVNlY29uZCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVRpY2soKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmxhc3RXaG9sZVNlY29uZCA9IHdob2xlO1xuXG4gICAgICAgIGlmICh0aGlzLnBlbmRpbmdVbmxvY2tUaW1lciA+IDApIHtcbiAgICAgICAgICB0aGlzLnBlbmRpbmdVbmxvY2tUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgICAgaWYgKHRoaXMucGVuZGluZ1VubG9ja1RpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMucGVuZGluZ1VubG9ja1RpbWVyID0gMDtcbiAgICAgICAgICAgIHRoaXMubG9ja2VkID0gZmFsc2U7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMudGltZUxlZnQgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZmluaXNoU2hpZnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlKGNsYW1wZWREdCk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIChub3cgLSB0aGlzLmxhc3RSYWZUaW1lKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodHJ1ZSk7XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHRpbWVMZWZ0OiBNYXRoLnJvdW5kKHRoaXMudGltZUxlZnQgKiAxMCkgLyAxMCxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBjb3JyZWN0Q291bnQ6IHRoaXMuY29ycmVjdENvdW50LFxuICAgICAgYXR0ZW1wdHNDb3VudDogdGhpcy5hdHRlbXB0c0NvdW50LFxuICAgICAgYWNjdXJhY3k6IHRoaXMuZ2V0QWNjdXJhY3koKSxcbiAgICAgIHdvcmRzVHJpbW1lZDogdGhpcy53b3Jkc1RyaW1tZWQsXG4gICAgICBwdXp6bGVJbmRleDogdGhpcy5wdXp6bGVJbmRleCxcbiAgICAgIHB1enpsZUlkOiB0aGlzLmN1cnJlbnRQdXp6bGUuaWQsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMubGlmZXRpbWUuaGlnaFNjb3JlLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgbGl2ZXM6IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInID8gMCA6IDEsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXJlci5yZW5kZXIodHJ1ZSk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2VsZWN0T3B0aW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zZWxlY3RPcHRpb24oaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRTaGlmdCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24pO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ29yaWVudGF0aW9uY2hhbmdlJywgdGhpcy5oYW5kbGVSZXNpemUpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cbiAgbmV3IEJyZXZpdHlGdWxjcnVtR2FtZSgpO1xufVxuXG5ib290KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTRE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
